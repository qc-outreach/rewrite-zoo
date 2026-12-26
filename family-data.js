'use strict';
// Each key is a stable navigation target. Chapters share nodes. A comparison
// is deliberately undirected, even when a paper proves a stronger connection.
const familyNodes = new Map(Object.entries(FRAGMENTS));
for (const s of SETS) {
  if (familyNodes.has(s.id)) continue;
  familyNodes.set(s.id, {
    name: MAP_NAMES[s.id] || s.name, gates:s.gates, kind:'fixed',
    status:s.complete===Infinity?'All widths':'k ≤ '+s.complete, href:'#set/'+s.id
  });
}
for (const t of theories) {
  if (familyNodes.has(t.id)) continue;
  familyNodes.set(t.id,{
    name:t.name, kind:t.branch,
    gates:PAPERS[t.paper].short,
    status:independentSets.has(t.id)?'Complete & minimal':t.status==='complete'?'Complete':theoryStatus[t.status],
    href:theoryURL(t)
  });
}
const graphLabels={
  prime:'Odd-prime Clifford',li:'Qutrit Clifford · Li et al.',qutrit:'Qutrit Clifford · Blake',rev:'Reversible · X, CX, CCX',
  exactqc:'Unitary QC',alternativeqc:'QC′ · Euler variant',projectiveqc:'QC up to phase',
  qcwidth:'Unbounded axiom width',qceulerlimit:'Euler lower bound',qcoriginal:'Universal QC',qcsimplified:'Simplified QC',
  isometries:'Isometries',ancillak:'Ancillas · K²',ancillabounded:'Ancillas · QC / QC′',channelk:'Channels · K²',
  channelbounded:'Channels · QC / QC′',controlledonewire:'One controlled target',signaturewidth:'Gate signatures',
  thesisextensions:'IQC, AQC and DQC',measuredterms:'Measurement terms',channeluniversal:'Channel dilations',
  mixedtransfer:'Mixed-state transfer',linearzx:'Linear ZX phases',allzx:'Arbitrary-angle ZX',cutoff:'Symbolic angle tests',
  cqc:'Controlled QC',ccqc:'Conjugated control',aqcclean:'Clean controlled QC',
  controlledprop:'Controlled PROPs',controlbases:'Control bases',polycontrol:'Value-controlled qudits',
  hqc:'Generalised control',rigcontrol:'Binary control laws',rigunitary:'Unitary rig circuits',
  rigdiscrete:'Discrete rig circuits',rigv:'Controlled √X',rigperm:'Controlled permutations',
  rigmodal:'Modal circuits',mixedtoffoli:'Mixed-polarity Toffoli',eqcdcontrol:'Extended diagrams',
  quantumcase:'Quantum case',pureqml:'Pure QML',pbscontrol:'Coherent routing',colouredpbs:'Coloured PBS',
  channelcontrol:'Controlled channels',cvgaussian:'Gaussian relations',cvzxgaussian:'Gaussian ZX',
  cvonemode:'One-mode ZX',cvlagrangian:'Symplectic diagrams',cvdiscard:'Symplectic discard',
  cvclassical:'Classical Gaussians',cvfockapplications:'Beyond Gaussian ZX',cvfinitephoton:'Finite photons · LO𝒻ᵢ',
  cvpassiveminimal:'Passive optics · LOₚₚ',cvvacuum:'Vacuum optics · LOᵥ',cvpprs:'Passive normalisation',
  cvqpath:'QPath amplitudes',cvpaths:'Path matrices',cvzwlifting:'Infinite ZW'
};
for(const [id,title] of Object.entries(graphLabels))familyNodes.get(id).label=title;
for(const [id,name,gates,status] of [
  ['selinger','Clifford · adjacent','H, S, CZ, ω','All widths'],
  ['stabilizer','Real stabilizers','H, Z, CZ, −1','All widths'],
  ['bst','Two-qubit Clifford+T','H, S, T, CZ, ω','Two qubits'],
  ['normal','Single-qubit Clifford+T','Matsumoto–Amano','Normal form'],
  ['acr','CNOT, T and X','Phase polynomials','All widths'],
  ['dyadic','Dyadic CNOT-dihedral','Rotations by 2π / 2ᵏ','Minimum size'],
  ['iwama','CNOT transformations','Boolean circuits','Rewrite rules'],
  ['lafont','Linear Boolean circuits','Wiring and linear maps','Normal forms'],
  ['cnotcat','CNOT with ancillas','Partial affine maps','Presentation'],
  ['tofcat','Toffoli with ancillas','Partial bijections','Presentation'],
  ['comfort','Real stabilizers · ZX','CNOT, H, √2, ancillas','Presentation'],
  ['cvheurtel','Optical normal forms','LOₚₚ, LOᵥ and LO𝒻ᵢ','Thesis']
])familyNodes.set(id,{name,gates,status,kind:'paper',href:'#papers/'+id});
familyNodes.set('affine',{name:'Phase-affine',gates:'Prime dimensions',status:'All widths',kind:'fixed',href:'#map/affine/3'});

// Layout in a 1120-unit frame. Edges connect the boundaries of real anchor
// elements. The few bends below route around intervening families in Fig. 2.
const figPositions={
  ct:[420,60],cnot:[980,60],
  cs:[980,178],imaginary:[140,207],fullreal:[420,207],superg:[700,207],
  bscs:[980,296],realch:[140,365],tofhad:[420,365],makqubit:[980,414],
  integral:[140,532],gaussian:[700,532],makreal:[980,532]
};
const figEdges=[
  ['integral','imaginary',[[14,532],[14,207]]],
  ['integral','tofhad'],['integral','gaussian'],
  ['makreal','makqubit'],['tofhad','fullreal'],['tofhad','superg'],
  ['gaussian','superg'],['realch','fullreal'],
  ['makreal','tofhad',[[920,465],[570,465]]],
  ['gaussian','bscs',[[844,455],[844,296]]],
  ['superg','cs'],['bscs','cs'],['cs','ct'],
  ['makqubit','superg',[[842,342],[779,278]]],['imaginary','ct'],['fullreal','ct'],['superg','ct'],['cnot','ct']
].map(([a,b,bends])=>({a,b,bends,type:'inclusion',why:'Every ancilla-free circuit in the first family has an exact implementation in the second at the same width.'}));

const familyViews = {
  fragments: {
    title:'Clifford+T', headline:'Qubit families', positions:figPositions, edges:figEdges, height:592,
    intro:'Each arrow gives an exact implementation using the target gates. Widths on the cards refer to completeness results.',
    note:'Compare exact circuits at the same positive width without ancillas. The label k = 3 refers to the phase gate T. An inclusion need not be strict and does not transfer completeness.'
  }
};
// Use the same relation types in the source records and the grouped diagrams.
function parseRelation(pair){
  const [a,op,b]=pair.split(/([>~:↠])/);
  return {a,b,type:({'>':'inclusion',':':'translation','↠':'quotient','~':'comparison'})[op]};
}
function graphChapter(id,title,headline,intro,rows,relations,note){
  const positions={};
  rows.forEach((row,i)=>row.split(' ').forEach((key,j)=>{
    if(key!=='-')positions[key]=[140+280*j,60+118*i];
  }));
  const edges=relations.map(([pair,why,bends])=>{
    return {...parseRelation(pair),bends,why};
  });
  familyViews[id]={title,headline,intro,positions,edges,height:118*rows.length+2,note};
}

graphChapter('across','Across families','From bits to optical modes',
  'Follow a circuit into a larger language, or see how a proof changes representation. Each node opens the corresponding result.',[
  'rev tofhad ct cnot',
  'rigperm cqc exactqc projectiveqc',
  'prime polycontrol qcoriginal channelbounded',
  'cvfinitephoton cvpassiveminimal cvpprs cvvacuum',
  'cvzwlifting cvfockapplications cvzxgaussian cvgaussian'
],[
  ['rev>tofhad','Allow Hadamards alongside X, CX and CCX.'],
  ['tofhad>ct','The Toffoli gate has an exact Clifford+T decomposition.'],
  ['cnot>ct','At k = 3, Rₖ = T. Use X = HT⁴H and conjugate CZ by H on the target to get CX. This does not extend to k ≥ 4.'],
  ['rev>rigperm','Nested controls on X allow arbitrarily many controls.'],
  ['rigperm~cqc','Compare control of permutations with control of qubit unitaries.'],
  ['ct>exactqc','Set the qubit phase angle to π/4 for T and use the explicit scalar for ω.'],
  ['exactqc:cqc','A control on the scalar exp(iθ) gives P(θ). Controlling X = HP(π)H gives CX. The translation preserves the exact unitary.'],
  ['exactqc↠projectiveqc','Forget global phase, keeping relative phases such as P(θ). I and −I become equal, yet controlling −I applies Z to the control.'],
  ['prime>polycontrol','Fix d to the same odd prime. All Clifford operators are among the unitaries expressible at this dimension.'],
  ['cqc~polycontrol','Compare a qubit control on 1 with a control on any chosen level of a qudit.'],
  ['exactqc~qcoriginal','Two presentations of the same exact unitary semantics.'],
  ['polycontrol~qcoriginal','Both proofs use linear optics, with different encodings.'],
  ['projectiveqc>channelbounded','The unitary channel ρ ↦ UρU† determines U up to phase. Add fresh |0⟩ inputs and discard to obtain all channels.'],
  ['qcoriginal~channelbounded','Compare exact unitary equality with equality after discarding outputs.'],
  ['qcoriginal:cvpprs','Encode k qubits as one photon in 2ᵏ optical modes.'],
  ['polycontrol:cvpassiveminimal','Encode n qudits by one photon in dⁿ modes in reflected Gray order. Blake’s proof decodes the optical equations in Figure 10 of Appendix K.'],
  ['cvpassiveminimal:cvfinitephoton','Lift U to Fock space. On m photons it acts by the mth symmetric power of U. Only auxiliary sources and effects need finite support.'],
  ['cvpassiveminimal~cvpprs','Two approaches to equations for passive interferometers.'],
  ['cvpprs>cvvacuum','In polarisation-block order a passive U acts as U ⊕ U. Add polarisation gates and vacuum inputs and effects.'],
  ['cvvacuum:cvgaussian','Use two modes per port in GSA⁺. An optical phase shift rotates each phase plane. Overall nonzero process scalars are ignored. See the correction below.'],
  ['cvfinitephoton~cvzwlifting','Finite photon support plays different roles in source specifications and in truncation proofs.'],
  ['cvzwlifting~cvfockapplications','Compare number-state reasoning through finite truncations and through Fock generators.'],
  ['cvfockapplications~cvzxgaussian','The Gaussian theorem does not cover every diagram with arbitrary number states.'],
  ['cvzxgaussian:cvgaussian','Translate the Gaussian fragment into graphical symplectic algebra, identifying nonzero scalars.']
],'Translations can change the number of wires or the model. The quotient forgets global phase. Neither step automatically transfers completeness.');

graphChapter('finite','Qubits & bits','Presentations and reversible circuits',
  'Different presentations can describe the same operators. Compare the gate alphabet, phases and allowed auxiliary bits.',[
  'normal bst ct cnot',
  'selinger makqubit qubit acr',
  'stabilizer makreal real dyadic',
  'comfort cnotcat tofcat tofhad',
  'lafont iwama rev mixedtoffoli'
],[
  ['normal~bst','Compare one-qubit normal forms with a two-qubit presentation.'],
  ['bst~ct','Compare the original two-qubit equations with Blake’s presentation.'],
  ['cnot>ct','At k = 3, Rₖ = T. Use X = HT⁴H and conjugate CZ by H on the target to get CX. This does not extend to k ≥ 4.'],
  ['selinger~makqubit','Adjacent gates and structural permutations use different wiring conventions.'],
  ['makqubit~qubit','Conjugating the target by H exchanges CZ and CX.'],
  ['qubit>ct','S is the square of T.'],
  ['acr~cnot','Two presentations of the same CNOT-dihedral family.'],
  ['acr~dyadic','The T gate is the k = 3 case of the dyadic phase gate.'],
  ['stabilizer~makreal','Two CZ presentations for real Clifford operators.'],
  ['makreal~real','Conjugating the target by H exchanges CZ and CX.'],
  ['makreal>makqubit','Use Z = S² and −1 = ω⁴.'],
  ['real>qubit','Adjoin S and an eighth-root scalar.'],
  ['comfort~stabilizer','The ZX translation permits computational ancillas and a scalar √2.'],
  ['cnotcat~comfort','Compare partial affine maps with the real stabilizer extension.'],
  ['cnotcat>tofcat','Fix one CCX control at 1 and test it afterwards to recover CX. This preserves the domain and output of each partial affine map.'],
  ['lafont~iwama','Compare invertible linear maps with Boolean oracles that can use multiple controls.'],
  ['iwama~rev','X, CX and CCX use at most two controls and no workspace. Boolean oracles can use more controls and clean workspace.'],
  ['iwama~cnotcat','Preparing and testing bits allows partial maps between registers of different widths.'],
  ['rev:tofcat','Keep CCX. Fix one or both controls at 1 to obtain CX or X. Tests on these unchanged controls always succeed.'],
  ['rev>mixedtoffoli','Allow arbitrary numbers and polarities of controls.'],
  ['mixedtoffoli~tofhad','Compare two extensions of reversible circuits, one with more controls and the other with H.'],
  ['rev>tofhad','X, CX and CCX are all generators of the Toffoli–Hadamard presentation.']
],'A minimum number of equations is relative to the chosen signature and structural laws. A normal form alone need not give a minimum presentation.');

graphChapter('qudits','Qudits','Qutrits and higher dimensions',
  'Follow the dimension and phase conventions from qutrit presentations to odd primes and general qudits.',[
  'qutrit li prime affine',
  'controlbases cqc polycontrol cvpassiveminimal'
],[
  ['qutrit~li','Compare Blake’s ten rules with the eighteen-rule presentation. The Fourier and scalar conventions differ.'],
  ['li~prime','At p = 3 one can compare the general proof with the qutrit-specific presentation.'],
  ['prime~affine','At odd primes the linear and quadratic fragments are Clifford. For p ≥ 5 the cubic T sends X to XS, which is not a Pauli.'],
  ['prime>polycontrol','At each fixed odd prime the full unitary language expresses every Clifford operator.'],
  ['controlbases~cqc','Compare changes of control basis with standard control on 1.'],
  ['cqc~polycontrol','For d = 2 a control can select either computational basis value.'],
  ['polycontrol:cvpassiveminimal','Encode n qudits by one photon in dⁿ modes in reflected Gray order. Blake’s proof decodes the optical equations in Figure 10 of Appendix K.']
],'For qutrits use the comparison tool to translate generator conventions. A change of local dimension alone does not give a subgroup arrow.');

graphChapter('angles','Angles & channels','Phases, auxiliary wires and channels',
  'Compare exact and projective equality. Trace how preparation, clean release and discard change the available proofs.',[
  'qcoriginal qcsimplified exactqc alternativeqc',
  'controlledonewire signaturewidth qcwidth qceulerlimit',
  'cqc ancillak ancillabounded projectiveqc',
  'aqcclean isometries thesisextensions channelbounded',
  'measuredterms channeluniversal mixedtransfer channelk',
  'cutoff linearzx allzx cvzxgaussian'
],[
  ['qcoriginal~qcsimplified','The simplified system derives the earlier three-dimensional Euler relation.'],
  ['qcsimplified~exactqc','Compare the eleven-schema presentation with the independent ten-schema presentation.'],
  ['exactqc~alternativeqc','QC′ replaces two QC axioms with phase addition and a different Euler equation.'],
  ['controlledonewire~signaturewidth','Two results about the role of controls and the choice of signature.'],
  ['signaturewidth~qcwidth','Compare bounds across signatures with the unbounded-width theorem for ordinary QC.'],
  ['exactqc~qcwidth','The controlled periodicity schema in QC applies at unbounded widths.'],
  ['qcwidth~qceulerlimit','Axiom width and the number of parameter instances are separate obstructions.'],
  ['alternativeqc~qceulerlimit','The Euler variant also requires continuum many instances.'],
  ['controlledonewire~cqc','A common control on one target differs from a constructor on arbitrary circuits.'],
  ['cqc~ancillak','Control and clean ancillas give different ways of obtaining bounded local equations.'],
  ['ancillak~ancillabounded','Compare two clean-ancilla presentations.'],
  ['qcwidth~ancillabounded','The lower bound relies on the absence of auxiliary wires.'],
  ['projectiveqc~ancillabounded','Compare the changes made by quotienting phases and by adding clean wires.'],
  ['projectiveqc~qceulerlimit','The projective presentation drops scalar parameters from the Euler identity.'],
  ['cqc>aqcclean','Add preparation and clean release. CQC needs no workspace. Only equal-width subcircuits can be placed under control.'],
  ['aqcclean~isometries','Compare isometric semantics with and without structural control.'],
  ['isometries>ancillak','A circuit using preparation alone needs no releases. The extended syntax permits temporary wires restored to |0⟩ before release.'],
  ['isometries~thesisextensions','The thesis relates isometries to ancillas and channels.'],
  ['ancillabounded~thesisextensions','Compare clean release in the two presentations.'],
  ['thesisextensions~channelbounded','Discard extends the interpretation to channels.'],
  ['projectiveqc>channelbounded','The unitary channel ρ ↦ UρU† determines U up to phase. Add fresh |0⟩ inputs and discard to obtain all channels.'],
  ['measuredterms~channeluniversal','Compare measurement with allocation and the universal property of channel dilation.'],
  ['channeluniversal~isometries','A channel can be represented by an isometry followed by discard.'],
  ['channeluniversal~mixedtransfer','Compare the categorical construction of channels and the transfer of complete relations.'],
  ['mixedtransfer~channelk','The channel proof uses a discard construction.'],
  ['channelk~channelbounded','Two bounded-width systems with discard.'],
  ['cutoff~linearzx','Both give finite tests for symbolic angles under their respective hypotheses.'],
  ['linearzx~allzx','Linear symbolic phases and fixed arbitrary angles have different completeness hypotheses.'],
  ['allzx~cvzxgaussian','Qubit ZX and continuous-variable ZX use different state spaces.'],
  ['mixedtransfer~allzx','The discard construction addresses which pure diagram languages extend to mixed states.']
],'The lower bounds refer to the allowed proof language. A controlled subcircuit, a fresh wire and a new equality convention are different changes to that language.');

graphChapter('control','Control','Ways to control a computation',
  'Compare fixed gates, control of a whole circuit, coherent branching and routing. A dashed line marks a comparison.',[
  'qcwidth cqc ccqc aqcclean',
  'controlbases controlledprop polycontrol hqc',
  'rigdiscrete rigcontrol rigunitary eqcdcontrol',
  'realch rigperm rigmodal rigv',
  'mixedtoffoli quantumcase pureqml projectiveqc',
  'colouredpbs pbscontrol channelcontrol channelbounded'
],[
  ['qcwidth~cqc','A structural control permits rewriting inside a controlled circuit. The ordinary width obstruction uses a different language.'],
  ['cqc~ccqc','Structural conjugation lets the four special conjugation rules be derived.'],
  ['ccqc>aqcclean','Clean preparations and releases change the generator and relation lists.'],
  ['cqc~controlledprop','The controlled PROP makes the structural control laws explicit.'],
  ['controlbases~controlledprop','The PROP framework supports distinct choices of control basis.'],
  ['controlledprop~polycontrol','Replace a binary control by a test on a specified basis value.'],
  ['cqc:hqc','Ordinary control is Z ⊙ U = diag(I,U). The left operand Z is Hermitian, so this control preserves sequential composition.',[[551,119],[849,119]]],
  ['polycontrol~hqc','A value test and a spectral power are different generalisations of control.'],
  ['rigdiscrete~rigcontrol','Add discrete gate relations to the structural control laws.'],
  ['rigcontrol~controlledprop','The two accounts separate structural laws from local gate equations.'],
  ['rigcontrol~rigunitary','The universal qubit example uses the binary laws and further gate relations.'],
  ['hqc~eqcdcontrol','Compare the hierarchical product with exponential circuit diagrams.'],
  ['rigdiscrete~realch','Compare Clifford extensions with the specific controlled-Hadamard presentation.'],
  ['realch~rigperm','Both use controls, but a controlled Hadamard need not be a permutation.'],
  ['rigcontrol~rigperm','With an involutive flip the binary laws describe reversible control.'],
  ['rigperm~rigmodal','Compare permutation matrices with invertible matrices over the binary field.'],
  ['rigmodal~rigv','The rig framework supports several different choices of primitive operations.'],
  ['rigv~eqcdcontrol','Both discuss control of operations beyond classical flips.'],
  ['mixedtoffoli~rigperm','One language allows arbitrarily many controls on a bit flip. The other nests controls on circuits.'],
  ['quantumcase~pureqml','Compare quantum case analysis and coherent conditionals in QML.'],
  ['quantumcase~rigperm','Compare coherent quantum branching with branching on reversible bits.'],
  ['pureqml~projectiveqc','Dropping a phase from only one branch can change a coherent conditional.'],
  ['colouredpbs~pbscontrol','Compare data matrices with monoid labels. A free monoid records ordered oracle words. Other monoids can identify different words.'],
  ['pbscontrol~quantumcase','Compare coherent path routing and a quantum guard.'],
  ['pbscontrol~channelcontrol','The controlled-channel result uses the routing language.'],
  ['channelcontrol~channelbounded','Equality as channels need not suffice inside coherent control.'],
  ['projectiveqc>channelbounded','The unitary channel ρ ↦ UρU† determines U up to phase. Add fresh |0⟩ inputs and discard to obtain all channels.']
],'A fixed CX in a gate alphabet does not by itself give a rule for placing arbitrary equations under coherent control.');

graphChapter('cv','Optics & CV','Optical modes and continuous variables',
  'Follow the change from one-photon interferometers to Fock-space maps and Gaussian processes.',[
  'qcoriginal cvpprs cvpassiveminimal polycontrol',
  'cvpaths cvvacuum cvheurtel cvfinitephoton',
  'cvqpath cvgaussian cvzxgaussian cvzwlifting',
  'cvclassical cvlagrangian cvonemode cvfockapplications',
  '- cvdiscard - -'
],[
  ['qcoriginal:cvpprs','Encode a qubit basis as modes of one photon, then translate optical proofs back.'],
  ['cvpprs~cvpassiveminimal','Compare a terminating rewrite system with a five-schema independent presentation.'],
  ['polycontrol:cvpassiveminimal','Encode n qudits by one photon in dⁿ modes in reflected Gray order. Blake’s proof decodes the optical equations in Figure 10 of Appendix K.'],
  ['cvpprs>cvvacuum','In polarisation-block order a passive U acts as U ⊕ U. Add polarisation gates and vacuum inputs and effects.'],
  ['cvpaths~cvvacuum','Both describe single-particle transfer matrices, with different generators.'],
  ['cvpaths~cvqpath','QPath adds number-state boundaries to mode diagrams.'],
  ['cvvacuum~cvheurtel','Chapter III revisits the vacuum calculus.'],
  ['cvpassiveminimal~cvheurtel','The thesis compares compact presentations of passive networks.'],
  ['cvheurtel~cvfinitephoton','Chapter III treats sources and detectors of finite photon support.'],
  ['cvvacuum:cvgaussian','Use two modes per port in GSA⁺. An optical phase shift rotates each phase plane. Overall nonzero process scalars are ignored. See the correction below.'],
  ['cvzxgaussian:cvgaussian','The Gaussian ZX proof translates to graphical symplectic algebra and ignores nonzero scalar factors.'],
  ['cvgaussian:cvclassical','Corollary 39 uses doubled wires to embed the quantum relations.'],
  ['cvlagrangian~cvgaussian','Start with real affine symplectic diagrams and adjoin the Gaussian vacuum to obtain positive complex affine Lagrangian relations.'],
  ['cvlagrangian~cvdiscard','Discarding extends the relational model to affine coisotropic relations.'],
  ['cvonemode~cvzxgaussian','One-mode chains and multimode diagrams are treated in different calculi.'],
  ['cvonemode~cvfockapplications','The quadratic one-mode proof has a narrower scope than the non-Gaussian applications.'],
  ['cvfockapplications~cvzwlifting','Compare Fock-space calculations with proofs through finite truncations.'],
  ['cvfinitephoton~cvzwlifting','Distinguish finite source support from a finite cutoff on the input.']
],'Gaussian here refers to optical states and processes. In the qubit diagram, Gaussian refers to matrices over the dyadic Gaussian ring.');
