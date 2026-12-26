'use strict';
// A single result can occur in several chapters. Use the same key here so
// opening a node always leads to the same theorem, rule set or source.
const mapOfFamilies = (() => {
  const subfamilies={
    affine0:{name:'Affine qudits',gates:'Prime dimensions · no phases',status:'All widths',paper:'affine',theorem:'Theorem 1',
      result:'For prime local dimension, the affine presentation is complete at arbitrary width. It describes reversible affine transformations of the basis labels. The phase-affine extension in Theorem 2 also permits diagonal phases.'},
    cxt:{name:'CNOT+T',gates:'CX, T · no X',status:'All widths',paper:'acr',theorem:'Remark 3.7',
      result:'Amy, Chen and Ross retain eight of their thirteen equations for CNOT and T alone. This is the k = 3 case of the dyadic family without X. Makary later proved that seven equations suffice and are necessary.'},
    cxr:{name:'CNOT+Rₖ',gates:'CX, Rₖ · k ≥ 2',status:'Minimum size',paper:'dyadic',theorem:'Theorem 1.1',
      result:'For Rₖ = diag(1, exp(2πi/2ᵏ)), the minimum number of equations for CNOT and Rₖ is k + 4 at each integer k ≥ 2. This assumes structural wire permutations, exact phases and no ancillas. Adding X and the matching scalar changes the minimum to k + 8.'}
  };
  for(const [id,f] of Object.entries(subfamilies))familyNodes.set(id,{...f,href:'#fragment/'+id,kind:'paper'});
  Object.assign(familyNodes.get('dyadic'),{name:'Dyadic CNOT-dihedral+X',gates:'CX, Rₖ, X, ζ'});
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
    const {a,b,type}=parseRelation(pair);
    add(a,b,type,why);
  }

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
    'cnotcat~comfort comfort~real cnotcat>tofcat iwama~cnotcat iwama~rev rev:tofcat',
    'ct>exactqc ct:allzx exactqc↠projectiveqc exactqc:cqc exactqc>polycontrol exactqc~ancillak projectiveqc>channelk isometries>ancillak isometries:channelk',
    'cqc>aqcclean aqcclean~isometries cqc:hqc cqc~rigcontrol rigcontrol~mixedtoffoli rigcontrol~rigmodal rigmodal~rigv mixedtoffoli~pureqml pureqml~pbscontrol pbscontrol~colouredpbs cqc~polycontrol',
    'affine0>affine affine>polycontrol prime>polycontrol prime~qutrit prime~affine',
    'polycontrol:cvpassiveminimal exactqc:cvpassiveminimal cvpassiveminimal:cvfinitephoton cvpassiveminimal>cvvacuum cvvacuum:cvgaussian cvqpath~cvvacuum cvlagrangian~cvgaussian cvdiscard~cvlagrangian cvzwlifting~cvfinitephoton cvzwlifting~cvgaussian'
  ];
  const scopes={'cnot>ct':'k = 3','exactqc>polycontrol':'d = 2'};
  const explanations={
    'integral>imaginary':'Use the base Integral gates. F² = iH converts Z-type gates to X-type gates by conjugation. Two copies give −H⊗H, and F⁴ supplies the minus sign.',
    'integral>tofhad':'Implement K = H⊗H with two single Hadamards. On three qubits the base group W(E₈) precedes the repaired extension with CCZ and negatively controlled K.',
    'integral>gaussian':'Let W = ωH. Conjugation by W exchanges X and Z on the target. For the base Integral gate K, use −i(W⊗W) = H⊗H since W² = iI.',
    'tofhad>fullreal':'Conjugate Z, CZ and CCZ by H on the target to get X, CX and CCX. The Real family also includes CH.',
    'tofhad>superg':'Use Z = S². Conjugate Z, CZ and CCZ by H on their targets to obtain X, CX and CCX.',
    'gaussian>superg':'Ordinary H and S give (HS)³ = ωI on a positive width. This supplies the phase in ωH exactly.',
    'realch>fullreal':'The Real gate set keeps H, Z, CZ and CH and adds CCZ.',
    'real>tofhad':'Conjugating X and CX by H on the target gives Z and CZ. The sign follows from (XZ)² = −I on a positive width.',
    'gaussian>bscs':'CS² = CZ. Conjugation by ωH on the target gives CX. Applying CS on (a,b), (a,c) and CS† on (a,b ⊕ c) gives CCZ after undoing the parity.',
    'superg>cs':'CS² gives CZ. Apply CS to (a,b) and (a,c), then CS† to (a,b ⊕ c). Undo the parity computation to leave exactly the CCZ sign.',
    'bscs>cs':'With ordinary H and a free scalar ω we can form ωH. The scaled presentation has i but no free ω, whose value lies outside ℤ[1/2,i].',
    'cs>ct':'S = T² and (HS)³ = ωI. Use T on both bits and T† on their parity, then undo the parity computation. The net phase is i raised to ab, giving CS.',
    'qubit>superg':'Adjoin CCZ to H, S and CZ. Conjugate the target by H to exchange CZ with CX.',
    'imaginary>ct':'Let B = SHTHS†. Then BZB† = H and F = ωBSB†, where S = T² and (HS)³ = ωI. The remaining gates Z, CZ and CCZ are also exact.',
    'fullreal>ct':'For B = SHTHS† we have BZB† = H. Conjugating CZ by B on the target gives CH. Parity phases give CCZ.',
    'superg>ct':'T² gives S. Parity phases implement CS and then CCZ with no extra wires.',
    'cxr>cnot':'Keep the same k ≥ 2. Add X and the scalar exp(2πi/2ᵏ). Only the k = 3 row here uses T.',
    'rev>integral':'A total bit permutation acts unitarily on basis states. The base Integral gate set keeps X, CX and CCX and adds H⊗H.',
    'iwama~cnotcat':'Lafont’s linear circuits use CX and SWAP. Adding bit preparation and tests extends them to partial affine maps. Iwama’s nonlinear oracles need not be affine.',
    'iwama~rev':'Lafont’s linear gates are available using CX and swaps. Iwama’s oracles can use more controls and workspace than the fixed X, CX, CCX family.',
    'isometries:channelk':'For an isometry V and an environment E, take ρ ↦ Tr_E(VρV†). V and −V give the same channel.',
    'mixedtoffoli~pureqml':'Compare bit permutations with the typed isometries of pure QML. Their equalities agree on permutations after linear extension.',
    'exactqc:cvpassiveminimal':'Encode the whole n-qubit register as one photon in 2ⁿ modes. Separate dual-rail qubits use n photons in 2n modes. Parallel optical maps combine by direct sum.',
    'cvqpath~cvvacuum':'Path represents arbitrary mode matrices. LOᵥ gives single-photon contractions. The QPath theorem concerns complex amplitudes of closed number-state diagrams.',
    'cvzwlifting~cvgaussian':'Compare Fock-space lifting with Gaussian results. GSA⁺ and multimode Gaussian ZX ignore nonzero global scalars. The one-mode ZX chain result ignores global phase only.',
    'affine0>affine':'At fixed prime p, affine gates have zero phase polynomial. Add linear phases at every prime, quadratic phases for odd p and cubic phases for p ≥ 5.',
    'affine>polycontrol':'Set d = p. Value controls implement every unitary. The source allows linear phases at every prime, quadratic phases for odd p and cubic phases for p ≥ 5.',
    'exactqc>polycontrol':'At d = 2 a control on 1 turns a scalar phase into P(θ). Then X = HP(π)H and controlling X gives CX. Both languages express all qubit unitaries.',
    'comfort~real':'The diagrammatic version allows computational ancillas and a scalar √2. The real Clifford circuit presentations keep fixed width.',
    'exactqc~ancillak':'Compare ordinary unitary equations with bounded equations that allow a workspace returned to its initial state.',
    'ct:allzx':'A Clifford+T circuit translates to qubit ZX with π/4 constants. A derivation may pass through non-circuit diagrams.',
    'cqc~rigcontrol':'Compare presentation of qubit unitaries under control with the structural laws for control itself.',
    'rigcontrol~rigmodal':'The binary laws are used with additional matrix equations over the two-element field.',
    'pureqml~pbscontrol':'Both support coherent branching. Compare the term language with path routing and a data register.',
    'prime~qutrit':'At p = 3 compare the uniform odd-prime presentation with the two qutrit presentations. Scalar conventions differ.',
    'cvzwlifting~cvfinitephoton':'A finite cutoff in a proof differs from finite photon support of the sources and detectors.',
    'qubit>ct':'The Clifford generators are available using S = T² and Hadamards to exchange CX with CZ.',
    'rev>tofhad':'Toffoli+H adds H to X, CX and CCX.',
    'tofhad>ct':'The Toffoli gate has an exact Clifford+T implementation.',
    'allzx~cvgaussian':'Qubit and continuous-variable ZX use different state spaces and scalar conventions.',
    'realch~mixedtoffoli':'Compare control of H with control of a bit flip. CH need not be a permutation.'
  };
  const lookup=(pair)=>{
    const {a,b,type}=parseRelation(pair);
    const old=[...pairs.values()].find(e=>e.type===type&&(
      (familyKey(e.a)===a&&familyKey(e.b)===b)||(type==='comparison'&&familyKey(e.a)===b&&familyKey(e.b)===a)));
    const why=explanations[pair]||old?.why;
    if(!why)throw new Error('Missing family explanation '+pair);
    return {a,b,type,why,scope:scopes[pair]};
  };
  const edges=chosen.join(' ').split(' ').map(lookup);
  const positions={},dx=210,dy=94;
  grid.forEach((row,j)=>row.split(' ').forEach((id,i)=>{positions[id]=[dx*(i+.5),dy*(j+.5)]}));
  const view={
    title:'All families',headline:'Full map',positions,edges,topics,topic,labels:familyName,subfamilies,
    records:[...pairs.values()],lookup,width:dx*6,height:dy*grid.length,box:[80,24],
    intro:'Choose a family to compare results. Numbers show how many entries are grouped together.',
    note:'Inclusion preserves the source operations under the stated conditions. Translation changes the representation. The quotient forgets global phase. Dashed lines compare families. Completeness needs its own proof.'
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
  const layer={comparison:0,translation:1,quotient:1,inclusion:2};
  edges.sort((a,b)=>layer[a.type]-layer[b.type]);
  return view;
})();

function groupedDiagrams(){
  const result={all:mapOfFamilies};
  const source=familyViews.fragments;
  result.fragments={...source,labels:familyName,positions:Object.fromEntries(Object.entries(figPositions).map(([k,p])=>[familyKey(k),p])),
    edges:figEdges.map(e=>({...mapOfFamilies.lookup(familyKey(e.a)+'>'+familyKey(e.b)),bends:e.bends}))};
  // Each focused view is a short reading path through the same family pages.
  function chapter(key,rows,relations){
    const positions={};
    rows.forEach((r,j)=>r.split(' ').forEach((k,i)=>{if(k!=='-')positions[k]=[140+280*i,60+118*j]}));
    const edges=relations.split(' ').map(mapOfFamilies.lookup);
    result[key]={...familyViews[key],positions,edges,height:118*rows.length+2,labels:familyName};
  }
  chapter('across',['rev tofhad ct cnot','mixedtoffoli cqc exactqc projectiveqc','prime polycontrol cvpassiveminimal channelk','qutrit affine cvvacuum cvgaussian'],
    'rev>tofhad tofhad>ct cnot>ct rev>mixedtoffoli ct>exactqc exactqc:cqc exactqc↠projectiveqc cqc~polycontrol prime>polycontrol prime~qutrit prime~affine affine>polycontrol polycontrol:cvpassiveminimal exactqc:cvpassiveminimal projectiveqc>channelk cvpassiveminimal>cvvacuum cvvacuum:cvgaussian');
  chapter('finite',['cxr cnot ct qubit','iwama rev tofhad real','cnotcat tofcat mixedtoffoli comfort'],
    'cxr>cnot cnot>ct qubit>ct real>qubit real>tofhad tofhad>ct rev>tofhad rev>mixedtoffoli iwama~rev iwama~cnotcat cnotcat>tofcat rev:tofcat comfort~real');
  chapter('qudits',['qutrit prime affine affine0','cqc polycontrol cvpassiveminimal -'],
    'prime~qutrit prime~affine affine0>affine prime>polycontrol affine>polycontrol cqc~polycontrol polycontrol:cvpassiveminimal');
  chapter('angles',['allzx ct exactqc projectiveqc','cvgaussian isometries ancillak channelk','- aqcclean cqc -'],
    'ct:allzx ct>exactqc exactqc↠projectiveqc exactqc~ancillak projectiveqc>channelk isometries>ancillak cqc>aqcclean aqcclean~isometries allzx~cvgaussian');
  chapter('control',['realch mixedtoffoli pureqml pbscontrol','rigmodal rigcontrol cqc colouredpbs','rigv polycontrol hqc aqcclean'],
    'realch~mixedtoffoli rigcontrol~mixedtoffoli mixedtoffoli~pureqml pureqml~pbscontrol pbscontrol~colouredpbs cqc~rigcontrol rigcontrol~rigmodal rigmodal~rigv cqc:hqc cqc~polycontrol cqc>aqcclean');
  chapter('cv',['exactqc cvpassiveminimal polycontrol -','cvqpath cvvacuum cvfinitephoton cvzwlifting','cvdiscard cvlagrangian cvgaussian -'],
    'exactqc:cvpassiveminimal polycontrol:cvpassiveminimal cvpassiveminimal:cvfinitephoton cvpassiveminimal>cvvacuum cvqpath~cvvacuum cvvacuum:cvgaussian cvlagrangian~cvgaussian cvdiscard~cvlagrangian cvzwlifting~cvfinitephoton cvzwlifting~cvgaussian');
  result.angles.intro='Compare unitary equality, phase conventions and auxiliary wires. Each family page lists the bounds for its presentations.';
  result.finite.intro='Explore fixed gate alphabets, ordered wires and auxiliary bits. Select a family to compare its presentations.';
  result.cv.intro='Compare optical networks and continuous-variable models. Each family page separates the hypotheses of its results.';
  result.qudits.intro='Compare qutrit presentations and the odd-prime result at dimension three, then explore affine gates and value controls.';
  return result;
}

function subfamilyDetail(id){
  const f=mapOfFamilies.subfamilies[id];
  el.innerHTML='<article class="sub research fg-detail"><div class="overline">'+esc(f.gates)+'</div><h1>'+esc(f.name)+'</h1>'+
    '<div class="fg-result"><div><h2>Circuit completeness</h2><p>'+esc(f.result)+'</p><div class="refs">'+
    '<a href="#papers/'+f.paper+'">'+esc(PAPERS[f.paper].short+' · '+f.theorem)+' ↗</a>'+
    (id==='cxt'?refLink('dyadic',1,'Makary · Theorem 1.1'):'')+
    '</div></div></div><div class="refs"><a href="#families/all/'+id+'?view=full">← Locate on the full map</a></div></article>';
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
    ${graphNotes(view)}
    <div class="refs"><a href="#families/fragments">Clifford+T fragments →</a><a href="#map">Completeness by width →</a><a href="#theories">Theory index →</a></div>
  </article>`;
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
