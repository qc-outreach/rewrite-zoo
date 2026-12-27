// Public sources: EquaCert v1, Tables 1–2, §§4–6 and the proof archive v1.0.0.
// The original teaching modules below encode the Zoo diagrams, not archive source.
const EC_EVIDENCE = (() => {
  'use strict';
  const pdf = (id, page) => 'https://arxiv.org/pdf/' + id + (page ? '#page=' + page : '');
  const eq = page => pdf('2612.27300v1', page);
  const archive = ['Proof archive v1.0.0', 'https://doi.org/10.5281/zenodo.24562505'];
  const table = ['EquaCert · Table 1', eq(11)];
  const corrections = ['Corrections · Table 2', eq(25)];
  const indexes = {agda:'MainTheorems.agda', lean:'QCert/Table1.lean'};
  const byId = {};

  function blake(id, figure, page, relations, semantics, theorem, scope) {
    byId[id] = {
      ...indexes, kind:'checked', status:'EquaCert · Table 1',
      relations, semantics, theorem, scope,
      links:[['Blake · Figure '+figure,pdf('2602.09874',page)],
        ['Independence · Figure 8',pdf('2602.09874',16)],table,
        ...(['qubit','qutrit'].includes(id) ? [corrections] : []),archive]
    };
  }
  blake('qubit',2,8,
    'Eight equations use H, S, CX and a scalar. Wire permutations are structural. To test independence, remove every allowed instance of the chosen equation.',
    'Compare matrices exactly. The scalar ω₈ = exp(iπ/4) matters even when two circuits act alike on measurement probabilities.',
    'Every equality of qubit Clifford circuits follows from these eight rules. Each rule is independent of the other seven.',
    'All widths. A separating interpretation for CZ only needs to cover two-wire derivations, which cannot use the three-wire rule I.');
  blake('real',3,8,
    'Ten equations use H, Z, CX and the sign −1. Wire permutations are structural. Check the orientation of CX in CZr.',
    'Compare real orthogonal matrices entry by entry. Negating the full matrix changes the result.',
    'These ten equations are complete at arbitrary width. Each equation is independent at arbitrary width.',
    'Independence is relative to this list. The seven-rule CZ presentation has a separate minimum-size proof.');
  blake('qutrit',4,9,
    'Ten equations use H, S, SUM and ω₁₂. Wire permutations are structural. In E the formalization uses the corrected factor ω₁₂.',
    'Use the positive Fourier transform and S = diag(1, 1, exp(2πi/3)). An overall minus sign changes the matrix.',
    'The corrected equations are complete at all widths. Independence holds for the restriction through two qutrits.',
    'An unrestricted completeness proof can coexist with a width bound on independence.');
  blake('ct',5,9,
    'Eleven equations use H, T, CX and ω₈. Wire permutations are structural. Expand S as T² and T† as T⁷ before comparing signatures.',
    'Use exact unitaries with T = diag(1, exp(iπ/4)). The open control in the drawn shortcuts tests for zero.',
    'The equations are complete on one or two qubits. The entire one-qubit restriction is independent.',
    'The full two-qubit list has no independence certificate here. The width bound applies to the whole circuit.');
  blake('cs',6,10,
    'Fourteen equations use H, S, CS and ω₈, with structural wire permutations. Match all four SH instances, k = 0, 1, 2, 3.',
    'CS multiplies |11⟩ by i and fixes the other basis states. Keep scalar phases. CX abbreviates H on the target, CS², then H on the target.',
    'Completeness holds through three qubits. Independence holds for the restriction through two.',
    'The label Clifford+CS here includes the scalar ω₈. Changing the alphabet can change the theorem.');
  blake('cnot',7,11,
    'Eleven equations use X, T, CX and ω₈. Wire permutations are structural. The joined squares abbreviate a parity phase on the named wires.',
    'Compare both the permutation of basis states and the phase of each output. A parity phase contributes ω₈ precisely for odd parity.',
    'The eleven equations are complete for any number of qubits. All eleven are independent at every width.',
    'The lower bound on the number of rules comes from a separate result. The indexed EquaCert claim concerns this list.');

  byId.rev = {
    kind:'checked', status:'EquaCert · Theorem 6.1',
    relations:'Seven equations over X, CX and CCX apply on any ordered selection of distinct wires. Use the structural laws of Figure 5. A hollow control expands to X before and after the filled control on that wire.',
    semantics:'Each circuit permutes bit strings. Compare all outputs for the same input. On four wires the generated group consists of the even permutations of sixteen strings.',
    theorem:'Every rewrite preserves the permutation at any width. On one to four wires, equal permutations imply a derivation on the same wires.',
    scope:'No ancillas. Independence and completeness beyond four wires remain open in §6. This result has its own files outside the Table 1 index.',
    agda:'Examples/Groups/Alt16-RevCir/MainTheorem.agda',
    lean:'QCert/Alt16RevCir/MainTheorem.lean',
    links:[['EquaCert · Theorem 6.1',eq(13)],['Seven rules · Figure 7',eq(14)],['Proof modules · Ref. 10',eq(19)],archive]
  };
  byId.li = {
    ...indexes,kind:'checked',status:'EquaCert · Table 1',
    relations:'Match all eighteen rules of Figure 1. This convention gives the derived swap a minus sign. Figure 25 contains an intermediate calculation corrected in EquaCert.',
    semantics:'With ω = exp(2πi/3), use i times the positive Fourier transform for H and diag(ω, ω, 1) for S. Compare matrices including their phases.',
    theorem:'Any two circuits with the same matrix on the same number of qutrits can be rewritten into each other.',
    scope:'All widths. The correction retains a single CZ in the third row of Figure 25. The eighteen axioms are unchanged.',
    links:[['Li et al. · Figure 1',pdf('2508.14670',2)],['Theorem 4.4',pdf('2508.14670',15)],table,corrections,archive]
  };
  byId.prime = {
    ...indexes,kind:'model',status:'EquaCert · Algebraic model',
    relations:'Match C0–C15 and the gate conventions for −ω, H, S and CZ. Check the choice of primitive root g, the exponent in C3 and the parameters in C4.',
    semantics:'EquaCert presents a group built from Pauli and symplectic groups with scalar extensions. Identifying that model with the intended matrix group needs a separate mathematical argument.',
    theorem:'The source proves exact Clifford completeness for every odd prime dimension at all widths. Table 1 records the presentation of the algebraic model.',
    scope:'The linked Agda submission treats the projective case. The separate Lean theorem adjacentFigure1Complete retains phases on an adjacent-gate alphabet.',
    links:[['Original rules',pdf('2609.40106',4)],['EquaCert · Model scope',eq(10)],table,archive,
      ['Agda · Projective result','https://github.com/onestruggler/acir/blob/v1.0-quantum-submission/MainTheorems.agda#L116-L170'],
      ['Lean · Adjacent gates','https://github.com/SarahMMMLi/QuditCliffordLean/blob/main/QuditClifford/AdjacentCompleteness.lean#L66']]
  };
  for (const id of ['makqubit','makreal']) {
    const real = id === 'makreal';
    byId[id] = {
      kind:'paper',status:'Minimum size · paper proof',
      relations:(real?'Select R1–R4 and R* from Figure 1, then B0 and BR from Figure 5.':'Select C1–C4 and C14 from Figure 1, then B0 and BC from Figure 5.')+' Wire permutations are structural.',
      semantics:real?'Use H, Z and CZ with exact real matrices and an explicit sign.':'Use H, S and CZ with exact complex matrices and an explicit eighth root of unity.',
      theorem:'Makary proves that seven equations suffice. Every complete list for this signature needs at least seven.',
      scope:'All widths, no ancillas. EquaCert v1.0.0 lists other Clifford presentations. Its results do not certify this seven-rule minimum.',
      agda:'',lean:'',
      links:[['Makary · Figure 1',pdf('2612.04550',4)],['Figure 5',pdf('2612.04550',10)],['Theorem 6.3',pdf('2612.04550',12)],table]
    };
  }

  const cases = [
    {id:'qutrit',title:'A sign hidden by global phase',
      claim:'Equation E in Blake’s qutrit Clifford presentation equates two exact matrices.',
      issue:'The printed factor ω₁₂⁷ differs from ω₁₂ by −1. Ignoring global phase hides this error.',
      method:'Compare the matrices first up to a common phase and then entry by entry. Read off the factor needed to align them.',
      repair:'Use ω₁₂ in E. The formal theorem refers to the corrected ten-rule presentation.',
      links:[['Original · Figure 4',pdf('2602.09874',9)],corrections,archive]},
    {id:'tofhad',title:'The missing Toffoli–Hadamard relation',
      claim:'Theorem 5.2 of Amy, Ross and Wesley uses Figures 4 and 7 to present the dyadic orthogonal group in dimension eight.',
      issue:'The later proof splits K = H ⊗ H into two complementary controlled operations. The two figures omit this relation, called r_K.',
      method:'In a separating interpretation all the other corrected relations hold. For r_K the top-left entries become −1/4 and 1/2. This proves independence.',
      repair:'Add r_K as an axiom. EquaCert proves the repaired presentations of O₈(ℤ[1/2]) and L₈. See CCX+H-3qubit-RS/Independence and Theorems in the archive.',
      links:[['Original paper',pdf('2407.11152')],['Repair · §5.1',eq(13)],['Separating model · Appendix B',eq(24)],archive]},
    {id:'real',title:'Checking 137 real Clifford relations',
      claim:'Makary, Ross and Selinger use typed relations in Appendix B of their real stabilizer paper to support the normal-form proof.',
      issue:'EquaCert records eleven corrections among the 137 supporting relations. A missing Pauli gate can change the resulting matrix.',
      method:'Align each relation with its formal gate interpretation. Check the gate positions and signs on both sides before using the relation in a longer derivation.',
      repair:'Six right-hand sides change and five relations recover a Pauli gate. This concerns the 2021 proof, separate from the seven-rule minimum in 2026.',
      links:[['Original paper · 2021',pdf('2109.05655')],corrections,table,archive]},
    {id:'rev',title:'Seven rules for four-bit circuits',
      claim:'Can X, CX and CCX circuits that permute the inputs identically always be connected by seven equations?',
      issue:'A truth table can settle the equality of two circuits. Completeness requires a derivation for every equal pair.',
      method:'Reuse presentations of the symmetric and alternating groups. Check the circuit derivations that connect them to the proposed rules, then construct canonical forms.',
      repair:'Theorem 6.1 gives completeness on one to four wires without ancillas. The paper leaves independence and larger widths open.',
      links:[['Theorem 6.1',eq(13)],['Rules and canonical forms',eq(14)],['Proof modules',eq(19)],archive]}
  ];

  // Width-indexed, self-contained Agda notation. Labels are local to each
  // presentation. Derived gates, parameter expressions and scalar powers
  // have atomic names. This deliberately does not axiomatize a semantics.
  const sub = s => s.replace(/\d/g, d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
  const sup = s => s.replace(/\d/g, d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const tokens = word => word ? word.split(' ') : [];
  function atom(id,token) {
    if (token==='np') return ['negω²ᵖ',0];
    if (token==='sign') return ['primeSign',0];
    const scalar = /^([wmn])(\d*)$/.exec(token);
    if (scalar) {
      const w = id==='qutrit'?'ω₁₂':id==='li'?'ω':'ω₈';
      return [{w,m:'minusOne',n:'negω'}[scalar[1]]+sup(scalar[2]),0];
    }
    const [,gate,digits] = /^([a-zA-Z]+)(\d+)$/.exec(token);
    const names = {W:id==='li'?'signedSwap':'swap',P:'parityT',Td:'T†',Sp:'S′',Mg:'Mg',
      Mneg:'MminusOne',Mgk:'Mgᵏ',Mexp:'MofGpowK',Spow:'Sᵖ',Zg:'Zᵃ',Sg:'Sᵇ',Si:'S⁻¹',
      CZp:'CZᵖ',CZg:'CZᵍ',CXi:'SUM⁻¹',oX:'openCX',oH:'openCH',oCX:'openCCX'};
    if (['prime','li','qutrit'].includes(id)) names.CX = 'SUM';
    return [(names[gate]||gate)+sub(digits),Math.max(...digits)+1];
  }
  function encode(id,[code,,width,lhs,rhs]) {
    const fmt = word => tokens(word).map(t=>atom(id,t)[0]).join(' • ') || 'ε';
    return 'ax-'+code+' : '+width+' ⊢ '+fmt(lhs)+'\n  === '+fmt(rhs);
  }
  function caption(id) {
    const extra = {
      rev:'Open controls test zero. The paper numbers wires from the bottom.',
      prime:'primeSign means (−1)^((p−1)/2). Parameter expressions are symbolic labels.',
      li:'signedSwap includes the minus sign. The scalar negω means −ω.',
      cnot:'parityT applies the T phase to odd parity.'
    };
    return 'Teaching notation generated from the diagram. Number wires from 0 at the top and read • from left to right. ε is the empty circuit. '+(extra[id]?extra[id]+' ':'')+'Agda checks the syntax and widths only. The archive contains the formal definitions and proofs.'.replace(
      'The archive contains the formal definitions and proofs.',byId[id].kind==='paper'?'The paper gives the proof.':'The archive contains the formal definitions and proofs.');
  }
  function sketch(id) {
    const rows = RULES[id];
    const groups = new Map();
    for (const row of rows) for (const word of row.slice(3,5)) for (const token of tokens(word)) {
      const [name,n] = atom(id,token);
      if (!groups.has(n)) groups.set(n,new Set());
      groups.get(n).add(name);
    }
    const signature = [...groups].sort(([a],[b])=>a-b).map(([n,names])=>{
      let width='n';
      for (let k=0;k<n;k++) width='(suc '+width+')';
      return '  '+[...names].join(' ')+' : ∀ {n} → Word '+width;
    }).join('\n');
    return [
      '{-# OPTIONS --safe #-}', 'module RuleSketch where','',
      '-- '+SETS.find(s=>s.id===id).name+' · https://qc-outreach.github.io/rewrite-zoo/index.html#set/'+id,
      '-- '+caption(id),
      '-- The constructors below DECLARE rules. They do not prove any equations.',
      '-- Composite labels (powers, scalars and abbreviations) are atomic words.',
      '-- The width on the left of ⊢ fixes the displayed instance of a rule.',
      '-- Check with agda --safe RuleSketch.agda in a clean directory.','',
      'open import Agda.Builtin.Nat using (Nat; suc)','',
      'infixr 6 _•_', 'infix 4 _⊢_===_', '',
      'data Word : Nat → Set where',
      '  ε : ∀ {n} → Word n',
      '  _•_ : ∀ {n} → Word n → Word n → Word n',
      signature,'','data _⊢_===_ : (n : Nat) → Word n → Word n → Set where',
      ...rows.map(r=>'  '+encode(id,r).replaceAll('\n','\n  ')), ''
    ].join('\n');
  }
  return {byId,cases,encode,caption,module:sketch};
})();
