'use strict';

// Keep the counted equation lists separate from the underlying operator groups.
function comparePage(id) {
  const topics = {qubit:'Qubit Clifford', real:'Real Clifford', cnot:'CNOT-dihedral', qutrit:'Qutrit Clifford'};
  const conventions = {structural:'Structural swaps', ordered:'Ordered wires'};
  const gates = {h:'Fourier H', s:'Phase S', two:'Two-wire gate', swap:'Swap'};
  const params = hashParams();
  let topic = id==='makreal' ? 'real' : Object.hasOwn(topics,id) ? id : 'qubit';
  let wiring = params.get('wires')==='ordered' ? 'ordered' : 'structural';
  let gate = Object.hasOwn(gates,params.get('gate')) ? params.get('gate') : 'h';
  let k = +params.get('k');
  if(!Number.isInteger(k)||k<2||k>10) k=3;
  const buttons = (title,key,items,active) => `<div class="switch" role="group" aria-label="${title}">${Object.entries(items).map(([v,n])=>
    `<button type="button" data-${key}="${v}" aria-pressed="${v===active}">${n}</button>`).join('')}</div>`;
  const link = (set,title) => '<a href="#set/'+set+'">'+title+'</a>';
  const profile = set => [0,1,2,3].map(n=>RULES[set].filter(row=>row[2]===n).length);
  const count = a => a.reduce((x,y)=>x+y,0);
  function counts(rows) {
    const arities=rows[0][1].length===5?['0','1','2','3','4+']:['0','1','2','3'];
    const head=arities.map(n=>'<th scope="col" aria-label="'+n+' wires">'+n+'</th>').join('');
    const body=rows.map(([name,a])=>`<tr><th scope="row">${name}</th>
      ${a.map(n=>'<td>'+n+'</td>').join('')}<td><strong>${count(a)}</strong></td></tr>`).join('');
    return `<div class="table cmp-counts"><table><caption>Equations by number of wires in the rule</caption>
      <thead><tr><th scope="col">Presentation</th>${head}<th scope="col">Total</th></tr></thead>
      <tbody>${body}</tbody></table></div>`;
  }
  function clifford() {
    const real=topic==='real', mak='mak'+topic, structural=wiring==='structural';
    const ordered=real?[1,3,4,2]:[1,3,3,1];
    const basis=real?'−1, H, Z':'ω₈, H, S';
    const rows=structural?[
      [link(topic,'Blake · CX'),profile(topic)],
      [link(mak,'Makary · CZ'),profile(mak)]
    ]:[[refLink('makary',4,'Makary · CZ'),ordered]];
    const size=count(rows.at(-1)[1]);
    const explanation=structural?
      'Each of Blake’s '+RULES[topic].length+' rules is necessary in that list. Makary proves a shorter list is optimal. Both allow free wire permutations.':
      'Only adjacent CZ gates are primitive two-wire gates. Swaps must be built from gates. Free wire permutations reduce the minimum to seven.';
    return `<div class="cmp-feature"><div class="cmp-number"><strong>${size}</strong>minimum size</div>
      <div><h2>${topics[topic]} · ${conventions[wiring]}</h2><p>${explanation}</p></div></div>
      <p>The gates are ${basis} and ${structural?'CX or CZ':'adjacent CZ'}. Equality is exact and no ancillas are allowed.</p>
      ${counts(rows)}
      <div class="refs">${structural?refLink('makary',12,'Makary · Theorem 6.3')+refLink('blake',16,'Blake · Theorem 37'):
        refLink('makary',10,'Makary · Theorem 5.3')+refLink('makary',4,'Ordered lists · Figure 1')}</div>
      <details class="record-more"><summary>Translating CX and CZ</summary>
      <div class="cmp-gate"><p>Conjugating either gate by H on the target gives the other. The ${structural?'ordered-wire minimum is '+count(ordered):'lists below assume structural swaps'}.</p>
      ${equation(topic,['CX ↔ CZ','Hadamards on the target interchange CX and CZ',2,'H1 CX01 H1','CZ01'])}</div>
      <div class="refs">${link(topic,'Blake’s '+RULES[topic].length+' rules')}${link(mak,'Makary’s seven rules')}</div></details>`;
  }
  function dyadic() {
    const label=k===2?' (the S gate)':k===3?' (the T gate)':'';
    return `<div class="cmp-feature"><div class="cmp-number"><strong>${k+4} / ${k+8}</strong>minimum size</div>
      <div><h2>Phase level ${k}${label}</h2>
      <p>CNOT and Rₖ need k + 4 equations. Adding X and the scalar ζ raises the minimum to k + 8.</p></div></div>
      <p>The bounds hold for every integer k ≥ 2 with free wire permutations, exact phases and no ancillas.</p>
      ${counts([['CNOT, Rₖ',[0,1,3,2,k-2]],['CNOT, Rₖ, X, ζ',[1,3,4,2,k-2]]])}
      <p>${k===2?'No rule needs four or more wires.':k===3?'Both lists require one four-wire rule. Blake’s eleven rules attain the second minimum.':'Each list requires one equation at every arity from 4 through '+(k+1)+'.'}</p>
      <div class="refs">${refLink('dyadic',1,'Makary · Theorem 1.1')}</div>
      <details class="record-more"><summary>Related presentations at k = 3</summary><div class="refs">
      ${refLink('dyadic',18,'Rule correspondence')}${link('cnot','Blake’s eleven rules')}<a href="#papers/acr">Amy, Chen and Ross</a></div></details>`;
  }
  function qutrit() {
    const data={
      h:['iF','F','−iF','Li’s H and the odd-prime H differ by a sign. Blake’s H is F. The factor i requires extending the order-six scalar group.'],
      s:['ωD²','D','D','Li’s S is diag(ω, ω, 1). Inverting D and multiplying by ω gives exactly this matrix.'],
      two:['CZ','SUM','CZ','SUM adds the first label to the second modulo three. Apply F† on the target, then SUM, then F on the target to obtain CZ, whose phase on |x,y⟩ is ω raised to xy.'],
      swap:['−P','P','P','P exchanges the two basis labels. Li’s derived swap carries a minus sign. Blake allows wire permutations structurally, while the other two lists include swap equations.']
    }[gate];
    const rows=[['li','Li et al.','−ω · 6'],['qutrit','Blake','ζ · 12'],['prime','Bian et al.','−ω · 6']];
    const definitions={h:'F is the positive unitary Fourier transform.',s:'D = diag(1, 1, ω).',two:'F is the positive unitary Fourier transform.',swap:''};
    return `<p>All three presentations are complete at every width. Their scalar and wiring conventions differ, so counts alone cannot establish redundancy.</p>
      <div class="table cmp-counts"><table><caption>Qutrit gates at p = 3</caption>
      <thead><tr><th scope="col">Source</th><th scope="col">Rules</th><th scope="col">Scalar · order</th><th scope="col">${gates[gate]}</th></tr></thead>
      <tbody>${rows.map(([set,name,scalar],i)=>`<tr><th scope="row">${link(set,name)}</th><td>${RULES[set].length}</td><td>${scalar}</td><td><strong>${data[i]}</strong></td></tr>`).join('')}</tbody></table></div>
      <p class="cmp-note">${data[3]}</p>
      <p>ζ = exp(iπ/6) and ω = ζ⁴. ${definitions[gate]} The last row specialises the odd-prime rules to p = 3.</p>
      <div class="refs">${refLink('li',5,'Li et al. · Definition 2.4')}${refLink('blake',8,'Blake · §3.2')}${refLink('prime',35,'Bian et al. · Appendix A.2')}</div>`;
  }
  function renderBody() {
    const query=new URLSearchParams();
    if(topic==='cnot'){
      if(k!==3) query.set('k',k);
      $('#cmp-level').textContent=k;
    }else if(topic==='qutrit'){
      if(gate!=='h') query.set('gate',gate);
    }else if(wiring==='ordered')query.set('wires',wiring);
    saveHash('compare/'+topic,query);
    $('#cmp-detail').innerHTML=topic==='cnot'?dyadic():topic==='qutrit'?qutrit():clifford();
  }
  function renderControls() {
    const controls=topic==='cnot'?`<div class="cmp-slider"><label for="cmp-k">Phase level k = <output id="cmp-level" for="cmp-k">${k}</output></label>
      <input id="cmp-k" type="range" min="2" max="10" step="1" value="${k}"><span>Rₖ = diag(1, ζ) · ζ = exp(2πi/2ᵏ)</span></div>`:
      topic==='qutrit'?buttons('Gate to translate','gate',gates,gate):buttons('Wiring convention','wires',conventions,wiring);
    $('#cmp-controls').innerHTML=controls;
    if(topic==='cnot')$('#cmp-k').oninput=e=>{k=+e.target.value;renderBody()};
    renderBody();
  }
  el.innerHTML=`<article class="sub research comparison">
    <h1>Compare presentations</h1>
    <p class="lede">A <strong>minimal</strong> list has no redundant rule. A <strong>minimum</strong> list is the shortest possible complete list for the specified gates and conventions.</p>
    <div class="cmp-top">${buttons('Circuit family','topic',topics,topic)}</div>
    <section id="cmp-controls"></section><section id="cmp-detail" aria-live="polite"></section>
    <div class="refs record-actions"><a href="#contrast/qcwidth/cqc">Compare theories</a><button class="btn" id="cmp-copy">${icon('link')} Copy selection</button></div></article>`;
  $('#cmp-copy').onclick=copyLink;
  el.querySelector('.comparison').onclick=e=>{
    const b=e.target.closest('.switch button');
    if(!b)return;
    b.parentNode.querySelectorAll('button').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
    if(b.dataset.topic){topic=b.dataset.topic;renderControls();return}
    if(b.dataset.wires)wiring=b.dataset.wires;
    if(b.dataset.gate)gate=b.dataset.gate;
    renderBody();
  };
  renderControls();
}
