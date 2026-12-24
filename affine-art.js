'use strict';
// Colin Blake, EPTCS 456 (2026), 40–127, arXiv:2603.06466v4.
// Equation numbers, figure numbers and PDF pages use the proceedings version.
// Keep each inherited schema tied to the page where it first appears.
const affineArt = (() => {
  const section = (start, page, entries) => entries.map(([name, n, lhs, rhs, detail = ''], i) =>
    [String(start + i), name, n, lhs, rhs, detail, page]);
  const core = section(1, 4, [
    ['Unit multiplier', 1, 'M(1)@0', ''],
    ['Compose multipliers', 1, 'M(x)@0 M(y)@0', 'M(xy)@0'],
    ['Scale a translation', 1, 'X[−1]@0 M(x)@0 X[x]@0', 'M(x)@0',
      'Subtracting 1 before scaling by x cancels a subsequent translation by x.'],
    ['Scale the control', 2, 'M(x)@0 CX01', 'X[x]@01 M(x)@0',
      'The weighted addition sends (u,v) to (u,v + xu).'],
    ['Scale the target', 2, 'CX01 M(x)@1 X[−x]@01', 'M(x)@1'],
    ['Translate the control', 2, 'X0 CX01', 'CX01 X0 X1'],
    ['Exchange two wires', 2, 'W01', 'X[−1]@10 CX01 X[−1]@10 M(−1)@0',
      'The two subtractions target the upper wire. The final multiplier reverses its sign.'],
    ['Redirect a sum', 3, 'CX02 CX12 CX01', 'CX01 CX12',
      'In both circuits the output labels are u, u + v and u + v + w.']
  ]);
  const lin = section(19, 9, [
    ['Order of the scalar', 0, '#ωᵈ', ''],
    ['Order of Z', 1, 'Z[d]@0', ''],
    ['Split a linear phase', 2, 'Z0 Z1 CX01', 'CX01 Z1'],
    ['Scale a linear phase', 1, 'M(x)@0 Z0', 'Z[x]@0 M(x)@0'],
    ['Translate a linear phase', 1, 'X0 Z0', '#ω Z0 X0',
      'The scalar ω accounts for the shift by one.']
  ]);
  const quad = section(24, 9, [
    ['Order of S', 1, 'S[d]@0', ''],
    ['Translate a quadratic phase', 1, 'X0 S0', 'S0 Z0 X0'],
    ['Commute Z and S', 1, 'Z0 S0', 'S0 Z0'],
    ['Scale a quadratic phase', 1, 'M(x)@0 S0', 'S[x²]@0 Z[μ]@0 M(x)@0',
      'Here μ = x(x − 1)/2.'],
    ['Reverse the sign of a bilinear phase', 2, 'M(−1)@0 Z[−1]@01 M(−1)@0', 'Z@01',
      'The negative phase acts between the two wire negations.'],
    ['Move S on the control', 2, 'S0 CX01', 'CX01 S0'],
    ['Split a bilinear phase', 3, 'CX01 Z@12', 'Z@02 Z@12 CX01',
      'The change of variables expands (u + v)w into uw + vw.']
  ]);
  const cube = section(31, 10, [
    ['Order of T', 1, 'T[d]@0', ''],
    ['Scale a cubic phase', 1, 'T[x³]@0 Z[ν]@0 S[2xμ]@0 M(x)@0', 'M(x)@0 T0',
      'Here μ = x(x − 1)/2 and ν = x(x − 1)(x − 2)/6.'],
    ['Commute S and T', 1, 'S0 T0', 'T0 S0'],
    ['Translate a cubic phase', 1, 'X0 T0', 'S0 T0 X0'],
    ['Scale a controlled quadratic phase on its target', 2, 'S[a²]@01 Z[μ]@01 M(a)@1', 'M(a)@1 S@01',
      'Here μ = a(a − 1)/2. Scaling the lower wire produces a bilinear correction.'],
    ['Commute Z and T', 1, 'Z0 T0', 'T0 Z0'],
    ['Scale a controlled quadratic phase on its control', 2, 'S[x]@01 M(x)@0', 'M(x)@0 S@01'],
    ['Split a quadratic target after addition', 3, 'Z@012 S@01 S@02 CX12', 'CX12 S@02',
      'Expanding (v + w)(v + w − 1)/2 produces the mixed term vw. The upper control contributes a factor u.'],
    ['Move T on the control', 2, 'T0 CX01', 'CX01 T0'],
    ['Scale a trilinear phase', 3, 'Z[x]@012 M(x)@0', 'M(x)@0 Z@012'],
    ['Split a trilinear phase', 4, 'Z@123 Z@023 CX01', 'CX01 Z@123',
      'The lowest two wires are common to both trilinear phases.'],
    ['Split a quadratic phase with two incoming controls', 3, 'S@02 S@12 CX01', 'CX01 S@12',
      'The target of each controlled S is the bottom wire.']
  ]);

  const base = 'Work over the prime field F_d. X (⊕) adds 1 and CX adds the control value to the target. M(x) multiplies by x. Multiplier parameters x, y and a are nonzero. G[k] means k repetitions, with negative counts read modulo d. A dot raises the target operation to the control value. Wire permutations are structural.';
  const first = ' With ω = exp(2πi/d), Z gives phase ωᵘ at label u. Equality retains the global scalar.';
  const second = ' S has phase exponent u(u − 1)/2. A controlled Z on u,v has exponent uv.';
  const third = ' T has exponent u(u − 1)(u − 2)/6. Controlled S has exponent uv(v − 1)/2, and doubly controlled Z has exponent uvw. These mixed phases abbreviate circuits from Definitions 16–18.';

  const layers = [
    ['affcore', 'Affine circuits', 'Prime qudits', 'X, CX, M(x)', 1, core, base,
      'Theorem 1 proves completeness for reversible affine maps at every prime dimension. Figure 1 gives the eight schemata.'],
    ['afflinear', 'Linear phase-affine circuits', 'Prime qudits', 'ω, X, CX, M(x), Z', 3, lin, first,
      'Theorem 2 covers linear phases at every prime dimension. Figure 3 adds five schemata to the affine presentation.'],
    ['affquadratic', 'Quadratic phase-affine circuits', 'Odd prime qudits', 'ω, X, CX, M(x), Z, S', 4, quad, second,
      'Theorem 2 covers phases of degree at most two for odd primes. Figure 4 adds seven schemata to the linear presentation.'],
    ['affcubic', 'Cubic phase-affine circuits', 'Primes above three', 'ω, X, CX, M(x), Z, S, T', 5, cube, third,
      'Theorem 2 covers phases of degree at most three for primes d > 3. Figure 5 adds twelve schemata to the quadratic presentation.']
  ];
  let inherited = [], notation = '';
  return layers.map(([id, name, dim, gates, figure, additions, explanation, note]) => {
    notation += explanation;
    const rules = [...additions, ...inherited];
    inherited = rules;
    return {id, paper: 'affine', name, family: 'Phase-affine', dim, gates, full: true,
      scope: 'All widths', note, notation, page: additions[0][6], figure, rules};
  });
})();
