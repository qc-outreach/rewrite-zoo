'use strict';
// The root uses the invertible linear fragment of the Boolean family.
// The two routes to TOF agree on every CNOT circuit.
const classicalTree = {
  title: 'Classical circuits',
  scope: 'Bit permutations and partial bijections between bit registers.',
  reading: 'Start with CNOT. Add controls on the left or prepare and test bits on the right.',
  guide: 'A permutation acts on every input and preserves width. A test can fail, so two partial maps must agree on which inputs succeed as well as on their outputs. The two routes to Toffoli with ancillas give the same map on every CNOT circuit.',
  nodes: {
    linear: {
      name: 'Linear circuits', sub: 'CX, SWAP', status: 'All widths', family: 'lafont',
      info: 'CX sends (a, b) to (a, a ⊕ b). Together with wire swaps it generates every invertible linear map x ↦ Ax over the binary field. Each map fixes the all-zero string.',
      result: 'Lafont, Theorem 6. Swap and crossed addition generate the same circuits as SWAP and CX. Six relations give a complete presentation of GL(n, 𝔽₂). Blake uses this normal form in Appendix C.2.',
      refs: ['lafont', 'affine']
    },
    rev: {
      name: 'Reversible gates', sub: 'X, CX, CCX', status: '1–4 bits', family: 'rev',
      info: 'X flips a bit. CCX flips a target when both controls are 1. No auxiliary bits are allowed. On four or more bits each gate induces an even permutation.',
      result: PAPERS.equa.short+', Theorem 6.1. The seven equations of Figure 7 are sound at every width and complete on one to four bits. The paper leaves larger widths open.',
      refs: ['equa']
    },
    mixed: {
      name: 'Controlled flips', sub: 'Test 0 or 1', status: 'All widths', family: 'mixedtoffoli',
      info: 'A flip can have any number of controls. Each control must match its specified bit. Controlling on every other bit exchanges exactly two strings that differ at the target.',
      result: 'Feng and Li, Theorems 1–3. Five transformations give a unique canonical form for each permutation once a Hamiltonian path on the Boolean cube is fixed. The fifth rule has unbounded length.',
      refs: ['feng']
    },
    cnot: {
      name: 'CNOT + ancillas', sub: 'CX, prep, test', status: 'All bit registers', family: 'cnotcat',
      info: 'Prepare a bit in state 1 or test and consume a bit if it is 1. Input and output widths can differ. A failed test removes that input from the domain.',
      result: 'Cockett, Comfort and Srinivasan, Theorem C.27. Nine laws present the partial affine isomorphisms over the binary field. Each map is invertible between its domain and image.',
      refs: ['cnotcat']
    },
    tof: {
      name: 'Toffoli + ancillas', sub: 'CCX, prep, test', status: 'All bit registers', family: 'tofcat',
      info: 'CCX, wire swaps, preparation of 1 and testing for 1 can express any bijection between subsets of two bit registers. The subsets need not be affine.',
      result: 'Cockett and Comfort, Theorem 10.6. The seventeen laws of Figure 2 are complete for equality of these partial bijections, including their domains of definition.',
      refs: ['tofcat']
    }
  },
  edges: [
    {from: 'linear', to: 'rev', label: '+ X, CCX', type: 'extension',
      why: 'X adds a constant to one bit. CCX adds the product of two control bits to its target. This permits nonlinear permutations while keeping the register width fixed.',
      refs: ['equa']},
    {from: 'linear', to: 'cnot', label: '+ ancillas', type: 'extension',
      why: 'Prepare 1, use it as the control of CX, then test it for 1. This implements X. Testing a data bit instead can restrict the domain.',
      refs: ['cnotcat']},
    {from: 'rev', to: 'mixed', label: 'More controls', type: 'extension',
      why: 'X, CX and CCX use zero, one and two positive controls. Allow any number of positive or negative controls to express all bit permutations without ancillas.',
      refs: ['feng']},
    {from: 'rev', to: 'tof', label: 'Fix controls', type: 'encoding',
      why: 'Keep CCX. To implement CX or X, prepare one or both controls of CCX in state 1 and test them afterwards. CCX leaves its controls unchanged, so these tests always succeed.',
      refs: ['tofcat']},
    {from: 'cnot', to: 'tof', label: '+ CCX', type: 'extension',
      why: 'Adding CCX makes CX redundant. Fix one control of CCX to 1 to recover CX. Every CNOT circuit with ancillas keeps the same domain and outputs.',
      refs: ['cnotcat', 'tofcat']}
  ],
  rows: [['mixed', 'tof'], ['rev', 'cnot'], ['linear']]
};
