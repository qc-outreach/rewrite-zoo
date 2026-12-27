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
const paperCards=new Map();
function paperCard(key){
  if(paperCards.has(key))return paperCards.get(key);
  const p=PAPERS[key];
  const sets=SETS.filter(s=>s.paper===key);
  const links=matrixPages.links(key)+(typeof normalForms==='undefined'?'':normalForms.forPaper(key))+(typeof synthesisData==='undefined'?'':synthesisData.forPaper(key))+paperPresentations(key)+sets.map(s=>'<a href="#set/'+s.id+'">'+esc(s.name)+'</a>').join('')+theoryLinks(key);
  const source=ext(articleURL(p),p.id?'arXiv ↗':'Source ↗');
  const citation=esc(p.authors)+' ('+citationYear(p)+')';
  const card=`<section class="record">
    <h2><a href="#papers/${key}">${esc(p.title)}</a></h2>
    <p class="authors">${citation} ${source}${corrections[key]?' '+refLink('equa',corrections[key],'Correction ↗'):''}</p>
    <details class="record-more"><summary>Results</summary><p>${esc(p.note)}</p><p>${esc(p.scope)}</p><div class="refs">${links}</div></details>
    </section>`;
  paperCards.set(key,card);
  return card;
}
function questionType(item){
  return ({direction:'Research direction',conjecture:'Conjecture'})[item.type]||'Open question';
}
function problemSource([key,page,where,url]){
  const p=PAPERS[key];
  return ext(url||pageURL(key,page),esc(p.short+' ('+citationYear(p)+') · '+where+' ↗'));
}
function adjacentProblems(items,key){
  const groups=[];
  let previous;
  for(const item of items){
    const value=key(item);
    if(value!==previous)groups.push([]);
    groups[groups.length-1].push(item);
    previous=value;
  }
  return groups;
}
function problemPaper(items,query){
  const paper=PAPERS[items[0].sources[0][0]];
  const refs=items.map(({sources})=>{
    const [key,page,where,url]=sources[0];
    return {href:url||pageURL(key,page),parts:where.split(' · ')};
  });
  // Share whole locator components only. Figure 8 and Figure 8(e) are distinct.
  const sameTarget=refs.every(ref=>ref.href===refs[0].href);
  const common=refs[0].parts.filter(part=>refs.every(ref=>ref.parts.includes(part)));
  const heading=[paper.short+' ('+citationYear(paper)+')',...common].join(' · ');
  const source=ext(sameTarget?refs[0].href:articleURL(paper),esc(heading)+' ↗');
  const questions=items.map((item,i)=>{
    const {parts,href}=refs[i];
    const unique=parts.filter(part=>!common.includes(part));
    // Distinct PDF pages must remain reachable even if their printed labels match.
    const locator=(unique.length||sameTarget?unique:parts).join(' · ');
    const ref=locator?` <span class="problem-locator">${ext(href,esc(locator)+' ↗')}</span>`:'';
    const mark=item.type==='conjecture'?'<span class="problem-conjecture">Conjecture</span> ':'';
    return `<li>${mark}<a class="problem-title" href="#open/${item.id}${query}">${esc(item.title)}</a>${ref}</li>`;
  });
  return `<div class="problem-paper">
    <p class="problem-source">${source}</p>
    <ul class="problem-list">${questions.join('')}</ul>
  </div>`;
}
function problemDetail(item){
  const {id,kind,width,title,detail,sources,followUp}=item;
  const m=width&&LANDSCAPE.find(x=>x.id===id);
  const related=m?`<a href="#map/${id}/${width}">Width map</a>${m.set?'<a href="#set/'+id+'">Equations</a>':'<a href="#papers/'+m.paper+'">Presentation</a>'}`:
    width?`<a href="#fragment/${id}">Circuit family</a>`:'';
  return `<section class="record problem">
    <div class="overline">${esc(questionType(item))} · ${esc(kind)}</div>
    <h1>${esc(title)}</h1><p>${esc(detail)}</p>
    <div class="question-sources">${sources.map(source=>`<p>${problemSource(source)} <a href="#papers/${source[0]}">Paper entry</a></p>`).join('')}
      ${followUp?`<p>${ext(followUp[1],esc(followUp[0])+' ↗')}</p>`:''}</div>
    <div class="refs record-actions">${related}<a href="#contribute/update/${id}">Report progress</a></div>
  </section>`;
}
const citesPaper=(item,key)=>item.sources.some(([source])=>source===key);
function problemKeywords(item){
  const words=[item.title,item.detail,item.kind,questionType(item)];
  if(item.followUp)words.push(item.followUp[0]);
  if(item.width)words.push(item.width+' wires',item.width+' qubits',item.width+(item.id==='fullreal'?'':'+'));
  for(const [key,,where] of item.sources){
    const p=PAPERS[key];
    words.push(p.authors,p.title,p.short,citationYear(p),p.id,where);
  }
  return words;
}
function questionList(hits,query){
  const suffix=query.size?'?'+esc(query.toString()):'';
  function topics(list,tag){
    return adjacentProblems(list,item=>item.kind).map(topic=>{
      const papers=adjacentProblems(topic,item=>item.sources[0][0]);
      return `<section class="problem-topic">
        <${tag} class="topic-heading">${esc(topic[0].kind)}</${tag}>
        ${papers.map(paper=>problemPaper(paper,suffix)).join('')}
      </section>`;
    }).join('');
  }
  const questions=hits.filter(x=>x.type!=='direction');
  const directions=hits.filter(x=>x.type==='direction');
  return topics(questions,'h2')+(directions.length?`<h2 class="direction-heading">Research directions</h2>${topics(directions,'h3')}`:'');
}

// Build the index only after all of the site catalogues have loaded. A paper
// can contribute to several sections, but appears only once in the results.
function paperTopicIndex(){
  const papers=Object.keys(PAPERS);
  const sources=rows=>new Set(rows.map(s=>s.paper));
  const matrices=sources(matrixLibrary.all);
  const rules=sources(circuitRuleEntries);
  const complete=sources(catalogueEntries.filter(s=>!s.role&&s.kind!=='topic'));
  const minimal=sources(catalogueEntries.filter(s=>s.minimal||independentSets.has(s.id)||lowerBounds[s.id]));
  for(const key of matrices){rules.add(key);complete.add(key)}
  // Include negative and conditional results. Sound examples alone do not qualify.
  const related=new Set(['measuredterms','mixedtransfer','cvclassical','cvpaths','cvzwlifting','rigv']);
  for(const t of theories){
    if(t.status==='complete'||t.status==='obstruction'||related.has(t.id))complete.add(t.paper);
    if(independentSets.has(t.id))minimal.add(t.paper);
  }
  // Axiom counts, independence checks, and redundancy results outside the width table.
  // These are subjects of the paper, not claims that a whole presentation is minimal.
  for(const key of ['makary','dyadic','equa','thesis','universal','generalized','rig','eqcd'])minimal.add(key);
  const normal=new Set();
  for(const f of normalData.forms)for(const r of f.refs.concat(f.related||[]))normal.add(r.key);
  const topics=new Map([['Rewrite rules',rules],['Normal forms',normal]]);
  if(typeof synthesisData!=='undefined')topics.set('Synthesis',new Set(papers.filter(k=>synthesisData.forPaper(k))));
  topics.set('Completeness',complete);
  topics.set('Minimality',minimal);
  topics.set('Formal verification',new Set(papers.filter(paperPages.hasEvidence)));
  topics.set('Open problems',new Set(problems.flatMap(p=>p.sources.map(([key])=>key))));
  return topics;
}

// Keep old bookmarks and the About page's Corrections link usable. Show any
// legacy restriction beside the count so it is visible and can be cleared.
function paperScopes(params,topics){
  const scopes=[];
  const old=params.get('topic'),evidence=params.get('evidence');
  if(old&&!topics.has(old)&&Object.values(PAPERS).some(p=>p.topic===old)){
    scopes.push({name:'topic',label:old,match:k=>PAPERS[k].topic===old});
  }
  const prior=new Map([
    ['Formal evidence',paperPages.hasEvidence],['Corrections',paperPages.hasCorrections],
    ['Illustrated sets',k=>catalogueEntries.some(s=>s.paper===k&&s.rows.length)],
    ['Theory entries',k=>theories.some(t=>t.paper===k)],['Other references',k=>!catalogueSources.has(k)]
  ]);
  if(evidence==='Formal evidence'&&!old){
    params.set('topic','Formal verification');
  }else if(prior.has(evidence))scopes.push({name:'evidence',label:evidence,match:prior.get(evidence)});
  return scopes;
}

function libraryPage(page,id) {
  const papers=page==='papers', heading=papers?'Papers':'Open problems';
  const record=!papers&&problems.find(p=>p.id===id);
  const review='<p class="muted footnote">Literature last reviewed on 26 December 2026. Know of a solution or recent progress? <a href="#contribute/update">Let us know.</a></p>';
  if(record){
    const back=hashParams().toString();
    el.innerHTML=`<article class="sub research single-record publication"><div class="crumb"><a href="#open${back?'?'+esc(back):''}">← ${back?'Search results':'All open problems'}</a></div>
      ${problemDetail(record)}</article>`;
    return;
  }
  const params=hashParams();
  const items=papers?Object.keys(PAPERS).sort((a,b)=>PAPERS[b].year-PAPERS[a].year):problems;
  const topics=papers?paperTopicIndex():null;
  const scopes=papers?paperScopes(params,topics):[];
  const options=papers?[...topics.keys()]:[...new Set(items.map(x=>x.kind))];
  const selected=new Set(params.getAll('topic'));
  const showFilters=papers||options.length>1;
  const paper=!papers&&paperKey(params.get('paper'));
  const active=papers?options.some(t=>selected.has(t)):params.get('topic')||params.get('type');
  const fields=papers?options.map(t=>
    '<label><input type="checkbox" name="topic" value="'+esc(t)+'"'+(selected.has(t)?' checked':'')+'>'+esc(t)+'</label>'
  ).join(''):selectField('topic','Topic',options,params.get('topic'))+
    selectField('type','Type',['Open question','Conjecture','Research direction'],params.get('type'));
  const sourceFilter=paper?`<p class="authors">From <a href="#papers/${paper}">${esc(PAPERS[paper].title)}</a></p>`:'';
  el.innerHTML=`<article class="sub research bibliography">
    <div class="research-title"><h1>${heading}</h1><a href="#contribute/${papers?'paper':'problem'}">Suggest ${papers?'a paper':'a question'}</a></div>${sourceFilter}
    <div class="collection">
      <div class="search">${icon('search')}<input type="search" aria-label="Search ${heading.toLowerCase()}" placeholder="${papers?'Title, author, gate or theorem…':'Gate, author, width or keyword…'}" value="${esc(params.get('q')||'')}"></div>
      ${showFilters?`<details class="filter-options"${active?' open':''}><summary>${papers?'Topic':'Filters'}</summary>
        ${papers?'<div class="muted" id="paper-topic-hint">Match all selected topics</div>':''}
        <div class="research-filters${papers?' paper-topics':''}"${papers?' role="group" aria-labelledby="paper-topic-hint"':''}>${fields}</div>
      </details>`:''}<button class="textbtn" data-clear>Clear</button>
    </div><div class="index-count" aria-live="polite"></div><div class="records"></div>${papers?'':review}</article>`;
  const search=el.querySelector('input'),filters=[...el.querySelectorAll(papers?'input[name="topic"]':'select')];
  function draw(){
    const query=new URLSearchParams();
    if(paper)query.set('paper',paper);
    if(search.value)query.set('q',search.value);
    for(const s of scopes)query.append(s.name,s.label);
    const chosen=filters.filter(f=>papers?f.checked:f.value);
    for(const f of chosen)query.append(f.name,f.value);
    saveHash(page,query);
    const words=norm(search.value.trim()).split(/\s+/);
    const hits=items.filter(x=>{
      if(papers){
        if(!scopes.every(s=>s.match(x)))return false;
        if(!chosen.every(f=>topics.get(f.value).has(x)))return false;
      }else{
        if(paper&&!citesPaper(x,paper))return false;
        if(filters[0]?.value&&filters[0].value!==x.kind)return false;
        if(filters[1]?.value&&filters[1].value!==questionType(x))return false;
      }
      if(!words[0])return true;
      const synthesis=papers&&typeof synthesisData!=='undefined'?synthesisData.keywords(x):'';
      const hay=papers?[...Object.values(PAPERS[x]),synthesis,citationYear(PAPERS[x]),matrixPages.keywords(x),formal[x]||'',...catalogueEntries.filter(s=>s.paper===x).map(s=>s.name+' '+s.gates)]:problemKeywords(x);
      const haystack=norm(hay.join(' '));
      return words.every(w=>haystack.includes(w));
    });
    const searching=!!search.value||chosen.length>0||!!paper||scopes.length>0;
    $('[data-clear]').hidden=!searching;
    const label=papers?'Topic':'Filters';
    if(showFilters)$('.filter-options summary').textContent=label+(chosen.length?' ('+chosen.length+')':'');
    const context=scopes.map(s=>s.label+' · ').join('');
    const total=items.length+' '+heading.toLowerCase();
    const counts=papers?null:['Open question','Conjecture','Research direction'].map(label=>{
      const n=hits.filter(x=>questionType(x)===label).length;
      return n?n+' '+label.toLowerCase()+(n===1?'':'s'):'';
    }).filter(Boolean).join(' · ');
    $('.index-count').textContent=papers?context+(searching?hits.length+' of '+total:total):counts;
    $('.records').innerHTML=hits.length?(papers?hits.map(paperCard).join(''):questionList(hits,query)):'<div class="empty"><h2>No matches</h2><p>Change your search or clear the filters.</p></div>';
  }
  search.oninput=draw;filters.forEach(f=>f.onchange=draw);
  $('[data-clear]').onclick=()=>{
    if(paper){location.hash='#open';return}
    search.value='';scopes.length=0;
    for(const f of filters){if(papers)f.checked=false;else f.value=''}
    draw();search.focus();
  };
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
  const issue=kind==='update'&&problems.find(p=>p.id===key);
  const context=paper?paper.title:issue?issue.title:'';
  const url=paper?articleURL(paper):issue?'https://qc-outreach.github.io/rewrite-zoo/#open/'+issue.id:'';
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
