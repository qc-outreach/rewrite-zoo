'use strict';
// Run with node check_boolean.cjs. Exhaustively check the partial functions
// encoded in boolean-art.js, independently of the SVG renderer. This verifies
// equality of the encoded sides. It does not check visual rendering, fidelity
// to the source diagrams, completeness of the theory or independence of laws.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('./boolean-art.js'), 'utf8');
const groups = vm.runInNewContext(source + '\nbooleanArt', {}, {filename:'boolean-art.js'});

function parse(token, width) {
  assert.match(token, /^(?:[<>][01]@\d|_@\d+|W\d{2}|CX\d{2}|CCX\d{3})$/);
  const wires = [...token.match(/\d+$/)[0]].map(Number);
  assert(wires.every(i => i < width), 'Track out of range in ' + token);
  assert.equal(new Set(wires).size, wires.length, 'Repeated track in ' + token);
  return {token, wires};
}

// A source starts a fresh track. A test terminates it, and removes all
// mismatching inputs from the domain. A track can be reused after a test.
function table(word, width) {
  assert(Number.isInteger(width) && width > 0 && width <= 10);
  const ops = word.split(' ').filter(t => t && t !== '#I₀').map(t => parse(t, width));
  const open = Array.from({length:width}, (_, i) => {
    const uses = ops.filter(op => op.wires.includes(i));
    if (uses.some(op => op.token.startsWith('_'))) {
      assert.equal(uses.length, 1, 'Hidden track in use in ' + word);
      return false;
    }
    return !uses[0]?.token.startsWith('>');
  });
  const arity = open.filter(Boolean).length;
  return Array.from({length:2 ** arity}, (_, input) => {
    let next = arity, defined = true;
    const bits = open.map(active => active ? (input >> --next) & 1 : null);
    for (const {token, wires} of ops) {
      const [a, b] = wires;
      if (token[0] === '_') continue;
      if (token[0] === '>') {
        assert.equal(bits[a], null, 'Source on a live wire in ' + word);
        bits[a] = Number(token[1]);
        continue;
      }
      assert(wires.every(i => bits[i] !== null), 'Missing input in ' + word);
      if (token[0] === '<') {
        if (bits[a] !== Number(token[1])) defined = false;
        bits[a] = null;
      } else if (token[0] === 'W') {
        [bits[a], bits[b]] = [bits[b], bits[a]];
      } else if (wires.slice(0, -1).every(i => bits[i] === 1)) {
        bits[wires.at(-1)] ^= 1;
      }
    }
    const output = bits.filter(x => x !== null);
    // Keep the output arity even when a circuit is nowhere defined.
    return {width:output.length, value:defined ? output.join('') : null};
  });
}

assert.deepEqual(table('>1@0 <1@0', 1), [{width:0, value:''}]);
assert.deepEqual(table('>1@0 <0@0', 1), [{width:0, value:null}]);
assert.deepEqual(table('CX01', 2).map(row => row.value), ['00','01','11','10']);
assert.deepEqual(table('<1@0 >0@0', 1).map(row => row.value), [null,'0']);

let equations = 0, inputs = 0;
const sizes = {cnotcat:11, tofcat:19};
assert.deepEqual(Array.from(groups, g => g.id).sort(), Object.keys(sizes).sort());
for (const {id, rules} of groups) {
  assert.equal(rules.length, sizes[id], id);
  assert.equal(new Set(rules.map(row => row[0])).size, rules.length, id);
  for (const [label, , width, left, right] of rules) {
    const lhs = table(left, width);
    assert.deepEqual(lhs, table(right, width), label);
    equations++;
    inputs += lhs.length;
  }
}
console.log(equations, 'Boolean equations agree on all', inputs, 'input cases, including undefined inputs.');
