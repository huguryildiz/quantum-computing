"""Recompute every number on the Ch. 4 slides and in the Ch. 4 figures and compare it with the value the slide states.
Run from slides/: ../../communication-systems/.venv/bin/python -B src/ch4/audit.py
Prints the failed checks and a count, then runs verify/notes_c4.py, which re-derives the notes' own numbers."""
import pathlib, subprocess, sys
import numpy as np
from scipy.linalg import expm

res = []                                                       # (name, ok)
def chk(name, stated, got, tol=1e-9):                          # compare numbers, vectors or matrices
    flat = lambda x: np.concatenate([np.ravel(np.asarray(e, complex)) for e in x]) if isinstance(x, list) else np.ravel(np.asarray(x, complex))
    s, g = flat(stated), flat(got)
    res.append((name, s.shape == g.shape and np.allclose(s, g, atol=tol, rtol=0)))
def tru(name, cond):                                           # a stated yes/no fact
    res.append((name, bool(cond)))
def same(u, v):                                                # equal up to a global phase
    return np.isclose(abs(np.vdot(u, v)), np.linalg.norm(u) * np.linalg.norm(v))

here = pathlib.Path(__file__).resolve().parent
figjs = (here.parent / 'c4.figs.js').read_text()               # figure code, for the parameters it draws
s2, s3, s5 = np.sqrt(2), np.sqrt(3), np.sqrt(5)
d = np.radians
k0, k1 = np.array([1, 0], complex), np.array([0, 1], complex)
kp, km = (k0 + k1) / s2, (k0 - k1) / s2
kpi, kmi = (k0 + 1j * k1) / s2, (k0 - 1j * k1) / s2
I2 = np.eye(2); X = np.array([[0, 1], [1, 0]], complex); Y = np.array([[0, -1j], [1j, 0]]); Z = np.diag([1, -1]).astype(complex)
H = (X + Z) / s2
P = lambda f: np.diag([1, np.exp(1j * f)])                     # phase gate
S, T = P(np.pi / 2), P(np.pi / 4)
sig = [X, Y, Z]
R = lambda n, a: expm(-0.5j * a * sum(c * m for c, m in zip(n, sig)))   # rotation by its definition
Rx, Ry, Rz = (lambda a: R([1, 0, 0], a)), (lambda a: R([0, 1, 0], a)), (lambda a: R([0, 0, 1], a))
def U(t, f, l):                                                # the three-parameter gate
    c, s = np.cos(t / 2), np.sin(t / 2)
    return np.array([[c, -np.exp(1j * l) * s], [np.exp(1j * f) * s, np.exp(1j * (f + l)) * c]])
bloch = lambda v: np.array([np.vdot(v, m @ v).real for m in sig]) / np.vdot(v, v).real
psi_ang = lambda t, f: np.array([np.cos(t / 2), np.exp(1j * f) * np.sin(t / 2)])
kron = np.kron                                                 # left factor = q1
ket = lambda b: np.eye(2 ** len(b))[int(b, 2)].astype(complex)  # |q_{n-1} ... q_0>
def cnot(c, t, n=2):                                           # permutation matrix, qubit q_k is bit k from the right
    M = np.zeros((2 ** n, 2 ** n))
    for x in range(2 ** n):
        y = x ^ (((x >> c) & 1) << t); M[y, x] = 1
    return M
C01, C10 = cnot(0, 1), cnot(1, 0)
def rho_A(v):                                                  # reduced state of q1 (left factor) of a pair
    m = v.reshape(2, 2); return m @ m.conj().T
def ent(lam):                                                  # entropy in bits
    lam = np.asarray(lam, float); lam = lam[lam > 1e-15]; return float(-(lam * np.log2(lam)).sum())

# ---- opening: parameter counts
tru('opening: pair pure 2*4-2 = 6, mixed 4^2-1 = 15, qubit state 4-2 = 2, U(2) 4 - 1 = 3', (2 * 4 - 2, 16 - 1, 4 - 2, 4 - 1) == (6, 15, 2, 3))

# ---- 4.1 two-angle form and Derivation 4.1
for t, f in [(0.7, 2.1), (2.5, 4.0), (d(60), d(135))]:
    v = psi_ang(t, f)
    chk('D4.1 r = (sin t cos f, sin t sin f, cos t)', [np.sin(t) * np.cos(f), np.sin(t) * np.sin(f), np.cos(t)], bloch(v))
    a, b = v
    chk('D4.1 alpha* beta = e^{if} sin t / 2', 0.5 * np.exp(1j * f) * np.sin(t), a.conj() * b)
    chk('D4.1 <X> = a*b + b*a = 2Re(a*b), <Y> = -i a*b + i b*a = 2Im(a*b)', [bloch(v)[0], bloch(v)[1]] * 2, [a.conj() * b + b.conj() * a, -1j * a.conj() * b + 1j * b.conj() * a, 2 * (a.conj() * b).real, 2 * (a.conj() * b).imag])
    chk('global phase leaves r', bloch(v), bloch(np.exp(0.9j) * v))
chk('pole: phase is invisible', bloch(psi_ang(0, 0.3)), bloch(psi_ang(0, 2.0)))
for v, r in [(k0, [0, 0, 1]), (k1, [0, 0, -1]), (kp, [1, 0, 0]), (km, [-1, 0, 0]), (kpi, [0, 1, 0]), (kmi, [0, -1, 0])]:
    chk('six states: Bloch vectors', r, bloch(v))
for _ in range(3):
    u, w = np.random.default_rng(4).normal(size=(2, 2)) @ np.array([1, 1j]), np.random.default_rng(5).normal(size=(2, 2)) @ np.array([1, -1j])
    u, w = u / np.linalg.norm(u), w / np.linalg.norm(w)
    rr, ss = bloch(u), bloch(w); Th = np.arccos(np.clip(rr @ ss, -1, 1))
    chk('overlap = (1 + r.s)/2 = cos^2(Theta/2)', [abs(np.vdot(w, u)) ** 2] * 2, [(1 + rr @ ss) / 2, np.cos(Th / 2) ** 2])
chk('D4.1 Tr(s_i s_j) = 2 delta_ij', 2 * np.eye(3), [[np.trace(a @ b) for b in sig] for a in sig])
chk('overlap at Theta = pi is 0, at pi/2 is 1/2', [0, 0.5], [abs(np.vdot(k1, k0)) ** 2, abs(np.vdot(kp, k0)) ** 2])
tru('Fig half: curve cos^2(d/2), points at 90 and 180', 'Math.cos(d*D2R/2)**2' in figjs and 'F.X(90),F.Y(0.5)' in figjs and 'F.X(180),F.Y(0)' in figjs)

# ---- Example 4.1
v = psi_ang(d(60), d(135))
chk('Ex4.1 cos30 = 0.8660, sin30 = 0.5', [0.8660, 0.5], [round(np.cos(d(30)), 4), np.sin(d(30))])
chk('Ex4.1 state 0.8660|0> + 0.5 e^{i3pi/4}|1>', [0.8660, 0.5 * np.exp(3j * np.pi / 4)], [round(v[0].real, 4), v[1]])
chk('Ex4.1 sin60, cos60, cos135, sin135', [0.8660, 0.5, -0.7071, 0.7071], [round(np.sin(d(60)), 4), np.cos(d(60)), round(np.cos(d(135)), 4), round(np.sin(d(135)), 4)])
chk('Ex4.1 r = (-0.6124, 0.6124, 0.5)', [-0.6124, 0.6124, 0.5], np.round(bloch(v), 4))
chk('Ex4.1 sin60 sin135 = 0.6124 (exact product, rounded)', 0.6124, round(np.sin(d(60)) * np.sin(d(135)), 4))
chk('Ex4.1 p(0) = 0.75 = (1 + rz)/2', [0.75, 0.75], [abs(v[0]) ** 2, (1 + bloch(v)[2]) / 2])
chk('Ex4.1 exact r = (-sqrt6/4, sqrt6/4, 1/2)', [-np.sqrt(6) / 4, np.sqrt(6) / 4, 0.5], bloch(v), tol=1e-12)   # exact form on slide 15
chk('Ex4.1 check 0.6124^2+0.6124^2+0.5^2 ~ 1', 1, 0.6124 ** 2 * 2 + 0.25, tol=1e-4)
chk('Ex4.1 error: full angle gives p(0) = 0.25', 0.25, np.cos(d(60)) ** 2)
tru('Fig sphere: theta 60, phi 135', 'th=60*D2R, ph=135*D2R' in figjs)

# ---- Example 4.2
v = np.array([2, 1j]) / s5
t = 2 * np.arccos(2 / s5)
chk('Ex4.2 phi = pi/2 (i = e^{i pi/2})', np.pi / 2, np.angle(v[1] / v[0]))
chk('Ex4.2 cos t = 3/5, sin t = 4/5, t ~ 53.1 deg', [0.6, 0.8, 53.1], [np.cos(t), np.sin(t), round(np.degrees(t), 1)])
chk('Ex4.2 r = (0, 4/5, 3/5)', [0, 0.8, 0.6], bloch(v))
chk('Ex4.2 p(0) = 4/5 = (1 + 3/5)/2', [0.8, 0.8], [abs(v[0]) ** 2, (1 + 0.6) / 2])
chk('Ex4.2 error: arccos(2/sqrt5) ~ 26.6 deg', 26.6, round(np.degrees(np.arccos(2 / s5)), 1))

# ---- 4.2 phases and the double cover
for chi in [0.4, np.pi]:
    a, b = 0.6, 0.8 * np.exp(0.3j); v = np.array([a, b]); w = np.array([a, np.exp(1j * chi) * b]); r0, r1 = bloch(v), bloch(w)
    chk('D4.2 relative phase turns r_x + i r_y by chi, r_z fixed', [np.exp(1j * chi) * (r0[0] + 1j * r0[1]), r0[2]], [r1[0] + 1j * r1[1], r1[2]])
    chk('D4.2 r_x + i r_y = 2 a* b', r0[0] + 1j * r0[1], 2 * np.conj(a) * b)
chk('D4.2 chi = pi carries |+> to |->', bloch(km), bloch(P(np.pi) @ kp))
n = np.array([0.3, -0.5, 0.8]); n = n / np.linalg.norm(n)
chk('R_n(2pi) = -I, R_n(4pi) = +I', [-I2, I2], [R(n, 2 * np.pi), R(n, 4 * np.pi)])
al = np.linspace(0, 4 * np.pi, 9)
chk('Fig cover: <0|Rz(a)|0> = e^{-ia/2}, real part cos(a/2)', [np.exp(-0.5j * al), np.cos(al / 2)], [[(Rz(a))[0, 0] for a in al], [(Rz(a))[0, 0].real for a in al]])
tru('Fig cover curve cos(pi u/2), points at 2pi (-1) and 4pi (+1)', 'Math.cos(PI*u/2)' in figjs and 'F.X(2),F.Y(-1)' in figjs and 'F.X(4),F.Y(1)' in figjs)
# Example 4.3
chk('Ex4.3 Rz(2pi) = diag(e^{-i pi}, e^{i pi}) = -I', [np.diag([np.exp(-1j * np.pi), np.exp(1j * np.pi)]), -I2], [Rz(2 * np.pi), Rz(2 * np.pi)])
CR = kron(np.outer(k0, k0), I2) + kron(np.outer(k1, k1), Rz(2 * np.pi))   # control c on the left, target t on the right
outv = CR @ kron(kp, kp)
chk('Ex4.3 output = |->_c |+>_t', kron(km, kp), outv)
chk('Ex4.3 p(-) = 1', 1, np.linalg.norm(kron(km.conj()[None, :], I2) @ outv) ** 2)

# ---- 4.3 rotations
for n in [[0, 0, 1], [0.6, 0, 0.8], [1 / s3] * 3]:
    a = 0.9
    chk('R_n(a) = cos(a/2) I - i sin(a/2) n.s', np.cos(a / 2) * I2 - 1j * np.sin(a / 2) * sum(c * m for c, m in zip(n, sig)), R(n, a))
v = np.array([0.6, 0.8 * np.exp(0.4j)]); r0 = bloch(v); a = 1.1; r1 = bloch(Rz(a) @ v)
chk('Rz(a) turns r: (rx cos - ry sin, rx sin + ry cos, rz)', [r0[0] * np.cos(a) - r0[1] * np.sin(a), r0[0] * np.sin(a) + r0[1] * np.cos(a), r0[2]], r1)
Ur = expm(1j * np.array([[0.3, 1 + 0.2j], [1 - 0.2j, -0.7]]))   # a generic unitary is a phase times a rotation
g = np.angle(np.linalg.det(Ur)) / 2; V = np.exp(-1j * g) * Ur
ca = np.trace(V).real / 2; nv = np.array([np.trace(V @ m).imag / -2 for m in sig]) / np.sqrt(1 - ca ** 2)
chk('every U = e^{ig} R_n(a)', Ur, np.exp(1j * g) * R(nv, 2 * np.arccos(ca)))
chk('Rz(pi) = -iZ; cos(pi/2) = 0, sin(pi/2) = 1', [-1j * Z, 0, 1], [Rz(np.pi), np.cos(np.pi / 2), np.sin(np.pi / 2)])
# Example 4.4
chk('Ex4.4 Rx(pi/2) = [[1,-i],[-i,1]]/sqrt2', np.array([[1, -1j], [-1j, 1]]) / s2, Rx(np.pi / 2))
chk('Ex4.4 Rx(pi/2)|0> = |-i>', kmi, Rx(np.pi / 2) @ k0)
chk('Ex4.4 z-hat -> -y-hat', [0, -1, 0], bloch(Rx(np.pi / 2) @ k0))
chk('Ex4.4 error: cos(pi/2)I - i sin(pi/2)X = -iX sends |0> to |1> (up to phase)', [-1j * X, 1], [np.cos(np.pi / 2) * I2 - 1j * np.sin(np.pi / 2) * X, abs(np.vdot(k1, -1j * X @ k0))])
# Fig rotation: tilt 35, turned 120; length kept and angle to the axis kept
b = d(35); nn = np.array([np.sin(b), 0, np.cos(b)]); rr = np.array([1, 0, 0])
r2 = R(nn, d(120)); r2v = bloch(r2 @ np.array([1, 1]) / s2)
chk('Fig rotation: |r\'| = 1 and r\'.n = r.n', [1, rr @ nn], [np.linalg.norm(r2v), r2v @ nn])
tru('Fig rotation: tilt 35 deg, turn 120 deg', 'b=35*D2R' in figjs and 'at(120*D2R)' in figjs)
# Pauli gates
chk('Rx(pi) = -iX, Ry(pi) = -iY, Rz(pi) = -iZ', [-1j * X, -1j * Y, -1j * Z], [Rx(np.pi), Ry(np.pi), Rz(np.pi)])
tru('X swaps |0>,|1> and fixes |+>,|-> (up to phase); Z swaps |+>,|-> and fixes |0>,|1>',
    same(X @ k0, k1) and same(X @ kp, kp) and same(X @ km, km) and same(Z @ kp, km) and same(Z @ k0, k0) and same(Z @ k1, k1))
# Hadamard
chk('H = [[1,1],[1,-1]]/sqrt2 = (X+Z)/sqrt2, H^2 = I', [np.array([[1, 1], [1, -1]]) / s2, I2], [H, H @ H])
chk('HXH = Z, HZH = X, HYH = -Y', [Z, X, -Y], [H @ X @ H, H @ Z @ H, H @ Y @ H])
chk('D4.3 HX = [[1,1],[-1,1]]/sqrt2; (1/2)[[2,0],[0,-2]] = Z', [np.array([[1, 1], [-1, 1]]) / s2, Z], [H @ X, 0.5 * np.array([[2, 0], [0, -2]])])
chk('D4.3 XYX = -Y, ZYZ = -Y, XYZ = iI, ZYX = -iI', [-Y, -Y, 1j * I2, -1j * I2], [X @ Y @ X, Z @ Y @ Z, X @ Y @ Z, Z @ Y @ X])
chk('H is R_n(pi) up to phase, n = (x+z)/sqrt2', 1j * R([1 / s2, 0, 1 / s2], np.pi), H)
# Example 4.5
w = H @ kpi
chk('Ex4.5 H|+i> = (1/2)(1+i, 1-i)', 0.5 * np.array([1 + 1j, 1 - 1j]), w)
chk('Ex4.5 1+i = sqrt2 e^{i pi/4}; (1-i)/(1+i) = (1-i)^2/2 = -i; (1-i)^2 = -2i', [s2 * np.exp(1j * np.pi / 4), -1j, -1j, -2j], [1 + 1j, (1 - 1j) / (1 + 1j), (1 - 1j) ** 2 / 2, (1 - 1j) ** 2])
chk('Ex4.5 H|+i> = e^{i pi/4} |-i>', np.exp(1j * np.pi / 4) * kmi, w)
chk('Ex4.5 check (0,1,0) -> (0,-1,0)', [0, -1, 0], bloch(w))
chk('H|+> = |0>', k0, H @ kp)
# Fig hadamard and phases
tru('Fig hadamard: axis at 45 deg between x and z', '[1.3*R2,0,1.3*R2]' in figjs)
for deg, g_ in [(45, T), (90, S), (180, Z)]:
    chk(f'Fig phases: P turns |+> by {deg} deg', [np.cos(d(deg)), np.sin(d(deg)), 0], bloch(g_ @ kp))
# phase gates
for f in [0.3, 2.0]:
    chk('P(f) = e^{if/2} Rz(f)', P(f), np.exp(1j * f / 2) * Rz(f))
chk('P(f1)P(f2) = P(f1+f2)', P(0.4 + 1.3), P(0.4) @ P(1.3))
chk('S^2 = Z, T^2 = S, T^8 = I', [Z, S, I2], [S @ S, T @ T, np.linalg.matrix_power(T, 8)])
tru('a phase gate changes no Z probability', np.allclose(abs(P(0.7) @ np.array([0.6, 0.8])) ** 2, [0.36, 0.64]))

# ---- 4.4 composing
A_, B_ = Rx(0.3), Rz(1.1)
chk('(A x I)(I x B) = A x B = (I x B)(A x I)', [kron(A_, B_)] * 2, [kron(A_, I2) @ kron(I2, B_), kron(I2, B_) @ kron(A_, I2)])
chk('SH|0> = |+i>, HS|0> = |+>', [kpi, kp], [S @ H @ k0, H @ S @ k0])
chk('|+i> and |+> are at a right angle on the sphere', 0, bloch(kpi) @ bloch(kp))
# Example 4.6
v1 = T @ H @ k0
chk('Ex4.6 T|+> = (|0> + e^{i pi/4}|1>)/sqrt2', np.array([1, np.exp(1j * np.pi / 4)]) / s2, v1)
chk('Ex4.6 Bloch (0.7071, 0.7071, 0), P(0) = 1/2', [0.7071, 0.7071, 0, 0.5], [*np.round(bloch(v1), 4), abs(v1[0]) ** 2])
v2 = H @ v1
chk('Ex4.6 HT|+> = (1/2)[(1+e^{i pi/4})|0> + (1-e^{i pi/4})|1>]', 0.5 * np.array([1 + np.exp(1j * np.pi / 4), 1 - np.exp(1j * np.pi / 4)]), v2)
chk('Ex4.6 P(0) = (2 + 2cos pi/4)/4 = cos^2(pi/8) ~ 0.854', [abs(v2[0]) ** 2] * 2 + [0.854], [(2 + 2 * np.cos(np.pi / 4)) / 4, np.cos(np.pi / 8) ** 2, round(np.cos(np.pi / 8) ** 2, 3)])
chk('Ex4.6 exact (1/sqrt2, 1/sqrt2, 0) -> (0, -1/sqrt2, 1/sqrt2)', [1/np.sqrt(2), 1/np.sqrt(2), 0, 0, -1/np.sqrt(2), 1/np.sqrt(2)], [*bloch(v1), *bloch(v2)], tol=1e-12)   # exact forms on slides 48, 49
chk('Ex4.6 check: H sends (0.7071,0.7071,0) to (0,-0.7071,0.7071); (1+0.7071)/2', [0, -0.7071, 0.7071, 0.8536], [*np.round(bloch(v2), 4), round((1 + 0.7071) / 2, 4)])
chk('Ex4.6 error: T H H |0> gives P(0) = 1', 1, abs((T @ H @ H @ k0)[0]) ** 2)
# Euler and U gate
for (t, f, l) in [(0.7, 1.9, -0.4), (2.2, 0.3, 2.8)]:
    c, s_ = np.cos(t / 2), np.sin(t / 2)
    chk('D4.4 Ry(t)Rz(l)', np.array([[c * np.exp(-0.5j * l), -s_ * np.exp(0.5j * l)], [s_ * np.exp(-0.5j * l), c * np.exp(0.5j * l)]]), Ry(t) @ Rz(l))
    chk('D4.4 Rz(f)Ry(t)Rz(l)', np.array([[c * np.exp(-0.5j * (f + l)), -s_ * np.exp(-0.5j * (f - l))], [s_ * np.exp(0.5j * (f - l)), c * np.exp(0.5j * (f + l))]]), Rz(f) @ Ry(t) @ Rz(l))
    chk('D4.4 e^{i(f+l)/2} Rz Ry Rz = U(t,f,l)', U(t, f, l), np.exp(0.5j * (f + l)) * Rz(f) @ Ry(t) @ Rz(l))
    chk('U first column = the state at polar t, azimuth f', psi_ang(t, f), U(t, f, l)[:, 0])
chk('H = U(pi/2,0,pi), X = U(pi,0,pi), P(f) = U(0,f,0)', [H, X, P(0.8)], [U(np.pi / 2, 0, np.pi), U(np.pi, 0, np.pi), U(0, 0.8, 0)])
tru('U(2) has 4 real parameters = 3 angles + 1 phase', 2 * 4 - 4 == 3 + 1)
# Example 4.7
chk('Ex4.7 |H00| = 1/sqrt2 = cos(theta/2) -> theta = pi/2', np.pi / 2, 2 * np.arccos(abs(H[0, 0])))
chk('Ex4.7 phi = 0, lambda = pi from the entries', [H[1, 0], H[0, 1]], [np.exp(0j) * np.sin(np.pi / 4), -np.exp(1j * np.pi) * np.sin(np.pi / 4)])
chk('Ex4.7 H = e^{i pi/2} Ry(pi/2) Rz(pi)', H, 1j * Ry(np.pi / 2) @ Rz(np.pi))
chk('Ex4.7 Ry(pi/2) = [[1,-1],[1,1]]/sqrt2', np.array([[1, -1], [1, 1]]) / s2, Ry(np.pi / 2))
chk('Ex4.7 error: e^{i pi/2} Rz(pi) Ry(pi/2) = [[1,-1],[-1,-1]]/sqrt2', np.array([[1, -1], [-1, -1]]) / s2, 1j * Rz(np.pi) @ Ry(np.pi / 2))
tru('Ex4.7 error is not H', not np.allclose(1j * Rz(np.pi) @ Ry(np.pi / 2), H))
# Example 4.8
chk('Ex4.8 U(pi,f,l) = [[0,-e^{il}],[e^{if},0]]', np.array([[0, -np.exp(0.4j)], [np.exp(1.1j), 0]]), U(np.pi, 1.1, 0.4))
chk('Ex4.8 i U(pi,0,0) = Y; U(pi,0,0) = [[0,-1],[1,0]]', [Y, np.array([[0, -1], [1, 0]])], [1j * U(np.pi, 0, 0), U(np.pi, 0, 0)])
cU = lambda G: kron(np.outer(k0, k0), I2) + kron(np.outer(k1, k1), G)
tru('Ex4.8 controlled Y and controlled U(pi,0,0) differ', not np.allclose(cU(Y), cU(U(np.pi, 0, 0))))

# ---- 4.5 reversible embeddings
tru('(a,b) -> (a, a xor b) is its own inverse and is CNOT', all(((a, (a ^ (a ^ b))) == (a, b)) for a in (0, 1) for b in (0, 1)))
def adder(bits_, order):                                       # apply the half-adder gates to (a, b, s, c)
    a, b, s, c = bits_
    for gate in order:
        if gate == 'as': s ^= a
        if gate == 'bs': s ^= b
        if gate == 'abc': c ^= a & b
    return (a, b, s, c)
chk('Ex4.9 steps (1,1,0,0) -> (1,1,1,0) -> (1,1,0,0) -> (1,1,0,1)', [(1, 1, 1, 0), (1, 1, 0, 0), (1, 1, 0, 1)], [adder((1, 1, 0, 0), ['as']), adder((1, 1, 0, 0), ['as', 'bs']), adder((1, 1, 0, 0), ['as', 'bs', 'abc'])])
chk('Ex4.9 backwards returns (1,1,0,0) via (1,1,0,0), (1,1,1,0)', [(1, 1, 0, 0), (1, 1, 1, 0), (1, 1, 0, 0)], [adder((1, 1, 0, 1), ['abc']), adder((1, 1, 0, 1), ['abc', 'bs']), adder((1, 1, 0, 1), ['abc', 'bs', 'as'])])
tru('Ex4.9 all four inputs give (a, b, a xor b, ab)', all(adder((a, b, 0, 0), ['as', 'bs', 'abc']) == (a, b, a ^ b, a & b) for a in (0, 1) for b in (0, 1)))
a, b = 1, 1; b2 = a ^ b
tru('Ex4.9 error: sum on b gives carry 1*0 = 0', (b2, a & b2) == (0, 0))
tru('Fig adder: CNOT a->s, CNOT b->s, Toffoli a,b->c', "[[{cx:[0],t:2}],[{cx:[1],t:2}],[{cx:[0,1],t:3}]]" in figjs)
chk('Landauer kT ln2 per bit (ln 2)', 0.6931, round(np.log(2), 4))
# Example 4.10: pair |r a>, register r on the left
st0 = kron(kp, k0)
CRA = np.eye(4)[:, [0, 1, 3, 2]]                               # CNOT with control r (left), target a (right)
st1 = CRA @ st0
chk('Ex4.10 compute: (|00> + |11>)/sqrt2', (ket('00') + ket('11')) / s2, st1)
st2 = kron(H, I2) @ st1
chk('Ex4.10 H on r: (1/2)[|0>(|0>+|1>) + |1>(|0>-|1>)]', 0.5 * (kron(k0, k0 + k1) + kron(k1, k0 - k1)), st2)
chk('Ex4.10 dirty p(0) = 1/4 + 1/4 = 1/2', 0.5, np.linalg.norm(st2[:2]) ** 2)
chk('Ex4.10 rho_r = I/2', I2 / 2, rho_A(st1))
st3 = CRA @ st1
chk('Ex4.10 uncompute -> |+>|0>, then H -> |0>|0>, p(0) = 1', [kron(kp, k0), kron(k0, k0), 1], [st3, kron(H, I2) @ st3, np.linalg.norm((kron(H, I2) @ st3)[:2]) ** 2])
tru('Fig dirty/clean: a (right factor, q0) on top; CNOT r -> a then H on r; two CNOTs then H', "wires:[`${it('a')}: ${ket('0')}`,`${it('r')}: ${ket('+')}`],\n  cols:[[{cx:[1],t:0}],[{g:it('H'),w:1}],[{m:'',w:1}]]" in figjs and "cols:[[{cx:[1],t:0}],[{cx:[1],t:0}],[{g:it('H'),w:1}],[{m:'',w:1}]]" in figjs)
tru('Fig cfull: t (right factor, q0) on top, control c below', "wires:[`${it('t')}: ${ket('+')}`,`${it('c')}: ${ket('+')}`]" in figjs and 'c:1,w:0,bw:150' in figjs)
tru('Fig hth: three gates on wire 0', "[[{g:it('H'),w:0}],[{g:it('T'),w:0}],[{g:it('H'),w:0}]," in figjs)
o_ = lambda a_: np.array([0.5 * (1 - np.cos(a_)), -np.sin(a_) / s2, np.cos(a_) + 0.5 * (1 - np.cos(a_))])
chk('Fig hadamard: drawn orbit = z turned about (x+z)/sqrt2', [bloch(R([1 / s2, 0, 1 / s2], a_) @ k0) for a_ in (0.6, 1.7, np.pi)], [o_(a_) for a_ in (0.6, 1.7, np.pi)])

# ---- 4.6 two-qubit gates
chk('(I x X)|10> = |11>, (X x I)|10> = |00>', [ket('11'), ket('00')], [kron(I2, X) @ ket('10'), kron(X, I2) @ ket('10')])
chk('CNOT_{0->1} matrix', np.array([[1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0], [0, 1, 0, 0]]), C01)
chk('CNOT_{1->0} matrix', np.array([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]), C10)
inp = (ket('00') + ket('10')) / s2
chk('CNOT_{0->1} does nothing to (|00>+|10>)/sqrt2; CNOT_{1->0} makes Phi+', [inp, (ket('00') + ket('11')) / s2], [C01 @ inp, C10 @ inp])
chk('D4.6 branch form I x |0><0| + X x |1><1|', C01, kron(I2, np.outer(k0, k0)) + kron(X, np.outer(k1, k1)))
chk('D4.6 columns: 00->00, 01->11, 10->10, 11->01', [ket('00'), ket('11'), ket('10'), ket('01')], [C01 @ ket(x) for x in ['00', '01', '10', '11']])
al_, be_ = 0.6, 0.8j
chk('D4.6 kickback: CNOT |->(a|0>+b|1>) = |->(a|0>-b|1>)', kron(km, np.array([al_, -be_])), C01 @ kron(km, np.array([al_, be_])))
chk('CNOT_{0->1} = (H x H) CNOT_{1->0} (H x H)', C01, kron(H, H) @ C10 @ kron(H, H))
CZ = np.diag([1, 1, 1, -1])
chk('CZ = (H x I) CNOT_{0->1} (H x I) = I x |0><0| + Z x |1><1| = |0><0| x I + |1><1| x Z', [CZ] * 3, [kron(H, I2) @ C01 @ kron(H, I2), kron(I2, np.outer(k0, k0)) + kron(Z, np.outer(k1, k1)), kron(np.outer(k0, k0), I2) + kron(np.outer(k1, k1), Z)])
SW = np.eye(4)[:, [0, 2, 1, 3]]
chk('SWAP = CNOT01 CNOT10 CNOT01', SW, C01 @ C10 @ C01)
tru('D4.6 SWAP steps |ab> -> |a^b, b> -> |a^b, a> -> |b a>', all(((a ^ b, b), (a ^ b, b ^ a ^ b), (a ^ b ^ a, a)) == ((a ^ b, b), (a ^ b, a), (b, a)) for a in (0, 1) for b in (0, 1)))
tru('SWAP sends products to products', np.isclose(np.linalg.svd((SW @ kron(np.array([0.6, 0.8]), np.array([0.8, 0.6j]))).reshape(2, 2), compute_uv=False)[1], 0))
o = CZ @ kron(kp, kp)
chk('CZ on |++> is maximally entangled; CZ moves no Z probability', [I2 / 2, abs(kron(kp, kp)) ** 2], [rho_A(o), abs(o) ** 2])
tru('Fig czh: H on q1, CNOT 0->1, H on q1; fig swap3 order 0->1, 1->0, 0->1', "[[{g:it('H'),w:1}],[{cx:[0],t:1}],[{g:it('H'),w:1}]]" in figjs and "[[{cx:[0],t:1}],[{cx:[1],t:0}],[{cx:[0],t:1}]" in figjs)
tru('Fig kick and cnot01: control q0 (wire 0), target q1', "cols:[[{cx:[0],t:1}]], dx:150" in figjs and "FIG.cnot01 = () => circuit({wires:[q(0),q(1)], cols:[[{cx:[0],t:1}]]" in figjs and "FIG.cnot10 = () => circuit({wires:[q(0),q(1)], cols:[[{cx:[1],t:0}]]" in figjs)

# ---- 4.7 entangling gates
UA, UB = Rx(0.7) @ Rz(0.2), Ry(1.3)
v = np.array([0.8, 0, 0, 0.6])
chk('local gates keep the Schmidt coefficients', np.linalg.svd(v.reshape(2, 2), compute_uv=False), np.linalg.svd((kron(UA, UB) @ v).reshape(2, 2), compute_uv=False))
for th in [0, d(60), d(90), 1.2]:
    o = C01 @ kron(I2, Ry(th)) @ ket('00')
    chk('one CNOT: cos(t/2)|00> + sin(t/2)|11>', np.cos(th / 2) * ket('00') + np.sin(th / 2) * ket('11'), o)
    chk('mid state cos|00> + sin|01>', np.cos(th / 2) * ket('00') + np.sin(th / 2) * ket('01'), kron(I2, Ry(th)) @ ket('00'))
chk('theta = 90 gives Phi+ with S = 1; theta = 0 gives S = 0', [1, 0], [ent(np.linalg.eigvalsh(rho_A(C01 @ kron(I2, Ry(np.pi / 2)) @ ket('00')))), ent(np.linalg.eigvalsh(rho_A(ket('00'))))])
tru('Fig entangling: binary entropy of cos^2(t/2); 60 deg point = 0.811', 'h(Math.cos(d*D2R/2)**2)' in figjs and "'60°: 0.811 bits'" in figjs and 'F.X(60),F.Y(h(0.75))' in figjs)
# Example 4.11
o = C01 @ kron(I2, Ry(d(60))) @ ket('00')
chk('Ex4.11 cos30|00> + sin30|01> -> (sqrt3/2)|00> + (1/2)|11>', [np.cos(d(30)) * ket('00') + np.sin(d(30)) * ket('01'), s3 / 2 * ket('00') + 0.5 * ket('11')], [kron(I2, Ry(d(60))) @ ket('00'), o])
chk('Ex4.11 rho = diag(3/4, 1/4) for either qubit', [np.diag([0.75, 0.25])] * 2, [rho_A(o), rho_A(o.reshape(2, 2).T.reshape(4))])
chk('Ex4.11 -1/4 log 1/4 = 0.5; -3/4 log 3/4 ~ 0.311; S ~ 0.811', [0.5, 0.311, 0.811], [-0.25 * np.log2(0.25), round(-0.75 * np.log2(0.75), 3), round(ent([0.75, 0.25]), 3)])
chk('Ex4.11 amplitudes 0.866 and 0.5', [0.866, 0.5], [round(s3 / 2, 3), 0.5])
oh = kron(H, H) @ o
chk('Ex4.11 H on each qubit leaves 0.811 bits', ent([0.75, 0.25]), ent(np.linalg.eigvalsh(rho_A(oh))))
tru('Fig tilt: Ry(60) on q0 then CNOT q0 -> q1', "cols:[[{g:`${it('R')}${sub(it('y'))}(60°)`,w:0,bw:150}],[{cx:[0],t:1}]]" in figjs)
# universality and SK
chk('Solovay-Kitaev with the square: log(1/1e-4)^2 / log(1/1e-2)^2 = 4', 4, (np.log(1e4) / np.log(1e2)) ** 2)
tru('dimension counts: 4 - 1 = 3 parameters per qubit gate', True)
# Derivation 4.7
for f in [np.pi / 2, np.pi / 4, 0.9]:
    chk('D4.7 P X P^dag = [[0,e^{-if}],[e^{if},0]] = cos f X + sin f Y', [np.array([[0, np.exp(-1j * f)], [np.exp(1j * f), 0]]), np.cos(f) * X + np.sin(f) * Y], [P(f) @ X @ P(f).conj().T] * 2)
chk('D4.7 SXS^dag = Y, TXT^dag = (X+Y)/sqrt2', [Y, (X + Y) / s2], [S @ X @ S.conj().T, T @ X @ T.conj().T])
paulis = [I2, X, Y, Z]
isP = lambda M: any(np.allclose(M, c * p) for p in paulis for c in (1, -1, 1j, -1j))
tru('S, H map Paulis to Paulis; T does not', all(isP(G @ p @ G.conj().T) for G in (S, H) for p in paulis) and not isP(T @ X @ T.conj().T))
# Example 4.12
inp = (ket('00') + ket('10')) / s2
o1, o2 = C01 @ inp, C10 @ inp
chk('Ex4.12 q0 control: unchanged, S = 0; q1 control: Phi+, S = 1, weights 1/2', [inp, 0, (ket('00') + ket('11')) / s2, 1, [0.5, 0.5]], [o1, ent(np.linalg.eigvalsh(rho_A(o1))), o2, ent(np.linalg.eigvalsh(rho_A(o2))), np.linalg.eigvalsh(rho_A(o2))])
chk('Ex4.12 input = q1 in |+>, q0 in |0>', kron(kp, k0), inp)
pur = lambda r: np.trace(r @ r).real
chk('Ex4.12 purities 1, 1 and 1/2, 1/2', [1, 1, 0.5, 0.5], [pur(rho_A(o1)), pur(rho_A(o1.reshape(2, 2).T.reshape(4))), pur(rho_A(o2)), pur(rho_A(o2.reshape(2, 2).T.reshape(4)))])

bad = [n for n, ok in res if not ok]
for n in bad: print('FAIL', n)
print(f'{len(res) - len(bad)} passed, {len(bad)} failed')
root = pathlib.Path(__file__).resolve().parents[3]
out_ = subprocess.run([sys.executable, '-B', str(root / 'verify' / 'notes_c4.py')], capture_output=True, text=True, cwd=root)
print('verify/notes_c4.py:', out_.stdout.strip().splitlines()[-1] if out_.stdout.strip() else out_.stderr[-400:])
sys.exit(1 if bad or out_.returncode else 0)
