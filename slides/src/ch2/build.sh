#!/bin/sh
# Build the Ch. 2 deck from slides/: parts, joined body, HTML deck, previews and the converted deck.
set -e
python3 src/ch2/gen.py
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch2/part*.body.html > src/c2.body.html
python3 assemble.py src/c2 "EE 5XX · Ch. 2"
python3 inline.py out/c2.html
./prev.sh c2
rm -rf ${TMPDIR:-/tmp}/deckc2
python3 conv/build_slides.py ${TMPDIR:-/tmp}/deckc2 --deck out/c2.html --title "EE 5XX · Ch. 2 · States, Measurement and Dynamics" --prefix c2 --svgpath --theme tedu --light --acad --foot "EE 5XX · Quantum Computing"
