'use strict';
const $=s=>document.querySelector(s);
const el=$('#page'), modal=$('#detail');
const icons={
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  table:'<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M3 9h18M3 14h18M10 5v15"/>',
  check:'<path d="m5 12 4 4 10-10"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  papers:'<path d="M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h6"/>',
  rule:'<path d="M2 6h20M2 18h20M13 6v12"/><circle cx="13" cy="6" r="2" fill="currentColor"/><circle cx="13" cy="18" r="4"/>',
  filters:'<path d="M4 7h6m4 0h6M4 17h1m5 0h10"/><circle cx="12" cy="7" r="2.2"/><circle cx="7" cy="17" r="2.2"/>'
};
function icon(k,size=18){
  return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
}
const hasGuide=typeof zooGuide!=='undefined';
const rulesTitle='Circuit rules';
if(!hasGuide){
  // The alternate preview shows catalogue totals on its homepage.
  const catalogueCounts=[
    ['sets','grid',circuitRuleEntries.length,'rule sets'],
    ['rules','rule',null,rulesTitle],
    ['papers','papers',Object.keys(PAPERS).length,'papers']
  ];
  $('#stats').innerHTML=catalogueCounts.map(([key,i,n,s])=>
    '<a href="#'+key+'">'+icon(i)+(n===null?'':'<b>'+n+'</b> ')+s+'</a>').join('');
}
const attrs={coverage:'Diagram coverage',family:'Circuit family',dim:'Dimension or model'};
// Only the rule-set catalogue includes entries without diagrams.
const filterKeys=page=>Object.keys(attrs).filter(k=>page!=='rules'||k!=='coverage');
// A presentation has one home in the directory but can match several families.
const alsoInFamily={
  realch:['Clifford extensions'],
  mixedtoffoli:['Reversible'],rigperm:['Reversible'],
  fengrefined:['Controlled circuits'],fengancilla:['Controlled circuits','Boolean maps']
};
// Delorme & Perdrix, Ex. 8.8. The third example works modulo d, the first two use qubits.
const ruleDimensions={controlbases:{3:'Finite qudits'}};
const filterEntries=circuitRuleEntries.map(s=>{
  const families=[s.family,...(alsoInFamily[s.id]||[])];
  const overrides=ruleDimensions[s.id];
  const dimensions=overrides?[s.dim,...Object.values(overrides)]:[s.dim];
  return {...s,families,dimensions,overrides};
});
// Put specific dimensions before wider scopes, then keep related models together.
const dimensionOrder=[
  'Qubits','Qutrits','Primes above three','Odd prime qudits','Prime qudits','Finite qudits',
  'Binary field','Bits','Wires',
  'Optical modes','Optical paths','Real variables',
  'Coherent branches','Measurement terms','Sum types','Typed isometries'
];
const availableDimensions=[...new Set(filterEntries.flatMap(s=>s.dimensions))];
const values={
 coverage:coverageLabels,
 family:[...new Set(filterEntries.flatMap(s=>s.families))],
 // New labels stay visible even before they have a preferred position.
 dim:dimensionOrder.filter(d=>availableDimensions.includes(d))
   .concat(availableDimensions.filter(d=>!dimensionOrder.includes(d)).sort())
};
// Walk from the selected dimensions to ranges that cover every one of them.
const broaderDimension={
  Qubits:'Prime qudits',Qutrits:'Odd prime qudits',
  'Primes above three':'Odd prime qudits','Odd prime qudits':'Prime qudits',
  'Prime qudits':'Finite qudits'
};
function coversDimension(dim,v){
  for(let scope=v;scope;scope=broaderDimension[scope]){
    if(dim===scope)return true;
  }
  return false;
}
function match(s,k,v){
  if(k==='family')return s.families.includes(v);
  if(k==='dim')return s.dimensions.some(dim=>coversDimension(dim,v));
  return s[k]===v;
}
const fmt=(s,n)=>n===Infinity?'All widths':!n?(s.id==='rev'?'Open':'Not listed'):(n>1?'Up to '+n+' ':'1 ')+(s.dim==='Bits'?'bit':s.dim==='Qutrits'?'qutrit':'qubit')+(n===1?'':'s');
const ext=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
const pdf=(s)=>s.id==='prime'?'https://github.com/SarahMMMLi/QuditClifford/blob/main/Figures/Figure1.png':'https://arxiv.org/pdf/'+PAPERS[s.paper].id+'#page='+s.page;
const paperUrl=articleURL;
const ruleHref=(s,row)=>'#rule/'+s.id+'/'+encodeURIComponent(row[0]);
const source=s=>PAPERS[s.paper].short+' · '+citationYear(PAPERS[s.paper]);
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
const emptyFilters=()=>Object.fromEntries(Object.keys(attrs).map(k=>[k,new Set()]));
let current='', filters=emptyFilters(),query='', mode='grid',previousFocus,backHash='',scrollTop=0;
let searchBy='';
// Search, suggestions and the gallery must all see the same applicable rows.
function filteredEntries(){
  const selected=Object.keys(filters).filter(k=>filters[k].size);
  if(!selected.length)return filterEntries;
  const entries=[];
  for(const s of filterEntries){
    if(!selected.every(k=>[...filters[k]].some(v=>match(s,k,v))))continue;
    if(!s.overrides||!filters.dim.size){entries.push(s);continue}
    const rows=s.rows.filter(r=>[...filters.dim].some(v=>coversDimension(s.overrides[r[0]]||s.dim,v)));
    if(rows.length)entries.push(rows.length===s.rows.length?s:{...s,rows,fullSet:s});
  }
  return entries;
}
function reset(){
  filters=emptyFilters(); query=''; searchBy='';
}
// The directories and matrix view have their own searches and detail pages.
// Keep the original gallery URL (including exact suggestions and repeated
// filters) and its layout separate from the most recent list/detail visit.
const galleryPath=hasGuide?'#rules/all':'#rules';
let galleryOrigin;
function galleryBackLink(){
  return '<a class="gallery-back" href="'+esc(galleryOrigin?.hash||galleryPath)+'">← Circuit rules</a>';
}
function rememberGallery(hash){
  return {hash,y:window.scrollY,filtersOpen:$('aside').classList?.contains('open'),
    collapsed:new Set([...el.querySelectorAll('.rules-toggle[aria-expanded="false"]')].map(b=>b.getAttribute('aria-controls')))};
}
function rulesHeading(matrix=false){
  const circuit=matrix&&galleryOrigin?galleryOrigin.hash:galleryPath;
  return `<div class="rules-heading">
    <h1 class="rules-page-title">${matrix?'Matrix rules':rulesTitle}</h1>
    <div class="paper-views rules-views" role="navigation" aria-label="Rewrite rules">
      <a href="${esc(circuit)}"${matrix?'':' aria-current="page"'}>${rulesTitle}</a>
      <a href="#rules/matrix"${matrix?' aria-current="page"':''}>Matrix rules</a>
    </div>
    ${matrix?'':`<div class="rules-browse" role="navigation" aria-label="Browse circuit rules">
      <a href="${hasGuide?'':'../'}#rules/families">By circuit family</a>
      <span aria-hidden="true">·</span>
      <a href="#sets">By rule set</a>
    </div>`}</div>`;
}
function rulesBanner(matrix=false){
  return `<div class="rules-banner"><div class="wrap">
    ${rulesHeading(matrix)}
  </div></div>`;
}
function toggleRules(e){
  const toggle=e.target.closest('.rules-toggle');
  if(toggle)toggle.setAttribute('aria-expanded',toggle.getAttribute('aria-expanded')!=='true');
}
function controls(resume){
  const rules=current==='rules';
  const gallery=rules&&hasGuide;
  const hasEntries=(k,v)=>filterEntries.some(s=>(!rules||s.rows.length)&&match(s,k,v));
  const options=filterKeys(current).map(k=>{
    const labels=values[k].map((v,i)=>!hasEntries(k,v)?'':
      '<label><input type="checkbox" data-key="'+k+'" value="'+i+'" '+(filters[k].has(v)?'checked':'')+'><span>'+v+'</span></label>'
    ).join('');
    return '<fieldset><legend>'+attrs[k]+'</legend>'+labels+'</fieldset>';
  }).join('');
  const filtersOpen=resume?.filtersOpen??Object.values(filters).some(v=>v.size);
  const suggest=gallery&&typeof ruleSuggestions!=='undefined';
  const combo=suggest?'role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="rule-choices" autocomplete="off"':'';
  const toolbar=`<div class="toolbar">
      <div class="search">${icon('search',21)}${suggest?'<span class="rs-active"></span>':''}<input type="search" aria-label="Search catalogue" ${combo} placeholder="Search gates, rules or authors…" value="${esc(query)}"><kbd>/</kbd></div>
      ${suggest?'<div class="rs-popup" id="rule-choices" role="listbox" aria-label="Suggested searches" hidden></div>':''}
      <button id="mobile" class="btn" aria-expanded="${filtersOpen}" aria-controls="catalogue-filters">${icon('filters')} <span>Filters</span></button>
      ${rules?'':'<div class="toggle"><button id="grid" title="Grid view" aria-label="Grid view">'+icon('grid')+'</button><button id="table" title="Compare rule sets" aria-label="Compare rule sets">'+icon('table')+'</button></div>'}
    </div>`;
  const sidebar=`<aside id="catalogue-filters" ${filtersOpen?'class="open"':''}>
      <div class="filtertop"><b>${gallery?icon('filters')+' Filters':'Filter by'}</b><button class="textbtn" data-reset>Reset</button></div>${options}
    </aside>`;
  const total='<span id="total" aria-live="polite"></span>';
  el.innerHTML=gallery?`<article class="rules-gallery">
    ${rulesBanner()}
    <div class="wrap">
      <div class="catalogue">
        ${sidebar}
        <section class="library">
          ${toolbar}
          <div id="theorySuggestion"></div>
          ${total}
          ${proofStatus.legend('Completeness checks')}
          <div id="results"></div>
        </section>
      </div>
    </div>
  </article>`:`<article class="sub catalogue browse-rules">
    <div class="research-title">
      ${rules?rulesHeading():`<div>${galleryBackLink()}<h1>Rule sets</h1>
        <p class="rules-note">A rule set need not be complete. See <a href="${hasGuide?'':'../'}#map">Completeness</a> for known results.</p></div>`}
    </div>
    ${toolbar}
    ${sidebar}
    <div id="theorySuggestion"></div>
    <div class="catalogue-meta">${total}</div>
    <div id="results"></div>
  </article>`;
  if(gallery)$('#results').onclick=toggleRules;
  const search = $('input[type=search]');
  const hint = () => {
    search.placeholder = search.clientWidth < 300 ? 'Search the Zoo…' : 'Search by circuit, gate, rule or author…';
  };
  hint();
  window.onresize = hint;
  function updateSearch(value,kind=''){
    query=value;
    searchBy=kind;
    if(suggest)$('.rs-active').textContent=ruleSuggestions.types[kind]||'';
    results();
  }
  search.oninput=e=>updateSearch(e.target.value);
  const invalidate=suggest&&ruleSuggestions.bind(search,$('#rule-choices'),
    item=>updateSearch(item.label,item.kind),filteredEntries);
  $('aside').onchange=e=>{
    const {value,dataset,checked}=e.target, k=dataset.key;
    if(suggest)invalidate();
    filters[k][checked?'add':'delete'](values[k][+value]); results();
  };
  $('#mobile').onclick=e=>{e.currentTarget.setAttribute('aria-expanded',$('aside').classList.toggle('open'))};
  if(!rules)for(const m of ['grid','table'])$('#'+m).onclick=()=>{mode=m;results()};
  updateSearch(query,searchBy);
  if(resume?.collapsed.size)for(const button of el.querySelectorAll('.rules-toggle')){
    if(resume.collapsed.has(button.getAttribute('aria-controls')))button.setAttribute('aria-expanded','false');
  }
}
function norm(x){
  return x.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[‐‑‒–—−]/g,'-').replace(/cnot/g,'cx').replace(/([a-z])iz(?=[ae])/g,'$1is').replace(/\s*\+\s*/g,'+');
}
// Search the whole catalogue even when only visible equations are drawn.
const ruleSearchIndex=new WeakMap();
function searchEntry(s){
  if(ruleSearchIndex.has(s))return ruleSearchIndex.get(s);
  const p=PAPERS[s.paper],t=s.topic;
  const common=norm([s.name,...s.families,s.overrides?'':s.dim,s.gates,s.coverage,s.id,s.role,s.exampleKind,companionSearch(s),p.authors,p.title,p.id,citationYear(p),p.short,
    t?.theorem,t?.semantics,...(resultNotes[s.id]||[]),s.scope,s.id==='realch'?'Real Clifford+CH':''].join(' '));
  const rows=s.rows.map(r=>{
    const i=+r[0]-1;
    const hay=norm([s.overrides?.[r[0]]||s.dim,r[0],r[1],r[3],r[4],r[5],...(t?.rules[i]||[])].join(' '));
    return hay+(t?' '+norm(ruleHeading(t,t.rules[i],i)[1]):'');
  });
  const entry={common,rows,notes:norm((s.note||t?.result||'')+' '+(t?.limits||''))};
  ruleSearchIndex.set(s,entry);
  return entry;
}

// Offscreen groups use estimated heights. Native End and restored positions
// need their actual sizes, but the diagrams can still be drawn on demand.
function measureGallery(root,groups=root.querySelectorAll('.group')){
  for(const group of groups)group.style.contentVisibility='visible';
  void root.offsetHeight; // Flush layout once before the browser chooses the offset.
}

// Keep every link, heading and fixed-height drawing box in the initial grid.
// Observe whole groups so content-visibility can skip their descendants.
let stopGallery;
function drawGallery(root,hits){
  const lazy=hasGuide&&typeof IntersectionObserver==='function';
  let remaining=lazy?12:Infinity;
  root.innerHTML=hits.map(([s,rows])=>{
    const markup=catalogueRules(s,rows,hasGuide,'',null,remaining);
    remaining-=rows.length;
    return markup;
  }).join('');
  if(remaining>=0)return;

  const pending=new Map();
  function reveal(group){
    const pair=pending.get(group);
    if(!pair)return;
    pending.delete(group);
    observer.unobserve(group);
    const [s,rows]=pair;
    group.querySelectorAll('.drawing').forEach((box,i)=>{
      if(!box.firstChild)box.innerHTML=catalogueDrawing(s,rows[i]);
    });
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting)reveal(entry.target);
  },{rootMargin:'900px 0px'});
  const groups=root.querySelectorAll('.group');
  groups.forEach((group,i)=>{
    pending.set(group,hits[i]);
    observer.observe(group);
  });
  const focus=e=>reveal(e.target.closest('.group'));
  const revealAll=()=>{for(const group of pending.keys())reveal(group)};
  const onKey=e=>{
    // Native Find can also target text inside an SVG.
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='f')revealAll();
    if(e.key==='End'||(e.metaKey&&e.key==='ArrowDown')){
      if(e.defaultPrevented||e.target.closest('input[type=search],textarea,select,[contenteditable],dialog'))return;
      measureGallery(root,groups);
    }
  };
  root.addEventListener('focusin',focus);
  window.addEventListener('beforeprint',revealAll);
  window.addEventListener('keydown',onKey);
  stopGallery=()=>{
    observer.disconnect();
    pending.clear();
    root.removeEventListener('focusin',focus);
    window.removeEventListener('beforeprint',revealAll);
    window.removeEventListener('keydown',onKey);
    stopGallery=null;
  };
}
function results(){
  const opts=new URLSearchParams();
  if(query)opts.set('q',query);
  if(searchBy)opts.set('by',searchBy);
  if(mode==='table'&&current==='sets')opts.set('view','table');
  for(const key of Object.keys(attrs))for(const value of filters[key])opts.append(key,value);
  if(current==='sets'||current==='rules'){
    saveHash(current==='rules'&&hasGuide?'rules/all':current,opts);
    listHash=lastPage;
  }
  const hits=[],term=norm(query.trim()),words=term.split(/\s+/);
  const isRules=current==='rules';
  const matches=(hay,code)=>words.every(w=>/^[cr][0-9]+$/.test(w)?norm(code)===w:hay.includes(w));
  for(const s of filteredEntries()){
    if(searchBy){
      const selected=searchBy==='family'?(s.families.includes(query)?s.rows:[]):
        s.rows.filter(row=>ruleSuggestions.labelFor[searchBy](s,row)===query);
      if(selected.length)hits.push([s,selected]);
      continue;
    }
    if(!term){
      if(s.rows.length||!isRules)hits.push([s,s.rows]);
      continue;
    }
    const index=searchEntry(s);
    const selected=s.rows.filter((r,i)=>matches(index.common+' '+index.rows[i],r[0]));
    if(selected.length||(!isRules&&matches(index.common+' '+index.notes,'')))hits.push([s,selected]);
  }
  // The directory reports the size of the original set, even for a single matching rule.
  const sets=hits.map(([s])=>s.fullSet||s);
  const n=isRules?hits.reduce((a,[,r])=>a+r.length,0):sets.length;
  const active=Object.values(filters).some(v=>v.size)||query!=='';
  const size=Object.values(filters).reduce((sum,v)=>sum+v.size,0);
  $('#mobile span').textContent=size?'Filters ('+size+')':'Filters';
  const total=$('#total');
  total.textContent=isRules
    ? (size||term?n+(n===1?' match':' matches'):'')
    : (active?n+' of ':'')+circuitRuleEntries.length+' rule sets';
  total.hidden=!total.textContent;
  $('[data-reset]').disabled=!active;
  $('kbd').hidden=!!query;
  if(!isRules)for(const m of ['grid','table'])$('#'+m).setAttribute('aria-pressed',mode===m);
  // Matrix relations are already typeset in their own tables. A search
  // for their source should lead to the table even without a gate diagram.
  const records=term&&!searchBy&&isRules?Object.keys(PAPERS).filter(key=>{
    if(catalogueSources.has(key)&&key!=='iwama')return false;
    const p=PAPERS[key];
    return matches(norm([p.authors,p.title,p.short,p.id,citationYear(p),matrixPages.keywords(key)].join(' ')),'');
  }):[];
  const more=records.length&&records.length<=3?records.map(key=>{
    const p=PAPERS[key],label=matrixLibrary.forPaper(key).length?'Matrix relations':'Paper';
    return '<a class="theory-hit" href="#papers/'+key+'">'+label+' · '+esc(p.short+' ('+citationYear(p)+')')+' →</a>';
  }).join(''):'';
  $('#theorySuggestion').innerHTML=searchBy?'':more+theorySuggestion(query);
  stopGallery?.();
  const root=$('#results');
  if(isRules&&n)return drawGallery(root,hits);
  root.innerHTML=n===0?'<div class="empty"><h3>No matching '+(isRules?'rules':'rule sets')+'</h3><p>Try a different search or remove a filter.</p><button class="btn" data-reset>Clear search and filters</button></div>':
    mode==='grid'?'<div class="grid">'+sets.map(catalogueCard).join('')+'</div>':catalogueTable(sets);
}
function refs(s){
  const figures=(isMak(s)?refLink('makary',4,'Figure 1'):'')+ext(pdf(s),'Figure '+s.figure);
  return '<div class="refs">'+figures+ext(paperUrl(PAPERS[s.paper]),'Paper')+
    '<a href="#papers/'+s.paper+'">Theorem details</a>'+proofLinks(s.paper)+
    (s.id==='qutrit'||s.id==='li'?refLink('equa',25,'Correction'):'')+'</div>';
}
function discreteTable(s,prefix=''){
  return resultRules('Rules',RULES[s.id].map((r,i)=>{
    const {url,figure}=discreteSource(s,r);
    return ruleRow(prefix+'rule-'+i,r[0],r[1],ruleHref(s,r),lawDrawing(equation(s.id,r)),ext(url,'Fig. '+esc(figure)+' ↗'));
  }),'',prefix);
}
function discreteDefinitions(s){
  const scope=hasTest(s)?'Wire permutations are structural. No ancillas are needed.':
    s.id==='prime'?'The scalar is retained. Z, M, SWAP and CX are derived gates.':
    s.id==='li'?'Gates on disjoint wires commute.':
    '';
  return ['Gates · '+s.gates,s.notation,scope];
}
function setPage(s){
  el.innerHTML=`<article class="sub research theory-detail result-page">
    <div class="crumb"><a href="#sets">← Rule sets</a></div>
    ${resultIntro(s.name,s.paper,presentationCitation(s),discreteResults[s.id]||s.note,discreteDefinitions(s),s.id)}
    ${discreteTable(s)}
    <details class="study-more"><summary>Sources and proof details</summary>
      <p>${esc(s.note)}</p>
      <div class="refs study-links">${ext(pdf(s),'Figure '+s.figure)}${isMak(s)?refLink('makary',4,'Figure 1'):''}
      ${verificationLink(s)}${proofLinks(s.paper)}${s.id==='qutrit'||s.id==='li'?refLink('equa',25,'Correction'):''}
      </div>
      ${setEvidence(s)}
    </details>
  </article>`;
  enableArtwork(byPresentation.get(s.id));
}
function aboutPage(){
  el.innerHTML=`<article class="sub reading"><h1>About the Zoo</h1>
    <p>Is there a complete set of rewrite rules for a particular gate set? Can we get away with fewer rules? What if we go from qubits to qutrits to qudits? These are questions we keep asking ourselves. Inspired by ${ext('https://zx-outreach.github.io/rewrite-zoo/index.html','ZX Rewrite Zoo')}, we decided to put together one for quantum circuits!</p>
    <p>Here we collect <a href="${hasGuide?'#rules/all':'#rules'}">rewrite rules</a>, <a href="${hasGuide?'#normal-forms':'../#normal-forms'}">normal forms</a>, and <a href="#map">completeness and minimality results</a> across different <a href="${hasGuide?'#families/forest':'#families'}">circuit families</a>, along with references and machine-checked proofs where available. We hope you’ll find it useful, and perhaps stumble upon an interesting <a href="#open">open problem</a> along the way!</p>
    <p>The zookeepers are <a href="https://www.mathstat.dal.ca/~xbian/" target="_blank" rel="noopener noreferrer" title="Xiaoning Bian" aria-label="Xiaoning Bian (personal website, opens in a new tab)">Xiaoning Bian</a>, <a href="https://sarahmengli.com/" target="_blank" rel="noopener noreferrer" title="Sarah Meng Li" aria-label="Sarah Meng Li (personal website, opens in a new tab)">Sarah Meng Li</a>, and <a href="https://vdwetering.name/" target="_blank" rel="noopener noreferrer" title="John van de Wetering" aria-label="John van de Wetering (personal website, opens in a new tab)">John van de Wetering</a>.</p>
    <section><h2>Reading a result</h2>
      <p><strong>Soundness</strong> means each rule preserves the operation. <strong>Completeness</strong> means the rules derive every valid equality in the specified circuit family.</p>
      <p><strong>Minimality</strong> means no rule follows from the others. <strong>Minimum size</strong> is the smallest number of rules in any complete presentation with the same gates and conventions.</p>
      <p><strong><a href="#map">Circuit width</a></strong> counts wires. <strong><a href="#map/matrix">Matrix dimension</a></strong> counts the rows of a square matrix. A two-qubit unitary acts on two wires and has a 4 × 4 matrix.</p>
      <p>A result at a given width depends on which gates, phases and auxiliary wires the proof allows.</p>
      <p>Select the verification icon beside a result to see the exact claim and, where available, its formal proof.</p>
      ${proofStatus.aboutKey?.() ?? proofStatus.legend()}
    </section>
    <details class="study-more"><summary>Reading a circuit diagram</summary>
      <p>Read circuits from left to right. Follow a rewrite arrow from left to right. A filled control tests for 1, an open control for 0. A circled plus flips a qubit or adds modulo the qudit dimension.</p>
      <p>In the <a href="#sets">catalogue</a>, “Open” identifies a question in the source. “Not listed” makes no claim.</p>
    </details>
    <details class="study-more"><summary>Sources, checks and credits</summary>
      <p>Reviewed ${ZOO_REVIEW}. The diagrams redraw equations from the <a href="#papers">source papers</a>. Blake’s figures are adapted under ${ext('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')} with new labels, colours, gate groupings and the corrected qutrit Euler scalar.</p>
      <p>The ${ext(REPO+'/blob/main/verify_rules.py','numerical tests')} check the original discrete rules on all basis inputs, retaining phase. Prime-dimensional instances use p = 3, 5 and 7.</p>
      <div class="refs"><a href="#papers?evidence=Formal+evidence">Formal proofs</a><a href="#papers?evidence=Corrections">Corrections</a></div>
    </details>
    <p>We collect open questions, conjectures and research directions from the literature. If you know of progress on any of them, <a href="#contribute/update">we’d love to hear from you</a>!</p>
    <p><a href="#contribute">Suggest a paper, proof, problem or correction</a></p></article>`;
}
function showRule(s,r){
  const svg=equation(s.id,r), all=RULES[s.id], i=all.indexOf(r);
  if(!modal.open){
    previousFocus=document.activeElement;
    backHash=lastPage||'#set/'+s.id;
  }
  modal.innerHTML='<div class="dialogtop"><a href="#set/'+s.id+'">'+esc(byPresentation.get(s.id).name)+' · '+citationYear(PAPERS[s.paper])+'</a><button aria-label="Close" class="close">'+icon('close',24)+'</button></div>'+
    '<h2 id="modalName">'+esc(r[1])+'</h2><p class="muted">Rule '+esc(r[0])+' · '+(r[2]===0?'Scalar':r[2]+' wire'+(r[2]>1?'s':''))+'</p>'+
    '<div class="detaildraw" tabindex="0">'+svg+'</div><p>'+s.notation+'</p>'+
    ruleOccurrences(s.id,r[0])+
    (s.id==='qutrit'&&r[0]==='E'||s.id==='qubit'&&r[0]==='CZ'?sourceDisclosure(s.id):'')+
    '<details class="study-more"><summary>Independence and sources</summary>'+ruleEvidence(s,r)+refs(s)+'</details>'+
    '<div class="actions"><button class="btn primary" id="download">Download SVG</button></div>'+
    '<div class="step"><a href="'+ruleHref(s,all[(i+all.length-1)%all.length])+'">Previous rule</a><span>'+(i+1)+' of '+all.length+'</span><a href="'+ruleHref(s,all[(i+1)%all.length])+'">Next rule</a></div>';
  if(!modal.open)modal.showModal();
  modal.scrollTop=0; modal.querySelector('.close').focus({preventScroll:true});
  modal.querySelector('.close').onclick=closeRule;
  const drawing=modal.querySelector('.detaildraw svg');
  drawing.style.minWidth=(drawing.width.baseVal.value*.78)+'px';
  $('#download').onclick=()=>{
    const {url:sourceURL,figure}=discreteSource(s,r);
    const credit=(s.id==='qutrit'&&r[0]==='E'?'Euler scalar ω₁₂ follows EquaCert, Table 2. '+pageURL('equa',25)+' · ':'')+'Redrawn from '+PAPERS[s.paper].authors+', '+citationYear(PAPERS[s.paper])+', Fig. '+figure+', '+sourceURL+(s.paper==='blake'?' · CC BY 4.0, https://creativecommons.org/licenses/by/4.0/':'');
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
    previousFocus=null;
  }
}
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
  // The notes are awaiting review. Keep saved links useful without serving drafts.
  if(page==='compare'){
    const params=hashParams();
    const topic=id==='makreal'?'real':(!id&&params.has('wires')?'qubit':id);
    if((topic==='qubit'||topic==='real')&&params.get('wires')==='ordered'){
      bits=['presentation',topic==='real'?'orderedR':'orderedQ'];
    }else if(['qubit','real','qutrit','cnot'].includes(topic)){
      bits=['families','results',topic];
    }else{
      bits=hasGuide?['rules','all']:['rules'];
    }
    [page,id,label]=bits;
    history.replaceState(null,'','#'+bits.join('/'));
  }
  // Keep the two source results reachable from old ZX family bookmarks.
  if(page==='rules'&&id==='allzx'){
    [page,id,label]=['families','results','allzx'];
    history.replaceState(null,'','#families/results/allzx');
  }
  // Preserve bookmarks when an open question gains a published answer.
  if(page==='open'&&id==='mixed-replacement'){
    page='papers';
    id='fengrefined';
    history.replaceState(null,'','#papers/'+id);
  }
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
    showRule(s,getRule(s,label)); document.title=getRule(s,label)[1]+' | Quantum Circuit Rewrite Zoo';
    return;
  }
  stopGallery?.();
  previousFocus=null;
  if(modal.open)modal.close();
  let atTarget=false;
  const previousHash=lastPage;
  const titles={families:id==='results'&&familyName(label)?familyName(label)+' | Circuit families':'Circuit families',fragment:Object.hasOwn(FRAGMENTS,id)?FRAGMENTS[id].name:'Circuit families',contrast:'Compare theories',theories:Object.hasOwn(branches,id)?branches[id].name:'Circuit theories',theory:theoryById(id)?.name||'Circuit theories',map:'Completeness landscape',open:'Open problems',contribute:'Contribute',papers:'Papers',about:'About',sets:'',set:s?.name,rules:'Rules'};
  if(page==='set'&&s)titles.set=presentation.name;
  if(presentation?.kind==='edition')titles.presentation=presentation.name;
  if(typeof synthesisData!=='undefined')titles.synthesis='Synthesis';
  if(typeof normalForms!=='undefined')titles['normal-forms']='Normal forms';
  titles.equacert='Use EquaCert';
  if(hasGuide)Object.assign(titles,{home:'',explore:'Circuit families',try:'Try a rewrite',sets:'Rule sets'});
  if(!Object.hasOwn(titles,page)||page==='set'&&!s)page='sets';
  if(!hasGuide)$('.menu').setAttribute('aria-expanded','false');
  const detailPages=['set','presentation','theory','papers'];
  const fromList=['sets','rules'].includes(current);
  if(fromList&&detailPages.includes(page)){
    scrollTop=window.scrollY;
    // A search can change the list URL without triggering another route.
    listHash=previousHash;
  }
  const restore=detailPages.includes(current)&&page===lastList&&location.hash===listHash;
  const matrixRules=page==='rules'&&id==='matrix';
  const rulesGallery=page==='rules'&&hasGuide&&ruleFamilies.isGallery(id,hashParams());
  const browsing=matrixRules||page==='sets'||page==='rules'&&hasGuide&&!rulesGallery;
  if(browsing&&previousHash.split('?')[0]===galleryPath)galleryOrigin=rememberGallery(previousHash);
  const resume=galleryOrigin?.hash===location.hash?galleryOrigin:null;
  const returnY=resume?.y??(restore?scrollTop:0);
  if(!browsing&&!detailPages.includes(page))galleryOrigin=null;
  current=page;lastPage=location.hash||(hasGuide?'#home':'#sets');
  const inForest=typeof familyForest!=='undefined'&&page==='families'&&(id==='forest'||id==='tree');
  if(inForest)titles.families=id==='tree'?'Clifford+T':familyForest.title(label);
  const section=inForest ? 'families/forest'
    : ['set','presentation'].includes(page) ? 'sets'
    : page==='fragment' ? 'families'
    : ['contrast','theory'].includes(page) ? 'theories' : page;
  document.querySelectorAll(hasGuide?'#sections a, .zg-links a':'nav a').forEach(a=>{
    const active=hasGuide&&page==='sets'&&a.closest('.zg-links') ? a.hash==='#rules/all'
      : hasGuide&&page==='rules'
      ? a.hash===(a.closest('.zg-links')||rulesGallery||matrixRules?'#rules/all':'#rules/families')
      : a.hash==='#'+section||(section==='families'&&a.hash==='#families/all');
    if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  $('#hero').hidden=hasGuide?page!=='home':matrixRules||page!=='sets'&&page!=='rules';
  window.onresize=null;
  if(matrixRules){
    titles.rules='Matrix rules';
    matrixPages.rules();
    lastList=page;listHash=lastPage;
  }
  else if(page==='rules'&&hasGuide&&!rulesGallery){
    const view=ruleFamilies.render(id,previousHash);
    titles.rules=view.title;
    atTarget=view.restored;
    lastList=page;listHash=lastPage;
  }
  else if(page==='sets'||page==='rules'){
    if(page==='rules')titles.rules=rulesTitle;
    const p=hashParams();
    reset();
    query=p.get('q')||'';
    if(rulesGallery&&query&&typeof ruleSuggestions!=='undefined'&&Object.hasOwn(ruleSuggestions.types,p.get('by'))){
      searchBy=p.get('by');
    }
    for(const k of filterKeys(page))filters[k]=new Set(p.getAll(k).filter(v=>values[k].includes(v)));
    mode=p.get('view')==='table'?'table':'grid';
    controls(resume);lastList=page;
    if(rulesGallery&&returnY>0)measureGallery($('#results'));
  }
  else if(hasGuide&&page==='home'){
    el.innerHTML='';
    if(location.hash)$('#content').focus({preventScroll:true});
  }
  else if(hasGuide&&['explore','try'].includes(page))titles[page]=zooGuide.render(page,id,label);
  else if(page==='synthesis')titles[page]=synthesisData.render(id);
  else if(page==='normal-forms')titles[page]=normalForms.render(id,label);
  else if(page==='families')atTarget=familyPage(id,label);
  else if(page==='fragment')familyDetail(id);
  else if(page==='contrast')compareTheories(id,label);
  else if(page==='theories')theoriesPage(id);
  else if(page==='theory'){
    const selection=hashParams().get('view')==='circuit'?
      circuitRuleEntries.find(s=>s.id===id&&s.circuitOnly):null;
    if(selection)titles.theory=selection.name;
    atTarget=theoryPage(id,label,selection);
  }
  else if(page==='map'&&id==='papers'){
    paperPages.index();
    page='paper-index';
    titles[page]='Completeness by paper';
  }
  else if(page==='map'&&id==='matrix'){
    matrixPages.index();
    page='matrix-index';
    titles[page]='Matrix presentations | Completeness';
  }
  else if(page==='map'){
    mapPage(id,label);
    // Only explicit circuit deep links should focus a result when leaving a family.
    if(!id)page='circuit-index';
    titles[page]='Circuit presentations | Completeness';
  }
  else if(page==='papers'&&paperKey(id)){
    titles.papers=PAPERS[id].title;
    atTarget=paperPages.render(id,label);
  }
  else if(page==='papers'||page==='open')libraryPage(page,id);
  else if(page==='contribute')contributePage(id,label);
  else if(page==='set')setPage(s);
  else if(page==='presentation')atTarget=presentationPage(presentation,label);
  else if(page==='equacert')equaCert.page(id,label,bits[3]);
  else aboutPage();
  document.title=lastTitle=(titles[page]?titles[page]+' | ':'')+'Quantum Circuit Rewrite Zoo';
  if(!atTarget&&!familyReturn(previousHash,page))window.scrollTo(0,returnY);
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
