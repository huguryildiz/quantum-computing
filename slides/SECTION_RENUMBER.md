# Notes sections renumbered to match the site

The lecture notes now use the section numbers and titles of `build/src/89_sections.js`. The slide decks follow the notes and can be updated from this table. Where two notes sections became one, the second keeps its text and its old title as an unnumbered subheading. Where one notes section became two, a new numbered heading was put in at the place shown. Every "section x.y" reference in `notes/src/*.js` and `notes/src/ca.js` now uses the new numbers.

The summary sections keep the title "Summary", because the notes carry no practice questions; the site calls them "Summary and practice".

## Ch. 1 and Ch. 2: numbers unchanged, three titles changed

| Old | New |
| --- | --- |
| 1.3 Outer products, projectors and the identity | 1.3 Outer products and projectors |
| 1.9 Function spaces and completeness | 1.9 Functions as vectors |
| 2.3 Observables, expectation values and variance | 2.3 Observables |

## Ch. 3

| Old | New |
| --- | --- |
| 3.1 The density operator | 3.1 (same) |
| 3.2 Purity and the Bloch ball | 3.2 Purity and the ball of states |
| 3.3 Quantum channels | 3.3 (same) |
| 3.4 Relaxation and dephasing times | 3.4 Relaxation and dephasing |
| 3.5 Composite systems and the partial trace | 3.5 (same) |
| 3.6 Separability, the Schmidt decomposition and entropy, up to the box "Two things to state before reshaping" | 3.6 Separability and the Schmidt decomposition |
| 3.6, from "The rank counts; the entropy weighs" (the entropy box, the entropy derivation, the two figures) | 3.7 Entropy (new heading) |
| 3.7 Bell correlations, CHSH and no signalling | 3.8 Bell correlations |
| 3.8 Summary | 3.9 Summary |

## Ch. 4

| Old | New |
| --- | --- |
| 4.1 The Bloch sphere | 4.1 The Bloch sphere |
| 4.2 Global phase, relative phase and the double cover | part of 4.1 (subheading "Global phase, relative phase and the double cover") |
| 4.3 Single-qubit gates as rotations | 4.2 Single-qubit gates as rotations |
| 4.4 Composing gates and the Euler decomposition | 4.3 Composing gates |
| 4.5 Reversible embeddings, ancillas and uncomputing | 4.4 Reversible embeddings |
| 4.6 Two-qubit gates and qubit ordering | 4.5 Two-qubit gates |
| 4.7 Entangling gates and universality, up to the box "A circuit diagram is not a proof of entanglement" (Example 4.11) | 4.6 Entanglement from a gate |
| 4.7, from "Two universality statements" (Derivation 4.7, Example 4.12) | 4.7 Universality (new heading) |
| 4.8 Summary | 4.8 Summary |

## Ch. 5

| Old | New |
| --- | --- |
| 5.1–5.3 | unchanged |
| 5.4 Ramsey interference | 5.4 Interference in a circuit |
| 5.5 Teleportation | 5.5 (same) |
| 5.6 Grover search | 5.6 Grover search |
| 5.7 The Grover speedup | part of 5.6 (subheading "The Grover speedup") |
| 5.8 Summary | 5.7 Summary |

## Ch. 6

| Old | New |
| --- | --- |
| 6.1–6.6 | unchanged |
| 6.7 Factoring | 6.7 Factoring and period finding |
| 6.8 The Shor speedup | part of 6.7 (subheading "The Shor speedup") |
| 6.9 Summary | 6.8 Summary |

## Cross-references that changed

| Place | Old | New |
| --- | --- | --- |
| `c4.js`, half-angle paragraph | section 4.2 | "the double cover later in this section" |
| `c4.js`, double-cover paragraph and Example 4.3 | section 4.3 | section 4.2 |
| `c5.js`, box "A query count is not a runtime" | section 5.7 | section 5.6 |
| `ca.js`, entropy | 3.6 | 3.7 |
| `ca.js`, Bell states, CHSH | 3.7 | 3.8 |
| `ca.js`, double cover | 4.2 | 4.1 |
| `ca.js`, rotations, Paulis, Hadamard, phase gates | 4.3 | 4.2 |
| `ca.js`, composing gates, Euler | 4.4 | 4.3 |
| `ca.js`, reversible embeddings | 4.5 | 4.4 |
| `ca.js`, two-qubit gates | 4.6 | 4.5 |
| `ca.js`, Bell pair and universal sets | 4.7 | 4.6 and 4.7 |
| `ca.js`, what a resource claim must name | 5.7 | 5.3, where the five are introduced |
| `ca.js`, where the work is (L³ against L²) | 6.7 | 6.6, where the cost figure sits |
