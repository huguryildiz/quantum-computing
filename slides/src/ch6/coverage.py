"""Measure the two coverage targets of the Ch. 6 deck from the [inv ...] tags in the slide asides.
Run from slides/: python3 src/ch5/coverage.py"""
import re, pathlib
here = pathlib.Path(__file__).parent
html = ''.join(p.read_text() for p in sorted(here.glob('part*.body.html')))
slides = re.findall(r'<section class="([^"]*)"[^>]*>(.*?)</section>', html, re.S)
inv = re.search(r'## Chapter 6\n(.*?)(?:\n## |\Z)', (here.parent.parent / 'INVENTORY.md').read_text(), re.S).group(1)
rows = re.findall(r'^\| (6\.\d+) \|', inv, re.M)                       # every Chapter 6 row
kinds, hit = {}, {r: [] for r in rows}
content = mapped = 0
for i, (cls, body) in enumerate(slides, 1):
    if 'cover' in cls: k = 'cover'
    elif 'op-n' in body: k = 'opener'
    elif '>Contents<' in body: k = 'contents'
    elif 'dark' in cls: k = 'summary'
    else: k = 'content'
    kinds[k] = kinds.get(k, 0) + 1
    m = re.search(r'\[inv ([\d., ]+)\]', body)
    ids = [x.strip() for x in m.group(1).split(',')] if m else []
    for r in ids:
        assert r in hit, f'slide {i}: unknown row {r}'
        hit[r].append(i)
    if k == 'content':
        content += 1; mapped += bool(ids)
        if not ids: print(f'content slide {i} maps to no row')
print(len(slides), 'slides:', kinds)
print(f'content slides mapped to a row: {mapped}/{content} = {100*mapped/content:.1f} % (target 75 %)')
miss = [r for r in rows if not hit[r]]
print(f'inventory rows with a slide: {len(rows)-len(miss)}/{len(rows)}', '(missing: ' + ', '.join(miss) + ')' if miss else '(all)')
if __import__('sys').argv[1:] == ['--table']:
    for r in rows: print(f'| {r} | {", ".join(map(str, hit[r]))} |')
