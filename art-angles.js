'use strict';
// The indices below are one-based permanent equation links. A displayed
// instance of a width schema keeps its full side conditions in the record.
(() => {
  addArt('qcwidth', 1, 3, 'P(2π)@012', '',
    'At k = 2 the witness uses two controls. The matrices agree, but the alternative interpretation distinguishes these circuits.');
  addArt('qcwidth', 2, 4, 'P(2π)@0123', '',
    'Shown at n = 2, the Clifford+T case. The controlled phase abbreviates its expansion in the allowed gates.');
  addArt('signaturewidth', 1, 3, 'Z(2π)@012', '',
    'Shown at j = 2 with three wires, for ℓ ≥ 2. Z(t) is a phase gate. Expand the controlled operation in the chosen signature.');

  const scalarLaw = [0, '#S(0) = S(2π)', ''];
  addArt('qcoriginal', 2, ...scalarLaw);
  addArt('qcsimplified', 1, ...scalarLaw);
  addArt('qcoriginal', 14, 2, '&A(t)@01 &B(u)@01', '&B(u)@01 &A(t)@01',
    'Each box acts on both wires. The gate sequences defining these two blocks are given below.');
  addArt('qcoriginal', 15, 3, '&A(t)@012 &B(u)@012', '&B(−u)@012 &A(−t)@012',
    'Here A and B are three-wire blocks. Reversing their order negates both angles.');

  // A targets wire 1 (the upper wire), B and C target wire 2. Only
  // the original nine-angle version ends with the independent P₂(δ₉).
  const left = 'Rₓ(γ₁)@10 P(γ₂)@01 Rₓ(γ₃)@01 Rₓ(γ₄)@10';
  const right = 'P(δ₁)@01 P(δ₂)@1 Rₓ(δ₃)@01 Rₓ(δ₄)@10 P(δ₅)@01 Rₓ(δ₆)@01 P(δ₇)@01 P(δ₈)@0';
  const widthTwo = 'Shown at n = 2. At larger widths all factors share n − 2 additional positive controls.';
  addArt('qcoriginal', 18, 2, left, right + ' P(δ₉)@1', widthTwo);
  addArt('qcsimplified', 11, 2, left, right, widthTwo);
  addArt('ancillak', 2, 2, left, right, 'Only the two-wire instance is an axiom here.');

  const initPhase = [1, '>0@0 P(t)@0', '>0@0'];
  const initControl = [2, '>0@0 CX01', '>0@0'];
  const release = [1, '>0@0 <0@0', '#1 _@0', 'The bra denotes clean release. The right side has no wires.'];
  addArt('isometries', 1, ...initPhase);
  addArt('isometries', 2, ...initControl);
  addArt('isometries', 3, 2, '>0@0 &U@01', '>0@0',
    'Shown with one input. Write C as preparation followed by U. This equation requires U to fix every state |0⟩ ⊗ |ψ⟩.');
  addArt('ancillak', 1, ...release);
  addArt('ancillabounded', 1, ...release);
  addArt('ancillabounded', 2, ...initPhase);
  addArt('ancillabounded', 3, ...initControl);
  addArt('thesisextensions', 1, 1, '>0@0 Z(t)@0', '>0@0');
  addArt('thesisextensions', 2, ...initControl);
  addArt('thesisextensions', 3, ...release);

  const traceZero = [1, '>0@0 <Tr@0', '#1 _@0', 'Tr discards the prepared qubit. The right side has no wires.'];
  const traceH = [1, 'H0 <Tr@0', '<Tr@0'];
  const traceP = [1, 'P(t)@0 <Tr@0', '<Tr@0'];
  const traceCX = [2, 'CX01 <Tr@0 <Tr@1', '<Tr@0 <Tr@1'];
  addArt('channelk', 1, ...traceH);
  addArt('channelk', 2, ...traceP);
  addArt('channelk', 3, ...traceZero);
  addArt('channelk', 4, ...traceCX);
  addArt('channelk', 5, 2, '>0@1 CX01 <Tr@1', 'Δ@0 _@1',
    'Δ removes off-diagonal entries in the computational basis. Tr discards only the lower qubit.');
  addArt('channelbounded', 1, ...traceZero);
  addArt('channelbounded', 2, ...initPhase);
  addArt('channelbounded', 3, ...initControl);
  addArt('channelbounded', 4, ...traceH);
  addArt('channelbounded', 5, ...traceP);
  addArt('channelbounded', 6, ...traceCX);
  addArt('thesisextensions', 4, ...traceZero);
  addArt('thesisextensions', 5, ...traceCX);

  addArt('controlledonewire', 1, 2, 'X(a)@01 Z(b)@01 X(c)@01',
    'Z(β₀)@0 Z(β₁)@01 X(β₂)@01 Z(β₃)@01',
    'Shown with one control. The conditional scalar S(β₀) becomes a phase Z(β₀) on the upper wire.');
  addArt('controlledonewire', 2, 3, 'Z(2π)@012', '',
    'Shown at n = 2 with two controls and a single target.');

  // Specialise the branching equations to unitary continuations on one
  // remaining qubit. Tr eliminates off-diagonal control blocks exactly.
  const measurement = 'Here x and y are one-qubit unitaries. An open control selects 0 and a filled control selects 1. Discarding the control realises the two measurement branches.';
  addArt('measuredterms', 1, 2, 'X0 :x@01 y@01 <Tr@0', ':y@01 x@01 <Tr@0', measurement);
  addArt('measuredterms', 2, 2, ':U@01 :x@01 V@01 y@01 <Tr@0', '&diag(U,V)@01 :x@01 y@01 <Tr@0', measurement);
  addArt('measuredterms', 3, 2, '&U@01 <Tr@0 <Tr@1', '<Tr@0 <Tr@1', 'Shown for a two-qubit unitary U.');
  addArt('measuredterms', 4, 2, '>0@0 :x@01 y@01 <Tr@0', '_@0 x@1', measurement);
  addArt('measuredterms', 5, 2, '>0@0 &diag(U,V)@01 &x@01', '>0@0 U@1 &x@01',
    'Shown for a two-qubit continuation x. The upper wire starts in |0⟩ so the lower wire receives U.');
  addArt('channeluniversal', 1, 2, 'Φ@0 _@1', '>0@1 &U@01 <Tr@1',
    'A qubit example with a one-qubit environment. U extends the isometry V on inputs |ψ⟩ ⊗ |0⟩.');
  addArt('mixedtransfer', 1, 2, '>0@1 &U@01 <Tr@0 <Tr@1', '<Tr@0 _@1',
    'Here V prepares a second qubit and then applies a two-qubit unitary U. Both outputs are discarded.');
  addArt('linearzx', 1, 1, 'Z(α)@0 Z(β)@0', 'Z(α+β)@0',
    'The boxes show the one-wire phase gates represented by green spiders with one input and one output.');
})();
