'use strict';
// A single paper can have several results with different equality conventions.
const branches = {
  angles: {name:'Continuous angles', hint:'Qubit phases, ancillas and channels',
    intro:'A real angle changes a gate on a finite register. Compare exact matrix equality, equality up to global phase and the effects of adding or discarding wires.',
    symbol:'<circle cx="18" cy="18" r="13"/><path d="M18 5v26M5 18h26" opacity=".3"/><path d="M18 18 27 9"/><circle cx="27" cy="9" r="3" fill="currentColor"/>'},
  control: {name:'Controlled circuits', hint:'From fixed gates to control of a circuit',
    intro:'An alphabet containing CX, a constructor that controls an entire circuit and a rule for every number of controls give different proof systems. Check which operations can enclose an equation.',
    symbol:'<path d="M1 9h34M1 26h34M18 9v17"/><circle cx="18" cy="9" r="3" fill="currentColor"/><circle cx="18" cy="26" r="7"/>'},
  cv: {name:'Continuous variables', hint:'Bosonic modes, Gaussian maps and optics',
    intro:'One optical mode can carry arbitrarily many photons. Follow the hypotheses on photon number, Gaussianity and measurement. Some optical models restrict the state space to a single particle.',
    symbol:'<path d="M1 18h34" opacity=".3"/><path d="M1 18C7 18 9 5 18 5s11 13 17 13M1 18C7 18 9 31 18 31s11-13 17-13"/><path d="M1 18Q9 -1 18 18T35 18"/>'}
};
const independentSets=new Set(['exactqc','alternativeqc','projectiveqc','ccqc','pbscontrol','colouredpbs','cvpassiveminimal']);
const theoryStatus={complete:'Completeness',obstruction:'Impossibility',partial:'Partial result',context:'Related result'};
const theories=[...CONTINUOUS_THEORIES.map(t=>({...t,branch:'angles'})),...CONTROL_THEORIES.map(t=>({...t,branch:'control'})),...CV_THEORIES.map(t=>({...t,branch:'cv'}))];
const theoryById=id=>theories.find(t=>t.id===id);
const theoryURL=t=>'#theory/'+t.id;
const branchURL=id=>'#theories'+(id?'/'+id:'');
const figurePages={
  exactqc:[5,'QC · Fig. 3'],projectiveqc:[2,'Phase-free QC · Fig. 1'],alternativeqc:[9,'QC′ · §5'],
  qcoriginal:[4,'Unitary axioms · Fig. 3'],qcsimplified:[6,'Unitary axioms · Fig. 2'],
  channelbounded:[13,'Discard · Fig. 6'],channelk:[14,'Discard · Fig. 6'],ancillak:[11,'Ancillas · Fig. 5'],
  cqc:[13,'Local axioms · Fig. 5'],ccqc:[13,'Local axioms · Fig. 5'],hqc:[8,'All 23 relations · Fig. 4'],
  polycontrol:[7,'All schemata · Figs. 2–3'],rigcontrol:[5,'Eight laws · Fig. 1'],realch:[5,'Gate relations · Fig. 4'],
  colouredpbs:[8,'All 17 families · Fig. 4'],cvgaussian:[14,'Gaussian equations · Def. 37'],cvzxgaussian:[6,'ZX equations · Fig. 1'],
  cvpassiveminimal:[7,'Five schemata · Fig. 3'],cvfinitephoton:[12,'Finite sources · Fig. 5'],cvvacuum:[7,'Vacuum · Fig. 4'],
  cvpprs:[8,'Rewriting · Fig. 5'],cvpaths:[4,'Path · Fig. 1']
};
const theoryLabel=t=>PAPERS[t.paper].short+' · '+PAPERS[t.paper].year;
const schemeCount=list=>list.reduce((n,t)=>n+t.rules.length,0);
function branchCards(){
  return '<div class="branches">'+Object.entries(branches).map(([id,b])=>`<a class="branch t-${id}" href="${branchURL(id)}">
    <svg viewBox="0 0 36 36" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${b.symbol}</svg>
    <div><b>${b.name}</b><span>${b.hint}</span></div><i aria-hidden="true">→</i></a>`).join('')+'</div>';
}
function theoryLinks(key){
  return theories.filter(t=>t.paper===key).map(t=>`<a href="${theoryURL(t)}">${esc(t.name)} →</a>`).join('');
}
function theoryMatches(t,words,row){
  const b=branches[t.branch];
  const hay=norm([b.name,b.hint,t.branch,independentSets.has(t.id)?'minimality independence':'',...Object.values(PAPERS[t.paper]),t.name,t.model,t.semantics,t.theorem,t.result,t.limits,theoryStatus[t.status],...(row||t.rules.flat())].join(' '));
  return words.every(w=>hay.includes(w));
}
function theorySuggestion(q){
  const trimmed=q.trim(), words=norm(trimmed).split(/\s+/);
  const hits=trimmed?theories.filter(t=>theoryMatches(t,words)).length:0;
  return hits?`<a class="theory-hit" href="#theories?q=${encodeURIComponent(trimmed)}">See ${hits} matching ${hits===1?'result':'results'} in Theories →</a>`:'';
}
function theoryTabs(id){
  return '<div class="theory-nav" role="group" aria-label="Choose a topic">'+['',...Object.keys(branches)].map(k=>`<a href="${branchURL(k)}" ${id===k?'aria-current="page"':''}>${k?branches[k].name:'All theories'} <span>${theories.filter(t=>!k||t.branch===k).length}</span></a>`).join('')+'</div>';
}
function resultBadge(t){
  return `<div class="claim"><span class="overline">${branches[t.branch].name}</span><span class="tag ${t.status}">${independentSets.has(t.id)?'Complete & minimal':theoryStatus[t.status]}</span></div>`;
}
function theorySummary(t){
  return `<section class="record t-${t.branch}">${resultBadge(t)}
    <h2><a href="${theoryURL(t)}">${esc(t.name)}</a></h2>
    <div class="who">${esc(theoryLabel(t))} · ${esc(t.theorem)}</div>
    <p>${esc(t.result)}</p><p class="muted"><strong>Equality</strong> ${esc(t.semantics)}</p>
    <div class="refs"><a href="${theoryURL(t)}">Scope${t.rules.length?' & '+t.rules.length+(t.rules.length===1?' example':' examples'):''} →</a>${refLink(t.paper,t.page,'Source ↗')}</div>
    </section>`;
}
function schemeSummary(t,r,i){
  return `<a href="${theoryURL(t)}/${i+1}" class="scheme-row t-${t.branch}"><div><span class="overline">${esc(t.name)}</span><h2>${esc(r[0])}</h2></div>
    <div class="math">${esc(r[1])} <strong>=</strong> ${esc(r[2])}</div><span aria-hidden="true">→</span></a>`;
}
function theoriesPage(topic){
  const id=Object.hasOwn(branches,topic)?topic:'',b=branches[id];
  const list=theories.filter(t=>!id||t.branch===id);
  const params=hashParams();
  const options=Object.values(theoryStatus).filter(s=>list.some(t=>theoryStatus[t.status]===s));
  if(list.some(t=>independentSets.has(t.id)))options.splice(1,0,'Minimality');
  let examples=params.get('view')==='examples';
  el.innerHTML=`<article class="sub research theory-index t-${id}">
    <div class="research-title"><h1>${b?b.name:'Circuit theories'}</h1><a class="btn" href="#contrast/${({control:'polycontrol/hqc',angles:'exactqc/projectiveqc',cv:'cvgaussian/cvzxgaussian'})[id]||'qcwidth/cqc'}">Compare theories ⇄</a></div>
    <p class="lede">${b?b.intro:'What can a rewrite system prove? Start with a model, then check the gate language, allowed operations and meaning of equality.'}</p>
    ${theoryTabs(id)}
    ${id?demoPanel(id):'<div class="reading-note">Choose a topic above for an interactive example. Completeness refers to each cited system. The <a href="#sets">rule set catalogue</a> distinguishes full illustrations from selections. Check each source for the full hypotheses.</div>'}
    ${id==='control'?controlledGallery():''}
    <div class="research-filters collection">
      <div class="search">${icon('search')}<input type="search" aria-label="Search theories" placeholder="Search gates, conditions, papers or equations…" value="${esc(params.get('q')||'')}"></div>
      ${selectField('result','Result',options,params.get('result'))}
      <button class="textbtn" data-clear>Clear filters</button>
    </div>
    <div class="research-title"><div class="switch"><button id="showTheorems">Results</button><button id="showExamples">Equations</button></div><div class="index-count" aria-live="polite"></div></div>
    <div id="theoryList"></div>
    <p class="muted">Reviewed ${ZOO_REVIEW}. This index covers the cited literature and distinguishes results for neighbouring models. <a href="#contribute/paper">Report a missing result</a>.</p></article>`;
  if(id)bindDemo(id);
  const filter=$('select[name=result]'),search=$('input[type=search]');
  function draw(){
    const par=new URLSearchParams(),words=norm(search.value.trim()).split(/\s+/);
    if(search.value)par.set('q',search.value);
    if(filter.value)par.set('result',filter.value);
    if(examples)par.set('view','examples');
    saveHash(branchURL(id).slice(1),par);
    const hits=list.filter(t=>(!filter.value||theoryStatus[t.status]===filter.value||filter.value==='Minimality'&&independentSets.has(t.id))&&theoryMatches(t,words));
    const cards=examples?hits.flatMap(t=>t.rules.map((r,i)=>theoryMatches(t,words,r)?schemeSummary(t,r,i):'').filter(Boolean)):hits.map(theorySummary);
    $('#showTheorems').setAttribute('aria-pressed',!examples);
    $('#showExamples').setAttribute('aria-pressed',examples);
    const sources=new Set(hits.filter(t=>!examples||t.rules.some(r=>theoryMatches(t,words,r))).map(t=>t.paper)).size;
    $('.index-count').textContent=cards.length+' of '+(examples?schemeCount(list)+' selected equations':list.length+' results')+' · '+sources+(sources===1?' source':' sources');
    $('#theoryList').className=examples?'scheme-list':'records';
    $('#theoryList').innerHTML=cards.join('')||'<div class="empty"><h2>No matches</h2><p>Clear the filters or switch to results to see entries without transcribed equations.</p></div>';
  }
  search.oninput=filter.onchange=draw;
  $('#showTheorems').onclick=()=>{examples=false;draw()};
  $('#showExamples').onclick=()=>{examples=true;draw()};
  $('[data-clear]').onclick=()=>{search.value='';filter.value='';draw();search.focus()};
  draw();
}
function theoryPage(id,number){
  const t=theoryById(id);
  if(!t){theoriesPage();return}
  const p=PAPERS[t.paper],b=branches[t.branch],index=Number(number)-1;
  const selected=Number.isInteger(index)&&index>=0&&index<t.rules.length;
  const more=theories.filter(other=>t!==other&&(t.paper===other.paper||t.related.includes(other.paper)||other.related.includes(t.paper)));
  const also=t.related.filter(key=>!more.some(u=>u.paper===key));
  const map=LANDSCAPE.filter(m=>m.paper===t.paper);
  const relatedFirst={exactqc:'projectiveqc',projectiveqc:'exactqc',qcwidth:'cqc',cqc:'qcwidth',ccqc:'cqc',controlledprop:'cqc',cvgaussian:'cvzxgaussian',cvzxgaussian:'cvgaussian',polycontrol:'hqc',hqc:'polycontrol',cvvacuum:'cvfinitephoton',cvfinitephoton:'cvvacuum'};
  el.innerHTML=`<article class="sub research theory-detail t-${t.branch}">
    <div class="crumb"><a href="#theories">Theories</a> / <a href="${branchURL(t.branch)}">${b.name}</a></div>
    ${resultBadge(t)}<h1>${esc(t.name)}</h1>
    <div class="who"><a href="#papers/${t.paper}">${esc(theoryLabel(t))}</a> · ${esc(p.venue)}</div>
    <div class="statement"><div class="overline">${esc(t.theorem)}</div><p>${esc(t.result)}</p>
      <div class="refs">${refLink(t.paper,t.page,'Read the source ↗')}${figurePages[t.id]?refLink(t.paper,...figurePages[t.id]):''}<a href="#papers/${t.paper}">Citation & evidence</a><a href="#contrast/${t.id}/${relatedFirst[t.id]||(more[0]||theories.find(x=>x!==t)).id}">Compare theories</a><button class="btn" id="copyTheory">${icon('link')} Copy link</button></div></div>
    <div class="assumptions"><section><h2>Language</h2><p>${esc(t.model)}</p></section><section><h2>Equality</h2><p>${esc(t.semantics)}</p></section></div>
    <div class="caveat"><h2>Scope and limitations</h2><p>${esc(t.limits)}</p></div>
    ${t.rules.length?`<section class="schemes"><h2>Equations <span>${t.rules.length}</span></h2>
      <p class="muted">Read diagrams from left to right. Formulas use the conventions of this entry. Follow each reference for the original diagrams, conventions and side conditions. ${refLink(t.paper,t.page,'Full source ↗')}</p>
      ${t.rules.map((r,i)=>`<section class="scheme" id="eq-${i+1}" tabindex="-1">
        <div class="research-title"><h3><span>${i+1}</span>${esc(r[0])}</h3>
        <a href="${theoryURL(t)}/${i+1}" aria-label="Permalink to equation ${i+1}">${icon('link')} Link</a></div>
        ${schemeDrawing(t,r)}<div class="math"><span>${esc(r[1])}</span> <b>=</b> <span>${esc(r[2])}</span></div>
        <p>${esc(r[3])}</p><div class="refs">${refLink(t.paper,r[5]||t.page,r[4]+' ↗')}</div>
      </section>`).join('')}</section>`:''}
    <section class="next-theory"><h2>Connections</h2>
    ${more.length?'<div class="neighbours">'+more.map(u=>`<a class="t-${u.branch}" href="${theoryURL(u)}"><div class="overline">${branches[u.branch].name}</div>${esc(u.name)} →</a>`).join('')+'</div>':''}
    <div class="refs">${also.map(k=>`<a href="#papers/${k}">${esc(PAPERS[k].short+' · '+PAPERS[k].year)}</a>`).join('')}
    ${map.map(m=>`<a href="#map/${m.id}/${Math.min(3,m.complete)}">${esc(m.name)} · map</a>`).join('')}
    <a href="${branchURL(t.branch)}">All in ${b.name.toLowerCase()}</a><a href="#contribute/correction/${t.paper}">Suggest a correction</a></div></section>
  </article>`;
  const record=byPresentation.get(id);
  if(record?.kind==='topic'){
    el.querySelector('.crumb').insertAdjacentHTML('afterbegin','<a href="#sets">Rule sets</a> / ');
    el.querySelector('.who').insertAdjacentHTML('afterend',coverageNote(record));
    enableArtwork(record);
  }
  $('#copyTheory').onclick=copyLink;
  if(selected){
    const block=$('#eq-'+(index+1));
    block.setAttribute('data-selected','true');
    block.focus({preventScroll:true});
    block.scrollIntoView({block:'start'});
    return true;
  }
}
