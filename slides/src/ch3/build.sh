#!/bin/sh
# Build the Ch. 3 deck from slides/: parts, joined body, HTML deck, previews and the converted deck.
set -e
python3 src/ch3/gen.py
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch3/part*.body.html > src/c3.body.html
python3 assemble.py src/c3 "EE 5XX · Ch. 3"
python3 inline.py out/c3.html
./prev.sh c3
rm -rf ${TMPDIR:-/tmp}/deckc3
python3 conv/build_slides.py ${TMPDIR:-/tmp}/deckc3 --deck out/c3.html --title "EE 5XX · Ch. 3 · Mixed States and Entanglement" --prefix c3 --svgpath --theme tedu --light --acad --foot "EE 5XX · Quantum Computing"
