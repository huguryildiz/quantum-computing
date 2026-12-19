"""Shared names and helpers of the Ch. 6 slide lists (s1.py ... s5.py)."""
from gen import *

S60 = 'Quantum Algorithms'
S61 = 'The Query Model and Complexity Classes'
S62 = 'Phase Kickback'
S63 = 'Deutsch and Deutsch–Jozsa'
S64 = 'The Quantum Fourier Transform'
S65 = 'Phase Estimation'
S66 = 'Order Finding'
S67 = 'Factoring and Period Finding'
S69 = 'Summary'


def D(tex, fs=40, st='margin:14px 0'):                       # display formula inside a box or card
    return f'<div class="M" style="font-size:{fs}px;{st}">{esc(tex)}</div>'


def err(body, tab='Common error', st='', fs=None):            # red common-error box
    return box(tab, body, kind='red', st=st, fs=fs)


def chk(body, st=''):                                         # check step
    return step('✓', body, st=st)


def ok(tab, body, st='margin-top:30px', fs=34):               # green box
    return box(tab, body, kind='green', st=st, fs=fs)
