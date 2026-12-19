# Ch. 5 deck

| Field | Value |
| --- | --- |
| Title | EE 5XX · Ch. 5 · Circuits and Protocols |
| Slug | `8aa6f9ed-af9d-48d7-a75b-7ee4f35c30cf` |
| URL | https://claude.ai/artifact/J83HxG5JR9U63PBmvuJ3Vg |
| Version | `1797676533-c243` |
| Slides | 104 |
| Type | Slides (`3e9dc3d6-8a10-4143-ac0b-5af4f2b03a61`) |
| Cover logo | `/_blob/8668ecb3d7bd8f0badd8f6932ded17ed` (this artifact's own upload of `src/tedu-logo.png`; left 1632 px, top 72 px, 160 × 160; add to the converted cover on every republish) |

Source: Chapter 5 of the lecture notes, `notes/src/c5.js` (`dist/Lecture_Notes.pdf` pp. 109–134). The slide content lives in `src/ch5/slides_c5.py`; `src/ch5/gen.py` writes `part1…5.body.html` from it, and the figures are drawn by `src/c5.figs.js`. The worked examples agree with the site (`build/src/86_scenes_m5.js`) number for number; Examples 5.5 and 5.6 agree with the Ch. 0 deck and the site scenes m0-phase-ex and m0-fringe-ex.

## Build and republish

Run `sh src/ch5/build.sh` from `slides/`: it generates the parts, assembles `out/c5.html`, prints the preview and converts the deck into `$TMPDIR/deckc5`. Then run `sh src/ch5/conv_sheets.sh`, which makes contact sheets of the converted deck with a line at y = 920 (content must stay above it). `sh src/ch5/overflow.sh` reads the page that `conv_sheets.sh` writes, so run it after that script; it also reports a formula wider than its box. Copy only the drawings the slides use from `svg/` to `project/ds/figs/assets/`, put the logo `<img>` above as the first child of `project/slides/cover.html`, and send the changed files in patch mode, at most 256 files a call (the deck has 284 files, so a full send takes two calls); remove drawings no slide uses any more.

## Coverage

104 slides: cover, contents, six section openers, three summary slides and 93 content slides. 92 of the 93 content slides map to an inventory row (98.9 %, target 75 %); the one that does not is the credit slide. All 67 Chapter 5 rows of `INVENTORY.md` have a slide. `python3 src/ch5/coverage.py --table` prints this table.

| 5.1 | 3 |
| 5.2 | 4 |
| 5.3 | 6 |
| 5.4 | 6 |
| 5.5 | 7 |
| 5.6 | 8 |
| 5.7 | 9, 10 |
| 5.8 | 11 |
| 5.9 | 12, 13 |
| 5.10 | 14, 15 |
| 5.11 | 16 |
| 5.12 | 18 |
| 5.13 | 18, 19 |
| 5.14 | 19 |
| 5.15 | 20, 21 |
| 5.16 | 22 |
| 5.17 | 23 |
| 5.18 | 24, 26 |
| 5.19 | 25, 26, 27 |
| 5.20 | 29, 32 |
| 5.21 | 29 |
| 5.22 | 30, 31 |
| 5.23 | 32, 33, 34 |
| 5.24 | 35 |
| 5.25 | 36 |
| 5.26 | 37 |
| 5.27 | 38, 39 |
| 5.28 | 40, 41 |
| 5.29 | 42 |
| 5.30 | 44 |
| 5.31 | 44, 45 |
| 5.32 | 46, 47 |
| 5.33 | 48, 49 |
| 5.34 | 50, 51 |
| 5.35 | 53 |
| 5.36 | 54, 55 |
| 5.37 | 56 |
| 5.38 | 57 |
| 5.39 | 58 |
| 5.40 | 58 |
| 5.41 | 59 |
| 5.42 | 60 |
| 5.43 | 61 |
| 5.44 | 62, 63, 64, 65, 66, 67 |
| 5.45 | 67, 68, 69 |
| 5.46 | 70, 71 |
| 5.47 | 72 |
| 5.48 | 73, 74 |
| 5.49 | 76 |
| 5.50 | 77, 78 |
| 5.51 | 79, 80 |
| 5.52 | 81 |
| 5.53 | 82, 83 |
| 5.54 | 84 |
| 5.55 | 85, 86, 87 |
| 5.56 | 88 |
| 5.57 | 89 |
| 5.58 | 90, 91 |
| 5.59 | 92, 93 |
| 5.60 | 94 |
| 5.61 | 95 |
| 5.62 | 96, 97 |
| 5.63 | 98, 99 |
| 5.64 | 100 |
| 5.65 | 101, 102, 103 |
| 5.66 | 103 |
| 5.67 | 103 |

## Numbers

`src/ch5/audit.py` recomputes every number on the slides and the figure parameters with NumPy and SciPy (155 passed, 0 failed) and runs `verify/notes_c5.py` (99 passed, 0 failed). Both ran with the arm64 venv of the sibling course `communication-systems` (`../../communication-systems/.venv/bin/python -B src/ch5/audit.py` from `slides/`), because this repository has no `.venv/` yet.

## Review

Two rounds, Codex (`gpt-6.3-astra`, medium) and Gemini (`gemini-4-neon-medium`), read only. Errors found in the sources are in `NOTE_ERRORS.md`. The slide numbers in this section are those of the 105-slide deck reviewed; the opener of the old section 5.7 has since been removed, so slides from 98 on are now one lower.

| Reviewer, round | Findings | Fixed | Rejected |
| --- | --- | --- | --- |
| Codex 1 | 55 slide rows | 42 (3, 4, 7, 8, 11, 13, 15, 18, 21, 22, 24, 25, 26, 29, 32, 35, 36, 39, 40, 41, 44, 45, 46, 49, 50, 58, 60, 65, 68, 70, 77, 84, 89, 93, 96, 97, 98, 99, 100, 101, 102, 103), some in part | 13 (16, 19, 27, 37, 56, 57, 72, 78, 81, 85, 88, 94, 104), and part of 15, 24, 32, 36, 44, 84, 89, 96, 102 |
| Gemini 1 | 4 slide rows (15, 24, 84, 97) | 4 | — |
| Codex 2 | 19 slide rows (7, 15, 19, 21, 22, 24, 26, 37, 40, 45, 58, 68, 77, 80, 81, 96, 97, 99, 103) | 19 | — |
| Gemini 2 | none | — | — |

Rejected, with the reason: recolouring figures (the teleportation X and Z boxes, the deferred-measurement X, the state-cost, iteration and geometry plots, the claim baseline box), because each keeps the colour roles of the notes' own figure. Added hedges on the notes' teaching claims (on 15, 16, 19, 27, 32, 37, 56, 78, 85, 88, 94, 96, 102 and 104), because the slides keep the notes' framing for the stated setting. Renaming the oracle or adding $0<M<N$ on 81 and 84, because the slides state the setting where it is used. "Singlet fraction" and "best average" on 72, because the slide already uses the notes' own definition of $f$; the notes' slip is logged. Inventory tags on 27 and 70, because they match the inventory rows. "Smallest circuit" on 44, because the three-gate sandwich is the smallest circuit that does both. Codex raised 15, 19, 37 and 81 again in round 2 with a narrower point, and that wording was then fixed. A round-1 bug in the generator turned TeX `\r` and `\t` in the speaker notes into control characters; every speaker note is now a raw string. The cover logo on the live page was not checked in a browser; its markup matches the Ch. 4 cover. The four review outputs and the prompts are kept in the shared session notes (`ch5-reviews/`).

## Changes after review

The phase-kickback figure on slide 77 draws the target $|{-}\rangle$ on the top wire and the register $|x\rangle$ below it. The course rule fixes this: $q_{0}$ is the top wire and the last factor of the ket, and $|{-}\rangle$ is the last factor of $|x\rangle|{-}\rangle$. A brief swap to the Chapter 6 drawing ($|x\rangle$ on top) was reverted; the Chapter 6 figures follow the same rule. Every other circuit figure was checked against the rule and needed no change: the four-gate circuit, the chain and tree, teleportation, Ramsey and deferred measurement all put $q_{0}$ on the top wire, and their slide formulas write the kets in the order $q_{n-1}\ldots q_{0}$. The deck has no superdense-coding figure. The Chapter 5 notes and the M5 scenes draw the same figures the same way, so no notes error was logged. This fix had no new review round; `audit.py` (155/0) and `overflow.sh` (none) were rerun. A republish sent only slide 77 and its drawing, because a rebuild gives the formula drawings of other slides new file names with unchanged content.
