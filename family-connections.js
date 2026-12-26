'use strict';
// A single edge is the entry point. Keep the direction and hypotheses of
// each relation, including those that only occur in a chapter diagram.
const familyConnections=(()=>{
  const byPair=new Map();
  for(const view of Object.values(allFamilyViews)){
    for(const e of view.edges){
      const id=e.a+'-'+e.b;
      if(!byPair.has(id))byPair.set(id,{...e,id});
    }
  }
  const first=['qubit-ct','real-qubit','real-tofhad','tofhad-ct','ct-exactqc','exactqc-polycontrol',
    'prime-polycontrol','prime-qutrit','prime-affine','affine0-affine','affine-polycontrol','polycontrol-cvpassiveminimal'];
  return [...first.map(k=>byPair.get(k)),...[...byPair.values()].filter(e=>!first.includes(e.id))];
})();
function connectionSet(key){
  return key?familyConnections.filter(e=>e.a===key||e.b===key):familyConnections;
}
function connectionURL(key,edge){
  return '#families/all'+(key?'/'+key:'')+(edge?'?pair='+edge.id:'');
}
function connectionReturn(id,params){
  const key=familyKey(params.get('focus'));
  const edge=connectionSet(key).find(e=>e.id===params.get('pair')&&(e.a===id||e.b===id));
  return edge?connectionURL(key,edge):connectionURL(id);
}

// The two opening inclusions have a one-wire example. Other connections use
// a plain armillary motif, without suggesting an equation for a comparison.
const connectionExample={
  'qubit-ct':['S','TT','Two T gates implement S. Hadamards on the target turn CZ into CX.'],
  'real-qubit':['Z','SS','Two S gates implement Z. Four copies of the scalar ω₈ give −1.']
};
function orbitDrawing(side,gates){
  const marks=Array.from({length:48},(_,i)=>
    '<path transform="rotate('+i*7.5+')" d="M0 -65v'+(i%6===0?6:i%3===0?4:2)+'"/>').join('');
  const circuit=gates?[...gates].map((gate,i)=>{
    const x=(i-(gates.length-1)/2)*44;
    return `<g transform="translate(${x} 0)"><rect x="-16" y="-16" width="32" height="32" rx="3" stroke-width="2.1"/>
      <text fill="currentColor" stroke="none" text-anchor="middle" y="7" font-size="21" font-weight="550">${gate}</text></g>`;
  }).join(''):'';
  const wire=gates?(gates.length===1?'M-53 0H-16M16 0H53':'M-53 0H-38M-6 0H6M38 0H53'):'';
  return `<svg class="fc-orbit" viewBox="-80 -80 160 160" aria-hidden="true" fill="none" stroke="currentColor">
    <g stroke="#997042"><circle r="68" stroke-width="1.2"/><circle r="57" opacity=".52"/>
      <g stroke-width=".92">${marks}</g>
      <g transform="rotate(${side?-39:-24})">
        <ellipse rx="79" ry="${gates?29:19}" stroke-width="1.3"/><circle cx="79" r="3" fill="#997042"/>
      </g>
    </g>
    ${gates?'<path stroke-width="2" d="'+wire+'"/>'+circuit:
      '<g stroke-width="1.5" transform="rotate('+(side?24:60)+')"><circle r="40"/><ellipse rx="18" ry="40"/><ellipse rx="40" ry="15"/><circle cy="-40" r="3" fill="currentColor"/></g>'}
  </svg>`;
}
function connectionDrawing(e,focus){
  const example=connectionExample[e.id];
  const verb={inclusion:'is contained in',translation:'translates to',quotient:'maps to phase classes in',comparison:'compared with'}[e.type];
  function endpoint(id,side){
    const href=familyResultsURL(id,'connection')+'&pair='+e.id+(focus?'&focus='+focus:'');
    return `<a class="fc-family" href="${href}" aria-label="${esc(familyName(id))} · ${familyCount(id)}">
      ${orbitDrawing(side,example?.[side])}
      <span class="fc-label">${esc(familyName(id)).replaceAll('+','<wbr>+')}<small>View results <span aria-hidden="true">↗</span></small></span>
    </a>`;
  }
  return `<div class="fc-diagram">${endpoint(e.a,0)}
    <div class="fc-line fc-${e.type}"><span>${verb}</span><i aria-hidden="true"></i></div>
    ${endpoint(e.b,1)}</div><p class="fc-why">${esc(example?.[2]||e.why)}</p>`;
}

function renderConnection(focus){
  const edges=connectionSet(focus);
  let index=Math.max(0,edges.findIndex(e=>e.id===hashParams().get('pair')));
  const scope=focus?familyName(focus):'Choose a family';
  el.innerHTML=`<article class="fc-page">
    <h1 class="fc-hidden">Circuit families</h1>
    <div class="fc-toolbar">
      <a href="#families/tree${focus?'/'+focus:''}"><span aria-hidden="true">←</span> Family tree</a>
      <button type="button" class="fc-pick" popovertarget="fc-menu"><span>${esc(scope)}</span> <i aria-hidden="true"></i></button>
      <a class="fc-all" href="#families/all${focus?'/'+focus:''}?view=full">Full graph <span aria-hidden="true">↗</span></a>
    </div>
    <div id="fc-menu" popover>
      <div class="fc-picker-head"><label for="fc-search">Choose a family</label>
        <button type="button" popovertarget="fc-menu" popovertargetaction="hide" aria-label="Close family search">×</button></div>
      <div class="search">${icon('search')}<input type="search" id="fc-search" placeholder="Family, gate or author" autocomplete="off" autofocus></div>
      <div id="fc-choices"></div>
    </div>
    <div class="fc-main">
      <div id="fc-connection" aria-live="polite" aria-atomic="true">${connectionDrawing(edges[index],focus)}</div>
      ${edges.length>1?`<div class="fc-next">
        <button type="button" id="fc-prev" aria-label="Previous connection" title="Previous connection">←</button>
        <button type="button" id="fc-next">Next connection <span aria-hidden="true">→</span></button>
      </div>`:'<div class="fc-next"><a href="#families/all">Explore all connections →</a></div>'}
    </div>
  </article>`;
  function move(delta){
    index=(index+delta+edges.length)%edges.length;
    const edge=edges[index];
    $('#fc-connection').innerHTML=connectionDrawing(edge,focus);
    saveHash('families/all'+(focus?'/'+focus:''),'pair='+edge.id);
  }
  if(edges.length>1){
    $('#fc-prev').onclick=()=>move(-1);
    $('#fc-next').onclick=()=>move(1);
  }
  const search=$('#fc-search'),results=$('#fc-choices'),menu=$('#fc-menu');
  function filter(){
    const matches=familySearchMatches(search.value,'all');
    results.innerHTML=(search.value.trim()?'':'<a href="#families/all">All connections</a>')+
      (matches.map(({key,g})=>'<a href="'+connectionURL(key)+'">'+esc(g.name)+'</a>').join('')||'<p>No matching families.</p>');
    results.scrollTop=0;
  }
  menu.onbeforetoggle=event=>{if(event.newState==='open'){search.value='';filter()}};
  results.onclick=event=>{if(event.target.closest('a'))menu.hidePopover()};
  search.oninput=filter;
  search.onkeydown=event=>{
    if(event.key==='ArrowDown'){event.preventDefault();results.querySelector('a')?.focus()}
    if(event.key==='Enter'){event.preventDefault();results.querySelector('a')?.click()}
  };
}
