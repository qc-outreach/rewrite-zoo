'use strict';

// Keep the graph's stable result keys. A catalogue presentation supplies
// the drawings, which can have a narrower scope than the result itself.
function createGuideData(){
  const entries=Object.create(null);
  const titles={
    rev:'Reversible circuits',
    prime:'Odd-prime qudit Clifford',li:'Qutrit Clifford with CZ',
    makreal:'Real Clifford with CZ and free swaps',
    makqubit:'Qubit Clifford with CZ and free swaps',selinger:'Qubit Clifford with adjacent CZ',
    stabilizer:'Real Clifford with adjacent CZ',gaussian:'Gaussian qubit circuits',
    affine:'Linear phase-affine circuits',affine0:'Affine qudits without phases',
    dyadic:'Dyadic CNOT-dihedral with X',cxr:'CNOT and Rₖ without X'
  };
  const opening={
    rev:'Seven rules can transform any two equivalent circuits built from X, CX and CCX into one another on one to four bits. No extra wires are needed.'
  };
  const clifford=new Set(['qubit','makqubit','prime','li','qutrit','real','makreal','stabilizer','selinger','comfort']);
  const phase=new Set(['rev','affine','affine0','affquadratic','affcubic','iwama','lafont','cnotcat','tofcat','cxt','cxr','cnot','dyadic','acr']);
  const aliases={rev:'Toffoli CNOT NOT',prime:'qudits Clifford',ct:'Clifford T',cxr:'dyadic phase rotations'};

  // Quadratic and cubic phase laws have their own results within one node.
  const ids=new Set(familyNodes.keys());
  for(const g of circuitFamilies.values()){
    for(const id of g.items)if(familyEdition(id))ids.add(id);
  }
  for(const s of catalogueEntries){
    if(s.kind==='edition'&&!['dyadic','dyadicx','affcore','afflinear'].includes(s.id))ids.add(s.id);
  }
  for(const id of ids){
    const node=familyNodes.get(id),family=circuitFamilies.get(familyKey(id));
    const theory=theoryById(id),ev=proofRecord(id);
    // In particular cxr uses the dyadic edition and dyadic uses dyadicx.
    // Resolving by raw ID first would swap the two minimum-size claims.
    const edition=familyEdition(id);
    const presentation=edition||byPresentation.get(id);
    const paperKey=presentation?.paper||theory?.paper||node?.paper||(PAPERS[id]?id:'equa');
    const paper=PAPERS[paperKey];
    const title=presentationTitles[id]||titles[id]||node?.name||presentation.name;
    const section={'Clifford':'cliff','Boolean maps':'perm',Reversible:'perm','CNOT-dihedral':'perm',
      'Continuous angles':'angles','Controlled circuits':'control','Continuous variables':'cv'}[presentation?.family];
    const topic=theory?.branch||section||(id==='cvheurtel'?'cv':clifford.has(id)?'cliff':phase.has(id)?'perm':'other');
    // Both editions describe three wires. Their map records also discuss
    // smaller widths from a different reference.
    const threeWire=id==='tofhad'||id==='bscs';
    const key=presentation?.id;
    const shared=claimSources[key]&&(discreteResults[key]||editionNotes[key]?.[1]||resultNotes[key]?.[0]);
    const short=shared||opening[id]||(presentation?.reference&&presentation.note)||ev?.theorem||resultNotes[id]?.[0]||theory?.result||(threeWire&&familyEntry(family,id).claim)||node?.circuit||node?.result||
      familyScope[id]?.[1]||edition?.note||paper.note;
    const note=[theory?.limits,threeWire&&node?.note,presentation?.note,node?.note,paper.scope]
      .find(x=>x&&x!==short)||'';
    const tokens=[title,node?.name,node?.label,node?.gates,presentation?.name,presentation?.gates,
      presentation?.dim,theory?.model,citationYear(paper),paper.authors,paper.short,paper.title,family?.name,aliases[id]]
      .filter(Boolean).join(' ');
    entries[id]={
      id,title,tokens,topic,short,note,aliases:aliases[id]||'',scope:ev?.scope||theory?.semantics||'',
      src:[paper.short+' · '+citationYear(paper),paper.title,'#papers/'+paperKey],
      href:node?.href||presentation.href,status:node?.status||presentation?.scope||'',
      gates:theory?'':presentation?.gates||'',rules:presentation?.rows.length||0,
      ec:!!ev,presentation
    };
  }
  return entries;
}
