'use strict';
// Each entry is a source presentation. Positions in a circuit word run in time order.
// Rows contain [source label, description, width, left, right, note?, PDF page?].
const moreSets=(()=>{
  const repeat=(word,n)=>Array(n).fill(word).join(' ');
  const number=(letter,rows)=>rows.map((r,i)=>[letter+(i+1),...r]);
  const z='CZ01', f='H0 H1', g='H1 H2';
  const base=[
    ['Scalar period',0,'w8',''],
    ['Hadamard cancellation',1,'H0 H0',''],
    ['Phase period',1,'S0 S0 S0 S0',''],
    ['Clifford scalar',1,'S0 H0 S0 H0 S0 H0','w'],
    ['Controlled Z cancellation',2,z+' '+z,''],
    ['Phase on the upper wire',2,'S0 CZ01','CZ01 S0'],
    ['Phase on the lower wire',2,'S1 CZ01','CZ01 S1'],
    ['Propagate X on the upper wire',2,'H0 S0 S0 H0 CZ01','CZ01 H0 S0 S0 H0 S1 S1'],
    ['Propagate X on the lower wire',2,'H1 S1 S1 H1 CZ01','CZ01 H1 S1 S1 H1 S0 S0'],
    ['Hadamard on the upper wire',2,'CZ01 H0 CZ01','w7 S0 H0 CZ01 S0 S1 H0 S0'],
    ['Hadamard on the lower wire',2,'CZ01 H1 CZ01','w7 S1 H1 CZ01 S1 S0 H1 S1']
  ];
  const d='CZ01 '+f+' CZ01 '+f+' CZ12',e='CZ12 '+g+' CZ12 '+g+' CZ01';
  const adjacent=['Neighbouring controlled phases commute',3,'CZ12 CZ01','CZ01 CZ12'];
  const selinger=number('C',[...base,adjacent,
    ['Move a three-wire interaction',3,'CZ01 H0 H1 CZ01 H1 H2 CZ12 H1 H2 CZ01 H0 H1 CZ01','CZ12 H1 H2 CZ12 H0 H1 CZ01 H0 H1 CZ12 H1 H2 CZ12'],
    ['Order three on the upper pair',3,repeat(d,3),''],
    ['Order three on the lower pair',3,repeat(e,3),'']
  ]);
  const stabilizer=number('R',[
    ['Sign cancellation',0,'m2',''],['Pauli Z cancellation',1,'Z0 Z0',''],base[1],
    ['Sign from four ZH blocks',1,repeat('Z0 H0',4),'m'],base[4],
    ['Z on the upper wire',2,'Z0 CZ01','CZ01 Z0'],['Z on the lower wire',2,'Z1 CZ01','CZ01 Z1'],
    ['Propagate X on the upper wire',2,'H0 Z0 H0 CZ01','CZ01 H0 Z0 H0 Z1'],
    ['Propagate X on the lower wire',2,'H1 Z1 H1 CZ01','CZ01 H1 Z1 H1 Z0'],
    ['Upper Hadamard interaction',2,'H0 CZ01 H0 CZ01','CZ01 H0 CZ01 H0 Z1'],
    ['Lower Hadamard interaction',2,'H1 CZ01 H1 CZ01','CZ01 H1 CZ01 H1 Z0'],
    ['Exchange outer Hadamards',2,'H1 CZ01 H0 H1 CZ01 H0 H1 CZ01','CZ01 H0 H1 CZ01 H0 H1 CZ01 H0'],
    adjacent,
    ['Reflect a three-wire interaction',3,'H2 CZ12 H1 H2 CZ12 H1 CZ01 H1 CZ12 H1 H2 CZ12 H2','H0 CZ01 H0 H1 CZ01 H1 CZ12 H1 CZ01 H0 H1 CZ01 H0'],
    ['Reduce the upper pair',3,repeat(d,2),'CZ12 H0 H1 CZ01 H0 H1 CZ01'],
    ['Reduce the lower pair',3,repeat(e,2),'CZ01 H1 H2 CZ12 H1 H2 CZ12']
  ]);
  const parity=code=>RULES.cnot.find(row=>row[0]===code).slice(1);
  const acr=number('R',[
    parity('X²'),['Flip the target',2,'CX01 X1 CX01','X1'],['Flip the control',2,'CX01 X0 CX01','X0 X1'],
    ['CNOT cancellation',2,'CX01 CX01',''],['Swap from forward and reversed CNOTs',2,'W01','CX01 W01 CX01 W01 CX01'],
    parity('I'),parity('T⁸'),['Fourth power of a parity phase',2,repeat('P01',4),repeat('T0',4)+' '+repeat('T1',4)],
    parity('C²T'),parity('ω⁸'),['Reflect the T phase',1,'X0 T0 X0','w '+repeat('T0',7)],parity('CPh'),parity('C³T')
  ]);
  const bst=number('C',[
    ['Scalar commutation',2,'#ω₈·A _@01','#A·ω₈ _@01','A is H, S or T on either wire, or CZ. This structural law is written as a product because scalars have no ports.'],
    ['Independent wires commute',2,'A@0 | B@1','B@1 | A@0','A and B range independently over H, S and T.'],
    ...base,
    ['Two T gates give S',1,'T0 T0','S0'],
    ['Scalar from the square of a word',1,repeat('T0 H0 S0 S0 H0',2),'w'],
    ['T through controlled Z',2,'T0 CZ01','CZ01 T0'],
    ['Move T to the lower wire',2,'H1 CZ01 H0 H1 CZ01 H0 T0','T1 H1 CZ01 H0 H1 CZ01 H0'],
    ['Conjugated open control',2,'CX01 T1 H1 Td1 oX01 T1 H1 Td1','T1 H1 Td1 oX01 T1 H1 Td1 CX01'],
    ['Conjugated Hadamard pair',2,'CX01 T1 H1 T1 H1 Td1 oX01 T1 H1 Td1 H1 Td1','T1 H1 T1 H1 Td1 oX01 T1 H1 Td1 H1 Td1 CX01'],
    ['Exchange controlled Hadamards',2,'oH01 T1 CH01 oH10 T0 CH10','oH10 T0 CH10 oH01 T1 CH01']
  ]);
  const bscs=number('C',[
    ['Scalar period',0,'#i⁴',''],['Scaled Hadamard squared',1,'K0 K0','#i³'],base[2],
    ['Scalar from SK',1,repeat('S0 K0',3),'#i³'],
    ['Controlled S period',2,repeat('CS01',4),''],
    ['Phase on the first wire',2,'S0 CS01','CS01 S0'],['Phase on the second wire',2,'S1 CS01','CS01 S1'],
    ['Flip the first wire',2,'X0 CS01','CS01 CS01 CS01 X0 S1'],['Flip the second wire',2,'X1 CS01','CS01 CS01 CS01 X1 S0'],
    ['Scaled Hadamard on the first wire',2,'S0 K0 CS01 K0 CS01','CS01 K0 CS01 K0 S0'],
    ['Scaled Hadamard on the second wire',2,'S1 K1 CS01 K1 CS01','CS01 K1 CS01 K1 S1'],
    ['Adjacent controlled phases',3,'CS12 CS01','CS01 CS12'],
    ['Move a phase across two flips',3,'CX10 CX01 CS12 CX01 CX10','CX12 CX21 CS01 CX21 CX12'],
    ['Transfer an inverse phase',3,'CS12 CX01 CS12 CS12 CS12 CX01','CS01 CX21 CS01 CS01 CS01 CX21'],
    ['Two controlled phases',3,'CX10 CX01 CS12 CS12 CX01 CX10','CX01 CS12 CS12 CX01 CS12 CS12'],
    ['Exchange pairs of controlled phases',3,'CS12 K1 CS12 K1 CS01 K1 CS01','CS01 K1 CS01 K1 CS12 K1 CS12'],
    ['Exchange an inverse phase',3,'CS12 K1 CS12 CS12 CS12 K1 CS01 K1 CS12','CS01 K1 CS01 CS01 CS01 K1 CS12 K1 CS01']
  ]);
  const tofhad=[
    ['102','Disjoint bit flip',3,'H2 X0','X0 H2'],['103','Disjoint CNOT',3,'H2 CX01','CX01 H2'],
    ['104','Change the Toffoli target basis',3,'H2 CCX120','H0 H1 H1 H2 CCZ012 H1 H2 H0 H1 H2'],
    ['105','Turn CCZ into Toffoli',3,'H2 CCZ012','CCX012 H2'],
    ['106','Commute past paired Hadamards',3,'H2 H1 H2','H1 H2 H2'],
    ['107','Move through the four-level block',3,'H2 oH01 oH02','oH01 oH02 H2','The four-level operator applies H ⊗ H on the last two wires when the first is 0.'],
    ['108','Cancel two Hadamards',3,'H2 H2','']
  ];
  return [
    ['tofhad','Toffoli–Hadamard','Clifford extensions','X, CX, CCX, H','3 qubits',8,13,tofhad,
      'Figure 8 adds seven laws to the paired-Hadamard presentation. Theorem 6.3 uses both layers. The seven laws alone do not form the complete theory. See EquaCert §5.1 for the repair to the underlying presentation.',
      'Wires 0, 1, 2 run from top to bottom. K on a pair expands to two Hadamards. CCZ phases |111⟩ by −1. An open control selects 0.'],
    ['bst','Two-qubit Clifford+T','Clifford extensions','ω₈, H, S, T, CZ','2 qubits',1,3,bst,
      'Theorem 2.1 gives twenty relations, including two structural ones. This version uses CZ and a named S gate. The one-wire laws apply on either qubit.',
      'ω₈ = exp(iπ/4). A filled control selects 1 and an open control selects 0. Each X or controlled H abbreviates a circuit in the stated generators. Reading Figure 1 from left to right transposes both matrix products because the gates are symmetric.'],
    ['bscs','Clifford+CS with scalar i','Clifford extensions','i, K, S, CS','3 qubits',2,5,bscs,
      'Theorem 3.1 uses these seventeen families with scalar commutation and interchange of disjoint gates. C2–C4 apply on each wire, C5–C11 on each adjacent pair and C12–C17 on the three wires together.',
      'K = exp(−iπ/4)H. The scalar i is explicit. CS applies S when the control is 1. X and CX are derived gates. We keep the gate order drawn in Figure 2 and read time from left to right. This transposes both sides of the source equations because the gates are symmetric.'],
    ['acr','CNOT-dihedral · parity phases','CNOT-dihedral','ω₈, X, T, CX','All widths',1,4,acr,
      'Figure 1 presents thirteen equations. The affine and phase-polynomial normal forms give completeness for arbitrary width. Wire permutations are structural.',
      'Connected squares apply T to the parity of the marked wires. They denote U on two wires and V on three. The superscript is the power of the entire parity gate.'],
    ['selinger','Clifford · adjacent CZ','Clifford','ω₈, H, S, CZ','All widths',8,17,selinger,
      'Proposition 7.1 presents the Clifford groupoid. Use each relation on consecutive wires and allow the structural laws of the spatial monoidal category.',
      'Here ω₈ = exp(iπ/4). A pair of filled dots denotes CZ. The scalar ω₈⁷ is the inverse of ω₈.'],
    ['stabilizer','Real stabilizers · adjacent CZ','Clifford','−1, H, Z, CZ','All widths',1,10,stabilizer,
      'The reduced relations of Definition 5.6 suffice for the normal-form reduction in Proposition 5.7. The adjacent gate convention differs from presentations with free wire permutations.',
      'Z is a Pauli phase. A pair of filled dots denotes CZ. Retain the scalar sign in R1 and R4.']
  ].map(([id,name,family,gates,scope,figure,page,rules,note,notation])=>({id,paper:id,name,family,dim:'Qubits',gates,scope,figure,page,rules,note,notation,full:id!=='tofhad'}));
})();
