"""Recompute every number on the Ch. 5 slides and in the Ch. 5 figures and compare it with the value the slide states.
Run from slides/: ../../communication-systems/.venv/bin/python -B src/ch5/audit.py
Prints the failed checks and a count, then runs verify/notes_c5.py, which re-derives the notes' own numbers."""
import math, pathlib, re, subprocess, sys
import numpy as np
from scipy.linalg import expm
from scipy.stats import binom

res = []                                                       # (name, ok)
def chk(name, stated, got, tol=1e-9):                          # compare numbers, vectors or matrices
    flat = lambda x: np.concatenate([np.ravel(np.asarray(e, complex)) for e in x]) if isinstance(x, list) else np.ravel(np.asarray(x, complex))
    s, g = flat(stated), flat(got)
    res.append((name, s.shape == g.shape and np.allclose(s, g, atol=tol, rtol=0)))
def tru(name, cond):                                           # a stated yes/no fact
    res.append((name, bool(cond)))
def rnd(name, stated, got, dec):                               # stated value is got rounded to dec decimals
    res.append((name, round(got, dec) == stated))
def same(u, v):                                                # equal up to a global phase
    return np.isclose(abs(np.vdot(u, v)), np.linalg.norm(u) * np.linalg.norm(v))

here = pathlib.Path(__file__).resolve().parent
figjs = (here.parent / 'c5.figs.js').read_text()               # figure code, for the parameters it draws
slides = ''.join(p.read_text() for p in sorted(here.glob('part*.body.html')))
s2, s3 = np.sqrt(2), np.sqrt(3)
k0, k1 = np.array([1, 0], complex), np.array([0, 1], complex)
kp, km = (k0 + k1) / s2, (k0 - k1) / s2
I2 = np.eye(2); X = np.array([[0, 1], [1, 0]], complex); Y = np.array([[0, -1j], [1j, 0]]); Z = np.diag([1, -1]).astype(complex)
H = (X + Z) / s2
P = lambda f: np.diag([1, np.exp(1j * f)])
T = P(np.pi / 4); S = P(np.pi / 2)
Rx = lambda a: expm(-0.5j * a * X); Rz = lambda a: expm(-0.5j * a * Z)   # rotations by their definition
ket = lambda b: np.eye(2 ** len(b))[int(b, 2)].astype(complex)          # |q_{n-1} ... q_0>
def on(U, k, n):                                               # one-qubit U on wire q_k of n qubits; q_{n-1} is the left factor
    ops = [I2] * n; ops[n - 1 - k] = U
    M = ops[0]
    for o in ops[1:]: M = np.kron(M, o)
    return M
def cnot(c, t, n):                                             # permutation matrix from the Boolean rule
    M = np.zeros((2 ** n, 2 ** n))
    for x in range(2 ** n): M[x ^ (((x >> c) & 1) << t), x] = 1
    return M

# ---- 5.1 Example 5.1: the circuit simulated gate by gate
v = ket('000'); v1 = on(H, 0, 3) @ v; v2 = cnot(0, 1, 3) @ v1; v3 = cnot(1, 2, 3) @ v2; v4 = on(T, 2, 3) @ v3
chk('Ex5.1 states after H, CNOT01, CNOT12, T', [(ket('000') + ket('001')) / s2, (ket('000') + ket('011')) / s2, (ket('000') + ket('111')) / s2, (ket('000') + np.exp(1j * np.pi / 4) * ket('111')) / s2], [v1, v2, v3, v4])
chk('Ex5.1 P(000) = P(111) = 1/2, others 0', [0.5, 0.5, 0], [abs(v4[0]) ** 2, abs(v4[7]) ** 2, sum(abs(v4[1:7]) ** 2)])
tru('printed 101 is |101>, entry 5; printed 100 read from the top names |001>', int('101', 2) == 5 and '100'[::-1] == '001')
# figure circuit: depth by layer scheduling (a gate starts after the last gate on any of its wires)
def depth(gates):
    lay = {}
    d = 0
    for ws in gates:
        l = 1 + max(lay.get(w, 0) for w in ws)
        for w in ws: lay[w] = l
        d = max(d, l)
    return d
tru('Fig circuit: H q0, CNOT 0->1, CNOT 1->2, T q2 has depth 4', depth([[0], [0, 1], [1, 2], [2]]) == 4 and "[{g:it('T'),w:2}]" in figjs)
tru('Fig depth: chain depth 4, tree depth 3, both 4 gates', depth([[0], [0, 1], [1, 2], [2, 3]]) == 4 and depth([[0], [0, 1], [0, 2], [1, 3]]) == 3)
# GHZ by chain and tree, as states
def ghz(n, edges):
    v = on(H, 0, n) @ ket('0' * n)
    for c, t in edges: v = cnot(c, t, n) @ v
    return v
g4 = (ket('0000') + ket('1111')) / s2
chk('chain and tree both make GHZ4', [g4, g4], [ghz(4, [(0, 1), (1, 2), (2, 3)]), ghz(4, [(0, 1), (0, 2), (1, 3)])])
# Derivation 5.1 and Example 5.2
tree = lambda n: 1 + math.ceil(math.log2(n))
tru('D5.1 n = 16: chain 16, tree 5', (16, tree(16)) == (16, 5))
chk('Ex5.2 durations 3.2 us and 1.0 us', [3.2e-6, 1.0e-6], [16 * 200e-9, tree(16) * 200e-9], 1e-15)
chk('Ex5.2 n = 1000: tree has 11 layers, 2.2 us; chain 200 us', [11, 2.2e-6, 200e-6], [tree(1000), tree(1000) * 200e-9, 1000 * 200e-9], 1e-15)
tru('Ex5.2 chain 200 us > T2 = 80 us > tree 2.2 us', 1000 * 200e-9 > 80e-6 > tree(1000) * 200e-9)

# ---- 5.2 memory, shots, deferred measurement
rnd('n = 30: 17 GB', 17, 16 * 2 ** 30 / 1e9, 0); rnd('n = 50: 18 PB', 18, 16 * 2 ** 50 / 1e15, 0)
rnd('15-qubit unitary 17 GB', 17, 16 * 4 ** 15 / 1e9, 0)
tru('Ex5.3 2^30 = 1,073,741,824 and 16 * 2^30 = 17,179,869,184', 2 ** 30 == 1073741824 and 16 * 2 ** 30 == 17179869184)
rnd('Ex5.3 17.2 GB', 17.2, 16 * 2 ** 30 / 1e9, 1)
tru('Ex5.3 16 * 4^15 = 16 * 2^30', 16 * 4 ** 15 == 16 * 2 ** 30)
tru('Fig statecost: points at n = 30 and 50, dashed line at 16 GB', 'by(30)' in figjs and 'by(50)' in figjs and 'Math.log10(16e9)' in figjs)
chk('SE at p = 0.5, N = 10^4 is 0.005', 0.005, np.sqrt(0.25 / 1e4), 1e-15)
chk('ten times the accuracy costs 100 times the shots', 10, np.sqrt(0.25 / 1e4) / np.sqrt(0.25 / 1e6), 1e-12)
chk('binomial variance of the fraction', binom.var(2000, 0.3) / 2000 ** 2, 0.3 * 0.7 / 2000, 1e-15)
# deferred measurement: both circuits give the same distribution for random input
rng = np.random.default_rng(5)
for _ in range(3):
    a = rng.normal(size=2) + 1j * rng.normal(size=2); a /= np.linalg.norm(a)
    st = np.kron(k0, a)                                        # q1 = |0>, q0 = a
    pq = abs(cnot(0, 1, 2) @ st) ** 2                          # control, then read both
    pm = np.zeros(4)
    for m in (0, 1):                                           # read q0, then X^m on q1
        Pm = np.kron(I2, np.outer(np.eye(2)[m], np.eye(2)[m])); w = Pm @ st
        w = np.kron(np.linalg.matrix_power(X, m), I2) @ w; pm += abs(w) ** 2
    chk('D5.2 measure-then-switch = CNOT-then-measure', pm, pq)
    chk('D5.2 P(00) = |a|^2, P(11) = |b|^2', [abs(a[0]) ** 2, abs(a[1]) ** 2], [pq[0], pq[3]])
C01 = cnot(0, 1, 2)
for m in (0, 1):
    Pm = np.outer(np.eye(2)[m], np.eye(2)[m])
    chk('D5.2 (I x |m><m|) CNOT = X^m x |m><m|', np.kron(np.linalg.matrix_power(X, m), Pm), np.kron(I2, Pm) @ C01)
chk('D5.2 CNOT = I x |0><0| + X x |1><1|', C01, np.kron(I2, np.diag([1, 0])) + np.kron(X, np.diag([0, 1])))
# a Hadamard on q0 after the reading breaks the match: the bit m read mid-circuit has P = |a|^2, |b|^2,
# while deferring that reading past the Hadamard reads a fair coin on q0
a = np.array([np.cos(0.3), np.sin(0.3)])
st = np.kron(k0, a)
pB = abs(np.kron(I2, H) @ C01 @ st) ** 2
q0B = [pB[0] + pB[2], pB[1] + pB[3]]
tru('H on q0 after the reading: the deferred reading of q0 differs from m', not np.allclose(q0B, abs(a) ** 2))

# ---- 5.3 rewrites, routing, majority code
A = Rz(np.pi / 2) @ Rx(np.pi / 2) @ Rz(np.pi / 2)
chk('D5.3 Rz(pi/2), Rx(pi/2) matrices', [np.diag([np.exp(-1j * np.pi / 4), np.exp(1j * np.pi / 4)]), np.array([[1, -1j], [-1j, 1]]) / s2], [Rz(np.pi / 2), Rx(np.pi / 2)])
chk('D5.3 RzRxRz = [[-i,-i],[-i,i]]/sqrt2 = -iH, and e^{i pi/2}(-iH) = H', [np.array([[-1j, -1j], [-1j, 1j]]) / s2, -1j * H, H], [A, A, np.exp(1j * np.pi / 2) * A])
CZ = np.diag([1, 1, 1, -1])
chk('CNOT01 = (H on q1) CZ (H on q1)', C01, on(H, 1, 2) @ CZ @ on(H, 1, 2))
cost = lambda d, back=False: (2 if back else 1) * 3 * (d - 1) + 1
tru('routing: d = 4: 10 and 19; d = 3: 7 and 13', (cost(4), cost(4, True), cost(3), cost(3, True)) == (10, 19, 7, 13))
# SWAP = three CNOTs, and moving a state along a line by SWAPs
SW = cnot(0, 1, 2) @ cnot(1, 0, 2) @ cnot(0, 1, 2)
tru('SWAP is three CNOTs', np.allclose(SW, np.eye(4)[[0, 2, 1, 3]]))
pL = lambda p: sum(math.comb(3, k) * p ** k * (1 - p) ** (3 - k) for k in (2, 3))
for p in (0.01, 0.1, 0.3, 0.7):
    chk('majority p_L = 3p^2 - 2p^3', 3 * p ** 2 - 2 * p ** 3, pL(p))
rnd('majority p = 0.01: 3.0e-4', 3.0e-4, pL(0.01), 5); chk('majority p = 0.01: 3e-4 - 2e-6', 3e-4 - 2e-6, pL(0.01), 1e-15)
ps = np.linspace(0.001, 0.999, 999)
tru('majority helps exactly when p < 1/2', all((pL(p) < p) == (p < 0.5) for p in ps if abs(p - 0.5) > 1e-9))
tru('Fig claim: five rows, the baseline in the error tone', figjs.count("['task'") == 1 and "i===4?C.err" in figjs)

# ---- 5.4 Ramsey and Examples 5.4-5.6
for f in (0.3, 2.0, 2 * np.pi / 3):
    out = H @ P(f) @ H @ k0
    chk('Ramsey amplitudes (1 +- e^{if})/2, p(0) = cos^2(f/2)', [(1 + np.exp(1j * f)) / 2, (1 - np.exp(1j * f)) / 2, np.cos(f / 2) ** 2], [out[0], out[1], abs(out[0]) ** 2])
    chk('Ramsey middle state has p = 1/2 for every phase', 0.5, abs((P(f) @ H @ k0)[0]) ** 2)
phi = 2 * np.arccos(np.sqrt(0.75))
chk('Ex5.4 phi = 60 deg', 60, np.degrees(phi), 1e-9)
se = np.sqrt(0.75 * 0.25 / 2000); rnd('Ex5.4 SE = 0.0097', 0.0097, se, 4)
rnd('Ex5.4 slope 0.433', 0.433, 0.5 * np.sin(phi), 3)
rnd('Ex5.4 sigma_phi 0.022 rad', 0.022, se / (0.5 * np.sin(phi)), 3); rnd('Ex5.4 1.3 deg', 1.3, np.degrees(se / (0.5 * np.sin(phi))), 1)
pf = lambda f: np.cos(f / 2) ** 2
chk('Ex5.4 numeric slope matches', 0.5 * np.sin(phi), -(pf(phi + 1e-6) - pf(phi - 1e-6)) / 2e-6, 1e-6)
tru('Ex5.4 -60 deg gives the same p(0); an S before the last H separates +-60', np.isclose(pf(np.radians(-60)), 0.75) and not np.isclose(abs((H @ S @ P(np.radians(60)) @ H @ k0)[0]), abs((H @ S @ P(np.radians(-60)) @ H @ k0)[0])))
tru('Ex5.4 check: SE/slope = 1/sqrt(N) at every angle', all(np.isclose(np.sqrt(pf(f) * (1 - pf(f)) / 2000) / (0.5 * np.sin(f)), 1 / np.sqrt(2000)) for f in (0.5, 1, 2)))
e = np.exp(1j * np.radians(120)); out = H @ P(np.radians(120)) @ H @ k0
chk('Ex5.5 e^{i120} = -1/2 + i sqrt3/2', -0.5 + 0.5j * s3, e)
chk('Ex5.5 amplitudes 1/4 + i sqrt3/4 and 3/4 - i sqrt3/4', [0.25 + 0.25j * s3, 0.75 - 0.25j * s3], out)
chk('Ex5.5 P(0) = 1/16 + 3/16 = 1/4, P(1) = 9/16 + 3/16 = 3/4', [1 / 16 + 3 / 16, 9 / 16 + 3 / 16, 0.25, 0.75], [0.25, 0.75] + list(abs(out) ** 2))
B = (np.pi / 3) / (1.76e11 * 1e-6)
rnd('Ex5.6 B = 5.9e-6 T', 5.9, B * 1e6, 1); rnd('Ex5.6 pi/3 = 1.047', 1.047, np.pi / 3, 3)
chk('Ex5.6 N >= 1875', 1875, 0.75 * 0.25 / 1e-4, 1e-9)
tru('Ex5.6 -60 and 300 deg fit P(0) = 0.75', np.isclose(pf(np.radians(-60)), 0.75) and np.isclose(pf(np.radians(300)), 0.75))

# ---- 5.5 no-cloning and teleportation
tru('no-cloning: <0|+> = 1/sqrt2 is neither 0 nor 1', np.isclose(np.vdot(k0, kp), 1 / s2))
cp = C01 @ np.kron(k0, kp)                                     # CNOT copier on |+>|0> (q0 = |+>)
chk('CNOT copier gives the Bell state; overlap with |++> is 1/2', [(ket('00') + ket('11')) / s2, 0.5], [cp, abs(np.vdot(np.kron(kp, kp), cp)) ** 2])
def tele(alpha, beta):                                         # three qubits |q2 q1 q0>
    psi = np.array([alpha, beta], complex)
    s0 = np.kron((ket('00') + ket('11')) / s2, psi)            # pair on q2 q1, input on q0
    s1 = cnot(0, 1, 3) @ s0; s2_ = on(H, 0, 3) @ s1
    return psi, s0, s1, s2_
al, be = 0.6, 0.8
psi, s0, s1, s2v = tele(al, be)
chk('Ex5.7 Psi0 = [0.6(|000>+|110>) + 0.8(|001>+|111>)]/sqrt2', (0.6 * (ket('000') + ket('110')) + 0.8 * (ket('001') + ket('111'))) / s2, s0)
chk('Ex5.7 norm check 1/2(0.36+0.36+0.64+0.64) = 1', 1, np.linalg.norm(s0) ** 2)
chk('Ex5.7 Psi1', (0.6 * (ket('000') + ket('110')) + 0.8 * (ket('011') + ket('101'))) / s2, s1)
chk('Ex5.7 Psi2 eight terms', 0.5 * (0.6 * (ket('000') + ket('001') + ket('110') + ket('111')) + 0.8 * (ket('010') - ket('011') + ket('100') - ket('101'))), s2v)
for a_, b_ in [(al, be), (0.3 + 0.4j, np.sqrt(1 - 0.25)), ]:
    _, _, _, sv = tele(a_, b_)
    chk('identity: Psi2 = 1/2 sum |m1 m0> X^m1 Z^m0 |psi> (general state)', sum(0.5 * np.kron(np.linalg.matrix_power(X, m1) @ np.linalg.matrix_power(Z, m0) @ np.array([a_, b_]), ket(f'{m1}{m0}')) for m1 in (0, 1) for m0 in (0, 1)), sv)
chk('step three general form', 0.5 * (al * (ket('000') + ket('001') + ket('110') + ket('111')) + be * (ket('010') - ket('011') + ket('100') - ket('101'))), s2v)
branches = {}
for m1 in (0, 1):
    for m0 in (0, 1):
        bob = np.array([s2v[int(f'{q2}{m1}{m0}', 2)] for q2 in (0, 1)])
        branches[f'{m1}{m0}'] = bob
chk('Ex5.7 branches 00 01 10 11', [0.5 * np.array([0.6, 0.8]), 0.5 * np.array([0.6, -0.8]), 0.5 * np.array([0.8, 0.6]), 0.5 * np.array([-0.8, 0.6])], [branches[k] for k in ('00', '01', '10', '11')])
chk('Ex5.7 each branch probability 1/4', [0.25] * 4, [np.linalg.norm(b) ** 2 for b in branches.values()])
for k, b in branches.items():
    m1, m0 = int(k[0]), int(k[1])
    fixed = np.linalg.matrix_power(Z, m0) @ np.linalg.matrix_power(X, m1) @ (b / 0.5)
    chk(f'Ex5.7 correction X^m1 then Z^m0 restores the input ({k})', psi, fixed)
chk('Ex5.7 branch 11: X gives 0.6|0> - 0.8|1>', np.array([0.6, -0.8]), X @ (branches['11'] / 0.5))
tbl = {'00': I2, '01': Z, '10': X, '11': X @ Z}
tru('table: Bob holds I, Z, X, XZ times psi', all(np.allclose(branches[k] / 0.5, tbl[k] @ psi) for k in tbl))
tru('Fig tele: m1 (q1) switches X, m0 (q0) switches Z, X first', "[{cc:it('X'),w:2,from:1}],[{cc:it('Z'),w:2,from:0}]" in figjs)
for r in (np.array([0.3, -0.5, 0.6]), np.array([0, 0, 1.0])):
    rho = 0.5 * (I2 + r[0] * X + r[1] * Y + r[2] * Z)
    chk('rho_B = I/2 before the bits', I2 / 2, 0.25 * sum(np.linalg.matrix_power(X, a) @ np.linalg.matrix_power(Z, b) @ rho @ np.linalg.matrix_power(Z, b) @ np.linalg.matrix_power(X, a) for a in (0, 1) for b in (0, 1)))
bl = lambda rho: np.real([np.trace(rho @ m) for m in (X, Y, Z)])
rho = 0.5 * (I2 + 0.3 * X - 0.5 * Y + 0.6 * Z); r0 = bl(rho)
chk('Bloch: X flips ry, rz; Z flips rx, ry; XZ flips rx, rz', [r0 * [1, -1, -1], r0 * [-1, -1, 1], r0 * [-1, 1, -1]], [bl(X @ rho @ X), bl(Z @ rho @ Z), bl(X @ Z @ rho @ Z @ X)])
# Derivation 5.5: average fidelity of a Pauli-error model, by integration over the sphere
u = rng.normal(size=(200000, 3)); u /= np.linalg.norm(u, axis=1)[:, None]
chk('D5.5 mean r_a^2 over the sphere = 1/3', [1 / 3] * 3, list((u ** 2).mean(0)), 5e-3)
for f in (0.5, 0.85, 1.0):
    chk('D5.5 F_avg = (2f+1)/3', (2 * f + 1) / 3, f + (1 - f) * np.mean(u ** 2), 5e-3)

# ---- 5.6 Grover
x = np.array([0, 1]); fx = np.array([1, 0])
for fv in (0, 1):
    Uf = np.zeros((4, 4))
    for xx in (0, 1):
        for y in (0, 1): Uf[int(f'{y ^ fv}{xx}', 2), int(f'{y}{xx}', 2)] = 1   # target q1, register q0
    for xx in (0, 1):
        chk('kickback U_f |x>|-> = (-1)^f |x>|->', (-1) ** fv * np.kron(km, np.eye(2)[xx]), Uf @ np.kron(km, np.eye(2)[xx]))
chk('X|-> = -|->', -km, X @ km)
def grover(N, M, r):                                           # simulate on the full register
    s = np.ones(N) / np.sqrt(N); good = np.zeros(N); good[:M] = 1
    O = np.diag(1 - 2 * good); D = 2 * np.outer(s, s) - np.eye(N); v = s.copy()
    for _ in range(r): v = D @ (O @ v)
    return (abs(v) ** 2 * good).sum()
th = lambda N, M: np.arcsin(np.sqrt(M / N))
for N, M in [(8, 2), (64, 4), (1024, 1), (16, 1)]:
    for r in (0, 1, 2, 3):
        chk(f'P_good(r) = sin^2((2r+1) theta), N={N}', np.sin((2 * r + 1) * th(N, M)) ** 2, grover(N, M, r))
chk('start: sin theta = sqrt(M/N), P = M/N', [0.5 ** 2, 1 / 16], [grover(8, 2, 0), grover(64, 4, 0)])
c = rng.normal(size=8); D8 = 2 * np.ones((8, 8)) / 8 - np.eye(8)
chk('D c = 2 mean - c', 2 * c.mean() - c, D8 @ c)
# reflections compose to a turn of 2 theta in the plane
t = np.radians(22); Rf = lambda a: np.array([[np.cos(2 * a), np.sin(2 * a)], [np.sin(2 * a), -np.cos(2 * a)]])
sv = np.array([np.cos(t), np.sin(t)])
chk('O_f then D turns by 2 theta', [np.array([np.cos(t), -np.sin(t)]), np.array([np.cos(3 * t), np.sin(3 * t)])], [Rf(0) @ sv, Rf(t) @ Rf(0) @ sv])
tru('Fig geom: theta = 22 deg, isotropic frame', 'th=22*D2R' in figjs and 'W=2*pad+k*(xr[1]-xr[0]), H=2*pad+k*(yr[1]-yr[0])' in figjs)
th1 = th(1024, 1)
rnd('Fig iter r* = 24.6 -> 25', 25, np.pi / (4 * th1) - 0.5, 0)
rnd('Fig iter r = 25: 0.9995', 0.9995, grover(1024, 1, 25), 4); rnd('Fig iter r = 50: 0.0002', 0.0002, grover(1024, 1, 50), 4)
tru('Fig iter draws N = 1024, M = 1, points at 25 and 50', 'Math.sqrt(1/1024)' in figjs and 'F.X(25),F.Y(P(25))' in figjs and 'F.X(50),F.Y(P(50))' in figjs)
chk('Ex5.8 theta 30, r* = 1, P(1) = 1, P(2) = P(0) = 0.25', [30, 1, 1, 0.25, 0.25], [np.degrees(th(8, 2)), np.pi / (4 * th(8, 2)) - 0.5, grover(8, 2, 1), grover(8, 2, 2), grover(8, 2, 0)])
t9 = np.degrees(th(64, 4))
rnd('Ex5.9 theta 14.48', 14.48, t9, 2); rnd('Ex5.9 2 theta 28.96', 28.96, 2 * t9, 2); rnd('Ex5.9 r* 2.61', 2.61, 90 / (2 * t9) - 0.5, 2)
rnd('Ex5.9 5 theta 72.4', 72.4, 5 * t9, 1); rnd('Ex5.9 7 theta 101.3', 101.3, 7 * t9, 1)
rnd('Ex5.9 P(2) 0.908', 0.908, grover(64, 4, 2), 3); rnd('Ex5.9 P(3) 0.961', 0.961, grover(64, 4, 3), 3)
tru('Ex5.9 P(3) > P(2) > 1/16', grover(64, 4, 3) > grover(64, 4, 2) > 1 / 16)

# ---- 5.7 the speedup
q = np.pi / 4 * np.sqrt(1024)
rnd('Ex5.10 pi/4 sqrt1024 = 25', 25, q, 0); tru('Ex5.10 512 classical', 1024 / 2 == 512)
chk('Ex5.10 250 us and 5.12 us', [250e-6, 5.12e-6], [25 * 10e-6, 512 * 10e-9], 1e-15)
rnd('Ex5.10 about 20 times fewer queries', 20, 512 / 25, 0); rnd('Ex5.10 about 50 times faster classically', 50, 250 / 5.12, -1)
rnd('Ex5.10 5.1 us', 5.1, 512 * 10e-3, 1)
sq = (np.pi / 4 * 1e4) / 5
chk('Ex5.11 sqrt N = 2 pi 1e4 / 40 = 500 pi', [500 * np.pi, 500 * np.pi], [sq, 2 * np.pi * 1e4 / 40])
rnd('Ex5.11 1571', 1571, sq, 0); rnd('Ex5.11 N = 2.5e6', 2.5, sq ** 2 / 1e6, 1)
tru('Ex5.11 at the crossing the two times agree', np.isclose(np.pi / 4 * sq * 10e-6, sq ** 2 / 2 * 10e-9))
tru('Ex5.11 tenfold slower query moves N a hundredfold', np.isclose(((np.pi / 4 * 1e5) / 5) ** 2 / sq ** 2, 100))
tru('5.7 a sorted list is log2 N steps (1024 -> 10)', math.log2(1024) == 10)

# ---- every number on a slide appears in the notes or in the checks above: spot list of stated values
for t in ['0.9995', '0.0002', '1875', '5.9\\times10^{-6}', '0.0097', '0.433', '0.022', '1571', '2.5\\times10^{6}', '14.48', '2.61', '0.908', '0.961', '17{,}179{,}869{,}184', '3.0\\times10^{-4}', '250\\,\\mu']:
    tru(f'slide carries {t}', t.replace('\\\\', '\\') in slides)

bad = [n for n, ok in res if not ok]
for n in bad: print('FAIL', n)
print(f'{len(res) - len(bad)} passed, {len(bad)} failed')
root = pathlib.Path(__file__).resolve().parents[3]
out_ = subprocess.run([sys.executable, '-B', str(root / 'verify' / 'notes_c5.py')], capture_output=True, text=True, cwd=root)
print('verify/notes_c5.py:', out_.stdout.strip().splitlines()[-1] if out_.stdout.strip() else out_.stderr[-400:])
sys.exit(1 if bad or out_.returncode else 0)
