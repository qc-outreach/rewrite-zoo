'use strict';

// The original comparison links select a note and restore its interactive example.
function comparePage(id) {
  const series='Notes from the Zookeepers';
  const notes=[
    {
      key:'qubit', subject:'Qubit and real Clifford',
      title:'Eight rules are minimal. But seven are enough?',
      teaser:'If seven rules suffice, which of the eight can we drop?',
      opening:`<p>Here’s something that caught our eye while putting together the Zoo. Colin Blake gave ${refLink('blake',8,'eight rules for qubit Clifford circuits')} and proved that every single one is necessary. Then Justin Makary showed that ${refLink('makary',12,'seven are enough')}.</p>
        <p>So which of Blake’s eight rules can we drop?</p>
        <p><strong>None of them!</strong> Remove any one and there’s an equality the other seven can’t prove. That makes Blake’s list <em>minimal</em>. Makary found a different list of seven and proved that no shorter list works under the same conventions. That makes it <em>minimum</em>.</p>
        <p>There’s a tempting explanation. Blake uses CX and Makary uses CZ. Could the choice of gate save a rule? It turns out ${refLink('makary',11,'seven work with CX too')}.</p>
        <p>What if we change the wiring convention? Start with free swaps, then switch to ordered wires, where we have to build every swap out of gates.</p>`,
      closing:`<p>With ordered wires, the minimum is eight for qubit Clifford and ten for real Clifford. Allow free wire permutations and both drop to seven.</p>
        <p>So the next time you come across a minimal rule set in the Zoo, you might find yourself wondering whether a different list could be shorter.</p>`
    },
    {
      key:'qutrit', subject:'Qutrit Clifford',
      title:'Why do three papers give 18, 10 and 16 rules?',
      teaser:'Put three qutrit Hadamards side by side and you’ll find three different matrices.',
      opening:`<p>If one paper gives 18 rules for qutrit Clifford circuits and another gives 10, can we cross out eight rules in the first paper?</p>
        <p>Try copying a circuit from one paper into the other. You might get stuck at the very first H.</p>
        <p>Write F for the unitary Fourier transform with a positive exponent. Li et al. use <strong>iF</strong>, Blake uses <strong>F</strong>, and the odd-prime convention of Bian, Li, Ross et al. gives <strong>−iF</strong> at p = 3. Apply each H twice. Blake’s gives F², while the other two give −F². That sign matters when we ask for exact equality.</p>
        <p>What about the other gates? Pick one to see what each paper means by it.</p>`,
      closing:`<p>Now look at the swaps. Blake lets us permute wires for free. The other two presentations include equations for swaps. Counting rules alone won’t tell us which ones we could delete.</p>
        <p>All three lists in the Zoo are complete at every width. For Blake’s list we use the corrected Euler phase in ${refLink('equa',25,'Bian, Li et al., Table 2')}.</p>`
    },
    {
      key:'cnot', subject:'CNOT-dihedral',
      title:'Why are the two lists always four rules apart?',
      teaser:'Halve the phase angle and watch which rules change.',
      opening:`<p>Start with CNOT and T. Seven equations suffice, and we can’t get away with six. Now give yourself an X gate and a scalar generator for the phase exp(iπ/4). The minimum jumps to eleven.</p>
        <p>What happens if we halve the rotation angle? Do we need more equations to explain how X interacts with the new phase gate?</p>
        <p>Move the slider one step to the right to halve the angle. Watch the last two columns.</p>`,
      closing:`<p>Each time we halve the angle, both lists grow by one equation. The new rule acts on one more wire than the widest rule before it. So where are the extra four hiding?</p>
        <p>One fixes the period of the scalar. Two tell us how to cancel a pair of X gates and how to move X past a phase. The fourth tells us how X passes through CNOT. You can see all four at the end of <a href="#presentation/dyadicx">Makary’s extended list</a>.</p>
        <p>Makary proves that these counts are optimal for every integer k ≥ 2. Wire permutations are free, phases are exact and no ancillas are allowed.</p>`
    }
  ];
  const params=hashParams();
  if(id==='makreal')id='real';
  if(!id&&params.has('wires'))id='qubit';
  const note=notes.find(n=>n.key===(id==='real'?'qubit':id));
  if(!note){
    el.innerHTML=`<section class="sub zoo-notes">
      <h1>${series}</h1>
      <p class="notes-intro">A few things we noticed while putting together the Quantum Circuit Rewrite Zoo.</p>
      ${notes.map(n=>`<a class="note-entry" href="#compare/${n.key}">
        <span class="note-subject">${n.subject}</span><h2>${n.title}</h2><p>${n.teaser}</p>
      </a>`).join('')}
    </section>`;
    return series;
  }
  const topics={qubit:'Qubit Clifford',real:'Real Clifford'};
  const conventions={structural:'Structural swaps',ordered:'Ordered wires'};
  const gates={h:'Fourier H',s:'Phase S',two:'Two-wire gate',swap:'Swap'};
  let topic=id;
  let wiring = params.get('wires')==='ordered' ? 'ordered' : 'structural';
  let gate = Object.hasOwn(gates,params.get('gate')) ? params.get('gate') : 'h';
  let k = +params.get('k');
  if(!Number.isInteger(k)||k<2||k>10) k=3;
  const buttons = (title,key,items,active) => `<div class="switch" role="group" aria-label="${title}">${Object.entries(items).map(([v,n])=>
    `<button type="button" data-${key}="${v}" aria-pressed="${v===active}">${n}</button>`).join('')}</div>`;
  const link = (set,title) => '<a href="#set/'+set+'">'+title+'</a>';
  const profile = set => [0,1,2,3].map(n=>byPresentation.get(set).rows.filter(row=>row[2]===n).length);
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
    const ordered=profile(real?'orderedR':'orderedQ');
    const basis=real?'−1, H, Z':'ω₈, H, S';
    const original=real?'stabilizer':'selinger';
    const rows=structural?[
      [link(topic,'Blake · CX'),profile(topic)],
      [link(mak,'Makary · CZ'),profile(mak)]
    ]:[
      ['<a href="#presentation/'+original+'">'+esc(PAPERS[original].short)+' · CZ</a>',profile(original)],
      [refLink('makary',4,'Makary · CZ'),ordered]
    ];
    const size=count(rows.at(-1)[1]);
    return `<p class="cmp-result">For ${real?'real':'qubit'} Clifford with ${structural?'free wire permutations':'ordered wires'}, the minimum is <strong>${size} rules</strong>.</p>
      <p class="cmp-context">The gates are ${basis} and ${structural?'CX or CZ':'adjacent CZ'}. We keep global phases and use no ancillas.</p>
      ${counts(rows)}
      <div class="note-sources">${structural?refLink('makary',12,'Makary · Theorem 6.3')+refLink('blake',15,'Blake · Theorem 37'):
        refLink('makary',10,'Makary · Theorem 5.3')+refLink('makary',4,'Ordered lists · Figure 1')}</div>
      <details class="record-more"><summary>Translating CX and CZ</summary>
      <div class="cmp-gate"><p>Put a Hadamard on the target before and after either gate to get the other. Compare ${link(topic,'Blake’s '+RULES[topic].length+' rules')} with ${link(mak,'Makary’s seven rules')} when swaps are free.</p>
      ${equation(topic,['CX ↔ CZ','Hadamards on the target interchange CX and CZ',2,'H1 CX01 H1','CZ01'])}</div></details>`;
  }
  function dyadic() {
    const label=k===2?' (the S gate)':k===3?' (the T gate)':'';
    return `<p class="cmp-result">At k = ${k}${label}, the two minima are <strong>${k+4}</strong> and <strong>${k+8}</strong>.</p>
      <p class="cmp-context">CNOT and Rₖ need k + 4 equations. Adding X and the scalar ζ raises the minimum to k + 8.</p>
      ${counts([['<a href="#presentation/dyadic">CNOT, Rₖ</a>',[0,1,3,2,k-2]],['<a href="#presentation/dyadicx">CNOT, Rₖ, X, ζ</a>',[1,3,4,2,k-2]]])}
      <p class="cmp-context">${k===2?'No rule needs four or more wires.':k===3?'Both lists require one four-wire rule. Blake’s eleven rules attain the second minimum.':'Each list requires one equation at every arity from 4 through '+(k+1)+'.'}</p>
      <div class="note-sources">${refLink('dyadic',1,'Makary · Theorem 1.1')}${refLink('dyadic',6,'The two lists · Figure 3')}${k===3?refLink('dyadic',18,'Rule correspondence'):''}</div>`;
  }
  function qutrit() {
    const data={
      h:['iF','F','−iF','Try turning F into iF using only powers of −ω. You can’t, because i has order four and −ω has order six.'],
      s:['ωD²','D','D','Li’s S is diag(ω, ω, 1). Inverting D and multiplying by ω gives exactly this matrix.'],
      two:['CZ','SUM','CZ','SUM adds the first label to the second modulo three. Apply F† on the target, then SUM, then F on the target to obtain CZ, whose phase on |x,y⟩ is ω raised to xy.'],
      swap:['−P','P','P','P exchanges the two basis labels. Li’s derived swap carries a minus sign. Two swaps cancel, since (−P)² = I.']
    }[gate];
    const rows=[['li','Li et al.','−ω · 6'],['qutrit','Blake','ζ · 12'],['prime','Bian, Li, Ross et al.','−ω · 6']];
    const definitions={h:'F is the positive unitary Fourier transform.',s:'D = diag(1, 1, ω).',two:'F is the positive unitary Fourier transform.',swap:''};
    return `<div class="table cmp-counts"><table><caption>Qutrit gates at p = 3</caption>
      <thead><tr><th scope="col">Source</th><th scope="col">Rules</th><th scope="col">Scalar · order</th><th scope="col">${gates[gate]}</th></tr></thead>
      <tbody>${rows.map(([set,name,scalar],i)=>`<tr><th scope="row">${link(set,name)}</th><td>${RULES[set].length}</td><td>${scalar}</td><td><strong>${data[i]}</strong></td></tr>`).join('')}</tbody></table></div>
      <p class="cmp-note">${data[3]}</p>
      <p class="cmp-context">ζ = exp(iπ/6) and ω = ζ⁴. ${definitions[gate]} The last row specialises the odd-prime rules to p = 3.</p>
      <div class="note-sources">${refLink('li',5,'Li et al. · Definition 2.4')}${refLink('blake',8,'Blake · §3.2')}${refLink('prime',35,'Bian, Li, Ross et al. · Appendix A.2')}</div>`;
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
  const controls=topic==='cnot'?`<div class="cmp-slider"><label for="cmp-k">Phase level k = <output id="cmp-level" for="cmp-k">${k}</output></label>
    <input id="cmp-k" type="range" min="2" max="10" step="1" value="${k}"><span>Rₖ = diag(1, ζ) · ζ = exp(2πi/2ᵏ)</span></div>`:
    topic==='qutrit'?buttons('Gate to translate','gate',gates,gate):
    buttons('Circuit family','topic',topics,topic)+buttons('Wiring convention','wires',conventions,wiring);
  const next=notes[notes.indexOf(note)+1];
  el.innerHTML=`<article class="sub zoo-notes comparison">
    <a class="note-back" href="#compare">← ${series}</a>
    <span class="note-subject">${note.subject}</span>
    <h1>${note.title}</h1>
    ${note.opening}
    <section class="note-example" aria-label="Interactive comparison">
      <div id="cmp-controls">${controls}</div>
      <div id="cmp-detail" aria-live="polite"></div>
    </section>
    ${note.closing}
    <div class="note-next">${next?`Next note <a href="#compare/${next.key}">${next.title} →</a>`:`<a href="#compare">All notes →</a>`}</div>
  </article>`;
  if(topic==='cnot')$('#cmp-k').oninput=e=>{k=+e.target.value;renderBody()};
  $('#cmp-controls').onclick=e=>{
    const b=e.target.closest('.switch button');
    if(!b)return;
    b.parentNode.querySelectorAll('button').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
    if(b.dataset.topic)topic=b.dataset.topic;
    if(b.dataset.wires)wiring=b.dataset.wires;
    if(b.dataset.gate)gate=b.dataset.gate;
    renderBody();
  };
  renderBody();
  return note.title;
}
