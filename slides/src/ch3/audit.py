"""Recompute every number on the Ch. 3 slides and in the Ch. 3 figures and compare it with the value the slide states.
Run from slides/: ../../communication-systems/.venv/bin/python -B src/ch3/audit.py
Prints the failed checks and a count, then runs verify/notes_c3.py, which re-derives the notes' own numbers."""
import pathlib, subprocess, sys
import numpy as np

res = []                                                       # (name, ok)
def chk(name, stated, got, tol=1e-9):                          # compare numbers, vectors or matrices
    flat = lambda x: np.concatenate([np.ravel(np.asarray(e, complex)) for e in x]) if isinstance(x, list) else np.ravel(np.asarray(x, complex))
    s, g = flat(stated), flat(got)
    res.append((name, s.shape == g.shape and np.allclose(s, g, atol=tol, rtol=0)))
def tru(name, cond):                                           # a stated yes/no fact
    res.append((name, bool(cond)))

s2, s3, s5 = np.sqrt(2), np.sqrt(3), np.sqrt(5)
k0, k1 = np.array([1, 0], complex), np.array([0, 1], complex)
kp, km = (k0 + k1) / s2, (k0 - k1) / s2
kpi, kmi = (k0 + 1j * k1) / s2, (k0 - 1j * k1) / s2
I2 = np.eye(2); X = np.array([[0, 1], [1, 0]], complex); Y = np.array([[0, -1j], [1j, 0]]); Z = np.diag([1, -1]).astype(complex)
out = lambda a, b=None: np.outer(a, (a if b is None else b).conj())   # |a><b|
kron = np.kron                                                  # left factor = q1, the more significant bit
ket = lambda bits: np.eye(4)[int(bits, 2)].astype(complex)      # |q1 q0>
ev = lambda r: np.linalg.eigvalsh(r)                            # ascending eigenvalues
pur = lambda r: np.trace(r @ r).real
def ptr_B(r):                                                  # trace out the right factor (q0) of a 4x4 operator
    return np.einsum('ajbj->ab', r.reshape(2, 2, 2, 2))
def ptr_A(r):                                                  # trace out the left factor (q1)
    return np.einsum('jajb->ab', r.reshape(2, 2, 2, 2))
def S(lam):                                                    # entropy in bits, 0 log 0 = 0
    lam = np.asarray(lam, float); lam = lam[lam > 1e-15]; return float(-(lam * np.log2(lam)).sum())
rng = np.random.default_rng(3)
def rstate(n=2):
    v = rng.normal(size=n) + 1j * rng.normal(size=n); return v / np.linalg.norm(v)
def rrho(n=2, k=3):                                            # random mixed state
    r = sum(w * out(rstate(n)) for w in rng.dirichlet(np.ones(k))); return r

# ---- opening: the coin is not the superposition
coin = 0.5 * out(k0) + 0.5 * out(k1)
chk('opening: (|0>+|1>)/sqrt2 gives a certain X answer', 1, np.vdot(kp, out(kp) @ kp))
chk('opening: the coin gives p(+) = 1/2 in X', 0.5, np.trace(coin @ out(kp)).real)

# ---- 3.1 density operator, global phase
psi = rstate(); g = 0.7
chk('global phase cancels in rho', out(psi), out(np.exp(1j * g) * psi))

# ---- Derivation 3.1, pure state
psi = (k0 + 1j * k1) / s2; r = out(psi)
chk('D3.1 c0 c1* = -i/2', -0.5j, psi[0] * psi[1].conj())
chk('D3.1 rho = 1/2 [[1,-i],[i,1]]', 0.5 * np.array([[1, -1j], [1j, 1]]), r)
chk('D3.1 rho^2 = 1/4 [[2,-2i],[2i,2]] = rho', [0.25 * np.array([[2, -2j], [2j, 2]]), r], [r @ r, r @ r])
chk('D3.1 Tr rho = 1', 1, np.trace(r))
v = rstate(); a = v[:, None] * v.conj()[None, :]
chk('D3.1 entry jk = c_j c_k*', a, out(v))

# ---- physical matrices, positivity derivation and figure
for _ in range(3):
    rr = rrho(); chk('Hermitian, trace one, eigenvalues >= 0 sum to 1', [rr, 1], [rr.conj().T, np.trace(rr)])
    tru('qubit: |rho01|^2 <= rho00 rho11', abs(rr[0, 1])**2 <= rr[0, 0].real * rr[1, 1].real + 1e-12)
for p, c in [(0.3, 0.2 + 0.1j), (0.5, 0.8), (0.55, 0.2), (0.9, 0.31)]:
    M = np.array([[p, c], [np.conj(c), 1 - p]])
    chk(f'D3.1 det M = p(1-p) - |c|^2 at p={p}', p * (1 - p) - abs(c)**2, np.linalg.det(M))
    d = p * (1 - p) - abs(c)**2
    chk(f'D3.1 lambda = 1/2 +- sqrt(1/4 - det) at p={p}', sorted([0.5 - np.sqrt(0.25 - d), 0.5 + np.sqrt(0.25 - d)]), ev(M))
    tru(f'D3.1 lambda_- >= 0 iff |c|^2 <= p(1-p) at p={p}', (ev(M)[0] >= -1e-12) == (abs(c)**2 <= p * (1 - p)))
chk('D3.1 step 4: det = 0.25 - 0.64 = -0.39', -0.39, 0.25 - 0.64)
chk('D3.1 step 4: lambda = 0.5 +- sqrt(0.64) = 1.3, -0.3', [-0.3, 1.3], ev(np.array([[0.5, 0.8], [0.8, 0.5]])))
figjs = (pathlib.Path(__file__).parent.parent / 'c3.figs.js').read_text()
tru('Fig physical: failing point drawn at p = 0.5, c = 0.8', 'D(F.X(0.5),F.Y(0.8)' in figjs)
tru('Fig physical: failing point (0.5, 0.8) outside the region', 0.8**2 > 0.5 * 0.5)
tru('Fig physical: "a state" point (0.55, 0.20) inside the region', 0.2**2 <= 0.55 * 0.45)
tru('Fig physical: y range reaches 0.8', '[0,0.92]' in figjs)

# ---- trace formula
u, w = rstate(3), rstate(3); A = rng.normal(size=(3, 3)) + 1j * rng.normal(size=(3, 3)); A = A + A.conj().T
chk('D3.1 Tr(|u><v|) = <v|u>', np.vdot(w, u), np.trace(out(u, w)))
ps = rng.dirichlet(np.ones(3)); kets = [rstate(3) for _ in range(3)]; rho3 = sum(p * out(k) for p, k in zip(ps, kets))
chk('D3.1 Tr(rho A) = sum p_i <psi_i|A|psi_i>', sum(p * np.vdot(k, A @ k) for p, k in zip(ps, kets)), np.trace(rho3 @ A))
r = 0.5 * out(k0) + 0.5 * out(kp)
chk('D3.1 step 3: rho = [[0.75,0.25],[0.25,0.25]]', [[0.75, 0.25], [0.25, 0.25]], r)
chk('D3.1 step 3: rho Z, <Z> = 0.5', [[[0.75, -0.25], [0.25, -0.25]], 0.5], [r @ Z, np.trace(r @ Z)])
chk('D3.1 step 3: rho X, <X> = 0.5', [[[0.25, 0.75], [0.25, 0.25]], 0.5], [r @ X, np.trace(r @ X)])
chk('D3.1 step 4: branches 1/2(1) + 1/2(0)', 0.5, 0.5 * np.vdot(k0, Z @ k0) + 0.5 * np.vdot(kp, Z @ kp))
E = [out(kp), out(km)]; rr = rrho()
chk('p(m) = Tr(rho E_m) adds to 1', 1, sum(np.trace(rr @ e) for e in E))

# ---- Example 3.1
chk('Ex3.1 |+-><+-| = 1/2 [[1,+-1],[+-1,1]]', [0.5 * np.array([[1, 1], [1, 1]]), 0.5 * np.array([[1, -1], [-1, 1]])], [out(kp), out(km)])
chk('Ex3.1 |+-i><+-i| = 1/2 [[1,-+i],[+-i,1]]', [0.5 * np.array([[1, -1j], [1j, 1]]), 0.5 * np.array([[1, 1j], [-1j, 1]])], [out(kpi), out(kmi)])
chk('Ex3.1 top-right of |+i><+i| = -i/2', -0.5j, out(kpi)[0, 1])
chk('Ex3.1 devices A, B, C all give I/2', [I2 / 2] * 3, [0.5 * (out(kp) + out(km)), 0.5 * (out(k0) + out(k1)), 0.5 * (out(kpi) + out(kmi))])
chk('Ex3.1 check: X on device A is a coin', 0.5, 0.5 * abs(np.vdot(kp, kp))**2 + 0.5 * abs(np.vdot(kp, km))**2)
chk('Ex3.1 error: (|+>+|->)/sqrt2 = |0>', k0, (kp + km) / s2)

# ---- 3.2 purity
for d in [2, 3, 4]:
    rr = sum(wt * out(rstate(d)) for wt in rng.dirichlet(np.ones(4)))
    chk(f'D3.2 Tr rho^2 = sum |rho_jk|^2 = sum lambda^2 (d={d})', [np.sum(abs(rr)**2), np.sum(ev(rr)**2)], [pur(rr), pur(rr)])
    tru(f'D3.2 1/d <= purity <= 1 (d={d})', 1 / d - 1e-12 <= pur(rr) <= 1 + 1e-12)
    chk(f'purity of I/d = 1/d (d={d})', 1 / d, pur(np.eye(d) / d))
chk('purity of a pure state = 1', 1, pur(out(rstate(3))))
U = np.linalg.qr(rng.normal(size=(2, 2)) + 1j * rng.normal(size=(2, 2)))[0]; D = np.diag([0.7, 0.3])
tru('purity fixes eigenvalues not eigenbasis', np.isclose(pur(D), pur(U @ D @ U.conj().T)) and not np.allclose(D, U @ D @ U.conj().T))

# ---- Bloch vector
for _ in range(3):
    rr = rrho(); rv = np.array([np.trace(rr @ s).real for s in (X, Y, Z)])
    chk('rho = 1/2 (I + r.sigma)', rr, 0.5 * (I2 + rv[0] * X + rv[1] * Y + rv[2] * Z))
    chk('D3.2 matrix form 1/2[[1+rz, rx-i ry],[rx+i ry, 1-rz]]', 0.5 * np.array([[1 + rv[2], rv[0] - 1j * rv[1]], [rv[0] + 1j * rv[1], 1 - rv[2]]]), rr)
    n = np.linalg.norm(rv)
    chk('D3.2 Tr rho^2 = 1/2(1+|r|^2)', 0.5 * (1 + n * n), pur(rr))
    chk('D3.2 det rho = 1/4(1-|r|^2)', 0.25 * (1 - n * n), np.linalg.det(rr))
    chk('D3.2 lambda = 1/2(1 +- |r|)', [0.5 * (1 - n), 0.5 * (1 + n)], ev(rr))
    tru('positivity: |r| <= 1', n <= 1 + 1e-12)
chk('r_y = +1 for |+i> (sign check)', [0, 1, 0], [np.trace(out(kpi) @ s).real for s in (X, Y, Z)])
chk('Fig ball: |+> pure on the rim, I/2 at the centre', [1, 0], [np.linalg.norm([np.trace(out(kp) @ s).real for s in (X, Y, Z)]), np.linalg.norm([np.trace(I2 / 2 @ s).real for s in (X, Y, Z)])])
tru('Fig ball: pure vector length 1, mixed 0.46', 'Math.cos(0.9),Math.sin(0.9)' in figjs and '0.46*Math.cos(-0.6)' in figjs)

# ---- 3.3 channels
def chan(Ks, r): return sum(K @ r @ K.conj().T for K in Ks)
for p in [0.1, 0.25, 0.7]:
    Kb = [np.sqrt(1 - p) * I2, np.sqrt(p) * X]
    chk(f'D3.3 bit flip completeness p={p}', I2, sum(K.conj().T @ K for K in Kb))
    rr = rrho(); chk('D3.3 trace kept', 1, np.trace(chan(Kb, rr)))
Kb = [np.sqrt(0.75) * I2, np.sqrt(0.25) * X]; r0 = out(k0)
chk('D3.3 step 3: K0 rho K0+ = 3/4|0><0|, K1 rho K1+ = 1/4|1><1|', [0.75 * out(k0), 0.25 * out(k1)], [Kb[0] @ r0 @ Kb[0].conj().T, Kb[1] @ r0 @ Kb[1].conj().T])
chk('D3.3 step 4: diag(3/4, 1/4), trace 1', [np.diag([0.75, 0.25]), 1], [chan(Kb, r0), np.trace(chan(Kb, r0))])
tru('a different Kraus set, same channel', np.allclose(chan([(Kb[0] + Kb[1]) / s2, (Kb[0] - Kb[1]) / s2], rrho_ := rrho()), chan(Kb, rrho_)))
def AD(gm): return [np.array([[1, 0], [0, np.sqrt(1 - gm)]]), np.array([[0, np.sqrt(gm)], [0, 0]])]
for gm in [0.2, 0.5, 0.9]:
    rr = rrho(); o = chan(AD(gm), rr)
    chk(f'damping completeness g={gm}', I2, sum(K.conj().T @ K for K in AD(gm)))
    chk(f'D3.3 damping entries g={gm}', [[rr[0, 0] + gm * rr[1, 1], np.sqrt(1 - gm) * rr[0, 1]], [np.sqrt(1 - gm) * rr[1, 0], (1 - gm) * rr[1, 1]]], o)
    K0, K1 = AD(gm)
    chk('D3.3 K1 rho K1+ = g rho11 |0><0|', gm * rr[1, 1] * out(k0), K1 @ rr @ K1.conj().T)
    chk('D3.3 K1 = sqrt(g)|0><1|', np.sqrt(gm) * out(k0, k1), K1)
chk('damping g=1 sends every state to |0>', out(k0), chan(AD(1.0), rrho()))
tru('K1 is not unitary: K1|0> = 0', np.allclose(AD(0.5)[1] @ k0, 0))
o = chan(AD(0.5), out(kp))
chk('Ex3.2 rho00=0.75, rho11=0.25, rho01=sqrt2/4', [0.75, 0.25, s2 / 4], [o[0, 0], o[1, 1], o[0, 1]])
chk('Ex3.2 rho01 ~ 0.354', 0.354, round(o[0, 1].real, 3))
chk('Ex3.2 purity 0.5625+0.0625+0.25 = 0.875', [0.5625, 0.0625, 0.25, 0.875], [0.75**2, 0.25**2, 2 * (s2 / 4)**2, pur(o)])
oo = np.array([[0.75, 0.25], [0.25, 0.25]])
chk('Ex3.2 error: coherence 0.25 gives purity 0.75', 0.75, pur(oo))
def PF(p): return [np.sqrt(1 - p) * I2, np.sqrt(p) * Z]
for p in [0.1, 0.5, 0.8, 1.0]:
    rr = rrho(); o = chan(PF(p), rr)
    chk(f'D3.3 phase flip: diag kept, coherence (1-2p) p={p}', [rr[0, 0], rr[1, 1], (1 - 2 * p) * rr[0, 1]], [o[0, 0], o[1, 1], o[0, 1]])
rr = rrho()
chk('D3.3 Z rho Z flips the off-diagonal', [[rr[0, 0], -rr[0, 1]], [-rr[1, 0], rr[1, 1]]], Z @ rr @ Z)
chk('D3.3 p=1/2 is an unrecorded Z measurement', out(k0) @ rr @ out(k0) + out(k1) @ rr @ out(k1), chan(PF(0.5), rr))
chk('p=1 is the gate Z', Z @ rr @ Z, chan(PF(1.0), rr))
chk('dephasing leaves |0> untouched', out(k0), chan(PF(0.37), out(k0)))
gs = np.linspace(0, 1, 11); damp = [chan(AD(gm), out(kp)) for gm in gs]
chk('Fig damping: rho11 = (1-g)/2, |rho01| = sqrt(1-g)/2', [0.5 * (1 - gs), 0.5 * np.sqrt(1 - gs)], [np.array([d[1, 1] for d in damp]), np.array([abs(d[0, 1]) for d in damp])])
tru('Fig damping: more coherence than population for 0<g<1', all(0.5 * np.sqrt(1 - g) > 0.5 * (1 - g) for g in gs[1:-1]))
deph = [chan(PF(p), out(kp)) for p in gs]
chk('Fig dephasing: populations 1/2, |rho01| = |1-2p|/2', [np.full(11, 0.5), 0.5 * abs(1 - 2 * gs)], [np.array([d[0, 0] for d in deph]), np.array([abs(d[0, 1]) for d in deph])])
tru('Fig formulas: damping and dephasing curves as stated', '0.5*(1-g)' in figjs and '0.5*Math.sqrt(1-g)' in figjs and '0.5*Math.abs(1-2*p)' in figjs)

# ---- 3.4 T1, T2
T1, Tphi = 100.0, 200.0
T2 = 1 / (1 / (2 * T1) + 1 / Tphi)
chk('D3.4 T2 = 100 us', 100, T2)
chk('D3.4 ceiling 2T1 = 200 us, T2 half of it', [200, 0.5], [2 * T1, T2 / (2 * T1)])
for t in [10.0, 50.0, 230.0]:
    gm = 1 - np.exp(-t / T1); rr = rrho(); o = chan(PF(0.5 * (1 - np.exp(-t / Tphi))), chan(AD(gm), rr))
    chk(f'D3.4 damping then dephasing at t={t}: rho11 e^-t/T1, rho01 e^-t/T2', [np.exp(-t / T1) * rr[1, 1], np.exp(-t / T2) * rr[0, 1]], [o[1, 1], o[0, 1]])
    chk('D3.4 sqrt(1-g) = e^{-t/(2T1)}', np.exp(-t / (2 * T1)), np.sqrt(1 - gm))
tru('T2 <= 2T1 for any Tphi > 0', all(1 / (1 / (2 * T1) + 1 / tp) <= 2 * T1 for tp in [1, 50, 1e6]))
tru('Fig times: T2 = 1.5 T1 and ceiling e^{-t/2}', 'Math.exp(-t/1.5)' in figjs and 'Math.exp(-t/2)' in figjs and 'Math.exp(-t)' in figjs)
tru('Fig times: T2 = 1.5 T1 decays faster than the ceiling', np.exp(-1 / 1.5) < np.exp(-1 / 2))

# ---- 3.5 ordering and partial trace
a, b, c, d = 0.6, 0.8j, 1 / s2, -1j / s2
chk('ordering: (a,b) x (c,d) = (ac, ad, bc, bd)', [a * c, a * d, b * c, b * d], kron([a, b], [c, d]))
tru('other order (ac, bc, ad, bd) differs, two entries agree', not np.allclose(kron([a, b], [c, d]), [a * c, b * c, a * d, b * d]))
A1, B1 = rng.normal(size=(2, 2)), rng.normal(size=(2, 2))
chk('A x I and I x B commute', kron(A1, I2) @ kron(I2, B1), kron(I2, B1) @ kron(A1, I2))
chk('D3.5 |+> x |1> = (0, 1/sqrt2, 0, 1/sqrt2)', [0, 1 / s2, 0, 1 / s2], kron(kp, k1))
for _ in range(3):
    rAB = out(rstate(4)) * 0.6 + 0.4 * out(rstate(4)); Aop = rng.normal(size=(2, 2)); Aop = Aop + Aop.T
    chk('partial trace reproduces A x I', np.trace(rAB @ kron(Aop, I2)), np.trace(ptr_B(rAB) @ Aop))
    Wb = np.linalg.qr(rng.normal(size=(2, 2)) + 1j * rng.normal(size=(2, 2)))[0]
    chk('partial trace does not depend on the basis of B', ptr_B(rAB), sum(kron(I2, Wb[:, [j]].conj().T) @ rAB @ kron(I2, Wb[:, [j]]) for j in range(2)))
    blocks = [[np.trace(rAB[2 * i:2 * i + 2, 2 * j:2 * j + 2]) for j in range(2)] for i in range(2)]
    chk('block rule: traces of blocks = rho_A', ptr_B(rAB), blocks)
    chk('block rule: sum of diagonal blocks = rho_B', ptr_A(rAB), rAB[:2, :2] + rAB[2:, 2:])
phi = (ket('00') + ket('11')) / s2; rAB = out(phi)
chk('Ex3.3 rho_AB = 1/2 [[1,0,0,1],0,0,[1,0,0,1]]', 0.5 * np.array([[1, 0, 0, 1], [0, 0, 0, 0], [0, 0, 0, 0], [1, 0, 0, 1]]), rAB)
chk('Ex3.3 |ab><cd| = |a><c| x |b><d|', out(ket('01'), ket('10')), kron(out(k0, k1), out(k1, k0)))
for aa, bb, cc, dd in [(k0, k1, k1, k0), (kp, k0, km, kpi)]:
    chk('Ex3.3 Tr_B(|a><c| x |b><d|) = |a><c| <d|b>', out(aa, cc) * np.vdot(dd, bb), ptr_B(kron(out(aa, cc), out(bb, dd))))
chk('Ex3.3 rho_A = I/2, <0|rho_A|1> = 0', [I2 / 2, 0], [ptr_B(rAB), ptr_B(rAB)[0, 1]])
chk('Ex3.3 blocks M00 = 1/2 diag(1,0), M11 = 1/2 diag(0,1), Tr M01 = 0', [np.diag([0.5, 0]), np.diag([0, 0.5]), 0], [rAB[:2, :2], rAB[2:, 2:], np.trace(rAB[:2, 2:])])
psi = (ket('00') * 0.6 + ket('01') * 0.8)                       # not symmetric: rho_A != rho_B
tru('Ex3.3 error: the two partial traces differ for an asymmetric state', not np.allclose(ptr_B(out(psi)), ptr_A(out(psi))))
chk('Ex3.3 error: equal for Phi+', ptr_A(rAB), ptr_B(rAB))
chk('Ex3.3 check: every basis a fair coin on rho_A', [0.5, 0.5, 0.5], [np.vdot(v, ptr_B(rAB) @ v).real for v in (k0, kp, kpi)])
chk('D3.5 pure pair has purity 1', 1, pur(out(rstate(4))))
aa, bb = rstate(), rstate()
chk('D3.5 product pair has a pure half', out(aa), ptr_B(out(kron(aa, bb))))
sing = (ket('01') - ket('10')) / s2
chk('D3.5 singlet half = I/2, purity 1/2', [I2 / 2, 0.5], [ptr_B(out(sing)), pur(ptr_B(out(sing)))])
mix = 0.5 * out(ket('00')) + 0.5 * out(ket('11'))
chk('box: Bell pair and classical mixture share both reduced states', [ptr_B(mix), ptr_A(mix)], [ptr_B(rAB), ptr_A(rAB)])
tru('box: their joint states differ', not np.allclose(mix, rAB))

# ---- 3.6 separability, Schmidt, entropy
detc = lambda c: c[0] * c[3] - c[1] * c[2]
chk('product test: (|01>+|11>)/sqrt2 has det 0 and is |+>x|1>', [0, kron(kp, k1)], [detc((ket('01') + ket('11')) / s2), (ket('01') + ket('11')) / s2])
chk('product test: Phi+ has det 1/2', 0.5, detc(phi))
aa, bb = rstate(), rstate(); chk('D3.6 product has det 0', 0, detc(kron(aa, bb)))
cc = 0.5 * np.ones(4)
chk('D3.6 step 3: det 1/4 - 1/4 = 0, = |+>x|+>', [0, kron(kp, kp)], [detc(cc), cc])
chk('D3.6 step 3: ac = 1/2', 0.5, (1 / s2) * (1 / s2))
lam = np.array([0.7, 0.3]); U2 = np.linalg.qr(rng.normal(size=(2, 2)) + 1j * rng.normal(size=(2, 2)))[0]; V2 = np.linalg.qr(rng.normal(size=(2, 2)) + 1j * rng.normal(size=(2, 2)))[0]
sch = sum(np.sqrt(lam[k]) * kron(U2[:, k], V2[:, k]) for k in range(2))
chk('D3.6 Schmidt form: rho_A = sum lambda |u><u|, rho_B = sum lambda |v><v|', [sum(lam[k] * out(U2[:, k]) for k in range(2)), sum(lam[k] * out(V2[:, k]) for k in range(2))], [ptr_B(out(sch)), ptr_A(out(sch))])
chk('both sides share eigenvalues', ev(ptr_B(out(sch))), ev(ptr_A(out(sch))))
ex = s3 / 2 * ket('00') + 0.5 * ket('11')
chk('D3.6 step 3: rho_A = diag(3/4, 1/4), purity 0.625', [np.diag([0.75, 0.25]), 0.625, 9 / 16 + 1 / 16], [ptr_B(out(ex)), pur(ptr_B(out(ex))), 0.625])
for _ in range(3):
    v = rstate(4); C = v.reshape(2, 2)
    chk('SVD: rho_A = C C^dagger', ptr_B(out(v)), C @ C.conj().T)
    chk('SVD: singular values^2 = eigenvalues of rho_A', sorted(np.linalg.svd(C, compute_uv=False)**2), ev(ptr_B(out(v))))
    Uu, sv, Vh = np.linalg.svd(C)
    chk('SVD: C = U Sigma V^dagger is the Schmidt form', v, sum(sv[k] * kron(Uu[:, k], Vh[k, :]) for k in range(2)))
    chk('SVD: the B Schmidt kets are the columns of V* (complex C)', v, sum(sv[k] * kron(Uu[:, k], Vh.conj().T[:, k].conj()) for k in range(2)))
    tru('SVD: the columns of V itself do not rebuild a complex state', not np.allclose(v, sum(sv[k] * kron(Uu[:, k], Vh.conj().T[:, k]) for k in range(2))))
v = np.array([1, 1, 0, 1]) / s3; C = v.reshape(2, 2)
chk('Ex3.3 check: Tr rho_A = 1/2 + 1/2 = 1', 1, np.trace(ptr_B(out((ket('00') + ket('11')) / np.sqrt(2)))))
M_ = rrho(4); e_ = np.eye(2)
chk('Ex3.3 step 3: Tr_B M = sum_j (I x <j|) M (I x |j>)', ptr_B(M_), sum(np.kron(np.eye(2), e_[j][None, :]) @ M_ @ np.kron(np.eye(2), e_[j][:, None]) for j in range(2)))
g_ = 0.3; K1 = np.array([[0, np.sqrt(g_)], [0, 0]])
chk('amp damping: K1|1> = sqrt(g)|0>, K1|0> = 0', [np.sqrt(g_) * np.eye(2)[0], np.zeros(2)], [K1 @ np.eye(2)[1], K1 @ np.eye(2)[0]])
chk('Ex3.4 C = 1/sqrt3 [[1,1],[0,1]]', np.array([[1, 1], [0, 1]]) / s3, C)
chk('Ex3.4 rho_A = CC^dag = 1/3[[2,1],[1,1]], trace 1', [np.array([[2, 1], [1, 1]]) / 3, 1], [C @ C.conj().T, np.trace(C @ C.conj().T)])
chk('Ex3.4 rho_A = Tr_B |psi><psi|', C @ C.conj().T, ptr_B(out(v)))
chk('Ex3.4 det rho_A = 1/9, 1/4 - 1/9 = 5/36', [1 / 9, 5 / 36], [np.linalg.det(C @ C.conj().T), 0.25 - 1 / 9])
l1, l2 = 0.5 + s5 / 6, 0.5 - s5 / 6
chk('Ex3.4 lambda = 1/2 +- sqrt5/6', [l2, l1], ev(C @ C.conj().T))
chk('Ex3.4 lambda ~ 0.873, 0.127', [0.873, 0.127], [round(l1, 3), round(l2, 3)])
chk('Ex3.4 sqrt(lambda) ~ 0.934, 0.357 = singular values', [0.934, 0.357], [round(np.sqrt(l1), 3), round(np.sqrt(l2), 3)])
chk('Ex3.4 singular values of C', [np.sqrt(l1), np.sqrt(l2)], np.linalg.svd(C, compute_uv=False))
chk('Ex3.4 larger weight ~ 87 %', 87, round(100 * l1))
chk('Ex3.4 check: product of singular values = |det C| = 1/3', [1 / 3, 0.333], [np.sqrt(l1 * l2), round(0.934 * 0.357, 3)])
chk('Ex3.4 check: det C = 1/3 != 0', 1 / 3, np.linalg.det(C))
chk('Ex3.4 error: transposing keeps the singular values', np.linalg.svd(C, compute_uv=False), np.linalg.svd(C.T, compute_uv=False))
tru('Ex3.4 error: transposing changes rho_A', not np.allclose(C @ C.T, C.T @ C))
chk('Ex3.4 error: 2/3 = |c0|^2 + |c1|^2 = P(q1 reads 0)', 2 / 3, abs(v[0])**2 + abs(v[1])**2)
chk('S of a pure state = 0, of I/d = log2 d', [0, 1, np.log2(3)], [S([1, 0]), S([0.5, 0.5]), S([1 / 3] * 3)])
chk('D3.6 log2 0.75 ~ -0.415, log2 3 ~ 1.585', [-0.415, 1.585], [round(np.log2(0.75), 3), round(np.log2(3), 3)])
chk('D3.6 S(3/4, 1/4): 0.311 + 0.5 ~ 0.811', [0.311, 0.811], [round(0.75 * -np.log2(0.75), 3), round(S([0.75, 0.25]), 3)])
chk('S(rho_A) = S(rho_B) for a pure pair', S(ev(ptr_B(out(sch)))), S(ev(ptr_A(out(sch)))))
chk('one ebit for Phi+', 1, S(ev(ptr_B(rAB))))
th = np.linspace(0, np.pi / 2, 9)
chk('Fig Schmidt: lambda = cos^2, sin^2 of cos th|00> + sin th|11>', [np.cos(th)**2, np.sin(th)**2], [np.array([ev(ptr_B(out(np.cos(t) * ket('00') + np.sin(t) * ket('11'))))[::-1] if t <= np.pi / 4 else ev(ptr_B(out(np.cos(t) * ket('00') + np.sin(t) * ket('11')))) for t in th])[:, 0], np.array([ev(ptr_B(out(np.cos(t) * ket('00') + np.sin(t) * ket('11'))))[::-1] if t <= np.pi / 4 else ev(ptr_B(out(np.cos(t) * ket('00') + np.sin(t) * ket('11')))) for t in th])[:, 1]])
chk('Fig Schmidt: equal at pi/4', 0.5, np.cos(np.pi / 4)**2)
chk('Fig entropy: 1 bit at 1/2, 0.811 marked at 0.75', [1, 0.811], [S([0.5, 0.5]), round(S([0.75, 0.25]), 3)])

# ---- 3.7 Bell, CHSH, no signalling
bells = [phi, (ket('00') - ket('11')) / s2, (ket('01') + ket('10')) / s2, (ket('01') - ket('10')) / s2]
G = np.array([[np.vdot(x, y) for y in bells] for x in bells]); chk('Bell states orthonormal', np.eye(4), G)
chk('each Bell state has rho_A = rho_B = I/2', [I2 / 2] * 8, sum([[ptr_B(out(b)), ptr_A(out(b))] for b in bells], []))
cor = lambda A_, B_, r: np.trace(r @ kron(A_, B_)).real
chk('Phi+: <XX>=1, <YY>=-1, <ZZ>=1', [1, -1, 1], [cor(X, X, rAB), cor(Y, Y, rAB), cor(Z, Z, rAB)])
chk('mixture: <XX>=0, <YY>=0, <ZZ>=1', [0, 0, 1], [cor(X, X, mix), cor(Y, Y, mix), cor(Z, Z, mix)])
chk('D3.7 XX|Phi+> = |Phi+>, YY|00> = -|11>, YY|11> = -|00>', [phi, -ket('11'), -ket('00')], [kron(X, X) @ phi, kron(Y, Y) @ ket('00'), kron(Y, Y) @ ket('11')])
chk('D3.7 Y|0> = i|1>, Y|1> = -i|0>', [1j * k1, -1j * k0], [Y @ k0, Y @ k1])
chk('X basis: each answer alone is a fair coin', 0.5, np.trace(ptr_A(rAB) @ out(kp)).real)
for a0, a1, b0, b1 in np.ndindex(2, 2, 2, 2):
    a0_, a1_, b0_, b1_ = [1 - 2 * x for x in (a0, a1, b0, b1)]
    s_ = a0_ * b0_ + a0_ * b1_ + a1_ * b0_ - a1_ * b1_
    tru('D3.7 every deterministic run gives s = +-2', abs(s_) == 2 and np.isclose(s_, a0_ * (b0_ + b1_) + a1_ * (b0_ - b1_)))
tru('with four plus signs the classical bound would be 4', max(abs(sum(np.array([1 - 2 * x for x in (a, b)]).prod() for a, b in [(i, k), (i, l), (j, k), (j, l)])) for i, j, k, l in np.ndindex(2, 2, 2, 2)) == 4)
paul = {'x': X, 'y': Y, 'z': Z}
offd = [cor(paul[p_], paul[q_], rAB) for p_ in 'xyz' for q_ in 'xyz' if p_ != q_]
chk('D3.7 the six unequal Pauli correlations are 0', np.zeros(6), offd)
chk('D3.7 X x Z |Phi+> = (|10> - |01>)/sqrt2', (ket('10') - ket('01')) / s2, kron(X, Z) @ phi)
for al, be in [(0.3, 1.1), (0, np.pi / 4), (np.pi / 2, -np.pi / 4)]:
    n_ = np.sin(al) * X + np.cos(al) * Z; m_ = np.sin(be) * X + np.cos(be) * Z
    chk(f'D3.7 correlation cos(alpha-beta) at {al:.2f},{be:.2f}', np.cos(al - be), cor(n_, m_, rAB))
nv, mv = rstate(), rstate(); nv = np.real(nv); mv = np.real(mv)
n3 = rng.normal(size=3); n3 /= np.linalg.norm(n3); m3 = rng.normal(size=3); m3 /= np.linalg.norm(m3)
chk('D3.7 general: nx mx - ny my + nz mz', n3[0] * m3[0] - n3[1] * m3[1] + n3[2] * m3[2], cor(sum(n3[i] * [X, Y, Z][i] for i in range(3)), sum(m3[i] * [X, Y, Z][i] for i in range(3)), rAB))
A0, A1, B0, B1 = Z, X, (Z + X) / s2, (Z - X) / s2
cs = [cor(A0, B0, rAB), cor(A0, B1, rAB), cor(A1, B0, rAB), cor(A1, B1, rAB)]
chk('Ex3.5 B1 direction (-1/sqrt2, 0, 1/sqrt2), beta = -45 deg', [B1, -45], [np.sin(-np.pi / 4) * X + np.cos(-np.pi / 4) * Z, np.degrees(np.arctan2(-1 / s2, 1 / s2))])
chk('Ex3.5 correlations 1/sqrt2, 1/sqrt2, 1/sqrt2, -1/sqrt2', [1 / s2, 1 / s2, 1 / s2, -1 / s2], cs)
chk('Ex3.5 S = 2 sqrt2 ~ 2.828, 41 % above 2', [2 * s2, 2.828, 41], [cs[0] + cs[1] + cs[2] - cs[3], round(2 * s2, 3), round(100 * (s2 - 1))])
chk('Ex3.5 error: one minus sign lost gives sqrt2', s2, cs[0] + cs[1] + cs[2] + cs[3])
phis = np.radians(np.linspace(0, 90, 19))
Sphi = [cor(A0, np.cos(f) * Z + np.sin(f) * X, rAB) + cor(A0, np.cos(f) * Z - np.sin(f) * X, rAB) + cor(A1, np.cos(f) * Z + np.sin(f) * X, rAB) - cor(A1, np.cos(f) * Z - np.sin(f) * X, rAB) for f in phis]
chk('Fig CHSH: S = 2(cos phi + sin phi)', 2 * (np.cos(phis) + np.sin(phis)), Sphi)
tru('Fig CHSH: S > 2 on the whole open range, max 2sqrt2 at 45 deg', all(x > 2 for x in Sphi[1:-1]) and np.isclose(max(Sphi), 2 * s2) and np.argmax(Sphi) == 9)
tru('Fig CHSH formula', '2*(Math.cos(f*d)+Math.sin(f*d))' in figjs)
for Bm in [[out(k0), out(k1)], [out(kp), out(km)]]:
    branches = [kron(I2, e) @ rAB @ kron(I2, e) for e in Bm]
    probs = [np.trace(b_).real for b_ in branches]
    chk('Ex3.6 each reading has probability 1/2', [0.5, 0.5], probs)
    chk('Ex3.6 average over readings = rho_A = I/2', I2 / 2, sum(ptr_B(b_) for b_ in branches))
chk('Ex3.6 (I x <0|)Phi+ = |0>/sqrt2, (I x <1|)Phi+ = |1>/sqrt2', [k0 / s2, k1 / s2], [kron(I2, k0[None, :]) @ phi, kron(I2, k1[None, :]) @ phi])
chk('Ex3.6 Phi+ = (|++> + |-->)/sqrt2', phi, (kron(kp, kp) + kron(km, km)) / s2)
chk('Ex3.6 reading + leaves |+>', out(kp), ptr_B(kron(I2, out(kp)) @ rAB @ kron(I2, out(kp))) * 2)
rr4 = 0.5 * out(rstate(4)) + 0.5 * out(rstate(4)); Aop = rng.normal(size=(2, 2)); Ems = [out(kpi), out(kmi)]
chk('no signalling: Tr[rho (A x sum E)] = Tr(rho_A A)', np.trace(ptr_B(rr4) @ Aop), np.trace(rr4 @ kron(Aop, sum(Ems))))

bad = [n for n, ok in res if not ok]
for n in bad: print('FAIL', n)
print(f'{len(res) - len(bad)} passed, {len(bad)} failed')
root = pathlib.Path(__file__).resolve().parents[3]
out_ = subprocess.run([sys.executable, '-B', str(root / 'verify' / 'notes_c3.py')], capture_output=True, text=True, cwd=root)
print('verify/notes_c3.py:', out_.stdout.strip().splitlines()[-1] if out_.stdout.strip() else out_.stderr[-400:])
sys.exit(1 if bad or out_.returncode else 0)
