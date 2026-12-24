'use strict';
function hashParams(){return new URLSearchParams(location.hash.split('?')[1]||'')}
function saveHash(path,params){
  const suffix=params.toString();
  lastPage='#'+path+(suffix?'?'+suffix:'');
  if(location.hash!==lastPage)history.replaceState(null,'',lastPage);
}
function selectField(name,label,options,value,all='All'){
  return `<label class="choice">${esc(label)}<select name="${esc(name)}">
    <option value="">${esc(all)}</option>${options.map(v=>'<option '+(value===v?'selected ':'')+'value="'+esc(v)+'">'+esc(v)+'</option>').join('')}</select></label>`;
}
const problems=[
  ['ct','Completeness',3,'What equations suffice for Clifford+T on three or more qubits?','Blake’s list covers up to two qubits. Keep the eighth-root scalar, H, T and CX, with no auxiliary wires. A complete presentation for all unitaries may introduce gates outside this fragment.'],
  ['cs','Completeness',4,'Can Clifford+CS+ω₈ be presented beyond three qubits?','In the scalar-extended language, H, S and CS are accompanied by an explicit eighth root of unity. The width-three result does not settle four wires.'],
  ['bscs','Completeness',4,'What happens at four qubits for Clifford+CS with scalar i?','Track the original alphabet with scaled Hadamard K and adjacent CS. The phase convention matters when translating results from the extended language.'],
  ['tofhad','Completeness',4,'How can Toffoli–Hadamard completeness extend beyond three wires?','Use the fixed X, CX, CCX and H alphabet. EquaCert §5.1 repairs a matrix relation in the proof for three wires. Its conclusion discusses extending this result.'],
  ['rev','Completeness',5,'Do the seven reversible equations suffice on five or more bits?','Derivations are restricted to X, CX and CCX without ancillas. General multi-controlled gates and partial maps change the problem.'],
  ['independence','Independence',4,'Is each of the seven reversible equations necessary?','For R1 through R7, seek a derivation from the other six or an interpretation satisfying them while separating the omitted equation. Exhausting a bounded search alone cannot certify independence.']
];
function paperCard(key,full=false){
  const p=PAPERS[key];
  const info=[p.venue,p.year,p.id?'arXiv '+p.id:''].filter(Boolean).join(' · ');
  const sets=SETS.filter(s=>s.paper===key),mapped=LANDSCAPE.filter(m=>m.paper===key);
  const title=full?'<h1>'+esc(p.title)+'</h1>':'<h2><a href="#papers/'+key+'">'+esc(p.title)+'</a></h2>';
  const links=paperPresentations(key)+sets.map(s=>'<a href="#set/'+s.id+'">'+s.name+'</a>').join('');
  const coverage=mapped.map(m=>'<a href="#map/'+m.id+'/'+Math.min(3,m.complete)+'">'+esc(m.name)+' · map</a>').join('');
  return `<section class="record">
    <div class="overline">${esc(p.topic)}${formal[key]?' · Formal evidence':''}${corrections[key]?' · Correction':''}</div>
    ${title}<p class="authors">${esc(p.authors)}</p><p class="muted">${esc(info)}</p>
    <p>${esc(p.note)}</p>${full?'<p>'+esc(p.scope)+'</p>':''}
    <div class="refs">${full?'':'<a href="#papers/'+key+'">Theorem details</a>'}${ext(articleURL(p),'Read source ↗')}${links}${theoryLinks(key)}${key==='dyadic'||key==='makary'?'<a href="#compare/'+(key==='dyadic'?'cnot':'qubit')+'">Compare minima</a>':''}</div>
    ${full?formalDetails(key)+(mapped.length?'<div class="refs">'+coverage+'</div>':'')+'<div class="refs"><a href="#contribute/correction/'+key+'">Suggest a correction</a><button class="btn" id="copyRecord">'+icon('link')+' Copy link</button></div>':''}
    </section>`;
}
function problemCard(item,full=false) {
  const [id,kind,width,title,detail]=item;
  const row=id==='independence'?'rev':id, m=LANDSCAPE.find(x=>x.id===row);
  const path='#map/'+row+'/'+width+(id==='independence'?'?claim=minimal':'');
  return `<section class="record"><div class="overline">${kind} · ${m.name} · ${width}${id==='independence'?'':'+'} wires</div>
    ${full?'<h1>'+title+'</h1>':'<h2><a href="#open/'+id+'">'+title+'</a></h2>'}
    <p>${detail}</p>
    <div class="refs">${refLink('equa',row==='rev'?13:12,row==='rev'?'EquaCert · §6':'EquaCert · Figure 6')}
    <a href="${path}">See width map</a>${m.set?'<a href="#set/'+row+'">View equations</a>':'<a href="#papers/'+m.paper+'">Source record</a>'}
    <a href="#contribute/update/${id}">Report progress</a>${full?'<button class="btn" id="copyRecord">Copy link</button>':''}</div>
    </section>`;
}
function libraryPage(page,id) {
  const papers=page==='papers', heading=papers?'Papers':'Open problems';
  const record=papers?paperKey(id):problems.find(p=>p[0]===id);
  const flag=`<p class="muted">Status follows the cited sources as of ${ZOO_REVIEW}. A newer result may change it.</p>`;
  if(record){
    el.innerHTML=`<article class="sub research single-record"><div class="crumb"><a href="#${page}">← All ${heading.toLowerCase()}</a></div>
      ${papers?paperCard(id,true):problemCard(record,true)+flag}</article>`;
    $('#copyRecord').onclick=copyLink;
    return;
  }
  const params=hashParams();
  const items=papers?Object.keys(PAPERS).sort((a,b)=>PAPERS[b].year-PAPERS[a].year):problems;
  const topic=x=>papers?PAPERS[x].topic:x[1];
  const options=[...new Set(items.map(topic))];
  const data=papers?`<p class="lede">Search ${items.length} works on circuit equations, their proofs and related models. Open a record for the exact scope, theorem references and available formal checks.</p>`:
    `<p class="lede">Explore questions left open by the cited papers. Each one specifies which operations a derivation may use.</p>${flag}`;
  el.innerHTML=`<article class="sub research">
    <div class="research-title"><h1>${heading}</h1><a class="btn" href="#contribute/${papers?'paper':'problem'}">+ Suggest ${papers?'a paper':'a question'}</a></div>${data}
    <div class="research-filters collection">
      <div class="search">${icon('search')}<input type="search" aria-label="Search ${heading.toLowerCase()}" placeholder="${papers?'Search by title, gate, author or theorem…':'Search by gate, width or keyword…'}" value="${esc(params.get('q')||'')}"></div>
      ${selectField('topic',papers?'Topic':'Question',options,params.get('topic'))}
      ${papers?selectField('evidence','Evidence',['Formal evidence','Corrections','Illustrated sets','Theory entries','Other references'],params.get('evidence')):''}
      <button class="textbtn" data-clear>Clear filters</button>
    </div><div class="index-count" aria-live="polite"></div><div class="records"></div></article>`;
  const search=el.querySelector('input'),filters=[...el.querySelectorAll('select')];
  function draw(){
    const query=new URLSearchParams();
    if(search.value)query.set('q',search.value);
    filters.forEach(f=>{if(f.value)query.set(f.name,f.value)});
    saveHash(page,query);
    const words=norm(search.value.trim()).split(/\s+/);
    const hits=items.filter(x=>{
      if(filters[0].value&&filters[0].value!==topic(x))return false;
      const evidence=filters[1]?.value;
      if(evidence==='Other references'&&catalogueSources.has(x))return false;
      if(evidence==='Theory entries'&&!theories.some(t=>t.paper===x)||evidence==='Formal evidence'&&!formal[x]||evidence==='Corrections'&&!corrections[x]||evidence==='Illustrated sets'&&!catalogueEntries.some(s=>s.paper===x&&s.rows.length))return false;
      const hay=papers?[...Object.values(PAPERS[x]),formal[x]||'',...catalogueEntries.filter(s=>s.paper===x).map(s=>s.name+' '+s.gates)]:[...x,x[2]+' wires',x[2]+'+','EquaCert'];
      const haystack=norm(hay.join(' '));
      return words.every(w=>haystack.includes(w));
    });
    $('.index-count').textContent=hits.length+' of '+items.length+' '+heading.toLowerCase();
    $('.records').innerHTML=hits.length?hits.map(x=>papers?paperCard(x):problemCard(x)).join(''):'<div class="empty"><h2>No matches</h2><p>Change your search or clear the filters.</p></div>';
  }
  search.oninput=draw;filters.forEach(f=>f.onchange=draw);
  $('[data-clear]').onclick=()=>{search.value='';filters.forEach(f=>f.value='');draw();search.focus()};
  draw();
}
function contributePage(kind,key){
  const kinds={diagrams:'Circuit diagrams',paper:'New paper',correction:'Correction',problem:'Open problem',update:'Research update',proof:'Proof or derivation'};
  const paper=['correction','diagrams'].includes(kind)&&paperKey(key)?PAPERS[key]:null;
  const issue=kind==='update'&&problems.find(p=>p[0]===key);
  const context=paper?paper.title:issue?issue[3]:'';
  const url=paper?articleURL(paper):issue?'https://qc-outreach.github.io/rewrite-zoo/#open/'+issue[0]:'';
  el.innerHTML=`<article class="sub research single-record"><div class="overline">Community</div><h1>Contribute to the Zoo</h1>
    <p class="lede">A single theorem, correction or proof is enough. Cite the source and specify which circuits the claim covers.</p>
    <form class="suggest" action="${REPO}/issues/new" method="get" target="_blank" rel="noopener noreferrer">
      <label class="choice">Contribution<select id="kind">${Object.entries(kinds).map(([id,label])=>'<option value="'+id+'" '+(kind===id?'selected':'')+'>'+label+'</option>').join('')}</select></label>
      <label class="choice">Subject<input id="subject" required maxlength="160" placeholder="Circuit family or paper title" value="${esc(context)}"></label>
      <label class="choice">Reference<input id="citation" maxlength="280" placeholder="arXiv, DOI, theorem number or rule link" value="${esc(url)}"></label>
      <label class="choice">Proposed change<textarea id="change" required maxlength="1100" rows="5" placeholder="State the result and its scope. Include the gates, width, scalar convention and allowed ancillas where relevant."></textarea></label>
      <input type="hidden" name="title"><input type="hidden" name="body">
      <p class="muted">Continue to GitHub to review your draft. You decide whether to post it as a public issue. A GitHub account is needed to submit.</p>
      <div class="refs"><button class="btn primary" type="submit">Review on GitHub ↗</button>${ext(REPO+'/issues','Existing discussions')}${ext(REPO+'#contributing','Code contributions')}</div>
    </form></article>`;
  const form=$('.suggest');
  form.onsubmit=()=>{
    form.elements.namedItem('title').value='['+kinds[$('#kind').value]+'] '+$('#subject').value.trim();
    form.elements.namedItem('body').value=$('#change').value.trim()+'\n\nReference\n'+$('#citation').value.trim()+(context?'\n\nRelated entry\n'+context:'');
  };
}
