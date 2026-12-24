'use strict';
// Indices follow the displayed equations, including derived laws. Keep
// specialisations local to one entry even when two formulae have the same text.
(() => {
  const panel = id => (index, ...args) => addArt(id, index, ...args);
  const target = 'Shown with one target wire.';
  const single = 'Shown on a one-qubit register.';
  const pair = 'Each register is one qubit here.';
  const cqc = panel('cqc');
  cqc(1, 3, 'f⊗I@012', 'f@01', 'Here f acts on one wire.');
  cqc(2, 3, 'W01 f@012', 'f@012 W01', target);
  cqc(3, 3, 'CCX021', 'W12 CCX012 W12', 'Take f = CX with the upper target controlling the lower one. Swapping the targets reverses the direction of CX.');
  // Rules 4–8 and the CCQC list share their drawings in illustrations.js.
  cqc(9, 2, 'CH01 P(α)@01 CH01', 'H1 P(α)@01 H1');
  cqc(10, 2, 'P(α)@01 CH01 P(−α)@01', 'P(α)@1 CH01 P(−α)@1');
  cqc(11, 3, 'CH01 Z@012 CH01', 'H1 Z@012 H1');
  cqc(12, 3, 'Z@012 CH01 Z@012', 'CZ12 CH01 CZ12');
  cqc(13, 2, 'g@01 f@01 h@01', 'g@1 f@01 h@1', target);

  const clean = panel('aqcclean');
  clean(1, 1, '>0@0 <0@0', '#1 _@0', 'The scalar 1 is the empty diagram.');
  clean(2, 1, '>0@0 P(α)@0', '>0@0');
  clean(3, 2, '>0@0 CZ01', '>0@0');
  clean(4, 3, '_@1 A†fA@02', '>0@1 &C(f)@012 <0@1', 'For n = 1, the centre wire is the ancilla. The box on the right controls a two-wire operation from the top wire.');
  clean(5, 2, '>0@0 f@01', '>0@0', target);
  clean(6, 2, '>1@0 f@01', '>1@0 f@1', target);

  const prop = panel('controlledprop');
  prop(1, 1, 'H0', '#s(−π/4) S0 H0 S0 H0 S0');
  prop(2, 1, 'X0 P(α)@0', '#s(α) P(−α)@0 X0');
  prop(3, 2, 'CH01', 'S1 H1 T1 H1 CZ01 H1 Td1 H1 S†@1', 'Here S = P(π/2) and T = P(π/4).');
  prop(4, 2, 'P(α)@01', 'P(α/2)@0 P(α/2)@1 CX01 P(−α/2)@1 CX01');
  prop(5, 3, 'Z@012', 'CS01 CS02 CX12 S†@02 CX12');
  prop(6, 3, '>0@0 Z@012', '>0@0');
  prop(7, 3, '>1@0 Z@012', '>1@0 CZ12');
  const bases = panel('controlbases');
  bases(1, 1, 'H0', '#exp(−iπ/4) A@0 B@0 A@0');
  bases(2, 2, 'f@01 X0', 'X0 :f@01', target);
  bases(3, 2, '&Cₖ(f)@01 T@0', 'T@0 &C[k+1](f)@01', 'Take one target. The top wire tests the indicated level modulo d. T denotes the cyclic shift.');

  // A rectangular box on several qudits denotes the whole operation.
  // Reserve open and closed control markers for tests of 0 and 1.
  const poly = panel('polycontrol');
  const dots = 'An open dot tests level 0 and a filled dot tests level 1.';
  const twoLevels = 'Shown at d = 2. ' + dots;
  poly(1, 3, 'W01 &Cₐ(Cᵦ(f))@012', '&Cᵦ(Cₐ(f))@012 W01', 'The upper two wires control f on the third wire.');
  poly(2, 2, ':g@01 f@01', 'f@01 :g@01', 'Take a = 1 and b = 0 with one target. ' + dots);
  poly(3, 2, ':f@01 f@01', 'f@1', twoLevels + ' The target has one wire.');
  poly(4, 1, 'P₀(θ)@0 P₁(θ)@0 P₂(θ)@0', '#s(θ)', 'Shown on a qutrit. Each of the three basis states receives the same phase.');
  poly(5, 2, '&C₀(Hᵢⱼ)@01 &C₁(Hᵢⱼ)@01 &C₂(Hᵢⱼ)@01', 'Hᵢⱼ@1', 'Shown at d = 3. The first wire selects the branch.');
  poly(6, 1, 'Hₖₗ@0 Hᵢⱼ@0', 'Hᵢⱼ@0 Hₖₗ@0');
  poly(7, 1, 'Pₖ(θ)@0 Hᵢⱼ@0', 'Hᵢⱼ@0 Pₖ(θ)@0');
  poly(8, 0, '#s(α) #s(β)', '#s(α+β)');
  // The scalar period at index 9 is shared with CCQC.
  poly(10, 1, 'Xᵢⱼ@0 Hⱼₖ@0', 'Hᵢₖ@0 Xᵢⱼ@0');
  poly(11, 1, 'Hᵢ,ᵢ₊₁@0 Hᵢ,ᵢ₊₁@0', '');
  poly(12, 1, 'Hᵢⱼ@0 Pⱼ(α₀)@0 Hᵢⱼ@0 Pⱼ(α₂)@0 Hᵢⱼ@0', 'Pⱼ(β₀)@0 Hᵢⱼ@0 Pᵢ(β₁)@0 Pⱼ(β₂)@0 Hᵢⱼ@0 Pⱼ(β₃)@0');
  poly(13, 1, 'Rᵣₛ(γ₁)@0 Rₛₜ(γ₂)@0 Rᵣₛ(γ₃)@0', 'Rₛₜ(δ₁)@0 Rᵣₛ(δ₂)@0 Rₛₜ(δ₃)@0');
  poly(14, 2, 'oX01 CX10 oX01', 'oX10 CX01 oX10', 'Take a = c = 0 and b = e = 1. ' + twoLevels);
  poly(15, 2, 'oX01 oX10 oX01', 'W01', twoLevels);
  poly(16, 2, '&D(k,m,π)@01 Hᵢⱼ@0', 'Hᵢⱼ@0 &D(k,m,π)@01');
  poly(17, 1, 'Pₖ(α)@0 Pℓ(β)@0', 'Pℓ(β)@0 Pₖ(α)@0');
  poly(18, 2, '&D(k,m,π)@01 Pℓ(β)@0', 'Pℓ(β)@0 &D(k,m,π)@01');
  poly(19, 3, 'Pₘ(π)@01 :Pₕ(π)@02', ':Pₕ(π)@02 Pₘ(π)@01', 'Take k = 1 and ℓ = 0. ' + dots);
  poly(20, 3, '&D(k,m,p,π)@012 &Cℓ(Hᵢⱼ)@01', '&Cℓ(Hᵢⱼ)@01 &D(k,m,p,π)@012');
  poly(21, 2, '&Cℓ(H(g,h))@01 &Cₖ(Hᵢⱼ)@01', '&Cₖ(Hᵢⱼ)@01 &Cℓ(H(g,h))@01');
  poly(22, 2, '&D(k,m,α)@01 &Cℓ(Hᵢⱼ)@01', '&Cℓ(Hᵢⱼ)@01 &D(k,m,α)@01');
  poly(23, 2, '&D(k,m,π)@01 &D(ℓ,h,π)@01', '&D(ℓ,h,π)@01 &D(k,m,π)@01');
  poly(24, 2, 'W01 &D(a,b,α)@01', '&D(b,a,α)@01 W01');
  poly(25, 3, 'W01 &D(a,b,c,π)@012', '&D(b,a,c,π)@012 W01');

  // HQC treats a product as a single operation. Only use ordinary control
  // markers for the cases where the product really has that interpretation.
  const hqc = panel('hqc');
  hqc(1, 3, '&(U⊙V)⊙W@012', '&U⊙(V⊙W)@012', pair);
  hqc(2, 2, '&Z⊙U@01', 'U@01', target);
  hqc(3, 2, '&U⊙V@01', 'B†@0 :V↑a₀@01 V↑a₁@01 B@0', pair + ' B sends |j⟩ to the eigenvector |bⱼ⟩. The two controls apply the matching powers in that basis.');
  hqc(4, 1, 'U⊙exp(iπa)@0', 'U↑a@0', single);
  hqc(5, 1, 'H0', 'X↑½@0 Z↑(−¼)@0 X↑(−½)@0 Z0 X↑½@0 Z↑¼@0 X↑(−½)@0');
  hqc(6, 1, 'X0', 'H0 Z0 H0');
  hqc(7, 1, '#−1 Z0', 'X0 Z0 X0');
  hqc(8, 1, '#−1 X0', 'Z0 X0 Z0');
  hqc(9, 2, 'W01', 'CX01 CX10 CX01');
  hqc(10, 1, 'X↑θ₁@0 Z↑θ₂@0 H0', '#(−1)↑φ₀ Z↑φ₁@0 X↑φ₂@0 Z↑φ₃@0');
  hqc(11, 0, '#(−1)↑2', '');
  hqc(12, 2, '&U⊙I@01', '', pair);
  hqc(13, 2, 'VU@01', 'U@01 V@01', target + ' VU acts first by U and then by V.');
  hqc(14, 2, '&U⊙V@01', 'W01 &V⊙U@01 W01', pair);
  hqc(15, 1, 'Z⊙((−1)↑a)@0', 'Z↑a@0');
  hqc(16, 2, '&V⊙(P†UP)@01', 'P@1 &V⊙U@01 P†@1', pair);
  hqc(17, 2, 'U@10 :U@10', 'U@0', 'Here U acts on one qubit. Both controls are on the lower wire.');
  hqc(18, 2, '&(Λ·λ)⊙Γ@01', '&λ⊙Γ@01 &Λ⊙Γ@01', pair + ' The symbol λ denotes λ(x,ρ) for one bit x.');
  hqc(19, 2, '&λ(x,ρ)⊙λ(y,γ)@01', '&λ(xy,ργ/π)@01', 'Shown for one-bit words x and y.');
  hqc(20, 1, 'U↑0@0', '', single);
  hqc(21, 1, 'U↑1@0', 'U@0', single);
  hqc(22, 1, 'U↑b@0 U↑a@0', 'U↑(a+b)@0', single);
  hqc(23, 1, 'I↑a@0', '', single);
  hqc(24, 1, 'P@0 U↑a@0 P†@0', '(P†UP)↑a@0', single);
  hqc(25, 1, '(Λ·λ(x,ρ))↑a@0', 'λ(x,aρ)@0 Λ↑a@0', 'Shown for a one-bit word x.');
  hqc(26, 1, 'V↑a@0', 'W↑a@0', single + ' This step uses a prior proof of V = W.');
  hqc(27, 2, '&U⊙V@01', '&U⊙W@01', pair + ' This step uses a prior proof of V = W.');

  const unitary = panel('rigunitary');
  unitary(1, 1, 'C₁(s(α))@0', 'Z(α)@0');
  unitary(2, 2, 'h⁻¹@01 f@01 h@01', 'h⁻¹@1 f@01 h@1', target);
  unitary(3, 1, 'Z(b)@0 Z(a)@0', 'Z(a+b)@0');
  const discrete = panel('rigdiscrete');
  discrete(1, 0, '#ω⁸', '');
  discrete(2, 1, 'V0 V0 V0 V0', '');
  discrete(3, 1, 'S0 V0 S0', 'V0 S0 V0');
  discrete(4, 1, 'S0', 'C₁(ω²)@0');
  const squareRoot = panel('rigv');
  squareRoot(1, 2, 'V@01 V@01', 'CX01');
  squareRoot(2, 3, 'f²@012', 'f@12 CX01 f†@12 CX01 f@02', 'Here f has one target. The two controls a and b are the top and middle wires.');
  const perm = panel('rigperm');
  perm(1, 1, 'X0 X0', '');
  perm(2, 3, 'CX01 CX02', 'CX02 CX01');
  const modal = panel('rigmodal');
  modal(1, 1, 'X0 X0', '');
  modal(2, 1, 'J0 J0 J0', '');
  modal(3, 1, 'J0 X0 J0', 'X0');
  modal(4, 2, 'J@01 W01 J@01', 'CX01 J@10 CX01 J@01 CX01 J@10 CX01');

  const mixed = panel('mixedtoffoli');
  mixed(1, 3, 'CoX012 CoX012', '', 'A tests 1 on the top wire and 0 on the middle wire.');
  mixed(2, 3, 'CoX012 CCX012', 'CX02', 'The top control stays positive. The middle control p runs over both polarities.');
  mixed(3, 3, 'CoX012 oCX021', 'oCX021 CoX012', 'The gates require opposite values on the top wire.');
  mixed(4, 2, 'W01 oX10', 'oX01 W01', 'Here p is above q, b = 0 and there are no external controls.');
  mixed(5, 3, 'ooX120 CCX120 CCX021 CoX012 CCX021 CCX120 ooX120', 'oCX021 ooX012 oCX021',
    'Shown for m = 2 with q₀, q₁, q₂ from top to bottom and no external controls. Each W contains B₁, B₂, B₁ in that order.');

  const qcase = panel('quantumcase');
  const guards = 'The top two wires are p and q. The bottom wire is the target.';
  qcase(1, 2, '&Qψ(A,B)@01', 'U†@0 :A@01 B@01 U@0', 'Take φ to be the computational basis and use one target. U changes the basis of the top wire.');
  qcase(2, 2, ':A@01 A@01', 'A@1', target);
  qcase(3, 3, ':A@02 CoB012 C@012', 'ooA012 CoB012 oCA012 C@012', guards + ' The right side splits A into two disjoint branches.');
  qcase(4, 3, 'ooA012 oCB012 X1 C@012 X1 CCD012', '&Q[p,q](A,B,C,D)@012', guards + ' In the third branch the two flips turn the test on q into a test for 0. Read the patterns as 00, 01, 10 and 11.');
  qcase(5, 2, ':A@01 B@01 :C@01 D@01', ':CA@01 DB@01', 'One target. CA applies A then C, and DB applies B then D.');

  // A concrete one-bit denotation of QML terms, with a coherent guard.
  const qml = panel('pureqml');
  const bit = 'Encode true by |1⟩ and false by |0⟩. With u = false and v = true the conditional acts as X.';
  qml(1, 1, '>1@0 X0', '>0@0', bit);
  qml(2, 1, '>0@0 X0', '>1@0', bit);
  qml(3, 1, '>0@0 H0 S0 X0', '>0@0 H0 P₀(π/2)@0', bit + ' Take t = true, s = false, λ = i/√2 and κ = 1/√2. Here S phases |1⟩ by i and P₀(π/2) phases |0⟩ by i.');

  const pbs = panel('pbscontrol');
  const paths = 'These wires represent optical paths. B is a polarising beam splitter.';
  pbs(1, 1, '[I]@0', '');
  pbs(2, 1, '[U]@0 F0', 'F0 [U]@0');
  pbs(3, 2, '[U]@0 [U]@1 &B@01', '&B@01 [U]@0 [U]@1', paths);
  pbs(4, 2, '&B@01 [U]@1 &B@01 [V]@1 ~@1', '&B@01 [U]@1 ~@1',
    'B is a polarising beam splitter. The lower output returns to the lower input. A photon entering from above either stays on the upper path or visits U and returns to the upper path. Neither route reaches V.');
  pbs(5, 2, 'F0 F1 &B@01 F0 F1', '&B@01 W01', paths);
  pbs(6, 1, '[U]@0 [V]@0', '[VU]@0');
  pbs(7, 1, '[U]@0 ~@0', '#∅ _@0', 'The output returns to the input. No external path can enter this closed component, so it can be removed. The symbol ∅ denotes the empty diagram.');
  pbs(8, 2, '&B@01 &B@01', '', paths);
  pbs(9, 3, '&B@01 &B@12 &B@01', 'W01 &B@12 W01', paths);
  pbs(10, 2, '&B@01 F0 &B@01', 'F0 &B@01 F0', paths);
  const coloured = panel('colouredpbs');
  coloured(1, 1, '[1]ᵥ@0', '', 'This path has vertical polarisation.');
  coloured(2, 1, '[U]ᵥ@0 [V]ᵥ@0', '[VU]ᵥ@0', 'This path has vertical polarisation.');
  const ports = 'The upper port of the pair carries vertical polarisation, the lower one horizontal.';
  coloured(3, 2, '[U]@0 >D@01', '>D@01 [U]ᵥ@0 [U]ₕ@1', ports);
  coloured(4, 1, 'Fᵥₕ@0 Fₕᵥ@0', '', 'Fᵥₕ flips vertical to horizontal, and Fₕᵥ reverses the flip.');
  coloured(5, 1, 'Fₕᵥ@0 Fᵥₕ@0', '', 'Fₕᵥ flips horizontal to vertical, and Fᵥₕ reverses the flip.');
  coloured(6, 2, '>D@01 <M@01', '_@1', ports);
  coloured(7, 2, '<M@01 >D@01', '', ports);
})();
