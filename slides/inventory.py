"""Write INVENTORY.md: one row per notes item (section, box, formula, example, figure, table) with its PDF page and source line."""
import re, subprocess, pathlib, unicodedata
here = pathlib.Path(__file__).parent                                   # slides/
root = here.parent                                                     # repository root
pdf = root / 'dist' / 'Lecture_Notes.pdf'                              # built lecture notes
KINDS = {'h2': 'Section', 'h3': 'Subsection', 'box': 'Box', 'eqbox': 'Formula', 'ex': 'Example', 'fig': 'Figure', 'table': 'Table'}

def norm(s):
    """Plain lowercase words, so a heading can be found in the PDF text."""
    s = re.sub(r'\$[^$]*\$', ' ', s)                                    # drop inline mathematics
    s = re.sub(r'<[^>]+>', ' ', s)                                     # drop tags
    s = unicodedata.normalize('NFKC', s).replace('\\', ' ')            # unify characters
    return ' '.join(re.findall(r'[a-z]{3,}', s.lower()))               # words of three letters or more

def pages():
    """Text of each PDF page, normalised."""
    n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout)[1])
    out = []
    for p in range(1, n + 1):                                          # one call per page keeps page boundaries exact
        t = subprocess.run(['pdftotext', '-f', str(p), '-l', str(p), '-layout', pdf, '-'], capture_output=True, text=True).stdout
        out.append(norm(t))
    return out

def field(line, key):
    """Value of key:'...' in one source line, unescaped."""
    m = re.search(key + r":'((?:[^'\\]|\\.)*)'", line)
    return m[1].replace("\\'", "'").replace('\\\\', '\\') if m else ''

def items(path):
    """Inventory items of one chapter file, in order, with source line numbers."""
    lines = path.read_text().splitlines()
    out, cur = [], None
    for i, ln in enumerate(lines, 1):
        m = re.match(r"\s*\{t:'(\w+)'", ln)
        if ln.lstrip().startswith('{svg:'):                            # a figure inside a figrow
            out.append(dict(kind='Figure', title=field(ln, 'cap'), line=i, steps=0)); continue
        if not m:
            if cur and re.match(r"\s*\['", ln): cur['steps'] += 1      # one row of a worked example
            continue
        t = m[1]; cur = None
        if t == 'h1': out.append(dict(kind='Chapter', title=(field(ln, 'num') + ' ' + field(ln, 'text')).strip(), line=i, steps=0)); continue
        if t not in KINDS: continue
        if t in ('h2', 'h3'): title = (field(ln, 'num') + ' ' + field(ln, 'text')).strip()
        elif t == 'table': title = ' / '.join(re.findall(r"'([^']*)'", ln.split('head:[')[1].split(']')[0])) if 'head:[' in ln else 'table'
        else: title = field(ln, 'hd') or field(ln, 'cap')
        kind = KINDS[t] + (f" ({field(ln, 'kind')})" if t == 'box' else '')
        cur = dict(kind=kind, title=title, line=i, steps=0); out.append(cur)
    return out

def locate(its, txt, start):
    """PDF page of each item: first page at or after the previous item that holds its words."""
    p = start
    for it in its:
        key = norm(it['title']).split()[:6]                            # first words of the heading
        it['page'] = None
        if not key: it['page'] = p + 1; continue
        k = ' '.join(key)
        for q in range(p, min(p + 8, len(txt))):                       # items run forward, a few pages at most
            if k in txt[q]: it['page'] = q + 1; p = q; break
        if it['page'] is None:                                         # fall back to the first three words
            k = ' '.join(key[:3])
            for q in range(p, min(p + 8, len(txt))):
                if k in txt[q]: it['page'] = q + 1; p = q; break
        if it['page'] is None: it['page'] = f'{p + 1}?'                # not found: the previous item's page, to be checked
    return p

def clean(s, n=90):
    """Short single-line title for the table."""
    s = re.sub(r'<[^>]+>', '', s).replace('|', '\\|').replace('\n', ' ')
    return s if len(s) <= n else s[:n - 1] + '…'

txt = pages()
rows, p = [], 8                                                        # pages 1-8 are the cover, contents and preface
for c in range(1, 7):
    its = items(root / 'notes' / 'src' / f'c{c}.js')
    first = next(k for k, it in enumerate(its) if it['kind'] == 'Chapter' and it['title'].startswith(str(c)))
    its = its[first:]                                                  # skip front matter held in c1.js
    p = locate(its, txt, p)
    rows.append((c, its))

md = ['# Notes inventory', '',
      'One row per item of the lecture notes (`dist/Lecture_Notes.pdf`, built from `notes/src/cN.js`). A deck is complete when every row of its chapter has at least one slide. Written by `inventory.py`; rerun it after the notes change.', '',
      'Page is the PDF page. Line is the line in `notes/src/cN.js`. Steps is the number of rows of a worked example or derivation. A page marked `?` was not found automatically and repeats the previous item\'s page: check it by hand.', '']
for c, its in rows:
    md += [f'## Chapter {c}', '', '| # | Kind | Item | Page | Line | Steps |', '| --- | --- | --- | --- | --- | --- |']
    for k, it in enumerate(its, 1):
        md.append(f"| {c}.{k} | {it['kind']} | {clean(it['title'])} | {it['page'] or '?'} | c{c}:{it['line']} | {it['steps'] or ''} |")
    md.append('')
(here / 'INVENTORY.md').write_text('\n'.join(md))
for c, its in rows:
    pg = [it['page'] for it in its if it['page']]
    print(c, len(its), 'items', 'pages', pg[0], pg[-1], 'unchecked', sum(1 for x in pg if str(x).endswith('?')))
