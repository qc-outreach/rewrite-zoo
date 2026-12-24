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

  const grid=[
    'cxr cxt selinger qubit real stabilizer iwama lafont',
    'dyadic acr makqubit makreal imaginary comfort cnotcat tofcat',
    'bst cnot superg ct tofhad integral rev mixedtoffoli',
    'normal cs gaussian fullreal realch rigdiscrete rigperm rigmodal',
    '- bscs qceulerlimit signaturewidth controlledonewire rigcontrol quantumcase pbscontrol',
    'cutoff alternativeqc projectiveqc qcwidth cqc controlledprop pureqml colouredpbs',
    'linearzx channelbounded ancillabounded exactqc ccqc controlbases rigunitary channelcontrol',
    'channelk thesisextensions ancillak qcsimplified aqcclean hqc eqcdcontrol rigv',
    'mixedtransfer channeluniversal isometries qcoriginal polycontrol prime li qutrit',
    'allzx measuredterms cvpaths cvvacuum cvpprs cvpassiveminimal affine affine0',
    'cvonemode cvzxgaussian cvgaussian cvlagrangian cvheurtel cvfinitephoton - -',
    '- cvfockapplications cvclassical cvdiscard cvqpath cvzwlifting - -'
  ];
  const topics={qubit:'Qubits',bits:'Bits',angles:'Angles & channels',control:'Control',qudits:'Qudits',cv:'Optics & CV'};
  function topic(id){
    if(['qutrit','li','prime','affine0','affine','polycontrol'].includes(id))return 'qudits';
    if(['iwama','lafont','rev','mixedtoffoli','cnotcat','tofcat'].includes(id))return 'bits';
    if(id==='cvheurtel')return 'cv';
    if(id==='realch')return 'qubit';
    const kind=familyNodes.get(id).kind;
    return Object.hasOwn(topics,kind)?kind:'qubit';
  }
  const short={
    makreal:'Real Clifford · CZ',makqubit:'Clifford · CZ',qubit:'Clifford · CX',real:'Real Clifford · CX',
    acr:'CNOT + T + X',dyadic:'CNOT + Rₖ + X + ζ',rev:'X, CX, CCX',gaussian:'Gaussian qubits',
    normal:'1-qubit Clifford+T',bst:'2-qubit Clifford+T',selinger:'Adjacent Clifford',
    controlledonewire:'One controlled target',qcwidth:'Axiom width bound',
    ancillabounded:'QC / QC′ ancillas',channelbounded:'QC / QC′ channels',
    cvpassiveminimal:'Passive optics',cvfinitephoton:'Finite photons',cvvacuum:'Vacuum optics'
  };
  const labels=id=>short[id]||familyNodes.get(id).label||familyNodes.get(id).name;
  const positions={},dx=160,dy=84;
  grid.forEach((row,j)=>row.split(' ').forEach((id,i)=>{
    if(id!=='-')positions[id]=[dx*(i+.5),dy*(j+.5)];
  }));
  const edges=[...pairs.values()];
  const view={
    title:'All families',headline:'Full map',positions,edges,topics,topic,labels,subfamilies,
    width:dx*8,height:dy*grid.length,box:[62,23],
    intro:'Select a node for its result. Follow a line to see how two results are related.',
    note:'An inclusion compares what the circuits can express, at the same width and local dimension. A translation may change the encoding or equality convention. Dashed lines compare related results. Each completeness claim depends on its own gates and proof language.'
  };
  routeMap(view,dx,dy);
  // Paint arrowheads above the comparison lines wherever the paths cross.
  const layer={comparison:0,translation:1,inclusion:2};
  edges.sort((a,b)=>layer[a.type]-layer[b.type]);
  return view;
})();

// Neighbours join directly. Route longer edges along the gaps on the board.
// Use separate lanes so a connection never runs behind an unrelated label.
function routeMap(view,dx,dy){
  const lanes=[],gap=7;
  const {positions:p}=view;
  const distance=e=>Math.max(Math.abs(p[e.a][0]-p[e.b][0])/dx,Math.abs(p[e.a][1]-p[e.b][1])/dy);
  for(const e of view.edges.filter(e=>distance(e)>1).sort((a,b)=>distance(b)-distance(a))){
    const [x,y]=p[e.a],[u,v]=p[e.b],sx=Math.sign(u-x),sy=Math.sign(v-y);
    const routes=[];
    // One or two shared corridors. A short diagonal at either end keeps
    // different lines from meeting the same port.
    for(const a of [-1,1])for(const offset of [0,-gap,gap,-2*gap,2*gap]){
      if(Math.abs(x-u)<=dx){
        const X=x+(sx||a)*dx/2+offset;
        routes.push([[X,y+sy*24],[X,v-sy*24]]);
      }
      if(Math.abs(y-v)<=dy){
        const Y=y+(sy||a)*dy/2+offset;
        routes.push([[x+sx*40,Y],[u-sx*40,Y]]);
      }
    }
    if(x!==u&&y!==v)for(const d of [0,-gap,gap])for(const f of [0,-gap,gap]){
      const A=x+sx*dx/2+d,B=v-sy*dy/2+f,C=u-sx*dx/2+d,D=y+sy*dy/2+f;
      if(Math.abs(y-v)>dy)routes.push([[A,y+sy*24],[A,B],[u-sx*40,B]]);
      if(Math.abs(x-u)>dx)routes.push([[x+sx*40,D],[C,D],[C,v-sy*24]]);
    }
    let score=Infinity;
    for(const r of routes){
      let cost=r.length*2;
      for(let i=1;i<r.length;i++){
        const [X,Y]=r[i-1],[U,V]=r[i];
        cost+=Math.abs(X-U)/dx+Math.abs(Y-V)/dy;
        const axis=X===U?0:1,t=axis===0?X:Y,lo=Math.min(r[i-1][1-axis],r[i][1-axis]),hi=Math.max(r[i-1][1-axis],r[i][1-axis]);
        if(t<8||t>(axis===0?view.width:view.height)-8)cost+=1000;
        for(const lane of lanes){
          if(lane.axis===axis&&t===lane.t&&lo<lane.hi+6&&hi>lane.lo-6)cost+=500;
          if(lane.axis!==axis&&t>lane.lo&&t<lane.hi&&lane.t>lo&&lane.t<hi)cost+=1;
        }
      }
      if(cost<score){e.bends=r;score=cost}
    }
    for(let i=1;i<e.bends.length;i++){
      const A=e.bends[i-1],B=e.bends[i],axis=A[0]===B[0]?0:1;
      lanes.push({axis,t:A[axis],lo:Math.min(A[1-axis],B[1-axis]),hi:Math.max(A[1-axis],B[1-axis])});
    }
  }
  // Separate ports at busy junctions. Keep each bend in the same corridor
  // as the automatically routed path, moving the end nearest the node.
  const ends={
    'cqc-ancillak':[[-87,-15]], 'cqc-polycontrol':[[-80,12],[-80,-16]],
    'exactqc-qcoriginal':[null,[-80,-8]],
    'bst-ct':[null,[-17,-42]], 'mixedtoffoli-tofhad':[null,[14,-42]],
    'ct-linearzx':[[-87,12]], 'ct-exactqc':[[-80,26]],
    'linearzx-allzx':[[-72,14],[-72,-14]], 'rigmodal-rigv':[[72,14],[72,-14]],
    'exactqc-polycontrol':[[92,14],[-68,-42]]
  };
  for(const e of view.edges){
    const ports=ends[e.a+'-'+e.b];
    if(!ports)continue;
    ports.forEach((offset,i)=>{
      if(!offset)return;
      const [x,y]=p[i?e.b:e.a];
      e.bends[i?e.bends.length-1:0]=[x+offset[0],y+offset[1]];
    });
    if(e.a==='exactqc'&&e.b==='polycontrol')e.bends.push([p[e.b][0]-12,p[e.b][1]-dy/2]);
  }
}
function subfamilyDetail(id){
  const f=mapOfFamilies.subfamilies[id];
  const related=mapOfFamilies.edges.filter(e=>e.a===id||e.b===id).map(e=>{
    const other=e.a===id?e.b:e.a;
    return '<li><a href="'+familyNodes.get(other).href+'">'+esc(graphLabel(e))+'</a><p>'+esc(e.why)+'</p></li>';
  });
  el.innerHTML='<article class="sub research fg-detail"><div class="overline">'+esc(f.gates)+'</div><h1>'+esc(f.name)+'</h1>'+
    '<div class="fg-result"><div><h2>Circuit completeness</h2><p>'+esc(f.result)+'</p><div class="refs">'+
    '<a href="#papers/'+f.paper+'">'+esc(PAPERS[f.paper].short+' · '+f.theorem)+' ↗</a>'+
    (id==='affine0'?'<a href="#map/affine/3">Phase-affine result →</a>':'<a href="#compare/cnot">Compare the two minima →</a>')+
    '</div></div></div><h2>Connections</h2><ul>'+related.join('')+'</ul><div class="refs"><a href="#families/all/'+id+'">← Locate on the full map</a></div></article>';
}
function mapDrawing(view){
  const nodes=Object.entries(view.positions).map(([id,[x,y]])=>{
    const f=familyNodes.get(id);
    return `<a href="${f.href}" data-key="${id}" data-topic="${view.topic(id)}" class="fg-node fm-node"
      style="left:${100*x/view.width}%;top:${100*y/view.height}%"
      aria-label="${esc(graphName(id)+' · '+f.gates+' · '+f.status)}" title="${esc(f.name+' · '+f.gates+' · '+f.status)}">
      <span>${esc(view.labels(id)).replaceAll('+','<wbr>+').replaceAll('–','–<wbr>')}</span></a>`;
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
    ${graphHeader(tabs)}
    <div class="fm-summary"><strong>${nodes.length} nodes · ${view.edges.length} connections</strong>
    <p>${list?'Follow a link to read the result.':view.intro}</p>
    <div class="fg-options"><a href="#families" ${list?'':'aria-current="true"'}>Map</a><a href="#families?view=list" ${list?'aria-current="true"':''}>List</a></div></div>
    ${list?graphList(view):`<section class="fm-panel">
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
        <div class="fm-topics" role="group" aria-label="Highlight a topic">${topics}</div>
        <div id="fg-hint" class="fm-hint"><span class="fm-wide">Choose a colour to highlight a topic. Use the line controls to show or hide connections.</span><span class="fm-small">Swipe across the map or choose a topic above.</span></div>
      </div>
      ${mapDrawing(view)}
    </section>`}
    <p class="fg-note">${esc(view.note)}</p>
    <div class="refs"><a href="#families/fragments">EquaCert · Figure 2 →</a><a href="#map">Completeness by width →</a><a href="#theories">Theory index →</a><button class="btn" id="fg-copy">${icon('link')} Copy graph link</button></div>
  </article>`;
  $('#fg-copy').onclick=copyLink;
  bindGraphSearch('all');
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
    hint.dataset.instruction='<strong>'+esc(view.topics[topic])+'</strong> · '+selected.length+' nodes highlighted. Select the colour again to clear.';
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
