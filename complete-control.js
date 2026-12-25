'use strict';
// Delorme, Wielding Quantum Circuits, Fig. 2. zₙ and the derived eₙ
// already have illustrations. X(α) here has no e^(−iα/2) factor.
(() => {
  const row = (ref, page, label, n, a, b, left, right, note) =>
    ({ref, page, label, n, a, b, left, right, note});
  const qc = (key, ...fields) => row('Fig. 2 (' + key + ')', 62, ...fields);
  extendRules('controlledonewire', [
    qc('p', 'Scalar period', 0, '#S(2π)', '', 'S(2π)', 'I₀',
      'The scalar S(t) is exp(it). The empty diagram is 1.'),
    qc('p+', 'Scalar addition', 0, '#S(a) #S(b)', '#S(a+b)', 'S(a) S(b)', 'S(a + b)',
      'Both angles are real.'),
    qc('z', 'Full phase turn', 1, 'Z(2π)@0', '', 'Z(2π)', 'I₁',
      'Z(t) is diag(1, exp(it)).'),
    qc('hh', 'Hadamard cancellation', 1, 'H0 H0', '', 'H → H', 'I₁',
      'Both gates act on the same wire.'),
    qc('h', 'Hadamard with exact phase', 1, 'H0', '#S(−π/4) Z(π/2)@0 X(π/2)@0 Z(π/2)@0',
      'H', 'S(−π/4) · [Z(π/2) → X(π/2) → Z(π/2)]',
      'X(t) abbreviates H Z(t) H. The scalar fixes the phase of H.'),
    qc('e', 'Euler conversion', 1, 'X(a)@0 Z(b)@0 X(c)@0', '#S(β₀) Z(β₁)@0 X(β₂)@0 Z(β₃)@0',
      'X(a) → Z(b) → X(c)', 'S(β₀) · [Z(β₁) → X(β₂) → Z(β₃)]',
      'Use (β₀, β₁, β₂, β₃) = Euler(a,b,c) in Definition 3.6 on p. 63, including its cases for vanishing u or v.'),
    qc('bg', 'Crossing and CNOT', 2, 'CX01 CX10', 'W01 CX01',
      'CX₁₂ → CX₂₁', 'SWAP → CX₁₂', 'The upper position controls the last gate on the right.'),
    qc('cx', 'Phase on a control', 2, 'CX01 Z(a)@0 CX01', 'Z(a)@0',
      'CX₁₂ → Z₁(a) → CX₁₂', 'Z₁(a)', 'The phase acts on the upper wire for every real a.'),
    qc('cz', 'Two decompositions of CZ', 2, 'H1 CX01 H1', 'Z(π/2)@0 Z(π/2)@1 CX01 Z(−π/2)@1 CX01',
      'H₂ → CX₁₂ → H₂', 'Z₁(π/2) → Z₂(π/2) → CX₁₂ → Z₂(−π/2) → CX₁₂',
      'Both sides negate only the |11⟩ component.')
  ], {source:'Fig. 2 and Corollary 3.32', expected:11,
    summary:'The ten QC axioms include zₙ. The controlled Euler rule eₙ is derived.'});

  // AQC adds four axioms to CQC. Keep the two derived branch laws, and
  // include the identity and composition laws implicit in functoriality.
  const functor = (page, idRef, compRef) => [
    row(idRef, page, 'Control preserves identity', 2, 'I@01', '',
      'C(Iₙ)', 'Iₙ₊₁', 'Shown with one target. The rule holds at every target width n.'),
    row(compRef, page, 'Control preserves composition', 2, 'g∘f@01', 'f@01 g@01',
      'C(g ∘ f)', 'C(f) → C(g)', 'Apply f first. Both operations preserve the size of the target register.')
  ];
  extendRules('aqcclean', functor(7, '§3 · identity', '§3 · composition'),
    {source:'Figs. 3, 5 and 6', expected:21, inherit:['cqc'],
     summary:'Thirteen circuit axioms, five control laws and two derived branch equations. The last row is derived for CQC circuits and structural in CAQC. With structural conjugation, keep (28)–(32) and (40)–(42).'});

  // The later CPROP paper uses different numbering. Reuse the gate words
  // while pointing each equation to that paper, including its Euler map.
  const from = (id, index, ref, page, extra = {}) =>
    copyRule(id, index, {paper:'prop', ref, page, ...extra});
  extendRules('controlledprop', [
    ...functor(8, 'Fig. 3 (12)', 'Fig. 3 (13)'),
    from('cqc', 1, 'Fig. 3 (14)', 8, {
      left:'C(f ⊗ Iₘ)', right:'C(f) ⊗ Iₘ', note:'An arbitrary idle register can stay outside the control.'
    }),
    from('cqc', 2, 'Fig. 3 (15)', 8),
    from('cqc', 3, 'Fig. 3 (16)', 8, {
      left:'C(τ⁻¹ f τ)', right:'(I₁ ⊗ τ⁻¹) C(f) (I₁ ⊗ τ)',
      note:'τ exchanges adjacent target blocks, with arbitrary idle wires on either side.'
    }),
    row('Def. 3.10 (19)', 11, 'Conjugation', 2, 'h∘f∘g@01', 'g@1 f@01 h@1',
      'C(h ∘ f ∘ g)', '(I₁ ⊗ g) → C(f) → (I₁ ⊗ h)',
      'Take g : m → n, f : n → n and h : n → m. First derive h ∘ g = Iₘ. The drawing has m = n. This law is structural in CCQC and ACCQC.'),
    ...['p','p+','hh','cbg','ce','ch1','ch2','ch3','ch4'].map((key,i) =>
      from('cqc', 4+i, 'Figs. 6, 9 (' + key + ')', 18, key === 'ce' ? {
        note:'The two real inputs determine all four β angles by the Euler map in §5, pp. 15–16. Keep the scalar phase.'
      } : {})),
    ...['a','ic','icc','ca'].map((key,i) => from('aqcclean', i+1, 'Fig. 9 (' + key + ')', 24))
  ], {source:'Figs. 3, 6, 9 and Eq. (19)', expected:26,
    summary:'The first seven equations are derived. The next six describe control. In the final thirteen, conjugation makes ch1–ch4 and ca redundant.'});

  // Each application uses the same eight laws with its own involution x.
  const rig = (id, expected, source, summary, additions = []) =>
    extendRules(id, additions, {source:'Fig. 1 and ' + source, expected, summary, inherit:['rigcontrol']});
  const q = (number, ...fields) => row('Eq. (' + number + ')', 15, ...fields);
  rig('rigunitary', 16, 'Eqs. (20)–(27)',
    'The control laws use x = H Z(π) H. Equations (20), (23) and (24) follow from the thirteen axioms.', [
    q(21, 'Scalar period', 0, '#s(2π)', '', 's(2π)', 'I₀', 'The empty diagram is the scalar 1.'),
    q(22, 'Scalar addition', 0, '#s(a) #s(b)', '#s(a+b)', 's(a) s(b)', 's(a + b)', 'Here s(a) = exp(ia).'),
    q(23, 'Phase period · derived', 1, 'Z(2π)@0', '', 'Z(2π)', 'I₁', 'Control (21) and apply (27).'),
    q(25, 'Hadamard cancellation', 1, 'H0 H0', '', 'H → H', 'I₁', 'H is self-inverse.'),
    q(26, 'Euler conversion', 1, 'H0 Z(a)@0 H0 Z(b)@0 H0', '#s(β₀) Z(β₁)@0 H0 Z(β₂)@0 H0 Z(β₃)@0',
      'H → Z(a) → H → Z(b) → H', 's(β₀) · [Z(β₁) → H → Z(β₂) → H → Z(β₃)]',
      'For real a,b use the two-angle Euler map, including the zero cases, in Delorme and Perdrix §4 (arXiv 2508.21756, p. 11). Keep the scalar phase.')
  ]);
  rig('rigdiscrete', 12, 'Eqs. (28)–(31)', 'In the control laws the involution x is V².');
  rig('rigperm', 10, 'Def. 4, §5.1', 'The control laws use x = X. The shared-control identity is derived.');
  rig('rigmodal', 12, 'Eqs. (12)–(14), (18)', 'The control laws use x = X over the binary field.');

  // Schober, §3. Use a single block marked ⋈ for a vertical exponential
  // link when the pair is not an ordinary (computational) controlled gate.
  const eqcd = (section, key, ...fields) => row('§3.' + section + ' (' + key + ')', ...fields);
  extendRules('eqcdcontrol', [
    eqcd(1, 'c', 6, 'Commute phases', 1, 'Z₁ᵃ@0 Z₀ᵇ@0', 'Z₀ᵇ@0 Z₁ᵃ@0',
      'Z₁ᵃ → Z₀ᵇ', 'Z₀ᵇ → Z₁ᵃ',
      'Zⱼᵃ phases |j⟩ by exp(iπa). Powers in the same basis commute.'),
    eqcd(1, 'ac', 7, 'Flip the phase test', 1, 'Z₁ᵃ@0 X0', 'X0 Z₀ᵃ@0',
      'Z₁ᵃ → X', 'X → Z₀ᵃ', 'The unpowered flip exchanges the two computational basis states.'),
    eqcd(1, 'H', 7, 'Change phase basis', 1, 'Z₁ᵃ@0 H0', 'H0 X₋ᵃ@0',
      'Z₁ᵃ → H', 'H → X₋ᵃ', 'H sends |1⟩ to |−⟩. The right phase acts on |−⟩.'),
    eqcd(1, 'i', 7, 'Symbol involution', 1, 'Z0 Z0', '',
      'Z²', 'I₁', 'Each of the four unpowered phase symbols squares to identity.'),
    eqcd(1, 'i', 7, 'Hadamard involution', 1, 'H0 H0', '',
      'H²', 'I₁', 'The same involution rule also applies to H.'),
    eqcd(2, 'C0', 7, 'Empty control', 2, '&I⋈U@01', '',
      'I ⋈ U', 'I ⊗ I', 'An exponential link to the identity has zero exponent. This differs from a test for |0⟩.'),
    eqcd(2, 'g', 8, 'Generalised commutation · derived', 2, 'U@1 V@01', 'V′@01 U@1',
      'U₂ → C₁(V)', 'C₁(V′) → U₂',
      'Require U followed by V to equal V′ followed by U. Rule (g) follows from (d)–(f).'),
    eqcd(2, 's', 8, 'Swap decomposition', 2, 'W01', 'CX01 CX10 CX01',
      'SWAP', 'CX₁₂ → CX₂₁ → CX₁₂', 'The central gate has the lower control.'),
    eqcd(2, 't', 8, 'Twist at a crossing', 2, 'W01 &Uᴀʙ@01', '&Uʙᴀ@01 W01',
      'SWAP → U(A,B)', 'U(B,A) → SWAP', 'Exchanging the input wires reverses the roles of the two arguments.'),
    eqcd(3, 'n+', 8, 'Add horizontal powers', 1, 'Uᵃ@0 Uᵇ@0', 'Uᵃ⁺ᵇ@0',
      'Uᵃ → Uᵇ', 'Uᵃ⁺ᵇ', 'Both powers refer to the same exponent generator.'),
    eqcd(3, 'n*', 8, 'Multiply linked powers', 2, '&Uᵃ⋈Vᵇ@01', '&Uᵃᵇ⋈V@01',
      'Uᵃ ⋈ Vᵇ', 'Uᵃᵇ ⋈ V',
      'Use aHᵤ and bHᵥ from the original gates. The exponent is iπab(Hᵤ ⊗ Hᵥ). The product ab can sit at either end of the link.'),
    eqcd(4, 'pdm', 8, 'Defer a measurement', 2, 'M→c@0 U@01', 'U@01 M→c@0',
      'Measure → classical control of U', 'C₁(U) → measure',
      'M→c measures in the computational basis and outputs a classical bit c. On the left apply U if c = 1. On the right the qubit controls U before measurement. Compare outcomes and conditional target states.'),
    eqcd(4, 'mb', 9, 'Change measurement basis', 1, 'M(U)@0', 'U†@0 M@0',
      'Measure in the columns of U', 'U† → measure',
      'M measures in the computational basis. U maps that basis to the measurement basis. Compare outcome probabilities only.')
  ], {source:'§§3.1–3.4', expected:16,
    summary:'The fifteen families include two examples of (i). For the phase symbols, flip exchanges the two labels within either basis. Flop exchanges Z₁ with X₋ and Z₀ with X₊ together. Apply the same relabelling throughout a rule.'});

  // Clément and Perdrix, Fig. 4. A D adds a second path and an M
  // removes it. W exchanges two paths. Padding is hidden on the side
  // with fewer internal wires, preserving the external port order.
  const pbs = (number, ...fields) => row('Fig. 4 (' + number + ')', 8, ...fields);
  extendRules('colouredpbs', [
    pbs(3, 'Flip past an oracle', 1, '[U]ᵥ@0 Fᵥₕ@0', 'Fᵥₕ@0 [U]ₕ@0',
      '[U]ᵥ → Fᵥₕ', 'Fᵥₕ → [U]ₕ', 'The label U is unchanged when the path changes polarisation.'),
    pbs(4, 'Split a flipped path', 2, 'F0 >D@01', '>Dₕᵥ@01 Fₕᵥ@0 Fᵥₕ@1',
      'F → Dᵥₕ', 'Dₕᵥ → (Fₕᵥ ⊕ Fᵥₕ)',
      'Flip both outputs of the reversed splitter. The final polarisation order is vertical, horizontal.'),
    pbs(6, 'Remove a closed path', 1, '[U]ᵥ@0 ~@0', '#∅ _@0',
      'Tr([U]ᵥ)', '∅', 'An isolated loop has no accessible input. The right side has no paths.'),
    pbs(11, 'Reverse the split ports', 2, '>Dₕᵥ@01', '>D@01 W01',
      'Dₕᵥ', 'Dᵥₕ → SWAP', 'The first output carries horizontal polarisation.'),
    pbs(12, 'Reverse the merge ports', 2, '<Mₕᵥ@01', 'W01 <M@01',
      'Mₕᵥ', 'SWAP → Mᵥₕ', 'The first input carries horizontal polarisation.'),
    pbs(13, 'Two unrestricted paths', 4, '&B@12 _@03', '>D@10 >Dₕᵥ@23 W12 <M@10 <Mₕᵥ@23',
      'B', '(Dᵥₕ ⊕ Dₕᵥ) → SWAP₂₃ → (Mᵥₕ ⊕ Mₕᵥ)',
      'The two horizontal components cross. Each vertical component stays on its original path.'),
    pbs(14, 'Vertical lower input', 3, '&B(*,v)@01 _@2', '>D@01 W12 <M@12',
      'B(*,v)', '(Dᵥₕ ⊕ Iᵥ) → SWAP₂₃ → (Iᵥ ⊕ Mᵥₕ)',
      'The upper output is vertical. The lower output combines the lower vertical input with the upper horizontal component.'),
    pbs(15, 'Vertical upper input', 3, '&B(v,*)@01 _@2', '>Dₕᵥ@12 <M@01',
      'B(v,*)', '(Iᵥ ⊕ Dₕᵥ) → (Mᵥₕ ⊕ Iᵥ)',
      'The lower output is vertical. The lower horizontal component exits on the upper path.'),
    pbs(16, 'Horizontal lower input', 3, '&B(*,h)@12 _@0', '>D@10 W12 <M@10',
      'B(*,h)', '(Dᵥₕ ⊕ Iₕ) → SWAP₂₃ → (Mᵥₕ ⊕ Iₕ)',
      'The lower input joins the upper vertical component. The upper horizontal component exits below.'),
    pbs(17, 'Horizontal upper input', 3, '&B(h,*)@01 _@2', '>Dₕᵥ@12 W01 <Mₕᵥ@12',
      'B(h,*)', '(Iₕ ⊕ Dₕᵥ) → SWAP₁₂ → (Iₕ ⊕ Mₕᵥ)',
      'The upper input joins the lower vertical component. The lower horizontal component exits above.')
  ], {source:'Fig. 4 (1)–(17)', expected:17,
    summary:'D splits and M merges. Their default port order is vertical then horizontal. B is a four-port splitter. Its input labels v, h and * allow vertical, horizontal and both polarisations respectively.'});
})();
