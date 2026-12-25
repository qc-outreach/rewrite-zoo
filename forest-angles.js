'use strict';
// Theorems refer to the arXiv versions listed in PAPERS. Track the equality
// relation explicitly when moving from linear maps to channels.
const anglesTree = {
  title: 'Parametrised circuits',
  scope: 'Qubit circuits with arbitrary real angles. Each node specifies which maps count as equal.',
  reading: 'Start with exact unitaries. Follow a branch to change the language or the equality test.',
  guide: 'Angles are real numbers. These theorems concern circuits at given angles. They do not give a procedure for proving every symbolic identity. A rule schema may have infinitely many instances. A wire bound on an equation concerns one local step, even when the circuit is much larger. Each completeness result requires its own argument. In particular, a global phase can disappear in a channel and become observable under control.',
  nodes: {
    qc: {
      name: 'Unitary QC', sub: 'H, CX, P(θ), exp(iθ)', status: 'Complete · 10 rules',
      family: 'exactqc',
      info: 'Here P(θ) = diag(1, exp(iθ)) and exp(iθ) is a separate scalar gate. Two circuits must have identical matrices, including their global phase. Ordinary composition allows neither fresh wires nor a constructor for control.',
      result: 'QC has ten independent equation schemata, complete at every width. In this language no uniform bound on the number of wires in each axiom suffices. See Theorems 3.11, 4.5 and 4.8.',
      refs: ['minimal']
    },
    control: {
      name: 'Controlled QC', sub: 'C(U) = diag(I, U)', status: 'Complete · 9 rules',
      family: 'cqc',
      info: 'Control is part of the syntax. An exact equation U = V yields C(U) = C(V), and this step can be repeated under nested controls. Both sides still denote the same unitary, with phase included.',
      result: 'CQC is complete at every width. Given the structural laws of control, the nine local relations in Figure 5 each use at most three wires. See Theorem 2.',
      refs: ['control']
    },
    iso: {
      name: 'Isometries', sub: 'Prepare |0⟩', status: 'All isometries',
      family: 'isometries',
      info: 'Fresh wires may be prepared and must be kept. A circuit can have more outputs than inputs. Its matrix V satisfies V†V = I. Equality is exact, even for a state preparation with no input wires.',
      result: 'Theorem 17 proves completeness for isometries by adjoining two rules for fresh qubits to the unitary presentation of Theorem 11. That presentation uses an equation schema of unbounded width.',
      refs: ['extensions']
    },
    projective: {
      name: 'QC up to phase', sub: 'U ∼ exp(iθ)U', status: 'Complete · 8 rules',
      family: 'projectiveqc',
      info: 'Two unitaries count as equal if they differ by a single scalar phase. The scalar gate can be omitted. The relative phase in P(θ) still matters.',
      result: 'Eight independent schemata are complete at all widths. A uniform bound on axiom width is still impossible. See Corollaries 6.3 and 6.4 and Proposition 6.5.',
      refs: ['minimal']
    },
    acqc: {
      name: 'Controlled ancillas', sub: 'Control + clean wires', status: 'All isometries',
      family: 'aqcclean',
      info: 'This language combines structural control and clean workspace. Only a subcircuit with equally many inputs and outputs can be controlled. The whole circuit must denote an isometry. Its phase counts.',
      result: 'Theorem 3 proves completeness for this clean fragment. The proof reduces a comparison of isometries to one involving controlled unitaries. This presentation uses a rule of unbounded width (Figure 6, Eq. 43). It does not cover arbitrary postselection.',
      refs: ['control']
    },
    clean: {
      name: 'Clean ancillas', sub: 'Return |0⟩', status: 'All isometries',
      family: 'ancillak',
      info: 'A temporary wire starts in |0⟩ and must return to |0⟩ for every input before release. This changes how an isometry may be built. Equality is still exact, including phase.',
      result: 'Theorem 23 proves completeness for clean ancillas. With temporary workspace, equations on at most three wires suffice for circuits of every width.',
      refs: ['extensions']
    },
    channels: {
      name: 'Quantum channels', sub: 'Prepare and discard', status: 'All channels',
      family: 'channelk',
      info: 'Discard takes the partial trace over an output in any state. Two circuits are equal when they induce the same completely positive trace-preserving map on all input density matrices.',
      result: 'Proposition 26 gives universality for finite qubit channels. Theorem 27 proves completeness for their equations. Each rule acts on at most three wires.',
      refs: ['extensions']
    }
  },
  edges: [
    {from: 'qc', to: 'control', label: 'Control', type: 'encoding',
      why: 'Use C(exp(iθ)) for P(θ) and C(X) for CX, with X = H P(π) H. This translation preserves the exact matrix. The proof of Theorem 2 translates ordinary QC derivations into CQC. Structural control changes where an equation can be applied.',
      refs: ['control']},
    {from: 'qc', to: 'iso', label: '+ |0⟩', type: 'extension',
      why: 'Add preparation of |0⟩. Every unitary U is already an isometry since U†U = I. With one fresh wire the isometry takes the form V|ψ⟩ = U(|ψ⟩ ⊗ |0⟩).',
      refs: ['extensions']},
    {from: 'qc', to: 'projective', label: 'Up to phase', type: 'quotient',
      why: 'Identify U and exp(iθ)U. Corollary 6.3 turns an exact QC derivation into a proof up to phase by erasing scalar gates. This equality is unsafe under control. For example, I and −I differ only by a phase, but controlling −I applies Z to the control wire.',
      refs: ['minimal', 'control']},
    {from: 'control', to: 'acqc', label: '+ ancillas', type: 'extension',
      why: 'Add preparation and clean release while retaining control on equal-width subcircuits. An ordinary controlled unitary needs no temporary wires. A circuit that prepares an extra output is also allowed, but that preparation alone cannot be put under control.',
      refs: ['control']},
    {from: 'iso', to: 'clean', label: '+ release', type: 'extension',
      why: 'A preparation-only isometry circuit uses no releases, so it remains valid. Now a computation may also use temporary wires, uncompute their contents and release them in |0⟩. This preserves the isometry exactly.',
      refs: ['extensions']},
    {from: 'iso', to: 'channels', label: 'Trace out', type: 'encoding',
      why: 'An isometry V induces the channel ρ ↦ VρV†. Allowing an environment E to be discarded gives ρ ↦ Tr_E(VρV†). Every qubit channel has such a dilation. Different dilations, including V and −V, can give the same channel.',
      refs: ['extensions']},
    {from: 'projective', to: 'channels', label: '+ |0⟩, trace', type: 'extension',
      why: 'Interpret U as the channel ρ ↦ UρU†. This identifies precisely the unitaries that differ by global phase. Add fresh qubits and discard to obtain general channels. The two paths from exact QC agree on every unitary.',
      refs: ['minimal', 'extensions']}
  ],
  rows: [['acqc','clean','channels'], ['control','iso','projective'], ['qc']]
};
