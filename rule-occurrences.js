'use strict';
// Each entry is a reviewed occurrence of the same equation or schema, not
// a derivability claim. Keys are presentation IDs. Values are permanent
// equation URL keys (theory tables use row numbers, not printed labels).
// Never infer a match from a drawing, name, or coincident source labels.
const ruleOccurrences=(()=>{
  const names={
    qubit:'Qubit Clifford',real:'Real Clifford',ct:'Clifford+T',cs:'Clifford+CS',
    cnot:'CNOT-dihedral',makqubit:'Makary (CZ)',makreal:'Makary (real CZ)',
    orderedQ:'Makary (ordered CZ)',orderedR:'Makary (ordered real CZ)',
    selinger:'Selinger',stabilizer:'Makary, Ross & Selinger',bst:'Bian–Selinger (T)',
    bscs:'Bian–Selinger (CS)',acr:'Amy, Chen & Ross',dyadic:'CNOT+Rₖ',dyadicx:'CNOT+Rₖ with X',
    affcore:'Affine',afflinear:'Linear',affquadratic:'Quadratic',affcubic:'Cubic',
    cnotcat:'Category CNOT',comfort:'CNOT+H',integralBase:'W(E₈)',integral:'Integral',tofhad:'Toffoli+H',
    exactqc:'QC',alternativeqc:'QC′',ancillabounded:'QC / QC′ with ancillas',
    projectiveqc:'QC up to phase',channelbounded:'QC / QC′ with discard',
    qcsimplified:'Simplified QC',isometries:'Isometries',ancillak:'Ancillas (K²)',channelk:'Discard (K²)',
    cqc:'CQC',aqcclean:'AQC',rigcontrol:'Binary control',rigperm:'Controlled NOT',
    rigunitary:'Controlled unitaries',rigdiscrete:'Controlled discrete gates',rigmodal:'Modal circuits'
  };
  const links=new Map();
  function same(group){
    for(const [id,key] of Object.entries(group))links.set(id+'/'+key,group);
  }
  // Blake 2602.09874 Figs. 2, 3, 5–7, with abbreviations in Fig. 9;
  // Makary 2612.04550 §§2.3, 6.1–2 and Figs. 1, 5 (explicitly retained laws).
  // C and R refer to Selinger 1310.6813 Fig. 8 and Makary–Ross–Selinger
  // 2109.05655 Fig. 1. Bian–Selinger 2204.02217 Fig. 1 uses C3–C13
  // on two wires. Only S⁴ is shared here with 2306.08530 Fig. 2: K ≠ H.
  // The unscaled H is also Comfort 1904.10614 Fig. 3, and is used in
  // the exact unitary/control presentations cited below. No qutrit aliases.
  same({qubit:'H²',real:'H²',ct:'H²',makqubit:'C2',cs:'H²',makreal:'R3',
    selinger:'C2',stabilizer:'R3',orderedQ:'C2',orderedR:'R3',bst:'C4',comfort:'H.I',
    exactqc:3,alternativeqc:3,ancillabounded:8,qcsimplified:3,isometries:6,
    ancillak:8,cqc:6,aqcclean:14,rigunitary:7});
  same({qubit:'ω⁸',ct:'ω⁸',cs:'ω⁸',cnot:'ω⁸',selinger:'C1',makqubit:'C1',orderedQ:'C1',bst:'C3',acr:'R10'});
  same({qubit:'S⁴',cs:'S⁴',makqubit:'C3',orderedQ:'C3',selinger:'C3',bst:'C5',bscs:'C3'});
  same({qubit:'E',ct:'E',cs:'E'});
  same({qubit:'CZ',ct:'CZ'});
  same({qubit:'I',real:'I',cs:'I'});
  same({qubit:'B',real:'B',ct:'B',cs:'B',cnot:'B',exactqc:6,alternativeqc:6,ancillabounded:10});
  same({real:'−²',makreal:'R1',orderedR:'R1',stabilizer:'R1'});
  same({real:'Z²',makreal:'R2',orderedR:'R2',stabilizer:'R2'});
  same({makqubit:'B0',makreal:'B0'});
  same({stabilizer:'R4',orderedR:'R4',makreal:'R4'});
  same({selinger:'C4',orderedQ:'C4',makqubit:'C4',bst:'C6'});
  same({selinger:'C5',orderedQ:'C5',stabilizer:'R5',orderedR:'R5',bst:'C7'});
  same({selinger:'C12',stabilizer:'R13'});
  same({selinger:'C14',orderedQ:'C14',makqubit:'C14'});
  for(const key of ['R10','R11','R12','R16'])same({stabilizer:key,orderedR:key});
  same({orderedR:'R*',makreal:'R*'});
  for(let i=6;i<=11;i++){
    const key='C'+i;
    same({selinger:key,bst:'C'+(i+2),...(i>=10?{orderedQ:key}:{})});
  }
  same({ct:'HTH',bst:'C20'});

  // Amy–Chen–Ross 1701.00140 Fig. 1 and Blake Figs. 3, 5, 7.
  // The T control law is distinct from the identically named S law.
  // Makary 2612.09396 Fig. 3 explicitly shares its entire upper panel.
  same({ct:'T⁸',cnot:'T⁸',acr:'R7'});
  same({ct:'TX',cnot:'TX'});
  same({ct:'CPh',cnot:'CPh',acr:'R12'});
  same({cnot:'X²',acr:'R1',dyadicx:'DX'});
  same({cnot:'I',acr:'R6'});
  same({cnot:'C²T',acr:'R9'});
  same({cnot:'C³T',acr:'R13'});
  same({dyadicx:'BX',acr:'R3'});
  for(const key of ['F₁','B1','B2','T1','Fᵣ'])same({dyadic:key,dyadicx:key});

  // Cockett et al. 1707.02348 CNT.1–9, Comfort Figs. 1 and 3.
  same({cnotcat:'CNT.1',comfort:'CNOT.1',qcsimplified:5,isometries:8,ancillak:10});
  same({cnotcat:'CNT.2',comfort:'CNOT.2',real:'CX²',acr:'R4'});
  for(const key of ['3','4a','4b','5','6','7a','7b','8','9'])
    same({cnotcat:'CNT.'+key,comfort:'CNOT.'+key});

  // Blake 2603.06466, after Def. 19: Figs. 1, 3–5 are cumulative.
  // The same source numbers recur; each destination retains its own d.
  for(let i=1;i<=8;i++)same({affcore:i,afflinear:i,affquadratic:i,affcubic:i});
  for(let i=19;i<=23;i++)same({afflinear:i,affquadratic:i,affcubic:i});
  for(let i=24;i<=30;i++)same({affquadratic:i,affcubic:i});

  // Amy–Ross–Wesley 2407.11152 Figs. 4, 7, 8. These are the corrected
  // versions throughout, including rK (EquaCert 2612.27300 §5.1, Table 2).
  for(let i=1;i<=46;i++)same({integralBase:i,integral:i,tofhad:i});
  for(let i=83;i<=101;i++)same({integral:i,tofhad:i});
  same({integral:'rK',tofhad:'rK'});

  // Clément–Delorme–Perdrix 2311.07476 Figs. 1, 3, 5, 6 and §5.
  // Clément et al. 2303.03117 Figs. 2, 4–6 explicitly specify inheritance.
  // Separate exact and phase-free forms. Do not equate different Euler
  // parameter maps or identify the K* family with its two-wire instance.
  same({exactqc:1,alternativeqc:1,ancillabounded:7});
  same({exactqc:2,alternativeqc:2,ancillabounded:6,qcsimplified:2,isometries:5,ancillak:7});
  same({exactqc:4,alternativeqc:4,ancillabounded:5,qcsimplified:4,isometries:7,ancillak:9});
  same({exactqc:5,alternativeqc:5,ancillabounded:9,qcsimplified:7,isometries:10,ancillak:11});
  same({exactqc:7,alternativeqc:7,ancillabounded:11,qcsimplified:8,isometries:11,ancillak:12});
  same({exactqc:8,ancillabounded:12,qcsimplified:9,isometries:12,ancillak:13});
  same({exactqc:9,ancillabounded:13});
  same({exactqc:10,alternativeqc:10});
  same({alternativeqc:8,ancillabounded:14});
  same({alternativeqc:9,ancillabounded:15});
  same({qcsimplified:1,isometries:4,ancillak:6});
  same({qcsimplified:6,isometries:9,ancillak:3,ancillabounded:4});
  same({qcsimplified:10,isometries:13,ancillak:14});
  same({qcsimplified:11,isometries:14});
  same({isometries:1,ancillak:4,ancillabounded:2});
  same({isometries:2,ancillak:5,ancillabounded:3});
  same({ancillak:1,ancillabounded:1});
  same({projectiveqc:1,channelbounded:8,channelk:8});
  same({projectiveqc:2,channelbounded:12,channelk:9});
  same({projectiveqc:3,channelbounded:9,channelk:12});
  same({projectiveqc:4,channelbounded:10});
  same({projectiveqc:5,channelbounded:11,channelk:13});
  same({projectiveqc:6,channelbounded:13});
  same({projectiveqc:7,channelbounded:14});
  for(const [channelbounded,channelk] of [[1,3],[2,6],[3,7],[4,1],[5,2],[6,4],[7,11]])
    same({channelbounded,channelk});

  // Delorme–Perdrix 2508.21756 Defs. 7 and 9, Figs. 3, 5–6.
  // Omit the derived conjugation example, which has a different role.
  for(let i=1;i<=12;i++)if(i!==6)same({cqc:i,aqcclean:i+8});
  // Heunen et al. 2510.05032 Fig. 1, Theorems 9, 25, 28 and 29.
  // The eight structural schemata use the involution of each model.
  for(let i=1;i<=8;i++)same({rigcontrol:i,rigperm:i+2,rigunitary:i+8,rigdiscrete:i+4,rigmodal:i+4});

  return function ruleOccurrences(setId,label){
    const group=links.get(setId+'/'+label);
    if(!group)return '';
    const current=byPresentation.get(setId);
    const row=current?.rows.find(r=>r[0]===String(label));
    if(!row)return '';
    const peers=[];
    for(const [id,key] of Object.entries(group)){
      if(id===setId)continue;
      const s=byPresentation.get(id),r=s?.rows.find(r=>r[0]===String(key));
      // Fail closed on catalogue drift. This only checks a curated match;
      // equal gate strings in different languages do not establish one.
      if(!r||![2,3,4].every(i=>row[i]===r[i]))continue;
      const paper=PAPERS[s.topic?sourceForLaw(s.topic,s.topic.rules[key-1]):s.rulePaper||s.paper];
      const ref=s.topic?s.topic.rules[key-1][4]:'Rule '+key;
      const paired=['integralBase','integral','tofhad'].includes(id);
      const repair=!paired?'':key==='rK'?' · restored by Bian, Li et al. (2026), §5.1':
        [33,97,100].includes(Number(key))?' · corrected by Bian, Li et al. (2026), Table 2':'';
      const variant=r[1].match(/ · (QC′?)$/);
      const name=variant?names[id].replace('QC / QC′',variant[1]):names[id];
      const description=name+' · '+paper.short+' ('+citationYear(paper)+') · '+ref+repair;
      const anchor='<a href="'+esc(catalogueLink(s,r))+'" aria-label="'+esc(description)+'" title="'+esc(description)+'">'+esc(name)+'</a>';
      // Keep within-paper variants nearest for tables of inherited axioms.
      peers.push({anchor,near:s.kind==='topic'&&s.paper===current.paper});
    }
    const items=peers.sort((a,b)=>Number(b.near)-Number(a.near)).map(item=>item.anchor);
    if(!items.length)return '';
    const more=items.length>3?'<details><summary aria-label="Show '+(items.length-3)+' more presentations">+'+(items.length-3)+' more</summary><div>'+items.slice(3).join(' · ')+'</div></details>':'';
    return '<div class="rule-occurrences"><span>Also appears in</span> '+items.slice(0,3).join(' · ')+
      (more?' '+more:'')+'</div>';
  };
})();
