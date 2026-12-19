#!/bin/sh
# Build the Ch. 6 deck from slides/: parts, joined body, HTML deck, previews and the converted deck.
set -e
python3 src/ch6/gen.py
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch6/part*.body.html > src/c6.body.html
python3 assemble.py src/c6 "EE 5XX · Ch. 6"
python3 inline.py out/c6.html
./prev.sh c6
rm -rf ${TMPDIR:-/tmp}/deckc6
python3 conv/build_slides.py ${TMPDIR:-/tmp}/deckc6 --deck out/c6.html --title "EE 5XX · Ch. 6 · Quantum Algorithms" --prefix c6 --svgpath --theme tedu --light --acad --foot "EE 5XX · Quantum Computing"
