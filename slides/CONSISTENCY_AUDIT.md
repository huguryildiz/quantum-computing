# Consistency audit: notes, site, slides and the base course

Read-only audit of 2026-12-19. Nothing in the repository was edited. Line numbers are those of the working tree at read time; another session was editing `notes/src` and `build/src` at the same time, so re-grep before fixing.

## Scope and method

- **Base course.** `NOTICE`, `README` and `CONTENT.META.adapted` (`build/src/80_content_core.js:29`) name one base: Aleksandr Krasnok, *Quantum Computing Lectures* (CC BY 4.0), the clone in `source/`. Its lectures L00–L13 were compared (as data only) with the course.
- **Compared.** Notes `c1.js`…`c6.js`, `ca.js`; site scenes, labs, drills and `89_sections.js`; slide sources `slides/src/chN/part*.body.html` and `cN.figs.js`.
- **Procedure.** Three Sonnet agents (Ch. 0–2, Ch. 3–4, Ch. 5–6 with Appendix A) read the files and wrote findings. The session lead then re-read the cited lines of every finding that is listed below as new. Findings that could not be confirmed were dropped (see "Dropped"). The agents' raw tables are in the shared notes folder.
- **Severity.** result = wrong number or formula; statement = claim or definition that differs or is wrong; notation = symbol, order, drawing or word slip; coverage = topic present on one side only; structure = order or numbering.
- **KNOWN** = already listed in `slides/NOTE_ERRORS.md` or a chapter `NOTE_ERRORS.md`. "KNOWN, extra place" = the error is listed, but it still sits in a place the list does not name.

## Headline

1. **Numbers agree.** No worked example, drill number or figure value differs between notes, site and slides (every example of Ch. 0–6 was compared number for number; Ch. 6 and Ch. 3 were recomputed in part). The one formula-level error is in Appendix A (A-1).
2. **Section numbering differs between notes and site in Ch. 3, 4, 5 and 6.** The notes (and the slides, which follow the notes) have more sections than `89_sections.js`. Every "section 4.3" or "section 5.7" cross-reference in the notes points elsewhere on the site.
3. **Terminology slip left in the student-facing drills, code page and labs of Ch. 3** (Schmidt coefficients), although notes, scenes and slides were corrected.
4. **Known errors still live on the site.** Several errors that `NOTE_ERRORS.md` marks as fixed or as "not on the site" are still on the site or in `ca.js`.
5. **Base coverage is as designed.** Ch. 0–6 cover base L00–L10. L11–L13 (hardware, photonics, roadmaps, AI) and the L01 Python primer have no counterpart.

## Counts (new findings, KNOWN rows not counted)

| Chapter | result | statement | notation | coverage | structure | total new | KNOWN rows |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Ch. 0 | 0 | 1 | 2 | 1 | 0 | 4 | 2 |
| Ch. 1 | 0 | 1 | 1 | 1 | 0 | 3 | 1 (8 places) |
| Ch. 2 | 0 | 0 | 4 | 2 | 1 | 7 | 1 |
| Ch. 3 | 0 | 2 | 0 | 1 | 1 | 4 | 1 |
| Ch. 4 | 0 | 2 | 1 | 3 | 1 | 7 | 0 (B4-1 corrects the list) |
| Ch. 5 | 0 | 2 | 4 | 2 | 2 | 10 | 1 |
| Ch. 6 | 0 | 4 | 1 | 0 | 1 | 6 (+2 coverage/notation notes) | 2 |
| Appendix A | 1 | 0 | 1 | 1 | 1 | 4 | 0 |
| **Total** | **1** | **12** | **14** | **9** | **7** | **~45** | |

## Five findings that matter most

1. **A-1 (result)**: `ca.js:119` gives the driven-qubit ceiling as $(\Omega_x/\Omega)^2$; the chapter has $(\Omega_x^2+\Omega_y^2)/\Omega^2$ (`c2.js:377, 384`). The printed formula reference is wrong whenever $\Omega_y\ne0$.
2. **B3-1 (statement)**: In Ch. 3 the drills (`94_drill_m3.js` 49, 223/228, 266/269, 279/288), the code page (`79_code_m3.js` 588–610) and labs (`73_labs_m3.js` 591, 615) still call $\lambda_k$ the "Schmidt coefficients". Notes, scenes and slides call $\sqrt{\lambda_k}$ by that name. Drill D3-15 marks as an error exactly what Example 3.4 calls correct.
3. **Numbering (B3-2, B4-2, 5-6, 6-6)**: Notes and site number sections differently in Ch. 3–6, and `ca.js` and in-text "section x.y" references follow the notes.
4. **5-1 (statement)**: `ca.js:255` says Bob applies $Z^{m_0}$ and then $X^{m_1}$; chapter, site, drill and slides all say $X$ first, then $Z$.
5. **6-4 and 6-5 (statement/notation)**: the repaired sentence at `c6.js:479` now reads "When $r$ is one, as for … $r=4$" (a phrase was lost: it should say "a power of two"); and `NOTE_ERRORS.md` says slide 61 draws $|u\rangle$ on the top wire while `c6.figs.js:103` and the site figure still draw it at the bottom.

---

## Ch. 0 · The Frame of the Course (site M0; no notes chapter)

| ID | Where | What disagrees | Sev. | Suggested fix | Known? |
| --- | --- | --- | --- | --- | --- |
| 0-1 | Site `81_scenes_m0.js:342` ("This is the memory of a laptop"), `:107` ("16 GB — a laptop"); slides ch0 part2; vs notes `c1.js:412`, site `82_scenes_m1.js:1393` (Ex. 1.7: "A laptop with 16 GB … cannot hold this one state") | Same quantity (30 qubits, $16\cdot2^{30}$ bytes). Ch. 0 says it is the memory of a laptop; Ch. 1 says a 16 GB laptop cannot hold it. Units also differ (GiB vs GB). | statement | One unit and one verdict, e.g. "16 GiB, more than a typical laptop leaves free". | no |
| 0-2 | Site `81_scenes_m0.js:213` ("Seven modules") vs `:470, 475` ("The Six Modules"); slides ch0 "six modules" | Seven modules counting M0, six without it. | notation | Say "six modules after this one" everywhere. | no |
| 0-3 | Site m0-phase, m0-phase-ex ($R_z(\varphi)|+\rangle=(|0\rangle+e^{i\varphi}|1\rangle)/\sqrt2$) vs `c4.js` §4.2, `ca.js` A.1 ($R_z=\mathrm{diag}(e^{-i\theta/2},e^{i\theta/2})$) | M0 does not say the factor $e^{-i\varphi/2}$ was dropped. | notation | Add "up to a global phase" in m0-phase. | no |
| 0-4 | Site `81_scenes_m0.js:523–525` (conventions card lists qubit order, phase, ħ = 1) vs notes preface (four conventions, with the inner product) | The card omits the inner-product convention. | coverage | Add it, or say "four conventions". | no |
| 0-5 | m0-fringe shot count (2500), m0-scale-ex, m0-phase, m0-map card 3, m0-fringe-ex | Corrections applied on all three sides. | – | none | KNOWN (resolved) |

Coverage, base L00/L01 → course. Dropped: Python and Jupyter (L01), the "five ideas" table, the maze analogy, physical vs logical qubits, the computing/sensing/networking table, readiness checks. Added here: the five-part shape of a claim, the shot cost of a fringe, the two worked interferometer examples.
Consistent: M0 examples = notes Examples 5.5/5.6 number for number; `c0.figs.js` data = scenes; scene order = slide order.

## Ch. 1 · The Mathematics of Quantum States

| ID | Where | What disagrees | Sev. | Suggested fix | Known? |
| --- | --- | --- | --- | --- | --- |
| 1-1 | Section titles: notes `c1.js` and slides vs `89_sections.js` | 1.3 "Outer products, projectors and the identity" vs "Outer products and projectors"; 1.9 "Function spaces and completeness" vs "Functions as vectors"; 1.10 "Summary" vs "Summary and practice". | notation | One title set. | no |
| 1-2 | Site `92_drill_m1.js:329` ("three chapters early") | Schmidt rank is Ch. 3, two chapters after Ch. 1. | statement | "two chapters early". | no |
| 1-3 | Site m1-fofa (A = [[2,1],[1,2]]) vs notes/slides/drill (X, entries [[1,e],[e,1]]) | Different example, no contradiction; the notes' remark on the diagonal case has no site counterpart. | coverage | Use one matrix or add the remark. | no |
| 1-4 | Old wording of corrected notes errors still on the site: `82_scenes_m1.js:695` ("gives a state"), `:793` (overlap one half), `:822` (cross terms), `:904` (np.angle), `:974–989` (relative phase wording), `:1750–1752`, `:1951`, `:2116`; `92_drill_m1.js` D1-02 (~106), D1-15 (`:298`, "agree exactly only when the matrix is diagonal") | The notes carry the corrected form; the site and two drills still carry the original statement. | statement | Apply the notes' wording to these lines. | KNOWN, extra places |

Coverage, base L02–L04 → course. Dropped: linear systems, rank, inverse, condition number, SVD (only the Gram–Schmidt conditioning stays), "Rays", eigenmode decompositions. Added: determinant-is-not-enough shear box, explicit Cauchy–Schwarz derivation, Examples 1.1–1.10, 12 drills.
Consistent: Examples 1.1–1.10 and Derivation 1.9 agree number for number; section order equal on all three sides; `ca.js` A.1 boxes equal chapter text; locked conventions hold.

## Ch. 2 · States, Measurement and Dynamics

| ID | Where | What disagrees | Sev. | Suggested fix | Known? |
| --- | --- | --- | --- | --- | --- |
| 2-1 | Notes `c2.js` (well box at 342, Derivation 2.6 at 345, then Example 2.10 at 365) and slides ch2 vs `89_sections.js:101` (position, schrod, stationary, well, gate) | Inside 2.6 the infinite well precedes the Schrödinger equation in notes and slides, follows the stationary states on the site. | structure | Reorder one side. | no |
| 2-2 | Site `83_scenes_m2.js` m2-bases (prose only) vs `c2.js:139` (passive/active box with $|\psi'\rangle=V^\dagger|\psi\rangle$, $A'=V^\dagger AV$), slides ch2 part1 s11, `ca.js` A.2 | The passive-versus-active formula box is absent on the site. | coverage | Add the box to m2-bases. | no |
| 2-3 | Example 2.4 (three measurements in a row): notes §2.2, slides §2.2 vs site m2-comm/m2-comm-b (§2.4) | Same data, different section; no worked-example scene on the site. | coverage | Move or add a pointer. | no |
| 2-4 | `c2.js` ~311 and slides ch2 part4 s7 ("double cover of chapter 1") | Chapter 1 does not use the term; the double cover is §4.2. | notation | "chapter 4". | no |
| 2-5 | Titles: 2.3 "Observables, expectation values and variance" (notes, slides) vs "Observables" (site) | Title differs. | notation | One title. | no |
| 2-6 | Notes §2.6 keep ħ explicit for position, momentum and the well; `ca.js:29` announces ħ = 1 for the whole appendix, then prints ħ in A.2 (`ca.js:110–113`) | ħ = 1 is stated as global but not held in these entries. | notation | State once that ħ is kept only for the free particle and the well. | no |
| 2-7 | Site `82_scenes_m1.js` m1-halfangle caption (~1634) and `93_drill_m2.js` (~299) "Chapter 5 uses it" vs `c4.js` Example 4.3 | The relative −1 is developed in Ch. 4, used in Ch. 5. | notation | "Chapters 4 and 5". | no |
| 2-8 | Site m2-synth (~1864) "a system that is one half of a larger one has no vector of its own" | Corrected in the notes, still on the site. | statement | Match the notes. | KNOWN, extra place |

Coverage, base L04/L05 → course. Dropped: time-ordered exponential, density-operator equation, Robertson–Schrödinger covariance, spin ħ/2 note. Added: infinite well, best-guess discrimination ½(1+sin θ), shot-count planning, Robertson example with a complex phase (converted, not copied).
Consistent: Examples 2.1–2.12 and drill D2-18 number for number; `ca.js` A.2 boxes equal chapter text (except A-1 below).

## Ch. 3 · Mixed States and Entanglement

| ID | Where | What disagrees | Sev. | Suggested fix | Known? |
| --- | --- | --- | --- | --- | --- |
| 3-1 | Notes `c3.js:350–377` and scenes `84_scenes_m3.js:1484, 1494, 1586` ("Schmidt coefficients" = $\sqrt{\lambda_k}$) vs `94_drill_m3.js:49, 223/228, 266/269, 279/288`, `79_code_m3.js:588, 596, 610`, `73_labs_m3.js:591, 615, 619, 706` | Drills, code output and labs call $\lambda_k$ the "Schmidt coefficients". D3-15 flags as an error what Example 3.4 states as right. A student running the code page sees 0.8727 for the "larger Schmidt coefficient", Example 3.4 says 0.934. | statement | Say "squared Schmidt coefficients $\lambda_k$" in drills, code page and labs; reprint the code page `out` line; rerun the code check and the drill gate. | KNOWN for scenes only; these files are not listed |
| 3-2 | Notes `c3.js` (`t:'h2'` headings), slides contents, `ca.js` A.3: 3.6 Separability, Schmidt **and entropy**; 3.7 Bell; 3.8 Summary. Site `89_sections.js:125–131`: 3.6 Separability and Schmidt; 3.7 Entropy; 3.8 Bell; 3.9 Summary. Also 3.2 "Purity and the Bloch ball" vs "…ball of states"; 3.4 "Relaxation and dephasing times" vs "Relaxation and dephasing"; notes have no 3.0 | "Section 3.7" is Bell in notes/slides/appendix, Entropy on the site. | structure | Merge site 3.6+3.7 and renumber, or split in the notes; unify titles. | no |
| 3-3 | Notes `c3.js:396` ("It uses only that the four numbers exist together") vs site `84_scenes_m3.js:1756` ("…and that one party's answer does not depend on the other party's setting") | Notes name one assumption of the CHSH bound, site names two, Derivation Step 3 a third. | statement | State locality and setting independence in the notes sentence. | no |
| 3-4 | Base L06 → course | Dropped: Lindblad (GKSL) master equation, "completely positive" (only a scene keyword at `84_scenes_m3.js:961`), the d ≥ 3 purity remark, the Bell/EPR citation. | coverage | Decide if intended; a one-line pointer in the Kraus box would do. | no |
| 3-5 | `c3.js:374` (entropy example names its source) vs site m3-entropy-b | Same numbers, cross-reference differs. | notation | none | KNOWN (p. 77) |

Consistent: Derivations 3.1–3.7 and Examples 3.1–3.6 number for number across notes, site, slides; drills D3-11, 13, 14, 15 recomputed (det 1/9, 0.8727/0.1273, S = 0.550, 0.811); slide credit anchors = `CONTENT.BOOK`; qubit convention (|q1 q0⟩) consistent; `ca.js` A.3 = chapter boxes.

## Ch. 4 · The Bloch Sphere and Quantum Gates

| ID | Where | What disagrees | Sev. | Suggested fix | Known? |
| --- | --- | --- | --- | --- | --- |
| 4-1 | Notes corrected at `c4.js:230, 238, 347, 464`; site still has the original wording at `85_scenes_m4.js:824` ("spherical coordinates"), `:865` ("looks opposite … is opposite"), `:1141` ("own inverse, so it only swaps"), `:1631` ("entries 1 and 3 in the matrix") | `slides/NOTE_ERRORS.md` and `slides/src/ch4/NOTE_ERRORS.md` say these four are "Not on the site"; all four are on the site. | statement (865, 1141), notation (824, 1631) | Fix the four site lines; correct the "Not on the site" status in both NOTE_ERRORS files. | errors KNOWN; status claim is wrong |
| 4-2 | Notes/slides/`ca.js`: 4.2 Global phase, relative phase and the double cover; 4.3 Single-qubit gates as rotations; 4.4 Composing gates and the Euler decomposition; 4.5 Reversible embeddings, ancillas and uncomputing; 4.6 Two-qubit gates and qubit ordering; 4.7 Entangling gates and universality. Site `89_sections.js:142–154`: 4.2 Single-qubit gates; 4.3 Composing gates; 4.4 Reversible embeddings; 4.5 Two-qubit gates; 4.6 Entanglement from a gate; 4.7 Universality | Only 4.1 and 4.8 coincide. Notes cross-references (`c4.js:232, 285, 356`, slide 23, `ca.js`) do not match site numbers. The double cover lives inside site 4.1. | structure | Split site 4.1, merge site 4.6 into 4.7, or renumber the notes. | no |
| 4-3 | Notes summary `c4.js:526` vs site `85_scenes_m4.js:1947–1979` | Site summary lacks the 2π = −I item and the reversible-embedding/ancilla item. | coverage | One line each. | no |
| 4-4 | `c4.js:232` (half-angle paragraph) vs site ~815 | The notes sentence has two identical clauses ("return … after θ has gone round once" twice), and θ is the polar angle, which does not go round. The site gives a different reason (|ψ⟩ and −|ψ⟩ are the same state). | statement | Rewrite around the rotation angle (§4.2) or reuse the site's sentence. | no |
| 4-5 | `ca.js:178` ("At a pole the azimuth means nothing, because sin 0 = 0 …") vs `c4.js:225` (corrected: both poles) | The appendix copy keeps the north-pole-only wording. | notation | Copy the corrected sentence. | KNOWN for `c4.js`; `ca.js` not listed |
| 4-6 | Examples 4.1, 4.7, 4.12 have no stand-alone scene; the "common error" notes of 4.7 and 4.12 are not on the site | Numbers agree. | coverage | Optional. | no |
| 4-7 | Base L07 → course | Not in Ch. 4: Bell-state analyzer by circuit inversion (check M5), classical gate table, circuit-model/measurement remarks, Quirk and plotting caveats. Base CNOT has the left qubit as control; here the control is stated explicitly and CZ is converted correctly. | coverage | Check M5 holds the analyzer. | no |

Consistent: Examples 4.1–4.12, Euler derivation (four entries recomputed), drills D4 (all stems recomputed), Solovay–Kitaev ×4, CNOT/CZ/SWAP matrices in |q1 q0⟩.

## Ch. 5 · Circuits and Protocols

| ID | Where | What disagrees | Sev. | Suggested fix | Known? |
| --- | --- | --- | --- | --- | --- |
| 5-1 | `ca.js:255` ("Bob applies $Z^{m_0}$ and then $X^{m_1}$") vs `c5.js:416, 435`, `86_scenes_m5.js:1596, 1614, 1617`, D5-10, slides ch5 part3 s10 (X first, then Z) | Order of Bob's corrections is reversed in the appendix. Bob holds $X^{m_1}Z^{m_0}|\psi\rangle$. Order matters once the qubit is later controlled (the site's own note at 1617). | statement | "applies $X^{m_1}$ and then $Z^{m_0}$". | no |
| 5-2 | `ca.js:254`, `86_scenes_m5.js:2098`, `96_drill_m5.js:233` write $\sum|m_1m_0\rangle X^{m_1}Z^{m_0}|\psi\rangle$ (Bob's qubit last) vs `c5.js:413, 562` and slides (Bob's qubit left, as in the locked order) | Unconverted tensor order in three places. | notation | Convert. | partly KNOWN (notes fixed, these three not listed) |
| 5-3 | `86_scenes_m5.js:896` ("named three ways") vs `c5.js:239`, `ca.js:233`, slide ("named four ways") | The figure shows four names. | notation | "four ways". | no |
| 5-4 | `c5.js` ~190–204 and `c5.figs.js` FIG.claim (only "baseline" in error tone; "The last one is where most claims fail") vs `86_scenes_m5.js:350–361` (two components in error tone; "the two that get left out") | One figure, two markings and two captions. | notation | Pick one. | no |
| 5-5 | `c5.js:63–95` and `c5.figs.js` (tree GHZ circuit starts H on q0) vs `86_scenes_m5.js:191–215` and lab J1 (starts on q1) | Different circuits for the same state; depth 3 and gate count 4 agree. | notation | Optional redraw. | no |
| 5-6 | Notes `c5.js:226–553` and slides: 5.4 Ramsey interference, 5.7 The Grover speedup, 5.8 Summary. Site `89_sections.js:171–185`: 5.4 Interference in a circuit, speedup inside 5.6, 5.7 Summary and practice | "Section 5.7" in `c5.js:338` and `ca.js:278` is the speedup in the notes, the summary on the site. | structure | Add a 5.7 to the site or drop numeric cross-references. | no |
| 5-7 | Notes/slides: correction table before Example 5.7. Site: example before "Correction Table" scene | The example already applies the rule before the site states it. | structure | Reorder ids. | no |
| 5-8 | `96_drill_m5.js:257–260` ("pairs of singlet fraction f") vs `c5.js:452–453` (f is the probability of the intended Bell state; the protocol uses $\Phi^+$) | The drill repeats the singlet slip. | statement | "fully entangled fraction". | KNOWN for notes and keyword; drill not listed |
| 5-9 | `c5.js:448` ("does not create the pair … A repeater needs …"), slides P3 s20 vs m5-tele | The "what teleportation does not do" sentences are in notes and slides only. | coverage | Optional. | no |
| 5-10 | Slides add a definition of code distance (slide 12 "Distance and threshold") that notes and site lack | Addition. | coverage | Optional. | no |

Coverage, base L08/L09 → course. Dropped: Qiskit V2 primitives (Sampler/Estimator, PUBs), Aer noise models, Qsphere, `Operator` representation, execution-cost formula and queue/compile/QPU-time split, the SymPy branch analysis, the primary references for teleportation fidelity. Added: the resource-claim figure as a tool, query-versus-runtime example (25 vs 512 queries; crossover N ≈ 2.5×10⁶), three-copy majority code (threshold 1/2), routing cost 3(d−1)+1, Ramsey Examples 5.4–5.6, no-cloning derivation, average-fidelity derivation.
Consistent: Examples 5.1–5.11 and Derivations 5.1–5.5, lab J2, the teleportation table, fidelity (2f+1)/3, Grover Examples 5.8–5.9, N = 1024 curve.

## Ch. 6 · Quantum Algorithms

| ID | Where | What disagrees | Sev. | Suggested fix | Known? |
| --- | --- | --- | --- | --- | --- |
| 6-1 | `ca.js:295` ("extra qubits buy accuracy and never confidence") vs the formula in the same entry $t=n+\lceil\log_2(2+1/2\varepsilon)\rceil$, `c6.js:423`, `87_scenes_m6.js` m6-qpeprec | The sentence says the opposite of the formula beside it. Extra qubits are what buy confidence; the 4/π² and 8/π² floors do not move with $t$. | statement | "Neither floor moves as the register grows; the extra qubits buy confidence, not a higher floor." | no |
| 6-2 | `ca.js:303, 306` cite §6.7 vs `c6.js:475–477, 495` (L³ vs L² and "at least half" are in §6.6; site m6-modexp, m6-repeat in 6.6) | Wrong section cited. | statement | Cite 6.6. | no |
| 6-3 | `87_scenes_m6.js:1736` ("a mixture of the two eigenvectors") vs `c6.js:446`, slide P3 s32 ("combination") | "Mixture" contradicts Ch. 3; it is a superposition. | statement | "superposition". | no |
| 6-4 | `c6.js:479` ("When $r$ is one, as for $a=2$, $N=15$ with $r=4$, a reading can equal $s/r$ exactly") vs slides ch6 part4 s10, `87_scenes_m6.js:1918` ("$r$ is usually not a power of two") | Garbled: $r=4$, not one; the sentence should read "When $r$ is a power of two". | statement | Restore the phrase. | underlying error KNOWN; current wording new |
| 6-5 | `slides/NOTE_ERRORS.md:197` (✅, says slide 61 draws $|u\rangle$ on the top wire) vs `slides/src/c6.figs.js:103` and ch6 part3 s20 (eigenstate on the bottom wire); site `87_scenes_m6.js:418–444` also bottom | The status claim contradicts the files. | notation | Redraw slide and site, or correct the status. | KNOWN, status wrong |
| 6-6 | Notes `c6.js:498, 537, 552`: 6.7 Factoring, 6.8 The Shor speedup, 6.9 Summary. Site `89_sections.js:220–223`: 6.7 Factoring and period finding, 6.8 Summary and practice | Numbering differs, as in 5-6. | structure | Align or drop numeric cross-references. | no |
| 6-7 | `c6.js:378` ("fifty-five gates", "five output swaps") vs `87_scenes_m6.js:1402–1426` ("Sixty gates") | Compatible; the last site sentence counts swaps as gates. | notation | "55 gates and 5 swaps" on both. | no |
| 6-8 | Site m6-cf carries a second reading ($y=85$, 85/512); notes and slides use $y=427$ only | Addition; both computed correctly. | coverage | none | no |
| 6-9 | Site m6-query-ex "209.4" slip remains | Listed in NOTE_ERRORS. | notation | – | KNOWN |

Coverage, base L10 → course. Dropped: Qiskit oracle build-ups (a code page covers oracles as permutations), SymPy QFT and Fourier-matrix inspection, Kitaev and Cleve et al. references, NIST post-quantum standards (ML-KEM). Added: Example 6.1 (query vs gate cost), randomised Deutsch–Jozsa bound (21 queries), Examples 6.4–6.10, the 4/π² and 8/π² floors with derivation, the counting-qubit formula, quantum counting before Grover, harvest-now-decrypt-later deadline, hidden-subgroup page.
Consistent: Examples 6.1–6.10, kickback, Deutsch–Jozsa, QFT and phase-estimation derivations, order finding, site quiz values recomputed. Drill `97_drill_m6.js` and labs `76_labs_m6.js` were checked for structure only.

## Appendix A (`ca.js`)

| ID | Where | What disagrees | Sev. | Suggested fix | Known? |
| --- | --- | --- | --- | --- | --- |
| A-1 | `ca.js:119` ($p_{\max}=(\Omega_x/\Omega)^2$) vs `c2.js:377, 384` ($(\Omega_x^2+\Omega_y^2)/\Omega^2$, $n_x^2+n_y^2$) | The appendix formula drops $\Omega_y^2$; right only when $\Omega_y=0$ (the worked example), wrong for the $H$ written in the same entry. | result | $p_{\max}=(\Omega_x^2+\Omega_y^2)/\Omega^2$. | no |
| A-2 | `ca.js:29` vs `ca.js:110–113` | See 2-6. | notation | see 2-6 | no |
| A-3 | `ca.js:2` ("Every formula the course establishes") vs `c5.js`, `c6.js` | Established results with no entry: no-cloning, $F_{avg}=(2f+1)/3$ and the 2/3 benchmark, routing cost, three-copy code $3p^2-2p^3$, Grover query counts and crossover, randomised DJ bound, $M=N\sin^2\theta$, $U_a^{2^j}=U_{a^{2^j}\bmod N}$. | coverage | Add the graded ones or soften the header. | no |
| A-4 | `ca.js:285` ff. (resource claim "section 5.7") vs `c5.js:334–338` | The five components are introduced in 5.3; 5.7 uses them. | structure | Cite 5.3. | no |
| A-5 | `ca.js:254–255`, `295`, `303`, `306`, `178` | Placed under 5-1, 5-2, 6-1, 6-2, 4-5. | – | see those rows | – |

Appendix boxes of A.1–A.6 not listed above were compared with their chapters (A.3 and A.4 fully, A.5 and A.6 by formula) and agree.

## Base course: topics with no counterpart anywhere

By design (Ch. 0–6 = L00–L10): L11 architectures and photonics; L12 superconducting qubits, transmon, dispersive readout, cryogenics; L13 roadmaps, AI workflows, quantum for AI; L01 Python primer, Jupyter workflow, Qiskit state-vector workflow. Only fragments exist (M0 regimes, Ch. 5 fault tolerance, Ch. 6 resource estimates, generic $T_1$/$T_2$ and Rabi in Ch. 2–3). No finding is raised.

## Conventions

No unconverted base convention was found. The base's first-qubit-is-control CNOT and its Bell-measurement and Robertson examples are converted correctly (Ch. 2, Ch. 4). Locked conventions hold in every representation read; the open points are 0-4 (the M0 card omits the inner product), 2-6 (ħ kept in two entries) and 5-2 (three unconverted tensor orders).

## Dropped (could not be confirmed)

- Agent finding that Ch. 1 drill D1-07 is wrong in saying "the middle gate removed" (a reading of the interferometer, not checkable from the text).
- Ch. 4 credit-slide anchors against `CONTENT.BOOK` (not compared line by line); Ch. 3 anchors were compared and agree.

## Not covered

`97_drill_m6.js` and `76_labs_m6.js` line by line; lab internals beyond verdict texts; slide `DECK.md` review tables; base L00 and L01–L05 were read by headings and selected passages; PDF layout of `dist/Lecture_Notes.pdf` was not checked (sources only).
