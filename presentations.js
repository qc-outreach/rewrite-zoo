'use strict';
// Keep existing site identifiers intact. One paper can have several presentations,
// and a theorem about a lower bound or an algorithm need not supply any rules.
const catalogueEntries=(()=>{
  const legacy=SETS.map(s=>({...s,kind:'legacy',full:true,rows:RULES[s.id],href:'#set/'+s.id}));
  const indexOnly=[
    ['dyadic','dyadic','Dyadic CNOT-dihedral','CNOT-dihedral','Qubits','CX, Rₖ','All widths','Theorem 1.1 gives a minimum of k + 4 equations for k ≥ 2. Rₖ has angle 2π/2ᵏ. Wire permutations are structural and ancillas are excluded.'],
    ['dyadicx','dyadic','Dyadic CNOT-dihedral with X','CNOT-dihedral','Qubits','X, CX, Rₖ, scalar','All widths','Theorem 1.1 gives a minimum of k + 8 equations for k ≥ 2 when X and the explicit scalar are included. Wire permutations are structural and ancillas are excluded.'],
    ['iwama','iwama','CNOT-based Boolean transformations','Reversible','Bits','CNOT transformations','Boolean circuits'],
    ['lafont','lafont','Linear Boolean circuits','Reversible','Bits','Linear gates and wiring','Linear maps'],
    ['comfort','comfort','Real stabilizers with ancillas','Clifford','Qubits','CX, H, √2, ancillas','Real stabilizers']
  ].map(([id,paper,name,family,dim,gates,scope,note])=>({id,paper,name,family,dim,gates,scope,note:note||PAPERS[paper].scope,rules:[]}));
  const extra=[...moreSets,...affineArt,...booleanArt,...indexOnly].map(s=>({
    ...s,kind:'edition',rows:s.rules,href:'#presentation/'+s.id,
    complete:s.scope==='All widths'?Infinity:undefined
  }));
  // A full list includes a drawing for each source schema. A finite instance
  // can illustrate a schema. Supplementary laws alone never qualify.
  const fullSources={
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
  const extensions=new Set(['eqcdcontrol','quantumcase','measuredterms','cvclassical','cvpaths']);
  const allWidths=new Set(['exactqc','alternativeqc','projectiveqc','qcoriginal','qcsimplified','cqc','ccqc',
    'rigperm','rigmodal','mixedtoffoli','realch','polycontrol','rigunitary','cvpassiveminimal']);
  const scopes={
    cvgaussian:'Gaussian relations',isometries:'Isometries',ancillak:'Clean release',ancillabounded:'Clean release',
    channelk:'Channels',channelbounded:'Channels',controlledonewire:'One target',thesisextensions:'Isometries & channels',
    measuredterms:'Measurement',linearzx:'Linear phases',allzx:'Arbitrary angles',aqcclean:'Clean release',
    controlledprop:'Unitaries & isometries',hqc:'Unitary powers',rigcontrol:'Structural laws',rigdiscrete:'Discrete fragments',
    eqcdcontrol:'Selected laws',quantumcase:'Regular circuits',pureqml:'Typed terms',pbscontrol:'Linear maps',
    colouredpbs:'Labelled paths',cvzxgaussian:'Up to scalar',cvonemode:'One mode',cvlagrangian:'Lagrangian relations',
    cvdiscard:'Discard',cvclassical:'Gaussian relations',cvfinitephoton:'Finite support',cvvacuum:'Single photon',
    cvpprs:'Fixed polarisation',cvqpath:'Closed amplitudes',cvpaths:'Mode matrices'
  };
  const featured=new Set(['exactqc','cqc','cvpassiveminimal','mixedtoffoli','realch','cvgaussian','polycontrol']);
  const topics=theories.filter(t=>t.status==='complete'||extensions.has(t.id)).map(t=>{
    const dim=languages[t.id]||(t.branch==='cv'?'Optical modes':'Qubits');
    const full=fullSources[t.id]===t.rules.length&&t.rules.every(r=>schemeSpec(r));
    const scope=allWidths.has(t.id)?'All widths':scopes[t.id]||'See theorem';
    const rows=t.rules.flatMap((r,i)=>{
      const spec=schemeSpec(r);
      return spec?[[String(i+1),r[0],spec.n,spec.a,spec.b,spec.note,r[5]]]:[];
    });
    return {id:t.id,name:t.name,paper:t.paper,kind:'topic',href:theoryURL(t),family:branches[t.branch].name,
      dim,gates:t.model,full,rows,scope,topic:t,explanation:supplemental[t.id],
      complete:allWidths.has(t.id)?Infinity:undefined,
      minimal:independentSets.has(t.id)&&allWidths.has(t.id)?Infinity:undefined};
  });
  const sequence=[...legacy,...extra,...topics];
  // Lead with examples from different kinds of circuits. Keep the remaining
  // presentations in source order, with bibliographic entries at the end.
  const top=['qubit','prime','ct','tofhad','exactqc','cvpassiveminimal','realch','cqc','affcubic'];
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
const catalogueLink=(s,r)=>s.kind==='legacy'?ruleHref(s,r):s.href+'/'+encodeURIComponent(r[0]);
function paperPresentations(key){
  return catalogueEntries.filter(s=>s.paper===key&&s.kind==='edition')
    .map(s=>'<a href="'+s.href+'">'+esc(s.name)+' · '+(s.rows.length?s.rows.length+' diagrams':'index')+' →</a>').join('');
}
function coverageMark(s){
  const key=s.coverage===coverageLabels[0]?'full':s.rows.length?'part':'index';
  return '<span class="art-level art-'+key+'">'+s.coverage+'</span>';
}
function coverageNote(s){
  const n=s.rows.length;
  const detail=s.coverage==='Indexed'?'Open the source for the equations. This entry gives the reference and scope.':
    s.full?'Each rule schema has a diagram. A drawing can show a particular instance.':
    'The diagrams show selected equations. Consult the paper for the full system.';
  return '<div class="art-note">'+coverageMark(s)+'<span>'+(n?n+' diagram'+(n===1?'':'s')+'. ':'')+esc(s.explanation||detail)+'</span></div>';
}
function catalogueScope(s){
  return s.kind==='legacy'?fmt(s,s.complete):s.scope;
}
function catalogueMinimal(s){
  if(s.kind==='legacy')return fmt(s,s.minimal);
  return independentSets.has(s.id)?'Independent':s.paper==='dyadic'?'Minimum proved':'Not listed';
}
function catalogueCard(s){
  const examples={tofhad:'105',affcubic:'38',cvpassiveminimal:'3',exactqc:'5',cqc:'9',realch:'2'};
  const r=s.rows.find(row=>row[0]===(s.example||examples[s.id]))||s.rows.find(row=>row[2]===2&&row[3].length>5&&row[3].length+row[4].length<40)
    ||s.rows.find(row=>row[2]>0&&row[3].length<28)||s.rows[0];
  const art=r?'<div class="drawing">'+equation(s.kind==='legacy'?s.id:s.name,r)+'</div>':
    '<div class="drawing reference-preview"><span>'+icon('papers',23)+esc(s.gates)+'</span></div>';
  const context=s.kind==='legacy'?meta(s):
    '<dl><div><dt>Scope</dt><dd>'+esc(catalogueScope(s))+'</dd></div><div><dt>Minimality</dt><dd>'+catalogueMinimal(s)+'</dd></div></dl>';
  return '<a class="card catalogue-entry '+s.id+'" href="'+s.href+'">'+art+'<div class="info">'+coverageMark(s)+
    '<h3>'+esc(s.name)+'</h3><div class="byline">'+esc(source(s))+(r?'<span>'+s.rows.length+' diagram'+(s.rows.length===1?'':'s')+'</span>':'')+
    '</div>'+context+'</div></a>';
}
function catalogueTable(sets){
  return '<div class="table"><table><thead><tr><th>Rule set</th><th>Coverage</th><th>Diagrams</th><th>Scope</th><th>Minimality</th><th>Minimum size</th><th>Source</th></tr></thead><tbody>'+
    sets.map(s=>'<tr><td><a href="'+s.href+'">'+esc(s.name)+'</a></td><td>'+coverageMark(s)+'</td><td>'+s.rows.length+'</td><td>'+
      esc(catalogueScope(s))+'</td><td>'+catalogueMinimal(s)+'</td><td>'+(s.kind==='legacy'?minimum(s):
      s.paper==='dyadic'?(s.id==='dyadic'?'k + 4':'k + 8'):'Not listed')+'</td><td>'+
      ext(s.kind==='legacy'?pdf(s):pageURL(s.paper,s.page||s.topic?.page),esc(source(s)))+'</td></tr>').join('')+'</tbody></table></div>';
}
function catalogueRules(s,rows){
  const cards=rows.map(r=>s.kind==='legacy'?ruleCard(s,r):
    '<a class="card small '+s.id+'" href="'+catalogueLink(s,r)+'"><div class="drawing">'+equation(s.name,r)+
    '</div><div class="info"><span class="label">'+esc(r[0])+'</span><h3>'+esc(r[1])+'</h3></div></a>');
  return '<section class="group"><h3><a href="'+s.href+'">'+esc(s.name)+'</a> <span>'+esc(source(s))+'</span></h3>'+
    '<div class="grid">'+cards.slice(0,6).join('')+'</div>'+(cards.length>6?
      '<details class="more-rules"><summary>Show '+(cards.length-6)+' more in this set</summary><div class="grid">'+cards.slice(6).join('')+'</div></details>':'')+'</section>';
}
function coverageGuide(){
  return '<details class="catalogue-guide"><summary>What do these counts mean?</summary>'+
    '<p>The catalogue draws on '+catalogueSources.size+' of the '+Object.keys(PAPERS).length+' papers. <a href="#papers?evidence=Other+references">Other references</a> cover related results or revisit systems listed elsewhere.</p>'+
    '<p>Each entry groups rules from one presentation or a related group of theorems. A paper may give several sets. The same equation can appear in more than one set. The diagram count includes selected examples and derived laws.</p>'+
    '<p><b>Fully illustrated</b> means every listed source schema has a picture, sometimes at one width. <b>Partially illustrated</b> marks selections or extensions. <b>Indexed</b> gives the scope and a source link. These labels describe the drawings. Check the theorem for mathematical completeness.</p>'+
    '<p>Find results on limitations, proof methods and related models in <a href="#theories">Theories</a> and <a href="#papers">Papers</a>.</p></details>';
}
function presentationPage(s,label){
  const p=PAPERS[s.paper], idx=s.rows.findIndex(r=>r[0]===label);
  const links=ext(pageURL(s.paper,s.page),s.figure?'Figure '+s.figure+' ↗':'Read source ↗')+
    '<a href="#papers/'+s.paper+'">Citation &amp; evidence</a>'+proofLinks(s.paper)+
    (s.id==='tofhad'?'<a href="#equacert/cases/tofhad">Explore the repair →</a>':'')+
    (s.id==='stabilizer'?'<a href="#equacert/cases/real">See the proof review →</a>':'')+
    (s.paper==='dyadic'?'<a href="#compare/cnot">Compare minima</a>':'');
  const siblings=catalogueEntries.filter(u=>u.id!==s.id&&(u.paper===s.paper||u.family===s.family)).slice(0,9);
  el.innerHTML='<article class="sub research theory-detail presentation"><div class="crumb"><a href="#sets">Rule sets</a> / '+esc(s.family)+'</div>'+
    '<h1>'+esc(s.name)+'</h1><div class="who">'+esc(p.authors)+' · '+p.year+'</div>'+coverageNote(s)+
    '<div class="statement"><div class="overline">'+esc(s.dim+' · '+s.scope)+'</div><p>'+esc(s.note)+'</p><div class="refs">'+links+
    '<button class="btn" id="copySet">'+icon('link')+' Copy link</button></div></div>'+
    '<p class="notation"><strong>'+esc(s.gates)+'</strong> '+esc(s.notation||p.note)+'</p>'+
    (s.rows.length?'<section class="schemes"><h2>Equations <span>'+s.rows.length+'</span></h2><p class="muted">Read from left to right. Select a link to share an equation.</p>'+
    s.rows.map((r,i)=>{
      const svg=equation(s.name,r);
      return '<section class="scheme" id="law-'+i+'" tabindex="-1"><div class="research-title"><h3><span>'+esc(r[0])+'</span>'+esc(r[1])+'</h3>'+
        '<a href="'+catalogueLink(s,r)+'" aria-label="Permalink to '+esc(r[0])+'">'+icon('link')+' Link</a></div>'+
        '<div class="scheme-svg" style="--diagram-size:'+Math.round(Number(svg.match(/width="(\d+)"/)[1])*.72)+'px">'+svg+'</div>'+
        (r[5]?'<p>'+esc(r[5])+'</p>':'')+'<div class="refs">'+refLink(s.paper,r[6]||s.page,'Source · p. '+(r[6]||s.page)+' ↗')+'</div></section>';
    }).join('')+'</section>':'<div class="refs"><a href="#contribute/diagrams/'+s.paper+'">Contribute diagrams →</a></div>')+
    '<section class="next-theory"><h2>Related presentations</h2><div class="refs">'+siblings.map(u=>'<a href="'+u.href+'">'+esc(u.name)+'</a>').join('')+
    '<a href="#sets">All rule sets →</a></div></section></article>';
  $('#copySet').onclick=copyLink;
  enableArtwork(s);
  if(idx>=0){
    const block=$('#law-'+idx);
    block.setAttribute('data-selected','true');
    block.focus({preventScroll:true});
    block.scrollIntoView({block:'start'});
    return true;
  }
}
function enableArtwork(s){
  const blocks=el.querySelectorAll('.scheme');
  blocks.forEach((section,i)=>{
    const svg=section.querySelector('svg[role="img"]');
    if(!svg)return;
    const r=s.rows.find((row,j)=>s.kind==='topic'?+row[0]===i+1:j===i);
    if(!r)return;
    const btn=document.createElement('button');
    btn.className='textbtn';
    btn.type='button';
    btn.textContent='Download SVG';
    btn.onclick=()=>{
      const copy=svg.cloneNode(true),desc=document.createElementNS(XML,'desc');
      desc.textContent=[s.name,r[0],r[1],r[5],s.topic?.rules[i][3],s.notation,
        PAPERS[s.paper].authors,PAPERS[s.paper].year,pageURL(s.paper,r[6]||s.page),'Redrawn for the Quantum Circuit Rewrite Zoo'].filter(Boolean).join(' · ');
      copy.appendChild(desc);
      const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'}));
      const a=document.createElement('a');a.href=url;a.download=s.id+'-'+r[0]+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    };
    section.querySelector('.refs').append(btn);
    const viewport=svg.parentNode;
    viewport.tabIndex=0;
    viewport.setAttribute('aria-label','Diagram for '+r[1]);
  });
}
