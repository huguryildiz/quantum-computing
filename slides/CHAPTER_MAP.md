# Chapter map

This file says which pages of the lecture notes each deck covers, how the deck is divided into sections, and which module of the interactive site teaches the same material. A chapter session reads its row here, and its chapter in `INVENTORY.md`, before it writes any slide.

The notes are `dist/Lecture_Notes.pdf`, built from `notes/src/c1.js` … `c6.js`. Page numbers below are PDF pages. Pages 1–8 are the cover, contents, preface and lists of figures and tables; pages 162 onward are Appendix A, the formula summary, which gets no deck. `INVENTORY.md` lists every item of every chapter (section, box, formula, worked example, derivation, figure, table) with its page and source line; a deck is complete when every row of its chapter has a slide.

The notes chapters and the site modules match one to one, so no deck is split. Module 0 has no chapter in the notes; its deck follows the site's M0 scenes.

## Decks

| Deck | Title | Source | Site module | NC anchors | Items | Slides (estimate) |
| --- | --- | --- | --- | --- | --- | --- |
| `ch0` | The Frame of the Course | M0 scenes; notes p. 5 | M0 | — | 11 scenes | 15–20 |
| `ch1` | The Mathematics of Quantum States | pp. 9–35 | M1 | NC 2.1, 2.2.7 | 73 | 90–105 |
| `ch2` | States, Measurement and Dynamics | pp. 36–58 | M2 | NC 2.2, 2.1.3, 2.1.9 | 64 | 80–100 |
| `ch3` | Mixed States and Entanglement | pp. 59–84 | M3 | NC 2.4, 2.5, 2.6, 8.2, 11.3 | 67 | 85–110 |
| `ch4` | The Bloch Sphere and Quantum Gates | pp. 85–110 | M4 | NC 1.2, 1.3, 3.2.5, 4.2, 4.5 | 71 | 85–105 |
| `ch5` | Circuits and Protocols | pp. 111–136 | M5 | NC 1.3.4, 1.3.5, 1.3.7, 4.4, 4.6, 6.1, … | 67 | 85–105 |
| `ch6` | Quantum Algorithms | pp. 137–163 | M6 | NC 1.4.2–1.4.4, 5.1–5.3, … | 66 | 80–100 |

The slide estimate counts one slide per inventory item, an extra slide for each five steps of a worked example, one opener per section, a cover and a contents slide. Every estimate is under 130. If a deck passes 130 while it is written, split it at a section boundary and tell the owner.

Titles follow `EE 5XX · Ch. N · <Title>`. There is no separate index deck: the Ch. 0 deck carries an index slide right after its cover, added once every chapter deck is published. The NC anchors for each section are in `build/src/89_sections.js`.

## Ch. 0 · The Frame of the Course

- **Source:** the eleven M0 scenes in `build/src/81_scenes_m0.js`, in the order of `build/src/89_sections.js`: `m0-open`, `m0-what`, `m0-regimes`, `m0-scale`, `m0-scale-ex`, `m0-phase`, `m0-phase-ex`, `m0-fringe`, `m0-fringe-ex`, `m0-map`, `m0-how`. The preface on notes p. 5 ("How to read these notes" and the box on the engineering regime) is the deck's text counterpart.
- **Sections:** what a quantum computer is for and the NISQ regime; the size of the state (with its worked example); phase to probability and interference fringes (with both worked examples); the six modules and how to use the course.
- **Same data elsewhere:** the two interferometer examples are Examples 5.5 and 5.6 in notes section 5.4. The Ch. 0 slides and those notes examples must agree number for number.
- **Coverage target:** every M0 scene has at least one slide. The 75 % content target counts against the scenes, not notes pages.
- **Prerequisites:** none.

## Ch. 1 · The Mathematics of Quantum States

- **Pages:** 9–35.
- **Sections:** 1.1 Vectors, dual vectors and the inner product (9); 1.2 Amplitude, phase and interference (13); 1.3 Outer products and projectors (16); 1.4 Building an orthonormal basis (19); 1.5 The tensor product (21); 1.6 Hermitian and unitary operators (23); 1.7 The spectral theorem and functions of an operator (28); 1.8 Dirac notation (31); 1.9 Functions as vectors (32); 1.10 Summary (34).
- **Stated without proof:** none found by search; check the spectral theorem (1.7) and completeness (1.9) against the notes' text before writing.
- **Prerequisites:** linear algebra over the reals, complex numbers.
- **Conventions first met here:** inner product linear in the second argument; qubit order $|q_{n-1}\ldots q_0\rangle$ (box at c1:395); global phase dropped.

## Ch. 2 · States, Measurement and Dynamics

- **Pages:** 36–58.
- **Sections:** 2.1 The Born rule (36); 2.2 Projective measurement (40); 2.3 Observables (43); 2.4 Compatibility and uncertainty (45); 2.5 The Pauli algebra (48); 2.6 Dynamics (51); 2.7 Finite shots (56); 2.8 Summary (58).
- **Stated without proof:** the postulates themselves (Born rule, projection, unitary evolution). The uncertainty relation is proved, from Cauchy–Schwarz (c2:255).
- **Prerequisites:** Ch. 1. Uses ħ = 1 throughout.
- **Check by hand:** the observable/eigenstate table (inventory 2.36) has no page found automatically; it is near p. 48.

## Ch. 3 · Mixed States and Entanglement

- **Pages:** 59–84.
- **Sections:** 3.1 The density operator (59); 3.2 Purity and the ball of states (64); 3.3 Quantum channels (66); 3.4 Relaxation and dephasing (70); 3.5 Composite systems and the partial trace (72); 3.6 Separability and the Schmidt decomposition (75); 3.7 Entropy (78); 3.8 Bell correlations (79); 3.9 Summary (83).
- **Stated without proof:** that every channel has a Kraus form, and that two Kraus sets can describe one channel (c3:236).
- **Prerequisites:** Ch. 1–2. Does not need the Bloch sphere of Ch. 4 (the notes say so).
- **Check by hand:** the box on $T_2$ and $T_2^*$ (inventory 3.35), near p. 71.
- **Heaviest chapter in steps:** its worked examples have the most rows (245 in all); expect many two-slide examples.

## Ch. 4 · The Bloch Sphere and Quantum Gates

- **Pages:** 85–110.
- **Sections:** 4.1 The Bloch sphere (85); 4.2 Single-qubit gates as rotations (93); 4.3 Composing gates (97); 4.4 Reversible embeddings (101); 4.5 Two-qubit gates (103); 4.6 Entanglement from a gate (106); 4.7 Universality (108); 4.8 Summary (110).
- **Stated without proof:** the Solovay–Kitaev length bound (c4:509).
- **Prerequisites:** Ch. 1–2 (the operator $\hat n\cdot\boldsymbol\sigma$ from 2.5).
- **Figures:** Bloch spheres and circuit diagrams; follow `DESIGN.md` for both.

## Ch. 5 · Circuits and Protocols

- **Pages:** 111–136.
- **Sections:** 5.1 The circuit model (111); 5.2 Running a circuit (114); 5.3 Compiling for a machine (117); 5.4 Interference in a circuit (121); 5.5 Teleportation (123); 5.6 Grover search (128); 5.7 Summary (135).
- **Stated without proof:** that Grover's query count is optimal (c5:526, c5:550).
- **Prerequisites:** Ch. 1–4.
- **Same data elsewhere:** Examples 5.5 and 5.6 carry the M0 interferometer examples; keep their numbers equal to the Ch. 0 deck.
- **Check by hand:** Derivation 5.3, the three-copy majority code (inventory 5.28), near p. 120.

## Ch. 6 · Quantum Algorithms

- **Pages:** 137–163.
- **Sections:** 6.1 The query model and complexity classes (137); 6.2 Phase kickback (139); 6.3 Deutsch and Deutsch–Jozsa (141); 6.4 The quantum Fourier transform (145); 6.5 Phase estimation (149); 6.6 Order finding (154); 6.7 Factoring and period finding (159); 6.8 Summary (162).
- **Stated without proof:** that continued fractions recover $r$ from a phase reading (c6:552). Check the complexity-class inclusions of 6.1 against the notes' text.
- **Prerequisites:** Ch. 1–5 (oracle and kickback from Ch. 4–5).
