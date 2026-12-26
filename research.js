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
const paperCards=new Map();
function paperCard(key){
  if(paperCards.has(key))return paperCards.get(key);
  const p=PAPERS[key];
  const sets=SETS.filter(s=>s.paper===key);
  const links=matrixPages.links(key)+(typeof normalForms==='undefined'?'':normalForms.forPaper(key))+paperPresentations(key)+sets.map(s=>'<a href="#set/'+s.id+'">'+esc(s.name)+'</a>').join('')+theoryLinks(key);
  const source=ext(articleURL(p),p.id?'arXiv ↗':'Source ↗');
  const citation=esc(p.authors)+' ('+p.year+')';
  const card=`<section class="record">
    <h2><a href="#papers/${key}">${esc(p.title)}</a></h2>
    <p class="authors">${citation} ${source}${corrections[key]?' '+refLink('equa',corrections[key],'Correction ↗'):''}</p>
    <details class="record-more"><summary>Results</summary><p>${esc(p.note)}</p><p>${esc(p.scope)}</p><div class="refs">${links}</div></details>
    </section>`;
  paperCards.set(key,card);
  return card;
}
function problemCard(item,full=false) {
  const [id,kind,width,title,detail]=item;
  const row=id==='independence'?'rev':id, m=LANDSCAPE.find(x=>x.id===row);
  const path='#map/'+row+'/'+width+(id==='independence'?'?claim=minimal':'');
  if(!full)return `<section class="record"><h2><a href="#open/${id}">${title}</a></h2><p>${detail}</p></section>`;
  return `<section class="record"><div class="overline">${kind} · ${width}${id==='independence'?'':'+'} wires</div>
    <h1>${title}</h1><p>${detail}</p>
    <div class="refs">${refLink('equa',row==='rev'?13:12,PAPERS.equa.short+(row==='rev'?' · §6':' · Figure 6'))}
    <a href="${path}">Width map</a>${m.set?'<a href="#set/'+row+'">Equations</a>':'<a href="#papers/'+m.paper+'">Source paper</a>'}</div>
    <div class="refs record-actions"><a href="#contribute/update/${id}">Report progress</a></div>
    </section>`;
}
function libraryPage(page,id) {
  const papers=page==='papers', heading=papers?'Papers':'Open problems';
  const record=!papers&&problems.find(p=>p[0]===id);
  const flag=`<p class="muted">Open in the cited sources as of ${ZOO_REVIEW}.</p>`;
  if(record){
    el.innerHTML=`<article class="sub research single-record publication"><div class="crumb"><a href="#${page}">← All ${heading.toLowerCase()}</a></div>
      ${problemCard(record,true)+flag}</article>`;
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
      if(evidence==='Theory entries'&&!theories.some(t=>t.paper===x))return false;
      if(evidence==='Formal evidence'&&!paperPages.hasEvidence(x))return false;
      if(evidence==='Corrections'&&!paperPages.hasCorrections(x))return false;
      if(evidence==='Illustrated sets'&&!catalogueEntries.some(s=>s.paper===x&&s.rows.length))return false;
      if(!words[0])return true;
      const hay=papers?[...Object.values(PAPERS[x]),matrixPages.keywords(x),formal[x]||'',...catalogueEntries.filter(s=>s.paper===x).map(s=>s.name+' '+s.gates)]:[...x,x[2]+' wires',x[2]+'+',PAPERS.equa.short];
      const haystack=norm(hay.join(' '));
      return words.every(w=>haystack.includes(w));
    });
    const activeFilters=filters.filter(f=>f.value).length;
    const searching=!!search.value||activeFilters>0;
    $('[data-clear]').hidden=!searching;
    $('.filter-options summary').textContent=activeFilters?'Filters ('+activeFilters+')':'Filters';
    const total=items.length+' '+heading.toLowerCase();
    $('.index-count').textContent=searching?hits.length+' of '+total:(papers?total:'');
    $('.records').innerHTML=hits.length?hits.map(x=>papers?paperCard(x):problemCard(x)).join(''):'<div class="empty"><h2>No matches</h2><p>Change your search or clear the filters.</p></div>';
  }
  search.oninput=draw;filters.forEach(f=>f.onchange=draw);
  $('[data-clear]').onclick=()=>{search.value='';filters.forEach(f=>f.value='');draw();search.focus()};
  draw();
}
function contributePage(kind,key){
  const kinds={diagrams:'Circuit diagrams',paper:'New paper',correction:'Correction',problem:'Open problem',update:'Research update',proof:'Proof or derivation'};
  const hints={
    diagrams:'Which rule does the diagram illustrate? Include the figure or equation number if available.',
    paper:'Which result should we include, and which circuit families does it cover?',
    correction:'What should change? Please include the corrected statement and a source if available.',
    problem:'What is the question? Where is it stated as open?',
    update:'What progress has been made, and what remains open?',
    proof:'Which result does the proof establish? Mention any assumptions about gates, width, phases or ancillas.'
  };
  const paper=['correction','diagrams'].includes(kind)&&paperKey(key)?PAPERS[key]:null;
  const issue=kind==='update'&&problems.find(p=>p[0]===key);
  const context=paper?paper.title:issue?issue[3]:'';
  const url=paper?articleURL(paper):issue?'https://qc-outreach.github.io/rewrite-zoo/#open/'+issue[0]:'';
  el.innerHTML=`<article class="sub research single-record"><h1>Contribute to the Zoo</h1>
    <p class="lede">You can suggest a paper, correct an entry, or share a circuit diagram or proof. You can also propose an open problem or report progress on one.</p>
    <form class="suggest" action="${REPO}/issues/new" method="get" target="_blank" rel="noopener noreferrer">
      <div class="suggest-fields">
        <label class="choice">Contribution type<select id="kind" required><option value="">Choose a type…</option>${Object.entries(kinds).map(([id,label])=>'<option value="'+id+'" '+(kind===id?'selected':'')+'>'+label+'</option>').join('')}</select></label>
        <label class="choice">Subject<input id="subject" required maxlength="160" placeholder="Circuit family or paper title" value="${esc(context)}"></label>
      </div>
      <label class="choice">Reference (optional)<input id="citation" maxlength="280" placeholder="arXiv, DOI, theorem number or rule link" value="${esc(url)}"></label>
      <label class="choice">Proposed change<textarea id="change" required maxlength="1100" rows="4"></textarea></label>
      <div class="suggest-attachments">
        <div class="suggest-heading">
          <strong><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20 11 11 20a6 6 0 0 1-8.5-8.5L12 2a4 4 0 0 1 5.7 5.7L8.3 17.1a2 2 0 0 1-2.8-2.8l8.4-8.4"/></svg>Figures and notes</strong>
          <button type="button" class="textbtn" id="add-file-link">+ Add a link</button>
        </div>
        <input hidden type="file" id="local-files" multiple accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.txt,.md,.tex">
        <button type="button" class="file-drop" id="file-drop" aria-describedby="file-help">
          <span>Drop files here or <u>choose files</u></span>
          <small>PDF, PNG, JPEG, GIF, WebP, TXT, MD or TeX · 5 files · 5 MB each · 10 MB total</small>
        </button>
        <div id="attached-files" aria-live="polite"></div>
        <div id="file-links"></div>
        <p class="muted" id="file-help">${zooContributions.help}</p>
        <p id="file-notice" role="status"></p>
      </div>
      <input type="hidden" name="title"><input type="hidden" name="body">
      <div id="manual-draft" hidden>
        <label class="choice"><span id="copy-instructions"></span><textarea readonly rows="4"></textarea></label>
        ${ext(REPO+'/issues/new','Open GitHub draft')}
      </div>
      <div class="refs suggest-actions">
        <button class="btn primary" type="button" id="upload-files" aria-describedby="file-help" hidden>Upload files for GitHub</button>
        <button id="github-draft" class="btn primary" type="submit" aria-describedby="file-help issue-help">Review on GitHub</button>
        <button id="email-draft" class="btn" type="button" aria-describedby="file-help issue-help">Draft email</button>
      </div>
      <p class="muted" id="issue-help">GitHub issues are public and require an account. Prefer email? Contact <a href="mailto:${zooContributions.email}">${zooContributions.email}</a> directly.</p>
      <div class="suggest-more">${ext(REPO+'/issues','Existing discussions')}${ext(REPO+'#contributing','Code contributions')}</div>
    </form></article>`;
  const form=$('.suggest');
  const type=$('#kind'), change=$('#change'), links=$('#file-links'), add=$('#add-file-link'), manual=$('#manual-draft');
  const showHint=()=>{change.placeholder=hints[type.value]||'Describe what you’d like to add or change.'};
  type.onchange=showHint;
  showHint();
  const resetDraft=()=>{manual.hidden=true};
  form.oninput=resetDraft;
  const attachments=zooContributions.attach(form,resetDraft);
  add.onclick=()=>{
    manual.hidden=true;
    const row=document.createElement('div');
    row.className='choice suggest-link';
    row.innerHTML=`<input type="url" aria-label="Public file link" placeholder="Public link (https://…)" autocomplete="off">
      <button type="button" class="textbtn" aria-label="Remove file link">Remove</button>`;
    const input=row.querySelector('input');
    input.oninput=()=>input.setCustomValidity('');
    row.querySelector('button').onclick=()=>{row.remove();manual.hidden=true;add.focus()};
    links.append(row);
    input.focus();
  };
  const emailButton=$('#email-draft');
  emailButton.onclick=()=>{if(form.reportValidity())makeDraft(true)};
  form.onsubmit=event=>{if(!makeDraft(false))event.preventDefault()};
  function makeDraft(asEmail){
    if(attachments.busy)return;
    const files=new Set();
    for(const input of links.querySelectorAll('input')){
      if(!input.value.trim())continue;
      let file;
      try{file=new URL(input.value)}catch{}
      if(!file||!['https:','http:'].includes(file.protocol)||file.username||file.password){
        input.setCustomValidity('Enter a public http or https link without a username or password.');
        input.reportValidity();
        return;
      }
      files.add(file.href);
    }
    const title='['+kinds[type.value]+'] '+$('#subject').value.trim();
    const reference=$('#citation').value.trim();
    if(!asEmail&&attachments.needsUpload){
      $('#file-notice').textContent='Upload your files first, or choose the email draft.';
      return;
    }
    if(!asEmail)for(const link of attachments.urls)files.add(link);
    const lines=[...files].map(url=>asEmail?url:'- <'+url+'>');
    const body=[change.value.trim(),reference&&'Reference\n'+reference,context&&'Related entry\n'+context,
      lines.length&&'Figures and notes\n'+lines.join('\n')].filter(Boolean).join('\n\n');
    function showText(message,link,label,select){
      manual.hidden=false;
      $('#copy-instructions').textContent=message;
      const action=manual.querySelector('a');
      action.href=link;
      action.textContent=label;
      const copy=manual.querySelector('textarea');
      copy.value=body;
      if(select){copy.focus();copy.select()}
    }
    if(asEmail){
      if(attachments.count){
        attachments.saveMail(title,body);
        return;
      }
      const email=zooContributions.mailURL(title,body);
      const long=email.length>1900;
      showText(long?'Copy this text into your email draft.':'If your email app didn’t open, copy this text into your email.',
        long?zooContributions.mailURL(title,''):email,'Email '+zooContributions.email,long);
      if(!long)window.location.href=email;
      return;
    }
    if(form.action.length+new URLSearchParams({title,body:body.replace(/\n/g,'\r\n')}).toString().length>6000){
      showText('This draft is too long for a link. Copy the text below and paste it into the GitHub issue.',
        form.action+'?'+new URLSearchParams({title}),'Open GitHub draft',true);
      return;
    }
    form.elements.namedItem('title').value=title;
    form.elements.namedItem('body').value=body;
    return true;
  }
}
