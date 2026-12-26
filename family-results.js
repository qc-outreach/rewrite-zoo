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
  'Conjugating the target by H exchanges CX and CZ. Structural swaps are free. Ordered wires require a circuit for each swap.','#compare/qubit');
groupFamily('real','Real Clifford','qubit','real makreal stabilizer orderedR','',
  'Equality includes the sign of the real unitary. Structural swaps are free. Ordered wires require a circuit for each swap.','#compare/real');
groupFamily('ct','Clifford+T','qubit','ct bst','normal rigdiscrete signaturewidth',
  'Bian, Li et al. list completeness for three or more qubits as open for this fixed gate set.');
groupFamily('cnot','CNOT-dihedral','qubit','cnot acr dyadic','',
  'These circuits include X. The arrow into Clifford+T uses k = 3, where Rₖ = T. The dyadic row also covers higher levels.','#compare/cnot');
groupFamily('cxr','CNOT+Rₖ','qubit','cxr cxt','',
  'Rₖ = diag(1, exp(2πi/2ᵏ)) equals T at k = 3. The minimum assumes exact phases, structural wire permutations and no ancillas.','#compare/cnot');
groupFamily('cs','Clifford+CS+ω','qubit','cs','','This convention has ordinary H and a separate eighth-root scalar. Bian, Li et al. list completeness beyond three qubits as open.');
groupFamily('bscs','Clifford+CS (ωH)','qubit','bscs','','The scaled Hadamard absorbs the phase. This presentation has the scalar i, with no free eighth-root scalar.');
groupFamily('realch','Real Clifford+CH','qubit');
groupFamily('tofhad','Toffoli+H','qubit','tofhad','','Conjugating the target by H exchanges X, CX and CCX with Z, CZ and CCZ. At three qubits the presentation includes r_K.');
groupFamily('integral','Integral','qubit','integralBase integral','','The graph uses X, CX, CCX and K = H ⊗ H. On three qubits the extended presentation also uses CCZ and a negatively controlled K.');
groupFamily('fullreal','Real','qubit');
groupFamily('imaginary','Imaginary','qubit');
groupFamily('gaussian','Gaussian qubits','qubit','gaussian','rigdiscrete','Gaussian here refers to matrix entries over the dyadic Gaussian ring. The Gaussian optical calculus concerns bosonic modes.');
groupFamily('superg','Super-Gaussian','qubit');
groupFamily('comfort','Real stabilizer maps','qubit');

groupFamily('rev','X, CX, CCX','bits','rev','','Each gate has at most two controls.');
groupFamily('mixedtoffoli','Controlled bit flips','bits','mixedtoffoli rigperm','',
  'A positive control tests for 1 and a negative control tests for 0.');
groupFamily('iwama','Boolean circuits','bits','lafont iwama','','The classical tree starts with the linear row. Boolean oracles may use nonlinear controls.');
groupFamily('cnotcat','CNOT+ancillas','bits');
groupFamily('tofcat','Toffoli+ancillas','bits');

groupFamily('prime','Odd-prime Clifford','qudits','prime','','For odd prime dimension p, write ω = exp(2πi/p).','#compare/qutrit');
groupFamily('qutrit','Qutrit Clifford','qudits','qutrit li prime','',
  'These presentations use different Fourier transforms, scalar groups and swap conventions.','#compare/qutrit');
groupFamily('affine0','Affine qudits','qudits');
groupFamily('affine','Phase-affine qudits','qudits','affine affquadratic affcubic','',
  'At a fixed prime each degree retains the lower ones. For odd primes the linear and quadratic circuits are Clifford. The cubic extension can leave Clifford.');
groupFamily('polycontrol','Value-controlled qudits','qudits','polycontrol','controlbases');

groupFamily('exactqc','Unitary QC','angles','exactqc alternativeqc qcsimplified qcoriginal controlledonewire','qcwidth qceulerlimit signaturewidth',
  'Circuits may use arbitrary real angles. Equality includes global phase. In ordinary circuit syntax, no fixed bound on axiom width suffices.','#contrast/exactqc/alternativeqc');
groupFamily('projectiveqc','QC up to phase','angles','projectiveqc','qcwidth');
groupFamily('isometries','Isometries','angles','isometries thesisextensions','channeluniversal','Every unitary is an isometry. Adding fresh |0⟩ inputs allows more outputs than inputs. No output is discarded.');
groupFamily('ancillak','Clean ancillas','angles','ancillak ancillabounded thesisextensions','','A temporary wire must be returned to its prescribed state. The whole circuit denotes an isometry.','#contrast/ancillak/ancillabounded');
groupFamily('channelk','Quantum channels','angles','channelk channelbounded thesisextensions','channeluniversal mixedtransfer measuredterms channelcontrol',
  'Two circuits are equal when they induce the same channel, even if their dilations differ.','#contrast/channelk/channelbounded');
groupFamily('allzx','Qubit ZX','angles','linearzx allzx','cutoff','Symbolic linear phases and fixed arbitrary angles have different hypotheses. Both proofs allow intermediate diagrams outside circuit syntax.');

groupFamily('cqc','Controlled unitaries','control','cqc ccqc controlledprop rigunitary','controlbases',
  'A control may enclose an entire circuit. The available structural operations determine which equations have to be stated explicitly.','#contrast/cqc/ccqc');
groupFamily('aqcclean','Controlled ancillas','control','aqcclean controlledprop','','A clean ancilla must return to its initial state.');
groupFamily('rigcontrol','Binary control','control','rigcontrol','rigdiscrete controlbases','These structural laws describe the control operation itself. A specific gate alphabet requires its own equations.');
groupFamily('hqc','Generalised control','control','hqc','eqcdcontrol');
groupFamily('rigv','Controlled √X','control','','rigv','Completeness for the intended matrix model remains unproved in this source.');
groupFamily('rigmodal','Modal circuits','control');
groupFamily('pureqml','Coherent branching','control','pureqml','quantumcase');
groupFamily('pbscontrol','Coherent routing','control','pbscontrol','channelcontrol');
groupFamily('colouredpbs','Coloured PBS','control');

groupFamily('cvpassiveminimal','Passive optics','cv','cvpassiveminimal cvpprs cvheurtel','',
  'LOₚₚ describes passive, polarisation-preserving single-photon interferometers.','#contrast/cvpassiveminimal/cvpprs');
groupFamily('cvvacuum','Vacuum optics','cv','cvvacuum cvheurtel');
groupFamily('cvfinitephoton','Finite photon sources','cv','cvfinitephoton cvheurtel');
groupFamily('cvgaussian','Gaussian optics','cv','cvgaussian cvzxgaussian cvonemode','cvclassical',
  'GSA⁺ and multimode Gaussian ZX ignore nonzero global scalars. The one-mode chain result ignores global phase only.','#contrast/cvgaussian/cvzxgaussian');
groupFamily('cvlagrangian','Symplectic diagrams','cv');
groupFamily('cvdiscard','Symplectic discard','cv');
groupFamily('cvqpath','Path & QPath','cv','cvpaths cvqpath','','Path represents mode matrices, including passive interferometers. QPath lifts the generators to Fock space and adds number states and effects.');
groupFamily('cvzwlifting','Fock-space diagrams','cv','','cvzwlifting cvfockapplications',
  'These results do not establish unrestricted completeness for Fock-space diagrams.');

const familyKey=key=>familyForRecord.get(key);
const familyName=key=>circuitFamilies.get(familyKey(key))?.name;
// A forest node can identify a particular presentation inside a shared family.
const familyResultsURL=(key,from='all',mode='')=>'#families/results/'+(from==='forest'?key:familyKey(key))+
  (from==='all'&&!mode?'':'?from='+from+(mode?'&layout='+mode:''));
function familyCount(id){
  const n=circuitFamilies.get(familyKey(id)).items.length;
  return n===0?'Partial results':n===1?'1 entry':n+' entries';
}

// Short claims for the comparison table. Sources shared by several families
// have one scoped row per family.
const familyScope={
  cnotcat:['Partial affine isomorphisms','Nine laws present partial affine isomorphisms over 𝔽₂. Preparing and testing bits allows the input and output widths to differ.','Theorem C.27'],
  tofcat:['Partial bijections','Seventeen laws present partial bijections between bit registers. An ancilla test can fail on some inputs.','Theorem 10.6'],
  lafont:['Linear circuits · CX, SWAP','Six relations present GL(n, 𝔽₂) at every width. Lafont uses swap and crossed addition, equivalent to SWAP and CX.','Theorem 6 · Figure 15'],
  iwama:['Boolean oracles · multiple controls','Complete transformations for the authors’ Boolean model. The companion DAC paper permits nonlinear operations such as z ↦ z ⊕ xy and requires clean workspace.'],
  comfort:['CNOT, H, √2 and computational ancillas','Translations in both directions relate real stabilizer circuits to the angle-free ZX-calculus.','Theorem 5.10'],
  selinger:['Adjacent CZ · 15 relations','Complete at all widths, including scalar equations.','Propositions 6.3 and 7.1'],
  stabilizer:['Adjacent CZ · 16 relations','Complete at all widths. Appendix A gives an alternative list.','Proposition 5.7'],
  bst:['Two-qubit CZ · 20 relations','Complete on two qubits with H, S, T, CZ and the scalar ω₈.','Theorem 2.1'],
  acr:['CNOT, T and X · 13 rules','A unique normal form at all widths with structural permutations.','Propositions 5.5 and 6.4'],
  dyadic:['Dyadic extension · CX, Rₖ, X, ζ','Minimum of k + 8 equations at all widths for k ≥ 2, with structural permutations and no ancillas.','Theorem 1.1'],
  exactqc:['QC · 10 schemata','Complete and independent at all widths, with exact scalar phases.'],
  alternativeqc:['QC′ · Euler variant','Complete and independent at all widths. Phase addition and a two-input Euler rule replace two QC axioms.'],
  qcsimplified:['Simplified unitary QC','Eleven schemata suffice at all widths.'],
  qcoriginal:['Original unitary QC','Complete at all widths via a single-photon encoding.'],
  controlledonewire:['Common controls','Complete for one target under n shared controls for every n ≥ 0.'],
  projectiveqc:['Phase-free QC','Eight independent equation families suffice at all widths for unitary equality up to global phase.'],
  isometries:['Initialisation only','Complete for isometries, allowing more outputs than inputs. The language adds preparation of |0⟩.'],
  ancillak:['Clean release · K²','Complete for isometries. Temporary workspace permits a presentation using at most three wires per equation.'],
  ancillabounded:['Clean release · QC and QC′','Both extensions are complete with at most three wires per equation.'],
  channelbounded:['Discard · QC and QC′','Both presentations are complete for channels. Each equation uses at most three wires.'],
  channelk:['Discard · K²','The isometry proof extends to all channels by adding equations for discard.'],
  linearzx:['Linear symbolic angles','Complete for universally valid identities with integer-linear variables and π/4 constants.'],
  allzx:['Arbitrary fixed angles','The extra trigonometric axiom gives completeness for pure qubit ZX diagrams at arbitrary angles.'],
  cqc:['CQC · structural control','Nine local equations on up to three wires suffice for arbitrary qubit widths.'],
  ccqc:['CCQC · structural conjugation','Five independent local equation families suffice when conjugation is structural.'],
  aqcclean:['Clean controlled circuits','Complete for the isometric fragment with preparation and clean release. Only endomorphisms may be controlled.'],
  rigunitary:['Binary controls and phases','The eight structural laws with additional gate equations present all qubit unitaries, including phases.'],
  rigcontrol:['Control of an involution-based theory','Eight laws describe binary control on objects of size 2ⁿ in the rig completion where x swaps the summands of 1 ⊕ 1.'],
  polycontrol:['Controls on a chosen basis value','Complete at all widths for every fixed finite dimension d ≥ 2.'],
  rigmodal:['X and J over 𝔽₂','Complete for GL(2ⁿ, 𝔽₂). Three single-wire relations and one two-wire relation supplement the eight control laws.'],
  mixedtoffoli:['Mixed-polarity Toffoli','Five transformations give a canonical form for every width with unrestricted positive and negative controls.'],
  rigperm:['Nested controls on X','All widths. The binary control laws and involutivity of X present all bit permutations.'],
  realch:['H, Z, CZ, CH','Complete at all widths with structural wire permutations and no ancillas. The equations include a family indexed by n ≥ 5.'],
  hqc:['Powers and control products','Complete for exact equality of hierarchical qubit circuits using the paper’s eigenangle convention.'],
  pureqml:['Pure QML','Complete for extensional equality of isometries denoted by measurement-free terms in a common typing context.'],
  pbscontrol:['PBS diagrams','Ten independent equation families are complete for routing with a data matrix on each path.'],
  colouredpbs:['Oracle-labelled paths','Seventeen equation families suffice for equality of output positions, polarisations and accumulated monoid labels. Family independence requires a nontrivial monoid.'],
  cvgaussian:['Gaussian relations · GSA⁺','Complete for positive complex affine Lagrangian relations, including ideal quadrature states. Nonzero scalar factors are invisible.'],
  cvzxgaussian:['Multimode Gaussian ZX','Complete for any finite number of modes in the Gaussian fragment. Nonzero global scalar factors are identified.'],
  cvonemode:['One-mode ZX chains','Complete up to global phase for one-input, one-output Gaussian chains. The normal form has at most four quadratic spiders.'],
  cvpassiveminimal:['Structural swaps · LOₚₚ','Five independent schemata are complete for passive single-photon interferometers.'],
  cvpprs:['Ordered modes · LOₚₚ','Adjacent beam splitters and phase shifters reduce to a unique triangular form for each transfer matrix.'],
  cvvacuum:['Vacuum boundaries · LOᵥ','Eighteen schemata suffice for equality of polarised single-photon maps with vacuum boundaries.'],
  cvfinitephoton:['Finite sources and effects · LO𝒻ᵢ','Complete for exact Fock-space maps with finite-support sources and effects. Open modes have no fixed photon cutoff.'],
  cvlagrangian:['Symplectic algebra','Complete for affine Lagrangian relations, including the empty relation. Real phase spaces model continuous variables.'],
  cvdiscard:['Symplectic algebra with discard','Complete for affine coisotropic relations. In the linear fragment set affine labels to zero and omit the empty-relation scalar.'],
  cvpaths:['Path · Mode matrices','Complete for equality of arbitrary complex matrices. Parallel composition is direct sum.','Proposition 2.4'],
  cvqpath:['QPath · Closed experiments','Complete for exact complex amplitudes of closed number-state experiments. Equality of probabilities alone is weaker.']
};
const scopedFamilySource={
  isometries:['IQC','The isometry presentation uses initialisation and a block decomposition proof.','Theorem 4.13 · Figure 10'],
  ancillak:['AQC','Clean temporary wires give a bounded presentation for the isometric fragment.','Theorem 4.25 · Figure 12'],
  channelk:['DQC','Adding discard gives a complete theory of quantum channels.','Theorem 4.36 · Figure 13'],
  cqc:['Controlled PROPs · CQC and CCQC','Nine relations suffice with structural control. With structural conjugation, five suffice on at most two wires.','Theorem 6.14 · Corollary 6.15'],
  aqcclean:['Controlled PROPs · ACQC and ACCQC','The clean theory has thirteen relations. With conjugation, eight relations on at most two wires suffice.','Theorem 7.7 · Corollary 7.8'],
  cvpassiveminimal:['Passive normal forms','Complete for passive single-photon networks.','Theorems III.8–9'],
  cvvacuum:['Vacuum normal forms','Normal forms for the vacuum calculus with polarisation.','Theorem III.56'],
  cvfinitephoton:['Finite photon normal forms','Complete with finite-support sources and detectors.','Theorem III.82']
};
// The illustrated catalogue names the two phase signatures separately.
// Preserve the older links to the width map, source or fragment as well.
function familyEdition(key){
  const k=({cxr:'dyadic',dyadic:'dyadicx',affine0:'affcore',affine:'afflinear'})[key]||key;
  const entry=byPresentation.get(k);
  return entry?.kind==='edition'?entry:null;
}
function familyEntry(group,key){
  const id=group.id;
  // Only the extended signature matches the archived proof keyed by integral.
  if(key==='integralBase')return {paper:'tofhad',href:'#fragment/integral',
    label:'X, CX, CCX, K',claim:'These gates generate the finite Weyl group W(E₈). The relations in Figure 4 are complete.',
    theorem:'Theorem 4.1 · Corollary 4.3',page:7};
  if(key==='integral')return {paper:'equa',href:'#fragment/integral',
    label:'X, CX, CCX, K, CCZ, NK',claim:'NK applies K when the third wire is 0. With r_K added, the equations present O₈(ℤ[1/2]).',
    theorem:'§5.1 · Repair of Theorem 5.2',page:13};
  if(key==='orderedQ'||key==='orderedR'){
    const real=key==='orderedR';
    return {paper:'makary',label:'Ordered CZ · '+(real?'10':'8')+' rules',claim:'Complete and of minimum size at all widths for adjacent CZ gates with ordered wires.',theorem:'Proposition 3.2 · Theorem 5.3',href:'#compare/'+id+'?wires=ordered',action:'Compare'};
  }
  const f=familyNodes.get(key),s=SETS.find(s=>s.id===key),t=theoryById(key);
  if(['affine','affquadratic','affcubic'].includes(key)){
    const ed=familyEdition(key);
    const heading={affine:'Linear',affquadratic:'Quadratic',affcubic:'Cubic'}[key];
    const degree={affine:'Linear phases at every prime dimension.',affquadratic:'Phases of degree at most two at odd prime dimensions.',affcubic:'Phases of degree at most three at prime dimensions d > 3.'};
    return {paper:ed.paper,label:heading+' · '+ed.rows.length+' schemata',claim:degree[key],theorem:'Theorem 2 · Figure '+ed.figure,
      href:f?.href||ed.href,action:key==='affine'?'By width':'View rules'};
  }
  const base={href:f.href,action:'Details'};
  if(s){
    const specialised=id==='qutrit'&&key==='prime';
    const width=s.complete===Infinity?'Complete at all widths':('Complete up to '+s.complete+(key==='rev'?' bits':' qubits'));
    const conventions={
      li:'The derived swap carries a minus sign.',
      prime:'Each rule uses at most three wires. Equality includes global phase.',
      rev:'No ancillary wires. The paper leaves larger widths open.',
      qutrit:'Independent through two qutrits with structural swaps. The Euler scalar is ω₁₂.',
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
  if(key==='affine0')return {...base,paper:'affine',theorem:'Theorem 1 · Figure 1',label:'Affine · 8 schemata',claim:'Complete at all widths for reversible affine maps without added phases at every prime dimension.'};
  if(key==='tofhad'||key==='bscs'){
    const scope=key==='tofhad'?'The seven laws on three qubits supplement the paired-Hadamard equations including r_K.':'Seventeen relation families for three qubits with K = exp(−iπ/4)H and adjacent CS.';
    const claim=scope+' Figure 6 of '+PAPERS.equa.short+' lists the smaller widths separately and leaves larger widths open.';
    return {...base,paper:key,label:familyEdition(key).gates,claim,theorem:key==='tofhad'?'Theorem 6.3':'Theorem 3.1',action:'By width'};
  }
  if(f.href.startsWith('#map/')){
    const m=LANDSCAPE.find(m=>m.id===key);
    return {...base,paper:m.paper,theorem:m.theorem,label:f.gates,claim:f.circuit||m.detail,action:'By width'};
  }
  if(key==='cxr'||key==='cxt')return {...base,paper:f.paper,theorem:f.theorem,label:f.gates,
    claim:key==='cxr'?'The minimum is k + 4 equations for each integer k ≥ 2.':'Eight equations suffice for CX and T (k = 3).'};
  if(f.paper)return {...base,paper:f.paper,theorem:f.theorem,label:f.gates,claim:f.result};
  if(f.kind==='paper')return {...base,paper:key,label:f.gates,claim:PAPERS[key].scope,action:'Source record'};
  return {...base,paper:'equa',theorem:'Figure 6',label:f.gates,claim:f.circuit,action:'Circuit & matrix'};
}


function familyRow(g,key){
  const row=familyEntry(g,key),p=PAPERS[row.paper],ed=familyEdition(key);
  const primary=ed?.href||row.href;
  const label=primary==='#papers/'+row.paper?esc(row.label):`<a href="${primary}">${esc(row.label)}</a>`;
  const extra=ed&&row.href!==primary&&!row.href.startsWith('#papers/')?
    `<a class="fr-alt" href="${row.href}">${esc(row.action)} →</a>`:'';
  const widthSource=key==='tofhad'||key==='bscs'?'<small>'+refLink('equa',12,PAPERS.equa.short+' · Figure 6 ↗')+'</small>':'';
  const where=row.page?refLink(row.paper,row.page,row.theorem+' ↗'):esc(row.theorem||'');
  const source=`<a href="#papers/${row.paper}">${esc(p.short)} · ${esc(p.year)}</a>${proofStatus.mark(key,'complete',0,g.items.length>1)}${where?'<small>'+where+'</small>':''}${widthSource}`;
  if(g.items.length===1)return `<section class="fr-single">
    <h2>${label}</h2><p>${esc(row.claim)}</p>
    <div class="fr-source">${source}${extra}</div></section>`;
  return `<tr><th scope="row">${label}${extra}</th>
    <td>${esc(row.claim)}</td><td class="fr-source">${source}</td></tr>`;
}
const noteKinds={rigv:'Partial result',cvzwlifting:'Lifting theorem',cvfockapplications:'Applications'};
function familyNote(k){
  const f=familyNodes.get(k),t=theoryById(k),p=PAPERS[t?.paper||k];
  const ed=familyEdition(k);
  const text=resultNotes[k]?.[0]||t?.result||p.scope;
  return `<li><div><strong>${esc(noteKinds[k])}</strong> · ${esc(p.short)} ${p.year}</div>
    <a href="${f.href}">${esc(f.name)} →</a><p>${esc(text)}</p>${ed?'<a href="'+ed.href+'">Presentation →</a>':''}</li>`;
}
function familyLanding(id){
  const g=circuitFamilies.get(id);
  const params=hashParams(),source=params.get('from'),layout=params.get('layout');
  const viewId=Object.hasOwn(allFamilyViews,source)&&Object.hasOwn(allFamilyViews[source].positions,id)?source:'all';
  const view=allFamilyViews[viewId];
  const forestLink=typeof familyForest!=='undefined'&&familyForest.returnLink(id,params);
  const backName=forestLink?forestLink.title:source==='tree'?'Family tree':viewId==='all'&&layout!=='list'?'Full graph':view.title;
  let back='#families/'+viewId+'/'+id;
  if(forestLink)back=forestLink.url;
  else if(source==='tree')back='#families/tree/'+id;
  else if(layout==='list')back=graphLink(viewId,'list');
  else if(layout==='full'&&viewId==='all')back+='?view=full';
  else if(layout==='groups'&&viewId==='fragments')back+='?view=groups';
  const introSource=id==='exactqc'?refLink('minimal',8,'Theorem 4.5 ↗'):
    id==='ct'||id==='cs'?refLink('equa',12,'Figure 6 ↗'):'';
  // Put the clicked result first without changing the order for other visitors.
  const selected=forestLink?.result;
  const items=g.items.includes(selected)?[selected,...g.items.filter(k=>k!==selected)]:g.items;
  const rows=items.map(key=>familyRow(g,key)).join('');
  const notes=!rows&&g.notes.length?'<ul class="fr-notes">'+g.notes.map(familyNote).join('')+'</ul>':'';
  el.innerHTML=`<article class="sub research fr-page" data-topic="${g.topic}">
    <div class="fr-top"><a href="${back}">← ${esc(backName)}</a></div>
    <h1>${esc(g.name)}</h1>
    ${g.intro?'<p class="fr-lede">'+esc(g.intro)+(introSource?' '+introSource:'')+'</p>':''}
    ${g.items.length>1?proofStatus.legend('Completeness checks'):''}
    ${g.items.length>1?`<table class="fr-table" aria-label="${esc(g.name)} completeness results">
      <thead><tr><th scope="col">Presentation</th><th scope="col">Completeness and scope</th><th scope="col">Source</th></tr></thead>
      <tbody>${rows}</tbody></table>`:rows||'<h2>Partial results</h2>'+notes}
    ${id==='integral'?sourceDisclosure(id):''}
    ${id==='cvvacuum'||id==='cvgaussian'?graphOpticalNote():''}
    ${g.compare&&g.items.length>1?`<div class="refs"><a href="${g.compare}">Compare presentations →</a></div>`: ''}
  </article>`;
}

function familySubtitle(id){
  const g=circuitFamilies.get(id);
  const authors=g.items.map(k=>{
    const {paper}=familyEntry(g,k);
    const {short}=PAPERS[paper];
    return paper==='equa'?short:short.split(/,| and | & | et al/)[0];
  });
  if(!authors.length)return 'Partial results';
  return [...new Set(authors)].join(' · ');
}
