'use strict';
// Locators use the linked preprint PDFs. HQC uses the QPL manuscript.
Object.assign(PAPERS, {
  rig: {
    title: 'One Rig to Control Them All',
    authors: 'Chris Heunen, Robin Kaarsgaard and Louis Lemonnier', short: 'Heunen, Kaarsgaard and Lemonnier',
    year: 2026, id: '2510.05032', venue: 'LICS 2026', topic: 'Controlled circuits',
    note: 'Eight equations describe binary control. The corresponding rig construction identifies the chosen involution x with the swap of the two unit summands, then restricts to objects of size 2ⁿ.',
    scope: 'Theorems 9, 23, 25 and 27–29 separate structural completeness, reversible and modal circuits, computational universality and several exact quantum theories.'
  },
  eqcd: {
    title: 'Extended quantum circuit diagrams',
    authors: 'William Schober', short: 'Schober', year: 2024, id: '2410.02946', venue: 'Preprint', topic: 'Controlled circuits',
    note: 'A vertical link between operations expresses a control through an exponential. Basis changes make the roles of the two ends interchangeable.',
    scope: 'Section 3 gives sound identities. Section 4 leaves completeness open for this particular list. The later HQC presentation uses a different syntax and additional equations.'
  },
  qif: {
    title: 'Laws of Quantum Programming',
    authors: 'Mingsheng Ying, Li Zhou and Gilles Barthe', short: 'Ying, Zhou and Barthe',
    year: 2026, id: '2412.19463', venue: 'ACM Transactions on Software Engineering and Methodology 35(7)', topic: 'Controlled circuits',
    note: 'A coherent conditional chooses a circuit in each basis sector of a guard register. Changing the guard basis and flattening nested cases preserve circuit semantics.',
    scope: 'Propositions 4.1–4.3 and Theorem 4.1 treat the circuit layer of the language. The normal form for regular circuits need not be unique.'
  },
  qml: {
    title: 'An Algebra of Pure Quantum Programming',
    authors: 'Thorsten Altenkirch, Jonathan Grattage, Juliana K. Vizzotto and Amr Sabry', short: 'Altenkirch, Grattage, Vizzotto and Sabry',
    year: 2007, id: 'quant-ph/0506012', venue: 'Electronic Notes in Theoretical Computer Science', topic: 'Controlled circuits',
    note: 'The pure fragment of QML has a typed quantum conditional, linear combinations and a normalisation procedure based on evaluation.',
    scope: 'Lemma 6.2 and Proposition 6.16 give soundness and completeness for extensional equality. Measurements are outside this fragment.'
  },
  pbs: {
    title: 'PBS-Calculus: A Graphical Language for Coherent Control of Quantum Computations',
    authors: 'Alexandre Clément and Simon Perdrix', short: 'Clément and Perdrix',
    year: 2020, id: '2002.09387', venue: 'MFCS 2020', topic: 'Controlled circuits',
    note: 'Polarising beam splitters route a photon along paths that can apply gates in different orders. Feedback permits a representation of the quantum switch.',
    scope: 'Theorems 23–25 prove completeness, independence of the ten equation families and universality for the stated class of path maps.'
  },
  cpbs: {
    title: 'Resource Optimisation of Coherently Controlled Quantum Computations with the PBS-Calculus',
    authors: 'Alexandre Clément and Simon Perdrix', short: 'Clément and Perdrix',
    year: 2022, id: '2202.05260', venue: 'MFCS 2022', topic: 'Controlled circuits',
    note: 'The coloured PBS language admits wires of a specified polarisation, splitters with unused ports and gates labelled by elements of a monoid.',
    scope: 'Theorems 18–19 concern completeness and family independence. The independence claim assumes a nontrivial monoid. Section 5 studies oracle queries and the number of splitters.'
  },
  pbschannels: {
    title: 'Coherent Control and Distinguishability of Quantum Channels via PBS-Diagrams',
    authors: 'Cyril Branciard, Alexandre Clément, Mehdi Mhalla and Simon Perdrix', short: 'Branciard, Clément, Mhalla and Perdrix',
    year: 2021, id: '2103.02073', venue: 'MFCS 2021', topic: 'Controlled circuits',
    note: 'Implementations of the same channel can become distinguishable when a coherent control has access to a purification.',
    scope: 'Theorems 17, 19 and 21 characterise observational equivalence in three classes of contexts with one hole, one external input path and one external output path (Definition 13 and Remark 15).'
  }
});

PAPERS.generalized.pdf = 'https://cqi.inf.usi.ch/publications/Hierarchical_QPL2026.pdf';
PAPERS.prop.scope = 'Theorem 6.14 and Corollary 6.15 cover unitaries. Theorem 7.7 and Corollary 7.8 cover isometries with clean ancillas. Figures 6 and 9 compare the axiom lists with and without structural conjugation.';

// Figure 5 shares (28)–(32) between CQC and CCQC.
const CONTROL_BASE_RULES = [
  ['Scalar period','s(2π)','I₀','I₀ is the empty circuit on zero wires.','Fig. 5 (28)',13],
  ['Scalar addition','s(a) → s(b)','s(a + b)','Any real a and b. Applying C gives the corresponding one-qubit phase addition.','Fig. 5 (29)',13],
  ['Hadamard','H → H','I₁','Two successive Hadamards cancel.','Fig. 5 (30)',13],
  ['Wire swap','SWAP','CX₁₂ → CX₂₁ → CX₁₂','CXᵢⱼ means control i and target j. Expand each with H and a controlled P(π).','Fig. 5 (31)',13],
  ['Euler conversion','H → P(a) → H → P(b) → H','s(β₀) · [P(β₁) → H → P(β₂) → H → P(β₃)]','Use the β values determined from real a,b by the Euler functions of §4, p. 11. The scalar β₀ is essential.','Fig. 5 (32)',13]
];

const CONTROL_THEORIES = [
  {
    id: 'cqc', name: 'Control as a constructor', paper: 'control',
    theorem: 'Definitions 1–2 and 7–8 · Proposition 2 · Theorem 2', page: 14, status: 'complete',
    model: 'CQC has a scalar s(α) = exp(iα), H and a constructor C on arbitrary equal-input/output circuits. Write P(α) = C(s(α)), CX = C(HP(π)H) and CZ = C(P(π)).',
    semantics: 'Exact unitaries at every qubit width. C(f) = diag(I,f), so a scalar phase becomes a relative phase. Products act from right to left. Arrows specify time order.',
    result: 'Encoding into ordinary circuits and decoding their proofs establishes fullness and faithfulness. Figure 5 gives nine local equations on at most three wires. Assume ordinary PROP coherence, C(Iₙ) = Iₙ₊₁ and C(g ∘ f) = C(g) ∘ C(f). Any proved equality can be placed under control.',
    limits: 'The three-wire bound applies to the nine local relations of the unitary theory. Control coherence and substitution under nested controls are structural. The clean-ancilla extension has a separate rule of unbounded width.',
    related: ['prop','thesis','minimal','universal','rig','poly','generalized'],
    rules: [
      ['Idle target','C(f ⊗ I₁)','C(f) ⊗ I₁','Iₙ denotes n idle wires. The new control is first.','Fig. 3 (13)',7],
      ['Nested controls','C(C(f)) S','S C(C(f))','S exchanges the first two wires and leaves the targets fixed.','Fig. 3 (14)',7],
      ['Permute targets','C(S f S)','(I₁ ⊗ S) C(f) (I₁ ⊗ S)','S is a swap of adjacent target wires with any necessary identity padding.','Fig. 3 (15)',7],
      ...CONTROL_BASE_RULES,
      ['Control H conjugation','C(H P(α) H)','(I₁ ⊗ H) C(P(α)) (I₁ ⊗ H)','The two outer H gates can run unconditionally. Any real α.','Fig. 5 (33)',13],
      ['Control phase conjugation','C(P(−α) H P(α))','(I₁ ⊗ P(−α)) C(H) (I₁ ⊗ P(α))','Only H needs the extra control. Any real α.','Fig. 5 (34)',13],
      ['Control a two-wire target','C(H₁ CZ H₁)','H₂ C(CZ) H₂','The subscript counts wires from one inside each expression. H acts on the first target.','Fig. 5 (35)',13],
      ['Conjugate by CZ','C(CZ H₁ CZ)','CZ₂₃ C(H₁ ⊗ I₁) CZ₂₃','The outer control is wire 1 on the right. CZ acts on the two target wires.','Fig. 5 (36)',13],
      ['Compute and uncompute','C(h f g)','(I₁ ⊗ h) C(f) (I₁ ⊗ g)','First derive h ∘ g = I. Apply g first and h last. For CQC circuits this is a consequence of the local equations (Proposition 2, p. 13).','Eq. (16) · Prop. 2 (p. 13)',9]
    ]
  },
  {
    id: 'ccqc', name: 'Five independent relations with conjugation', paper: 'control',
    theorem: 'Definition 3 (p. 9) · Corollary 1 · Proposition 7 (p. 34)', page: 14, status: 'complete',
    model: 'CCQC uses H and scalar phases s(α). Set P(α) = C(s(α)) and CX = C(HP(π)H). Conjugation is available structurally whenever h g = I is derivable.',
    semantics: 'All qubit unitaries, with the phase retained. The arrows below specify chronological gate order.',
    result: 'The four special conjugation equations (33)–(36) now follow structurally. Equations (28)–(32) suffice and each family is necessary. Proposition 7 uses scalar occurrence and gate parity arguments.',
    limits: 'Independence is relative to the conjugated PROP. The five families include real parameters and rely on the control and conjugation laws.',
    related: ['prop','thesis','minimal','rig'],
    rules: CONTROL_BASE_RULES
  },
  {
    id: 'aqcclean', name: 'Controlled circuits with clean ancillas', paper: 'control',
    theorem: 'Theorem 3 · Corollary 2 (p. 17)', page: 16, status: 'complete',
    model: 'AQC extends CQC with preparation |0⟩ and release ⟨0|. Only endomorphisms may be controlled. AQCclean restricts the whole circuit to isometries.',
    semantics: 'Equality of linear isometries between qubit registers. Every released wire has returned to |0⟩ with certainty.',
    result: 'Move preparations and releases outside control, then reduce equality to the action of a unitary on the prepared subspace. A cosine–sine decomposition proves the needed subspace identity. The conjugated version needs (28)–(32) and (40)–(42).',
    limits: 'The ambient language admits postselection. Completeness here is for the clean fragment. Equation (43) permits an arbitrary target width. The conjugated presentation absorbs this rule into its proof language.',
    related: ['extensions','prop','thesis'],
    rules: [
      ['Clean cancellation','⟨0|0⟩','I₀','Prepare and immediately release the same wire.','Fig. 6 (40)',16],
      ['Zero phase branch','P(α)|0⟩','|0⟩','P(α) = diag(1,exp(iα)), for all real α.','Fig. 6 (41)',16],
      ['Zero CZ branch','CZ (|0⟩ ⊗ I₁)','|0⟩ ⊗ I₁','The other input is arbitrary.','Fig. 6 (42)',16],
      ['Move the ancilla','C(A† f A)','(I₁ ⊗ A†) C(f) (I₁ ⊗ A)','A = |0⟩ ⊗ Iₙ. The outer control is separate from the ancilla, and f has n + 1 wires.','Fig. 6 (43)',16],
      ['Inactive branch','C(f) (|0⟩ ⊗ Iₙ)','|0⟩ ⊗ Iₙ','Derived for any clean endomorphism f on n wires.','Proposition 5',16],
      ['Active branch','C(f) (|1⟩ ⊗ Iₙ)','|1⟩ ⊗ f','Derived for any clean endomorphism f. Prepare |1⟩ by applying X to |0⟩.','Proposition 5',16]
    ]
  },
  {
    id: 'controlledprop', name: 'Controlled PROPs with and without conjugation', paper: 'prop',
    theorem: 'Theorem 6.14 · Corollary 6.15 (p. 23) · Theorem 7.7 (p. 25) · Corollary 7.8 (p. 26)', page: 22, status: 'complete',
    model: 'CQC uses scalar phases s(α), H and control on |1⟩. ACQC adds preparation and clean release of |0⟩. Their conjugated variants CCQC and ACCQC allow a derived left inverse to move a computation outside control.',
    semantics: 'Exact qubit unitaries for CQC and CCQC, and exact isometries for ACQC and ACCQC. Write P(α) = diag(1,exp(iα)), CP(α) = C(P(α)) and CCZ = C(CZ). Arrows indicate time order.',
    result: 'Figure 6 gives nine relations on at most three wires, or five on at most two with structural conjugation. Reduction to simpler gates lets the authors transfer ordinary circuit proofs. For clean ancillas the cosine–sine decomposition yields the thirteen relations in Figure 9, reduced to eight on at most two wires with conjugation.',
    limits: 'The thirteen include (ca), which applies to arbitrary widths. The authors leave open whether local relations can replace it in this language. Completeness is restricted to isometries in the ancilla case. The five-family independence argument is in the earlier paper, Proposition 7.',
    related: ['control','thesis','minimal','poly','rig','generalized'],
    rules: [
      ['Hadamard with exact phase','H','s(−π/4) · [S → H → S → H → S]','S = P(π/2). The scalar is needed under further control.','Fig. 7 (23)',19],
      ['Move X past a phase','X → P(α)','s(α) · [P(−α) → X]','X = H P(π) H. The scalar depends on the real angle α.','Fig. 7 (24)',19],
      ['Controlled Hadamard','CH','A → CZ → A†','A runs P(π/2) → H → P(π/4) → H on the target alone. Reverse and adjoint these gates after CZ.','Fig. 7 (26)',19],
      ['Controlled phase','CP(α)','P₁(α/2) → P₂(α/2) → CX₁₂ → P₂(−α/2) → CX₁₂','Real α. Labels 1 and 2 denote the control and target.','Fig. 7 (27)',19],
      ['Doubly controlled Z','CCZ','CS₁₂ → CS₁₃ → CX₂₃ → CS₁₃† → CX₂₃','CS = CP(π/2). The first two wires control Z on the third.','Fig. 7 (28)',19],
      ['Fix one CCZ control to zero','CCZ (|0⟩ ⊗ I₂)','|0⟩ ⊗ I₂','The first qubit is freshly prepared. The other two wires are arbitrary.','Fig. 10 (39)',26],
      ['Fix one CCZ control to one','CCZ (|1⟩ ⊗ I₂)','|1⟩ ⊗ CZ','The first qubit is prepared by X after |0⟩. Only the two remaining wires acquire the conditional phase.','Fig. 10 (40)',26]
    ]
  },
  {
    id: 'controlbases', name: 'Converting controls between bases', paper: 'prop',
    theorem: 'Section 8 · Examples 8.2, 8.4, 8.6, 8.8 and 8.10', page: 27, status: 'context',
    model: 'A polycontrolled PROP carries several control functors. Write Cᵥ for control on a state |v⟩. The example uses only scalar phases and the two tests |1⟩ and |−⟩.',
    semantics: 'The tested subspace activates the target and its orthogonal complement acts as the identity. Matrix products act from right to left.',
    result: 'Two choices of control turn scalar phases into rotations in two bases. These generate all qubit unitaries with nesting. Section 8 distinguishes reordering nested controls, commuting tests on one wire, conversion between tests and exhaustion of basis states.',
    limits: 'Example 8.2 establishes expressibility for the two-basis language. The completeness theorems in Sections 6–7 use different generators. Tests on |1⟩ and |−⟩ need not commute on one control wire.',
    related: ['control','poly','rig','generalized'],
    rules: [
      ['Generate H from two tests','H','exp(−iπ/4) · A B A','A = C₁(i) and B = C₋(i). Here i is a scalar and the minus subscript means the state (|0⟩ − |1⟩)/√2.','Example 8.2',27],
      ['Flip the control value','(X ⊗ I) C₁(f)','C₀(f) (X ⊗ I)','X acts only on the control. Opposite basis values are exchanged.','Eq. (43) · Example 8.8',27],
      ['Shift a qudit test','(T ⊗ I) Cₖ(f)','C[k+1 mod d](f) (T ⊗ I)','T sends |j⟩ to |j + 1 mod d⟩ on the control qudit only. Test k before T or k + 1 after T.','Example 8.8',27]
    ]
  },
  {
    id: 'polycontrol', name: 'Value controls in every finite dimension', paper: 'poly',
    theorem: 'Definitions 2.1, 2.6–2.8 · Theorems 3.1, 3.9–3.11 and 4.17', page: 13, status: 'complete',
    model: 'Fix d ≥ 2. Use scalar phases s(θ), adjacent two-level Hadamards Hᵣ,ᵣ₊₁ and a constructor Cₖ for each level k = 0,…,d−1. Set Pₖ(θ) = Cₖ(s(θ)).',
    semantics: 'Exact equality in U(dⁿ). Cₖ(f) applies f on the sector |k⟩ of the first qudit and acts identically on every other sector.',
    result: 'Finite local schemata derive the three global control laws. A reflected Gray ordering turns adjacent optical modes into neighbours differing in one digit. Proofs transfer from single-photon linear optics and decoding recovers the original circuit.',
    limits: 'Each circuit has one fixed local dimension. The bounded diagrams in Figures 2–3 use level indices, real angles and finite indexed products. Arbitrary nesting comes from the syntax.',
    related: ['control','prop','rig','prime','li'],
    rules: [
      ['Mixed-control compatibility','Cₐ(Cᵦ(f)) S','S Cᵦ(Cₐ(f))','S swaps just the first two wires. Any a,b in the level set, including a = b.','Def. 2.2 · Thm. 3.9',9],
      ['Different branches','Cₐ(f) Cᵦ(g)','Cᵦ(g) Cₐ(f)','Require a ≠ b on the same control and equal target arities. The targets may overlap.','Def. 2.2 · Thm. 3.10',9],
      ['Exhaustivity','∏ₖ Cₖ(f)','I₁ ⊗ f','Use each value k = 0,…,d−1 exactly once on the same control. All branches have the same f.','Def. 2.2 · Thm. 3.11',9],
      ['All phase branches','∏ₖ Pₖ(θ)','s(θ) · I₁','Run over all d levels of one wire, with the same real θ.','Fig. 3 (ExP)',7],
      ['All Hadamard branches','∏ₖ Cₖ(Hᵢⱼ)','I₁ ⊗ Hᵢⱼ','Run over all d control values. Use the same ordered pair i ≠ j on the target throughout. The case i = j is the identity by Definition B.3.','Fig. 3 (ExH)',7],
      ['Disjoint Hadamards','Hᵢⱼ Hₖₗ','Hₖₗ Hᵢⱼ','On one wire, all four levels must be distinct.','Fig. 3 (SHH)',7],
      ['Disjoint phase','Hᵢⱼ Pₖ(θ)','Pₖ(θ) Hᵢⱼ','Require i, j and k pairwise distinct, with θ real.','Fig. 3 (SHP)',7]
    ]
  },
  {
    id: 'hqc', name: 'Generalised control and real powers', paper: 'generalized',
    theorem: 'QPL manuscript · Theorems 4.4, 5.9 and 5.10', page: 12, status: 'complete',
    model: 'Hierarchical qubit circuits extend ±X, ±Z, H and the scalar −1 with real powers and the binary control product ⊙. Both operations accept compound circuits. Arrows give time order. Matrix products act from right to left.',
    semantics: 'Exact unitary equality. U ⊙ V = exp((Log U ⊗ Log V)/(iπ)) and U↑a = exp(a Log U). Use eigenangles in (−π,π], including +π for −1.',
    result: 'Figure 4 organises 23 relations into ordinary gates, products, powers and congruence. E(1) and E(2) are redundant. A translation proves completeness of the core. Diagonalising subcircuits then eliminates successively deeper levels of the hierarchy.',
    limits: 'V ↦ U ⊙ V preserves sequential composition for every V exactly when U is Hermitian. Nested powers need the spectral condition in Theorem 3.5. For example, ((−1)↑2)↑½ = 1 but (−1)↑1 = −1.',
    related: ['control','eqcd','rig'],
    rules: [
      ['Unit and associativity','(U ⊙ V) ⊙ W','U ⊙ (V ⊙ W)','All factors unitary. The scalar −1 is the two-sided unit.','Theorem 3.1',4],
      ['Ordinary control','Z ⊙ U','|0⟩⟨0| ⊗ I + |1⟩⟨1| ⊗ U','Z = diag(1,−1). In particular Z ⊙ X is CX.','Theorem 3.2',5],
      ['Spectral branches','U ⊙ V','∑ⱼ |bⱼ⟩⟨bⱼ| ⊗ (V↑aⱼ)','Choose an orthonormal eigenbasis of U with eigenvalues exp(iπaⱼ) and −1 < aⱼ ≤ 1.','Theorem 3.2',5],
      ['Scalar powers','U ⊙ exp(iπa)','U↑a','Valid for all U when −1 < a ≤ 1. Any real a works for Hermitian U.','Theorem 3.4',5],
      ['Hadamard from powers','H','X↑½ → Z↑(−¼) → X↑(−½) → Z → X↑½ → Z↑¼ → X↑(−½)','Use the specified powers of the Pauli gates. The middle Z has exponent 1. This relation is derivable from others in the list.','Fig. 4 E(1)',8],
      ['Bit flip from a basis change','X','H Z H','One wire. This relation is redundant in the full presentation.','Fig. 4 E(2)',8],
      ['Negated Z','−Z','X Z X','The sign is part of the one-wire unitary. Under ⊙ the negative sign exchanges the active computational basis state.','Fig. 4 E(3)',8],
      ['Negated X','−X','Z X Z','The sign is part of the one-wire unitary. Z exchanges the eigenvectors |+⟩ and |−⟩.','Fig. 4 E(4)',8],
      ['Exchange two wires','SWAP','(Z ⊙ X) → (X ⊙ Z) → (Z ⊙ X)','The middle CX has the lower wire as its control. The register order is fixed throughout.','Fig. 4 E(5)',8],
      ['Euler relation','X↑θ₁ → Z↑θ₂ → H','((−1)↑φ₀) · [Z↑φ₁ → X↑φ₂ → Z↑φ₃]','For real θ₁,θ₂ choose (πφ₀,πφ₁,πφ₂,πφ₃) = Euler(πθ₁,πθ₂) using Appendix B, p. 16, including its zero cases. Keep the scalar.','Fig. 4 E(6)',8],
      ['Scalar period','(−1)↑2','I₀','The base −1 is a scalar. I₀ is the empty circuit.','Fig. 4 E(7)',8],
      ['Identity factor','U ⊙ Iₘ','Iₙ₊ₘ','U has n wires. The logarithm of the identity is zero.','Fig. 4 E(8)',8],
      ['Compose under Z control','Z ⊙ (V U)','(Z ⊙ V) (Z ⊙ U)','U and V act on the same target wires. Both tests use the same additional control. This rule uses Z as the first factor.','Fig. 4 E(9)',8],
      ['Exchange factors','U ⊙ V','Sₘₙ (V ⊙ U) Sₙₘ','U has n wires and V has m. Sₙₘ exchanges the two blocks, and Sₘₙ restores the original order.','Fig. 4 E(10)',8],
      ['A phase from a scalar','Z ⊙ ((−1)↑a)','Z↑a','Any real a. The left input Z is Hermitian, so there is no restriction to a principal interval here.','Fig. 4 E(11)',8],
      ['Conjugate a target','V ⊙ (P† U P)','(I ⊗ P†) (V ⊙ U) (I ⊗ P)','P is unitary on the target register of U. The idle register matches V.','Fig. 4 E(12)',8],
      ['Complementary lower controls','(U ⊙ Z) → (U ⊙ (−Z))','U ⊗ I₁','The last wire is tested on |1⟩ and then |0⟩. U acts on the upper register in both branches.','Fig. 4 E(13)',8],
      ['Separate a diagonal factor','(Λ λ(x,ρ)) ⊙ Γ','(Λ ⊙ Γ) (λ(x,ρ) ⊙ Γ)','Λ and Γ are prefixes of diagonal forms built from distinct basis words with angles in (−π,π]. The n-bit word x is absent from Λ and −π < ρ ≤ π.','Fig. 4 E(14)',8],
      ['Single-word phases','λ(x,ρ) ⊙ λ(y,γ)','λ(xy,ργ/π)','λ(x,ρ) phases only the basis word x by exp(iρ). Concatenate x and y, with both angles in (−π,π].','Fig. 4 E(15)',8],
      ['Zeroth power','U↑0','Iₙ','U is any n-wire circuit. The identity has the same width.','Fig. 4 E(16)',8],
      ['First power','U↑1','U','Any circuit U, including a scalar.','Fig. 4 E(17)',8],
      ['Add exponents','(U↑a)(U↑b)','U↑(a + b)','Any real a,b, with the same base U in each factor.','Fig. 4 E(18)',8],
      ['Power of an identity','Iₙ↑a','Iₙ','Every real a and every width n.','Fig. 4 E(19)',8],
      ['Power of a conjugate','P† (U↑a) P','(P† U P)↑a','P and U are unitaries of equal width. The exponent is real.','Fig. 4 E(20)',8],
      ['Power of a diagonal prefix','(Λ λ(x,ρ))↑a','(Λ↑a) λ(x,aρ)','Λ is a prefix of a diagonal form on n wires with distinct words and angles in (−π,π]. The n-bit word x is absent from Λ, −π < ρ ≤ π and a is real. The resulting angle aρ may lie outside that interval.','Fig. 4 E(21)',8],
      ['Congruence for powers','V↑a','W↑a','Require a proof of V = W at the preceding stage of the congruence construction in §4.1. The widths agree and a is real. The initial stage uses E(1)–E(21).','Fig. 4 E(22)',8],
      ['Congruence for control products','U ⊙ V','U ⊙ W','Require a proof of V = W at the preceding stage of §4.1. V and W have the same width, and U is any fixed circuit. Exchange factors with E(10) for substitution on the left.','Fig. 4 E(23)',8]
    ]
  },
  {
    id: 'rigcontrol', name: 'Eight structural laws of binary control', paper: 'rig',
    theorem: 'Definitions 6 and 15 · Corollary 18 · Theorem 23', page: 11, status: 'complete',
    model: 'Start with a PROP P containing only endomorphisms and a chosen one-wire involution x. Add positive and negative controls C₁ and C₀. Write ⊗ for parallel composition and Iₙ for n idle wires.',
    semantics: 'Definition 15 identifies x with the swap of the two unit summands of 1 ⊕ 1 in the rig completion. Restrict to the full subcategory on objects of size 2ⁿ. Positive control is I ⊕ f and negative control is f ⊕ I, where ⊕ means direct sum.',
    result: 'The authors construct inverse maps between this restriction and the freely controlled PROP. All eight laws appear below. Products act from right to left.',
    limits: 'Particular matrix models can impose additional relations. The universal property establishes structural minimality. Whether each of the eight laws is independent is a separate question raised in §6.',
    related: ['control','prop','poly','feng'],
    rules: [
      ['(a) Composition','C₁(g ∘ f)','C₁(g) ∘ C₁(f)','Use the same control and equal-width target circuits.','Def. 6(a) · Fig. 1',5],
      ['(b) Identity','C₁(Iₙ)','Iₙ₊₁','Control adds one wire, including when n = 0.','Def. 6(b) · Fig. 1',5],
      ['(c) Strength','C₁(f ⊗ Iₘ)','C₁(f) ⊗ Iₘ','Leave the trailing m idle wires outside control.','Def. 6(c) · Fig. 1',5],
      ['(d) Colour change','(x ⊗ Iₙ) C₀(f) (x ⊗ Iₙ)','C₁(f)','The chosen involution x acts on the control wire.','Def. 6(d) · Fig. 1',5],
      ['(e) Complementarity','C₀(f) C₁(f)','I₁ ⊗ f','Both branches apply the same f.','Def. 6(e) · Fig. 1',5],
      ['(f) Commutativity','C₀(f) C₁(g)','C₁(g) C₀(f)','Opposite tests on the same wire commute even when f and g do not.','Def. 6(f) · Fig. 1',5],
      ['(g) Swap','C₁(x) S C₁(x) S C₁(x)','S','S exchanges the two wires. The middle controlled x is reversed by the swaps.','Def. 6(g) · Fig. 1',5],
      ['(h) Swap coherence','(S ⊗ Iₙ) C₁(C₁(f))','C₁(C₁(f)) (S ⊗ Iₙ)','Exchange the two positive controls of f on n targets.','Def. 6(h) · Fig. 1',5]
    ]
  },
  {
    id: 'rigunitary', name: 'From binary control to all qubit unitaries', paper: 'rig',
    theorem: 'Section 5.5 · Theorem 28', page: 15, status: 'complete',
    model: 'Add H, scalar s(α) and Z(α) = diag(1,exp(iα)), with x = H Z(π) H. The eight control laws apply to compound gates and scalars.',
    semantics: 'All qubit unitaries with exact phase. C₁ activates on |1⟩ and C₀ on |0⟩.',
    result: 'Equations (21), (22), (25), (26) and (27) supplement the eight laws. They give the scalar period and addition, Hadamard cancellation, Euler conversion and the identification of a controlled scalar. Conjugation follows from control, enabling a reduction to the controlled qubit presentation.',
    limits: 'The link between the two kinds of phase must be imposed in this construction. The general structural theorem alone does not identify them.',
    related: ['control','prop','minimal'],
    rules: [
      ['Controlled scalar','C₁(s(α))','Z(α)','Real α. A scalar on zero wires becomes a gate on one wire.','Eq. (27)',15],
      ['Conjugation','C₁(h f h⁻¹)','(I₁ ⊗ h) C₁(f) (I₁ ⊗ h⁻¹)','Use invertible h on the target register. The proof uses composition, opposite-branch commutation and complementarity.','Eq. (20)',15],
      ['Phase addition','Z(a) Z(b)','Z(a + b)','Consequence of scalar addition, control functoriality and the controlled-scalar equation.','Eqs. (22), (24), (27)',15]
    ]
  },
  {
    id: 'rigdiscrete', name: 'Clifford and discrete extensions under control', paper: 'rig',
    theorem: 'Section 5.5 · Theorem 29', page: 16, status: 'complete',
    model: 'A larger language uses ω = exp(iπ/4), V = HSH, S = diag(1,i), and binary controls. Choose V² = X as the distinguished involution.',
    semantics: 'Exact matrix identities between Clifford circuits, between Gaussian Clifford+T circuits, or between Clifford+T circuits on at most two qubits.',
    result: 'Four extra relations recover known presentations in the rig language. The Gaussian fragment uses S, K = exp(−iπ/4)H, X, CX and CCX. Ordinary H and T also have expressions in the larger theory.',
    limits: 'Derivations can pass through that larger language. The two-qubit qualifier belongs to ordinary Clifford+T. Theorem 29 gives no all-width completeness claim for the full controlled language.',
    related: ['blake','selinger','tofhad'],
    rules: [
      ['Scalar order','ω⁸','I₀','ω is a scalar. I₀ denotes the empty circuit.','Eq. (28)',16],
      ['Fourth root of identity','V⁴','I₁','V² is the chosen one-wire involution.','Eq. (29)',16],
      ['Braid','S V S','V S V','One wire. Take S = diag(1,i) and V = HSH, including the scalar phase.','Eq. (30)',16],
      ['Quarter-turn phase','S','C₁(ω²)','Controlling the scalar i produces S. Similarly T = C₁(ω).','Eq. (31)',16]
    ]
  },
  {
    id: 'rigv', name: 'The controlled square root of NOT', paper: 'rig',
    theorem: 'Figure 3 · Theorem 27 and discussion on p. 15', page: 14, status: 'partial',
    model: 'Generate circuits from V with V⁴ = I and binary control, taking x = V². The intended V has diagonal entries (1+i)/2 and off-diagonal entries (1−i)/2.',
    semantics: 'The interpretation includes V, controlled V and iterated controls. The theorem concerns computational universality.',
    result: 'V² gives X, and controlling V gives a computationally universal model. The same abstract order relation permits other interpretations and does not fix all equations of the intended matrix model.',
    limits: 'The authors leave the additional relations for completeness of controlled V open here. Theorem 29 uses extra generators and different target fragments.',
    related: ['control','ch'],
    rules: [
      ['Controlled square','C₁(V) C₁(V)','C₁(X)','Use V² = X on the same target and the same control.','Def. 6(a) and §5.4',14],
      ['Sleator–Weinfurter','CC(f²)','Cᵦ(f) → CXₐᵦ → Cᵦ(f†) → CXₐᵦ → Cₐ(f)','Read arrows in time order. Here a,b are distinct positive control wires outside the unitary target f. Setting f = V gives Toffoli.','Fig. 3 · §5.2',12]
    ]
  },
  {
    id: 'rigperm', name: 'Reversible circuits from controlled NOT', paper: 'rig',
    theorem: 'Theorem 9 · Section 5.1', page: 6, status: 'complete',
    model: 'A single involution X generates the base theory. Apply either polarity of control to any circuit, including an already controlled one.',
    semantics: 'Equality of permutations on all 2ⁿ strings at every width n.',
    result: 'The authors encode adjacent transpositions along a Gray ordering as controlled flips and prove the inverse correspondence. The eight control laws plus involutivity present all permutations.',
    limits: 'This permits controls of arbitrary depth. It changes the syntax of the ancilla-free X, CX, CCX presentation studied by '+PAPERS.equa.short,
    related: ['feng','lafont','equa','tofcat'],
    rules: [
      ['Involution','X X','I₁','The only generator of the base PROP is a self-inverse bit flip.','Def. 4 and §3',5],
      ['Shared control','CX₁₂ CX₁₃','CX₁₃ CX₁₂','Distinct wires 1,2,3. The target flips share one positive control.','Eq. (11)',12]
    ]
  },
  {
    id: 'rigmodal', name: 'Modal quantum circuits over the binary field', paper: 'rig',
    theorem: 'Proposition 24 · Theorem 25', page: 13, status: 'complete',
    model: 'Modal bits use X and J = [[1,1],[1,0]] over the two-element field, with binary controls. Each n-wire matrix has size 2ⁿ.',
    semantics: 'Equality in GL(2ⁿ, 𝔽₂). This is a finite-field model of modal quantum theory.',
    result: 'Gray ordering transfers a matrix presentation. Three single-wire relations and one two-wire relation supplement the eight control laws. Sending J to the identity witnesses independence of the two-wire relation.',
    limits: 'Arithmetic uses addition modulo two. The interpretation differs from complex unitary semantics and from Boolean permutations.',
    related: ['lafont','control'],
    rules: [
      ['Order of X','X²','I₁','The distinguished gate X exchanges the two basis vectors.','Eq. (12)',13],
      ['Order of J','J³','I₁','J is invertible over 𝔽₂.','Eq. (13)',13],
      ['Mixed relation','J X J','X','All three factors act on one modal bit.','Eq. (14)',13],
      ['Independent relation','A SWAP A','B D B A B D B','A = controlled J from wire 1 to 2, D = controlled J from 2 to 1, and B = CX from 1 to 2. All controls are positive.','Eq. (18)',13]
    ]
  },
  {
    id: 'mixedtoffoli', name: 'Mixed-polarity multi-controlled Toffoli', paper: 'feng',
    theorem: 'Proposition 2 (p. 7) · Theorems 1 (p. 4), 2 (p. 11) and 3', page: 12, status: 'complete',
    model: 'G(P,N,t) flips bit t exactly when every member of P is 1 and every member of N is 0. Positive and negative control sets are disjoint and exclude t. Juxtaposition denotes circuit order.',
    semantics: 'Two n-bit circuits are equal when they implement the same permutation.',
    result: 'Five reversible transformations reduce circuits to a unique canonical form for a fixed Hamiltonian path on the Boolean cube. The last rule moves a polarity change through a sequence of fully specified flips.',
    limits: 'The number of controls and the length of Rule 5 are unbounded. Canonical expansion may be exponential. The result uses mixed-polarity gates throughout the proof.',
    related: ['rig','equa','tofcat','iwama'],
    rules: [
      ['Involution','A A','I','A is any mixed-polarity controlled flip.','Rule 1',3],
      ['Join polarities','G(P,N∪{p},t) G(P∪{p},N,t)','G(P,N,t)','p is a fresh control distinct from t and outside P and N.','Rule 2',3],
      ['Incompatible guards','A B','B A','A and B require opposite values on at least one common control.','Rule 3',3],
      ['Exchange targets','S F(q=b,p)','F(p=b,q) S','S = CX(p,q) CX(q,p) CX(p,q). F(q=b,p) flips p conditioned on q=b and the same external P,N. Use b = 0 or 1 and p ≠ q outside P,N.','Rule 4',3],
      ['Change polarity','A₀ A₁ W₁ A₁ A₀','W₀','Take m ≥ 1 and distinct q₀,…,qₘ outside P,N. Every A and B uses the same external controls P,N. Aᵦ flips q₀ if q₁,…,qₘ all equal b. Wᵦ runs B₁,…,Bₘ then Bₘ₋₁,…,B₁. Bᵢ flips qᵢ if q₀=b, q₁,…,qᵢ₋₁ are 0 and qᵢ₊₁,…,qₘ are 1.','Rule 5',3]
    ]
  },
  {
    id: 'realch', name: 'Real Clifford with controlled Hadamard', paper: 'ch',
    theorem: 'Proposition 3.1 · Theorem 8.9', page: 12, status: 'complete',
    model: 'H, Z, CZ, CH and structural swaps, without ancillary wires. CH is a two-wire generator. Negative controls are abbreviations.',
    semantics: 'Exact equality of the real unitary matrices represented by these circuits at any width.',
    result: 'The proof transfers an auxiliary matrix-group presentation to circuits, treating the small widths separately. Figure 4 includes an indexed equation for each n ≥ 5.',
    limits: 'This presentation uses ordinary circuit composition. The auxiliary matrix-group presentation in Figure 8 and the circuit equations in Figure 4 have different roles.',
    related: ['equa','tofhad','blake','control'],
    rules: [
      ['Controlled involution','CH CH','I₂','Repeat on the same control and target.','Fig. 4 (5)',5],
      ['Complementary Hadamards','C₀(H) C₁(H)','I₁ ⊗ H','Use opposite polarities on the same control and target.','Fig. 4 (7)',5],
      ['Disjoint branches','C₁(H) C₀(Z)','C₀(Z) C₁(H)','Both gates have the same control wire. Their active branches differ.','Fig. 4 (10)',5],
      ['Overlapping gates','CZ₁₂ CH₂₃','CH₂₃ CZ₁₂','Three distinct wires. The common wire is the control of H.','Fig. 4 (13)',5]
    ]
  },
  {
    id: 'eqcdcontrol', name: 'Extended quantum circuit diagrams', paper: 'eqcd',
    theorem: 'Sections 2.2–2.3 and 3.1–3.4 · Section 4', page: 7, status: 'partial',
    model: 'Exponential diagrams link gates vertically. In these examples C₀ and C₁ test the two computational basis states. The target operations U and V are arbitrary unitaries of the same size.',
    semantics: 'Exact matrices for unitary diagrams. The paper also distinguishes additional rules for circuits ending in measurements.',
    result: 'The exponential interpretation gives control fusion, expansion and commutation. Opposing control symbols suppress an overlap even if the target operations fail to commute.',
    limits: 'The paper gives sound transformations, leaving completeness open for this list. Its rule (g) follows from (d)–(f). The later hierarchical calculus adds explicit congruence and diagonalisation rules.',
    related: ['generalized','control','rig'],
    rules: [
      ['Fuse controls','C₁(U) → C₁(V)','C₁(VU)','Arrows denote time order. VU denotes matrix multiplication. Use a single shared test.','§3.2 (d)',7],
      ['Expand a target','I₁ ⊗ U','C₀(U) C₁(U)','Both tests refer to the same wire and exhaustive pair of basis states.','§3.2 (e)',7],
      ['Forced commutation','C₀(U) C₁(V)','C₁(V) C₀(U)','A shared wire has orthogonal control symbols. The remaining targets may be the same.','§3.2 (f)',7]
    ]
  },
  {
    id: 'quantumcase', name: 'Quantum if and case statements', paper: 'qif',
    theorem: 'Propositions 4.1–4.3 · Definitions 4.2–4.3 · Theorem 4.1', page: 14, status: 'partial',
    model: 'Write Qq(A,B) for coherent choice of A on |0⟩ and B on |1⟩ of guard q. The branches leave q untouched. General guards can use an orthonormal basis of a register.',
    semantics: 'Equality of unitary actions after adding idle wires for variables absent on either side. The guard stays coherent.',
    result: 'For regular circuits, basis changes and distribution turn nested conditionals into sequences of flat conditionals. Each branch then contains only gates or skips.',
    limits: 'Regularity requires both directions of every guard basis change to be implementable using basic gates. The normal form need not be unique, so this reduction alone does not establish equational completeness.',
    related: ['qml','control','poly'],
    rules: [
      ['Change of basis','Qψ(A,B)','U Qφ(A,B) U†','U acts only on the guard and sends each |φᵢ⟩ to |ψᵢ⟩ up to a phase. Read the matrix product from right to left.','Prop. 4.1(1)',11],
      ['Equal branches','Qq(A,A)','A','Pad A by the identity on the guard.','Prop. 4.1(3)',11],
      ['Distribute a case','Qp(A,Qq(B,C))','Qq(Qp(A,B),Qp(A,C))','The guards p,q are distinct and A leaves q untouched. The usual guard restrictions apply on each side.','Prop. 4.1(4)',11],
      ['Flatten two guards','Qp(Qq(A,B),Qq(C,D))','Qpq(A,B,C,D)','Use the product basis in order 00, 01, 10, 11. No branch operates on either guard.','Prop. 4.1(5)',11],
      ['Compose cases','Qq(A,B) → Qq(C,D)','Qq(A → C,B → D)','Arrows denote time order. Both tests use the same basis on q.','Prop. 4.2(7)',11]
    ]
  },
  {
    id: 'pureqml', name: 'Pure QML and coherent conditionals', paper: 'qml',
    theorem: 'Definitions 4.1 and 6.1 · Figure 5 · Lemma 6.2 · Proposition 6.16', page: 20, status: 'complete',
    model: 'Measurement-free QML terms with products, let expressions, superpositions and the coherent conditional if°. Write Q(t,u,v) for “if° t then u else v”.',
    semantics: 'Extensional equality of the isometries denoted by terms in a common typing context with the same result type.',
    result: 'Normalisation by evaluation reifies semantic values as terms. Each term is provably equal to its normal form, so extensionally equal terms have a derivation.',
    limits: 'The pure typing discipline imposes orthogonality and normalisation on coherent data. Decidability also assumes equality of the scalar expressions can be decided.',
    related: ['qif','control'],
    rules: [
      ['True branch','Q(true,u,v)','u','Use a well-typed conditional. The quantum theory inherits the classical β-equations.','Def. 4.1 · §6.4',8],
      ['False branch','Q(false,u,v)','v','Use a well-typed conditional with the same result type for both branches.','Def. 4.1',8],
      ['Linearity of the guard','Q(λt + κs,u,v)','λQ(t,u,v) + κQ(s,u,v)','λ,κ are complex amplitudes. Both sides must be well typed and satisfy the quantum side conditions.','Def. 6.1',15]
    ]
  },
  {
    id: 'pbscontrol', name: 'Coherent routing and the quantum switch', paper: 'pbs',
    theorem: 'Proposition 15 · Theorems 23–24 and 25 (p. 11)', page: 10, status: 'complete',
    model: 'Traced PBS diagrams have polarising splitters B, path swaps S, polarisation flips F and boxes [U] for arbitrary complex q × q matrices, q ≥ 1. Here ⊕ puts paths side by side.',
    semantics: 'For each input path and polarisation, compare the output path, polarisation and data matrix. Keep the route even if the accumulated matrix is zero.',
    result: 'Normal forms separate pathwise matrix actions from routing. The ten equation families of Figure 3 are complete and independent. The class SLPₙ consists of permutations of the path–polarisation pairs with a data matrix for each pair. Every such map has a diagram.',
    limits: 'The routing model includes feedback. The minimality theorem concerns equation families, with extra conditions for particular numerical instances on p. 11. Gate count is a separate optimisation problem.',
    related: ['cpbs','pbschannels','qif'],
    rules: [
      ['Identity box','[I]','wire','I is the q × q identity on the data register.','Fig. 3 (1)',9],
      ['Polarisation and data','F [U]','[U] F','The flip and the data register act on separate factors of the same path.','Fig. 3 (2)',9],
      ['Move equal boxes','B ([U] ⊕ [U])','([U] ⊕ [U]) B','Both inputs carry the same data matrix U.','Fig. 3 (3)',9],
      ['Remove an unreachable box','Tr₂((I ⊕ [V]) B (I ⊕ [U]) B)','Tr₂((I ⊕ [U]) B)','Tr₂ feeds the lower output back to the lower input. Products act from right to left. The loop through V is unreachable from the upper input.','Fig. 3 (4)',9],
      ['Exchange polarisation','(F ⊕ F) B (F ⊕ F)','S B','Flip both paths before and after the splitter. S is a swap of paths.','Fig. 3 (5)',9],
      ['Fuse boxes','[U] → [V]','[VU]','Arrows denote time order. The right-hand label is a matrix product.','Fig. 3 (6)',9],
      ['Closed component','loop([U])','empty diagram','Trace an isolated one-wire box. No external path can enter the loop.','Fig. 3 (7)',9],
      ['Double splitter','B B','two idle paths','Both splitters act on the same pair of paths.','Fig. 3 (8)',9],
      ['Three-path routing','B₁₂ B₂₃ B₁₂','S₁₂ B₂₃ S₁₂','Subscripts label adjacent paths. S is an ordinary wire exchange.','Fig. 3 (9)',9],
      ['Conjugated flip','B (F ⊕ I) B','(F ⊕ I) B (F ⊕ I)','F acts on the upper path. I leaves the lower path unchanged.','Fig. 3 (10)',9]
    ]
  },
  {
    id: 'colouredpbs', name: 'Coloured PBS diagrams with oracle labels', paper: 'cpbs',
    theorem: 'Proposition 14 · Theorems 16, 18 and 19', page: 9, status: 'complete',
    model: 'Wires may support vertical (v), horizontal (h) or both polarisations. Gates carry labels from a monoid M. Splitters can have three or four ports. The coloured traced-PROP laws govern wiring and feedback.',
    semantics: 'Compare the output position, output polarisation and accumulated monoid label for each admissible input. For a free monoid the labels retain ordered oracle words.',
    result: 'Every diagram rewrites to a normal form determined by its semantics. The 17 equation families in Figure 4 are complete, and independent for nontrivial M. Four-port splitters can be defined using three-port ones.',
    limits: 'The query optimisation algorithm uses free oracle labels. The joint query and splitter optimisation problem is NP-hard in general (Theorem 32). This optimisation question is distinct from independence.',
    related: ['pbs','pbschannels'],
    rules: [
      ['Monoid unit','[1]ᵥ','Iᵥ','On a vertical wire, the label 1 is the unit of M.','Fig. 4 (1)',8],
      ['Monoid multiplication','[U]ᵥ → [V]ᵥ','[VU]ᵥ','U,V belong to M, including the unit. Arrows specify time order.','Fig. 4 (2)',8],
      ['Split a label','D [U]','([U]ᵥ ⊕ [U]ₕ) D','D separates the vertical and horizontal components of a two-polarisation wire. Use the same label on both outputs.','Fig. 4 (5)',8],
      ['Vertical flip pair','v → h → v','Iᵥ','Each arrow is a polarisation flip, with no intermediate box.','Fig. 4 (7)',8],
      ['Horizontal flip pair','h → v → h','Iₕ','Each arrow is a polarisation flip, with no intermediate box.','Fig. 4 (8)',8],
      ['Split then merge','Mᵥₕ D','I','D separates vertical and horizontal components and Mᵥₕ merges them in that order.','Fig. 4 (9)',8],
      ['Merge then split','D Mᵥₕ','Iᵥ ⊕ Iₕ','Input ports are vertical then horizontal. The two maps in this product act from right to left.','Fig. 4 (10)',8]
    ]
  },
  {
    id: 'channelcontrol', name: 'When can one controlled channel replace another?', paper: 'pbschannels',
    theorem: 'Definitions 13, 18 and 20 · Theorems 17, 19 and 21 · Remark 22', page: 11, status: 'context',
    model: 'A purified channel specifies a unitary, an initial environment state and the environment. Compare substitutions into one-hole PBS contexts with a single input and output wire.',
    semantics: 'The resulting channels must agree in every permitted context. Start the environment in |ε⟩. Use U once at level one. At level two, apply U to the second data register and the environment, swap the two data registers and repeat U on the second register without resetting the environment. Trace out the environment for S₁ or S₂, or contract it with ⟨ε| for T₁ or T₂.',
    result: 'Without splitters (C₀), compare S₁. Without polarisation flips (C₁), compare S₁ and T₁. In unrestricted routing (C₂), compare T₁, S₂ and T₂. Equality of S₂ implies equality of S₁ (Remark 22).',
    limits: 'These are necessary and sufficient semantic tests. A channel described only by its completely positive trace-preserving map loses information needed by coherent control.',
    related: ['pbs','cpbs','extensions'],
    rules: []
  }
];
