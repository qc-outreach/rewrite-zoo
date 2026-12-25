'use strict';
// The graph also includes connections between models. Give each catalogue
// entry just one home here, even when it is relevant to several graph nodes.
const ruleFamilies=(()=>{
  const sections=[
    ['clifford','Clifford','qubit real qutrit prime'],
    ['extensions','Clifford extensions','ct cs realch tofhad'],
    ['discrete','Reversible and phase circuits','rev cnotcat tofcat mixedtoffoli cnot affine0 affine'],
    ['angles','Continuous angles','exactqc projectiveqc isometries ancillak channelk allzx'],
    ['control','Controlled circuits','cqc aqcclean polycontrol hqc rigcontrol rigdiscrete rigmodal pureqml pbscontrol colouredpbs'],
    ['optics','Continuous variables','cvpassiveminimal cvvacuum cvfinitephoton cvgaussian cvlagrangian cvdiscard cvqpath'],
    ['sources','Families without diagrams','comfort cxr iwama']
  ];
  // Graph identifiers for the dyadic signatures differ from the catalogue.
  // Keep the larger language for discrete control separate from Clifford.
  const owner={dyadic:'cxr',dyadicx:'cnot',affcore:'affine0',afflinear:'affine',rigdiscrete:'rigdiscrete',bscs:'cs'};
  const names={
    prime:'Qudit Clifford',cs:'Clifford+CS',rev:'Reversible circuits',rigdiscrete:'Discrete gates under control',
    exactqc:'Unitary circuits',projectiveqc:'Unitaries up to phase',allzx:'Qubit ZX calculus',
    cvqpath:'QPath amplitudes',comfort:'Real stabilizers with ancillas'
  };
  const labels={
    exactqc:'QC',alternativeqc:'QC′',qcoriginal:'Original unitary axioms',qcsimplified:'Simplified unitary axioms',
    ccqc:'Control with conjugation',cvpassiveminimal:'Passive optics (LOₚₚ)',realch:'H, Z, CZ, CH',
    cqc:'Control as a constructor',rigdiscrete:'Discrete fragments in the rig language',
    measuredterms:'Measurement terms',controlledonewire:'Shared controls',cvpprs:'Passive rewriting (PPRS)'
  };
  const wiring={selinger:'Adjacent CZ',stabilizer:'Adjacent CZ',qubit:'Structural swaps',makqubit:'Structural swaps',
    real:'Structural swaps',makreal:'Structural swaps',li:'Signed swap',qutrit:'Structural swaps'};
  const introductions={
    qubit:'Complete for any number of qubits, including global phase.',
    real:'Complete for any number of qubits, including the overall sign.',
    qutrit:'Complete for any number of qutrits. The two presentations use different phase conventions.',
    prime:'Complete at every width in each odd prime dimension. Each rule uses at most three wires.',
    cs:'The two signatures use different scalars. Each completeness result applies to its own gate set.',
    rigdiscrete:'Derivations may pass through a larger language with binary controls.',
    allzx:'Intermediate diagrams may use the full ZX calculus.',
    cvqpath:'The completeness theorem covers closed experiments. The open case is left unresolved in the paper.'
  };
  // Explicit claims stay tied to the presentation, including its width limit.
  // Absence of a claim is different from a published open problem.
  const minimality={
    qubit:'All eight rules are independent at every width.',
    real:'All ten rules are independent at every width.',
    makqubit:'Seven rules are necessary and sufficient with structural swaps, exact scalars and no ancillas.',
    makreal:'Seven rules are necessary and sufficient with structural swaps, exact signs and no ancillas.',
    qutrit:'Independence is proved for one and two qutrits.',
    ct:'Independence is proved for one qubit. The paper leaves the two-qubit case open.',
    cs:'For the ω₈ gate set, independence is proved for one and two qubits.',
    rev:'The paper leaves independence of the seven rules open.',
    cnot:'All eleven rules are independent. The dyadic bound at k = 3 gives the matching minimum.',
    dyadicx:'With X and the scalar, the minimum is k + 8 for k ≥ 2 with structural swaps and no ancillas.',
    dyadic:'For CX and Rₖ, the minimum is k + 4 for k ≥ 2 with structural swaps and no ancillas.',
    qcoriginal:'Rules k and l are redundant in the original presentation.',
    exactqc:'Each of the ten QC rule schemata is independent.',
    alternativeqc:'Each of the ten QC′ rule schemata is independent.',
    projectiveqc:'The eight phase-free rule schemata are independent.',
    ancillabounded:'The paper leaves independence of the bounded clean-ancilla extensions open.',
    channelbounded:'The paper leaves minimality of the bounded channel presentations open.',
    thesisextensions:'The thesis leaves independence of the extensions open.',
    ccqc:'The five families are independent when control and conjugation are structural.',
    hqc:'Relations E(1) and E(2) are redundant.',
    rigcontrol:'The paper leaves independence of the eight control laws open.',
    pbscontrol:'The ten equation families are independent.',
    colouredpbs:'The seventeen equation families are independent.',
    cvpassiveminimal:'The five LOₚₚ rule schemata are independent.',
    cvfinitephoton:'Phase fusion follows from the vacuum pair rule in this extension.'
  };
  const byId=new Map();
  for(const [key,section,ids] of sections){
    for(const id of ids.split(' ')){
      byId.set(id,{id,key,section,name:names[id]||familyName(id),sets:[],diagrams:0});
    }
  }
  for(const s of catalogueEntries){
    const group=byId.get(owner[s.id]||familyKey(s.id));
    if(!group)continue;
    group.sets.push(s);
    group.diagrams+=s.rows.length;
  }
  const mainResult=s=>s.id!=='lafont'&&(!s.topic||s.topic.status==='complete');
  for(const g of byId.values()){
    g.sets.sort((a,b)=>Number(mainResult(b))-Number(mainResult(a))||PAPERS[a.paper].year-PAPERS[b.paper].year);
  }
  const pretty=n=>n.toLocaleString('en-US');
  const label=s=>labels[s.id]||(s.topic?s.name:s.gates);
  const cite=s=>PAPERS[s.paper].short+' ('+PAPERS[s.paper].year+')';
  const link=g=>'#rules/'+g.id;
  const searchText=g=>norm([g.name,g.section,g.id==='prime'?'odd prime qudits':'',...g.sets.flatMap(s=>{
    const p=PAPERS[s.paper];
    return [s.name,s.gates,s.dim,s.family,p.authors,p.title,p.year,label(s),ruleScopes[s.id]];
  })].join(' '));
  const artwork=new Map();
  function drawing(g){
    if(artwork.has(g.id))return artwork.get(g.id);
    // Pick a compact actual equation with readable gates, without using a
    // scalar identity or a derived diagram count as the size of the axiom set.
    const preferred={
      qubit:'CPh',real:'ZC',qutrit:'KC',prime:'C11',ct:'TX',cs:'CSr',rev:'R3',cnot:'XC',tofhad:'105',realch:'2',
      tofcat:'TOF.1a',projectiveqc:'6',ancillak:'1',rigdiscrete:'3',rigmodal:'2',cvdiscard:'2',cvpassiveminimal:'3'
    };
    const s=g.sets.find(x=>x.rows.length&&x.id===g.id)||g.sets.find(x=>x.rows.length);
    const r=s.rows.find(row=>row[0]===preferred[g.id])||
      s.rows.find(row=>row[2]===2&&row[3].length>5&&row[3].length+row[4].length<40)||
      s.rows.find(row=>row[2]>0&&row[3].length<28)||s.rows[0];
    const svg=equation(s.kind==='legacy'?s.id:s.name,r);
    artwork.set(g.id,svg);
    return svg;
  }
  const allLink=()=>'<a class="btn primary" href="#rules/all">'+icon('grid',16)+' Browse all '+pretty(catalogueRowCount)+' diagrams</a>';
  function card(g){
    const text=g.id==='prime'?'Odd prime dimensions':g.sets.length+(g.sets.length===1?' rule set':' rule sets');
    const art=g.diagrams?'<div class="rf-art" aria-hidden="true">'+drawing(g)+'</div>':'';
    const meta=g.diagrams?text+' · '+g.diagrams+' diagrams':g.sets.map(cite).map(esc).join(' · ');
    return '<a class="rf-card" href="'+link(g)+'">'+art+'<div class="rf-caption"><div><h3>'+esc(g.name)+
      '</h3><span>'+meta+'</span></div><span class="rf-arrow" aria-hidden="true">→</span></div></a>';
  }
  let directoryHash='#rules',directoryY=0;
  function directory(){
    const params=hashParams();
    const topic=sections.some(([key])=>key===params.get('topic'))?params.get('topic'):'';
    const choices=sections.map(([key,title])=>'<option value="'+key+'"'+(key===topic?' selected':'')+'>'+title+'</option>').join('');
    el.innerHTML=`<article class="rules-gallery rf-index">
      <div class="rules-banner"><div class="wrap rules-intro">
        <div><h1>Rewrite rules</h1>
          <p>Choose a circuit family to compare complete rule sets.</p>
          <div class="rules-actions">${allLink()}<a href="#sets" class="rf-index-link">Rule set index →</a></div>
        </div>
        <a class="rules-example" href="#rule/real/CZr" aria-label="Explore the CNOT reversal rule">${equation('real',getRule(getSet('real'),'CZr'),'hero')}</a>
      </div></div>
      <div class="wrap rf-body">
        <div class="rf-tools">
          <h2>Circuit families <span id="rf-count" aria-live="polite"></span></h2>
          <div class="rf-fields">
            <select id="rf-topic" aria-label="Filter by topic"><option value="">All topics</option>${choices}</select>
            <div class="search">${icon('search',18)}<input type="search" id="rf-query" aria-label="Search families, gates or authors" placeholder="Family, gate or author"><kbd>/</kbd></div>
          </div>
        </div>
        <div id="rf-index-list"></div>
      </div></article>`;
    const box=$('#rf-query'),select=$('#rf-topic'),list=$('#rf-index-list');
    box.value=params.get('search')||'';
    select.value=topic;
    function refresh(){
      const q=box.value.trim(),terms=norm(q).split(/\s+/),p=new URLSearchParams();
      if(select.value)p.set('topic',select.value);
      if(q)p.set('search',q);
      saveHash('rules',p);
      directoryHash=lastPage;
      const hits=[...byId.values()].filter(g=>{
        if(select.value&&select.value!==g.key)return false;
        const hay=searchText(g);
        return terms.every(t=>hay.includes(t));
      });
      $('#rf-count').textContent=String(hits.length);
      const search=q?'<a class="rf-search-all" href="#rules/all?q='+encodeURIComponent(q)+'">Search all diagrams for “'+esc(q)+'” →</a>':'';
      const groups=sections.map(([key,title])=>{
        const found=hits.filter(g=>g.key===key);
        return found.length?'<section class="rf-section"><h2>'+title+'</h2><div class="rf-grid">'+found.map(card).join('')+'</div></section>':'';
      }).join('');
      list.innerHTML=search+(groups||'<div class="empty"><h3>No matching families</h3><button class="btn" type="button" data-rf-clear>Clear filters</button></div>');
    }
    list.onclick=e=>{
      if(e.target.closest('.rf-card'))directoryY=window.scrollY;
      if(e.target.closest('[data-rf-clear]')){box.value=select.value='';refresh();box.focus()}
    };
    box.oninput=select.onchange=refresh;
    refresh();
  }
  function table(g,sets,related=false){
    const sameWiring=!related&&sets.every(s=>wiring[s.id]);
    const generators=sets.every(s=>!s.topic);
    const columns=['Source',generators?'Generators':'Presentation',sameWiring?'Wiring':'Scope','Rules'];
    const rows=sets.map(s=>{
      const n=s.rows.length;
      const title=n?n+(s.kind==='legacy'||wiring[s.id]?' rules':' diagrams'):'Details';
      const values=['<a href="#papers/'+s.paper+'/'+s.id+'">'+esc(cite(s))+'</a>'+(related?'':proofStatus.forEntry(s.id,true)),esc(label(s)),
        esc(sameWiring?wiring[s.id]:ruleScopes[s.id]),'<a class="rf-view" href="'+s.href+'" aria-label="View '+esc(s.name)+' · '+esc(cite(s))+'">'+title+' <span aria-hidden="true">→</span></a>'];
      return '<tr>'+values.map((value,i)=>'<td data-label="'+columns[i]+'">'+value+'</td>').join('')+'</tr>';
    });
    return '<table class="rf-table" aria-label="'+esc(g.name)+(related?' related results':' completeness')+'"><thead><tr>'+
      columns.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>';
  }
  function independence(g){
    const claims=g.sets.filter(s=>minimality[s.id]);
    if(!claims.length)return '';
    const comparison=['qubit','real'].includes(g.id)?'<a href="#compare/'+g.id+'">Compare wiring conventions →</a>':'';
    const items=claims.map(s=>{
      const independenceClaim=['qubit','real','qutrit','ct','cs','cnot','exactqc','alternativeqc',
        'projectiveqc','ccqc','pbscontrol','colouredpbs','cvpassiveminimal'].includes(s.id);
      const minimum=['makqubit','makreal','dyadic','dyadicx','cnot'].includes(s.id);
      const id=proofStatus.edition(s.id);
      return '<li><a href="'+s.href+'">'+esc(cite(s))+'</a><span>'+esc(minimality[s.id])+
        (independenceClaim?proofStatus.mark(id,'minimal'):'')+(minimum?proofStatus.mark(id,'minimum'):'')+'</span></li>';
    });
    return `<section class="rf-minimal"><h3>Minimality</h3>
      <ul>${items.join('')}</ul>
      <details><summary>Minimal or minimum?</summary>
        <p>A complete set is <strong>minimal</strong> if removing any rule destroys completeness. It has <strong>minimum size</strong> if no smaller complete set exists under the same gate, scalar, wiring and ancilla conventions.</p>
        ${comparison}
      </details></section>`;
  }
  // The opening scalar and cancellation laws recur in several papers.
  // Choose representative equations by source label, retaining source order.
  const examples={
    selinger:['C2','C5','C6'],qubit:['E','CPh','B'],makqubit:['C4','B0','BC'],
    stabilizer:['R1','R5','R6'],real:['CX²','B','ZC'],makreal:['R4','B0','BR'],
    li:['C4','C6','C9'],qutrit:['SS′','KC','B'],
    bst:['C2','C5','C7'],ct:['T⁸','TX','CPh'],cs:['E','CPh','CSr'],bscs:['C2','C4','C5'],
    cnot:['TX','CPh','C²T'],rigperm:['2','3','7'],
    qcoriginal:['1','5','6'],qcsimplified:['4','5','6'],exactqc:['5','7','9'],alternativeqc:['2','8','9'],
    controlledonewire:['1','2','7'],thesisextensions:['3','4','5'],ancillabounded:['2','3','5'],
    channelbounded:['2','6','7']
  };
  function detail(g){
    const main=g.sets.filter(mainResult),related=g.sets.filter(s=>!mainResult(s));
    const rendered=g.sets.filter(s=>s.rows.length);
    const info=introductions[g.id];
    const relatedTable=related.length?'<section class="rf-related"><h2>Related results</h2>'+table(g,related,true)+'</section>':'';
    const groups=rendered.map(s=>catalogueRules(s,s.rows,true,label(s),examples[s.id])).join('');
    el.innerHTML=`<article class="rules-gallery rf-detail">
      <div class="rules-banner"><div class="wrap rf-title">
        <div><a class="rf-back" href="${esc(directoryHash)}">← Circuit families</a><h1>${esc(g.name)}</h1></div>
        ${allLink()}
      </div></div>
      <div class="wrap rf-body">
        <section class="rf-complete"><h2>Completeness</h2>
          ${info?'<p>'+esc(info)+'</p>':''}
          ${proofStatus.legend('Completeness checks')}
          ${table(g,main)}
          ${independence(g)}
        </section>
        ${relatedTable}
        ${groups?'<section class="rf-illustrations"><div class="heading"><h2>Illustrated rules <span>'+g.diagrams+' diagrams</span></h2>'+coverageGuide()+'</div><div id="rf-diagrams">'+groups+'</div></section>':''}
      </div></article>`;
    if(groups)$('#rf-diagrams').onclick=toggleRules;
  }
  function render(id,previous){
    const group=byId.get(id);
    if(group){detail(group);return {title:group.name+' | Rules'}}
    const restore=directoryHash===location.hash&&previous.startsWith('#rules/')&&previous!=='#rules/all';
    directory();
    if(restore&&directoryY)window.scrollTo(0,directoryY);
    return {title:'Rules',restored:restore&&!!directoryY};
  }
  // Existing query links point to the diagram gallery. Directory searches
  // have their own parameter so the two views can be bookmarked separately.
  function isGallery(id,params){
    return id==='all'||(!id&&['q','family','dim','result','coverage'].some(k=>params.has(k)));
  }
  return {render,isGallery,byId};
})();
