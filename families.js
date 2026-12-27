'use strict';
// The diagram and the accessible list are generated from the same records.
// The same family URL is shared by all presentations and diagrams.
const graphLink=(id,mode='')=>'#families/'+id+(mode?'?view='+mode:'');
const graphName=id=>familyNodes.get(id).label||familyNodes.get(id).name;
const graphRelation={inclusion:'Inclusion',translation:'Translation',quotient:'Quotient',comparison:'Comparison'};
const graphSymbol={inclusion:'→',translation:'↦',quotient:'↠',comparison:'–'};
const graphLabel=(edge,names=graphName)=>names(edge.a)+' '+graphSymbol[edge.type]+' '+names(edge.b)+(edge.scope?' ('+edge.scope+')':'');
function graphOpticalNote(){
  return sourceDisclosure('cvvacuum-cvgaussian',{
    summary:'Correction notes · Vacuum optics ↦ Gaussian optics',entries:[opticalPhaseNote]
  });
}
function graphNotes(view){
  return view.edges.some(e=>e.a==='cvvacuum'&&e.b==='cvgaussian')?graphOpticalNote():'';
}
const graphViewFor=(key)=>Object.keys(allFamilyViews).filter(id=>Object.hasOwn(allFamilyViews[id].positions,key));
const graphSource=()=>refLink('equa',4,'Figure 2 ↗')+' · '+refLink('equa',12,'Figure 6 ↗');
const allFamilyViews=groupedDiagrams();
const fragmentClaimEnds={
  ct:'one and two qubits.',cs:'through three qubits.',bscs:'the three-qubit presentation.',
  tofhad:'includes r_K.',cnot:'every width.',makqubit:'every qubit width.',makreal:'every qubit width.',
  realch:'without ancillas.',integral:'gives O₈(ℤ[1/2]).'
};
function familyDetail(id){
  if(Object.hasOwn(mapOfFamilies.subfamilies,id))return subfamilyDetail(id);
  if(!Object.hasOwn(FRAGMENTS,id))return familyPage('fragments');
  const f=FRAGMENTS[id],result=f.href.startsWith('#fragment/')?'':'<a href="'+f.href+'">Open circuit result →</a>';
  const omega=[f.gates,f.note,f.group,f.generators].some(text=>text?.includes('ω'));
  const notation=[f.group?'n = 2ᵐ for m qubits':'',f.group?.includes('𝔻')?'𝔻 = ℤ[1/2]':'',omega?'ω = exp(iπ/4)':''].filter(Boolean);
  el.innerHTML=`<article class="sub research fg-detail">
    <a class="fr-back" href="#families/fragments">← Qubit families</a>
    <h1>${esc(f.name)}</h1>
    <div class="fr-source"><a href="#papers/equa">${esc(PAPERS.equa.short)} (2026)</a> · ${refLink('equa',12,'Figure 6 ↗')}</div>
    <p><strong>Gates</strong> ${esc(f.gates)}</p>
    <h2>Circuit completeness</h2><p>${proofStatus.after(esc(f.circuit),Object.hasOwn(proofRecords.results,id)?proofStatus.mark(id,'complete',0,true):'',fragmentClaimEnds[id])}</p><p>${esc(f.note)}</p>
    ${id==='integral'?sourceDisclosure(id):''}
    ${result?'<div class="refs">'+result+'</div>':''}
    ${f.group?`<h2>Matrix presentation</h2>
      <p><strong>${esc(f.group)}</strong> ${inlineNotation(f.matrix)}</p>
      ${matrixPages.family(id)}
      <p>The group description allows up to one clean ancilla. ${refLink('equa',4,'Figure 2 ↗')}</p>`:''}
    ${notation.length?'<p class="fr-notation">'+esc(notation.join(' · '))+'</p>':''}
    ${f.group?`<details class="fr-related"><summary>Matrix generators</summary>
      <p>${matrixNotation.math(f.generators)}</p><p>Brackets give the basis indices on which each gate acts. ${refLink('equa',22,'Appendix A ↗')}</p></details>`:''}
  </article>`;
}
// Intersect the centre line of a connection with the rectangle boundary.
// Keep the arrowhead a few units outside the border.
function graphPorts(view,edge){
  const u=view.positions[edge.a],v=view.positions[edge.b], bends=edge.bends||[];
  const [rx,ry]=view.box||[108,40];
  const stop=([x,y],[a,b],offset)=>{
    const dx=a-x,dy=b-y, scale=1/Math.max(Math.abs(dx)/rx,Math.abs(dy)/ry)+offset/Math.hypot(dx,dy);
    return [x+scale*dx,y+scale*dy];
  };
  return [stop(u,bends[0]||v,3),...bends,stop(v,bends.at(-1)||u,5)];
}
function graphPath(pts){
  const near=([x,y],[a,b])=>{
    const k=Math.min(0.35,9/Math.hypot(a-x,b-y));
    return [x+(a-x)*k,y+(b-y)*k];
  };
  return 'M'+pts[0]+pts.slice(1,-1).map((p,i)=>'L'+near(p,pts[i])+'Q'+p+' '+near(p,pts[i+2])).join('')+'L'+pts.at(-1);
}
// Stretch the compact connectors and the HTML boxes by the same amount.
const compactGraphScale=2.1;
function graphConnectors(view,compact=false){
  const scale=compact?compactGraphScale:1, suffix=compact?'-small':'',m=compact?18:10;

  const paths=view.edges.map((e,i)=>{
    const points=graphPorts(view,e).map(([x,y])=>[x,y*scale]);
    const d=graphPath(points), marker=e.type==='comparison'?'':' marker-end="url(#fg-tip-'+e.type+suffix+')"';
    // Keep the phase level and dimension visible without hovering. Short
    // horizontal chapter edges need the label above the line to leave the arrowhead clear.
    let scope='';
    if(e.scope){
      const [[x,y],[u,v]]=points;
      const size=compact?24:14;
      const baseline=(y+v)/2+size*(y===v?-.75:.34);
      scope=`<text class="fg-scope" text-anchor="middle" x="${(x+u)/2}" y="${baseline}" font-size="${size}">${esc(e.scope)}</text>`;
    }
    return `<g class="fg-edge fg-${e.type}" data-edge="${i}"><path class="fg-cut" d="${d}"/><path class="fg-line" d="${d}"${marker}/>${scope}<path class="fg-hit" d="${d}"><title>${esc(graphLabel(e,view.labels)+' · '+e.why)}</title></path></g>`;
  }).join('');
  return `<svg class="fg-wires${suffix}" viewBox="0 0 ${view.width||1120} ${view.height*scale}" aria-hidden="true">
    <defs>
      <marker id="fg-tip-inclusion${suffix}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="${m}" markerHeight="${m}" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5 0 10 2.4 5Z" fill="#435e7c"/></marker>
      <marker id="fg-tip-translation${suffix}" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="${m+2}" markerHeight="${m+2}" markerUnits="userSpaceOnUse" orient="auto"><path d="M2 1L10 6 2 11" fill="none" stroke="#84364a" stroke-width="2"/></marker>
      <marker id="fg-tip-quotient${suffix}" viewBox="0 0 16 12" refX="14" refY="6" markerWidth="${m*1.6}" markerHeight="${m*1.2}" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1L7 6 1 11 M8 1L14 6 8 11" fill="none" stroke="#246556" stroke-width="2"/></marker>
    </defs>${paths}</svg>`;
}
const fragmentTypes={matrix:'Matrix group',finite:'Finite group',shared:'Shared group'};
function fragmentRecord(id){
  return FRAGMENTS[id==='real'?'makreal':id==='qubit'?'makqubit':id];
}
function graphFoot(id,mode){
  const f=fragmentRecord(id);
  if(mode==='groups')return f.group||fragmentTypes[f.kind];
  return f.status;
}
function graphBox(id,view,mode){
  const chapter=Object.keys(allFamilyViews).find(k=>allFamilyViews[k]===view);
  const original=chapter==='fragments',f=original?fragmentRecord(id):familyNodes.get(id);
  const [x,y]=view.positions[id],sub=original?graphFoot(id,mode):familyCount(id);
  const target=original?f.name:familyName(id);
  const kind=original?f.kind:({angles:'angles',control:'control',cv:'cv',bits:'paper'})[mapOfFamilies.topic(id)]||'fixed';
  const subtitle=original?f.gates:familySubtitle(id);
  return `<a class="fg-node fg-${kind}" data-key="${id}" href="${familyResultsURL(id,chapter,mode)}"
    style="left:${x/1120*100}%;top:${y/view.height*100}%"
    title="${esc(target+' · '+sub)}" aria-label="${esc(target+' · '+subtitle+' · '+sub)}">
    <span class="fg-name">${esc(target).replaceAll('+','<wbr>+').replaceAll('–','–<wbr>')}</span>
    <span class="fg-gates">${esc(subtitle)}</span>
    <span class="fg-foot">${esc(sub)}</span></a>`;
}
function graphLegend(view){
  if(view===allFamilyViews.fragments)return '<div class="fg-key"><span class="fg-matrix">Matrix group</span><span class="fg-shared">Shared group</span><span class="fg-finite">Finite group</span></div>';
  return '';
}
function graphDrawing(view,mode){
  return `<div class="fg-viewport" tabindex="0" role="region" aria-label="Scroll through the circuit graph">
    <div class="fg-board" style="--fg-height:${view.height};--fg-stretch:${compactGraphScale}">
    ${graphConnectors(view)}${graphConnectors(view,true)}${graphLegend(view)}
    ${Object.keys(view.positions).map(id=>graphBox(id,view,mode)).join('')}
    </div></div>`;
}
function graphList(view,chapter){
  return '<div class="fg-list">'+Object.keys(view.positions).map(id=>{
    const links=view.edges.filter(e=>e.a===id||e.b===id).map(e=>{
      const to=e.a===id?e.b:e.a;
      return '<li><a href="'+familyResultsURL(to,chapter,'list')+'">'+esc(graphLabel(e,familyName))+'</a> <span>'+graphRelation[e.type]+'</span><p>'+esc(e.why)+'</p></li>';
    });
    return `<section class="fg-item" data-key="${id}"><div><h2><a href="${familyResultsURL(id,chapter,'list')}">${esc(familyName(id))} →</a></h2>
      <p>${esc(familySubtitle(id))}${circuitFamilies.get(id).items.length?' · '+familyCount(id):''}</p></div>
      ${links.length?`<details><summary>${links.length} ${links.length===1?'connection':'connections'}</summary><ul>${links.join('')}</ul></details>`:''}</section>`;
  }).join('')+'</div>';
}
function graphDefinitions(){
  return `<details class="fg-notes"><summary>Gate conventions, matrix groups and generators</summary>
    <p>For m qubits the matrix dimension is n = 2ᵐ. Here 𝔻 = ℤ[1/2], ω = exp(iπ/4) and F = (H + iI)/√2. The group descriptions allow up to one clean ancilla. The arrows compare circuits without ancillas.</p>
    <p>Brackets give the basis indices of an embedded gate. A matrix presentation gives relations between these multi-level gates. Turning them into local circuit rewrites is a separate proof step.</p>
    <div class="fg-groups">${Object.entries(FRAGMENTS).map(([id,f])=>`<section><h3><a href="#fragment/${id}">${esc(f.name)} ↗</a></h3>${f.group?'<p>'+esc(f.group)+' · '+matrixNotation.math(f.generators)+'</p>':''}<p>${esc(f.note)}</p></section>`).join('')}</div>
  </details>`;
}
function familySearchMatches(q,viewId){
  const words=norm(q.trim()).split(/\s+/);
  const results=[];
  for(const [key,g] of circuitFamilies){
    const hits=(g.items.length?g.items:g.notes).some(k=>{
      const f=familyNodes.get(k),t=theoryById(k);
      const row=g.items.includes(k)?familyEntry(g,k):null;
      const p=PAPERS[row?.paper||t?.paper||k];
      const tokens=norm([key,k,g.name,key==='tofhad'?'Toffoli-Hadamard':'',familyEdition(k)?.name,f?.name,f?.label,f?.status,f?.gates,f?.group,p?.title,p?.authors,row?.label,t?.model,t?.semantics].join(' '));
      return words.every(w=>tokens.includes(w));
    });
    if(!hits)continue;
    const section=viewId==='tree'||graphViewFor(key).includes(viewId)?viewId:'all';
    results.push({key,section,g,rank:norm(g.name).startsWith(words[0])?0:section===viewId?1:2});
  }
  results.sort((a,b)=>a.rank-b.rank||a.g.name.localeCompare(b.g.name));
  return results;
}
function graphSearchResults(q,viewId,mode=''){
  const results=familySearchMatches(q,viewId);
  const full=mode==='full';
  return results.map(({key,section,g})=>`<div><a href="${familyResultsURL(key,section,mode)}">${esc(g.name)} <span>${familyCount(key)} · ${esc(familySubtitle(key))}</span></a><a href="#families/${section}/${key}${full?'?view=full':''}" aria-label="Locate ${esc(g.name)} in the ${section==='tree'?'tree':'graph'}">Locate ↗</a></div>`).join('')||'<p>No matching family. Try “Clifford”, “control” or “Gaussian”.</p>';
}
function bindGraphSearch(viewId,mode=''){
  const input=$('#fg-find'),menu=$('#fg-results'),area=$('.fg-find');
  function search(){
    menu.hidden=!input.value.trim();
    menu.innerHTML=menu.hidden?'':graphSearchResults(input.value,viewId,mode);
    input.setAttribute('aria-expanded',!menu.hidden);
  }
  input.oninput=input.onfocus=search;
  area.onfocusout=e=>{if(!area.contains(e.relatedTarget)){menu.hidden=true;input.setAttribute('aria-expanded','false')}};
  area.onkeydown=e=>{
    if(e.key==='Escape'){input.value='';input.focus();search()}
    if(e.target===input&&(e.key==='ArrowDown'||e.key==='Enter')&&!menu.hidden&&menu.querySelector('a')){
      e.preventDefault();
      if(e.key==='Enter')menu.querySelector('a').click();
      else menu.querySelector('a').focus();
    }
  };
}
function bindDiagram(view,focus){
  const board=$('.fg-board'),port=$(view===mapOfFamilies?'.fm-port':'.fg-viewport'),hint=$('#fg-hint');
  const nodes=[...board.querySelectorAll('.fg-node')],edges=[...board.querySelectorAll('.fg-edge')];
  const normal=hint.innerHTML;
  let locked=focus;
  function paint(node,edge){
    const on=new Set();
    if(node)on.add(node);
    edges.forEach(g=>{
      const i=Number(g.dataset.edge),e=view.edges[i],hot=!g.classList.contains('fm-off')&&(edge===i||node===e.a||node===e.b);
      if(hot){on.add(e.a);on.add(e.b)}
      g.classList.toggle('is-hot',hot);
    });
    nodes.forEach(a=>{
      a.classList.toggle('is-hot',a.dataset.key===node);
      a.classList.toggle('is-near',on.has(a.dataset.key));
    });
    board.classList.toggle('is-tracing',on.size>0);
    if(edge!==undefined){
      const e=view.edges[edge];
      hint.innerHTML='<strong>'+esc(graphLabel(e,view.labels))+'</strong> '+esc(e.why);
    }else if(node){

      const n=on.size-1;
      hint.innerHTML='<strong>'+esc(familyName(node))+'</strong> '+familyCount(node)+' · '+n+(n===1?' direct connection':' direct connections')+' · View results →';
    }else hint.innerHTML=hint.dataset.instruction||normal;
  }
  function inspect(e){
    const anchor=e.target.closest('[data-key]'),line=e.target.closest('[data-edge]');
    if(anchor)paint(anchor.dataset.key);
    else if(line)paint(null,Number(line.dataset.edge));
    else paint(locked);
  }
  board.onfocusin=inspect;
  // Scrolling to a topic can move a different link under a stationary mouse.
  // Wait for pointer movement before overriding a deliberate selection.
  let previousTarget=null;
  board.onpointermove=e=>{
    if(e.pointerType==='touch'||e.target===previousTarget)return;
    previousTarget=e.target;
    inspect(e);
  };
  board.onpointerleave=board.onfocusout=()=>{previousTarget=null;paint(locked)};
  board.onclick=e=>{
    if(e.target.closest('a'))return;
    if(e.target.closest('[data-edge]')){inspect(e);return}
    locked=null;
    inspect(e);
  };
  if(view===mapOfFamilies){
    bindMapTools(port,board,()=>{previousTarget=null;locked=null;paint(null)});
  }
  const zoom=$('#fg-zoom');
  if(zoom)zoom.onclick=()=>{
    const large=port.classList.toggle('zoomed');
    zoom.textContent=large?'Reset':'Enlarge';
    zoom.setAttribute('aria-pressed',large);
    if(locked)board.querySelector('[data-key="'+locked+'"]')?.scrollIntoView({block:'nearest',inline:'center'});
  };
  if(focus){
    const target=nodes.find(a=>a.dataset.key===focus);
    if(target){
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'center',inline:'center'});
      paint(focus);
      return true;
    }
  }
  return false;
}
function graphHeader(id){
  const tree=typeof familyForest!=='undefined'
    ? '<a href="#families/forest">Family forest</a>'
    : '<a href="#families/tree">Family tree</a>';
  // Keep the cross-family overview available via its existing URL.
  const tabs=Object.entries(allFamilyViews).filter(([key])=>key!=='across').map(([key,view])=>
    `<a href="${graphLink(key)}"${id===key?' aria-current="page"':''}>${esc(view.title)}</a>`
  ).join('');
  return `<div class="fg-top"><h1>Circuit families</h1>
    <div class="fg-find"><div class="search">${icon('search')}<input type="search" id="fg-find" placeholder="Find a family or gate…" aria-label="Search all circuit families" aria-controls="fg-results" aria-expanded="false" autocomplete="off"></div><div id="fg-results" hidden></div></div></div>
    <div class="fg-tabs" role="navigation" aria-label="Family diagrams">${tree}${tabs}</div>`;
}
function bindGraphHeader(id,mode=''){
  bindGraphSearch(id,mode);
  // Reveal the current diagram on a narrow screen without moving the graph.
  const strip=$('.fg-tabs');
  if(strip.scrollWidth>strip.clientWidth){
    const active=strip.querySelector('[aria-current="page"]');
    if(active)strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2;
  }
}
function familyPage(topic,focus){
  const dawnHome=typeof layoutChoice!=='undefined'&&layoutChoice==='dawn'&&!topic&&!hashParams().has('view');
  if(topic==='forest'&&typeof familyForest!=='undefined')return familyForest.page(focus);
  if(topic==='tree'||dawnHome)return familyTree(familyKey(focus));
  if(topic==='results'&&familyKey(focus))return familyLanding(familyKey(focus));
  focus=familyKey(focus);
  const fallback=hashParams().get('view')==='groups'?'fragments':'all';
  const id=Object.hasOwn(allFamilyViews,topic)?topic:fallback,view=allFamilyViews[id];
  if(focus&&!Object.hasOwn(view.positions,focus))return familyPage('all',focus);
  const main=id==='fragments',choice=hashParams().get('view');
  const mode=choice==='list'||(main&&choice==='groups')?choice:'';
  const display=[['','Completeness'],...(main?[['groups','Matrix groups']]:[]),['list','List']];
  if(id==='all')return renderFamilyMap(view,mode,focus);
  const key=Object.entries(graphRelation).filter(([t])=>view.edges.some(e=>e.type===t)).map(([t,name])=>'<span class="fg-symbol fg-'+t+'">'+name+'</span>').join('');
  const sources=main?'<span>'+esc(PAPERS.equa.short)+' (2026) '+graphSource()+'</span>':'<span>'+Object.keys(view.positions).length+' nodes · '+view.edges.length+' connections</span>';
  el.innerHTML=`<article class="fg-page">
    ${graphHeader(id)}
    <div class="fg-description"><h2>${esc(view.headline)}</h2><p>${esc(view.intro)}</p></div>
    <div class="fg-frame">
      <div class="fg-toolbar"><div class="fg-legend">${key}${main?'<span>k = phase level</span>':''}</div>
      <div class="fg-tools"><div class="fg-options">${display.map(([k,label])=>`<a href="${graphLink(id,k)}" ${mode===k?'aria-current="true"':''}>${!main&&!k?'Diagram':label}</a>`).join('')}</div>
      ${mode==='list'?'':'<button id="fg-zoom" type="button" aria-pressed="false">Enlarge</button>'}</div></div>
      ${mode==='list'?graphList(view,id):graphDrawing(view,mode)}
      <div class="fg-caption"><div id="fg-hint">${mode==='list'?'Select a family to see its results.':'Select a family to see its results. <span class="fg-mouse-hint">Hover to trace connections.</span>'}</div>${sources}</div>
    </div>
    <p class="fg-note">${esc(view.note)}</p>
    ${graphNotes(view)}
    ${main?graphDefinitions():''}
    <div class="refs"><a href="#map">Completeness by width →</a></div>
    </article>`;
  bindGraphHeader(id);
  if(mode!=='list')return bindDiagram(view,Object.hasOwn(view.positions,focus)?focus:null);
}
// Keep the chapter and the node in the return link, including after following
// an internal link to a result, without changing its canonical URL.
let familyOrigin='';
function familyReturn(previousHash,page){
  if(page==='families'){familyOrigin='';return}
  if(previousHash.startsWith('#families'))familyOrigin=previousHash;
  else if(previousHash.split('?')[0]!==location.hash.split('?')[0])familyOrigin='';
  if(!familyOrigin||!['theory','set','fragment','map','papers','compare','contrast','presentation'].includes(page))return;
  if(familyOrigin.startsWith('#families/results/')){
    const name=familyName(familyOrigin.split('?')[0].split('/')[2]);
    if(!name)return;
    const link=document.createElement('a');
    link.className='fg-return';link.href=familyOrigin;link.textContent='← '+name+' · All results';
    el.prepend(link);
    if(page==='map'&&matchMedia('(max-width: 880px)').matches){
      $('#mapInfo').scrollIntoView({block:'start'});return true;
    }
    return;
  }
  const from=familyOrigin.split('?')[0].split('/')[1]||(familyOrigin.includes('?view=groups')?'fragments':'all');
  if(!Object.hasOwn(allFamilyViews,from))return;
  const view=allFamilyViews[from],key=Object.keys(view.positions).find(k=>familyNodes.get(k).href===location.hash.split('?')[0]);
  const back=key&&!familyOrigin.includes('?view=list')?'#families/'+from+'/'+key+(familyOrigin.includes('?view=groups')?'?view=groups':''):graphLink(from,familyOrigin.includes('?view=list')?'list':'');
  const a=document.createElement('a');
  a.className='fg-return';a.href=back;a.textContent='← Circuit families · '+view.title;
  el.prepend(a);
  if(page==='map'&&matchMedia('(max-width: 880px)').matches){
    $('#mapInfo').scrollIntoView({block:'start'});return true;
  }
}
