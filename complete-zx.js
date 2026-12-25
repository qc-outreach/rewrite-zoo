'use strict';
// Jeandel, Perdrix and Vilmart, arXiv:1801.10142, Fig. 1.
// Read the open ends from top to bottom. Adjacencies retain scalar components.
(()=>{
  const rows=[];
  const diagram=(key,w,h,points,edges,extra)=>graphWord('zx-'+key,w,h,points,edges,extra);
  const law=(id,name,a,b,left,right,note)=>rows.push({label:id+' · '+name,left,right,note,
    ref:'Fig. 1 · '+id,page:5,n:0,a,b,caption:'Read from top to bottom.'});
  const chain=(id,...labels)=>{
    const h=(labels.length+1)*45;
    return diagram(id,90,h,[[45,5],...labels.map((l,i)=>[45,45*(i+1),l,l==='H'?'box':'circle']),[45,h-5]],
      Array.from({length:labels.length+1},(_,i)=>[i,i+1]));
  };
  const fusion=theoryById('linearzx').rules[0];
  localArt.set(fusion,{n:0,a:chain('fusion','Zα','Zβ'),b:chain('fused','Zα+β'),
    note:'S1 with one input and one output. Two spiders of the same colour joined by at least one edge fuse, summing phases and keeping any number of remaining legs.'});
  law('S2','Identity spider',chain('id','Z'),chain('wire'),'Z₁,₁(0)','I','A two-legged spider at phase zero is an identity.');
  law('S3','Bend a wire',diagram('cup',108,75,[],[],'<path d="M16 66 C16 -8 92 -8 92 66"/>'),
    diagram('cup-z',108,75,[[54,23,'Z']],[],'<path d="M16 66 Q16 31 39 23 M69 23 Q92 31 92 66"/>'),
    'Cup','Z₀,₂(0)','A two-output zero-phase spider is the compact cup.');
  law('E','Remove a scalar',diagram('e',92,109,[[46,28,'Zπ/4'],[46,81,'X−π/4']],[[0,1]]),'#1',
    'Z(π/4) linked to X(−π/4)','1','The empty diagram is the scalar one.');
  law('B1','Copy a point',diagram('copy',167,135,[[26,44,'X'],[26,94,'Z'],[109,23,'X'],[109,77,'Z'],[74,129],[144,129]],[[0,1],[2,3],[3,4],[3,5]]),
    diagram('copies',120,84,[[28,25,'X'],[92,25,'X'],[28,78],[92,78]],[[0,2],[1,3]]),
    '√2 · δZ ∘ ηX','ηX ⊗ ηX','The isolated X–Z pair supplies the scalar √2. δ copies and η creates a point.');
  law('B2','Bialgebra',diagram('bialgebra',175,155,[[23,53,'X'],[23,102,'Z'],[78,6],[150,6],[78,48,'Z'],[150,48,'Z'],[78,107,'X'],[150,107,'X'],[78,149],[150,149]],
    [[0,1],[2,4],[3,5],[4,6],[4,7],[5,6],[5,7],[6,8],[7,9]]),
    diagram('bialgebra-r',108,155,[[21,6],[87,6],[54,48,'X'],[54,107,'Z'],[21,149],[87,149]],[[0,2],[1,2],[2,3],[3,4],[3,5]]),
    '√2 · (μX ⊗ μX) ∘ (I ⊗ σ ⊗ I) ∘ (δZ ⊗ δZ)','δZ ∘ μX','μ merges two legs and σ exchanges the middle wires.');
  law('EU','Hadamard decomposition',chain('h','H'),
    diagram('euler',154,190,[[40,6],[40,48,'Zπ/2'],[40,95,'X'],[40,142,'Zπ/2'],[40,184],[116,53,'Z−π/2']],[[0,1],[1,2],[2,3],[3,4],[2,5]]),
    'H','Z(π/2) → X with a Z(−π/2) leg → Z(π/2)','The side leg carries the scalar convention of the ZX rule.');
  law('H','Colour change',chain('colour','H','Xα','H'),chain('colour-r','Zα'),
    'H on each leg of X(α)','Z(α)','Shown with two legs. The rule applies at every arity.');
  law('K','Commute a π phase',diagram('k',132,143,[[27,46,'X'],[27,97,'Z'],[92,6],[92,46,'Xα'],[92,97,'Zπ'],[92,137]],[[0,1],[2,3],[3,4],[4,5]]),
    diagram('k-r',132,143,[[28,46,'Xα'],[28,97,'Zπ'],[94,6],[94,46,'Zπ'],[94,97,'X−α'],[94,137]],[[0,1],[2,3],[3,4],[4,5]]),
    '√2 · (X(α) → Z(π))','⟨Zπ|Xα⟩ · (Z(π) → X(−α))','Retain the disconnected scalar on each side.');
  law('SUP','Supplementarity',diagram('sup',146,132,[[30,28,'Zα'],[111,28,'Zα+π'],[73,83,'X'],[73,126]],[[0,2],[1,2],[2,3]]),
    diagram('sup-r',118,132,[[59,28,'Z2α+π'],[59,83,'X'],[59,126]],[[1,2]],'<path d="M37 41 Q23 65 47 73 M81 41 Q95 65 71 73"/>'),
    'X fed by Z(α) and Z(α+π)','X linked twice to Z(2α+π)','The two parallel edges are distinct.');
  function comm(mirror){
    const pts=[[74,6],[138,6],[202,6],[74,51,mirror?'Xγ':'X−γ'],[138,51,'Z'],[74,107,'Zα'],[138,107,mirror?'X−γ':'Xγ'],[202,107,'Zβ'],
      [24,163,'Zα'],[74,163,'X'],[202,163,'Xπ'],[252,163,'Zβ'],[138,219,'Z'],[138,263]];
    if(mirror)for(const p of pts)p[0]=276-p[0];
    return diagram(mirror?'cr':'cl',276,269,pts,[[0,3],[1,4],[2,7],[3,4],[3,5],[4,6],[5,6],[6,7],[5,9],[7,10],[8,9],[10,11],[9,12],[10,12],[12,13]]);
  }
  law('C','Three-input commutation',comm(false),comm(true),'C(α,β,γ)','Mirrored C(α,β,−γ)',
    'The reflected network keeps α and β on their own branches and reverses the signs of both γ phases.');
  const q='Zπ/4';
  law('BW','Clifford+T spider identity',
    diagram('bw',226,330,[[101,10],[101,57,'Z'],[101,111,'X'],[101,165,'Z−π/2'],[101,219,'X'],[101,273,'Z'],[101,320],
      [149,57,'X'],[192,24,q],[192,90,q],[32,111,q],[32,219,q],[149,273,'X'],[192,240,q],[192,306,q]],
      [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[1,7],[7,8],[7,9],[2,10],[4,11],[5,12],[12,13],[12,14]]),
    diagram('bw-r',228,278,[[97,10],[97,57,'Z'],[97,111,'Xπ'],[97,165,q],[97,219,'Xπ/2'],[97,268],
      [150,57,'Xπ'],[194,24,q],[194,90,q],[32,111,q]],[[0,1],[1,2],[2,3],[3,4],[4,5],[1,6],[6,7],[6,8],[2,9]]),
    'BW network with six π/4 leaves','BW network with three π/4 leaves','All leaf phases are π/4. The central phase on the left is −π/2.');
  extendRules('linearzx',rows,{expected:12,source:'Fig. 1',summary:'Z and X label the two spider colours. An omitted phase is zero. Each rule also holds upside down and with the colours exchanged. Disconnected components are scalars.'});

  // Jeandel, Perdrix and Vilmart, Fig. 2 (p. 17). A is the additional
  // conditional equation. Keep the twelve base rules above in source order.
  const lhs = graphWord('zx-arbitrary-left', 284, 388, [
    [33,30,'Z−α'], [98,30,'Zα'], [186,30,'Zβ'], [251,30,'Z−β'],
    [66,84,'X'], [218,84,'X'], [66,137,'Zθ₁'], [218,137,'Zθ₂'],
    [66,193,'X'], [142,193,'Z'], [218,193,'X'], [142,137,'Xπ/2'],
    [66,253,'Zπ/4'], [218,253,'Zπ/4'], [142,312,'X'], [142,380]
  ], [[0,4],[1,4],[2,5],[3,5],[4,6],[5,7],[6,8],[7,10],
      [8,9],[9,10],[9,11],[8,12],[10,13],[12,14],[13,14],[14,15]]);
  const rhs = graphWord('zx-arbitrary-right', 284, 226, [
    [33,30,'Z−γ'], [98,30,'Zγ'], [186,30,'Zπ/4'], [251,30,'Zπ/4'],
    [66,84,'X'], [218,84,'X'], [142,152,'Zθ₃'], [142,218]
  ], [[0,4],[1,4],[2,5],[3,5],[4,6],[5,6],[6,7]]);
  localArt.set(theoryById('allzx').rules[0],{n:0,a:lhs,b:rhs});
})();
