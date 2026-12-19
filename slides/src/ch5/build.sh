#!/bin/sh
# Build the Ch. 5 deck from slides/: parts, joined body, HTML deck, previews and the converted deck.
set -e
python3 src/ch5/gen.py
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch5/part*.body.html > src/c5.body.html
python3 assemble.py src/c5 "EE 5XX · Ch. 5"
python3 inline.py out/c5.html
./prev.sh c5
rm -rf ${TMPDIR:-/tmp}/deckc5
python3 conv/build_slides.py ${TMPDIR:-/tmp}/deckc5 --deck out/c5.html --title "EE 5XX · Ch. 5 · Circuits and Protocols" --prefix c5 --svgpath --theme tedu --light --acad --foot "EE 5XX · Quantum Computing"
