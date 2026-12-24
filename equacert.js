// EquaCert companion. All exercises and project generation run locally.
const equaCert = (() => {
  'use strict';
  const base='#equacert', url=s=>base+(s?'/'+s:'');
  const paper='https://arxiv.org/abs/2612.27300', archive='https://zenodo.org/records/24562505/files/equacert-proofs.zip?download=1';
  const sections=[['','Overview'],['learn','Playground'],['verify','What was verified?'],['cases','Case studies'],['run','Reproduce'],['start','Starter project']];
  const repository='https://github.com/SarahMMMLi/EquaCert';
  const github=repository+'/blob/main/', quickstart=repository+'#run-your-first-example';
  const proofIndex=github+'docs/PROOFS.md';
  // The archived excerpts use file paths and line numbers from this exact revision.
  const archivedSource='https://github.com/onestruggler/acir/blob/955eaa2a933e5614e4a65a51f964f1f7d4d4dee6/';
  const gitLines=(file,[n,text])=>archivedSource+file+'#L'+n+'-L'+(n+text.split('\n').length-1);
  const steps=[['check','Check an equation'],['derive','Derive a rule'],['replace','Replace a rule'],['remove','Remove a rule']];
  const link=(s,label,style='')=>`<a href="${url(s)}" class="${style}">${label}</a>`;
  const btn=(s,label,primary=false)=>link(s,label,primary?'btn primary':'btn');
  const note=(title,body)=>`<section class="ec-note"><h3>${title}</h3><p>${body}</p></section>`;
  const files=()=>EC_STARTER.files({},EC_PROOF);
  const links=items=>'<div class="refs">'+items.map(([label,href])=>ext(href,esc(label))).join('')+'</div>';
  const badge=title=>`<div class="ec-kicker">${title}</div>`;
  const code=text=>`<pre tabindex="0"><code>${esc(text)}</code></pre>`;
  const heading=(title,subtitle)=>`<h1>${title}</h1><p class="ec-lead">${subtitle}</p>`;
  const exercise=['D','X propagation through a CNOT',2,'CX01 X0 CX01','X1 X0'];
  const draw=(row,id='rev')=>`<div class="ec-eq" tabindex="0">${equation(id,row).replace(/<svg ([^>]*?)width="(\d+)"/,(_,attrs,w)=>'<svg '+attrs+'width="'+w+'" style="min-width:min('+Math.round(Number(w)*.79)+'px,840px)"')}</div>`;
  const toggle=(group,list,v)=>`<div class="ec-options" role="group" aria-label="${group}">${list.map(([k,label])=>`<button type="button" data-ec-option="${k}" aria-pressed="${k===v}">${label}</button>`).join('')}</div>`;
  function choices(parent,cb){
    const buttons=parent.querySelectorAll('[data-ec-option]');
    for(const button of buttons)button.onclick=()=>{
      for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
      cb(button.dataset.ecOption);
    };
  }
  function save(name,text){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  function bridge(page,id,label) {
    const add=(target,html)=>{if(target && !target.querySelector('.ec-entry'))target.insertAdjacentHTML('beforeend',html)};
    const entry=(dest,text)=>link(dest,text,'ec-entry');
    if(page==='set'||page==='rule'){
      const s=getSet(id);
      if(!s||!Object.hasOwn(EC_EVIDENCE.byId,id))return;
      const rec=EC_EVIDENCE.byId[id], isRule=page==='rule';
      const target=isRule?modal.querySelector('.rule-evidence .refs')||modal.querySelector('.refs'):el.querySelector('.split .refs');
      const dest='verify/'+id+(isRule?'/'+encodeURIComponent(label):'');
      add(target,entry(dest,rec.kind==='paper'?'Explore the notation':isRule?'View rule in Agda →':'What was verified? →'));
      if(!isRule)add(el.querySelector('.factgrid > div:last-child'),`<div class="refs">${entry(dest,'Compare diagram and code')+entry(rec.kind==='paper'?'start/'+id:'run/'+id,rec.kind==='paper'?'Start a project':'Reproduce locally')}</div>`);
      if(id==='rev'&&(!isRule||['R1','R2'].includes(label))) {
        add(isRule?modal.querySelector('.actions'):el.querySelector('.evidence .refs'),link('learn/derive','Try replacing R2 →','btn ec-entry'));
      }
    } else if(page==='lab')add(el.querySelector('.lp-tabs'),entry('learn','EquaCert playground →'));
    else if(page==='papers'&&id) {
      const match=SETS.filter(s=>s.paper===id);
      const target=el.querySelector('.formal-note')||el.querySelector('.record');
      if(match.length)add(target,`<div class="refs">${match.map(s=>entry('verify/'+s.id,esc(s.name)+' · inspect rules')).join('')}</div>`);
      else if(target&&Object.hasOwn(formal,id))add(target,`<div class="refs">${entry(id==='tofhad'?'cases/tofhad':id==='stabilizer'?'cases/real':'run/all','Explore EquaCert →')}</div>`);
    } else if(page==='theory'&&theoryById(id))add(el.querySelector('.statement .refs'),entry('scope/'+id,'Review the claim →'));
    else if(page==='about')add(el.querySelector('.reading'),`<section class="ec-entry"><h2>Using EquaCert</h2><p>${link('','Explore a proof, check a claim or prepare your own project.')} Recheck the Agda files with the supplied instructions.</p></section>`);
  }
  function home(){
    return `<section class="ec-hero"><div>${badge('Formal verification · Agda &amp; Lean')}
      <h1>Use <em>EquaCert</em></h1>
      <p>Which equations can you change without losing completeness? Start with a two-wire circuit, then follow the proof from a diagram to Agda.</p>
      <div class="actions">${btn('learn','Try the first equation →',true)}${btn('verify/rev/R2','Inspect a proof')}
        <a class="btn" href="${quickstart}" target="_blank" rel="noopener noreferrer" title="Open the Git clone instructions on GitHub">
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>
          Download EquaCert
        </a>
      </div></div>
      <a class="ec-cover" href="${url('learn/replace')}" aria-label="Try replacing R2 with D">
        <span>Reversible circuits <b>Rule D</b></span>
        ${equation('rev',exercise)}
        <span>Can D replace rule R2? <b aria-hidden="true">↗</b></span>
      </a></section>
      <div class="ec-paths">${[
        ['learn','Learn by doing','Test a circuit, derive an equation, change a rule and find an invariant.','Four short exercises'],
        ['verify','Verify a result','Compare the published equations, semantics and assumptions with their formal statements.','Browse the evidence'],
        ['start','Prove a new result','Choose a gate set and a reference theorem. Download a small Agda project to adapt.','Create a starter project']
      ].map(([dest,title,desc,action],i)=>`<a href="${url(dest)}"><span>0${i+1}</span><h2>${title}</h2><p>${desc}</p><strong>${action} →</strong></a>`).join('')}</div>
      <section class="ec-handoff"><div>${badge('How the checks fit together')}<h2>From a paper to a checked proof</h2>
      <p>Researchers compare the equations, the gate meanings and the scope of the theorem with the paper. Proof authors can use coding agents to write the derivations. Agda or Lean then checks the proof against that formal statement.</p>
      <p>EquaCert brings these results together using shared definitions, so one theorem can support the next. ${link('cases','See what verification revealed →')}</p></div>
      <div class="ec-library">${badge('EquaCert · v1.0.0')}<strong>16 papers in the proof archive</strong>
      <p>14 results verified as published, two with mathematical repairs, plus a new result for reversible circuits.</p>
      ${links([['Read the paper',paper],['Proof archive',ARCHIVE],['GitHub quickstart',quickstart],['Proof index',proofIndex]])}</div></section>`;
  }
  function selectSet(id){
    return `<label class="choice">Presentation<select id="ec-pick">${SETS.filter(s=>Object.hasOwn(EC_EVIDENCE.byId,s.id)).map(s=>`<option value="${s.id}" ${s.id===id?'selected':''}>${esc(s.name)} · ${esc(source(s))}</option>`).join('')}</select></label>`;
  }
  function snippet(file,[line,body]){
    return `<div class="ec-file">${ext(gitLines(file,[line,body]),esc(file)+' · L'+line+' ↗')}</div>${code(body)}`;
  }
  function inspect(id,rule){
    if(!Object.hasOwn(EC_EVIDENCE.byId,id))id='rev';
    const s=getSet(id), v=EC_EVIDENCE.byId[id], rows=RULES[id], src=EC_CODE[id];
    const row=getRule(s,rule)||getRule(s,id==='rev'?'R2':s.example)||rows[0];
    const target=r=>url('verify/'+id+'/'+encodeURIComponent(r[0]));
    const i=rows.indexOf(row);
    const order=['li','prime'].includes(id)?'Agda uses operator order here. Read the word from right to left to match the diagram. The scalar ν denotes −ω.':'Read the word from left to right. The symbol • composes gates, ε is the empty circuit and ↑ shifts a gate up one wire.';
    return `<div class="ec-heading"><div>${badge(esc(v.status))}<h1>${esc(s.name)}</h1></div>${selectSet(id)}</div>
      <p class="ec-lead">${esc(v.theorem)}</p>
      <div class="ec-compare">
        <section class="ec-drawing">${badge('Paper · Figure '+(isMak(s)&&!row[0].startsWith('B')?1:s.figure))}
          <h2>${esc(row[0])} · ${esc(row[1])}</h2>
          ${draw(row,id)}
          <div class="ec-stepper"><a href="${target(rows[(i+rows.length-1)%rows.length])}" aria-label="Previous rule">←</a>
          <label class="choice"><select aria-label="Choose a rule" id="ec-row">${rows.map((r,j)=>`<option value="${j}" ${r===row?'selected':''}>${j+1} / ${rows.length} · ${esc(r[0])}</option>`).join('')}</select></label>
          <a href="${target(rows[(i+1)%rows.length])}" aria-label="Next rule">→</a></div>
        </section>
        <section class="ec-source">${badge(src?'Agda · archived declaration':'Agda · teaching notation')}
          ${src?snippet(src.path,src.rows[row[0]]):code(EC_EVIDENCE.encode(id,row))}
          <p>${src?order+' Wire 0 is at the bottom.':esc(EC_EVIDENCE.caption(id))}</p>
          <p>${src?'This line declares a rule. The theorem below gives the claim about the full set.':'The Zoo has no archived EquaCert proof for this presentation.'}</p>
        </section></div>
      <div class="actions"><a href="${ruleHref(s,row)}" class="btn">Rule details</a>
      ${src?btn('run/'+id,'Reproduce locally',true):btn('start/'+id,'Start a project',true)}
      <button class="btn" id="ec-sketch">Download teaching syntax</button>
      ${id==='rev'?btn('learn/derive','Try the proof'):id==='qutrit'?'<a class="btn" href="#lab/phase">Test the phase</a>':''}</div>
      <p class="muted">RuleSketch.agda contains simplified declarations for this set. It has no proof or matrix semantics.</p>
      <div class="ec-three">${note('01 · Gates and rules',esc(s.gates)+'. '+esc(v.relations))}${note('02 · Semantics',esc(v.semantics))}${note('03 · Theorem scope',esc(v.scope))}</div>
      ${src?`<section class="ec-bottom"><h2>Formal theorem</h2>
      <p>${id==='rev'?'The four-wire result appears below. The same module exports complete₁, complete₂ and complete₃ for smaller widths.':s.paper==='blake'?'Read the two components separately. The bounds for independence and completeness can differ.':id==='prime'?'The module assumes an odd prime and a generator of its multiplicative group. The equality here is in the algebraic model.':'Completeness takes semantic equality to a derivation. Soundness gives the converse.'}</p>
      ${snippet(src.mod,src.statement)}
      <p class="muted">Follow the named module in ${esc(v.agda)} to the proof. Lean entry point · <code>${esc(v.lean.startsWith('Lean/')?v.lean:'Lean/'+v.lean)}</code></p>
      <p class="muted">Agda excerpts from ${ext(ARCHIVE,'EquaCert 1.0.0')} · © 2026 Xiaoning Bian, Yuan Feng, Sarah Meng Li and John van de Wetering. ${ext(REPO+'/blob/main/ec-source.js','MIT notice')}</p></section>`:''}
      ${links(src?[['Agda & Lean proof index',proofIndex],...v.links]:v.links)}<div class="actions"><a class="btn" href="#set/${id}">All ${rows.length} rules</a>${btn('start/'+id,'Build on this presentation →')}</div>`;
  }
  function scope(t) {
    return `${badge('Theorem review · '+esc(t.theorem))}${heading(esc(t.name),esc(t.result))}
      <div class="ec-three">${note('Language',esc(t.model))}${note('Equality',esc(t.semantics))}${note('Scope',esc(t.limits))}</div>
      <h2>What would a formal proof need?</h2>
      <p>Check that the formal language can express every operation, that equality has the intended meaning and that the theorem has the same bounds. The Zoo has no matching EquaCert certificate indexed for this entry. Some entries give selected equations only.</p>
      <div class="actions"><a class="btn" href="${theoryURL(t)}">Back to the result</a>${refLink(t.paper,t.page,'Read the original statement ↗')}${btn('start/'+t.id,'Prepare a research project',true)}${btn('verify','See a checked example')}</div>`;
  }
  function tutorial(key){
    const i=Math.max(0,steps.findIndex(s=>s[0]===key));
    const titles=['Do both circuits flip the same bits?','Can we derive D from the seven rules?','Can D take the place of R2?','Can we simply drop Euler’s rule?'];
    const intro=[
      'Read the top wire as the control c and the bottom wire as the target t. A CNOT flips t when c is 1. Change the right side, then compare all four inputs.',
      'Start with the left side of D. Use the original rules R1 and R2 to reach its right side. Both rules work in either direction.',
      'Keep R1 and R3–R7, but swap R2 for D. To recover the old theorem, derive R2 without using it. The hollow control expands to X on the control wire before and after a CNOT.',
      'Switch to Blake’s eight qubit Clifford rules. Remove E, then look for a quantity preserved by every remaining rewrite but changed by E.'
    ];
    return `<div class="ec-steps">${steps.map(([k,t],j)=>`<a href="${url('learn/'+k)}" ${i===j?'aria-current="step"':''}><span>0${j+1}</span> ${t}</a>`).join('')}</div>
    ${badge(['Soundness','Derivability','Completeness transfer','Independence'][i])}
    ${heading(titles[i],intro[i])}
    <div class="ec-work" data-lesson="${i}"></div>
    <div class="ec-next">${i?link('learn/'+steps[i-1][0],'← '+steps[i-1][1]):'<a href="#set/rev">View the seven rules</a>'}
    ${i<3?btn('learn/'+steps[i+1][0],steps[i+1][1]+' →',true):btn('start','Build a starter project →',true)}</div>
    ${i===3?'<p class="muted">Try more separating interpretations in the <a href="#lab/test/qubit/E">independence lab</a>. A failed search is inconclusive.</p>':
    `<details class="ec-details"><summary>Read the Agda proof</summary>
      <p>${i===0?'Agda checks the four possible inputs by reduction.':i===1?'The last step uses R2 in the original rules.':'The new context contains D and excludes R2. The transfer functions require the original completeness and soundness proofs as inputs.'}</p>
      ${code(EC_PROOF.split('\n').slice(...[[19,40],[100,108],[109,145]][i]).join('\n'))}
      <div class="actions"><button class="btn" data-proof>Download ReplaceR2.agda</button>${btn('run','Check with EquaCert')}</div>
      </details><p class="muted">The browser checks the exercise in JavaScript. The downloadable Agda proof is a separate check. ${link('verify/rev/R2','View the original theorem and R2 →')}</p>`}`;
  }
  function truth(){
    const box=$('.ec-work');
    box.innerHTML=`<div class="ec-pane">${badge('Candidate equation · D')}<div id="ec-circuit"></div>
      ${toggle('Right side',[['X1','Flip t'],['X0','Flip c'],['X1 X0','Flip both']],'X1')}
      <p class="muted">Choose the flips on the right. A dot controls the gate and ⊕ flips its wire.</p></div><div class="ec-pane" id="ec-table" aria-live="polite"></div>`;
    function evaluate(word,n){
      let c=n>>1,t=n&1;
      for(const token of word.split(' ')){
        if(token==='CX01')t^=c;
        else if(token==='X0')c^=1;
        else if(token==='X1')t^=1;
        else throw Error('Unexpected reversible gate');
      }
      return String(c)+t;
    }
    function render(rhs){
      const row=[...exercise];row[4]=rhs;
      $('#ec-circuit').innerHTML=draw(row);
      const results=[0,1,2,3].map(n=>[n.toString(2).padStart(2,'0'),evaluate(row[3],n),evaluate(rhs,n)]);
      const hits=results.filter(([,a,b])=>a===b).length;
      $('#ec-table').innerHTML=`<table><thead><tr><th>Input ct</th><th>Left</th><th>Right</th><th>Match</th></tr></thead><tbody>
      ${results.map(([s,a,b])=>`<tr><td>${s}</td><td>${a}</td><td>${b}</td><td>${a===b?'Yes':'No'}</td></tr>`).join('')}</tbody></table>
      <div class="ec-feedback" data-ok="${hits===4}"><b>${hits} of 4 inputs match</b><p>${hits===4?'The middle X flips c, so exactly one of the CNOTs fires. This proves equality for this permutation. Can the rules derive it?':'Look at input 00. The control changes between the two CNOTs. Which bits must flip?'}</p></div>`;
    }
    choices(box,render);render('X1');
  }
  // These moves rewrite literal words. The two presentations never share the changed axiom.
  function derivation(backward){
    const box=$('.ec-work'), r2=['R2','Expanded complementary controls',2,'CX01 X0 CX01 X0','X1'];
    const goal=backward?r2:exercise, allowed=backward?exercise:r2;
    const hist=[{word:goal[3],reason:'Start'}];
    const moves=[
      ['insert','Insert Xc Xc','R1 backwards'],['cancel','Cancel Xc Xc','R1'],
      ['D','Use D','D'],['R2','Use R2','R2']
    ];
    box.innerHTML=`<section class="ec-pane">${badge('Goal · '+goal[0])}${draw(goal)}
    <p>Write <b>C</b> for CNOT, <b>Xc</b> for a flip on its control and <b>Xt</b> for a flip on its target.</p>
    <div class="ec-rules"><div>R1  Xc Xc = I</div><div>${backward?'D  C Xc C = Xt Xc':'R2  C Xc C Xc = Xt'}</div></div>
    <p class="muted">The diagram above is the goal. The two equations in the box are your tools.</p></section>
    <section class="ec-pane">${badge('Your derivation')}<div id="ec-trace"></div>
    <div class="ec-moves">${moves.map(([key,title])=>`<button class="btn" data-move="${key}">${title}</button>`).join('')}</div>
    <div class="ec-small"><button class="textbtn" id="ec-undo">Undo</button><button class="textbtn" id="ec-reset">Restart</button><button class="textbtn" id="ec-hint">Hint</button></div>
    <div id="ec-verdict" class="ec-feedback" aria-live="polite"></div></section>`;
    const say=(text,ok=false)=>{const v=$('#ec-verdict');v.textContent=text;v.dataset.ok=ok};
    const hint=()=>backward?(hist.length===1?'Apply D to the first three gates.':'R1 cancels the last two flips.'):(hist.length===1?'Append a pair of flips to make the first four gates match R2.':'Use R2 on the first four gates.');
    const render=()=>{
      const solved=hist.at(-1).word===goal[4];
      $('#ec-trace').innerHTML=hist.map(({word,reason},i)=>`<div><span>${i?'=':''} ${word.replaceAll('CX01','C').replaceAll('X0','Xc').replaceAll('X1','Xt')}</span><small>${reason}</small></div>`).join('');
      $('#ec-undo').disabled=hist.length===1;
      $('#ec-hint').disabled=solved;
      for(const b of box.querySelectorAll('[data-move]'))b.disabled=solved;
      say(solved?(backward?'R2 recovered. Every old proof can now be translated into a new proof. With the previous derivation, both rule sets prove the same equations. Completeness carries over on 1–4 wires without ancillas.':'D derived. You can add it without changing what the seven rules prove. Next, try replacing R2 entirely.'):'Choose a step. Each move acts at the start or end of the word.',solved);
    };
    for(const b of box.querySelectorAll('[data-move]'))b.onclick=()=>{
      const k=b.dataset.move, w=hist.at(-1).word;
      let next;
      if(k==='insert'){
        if(w!==exercise[3]||backward)return say('That insertion would lengthen this proof. Look for an equation that already matches.');
        next=w+' X0 X0';
      }else if(k==='cancel'){
        if(!w.endsWith(' X0 X0'))return say('R1 needs two adjacent flips on the same wire at the end.');
        next=w.slice(0,-6);
      }else{
        if(k!==allowed[0])return say(backward?'R2 was removed. Using it to prove itself would be circular. Try D.':'D is the goal. The original rule set contains R2, so derive D without assuming it.');
        if(!w.startsWith(allowed[3]))return say('The prefix is too short for R2. Can you insert an identity?');
        next=allowed[4]+w.slice(allowed[3].length);
      }
      hist.push({word:next,reason:moves.find(m=>m[0]===k)[2]});render();
    };
    $('#ec-reset').onclick=()=>{hist.length=1;render()};
    $('#ec-undo').onclick=()=>{if(hist.length>1)hist.pop();render()};
    $('#ec-hint').onclick=()=>say(hint());render();
  }
  function independence(){
    const box=$('.ec-work');
    box.innerHTML=`<div class="ec-pane">${badge('Removed rule · E')}${draw(getRule(getSet('qubit'),'E'),'qubit')}
      <p>Count one kind of gate modulo 2. Count each occurrence on either wire. Swaps are structural. This count adds under composition, so equal parities survive inside any context.</p>
      ${toggle('Gate to count',[['CX','Count CX'],['S','Count S'],['H','Count H']],'CX')}<div id="ec-parity" class="ec-feedback" aria-live="polite"></div></div><div class="ec-pane" id="ec-counts"></div>`;
    function test(gate){
      const parity=w=>w.split(' ').filter(x=>x.replace(/\d+$/,'')===gate).length%2;
      const rows=RULES.qubit.map(([name,,,l,r])=>[name,parity(l),parity(r)]);
      const changes=rows.filter(([,a,b])=>a!==b).map(x=>x[0]);
      const success=changes.join()==='E';
      $('#ec-counts').innerHTML=`<table><thead><tr><th>Rule</th><th>Left</th><th>Right</th></tr></thead><tbody>${rows.map(([name,a,b])=>`<tr class="${a!==b?'ec-change':''}"><td><a href="#rule/qubit/${encodeURIComponent(name)}">${esc(name)}</a></td><td>${a?'Odd':'Even'}</td><td>${b?'Odd':'Even'}</td></tr>`).join('')}</tbody></table>`;
      $('#ec-parity').dataset.ok=success;
      $('#ec-parity').textContent=success?'Only E changes H parity. None of the other seven rules can derive E. Dropping it breaks completeness.':changes.length?'Parity changes for '+changes.join(', ')+'. The retained rules must preserve it. Try another gate.':'All rules preserve this parity, including E. Try another gate.';
    }
    choices(box,test);test('CX');
  }
  function cases(id){
    const c=EC_EVIDENCE.cases.find(x=>x.id===id)||EC_EVIDENCE.cases[0];
    const next={qutrit:['#lab/phase','Compare the two phases'],tofhad:['#papers/tofhad','Inspect the repaired result'],real:['#papers/stabilizer','Review the 2021 paper'],rev:[url('learn'),'Try the seven-rule example']}[c.id];
    const labels=['Qutrit phase','Toffoli–Hadamard','Real Clifford','Reversible circuits'];
    return `${heading('What verification revealed','Follow a claim from the printed equation to the checked result. Each case asks a different question about what the proof establishes.')}
      <div class="ec-steps">${EC_EVIDENCE.cases.map((x,i)=>`<a href="${url('cases/'+x.id)}" ${x===c?'aria-current="step"':''}><span>0${i+1}</span> ${labels[i]}</a>`).join('')}</div>
      <section class="ec-case"><div>${badge('Research notes · '+labels[EC_EVIDENCE.cases.indexOf(c)])}<h2>${esc(c.title)}</h2>
      <p>${esc(c.claim)}</p>
      ${c.id==='qutrit'?draw(getRule(getSet('qutrit'),'E'),'qutrit'):c.id==='rev'?draw(RULES.rev[1]):c.id==='real'?code('137 supporting relations\n  6 amended right sides\n  5 missing Pauli gates'):code('r_K  ·  separating model\n\nleft [0,0]   = −1/4\nright [0,0]  =  1/2')}
      <div class="actions"><a class="btn primary" href="${next[0]}">${next[1]} →</a></div></div>
      <div>${note('The question',esc(c.issue))}${note('How to check it',esc(c.method))}${note('The result',esc(c.repair))}</div></section>${links(c.links)}`;
  }
  function reproduce(id){
    const tutorial=!id||id==='demo', full=id!=='rev'&&!tutorial;
    const label=getSet(id);
    const check=({li:'qutrit',prime:'qudit',rev:'reversible'})[id]||'minimality';
    const quick=tutorial
      ? ['FirstRewrite.agda','BitFlip.agda'].map(name=>[name,github+'Agda/Examples/'+name])
      : [['Proof index',proofIndex],['Lean setup',github+'Lean/README.md']];
    const target=label&&EC_CODE[id]?check:'list';
    return `${heading('Reproduce a proof','Choose a small exercise or recheck the published results. The website displays proof text. Agda and Lean run on your computer.')}
      <div class="ec-steps ec-three-steps">${[['demo','First derivation'],['rev','Four-bit theorem'],['all','Full archive']].map(([key,title],i)=>`<a href="${url('run/'+key)}" ${[tutorial,!tutorial&&!full,full][i]?'aria-current="step"':''}><span>0${i+1}</span> ${title}</a>`).join('')}</div>
      <div class="ec-run"><section><h2>${tutorial?'Check the rule replacement':full?'Recheck the published corpus':'Recheck Theorem 6.1'}</h2>
      ${tutorial?`<p>Install Agda 2.8.0. Unzip the starter and run this command inside the starter folder. It checks all four inputs, both directions of the rule change and the conditional transfer proof.</p>
      ${code('agda --safe --no-libraries ReplaceR2.agda')}
      <h3>Use the EquaCert library</h3><p>Extract the public proof archive beside the starter folder. Keep the name <code>equacert-proofs</code>. From the starter folder, use the bundled standard library to check the two word derivations.</p>
      ${code(files()['README.md'].split('\n').find(l=>l.trim().startsWith('agda ')&&l.includes('EquaCertDemo.agda')).trim())}
      <p>Now change <code>axiom D</code> to <code>axiom R2</code> in <code>recover-R2</code> and check again. Agda should reject it. R2 belongs to the old rules, so it cannot justify its own recovery.</p>
      <details class="ec-details"><summary>Read EquaCertDemo.agda</summary>${code(files()['EquaCertDemo.agda'])}</details>`:
      `<p>Use Linux or WSL with Python 3.10 or later. Extract the archive and run from its root. Choose Agda 2.8.0 with the bundled libraries or Lean 4.30.0 with the pinned Mathlib dependencies.</p>
      ${label&&EC_CODE[id]?`<p>Start at ${link('verify/'+id,esc(label.name))} in <code>${esc(EC_CODE[id].mod)}</code>. Match the gates, wire bounds and equality with the source.</p>`:''}
      <h3>Agda</h3>${code('python3 scripts/check-agda.py'+(full?'':' --scope four-bit'))}
      <h3>Lean</h3>${code('python3 scripts/check-lean.py --fetch'+(full?'':' --scope four-bit'))}
      <p>Look for <code>PASS</code> and a successful exit. Compare the logs under <code>.artifact/</code> with <code>verification/</code>. The Lean checker also audits axioms. The first Lean run fetches dependencies.</p>
      <p>Allow several hours for a full check. The authors recommend 32 GB for the largest Lean proofs. Run the two checks sequentially on smaller machines.</p>`}</section>
      <div class="ec-library">${badge('Materials · v1.0.0')}
      ${tutorial?'<button class="btn primary" data-zip>Download starter ZIP ↓</button><button class="textbtn" data-proof>Just ReplaceR2.agda ↓</button>':''}
      <p>${ext(archive,'EquaCert proof archive ↗')}<br>21.2 MB · Agda and Lean</p>
      <p>${tutorial?'The starter checks the change of rules. The original completeness result is a separate theorem.':full?'The archive includes the sixteen Table 1 results, the four-bit theorem and the designated auxiliary checks.':'Seven equations over X, CX and CCX. The completeness claim covers one to four wires without ancillas.'}</p>
      <div class="refs">${link('verify/rev/R2','Inspect R2')}${ext(ARCHIVE,'Version and license')}${ext(paper,'Paper')}</div>
      <section class="ec-quick">${badge('EquaCert on GitHub')}<h3>Try the quickstart</h3>
      <p>Clone ${ext(repository,'EquaCert')} with Git and follow ${ext(github+'docs/SETUP.md','the setup guide')}. The GitHub ZIP omits a required dependency.</p>
      <p>Run these commands from the project folder.</p>
      ${code(tutorial?'./check demo\n./check bitflip':'./check '+target+'\n./check --lean '+target)}
      ${links(quick)}
      <p>The archived release above has its own check scripts.</p></section></div></div>`;
  }
  const fields=[['family','Circuit family',1],['gates','Gate set · optional arities, e.g. CX:2',1],['relations','Rewrite rules · one per line',5],['semantics','Semantics and scope',3],['reference','Reference theorem',2]];
  const drafts=new Map();
  function preset(id) {
    const s=getSet(id),t=theoryById(id);
    if(s&&Object.hasOwn(EC_EVIDENCE.byId,id))return {
      family:s.name+' · '+source(s), gates:s.gates,
      relations:RULES[id].map(r=>r[0]+' · '+r[1]+' · '+(r[3]||'I')+' = '+(r[4]||'I')).join('\n'),
      semantics:EC_EVIDENCE.byId[id].semantics+' '+s.note,
      reference:PAPERS[s.paper].title+' · '+theoremOf(s)[1]+' · '+articleURL(PAPERS[s.paper])
    };
    if(t)return {family:t.name,gates:t.model,relations:t.rules.map(r=>r[1]+' = '+r[2]+' ('+r[3]+')').join('\n'),semantics:t.semantics+' '+t.limits,reference:t.theorem+' · '+articleURL(PAPERS[t.paper])};
    return EC_STARTER.defaults;
  }
  function starter(id) {
    const data=drafts.get(id)||preset(id);
    return `${heading('Build an Agda starter project','Describe your conjecture and choose a reference result. Your entries stay in this tab and go directly into the ZIP.')}
      <div class="ec-builder"><form id="ec-builder" autocomplete="off">
      <label class="choice">Starting point<select id="ec-template"><option value="">R2 → D · worked example</option>
      ${SETS.map(s=>`<option value="${s.id}" ${s.id===id?'selected':''}>${esc(s.name+' · '+source(s))}</option>`).join('')}
      ${theoryById(id)?`<option selected value="${esc(id)}">${esc(theoryById(id).name)}</option>`:''}</select></label>
      ${theoryById(id)?'<p class="ec-warn">Research notes only. Replace the language description with discrete gate names. The selected equations may be incomplete. Continuous or infinite-dimensional models may require new definitions.</p>':getSet(id)?'<p class="muted">Diagram tokens count wires from the top, starting at 0. Check derived gates and abbreviations against the source before encoding equations.</p>':''}
      ${fields.map(([name,title,n])=>`<label class="choice">${title}${n===1?`<input name="${name}" maxlength="3000" required value="${esc(data[name])}">`:`<textarea rows="${n}" name="${name}" required maxlength="30000">${esc(data[name])}</textarea>`}</label>`).join('')}
      <div class="actions"><button type="submit" class="btn primary">Generate starter ZIP ↓</button><button type="button" class="btn" id="ec-reset">Restore example</button></div>
      <p id="ec-message" role="status"></p></form>
      <section><h2>Inside your project</h2><p>The form creates named gate symbols, arities, rule labels and proof obligations. Your equations remain text until you formalise them. A successful type check of the template leaves those obligations open.</p>
      <div class="ec-inventory">${[['Starter.agda','Your signature and conditional transfer lemma'],['project.json','The five fields exactly as submitted, trimmed'],['EquaCertDemo.agda','Fixed R2 exercise using the EquaCert library'],['ReplaceR2.agda','Standalone transfer proof'],['README.md','Dependencies and commands'],['AGENTS.md','Guide for a coding agent']].map(([k,v])=>`<div><b>${k}</b><span>${v}</span></div>`).join('')}</div>
      <details class="ec-details"><summary>Preview the generated Agda</summary><div id="ec-preview"></div></details>
      <div class="actions">${btn('run','How to check the example →')}</div></section></div>`;
  }
  function bindForm(id) {
    const form=$('#ec-builder'), msg=$('#ec-message');
    const data=()=>Object.fromEntries(new FormData(form));
    function preview(){
      msg.textContent='';
      try{$('#ec-preview').innerHTML=code(EC_STARTER.files(data())['Starter.agda'])}
      catch(e){$('#ec-preview').textContent=e.message}
    }
    $('#ec-template').onchange=e=>{location.hash=url('start'+(e.target.value?'/'+e.target.value:''))};
    form.oninput=e=>{if(e.target.name){drafts.set(id,data());preview()}};
    $('#ec-reset').onclick=()=>{drafts.delete(id);for(const [k,v] of Object.entries(preset(id)))form.elements.namedItem(k).value=v;preview()};
    form.onsubmit=e=>{
      e.preventDefault();
      try{EC_STARTER.download(data(),EC_PROOF);msg.textContent='ZIP prepared. Extract it and open README.md for the two example checks.'}catch(err){msg.textContent=err.message}
    };
    preview();
  }
  function page(section,id,rule){
    if(section==='scope'&&!theoryById(id))section='verify';
    if(section==='run'&&getSet(id)&&!Object.hasOwn(EC_CODE,id))section='verify';
    const active=sections.find(([key])=>key===section)?.[0]||'';
    const body=section==='scope'?scope(theoryById(id)):active==='learn'?tutorial(id):active==='verify'?inspect(id,rule):active==='cases'?cases(id):active==='run'?reproduce(id):active==='start'?starter(id):home();
    el.innerHTML=`<article class="sub ec"><div class="ec-nav" role="navigation" aria-label="EquaCert">${sections.map(([key,title])=>`<a href="${url(key)}" ${key===(section==='scope'?'verify':active)?'aria-current="page"':''}>${title}</a>`).join('')}</div>${body}
      <div class="ec-foot"><span>Explore what is known. Verify what you read. Prove what comes next.</span><a href="#families">Circuit families →</a></div></article>`;
    if(active==='learn'){
      const lesson=Number($('.ec-work').dataset.lesson);
      if(lesson===0)truth();else if(lesson===3)independence();else derivation(lesson===2);
    }
    if(active==='verify'){
      const pick=$('#ec-pick'), k=pick.value;
      pick.onchange=()=>{location.hash=url('verify/'+pick.value)};
      $('#ec-row').onchange=e=>{location.hash=url('verify/'+k+'/'+encodeURIComponent(RULES[k][Number(e.target.value)][0]))};
      $('#ec-sketch').onclick=()=>save('RuleSketch.agda',EC_EVIDENCE.module(k));
    }
    if(active==='start')bindForm(id);
    const proof=$('[data-proof]'), zip=$('[data-zip]');
    if(proof)proof.onclick=()=>save('ReplaceR2.agda',EC_PROOF);
    if(zip)zip.onclick=()=>EC_STARTER.download({},EC_PROOF);
  }
  return {page,bridge};
})();
