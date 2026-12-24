'use strict';
// A single result can occur in several chapters. Use the same key here so
// opening a node always leads to the same theorem, rule set or source.
const mapOfFamilies = (() => {
  const subfamilies={
    affine0:{name:'Affine qudits',gates:'Prime dimensions · no phases',status:'All widths',paper:'affine',theorem:'Theorem 1',
      result:'For prime local dimension, the affine presentation is complete at arbitrary width. It describes reversible affine transformations of the basis labels. The phase-affine extension in Theorem 2 also permits diagonal phases.'},
    cxt:{name:'CNOT + T',gates:'CX, T · no X',status:'All widths',paper:'acr',theorem:'CNOT and T restriction',
      result:'Amy, Chen and Ross also give a presentation for circuits built from CNOT and T alone. This is the k = 3 case of the dyadic family without X. With structural permutations and no ancillas, seven equations suffice and are necessary.'},
    cxr:{name:'CNOT + Rₖ',gates:'CX, Rₖ · k ≥ 2',status:'Minimum size',paper:'dyadic',theorem:'Theorem 1.1',
      result:'For Rₖ = diag(1, exp(2πi/2ᵏ)), the minimum number of equations for CNOT and Rₖ is k + 4 at each integer k ≥ 2. This assumes structural wire permutations, exact phases and no ancillas. Adding X and the matching scalar changes the minimum to k + 8.'}
  };
  for(const [id,f] of Object.entries(subfamilies))familyNodes.set(id,{...f,href:'#fragment/'+id,kind:'paper'});
  Object.assign(familyNodes.get('dyadic'),{name:'Dyadic CNOT-dihedral + X',gates:'CX, Rₖ, X, ζ'});
  const extra=[
    ['affine0>affine','Adding the allowed diagonal phases preserves all prime-dimensional affine circuits.'],
    ['cxt>acr','Adjoin X to CNOT and T. The source also gives the restriction without X.'],
    ['cxr>dyadic','At the same phase level k, adjoin X and the scalar ζ. The minimum rises from k + 4 to k + 8 equations.'],
    ['cxt~cxr','The phase rotation Rₖ is T at k = 3. Neither of these two alphabets includes X.'],
    ['rev>integral','The Integral gate set contains X, CX and CCX and adds H ⊗ H.'],
    ['makreal>realch','Both use H, Z and CZ. The larger gate alphabet also contains CH.'],
    ['affine>polycontrol','Fix the same prime d. The value-controlled language represents all unitaries at that local dimension.'],
    ['exactqc>polycontrol','At d = 2 a control on 1 turns a scalar phase into P(θ). The Hadamard and P(π) give X, and controlling X gives CX.'],
    ['gaussian~rigdiscrete','The rig proof allows intermediate operations outside the fixed Gaussian gate set. It does not settle completeness within that set.'],
    ['ct:linearzx','Clifford+T circuits translate into qubit ZX diagrams with π/4 constants. A ZX derivation may leave circuit syntax.']
  ];
  const pairs=new Map();
  function add(a,b,type,why){
    const key=[a,b].sort().join('/');
    const prior=pairs.get(key);
    if(prior){
      if(prior.type!==type||(type!=='comparison'&&prior.a!==a))throw new Error('Conflicting family links for '+key);
      if(!prior.why.startsWith('Every ancilla-free'))return;
    }
    pairs.set(key,{a,b,type,why});
  }
  for(const view of Object.values(familyViews)){
    for(const {a,b,type,why} of view.edges)add(a,b,type,why);
  }
  for(const [pair,why] of extra){
    const [a,b]=pair.split(/[>~:]/);
    add(a,b,pair.includes('>')?'inclusion':pair.includes(':')?'translation':'comparison',why);
  }
  pairs.get('cnot/ct').why='X = H T⁴ H. Conjugating CZ by H on the target gives CX.';
  pairs.get('cvpassiveminimal/polycontrol').why='The proof encodes qudit basis words as single-photon modes in Gray order. It uses passive optics independently of the chosen presentation.';

  // A sparse selection of relations keeps the overview legible. Retain all
  // source-level links below the appropriate family result tables.
  const grid=[
    'bscs gaussian superg qubit tofcat iwama',
    'cs integral tofhad real rev cnotcat',
    'imaginary ct fullreal realch comfort mixedtoffoli',
    'cnot allzx isometries rigv rigmodal pureqml',
    'cxr channelk ancillak aqcclean rigcontrol pbscontrol',
    'cvqpath projectiveqc exactqc cqc hqc colouredpbs',
    'cvdiscard cvvacuum cvpassiveminimal polycontrol prime qutrit',
    'cvlagrangian cvgaussian cvzwlifting cvfinitephoton affine affine0'
  ];
  const topics={qubit:'Qubits',bits:'Bits',angles:'Angles & channels',control:'Control',qudits:'Qudits',cv:'Optics & CV'};
  const topic=id=>circuitFamilies.get(id).topic;
  const chosen=[
    'integral>imaginary integral>tofhad integral>gaussian real>qubit tofhad>fullreal tofhad>superg gaussian>superg realch>fullreal real>tofhad gaussian>bscs superg>cs bscs>cs cs>ct qubit>superg imaginary>ct fullreal>ct cnot>ct',
    'cxr>cnot rev>integral real>realch rev>mixedtoffoli',
    'cnotcat~comfort comfort~real cnotcat~tofcat iwama~cnotcat iwama~rev rev~tofcat',
    'ct>exactqc ct:allzx exactqc:projectiveqc exactqc:cqc exactqc>polycontrol exactqc~ancillak projectiveqc~channelk ancillak~isometries isometries~channelk',
    'cqc~aqcclean aqcclean~isometries cqc:hqc cqc~rigcontrol rigcontrol~mixedtoffoli rigcontrol~rigmodal rigmodal~rigv mixedtoffoli~pureqml pureqml~pbscontrol pbscontrol~colouredpbs cqc~polycontrol',
    'affine0>affine affine>polycontrol prime>polycontrol prime~qutrit prime~affine',
    'polycontrol:cvpassiveminimal exactqc:cvpassiveminimal cvfinitephoton~cvpassiveminimal cvpassiveminimal~cvvacuum cvvacuum:cvgaussian cvqpath~cvvacuum cvlagrangian~cvgaussian cvdiscard~cvlagrangian cvzwlifting~cvfinitephoton cvzwlifting~cvgaussian'
  ];
  const explanations={
    'cxr>cnot':'At each k ≥ 2 the larger dyadic alphabet adds X and a scalar. At k = 3 these are the two CNOT and T signatures.',
    'cnot>ct':'Only the k = 3 CNOT-dihedral language is meant here. X = H T⁴ H and conjugating CZ on the target by H gives CX.',
    'comfort~real':'The diagrammatic version allows computational ancillas and a scalar √2. The real Clifford circuit presentations keep fixed width.',
    'exactqc~ancillak':'Compare ordinary unitary equations with bounded equations that allow a workspace returned to its initial state.',
    'isometries~channelk':'Discard after an isometry gives a channel. Equality of channels can identify distinct isometries.',
    'ct:allzx':'A Clifford+T circuit translates to qubit ZX with π/4 constants. A derivation may pass through non-circuit diagrams.',
    'cqc~rigcontrol':'Compare presentation of qubit unitaries under control with the structural laws for control itself.',
    'rigcontrol~rigmodal':'The binary laws are used with additional matrix equations over the two-element field.',
    'mixedtoffoli~pureqml':'Compare reversible bit controls with a coherent quantum conditional. Their equality conventions differ.',
    'pureqml~pbscontrol':'Both support coherent branching. Compare the term language with path routing and a data register.',
    'prime~qutrit':'At p = 3 compare the uniform odd-prime presentation with the two qutrit presentations. Scalar conventions differ.',
    'exactqc:cvpassiveminimal':'The original QC proof translates n qubits to one photon in 2ⁿ modes. The translation uses passive optics.',
    'cvqpath~cvvacuum':'Weighted paths describe mode transformations. QPath concerns closed bosonic amplitudes while the vacuum calculus uses single-photon maps.',
    'cvzwlifting~cvgaussian':'Compare the Gaussian completeness theorem with lifting and amplitude calculations in Fock space.',
    'cvzwlifting~cvfinitephoton':'A finite cutoff in a proof differs from finite photon support of the sources and detectors.',
    'qubit>ct':'The Clifford generators are available using S = T² and Hadamards to exchange CX with CZ.',
    'rev>tofhad':'The Toffoli–Hadamard language adds H to X, CX and CCX.',
    'tofhad>ct':'The Toffoli gate has an exact Clifford+T implementation.',
    'allzx~cvgaussian':'Qubit and continuous-variable ZX use different state spaces and scalar conventions.',
    'pureqml~projectiveqc':'A phase applied to only one branch of a coherent conditional can have observable consequences.',
    'rigcontrol~realch':'Compare control as a constructor with a presentation that has just a fixed CH gate.',
    'realch~mixedtoffoli':'Compare control of H with control of a bit flip. CH need not be a permutation.'
  };
  const lookup=(pair)=>{
    const [a,b]=pair.split(/[>~:]/),type=pair.includes('>')?'inclusion':pair.includes(':')?'translation':'comparison';
    const old=[...pairs.values()].find(e=>e.type===type&&(
      (familyKey(e.a)===a&&familyKey(e.b)===b)||(type==='comparison'&&familyKey(e.a)===b&&familyKey(e.b)===a)));
    const why=explanations[pair]||old?.why;
    if(!why)throw new Error('Missing family explanation '+pair);
    return {a,b,type,why};
  };
  const edges=chosen.join(' ').split(' ').map(lookup);
  const positions={},dx=210,dy=94;
  grid.forEach((row,j)=>row.split(' ').forEach((id,i)=>{positions[id]=[dx*(i+.5),dy*(j+.5)]}));
  const view={
    title:'All families',headline:'Full map',positions,edges,topics,topic,labels:familyName,subfamilies,
    records:[...pairs.values()],lookup,width:dx*6,height:dy*grid.length,box:[80,24],
    intro:'Choose a family to compare results. Numbers show how many entries are grouped together.',
    note:'Arrows show inclusion under the stated assumptions. An encoding can change the number of wires or the meaning of equality. Dashed lines mark comparisons. Open a family to check each presentation’s scope.'
  };
  // Four non-local links run between rows and columns. Every other pair
  // occupies neighbouring cells.
  const bends={
    'superg:cs':[[480,94],[150,94]],
    'rev:integral':[[899,188],[360,188]],
    'ct:exactqc':[[420,260],[420,488]],
    'rigcontrol:mixedtoffoli':[[1050,397],[1050,264]]
  };
  for(const e of edges)e.bends=bends[e.a+':'+e.b];
  const layer={comparison:0,translation:1,inclusion:2};
  edges.sort((a,b)=>layer[a.type]-layer[b.type]);
  return view;
})();

function groupedDiagrams(){
  const result={all:mapOfFamilies};
  const source=familyViews.fragments;
  result.fragments={...source,labels:familyName,positions:Object.fromEntries(Object.entries(figPositions).map(([k,p])=>[familyKey(k),p])),
    edges:figEdges.map(e=>({...e,a:familyKey(e.a),b:familyKey(e.b)}))};
  // Each focused view is a short reading path through the same family pages.
  function chapter(key,rows,relations){
    const positions={};
    rows.forEach((r,j)=>r.split(' ').forEach((k,i)=>{if(k!=='-')positions[k]=[140+280*i,60+118*j]}));
    const edges=relations.split(' ').map(mapOfFamilies.lookup);
    result[key]={...familyViews[key],positions,edges,height:118*rows.length+2,labels:familyName};
  }
  chapter('across',['rev tofhad ct cnot','mixedtoffoli cqc exactqc projectiveqc','prime polycontrol cvpassiveminimal channelk','qutrit affine cvvacuum cvgaussian'],
    'rev>tofhad tofhad>ct cnot>ct rev>mixedtoffoli ct>exactqc exactqc:cqc exactqc:projectiveqc cqc~polycontrol prime>polycontrol prime~qutrit prime~affine affine>polycontrol polycontrol:cvpassiveminimal exactqc:cvpassiveminimal projectiveqc~channelk cvpassiveminimal~cvvacuum cvvacuum:cvgaussian');
  chapter('finite',['cxr cnot ct qubit','iwama rev tofhad real','cnotcat tofcat mixedtoffoli comfort'],
    'cxr>cnot cnot>ct qubit>ct real>qubit real>tofhad tofhad>ct rev>tofhad rev>mixedtoffoli iwama~rev iwama~cnotcat cnotcat~tofcat rev~tofcat comfort~real');
  chapter('qudits',['qutrit prime affine affine0','cqc polycontrol cvpassiveminimal -'],
    'prime~qutrit prime~affine affine0>affine prime>polycontrol affine>polycontrol cqc~polycontrol polycontrol:cvpassiveminimal');
  chapter('angles',['allzx ct exactqc projectiveqc','cvgaussian isometries ancillak channelk','- aqcclean cqc -'],
    'ct:allzx ct>exactqc exactqc:projectiveqc exactqc~ancillak projectiveqc~channelk ancillak~isometries cqc~aqcclean aqcclean~isometries allzx~cvgaussian');
  chapter('control',['realch mixedtoffoli pureqml pbscontrol','rigmodal rigcontrol cqc colouredpbs','rigv polycontrol hqc aqcclean'],
    'realch~mixedtoffoli rigcontrol~mixedtoffoli mixedtoffoli~pureqml pureqml~pbscontrol pbscontrol~colouredpbs cqc~rigcontrol rigcontrol~rigmodal rigmodal~rigv cqc:hqc cqc~polycontrol cqc~aqcclean');
  chapter('cv',['exactqc cvpassiveminimal polycontrol -','cvqpath cvvacuum cvfinitephoton cvzwlifting','cvdiscard cvlagrangian cvgaussian -'],
    'exactqc:cvpassiveminimal polycontrol:cvpassiveminimal cvfinitephoton~cvpassiveminimal cvpassiveminimal~cvvacuum cvqpath~cvvacuum cvvacuum:cvgaussian cvlagrangian~cvgaussian cvdiscard~cvlagrangian cvzwlifting~cvfinitephoton cvzwlifting~cvgaussian');
  result.angles.intro='Compare unitary equality, phase conventions and auxiliary wires. Each family page lists the bounds for its presentations.';
  result.finite.intro='Explore fixed gate alphabets, ordered wires and auxiliary bits. Select a family to compare its presentations.';
  result.cv.intro='Compare optical networks and continuous-variable models. Each family page separates the hypotheses of its results.';
  result.qudits.intro='Compare qutrit presentations and the odd-prime result at dimension three, then explore affine gates and value controls.';
  return result;
}

function subfamilyDetail(id){
  const f=mapOfFamilies.subfamilies[id];
  const related=mapOfFamilies.records.filter(e=>e.a===id||e.b===id).map(e=>{
    const other=e.a===id?e.b:e.a;
    return '<li><a href="'+familyNodes.get(other).href+'">'+esc(graphLabel(e))+'</a><p>'+esc(e.why)+'</p></li>';
  });
  el.innerHTML='<article class="sub research fg-detail"><div class="overline">'+esc(f.gates)+'</div><h1>'+esc(f.name)+'</h1>'+
    '<div class="fg-result"><div><h2>Circuit completeness</h2><p>'+esc(f.result)+'</p><div class="refs">'+
    '<a href="#papers/'+f.paper+'">'+esc(PAPERS[f.paper].short+' · '+f.theorem)+' ↗</a>'+
    (id==='affine0'?'<a href="#map/affine/3">Phase-affine result →</a>':'<a href="#compare/cnot">Compare the two minima →</a>')+
    '</div></div></div><h2>Connections</h2><ul>'+related.join('')+'</ul><div class="refs"><a href="#families/all/'+id+'?view=full">← Locate on the full map</a></div></article>';
}
function mapDrawing(view,layout=''){
  const nodes=Object.entries(view.positions).map(([id,[x,y]])=>{
    const n=circuitFamilies.get(id).items.length;
    return `<a href="${familyResultsURL(id,'all',layout)}" data-key="${id}" data-topic="${view.topic(id)}" class="fg-node fm-node"
      style="left:${100*x/view.width}%;top:${100*y/view.height}%"
      aria-label="${esc(familyName(id)+' · '+familyCount(id))}" title="${esc(familyName(id)+' · '+familyCount(id))}">
      <span>${esc(view.labels(id)).replaceAll('+','<wbr>+').replaceAll('–','–<wbr>')}</span>${n>1?'<b aria-hidden="true">'+n+'</b>':''}</a>`;
  }).join('');
  return `<div class="fm-port" tabindex="0" role="region" aria-label="Scroll through the circuit graph">
    <div class="fg-board fm-board" style="--fg-height:${view.height}">${graphConnectors(view)}${nodes}</div></div>`;
}
function renderFamilyMap(view,mode,tabs,focus){
  const list=mode==='list',nodes=Object.keys(view.positions);
  const links=Object.entries(graphRelation).map(([key,title])=>
    `<button class="fg-symbol fg-${key}" data-rel="${key}" aria-pressed="true" title="Show or hide ${title.toLowerCase()}s">${title}</button>`
  ).join('');
  const topics=Object.entries(view.topics).map(([key,title])=>
    `<button data-topic="${key}" aria-pressed="false" title="Highlight ${title}">${title}</button>`
  ).join('');
  el.innerHTML=`<article class="fg-page fm-page">
    ${graphHeader(tabs,true)}
    <div class="fm-summary"><strong>${nodes.length} families</strong>
    <p>${list?'Follow a link to read the result.':view.intro}</p>
    <div class="fg-options"><a href="#families/all?view=full" ${list?'':'aria-current="true"'}>Map</a><a href="#families?view=list" ${list?'aria-current="true"':''}>List</a></div></div>
    ${list?graphList(view,'all'):`<section class="fm-panel">
      <div class="fm-bar">
        <div class="fm-controls">
          <div class="fm-types" role="group" aria-label="Visible connections">${links}</div>
          <div class="fm-zoom" role="group" aria-label="Map size">
            <button type="button" id="fm-out" aria-label="Zoom out">−</button>
            <button type="button" id="fm-fit" title="Show the whole map">Fit</button>
            <button type="button" id="fm-in" aria-label="Zoom in">+</button>
            <button type="button" id="fm-reset">Reset</button>
          </div>
        </div>
        <details class="fc-topics"><summary>Highlight a topic</summary><div class="fm-topics" role="group" aria-label="Highlight a topic">${topics}</div></details>
        <div id="fg-hint" class="fm-hint"><span class="fm-wide">Select a family for results. Hover over a line to read the connection.</span><span class="fm-small">Swipe to explore. Tap a line to read the connection.</span></div>
      </div>
      ${mapDrawing(view,'full')}
    </section>`}
    <p class="fg-note">${esc(view.note)}</p>
    <div class="refs"><a href="#families/fragments">EquaCert · Figure 2 →</a><a href="#map">Completeness by width →</a><a href="#theories">Theory index →</a><button class="btn" id="fg-copy">${icon('link')} Copy graph link</button></div>
  </article>`;
  $('#fg-copy').onclick=copyLink;
  bindGraphSearch('all',list?'list':'full');
  if(!list)return bindDiagram(view,Object.hasOwn(view.positions,focus)?focus:null);
}
function bindMapTools(port,board,resetTrace){
  const form=$('.fm-panel'),hint=$('#fg-hint'),intro=hint.innerHTML;
  const topics=[...form.querySelectorAll('button[data-topic]')],types=[...form.querySelectorAll('[data-rel]')];
  const nodes=[...board.querySelectorAll('[data-key]')],edges=[...board.querySelectorAll('[data-edge]')];
  const view=mapOfFamilies;
  let active='';
  function highlight(topic){
    active=topic;
    resetTrace();
    for(const button of topics)button.setAttribute('aria-pressed',button.dataset.topic===topic);
    for(const n of nodes)n.classList.toggle('fm-dim',!!topic&&n.dataset.topic!==topic);
    for(const g of edges){
      const e=view.edges[+g.dataset.edge];
      g.classList.toggle('fm-dim',!!topic&&view.topic(e.a)!==topic&&view.topic(e.b)!==topic);
    }
    const selected=nodes.filter(n=>n.dataset.topic===topic);
    if(!selected.length){delete hint.dataset.instruction;hint.innerHTML=intro;return}
    hint.dataset.instruction='<strong>'+esc(view.topics[topic])+'</strong> · '+selected.length+' families highlighted. Select the topic again to clear.';
    hint.innerHTML=hint.dataset.instruction;
    const xs=selected.map(n=>n.offsetLeft),ys=selected.map(n=>n.offsetTop);
    const middle=array=>(Math.min(...array)+Math.max(...array))/2;
    port.scrollLeft=middle(xs)-port.clientWidth/2;
    const target=board.getBoundingClientRect().top+middle(ys);
    const head=$('.fm-bar').offsetHeight;
    const span=Math.max(...ys)-Math.min(...ys);
    if(target+span/2>window.innerHeight-40||target-span/2<head+40)window.scrollBy(0,target-(window.innerHeight+head)/2);
  }
  for(const button of topics)button.onclick=()=>highlight(active===button.dataset.topic?'':button.dataset.topic);
  for(const button of types)button.onclick=()=>{
    const visible=button.getAttribute('aria-pressed')!=='true';
    button.setAttribute('aria-pressed',visible);
    for(const g of edges)if(g.classList.contains('fg-'+button.dataset.rel))g.classList.toggle('fm-off',!visible);
    resetTrace();
  };
  function scale(width){
    const center=board.offsetWidth<=port.clientWidth ? 0.5 : (port.scrollLeft+port.clientWidth/2)/board.offsetWidth;
    board.style.width=width?width+'px':'';
    port.scrollLeft=board.offsetWidth*center-port.clientWidth/2;
  }
  $('#fm-in').onclick=()=>scale(Math.min(2600,Math.round(board.offsetWidth*1.25)));
  $('#fm-out').onclick=()=>scale(Math.max(port.clientWidth,Math.round(board.offsetWidth/1.25)));
  $('#fm-fit').onclick=()=>{
    const room=window.innerHeight-$('.fm-bar').offsetHeight-24;
    scale(Math.min(port.clientWidth,Math.max(300,Math.floor(room*view.width/view.height))));
    form.scrollIntoView({block:'start'});
  };
  $('#fm-reset').onclick=()=>{
    scale(0);port.scrollLeft=0;
    for(const b of types)b.setAttribute('aria-pressed',true);
    for(const g of edges)g.classList.remove('fm-off');
    highlight('');form.scrollIntoView({block:'start'});
  };
  form.onkeydown=e=>{if(e.key==='Escape')highlight('')};
}
