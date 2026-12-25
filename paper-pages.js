'use strict';
// A publication can contain several presentations, lower bounds and examples.
// Join by source key. Each theory already in the Rules gallery appears only once.
const paperPages=(()=>{
  function entries(key){
    const fixed=SETS.filter(s=>s.paper===key).map(s=>byPresentation.get(s.id));
    const editions=catalogueEntries.filter(s=>s.kind==='edition'&&s.paper===key)
      .sort((a,b)=>(a.figure||0)-(b.figure||0));
    const topics=theories.filter(t=>t.paper===key).map(t=>byPresentation.get(t.id)||
      {id:t.id,name:t.name,paper:t.paper,topic:t,href:theoryURL(t)});
    return [...fixed,...editions,...topics];
  }

  function views(byPaper){
    return `<div class="paper-views" role="navigation" aria-label="Browse completeness">
      <a href="#map/papers"${byPaper?' aria-current="page"':''}>By paper</a>
      <a href="#map"${byPaper?'':' aria-current="page"'}>By circuit width</a>
    </div>`;
  }
  const link=key=>'#papers/'+key;
  const optical=['cvpassiveminimal','cvvacuum','cvfinitephoton'];
  const researchKeys=()=>Object.keys(PAPERS).filter(key=>key==='cvheurtel'||entries(key).length)
    .sort((a,b)=>PAPERS[b].year-PAPERS[a].year||PAPERS[a].short.localeCompare(PAPERS[b].short));
  // The fragment record and ordered-wire results have no separate gallery tables.
  const additional=key=>key==='makary'?[
    {id:'orderedQ',name:'Ordered complex Clifford'},{id:'orderedR',name:'Ordered real Clifford'}
  ]:key==='equa'?[{id:'integral',name:'Integral'}]:[];
  function index(){
    const items=researchKeys().map(key=>{
      const p=PAPERS[key],list=[...entries(key),...additional(key)];
      const n=list.length||(key==='cvheurtel'?optical.length:0);
      const related=n===1&&list[0].topic&&list[0].topic.status!=='complete';
      const keywords=[p.title,p.authors,p.year,p.id,p.topic,p.note,p.scope,
        ...list.flatMap(s=>[s.name,s.family,s.gates,s.topic?.theorem,s.topic?.model,
          ...(resultNotes[s.id]||editionNotes[s.id]||[discreteResults[s.id]])])];
      const row=`<a class="paper-item" href="${link(key)}">
        <span class="paper-year">${p.year}</span>
        <span class="paper-info"><strong>${esc(p.title)}</strong><span>${esc(p.short)} · ${esc(p.topic)}${proofStatus.summary(key==='cvheurtel'?optical.map(id=>({id:'cvheurtel-'+id})):list)}</span></span>
        <span class="paper-total">${related?esc(theoryStatus[list[0].topic.status]):n+' '+(n===1?'result':'results')} <span aria-hidden="true">→</span></span>
      </a>`;
      return {topic:p.topic,hay:norm(keywords.join(' ')),row};
    });
    const topics=[...new Set(items.map(item=>item.topic))].sort();
    const params=hashParams();
    el.innerHTML=`<article class="sub research paper-index" id="map/papers">
      <h1>Completeness</h1>
      <div class="paper-tools">
        ${views(true)}
        <div class="paper-filters">
          <select aria-label="Filter papers by topic" id="paper-topic"><option value="">All topics</option>${topics.map(t=>'<option>'+esc(t)+'</option>').join('')}</select>
          <label class="search">${icon('search')}<input type="search" id="paper-query" aria-label="Search by paper, author, gate or theorem" placeholder="Paper, author or gate"></label>
        </div>
      </div>
      ${proofStatus.legend('Completeness checks')}
      <div class="paper-count"><span id="paper-total" role="status"></span><button class="textbtn" id="paper-clear">Clear filters</button></div>
      <div class="paper-list"></div></article>`;
    const search=$('#paper-query'),topic=$('#paper-topic'),clear=$('#paper-clear');
    topic.value=topics.includes(params.get('topic'))?params.get('topic'):'';
    search.value=params.get('q')||'';
    function draw(){
      const words=norm(search.value.trim()).split(/\s+/);
      const matches=items.filter(item=>(!topic.value||topic.value===item.topic)&&words.every(w=>item.hay.includes(w)));
      clear.hidden=!topic.value&&!search.value;
      $('#paper-total').textContent=(clear.hidden?'':matches.length+' of ')+items.length+' papers';
      $('.paper-list').innerHTML=matches.length?matches.map(item=>item.row).join(''):
        '<p>No matching papers. Try a different author, gate or topic.</p>';
      const query=new URLSearchParams();
      if(topic.value)query.set('topic',topic.value);
      if(search.value)query.set('q',search.value);
      saveHash('map/papers',query);
    }
    search.oninput=topic.onchange=draw;
    clear.onclick=()=>{topic.value=search.value='';draw();search.focus()};
    draw();
  }

  // Reuse the standalone result tables, including all notes and original
  // row destinations. Only DOM identifiers are local to each section.
  function section(s,multiple){
    const {id,paper,topic:t}=s,prefix=id+'-';
    let where,claim,definitions,table,type='Completeness';
    if(t){
      [claim,...definitions]=resultNotes[id]||[t.result,t.model,t.semantics,t.limits];
      where=refLink(paper,t.page,t.theorem+' ↗');
      type=independentSets.has(id)?'Completeness and independence':theoryStatus[t.status];
      table=theoryTable(t,-1,prefix);
    }else if(s.kind==='legacy'){
      const [page,theorem]=theoremOf(s);
      where=refLink(paper,page,theorem+' ↗');
      claim=discreteResults[id]||s.note;
      definitions=discreteDefinitions(s);
      table=discreteTable(s,prefix);
    }else{
      const [reference,statement,meaning]=editionNotes[id]||['Paper',s.note];
      claim=statement;
      where=refLink(paper,s.page,reference+(s.figure?' · Fig. '+s.figure:'')+' ↗');
      definitions=['Gates · '+s.gates,meaning,id==='tofhad'?s.note:''];
      table=editionTable(s,-1,prefix);
    }
    const proof=s.kind==='legacy'?verificationLink(s):'';
    if(paper==='makary'||paper==='dyadic')type='Completeness and minimum size';
    return `<section class="paper-result" id="result-${id}" aria-labelledby="papers/${paper}/${id}" tabindex="-1">
      <h2 id="papers/${paper}/${id}">${esc(s.name)}</h2>
      <div class="paper-locator">${esc(type)} · ${where}${proof?' · '+proof:''}${proofStatus.forEntry(id)}</div>
      ${resultText(claim,definitions)}
      ${table}
      <div class="paper-return"><a href="${s.href}">View this result separately →</a>
        ${multiple?'<a href="'+link(paper)+'">Back to results ↑</a>':''}</div>
    </section>`;
  }

  // These summaries come from the family index. Keep later presentations and
  // the source's own illustrated rules distinct.
  function relatedScope(key){
    if(key==='makary'){
      return `<div class="paper-scopes"><h2>Ordered wires · Proposition 3.2</h2>
        <dl>${additional(key).map(({id})=>`<div id="result-${id}" tabindex="-1"><dt>${id==='orderedQ'?'Complex Clifford · 8 rules':'Real Clifford · 10 rules'}</dt><dd>${proofStatus.mark(id)}</dd></div>`).join('')}</dl></div>`;
    }
    if(key==='cvheurtel'){
      return '<div class="paper-scopes">'+optical.map(id=>{
        const [title,claim,ref]=scopedFamilySource[id];
        return `<h2>${esc(title)}</h2>${proofStatus.mark('cvheurtel-'+id)}<p>${esc(ref)} · ${esc(claim)}</p>
          <a href="${theoryURL(theoryById(id))}">Related presentation · ${esc(theoryLabel(theoryById(id)))} →</a>`;
      }).join('')+'</div>';
    }
    if(key==='equa'){
      return `<div class="paper-scopes"><h2>Circuit completeness by fragment</h2>
        <p>${refLink(key,12,'Figure 6 ↗')} · Width counts circuit wires. Matrix results are listed separately in the fragment records.</p>
        <dl>${Object.entries(FRAGMENTS).map(([id,f])=>`<div${id==='integral'?' id="result-integral" tabindex="-1"':''}><dt><a href="#fragment/${id}">${esc(f.name)}</a></dt><dd>${esc(f.circuit)}${id==='integral'?proofStatus.mark(id):''}</dd></div>`).join('')}</dl></div>`;
    }
    return '';
  }

  function render(key,target){
    const p=PAPERS[key],list=entries(key),all=[...list,...additional(key)],many=all.length>1;
    const active=all.find(s=>s.id===target);
    const citation=esc(p.authors)+(p.venue?.includes(String(p.year))?'':' ('+p.year+')')+(p.venue?' · '+esc(p.venue):'');
    const source=ext(articleURL(p),p.id?'arXiv '+esc(p.id)+' ↗':'Source ↗');
    const jumps=many?`<div class="paper-jumps" role="navigation" aria-label="Results in this paper">
      <strong>${all.length} results</strong>
      ${all.map(s=>`<a href="${link(key)}/${s.id}">${esc(s.name)}</a>`).join('')}
    </div>`:'';
    const forms=typeof normalForms==='undefined'?'':normalForms.forPaper(key);
    const widths=LANDSCAPE.filter(m=>m.paper===key).map(m=>
      `<a href="#map/${m.id}/${Math.min(3,m.complete)}">${esc(m.name)} · by width</a>`).join('');
    const comparisons=key==='dyadic'?'<a href="#compare/cnot">Compare minima</a>':
      key==='makary'?'<a href="#compare/qubit">Compare qubit Clifford</a><a href="#compare/real">Compare real Clifford</a>':'';
    const back=list.length||key==='cvheurtel'?'<a href="#map/papers">← Completeness</a>':'';
    const proof=formal[key]?`<details class="record-more"><summary>${corrections[key]?'Corrections and formal verification':'Formal verification'}</summary>${formalDetails(key)}</details>`:'';
    el.innerHTML=`<article class="sub research theory-detail result-page publication paper-page" id="papers/${key}">
      <div class="crumb">${back}<a href="#papers">${back?'All papers':'← All papers'}</a></div>
      <h1>${esc(p.title)}</h1>
      <p class="authors">${citation} ${source}</p>
      ${jumps}
      ${many||!list.length?`<div class="paper-context"><p>${esc(p.note)}</p><p>${esc(p.scope)}</p></div>`:''}
      ${proof}
      ${list.map(s=>section(s,many)).join('')}
      ${relatedScope(key)}
      ${all.length===1?`<div class="paper-context"><p>${esc(p.note)}</p><p>${esc(p.scope)}</p></div>`:''}
      ${forms?'<div class="refs paper-extras">'+forms+'</div>':''}
      ${widths||comparisons?'<div class="refs paper-extras">'+widths+comparisons+'</div>':''}
      <div class="refs record-actions"><a href="#contribute/correction/${key}">Suggest a correction</a><button class="btn" id="copyRecord">${icon('link')} Copy link</button></div>
    </article>`;
    $('#copyRecord').onclick=copyLink;
    for(const s of list)enableArtwork(s,$('#result-'+s.id));
    if(active){
      const current=$('#result-'+active.id);
      current.focus({preventScroll:true});
      current.scrollIntoView({block:'start'});
      return true;
    }
    return false;
  }
  return {index,views,render};
})();
