"""Recompute every number on the Ch. 2 slides and in the Ch. 2 figures and compare it with the value the slide states.
Run from slides/: ../../communication-systems/.venv/bin/python -B src/ch2/audit.py
Prints the failed checks and a count, then runs verify/notes_c2.py, which re-derives the notes' own numbers."""
import pathlib, subprocess, sys
import numpy as np
from scipy.linalg import expm

res = []                                                       # (name, ok)
def chk(name, stated, got, tol=1e-9):                          # compare numbers, vectors or matrices
    flat = lambda x: np.concatenate([np.ravel(np.asarray(e, complex)) for e in x]) if isinstance(x, list) else np.ravel(np.asarray(x, complex))
    s, g = flat(stated), flat(got)                              # lists may mix numbers, vectors and matrices
    res.append((name, s.shape == g.shape and np.allclose(s, g, atol=tol, rtol=0)))
def tru(name, cond):                                           # a stated yes/no fact
    res.append((name, bool(cond)))

s2, s3, s5, s6 = np.sqrt(2), np.sqrt(3), np.sqrt(5), np.sqrt(6)
k0, k1 = np.array([1, 0], complex), np.array([0, 1], complex)
kp, km = (k0 + k1) / s2, (k0 - k1) / s2
kpi, kmi = (k0 + 1j * k1) / s2, (k0 - 1j * k1) / s2
I2 = np.eye(2); X = np.array([[0, 1], [1, 0]], complex); Y = np.array([[0, -1j], [1j, 0]]); Z = np.diag([1, -1]).astype(complex)
Hd = (X + Z) / s2
ip = np.vdot                                                    # inner product, conjugates the first argument
born = lambda b, psi: abs(ip(b, psi))**2                        # Born probability
mean = lambda A, psi: ip(psi, A @ psi).real                     # expectation value
comm = lambda A, B: A @ B - B @ A
rng = np.random.default_rng(2)
def rstate(n=2):                                                # random normalised state
    v = rng.normal(size=n) + 1j * rng.normal(size=n); return v / np.linalg.norm(v)

# ---- Derivation 2.1 (Born distribution) and the modulus box
for _ in range(3):
    psi = rstate(3); B = np.linalg.qr(rng.normal(size=(3, 3)) + 1j * rng.normal(size=(3, 3)))[0]
    chk('D2.1 Born probabilities add to 1 (random basis)', 1, sum(born(B[:, n], psi) for n in range(3)))
for c in ([3, 4j], [3, 4]):
    v = np.array(c) / 5; chk(f'D2.1 {c}/5 gives 9/25, 16/25', [9 / 25, 16 / 25], [born(k0, v), born(k1, v)])
chk('box: (4i/5)^2 = -16/25', -16 / 25, (4j / 5)**2); chk('box: |4i/5|^2 = 16/25', 16 / 25, abs(4j / 5)**2)

# ---- Example 2.1
psi = np.array([1, 1 + 2j]) / s6
chk('Ex2.1 amplitudes 1/sqrt6, (1+2i)/sqrt6', [1 / s6, (1 + 2j) / s6], [ip(k0, psi), ip(k1, psi)])
chk('Ex2.1 p(0)=1/6, p(1)=5/6', [1 / 6, 5 / 6], [born(k0, psi), born(k1, psi)])
chk('Ex2.1 (1-2i)(1+2i)=5', 5, (1 - 2j) * (1 + 2j)); chk('Ex2.1 error (1+2i)^2 = -3+4i', -3 + 4j, (1 + 2j)**2)

# ---- passive vs active
V = np.linalg.qr(rng.normal(size=(2, 2)) + 1j * rng.normal(size=(2, 2)))[0]; A = X + 0.3 * Z; psi = rstate()
chk('passive: <psi|A|psi> = <psi\'|A\'|psi\'>', ip(psi, A @ psi), ip(V.conj().T @ psi, V.conj().T @ A @ V @ V.conj().T @ psi))

# ---- Example 2.2 and the three-bases figure (drawn for the same state)
psi = np.array([s3, 1]) / 2
pz = [born(k0, psi), born(k1, psi)]; px = [born(kp, psi), born(km, psi)]; py = [born(kpi, psi), born(kmi, psi)]
chk('Ex2.2 Z: 3/4, 1/4', [0.75, 0.25], pz)
chk('Ex2.2 <+|psi> = (sqrt3+1)/(2 sqrt2)', (s3 + 1) / (2 * s2), ip(kp, psi))
chk('Ex2.2 p(+) = (2+sqrt3)/4', (2 + s3) / 4, px[0]); chk('Ex2.2 p(+) ~ 0.933', 0.933, round(px[0], 3))
chk('Ex2.2 p(-) = (2-sqrt3)/4 ~ 0.067', [(2 - s3) / 4, 0.067], [px[1], round(px[1], 3)])
chk('Ex2.2 (sqrt3+1)^2/8 = (4+2sqrt3)/8', (4 + 2 * s3) / 8, (s3 + 1)**2 / 8)
chk('Ex2.2 <+i|psi> = (sqrt3-i)/(2 sqrt2)', (s3 - 1j) / (2 * s2), ip(kpi, psi))
chk('Ex2.2 Y: 1/2, 1/2', [0.5, 0.5], py)
tru('Ex2.2 most certain is X', max(px) > max(pz) > max(py))
chk('Ex2.2 error: mixing probabilities gives 1/2', 0.5, 0.75 * 0.5 + 0.25 * 0.5)
figjs = (pathlib.Path(__file__).parent.parent / 'c2.figs.js').read_text()
tru('Fig threebases uses the Ex2.2 state (sqrt3/2, 1/2)', 'const a=Math.sqrt(3)/2, b=0.5;' in figjs)
chk('Fig threebases bar labels 0.75 .25 .933 .067 .5 .5', [0.75, 0.25, 0.933, 0.067, 0.5, 0.5], [round(x, 3) for x in pz + px + py])

# ---- distinguishing two states (Derivation 2.1, best guess)
def pbest(th, u=None):                                          # two real states theta apart, basis at u beyond a
    c = np.pi / 2 - th; u = c / 2 if u is None else u
    a = np.array([1, 0]); b = np.array([np.cos(th), np.sin(th)])
    ma = np.array([np.cos(-u), np.sin(-u)]); mb = np.array([np.cos(th + c - u), np.sin(th + c - u)])
    return 0.5 * (ma @ a)**2 + 0.5 * (mb @ b)**2, ma @ mb
for th in [0.3, np.pi / 4, 1.2]:
    p, o = pbest(th); chk(f'D2.1 guess = (1+sin th)/2 at {th:.2f}', 0.5 * (1 + np.sin(th)), p); chk('D2.1 m_a perp m_b', 0, o)
    chk('D2.1 = cos^2(pi/4 - th/2)', np.cos(np.pi / 4 - th / 2)**2, p)
    us = np.linspace(0, np.pi / 2 - th, 2001); ps = [pbest(th, u)[0] for u in us]
    chk('D2.1 step 4 formula', [0.5 + 0.5 * np.cos(np.pi / 2 - th) * np.cos(2 * u - (np.pi / 2 - th)) for u in us[::200]], ps[::200])
    chk('D2.1 step 4: best u = c/2', (np.pi / 2 - th) / 2, us[int(np.argmax(ps))], tol=1e-3)
chk('D2.1 theta=pi/4: 0.854', 0.854, round(0.5 * (1 + s2 / 2), 3))
chk('D2.1 theta=pi/2: 1, theta=0: 1/2', [1, 0.5], [pbest(np.pi / 2)[0], pbest(0)[0]])
a, b = rstate(), rstate(); a = a; b = b - ip(a, b) * a; b /= np.linalg.norm(b)
chk('orthogonal: P_a on |b> gives 0', 0, ip(b, np.outer(a, a.conj()) @ b))
# Helstrom form for complex states too: max success = (1+sqrt(1-|<a|b>|^2))/2 = (1+sin th)/2
a, b = rstate(), rstate(); th = np.arccos(abs(ip(a, b)))
G = 0.5 * np.outer(a, a.conj()) - 0.5 * np.outer(b, b.conj()); ev = np.linalg.eigvalsh(G)
chk('distinguish: Helstrom optimum = (1+sin th)/2 (random complex)', 0.5 * (1 + np.sin(th)), 0.5 + ev[ev > 0].sum())

# ---- Derivation 2.2, update rule, Example 2.3
psi = np.ones(3) / s3; Pp = np.diag([1, 1, 0]).astype(complex); Pm = np.diag([0, 0, 1]).astype(complex)
chk('D2.2 p(+1)=2/3, p(-1)=1/3', [2 / 3, 1 / 3], [mean(Pp, psi), mean(Pm, psi)])
chk('D2.2 p(a) = ||P_a psi||^2', mean(Pp, psi), np.linalg.norm(Pp @ psi)**2)
chk('Ex2.3 projected state (1,1,0)/sqrt3', np.array([1, 1, 0]) / s3, Pp @ psi)
post = Pp @ psi / np.sqrt(mean(Pp, psi))
chk('Ex2.3 (1/sqrt3)/sqrt(2/3) = 1/sqrt2', 1 / s2, (1 / s3) / np.sqrt(2 / 3))
chk('Ex2.3 post state (|0>+|1>)/sqrt2', np.array([1, 1, 0]) / s2, post); chk('Ex2.3 repeat gives 1', 1, mean(Pp, post))
chk('update: removed squared length = p(other outcomes)', 1 - np.linalg.norm(Pp @ psi)**2, mean(Pm, psi))
# Example 2.4
chk('Ex2.4 p1 = 1, p2 = 1/2', [1, 0.5, 0.5], [born(k0, k0), born(kp, k0), born(km, k0)])
chk('Ex2.4 agree = 1/2', 0.5, 0.5 * born(k0, kp) + 0.5 * born(k0, km)); tru('Ex2.4 [Z,X] != 0', np.abs(comm(Z, X)).max() > 0)

# ---- POVM and Example 2.5
eps, prep = 0.05, 0.77
E0 = np.diag([1 - eps, eps]); E1 = I2 - E0
tru('Ex2.5 E0, E1 positive and sum to I', min(np.linalg.eigvalsh(E0).min(), np.linalg.eigvalsh(E1).min()) >= 0 and np.allclose(E0 + E1, I2))
tru('Ex2.5 E0 not a projector', not np.allclose(E0 @ E0, E0))
for q in [0.1, 0.8]:
    psi = np.array([np.sqrt(q), np.sqrt(1 - q)])
    chk(f'Ex2.5 p_rep = eps + (1-2eps) q at q={q}', eps + (1 - 2 * eps) * q, mean(E0, psi))
    rho = np.outer(psi, psi.conj()); chk('POVM Tr(rho E) = <psi|E|psi>', mean(E0, psi), np.trace(rho @ E0))
chk('Ex2.5 q = (0.77-0.05)/0.9 = 0.8', 0.8, (prep - eps) / (1 - 2 * eps)); chk('Ex2.5 1-2eps = 0.9', 0.9, 1 - 2 * eps)
chk('Ex2.5 error bar grows ~11 %', 0.11, round(1 / 0.9 - 1, 2)); chk('Ex2.5 bias 0.03', 0.03, 0.8 - 0.77)
chk('Ex2.5 eps=1/2 gives 1/2 for any q', [0.5, 0.5], [0.5 + 0 * q for q in (0.2, 0.9)])

# ---- 2.3 Derivation 2.3, figures, Example 2.6
psi = np.array([2, 1]) / s5
chk('D2.3 X|psi> = (1,2)/sqrt5', np.array([1, 2]) / s5, X @ psi)
chk('D2.3 p(+)=9/10, p(-)=1/10', [0.9, 0.1], [born(kp, psi), born(km, psi)]); chk('D2.3 <X> = 4/5', 0.8, mean(X, psi))
chk('D2.3 sum a p(a) = 4/5', 0.8, born(kp, psi) - born(km, psi))
A = rng.normal(size=(3, 3)) + 1j * rng.normal(size=(3, 3)); A = A + A.conj().T; p3 = rstate(3)
chk('D2.3 sandwich is real (random Hermitian)', 0, ip(p3, A @ p3).imag)
chk('Fig expectation: mean of p(+1)=0.7 is 0.4', 0.4, 0.7 * 1 + 0.3 * (-1))
for th in [0, 0.7, np.pi / 2, np.pi]:
    ps = np.array([np.cos(th / 2), np.sin(th / 2)])
    chk(f'Fig variance <Z>=cos th, DZ=|sin th| at {th:.2f}', [np.cos(th), abs(np.sin(th))], [mean(Z, ps), np.sqrt(max(0, 1 - mean(Z, ps)**2))])
chk('Ex2.6 <X^2> = 1, <X>^2 = 16/25', [1, 16 / 25], [mean(X @ X, psi), mean(X, psi)**2])
chk('Ex2.6 Var = 9/25, DX = 3/5', [9 / 25, 0.6], [1 - 0.64, np.sqrt(0.36)])
chk('Ex2.6 distribution route 9/250 + 81/250 = 9/25', [9 / 250, 81 / 250, 9 / 25], [(1 - 0.8)**2 * 0.9, (-1 - 0.8)**2 * 0.1, (0.2)**2 * 0.9 + 1.8**2 * 0.1])
tru('box: Delta A = 0 on an eigenstate', abs(1 - mean(Z, k0)**2) < 1e-12)

# ---- 2.4 commutators, Robertson, Example 2.7
chk('[X,Z] = -2iY', -2j * Y, comm(X, Z))
Da, Db = np.diag([1, 2, 3]), np.diag([5, -1, 0]); chk('D2.4 diagonal operators commute', np.zeros((3, 3)), comm(Da, Db))
for _ in range(3):
    ps = rstate()
    sA = np.sqrt(mean(X @ X, ps) - mean(X, ps)**2); sB = np.sqrt(mean(Z @ Z, ps) - mean(Z, ps)**2)
    tru('Robertson holds (random state)', sA * sB >= 0.5 * abs(ip(ps, comm(X, Z) @ ps)) - 1e-12)
    chk('bound for X,Z is |<Y>|', abs(mean(Y, ps)), 0.5 * abs(ip(ps, comm(X, Z) @ ps)))
    f = (X - mean(X, ps) * I2) @ ps; g = (Z - mean(Z, ps) * I2) @ ps
    chk('D2.4 <f|f> = Var(X)', 1 - mean(X, ps)**2, ip(f, f)); chk('D2.4 <f|g>-<g|f> = <[A,B]>', ip(ps, comm(X, Z) @ ps), ip(f, g) - ip(g, f))
chk('on |0>: bound 0', 0, abs(mean(Y, k0))); chk('on |+i>: bound 1, DX DZ = 1', [1, 1], [mean(Y, kpi), np.sqrt(1 - mean(X, kpi)**2) * np.sqrt(1 - mean(Z, kpi)**2)])
psi = np.array([s3, np.exp(1j * np.pi / 4)]) / 2
ab = np.conj(psi[0]) * psi[1]
chk('Ex2.7 a*b = sqrt6/8 (1+i)', s6 / 8 * (1 + 1j), ab)
chk('Ex2.7 <X>=<Y>=sqrt6/4, <Z>=1/2', [s6 / 4, s6 / 4, 0.5], [mean(X, psi), mean(Y, psi), mean(Z, psi)])
chk('Ex2.7 2Re, 2Im of a*b', [mean(X, psi), mean(Y, psi)], [2 * ab.real, 2 * ab.imag])
dX, dZ = np.sqrt(1 - mean(X, psi)**2), np.sqrt(1 - mean(Z, psi)**2)
chk('Ex2.7 DX = sqrt10/4, DZ = sqrt3/2', [np.sqrt(10) / 4, s3 / 2], [dX, dZ])
chk('Ex2.7 product sqrt30/8 ~ 0.685', [np.sqrt(30) / 8, 0.685], [dX * dZ, round(dX * dZ, 3)])
chk('Ex2.7 bound sqrt6/4 ~ 0.612', [s6 / 4, 0.612], [abs(mean(Y, psi)), round(abs(mean(Y, psi)), 3)])
chk('Ex2.7 gap 3/32 = <X>^2<Z>^2', [3 / 32, 3 / 32], [(dX * dZ)**2 - mean(Y, psi)**2, mean(X, psi)**2 * mean(Z, psi)**2])
chk('Ex2.7 30/64 - 6/16 = 3/32', 3 / 32, 30 / 64 - 6 / 16)
chk('Ex2.7 error: 2|<Y>| ~ 1.22', 1.22, round(2 * abs(mean(Y, psi)), 2))

# ---- 2.5 Paulis
for P, (e1, e2) in [(X, (kp, km)), (Y, (kpi, kmi)), (Z, (k0, k1))]:
    chk('table: +1 eigenstate', e1, P @ e1); chk('table: -1 eigenstate', -e2, P @ e2)
    chk('Pauli Hermitian, unitary, square I, traceless', [P, I2, I2, 0], [P.conj().T, P.conj().T @ P, P @ P, np.trace(P)])
chk('Hadamard is Hermitian and unitary', [Hd, I2], [Hd.conj().T, Hd @ Hd])
chk('D2.5 Y(1,i) = (1,i); Y(1,-i) = (-1,i)', [1, 1j, -1, 1j], np.concatenate([Y @ np.array([1, 1j]), Y @ np.array([1, -1j])]))
S = [X, Y, Z]; eps3 = np.zeros((3, 3, 3))
for i, j, k in [(0, 1, 2), (1, 2, 0), (2, 0, 1)]: eps3[i, j, k] = 1; eps3[j, i, k] = -1
for i in range(3):
    for j in range(3):
        chk(f'product rule s{i}s{j}', S[i] @ S[j], (i == j) * I2 + 1j * sum(eps3[i, j, k] * S[k] for k in range(3)))
        chk(f'anticommutator s{i},s{j}', S[i] @ S[j] + S[j] @ S[i], 2 * (i == j) * I2)
chk('Ex2.8 YZ = iX, XYZ = iI', [1j * X, 1j * I2], [Y @ Z, X @ Y @ Z])
chk('Ex2.8 XZ = -iY, ZX = iY, H^2 = I', [-1j * Y, 1j * Y, I2], [X @ Z, Z @ X, Hd @ Hd])
for _ in range(3):
    n = rng.normal(size=3); n /= np.linalg.norm(n); ns = sum(n[a] * S[a] for a in range(3)); ps = rstate()
    Pp_ = (I2 + ns) / 2; r = np.array([mean(Sa, ps) for Sa in S])
    chk('D2.5 (n.s)^2 = I; P+^2 = P+', [I2, Pp_], [ns @ ns, Pp_ @ Pp_]); chk('D2.5 p(+) = (1+n.r)/2', (1 + n @ r) / 2, mean(Pp_, ps))
    chk('pure state |r| = 1', 1, np.linalg.norm(r))
    al = np.arccos(np.clip(n @ r, -1, 1)); chk('p(+) = cos^2(alpha/2)', np.cos(al / 2)**2, mean(Pp_, ps))
n = np.array([s3 / 2, 0, 0.5]); ns = sum(n[a] * S[a] for a in range(3))
chk('Ex2.9 n is 60 deg from z', np.pi / 3, np.arccos(n[2])); r = np.array([mean(Sa, kp) for Sa in S])
chk('Ex2.9 r = (1,0,0)', [1, 0, 0], r); chk('Ex2.9 angle n,r = 30 deg', np.pi / 6, np.arccos(n @ r))
chk('Ex2.9 p(+) = (2+sqrt3)/4 ~ 0.933', [(2 + s3) / 4, 0.933], [(1 + n @ r) / 2, round((1 + n @ r) / 2, 3)])
chk('Ex2.9 n.s matrix', np.array([[0.5, s3 / 2], [s3 / 2, -0.5]]), ns)
npl = np.array([s3 / 2, 0.5]); chk('Ex2.9 eigenvector (sqrt3/2, 1/2)', npl, ns @ npl); chk('Ex2.9 Born on eigenvector', (2 + s3) / 4, born(npl, kp))
chk('Ex2.9 matches Ex2.2 state', np.array([s3, 1]) / 2, npl)
chk('Ex2.9 error cos^2 30 = 3/4, right cos^2 15 ~ 0.933', [0.75, 0.933], [np.cos(np.pi / 6)**2, round(np.cos(np.pi / 12)**2, 3)])

# ---- 2.6 dynamics (hbar = 1 for numbers; the symbolic hbar steps are checked with a finite-difference grid)
x = np.linspace(0.1, 2, 4001); dx = x[1] - x[0]; hb = 1.0
f = np.sin(3 * x) * np.exp(-x)
D = lambda g: np.gradient(g, dx)
lhs = x * (-1j * hb * D(f)) - (-1j * hb * D(x * f))
chk('D2.6 [x,p] psi = i hbar psi (grid)', 1j * hb * f[50:-50], lhs[50:-50], tol=1e-4)
chk('D2.6 check psi = x: x p x - p x x = i hbar x', 1j * x, x * (-1j) * 1 - (-1j) * 2 * x)
a = 1.0; xs = np.linspace(0, a, 200001)
for nq in [1, 2, 3]:
    ph = np.sqrt(2 / a) * np.sin(nq * np.pi * xs / a)
    chk(f'well n={nq}: normalised', 1, np.trapezoid(ph**2, xs), tol=1e-8)
    tru(f'well n={nq}: zero at both walls', abs(ph[0]) < 1e-12 and abs(ph[-1]) < 1e-12)
    d2 = np.gradient(np.gradient(ph, xs), xs); E = (nq * np.pi)**2 / 2           # hbar = m = 1
    chk(f'well n={nq}: -phi\'\'/2 = E phi', E * ph[1000:-1000], -0.5 * d2[1000:-1000], tol=1e-3)
chk('well: E2 = 4 E1, period 2 pi/(3 E1)', [4, 2 * np.pi / 3], [2**2 / 1**2, 2 * np.pi / (4 - 1)])
Hr = rng.normal(size=(2, 2)) + 1j * rng.normal(size=(2, 2)); Hr = Hr + Hr.conj().T; t = 0.7; U = expm(-1j * Hr * t)
chk('D2.6 d/dt e^{-iHt} = -iH e^{-iHt}', -1j * Hr @ U, (expm(-1j * Hr * (t + 1e-6)) - expm(-1j * Hr * (t - 1e-6))) / 2e-6, tol=1e-6)
chk('D2.6 U^dag U = I', I2, U.conj().T @ U)
chk('D2.6 H + cI multiplies U by a global phase', np.exp(-1j * 0.4 * t) * U, expm(-1j * (Hr + 0.4 * I2) * t))
w = 1.3; chk('D2.6 U for (w/2)Z', np.diag([np.exp(-1j * w * t / 2), np.exp(1j * w * t / 2)]), expm(-1j * w / 2 * Z * t))
for t in np.linspace(0, 4 * np.pi, 9):
    ps = expm(-1j * w / 2 * Z * t / w) @ kp                     # omega t = t
    chk(f'Fig beat P(+) = cos^2(wt/2) at {t:.2f}', np.cos(t / 2)**2, born(kp, ps)); chk('Fig beat P(0) = 1/2', 0.5, born(k0, ps))
H10 = np.diag([1, 3]).astype(complex)
for t, val in [(np.pi / 4, 0.5), (np.pi / 2, 0)]:
    ps = expm(-1j * H10 * t) @ kp
    chk(f'Ex2.10 P(+) at t={t:.3f}', val, born(kp, ps)); chk('Ex2.10 P(+) = cos^2 t', np.cos(t)**2, born(kp, ps))
ps = expm(-1j * H10 * np.pi / 2) @ kp; chk('Ex2.10 t=pi/2 state is |-> up to phase', 1, born(km, ps))
chk('Ex2.10 |1+e^{-iu}|^2 = 2 + 2cos u', 2 + 2 * np.cos(0.9), abs(1 + np.exp(-0.9j))**2)
Ox, Oy, Dl = 0.8, 0.3, 0.5; Om = np.sqrt(Ox**2 + Oy**2 + Dl**2); nn = np.array([Ox, Oy, Dl]) / Om
Hd_ = 0.5 * (Ox * X + Oy * Y + Dl * Z); t = 1.7
chk('driven: U closed form', np.cos(Om * t / 2) * I2 - 1j * np.sin(Om * t / 2) * sum(nn[a] * S[a] for a in range(3)), expm(-1j * Hd_ * t))
ts = np.linspace(0, 40, 4001); P1 = [born(k1, expm(-1j * Hd_ * tt) @ k0) for tt in ts]
chk('driven: max P(1) = (Ox^2+Oy^2)/Omega^2', (Ox**2 + Oy**2) / Om**2, max(P1), tol=1e-4)
chk('driven: P(1) = (nx^2+ny^2) sin^2(Omega t/2)', (nn[0]**2 + nn[1]**2) * np.sin(Om * 1.1 / 2)**2, born(k1, expm(-1j * Hd_ * 1.1) @ k0))
chk('on resonance: pi pulse is a bit flip; pi/2 gives an even superposition', [1, 0.5], [born(k1, expm(-1j * 0.5 * X * np.pi) @ k0), born(k1, expm(-1j * 0.5 * X * np.pi / 2) @ k0)])
Ox = 1.0; Om = np.sqrt(2) * Ox; nn = np.array([1, 0, 1]) / s2
chk('Ex2.11 Omega = sqrt2 Ox, n.s = H', Hd, sum(nn[a] * S[a] for a in range(3)))
Up = expm(-1j * 0.5 * (Ox * X + Ox * Z) * (np.pi / Om))
chk('Ex2.11 U = -iH, U|0> = -i|+>', [-1j * Hd, -1j * kp], [Up, Up @ k0]); chk('Ex2.11 P(1) = 1/2', 0.5, born(k1, Up @ k0))
P1 = [born(k1, expm(-1j * 0.5 * (Ox * X + Ox * Z) * tt) @ k0) for tt in np.linspace(0, 30, 3001)]
chk('Ex2.11 ceiling 1/2', 0.5, max(P1), tol=1e-4)
for r, val in [(0, 1), (0.5, 0.8), (1, 0.5), (4, 0.059)]:
    chk(f'Fig driveaxis max P(1) at D/Ox={r}', val, round(1 / (1 + r * r), 3))
    tru(f'Fig driveaxis angle atan({r})', f'Math.atan(r)' in figjs)

# ---- 2.7 finite shots
for N in [1, 7, 50]:
    p = 0.3; Ks = np.arange(N + 1); from scipy.stats import binom
    chk(f'D2.7 Var(K/N) = p(1-p)/N, N={N}', p * (1 - p) / N, binom.var(N, p) / N**2)
chk('worst case 1/(2 sqrt N)', 1 / (2 * np.sqrt(400)), np.sqrt(0.25 / 400))
chk('SE 0.01 worst case needs 2500; 0.001 needs 250000', [2500, 250000], [0.25 / 0.01**2, 0.25 / 0.001**2])
chk('+-1 observable SE = sqrt((1-<A>^2)/N)', np.sqrt((1 - 0.36) / 100), 2 * np.sqrt(0.8 * 0.2 / 100))
chk('D2.7 check: sqrt(0.25/1000) ~ 0.0158', 0.0158, round(np.sqrt(0.25 / 1000), 4))
chk('Ex2.12 N = 1600, worst 2500, half error 6400', [1600, 2500, 6400, 4 * 1600], [0.16 / 0.01**2, 0.25 / 0.01**2, 0.16 / 0.005**2, 0.16 / 0.005**2])
chk('Ex2.12 check sqrt(0.16/1600) = 0.01', 0.01, np.sqrt(0.16 / 1600))
ks = np.linspace(1, 7, 7)
chk('Fig shots slope -1/2 (both lines)', [-0.5, -0.5], [np.polyfit(ks, np.log10(np.sqrt(0.25 / 10**ks)), 1)[0], np.polyfit(ks, np.log10(np.sqrt(0.09 / 10**ks)), 1)[0]])
tru('Fig shots p=0.1 line stays above 1e-4 up to its end', np.log10(0.3) - 6.95 / 2 >= -4)
tru('Fig shots: p=0.1 smaller SE, larger relative SE', np.sqrt(0.09) < 0.5 and np.sqrt(0.09) / 0.1 > 0.5 / 0.5)

bad = [n for n, ok in res if not ok]
for n in bad: print('FAIL', n)
print(f'{len(res) - len(bad)} passed, {len(bad)} failed')
root = pathlib.Path(__file__).resolve().parents[3]
out = subprocess.run([sys.executable, '-B', str(root / 'verify' / 'notes_c2.py')], capture_output=True, text=True, cwd=root)
print('verify/notes_c2.py:', out.stdout.strip().splitlines()[-1] if out.stdout.strip() else out.stderr[-400:])
sys.exit(1 if bad or out.returncode else 0)
