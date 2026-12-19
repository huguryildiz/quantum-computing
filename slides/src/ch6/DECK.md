# Ch. 6 deck

| Field | Value |
| --- | --- |
| Title | EE 5XX · Ch. 6 · Quantum Algorithms |
| Slug | `caf87393-594b-4887-8a9b-5567e42e789e` |
| URL | https://claude.ai/artifact/S4hAg3gcbjrKCtiU3nNihs |
| Version | `1797676761-b5ec` |
| Slides | 111 |
| Type | Slides (`3e9dc3d6-8a10-4143-ac0b-5af4f2b03a61`) |
| Cover logo | `/_blob/1f76aab794974bba2272614c8c56b571` (this artifact's own upload of `src/tedu-logo.png`; left 1632 px, top 72 px, 160 × 160; add to the converted cover on every republish) |

Source: Chapter 6 of the lecture notes, `notes/src/c6.js` (`dist/Lecture_Notes.pdf` pp. 135–161). The slide content lives in `src/ch6/s1.py` … `s5.py` (loaded by `src/ch6/slides_c6.py`, shared helpers in `src/ch6/common6.py`); `src/ch6/gen.py` writes `part1…5.body.html` from it, and the figures are drawn by `src/c6.figs.js`. The worked examples agree with the site (`build/src/86_scenes_m6.js`) number for number. Every circuit puts $q_{0}$, the last factor of the ket, on the top wire, so the target of an oracle or of the kickback gate ($|-\rangle$, $|1\rangle$, $|u\rangle$ on slide 19) is drawn on top; the notes and the site draw these the other way (rows in `NOTE_ERRORS.md`). Phase estimation (slide 61) keeps the site's layout: counting qubit $j$ is $q_{j}$ from the top and the eigenstate $|u\rangle$ is on the bottom wire, joint ket $|u\rangle|y\rangle$.

## Build and republish

Run `sh src/ch6/build.sh` from `slides/`: it generates the parts, assembles `out/c6.html`, prints the preview and converts the deck into `$TMPDIR/deckc6`. Then run `sh src/ch6/conv_sheets.sh`, which makes contact sheets of the converted deck with a line at y = 920 (content must stay above it). `sh src/ch6/overflow.sh` reads the page that `conv_sheets.sh` writes, so run it after that script. Copy the drawings the slides use from `svg/` to `project/ds/figs/assets/`, put the logo `<img>` above as the first child of `project/slides/cover.html`, and send the changed files in patch mode, at most 256 files a call (the deck has 310 files, so a full send takes two calls); remove drawings no slide uses any more.

## Coverage

111 slides: cover, contents, seven section openers, three summary slides and 99 content slides. 98 of the 99 content slides map to an inventory row (99.0 %, target 75 %); the one that does not is the credit slide. All 66 Chapter 6 rows of `INVENTORY.md` have a slide. `python3 src/ch6/coverage.py --table` prints this table.

| Row | Slides |
| --- | --- |
| 6.1 | 3, 4 |
| 6.2 | 5 |
| 6.3 | 7, 9, 12 |
| 6.4 | 7, 8 |
| 6.5 | 10, 11 |
| 6.6 | 13 |
| 6.7 | 15 |
| 6.8 | 15, 16 |
| 6.9 | 17, 18 |
| 6.10 | 16 |
| 6.11 | 19, 20 |
| 6.12 | 21, 22 |
| 6.13 | 23, 24 |
| 6.14 | 25 |
| 6.15 | 27, 31 |
| 6.16 | 28 |
| 6.17 | 29, 30 |
| 6.18 | 31 |
| 6.19 | 32, 33 |
| 6.20 | 34, 35 |
| 6.21 | 36 |
| 6.22 | 37, 38, 39 |
| 6.23 | 40, 41 |
| 6.24 | 43 |
| 6.25 | 43, 44 |
| 6.26 | 45 |
| 6.27 | 46, 47 |
| 6.28 | 48, 49 |
| 6.29 | 50, 51 |
| 6.30 | 52 |
| 6.31 | 53 |
| 6.32 | 54, 55 |
| 6.33 | 57 |
| 6.34 | 57, 58 |
| 6.35 | 59, 60 |
| 6.36 | 61 |
| 6.37 | 62, 63, 64 |
| 6.38 | 65 |
| 6.39 | 66, 67 |
| 6.40 | 68 |
| 6.41 | 69, 70 |
| 6.42 | 71, 72 |
| 6.43 | 73, 74, 75 |
| 6.44 | 77, 89 |
| 6.45 | 78, 79 |
| 6.46 | 80, 81 |
| 6.47 | 82 |
| 6.48 | 83 |
| 6.49 | 84 |
| 6.50 | 85, 86 |
| 6.51 | 87, 88 |
| 6.52 | 90 |
| 6.53 | 92, 102 |
| 6.54 | 92, 93 |
| 6.55 | 94, 95 |
| 6.56 | 96 |
| 6.57 | 97, 98 |
| 6.58 | 99, 100 |
| 6.59 | 101 |
| 6.60 | 103 |
| 6.61 | 104, 107 |
| 6.62 | 104, 105 |
| 6.63 | 106 |
| 6.64 | 108, 109 |
| 6.65 | 110 |
| 6.66 | 110 |

## Numbers

`src/ch6/audit.py` recomputes every number on the slides and the figure parameters with NumPy (147 passed, 0 failed). It simulates the drawn transform circuit against the 8-point Fourier matrix and the drawn phase-estimation circuit for $\varphi=3/8$ and $\varphi=0.3$, checks that no slide text carries a control character, and runs `verify/notes_c6.py` (87 passed, 0 failed). Run it with the arm64 venv of the sibling course `communication-systems` (`../../communication-systems/.venv/bin/python -B src/ch6/audit.py` from `slides/`), because this repository has no `.venv/` yet.

## Review

Two rounds, Codex (`gpt-6.3-astra`, medium) and Gemini (`gemini-4-neon-medium`), read only. Each reviewer returned one row for every one of the 112 slides in both rounds. Errors found in the sources are in `NOTE_ERRORS.md`. The slide numbers in this section are those of the 112-slide deck reviewed; the opener of the old section 6.8 has since been removed, so slides from 105 on are now one lower.

| Reviewer, round | Findings | Fixed | Rejected |
| --- | --- | --- | --- |
| Codex 1 | 50 slide rows | 28 (4, 7, 8, 9, 13, 15, 17, 20, 27, 31, 36, 41, 43, 45, 52, 57, 61, 65, 67, 69, 70, 75, 80, 89, 92, 102, 106, 110), some in part | the rest: 5, 12, 16, 22, 25, 44, 49, 58, 71, 73, 76, 79, 96, 101, 103, 108, 109, 111, the figure-recolouring rows, and [inv 6.62] on 106 |
| Gemini 1 | 1 slide row (61: left labels of the phase-estimation figure close to the frame) | 1 | — |
| Codex 2 | 13 slide rows | 9 (13, 44, 62, 65, 69, 87, 88, 102, 110) | 4 (41, 90, 93, 107) |
| Gemini 2 | 3 slide rows (13, 87, 88) | 3 | — |

Rejected, with the reason: recolouring the Fourier-sum, reading-distribution, order, cost and claim figures, because each keeps the colour roles of the notes' own figure. Added hedges on the notes' teaching claims (5, 12, 16, 22, 25, 49, 58, 71, 73, 96, 101, 103, 108, 109, 111), because the slides keep the notes' framing for the stated setting. The page reference on 44 and 76, because it follows the inventory row. A separate inventory tag on 106, because the inventory has no row for that list. The title of 79. In round 2: $5.4\times10^{8}$ on 41 is the notes' own rounding; the Grover/Deutsch–Jozsa comparison on 90 and the wording on 93 are the notes' framing; "every known classical method takes subexponentially many" on 107 is correct as written. The four review outputs, their stderr (model and effort on record) and the prompts are kept in the shared session notes (`ch6-reviews/`). The cover logo on the live page was not checked in a browser; its markup matches the Ch. 5 cover.
