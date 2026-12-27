'use strict';
// Keep each presentation and its diagrams together in one family.
const ruleFamilies=(()=>{
  const sections=[
    ['clifford','Clifford','qubit real qutrit prime comfort pauli graphs'],
    ['extensions','Clifford extensions','ct cs realch tofhad integral qutritT quditT cyclotomic'],
    ['discrete','Reversible and phase circuits','rev cnotcat tofcat mixedtoffoli cnot cxr affine0 affine lafont iwama permutations'],
    ['angles','Continuous angles','exactqc projectiveqc isometries ancillak channelk rotations synthesis matchgates'],
    ['control','Controlled circuits','sumtypes cqc aqcclean polycontrol hqc rigcontrol rigdiscrete rigmodal pureqml pbscontrol colouredpbs'],
    ['optics','Continuous variables','cvpassiveminimal cvvacuum cvfinitephoton cvgaussian cvlagrangian cvdiscard cvqpath cvzwlifting']
  ];
  // Graph identifiers for the dyadic signatures differ from the catalogue.
  // Keep the larger language for discrete control separate from Clifford.
  const owner={dyadic:'cxr',dyadicx:'cnot',affcore:'affine0',afflinear:'affine',rigdiscrete:'rigdiscrete',bscs:'cs',
    fengancilla:'mixedtoffoli',iwamaDAC:'iwama',channeluniversal:'channelk',
    qcwidth:'exactqc',signaturewidth:'exactqc',qceulerlimit:'exactqc',controlbases:'cqc',rigv:'rigcontrol',
    cvfockapplications:'cvzwlifting',moves160308788:'cvpassiveminimal',moves0307177:'synthesis',moves0701194:'cnotcat',moves250107939:'pauli',
    moves231106133:'channelk',moves0209120:'synthesis',moves180311534:'cvgaussian',moves190705087:'cnotcat',
    moves240112017:'channelk',moves190203178:'graphs',moves210910210:'graphs',moves230908676:'pauli',
    moves180305047:'qutritT',moves180303228:'qutritT',moves201107970:'quditT',moves200105997:'cs',
    moves150104944:'cyclotomic',moves14094355:'cyclotomic',moves160806596:'cyclotomic',
    moves260305675:'matchgates',moves0406176:'synthesis',moves0407010:'synthesis',moves0308045:'synthesis',moves0303039:'synthesis'};
  const selectedFamily={'Clifford':'qubit','Clifford extensions':'ct','CNOT-dihedral':'cnot','Continuous angles':'rotations'};
  const names={
    graphs:'Graph states',pauli:'Pauli operators',qutritT:'Qutrit Clifford+T',quditT:'Qudit Clifford+T',
    permutations:'Wire permutations',sumtypes:'Direct sums',lafont:'Boolean and linear maps',
    rotations:'Phase gadgets and Pauli rotations',synthesis:'Controlled rotations and synthesis',matchgates:'Matchgates',
    cyclotomic:'Other Clifford extensions',cvzwlifting:'Fock space and infinite ZW',
    prime:'Qudit Clifford',cs:'Clifford+CS',rev:'Reversible circuits',rigdiscrete:'Discrete gates under control',
    exactqc:'Unitary circuits',projectiveqc:'Unitaries up to phase',
    cvqpath:'Path & QPath',iwama:'Boolean oracles',comfort:'Real stabilizers with ancillas'
  };
  const labels={
    exactqc:'QC',alternativeqc:'QC′',qcoriginal:'Original unitary axioms',qcsimplified:'Simplified unitary axioms',
    ccqc:'Control with conjugation',cvpassiveminimal:'Passive optics (LOₚₚ)',realch:'H, Z, CZ, CH',
    cqc:'Control as a constructor',rigdiscrete:'Discrete fragments in the rig language',
    measuredterms:'Measurement terms',controlledonewire:'Shared controls',cvpprs:'Passive rewriting (PPRS)'
  };
  const wiring={orderedQ:'Adjacent CZ',orderedR:'Adjacent CZ',selinger:'Adjacent CZ',stabilizer:'Adjacent CZ',qubit:'Structural swaps',makqubit:'Structural swaps',
    real:'Structural swaps',makreal:'Structural swaps',li:'Signed swap',qutrit:'Structural swaps'};
  const introductions={
    qubit:'Complete for any number of qubits, including global phase.',
    real:'Complete for any number of qubits, including the overall sign.',
    qutrit:'Complete for any number of qutrits. The two presentations use different phase conventions.',
    prime:'Complete at every width in each odd prime dimension. Each rule uses at most three wires.',
    cs:'The two signatures use different scalars. Each completeness result applies to its own gate set.',
    rigdiscrete:'Derivations may pass through a larger language with binary controls.',
    cvqpath:'Path covers complex mode matrices. QPath covers closed experiments with number states.'
  };
  // Explicit claims stay tied to the presentation, including its width limit.
  // Absence of a claim is different from a published open problem.
  const minimality={
    qubit:'All eight rules are independent at every width.',
    real:'All ten rules are independent at every width.',
    orderedQ:'Eight rules are necessary and sufficient on ordered wires with adjacent CZ.',
    orderedR:'Ten rules are necessary and sufficient on ordered wires with adjacent CZ.',
    makqubit:'Seven rules are necessary and sufficient with structural swaps, exact scalars and no ancillas.',
    makreal:'Seven rules are necessary and sufficient with structural swaps, exact signs and no ancillas.',
    qutrit:'Independence is proved for one and two qutrits.',
    ct:'Independence is proved for one qubit. The paper leaves independence of the full two-qubit list open.',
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
    colouredpbs:'The seventeen equation families are independent when the label monoid has more than one element.',
    cvpassiveminimal:'The five LOₚₚ rule schemata are independent.',
    cvfinitephoton:'Phase fusion follows from the vacuum pair rule in this extension.'
  };
  const byId=new Map();
  for(const [key,section,ids] of sections){
    for(const id of ids.split(' ')){
      byId.set(id,{id,key,section,name:names[id]||familyName(id),sets:[],diagrams:0});
    }
  }
  const mainResult=s=>!s.role&&(!s.topic||s.topic.status==='complete');
  for(const s of circuitRuleEntries){
    if(!mainResult(s)&&!s.rows.length)continue;
    ruleScopes[s.id]??=s.scope;
    const key=s.paper==='lafont'?'lafont':s.owner||owner[s.id]||familyKey(s.id)||selectedFamily[s.family];
    const group=byId.get(key);
    if(!group)continue;
    group.sets.push(s);
    group.diagrams+=s.rows.length;
  }
  for(const g of byId.values()){
    g.sets.sort((a,b)=>Number(mainResult(b))-Number(mainResult(a))||PAPERS[a.paper].year-PAPERS[b.paper].year);
  }
  const label=s=>labels[s.id]||(s.topic||s.paper==='lafont'?s.name:s.gates);
  const cite=s=>PAPERS[s.paper].short+' ('+citationYear(PAPERS[s.paper])+')';
  const link=g=>'#rules/'+g.id;
  const searchText=g=>norm([g.name,g.section,g.id==='prime'?'odd prime qudits':'',...g.sets.flatMap(s=>{
    const p=PAPERS[s.paper];
    return [s.name,s.gates,s.dim,s.family,companionSearch(s),p.authors,p.title,citationYear(p),label(s),ruleScopes[s.id]];
  })].join(' '));
  const artwork=new Map();
  function drawing(g){
    if(artwork.has(g.id))return artwork.get(g.id);
    // Pick a compact actual equation with readable gates, without using a
    // scalar identity or a derived diagram count as the size of the axiom set.
    const preferred={
      qubit:'CPh',real:'ZC',qutrit:'KC',prime:'C11',ct:'TX',cs:'CSr',rev:'R3',cnot:'XC',tofhad:'105',realch:'2',
      tofcat:'TOF.1a',projectiveqc:'6',ancillak:'1',rigdiscrete:'3',rigmodal:'2',cvdiscard:'3',cvpassiveminimal:'3'
    };
    const s=g.sets.find(x=>x.rows.length&&x.id===g.id)||g.sets.find(x=>x.rows.length);
    const r=s.rows.find(row=>row[0]===preferred[g.id])||
      s.rows.find(row=>row[2]===2&&row[3].length>5&&row[3].length+row[4].length<40)||
      s.rows.find(row=>row[2]>0&&row[3].length<28)||s.rows[0];
    const svg=catalogueDrawing(s,r);
    artwork.set(g.id,svg);
    return svg;
  }
  const allLink=()=>'<a class="btn primary" href="#rules/all">'+icon('grid',16)+' Browse all diagrams</a>';
  function card(g){
    const text=g.id==='prime'?'Odd prime dimensions':g.sets.length+(g.sets.length===1?' rule set':' rule sets');
    const art=g.diagrams?'<div class="rf-art" aria-hidden="true">'+drawing(g)+'</div>':'';
    const meta=g.diagrams?text+' · '+g.diagrams+' diagrams':g.sets.map(cite).map(esc).join(' · ');
    return '<a class="rf-card" href="'+link(g)+'">'+art+'<div class="rf-caption"><div><h3>'+esc(g.name)+
      '</h3><span>'+meta+'</span></div><span class="rf-arrow" aria-hidden="true">→</span></div></a>';
  }
  let directoryHash='#rules/families',directoryY=0;
  function directory(){
    const params=hashParams();
    const topic=sections.some(([key])=>key===params.get('topic'))?params.get('topic'):'';
    const choices=sections.map(([key,title])=>'<option value="'+key+'"'+(key===topic?' selected':'')+'>'+title+'</option>').join('');
    el.innerHTML=`<article class="rules-gallery rf-index">
      <div class="rules-banner"><div class="wrap rf-title">
        <div>${galleryBackLink()}<h1>Rewrite rules</h1>
          <p>Choose a circuit family to compare rule sets.</p>
        </div>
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
      saveHash('rules/families',p);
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
  function table(g,sets){
    const sameWiring=sets.every(s=>wiring[s.id]);
    const generators=sets.every(s=>!s.topic);
    const columns=['Source',generators?'Generators':'Presentation',sameWiring?'Wiring':'Scope','Rules'];
    const rows=sets.map(s=>{
      const n=s.rows.length;
      const title=n?n+(s.kind==='legacy'||wiring[s.id]?' rules':' diagrams'):'Details';
      const values=['<a href="#papers/'+s.paper+'/'+s.id+'">'+esc(cite(s))+'</a>',esc(label(s)),
        '<span>'+esc(sameWiring?wiring[s.id]:ruleScopes[s.id])+proofStatus.forEntry(s.id,true)+'</span>','<a class="rf-view" href="'+s.href+'" aria-label="View '+esc(s.name)+' · '+esc(cite(s))+'">'+title+' <span aria-hidden="true">→</span></a>'];
      return '<tr>'+values.map((value,i)=>'<td data-label="'+columns[i]+'">'+value+'</td>').join('')+'</tr>';
    });
    return '<table class="rf-table" aria-label="'+esc(g.name)+' completeness"><thead><tr>'+
      columns.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>';
  }
  function independence(g,shared=false){
    // Shared family rows already separate these claims and their checks.
    const claims=g.sets.filter(s=>{
      if(!minimality[s.id])return false;
      if(!shared)return true;
      const row=familyEntry(circuitFamilies.get(g.id),proofStatus.edition(s.id));
      return !row.minimal&&!row.minimum;
    });
    if(!claims.length)return '';
    const items=claims.map(s=>{
      const independenceClaim=['qubit','real','qutrit','ct','cs','cnot','exactqc','alternativeqc',
        'projectiveqc','ccqc','pbscontrol','colouredpbs','cvpassiveminimal'].includes(s.id);
      const minimum=['makqubit','makreal','orderedQ','orderedR','dyadic','dyadicx','cnot'].includes(s.id);
      const id=proofStatus.edition(s.id);
      const boundary={ct:'for one qubit.',cnot:'independent.'};
      const text=proofStatus.after(esc(minimality[s.id]),independenceClaim?proofStatus.mark(id,'minimal',0,true):'',boundary[s.id]);
      return '<li><a href="'+s.href+'">'+esc(cite(s))+'</a><span>'+text+
        (minimum?proofStatus.mark(id,'minimum',0,true):'')+'</span></li>';
    });
    return `<section class="rf-minimal"><h3>Minimality</h3>
      <ul>${items.join('')}</ul>
      <details><summary>Minimal or minimum?</summary>
        <p>A complete set is <strong>minimal</strong> if removing any rule destroys completeness. It has <strong>minimum size</strong> if no smaller complete set exists under the same gate, scalar, wiring and ancilla conventions.</p>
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
  function illustrations(g,shared=false){
    const rendered=g.sets.filter(s=>s.rows.length);
    const seen=new Set();
    const groups=rendered.map(s=>{
      const caption=mainResult(s)?label(s):ruleScopes[s.id];
      // A later presentation may inherit an entire block of earlier equations.
      // Prefer new drawings. Keep at least one example for each source.
      const ids=[],preferred=examples[s.id]||[s.example];
      for(const row of [...preferred.map(code=>s.rows.find(r=>r[0]===code)).filter(Boolean),...s.rows]){
        const drawing=catalogueDrawing(s,row).split('</title>').at(-1);
        if(seen.has(drawing))continue;
        seen.add(drawing);
        ids.push(row[0]);
        if(ids.length===3)break;
      }
      return catalogueRules(s,s.rows,true,caption,ids.length?ids:[s.rows[0][0]],Infinity,shared&&mainResult(s));
    }).join('');
    return groups?'<section class="rf-illustrations"><div class="heading"><h2>Illustrated rules <span>'+g.diagrams+' diagrams</span></h2></div><div id="rf-diagrams">'+groups+'</div></section>':'';
  }
  // An ID match alone is insufficient. A directory can collect different
  // signatures (e.g. the two CS conventions), or only circuit extracts.
  function sharedGroup(id){
    const group=byId.get(id),family=circuitFamilies.get(id);
    if(!group||!family?.items.length||group.sets.some(s=>s.circuitOnly))return null;
    const ids=family.items.map(k=>familyEdition(k==='cvheurtel'?k+'-'+id:k)?.id||k);
    const primary=group.sets.filter(mainResult);
    return primary.length && primary.every(s=>ids.includes(s.id)) &&
      group.sets.every(s=>mainResult(s)||!ids.includes(s.id))?group:null;
  }
  function detail(g){
    if(sharedGroup(g.id))return familyLanding(g.id,directoryHash);
    const main=g.sets.filter(mainResult),info=introductions[g.id];
    const groups=illustrations(g);
    el.innerHTML=`<article class="rules-gallery rf-detail">
      <div class="rules-banner"><div class="wrap rf-title">
        <div><a class="rf-back" href="${esc(directoryHash)}">← Circuit families</a><h1>${esc(g.name)}</h1></div>
        ${allLink()}
      </div></div>
      <div class="wrap rf-body">
        ${main.length?`<section class="rf-complete"><h2>Completeness</h2>
          ${info?'<p>'+esc(info)+'</p>':''}
          ${proofStatus.legend('Completeness checks')}
          ${table(g,main)}
          ${independence(g)}
        </section>`:''}
        ${groups}
      </div></article>`;
    if(groups)$('#rf-diagrams').onclick=toggleRules;
  }
  function render(id,previous){
    const group=byId.get(id);
    if(group){detail(group);return {title:group.name+' | Rules'}}
    const [section,family]=previous.split(/[/?]/);
    const restore=directoryHash===location.hash&&section==='#rules'&&byId.has(family);
    directory();
    if(restore&&directoryY)window.scrollTo(0,directoryY);
    return {title:'Rules',restored:restore&&!!directoryY};
  }
  function isGallery(id,params){
    if(id)return id==='all';
    // Bare #rules opens the gallery. Preserve older directory search bookmarks.
    return (!params.has('topic')&&!params.has('search'))||
      ['q','family','dim','result','coverage'].some(k=>params.has(k));
  }
  return {render,isGallery,byId,sharedGroup,illustrations,independence};
})();
