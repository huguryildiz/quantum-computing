# Ch. 4 deck

| Field | Value |
| --- | --- |
| Title | EE 5XX · Ch. 4 · The Bloch Sphere and Quantum Gates |
| Slug | `fd4002df-67e4-4a15-8b2a-048bf1ba5b4d` |
| URL | https://claude.ai/artifact/YGoLYnMNKuKxJuiYoSxWvG |
| Version | `1797676265-3a05` |
| Slides | 92 |
| Type | Slides (`3e9dc3d6-8a10-4143-ac0b-5af4f2b03a61`) |
| Cover logo | `/_blob/4642d48707420c64cc5f8d0d0f6c859c` (this artifact's own upload of `src/tedu-logo.png`; left 1632 px, top 72 px, 160 × 160; add to the converted cover on every republish) |

Source: Chapter 4 of the lecture notes, `notes/src/c4.js` (`dist/Lecture_Notes.pdf` pp. 84–108). The slide content lives in `src/ch4/slides_c4.py`; `src/ch4/gen.py` writes `part1…5.body.html` from it, and the figures are drawn by `src/c4.figs.js`. The worked examples agree with the site (`build/src/85_scenes_m4.js`) number for number.

## Build and republish

Run `sh src/ch4/build.sh` from `slides/`: it generates the parts, assembles `out/c4.html`, prints the preview and converts the deck into `$TMPDIR/deckc4`. Then run `sh src/ch4/conv_sheets.sh`, which makes contact sheets of the converted deck with a line at y = 920 (content must stay above it). `sh src/ch4/overflow.sh` reads the page that `conv_sheets.sh` writes, so run it after that script; it also reports a formula wider than its box. Copy only the drawings the slides use from `svg/` to `project/ds/figs/assets/`, put the logo `<img>` above as the first child of `project/slides/cover.html`, and send the changed files in patch mode, at most 256 files a call (the deck has 320 files, so a full send takes two calls); remove drawings no slide uses any more.

## Coverage

92 slides: cover, contents, seven section openers, three summary slides and 80 content slides. 79 of the 80 content slides map to an inventory row (98.8 %, target 75 %); the one that does not is the credit slide. All 71 Chapter 4 rows of `INVENTORY.md` have a slide. `python3 src/ch4/coverage.py --table` prints this table.

| 4.1 | 3 |
| 4.2 | 4 |
| 4.3 | 6 |
| 4.4 | 6 |
| 4.5 | 7, 8 |
| 4.6 | 9 |
| 4.7 | 10 |
| 4.8 | 11 |
| 4.9 | 12, 13 |
| 4.10 | 14 |
| 4.11 | 14 |
| 4.12 | 15, 16 |
| 4.13 | 17, 18 |
| 4.14 | 19 |
| 4.15 | 19 |
| 4.16 | 20, 21 |
| 4.17 | 22 |
| 4.18 | 23 |
| 4.19 | 24 |
| 4.20 | 25, 26 |
| 4.21 | 28 |
| 4.22 | 28 |
| 4.23 | 29 |
| 4.24 | 30, 31 |
| 4.25 | 32 |
| 4.26 | 33 |
| 4.27 | 34 |
| 4.28 | 35, 36 |
| 4.29 | 37, 38 |
| 4.30 | 39 |
| 4.31 | 39 |
| 4.32 | 41 |
| 4.33 | 40 |
| 4.34 | 42 |
| 4.35 | 43 |
| 4.36 | 45 |
| 4.37 | 45 |
| 4.38 | 46, 47, 48 |
| 4.39 | 49 |
| 4.40 | 50, 51 |
| 4.41 | 52, 53 |
| 4.42 | 54, 55 |
| 4.43 | 56 |
| 4.44 | 58 |
| 4.45 | 58 |
| 4.46 | 59, 60 |
| 4.47 | 61 |
| 4.48 | 62 |
| 4.49 | 63, 64, 65 |
| 4.50 | 66 |
| 4.51 | 68 |
| 4.52 | 68 |
| 4.53 | 69 |
| 4.54 | 70, 71 |
| 4.55 | 72 |
| 4.56 | 73 |
| 4.57 | 74 |
| 4.58 | 75 |
| 4.59 | 76 |
| 4.60 | 78 |
| 4.61 | 78 |
| 4.62 | 79 |
| 4.63 | 80, 81 |
| 4.64 | 82 |
| 4.65 | 84 |
| 4.66 | 85 |
| 4.67 | 86, 87 |
| 4.68 | 88 |
| 4.69 | 89, 90 |
| 4.70 | 91 |
| 4.71 | 91 |

## Numbers

`src/ch4/audit.py` recomputes every number on the slides and the figure parameters with NumPy and SciPy (172 passed, 0 failed) and runs `verify/notes_c4.py` (60 passed, 0 failed). Both ran with the arm64 venv of the sibling course `communication-systems` (`../../communication-systems/.venv/bin/python -B src/ch4/audit.py` from `slides/`), because this repository has no `.venv/` yet.

## Review

Two rounds, Codex (`gpt-6.3-astra`, medium) and Gemini (`gemini-4-neon-medium`), read only. Errors found in the sources are in `NOTE_ERRORS.md`. The slide numbers in this section are those of the deck reviewed: since then the opener of the old section 4.2 was removed (slides 20–83 moved down one) and an opener for section 4.7 was added before "Two universal sets" (slides from 84 on are back at their old numbers).

| Reviewer, round | Findings | Fixed | Rejected |
| --- | --- | --- | --- |
| Codex 1 | 43 slide rows | 41 (6, 8, 9, 10, 14, 15, 16, 20, 23, 24, 26, 29, 34, 35, 39, 40, 41, 42, 44, 47, 50, 52, 59, 62, 63, 64, 66, 69, 71, 73, 74, 76, 77, 79, 80, 82, 83, 84, 89, 90, 91), some in part | 2 (67, 85), and part of 8, 10, 40, 63, 83, 90 |
| Gemini 1 | 5 slide rows (40, 42, 47, 73, 76) | 4 (42, 47, 73, 76) | 1 (40) |
| Codex 2 | 14 slide rows (6, 9, 15, 20, 23, 41, 48, 49, 50, 59, 62, 65, 84, 85) | 14 | — |
| Gemini 2 | none | — | — |

Rejected, with the reason: recolouring the basis pairs on slide 10, because the slide keeps the colour roles of the notes' figure. The title on 40 and the phrase "two turns" on 8, because they are the notes' own words and are correct. "Flat output distribution" on 67, "output register" on 63, "long before" on 83 and "must be uncomputed" on 90, because the slides keep the notes' framing for the stated setting. The Clifford-simulation qualifiers on 85 in round 1, because the slide already says "classically simulable"; the round-2 wording on 85 was then fixed. Gemini's label clipping on 40, because the rendered drawing keeps every label inside the frame. The cover logo on the live page was not checked in a browser; its markup matches the Ch. 3 cover. The four review outputs and both prompts are kept in the shared session notes (`ch4-reviews/`).
