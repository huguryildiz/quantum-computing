"""Re-derives every number the lecture notes of chapter 2 (notes/src/c2.js) state.

Same convention as notes_c1.py: every check reaches its number by a route the
notes do not take, on this repo's runner (qcheck.py) and operators (qops.py).
"""

from __future__ import annotations

import math
import os
import sys

import numpy as np
import sympy as sp
from scipy.linalg import expm
from scipy.stats import binom

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from qcheck import main                                       # noqa: E402
from qops import KET0, KET1, KETM, KETP, X, Y, Z, inner, outer  # noqa: E402


# ── 2.2 · Example 2.4, three measurements in a row ──────────────────────────


def _example_2_4_final_agreement_probability():
    """P(third Z reading agrees with the first), by simulating every branch of
    the tree exactly (Z, then X, then Z again) rather than by the notes'
    one-line symmetry argument.

    Start in |0>. Z is certain +1. Then X sends the state to |+> or |-> each
    with probability 1/2 (Born rule via projectors on the X eigenbasis).
    From either, a Z measurement returns +1 or -1 each with probability 1/2
    (Born rule via projectors on the Z eigenbasis). Sum p(branch) * P(agree |
    branch) over all four leaves.
    """
    def born(proj_ket, psi):
        return abs(inner(proj_ket, psi)) ** 2

    total = 0.0
    # after first Z: state is |0> with certainty (first outcome +1)
    psi1 = KET0
    for x_ket, p_x in ((KETP, born(KETP, psi1)), (KETM, born(KETM, psi1))):
        # x_ket is the post-X-measurement state
        for z_ket, p_z in ((KET0, born(KET0, x_ket)), (KET1, born(KET1, x_ket))):
            agrees = 1.0 if z_ket is KET0 else 0.0  # first reading was +1 <-> |0>
            total += p_x * p_z * agrees
    return total


def _example_2_4_check_no_middle_measurement():
    """Omit the middle X measurement: repeating Z immediately is certain, so
    the agreement probability is 1. Checked by applying the Z projector twice
    directly rather than quoting the projective-measurement postulate."""
    P0 = outer(KET0, KET0)
    psi1 = P0 @ KET0
    psi1 = psi1 / np.linalg.norm(psi1)
    p_repeat = abs(inner(KET0, psi1)) ** 2
    return p_repeat


# ── 2.2 · Example 2.5, a readout that sometimes lies ────────────────────────


def _example_2_5_slope():
    """The slope of p_rep(0) = epsilon + (1-2epsilon) q in q, taken as a
    symbolic derivative of the POVM expression rather than read off the
    notes' expanded line.

    p_rep(0) = (1-eps) q + eps (1-q), built directly from the two effects
    E0 = (1-eps)|0><0| + eps|1><1|, applied as Tr(rho E0) with rho the qubit
    state having Born probability q of z=0 and z-diagonal (so <A> only
    depends on q, not on coherence).
    """
    eps, q = sp.symbols("epsilon q", real=True)
    p_rep = (1 - eps) * q + eps * (1 - q)
    slope = sp.diff(sp.expand(p_rep), q)
    return float(slope.subs(eps, sp.Rational(1, 4)))  # slope is 1-2eps, eps-independent shape


def _example_2_5_at_half():
    """p_rep(0) at epsilon = 1/2, for an arbitrary q: should be 1/2 regardless
    of q, evaluated at three different q values and averaged (a poor man's
    "for all q" check) built from Tr(rho E0) rather than from the closed form."""
    eps = sp.Rational(1, 2)
    vals = []
    for qv in (sp.Rational(1, 5), sp.Rational(1, 2), sp.Rational(9, 10)):
        p_rep = (1 - eps) * qv + eps * (1 - qv)
        vals.append(float(p_rep))
    return float(sum(vals) / len(vals))


# ── 2.4 · compatibility and uncertainty ─────────────────────────────────────


def _commutator_x_z():
    """[X,Z] = -2iY, checked by direct matrix multiplication (not the Pauli
    cyclic mnemonic the notes state)."""
    comm = X @ Z - Z @ X
    diff = comm - (-2j * Y)
    return float(np.linalg.norm(diff))


def _robertson_saturated_on_plus_i():
    """On |+i>, Delta X * Delta Z equals |<Y>|/2 * 2 = 1 (saturation), computed
    from expectation values and variances directly rather than quoted.

    The commutator [X,Z] is anti-Hermitian, so its expectation on any state is
    purely imaginary; the bound is 0.5 * |<psi|[X,Z]|psi>|, taking the modulus
    of that (generally complex) inner product rather than its real part.
    """
    psi = (KET0 + 1j * KET1) / math.sqrt(2)  # |+i>

    def mean_real(A):
        return float(np.vdot(psi, A @ psi).real)

    def var(A):
        return mean_real(A @ A) - mean_real(A) ** 2

    dX = math.sqrt(max(var(X), 0.0))
    dZ = math.sqrt(max(var(Z), 0.0))
    comm_expect = complex(np.vdot(psi, (X @ Z - Z @ X) @ psi))
    bound = 0.5 * abs(comm_expect)
    return dX * dZ - bound  # should be ~0 (saturation)


def _robertson_bound_is_abs_mean_y():
    """The Robertson bound for X,Z is |<Y>|, i.e. 0.5*|<[X,Z]>| = |<Y>|,
    verified as an algebraic identity via the commutator computed above,
    evaluated on |+i>."""
    psi = (KET0 + 1j * KET1) / math.sqrt(2)

    def mean_real(A):
        return float(np.vdot(psi, A @ psi).real)

    comm = X @ Z - Z @ X
    comm_expect = complex(np.vdot(psi, comm @ psi))
    lhs = 0.5 * abs(comm_expect)
    rhs = abs(mean_real(Y))
    return lhs - rhs


# ── 2.6 · the infinite square well ──────────────────────────────────────────


def _well_energy_ratio():
    """E_2 / E_1 = 4, from the closed form E_n = hbar^2 pi^2 n^2 / (2 m a^2)
    evaluated at n=1,2 with concrete numeric hbar, m, a (not symbolically
    cancelled the way the notes' one-line statement implicitly does)."""
    hbar, m, a = 1.0, 1.0, 1.0

    def E(n):
        return hbar ** 2 * math.pi ** 2 * n ** 2 / (2 * m * a ** 2)

    return E(2) / E(1)


def _well_beat_period():
    """The period of the moving cross-term for the first two levels,
    2*pi*hbar/(3*E1), checked against 2*pi / (E2 - E1) with hbar folded in --
    an independent algebraic route (period = 2 pi / angular frequency,
    frequency = (E2-E1)/hbar) rather than substituting E2=4E1 into the notes'
    own simplified expression."""
    hbar, m, a = 1.0, 1.0, 1.0

    def E(n):
        return hbar ** 2 * math.pi ** 2 * n ** 2 / (2 * m * a ** 2)

    E1, E2 = E(1), E(2)
    omega = (E2 - E1) / hbar
    return 2 * math.pi / omega


# ── 2.7 · finite shots ───────────────────────────────────────────────────────


def _standard_error_worst_case():
    """SE(K/N) at p=1/2 equals 1/(2 sqrt N), checked via the binomial
    distribution's own variance (scipy.stats.binom), not the closed-form
    square root the notes write down."""
    N = 10_000
    var = binom.var(N, 0.5) / N ** 2   # Var(K/N)
    se = math.sqrt(var)
    return se


def _standard_error_formula_matches_binomial():
    """The general SE = sqrt(p(1-p)/N) at p=0.3, N=5000, checked against the
    binomial distribution's variance directly."""
    N, p = 5000, 0.3
    var = binom.var(N, p) / N ** 2
    return math.sqrt(var)


def _order_of_magnitude_ten_thousand_shots():
    """"One per cent needs of order ten thousand shots" at p=1/2: solving
    1/(2 sqrt N) = 0.01 for N gives N = 2500; check the order-of-magnitude
    claim by finding the N at which SE first drops below 0.01, via the
    binomial variance and a direct search rather than solving the closed
    form."""
    p = 0.5
    N = 1
    while math.sqrt(binom.var(N, p) / N ** 2) > 0.01:
        N += 1
    return float(N)


# ── Step-form examples and derivations added to match the teaching scenes ───
# Each function reaches the page's number from the definition (a matrix, an
# eigensolver, a search, a symbolic derivative), not from the page's working.

KETPI = (KET0 + 1j * KET1) / math.sqrt(2)    # |+i>


def _born(psi, basis_vec):
    """|<b|psi>|^2 with the conjugating inner product."""
    return float(abs(np.vdot(basis_vec, psi)) ** 2)


# 2.1 · Derivation 2.1, a phase on one amplitude changes nothing
def _d21_phase_free():
    a = np.array([3, 4j]) / 5
    b = np.array([3, 4]) / 5
    return max(abs(_born(a, k) - _born(b, k)) for k in (KET0, KET1))


def _d21_p1():
    return _born(np.array([3, 4j]) / 5, KET1)


# 2.1 · Example 2.1
PSI_EX_2_1 = np.array([1, 1 + 2j]) / math.sqrt(6)


def _ex21_p0():
    return _born(PSI_EX_2_1, KET0)


def _ex21_p1():
    return _born(PSI_EX_2_1, KET1)


def _ex21_wrong_square_real():
    return float(((1 + 2j) ** 2).real)


def _ex21_wrong_square_imag():
    return float(((1 + 2j) ** 2).imag)


# 2.1 · Example 2.2, one state in three bases
PSI_EX_2_2 = np.array([math.sqrt(3), 1]) / 2


def _eigvec(A, sign):
    """Eigenvector of a Hermitian A for eigenvalue +1 or -1, from eigh."""
    lam, vec = np.linalg.eigh(A)
    return vec[:, int(np.argmax(lam) if sign > 0 else np.argmin(lam))]


def _ex22_pz0():
    return _born(PSI_EX_2_2, _eigvec(Z, +1))


def _ex22_px_plus():
    return _born(PSI_EX_2_2, _eigvec(X, +1))


def _ex22_px_minus():
    return _born(PSI_EX_2_2, _eigvec(X, -1))


def _ex22_py_plus():
    return _born(PSI_EX_2_2, _eigvec(Y, +1))


def _ex22_wrong_mixing():
    """The common error: mix the Z probabilities with the |<+|k>|^2 weights."""
    return 0.75 * _born(KETP, KET0) + 0.25 * _born(KETP, KET1)


# 2.1 · Derivation 2.1, the best guess between two real states
def _best_guess(theta):
    """Largest success over every real orthonormal measurement basis, by a
    fine search over its angle, for |a>=(1,0) and |b>=(cos th, sin th)."""
    a = np.array([1.0, 0.0])
    b = np.array([math.cos(theta), math.sin(theta)])
    best = 0.0
    for phi in np.linspace(-math.pi, math.pi, 20001):
        ma = np.array([math.cos(phi), math.sin(phi)])
        mb = np.array([-math.sin(phi), math.cos(phi)])
        best = max(best, 0.5 * np.dot(ma, a) ** 2 + 0.5 * np.dot(mb, b) ** 2)
    return float(best)


def _d21_guess_pi_over_4():
    return _best_guess(math.pi / 4)


def _d21_guess_pi_over_2():
    return _best_guess(math.pi / 2)


def _d21_guess_zero():
    return _best_guess(0.0)


# 2.2 · Example 2.3, a degenerate reading
PSI_EX_2_3 = np.ones(3) / math.sqrt(3)
A_EX_2_3 = np.diag([1.0, 1.0, -1.0])


def _spectral_projector(A, value):
    """Projector onto the eigenspace of A for one eigenvalue, from eigh."""
    lam, vec = np.linalg.eigh(A)
    cols = vec[:, np.isclose(lam, value)]
    return cols @ cols.conj().T


def _ex23_p_plus():
    P = _spectral_projector(A_EX_2_3, 1.0)
    return float(np.vdot(PSI_EX_2_3, P @ PSI_EX_2_3).real)


def _ex23_p_minus():
    P = _spectral_projector(A_EX_2_3, -1.0)
    return float(np.vdot(PSI_EX_2_3, P @ PSI_EX_2_3).real)


def _ex23_post_state():
    """Fidelity of the updated state with (|0>+|1>)/sqrt2."""
    P = _spectral_projector(A_EX_2_3, 1.0)
    post = P @ PSI_EX_2_3
    post = post / np.linalg.norm(post)
    return float(abs(np.vdot(np.array([1, 1, 0]) / math.sqrt(2), post)) ** 2)


def _ex23_repeat():
    P = _spectral_projector(A_EX_2_3, 1.0)
    post = P @ PSI_EX_2_3
    post = post / np.linalg.norm(post)
    return float(np.vdot(post, P @ post).real)


# 2.2 · Example 2.5, correcting a readout
def _ex25_corrected_q():
    """Invert the 2x2 confusion matrix numerically for p_rep(0) = 0.77."""
    eps = 0.05
    M = np.array([[1 - eps, eps], [eps, 1 - eps]])    # reported = M @ true
    true = np.linalg.solve(M, np.array([0.77, 0.23]))
    return float(true[0])


def _ex25_error_growth():
    """Factor by which a small change in p_rep moves q: dq/dp_rep."""
    eps, h = 0.05, 1e-6
    M = np.array([[1 - eps, eps], [eps, 1 - eps]])
    q = lambda p: np.linalg.solve(M, np.array([p, 1 - p]))[0]
    return float((q(0.77 + h) - q(0.77 - h)) / (2 * h))


def _ex25_bias():
    return _ex25_corrected_q() - 0.77


# 2.3 · Derivation 2.3 and Example 2.6, the state (2|0>+|1>)/sqrt5
PSI_23 = np.array([2, 1]) / math.sqrt(5)


def _d23_mean_x():
    return float(np.vdot(PSI_23, X @ PSI_23).real)


def _d23_p_plus():
    return _born(PSI_23, _eigvec(X, +1))


def _d23_p_minus():
    return _born(PSI_23, _eigvec(X, -1))


def _ex26_var():
    """Variance from the outcome distribution, eigenvalues from eigh."""
    lam, vec = np.linalg.eigh(X)
    p = np.abs(vec.conj().T @ PSI_23) ** 2
    mean = float(np.dot(lam, p))
    return float(np.dot((lam - mean) ** 2, p))


def _ex26_spread():
    return math.sqrt(_ex26_var())


def _ex26_wrong_var():
    m = _d23_mean_x()
    return m ** 2 - m ** 2


# 2.4 · Example 2.7, checking the bound
PSI_27 = np.array([math.sqrt(3), np.exp(1j * math.pi / 4)]) / 2


def _mean(A, psi):
    return float(np.vdot(psi, A @ psi).real)


def _spread(A, psi):
    return math.sqrt(_mean(A @ A, psi) - _mean(A, psi) ** 2)


def _ex27_mean_x():
    return _mean(X, PSI_27)


def _ex27_mean_y():
    return _mean(Y, PSI_27)


def _ex27_mean_z():
    return _mean(Z, PSI_27)


def _ex27_dx():
    return _spread(X, PSI_27)


def _ex27_dz():
    return _spread(Z, PSI_27)


def _ex27_product():
    return _spread(X, PSI_27) * _spread(Z, PSI_27)


def _ex27_bound():
    """Half the modulus of <[X,Z]>, the commutator built by multiplication."""
    return 0.5 * abs(np.vdot(PSI_27, (X @ Z - Z @ X) @ PSI_27))


def _ex27_wrong_bound():
    return abs(np.vdot(PSI_27, (X @ Z - Z @ X) @ PSI_27))


def _ex27_gap():
    return _ex27_product() ** 2 - _ex27_bound() ** 2


# 2.5 · Pauli eigenvalues, products, a direction, a tilted instrument
def _d25_y_eigs_sum():
    return float(np.sum(np.linalg.eigvalsh(Y)))


def _d25_y_eig_max():
    return float(np.max(np.linalg.eigvalsh(Y)))


def _d25_y_on_plus_i():
    return float(np.linalg.norm(Y @ np.array([1, 1j]) - np.array([1, 1j])))


def _ex28_xyz():
    return float(np.linalg.norm(X @ Y @ Z - 1j * np.eye(2)))


def _ex28_xz():
    return float(np.linalg.norm(X @ Z - (-1j * Y)))


def _ex28_h_squared():
    Hm = (X + Z) / math.sqrt(2)
    return float(np.linalg.norm(Hm @ Hm - np.eye(2)))


def _d25_ndotsigma_squared():
    rng = np.random.default_rng(3)
    n = rng.normal(size=3)
    n = n / np.linalg.norm(n)
    S = n[0] * X + n[1] * Y + n[2] * Z
    P = (np.eye(2) + S) / 2
    return float(np.linalg.norm(S @ S - np.eye(2)) + np.linalg.norm(P @ P - P))


N_EX_2_9 = np.array([math.sqrt(3) / 2, 0.0, 0.5])


def _ex29_p_plus():
    """Born rule on the +1 eigenvector of n.sigma, found by eigh."""
    S = N_EX_2_9[0] * X + N_EX_2_9[1] * Y + N_EX_2_9[2] * Z
    return _born(KETP, _eigvec(S, +1))


def _ex29_eigvec():
    S = N_EX_2_9[0] * X + N_EX_2_9[1] * Y + N_EX_2_9[2] * Z
    return float(abs(np.vdot(_eigvec(S, +1), np.array([math.sqrt(3) / 2, 0.5]))))


def _ex29_wrong():
    return math.cos(math.radians(30)) ** 2


# 2.6 · position and momentum, the square well, the Schrodinger equation
xs, hb = sp.symbols("x hbar", positive=True)
fpsi = sp.Function("psi")


def _d26_commutator_over_psi():
    """[x, p] psi / (i hbar psi), with p = -i hbar d/dx, simplified by SymPy."""
    p = lambda f: -sp.I * hb * sp.diff(f, xs)
    psi = fpsi(xs)
    comm = xs * p(psi) - p(xs * psi)
    return complex(sp.simplify(comm / (sp.I * hb * psi))).real


def _d26_commutator_on_x():
    p = lambda f: -sp.I * hb * sp.diff(f, xs)
    comm = xs * p(xs) - p(xs * xs)
    return complex(sp.simplify(comm / (sp.I * hb * xs))).real


def _d26_well_norm():
    """A^2 * int_0^a sin^2(n pi x/a) dx = 1 solved for A, at a = 3, n = 2."""
    a, n = 3, 2
    integral = sp.integrate(sp.sin(n * sp.pi * xs / a) ** 2, (xs, 0, a))
    return float(1 / sp.sqrt(integral))


def _d26_well_zero():
    """sin(k a) at k = n pi/a: the wall condition, at a = 3, n = 2."""
    return float(sp.sin(2 * sp.pi / 3 * 3))


H_DEMO = np.array([[0.4, 0.3 - 0.2j], [0.3 + 0.2j, -0.7]])


def _d26_schrodinger():
    """|| dU/dt + iH U || by a central difference of expm, at t = 0.8."""
    t, h = 0.8, 1e-5
    U = lambda s: expm(-1j * H_DEMO * s)
    dU = (U(t + h) - U(t - h)) / (2 * h)
    return float(np.linalg.norm(dU + 1j * H_DEMO @ U(t)))


def _d26_unitary():
    U = expm(-1j * H_DEMO * 0.8)
    return float(np.linalg.norm(U.conj().T @ U - np.eye(2)))


# 2.6 · Example 2.10, a beat in the X basis
H_EX_2_10 = np.diag([1.0, 3.0])


def _beat(t):
    return expm(-1j * H_EX_2_10 * t) @ KETP


def _ex210_quarter():
    return _born(_beat(math.pi / 4), KETP)


def _ex210_half():
    return _born(_beat(math.pi / 2), KETP)


def _ex210_z_constant():
    return max(abs(_born(_beat(t), KET0) - 0.5) for t in np.linspace(0, 3, 31))


# 2.6 · Example 2.11, a detuned pulse
N_EX_2_11 = np.array([1.0, 0.0, 1.0]) / math.sqrt(2)


def _pulse(area):
    S = N_EX_2_11[0] * X + N_EX_2_11[1] * Y + N_EX_2_11[2] * Z
    return expm(-1j * (area / 2) * S)


def _ex211_gate():
    Hm = (X + Z) / math.sqrt(2)
    return float(np.linalg.norm(_pulse(math.pi) - (-1j * Hm)))


def _ex211_p1():
    return _born(_pulse(math.pi) @ KET0, KET1)


def _ex211_ceiling():
    return max(_born(_pulse(a) @ KET0, KET1) for a in np.linspace(0, 4 * math.pi, 4001))


# 2.7 · Derivation 2.7 and Example 2.12, by the binomial variance
def _se(p, N):
    return math.sqrt(binom.var(N, p) / N ** 2)


def _d27_se_1000():
    return _se(0.5, 1000)


def _shots_for(p, target):
    """Smallest N whose binomial standard error is at most the target."""
    N = 1
    while _se(p, N) > target * (1 + 1e-12):
        N += 1
    return float(N)


def _ex212_n():
    return _shots_for(0.2, 0.01)


def _ex212_worst():
    return _shots_for(0.5, 0.01)


def _ex212_half():
    return _shots_for(0.2, 0.005)


def _ex212_back():
    return _se(0.2, 1600)



def _drive_ceiling_gap():
    """Largest P(1) from |0> under H = (Ox X + Oy Y + D Z)/2, found by scanning
    the pulse length, minus (Ox^2 + Oy^2)/Omega^2."""
    ox, oy, d = 0.7, 0.4, 0.9
    h = 0.5 * (ox * X + oy * Y + d * Z)
    om = math.sqrt(ox ** 2 + oy ** 2 + d ** 2)
    ts = np.linspace(0.0, 2 * math.pi / om, 4001)
    best = max(abs(inner(KET1, expm(-1j * h * t) @ KET0)) ** 2 for t in ts)
    return best - (ox ** 2 + oy ** 2) / om ** 2


CHECKS = [
    {"name": "2.2 Example 2.4: P(third Z agrees with first) = 1/2",
     "stated": 0.5, "derive": _example_2_4_final_agreement_probability},
    {"name": "2.2 Example 2.4 check: no middle measurement gives certainty 1",
     "stated": 1.0, "derive": _example_2_4_check_no_middle_measurement, "atol": 1e-12},

    {"name": "2.2 Example 2.5: slope of p_rep(0) in q is 1-2epsilon",
     "stated": 0.5, "derive": _example_2_5_slope},
    {"name": "2.2 Example 2.5: at epsilon=1/2, p_rep(0) is 1/2 for any q",
     "stated": 0.5, "derive": _example_2_5_at_half},

    {"name": "2.4 [X,Z] = -2iY",
     "stated": 0.0, "derive": _commutator_x_z, "atol": 1e-12},
    {"name": "2.4 Robertson relation saturated on |+i>",
     "stated": 0.0, "derive": _robertson_saturated_on_plus_i, "atol": 1e-10},
    {"name": "2.4 Robertson bound for X,Z equals |<Y>|",
     "stated": 0.0, "derive": _robertson_bound_is_abs_mean_y, "atol": 1e-10},

    {"name": "2.6 infinite well: E2/E1 = 4",
     "stated": 4.0, "derive": _well_energy_ratio},
    {"name": "2.6 infinite well: beat period = 2 pi hbar / (3 E1)",
     "stated": 2 * math.pi / (3 * math.pi ** 2 / 2), "derive": _well_beat_period},

    {"name": "2.7 worst-case standard error at p=1/2 is 1/(2 sqrt N)",
     "stated": 1 / (2 * math.sqrt(10_000)), "derive": _standard_error_worst_case},
    {"name": "2.7 SE formula matches the binomial variance at p=0.3",
     "stated": math.sqrt(0.3 * 0.7 / 5000), "derive": _standard_error_formula_matches_binomial},
    {"name": "2.7 one-per-cent SE at p=1/2 needs 2500 shots",
     "stated": 2500.0, "derive": _order_of_magnitude_ten_thousand_shots, "rtol": 0.05},
    {"name": "2.1 Derivation 2.1: a phase on one amplitude changes no probability",
     "stated": 0.0, "derive": _d21_phase_free, "atol": 1e-12},
    {"name": "2.1 Derivation 2.1: (3|0>+4i|1>)/5 gives p(1) = 16/25",
     "stated": 16 / 25, "derive": _d21_p1},
    {"name": "2.1 Example 2.1: p(0) = 1/6",
     "stated": 1 / 6, "derive": _ex21_p0},
    {"name": "2.1 Example 2.1: p(1) = 5/6",
     "stated": 5 / 6, "derive": _ex21_p1},
    {"name": "2.1 Example 2.1 common error: (1+2i)^2 has real part -3",
     "stated": -3.0, "derive": _ex21_wrong_square_real},
    {"name": "2.1 Example 2.1 common error: (1+2i)^2 has imaginary part 4",
     "stated": 4.0, "derive": _ex21_wrong_square_imag},
    {"name": "2.1 Example 2.2: p(0) = 3/4 in Z",
     "stated": 0.75, "derive": _ex22_pz0},
    {"name": "2.1 Example 2.2: p(+) = (2+sqrt3)/4 = 0.933 in X",
     "stated": (2 + math.sqrt(3)) / 4, "derive": _ex22_px_plus},
    {"name": "2.1 Example 2.2: p(-) = (2-sqrt3)/4 = 0.067 in X",
     "stated": (2 - math.sqrt(3)) / 4, "derive": _ex22_px_minus},
    {"name": "2.1 Example 2.2: p(+i) = 1/2 in Y",
     "stated": 0.5, "derive": _ex22_py_plus},
    {"name": "2.1 Example 2.2 common error: mixing probabilities gives 1/2",
     "stated": 0.5, "derive": _ex22_wrong_mixing},
    {"name": "2.1 Derivation 2.1 best guess: theta=pi/4 gives 0.854",
     "stated": 0.5 * (1 + math.sqrt(2) / 2), "derive": _d21_guess_pi_over_4, "rtol": 1e-6},
    {"name": "2.1 Derivation 2.1 best guess: theta=pi/2 gives 1",
     "stated": 1.0, "derive": _d21_guess_pi_over_2, "rtol": 1e-6},
    {"name": "2.1 Derivation 2.1 best guess: theta=0 gives 1/2",
     "stated": 0.5, "derive": _d21_guess_zero, "rtol": 1e-6},
    {"name": "2.2 Example 2.3: p(+1) = 2/3 from the rank-two projector",
     "stated": 2 / 3, "derive": _ex23_p_plus},
    {"name": "2.2 Example 2.3: p(-1) = 1/3",
     "stated": 1 / 3, "derive": _ex23_p_minus},
    {"name": "2.2 Example 2.3: the state after +1 is (|0>+|1>)/sqrt2",
     "stated": 1.0, "derive": _ex23_post_state},
    {"name": "2.2 Example 2.3: a repeat gives +1 with certainty",
     "stated": 1.0, "derive": _ex23_repeat},
    {"name": "2.2 Example 2.5: eps=0.05, p_rep=0.77 corrects to q = 0.8",
     "stated": 0.8, "derive": _ex25_corrected_q},
    {"name": "2.2 Example 2.5: the error bar grows by 1/0.9, about 11 per cent",
     "stated": 1.11, "derive": _ex25_error_growth},
    {"name": "2.2 Example 2.5 common error: the bias is 0.03",
     "stated": 0.03, "derive": _ex25_bias},
    {"name": "2.3 Derivation 2.3: <X> = 4/5 on (2|0>+|1>)/sqrt5",
     "stated": 0.8, "derive": _d23_mean_x},
    {"name": "2.3 Derivation 2.3: p(+) = 9/10",
     "stated": 0.9, "derive": _d23_p_plus},
    {"name": "2.3 Derivation 2.3: p(-) = 1/10",
     "stated": 0.1, "derive": _d23_p_minus},
    {"name": "2.3 Example 2.6: Var(X) = 9/25 from the distribution",
     "stated": 9 / 25, "derive": _ex26_var},
    {"name": "2.3 Example 2.6: Delta X = 3/5",
     "stated": 0.6, "derive": _ex26_spread},
    {"name": "2.3 Example 2.6 common error: <X>^2 for <X^2> gives variance 0",
     "stated": 0.0, "derive": _ex26_wrong_var, "atol": 1e-12},
    {"name": "2.4 Example 2.7: <X> = sqrt6/4",
     "stated": math.sqrt(6) / 4, "derive": _ex27_mean_x},
    {"name": "2.4 Example 2.7: <Y> = sqrt6/4",
     "stated": math.sqrt(6) / 4, "derive": _ex27_mean_y},
    {"name": "2.4 Example 2.7: <Z> = 1/2",
     "stated": 0.5, "derive": _ex27_mean_z},
    {"name": "2.4 Example 2.7: Delta X = sqrt10/4",
     "stated": math.sqrt(10) / 4, "derive": _ex27_dx},
    {"name": "2.4 Example 2.7: Delta Z = sqrt3/2",
     "stated": math.sqrt(3) / 2, "derive": _ex27_dz},
    {"name": "2.4 Example 2.7: Delta X Delta Z = sqrt30/8 = 0.685",
     "stated": 0.685, "derive": _ex27_product},
    {"name": "2.4 Example 2.7: the bound is sqrt6/4 = 0.612",
     "stated": 0.612, "derive": _ex27_bound},
    {"name": "2.4 Example 2.7 check: squared gap is <X>^2<Z>^2 = 3/32",
     "stated": 3 / 32, "derive": _ex27_gap},
    {"name": "2.4 Example 2.7 common error: dropping the 1/2 gives 1.22",
     "stated": 1.22, "derive": _ex27_wrong_bound},
    {"name": "2.5 Derivation 2.5: the eigenvalues of Y add to 0",
     "stated": 0.0, "derive": _d25_y_eigs_sum, "atol": 1e-12},
    {"name": "2.5 Derivation 2.5: the larger eigenvalue of Y is +1",
     "stated": 1.0, "derive": _d25_y_eig_max},
    {"name": "2.5 Derivation 2.5: Y(1,i) = (1,i)",
     "stated": 0.0, "derive": _d25_y_on_plus_i, "atol": 1e-12},
    {"name": "2.5 Example 2.8: XYZ = iI",
     "stated": 0.0, "derive": _ex28_xyz, "atol": 1e-12},
    {"name": "2.5 Example 2.8: XZ = -iY",
     "stated": 0.0, "derive": _ex28_xz, "atol": 1e-12},
    {"name": "2.5 Example 2.8: H^2 = I",
     "stated": 0.0, "derive": _ex28_h_squared, "atol": 1e-12},
    {"name": "2.5 Derivation 2.5 direction: (n.sigma)^2 = I and P+ is a projector",
     "stated": 0.0, "derive": _d25_ndotsigma_squared, "atol": 1e-12},
    {"name": "2.5 Example 2.9: p(+) = (2+sqrt3)/4 on the tilted instrument",
     "stated": (2 + math.sqrt(3)) / 4, "derive": _ex29_p_plus},
    {"name": "2.5 Example 2.9: the +1 eigenvector is (sqrt3/2, 1/2)",
     "stated": 1.0, "derive": _ex29_eigvec},
    {"name": "2.5 Example 2.9 common error: cos^2 30 deg = 3/4",
     "stated": 0.75, "derive": _ex29_wrong},
    {"name": "2.6 Derivation 2.6: [x,p] psi = i hbar psi",
     "stated": 1.0, "derive": _d26_commutator_over_psi},
    {"name": "2.6 Derivation 2.6: [x,p] x = i hbar x",
     "stated": 1.0, "derive": _d26_commutator_on_x},
    {"name": "2.6 Derivation 2.6 well: A = sqrt(2/a) at a = 3",
     "stated": math.sqrt(2 / 3), "derive": _d26_well_norm},
    {"name": "2.6 Derivation 2.6 well: sin(k_n a) = 0 at k_n = n pi/a",
     "stated": 0.0, "derive": _d26_well_zero, "atol": 1e-12},
    {"name": "2.6 Derivation 2.6: d/dt e^{-iHt} = -iH e^{-iHt}",
     "stated": 0.0, "derive": _d26_schrodinger, "atol": 1e-6},
    {"name": "2.6 Derivation 2.6: e^{-iHt} is unitary",
     "stated": 0.0, "derive": _d26_unitary, "atol": 1e-12},
    {"name": "2.6 Example 2.10: P(+) = 1/2 at t = pi/4",
     "stated": 0.5, "derive": _ex210_quarter},
    {"name": "2.6 Example 2.10: P(+) = 0 at t = pi/2",
     "stated": 0.0, "derive": _ex210_half, "atol": 1e-12},
    {"name": "2.6 Example 2.10 check: P(0) = 1/2 at every time",
     "stated": 0.0, "derive": _ex210_z_constant, "atol": 1e-12},
    {"name": "2.6 Example 2.11: the pulse is -iH",
     "stated": 0.0, "derive": _ex211_gate, "atol": 1e-12},
    {"name": "2.6 Example 2.11: P(1) = 1/2",
     "stated": 0.5, "derive": _ex211_p1},
    {"name": "2.6 Example 2.11: no pulse length gives P(1) above 1/2",
     "stated": 0.5, "derive": _ex211_ceiling, "rtol": 1e-6},
    {"name": "2.6 driven qubit: P(1) ceiling is (Ox^2+Oy^2)/Omega^2",
     "stated": 0.0, "derive": _drive_ceiling_gap, "atol": 1e-6},
    {"name": "2.7 Derivation 2.7: SE at p=1/2, N=1000 is 0.0158",
     "stated": 0.0158, "derive": _d27_se_1000},
    {"name": "2.7 Example 2.12: p=0.2, SE=0.01 needs 1600 shots",
     "stated": 1600.0, "derive": _ex212_n},
    {"name": "2.7 Example 2.12: the worst case p=1/2 needs 2500 shots",
     "stated": 2500.0, "derive": _ex212_worst},
    {"name": "2.7 Example 2.12: SE=0.005 needs 6400 shots",
     "stated": 6400.0, "derive": _ex212_half},
    {"name": "2.7 Example 2.12 check: 1600 shots give SE 0.01",
     "stated": 0.01, "derive": _ex212_back},
]


if __name__ == "__main__":
    main(CHECKS, "Chapter 2 lecture notes")
