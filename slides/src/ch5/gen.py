"""Write the Ch. 5 slide parts (part1..part9.body.html) from the slide list in slides_c5.py.

Run from slides/:  python3 src/ch5/gen.py
Inline mathematics is written $...$ and display mathematics through M(); both are escaped here.
Every content slide's aside ends with [inv a, b], the INVENTORY.md rows it covers."""
import pathlib, re, sys
here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here))

CRUMB = 'EE 5XX &nbsp;|&nbsp; Ch. 5 &nbsp;|&nbsp; Circuits and Protocols'
RULE = ('<svg class="rule" width="1664" height="8" aria-label="Title rule"><rect y="3" width="1664" height="2" '
        'fill="#D5D9E6"/><rect width="180" height="8" fill="#C8102E"/></svg>')

def esc(t):                                                   # escape TeX for HTML
    return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

def tx(s):                                                    # $...$ in running text -> KaTeX spans
    return re.sub(r'\$(.+?)\$', lambda m: f'<span class="m">{esc(m.group(1))}</span>', s)

def M(tex, fs=44, st=''):                                     # display formula
    return f'<div class="M" style="font-size:{fs}px;margin:0;{st}">{esc(tex)}</div>'

def F(f):                                                     # fragment class
    return ' f' if f else ''

def li(s, f=True, fs=None, st=''):                            # square-bullet line
    st = ('align-items:flex-start;' if '$' in s else '') + (st.rstrip(';') + ';' if st else '')
    if fs: st += f'font-size:{fs}px;'
    st = f' style="{st}"' if st else ''
    return f'<p class="li{F(f)}"{st}><span class="sq">■</span><span>{tx(s)}</span></p>'

def p(s, f=True, fs=36, cls='lead', st=''):                   # paragraph
    return f'<p class="{cls}{F(f)}" style="font-size:{fs}px;{st}">{tx(s)}</p>'

def box(tab, body, kind='', f=True, st='', fs=None):          # tagged box; body is a list of paragraphs or html
    tabst = ' style="background:#C8102E"' if kind == 'red' else ''
    bst = ' style="border-color:#C8102E;background:#FCF3F4"' if kind == 'red' else ''
    cls = 'tbox' + (' green' if kind == 'green' else '') + F(f)
    if isinstance(body, str): body = [body]
    ps = ''.join(b if b.startswith(('<p', '<div')) else
                 f'<p style="{"margin-top:12px;" if i else ""}{f"font-size:{fs}px;" if fs else ""}">{tx(b)}</p>'
                 for i, b in enumerate(body))
    return (f'<div class="{cls}" style="{st}"><p class="tab"{tabst}>{tab}</p>'
            f'<div class="tbody"{bst}>{ps}</div></div>')

def given(g, find, f=False, st=''):                          # Given / Find box of a worked example
    return box('Given', [g, f'<p style="margin-top:16px"><b>Find:</b> {tx(find)}</p>'], f=f, st=st)

def step(n, ann, tex=None, after=None, f=True, fs=42, st='margin-top:26px'):  # numbered step
    a = f'<p class="ann" style="margin-bottom:6px">{tx(ann)}</p>' if ann else ''
    e = M(tex, fs) if tex else ''
    b = f'<p class="ann" style="margin-top:6px">{tx(after)}</p>' if after else ''
    return f'<div class="nstep{F(f)}" style="{st}"><span class="n">{n}</span><div>{a}{e}{b}</div></div>'

def result(tex, fs=46, f=True, st=''):                        # boxed result formula
    return f'<div class="result M{F(f)}" style="font-size:{fs}px;margin:0;padding:18px 40px;{st}">{esc(tex)}</div>'

def card(h, body, f=True, kind='', fs=30):                    # card with a heading
    kind = '' if kind == 'green' else kind                      # no green card style; plain card
    body = body if isinstance(body, list) else [body]
    inner = ''.join(b if b.startswith(('<p', '<div')) else f'<p class="lead" style="font-size:{fs}px;margin-top:6px">{tx(b)}</p>' for b in body)
    return f'<div class="card{" " + kind if kind else ""}{F(f)}"><h3>{tx(h)}</h3>{inner}</div>'

def grid(cols, *items, gap=48, al='start', st=''):            # grid of columns
    return (f'<div style="display:grid;grid-template-columns:{cols};gap:{gap}px;align-items:{al};{st}">'
            + ''.join(f'<div>{i}</div>' if not i.startswith('<div') else i for i in items) + '</div>')

def col(*items):                                              # one column of stacked items
    return '<div>' + ''.join(items) + '</div>'

def fig(name, w, h, vw, vh, label, st=''):                    # figure placeholder filled by c5.figs.js
    return (f'<svg data-fig="{name}" style="flex:none;display:block;{st}" width="{w}" height="{h}" '
            f'viewBox="0 0 {vw} {vh}" aria-label="{label}"></svg>')

def table(head, rows, fs=34, st=''):                          # ruled table
    h = ''.join(f'<th>{tx(c)}</th>' for c in head)
    r = ''.join('<tr>' + ''.join(f'<td>{tx(c)}</td>' for c in row) + '</tr>' for row in rows)
    return (f'<table class="tbl" style="font-size:{fs}px;line-height:1.5;background:#FFFFFF;{st}">'
            f'<thead><tr>{h}</tr></thead><tbody>{r}</tbody></table>')

def slide(eb, title, body, aside, pg, st=''):                 # one content slide
    return (f'<section class="slide" data-p="{pg}">\n <div class="hd"><div class="crumb"><p>{CRUMB}</p>'
            f'<p class="eb">{eb}</p></div><h2>{title}</h2>{RULE}</div>\n'
            f' <div class="stage" style="{st}">\n  {body}\n </div>\n <aside>{tx(aside)}</aside>\n</section>\n')

def opener(n, title, chips, aside, pg):                       # section opener
    gv = ''.join(f'<span class="gv">{tx(c)}</span>' for c in chips)
    return (f'<section class="slide dark" data-p="{pg}">\n <div class="hd"><p class="eb" style="display:none">{title}</p></div>\n'
            f' <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">\n  <div>\n'
            f'   <p class="op-eb">CHAPTER 5 &nbsp;•&nbsp; Circuits and Protocols</p>\n'
            f'   <svg width="180" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 48px"><rect width="180" height="8" fill="#C8102E"/></svg>\n'
            f'   <p class="op-n">Section {n}</p>\n   <p class="op-t" style="margin-top:20px">{title}</p>\n'
            f'   <div class="gvs" style="margin-top:44px">{gv}</div>\n  </div>\n  <p class="bignum">{n.split(".")[-1]}</p>\n </div>\n'
            f' <aside>{aside}</aside>\n</section>\n')

def summary(eb, title, sub, body, aside, pg):                 # summary slide (tinted)
    return (f'<section class="slide dark" data-p="{pg}">\n <div class="hd"><div class="crumb"><p>{CRUMB}</p>'
            f'<p class="eb">{eb}</p></div><h2>{title}</h2><p class="st">{sub}</p>{RULE}</div>\n'
            f' <div class="stage">\n  {body}\n </div>\n <aside>{tx(aside)}</aside>\n</section>\n')

if __name__ == '__main__':
    import slides_c5 as S
    for old in here.glob('part*.body.html'): old.unlink()
    for i, part in enumerate(S.PARTS, 1):
        (here / f'part{i}.body.html').write_text(''.join(part))
    print(len(S.PARTS), 'parts,', sum(len(p) for p in S.PARTS), 'slides')
