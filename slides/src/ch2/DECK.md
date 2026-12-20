# Ch. 2 deck

| Field | Value |
| --- | --- |
| Title | EE 5XX · Ch. 2 · States, Measurement and Dynamics |
| Slug | `6de6b436-5bbe-4917-92b0-26490becb021` |
| URL | https://claude.ai/artifact/Ea8544EaENn2NGtf9gmaF2 |
| Version | `1797771531-d835` |
| Slides | 85 |
| Type | Slides (`3e9dc3d6-8a10-4143-ac0b-5af4f2b03a61`) |
| Cover logo | `/_blob/f41d869e6510a4899f38ce6b054d936a` (this artifact's own upload of `src/tedu-logo.png`; left 1632 px, top 72 px, 160 × 160; add to the converted cover on every republish) |

Source: Chapter 2 of the lecture notes, `notes/src/c2.js` (`dist/Lecture_Notes.pdf` pp. 35–57). The slide content lives in `src/ch2/slides_c2.py`; `src/ch2/gen.py` writes `part1…6.body.html` from it, and the figures are drawn by `src/c2.figs.js`. The worked examples agree with the site (`build/src/83_scenes_m2.js`) number for number.

## Build and republish

Run `sh src/ch2/build.sh` from `slides/`: it generates the parts, assembles `out/c2.html`, prints the preview and converts the deck into `$TMPDIR/deckc2`. `sh src/ch2/conv_sheets.sh` makes contact sheets of the converted deck with a line at y = 920 (content must stay above it); `sh src/ch2/overflow.sh` checks the source deck. Copy only the drawings the slides use from `svg/` to `project/ds/figs/assets/`, put the logo `<img>` above as the first child of `project/slides/cover.html`, and send the changed files in patch mode, at most 256 files a call; remove drawings no slide uses any more.

## Coverage

85 slides: cover, contents, seven section openers, three summary slides and 73 content slides. 72 of the 73 content slides map to an inventory row (98.6 %, target 75 %); the one that does not is the credit slide. All 64 Chapter 2 rows of `INVENTORY.md` have a slide. `python3 src/ch2/coverage.py --table` prints this table.

| 2.1 | 3 |
| 2.2 | 4 |
| 2.3 | 6 |
| 2.4 | 6 |
| 2.5 | 7 |
| 2.6 | 8 |
| 2.7 | 9, 10 |
| 2.8 | 11 |
| 2.9 | 12 |
| 2.10 | 13, 14 |
| 2.11 | 15 |
| 2.12 | 16, 17, 18 |
| 2.13 | 20 |
| 2.14 | 20 |
| 2.15 | 21 |
| 2.16 | 22 |
| 2.17 | 23, 24 |
| 2.18 | 25, 26 |
| 2.19 | 27 |
| 2.20 | 28, 29, 30 |
| 2.21 | 31 |
| 2.22 | 33 |
| 2.23 | 33 |
| 2.24 | 34 |
| 2.25 | 35 |
| 2.26 | 35 |
| 2.27 | 36, 37 |
| 2.28 | 38 |
| 2.29 | 40 |
| 2.30 | 41 |
| 2.31 | 42 |
| 2.32 | 43, 44 |
| 2.33 | 45, 46, 47 |
| 2.34 | 48 |
| 2.35 | 50 |
| 2.36 | 50 |
| 2.37 | 51 |
| 2.38 | 52 |
| 2.39 | 53, 54 |
| 2.40 | 55 |
| 2.41 | 56 |
| 2.42 | 57, 58 |
| 2.43 | 60 |
| 2.44 | 60 |
| 2.45 | 61 |
| 2.46 | 62 |
| 2.47 | 63, 64 |
| 2.48 | 65 |
| 2.49 | 66 |
| 2.50 | 67 |
| 2.51 | 68, 69 |
| 2.52 | 70 |
| 2.53 | 71, 72 |
| 2.54 | 73 |
| 2.55 | 77 |
| 2.56 | 74 |
| 2.57 | 76 |
| 2.58 | 76 |
| 2.59 | 78 |
| 2.60 | 79, 80 |
| 2.61 | 81 |
| 2.62 | 82, 83 |
| 2.63 | 84 |
| 2.64 | 84 |

## Numbers

`src/ch2/audit.py` recomputes every number on the slides and in the figures with NumPy and SciPy (223 passed, 0 failed) and runs `verify/notes_c2.py` (75 passed, 0 failed). Both ran with the arm64 venv of the sibling course `communication-systems` (`../../communication-systems/.venv/bin/python -B src/ch2/audit.py` from `slides/`), because this repository has no `.venv/` yet.

## Review

Two rounds, Codex (`gpt-6.3-astra`, medium) and Gemini (`gemini-4-neon-medium`), read only, one row per slide. Errors found in the sources are in `NOTE_ERRORS.md`.

| Reviewer, round | Findings | Fixed | Rejected |
| --- | --- | --- | --- |
| Codex 1 | 39 slide rows | 22 (8, 11, 14, 16, 20, 26, 27, 31, 33, 35, 42, 46, 52, 55, 58, 60, 66, 67, 70, 76, 77, 84) | 17 (4, 6, 12, 15, 22, 28, 29, 30, 48, 61, 71, 73, 74, 78, 81, 82, 83) |
| Gemini 1 | 3 slide rows (27, 35, 77) | 3 | — |
| Codex 2 | 9 slide rows (4, 11, 21, 27, 28, 40, 43, 70, 78) | 9 | — |
| Gemini 2 | none | — | — |

Rejected, with the reason: recolouring figures on slides 12, 35, 67, 73 and 77 (they keep the colour roles of the notes' own figures; on 35, 67 and 77 the text part of the finding was fixed); added qualifiers or framing on slides 4, 6, 15, 22, 48, 61, 74, 78, 81, 82 and 83, which keep the notes' framing at this level and would add content the notes do not have; the "true q" wording of the shot-count slides 28–30, which is the notes' term; H for the Hadamard on slide 71, as in the notes and the site. The cover logo on the live page was not checked in a browser; its markup matches the Ch. 1 cover. The four review outputs and both prompts are kept in the shared session notes (`ch2-reviews/`).
