'use strict';
// Each node denotes a set of exact unitaries at one fixed prime and width.
// Reference keys are from PAPERS. The arrows compare expressiveness, not axiom sets.
const quditTree = {
  title: 'Qudit circuits',
  scope: 'Follow the arrows at d = p, an odd prime. For p = 3, skip the cubic branch.',
  reading: 'Keep width and dimension fixed. Compare unitaries exactly, including global phase.',
  guide: 'Each phase family keeps the affine gates and all lower degrees. On a basis label j, the phase is a power of ω = exp(2πi/p). The two branches add different capabilities. A Fourier gate creates superpositions. A cubic phase keeps basis states separate but can leave the Clifford group. At the top, both languages have exact implementations using value controls. No extra wires are needed. Completeness refers to each cited rule set separately.',
  nodes: {
    affine: {
      name: 'Affine', sub: 'X, CX, M(a) · prime p', status: 'All widths · prime p', family: 'affine0',
      info: 'Over the prime field, X adds 1, CX adds the control to the target, and M(a) multiplies a label by a nonzero a. Together they generate exactly the invertible affine maps x ↦ Ax + b.',
      result: 'Blake, Theorem 1. Eight equation schemes suffice for affine circuits at every width in each prime dimension, including p = 2. Wire permutations are structural.',
      refs: ['affine']
    },
    linear: {
      name: 'Linear phases', sub: 'Affine + ω, Z · prime p', status: 'All widths · prime p', family: 'affine',
      info: 'A basis input x acquires a phase ω raised to a linear function of x plus a constant. The output label is still an invertible affine function of x.',
      result: 'Blake, Theorem 2. Five additional schemes extend the affine rules to linear phases for every prime p. A scalar phase is retained even on a circuit with no wires.',
      refs: ['affine']
    },
    quadratic: {
      name: 'Quadratic phases', sub: 'Linear phases + S · odd p', status: 'All widths · odd p', family: 'affquadratic',
      info: 'S has exponent j(j − 1)/2. Evaluating it on a sum of two labels and cancelling their separate phases gives the product exponent xy. This implements CZ using affine gates and S.',
      result: 'Blake, Theorem 2. Seven further schemes give completeness through degree two for every odd prime. The factor 2 must be invertible in the field.',
      refs: ['affine']
    },
    cubic: {
      name: 'Cubic phases', sub: 'Quadratic phases + T · p ≥ 5', status: 'All widths · p ≥ 5', family: 'affcubic',
      info: 'T has exponent j(j − 1)(j − 2)/6. Here T conjugates X to XS, which is not a Pauli. Conversely, these circuits send each basis input to a single basis output up to phase, so they cannot realise a Fourier gate.',
      result: 'Blake, Theorem 2. Twelve further schemes cover degree at most three at every width for primes p > 3. This T is undefined at p = 3 because 6 has no inverse in that field.',
      refs: ['affine']
    },
    clifford: {
      name: 'Odd-prime Clifford', sub: '−ω, H, S, CZ', status: 'All widths', family: 'prime',
      info: 'H is the positive Fourier transform scaled by exp(−iπ(p − 1)/4). S has the same exponent as on the quadratic branch. CZ contributes the phase ω raised to the product of its two inputs.',
      result: 'Bian et al., Theorem 4.10. Sixteen equations on at most three wires suffice at all widths for every odd prime, including 3. The scalar −ω in Figure 1 has order 2p. Other qutrit presentations may choose a different scalar group.',
      refs: ['prime']
    },
    universal: {
      name: 'Value controls', sub: 'All unitaries · d ≥ 2', status: 'All widths · d ≥ 2', family: 'polycontrol',
      info: 'Cₖ(f) runs f when the control has value k. θ denotes an arbitrary scalar phase angle. Hᵣ is a Hadamard on levels r and r + 1. Its n-wire circuits realise every unitary on n qudits.',
      result: 'Blake, Proposition 2.10 and Theorem 4.17. The language is universal and its equations are complete for exact unitary equality in every fixed dimension d ≥ 2. Both incoming arrows take d = p.',
      refs: ['poly']
    }
  },
  edges: [
    {from: 'affine', to: 'linear', label: '+ ω, Z', type: 'extension',
      why: 'Adjoin the scalar ω and the gate Z with exponent j. Powers of Z on separate wires add their exponents, giving arbitrary linear forms. The scalar supplies the constant term.',
      refs: ['affine']},
    {from: 'linear', to: 'quadratic', label: '+ S', type: 'extension',
      why: 'Write q(j) = j(j − 1)/2. Then q(x + y) − q(x) − q(y) = xy. Compute x + y into the second wire using CX, apply S, undo CX and cancel S on both inputs. This gives the mixed quadratic term.',
      refs: ['affine']},
    {from: 'quadratic', to: 'cubic', label: '+ T', type: 'extension',
      why: 'For p ≥ 5 add the phase with exponent t(j) = j(j − 1)(j − 2)/6. Its first difference t(j + 1) − t(j) equals the quadratic exponent j(j − 1)/2. The cubic presentation retains the lower-degree rules.',
      refs: ['affine']},
    {from: 'quadratic', to: 'clifford', label: '+ H, −1', type: 'extension',
      why: 'Add the phased Fourier gate H and the scalar −1. CZ already follows from S and CX. Conversely, in the Clifford presentation (−ω)ᵖ = −1, Z = H²SH²S† and X = H†ZH. Conjugating CZ on the target gives CX. For a nonzero multiplier a, let D(a) have exponent aj²/2 and set K(a) = D(a) H D(1/a) H D(a). Completing the square gives K(1)†K(a) = ±M(a), with the minus sign exactly for nonsquares. D(a) is an S power times a Z power, and the scalar −1 corrects the sign.',
      refs: ['affine', 'prime']},
    {from: 'clifford', to: 'universal', label: '+ Hᵣ, θ, Cₖ', type: 'extension',
      why: 'At d = p, adjacent two-level Hadamards and arbitrary level phases realise H and S. On control value k, apply Z raised to k on the target. Running these branches for all k implements CZ. A scalar phase supplies −ω. Blake’s Proposition 2.10 gives universality for the full language.',
      refs: ['prime', 'poly']},
    {from: 'cubic', to: 'universal', label: '+ Hᵣ, θ, Cₖ', type: 'extension',
      why: 'At d = p, controlling a scalar produces a phase on any one level. Choose those phases to implement Z, S and T. Single-qudit permutations give X and M(a). Applying X raised to k on control value k for every k gives CX. Blake’s Proposition 2.10 gives universality for the full language.',
      refs: ['affine', 'poly']}
  ],
  rows: [['universal'], ['clifford', 'cubic'], ['quadratic'], ['linear'], ['affine']]
};
