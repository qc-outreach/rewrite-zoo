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
    const title=structural?'Every one of Blake’s '+RULES[topic].length+' rules is independent.':'Swaps must be built from gates.';
    const explanation=structural?
      'Deleting any rule breaks completeness. Makary chooses a different list and proves a matching lower bound. Wire permutations are available for free in both presentations.':
      'Only adjacent CZ placements are primitive. Makary’s ordered list in Figure 1 uses different equations from Blake’s list of the same size, which allows structural permutations.';
    return `<div class="cmp-feature"><div class="cmp-number"><strong>${size}</strong>minimum rules</div>
      <div><h3>${title}</h3><p>${explanation}</p></div></div>
      ${counts(rows)}
      <div class="cmp-gate"><div><h3>Translating CX and CZ</h3>
      <p>Conjugating CX by H on its target gives CZ. The reverse translation uses the same two Hadamards. The remaining generators are ${basis}.</p></div>
      ${equation(topic,['CX ↔ CZ','Hadamards on the target interchange CX and CZ',2,'H1 CX01 H1','CZ01'])}</div>
      <p class="muted">These minima assume exact equality and no ancillary wires. With ${structural?'ordered wires the minimum is '+count(ordered):'structural permutations the minimum is seven'}.</p>
      <div class="refs">${structural?refLink('makary',12,'Makary · Theorem 6.3')+refLink('blake',16,'Blake · Theorem 37'):
        refLink('makary',10,'Makary · Theorem 5.3')+refLink('makary',4,'Ordered lists · Figure 1')}
        ${link(topic,'Blake’s '+RULES[topic].length+' rules')}${link(mak,'Makary’s seven rules')}
        ${real?'<a href="#lab/test/real/F">Test rule F</a>':'<a href="#lab/euler">Replay the Euler proof</a>'}</div>`;
  }
  function dyadic() {
    const order=2**k;
    const label=k===2?'S':k===3?'T':'a phase rotation';
    return `<div class="cmp-feature"><div class="cmp-number"><strong>${k+4} / ${k+8}</strong>minimum counts</div>
      <div><h3>R<sub>${k}</sub> is ${label} with angle π/${order/2}.</h3>
      <p>For CNOT and Rₖ the minimum is k + 4. Including X and the scalar ζ of order ${order} raises the minimum to k + 8.</p></div></div>
      ${counts([['CNOT, Rₖ',[0,1,3,2,k-2]],['CNOT, Rₖ, X, ζ',[1,3,4,2,k-2]]])}
      <p>${k===2?'No rule needs four or more wires.':k===3?'Both lists require one four-wire rule. Blake’s eleven rules attain the second minimum.':'Each list requires one equation at every arity from 4 through '+(k+1)+'.'} The theorem holds for every integer k ≥ 2, with structural wire permutations, exact phases and no ancillas.</p>
      <div class="refs">${refLink('dyadic',1,'Makary · Theorem 1.1')}${refLink('dyadic',18,'Rule correspondence · k = 3')}
      ${link('cnot','Blake’s eleven rules · k = 3')}<a href="#papers/acr">Amy, Chen and Ross</a></div>`;
  }
  function qutrit() {
    const data={
      h:['iF','F','−iF','Li’s H and the odd-prime H differ by a sign. Blake’s H is F. The factor i requires extending the order-six scalar group.'],
      s:['ωD²','D','D','Li’s S is diag(ω, ω, 1). Inverting D and multiplying by ω gives exactly this matrix.'],
      two:['CZ','SUM','CZ','SUM adds the first label to the second modulo three. Apply F† on the target, then SUM, then F on the target to obtain CZ, whose phase on |x,y⟩ is ω raised to xy.'],
      swap:['−P','P','P','P exchanges the two basis labels. Li’s derived swap carries a minus sign. Blake allows wire permutations structurally, while the other two lists include swap equations.']
    }[gate];
    const rows=[['li','Li et al.','−ω · 6'],['qutrit','Blake','ζ · 12'],['prime','Bian et al.','−ω · 6']];
    return `<div class="table cmp-counts"><table><caption>Conventions at local dimension three</caption>
      <thead><tr><th scope="col">Source</th><th scope="col">Rules</th><th scope="col">Scalar · order</th><th scope="col">${gates[gate]}</th></tr></thead>
      <tbody>${rows.map(([set,name,scalar],i)=>`<tr><th scope="row">${link(set,name)}</th><td>${RULES[set].length}</td><td>${scalar}</td><td><strong>${data[i]}</strong></td></tr>`).join('')}</tbody></table></div>
      <p class="cmp-note">${data[3]}</p>
      <p>Here ζ = exp(iπ/6), ω = ζ⁴, F is the positive unitary Fourier transform and D = diag(1, 1, ω). The last row specialises the odd-prime rule schemata at p = 3.</p>
      <p class="muted">All three presentations are complete at arbitrary width. Their different scalars and wiring conventions prevent a direct inference about redundancy from the counts alone.</p>
      <div class="refs">${refLink('li',5,'Li et al. · Definition 2.4')}${refLink('blake',8,'Blake · §3.2')}${refLink('prime',35,'Bian et al. · Appendix A.2')}
      <a href="#lab/phase">Test the Euler scalar</a></div>`;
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
    const title=topic==='cnot'?'How does phase precision change the minimum?':
      topic==='qutrit'?'What changes at dimension three?':'Does wire order change the minimum?';
    const controls=topic==='cnot'?`<div class="cmp-slider"><label for="cmp-k">Phase level k = <output id="cmp-level" for="cmp-k">${k}</output></label>
      <input id="cmp-k" type="range" min="2" max="10" step="1" value="${k}"><span>Rₖ = diag(1, ζ) · ζ = exp(2πi/2ᵏ)</span></div>`:
      topic==='qutrit'?buttons('Gate to translate','gate',gates,gate):buttons('Wiring convention','wires',conventions,wiring);
    $('#cmp-controls').innerHTML='<h2>'+title+'</h2>'+controls;
    if(topic==='cnot')$('#cmp-k').oninput=e=>{k=+e.target.value;renderBody()};
    renderBody();
  }
  el.innerHTML=`<article class="sub research comparison">
    <div class="overline">Rule counts</div><h1>Compare presentations</h1>
    <p class="lede">A minimal list has no redundant rule. A minimum list is as short as any complete list for the specified gates and conventions. <a href="#contrast/qcwidth/cqc">Compare theory assumptions →</a></p>
    <div class="cmp-top">${buttons('Circuit family','topic',topics,topic)}<button class="btn" id="cmp-copy">${icon('link')} Copy selection</button></div>
    <section id="cmp-controls"></section><section id="cmp-detail" aria-live="polite"></section></article>`;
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
