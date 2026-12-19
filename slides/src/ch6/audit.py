"""Recompute every number on the Ch. 6 slides and in the Ch. 6 figures and compare it with the value the slide states.
Run from slides/: ../../communication-systems/.venv/bin/python -B src/ch6/audit.py
Prints the failed checks and a count, then runs verify/notes_c6.py, which re-derives the notes' own numbers."""
import math, pathlib, re, subprocess, sys
from fractions import Fraction
import numpy as np

res = []                                                       # (name, ok)
def chk(name, stated, got, tol=1e-9):                          # compare numbers, vectors or matrices
    s, g = np.ravel(np.asarray(stated, complex)), np.ravel(np.asarray(got, complex))
    res.append((name, s.shape == g.shape and np.allclose(s, g, atol=tol, rtol=0)))
def tru(name, cond):                                           # a stated yes/no fact
    res.append((name, bool(cond)))
def rnd(name, stated, got, dec):                               # stated value is got rounded to dec decimals
    res.append((name, round(got, dec) == stated))
def inslides(name, *frags):                                    # the stated text is on a slide
    res.append((name, all(f in slides for f in frags)))

here = pathlib.Path(__file__).resolve().parent
figjs = (here.parent / 'c6.figs.js').read_text()               # figure code, for the parameters it draws
slides = ''.join(p.read_text() for p in sorted(here.glob('part*.body.html')))
s2 = np.sqrt(2)
I2 = np.eye(2); X = np.array([[0, 1], [1, 0]], complex); H = np.array([[1, 1], [1, -1]]) / s2
k0, k1 = np.array([1, 0], complex), np.array([0, 1], complex); km = (k0 - k1) / s2

def kron(*ms):
    out = np.eye(1)
    for m in ms: out = np.kron(out, m)
    return out
def on(U, k, n):                                               # one-qubit U on wire q_k of n qubits; q_{n-1} is the left factor
    ops = [I2] * n; ops[n - 1 - k] = U
    return kron(*ops)
def ctrl(U, c, t, n):                                          # U on q_t controlled by q_c
    M = np.zeros((2 ** n, 2 ** n), complex)
    for x in range(2 ** n):
        if (x >> c) & 1:
            for y in range(2 ** n):                            # apply U to bit t only
                if (y ^ x) & ~(1 << t) == 0: M[y, x] = U[(y >> t) & 1, (x >> t) & 1]
        else: M[x, x] = 1
    return M
def swap(a, b, n):
    M = np.zeros((2 ** n, 2 ** n))
    for x in range(2 ** n):
        ba, bb = (x >> a) & 1, (x >> b) & 1
        y = x & ~(1 << a) & ~(1 << b) | (bb << a) | (ba << b); M[y, x] = 1
    return M
def F(Q): return np.array([[np.exp(2j * np.pi * x * k / Q) for x in range(Q)] for k in range(Q)]) / np.sqrt(Q)
R = lambda k: np.diag([1, np.exp(2j * np.pi / 2 ** k)])

# ---- control characters (TeX \t, \r, \f, \b, \v swallowed by a non-raw string)
tru('no control characters in the parts', not re.search(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', slides))

# ---- 6.1 Example 6.1 and the three-cost slide
tru('Grover count pi/4 sqrt(1024) ~ 25, classical 512', round(np.pi / 4 * 32) == 25 and 1024 // 2 == 512)
rnd('pi/4 * 4000 ~ 3142', 3142, np.pi / 4 * 4000, 0)
rnd('1000 pi/15 ~ 209.4', 209.4, 1000 * np.pi / 15, 1)
rnd('crossing N ~ 4.4e4', 4.4, (np.pi / 4 * 4000 / 15) ** 2 / 1e4, 1)
rnd('W_Q at N=1024 ~ 1.0e5', 1.0, np.pi / 4 * 4000 * 32 / 1e5, 1)
rnd('W_C at N=1024 ~ 1.5e4', 1.5, 15 * 1024 / 1e4, 1)
rnd('ratio ~ 6.5', 6.5, (np.pi / 4 * 4000 * 32) / (15 * 1024), 1)
tru('six times worse: 25*4000 / (512*30) ~ 6.5', round(25 * 4000 / (512 * 30), 1) == 6.5)
tru('query factor about twenty: 512/25 = 20.5', round(512 / 25) == 20)
tru('4000/30 > 100', 4000 / 30 > 100)
inslides('slide numbers 6.1', '3142', '209.4', '4.4\\times10^{4}', '1.5\\times10^{4}', '6.5')

# ---- 6.2 kickback
for f in (0, 1):
    for x in (0, 1):
        Uf = np.zeros((4, 4))
        for xx in (0, 1):
            for y in (0, 1): Uf[2 * xx + (y ^ (f if xx == x else 0)), 2 * xx + y] = 1   # register x is the left factor
        v = np.kron([1 - x, x], km); chk(f'kickback f(x)={f} x={x}', (-1) ** f * v, Uf @ v)
chk('X|-> = -|->', -km, X @ km)
phi = 1 / 8
u = k1; U = np.diag([1, np.exp(2j * np.pi * phi)])            # |1> is an eigenstate with phase phi
st = ctrl(U, 1, 0, 2) @ np.kron((k0 + k1) / s2, u)           # control is the left factor (q1), target q0
chk('cU (|0>+|1>)|u> = (|0>+e|1>)|u>/sqrt2', np.kron((k0 + np.exp(2j * np.pi * phi) * k1) / s2, u), st)
p0 = abs((np.kron(H, I2) @ st)[1]) ** 2                         # control reads 0, target |1>
chk('P(0) = cos^2(pi phi)', np.cos(np.pi * phi) ** 2, p0)
rnd('P(0) at phi=1/8 ~ 0.854', 0.854, p0, 3)
tru('cos^2 22.5 deg', abs(np.cos(np.radians(22.5)) ** 2 - p0) < 1e-12)
n = 4                                                            # last Hadamard layer: <0^n| H^n sum (-1)^f |x> = mean sign
fx = np.array([1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0])
v = (-1.0) ** fx / 2 ** (n / 2)
chk('<0|H^n ...> = 2^-n sum (-1)^f', np.sum((-1.0) ** fx) / 2 ** n, (kron(*[H] * n) @ v)[0])

# ---- 6.3 Deutsch, Deutsch-Jozsa
for f0 in (0, 1):
    for f1 in (0, 1):
        q = np.array([(-1) ** f0, (-1) ** f1]) / s2; out = H @ q
        b = f0 ^ f1; tru(f'Deutsch f=({f0},{f1}) reads f0 xor f1', np.isclose(abs(out[b]), 1))
def dj_amp(fv):                                                  # amplitudes after H^n U_f H^n on |0^n>|->
    n = int(np.log2(len(fv))); return kron(*[H] * n) @ ((-1.0) ** np.asarray(fv) / np.sqrt(len(fv)))
xs = np.arange(8)
bit = lambda x, i: (x >> i) & 1
sgn = {'parity': [bit(x, 0) ^ bit(x, 1) ^ bit(x, 2) for x in xs], 'top bit': [bit(x, 2) for x in xs]}
tru('signs table parity row + - - + - + + -', ''.join('+-'[v] for v in sgn['parity']) == '+--+-++-')
tru('signs table top-bit row + + + + - - - -', ''.join('+-'[v] for v in sgn['top bit']) == '++++----')
inslides('signs rows on slide', '+ − − + − + + −', '+ + + + − − − −')
for name, fv in [('const0', [0] * 8), ('const1', [1] * 8), ('parity', sgn['parity']), ('top', sgn['top bit'])]:
    chk(f'mean sign {name} = a_0', np.mean((-1.0) ** np.array(fv)), dj_amp(fv)[0])
fv = [bit(x, 0) ^ bit(x, 2) for x in xs]                         # Example 6.2
a = dj_amp(fv); chk('Ex6.2 a_101 = 1, others 0', np.eye(8)[5], a)
fv = [bit(x, 0) ^ bit(x, 1) for x in xs]
tru('Ex6.2 error: f=x0^x1 reads 011', int(np.argmax(abs(dj_amp(fv)))) == 0b011)
fv = [1] * 6 + [0] * 10                                          # promise box: six ones among sixteen
a0 = dj_amp(fv)[0]; chk('promise box amplitude 0.25', 0.25, a0); chk('promise box probability 0.0625', 0.0625, a0 ** 2)
k = 1 + math.ceil(math.log2(1e6)); tru('k = 21 for 1e-6', k == 21)
rnd('k >= 20.93', 20.93, 1 + math.log2(1e6), 2)
tru('2^9+1 = 513', 2 ** 9 + 1 == 513)
rnd('2^-20 ~ 9.5e-7', 9.5, 2 ** -20 / 1e-7, 1); tru('2^-20 < 1e-6 < 2^-19', 2 ** -20 < 1e-6 < 2 ** -19)
rnd('n=30 exact count 5.4e8', 5.4, (2 ** 29 + 1) / 1e8, 1)

# ---- 6.4 the transform
rnd('135 deg per step for F8|3>', 135, 3 * 45, 0)
tru('figure: F8|3> phases 2 pi 3 k / 8', '2*PI*3*j/8' in figjs)
chk('F2 = H', H, F(2))
chk('F_Q|0> uniform', np.ones(8) / np.sqrt(8), F(8)[:, 0])
chk('Ex6.4 F4|1> = (1,i,-1,-i)/2', np.array([1, 1j, -1, -1j]) / 2, F(4)[:, 1])
chk('Ex6.4 F4|3> = (1,-i,-1,i)/2', np.array([1, -1j, -1, 1j]) / 2, F(4)[:, 3])
chk('Ex6.4 <F1|F3> = 0', 0, np.vdot(F(4)[:, 1], F(4)[:, 3]))
chk('Ex6.4 error: sum without conjugate = 4', 4, np.sum([(1j) ** k * (-1j) ** k for k in range(4)]))
chk('Ex6.4 F4|0>, F4|2>', [np.ones(4) / 2, np.array([1, -1, 1, -1]) / 2], [F(4)[:, 0], F(4)[:, 2]])
gates = lambda n: n * (n + 1) // 2
tru('gate count n=10: 55, 5 swaps; n=3: 6', gates(10) == 55 and 10 // 2 == 5 and gates(3) == 6)
rnd('smallest rotation 2pi/1024 ~ 0.35 deg (a third of a degree)', 0.35, 360 / 1024, 2)
tru('8x8 matrix has 64 entries', 8 * 8 == 64)
# the drawn three-qubit circuit, q0 on top: H q2, R2 q1->q2, R3 q0->q2, H q1, R2 q0->q1, H q0, swap q0 q2
Cq = swap(0, 2, 3) @ on(H, 0, 3) @ ctrl(R(2), 0, 1, 3) @ on(H, 1, 3) @ ctrl(R(3), 0, 2, 3) @ ctrl(R(2), 1, 2, 3) @ on(H, 2, 3)
chk('drawn QFT circuit equals F8', F(8), Cq)
tru('figure qftcirc has that gate list', "{cg:`${it('R')}${sub('2')}`,c:1,w:2" in figjs and "{cg:`${it('R')}${sub('3')}`,c:0,w:2" in figjs and "{sw:[0,2]}" in figjs)
inp = (np.eye(8)[1] + np.eye(8)[5]) / s2; out = F(8) @ inp      # Example 6.5
chk('Ex6.5 P even = 1/4, odd = 0', [0.25 if k % 2 == 0 else 0 for k in range(8)], abs(out) ** 2)
chk('Ex6.5 a_k = 1/4 e^{2pi i k/8}(1+(-1)^k)', [0.25 * np.exp(2j * np.pi * k / 8) * (1 + (-1) ** k) for k in range(8)], out)
tru('Ex6.5 error: adding probabilities gives 1/8', np.allclose(0.5 * abs(F(8)[:, 1]) ** 2 + 0.5 * abs(F(8)[:, 5]) ** 2, 1 / 8))

# ---- 6.5 phase estimation
def qpe_drawn(phi, t):                                           # simulate the drawn circuit: control j applies U^(2^j), then F^dagger
    n = t + 1; U = np.diag([1, np.exp(2j * np.pi * phi)])        # eigenstate |1> on wire q_t (the bottom wire): ket |u>|y>
    v = np.zeros(2 ** n, complex); v[1 << t] = 1
    for j in range(t): v = on(H, j, n) @ v                       # counting qubit j is q_j, j-th wire from the top
    for j in range(t): v = ctrl(np.linalg.matrix_power(U, 2 ** j), j, t, n) @ v
    v = np.kron(I2, F(2 ** t).conj().T) @ v                      # inverse transform on the counting factor (right)
    return np.array([abs(v[(1 << t) + y]) ** 2 for y in range(2 ** t)])
def Pf(phi, t, y):
    Q = 2 ** t; d = phi - y / Q
    return 1.0 if abs(d - round(d)) < 1e-12 else math.sin(math.pi * Q * d) ** 2 / (Q * Q * math.sin(math.pi * d) ** 2)
chk('drawn QPE, phi = 3/8: reading 3 certain', np.eye(8)[3], qpe_drawn(3 / 8, 3))
chk('drawn QPE, phi = 0.3 matches P(y) formula', [Pf(0.3, 3, y) for y in range(8)], qpe_drawn(0.3, 3))
tru('figure qpecirc: control j to U^(2^j)', "{cg:it('U'),c:0,w:3" in figjs and "c:1,w:3" in figjs and "c:2,w:3" in figjs)
tru('figure qpecirc: |u> on the bottom wire', "wires:[ket('0'),ket('0'),ket('0'),ket(it('u'))]" in figjs)
tru('figure kick: target |-> on the top wire', "FIG.kick = () => one({wires:[ket('−'),ket(it('x'))]" in figjs)
tru('figure eigen: target |u> on top, control below', "wires:[ket(it('u')),ket('+')]" in figjs and "{cg:it('U'),c:1,w:0}" in figjs)
tru('figure deutsch: target |1> on top, H and reading on the query wire', "wires:[ket('1'),ket('0')]" in figjs and "[{g:it('H'),w:1}],[{m:'',w:1}]" in figjs)
rnd('4/pi^2 ~ 0.405', 0.405, 4 / math.pi ** 2, 3); rnd('8/pi^2 ~ 0.811', 0.811, 8 / math.pi ** 2, 3)
worst = min(Pf(p, t, round(2 ** t * p) % 2 ** t) for t in (3, 6, 10) for p in np.linspace(0, 1, 2001))
tru('nearest reading never below 4/pi^2', worst >= 4 / math.pi ** 2 - 1e-9)
P2, P3 = Pf(0.3, 3, 2), Pf(0.3, 3, 3)
rnd('Ex6.6 sin 0.4pi ~ 0.9511', 0.9511, math.sin(0.4 * math.pi), 4); rnd('sin 0.05pi ~ 0.1564', 0.1564, math.sin(0.05 * math.pi), 4)
rnd('sin 0.075pi ~ 0.2334', 0.2334, math.sin(0.075 * math.pi), 4)
rnd('(0.9511/0.1564)^2 ~ 36.96', 36.96, (math.sin(0.4 * math.pi) / math.sin(0.05 * math.pi)) ** 2, 2)
rnd('P(2) ~ 0.578', 0.578, P2, 3); rnd('P(3) ~ 0.259', 0.259, P3, 3)
rnd('P(2)+P(3) ~ 0.837', 0.837, P2 + P3, 3); rnd('rest ~ 0.163', 0.163, 1 - P2 - P3, 3)
tru('delta_2 = 0.05, delta_3 = -0.075', np.isclose(0.3 - 2 / 8, 0.05) and np.isclose(0.3 - 3 / 8, -0.075))
rnd('fig qpedist: t=6 peak 0.875', 0.875, max(Pf(0.3, 6, y) for y in range(64)), 3)
tru('fig qpedist frame reaches 1.3 > 0.875', 'yr=[0,1.3]' in figjs)
tru('2^t - 1 = 1023 at t=10', 2 ** 10 - 1 == 1023 and sum(2 ** j for j in range(10)) == 1023)
rnd('55/(1023*500) ~ 1.1e-4', 1.1, 55 / (1023 * 500) / 1e-4, 1)
tru('t formula: eps=1/2 halving adds about one', math.ceil(math.log2(2 + 1 / (2 * 0.01))) == 6)
th = math.radians(7.2); rnd('Ex6.7 sin^2 7.2 deg ~ 0.01571', 0.01571, math.sin(th) ** 2, 5)
rnd('Ex6.7 M estimate ~ 32.2', 32.2, 2048 * math.sin(th) ** 2, 1)
th = math.asin(math.sqrt(32 / 2048)); rnd('theta ~ 7.18 deg', 7.18, math.degrees(th), 2)
tru('sqrt(32/2048) = 0.125', math.isclose(math.sqrt(32 / 2048), 0.125))
rnd('2 theta ~ 14.36', 14.36, 2 * math.degrees(th), 2)
rnd('r* ~ 5.77', 5.77, 90 / (2 * math.degrees(th)) - 0.5, 2)
rnd('13 theta ~ 93.3 deg', 93.3, 13 * math.degrees(th), 1); rnd('P(6) ~ 0.997', 0.997, math.sin(13 * th) ** 2, 3)
tru('P(6) > P(5)', math.sin(13 * th) ** 2 > math.sin(11 * th) ** 2)
rnd('error: pi/4 sqrt 2048 ~ 36', 36, math.pi / 4 * math.sqrt(2048), 0)
G = np.array([[np.cos(2 * th), -np.sin(2 * th)], [np.sin(2 * th), np.cos(2 * th)]])
chk('Grover rotation eigenvalues e^{+-2i theta}', sorted(np.angle(np.linalg.eigvals(G))), [-2 * th, 2 * th])

# ---- 6.6 order finding
def order(a, N):
    r, x = 1, a % N
    while x != 1: x = x * a % N; r += 1
    return r
tru('2 mod 15 has order 4; powers 1,2,4,8', order(2, 15) == 4 and [pow(2, k, 15) for k in range(5)] == [1, 2, 4, 8, 1])
N, a, r = 15, 2, 4                                               # eigenphases of U_a on the cycle
m = 4; dim = 2 ** m
Ua = np.zeros((dim, dim))
for y in range(dim): Ua[(a * y) % N if y < N else y, y] = 1
tru('U_a is a permutation (unitary)', np.allclose(Ua.T @ Ua, np.eye(dim)))
us = [sum(np.exp(-2j * np.pi * s * k / r) * np.eye(dim)[pow(a, k, N)] for k in range(r)) / np.sqrt(r) for s in range(r)]
for s in range(r): chk(f'U_a|u_{s}> = e^(2 pi i {s}/4)|u_s>', np.exp(2j * np.pi * s / r) * us[s], Ua @ us[s])
chk('sum_s |u_s>/sqrt r = |1>', np.eye(dim)[1], sum(us) / np.sqrt(r))
tru('fig orderfig marks k = 0,4,8,12 and r = 4', 'k%4===0' in figjs and '(x*2)%15' in figjs)
tru('U_a^(2^j) = U_(a^(2^j) mod N)', all(np.allclose(np.linalg.matrix_power(Ua, 2 ** j), np.eye(dim)[[pow(a, 2 ** j, N) * y % N if y < N else y for y in range(dim)]].T) for j in range(4)))
L = 2048; rnd('arithmetic / transform at 2048 bits ~ 2000 (4L^3/(2L)^2 = L)', 2048, 4 * L ** 3 / (2 * L) ** 2, 0)
tru('fig costfig curves 4L^3 and (2L)^2', 'Math.log10(4)' in figjs and '2*Math.log10(2*l)' in figjs)
def cf(p, q):
    out = []
    while q: out.append(p // q); p, q = q, p % q
    return out
tru('427/512 = [0;1,5,42,2]', cf(427, 512) == [0, 1, 5, 42, 2])
tru('Euclid steps 512=1*427+85, 427=5*85+2, 85=42*2+1', 512 == 427 + 85 and 427 == 5 * 85 + 2 and 85 == 42 * 2 + 1)
def convs(c):
    h0, h1, k0_, k1_ = 0, 1, 1, 0; out = []
    for ai in c: h0, h1 = h1, ai * h1 + h0; k0_, k1_ = k1_, ai * k1_ + k0_; out.append(Fraction(h1, k1_) if k1_ else None)
    return out
cv = convs(cf(427, 512)); tru('convergents 0/1,1/1,5/6,211/253,427/512', [(f.numerator, f.denominator) for f in cv] == [(0, 1), (1, 1), (5, 6), (211, 253), (427, 512)])
rnd('427/512 = 0.833984', 0.833984, 427 / 512, 6); rnd('5/6 = 0.833333', 0.833333, 5 / 6, 6)
rnd('miss 0.00065', 0.00065, 427 / 512 - 5 / 6, 5); rnd('1/2Q = 0.00098', 0.00098, 1 / 1024, 5)
tru('Q = 512 > N^2 = 441', 512 > 21 ** 2)
tru('order of 2 mod 21 is 6, 64 = 3*21+1', order(2, 21) == 6 and 64 == 3 * 21 + 1)
tru('N=pq: at least half of the bases succeed (15, 21, 35)', all(sum(1 for b in range(2, n) if math.gcd(b, n) == 1 and order(b, n) % 2 == 0 and pow(b, order(b, n) // 2, n) != n - 1) / sum(1 for b in range(1, n) if math.gcd(b, n) == 1) >= 0.5 for n in (15, 21, 35)))

# ---- 6.7 factoring
tru('Ex6.9 order of 2 mod 35 is 12, 2^6 = 29', order(2, 35) == 12 and pow(2, 6, 35) == 29 and 64 == 35 + 29)
tru('Ex6.9 gcd(28,35)=7, gcd(30,35)=5, 35=28+7, 28=4*7, 35=30+5, 30=6*5', math.gcd(28, 35) == 7 and math.gcd(30, 35) == 5)
tru('Ex6.9 4095 = 117*35, gcd 35', 2 ** 12 - 1 == 4095 == 117 * 35 and math.gcd(4095, 35) == 35)
tru('Ex6.10 gcd(3,15)=3, gcd(5,15)=5', math.gcd(3, 15) == 3 and math.gcd(5, 15) == 5)
tru('Ex6.10 14^2 = 196 = 13*15+1, order 2, 14 = -1', 196 == 13 * 15 + 1 and order(14, 15) == 2)
tru('Ex6.10 gcd(13,15)=1, gcd(15,15)=15', math.gcd(13, 15) == 1 and math.gcd(15, 15) == 15)
cop = [b for b in range(1, 15) if math.gcd(b, 15) == 1]
useless = [b for b in cop if order(b, 15) % 2 == 1 or pow(b, order(b, 15) // 2, 15) == 14]
tru('Ex6.10 eight coprime, two useless (1: odd order; 14: half power -1)', len(cop) == 8 and useless == [1, 14] and order(1, 15) % 2 == 1)
tru('gcd proper for N=15, a=2', 1 < math.gcd(pow(2, 2) - 1, 15) < 15)

slide_numbers = ['513', '21', '0.854', '0.578', '0.259', '0.837', '0.163', '0.997', '5.77', '7.18', '32.2', '427', '0.00065', '0.00098', '4095', '117', '0.0625', '0.25', '1023', '55', '20.93', '9.5\\times10^{-7}', '5.4\\times10^{8}']
for x in slide_numbers: inslides(f'number {x} on a slide', x)

bad = [n for n, ok in res if not ok]
for n in bad: print('FAIL', n)
print(f'{len(res) - len(bad)} passed, {len(bad)} failed')
root = here.parents[2]
r = subprocess.run([sys.executable, '-B', str(root / 'verify' / 'notes_c6.py')], capture_output=True, text=True, cwd=root)
print('verify/notes_c6.py:', r.stdout.strip().splitlines()[-1])
