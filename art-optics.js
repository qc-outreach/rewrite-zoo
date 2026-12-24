'use strict';
// Optical diagrams use top-to-bottom port numbering and left-to-right time.
// Indices are the permanent equation numbers of the corresponding #theory page.
// The shared passive drawings in illustrations.js also cover LOfi 12–15 and LOv 5.
(() => {
  function optics(id, rows) {
    for (const [index, ...args] of rows) addArt(id, index, ...args);
  }

  optics('cvgaussian', [
    [1, 1, '>vac@0 R(θ)@0', '>vac@0'],
    [2, 2, '>vac@0 >vac@1 B(ϑ)@01', '>vac@0 >vac@1',
      'B here is a real two-mode rotation of the Gaussian theory.'],
    [3, 1, '>vac@0 <E(a,b)@0', '#1 _@0',
      'The output is a scalar. Here 1 denotes the empty diagram under relational equality.']
  ]);
  optics('cvzxgaussian', [
    [1, 0, '#k', '#1'],
    [2, 1, 'Z(c,d)@0 Z(a,b)@0', 'Z(a+c,b+d)@0'],
    [3, 1, 'X(c,d)@0 X(a,b)@0', 'X(a+c,b+d)@0'],
    [4, 1, 'exp(iθn̂)@0', 'Q(t)@0 M(s)@0 Q(t)@0', 'Set t = tan(θ/2) and s = sin θ.']
  ]);
  optics('cvonemode', [
    [1, 1, 'X(c)@0 Z(b)@0 X(a)@0', 'Z(ab/k)@0 X(k)@0 Z(bc/k)@0',
      'The rightmost operator in the formula acts first in the drawing.'],
    [2, 1, 'D(β)@0 D(α)@0', 'D(α+β)@0'],
    [3, 1, 'Sq(κ)@0 Sq(τ)@0', 'Sq(τκ)@0']
  ]);
  optics('cvlagrangian', [
    [1, 1, 'W(c,d)@0 W(a,b)@0', 'W(a+c,b+d)@0'],
    [2, 1, 'W(0,0)@0', '']
  ]);
  optics('cvdiscard', [
    [1, 1, 'V@0 <discard@0', '<discard@0',
      'Shown for an isometry on one mode. The terminal symbol discards the mode without selecting a measurement outcome.']
  ]);
  optics('cvclassical', [
    [1, 2, '>G@0 >G@1 &R(θ)@01', '>G@0 >G@1',
      'Each G supplies an independent classical Gaussian sample. Both wires carry real numbers.']
  ]);
  optics('cvfockapplications', [
    [1, 2, '>ψₙ@01', '#g(n) >n@0 >n@1',
      'The joint source ψₙ is the output of the Fock spider F₁→₂(g) fed with the number state |n⟩.'],
    [2, 1, 'F(h)@0 F(g)@0', 'F(gh)@0'],
    [3, 2, '>0@0 >0@1 Sq₁@0 Sq₂@1 &U@01 <n₁@0 <n₂@1', '#0 _@01',
      'Two-mode example with n₁ + n₂ odd. Each Sq squeezes the vacuum before the passive interferometer U.']
  ]);

  optics('cvfinitephoton', [
    [1, 1, '>0@0 <0@0', '#1 _@0', 'Closing the vacuum line leaves the unit scalar.'],
    [2, 2, '>f@0 >g@1', '>f⊗g@01', 'Shown for two single-mode preparations.'],
    [3, 2, '>f@01 <0@1', '>f₀@0 _@1',
      'For two modes, write |f⟩ = Σₖ |fₖ⟩ ⊗ |k⟩. The vacuum detector consumes the lower mode.'],
    [4, 1, '>k@0 P(φ)@0', '#exp(ikφ) >k@0'],
    [5, 2, '>1@0 >0@1 B(θ)@01', '>ψθ@01',
      'The joint state |ψθ⟩ = cos θ |1,0⟩ + i sin θ |0,1⟩ absorbs the splitter.'],
    [6, 2, '>u@01 <ℓ₁@0 <ℓ₂@1', '>k₁@0 >k₂@1 <v@01',
      'Absorb h into the source |u⟩ = h |k₁,k₂⟩ or into the detector ⟨v| = ⟨ℓ₁,ℓ₂| h. Both networks are closed.'],
    [7, 2, '>0@1 <1@1', '>0@1 <∅@0 >∅@0 <1@1',
      'The closed lower line gives zero. On the right the upper input ends at a zero effect and a separate zero source supplies the output.'],
    [8, 2, '<g@0 <h@1', '<g⊗h@01', 'Shown for two single-mode detectors.'],
    [9, 2, '>0@1 <g@01', '<g₀@0 _@1',
      'For two modes, write ⟨g| = Σℓ ⟨gℓ| ⊗ ⟨ℓ|. Vacuum on the lower input selects ℓ = 0.'],
    [10, 1, 'P(φ)@0 <ℓ@0', '#exp(iℓφ) <ℓ@0'],
    [11, 2, 'B(θ)@01 <1@0 <0@1', '<χθ@01',
      'The joint detector ⟨χθ| = cos θ ⟨1,0| + i sin θ ⟨0,1| absorbs the splitter.']
  ]);

  optics('cvvacuum', [
    [1, 2, '&PBS@01 &PBS@01', ''],
    [2, 1, '>vac@0 P(φ)@0', '>vac@0'],
    [3, 1, '>vac@0 W(θ)@0', '>vac@0'],
    [4, 2, 'P(φ)@0 P(φ)@1 &PBS@01', '&PBS@01 P(φ)@0 P(φ)@1'],
    [6, 1, 'P(0)@0', ''],
    [7, 2, 'B(0)@01', ''],
    [8, 2, 'F@0 F@1 &PBS@01 F@0 F@1', '&PBS@01 W01'],
    [9, 3, '&PBS@01 &PBS@12 &PBS@01', 'W01 &PBS@12 W01'],
    [10, 2, '&PBS@01 F@0 &PBS@01', 'F@0 &PBS@01 F@0'],
    [11, 1, '>vac@0 <vac@0', '#I₀ _@0', 'I₀ denotes the empty diagram on zero ports.'],
    [12, 2, '>vac@0 >vac@1 &PBS@01', '>vac@0 >vac@1'],
    [13, 1, 'P(φ)@0 <vac@0', '<vac@0'],
    [14, 1, 'W(θ)@0 <vac@0', '<vac@0'],
    [15, 2, '&PBS@01 <vac@0 <vac@1', '<vac@0 <vac@1'],
    [16, 1, 'P(φ)@0 W(π/2)@0', 'W(π/2)@0 P(φ)@0'],
    [17, 2, 'B(θ)@01', 'F@1 &PBS@01 W(θ)@0 W(θ)@1 &PBS@01 F@1'],
    [18, 3, 'B(θ₁)@01 P(φ₁)@1 B(θ₂)@12 P(φ₂)@0 B(θ₃)@01',
      'P(β₁)@1 B(α₁)@12 P(β₂)@0 B(α₂)@01 P(β₃)@1 B(α₃)@12 P(β₄)@0 P(β₅)@1 P(β₆)@2']
  ]);
  optics('cvpprs', [
    [1, 2, 'B(0)@01', ''],
    [2, 1, 'P(ψ)@0', 'P(ψ′)@0', 'Take ψ′ = ψ mod 2π in [0,2π).']
  ]);
  optics('cvqpath', [
    [1, 2, '>1@0 >1@1 &BS@01 <1@0 <1@1', '#0 _@01',
      'The closed circuit gives the coincidence amplitude of a balanced splitter.'],
    [2, 2, '>1@0 >1@1 B(U)@01 <1@0 <1@1', '#U₁₁U₂₂+U₁₂U₂₁ _@01',
      'The two inputs and both outputs are fixed, leaving a complex scalar.']
  ]);
  optics('cvpaths', [
    [1, 2, '>0@1 &S@01 w(a)@0 w(b)@1 &M@01 <drop@1', 'w(a+b)@0 _@1',
      'S maps (x,0) to (x,x) and M maps (u,v) to (u+v,0). The extra coordinate starts at zero and is dropped. These are classical path weights.'],
    [2, 1, 'w(b)@0 w(a)@0', 'w(ab)@0']
  ]);
  optics('cvzwlifting', [
    [1, 1, 'Pₙ@0 D@0', 'Pₙ@0 E(Tᵈ(D))@0',
      'Shown for one input and one output. The cutoff d depends on both D and n.'],
    [2, 1, 'a†@0 a@0', '(N+I)@0',
      'N = a†a counts photons. The right box denotes the sum of two linear maps.'],
    [3, 1, '>k@0 exp(iαN)@0', '#exp(iαk) >k@0', 'N = a†a is the number operator.']
  ]);
})();
