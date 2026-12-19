"""Recompute every number on the Ch. 0 slides and compare it with the value the slide states.
Run: <arm64 venv python> slides/src/ch0/audit.py   (prints one PASS/FAIL line per number)"""
import numpy as np

res = []                                                     # (name, stated, computed, tolerance)
def chk(name, stated, got, tol):
    res.append((name, stated, got, abs(stated - got) <= tol))

# --- the size of the state ---
chk('16 bytes x 2^30 = 1.72e10 bytes', 1.72e10, 16 * 2**30, 0.005e10)
chk('16 x 2^30 bytes = 16 GiB', 16, 16 * 2**30 / 2**30, 0)
chk('log2(1e15/16) = log2(6.25e13)', 6.25e13, 1e15 / 16, 0)
chk('log2(6.25e13) ~ 45.8', 45.8, np.log2(1e15 / 16), 0.05)
n_max = max(n for n in range(100) if 16 * 2**n <= 1e15)      # largest register that fits
chk('largest register in 1e15 bytes is 45', 45, n_max, 0)
chk('46 qubits need 1.13e15 bytes', 1.13e15, 16 * 2**46, 0.005e15)
chk('16 x 4^30 = 16 x 2^60 ~ 1.8e19 bytes', 1.8e19, 16 * 4**30, 0.05e19)
chk('operator / vector at n = 30 ~ 1e9', 1e9, (16 * 4**30) / (16 * 2**30), 0.1e9)
# figure: crossings of the memory curve with 16 GB and 1 PB
chk('figure: curve crosses 16 GB near n = 30', 30, np.log2(16e9 / 16), 0.2)
chk('figure: curve crosses 1 PB near n = 46', 46, np.log2(1e15 / 16), 0.2)

# --- the interferometer: simulate H, phase, H on |0> with matrices ---
H = np.array([[1, 1], [1, -1]]) / np.sqrt(2)
def interf(phi):
    Rz = np.diag([np.exp(-1j * phi / 2), np.exp(1j * phi / 2)])    # R_z, equal to diag(1, e^{i phi}) up to global phase
    return H @ Rz @ H @ np.array([1, 0])
for phi in np.linspace(0, 4 * np.pi, 9):                     # P(0) = cos^2(phi/2) at several phases
    chk(f'P(0) = cos^2(phi/2) at phi = {phi:.3f}', np.cos(phi / 2)**2, abs(interf(phi)[0])**2, 1e-12)
# global phase dropped: amplitudes match (1 +/- e^{i phi})/2 up to one common phase
phi = 2 * np.pi / 3
psi = interf(phi); want = np.array([1 + np.exp(1j * phi), 1 - np.exp(1j * phi)]) / 2
chk('|<want|psi>| = 1 (same state up to global phase)', 1, abs(np.vdot(want, psi)), 1e-12)
chk('half angle: 1 + e^{i phi} = 2 e^{i phi/2} cos(phi/2)', 0,
    abs(1 + np.exp(1j * phi) - 2 * np.exp(1j * phi / 2) * np.cos(phi / 2)), 1e-12)
# worked example at 120 degrees
e = np.exp(1j * np.deg2rad(120))
chk('Re e^{i120} = -1/2', -0.5, e.real, 1e-12); chk('Im e^{i120} = sqrt3/2', np.sqrt(3) / 2, e.imag, 1e-12)
a0, a1 = (1 + e) / 2, (1 - e) / 2
chk('a0 = 1/4 + i sqrt3/4 (real)', 0.25, a0.real, 1e-12); chk('a0 imag', np.sqrt(3) / 4, a0.imag, 1e-12)
chk('1 + e = 1/2 + i sqrt3/2 (real)', 0.5, (1 + e).real, 1e-12)
chk('1 - e = 3/2 - i sqrt3/2 (real)', 1.5, (1 - e).real, 1e-12); chk('1 - e imag', -np.sqrt(3) / 2, (1 - e).imag, 1e-12)
chk('a1 = 3/4 - i sqrt3/4 (real)', 0.75, a1.real, 1e-12); chk('a1 imag', -np.sqrt(3) / 4, a1.imag, 1e-12)
chk('P(0) = 1/16 + 3/16 = 1/4', 0.25, abs(a0)**2, 1e-12)
chk('P(1) = 9/16 + 3/16 = 3/4', 0.75, abs(a1)**2, 1e-12)
chk('cos^2 60 = 1/4', 0.25, np.cos(np.deg2rad(60))**2, 1e-12)
chk('sin^2 60 = 3/4', 0.75, np.sin(np.deg2rad(60))**2, 1e-12)
chk('simulated circuit at 120 deg gives P(0) = 1/4', 0.25, abs(interf(phi)[0])**2, 1e-12)
chk('a0^2 is not real (common error)', 1, float(abs((a0**2).imag) > 0.1), 0)
# figure: zeros of the fringe at pi and 3 pi, ones at 0, 2pi, 4pi
for z in (np.pi, 3 * np.pi): chk(f'figure: fringe zero at {z/np.pi:.0f} pi', 0, np.cos(z / 2)**2, 1e-12)
for o in (0, 2 * np.pi, 4 * np.pi): chk(f'figure: fringe one at {o/np.pi:.0f} pi', 1, np.cos(o / 2)**2, 1e-12)

# --- shots ---
chk('sigma = 0.01 needs at most 2500 shots (P = 1/2)', 2500, max(p * (1 - p) for p in np.linspace(0, 1, 1001)) / 1e-4, 1e-9)
chk('N >= 0.75 x 0.25 / 1e-4 = 1875', 1875, 0.75 * 0.25 / 1e-4, 1e-9)
chk('about 1900 shots', 1900, 1875, 25)
rng = np.random.default_rng(7)                               # sampling check of the standard error
est = rng.binomial(1875, 0.75, 200000) / 1875
chk('sampled std of fraction at N = 1875 is 0.01', 0.01, est.std(), 2e-4)

# --- the field ---
phi = 2 * np.arccos(np.sqrt(0.75))                           # positive root, phi/2 in (0, 90 deg)
chk('phi/2 = 30 deg', 30, np.rad2deg(phi / 2), 1e-9)
chk('phi = 60 deg', 60, np.rad2deg(phi), 1e-9)
chk('phi = pi/3 = 1.047 rad', 1.047, phi, 5e-4)
B = phi / (1.76e11 * 1e-6)
chk('B ~ 5.9e-6 T', 5.9e-6, B, 0.05e-6)
chk('cos^2(-60/2) = 0.75 (common error)', 0.75, np.cos(np.deg2rad(-30))**2, 1e-12)
chk('cos^2(300/2) = 0.75 (common error)', 0.75, np.cos(np.deg2rad(150))**2, 1e-12)

# --- the claim slide: 4^n vs 2^n operator count, 2^n amplitudes ---
chk('2^30 x 2^30 = 4^30', 4**30, 2**30 * 2**30, 0)

bad = 0
for name, s, g, ok in res:
    print(('PASS ' if ok else 'FAIL ') + f'{name}: stated {s:g}, computed {g:.6g}')
    bad += not ok
print(f'{len(res) - bad} passed, {bad} failed')
