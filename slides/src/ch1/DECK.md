# Ch. 1 deck

| Field | Value |
| --- | --- |
| Title | EE 5XX · Ch. 1 · The Mathematics of Quantum States |
| Slug | `7596540a-1a46-42fc-ae11-c16739cf0e44` |
| URL | https://claude.ai/artifact/FXArePKJJw2UYnjZkam59M |
| Version | `1797754223-398a` |
| Slides | 90 |
| Type | Slides (`3e9dc3d6-8a10-4143-ac0b-5af4f2b03a61`) |
| Cover logo | `/_blob/1a837594baf71dedc6a3cc17e282d798` (this artifact's own upload of `src/tedu-logo.png`; left 1632 px, top 72 px, 160 × 160; add to the converted cover on every republish) |

Source: Chapter 1 of the lecture notes, `notes/src/c1.js` lines 205–582 (`dist/Lecture_Notes.pdf` pp. 9–34). The slide content lives in `src/ch1/slides_c1.py`; `src/ch1/gen.py` writes `part1…6.body.html` from it, and the figures are drawn by `src/c1.figs.js`. The worked examples agree with the site (`build/src/82_scenes_m1.js`) number for number.

## Build and republish

Run `sh src/ch1/build.sh` from `slides/`: it generates the parts, assembles `out/c1.html`, prints the preview and converts the deck into `$TMPDIR/deckc1`. `sh src/ch1/conv_sheets.sh` makes contact sheets of the converted deck with a line at y = 920 (content must stay above it); `sh src/ch1/overflow.sh` checks the source deck. Copy only the drawings the slides use from `svg/` to `project/ds/figs/assets/`, put the logo `<img>` above as the first child of `project/slides/cover.html`, and send the changed files in patch mode, at most 256 files a call; remove drawings no slide uses any more.

## Coverage

90 slides: cover, contents, nine section openers, three summary slides and 76 content slides. 75 of the 76 content slides map to an inventory row (98.7 %, target 75 %); the one that does not is the credit slide. All 73 Chapter 1 rows of `INVENTORY.md` have a slide. `python3 src/ch1/coverage.py --table` prints this table.

| Row | Slides |
| --- | --- |
| 1.1 | 3 |
| 1.2 | 3 |
| 1.3 | 5, 16 |
| 1.4 | 5 |
| 1.5 | 6, 7 |
| 1.6 | 8 |
| 1.7 | 9 |
| 1.8 | 10 |
| 1.9 | 11, 12 |
| 1.10 | 12 |
| 1.11 | 13, 14 |
| 1.12 | 15 |
| 1.13 | 17, 18 |
| 1.14 | 20 |
| 1.15 | 20 |
| 1.16 | 21 |
| 1.17 | 22 |
| 1.18 | 24 |
| 1.19 | 22 |
| 1.20 | 23 |
| 1.21 | 25, 26 |
| 1.22 | 27 |
| 1.23 | 29 |
| 1.24 | 29 |
| 1.25 | 30 |
| 1.26 | 31 |
| 1.27 | 32, 33 |
| 1.28 | 34 |
| 1.29 | 35 |
| 1.30 | 37 |
| 1.31 | 37 |
| 1.32 | 37 |
| 1.33 | 43 |
| 1.34 | 38, 39 |
| 1.35 | 40, 41, 42 |
| 1.36 | 43 |
| 1.37 | 45 |
| 1.38 | 45 |
| 1.39 | 46 |
| 1.40 | 47 |
| 1.41 | 48 |
| 1.42 | 49, 50 |
| 1.43 | 51 |
| 1.44 | 53, 55 |
| 1.45 | 54 |
| 1.46 | 56, 57, 58 |
| 1.47 | 59 |
| 1.48 | 59 |
| 1.49 | 60 |
| 1.50 | 61 |
| 1.51 | 62 |
| 1.52 | 63 |
| 1.53 | 64 |
| 1.54 | 66 |
| 1.55 | 67 |
| 1.56 | 68 |
| 1.57 | 69 |
| 1.58 | 70 |
| 1.59 | 71 |
| 1.60 | 72, 73 |
| 1.61 | 74 |
| 1.62 | 76, 78 |
| 1.63 | 77 |
| 1.64 | 79, 80 |
| 1.65 | 82 |
| 1.66 | 82 |
| 1.67 | 83 |
| 1.68 | 84 |
| 1.69 | 85 |
| 1.70 | 86 |
| 1.71 | 87, 88 |
| 1.72 | 89 |
| 1.73 | 89 |

## Numbers

`src/ch1/audit.py` recomputes every number on the slides and in the figures with NumPy and SciPy (194 passed, 0 failed) and runs `verify/notes_c1.py` (95 passed, 0 failed). Both ran with the arm64 venv of the sibling course `communication-systems` (`../../communication-systems/.venv/bin/python -B src/ch1/audit.py` from `slides/`), because this repository has no `.venv/` yet.

## Review

Two rounds, Codex (`gpt-6.3-astra`, medium) and Gemini (`gemini-4-neon-medium`), read only, one row per slide. Errors found in the sources are in `NOTE_ERRORS.md`.

| Reviewer, round | Findings | Fixed | Partly fixed | Rejected |
| --- | --- | --- | --- | --- |
| Codex 1 | 49 slide rows | 37 | 10 (10, 22, 30, 43, 51, 54, 66, 68, 84, 87) | 2 (3, 29) |
| Gemini 1 | 6 slide rows + 2 notes errors + 1 missing-content remark | 8 | — | 1 (the remark) |
| Codex 2 | 17 slide rows + 2 missing-content items (83, 84, both fixed) | 9 (14, 20, 23, 26, 63, 68, 70, 83, 84) | 2 (47, 60) | 6 (10, 30, 51, 54, 71, 85) |
| Gemini 2 | 2 slide rows (43, 60) | both | — | — |

Rejected or kept, with the reason: the notes' own framing on slide 3 ("nothing in this chapter is quantum mechanics", a basis as a list of outcomes); the zero outer product (29), "QR says how" (43), the Fourier frequencies (84) and "nearly every wrong answer" (87), which are not wrong at this level, and a qualifier would add content the notes do not have; the conjugate point drawn violet in the Argand figure (22, the intermediate role); defining every simulation term on slide 51, and its title, which is the notes' box heading; deeper rewrites of the eigenvector and measurement wording (66, 68) beyond the eigenspace note; splitting the remaining one-line equality chains into aligned lines (10, 30, 47, 54, 60, 71, 85), because the converted slides have no height left and the one-line chain shows the same steps. Also rejected: Gemini's round-1 remark that the sentence "for $n$ qubits the column has $2^n$ entries… not complicated" is only in the slide-3 speaker note (section 1.5, slides 48–50, carries it in full); Codex's round-2 note that figure labels are SVG text rather than KaTeX (the slide pipeline draws all figure labels as SVG text, as in the Ch. 0 deck). The cover logo on the live page was not checked in a browser (no signed-in browser was available); its markup matches the Ch. 0 cover. The four review outputs and both prompts are kept in the shared session notes (`ch1-reviews/`).
