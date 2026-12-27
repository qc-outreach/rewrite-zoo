'use strict';
// Reading copy keyed by the original result IDs. The source records retain full
// notation, proof ideas, limitations and equation-specific conditions.
const resultNotes = {
  exactqc: [
    'Clément, Delorme and Perdrix give ten independent QC rules for exact unitary equality at every finite width, including zero wires. Earlier presentations by Clément et al. used eighteen rules (2023) and eleven rules (CSL 2024).',
    'H is Hadamard, CX is CNOT, P(t) = diag(1, eⁱᵗ) and S(t) = eⁱᵗ is a scalar. The angle t is real. Rₓ(t) = S(−t/2) H P(t) H.',
    'Global phase counts. Wires may be permuted without an axiom. No ancillas are allowed. Rule I is a family at every width n ≥ 3.'
  ],
  alternativeqc: [
    'Replacing the Hadamard decomposition Eᴴ and Euler rule E in QC with phase addition and a two-parameter Euler rule gives another complete, independent set of ten rules.',
    'QC′ uses Hadamard H, CNOT, P(t) = diag(1, eⁱᵗ) and the scalar S(t) = eⁱᵗ for real t. Rₓ(t) = S(−t/2) H P(t) H.',
    'Equality includes global phase at every width. Wire permutations are structural. No ancillas are allowed. Rule I applies at every width n ≥ 3.'
  ],
  projectiveqc: [
    'Eight rules derive every equality up to global phase. Each is necessary in this system. No fixed bound on rule width suffices.',
    'Two circuits are equal here if U = eⁱᵗ V for some real t. Use H, CX, P(t) = diag(1, eⁱᵗ) and wire permutations, without ancillas. Here Rₓ(t) = H P(t) H.',
    'Expand controlled gates before erasing global phases. An equation up to phase cannot in general be put under control.'
  ],
  qcwidth: [
    'In ordinary QC, for every k ≥ 2 some valid identity on k + 1 wires cannot be derived even from all sound rules on at most k wires.',
    'Use sequential and parallel composition and wire permutations, without ancillas or a control constructor. No fixed width bound suffices for any bounded-arity gate set expressing all qubit unitaries exactly.',
    'Ordinary QC also needs unbounded width up to global phase. With phase steps π/2ⁿ, exact equality requires a rule on n + 2 wires.'
  ],
  qceulerlimit: [
    'Recovering the full Euler rule E in this system requires a continuum of individual E* instances. QC′ similarly needs a continuum of E′ instances.',
    'Keep every exact QC rule except E. Allow all phase additions P₊ and inversions P₋. E* permits any real angles giving identical matrices, including their scalar phase.',
    'Here Rₓ(t) = exp(−it/2) H P(t) H and P(t) = diag(1, exp(it)). One parameterised rule can describe a continuum of instances.'
  ],
  qcoriginal: [
    'The eighteen QC rules derive every exact equality of finite qubit unitaries. Rules k and l can be derived from the others.',
    'The gates are Hadamard H, CNOT, P(t) = diag(1, eⁱᵗ) and a scalar S(t) = eⁱᵗ for real t. Rₓ(t) = S(−t/2) H P(t) H.',
    'Global phase counts. Wire permutations are structural. No ancillas are allowed. A and B are defined separately in n, o and r. Rule r has nine output parameters at every width n ≥ 2.'
  ],
  qcsimplified: [
    'Clément et al. simplify the original QC presentation (2023) to eleven rules for exact unitary equality at every width. In the eight-angle rule K* at width n ≥ 2, all factors share n−2 extra positive controls.',
    'The gates are H, CX, P(t) = diag(1, eⁱᵗ) and a scalar S(t) = eⁱᵗ for real t. Rₓ(t) = S(−t/2) H P(t) H. Wires may be permuted but never added or discarded.'
  ],
  isometries: [
    'Adding the two |0⟩ preparation rules L and M to the eleven unitary rules gives completeness for isometries, including state preparation.',
    'An isometry V satisfies V†V = I. Equality includes phase. Use H, CX, P(t) = diag(1, exp(it)) and the scalar S(t) = exp(it) for real t. Rₓ(t) = S(−t/2) H P(t) H.',
    'Wires can be added but never removed. Consequently the unitary lower bound on rule width still applies. The one-fresh-wire equation is derived.'
  ],
  ancillak: [
    'With clean ancillas, rules on at most three wires suffice for exact equality of isometries. The two-wire instance K² replaces the unbounded family K*.',
    'A clean ancilla starts in |0⟩ and must return to |0⟩ for every input before release by ⟨0|. The whole circuit must be an isometry, with phase retained.',
    'Use H, CX, P(t) = diag(1, exp(it)) and the scalar S(t) = exp(it) for real t. Rₓ(t) = S(−t/2) H P(t) H.'
  ],
  ancillabounded: [
    'The clean-ancilla extension of Clément et al. (CSL 2024) applies to both QC and QC′. Each resulting presentation is complete with twelve rules on at most three wires.',
    'Temporary qubits start in |0⟩ and must return to |0⟩ for every input before release by ⟨0|. Equality of the resulting isometries includes global phase.',
    'Use H, CX, P(t) = diag(1, exp(it)) and the scalar S(t) = exp(it) for real t. Rₓ(t) = S(−t/2) H P(t) H.'
  ],
  channelk: [
    'The rules for preparation and discard, together with the unitary rules in Figure 6, derive every equality of quantum channels. The two-wire instance K² suffices.',
    'A channel is a completely positive, trace-preserving map. Discard takes the partial trace, with no restriction on the discarded qubit.',
    'The gates are H, P(t) = diag(1, exp(it)), CX, preparation of |0⟩ and discard. For a bare rotation, Rₓ(t) = H P(t) H at channel level. J′ omits the scalar.',
    'In K² the controlled rotation uses the full unitary exp(−it/2) H P(t) H before passing to channels. The conditional phase is observable.'
  ],
  channelbounded: [
    'The authors use the discard construction of Clément et al. (CSL 2024), replace I by 5CX and add six rules. The resulting channel presentations are complete with 14 rules for QC and 13 for QC′, each on at most three wires.',
    'Channels are completely positive trace-preserving maps. Compare them on every input density matrix. Fresh qubits start in |0⟩. Discard traces out a qubit in any state.',
    'Use H, CX and P(t) = diag(1, exp(it)) for real t. Here Rₓ(t) = H P(t) H.'
  ],
  controlledonewire: [
    'Theorem 3.33 proves completeness for two one-qubit words under the same n positive controls, for any n ≥ 0. Theorem 3.35 gives full QC completeness.',
    'For a one-qubit word S in G* (Definition 3.9), λⁿ(S) acts on the last wire when all n preceding wires are 1. This abbreviates an ordinary circuit. Compare the full unitaries including phase.',
    'Use Z(t) = diag(1, exp(it)), X(t) = H Z(t) H and scalar exp(it) for real t. A scalar under control acts on the control register.'
  ],
  signaturewidth: [
    'A complete presentation of this kind needs a rule on exactly k wires for every k from 1 to ℓ + 1. This requires a three-wire rule for Clifford and a four-wire rule for Clifford+T.',
    'For a positive integer ℓ, the target sub-PROP of qubit unitaries contains CNOT and Z(2π/2^ℓ), possibly as composites. The presentation is universal, sound and complete for exact equality in that target.',
    'Use only ordinary circuit composition, tensor product and permutations, without fresh wires or a control constructor. Z(t) = diag(1, exp(it)).',
    'These are necessary widths. Sufficiency requires a separate proof.'
  ],
  thesisextensions: [
    'The thesis gives three complete presentations. Use 12 rules for initialisation (IQC), 13 for clean release (AQC) or 14 for discard (DQC).',
    'Fresh wires start in |0⟩. IQC and AQC compare isometries exactly. AQC requires every released wire to return to |0⟩ for every input. DQC compares channels and may trace out any output.',
    'Use H, CX, Z(t) = diag(1, exp(it)) and X(t) = H Z(t) H for real t. Only IQC and AQC keep scalar phases S(t) = exp(it).'
  ],
  measuredterms: [
    'Without fresh qubits, the terms present unital *-homomorphisms. With fresh qubits, they present completely positive unital maps. In both cases the domain is a finite direct sum of matrix algebras and the codomain a single matrix algebra. All matrix sizes are powers of two.',
    'These linear terms use arbitrary unitaries and computational-basis measurement. M(a,x,y) continues with x for outcome 0 and y for outcome 1.',
    'The model uses the Heisenberg picture and assumes the unitary and structural laws. The unitary continuations shown in A, B, D and E are examples of the term schemata.'
  ],
  channeluniversal: [
    'Freely adjoining discard to finite-dimensional isometries gives channels. Every symmetric monoidal functor from isometries to a strict symmetric monoidal category with terminal tensor unit extends uniquely to channels.',
    'The tensor unit is terminal if each system has exactly one map to it. Channels are completely positive, trace-preserving maps.',
    'For dimensions restricted to powers of two, Proposition 15 takes the functor and its extension to be strict symmetric monoidal. The one-qubit environment in the drawing is an example.'
  ],
  mixedtransfer: [
    'Given a universal and complete dagger-compact language for a dagger-compact category C with enough isometries, adding discard and its isometry laws gives a universal and complete language for CPM(C).',
    'CPM(C) models completely positive maps. Enough isometries means that any two purifications of the same map are connected by a finite chain of environment changes via isometries.',
    'This applies to finite-dimensional Hilbert spaces, qubit maps and stabilizers. The Clifford+T category in Proposition 4 fails the hypothesis.'
  ],
  linearzx: [
    'The Clifford+T ZX rules derive an identity with linear phases exactly when both diagrams give the same linear map at every real assignment. It suffices to derive the identity in ZX on a product grid of μ + 1 distinct angles modulo 2π per variable.',
    'Phases have integer coefficients and constants in (π/4)ℤ. For each variable, sum the positive coefficients on each side and take the larger sum. Repeat for the absolute values of the negative coefficients. Add the two maxima to obtain μ.',
    'Equality includes scalars. A derivation may use ZX diagrams outside circuit syntax.'
  ],
  allzx: [
    'Adding axiom (A) to the Clifford+T ZX rules in Figure 1 gives completeness for pure qubit diagrams with arbitrary real phases.',
    'Equality includes scalars. Use the twelve rules in Figure 1 together with (A) from Figure 2. Each rule also holds upside down and with the spider colours exchanged.'
  ],
  cutoff: [
    'Two circuits with matching input and output arities are equal for all real parameters exactly when their matrices agree on a product grid with more than 2λⱼ distinct values in [0, 4π) for each θⱼ.',
    'Use fixed gates and rotations exp(−i M f(θ)/2), where M is Hermitian and unitary, f(θ) = a·θ + qπ, a has integer entries and q is rational. Unitary gates may be controlled.',
    'For each circuit, sum |aⱼ| over all rotations. The larger sum is λⱼ. For rational slopes, first rescale each variable to clear its denominators in both circuits.',
    'The decision algorithm assumes cyclotomic entries in the fixed gates and in M. The algorithm for global phases with affine angles and rational slopes also assumes injective fixed gates.'
  ],
  cqc: [
    'With control as a constructor, nine local equations on at most three wires suffice for exact equality of qubit unitaries at every width.',
    'C(f) = diag(I,f) applies f when the control is 1. The generators are Hadamard H and scalar phases s(α) = exp(iα). A controlled scalar gives P(α).',
    'Assume the usual PROP laws for composing, juxtaposing and permuting wires. For n-wire circuits, C(Iₙ) = Iₙ₊₁ and C(g ∘ f) = C(g) ∘ C(f). Equalities may be used under nested controls. The width bound concerns the nine local equations.'
  ],
  ccqc: [
    'Five independent equation families suffice for exact equality of qubit unitaries when control and conjugation are structural.',
    'Use H and scalar phases s(α) with the CQC wiring and control laws. Control gives P(α) = C(s(α)). Independence is relative to these structural laws and conjugation.',
    'For equal-width g, f and h, first derive h ∘ g = I. Then C(h ∘ f ∘ g) = (I₁ ⊗ h) C(f) (I₁ ⊗ g). The rightmost factor acts first.'
  ],
  aqcclean: [
    'Thirteen circuit axioms suffice for clean ancillas, or eight with structural conjugation.',
    'Preparation adds |0⟩. Release applies ⟨0|. In the clean fragment, each released wire returns to |0⟩ with certainty and the whole map is an isometry. Only equal-input/output circuits may be controlled.',
    'Equation (43) permits arbitrarily many targets. In the conjugated theory a computation g may change width if a prior derivation gives h ∘ g = I.'
  ],
  controlledprop: [
    'Nine equations suffice for controlled unitaries, or five with structural conjugation. For isometries with clean ancillas the corresponding counts are thirteen and eight.',
    'Control applies an equal-input/output circuit on the |1⟩ branch. Clean ancillas start and finish in |0⟩. The whole map must be an isometry. Equality includes scalars.',
    'Only the extra gate axioms have these width bounds. The nine use at most three wires, the five and eight use at most two, and the thirteen include the unbounded rule (ca).'
  ],
  controlbases: [
    'Nested controls on |1⟩ and |−⟩ turn scalar phases into rotations in two bases. These express every qubit unitary.',
    'Cᵥ applies the target on the subspace spanned by |v⟩ and acts as the identity on its orthogonal complement. Products act from right to left. In the qudit example all level labels are modulo d.',
    'The result establishes expressibility. The completeness theorems use other generators.'
  ],
  polycontrol: [
    'For each fixed dimension d ≥ 2, the local rules derive all three global control laws and give completeness for exact equality of n-qudit unitaries.',
    'Use scalar phases, Hadamards on adjacent levels and value controls. Cₖ(f) applies f when the first qudit has value k and acts as the identity otherwise.',
    'The 22 local schemata assume strict PROP wiring laws. Each Cₖ preserves identities, composition, idle targets and permutations of targets. Two nested controls of the same value may be exchanged. Equalities may be used under any Cₖ.',
    'Hᵢⱼ uses an ordered pair of distinct levels and fixes all others. The convention for equal indices is Hᵢᵢ = I.'
  ],
  hqc: [
    'The hierarchical calculus is complete for exact unitary equality with real powers and generalised controls on compound circuits. Relations E(1) and E(2) are redundant.',
    'U↑a = exp(a Log U) and U ⊙ V = exp((Log U ⊗ Log V)/(iπ)). The logarithm uses eigenangles in (−π,π].',
    'Control by U preserves all sequential compositions exactly when U is Hermitian. For each eigenangle πλ of U in (−π,π], let k = ⌈(aλ − 1)/2⌉. Then (U↑a)↑b = U↑(ab) exactly when bk is an integer for every such λ (Theorem 3.5).'
  ],
  rigcontrol: [
    'Eight laws present binary control on objects of size 2ⁿ in the rig completion where x swaps the two unit summands of 1 ⊕ 1. The paper leaves independence of the eight laws open.',
    'Start with a PROP of endomorphisms and a chosen one-wire involution x. Definition 15 imposes the swap relation. Positive control is I ⊕ f and negative control is f ⊕ I, where ⊕ denotes direct sum.',
    'Equality here is structural. A particular matrix model may satisfy further equations.'
  ],
  rigunitary: [
    'Five additional equations extend the eight binary control laws to a complete theory of qubit unitaries with exact phases.',
    'Use H, s(α) = exp(iα), Z(α) = diag(1, exp(iα)) and both control polarities, with x = H Z(π) H. Require C₁(s(α)) = Z(α).'
  ],
  rigdiscrete: [
    'Four additional relations suffice for Clifford circuits and Gaussian Clifford+T at all widths, and ordinary Clifford+T through two qubits.',
    'Equality is exact. In the larger proof language use binary controls, ω = exp(iπ/4), S = diag(1,i), V = HSH, X = V² and T = C₁(ω).',
    'Gaussian Clifford+T uses S, K = ω⁻¹H, X, CX and CCX. The completeness claim applies to the specified fragments only.'
  ],
  rigv: [
    'For V = HSH, nested controls give computational universality. The order-four presentation is incomplete for these matrices. The paper leaves open which additional relations suffice.',
    'Take V = H diag(1,i) H, so V² = X and V⁴ = I. The universality claim concerns computation. Exact synthesis of every unitary is outside its scope.'
  ],
  rigperm: [
    'The eight control laws and X² = I give a complete presentation of permutations of n-bit strings for every n.',
    'A positive control tests for 1 and a negative control for 0. Either may enclose any circuit, including nested controls.'
  ],
  rigmodal: [
    'Three one-wire equations and one independent two-wire equation extend the eight control laws to a complete presentation of GL(2ⁿ, 𝔽₂).',
    'The gates are X, J = [[1,1],[1,0]] and binary controls. Two circuits are equal if their invertible matrices agree over the field of two elements.'
  ],
  mixedtoffoli: [
    'Five transformations give a unique canonical form for each bit permutation once a Hamiltonian path on the Boolean cube is fixed.',
    'G(P,N,t) flips bit t if all bits in P are 1 and all bits in N are 0. The sets are disjoint and exclude t.',
    'Proposition 2 gives uniqueness for the chosen path. The number of controls and the length of Rule 5 are unbounded.'
  ],
  realch: [
    'The gate relations are complete for exact equality of real Clifford circuits with controlled Hadamard at every width. Figure 4 includes an indexed relation for each n ≥ 5.',
    'The gates are H, Z, CZ and CH, with structural swaps and no ancillas. CH is a two-wire gate. An open control tests 0.',
    'In Figure 4 (19) the bottom wire is part of the n-wire circuit. The other n − 1 wires control the sign.'
  ],
  eqcdcontrol: [
    'The control rules are sound. Opposite control values can make overlapping operations commute even when their targets do not. Completeness remains open in the paper.',
    'Write U = exp(iπ Hᵤ) with the eigenvalues of Hᵤ in [0,2). The vertical link U ⋈ V means exp(iπ Hᵤ ⊗ Hᵥ). A power a on a link scales the original generator to aHᵤ.',
    'C₀ and C₁ test |0⟩ and |1⟩. The phase symbols also admit the flip and flop variants in §3. Unitary equations compare exact matrices. Measurement rules specify the observed outputs.'
  ],
  quantumcase: [
    'Every regular circuit reduces to a sequence of flat quantum conditionals. Uniqueness and equational completeness do not follow from this reduction.',
    'Qq(A,B) selects A on |0⟩ and B on |1⟩. The guard register must be disjoint from every branch variable. For regular circuits, each guard basis change to and from the standard basis uses only basic gates or skip.',
    'A flat conditional tests the standard basis and each branch contains only basic gates or skip. Compare unitary actions after adding idle wires for absent variables. The construction may introduce a fresh idle guard.'
  ],
  pureqml: [
    'Two pure QML terms with the same type and context are provably equal whenever they denote the same isometry.',
    'Q(t,u,v) means if° t then u else v. The direct typing rules require orthogonal alternatives for if° and superposition, with |λ|² + |κ|² = 1 for λt + κu. Figure 5 also permits substitution of a provably equal term.',
    'All equations require matching types and contexts. Formal sums and the zero vector need not denote executable isometries. Measurement is excluded. Decidability assumes decidable scalar equality.'
  ],
  pbscontrol: [
    'Ten independent equation families are complete for coherent routing with feedback. Every permutation of the 2n path–polarisation pairs with a q × q matrix for each pair has a diagram.',
    'Use the traced-PROP wiring laws. Each of the n paths carries a polarisation and a q-dimensional data register, q ≥ 1. Data boxes may be arbitrary complex matrices.',
    'Compare the output path, polarisation and data matrix for each input path and polarisation, including routes with zero data matrix.'
  ],
  colouredpbs: [
    'The seventeen equation families are complete over the coloured traced-PROP laws. Each diagram has a normal form determined by its behaviour.',
    'Paths carry vertical, horizontal or both polarisations. Gates carry labels from a monoid M. For each admissible input, compare output position, polarisation and accumulated label.',
    'For a nontrivial monoid M, the seventeen families are independent. Independence concerns whole families of equations.'
  ],
  channelcontrol: [
    'Each test is necessary and sufficient. Without splitters (C₀), compare S₁. Without polarisation flips (C₁), compare S₁ and T₁. In unrestricted routing (C₂), compare T₁, S₂ and T₂. Equality of S₂ implies equality of S₁.',
    'Two purified channels are equivalent when substitution gives the same channel in every allowed context with one hole, one external input path and one external output path.',
    'Start the environment in |ε⟩. At level one apply U once. At level two apply U to the second of two data registers and the environment, swap the data registers, then apply U again to the second register and the same environment without resetting it.',
    'S₁ and S₂ are the channels obtained by tracing out the environment. T₁ and T₂ are the transformation matrices obtained by contracting the final environment with ⟨ε|.'
  ],
  cvgaussian: [
    'Graphical symplectic algebra with a vacuum (GSA⁺) is complete for positive complex affine Lagrangian relations, including ideal infinite squeezing.',
    'Gaussian unitaries act by affine symplectic maps. Overall nonzero scalar factors are invisible, so this equality does not determine transition amplitudes.',
    'Use K = ℝ for the inherited symplectic rules. The vacuum satisfies z = ix. Ideal quadrature eigenstates are formal objects outside the normalisable Hilbert-space states.'
  ],
  cvzxgaussian: [
    'Theorem 4.6 derives equalities of Gaussian ZX diagrams on any finite number of modes up to nonzero global scalar in the paper’s nonstandard Hilbert-space model.',
    'Position and momentum spiders carry real linear and quadratic phases. The Fock generator δ₀ prepares the vacuum. Arbitrary Fock labels lie outside this fragment.'
  ],
  cvonemode: [
    'One-mode Gaussian chains have a unique normal form with displacements at the boundary and at most four quadratic spiders.',
    'Use finite chains of directed, one-input, one-output spiders with real phase polynomials of degree at most two. Compare unitary gates up to global phase. The claim excludes general diagrams with improper states or unbounded operations.',
    'After removing displacements, write the real symplectic matrix as [[u,v],[w,t]]. For v ≠ 0 use Z((t−1)/(2v)) X(v/2) Z((u−1)/(2v)). For v = 0 and w ≠ 0 use X((u−1)/(2w)) Z(w/2) X((t−1)/(2w)). For v = w = 0 use Sq(u). Omit zero shears and Sq(1). Products act rightmost first.'
  ],
  cvlagrangian: [
    'Graphical symplectic algebra is complete for affine Lagrangian relations, including the empty relation. For linear relations use spider labels (0,b) and omit the scalar law for the empty relation.',
    'Each continuous-variable mode has two conjugate coordinates over ℝ. The general theorem works over a field K. A normalisable vacuum requires an extension.'
  ],
  cvdiscard: [
    'Adjoining discard to graphical symplectic algebra gives a complete theory of affine coisotropic relations over a field K. For linear relations use spider labels (0,b) and omit the scalar law for the empty relation.',
    'The continuous-variable interpretation uses real phase spaces and discards one mode at a time. Equality compares relations on these spaces.'
  ],
  cvclassical: [
    'Graphical Gaussian algebra is complete for classical Gaussian relations. The quantum Gaussian theory embeds into it by doubling the wires.',
    'The calculus adds a standard Gaussian source to real affine relations and allows uninformative priors. Each wire is one classical coordinate.'
  ],
  cvfockapplications: [
    'For undisplaced squeezed vacua with real squeezing parameters rᵢ, a lossless interferometer U and number-resolving detectors, odd total photon counts have zero amplitude.',
    'For even total count, repeat row i and column i of U diag(tanh rᵢ) Uᵀ exactly nᵢ times to obtain A. The amplitude in this squeezing convention is haf(A) / √(∏ᵢ nᵢ! cosh rᵢ), with haf(∅) = 1.',
    'This application retains scalar factors. Photon counting can leave the Gaussian fragment of Theorem 4.6.'
  ],
  cvfinitephoton: [
    'The fifteen rules of Figure 5 are complete for open and closed linear optical circuits with finite-support sources and detectors. The result retains exact scalar factors.',
    'Use passive beam splitters, phase shifters and swaps. Each source or detector acts on one or more modes and is a finite sum of number kets or bras. Open modes have no fixed cutoff.',
    'The drawings show small instances. Apply each local law to the indicated modes, leaving all spectator modes unchanged. Sources and effects may be entangled across these modes.',
    'Finite mean photon number alone is insufficient. The independence theorem for passive optics concerns a different rule set.'
  ],
  cvpassiveminimal: [
    'Heurtel derives the earlier passive optics equations of Clément et al. (2022) from five independent rules with structural swaps. They derive every exact equality of passive single-photon unitaries on any finite number of modes.',
    'The gates are phase shifters and beam splitters with real angles. Swaps are structural. Parallel wiring acts by direct sum on the single-photon space.',
    'Removing any rule loses completeness. Other presentations could have different sizes.'
  ],
  cvvacuum: [
    'Eighteen rules are complete for single-photon maps with polarisation and vacuum ports. The expressible maps are exactly the contractions U†U ≤ I.',
    'Each port has two polarisations, so n inputs and m outputs give a map from 2n to 2m dimensions. Parallel wiring (⊗) acts by direct sum. A vacuum detector selects the no-photon event.'
  ],
  cvpprs: [
    'Every rewrite sequence in PPRS terminates. Two circuits have the same mode matrix exactly when they reach the same triangular normal form.',
    'These passive networks use phase shifters and adjacent beam splitters on ordered paths with fixed polarisation. Swaps are not structural. Follow the arrows from left to right with the angle restrictions of Figure 5. The reverse directions need not terminate.'
  ],
  cvqpath: [
    'Closed QPath experiments with the same complex amplitude reduce to a common scalar form. The amplitude is a permanent with occupation normalisation.',
    'For input occupations n and output occupations m, unequal totals give zero. Otherwise repeat input column i of the mode matrix nᵢ times and output row j mⱼ times to obtain A. The amplitude is per(A) / √((∏ᵢ nᵢ!)(∏ⱼ mⱼ!)).',
    'Photon-number preparations and detections close every port. Equal probabilities alone need not give equal amplitudes. The paper leaves open-circuit completeness unresolved.'
  ],
  cvpaths: [
    'The Path rules derive every equality of complex mode matrices. A normal form sums the weights of all paths between each input and output.',
    'Splitting, merging and complex weights describe single-particle transfer matrices. Parallel composition is direct sum. Photon sources and detectors require QPath.'
  ],
  cvzwlifting: [
    'On finite-support inputs, two ZW∞ diagrams agree iff for each n their truncations projected to total input photon number < n are provably equal in ZXW for every sufficiently large d. The threshold may depend on n.',
    'Inputs are finite linear combinations of number states. Pₙ keeps total photon number below n. The threshold for d may depend on n, so one cutoff cannot certify the identity.',
    'The first three rows are examples. Rows 4–20 show the partial ZW∞ axioms of §3.2, proved sound in Theorem 4.5.'
  ]
};

// Short source labels such as “C” are hard to scan without a description.
const qcNames = {
  'S₂π':'Scalar period','S₊':'Scalar addition','H²':'Hadamard cancellation','P₀':'Zero phase',
  C:'Phase on the control',B:'CNOT and swap',CZ:'Controlled Z','Eᴴ':'Hadamard decomposition',
  E:'Euler decomposition','P₊':'Phase addition','E′':'Two-parameter Euler decomposition',
  Euler:'Euler decomposition',I:'Controlled 2π phase'
};
const ruleNames = {
  qcoriginal:['Hadamard cancellation','Scalar period','Scalar addition','Zero phase','CNOT cancellation','Bit flip and CNOT','Three-wire CNOT identity','Swap decomposition','Phase on the control','Shared control','Phase addition','Phase inversion','Controlled Z','Commuting rotations','Reversing two rotations','Hadamard decomposition','Euler decomposition','Nine-angle decomposition'],
  qcsimplified:['Scalar period','Scalar addition','Hadamard cancellation','Zero phase','Swap decomposition','Three-wire CNOT identity','Phase on the control','Controlled Z','Hadamard decomposition','Euler decomposition','Eight-angle decomposition'],
  isometries:['Phase on a fresh qubit','Fresh qubit as control'],
  ancillak:['Clean release','Two-wire decomposition','Three-wire CNOT identity'],
  ancillabounded:['Clean release','Phase on a fresh qubit','Fresh qubit as control','Three-wire CNOT identity'],
  channelk:['Discard after Hadamard','Discard after a phase','Discard a fresh qubit','Discard after CNOT'],
  channelbounded:['Discard a fresh qubit','Phase on a fresh qubit','Fresh qubit as control','Discard after Hadamard','Discard after a phase','Discard after CNOT','Three-wire CNOT identity'],
  controlledonewire:['Controlled Euler decomposition','Controlled 2π phase'],
  thesisextensions:['Phase on a fresh qubit','Fresh qubit as control','Clean release','Discard a fresh qubit','Discard after CNOT'],
  measuredterms:['Exchange measurement outcomes','Branch-dependent unitaries','Discard after a unitary','Measure a fresh qubit','Control on a fresh qubit']
};
function ruleHeading(t,r,i){
  const name=['exactqc','alternativeqc','projectiveqc'].includes(t.id)?qcNames[r[0]]:ruleNames[t.id]?.[i];
  return name?[r[0],name]:[String(i+1),r[0]];
}

// A family can have several complete presentations. Qualify the individual
// result without renaming the family, its map node or its proof record.
const presentationTitles={
  qubit:'Qubit Clifford — Eight independent rules',
  real:'Real Clifford — Ten independent rules',
  qutrit:'Qutrit Clifford — Ten rules with SUM',
  ct:'Clifford+T — Eleven rules for up to two qubits',
  cs:'Clifford+CS — Fourteen rules for up to three qubits',
  cnot:'CNOT-dihedral — Eleven independent rules'
};
function presentationCitation(s){
  const [page,theorem]=theoremOf(s);
  // Blake proves completeness and independence separately.
  const source=refLink(s.paper,page,theorem+' ↗');
  if(s.paper!=='blake')return source;
  const independencePage=['qubit','real','qutrit'].includes(s.id)?15:16;
  return source+' · '+refLink(s.paper,independencePage,'Theorem 37 ↗');
}
function resultIntro(title,key,sourceLink,claim,definitions,id,showProof=true){
  const p=PAPERS[key];
  return '<h1>'+esc(presentationTitles[id]||title)+'</h1><div class="result-source"><a href="#papers/'+key+'">'+esc(p.authors)+' ('+citationYear(p)+')</a>'+ (sourceLink?' <span aria-hidden="true">·</span> '+sourceLink:'')+'</div>'+
    resultText(claim,definitions,id,showProof)+sourceDisclosure(id);
}
// Search and comparison views use plain text. Link only the credited
// phrases in the full result, with the same targets on all three routes.
const claimSources={
  afflinear:{'affine presentation':'#presentation/affcore'},
  affquadratic:{'linear presentation':'#presentation/afflinear'},
  affcubic:{'quadratic presentation':'#presentation/affquadratic'},
  qubit:{'Peter Selinger (2015)':'#presentation/selinger','Makary (2026b)':'#set/makqubit'},
  real:{'Makary, Ross and Selinger (2021)':'#presentation/stabilizer','Makary (2026b)':'#set/makreal'},
  qutrit:{'CZ rules of Li et al. (2025)':'#set/li'},
  ct:{'Bian and Selinger’s two-qubit presentation (2023a)':'#presentation/bst'},
  cs:{'Bian and Selinger’s three-qubit presentation (2023b)':'#presentation/bscs'},
  cnot:{'Amy, Chen and Ross (2018)':'#presentation/acr','Makary (2026a)':'#presentation/dyadicx'},
  li:{'Selinger’s qubit normal form':'#presentation/selinger'},
  prime:{'Li et al. (2025)':'#set/li'},
  makqubit:{'Blake’s eight rules':'#set/qubit'},
  makreal:{'Blake’s ten rules':'#set/real'},
  exactqc:{'eighteen rules (2023)':'#theory/qcoriginal','eleven rules (CSL 2024)':'#theory/qcsimplified'},
  alternativeqc:{'QC':'#theory/exactqc'},
  qcsimplified:{'original QC presentation (2023)':'#theory/qcoriginal'},
  ancillabounded:{'clean-ancilla extension of Clément et al. (CSL 2024)':'#theory/ancillak'},
  channelbounded:{'discard construction of Clément et al. (CSL 2024)':'#theory/channelk'},
  cvpassiveminimal:{'earlier passive optics equations of Clément et al. (2022)':'#theory/cvpprs'},
  dyadic:{'CNOT+T case of Amy, Chen and Ross (2018)':'#papers/acr'},
  dyadicx:{'CNOT-dihedral presentation of Amy, Chen and Ross (2018)':'#presentation/acr','Blake’s eleven rules':'#set/cnot'}
};
function claimHTML(id,claim){
  let html=esc(claim);
  for(const [label,href] of Object.entries(claimSources[id]||{})){
    html=html.replace(esc(label),'<a href="'+esc(href)+'">'+esc(label)+'</a>');
  }
  return html;
}
// These clauses also appear on the corresponding paper and search pages.
// A following lower bound, convention or open question has its own scope.
const completenessEnd={
  qubit:'at any width.',real:'with structural swaps.',cnot:'at every width.',
  prime:'odd prime dimension.',li:'at every width.',ct:'one or two qubits.',
  cs:'through three qubits.',qutrit:'complete at every width.',rev:'without ancillas.',
  makqubit:'at all widths.',makreal:'at all widths.',orderedQ:'ω₈ = exp(iπ/4).',orderedR:'overall sign.',
  bst:'exact two-qubit Clifford+T.',bscs:'interchange of disjoint gates.',
  selinger:'at every width.',stabilizer:'at every width.',realch:'at every width.',
  cnotcat:'at all input and output widths.',tofcat:'finite bit registers.',
  integral:'O₈(ℤ[1/2]).',integralBase:'presents W(E₈).',controlledonewire:'for any n ≥ 0.',
  dyadic:'at arbitrary width.',dyadicx:'at arbitrary width.',
  exactqc:'including zero wires.',projectiveqc:'up to global phase.',qcoriginal:'finite qubit unitaries.',
  qcsimplified:'at every width.',ancillak:'exact equality of isometries.',channelk:'equality of quantum channels.',
  hqc:'controls on compound circuits.',rigcontrol:'1 ⊕ 1.',pbscontrol:'routing with feedback.',
  colouredpbs:'coloured traced-PROP laws.',linearzx:'every real assignment.',
  'cvheurtel-cvvacuum':'with vacuum boundaries.',cvfinitephoton:'sources and detectors.',
  cvvacuum:'polarisation and vacuum ports.',cvqpath:'a common scalar form.',
  cvlagrangian:'including the empty relation.',cvdiscard:'over a field K.'
};
function verifiedClaim(id,claim,showProof=true){
  const html=claimHTML(id,claim);
  const mark=showProof&&proofStatus.forEntry(id,true);
  if(!mark)return html;
  const text=proofStatus.after(html,mark,completenessEnd[id]);
  const independence={qubit:'are independent.',real:'are independent.',cnot:'are independent.',
    ct:'on one qubit.',cs:'through two qubits.',qutrit:'through two qutrits.',projectiveqc:'in this system.'};
  if(independence[id])return proofStatus.after(text,proofStatus.mark(id,'minimal',0,true),independence[id]);
  // The formal completeness proof does not certify the minimum size.
  if(['makqubit','makreal','orderedQ','orderedR','dyadic','dyadicx'].includes(id)){
    return proofStatus.after(text,proofStatus.mark(proofStatus.edition(id),'minimum',0,true),
      id==='dyadicx'?'k + 8 equations.':'');
  }
  return text;
}
function resultText(claim,definitions,id,fullResult=true){
  return '<p class="result-claim">'+verifiedClaim(id,claim,fullResult)+'</p>'+
    (fullResult && typeof normalForms!=='undefined' ? normalForms.proofLink(id) : '')+
    (definitions.length?'<div class="result-defs">'+definitions.filter(Boolean).map(d=>'<p>'+inlineNotation(d)+'</p>').join('')+'</div>':'');
}
// Keep a bookmarked equation visible in its original table.
function ruleRow(id,label,name,href,body,source='',selected=false){
  return {id,label,name,href,body,source,selected};
}
function renderRuleRow({id,label,name,href,body,source,selected},shared){
  // Keep the row's .refs container for the SVG download added by enableArtwork.
  return '<tr class="scheme" id="'+id+'"'+(selected?' data-selected="true"':'')+'>'+
    '<th scope="row"><a class="law-anchor" href="'+esc(href)+'"><span class="law-label">'+esc(label)+'</span> '+esc(name)+'</a>'+
    '<div class="refs">'+(shared?'':source)+'</div></th><td class="law-content">'+body+'</td></tr>';
}
function resultRules(heading,rows,extra='',prefix='',groups){
  const title=prefix+'laws-title',tag=prefix?'h3':'h2';
  // Different equations can share a PDF page. Match the entire link, including its label.
  const shared=rows.length>1 && rows.every(r=>r.source===rows[0].source) ? rows[0].source : '';
  const count=rows.length+(shared?' · '+shared:'');
  const render=items=>items.map(r=>renderRuleRow(r,shared)).join('');
  const subtag=prefix?'h4':'h3';
  let offset=0;
  const body=groups?.length>1?groups.map(({title,rules})=>{
    const items=rows.slice(offset,offset+rules.length);
    offset+=rules.length;
    // Match the source block itself, never a layer name or an equation number.
    const parent=affineArt.find(layer=>layer.ruleGroups[0].rules===rules);
    const name=parent && (prefix || rules!==groups[0].rules)
      ? '<a href="#presentation/'+parent.id+'">'+esc(title)+'</a>' : esc(title);
    return '<tbody><tr class="law-group"><th scope="rowgroup" colspan="2"><'+subtag+'>'+name+
      '</'+subtag+'></th></tr>'+render(items)+'</tbody>';
  }).join(''):'<tbody>'+render(rows)+'</tbody>';
  return '<section class="law-list"><'+tag+' id="'+title+'">'+esc(heading)+' <span>'+count+'</span></'+tag+'>'+extra+
    '<table class="law-table" aria-labelledby="'+title+'"><thead><tr><th scope="col">Rule</th>'+
    '<th scope="col">Equation</th></tr></thead>'+body+'</table></section>';
}
function bindResultRules(id){
  if(!id)return;
  const block=$('#'+id);
  block.querySelector('.law-anchor').focus({preventScroll:true});
  block.scrollIntoView({block:'start'});
  return true;
}

// A single, self-contained result per discrete presentation. Keep the scope of
// an extension distinct from that of the extra equations illustrated here.
const editionNotes = {
  tofhad:['Theorem 6.3','On three qubits, 66 relations for paired Hadamards (including r_K) and seven single-Hadamard relations give exact completeness.','Open controls test 0. K = H ⊗ H. CCZ negates |111⟩.'],
  bst:['Theorem 2.1','Twenty relations, including two structural laws, present exact two-qubit Clifford+T. The one-qubit laws apply to either wire.','ω₈ = exp(iπ/4), S = T² and T = diag(1, ω₈). Open controls select 0. X and controlled H abbreviate circuits in these gates.'],
  bscs:['Theorem 3.1','The seventeen families present three-qubit Clifford+CS with scalar commutation and interchange of disjoint gates. C2–C4 apply on each wire, C5–C11 on adjacent pairs and C12–C17 on all three wires.','K = exp(−iπ/4)H. CS applies S when the control is 1. The scalar i is explicit. X and CX are derived gates.'],
  acr:['Propositions 5.5 and 6.4','Thirteen equations suffice for CNOT-dihedral circuits of any width with structural wire permutations.','T = diag(1, ω₈), where ω₈ = exp(iπ/4). Connected squares apply T to the parity of the marked wires. A superscript acts on the entire parity gate.'],
  selinger:['Proposition 7.1','The relations present the Clifford groupoid at every width. Gates act on consecutive wires, with the structural laws of a spatial monoidal category.','ω₈ = exp(iπ/4). Joined dots denote CZ.'],
  stabilizer:['Proposition 5.7','The reduced relations bring real stabilizer circuits to normal form at every width. Two-qubit gates act on adjacent wires.','Joined dots denote CZ. The scalar sign in R1 and R4 matters. Gates on disjoint wires commute.'],
  affcore:['Theorem 1','Eight rules are complete for reversible affine maps at every width and every prime dimension d.','Arithmetic is in 𝔽_d. X adds 1, CX adds the control value and M(x) multiplies by a nonzero x. Wire permutations are structural.'],
  afflinear:['Theorem 2','Five additional rules extend the affine presentation to linear phases for every prime d at all widths.','With ω = exp(2πi/d), Z gives phase ωᵘ to |u⟩. Equality includes global phase.'],
  affquadratic:['Theorem 2','Seven additional rules extend the linear presentation to phases of degree at most two for every odd prime d at all widths.','With ω = exp(2πi/d), S gives |u⟩ the phase ω raised to u(u − 1)/2. Equality includes global phase.'],
  affcubic:['Theorem 2','Twelve additional rules extend the quadratic presentation to phases of degree at most three for primes d > 3 at all widths.','With ω = exp(2πi/d), T gives |u⟩ the phase ω raised to u(u − 1)(u − 2)/6. Equality includes global phase.'],
  cnotcat:['Theorem C.27','Nine laws present partial affine isomorphisms over the two-element field. Equal partial maps have a derivation at all input and output widths. Two laws each contain a pair of equations.','|1⟩ supplies a bit and ⟨1| consumes a bit only if it is 1. A failed test excludes that input from the domain, which may be empty. Width may change.'],
  tofcat:['Theorem 10.6','Seventeen laws present partial bijections between finite bit registers. Two laws each contain a pair of equations.','|1⟩ prepares a bit and ⟨1| tests and consumes it. Setting one control of CCX to 1 gives CX. Setting both gives X, which changes a 1 preparation or test into a 0 preparation or test. A failed test excludes the input from the domain.'],
  dyadic:['Theorem 1.1','For CX and Rₖ, Makary extends the CNOT+T case of Amy, Chen and Ross (2018) to every k ≥ 2. The rules are complete at arbitrary width. The minimum is k + 4 equations.','Rₖ = diag(1, ζ) with ζ = exp(2πi/2ᵏ). Equality is exact. Wire permutations are structural and ancillas are excluded.'],
  dyadicx:['Theorem 1.1','Makary generalises the CNOT-dihedral presentation of Amy, Chen and Ross (2018) to every k ≥ 2. With X and the scalar ζ, the rules are complete at arbitrary width. The minimum is k + 8 equations. At k = 3, Blake’s eleven rules attain it.','Rₖ = diag(1, ζ) with ζ = exp(2πi/2ᵏ). Equality is exact. Wire permutations are structural and ancillas are excluded.'],
  iwama:['Paper','The transformations connect equivalent circuits in the authors’ Boolean model.','In the companion DAC paper a gate flips its target when all selected controls are 1. The circuit maps y to y ⊕ f(x), restores x and returns each zero-initialised auxiliary bit to zero.'],
  lafont:['Theorem 6 · Figure 15','Six relations present invertible linear maps over 𝔽₂ at every width. Swap and crossed addition generate the same maps as SWAP and CX.','Theorems 5 and 7 also cover linear maps between different widths. Theorem 5 uses exchange, copy, deletion, addition and zero. Theorem 7 uses exchange, crossed addition, deletion and zero.'],
  comfort:['Theorem 5.10','The circuit category with H, CNOT, scalar √2, |1⟩ and ⟨1| is isomorphic as a dagger symmetric monoidal category to the angle-free ZX-calculus for real stabilizers.']
};
const discreteResults={
  qubit:'Peter Selinger (2015) proved completeness with adjacent CZ gates. With structural swaps, Blake’s eight rules derive every exact Clifford equality at any width. All eight are independent. Makary (2026b) proves that seven is the minimum under this convention.',
  prime:'Building on the qutrit result of Li et al. (2025), Bian, Li, Ross et al. give sixteen rules for exact Clifford equality at every width in each odd prime dimension. No rule acts on more than three wires.',
  ct:'Starting from Bian and Selinger’s two-qubit presentation (2023a), Blake gives eleven rules with CX and structural swaps. They are complete on one or two qubits. Blake proves independence on one qubit. It remains open for the full two-qubit list.',
  qutrit:'Blake adapts the CZ rules of Li et al. (2025) to SUM, structural swaps and a scalar of order twelve. The ten rules, with the corrected Euler phase, are complete at every width. Independence holds through two qutrits.',
  real:'Building on Makary, Ross and Selinger (2021), Blake gives ten rules for exact real Clifford equality at every width with structural swaps. All ten are independent. Makary (2026b) proves that seven is the minimum under this convention.',
  rev:'Seven rules derive every equality between X, CX and CCX circuits on one to four wires without ancillas. On four wires the generated permutations are exactly the even ones. The paper leaves independence of the seven rules open, as well as completeness beyond four wires.',
  cs:'Blake adapts Bian and Selinger’s three-qubit presentation (2023b) to H and an explicit scalar ω₈. The fourteen rules are complete through three qubits. Independence holds through two qubits.',
  cnot:'Building on Amy, Chen and Ross (2018), Blake gives eleven rules for exact CNOT-dihedral equality at every width. All eleven are independent. Makary (2026a) proves that eleven is the minimum for this gate set at k = 3.',
  li:'Li et al. extend Selinger’s qubit normal form to qutrits. Their eighteen rules derive every exact Clifford equality at every width. The derived swap carries a minus sign.',
  makqubit:'With structural swaps, Blake’s eight rules are independent. Makary’s seven rules with CZ are complete for exact equality at all widths. Seven is the minimum.',
  makreal:'With structural swaps, Blake’s ten rules are independent. Makary’s seven rules with CZ are complete for exact real Clifford equality at all widths. Seven is the minimum.'
};
