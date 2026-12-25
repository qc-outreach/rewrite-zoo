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
  ['ct','Completeness',3,'Which equations suffice for Clifford+T on three or more qubits?','Blake’s list covers one and two qubits. Use H, T, CX and the scalar ω₈ = exp(iπ/4), without ancillas.'],
  ['cs','Completeness',4,'Which equations suffice for Clifford+CS+ω₈ beyond three qubits?','The known presentation uses H, S, CS and the scalar ω₈ = exp(iπ/4).'],
  ['bscs','Completeness',4,'Which equations suffice for Clifford+CS with scalar i on four qubits?','Use the scaled Hadamard K, S and adjacent CS gates. The scalar is i, so the result for the ω₈ extension does not transfer directly.'],
  ['tofhad','Completeness',4,'Can Toffoli–Hadamard completeness extend beyond three qubits?','Use X, CX, CCX and H. EquaCert §5.1 repairs a matrix relation in the three-qubit proof.'],
  ['rev','Completeness',5,'Do the seven reversible equations suffice on five or more bits?','Derivations may use only X, CX and CCX on the original bits, without ancillas.'],
  ['independence','Independence',4,'Is each of the seven reversible equations necessary?','For each rule R1–R7, can the other six derive it? A separating interpretation can establish independence. A bounded search alone cannot.']
];
function paperCard(key,full=false){
  const p=PAPERS[key];
  const sets=SETS.filter(s=>s.paper===key),mapped=LANDSCAPE.filter(m=>m.paper===key);
  const links=(typeof normalForms==='undefined'?'':normalForms.forPaper(key))+paperPresentations(key)+sets.map(s=>'<a href="#set/'+s.id+'">'+esc(s.name)+'</a>').join('')+theoryLinks(key);
  const source=ext(articleURL(p),p.id?'arXiv'+(full?' '+esc(p.id):'')+' ↗':'Source ↗');
  const citation=esc(p.authors)+(full&&p.venue&&p.venue.includes(String(p.year))?'':' ('+p.year+')')+(full&&p.venue?' · '+esc(p.venue):'');
  if(!full)return `<section class="record">
    <h2><a href="#papers/${key}">${esc(p.title)}</a></h2>
    <p class="authors">${citation} ${source}${corrections[key]?' '+refLink('equa',corrections[key],'Correction ↗'):''}</p>
    <details class="record-more"><summary>Results</summary><p>${esc(p.note)}</p><p>${esc(p.scope)}</p><div class="refs">${links}</div></details>
    </section>`;
  const resultCount=sets.length+catalogueEntries.filter(s=>s.paper===key&&s.kind==='edition').length+theories.filter(t=>t.paper===key).length;
  const resultLinks=links?'<div class="refs">'+links+'</div>':'';
  const coverage=mapped.map(m=>'<a href="#map/'+m.id+'/'+Math.min(3,m.complete)+'">'+esc(m.name)+' · map</a>').join('');
  const compare=key==='dyadic'||key==='makary'?'<a href="#compare/'+(key==='dyadic'?'cnot':'qubit')+'">Compare minima</a>':'';
  return `<section class="record">
    <h1>${esc(p.title)}</h1>
    <p class="authors">${citation} ${source}</p>
    <p>${esc(p.note)}</p><p>${esc(p.scope)}</p>
    ${resultCount>3?'<details class="record-more"><summary>Rule sets and results ('+resultCount+')</summary>'+resultLinks+'</details>':resultLinks}
    ${formal[key]?'<details class="record-more"><summary>'+(corrections[key]?'Corrections and proof details':'Proof details')+'</summary>'+formalDetails(key)+'</details>':''}
    ${coverage||compare?'<details class="record-more"><summary>Compare results</summary><div class="refs">'+coverage+compare+'</div></details>':''}
    <div class="refs record-actions"><a href="#contribute/correction/${key}">Suggest a correction</a><button class="btn" id="copyRecord">${icon('link')} Copy link</button></div>
    </section>`;
}
function problemCard(item,full=false) {
  const [id,kind,width,title,detail]=item;
  const row=id==='independence'?'rev':id, m=LANDSCAPE.find(x=>x.id===row);
  const path='#map/'+row+'/'+width+(id==='independence'?'?claim=minimal':'');
  if(!full)return `<section class="record"><h2><a href="#open/${id}">${title}</a></h2><p>${detail}</p></section>`;
  return `<section class="record"><div class="overline">${kind} · ${width}${id==='independence'?'':'+'} wires</div>
    <h1>${title}</h1><p>${detail}</p>
    <div class="refs">${refLink('equa',row==='rev'?13:12,row==='rev'?'Bian et al. · §6':'Bian et al. · Figure 6')}
    <a href="${path}">Width map</a>${m.set?'<a href="#set/'+row+'">Equations</a>':'<a href="#papers/'+m.paper+'">Source paper</a>'}</div>
    <div class="refs record-actions"><a href="#contribute/update/${id}">Report progress</a><button class="btn" id="copyRecord">Copy link</button></div>
    </section>`;
}
function libraryPage(page,id) {
  const papers=page==='papers', heading=papers?'Papers':'Open problems';
  const record=papers?paperKey(id):problems.find(p=>p[0]===id);
  const flag=`<p class="muted">Open in the cited sources as of ${ZOO_REVIEW}.</p>`;
  if(record){
    el.innerHTML=`<article class="sub research single-record publication"><div class="crumb"><a href="#${page}">← All ${heading.toLowerCase()}</a></div>
      ${papers?paperCard(id,true):problemCard(record,true)+flag}</article>`;
    $('#copyRecord').onclick=copyLink;
    return;
  }
  const params=hashParams();
  const items=papers?Object.keys(PAPERS).sort((a,b)=>PAPERS[b].year-PAPERS[a].year):problems;
  const topic=x=>papers?PAPERS[x].topic:x[1];
  const options=[...new Set(items.map(topic))];
  const active=params.get('topic')||params.get('evidence');
  el.innerHTML=`<article class="sub research bibliography">
    <div class="research-title"><h1>${heading}</h1><a href="#contribute/${papers?'paper':'problem'}">Suggest ${papers?'a paper':'a question'}</a></div>${papers?'':flag}
    <div class="collection">
      <div class="search">${icon('search')}<input type="search" aria-label="Search ${heading.toLowerCase()}" placeholder="${papers?'Title, author, gate or theorem…':'Gate, width or keyword…'}" value="${esc(params.get('q')||'')}"></div>
      <details class="filter-options"${active?' open':''}><summary>Filters</summary>
        <div class="research-filters">
        ${selectField('topic',papers?'Topic':'Question',options,params.get('topic'))}
        ${papers?selectField('evidence','Evidence',['Formal evidence','Corrections','Illustrated sets','Theory entries','Other references'],params.get('evidence')):''}
        </div>
      </details><button class="textbtn" data-clear>Clear</button>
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
      const hay=papers?[...Object.values(PAPERS[x]),formal[x]||'',...catalogueEntries.filter(s=>s.paper===x).map(s=>s.name+' '+s.gates)]:[...x,x[2]+' wires',x[2]+'+',PAPERS.equa.short];
      const haystack=norm(hay.join(' '));
      return words.every(w=>haystack.includes(w));
    });
    const activeFilters=filters.filter(f=>f.value).length;
    const searching=!!search.value||activeFilters>0;
    $('[data-clear]').hidden=!searching;
    $('.filter-options summary').textContent=activeFilters?'Filters ('+activeFilters+')':'Filters';
    $('.index-count').textContent=searching?hits.length+' of '+items.length+' '+heading.toLowerCase():'';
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
  el.innerHTML=`<article class="sub research single-record"><h1>Contribute to the Zoo</h1>
    <form class="suggest" action="${REPO}/issues/new" method="get" target="_blank" rel="noopener noreferrer">
      <label class="choice">Contribution<select id="kind">${Object.entries(kinds).map(([id,label])=>'<option value="'+id+'" '+(kind===id?'selected':'')+'>'+label+'</option>').join('')}</select></label>
      <label class="choice">Subject<input id="subject" required maxlength="160" placeholder="Circuit family or paper title" value="${esc(context)}"></label>
      <label class="choice">Reference<input id="citation" maxlength="280" placeholder="arXiv, DOI, theorem number or rule link" value="${esc(url)}"></label>
      <label class="choice">Proposed change<textarea id="change" required maxlength="1100" rows="5" placeholder="State the result and its scope. Include the gates, width, scalar convention and allowed ancillas where relevant."></textarea></label>
      <input type="hidden" name="title"><input type="hidden" name="body">
      <p class="muted">Review your draft on GitHub. Posting a public issue requires a GitHub account.</p>
      <div class="refs"><button class="btn primary" type="submit">Review on GitHub ↗</button>${ext(REPO+'/issues','Existing discussions')}${ext(REPO+'#contributing','Code contributions')}</div>
    </form></article>`;
  const form=$('.suggest');
  form.onsubmit=()=>{
    form.elements.namedItem('title').value='['+kinds[$('#kind').value]+'] '+$('#subject').value.trim();
    form.elements.namedItem('body').value=$('#change').value.trim()+'\n\nReference\n'+$('#citation').value.trim()+(context?'\n\nRelated entry\n'+context:'');
  };
}
