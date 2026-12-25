'use strict';
// Staton, POPL 2015, §3.3, p. 6. Preserve the continuation and the order
// of bound qubits when transposing the branches or moving an allocation.
(() => {
  const extra = [];
  function law(label, name, n, a, b, left, right, note, caption = '') {
    extra.push({label, n, a, b, left, right, note, caption, ref:'§3.3 · ' + label, page:6});
    ruleNames.measuredterms.push(name);
  }
  law('F', 'Swap the arguments', 2, '&SWAP@01', 'W01',
    'apply(SWAP, a, b, x(a,b))', 'x(b,a)',
    'The crossing exchanges the two inputs to the continuation x.');
  law('G', 'Remove the identity', 2, '&I@01', '',
    'apply(I, a, x(a))', 'x(a)',
    'An identity operation leaves the continuation unchanged.', 'Here a is a two-qubit register.');
  law('H', 'Compose unitaries', 1, 'UV@0', 'U@0 V@0',
    'apply(UV, a, x(a))', 'apply(U, a, apply(V, a, x(a)))',
    'Staton writes UV for applying U first and V second.', 'Shown for one qubit. Both unitaries act on the same register.');
  law('I', 'Apply a tensor product', 2, '&U⊗V@01', 'U@0 | V@1',
    'apply(U ⊗ V, a, b, x(a,b))', 'apply(U, a, apply(V, b, x(a,b)))',
    'U and V act on disjoint registers. The execution order on the right follows the nested applications.',
    'Each register is one qubit here.');
  const tree = (key, term) => termWord('stat-' + key, term);
  law('J', 'Exchange measurements', 0,
    tree('ja', ['M(a)', ['M(b)', 'u', 'v'], ['M(b)', 'x', 'y']]),
    tree('jb', ['M(b)', ['M(a)', 'u', 'x'], ['M(a)', 'v', 'y']]),
    'M(a,M(b,u,v),M(b,x,y))', 'M(b,M(a,u,x),M(a,v,y))',
    'Measure distinct qubits a and b. The middle two leaves exchange positions so each outcome pair keeps its continuation.');
  law('K', 'Exchange allocations', 0,
    tree('ka', ['new a', ['new b', 'x(a,b)']]),
    tree('kb', ['new b', ['new a', 'x(a,b)']]),
    'new a in new b in x(a,b)', 'new b in new a in x(a,b)',
    'Allocate two distinct qubits in |0⟩. The arguments of x stay in the same order.');
  law('L', 'Move allocation through measurement', 0,
    tree('la', ['new a', ['M(b)', 'x(a)', 'y(a)']]),
    tree('lb', ['M(b)', ['new a', 'x(a)'], ['new a', 'y(a)']]),
    'new a in M(b,x(a),y(a))', 'M(b,new a in x(a),new a in y(a))',
    'Measure b independently of the fresh qubit a. Only the selected branch allocates a on the right.');
  extendRules('measuredterms', extra, {source:'§3.3 · A–L', expected:12,
    summary:'A–C and F–J apply without allocation. D, E, K and L govern fresh qubits. Read the term trees from the root, with outcome 0 before outcome 1.'});
})();
