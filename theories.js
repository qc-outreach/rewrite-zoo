'use strict';
// A single paper can have several results with different equality conventions.
const branches = {
  angles: {name:'Continuous angles', hint:'Qubit phases, ancillas and channels',
    intro:'A real angle changes a gate on a finite register. Compare exact matrix equality, equality up to global phase and the effects of adding or discarding wires.'},
  control: {name:'Controlled circuits', hint:'From fixed gates to control of a circuit',
    intro:'An alphabet containing CX, a constructor that controls an entire circuit and a rule for every number of controls give different proof systems. Check which operations can enclose an equation.'},
  cv: {name:'Continuous variables', hint:'Bosonic modes, Gaussian maps and optics',
    intro:'One optical mode can carry arbitrarily many photons. Follow the hypotheses on photon number, Gaussianity and measurement. Some optical models restrict the state space to a single particle.'}
};
const independentSets=new Set(['exactqc','alternativeqc','projectiveqc','ccqc','pbscontrol','colouredpbs','cvpassiveminimal']);
const theoryStatus={complete:'Completeness',obstruction:'Impossibility',partial:'Partial result',context:'Related result'};
const theories=[...CONTINUOUS_THEORIES.map(t=>({...t,branch:'angles'})),...CONTROL_THEORIES.map(t=>({...t,branch:'control'})),...CV_THEORIES.map(t=>({...t,branch:'cv'}))];
const theoryById=id=>theories.find(t=>t.id===id);
const theoryURL=t=>'#theory/'+t.id;
const branchURL=id=>'#theories'+(id?'/'+id:'');
// Keep saved #contrast URLs usable while their navigation links are hidden.
const showTheoryComparisonLinks=false;
const figurePages={
  exactqc:[5,'QC · Fig. 3'],projectiveqc:[2,'Phase-free QC · Fig. 1'],alternativeqc:[9,'QC′ · §5'],
  qcoriginal:[4,'Unitary axioms · Fig. 3'],qcsimplified:[6,'Unitary axioms · Fig. 2'],
  channelbounded:[13,'Discard · Fig. 6'],channelk:[14,'Discard · Fig. 6'],ancillak:[11,'Ancillas · Fig. 5'],
  cqc:[13,'Local axioms · Fig. 5'],ccqc:[13,'Local axioms · Fig. 5'],hqc:[8,'All 23 relations · Fig. 4'],
  polycontrol:[7,'All schemata · Figs. 2–3'],rigcontrol:[5,'Eight laws · Fig. 1'],realch:[5,'Gate relations · Fig. 4'],
  colouredpbs:[8,'All 17 families · Fig. 4'],cvgaussian:[14,'Gaussian equations · Def. 37'],cvzxgaussian:[6,'ZX equations · Fig. 1'],
  cvpassiveminimal:[7,'Five schemata · Fig. 3'],cvfinitephoton:[12,'Finite sources · Fig. 5'],cvvacuum:[7,'Vacuum · Fig. 4'],
  cvpprs:[9,'Rewriting · Fig. 5'],cvpaths:[4,'Path · Fig. 1']
};
const theoryLabel=t=>PAPERS[t.paper].short+' · '+citationYear(PAPERS[t.paper]);
const schemeCount=list=>list.reduce((n,t)=>n+t.rules.length,0);
function theoryLinks(key){
  return theories.filter(t=>t.paper===key).map(t=>`<a href="${theoryURL(t)}">${esc(t.name)} →</a>`).join('');
}
const theorySearchIndex=new Map();
function theoryMatches(t,words,row){
  if(words.length===1&&!words[0])return true;
  let hay=!row&&theorySearchIndex.get(t);
  if(!hay){
    const b=branches[t.branch];
    hay=norm([b.name,b.hint,t.branch,independentSets.has(t.id)?'minimality independence':'',...Object.values(PAPERS[t.paper]),citationYear(PAPERS[t.paper]),t.name,...(resultNotes[t.id]||[]),t.model,t.semantics,t.theorem,t.result,t.limits,theoryStatus[t.status],...(row||t.rules.flat())].join(' '));
    if(!row)theorySearchIndex.set(t,hay);
  }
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
function theorySummary(t){
  const summary=resultNotes[t.id]?.[0]||t.result;
  return `<section class="theory-line">
    <h2><a href="${theoryURL(t)}">${esc(t.name)}</a></h2>
    <div class="who">${esc(theoryLabel(t))} · ${independentSets.has(t.id)?'Complete and independent':theoryStatus[t.status]}</div>
    <p>${esc(summary)}</p>
  </section>`;
}
function schemeSummary(t,r,i){
  return `<a href="${theoryURL(t)}/${i+1}" class="scheme-row t-${t.branch}"><div><span class="overline">${esc(t.name)}</span><h2>${esc(r[0])}</h2></div>
    <div class="math">${inlineNotation(r[1])} <strong>=</strong> ${inlineNotation(r[2])}</div><span aria-hidden="true">→</span></a>`;
}
function theoriesPage(topic){
  const id=Object.hasOwn(branches,topic)?topic:'',b=branches[id];
  const list=theories.filter(t=>!id||t.branch===id);
  const params=hashParams();
  const options=Object.values(theoryStatus).filter(s=>list.some(t=>theoryStatus[t.status]===s));
  if(list.some(t=>independentSets.has(t.id)))options.splice(1,0,'Minimality');
  let examples=params.get('view')==='examples';
  el.innerHTML=`<article class="sub research theory-index t-${id}">
    <div class="research-title"><h1>${b?b.name:'Circuit theories'}</h1>
      ${showTheoryComparisonLinks?`<a class="btn" href="#contrast/${({control:'polycontrol/hqc',angles:'exactqc/projectiveqc',cv:'cvgaussian/cvzxgaussian'})[id]||'qcwidth/cqc'}">Compare theories ⇄</a>`:''}
    </div>
    ${theoryTabs(id)}
    ${id?`<details class="topic-demo"><summary>Interactive example · ${esc(demonstrations[id].title||b.name)}</summary>${demoPanel(id)}${id==='control'?controlledGallery():''}</details>`:''}
    <div class="research-filters collection">
      <div class="search">${icon('search')}<input type="search" aria-label="Search theories" placeholder="Search gates, conditions, papers or equations…" value="${esc(params.get('q')||'')}"></div>
      ${selectField('result','Result',options,params.get('result'))}
      <button class="textbtn" data-clear>Clear filters</button>
    </div>
    <div class="research-title"><div class="switch"><button id="showTheorems">Results</button><button id="showExamples">Equations</button></div><div class="index-count" aria-live="polite"></div></div>
    <div id="theoryList"></div>
    </article>`;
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
    const total=examples?schemeCount(list):list.length;
    $('.index-count').textContent=(cards.length===total?'':cards.length+' of ')+total+(examples?' equations':' results');
    $('[data-clear]').hidden=!(search.value||filter.value);
    $('#theoryList').className=examples?'scheme-list':'theory-lines';
    $('#theoryList').innerHTML=cards.join('')||'<div class="empty"><h2>No matches</h2><p>Clear the filters or switch to results to see entries without transcribed equations.</p></div>';
  }
  search.oninput=filter.onchange=draw;
  $('#showTheorems').onclick=()=>{examples=false;draw()};
  $('#showExamples').onclick=()=>{examples=true;draw()};
  $('[data-clear]').onclick=()=>{search.value='';filter.value='';draw();search.focus()};
  draw();
}
// Older cached pages may load this script without the new illustration data.
function sourceForLaw(t,rule){
  return (typeof ruleSources!=='undefined'&&ruleSources.get(rule))||t.paper;
}
function theoryTable(t,index=-1,prefix='',selection){
  const record=byPresentation.get(t.id);
  // Use the source indices even when only circuit equations are shown.
  const indices=selection?selection.rows.map(row=>Number(row[0])-1):t.rules.map((_,i)=>i);
  const rows=indices.map((i,position)=>{
    const r=t.rules[i];
    const [label,name]=ruleHeading(t,r,i);
    const diagram=schemeDrawing(t,r);
    const paper=sourceForLaw(t,r);
    const citation=(paper===t.paper?'':PAPERS[paper].short+' · ')+r[4];
    // Keep the general identity beside a drawing that illustrates a special case.
    // Literal drawings already carry the full equation in their accessible title.
    const formula=!diagram||schemeSpec(r)?.note?
      '<div class="math">'+inlineNotation(r[1])+(t.id==='cvpprs'?' → ':' = ')+inlineNotation(r[2])+'</div>':'';
    const basic=['exactqc','alternativeqc','projectiveqc'].includes(t.id)
      && ['S₂π','S₊','H²','P₀','C','B','CZ','P₊'].includes(label);
    let note=basic?'':esc(r[3]);
    if((t.id==='alternativeqc'&&label==='E′')||(t.id==='projectiveqc'&&label==='Euler'))
      note=note.replace('QC rule E','<a href="#theory/exactqc/9">QC rule E</a>');
    const href=selection?catalogueLink(selection,selection.rows[position]):theoryURL(t)+'/'+(i+1);
    return ruleRow(prefix+'eq-'+(i+1),label,name,href,
      diagram+formula+(note?'<p>'+note+'</p>':'')+
      (index===i&&!selection?ruleOccurrences(t.id,String(i+1)):''),
      refLink(paper,r[5]||t.page,citation+' ↗'),index===i);
  });
  if(selection)return resultRules('Selected circuit equations',rows);
  const illustration=record?.explanation?'<p class="law-note">'+esc(record.explanation)+'</p>':'';
  const heading=t.id==='cvfinitephoton'?'Illustrated rule families':record?.full?'Equations':record?'Selected equations':'Examples';
  return rows.length?resultRules(heading,rows,illustration,prefix):'';
}
function theoryPage(id,number,selection){
  const t=theoryById(id);
  if(!t){theoriesPage();return}
  const b=branches[t.branch],index=Number(number)-1;
  const selected=Number.isInteger(index)&&index>=0&&index<t.rules.length&&
    (!selection||selection.rows.some(row=>row[0]===String(index+1)));
  const [claim,...conditions]=resultNotes[id]||[t.result,t.model,t.semantics,t.limits];
  el.innerHTML=`<article class="sub research theory-detail result-page t-${t.branch}">
    <div class="crumb"><a href="${selection?'#sets':branchURL(t.branch)}">← ${selection?'Rule sets':b.name}</a></div>
    ${resultIntro(selection?.name||t.name,t.paper,refLink(t.paper,t.page,t.theorem+' ↗'),claim,conditions,t.id,!selection)}
    ${theoryTable(t,index,'',selection)}
    <details class="study-more"><summary>Notation and proof details</summary>
      <p>${esc(t.model)}</p><p>${esc(t.semantics)}</p><p>${esc(t.result)}</p><p>${esc(t.limits)}</p>
      <div class="refs study-links">
        ${figurePages[t.id]?refLink(t.paper,...figurePages[t.id]):''}
        <a href="#papers/${t.paper}">Source record</a>
        ${proofLinks(t.paper)}${corrections[t.paper]?refLink('equa',corrections[t.paper],'Correction record'):''}
        <a href="#contribute/correction/${t.paper}">Suggest a correction</a>
      </div>
    </details>
  </article>`;
  enableArtwork(selection||{id:t.id,name:t.name,paper:t.paper,page:t.page,topic:t});
  return bindResultRules(selected?'eq-'+(index+1):null);
}
