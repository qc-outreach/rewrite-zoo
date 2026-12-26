'use strict';
const normalForms=(()=>{
  const {forms,topics,classes}=normalData;
  // Keep the published paper links stable even when a form has several uses.
  const permanent=f=>'#normal-forms/'+f.category+'/'+f.id;
  const labels={
    completeness:'Completeness',optimisation:'Optimisation',synthesis:'Synthesis',
    sampling:'Sampling',classification:'Classification',structure:'Structure',
    simulation:'Simulation',verification:'Verification'
  };
  // Tag the use in the cited result. A unique form alone does not establish
  // completeness, and a resource bound does not imply optimality.
  const uses={
    synthesis:['cx-classes','parity-network','parity-layers','global-four','tableau','shannon','cs-two','gs-lc','linear','three-cx','rectangular','matchgate'],
    sampling:['sample'],
    classification:['cx-classes','graph','hierarchy','fermion','kak'],
    structure:['genpzx','pzx','channel','qudit-t','qif','bloch','affine','dihedral','phase-affine'],
    simulation:['graph'],
    verification:['alternating','instrument']
  };
  const purposes=new Map(forms.map(f=>[f,Object.keys(labels).filter(k=>
    k===f.category||uses[k]?.includes(f.id))]));

  // The same family can occur in more than one topic, e.g. Clifford+T.
  const familyKey=name=>name.toLowerCase().replaceAll('+',' plus ').replace(/[^a-z0-9]+/g,'-');
  const families=new Map();
  const opening=['qubit','bruhat','sample'];
  for(const f of forms){
    if(!families.has(f.family))families.set(f.family,[]);
    families.get(f.family).push(f);
  }
  const first=f=>opening.includes(f.id)?opening.indexOf(f.id):opening.length;
  for(const group of families.values())group.sort((a,b)=>first(a)-first(b));
  const options=[...families.keys()].sort((a,b)=>a.localeCompare(b,'en'));
  const keys=new Set(options.map(familyKey));
  const fold=s=>norm(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const cite=({key,where,page})=>{
    const p=PAPERS[key];
    const short=key==='minimal'?p.short:p.short.replace(/, .+ and .+$/,' et al.').replace(' and ',' & ');
    const url=pageURL(key,page);
    const label=esc(short+' ('+citationYear(p)+')');
    return `<a class="nf-source" href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${esc(p.title)}"><span>${label} <span aria-hidden="true">↗</span></span><small>${esc(where)}</small></a>`;
  };
  const references=f=>f.refs.concat(f.related||[]);
  function forPaper(key){
    return forms.filter(f=>references(f).some(c=>c.key===key)).map(f=>{
      const primary=f.refs.some(r=>r.key===key);
      const related=f.related?.some(r=>r.key===key);
      const href=permanent(f)+(related?'?paper='+encodeURIComponent(key):'');
      return '<a href="'+href+'">'+(primary?'Normal form':'Related result')+' · '+esc(f.name)+'</a>';
    }).join('');
  }
  const heading=`<div class="nf-head nf-grid" aria-hidden="true"><div>Normal form</div><div>Purpose</div><div>Guarantees</div><div>Reference</div></div>`;
  const correction=f=>normalData.corrections[f.id]
    ?sourceDisclosure('nf-'+f.id,normalData.corrections[f.id]):'';
  function sources(f){
    const r=f.related?.length===1?f.related[0]:null;
    const note=r?`<div class="nf-related">Related · ${cite(r)}<span>${esc(r.note)}</span></div>`:'';
    return `<div class="nf-refs">${f.refs.map(cite).join('')}${note}</div>`;
  }
  function more(f,expanded=false){
    if(!f.related||f.related.length<2)return '';
    const items=f.related.map(r=>'<li>'+cite(r)+'<span>'+esc(r.note)+'</span></li>').join('');
    return '<details class="nf-reading"'+(expanded?' open':'')+'><summary>Related results ('+f.related.length+')</summary><ul>'+items+'</ul></details>';
  }
  function diagram(f,large){
    if(!f.variants)return normalCircuit(f,large);
    const rows=f.variants.map(v=>'<span><span>'+esc(v.name)+'</span>'+normalCircuit({...f,...v},large)+'</span>');
    return '<span class="nf-variants">'+rows.join('')+'</span>';
  }
  const rowCache=new Map(),index=new Map();
  function searchText(f){
    if(!index.has(f)){
      const source=r=>{
        const p=PAPERS[r.key];
        return [p.title,p.authors,citationYear(p),p.id,r.where,r.note||''];
      };
      const main=fold([f.family,f.scope,topics[f.topic],f.name,f.legend,f.purpose,
        ...purposes.get(f).map(k=>labels[k]),f.guarantee,f.word,...f.refs.flatMap(source)].join(' '));
      const extra=fold((f.related||[]).flatMap(source).join(' '));
      index.set(f,{main,full:main+' '+extra});
    }
    return index.get(f);
  }
  const matches=(text,terms)=>terms.every(t=>t.length===1?(' '+text+' ').includes(' '+t+' '):text.includes(t));
  function row(f,single,expanded){
    if(!single&&!expanded&&rowCache.has(f))return rowCache.get(f);
    const markup=`<article class="nf-row nf-grid" aria-labelledby="nf-${f.id}">
      <figure>
        <h3 id="nf-${f.id}"><button type="button" class="nf-zoom" data-form="${f.id}" aria-haspopup="dialog" aria-label="Enlarge ${esc(f.name)} for ${esc(f.family)}">
          ${esc(f.name)}<svg class="nf-enlarge" aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 5.5 5.5 M7 10h6 M10 7v6"/>
          </svg>
          <span class="nf-scope">${esc(f.scope)}${!single&&f.variants?' · 3 CX shown':''}</span>
          ${single?diagram(f,false):normalCircuit(f)}
        </button></h3>
        <figcaption>${esc(f.legend)}</figcaption></figure>
      <p class="nf-purpose"><b>Purpose</b>${purposes.get(f).map(k=>esc(labels[k])).join(' · ')}<span>${esc(f.purpose)}</span></p>
      <p class="nf-guarantee"><b>Guarantees</b>${esc(f.guarantee)}</p>
      ${sources(f)}
      ${more(f,expanded)}${correction(f)}
    </article>`;
    if(!single&&!expanded)rowCache.set(f,markup);
    return markup;
  }
  function draw(hits,expanded,single=false){
    if(!hits.size)return '<p class="nf-empty">No matches. <button data-nf-reset>Clear filters</button></p>';
    let markup=heading;
    for(const [name,group] of families){
      const rows=group.filter(f=>hits.has(f));
      if(rows.length)markup+=`<section class="nf-group"><h2>${esc(name)}</h2>${rows.map(f=>row(f,single,expanded.has(f))).join('')}</section>`;
    }
    return markup;
  }
  function render(category,id){
    const focus=forms.find(f=>f.id===id&&f.category===category);
    const params=hashParams();
    // Translate old category and topic links without narrowing new searches.
    const legacy=Object.hasOwn(classes,category);
    const selected=new Set(params.getAll('purpose').filter(k=>Object.hasOwn(labels,k)||k==='others'));
    if(legacy&&!focus)selected.add(category);
    const choices={...labels};
    if(selected.has('others'))choices.others=classes.others;
    const topic=params.get('family');
    const oldTopic=Object.hasOwn(topics,topic);
    const familyOptions=options.map(name=>`<option value="${familyKey(name)}">${esc(name)}</option>`).join('');
    const boxes=Object.entries(choices).map(([k,label])=>
      `<label><input type="checkbox" name="purpose" value="${k}"${selected.has(k)?' checked':''}>${label}</label>`).join('');
    el.innerHTML=`<div class="nf${focus?' nf-single':''}">
      <div class="nf-banner"><div class="wrap"><h1>Normal forms</h1>
      <p>The same circuit family can admit several normal forms, each suited to a different purpose.</p></div></div>
      <div class="wrap nf-body">
        <div class="nf-tools">
          ${focus?'<a class="nf-all" href="#normal-forms">← All normal forms</a>':
            `<select aria-label="Circuit family" id="nf-family">
              <option value="">All circuit families</option>
              ${oldTopic?`<option value="${topic}">${esc(topics[topic])}</option>`:''}${familyOptions}
            </select>
            <details class="nf-picker" id="nf-purposes">
              <summary><span id="nf-choice">All purposes</span></summary>
              <fieldset aria-label="Purpose">
                <label><input type="checkbox" id="nf-all-purposes"><strong>All purposes</strong></label>
                ${boxes}
              </fieldset>
            </details>
            <label class="search">${icon('search')}<input id="nf-search" type="search" aria-label="Search normal forms by gate, family or author" placeholder="Gate, form or author"></label>
            <button type="button" id="nf-clear" hidden>Clear filters</button>`}
        </div>
        <div id="nf-live" role="status"></div><div id="nf-list"></div>
        <dialog class="nf-detail" aria-labelledby="nf-detail-name"></dialog>
      </div></div>`;
    const list=$('#nf-list'),filter=$('#nf-family'),search=$('#nf-search'),zoom=$('.nf-detail');
    const picker=$('#nf-purposes'),clear=$('#nf-clear');
    const allPurposes=$('#nf-all-purposes');
    function refresh(){
      // Open supporting evidence when it is the reason for the visit.
      const expanded=new Set();
      if(focus){
        if(focus.related?.some(r=>r.key===params.get('paper')))expanded.add(focus);
        list.innerHTML=draw(new Set([focus]),expanded,true);
        return;
      }
      const q=search.value, group=filter.value;
      const terms=fold(q).split(' ').filter(Boolean);
      const hits=new Set(forms.filter(f=>{
        if(group&&group!==familyKey(f.family)&&group!==f.topic)return false;
        if(selected.size&&!purposes.get(f).some(k=>selected.has(k))&&
          !(selected.has('others')&&f.category==='others'))return false;
        if(!terms.length)return true;
        const {main,full}=searchText(f);
        if(matches(main,terms))return true;
        if(!matches(full,terms))return false;
        expanded.add(f);
        return true;
      }));
      list.innerHTML=draw(hits,expanded);
      const active=[...selected].map(k=>choices[k]);
      allPurposes.checked=!selected.size;
      for(const box of picker.querySelectorAll('input[name="purpose"]'))box.checked=selected.has(box.value);
      $('#nf-choice').textContent=active.length>1?active.length+' purposes':active[0]||'All purposes';
      picker.querySelector('summary').title=active.join(', ')||'All purposes';
      clear.hidden=!(group||q||selected.size);
      $('#nf-live').textContent=hits.size+' matching normal form'+(hits.size===1?'':'s');
      const next=new URLSearchParams();
      if(group)next.set('family',group);
      for(const key of selected)next.append('purpose',key);
      if(q)next.set('q',q);
      saveHash('normal-forms',next);
    }
    if(!focus){
      filter.value=oldTopic||keys.has(topic)?topic:'';
      search.value=params.get('q')||'';
      filter.onchange=refresh;
      search.oninput=refresh;
      picker.onchange=e=>{
        const {value,checked}=e.target;
        if(e.target===allPurposes)selected.clear();
        else if(checked)selected.add(value);
        else selected.delete(value);
        refresh();
      };
      picker.onkeydown=e=>{
        if(e.key==='Escape'&&picker.open){
          picker.open=false;
          picker.querySelector('summary').focus();
        }
      };
      picker.onfocusout=e=>{
        if(e.relatedTarget&&!picker.contains(e.relatedTarget))picker.open=false;
      };
      $('.nf').onpointerdown=e=>{
        if(!picker.contains(e.target))picker.open=false;
      };
      clear.onclick=()=>{
        selected.clear();
        picker.open=false;
        search.value=filter.value='';
        refresh();filter.focus();
      };
    }
    list.onclick=e=>{
      if(e.target.closest('[data-nf-reset]')){clear.onclick();return}
      const button=e.target.closest('button[data-form]');
      if(!button)return;
      const f=forms.find(r=>r.id===button.dataset.form);
      zoom.innerHTML=`<div class="nf-modal-head"><span>${esc(f.family)} · ${esc(f.scope)}</span><button aria-label="Close diagram" autofocus>×</button></div>
        <h2 id="nf-detail-name">${esc(f.name)}</h2>
        <figure>${diagram(f,true)}<figcaption>${esc(f.legend)}</figcaption></figure>
        <p><b>Purpose</b>${esc(f.purpose)}</p><p><b>Guarantees</b>${esc(f.guarantee)}</p>
        ${more(f,button.closest?.('article')?.querySelector('.nf-reading')?.open)}${correction(f)}
        <div class="nf-modal-foot">${sources(f)}<a class="nf-perma" href="${permanent(f)}">Link to this form</a></div>`;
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
  return {render,forPaper,searchText,permanent};
})();
