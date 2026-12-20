# Ch. 0 deck

| Field | Value |
| --- | --- |
| Title | EE 5XX · Ch. 0 · The Frame of the Course |
| Slug | `8896c2f2-b9f3-4332-8795-d8f80fcc684d` |
| URL | https://claude.ai/artifact/HsGBPWiQmmB4DoryUWxvvG |
| Version | `1797771529-ce0c` |
| Slides | 34 |
| Type | Slides (`3e9dc3d6-8a10-4143-ac0b-5af4f2b03a61`), the type of the EE 304 Ch. 1–2 deck |
| Cover logo | `/_blob/8b94f2209e8e2f5e86971d0b50af2f13` (left 1632 px, top 72 px, 160 × 160; add to the converted cover on every republish) |

Slide 1 is the Chapter 0 cover. The course index is its own one-slide deck, EE 5XX · Lecture Slides (https://claude.ai/artifact/2r7z23UAKmomPzCRKiYeB7, sources in `slides/hub/`); it links to this deck and to the Ch. 1–6 decks.

Source: the eleven Module 0 scenes in `build/src/81_scenes_m0.js` and the preface of the lecture notes (p. 5, `notes/src/c1.js` lines 188–194). The two worked examples are also Examples 5.5 and 5.6 of the notes; the slides, the site and the notes agree number for number.

## Build and republish

Build with the commands in `slides/README.md`, chapter `0`, title `EE 5XX · Ch. 0 · The Frame of the Course`, prefix `c0`. Figures are drawn by `src/c0.figs.js` into `<svg data-fig="…">` placeholders. After `build_slides.py`, copy `svg/*.svg` to `project/ds/figs/assets/`, put the logo `<img>` above as the first child of `project/slides/cover.html`, and send only the changed files in patch mode; remove drawings no slide uses any more. Adding or removing a converted slide renames every later `c0-N.html`, so send all slide files and `deck.json` after such a change.

## Coverage

All 34 slides: the Chapter 0 cover, contents, five section openers, a summary, and 26 content slides. Every content slide maps to a scene or to the preface (100 %, target 75 %). Every scene has at least one slide (target met).

| Scene | Slides |
| --- | --- |
| `m0-open` | 4, 5 |
| `m0-what` | 6, 7, 8 |
| `m0-regimes` (with the preface's engineering-regime box) | 9, 10 |
| `m0-scale` | 12, 13 |
| `m0-scale-ex` | 14, 15 |
| `m0-phase` | 17, 18, 19 |
| `m0-phase-ex` (notes Example 5.5) | 20, 21 |
| `m0-fringe` | 23, 24 |
| `m0-fringe-ex` (notes Example 5.6) | 25, 26 |
| `m0-map` | 28, 29 |
| `m0-how` (with the preface's "How to read these notes") | 30, 31, 32, 34 (credit line) |

The site's one-click prediction choices on the three worked examples are not on the slides.

## Numbers

`audit.py` recomputes every number on the slides (memory sizes, the largest register, the interferometer amplitudes and probabilities by matrix simulation, the fringe zeros, the shot counts with a sampling check, the field) and the crossings and zeros the figures show: 52 passed, 0 failed. `verify/verify_scenes.py` (750 passed, 0 failed) covers the same scene numbers on the site side. Both ran with the arm64 venv of the sibling course `communication-systems` (`../communication-systems/.venv/bin/python -B`), because this repository has no `.venv/` yet.

## Review

Two rounds, Codex (`gpt-6.3-astra`, medium) and Gemini (`gemini-4-neon-medium`), read only, one row per slide; slide numbers below are those of the current deck. Errors found in the sources are in `NOTE_ERRORS.md`.

| Reviewer, round | Findings | Fixed | Partly fixed | Rejected |
| --- | --- | --- | --- | --- |
| Codex 1 | 25 slide rows + 5 missing-content items | 15 rows (slides 4, 9, 10, 11, 14, 15, 17, 18, 21, 23, 25, 28, 30, 32, 33) + 4 items | 5 rows (6, 7, 12, 13, 24) | 5 rows (5, 8, 19, 26, 29) + 1 item (the site's quiz choices) |
| Gemini 1 | 4 slide rows + 4 missing-content items | all 8 | — | — |
| Codex 2 | 6 slide rows (5, 9, 13, 25, 28, 32) | all 6 | — | — |
| Gemini 2 | 0 | — | — | — |

Rejected, with the reason: defining amplitude, unitary, entanglement, oracle, stabilizer and tensor network at first use (Module 0 is a frame; the sources use these words undefined and define them in later chapters); rewording the key sentence "the whole art is interference"; a "pure state" or "sufficiently large" qualifier; softening "every algorithm in Module 6 is a larger version of this circuit" and "only this step changes" (claims of the source); "input model" wording and "not yet a claim" (source wording, the five parts are named on the slide); "sharpens" and "no part improves alone" (already conditioned on coherence); P̂ against P and the half-angle quiz choice (the site's prediction choices are not transferred); "one object in four passes" (source caption). The four review outputs and both prompts are kept in the shared session notes (`ch0-reviews/`).
