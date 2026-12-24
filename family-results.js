'use strict';
// A circuit family is a navigation entry. Keep the scope of each theorem
// attached to its own presentation, even when two of them share a source.
const circuitFamilies=new Map(),familyForRecord=new Map();
function groupFamily(id,name,topic,results=id,related='',intro='',compare=''){
  const items=results.split(' ').filter(Boolean),notes=related.split(' ').filter(Boolean);
  circuitFamilies.set(id,{id,name,topic,items,notes,intro,compare});
  for(const key of [...items,...notes])if(!familyForRecord.has(key))familyForRecord.set(key,id);
  familyForRecord.set(id,id);
}
groupFamily('qubit','Qubit Clifford','qubit','qubit makqubit selinger orderedQ','rigdiscrete signaturewidth',
  'All four presentations cover arbitrary widths. Conjugating the target by H exchanges CX and CZ. The minimum rule count depends on whether wire permutations are free.','#compare/qubit');
groupFamily('real','Real Clifford','qubit','real makreal stabilizer orderedR','',
  'These presentations keep the sign of the real unitary. Ordered and structural versions use different wiring conventions.','#compare/real');
groupFamily('ct','Clifford+T','qubit','ct bst','normal rigdiscrete signaturewidth',
  'Blake covers one and two qubits. Bian and Selinger give a presentation specifically for two. EquaCert lists the fixed-gate problem from three qubits onwards as open.');
groupFamily('cnot','CNOT-dihedral','qubit','cnot acr dyadic','',
  'This family includes X. At phase level k = 3, Rₖ is T. The dyadic theorem gives a minimum at each k ≥ 2 for the signature with X and an explicit scalar.','#compare/cnot');
groupFamily('cxr','CNOT + Rₖ','qubit','cxr cxt','',
  'The generators are CX and Rₖ = diag(1, exp(2πi/2ᵏ)). At k = 3 these are CNOT and T. Adding X changes the family.','#compare/cnot');
groupFamily('cs','Clifford+CS+ω','qubit','cs','','This convention has ordinary H and a separate eighth-root scalar. EquaCert lists completeness beyond three qubits as open.');
groupFamily('bscs','Clifford+CS','qubit','bscs','','The scaled Hadamard absorbs the phase. This presentation has the scalar i, with no free eighth-root scalar.');
groupFamily('realch','Real Clifford+CH','qubit');
groupFamily('tofhad','Toffoli–Hadamard','qubit','tofhad','','Conjugating the target by H exchanges X, CX and CCX with Z, CZ and CCZ. The width-three result uses the repaired matrix proof.');
groupFamily('integral','Integral','qubit');
groupFamily('fullreal','Real','qubit');
groupFamily('imaginary','Imaginary','qubit');
groupFamily('gaussian','Gaussian qubits','qubit','gaussian','rigdiscrete','Gaussian here refers to matrix entries over the dyadic Gaussian ring. The Gaussian optical calculus concerns bosonic modes.');
groupFamily('superg','Super-Gaussian','qubit');
groupFamily('comfort','Real stabilizer maps','qubit');

groupFamily('rev','X, CX, CCX','bits','rev','','The seven equations use no extra wires. Allowing an unbounded number of controls changes the presentation problem.');
groupFamily('mixedtoffoli','Controlled bit flips','bits','mixedtoffoli rigperm','',
  'Both languages describe permutations at all widths. One uses mixed-polarity gates and the other builds a controlled flip by nesting binary controls.');
groupFamily('iwama','Linear Boolean circuits','bits','iwama','lafont');
groupFamily('cnotcat','CNOT with ancillas','bits');
groupFamily('tofcat','Toffoli with ancillas','bits');

groupFamily('prime','Odd-prime Clifford','qudits','prime','','The rule schemata hold for every odd prime p. The dimension-three specialisation also appears on the qutrit page.','#compare/qutrit');
groupFamily('qutrit','Qutrit Clifford','qudits','qutrit li prime','',
  'All three results cover arbitrary width at dimension three. The Fourier transform, scalar group and swap convention differ, so the counts alone do not measure redundancy.','#compare/qutrit');
groupFamily('affine0','Affine qudits','qudits');
groupFamily('affine','Phase-affine qudits','qudits','affine affquadratic affcubic','',
  'The maximum phase degree depends on the prime dimension. Each successive presentation includes the earlier laws.');
groupFamily('polycontrol','Value-controlled qudits','qudits','polycontrol','controlbases');

groupFamily('exactqc','Unitary QC','angles','exactqc alternativeqc qcsimplified qcoriginal controlledonewire','qcwidth qceulerlimit signaturewidth',
  'These presentations compare exact qubit unitaries with arbitrary real angles. In ordinary circuit syntax, some equations must act on arbitrarily many wires.','#contrast/exactqc/alternativeqc');
groupFamily('projectiveqc','QC up to phase','angles','projectiveqc','qcwidth');
groupFamily('isometries','Isometries','angles','isometries thesisextensions','channeluniversal','Fresh qubits can be prepared. There is no operation for removing an output.');
groupFamily('ancillak','Clean ancillas','angles','ancillak ancillabounded thesisextensions','','A temporary wire must be returned to its prescribed state. The whole circuit denotes an isometry.','#contrast/ancillak/ancillabounded');
groupFamily('channelk','Quantum channels','angles','channelk channelbounded thesisextensions','channeluniversal mixedtransfer measuredterms channelcontrol',
  'Fresh wires and discard allow general quantum channels. The equality here compares channels, including when dilations differ.','#contrast/channelk/channelbounded');
groupFamily('allzx','Qubit ZX','angles','linearzx allzx','cutoff','Symbolic linear phases and fixed arbitrary angles have different hypotheses. Both proofs allow intermediate diagrams outside circuit syntax.');

groupFamily('cqc','Controlled unitaries','control','cqc ccqc controlledprop rigunitary','controlbases',
  'A control may enclose an entire circuit. The available structural operations determine which equations have to be stated explicitly.','#contrast/cqc/ccqc');
groupFamily('aqcclean','Controlled ancillas','control','aqcclean controlledprop','','The clean fragment denotes isometries. The conjugated and ordinary presentations give different sets of local equations.');
groupFamily('rigcontrol','Binary control','control','rigcontrol','rigdiscrete controlbases','These structural laws describe the control operation itself. A specific gate alphabet requires its own equations.');
groupFamily('hqc','Generalised control','control','hqc','eqcdcontrol');
groupFamily('rigv','Controlled √X','control','','rigv','The cited work discusses universality and a limitation of the abstract equations. Full completeness for the intended matrix model is not established there.');
groupFamily('rigmodal','Modal circuits','control');
groupFamily('pureqml','Coherent branching','control','pureqml','quantumcase','The full completeness statement here concerns pure QML. The separate quantum case result treats normalisation of regular circuits.');
groupFamily('pbscontrol','Coherent routing','control','pbscontrol','channelcontrol');
groupFamily('colouredpbs','Coloured PBS','control');

groupFamily('cvpassiveminimal','Passive optics','cv','cvpassiveminimal cvpprs cvheurtel','',
  'These results concern passive, polarisation-preserving single-photon interferometers. Check the treatment of permutations before comparing the equations.','#contrast/cvpassiveminimal/cvpprs');
groupFamily('cvvacuum','Vacuum optics','cv','cvvacuum cvheurtel');
groupFamily('cvfinitephoton','Finite photon sources','cv','cvfinitephoton cvheurtel');
groupFamily('cvgaussian','Gaussian optics','cv','cvgaussian cvzxgaussian cvonemode','cvclassical',
  'The first two results identify nonzero global scalar factors. The one-mode chain theorem covers a narrower language and identifies global phase.','#contrast/cvgaussian/cvzxgaussian');
groupFamily('cvlagrangian','Symplectic diagrams','cv');
groupFamily('cvdiscard','Symplectic discard','cv');
groupFamily('cvqpath','QPath','cv','cvqpath','cvpaths','The result concerns closed diagrams for bosonic amplitudes. Open mode matrices appear separately below.');
groupFamily('cvzwlifting','Fock-space diagrams','cv','','cvzwlifting cvfockapplications',
  'The catalogue records a lifting theorem for infinite ZW and applications of non-Gaussian ZX. Neither entry claims unrestricted completeness for Fock-space diagrams.');

const familyKey=key=>familyForRecord.get(key);
const familyName=key=>circuitFamilies.get(familyKey(key))?.name;
const familyResultsURL=(key,from='all',mode='')=>'#families/results/'+familyKey(key)+
  (from==='all'&&!mode?'':'?from='+from+(mode?'&layout='+mode:''));
function familyCount(id){
  const n=circuitFamilies.get(familyKey(id)).items.length;
  return n===0?'Related results':n===1?'1 entry':n+' entries';
}

// Short claims for the comparison table. Sources shared by several families
// have one scoped row per family.
const familyScope={
  selinger:['Adjacent CZ · 15 relations','All widths. Figure 8 gives the relations, including scalar equations.','Propositions 6.3 and 7.1'],
  stabilizer:['Adjacent CZ · 16 relations','All widths. Figure 1 gives the normal-form rules. Appendix A gives an alternative list.','Proposition 5.7'],
  bst:['Two-qubit CZ · 20 relations','Exactly two qubits, using H, S, T, CZ and the scalar ω₈.','Theorem 2.1'],
  acr:['CNOT, T and X · 13 rules','All widths with structural permutations. The diagonal phase polynomial and affine circuit give a unique normal form.','Propositions 5.5 and 6.4'],
  dyadic:['Dyadic extension · CX, Rₖ, X, ζ','All widths for each k ≥ 2. The minimum is k + 8 equations with structural permutations and no ancillas. At k = 3 this is 11.','Theorem 1.1'],
  exactqc:['QC · 10 schemata','Complete and independent at all widths, with exact scalar phases.'],
  alternativeqc:['QC′ · Euler variant','Complete and independent at all widths. Phase addition and a two-input Euler rule replace two QC axioms.'],
  qcsimplified:['Simplified unitary QC','Eleven schemata suffice at all widths. They derive the earlier three-dimensional Euler relation.'],
  qcoriginal:['Original unitary QC','All widths. The proof encodes n qubits as a single photon in 2ⁿ modes.'],
  controlledonewire:['Common controls','Complete for one target under n shared controls at each n ≥ 0. The thesis uses this to give another proof for full QC.'],
  projectiveqc:['Phase-free QC','Eight independent equation families suffice at all widths for unitary equality up to global phase.'],
  isometries:['Initialisation only','Complete for isometries, allowing more outputs than inputs. The language adds preparation of |0⟩.'],
  ancillak:['Clean release · K²','Complete for isometries. Temporary workspace permits a presentation using at most three wires per equation.'],
  ancillabounded:['Clean release · QC and QC′','Both extensions are complete. Uncomputation restores each temporary wire, and 5CX replaces the remaining large control instance.'],
  channelbounded:['Discard · QC and QC′','Both presentations are complete for channels. Each equation uses at most three wires.'],
  channelk:['Discard · K²','The isometry proof extends to all channels by adding equations for discard.'],
  linearzx:['Linear symbolic angles','Complete for universally valid identities with integer-linear variables and π/4 constants.'],
  allzx:['Arbitrary fixed angles','The extra trigonometric axiom gives completeness for pure qubit ZX diagrams at arbitrary angles.'],
  cqc:['CQC · structural control','Nine local equations on up to three wires suffice for arbitrary qubit widths.'],
  ccqc:['CCQC · structural conjugation','Five independent local equation families suffice when conjugation is structural.'],
  aqcclean:['Clean controlled circuits','Complete for the isometric fragment with preparation and clean release. Only endomorphisms may be controlled.'],
  rigunitary:['Binary controls and phases','The eight structural laws with additional gate equations present all qubit unitaries, including phases.'],
  rigcontrol:['Control of an involution-based theory','Eight laws describe positive and negative controls in the free rig completion on objects of size 2ⁿ.'],
  polycontrol:['Controls on a chosen basis value','All widths at every fixed finite dimension d ≥ 2. The proof translates circuit identities through single-photon optics.'],
  rigmodal:['X and J over 𝔽₂','Complete for GL(2ⁿ, 𝔽₂). Three single-wire relations and one two-wire relation supplement the eight control laws.'],
  mixedtoffoli:['Mixed-polarity Toffoli','Five transformations give a canonical form for every width with unrestricted positive and negative controls.'],
  rigperm:['Nested controls on X','All widths. The binary control laws and involutivity of X present all bit permutations.'],
  realch:['H, Z, CZ, CH','Complete at all widths without ancillas, with structural wire permutations. The equations include a family indexed by n ≥ 5.'],
  hqc:['Powers and control products','Complete for exact equality of hierarchical qubit circuits using the paper’s eigenangle convention.'],
  pureqml:['Pure QML','Complete for extensional equality of isometries denoted by measurement-free terms in a common typing context.'],
  pbscontrol:['PBS diagrams','Ten independent equation families give completeness for linear maps on polarisation, position and a data register.'],
  colouredpbs:['Oracle-labelled paths','Seventeen independent equation families suffice for equality of output positions, polarisations and accumulated monoid labels.'],
  cvgaussian:['Gaussian relations · GSA⁺','Complete for positive complex affine Lagrangian relations, including ideal quadrature states. Nonzero scalar factors are invisible.'],
  cvzxgaussian:['Multimode Gaussian ZX','Complete for any finite number of modes in the Gaussian fragment. Nonzero global scalar factors are identified.'],
  cvonemode:['One-mode ZX chains','Complete up to global phase for one-input, one-output Gaussian chains. The normal form has at most four quadratic spiders.'],
  cvpassiveminimal:['Structural swaps · LOₚₚ','Five independent schemata are complete for passive single-photon interferometers.'],
  cvpprs:['Ordered modes · LOₚₚ','Adjacent beam splitters and phase shifters reduce to a unique triangular form for each transfer matrix.'],
  cvvacuum:['Vacuum boundaries · LOᵥ','Eighteen schemata suffice for equality of polarised single-photon maps with vacuum boundaries.'],
  cvfinitephoton:['Finite sources and effects · LO𝒻ᵢ','Complete for exact Fock-space maps with finite-support sources and effects. Open modes have no fixed photon cutoff.'],
  cvlagrangian:['Symplectic algebra','Complete for affine Lagrangian relations, including the empty relation. Real phase spaces model continuous variables.'],
  cvdiscard:['Symplectic algebra with discard','Complete for affine coisotropic relations, or linear ones when affine labels vanish.'],
  cvqpath:['Closed experiments','Complete for exact complex amplitudes of closed number-state experiments. Equality of probabilities alone is weaker.']
};
const scopedFamilySource={
  isometries:['IQC','The isometry presentation uses initialisation and a block decomposition proof.','Theorem 4.13 · Figure 10'],
  ancillak:['AQC','Clean temporary wires give a bounded presentation for the isometric fragment.','Theorem 4.25 · Figure 12'],
  channelk:['DQC','Adding discard gives a complete theory of quantum channels.','Theorem 4.36 · Figure 13'],
  cqc:['Controlled PROPs · CQC and CCQC','Nine relations suffice with structural control. With structural conjugation, five suffice on at most two wires.','Theorem 6.14 · Corollary 6.15'],
  aqcclean:['Controlled PROPs · ACQC and ACCQC','The clean theory has thirteen relations. With conjugation, eight relations on at most two wires suffice.','Theorem 7.7 · Corollary 7.8'],
  cvpassiveminimal:['Passive normal forms','The thesis revisits the complete presentation for passive single-photon networks.','Theorems III.8–9'],
  cvvacuum:['Vacuum normal forms','The thesis treats the vacuum calculus with polarisation.','Theorem III.56'],
  cvfinitephoton:['Finite photon normal forms','The thesis gives the completeness result with finite-support sources and detectors.','Theorem III.82']
};
const widthLinks={realch:'ch',mixedtoffoli:'feng',exactqc:'minimal',projectiveqc:'projective',ancillak:'ancilla',isometries:'iso',channelk:'discard',cqc:'control',polycontrol:'poly'};
// The illustrated catalogue names the two phase signatures separately.
// Preserve the older links to the width map, source or fragment as well.
function familyEdition(key){
  const k=({cxr:'dyadic',dyadic:'dyadicx',affine0:'affcore',affine:'afflinear'})[key]||key;
  const entry=byPresentation.get(k);
  return entry?.kind==='edition'?entry:null;
}
function familyEntry(group,key){
  const id=group.id;
  if(key==='orderedQ'||key==='orderedR'){
    const real=key==='orderedR';
    return {paper:'makary',label:'Ordered CZ · '+(real?'10':'8')+' rules',claim:'All widths. The minimum for adjacent CZ gates is '+(real?'ten':'eight')+' equations. Swaps must be built from gates.',theorem:'Theorem 5.3 · Figure 1',href:'#compare/'+id+'?wires=ordered',action:'Compare'};
  }
  const f=familyNodes.get(key),s=SETS.find(s=>s.id===key),t=theoryById(key);
  if(['affine','affquadratic','affcubic'].includes(key)){
    const ed=familyEdition(key);
    const heading={affine:'Linear',affquadratic:'Quadratic',affcubic:'Cubic'}[key];
    return {paper:ed.paper,label:heading+' · '+ed.rows.length+' schemata',claim:ed.note,theorem:'Theorem 2 · Figure '+ed.figure,
      href:f?.href||ed.href,action:key==='affine'?'By width':'View rules'};
  }
  const base={href:f.href,action:'Details'};
  if(s){
    const specialised=id==='qutrit'&&key==='prime';
    const width=s.complete===Infinity?'All widths':('Up to '+s.complete+(key==='rev'?' bits':' qubits'));
    const conventions={
      li:'The derived swap carries a minus sign.',
      prime:specialised?'Specialise the odd-prime theorem to p = 3.':'Every odd prime, with exact scalar phases.',
      rev:'No ancillary wires. The paper leaves larger widths open.',
      qutrit:'Structural swaps. The corrected Euler scalar is ω₁₂.',
      ct:'Structural swaps. Independence is proved at one qubit.',
      cs:'Structural swaps. Independence is proved through two qubits.'
    };
    const convention=conventions[key]||(isMak(s)?'Minimum size with structural swaps.':'Independent with structural swaps.');
    return {...base,paper:s.paper,theorem:theoremOf(s)[1],label:(specialised?'p = 3 · ':'')+s.gates+' · '+RULES[key].length+' rules',claim:width+'. '+convention,action:'View rules'};
  }
  const scoped=['thesisextensions','controlledprop','cvheurtel'].includes(key);
  if(scoped||Object.hasOwn(familyScope,key)){
    const [label,claim,theorem]=scoped?scopedFamilySource[id]:familyScope[key];
    return {...base,paper:t?.paper||key,label,claim,theorem:theorem||t?.theorem,action:t?'Theorem':'Source record'};
  }
  if(key==='affine0')return {...base,paper:'affine',theorem:'Theorem 1 · Figure 1',label:'Affine · 8 schemata',claim:'All widths at every prime dimension, for reversible affine maps without added phases.'};
  if(key==='tofhad'||key==='bscs'){
    const claim=key==='tofhad'?'Three qubits with X, CX, CCX and H. The seven displayed laws supplement the paired-Hadamard equations. EquaCert covers the two smaller widths and lists widths above three as open.':'Seventeen relation families for three qubits with scalar i, K, S and adjacent CS. EquaCert also covers one and two qubits and lists larger widths as open.';
    return {...base,paper:key,label:f.gates,claim,theorem:key==='tofhad'?'Theorem 6.3':'Theorem 3.1',action:'By width'};
  }
  if(f.href.startsWith('#map/')){
    const m=LANDSCAPE.find(m=>m.id===key);
    return {...base,paper:m.paper,theorem:m.theorem,label:f.gates,claim:f.circuit||m.detail,action:'By width'};
  }
  if(f.paper)return {...base,paper:f.paper,theorem:f.theorem,label:f.gates,claim:f.result};
  if(f.kind==='paper')return {...base,paper:key,label:f.gates,claim:PAPERS[key].scope,action:'Source record'};
  return {...base,paper:'equa',theorem:'Figure 6',label:f.gates,claim:f.circuit,action:'Circuit & matrix'};
}


function familyRow(g,key){
  const row=familyEntry(g,key),p=PAPERS[row.paper],ed=familyEdition(key);
  const links=[];
  const add=(url,label)=>links.push('<a href="'+url+'" aria-label="'+esc(label+' · '+row.label+' · '+p.short)+'">'+label+' →</a>');
  if(ed)add(ed.href,ed.rows.length?(ed.full?'View rules':'Examples'):'Presentation');
  if(!ed||ed.href!==row.href&&!row.href.startsWith('#papers/'))add(row.href,row.action);
  return `<tr><th scope="row"><a href="#papers/${row.paper}">${esc(p.short)} · ${esc(p.year)}</a>
    ${row.theorem?'<small>'+esc(row.theorem)+'</small>':''}</th>
    <td class="fr-label">${esc(row.label)}</td><td>${esc(row.claim)}</td>
    <td>${links.join('<br>')}</td></tr>`;
}
const noteKinds={
  rigdiscrete:'Proof in a larger language',signaturewidth:'Axiom width',qcwidth:'Axiom width',qceulerlimit:'Lower bound',
  channeluniversal:'Semantics',mixedtransfer:'Transfer theorem',measuredterms:'Term language',channelcontrol:'Substitution criterion',
  cutoff:'Equivalence test',normal:'Normal form',lafont:'Normal form',controlbases:'Control basis',cvclassical:'Classical model',
  cvpaths:'Transfer matrices',rigv:'Partial result',eqcdcontrol:'Partial result',quantumcase:'Partial result',
  cvzwlifting:'Lifting theorem',cvfockapplications:'Applications'
};
function familyNote(k){
  const f=familyNodes.get(k),t=theoryById(k),p=PAPERS[t?.paper||k];
  const ed=familyEdition(k);
  const text=k==='rigdiscrete'?'Theorem 29 allows intermediate steps outside the fixed gate set. Its ordinary Clifford+T result covers at most two qubits.':
    t?.result||p.scope;
  return `<li><div><strong>${esc(noteKinds[k])}</strong> · ${esc(p.short)} ${p.year}</div>
    <a href="${f.href}">${esc(f.name)} →</a><p>${esc(text)}</p>${ed?'<a href="'+ed.href+'">Presentation →</a>':''}</li>`;
}
function familyLanding(id){
  const g=circuitFamilies.get(id);
  const params=hashParams(),source=params.get('from'),layout=params.get('layout');
  const viewId=Object.hasOwn(allFamilyViews,source)&&Object.hasOwn(allFamilyViews[source].positions,id)?source:'all';
  const view=allFamilyViews[viewId];
  const backName=source==='tree'?'Family tree':source==='connection'?'Connection':layout==='full'?'Full graph':view.title;
  let back='#families/'+viewId+'/'+id;
  if(source==='tree')back='#families/tree/'+id;
  else if(source==='connection')back=connectionReturn(id,params);
  else if(layout==='list')back=graphLink(viewId,'list');
  else if(layout==='full'&&viewId==='all')back+='?view=full';
  else if(layout==='groups'&&viewId==='fragments')back+='?view=groups';
  const widths=LANDSCAPE.filter(m=>[...g.items,id].some(k=>(widthLinks[k]||k)===m.id));
  const links=widths.filter(m=>!g.items.some(k=>familyNodes.get(k)?.href?.startsWith('#map/'+m.id+'/'))).map(m=>`<a href="#map/${m.id}/${Math.min(3,m.complete)}">${esc(m.name)} by width →</a>`);
  if(g.compare)links.unshift(`<a href="${g.compare}">Compare presentations →</a>`);
  const fragment=Object.keys(FRAGMENTS).find(k=>familyKey(k)===id);
  if(fragment&&!g.items.some(k=>familyNodes.get(k)?.href==='#fragment/'+fragment))links.push('<a href="#fragment/'+fragment+'">EquaCert · scope and gates →</a>');
  const connected=mapOfFamilies.edges.filter(e=>e.a===id||e.b===id);
  const more=connected.map(e=>{
    const other=e.a===id?e.b:e.a;
    return '<a href="'+familyResultsURL(other,source==='tree'?'tree':'all')+'" title="'+esc(e.why)+'">'+esc(familyName(other))+' →</a>';
  });
  const keys=new Set([...g.items,...g.notes]);
  const details=mapOfFamilies.records.filter(e=>keys.has(e.a)||keys.has(e.b)).map(e=>{
    const a=familyNodes.get(e.a),b=familyNodes.get(e.b);
    return '<li><a href="'+a.href+'">'+esc(graphName(e.a))+'</a> '+graphSymbol[e.type]+' <a href="'+b.href+'">'+esc(graphName(e.b))+'</a> · '+esc(e.why)+'</li>';
  });
  const title=g.items.some(k=>['imaginary','gaussian'].includes(k))?'Circuit completeness status':'Completeness results';
  el.innerHTML=`<article class="sub research fr-page" data-topic="${g.topic}">
    <div class="fr-top"><a href="${back}">← ${esc(backName)}</a><button type="button" class="btn" id="fr-copy">${icon('link')} Copy family link</button></div>
    <div class="overline">${esc(mapOfFamilies.topics[g.topic])}</div>
    <h1>${esc(g.name)}</h1>
    ${g.intro?'<p class="fr-lede">'+esc(g.intro)+'</p>':''}
    ${g.items.length?`<h2>${title}</h2><table class="fr-table" aria-label="${esc(g.name)} completeness results">
      <thead><tr><th scope="col">Source</th><th scope="col">Presentation</th><th scope="col">What is proved</th><th scope="col">Explore</th></tr></thead>
      <tbody>${g.items.map(key=>familyRow(g,key)).join('')}</tbody></table>`:''}
    ${links.length?'<div class="refs">'+links.join('')+'</div>':''}
    ${g.notes.length?`<h2>${g.items.length?'Related results and limits':'Partial results'}</h2>
      <ul class="fr-notes">${g.notes.map(familyNote).join('')}</ul>`:''}
    <h2>Connected families</h2><div class="refs">${more.join('')}</div>
    ${details.length?'<details class="fr-related"><summary>Connections between individual results</summary><ul>'+details.join('')+'</ul></details>':''}
    <div class="fr-bottom"><a href="${back}">← Return to ${esc(backName)}</a></div>
  </article>`;
  $('#fr-copy').onclick=copyLink;
}

function familySubtitle(id){
  const g=circuitFamilies.get(id);
  const authors=g.items.map(k=>PAPERS[familyEntry(g,k).paper].short);
  if(!authors.length)return 'Partial results';
  return [...new Set(authors.map(a=>a.split(/,| and | & | et al/)[0]))].join(' · ');
}
