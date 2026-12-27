'use strict';
// Keep existing site identifiers intact. One paper can have several presentations,
// and a theorem about a lower bound or an algorithm need not supply any rules.
const catalogueEntries=(()=>{
  const legacy=SETS.map(s=>({...s,name:presentationTitles[s.id]||s.name,kind:'legacy',full:true,rows:RULES[s.id],href:'#set/'+s.id}));
  const journal={id:'iwama',paper:'iwama',name:'CNOT-based Boolean transformations',
    family:'Reversible',dim:'Bits',gates:'CNOT transformations',scope:'Boolean circuits',
    note:PAPERS.iwama.scope,reference:'Article',rules:[]};
  const selections=normalAdd.map(s=>({...s,role:'Selected rewrites',reference:'Source'}));
  const sources=[...moreSets,...affineArt,...booleanArt,...dyadicAdd,...foundationsAdd,
    ...additionalRules,...algebraRules,...selections,journal];
  const extra=sources.map(s=>{
    if(s.reference)editionNotes[s.id]=[s.reference,s.note,s.notation];
    if(s.paper==='dyadic')editionNotes[s.id][2]=s.notation;
    return {...s,kind:'edition',rows:s.rules,href:'#presentation/'+s.id,
      complete:!s.role&&s.scope==='All widths'?Infinity:undefined};
  });
  // A full list includes a drawing for each source schema. A finite instance
  // can illustrate a schema. Supplementary laws alone never qualify.
  const fullSources={
    channeluniversal:1,
    exactqc:10,alternativeqc:10,projectiveqc:8,qcoriginal:18,qcsimplified:11,
    cqc:13,ccqc:5,polycontrol:25,hqc:27,rigcontrol:8,mixedtoffoli:5,pbscontrol:10,
    cvfinitephoton:15,cvpassiveminimal:5,cvvacuum:18
  };
  const supplemental={
    cqc:'Nine local axioms, three structural laws and one derived equation.',
    polycontrol:'Twenty-two local schemata and three derived control laws.',
    hqc:'Twenty-three relations from Figure 4 and four background equations.'
  };
  const languages={
    measuredterms:'Measurement terms',pureqml:'Typed isometries',quantumcase:'Coherent branches',
    mixedtoffoli:'Bits',rigperm:'Bits',rigmodal:'Binary field',polycontrol:'Finite qudits',
    colouredpbs:'Optical paths',pbscontrol:'Optical paths',cvclassical:'Real variables',
    cvpaths:'Optical paths',cvlagrangian:'Real variables',cvdiscard:'Real variables'
  };
  // These entries are illustrative equations or witnesses. They do not
  // assert completeness of the rules or the existence of a finite basis.
  const examples={qcwidth:'Width witnesses',signaturewidth:'Width witness',qceulerlimit:'Derived equations',
    controlbases:'Examples',rigv:'Partial result',cvfockapplications:'Applications',
    cvzwlifting:'Partial axioms',channeluniversal:'Example',mixedtransfer:'Extension rule'};
  const allWidths=new Set(['exactqc','alternativeqc','projectiveqc','qcoriginal','qcsimplified','cqc','ccqc',
    'rigperm','rigmodal','mixedtoffoli','realch','polycontrol','rigunitary','cvpassiveminimal']);
  const scopes={
    qcwidth:'Controlled phases',signaturewidth:'Dyadic phases',qceulerlimit:'Euler angles',
    controlbases:'Basis tests',rigv:'Controlled √X',cvfockapplications:'Fock-space amplitudes',
    channeluniversal:'Dilation example',mixedtransfer:'Discard an isometry',cvzwlifting:'Finite-support inputs',
    cvgaussian:'Gaussian relations',isometries:'Isometries',ancillak:'Clean release',ancillabounded:'Clean release',
    channelk:'Channels',channelbounded:'Channels',controlledonewire:'One target',thesisextensions:'Isometries & channels',
    measuredterms:'Measurement',linearzx:'Linear phases',allzx:'Arbitrary angles',aqcclean:'Clean release',
    controlledprop:'Unitaries & isometries',hqc:'Unitary powers',rigcontrol:'Structural laws',rigdiscrete:'Discrete fragments',
    eqcdcontrol:'Unitary and measurement rules',quantumcase:'Regular circuits',pureqml:'Typed terms',pbscontrol:'Path maps',
    colouredpbs:'Labelled paths',cvzxgaussian:'Up to scalar',cvonemode:'One mode',cvlagrangian:'Lagrangian relations',
    cvdiscard:'Discard',cvclassical:'Gaussian relations',cvfinitephoton:'Finite support',cvvacuum:'Single photon',
    cvpprs:'Fixed polarisation',cvqpath:'Closed amplitudes',cvpaths:'Mode matrices'
  };
  const featured=new Set(['exactqc','cqc','cvpassiveminimal','mixedtoffoli','realch','cvgaussian','polycontrol']);
  const topics=theories.filter(t=>t.rules.length).map(t=>{
    const dim=languages[t.id]||(t.branch==='cv'?'Optical modes':'Qubits');
    const inventory=typeof ruleInventories==='undefined'?null:ruleInventories.get(t.id);
    const full=(inventory?.expected??fullSources[t.id])===t.rules.length&&t.rules.every(r=>schemeSpec(r));
    const scope=allWidths.has(t.id)?'All widths':scopes[t.id]||'See theorem';
    const rows=t.rules.flatMap((r,i)=>{
      const spec=schemeSpec(r);
      return spec?[[String(i+1),r[0],spec.n,spec.a,spec.b,spec.note,r[5]]]:[];
    });
    return {id:t.id,name:t.name,paper:t.paper,kind:'topic',href:theoryURL(t),family:branches[t.branch].name,
      dim,gates:t.model,full,rows,scope,topic:t,exampleKind:examples[t.id],explanation:inventory?.summary||supplemental[t.id],
      complete:allWidths.has(t.id)?Infinity:undefined,
      minimal:independentSets.has(t.id)&&allWidths.has(t.id)?Infinity:undefined};
  });
  const sequence=[...legacy,...extra,...topics];
  // Lead with examples from different kinds of circuits. Keep the remaining
  // presentations in source order, with bibliographic entries at the end.
  const top=['qubit','prime','ct','tofhad','exactqc','cvpassiveminimal','realch','cqc'];
  return sequence.map(s=>({...s,coverage:!s.rows.length?'Indexed':s.full?'Fully illustrated':'Partially illustrated'}))
    .sort((a,b)=>{
      const pos=s=>top.includes(s.id)?top.indexOf(s.id):!s.rows.length?99:featured.has(s.id)?10:11;
      return pos(a)-pos(b);
    });
})();
const byPresentation=new Map(catalogueEntries.map(s=>[s.id,s]));
const coverageLabels=['Fully illustrated','Partially illustrated','Indexed'];
const catalogueSources=new Set(catalogueEntries.map(s=>s.paper));
const catalogueRowCount=catalogueEntries.reduce((n,s)=>n+s.rows.length,0);
// Filter by the language of the equation, independently of the proof method.
// The original inventories and their numbered links stay available to papers.
const circuitRuleEntries=(()=>{
  const mixed={
    cvonemode:{name:'One-mode Gaussian gates',codes:'1 2 3 4 5 6 7 10 11 12 13 16 17 19 20 21 22 23 24 25 26 27 28 29'},
    cvzxgaussian:{name:'Gaussian phases, rotations and multipliers',codes:'2 3 4 25'},
    cvfockapplications:{name:'Photon-counting parity',codes:'3'}
  };
  return catalogueEntries.flatMap(s=>{
    if(s.id==='linearzx'||s.id==='allzx')return [];
    const subset=mixed[s.id];
    if(!subset)return [s];
    const codes=new Set(subset.codes.split(' '));
    return [{...s,name:subset.name,rows:s.rows.filter(r=>codes.has(r[0])),
      href:s.href+'?view=circuit',circuitOnly:true,role:'Selected rewrites',
      full:false,coverage:'Partially illustrated'}];
  });
})();
const circuitRowCount=circuitRuleEntries.reduce((n,s)=>n+s.rows.length,0);
const catalogueLink=(s,r)=>s.kind==='legacy'?ruleHref(s,r):s.circuitOnly?
  theoryURL(s.topic)+'/'+r[0]+'?view=circuit':s.href+'/'+encodeURIComponent(r[0]);
function paperPresentations(key){
  return catalogueEntries.filter(s=>s.paper===key&&s.kind==='edition')
    .map(s=>'<a href="'+s.href+'">'+esc(s.name)+' · '+(s.rows.length?s.rows.length+' diagrams':'index')+' →</a>').join('');
}
function coverageMark(s){
  const key=s.coverage===coverageLabels[0]?'full':s.rows.length?'part':'index';
  return '<span class="art-level art-'+key+'">'+s.coverage+'</span>';
}
function catalogueScope(s){
  return s.kind==='legacy'?fmt(s,s.complete):s.scope;
}
function catalogueMinimal(s){
  if(s.kind==='legacy')return fmt(s,s.minimal);
  if(s.role)return '—';
  if(s.paper==='makary')return 'Minimum proved';
  if(s.id==='colouredpbs')return 'Independent for nontrivial M';
  return independentSets.has(s.id)?'Independent':s.paper==='dyadic'?'Minimum proved':'Not listed';
}
// Catalogue rows are immutable for this page load. Cache markup, never DOM nodes.
const catalogueImages=new Map();
function catalogueDrawing(s,r){
  const key=catalogueLink(s,r);
  if(catalogueImages.has(key))return catalogueImages.get(key);
  const directed=s.id==='cvpprs';
  const word=directed?[r[0],r[1]+' · left to right',...r.slice(2)]:r;
  const svg=equation(s.kind==='legacy'?s.id:s.name,word,'full',Infinity,directed);
  catalogueImages.set(key,svg);
  return svg;
}
function catalogueCard(s){
  const examples={tofhad:'105',affcubic:'38',cvpassiveminimal:'3',exactqc:'5',cqc:'9',realch:'2'};
  const r=s.rows.find(row=>row[0]===(s.example||examples[s.id]))||s.rows.find(row=>row[2]===2&&row[3].length>5&&row[3].length+row[4].length<40)
    ||s.rows.find(row=>row[2]>0&&row[3].length<28)||s.rows[0];
  const art=r?'<div class="drawing">'+catalogueDrawing(s,r)+'</div>':
    '<div class="drawing reference-preview"><span>'+icon('papers',23)+esc(s.gates)+'</span></div>';
  return '<a class="card catalogue-entry '+s.id+'" href="'+s.href+'">'+art+'<div class="info">'+
    '<h3>'+esc(s.name)+'</h3><div class="byline">'+esc(source(s))+'</div>'+
    '<div class="catalogue-scope">'+esc(catalogueScope(s))+' · '+(r?s.rows.length+' diagram'+(s.rows.length===1?'':'s'):'Source only')+'</div></div></a>';
}
function catalogueTable(sets){
  return '<div class="table"><table><thead><tr><th>Rule set</th><th>Coverage</th><th>Diagrams</th><th>Scope</th><th>Minimality</th><th>Minimum size</th><th>Source</th></tr></thead><tbody>'+
    sets.map(s=>'<tr><td><a href="'+s.href+'">'+esc(s.name)+'</a></td><td>'+coverageMark(s)+'</td><td>'+s.rows.length+'</td><td>'+
      esc(catalogueScope(s))+'</td><td>'+catalogueMinimal(s)+'</td><td>'+(s.kind==='legacy'?minimum(s):
      s.paper==='dyadic'?(s.id==='dyadic'?'k + 4':'k + 8'):s.paper==='makary'?s.rows.length:'Not listed')+'</td><td>'+
      ext(s.kind==='legacy'?pdf(s):pageURL(s.paper,s.page||s.topic?.page),esc(source(s)))+'</td></tr>').join('')+'</tbody></table></div>';
}
function catalogueRules(s,rows,gallery=false,caption='',samples=null,initial=Infinity,inTable=false){
  const cards=rows.map((r,i)=>{
    const sample=samples?samples.includes(r[0]):i<3;
    const index=Number(r[0])-1;
    const [label,name]=s.topic?ruleHeading(s.topic,s.topic.rules[index],index):r;
    return '<a class="card small '+s.id+'"'+(sample?' data-sample':'')+' href="'+catalogueLink(s,r)+'"><div class="drawing">'+(i<initial?catalogueDrawing(s,r):'')+
      '</div><div class="info"><span class="label">'+esc(label)+'</span><h3>'+esc(name)+'</h3></div></a>';
  });
  const paper=PAPERS[s.paper];
  const credit='<a class="rules-source" href="#papers/'+s.paper+'" title="'+esc(paper.title)+'">'+esc(source(s))+'</a>';
  const status=inTable||s.circuitOnly?'':proofStatus.forEntry(s.id,true);
  // A gallery heading identifies a presentation, not a proof of each diagram.
  const scope=status?'<span class="pv-scope">Completeness'+status+'</span>':'';
  const heading='<h3><a href="'+s.href+'">'+esc(caption?source(s):s.name)+'</a> '+(caption?'':scope)+
    '<span>'+(caption?esc(caption):credit)+(s.role||s.exampleKind?' · '+esc(s.role||s.exampleKind):'')+'</span>'+(caption?scope:'')+'</h3>';
  if(gallery){
    const toggle=cards.length>(samples?samples.length:3)?`<button class="textbtn rules-toggle" aria-expanded="${!caption}" aria-controls="rules-${s.id}">
      <span>Show fewer</span><span>Show ${cards.length-(samples?samples.length:3)} more</span></button>`:'';
    return `<section class="group"><div class="rules-group-title">${heading}${toggle}</div>
      <div class="grid" id="rules-${s.id}">${cards.join('')}</div></section>`;
  }
  return '<section class="group">'+heading+
    '<div class="grid">'+cards.slice(0,3).join('')+'</div>'+(cards.length>(samples?samples.length:3)?
      '<details class="more-rules"><summary>Show '+(cards.length-(samples?samples.length:3))+' more in this set</summary><div class="grid">'+cards.slice(3).join('')+'</div></details>':'')+'</section>';
}
function editionTable(s,idx=-1,prefix=''){
  const rows=s.rows.map((r,i)=>{
    return ruleRow(prefix+'law-'+i,r[0],r[1],catalogueLink(s,r),
      lawDrawing(equation(s.name,r))+(r[5]?'<p>'+inlineNotation(r[5])+'</p>':'')+
      (idx===i?ruleOccurrences(s.id,r[0]):''),
      refLink(s.rulePaper||s.paper,r[6]||s.page,'p. '+(r[6]||s.page)+' ↗'),idx===i);
  });
  return rows.length?resultRules(s.full?'Equations':'Selected equations',rows,'',prefix,s.ruleGroups):'';
}
// The equation tables and their completeness theorems often live on different pages.
function editionCitation(s,reference){
  const pages={dyadic:1,dyadicx:1,tofhad:14,bst:2,bscs:4,acr:10,selinger:10,stabilizer:9,
    affcore:5,afflinear:13,affquadratic:13,affcubic:13,cnotcat:7,tofcat:12,comfort:9};
  const source=refLink(s.paper,s.theoremPage||pages[s.id]||s.page,reference+' ↗');
  return source+(s.figure?' · '+refLink(s.paper,s.page,'Fig. '+s.figure+' ↗'):'');
}
function editionDefinitions(s,meaning){
  const definitions=['Gates · '+s.gates,s.paper==='affine'?s.notation:meaning];
  if(s.id==='tofhad')definitions.push(s.notation);
  return definitions;
}
function presentationPage(s,label){
  const idx=s.rows.findIndex(r=>r[0]===label);
  const [reference,claim,meaning]=editionNotes[s.id]||['Paper',s.note];
  const citation=editionCitation(s,reference);
  el.innerHTML='<article class="sub research theory-detail result-page presentation"><div class="crumb"><a href="#sets">← Rule sets</a>'+
    (s.ruleGroups?' · <a href="#families/results/affine">Phase-affine hierarchy</a>':'')+'</div>'+
    resultIntro(s.name,s.paper,(s.role?esc(s.role)+' · ':'')+citation,claim,editionDefinitions(s,meaning),s.id)+
    editionTable(s,idx)+
    (s.id==='iwama'?companionLinks('iwama'):'')+
    '<details class="study-more"><summary>Notation and sources</summary><p>'+inlineNotation(s.notation||PAPERS[s.paper].note)+'</p>'+
    (s.notation&&s.note!==claim?'<p>'+esc(s.note)+'</p>':'')+
    '<div class="refs study-links"><a href="#papers/'+s.paper+'">Source record</a>'+proofLinks(s.paper)+
    (s.id==='tofhad'?'<a href="#equacert/cases/tofhad">Proof repair</a>':'')+
    (s.id==='stabilizer'?'<a href="#equacert/cases/real">Proof review</a>':'')+
    (s.paper==='dyadic'?refLink('dyadic',6,'Minimum rule sets · Fig. 3 ↗'):'')+
    (!s.rows.length?'<a href="#contribute/diagrams/'+s.paper+'">Contribute diagrams</a>':'')+
    '</div></details></article>';
  enableArtwork(s);
  return bindResultRules(idx>=0?'law-'+idx:null);
}
function enableArtwork(s,root=el){
  const blocks=root.querySelectorAll('.scheme');
  blocks.forEach((section,i)=>{
    const svg=section.querySelector('svg[role="img"]');
    if(!svg)return;
    const row=s.rows?.[i];
    const index=s.circuitOnly?Number(row[0])-1:i;
    const law=s.topic?.rules[index];
    const label=law?String(index+1):row[0];
    const name=law?ruleHeading(s.topic,law,index)[1]:row[1];
    const note=law?schemeSpec(law)?.note:row[5];
    const paper=s.rulePaper||sourceForLaw(s,law);
    const btn=document.createElement('button');
    btn.className='textbtn';
    btn.type='button';
    btn.textContent='SVG';
    btn.title='Download SVG';
    btn.setAttribute('aria-label','Download SVG for '+name);
    btn.onclick=()=>{
      const copy=svg.cloneNode(true),desc=document.createElementNS(XML,'desc');
      desc.textContent=[s.name,label,name,note,law?.[3],s.notation,
        s.id==='qutrit'&&label==='E'?'Euler scalar ω₁₂ follows EquaCert, Table 2. '+pageURL('equa',25):'',
        PAPERS[paper].authors,citationYear(PAPERS[paper]),s.kind==='legacy'?discreteSource(s,row).url:pageURL(paper,law?.[5]||row?.[6]||s.page),
        s.paper==='blake'?'CC BY 4.0, https://creativecommons.org/licenses/by/4.0/':'','Redrawn for the Quantum Circuit Rewrite Zoo'].filter(Boolean).join(' · ');
      copy.appendChild(desc);
      const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'}));
      const a=document.createElement('a');a.href=url;a.download=s.id+'-'+label+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    };
    section.querySelector('.refs').append(btn);
    const viewport=svg.parentNode;
    viewport.tabIndex=0;
    viewport.setAttribute('aria-label','Diagram for '+name);
  });
}

const companionSources={iwama:['iwamaDAC'],iwamaDAC:['iwama'],clementoptics:['pbs','cpbs','cvlov','universal']};
function companionSearch(s){
  return Object.keys(companionSources).filter(key=>companionSources[key].includes(s.paper))
    .map(k=>[PAPERS[k].authors,PAPERS[k].title,PAPERS[k].id].join(' ')).join(' ');
}
function companionLinks(key){
  const sources=companionSources[key];
  if(!sources)return '';
  const intro=key==='clementoptics'?'For Chapters 3–6, see the rule tables in the corresponding papers.':
    key==='iwama'?'The six illustrated rules come from the three-author DAC paper. The journal text could not be checked against them.':
    'The two-author journal article has a separate record.';
  return '<p>'+intro+'</p><div class="refs">'+sources.map(k=>'<a href="'+
    (k==='iwamaDAC'?'#presentation/iwamaDAC':'#papers/'+k)+'">'+esc(PAPERS[k].short+' ('+citationYear(PAPERS[k])+')')+' →</a>').join('')+'</div>';
}
