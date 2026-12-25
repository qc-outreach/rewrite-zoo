'use strict';
const normalForms=(()=>{
  const {forms,topics,classes}=normalData;
  const path=c=>c==='completeness'?'#normal-forms':'#normal-forms/'+c;
  const permanent=f=>'#normal-forms/'+f.category+'/'+f.id;
  const allFor=category=>forms.filter(f=>f.category===category);
  const familyTypes=list=>[...new Set(list.map(f=>f.topic))];
  const fold=s=>norm(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const cite=({key,where,page})=>{
    const p=PAPERS[key];
    const short=p.short.replace(/, .+ and .+$/,' et al.').replace(' and ',' & ');
    const url=pageURL(key,page);
    const label=esc(short+' ('+p.year+')');
    return `<a class="nf-source" href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${esc(p.title)}"><span>${label} <span aria-hidden="true">↗</span></span><small>${esc(where)}</small></a>`;
  };
  function forPaper(key){
    return forms.filter(f=>f.refs.some(c=>c.key===key)).map(f=>
      `<a href="${permanent(f)}">Normal form · ${esc(f.name)}</a>`).join('');
  }
  const heading=`<div class="nf-head nf-grid" aria-hidden="true"><div>Circuit family</div><div>Normal form</div><div>Purpose</div><div>Guarantees</div><div>Reference</div></div>`;
  const rowCache=new Map();
  function row(f){
    if(rowCache.has(f))return rowCache.get(f);
    const markup=`<article class="nf-row nf-grid" aria-labelledby="nf-${f.id}">
      <div class="nf-family"><h3 id="nf-${f.id}">${esc(f.family)}</h3><span>${esc(f.scope)}</span></div>
      <figure><button type="button" class="nf-zoom" data-form="${f.id}" aria-haspopup="dialog" aria-label="Enlarge ${esc(f.name)} for ${esc(f.family)}"><b>${esc(f.name)}</b>${normalCircuit(f)}</button>
        <figcaption>${esc(f.legend)}</figcaption></figure>
      <p class="nf-purpose"><b>Purpose</b>${esc(f.purpose)}</p>
      <p class="nf-guarantee"><b>Guarantees</b>${esc(f.guarantee)}</p>
      <div class="nf-refs">${f.refs.map(cite).join('')}</div>
    </article>`;
    rowCache.set(f,markup);
    return markup;
  }
  function draw(list){
    if(!list.length)return '<p class="nf-empty">No matches in this category. <button data-nf-reset>Clear filters</button></p>';
    return heading+familyTypes(list).map(t=>`<section class="nf-group"><h2>${esc(topics[t])}</h2>${list.filter(f=>f.topic===t).map(row).join('')}</section>`).join('');
  }
  function render(category,id){
    if(!Object.hasOwn(classes,category))category='completeness';
    const rows=allFor(category),focus=rows.find(f=>f.id===id);
    const params=hashParams(),types=familyTypes(rows);
    const family=types.includes(params.get('family'))?params.get('family'):'';
    const bar=Object.entries(classes).map(([k,label])=>
      `<a href="${path(k)}"${k===category?' aria-current="page"':''}>${label} <span>${allFor(k).length}</span></a>`).join('');
    const choices=types.map(t=>`<option value="${t}"${family===t?' selected':''}>${esc(topics[t])}</option>`).join('');
    el.innerHTML=`<div class="nf">
      <div class="nf-banner"><div class="wrap"><h1>Normal forms</h1>
      <p>Read blocks from left to right. Select a circuit to enlarge it.</p></div></div>
      <div class="wrap nf-body">
        <div class="nf-tools">
          <div class="nf-tabs" role="navigation" aria-label="Purpose">${bar}</div>
          ${focus?`<a class="nf-all" href="${path(category)}">← Back to ${classes[category]}</a>`:
            `<div class="nf-filters"><select aria-label="Circuit family" id="nf-family"><option value="">All circuit families</option>${choices}</select>
            <label class="search">${icon('search')}<input id="nf-search" type="search" aria-label="Search this category by gate, family or author" placeholder="Gate or author"></label></div>`}
        </div>
        <div id="nf-live" role="status"></div><div id="nf-list"></div>
        <dialog class="nf-detail" aria-labelledby="nf-detail-name"></dialog>
      </div></div>`;
    const list=$('#nf-list'),filter=$('#nf-family'),search=$('#nf-search'),zoom=$('.nf-detail');
    function refresh(){
      if(focus){list.innerHTML=draw([focus]);return}
      const q=search.value, group=filter.value;
      const terms=fold(q).split(' ');
      const hits=rows.filter(f=>{
        if(group&&group!==f.topic)return false;
        if(!terms[0])return true;
        const text=fold([f.family,f.scope,topics[f.topic],f.name,f.legend,f.purpose,f.guarantee,f.word,
          ...f.refs.flatMap(r=>{const p=PAPERS[r.key];return [p.title,p.authors,p.year,p.id]})].join(' '));
        return terms.every(t=>t.length===1?(' '+text+' ').includes(' '+t+' '):text.includes(t));
      });
      list.innerHTML=draw(hits);
      $('#nf-live').textContent=hits.length+' matching normal form'+(hits.length===1?'':'s');
      const next=new URLSearchParams();
      if(group)next.set('family',group);
      if(q)next.set('q',q);
      saveHash(path(category).slice(1),next);
    }
    if(!focus){
      filter.value=family;
      search.value=params.get('q')||'';
      filter.onchange=refresh;
      search.oninput=refresh;
    }
    list.onclick=e=>{
      if(e.target.closest('[data-nf-reset]')){
        search.value=filter.value='';refresh();search.focus();return;
      }
      const button=e.target.closest('button[data-form]');
      if(!button)return;
      const f=rows.find(r=>r.id===button.dataset.form);
      zoom.innerHTML=`<div class="nf-modal-head"><span>${esc(f.family)} · ${esc(f.scope)}</span><button aria-label="Close diagram" autofocus>×</button></div>
        <h2 id="nf-detail-name">${esc(f.name)}</h2>
        <figure>${normalCircuit(f,true)}<figcaption>${esc(f.legend)}</figcaption></figure>
        <p><b>Purpose</b>${esc(f.purpose)}</p><p><b>Guarantees</b>${esc(f.guarantee)}</p>
        <div class="nf-modal-foot">${f.refs.map(cite).join('')}<a class="nf-perma" href="${permanent(f)}">Link to this form</a></div>`;
      zoom.querySelector('button').onclick=()=>zoom.close();
      zoom.querySelector('.nf-perma').onclick=()=>zoom.close();
      zoom.onclick=event=>{
        if(event.target!==zoom)return;
        const r=zoom.getBoundingClientRect();
        if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)zoom.close();
      };
      zoom.showModal();
    };
    refresh();
    return focus?focus.name+' | Normal forms':'Normal forms';
  }
  return {render,forPaper};
})();
