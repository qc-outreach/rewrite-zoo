'use strict';

// Publication-specific numbering, PDF page numbers and angle choices.
// In each displayed circuit word, the leftmost gate acts first.
Object.assign(PAPERS, {
  staton: {
    title: 'Algebraic Effects, Linearity, and Quantum Programming Languages',
    authors: 'Sam Staton', short: 'Staton', year: 2015, venue: 'POPL 2015',
    url: 'https://www.cs.ox.ac.uk/people/samuel.staton/papers/popl2015.pdf',
    topic: 'Universal circuits',
    note: 'An algebraic language treats measurement outcomes as branches of a computation. Its unitary operations range over whole matrices.',
    scope: 'Theorems 9 and 11 distinguish terms without fresh qubits from the theory with allocation. Both assume the algebra of unitaries.'
  },
  affinechannels: {
    title: 'Universal Properties in Quantum Theory',
    authors: 'Mathieu Huot and Sam Staton', short: 'Huot and Staton', year: 2019, venue: 'QPL 2018 proceedings',
    id: '1901.10117', topic: 'Universal circuits',
    note: 'The authors characterise finite-dimensional channels by adjoining discard to isometries. They also prove the construction when dimensions are powers of two.',
    scope: 'Theorem 5 and Corollary 7 treat general dimensions. Proposition 15 in Appendix B treats qubits.'
  },
  discardconstruction: {
    title: 'Completeness of Graphical Languages for Mixed States Quantum Mechanics',
    authors: 'Titouan Carette, Emmanuel Jeandel, Simon Perdrix and Renaud Vilmart',
    short: 'Carette et al.', year: 2019, venue: 'ICALP 2019', id: '1902.07143', topic: 'Universal circuits',
    note: 'Under a condition on purifications, adjoining discard lifts a complete graphical language from pure maps to completely positive maps.',
    scope: 'Theorem 1 and Corollary 1 give the transfer result. Propositions 1–4 test the hypotheses in several categories, including stabilizers and Clifford+T.'
  }
});

// Write S(t) for an explicit scalar. P(t) is a gate on a wire.
const qcAlphabet = 'H, P(t) = diag(1, eⁱᵗ), CX and the scalar S(t) = eⁱᵗ, with t real. Read words left to right. CXᵢⱼ targets j. Rₓ(t) = S(−t/2) H P(t) H.';
const qcEulerInput = 'Rₓ(a) P(b) Rₓ(c)';
const qcEulerOutput = 'S(β₀) P(β₁) Rₓ(β₂) P(β₃)';
const qcEulerChoice = 'For real a, b, c set u = (a+c)/2, v = (a−c)/2, h = b/2, z = cos(h)cos(u) + i sin(h)cos(v) and w = cos(h)sin(u) − i sin(h)sin(v). Write Z = arg(z) and W = arg(w) only for nonzero arguments. If w = 0 choose β = (h−Z, 2Z, 0, 0). If z = 0 choose (h−W, 2W, π, 0). Otherwise use (h−Z, Z+W, 2 arg(i+|z/w|), Z−W). Reduce each output into [0, 2π).';
const qcEarlierEuler = 'For real a, b, c take the solution giving the same matrix with β₁ ∈ [0, π) and β₀, β₂, β₃ ∈ [0, 2π). Require β₁ = 0 if β₂ is 0 or π.';
const qcPhaseAdd = ['P(a) P(b)', 'P(a+b)', 'Consecutive phases on the same wire add for arbitrary real a, b.'];
const qcCz = ['H₂ CX₁₂ H₂', 'P₁(π/2) P₂(π/2) CX₁₂ P₂(−π/2) CX₁₂', 'Both circuits change the sign of |11⟩ alone.'];
const qcFive = ['CX₁₃ CX₂₃', 'CX₁₂ CX₂₃ CX₁₂', 'On three distinct wires, both sides add the parity of the first two bits into the third and restore both controls.'];
const qcSwap = ['CX₁₂ CX₂₁ CX₁₂', 'SWAP₁₂', 'The crossed wires are structural.'];
const qcMinimal = [
  ['S₂π', 'S(2π)', 'I₀', 'I₀ denotes the empty circuit on zero wires.', 'Fig. 3 · S₂π', 5],
  ['S₊', 'S(a) S(b)', 'S(a+b)', 'Real angles add on scalar gates. This is separate from adding phases on a wire.', 'Fig. 3 · S₊', 5],
  ['H²', 'H H', 'I₁', 'Two Hadamards on one wire cancel.', 'Fig. 3 · H²', 5],
  ['P₀', 'P(0)', 'I₁', 'This removes the zero-angle gate on one wire.', 'Fig. 3 · P₀', 5],
  ['C', 'CX₁₂ P₁(t) CX₁₂', 'P₁(t) ⊗ I₁', 'For real t, the phase acts on the control. Setting t = 0 and using P₀ gives CNOT cancellation.', 'Fig. 3 · C', 5],
  ['B', 'CX₁₂ CX₂₁', 'SWAP₁₂ CX₁₂', 'After the swap, the upper position controls the lower one.', 'Fig. 3 · B', 5],
  ['CZ', ...qcCz, 'Fig. 3 · CZ', 5],
  ['Eᴴ', 'H', 'P(π/2) Rₓ(π/2) P(π/2)', 'The scalar S(−π/4) is included in Rₓ(π/2).', 'Fig. 3 · Eᴴ', 5],
  ['E', qcEulerInput, qcEulerOutput, qcEulerChoice, 'Fig. 3 · E and caption', 5],
  ['I', 'Λⁿ⁻¹P(2π)', 'Iₙ', 'For each total width n ≥ 3, use n−1 positive controls. Expand the abbreviation by Fig. 2 (5) before rewriting. Widths one and two follow from the other rules.', 'Figs. 2–3 · I', 5]
];
const qcVariant = [
  ['P₊', ...qcPhaseAdd, '§5 · P₊', 9],
  ['E′', 'Rₓ(a) H Rₓ(c)', 'S(β′₀) P(β′₁) Rₓ(β′₂) P(β′₃)', 'For a, c real, apply QC rule E with inputs (a+π/2, π/2, c+π/2). Set β′₀ = β₀ + π/4 modulo 2π and keep β₁, β₂, β₃. All outputs lie in [0, 2π).', '§5 · E′ and parameter map', 9]
];
const qcInitPhase = ['|0⟩ P(t)', '|0⟩', 'Any real phase fixes a fresh zero. The preparation is on the left.'];
const qcInitControl = ['(|0⟩ ⊗ I₁) CX₁₂', '|0⟩ ⊗ I₁', 'The fresh wire is the control. A fresh target would give a different map.'];
const qcRelease = ['⟨0|0⟩', '1', 'Prepare |0⟩ and immediately release the same qubit. This scalar has no input or output wires.'];
const qcDiscard = [
  ['|0⟩ discard', 'I₀', 'A fresh zero has trace one.'],
  ['H discard', 'discard', 'The Hadamard preserves trace.'],
  ['P(t) discard', 'discard', 'This holds for every real t.'],
  ['CX₁₂ (discard ⊗ discard)', 'discard ⊗ discard', 'Both outputs are discarded. Tracing just one can affect the surviving wire.']
];

// The three-dimensional unitary block has different angle conventions in
// the two papers. A and B below name operations on the last pair of wires.
const qcBlockLeft = 'A(γ₁) C(γ₂) B(γ₃) A(γ₄)';
const qcBlockRight = 'C(δ₁) P₂(δ₂) B(δ₃) A(δ₄) C(δ₅) B(δ₆) C(δ₇) P₁(δ₈)';
const qcBlock = 'On the last pair, A and B are controlled Rₓ targeting 1 and 2 respectively, and C is controlled P targeting 2. At width n ≥ 2 every factor also has the first n−2 wires as positive controls. For real γ choose δ giving the same matrix. ';
const qcOriginalRanges = 'Take δ₁, δ₂, δ₅ in [0, π) and the rest in [0, 2π). For δ₃ = 0 set δ₂ = 0. For δ₃ = π set δ₁ = 0. For δ₄ = 0 set δ₁ = δ₃ = 0. For δ₄ = π set δ₂ = 0 and, if δ₃ = 0, also δ₁ = 0. For δ₆ equal to 0 or π set δ₅ = 0.';
const qcShortRanges = 'Take δ₁, δ₂, δ₅ in [0, π), δ₄ in [0, 4π) and the rest in [0, 2π). For δ₃ = 0 and δ₆ ≠ 0 set δ₂ = 0. For δ₃ = π set δ₁ = 0. For δ₄ equal to 0 or 2π set δ₁ = δ₃ = 0. For δ₄ equal to π or 3π set δ₂ = 0 and, if δ₃ = 0, also δ₁ = 0. For δ₆ equal to 0 or π set δ₅ = 0.';

const CONTINUOUS_THEORIES = [
  {
    id: 'exactqc', name: 'QC · ten independent axioms', paper: 'minimal',
    theorem: 'Theorems 3.11 and 4.8 · pp. 7 and 9', page: 7, status: 'complete',
    model: qcAlphabet + ' Wires may be permuted. No ancillas.',
    semantics: 'Exact unitary equality at every finite width, including zero wires.',
    result: 'One-qubit completeness and a derivation of the earlier three-dimensional Euler relation give completeness. Theorem 4.8 proves that deleting any one of the ten schemata loses completeness.',
    limits: 'Independence gives no minimum across all possible presentations. Rule I ranges over widths and E ranges over real inputs. Λ is an abbreviation for a circuit built from the given gates.',
    related: ['universal', 'extensions', 'thesis', 'control'], rules: qcMinimal
  },
  {
    id: 'alternativeqc', name: 'QC′ · two-input Euler rule', paper: 'minimal',
    theorem: 'Propositions 5.1 and 5.3, Theorems 5.2 and 5.4', page: 9, status: 'complete',
    model: qcAlphabet + ' Allow wire permutations without ancillas. Keep the eight QC rules other than Eᴴ and E. Replace those two with P₊ and E′.',
    semantics: 'Exact equality of unitaries, including their scalar phases.',
    result: 'E′ at a = c = 0 recovers the Hadamard decomposition. Together with phase addition, the new rules recover E. The resulting set is complete and independent.',
    limits: 'E′ preserves the Clifford angle restriction on the wire gates in Proposition 5.1. This property alone does not establish completeness of a Clifford-only subsystem. Rule I still needs arbitrary widths.',
    related: ['thesis', 'selinger'], rules: [...qcMinimal.slice(0, 7), ...qcVariant, qcMinimal[9]]
  },
  {
    id: 'projectiveqc', name: 'QC up to global phase', paper: 'minimal',
    theorem: 'Corollaries 6.3–6.4 and Proposition 6.5', page: 10, status: 'complete',
    model: 'H, P(t), CX, with t real and no scalar generator. Here Rₓ(t) abbreviates H P(t) H. Read circuit words from left to right.',
    semantics: 'U and V define the same map ρ ↦ UρU† exactly when U = eⁱᵗ V for some real t.',
    result: 'Erase scalars throughout an exact QC proof. The remaining eight schemata are complete and independent. A bounded-width presentation would lift to one for exact equality, contradicting Theorem 4.5.',
    limits: 'Erase scalars after expanding the gate definitions. Controlling a phase can turn it into an observable relative phase, so the equivalence does not license controlling both sides of any projective identity.',
    related: ['extensions', 'control'],
    rules: [
      ...qcMinimal.slice(2, 7).map(([label, lhs, rhs, detail]) => [label, lhs, rhs, detail, 'Fig. 1 · ' + label, 2]),
      ['Eᴴ', 'H', 'P(π/2) Rₓ(π/2) P(π/2)', 'Read Rₓ as H P H throughout this projective presentation.', 'Fig. 1 · Eᴴ', 2],
      ['Euler', qcEulerInput, 'P(β₁) Rₓ(β₂) P(β₃)', 'Use β₁, β₂ and β₃ from QC rule E in Fig. 3. Omit β₀ and the global scalar of each bare Rₓ.', 'Fig. 1 · Euler', 2],
      ['I', 'Λⁿ⁻¹P(2π)', 'Iₙ', 'For each n ≥ 3, use n−1 positive controls. Expand the abbreviation by Fig. 2 (5) before erasing global phases.', 'Fig. 1 · I', 2]
    ]
  },
  {
    id: 'qcwidth', name: 'Why a fixed number of wires fails', paper: 'minimal',
    theorem: 'Theorem 4.5, Corollaries 4.6–4.7 and Proposition 6.5', page: 8, status: 'obstruction',
    model: 'Unitary circuits composed in sequence and in parallel. The gate set has bounded arity and represents every unitary exactly. No auxiliary qubits or structural control operation.',
    semantics: 'Exact unitary equality. Proposition 6.5 also treats ordinary QC up to global phase.',
    result: 'A determinant-based interpretation respects every sound equation through k wires but separates an identity on k+1 wires. Even infinitely many equations of a fixed maximum width cannot suffice.',
    limits: 'The bound concerns the number of wires touched by a rule. Introducing a fresh wire and releasing it, or making control a constructor, changes what counts as a derivation.',
    related: ['thesis', 'extensions', 'control', 'poly'],
    rules: [
      ['Width witness', 'ΛᵏP(2π)', 'Iₖ₊₁', 'For k ≥ 2 the alternative interpretation at level k distinguishes the left side (π) from the right side (0) even though their matrices agree.', 'Theorem 4.5 · proof', 8],
      ['Dyadic phases', 'Λⁿ⁺¹P(2π)', 'Iₙ₊₂', 'In the fragment with phase steps π/2ⁿ the expansion uses allowed phases. A complete presentation must contain an equation on n+2 wires. The Clifford+T case needs four.', 'Corollary 4.7', 9]
    ]
  },
  {
    id: 'qceulerlimit', name: 'How many Euler instances are needed?', paper: 'minimal',
    theorem: 'Lemma 4.1 and Proposition 5.3', page: 7, status: 'obstruction',
    model: 'Keep QC without E, allow all P₊ and P₋ and select individual sound E* equations. The variant QC′ has the corresponding question for E′.',
    semantics: 'Exact matrix identities with arbitrary real angles.',
    result: 'A sum of phase-gate parameters distinguishes a continuum of changes. Fewer than continuum many selected E* instances cannot recover all of E. The variant likewise requires continuum many instances of E′.',
    limits: 'This is an instance count for these particular systems. One parameterised schema can still describe all the instances.',
    related: ['universal', 'thesis'],
    rules: [
      ['E* · derived', qcEulerInput, qcEulerOutput, 'Any real inputs and outputs giving identical matrices are allowed in this derived family. The axiom E itself uses the specific parameter map in Fig. 3.', 'Corollary 3.6', 6],
      ['P₋ · auxiliary', 'X P(t) X', 'S(t) P(−t)', 'For real t and X = H P(π) H. Allowing even this identity and phase fusion does not remove the Euler lower bound.', 'Appendix A.1 · P₋', 15]
    ]
  },
  {
    id: 'qcoriginal', name: 'First universal circuit presentation', paper: 'universal',
    theorem: 'Theorem 38 · Figures 3 and 5', page: 12, status: 'complete',
    model: qcAlphabet + ' The auxiliary language QC₀ has the fifteen rules a–o. QC adds p–r.',
    semantics: 'Exact equality of arbitrary finite qubit unitaries.',
    result: 'Encode n qubits as one photon in 2ⁿ modes. A round trip through the optical calculus preserves and reflects the required circuit identities. Propositions 20–22 also derive phase identities and controlled periodicities.',
    limits: 'Rules k and l are redundant in full QC. Rule r has nine output parameters and arbitrary width. Later work reduces the parameter count and eventually derives the whole rule from simpler axioms.',
    related: ['extensions', 'minimal', 'thesis'],
    rules: [
      ['a', 'H H', 'I₁', 'A Hadamard is self-inverse.', 'Fig. 3 · a', 4],
      ['b', 'S(0) = S(2π)', 'I₀', 'Both scalars equal the empty circuit.', 'Fig. 3 · b', 4],
      ['c', 'S(a+b)', 'S(a) S(b)', 'Any real a and b.', 'Fig. 3 · c', 4],
      ['d', 'P(0)', 'I₁', 'The zero phase fixes both basis states.', 'Fig. 3 · d', 4],
      ['e', 'CX₁₂ CX₁₂', 'I₂', 'Both gates have the same control and target.', 'Fig. 3 · e', 4],
      ['f', 'CX₁₂ X₂', 'X₁ CX₁₂ X₁', 'Here X = H P(π) H. The right side switches the active control value.', 'Fig. 3 · f', 4],
      ['g', ...qcFive, 'Fig. 3 · g', 4],
      ['h', ...qcSwap, 'Fig. 3 · h', 4],
      ['i', 'P₁(t) CX₁₂', 'CX₁₂ P₁(t)', 'The phase is on the control and t is real.', 'Fig. 3 · i', 4],
      ['j', 'CX₁₃ CX₁₂', 'CX₁₂ CX₁₃', 'The two targets differ and the control is shared.', 'Fig. 3 · j', 4],
      ['k', ...qcPhaseAdd, 'Fig. 3 · k, Proposition 20', 4],
      ['l', 'X P(t) X', 'S(t) P(−t)', 'For real t. The scalar is required for exact matrix equality.', 'Fig. 3 · l, Proposition 20', 4],
      ['m', ...qcCz, 'Fig. 3 · m', 4],
      ['n', 'A(t) B(u)', 'B(u) A(t)', 'For t, u real, let Rⱼ(t) denote Rₓ(t) on wire j. A(t) = CX₁₂ R₁(−t) R₂(t) CX₁₂ and B(u) = H₂ CX₁₂ R₁(u) R₂(u) CX₁₂ H₂.', 'Fig. 3 · n', 4],
      ['o', 'A(t) B(u)', 'B(−u) A(−t)', 'For real t, u, write Rⱼ for Rₓ on wire j. A(t) = CX₂₃ H₁ R₂(−t) R₃(t) CX₂₁ CX₃₁ H₁ R₂(t) R₃(−t) CX₂₃. B(u) = CX₂₁ R₁(u) R₂(u) H₃ CX₂₃ CX₁₃ R₁(−u) R₂(−u) H₃ CX₂₁. Both signs change when the blocks exchange places.', 'Fig. 3 · o', 4],
      ['p', 'H', 'P(π/2) Rₓ(π/2) P(π/2)', 'The definition of Rₓ includes the compensating scalar.', 'Fig. 5 · p', 8],
      ['q', qcEulerInput, qcEulerOutput, qcEarlierEuler, 'Fig. 5 · q and caption', 8],
      ['r', qcBlockLeft, qcBlockRight + ' P₂(δ₉)', qcBlock + qcOriginalRanges, 'Fig. 5 · r and caption', 8]
    ]
  },
  {
    id: 'qcsimplified', name: 'Simplified unitary equations', paper: 'extensions',
    theorem: 'Lemma 7 and Theorem 11 · Figure 2', page: 8, status: 'complete',
    model: qcAlphabet + ' No initialisation, termination or trace.',
    semantics: 'Exact equality of unitaries at every width.',
    result: 'First handle equalities between circuits with at most one CNOT apiece. Then derive the former two- and three-qubit relations and the original nine-angle block equation. This yields a complete eleven-schema presentation.',
    limits: 'The eight-angle rule K* still reaches every width n ≥ 2. A later presentation replaces this large family with controlled 2π phases and proves independence.',
    related: ['universal', 'minimal', 'thesis'],
    rules: [
      ['A', 'S(0) = S(2π)', 'I₀', 'Either scalar may be removed.', 'Fig. 2 · A', 6],
      ['B', 'S(a) S(b)', 'S(a+b)', 'Real scalar angles add.', 'Fig. 2 · B', 6],
      ['C', 'H H', 'I₁', 'Two Hadamards cancel.', 'Fig. 2 · C', 6],
      ['D', 'P(0)', 'I₁', 'The zero phase on a wire is trivial.', 'Fig. 2 · D', 6],
      ['E', ...qcSwap, 'Fig. 2 · E', 6],
      ['F', ...qcFive, 'Fig. 2 · F', 6],
      ['G', 'CX₁₂ P₁(t) CX₁₂', 'P₁(t) ⊗ I₁', 'For any real t on the control wire.', 'Fig. 2 · G', 6],
      ['H', ...qcCz, 'Fig. 2 · H', 6],
      ['I', 'H', 'P(π/2) Rₓ(π/2) P(π/2)', 'Use the exact Rₓ convention.', 'Fig. 2 · I', 6],
      ['J', qcEulerInput, qcEulerOutput, qcEarlierEuler, 'Fig. 2 · J and caption', 6],
      ['K*', qcBlockLeft, qcBlockRight, qcBlock + qcShortRanges, 'Fig. 2 · K* and caption', 6]
    ]
  },
  {
    id: 'isometries', name: 'Isometries · initialisation only', paper: 'extensions',
    theorem: 'Proposition 14, Lemmas 15–16 and Theorem 17', page: 10, status: 'complete',
    model: 'Add preparation |0⟩ to the exact unitary language in Figure 2. Outputs may outnumber inputs. No qubit may be removed.',
    semantics: 'Exact equality of isometries V with V†V = I, including state preparations with no inputs.',
    result: 'Two new laws suffice. For one initialisation, a unitary that fixes the initialised subspace has a controlled form. A block decomposition extends the argument to multiple fresh qubits.',
    limits: 'A proof between circuits with equal input and output counts cannot introduce a fresh wire and later close it. The unitary obstruction to bounded width therefore persists.',
    related: ['minimal', 'thesis', 'staton'],
    rules: [
      ['L', ...qcInitPhase, 'Fig. 4 · L', 9],
      ['M', ...qcInitControl, 'Fig. 4 · M', 9],
      ['One fresh wire', 'C', '|0⟩ ⊗ Iₙ', 'Derived when the circuit C maps every |ψ⟩ to |0⟩ ⊗ |ψ⟩ exactly.', 'Lemma 15', 9]
    ]
  },
  {
    id: 'ancillak', name: 'Clean ancillas · bounded K²', paper: 'extensions',
    theorem: 'Definitions 18–20, Proposition 22 and Theorem 23', page: 12, status: 'complete',
    model: 'Initialise |0⟩ and release via ⟨0|. Restrict the pre-circuit language to circuits whose full map is an isometry.',
    semantics: 'Exact isometry equality. A released wire must have returned to |0⟩ for every input.',
    result: 'The additional equation N creates temporary workspace when used backwards. Proposition 22 derives arbitrary K* from K². Every equation then fits on at most three wires, including the three-wire CNOT law F.',
    limits: 'The superscript in K² is the number of wires in that instance. Arbitrary postselection and tracing out entangled outputs have other semantics.',
    related: ['minimal', 'thesis'],
    rules: [
      ['N', ...qcRelease, 'Fig. 5 · N', 11],
      ['K²', qcBlockLeft, qcBlockRight, 'Use K* from Fig. 2 at n = 2 only. A and B are controlled Rₓ targeting 1 and 2 respectively. C controls P on wire 2. For real γ choose δ giving the same unitary matrix. ' + qcShortRanges, 'Fig. 5 · K²', 11],
      ['F', ...qcFive, 'Fig. 5 · F', 11]
    ]
  },
  {
    id: 'ancillabounded', name: 'Clean ancillas · QC and QC′', paper: 'minimal',
    theorem: 'Theorem 6.9 and Propositions 6.10–6.11 · Figure 5', page: 11, status: 'complete',
    model: 'Exact QC or QC′ plus |0⟩ preparation and clean ⟨0| release, restricted to isometries.',
    semantics: 'Exact equality with the scalar phase retained.',
    result: 'Add A, AP and ACX. Compute a conjunction into temporary workspace, use it as a control, then uncompute it. This reduces large instances of I. The remaining three-wire case can be replaced by 5CX.',
    limits: 'All rules have width at most three. In Figure 5, QC omits S₊ and QC′ omits P₀ by Propositions 6.11 and 6.10 respectively. Independence after these simplifications remains open in the paper.',
    related: ['extensions', 'thesis'],
    rules: [
      ['A', ...qcRelease, 'Fig. 5 · A', 11],
      ['AP', ...qcInitPhase, 'Fig. 5 · AP', 11],
      ['ACX', ...qcInitControl, 'Fig. 5 · ACX', 11],
      ['5CX', ...qcFive, 'Fig. 5 · 5CX', 11],
      ['P₀ · derived in QC′', 'P(0)', 'I₁', 'The proof uses a fresh control and phase addition.', 'Proposition 6.10', 11],
      ['S₊ · derived in QC', 'S(a) S(b)', 'S(a+b)', 'The proof uses an initialised wire and two applications of E.', 'Proposition 6.11', 11]
    ]
  },
  {
    id: 'channelk', name: 'Quantum channels · bounded K²', paper: 'extensions',
    theorem: 'Proposition 26 and Theorem 27 · Figure 6', page: 15, status: 'complete',
    model: 'H, P(t), CX, preparation and unrestricted discard. Figure 6 uses J′ without a scalar. In K² the controlled rotations retain the conditional phase from Figure 1.',
    semantics: 'Equality of completely positive trace-preserving (CPTP) maps. Discard takes the partial trace over the discarded system.',
    result: 'The discard construction transfers completeness from isometries. Generator equations imply that applying an isometry before throwing away all its outputs has no effect.',
    limits: 'A basis measurement can be encoded as dephasing with a qubit for the classical result. The theorem concerns the encoded channels. It does not give a presentation for arbitrary postselected maps.',
    related: ['minimal', 'thesis', 'discardconstruction', 'affinechannels', 'staton'],
    rules: [
      ['O', ...qcDiscard[1], 'Fig. 6 · O', 14],
      ['P', ...qcDiscard[2], 'Fig. 6 · P', 14],
      ['Q', ...qcDiscard[0], 'Fig. 6 · Q', 14],
      ['R', ...qcDiscard[3], 'Fig. 6 · R', 14],
      ['Measurement · example', '(I₁ ⊗ |0⟩) CX₁₂ (I₁ ⊗ discard)', 'ρ ↦ diag(ρ₀₀, ρ₁₁)', 'Keep the control and trace out the fresh target. Populations survive while off-diagonal entries vanish.', '§5 · basis measurement above Fig. 6', 14]
    ]
  },
  {
    id: 'channelbounded', name: 'Quantum channels · QC and QC′', paper: 'minimal',
    theorem: 'Theorem 6.14 · Figure 6 on p. 13', page: 12, status: 'complete',
    model: 'Add fresh qubits and discard to a complete phase-free theory. Here Rₓ(t) denotes H P(t) H.',
    semantics: 'Equality of channels on all input density matrices. There is no clean-state requirement for a discarded qubit.',
    result: 'Six further equations give completeness. Replacing clean release with discard in the ancilla argument allows 5CX to replace every instance of I. The QC and QC′ alternatives both have width at most three.',
    limits: 'Figure 6 gives two choices of single-wire axioms. The authors leave minimality of the resulting bounded presentations open.',
    related: ['extensions', 'thesis', 'discardconstruction', 'affinechannels'],
    rules: [
      ['D', ...qcDiscard[0], 'Fig. 6 · D', 13],
      ['AP', ...qcInitPhase, 'Fig. 6 · AP', 13],
      ['ACX', ...qcInitControl, 'Fig. 6 · ACX', 13],
      ['HD', ...qcDiscard[1], 'Fig. 6 · HD', 13],
      ['PD', ...qcDiscard[2], 'Fig. 6 · PD', 13],
      ['CXD', ...qcDiscard[3], 'Fig. 6 · CXD', 13],
      ['5CX', ...qcFive, 'Fig. 6 · 5CX', 13]
    ]
  },
  {
    id: 'controlledonewire', name: 'Common controls on a single target', paper: 'thesis',
    theorem: 'Corollary 3.32, Theorems 3.33 and 3.35', page: 89, status: 'complete',
    model: 'Ordinary QC. The abbreviation λⁿ(S) applies a one-qubit word S in G* under n common positive controls (Definition 3.9). Here Z(t) = diag(1, exp(it)) and X(t) = H Z(t) H.',
    semantics: 'Exact equality of the resulting (n+1)-wire unitaries for any fixed n ≥ 0.',
    result: 'The thesis proves the controlled Euler identity by induction. It then lifts one-qubit completeness to sequences under shared controls. This supplies another proof of full QC completeness. Theorems 3.51 and 3.64 establish minimality of the two unitary presentations.',
    limits: 'Here control expands to a specified circuit. Theorem 3.33 concerns a common control register and one target. The separate controlled PROP language makes control a structural operation.',
    related: ['minimal', 'control', 'prop'],
    rules: [
      ['eₙ · derived', 'λⁿ(X(a) Z(b) X(c))', 'λⁿ(S(β₀) Z(β₁) X(β₂) Z(β₃))', 'Use the Euler map of Definition 3.6 on p. 63, where X(t) includes no compensating scalar. The output scalar is itself conditional on the controls.', '§3.2.4 · eₙ, Corollary 3.32', 85],
      ['zₙ', 'λⁿ(Z(2π))', 'Iₙ₊₁', 'Here n counts controls, so n ≥ 2. Figure 3 of the 2024 paper instead indexes by the total number of wires.', 'Fig. 2 · zₙ', 62]
    ]
  },
  {
    id: 'signaturewidth', name: 'Width bounds across gate signatures', paper: 'thesis',
    theorem: 'Theorems 3.52–3.53 and Corollaries 3.54–3.56', page: 98, status: 'obstruction',
    model: 'For a positive integer ℓ, an ordinary circuit PROP is universal, sound and complete for a sub-PROP of qubit unitaries containing CNOT and Z(2π/2^ℓ). The named operations may be composite circuits.',
    semantics: 'Exact unitary equality, with no free operation for lifting equations through control.',
    result: 'For every k from 1 through ℓ+1 an axiom on exactly k qubits is necessary. For all unitaries this forces unbounded width. The Clifford and Clifford+T consequences require three- and four-wire equations respectively.',
    limits: 'These are necessary widths. The argument does not prove that four wires suffice for Clifford+T. Remark 3.57 sketches an extension to other dimensions.',
    related: ['minimal', 'blake', 'dyadic', 'poly'],
    rules: [
      ['Dyadic witness', 'Λʲ Z(2π)', 'Iⱼ₊₁', 'Use j controls on j + 1 wires for 2 ≤ j ≤ ℓ. Expand the controlled phase using CNOT and phases of angle ±2π/2ʲ, expressed in the chosen signature.', 'Eq. 55 and proof of Theorem 3.53', 98]
    ]
  },
  {
    id: 'thesisextensions', name: 'From IQC to AQC and DQC', paper: 'thesis',
    theorem: 'Theorems 4.13, 4.25 and 4.36 · pp. 117, 121 and 125', page: 117, status: 'complete',
    model: 'IQC adds initialisation to the thesis unitary axioms. AQC permits clean release. DQC permits discard. The thesis writes Z(t) for P(t).',
    semantics: 'IQC and AQC compare isometries exactly. DQC compares trace-preserving quantum channels.',
    result: 'The thesis develops the isometry proof using block decompositions. Temporary wires give a bounded AQC presentation. The discard construction gives the channel theory. Figures 10, 12 and 13 show the three sets.',
    limits: 'The intermediate post-selectable language PQC admits non-isometric contractions. Theorem 4.25 covers the isometric sublanguage. The thesis identifies general postselection and independence of the extensions as further questions on p. 169.',
    related: ['extensions', 'minimal', 'discardconstruction'],
    rules: [
      ['iz', '|0⟩ Z(t)', '|0⟩', 'Every real t is allowed. The phase fixes a freshly initialised qubit.', '§4.1.1 · Proposition 4.5', 108],
      ['icx', ...qcInitControl, '§4.1.1 · Proposition 4.5', 108],
      ['i', ...qcRelease, 'Fig. 12 · i', 119],
      ['d', ...qcDiscard[0], 'Fig. 13 · d', 125],
      ['dcx', ...qcDiscard[3], 'Fig. 13 · dcx', 125]
    ]
  },
  {
    id: 'measuredterms', name: 'Measurement and classical branching', paper: 'staton',
    theorem: 'Theorems 9 and 11', page: 8, status: 'context',
    model: 'Linear quantum terms with arbitrary unitary operations, computational-basis measurement, continuations and optional allocation. M(a,x,y) branches to x for outcome 0 and y for outcome 1.',
    semantics: 'Without allocation, use unital *-homomorphisms from finite sums of matrix algebras to a single matrix algebra. With allocation, use completely positive unital maps in the Heisenberg picture. All matrix sizes are powers of two.',
    result: 'Both fragments are fully complete for their respective models. Measurement terms encode multiplicities of representations. The allocation case uses Stinespring dilation.',
    limits: 'The unitary group laws and structural laws are assumed. The result gives measurement and allocation equations in a term language alongside the gate-level circuit results.',
    related: ['extensions', 'affinechannels'],
    rules: [
      ['A', 'Xₐ M(a,x,y)', 'M(a,y,x)', 'Flipping the measured qubit exchanges the branches.', '§3.3 · A', 6],
      ['B', 'M(a,U x,V y)', 'diag(U,V) M(a,x,y)', 'The first qubit a controls a block diagonal unitary. U and V act on the same remaining register before the corresponding continuation.', '§3.3 · B', 6],
      ['C', 'U discardⁿ', 'discardⁿ', 'Discard every qubit of the n-qubit unitary, with n ≥ 0.', '§3.3 · C', 6],
      ['D', 'new a in M(a,x,y)', 'x', 'Measurement of a newly allocated zero selects the first branch.', '§3.3 · D', 6],
      ['E', 'new a in diag(U,V) x', 'U (new a in x)', 'A newly allocated control a selects the zero block U on the other register.', '§3.3 · E', 6]
    ]
  },
  {
    id: 'channeluniversal', name: 'Why isometries and discard give channels', paper: 'affinechannels',
    theorem: 'Theorem 5, Corollary 7 and Proposition 15', page: 3, status: 'context',
    model: 'Finite-dimensional isometries with a freely adjoined operation to discard each system. Appendix B restricts dimensions to powers of two.',
    semantics: 'CPTP maps, with the trivial system as terminal tensor unit.',
    result: 'Every symmetric monoidal functor from isometries into a strict symmetric monoidal category with terminal tensor unit extends uniquely over channels. The qubit version uses strict symmetric monoidal functors.',
    limits: 'This universal property explains the channel semantics. A gate presentation also needs equations for the underlying isometries.',
    related: ['discardconstruction', 'extensions'],
    rules: [
      ['Dilation', 'Φ(ρ)', 'Trᴱ(VρV†)', 'Choose an isometry V into output and environment E. For qubits the dilation can be padded to make E a qubit register.', 'Appendix B · Proposition 15', 10]
    ]
  },
  {
    id: 'mixedtransfer', name: 'When completeness transfers to mixed states', paper: 'discardconstruction',
    theorem: 'Theorem 1 and Corollary 1 · Propositions 1–4', page: 8, status: 'context',
    model: 'A complete universal dagger-compact graphical language whose semantic category has enough isometries. Purifications of the same map must be related by a chain of isometric changes of environment.',
    semantics: 'Completely positive maps in the CPM construction. The causal part models trace-preserving processes in finite-dimensional quantum theory.',
    result: 'Add discard and a law for each isometry, or for generators spanning the isometries. The authors verify the hypothesis for finite Hilbert spaces, qubit maps and stabilizers.',
    limits: 'Proposition 4 shows that the Clifford+T category considered there lacks enough isometries. This prevents a direct application of the transfer result to that fragment.',
    related: ['affinechannels', 'extensions', 'minimal'],
    rules: [
      ['Discard an isometry', 'V discardᴮ', 'discardᴬ', 'V maps system A isometrically to B. Discard its complete output. It suffices to impose this for an isometry generating set when one is available.', '§4 · construction after Corollary 1', 9]
    ]
  }
];
