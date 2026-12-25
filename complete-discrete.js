'use strict';
// Amy, Ross and Wesley (arXiv:2407.11152v3), Figs. 4, 7 and 8.
// Corrections and the extra relation r_K follow EquaCert, §5.1 and Table 2.
// Agda/Examples/Groups/CCX+H-3qubit-RS/Syntactics.agda gives R₂⁺.
// Keep the paper's factor order, as in the original Figure 8 drawings.
// Each factor is symmetric, so left-to-right time transposes both sides.
(()=>{
  const s=moreSets.find(set=>set.id==='tofhad');
  const K='H1 H2', J='H0 H1';
  const base=[
    ['Convert CNOT to CZ','CZ01',K+' CX01 '+K],
    ['Flip the CNOT target','X1','CX01 X0 CX01 X0'],
    ['Recover Z on the control','Z0','CZ01 CX01 CZ01 CX01'],
    ['Exchange X and Z','Z1',K+' X1 '+K],
    ['Remove one Toffoli control','CX20','X1 CCX120 X1 CCX120'],
    ['Route through the first wire','CX21','CX20 CX01 CX20 CX01'],
    ['Reverse the lower CNOT','CX12',K+' CX21 '+K],
    ['Swap the lower wires','W12','CX12 CX21 CX12'],
    ['Move the CNOT target','CX02','W12 CX01 W12'],
    ['Swap the outer wires','W02','CX02 CX20 CX02'],
    ['Move the Hadamard pair',J,'W02 '+K+' W02'],
    ['Reverse the upper CNOT','CX10',J+' CX01 '+J],
    ['Swap the upper wires','W01','CX01 CX10 CX01'],
    ['Move the Toffoli target to the middle','CCX021','W01 CCX120 W01'],
    ['Move X to the bottom wire','X2','W02 X0 W02'],
    ['Move Z to the bottom wire','Z2','W02 Z0 W02'],
    ['Reverse a controlled CNOT','CCX012',K+' CCX021 '+K],
    ['Move CZ to the outer wires','CZ02','W12 CZ01 W12'],
    ['Move CZ to the lower wires','CZ12','W01 CZ02 W01'],
    ['Swap with CZ and paired Hadamards','W12',Array(3).fill('CZ12 '+K).join(' ')],
    ['Cancel two bit flips','X0 X0',''],
    ['Cancel two CNOTs','CX01 CX01',''],
    ['Cancel the lower Hadamard pairs',K+' '+K,''],
    ['Cancel two Toffolis','CCX120 CCX120',''],
    ['Cancel the upper Hadamard pairs',J+' '+J,''],
    ['Disjoint CNOT and bit flip','CX12 | X0','X0 | CX12'],
    ['Disjoint bit flip and Hadamard pair','X0 | '+K,K+' | X0'],
    ['Move X to the middle wire','X1','W01 X0 W01'],
    ['Exchange the outer CNOT wires','CX20','W02 CX02 W02'],
    ['Move the first CNOT control','CX12','W01 CX02 W01'],
    ['Move the outer CNOT target','CX21','W01 CX20 W01'],
    ['Exchange the outer Toffoli wires','CCX012','W02 CCX120 W02'],
    ['Exchange the lower Toffoli wires','CCX012','W12 CCX021 W12',
      'Correction to (33). Both swaps act on the lower pair of wires.'],
    ['Move Z to the middle wire','Z1','W01 Z0 W01'],
    ['Exchange paired Hadamards',J,'W01 '+J+' W01'],
    ['Common target of Toffoli and CNOT','CCX120 CX10','CX10 CCX120'],
    ['Flip the Toffoli target','X0 CCX120','CCX120 X0'],
    ['Flip the upper CNOT target','X0 CX10','CX10 X0'],
    ['Overlapping Hadamard pairs',J+' | '+K,K+' | '+J],
    ['Overlapping CZ gates','CZ01 CZ12','CZ12 CZ01'],
    ['Slide Z through a Hadamard pair',J+' | Z0','X0 | '+J],
    ['Flip a Toffoli control','X0 CCX012','CCX012 CX12 X0'],
    ['Propagate CZ through CNOT','CX01 CZ12','CZ12 CZ02 CX01'],
    ['Act on the Toffoli controls','CX12 CCX120','CCX120 CX10 CX12'],
    ['CNOT into a Toffoli control','CCX120 CX01','CX01 CCX021 CCX120 CCX021'],
    ['Alternating Toffolis','CCX012 CCX021','CCX021 CCX012 CCX021 CCX012']
  ].map(([label,a,b,note],i)=>[String(i+1),label,3,a,b,note,8]);

  // Fig. 7 uses basis-state indices. Draw short aliases using open and
  // closed controls. Keep the longest permutations as labelled blocks.
  const lo='oH01 oH02',hi='CH01 CH02';
  const m0='X2 ooZ012 X2',m4='ooZ120';
  const T=['ooX012','oCX012 oCX021 oCX012','oCX012',
    'X0 X2 CCX012 X0 CCX120 CCX021 CCX120 X0 CCX012 X2 X0',
    'CoX012','CCX012 CCX021 CCX012','CCX012'];
  // Words in ordinary gates for the verification script, using the
  // transposition recursion and conjugation from §§5.3 and 5.6.
  const swap=(i,j)=>i===j?'':i+1===j?T[i]:[T[i],swap(i+1,j),T[i]].join(' ');
  function onLevels(indices){
    const p=[...indices].map((j,i)=>swap(i,Number(j))).filter(Boolean);
    return [...p,lo,...p.reverse()].join(' ');
  }
  s.expansions={
    '|':'','&X[34]@012':T[3],'&M[0]@012':m0,
    '&K[1345]@012':onLevels('1345'),'&K[2345]@012':onLevels('2345'),
    '&K[0124]@012':onLevels('0124'),'&Ω@012':[hi,lo,T[3],lo,hi].join(' ')
  };
  const extension=[];
  function law(code,label,a,b,note){
    extension.push([String(code),label,3,a,b,note,12]);
  }
  const adjacent=i=>i===3?'&X[34]@012':T[i];
  const commute=(code,label,a,b,note)=>law(code,label,a+' '+b,b+' '+a,note);
  law(83,'Cancel two signs at |000⟩',m0+' '+m0,'',
    'M[0] changes the sign of |000⟩. The corrected expansion flips all three bits around CCZ.');
  law(84,'Cancel two controlled Hadamard pairs',lo+' '+lo,'');
  for(let i=1;i<=6;i++){
    commute(84+i,'Exchange levels '+i+' and '+(i+1)+' past the sign',adjacent(i),m0,
      i===3?'X[34] interchanges |011⟩ and |100⟩.':undefined);
  }
  for(let i=4;i<=6;i++)commute(87+i,'Exchange levels '+i+' and '+(i+1)+' past the pair',adjacent(i),lo);
  commute(94,'Sign at |100⟩ and controlled pair',m4,lo);
  commute(95,'Signs at |000⟩ and |100⟩',m0,m4);
  commute(96,'Complementary controlled pairs',lo,hi);
  law(97,'Move the exchange of levels 0 and 1',T[0]+' '+lo,lo+' oCX021 ooZ012 oCZ012',
    'Correction to (97). The exchange after the Hadamards swaps levels 1 and 3. The signs act at 1 and 3.');
  law(98,'Move the exchange of levels 1 and 2',T[1]+' '+lo,
    ['&M[0]@012',lo,'&M[0]@012',lo,'&M[0]@012'].join(' '),'M[0] changes the sign of |000⟩.');
  law(99,'Move the exchange of levels 2 and 3',T[2]+' '+lo,lo+' oCX021');
  law(100,'Overlapping four-level Hadamard pairs',lo+' &K[1345]@012','&K[2345]@012 &K[0124]@012',
    'Correction to (100). Each K acts as H ⊗ H on the four indicated levels, in order, and fixes the others.');
  law(101,'Signed exchange of levels 0 and 4',
    ['&M[0]@012',m4,'ooX120','&Ω@012','ooX120',m4,'&M[0]@012'].join(' '),'&Ω@012',
    'Ω = K[4567] K[0123] X[34] K[0123] K[4567]. The signs act at levels 0 and 4.');
  law('rK','Split a Hadamard pair',K,'X0 '+lo+' X0 '+lo,
    'EquaCert §5.1 restores this equation from §5.5 of the paper. The two branches apply H ⊗ H for opposite control values.');

  // Explicit column boundaries keep disjoint commutations visible.
  const last=s.rules.map(row=>{
    const [code,label]=row;
    if(code==='102')return [code,label,3,'H2 | X0','X0 | H2'];
    if(code==='103')return [code,label,3,'H2 | CX01','CX01 | H2'];
    if(code==='104')return [code,label,3,row[3],[J,K,'CCZ012',K,J,'H2'].join(' | ')];
    if(code==='106')return [code,label,3,'H2 | '+K,K+' | H2'];
    return row;
  });
  s.rules=[...base,...extension,...last];
  const expected=[...Array.from({length:46},(_,i)=>String(i+1)),
    ...Array.from({length:19},(_,i)=>String(i+83)),'rK',...Array.from({length:7},(_,i)=>String(i+102))];
  s.full=s.rules.length===expected.length&&s.rules.every((r,i)=>r[0]===expected[i]);
  s.note='Figures 4, 7 and 8 supply the three layers. EquaCert corrects (33), (97) and (100) and restores r_K. The intervening numbers (47)–(82) belong to auxiliary presentations.';
  s.notation='Read from left to right, transposing both matrix products in the paper. Wires 0, 1, 2 run from top to bottom. Basis levels are numbered 0–7 in binary, with the top bit most significant. X[ab] exchanges levels a and b. M[a] negates level a. K[abcd] applies H ⊗ H on those four levels in order.';
  editionNotes.tofhad=['Theorem 6.3','On three qubits the corrected presentation has 73 relations. The seven laws of Figure 8 extend the paired-Hadamard theory of Figures 4 and 7, with r_K restored as in EquaCert §5.1.',
    'Open controls test 0. K is a pair of Hadamards. Bracketed digits identify computational basis states, numbered from 0 to 7.'];
})();

// Clément, arXiv:2602.06644, Fig. 4 (also LIPIcs.LICS.2026.28, p. 28:9).
// Swaps are structural. Keep the four existing URLs for (5), (7), (10),
// and (13), including the exact order of the controls in Figure 4.
(()=>{
  const t=theoryById('realch');
  t.rules[1][1]='C₁(H) C₀(H)';
  addArt('realch',2,2,'CH01 oH01','H1');
  const repeat=(word,n)=>Array(n).fill(word).join(' ');
  const pp=repeat('CH12 H1 Z2',3)+' W12';
  const laws=[
    [1,'Hadamard cancellation','H²','I₁',1,'H0 H0',''],
    [2,'Pauli Z cancellation','Z²','I₁',1,'Z0 Z0',''],
    [3,'Eight Hadamard–Z pairs','(H Z)⁸','I₁',1,repeat('H0 Z0',8),'',
      'The eighth power restores the exact sign.'],
    [4,'Controlled Z cancellation','CZ²','I₂',2,'CZ01 CZ01',''],
    [6,'Complementary Z gates','C₁(Z) C₀(Z)','I₁ ⊗ Z',2,'CZ01 oZ01','Z1',
      'The two polarities cover both values of the control.'],
    [8,'Swap from CZ and Hadamards','SWAP','(CZ (H ⊗ H))³',2,'W01',repeat('CZ01 H0 H1',3)],
    [9,'Exchange CZ wires','CZ SWAP','SWAP CZ',2,'CZ01 W01','W01 CZ01'],
    [11,'Slide a controlled Hadamard','CH H₁ Z₁ CH H₁','H₁ Z₁ CH H₁ CH',2,
      'CH01 H0 Z0 CH01 H0','H0 Z0 CH01 H0 CH01','The single-qubit gates act on the control.'],
    [12,'Overlapping controlled Z gates','CZ₁₂ CZ₂₃','CZ₂₃ CZ₁₂',3,
      'CZ01 CZ12','CZ12 CZ01'],
    [14,'Exchange the two controls','(CH₂₃ CZ₁₃)²','(CH₁₃ CZ₂₃)²',3,
      repeat('CH12 CZ02',2),repeat('CH02 CZ12',2),'The lower wire is the common target.'],
    [15,'Square a doubly controlled ZX','(CH₂₃ CZ₁₃)⁴','CZ₁₂',3,
      repeat('CH12 CZ02',4),'CZ01','The resulting phase acts only on the two controls.'],
    [16,'Slide an open-controlled Z past the phase sequence','C₀(Z)₁₃ CH₂₃ CZ₁₃ CH₂₃','CH₂₃ CZ₁₃ CH₂₃ C₀(Z)₁₃',3,
      'oZ02 CH12 CZ02 CH12','CH12 CZ02 CH12 oZ02'],
    [17,'Slide an open-controlled Z past nested controls','C₀(Z)₁₃ CH₂₃ CH₁₂ CH₂₃','CH₂₃ CH₁₂ CH₂₃ C₀(Z)₁₃',3,
      'oZ02 CH12 CH01 CH12','CH12 CH01 CH12 oZ02'],
    [18,'Change basis from CZ to CH','CZ₁₂ (I ⊗ P ⊗ P)','(I ⊗ P ⊗ P) CH₁₂',3,
      'CZ01 '+pp,pp+' CH01','The three rounds on the lower wires and their final swap implement P ⊗ P as defined in §2.2.'],
    [19,'Z on the extra wire','Zₙ Λⁿ⁻¹(−I)','Λⁿ⁻¹(−I) Zₙ',5,
      'Z4 −I@01234','−I@01234 Z4',
      'The controlled −I is the recursive circuit of Definition 2.4. It changes the sign when all n − 1 controls are set, independently of the bottom wire.',
      'Shown for n = 5. The equation applies at each width n ≥ 5.']
  ].map(([i,label,left,right,n,a,b,note,caption])=>({label,left,right,n,a,b,note,caption,ref:'Fig. 4 ('+i+')',page:5}));
  extendRules('realch',laws,{source:'Fig. 4',expected:19,
    summary:'All 19 equations of Figure 4 are shown. The reference links give the original equation numbers.'});
})();
