'use strict';
// A theorem's preconditions and corrected equations belong in the result itself.
// Only provenance, counterexamples and explanations belong in these disclosures.
const opticalPhaseNote = {
  label: "§5.6 · Optical phase shift",
  issue: "The phase shifter in §5.6 is drawn as a white spider labelled (0, φI₂). Under the paper’s symplectic convention this acts as a shear, which remains nontrivial at φ = 2π.",
  basis: "In LOᵥ the phase factor is exp(iφ), so a full turn must act as the identity. Use a phase-space rotation on each polarisation mode. The two-mode encoding of each port is unchanged. The mixing diagrams containing tan(θ) require separate treatment when cos(θ) = 0.",
  links: [["https://arxiv.org/pdf/2403.10479#page=16", "Booth et al. · §5.6"], ["https://arxiv.org/pdf/2403.10479#page=7", "Symplectic phases"], ["https://arxiv.org/pdf/2204.11787#page=5", "Clément et al. · Table 1"]],
};
const pairedHadamardCorrections = [
  {
    label: "(33) · Toffoli conjugation",
    issue: "In Figure 4 the final swap uses wires 0 and 2. At matrix entry (1,1) the two sides then give 1 and 0.",
    basis: "Both swaps must exchange wires 1 and 2. Conjugation then moves the target to the correct wire. Matrix indices here and below start at zero.",
    links: [["https://arxiv.org/pdf/2407.11152#page=8", "Figure 4 · (33)"], ["https://arxiv.org/pdf/2612.27300#page=25", "EquaCert · Table 2"]],
  },
  {
    label: "(97) and (100) · Four-level Hadamard blocks",
    issue: "In (97) the second exchange repeats levels 0 and 1, giving opposite signs at entry (1,1). In (100) the two overlapping blocks are treated as commuting, but entry (0,3) gives 0 and ½.",
    basis: "Use X[13] after K[0123] in (97). In (100) the right-hand side is K[2345] K[0124] in the paper’s factor order. The corrected products agree on all eight basis columns.",
    links: [["https://arxiv.org/pdf/2407.11152#page=12", "Figure 7 · (97) and (100)"], ["https://arxiv.org/pdf/2612.27300#page=25", "EquaCert · Table 2"]],
  },
];
const sourceNotes = {
  qubit: {summary:"Correction notes", entries:[
    {
      label: "CZ · Independence at two wires",
      issue: "The parity count of CX and swaps in Blake’s Figure 8(a) does not preserve the three-wire rule I.",
      basis: "On two wires a derivation cannot use I because this presentation has no ancillary wires. The count separates CZ in the required two-wire fragment.",
      links: [["https://arxiv.org/pdf/2602.09874#page=16", "Blake · Figure 8(a)"], ["https://arxiv.org/pdf/2612.27300#page=25", "EquaCert · Table 2"], ["https://github.com/qc-outreach/EquaCert/blob/3e47983c4cf53e3f85b8d48f6071206b7d050ea1/Agda/Examples/Independence/Clifford/Minimality.agda#L136", "Agda · CZ witness"]],
    },
  ]},
  qutrit: {summary:"Correction notes", entries:[
    {
      label: "E · Euler scalar",
      issue: "Blake’s Figure 4 prints ω₁₂⁷. That scalar equals −ω₁₂, so it reverses the sign of the whole operator.",
      basis: "With the positive Fourier transform and S = diag(1,1,exp(2πi/3)), direct matrix multiplication gives SHS = ω₁₂ H³S²H³. The displayed equation uses ω₁₂ because the theorem retains global phases.",
      links: [["https://arxiv.org/pdf/2602.09874#page=9", "Blake · Figure 4"], ["https://arxiv.org/pdf/2612.27300#page=25", "EquaCert · Table 2"], ["https://github.com/qc-outreach/EquaCert/blob/3e47983c4cf53e3f85b8d48f6071206b7d050ea1/Agda/Examples/Independence/Qutrit-Clifford/Syntactics.agda#L12", "Agda · Euler convention"]],
    },
  ]},
  prime: {summary:"Source notes", entries:[
    {
      label: "Equality in the formal proofs",
      issue: "The original Agda proof uses projective equality. The website also links to two later proof statements.",
      basis: "EquaCert’s Agda presentation models the Clifford group algebraically with phases. The Lean theorem proves exact matrix completeness. The displayed circuit theorem retains the scalar −ω.",
      links: [["https://arxiv.org/pdf/2609.40106#page=3", "Theorem 4.10"], ["https://github.com/onestruggler/acir/blob/v1.0-quantum-submission/MainTheorems.agda#L116-L170", "Original Agda"], ["https://github.com/qc-outreach/EquaCert/blob/3e47983c4cf53e3f85b8d48f6071206b7d050ea1/Agda/Examples/Groups/Clifford+MinusOne/Qupit/MainTheorem.agda#L63", "EquaCert · Agda"], ["https://github.com/qc-outreach/EquaCert/blob/3e47983c4cf53e3f85b8d48f6071206b7d050ea1/Lean/QCert/QuditClifford/Theorem.lean#L70", "EquaCert · Lean"]],
    },
  ]},
  li: {summary:"Correction notes", entries:[
    {
      label: "Figure 25 · Residual CZ",
      issue: "In the third row of Figure 25, the residual circuit after moving CZ through A₀₂ and B₀₂ shows two CZ gates.",
      basis: "The matrix check leaves one CZ. This changes an intermediate reduction and leaves the eighteen equations of Figure 1 intact.",
      links: [["https://arxiv.org/pdf/2508.14670#page=31", "Li et al. · Figure 25"], ["https://arxiv.org/pdf/2612.27300#page=25", "EquaCert · Table 2"], ["https://github.com/qc-outreach/EquaCert/blob/3e47983c4cf53e3f85b8d48f6071206b7d050ea1/Agda/Examples/Groups/Qutrit-Clifford/Tables.agda#L30", "Agda · matrix check"]],
    },
  ]},
  selinger: {summary:"Correction notes", entries:[
    {
      label: "Supplement · Derivation references",
      issue: "Three citations in the supplementary derivations point to the wrong equation numbers.",
      basis: "EquaCert checks the derivation with the references corrected. The fifteen relations in Figure 8 are unchanged.",
      links: [["https://arxiv.org/pdf/1310.6813#page=17", "Selinger · Figure 8"], ["https://arxiv.org/pdf/2612.27300#page=25", "EquaCert · Table 2"]],
    },
  ]},
  stabilizer: {summary:"Correction notes", entries:[
    {
      label: "Appendix B · Supporting equations",
      issue: "Of 137 typed relations in Appendix B, six have a different right-hand side in the checked derivation and five omit a Pauli gate.",
      basis: "The checked rewriting tables include those factors. The sixteen reduced rules in Figure 1 are unchanged.",
      links: [["https://arxiv.org/pdf/2109.05655", "Makary, Ross and Selinger · Appendix B"], ["https://arxiv.org/pdf/2612.27300#page=25", "EquaCert · Table 2"], ["https://github.com/qc-outreach/EquaCert/blob/3e47983c4cf53e3f85b8d48f6071206b7d050ea1/Agda/Examples/Groups/Real-Clifford/Relations/Rules.agda", "Agda · checked relations"]],
    },
  ]},
  iwama: {summary:"Source notes", entries:[
    {
      label: "Scope of the Boolean model",
      issue: "The journal abstract describes a CNOT-based model. The name CNOT alone does not specify the permitted control sets.",
      basis: "The gate and workspace conventions here follow the companion DAC paper. Its Definitions 1–4 allow multiple controls and require restoration of auxiliary bits. The journal full text was unavailable for a line-by-line comparison.",
      links: [["https://doi.org/10.1006/spmi.2002.1039", "Journal article"], ["https://www.cecs.uci.edu/~papers/compendium94-03/papers/2002/dac02/pdffiles/28_4.pdf#page=2", "DAC · Definitions 1–4"]],
    },
  ]},
  integral: {summary:"Correction notes", entries:[
    ...pairedHadamardCorrections,
    {
      label: "r_K · Splitting a Hadamard pair",
      issue: "Theorem 5.2 of Amy, Ross and Wesley uses Figures 4 and 7. Their equation r_K in §5.5 was omitted from that list.",
      basis: "The two controlled gates apply K = H ⊗ H on complementary halves of the basis. EquaCert shows that the other relations do not imply r_K. The repair concerns the extended generators of O₈(ℤ[1/2]), which include CCZ and a negatively controlled K. The W(E₈) presentation in §4 needs the corrected (33) but does not use r_K.",
      links: [["https://arxiv.org/pdf/2407.11152#page=12", "Amy, Ross and Wesley · §5.5–5.6"], ["https://arxiv.org/pdf/2612.27300#page=13", "EquaCert · §5.1"], ["https://arxiv.org/pdf/2612.27300#page=24", "Separating model"]],
    },
  ]},
  tofhad: {summary:"Correction notes", entries:[
    {
      label: "r_K · Splitting a Hadamard pair",
      issue: "Theorem 5.2 of Amy, Ross and Wesley uses Figures 4 and 7. Their equation r_K in §5.5 was omitted from that list.",
      basis: "The two complementary controlled operations apply H ⊗ H on disjoint halves of the basis. Together they act on every basis vector. EquaCert exhibits a model of the other relations in which r_K fails, so the paired-Hadamard presentation includes it explicitly.",
      links: [["https://arxiv.org/pdf/2407.11152#page=12", "Amy, Ross and Wesley · §5.5–5.6"], ["https://arxiv.org/pdf/2612.27300#page=13", "EquaCert · §5.1"], ["https://arxiv.org/pdf/2612.27300#page=24", "Separating model"]],
    },
    ...pairedHadamardCorrections,
    {
      label: "Basis labels and control conventions",
      issue: "Sections 5.5–5.7 contain inconsistent control labels and expansions. In particular, the printed M[0] expansion negates the wrong basis state.",
      basis: "CCX with controls 0 and 1 exchanges 6 and 7. CX from wire 0 to wire 1 exchanges 4 with 6 and 5 with 7. To negate level 0, flip all three bits around CCZ. K[0123] acts when the top bit is 0. Its conjugate by X₀ acts when that bit is 1.",
      links: [["https://arxiv.org/pdf/2407.11152#page=11", "Sections 5.5–5.7"], ["https://arxiv.org/pdf/2612.27300#page=25", "EquaCert · Table 2"]],
    },
    {
      label: "Theorem 6.3 · Scope of the repair",
      issue: "The proof uses Theorem 5.2. The separating model for the paired-Hadamard layer does not decide whether the extra single-Hadamard equations alone imply r_K.",
      basis: "The displayed 73 relations include r_K. For Lemma 6.1, expand each derived generator using (1)–(19) before moving H₂ past its factors. EquaCert verifies completeness for the resulting presentation.",
      links: [["https://arxiv.org/pdf/2407.11152#page=14", "Theorem 6.3"], ["https://arxiv.org/pdf/2612.27300#page=13", "EquaCert · §5.1"], ["https://github.com/qc-outreach/EquaCert/blob/3e47983c4cf53e3f85b8d48f6071206b7d050ea1/Agda/Examples/Groups/CCX+H-3qubit-Tietze/MainTheorem.agda#L74", "Agda · completeness"]],
    },
  ]},
  exactqc: {summary:"Source notes", entries:[
    {
      label: "Scope of independence",
      issue: "The ten entries in the Zoo count rule schemata. A count of ten can be mistaken for a lower bound on the size of every presentation.",
      basis: "Theorem 4.8 shows that removing any one of these particular schemata loses completeness. Rule I alone contains an instance for every width n ≥ 3. Its controlled phase is the circuit defined by Eq. (5).",
      links: [["https://arxiv.org/pdf/2311.07476v2#page=5", "Figures 2–3 · p. 5"], ["https://arxiv.org/pdf/2311.07476v2#page=9", "Theorem 4.8 · p. 9"]],
    },
  ]},
  alternativeqc: {summary:"Source notes", entries:[
    {
      label: "QC′ and the Euler parameters",
      issue: "The QC′ tab can be read independently of QC. The same ordinary circuit syntax, scalar phases and restrictions on auxiliary wires apply.",
      basis: "Section 5 replaces Eᴴ and E by P₊ and E′. E′ uses E at (a+π/2, π/2, c+π/2), then adds π/4 to the output scalar angle modulo 2π. Proposition 5.1 concerns preservation of Clifford angles alone.",
      links: [["https://arxiv.org/pdf/2311.07476v2#page=9", "Section 5, Propositions 5.1 and 5.3 · p. 9"], ["https://arxiv.org/pdf/2311.07476v2#page=5", "QC rule E and its angle map · p. 5"]],
    },
  ]},
  projectiveqc: {summary:"Source notes", entries:[
    {
      label: "When to drop a phase",
      issue: "The scalar-free Euler diagram only specifies the wire angles. Treating every hidden phase as disposable before expanding controls can change the relative phase between branches.",
      basis: "Compute the three output angles using exact QC rule E. Only the overall phase of the expanded circuit cancels in UρU†. For example, controlling −I implements a Z on the control, while controlling I leaves it unchanged.",
      links: [["https://arxiv.org/pdf/2311.07476v2#page=5", "Figure 3, rule E and angle map · p. 5"], ["https://arxiv.org/pdf/2311.07476v2#page=10", "Corollaries 6.3–6.4 and Proposition 6.5 · p. 10"]],
    },
  ]},
  qcwidth: {summary:"Source notes", entries:[
    {
      label: "Which widths are necessary?",
      issue: "The Zoo previously ran together the ordinary QC witness and the statement for arbitrary universal gate sets. The lower bound assumes all allowed equations are sound.",
      basis: "Theorem 4.5 separates a specific (k + 1)-wire QC identity from all sound equations on at most k wires. Corollary 4.6 gives unboundedness for bounded-arity universal signatures. Corollary 4.7 treats dyadic QC. Delorme’s Theorem 3.53 gives the stronger per-width result under its target assumptions.",
      links: [["https://arxiv.org/pdf/2311.07476v2#page=8", "Theorem 4.5 and Corollary 4.6 · p. 8"], ["https://arxiv.org/pdf/2311.07476v2#page=9", "Corollary 4.7 · p. 9"], ["https://arxiv.org/pdf/2612.08764v1#page=98", "Delorme, Theorem 3.53 · p. 98"]],
    },
  ]},
  qceulerlimit: {summary:"Source notes", entries:[
    {
      label: "Euler instances and schemata",
      issue: "Counting parameterised rules can obscure the hypothesis of Lemma 4.1. The lemma counts individual equalities from the larger sound family E*.",
      basis: "Granting every non-E rule of QC, plus all P₊ and P₋ instances, still leaves some E instance underivable from fewer than continuum-many E* instances. Proposition 5.3 uses the same obstruction for E′.",
      links: [["https://arxiv.org/pdf/2311.07476v2#page=6", "Corollary 3.6 · p. 6"], ["https://arxiv.org/pdf/2311.07476v2#page=7", "Lemma 4.1 · p. 7"], ["https://arxiv.org/pdf/2311.07476v2#page=9", "Proof of Proposition 5.3 · p. 9"]],
    },
  ]},
  ancillabounded: {summary:"Source notes", entries:[
    {
      label: "Zoo notation · Preparation and release",
      issue: "The old circuit-order label |0⟩ ⟨0| for A could be read as a one-wire projector in matrix notation.",
      basis: "Preparation followed immediately by clean release has type 0 → 0. The ordinary inner product ⟨0|0⟩ = 1 agrees with the drawing. Definitions 6.6–6.8 restrict the full map to be an isometry.",
      links: [["https://arxiv.org/pdf/2311.07476v2#page=10", "Definitions 6.6–6.8 · p. 10"], ["https://arxiv.org/pdf/2311.07476v2#page=11", "Figure 5, rule A · p. 11"]],
    },
    {
      label: "Two choices in Figure 5",
      issue: "Counting all the displayed rows together would combine two alternative presentations.",
      basis: "Take nine common rules plus one triple. QC uses P₀ and derives S₊. QC′ uses S₊ and derives P₀. Propositions 6.10 and 6.11 establish those derivations. The paper leaves independence of the extensions open.",
      links: [["https://arxiv.org/pdf/2311.07476v2#page=11", "Figure 5 and Propositions 6.10–6.11 · p. 11"], ["https://arxiv.org/pdf/2311.07476v2#page=12", "Discussion of the two systems · p. 12"]],
    },
  ]},
  channelbounded: {summary:"Source notes", entries:[
    {
      label: "Two choices in Figure 6",
      issue: "The Zoo table combines both sets of single-wire axioms. Its 16 rows do not all belong to one presentation.",
      basis: "Count 11 common rules plus three for QC or two for QC′. Theorem 6.14 establishes completeness. The paper leaves minimality open.",
      links: [["https://arxiv.org/pdf/2311.07476v2#page=12", "Theorem 6.14 · p. 12"], ["https://arxiv.org/pdf/2311.07476v2#page=13", "Figure 6 · p. 13"]],
    },
  ]},
  qcoriginal: {summary:"Source notes", entries:[
    {
      label: "Local abbreviations and the ninth angle",
      issue: "The Zoo uses A and B as short labels in three different diagrams. Substituting blocks from a different row or dropping the last phase in r changes the equation.",
      basis: "Rows n and o specify different two- and three-wire circuits. In r, A and B denote controlled rotations on the last pair. Keep the final P₂(δ₉) and apply all n−2 extra positive controls to every factor at width n.",
      links: [["https://arxiv.org/pdf/2206.10577v2#page=4", "Figure 3, rules n and o · p. 4"], ["https://arxiv.org/pdf/2206.10577v2#page=8", "Figure 5, rule r and caption · p. 8"]],
    },
  ]},
  qcsimplified: {summary:"Source notes", entries:[
    {
      label: "Eight-angle normalisation",
      issue: "The Zoo illustrates K* on two wires. The earlier nine-angle rule r uses a different parameter range and an additional phase.",
      basis: "Figure 2 requires equal unitary matrices, the stated special cases and δ₄ in [0,4π). At width n ≥ 2 every factor has the same n−2 extra positive controls. The period matters because Rₓ(2π) = −I in the exact convention.",
      links: [["https://arxiv.org/pdf/2303.03117v3#page=5", "Figure 1, exact rotations · p. 5"], ["https://arxiv.org/pdf/2303.03117v3#page=6", "Figure 2, K* and caption · p. 6"]],
    },
  ]},
  isometries: {summary:"Source notes", entries:[
    {
      label: "A derived equation and a width consequence",
      issue: "The extra drawing of the one-fresh-wire equation can look like a fourteenth axiom. The observation about width also needs a separate argument.",
      basis: "Lemma 15 derives the illustrated identity. Every preparation raises the number of wires and no generator lowers it. Thus equal-arity terms and all intermediate terms in their derivations contain no preparations. The QC width lower bound still applies.",
      links: [["https://arxiv.org/pdf/2303.03117v3#page=9", "Figure 4 and Lemma 15 · p. 9"], ["https://arxiv.org/pdf/2303.03117v3#page=10", "Theorem 17 · p. 10"], ["https://arxiv.org/pdf/2311.07476v2#page=8", "Clément, Delorme and Perdrix, Theorem 4.5 · p. 8"]],
    },
  ]},
  ancillak: {summary:"Source notes", entries:[
    {
      label: "Zoo notation · Clean release and K²",
      issue: "The old circuit-order label for N looked like a projector. For K², angle ranges on their own do not ensure equal unitaries.",
      basis: "N is the scalar ⟨0|0⟩ = 1 on zero wires. Definition 20 restricts to isometries. K² uses the matching-matrix requirement and normalisation of K* at n = 2. Rule F still uses three wires.",
      links: [["https://arxiv.org/pdf/2303.03117v3#page=11", "Definition 20 and Figure 5 · p. 11"], ["https://arxiv.org/pdf/2303.03117v3#page=6", "Figure 2, K* and caption · p. 6"], ["https://arxiv.org/pdf/2303.03117v3#page=12", "Proposition 22 and Theorem 23 · p. 12"]],
    },
  ]},
  channelk: {summary:"Website correction notes", entries:[
    {
      label: "Zoo correction · Controlled rotations in K²",
      issue: "The Zoo applied the scalar-free convention for a bare channel rotation without distinguishing the controlled rotations in K². The paragraph after Definition 25 permits H P(t) H for a bare rotation. Under control its missing scalar becomes a relative phase.",
      basis: "Use Figure 1 to expand controlled Rₓ(t) with exp(−it/2) before interpreting the circuit as a channel. For γ₃ = 2π, δ₈ = π and all other angles zero, the left side controls −I and the right side applies Z on the control. Dropping the scalar inside the control would give I on the left. The two channels then differ on a |+⟩ control.",
      links: [["https://arxiv.org/pdf/2303.03117v3#page=5", "Figure 1, rotations and control · p. 5"], ["https://arxiv.org/pdf/2303.03117v3#page=6", "Figure 2, parameters of K* · p. 6"], ["https://arxiv.org/pdf/2303.03117v3#page=13", "Definitions 24–25 · p. 13"], ["https://arxiv.org/pdf/2303.03117v3#page=14", "Figure 6, K² · p. 14"]],
    },
  ]},
  controlledonewire: {summary:"Source notes", entries:[
    {
      label: "Common controls and conditional scalar",
      issue: "A reference to controlled gates alone can suggest that each gate may use any target or controls. The controlled one-qubit statement compares words in the same class λⁿ(G*).",
      basis: "Section 3.2.4 uses Definitions 3.6 and 3.9 for the Euler map and the expansion of a controlled word. The first n wires jointly control the last. For n = 1 the scalar on the controlled branch becomes a phase gate on the control. Full QC completeness is Theorem 3.35.",
      links: [["https://arxiv.org/pdf/2612.08764v1#page=63", "Definition 3.6 · p. 63"], ["https://arxiv.org/pdf/2612.08764v1#page=85", "Section 3.2.4 and reference to Definition 3.9 · p. 85"], ["https://arxiv.org/pdf/2612.08764v1#page=89", "Theorem 3.33 · p. 89"], ["https://arxiv.org/pdf/2612.08764v1#page=91", "Theorem 3.35 · p. 91"]],
    },
  ]},
  signaturewidth: {summary:"Source notes", entries:[
    {
      label: "Rule width and control count",
      issue: "The earlier Zoo example used k for the width in the theorem and for the number of controls in the witness. Those counts differ by one.",
      basis: "For 2 ≤ j ≤ ℓ the witness has j controls and one target, hence width j + 1. The proof treats widths 1 and 2 separately. The lower bound requires a universal, sound and complete presentation of the specified target. It gives no matching upper bound.",
      links: [["https://arxiv.org/pdf/2612.08764v1#page=98", "Theorem 3.53 and Eq. (55) · p. 98"], ["https://arxiv.org/pdf/2612.08764v1#page=99", "Corollaries 3.54–3.56 · p. 99"]],
    },
  ]},
  thesisextensions: {summary:"Source notes", entries:[
    {
      label: "Zoo notation · Three presentations",
      issue: "The 20 illustrated entries combine three presentations. The previous circuit-order notation for clean release could also be read as a projector.",
      basis: "IQC uses 12 rules. AQC uses 13, including the zero-wire identity ⟨0|0⟩ = 1. Definition 4.17 restricts AQC to isometric maps. DQC uses 14 rules, keeps no overall phase and permits unrestricted discard.",
      links: [["https://arxiv.org/pdf/2612.08764v1#page=108", "Figure 10, IQC · p. 108"], ["https://arxiv.org/pdf/2612.08764v1#page=118", "Definition 4.17 · p. 118"], ["https://arxiv.org/pdf/2612.08764v1#page=119", "Figure 12, AQC · p. 119"], ["https://arxiv.org/pdf/2612.08764v1#page=125", "Figure 13, DQC · p. 125"]],
    },
  ]},
  measuredterms: {summary:"Source notes", entries:[
    {
      label: "Zoo clarification · Preserving the unit",
      issue: "The Zoo previously said only *-homomorphism. Staton uses this term for maps preserving the unit. Under a convention allowing nonunital maps, even the zero map between nonzero algebras would qualify.",
      basis: "Section 4.1 explicitly requires preservation of the unit. Theorems 9 and 11 distinguish the fragment without allocation from the one with allocation. A, B, D and E use continuations in general. Their circuit drawings specialise them to unitaries.",
      links: [["https://www.cs.ox.ac.uk/people/samuel.staton/papers/popl2015.pdf#page=6", "Section 3.3, equations A–L · p. 6"], ["https://www.cs.ox.ac.uk/people/samuel.staton/papers/popl2015.pdf#page=8", "Sections 4.1–4.3, Theorems 9 and 11 · p. 8"]],
    },
  ]},
  channeluniversal: {summary:"Website correction notes", entries:[
    {
      label: "Zoo correction · Strictness and dimension",
      issue: "The Zoo linked the general statement to the qubit appendix and imposed strictness on every functor. The paper treats two different functor hypotheses.",
      basis: "In Theorem 5 the target category is strict symmetric monoidal with terminal unit and the functor is symmetric monoidal. Proposition 15 takes strict symmetric monoidal functors for powers of two. Its proof can enlarge the environment to a suitable qubit register.",
      links: [["https://arxiv.org/pdf/1901.10117#page=3", "Theorem 5 and Lemma 6 · p. 3"], ["https://arxiv.org/pdf/1901.10117#page=5", "Corollary 7 · p. 5"], ["https://arxiv.org/pdf/1901.10117#page=10", "Appendix B, Proposition 15 · p. 10"]],
    },
  ]},
  mixedtransfer: {summary:"Source notes", entries:[
    {
      label: "What the transfer theorem assumes",
      issue: "The phrase “enough isometries” refers to an equivalence relation on purifications. Unrestricted transfer from every complete pure calculus would include cases that fail this hypothesis.",
      basis: "Definition 10 requires agreement with the relation generated by finite chains of isometric environment changes. Proposition 4 excludes the Clifford+T category studied there. The functor statement in Theorem 1 assumes faithfulness and surjectivity on isometries. Additional surjectivity gives both properties after adjoining discard. Corollary 1 states the language result.",
      links: [["https://arxiv.org/pdf/1902.07143v1#page=7", "Definition 10 and Lemma 4 · p. 7"], ["https://arxiv.org/pdf/1902.07143v1#page=8", "Proposition 4, Theorem 1 and Corollary 1 · p. 8"], ["https://arxiv.org/pdf/1902.07143v1#page=9", "Construction after Corollary 1 · p. 9"]],
    },
  ]},
  linearzx: {summary:"Source notes", entries:[
    {
      label: "Spider arity and the finite premise",
      issue: "The Zoo draws S1 with one input and one output. This can hide its general arity. The finite grid also concerns ZX derivability at each point.",
      basis: "At least one edge must join the spiders. The other incident legs remain after fusion. Theorem 3 uses μⱼ + 1 distinct values modulo 2π per variable on a Cartesian product. Multiplicity uses separate maxima for the positive and negative coefficients.",
      links: [["https://arxiv.org/pdf/1801.10142v2#page=5", "Figure 1, S1 · p. 5"], ["https://arxiv.org/pdf/1801.10142v2#page=6", "Theorem 1 and Definition 2 · p. 6"], ["https://arxiv.org/pdf/1801.10142v2#page=14", "Theorem 3 · p. 14"]],
    },
  ]},
  allzx: {summary:"Website correction notes", entries:[
    {
      label: "Zoo correction · Missing equation (A)",
      issue: "The previous Zoo display gave the angle constraint alone. That condition determines when (A) is available but does not identify which two diagrams it equates.",
      basis: "Figure 2 supplies two one-output states together with their trigonometric condition. The left state has separate α and β branches and an X spider of phase π/2 on the middle leg. The right state combines the γ branch and two π/4 leaves. Theorem 6 adds this equation to the Figure 1 rules.",
      links: [["https://arxiv.org/pdf/1801.10142v2#page=5", "Figure 1, base rules · p. 5"], ["https://arxiv.org/pdf/1801.10142v2#page=17", "Figure 2, axiom (A) · p. 17"], ["https://arxiv.org/pdf/1801.10142v2#page=18", "Theorem 6 · p. 18"]],
    },
  ]},
  cutoff: {summary:"Website correction notes", entries:[
    {
      label: "Zoo correction · Exact grid and decision algorithms",
      issue: "The old summary omitted the matching arities and rotation model. An exact finite test, an effective decision algorithm and a random trial require different hypotheses.",
      basis: "Theorem 5.10 uses more than 2λⱼ values in [0,4π) for each variable after clearing denominators. Cyclotomic entries support exact computation. For a global phase with rational slopes and arbitrary constant angle, §6.2 assumes injective fixed gates as a sufficient condition. Theorem 5.12 instead samples each variable independently and uniformly from a finite nonempty set S in [0,4π). Its false-positive bound is d/|S| with d as defined there.",
      links: [["https://arxiv.org/pdf/2506.20985v2#page=7", "Circuit model · p. 7"], ["https://arxiv.org/pdf/2506.20985v2#page=13", "Theorems 5.10 and 5.12 · p. 13"], ["https://arxiv.org/pdf/2506.20985v2#page=14", "Theorem 6.3, rescaling · p. 14"], ["https://arxiv.org/pdf/2506.20985v2#page=15", "Theorem 6.5 and Corollary 6.6 · p. 15"]],
    },
  ]},
  cqc: {summary:"Source notes", entries:[
    {
      label: "Control laws and row 13",
      issue: "The nine-axiom count can obscure which control laws are assumed. The conjugation formula and its derivation are on different pages.",
      basis: "Figure 3 assumes a control functor, so identities and composition are preserved. Equation (16) gives the conditional law. Proposition 2 derives it for CQC.",
      links: [["https://arxiv.org/pdf/2508.21756#page=7", "Figure 3 and functor laws"], ["https://arxiv.org/pdf/2508.21756#page=9", "Equation (16)"], ["https://arxiv.org/pdf/2508.21756#page=13", "Proposition 2 and Figure 5"]],
    },
  ]},
  ccqc: {summary:"Source notes", entries:[
    {
      label: "The five independent families",
      issue: "A semantic inverse alone does not supply the premise for conjugation.",
      basis: "Definition 3 uses a prior proof of h ∘ g = I. Proposition 7 tests removal of each of (28)–(32) with the structural rules fixed. It gives no minimum across other signatures.",
      links: [["https://arxiv.org/pdf/2508.21756#page=9", "Definition 3"], ["https://arxiv.org/pdf/2508.21756#page=14", "Corollary 1"], ["https://arxiv.org/pdf/2508.21756#page=34", "Proposition 7"]],
    },
  ]},
  aqcclean: {summary:"Source notes", entries:[
    {
      label: "Row 21 · Compute and uncompute",
      issue: "Counting the last row as a sixth general structural law would add conjugation to the unconjugated presentation.",
      basis: "Proposition 2 derives this law for CQC. Theorem 3 uses the thirteen axioms including (43). In the conjugated theory of Corollary 2, the rule is structural and g may change width when it has a provable left inverse.",
      links: [["https://arxiv.org/pdf/2508.21756#page=9", "Definition 3"], ["https://arxiv.org/pdf/2508.21756#page=13", "Proposition 2"], ["https://arxiv.org/pdf/2508.21756#page=16", "Figure 6 and Theorem 3"], ["https://arxiv.org/pdf/2508.21756#page=17", "Corollary 2"]],
    },
  ]},
  controlledprop: {summary:"Source notes", entries:[
    {
      label: "Row 13 · Conjugation and width",
      issue: "The picture uses equal target widths. The two-wire count could also be mistaken for a bound on this inference.",
      basis: "Definitions 3.10 and 3.12 allow g : m → n and h : n → m when h ∘ g = Iₘ has been proved. The bound applies to the five or eight extra equations. The thirteen-equation presentation includes the unbounded ancilla rule (ca).",
      links: [["https://arxiv.org/pdf/2610.23192#page=11", "Definitions 3.10 and 3.12"], ["https://arxiv.org/pdf/2610.23192#page=18", "Figure 6"], ["https://arxiv.org/pdf/2610.23192#page=24", "Figure 9"]],
    },
  ]},
  controlbases: {summary:"Source notes", entries:[
    {
      label: "Row 3 · Direction of the qudit shift",
      issue: "For d > 2, the order in (43) and the forward shift in Example 8.8 can reverse the test index if combined literally.",
      basis: "The drawing tests k before T, which becomes k + 1 after T. In the opposite order, a test of k after T checks an input of k − 1. All indices are modulo d. The two directions coincide for qubits.",
      links: [["https://arxiv.org/pdf/2610.23192#page=27", "Definition 8.7 and Example 8.8"]],
    },
  ]},
  polycontrol: {summary:"Source notes", entries:[
    {
      label: "Rows 1–3 · Assumed and derived laws",
      issue: "Reading all 25 rows as independent assumptions would change the presentation.",
      basis: "The strict PROP rules and the five coherence laws for each individual Cₖ are assumed. The 22 local schemata derive mixed compatibility, commutation on distinct values and exhaustivity. Definition B.3 fixes the ordering and equal-index convention for Hᵢⱼ.",
      links: [["https://arxiv.org/pdf/2602.09873#page=3", "Definition 2.1"], ["https://arxiv.org/pdf/2602.09873#page=5", "Definitions 2.6–2.8"], ["https://arxiv.org/pdf/2602.09873#page=9", "Theorems 3.9–3.11"], ["https://arxiv.org/pdf/2602.09873#page=18", "Definition B.3"]],
    },
  ]},
  hqc: {summary:"Source notes", entries:[
    {
      label: "Nested powers and E(7)",
      issue: "A second power uses a new principal logarithm. Multiplying the exponents without a condition can change the result. The E(7) caption also referred to a dot absent from this rendering.",
      basis: "Reducing aλ to (−1,1] removes 2k. The second exponent preserves the phase precisely when bk is integral. For example, ((−1)↑2)↑½ = 1 whereas (−1)↑1 = −1. E(7) now names the scalar shown.",
      links: [["https://cqi.inf.usi.ch/publications/Hierarchical_QPL2026.pdf#page=5", "Theorems 3.4–3.5"], ["https://cqi.inf.usi.ch/publications/Hierarchical_QPL2026.pdf#page=8", "Figure 4, E(7)"]],
    },
  ]},
  rigcontrol: {summary:"Source notes", entries:[
    {
      label: "The rig completion",
      issue: "Calling the completion free without specifying x omits an imposed relation.",
      basis: "Definition 15 identifies the image of the distinguished involution x with the direct-sum exchange of 1 and 1. Theorem 23 compares the resulting subcategory on powers of two with the freely controlled PROP.",
      links: [["https://arxiv.org/pdf/2510.05032#page=10", "Definition 15"], ["https://arxiv.org/pdf/2510.05032#page=11", "Corollary 18 and Theorem 23"]],
    },
  ]},
  rigunitary: {summary:"Source notes", entries:[
    {
      label: "Row 16 · Euler conversion",
      issue: "Section 5.5 names the Euler decomposition but does not print the complete two-angle map.",
      basis: "Equation (26) includes the scalar. The corresponding map in Delorme and Perdrix specifies the exceptional cases u = 0 and v = 0. Dropping the scalar can change a relative phase under control.",
      links: [["https://arxiv.org/pdf/2510.05032#page=15", "Equation (26) and Theorem 28"], ["https://arxiv.org/pdf/2508.21756#page=11", "Delorme and Perdrix, §4"]],
    },
  ]},
  rigdiscrete: {summary:"Source notes", entries:[
    {
      label: "Row 3 · Braid and phase convention",
      issue: "V² = X alone leaves the phase of V ambiguous.",
      basis: "Section 5.4 gives V = HSH for S = diag(1,i). Replacing V by −V preserves its square but changes the sign of only the left side of SVS = VSV. Theorem 29 also distinguishes Gaussian Clifford+T from the ordinary two-qubit fragment.",
      links: [["https://arxiv.org/pdf/2510.05032#page=15", "Section 5.4, matrix of V"], ["https://arxiv.org/pdf/2510.05032#page=16", "Equations (28)–(31) and Theorem 29"]],
    },
  ]},
  rigv: {summary:"Source notes", entries:[
    {
      label: "The intended square root of NOT",
      issue: "Computational universality in Theorem 27 does not imply equational completeness.",
      basis: "For V = H diag(1,i) H the authors explicitly describe the interpretation as nonfaithful after Theorem 27. Some equal matrices therefore have no derivation from these laws.",
      links: [["https://arxiv.org/pdf/2510.05032#page=14", "Theorem 27"], ["https://arxiv.org/pdf/2510.05032#page=15", "Interpretation and discussion"]],
    },
  ]},
  mixedtoffoli: {summary:"Source notes", entries:[
    {
      label: "Rule 5 · External controls",
      issue: "The drawing has m = 2 and no external controls. It illustrates one case of an unbounded rule.",
      basis: "In Rule 5 the positive and negative controls P,N occur in every A and B, with m ≥ 1 other indexed controls. Proposition 2 gives uniqueness for a fixed Hamiltonian path. Theorem 2 gives reduction to that form.",
      links: [["https://arxiv.org/pdf/2508.17273#page=3", "Rule 5"], ["https://arxiv.org/pdf/2508.17273#page=7", "Proposition 2"], ["https://arxiv.org/pdf/2508.17273#page=11", "Theorem 2"]],
    },
  ]},
  realch: {summary:"Correction notes", entries:[
    {
      label: "Figure 8 · Equations (36) and (37)",
      issue: "In the auxiliary encoding, the printed diagrams negate controls whose specified value is 0.",
      basis: "EquaCert Table 2 places the negation on controls whose value is 1. Thus a bit x contributes Xˣ in place of X¹⁻ˣ. This change leaves the circuit rules in Figure 4 intact.",
      links: [["https://arxiv.org/pdf/2602.06644#page=9", "Clément, Figure 8"], ["https://arxiv.org/pdf/2612.27300#page=25", "EquaCert, Table 2"], ["https://arxiv.org/pdf/2602.06644#page=5", "Clément, Figure 4"]],
    },
    {
      label: "Figure 8 · Equations (30), (34) and (42)",
      issue: "The figure leaves the distinct-index condition implicit.",
      basis: "EquaCert Table 2 requires the two indices within each X or H letter to differ. This is a per-letter condition. It does not impose pairwise disjointness across different letters.",
      links: [["https://arxiv.org/pdf/2602.06644#page=9", "Clément, Figure 8"], ["https://arxiv.org/pdf/2612.27300#page=25", "EquaCert, Table 2"]],
    },
    {
      label: "Figure 4 · Equation (19)",
      issue: "The earlier label “extra wire” could suggest a fresh ancilla.",
      basis: "The bottom wire belongs to the n-wire circuit. The recursively defined controlled −I changes the sign when the other n − 1 wires are set. The illustration uses n = 5 and the law holds for each n ≥ 5.",
      links: [["https://arxiv.org/pdf/2602.06644#page=4", "Definition 2.4"], ["https://arxiv.org/pdf/2602.06644#page=5", "Figure 4 (19)"], ["https://arxiv.org/pdf/2602.06644#page=12", "Theorem 8.9"]],
    },
  ]},
  eqcdcontrol: {summary:"Website correction notes", entries:[
    {
      label: "Rule (n*) · Linked powers",
      issue: "Taking a fresh logarithm of a powered endpoint before linking can lose a phase.",
      basis: "Use the scaled original generators on the link. For Z and S = diag(1,i), 2H_Z ⊗ H_S gives CZ. If Z² is first reduced to I and its generator set to zero, the link gives I instead.",
      links: [["https://arxiv.org/pdf/2410.02946#page=4", "Section 2, Hamiltonian convention"], ["https://arxiv.org/pdf/2410.02946#page=8", "Section 3.3, rule (n*)"]],
    },
    {
      label: "Rules (pdm) and (mb) · Measured outputs",
      issue: "An unlabelled measurement output can be mistaken for a coherent control. A change of measurement basis can also change the remaining measured qubit.",
      basis: "The diagram marks the classical output c. Deferred measurement preserves the statistics and conditional target states. Rule (mb) compares measurement probabilities in corresponding bases.",
      links: [["https://arxiv.org/pdf/2410.02946#page=8", "Section 3.4, rule (pdm)"], ["https://arxiv.org/pdf/2410.02946#page=9", "Rule (mb)"], ["https://arxiv.org/pdf/2410.02946#page=31", "Appendix B.1"]],
    },
  ]},
  quantumcase: {summary:"Source notes", entries:[
    {
      label: "Guard variables and flat forms",
      issue: "A branch that uses the guard and later restores it still fails the variable restriction. A conditional without nesting is not by itself the specified normal form.",
      basis: "Equation (8) excludes guard variables from every branch. Definitions 4.2–4.3 require standard-basis tests in flat forms and implementable basis changes in both directions for regularity. The proof may add an idle guard.",
      links: [["https://arxiv.org/pdf/2412.19463#page=7", "Equation (8)"], ["https://arxiv.org/pdf/2412.19463#page=14", "Definitions 4.2–4.3 and Theorem 4.1"]],
    },
  ]},
  pureqml: {summary:"Source notes", entries:[
    {
      label: "Rows 4 and 6–11 · Substitution and source pages",
      issue: "The substitution rule needs a syntactic value. The source links for the unit law, return laws and commuting conversions previously stopped one page early.",
      basis: "The value grammar permits variables, unit, booleans and pairs of values. Definition 4.1 continues on page 9, which contains the six equations now linked there.",
      links: [["https://arxiv.org/pdf/quant-ph/0506012#page=8", "Value grammar and Definition 4.1"], ["https://arxiv.org/pdf/quant-ph/0506012#page=9", "Definition 4.1 continued"]],
    },
    {
      label: "Formal sums and executable terms",
      issue: "Formal vector identities alone do not ensure that an expression denotes an isometry.",
      basis: "Figure 5 gives the direct orthogonality and normalisation tests and a separate substitution rule for provably equal representations. The formal zero vector differs from a prepared |0⟩.",
      links: [["https://arxiv.org/pdf/quant-ph/0506012#page=14", "Figure 5"], ["https://arxiv.org/pdf/quant-ph/0506012#page=15", "Definition 6.1 and Lemma 6.2"], ["https://arxiv.org/pdf/quant-ph/0506012#page=20", "Proposition 6.16"]],
    },
  ]},
  pbscontrol: {summary:"Source notes", entries:[
    {
      label: "Theorem 23 · Zero data matrices",
      issue: "The printed theorem uses equality of linear maps, whereas the normal form records routes. An arbitrary zero matrix can erase route information from a linear map.",
      basis: "As a check, compare a zero box with the same box followed by a polarisation flip. Both give the zero linear map, yet the output polarisations differ. This page therefore retains the route and the accumulated matrix for each input.",
      links: [["https://arxiv.org/pdf/2002.09387#page=7", "Theorem 11"], ["https://arxiv.org/pdf/2002.09387#page=9", "Figure 3 and Proposition 15"], ["https://arxiv.org/pdf/2002.09387#page=10", "Theorem 23"]],
    },
  ]},
  colouredpbs: {summary:"Correction notes", entries:[
    {
      label: "Figure 4 (2) · The trivial monoid",
      issue: "Theorem 19 states independence by family without excluding the one-element monoid.",
      basis: "Appendix A.6 observes that a unit input label makes (2) derivable by (1). When M = {1}, this covers all of (2). The page therefore restricts independence to nontrivial M. Even then, individual instances of (2) and (6) may be redundant.",
      links: [["https://arxiv.org/pdf/2202.05260#page=8", "Figure 4"], ["https://arxiv.org/pdf/2202.05260#page=9", "Theorems 18–19"], ["https://arxiv.org/pdf/2202.05260#page=25", "Appendix A.6"]],
    },
  ]},
  channelcontrol: {summary:"Source notes", entries:[
    {
      label: "Interface and repeated interactions",
      issue: "One hole alone does not fix the external interface. Resetting the environment between visits would also change the second-level test.",
      basis: "Definition 13 uses one external input and one external output. Definition 20 swaps the data registers between uses of U while keeping the same environment. Remark 22 shows why S₂ already determines S₁.",
      links: [["https://arxiv.org/pdf/2103.02073#page=9", "Definition 13 and Remark 15"], ["https://arxiv.org/pdf/2103.02073#page=10", "Definition 18 and Theorem 19"], ["https://arxiv.org/pdf/2103.02073#page=11", "Definition 20, Theorem 21 and Remark 22"]],
    },
  ]},
  cvlagrangian: {summary:"Correction notes", entries:[
    {
      label: "Rows 10 and 13 · Box and colour",
      issue: "In arXiv:2401.07914v3, Definition 26 prints T(a)(z,x) = (−ax,z/a) for a ≠ 0. The spider expansion in Eq. (27) gives the opposite signs.",
      basis: "Here T(a) uses Eq. (27). The side coordinate y satisfies ay = z−ax. Merging and applying the final grey spider gives (ax,−z/a). This yields the white label a/z in the colour law. Over ℝ the printed box instead sends (0,0) through T(1)G(1,0)T(1) to (0,−1), while W(1,0) gives (0,1).",
      links: [["https://arxiv.org/pdf/2401.07914v3#page=17", "Eq. (27) and Definition 26"], ["https://arxiv.org/pdf/2401.07914v3#page=38", "Definition 55 · Box and Colour"]],
    },
    {
      label: "Row 9 · Linear fragment",
      issue: "Setting the affine coordinate to zero also affects which equations belong to the presentation.",
      basis: "Corollary 46 removes laws requiring nonzero affine phases. The inconsistent scalar uses a white label (1,0), so it belongs only to the affine system.",
      links: [["https://arxiv.org/pdf/2401.07914v3#page=22", "Corollary 46"]],
    },
  ]},
  cvdiscard: {summary:"Correction notes", entries:[
    {
      label: "Rows 2 and 4 · Nonzero weights",
      issue: "Corollary 54 prints a ∈ K for generating isometries. Under Definition 26 the zero box is not an isometry.",
      basis: "T(0) accepts only z = 0. The weighted edge with T(0) forces both input z coordinates to vanish, so it rejects ((1,0),(0,0)). For a ≠ 0 the edge maps each (zᵢ,xᵢ) to (−zᵢ,−xᵢ−zⱼ/a), j the other mode. This is a bijection, so discarding both outputs accepts every input.",
      links: [["https://arxiv.org/pdf/2401.07914v3#page=25", "Definition 52 and Corollary 54"], ["https://arxiv.org/pdf/2401.07914v3#page=17", "Definition 26 · Zero box"], ["https://arxiv.org/pdf/2401.07914v3#page=24", "Discard semantics"]],
    },
    {
      label: "Rows 15 and 18 · Inherited box and colour",
      issue: "In arXiv:2401.07914v3, Definition 26 prints T(a)(z,x) = (−ax,z/a) for a ≠ 0. The spider expansion in Eq. (27) gives the opposite signs.",
      basis: "Here T(a) uses Eq. (27). The side coordinate y satisfies ay = z−ax. Merging and applying the final grey spider gives (ax,−z/a). This yields the white label a/z in the colour law. Over ℝ the printed box instead sends (0,0) through T(1)G(1,0)T(1) to (0,−1), while W(1,0) gives (0,1).",
      links: [["https://arxiv.org/pdf/2401.07914v3#page=17", "Eq. (27) and Definition 26"], ["https://arxiv.org/pdf/2401.07914v3#page=38", "Definition 55 · Box and Colour"]],
    },
    {
      label: "Row 14 · Linear fragment",
      issue: "Setting the affine coordinate to zero also affects which equations belong to the presentation.",
      basis: "Corollary 46 removes laws requiring nonzero affine phases. The inconsistent scalar uses a white label (1,0), so it belongs only to the affine system.",
      links: [["https://arxiv.org/pdf/2401.07914v3#page=22", "Corollary 46"]],
    },
  ]},
  cvgaussian: {summary:"Correction notes", entries:[
    opticalPhaseNote,
    {
      label: "Row 1 · Vacuum rotation",
      issue: "Definition 37 shows three spiders. With the signs in Theorem 8, their composite at θ = π/2 sends (i,1) to (3−2i,i−2), outside z = ix. Lemma 47 draws an additional white spider.",
      basis: "We show the rotation itself. A real rotation in the (z,x) plane preserves the complex line z = ix. This avoids assigning a disputed sign to the shear expansion.",
      links: [["https://arxiv.org/pdf/2403.10479v3#page=14", "Definition 37"], ["https://arxiv.org/pdf/2403.10479v3#page=6", "Theorem 8"], ["https://arxiv.org/pdf/2403.10479v3#page=23", "Lemma 47"]],
    },
    {
      label: "Rows 13 and 16 · Inherited box and colour",
      issue: "In arXiv:2401.07914v3, Definition 26 prints T(a)(z,x) = (−ax,z/a) for a ≠ 0. The spider expansion in Eq. (27) gives the opposite signs.",
      basis: "Here T(a) uses Eq. (27). The side coordinate y satisfies ay = z−ax. Merging and applying the final grey spider gives (ax,−z/a). This yields the white label a/z in the colour law. Over ℝ the printed box instead sends (0,0) through T(1)G(1,0)T(1) to (0,−1), while W(1,0) gives (0,1).",
      links: [["https://arxiv.org/pdf/2401.07914v3#page=17", "Eq. (27) and Definition 26"], ["https://arxiv.org/pdf/2401.07914v3#page=38", "Definition 55 · Box and Colour"]],
    },
  ]},
  cvclassical: {summary:"Source notes", entries:[
    {
      label: "Rows 1–3 · Independent Gaussian samples",
      issue: "The first sketch previously used G for a Gaussian source, while the affine rules use G for an unconstrained grey point. The small drawings did not show the general arity.",
      basis: "N now denotes the standard normal source. Definition 25 uses the scalable version for n independent coordinates and x ∈ ℝⁿ. Its unit scalar tests a relation and does not report a density.",
      links: [["https://arxiv.org/pdf/2403.10479v3#page=12", "Definition 25"], ["https://arxiv.org/pdf/2403.10479v3#page=22", "Definition 40"]],
    },
  ]},
  cvzxgaussian: {summary:"Correction notes", entries:[
    {
      label: "Theorem 4.6 · Scope of the soundness analysis",
      issue: "The Gaussian completeness statement could be read as exact soundness for every rule of the full calculus.",
      basis: "Section 4.2 adds the nonzero scalar quotient for Gaussian diagrams. Appendix B describes unfinished soundness work. B.2 allows possible infinitesimal corrections to Fock rules and B.3 treats mixed-basis rules up to infinitesimal error.",
      links: [["https://arxiv.org/pdf/2406.02905v1#page=12", "§4.2 and Eq. (74)"], ["https://arxiv.org/pdf/2406.02905v1#page=14", "Theorem 4.6"], ["https://arxiv.org/pdf/2406.02905v1#page=39", "Appendix B"], ["https://arxiv.org/pdf/2406.02905v1#page=42", "§§B.2–B.3"]],
    },
    {
      label: "Rows 4 and 16–17 · Multipliers",
      issue: "M denoted both a momentum shear and a position multiplier. The position transport rule did not exclude r = 0.",
      basis: "P now labels the shear, M the multiplier. Eq. (14) sends every position to zero for r = 0. With f = 1 the transpose sandwich then has constant kernel and cannot be the identity. Both transport rules require real r ≠ 0.",
      links: [["https://arxiv.org/pdf/2406.02905v1#page=4", "Eq. (14)"], ["https://arxiv.org/pdf/2406.02905v1#page=6", "Figure 1 · Mult and Euler"]],
    },
  ]},
  cvfockapplications: {summary:"Source notes", entries:[
    {
      label: "Row 3 · Photon-count normalisation",
      issue: "Theorem 6.12 prints nᵢ rather than nᵢ! in the denominator under the square root. This is singular for an unoccupied output.",
      basis: "The amplitude uses 1/√(∏ᵢ nᵢ!) for normalised number states. Its squared modulus gives the factorial denominator in Bromley et al., Eq. (8). The squeezing prefactor remains. The odd-count example follows because no perfect matching exists.",
      links: [["https://arxiv.org/pdf/2406.02905v1#page=26", "Theorem 6.12"], ["https://arxiv.org/pdf/1912.07634#page=5", "Bromley et al. · Eq. (8)"]],
    },
  ]},
  cvonemode: {summary:"Source notes", entries:[
    {
      label: "Theorem 2 · Normal-form cases",
      issue: "The four-spider bound alone does not choose a representative. Division by a vanishing matrix entry would also lose exceptional cases.",
      basis: "We express the Table III cases using the determinant-one matrix. Since Z(c) and X(c) have off-diagonal entries 2c below and above the diagonal respectively, multiplying the three shears recovers the matrix. Choose the v branch first, the w branch only if v = 0, and a squeeze on the diagonal. The discussion after the proof separately treats ideal squeezed states and effects via Eq. (158).",
      links: [["https://arxiv.org/pdf/2405.07246v3#page=16", "Theorem 2"], ["https://arxiv.org/pdf/2405.07246v3#page=17", "Table III and discussion"], ["https://arxiv.org/pdf/2405.07246v3#page=23", "§VI · General limitations"]],
    },
    {
      label: "Rows 22–23 · Momentum sign",
      issue: "Table II writes the momentum weight as exp(−if), while the Fourier conversion in Eq. (A83) uses exp(if).",
      basis: "Both conversion drawings use X₊[f] = X[−f], which carries the same complex weight as Z[f].",
      links: [["https://arxiv.org/pdf/2405.07246v3#page=8", "Table II"], ["https://arxiv.org/pdf/2405.07246v3#page=29", "Eq. (A83)"]],
    },
  ]},
  cvfinitephoton: {summary:"Source notes", entries:[
    {
      label: "Rows 2–6 and 8–11 · Source and detector arities",
      issue: "One-photon and closed two-wire drawings can appear to exclude other occupations, entangled states and open spectator modes.",
      basis: "Figure 5 suppresses finite sums. The local gate acts on its indicated modes with identities elsewhere. In h2 only the two direct wires carry h. Definition 22 requires both resulting labels to remain finite sums of number states or effects.",
      links: [["https://arxiv.org/pdf/2402.17693v2#page=10", "Definitions 19–25"], ["https://arxiv.org/pdf/2402.17693v2#page=11", "Definition 26 and Theorem 31"], ["https://arxiv.org/pdf/2402.17693v2#page=12", "Figure 5"]],
    },
    {
      label: "Rows 14–15 · Parameter matching",
      issue: "E2 needs matching parameter choices in either direction. A forward range alone does not specify the reverse convention. In E3 a triple is not generally unchanged by swapping the rotation axes.",
      basis: "Figure 3 gives both canonical E2 ranges. Appendix B.1.2 reduces E3 to equality of two real rotation products, with a free outer-angle choice at the middle-angle endpoints.",
      links: [["https://arxiv.org/pdf/2402.17693v2#page=7", "Figure 3"], ["https://arxiv.org/pdf/2402.17693v2#page=23", "Appendix B.1.1"], ["https://arxiv.org/pdf/2402.17693v2#page=25", "Appendix B.1.2"]],
    },
  ]},
  cvpassiveminimal: {summary:"Source notes", entries:[
    {
      label: "Rows 4–5 · Parameter matching",
      issue: "E2 needs matching parameter choices in either direction. A forward range alone does not specify the reverse convention. In E3 a triple is not generally unchanged by swapping the rotation axes.",
      basis: "Figure 3 gives both canonical E2 ranges. Appendix B.1.2 reduces E3 to equality of two real rotation products, with a free outer-angle choice at the middle-angle endpoints.",
      links: [["https://arxiv.org/pdf/2402.17693v2#page=7", "Figure 3"], ["https://arxiv.org/pdf/2402.17693v2#page=23", "Appendix B.1.1"], ["https://arxiv.org/pdf/2402.17693v2#page=25", "Appendix B.1.2"]],
    },
  ]},
  cvvacuum: {summary:"Source notes", entries:[
    {
      label: "Rows 4 and 11 · Parallel wires and vacuum",
      issue: "The wiring symbol ⊗ is easy to read as a Hilbert-space tensor product, especially when comparing the Fock-space rules.",
      basis: "In this single-photon model parallel composition is direct sum. The vacuum closure is the identity on the zero-dimensional object. It contributes no single-photon coordinates.",
      links: [["https://arxiv.org/pdf/2204.11787v1#page=5", "Definition 5 and Table 1"], ["https://arxiv.org/pdf/2204.11787v1#page=7", "Figure 4"]],
    },
  ]},
  cvpprs: {summary:"Website correction notes", entries:[
    {
      label: "Rows 1–11 · Direction and canonical outputs",
      issue: "The rules previously showed equality signs and referred elsewhere for the final angle restrictions. An equality by itself permits reversal.",
      basis: "Figure 5 specifies directed reductions. Its final two rules allow arbitrary input angles and optional phase gates. Lemmas 11 and 10 fix the respective three- and two-mode outputs, including endpoint choices. Termination concerns this orientation.",
      links: [["https://arxiv.org/pdf/2204.11787v1#page=9", "Figure 5 and Theorem 23"], ["https://arxiv.org/pdf/2204.11787v1#page=6", "Lemmas 10–11"], ["https://arxiv.org/pdf/2204.11787v1#page=8", "Theorems 19–20"]],
    },
  ]},
  cvqpath: {summary:"Source notes", entries:[
    {
      label: "Rows 2 and 8–9 · Occupations",
      issue: "The two-photon example has only unit occupations, so its permanent hides the normalisation needed for repeated photons.",
      basis: "The normalisation laws contribute a factor of 1/√(k!) for each repeated input or output. Perfect matchings then give the permanent of the repeated mode matrix. Unequal totals admit no perfect matching.",
      links: [["https://arxiv.org/pdf/2204.12985#page=9", "Figure 2"], ["https://arxiv.org/pdf/2204.12985#page=11", "Theorem 4.1 · Eq. (2)"]],
    },
  ]},
  cvzwlifting: {summary:"Source notes", entries:[
    {
      label: "Rows 1–3 · Examples and partial axioms",
      issue: "Three sample identities cannot by themselves express the lifting theorem or serve as the complete ZW∞ rules.",
      basis: "Theorem 4.2 requires proofs for every input bound and all sufficiently large dimensions. The direct axioms in §3.2 have a separate soundness statement in Theorem 4.5.",
      links: [["https://arxiv.org/pdf/2306.02114#page=6", "§3.2 · Partial axioms"], ["https://arxiv.org/pdf/2306.02114#page=10", "Theorem 4.2"], ["https://arxiv.org/pdf/2306.02114#page=11", "Theorem 4.5"]],
    },
  ]},
  cvheurtel: {summary:"Source notes", entries:[
    {
      label: "Chapter III · Thesis and related papers",
      issue: "The 2022 LOᵥ article and the thesis use different presentations. The article’s eighteen drawings cannot stand in for the thesis figure.",
      basis: "The thesis gives nineteen laws in Figure III.5, including E2 and E3 as A.18 and A.19. A.10 fixes the vacuum wave plate at π/2. The article uses a single final decomposition in Figure 4. Follow the thesis link for its own diagrams.",
      links: [["https://inspirehep.net/files/32212120a130c9a8b7aab821e5da4933#page=137", "Thesis · Figure III.5"], ["https://arxiv.org/pdf/2204.11787v1#page=7", "LOᵥ article · Figure 4"], ["https://inspirehep.net/files/32212120a130c9a8b7aab821e5da4933#page=143", "Thesis · Theorem III.65"]],
    },
  ]},
};

function sourceDisclosure(id,record=sourceNotes[id]){
  if(!record)return '';
  const body=record.entries.map(({label,issue,basis,links})=>
    '<article><strong>'+esc(label)+'</strong><p>'+esc(issue)+'</p><p>'+esc(basis)+'</p>'+
    '<p class="note-citations">'+links.map(([url,text])=>ext(url,esc(text))).join('')+'</p></article>'
  ).join('');
  return '<details class="source-notes" data-note-for="'+esc(id)+'"><summary>'+
    esc(record.summary)+'</summary>'+body+'</details>';
}
