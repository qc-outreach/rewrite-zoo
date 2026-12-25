'use strict';
// Every drawing runs in circuit time. The publication locator is paired with
// a PDF page where available. Dates for new arXiv records are first submissions.
const normalData=(()=>{
  const bibliography={
    '0806.3834': ['Representation of quantum circuits with Clifford and π/8 gates','Ken Matsumoto and Kazuyuki Amano','Matsumoto & Amano',2008],
    '1501.04944': ['Exact synthesis of single-qubit unitaries over Clifford-cyclotomic gate sets','Simon Forest, David Gosset, Vadym Kliuchnikov, and David McKinnon','Forest et al.',2015],
    '1803.05047': ['Canonical forms for single-qutrit Clifford+T operators','Andrew N. Glaudell, Neil J. Ross, and Jacob M. Taylor','Glaudell et al.',2018],
    '2001.05997': ['Optimal two-qubit circuits for universal fault-tolerant quantum computation','Andrew N. Glaudell, Neil J. Ross, and Jacob M. Taylor','Glaudell et al.',2020],
    '1601.07363': ['T-count optimization and Reed-Muller codes','Matthew Amy and Michele Mosca','Amy & Mosca',2016],
    '1705.09176': ['Shorter stabilizer circuits via Bruhat decomposition and quantum circuit transformations','Dmitri Maslov and Martin Roetteler','Maslov & Roetteler',2017],
    '1902.03178': ['Graph-theoretic simplification of quantum circuits with the ZX-calculus','Ross Duncan, Aleks Kissinger, Simon Perdrix, and John van de Wetering','Duncan et al.',2019],
    '2612.39560': ['Shallow Cliffords and stabilizer states on the line','Timothée Goubault de Brugière, Ali Javadi-Abhari, Tristan Cam, and Simon Martiel','Goubault de Brugière et al.',2026],
    'quant-ph/0307177': ['A universal quantum circuit for two-qubit transformations with three CNOT gates','Guifré Vidal and Christopher M. Dawson','Vidal & Dawson',2003],
    '1903.12456': ['Optimizing T gates in Clifford+T circuit as π/4 rotations around Paulis','Fang Zhang and Jianxin Chen','Zhang & Chen',2019],
    '1308.4134': ['An algorithm for the T-count','David Gosset, Vadym Kliuchnikov, Michele Mosca, and Vincent Russo','Gosset et al.',2013],
    '1603.08788': ['An optimal design for universal multiport interferometers','William R. Clements, Peter C. Humphreys, Benjamin J. Metcalf, W. Steven Kolthammer, and Ian A. Walmsley','Clements et al.',2016],
    '2603.05675': ['Matchgate circuit representation of fermionic Gaussian states: optimal preparation, approximation, and classical simulation','Marc Langer, Raúl Morral-Yepes, Adam Gammon-Smith, Frank Pollmann, and Barbara Kraus','Langer et al.',2026],
    '1409.4355': ['Optimal ancilla-free Clifford+V approximation of z-rotations','Neil J. Ross','Ross',2014],
    'quant-ph/0701194': ['Computation at a distance','Samuel A. Kutin, David Petrie Moulton, and Lawren M. Smithline','Kutin et al.',2007],
    '2302.07040': ['Optimal Hadamard gate count for Clifford+T synthesis of Pauli rotations sequences','Vivien Vandaele, Simon Martiel, Simon Perdrix, and Christophe Vuillot','Vandaele et al.',2023],
    '2003.09412': ['Hadamard-free circuits expose the structure of the Clifford group','Sergey Bravyi and Dmitri Maslov','Bravyi & Maslov',2020],
    'quant-ph/0406196': ['Improved simulation of stabilizer circuits','Scott Aaronson and Daniel Gottesman','Aaronson & Gottesman',2004],
    '2107.00885': ['Reduced quantum circuits for stabilizer states and graph states','Marc Bataille','Bataille',2021],
    '2109.10210': ['Improved graph formalism for quantum circuit simulation','Alexander Tianlin Hu and Andrey Boris Khesin','Hu & Khesin',2021],
    '2311.06133': ['Characterization of non-adaptive Clifford channels','Vsevolod I. Yashin and Maria A. Elovenkova','Yashin & Elovenkova',2023],
    '2501.07939': ['The Clifford hierarchy for one qubit or qudit','Nadish de Silva and Oscar Lautsch','de Silva & Lautsch',2025],
    '2011.07970': ['A normal form for single-qudit Clifford+T operators','Akalank Jain, Amolak Ratan Kalra and Shiroman Prakash','Jain et al.',2020],
    'quant-ph/0209120': ['A geometric theory of non-local two-qubit operations','Jun Zhang, Jiri Vala, K. Birgitta Whaley and Shankar Sastry','Zhang et al.',2002],
    'quant-ph/0406176': ['Synthesis of quantum logic circuits','Vivek V. Shende, Stephen S. Bullock and Igor L. Markov','Shende et al.',2004],
    '1803.11534': ['Simulating arbitrary Gaussian circuits with linear optics','Levon Chakhmakhchyan and Nicolas J. Cerf','Chakhmakhchyan & Cerf',2018],
    '2612.39927': ['A complete characterization of fermionic Gaussian unitaries in the Clifford hierarchy','Berta Casas, Paolo Braccia and Diego García-Martín','Casas et al.',2026],
    '2611.40581': ['Normal forms and complete relations for circuits in Agda','Xiaoning Bian and Yuan Feng','Bian & Feng',2026],
  };
  const classes={completeness:'Completeness',optimisation:'Optimisation',others:'Structure and synthesis'};
  const forms=[];
  const topics={
    cliff:'Clifford circuits',reversible:'Reversible circuits',phase:'Phase circuits',
    extensions:'Clifford extensions',rotation:'Pauli rotations',universal:'General unitaries',
    control:'Coherent control',optical:'Linear optics',gaussian:'Gaussian circuits',
    stabiliser:'Stabiliser states and channels',hierarchy:'Clifford hierarchy'
  };
  // A joint row can draw different conclusions from different papers.
  const paperClaims={
    '0806.3834': ['Matsumoto–Amano form for single-qubit Clifford + T.', 'Each operator has a unique normal form. Giles and Selinger give the explicit T-count argument.'],
    '1308.4134': ['Clifford + T · Pauli rotation decomposition.', 'Up to phase, a Clifford followed by Pauli rotations can attain the minimum T-count.'],
    '1903.12456': ['Clifford + T · Scheduling a fixed list of Pauli rotations.', 'With unlimited clean ancillas, commuting swaps and grouping give minimum T-depth equal to the longest T-graph path in vertices. This excludes cancellation.']
  };
  // Reuse existing citations. A paper with several applications has one record.
  function add(id,topic,family,scope,name,rails,word,legend,purpose,guarantee,...citations){
    const refs=citations.map(([source,where,page])=>{
      let key=Object.keys(PAPERS).find(k=>PAPERS[k].id===source)||source;
      if(!Object.hasOwn(PAPERS,key)){
        const [title,authors,short,year]=bibliography[source];
        key='nf'+source.replace(/[^0-9]/g,'');
        const [note,claim]=paperClaims[source]||[family+' · '+name+'. '+purpose,guarantee];
        PAPERS[key]={id:source,title,authors,short,year,topic:'Normal forms',venue:'arXiv',
          note,scope:where+' · '+claim};
      }
      return {key,where,page};
    });
    forms.push({id,category,topic,family,scope,name,rails,word,legend,purpose,guarantee,refs});
  }

  let category='completeness';
  const shrink='L₃ M₃ L₂@12 M₂@12 L₁@1 M₁@1';
  const ma='C [repeat T H Sᵇ ] [optional T ]';
  const grt='C [repeat T Hʳ Sˢ ] [optional T H²ᵉ ]';
  add('qubit','cliff','Qubit Clifford','n qubits','Recursive Clifford form',3,shrink+' #ω₈ᵏ',
    'Each pair of Z-normal (L) and X-normal (M) blocks frees one wire.',
    'Recover a Clifford up to phase from its action on Paulis.',
    'Unique for each exact operator when the scalar ω₈ᵏ is included.',
    ['selinger','Def. 4.3, Props. 5.5 & 6.3',5]);
  add('real','cliff','Real Clifford','n qubits','Typed Clifford form',3,'L₃ M₃ N₂@12 #±1',
    'Wire types constrain the real Z and X blocks. N is the smaller circuit without its sign.',
    'Derive equalities using H, Z, CZ and a sign.',
    'Unique including the sign ±1. The Pauli action alone fixes it up to sign.',
    ['stabilizer','Def. 4.10, Props. 4.15 & 5.7',6]);
  add('qutrit','cliff','Qutrit Clifford','n qutrits','Qutrit Z and X layers',2,'L₂ M₂ L₁@1 M₁@1 #(−ω)ᵗ',
    'If PQ = ωQP, applying L then M sends the pair to Z and X on the last active wire. Here ω = exp(2πi/3).',
    'Reduce qutrit Clifford equations one wire at a time.',
    'Unique with the phase exponent t taken modulo 6.',
    ['li','Fig. 11, Lem. 3.8 & Prop. 3.9',11]);
  add('qudit','cliff','Qudit Clifford','n qudits · odd prime d','Symplectic normal form',3,
    'L₃ M₃ N₂@12 Z(b₁)@1|Z(b₂)@2|Z(b₃)@3 X(a₁)@1|X(a₂)@2|X(a₃)@3',
    'L and M denote W_Z and W_X. The symplectic part ends at N₂ here. Z then X supplies the Pauli correction. Exact equality also requires a scalar.',
    'Lift symplectic relations to Clifford equations.',
    'The symplectic part is unique modulo Paulis. Adding the Paulis fixes the operator up to phase.',
    ['prime','Defs. 3.2, 3.12 & Props. 3.8, 3.13',19]);
  add('affine','reversible','Affine reversible','n bits','Lafont ladders',3,
    'L₁@1 L₂@12 L₃ Xᵃ@1|Xᵇ@2|Xᶜ@3',
    'CNOT and swap ladders grow by one wire. Final flips add the translation.',
    'Separate the linear map from the offset.',
    'One representative for each invertible map x ↦ Ax ⊕ b.',
    ['acr','Def. 4.3 & Lemma 5.4',6],['lafont','Linear circuits']);
  add('stairs','reversible','X, CX, CCX','4 bits · no ancillas','Gray-code stairs',4,
    'S₁₃ S₁₂ … S₁ S₀',
    'Each stair is a sequence of 3-cycles on consecutive Gray-code positions.',
    'Prove completeness on four wires.',
    'Exactly one circuit per even permutation of the 16 basis strings.',
    ['equa','Thm. 6.2 & Fig. 9',15]);
  add('mixed','reversible','Mixed-polarity Toffoli','n bits · arbitrary controls','Path transpositions',2,
    '!●@1|⊕@2 !○@1|⊕@2 !⊕@1|●@2',
    'Example on 00, 01, 11, 10. The three swaps use path edges 2, 0, 1 in order.',
    'Reduce permutations to runs of adjacent swaps.',
    'Unique for a fixed Hamiltonian path. Open controls test for zero.',
    ['feng','Def. 1 & Thms. 2–3',7]);
  add('poly','reversible','Toffoli with ancillas','Restriction idempotents','Boolean polyform',4,
    '>∣0⟩@4 !●@1|●@2|⊕@4 !●@3|⊕@4 <⟨0∣@4',
    'This example accepts x₁x₂ ⊕ x₃ = 0. The bottom bit starts and ends at zero.',
    'Describe the domain of a partial map.',
    'Every restriction idempotent has a polyform. The reduced polynomial is unique up to term order.',
    ['tofcat','Def. 9.2 & Prop. 9.8',10]);
  add('dihedral','phase','CNOT-dihedral','n qubits · X, CX, T','Ordered parity phases',3,
    'Tᵃ@1|Tᵇ@2|Tᶜ@3 U₁₂ᵈ@12 U₁₃ᵉ U₂₃ʳ@23 V₁₂₃ᵗ A #ω₈ᵏ',
    'T, U and V phase one-, two- and three-bit parities. Each has order 8. U₁₃ leaves wire 2 unchanged. A is affine.',
    'Separate diagonal phases from basis permutations.',
    'Unique including ω₈ᵏ. Transfer excess powers to smaller supports to reach ranges 0–7, 0–3 and 0–1.',
    ['acr','Defs. 4.8, 4.11, Lem. 5.3 & Prop. 6.4',7]);
  add('dyadic','phase','Dyadic CNOT-dihedral','n qubits · k ≥ 2','Bounded parity phases',3,
    'D₁ D₂ [k≥3 D₃ ] A Xᵃ@1|Xᵇ@2|Xᶜ@3 #ζᵐ',
    'Three-wire affine form. A is invertible and linear. Omit flips and ζᵐ for the linear form. ζ = exp(2πi/2ᵏ), m modulo 2ᵏ.',
    'Collect phases by parity size j.',
    'Stop at j = min(n, k). Each j-bit parity in Dⱼ has exponent 0 ≤ e < 2ᵏ⁻ʲ⁺¹. Both forms are unique without ancillas.',
    ['dyadic','Defs. 5.1, 5.5, Fig. 5 & Lem. 8.3',6]);
  add('phase-affine','phase','Phase-affine qudits','n qudits · prime d','Polynomial phase form',3,
    'D(q) A Xᵃ@1|Xᵇ@2|Xᶜ@3',
    'D(q) applies exp(2πiq(x)/d). Use the basis of Def. 24, including the constant. A is invertible and linear.',
    'Separate the phase polynomial from the affine map.',
    'In the fixed basis, unique up to degree 1 for every prime, 2 for odd d and 3 for d > 3.',
    ['affine','Defs. 12, 24 & Prop. 1',11]);
  add('cs-three','extensions','Clifford + CS','3 qubits','Almost-normal form',3,
    'D Q C c [repeat e₁ e₂ e₃ e₄ c ]',
    'D is diagonal. Q and C are permutation subgroups. Each c is one of 105 coset representatives. Each eᵢ may be empty.',
    'Derive the relations of a larger presentation.',
    'Exhaust the §4.3 reductions to derive the presentation. Uniqueness is proved only for the finite subgroup forms.',
    ['bscs','§§4.2–4.3',9]);
  add('euler','universal','Single-qubit unitaries','U(2)','Euler normal form',1,
    'P(β₁) Rₓ(β₂) P(β₃) #exp(iβ₀)',
    'Take β₂ in [0, π] and set β₃ = 0 at either endpoint.',
    'Derive one-qubit equalities with continuous angles.',
    'Unique exact angles with β₀, β₁ and β₃ in [0, 2π).',
    ['minimal','Def. 3.2 & Prop. 3.5',4]);
  add('pbs','control','Polarisation control','Coloured PBS circuits','Path normal form',3,
    'S G₁@1|G₂@2|G₃@3 F₁@1|F₂@2|F₃@3 Π M',
    'Split paths, apply labels and optional flips, permute, then merge. Wires denote paths.',
    'Prove equality by tracing each input path.',
    'Unique for the routing and monoid label on every path.',
    ['cpbs','Def. 15 & Thm. 18',9]);
  add('triangle','optical','Passive interferometers','Polarisation preserving','Triangular optical form',3,
    'T@23 T@12 T@23 φ₁@1|φ₂@2|φ₃@3',
    'Three modes shown. Each T pairs an upper-arm phase with a beam splitter.',
    'Decide equality of mode matrices by rewriting.',
    'Terminating and confluent under the prescribed angle and zero conventions.',
    ['cvlov','Fig. 6 & Thms. 23, 25',10]);
  add('photon','optical','Finite-photon optics','Finite-support sources and detectors','Optical form N(T, f)',4,
    '>f@34 T@123 <g@34',
    'One mode bypasses the constrained triangle T. For fixed detector arity, the support of f on that mode fixes g.',
    'Reduce optical circuits with postselection.',
    'Each representable nonzero map has a unique N(T, f). Zero has its own form.',
    ['cvlofi','Def. 36, Rem. 38 & Lem. 40',15]);


  category='optimisation';
  add('ma','extensions','Clifford + T','1 qubit','Matsumoto–Amano form',1,ma,
    'C is Clifford. Each repeat chooses b = 0 or 1 independently.',
    'Minimise the T-count of an exact circuit.',
    'Unique for each operator. No equivalent single-qubit circuit uses fewer T gates.',
    ['0806.3834','Uniqueness · Thm. 1',6],['normal','T-count · Cor. 3.1 & Thm. 4.1',3]);
  add('qutrit-t','extensions','Qutrit Clifford + T','1 qutrit · SU(3)','Six repeating syllables',1,grt,
    'C is one of 648 Cliffords. Each repeat picks r ∈ {1, 3}, s ∈ {0, 1, 2}. The tail uses a bit e. H = −iF₃ (positive Fourier), S = ζ₉⁻¹ diag(1, 1, ζ₉³).',
    'Minimise the qutrit T-count.',
    'Unique and T-optimal with the §2 phases and T = diag(1, ζ₉, ζ₉⁻¹).',
    ['1803.05047','§2, Def. 3.1 & Props. 4.21–23',2]);
  add('cyclotomic','extensions','Clifford–cyclotomic','1 qubit · even n','Alternating axes',1,
    'C Rₓ(aπ/n) Rᵧ(bπ/n) …',
    'Example with X then Y. Adjacent axes in {X, Y, Z} differ and 1 ≤ a, b < n/2.',
    'Minimise π/n rotations with free Cliffords.',
    'Unique up to phase. Minimum cost is the sum of min(a, n/2 − a) over the rotations.',
    ['1501.04944','Lemma 3.1 & Cor. 4.2',10]);
  add('cs-two','extensions','Clifford + CS','2 qubits','CS syllables',2,
    'C R₁ R₂ … Rₖ',
    'Apply Clifford C, then R₁ through Rₖ. Each R is one of 15 Clifford conjugates of controlled-S.',
    'Synthesise an exact circuit with the fewest CS gates.',
    'Choosing the first eligible factor in Figure 1 at each reduction selects a unique minimum-CS word.',
    ['2001.05997','Thm. 4.15 & Def. 5.8',11]);
  add('v-count','extensions','Clifford + V','1 qubit · no ancillas','V-gate sequence',1,
    'C V₁ V₂ … Vₖ',
    'C is Clifford and Vⱼ = (I ± 2iP)/√5 for P ∈ {X, Y, Z}. Arbitrary sequences can be redundant.',
    'Minimise V gates for exactly representable targets.',
    'For exactly representable U, the minimum V-count is the least k making s(√5)ᵏ U Gaussian-integral for some s ∈ {1, √2, 2}.',
    ['1409.4355','Lemma 2 & Prop. 7',6]);
  add('bruhat','cliff','Qubit Clifford','n qubits · line','Bruhat decomposition',3,
    'CX CZ S H S CZ CX',
    'Each box is a stage. CX denotes a CNOT network. Pauli corrections are omitted.',
    'Bound depth on a nearest-neighbour line.',
    'Seven stages with two-qubit depth at most 14n − 4.',
    ['1705.09176','Cor. 14',9]);
  add('gs-lc','cliff','Qubit Clifford','n qubits · line','GS-LC pseudo-normal form',3,
    'H S CZ CX H CZ S H',
    'The outer H layers act on subsets, the middle H on all wires. Each S layer allows I, S, Z or S† per wire. CX is a network.',
    'Extract a shallow Clifford circuit from a ZX diagram.',
    'With local S powers, two-qubit depth is at most 9n − 2 on a line, up to global phase.',
    ['1902.03178','Eq. 12 & Prop. 6.1',14]);
  add('shallow','cliff','Qubit Clifford','n qubits · line','Merged phase polynomials',3,
    'PP₃ₙ H PP₂ₙ CXₙ H',
    'PP combines CNOT and S. Indices bound CNOT-depth. The last H acts on selected wires.',
    'Absorb CZ stages into CNOT networks.',
    'CNOT-depth at most 6n, or 5n if outputs may be permuted.',
    ['2612.39560','Table 1 & Thms. 3, 5',11]);
  add('t-count','phase','CNOT + T','n qubits · no ancillas','Phase polynomial',3,
    '!●@1|⊕@2 Tᵃ@2 !●@1|⊕@2 … A',
    'Compute, phase and uncompute each parity. For example, T² = S costs zero.',
    'Reduce T-count by decoding a punctured Reed–Muller code.',
    'With CNOT, S and Z free, the minimum T-count is the fewest odd coefficients among equivalent phase polynomials modulo 8.',
    ['1601.07363','Prop. 3.2 & Thm. 4.2',6]);
  add('t-depth','rotation','Clifford + T','n qubits · unlimited clean ancillas','Pauli rotation sequence',3,
    'C R(Pₘ) … R(P₁)',
    'Each R is a π/4 Pauli rotation up to phase. Only commuting neighbours may swap. No cancellations.',
    'Schedule a fixed list by grouping commuting rotations.',
    'For a fixed list with only commuting swaps and grouping, minimum T-depth is the vertex count of the longest T-graph path.',
    ['1903.12456','T-depth · Thms. 4–5',7],['1308.4134','Decomposition · Prop. 1',5]);
  add('internal-h','rotation','Pauli rotations','Fixed ordered sequence','Diagonalisation network',3,
    'C₀ Rz(α)@1 C₁ Rz(β)@2 … Cₘ',
    'Clifford blocks expose each prescribed rotation as a single-wire Z rotation.',
    'Minimise Hadamards between the first and last non-Clifford rotations.',
    'The minimum internal H-count is the binary rank of the strictly upper triangular anticommutation matrix.',
    ['2302.07040','§4 & Thm. 3',16]);
  add('linear','reversible','CNOT circuits','n bits · line','Northwest-triangular reduction',3,
    'R⁻¹ C⁻¹',
    'In row-vector order, MC is northwest triangular and MCR = I. Reverse both networks to build M.',
    'Implement an invertible binary map on a line.',
    'Adjacent CNOT depth at most 5n, split into stages of at most 3n and 2n.',
    ['quant-ph/0701194','Thm. 7.1',13]);
  add('three-cx','universal','Two-qubit unitaries','SU(4)','Three-CNOT template',2,
    'u₁@1|v₁@2 !●@1|⊕@2 u₂@1|v₂@2 !●@1|⊕@2 u₃@1|v₃@2 !●@1|⊕@2 u₄@1|v₄@2',
    'Local U(2) gates absorb the overall phase. With SU(2) gates the template holds up to global phase.',
    'Bound the entangling cost of an arbitrary two-qubit gate.',
    'With local U(2) gates, three CNOTs always suffice. Generic gates require all three.',
    ['quant-ph/0307177','Eq. 3 & Thms. 1–2',2]);
  add('rectangular','optical','Passive interferometers','N modes · N ≥ 3','Rectangular optical mesh',4,
    'T@12|T@34 T@23 T@12|T@34 T@23 φ₁@1|φ₂@2|φ₃@3|φ₄@4',
    'Four modes shown. Alternate adjacent two-mode interferometers and finish with phase shifts.',
    'Reduce the longest optical path.',
    'Any U(N) with N(N − 1)/2 beam splitters and optical depth N.',
    ['1603.08788','Fig. 1b & Eq. 2',2]);
  add('matchgate','gaussian','Fermionic Gaussian states','n modes · basis input · line','Right standard form',4,
    '>∣b⟩ G@12|G@34 G@23 G@34',
    'Four modes shown. Each G is a nearest-neighbour matchgate with nonlocal part exp(i(αXX + βYY)).',
    'Prepare pure Gaussian states from a basis state.',
    'At most ⌊n²/4⌋ gates. The actual count is minimal if every first-layer gate entangles its input pair and both angles of every later gate avoid multiples of π/2.',
    ['2603.05675','Eq. 1, §III.C & Thm. 1',9]);


  category='others';
  add('tableau','cliff','Qubit Clifford','n qubits','Eleven-stage tableau form',3,
    'H C S C S C H S C S C',
    'C is a CNOT network. The first H acts on a subset, the second on all wires. S stages allow powers, including S² for signs.',
    'Construct a circuit from a stabiliser tableau.',
    'Eleven stages suffice up to global phase. Efficient linear synthesis gives O(n²/log n) gates.',
    ['quant-ph/0406196','Thm. 8 & Cor. 9',9]);
  add('sample','cliff','Qubit Clifford','n qubits','Hadamard-free factors',3,
    'F₂ Π Hₕ F₁',
    'Constrained Hadamard-free blocks flank a wire permutation and selected Hadamards.',
    'Sample a uniformly random Clifford.',
    'Unique up to phase with the factor restrictions. Sampling the parameters takes O(n²) time.',
    ['2003.09412','Thm. 1 & §3',4]);
  add('genpzx','cliff','Qubit Clifford','n qubits','GenPZX form',3,
    'CX CZ S Z H CZ S Z H #ω₈ᵏ',
    'CX is a binary linear map, CZ a graph of phases. Single-wire layers are selected by bit masks.',
    'Collect a Clifford word into layers by conjugation.',
    'O(ℓn²) operations for ℓ input H, S or CNOT gates. Layers need not be unique. Keep ω₈ᵏ for exact equality.',
    ['2107.00885','Thm. 11, Eq. 62',19]);
  add('pzx','cliff','S, CZ, CNOT','n qubits','PZX form',3,
    'CX(A) CZ(B) Sᵇ Zᵛ',
    'A specifies a linear map, B a CZ graph, and b and v local phase masks.',
    'Separate linear and quadratic data.',
    'Unique binary parameters. Several CNOT circuits can realise A.',
    ['2107.00885','Thm. 5',11]);
  add('graph','stabiliser','Stabiliser states','n qubits · ordered wires','Canonical graph state',3,
    '>∣+⟩@1|>∣+⟩@2|>∣+⟩@3 CZ(G) Zᵃ@1|Zᵇ@2|Zᶜ@3 C₁@1|C₂@2|C₃@3',
    'Each Cᵢ is I, S or H. An H vertex has only higher-index neighbours in G.',
    'Compare and simulate stabiliser states.',
    'One graph and one set of local labels per state up to global phase.',
    ['2109.10210','Def. III.2 & Thm. III.4',3]);
  add('channel','stabiliser','Clifford channels','Non-adaptive · qubits','Elementary channels',5,
    'Uₐ@123 <Tr@1|I@2|Δ@3|>∣0⟩@4|>I/2@5 Uᵦ@2345',
    'Between Cliffords, discard, transmit, dephase or prepare a pure or mixed qubit. Each factor may repeat.',
    'Read off classical and quantum capacities.',
    'Identity and dephasing counts are invariant. The encoding and decoding Cliffords can vary.',
    ['2311.06133','Thm. 7 & Eq. 20',10]);
  add('qudit-t','extensions','Qudit Clifford + T','1 qudit · prime p ≥ 5','Prime-dimensional syllables',1,
    'C [repeat Tᵐ H Sᵈ ] Tᵃ',
    'C is Clifford. Exponents are modulo p with m ≠ 0. Each nonzero T power costs one.',
    'Normalise single-qudit words in polynomial time.',
    'T-count never increases. Uniqueness is conjectured in this paper, so optimality is conditional.',
    ['2011.07970','Eq. 4.5 & §§5–6',10]);
  add('alternating','extensions','Clifford + T','1 qubit · presented monoid','Alternating words in Agda',1,ma,
    'C is Clifford and b is a bit. The alternating factors use the same pattern as Matsumoto–Amano.',
    'Verify a normal form for a presentation in Agda.',
    'A verified bijection between alternating words and elements of the presented monoid.',
    ['2611.40581','§5.4',16]);
  add('hierarchy','hierarchy','Single-qudit hierarchy','Prime dimension d · k ≥ 3','Semi-Clifford form',1,
    'C D M',
    'Choose M from a fixed set of d + 1 basis changes and D from the nonidentity coset representatives of Dₖ/D₂. C is Clifford.',
    'Classify and count gates at each level.',
    'Unique up to phase after fixing representatives. Clifford gates use C alone.',
    ['2501.07939','Def. 17, Thm. 7 & Cor. 2',15]);
  add('fermion','hierarchy','Fermionic Gaussian unitaries','Level k ≥ 2','Dyadic rotation layer',3,
    'Cᴿ Rz(α₁)@1|Rz(α₂)@2|Rz(α₃)@3 Cᴸ',
    'Generalised matchgate Cliffords flank local rotations with αⱼ ∈ (π/2ᵏ⁻¹)ℤ. For parity-preserving targets both Cliffords can preserve parity.',
    'Test membership in the Clifford hierarchy.',
    'Necessary and sufficient for a generalised fermionic Gaussian unitary to lie at level k.',
    ['2612.39927','Thm. 1 & Eq. 18',5]);
  add('kak','universal','Two-qubit unitaries','SU(4)','Cartan (KAK) form',2,
    'A@1|B@2 XX(x) YY(y) ZZ(z) C@1|D@2',
    'Local gates surround three commuting interactions. PP(t) denotes exp(it P⊗P / 2).',
    'Classify gates up to local unitaries.',
    'Up to local gates and global phase, Weyl coordinates classify the nonlocal part. On the base, (x, y, 0) and (π−x, y, 0) agree.',
    ['quant-ph/0209120','Eq. 11 & Fig. 2',6]);
  add('shannon','universal','General unitaries','n qubits · n ≥ 2','Quantum Shannon decomposition',2,
    'A@2 !Rz@1|■@2 B@2 !Ry@1|■@2 C@2 !Rz@1|■@2 D@2',
    'The lower register holds n − 1 qubits. Each square selects a rotation angle by basis state.',
    'Synthesise arbitrary unitaries recursively.',
    'Four smaller unitaries and three uniformly controlled rotations suffice at each step.',
    ['quant-ph/0406176','Thm. 13',14]);
  add('qif','control','Quantum conditionals','Regular circuits','Flat quantum if-statements',2,
    '!■@1|G₁(i)@2 !■@1|G₂(i)@2 … !■@1|Gₖ(i)@2',
    'The shared guard is an example. Each step may use a different standard-basis guard. Branches use only basic gates or skip and exclude their guard.',
    'Remove nested coherent conditionals.',
    'Implementable guard basis changes and inverses suffice. Flattening may add an idle guard and need not be unique.',
    ['qif','Eq. 8, Defs. 4.2–4.3 & Thm. 4.1',14]);
  add('bloch','gaussian','Bosonic Gaussian unitaries','No displacement','Bloch–Messiah decomposition',3,
    'U₂ S(r₁)@1|S(r₂)@2|S(r₃)@3 U₁',
    'Passive interferometers surround independent single-mode squeezers.',
    'Isolate the active optical resources.',
    'Every such transformation needs at most one parallel squeezing stage.',
    ['1803.11534','App. A, Eq. A8',6]);

  // Editorial readings of the cited editions. Keep these out of the default claims.
  const corrections={
    photon:{summary:'Correction notes',entries:[
      {
        label:'Heurtel · Figure 6 · Cantor pairing',
        issue:'The first factor repeats ℓ. The printed expression sends both (0, 2) and (1, 0) to 2.',
        basis:'We use the Cantor pairing (ℓ + ℓ′)(ℓ + ℓ′ + 1)/2 + ℓ′. This bijection gives 5 and 1 respectively.',
        links:[['https://arxiv.org/pdf/2402.17693v2#page=14','Figure 6 · p. 14'],['https://drops.dagstuhl.de/storage/00lipics/lipics-vol326-csl2025/LIPIcs.CSL.2025.38/LIPIcs.CSL.2025.38.pdf#page=13','CSL 2025 · p. 38:13']]
      },
      {
        label:'Heurtel · Definition 36 · Detector arity',
        issue:'The formula for g uses N with subscript m, the number of main output modes.',
        basis:'We read the subscript as m̃. The detector receives m̃ ancillary outputs and one bypass mode, as in rule (14).',
        links:[['https://arxiv.org/pdf/2402.17693v2#page=15','Definition 36 · p. 15'],['https://arxiv.org/pdf/2402.17693v2#page=13','Rule (14) · p. 13']]
      },
      {
        label:'Heurtel · §4.4 · Uniqueness',
        issue:'The uniqueness step cites Lemma 35, which establishes soundness of the rewrites.',
        basis:'We use Lemma 40, which gives uniqueness of the normal forms.',
        links:[['https://arxiv.org/pdf/2402.17693v2#page=17','§4.4 · p. 17'],['https://arxiv.org/pdf/2402.17693v2#page=13','Lemma 35'],['https://arxiv.org/pdf/2402.17693v2#page=15','Lemma 40']]
      }
    ]},
    matchgate:{summary:'Correction notes',entries:[
      {
        label:'Langer et al. · §III.C · Starting wire',
        issue:'The maximal layout on p. 7 starts diagonal i at 2i with length n − 2i + 1. Its final gate would reach wire n + 1.',
        basis:'For the maximal layout we infer kᵢ = 2i − 1 from ℓᵢ ≤ n − kᵢ and the two-wire spacing on p. 6. With ℓᵢ = n − 2i + 1, the maximal four-wire layout starts on wires 1 and 3.',
        links:[['https://arxiv.org/pdf/2603.05675v2#page=7','Maximal layout · p. 7'],['https://arxiv.org/pdf/2603.05675v2#page=6','Diagonal definition · p. 6']]
      }
    ]}
  };

  return {forms,topics,classes,corrections};
})();
