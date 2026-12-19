# Lecture slides for a new course

- **Course:** EE 5XX · Quantum Computing
- **Repo:** ~/Documents/GitHub/quantum-computing
- **Notes:** the course's own typeset lecture notes: `dist/Lecture_Notes.pdf`, built from `notes/src/c1.js` … `c6.js` (chapter 1 = site module M1, … chapter 6 = M6). There are no handwritten notes. These notes are already checked number by number (`verify/notes_c1-6.py`).
- **Module 0:** has no chapter in the notes. Its source is the site's M0 scenes (`build/src/81_scenes_m0.js`) and the notes' front matter.
- **Slide inventory:** none. Step 2 builds it from the notes (see below).
- **Notion page:** <id, optional — skip the Notion step if empty>

## Task

Turn the lecture notes into one Claude Slides deck per module (M0–M6). The Ch. 0 deck is also the index: a slide right after its cover links to every chapter deck. The decks teach a student who sees the material for the first time. Many students read English as a second language. Copy the EE 304 decks exactly: same pipeline, look and slide kinds.

## Reference

`~/Documents/GitHub/probability-and-random-variables/slides/` (read only). Start with its `README.md`. The model chapter is `src/ch12/`. Create each new deck from the Slides artifact type `3e9dc3d6-8a10-4143-ac0b-5af4f2b03a61`, the type of the EE 304 Ch. 1–2 deck (`1a76cac8-c74a-4b89-996e-1f151232aae6`). `~/Documents/GitHub/optimization-for-communication-networks/slides/` is a second finished copy of the same pipeline; use it to see how a new course was adapted.

Before any slide is written, read in this repo: `CLAUDE.md`, `DESIGN.md`, `.claude/rules/content-writing.md`, `.claude/rules/figures-and-math.md`, `.claude/rules/source-audit.md`.

## Steps

1. Copy the pipeline into `slides/`: scripts, `conv/`, CSS, logo, templates. Do not copy chapter files, `out/` or `pdf/`. Write its README for this course. Add `out/`, `src/c*.body.html` and `NOTE_ERRORS.md` to `.gitignore`. KaTeX is already in `build/src/`.
2. Read all sources and write `slides/CHAPTER_MAP.md`. Per deck: title, PDF pages in `Lecture_Notes.pdf`, sections, results stated without proof, prerequisites, site module, and the NC anchors from `build/src/89_sections.js`. Then write `slides/INVENTORY.md`: one row per notes item (section heading, definition, derivation, worked example, figure, table), with page and `notes/src/cN.js` line. This list replaces the slide inventory and is what the coverage check counts against. Split a chapter that would pass about 130 slides. Show me the map and wait for my OK.
3. Run each module in its own session (Opus, medium effort). In each one:
   1. Write the slides: cover, contents, section openers, every item of the inventory, summaries. Split an item over several slides only when it does not fit on one. For derivations and worked examples, show every step the notes show (state vectors, matrix products, measurement probabilities, circuit stages).
   2. Build it and check every contact sheet: overflow below y ≈ 920 (the converted deck adds a footer), overlapping boxes, KaTeX errors, raw LaTeX in plain-text captions (`\ket`, `x_1`, `\cmd`). Open each converted figure SVG on its own and check that no Bloch sphere, circuit wire, gate box or curve leaves the frame. Stay under 512 files.
   3. Review, two rounds. Codex `gpt-6.3-astra` medium and Gemini `gemini-4-neon-medium` run in parallel, read only, and check every slide one by one, one row per slide:
      `codex exec -s read-only -m gpt-6.3-astra -c model_reasoning_effort=medium "$(cat review.md)" </dev/null`
      `agy --model gemini-4-neon-medium --mode plan -p "$(cat review.md)" </dev/null`
      Verify each finding yourself, fix what holds, rebuild.
   4. Run the final technical audit on the whole deck. Every number on a slide (amplitude, probability, matrix entry, Bloch angle, fidelity, circuit output, counts, resource estimate) is recomputed by a script in the project venv (NumPy, or the library `verify/` already uses) and must match the slide. Reuse `verify/notes_cN.py` where it covers the number. Re-audit any slide you add or change after it.
   5. Write `slides/src/chN/NOTE_ERRORS.md` in the EE 304 format and `slides/src/chN/DECK.md` (slug, version, URL, slide count). Publish.
   At most 3 parallel tracks in total, Codex and Gemini jobs included. A chapter session never edits `notes/src/`, `build/src/` or `dist/`.
4. Add the index slide to the Ch. 0 deck, right after the cover: one row per chapter deck (Ch. 1–6) with its title and link from `slides/src/chN/DECK.md`. Republish Ch. 0 as a new version of the same artifact. Print the PDFs into `slides/pdf/`. Merge the chapter error lists into `slides/NOTE_ERRORS.md`. If a Notion page is given, add the deck links to it.
5. Report in Turkish: link and slide count per deck, errors found in the notes, review findings fixed and rejected per reviewer.

## Rules

- Everything in the notes goes on the slides, in corrected form. Log each error in the chapter's `NOTE_ERRORS.md` (untracked) and in the report. The slide never shows or mentions the error. Fixing the notes and the site is a separate task after my OK.
- A worked example that also appears on the site keeps the same data and numbers as the site. If the notes and the site disagree, stop and tell me.
- Follow the notes. Add no worked example, derivation, proof or topic that the notes do not contain; a result the notes state without proof stays without proof.
- The fixed conventions hold on every slide exactly as in the notes: qubit order, global phase, inner product (linear in the second argument), ħ = 1. Circuits and Bloch spheres follow `DESIGN.md`.
- Targets per deck: at least 75 % of the content slides (all but cover, contents, section openers and summaries) map to an inventory row, and every inventory row has at least one slide. Measure both before publishing.
- Slide text is shorter than the notes: rewrite each paragraph as slide points, do not paste paragraphs. Redraw every figure in the slide pipeline.
- `source/` (the open course this one adapts) is never copied: no text, figure or image from it goes into the repo or a slide, and it is never cited as an authority. The cover or the last slide of every deck carries the credit line from `CONTENT.META.adapted` in `build/src/80_content_core.js`, unchanged.
- Nielsen and Chuang is referred to by its NC anchors, never copied.
- Questions from `Student_Workbook`, `Instructor_Solutions`, exam questions and the exam plan never go on a slide.
- Titles follow `EE 5XX · Ch. N · <Title>` (Module 0 is `Ch. 0`). The footer is `EE 5XX · Quantum Computing`. The logo goes on the cover only.
- No commit or push until I ask.
