'use strict';
// Formal generators. In particular §§5.4–5.5 establish monoid
// isomorphisms. No additional matrix-completeness badge follows.
const algebraRules=(()=>{
  const bf={paper:'nf261140581',dim:'Qubits',family:'Clifford extensions',full:true,
    role:'Presented monoid',owner:'ct',page:16};
  const central=s=>['C','Centrality',1,'#'+s+'·A _@0','#A·'+s+' _@0','A ranges over H, S and T.'];
  const qubit={...bf,id:'bfqubit',name:'Single-qubit Clifford+T · monoid relations',
    reference:'§5.4',scope:'One qubit',gates:'T, H, S, ω₈',
    note:'These relations define the monoid for the alternating normal form. The Agda result identifies it with an amalgamated product.',
    notation:'X abbreviates HSSH. Words run left to right. The scalar is an explicit generator.',
    rules:[['1','Scalar period',0,'w8',''],['2','Two T gates',1,'T0 T0','S0'],['3','Phase period',1,'S0 S0 S0 S0',''],
      ['4','Hadamard cancellation',1,'H0 H0',''],['5','Clifford scalar',1,'S0 H0 S0 H0 S0 H0','w'],
      ['6','Flip a phase twice',1,'T0 X0 T0 X0','w'],central('ω₈')]};
  const qutrit={...bf,id:'bfqutrit',name:'Single-qutrit Clifford+T · monoid relations',dim:'Qutrits',
    reference:'§5.5',scope:'One qutrit',gates:'T, H, S, ζ',owner:'qutritT',
    note:'These are the defining relations of the qutrit monoid in §5.5. Its normal form is proved for this presentation.',
    notation:'In the authors’ word order, X = ζ³(HSH)(HSSH) and Z = ζ³S²H²SH². The central scalar ζ has order nine. Use these abbreviations throughout.',
    rules:[['1','Scalar period',0,'#ζ⁹',''],['2','Cube of S',1,'S0 S0 S0','#ζ⁶'],['3','Fourth power of H',1,'H0 H0 H0 H0',''],
      ['4','Cube of T',1,'T0 T0 T0','Z0'],['5','Order of SH',1,'S0 H0 S0 H0 S0 H0',''],
      ['6','Order of TH²',1,'T0 H0 H0 T0 H0 H0',''],['7','Exchange squared Hadamards',1,'H0 H0 S0 H0 H0 S0','S0 H0 H0 S0 H0 H0'],
      ['8','Commute T and S',1,'T0 S0','S0 T0'],['9','Shift past T',1,'T0 X0','#ζ³ S0 S0 X0 T0'],central('ζ')]};
  const pauli={...bf,id:'bfpauli',name:'Pauli operators modulo phase',dim:'Prime qudits',family:'Clifford',
    page:15,reference:'§5.3',owner:'pauli',gates:'X, Z',scope:'Prime p, up to phase',role:'Quotient presentation',
    note:'The presentation is a product of two cyclic groups of order p per wire. Scalar phases are quotiented out.',
    notation:'X shifts the basis and Z adds a phase. The commutation on one wire holds only in the quotient. A and B independently denote X or Z.',
    rules:[['1','Shift period',1,'Xᵖ@0',''],['2','Phase period',1,'Zᵖ@0',''],
      ['3','Commute up to phase',1,'X0 Z0','Z0 X0','Equality modulo phase only.'],
      ['4','Different wires',2,'A@0 | B@1','B@1 | A@0','The two wire indices must be distinct.']]};
  const swaps={...bf,id:'bfswap',name:'Permutations · adjacent exchanges',family:'Reversible',dim:'Wires',page:4,
    reference:'Coxeter relations',owner:'permutations',gates:'Adjacent SWAP',scope:'Wire permutations',role:'Permutation presentation',
    note:'The Coxeter equations identify words in adjacent swaps that implement the same permutation.',
    notation:'The crossings are generators. The last equation represents any two disjoint adjacent exchanges.',
    rules:[['1','Involution',2,'W01 W01',''],['2','Braid',3,'W01 W12 W01','W12 W01 W12'],
      ['3','Disjoint swaps',4,'W01 | W23','W23 | W01']]};
  const pi={paper:'hadamardpi',role:'Extension of Π',dim:'Sum types',family:'Controlled circuits',owner:'sumtypes',
    full:true,scope:'Direct sums',notation:'Lines stand for summands, with associators suppressed. The cancellation rule assumes that the direct sum acts as identity. It is an inference rule.'};
  const had=['Hadamard cancellation',2,'&H@01 &H@01',''];
  const cancel=['Cancel the other summand',1,'c₁@0','','Assume c₁ ⊕ c₂ = id on b₁ ⊕ b₂. The conclusion acts on b₁ alone.'];
  return [qubit,qutrit,pauli,swaps,
    {...pi,id:'qpi',name:'Q-Π · sign and Hadamard',reference:'Figure 4',page:6,gates:'H, −1, swap₊',
      note:'Four laws extend the structural equations of Π. Here the sign acts on one summand.',
      rules:[['E1','Cancel signs',1,'−1@0 −1@0',''],['E2',...had],['E3','Sign on the second summand',2,'&H@01 W01 &H@01','−1@1'],['E4',...cancel]]},
    {...pi,id:'hpi',name:'Hadamard-Π · direct sums',reference:'Figure 5',page:8,gates:'H, swap₊',
      note:'Three laws extend Π. Acting on two summands with H, swap and H simulates a sign on the second.',
      rules:[['H1',...had],['H2','Commute with the first exchange',3,'W01 &H@12 W12 &H@12','&H@12 W12 &H@12 W01'],['H3',...cancel]]}
  ];
})();
