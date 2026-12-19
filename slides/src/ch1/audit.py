"""Recompute every number on the Ch. 1 slides and compare it with the value the slide states.
Run from slides/: ../../communication-systems/.venv/bin/python -B src/ch1/audit.py
Prints one line per check, then runs verify/notes_c1.py, which re-derives the notes' own numbers."""
import pathlib, subprocess, sys
import numpy as np
from scipy.integrate import quad
from scipy.linalg import expm, sqrtm

res = []                                                       # (name, ok)
def chk(name, stated, got, tol=1e-12):                         # compare numbers, vectors or matrices
    flat = lambda x: np.concatenate([np.ravel(np.asarray(e, complex)) for e in x]) if isinstance(x, list) else np.ravel(np.asarray(x, complex))
    s, g = flat(stated), flat(got)                              # lists may mix numbers, vectors and matrices
    ok = s.shape == g.shape and np.allclose(s, g, atol=tol, rtol=0)
    res.append((name, ok))
def tru(name, cond):                                           # a stated yes/no fact
    res.append((name, bool(cond)))

s2, s3, s5, s6 = np.sqrt(2), np.sqrt(3), np.sqrt(5), np.sqrt(6)
k0, k1 = np.array([1, 0]), np.array([0, 1])
kp, km = (k0 + k1) / s2, (k0 - k1) / s2
I2 = np.eye(2); X = np.array([[0, 1], [1, 0]]); Y = np.array([[0, -1j], [1j, 0]]); Z = np.diag([1, -1])
H = np.array([[1, 1], [1, -1]]) / s2
ip = np.vdot                                                    # inner product, conjugates the first argument
outer = lambda a, b: np.outer(a, np.conj(b))                    # |a><b|

# ---- 1.1 Example 1.1: normalising a ket
v = np.array([1, 2j])
chk('Ex1.1 |2i|^2 = 4', 4, abs(2j)**2); chk('Ex1.1 ||v||^2 = 5', 5, ip(v, v)); chk('Ex1.1 ||v|| = sqrt5', s5, np.linalg.norm(v))
psi = v / np.linalg.norm(v)
chk('Ex1.1 normalised amplitudes 1/sqrt5, 2i/sqrt5', [1 / s5, 2j / s5], psi)
chk('Ex1.1 |beta|^2 = 4/5', 0.8, abs(psi[1])**2); chk('Ex1.1 |alpha|^2 = 1/5', 0.2, abs(psi[0])**2)
chk('Ex1.1 error: (2i)^2 = -4, length 1-4 = -3', [-4, -3], [(2j)**2, 1 + (2j)**2])
# Derivation 1.1, swap and check on numbers
a, b = np.array([1, 1j]), np.array([2, 1])
chk('D1.1 <a|b> = 2-i', 2 - 1j, ip(a, b)); chk('D1.1 <b|a> = 2+i = conj', 2 + 1j, ip(b, a))
chk('D1.1 (1,i) without conjugate: 1+i^2 = 0', 0, a @ a)
rng = np.random.default_rng(1)
for _ in range(3):                                              # swap conjugates, <a|a> real non-negative
    p, q = rng.normal(size=3) + 1j * rng.normal(size=3), rng.normal(size=3) + 1j * rng.normal(size=3)
    chk('D1.1 <q|p> = <p|q>* (random)', np.conj(ip(p, q)), ip(q, p))
    tru('D1.1 <p|p> real and >= 0 (random)', abs(ip(p, p).imag) < 1e-12 and ip(p, p).real >= 0)
    tru('D1.1 Cauchy-Schwarz holds (random)', abs(ip(p, q)) <= np.linalg.norm(p) * np.linalg.norm(q))
# Example 1.2 and the mistake box
a, b = np.array([1, 1j]) / s2, np.array([1, -1j]) / s2
chk('Ex1.2 bra <a| = (1,-i)/sqrt2', [1 / s2, -1j / s2], np.conj(a))
chk('Ex1.2 <a|b> = 0', 0, ip(a, b)); chk('Ex1.2 without conjugate = 1', 1, a @ b)
# Cauchy-Schwarz derivation: split b along unit a, Pythagoras
a = np.array([1, 1j, 0]) / s2; b = np.array([2, -1, 1j])
bp = b - ip(a, b) * a
chk('D1.1 CS <a|b_perp> = 0', 0, ip(a, bp)); chk('D1.1 CS ||b||^2 = |<a|b>|^2 + ||b_perp||^2', ip(b, b).real, abs(ip(a, b))**2 + ip(bp, bp).real)
# Overlap figure: |<0|psi(theta)>|^2 at 0, pi/2, pi
for th, val in [(0, 1), (np.pi / 2, 0.5), (np.pi, 0)]:
    chk(f'Fig overlap at theta = {th:.3f} is {val}', val, abs(ip(k0, np.cos(th / 2) * k0 + np.sin(th / 2) * k1))**2)
# Coefficients in a basis
chk('basis |0> = (|+> + |->)/sqrt2', k0, (kp + km) / s2)
chk('basis coefficient <e_j|v> = v_j', [ip(k0, psi), ip(k1, psi)], psi)
# Example 1.3: change of basis
pi_, mi_ = np.array([1, 1j]) / s2, np.array([1, -1j]) / s2
cp, cm = ip(pi_, k1), ip(mi_, k1)
chk('Ex1.3 <+i| = (1,-i)/sqrt2 and <-i| = (1,i)/sqrt2', [[1, -1j], [1, 1j]], [np.conj(pi_) * s2, np.conj(mi_) * s2])
chk('Ex1.3 <+i|1> = -i/sqrt2', -1j / s2, cp); chk('Ex1.3 <-i|1> = i/sqrt2', 1j / s2, cm)
chk('Ex1.3 rebuild gives |1>', k1, cp * pi_ + cm * mi_); chk('Ex1.3 squared moduli 1/2 each', [0.5, 0.5], [abs(cp)**2, abs(cm)**2])
wp, wm = pi_ @ k1, mi_ @ k1                                     # the slip: no conjugate
chk('Ex1.3 error: +i/sqrt2 and -i/sqrt2', [1j / s2, -1j / s2], [wp, wm]); chk('Ex1.3 error rebuilds -|1>', -k1, wp * pi_ + wm * mi_)
chk('Ex1.3 error on |+> rebuilds |->', km, (pi_ @ kp) * pi_ + (mi_ @ kp) * mi_)

# ---- 1.2 Derivation 1.2
z = -1 + 1j
chk('D1.2 |z|^2 = x^2 + y^2', 2, (np.conj(z) * z).real); chk('D1.2 r = sqrt2', s2, abs(z))
chk('D1.2 atan2(1,-1) = 3pi/4', 3 * np.pi / 4, np.angle(z)); chk('D1.2 (-1+i) i = -1-i', -1 - 1j, z * 1j)
chk('D1.2 angle of -1-i is 5pi/4 (mod 2pi)', 5 * np.pi / 4, np.angle(z * 1j) % (2 * np.pi)); chk('D1.2 |(-1+i) i| = sqrt2', s2, abs(z * 1j))
chk('D1.2 |e^{i g}| = 1', 1, abs(np.exp(0.7j)))
chk('phase box: arctan(y/x) for -1+i = -pi/4', -np.pi / 4, np.arctan(1 / -1))
chk('phase box: -pi/4 points at 1-i', (1 - 1j) / s2, np.exp(-1j * np.pi / 4))
chk('Fig argand: conjugate of 2+1.5i is 2-1.5i (reflection)', 2 - 1.5j, np.conj(2 + 1.5j))
# Global and relative phase
ph, pv = rng.normal(size=2) + 1j * rng.normal(size=2), rng.normal(size=2) + 1j * rng.normal(size=2)
chk('global phase leaves |<phi|psi>|^2 unchanged', abs(ip(ph, pv))**2, abs(ip(ph, np.exp(1.3j) * pv))**2)
chk('|+> and |-> give 1/2 each in Z basis', [0.5, 0.5, 0.5, 0.5], [abs(kp[0])**2, abs(kp[1])**2, abs(km[0])**2, abs(km[1])**2])
chk('H|+> = |0>, H|-> = |1>', [k0, k1], [H @ kp, H @ km])
chk('Fig phasebars: P after H on |+> = (1,0), on |-> = (0,1)', [1, 0, 0, 1], [*abs(H @ kp)**2, *abs(H @ km)**2])
# Example 1.4
out = H @ (np.array([1, 1j]) / s2)
chk('Ex1.4 amplitudes (1+i)/2, (1-i)/2', [(1 + 1j) / 2, (1 - 1j) / 2], out); chk('Ex1.4 P(0) = P(1) = 1/2', [0.5, 0.5], abs(out)**2)
chk('Ex1.4 |1 +- i|^2 = 2', [2, 2], [abs(1 + 1j)**2, abs(1 - 1j)**2])
chk('Ex1.4 relative phase factor 1 gives P(0) = 1', 1, abs((H @ (np.array([1, 1]) / s2))[0])**2)
chk('Ex1.4 relative phase factor -1 gives P(0) = 0', 0, abs((H @ (np.array([1, -1]) / s2))[0])**2)
tru('trap: a qubit phase is global alone, relative in a controlled branch', not np.allclose(abs(np.kron(k0, kp) + np.kron(k1, -kp)), 0) and
    abs(ip((np.kron(k0, kp) + np.kron(k1, kp)) / s2, (np.kron(k0, kp) + np.kron(k1, -kp)) / s2)) < 1e-12)

# ---- 1.3 outer products, projectors, identity
av, bv = rng.normal(size=3) + 1j * rng.normal(size=3), rng.normal(size=3) + 1j * rng.normal(size=3); vv = rng.normal(size=3) + 1j * rng.normal(size=3)
chk('outer (|a><b|)_jk = a_j b_k*', av[1] * np.conj(bv[2]), outer(av, bv)[1, 2])
chk('D1.3 (|a><b|)|v> = <b|v>|a>', ip(bv, vv) * av, outer(av, bv) @ vv)
chk('D1.3 |+><0| = [[1,0],[1,0]]/sqrt2', np.array([[1, 0], [1, 0]]) / s2, outer(kp, k0))
al, be = 0.3 + 0.2j, -0.7 + 0.1j
chk('D1.3 |+><0|(a,b) = a|+>', al * kp, outer(kp, k0) @ np.array([al, be]))
chk('shapes: <a|b> 1x1, |a><b| nxn, a(x)b length nm', [1, 9, 6], [np.size(ip(av, bv)), outer(av, bv).size, np.kron(av, bv[:2]).size])
P = outer(kp, kp)
chk('projector P^2 = P, P = P^dagger', [P, P], [P @ P, P.conj().T]); chk('projector eigenvalues 0 and 1', [0, 1], np.linalg.eigvalsh(P))
chk('P_+|0> = (|0>+|1>)/2, length 1/sqrt2', [0.5, 0.5, 1 / s2], [*(P @ k0), np.linalg.norm(P @ k0)])
chk('lost squared length 1 - 1/2 = 1/2 = P(-)', 0.5, 1 - np.linalg.norm(P @ k0)**2); chk('... equals |<-|0>|^2', 0.5, abs(ip(km, k0))**2)
u = kp; vv2 = np.array([0.6, 0.8j])
chk('D1.3 removed part orthogonal to u', 0, ip(u, vv2 - outer(u, u) @ vv2))
vproj = np.array([s3 / 2, 0.5]); P1 = outer(k1, k1)
chk('D1.3 P1 v = 1/2 |1>, length 1/2', [0, 0.5, 0.5], [*(P1 @ vproj), np.linalg.norm(P1 @ vproj)])
chk('D1.3 X-basis projectors add to I', I2, outer(kp, kp) + outer(km, km))
chk('D1.3 |+><+| = [[1,1],[1,1]]/2, |-><-| = [[1,-1],[-1,1]]/2', [[[.5, .5], [.5, .5]], [[.5, -.5], [-.5, .5]]], [outer(kp, kp), outer(km, km)])
chk('D1.3 <0|1> by insertion: 1/2 - 1/2 = 0', [0, 0.5, -0.5], [ip(k0, kp) * ip(kp, k1) + ip(k0, km) * ip(km, k1), ip(k0, kp) * ip(kp, k1), ip(k0, km) * ip(km, k1)])

# ---- 1.4 Gram-Schmidt
def gs(V):                                                      # the formula on the slide (classical)
    E = []
    for v in V:
        u = v - sum(ip(e, v) * e for e in E); E.append(u / np.linalg.norm(u))
    return E
v1, v2 = np.array([1., 1]), np.array([1., 0])
e1, e2 = gs([v1, v2])
chk('Ex1.5 ||v1|| = sqrt2, e1 = (1,1)/sqrt2', [s2, *(np.array([1, 1]) / s2)], [np.linalg.norm(v1), *e1])
chk('Ex1.5 <e1|v2> = 1/sqrt2', 1 / s2, ip(e1, v2)); u2 = v2 - ip(e1, v2) * e1
chk('Ex1.5 u2 = (1/2,-1/2), ||u2|| = 1/sqrt2', [0.5, -0.5, 1 / s2], [*u2, np.linalg.norm(u2)])
chk('Ex1.5 e2 = (1,-1)/sqrt2 = |->, e1 = |+>', [km, kp], [e2, e1]); chk('Ex1.5 <e1|e2> = 0', 0, ip(e1, e2))
w = v2 - ip(v1, v2) * v1
chk('Ex1.5 error: (1,0) - (1,1) = (0,-1), <v1|.> = -1', [0, -1, -1], [*w, ip(v1, w)])
fig_u2 = np.array([0.5, -0.5]); tru('Fig gram: u2 at a right angle to e1', abs(ip(e1, fig_u2)) < 1e-12)
V = [np.array([1., 1, 0]), np.array([1., 0, 1]), np.array([0., 1, 1])]
E = gs(V)
chk('Ex1.6 ||v1|| = sqrt2, e1 = (1,1,0)/sqrt2', [s2, *(np.array([1, 1, 0]) / s2)], [np.linalg.norm(V[0]), *E[0]])
u2 = V[1] - ip(E[0], V[1]) * E[0]
chk('Ex1.6 <e1|v2> = 1/sqrt2, u2 = (1/2,-1/2,1)', [1 / s2, 0.5, -0.5, 1], [ip(E[0], V[1]), *u2]); chk('Ex1.6 <e1|u2> = 0', 0, ip(E[0], u2))
chk('Ex1.6 ||u2||^2 = 3/2, e2 = (1,-1,2)/sqrt6', [1.5, *(np.array([1, -1, 2]) / s6)], [ip(u2, u2), *E[1]])
chk('Ex1.6 (1/2) sqrt(2/3) = 1/sqrt6', 1 / s6, 0.5 * np.sqrt(2 / 3))
chk('Ex1.6 <e1|v3> = 1/sqrt2, <e2|v3> = 1/sqrt6', [1 / s2, 1 / s6], [ip(E[0], V[2]), ip(E[1], V[2])])
u3 = V[2] - ip(E[0], V[2]) * E[0] - ip(E[1], V[2]) * E[1]
chk('Ex1.6 projections 1/2 and 1/6', [0.5, 1 / 6], [ip(E[0], V[2]) / s2, ip(E[1], V[2]) / s6])
chk('Ex1.6 u3 = (-2/3,2/3,2/3), ||u3||^2 = 4/3, ||u3|| = 2/sqrt3', [-2 / 3, 2 / 3, 2 / 3, 4 / 3, 2 / s3], [*u3, ip(u3, u3), np.linalg.norm(u3)])
chk('Ex1.6 e3 = (-1,1,1)/sqrt3', np.array([-1, 1, 1]) / s3, E[2]); chk('Ex1.6 E^T E = I', np.eye(3), np.array(E) @ np.array(E).T)
chk('Ex1.6 check sums -1+1+0, -1-1+2, 1-1+0 = 0', [0, 0, 0], [np.array([1, 1, 0]) @ [-1, 1, 1], np.array([1, -1, 2]) @ [-1, 1, 1], np.array([1, 1, 0]) @ [1, -1, 2]])
w = V[1] - V[0]; chk('Ex1.6 error: (0,-1,1), <v1|.> = -1 (not 0)', [0, -1, 1, -1], [*w, ip(V[0], w)])
Q, _ = np.linalg.qr(np.array(V).T); chk('QR columns span the same space as Gram-Schmidt (up to sign)', np.abs(np.array(E).T), np.abs(Q))
# the conditioning figure: the same recursion, the same inputs; classical loses digits, modified keeps more
def gs2(V, mod):
    E = []
    for v in V:
        u = v.copy()
        for e in E: u = u - (e @ u if mod else e @ v) * e
        E.append(u / np.linalg.norm(u))
    return np.array(E)
nax = np.array([1, 2, 3]) / np.linalg.norm([1, 2, 3]); CA, SA = np.cos(0.7), np.sin(0.7)
turn = lambda v: v * CA + np.cross(nax, v) * SA + nax * (nax @ v) * (1 - CA)
def digits(k, mod):
    th = 10.0**-k; w = np.array([np.cos(th / 2), np.sin(th / 2), 1e-6])
    Vs = [turn(x) for x in (np.array([1., 0, 0]), np.array([np.cos(th), np.sin(th), 0]), w / np.linalg.norm(w))]
    Eg = gs2(Vs, mod); return -np.log10(max(np.max(np.abs(Eg @ Eg.T - np.eye(3))), 1e-17))
dc, dm = digits(9, False), digits(9, True)
tru(f'Fig conditioning: at -log10 theta = 9 classical keeps few digits ({dc:.1f})', dc < 3)
tru(f'Fig conditioning: modified keeps more digits than classical ({dm:.1f} > {dc:.1f})', dm > dc + 3)
tru('Fig conditioning: classical loses digits as inputs become parallel', digits(0, False) - dc > 6)

# ---- 1.5 tensor product
a2, b2 = rng.normal(size=2), rng.normal(size=2)
chk('tensor of columns = (a1b1, a1b2, a2b1, a2b2)', [a2[0] * b2[0], a2[0] * b2[1], a2[1] * b2[0], a2[1] * b2[1]], np.kron(a2, b2))
A3, B3 = rng.normal(size=(2, 2)), rng.normal(size=(2, 2))
chk('A (x) B block (i,j) = A_ij B', A3[1, 0] * B3, np.kron(A3, B3)[2:, :2])
chk('|10> = |1>(x)|0> is entry 2', np.eye(4)[2], np.kron(k1, k0))
c2, d2 = rng.normal(size=2) + 1j * rng.normal(size=2), rng.normal(size=2) + 1j * rng.normal(size=2)
chk('D1.5 <a(x)b|c(x)d> = <a|c><b|d>', ip(a2, c2) * ip(b2, d2), ip(np.kron(a2, b2), np.kron(c2, d2)))
chk('D1.5 (A(x)B)(a(x)b) = Aa (x) Bb', np.kron(A3 @ a2, B3 @ b2), np.kron(A3, B3) @ np.kron(a2, b2))
chk('D1.5 (X(x)I)|10> = |00>', np.kron(k0, k0), np.kron(X, I2) @ np.kron(k1, k0)); chk('D1.5 <0+|0-> = 1 x 0 = 0', 0, ip(np.kron(k0, kp), np.kron(k0, km)))
from functools import reduce
chk('dim (C^2)^(x)n = 2^n for n = 1..4', [2, 4, 8, 16], [reduce(np.kron, [np.ones(2)] * n).size for n in range(1, 5)])
chk('Fig tree: 1, 2, 4, 8 strings', [1, 2, 4, 8], [2**k for k in range(4)])
chk('Ex1.7 2^30 = 1024^3 = 1 073 741 824', [1073741824, 1073741824], [2**30, 1024**3]); chk('Ex1.7 2^30 ~ 1.07e9', 1.07e9, 2**30, 0.005e9)
chk('Ex1.7 x16 = 17 179 869 184', 17179869184, 2**30 * 16); chk('Ex1.7 ~ 1.72e10 bytes', 1.72e10, 2**30 * 16, 0.005e10); chk('Ex1.7 ~ 17 GB', 17, 2**30 * 16 / 1e9, 0.5)
chk('Ex1.7 2^50 ~ 1.13e15', 1.13e15, 2**50, 0.005e15); chk('Ex1.7 x16 ~ 1.8e16 bytes ~ 18 PB', [1.8e16, 18], [2**50 * 16, 2**50 * 16 / 1e15], 0.05e16)
chk('Ex1.7 2^20 = 1 048 576 ~ 1e6', [1048576, 1e6], [2**20, 2**20], 0.05e6); chk('Ex1.7 ratio of answers = 2^20', 2**20, (2**50 * 16) / (2**30 * 16))
tru('Ex1.7 16 GB = 1.6e10 bytes < 1.72e10 bytes', 16e9 < 2**30 * 16); chk('Ex1.7 error: 2n = 60 amplitudes, 960 bytes', [60, 960], [2 * 30, 2 * 30 * 16])

# ---- 1.6 adjoint, Hermitian, unitary
A = rng.normal(size=(3, 3)) + 1j * rng.normal(size=(3, 3)); B = rng.normal(size=(3, 3)) + 1j * rng.normal(size=(3, 3))
vv, ww = rng.normal(size=3) + 1j * rng.normal(size=3), rng.normal(size=3) + 1j * rng.normal(size=3)
chk('D1.6 <v|A^dag w> = <Av|w>', ip(A @ vv, ww), ip(vv, A.conj().T @ ww)); chk('D1.6 (AB)^dag = B^dag A^dag', B.conj().T @ A.conj().T, (A @ B).conj().T)
A = np.array([[1, 2j], [2j, 3]]); chk('D1.6 A^dag = [[1,-2i],[-2i,3]]', [[1, -2j], [-2j, 3]], A.conj().T); tru('D1.6 A is not Hermitian', not np.allclose(A, A.conj().T))
Hh = rng.normal(size=(3, 3)) + 1j * rng.normal(size=(3, 3)); Hh = Hh + Hh.conj().T
tru('Hermitian eigenvalues are real (random)', np.allclose(np.linalg.eigvals(Hh).imag, 0, atol=1e-10))
A = np.array([[3, 1 - 1j], [1 + 1j, 2]])
chk('Ex1.8 (1-i)(1+i) = 2', 2, (1 - 1j) * (1 + 1j)); chk('Ex1.8 char poly lambda^2 - 5 lambda + 4', [1, -5, 4], np.poly(A))
chk('Ex1.8 eigenvalues 1, 4', [1, 4], np.linalg.eigvalsh(A))
v = np.array([1 - 1j, 1]) / s3; w = np.array([1 - 1j, -2]) / s6
chk('Ex1.8 A v = 4 v, A w = w', [4 * v, w], [A @ v, A @ w]); chk('Ex1.8 |1-i|^2 + 1 = 3, 2 + 4 = 6', [3, 6], [abs(1 - 1j)**2 + 1, abs(1 - 1j)**2 + 4])
chk('Ex1.8 ||v|| = ||w|| = 1', [1, 1], [np.linalg.norm(v), np.linalg.norm(w)])
chk('Ex1.8 <v|w> = [2-2]/sqrt18 = 0', [0, 2], [ip(v, w), np.conj(1 - 1j) * (1 - 1j)])
chk('Ex1.8 trace 5, det 4', [5, 4], [np.trace(A), np.linalg.det(A)]); chk('Ex1.8 (1+i)(1-i) - 2 = 0', 0, (1 + 1j) * (1 - 1j) - 2)
chk('Ex1.8 error: (1-i)^2 = -2i', -2j, (1 - 1j)**2); r = np.roots([1, -5, 6 + 2j])
tru('Ex1.8 error: lambda^2 - 5 lambda + 6 + 2i has complex roots', np.all(np.abs(r.imag) > 1e-6))
S = np.array([[1, 1], [0, 1]])
chk('shear: det 1, (0,1) -> (1,1) of length sqrt2', [1, 1, 1, s2], [np.linalg.det(S), *(S @ k1), np.linalg.norm(S @ k1)]); tru('shear is not unitary', not np.allclose(S.conj().T @ S, I2))
U = rng.normal(size=(3, 3)) + 1j * rng.normal(size=(3, 3)); U = np.linalg.qr(U)[0]
chk('unitary preserves overlaps (random)', ip(vv, ww), ip(U @ vv, U @ ww))
U = np.array([[0, 1j], [1j, 0]])
chk('D1.6 (U^dag U)_jk = <col_j|col_k>', U.conj().T @ U, [[ip(U[:, j], U[:, k]) for k in range(2)] for j in range(2)])
chk('D1.6 U = [[0,i],[i,0]]: column norms 1, 1, overlap 0, U^dag U = I', [1, 1, 0, I2], [np.linalg.norm(U[:, 0]), np.linalg.norm(U[:, 1]), ip(U[:, 0], U[:, 1]), U.conj().T @ U])
chk('D1.6 U(1,1) = i(1,1), U(1,-1) = -i(1,-1)', [1j * np.array([1, 1]), -1j * np.array([1, -1])], [U @ [1, 1], U @ [1, -1]])
chk('D1.6 eigenvalues +-i, modulus 1', [1, 1], np.abs(np.linalg.eigvals(U)))
G = rng.normal(size=(2, 2)) + 1j * rng.normal(size=(2, 2)); G = G + G.conj().T; Ut = expm(-1j * 0.9 * G)
chk('e^{-i theta G} is unitary for Hermitian G', I2, Ut.conj().T @ Ut)
for name, sg in [('X', X), ('Y', Y), ('Z', Z)]:
    chk(f'D1.6 {name}^2 = I', I2, sg @ sg)
    for th in (0.4, 2.1, 5.0):
        chk(f'D1.6 closed form = expm for {name}, theta = {th}', expm(-1j * th * sg / 2), np.cos(th / 2) * I2 - 1j * np.sin(th / 2) * sg)
chk('D1.6 (-i)^(2m) = (-1)^m, (-i)^(2m+1) = -i(-1)^m, m = 3', [-1, 1j], [(-1j)**6, (-1j)**7])
chk('D1.6 theta = pi, X: -iX', -1j * X, expm(-1j * np.pi * X / 2))
Rz = lambda th: np.cos(th / 2) * I2 - 1j * np.sin(th / 2) * Z
chk('D1.6 Rz(theta) = diag(e^{-i theta/2}, e^{i theta/2})', np.diag([np.exp(-0.65j), np.exp(0.65j)]), Rz(1.3))
chk('D1.6 cos(pi/6) = sqrt3/2, sin(pi/6) = 1/2', [s3 / 2, 0.5], [np.cos(np.pi / 6), np.sin(np.pi / 6)])
chk('D1.6 Rz(pi/3) = diag(e^{-i pi/6}, e^{i pi/6}), ratio e^{i pi/3}', [np.diag([np.exp(-1j * np.pi / 6), np.exp(1j * np.pi / 6)]), np.exp(1j * np.pi / 3)],
    [Rz(np.pi / 3), Rz(np.pi / 3)[1, 1] / Rz(np.pi / 3)[0, 0]])
chk('D1.6 Rz(2pi) = -I, Rz(4pi) = I', [-I2, I2], [Rz(2 * np.pi), Rz(4 * np.pi)])
chk('Fig half angle: at 2pi cos = -1, sin = 0', [-1, 0], [np.cos(np.pi), np.sin(np.pi)])

# ---- 1.7 spectral theorem and functions
A = rng.normal(size=(2, 2)); lam = np.linalg.eigvals(A)
chk('2x2 eigenvalues solve lambda^2 - tr lambda + det = 0', [0, 0], [l**2 - np.trace(A) * l + np.linalg.det(A) for l in lam], 1e-10)
chk('D1.7 det(A - lambda I) = 0 at an eigenvalue', 0, np.linalg.det(A - lam[0] * I2), 1e-10)
Pp, Pm = outer(kp, kp), outer(km, km)
chk('D1.7 spectral: A = sum lambda_k P_k (random Hermitian)', Hh, sum(l * outer(x, x) for l, x in (lambda w, V: zip(w, V.T))(*np.linalg.eigh(Hh))))
chk('D1.7 P_j P_k = delta_jk P_k', [Pp, Pm, 0 * I2], [Pp @ Pp, Pm @ Pm, Pp @ Pm])
M = 4 * Pp - Pm
chk('D1.7 4P+ - P- = [[3/2,5/2],[5/2,3/2]]', [[1.5, 2.5], [2.5, 1.5]], M); chk('D1.7 trace 3, det 9/4 - 25/4 = -4', [3, -4, -4], [np.trace(M), np.linalg.det(M), 9 / 4 - 25 / 4])
chk('D1.7 eigenvalues 4 and -1', [-1, 4], np.linalg.eigvalsh(M))
chk('D1.7 A^2 = sum lambda^2 P (random Hermitian)', Hh @ Hh, sum(l**2 * outer(x, x) for l, x in (lambda w, V: zip(w, V.T))(*np.linalg.eigh(Hh))))
N = 4 * Pp + 9 * Pm; R = 2 * Pp + 3 * Pm
chk('D1.7 sqrt(4P+ + 9P-) = 2P+ + 3P- = [[5/2,-1/2],[-1/2,5/2]]', [[2.5, -0.5], [-0.5, 2.5]], R); chk('D1.7 ... equals scipy sqrtm', sqrtm(N), R)
chk('D1.7 R^2 = [[13/2,-5/2],[-5/2,13/2]] = 4P+ + 9P-', [[[6.5, -2.5], [-2.5, 6.5]], N], [R @ R, R @ R]); chk('D1.7 25/4 + 1/4 = 13/2, -5/4 - 5/4 = -5/2', [6.5, -2.5], [25 / 4 + 1 / 4, -5 / 4 - 5 / 4])
A = np.array([[2, 1], [1, 2]])
chk('Ex1.9 (2-l)^2 - 1 = 0 at 1 and 3; eigenvalues 1, 3', [0, 0, 1, 3], [(2 - 1)**2 - 1, (2 - 3)**2 - 1, *np.linalg.eigvalsh(A)])
chk('Ex1.9 A|+> = 3|+>, A|-> = |->', [3 * kp, km], [A @ kp, A @ km]); chk('Ex1.9 A = 3P+ + P-', A, 3 * Pp + Pm)
for t in (0.0, 0.8, 2.5):
    chk(f'Ex1.9 e^(-iAt) = e^(-3it)P+ + e^(-it)P- at t = {t}', expm(-1j * A * t), np.exp(-3j * t) * Pp + np.exp(-1j * t) * Pm)
chk('Ex1.9 A(1,1) = (3,3); trace 4; det 3', [3, 3, 4, 3], [*(A @ [1, 1]), np.trace(A), np.linalg.det(A)]); chk('Ex1.9 at t = 0: P+ + P- = I', I2, Pp + Pm)
eX = expm(X)
chk('box e^X = cosh1 I + sinh1 X, entries 1.5431, 1.1752', [np.cosh(1) * I2 + np.sinh(1) * X, 1.5431, 1.1752], [eX, eX[0, 0], eX[0, 1]], 5e-5)
chk('box e^X eigenvalues e^-1, e', [np.exp(-1), np.e], np.linalg.eigvalsh(eX))
EW = np.exp(X)                                                 # entry by entry
chk('box entrywise exp = [[1,e],[e,1]], eigenvalues 1 - e, 1 + e', [[[1, np.e], [np.e, 1]], [1 - np.e, 1 + np.e]], [EW, np.linalg.eigvalsh(EW)])
tru('box: 1 - e < 0, so not exp of a Hermitian matrix', 1 - np.e < 0)

# ---- 1.8 Dirac notation
chk('Ex1.10 elements <0|X|0>, <0|X|1>, <1|X|0>, <1|X|1> = 0, 1, 1, 0', [0, 1, 1, 0], [ip(k0, X @ k0), ip(k0, X @ k1), ip(k1, X @ k0), ip(k1, X @ k1)])
chk('Ex1.10 X = |0><1| + |1><0|', X, outer(k0, k1) + outer(k1, k0)); chk('Ex1.10 A = sum |e_j><e_j|A|e_k><e_k|', X, sum(ip(e, X @ f) * outer(e, f) for e in (k0, k1) for f in (k0, k1)))
chk('Ex1.10 X|+> = |+>, <+|X|+> = 1', [kp, 1], [X @ kp, ip(kp, X @ kp)])
chk('Ex1.10 |0><1| sends |1> to |0> and |0> to zero', [k0, 0 * k0], [outer(k0, k1) @ k1, outer(k0, k1) @ k0])
Rz3 = Rz(0.6); tru('order: H, then Rz, then H is the matrix product H Rz H (applied right to left)', np.allclose(H @ Rz3 @ H @ k0, H @ (Rz3 @ (H @ k0))))

# ---- 1.9 function spaces
chk('D1.9 (1/pi) int sin cos over [-pi,pi] = 0', 0, quad(lambda x: np.sin(x) * np.cos(x), -np.pi, np.pi)[0] / np.pi)
chk('D1.9 ||sin/sqrt pi||^2 = 1; ||cos/sqrt pi||^2 = 1', [1, 1], [quad(lambda x: np.sin(x)**2, -np.pi, np.pi)[0] / np.pi, quad(lambda x: np.cos(x)**2, -np.pi, np.pi)[0] / np.pi])
chk('D1.9 int (1 - cos 2x)/2 over [-pi,pi] = pi', np.pi, quad(lambda x: 0.5 * (1 - np.cos(2 * x)), -np.pi, np.pi)[0])
chk('D1.9 f = 1 on [0,4]: ||f||^2 = 4, ||f|| = 2, ||f/2|| = 1', [4, 2, 1], [quad(lambda x: 1, 0, 4)[0], np.sqrt(quad(lambda x: 1, 0, 4)[0]), np.sqrt(quad(lambda x: 0.25, 0, 4)[0])])
cn = np.sqrt([0.5, 0.3, 0.2]) * np.exp(1j * np.array([0.3, 1.1, -2.0]))
fb = [lambda x: 1 / np.sqrt(2 * np.pi), lambda x: np.sin(x) / np.sqrt(np.pi), lambda x: np.cos(x) / np.sqrt(np.pi)]
f = lambda x: sum(c * g(x) for c, g in zip(cn, fb))
n2 = quad(lambda x: abs(f(x))**2, -np.pi, np.pi)[0]
err = quad(lambda x: abs(f(x) - cn[0] * fb[0](x) - cn[1] * fb[1](x))**2, -np.pi, np.pi)[0]
chk('D1.9 Parseval ||f||^2 = 0.5 + 0.3 + 0.2 = 1 (by quadrature)', 1, n2, 1e-9); chk('D1.9 squared error with N = 2 is 0.2 = 20 %', [0.2, 0.2], [err, err / n2], 1e-9)

# ---- report
bad = [n for n, ok in res if not ok]
for n, ok in res: print(('PASS  ' if ok else 'FAIL  ') + n)
print(f'{len(res) - len(bad)} passed, {len(bad)} failed')
root = pathlib.Path(__file__).resolve().parents[3]              # the repository
r = subprocess.run([sys.executable, '-B', str(root / 'verify' / 'notes_c1.py')], capture_output=True, text=True)
print('verify/notes_c1.py:', r.stdout.strip().splitlines()[-1] if r.stdout.strip() else r.stderr[-300:])
sys.exit(1 if bad or r.returncode else 0)
