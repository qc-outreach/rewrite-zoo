# Quantum Circuit Rewrite Zoo

[Browse the catalogue](https://qc-outreach.github.io/rewrite-zoo/index.html)

Explore quantum circuit equations, compare the widths covered by completeness and minimality theorems, and follow references to papers and formal proofs. This independent catalogue takes inspiration from the [ZX Rewrite Zoo](https://zx-outreach.github.io/rewrite-zoo/index.html).

## Circuit families

[Open the family graph](https://qc-outreach.github.io/rewrite-zoo/index.html#families). The first diagram uses the 13 gate sets and 18 inclusions of [EquaCert, Figure 2](https://arxiv.org/pdf/2612.27300#page=4). Circuit completeness follows [Figure 6](https://arxiv.org/pdf/2612.27300#page=12). The matrix groups allow up to one clean ancilla. The arrows compare exact expressibility without ancillas at the same width.

Choose **Across families** for translations between models. In every view, the node links directly to the result, and **List** gives the connections in text. The search covers all views. **Locate** highlights a family and its neighbours.

The data live in fragment-data.js and family-data.js. An arrow in the qubit figure carries no implication that a complete presentation transfers between the gate sets. In the other views, use `a>b` for expressibility, `a:b` for a translation and `a~b` for a comparison. Give a reason and check the endpoints with `node verify_families.cjs` after any change.

## Theories

- [Continuous angles](https://qc-outreach.github.io/rewrite-zoo/index.html#theories/angles) covers exact and projective unitaries, ancillas, isometries, channels, measurement, axiom width and symbolic parameters.
- [Controlled circuits](https://qc-outreach.github.io/rewrite-zoo/index.html#theories/control) distinguishes fixed controlled gates, structural control, value controls, generalised control, coherent branching and routing.
- [Continuous variables](https://qc-outreach.github.io/rewrite-zoo/index.html#theories/cv) covers Gaussian theories, single-photon optics, finite-support sources, bosonic amplitudes and infinite-dimensional lifting.
- [Compare the hypotheses](https://qc-outreach.github.io/rewrite-zoo/index.html#contrast/qcwidth/cqc) of any two results. Each topic has a live phase example. The example uses its stated convention.

A result describes one theorem or a group of closely related theorems with a shared scope. Completeness and minimality refer to the presentations in the cited sources. Some pages give a full list of equations, others give selected examples or specialisations. Entries repeated under different presentations count separately. A diagram can specialise the number of wires. See the accompanying caption and the original source for quantifiers and side conditions.

## Explore

- [Landscape](https://qc-outreach.github.io/rewrite-zoo/index.html#map) compares theorems by width, dimension, semantics, available operations and auxiliary wires. A blank in the literature index carries no mathematical claim.
- [Compare presentations](https://qc-outreach.github.io/rewrite-zoo/index.html#compare) distinguishes independence from a minimum rule count and translates conventions at dimension three.
- [Proof lab](https://qc-outreach.github.io/rewrite-zoo/index.html#lab) replays an Euler derivation, searches for separating gate counts and demonstrates the qutrit phase correction. A failed search is inconclusive.
- [Papers](https://qc-outreach.github.io/rewrite-zoo/index.html#papers) records research scope, corrections and links to proof developments. The browser does not run Agda or Lean.
- [Open problems](https://qc-outreach.github.io/rewrite-zoo/index.html#open) and [contributions](https://qc-outreach.github.io/rewrite-zoo/index.html#contribute) connect research questions to sources and public GitHub issue drafts.

## Preview and check

Open index.html in a modern browser, or serve this directory with `python3 -m http.server 8000`. The site uses plain HTML, CSS, JavaScript and SVG, with no external runtime dependencies.

Run `python3 verify_rules.py` with Python 3.10 or later before submitting a change. The numerical test compares both circuits on every basis vector, retaining global phase. It samples odd prime dimensions 3, 5 and 7 for the parametric family. Completeness and minimality are separate mathematical claims documented in the linked references.

Run `node verify_theories.cjs` to check the theory records, references, equation counts, SVG layout data and selected values of the interactive examples. These structural checks do not prove the equations or the associated completeness results.

## Contributing

- For theory records, use continuous-data.js, control-data.js, poly-extra.js, cv-data.js or connections.js. Keep result identifiers stable and append new equations so existing numbered links retain their meaning. Each equation lists its label, left and right sides, conditions, reference and one-based PDF page. Include an explicit status for adjacent results and impossibility theorems. Only add an entry to independentSets in theories.js when a source establishes independence of the whole presentation.

- To suggest one paper or theorem, use the contribution page. Review the draft before posting on GitHub. Include width, phase convention, gates, ancilla policy, a source link and any proof or correction.
- Add bibliography records in references.js. The landscape in landscape.js includes selected theorems even when the rules have yet to be drawn. Cite a source that explicitly leaves a question open before assigning that status or adding an entry in research.js.
- For illustrated entries, edit catalogue.js and record proof links, scope, lower bounds and related papers in evidence.js. Use a separate record for each presentation of a family.
- Edit rules.js. Each row contains the original label, a short name, wire count, left circuit and right circuit. Separate operations with spaces and write them in temporal order. Wire 0 is the top wire in this encoding. For example, CX01 is controlled by the top wire and targets the next wire. An empty string denotes the identity.
- When adding notation, update both the SVG renderer and the numerical tests. Check the grid, comparison table, rule detail links and downloaded diagrams.
- GitHub Pages serves the root of main. All site assets use relative paths.

## Sources

The site redraws and labels equations from the following papers. Rule occurrences shared between presentations are counted separately.

- [Blake, FSCD 2026](https://arxiv.org/abs/2602.09874), Figures 2–7, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The qutrit Euler scalar follows the correction in EquaCert, Table 2. Powers and parallel gates are sometimes grouped differently.
- [Li et al., QPL 2025](https://arxiv.org/abs/2508.14670), Figure 1.
- [Bian, Li, Ross, van de Wetering and Zhao, 2026](https://arxiv.org/abs/2609.40106), Figure 1.
- [Bian, Li, van de Wetering and Feng, EquaCert, 2026](https://arxiv.org/abs/2612.27300), Figure 7 and Tables 1–2.
- [Makary, 2026](https://arxiv.org/abs/2612.04550), §6.1 and Figures 1 and 5. The comparison also uses [Makary's dyadic minima](https://arxiv.org/abs/2612.09396), Theorem 1.1.

For corrections, [open an issue](https://github.com/qc-outreach/rewrite-zoo/issues) with a rule link and a reference.
