// Circuit proof experiments. Independent of the renderer except for catalogue links and SVGs.
const labPage = (() => {
  'use strict';
  const by = id => document.getElementById('lab-'+id);
  const component = id => `<div id="lab-${id}"></div>`;
  const blake = (page,text) => ext('https://arxiv.org/pdf/2602.09874#page='+page,text);
  const makary = (page,text) => ext('https://arxiv.org/pdf/2612.04550#page='+page,text);
  const row = (set,code) => RULES[set].find(r=>r[0]===code);
  const ruleLink = (set,r) => `<a href="${ruleHref(getSet(set),r)}">${esc(r[0])}</a>`;
  // Long circuits can scroll horizontally inside their own focusable field.
  function readableEquation(set,r){
    const svg=equation(set,r);
    const width=Number(svg.match(/<svg[^>]*\bwidth="(\d+)"/)?.[1]);
    return width ? svg.replace('<svg ',`<svg style="min-width:${Math.ceil(width*.76)}px" `) : svg;
  }
  const tokens = word => word ? word.split(' ') : [];
  const group = (name,options,active) =>
    `<div class="lp-options" role="group" aria-label="${esc(name)}">${options.map(([id,text])=>
      `<button type="button" id="lab-${id}" aria-pressed="${active===id}">${text}</button>`).join('')}</div>`;
  function connect(ids,fn) {
    for(const id of ids) by(id).onclick = ()=>{
      for(const other of ids) by(other).setAttribute('aria-pressed',String(other===id));
      fn(id);
    };
  }
  const sources = html => `<div class="lp-sources"><b>Sources</b>${html}</div>`;
  const audit = (set,rows,mod) => `<table class="lp-table">
    <thead><tr><th>Rule</th><th>Left</th><th>Right</th><th>Mod ${mod}</th></tr></thead>
    <tbody>${rows.map(({r,a,b,ok})=>`<tr>
      <td>${ruleLink(set,r)}<span>${esc(r[1])}</span></td><td>${a}</td><td>${b}</td>
      <td class="${ok?'':'lp-unequal'}">${a%mod} ${ok?'=':'≠'} ${b%mod}</td></tr>`).join('')}</tbody></table>`;

  // Use generator counts, not counts of the drawn shorthand symbols.
  // Blake, Figures 2–7 and 9. Wire permutations are structural here.
  const signatures = {
    qubit:['H','S','CX','w'], real:['H','Z','CX','m'], qutrit:['H','S','CX','w'],
    ct:['H','T','CX','w'], cs:['H','S','CS','w'], cnot:['T','X','CX','w'],
    makqubit:['H','S','CZ','w'], makreal:['H','Z','CZ','m']
  };
  const names = (set,g) => g==='w'?(set==='qutrit'?'ω₁₂':'ω₈'):g==='m'?'−1':g==='CX'&&set==='qutrit'?'SUM':g;
  const shortcuts = {
    ct: {S:{T:2},X:{H:2,T:4},Td:{T:7},CH:{H:2,T:16,CX:1},oH:{H:3,T:16,CX:1},CS:{T:9,CX:2}},
    cs: {CX:{H:2,CS:2}}, qutrit:{K:{H:2}}, cnot:{Z:{T:4},Td:{T:7}}
  };
  function counts(set,word) {
    const gates=signatures[set], v=gates.map(()=>0);
    for(const token of tokens(word)){
      const [,type,digits]=token.match(/^([A-Za-z]+)(\d*)$/);
      if(type==='W')continue;
      let expansion = shortcuts[set]?.[type];
      if(type==='P' && set==='cnot') expansion = {T:1,CX:2*(digits.length-1)};
      if(!expansion)expansion={[type]:type==='w'||type==='m'?Number(digits||1):1};
      for(const [g,n] of Object.entries(expansion)){
        const index=gates.indexOf(g);
        if(index<0)throw new Error(`Unknown generator ${token} in ${set}`);
        v[index]+=n;
      }
    }
    return v;
  }
  const vectors = set => RULES[set].map(r=>({r,l:counts(set,r[3]),h:counts(set,r[4])}));
  const dot = (v,w) => v.reduce((sum,c,i)=>sum+c*w[i],0);
  function evaluate(matrix,w,m) {
    return matrix.map(({r,l,h})=>{
      const a=dot(l,w),b=dot(h,w);
      return {r,a,b,ok:a%m===b%m};
    });
  }
  // All nonzero weight vectors modulo 2–12, trying single gates first.
  function findWeights(matrix,target) {
    const width=matrix[0].l.length;
    const differences=matrix.map(({r,l,h})=>({r,d:l.map((v,i)=>v-h[i])}));
    const tests=[differences.find(x=>x.r===target),...differences.filter(x=>x.r!==target)];
    for(const single of [true,false]){
      for(let m=2;m<=12;m++){
        const w=Array(width).fill(0);
        const limit=single?width+1:m**width;
        for(let code=1;code<limit;code++){
          let x=code;
          for(let j=0;j<width;j++){
            w[j]=single?Number(j===code-1):x%m;
            x=Math.floor(x/m);
          }
          if(tests.every(({d},i)=>(dot(d,w)%m!==0)===(i===0)))return {m,w};
        }
      }
    }
    return null;
  }

  // The replay reads C2, C3 and C4 from the catalogue. Each step matches
  // a literal generator substring. A zero-wire factor commutes to the front.
  function deriveEuler(){
    const goal=row('qubit','E');
    let word=tokens(goal[3]);
    const frames=[{word,info:'Start with the left side of E.'}];
    const moves=[
      ['C3',true,0,'Insert S⁴ before H S H.'],
      ['C3',true,7,'Insert another S⁴ on the right.'],
      ['C2',true,8,'Insert H H just after the first S in the final block of four.'],
      ['C4',false,3,'Replace the outlined S H S H S H by ω₈. The scalar moves freely to the front.']
    ];
    for(const [code,reverse,pos,info] of moves){
      const r=row('makqubit',code), from=tokens(r[reverse?4:3]), to=tokens(r[reverse?3:4]);
      if(pos>word.length || word.slice(pos,pos+from.length).join(' ')!==from.join(' '))throw new Error('Euler step mismatch');
      word=[...word.slice(0,pos),...to,...word.slice(pos+from.length)];
      if(code==='C4')word=[...word.filter(t=>t==='w'),...word.filter(t=>t!=='w')];
      frames.push({word,info,code,pos:code==='C4'?0:pos,n:to.length});
    }
    if(word.join(' ')!==goal[4])throw new Error('Euler target mismatch');
    return frames;
  }
  function wire(word,mark=()=>'',attrs=''){
    const letters=word.map(x=>x==='w'?'ω₈':x[0]);
    return `<div class="lp-wire ${attrs}" role="img" aria-label="${letters.join(' ')}">${letters.map((g,i)=>
      `<span class="lp-gate ${g==='ω₈'?'lp-scalar':''} ${mark(g,i)}">${g}</span>`).join('')}</div>`;
  }
  function euler(){
    by('body').innerHTML=`
      <h2>Can seven rules derive Euler’s identity?</h2>
      <p>Remove E from Blake’s eight qubit Clifford equations, then try a different set of seven.</p>
      <section class="lp-panel">
        <div class="lp-line"><a href="#rule/qubit/E">Qubit Clifford · E</a>
        ${group('Available rules',[['delete','Blake without E'],['derive','Makary’s seven']],'delete')}</div>
        ${component('euler')}
      </section>
      <div class="lp-after">
        <h3>Minimal and minimum</h3>
        <p>Each of <a href="#set/qubit">Blake’s eight rules</a> is necessary in that list. A different set can be smaller. With exact phases, structural wire permutations and no ancillas, Makary proves a minimum of seven. The paper gives a translation between CX and CZ that preserves rule arity.</p>
        <p>The replay checks one identity using three of <a href="#set/makqubit">Makary’s rules</a>. The completeness proof and lower bound are separate results.</p>
        ${sources(blake(16,'Blake · Figure 8')+makary(4,'Makary · Figure 1')+makary(11,'Makary · §§6.2–6.3'))}
      </div>`;
    let selected='H', index=0;
    const frames=deriveEuler(), goal=row('qubit','E');
    function parity(){
      const w=signatures.qubit.map(g=>Number(g===selected));
      const rows=evaluate(vectors('qubit'),w,2);
      const others=rows.filter(x=>x.r!==goal), changes=others.filter(x=>!x.ok);
      const {a,b}=rows.find(x=>x.r===goal);
      const side=(label,word,n)=>`<div class="lp-side"><span>${label}</span>
        ${wire(tokens(word),g=>g===selected?'lp-lit':'')}<b>${n} · ${n%2?'odd':'even'}</b></div>`;
      by('witness').innerHTML=`
        <div class="lp-diagram">${side('E left',goal[3],a)}${side('E right',goal[4],b)}</div>
        <div class="lp-verdict ${changes.length?'lp-amber':''}" aria-live="polite">
          <h3>${changes.length?'Inconclusive · CZ also changes S parity':'E is independent of the other seven rules'}</h3>
          <p>${changes.length?'Both E and CZ change the parity of the S count. A rewrite using CZ can erase the distinction between the two sides.':'Every remaining equation preserves H parity. Adding the same surrounding circuit adds the same count on both sides. E changes even to odd, so no sequence of those rewrites can derive it.'}</p>
        </div>
        <details><summary>${others.length-changes.length} of 7 rules preserve ${selected} parity · Inspect counts</summary>
          ${audit('qubit',others,2)}</details>`;
    }
    function replay(){
      const {word,code,pos,n,info}=frames[index], done=index===frames.length-1;
      const mark=(_,i)=>index===3&&i>=3&&i<9?'lp-outline':i>=pos&&i<pos+n?'lp-lit':'';
      by('frame').innerHTML=`
        <div class="lp-diagram">${wire(word,mark,'lp-long')}</div>
        <div class="lp-verdict" aria-live="polite">
          <h3>${done?'E derived · ':''}Step ${index} of 4 ${code?' · '+ruleLink('makqubit',row('makqubit',code)):''}</h3>
          <p>${info}</p>
        </div>`;
      by('prev').disabled=index===0;
      by('next').textContent=done?'Replay':'Next step →';
      for(let i=0;i<5;i++)by('frame-'+i).setAttribute('aria-pressed',String(i===index));
    }
    function show(mode){
      if(mode==='delete'){
        by('euler').innerHTML=`<div class="lp-line lp-minor"><span>Count modulo 2</span>${group('Gate to count',[['H','H gates'],['S','S gates']],selected)}</div>
          ${component('witness')}<div class="lp-more"><a href="#lab/test/qubit/E">Try other rules and weights →</a></div>`;
        connect(['H','S'],g=>{selected=g;parity()});
        parity();
      }else{
        by('euler').innerHTML=`<div class="lp-line lp-minor"><span>Target · ω₈ S³ H S³</span><span>Four checked rewrites</span></div>
          ${component('frame')}
          <div class="lp-line lp-stepper">
            <button type="button" class="btn" id="lab-prev">← Back</button>
            ${group('Go to step',frames.map((_,i)=>['frame-'+i,i]),'frame-'+index)}
            <button type="button" class="btn primary" id="lab-next">Next step →</button>
          </div>
          <details><summary>Derivation transcript</summary>${frames.map(({word,code},i)=>`
            <div class="lp-transcript"><b>${i}</b><span>${word.map(t=>t==='w'?'ω₈':t[0]).join(' ')}</span>${code?ruleLink('makqubit',row('makqubit',code)):'Start'}</div>`).join('')}</details>`;
        connect(frames.map((_,i)=>'frame-'+i),id=>{index=Number(id.slice(-1));replay()});
        by('next').onclick=()=>{index=(index+1)%frames.length;replay()};
        by('prev').onclick=()=>{index=Math.max(0,index-1);replay()};
        replay();
      }
    }
    connect(['delete','derive'],show);
    show('delete');
  }
  function tester(set,code){
    if(!Object.hasOwn(signatures,set))set='qubit';
    const target=row(set,code)||row(set,'E')||RULES[set][0];
    const gates=signatures[set], matrix=vectors(set), s=getSet(set);
    const numbers=(start,end)=>Array.from({length:end-start+1},(_,i)=>i+start);
    const options=(values,current)=>values.map(([k,label])=>
      `<option value="${esc(k)}" ${current===k?'selected':''}>${esc(label)}</option>`).join('');
    const select=(key,label,values,current)=>`<label>${label}<select id="lab-${key}">${options(values,current)}</select></label>`;
    const moduli=numbers(2,12).map(m=>[m,m]);
    const label=(id)=>getSet(id).name+' · '+PAPERS[getSet(id).paper].short;
    const maxArity=Math.max(...matrix.map(x=>x.r[2]));
    const all='All equations';
    const bounds=[[maxArity,all],...numbers(Math.max(1,target[2]),maxArity-1).reverse().map(n=>[n,'Up to '+n+' wire'+(n>1?'s':'')])];
    const pref=target[0]==='E'?0:gates.findIndex((_,i)=>counts(set,target[3])[i]!==counts(set,target[4])[i]);
    by('body').innerHTML=`
      <h2>Can a gate count prove independence?</h2>
      <p>Remove one rule. Assign a weight to each generator and add the weights on each side, modulo the chosen number. A successful test distinguishes only the removed rule.</p>
      <section class="lp-panel">
        <div class="lp-fields">
          ${select('set','Presentation',Object.keys(signatures).map(id=>[id,label(id)]),set)}
          ${select('target','Remove rule',RULES[set].map(r=>[r[0],r[0]+' · '+r[1]]),target[0])}
          ${select('width','Rules in scope',bounds,maxArity)}
        </div>
        <div class="lp-equation" tabindex="0">${readableEquation(set,target)}</div>
        <div class="lp-line lp-weightrow">
          <div class="lp-fields lp-weights">
            ${select('mod','Modulus',moduli,2)}
            ${gates.map((g,i)=>select('w'+i,names(set,g),[[0,0],[1,1]],Number(i===Math.max(0,pref)))).join('')}
          </div>
          <button type="button" class="btn primary" id="lab-auto">Find weights</button>
        </div>
        ${component('computed')}
        <details id="lab-audit"><summary id="lab-auditlabel">Inspect retained equations</summary>${component('rows')}</details>
      </section>
      <div class="lp-after">
        <h3>Why the test works</h3>
        <p>Each gate contributes its weight every time it occurs. Sequential and parallel composition both add the counts. Wire permutations contribute zero. Replacing a subcircuit therefore preserves the residue whenever the equation used does. If the two target residues differ, the retained rules cannot derive that equation.</p>
        <p>“Find weights” tries all generator weights from 0 to one less than the modulus for each modulus from 2 to 12. Other interpretations can prove independence even if every one of these tests fails.</p>
        <p>These eight presentations use structural wire permutations. The sums expand abbreviations into primitive gates before counting. A width limit excludes larger rules and applies only to derivations within that width. The test checks independence for the selected equations. It does not check completeness.</p>
        ${sources(`<a href="#set/${set}">${esc(s.name)}</a>`+blake(13,'Blake · Separation')+blake(19,'Blake · Shortcuts')+makary(10,'Makary · Symmetric presentations'))}
      </div>`;
    const weights=gates.map((_,i)=>by('w'+i));
    const setWeights=(w,m)=>{
      by('mod').value=m;
      const choices=numbers(0,m-1).map(n=>[n,n]);
      weights.forEach((select,i)=>select.innerHTML=options(choices,w[i]%m));
    };
    const getWeights=()=>weights.map(input=>Number(input.value));
    const scoped=()=>matrix.filter(x=>x.r[2]<=Number(by('width').value));
    function calculate(auto){
      const m=Number(by('mod').value),w=getWeights(), rows=evaluate(scoped(),w,m);
      const {a,b,ok}=rows.find(x=>x.r===target);
      const others=rows.filter(x=>x.r!==target), exceptions=others.filter(x=>!x.ok);
      const success=!ok&&!exceptions.length;
      const bounded=Number(by('width').value)<maxArity;
      const context=bounded?' within the selected width':' in this presentation';
      const msg=auto==='none'?'No separating weights found for moduli 2 through 12. The previous weights are still shown.':
        ok?'Both sides of the removed rule have the same residue. Try different weights or a different modulus.':
        exceptions.length?`The retained ${exceptions.length===1?'rule':'rules'} ${exceptions.map(({r})=>ruleLink(set,r)).join(', ')} also ${exceptions.length===1?'changes':'change'} the residue.`:
          `Every retained equation preserves this residue${context}. The two sides of ${ruleLink(set,target)} differ, so the remaining equations cannot connect them.`;
      const sum=w.map((v,i)=>v?(v===1?'':v+' × ')+'#'+names(set,gates[i]):'').filter(Boolean).join(' + ')||'0';
      by('computed').innerHTML=`
        <div class="lp-verdict ${success?'':'lp-amber'}" aria-live="polite">
          <div class="lp-line"><h3>${success?esc(target[0])+' is independent'+context:'Inconclusive'}</h3>
            <b class="lp-residue">${a%m} ${ok?'=':'≠'} ${b%m} (mod ${m})</b></div>
          <p>${msg}</p>
          <div class="lp-math">${sum} · Left ${a} → ${a%m} · Right ${b} → ${b%m}</div>
        </div>`;
      by('auditlabel').textContent=`${others.length-exceptions.length} of ${others.length} retained rules preserve this residue · Inspect sums`;
      by('rows').innerHTML=audit(set,others,m);
    }
    by('set').onchange=e=>{location.hash='#lab/test/'+e.target.value};
    by('target').onchange=e=>{location.hash='#lab/test/'+set+'/'+encodeURIComponent(e.target.value)};
    by('width').onchange=()=>calculate();
    for(const input of weights)input.onchange=()=>calculate();
    by('mod').onchange=()=>{setWeights(getWeights(),Number(by('mod').value));calculate()};
    by('auto').onclick=()=>{
      const found=findWeights(scoped(),target);
      if(found)setWeights(found.w,found.m);
      calculate(found?'found':'none');
    };
    calculate();
  }

  // Complex entries [real, imaginary]. The entire matrix shares one phase.
  const plus=([a,b],[c,d])=>[a+c,b+d];
  const times=([a,b],[c,d])=>[a*c-b*d,a*d+b*c];
  const phaseOf=angle=>[Math.cos(angle),Math.sin(angle)];
  const conjugate=([a,b])=>[a,-b];
  const size=([a,b])=>Math.hypot(a,b);
  function qutritMatrix(word){
    return [0,1,2].flatMap(x=>{
      let state=[0,1,2].map(j=>[Number(j===x),0]);
      for(const token of tokens(word)){
        if(token==='H0'){
          state=[0,1,2].map(y=>state.reduce((a,z,k)=>
            plus(a,times(z,phaseOf(2*Math.PI*k*y/3))),[0,0]).map(v=>v/Math.sqrt(3)));
        }else if(token==='S0')state[2]=times(state[2],phaseOf(2*Math.PI/3));
        else if(/^w\d*$/.test(token))state=state.map(z=>times(z,phaseOf(Math.PI*Number(token.slice(1)||1)/6)));
        else throw new Error('Unsupported qutrit operator');
      }
      return state;
    });
  }
  function checkPhase(r,projective){
    const l=qutritMatrix(r[3]),h=qutritMatrix(r[4]);
    const overlap=l.reduce((v,z,i)=>plus(v,times(z,conjugate(h[i]))),[0,0]);
    const phase=projective&&size(overlap)>1e-12?overlap.map(c=>c/size(overlap)):[1,0];
    const aligned=h.map(z=>times(z,phase));
    const error=Math.max(...l.map((z,i)=>size(plus(z,aligned[i].map(c=>-c)))));
    return {l,h,aligned,phase,error};
  }
  function phaseLab(){
    const corrected=row('qutrit','E');
    const printed=corrected.slice();
    printed[4]=printed[4].replace(/\bw\b/,'w7');
    let which='corrected', convention='exact', input=0;
    by('body').innerHTML=`
      <h2>Can a global phase hide an error?</h2>
      <p>Compare the qutrit Euler equation as printed in Blake’s Figure 4 with the correction in EquaCert. Switch the equality convention to see which tests detect the sign.</p>
      <section class="lp-panel">
        <div class="lp-line">
          ${group('Right side scalar',[['corrected','Corrected · ω₁₂'],['printed','Printed · ω₁₂⁷']],which)}
          ${group('Equality convention',[['exact','Exact'],['projective','Up to phase']],convention)}
        </div>
        ${component('comparison')}
        <div class="lp-line lp-minor"><span>Inspect a basis input</span>
          ${group('Qutrit input',[['x0','|0⟩'],['x1','|1⟩'],['x2','|2⟩']],'x0')}</div>
        ${component('amplitudes')}
      </section>
      <div class="lp-after">
        <h3>What is being checked?</h3>
        <p>The ratio ω₁₂⁷ / ω₁₂ is −1. The original right side has the opposite sign in every matrix entry. Exact equality keeps that sign. Equality up to phase permits multiplying the entire matrix by a single complex number of modulus one.</p>
        <p>The browser applies the positive Fourier gate H and the phase gate S = diag(1, 1, exp(2πi/3)) to all three inputs. In phase mode the matrix inner product selects a common phase factor. The largest entrywise difference must be below 10⁻¹⁰. This numerical check tests one equation.</p>
        ${sources('<a href="#rule/qutrit/E">Qutrit E</a>'+blake(9,'Blake · Figure 4')+ext('https://arxiv.org/pdf/2612.27300#page=25','EquaCert · Table 2'))}
      </div>`;
    function value([a,b]){
      const number=x=>Math.abs(x)<.0005?'0':x.toFixed(3).replace('-','−');
      if(Math.abs(b)<.0005)return number(a);
      return `${number(a)} ${b<0?'−':'+'} ${number(Math.abs(b))}i`;
    }
    function render(){
      const r=which==='corrected'?corrected:printed;
      const {l,h,aligned,phase,error}=checkPhase(r,convention==='projective');
      const pass=error<1e-10;
      const explanation=which==='corrected'?'The corrected scalar gives the same matrix on both sides.':
        pass?'One factor of −1 aligns every entry. This convention misses the sign error.':
        'The right side differs by a factor of −1. Exact equality detects the sign error.';
      const residual=error<1e-12?'below 10⁻¹²':error.toFixed(6);
      const svg=readableEquation('qutrit',r);
      by('comparison').innerHTML=`
        <div class="lp-equation" tabindex="0"><span>${which==='printed'?'Original equation under test · Blake, Figure 4':'Corrected equation · EquaCert, Table 2'}</span>${svg}</div>
        <div class="lp-verdict ${pass?'':'lp-amber'}" aria-live="polite">
          <h3>${pass?'Pass':'Fail'} · ${convention==='exact'?'Exact equality':'Equality up to global phase'}</h3>
          <p>${explanation}</p>
          <div class="lp-math">9 entries · Maximum difference ${residual} · Right side multiplied by ${phase[0]<0?'−1':'1'}</div>
        </div>`;
      by('amplitudes').innerHTML=`
        <div class="lp-amps" aria-live="polite">${[0,1,2].map(y=>{
          const i=input*3+y;
          return `<div><b>Output |${y}⟩</b><div>Left <span>${value(l[i])}</span></div>
            <div>Right <span>${value(h[i])}</span></div>
            ${convention==='projective'?`<div>Aligned <span>${value(aligned[i])}</span></div>`:''}</div>`;
        }).join('')}</div>`;
    }
    connect(['corrected','printed'],key=>{which=key;render()});
    connect(['exact','projective'],key=>{convention=key;render()});
    connect(['x0','x1','x2'],key=>{input=+key.slice(1);render()});
    render();
  }

  return function labPage(id,set,code){
    const tabs=[['euler','Euler proof'],['test','Independence'],['phase','Global phase']];
    if(!tabs.some(([key])=>key===id))id='euler';
    el.innerHTML=`<article class="sub proof-lab">
      <div class="lp-header"><h1>Proof lab</h1>
        <div class="lp-tabs" role="group" aria-label="Experiments">
          ${tabs.map(([key,title])=>`<a href="#lab/${key}" ${key===id?'aria-current="page"':''}>${title}</a>`).join('')}
        </div>
      </div>
      <div id="lab-body"></div>
    </article>`;
    if(id==='test')tester(set,code);
    else if(id==='phase')phaseLab();
    else euler();
  };
})();
