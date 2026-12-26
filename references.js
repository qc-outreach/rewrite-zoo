'use strict';

// Keep citation keys stable. Theorem numbers refer to the linked versions.
// A paper may describe multiple languages or serve as a proof dependency.
Object.assign(PAPERS.blake, {
  topic: 'Discrete circuits',
  scope: 'Theorems 22 and 37 give separate bounds for completeness and independence. Figure 8 records witnesses for individual rules.'
});
Object.assign(PAPERS.prime, {
  topic: 'Discrete circuits',
  scope: 'Figure 1 gives sixteen rules on at most three wires. The theorem covers arbitrary circuit width and exact phases.'
});
Object.assign(PAPERS.equa, {
  topic: 'Verification',
  scope: 'Figure 6 distinguishes circuit results from their matrix dependencies. Theorem 6.1 concerns X, CX and CCX on one to four bits.'
});
Object.assign(PAPERS.li, {
  topic: 'Discrete circuits',
  scope: 'Theorem 4.4 covers any number of qutrits with generators −ω, H, S and CZ. The scalar and Fourier conventions differ from Blake’s.'
});

Object.assign(PAPERS, {
  makary: {
    title: 'Minimum Presentations of Real and Complex Clifford Operators',
    authors: 'Justin Makary', short: 'Makary', venue: 'Preprint', year: 2026, id: '2612.04550',
    topic: 'Discrete circuits',
    note: 'With ordered wires, the minima are ten equations for real Clifford and eight for complex Clifford. With structural wire permutations, both minima are seven. Supplement B derives Blake’s equations from the new lists.',
    scope: 'Theorems 5.3 and 6.3 count fixed-arity equations for specified gate signatures, with exact phases and no ancillas. Section 6.2 relates the CZ and CX conventions.'
  },
  dyadic: {
    title: 'Minimum Presentations of Dyadic CNOT-Dihedral Operators',
    authors: 'Justin Makary', short: 'Makary', venue: 'Preprint', year: 2026, id: '2612.09396',
    topic: 'Discrete circuits',
    note: 'For CNOT and a phase gate Rₖ of angle 2π/2ᵏ, the minimum is k + 4 equations. Adding X and an explicit scalar raises it to k + 8. At k = 3 these counts are seven and eleven.',
    scope: 'Theorem 1.1 assumes k ≥ 2, structural wire permutations and no ancillas at any width. Table 1 compares the k = 3 equations with those of Amy, Chen and Ross and of Blake.'
  },
  ch: {
    title: 'A Complete Equational Theory for Real-Clifford+CH Quantum Circuits',
    authors: 'Alexandre Clément', short: 'Clément', venue: 'LICS 2026', year: 2026, id: '2602.06644',
    topic: 'Discrete circuits',
    note: 'Adding controlled Hadamard to real Clifford gates gives a discrete universal fragment with a complete set of circuit equations.',
    scope: 'Theorem 8.9 applies to any number of qubits without ancillas. Figure 4 gives the circuit equations, including a family at every width n ≥ 5.'
  },
  affine: {
    title: 'Completeness for Prime-Dimensional Phase-Affine Circuits',
    authors: 'Colin Blake', short: 'Blake', venue: 'QPL 2026', year: 2026, id: '2603.06466',
    topic: 'Discrete circuits',
    note: 'A normal form separates reversible affine transformations from diagonal phases. Polynomial degree determines which phase gates enter the presentation.',
    scope: 'Theorems 1 and 2 cover the affine and phase-affine languages. Definition 12 allows linear phases for any prime d, quadratic phases for odd primes and cubic phases for primes greater than three.'
  },
  tofhad: {
    title: 'A Sound and Complete Equational Theory for 3-Qubit Toffoli-Hadamard Circuits',
    authors: 'Matthew Amy, Neil J. Ross and Scott Wesley', short: 'Amy, Ross and Wesley', venue: 'QPL 2024', year: 2024, id: '2407.11152',
    topic: 'Discrete circuits',
    note: 'The proof starts with symmetries of the E₈ lattice, obtains equations for Toffoli and paired Hadamards, then extends them to single Hadamards.',
    scope: 'Theorem 6.3 concerns X, CX, CCX and H on three qubits.'
  },
  selinger: {
    title: 'Generators and relations for n-qubit Clifford operators',
    authors: 'Peter Selinger', short: 'Selinger', venue: 'Logical Methods in Computer Science', year: 2015, id: '1310.6813',
    topic: 'Discrete circuits',
    note: 'The rewrite system reduces every Clifford circuit to a unique normal form. Equivalent circuits can therefore be connected through that form.',
    scope: 'Propositions 6.3 and 7.1 cover arbitrary width with adjacent two-qubit gates. Figure 8 gives the relations, including scalar equations.'
  },
  stabilizer: {
    title: 'Generators and Relations for Real Stabilizer Operators',
    authors: 'Justin Makary, Neil J. Ross and Peter Selinger', short: 'Makary, Ross and Selinger', venue: 'QPL 2021', year: 2021, id: '2109.05655',
    topic: 'Discrete circuits',
    note: 'A real Clifford normal form leads to a finite presentation for circuits built from H, Z and CZ. The rules keep track of the scalar sign.',
    scope: 'Proposition 5.7 establishes reduction to normal form at every width using the equations of Figure 1. Appendix A gives an alternative list.'
  },
  acr: {
    title: 'A Finite Presentation of CNOT-Dihedral Operators',
    authors: 'Matthew Amy, Jianxin Chen and Neil J. Ross', short: 'Amy, Chen and Ross', venue: 'QPL 2017 proceedings', year: 2018, id: '1701.00140',
    topic: 'Discrete circuits',
    note: 'Phase polynomials describe the diagonal gates. Combining them with a reversible affine circuit yields a unique normal form for CNOT-dihedral operators.',
    scope: 'Figure 1 and Propositions 5.5 and 6.4 cover CNOT, T and X with structural wiring at arbitrary width. A restriction also covers CNOT and T alone.'
  },
  bst: {
    title: 'Generators and Relations for 2-Qubit Clifford+T Operators',
    authors: 'Xiaoning Bian and Peter Selinger', short: 'Bian and Selinger', venue: 'QPL 2022 proceedings', year: 2023, id: '2204.02217',
    topic: 'Discrete circuits',
    note: 'The authors derive a circuit presentation from Greylyn’s matrix-group presentation using the Reidemeister–Schreier method. They formalise the reduction in Agda.',
    scope: 'Theorem 2.1 and Figure 1 give relations on two qubits for H, S, T, CZ and the scalar ω₈. The proof uses a presentation for four-dimensional matrices.'
  },
  bscs: {
    title: 'Generators and Relations for 3-Qubit Clifford+CS Operators',
    authors: 'Xiaoning Bian and Peter Selinger', short: 'Bian and Selinger', venue: 'QPL 2023', year: 2023, id: '2306.08530',
    topic: 'Discrete circuits',
    note: 'A subgroup calculation and an almost-normal form reduce the presentation to seventeen relations. The authors formalise both stages in Agda.',
    scope: 'Theorem 3.1 and Figure 2 use the scalar i, a scaled Hadamard K, S and adjacent CS gates on three qubits. Blake’s variant uses an explicit eighth root of unity.'
  },
  universal: {
    title: 'A Complete Equational Theory for Quantum Circuits',
    authors: 'Alexandre Clément, Nicolas Heurtel, Shane Mansfield, Simon Perdrix and Benoît Valiron',
    short: 'Clément et al.', venue: 'LICS 2023', year: 2023, id: '2206.10577',
    topic: 'Universal circuits',
    note: 'The proof uses multi-controlled gates and a translation to linear optical circuits to establish completeness for unitary qubit circuits.',
    scope: 'Theorem 38 treats exact equality at arbitrary width with H, CNOT, continuously parameterised phase gates and explicit global phases.'
  },
  extensions: {
    title: 'Quantum Circuit Completeness: Extensions and Simplifications',
    authors: 'Alexandre Clément, Noé Delorme, Simon Perdrix and Renaud Vilmart',
    short: 'Clément et al.', venue: 'CSL 2024', year: 2024, id: '2303.03117',
    topic: 'Universal circuits',
    note: 'The authors simplify the unitary theory and study what changes when circuits can initialise, release or discard qubits. Allowing auxiliary workspace can bound the number of wires in each axiom.',
    scope: 'Theorems 11, 17, 23 and 27 give separate completeness results for unitary circuits, isometries, circuits with ancillas and circuits with discard.'
  },
  minimal: {
    title: 'Minimal Equational Theories for Quantum Circuits',
    authors: 'Alexandre Clément, Noé Delorme and Simon Perdrix', short: 'Clément, Delorme and Perdrix', venue: 'LICS 2024', year: 2024, id: '2311.07476',
    topic: 'Universal circuits',
    note: 'The authors prove independence of a complete family of equations. One schema states that the phase gate P(2π) with any number of controls acts as the identity.',
    scope: 'Theorems 3.11 and 4.8 give completeness and minimality for QC. Theorem 4.5 rules out a uniform bound on axiom width in this ordinary unitary circuit language.'
  },
  control: {
    title: 'Diagrammatic Reasoning with Control as a Constructor, Applications to Quantum Circuits',
    authors: 'Noé Delorme and Simon Perdrix', short: 'Delorme and Perdrix', venue: 'FoSSaCS 2026', year: 2026, id: '2508.21756',
    topic: 'Universal circuits',
    note: 'Control can wrap an entire subcircuit. Making this operation part of the syntax lets a local equation be used inside a controlled context.',
    scope: 'Theorem 2 gives completeness for the controlled qubit theory CQC with relations on at most three qubits. The circuit itself may be wider.'
  },
  prop: {
    title: 'Controlled PROP: Theory and Applications to Quantum Circuits',
    authors: 'Noé Delorme and Simon Perdrix', short: 'Delorme and Perdrix', venue: 'Preprint', year: 2026, id: '2610.23192',
    topic: 'Universal circuits',
    note: 'This treatment of controlled PROPs develops the laws of control functors and applies them to quantum circuit equalities. It is closely related to the authors’ work on control as a constructor.',
    scope: 'The three-qubit bound concerns the local axioms in the controlled language. The structural rules for control are part of the reasoning system.'
  },
  poly: {
    title: 'A Complete Equational Presentation of Qudit Circuits via Polycontrolled PROPs',
    authors: 'Colin Blake', short: 'Blake', venue: 'MFCS 2026', year: 2026, id: '2602.09873',
    topic: 'Universal circuits',
    note: 'A control can select a particular computational basis value. The same diagram shapes give a finite set of axiom schemata across dimensions.',
    scope: 'Theorems 3.1 and 4.17 cover exact unitary circuits with primitive value-controls in every finite dimension d ≥ 2. The local schemata use at most three wires.'
  },
  generalized: {
    title: 'A Complete Equational Theory for Quantum Circuits with Generalized Control',
    authors: 'William Schober and Scott Wesley', short: 'Schober and Wesley', venue: 'QPL 2026', year: 2026, id: '2611.07207',
    topic: 'Universal circuits',
    note: 'A binary operation on two circuits generalises ordinary control using matrix logarithms and exponentials. The authors give an equational theory for this operation.',
    scope: 'The completeness result concerns hierarchical quantum circuits (HQC), whose syntax includes generalised control and circuit exponentiation.'
  },
  thesis: {
    title: 'Wielding Quantum Circuits',
    authors: 'Noé Delorme', short: 'Delorme', venue: 'Doctoral thesis', year: 2026, id: '2612.08764',
    topic: 'Universal circuits',
    note: 'The thesis brings together results on independence, the number of wires needed by an axiom, auxiliary workspace and control as a constructor.',
    scope: 'The ten-axiom theory and the five-axiom controlled theory use different languages. The thesis also studies automated rewriting for a restricted class of equalities.'
  },
  iwama: {
    title: 'A complete set of transformation rules for quantum Boolean circuits with CNOT gates',
    authors: 'Kazuo Iwama and Shigeru Yamashita', short: 'Iwama and Yamashita',
    venue: 'Superlattices and Microstructures', year: 2002, url: 'https://doi.org/10.1006/spmi.2002.1039',
    topic: 'Reversible circuits',
    note: 'An early treatment of local circuit transformations connects completeness to incremental optimisation.',
    scope: 'For the CNOT-based Boolean circuits studied here, equivalent circuits can be transformed into each other by a sequence of the proposed rules.'
  },
  lafont: {
    title: 'Towards an algebraic theory of Boolean circuits',
    authors: 'Yves Lafont', short: 'Lafont', venue: 'Journal of Pure and Applied Algebra', year: 2003,
    url: 'https://doi.org/10.1016/S0022-4049(03)00069-0',
    topic: 'Foundations',
    note: 'Sequential and parallel composition give an algebraic language for circuits. Canonical forms expose the equations needed to relate different gate sequences.',
    scope: 'The principal examples concern basic wiring and linear Boolean circuits. Later affine presentations build on the linear normal form.'
  },
  cnotcat: {
    title: 'The Category CNOT',
    authors: 'Robin Cockett, Cole Comfort and Priyaa Srinivasan', short: 'Cockett, Comfort and Srinivasan',
    venue: 'QPL 2017 proceedings', year: 2018, id: '1707.02348',
    topic: 'Reversible circuits',
    note: 'The authors characterise circuit equality using partial affine isomorphisms between finite-dimensional binary vector spaces.',
    scope: 'Theorem C.27 concerns CNOT, wire swaps and computational ancillas. Circuits can represent partial maps.'
  },
  tofcat: {
    title: 'The Category TOF',
    authors: 'J. R. B. Cockett and Cole Comfort', short: 'Cockett and Comfort', venue: 'QPL 2018 proceedings', year: 2019, id: '1804.10360',
    topic: 'Reversible circuits',
    note: 'A normal form for restriction idempotents helps establish a complete presentation of partial isomorphisms between sets of bit strings.',
    scope: 'Theorem 10.6 allows Toffoli and computational ancillary bits. The semantics include partial maps between different wire counts.'
  },
  comfort: {
    title: 'Circuit Relations for Real Stabilizers: Towards TOF+H',
    authors: 'Cole Comfort', short: 'Comfort', venue: 'Preprint', year: 2019, id: '1904.10614',
    topic: 'Foundations',
    note: 'Translations in both directions relate real stabilizer circuits to the angle-free ZX-calculus. The paper also discusses a possible extension to Toffoli.',
    scope: 'Theorem 5.10 treats CNOT with computational ancillas, H and the scalar √2. Its conclusion concerns the real stabilizer fragment.'
  },
  feng: {
    title: 'A complete set of transformation rules for reversible circuits',
    authors: 'Shiguang Feng and Lvzhou Li', short: 'Feng and Li', venue: 'IEEE TCAD 45(8)', year: 2026, id: '2508.17273',
    topic: 'Reversible circuits',
    note: 'Five rule schemata reduce reversible circuits to a canonical form. Each control may test either bit value.',
    scope: 'Theorems 1–3 allow mixed-polarity Toffoli gates with arbitrarily many controls. Completeness in the fixed X, CX, CCX language is a separate question.'
  },
  fengrefined: {
    title: 'On the completeness of transformation rules in reversible logic synthesis',
    authors: 'Shiguang Feng, Zongxing Xiong and Lvzhou Li', short: 'Feng, Xiong and Li',
    venue: 'Preprint', year: 2026, id: '2607.19059', topic: 'Reversible circuits',
    note: 'For mixed-polarity Toffoli circuits, the original Rule 8 can replace Rule 5 while keeping Rules 1–4. The resulting five rules are complete at every width without ancillas.',
    scope: 'To remove negative controls, flip each negatively controlled bit before and after the corresponding all-positive gate. Equality means the two circuits induce the same permutation.'
  },
  acuaviva: {
    title: 'CNOT-Distance is NP-complete under all-to-all connectivity',
    authors: 'Antonio Acuaviva, Arturo Acuaviva and Pablo Acuaviva', short: 'Acuaviva et al.',
    venue: 'Preprint', year: 2026, id: '2608.03825', topic: 'Reversible circuits',
    note: 'Deciding whether an invertible binary map can be implemented with at most K CNOT gates is NP-complete on labelled wires with all-to-all connectivity.',
    scope: 'Corollary 4.4 proves APX-hardness without ancillas, with clean ancillas and with borrowed ancillas. A constant-factor approximation is still possible in principle.'
  },
  clementoptics: {
    title: 'Graphical Languages for Quantum Control and Linear Optics',
    authors: 'Alexandre Clément', short: 'Clément', year: 2023, venue: 'Doctoral thesis, Université de Lorraine',
    url: 'https://docnum.univ-lorraine.fr/public/DDOC_T_2023_0093_CLEMENT.pdf', topic: 'Controlled circuits',
    note: 'Chapter 7 studies when coherent control can distinguish two purified channels. It reports unpublished proofs relating iso-equivalence to observations across all control dimensions and to instantaneous feedback in linear optics.',
    scope: 'The delayed-trace semantics is a separate open case (p. 207). The thesis does not include the two reported proofs.'
  },
  normal: {
    title: 'Remarks on Matsumoto and Amano’s normal form for single-qubit Clifford+T operators',
    authors: 'Brett Giles and Peter Selinger', short: 'Giles and Selinger', venue: 'Preprint', year: 2013, id: '1312.6584',
    topic: 'Foundations',
    note: 'A streamlined proof of the Matsumoto–Amano normal form explains how to recognise equal single-qubit operators and minimise the number of T gates.',
    scope: 'Theorems 2.3 and 4.1 give existence and uniqueness on one qubit. T-count measures circuit cost, a separate question from the number of rewrite rules.'
  },
  ding: {
    title: 'How Many Quantum Circuit Identities Are Needed to Generate All Others?',
    authors: 'Yuantian Ding, Nengkun Yu and Xiaokang Qiu', short: 'Ding, Yu and Qiu',
    venue: 'CAV 2026', year: 2026, url: 'https://doi.org/10.1007/978-3-032-32537-2_14',
    topic: 'Verification',
    note: 'Computational experiments investigate how a small collection of circuit identities can generate larger sets of equivalences used in optimisation.',
    scope: 'The experiments impose width and depth bounds. Results within those bounds leave unrestricted completeness and independence as separate proof obligations.'
  }
});

PAPERS.iwamaDAC={
  title:'Transformation Rules for Designing CNOT-based Quantum Circuits',
  authors:'Kazuo Iwama, Yahiko Kambayashi and Shigeru Yamashita',short:'Iwama, Kambayashi and Yamashita',
  venue:'DAC 2002 · pp. 419–424',year:2002,topic:'Reversible circuits',
  url:'https://doi.org/10.1145/513918.514026',
  pdf:'https://www.cecs.uci.edu/~papers/compendium94-03/papers/2002/dac02/pdffiles/28_4.pdf',
  note:'Section 3 gives six local transformations for Boolean oracles with clean auxiliary bits.',
  scope:'Theorem 2 connects any two proper circuits computing the same Boolean function. The proof may introduce fresh auxiliary bits.'
};
PAPERS.lafont.pdf='https://www.i2m.univ-amu.fr/perso/yves.lafont/pub/circuits.pdf';
PAPERS.ding.pdf='https://yuantianding.github.io/uploads/CAV2026.pdf';

// Resolve after every bibliography module has loaded. Keep numeric publication
// years intact for ordering and metadata. Break ties deterministically by title.
const citationYear=(()=>{
  let labels;
  return p=>{
    if(!labels){
      labels=new Map();
      const groups=new Map();
      for(const paper of Object.values(PAPERS)){
        const key=paper.short+' '+paper.year;
        if(!groups.has(key))groups.set(key,[]);
        groups.get(key).push(paper);
      }
      for(const group of groups.values()){
        group.sort((a,b)=>a.title.localeCompare(b.title,'en'));
        group.forEach((v,i)=>labels.set(v,String(v.year)+(group.length>1?String.fromCharCode(97+i):'')));
      }
    }
    return labels.get(p)||String(p.year);
  };
})();
