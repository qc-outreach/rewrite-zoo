'use strict';
// Reference keys point to PAPERS in cv-data.js. Path and QPath have separate
// theorems under the same catalogue family. Only QPath adds number states.
const opticsTree={
  title:'Optical & CV circuits',
  scope:'From passive interferometers to Gaussian relations and many-photon amplitudes.',
  reading:'Follow a branch to add an operation or change how the circuit is represented.',
  guide:'Begin with a passive circuit on n modes and its single-photon unitary U. The left branch adds polarisation and vacuum ports. The centre lifts U to all photon numbers. The right encodes U as weighted paths. Check the equality at each node. A completeness theorem for mode matrices alone does not settle equality of experiments with sources and detectors.',
  nodes:{
    passive:{
      name:'Passive optics',sub:'LOₚₚ · one photon',status:'All mode counts',family:'cvpassiveminimal',
      info:'Phase shifters and beam splitters act on a single photon with fixed polarisation. A circuit on n modes denotes an n × n unitary. Parallel wiring takes the direct sum of the mode matrices.',
      result:'Heurtel, Theorems 7 and 8. Five independent equation schemes suffice for exact unitary equality with structural swaps. Removing any one loses completeness.',
      refs:['cvlofi']
    },
    vacuum:{
      name:'Vacuum optics',sub:'LOᵥ · polarisation',status:'All contractions',family:'cvvacuum',
      info:'Each port carries two possible polarisations. With vacuum inputs and postselection on vacuum outputs, a single photon undergoes a map A from 2n to 2m dimensions. The possible maps are exactly the contractions A†A ≤ I.',
      result:'Clément et al., Theorems 12 and 16. The 18 equations of Figure 4 are complete for exact equality of these single-photon maps. Postselection retains the amplitude of the selected outcome.',
      refs:['cvlov']
    },
    gaussian:{
      name:'Gaussian optics',sub:'GSA⁺ · vacuum',status:'Gaussian relations',family:'cvgaussian',
      info:'Graphical symplectic algebra with vacuum also describes active Gaussian operations such as squeezing. Its relational semantics identifies processes that differ by an overall nonzero scalar.',
      result:'Booth, Carette and Comfort, Theorem 38. The calculus presents positive complex affine Lagrangian relations. This result alone cannot recover absolute transition amplitudes.',
      refs:['cvgauss']
    },
    finite:{
      name:'Finite support',sub:'LOfi · Fock space',status:'Open and closed',family:'cvfinitephoton',
      info:'Passive elements may be combined with auxiliary sources and detectors supported on finitely many photon occupations. The support restriction applies to these states and effects. Open input and output modes have no fixed photon cutoff.',
      result:'Heurtel, Theorem 31. The equations of Figure 5 are complete for equality of linear maps on bosonic Fock spaces, including scalar factors. This covers both open circuits and closed experiments.',
      refs:['cvlofi']
    },
    path:{
      name:'Path',sub:'Weighted paths',status:'All mode matrices',family:'cvqpath',
      info:'Splits, merges and complex weights describe mode matrices. Each entry is the sum over paths from one input to one output of the product of their weights. The matrix need not be unitary.',
      result:'De Felice and Coecke, Proposition 2.4. The Path axioms are complete for equality of complex matrices with direct sum as parallel composition. The linked family also covers QPath.',
      refs:['cvpath']
    },
    qpath:{
      name:'QPath',sub:'Number states',status:'Closed diagrams',family:'cvqpath',
      info:'Prepare and detect definite photon numbers at the ports. Closing every port gives a complex amplitude. Two amplitudes can give the same probability and still be different.',
      result:'De Felice and Coecke, Theorem 4.1. The rules are complete for equality of bosonic amplitudes of closed diagrams. The theorem leaves the general open case unresolved.',
      refs:['cvpath']
    }
  },
  edges:[
    {from:'passive',to:'vacuum',label:'+ vacuum, pol.',type:'extension',
      why:'LOᵥ adds polarisation gates, vacuum preparation and vacuum detection. The original polarisation-preserving network acts by the same U on each polarisation, giving U ⊕ U in a basis grouped by polarisation. A structural swap can be implemented with a beam splitter and phases. See Clément et al., §§2 and 4, and Heurtel, Figure 3.',
      refs:['cvlov','cvlofi']},
    {from:'vacuum',to:'gaussian',label:'2 modes/port',type:'encoding',
      why:'Booth, Carette and Comfort, §5.6, encode the two polarisations at each port as two modes. A vacuum boundary becomes a pair of vacuum boundaries. This embeds LOᵥ in GSA⁺. General Gaussian relations ignore overall nonzero scalars.',
      refs:['cvgauss','cvlov']},
    {from:'passive',to:'finite',label:'Fock lift',type:'encoding',
      why:'Keep the interferometer and let it act on every photon-number sector. On k photons the action is the k-th symmetric power of U, recovering U at k = 1. LOfi also allows finite-support sources and effects. See Heurtel, Definitions 22 and 26.',
      refs:['cvlofi']},
    {from:'passive',to:'path',label:'Mode matrix',type:'encoding',
      why:'Represent each passive gate by its single-photon matrix. Split each input into paths to the outputs, weight each path by its matrix entry and sum at every output. This preserves the matrix exactly. See de Felice and Coecke, Propositions 2.3 and 2.4.',
      refs:['cvpath']},
    {from:'path',to:'qpath',label:'Fock + |n⟩',type:'encoding',
      why:'Add photon-number states and effects to the Path syntax. QPath uses the bosonic interpretation of the original generators. For example, a weight r acts on |n⟩ by rⁿ. This change from mode matrices to occupation numbers is described by de Felice and Coecke, §4.',
      refs:['cvpath']}
  ],
  rows:[['gaussian','finite','qpath'],['vacuum','path'],['passive']]
};
