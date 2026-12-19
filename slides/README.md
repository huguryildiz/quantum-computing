# EE 5XX lecture slides

These are the sources of the EE 5XX Quantum Computing lecture slides. Each chapter of the lecture notes has one deck, and Module 0 has one more. The decks are published as Claude Slides artifacts. A separate one-slide deck, built from `hub/`, is the index: it links to every chapter deck.

The published artifact is the copy students open. This folder is the master copy: change a slide here, rebuild, and publish a new version of the same artifact so that its link stays the same.

## Layout

| Path | What it holds |
| --- | --- |
| `CHAPTER_MAP.md` | Which pages of the notes each deck covers, its sections and the matching site modules |
| `INVENTORY.md` | Every item of the notes (section, box, formula, example, figure, table) with its page and source line |
| `inventory.py` | Writes `INVENTORY.md` from `notes/src/cN.js` and `dist/Lecture_Notes.pdf` |
| `src/chN/part*.body.html` | The slides of one chapter, split into parts |
| `src/cN.figs.js` | Figure code for the Ch. N deck |
| `src/tedu.head.html`, `src/*.css.html` | Fonts and the shared look (light, hybrid pen colours, academic style) |
| `src/tedu-logo.png` | University logo used on the covers |
| `assemble.py`, `inline.py`, `template_*.html` | Join a chapter into one HTML deck and inline its assets |
| `toprint.py`, `prev.sh`, `sheet.sh`, `shot.sh` | Render a deck to PDF, contact sheets or single-slide screenshots for checking |
| `conv/build_slides.py` | Convert a built HTML deck into the files of a Claude Slides artifact |

Generated files (`out/`, `pdf/`, `src/cN.body.html`) are not tracked. `NOTE_ERRORS.md`, the list of errors found in the lecture notes, is kept locally and not tracked.

## Scope

A deck transfers the course's own lecture notes (`dist/Lecture_Notes.pdf`) into this format; the Ch. 0 deck transfers the site's Module 0. Errors in the notes are corrected on the slide and logged in `NOTE_ERRORS.md`; the notes themselves are fixed separately. Figures are redrawn. A deck adds no worked example, derivation, proof or topic that the notes do not contain; a result the notes state without proof stays without proof. A notes item is split over several slides only when it does not fit on one.

Each chapter meets two targets, measured again after every change to its deck:

- Content: at least 75 % of the content slides (all slides except the cover, contents, section openers and summaries) map to a row of `INVENTORY.md`.
- Coverage: every row of the chapter in `INVENTORY.md` has at least one slide.

The slides keep the course's fixed conventions: qubit order $|q_{n-1}\ldots q_0\rangle$, global phase dropped, inner product linear in the second argument, ħ = 1. Every deck carries the credit line of `CONTENT.META.adapted` in `build/src/80_content_core.js`.

## Build one chapter

Run from this folder. Replace `3` with the chapter.

```bash
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch3/part*.body.html > src/c3.body.html
python3 assemble.py src/c3 "EE 5XX · Ch. 3"
python3 inline.py out/c3.html
./prev.sh c3
python3 conv/build_slides.py /tmp/deckc3 --deck out/c3.html --title "EE 5XX · Ch. 3 · Mixed States and Entanglement" --prefix c3 --svgpath --theme tedu --light --acad --foot "EE 5XX · Quantum Computing"
```

`inline.py` takes KaTeX from `../build/src/`, so a deck needs no CDN when it is viewed.

`prev.sh` prints the deck to PDF in a temporary folder; `sheet.sh c3 1 9` then makes a 3×3 contact sheet of slides 1 to 9. Check for overflow below y ≈ 920 (the converted deck adds a footer), overlapping boxes and KaTeX errors.

`build_slides.py` writes `project/deck.json`, `project/deck.css`, `project/slides/*.html` and the drawings as SVG files. Publish only the files that changed, in patch mode, to the existing artifact. A deck holds at most 512 files.

The drawings land in `svg/`, but slides refer to them as `project/ds/figs/assets/<name>.svg`: copy them there before publishing. The source cover has no logo; add the uploaded logo (`<img src="/_blob/<id>">`, top right) to the converted cover slide each time it is republished.

A transient Chrome failure in `build_slides.py` goes away on a retry.

## Numbers on the slides

A worked example that also appears on the interactive site keeps the site's data and numbers. Every amplitude, probability, matrix entry, Bloch angle, fidelity and circuit output on a slide is recomputed by a script before the deck is published.

## Pipeline traps

- `svg text{font-family:…}` in `template_head.html` overrides an SVG `font-family` attribute; set the font with `style="font-family:…"` in figure code.
- The conversion drops SVG `<marker>` arrowheads; draw arrowheads as filled triangles.
- Check the output of `conv/preview.py`, not only the `prev.sh` sheets: a slide can fit in the sheets and overflow in the converted deck.
- A `<p class="tab">` used inline inside a `.tbody` with a negative margin is clipped after conversion; write the label as bold text.
- A bullet `li` whose text holds KaTeX becomes one SVG; give that `li` `align-items:flex-start`, or its square marker drops to the last line.
- `build_slides.py` keeps old drawings in the output folder's `svg/`. Build into a fresh folder (delete it first), or count only the drawings the slides use, before you publish and check the 512-file limit.

## Python

The repository has no virtual environment of its own. The number audits run with the sibling course's arm64 environment: `../../communication-systems/.venv/bin/python -B` from this folder.
