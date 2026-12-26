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

  // The paper index spans both kinds of presentation.
  function views(view){
    const active=key=>view===key?' aria-current="page"':'';
    return `<div class="completeness-head">
      <h1 id="mapHeading">Completeness</h1>
      <div class="paper-views" role="navigation" aria-label="Presentation type">
        <a href="#map"${active('circuit')}>Circuit presentations</a>
        <a href="#map/matrix"${active('matrix')}>Matrix presentations</a>
      </div>
      <a class="paper-browse" href="#map/papers"${active('papers')}>Browse by paper<span aria-hidden="true">→</span></a>
    </div>`;
  }
  const link=key=>'#papers/'+key;
  // Rule examples used for optimisation do not create completeness results.
  const resultsFor=key=>[...entries(key).filter(s=>!s.role),...matrixLibrary.forPaper(key)];
  const researchKeys=()=>Object.keys(PAPERS).filter(key=>resultsFor(key).length)
    .sort((a,b)=>PAPERS[b].year-PAPERS[a].year||PAPERS[a].short.localeCompare(PAPERS[b].short));
  const hasEvidence=key=>resultsFor(key).some(proofStatus.hasEvidence);
  function hasCorrections(key){
    // Website corrections and general source notes are distinct from paper corrections.
    const corrected=id=>sourceNotes[id]?.summary==='Correction notes';
    return (key==='cvheurtel'&&corrected(key))||
      entries(key).some(s=>corrected(s.id))||
      matrixLibrary.forPaper(key).some(s=>s.note?.[0]==='Correction notes');
  }

  // A visit gets fresh controls. The paper list only changes with site data.
  let items;
  function index(){
    items??=researchKeys().map(key=>{
      const p=PAPERS[key],list=resultsFor(key),n=list.length;
      const related=n===1&&list[0].topic&&list[0].topic.status!=='complete';
      const keywords=[p.title,p.authors,citationYear(p),p.id,p.topic,p.note,p.scope,matrixPages.keywords(key),
        ...list.flatMap(s=>[s.name,s.family,s.gates,s.group,s.where,s.range,s.topic?.theorem,s.topic?.model,
          ...(resultNotes[s.id]||editionNotes[s.id]||[discreteResults[s.id]])])];
      const row=`<a class="paper-item" href="${link(key)}">
        <span class="paper-year">${citationYear(p)}</span>
        <span class="paper-info"><strong>${esc(p.title)}</strong><span>${esc(p.short)} · ${esc(p.topic)}${proofStatus.summary(list)}</span></span>
        <span class="paper-total">${related?esc(theoryStatus[list[0].topic.status]):n+' '+(n===1?'result':'results')} <span aria-hidden="true">→</span></span>
      </a>`;
      return {topic:p.topic,hay:norm(keywords.join(' ')),row};
    });
    const topics=[...new Set(items.map(item=>item.topic))].sort();
    const params=hashParams();
    el.innerHTML=`<article class="sub research paper-index" id="map/papers">
      ${views('papers')}
      <div class="paper-filters">
        <select aria-label="Filter papers by topic" id="paper-topic"><option value="">All topics</option>${topics.map(t=>'<option>'+esc(t)+'</option>').join('')}</select>
        <label class="search">${icon('search')}<input type="search" id="paper-query" aria-label="Search by paper, author, gate or theorem" placeholder="Paper, author or gate"></label>
      </div>
      ${proofStatus.legend('Completeness results by verification status')}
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
    let where,claim,definitions,table,type=s.role||'Completeness';
    if(t){
      [claim,...definitions]=resultNotes[id]||[t.result,t.model,t.semantics,t.limits];
      where=refLink(paper,t.page,t.theorem+' ↗');
      type=independentSets.has(id)?'Completeness and independence':theoryStatus[t.status];
      table=theoryTable(t,-1,prefix);
    }else if(s.kind==='legacy'){
      where=presentationCitation(s);
      claim=discreteResults[id]||s.note;
      definitions=discreteDefinitions(s);
      table=discreteTable(s,prefix);
    }else{
      const [reference,statement,meaning]=editionNotes[id]||['Paper',s.note];
      claim=statement;
      where=editionCitation(s,reference);
      definitions=editionDefinitions(s,meaning);
      table=editionTable(s,-1,prefix);
    }
    const proof=s.kind==='legacy'?verificationLink(s):'';
    if(paper==='blake')type=s.minimal===s.complete?'Completeness and independence':
      'Completeness · Independence ('+fmt(s,s.minimal).toLowerCase()+')';
    if(paper==='makary'||paper==='dyadic')type='Completeness and minimum size';
    return `<section class="paper-result" id="result-${id}" aria-labelledby="papers/${paper}/${id}" tabindex="-1">
      <h2 id="papers/${paper}/${id}">${esc(s.name)}</h2>
      <div class="paper-locator">${esc(type)} · ${where}${proof?' · '+proof:''}${proofStatus.forEntry(id)}</div>
      ${matrixPages.mode(id)}${resultText(claim,definitions,id)}${sourceDisclosure(id)}
      ${table}
      <div class="paper-return"><a href="${s.href}">View this result separately →</a>
        ${multiple?'<a href="'+link(paper)+'">Back to results ↑</a>':''}</div>
    </section>`;
  }

  // Some papers also have results indexed by the family graph.
  function sourceScopes(key){
    if(key==='fengrefined'){
      return '<p>Rule 5 in the refined system is Rule 8 in the <a href="#papers/feng">original presentation</a>.</p>';
    }
    if(key==='feng'){
      return '<p>For a simpler Rule 5, see <a href="#papers/fengrefined">Feng, Xiong and Li · Theorem 1</a>.</p>';
    }
    if(key==='equa'){
      return `<div class="paper-scopes"><h2>Circuit completeness by fragment</h2>
        <p>${refLink(key,12,'Figure 6 ↗')} · Width counts circuit wires. <a href="#map/matrix">Browse matrix presentations by dimension.</a></p>
        <dl>${Object.entries(FRAGMENTS).map(([id,f])=>`<div><dt><a href="#fragment/${id}">${esc(f.name)}</a></dt><dd>${esc(f.circuit)}</dd></div>`).join('')}</dl></div>`;
    }
    return '';
  }

  // These lemmas reduce the proof to simpler factors without selecting a
  // canonical circuit. Keep them with the paper, outside the form catalogue.
  const proofSteps={
    tofhad: [14,'Lemmas 6.1–6.2','Three-qubit Toffoli–Hadamard words reduce to a dyadic orthogonal factor and a parity bit fixed by the operator. The factor word can vary.'],
    poly: [8,'Def. 3.7 & Lemma 3.8','Value-controlled circuits in dimension d ≥ 2 reduce to a sequence of elementary factors. The lemma leaves their order open.'],
    prop: [25,'Lemma 7.5','For controlled circuits with clean ancillas, prepare zero wires at the start and release clean zeros at the end. The workspace can vary.'],
  };
  function proofStep(key){
    if(!Object.hasOwn(proofSteps,key))return '';
    const [page,where,note]=proofSteps[key];
    return '<details class="record-more"><summary>Proof reduction</summary><p>'+esc(note)+' '+refLink(key,page,where+' ↗')+'</p></details>';
  }

  function render(key,target){
    const p=PAPERS[key],list=entries(key),matrices=matrixLibrary.forPaper(key);
    const all=[...list,...matrices],many=all.length>1;
    const active=all.find(s=>s.id===target);
    const citation=esc(p.authors)+(p.venue?.includes(citationYear(p))?'':' ('+citationYear(p)+')')+(p.venue?' · '+esc(p.venue):'');
    const source=ext(articleURL(p),p.id?'arXiv '+esc(p.id)+' ↗':'Source ↗');
    const jumps=many?`<div class="paper-jumps" role="navigation" aria-label="Results in this paper">
      <strong>${all.length} results</strong>
      ${all.map(s=>`<a href="${link(key)}/${s.id}">${esc(s.name)}</a>`).join('')}
    </div>`:'';
    const back=resultsFor(key).length?'<a href="#map/papers">← Browse by paper</a>':'';
    const proof=formal[key]?`<details class="record-more"><summary>Formal verification</summary>${formalDetails(key)}</details>`:'';
    el.innerHTML=`<article class="sub research theory-detail result-page publication paper-page" id="papers/${key}">
      <div class="crumb">${back}${matrixPages.back(key)}<a href="#papers">${back?'All papers':'← All papers'}</a></div>
      <h1>${esc(p.title)}</h1>
      <p class="authors">${citation} ${source}</p>
      ${jumps}
      ${list.length>1||(!list.length&&!matrices.length)?`<div class="paper-context"><p>${esc(p.note)}</p><p>${esc(p.scope)}</p></div>`:''}
      ${proof}${proofStep(key)}
      ${list.map(s=>section(s,many)).join('')}
      ${sourceScopes(key)}${companionLinks(key)}${key==='cvheurtel'?sourceDisclosure(key):''}
      ${matrices.map(s=>matrixPages.section(s,many)).join('')}
      ${list.length===1?`<div class="paper-context"><p>${esc(p.note)}</p><p>${esc(p.scope)}</p></div>`:''}
      <div class="refs record-actions">
        ${typeof normalForms==='undefined'?'':normalForms.forPaper(key)}
        ${typeof synthesisData==='undefined'?'':synthesisData.forPaper(key)}
        ${problems.some(p=>citesPaper(p,key))?'<a href="#open?paper='+key+'">Questions from this paper</a>':''}
        <a href="#contribute/correction/${key}">Suggest a correction</a></div>
    </article>`;
    for(const s of list)enableArtwork(s,$('#result-'+s.id));
    if(active){
      const current=$('#result-'+active.id);
      current.focus({preventScroll:true});
      current.scrollIntoView({block:'start'});
      return true;
    }
    return false;
  }
  return {index,views,render,hasEvidence,hasCorrections};
})();
