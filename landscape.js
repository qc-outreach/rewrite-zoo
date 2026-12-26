'use strict';
// A finite bound alone never implies that wider cases are open.
const MAP_NAMES={cs:'Clifford+CS+ω₈',rev:'X, CX, CCX',prime:'Odd-prime Clifford',
  li:'Qutrit Clifford · Li et al.',real:'Real Clifford · CX',qubit:'Qubit Clifford · CX',
  makreal:'Real Clifford · CZ',makqubit:'Qubit Clifford · CZ',qutrit:'Qutrit Clifford · Blake'};
const MAP_SETS=SETS.map(s=>{
  const [page,theorem]=theoremOf(s);
  return {id:s.id,name:MAP_NAMES[s.id]||s.name,dim:s.dim,paper:s.paper,complete:s.complete,minimal:s.minimal,
    sem:s.id==='rev'?'Permutation':'Exact unitary',aux:'None',syntax:'Fixed gates',set:s,page,theorem,
    group:s.id==='rev'?'Reversible':s.dim==='Qubits'?'Discrete qubits':'Qutrits and qudits',
    detail:s.gates+'. '+proofMethod(s),open:['ct','cs','rev'].includes(s.id)};
});
const MAP_MORE=[
  ['ch','Real Clifford+CH','Discrete qubits','Qubits','Exact unitary','None','Fixed gates',12,'Theorem 8.9','Add controlled Hadamard to real Clifford gates. The proof uses a matrix presentation and a reduction to circuit equations.'],
  ['tofhad','Toffoli–Hadamard','Discrete qubits','Qubits','Exact unitary','None','Fixed gates',14,'Theorem 6.3','Figure 6 of '+PAPERS.equa.short+' covers one to three wires. At width three, include r_K in the paired-Hadamard presentation.'],
  ['bscs','Clifford+CS · i','Discrete qubits','Qubits','Exact unitary','None','Fixed gates',4,'Theorem 3.1','Figure 6 of '+PAPERS.equa.short+' covers the lower widths. The three-wire presentation uses the scalar i, K, S and adjacent CS gates. The ω₈ extension has its own row.'],
  ['affine','Phase-affine','Qutrits and qudits','Prime qudits','Exact unitary','None','Fixed gates',13,'Theorem 2','Separate affine transformations from diagonal phases. Linear phases work for prime d, quadratic for odd primes and cubic for primes above three.'],
  ['feng','Mixed-polarity Toffoli','Reversible','Bits','Permutation','None','Variable controls',12,'Theorem 3','Here an arbitrary number of positive or negative controls is allowed. Five schemata yield a canonical form. This changes the alphabet of the X, CX, CCX problem.'],
  ['minimal','Unitary QC','Universal languages','Qubits','Exact unitary','None','Continuous gates',9,'Theorems 3.11 and 4.8','Ordinary circuit composition with arbitrary phase angles. Every complete system needs axioms of unbounded width. The paper proves independence of the QC axioms.'],
  ['projective','QC up to global phase','Universal languages','Qubits','Up to phase','None','Continuous gates',10,'Corollaries 6.3–6.4','Delete the global phase gates. Two unitary circuits agree when they induce the same action on density matrices. The eight remaining equation families are independent.'],
  ['ancilla','QC with clean ancillas','Universal languages','Qubits','Isometry','Clean release','Continuous gates',12,'Theorem 23','Input and output widths may differ. Temporary wires must return to their initial state before release. The local equations can have bounded arity.'],
  ['iso','Isometries','Universal languages','Qubits','Isometry','Initialisation','Continuous gates',10,'Theorem 17','Fresh wires can be prepared. Input and output widths may differ.'],
  ['discard','Circuits with discard','Universal languages','Qubits','Channel','Discard','Continuous gates',15,'Theorem 27','Wires may be discarded, so the semantics compare quantum channels.'],
  ['control','Control as a constructor','Universal languages','Qubits','Exact unitary','None','Control constructor',14,'Theorem 2','Control acts on circuits with equal input and output widths. It preserves identity and composition. The nine additional axioms use at most three qubits.'],
  ['poly','Value-controlled qudits','Universal languages','All finite d ≥ 2','Exact unitary','None','Control constructor',13,'Theorem 4.17','A control can select a local basis value. A translation through linear optics gives completeness at each finite local dimension.']
].map(([id,name,group,dim,sem,aux,syntax,page,theorem,detail])=>({
  id,name,group,dim,sem,aux,syntax,page,theorem,detail,
  paper:({projective:'minimal',ancilla:'extensions',iso:'extensions',discard:'extensions'})[id]||id,
  complete:['tofhad','bscs'].includes(id)?3:Infinity,open:['tofhad','bscs'].includes(id),minimal:['minimal','projective'].includes(id)?Infinity:null
}));
const LANDSCAPE=[...MAP_SETS,...MAP_MORE];
const mapGroups=['Discrete qubits','Qutrits and qudits','Reversible','Universal languages'];
const mapFields={dim:'Dimension',sem:'Equality',aux:'Ancillas & discard',syntax:'Allowed operations'};
const mapLabels={yes:'Proved',open:'Open in source',unknown:'Not indexed',partial:'Partial evidence'};
const mapSigns={yes:'✓',open:'?',unknown:'–',partial:'◐'};
const mapChoices=[1,2,3,4,5];
function mapStatus(m,w,mode){
  if(mode==='complete')return w<=m.complete?'yes':m.open?'open':'unknown';
  if(m.minimal&&w<=m.minimal)return 'yes';
  if(m.id==='rev'&&w>=4)return 'open';
  if((m.id==='ct'&&w===2)||(m.id==='cs'&&w===3))return 'partial';
  return 'unknown';
}
function mapNote(m,w,mode) {
  const status=mapStatus(m,w,mode);
  if(mode==='complete'){
    if(status==='open')return 'The cited result covers up to '+m.complete+' wires.';
    if(['ancilla','iso','discard'].includes(m.id))return 'The theorem covers every input and output width allowed by this model. This column does not bound the number of temporary wires in a derivation.';
    if(m.id==='tofhad'&&w<3)return 'Figure 6 of '+PAPERS.equa.short+' records completeness for the lower widths. Theorem 6.3 concerns three qubits.';
    if(m.id==='bscs'&&w<3)return 'Figure 6 records completeness up to two qubits separately from the three-qubit formalisation.';
    return m.complete===Infinity?'The rules are complete at every circuit width.':'The rules are complete for circuits of up to '+m.complete+' wires.';
  }
  if(status==='yes' && ['minimal','projective'].includes(m.id))return 'Independence applies to the full family of equation schemata over all widths. An individual width does not impose a cutoff on the instances allowed in a proof.';
  if(status==='partial')return m.id==='ct'?'CPh, B and CZ are independent at two wires. The proof for the complete list covers one wire.':'Rule I is independent on three wires. The whole-list result covers up to two wires.';
  if(status==='open')return PAPERS.equa.short+' leave independence of the seven rules open. The question concerns the full list, including its four-wire rule.';
  if(status==='unknown')return 'The catalogue lists no independence result for the full rule set at this width.';
  return m.minimal===Infinity?'The rules are independent at unrestricted width. Each rule requires at least its own number of wires.':'All equations in the restriction through '+m.minimal+' '+(m.minimal===1?'wire are':'wires are')+' independent within that restriction.';
}
function mapInfo(m,w,mode) {
  const status=mapStatus(m,w,mode),s=m.set;
  const question=m.id;
  const listed=mode==='complete'&&status==='open'&&problems.some(p=>p.id===question&&p.width<=w);
  const label=mode==='complete'?'Completeness':'Minimality';
  const scope=s?.paper==='blake' && mode==='minimal'?refLink('blake',16,'Theorem 37 & Figure 8'):refLink(m.paper,m.page,m.theorem);
  const splitWidths=m.id==='tofhad'||m.id==='bscs';
  const widthSource=m.id==='rev'?refLink('equa',13,PAPERS.equa.short+' · §6'):refLink('equa',12,PAPERS.equa.short+' · Figure 6');
  const useWidthSource=status==='open'||(splitWidths&&w<3&&mode==='complete');
  const source=useWidthSource?widthSource:scope;
  const detailSource=useWidthSource?scope:splitWidths?widthSource:'';
  const evidence=formal[m.paper]&&!(m.id==='bscs'&&w<3)?
    '<div class="map-proof"><b>Formal evidence for the source</b><p>'+esc(formal[m.paper])+'</p><div class="refs">'+proofLinks(m.paper)+'</div></div>':'';
  return `<div class="map-cap">${label} · ${w===5?'5+':w} ${w===1?'wire':'wires'}</div>
    <h2>${esc(m.name)}</h2><p class="map-decision ${status}">${mapSigns[status]}  ${mapLabels[status]}</p>
    ${proofStatus.byWidth(m,w,mode)}
    <p>${mapNote(m,w,mode)}</p>
    ${status==='partial'?proofStatus.partial(m.id):''}
    <div class="map-facts">${Object.keys(mapFields).map(k=>'<div><span>'+mapFields[k]+'</span><b>'+esc(m[k])+'</b></div>').join('')}
    ${s?'<div><span>Gates</span><b>'+esc(s.gates)+'</b></div>':''}</div>
    ${s?'':'<p>'+esc(m.detail)+'</p>'}
    <a class="map-paper" href="#papers/${m.paper}">${esc(PAPERS[m.paper].short)} (${citationYear(PAPERS[m.paper])}) · Results and rules →</a>
    ${m.id==='feng'&&mode==='complete'?'<p><a href="#papers/fengrefined">Theorem 1 of Feng, Xiong and Li</a> proves that the original Rule 8 can replace Rule 5.</p>':''}
    <div class="refs">${source}${s?'<a href="#set/'+s.id+'">'+RULES[s.id].length+' rules</a>':''}${listed?'<a href="#open/'+question+'">Open problem</a>':''}</div>
    ${s||detailSource||evidence?`<details class="record-more"><summary>Sources and proof details</summary>
      ${s?'<p>'+esc(proofMethod(s))+'</p>':''}
      ${detailSource?'<div class="refs">'+detailSource+'</div>':''}
      ${evidence}</details>`:''}
    <div class="refs"><button class="textbtn map-return" id="backToMap">Back to map ↑</button></div>`;
}
function mapPage(id,width) {
  const params=hashParams();
  let selected=id||'ct', w=mapChoices.includes(+width)?+width:2, mode=params.get('claim')==='minimal'?'minimal':'complete';
  const filters=Object.keys(mapFields).map(k=>selectField(k,mapFields[k],[...new Set(LANDSCAPE.map(m=>m[k]))],params.get(k))).join('');
  const filtered=Object.keys(mapFields).some(k=>params.has(k));
  el.innerHTML=`<article class="sub research width-overview"><h1 id="mapHeading">Completeness by circuit width</h1>
    ${paperPages.views(false)}
    <p class="lede" id="mapDefinition"></p>
    <div class="map-toolbar"><div class="switch" aria-label="Result to compare" role="group"><button data-claim="complete">Completeness</button><button data-claim="minimal">Minimality</button></div>
    <div class="key">${Object.entries(mapLabels).map(([v,n])=>'<span><b class="'+v+'">'+mapSigns[v]+'</b>'+n+'</span>').join('')}</div></div>
    <details class="filter-options"${filtered?' open':''}><summary>Filters</summary>
      <div class="research-filters">${filters}<button class="textbtn" data-clear>Clear filters</button></div>
    </details>
    <div class="map-layout"><section id="matrix" aria-label="Circuit families by width"></section><section id="mapInfo" aria-live="polite" tabindex="-1"></section></div>
    <p class="muted footnote">Catalogue updated ${ZOO_REVIEW}. “Open” follows the cited source. “Not indexed” makes no claim about the result.</p>
  </article>`;
  const fields=[...el.querySelectorAll('select')];
  function draw(move=false){
    $('#mapHeading').textContent=(mode==='complete'?'Completeness':'Minimality')+' by circuit width';
    $('#mapDefinition').textContent=mode==='complete'?
      'A complete rule set derives every valid equality. Width counts the wires in the whole circuit.':
      'A minimal rule set loses completeness if any rule is removed. Columns count circuit wires.';
    const activeFilters=fields.filter(f=>f.value).length;
    $('.filter-options summary').textContent=activeFilters?'Filters ('+activeFilters+')':'Filters';
    const rows=LANDSCAPE.filter(m=>fields.every(field=>!field.value||field.value===m[field.name]));
    const active=rows.find(m=>m.id===selected)||rows[0];
    if(active)selected=active.id;
    el.querySelectorAll('[data-claim]').forEach(b=>b.setAttribute('aria-pressed',mode===b.dataset.claim));
    const query=new URLSearchParams();
    if(mode!=='complete')query.set('claim',mode);
    fields.forEach(f=>{if(f.value)query.set(f.name,f.value)});
    saveHash('map/'+(active?selected:'ct')+'/'+w,query);
    const cell=(m,i)=>{
      const state=mapStatus(m,i,mode);
      const text=m.name+', '+(i===5?'5+':i)+' '+(i===1?'wire':'wires')+', '+mapLabels[state];
      return `<td><button class="tile ${state}" aria-label="${esc(text)}" title="${esc(text)}" data-row="${m.id}" data-width="${i}" aria-pressed="${m===active&&w===i}">${mapSigns[state]}</button></td>`;
    };
    const tables=mapGroups.map(group=>{
      const list=rows.filter(m=>m.group===group);
      return !list.length?'':`<tbody><tr class="group-band"><th colspan="6" scope="rowgroup">${group}</th></tr>${list.map(m=>'<tr class="'+(m===active?'active-row':'')+'"><th scope="row"><div class="pv-row">'+esc(m.name)+proofStatus.byWidth(m,w,mode,true)+'</div></th>'+mapChoices.map(i=>cell(m,i)).join('')+'</tr>').join('')}</tbody>`;
    }).join('');
    $('#matrix').innerHTML=!active?'<div class="empty"><h3>No matching languages</h3><p>Try changing a filter.</p><button class="btn" data-clear>Reset filters</button></div>':
      proofStatus.legend('Formal checks · '+(w===5?'5+':w)+' '+(w===1?'wire':'wires'))+
      `<table class="width-map"><thead><tr><th scope="col">Wires</th>${mapChoices.map(i=>'<th scope="col"><button data-col="'+i+'" aria-pressed="'+(w===i)+'" aria-label="Select width '+(i===5?'5 or more':i)+'">'+(i===5?'5+':i)+'</button></th>').join('')}</tr></thead>${tables}</table>`;
    $('#mapInfo').hidden=!active;
    $('#mapInfo').innerHTML=active?mapInfo(active,w,mode):'';
    if(active){
      const button=$('#matrix button.tile[aria-pressed=true]');
      $('#backToMap').onclick=()=>button.focus();
      if(move){
        if(matchMedia('(max-width: 880px)').matches) {
          $('#mapInfo').focus({preventScroll:true});$('#mapInfo').scrollIntoView({block:'start'});
        } else {
          button.focus({preventScroll:true});
          const panel=$('#mapInfo').getBoundingClientRect();
          if(panel.top>window.innerHeight-180)$('#mapInfo').scrollIntoView({block:'start'});
        }
      }
    }
  }
  el.querySelector('.research').onchange=()=>draw();
  el.querySelector('.research').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-clear')){fields.forEach(f=>f.value='');draw()}
    if(b.dataset.claim){mode=b.dataset.claim;draw()}
    if(b.dataset.width){w=+b.dataset.width;selected=b.dataset.row;draw(true)}
    if(b.dataset.col){w=+b.dataset.col;draw(true)}
  };
  draw();
}
