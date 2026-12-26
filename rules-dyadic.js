'use strict';
// Makary, arXiv:2612.09396, §§3–4, Fig. 3. Each Fᵣ diagram represents
// one schema with k possible arities. Time runs from left to right.
// Feng, Xiong and Li, arXiv:2607.19059, §III.A, Rules 1–5 (without ancillas).
const dyadicAdd=(()=>{
  const common=[
    ['F₁','Rotation period',1,'Rₖᵐ@0','','For k ≥ 2, put m = 2ᵏ, ζ = exp(2πi/m) and Rₖ = diag(1, ζ).',6],
    ['B1','Trade a CNOT for a swap',2,'CX10 CX01','CX01 W01','The crossing is a structural wire permutation.',6],
    ['B2','Move a phase on the control',2,'Rₖ@0 CX01','CX01 Rₖ@0','',6],
    ['T1','Reverse a CNOT cascade',3,'CX01 CX12 CX02','CX12 CX01','',6],
    ['Fᵣ','Reduce a parity phase',3,'P012','R₂³@0 R₂³@1 R₂³@2 P01 P01 P01 P02 P02 P02 P12 P12 P12',
      'Shown for k = 2 and r = 3. Joined squares apply Rₖ to the parity of the marked wires. For each 2 ≤ r ≤ k + 1, set d = 2ᵏ⁻ʳ⁺¹. Replace d copies of the r-wire parity phase by 2ᵏ − d copies on each nonempty proper subset, in order of increasing size, then lexicographically.',6]
  ];
  const affine=[
    ['D0','Scalar period',0,'#ζᵐ','','The scalar ζ acts on zero wires. Here m = 2ᵏ.',6],
    ['DX','Cancel two flips',1,'X0 X0','','',6],
    ['DXR','Extract a scalar',1,'Rₖ@0 X0 Rₖ@0 X0','#ζ','The scalar ζ multiplies the one-wire identity.',6],
    ['BX','Propagate a flip on the control',2,'CX01 X0 CX01','X0 X1','',6]
  ];
  const dyadic={
    paper:'dyadic',family:'CNOT-dihedral',dim:'Qubits',scope:'All widths',full:true,page:6,figure:3,
    notation:'For k ≥ 2, let m = 2ᵏ, ζ = exp(2πi/m) and Rₖ = diag(1, ζ). To apply a parity phase, use CNOTs from the selected wires above the last selected wire into it, in order from top to bottom. Apply Rₖ there and reverse the CNOTs. A power applies to the whole parity phase. Fᵣ gives one equation for each r from 2 to k + 1.'
  };
  return [
    {...dyadic,id:'dyadic',name:'Dyadic CNOT-dihedral',gates:'CX, Rₖ',rules:common,
      note:'With structural wire permutations and no ancillas, these k + 4 equations form a minimum complete presentation for exact equality at all widths.'},
    {...dyadic,id:'dyadicx',name:'Dyadic CNOT-dihedral with X',gates:'X, CX, Rₖ, ζ',rules:[...common,...affine],
      note:'The affine presentation adds four equations for X and the scalar ζ. With structural wire permutations and no ancillas, the minimum is k + 8 equations for exact equality at all widths.'},
    {id:'fengrefined',paper:'fengrefined',name:'Mixed-polarity Toffoli · refined rules',family:'Reversible',dim:'Bits',
      gates:'Mixed-polarity Toffoli',scope:'All widths',full:true,page:3,theoremPage:5,reference:'Theorem 1',
      note:'Five rules are complete at all widths without ancillas. Rules 1–4 agree with Feng and Li. The new Rule 5 replaces negative controls using X gates.',
      notation:'A gate flips its target when all filled controls are 1 and all open controls are 0. A gate may have any number of controls, including none. The circuits are equal when they induce the same permutation of bit strings.',
      rules:[
        ['1','Cancel two identical gates',3,'CoX012 CoX012','','Any mixed-polarity controlled flip is its own inverse.',3],
        ['2','Combine complementary controls',3,'CoX012 CCX012','CX02','The two gates differ only in the polarity of one control. Remove that control from the combined gate.',3],
        ['3','Commute incompatible controls',3,'CoX012 oCX021','oCX021 CoX012','A shared control has opposite polarities in the two gates.',3],
        ['4','Exchange target and control',3,'CX12 CX21 CX12 CoX021','CoX012 CX12 CX21 CX12',
          'Three CNOTs swap two bits. Moving a gate across the swap exchanges its target and its control on those bits. The control can have either polarity. All other controls stay fixed.',3],
        ['5','Replace negative controls',4,'CooX0123','X1 X2 CCCX0123 X1 X2',
          'Flip every negative control before and after the corresponding all-positive gate. Here the two middle controls are negative.',3]
      ]}
  ];
})();

// Rule 6 has two choices of initialisation. Dropping a classical bit is
// different from projecting onto 0.
const refined=dyadicAdd.find(s=>s.id==='fengrefined');
dyadicAdd.push({...refined,id:'fengancilla',name:'Mixed-polarity Toffoli with ancillas and garbage',
  scope:'Fixed inputs and discarded outputs',reference:'Theorem 2',theoremPage:9,
  note:'Rules 1–5 together with 6–11 connect circuits computing the same Boolean function on their primary outputs. Specified ancillary inputs are fixed. Garbage outputs are ignored.',
  notation:'An open control tests 0 and a filled control tests 1. The input labels in Rules 6–10 specify the bit value at this boundary. Drop forgets the target bit in Rule 11.',
  rules:[...refined.rules,
    ['6a','Flip a zero input',1,'>0@0 X0','>1@0','X exchanges the two possible fixed input values.',6],
    ['6b','Flip a one input',1,'>1@0 X0','>0@0','',6],
    ['7','Remove a satisfied negative control',3,'>0@0 oCX012','>0@0 CX12','The chosen negative control is fixed at 0. Keep all other controls.',6],
    ['8','Remove a gate blocked by zero',3,'>0@0 CCX012','>0@0','At least one positive control is fixed at 0.',6],
    ['9','Remove a gate blocked by one',3,'>1@0 oCX012','>1@0','At least one negative control is fixed at 1.',6],
    ['10','Remove a satisfied positive control',3,'>1@0 CCX012','>1@0 CX12','The chosen positive control is fixed at 1. Keep all other controls.',6],
    ['11','Remove a gate targeting garbage',3,'CoX012 <drop@2','<drop@2','The target is discarded immediately. The controls are unchanged.',6]
  ]});
