'use strict';
// A short introduction backed by the same data and hash routes as the catalogue.
// Data are resolved lazily so old deep links need no additional rendering.
const zooGuide=(()=>{
  const topics={
    cliff:'Clifford circuits',perm:'Reversible and phase circuits',
    other:'Clifford extensions and other qubit circuits',angles:'Continuous angles, channels and ZX',
    control:'Controlled circuits',cv:'Continuous variables and optics'
  };
  const presets=['rev','qubit','ct','prime'];
  const size=6;
  let data,menuDialog,searchRows;
  const link=(href,name,cls='zg-text')=>'<a class="'+cls+'" href="'+esc(href)+'">'+esc(name)+'</a>';
  const fold=(title,body)=>'<details name="zg-reading"><summary>'+esc(title)+'</summary>'+body+'</details>';
  const paragraph=x=>x?'<p>'+esc(x)+'</p>':'';
  const line=(href,name,sub='')=>'<a class="zg-result-row" href="'+esc(href)+'"><span><b>'+esc(name)+'</b>'+
    (sub?'<small>'+esc(sub)+'</small>':'')+'</span></a>';
  const trail=([href,name])=>'<div class="zg-trail" role="navigation" aria-label="Location">'+link(href,'← '+name,'')+'</div>';
  const page=(body,cl='')=>'<div class="zg-page '+cl+'">'+body+'</div>';

  function picture(step=0){
    // Separate the two final flips on the left to show the last rewrite.
    const left=['CX01 X0 CX01','CX01 X0 CX01 X0 X0','X1 | X0'][step];
    const desc=['CNOT, X on the top wire, CNOT','CNOT, X on the top wire, CNOT, two X gates on the top wire','X on the bottom wire, X on the top wire'][step]+' equals X on both wires';
    return equation('rev',['',desc,2,left,'X0 X1'],'exercise',step===1?3:Infinity);
  }

  // Preserve the filter and position in result links, including after a reload.
  function suffix(state){
    const params=new URLSearchParams();
    if(state.topic)params.set('topic',state.topic);
    else if(state.term)params.set('q',state.term);
    if(state.offset)params.set('page',String(1+state.offset/size));
    return params.toString()?'?'+params:'';
  }
  const normalise=s=>String(s).toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  function initialise(){
    if(data)return;
    data=createGuideData();
    searchRows=Object.values(data).map(d=>({
      d,title:normalise(d.title),index:normalise(d.tokens+' '+topics[d.topic])
    }));
  }
  function item(id,state,small=false){
    const d=data[id];
    return line('#explore/'+id+suffix(state),d.title,small?d.src[0]:'');
  }
  function list(state){
    const q=normalise(state.term),words=q.split(' ');
    if(!q&&!state.topic)return presets.map(id=>item(id,state)).join('')+
      '<div class="zg-more">'+link('#explore/topics','All topics')+link('#families','Family graph')+'</div>';
    // Treat gate names such as T as tokens. A plus joins a named fragment
    // such as Clifford+T, even if the visitor types spaces around the sign.
    const fragment=words.length>1&&/[+⁺]/.test(state.term);
    function matches(r){
      if(state.topic)return r.d.topic===state.topic;
      const containsWord=w=>(' '+r.index+' ').includes(' '+w+' ');
      return fragment?containsWord(q):words.every(w=>w.length===1?containsWord(w):r.index.includes(w));
    }
    const found=searchRows.filter(matches);
    const score=r=>8*(r.title===q)+4*r.title.startsWith(q)+2*r.title.includes(q)+Number(!!r.d.rules);
    found.sort((a,b)=>score(b)-score(a)||a.title.localeCompare(b.title));
    if(!found.length)return '<p>No matching entries. Try “Clifford” or “Toffoli”.</p>'+link('#explore/topics','Browse all topics');
    const start=state.offset<found.length?state.offset:0;
    const jump=(n,label)=>link('#explore'+suffix({...state,offset:n}),label);
    return found.slice(start,start+size).map(r=>item(r.d.id,state,true)).join('')+
      '<div class="zg-more">'+(start?jump(start-size,'Previous results'):'')+
      (start+size<found.length?jump(start+size,'More results'):'')+
      (state.topic?link('#explore/topics','All topics'):'')+'</div>';
  }
  function catalogue(state){
    const heading=topics[state.topic]||'Find a circuit family';
    const crumb=state.topic?trail(['#explore/topics','All topics']):'';
    const search=`<label class="zg-search">${icon('search')}
      <input id="zg-query" type="search" aria-label="Search by circuit, gate or author"
        placeholder="Circuit, gate or author" value="${esc(state.term)}"></label>`;
    return page(crumb+'<h1>'+esc(heading)+'</h1>'+(state.topic?'<br>':search)+
      '<div id="zg-hits" aria-live="polite">'+list(state)+'</div>');
  }

  // Draw only the selected equation, with its canonical link and any qualifiers.
  function gallery(d,i){
    const s=d.presentation,row=s.rows[i];
    const svg=equation(s.kind==='legacy'?s.id:s.name,row);
    const picker=d.rules>4?
      '<select id="zg-picker" class="zg-picker" aria-label="Select a diagram">'+s.rows.map(([label,desc],k)=>
        '<option value="'+k+'" '+(k===i?'selected':'')+'>'+esc(label+' · '+desc)+'</option>').join('')+'</select>':
      paragraph(row[0]+' · '+row[1]);
    return picker+'<div class="zg-diagram" tabindex="0">'+svg+'</div>'+
      (d.rules===1?'':`<div class="zg-figure">
        <button class="zg-text" data-zg-turn="-1">Previous</button><span>${i+1} of ${d.rules}</span>
        <button class="zg-text" data-zg-turn="1">Next</button></div>`)+
      paragraph(row[5])+'<p>'+link(catalogueLink(s,row),'Rule details')+'</p>';
  }
  function result(d,state){
    const bread=trail(['#explore'+suffix(state),topics[state.topic]||(state.term?'Search results':'Circuit families')]);
    const [authors,paper,source]=d.src;
    const citation='<p class="zg-cite"><a href="'+esc(source)+'" title="'+esc(paper)+'">'+esc(authors)+'</a></p>';
    const title=d.galleryType==='Partially illustrated'?'Selected diagrams ('+d.rules+')':d.rules===1?'Diagram':d.rules+' diagrams';
    const intro=d.galleryIntro!==d.note&&d.galleryIntro!==d.short?paragraph(d.galleryIntro):'';
    const rules=d.rules?fold(title,paragraph(d.galleryName!==d.title?d.galleryName:'')+
      intro+'<div id="zg-gallery" aria-live="polite">'+gallery(d,0)+'</div>'):'';
    const theory=theoryById(d.id);
    const reading=theory&&typeof resultNotes!=='undefined'&&resultNotes[d.id];
    const gates=d.gates||familyNodes.get(d.id)?.gates;
    const language=theory?.model||(gates&&!gates.split(', ').every(g=>d.short.includes(g))?gates:'');
    const equality=theory?.semantics||EC_EVIDENCE.byId[d.id]?.semantics;
    const definitions=reading?reading.slice(1).map(paragraph).join(''):(language?'<p><strong>'+(theory||['cvheurtel','normal','lafont','iwama'].includes(d.id)?'Model':'Gates')+'</strong> '+esc(language)+'</p>':'')+
      (equality?'<p><strong>Equality</strong> '+esc(equality)+'</p>':'');
    const scope=[...new Set([d.note,d.scope].filter(x=>x&&x!==equality&&x!==d.short))].map(paragraph).join('');
    const proof=d.ec?link('#equacert/verify/'+d.id+(d.id==='rev'?'/R2':''),'Formal statement'):'';
    const more=[d.href!==source?link(d.href,'View result'):'',proof,d.group?link(d.group,'All family results'):'',
      d.id==='rev'?link('#try','Try a rewrite'):''].filter(Boolean).join('');
    const context=scope&&!reading?fold('Scope and assumptions',scope):'';
    return page(bread+'<h1>'+esc(d.title)+'</h1>'+citation+'<p class="zg-lead">'+esc(d.short)+'</p>'+
      (definitions?'<div class="zg-terms">'+definitions+'</div>':'')+rules+context+
      (more?'<div class="zg-more">'+more+'</div>':''),'zg-result');
  }
  function exercise(step){
    const texts=[
      'Turn the left circuit into the right one using two rules.',
      'The two new flips on the top wire cancel. Now simplify the first four gates.',
      'The flips act on different wires, so we can draw them in the same column.'
    ];
    const caption=step===0?'<p>A dot triggers the connected flip when its bit is 1. A lone ⊕ always flips its bit.</p>':'';
    const title=['Prove this rewrite','Use the second rule','One equality proved'][step];
    const choices=step===0?['Add two top flips','Add one top flip']:['Delete the two CNOTs','Apply R2 to the first four gates'];
    const hint=step===0?'R1 cancels two identical flips. It also works backwards.':
      'R2 replaces CNOT, top flip, CNOT, top flip with one bottom flip.';
    const below=step<2?
      `<h2>${step===0?'Which move keeps the same output?':'Which move flips the bottom wire?'}</h2>
      <div class="zg-options">${choices.map((v,i)=>'<button class="zg-option" data-zg-choice="'+i+'">'+v+'</button>').join('')}</div>
      <p id="zg-feedback" class="zg-feedback" role="status"></p>${fold('Show the rule',paragraph(hint))}`:
      `<h2>What about all equalities?</h2>
      <p class="zg-lead">A rule set is <strong>complete</strong> if it can derive every valid equality. EquaCert verifies completeness of seven rules for X, CX and CCX on one to four bits without extra wires.</p>
      <div class="zg-more">${link('#explore/rev','Explore the seven rules','zg-primary')}${link('#equacert/learn/replace','Can this identity replace R2?')}</div>
      ${fold('Check the derivation in Agda','<p>The browser checks your moves. Use Agda to verify the formal proof locally.</p>'+link('#equacert/run','Setup guide'))}`;
    return page(trail(['#explore/rev','Reversible circuits'])+'<h1>'+title+'</h1><p class="zg-lead">'+texts[step]+
      '</p><div class="zg-stage">'+picture(step)+caption+'</div>'+below,'zg-lab');
  }

  function bindGallery(d){
    let idx=0;
    const box=$('#zg-gallery');
    function change(next,focus){
      idx=(next+d.rules)%d.rules;
      box.innerHTML=gallery(d,idx);
      box.querySelector(focus).focus({preventScroll:true});
    }
    box.onclick=e=>{
      const turn=e.target.closest('[data-zg-turn]')?.dataset.zgTurn;
      if(turn)change(idx+Number(turn),'[data-zg-turn="'+turn+'"]');
    };
    box.onchange=e=>{if(e.target.id==='zg-picker')change(Number(e.target.value),'#zg-picker')};
  }
  function bindExercise(step){
    $('.zg-options').onclick=e=>{
      const option=e.target.closest('[data-zg-choice]');
      if(!option)return;
      if(Number(option.dataset.zgChoice)===step)location.hash='#try/'+(step+2);
      else $('#zg-feedback').textContent=step===0?'A single flip changes the output. Try a pair instead.':
        'The top bit changes between the two CNOTs. Exactly one of them fires, so they cannot cancel.';
    };
  }
  function render(mode,id){
    let html,title='',after;
    if(mode==='try'){
      const step=id==='2'?1:id==='3'?2:0;
      html=exercise(step);
      title='Try a rewrite';
      if(step<2)after=()=>bindExercise(step);
    }else{
      initialise();
      const p=hashParams(),topic=p.get('topic');
      const state={term:p.get('q')||'',topic:Object.hasOwn(topics,topic)?topic:'',
        offset:Math.max(0,Math.floor(Number(p.get('page'))||1)-1)*size};
      if(id==='topics'){
        title='All topics';
        html=page(trail(['#explore','Circuit families'])+'<h1>All topics</h1><br>'+
          Object.entries(topics).map(([k,t])=>line('#explore?topic='+k,t)).join(''));
      }else if(data[id]){
        title=data[id].title;
        html=result(data[id],state);
        if(data[id].rules)after=()=>bindGallery(data[id]);
      }else{
        title=topics[state.topic]||'Find a circuit family';
        html=catalogue(state);
        if(!state.topic)after=()=>{
          const input=$('#zg-query');
          input.oninput=()=>{
            state.term=input.value;
            state.offset=0;
            $('#zg-hits').innerHTML=list(state);
            lastPage='#explore'+suffix(state);
            history.replaceState(null,'',lastPage);
          };
          if(id==='search')input.focus({preventScroll:true});
        };
      }
    }
    el.innerHTML='<article class="zg">'+html+'</article>';
    if(location.hash)$('#content').focus({preventScroll:true});
    if(after)after();
    return title;
  }
  function dismiss(){
    if(menuDialog?.open)menuDialog.close();
  }
  function mount(){
    menuDialog=$('#zg-menu');
    $('#zg-open').onclick=()=>menuDialog.showModal();
    $('#zg-close').onclick=dismiss;
    menuDialog.onclick=e=>{
      if(e.target.closest('a'))dismiss();
      else if(e.target===menuDialog){
        const r=menuDialog.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
      }
    };
    const focusSearch=()=>{
      if($('#zg-query'))$('#zg-query').focus();
      else location.hash='#explore/search';
    };
    $('.zg-top a').onclick=e=>{
      if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0&&$('#zg-query')){
        e.preventDefault();focusSearch();
      }
    };
    document.addEventListener('keydown',e=>{
      if(e.key!=='/'||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||modal.open||menuDialog.open||
        e.target.matches('input,textarea,select,[contenteditable]'))return;
      e.preventDefault();
      focusSearch();
    });
  }
  return {mount,render,dismiss};
})();
