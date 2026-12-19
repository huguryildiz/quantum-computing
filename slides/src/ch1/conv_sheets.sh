#!/bin/sh
# Contact sheets of the converted Ch. 1 deck (conv/preview.py output), 3x3 per sheet: conv_sheets.sh
T=${TMPDIR:-/tmp}; P=$T/prevc1; rm -rf $P
python3 conv/preview.py $T/deckc1 $P >/dev/null
# one page per slide when printed
sed -i '' 's|</style></head>|@page{size:1920px 1080px;margin:0} body{background:#fff} body>section{margin:0!important;break-after:page}</style></head>|' $P/index.html
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=20000 --print-to-pdf=$P/deck.pdf "file://$P/index.html" >/dev/null 2>&1
N=$(pdfinfo $P/deck.pdf | awk '/Pages/{print $2}')
i=1; while [ $i -le $N ]; do j=$((i+8)); [ $j -gt $N ] && j=$N
 pdftoppm -r 24 -f $i -l $j -png $P/deck.pdf $P/m >/dev/null
 H="<html><body style='margin:0;background:#555;display:grid;grid-template-columns:repeat(3,640px);gap:0'>"
 for f in $(ls $P/m-*.png | sort); do n=$(basename $f .png | sed 's/m-0*//'); H="$H<div style='position:relative'><img src='$f' width=640 height=360><div style='position:absolute;left:0;right:0;top:307px;border-top:1px dashed #f0f'></div><b style='position:absolute;left:4px;top:2px;background:#0ff;font:16px sans-serif'>$n</b></div>"; done
 echo "$H</body></html>" > $P/sheet.html
 "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars --window-size=1920,1080 --screenshot=$P/csheet_$i.png "file://$P/sheet.html" >/dev/null 2>&1
 rm $P/m-*.png; echo $P/csheet_$i.png; i=$((j+1)); done
