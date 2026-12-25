'use strict';
// A theorem about a diagram language or a decision procedure need not
// supply a gate-only presentation.
Object.assign(PAPERS,{
  linearzx:{
    title:'Diagrammatic Reasoning beyond Clifford+T Quantum Mechanics',
    authors:'Emmanuel Jeandel, Simon Perdrix and Renaud Vilmart',
    short:'Jeandel, Perdrix and Vilmart',year:2018,venue:'LICS 2018',id:'1801.10142',topic:'Symbolic parameters',
    note:'Linear variables, a multiplicity bound and a nonlinear axiom play distinct roles in ZX completeness.',
    scope:'Theorems 1 and 3 concern linear diagrams with π/4 constants. Theorems 5 and 6 separate the original equations from the extension to arbitrary angles.'
  },
  cutoff:{
    title:'Cutoff Theorems for the Equivalence of Parameterized Quantum Circuits',
    authors:'Neil J. Ross and Scott Wesley',short:'Ross and Wesley',year:2025,venue:'MFCS 2025',id:'2506.20985',topic:'Symbolic parameters',
    note:'An exact finite test for parameterised equivalence comes from a polynomial encoding. The size of the test set depends on the circuit pair.',
    scope:'The extended version gives the exact grid in Theorem 5.10, the randomised bound in Theorem 5.12 and extensions for rational coefficients and affine global phase in §6.'
  }
});
CONTINUOUS_THEORIES.push({
  id:'linearzx',name:'Linear variables in qubit ZX',paper:'linearzx',theorem:'Theorems 1 and 3',page:6,status:'complete',
  model:'ZX diagrams with integer-linear combinations of real variables and constants in (π/4)ℤ. A circuit may be translated into this diagram language.',
  semantics:'Exact equality of the two linear maps at every real valuation, including scalars.',
  result:'The original Clifford+T rules of Figure 1 suffice for these universally valid equations. For a variable of multiplicity μ, Theorem 3 uses μ + 1 angles distinct modulo 2π. With several variables take the Cartesian product.',
  limits:'Multiplicity depends on both sides and the signs of the coefficients. Individual arbitrary-angle instances need a separate argument. A ZX proof can use intermediate diagrams outside circuit syntax.',
  related:['minimal','cutoff','blake'],
  rules:[['Variable phase fusion','Z(α) Z(β)','Z(α + β)','Here Z is a one-input, one-output green spider. The identity holds for all real α and β.','Figure 1 · spider fusion',5]]
},{
  id:'allzx',name:'Arbitrary angles in qubit ZX',paper:'linearzx',theorem:'Theorems 5 and 6',page:18,status:'complete',
  model:'Pure qubit ZX with arbitrary real phases and the extra axiom (A) of Figure 2.',
  semantics:'Exact linear maps of the same type, with scalar factors retained.',
  result:'The original rules fail on some constant-angle equalities. Adding an axiom with a trigonometric side condition restores completeness via a translation through ZW.',
  limits:'The premise of (A) relates the angles on a pair of diagrams. It cannot be dropped. A minimal gate-only proof system is a separate question.',
  related:['universal','minimal','cvfock'],
  rules:[['A · Conditional phase relation','Two-branch state with α, β, θ₁, θ₂','State with γ, θ₃',
    'Apply only if 2 exp(iθ₃) cos γ = exp(iθ₁) cos α + exp(iθ₂) cos β. Each diagram has no inputs and one output at the bottom. Z and X denote the two spider colours. Omitted phases are zero.',
    'Fig. 2 · A',17]]
},{
  id:'cutoff',name:'Finite tests for symbolic angles',paper:'cutoff',theorem:'Theorems 5.10, 5.12 and 6.5 · Corollary 6.6',page:13,status:'context',
  model:'Circuits have matching input and output arities. Rotations use exp(−i M f(θ)/2) with M Hermitian unitary and f(θ) = a·θ + qπ for rational q. Circℤ uses integer slopes. Rescaling each variable in both circuits extends the test to rational slopes.',
  semantics:'Pointwise matrix equality for all real parameters. Section 6 also handles an affine rational linear global phase under additional assumptions.',
  result:'For the integer class test a product grid with more than 2λⱼ values in [0,4π) for each variable j, using the degree bounds of §5. Exact decidability follows for the specified cyclotomic gates.',
  limits:'Both gate families need cyclotomic entries for the decision procedure. The global phase procedure additionally assumes injective fixed gates. A successful random trial can be a false positive. This is a decision procedure and supplies no independent rewrite basis.',
  related:['linearzx','minimal','generalized'],rules:[]
});
function controlledGallery(){
  return '<details class="fixed-gates"><summary>Looking for fixed controlled gates? Browse CX, CZ, CS, CCX and SUM</summary><p>The illustrated presentations use a fixed alphabet. Choose a gate set to see its widths and independence results.</p><div class="refs">'+SETS.map(s=>`<a href="#set/${s.id}">${esc(s.name)} · ${esc(s.gates.split(', ').slice(-1)[0])}</a>`).join('')+'<a href="#map/bscs/3">Clifford+CS · i</a><a href="#map/tofhad/3">Toffoli–Hadamard</a></div></details>';
}
