#!/bin/sh
# List content that crosses y = 920 or the right margin in the converted Ch. 3 deck (after conv_sheets.sh).
P=${TMPDIR:-/tmp}/prevc3
cat > $P/ovf.js <<'JS'
addEventListener('load',()=>setTimeout(()=>{const out=[];
document.querySelectorAll('body>section').forEach((s,i)=>{const r0=s.getBoundingClientRect();
 s.querySelectorAll('*').forEach(e=>{const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own&&!/^(IMG|svg|TABLE)$/i.test(e.tagName))return;if(e.closest('svg')&&e.tagName!=='svg')return;const r=e.getBoundingClientRect();
  if(!r.width||!r.height)return;const b=r.bottom-r0.top, rt=r.right-r0.left, t=(e.textContent||'').trim().slice(0,40);
  if(/Quantum Computing|^\d+ \/ \d+$/.test(t))return;
  if(b>922&&r.top-r0.top<1000)out.push(`${i+1} bottom ${Math.round(b)} ${e.tagName} ${t}`);
  if(rt>1858)out.push(`${i+1} right ${Math.round(rt)} ${e.tagName} ${t}`);});});
document.querySelectorAll('body>section').forEach((s,i)=>{s.querySelectorAll('img,svg').forEach(e=>{if(e.closest('svg')&&e.tagName!=='svg'&&e.tagName!=='SVG')return;const c=e.parentElement&&e.parentElement.closest('div,p');if(!c)return;const r=e.getBoundingClientRect(),q=c.getBoundingClientRect();if(r.width&&r.right>q.right+8)out.push(`${i+1} inbox ${Math.round(r.right-q.right)}px past its box`);});});
const p=document.createElement('pre');p.id='res';p.textContent=out.join('\n')||'none';document.body.prepend(p);},3000));
JS
sed 's|</head>|<script src="ovf.js"></script></head>|' $P/index.html > $P/ovf.html
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=15000 --window-size=1920,1080 --dump-dom "file://$P/ovf.html" 2>/dev/null | python3 -c "import sys,re,html;d=sys.stdin.read();m=re.search(r'<pre id=.res.>(.*?)</pre>',d,re.S);print(html.unescape(m.group(1)) if m else 'no result')"
