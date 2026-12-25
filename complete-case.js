'use strict';
// Ying, Zhou and Barthe, arXiv:2412.19463, §4.1 (pp. 11–12).
// The original links 1–5 point to Prop. 4.1(1,3,4,5) and Prop. 4.2(7).
// Keep the two unit laws, both tensor orders and all four distribution
// laws for quantum choice visible as individual equations.
(()=>{
  const t=theoryById('quantumcase');
  t.theorem='Propositions 4.1–4.3 · Theorem 4.1';
  const rows=[];
  const add=(ref,label,n,left,right,a,b,note,caption='')=>{
    rows.push({ref,label,n,left,right,a,b,note,caption,page:ref.startsWith('Prop. 4.3')?12:11});
  };
  const branch=':A@01 B@01';
  add('Prop. 4.1(2)','Exchange the branch labels',2,
    'Q(φ₀,φ₁)(A,B)','Q(φ₁,φ₀)(B,A)',branch,'B@01 :A@01',
    'Exchange the basis states together with their branches. Each basis state still selects the same operation.',
    'Shown in the computational basis.');
  add('Prop. 4.2(1)','Skip before a circuit',1,
    'skip → A','A','skip@0 A@0','A@0','The initial skip leaves the input unchanged.');
  add('Prop. 4.2(1)','Skip after a circuit',1,
    'A → skip','A','A@0 skip@0','A@0','The final skip leaves the output unchanged.');
  add('Prop. 4.2(2)','Identity gate',1,
    'I[q]','skip','I@0','','A bare wire denotes skip on this register.');
  add('Prop. 4.2(3)','Fuse successive gates',1,
    'U[q] → V[q]','(VU)[q]','U@0 V@0','VU@0',
    'Use the same register for both gates. Their matrix product VU must belong to the basic gate set.');
  for(const reversed of [false,true]){
    add('Prop. 4.2(4)',reversed?'Tensor product from the lower gate first':'Tensor product from the upper gate first',2,
      reversed?'V[r] → U[q]':'U[q] → V[r]','(U ⊗ V)[q,r]',
      reversed?'V@1 | U@0':'U@0 | V@1','&U⊗V@01',
      'The registers q and r are disjoint and the basic gate set contains U ⊗ V.');
  }
  add('Prop. 4.2(5)','Commute disjoint circuits',2,
    'A → B','B → A','A@0 | B@1','B@1 | A@0',
    'The circuits share no variables. They may each act on several wires.');
  add('Prop. 4.2(6)','Regroup successive circuits',1,
    '(A → B) → C','A → (B → C)','A→B@0 C@0','A@0 B→C@0',
    'An arrow inside a box records the order of the grouped operations.');
  const both=':A@01 B@01 :C@01 D@01',fused=':A→C@01 B→D@01';
  const before=':T→A@01 T→B@01',after=':A→T@01 B→T@01';
  const target='T acts only on the data register. The guard q stays untouched.';
  add('Prop. 4.2(8)','Distribute a preceding circuit',2,
    'T → Qq(A,B)','Qq(T → A,T → B)','T@1 '+branch,before,target);
  add('Prop. 4.2(8)','Distribute a following circuit',2,
    'Qq(A,B) → T','Qq(A → T,B → T)',branch+' T@1',after,target);
  add('Eq. (13)','Merge operations with the same guard',2,
    'Cφ(A → B)','Cφ(A) → Cφ(B)','A→B@01','A@01 B@01',
    'Cφ acts only in the sector |φ⟩ of the guard register. Every other sector acts as skip.',
    'Shown for a single guard qubit and |φ⟩ = |1⟩.');
  add('Eq. (14)','Split a case into individual tests',2,
    'Qφ(A[1],…,A[d])','Cφ[1](A[1]) → ⋯ → Cφ[d](A[d])','&Q(A,B)@01',branch,
    'The d basis states of the guard give pairwise orthogonal tests. Each test performs its own branch and skips all the others.',
    'Shown for the two computational basis states, with A and B as the branches.');
  add('Prop. 4.3(1)','Move a bit flip through a choice',2,
    'X[q] → Qq(A,B)','Qq(B,A) → X[q]','X0 '+branch,':B@01 A@01 X0',
    'Moving X from before to after the test exchanges the two branches.');
  add('Prop. 4.3(1)','Move a basis change through a choice',2,
    'U[q] → Qψ(A,B)','Qφ(A,B) → U[q]','U@0 &Qψ(A,B)@01',branch+' U@0',
    'On the guard, U maps |φᵢ⟩ to |ψᵢ⟩ up to an individual phase for each i.',
    'The diagram uses the computational basis for φ.');
  for(const pre of [true,false]){
    const choice=pre?'pre-choice':'post-choice';
    const coin=word=>pre?'V@0 | '+word:word+' | V@0';
    const wrap=word=>pre?'V[q] → '+word:word+' → V[q]';
    add('Prop. 4.3(2)','Compose with a '+choice,2,
      wrap('Qq(A,B) → Qq(C,D)'),wrap('Qq(A → C,B → D)'),coin(both),coin(fused),
      'Both tests use the same guard basis. V acts only on q.');
    add('Prop. 4.3(3)','Distribute before a '+choice,2,
      'T → '+wrap('Qq(A,B)'),wrap('Qq(T → A,T → B)'),'T@1 | '+coin(branch),coin(before),target);
    add('Prop. 4.3(3)','Distribute after a '+choice,2,
      wrap('Qq(A,B)')+' → T',wrap('Qq(A → T,B → T)'),coin(branch)+' | T@1',coin(after),target);
  }
  extendRules('quantumcase',rows,{source:'Propositions 4.1–4.3 and equations (13)–(14)',expected:26,
    summary:'The upper wire guards each two-wire choice. A pre-choice applies V to the guard before the test and a post-choice applies it afterwards. Arrows run in circuit order.'});
})();
