# Quantum Circuit Rewrite Zoo

[Browse the catalogue](https://qc-outreach.github.io/rewrite-zoo/index.html)

Explore quantum circuit equations, compare the widths covered by completeness and minimality theorems, and follow references to papers and formal proofs. This independent catalogue takes inspiration from the [ZX Rewrite Zoo](https://zx-outreach.github.io/rewrite-zoo/index.html).

## Preview and check

Open index.html in a modern browser, or serve this directory with `python3 -m http.server 8000`. The site uses plain HTML, CSS, JavaScript and SVG, with no external runtime dependencies.

Run `python3 verify_rules.py` with Python 3.10 or later before submitting a change. The numerical test compares both circuits on every basis vector, retaining global phase. It samples odd prime dimensions 3, 5 and 7 for the parametric family. Completeness and minimality are separate mathematical claims documented in the linked references.

## Contributing

- Add or update a paper and its presentation in catalogue.js. Give exact scope, conventions, theorem or figure references and any corrections. Use a separate record for each presentation of a family.
- Edit rules.js. Each row contains the original label, a short name, wire count, left circuit and right circuit. Separate operations with spaces and write them in temporal order. Wire 0 is the top wire in this encoding. For example, CX01 is controlled by the top wire and targets the next wire. An empty string denotes the identity.
- When adding notation, update both the SVG renderer and the numerical tests. Check the grid, comparison table, rule detail links and downloaded diagrams.
- GitHub Pages serves the root of main. All site assets use relative paths.

## Sources

The site redraws and labels equations from the following papers. Rule occurrences shared between presentations are counted separately.

- [Blake, FSCD 2026](https://arxiv.org/abs/2602.09874), Figures 2–7, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The qutrit Euler scalar follows the correction in EquaCert, Table 2. Powers and parallel gates are sometimes grouped differently.
- [Li et al., QPL 2025](https://arxiv.org/abs/2508.14670), Figure 1.
- [Bian, Li, Ross, van de Wetering and Zhao, 2026](https://arxiv.org/abs/2609.40106), Figure 1.
- [Bian, Li, van de Wetering and Feng, EquaCert, 2026](https://arxiv.org/abs/2612.27300), Figure 7 and Tables 1–2.

For corrections, [open an issue](https://github.com/qc-outreach/rewrite-zoo/issues) with a rule link and a reference.
