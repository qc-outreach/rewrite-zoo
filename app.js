'use strict';
const $=s=>document.querySelector(s);
const el=$('#page'), modal=$('#detail');
const icons={
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  table:'<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M3 9h18M3 14h18M10 5v15"/>',
  check:'<path d="m5 12 4 4 10-10"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  link:'<path d="M10 13.5a4 4 0 0 0 6 0l4-4a4.25 4.25 0 0 0-6-6l-2 2M14 10.5a4 4 0 0 0-6 0l-4 4a4.25 4.25 0 0 0 6 6l2-2"/>',
  papers:'<path d="M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h6"/>',
  rule:'<path d="M2 6h20M2 18h20M13 6v12"/><circle cx="13" cy="6" r="2" fill="currentColor"/><circle cx="13" cy="18" r="4"/>',
  filters:'<path d="M4 7h6m4 0h6M4 17h1m5 0h10"/><circle cx="12" cy="7" r="2.2"/><circle cx="7" cy="17" r="2.2"/>'
};
function icon(k,size=18){
  return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
}
const count=catalogueRowCount;
// The header and full menu share the same live catalogue totals.
const catalogueCounts=[
  ['sets','grid',catalogueEntries.length,'rule sets'],
  ['rules','rule',count,'diagrams'],
  ['theories','table',theories.length,'results'],
  ['papers','papers',Object.keys(PAPERS).length,'papers']
];
const hasGuide=typeof zooGuide!=='undefined';
if(!hasGuide){
  $('#stats').innerHTML=catalogueCounts.map(([key,i,n,s])=>
    '<a href="#'+key+'">'+icon(i)+'<b>'+n+'</b> '+s+'</a>').join('');
}else{
  for(const [key,,n,unit] of catalogueCounts){
    // Older cached menus have no count labels. Keep routing and examples usable.
    const badge=$('#zg-count-'+key);
    if(badge)badge.textContent=key==='rules'||key==='theories'?n+' '+unit:String(n);
    const total=$('#zg-nav-'+key);
    if(total){
      total.textContent=String(n);
      total.title=n+' '+unit;
    }
  }
}
$('.feature-equation').innerHTML=equation('real',RULES.real.find(r=>r[0]==='CZr'),'hero');
const attrs={coverage:'Diagram coverage',family:'Circuit family',dim:'Dimension or model',result:'Result'};
const values={
 coverage:coverageLabels,
 family:[...new Set(catalogueEntries.map(s=>s.family))],
 dim:[...new Set(catalogueEntries.map(s=>s.dim))],
 result:['Complete at all widths','Minimal at all widths','Minimal at some widths','Minimum size attained','Open minimality','Minimality unlisted','Formal evidence']
};
const resultTests=[s=>s.complete===Infinity,s=>s.minimal===Infinity,s=>s.minimal&&s.minimal!==Infinity,
 s=>s.paper==='dyadic'||s.kind==='legacy'&&lowerBounds[s.id]===s.rows.length,s=>s.id==='rev',
 s=>catalogueMinimal(s)==='Not listed',s=>!!formal[s.paper]];
const match=(s,k,v)=>k==='result'?resultTests[values.result.indexOf(v)](s):s[k]===v;
const fmt=(s,n)=>n===Infinity?'All widths':!n?(s.id==='rev'?'Open':'Not listed'):(n>1?'Up to '+n+' ':'1 ')+(s.dim==='Bits'?'bit':s.dim==='Qutrits'?'qutrit':'qubit')+(n===1?'':'s');
const ext=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
const pdf=(s)=>s.id==='prime'?'https://github.com/SarahMMMLi/QuditClifford/blob/main/Figures/Figure1.png':'https://arxiv.org/pdf/'+PAPERS[s.paper].id+'#page='+s.page;
const paperUrl=articleURL;
const ruleHref=(s,row)=>'#rule/'+s.id+'/'+encodeURIComponent(row[0]);
const source=s=>PAPERS[s.paper].short+' · '+PAPERS[s.paper].year;
const getSet=id=>SETS.find(s=>s.id===id);
const getRule=(s,label)=>RULES[s.id].find(r=>r[0]===label);
function status(s,k){
  const n=s[k];
  return '<span class="status '+(!n?'unknown':n<Infinity?'limited':'')+'">'+(n?icon('check',15):'')+fmt(s,n)+'</span>';
}
function minimum(s){
  const n=lowerBounds[s.id];
  return n?'<span class="status">'+(n===RULES[s.id].length?icon('check',15)+'Attained · ':'')+n+' rules</span>':'<span class="status unknown">Not listed</span>';
}
function meta(s){
  return '<dl><div><dt>Completeness</dt><dd>'+status(s,'complete')+'</dd></div><div><dt>Minimality</dt><dd>'+status(s,'minimal')+'</dd></div><div><dt>Minimum size</dt><dd>'+minimum(s)+'</dd></div></dl>';
}
function ruleCard(s,r){
  return '<a class="card small '+s.id+'" href="'+ruleHref(s,r)+'"><div class="drawing">'+equation(s.id,r)+'</div><div class="info"><span class="label">'+esc(r[0])+'</span><h3>'+esc(r[1])+'</h3></div></a>';
}
const emptyFilters=()=>Object.fromEntries(Object.keys(attrs).map(k=>[k,new Set()]));
let current='', filters=emptyFilters(),query='', mode='grid',previousFocus,backHash='',scrollTop=0;
function reset(){
  filters=emptyFilters(); query='';
}
function controls(){
  const rules=current==='rules';
  const amount=(k,v)=>catalogueEntries.reduce((n,s)=>n+(match(s,k,v)?(rules?s.rows.length:1):0),0);
  const options=Object.keys(attrs).map(k=>'<fieldset><legend>'+attrs[k]+'</legend>'+values[k].map((v,i)=>!amount(k,v)?'':'<label><input type="checkbox" data-key="'+k+'" value="'+i+'" '+(filters[k].has(v)?'checked':'')+'><span>'+v+'</span><small>'+amount(k,v)+'</small></label>').join('')+'</fieldset>').join('');
  el.innerHTML=branchCards()+'<div class="catalogue"><aside><div class="filtertop"><b>'+icon('filters')+' Filters</b><button class="textbtn" data-reset>Reset</button></div>'+options+'</aside>'+
    '<section class="library"><div class="toolbar"><div class="search">'+icon('search',21)+'<input type="search" aria-label="Search catalogue" title="Search by circuit, gate, rule or author" placeholder="Search the Zoo…" value="'+esc(query)+'"><kbd>/</kbd></div><button id="mobile" class="btn" aria-expanded="false">'+icon('filters')+' Filters</button></div>'+
    '<div id="theorySuggestion"></div><div class="heading"><h2>'+(rules?'Circuit diagrams':'Rule sets')+' <span id="total" aria-live="polite"></span></h2>'+(rules?'':'<div class="toggle"><button id="grid" title="Grid view" aria-label="Grid view">'+icon('grid')+'</button><button id="table" title="Compare rule sets" aria-label="Compare rule sets">'+icon('table')+'</button></div>')+'</div>'+coverageGuide()+'<div id="results"></div></section></div>';
  const search = $('input[type=search]');
  const hint = () => {
    search.placeholder = search.clientWidth < 300 ? 'Search the Zoo…' : 'Search by circuit, gate, rule or author…';
  };
  hint();
  window.onresize = hint;
  search.oninput=e=>{query=e.target.value;results()};
  $('aside').onchange=e=>{
    const {value,dataset,checked}=e.target, k=dataset.key;
    filters[k][checked?'add':'delete'](values[k][+value]); results();
  };
  $('#mobile').onclick=e=>{e.currentTarget.setAttribute('aria-expanded',$('aside').classList.toggle('open'))};
  if(!rules)for(const m of ['grid','table'])$('#'+m).onclick=()=>{mode=m;results()};
  results();
}
function norm(x){
  return x.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[‐‑‒–—−]/g,'-').replace(/cnot/g,'cx').replace(/([a-z])iz(?=[ae])/g,'$1is').replace(/\s*\+\s*/g,'+');
}
function results(){
  const opts=new URLSearchParams();
  if(query)opts.set('q',query);
  if(mode==='table'&&current==='sets')opts.set('view','table');
  for(const key of Object.keys(attrs))for(const value of filters[key])opts.append(key,value);
  if(current==='sets'||current==='rules'){saveHash(current,opts);listHash=lastPage}
  const hits=[], words=norm(query.trim()).split(/\s+/);
  const isRules=current==='rules';
  for(const s of catalogueEntries){
    if(Object.keys(filters).some(k=>filters[k].size&&![...filters[k]].some(v=>match(s,k,v))))continue;
    const p=PAPERS[s.paper],t=s.topic;
    const common=norm([s.name,s.family,s.dim,s.gates,s.coverage,s.id,p.authors,p.title,p.id,p.year,p.short,
      t?.theorem,t?.semantics,s.scope,s.id==='realch'?'Real Clifford+CH':''].join(' '));
    const matches=(hay,code)=>words.every(w=>/^[cr][0-9]+$/.test(w)?norm(code)===w:hay.includes(w));
    const selected=s.rows.filter(r=>{
      const hay=common+' '+norm([r[0],r[1],r[3],r[4],r[5],...(t?.rules[+r[0]-1]||[])].join(' '));
      return matches(hay,r[0]);
    });
    if(selected.length||(!isRules&&matches(common+' '+norm((s.note||t?.result||'')+' '+(t?.limits||'')),'')))hits.push([s,selected]);
  }
  const sets=hits.map(a=>a[0]);
  const n=isRules?hits.reduce((a,[,r])=>a+r.length,0):sets.length;
  const active=Object.values(filters).some(v=>v.size)||query!=='';
  $('#total').textContent=active?n+' of '+(isRules?count:catalogueEntries.length):n;
  $('[data-reset]').disabled=!active;
  $('kbd').hidden=!!query;
  if(!isRules)for(const m of ['grid','table'])$('#'+m).setAttribute('aria-pressed',mode===m);
  $('#theorySuggestion').innerHTML=theorySuggestion(query);
  $('#results').innerHTML=n===0?'<div class="empty"><h3>No matching '+(isRules?'rules':'rule sets')+'</h3><p>Try a different search or remove a filter.</p><button class="btn" data-reset>Clear search and filters</button></div>':
    isRules?hits.map(([s,rs])=>catalogueRules(s,rs)).join(''):
    mode==='grid'?'<div class="grid">'+sets.map(catalogueCard).join('')+'</div>':catalogueTable(sets);
}
function refs(s){
  const figures=(isMak(s)?refLink('makary',4,'Figure 1'):'')+ext(pdf(s),'Figure '+s.figure);
  return '<div class="refs">'+figures+ext(paperUrl(PAPERS[s.paper]),'Paper')+
    '<a href="#papers/'+s.paper+'">Theorem details</a>'+proofLinks(s.paper)+
    (s.id==='qutrit'||s.id==='li'?refLink('equa',25,'Correction'):'')+'</div>';
}
function setPage(s){
  const p=PAPERS[s.paper];
  el.innerHTML='<article class="sub"><div class="crumb"><a href="#sets">Rule sets</a> / '+s.name+'</div><div class="split"><div><h1>'+s.name+'</h1><p class="muted">'+p.authors+' · '+p.year+'</p><p>'+s.note+'</p>'+refs(s)+'</div><div class="bounds"><b>'+s.dim+'</b><p>'+s.gates+'</p>'+meta(s)+'</div></div><p class="notation">'+s.notation+'</p>'+setEvidence(s)+'<div class="heading"><h2>Rules <span>'+RULES[s.id].length+'</span></h2><button class="btn" id="copySet">'+icon('link')+' Copy link</button></div><div class="grid wide">'+RULES[s.id].map(r=>ruleCard(s,r)).join('')+'</div></article>';
  $('.split').insertAdjacentHTML('afterend',coverageNote(byPresentation.get(s.id)));
  $('#copySet').onclick=copyLink;
}
async function copyLink(e){
  const b=e.currentTarget,original=b.innerHTML;
  try{await navigator.clipboard.writeText(location.href);b.textContent='Copied';setTimeout(()=>{b.innerHTML=original},1600)}
  catch{window.prompt('Copy this link',location.href)}
}
function aboutPage(){
  el.innerHTML='<article class="sub reading"><h1>About the Zoo</h1><p>The Quantum Circuit Rewrite Zoo collects equations between circuits and the theorems that explain what those equations can prove. It takes inspiration from the '+ext('https://zx-outreach.github.io/rewrite-zoo/index.html','ZX Rewrite Zoo')+', curated by '+ext('https://vdwetering.name/','John van de Wetering')+'.</p>'+
    '<section><h2>How to read a rule</h2><p>Read circuits from left to right. A rule lets you replace one side by the other in either direction. On a qubit, a filled control tests for 1, an open control tests for 0 and a circled plus flips the target. For a qudit, controlled addition is modulo the local dimension. Each presentation specifies its own scalars and gate conventions.</p></section>'+
    '<section><h2>What do the results mean?</h2><p><strong>Soundness</strong> means both sides of each rule have the same semantics. <strong>Completeness</strong> means that the rules can derive every valid equality in the specified circuit family.</p><p><strong>Minimality</strong> means that no individual rule follows from the remaining rules. A different presentation might use fewer rules. <strong>Minimum size</strong> is the smallest number of equations in any complete presentation for a fixed alphabet and conventions. <a href="#compare">Compare examples</a>. Width refers to the number of wires available to a derivation. In a bounded minimality theorem, only equations applicable within the bound are considered.</p><p>“Open” records a question explicitly left open by the source. “Not listed” means this catalogue makes no minimality claim. Comparisons depend on the generators, structural laws, phases and allowed ancillas. In Blake’s presentations, wire permutations are structural.</p></section>'+
    '<section><h2>Sources and checks</h2><p>Each occurrence of a rule belongs to a specific presentation. Shared equations appear in multiple sets. Several schemata are illustrated at a particular width. The SVG diagrams redraw the equations in the <a href="#papers">source papers</a>. Blake’s figures are adapted under '+ext('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+' with new labels, colours, gate groupings and the corrected qutrit Euler scalar.</p><p>For the original discrete catalogue, the '+ext(REPO+'/blob/main/verify_rules.py','numerical tests')+' compare both sides on all basis inputs, including global phase. Parametric rules are sampled at p = 3, 5 and 7. The <a href="#papers">papers</a> and '+ext(ARCHIVE,'EquaCert archive')+' supply the proof evidence.</p></section>'+
    '<section><h2>Coverage and review</h2><p>Last reviewed '+ZOO_REVIEW+'. The <a href="#sets">catalogue</a> groups presentations by source. Repeated and inherited rules count once per appearance. A diagram can specialise a schema, include a derived example or illustrate a structural law. The coverage label describes how much is illustrated. The <a href="#theories">theory index</a> separates continuous angles, coherent control and infinite-dimensional systems. It links to primary sources and gives selected equations in compact notation. Completeness applies to the system in the paper. Interactive examples illustrate its semantics. The <a href="#map">landscape</a> includes results beyond the illustrated sets. The <a href="#papers">reading list</a> covers selected publications and preprints. It distinguishes formal proofs of circuit theorems from the algebraic results they use. The browser does not run Agda or Lean.</p><div class="refs"><a href="#papers?evidence=Formal+evidence">Formal evidence</a><a href="#papers?evidence=Corrections">Corrections</a><a href="#open">Open problems</a></div></section>'+
    '<section><h2>Contribute</h2><p><a href="#contribute">Suggest a paper, proof, problem or correction</a>. Include the statement, its scope and a link to the original source.</p></section></article>';
}
function showRule(s,r){
  const svg=equation(s.id,r), all=RULES[s.id], i=all.indexOf(r);
  if(!modal.open){
    previousFocus=document.activeElement;
    backHash=lastPage||'#set/'+s.id;
  }
  modal.innerHTML='<div class="dialogtop"><a href="#set/'+s.id+'">'+s.name+' · '+PAPERS[s.paper].year+'</a><button aria-label="Close" class="close">'+icon('close',24)+'</button></div>'+
    '<h2 id="modalName">'+esc(r[1])+'</h2><p class="muted">Rule '+esc(r[0])+' · '+(r[2]===0?'Scalar':r[2]+' wire'+(r[2]>1?'s':''))+'</p>'+
    '<div class="detaildraw" tabindex="0">'+svg+'</div><p>'+s.notation+'</p>'+
    (s.id==='qutrit'&&r[0]==='E'?'<p>EquaCert, Table 2, corrects the scalar from ω₁₂⁷ to ω₁₂.</p>':'')+
    ruleEvidence(s,r)+'<p class="muted">'+PAPERS[s.paper].authors+' · '+PAPERS[s.paper].year+'</p>'+refs(s)+
    '<div class="actions"><button class="btn primary" id="download">Download SVG</button><button class="btn" id="copy">'+icon('link')+' Copy link</button></div>'+
    '<div class="step"><a href="'+ruleHref(s,all[(i+all.length-1)%all.length])+'">Previous rule</a><span>'+(i+1)+' of '+all.length+'</span><a href="'+ruleHref(s,all[(i+1)%all.length])+'">Next rule</a></div>';
  if(!modal.open)modal.showModal();
  modal.scrollTop=0; modal.querySelector('.close').focus({preventScroll:true});
  modal.querySelector('.close').onclick=closeRule;
  $('#detail #copy').onclick=copyLink;
  const drawing=modal.querySelector('.detaildraw svg');
  drawing.style.minWidth=(drawing.width.baseVal.value*.78)+'px';
  $('#download').onclick=()=>{
    const credit='Redrawn from '+PAPERS[s.paper].authors+', '+PAPERS[s.paper].year+(isMak(s)?', Figures 1 and 5, ':', Fig. '+s.figure+', ')+pdf(s)+(s.paper==='blake'?' · CC BY 4.0, https://creativecommons.org/licenses/by/4.0/':'');
    const blob=new Blob([svg.replace('</title>','</title><desc>'+esc(credit)+'</desc>')],{type:'image/svg+xml;charset=utf-8'});
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url;a.download=s.id+'-'+r[0]+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
}
let lastPage='';
function closeRule(){
  history.replaceState(null,'',backHash);
  modal.close();
  if(!lastPage||lastPage!==backHash)route();
  else{
    document.title=lastTitle;
    if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
  }
}
// Keep one carousel and its keyboard handlers across route changes. The
// standalone artwork preview has its own permanently mounted specimen.
const exploreExamples=hasGuide && $('#explore-examples');
let lastTitle=document.title;
function route(){
  let bits;
  try{bits=location.hash.slice(1).split('?')[0].split('/').map(decodeURIComponent)}catch{bits=[]}
  // Keep old Proof Lab bookmarks usable while the feature is offline.
  if(bits[0]==='lab'){
    history.replaceState(null,'','#rules');
    bits=['rules'];
  }
  let [page,id,label]=bits;
  if(hasGuide){
    zooGuide.dismiss();
    if(page==='explore'&&id==='start'){
      // Old bookmarks should not add another Back step or a second homepage.
      history.replaceState(null,'','#home');
      page='home';
      id=label=undefined;
    }
    if(!page)page='home';
  }
  const s=getSet(id),presentation=byPresentation.get(id);
  if(page==='rule'&&s&&getRule(s,label)){
    if(!current){$('#hero').hidden=true;setPage(s)}
    showRule(s,getRule(s,label)); equaCert.bridge(page,id,label); document.title=getRule(s,label)[1]+' | Quantum Circuit Rewrite Zoo';
    return;
  }
  if(modal.open)modal.close();
  let atTarget=false;
  const previousHash=lastPage;
  const titles={families:id==='results'&&familyName(label)?familyName(label)+' | Circuit families':'Circuit families',fragment:Object.hasOwn(FRAGMENTS,id)?FRAGMENTS[id].name:'Circuit families',contrast:'Compare theories',theories:Object.hasOwn(branches,id)?branches[id].name:'Circuit theories',theory:theoryById(id)?.name||'Circuit theories',map:'Completeness landscape',compare:'Compare presentations',open:'Open problems',contribute:'Contribute',papers:'Papers',about:'About',sets:'',set:s?.name,rules:'Rules'};
  if(presentation?.kind==='edition')titles.presentation=presentation.name;
  titles.equacert='Use EquaCert';
  if(hasGuide)Object.assign(titles,{home:'',explore:'Circuit families',try:'Try a rewrite'});
  if(!Object.hasOwn(titles,page)||page==='set'&&!s)page='sets';
  if(!hasGuide)$('.menu').setAttribute('aria-expanded','false');
  const fromList=['sets','rules'].includes(current);
  if(fromList&&['set','presentation','theory'].includes(page))scrollTop=window.scrollY;
  const restore=['set','presentation','theory'].includes(current)&&page===lastList&&location.hash===listHash;
  current=page;lastPage=location.hash||(hasGuide?'#home':'#sets');
  const section=hasGuide && page==='families' && id==='tree' ? 'families/tree'
    : ['set','presentation'].includes(page) ? 'sets'
    : page==='fragment' ? 'families'
    : ['contrast','theory'].includes(page) ? 'theories' : page;
  document.querySelectorAll(hasGuide?'#sections a, .zg-links a':'nav a').forEach(a=>{
    if(a.hash==='#'+section)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  $('#hero').hidden=hasGuide?page!=='home':page!=='sets'&&page!=='rules';
  window.onresize=null;
  if(page==='sets'||page==='rules'){
    const p=hashParams();
    reset();
    query=p.get('q')||'';
    for(const k of Object.keys(attrs))filters[k]=new Set(p.getAll(k).filter(v=>values[k].includes(v)&&!(page==='rules'&&v==='Indexed')));
    mode=p.get('view')==='table'?'table':'grid';
    controls();lastList=page;
  }
  else if(hasGuide&&page==='home'){
    el.innerHTML='';
    if(location.hash)$('#content').focus({preventScroll:true});
  }
  else if(hasGuide&&['explore','try'].includes(page))titles[page]=zooGuide.render(page,id,label);
  else if(page==='families')atTarget=familyPage(id,label);
  else if(page==='fragment')familyDetail(id);
  else if(page==='contrast')compareTheories(id,label);
  else if(page==='theories')theoriesPage(id);
  else if(page==='theory')atTarget=theoryPage(id,label);
  else if(page==='map')mapPage(id,label);
  else if(page==='compare')comparePage(id);
  else if(page==='papers'||page==='open')libraryPage(page,id);
  else if(page==='contribute')contributePage(id,label);
  else if(page==='set')setPage(s);
  else if(page==='presentation')atTarget=presentationPage(presentation,label);
  else if(page==='equacert')equaCert.page(id,label,bits[3]);
  else aboutPage();
  if(exploreExamples){
    const host=page==='families' ? $('circuit-tree .ct-stage')
      : page==='explore' && $('#zg-query') ? el : null;
    exploreExamples.hidden=!host;
    if(host)host.append(exploreExamples);
  }
  equaCert.bridge(page,id,label);
  document.title=lastTitle=(titles[page]?titles[page]+' | ':'')+'Quantum Circuit Rewrite Zoo';
  if(!atTarget&&!familyReturn(previousHash,page))window.scrollTo(0,restore?scrollTop:0);
}
let lastList='sets',listHash='';
modal.addEventListener('cancel',e=>{e.preventDefault();closeRule()});
modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const rect=modal.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closeRule();
});
document.addEventListener('click',e=>{
  if(e.target.closest('.skip')){e.preventDefault();$('#content').focus();return}
  if(e.target.closest('[data-reset]')){reset();controls()}
  const link=e.target.closest('a');
  if(link&&link.hash.startsWith('#rule/')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&e.button===0){
    e.preventDefault();
    if(modal.open)history.replaceState(null,'',link.hash);else history.pushState(null,'',link.hash);
    route();
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!modal.open&&!e.target.matches('input,textarea')&&$('.search input')){
    e.preventDefault();$('.search input').focus();
  }
});
const menu=$('.menu');
if(hasGuide)zooGuide.mount();
else{
  menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true');
  $('nav').onclick=()=>menu.setAttribute('aria-expanded','false');
}
window.addEventListener('hashchange',route);
route();
