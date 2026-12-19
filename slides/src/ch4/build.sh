#!/bin/sh
# Build the Ch. 4 deck from slides/: parts, joined body, HTML deck, previews and the converted deck.
set -e
python3 src/ch4/gen.py
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch4/part*.body.html > src/c4.body.html
python3 assemble.py src/c4 "EE 5XX · Ch. 4"
python3 inline.py out/c4.html
./prev.sh c4
rm -rf ${TMPDIR:-/tmp}/deckc4
python3 conv/build_slides.py ${TMPDIR:-/tmp}/deckc4 --deck out/c4.html --title "EE 5XX · Ch. 4 · The Bloch Sphere and Quantum Gates" --prefix c4 --svgpath --theme tedu --light --acad --foot "EE 5XX · Quantum Computing"
