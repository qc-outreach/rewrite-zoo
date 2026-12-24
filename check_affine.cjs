'use strict';
// Run with node check_affine.cjs. This tests each displayed equation on
// finite examples. It does not prove completeness or soundness for all d.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, 'affine-art.js'), 'utf8');
const layers = vm.runInNewContext(source + '\naffineArt');
const primes = [2, 3, 5, 7];

// Interpret the displayed notation directly, independently of SVG layout.
// A basis state carries its output labels and an exact exponent modulo d.
function compile(word, n, parameters, d) {
  function read(key) {
    assert(Object.hasOwn(parameters, key), 'Unknown parameter ' + key);
    return parameters[key];
  }
  return word.split(' ').filter(Boolean).map(token => {
    if (token === '#ωᵈ') return () => d;
    if (token === '#ω') return () => 1;
    const match = /^(M\(([^)]+)\)|[XZST](?:\[([^\]]+)\])?|CX|W)@?(\d+)$/u.exec(token);
    assert(match, 'Unknown token ' + token);
    const [, op, multiplier, exponent, positions] = match;
    const wires = [...positions].map(Number);
    assert(wires.every(i => i < n) && new Set(wires).size === wires.length, token);
    const target = wires.pop();
    if (op === 'W') {
      assert.equal(wires.length, 1);
      const [i] = wires;
      return labels => {
        [labels[i], labels[target]] = [labels[target], labels[i]];
        return 0;
      };
    }
    if (multiplier !== undefined) {
      assert.equal(wires.length, 0);
      const m = read(multiplier);
      return labels => { labels[target] *= m; return 0; };
    }
    if (op === 'CX') assert.equal(wires.length, 1);
    const k = exponent === undefined ? 1 : read(exponent);
    return labels => {
      const t = labels[target];
      const factor = wires.reduce((r, i) => r * labels[i], k);
      switch (op[0]) {
        case 'C':
        case 'X': labels[target] += factor; return 0;
        case 'Z': return factor * t;
        case 'S': return factor * t * (t - 1) / 2;
        case 'T': return factor * t * (t - 1) * (t - 2) / 6;
        default: throw Error(token);
      }
    };
  });
}
function evaluate(program, input, d) {
  const labels = input.slice();
  const mod = x => (x % d + d) % d;
  let phase = 0;
  for (const step of program) {
    phase += step(labels);
    for (let i = 0; i < labels.length; i++) labels[i] = mod(labels[i]);
  }
  return [...labels, mod(phase)];
}

const expectedSizes = [8, 13, 20, 32];
const firstPrime = [2, 2, 3, 5];
const unique = new Map();
let checks = 0;
assert.equal(layers.length, expectedSizes.length);
for (const [layer, {id, rules}] of layers.entries()) {
  assert.equal(rules.length, expectedSizes[layer], id);
  assert.equal(new Set(rules.map(r => r[0])).size, rules.length, id);
  for (const [number, inherited] of unique) {
    assert.deepEqual(rules.find(r => r[0] === number), inherited, id + ' inherited ' + number);
  }
  for (const rule of rules) {
    const [number, , n, lhs, rhs] = rule;
    if (unique.has(number)) continue;
    unique.set(number, rule);
    for (const d of primes.filter(p => p >= firstPrime[layer])) {
      // The assignment a = x covers all scalings in Eq. 35. No equation
      // uses a and x as two independent parameters.
      for (let x = 1; x < d; x++) for (let y = 1; y < d; y++) {
        const mu = x * (x - 1) / 2;
        const params = {
          '1': 1, '−1': -1, x, y, '−x': -x, xy: x*y, a: x, d,
          'a²': x*x, 'x²': x*x, 'x³': x**3,
          'μ': mu, 'ν': mu*(x-2)/3, '2xμ': 2*x*mu
        };
        const left = compile(lhs, n, params, d);
        const right = compile(rhs, n, params, d);
        for (let index = 0; index < d**n; index++) {
          const input = Array.from({length: n}, (_, i) => Math.floor(index / d**i) % d);
          assert.deepEqual(evaluate(left, input, d), evaluate(right, input, d),
            `${id} (${number}) d=${d}, x=${x}, y=${y}, input=[${input}]`);
          checks++;
        }
      }
    }
  }
}
console.log(`${unique.size} affine schemata passed ${checks} comparisons at admissible primes among ${primes.join(', ')}.`);
