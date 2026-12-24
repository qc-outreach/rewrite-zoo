const REPO = 'https://github.com/qc-outreach/rewrite-zoo';
const ARCHIVE = 'https://doi.org/10.5281/zenodo.24562505';
const PAPERS = {
  blake: {
    title: 'Simpler Presentations for Many Fragments of Quantum Circuits',
    authors: 'Colin Blake', short: 'Blake', venue: 'FSCD 2026', year: 2026, id: '2602.09874',
    note: 'Table 2 compares six presentations. Figures 2–7 give their rules, with wire permutations built into the formalism. The qutrit Euler equation here includes the correction from EquaCert, Table 2.'
  },
  prime: {
    title: 'A Complete and Natural Rule Set for Multi-Qudit Clifford Circuits in All Odd Prime Dimensions',
    authors: 'Xiaoning Bian, Sarah Meng Li, Neil J. Ross, John van de Wetering and Yuming Zhao',
    short: 'Bian, Li, Ross et al.', venue: 'Preprint', year: 2026, id: '2609.40106',
    note: 'Theorem 4.10 proves completeness for every odd prime dimension. The proof uses a symplectic normal form and tracks both Pauli and scalar corrections.'
  },
  equa: {
    title: 'EquaCert: Verifying Completeness Results for Quantum Circuits in Agda',
    authors: 'Xiaoning Bian, Sarah Meng Li, John van de Wetering and Yuan Feng',
    short: 'Bian et al.', venue: 'Preprint', year: 2026, id: '2612.27300',
    note: 'Table 1 catalogues formal proofs. Table 2 documents corrections. Section 6 proves completeness for reversible circuits on up to four wires without ancillas.'
  },
  li: {
    title: 'A Complete and Natural Rule Set for Multi-Qutrit Clifford Circuits',
    authors: 'Sarah Meng Li, Michele Mosca, Neil J. Ross, John van de Wetering and Yuming Zhao',
    short: 'Li et al.', venue: 'QPL 2025', year: 2025, id: '2508.14670',
    note: 'The authors reduce multi-qutrit Clifford circuits to a normal form and derive the relations needed for the reduction from the eighteen rules in Figure 1.'
  }
};

// Width bounds refer to the ambient circuit. Infinity means every width.
// A null minimality bound carries no independence claim.
const SETS = [
  {id:'qubit',name:'Qubit Clifford',family:'Clifford',dim:'Qubits',paper:'blake',figure:2,page:8,
   complete:Infinity,minimal:Infinity,example:'CPh',gates:'ω₈, H, S, CX',
   note:'These eight equations suffice for exact equality of Clifford circuits on any number of qubits. Each equation is independent of the other seven.',
   notation:'ω₈ = exp(iπ/4). H is the Hadamard gate, S is the quarter-turn phase gate, and CX is CNOT.'},
  {id:'prime',name:'Qudit Clifford',family:'Clifford',dim:'Odd prime qudits',paper:'prime',figure:1,page:4,
   complete:Infinity,minimal:null,example:'C11',gates:'−ω, H, S, CZ',
   note:'For every odd prime p, the sixteen equations hold on at most three wires and suffice at every circuit width. Theorem 4.10 includes global phase. The linked Agda proof uses a projective model. The Lean proof treats exact equality with adjacent generators.',
   notation:'ω = exp(2πi/p). H is the positive Fourier transform times exp(−iπ(p−1)/4). S gives |j⟩ the phase ω raised to j(j−1)/2. Choose a generator g of the nonzero field elements. M(g) multiplies a basis label by g. In C3, k runs from 0 to p − 1. In C4, b = g⁻² and a = (1 − g)/(2g²) in the field. A circled plus adds the control modulo p.'},
  {id:'ct',name:'Clifford+T',family:'Clifford extensions',dim:'Qubits',paper:'blake',figure:5,page:9,
   complete:2,minimal:1,example:'TX',gates:'ω₈, H, T, CX',
   note:'The equations derive every valid equality on one or two qubits. The minimality theorem covers the one-qubit restriction. It leaves independence at two qubits unsettled.',
   notation:'ω₈ = exp(iπ/4). T applies this phase to |1⟩. S abbreviates T² and T† = T⁷. A hollow control activates on 0.'},
  {id:'qutrit',name:'Qutrit Clifford',family:'Clifford',dim:'Qutrits',paper:'blake',figure:4,page:9,
   complete:Infinity,minimal:2,example:'KC',gates:'ω₁₂, H, S, SUM',
   note:'Completeness holds for any number of qutrits. The independence argument applies through two qutrits. Equation E uses the corrected scalar ω₁₂ from EquaCert, Table 2.',
   notation:'ω₁₂ = exp(iπ/6). H is the positive Fourier transform, K = H² negates the basis label, and S = diag(1, 1, exp(2πi/3)). The circled plus adds the control modulo 3.'},
  {id:'real',name:'Real Clifford',family:'Clifford',dim:'Qubits',paper:'blake',figure:3,page:8,
   complete:Infinity,minimal:Infinity,example:'CZr',gates:'−1, H, Z, CX',
   note:'The real Clifford presentation retains the scalar −1. Completeness and independence both hold at arbitrary width.',
   notation:'H denotes the Hadamard gate and Z denotes Pauli Z. The minus sign is an explicit scalar.'},
  {id:'rev',name:'Reversible circuits',family:'Reversible',dim:'Bits',paper:'equa',figure:7,page:14,
   complete:4,minimal:null,example:'R3',gates:'X, CX, CCX',
   note:'Theorem 6.1 covers circuits on one to four bits. Rewrites need no ancillary wires. Independence of the seven equations and completeness beyond four wires are open in the paper.',
   notation:'A circled plus flips its bit. Filled and hollow controls test for 1 and 0, respectively. Crossed wires swap the two bits. The paper numbers wires from the bottom.'},
  {id:'cs',name:'Clifford+CS',family:'Clifford extensions',dim:'Qubits',paper:'blake',figure:6,page:10,
   complete:3,minimal:2,example:'CSr',gates:'ω₈, H, S, CS',
   note:'Completeness covers circuits through three qubits. The independence result covers the restriction to at most two qubits. The four SH equations correspond to k = 0, 1, 2 and 3.',
   notation:'CS applies S to the target when the control is 1. CX can be derived by conjugating CS² on its target by H. The scalar ω₈ equals exp(iπ/4).'},
  {id:'cnot',name:'CNOT-dihedral',family:'CNOT-dihedral',dim:'Qubits',paper:'blake',figure:7,page:11,
   complete:Infinity,minimal:Infinity,example:'XC',gates:'ω₈, X, T, CX',
   note:'The eleven equations describe bit flips, controlled additions and eighth-root phases. All eleven are independent in the presentation with structural permutations.',
   notation:'A vertical line with square endpoints applies exp(iπ/4) when the selected bits have odd parity. A superscript raises the entire parity gate to that power. Z = T⁴.'},
  {id:'li',name:'Multi-qutrit Clifford',family:'Clifford',dim:'Qutrits',paper:'li',figure:1,page:2,
   complete:Infinity,minimal:null,example:'C9',gates:'−ω, H, S, CZ',
   note:'These eighteen equations give a normal form for any number of qutrits. This presentation uses different scalar and gate conventions from Blake’s ten-rule presentation.',
   notation:'ω = exp(2πi/3). H is i times the positive Fourier transform. S = diag(ω, ω, 1) and S′ = H²SH². The derived swap carries a minus sign. The circled plus adds the control modulo 3.'},
  {id:'makqubit',name:'Qubit Clifford (CZ)',family:'Clifford',dim:'Qubits',paper:'makary',figure:5,page:10,
   complete:Infinity,minimal:Infinity,example:'C4',gates:'ω₈, H, S, CZ',
   note:'With structural wire permutations, these seven equations suffice at every width. Theorem 6.3 proves that seven is the minimum for this signature with exact scalars and no ancillas. Section 6.1 selects C1–C4 and C14 from Figure 1 and B0 and BC from Figure 5.',
   notation:'ω₈ = exp(iπ/4). H denotes the Hadamard gate and S = diag(1, i). Two joined dots denote CZ. The crossing in B0 is a structural swap.'},
  {id:'makreal',name:'Real Clifford (CZ)',family:'Clifford',dim:'Qubits',paper:'makary',figure:5,page:10,
   complete:Infinity,minimal:Infinity,example:'B0',gates:'−1, H, Z, CZ',
   note:'Theorem 6.3 establishes seven as the minimum for this real Clifford signature with exact signs, structural wire permutations and no ancillas. Section 6.1 selects R1–R4 and R* from Figure 1 and B0 and BR from Figure 5.',
   notation:'H denotes the Hadamard gate and Z denotes Pauli Z. Two joined dots denote CZ. The crossing in B0 is a structural swap. The scalar −1 is explicit.'}
];
