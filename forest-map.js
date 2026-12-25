'use strict';
// The four entrances describe wires. A diagram illustrates a selection of
// models. The expandable index keeps the other results within reach.
const forestMap=(()=>{
  const models={
    classical:{name:'Classical circuits',hint:'Bits · CNOT & Toffoli',path:'forest/classical',groups:[
      ['Bit circuits','iwama rev mixedtoffoli cnotcat tofcat']
    ]},
    qubits:{name:'Qubit circuits',path:'tree',groups:[
      ['Discrete gate sets','qubit real ct cnot cxr cs bscs realch tofhad integral fullreal imaginary gaussian superg'],
      ['Arbitrary angles','exactqc projectiveqc cqc hqc'],
      ['Preparation, ancillas and discard','isometries ancillak aqcclean channelk'],
      ['Diagrams and control','comfort allzx rigv pureqml'],
      ['Related binary models','rigcontrol rigmodal']
    ]},
    qudits:{name:'Qudit circuits',hint:'Qutrits · Higher dimensions',path:'forest/qudits',groups:[
      ['Finite dimensions','affine0 affine qutrit prime polycontrol']
    ]},
    optics:{name:'Optical & CV circuits',hint:'Photons · Bosonic modes',path:'forest/optics',groups:[
      ['Linear optics','cvpassiveminimal cvvacuum cvfinitephoton cvqpath'],
      ['Continuous variables and Fock space','cvgaussian cvlagrangian cvdiscard cvzwlifting'],
      ['Coherent routing','pbscontrol colouredpbs']
    ]}
  };
  // Only reversible bit maps lift as permutations. The optical examples
  // encode one register in the single-photon subspace.
  const bridges=[
    ['classical','qubits','Reversible embedding','|x⟩ ↦ |f(x)⟩',
      'A reversible bit circuit permutes bit strings. Apply that permutation to the computational basis and extend it linearly. For example, a classical controlled bit flip becomes the qubit CNOT. This construction requires a total permutation. A test that can fail gives a partial map.'],
    ['qubits','qudits','From 2 to d levels','|0⟩, |1⟩, …, |d − 1⟩',
      'A qubit is a qudit with d = 2. The shift X adds 1 modulo d, giving the bit flip at d = 2. The dimension can change which rules hold. Results stated for odd primes exclude d = 2.'],
    ['qudits','optics','Single-photon encoding','|j⟩ ↦ one photon in mode j',
      'Use d modes for one d-level system. A phase shifter on mode j changes the phase of exactly that basis state. Encoding an entire register of n qudits this way takes one photon in dⁿ modes.'],
    ['qubits','optics','Dual-rail encoding','|0⟩ ↦ |10⟩     |1⟩ ↦ |01⟩',
      'A single photon occupies one of two modes. A phase shifter on the second mode implements the qubit gate P(θ). For one qubit this is the two-mode case of single-photon encoding. Encoding n qubits separately uses n photons in 2n modes. Encoding the whole register in one photon takes 2ⁿ modes.']
  ];
  const href=key=>'#families/'+models[key].path;
  function tree(key){
    const m=models[key];
    const hint=key==='qubits'
      ? '<a href="#families/tree">Clifford + T</a> · <a href="#families/forest/angles">Arbitrary angles</a>'
      : esc(m.hint);
    return `<div class="ff-tree ff-${key}">
      <a class="ff-title" href="${href(key)}">${esc(m.name)}<span aria-hidden="true"> ›</span></a>
      <span class="ff-hint">${hint}</span>
    </div>`;
  }
  function bridge([from,to,name],i){
    const description=models[from].name+' to '+models[to].name+' via '+name;
    return `<button class="ff-bridge ff-b${i}" type="button" popovertarget="ff-info-${i}" aria-label="${esc(description)}">
      <span>${esc(name)}</span><i aria-hidden="true"></i>
    </button>`;
  }
  function info([from,to,name,example,why],i){
    return `<div class="ff-info" id="ff-info-${i}" role="dialog" aria-labelledby="ff-rel-${i}" popover>
      <button type="button" aria-label="Close" popovertarget="ff-info-${i}" popovertargetaction="hide">×</button>
      <p class="ff-pair"><a href="${href(from)}">${esc(models[from].name)}</a> → <a href="${href(to)}">${esc(models[to].name)}</a></p>
      <h2 id="ff-rel-${i}">${esc(name)}</h2>
      <p class="ff-math">${esc(example)}</p><p>${esc(why)}</p>
    </div>`;
  }
  function landing(){
    // Trunk positions refer to the uncut 16:9 morning panorama.
    const pins=[[187,510],[537,547],[890,555],[1412,515]].map(([x,y],i)=>{
      const end=200+400*i;
      return `<path d="M${x} ${y} C${x} 576 ${end} 541 ${end} 576"/><circle cx="${x}" cy="${y}" r="9"/><circle cx="${x}" cy="${y}" r="3" fill="currentColor"/>`;
    }).join('');
    return `<section class="ff-forest" aria-labelledby="ff-title">
      <div class="ff-scene">
        <picture aria-hidden="true">
          <source type="image/avif" media="(min-width:1800px), (min-width:900px) and (min-resolution:1.5dppx)" srcset="forest-morning-3840.avif">
          <img src="forest-morning-2048.webp" srcset="forest-morning-1280.webp 1280w, forest-morning-2048.webp 2048w" sizes="100vw" alt="" width="2048" height="1152" fetchpriority="high">
        </picture>
        <div class="ff-intro"><h1 id="ff-title">Circuit family forest</h1>
          <p>The four views overlap. Explore how the models connect and where completeness has been proved.</p>
          <a href="#families/all">Explore all families →</a>
        </div>
        <svg class="ff-pins" viewBox="0 0 1600 900" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8">${pins}</svg>
      </div>
      <div class="ff-paths" role="group" aria-label="Circuit models and how they connect">
        ${Object.keys(models).map((key,i)=>tree(key)+(i<3?bridge(bridges[i],i):'')).join('')}
        ${bridge(bridges[3],3)}
      </div>
      ${bridges.map(info).join('')}
    </section>`;
  }

  function model(k){
    if(k===''||k==='angles')return models.qubits;
    return Object.hasOwn(models,k)?models[k]:null;
  }
  function indexBack(id,params){
    const k=params.get('index'),m=model(k);
    if(!m||!m.groups.some(([,ids])=>ids.split(' ').includes(id)))return;
    return {title:m.name,url:(k==='angles'?'#families/forest/angles':'#families/'+m.path)+'?browse='+id};
  }
  function navigation(k){
    const m=model(k);
    if(!m)return '';
    const qubit=m===models.qubits;
    const tabs=qubit?`<div class="ff-tabs"><strong>Qubit circuits</strong>
      <a href="#families/tree" ${k===''?'aria-current="page"':''}>Discrete gates</a>
      <a href="#families/forest/angles" ${k==='angles'?'aria-current="page"':''}>Arbitrary angles &amp; channels</a></div>`:'';
    const current=hashParams().get('browse');
    const lists=m.groups.map(([name,ids])=>{
      const links=ids.split(' ').map(id=>{
        const url=familyResultsURL(id,'forest')+'&index='+(k||'qubits');
        return '<a href="'+esc(url)+'"'+(id===current?' aria-current="location"':'')+'>'+esc(familyName(id))+'</a>';
      });
      return '<div><h3>'+esc(name)+'</h3>'+links.join('')+'</div>';
    }).join('');
    return `<div class="ff-section">${tabs}<details${current?' open':''}>
      <summary>Browse ${qubit?'qubit':k==='optics'?'optical &amp; CV':k==='classical'?'classical':'qudit'} families</summary>
      <div class="ff-index">${lists}</div>
    </details></div>`;
  }
  return {landing,navigation,indexBack};
})();
