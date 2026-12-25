'use strict';
(()=>{
  // Reuse a diagram only with the phase and arity convention of its source.
  function select(base,indices,fig,page){
    return indices.map(i=>{
      const r=copyRule(base,i);
      return {...r,ref:'Fig. '+fig+' · '+r.label,page};
    });
  }
  extendRules('isometries',select('qcsimplified',[1,2,3,4,5,6,7,8,9,10,11],4,9),{
    source:'Fig. 4',expected:14,summary:'L and M extend A–K*. The one-fresh-wire equation is a consequence of these rules.'});
  extendRules('ancillak',[
    ...select('isometries',[1,2],5,11),
    ...select('qcsimplified',[1,2,3,4,5,7,8,9,10],5,11)
  ],{source:'Fig. 5',expected:14,summary:'K² replaces the arbitrary-width family K*. L and M still apply.'});
  extendRules('channelk',[
    ...select('isometries',[1,2],6,14),
    ...select('qcsimplified',[3,4,5,6,7,8,9],6,14),
    copyRule('qcsimplified',10,{label:'J′',ref:'Fig. 6 · J′',page:14,
      right:'P(β₁) Rₓ(β₂) P(β₃)',b:'P(β₁)@0 Rₓ(β₂)@0 P(β₃)@0',
      note:'First solve J in Fig. 2 with Rₓ(t) = exp(−it/2) H P(t) H. '+qcEarlierEuler+' Then omit the overall phase and keep β₁, β₂ and β₃.'}),
    copyRule('ancillak',2,{ref:'Fig. 6 · K²',page:14,
      note:'Use K* from Fig. 2 at n = 2. A and B control exp(−it/2) H P(t) H on wires 1 and 2 respectively (Fig. 1). C controls P on wire 2. For real γ choose δ giving the same unitary matrix. '+qcShortRanges})
  ],{source:'Fig. 6',expected:16,summary:'The 15 axioms use discard in place of clean release. The measurement circuit is an example.'});

  // The two rounded boxes in each figure are alternatives. P₀ and S₊
  // already have permanent links because each is derived in the other variant.
  const clean=theoryById('ancillabounded').rules;
  clean[4][0]='P₀ · QC';
  clean[4][3]='In QC, a zero phase on one wire is the identity.';
  clean[4][4]='Fig. 5 · P₀';
  clean[5][0]='S₊ · QC′';
  clean[5][3]='In QC′, scalar angles add for all real a and b.';
  clean[5][4]='Fig. 5 · S₊';
  const group=(rows,tag)=>rows.map(r=>({...r,label:r.label+' · '+tag}));
  extendRules('ancillabounded',[
    ...select('exactqc',[1,3,5,6,7],5,11),
    ...group(select('exactqc',[8,9],5,11),'QC'),
    ...group(select('alternativeqc',[8,9],5,11),'QC′')
  ],{source:'Fig. 5',expected:15,summary:'Take the nine common rules and one group of three, marked QC or QC′.'});
  extendRules('channelbounded',[
    ...select('projectiveqc',[1,3,4,5],6,13),
    ...group(select('projectiveqc',[2,6,7],6,13),'QC'),
    ...group(select('alternativeqc',[8],6,13),'QC′'),
    copyRule('alternativeqc',9,{label:'E′ · QC′',ref:'Fig. 6 · E′',page:13,
      right:'P(β′₁) Rₓ(β′₂) P(β′₃)',b:'P(β′₁)@0 Rₓ(β′₂)@0 P(β′₃)@0',
      note:'For real a and c take β′₁, β′₂ and β′₃ from QC rule E at (a+π/2, π/2, c+π/2), as in §5. Omit the overall scalar.'})
  ],{source:'Fig. 6',expected:16,summary:'Use the eleven common rules with the three QC rules (14 in total) or the two QC′ rules (13 in total). Here Rₓ(t) = H P(t) H.'});

  // Delorme, Figures 10, 12 and 13. In this notation X(t) = H Z(t) H.
  const ext=(label,left,right,n,a,b,note,fig=10)=>({label,left,right,n,a,b,note,
    ref:'Fig. '+fig+' · '+label,page:({10:108,12:119,13:125})[fig]});
  const euler='Use the parameter map in Definition 3.6. X(t) = H Z(t) H.';
  extendRules('thesisextensions',[
    ext('p','S(2π)','I₀',0,'#S(2π)','','IQC and AQC keep global phases.'),
    ext('p+','S(a) S(b)','S(a+b)',0,'#S(a) #S(b)','#S(a+b)','Two scalar phases compose by addition.'),
    ext('z','Z(2π)','I₁',1,'Z(2π)@0','','A full turn on one wire.'),
    ext('hh','H H','I₁',1,'H0 H0','','Two Hadamards cancel.'),
    ext('h','H','S(−π/4) Z(π/2) X(π/2) Z(π/2)',1,'H0','#S(−π/4) Z(π/2)@0 X(π/2)@0 Z(π/2)@0','X(t) includes no phase compensation, so the scalar is explicit.'),
    ext('e','X(a) Z(b) X(c)','S(β₀) Z(β₁) X(β₂) Z(β₃)',1,'X(a)@0 Z(b)@0 X(c)@0','#S(β₀) Z(β₁)@0 X(β₂)@0 Z(β₃)@0',euler),
    ext('bg','CX₁₂ CX₂₁','SWAP CX₁₂',2,'CX01 CX10','W01 CX01','The crossing permutes the wires.'),
    ext('cx','CX₁₂ Z₁(t) CX₁₂','Z₁(t)',2,'CX01 Z(t)@0 CX01','Z(t)@0','The phase is on the control wire.'),
    ext('cz','H₂ CX₁₂ H₂','Z₁(π/2) Z₂(π/2) CX₁₂ Z₂(−π/2) CX₁₂',2,'H1 CX01 H1','Z(π/2)@0 Z(π/2)@1 CX01 Z(−π/2)@1 CX01','Both circuits implement controlled Z.'),
    copyRule('controlledonewire',2,{ref:'Fig. 10 · zₙ',page:108}),
    ext('w','CX₁₃ CX₂₃','CX₁₂ CX₂₃ CX₁₂',3,'CX02 CX12','CX01 CX12 CX01','The bounded presentations use this three-wire CNOT identity in place of zₙ.',12),
    ext('dh','H discard','discard',1,'H0 <Tr@0','<Tr@0','Discard is invariant under Hadamard.',13),
    ext('dz','Z(t) discard','discard',1,'Z(t)@0 <Tr@0','<Tr@0','Discard is invariant under a phase.',13),
    ext('hᵈⁱˢ','H','Z(π/2) X(π/2) Z(π/2)',1,'H0','Z(π/2)@0 X(π/2)@0 Z(π/2)@0','In DQC the global phase of h disappears.',13),
    ext('eᵈⁱˢ','X(a) Z(b) X(c)','Z(β₁) X(β₂) Z(β₃)',1,'X(a)@0 Z(b)@0 X(c)@0','Z(β₁)@0 X(β₂)@0 Z(β₃)@0',euler+' Drop the global phase.',13)
  ],{source:'Figs. 10, 12 and 13',expected:20,summary:'All three use iz, icx, z, hh, bg, cx and cz. IQC and AQC also use p, p+, h and e. Add zₙ for IQC or i and w for AQC. DQC adds w, d, dh, dz, dcx and the phase-free forms of h and e to the shared rules.'});
  const names={
    isometries:[3,...ruleNames.qcsimplified],
    ancillak:[3,...ruleNames.isometries,...[0,1,2,3,4,6,7,8,9].map(i=>ruleNames.qcsimplified[i])],
    channelk:[5,...ruleNames.isometries,...ruleNames.qcsimplified.slice(2,10),'Two-wire decomposition'],
    thesisextensions:[5,'Scalar period','Scalar addition','Phase period','Hadamard cancellation','Hadamard decomposition','Euler decomposition','CNOT and swap','Phase on a control','Controlled Z','Controlled phase period','Three-wire CNOT identity','Discard after Hadamard','Discard after a phase','Hadamard without scalar','Euler without scalar']
  };
  for(const [id,[offset,...entries]] of Object.entries(names))entries.forEach((v,i)=>ruleNames[id][i+offset]=v);
  for(const id of ['ancillabounded','channelbounded'])theoryById(id).rules.forEach((r,i)=>{
    const name=qcNames[r[0].split(' · ')[0]];
    if(name)ruleNames[id][i]=name;
  });
})();
