# Ch. 3 deck

| Field | Value |
| --- | --- |
| Title | EE 5XX · Ch. 3 · Mixed States and Entanglement |
| Slug | `5c17fd25-3495-4cae-a5e8-f30288aaa354` |
| URL | https://claude.ai/artifact/CNapkxpgPVQjJRDNNtzVz3 |
| Version | `1797764220-d263` |
| Slides | 93 |
| Type | Slides (`3e9dc3d6-8a10-4143-ac0b-5af4f2b03a61`) |
| Cover logo | `/_blob/27c01cd5e7410429f818f0da45af9b77` (this artifact's own upload of `src/tedu-logo.png`; left 1632 px, top 72 px, 160 × 160; add to the converted cover on every republish) |

Source: Chapter 3 of the lecture notes, `notes/src/c3.js` (`dist/Lecture_Notes.pdf` pp. 58–83). The slide content lives in `src/ch3/slides_c3.py`; `src/ch3/gen.py` writes `part1…6.body.html` from it, and the figures are drawn by `src/c3.figs.js`. The worked examples agree with the site (`build/src/84_scenes_m3.js`) number for number.

## Build and republish

Run `sh src/ch3/build.sh` from `slides/`: it generates the parts, assembles `out/c3.html`, prints the preview and converts the deck into `$TMPDIR/deckc3`. Then run `sh src/ch3/conv_sheets.sh`, which makes contact sheets of the converted deck with a line at y = 920 (content must stay above it). `sh src/ch3/overflow.sh` reads the page that `conv_sheets.sh` writes, so run it after that script; it also reports a formula wider than its box. Copy only the drawings the slides use from `svg/` to `project/ds/figs/assets/`, put the logo `<img>` above as the first child of `project/slides/cover.html`, and send the changed files in patch mode, at most 256 files a call; remove drawings no slide uses any more.

## Coverage

93 slides: cover, contents, eight section openers, three summary slides and 80 content slides. 77 of the 80 content slides map to an inventory row (96.2 %, target 75 %). The three that do not are the credit slide and two paragraphs that have no row of their own: the SVD paragraph before Example 3.4 (slide 64) and the no-signalling paragraph before Example 3.6 (slide 86). All 67 Chapter 3 rows of `INVENTORY.md` have a slide. `python3 src/ch3/coverage.py --table` prints this table.

| 3.1 | 3 |
| 3.2 | 5 |
| 3.3 | 5 |
| 3.4 | 6, 7 |
| 3.5 | 8 |
| 3.6 | 9, 10 |
| 3.7 | 11 |
| 3.8 | 12 |
| 3.9 | 13 |
| 3.10 | 14, 15 |
| 3.11 | 16, 17, 18 |
| 3.12 | 19 |
| 3.13 | 21 |
| 3.14 | 21 |
| 3.15 | 22, 23 |
| 3.16 | 24 |
| 3.17 | 25, 26 |
| 3.18 | 27 |
| 3.19 | 27 |
| 3.20 | 29 |
| 3.21 | 29 |
| 3.22 | 30, 31 |
| 3.23 | 32 |
| 3.24 | 33, 34 |
| 3.25 | 35, 36 |
| 3.26 | 37 |
| 3.27 | 38 |
| 3.28 | 39 |
| 3.29 | 39 |
| 3.30 | 40 |
| 3.31 | 42 |
| 3.32 | 42 |
| 3.33 | 43, 44 |
| 3.34 | 45 |
| 3.35 | 46 |
| 3.36 | 48 |
| 3.37 | 48 |
| 3.38 | 49 |
| 3.39 | 50 |
| 3.40 | 51, 52, 53 |
| 3.41 | 54, 55 |
| 3.42 | 56 |
| 3.43 | 56 |
| 3.44 | 58 |
| 3.45 | 58, 59 |
| 3.46 | 60, 61 |
| 3.47 | 62, 63 |
| 3.48 | 65, 66, 67 |
| 3.49 | 68 |
| 3.50 | 70 |
| 3.51 | 71, 72 |
| 3.52 | 73 |
| 3.53 | 73 |
| 3.54 | 75 |
| 3.55 | 75 |
| 3.56 | 76, 77 |
| 3.57 | 78 |
| 3.58 | 79 |
| 3.59 | 80, 81 |
| 3.60 | 82, 83 |
| 3.61 | 84 |
| 3.62 | 85 |
| 3.63 | 87, 88 |
| 3.64 | 89 |
| 3.65 | 90, 91 |
| 3.66 | 92 |
| 3.67 | 92 |

## Numbers

`src/ch3/audit.py` recomputes every number on the slides and in the figures with NumPy (250 passed, 0 failed) and runs `verify/notes_c3.py` (69 passed, 0 failed). Both ran with the arm64 venv of the sibling course `communication-systems` (`../../communication-systems/.venv/bin/python -B src/ch3/audit.py` from `slides/`), because this repository has no `.venv/` yet.

## Review

Two rounds, Codex (`gpt-6.3-astra`, medium) and Gemini (`gemini-4-neon-medium`), read only. The slide numbers in this section are those of the 92-slide deck reviewed; the opener for section 3.7 was added later, so slides from 69 on are now one higher. Errors found in the sources are in `NOTE_ERRORS.md`.

| Reviewer, round | Findings | Fixed | Rejected |
| --- | --- | --- | --- |
| Codex 1 | 44 slide rows | 29 (6, 11, 12, 17, 18, 21, 27, 29, 32, 39, 42, 45, 46, 51, 52, 53, 60, 61, 64, 68, 69, 71, 72, 74, 76, 79, 84, 85, 90) | 15 (3, 5, 8, 13, 19, 40, 48, 50, 55, 56, 59, 77, 83, 88, 89) |
| Gemini 1 | 2 slide rows (11, 72) | — | 2 |
| Codex 2 | 8 slide rows (8, 21, 25, 46, 48, 50, 68, 71) | 8 | — |
| Gemini 2 | none | — | — |
| Codex 2, rerun with one row per slide | 93 rows: 51 OK, 42 ISSUE | page references on the flagged slides; statements on 59 and 62 | added qualifiers on 3, 5, 12, 19, 29, 32, 39, 40, 42, 46, 48, 55, 64, 68, 73, 74, 78, 79, 85, 89, 90, 91 |

Rejected, with the reason: recolouring the figures on slides 11, 27, 39, 45, 72 and 83, because each keeps the colour roles of the notes' own figure (on 11, 27, 39, 45 and 72 the text part of the finding was fixed, and the centre of the ball is drawn in neutral ink). Gemini's labels leaving the plot on 11 and 72 were rejected because the rendered drawings keep every label inside the frame. Added qualifiers or framing on 3, 5, 13, 19, 40, 55, 56, 59, 88 and 89 were rejected because the slides keep the notes' framing for the stated setting. Locality and setting independence on 77 and 84 were rejected because slide 78 states the independence and slide 90 says "local". Codex raised 8, 48 and 50 again in round 2; the wording was then fixed. The cover logo on the live page was not checked in a browser; its markup matches the Ch. 2 cover. The rerun of Codex round 2 used the 93-slide deck and asked for one row per slide; its page findings led to a check of every "Notes p." reference in all six decks against the page of each cited step (78 corrected). Slide 59 now says the determinant test is for pure states only, and slide 62 says the two reduced states share their non-zero eigenvalues. The other findings ask for added qualifiers on statements that follow the notes, as in round 1. The four review outputs and both prompts are kept in the shared session notes (`ch3-reviews/`).
