'use strict';
// Time flows to the right. The order of the pre-existing deep links is fixed.
// A split or merge changes the number of open ports. Unused lanes are padding.
(() => {
  function group(ref,page,rows) {
    return rows.map(([label,left,right,n,a,b,note='',where]) =>
      ({label,left,right,n,a,b,note,page,ref:where?ref+' · '+where:ref}));
  }
  // Two copies and a middle swap supply the four edges of K₂,₂.
  const square=(split,merge)=>'>+'+split+'@01 >+'+split+'@23 W12 <−'+merge+'@01 <−'+merge+'@23';
  const narrow=(merge,split)=>'<−'+merge+'@01 >+'+split+'@01 _@23';

  // de Felice & Coecke, arXiv:2204.12985. Count the two counits
  // and the two units separately. The two weight laws already have URLs.
  // Replace the padded two-mode encoding by genuine 1→2 and 2→1
  // nodes. These retain their arities under the bosonic interpretation.
  localArt.set(theoryById('cvpaths').rules[0],{
    n:2,a:'>+δ@01 w(a)@0 w(b)@1 <−μ@01',b:'w(a+b)@0 _@1'
  });
  extendRules('cvpaths',group('Fig. 1',4,[
    ['Path bialgebra','δ ∘ μ','(μ ⊕ μ) ∘ (I ⊕ σ ⊕ I) ∘ (δ ⊕ δ)',4,
      narrow('μ','δ'),square('δ','μ'),'δ splits a path, μ merges paths and σ exchanges two neighbouring paths.'],
    ['Split a zero input','δ ∘ η','η ⊕ η',2,'>0@0 >+δ@01','>0@0 >0@1','η supplies the zero coordinate.'],
    ['Close a zero input','ε ∘ η','I₀',1,'>0@0 <drop@0','#I₀ _@0','ε drops a coordinate. I₀ is the empty diagram.'],
    ['Drop a sum','ε ∘ μ','ε ⊕ ε',2,'<−μ@01 <drop@0','<drop@0 <drop@1'],
    ['Drop the first branch','(ε ⊕ I) ∘ δ','I',2,'>+δ@01 <drop@0','_@0'],
    ['Drop the second branch','(I ⊕ ε) ∘ δ','I',2,'>+δ@01 <drop@1','_@1'],
    ['Zero on the first input','μ ∘ (η ⊕ I)','I',2,'>0@0 <−μ@10','_@0'],
    ['Zero on the second input','μ ∘ (I ⊕ η)','I',2,'>0@1 <−μ@01','_@1'],
    ['Reassociate splits','(δ ⊕ I) ∘ δ','(I ⊕ δ) ∘ δ',3,'>+δ@12 >+δ@10','>+δ@01 >+δ@12'],
    ['Reassociate merges','μ ∘ (μ ⊕ I)','μ ∘ (I ⊕ μ)',3,'<−μ@10 <−μ@12','<−μ@12 <−μ@01'],
    ['Exchange the outputs','σ ∘ δ','δ',2,'>+δ@01 W01','>+δ@01'],
    ['Exchange the inputs','μ ∘ σ','μ',2,'W01 <−μ@01','<−μ@01'],
    ['Split a weighted path','δ ∘ w(x)','(w(x) ⊕ w(x)) ∘ δ',2,'w(x)@0 >+δ@01','>+δ@01 w(x)@0 w(x)@1'],
    ['Merge equally weighted paths','μ ∘ (w(y) ⊕ w(y))','w(y) ∘ μ',2,'w(y)@0 w(y)@1 <−μ@01','<−μ@01 w(y)@0'],
    ['Weight after zero','w(x) ∘ η','η',1,'>0@0 w(x)@0','>0@0'],
    ['Weight before dropping','ε ∘ w(y)','ε',1,'w(y)@0 <drop@0','<drop@0'],
    ['Zero weight','w(0)','η ∘ ε',1,'w(0)@0','<drop@0 >0@0'],
    ['Unit weight','w(1)','I',1,'w(1)@0','']
  ]),{source:'Fig. 1',expected:20});

  extendRules('cvqpath',group('Fig. 2',9,[
    ['Single photon weight','⟨1| w(r) |1⟩','r',1,'>1@0 w(r)@0 <1@0','#r _@0',
      'In the bosonic interpretation w(r) multiplies the n-photon state by rⁿ. The zero and drop maps from Path become the vacuum state and effect.'],
    ['Vacuum detector on one photon','⟨0|1⟩','0',1,'>1@0 <0@0','#0 _@0'],
    ['One-photon detector on vacuum','⟨1|0⟩','0',1,'>0@0 <1@0','#0 _@0'],
    ['Branch a photon','δ |1⟩','|0,1⟩ + |1,0⟩',2,'>1@0 >+δ@01','>01+10@01','The joint output is an unnormalised sum.'],
    ['Branch a detector','⟨1| μ','⟨0,1| + ⟨1,0|',2,'<−μ@01 <1@0','<01+10@01','The joint detector is the sum of the two indicated effects.'],
    ['Normalise a number state','√(n!) |n⟩','μₙ |1⟩⊗ⁿ',2,'#√2 >2@0 _@1','>1@0 >1@1 <−μ@01',
      'Merge n single photons to obtain √(n!) |n⟩. The diagram shows n = 2.'],
    ['Normalise a number detector','√(n!) ⟨n|','⟨1|⊗ⁿ δₙ',2,'#√2 <2@0 _@1','>+δ@01 <1@0 <1@1',
      'Splitting and detecting one photon on each of n paths gives √(n!) ⟨n|. The diagram shows n = 2.']
  ]),{source:'Figs. 1–2 and two amplitude examples',inherit:['cvpaths'],expected:29,
    summary:'Two examples precede the seven QPath equations and the twenty inherited Path equations. The split δ and merge μ have the bosonic interpretation of §4.'});

  // Clément et al., arXiv:2204.11787. Figure 5 is directed,
  // so all side conditions refer to the displayed left-to-right orientation.
  extendRules('cvpprs',group('Fig. 5',9,[
    ['Reduce the splitter angle','B(ψ)','B(ψ mod 2π)',2,'B(ψ)@01','B(ψ′)@01',
      'Take ψ outside [0,2π) and reduce to ψ′ in that interval.','(29)'],
    ['Combine phases','P(φ₂) P(φ₁)','P(φ₁+φ₂)',1,'P(φ₁)@0 P(φ₂)@0','P(φ₁+φ₂)@0',
      'Both input angles lie in (0,2π).','(30)'],
    ['Remove the zero phase','P(0)','I',1,'P(0)@0','','','(31)'],
    ['Move a phase off the lower input','B(θ) P₂(φ)','P₁(φ) P₂(φ) B(θ) P₁(−φ)',2,
      'P(φ)@1 B(θ)@01','P(−φ)@0 B(θ)@01 P(φ)@0 P(φ)@1','Take 0 < θ < π and 0 < φ < 2π.','(33)'],
    ['Transfer a phase across a full exchange','B(π/2) P₁(φ)','P₂(φ) B(π/2)',2,
      'P(φ)@0 B(π/2)@01','B(π/2)@01 P(φ)@1','Take 0 < φ < 2π.','(34)'],
    ['Reflect a splitter angle','B(θ) P₁(φ)','P₂(π) B(π−θ) P₁(φ−π)',2,
      'P(φ)@0 B(θ)@01','P(φ−π)@0 B(π−θ)@01 P(π)@1','Take π ≤ φ < 2π and 0 < θ < π with θ ≠ π/2.','(35)'],
    ['Subtract a half turn','B(θ)','P₁(π) P₂(π) B(θ−π)',2,
      'B(θ)@01','B(θ−π)@01 P(π)@0 P(π)@1','Take π ≤ θ < 2π.','(36)'],
    ['Reverse the splitter triangle','B₁₂(θ₃) P₁(φ₂) B₂₃(θ₂) P₂(φ₁) B₁₂(θ₁)',
      'P₁(β₄) P₂(β₅) P₃(β₆) B₂₃(α₃) P₂(β₃) B₁₂(α₂) P₁(β₂) B₂₃(α₁) P₂(β₁)',3,
      'B(θ₁)@01 P(φ₁)@1 B(θ₂)@12 P(φ₂)@0 B(θ₃)@01',
      'P(β₁)@1 B(α₁)@12 P(β₂)@0 B(α₂)@01 P(β₃)@1 B(α₃)@12 P(β₄)@0 P(β₅)@1 P(β₆)@2',
      'Inputs are arbitrary. Either phase gate may be absent. Match the same unitary with α₁–α₃ and β₁–β₃ in [0,π), β₄–β₆ in [0,2π). Set βᵢ = 0 for αᵢ = 0 or π/2. If α₂ = 0, set α₁ = 0 (Lemma 11).','(37)'],
    ['Reduce two adjacent splitters','B(θ₂) P₁(φ) B(θ₁)','P₁(β₂) P₂(β₃) B(α₁) P₁(β₁)',2,
      'B(θ₁)@01 P(φ)@0 B(θ₂)@01','P(β₁)@0 B(α₁)@01 P(β₂)@0 P(β₃)@1',
      'Inputs are arbitrary. The phase gate may be absent. Match the same unitary with α₁, β₁ in [0,π) and β₂, β₃ in [0,2π). Set β₁ = 0 for α₁ = 0 or π/2 (Lemma 10).','(38)']
  ]),{source:'Fig. 5, equations (28)–(38)',expected:11,
    summary:'Apply these eleven rules from left to right with the given angle restrictions.'});

  // Booth, Carette & Comfort. G is grey, W white, and T(a) the
  // flexsymmetric square box. White fusion has a white centre node.
  extendRules('cvlagrangian',[
    ...group('Def. 55',38,[
      ['White fusion','W(c,d) ∘ W(0,0) ∘ W(a,b)','W(a+c,b+d)',1,
        'W(a,b)@0 W(0,0)@0 W(c,d)@0','W(a+c,b+d)@0',
        'The unlabelled binary white spider lies on the joining edge. Other legs survive the fusion.','Fusion'],
      ['Grey–white bialgebra','δG ∘ μW','(μW ⊗ μW) ∘ (I ⊗ σ ⊗ I) ∘ (δG ⊗ δG)',4,
        narrow('W','G'),square('G','W'),'Unlabelled spiders carry the pair (0,0).','Bigebra'],
      ['Copy a white point','δG |W(a,0)⟩','|W(a,0)⟩ ⊗ |W(a,0)⟩',2,
        '>W(a,0)@0 >+G@01','>W(a,0)@0 >W(a,0)@1','','Copy'],
      ['Close two points','⟨W(c,d)|G(a,0)⟩','G₀',1,
        '>G(a,0)@0 <W(c,d)@0','#G₀ _@0','G₀ denotes a grey spider with no legs.','One'],
      ['Remove the grey scalar','G₀','1',0,'#G₀','#1','The empty diagram is the unit scalar.','One'],
      ['Cancel two white spiders','W(0,0)²','I',1,'W(0,0)@0 W(0,0)@0','','','Id'],
      ['Inconsistent scalar','W₀(1,0) ⊗ |W⟩','W₀(1,0) ⊗ |G⟩',1,
        '#W₀(1,0) >W@0','#W₀(1,0) >G@0','Both sides are empty relations because the disconnected zero-leg white spider imposes 0 = 1.','Zero'],
      ['Expand a square box','T(a)','G(0,−a) μW (G(0,−a) ⊗ |G(0,a)⟩)',2,
        'T(a)@0 _@1','G(0,−a)@0 >G(0,a)@1 <−W@01 G(0,−a)@0',
        'Use the expansion in Eq. (27). For a ≠ 0, T(a) sends (z,x) to (ax,−z/a). T(0) relates (0,x) to (0,x′) for arbitrary x and x′, with no other pairs.','Box'],
      ['Multiply box labels','T(b) T(1) T(a)','T(−ab)',1,
        'T(a)@0 T(1)@0 T(b)@0','T(−ab)@0','The intervening box is the symplectic Fourier transform.','Times'],
      ['Add box labels','μG (T(a) ⊗ T(b)) δG','T(a+b)',2,
        '>+G@01 T(a)@0 T(b)@1 <−G@01','T(a+b)@0 _@1','','Plus'],
      ['Change spider colour','T(z) G(a,b) T(z)','W(a/z,b/z²)',1,
        'T(z)@0 G(a,b)@0 T(z)@0','W(a/z,b/z²)@0',
        'Use the same z ≠ 0 on every external leg. The two-leg instance has white labels (a/z,b/z²).','Colour'],
      ...['G(a,b)','W(a,b)','T(a)'].map(t=>['Flexsymmetry of '+t,
        'σ name('+t+')','name('+t+')',2,'>cup@01 '+t+'@1 W01','>cup@01 '+t+'@1',
        'Bend each input into an output. Every permutation of these legs preserves the generator.','Flexsymmetry'])
    ]),
    ...group('Def. 55',39,[
      ['Grey cup','cup','G₀→₂',2,'>cup@01','>G@01','The grey spider has two outputs and no inputs.'],
      ['Grey cap','cap','G₂→₀',2,'<cap@01','<G@01','The grey spider has two inputs and no outputs.'],
      ...[['G(a,b)','G(−a,−b)'],['W(a,b)','W(a,−b)'],['T(a)','T(−a)']].map(([u,v])=>
        ['Dagger of '+u,u+'†',v,1,u+'†@0',v+'@0','Reverse the inputs and outputs. The drawing uses one of each.','Dagger'])
    ])
  ],{source:'Def. 55 including compact structure and dagger',expected:21,
    summary:'G denotes a grey spider, W a white spider and T a square box. Unlabelled spiders carry (0,0). Compact structure and dagger conventions follow the equations.'});

  extendRules('cvdiscard',group('Cor. 54',25,[
    ['Discard a weighted edge (a ≠ 0)','discard₂ ∘ edge(a)','discard₂',2,
      '&edge(a)@01 <discard@0 <discard@1','<discard@0 <discard@1',
      'The edge connects two white spiders through T(a). Each spider also carries a through wire.'],
    ['Discard a white gate','discard ∘ W(a,b)','discard',1,'W(a,b)@0 <discard@0','<discard@0','Any a,b ∈ K in the affine theory.'],
    ['Discard a box (a ≠ 0)','discard ∘ T(a)','discard',1,'T(a)@0 <discard@0','<discard@0',
      'T(a) is invertible for nonzero a.'],
    ['Discard a white point','discard |W⟩','1',1,'>W@0 <discard@0','#1 _@0']
  ]),{source:'Def. 55 and Cor. 54, with the general isometry law',inherit:['cvlagrangian'],expected:26,
    summary:'The first diagram gives the general discard rule. The next four instantiate it on the generators. The remaining diagrams give the underlying symplectic algebra.'});

  // The vacuum laws of Definition 37 are the three original entries.
  // The inherited presentation is Theorem 8, including its box definition.
  extendRules('cvgaussian',[],{
    source:'Thm. 8 and Def. 37',inherit:['cvlagrangian'],expected:24,
    summary:'The first three rules add the vacuum to real symplectic algebra. G denotes a grey spider, W a white spider and T a square box.'
  });

  // Real affine relations underlying classical Gaussian algebra.
  // White spiders use the signed-sum convention of Appendix A.1.
  extendRules('cvclassical',[
    ...group('Def. 25',12,[
      ['Forget a Gaussian sample','⟨G|N⟩','1',1,'>N@0 <G@0','#1 _@0',
        'The grey effect G accepts every real coordinate. Shown for n = 1. Discarding all n independent samples gives the same scalar.'],
      ['Condition a Gaussian sample','⟨W(x)|N⟩','1',1,'>N@0 <W(x)@0','#1 _@0',
        'Shown for n = 1. For n independent samples the white effects fix any vector x ∈ ℝⁿ. Here 1 denotes the unit of Gaussian relations, not a probability density.']
    ]),
    ...group('Def. 40',22,[
      ['Grey affine fusion','δG μG','G₂→₂',2,'<−G@01 >+G@01','&G@01',
        'A single edge connects the grey spiders. All four external legs remain after fusion.','A.F.B'],
      ['White affine fusion','W(b) W W(a)','W(a+b)',1,'W(a)@0 W@0 W(b)@0','W(a+b)@0',
        'A plain W is a white spider with label zero.','A.F.W'],
      ['Copy the unconstrained input through white','δW |G⟩','|G⟩ ⊗ |G⟩',2,'>G@0 >+W@01','>G@0 >G@1',
        'The grey point may take any real value, so both output coordinates are free.','A.C.1'],
      ['Copy a fixed value','δG |W(a)⟩','|W(a)⟩ ⊗ |W(a)⟩',2,'>W(a)@0 >+G@01','>W(a)@0 >W(a)@1','','A.C.2'],
      ['Copy after scaling','δG s(a)','(s(a) ⊗ s(a)) δG',2,'s(a)@0 >+G@01','>+G@01 s(a)@0 s(a)@1','','A.C.3'],
      ['Scale after white merge','μW (s(a) ⊗ s(a))','s(a) μW',2,'s(a)@0 s(a)@1 <−W@01','<−W@01 s(a)@0','','A.C.4'],
      ['Unit scaling','s(1)','W W',1,'s(1)@0','W@0 W@0','','A.I1.1'],
      ['Cancel affine negations','W W','G',1,'W@0 W@0','G@0','','A.I1.2'],
      ['Grey affine identity','G','I',1,'G@0','','','A.I1.3'],
      ['Close a fixed value','⟨W(a)|G⟩','W₀',1,'>G@0 <W(a)@0','#W₀ _@0','','A.I0.1'],
      ['Change the nullary colour','W₀','G₀',0,'#W₀','#G₀','The subscript zero indicates no legs.','A.I0.2'],
      ['Erase the nullary grey spider','G₀','1',0,'#G₀','#1','','A.I0.3'],
      ['Affine cup','|G₂⟩','cup',2,'>G@01','>cup@01','','A.Cup'],
      ['Affine cap','cap','⟨G₂|',2,'<cap@01','<G@01','','A.Cap'],
      ['Affine bialgebra','(μW ⊗ μW) (I ⊗ σ ⊗ I) (δG ⊗ δG)','δG μW',4,
        square('G','W'),narrow('W','G'),'Every grey split connects to every white merge.','A.Bg'],
      ['Add scales','W μW (s(a) ⊗ s(b)) δG','s(a+b)',2,
        '>+G@01 s(a)@0 s(b)@1 <−W@01 W@0','s(a+b)@0 _@1',
        'The second white node reverses the sign of the sum.','A.Ad'],
      ['Scale a free value','s(c) |G⟩','|G⟩',1,'>G@0 s(c)@0','>G@0','Requires c ≠ 0.','A.Dc.1'],
      ['Scale a fixed value','s(b) |W(a)⟩','|W(ab)⟩',1,'>W(a)@0 s(b)@0','>W(ab)@0','','A.Dc.2'],
      ['Discard after scaling','⟨G| s(a)','⟨G|',1,'s(a)@0 <G@0','<G@0','','A.Dc.3'],
      ['Test zero after scaling','⟨W| s(c)','⟨W|',1,'s(c)@0 <W@0','<W@0','Requires c ≠ 0.','A.Dc.4'],
      ['Inconsistent constraint','W₀(1) ⊗ |W⟩','W₀(1) ⊗ |G⟩',1,
        '#W₀(1) >W@0','#W₀(1) >G@0','The constraint 0 = 1 forces the empty relation.','A.MT'],
      ['Multiply scales','s(b) s(a)','s(ab)',1,'s(a)@0 s(b)@0','s(ab)@0','','A.Mlt'],
      ['Zero scale','|W⟩⟨G|','s(0)',1,'<G@0 >W@0','s(0)@0','','A.0'],
      ['Suppress the zero phase','W(0)','W',1,'W(0)@0','W@0','','A.Ps.1'],
      ...['G','W(a)'].map(t=>['Affine flexsymmetry of '+t,'σ name('+t+')','name('+t+')',2,
        '>cup@01 '+t+'@1 W01','>cup@01 '+t+'@1','The legs of the named spider can be freely permuted.','Flexsymmetry'])
    ])
  ],{source:'Defs. 25 and 40',expected:29,
    summary:'N denotes a standard Gaussian source. The first three laws scale to n independent coordinates. G and W are grey and white affine spiders and s(a) scales a coordinate by a.'});

  // Shaikh, Yeh & Gogioso, arXiv:2406.02905. The source of the
  // calculus is Fig. 1. Its GSA translation target (Fig. 3) is a
  // separate presentation, listed under cvgaussian.
  const weightedSquare=(split,merge,labels)=>square(split,merge)
    .replace('W12',labels.map((v,i)=>v+'@'+i).join(' ')+' W12');
  const zx=group('Fig. 1',6,[
    ['Fuse position weights','Z[g] Z[f]','Z[fg]',1,'Z[f]@0 Z[g]@0','Z[fg]@0',
      'Square brackets denote arbitrary weights in the ambient calculus. For quadratic phases, multiplication adds the two pairs of coefficients.','Fusion'],
    ['Fuse number weights','F[g] F[f]','F[fg]',1,'F[f]@0 F[g]@0','F[fg]@0',
      'F is the Fock spider. Multiply its weights pointwise in n.','Fusion'],
    ['Flatten nested W splits','(I ⊗ δW) δW','δW₃',3,'>+W@01 >+W@12','>+W₃@012',
      'Combine the two fans into a single fan with three outputs.','Fusion'],
    ...[['position','Z','x'],['momentum','X','p'],['number','F','n']].map(([name,t,v])=>
      ['Copy a '+name+' eigenstate',t+'[f]₁→₂ |'+v+'⟩','f('+v+') |'+v+'⟩ ⊗ |'+v+'⟩',2,
        '>'+v+'@0 >+'+t+'[f]@01','#f('+v+') >'+v+'@0 >'+v+'@1',
        'Shown with two outputs. The factor appears once for any output count.','Copy']),
    ['Position and momentum bialgebra','δX μZ','(μZ ⊗ μZ) (I ⊗ σ ⊗ I) (δX ⊗ δX)',4,
      narrow('Z','X'),square('X','Z'),'The two-input, two-output instance.','Bialgebra'],
    ['Weighted number and W bialgebra','δW μF[γₖ]','(μF[γₖ] ⊗ μF[γₖ]) (I ⊗ σ ⊗ I) (δW ⊗ δW)',4,
      narrow('F[γₖ]','W'),square('W','F[γₖ]'),
      'Shown with a = 2 inputs. Set γₖ(n) = kⁿ(√(n!))ᵃ⁻¹ for k complex.','Bialgebra'],
    ['W bialgebra','δW μW','(μW ⊗ μW) (I ⊗ σ ⊗ I) (δW ⊗ δW)',4,
      narrow('W','W'),square('W','W'),'Every splitter connects to both mergers.','Bialgebra'],
    ...[['position','Z'],['Fock','F']].map(([name,t])=>
      ['Absorb a scalar into a '+name+' spider','k '+t+'[f]',t+'[kf]',1,
        '#k '+t+'[f]@0',t+'[kf]@0','The scalar multiplies the weight function.','Scalar']),
    ['Transport a position weight (r ≠ 0)','M(r)ᵀ Z[f] M(r)','Z[f(rx)]',1,
      'M(r)@0 Z[f]@0 M(r)ᵀ@0','Z[f(rx)]@0',
      'The real multiplier M(r) scales the position coordinate. The right multiplier points back into the spider.','Mult'],
    ['Transport a momentum weight (r ≠ 0)','M(r)ᵀ X[f] M(r)','X[f(p/r)]',1,
      'M(r)@0 X[f]@0 M(r)ᵀ@0','X[f(p/r)]@0','Both real multipliers face the spider.','Mult'],
    ['Position to momentum','|Z[f]⟩','|X[ℱf]⟩',1,'>Z[f]@0','>X[ℱf]@0','ℱ denotes Fourier transformation.','Fourier'],
    ['Momentum to position','|X[f]⟩','|Z[ℱ⁻¹f]⟩',1,'>X[f]@0','>Z[ℱ⁻¹f]@0','','Fourier'],
    ['Expand in number states','|Z[f]⟩','|F[h]⟩',1,'>Z[f]@0','>F[h]@0',
      'The nth Hermite coefficient is h(n) = ∫ f(x) ψₙ(x) dx.','Hermite'],
    ['Reconstruct a wavefunction','|F[g]⟩','|Z[h]⟩',1,'>F[g]@0','>Z[h]@0',
      'Sum the Hermite functions with weights g(n) to form h(x) = Σₙ g(n) ψₙ(x).','Hermite'],
    ...[['position','Z'],['momentum','X'],['number','F']].map(([name,t])=>
      ['Remove the '+name+' identity',t+'[1]','I',1,t+'[1]@0','','The weight is the constant function 1.','Identity']),
    ['Compose multipliers','M(s) M(r)','M(rs)',1,'M(r)@0 M(s)@0','M(rs)@0','','Times'],
    ['Add multipliers','μX (M(r) ⊗ M(s)) δZ','M(r+s)',2,
      '>+Z@01 M(r)@0 M(s)@1 <−X@01','M(r+s)@0 _@1','','Plus'],
    ['Empty scalar diagram','1','I₀',0,'#1','#I₀','I₀ is the empty diagram.','One'],
    ['Beam splitter in two bases','Fock network(c,s,−s,c)','ZX network(c,s,−s,c)',4,
      weightedSquare('W','W',['F[cⁿ]','F[sⁿ]','F[(−s)ⁿ]','F[cⁿ]']),
      weightedSquare('Z','X',['M(c)','M(s)','M(−s)','M(c)']),
      'Set c = cos θ and s = sin θ. Each Fock weight raises the signed coefficient to the photon number.','Beam-Splitter'],
    ['Triforce','π^(−1/4) W triangle','Z[exp(x²/2)]₂→₁',4,
      '#π^(−1/4) >+W@01 >+W@32 <cap@12 <−W@03','<−Z[exp(x²/2)]@01 _@23',
      'The cap contracts one leg from each W split. Feed the two remaining legs to the third W node.','Triforce']
  ]);
  extendRules('cvzxgaussian',[
    ...zx,
    ...group('§2',4,[
      ...['Z','F'].map((t,i)=>['Exchange '+t+' legs','σ δ'+t+'[f]','δ'+t+'[f]',2,
        '>+'+t+'[f]@01 W01','>+'+t+'[f]@01','The spider is invariant under permutations of its legs, including those bent across the boundary.',i?'(9)':'(8)'])
    ]),
    ...group('§2',5,[
      ['Exchange W inputs','μW σ','μW',2,'W01 <−W@01','<−W@01','Permute any of the input legs.','(19)']
    ])
  ],{source:'Fig. 1, (8)–(9), (19) and (74)',expected:32,
    summary:'Rows 1–4 show the scalar convention and Gaussian examples. Rows 5–32 illustrate the wider calculus. Theorem 4.6 applies only when both diagrams use the generators of §4.2.'});

  // Nagayoshi et al., arXiv:2405.07246. The paper draws inputs at
  // the right. Reverse the layout, while preserving the operator order.
  const colours=[['Z','X'],['X','Z']];
  const chain='§IV A';
  const sqNote='Take k and τ real and nonzero. The label t in X(t) or Z(t) abbreviates the quadratic polynomial tx².';
  const singular='Take nonzero a, b, c, d with 4abc+a+c = 4bcd+b+d = 0. Then 4ab+1 ≠ 0.';
  extendRules('cvonemode',[
    ...group(chain,10,[
      ...colours.map(([t])=>['Constant '+t+' phase',t+'[c]','I',1,t+'[c]@0','',
        'Here c is constant. The global phase is suppressed.','(69)']),
      ...colours.map(([t],i)=>['Fuse '+t+' polynomials',t+'[g] '+t+'[f]',t+'[f+g]',1,t+'[f]@0 '+t+'[g]@0',t+'[f+g]@0',
        'The unary instance of fusion adds two phase polynomials. For the chain theorem their degrees are at most two.',i?'(71)':'(70)'])
    ]),
    ...group(chain,11,[
      ...colours.map(([u,v],i)=>[v+' merge and '+u+' split','δ'+u+' μ'+v,
        '(μ'+v+' ⊗ μ'+v+') (I ⊗ σ ⊗ I) (δ'+u+' ⊗ δ'+u+')',4,
        narrow(v,u),square(u,v),'These two-mode forms belong to the ambient calculus.',i?'(73)':'(72)']),
      ['Fourier rotation','F','R(−π/2)',1,'F@0','R(−π/2)@0','','(74)'],
      ['Inverse Fourier rotation','F†','R(π/2)',1,'F†@0','R(π/2)@0','','(75)'],
      ['Two Fourier transforms','F²','R(π)',1,'F@0 F@0','R(π)@0','','(76)'],
      ['Half turn as a squeeze','R(π)','Sq(−1)',1,'R(π)@0','Sq(−1)@0','','(76)'],
      ...colours.map(([u,v],i)=>['Copy an unlabelled '+v+' state',u+'[f]₁→₂ |'+v+'⟩','|'+v+'⟩ ⊗ |'+v+'⟩',2,
        '>'+v+'@0 >+'+u+'[f]@01','>'+v+'@0 >'+v+'@1','Shown with two outputs and the common scalar omitted.',i?'(78)':'(77)']),
      ...colours.map(([u,v],i)=>['Displace a '+u+' phase',u+'[f(x)] '+v+'[ax]',v+'[ax] '+u+'[f(x+a)]',1,
        v+'[ax]@0 '+u+'[f(x)]@0',u+'[f(x+a)]@0 '+v+'[ax]@0','Apply the same linear phase on every input, then move it to every output.',i?'(80)':'(79)']),
      ['Antipode','F²','(I ⊗ capX) (cupZ ⊗ I)',3,
        'F@0 F@0 _@12','>Z@01 <X@12','The two Z outputs form a cup. The X effect closes one of these outputs with the input.','(81)'],
      ...colours.map(([u],i)=>['Squeeze a '+u+' phase',u+'[f(x)] Sq(τ)','Sq(τ) '+u+'[f('+(i?'x/τ':'τx')+')]',1,
        'Sq(τ)@0 '+u+'[f(x)]@0',u+'[f('+(i?'x/τ':'τx')+')]@0 Sq(τ)@0','Use τ ≠ 0. The drawing shows one input and one output.',i?'(83)':'(82)'])
    ]),
    ...group(chain,12,[
      ['Quadratic interchange with Z outside','Z(a) X(b) Z(c)','X(bc/k) Z(k) X(ab/k)',1,
        'Z(c)@0 X(b)@0 Z(a)@0','X(ab/k)@0 Z(k)@0 X(bc/k)@0',
        'Set k = 4abc+a+c ≠ 0. The gate labels abbreviate coefficients of x².','(84)–(85)'],
      ['Change to the momentum basis','F Z[f] F†','X₊[f]',1,'F†@0 Z[f]@0 F@0','X₊[f]@0',
        'X₊[f] denotes the momentum weight exp(if) in (A83), hence X[−f] in the signed phase convention of Table II.','(88)'],
      ['Change to the position basis','F† X₊[f] F','Z[f]',1,'F@0 X₊[f]@0 F†@0','Z[f]@0',
        'X₊[f] = X[−f] carries the same complex weight as Z[f].','(89)']
    ]),
    ...group('§III C',8,[
      ['Expand a displacement','D(α)','X[ax] Z[bx]',1,'D(α)@0','Z[bx]@0 X[ax]@0',
        'Take a = √2 Re(α) and b = √2 Im(α).','(57)']
    ]),
    ...group('§III C',9,[
      ['Expand a rotation','R(θ)','X(t) Z(s) X(t)',1,'R(θ)@0','X(t)@0 Z(s)@0 X(t)@0',
        'Set t = tan(θ/2)/2 and s = −sin(θ)/2. At odd multiples of π use Sq(−1).','(58) and (60)']
    ]),
    ...group('§IV C · Lemma 1',15,[
      ['Four shears ending in X','Sq(τ)','X(τ(1−τ)/(4k)) Z(−k/τ) X((τ−1)/(4k)) Z(k)',1,
        'Sq(τ)@0','Z(k)@0 X((τ−1)/(4k))@0 Z(−k/τ)@0 X(τ(1−τ)/(4k))@0',sqNote,'(172)'],
      ['Four shears ending in Z','Sq(τ)','Z((τ−1)/(4kτ²)) X(−kτ) Z((1−τ)/(4kτ)) X(k)',1,
        'Sq(τ)@0','X(k)@0 Z((1−τ)/(4kτ))@0 X(−kτ)@0 Z((τ−1)/(4kτ²))@0',sqNote,'(173)']
    ]),
    ...group('§IV C · Lemma 2',16,[
      ['Exceptional XZXZ chain','X(a) Z(b) X(c) Z(d)','Sq(4ab+1)',1,
        'Z(d)@0 X(c)@0 Z(b)@0 X(a)@0','Sq(4ab+1)@0',singular,'(184)'],
      ['Exceptional ZXZX chain','Z(a) X(b) Z(c) X(d)','Sq(1/(4ab+1))',1,
        'X(d)@0 Z(c)@0 X(b)@0 Z(a)@0','Sq(1/(4ab+1))@0',singular,'(185)']
    ])
  ],{source:'§IV A (69)–(89) and §IV C, Lemmas 1–2',expected:29,
    summary:'The ten basic rule families include multiwire laws. The completeness claim concerns one-mode chains. The drawings run left to right and omit global scalars. X(t) and Z(t) use the quadratic phase tx². Square brackets display a phase function.'});
})();
