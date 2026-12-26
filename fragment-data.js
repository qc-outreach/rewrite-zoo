'use strict';
// EquaCert, arXiv:2612.27300, Fig. 2 (families) and Fig. 6 (results).
// k counts circuit wires. Matrix results concern the dimension n directly.
// Only the seven multi-level presentations have group and generator labels.
const FRAGMENTS = {
  ct: {
    name:'Clifford+T', gates:'H, T, CZ', kind:'matrix',
    group:'Uₙ(𝔻[ω])', generators:'ω[a], X[a,b], H[a,b]',
    status:'1–2 qubits', href:'#set/ct',
    circuit:'EquaCert checks completeness on one and two qubits. Figure 6 lists three or more qubits as open.',
    matrix:'EquaCert checks the matrix presentation through dimension four. Figure 6 lists dimensions five and above as open.',
    note:'The linked circuit presentation uses CX and an explicit scalar ω. Conjugating CX by H on its target gives CZ.'
  },
  cnot: {
    name:'CNOT-dihedral', gates:'X, T, CX', kind:'finite',
    group:'', generators:'', status:'All widths', href:'#set/cnot',
    circuit:'The circuit equations are complete at every width. EquaCert checks the presentation of the generated subgroup.',
    matrix:'', note:'The linked rules display ω explicitly. On one wire, X T X T acts as ω times the identity.'
  },
  cs: {
    name:'Clifford+CS+ω', gates:'H, S, CS', kind:'shared',
    group:'', generators:'', status:'1–3 qubits', href:'#set/cs',
    circuit:'EquaCert checks completeness through three qubits. Figure 6 leaves the question open from four qubits onwards.',
    matrix:'', note:'This family allows the scalar ω separately. Figure 2 uses the ordinary Hadamard H here and the scaled gate ωH for Clifford+CS.'
  },
  bscs: {
    name:'Clifford+CS (ωH)', gates:'ωH, S, CS', kind:'shared',
    group:'', generators:'', status:'1–3 qubits', href:'#map/bscs/3',
    circuit:'Figure 6 records completeness on one and two qubits. EquaCert checks the three-qubit presentation. Four or more qubits remain open in the figure.',
    matrix:'', note:'The phase belongs to the gate ωH. The linked presentation uses i and K = ω⁻¹H, so ωH = iK. Allowing ω on its own changes the signature.'
  },
  makqubit: {
    name:'Clifford', gates:'H, S, CZ', kind:'finite',
    group:'', generators:'', status:'All widths', href:'#set/makqubit',
    circuit:'Clifford equations are complete at every qubit width. EquaCert checks a presentation of this finite group at each width.',
    matrix:'', note:'The linked CZ presentation makes the scalar ω explicit. It uses structural wire permutations.'
  },
  makreal: {
    name:'Real Clifford', gates:'H, Z, CZ', kind:'finite',
    group:'', generators:'', status:'All widths', href:'#set/makreal',
    circuit:'The real Clifford equations are complete at every qubit width. EquaCert checks the presentation of the generated subgroup.',
    matrix:'', note:'The linked rules keep the scalar sign. The larger Real family also permits CCZ and CH.'
  },
  realch: {
    name:'Real Clifford+CH', gates:'H, Z, CZ, CH', kind:'shared',
    group:'', generators:'', status:'All widths', href:'#theory/realch',
    circuit:'Clément’s Theorem 8.9 proves completeness at all widths without ancillas. EquaCert checks the subgroup presentation.',
    matrix:'', note:'CH is a fixed controlled Hadamard. The Real family also has CCZ as a generator.'
  },
  tofhad: {
    name:'Toffoli+H', gates:'H, Z, CZ, CCZ', kind:'matrix',
    group:'Lₙ', generators:'(−1)[a], X[a,b], (H ⊗ H)[a,b,c,d], Iₙ⁄₂ ⊗ H',
    status:'1–3 qubits', href:'#map/tofhad/3',
    circuit:'EquaCert checks widths one to three. The three-qubit presentation includes r_K. Figure 6 lists larger widths as open.',
    matrix:'EquaCert checks the presentation of Lₙ for even n. Its elements are real orthogonal matrices M / 2^(q/2) with integer M and a common nonnegative integer exponent q.',
    note:'The linked theorem uses X, CX, CCX and H. Conjugating the target by H exchanges the X-type gates with Z, CZ and CCZ.'
  },
  imaginary: {
    name:'Imaginary', gates:'F, Z, CZ, CCZ', kind:'matrix',
    group:'Uₙ(𝔻[i√2])', generators:'(−1)[a], F[a,b]',
    status:'Not treated', href:'#fragment/imaginary',
    circuit:'F = (H + iI)/√2. Figure 6 leaves the circuit case untreated.',
    matrix:'Figure 2 lists generators for this unitary group. Figure 6 does not assess completeness of their relations.',
    note:'The group label describes an exact synthesis result. It does not settle which equations suffice to derive every circuit identity.'
  },
  integral: {
    name:'Integral', gates:'X, CX, CCX, H ⊗ H', kind:'matrix',
    group:'Oₙ(𝔻)', generators:'(−1)[a], X[a,b], (H ⊗ H)[a,b,c,d]',
    status:'3 qubits only', href:'#fragment/integral',
    circuit:'On three qubits X, CX, CCX and K = H ⊗ H generate the finite group W(E₈). Adding CCZ and a negatively controlled K gives O₈(ℤ[1/2]). Use (33) as corrected for W(E₈). The extended presentation also needs corrections to (97) and (100) and the missing relation r_K.',
    matrix:'EquaCert checks a presentation of the orthogonal group over the dyadic fractions at every dimension n.',
    note:'In the extended language, r_K splits K into two copies controlled on opposite values of the third wire. Figure 6 leaves widths one and two untreated and lists four or more as open.'
  },
  fullreal: {
    name:'Real', gates:'H, Z, CZ, CCZ, CH', kind:'matrix',
    group:'Oₙ(𝔻[√2])', generators:'(−1)[a], X[a,b], H[a,b]',
    status:'1–2 qubits', href:'#fragment/fullreal',
    circuit:'Figure 6 reports EquaCert checks at widths 1–2 and marks width 3 as open. Larger widths are outside that survey entry.',
    matrix:'EquaCert checks the matrix presentation at every dimension n. Section 5.1 explains how the proof was repaired using Clément’s case analysis.',
    note:'The generator list includes both CCZ and CH. A proof for Real Clifford+CH alone uses a different set of gates.'
  },
  gaussian: {
    name:'Gaussian', gates:'ωH, S, CZ, CCZ', kind:'matrix',
    group:'Uₙ(𝔻[i])', generators:'i[a], X[a,b], (ω⁻¹H)[a,b]',
    status:'Open from 4 qubits', href:'#fragment/gaussian',
    circuit:'The generator is ωH with ω = exp(iπ/4). Figure 6 leaves widths 1–3 untreated and lists widths ≥ 4 as open.',
    matrix:'EquaCert checks a presentation of the unitary group over the Gaussian dyadic numbers for every dimension n.',
    note:'Gaussian here refers to entries a + bi with dyadic a and b. The wires carry qubits. Gaussian optics uses a different model with bosonic modes.'
  },
  superg: {
    name:'Super-Gaussian', gates:'H, S, CZ, CCZ', kind:'matrix',
    group:'⟨ωIₙ⟩ Uₙ(𝔻[i])', generators:'i[a], (ωH)[a,b], ωIₙ',
    status:'1–2 qubits', href:'#fragment/superg',
    circuit:'Figure 6 reports EquaCert checks at widths 1–2, leaves width 3 untreated and lists widths ≥ 4 as open.',
    matrix:'The group consists of unitary matrices M / 2^(q/2) with Gaussian integer M and a common nonnegative integer exponent q. Figure 6 does not assess a presentation for this group.',
    note:'The circuit gates include H in place of the Gaussian family’s ωH. At the matrix level, adjoining ωIₙ supplies the extra scalar phases.'
  }
};
