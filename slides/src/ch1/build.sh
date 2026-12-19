#!/bin/sh
# Build the Ch. 1 deck from slides/: parts, joined body, HTML deck, previews and the converted deck.
set -e
python3 src/ch1/gen.py
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch1/part*.body.html > src/c1.body.html
python3 assemble.py src/c1 "EE 5XX · Ch. 1"
python3 inline.py out/c1.html
./prev.sh c1
python3 conv/build_slides.py ${TMPDIR:-/tmp}/deckc1 --deck out/c1.html --title "EE 5XX · Ch. 1 · The Mathematics of Quantum States" --prefix c1 --svgpath --theme tedu --light --acad --foot "EE 5XX · Quantum Computing"
