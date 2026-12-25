'use strict';
// Reading copy keyed by the original result IDs. The source records retain full
// notation, proof ideas, limitations and equation-specific conditions.
const resultNotes = {
  exactqc: [
    'The ten QC rules derive every exact equality between unitary qubit circuits at any finite width, including zero wires. Removing any one rule schema makes the system incomplete.',
    'H is Hadamard, CX is CNOT, P(t) = diag(1, eⁱᵗ) and S(t) = eⁱᵗ is a scalar. The angle t is real. Rₓ(t) = S(−t/2) H P(t) H.',
    'Global phase counts. Wires may be permuted. No ancillas are allowed. Rule I applies at arbitrarily large widths.'
  ],
  alternativeqc: [
    'Replacing the Hadamard decomposition Eᴴ and Euler rule E in QC with phase addition and a two-parameter Euler rule gives another complete, independent set of ten rules.',
    'QC′ uses Hadamard H, CNOT, P(t) = diag(1, eⁱᵗ) and the scalar S(t) = eⁱᵗ for real t. Rₓ(t) = S(−t/2) H P(t) H.',
    'Equality includes global phase at every width. Rule I still has unbounded width.'
  ],
  projectiveqc: [
    'Eight rules derive every equality up to global phase. Each is necessary in this system. No fixed bound on rule width suffices.',
    'Two circuits are equal here if U = eⁱᵗ V for some real t. The gates are H, CX and P(t) = diag(1, eⁱᵗ). Here Rₓ(t) = H P(t) H.',
    'A controlled global phase can become observable. An equation up to phase cannot in general be put under control.'
  ],
  qcwidth: [
    'For every k ≥ 2, some valid identity on k + 1 wires cannot be derived using rules on at most k wires, even with infinitely many such rules.',
    'The gates have bounded arity and express all qubit unitaries exactly. Circuits compose in sequence or in parallel, without ancillas or a control constructor.',
    'The same obstruction holds for ordinary QC up to global phase.'
  ],
  qceulerlimit: [
    'Recovering the full Euler rule E in this system requires a continuum of individual Euler instances. The same holds for E′ in QC′.',
    'Start from exact QC without E. Allow phase addition, phase inversion and selected sound Euler equations at real angles.',
    'One rule with real parameters can describe all these instances.'
  ],
  qcoriginal: [
    'The eighteen QC rules derive every exact equality of finite qubit unitaries. Rules k and l can be derived from the others.',
    'The gates are Hadamard H, CNOT, P(t) = diag(1, eⁱᵗ) and a scalar S(t) = eⁱᵗ for real t. Rₓ(t) = S(−t/2) H P(t) H.',
    'Global phase counts. Rule r has nine output parameters and applies at arbitrarily large widths.'
  ],
  qcsimplified: [
    'Eleven rules suffice for exact unitary equality at every width. The eight-angle rule K* applies on any number of wires from two upwards.',
    'The gates are H, CX, P(t) = diag(1, eⁱᵗ) and a scalar S(t) = eⁱᵗ for real t. Rₓ(t) = S(−t/2) H P(t) H. No wires may be added or discarded.'
  ],
  isometries: [
    'Adding two rules for preparing |0⟩ to the unitary theory gives completeness for isometries, including state preparation.',
    'An isometry V satisfies V†V = I. Two circuits must give the same linear map, including its phase.',
    'Wires may be added but never removed. The obstruction to bounded rule width still applies.'
  ],
  ancillak: [
    'With clean ancillas, rules on at most three wires suffice for exact equality of isometries. The two-wire instance K² replaces the unbounded family K*.',
    'A clean ancilla starts in |0⟩ and must return to |0⟩ for every input before release. The whole circuit must be an isometry.'
  ],
  ancillabounded: [
    'QC and QC′ each have a complete extension for clean ancillas with rules on at most three wires. Independence remains open in the paper.',
    'Temporary qubits start in |0⟩ and must return to |0⟩ before release. Equality of the resulting isometries includes global phase.'
  ],
  channelk: [
    'The rules for preparation and discard, together with the unitary rules in Figure 6, derive every equality of quantum channels. The two-wire instance K² suffices.',
    'A channel is a completely positive, trace-preserving map. Discard takes the partial trace, with no restriction on the discarded qubit.',
    'The gates are H, P(t), CX, preparation and discard. The rule J′ omits the scalar.'
  ],
  channelbounded: [
    'Replacing I by 5CX and adding six rules gives a complete channel theory for each phase-free presentation. All rules act on at most three wires. Minimality remains open in the paper.',
    'Two channels are equal if they agree on every input density matrix. Fresh qubits start in |0⟩. Discard traces out a qubit in any state.'
  ],
  controlledonewire: [
    'One-qubit completeness extends to gate sequences on one target with the same n controls, for every n ≥ 0. This also yields completeness for ordinary QC.',
    'λⁿ(S) applies S only when every control is 1. Control abbreviates an ordinary circuit. Equality includes the phase of the full unitary.'
  ],
  signaturewidth: [
    'A complete presentation of this kind needs a rule on exactly k wires for every k from 1 to ℓ + 1. This requires a three-wire rule for Clifford and a four-wire rule for Clifford+T.',
    'The circuit language must express CNOT and Z(2π/2^ℓ), possibly as composites. It presents its target family exactly, without a structural control operation.',
    'These are necessary widths. Sufficiency requires a separate proof.'
  ],
  thesisextensions: [
    'The thesis gives complete rules for initialisation (IQC), clean release (AQC) and discard (DQC). Temporary wires give AQC a bounded-width presentation.',
    'IQC and AQC compare isometries exactly. Clean release requires a return to |0⟩. DQC compares channels and may discard arbitrary outputs.',
    'The AQC result excludes general postselection.'
  ],
  measuredterms: [
    'Without fresh qubits, the terms present *-homomorphisms. With fresh qubits, they present completely positive unital maps. In both cases the domain is a finite direct sum of matrix algebras and the codomain a single matrix algebra. All matrix sizes are powers of two.',
    'These linear terms use arbitrary unitaries and computational-basis measurement. M(a,x,y) continues with x for outcome 0 and y for outcome 1.',
    'The model uses the Heisenberg picture and assumes the unitary and structural laws.'
  ],
  channeluniversal: [
    'Freely adjoining discard to finite-dimensional isometries gives quantum channels. Every symmetric strict monoidal interpretation into a theory with terminal tensor unit extends uniquely to channels.',
    'The tensor unit is terminal if each system has exactly one map to it. Channels are completely positive, trace-preserving maps.'
  ],
  mixedtransfer: [
    'Adding discard and the equations for discarding isometries transfers completeness to completely positive maps when the pure theory has enough isometries.',
    'Start with a universal, complete dagger-compact language. Purifications of the same map must be connected by isometric changes of environment.',
    'This applies to finite Hilbert spaces, qubit maps and stabilizers. The Clifford+T category studied in the paper fails the hypothesis.'
  ],
  linearzx: [
    'The Clifford+T ZX rules derive every universally valid identity with linear phases. It suffices to derive the identity in ZX on a product grid of μ + 1 distinct angles modulo 2π per variable.',
    'Phases have integer coefficients and constants in (π/4)ℤ. For each variable, sum the positive coefficients on each side and take the larger sum. Repeat for the absolute values of the negative coefficients. Add the two maxima to obtain μ.',
    'Equality includes scalars. A derivation may use ZX diagrams outside circuit syntax.'
  ],
  allzx: [
    'Adding axiom (A) to the Clifford+T ZX rules in Figure 1 gives completeness for pure qubit diagrams with arbitrary real phases.',
    'Equality is exact equality of linear maps, including scalars. Axiom (A) requires 2 exp(iθ₃) cos γ = exp(iθ₁) cos α + exp(iθ₂) cos β.'
  ],
  cutoff: [
    'For rotation angles with integer coefficients, equality on a product grid with more than 2λⱼ values in [0, 4π) for each variable θⱼ implies equality for all real inputs.',
    'For each circuit, sum the absolute values of the coefficients of θⱼ. The larger sum is λⱼ. Clearing denominators extends the test to rational coefficients.',
    'The decision procedure assumes cyclotomic entries in both the fixed gates and the Hermitian unitary rotation generators. Allowing an affine global phase also requires injective fixed gates.'
  ],
  cqc: [
    'With control as a constructor, nine local equations on at most three wires suffice for exact equality of qubit unitaries at every width.',
    'C(f) = diag(I,f) applies f when the control is 1. The generators are Hadamard H and scalar phases s(α) = exp(iα). A controlled scalar gives P(α).',
    'The proof system allows substitution under nested controls and assumes the control laws. The width bound concerns the local equations.'
  ],
  ccqc: [
    'Five independent equation families suffice for exact equality of qubit unitaries when control and conjugation are structural.',
    'The generators are H and scalar phases s(α). Control gives P(α) = C(s(α)). A derivation of h g = I permits the conjugation rule.'
  ],
  aqcclean: [
    'The controlled circuit equations are complete for clean ancillas. With structural conjugation, eight relations suffice.',
    'Preparation adds |0⟩. Release requires a certain return to |0⟩. The whole map must be an isometry, and control requires equal input and output widths.',
    'Without structural conjugation, equation (43) permits arbitrarily many target wires.'
  ],
  controlledprop: [
    'Nine equations suffice for controlled unitaries, or five with structural conjugation. For isometries with clean ancillas the corresponding counts are thirteen and eight.',
    'Control applies a circuit on the |1⟩ branch. Clean ancillas start and finish in |0⟩. Conjugation uses a derivable left inverse. Equality includes scalars.',
    'The unitary rules use at most three wires. Both conjugated systems use at most two. The thirteen-rule system includes the unbounded rule (ca).'
  ],
  controlbases: [
    'Nested controls on |1⟩ and |−⟩ turn scalar phases into rotations in two bases. These express every qubit unitary.',
    'Cᵥ applies the target on the subspace spanned by |v⟩ and acts as the identity on its orthogonal complement.',
    'The result establishes expressibility. The completeness theorems use other generators.'
  ],
  polycontrol: [
    'For each fixed dimension d ≥ 2, the local rules derive all three global control laws and give completeness for exact equality of n-qudit unitaries.',
    'Use scalar phases, Hadamards on adjacent levels and value controls. Cₖ(f) applies f when the first qudit has value k and acts as the identity otherwise.',
    'Each circuit has one local dimension. The syntax permits nested controls.'
  ],
  hqc: [
    'The hierarchical calculus is complete for exact unitary equality with real powers and generalised controls on compound circuits. Relations E(1) and E(2) are redundant.',
    'U↑a = exp(a Log U) and U ⊙ V = exp((Log U ⊗ Log V)/(iπ)). The logarithm uses eigenangles in (−π,π].',
    'Control by U preserves all sequential compositions exactly when U is Hermitian. Nested powers require the spectral condition of Theorem 3.5.'
  ],
  rigcontrol: [
    'Eight laws present binary control in the free rig completion on objects of size 2ⁿ. Independence of the eight laws is left open.',
    'Start with a PROP of endomorphisms and a one-wire involution x. Positive control is I ⊕ f and negative control is f ⊕ I, where ⊕ denotes direct sum.',
    'Equality here is structural. A particular matrix model may satisfy further equations.'
  ],
  rigunitary: [
    'Five additional equations extend the eight binary control laws to a complete theory of qubit unitaries with exact phases.',
    'Use H, scalar phases s(α), Z(α) = diag(1, exp(iα)) and both control polarities. The controlled scalar must be identified with the corresponding phase gate.'
  ],
  rigdiscrete: [
    'Four additional relations suffice for Clifford circuits and Gaussian Clifford+T at all widths, and ordinary Clifford+T through two qubits.',
    'Equality is exact. Derivations may use a larger language with ω = exp(iπ/4), V² = X, S = diag(1,i) and binary controls.',
    'The result concerns the stated fragments. Completeness for the larger language does not follow.'
  ],
  rigv: [
    'The paper’s square root V of NOT with nested controls is computationally universal. The paper leaves open which additional relations give equational completeness.',
    'The gate V satisfies V² = X and V⁴ = I. The order equation alone admits interpretations other than the intended matrix.'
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
    'The number of controls and the length of Rule 5 are unbounded.'
  ],
  realch: [
    'The gate relations are complete for exact equality of real Clifford circuits with controlled Hadamard at every width. Figure 4 includes an indexed relation for each n ≥ 5.',
    'The gates are H, Z, CZ and CH, with structural swaps and no ancillas. CH is a two-wire gate.',
    'EquaCert Table 2 corrects control labels and conditions on distinct indices.'
  ],
  eqcdcontrol: [
    'The control rules are sound. Opposite control values can make overlapping operations commute even when their targets do not. Completeness remains open in the paper.',
    'C₀ and C₁ test the two computational basis states. Targets are unitaries of the same size, compared as exact matrices.'
  ],
  quantumcase: [
    'Every regular circuit reduces to a sequence of flat quantum conditionals. Uniqueness and equational completeness do not follow from this reduction.',
    'Qq(A,B) selects A on |0⟩ and B on |1⟩ without changing the guard. Regularity requires implementable basis changes in both directions.',
    'Compare the unitary actions after adding idle wires for absent variables.'
  ],
  pureqml: [
    'Two pure QML terms with the same type and context are provably equal whenever they denote the same isometry.',
    'Pure QML permits coherent conditionals and superpositions subject to orthogonality and normalisation. It excludes measurement.',
    'Decidability assumes equality of scalar expressions is decidable.'
  ],
  pbscontrol: [
    'Ten independent equation families are complete for coherent routing with feedback. Every permutation of the 2n path–polarisation pairs with a q × q matrix for each pair has a diagram.',
    'The n paths carry a polarisation and a q-dimensional data register. Data boxes may be arbitrary complex matrices.',
    'Compare the output path, polarisation and data matrix for each input path and polarisation.'
  ],
  colouredpbs: [
    'The seventeen equation families are complete and independent. Each diagram has a normal form determined by its behaviour.',
    'Paths carry vertical, horizontal or both polarisations. Gates carry labels from a monoid. For each admissible input, compare output position, polarisation and accumulated label.'
  ],
  channelcontrol: [
    'Without splitters, equality of superoperators suffices. Splitters also require the first-level transformation matrix. With polarisation flips as well, the second-level superoperator and transformation matrix must also agree.',
    'A purified channel specifies a unitary, an environment and its initial state. Equivalence means that every permitted one-hole routing context produces the same channel.'
  ],
  cvgaussian: [
    'Graphical symplectic algebra with a vacuum (GSA⁺) is complete for positive complex affine Lagrangian relations, including ideal infinite squeezing.',
    'Gaussian unitaries act by affine symplectic maps. Overall nonzero scalar factors are invisible, so this equality does not determine transition amplitudes.',
    'Ideal quadrature eigenstates are formal objects outside the normalisable Hilbert-space states.'
  ],
  cvzxgaussian: [
    'Gaussian ZX is complete on any finite number of modes up to nonzero global scalar in the paper’s nonstandard Hilbert-space model.',
    'Position and momentum spiders carry real linear and quadratic phases. The Fock generator δ₀ prepares the vacuum. Arbitrary Fock labels lie outside this fragment.'
  ],
  cvonemode: [
    'One-mode Gaussian chains have a unique normal form with displacements at the boundary and at most four quadratic spiders.',
    'Each directed spider has one input and one output and a real phase polynomial of degree at most two. Gates are compared up to global phase.'
  ],
  cvlagrangian: [
    'Graphical symplectic algebra is complete for affine Lagrangian relations, including the empty relation. Setting the affine part to zero gives the linear fragment.',
    'Each continuous-variable mode has two conjugate coordinates over ℝ. The general theorem works over a field K. A normalisable vacuum requires an extension.'
  ],
  cvdiscard: [
    'Adjoining discard to graphical symplectic algebra gives a complete theory of affine coisotropic relations. Zero affine labels give the linear case.',
    'The continuous-variable interpretation uses real phase spaces and discards one mode at a time. Equality compares relations on these spaces.'
  ],
  cvclassical: [
    'Graphical Gaussian algebra is complete for classical Gaussian relations. The quantum Gaussian theory embeds into it by doubling the wires.',
    'The calculus adds a standard Gaussian source to real affine relations and allows uninformative priors. Each wire is one classical coordinate.'
  ],
  cvfockapplications: [
    'For undisplaced squeezed inputs and lossless passive optics, the calculus expresses sampling amplitudes using a hafnian, with repeated rows and columns determined by photon counts.',
    'The Fock basis records photon numbers. Amplitudes retain normalisation factors. Photon-counting effects can lie outside the Gaussian completeness theorem.'
  ],
  cvfinitephoton: [
    'The fifteen rules of Figure 5 are complete for open and closed linear optical circuits with finite-support sources and detectors. The result retains exact scalar factors.',
    'The gates are passive beam splitters, phase shifters and swaps. Auxiliary states and effects have finite photon-number support. Open modes have no fixed cutoff.',
    'Finite mean photon number alone is insufficient. The independence theorem for passive optics concerns a different rule set.'
  ],
  cvpassiveminimal: [
    'Five independent rules derive every exact equality of passive single-photon unitaries on any finite number of modes.',
    'The gates are phase shifters and beam splitters with real angles. Swaps are structural. Parallel wiring acts by direct sum on the single-photon space.',
    'Removing any rule loses completeness. Other presentations could have different sizes.'
  ],
  cvvacuum: [
    'Eighteen rules are complete for single-photon maps with polarisation and vacuum ports. The expressible maps are exactly the contractions U†U ≤ I.',
    'Each port has two polarisations, so n inputs and m outputs give a map from 2n to 2m dimensions. A vacuum detector selects the no-photon event.'
  ],
  cvpprs: [
    'Every rewrite sequence in PPRS terminates. Two circuits have the same mode matrix exactly when they reach the same triangular normal form.',
    'These passive networks use phase shifters and adjacent beam splitters on ordered paths with fixed polarisation. Swaps are not structural. The parameter restrictions of Figure 5 apply.'
  ],
  cvqpath: [
    'Closed QPath experiments with the same complex amplitude reduce to a common scalar form. The amplitude is a permanent with occupation normalisation.',
    'Photon-number preparations and detections close every port. Equal probabilities alone need not give equal amplitudes. The paper leaves open-circuit completeness unresolved.'
  ],
  cvpaths: [
    'The Path rules derive every equality of complex mode matrices. A normal form sums the weights of all paths between each input and output.',
    'Splitting, merging and complex weights describe single-particle transfer matrices. Parallel composition is direct sum. Photon sources and detectors require QPath.'
  ],
  cvzwlifting: [
    'Two ZW∞ diagrams agree exactly if and only if, for every input bound n, their projected truncations are provably equal in ZXW for all sufficiently large dimensions d.',
    'Inputs are finite linear combinations of number states. Pₙ keeps total photon number below n. The threshold for d may depend on n, so one cutoff cannot certify the identity.'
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

// All three source formats use the same table. A bookmarked equation can
// receive focus without hiding the other equations or changing their order.
function resultIntro(title,key,sourceLink,claim,definitions,id){
  const p=PAPERS[key];
  return '<h1>'+esc(title)+'</h1><div class="result-source"><a href="#papers/'+key+'">'+esc(p.authors)+' ('+p.year+')</a>'+ (sourceLink?' <span aria-hidden="true">·</span> '+sourceLink:'')+proofStatus.forEntry(id)+'</div>'+
    resultText(claim,definitions);
}
function resultText(claim,definitions){
  return '<p class="result-claim">'+esc(claim)+'</p>'+
    (definitions.length?'<div class="result-defs">'+definitions.filter(Boolean).map(d=>'<p>'+esc(d)+'</p>').join('')+'</div>':'');
}
function ruleRow(id,label,name,href,body,source='',selected=false){
  return '<tr class="scheme" id="'+id+'"'+(selected?' data-selected="true"':'')+'>'+
    '<th scope="row"><a class="law-anchor" href="'+esc(href)+'"><span class="law-label">'+esc(label)+'</span> '+esc(name)+'</a>'+
    '<div class="refs">'+source+'</div></th><td class="law-content">'+body+'</td></tr>';
}
function resultRules(heading,rows,extra='',prefix=''){
  const title=prefix+'laws-title',tag=prefix?'h3':'h2';
  return '<section class="law-list"><'+tag+' id="'+title+'">'+esc(heading)+' <span>'+rows.length+'</span></'+tag+'>'+extra+
    '<table class="law-table" aria-labelledby="'+title+'"><thead><tr><th scope="col">Rule</th>'+
    '<th scope="col">Equation</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></section>';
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
  tofhad:['Theorem 6.3','On three qubits the seven laws in Figure 8 extend the paired-Hadamard presentation. Completeness requires both layers. EquaCert §5.1 adds the missing relation r_K, splitting K into the two complementary controlled operations.','K on two wires denotes two Hadamards. CCZ changes the sign of |111⟩.'],
  bst:['Theorem 2.1','Twenty relations, including two structural laws, present exact two-qubit Clifford+T. The one-qubit laws apply to either wire.','ω₈ = exp(iπ/4). X and controlled H abbreviate circuits in these gates.'],
  bscs:['Theorem 3.1','The seventeen families present three-qubit Clifford+CS with scalar commutation and interchange of disjoint gates. Two-wire relations apply to adjacent pairs.','K = exp(−iπ/4)H. CS applies S when the control is 1. The scalar i is explicit.'],
  acr:['Propositions 5.5 and 6.4','Thirteen equations suffice for CNOT-dihedral circuits of any width with structural wire permutations.','Connected squares apply T to the parity of the marked wires. A superscript acts on the entire parity gate.'],
  selinger:['Proposition 7.1','The relations present the Clifford groupoid at every width. Gates act on consecutive wires, with the structural laws of a spatial monoidal category.','ω₈ = exp(iπ/4). Joined dots denote CZ.'],
  stabilizer:['Proposition 5.7','The reduced relations bring real stabilizer circuits to normal form at every width. Two-qubit gates act on adjacent wires.','Joined dots denote CZ. The scalar sign in R1 and R4 matters.'],
  affcore:['Theorem 1','Eight rules are complete for reversible affine maps at every width and every prime dimension d.','Arithmetic is in 𝔽_d. X adds 1, CX adds the control value and M(x) multiplies by a nonzero x. Wire permutations are structural.'],
  afflinear:['Theorem 2','Five additional rules extend the affine presentation to linear phases for every prime d at all widths.','With ω = exp(2πi/d), Z gives phase ωᵘ to |u⟩. Equality includes global phase.'],
  affquadratic:['Theorem 2','Seven additional rules extend the linear presentation to phases of degree at most two for every odd prime d at all widths.','With ω = exp(2πi/d), S gives |u⟩ the phase ω raised to u(u − 1)/2. Equality includes global phase.'],
  affcubic:['Theorem 2','Twelve additional rules extend the quadratic presentation to phases of degree at most three for primes d > 3 at all widths.','With ω = exp(2πi/d), T gives |u⟩ the phase ω raised to u(u − 1)(u − 2)/6. Equality includes global phase.'],
  cnotcat:['Theorem C.27','Nine laws present partial affine isomorphisms over the two-element field. Two laws each contain a pair of equations.','|1⟩ supplies a bit and ⟨1| consumes a bit only if it is 1. A failed test excludes that input from the domain. Width may change.'],
  tofcat:['Theorem 10.6','Seventeen laws present partial bijections between finite bit registers. Two laws each contain a pair of equations.','|1⟩ prepares a bit and ⟨1| tests and consumes it. A circuit can change width or fail on some inputs.'],
  dyadic:['Theorem 1.1','For k ≥ 2 the minimum is k + 4 equations at arbitrary width.','Rₖ has angle 2π/2ᵏ. Permutations are structural and ancillas are excluded.'],
  dyadicx:['Theorem 1.1','With X and the scalar exp(2πi/2ᵏ) the minimum is k + 8 equations for k ≥ 2 at arbitrary width.','Rₖ has angle 2π/2ᵏ. Permutations are structural and ancillas are excluded.'],
  iwama:['Paper','The proposed transformations connect any two equivalent circuits in the CNOT-based Boolean model studied in the paper.'],
  lafont:['Paper','Canonical forms identify the equations needed to relate different sequences of gates in basic wiring and linear Boolean circuits.'],
  comfort:['Theorem 5.10','The circuit relations present real stabilizers with computational ancillas. The proof translates between these circuits and the angle-free ZX-calculus.']
};
const discreteResults={
  qubit:'Eight independent rules derive every exact Clifford equality on any number of qubits. A different presentation achieves the minimum of seven.',
  prime:'Sixteen rules derive every exact Clifford equality on any number of qudits in each odd prime dimension p. No rule acts on more than three wires.',
  ct:'Eleven rules suffice for exact Clifford+T equality on one or two qubits. Independence is proved for the one-qubit restriction. The two-qubit case remains open in the paper.',
  qutrit:'Ten rules suffice for exact Clifford equality at every width. Independence holds through two qutrits. Rule E uses the corrected scalar ω₁₂ from EquaCert, Table 2.',
  real:'Ten independent rules suffice for real Clifford circuits at every width, including the scalar sign. A different presentation achieves the minimum of seven.',
  rev:'Seven rules derive every equality of bit permutations on one to four wires without ancillas. The paper leaves independence and completeness beyond four wires open.',
  cs:'Fourteen rules suffice for exact Clifford+CS equality through three qubits. The independence theorem covers the restriction to at most two qubits.',
  cnot:'Eleven independent rules derive every exact CNOT-dihedral equality at any width. Eleven is also the minimum for this signature.',
  li:'Eighteen rules derive every exact Clifford equality on any number of qutrits. The derived swap carries a minus sign.',
  makqubit:'Seven rules are necessary and sufficient for exact qubit Clifford equality at every width with these generators.',
  makreal:'Seven rules are necessary and sufficient for exact real Clifford equality at every width with these generators.'
};
