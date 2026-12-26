'use strict';
// Inherited rows keep their own source pages. For Lafont, whose diagrams have no
// individual numbers, the letter/number labels are local to the Zoo.
const foundationsAdd=(()=>{
  // Comfort (arXiv:1904.10614v2), Figs. 1 and 3. Fig. 1 repeats the CNOT
  // presentation. Keep both halves of .4 and .7, as in the original diagram.
  const inherited=booleanArt.find(s=>s.id==='cnotcat').rules.map(([id,title,n,a,b,note])=>
    [id.replace('CNT.','CNOT.'),title,n,a,b,note||'',3]);
  const comfort={
    id:'comfort',paper:'comfort',name:'Real stabilizers with ancillas',family:'Clifford',dim:'Qubits',
    scope:'Real stabilizer maps',gates:'CX, H, √2, |1⟩, ⟨1|',full:true,page:9,reference:'Theorem 5.10',example:'H.F',
    note:'The five equations of Figure 3 extend the CNOT equations of Figure 1. Together they present real stabilizer maps, including scalars, via an isomorphism with angle-free ZX.',
    notation:'H is the normalised Hadamard. The state |0⟩, effect ⟨0| and bit flip X are derived. I₀ denotes the empty circuit.',
    rules:[
      ['H.I','Cancel two Hadamards',1,'H0 H0','','',7],
      ['H.F','Reverse a CNOT',2,'H0 H1 CX10 H0 H1','CX01','',7],
      ['H.L','Reduce an ancilla interaction',2,'>0@1 H1 CX10 H1 CX10 H1 <0@1','X0 >0@1 H1 <0@1',
        'Both sides act as X/√2 on the upper wire. The lower wire contributes to the scalar.',7],
      ['H.Z','Absorb a scalar into zero',1,'#√2 >1@0 <0@0','>1@0 <0@0','The inner product ⟨0|1⟩ vanishes.',7],
      ['H.S','Cancel the inverse scalar',1,'#√2 >0@0 H0 <0@0','#I₀ _@0','The amplitude ⟨0|H|0⟩ is 1/√2.',7],
      ...inherited
    ]
  };

  // These are the six schemata of the three-author DAC paper. Its two-author
  // journal companion has a separate bibliographic record.
  const iwamaDAC={
    id:'iwamaDAC',paper:'iwamaDAC',name:'Boolean oracles with clean workspace',family:'Reversible',dim:'Bits',
    scope:'Single-output oracles',gates:'Multi-controlled X, clean bits',full:true,page:5,reference:'Theorem 2',example:'3',
    note:'The six transformations in §3 connect any two proper circuits for the same Boolean function. A proper circuit sends (x, y, 0) to (x, y ⊕ f(x), 0). The proof can introduce fresh auxiliary bits.',
    notation:'[t,C] flips target t when every bit in C is 1. The target lies outside C. Each diagram illustrates one instance. Rules 5 and 6 require a zero-initialised auxiliary bit that no earlier gate has targeted.',
    rules:[
      ['1','Cancel equal gates',3,'CCX012 CCX012','','Two adjacent copies of any [t,C] cancel.',2],
      ['2','Commute independent flips',3,'CX01 CX02','CX02 CX01','For [u,A] followed by [v,B], require u ∉ B and v ∉ A. Controls may overlap.',2],
      ['3','Move a control update earlier',4,'CCX012 CX31','CX31 CCX012 CCX032',
        'If v ∈ A and u ∉ B, replace [u,A] [v,B] by [v,B] [u,A] [u,(A ∪ B) ∖ {v}].',2],
      ['4','Move a control update later',4,'CX31 CCX012','CCX032 CCX012 CX31',
        'If u ∈ B and v ∉ A, replace [u,A] [v,B] by [v,(A ∪ B) ∖ {u}] [v,B] [u,A].',2],
      ['5','Use a fresh copy as a control',4,'>0@3 CX03 CCX012','>0@3 CX03 CCX312',
        'After [a,{c}] first targets auxiliary bit a, replace the next [t,B ∪ {c}] by [t,B ∪ {a}]. The bit a now holds c. The surrounding circuit must restore a.',3],
      ['6','Drop a flip disabled by a fresh bit',3,'>0@2 CCX021','>0@2',
        'Remove [t,C] if C contains a zero-initialised auxiliary bit that no earlier gate has targeted.',3]
    ]
  };

  // Lafont, author PDF circuits.pdf. Read the source diagrams top to bottom,
  // mapping the first source wire to the top track here. κ(x,y) = (x+y,x).
  const gl=[
    ['GL1','Cancel two swaps',2,'W01 W01',''],
    ['GL2','Conjugate a swap',2,'&κ@01 W01 &κ@01','W01'],
    ['GL3','Three crossed additions cancel',2,'&κ@01 &κ@01 &κ@01',''],
    ['GL4','Braid adjacent swaps',3,'W01 W12 W01','W12 W01 W12'],
    ['GL5','Move a crossed addition past swaps',3,'W01 &κ@12 W01','W12 &κ@01 W12'],
    ['GL6','Exchange neighbouring additions',3,'&κ@01 W12 &κ@01','&κ@12 &κ@01 &κ@12']
  ].map(row=>[...row,'',14]);
  const crossed='The crossing swaps bits. The gate κ maps (x, y) to (x ⊕ y, x), a CNOT from the upper wire to the lower followed by a swap.';
  const lifters=[
    ['L1','Cross a zero input',2,'>0@0 &κ@01','>0@1','With x on the lower input, κ(0,x) = (x,0).',18],
    ['L2','Delete the sum',2,'&κ@01 <drop@0','<drop@1','Deleting x ⊕ y leaves x.',18],
    ['L3','Delete a constant zero',1,'>0@0 <drop@0','#I₀ _@0','I₀ is the empty diagram.',18]
  ];
  const affine=[
    ['A1','Cancel two bit flips',1,'X0 X0','','',28],
    ['A2','Move a flip through a swap',2,'X0 W01','W01 X1','',28],
    ['A3','Propagate a flip through κ',2,'X0 &κ@01','&κ@01 X0 X1','Both outputs of κ depend on the upper input.',28]
  ];
  const surj=[
    ['S1','Delete after a swap',2,'W01 <drop@0','<drop@1','',21],
    ['S2','Delete the sum after κ',2,'&κ@01 <drop@0','<drop@1','',21]
  ];
  const inj=[
    ['J1','Swap a zero input',2,'>0@0 W01','>0@1','Dual of the deletion equation for swap.',21],
    ['J2','Cross a zero input',2,'>0@0 &κ@01','>0@1','Dual of the deletion equation for κ. The matrix of κ is symmetric.',21]
  ];

  // Figs. 13 and 40. For type-changing gates, the first digit after @ is
  // the existing leg of a copy or the surviving leg of a binary operation.
  const wiring=[
    ['F1','Cancel two swaps',2,'W01 W01',''],
    ['F2','Braid adjacent swaps',3,'W01 W12 W01','W12 W01 W12'],
    ['F3','Exchange an XOR with a bit',3,'<−XOR@01 W02','W12 W01 <−XOR@21'],
    ['F4','Exchange a copy with a bit',3,'W02 >+copy@01','>+copy@21 W01 W12'],
    ['F5','Exchange zero with a bit',2,'>0@0 W01','>0@1'],
    ['F6','Exchange deletion with a bit',2,'W01 <drop@0','<drop@1'],
    ['F7','Associate XOR',3,'<−XOR@10 <−XOR@12','<−XOR@12 <−XOR@10'],
    ['F8','Associate copies',3,'>+copy@12 >+copy@10','>+copy@10 >+copy@12'],
    ['F9','XOR with zero',2,'>0@0 <−XOR@10','_@0'],
    ['F10','Delete one copy',2,'>+copy@10 <drop@0','_@0'],
    ['F11','Exchange XOR inputs',2,'W01 <−XOR@01','<−XOR@01'],
    ['F12','Exchange copied outputs',2,'>+copy@01 W01','>+copy@01'],
    ['F13','Copy an XOR',4,'_@03 <−XOR@12 >+copy@12','>+copy@10 >+copy@23 W12 <−XOR@10 <−XOR@23'],
    ['F14','Copy zero',2,'>0@0 >+copy@01','>0@0 >0@1'],
    ['F15','Delete an XOR',2,'<−XOR@01 <drop@0','<drop@0 <drop@1'],
    ['F16','Delete zero',1,'>0@0 <drop@0','#I₀ _@0'],
    ['F17','XOR two copies',2,'>+copy@01 <−XOR@01','_@1 <drop@0 >0@0']
  ].map(row=>[...row,'',11]);
  const boolean=[
    ['B1','Exchange an AND with a bit',3,'<−AND@01 W02','W12 W01 <−AND@21'],
    ['B2','Exchange one with a bit',2,'>1@0 W01','>1@1'],
    ['B3','Copy an AND',4,'_@03 <−AND@12 >+copy@12','>+copy@10 >+copy@23 W12 <−AND@10 <−AND@23'],
    ['B4','Copy one',2,'>1@0 >+copy@01','>1@0 >1@1'],
    ['B5','Delete an AND',2,'<−AND@01 <drop@0','<drop@0 <drop@1'],
    ['B6','Delete one',1,'>1@0 <drop@0','#I₀ _@0'],
    ['B7','Associate AND',3,'<−AND@10 <−AND@12','<−AND@12 <−AND@10'],
    ['B8','AND with one',2,'>1@0 <−AND@10','_@0'],
    ['B9','Exchange AND inputs',2,'W01 <−AND@01','<−AND@01'],
    ['B10','Distribute AND over XOR',4,'_@3 <−XOR@10 <−AND@12','>+copy@23 W12 <−AND@10 <−AND@23 <−XOR@12'],
    ['B11','AND with zero',2,'>0@0 <−AND@10','_@0 <drop@1 >0@1'],
    ['B12','AND two copies',2,'>+copy@01 <−AND@01','_@1']
  ].map(row=>[...row,'',29]);
  const wires='Copy duplicates a classical bit. Drop deletes a bit without testing it. The states are Boolean constants and I₀ denotes the empty diagram.';
  const lafont=(id,name,family,scope,gates,page,reference,note,notation,rules,example)=>({
    id,paper:'lafont',name,family,scope,dim:'Bits',gates,page,reference,note,notation,rules,example,full:true
  });
  const maps='Boolean maps';
  return [comfort,iwamaDAC,
    lafont('lafont','Invertible linear circuits','Reversible','Linear permutations','SWAP, κ',12,'Theorem 6 · Figure 15',
      'Six relations present the invertible linear maps on any number of bits.',crossed,gl,'GL5'),
    lafont('lafontLinear','Linear maps with crossed addition',maps,'All binary linear maps','SWAP, κ, drop, 0',18,'Theorem 7',
      'The three laws of §3.2 and the six in Figure 15 present all linear maps over 𝔽₂, including maps between different widths.',
      crossed+' Drop deletes a bit without testing it.',[...lifters,...gl],'L1'),
    lafont('lafontAffine','Affine permutations with crossed addition','Reversible','Affine permutations','SWAP, κ, X',28,'Theorem 11',
      'Adding a bit flip and the three laws of §4.1 to Figure 15 presents all affine permutations over 𝔽₂.',
      crossed,[...affine,...gl],'A3'),
    lafont('lafontCopy','Linear maps with copying and XOR',maps,'All binary linear maps','SWAP, copy, drop, XOR, 0',10,'Theorem 5 · Figure 13',
      'The relations of Figure 13 present all linear maps over 𝔽₂, allowing arbitrary input and output widths.',wires,wiring,'F13'),
    lafont('lafontBoolean','Boolean maps with XOR and AND',maps,'All Boolean maps','SWAP, copy, drop, XOR, AND, 0, 1',28,'Theorem 10 · Figures 13 and 40',
      'The twelve laws of Figure 40 extend Figure 13 to all Boolean functions between bit registers.',wires,[...boolean,...wiring],'B10'),
    lafont('lafontSurj','Surjective linear maps',maps,'Binary linear surjections','SWAP, κ, drop',21,'Theorem 8',
      'The two deletion laws and Figure 15 present all surjective linear maps over 𝔽₂.',
      crossed+' Drop deletes a bit without testing it.',[...surj,...gl],'S2'),
    lafont('lafontInj','Injective linear maps',maps,'Binary linear injections','SWAP, κ, 0',21,'Dual of Theorem 8',
      'Transposing the two deletion laws gives the zero-input laws. With Figure 15 they present all injective linear maps over 𝔽₂.',
      crossed,[...inj,...gl],'J2')
  ];
})();
