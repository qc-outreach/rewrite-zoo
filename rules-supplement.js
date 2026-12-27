'use strict';
// Append the original rules after the extra axiom so #theory/allzx/1 stays valid.
extendRules('allzx',[],{inherit:['linearzx'],source:'Figs. 1–2',expected:13,
  summary:'Axiom (A) augments the twelve base rules. Its angle condition is essential.'});
extendRules('mixedtransfer',[],{source:'§4 · isometry rule',expected:1,
  summary:'The diagram shows a two-output isometry. The equation applies to every isometry in the specified category.'});

const additionalRules=(()=>{
  // Figure 1 uses the same labels and conventions as the adjacent-CZ
  // presentations, with one new real relation. Retain the source order.
  const pick=(key,labels)=>labels.split(' ').map(code=>{
    const row=moreSets.find(s=>s.id===key).rules.find(r=>r[0]===code);
    return [...row.slice(0,5),row[5]||'',4];
  });
  const ordered={family:'Clifford',dim:'Qubits',paper:'makary',full:true,scope:'All widths',
    reference:'Theorem 5.3',page:4,theoremPage:10,figure:1,
    notation:'CZ acts only on neighbouring wires. The wire order is fixed, swaps must be synthesised and no ancillas are available.'};
  const real={...ordered,id:'orderedR',name:'Real Clifford · minimum with ordered wires',gates:'−1, H, Z, adjacent CZ',
    note:'Ten equations suffice for exact real Clifford equality at all widths, including the overall sign. Ten is the minimum.',
    rules:[...pick('stabilizer','R1 R2 R3 R4 R5 R10 R11 R12'),[...RULES.makreal.find(r=>r[0]==='R*'),'',4],...pick('stabilizer','R16')]};
  const complex={...ordered,id:'orderedQ',name:'Qubit Clifford · minimum with ordered wires',gates:'ω₈, H, S, adjacent CZ',
    note:'Eight equations suffice for exact Clifford equality at all widths, with ω₈ = exp(iπ/4). Eight is the minimum.',
    rules:pick('selinger','C1 C2 C3 C4 C5 C10 C11 C14')};
  const paired=moreSets.find(s=>s.id==='tofhad').rules;
  const integralBase={id:'integralBase',paper:'tofhad',name:'Integral circuits · W(E₈)',
    family:'Clifford extensions',dim:'Qubits',gates:'X, CX, CCX, K, Z, CZ, SWAP',scope:'Three qubits',
    reference:'Theorem 4.1 and Corollary 4.3',page:8,theoremPage:7,full:true,
    note:'On three qubits the expanded signature of Figure 4 presents W(E₈). The diagram for (33) uses the corrected wire indices.',
    notation:'K is H ⊗ H. Equations (1)–(19) define extra gates in terms of the smaller alphabet.',
    rules:paired.slice(0,46)};
  const integral={...integralBase,id:'integral',paper:'equa',name:'Integral circuits · corrected dyadic presentation',
    gates:'X, CX, CCX, K, CCZ, NK',reference:'§5.1',page:13,theoremPage:13,rulePaper:'tofhad',
    note:'On three qubits, adding CCZ and negatively controlled K gives a presentation of O₈(ℤ[1/2]). These are the relations of Amy, Ross and Wesley with (33), (97) and (100) corrected and r_K restored.',
    notation:'K is H ⊗ H. NK applies K to the lower pair when the top bit is zero. Row links point to the source diagrams. The correction notes give the changes.',
    rules:paired.slice(0,66)};

  // The thesis and article have different LOᵥ lists. A.2 and A.3 are
  // printed identically in Fig. III.5. Retain both source labels.
  const optics=(id,figure,page,reference,gates,scope,note,notation,rules)=>({
    id:'cvheurtel-'+id,paper:'cvheurtel',family:'Continuous variables',dim:'Optical modes',owner:id,
    name:({cvpassiveminimal:'Passive optics',cvvacuum:'Vacuum and polarisation',cvfinitephoton:'Finite photon sources and detectors'})[id]+' · thesis',
    figure,page,reference,gates,scope,note,notation,full:true,rules
  });
  const opticalRow=(id,i,label,page,note)=>{
    const row=copyRule(id,i);
    return [label,row.label.replace(/^[^·]+ · /,''),row.n,row.a,row.b,note||row.caption||row.note||'',page];
  };
  const angle='Choose the angles on opposite sides so that they give the same mode matrix, as in Propositions III.10–11. The two sides are not independently parameterised.';
  const passive=(i,label,page)=>opticalRow('cvpassiveminimal',i,label,page,i>=4?angle:'');
  const pp=optics('cvpassiveminimal','III.1',115,'Theorems III.8–9','Phase, splitter, swap','Passive optics',
    scopedFamilySource.cvpassiveminimal[1],'B(θ) has diagonal cos θ and off-diagonal i sin θ. Each P(φ) multiplies the indicated mode by exp(iφ).',
    ['p2π','p-p','swap','E2','E3'].map((l,i)=>passive(i+1,l,115)));
  pp.theoremPage=116;
  const vac=optics('cvvacuum','III.5',137,'Theorem III.56','Phase, splitter, PBS, flip, wave plate, vacuum','Single-photon contractions',
    scopedFamilySource.cvvacuum[1],
    'F swaps horizontal and vertical polarisation. PBS routes by polarisation. W(θ) is a wave plate. The printed A.2 and A.3 have the same diagram. Both labels are retained.',
    [passive(1,'A.1',137),passive(3,'A.2',137),passive(3,'A.3',137),
      ...[6,1,9,10,11,2].map((n,i)=>opticalRow('cvvacuum',n,'A.'+(i+4),137,'')),
      ['A.10','Vacuum through a quarter turn',1,'>vac@0 W(π/2)@0','>vac@0','The angle in this source is π/2.',137],
      ...[12,13,14,15,16,4,17].map((n,i)=>opticalRow('cvvacuum',n,'A.'+(i+11),137,'')),
      passive(4,'A.18',137),passive(5,'A.19',137)]);
  const finite=optics('cvfinitephoton','III.7',151,'Theorem III.82','Passive optics, finite-support sources and effects','Fock space',
    scopedFamilySource.cvfinitephoton[1],
    'The examples use small photon numbers. General absorption and contraction apply to finite linear combinations of number states. Phases multiply |k⟩ by exp(ikφ).',
    [['p0','Zero phase',1,'P(0)@0','','',151],['b0','Zero mixing',2,'B(0)@01','','',151],
      ...[[13,'swap'],[1,'s0-0d'],[7,'zero'],[14,'E2'],[15,'E3'],[2,'ss'],[3,'s-0d'],[8,'dd'],[9,'s0-d'],[5,'s-b'],[4,'s-p'],[11,'b-d'],[10,'p-d'],[6,'h2']]
        .map(([n,l])=>opticalRow('cvfinitephoton',n,l,151,[14,15].includes(n)?angle:undefined))]);
  finite.theoremPage=152;
  return [complex,real,integralBase,integral,pp,vac,finite];
})();
