'use strict';

// Keep the graph's stable result keys. A catalogue presentation supplies
// the drawings, which can have a narrower scope than the result itself.
function createGuideData(){
  const entries=Object.create(null);
  const titles={
    rev:'Reversible circuits',qubit:'Qubit Clifford',ct:'Clifford+T',
    prime:'Odd-prime qudit Clifford',li:'Qutrit Clifford with CZ',qutrit:'Qutrit Clifford with SUM',
    real:'Real Clifford with CX',makreal:'Real Clifford with CZ and free swaps',
    makqubit:'Qubit Clifford with CZ and free swaps',selinger:'Qubit Clifford with adjacent CZ',
    stabilizer:'Real Clifford with adjacent CZ',gaussian:'Gaussian qubit circuits',
    affine:'Linear phase-affine circuits',affine0:'Affine qudits without phases',
    dyadic:'Dyadic CNOT-dihedral with X',cxr:'CNOT and Rₖ without X'
  };
  const opening={
    rev:'Seven rules can transform any two equivalent circuits built from X, CX and CCX into one another on one to four bits. No extra wires are needed.',
    qubit:'Eight rules suffice for qubit Clifford circuits of any width with H, S, CX and the scalar ω₈. The rules preserve global phase.',
    ct:'Eleven rules suffice for Clifford+T circuits on one or two qubits. The result uses H, T, CX and the scalar ω₈.',
    prime:'Sixteen rules suffice for Clifford circuits on any number of qudits in every odd prime dimension. Each rule uses at most three wires.',
    li:'Eighteen rules suffice for Clifford circuits on any number of qutrits with H, S, CZ and the scalar −ω.',
    qutrit:'Ten corrected rules suffice for Clifford circuits on any number of qutrits with H, S, SUM and the scalar ω₁₂.',
    real:'Ten rules suffice for real Clifford circuits on any number of qubits with H, Z, CX and the scalar −1.',
    makreal:'Seven equations are necessary and sufficient for −1, H, Z and CZ when wire permutations are structural and ancillas are excluded.',
    makqubit:'Seven equations are necessary and sufficient for ω₈, H, S and CZ when wire permutations are structural and ancillas are excluded.'
  };
  const clifford=new Set(['qubit','makqubit','prime','li','qutrit','real','makreal','stabilizer','selinger','comfort']);
  const phase=new Set(['rev','affine','affine0','affquadratic','affcubic','iwama','lafont','cnotcat','tofcat','cxt','cxr','cnot','dyadic','acr']);
  const aliases={rev:'Toffoli CNOT NOT',prime:'qudits Clifford',ct:'Clifford T',cxr:'dyadic phase rotations'};

  // Quadratic and cubic phase laws have their own results within one node.
  const ids=new Set(familyNodes.keys());
  for(const g of circuitFamilies.values()){
    for(const id of g.items)if(familyEdition(id))ids.add(id);
  }
  for(const id of ids){
    const node=familyNodes.get(id),family=circuitFamilies.get(familyKey(id));
    const theory=theoryById(id),ev=EC_EVIDENCE.byId[id];
    // In particular cxr uses the dyadic edition and dyadic uses dyadicx.
    // Resolving by raw ID first would swap the two minimum-size claims.
    const edition=familyEdition(id);
    const presentation=edition||byPresentation.get(id);
    const paperKey=presentation?.paper||theory?.paper||node?.paper||(PAPERS[id]?id:'equa');
    const paper=PAPERS[paperKey];
    const title=titles[id]||node?.name||presentation.name;
    const topic=theory?.branch||(id==='cvheurtel'?'cv':clifford.has(id)?'cliff':phase.has(id)?'perm':'other');
    // Both editions describe three wires. Their map records also discuss
    // smaller widths from a different reference.
    const threeWire=id==='tofhad'||id==='bscs';
    const short=opening[id]||ev?.theorem||resultNotes[id]?.[0]||theory?.result||(threeWire&&familyEntry(family,id).claim)||node?.circuit||node?.result||
      familyScope[id]?.[1]||edition?.note||paper.note;
    const note=[theory?.limits,threeWire&&node?.note,presentation?.note,node?.note,paper.scope]
      .find(x=>x&&x!==short)||'';
    const tokens=[title,node?.name,node?.label,node?.gates,presentation?.name,presentation?.gates,
      presentation?.dim,theory?.model,paper.authors,paper.short,paper.title,family?.name,aliases[id]]
      .filter(Boolean).join(' ');
    const galleryIntro=presentation?.explanation||
      (edition?.note&&edition.note!==short?edition.note:'')||
      (presentation?.coverage==='Partially illustrated'?'These diagrams show selected equations. See the source for the full system.':'');
    entries[id]={
      id,title,tokens,topic,short,note,scope:ev?.scope||theory?.semantics||'',
      src:[paper.short+' · '+paper.year,paper.title,'#papers/'+paperKey],
      href:node?.href||presentation.href,status:node?.status||presentation?.scope||'',
      gates:theory?'':presentation?.gates||'',rules:presentation?.rows.length||0,
      ec:!!ev&&ev.kind!=='paper',near:family?.items.filter(k=>k!==id&&ids.has(k))||[],
      group:family?familyResultsURL(family.id):'',presentation,
      galleryType:presentation?.kind==='legacy'?'':presentation?.coverage||'',
      galleryIntro,galleryName:presentation?.name||''
    };
  }
  return entries;
}
