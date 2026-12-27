# Quantum Circuit Rewrite Zoo

[Home](https://qc-outreach.github.io/rewrite-zoo/index.html) · [Search the Zoo](https://qc-outreach.github.io/rewrite-zoo/#explore/search) · [Full catalogue](https://qc-outreach.github.io/rewrite-zoo/index.html#sets)

Explore quantum circuit equations, compare the widths covered by completeness and minimality theorems, and follow references to papers and formal proofs. This independent catalogue takes inspiration from the [ZX Rewrite Zoo](https://zx-outreach.github.io/rewrite-zoo/index.html).

## Homepage and search

Choose **Search** in the header to search across circuit families, completeness results, rewrite rules, rule sets, normal forms, open problems, papers and site pages. Type a keyword or pick a suggestion with the arrow keys and Enter. Press Escape to dismiss suggestions. Select a category to see all its matches. The URL keeps your query, category and page.

Try [CNOT cancellation](https://qc-outreach.github.io/rewrite-zoo/#explore?q=CNOT+cancellation) to open the two rules directly, or [Clifford+T](https://qc-outreach.github.io/rewrite-zoo/#explore?q=Clifford%2BT) to compare categories. The **Rewrite rules** page keeps its own search and filters. **More** links to the circuit family graph and contribution form.

On the homepage, choose **Explore circuit families** to open the circuit family forest. Older bookmarks for the simple homepage open the same illustrated home. Existing result links still open directly.

The guide resolves the diagrams and their links from the catalogue at runtime. Run `node verify_guide.cjs` and `node verify_site_search.cjs` after adding presentations or changing the navigation. These checks cover search, exercise choices, the links for every diagram and the separate artwork preview.

## Normal forms

[Normal forms](https://qc-outreach.github.io/rewrite-zoo/#normal-forms) groups diagrams by circuit family. Select one or more purposes to see results matching any of them, then narrow the list by family or search term. For example, [compare completeness and sampling for qubit Cliffords](https://qc-outreach.github.io/rewrite-zoo/#normal-forms?family=qubit-clifford&purpose=completeness&purpose=sampling). Each matching form appears once. The selection includes canonical forms, qualified variants and structured decompositions with a specified circuit layout.

Each row shows the circuit structure, scope, purposes, guarantees and source. Select a diagram for a larger view, notation, the precise use in the cited result and a stable link. Read circuit time from left to right. Blocks can represent entire subcircuits. Wire counts illustrate a template unless the scope fixes a width. The Papers index links back to these entries. Dates for newly indexed preprints refer to first submission.

To add a result, edit `normal-data.js`. Keep the original category and ID stable for existing links. Record additional uses in `normal-forms.js` and give every entry in the legacy “others” category a specific purpose. Reuse an existing citation key when possible. Check matrix product order, phase convention, ancillary wires, cost model and the precise result in the primary source. The SVG renderer in `normal-art.js` supports controls, parallel gates, subregisters and repeated or optional words. Run `node verify_normal_forms.cjs` and `node verify_guide.cjs` after edits.

## Reading a result

Completeness opens on [Circuit presentations](https://qc-outreach.github.io/rewrite-zoo/#map), where you can compare completeness and minimality by circuit width. [Matrix presentations](https://qc-outreach.github.io/rewrite-zoo/#map/matrix) lists matrix groups, generators and relations by dimension.

[Browse by paper](https://qc-outreach.github.io/rewrite-zoo/#map/papers) covers both kinds of presentation, including related work and limits of completeness. Search by author, title, gate or theorem. Select a paper to read its results and illustrated rules together. The links above the results jump to individual theorems on the same page.

The paper pages use the same claims, diagrams, corrections and source links as individual presentations. Each result in a paper has a link of the form `#papers/<key>/<result>`. Run `node verify_paper_pages.cjs` to check the index, matrix, citations and illustrated tables in both site layouts.

Each result opens with a linked citation, the claim and the assumptions that determine its scope. One table shows every listed diagram and its conditions. Select a rule name to link to that equation or use SVG to download the diagram. A bookmark takes readers directly to the rule. Further notation and proof references follow the table.

Keep the short statements in `result-notes.js` in sync with the source records. Preserve the width, phase convention, auxiliary wires and any limits on independence when editing a result. Run `node verify_results.cjs` to check the summaries and equation links, together with the catalogue checks below.

## Rule set catalogue

Rewrite rules opens on [Circuit rules](https://qc-outreach.github.io/rewrite-zoo/#rules/all). Browse by circuit family or by rule set, then return to the same search, filters and scroll position. [Matrix rules](https://qc-outreach.github.io/rewrite-zoo/#rules/matrix) lists rule sets by matrix family. Open any row to see the numbered relations, conditions and sources. You can compare several sets and share a link with them open. Filter by matrix dimension, group, generator or author. The single-photon rules retain their diagrams and rewrite directions.

Both matrix views share **How to read matrix notation**. Hover over, focus or tap a dotted generator to see its meaning in that presentation. The definitions in `matrix-notation.js` distinguish symbols such as D and K that vary by source. The site serves Libertinus Math and a small set of extra index glyphs locally. Their SIL Open Font License notices are in `fonts/`.

The [paper-by-paper audit](RULES-AUDIT.md) records the source locations, coverage and exceptions for the 26 December 2026 review. A search such as [Blake 2026b](https://qc-outreach.github.io/rewrite-zoo/#rules/all?q=Blake+2026b) selects a single publication. For a repeated author and year, the letters follow title order. **Selected rewrites** identify examples from normalisation and optimisation. They carry no extra completeness claim.

[Rule sets](https://qc-outreach.github.io/rewrite-zoo/index.html#sets) groups the discrete presentations, selected circuit theories and references to other presentations. Browse the [full illustrations](https://qc-outreach.github.io/rewrite-zoo/index.html#sets?coverage=Fully+illustrated) or [index entries](https://qc-outreach.github.io/rewrite-zoo/index.html#sets?coverage=Indexed). The labels describe diagram coverage. A fully illustrated list can show a particular instance of a parameterised law. Completeness and independence depend on the precise source theorem. Repeated laws, inherited axioms and selected derived equations each count once per appearance.

The [diagrams](https://qc-outreach.github.io/rewrite-zoo/index.html#rules) link to their presentation, source and SVG downloads. The gallery includes labelled examples, applications and witnesses from the theory pages. [Matrix presentations](https://qc-outreach.github.io/rewrite-zoo/#map/matrix) list relations on matrix coordinates. [Other references](https://qc-outreach.github.io/rewrite-zoo/index.html#papers?evidence=Other+references) lists the bibliography entries that supply no separate catalogue record.

- `presentations.js` combines existing sources without changing the original identifiers. Check each whole list against the source before marking it fully illustrated. The theory index keeps its original equation numbers.
- `more-sets.js`, `affine-art.js` and `boolean-art.js` use the circuit word format below, followed by an optional caption and PDF page. The `art-*.js` files attach diagrams to a specific theory and one-based equation number. The same formula can have different conventions in two sources.
- In the renderer, `&U@01` spans two wires, `>0@0` prepares a state, `<0@0` applies an effect, `<Tr@0` discards a wire, `_@0` hides a padding wire and `~@1` closes the bottom path. `|` separates columns. The D and M boxes on coloured PBS diagrams split and merge the two polarisations.
- `rules-foundations.js`, `rules-dyadic.js`, `rules-algebra.js`, `rules-optimisation.js`, `rules-zw.js` and `rules-supplement.js` supply the additional presentations and selections. Keep the scope of each equation visible on its source page. For an inherited law, retain the original page and author.
- `rule-extensions.js` appends source rows without moving existing theory bookmarks. Each entry in `complete-*.js` records its source and expected size. Shared rules retain their own source, including in SVG downloads. The Toffoli–Hadamard entry follows the corrected presentation and keeps the original equation numbers.
- `rule-graphs.js` draws ZX networks and term trees. In circuit words `>+δ@01` splits wire 0 into two outputs and `<−μ@01` merges two inputs into wire 0. The first index is the continuing wire.
- Run `node verify_presentations.cjs --finite`, `node check_boolean.cjs` and `node check_affine.cjs` alongside the checks below. These check routing and rendering, discrete qubit instances, Boolean partial maps and prime-field samples. Symbolic and optical illustrations require manual comparison with the cited source. The tests do not establish completeness.

## Circuit families

The [family forest](https://qc-outreach.github.io/rewrite-zoo/#families/forest) groups circuits by what a wire represents. Start with [classical bits](https://qc-outreach.github.io/rewrite-zoo/#families/forest/classical), [qubits](https://qc-outreach.github.io/rewrite-zoo/#families/tree), [qudits](https://qc-outreach.github.io/rewrite-zoo/#families/forest/qudits) or [optical and continuous-variable modes](https://qc-outreach.github.io/rewrite-zoo/#families/forest/optics). Select a connection to see its scope and an example. Qubit circuits have two views, discrete gate sets and [arbitrary angles and channels](https://qc-outreach.github.io/rewrite-zoo/#families/forest/angles). Each map includes a fold-out directory. The directories give each family a home, while the diagrams can share nodes. Run `node verify_forest.cjs` to check the artwork sizes, diagrams, citations, links and return paths.

[Read the Clifford+T tree](https://qc-outreach.github.io/rewrite-zoo/#families/tree) from the bottom up. Each branch adds gates to generate the family above at the same positive qubit width, including global phase and without ancillas. The tree shows 15 families together. Hover over a family or focus it to see its neighbours, or choose **Show all generators**. Select a branch for the gate identities or a family for results and additional routes. **Completeness** shows the widths covered by the cited proofs. Three gold branches illustrate how a proof uses an earlier result. Inclusion alone does not transfer completeness.

Choose **Explore all families** to open the full graph. The searchable directory below the figure lists every family. The data and both screen layouts live in gate-tree.js. Run `node verify_families.cjs` to check the diagrams, directory and return links. The separate artwork preview keeps its illustrated tree.

The [full graph](https://qc-outreach.github.io/rewrite-zoo/index.html#families/all) shows each family once. Hover over a line or tap it to see how two families are related. Select a node to compare the sources, gates and completeness statements for that family. A number on a node counts table entries. These can include an alternative gate signature, a special case or a second treatment of the same proof. Bounds, normal forms and partial results are identified separately. Use the graph or its list view to explore connections between families.

For example, the [Qubit Clifford page](https://qc-outreach.github.io/rewrite-zoo/index.html#families/results/qubit) distinguishes structural swaps and ordered wires. The [Qutrit Clifford page](https://qc-outreach.github.io/rewrite-zoo/index.html#families/results/qutrit) includes the specialisation to p = 3.

The [Clifford+T diagram](https://qc-outreach.github.io/rewrite-zoo/index.html#families/fragments) uses the 13 gate sets and 18 inclusions of [Bian, Li et al., Figure 2](https://arxiv.org/pdf/2612.27300#page=4). Circuit completeness follows [Figure 6](https://arxiv.org/pdf/2612.27300#page=12). The matrix groups allow up to one clean ancilla. The arrows compare exact expressibility without ancillas at the same width.

Choose **Across families** for translations between models. In every view, the node opens the family’s results, and **List** gives the connections in text. The search covers all views. **Locate** highlights a family and its neighbours.

Write gate-set names such as Clifford+T without spaces around the plus sign. Keep spaces in arithmetic expressions.

The source records live in fragment-data.js and family-data.js. Register the family in family-results.js and place it in the grid in family-map.js once. Add alternative presentations to the existing family and give each result its own scope. An arrow in the qubit figure carries no implication that a complete presentation transfers between the gate sets. In the other views, use `a>b` for expressibility, `a:b` for a translation, `a↠b` for a quotient and `a~b` for a comparison. Give a reason and check the endpoints with `node verify_families.cjs` after any change.

## Theories

- [Continuous angles](https://qc-outreach.github.io/rewrite-zoo/index.html#theories/angles) covers exact and projective unitaries, ancillas, isometries, channels, measurement, axiom width and symbolic parameters.
- [Controlled circuits](https://qc-outreach.github.io/rewrite-zoo/index.html#theories/control) distinguishes fixed controlled gates, structural control, value controls, generalised control, coherent branching and routing.
- [Continuous variables](https://qc-outreach.github.io/rewrite-zoo/index.html#theories/cv) covers Gaussian theories, single-photon optics, finite-support sources, bosonic amplitudes and infinite-dimensional lifting.

Each topic has a live phase example. The example uses its stated convention.

A result describes one theorem or a group of closely related theorems with a shared scope. Completeness and minimality refer to the presentations in the cited sources. Some pages give a full list of equations, others give selected examples or specialisations. Entries repeated under different presentations count separately. A diagram can specialise the number of wires. See the accompanying caption and the original source for quantifiers and side conditions.

## Explore

- [Completeness](https://qc-outreach.github.io/rewrite-zoo/index.html#map) compares theorems by width, dimension, semantics, available operations and auxiliary wires. A blank in the literature index carries no mathematical claim.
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
- For illustrated entries, edit catalogue.js and record proof links, scope and lower bounds in evidence.js. Cite a supporting result next to the claim that relies on it. Use a separate record for each presentation of a family.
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

## Formal verification

Select a verification icon on a [completeness result](https://qc-outreach.github.io/rewrite-zoo/#map/papers) to see the exact claim, the proof at its checked revision and any recorded Actions run.

- **Unverified** means the Zoo has no matching machine-checked proof on record. A mathematical proof may exist.
- **Machine verified** means a proof assistant checked the stated claim. The Zoo has no record of final human review and publication for this version.
- **Human reviewed** means the machine-checked formalisation has a documented human review and has been published. The details identify the review and the specific claim it covers.

The [original public release](https://github.com/qc-outreach/EquaCert/commit/3e47983c4cf53e3f85b8d48f6071206b7d050ea1) was published directly on main. For the [v1.0.0 archive](https://doi.org/10.5281/zenodo.24562505), the authors [checked the Agda statements and definitions against the source papers](https://arxiv.org/pdf/2612.27300v1#page=10). They also [worked through the reversible-circuit proof](https://arxiv.org/pdf/2612.27300v1#page=18). The release review covers the listed results at that revision. It does not imply a line-by-line human audit of generated proofs or a separate review of every Lean translation.

[Sync EquaCert verification](https://github.com/qc-outreach/rewrite-zoo/actions/workflows/sync-equacert.yml) checks the public EquaCert expansion branches every 15 minutes. A successful typed proof run must validate its proof index and pass the Agda safe-mode check. Delorme 3.33 also needs the Lean theorem audit. The workflow reads `docs/zoo-proofs.json` at that exact commit and matches the Zoo family, result and claim. It runs the site checks before pushing only `verification-sync.js` and requesting a Pages build. A concurrent change to main makes the push fail safely. The next check starts from the new main.

To include a new result, the proof branch should index the declaration under its existing Zoo family and result IDs. Use `completeness` or `circuit-presentation` for completeness and `minimality` for independence. The theorem's scope appears in the details. New entries do not fill individual wire-width cells until their limits are curated. Additional typed examples with a null result ID appear only inside the matching family's verification details when the same run checks the main claim. They never earn a completeness badge. Missing checks, changed scopes and ambiguous matches leave earlier proofs in place.

Run `node scripts/sync-equacert.cjs` to preview changes with Node 20 or later. Add `--write` to regenerate the file. Manual workflow dispatch rescans the available run history. The tests are `node --test scripts/sync-equacert.test.cjs` and `node verify_verification.cjs`.

Human reviews and the fallback records live in `verification-data.js`. Match the presentation, statement, width and hypotheses to the pinned proof. For a pull request, check the human approval and merged diff on GitHub, then add the exact revision, approving review URL and merge commit URL under the specific result and claim. Automation leaves those pins and the reviewed release alone.

Where a proof is available, follow the links under **Sources and proof details** for the relevant result. For example, the [reversible circuit presentation](https://qc-outreach.github.io/rewrite-zoo/index.html#set/rev) links to the [formal record for R2](https://qc-outreach.github.io/rewrite-zoo/index.html#equacert/verify/rev/R2) and the [EquaCert v1.0.0 proof archive](https://doi.org/10.5281/zenodo.24562505). A rule declaration specifies an equation. The completeness theorem states which circuits the proof covers.

- Run `node verify_equacert.cjs` with Node 18 or later to exercise these views. Pass a ZIP filename as the optional first argument to save a fresh test project. The [reproduction guide](https://qc-outreach.github.io/rewrite-zoo/index.html#equacert/run) separates the exercises, the published checks and the working GitHub release.
- Keep the MIT notice on the Agda excerpts in `ec-source.js`. When updating versions, compare the declarations, theorem statements, paths and source line numbers against the pinned archive and commit before changing links.
