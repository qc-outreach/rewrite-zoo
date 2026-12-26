'use strict';

// Page numbers and theorem labels follow the linked arXiv PDFs, even where
// the proceedings or journal version uses a different numbering scheme.
Object.assign(PAPERS, {
  cvgauss: {
    title: 'Complete equational theories for classical and quantum Gaussian relations',
    authors: 'Robert I. Booth, Titouan Carette and Cole Comfort', short: 'Booth, Carette & Comfort',
    year: 2024, id: '2403.10479', venue: 'ACT 2024 extended abstract · full preprint', topic: 'Continuous variables',
    note: 'Two presentations extend real affine and symplectic diagrams with a vacuum. The quantum theory includes active squeezing and ideal quadrature eigenstates.',
    scope: 'Theorems 26 and 38 concern different relational models. Proposition 36 embeds Gaussian quantum mechanics. Section 5.6 embeds passive optics with two polarisation modes per wire.'
  },
  cvgsa: {
    title: 'Graphical Symplectic Algebra',
    authors: 'Robert I. Booth, Titouan Carette and Cole Comfort', short: 'Booth, Carette & Comfort',
    year: 2026, id: '2401.07914', venue: 'FSCD 2026 · full preprint from 2024', topic: 'Continuous variables',
    note: 'A diagrammatic presentation of affine Lagrangian relations over a field. The real case underlies the Gaussian extension.',
    scope: 'Theorem 45 and Corollary 46 treat affine and linear relations. Theorem 53 and Corollary 54 add discarding. Appendix A collects the axiom tables.'
  },
  cvfock: {
    title: 'The Focked-up ZX Calculus: Picturing Continuous-Variable Quantum Computation',
    authors: 'Razin A. Shaikh, Lia Yeh and Stefano Gogioso', short: 'Shaikh, Yeh & Gogioso',
    year: 2024, id: '2406.02905', venue: 'Preprint', topic: 'Continuous variables',
    note: 'One diagram language connects position, momentum and photon number. The authors transfer Gaussian completeness from graphical symplectic algebra.',
    scope: 'Theorem 4.6 uses the scalar convention in Eq. (74). The GKP and Gaussian boson sampling applications in §§5–6 use additional structure.'
  },
  cvnaga: {
    title: 'ZX Graphical Calculus for Continuous-Variable Quantum Processes',
    authors: 'Hironari Nagayoshi, Warit Asavanant, Ryuhoh Ide, Kosuke Fukui, Atsushi Sakaguchi, Jun-ichi Yoshikawa, Nicolas C. Menicucci and Akira Furusawa',
    short: 'Nagayoshi et al.', year: 2025, id: '2405.07246', venue: 'Physical Review Research 7, 033141', topic: 'Continuous variables',
    note: 'A directed CV ZX calculus gives a normal form for one-mode Gaussian chains. The authors also analyse displacement, measurement and non-Gaussian operations.',
    scope: 'See Theorem 2, Table III and the discussion on pp. 16–17 of the preprint. The limitations of the general rewrite rules are discussed on pp. 23–25.'
  },
  cvlov: {
    title: 'LOv-Calculus: A Graphical Language for Linear Optical Quantum Circuits',
    authors: 'Alexandre Clément, Nicolas Heurtel, Shane Mansfield, Simon Perdrix and Benoît Valiron',
    short: 'Clément et al.', year: 2022, id: '2204.11787', venue: 'MFCS 2022', topic: 'Continuous variables',
    note: 'A normalisation procedure for passive interferometers leads to completeness with polarisation, vacuum preparation and postselection.',
    scope: 'Figure 4 gives 18 equations. Theorem 16 concerns single-photon maps. Theorems 19, 20, 23 and 25 concern the polarisation-preserving subsystem.'
  },
  cvlofi: {
    title: 'A Complete Graphical Language for Linear Optical Circuits with Finite-Photon-Number Sources and Detectors',
    authors: 'Nicolas Heurtel', short: 'Heurtel', year: 2025, id: '2402.17693', venue: 'CSL 2025', topic: 'Continuous variables',
    note: 'Five independent equation schemes suffice for passive interferometers with structural swaps. A larger theory admits ancillary states and effects of finite photon support.',
    scope: 'Theorems 7 and 8 concern Figure 3. Proposition 30 and Theorem 31 concern Figure 5 and the many-photon interpretation.'
  },
  cvheurtel: {
    title: 'Pour une description complète, formelle et calculatoire des circuits d’optique linéaire quantique',
    authors: 'Nicolas Heurtel', short: 'Heurtel', year: 2025, url: 'https://inspirehep.net/files/32212120a130c9a8b7aab821e5da4933',
    pdf: 'https://inspirehep.net/files/32212120a130c9a8b7aab821e5da4933',
    venue: 'PhD thesis · Université Paris-Saclay', topic: 'Continuous variables',
    note: 'Chapter III compares the three optical calculi, including compact forms for polarisation optics. Chapter IV.1 explains how optical completeness helps prove qubit circuit completeness.',
    scope: 'Theorems III.8–9, III.56 and III.82 revisit LOₚₚ, LOᵥ and LO𝒻ᵢ respectively. Theorem III.65 gives compact forms using coloured macros without an additional auxiliary mode. The thesis diagrams are in Chapter III, including the 19 LOᵥ laws of Figure III.5 on p. 136.'
  },
  cvpath: {
    title: 'Quantum Linear Optics via String Diagrams',
    authors: 'Giovanni de Felice and Bob Coecke', short: 'de Felice & Coecke',
    year: 2023, id: '2204.12985', venue: 'QPL 2022 · EPTCS 394', topic: 'Continuous variables',
    note: 'Path computes mode matrices. QPath adds photon preparations and effects to calculate bosonic amplitudes using weighted matchings.',
    scope: 'Proposition 2.4 treats all Path diagrams. Theorem 4.1 treats closed QPath diagrams. Figures 1 and 2 give the two rule sets.'
  },
  cvzw: {
    title: 'Light-Matter Interaction in the ZXW Calculus',
    authors: 'Giovanni de Felice, Razin A. Shaikh, Boldizsár Poór, Lia Yeh, Quanlong Wang and Bob Coecke',
    short: 'de Felice et al.', year: 2023, id: '2306.02114', venue: 'QPL 2023 · EPTCS 384', topic: 'Continuous variables',
    note: 'Infinite ZW represents linear and nonlinear optical processes on finite-support states. A lifting theorem characterises equality through a family of finite ZXW proofs.',
    scope: 'Theorem 4.2 gives the lifting criterion. Theorem 4.5 establishes soundness of the direct ZW∞ rules. Section 5 includes controlled diagrams and bosonic operators.'
  }
});

// Figures 3 and 5 use the same angle choices on the single-photon sector.
const opticalE2 = 'Match the two single-photon matrices. For canonical β choose β₀, β₁, β₃ ∈ [0,2π), β₂ ∈ [0,π/2] and β₁ = 0 at either endpoint. For canonical α choose α₀, α₂ ∈ [0,2π), α₁ ∈ [0,π/2), α₃ ∈ [0,π) and α₁ = 0 if α₀−α₂ ≡ 0 mod π.';
const opticalE3 = 'Subscripts mark adjacent modes. Choose real triples satisfying Rz(γ₃) Rx(γ₂) Rz(γ₁) = Rx(δ₃) Rz(δ₂) Rx(δ₁) in the real rotation basis of Appendix B.1.2. At a middle angle of 0 or π the outer angles need not be unique.';
const CV_THEORIES = [
  {
    id: 'cvgaussian', name: 'Gaussian relations and infinite squeezing', paper: 'cvgauss',
    theorem: 'Proposition 36, Definition 37 and Theorem 38', page: 14, status: 'complete',
    model: 'GSA⁺ extends real graphical symplectic algebra with a vacuum. It describes Gaussian unitaries, states and effects, including ideal quadrature eigenstates. Section 5.5 gives displaced shears, Fourier transforms and weighted CNOT gates.',
    semantics: 'Equality of positive complex affine Lagrangian relations. A Gaussian unitary acts by its affine symplectic map. Overall nonzero scalar factors are invisible.',
    result: 'The interpretation is an isomorphism. The proof on pp. 42–43 moves the vacuum generators into a common form and uses symplectic transformations to relate equivalent diagrams. Corollary 39 embeds the result in classical Gaussian relations on doubled wires.',
    limits: 'Infinite squeezing is an algebraic idealisation. The theorem does not assign a normalisable Hilbert vector to a position eigenstate or determine transition amplitudes. Sections 5.5–5.6 treat teleportation and the embedding of LOᵥ.',
    related: ['cvgsa', 'cvfock', 'cvnaga', 'cvlov'],
    rules: [
      ['Vacuum rotation', 'R(θ) |vac⟩', '|vac⟩', 'R(θ) is a single-mode phase-space rotation with −π < θ < π. It preserves the vacuum.', 'Definition 37 · rotation law', 14],
      ['Two-mode vacuum', 'B(ϑ) (|vac⟩ ⊗ |vac⟩)', '|vac⟩ ⊗ |vac⟩', 'B is the real two-mode rotation ℛ of the paper, with 0 ≤ ϑ < 2π. Both inputs must be vacuum.', 'Definition 37 · second diagram', 14],
      ['Vacuum effect', 'E(a,b) |vac⟩', '1', 'E is the white one-leg effect with real labels a,b in the third diagram. The right side is the empty diagram in relational semantics.', 'Definition 37 · third diagram', 14]
    ]
  },
  {
    id: 'cvzxgaussian', name: 'Multimode Gaussian ZX', paper: 'cvfock',
    theorem: 'Theorem 4.6 · Gaussian fragment ZXᴳ', page: 14, status: 'complete',
    model: 'Any finite number of modes. Position and momentum spiders carry the real linear and quadratic phases of §4.2. The Fock generator δ₀ prepares the vacuum.',
    semantics: 'The paper uses a nonstandard Hilbert-space model. Equation (74) identifies each nonzero global scalar with the empty diagram for the Gaussian proof.',
    result: 'Translate to graphical symplectic algebra using Lemma 4.1, apply its completeness, then derive each translated equation in ZXᴳ by Proposition 4.5. Figures 1 and 3 give the two sets of rules.',
    limits: 'Allowing arbitrary Fock labels or non-Gaussian phase functions leaves this theorem’s fragment. An exact scalar comparison requires more information than Eq. (74) preserves.',
    related: ['cvgauss', 'cvnaga', 'cvzw'],
    rules: [
      ['Scalar quotient', 'k', '1', 'Here k is a nonzero global scalar. The extra equation is local to the Gaussian completeness argument.', '§4.2 · Eq. (74)', 12],
      ['Position fusion', 'Z(a,b) Z(c,d)', 'Z(a+c,b+d)', 'For a,b,c,d real, the unary position spider Z(a,b) has phase exp(iπ(ax+bx²)). Multiplication adds the exponents.', 'Figure 1 · Fusion and §4.2', 6],
      ['Momentum fusion', 'X(a,b) X(c,d)', 'X(a+c,b+d)', 'For real labels use the unary momentum phase exp(−iπ(ap+bp²)). The same addition law applies.', '§4.2 · generators, Figure 1', 12],
      ['Rotation as three shears', 'exp(iθ n̂)', 'Q(tan(θ/2)) P(sin θ) Q(tan(θ/2))', 'Q(t) = exp(iπt x̂²), P(t) = exp(iπt p̂²) and n̂ counts photons. Use −π < θ < π and the scalar convention of §4.2.', 'Figure 1 · Euler', 6]
    ]
  },
  {
    id: 'cvonemode', name: 'One-mode Gaussian ZX chains', paper: 'cvnaga',
    theorem: 'Theorem 2 and its consequence on p. 17 · Table III', page: 16, status: 'complete',
    model: 'A finite sequence of one-input, one-output spiders with real phase polynomials of degree at most two. This calculus uses directed wires.',
    semantics: 'One-mode Gaussian gates up to global phase. The diagrams suppress scalar factors. Read the products here in matrix order, with the rightmost gate acting first.',
    result: 'Move displacements to the edge of the chain. At most four quadratic spiders remain in a unique Table III form. The authors combine this with Eq. (158) for ideal one-mode squeezed states and projections.',
    limits: 'The argument uses unary chains. The discussion on pp. 23–25 explains difficulties with improper states and multimode diagrams. The multimode theorem by Shaikh, Yeh and Gogioso uses a different calculus.',
    related: ['cvfock', 'cvgauss'],
    rules: [
      ['Quadratic interchange', 'X(a) Z(b) X(c)', 'Z(bc/k) X(k) Z(ab/k)', 'Each label t denotes tx² on a red X or green Z spider. Take a,b,c real and k = 4abc+a+c ≠ 0. The colour-reversed form has the same condition.', 'Eqs. (84)–(87)', 12],
      ['Displacement composition', 'D(α) D(β)', 'D(α+β)', 'Complex displacements α and β on one mode. Equality here suppresses the Weyl phase. A coherent control could make that phase observable.', '§IV B.1 · Eqs. (91)–(95)', 12],
      ['Squeeze composition', 'Sq(τ) Sq(κ)', 'Sq(τκ)', 'Both scale factors are nonzero real numbers. This convention parametrises a squeeze by its multiplicative factor.', 'Appendix B · Theorem 3', 29]
    ]
  },
  {
    id: 'cvlagrangian', name: 'Real symplectic diagrams', paper: 'cvgsa',
    theorem: 'Theorem 45 and Corollary 46', page: 22, status: 'complete',
    model: 'Graphical symplectic algebra over a field K. For CV systems take K = ℝ. White and grey spiders have pairs of field labels. The linear fragment fixes the affine part to zero.',
    semantics: 'Equality of affine Lagrangian relations between phase spaces, including the empty relation. Each real mode has two conjugate coordinates.',
    result: 'For nonempty relations, Propositions 43 and 44 give reduction and uniqueness in affine-with-phases form. Proposition 31 handles the empty case. The interpretation gives an isomorphism of dagger compact PROPs.',
    limits: 'Real relations describe ideal quadrature constraints and Gaussian transformations. Adding a normalisable vacuum requires the positive complex extension in Theorem 38 of the Gaussian paper.',
    related: ['cvgauss', 'cvfock'],
    rules: [
      ['Spider fusion', 'G(a,b) ∘ G(c,d)', 'G(a+c,b+d)', 'G denotes a unary grey spider. All four labels belong to K.', 'Appendix A.1 · Definition 55, Fusion', 38],
      ['Identity spider', 'G(0,0)', 'I', 'The unary grey spider with both labels zero is a bare wire.', 'Appendix A.1 · Definition 55, Id', 38]
    ]
  },
  {
    id: 'cvdiscard', name: 'Symplectic diagrams with discarding', paper: 'cvgsa',
    theorem: 'Theorem 53 and Corollary 54', page: 25, status: 'complete',
    model: 'Adjoin a discard operation on one mode to graphical symplectic algebra. Take the real field for the CV specialisation. The paper also treats the linear sublanguage.',
    semantics: 'Equality of affine coisotropic relations, or of linear coisotropic relations when the affine labels vanish.',
    result: 'The proof uses the isometry property in Lemma 51 to obtain the presentation with discarding. Corollary 54 lists the equations needed on generating isometries.',
    limits: 'This is a relational extension of real symplectic diagrams. A noisy Gaussian channel specified by a covariance matrix requires its own semantics.',
    related: ['cvgauss'],
    rules: [
      ['Discard an isometry', 'discardₘ ∘ V', 'discardₙ', 'For any isometry V from n modes to m modes, V†V = Iₙ. Discarding all m outputs removes V.', 'Definition 52 · isometries', 25]
    ]
  },
  {
    id: 'cvclassical', name: 'Classical Gaussian relations', paper: 'cvgauss',
    theorem: 'Definition 25 and Theorem 26', page: 12, status: 'context',
    model: 'Graphical Gaussian algebra adds a standard Gaussian source to real affine relations. It also permits completely uninformative priors.',
    semantics: 'Equality in GaussRel, the classical relation model identified with quasi-real complex affine Lagrangian relations.',
    result: 'Theorem 26 proves completeness for this classical calculus. Its proof on p. 34 moves Gaussian sources to a common input side. Corollary 39 relates the quantum theory to this one by doubling the wires.',
    limits: 'A wire here is a classical coordinate. A quantum mode maps to a pair of these coordinates with further constraints.',
    related: ['cvgsa', 'cvfock'],
    rules: [
      ['Isotropic Gaussian pair', 'R(θ) (N ⊗ N)', 'N ⊗ N', 'A real planar rotation with 0 ≤ θ < 2π preserves the joint law. For n independent samples apply the rotation to any coordinate pair.', 'Definition 25 · rotation', 12]
    ]
  },
  {
    id: 'cvfockapplications', name: 'Beyond Gaussian ZX', paper: 'cvfock',
    theorem: 'Theorems 6.6 and 6.12 · sampling amplitudes', page: 26, status: 'partial',
    model: 'The full calculus combines position, momentum and Fock spiders. Applications include Gottesman–Kitaev–Preskill (GKP) codes and squeezed inputs followed by passive optics and number-resolving detection.',
    semantics: 'The Fock basis resolves photon counts. For sampling, normalisation factors matter because the target is a complex transition amplitude.',
    result: 'Theorem 6.6 on p. 23 reduces Gaussian boson sampling circuits. Theorem 6.12 expresses amplitudes using a hafnian after repeating rows and columns according to the observed occupations.',
    limits: 'A photon-counting effect can be non-Gaussian even when the input is Gaussian. These reductions give explicit applications outside the completeness result of §4.',
    related: ['cvzw', 'cvlofi', 'cvpath'],
    rules: [
      ['Fock copy', 'F₁→₂(g) |n⟩', 'g(n) (|n⟩ ⊗ |n⟩)', 'n is a photon number and g is an admissible Fock label. Only a basis state is copied. Extend by linearity to superpositions.', 'Figure 1 · Copy', 6],
      ['Fock fusion', 'F(g) F(h)', 'F(gh)', 'Unary Fock spiders multiply their labels pointwise, so (gh)(n) = g(n)h(n).', 'Figure 1 · Fusion', 6],
      ['Odd-count event', '⟨n₁,…,nₛ| U |squeezed vacua⟩', '0', 'Consequence for the undisplaced, lossless circuit of Theorem 6.12. An odd total count gives an odd-order matrix with no perfect matching.', 'Theorem 6.12 · parity consequence', 26]
    ]
  },
  {
    id: 'cvfinitephoton', name: 'LOfi with finite photon sources and detectors', paper: 'cvlofi',
    theorem: 'Proposition 30 and Theorem 31 · Figure 5 on p. 12', page: 11, status: 'complete',
    model: 'LO_fi adds multimode source states and detector effects with finite photon-number support to passive beam splitters, phase shifters and swaps. Ancillary states can be entangled.',
    semantics: 'Exact equality of linear maps on bosonic Fock spaces, including scalar factors. Open input and output modes have no fixed photon cutoff.',
    result: 'Section 4 rewrites a circuit into a normal form with a triangular optical network. Linear independence of an associated family of maps establishes uniqueness. Theorem 31 applies to open circuits as well as closed experiments. The examples below cover all 15 schemes of Figure 5, with number-state instances of the absorption rules.',
    limits: 'Finite support is stronger than finite mean photon number. Generic coherent and squeezed-vacuum sources have infinite support. Minimality concerns Figure 3. In Figure 5, phase fusion becomes derivable using the vacuum pair rule (Remark 29).',
    related: ['cvlov', 'cvheurtel', 'cvpath', 'cvzw', 'cvfock'],
    rules: [
      ['Vacuum pair', '⟨0|0⟩', '1', 'A vacuum source followed by a vacuum detector on the same mode gives the unit scalar.', 'Figure 5 · s0-0d', 12],
      ['Combine sources', 'source(f) ⊗ source(g)', 'source(f ⊗ g)', 'Combine the two finite-support preparations in the given mode order. The dual rule combines detectors.', 'Figure 5 · ss', 12],
      ['Vacuum filtering', '(I ⊗ ⟨0|) (Σₖ |fₖ⟩ ⊗ |k⟩)', '|f₀⟩', 'The sum has finite support. The last detector eliminates every term with k ≠ 0.', 'Figure 5 · s-0d', 12],
      ['Absorb a phase', 'P(φ) |k⟩', 'exp(ikφ) |k⟩', 'For a number state k ≥ 0 and real φ. Extend by linearity inside a finite-support source. The detector rule acts on a bra.', 'Definition 26 and Figure 5 · s-p', 12],
      ['Absorb a splitter', 'B(θ) |1,0⟩', 'cos θ |1,0⟩ + i sin θ |0,1⟩', 'One-photon instance. For any finite-support source |f⟩, replace it by B(θ)|f⟩ on the chosen pair of modes using the number-preserving expansion on p. 11.', 'Definition 26 and Figure 5 · s-b', 12],
      ['Slide a two-mode map', '⟨ℓ₁,ℓ₂| (h |k₁,k₂⟩)', '(⟨ℓ₁,ℓ₂| h) |k₁,k₂⟩', 'Move a linear endomorphism h of two-mode pre-Fock space across two direct source-to-detector wires. The drawing closes both modes. Other source outputs and detector inputs may remain open. Both resulting labels must have finite support.', 'Proposition 30 and Figure 5 · h2', 12],
      ['Zero scalar', 'I ⊗ ⟨1|0⟩', '(|∅⟩⟨∅|) ⊗ ⟨1|0⟩', 'A vacuum input followed by a one-photon detector gives zero. The adjoining wire can then be cut using the zero effect and zero source. The label ∅ denotes the zero vector, distinct from the vacuum.', 'Figure 5 · zero and Definition 25', 12],
      ['Combine detectors', 'detector(g) ⊗ detector(h)', 'detector(g ⊗ h)', 'Combine two finite-support bras into one effect. The order of the input modes is preserved.', 'Figure 5 · dd', 12],
      ['Vacuum input to a detector', '(Σℓ ⟨gℓ| ⊗ ⟨ℓ|) (I ⊗ |0⟩)', '⟨g₀|', 'A vacuum prepared on the last input selects the ℓ = 0 term of the finite-support detector.', 'Figure 5 · s0-d', 12],
      ['Phase before detection', '⟨ℓ| P(φ)', 'exp(iℓφ) ⟨ℓ|', 'Take ℓ a nonnegative integer and φ real. The phase sign follows from ⟨ℓ|P(φ) = (P(−φ)|ℓ⟩)†. The rule extends linearly with spectator modes.', 'Figure 5 · p-d and Remark 27', 12],
      ['Splitter before detection', '⟨1,0| B(θ)', 'cos θ ⟨1,0| + i sin θ ⟨0,1|', 'One photon is detected in the first output and none in the second. For general finite-support effects, absorb the splitter by composing the bra with B(θ).', 'Figure 5 · b-d and Remark 27', 12],
      ['Number-state periodicity', 'P(2π)', 'I', 'On each occupation k the phase is exp(2πik) = 1. This holds simultaneously for all k ≥ 0.', 'Figure 5 · p2π', 12],
      ['Exchange two Fock modes', 'SWAP', 'B(π/2) → (P(−π/2) ⊗ P(−π/2))', 'Read arrows from left to right. The splitter exchanges occupations and contributes a factor i per photon. The two output phases cancel it.', 'Figure 5 · swap', 12],
      ['E2 on Fock space', 'B(α₁) → (P(α₀) ⊗ P(α₂)) → B(α₃)', '(I ⊗ P(β₁)) → B(β₂) → (P(β₀) ⊗ P(β₃))', 'Read left to right. '+opticalE2+' The same choice works on every photon-number sector.', 'Figure 5 · E2', 12],
      ['E3 on Fock space', 'B₁₂(γ₁) → B₂₃(γ₂) → B₁₂(γ₃)', 'B₂₃(δ₁) → B₁₂(δ₂) → B₂₃(δ₃)', 'Read left to right. '+opticalE3, 'Figure 5 · E3', 12]
    ]
  },
  {
    id: 'cvpassiveminimal', name: 'LOₚₚ minimal passive presentation', paper: 'cvlofi',
    theorem: 'Theorems 7 and 8 · Figure 3', page: 7, status: 'complete',
    model: 'LOPP with phase shifters P, beam splitters B and structural wire swaps. Angles are real. In the equations below, arrows show gates in circuit order from left to right.',
    semantics: 'Exact equality of single-photon unitaries on any finite number of spatial modes. Parallel optical components act by direct sum on this space. The symbol ⊗ below denotes parallel wiring.',
    result: 'All five schemes in Figure 3 are independent. Heurtel derives the previous complete system from them and separates the rules by alternative interpretations and invariants. Appendix B.3 treats the three-mode rule.',
    limits: 'Minimality means deleting any scheme destroys completeness. The theorem gives no lower bound across all possible presentations. Vacuum postselection, active squeezing and arbitrary ancillary preparations are outside this signature.',
    related: ['cvlov', 'cvheurtel', 'universal'],
    rules: [
      ['p2π · period', 'P(2π)', 'I', 'The phase shift contributes exp(i2π) = 1 on this mode.', 'Figure 3 · p2π', 7],
      ['p-p · phase fusion', 'P(φ₁) → P(φ₂)', 'P(φ₁+φ₂)', 'Real phases on the same spatial mode add.', 'Figure 3 · p-p', 7],
      ['swap · exchange', 'SWAP', 'B(π/2) → (P(−π/2) ⊗ P(−π/2))', 'At π/2 the splitter exchanges the modes with amplitude i. Both output phases remove that factor.', 'Figure 3 · swap', 7],
      ['E2 · two-mode change of parameters', 'B(α₁) → (P(α₀) ⊗ P(α₂)) → B(α₃)', '(I ⊗ P(β₁)) → B(β₂) → (P(β₀) ⊗ P(β₃))', opticalE2, 'Figure 3 · E2 and Appendix B.1.1', 7],
      ['E3 · three-mode change of parameters', 'B₁₂(γ₁) → B₂₃(γ₂) → B₁₂(γ₃)', 'B₂₃(δ₁) → B₁₂(δ₂) → B₂₃(δ₃)', opticalE3, 'Figure 3 · E3 and Appendix B.1.2', 7]
    ]
  },
  {
    id: 'cvvacuum', name: 'LOᵥ with vacuum and polarisation', paper: 'cvlov',
    theorem: 'Proposition 14 and Theorem 16 · Figure 4 on p. 7', page: 8, status: 'complete',
    model: 'LOv uses phase shifters P, wave plates W, beam splitters B, polarising beam splitters (PBS), vacuum sources and postselection. F exchanges horizontal and vertical polarisation. Number ports from the top. Read arrows left to right, composition ∘ right to left and ⊗ as parallel wiring.',
    semantics: 'Equality of single-photon maps with input dimension 2n and output dimension 2m for n input ports and m output ports. Theorem 12 characterises the expressible contractions by U†U ≤ I.',
    result: 'The 18 schemes of Figure 4 suffice. The proof separates polarisation into spatial paths, normalises the passive network, then compares circuits with vacuum boundary modes. Figure 8 shows the resulting form.',
    limits: 'A vacuum detector postselects the no-photon event. General counting effects require a richer language. The Gaussian embedding in §5.6 of Booth, Carette and Comfort uses two modes for each port.',
    related: ['cvlofi', 'cvheurtel', 'cvgauss'],
    rules: [
      ['Polarisation involution', 'PBS ∘ PBS', 'I₂', 'Apply the same polarising beam splitter twice to the same pair of ports. I₂ denotes two untouched ports.', 'Figure 4 · Eq. (5)', 7],
      ['Vacuum phase', 'P(φ) |vac⟩', '|vac⟩', 'For any real φ. The mirror equation with a detector is Eq. (12).', 'Figure 4 · Eq. (9)', 7],
      ['Vacuum wave plate', 'W(θ) |vac⟩', '|vac⟩', 'W is a wave plate of arbitrary real angle θ. Its detector version is Eq. (13).', 'Figure 4 · Eq. (10)', 7],
      ['Common phase', 'PBS ∘ (P(φ) ⊗ P(φ))', '(P(φ) ⊗ P(φ)) ∘ PBS', 'The same real phase must be present on both paths. Here ⊗ means parallel wiring.', 'Figure 4 · Eq. (16)', 7],
      ['Phase fusion', 'P(φ₁) → P(φ₂)', 'P(φ₁+φ₂)', 'Consecutive real phase shifts on one spatial port add. Each acts equally on both polarisations.', 'Figure 4 · Eq. (1)', 7],
      ['Zero phase', 'P(0)', 'I', 'A zero-angle phase shift leaves the port unchanged.', 'Figure 4 · Eq. (2)', 7],
      ['Zero mixing', 'B(0)', 'I₂', 'The two-port beam splitter has zero reflection amplitude at θ = 0.', 'Figure 4 · Eq. (3)', 7],
      ['Reverse the PBS routing', '(F ⊗ F) → PBS → (F ⊗ F)', 'PBS → SWAP', 'F is the exact polarisation flip of Example 6. The PBS exchanges the horizontal components and passes the vertical components. Flipping both input and output polarisations reverses these roles.', 'Figure 4 · Eq. (4)', 7],
      ['Three-port routing', 'PBS₁₂ → PBS₂₃ → PBS₁₂', 'SWAP₁₂ → PBS₂₃ → SWAP₁₂', 'Ports are numbered 1, 2, 3 from top to bottom. Both circuits exchange only the horizontal components of the two outer ports.', 'Figure 4 · Eq. (6)', 7],
      ['Routing a flip', 'PBS → (F ⊗ I) → PBS', '(F ⊗ I) → PBS → (F ⊗ I)', 'The flip acts on the upper port throughout. Both sides exchange the vertical component of port 1 with the horizontal component of port 2.', 'Figure 4 · Eq. (7)', 7],
      ['Vacuum closure', '⟨vac|vac⟩', 'empty diagram', 'A vacuum source directly connected to a vacuum detector leaves no open ports. The empty diagram is the identity on the zero-port object.', 'Figure 4 · Eq. (8)', 7],
      ['Two vacuum sources', 'PBS (|vac⟩ ⊗ |vac⟩)', '|vac⟩ ⊗ |vac⟩', 'Both incoming ports must be prepared in vacuum.', 'Figure 4 · Eq. (11)', 7],
      ['Phase before vacuum detection', '⟨vac| P(φ)', '⟨vac|', 'Vacuum postselection absorbs a phase shifter of any real angle on its input.', 'Figure 4 · Eq. (12)', 7],
      ['Wave plate before vacuum detection', '⟨vac| W(θ)', '⟨vac|', 'Vacuum postselection absorbs a wave plate of any real angle on its input.', 'Figure 4 · Eq. (13)', 7],
      ['Two vacuum detectors', '(⟨vac| ⊗ ⟨vac|) PBS', '⟨vac| ⊗ ⟨vac|', 'Both outgoing ports must be postselected on zero photons.', 'Figure 4 · Eq. (14)', 7],
      ['Phase and wave plate', 'P(φ) → W(π/2)', 'W(π/2) → P(φ)', 'The phase φ is arbitrary. This axiom fixes the wave-plate angle at π/2. Table 1 gives W(π/2) = iF on the single-photon subspace.', 'Figure 4 · Eq. (15)', 7],
      ['Beam splitter from polarisation optics', 'B(θ)', '(I ⊗ F) → PBS → (W(θ) ⊗ W(θ)) → PBS → (I ⊗ F)', 'For any real θ use the same wave plate on both ports, with an exact polarisation flip on the lower port at each end.', 'Figure 4 · Eq. (17)', 7],
      ['Three-mode decomposition', 'B₁₂(θ₁) → P₂(φ₁) → B₂₃(θ₂) → P₁(φ₂) → B₁₂(θ₃)', 'P₂(β₁) → B₂₃(α₁) → P₁(β₂) → B₁₂(α₂) → P₂(β₃) → B₂₃(α₃) → (P(β₄) ⊗ P(β₅) ⊗ P(β₆))', 'For arbitrary real θ and φ labels, match the left side’s single-polarisation matrix using Lemma 11. All α and β₁–β₃ lie in [0,π), and β₄–β₆ lie in [0,2π). Set βᵢ = 0 whenever αᵢ is 0 or π/2. If α₂ = 0 also set α₁ = 0.', 'Figure 4 · Eq. (18), Lemma 11 on p. 6', 7]
    ]
  },
  {
    id: 'cvpprs', name: 'Passive interferometer normalisation', paper: 'cvlov',
    theorem: 'Theorems 19–20, 23 and 25 · Figure 5', page: 9, status: 'complete',
    model: 'The original LOPP fragment has adjacent beam splitters and phase shifters on ordered wires. Definition 4 omits structural swaps. PPRS is its directed rewrite system.',
    semantics: 'Exact equality of the mode matrix on a fixed polarisation, with single-photon dimension equal to the number of paths.',
    result: 'Every sequence of rewrites terminates. Confluence gives a unique triangular normal form for a circuit. Theorem 25 establishes the essential converse that equal matrices have the same normal form.',
    limits: 'These properties belong to PPRS with the parameter restrictions of Figure 5. They do not automatically hold for arbitrary orientations of a smaller equational presentation.',
    related: ['cvlofi', 'cvheurtel', 'universal'],
    rules: [
      ['Splitter identity', 'B(0)', 'I₂', 'Zero mixing angle leaves both spatial modes in place.', 'Figure 5 · Eq. (32)', 9],
      ['Phase reduction', 'P(ψ)', 'P(ψ mod 2π)', 'The directed reduction is used for ψ outside [0,2π). Its equality follows from periodicity.', 'Figure 5 · Eq. (28)', 9]
    ]
  },
  {
    id: 'cvqpath', name: 'QPath closed bosonic amplitudes', paper: 'cvpath',
    theorem: 'Theorem 4.1 · Matchings', page: 11, status: 'complete',
    model: 'Add photon-number preparations and detections to weighted Path diagrams. Close every input and output to form a diagram from zero wires to zero wires.',
    semantics: 'Exact complex amplitudes in the bosonic interpretation. Two experiments with equal probabilities can have different amplitudes.',
    result: 'Normalise the paths to a weighted bipartite graph. Branching and orthogonality leave only perfect matchings. Their weighted sum, with the occupation normalisation, is a permanent and yields a common scalar form.',
    limits: 'The authors leave completeness of their open QPath rules unresolved. Heurtel proves an open-circuit theorem for a different optical signature with finite-support ancillary states and effects.',
    related: ['cvlofi', 'cvzw', 'cvfock'],
    rules: [
      ['Hong–Ou–Mandel cancellation', '⟨1,1| BS |1,1⟩', '0', 'At the balanced beam splitter of Example 4.2, two indistinguishable photons enter different ports. The two coincidence paths have opposite amplitudes.', 'Example 4.2', 10],
      ['Two-photon permanent', '⟨1,1| B(U) |1,1⟩', 'U₁₁U₂₂ + U₁₂U₂₁', 'For a two-mode matrix U, B(U) denotes its bosonic action. Unit occupations need no further factorial normalisation. The terms are the two perfect matchings.', 'Theorem 4.1 · Eq. (2), two-photon case', 11]
    ]
  },
  {
    id: 'cvpaths', name: 'Path mode matrices', paper: 'cvpath',
    theorem: 'Proposition 2.4 · Figure 1 on p. 4', page: 5, status: 'context',
    model: 'Classical weighted paths, splitting, merging, and the zero and unit maps over ℂ. A linear optical circuit can be translated to this language.',
    semantics: 'Complex matrices under composition and direct sum. This is the single-particle transfer matrix before the bosonic interpretation.',
    result: 'The Path axioms are complete for matrices. Normalisation places one weighted connection between each input and output pair, summing the weights of parallel alternatives.',
    limits: 'An arbitrary complex matrix need not be a passive optical unitary. Photon preparations and detections require the additional QPath structure.',
    related: ['cvlov', 'cvlofi'],
    rules: [
      ['Parallel alternatives', 'merge ∘ (w(a) ⊕ w(b)) ∘ split', 'w(a+b)', 'The copy and addition maps of Path bracket two parallel paths of complex weights a and b.', 'Figure 1 · additive law', 4],
      ['Consecutive weights', 'w(a) ∘ w(b)', 'w(ab)', 'The operators w(a) and w(b) multiply a single path amplitude by complex numbers.', 'Figure 1 · multiplicative law', 4]
    ]
  },
  {
    id: 'cvzwlifting', name: 'Infinite ZW and finite ZXW proofs', paper: 'cvzw',
    theorem: 'Theorem 4.2 · Lifting, and Theorem 4.5 · Soundness', page: 10, status: 'partial',
    model: 'ZW∞ acts on algebraic Fock space. Vectors are finite linear combinations of number states and the allowed maps preserve finite support. Each finite truncation Tᵈ is a qudit ZXW diagram.',
    semantics: 'Exact equality on every finite-support input. The projector Pₙ keeps states with total photon number strictly below n.',
    result: 'For every n there must exist a threshold d₀ such that for every d > d₀ the two truncated diagrams agree provably in ZXW after the input projection. Theorem 4.2 makes this condition necessary and sufficient.',
    limits: 'Testing one cutoff cannot certify the full identity. Theorem 4.5 proves soundness for direct ZW∞ rules. The lifting argument uses a family of finite proofs. Infinite-support vectors need a different treatment.',
    related: ['cvpath', 'cvlofi', 'cvfock'],
    rules: [
      ['Truncation on bounded input', '⟦D⟧ Pₙ', 'E(⟦Tᵈ(D)⟧) Pₙ', 'For every fixed diagram D and n, take d above the threshold in Lemma 4.1. E embeds the finite map back into the algebraic Fock space.', 'Lemma 4.1', 9],
      ['Bosonic commutation', 'a a†', 'a† a + I', 'a annihilates and a† creates one boson on the same mode. The identity holds on finite-support inputs. A naive fixed-dimensional truncation fails at its upper boundary.', 'Proposition 5.4 · Eq. (37)', 12],
      ['Phase shift', 'exp(iα a†a) |k⟩', 'exp(iαk) |k⟩', 'Take α real and k a nonnegative integer. This is the number-basis action of the exponentiated phase Hamiltonian.', 'Proposition 5.5', 13]
    ]
  }
];
