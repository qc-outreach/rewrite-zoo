'use strict';
// A basis index is a matrix coordinate, independent of circuit width.
const matrixLibrary=(()=>{
  function paper(key,id,title,authors,short,year,venue,note,scope){
    PAPERS[key]={title,authors,short,year,venue,topic:'Matrix presentations',note,scope,
      ...(id.startsWith('https:')?{url:id,pdf:id}:{id})};
  }
  paper('greylyn','1408.6204','Generators and relations for the group U₄(ℤ[1/√2, i])',
    'Seth Eveson Murray Greylyn','Greylyn',2014,'Master’s thesis',
    'One-level phases and two-level swaps and Hadamards present the exact unitary group in dimension four.',
    'Theorem 22 states n = 4. EquaCert covers the same relations in dimensions one through four.');
  paper('dyadicunitary','2105.14047','Generators and Relations for Uₙ(ℤ[1/2, i])',
    'Xiaoning Bian and Peter Selinger','Bian and Selinger',2021,'QPL 2021',
    'The Gaussian dyadic unitary group has a presentation using one- and two-level operators.',
    'Theorem 3.1 applies in every positive dimension. Figure 1 uses a scaled Hadamard.');
  paper('dyadicorthogonal','2106.01175','Generators and Relations for the Group Oₙ(ℤ[1/2])',
    'Sarah Meng Li, Neil J. Ross and Peter Selinger','Li, Ross and Selinger',2021,'QPL 2021',
    'The first presentation uses dyadic entries. The second allows a common power of √2 in the denominator.',
    'Theorems 4.10 and 5.7. The additional generator in Table 2 pairs adjacent basis vectors in even dimension.');
  paper('hadamardpi','2506.06835','Hadamard-Π: Equational Quantum Programming',
    'Wang Fang, Chris Heunen and Robin Kaarsgaard','Fang, Heunen and Kaarsgaard',2026,'POPL 2026',
    'The matrix presentation in Figure 6 uses a sign, a swap and a two-level Hadamard.',
    'Theorems 4.13 and 4.14 concern exact orthogonal matrices over ℤ[1/√2].');
  paper('clement19','https://www.mathstat.dal.ca/~aclement/Case%20distinction.pdf','A Complete Set of Relations for the Real Clifford+T Group',
    'Alexandre Clément','Clément',2019,'Unpublished internship report',
    'The relations allow ordered pairs of basis indices in either order.',
    'Definition 3.3 and Theorem 4.1. The note after Remark 3.4 covers dimension two.');
  paper('monomial','1205.3459','On representations of complex reflection groups G(m,1,n)',
    'O. V. Ogievetsky and L. Poulain d’Andecy','Ogievetsky and Poulain d’Andecy',2012,'arXiv',
    'One phase and adjacent swaps generate all monomial matrices with entries in a fixed cyclic phase group.',
    'Section 2 recalls the defining relations. The phase order m is written r here to distinguish it from the support size.');
  paper('imprimitive','1404.5430','Braid groups of imprimitive complex reflection groups',
    'Ruth Corran, Eon-Kyung Lee and Sang-Jin Lee','Corran, Lee and Lee',2014,'arXiv',
    'The product of the nonzero entries restricts which phases are allowed in a monomial matrix.',
    'Theorem 2.1 with the reflection orders and Corollary 3.4 give group presentations. The rank r is written n here.');
  paper('nf261140581','2611.40581','Normal Forms and Complete Relations for Circuits in Agda',
    'Xiaoning Bian and Yuan Feng','Bian and Feng',2026,'arXiv',
    'Group constructions in Agda give presentations by normal forms and changes of generators.',
    'Sections 5.2 and 5.6 distinguish abstract presentations from a separate matrix interpretation.');

  const rows=[], all='n ≥ 1', real='Oₙ(ℤ[1/√2])', integral='Oₙ(𝔻)', gaussian='Uₙ(𝔻[i])';
  const code='https://github.com/qc-outreach/EquaCert/blob/3e47983c4cf53e3f85b8d48f6071206b7d050ea1/Agda/Examples/Groups/';
  const pdf=(id,p)=>'https://arxiv.org/pdf/'+id+'#page='+p;
  const eq=p=>pdf('2612.27300v1',p);
  const commute=(a,b)=>a+' '+b+' = '+b+' '+a;
  const number=(start,strings)=>strings.map((s,i)=>[String(start+i),s]);
  const signs='D[a] = (−1)[a] negates one coordinate.';
  const dyad='𝔻 = ℤ[1/2] consists of dyadic fractions.';
  const phase='ω = exp(iπ/4).';
  const sorted='Use distinct indices for different letters. Indices within each operator increase. Only instantiate relations whose indices exist.';
  const zero='Indices start at 0. ',one='Indices start at 1. ';
  const standard=(p,order,s)=>number(1,[
    p+'[j]'+order+' = I','H[j,k]² = I','X[j,k]² = I',
    commute(p+'[j]',p+'[k]'),commute(p+'[ℓ]','H[j,k]'),commute(p+'[ℓ]','X[j,k]'),
    commute('H[j,k]','H[ℓ,t]'),commute('H[j,k]','X[ℓ,t]'),commute('X[j,k]','X[ℓ,t]'),
    'X[j,k] '+p+'[k] = '+p+'[j] X[j,k]', 'X[j,k] '+p+'[j] = '+p+'[k] X[j,k]',
    ...['X','H'].flatMap(g=>['X[j,k] '+g+'[j,ℓ] = '+g+'[k,ℓ] X[j,k]',
      'X[j,k] '+g+'[ℓ,j] = '+g+'[ℓ,k] X[j,k]']),
    commute(p+'[j] '+p+'[k]','X[j,k]'),commute(p+'[j] '+p+'[k]','H[j,k]'),
    'H[j,k] X[j,k] = '+s+' H[j,k]']);
  const four=g=>commute(g+'[j,k] '+g+'[ℓ,t]',g+'[j,ℓ] '+g+'[k,t]');
  rows.push({
    id:'mlgrey',paper:'greylyn',group:'Uₙ(𝔻[ω])',name:'Cyclotomic unitaries',range:'1 ≤ n ≤ 4',max:4,
    gates:'ω[j], H[j,k], X[j,k]',blocks:'XH',where:'Theorem 22',page:22,table:'Table 3.1',at:21,
    claim:'These equations are complete in dimensions 1 to 4. The thesis states the theorem for n = 4. The formal proof covers n ≤ 4.',
    defs:[dyad+' '+phase+' 𝔻[ω] = ℤ[1/√2, i]. The phase ω[j] multiplies only coordinate j.',one+sorted],
    rules:[...standard('ω','⁸','ω[k]⁴'),['19','H[j,k] ω[j]² H[j,k] = ω[j]⁶ H[j,k] ω[j]³ ω[k]⁵'],['20',four('H'),'j < k < ℓ < t']],
    links:[[eq(11),'EquaCert · Table 1'],[eq(12),'Dimension bounds']]
  });
  const gswap=g=>[g+'[b,c] X[a,b] = X[a,b] '+g+'[a,c]',g+'[a,c] X[b,c] = X[b,c] '+g+'[a,b]'];
  const kdef='K = ω⁻¹H. A one-level i[j] multiplies coordinate j by i.';
  rows.push({
    id:'mlgauss',paper:'dyadicunitary',group:gaussian,name:'Gaussian dyadic unitaries',range:all,
    gates:'i[j], X[j,k], K[j,k]',blocks:'XG',where:'Theorem 3.1',page:7,table:'Figure 1',at:8,
    claim:'The nineteen families present the entire Gaussian dyadic unitary group in every positive dimension.',
    defs:[dyad+' '+phase+' '+kdef,zero+sorted+' In (19), j < k, j < ℓ, k < t and ℓ < t. Either order of k and ℓ is allowed.'],
    rules:number(1,['i[j]⁴ = I','X[j,k]² = I','K[j,k]⁸ = I',commute('i[j]','i[k]'),
      commute('i[j]','X[k,ℓ]'),commute('i[j]','K[k,ℓ]'),commute('X[j,k]','X[ℓ,t]'),
      commute('X[j,k]','K[ℓ,t]'),commute('K[j,k]','K[ℓ,t]'),'i[k] X[j,k] = X[j,k] i[j]',
      ...gswap('X'),...gswap('K'),'K[j,k] i[k]² = X[j,k] K[j,k]',
      'K[j,k] i[k]³ = i[k] K[j,k] i[k] K[j,k]',commute('K[j,k]','i[j] i[k]'),
      'K[j,k]² i[j] i[k] = I',four('K')]),
    note:['Source notes','Scaled Hadamard','Figure 1 uses K = ω⁻¹H. Figure 2 of EquaCert lists ωH in a generating set.',
      'On the same two coordinates, i[j] i[k] K[j,k] = (ωH)[j,k]. Changing the generating set also changes how the relations are written.',
      [[pdf('2105.14047',8),'Original relations'],[eq(4),'EquaCert · Figure 2']]]
  });
  const K='K[a,b,c,d]',E='K[e,f,g,h]';
  const liRules=[
    ['1a','X[a,b]² = I'],['1b','D[a]² = I'],['1c',K+'² = I'],
    ['2a',commute('X[a,b]','X[c,d]')],['2b',commute('X[a,b]','D[c]')],['2c',commute('X[a,b]','K[c,d,e,f]')],
    ['2d',commute('D[a]','D[b]')],['2e',commute('D[a]','K[b,c,d,e]')],['2f',commute(K,E)],
    ['3a','X[a,a′] X[a,b] = X[a′,b] X[a,a′]'],['3b','X[b,b′] X[a,b] = X[a,b′] X[b,b′]'],
    ['3c','X[a,b] D[b] = D[a] X[a,b]'],
    ...['a','b','c','d'].map((x,i)=>{
      const swap='X['+x+','+x+'′]';
      return ['3'+'defg'[i],swap+' '+K+' = '+K.replace(x,x+'′')+' '+swap];
    }),
    ['4a','X[a,b] K[a,b,c,d] = K[a,b,c,d] X[b,d] D[b] D[d]'],
    ['4b','X[b,c] K[a,b,c,d] = D[a] K[a,b,c,d] D[a] K[a,b,c,d] D[a]'],
    ['4c','X[c,d] K[a,b,c,d] = K[a,b,c,d] X[b,d]'],
    ['5a','K[a,b,c,d] K[b,d,e,f] = K[c,d,e,f] K[a,b,c,e]','a < b < c < d < e < f'],
    ['6a','D[a] D[e] X[a,e] R X[a,e] D[a] D[e] = R','R = K[e,f,g,h] K[a,b,c,d] X[a,e] K[a,b,c,d] K[e,f,g,h]. Both quadruples increase and a < e.']
  ];
  const liDefs=[dyad+' '+signs+' K = H ⊗ H on four coordinates.',one+sorted+' A primed index is a separate variable.'];
  rows.push({
    id:'mlorth',paper:'dyadicorthogonal',group:integral,name:'Dyadic orthogonal matrices',range:all,
    gates:'D[a], X[a,b], K[a,b,c,d]',blocks:'XT',where:'Theorem 4.10',page:8,table:'Table 1',at:6,
    claim:'The twenty-one families derive every equality between words in the three types of generators.',defs:liDefs,rules:liRules
  },{
    id:'mlscaled',paper:'dyadicorthogonal',group:'Lₙ',name:'Scaled integral orthogonal matrices',range:'Even n ≥ 2',even:true,min:2,
    gates:'D[a], X[a,b], K[a,b,c,d], J',blocks:'XT',where:'Theorem 5.7',page:9,table:'Table 2',at:9,
    claim:'Lₙ consists of orthogonal matrices M/(√2)^(q) with integral M and one common integer q ≥ 0. In even dimension add J = Iₙ⁄₂ ⊗ H to the dyadic presentation.',
    defs:[...liDefs,'J acts on all adjacent pairs (1, 2), (3, 4), … simultaneously. For odd n the group reduces to Oₙ(𝔻), so use Table 1 alone.'],
    inherit:'mlorth',rules:[['7a','J² = I'],['7b','J K[1,2,3,4] J = K[1,2,3,4]','n ≥ 4'],['7c','J D[1] J = D[1] X[1,2] D[1]'],
      ['7d','J X[a,a+1] J = D[a+1]','1 ≤ a < n, a odd'],
      ['7d','J X[a,a+1] J = X[a,a+1] K[a−1,a,a+1,a+2]','1 ≤ a < n, a even']],
    note:['Correction notes','Table 2 · Relation (7d)','The printed exponents exchange the odd and even cases in the paper’s one-based indexing.',
      'For a = 1 the swap lies within a Hadamard pair, so HXH = diag(1,−1). For a = 2 it crosses two pairs, giving X[2,3] K[1,2,3,4]. EquaCert records this exchange in Table 2.',
      [[pdf('2106.01175',9),'Original · (7d)'],[eq(25),'EquaCert · Table 2'],[code+'CCX+HH-TwoLevel/Scaled/Syntactics.agda#L87-L98','Agda · zero-based cases']]]
  });

  const dxh='D[a], X[a,b], H[a,b]';
  const fang=[
    ['a1','D[a]² = I'],['a2','X[a,b]² = I'],['a3','H[a,b]² = I'],
    ['b1',commute('D[a]','D[b]')],['b2',commute('D[a]','X[b,c]')],['b3',commute('X[a,b]','X[c,d]')],
    ['b4',commute('D[a]','H[b,c]')],['b5',commute('X[a,b]','H[c,d]')],['b6',commute('H[a,b]','H[c,d]')],
    ['c1','D[a] X[a,b] = X[a,b] D[b]'],...[...gswap('X'),...gswap('H')].map((s,i)=>['c'+(i+2),s]),
    ['d1',commute('D[a] D[b]','H[a,b]')],['d2','D[b] H[a,b] = H[a,b] X[a,b]'],
    ['d3','(H[c,d] H[a,c] H[b,d])⁴ = H[a,b] H[c,d]','a < b < d and a < c < d'],
    ['d4','(H[a,c] H[b,d] H[a,b] H[a,c] H[b,d] X[c,e] X[d,f])³ = H[c,e] H[d,f] H[e,f] H[c,e] H[d,f] X[c,e] X[d,f]','a < b < d < f and a < c < e < f']
  ];
  const realDefs=signs+' The ring ℤ[1/√2] equals 𝔻[√2] with 𝔻 = ℤ[1/2].';
  const block4='H[0,2] H[1,3]',block6='H[0,4] H[1,5]';
  const long=(b,c)=>commute('H[0,1]',b+' H[0,1] D[0] D[1] '+c);
  const c20=long(block4,block4),c21=long(block4+' '+block6,block6+' '+block4);
  rows.push({
    id:'mlpi',paper:'hadamardpi',group:real,name:'Real dyadic extensions',range:all,
    gates:dxh,blocks:'XH',where:'Theorems 4.13–4.14',page:12,table:'Figure 6',at:12,
    claim:'The eighteen equation families present all orthogonal matrices over ℤ[1/√2].',
    defs:[realDefs,one+sorted],rules:fang,
    note:['Correction notes','Theorem 4.14 · Proof repair','The argument using Lemmas A.16 and A.17 fails in dimension six. The cases in Lemma A.19 also miss a configuration in dimension nine.',
      'EquaCert uses Clément’s Case 3.4 and proves equivalence of the two presentations. The equations of Figure 6 remain unchanged.',
      [[pdf('2506.06835',12),'Original theorem'],[eq(12),'EquaCert · §5.1'],[eq(23),'Counterexamples · B.1'],[eq(24),'Missing case']]]
  },{
    id:'mlclem',paper:'clement19',group:real,name:'Real matrices with ordered pairs',range:all,
    gates:dxh,blocks:'XH',where:'Theorem 4.1',page:21,table:'Definition 3.3',at:8,
    claim:'Take (1)–(21) wherever the indices exist. In dimension two include (22) as an axiom.',
    defs:[realDefs,zero+'Both orders of a pair are allowed. Use distinct indices for different letters except as specified in (19). Numeric indices are fixed.'],
    rules:[...standard('D','²','D[k]'),['19',four('H'),'k = ℓ is also permitted and makes the equality trivial.'],
      ['20',c20,'n ≥ 4'],['21',c21,'n ≥ 6'],['22','X[j,k] H[j,k] = H[k,j] X[j,k]','n = 2 only. Derivable for n ≥ 3.']],
    links:[[PAPERS.clement19.pdf+'#page=9','Note after Remark 3.4'],[PAPERS.clement19.pdf+'#page=10','Lemma 3.5']]
  },{
    id:'mlreverse',paper:'ch',group:real,name:'Real matrices with reverse indices',range:all,
    gates:dxh,blocks:'XH',where:'Theorem 4.4',page:7,table:'Figure 6',at:6,
    claim:'Add two equations for reversed pairs to the Hadamard-Π presentation. Both orders are now letters of the alphabet.',
    defs:[realDefs,zero+sorted+' The decreasing pairs on the left of (e1) and (e2) are the only exceptions.'],
    rules:[...fang,['e1','X[c,b] = X[b,c]','b < c'],['e2','H[c,b] = X[b,c] H[b,c] X[b,c]','b < c']]
  },{
    id:'mlshortreal',paper:'ch',group:real,name:'Real matrices in twelve families',range:all,
    gates:dxh,blocks:'XH',where:'Proposition 4.8',page:7,table:'Figure 7',at:6,
    claim:'These twelve families give a smaller presentation of the same real orthogonal group.',
    defs:[realDefs,zero+'Use distinct values for different letters, in any order. Starred rules with numeric indices apply only at the positions shown.'],
    rules:[['a1*','D[0]² = I'],fang[1],fang[2],['b1*',commute('D[0]','D[1]'),'n ≥ 2'],
      ['b4*',commute('D[1]','H[0,2]'),'n ≥ 3'],['b6*',commute('H[0,1]','H[2,3]'),'n ≥ 4'],
      fang[9],fang[13],fang[15],['d3*',c20,'n ≥ 4'],['d4*',c21,'n ≥ 6'],['e2*','H[c,b] X[b,c] = X[b,c] H[b,c]']]
  });
  const paired={
      defs:[
        'Each parenthesis is one letter. D[a] = (−1)[a]. Use indices 0 to N−1. Either order is allowed in X and H, with distinct indices within each. Different letters may overlap. Matrix products act rightmost first.',
        'The subgroup has even H count and even total D plus X count. N is the matrix dimension. For the Gray words below take N = 2ᵏ, k ≥ 3, with G(u) the k-bit string for u XOR ⌊u/2⌋, most significant bit first.',
        'For (35), start with the list (0,1,3,2) and marker m = 4. Match the list to (a,b,c,d) from right to left. To replace a current entry i by u ≠ i, swap i and u throughout the list and marker. Prepend (D[new m] X[u,i]) to Σ and append (D[old m] X[u,i]) to Σ′. Both words start empty.',
        'For (36) and (37), x, y, z are possibly empty bitstrings. W₁ and W₂ use the encoded swaps and flips of Definition 8.2 and Appendix A.4.1. In execution order, move the first varying bit right across y, then the pair across z one bit at a time by adjacent swaps. In W₁ also exchange the final two bits. Flip the controls set to 1 from left to right, apply (H[0,1] H[3,2]), then undo all flips and swaps in reverse order.'
      ],
      rules:[
        ['20','(D[a] D[a]) = I'],
        ['21','(D[a] D[b]) = (D[b] D[a])'],
        ['22','(D[a] D[b]) (D[b] D[c]) = (D[a] D[c])'],
        ['23','(D[a] D[a+1]) = (D[a] X[a,a+1])²'],
        ['24','(D[a] X[a,a+1]) (D[a+1] X[a+1,a+2]) (D[a] X[a,a+1]) = (D[a+1] X[a+1,a+2]) (D[a] X[a,a+1]) (D[a+1] X[a+1,a+2])'],
        ['25','(D[a] X[a,c]) = (D[a+1] X[a,a+1]) (D[a+1] X[a+1,c]) (D[a] X[a,a+1])','a+1 < c and c−a odd.'],
        ['26','(D[c] X[a,c]) = (D[a+1] X[a,a+1]) (D[c] X[a+1,c]) (D[a] X[a,a+1])','a+1 < c and c−a odd.'],
        ['27','(D[a] X[a,c]) = (D[c−1] X[c−1,c]) (D[a] X[a,c−1]) (D[c] X[c−1,c])','a+1 < c and c−a even.'],
        ['28','(D[c] X[a,c]) = (D[c−1] X[c−1,c]) (D[c−1] X[a,c−1]) (D[c] X[c−1,c])','a+1 < c and c−a even.'],
        ['29','(D[a] X[a,a+1]) (D[a+1] X[a,a+1]) = I'],
        ['30','(D[c] X[a,b]) = (D[c] D[a]) (D[a] X[a,b])','a, b, c distinct.'],
        ['31','(D[a+1] D[c]) (D[a] X[a,a+1]) = (D[a] X[a,a+1]) (D[a] D[c])','c ∉ {a,a+1}.'],
        ['32','(D[a] X[a,a+1]) (D[b] X[b,b+1]) = (D[b] X[b,b+1]) (D[a] X[a,a+1])','a+1 < b.'],
        ['33','(D[b] X[a,b]) = (D[b] X[b,a])'],
        ['34','(X[a,b] X[c,d]) = (D[a] X[a,b]) (D[b] X[c,d])','a ≠ b and c ≠ d.'],
        ['35','(H[a,b] H[c,d]) = Σ[a,b,c,d] (H[0,1] H[3,2]) Σ′[a,b,c,d]','Four distinct indices. Neither Gray pattern below applies.'],
        ['36','(H[a,b] H[c,d]) = W₁','(G(a),G(b),G(c),G(d)) = (x0y0z,x1y0z,x0y1z,x1y1z).'],
        ['37','(H[a,b] H[c,d]) = W₂','(G(a),G(b),G(c),G(d)) = (x0y0z,x0y1z,x1y0z,x1y1z).'],
        ['38','(D[a] X[a,a+1]) (H[0,1] H[3,2]) = (H[0,1] H[3,2]) (D[a] X[a,a+1])','a ≥ 4.'],
        ['39','(D[0] D[1]) (H[0,1] H[3,2]) = (H[0,1] H[3,2]) (D[0] D[1])'],
        ['40','(D[3] D[4]) (H[0,1] H[3,2]) = (H[0,1] H[3,2]) (D[3] D[4]) (D[2] X[2,3])'],
        ['41','(H[0,1] H[3,2])² = I'],
        ['42','(H[a,b] H[e,f]) (H[e,f] H[c,d]) = (H[a,b] H[c,d])','a ≠ b, c ≠ d and |{a,b,c,d}| ≤ 3. Use the two smallest indices e < f outside {a,b,c,d}.'],
        ['43','(H[0,1] H[3,2]) (H[3,2] H[4,5]) = (X[0,3] X[1,2]) (H[3,2] H[4,5]) (X[0,3] X[1,2])'],
        ['44','(X[0,3] X[1,2]) (H[0,1] H[3,2]) = (H[0,1] H[3,2]) (X[0,3] X[1,2])'],
        ['45','(H[0,1] H[7,6]) (H[0,3] H[1,2]) (H[0,1] H[7,6]) (D[0] D[1]) (H[0,3] H[1,2]) = (H[0,3] H[1,2]) (D[0] D[1]) (H[0,1] H[7,6]) (H[0,3] H[1,2]) (H[0,1] H[7,6])'],
        ['46','(H[0,1] H[7,6]) (H[0,3] H[1,2]) (H[3,4] H[2,5]) (H[3,2] H[4,5]) (H[7,6] H[4,5]) (D[2] D[3]) (H[3,4] H[2,5]) (H[0,3] H[1,2]) = (H[0,3] H[1,2]) (H[3,4] H[2,5]) (D[2] D[3]) (H[7,6] H[4,5]) (H[3,2] H[4,5]) (H[3,4] H[2,5]) (H[0,3] H[1,2]) (H[0,1] H[7,6])']
      ],
      links:[
        ['https://arxiv.org/pdf/2602.06644#page=7','Proposition 4.6'],
        ['https://arxiv.org/pdf/2602.06644#page=8','Theorem 4.10'],
        ['https://arxiv.org/pdf/2602.06644#page=9','Figure 8'],
        ['https://arxiv.org/pdf/2602.06644#page=10','Gray encoding'],
        ['https://arxiv.org/pdf/2602.06644#page=27','W₁ and W₂'],
        ['https://arxiv.org/pdf/2602.06644#page=244','Σ and Σ′'],
        ['https://arxiv.org/pdf/2612.27300#page=25','EquaCert · Table 2']
      ]
  };
  rows.push({...paired,id:'mlpairs',paper:'ch',group:'⟨𝒫ₙ⟩',name:'Even-parity real subgroup',range:'n ≥ 8',min:8,
    gates:'DD, DX, XX, HH',blocks:'XH',where:'Theorem 4.10',page:8,table:'Figure 8',at:9,
    claim:'The paper states the presentation for N ≥ 8. The Gray-code construction and the linked proofs cover N = 2ᵏ, k ≥ 3. Here N is the matrix dimension n.',
    restriction:'Gray encoding checked for n = 2ᵏ only',
    links:paired.links.slice(3).concat([[code+'Real-Clifford+CH/Auxiliary/Theorem410Proof.agda','Agda · powers of two'],
      [code.split('Agda/')[0]+'Lean/QCert/RealCliffordCH/Sec8/Thm410Proof.lean#L33','Lean · powers of two']]),
    note:['Correction notes','Figure 8 · Index and control conventions',
      'Equations (30), (34) and (42) leave index restrictions implicit. In (36) and (37) the original encoding flips controls specified as zero.',
      'Require distinct indices inside each X or H. To move the selected control word to zero, flip exactly its 1 bits. EquaCert Table 2 records both corrections.',
      [[pdf('2602.06644',9),'Figure 8'],[eq(25),'EquaCert · Table 2']]]
  });

  // Reductions of the same matrix groups have distinct proof scopes.
  const reduced='The index set starts at 0. Obtain a displaced letter by conjugating its base letter by a permutation taking its ordered indices to the indicated positions. Use adjacent swaps to write the permutation.';
  const sx=j=>'X['+j+','+(j+1)+']';
  const braid=(a,b)=>a+' '+b+' '+a+' = '+b+' '+a+' '+b;
  const u4=code+'Clifford+T-2qubit/Greylyn-Simplified.agda';
  const u8=code+'Clifford+CS-3qubit/Step2/';
  rows.push({
    id:'mlfour',paper:'bst',group:'U₄(𝔻[ω])',name:'Five generators in dimension four',range:'n = 4',only:4,
    gates:'ω[0], H[0,1], X[j,j+1]',blocks:'XH',where:'Agda development',page:11,table:'S1–S19',url:u4+'#L105-L129',
    claim:'These 19 relations present the group used in the two-qubit proof. Agda checks the reduction from Greylyn’s presentation.',
    defs:[dyad+' '+phase+' Use 0 ≤ j ≤ 2. '+reduced],
    rules:number(1,['ω[0]⁸ = I','H[0,1]² = I',...[0,1,2].map(j=>sx(j)+'² = I'),
      commute('ω[0]','ω[1]'),commute('ω[2]','H[0,1]'),commute('ω[0]',sx(1)),commute('ω[0]',sx(2)),
      commute('H[0,1]','H[2,3]'),commute('H[0,1]',sx(2)),commute(sx(0),sx(2)),braid(sx(0),sx(1)),braid(sx(1),sx(2)),
      commute('ω[0] ω[1]',sx(0)),commute('ω[0] ω[1]','H[0,1]'),'H[0,1] X[0,1] = ω[1]⁴ H[0,1]',
      'H[0,1] ω[0]² H[0,1] = ω[0]⁶ H[0,1] ω[0]³ ω[1]⁵',commute('H[0,1] H[2,3]','H[0,2] H[1,3]')]).map(([i,s])=>['S'+i,s]),
    links:[[u4+'#L515-L522','Agda · relative completeness']],
    note:['Source notes','Verification scope','The Agda reduction transports derivations from Greylyn to the smaller alphabet.',
      'The file does not formalise the reverse implication. The verification of Greylyn’s full presentation is recorded separately.',[[u4+'#L4-L12','Scope in the Agda source']]]
  });
  const series=(s,items)=>items.map((w,j)=>['S'+s+'abcdefghijklmno'[j],w]);
  const adj=Array.from({length:7},(_,i)=>sx(i));
  rows.push({
    id:'mleight',paper:'bscs',group:'U₈(𝔻[i])',name:'Nine generators in dimension eight',range:'n = 8',only:8,
    gates:'i[0], K[0,1], X[j,j+1]',blocks:'XG',where:'Agda development',page:11,table:'Step 2',url:u8+'Theorem.agda#L280-L336',
    claim:'Step 2 reduces the Gaussian dyadic presentation to 48 relations. Its Agda proofs compare these relations with Step 1.',
    defs:[dyad+' '+phase+' '+kdef+' Use 0 ≤ j ≤ 6. '+reduced],
    rules:[['S1','i[0]⁴ = I'],...series(3,adj.map(a=>a+'² = I')),['S4a',commute('i[1]','i[0]')],['S4b',commute('i[2]','K[0,1]')],
      ...series(5,adj.slice(1).map(a=>commute('i[0]',a))),['S6',commute('K[2,3]','K[0,1]')],
      ...series(7,adj.slice(2).map(a=>commute('K[0,1]',a))),
      ...series(8,adj.flatMap((a,j)=>adj.slice(j+2).map(b=>commute(b,a)))),
      ...series(9,adj.slice(1).map((b,j)=>braid(b,adj[j]))),
      ['S10','K[0,1] i[1]² = X[0,1] K[0,1]'],['S11','i[1] K[0,1] i[1] K[0,1] = K[0,1] i[1]³'],
      ['S12',commute('K[0,1]','i[0] i[1]')],['S14','K[0,1]² i[0] i[1] = I'],['S15',commute('K[0,2] K[1,3]','K[0,1] K[2,3]')]],
    links:[[u8+'Completeness.agda#L107','Agda · relative completeness'],[u8+'Soundness.agda#L91','Agda · relative soundness']]
  });
  const bf=[
      {
        group: 'ℤᵣ ≀ Sₙ',
        name: 'Monomial matrices · one phase per coordinate',
        claim: 'These relations present all n × n monomial matrices whose nonzero entries are r-th roots of unity. The normal form is a diagonal phase vector followed by a permutation.',
        defs: [
          'Take n ≥ 1 and integer r ≥ 1. Use 0-based indices. Let D[a] = exp(2πi/r)[a] for 0 ≤ a < n and s[j] = X[j,j+1] for 0 ≤ j < n−1. Write σⱼ for the transposition (j j+1).',
          'At r = 1 this gives permutations. At r = 2 it gives signed permutations. The parameter r is the phase order.',
          'Agda checks the abstract semidirect product (ℤᵣ)ⁿ ⋊ Sₙ. Its matrix realization sends the two factors to diagonal phases and permutation matrices.'
        ],
        rules: [
          ['1','D[a]ʳ = I'],
          ['2','D[a] D[b] = D[b] D[a]','a ≠ b'],
          ['3','s[j]² = I'],
          ['4','s[j] s[j+1] s[j] = s[j+1] s[j] s[j+1]','0 ≤ j < n−2'],
          ['5','s[j] s[k] = s[k] s[j]','|j−k| > 1'],
          ['6','s[j] D[a] = D[σⱼ(a)] s[j]']
        ],
        links: [
          ['https://arxiv.org/pdf/2611.40581#page=15','Bian & Feng · §5.2'],
          ['https://doi.org/10.5281/zenodo.23660617','Agda · wreath-presentation']
        ]
      },
      {
        group: 'U₃(𝔻[i])',
        name: 'Gaussian dyadics · four generators',
        claim: 'The eleven relations give a presentation isomorphic to an amalgamated product with an alternating normal form. Agda verifies this isomorphism between presentations. The identification with the matrix group uses the Bian–Selinger presentation.',
        defs: [
          'Take n = 3 and 𝔻 = ℤ[1/2]. The generators are i[0], X[0,1], X[1,2] and K[0,1], with K = exp(−iπ/4)H. Keep the phase. Products use matrix order.',
          'Use i[1] = X[0,1] i[0] X[0,1] and i[2] = X[1,2] i[1] X[1,2]. The labels follow the Agda source.'
        ],
        rules: [
          ['S1','i[0]⁴ = I'],
          ['S3a','X[0,1]² = I'],
          ['S3b','X[1,2]² = I'],
          ['S4a','i[1] i[0] = i[0] i[1]'],
          ['S5a','i[0] X[1,2] = X[1,2] i[0]'],
          ['S9a','X[1,2] X[0,1] X[1,2] = X[0,1] X[1,2] X[0,1]'],
          ['S10','K[0,1] i[1]² = X[0,1] K[0,1]'],
          ['S11','i[1] K[0,1] i[1] K[0,1] = K[0,1] i[1]³'],
          ['S12','K[0,1] i[0] i[1] = i[0] i[1] K[0,1]'],
          ['S14','K[0,1]² i[0] i[1] = I'],
          ['S4b','i[2] K[0,1] = K[0,1] i[2]']
        ],
        links: [
          ['https://arxiv.org/pdf/2611.40581#page=17','Bian & Feng · §5.6'],
          ['https://arxiv.org/pdf/2611.40581#page=22','Verification scope · §7.5'],
          ['https://doi.org/10.5281/zenodo.23660617','Agda · Examples/Amalgamations/U33Di.agda'],
          ['https://arxiv.org/pdf/2105.14047#page=7','Bian & Selinger · Theorem 3.1']
        ]
      }
  ];
  rows.push({...bf[1],id:'mlthree',paper:'nf261140581',range:'n = 3',only:3,
    gates:'i[0], X[0,1], X[1,2], K[0,1]',blocks:'XG',where:'§5.6',page:17,table:'Agda equations',url:bf[1].links[2][0],
    links:bf[1].links.slice(1)
  });
  const arw=pdf('2407.11152',11);
  rows.push({
    id:'mlreduced',paper:'tofhad',group:integral,name:'Dyadic matrices with one four-level generator',range:'n ≥ 4',min:4,
    gates:'D[0], X[a,b], K[0,1,2,3]',blocks:'XT',where:'§5.3',page:11,table:'Table 1 · Li et al.',url:pdf('2106.01175',6),
    claim:'Eliminate the other signs and four-level letters by substitution. This is the intermediate presentation in §5.3, before the further reduction to Figure 6.',
    defs:[dyad+' '+signs+' K = H ⊗ H. Indices start at 0. Keep all X[a,b] with a < b.',
      'Read the full table below with D[c] expanded as X[0,c] D[0] X[0,c] for c > 0. To expand K[a,b,c,d], start with K[0,1,2,3] and conjugate successively by X[3,d], X[2,c], X[1,b], X[0,a]. Skip swaps of equal coordinates.',
      'Use distinct values for different letters, increasing inside each operator. The transport equations (3c)–(3g) justify the substitutions.'],
    rules:liRules,
    note:['Correction notes','Figures 5–6 · Four-level identities',
      'With K = H ⊗ H, (78) repeats X[0,1] on the right. Equation (81) commutes two overlapping K blocks. The corresponding terms also appear in (63) and (66).',
      'Specialise Li, Ross and Selinger (4a) and (5a). They give X[0,1] K[0,1,2,3] = K[0,1,2,3] X[1,3] D[1] D[3] and K[0,1,2,3] K[1,3,4,5] = K[2,3,4,5] K[0,1,2,4]. These are the Zoo’s corrections. We retain all substituted relations without assuming the redundancy claims of §5.4.',
      [[pdf('2407.11152',10),'Figure 5'],[arw,'Figure 6'],[pdf('2106.01175',6),'Table 1 · (4a), (5a)']]]
  });
  const monomial='Phase permutations',continuous='Continuous matrices';
  rows.push({
    id:'mlmono',paper:'monomial',group:'G(r,1,n)',category:monomial,name:'One phase and adjacent swaps',range:all,
    gates:'t, s[j]',blocks:'X',where:'§2',page:4,table:'Equations (3)–(4)',at:4,
    claim:'All monomial matrices with r-th roots of unity as their nonzero entries. Each row and column has exactly one such entry.',
    defs:['For integer r ≥ 1 let t = exp(2πi/r)[1] and s[j] = X[j,j+1], 1 ≤ j < n. For n = 1 only the phase relation applies.',
      'The choices r = 1, 2 and 4 give permutations, signed permutations and Gaussian-integer unitaries, respectively.'],
    rules:[['3',braid('s[j]','s[j+1]'),'1 ≤ j ≤ n−2'],['3',commute('s[j]','s[k]'),'|j−k| > 1'],['3','s[j]² = I'],
      ['4','t s[1] t s[1] = s[1] t s[1] t','n ≥ 2'],['4',commute('t','s[j]'),'j > 1'],['4','tʳ = I']]
  },{...bf[0],id:'mlwreath',paper:'nf261140581',range:all,category:monomial,
    gates:'D[a], s[j]',blocks:'X',where:'§5.2',page:15,table:'Wreath product',at:15,links:bf[0].links.slice(1)
  },{
    id:'mlcomplex',paper:'imprimitive',group:'G(de,e,n)',category:monomial,name:'Restricted phase products',range:'n ≥ 2',min:2,
    gates:'t[i], s[j], z if d > 1',blocks:'XP',where:'Corollary 3.4',page:13,table:'Matrix forms',url:pdf('1810.12053',6),
    claim:'Take integers d, e ≥ 1 with de ≥ 2. Each row and column has a single nonzero entry, a de-th root of unity. The product of these entries must be a d-th root of unity.',
    defs:['Let ζ = exp(2πi/(de)). Indices i, k on t are read modulo de. The block t[i] acts on coordinates 1 and 2. Write s[j] = X[j−1,j] for 3 ≤ j ≤ n.',
      'When d > 1 also use z = (ζᵉ)[1]. When d = 1 omit z and its three relations, giving the Corran–Picantin presentation.'],
    rules:[['1','z t[i] = t[i−e] z','d > 1'],['2',commute('z','s[j]'),'d > 1'],['3','t[i] t[i−1] = t[k] t[k−1]'],
      ['4',braid('t[i]','s[3]'),'n ≥ 3'],['5',commute('s[j]','t[i]'),'j ≥ 4'],['6',braid('s[j]','s[j+1]'),'3 ≤ j < n'],
      ['7',commute('s[j]','s[ℓ]'),'|j−ℓ| > 1'],['8','zᵈ = I','d > 1'],['8','t[i]² = I'],['8','s[j]² = I']],
    links:[[pdf('1404.5430',4),'Theorem 2.1'],[pdf('0901.0645',5),'Corran–Picantin'],[pdf('1810.12053',5),'Neaime · Definitions 3.1 and 3.3']]
  });
  const spin='https://www.math.uni-kiel.de/algebra/de/ralf-koehl/public/spin-amalgams2016.pdf';
  paper('rotations',spin,'Spin covers of maximal compact subgroups of Kac–Moody groups and spin-extended Weyl groups',
    'David Ghatei, Max Horn, Ralf Köhl and Sebastian Weiß','Ghatei et al.',2015,'Preprint',
    'Real plane rotations give a presentation by overlapping three-dimensional subgroups.',
    'Theorem 9.9 uses the standard amalgam of type A. It gives an infinite family of relations.');
  rows.push({
    id:'mlrot',paper:'rotations',group:'SOₙ(ℝ)',category:continuous,name:'Adjacent plane rotations',range:'n ≥ 3',min:3,
    gates:'R[j](θ)',blocks:'R',where:'Theorem 9.9',page:18,table:'Definition 9.1',at:16,
    claim:'The standard amalgam presents the special orthogonal group using all relations on adjacent triples and commutation on disjoint pairs.',
    defs:['R[j](θ) rotates coordinates j and j+1, 1 ≤ j < n. Angles are real modulo 2π. This is an infinite presentation.',
      'For each adjacent triple take every pair of words u, v in rotations on the two neighbouring planes whose 3 × 3 matrices agree.'],
    rules:[['1','R[j](0) = I'],['2','R[j](α) R[j](β) = R[j](α+β)'],['3',commute('R[j](α)','R[k](β)'),'|j−k| > 1'],
      ['4','u = v','Use the same triple (j, j+1, j+2) on both sides, 1 ≤ j ≤ n−2.']],
    links:[['https://arxiv.org/abs/1502.07294','Preprint']]
  });
  // These presentations already have fully illustrated rule tables on their paper pages.
  const optical=[
    ['cvpprs','cvlov','Single-photon optics · ordered modes','P, B'],
    ['cvpassiveminimal','cvlofi','Single-photon optics · symmetric wiring','P, B, swaps']
  ].map(([id,paper,name,gates])=>({id,paper,name,gates,group:'Uₙ(ℂ)',category:continuous,range:all,existing:true}));
  return {rows,all:[...rows,...optical],forPaper:key=>rows.filter(s=>s.paper===key)};
})();
