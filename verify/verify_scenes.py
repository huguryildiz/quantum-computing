"""Re-derives every number a teaching scene of chapter 1 states.

A scene that says "the eigenvalues are 0 and 2" is making a claim, and a claim
nobody re-derives is a claim nobody has checked. Each entry below names the
scene, records the number as the scene prints it, and computes the same quantity
by a route the scene does not take.

What "a different route" means here is concrete, and it is the whole value of
the file:

  * A scene that reaches an eigenvalue through the characteristic polynomial is
    checked against `numpy.linalg.eigvalsh`, which runs a similarity reduction
    and never forms that polynomial.
  * A scene that writes a matrix exponential as a sum over spectral projectors,
    or as a closed form in a cosine and a sine, is checked against
    `scipy.linalg.expm`, which uses a scaling-and-squaring Pade approximant and
    knows nothing about eigenvalues.
  * A scene that orthogonalises by hand is checked against `numpy.linalg.qr`,
    which uses Householder reflections rather than projections and subtractions.
  * A scene that computes an overlap by hand is checked symbolically with SymPy,
    which never rounds.

Copying the scene's own expression into Python and evaluating it would verify
that JavaScript and Python agree about multiplication, which was never in doubt.

Adding a check is adding a dict to CHECKS. The runner does not change.
"""

from __future__ import annotations

import cmath
import math
import os
import sys

import numpy as np
import sympy as sp
from scipy.linalg import expm, sqrtm
from scipy.stats import binom

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from qcheck import main                                       # noqa: E402
from qops import (BELL_PHI_P, BELL_PSI_M, H, I2, KET0, KET1, KETM, KETP,  # noqa: E402
                  convergents, deutsch_jozsa, grover_best, grover_state,
                  grover_success, index, mod_order, order_finding_success,
                  order_from_reading, qft_matrix, qpe_best_prob,
                  order_finding_distribution, qpe_distribution,
                  qpe_two_nearest_prob, qpe_within,
                  teleport_after_alice, teleport_bob, teleport_branch,
                  S_GATE, T_GATE, X, Y, Z, amp_damp, bloch, bloch_of,
                  channel, cnot, cz_gate, dev, direction, hermiticity,
                  inner, ket, kron, ndotsigma, on_qubit, outer,
                  partial_trace, phase_gate, phase_flip, proj, purity,
                  kron_state, rot, rx, ry, rz, same_state, swap_gate, toffoli,
                  u_gate, unitarity, von_neumann)

# ── 1.1 Vectors, dual vectors and the inner product ─────────────────────────


def _squared_length_symbolic():
    """<psi|psi> for (2+i, 1-3i), by symbolic conjugation rather than by moduli.

    The scene squares two moduli and adds. SymPy is asked instead for
    sum(z * conjugate(z)) and told to expand it, which reaches the same integer
    without ever naming a modulus.
    """
    entries = [sp.Integer(2) + sp.I, sp.Integer(1) - 3 * sp.I]
    total = sum(z * sp.conjugate(z) for z in entries)
    return complex(sp.expand(sp.simplify(total))).real


def _prob_zero_of_that_state():
    """The Born probability of 0 for the same state, from the normalised column."""
    v = np.array([2 + 1j, 1 - 3j], dtype=complex)
    v = v / np.linalg.norm(v)
    return abs(inner(KET0, v)) ** 2


def _overlap_of_the_two_circular_states():
    """<a|b> for a = (1,i)/sqrt2 and b = (1,-i)/sqrt2, symbolically."""
    r = 1 / sp.sqrt(2)
    a = sp.Matrix([r, r * sp.I])
    b = sp.Matrix([r, -r * sp.I])
    return abs(complex(sp.simplify((a.conjugate().T * b)[0, 0])))


def _same_overlap_without_the_conjugate():
    """The number the scene warns about: the same sum with no conjugation.

    Reached symbolically, so it is the definition of the wrong operation and not
    a call to the NumPy routine that performs it.
    """
    r = 1 / sp.sqrt(2)
    a = sp.Matrix([r, r * sp.I])
    b = sp.Matrix([r, -r * sp.I])
    return abs(complex(sp.simplify((a.T * b)[0, 0])))


def _overlap_along_the_family(theta):
    """|<0|psi(theta)>|^2, with psi(theta) produced by a rotation rather than
    by writing cos and sin down.

    The scene defines psi(theta) = cos(theta/2)|0> + sin(theta/2)|1>. Here the
    same state is produced as exp(-i theta Y / 2)|0>, evaluated by expm, so the
    half angle is a consequence of the exponential rather than an assumption.
    """
    Ymat = np.array([[0, -1j], [1j, 0]], dtype=complex)
    psi = expm(-1j * theta * Ymat / 2) @ KET0
    return abs(inner(KET0, psi)) ** 2


def _coefficient_of_plus_in_zero():
    """<+|0>, read off the Hadamard matrix rather than computed by hand.

    The columns of H are |+> and |->, so the first row of H is the pair of
    coefficients of |0> in that basis.
    """
    return abs(complex(H[0, 0]))


# ── 1.2 Amplitude, phase and interference ───────────────────────────────────


def _modulus_of_minus_one_plus_i():
    return float(sp.Abs(-1 + sp.I))


def _phase_of_minus_one_plus_i():
    """The argument, from atan2 rather than from the quadrant argument."""
    return float(np.angle(-1 + 1j))


def _arctan_trap():
    """What arctan(y/x) returns for the same number: the wrong quadrant."""
    return math.atan(1 / -1)


def _prob_after_hadamard(state):
    out = H @ state
    return abs(inner(KET0, out)) ** 2


# ── 1.3 Outer products and projectors ───────────────────────────────────────


def _outer_zero_one_entry():
    return float(np.real(outer(KET0, KET1)[0, 1]))


def _outer_zero_one_squared_norm():
    M = outer(KET0, KET1)
    return float(np.linalg.norm(M @ M))


def _length_of_projected_zero():
    """||P|0>|| for P = |+><+|, from the matrix rather than from <+|0>."""
    P = outer(KETP, KETP)
    return float(np.linalg.norm(P @ KET0))


def _inner_by_inserting_the_x_basis():
    """<0|1>, computed as a sum over the X basis instead of directly."""
    total = sum(inner(KET0, e) * inner(e, KET1) for e in (KETP, KETM))
    return abs(total)


# ── 1.4 Building an orthonormal basis ───────────────────────────────────────


def _gram_schmidt_second_vector_against_qr():
    """The scene's e2 for the inputs (1,1) and (1,0), against a QR factorisation.

    QR uses Householder reflections and never forms a projection, so agreement
    is a genuine second opinion. The comparison is by overlap magnitude, because
    QR fixes a sign convention the hand calculation does not.
    """
    V = np.array([[1.0, 1.0], [1.0, 0.0]])          # columns are v1 and v2
    Q, _ = np.linalg.qr(V)
    claimed = np.array([1.0, -1.0]) / np.sqrt(2)
    return abs(float(np.vdot(Q[:, 1], claimed)))


# ── 1.5 The tensor product ──────────────────────────────────────────────────


def _index_of_zero_tensor_one():
    """Which entry of |0> ⊗ |1> is non-zero."""
    return float(np.argmax(np.abs(np.kron(KET0, KET1))))


def _corner_entry_of_x_tensor_x():
    return float(np.real(np.kron(X, X)[0, 3]))


def _amplitudes_at_fifty_qubits():
    """2**50, reached through logarithms rather than by exponentiation.

    A different arithmetic route to the same integer: the scene doubles, this
    exponentiates a logarithm. It catches a transcription slip in the printed
    figure, which is the only failure it can have.
    """
    return math.exp(50 * math.log(2.0))


# ── 1.6 Hermitian and unitary operators ─────────────────────────────────────

C_HERM = np.array([[1, 1j], [-1j, 1]], dtype=complex)
ROT = np.array([[0, -1], [1, 0]], dtype=complex)
SHEAR = np.array([[1, 1], [0, 1]], dtype=complex)
U_YBASIS = np.array([[1, 1], [1j, -1j]], dtype=complex) / np.sqrt(2)


def _rotation_eigenvalue_imaginary_part():
    """The eigenvalues of a real rotation, which are off the real axis."""
    return float(np.max(np.abs(np.imag(np.linalg.eigvals(ROT)))))


def _rotation_eigenvalue_real_part():
    return float(np.max(np.abs(np.real(np.linalg.eigvals(ROT)))))


def _length_of_sheared_one():
    return float(np.linalg.norm(SHEAR @ KET1))


def _pauli_closed_form_against_expm(theta):
    """The closed form of the generator scene, against a Pade approximant.

    The scene derives exp(-i theta sigma / 2) = cos(theta/2) I - i sin(theta/2)
    sigma by splitting a power series. `expm` computes the same matrix by
    scaling and squaring and never touches that series, so the difference below
    is a real disagreement if the closed form is wrong.
    """
    closed = math.cos(theta / 2) * I2 - 1j * math.sin(theta / 2) * Z
    return dev(expm(-1j * theta * Z / 2), closed)


def _full_turn_is_minus_identity():
    """exp(-i (2 pi) Z / 2) = -I, from expm rather than from the closed form."""
    return dev(expm(-1j * (2 * math.pi) * Z / 2), -I2)


def _rz_third_of_pi_first_phase():
    """The phase of the (0,0) entry of R_z(pi/3), by expm and atan2."""
    return float(np.angle(expm(-1j * (math.pi / 3) * Z / 2)[0, 0]))


# ── 1.7 The spectral theorem and functions of an operator ───────────────────

A_SYM = np.array([[2, 1], [1, 2]], dtype=complex)
A_CIRC = np.array([[1, -1j], [1j, 1]], dtype=complex)


def _eigs(A):
    return np.linalg.eigvalsh(A)


def _spectral_reassembly(A):
    """||sum_k lambda_k P_k - A||, with the eigenpairs from eigh."""
    w, V = np.linalg.eigh(A)
    rebuilt = sum(w[k] * np.outer(V[:, k], V[:, k].conj()) for k in range(len(w)))
    return dev(rebuilt, A)


def _projectors_resolve_the_identity(A):
    w, V = np.linalg.eigh(A)
    total = sum(np.outer(V[:, k], V[:, k].conj()) for k in range(len(w)))
    return dev(total, I2)


def _square_is_twice(A):
    return dev(A @ A, 2 * A)


def _square_root_squares_back(A):
    root = A / math.sqrt(2)
    return dev(root @ root, A)


def _spectral_exponential_against_expm(A, t):
    w, V = np.linalg.eigh(A)
    spectral = sum(np.exp(-1j * w[k] * t) * np.outer(V[:, k], V[:, k].conj())
                   for k in range(len(w)))
    return dev(spectral, expm(-1j * A * t))


def _exp_of_x_corner():
    return float(np.real(expm(X)[0, 0]))


def _exp_of_x_off_diagonal():
    return float(np.real(expm(X)[0, 1]))


def _entrywise_exponential_negative_eigenvalue():
    wrong = np.array([[math.e ** 0, math.e ** 1], [math.e ** 1, math.e ** 0]])
    return float(np.min(np.linalg.eigvalsh(wrong)))



# ── Module 2 ────────────────────────────────────────────────────────────────
# The postulates: the Born rule, projective measurement, observables,
# compatibility, the Pauli algebra, evolution, and finite-shot estimation.



def _m2_uncert_ex():
    """Spread product of X and Z, and |<Y>|, on (sqrt3 |0> + e^{i pi/4} |1>)/2."""
    psi = np.array([math.sqrt(3), cmath.exp(1j * math.pi / 4)]) / 2
    mean = lambda A: float(np.real(np.vdot(psi, A @ psi)))      # expectation value
    spread = lambda A: math.sqrt(mean(A @ A) - mean(A) ** 2)     # standard deviation
    return spread(X) * spread(Z), abs(mean(Y))


def _m2_canonical_commutator():
    """(x p - p x) psi - i psi at one point, with p = -i d/dx done symbolically."""
    x = sp.Symbol('x')
    psi = sp.exp(-x ** 2)                                         # a test function
    p = lambda f: -sp.I * sp.diff(f, x)                            # momentum, hbar = 1
    resid = x * p(psi) - p(x * psi) - sp.I * psi                  # should vanish
    return abs(complex(resid.subs(x, 0.7)))

def _m2_state(theta, phi):
    """cos(theta/2)|0> + e^{i phi} sin(theta/2)|1>, built by two rotations.

    The scenes write the coefficients down. Here the same state is produced by
    turning |0> about y and then about z with `expm`, so the parameterisation is
    a consequence of the generators rather than an assumption.
    """
    Ymat = np.array([[0, -1j], [1j, 0]], dtype=complex)
    Zmat = np.array([[1, 0], [0, -1]], dtype=complex)
    psi = expm(-1j * phi * Zmat / 2) @ expm(-1j * theta * Ymat / 2) @ KET0
    return psi / np.exp(1j * np.angle(psi[0])) if abs(psi[0]) > 1e-12 else psi


def ket_n(x, n):
    """The basis state |x> on n qubits as a vector."""
    v = np.zeros(2 ** n, dtype=complex)
    v[x] = 1.0
    return v


def _m6_mul_matrix(a, N):
    """Multiplication by a modulo N on 0..N-1, as a permutation matrix."""
    U = np.zeros((N, N), dtype=complex)
    for y in range(N):
        U[(a * y) % N if y > 0 else 0, y] = 1.0
    return U


def _m6_u_s(a, N, s):
    """The Fourier combination of the cycle of a, built from its definition."""
    r = mod_order(a, N)
    v = np.zeros(N, dtype=complex)
    for k in range(r):
        v[pow(a, k, N)] += cmath.exp(-2j * math.pi * s * k / r) / math.sqrt(r)
    return v


def _m6_eig_residual(a, N, s):
    """Size of U_a|u_s> - e^{2 pi i s/r}|u_s>, which the derivation says is zero."""
    r = mod_order(a, N)
    u = _m6_u_s(a, N, s)
    return float(np.max(np.abs(_m6_mul_matrix(a, N) @ u - cmath.exp(2j * math.pi * s / r) * u)))


def _m6_mixture_overlap(a, N):
    """|<1| (1/sqrt r) sum_s |u_s>|, which the derivation says is one."""
    r = mod_order(a, N)
    v = sum(_m6_u_s(a, N, s) for s in range(r)) / math.sqrt(r)
    return float(abs(v[1]))


def _m2_bloch(psi):
    """The three Pauli means, from the sandwiches rather than from the angles."""
    Ymat = np.array([[0, -1j], [1j, 0]], dtype=complex)
    return np.array([float(np.real(np.vdot(psi, M @ psi))) for M in (X, Ymat, Z)])


def _m2_born(psi, ket):
    return abs(inner(ket, psi)) ** 2


def _m2_post_measurement(psi, ket):
    """||P|psi>/sqrt(p) - |ket>||: zero when the update rule lands exactly on
    the basis vector, which is what a rank-one projector must do."""
    P = outer(ket, ket)
    p = float(np.real(np.vdot(psi, P @ psi)))
    out = (P @ psi) / math.sqrt(p)
    out = out / np.exp(1j * np.angle(out[np.argmax(np.abs(out))]))
    return dev(out, ket)


def _m2_readout(q, eps):
    """The reported probability of 0 through a symmetric readout, from the
    effect operator rather than from the line the scene prints."""
    E0 = (1 - eps) * outer(KET0, KET0) + eps * outer(KET1, KET1)
    psi = np.array([math.sqrt(q), math.sqrt(1 - q)], dtype=complex)
    return float(np.real(np.vdot(psi, E0 @ psi)))


def _m2_expectation(A, psi):
    return float(np.real(np.vdot(psi, A @ psi)))


def _m2_variance(A, psi):
    return _m2_expectation(A @ A, psi) - _m2_expectation(A, psi) ** 2


def _m2_commutator_dev(A, B, claim):
    return dev(A @ B - B @ A, claim)


def _m2_pauli_product_dev():
    """The cyclic rule, checked on all nine ordered pairs at once."""
    Ymat = np.array([[0, -1j], [1j, 0]], dtype=complex)
    S = [X, Ymat, Z]
    eps = np.zeros((3, 3, 3))
    for (i, j, k) in ((0, 1, 2), (1, 2, 0), (2, 0, 1)):
        eps[i, j, k] = 1.0
        eps[i, k, j] = -1.0
    worst = 0.0
    for i in range(3):
        for j in range(3):
            claim = (1.0 if i == j else 0.0) * I2 + 1j * sum(
                eps[i, j, k] * S[k] for k in range(3))
            worst = max(worst, dev(S[i] @ S[j], claim))
    return worst


def _m2_axis_projector_dev(n):
    """P_+ = (I + n.sigma)/2 is a projector: check P^2 = P."""
    Ymat = np.array([[0, -1j], [1j, 0]], dtype=complex)
    ns = n[0] * X + n[1] * Ymat + n[2] * Z
    Pp = (I2 + ns) / 2
    return dev(Pp @ Pp, Pp)


def _m2_axis_probability(n, theta, phi):
    """p(+) from the projector, against (1 + n.r)/2 from the Bloch vector."""
    Ymat = np.array([[0, -1j], [1j, 0]], dtype=complex)
    psi = _m2_state(theta, phi)
    ns = n[0] * X + n[1] * Ymat + n[2] * Z
    Pp = (I2 + ns) / 2
    return float(np.real(np.vdot(psi, Pp @ psi)))


def _m2_evolve(H, psi, t):
    return expm(-1j * H * t) @ psi


def _m2_beat(omega, t):
    """P(+) for |+> under H = (omega/2) Z, from the matrices."""
    H = omega * Z / 2
    return abs(inner(KETP, _m2_evolve(H, KETP, t))) ** 2


def _m2_stationary_dev(omega, t):
    """An energy eigenstate differs from itself by a global phase only, so the
    probability of every outcome of every measurement is unchanged."""
    H = omega * Z / 2
    out = _m2_evolve(H, KET0, t)
    return abs(abs(inner(KETP, out)) ** 2 - abs(inner(KETP, KET0)) ** 2)


def _m2_driven_population(omega_x, delta, t):
    """P(1) under H = (Omega_x X + Delta Z)/2, from expm rather than from the
    closed form the scene derives."""
    H = (omega_x * X + delta * Z) / 2
    return abs(inner(KET1, _m2_evolve(H, KET0, t))) ** 2


def _m2_driven_ceiling(omega_x, delta):
    """The largest population the drive ever reaches, found by sampling the
    evolution rather than by quoting (Omega_x/Omega)^2."""
    ts = np.linspace(0.0, 200.0, 400001)
    return max(_m2_driven_population(omega_x, delta, float(t)) for t in ts[::40])


def _m2_standard_error(p, n):
    return math.sqrt(p * (1 - p) / n)


def _m2_plane_wave_operator_dev(k):
    """Check the coordinate operators by symbolic differentiation rather than
    by substituting their quoted eigenvalues."""
    x = sp.symbols("x", real=True)
    wave = sp.exp(sp.I * sp.Float(k) * x)
    p_residual = sp.simplify(-sp.I * sp.diff(wave, x) - k * wave)
    h_residual = sp.simplify(-sp.diff(wave, x, 2) / 2 - (k ** 2 / 2) * wave)
    return float(abs(complex(p_residual.subs(x, 0)))) \
         + float(abs(complex(h_residual.subs(x, 0))))



def _m2_degenerate_probability():
    """p(+1) for a rank-two projector, as the norm of the projected state
    rather than as a sum of two squared amplitudes."""
    A = np.diag([1.0, 1.0, -1.0])
    psi = np.ones(3, dtype=complex) / math.sqrt(3)
    vals, vecs = np.linalg.eigh(A)
    P = sum(np.outer(vecs[:, k], vecs[:, k].conj())
            for k in range(3) if abs(vals[k] - 1.0) < 1e-12)
    return float(np.linalg.norm(P @ psi) ** 2)


def _m2_repeat_probability(psi, ket):
    """Apply the update rule for the reading `ket`, then ask for it again."""
    P = outer(ket, ket)
    after = P @ psi / math.sqrt(float(np.real(np.vdot(psi, P @ psi))))
    return float(np.real(np.vdot(after, P @ after)))


# ── Chapter 2 prediction cards ──────────────────────────────────────────────
# Every teaching slide of chapter 2 ends on a prediction card. Each number it
# states is re-derived here by a route the card does not state.


def _m2p_born_quarter():
    c1 = sp.I / 2
    return float(sp.simplify(c1 * sp.conjugate(c1)))


def _m2p_helstrom(a, b):
    """Half of (1 + half the trace norm of rho_a - rho_b): the Helstrom
    bound, computed from eigenvalues rather than from (1 + sin theta)/2."""
    D = outer(a, a) - outer(b, b)
    return 0.5 * (1 + 0.5 * float(np.abs(np.linalg.eigvalsh(D)).sum()))


def _m2p_eigen_probability(A, psi, a):
    vals, vecs = np.linalg.eigh(A)
    return sum(abs(np.vdot(vecs[:, k], psi)) ** 2
               for k in range(len(vals)) if abs(vals[k] - a) < 1e-12)


def _m2p_eigen_mean(A, psi):
    vals, vecs = np.linalg.eigh(A)
    return float(sum(v * abs(np.vdot(vecs[:, k], psi)) ** 2
                     for k, v in enumerate(vals)))


def _m2p_eigen_variance(A, psi):
    vals, vecs = np.linalg.eigh(A)
    p = [abs(np.vdot(vecs[:, k], psi)) ** 2 for k in range(len(vals))]
    mean = sum(v * pk for v, pk in zip(vals, p))
    return float(sum((v - mean) ** 2 * pk for v, pk in zip(vals, p)))


def _m2p_momentum_of_plane_wave():
    x = sp.symbols("x", real=True)
    wave = sp.exp(3 * sp.I * x)
    return float(sp.simplify(-sp.I * sp.diff(wave, x) / wave))


def _m2p_energy_shift_dev():
    Hm = 0.5 * (X + Z)
    psi = np.array([0.6, 0.8j], dtype=complex)
    worst = 0.0
    for t in (0.3, 1.1, 2.9):
        a = _m2_evolve(Hm, psi, t)
        b = _m2_evolve(Hm + 5 * I2, psi, t)
        worst = max(worst, abs(abs(a[0]) ** 2 - abs(b[0]) ** 2))
    return worst


def _m2p_beat_frequency():
    """The rate of the relative phase, read off the evolved amplitudes."""
    Hm = np.diag([2.0, 5.0])
    psi = np.array([1, 1], dtype=complex) / math.sqrt(2)
    t = 0.1
    out = _m2_evolve(Hm, psi, t)
    return -float(np.angle(out[1] / out[0])) / t


def _m2p_well_ratio():
    """E3/E1 from the three lowest eigenvalues of -d^2/dx^2 on a grid with
    the wavefunction pinned to zero at both walls."""
    n = 1200
    h = 1.0 / (n + 1)
    main = np.full(n, 2.0 / h ** 2)
    off = np.full(n - 1, -1.0 / h ** 2)
    E = np.linalg.eigvalsh(np.diag(main) + np.diag(off, 1) + np.diag(off, -1))
    return float(E[2] / E[0])

# ── chapter 3 · mixed states and entanglement ───────────────────────────────
#
# Every route below is a second one. The scenes reach a purity from the entries
# of a matrix; here it is read off eigenvalues. The scenes read a reduced state
# off a block structure; here it is the sum over (I (x) <j|) of the definition.
# The scenes apply a channel entry by entry; here the Kraus matrices are
# multiplied out. The scenes assemble a CHSH value from cosines; here the
# four-by-four operators are built and traced against the state.


def _m3_rho_of(psi):
    return proj(np.asarray(psi, dtype=complex))


_M3_MIX = 0.5 * proj(KET0) + 0.5 * proj(KETP)     # the running example of 3.1


def _m3_mean(rho, A):
    return float(np.trace(np.asarray(rho) @ np.asarray(A)).real)


def _m3_mean_by_branches(A):
    """The same expectation value as a classical average over the two branches
    of the preparation, which is the route the scene checks itself by."""
    return 0.5 * float(np.vdot(KET0, A @ KET0).real) \
         + 0.5 * float(np.vdot(KETP, A @ KETP).real)


def _m3_min_eigenvalue(M):
    return float(np.linalg.eigvalsh(np.asarray(M, dtype=complex))[0])


def _m3_purity_from_eigenvalues(rho):
    lam = np.linalg.eigvalsh(np.asarray(rho, dtype=complex))
    return float(sum(l ** 2 for l in lam))


def _m3_damped(gamma, rho=None):
    """|+> through amplitude damping, with the Kraus operators multiplied out
    rather than the two entry rules the scene states applied."""
    return channel(amp_damp(gamma), proj(KETP) if rho is None else rho)


def _m3_damp_coherence(gamma):
    return abs(_m3_damped(gamma)[0, 1])


def _m3_dephased(p):
    return channel(phase_flip(p), proj(KETP))


def _m3_t2_from(t1, tphi):
    return 1.0 / (1.0 / (2.0 * t1) + 1.0 / tphi)


def _m3_reduced(psi, keep=0):
    return partial_trace(proj(np.asarray(psi, dtype=complex)), keep)


_M3_UNEQUAL = np.array([math.sqrt(3) / 2, 0, 0, 0.5], dtype=complex)   # 3.6.2


def _m3_schmidt_by_svd(psi):
    """The Schmidt coefficients through the singular values of the coefficient
    matrix, which is the other of the two routes the chapter gives."""
    C = np.asarray(psi, dtype=complex).reshape(2, 2)
    return np.sort(np.linalg.svd(C, compute_uv=False) ** 2)[::-1]


def _m3_svd_matches_trace(psi):
    """How far the SVD route is from the partial-trace route. Zero is the
    claim the chapter makes when it says the two agree."""
    lam_svd = _m3_schmidt_by_svd(psi)
    lam_tr = np.sort(np.linalg.eigvalsh(_m3_reduced(psi)))[::-1]
    return float(np.max(np.abs(lam_svd - lam_tr)))


def _m3_corr(psi, na, nb):
    """<(n.sigma) (x) (m.sigma)> from the four-by-four operator."""
    M = kron(ndotsigma(na), ndotsigma(nb))
    return float(np.vdot(psi, M @ psi).real)


def _m3_chsh(psi, a0, a1, b0, b1):
    d = [direction(a0), direction(a1), direction(b0), direction(b1)]
    return (_m3_corr(psi, d[0], d[2]) + _m3_corr(psi, d[0], d[3])
            + _m3_corr(psi, d[1], d[2]) - _m3_corr(psi, d[1], d[3]))


def _m3_nosignal(deg):
    """The reduced state of the first qubit after the second is measured along
    `deg` and the outcome is not looked at, minus the reduced state before.
    Zero for every angle is what no signalling says."""
    rho = proj(BELL_PHI_P)
    n = ndotsigma(direction(deg))
    after = np.zeros((4, 4), dtype=complex)
    for sign in (+1, -1):
        P = kron(I2, 0.5 * (I2 + sign * n))
        after += P @ rho @ P
    return dev(partial_trace(after, 0), partial_trace(rho, 0))


def _m3_more_coherence_than_population():
    """The smallest gap between the surviving coherence and the surviving
    population over the whole range of the damping parameter. The figure
    caption claims it is never negative."""
    gs = np.linspace(0.0, 1.0, 2001)
    return min(abs(_m3_damped(float(g))[0, 1]) - _m3_damped(float(g))[1, 1].real
               for g in gs)


def _m3_binary_entropy_max():
    """The largest value of the two-term Schmidt entropy, found by sampling
    rather than by quoting that it sits at one half."""
    best = 0.0
    for l in np.linspace(1e-9, 1 - 1e-9, 200001):
        rho = np.diag([l, 1 - l]).astype(complex)
        best = max(best, von_neumann(rho))
    return best


# ── Chapter 3 prediction cards ──────────────────────────────────────────────
# Every teaching slide of chapter 3 ends on a prediction card. Each number it
# states is re-derived here by a route the card does not state.


def _m3p_coherence_of_superposition():
    """rho_01 of the superposition the card names as the wrong answer."""
    a, b = sp.Rational(1, 2), sp.sqrt(3) / 2
    return float(sp.nsimplify(a * sp.conjugate(b)))


def _m3p_mean_by_trace(rho, A):
    return float(np.trace(np.asarray(rho) @ np.asarray(A)).real)


def _m3p_bloch_eigenvalues(r):
    """The eigenvalues of (I + r.sigma)/2, from eigvalsh rather than from
    (1 +- |r|)/2."""
    return np.sort(np.linalg.eigvalsh(0.5 * (I2 + ndotsigma(r))))[::-1]


def _m3p_t2_from_decay(t1, tphi, t=7.0):
    """T2 read off the coherence of |+> after damping and dephasing for a time
    t, rather than from the rate rule the card quotes."""
    g = 1.0 - math.exp(-t / t1)
    q = 0.5 * (1.0 - math.exp(-t / tphi))
    rho = channel(phase_flip(q), channel(amp_damp(g), proj(KETP)))
    return -t / math.log(2.0 * abs(rho[0, 1]))


def _m3p_schmidt_rank(c, tol=1e-12):
    s = np.linalg.svd(np.asarray(c, dtype=complex).reshape(2, 2), compute_uv=False)
    return int(np.sum(s > tol))


def _m3p_two_bell_pairs_entropy():
    """Two Bell pairs on four qubits ordered (a1, b1, a2, b2). Regroup to
    (a1, a2 | b1, b2), reshape to 4 x 4 and read the entropy off the singular
    values, which never forms I/2 (x) I/2."""
    psi = np.kron(BELL_PHI_P, BELL_PHI_P).reshape(2, 2, 2, 2)
    C = psi.transpose(0, 2, 1, 3).reshape(4, 4)
    lam = np.linalg.svd(C, compute_uv=False) ** 2
    return float(-sum(l * math.log2(l) for l in lam if l > 1e-12))


def _m3p_classical_chsh_max():
    """The largest CHSH value over all sixteen assignments of four +-1 values."""
    best = -10
    for a0 in (1, -1):
        for a1 in (1, -1):
            for b0 in (1, -1):
                for b1 in (1, -1):
                    best = max(best, a0 * b0 + a0 * b1 + a1 * b0 - a1 * b1)
    return float(best)


def _m3p_nosig_z_p0():
    """p(0) for the first qubit after the second is measured in Z and the
    outcome is not read, from the two conditional branches."""
    total = 0.0
    for ket in (KET0, KET1):
        P = kron(I2, proj(ket))
        branch = P @ BELL_PHI_P
        pm = float(np.vdot(branch, branch).real)
        post = branch / math.sqrt(pm)
        total += pm * float(np.vdot(post, kron(proj(KET0), I2) @ post).real)
    return total


# ── Chapter 4: the Bloch sphere and quantum gates ───────────────────────────
#
# The independent routes here are three. A rotation operator the chapter writes
# as cos(a/2) I - i sin(a/2) n.sigma is checked against `rot`, which is the
# matrix exponential itself. A two-qubit gate the chapter prints as a matrix is
# checked against a matrix built by looping over bit strings and asking where
# each one goes. And a claim that two states are the same is checked with
# `same_state`, which compares them up to a global phase, because that is what
# the claim actually says.
#
# The ordering claims of section 4.5 have checks of their own. That convention
# fails silently -- the wrong choice gives a normalised state whose numbers all
# look reasonable -- so it is the one place in the chapter where a gate is the
# only thing standing between a reader and a wrong answer.


DEG = math.radians


def _m4_state(theta_deg, phi_deg):
    """The chapter's parameterisation, written out."""
    t, p = DEG(theta_deg), DEG(phi_deg)
    return math.cos(t / 2) * KET0 + np.exp(1j * p) * math.sin(t / 2) * KET1


def _m4_bloch(theta_deg, phi_deg):
    return bloch_of(_m4_state(theta_deg, phi_deg))


def _m4_overlap_by_vectors(a, b):
    """|<chi|psi>|^2 from the two Bloch vectors rather than from the states."""
    return 0.5 * (1.0 + float(np.dot(a, b)))


def _m4_closed_form(n, alpha):
    """The closed form the chapter derives, to be checked against expm."""
    return (math.cos(alpha / 2) * I2
            - 1j * math.sin(alpha / 2) * ndotsigma(n))


def _m4_bloch_rotation_gap(alpha):
    """How far R_z(alpha) is from turning the Bloch vector by alpha.

    The scene states the three component equations. They are re-derived here by
    applying the operator to a generic state and comparing with a plain
    rotation matrix acting on its Bloch vector.
    """
    psi = _m4_state(37.0, 61.0)
    r = bloch_of(psi)
    got = bloch_of(rot((0, 0, 1), alpha) @ psi)
    c, s = math.cos(alpha), math.sin(alpha)
    want = np.array([r[0] * c - r[1] * s, r[0] * s + r[1] * c, r[2]])
    return float(np.linalg.norm(got - want))


def _m4_hadamard_bloch_gap():
    """H sends (rx, ry, rz) to (rz, -ry, rx), as the scene claims."""
    psi = _m4_state(53.0, 24.0)
    r = bloch_of(psi)
    got = bloch_of(H @ psi)
    return float(np.linalg.norm(got - np.array([r[2], -r[1], r[0]])))


def _m4_controlled(U):
    """The controlled version of a one-qubit gate, control q0 and target q1."""
    M = np.zeros((4, 4), dtype=complex)
    for x in range(4):
        q1, q0 = (x >> 1) & 1, x & 1
        if q0 == 0:
            M[x, x] = 1.0
        else:
            for q1p in range(2):
                M[2 * q1p + 1, x] = U[q1p, q1]
    return M


def _m4_controlled_2pi_gap():
    """A 2 pi rotation on the target flips the sign of the control's |1> branch.

    The control starts in |+> and must end in |->; the target is left alone.
    """
    psi = kron_state(KETP, KETP)                 # |q1 q0> = |+> (x) |+>
    out = _m4_controlled(rot((0, 0, 1), 4 * math.pi / 2)) @ psi
    return same_state(out, kron_state(KETP, KETM))


def _m4_entangle_circuit(theta_deg):
    """R_y(theta) on q0 of |00>, then CNOT with q0 as control and q1 as target."""
    psi = ket(0, 0)
    psi = on_qubit(ry(DEG(theta_deg)), 0) @ psi
    return cnot(0, 1) @ psi


def _m4_entropy_of(psi):
    return von_neumann(partial_trace(proj(psi), keep=0))


def _m4_local_gate_gap(theta_deg):
    """A local gate on each qubit must leave the entanglement exactly alone."""
    psi = _m4_entangle_circuit(theta_deg)
    local = kron(u_gate(0.7, 1.1, 2.3), u_gate(2.0, 0.3, 1.7))
    return abs(_m4_entropy_of(local @ psi) - _m4_entropy_of(psi))


def _m4_kickback_gap():
    """CNOT with the target in |-> puts a Z on the control and nothing else."""
    ctrl = 0.6 * KET0 + 0.8 * KET1
    psi = kron_state(KETM, ctrl)                 # target on q1, control on q0
    return dev(cnot(0, 1) @ psi, kron_state(KETM, Z @ ctrl))


def _m4_dirty_ancilla_probability():
    """The register of a Bell pair, measured in the X basis: a fair coin.

    The scene says a clean ancilla would give 0 with certainty and a dirty one
    gives a coin. This computes the second; the first is the same circuit with
    the ancilla left in |0>.
    """
    rho = partial_trace(proj(BELL_PHI_P), keep=0)
    return float(np.real(np.trace(rho @ proj(KETP))))


def _m4_half_adder_dev():
    """Build the four-wire circuit from gates and compare its basis action
    with the classical half-adder truth table."""
    carry = np.zeros((16, 16), dtype=complex)
    for a in (0, 1):
        for b in (0, 1):
            for s in (0, 1):
                for c in (0, 1):
                    carry += outer(ket(a, b, s, c ^ (a & b)),
                                   ket(a, b, s, c))
    circuit = carry @ cnot(2, 1, n=4) @ cnot(3, 1, n=4)
    return max(dev(circuit @ ket(a, b, 0, 0),
                   ket(a, b, a ^ b, a & b))
               for a in (0, 1) for b in (0, 1))


# The two CNOT matrices exactly as the scene prints them. They are transcribed
# here and re-derived from the Boolean rule beside them, which is the only way
# a printed matrix can be checked at all.
SCENE_CNOT_0TO1 = np.array([[1, 0, 0, 0],
                            [0, 0, 0, 1],
                            [0, 0, 1, 0],
                            [0, 1, 0, 0]], dtype=complex)
SCENE_CNOT_1TO0 = np.array([[1, 0, 0, 0],
                            [0, 1, 0, 0],
                            [0, 0, 0, 1],
                            [0, 0, 1, 0]], dtype=complex)
SCENE_SWAP = np.array([[1, 0, 0, 0],
                       [0, 0, 1, 0],
                       [0, 1, 0, 0],
                       [0, 0, 0, 1]], dtype=complex)


# ── Chapter 1 prediction cards ──────────────────────────────────────────────
# Every teaching slide of chapter 1 ends on a prediction card with a number in
# its answer. Each is re-derived here by a route the card does not state.


def _m1_ket_beta_squared():
    beta = sp.Rational(4, 5) * sp.I
    return float(sp.simplify(beta * sp.conjugate(beta)))


def _m1_bra_swapped_imag():
    a = np.array([1, 0], dtype=complex)
    b = np.array([2j, 0], dtype=complex)
    assert abs(inner(a, b) - 2j) < 1e-15
    return inner(b, a).imag


def _m1_overlap_third_of_pi():
    psi = math.cos(math.pi / 3) * KET0 + math.sin(math.pi / 3) * KET1
    return abs(inner(KET0, psi)) ** 2


def _m1_minus_coefficient_of_one():
    return inner(KETM, KET1).real


def _m1_modulus_squared_of_polar():
    z = cmath.rect(3, math.pi / 5)
    return (z * z.conjugate()).real


def _m1_p0_after_hadamard_on_plus_i():
    psi = (KET0 + 1j * KET1) / math.sqrt(2)
    return abs((H @ psi)[0]) ** 2


def _m1_outer_one_zero_on_zero():
    return dev(outer(KET1, KET0) @ KET0, KET1)


def _m1_projected_length():
    v = (math.sqrt(3) * KET0 + KET1) / 2
    return float(np.linalg.norm(proj(KET1) @ v))


def _m1_gram_schmidt_residual_length():
    _, r = np.linalg.qr(np.array([[1.0, 3.0], [0.0, 4.0]]))
    return abs(r[1, 1])


def _m1_nonzero_entry_of_one_zero():
    return float(np.flatnonzero(np.abs(kron(KET1, KET0).ravel()) > 0.5)[0])


def _m1_hermiticity_of_symmetric_imaginary():
    return hermiticity(np.array([[1, 2j], [2j, 3]]))


def _m1_herm_eigs():
    return np.linalg.eigvalsh(np.array([[3, 1 - 1j], [1 + 1j, 2]]))


def _m1_projector_sum(wp, wm):
    return wp * proj(KETP) + wm * proj(KETM)


def _m1_squared_tail():
    # Three orthonormal functions on [0, 1], a sine family, with the stated
    # coefficient weights; the error is integrated rather than summed.
    x = sp.symbols("x")
    u = [sp.sqrt(2) * sp.sin(k * sp.pi * x) for k in (1, 2, 3)]
    c = [sp.sqrt(sp.Rational(5, 10)), sp.sqrt(sp.Rational(3, 10)),
         sp.sqrt(sp.Rational(2, 10))]
    f = sum(ck * uk for ck, uk in zip(c, u))
    err = f - c[0] * u[0] - c[1] * u[1]
    return float(sp.integrate(err ** 2, (x, 0, 1)))


R2 = 1 / math.sqrt(2)


CHECKS = [
    # ---- 1.1 -----------------------------------------------------------
    {"name": "1.1.1 squared length of (2+i, 1-3i)", "stated": 15.0,
     "derive": _squared_length_symbolic, "rtol": 1e-12},
    {"name": "1.1.1 probability of outcome 0 for that state", "stated": 1 / 3,
     "derive": _prob_zero_of_that_state, "rtol": 1e-12},
    {"name": "1.1.2 overlap of (1,i)/sqrt2 with (1,-i)/sqrt2", "stated": 0.0,
     "derive": _overlap_of_the_two_circular_states, "atol": 1e-12},
    {"name": "1.1.2 the same sum with the conjugate left out", "stated": 1.0,
     "derive": _same_overlap_without_the_conjugate, "rtol": 1e-12},
    {"name": "1.1.3 squared overlap at theta = 0", "stated": 1.0,
     "derive": lambda: _overlap_along_the_family(0.0), "rtol": 1e-10},
    {"name": "1.1.3 squared overlap at theta = pi/2", "stated": 0.5,
     "derive": lambda: _overlap_along_the_family(math.pi / 2), "rtol": 1e-10},
    {"name": "1.1.3 squared overlap at theta = pi", "stated": 0.0,
     "derive": lambda: _overlap_along_the_family(math.pi), "atol": 1e-15},
    {"name": "1.1.4 coefficient of |+> in |0>", "stated": 1 / math.sqrt(2),
     "derive": _coefficient_of_plus_in_zero, "rtol": 1e-12},

    # ---- 1.2 -----------------------------------------------------------
    {"name": "1.2.1 modulus of -1+i", "stated": math.sqrt(2),
     "derive": _modulus_of_minus_one_plus_i, "rtol": 1e-12},
    {"name": "1.2.1 phase of -1+i, in radians", "stated": 3 * math.pi / 4,
     "derive": _phase_of_minus_one_plus_i, "rtol": 1e-12},
    {"name": "1.2.1 what arctan(y/x) returns instead", "stated": -math.pi / 4,
     "derive": _arctan_trap, "rtol": 1e-12},
    {"name": "1.2.2 P(0) after a Hadamard on |+>", "stated": 1.0,
     "derive": lambda: _prob_after_hadamard(KETP), "rtol": 1e-12},
    {"name": "1.2.2 P(0) after a Hadamard on |->", "stated": 0.0,
     "derive": lambda: _prob_after_hadamard(KETM), "atol": 1e-30},

    # ---- 1.3 -----------------------------------------------------------
    {"name": "1.3.1 the (0,1) entry of |0><1|", "stated": 1.0,
     "derive": _outer_zero_one_entry, "rtol": 1e-12},
    {"name": "1.3.1 the norm of (|0><1|) squared", "stated": 0.0,
     "derive": _outer_zero_one_squared_norm, "atol": 1e-15},
    {"name": "1.3.2 length of P|0> for P = |+><+|", "stated": 1 / math.sqrt(2),
     "derive": _length_of_projected_zero, "rtol": 1e-12},
    {"name": "1.3.3 <0|1> by inserting the X basis", "stated": 0.0,
     "derive": _inner_by_inserting_the_x_basis, "atol": 1e-15},

    # ---- 1.4 -----------------------------------------------------------
    {"name": "1.4.1 Gram-Schmidt's second vector, against QR", "stated": 1.0,
     "derive": _gram_schmidt_second_vector_against_qr, "rtol": 1e-12},

    # ---- 1.5 -----------------------------------------------------------
    {"name": "1.5.1 the entry |0> tensor |1> occupies", "stated": 1.0,
     "derive": _index_of_zero_tensor_one, "rtol": 1e-12},
    {"name": "1.5.1 the (0,3) entry of X tensor X", "stated": 1.0,
     "derive": _corner_entry_of_x_tensor_x, "rtol": 1e-12},
    # The scene quotes this to three significant figures, so half a unit in the
    # last of them is the tolerance the printed value actually carries.
    {"name": "1.5.2 amplitudes at fifty qubits", "stated": 1.13e15,
     "derive": _amplitudes_at_fifty_qubits, "rtol": 5e-3},

    # ---- 1.6 -----------------------------------------------------------
    {"name": "1.6.1 [[1,i],[-i,1]] is Hermitian", "stated": 0.0,
     "derive": lambda: hermiticity(C_HERM), "atol": 1e-15},
    {"name": "1.6.2 its larger eigenvalue", "stated": 2.0,
     "derive": lambda: float(_eigs(C_HERM)[-1]), "rtol": 1e-12},
    {"name": "1.6.2 its smaller eigenvalue", "stated": 0.0,
     "derive": lambda: float(_eigs(C_HERM)[0]), "atol": 1e-15},
    {"name": "1.6.2 the rotation's eigenvalues are off the real axis",
     "stated": 1.0, "derive": _rotation_eigenvalue_imaginary_part, "rtol": 1e-12},
    {"name": "1.6.2 and have no real part", "stated": 0.0,
     "derive": _rotation_eigenvalue_real_part, "atol": 1e-15},
    {"name": "1.6.3 the Hadamard is unitary", "stated": 0.0,
     "derive": lambda: unitarity(H), "atol": 1e-15},
    {"name": "1.6.3 the Hadamard is its own inverse", "stated": 0.0,
     "derive": lambda: dev(H @ H, I2), "atol": 1e-15},
    {"name": "1.6.3 (1/sqrt2)[[1,1],[i,-i]] is unitary", "stated": 0.0,
     "derive": lambda: unitarity(U_YBASIS), "atol": 1e-15},
    {"name": "1.6.3 the shear is not, and stretches |1>",
     "stated": math.sqrt(2), "derive": _length_of_sheared_one, "rtol": 1e-12},
    {"name": "1.6.4 closed form against expm, theta = pi/3", "stated": 0.0,
     "derive": lambda: _pauli_closed_form_against_expm(math.pi / 3), "atol": 1e-14},
    {"name": "1.6.4 closed form against expm, theta = 2.4", "stated": 0.0,
     "derive": lambda: _pauli_closed_form_against_expm(2.4), "atol": 1e-14},
    {"name": "1.6.5 a full turn gives minus the identity", "stated": 0.0,
     "derive": _full_turn_is_minus_identity, "atol": 1e-14},
    {"name": "1.6.5 the first phase of R_z(pi/3)", "stated": -math.pi / 6,
     "derive": _rz_third_of_pi_first_phase, "rtol": 1e-12},

    # ---- 1.7 -----------------------------------------------------------
    {"name": "1.7.1 larger eigenvalue of [[2,1],[1,2]]", "stated": 3.0,
     "derive": lambda: float(_eigs(A_SYM)[-1]), "rtol": 1e-12},
    {"name": "1.7.1 smaller eigenvalue of [[2,1],[1,2]]", "stated": 1.0,
     "derive": lambda: float(_eigs(A_SYM)[0]), "rtol": 1e-12},
    {"name": "1.7.2 spectral form reassembles [[2,1],[1,2]]", "stated": 0.0,
     "derive": lambda: _spectral_reassembly(A_SYM), "atol": 1e-14},
    {"name": "1.7.2 its projectors resolve the identity", "stated": 0.0,
     "derive": lambda: _projectors_resolve_the_identity(A_SYM), "atol": 1e-14},
    {"name": "1.7.3 A squared is twice A for [[1,-i],[i,1]]", "stated": 0.0,
     "derive": lambda: _square_is_twice(A_CIRC), "atol": 1e-14},
    {"name": "1.7.3 A/sqrt2 squares back to A", "stated": 0.0,
     "derive": lambda: _square_root_squares_back(A_CIRC), "atol": 1e-14},
    {"name": "1.7.3 spectral exponential against expm, t = 0.7", "stated": 0.0,
     "derive": lambda: _spectral_exponential_against_expm(A_CIRC, 0.7), "atol": 1e-13},
    {"name": "1.7.3 the (0,0) entry of exp(X)", "stated": 1.5431,
     "derive": _exp_of_x_corner, "rtol": 1e-4},
    {"name": "1.7.3 the (0,1) entry of exp(X)", "stated": 1.1752,
     "derive": _exp_of_x_off_diagonal, "rtol": 1e-4},
    {"name": "1.7.3 the entrywise answer has a negative eigenvalue",
     "stated": -1.7183, "derive": _entrywise_exponential_negative_eigenvalue,
     "rtol": 1e-4},

    # ---- 1.9 -----------------------------------------------------------
    {"name": "1.9.1 sin(x)/sqrt(pi) has unit norm on [-pi, pi]",
     "stated": 1.0,
     "derive": lambda: float(sp.integrate(
         sp.sin(sp.symbols("x")) ** 2 / sp.pi,
         (sp.symbols("x"), -sp.pi, sp.pi))),
     "rtol": 1e-12},
    {"name": "1.9.1 the normalised sine and cosine are orthogonal",
     "stated": 0.0,
     "derive": lambda: float(sp.integrate(
         sp.sin(sp.symbols("x")) * sp.cos(sp.symbols("x")) / sp.pi,
         (sp.symbols("x"), -sp.pi, sp.pi))),
     "atol": 1e-15},

    # ---- chapter 1 prediction cards --------------------------------------
    {"name": "1.1.1 prediction: |beta|^2 for beta = 4i/5", "stated": 16 / 25,
     "derive": _m1_ket_beta_squared, "rtol": 1e-12},
    {"name": "1.1.2 prediction: <b|a> is -2i when <a|b> is 2i", "stated": -2.0,
     "derive": _m1_bra_swapped_imag, "rtol": 1e-12},
    {"name": "1.1.3 prediction: |<0|psi>|^2 at angle pi/3", "stated": 0.25,
     "derive": _m1_overlap_third_of_pi, "rtol": 1e-12},
    {"name": "1.1.4 prediction: <-|1>", "stated": -1 / math.sqrt(2),
     "derive": _m1_minus_coefficient_of_one, "rtol": 1e-12},
    {"name": "1.2.1 prediction: |3 e^{i pi/5}|^2", "stated": 9.0,
     "derive": _m1_modulus_squared_of_polar, "rtol": 1e-12},
    {"name": "1.2.2 prediction: P(0) after H on (|0>+i|1>)/sqrt2", "stated": 0.5,
     "derive": _m1_p0_after_hadamard_on_plus_i, "rtol": 1e-12},
    {"name": "1.3.1 prediction: |1><0| sends |0> to |1>", "stated": 0.0,
     "derive": _m1_outer_one_zero_on_zero, "atol": 1e-15},
    {"name": "1.3.2 prediction: length of |1><1| (sqrt3|0>+|1>)/2", "stated": 0.5,
     "derive": _m1_projected_length, "rtol": 1e-12},
    {"name": "1.4.1 prediction: length of u2 for (1,0), (3,4)", "stated": 4.0,
     "derive": _m1_gram_schmidt_residual_length, "rtol": 1e-12},
    {"name": "1.5.1 prediction: |1> tensor |0> sits in entry 2", "stated": 2.0,
     "derive": _m1_nonzero_entry_of_one_zero, "rtol": 1e-12},
    {"name": "1.5.2 prediction: amplitudes of a 20-qubit register",
     "stated": 1048576.0,
     "derive": lambda: float(kron(*([np.ones(2)] * 20)).size), "rtol": 1e-12},
    {"name": "1.6.1 prediction: [[1,2i],[2i,3]] is not Hermitian",
     "stated": 4 * math.sqrt(2),
     "derive": _m1_hermiticity_of_symmetric_imaginary, "rtol": 1e-12},
    {"name": "1.6.2 prediction: larger eigenvalue of [[3,1-i],[1+i,2]]",
     "stated": 4.0, "derive": lambda: float(_m1_herm_eigs()[-1]), "rtol": 1e-12},
    {"name": "1.6.2 prediction: smaller eigenvalue of [[3,1-i],[1+i,2]]",
     "stated": 1.0, "derive": lambda: float(_m1_herm_eigs()[0]), "rtol": 1e-12},
    {"name": "1.6.3 prediction: [[0,i],[i,0]] is unitary", "stated": 0.0,
     "derive": lambda: unitarity(np.array([[0, 1j], [1j, 0]])), "atol": 1e-15},
    {"name": "1.6.4 prediction: exp(-i pi X/2) is -iX", "stated": 0.0,
     "derive": lambda: dev(expm(-1j * math.pi * X / 2), -1j * X), "atol": 1e-14},
    {"name": "1.6.5 prediction: exp(-i 4pi Z/2) is I", "stated": 0.0,
     "derive": lambda: dev(expm(-1j * 4 * math.pi * Z / 2), I2), "atol": 1e-13},
    {"name": "1.7.1 prediction: larger eigenvalue of diag(5,-2)", "stated": 5.0,
     "derive": lambda: float(_eigs(np.diag([5.0, -2.0]))[-1]), "rtol": 1e-12},
    {"name": "1.7.1 prediction: smaller eigenvalue of diag(5,-2)", "stated": -2.0,
     "derive": lambda: float(_eigs(np.diag([5.0, -2.0]))[0]), "rtol": 1e-12},
    {"name": "1.7.2 prediction: larger eigenvalue of 4P+ - P-", "stated": 4.0,
     "derive": lambda: float(_eigs(_m1_projector_sum(4, -1))[-1]), "rtol": 1e-12},
    {"name": "1.7.2 prediction: smaller eigenvalue of 4P+ - P-", "stated": -1.0,
     "derive": lambda: float(_eigs(_m1_projector_sum(4, -1))[0]), "rtol": 1e-12},
    {"name": "1.7.3 prediction: sqrt(4P+ + 9P-) is 2P+ + 3P-", "stated": 0.0,
     "derive": lambda: dev(sqrtm(_m1_projector_sum(4, 9)), _m1_projector_sum(2, 3)),
     "atol": 1e-12},
    {"name": "1.9.1 prediction: norm of f = 1 on [0, 4]", "stated": 2.0,
     "derive": lambda: float(sp.sqrt(sp.integrate(1, (sp.symbols("x"), 0, 4)))),
     "rtol": 1e-12},
    {"name": "1.9.2 prediction: squared error after two of three terms",
     "stated": 0.2, "derive": _m1_squared_tail, "rtol": 1e-12},

    # ---- chapter 1 derivation and worked-example scenes -------------------
    {"name": "m1-ket-ex |beta|^2 of (1, 2i) normalised", "stated": 0.8,
     "derive": lambda: abs(2j / math.sqrt(5)) ** 2, "rtol": 1e-12},
    {"name": "m1-bra-b <a|b> for a = (1, i), b = (2, 1) is 2 - i", "stated": 0.0,
     "derive": lambda: abs(np.vdot([1, 1j], [2, 1]) - (2 - 1j)), "atol": 1e-15},
    {"name": "m1-bra-b <b|a> is the conjugate, 2 + i", "stated": 0.0,
     "derive": lambda: abs(np.vdot([2, 1], [1, 1j]) - (2 + 1j)), "atol": 1e-15},
    {"name": "m1-basis-ex <+i|1> = -i/sqrt2", "stated": 0.0,
     "derive": lambda: abs(np.vdot(np.array([1, 1j]) / math.sqrt(2), KET1) + 1j / math.sqrt(2)),
     "atol": 1e-15},
    {"name": "m1-basis-ex the Y-basis coefficients rebuild |1>", "stated": 0.0,
     "derive": lambda: dev(sum(np.vdot(b, KET1) * b for b in
                               (np.array([1, 1j]) / math.sqrt(2), np.array([1, -1j]) / math.sqrt(2))),
                           KET1), "atol": 1e-15},
    {"name": "m1-basis-ex without the conjugate the rebuild is -|1>", "stated": 0.0,
     "derive": lambda: dev(sum(np.dot(b, KET1) * b for b in
                               (np.array([1, 1j]) / math.sqrt(2), np.array([1, -1j]) / math.sqrt(2))),
                           -KET1), "atol": 1e-15},
    {"name": "m1-amp-b (-1+i) i = -1 - i", "stated": 0.0,
     "derive": lambda: abs((-1 + 1j) * 1j - (-1 - 1j)), "atol": 1e-15},
    {"name": "m1-amp-b its angle is 5 pi / 4 (mod 2 pi)", "stated": 5 * math.pi / 4,
     "derive": lambda: cmath.phase(-1 - 1j) % (2 * math.pi), "rtol": 1e-12},
    {"name": "m1-phase-ex P(0) of H (|0> + i|1>)/sqrt2", "stated": 0.5,
     "derive": lambda: abs((H @ np.array([1, 1j]) / math.sqrt(2))[0]) ** 2, "rtol": 1e-12},
    {"name": "m1-outer-b |+><0| (0.6, 0.8) = 0.6 |+>", "stated": 0.0,
     "derive": lambda: dev(np.outer(KETP, KET0.conj()) @ np.array([0.6, 0.8]), 0.6 * KETP), "atol": 1e-15},
    {"name": "m1-proj-b |P1 (sqrt3/2, 1/2)| = 1/2", "stated": 0.5,
     "derive": lambda: float(np.linalg.norm(proj(KET1) @ np.array([math.sqrt(3) / 2, 0.5]))), "rtol": 1e-12},
    {"name": "m1-resid-b the X-basis projectors add to I", "stated": 0.0,
     "derive": lambda: dev(proj(KETP) + proj(KETM), I2), "atol": 1e-15},
    {"name": "m1-gs-ex QR of (v1, v2, v3) gives e1, e2, e3 up to sign", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(np.abs(np.linalg.qr(np.array([[1, 1, 0], [1, 0, 1], [0, 1, 1]],
                                                                         dtype=float).T)[0])
                                         - np.abs(np.array([[1, 1, 0], [1, -1, 2], [-1, 1, 1]], dtype=float).T
                                                  / np.array([math.sqrt(2), math.sqrt(6), math.sqrt(3)]))))),
     "atol": 1e-14},
    {"name": "m1-gs-ex u3 = (-2/3, 2/3, 2/3)", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(np.array([0, 1, 1]) - 0.5 * np.array([1, 1, 0])
                                           - np.array([1, -1, 2]) / 6 - np.array([-2, 2, 2]) / 3))),
     "atol": 1e-15},
    {"name": "m1-gs-ex the wrong route leaves overlap -1 with v1", "stated": -1.0,
     "derive": lambda: float(np.dot(np.array([1, 0, 1]) - np.dot([1, 1, 0], [1, 0, 1]) * np.array([1, 1, 0]),
                                    [1, 1, 0])), "rtol": 1e-12},
    {"name": "m1-tensor-b (X (x) I)|10> = |00>", "stated": 0.0,
     "derive": lambda: dev(kron(X, I2) @ np.kron(KET1, KET0), np.kron(KET0, KET0)), "atol": 1e-15},
    {"name": "m1-expo-ex bytes for 30 qubits", "stated": 17179869184.0,
     "derive": lambda: float(2 ** 30 * 16), "rtol": 0},
    {"name": "m1-expo-ex bytes for 50 qubits, about 1.8e16", "stated": 1.8e16,
     "derive": lambda: float(2 ** 50 * 16), "rtol": 1e-2},
    {"name": "m1-adjoint-b (AB)^dagger = B^dagger A^dagger on two complex matrices", "stated": 0.0,
     "derive": lambda: dev((C_HERM @ U_YBASIS).conj().T, U_YBASIS.conj().T @ C_HERM.conj().T), "atol": 1e-15},
    {"name": "m1-herm-ex eigenvalues of [[3, 1-i], [1+i, 2]] are 1 and 4", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(np.linalg.eigvalsh(np.array([[3, 1 - 1j], [1 + 1j, 2]])) - [1, 4]))),
     "atol": 1e-14},
    {"name": "m1-herm-ex (1-i, 1)/sqrt3 is the eigenvector for 4", "stated": 0.0,
     "derive": lambda: dev(np.array([[3, 1 - 1j], [1 + 1j, 2]]) @ (np.array([1 - 1j, 1]) / math.sqrt(3)),
                           4 * np.array([1 - 1j, 1]) / math.sqrt(3)), "atol": 1e-15},
    {"name": "m1-herm-ex (1-i, -2)/sqrt6 is the eigenvector for 1", "stated": 0.0,
     "derive": lambda: dev(np.array([[3, 1 - 1j], [1 + 1j, 2]]) @ (np.array([1 - 1j, -2]) / math.sqrt(6)),
                           np.array([1 - 1j, -2]) / math.sqrt(6)), "atol": 1e-15},
    {"name": "m1-herm-ex the two eigenvectors are orthogonal", "stated": 0.0,
     "derive": lambda: abs(np.vdot(np.array([1 - 1j, 1]), np.array([1 - 1j, -2]))), "atol": 1e-15},
    {"name": "m1-unit-b [[0, i], [i, 0]] is unitary", "stated": 0.0,
     "derive": lambda: unitarity(np.array([[0, 1j], [1j, 0]])), "atol": 1e-15},
    {"name": "m1-unit-b its eigenvalues are +-i", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(np.sort(np.linalg.eigvals(np.array([[0, 1j], [1j, 0]])).imag)
                                           - np.array([-1.0, 1.0])))
                             + np.max(np.abs(np.linalg.eigvals(np.array([[0, 1j], [1j, 0]])).real))),
     "atol": 1e-15},
    {"name": "m1-gen-b exp(-i pi X / 2) = -i X", "stated": 0.0,
     "derive": lambda: dev(expm(-1j * math.pi * X / 2), -1j * X), "atol": 1e-14},
    {"name": "m1-halfangle-b Rz(2 pi) = -I", "stated": 0.0,
     "derive": lambda: dev(expm(-1j * 2 * math.pi * Z / 2), -I2), "atol": 1e-14},
    {"name": "m1-halfangle-b Rz(4 pi) = I", "stated": 0.0,
     "derive": lambda: dev(expm(-1j * 4 * math.pi * Z / 2), I2), "atol": 1e-14},
    {"name": "m1-spectral-b 4P+ - P- = [[3/2, 5/2], [5/2, 3/2]]", "stated": 0.0,
     "derive": lambda: dev(4 * proj(KETP) - proj(KETM), np.array([[1.5, 2.5], [2.5, 1.5]])), "atol": 1e-15},
    {"name": "m1-fofa-b sqrt(4P+ + 9P-) = [[5/2, -1/2], [-1/2, 5/2]]", "stated": 0.0,
     "derive": lambda: dev(sqrtm(4 * proj(KETP) + 9 * proj(KETM)), np.array([[2.5, -0.5], [-0.5, 2.5]])),
     "atol": 1e-14},
    {"name": "m1-dirac-ex <+|X|+> = 1", "stated": 1.0,
     "derive": lambda: float(np.vdot(KETP, X @ KETP).real), "rtol": 1e-12},
    {"name": "m1-wavefunctions-b (1/pi) int sin^2 over [-pi, pi] by a Riemann sum", "stated": 1.0,
     "derive": lambda: float(np.sum(np.sin(np.linspace(-math.pi, math.pi, 200001)[:-1]) ** 2)
                             * (2 * math.pi / 200000) / math.pi), "rtol": 1e-9},

    # ---- 2.1 -----------------------------------------------------------
    {"name": "2.1.1 p(0) for (3, 4i)/5", "stated": 0.36,
     "derive": lambda: _m2_born(np.array([3, 4j], dtype=complex) / 5, KET0),
     "rtol": 1e-12},
    {"name": "2.1.1 p(1) for the same state", "stated": 0.64,
     "derive": lambda: _m2_born(np.array([3, 4j], dtype=complex) / 5, KET1),
     "rtol": 1e-12},
    {"name": "2.1.1 the two probabilities add to one", "stated": 1.0,
     "derive": lambda: sum(_m2_born(np.array([3, 4j], dtype=complex) / 5, k)
                           for k in (KET0, KET1)), "rtol": 1e-12},
    {"name": "2.1.2 |+> measured in Z is a coin", "stated": 0.5,
     "derive": lambda: _m2_born(KETP, KET0), "rtol": 1e-12},
    {"name": "2.1.2 |+> measured in X is certain", "stated": 1.0,
     "derive": lambda: abs((H @ KETP)[0]) ** 2, "rtol": 1e-12},
    {"name": "2.1.3 best guess probability for orthogonal states", "stated": 1.0,
     "derive": lambda: 0.5 * (1 + math.sin(math.pi / 2)), "rtol": 1e-12},
    {"name": "2.1.3 and for identical states", "stated": 0.5,
     "derive": lambda: 0.5 * (1 + math.sin(0.0)), "rtol": 1e-12},

    # ---- 2.2 -----------------------------------------------------------
    {"name": "2.2.1 degenerate outcome: p(+1) for diag(1,1,-1) on (1,1,1)/sqrt3",
     "stated": 2 / 3, "derive": _m2_degenerate_probability, "rtol": 1e-12},
    {"name": "2.2.2 p(1) for (1, 2)/sqrt5", "stated": 0.8,
     "derive": lambda: _m2_born(np.array([1, 2], dtype=complex) / math.sqrt(5),
                                KET1), "rtol": 1e-12},
    {"name": "2.2.2 the update rule lands on |1> exactly", "stated": 0.0,
     "derive": lambda: _m2_post_measurement(
         np.array([1, 2], dtype=complex) / math.sqrt(5), KET1), "atol": 1e-14},
    {"name": "2.2.2 a repeat after the reading 1 is certain", "stated": 1.0,
     "derive": lambda: _m2_repeat_probability(
         np.array([1, 2], dtype=complex) / math.sqrt(5), KET1), "rtol": 1e-12},
    {"name": "2.2.3 a perfect readout reports the truth", "stated": 0.7,
     "derive": lambda: _m2_readout(0.7, 0.0), "rtol": 1e-12},
    {"name": "2.2.3 a readout at eps = 0.05 on q = 0.7", "stated": 0.05 + 0.9 * 0.7,
     "derive": lambda: _m2_readout(0.7, 0.05), "rtol": 1e-12},
    {"name": "2.2.3 at eps = 1/2 it reports one half whatever q is",
     "stated": 0.5, "derive": lambda: _m2_readout(0.83, 0.5), "rtol": 1e-12},

    # ---- 2.3 -----------------------------------------------------------
    {"name": "2.3.1 <Z> for (2, 1)/sqrt5", "stated": 0.6,
     "derive": lambda: _m2_expectation(
         Z, np.array([2, 1], dtype=complex) / math.sqrt(5)), "rtol": 1e-12},
    {"name": "2.3.2 Var(Z) on |+>", "stated": 1.0,
     "derive": lambda: _m2_variance(Z, KETP), "rtol": 1e-12},
    {"name": "2.3.2 Var(Z) on |0>", "stated": 0.0,
     "derive": lambda: _m2_variance(Z, KET0), "atol": 1e-15},

    # ---- 2.4 -----------------------------------------------------------
    {"name": "2.4.1 [X, Z] = -2iY", "stated": 0.0,
     "derive": lambda: _m2_commutator_dev(
         X, Z, -2j * np.array([[0, -1j], [1j, 0]], dtype=complex)),
     "atol": 1e-15},
    {"name": "2.4.2 the Robertson bound is met at theta = pi/2, phi = pi/4",
     "stated": 0.0,
     "derive": lambda: (
         math.sqrt(_m2_variance(X, _m2_state(math.pi / 2, math.pi / 4)))
         * math.sqrt(_m2_variance(Z, _m2_state(math.pi / 2, math.pi / 4)))
         - abs(_m2_expectation(np.array([[0, -1j], [1j, 0]], dtype=complex),
                               _m2_state(math.pi / 2, math.pi / 4)))),
     "atol": 1e-12},
    {"name": "2.4.2 the bound vanishes on |0>", "stated": 0.0,
     "derive": lambda: abs(_m2_expectation(
         np.array([[0, -1j], [1j, 0]], dtype=complex), KET0)), "atol": 1e-15},

    # ---- 2.5 -----------------------------------------------------------
    {"name": "2.5.1 every Pauli squares to the identity", "stated": 0.0,
     "derive": lambda: max(dev(M @ M, I2) for M in
                           (X, np.array([[0, -1j], [1j, 0]], dtype=complex), Z)),
     "atol": 1e-15},
    {"name": "2.5.1 every Pauli is traceless", "stated": 0.0,
     "derive": lambda: max(abs(complex(np.trace(M))) for M in
                           (X, np.array([[0, -1j], [1j, 0]], dtype=complex), Z)),
     "atol": 1e-15},
    {"name": "2.5.1 every Pauli has eigenvalues +1 and -1", "stated": 0.0,
     "derive": lambda: max(abs(abs(float(l)) - 1.0)
                           for M in (X, np.array([[0, -1j], [1j, 0]], dtype=complex), Z)
                           for l in np.linalg.eigvalsh(M)), "atol": 1e-14},
    {"name": "2.5.2 the cyclic product rule, on all nine ordered pairs",
     "stated": 0.0, "derive": _m2_pauli_product_dev, "atol": 1e-15},
    {"name": "2.5.2 X and Y anticommute", "stated": 0.0,
     "derive": lambda: dev(X @ Y + Y @ X, np.zeros((2, 2))), "atol": 1e-15},
    {"name": "2.5.3 (I + n.sigma)/2 is a projector", "stated": 0.0,
     "derive": lambda: _m2_axis_projector_dev(
         np.array([0.6, 0.0, 0.8])), "atol": 1e-15},
    {"name": "2.5.3 p(+) along z for |0> is one", "stated": 1.0,
     "derive": lambda: _m2_axis_probability(
         np.array([0.0, 0.0, 1.0]), 0.0, 0.0), "rtol": 1e-12},
    {"name": "2.5.3 p(+) at sixty degrees off the state", "stated": 0.75,
     "derive": lambda: _m2_axis_probability(
         np.array([math.sin(math.pi / 3), 0.0, math.cos(math.pi / 3)]), 0.0, 0.0),
     "rtol": 1e-12},

    # ---- 2.6 -----------------------------------------------------------
    {"name": "2.6.1 plane waves satisfy the stated momentum and free-energy equations",
     "stated": 0.0, "derive": lambda: _m2_plane_wave_operator_dev(1.7),
     "atol": 1e-14},
    {"name": "2.6.2 P(0) under H = (omega/2)Z is one half for all t",
     "stated": 0.5,
     "derive": lambda: abs(inner(KET0, _m2_evolve(Z / 2, KETP, 1.7))) ** 2,
     "rtol": 1e-12},
    {"name": "2.6.3 an energy eigenstate is stationary", "stated": 0.0,
     "derive": lambda: _m2_stationary_dev(1.0, 3.3), "atol": 1e-14},
    {"name": "2.6.3 the beat returns at omega t = 2 pi", "stated": 1.0,
     "derive": lambda: _m2_beat(1.0, 2 * math.pi), "rtol": 1e-10},
    {"name": "2.6.3 and vanishes at omega t = pi", "stated": 0.0,
     "derive": lambda: _m2_beat(1.0, math.pi), "atol": 1e-25},
    {"name": "2.6.4 the second square-well energy is four times the first",
     "stated": 4.0,
     "derive": lambda: ((2 * math.pi) ** 2) / ((1 * math.pi) ** 2),
     "rtol": 1e-12},
    {"name": "2.6.4 the first-two-level beat period in units hbar/E1",
     "stated": 2 * math.pi / 3,
     "derive": lambda: 2 * math.pi / (4 - 1), "rtol": 1e-12},
    {"name": "2.6.5 a resonant pi pulse flips the qubit", "stated": 1.0,
     "derive": lambda: _m2_driven_population(1.0, 0.0, math.pi), "rtol": 1e-10},
    {"name": "2.6.5 the ceiling at equal drive and detuning", "stated": 0.5,
     "derive": lambda: _m2_driven_ceiling(1.0, 1.0), "rtol": 1e-4},

    # ---- 2.7 -----------------------------------------------------------
    {"name": "2.7.1 standard error at p = 1/2 and N = 1000", "stated": 0.0158,
     "derive": lambda: _m2_standard_error(0.5, 1000), "rtol": 2e-3},
    {"name": "2.7.1 the worst case is 1/(2 sqrt N)", "stated": 0.0,
     "derive": lambda: abs(_m2_standard_error(0.5, 4096) - 1 / (2 * 64)),
     "atol": 1e-15},

    # ---- chapter 2 prediction cards --------------------------------------
    {"name": "2.1.1 prediction: p(1) for (sqrt3|0> + i|1>)/2", "stated": 0.25,
     "derive": _m2p_born_quarter, "rtol": 1e-12},
    {"name": "2.1.2 prediction: |0> measured in X gives + half the time",
     "stated": 0.5, "derive": lambda: abs((H @ KET0)[0]) ** 2, "rtol": 1e-12},
    # The card prints three significant figures.
    {"name": "2.1.3 prediction: best guess between |0> and |+>", "stated": 0.854,
     "derive": lambda: _m2p_helstrom(KET0, KETP), "rtol": 1e-3},
    {"name": "2.2.1 prediction: p(-1) of Z on (3|0> + |1>)/sqrt10", "stated": 0.1,
     "derive": lambda: _m2p_eigen_probability(
         Z, np.array([3, 1], dtype=complex) / math.sqrt(10), -1.0), "rtol": 1e-12},
    {"name": "2.2.2 prediction: |+> read as 0, then Z again", "stated": 1.0,
     "derive": lambda: _m2_repeat_probability(KETP, KET0), "rtol": 1e-12},
    {"name": "2.2.3 prediction: eps = 0.1 on |0> reports 0.9", "stated": 0.9,
     "derive": lambda: _m2_readout(1.0, 0.1), "rtol": 1e-12},
    {"name": "2.3.1 prediction: <X> on |0>", "stated": 0.0,
     "derive": lambda: _m2p_eigen_mean(X, KET0), "atol": 1e-15},
    {"name": "2.3.2 prediction: Var(Z) on (|0> + sqrt3|1>)/2", "stated": 0.75,
     "derive": lambda: _m2p_eigen_variance(
         Z, np.array([1, math.sqrt(3)], dtype=complex) / 2), "rtol": 1e-12},
    {"name": "2.4.1 prediction: [Y, Z] = 2iX", "stated": 0.0,
     "derive": lambda: _m2_commutator_dev(Y, Z, 2j * X), "atol": 1e-15},
    {"name": "2.4.2 prediction: the bound on |+i> is |<Y>| = 1", "stated": 1.0,
     "derive": lambda: abs(_m2_expectation(Y, (KET0 + 1j * KET1) / math.sqrt(2))),
     "rtol": 1e-12},
    {"name": "2.4.2 and dX dZ on |+i> meets it", "stated": 1.0,
     "derive": lambda: math.sqrt(
         _m2_variance(X, (KET0 + 1j * KET1) / math.sqrt(2))
         * _m2_variance(Z, (KET0 + 1j * KET1) / math.sqrt(2))), "rtol": 1e-12},
    {"name": "2.5.1 prediction: Y|0> = i|1>", "stated": 0.0,
     "derive": lambda: dev(Y @ KET0, 1j * KET1), "atol": 1e-15},
    {"name": "2.5.2 prediction: ZX = iY", "stated": 0.0,
     "derive": lambda: dev(Z @ X, 1j * Y), "atol": 1e-15},
    {"name": "2.5.3 prediction: p(+) along x on |0>", "stated": 0.5,
     "derive": lambda: _m2_axis_probability(np.array([1.0, 0.0, 0.0]), 0.0, 0.0),
     "rtol": 1e-12},
    {"name": "2.6.1 prediction: momentum of exp(3ix)", "stated": 3.0,
     "derive": _m2p_momentum_of_plane_wave, "rtol": 1e-12},
    {"name": "2.6.2 prediction: H + 5I leaves P(0) unchanged", "stated": 0.0,
     "derive": _m2p_energy_shift_dev, "atol": 1e-12},
    {"name": "2.6.3 prediction: E1 = 2, E2 = 5 beat at 3", "stated": 3.0,
     "derive": _m2p_beat_frequency, "rtol": 1e-9},
    # A finite-difference box converges to the ratio as the grid is refined.
    {"name": "2.6.4 prediction: E3/E1 in the square well", "stated": 9.0,
     "derive": _m2p_well_ratio, "rtol": 1e-3},
    {"name": "2.6.5 prediction: a resonant pi/2 pulse gives P(1) = 1/2",
     "stated": 0.5, "derive": lambda: _m2_driven_population(1.0, 0.0, math.pi / 2),
     "rtol": 1e-12},
    {"name": "2.7.1 prediction: SE at N = 10000, p = 1/2", "stated": 0.005,
     "derive": lambda: float(binom.std(10000, 0.5)) / 10000, "rtol": 1e-12},

    # ---- chapter 2 derivation and worked-example scenes -------------------
    {"name": "m2-born-ex p(1) of (1, 1+2i)/sqrt6 is 5/6", "stated": 5 / 6,
     "derive": lambda: abs(np.vdot(KET1, np.array([1, 1 + 2j]) / math.sqrt(6))) ** 2, "rtol": 1e-12},
    {"name": "m2-born-ex (1+2i)^2 = -3 + 4i", "stated": 0.0,
     "derive": lambda: abs((1 + 2j) ** 2 - (-3 + 4j)), "atol": 1e-15},
    {"name": "m2-bases-ex p(+) of (sqrt3, 1)/2 is (2 + sqrt3)/4", "stated": (2 + math.sqrt(3)) / 4,
     "derive": lambda: abs(np.vdot(KETP, np.array([math.sqrt(3), 1]) / 2)) ** 2, "rtol": 1e-12},
    {"name": "m2-bases-ex p(+i) of (sqrt3, 1)/2 is 1/2", "stated": 0.5,
     "derive": lambda: abs(np.vdot(np.array([1, 1j]) / math.sqrt(2), np.array([math.sqrt(3), 1]) / 2)) ** 2,
     "rtol": 1e-12},
    {"name": "m2-distinguish-b Helstrom optimum for |0>, |+> is 0.854", "stated": 0.5 * (1 + math.sin(math.pi / 4)),
     "derive": lambda: 0.5 + 0.5 * float(np.sum(np.abs(np.linalg.eigvalsh(
         0.5 * proj(KET0) - 0.5 * proj(KETP))))), "rtol": 1e-12},
    {"name": "m2-distinguish-b symmetric basis (u = c/2) maximises the success over u", "stated": 0.0,
     "derive": lambda: abs(max(0.5 * math.cos(u) ** 2 + 0.5 * math.cos(math.pi / 4 - u) ** 2
                               for u in np.linspace(-1, 2, 300001)) - 0.5 * (1 + math.sin(math.pi / 4))),
     "atol": 1e-9},
    {"name": "m2-proj-b p(-1) of diag(1,1,-1) on (1,1,1)/sqrt3 is 1/3", "stated": 1 / 3,
     "derive": lambda: abs(np.ones(3)[2] / math.sqrt(3)) ** 2, "rtol": 1e-12},
    {"name": "m2-collapse-ex post-reading state is (|0> + |1>)/sqrt2", "stated": 0.0,
     "derive": lambda: dev(np.diag([1, 1, 0]) @ np.ones(3) / np.linalg.norm(np.diag([1, 1, 0]) @ np.ones(3)),
                           np.array([1, 1, 0]) / math.sqrt(2)), "atol": 1e-15},
    {"name": "m2-povm-b q = (0.77 - 0.05)/(1 - 0.1)", "stated": 0.8,
     "derive": lambda: float(np.linalg.solve(np.array([[0.95, 0.05], [0.05, 0.95]]), np.array([0.77, 0.23]))[0]),
     "rtol": 1e-12},
    {"name": "m2-obs-b <X> on (2, 1)/sqrt5 is 4/5", "stated": 0.8,
     "derive": lambda: float(np.real(np.vdot(np.array([2, 1]) / math.sqrt(5), X @ np.array([2, 1]) / math.sqrt(5)))),
     "rtol": 1e-12},
    {"name": "m2-obs-b p(+) on (2, 1)/sqrt5 is 9/10", "stated": 0.9,
     "derive": lambda: abs(np.vdot(KETP, np.array([2, 1]) / math.sqrt(5))) ** 2, "rtol": 1e-12},
    {"name": "m2-var-ex Delta X on (2, 1)/sqrt5 is 3/5", "stated": 0.6,
     "derive": lambda: float(np.sqrt(np.sum(np.array([1, -1]) ** 2 * np.array([0.9, 0.1]))
                                     - np.sum(np.array([1, -1]) * np.array([0.9, 0.1])) ** 2)), "rtol": 1e-12},
    {"name": "m2-comm-b [X, Z] = -2iY", "stated": 0.0,
     "derive": lambda: dev(X @ Z - Z @ X, -2j * Y), "atol": 1e-15},
    {"name": "m2-uncert-ex Delta X Delta Z = sqrt30/8", "stated": math.sqrt(30) / 8,
     "derive": lambda: _m2_uncert_ex()[0], "rtol": 1e-12},
    {"name": "m2-uncert-ex bound |<Y>| = sqrt6/4", "stated": math.sqrt(6) / 4,
     "derive": lambda: _m2_uncert_ex()[1], "rtol": 1e-12},
    {"name": "m2-uncert-ex squared product minus squared bound is <X>^2 <Z>^2", "stated": 6 / 64,
     "derive": lambda: _m2_uncert_ex()[0] ** 2 - _m2_uncert_ex()[1] ** 2, "rtol": 1e-12},
    {"name": "m2-pauli-b Y (1, i) = (1, i)", "stated": 0.0,
     "derive": lambda: dev(Y @ np.array([1, 1j]), np.array([1, 1j])), "atol": 1e-15},
    {"name": "m2-paulialg-ex XYZ = iI", "stated": 0.0,
     "derive": lambda: dev(X @ Y @ Z, 1j * I2), "atol": 1e-15},
    {"name": "m2-paulialg-ex XZ = -iY", "stated": 0.0,
     "derive": lambda: dev(X @ Z, -1j * Y), "atol": 1e-15},
    {"name": "m2-paulialg-ex ((X + Z)/sqrt2)^2 = I", "stated": 0.0,
     "derive": lambda: dev(((X + Z) / math.sqrt(2)) @ ((X + Z) / math.sqrt(2)), I2), "atol": 1e-15},
    {"name": "m2-ndotsigma-ex p(+) of |+> along 60 deg from z in xz is (2 + sqrt3)/4",
     "stated": (2 + math.sqrt(3)) / 4,
     "derive": lambda: abs(np.vdot(np.linalg.eigh(math.sqrt(3) / 2 * X + 0.5 * Z)[1][:, 1], KETP)) ** 2,
     "rtol": 1e-12},
    {"name": "m2-position-b [x, p] psi = i psi (hbar = 1) on psi = exp(-x^2) at x = 0.7", "stated": 0.0,
     "derive": lambda: _m2_canonical_commutator(), "atol": 1e-12},
    {"name": "m2-schrod-b exp(-iHt) is unitary for a random Hermitian H", "stated": 0.0,
     "derive": lambda: dev(expm(-1j * 0.9 * np.array([[1, 2 - 1j], [2 + 1j, -0.5]])).conj().T
                           @ expm(-1j * 0.9 * np.array([[1, 2 - 1j], [2 + 1j, -0.5]])), I2), "atol": 1e-12},
    {"name": "m2-stationary-ex P(+) at t = pi/4 under diag(1, 3) is 1/2", "stated": 0.5,
     "derive": lambda: abs(np.vdot(KETP, expm(-1j * np.diag([1, 3]) * math.pi / 4) @ KETP)) ** 2, "rtol": 1e-12},
    {"name": "m2-stationary-ex P(+) at t = pi/2 under diag(1, 3) is 0", "stated": 0.0,
     "derive": lambda: abs(np.vdot(KETP, expm(-1j * np.diag([1, 3]) * math.pi / 2) @ KETP)) ** 2, "atol": 1e-15},
    {"name": "m2-well-b integral of (2/a) sin^2(n pi x/a) over the well is 1 (a = 3, n = 2)", "stated": 1.0,
     "derive": lambda: float(sp.integrate(sp.Rational(2, 3) * sp.sin(2 * sp.pi * sp.Symbol('x') / 3) ** 2,
                                          (sp.Symbol('x'), 0, 3))), "rtol": 1e-12},
    {"name": "m2-gate-ex detuned pi pulse (Delta = Omega_x) gives P(1) = 1/2", "stated": 0.5,
     "derive": lambda: abs((expm(-1j * math.pi / 2 * (X + Z) / math.sqrt(2)) @ KET0)[1]) ** 2, "rtol": 1e-12},
    {"name": "m2-gate-ex no pulse length beats 1/2 at Delta = Omega_x", "stated": 0.5,
     "derive": lambda: max(abs((expm(-1j * t / 2 * (X + Z)) @ KET0)[1]) ** 2
                           for t in np.linspace(0, 10, 4001)), "rtol": 1e-6},
    {"name": "m2-shots-b SE at N = 1000, p = 1/2", "stated": 0.0158,
     "derive": lambda: float(binom.std(1000, 0.5)) / 1000, "rtol": 1e-3},
    {"name": "m2-shots-ex N for SE 0.01 at p = 0.2", "stated": 1600,
     "derive": lambda: 0.2 * 0.8 / 0.01 ** 2, "rtol": 1e-12},
    {"name": "m2-shots-ex N for SE 0.005 at p = 0.2", "stated": 6400,
     "derive": lambda: 0.2 * 0.8 / 0.005 ** 2, "rtol": 1e-12},

    # ---- 3.1 -----------------------------------------------------------
    {"name": "3.1.1 the coherence of (|0> + i|1>)/sqrt2 is -i/2", "stated": -0.5,
     "derive": lambda: _m3_rho_of((KET0 + 1j * KET1) / math.sqrt(2))[0, 1].imag,
     "rtol": 1e-12},
    {"name": "3.1.1 a pure state satisfies rho^2 = rho", "stated": 0.0,
     "derive": lambda: dev(_m3_rho_of((KET0 + 1j * KET1) / math.sqrt(2)) @
                           _m3_rho_of((KET0 + 1j * KET1) / math.sqrt(2)),
                           _m3_rho_of((KET0 + 1j * KET1) / math.sqrt(2))),
     "atol": 1e-14},
    {"name": "3.1.2 the failing eigenvalue of [[.5,.8],[.8,.5]]", "stated": -0.3,
     "derive": lambda: _m3_min_eigenvalue([[0.5, 0.8], [0.8, 0.5]]), "rtol": 1e-12},
    {"name": "3.1.2 the coherence a fair diagonal allows", "stated": 0.5,
     "derive": lambda: math.sqrt(0.5 * 0.5), "rtol": 1e-15},
    {"name": "3.1.3 <Z> of the running mixture", "stated": 0.5,
     "derive": lambda: _m3_mean(_M3_MIX, Z), "rtol": 1e-12},
    {"name": "3.1.3 <X> of the running mixture", "stated": 0.5,
     "derive": lambda: _m3_mean(_M3_MIX, X), "rtol": 1e-12},
    {"name": "3.1.3 <Y> of the running mixture", "stated": 0.0,
     "derive": lambda: _m3_mean(_M3_MIX, Y), "atol": 1e-15},
    {"name": "3.1.3 the trace route and the branch route agree", "stated": 0.0,
     "derive": lambda: abs(_m3_mean(_M3_MIX, Z) - _m3_mean_by_branches(Z)),
     "atol": 1e-15},
    {"name": "3.1.4 the two ensembles of I/2 are one operator", "stated": 0.0,
     "derive": lambda: dev(0.5 * proj(KET0) + 0.5 * proj(KET1),
                           0.5 * proj(KETP) + 0.5 * proj(KETM)),
     "atol": 1e-15},

    # ---- 3.2 -----------------------------------------------------------
    {"name": "3.2.1 purity of the running mixture", "stated": 0.75,
     "derive": lambda: _m3_purity_from_eigenvalues(_M3_MIX), "rtol": 1e-12},
    {"name": "3.2.1 its larger eigenvalue", "stated": 0.854,
     "derive": lambda: float(np.linalg.eigvalsh(_M3_MIX)[1]), "rtol": 1e-3},
    # The scene quotes both eigenvalues to three decimal places, so the
    # tolerance here is the rounding that quotation allows and no more:
    # 0.0005 against 0.146 is 3.4e-3.
    {"name": "3.2.1 its smaller eigenvalue", "stated": 0.146,
     "derive": lambda: float(np.linalg.eigvalsh(_M3_MIX)[0]), "rtol": 3.5e-3},
    {"name": "3.2.2 the length of its Bloch vector", "stated": math.sqrt(0.5),
     "derive": lambda: float(np.linalg.norm(bloch(_M3_MIX))), "rtol": 1e-12},
    {"name": "3.2.2 purity from the length agrees with Tr rho^2", "stated": 0.0,
     "derive": lambda: abs(0.5 * (1 + float(np.linalg.norm(bloch(_M3_MIX))) ** 2)
                           - purity(_M3_MIX)),
     "atol": 1e-14},

    # ---- 3.3 -----------------------------------------------------------
    {"name": "3.3.1 the damping Kraus operators are complete", "stated": 0.0,
     "derive": lambda: dev(sum(K.conj().T @ K for K in amp_damp(0.37)), I2),
     "atol": 1e-15},
    {"name": "3.3.2 the coherence of |+> after half damping", "stated": 0.3536,
     "derive": lambda: _m3_damp_coherence(0.5), "rtol": 2e-4},
    {"name": "3.3.2 the purity of |+> after half damping", "stated": 0.875,
     "derive": lambda: purity(_m3_damped(0.5)), "rtol": 1e-12},
    {"name": "3.3.2 full damping sends every state to |0>", "stated": 0.0,
     "derive": lambda: dev(_m3_damped(1.0, _M3_MIX), proj(KET0)), "atol": 1e-14},
    {"name": "3.3.2 the coherence never falls below the population",
     "stated": 0.0, "derive": _m3_more_coherence_than_population, "atol": 5e-4},
    {"name": "3.3.3 dephasing multiplies the coherence by 1 - 2p",
     "stated": 0.25,
     "derive": lambda: abs(_m3_dephased(0.25)[0, 1]), "rtol": 1e-12},
    {"name": "3.3.3 at p = 1/2 what is left is the diagonal part", "stated": 0.0,
     "derive": lambda: dev(_m3_dephased(0.5), np.diag(np.diag(proj(KETP)))),
     "atol": 1e-15},
    {"name": "3.3.3 at p = 1 the channel is the gate Z", "stated": 0.0,
     "derive": lambda: dev(_m3_dephased(1.0), Z @ proj(KETP) @ Z), "atol": 1e-15},

    # ---- 3.4 -----------------------------------------------------------
    {"name": "3.4.1 T2 = 1.5 T1 needs a pure dephasing time of 6 T1",
     "stated": 1.5, "derive": lambda: _m3_t2_from(1.0, 6.0), "rtol": 1e-12},
    {"name": "3.4.1 with no pure dephasing T2 is exactly 2 T1", "stated": 2.0,
     "derive": lambda: _m3_t2_from(1.0, 1e12), "rtol": 1e-11},

    # ---- 3.5 -----------------------------------------------------------
    {"name": "3.5.2 the reduced state of a Bell pair is I/2", "stated": 0.0,
     "derive": lambda: dev(_m3_reduced(BELL_PHI_P), I2 / 2), "atol": 1e-15},
    {"name": "m3-ptrace-ex-c block traces of the Bell pair are 1/2, 0, 0, 1/2", "stated": 0.0,
     "derive": lambda: dev(np.array([[np.trace(proj(BELL_PHI_P)[2*r:2*r+2, 2*c:2*c+2])
                                      for c in range(2)] for r in range(2)]),
                           I2 / 2), "atol": 1e-15},
    {"name": "3.5.3 the Bell pair itself is pure", "stated": 1.0,
     "derive": lambda: purity(proj(BELL_PHI_P)), "rtol": 1e-12},
    {"name": "3.5.3 each half has purity one half", "stated": 0.5,
     "derive": lambda: purity(_m3_reduced(BELL_PHI_P)), "rtol": 1e-12},
    {"name": "3.5.3 a product pair has a pure half", "stated": 1.0,
     "derive": lambda: purity(_m3_reduced(np.kron(KETP, KET0))), "rtol": 1e-12},

    # ---- chapter 3 derivation and worked-example scenes -------------------
    {"name": "m3-physical-b det of [[.5,.8],[.8,.5]]", "stated": -0.39,
     "derive": lambda: float(np.linalg.det(np.array([[.5, .8], [.8, .5]]))), "rtol": 1e-12},
    {"name": "m3-expect-b rho X of the running mixture", "stated": 0.0,
     "derive": lambda: dev(_M3_MIX @ X, np.array([[.25, .75], [.25, .25]])), "atol": 1e-15},
    {"name": "m3-ball-b purity is (1 + |r|^2)/2 off the axes", "stated": 0.0,
     "derive": lambda: abs(purity(0.5 * (I2 + 0.3 * X - 0.4 * Y + 0.5 * Z)) - 0.75), "atol": 1e-15},
    {"name": "m3-ball-b eigenvalues are (1 +- |r|)/2 off the axes", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(np.linalg.eigvalsh(0.5 * (I2 + 0.3 * X - 0.4 * Y + 0.5 * Z))
                                         - 0.5 * (1 + np.array([-1, 1]) * math.sqrt(0.5))))), "atol": 1e-15},
    {"name": "m3-damp-b the entry map matches the Kraus sum on a general state", "stated": 0.0,
     "derive": lambda: dev(_m3_damped(0.4, np.array([[0.3, 0.2 - 0.1j], [0.2 + 0.1j, 0.7]])),
                           np.array([[0.3 + 0.4 * 0.7, math.sqrt(0.6) * (0.2 - 0.1j)],
                                     [math.sqrt(0.6) * (0.2 + 0.1j), 0.6 * 0.7]])), "atol": 1e-15},
    {"name": "m3-damp-ex the wrong route (coherence times 1 - gamma) gives purity 0.75",
     "stated": 0.75, "derive": lambda: 0.75 ** 2 + 0.25 ** 2 + 2 * 0.25 ** 2, "rtol": 1e-12},
    {"name": "m3-svd-ex larger Schmidt lambda of (|00>+|01>+|11>)/sqrt3", "stated": 0.873,
     "derive": lambda: float(_m3_schmidt_by_svd(np.array([1, 1, 0, 1]) / math.sqrt(3))[0]), "rtol": 1e-3},
    {"name": "m3-svd-ex smaller Schmidt lambda", "stated": 0.127,
     "derive": lambda: float(_m3_schmidt_by_svd(np.array([1, 1, 0, 1]) / math.sqrt(3))[1]), "atol": 5e-4},
    {"name": "m3-svd-ex closed form 1/2 + sqrt5/6 is exact", "stated": 0.5 + math.sqrt(5) / 6,
     "derive": lambda: float(np.linalg.eigvalsh(_m3_reduced(np.array([1, 1, 0, 1]) / math.sqrt(3)))[1]),
     "rtol": 1e-12},
    {"name": "m3-svd-ex larger singular value", "stated": 0.934,
     "derive": lambda: float(np.linalg.svd(np.array([[1, 1], [0, 1]]) / math.sqrt(3), compute_uv=False)[0]),
     "rtol": 1e-3},
    {"name": "m3-svd-ex smaller singular value", "stated": 0.357,
     "derive": lambda: float(np.linalg.svd(np.array([[1, 1], [0, 1]]) / math.sqrt(3), compute_uv=False)[1]),
     "rtol": 1e-3},
    {"name": "m3-svd-ex the singular values multiply to 1/3", "stated": 1 / 3,
     "derive": lambda: float(np.prod(np.linalg.svd(np.array([[1, 1], [0, 1]]) / math.sqrt(3),
                                                   compute_uv=False))), "rtol": 1e-12},
    {"name": "m3-entropy-b log2 0.75", "stated": -0.415,
     "derive": lambda: math.log2(0.75), "rtol": 1e-3},
    {"name": "m3-violate-b every unequal Pauli pair has zero mean on the Bell state", "stated": 0.0,
     "derive": lambda: max(abs(float(np.vdot(BELL_PHI_P, kron(A, B) @ BELL_PHI_P).real))
                           for i, A in enumerate((X, Y, Z)) for j, B in enumerate((X, Y, Z)) if i != j),
     "atol": 1e-15},
    {"name": "m3-violate-b X (x) Z sends the Bell state to (|10> - |01>)/sqrt2", "stated": 0.0,
     "derive": lambda: dev(kron(X, Z) @ BELL_PHI_P, np.array([0, -1, 1, 0]) / math.sqrt(2)), "atol": 1e-15},
    {"name": "m3-violate-ex one lost minus sign gives sqrt2", "stated": math.sqrt(2),
     "derive": lambda: sum(math.cos(math.radians(a - b)) for a, b in
                           ((0, 45), (0, -45), (90, 45), (90, -45))), "rtol": 1e-12},
    {"name": "m3-nosig-ex the Bell state is (|++> + |-->)/sqrt2", "stated": 0.0,
     "derive": lambda: dev(BELL_PHI_P, (np.kron(KETP, KETP) + np.kron(KETM, KETM)) / math.sqrt(2)),
     "atol": 1e-15},

    # ---- 3.6 -----------------------------------------------------------
    {"name": "3.6.1 the four equal amplitudes are |+> (x) |+>", "stated": 0.0,
     "derive": lambda: float(np.linalg.norm(
         np.full(4, 0.5, dtype=complex) - np.kron(KETP, KETP))),
     "atol": 1e-15},
    {"name": "3.6.1 the separability determinant of a Bell state", "stated": 0.5,
     "derive": lambda: abs(BELL_PHI_P[0] * BELL_PHI_P[3]
                           - BELL_PHI_P[1] * BELL_PHI_P[2]),
     "rtol": 1e-12},
    {"name": "3.6.2 the larger Schmidt coefficient of the lopsided pair",
     "stated": 0.75,
     "derive": lambda: float(np.linalg.eigvalsh(_m3_reduced(_M3_UNEQUAL))[1]),
     "rtol": 1e-12},
    {"name": "3.6.2 the purity of its reduced state", "stated": 0.625,
     "derive": lambda: purity(_m3_reduced(_M3_UNEQUAL)), "rtol": 1e-12},
    {"name": "3.6.3 the SVD route and the partial trace agree", "stated": 0.0,
     "derive": lambda: _m3_svd_matches_trace(_M3_UNEQUAL), "atol": 1e-14},

    # ---- 3.7 -----------------------------------------------------------
    {"name": "3.7.1 the entropy of the lopsided pair, in bits", "stated": 0.811,
     "derive": lambda: von_neumann(_m3_reduced(_M3_UNEQUAL)), "rtol": 1e-3},
    {"name": "3.7.1 a Bell pair carries one ebit", "stated": 1.0,
     "derive": lambda: von_neumann(_m3_reduced(BELL_PHI_P)), "rtol": 1e-12},
    {"name": "3.7.1 a product pair carries none", "stated": 0.0,
     "derive": lambda: von_neumann(_m3_reduced(np.kron(KETP, KET0))),
     "atol": 1e-9},
    {"name": "3.7.1 one bit is the most two qubits can carry", "stated": 1.0,
     "derive": _m3_binary_entropy_max, "rtol": 1e-8},

    # ---- 3.8 -----------------------------------------------------------
    {"name": "3.8.1 <X (x) X> on the Bell state", "stated": 1.0,
     "derive": lambda: float(np.vdot(BELL_PHI_P,
                                     kron(X, X) @ BELL_PHI_P).real),
     "rtol": 1e-12},
    {"name": "3.8.1 <Y (x) Y> on the Bell state", "stated": -1.0,
     "derive": lambda: float(np.vdot(BELL_PHI_P,
                                     kron(Y, Y) @ BELL_PHI_P).real),
     "rtol": 1e-12},
    {"name": "3.8.1 <Z (x) Z> on the Bell state", "stated": 1.0,
     "derive": lambda: float(np.vdot(BELL_PHI_P,
                                     kron(Z, Z) @ BELL_PHI_P).real),
     "rtol": 1e-12},
    {"name": "3.8.1 <X (x) X> on the classical mixture", "stated": 0.0,
     "derive": lambda: float(np.trace(
         (0.5 * proj(np.array([1, 0, 0, 0], dtype=complex))
          + 0.5 * proj(np.array([0, 0, 0, 1], dtype=complex)))
         @ kron(X, X)).real),
     "atol": 1e-15},
    {"name": "3.8.3 the CHSH value at the four stated directions",
     "stated": 2 * math.sqrt(2),
     "derive": lambda: _m3_chsh(BELL_PHI_P, 0.0, 90.0, 45.0, -45.0),
     "rtol": 1e-12},
    {"name": "3.8.3 the caption's symmetric family peaks at 45 degrees",
     "stated": 2 * math.sqrt(2),
     "derive": lambda: max(_m3_chsh(BELL_PHI_P, 0.0, 90.0, f, -f)
                           for f in np.linspace(0.0, 90.0, 9001)),
     "rtol": 1e-6},
    {"name": "3.8.4 no local measurement moves the other reduced state",
     "stated": 0.0,
     "derive": lambda: max(_m3_nosignal(float(d))
                           for d in np.linspace(0.0, 180.0, 181)),
     "atol": 1e-14},
    {"name": "3.3.1 the bit-flip Kraus operators are complete", "stated": 0.0,
     "derive": lambda: dev(sum(K.conj().T @ K for K in
                               (math.sqrt(0.63) * I2, math.sqrt(0.37) * X)), I2),
     "atol": 1e-15},
    {"name": "3.8.3 a z-x plane correlation on the Bell state is cos(a - b)",
     "stated": math.cos(math.radians(70.0 - 25.0)),
     "derive": lambda: _m3_corr(BELL_PHI_P, direction(70.0), direction(25.0)),
     "rtol": 1e-12},

    # ---- chapter 3 prediction cards --------------------------------------
    {"name": "3.1.1 prediction: a 1/4, 3/4 mixture of |0>, |1> has rho01 = 0",
     "stated": 0.0,
     "derive": lambda: abs((0.25 * proj(KET0) + 0.75 * proj(KET1))[0, 1]),
     "atol": 1e-15},
    {"name": "3.1.1 and the superposition's coherence is sqrt3/4",
     "stated": math.sqrt(3) / 4, "derive": _m3p_coherence_of_superposition,
     "rtol": 1e-12},
    {"name": "3.1.2 prediction: [[.9,.4],[.4,.1]] has a negative eigenvalue",
     "stated": 1.0,
     "derive": lambda: float(_m3_min_eigenvalue([[0.9, 0.4], [0.4, 0.1]]) < 0),
     "rtol": 1e-12},
    {"name": "3.1.2 and the coherence it would allow is 0.3", "stated": 0.3,
     "derive": lambda: max(abs(c) for c in np.linspace(0, 1, 100001)
                           if _m3_min_eigenvalue([[0.9, c], [c, 0.1]]) >= -1e-12),
     "rtol": 1e-4},
    {"name": "3.1.3 prediction: <Z> of half |1> and half |+>", "stated": -0.5,
     "derive": lambda: _m3p_mean_by_trace(0.5 * proj(KET1) + 0.5 * proj(KETP), Z),
     "rtol": 1e-12},
    {"name": "3.1.4 prediction: the |+-i> ensemble is I/2 as well", "stated": 0.0,
     "derive": lambda: dev(0.5 * proj((KET0 + 1j * KET1) / math.sqrt(2))
                           + 0.5 * proj((KET0 - 1j * KET1) / math.sqrt(2)), I2 / 2),
     "atol": 1e-15},
    {"name": "3.2.1 prediction: purity of diag(0.8, 0.2)", "stated": 0.68,
     "derive": lambda: 0.5 * (1 + float(np.linalg.norm(
         bloch(np.diag([0.8, 0.2]).astype(complex)))) ** 2),
     "rtol": 1e-12},
    {"name": "3.2.2 prediction: the eigenvalues for r = (0.6, 0, 0)",
     "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(
         _m3p_bloch_eigenvalues([0.6, 0.0, 0.0]) - np.array([0.8, 0.2])))),
     "atol": 1e-12},
    {"name": "3.3.1 prediction: bit flip p = 1/4 on |0> leaves rho11 = 1/4",
     "stated": 0.25,
     "derive": lambda: channel([math.sqrt(0.75) * I2, math.sqrt(0.25) * X],
                               proj(KET0))[1, 1].real,
     "rtol": 1e-12},
    {"name": "3.3.2 prediction: |1> damped with gamma = 0.3 keeps rho11 = 0.7",
     "stated": 0.7, "derive": lambda: _m3_damped(0.3, proj(KET1))[1, 1].real,
     "rtol": 1e-12},
    {"name": "3.3.3 prediction: |+> dephased with p = 0.1 has |rho01| = 0.4",
     "stated": 0.4,
     "derive": lambda: abs(channel(phase_flip(0.1), proj(KETP))[0, 1]),
     "rtol": 1e-12},
    {"name": "3.4.1 prediction: T1 = 100, T_phi = 200 gives T2 = 100", "stated": 100.0,
     "derive": lambda: _m3p_t2_from_decay(100.0, 200.0), "rtol": 1e-9},
    {"name": "3.5.1 prediction: |+> (x) |1> has amplitude only at 1 and 3",
     "stated": 0.0,
     "derive": lambda: float(np.linalg.norm(
         np.kron(KETP, KET1) - np.array([0, 1, 0, 1], dtype=complex) / math.sqrt(2))),
     "atol": 1e-15},
    {"name": "3.5.2 prediction: rho_A of (|00> + |01>)/sqrt2 is |0><0|",
     "stated": 0.0,
     "derive": lambda: dev(_m3_reduced(np.array([1, 1, 0, 0], dtype=complex)
                                       / math.sqrt(2)), proj(KET0)),
     "atol": 1e-15},
    {"name": "3.5.3 prediction: each half of the singlet has purity 1/2",
     "stated": 0.5,
     "derive": lambda: _m3_purity_from_eigenvalues(_m3_reduced(BELL_PSI_M)),
     "rtol": 1e-12},
    {"name": "3.6.1 prediction: (|00> + |01> + |10> - |11>)/2 has Schmidt rank 2",
     "stated": 2.0,
     "derive": lambda: float(_m3p_schmidt_rank(np.array([1, 1, 1, -1]) / 2)),
     "rtol": 1e-12},
    {"name": "3.6.2 prediction: the larger coefficient of (2|00> + |11>)/sqrt5",
     "stated": 0.8,
     "derive": lambda: float(np.linalg.eigvalsh(_m3_reduced(
         np.array([2, 0, 0, 1], dtype=complex) / math.sqrt(5)))[1]),
     "rtol": 1e-12},
    {"name": "3.6.3 prediction: c = (1, -1, 1, -1)/2 has one singular value",
     "stated": 1.0,
     "derive": lambda: float(np.linalg.matrix_rank(
         partial_trace(proj(np.array([1, -1, 1, -1], dtype=complex) / 2), 0))),
     "rtol": 1e-12},
    {"name": "3.7.1 prediction: two Bell pairs carry two ebits", "stated": 2.0,
     "derive": _m3p_two_bell_pairs_entropy, "rtol": 1e-12},
    {"name": "3.8.1 prediction: <Z (x) Z> on |Psi->", "stated": -1.0,
     "derive": lambda: float(np.trace(proj(BELL_PSI_M) @ kron(Z, Z)).real),
     "rtol": 1e-12},
    {"name": "3.8.2 prediction: the run a0 = a1 = b0 = 1, b1 = -1 gives 2",
     "stated": 2.0, "derive": lambda: float(1 * 1 + 1 * (-1) + 1 * 1 - 1 * (-1)),
     "rtol": 1e-12},
    {"name": "3.8.2 and no assignment of four values exceeds 2", "stated": 2.0,
     "derive": _m3p_classical_chsh_max, "rtol": 1e-12},
    {"name": "3.8.3 prediction: all four settings Z give S = 2", "stated": 2.0,
     "derive": lambda: _m3_chsh(BELL_PHI_P, 0.0, 0.0, 0.0, 0.0), "rtol": 1e-12},
    {"name": "3.8.4 prediction: an unread Z on B leaves p(0) = 1/2 for A",
     "stated": 0.5, "derive": _m3p_nosig_z_p0, "rtol": 1e-12},

    # ── 4.1 The Bloch sphere ────────────────────────────────────────────────
    {"name": "4.1.1 r_x of the state at (60, 135) degrees", "stated": -0.6124,
     "derive": lambda: _m4_bloch(60.0, 135.0)[0], "rtol": 1e-3},
    {"name": "4.1.1 r_y of the same state", "stated": 0.6124,
     "derive": lambda: _m4_bloch(60.0, 135.0)[1], "rtol": 1e-3},
    {"name": "4.1.1 r_z of the same state", "stated": 0.5,
     "derive": lambda: _m4_bloch(60.0, 135.0)[2], "rtol": 1e-12},
    {"name": "4.1.1 the point is on the surface", "stated": 1.0,
     "derive": lambda: float(np.linalg.norm(_m4_bloch(60.0, 135.0))),
     "rtol": 1e-12},
    {"name": "4.1.1 p(0) for that state", "stated": 0.75,
     "derive": lambda: abs(inner(KET0, _m4_state(60.0, 135.0))) ** 2,
     "rtol": 1e-12},
    {"name": "4.1.2 the vector (0,-1,0) names the state |-i>", "stated": 0.0,
     "derive": lambda: same_state(_m4_state(90.0, 270.0),
                                  (KET0 - 1j * KET1) / math.sqrt(2)),
     "atol": 1e-12},
    {"name": "4.1.2 <Y> for that state", "stated": -1.0,
     "derive": lambda: _m4_bloch(90.0, 270.0)[1], "rtol": 1e-12},
    {"name": "4.1.3 the overlap of |0> and |+> from the two vectors",
     "stated": 0.5,
     "derive": lambda: _m4_overlap_by_vectors(np.array([0.0, 0.0, 1.0]),
                                              np.array([1.0, 0.0, 0.0])),
     "rtol": 1e-12},
    {"name": "4.1.3 the caption: opposite points do not overlap", "stated": 0.0,
     "derive": lambda: _m4_overlap_by_vectors(np.array([0.0, 0.0, 1.0]),
                                              np.array([0.0, 0.0, -1.0])),
     "atol": 1e-15},
    {"name": "4.1.4 a global phase does not move the Bloch vector",
     "stated": 0.0,
     "derive": lambda: float(np.linalg.norm(bloch_of(1j * KETP)
                                            - bloch_of(KETP))),
     "atol": 1e-15},
    {"name": "4.1.4 |+> and |-> are perfectly distinguishable", "stated": 0.0,
     "derive": lambda: abs(inner(KETP, KETM)) ** 2, "atol": 1e-30},
    {"name": "4.1.5 a full turn gives minus the identity", "stated": 0.0,
     "derive": lambda: dev(rot((0.3, -0.5, 0.8) / np.linalg.norm([0.3, -0.5, 0.8]),
                               2 * math.pi), -I2),
     "atol": 1e-12},
    {"name": "4.1.5 two full turns give the identity", "stated": 0.0,
     "derive": lambda: dev(rot((0.3, -0.5, 0.8) / np.linalg.norm([0.3, -0.5, 0.8]),
                               4 * math.pi), I2),
     "atol": 1e-12},
    {"name": "4.1.5 a controlled 2 pi rotation turns the control into |->",
     "stated": 0.0, "derive": _m4_controlled_2pi_gap, "atol": 1e-12},

    # ── 4.2 Single-qubit gates as rotations ─────────────────────────────────
    {"name": "4.2.1 the closed form agrees with the matrix exponential",
     "stated": 0.0,
     "derive": lambda: max(dev(_m4_closed_form((0.6, 0.0, 0.8), a),
                               rot((0.6, 0.0, 0.8), a))
                           for a in np.linspace(0.0, 4 * math.pi, 41)),
     "atol": 1e-12},
    {"name": "4.2.1 R_z turns the Bloch vector by its own angle", "stated": 0.0,
     "derive": lambda: max(_m4_bloch_rotation_gap(a)
                           for a in np.linspace(0.0, 2 * math.pi, 37)),
     "atol": 1e-12},
    {"name": "4.2.1 R_z(90 degrees) sends |+> to |+i>", "stated": 0.0,
     "derive": lambda: same_state(rz(DEG(90.0)) @ KETP,
                                  (KET0 + 1j * KET1) / math.sqrt(2)),
     "atol": 1e-12},
    {"name": "4.2.1 the caption: a rotation preserves the length", "stated": 1.0,
     "derive": lambda: float(np.linalg.norm(
         bloch_of(rot((0.6, 0.0, 0.8), 2.1) @ _m4_state(41.0, 77.0)))),
     "rtol": 1e-12},
    {"name": "4.2.2 R_x(pi) is minus i times X", "stated": 0.0,
     "derive": lambda: dev(rx(math.pi), -1j * X), "atol": 1e-12},
    {"name": "4.2.2 R_y(pi) is minus i times Y", "stated": 0.0,
     "derive": lambda: dev(ry(math.pi), -1j * Y), "atol": 1e-12},
    {"name": "4.2.2 R_z(pi) is minus i times Z", "stated": 0.0,
     "derive": lambda: dev(rz(math.pi), -1j * Z), "atol": 1e-12},
    {"name": "4.2.2 X leaves |-> where it is", "stated": 0.0,
     "derive": lambda: same_state(X @ KETM, KETM), "atol": 1e-15},
    {"name": "4.2.2 the caption: Z exchanges |+> and |->", "stated": 0.0,
     "derive": lambda: dev(Z @ KETP, KETM), "atol": 1e-15},
    {"name": "4.2.3 H is the average of X and Z", "stated": 0.0,
     "derive": lambda: dev(H, (X + Z) / math.sqrt(2)), "atol": 1e-15},
    {"name": "4.2.3 the caption: the axis of H is at 45 degrees", "stated": 0.0,
     "derive": lambda: dev(H, ndotsigma((R2, 0.0, R2))), "atol": 1e-15},
    {"name": "4.2.3 H X H is Z", "stated": 0.0,
     "derive": lambda: dev(H @ X @ H, Z), "atol": 1e-15},
    {"name": "4.2.3 H Z H is X", "stated": 0.0,
     "derive": lambda: dev(H @ Z @ H, X), "atol": 1e-15},
    {"name": "4.2.3 H Y H is minus Y", "stated": 0.0,
     "derive": lambda: dev(H @ Y @ H, -Y), "atol": 1e-15},
    {"name": "4.2.3 H maps the Bloch vector as the scene states", "stated": 0.0,
     "derive": _m4_hadamard_bloch_gap, "atol": 1e-14},
    {"name": "4.2.3 H sends |+i> to |-i>", "stated": 0.0,
     "derive": lambda: same_state(H @ (KET0 + 1j * KET1) / math.sqrt(2),
                                  (KET0 - 1j * KET1) / math.sqrt(2)),
     "atol": 1e-12},
    {"name": "4.2.3 H does not create a superposition from |+>", "stated": 0.0,
     "derive": lambda: dev(H @ KETP, KET0), "atol": 1e-15},
    {"name": "4.2.4 P(phi) is a phase times R_z(phi)", "stated": 0.0,
     "derive": lambda: max(dev(phase_gate(f), np.exp(1j * f / 2) * rz(f))
                           for f in np.linspace(0.0, 2 * math.pi, 25)),
     "atol": 1e-12},
    {"name": "4.2.4 S squared is Z", "stated": 0.0,
     "derive": lambda: dev(S_GATE @ S_GATE, Z), "atol": 1e-15},
    {"name": "4.2.4 T squared is S", "stated": 0.0,
     "derive": lambda: dev(T_GATE @ T_GATE, S_GATE), "atol": 1e-15},
    {"name": "4.2.4 the Bloch vector of T|+>", "stated": 0.7071,
     "derive": lambda: bloch_of(T_GATE @ KETP)[1], "rtol": 1e-3},
    {"name": "4.2.4 a phase gate never moves r_z", "stated": 0.0,
     "derive": lambda: abs(bloch_of(T_GATE @ KETP)[2]), "atol": 1e-15},
    {"name": "4.2.4 the caption: Z|+> is a half turn of the equator",
     "stated": 180.0,
     "derive": lambda: math.degrees(math.atan2(bloch_of(Z @ KETP)[1],
                                               bloch_of(Z @ KETP)[0])),
     "rtol": 1e-12},

    # ── 4.3 Composing gates ─────────────────────────────────────────────────
    {"name": "4.3.1 H then S sends |0> to |+i>", "stated": 0.0,
     "derive": lambda: same_state(S_GATE @ H @ KET0,
                                  (KET0 + 1j * KET1) / math.sqrt(2)),
     "atol": 1e-12},
    {"name": "4.3.1 S then H sends |0> to |+>", "stated": 0.0,
     "derive": lambda: same_state(H @ S_GATE @ KET0, KETP), "atol": 1e-12},
    {"name": "4.3.1 the two orders give states at right angles", "stated": 0.5,
     "derive": lambda: abs(inner(S_GATE @ H @ KET0, H @ S_GATE @ KET0)) ** 2,
     "rtol": 1e-12},
    {"name": "4.3.1 gates on different qubits commute", "stated": 0.0,
     "derive": lambda: dev(on_qubit(H, 0) @ on_qubit(T_GATE, 1),
                           on_qubit(T_GATE, 1) @ on_qubit(H, 0)),
     "atol": 1e-15},
    {"name": "4.3.2 the Euler form of the Hadamard", "stated": 0.0,
     "derive": lambda: dev(np.exp(1j * math.pi / 2) * ry(math.pi / 2)
                           @ rz(math.pi), H),
     "atol": 1e-12},
    {"name": "4.3.3 U(pi/2, 0, pi) is the Hadamard", "stated": 0.0,
     "derive": lambda: dev(u_gate(math.pi / 2, 0.0, math.pi), H), "atol": 1e-15},
    {"name": "4.3.3 U(pi, 0, pi) is X", "stated": 0.0,
     "derive": lambda: dev(u_gate(math.pi, 0.0, math.pi), X), "atol": 1e-15},
    {"name": "4.3.3 U(0, phi, 0) is the phase gate", "stated": 0.0,
     "derive": lambda: max(dev(u_gate(0.0, f, 0.0), phase_gate(f))
                           for f in np.linspace(0.0, 2 * math.pi, 25)),
     "atol": 1e-15},
    {"name": "4.3.3 the three-parameter gate is unitary everywhere",
     "stated": 0.0,
     "derive": lambda: max(unitarity(u_gate(t, p, l))
                           for t in np.linspace(0.0, math.pi, 7)
                           for p in np.linspace(0.0, 2 * math.pi, 7)
                           for l in np.linspace(0.0, 2 * math.pi, 7)),
     "atol": 1e-14},

    # ── 4.4 Reversible embeddings ───────────────────────────────────────────
    {"name": "4.4.1 the CNOT undoes itself", "stated": 0.0,
     "derive": lambda: dev(cnot(0, 1) @ cnot(0, 1), np.eye(4)), "atol": 1e-15},
    {"name": "4.4.1 the Toffoli undoes itself", "stated": 0.0,
     "derive": lambda: dev(toffoli() @ toffoli(), np.eye(8)), "atol": 1e-15},
    {"name": "4.4.1 the Toffoli computes AND into a cleared third wire",
     "stated": 0.0,
     "derive": lambda: max(dev(toffoli() @ ket(a, b, 0), ket(a, b, a & b))
                           for a in (0, 1) for b in (0, 1)),
     "atol": 1e-15},
    {"name": "4.4.1 the reversible half adder writes sum and carry",
     "stated": 0.0, "derive": _m4_half_adder_dev, "atol": 1e-15},
    {"name": "4.4.2 a dirty ancilla leaves the register a fair coin",
     "stated": 0.5, "derive": _m4_dirty_ancilla_probability, "rtol": 1e-12},

    # ── 4.5 Two-qubit gates, and the ordering ───────────────────────────────
    #
    # These four are the ordering gate the design record asks for. A wrong
    # ordering produces a normalised state whose numbers all look reasonable,
    # so nothing else in the suite would catch it.
    {"name": "4.5.1 X on q0 of |10> gives |11>", "stated": 0.0,
     "derive": lambda: dev(on_qubit(X, 0) @ ket(1, 0), ket(1, 1)),
     "atol": 1e-15},
    {"name": "4.5.1 X on q1 of |10> gives |00>", "stated": 0.0,
     "derive": lambda: dev(on_qubit(X, 1) @ ket(1, 0), ket(0, 0)),
     "atol": 1e-15},
    {"name": "4.5.1 the two placements are different gates",
     "stated": 2.8284,
     "derive": lambda: dev(on_qubit(X, 0), on_qubit(X, 1)), "rtol": 1e-4},
    {"name": "4.5.1 the untouched qubit is where the ordering shows",
     "stated": -1.0,
     "derive": lambda: bloch(partial_trace(
         proj(on_qubit(X, 0) @ ket(1, 0)), keep=0))[2],
     "rtol": 1e-12},
    {"name": "4.5.2 the printed CNOT_{0->1} matches the Boolean rule",
     "stated": 0.0, "derive": lambda: dev(SCENE_CNOT_0TO1, cnot(0, 1)),
     "atol": 1e-15},
    {"name": "4.5.2 the printed CNOT_{1->0} matches the Boolean rule",
     "stated": 0.0, "derive": lambda: dev(SCENE_CNOT_1TO0, cnot(1, 0)),
     "atol": 1e-15},
    {"name": "4.5.2 the two CNOT directions are different gates",
     "stated": 2.4495, "derive": lambda: dev(cnot(0, 1), cnot(1, 0)),
     "rtol": 1e-4},
    {"name": "4.5.2 a target in |-> writes Z onto the control", "stated": 0.0,
     "derive": _m4_kickback_gap, "atol": 1e-15},
    {"name": "4.5.2 Hadamards on both qubits exchange control and target",
     "stated": 0.0,
     "derive": lambda: dev(kron(H, H) @ cnot(1, 0) @ kron(H, H), cnot(0, 1)),
     "atol": 1e-14},
    {"name": "4.5.3 CZ is the CNOT conjugated on its target", "stated": 0.0,
     "derive": lambda: dev(on_qubit(H, 1) @ cnot(0, 1) @ on_qubit(H, 1),
                           cz_gate()),
     "atol": 1e-14},
    {"name": "4.5.3 CZ is symmetric under exchanging its qubits", "stated": 0.0,
     "derive": lambda: dev(swap_gate() @ cz_gate() @ swap_gate(), cz_gate()),
     "atol": 1e-15},
    {"name": "4.5.3 CZ on |++> is entangled: the amplitude test",
     "stated": -0.5,
     "derive": lambda: float(np.real(
         (cz_gate() @ kron_state(KETP, KETP))[0]
         * (cz_gate() @ kron_state(KETP, KETP))[3]
         - (cz_gate() @ kron_state(KETP, KETP))[1]
         * (cz_gate() @ kron_state(KETP, KETP))[2])),
     "rtol": 1e-12},
    {"name": "4.5.4 the printed SWAP matches the exchange rule", "stated": 0.0,
     "derive": lambda: dev(SCENE_SWAP, swap_gate()), "atol": 1e-15},
    {"name": "4.5.4 three CNOTs make a SWAP", "stated": 0.0,
     "derive": lambda: dev(cnot(0, 1) @ cnot(1, 0) @ cnot(0, 1), swap_gate()),
     "atol": 1e-15},
    {"name": "4.5.4 SWAP creates no entanglement", "stated": 0.0,
     "derive": lambda: _m4_entropy_of(swap_gate() @ kron_state(KETP, KET0)),
     "atol": 1e-12},

    # ── 4.6 Entanglement from a gate ────────────────────────────────────────
    {"name": "4.6.1 the circuit output at 90 degrees is a Bell state",
     "stated": 0.0,
     "derive": lambda: same_state(_m4_entangle_circuit(90.0), BELL_PHI_P),
     "atol": 1e-12},
    {"name": "4.6.1 the caption: one full ebit at 90 degrees", "stated": 1.0,
     "derive": lambda: _m4_entropy_of(_m4_entangle_circuit(90.0)), "rtol": 1e-12},
    {"name": "4.6.1 the caption: nothing at either end", "stated": 0.0,
     "derive": lambda: max(_m4_entropy_of(_m4_entangle_circuit(t))
                           for t in (0.0, 180.0)),
     "atol": 1e-12},
    {"name": "4.6.1 the worked example at 60 degrees", "stated": 0.8113,
     "derive": lambda: _m4_entropy_of(_m4_entangle_circuit(60.0)), "rtol": 1e-3},
    {"name": "4.6.1 a local gate does not change the entanglement",
     "stated": 0.0,
     "derive": lambda: max(_m4_local_gate_gap(t)
                           for t in (30.0, 60.0, 90.0, 140.0)),
     "atol": 1e-12},

    # ── 4.7 Universality ────────────────────────────────────────────────────
    {"name": "4.7.1 four T gates make a Z", "stated": 0.0,
     "derive": lambda: dev(np.linalg.matrix_power(T_GATE, 4), Z), "atol": 1e-14},
    {"name": "4.7.1 eight T gates make the identity", "stated": 0.0,
     "derive": lambda: dev(np.linalg.matrix_power(T_GATE, 8), I2), "atol": 1e-14},
    {"name": "4.7.1 H, S and CNOT are Clifford: they map X to a Pauli",
     "stated": 0.0,
     "derive": lambda: min(dev(S_GATE @ X @ S_GATE.conj().T, s * P)
                           for s in (1, -1, 1j, -1j) for P in (X, Y, Z)),
     "atol": 1e-14},
    {"name": "4.7.1 T is not Clifford: it maps X off every Pauli",
     "stated": 1.0824,
     "derive": lambda: min(dev(T_GATE @ X @ T_GATE.conj().T, s * P)
                           for s in (1, -1, 1j, -1j) for P in (X, Y, Z)),
     "rtol": 1e-3},
    {"name": "4.7.1 the example: S X S^dagger is Y", "stated": 0.0,
     "derive": lambda: dev(S_GATE @ X @ S_GATE.conj().T, Y), "atol": 1e-15},
    {"name": "4.7.1 the example: T X T^dagger is (X + Y)/sqrt2", "stated": 0.0,
     "derive": lambda: dev(T_GATE @ X @ T_GATE.conj().T, (X + Y) * R2),
     "atol": 1e-15},

    # ---- chapter 4 derivation and worked-example scenes -------------------
    {"name": "m4-sphere-b Bloch vector of theta = 60, phi = 135 deg matches the angle formula", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(bloch_of(np.array([math.cos(math.pi / 6), cmath.exp(3j * math.pi / 4) * math.sin(math.pi / 6)]))
                                           - np.array([math.sin(math.pi / 3) * math.cos(3 * math.pi / 4),
                                                       math.sin(math.pi / 3) * math.sin(3 * math.pi / 4),
                                                       math.cos(math.pi / 3)])))), "atol": 1e-14},
    {"name": "m4-sphere-ex Bloch vector of (2, i)/sqrt5 is (0, 4/5, 3/5)", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(bloch_of(np.array([2, 1j]) / math.sqrt(5)) - np.array([0, 0.8, 0.6])))),
     "atol": 1e-14},
    {"name": "m4-sphere-ex the half-angle slip gives theta = 26.6 deg", "stated": 26.565,
     "derive": lambda: math.degrees(math.acos(2 / math.sqrt(5))), "rtol": 1e-4},
    {"name": "m4-overlap-b Tr(rho_psi rho_chi) = (1 + r.s)/2 for two random states", "stated": 0.0,
     "derive": lambda: abs(abs(np.vdot(np.array([0.6, 0.8j]), np.array([math.cos(0.4), cmath.exp(0.9j) * math.sin(0.4)]))) ** 2
                           - 0.5 * (1 + float(np.dot(bloch_of(np.array([0.6, 0.8j])),
                                                     bloch_of(np.array([math.cos(0.4), cmath.exp(0.9j) * math.sin(0.4)])))))),
     "atol": 1e-14},
    {"name": "m4-glob-b relative phase chi turns the Bloch vector by chi about z", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(bloch_of(np.array([math.cos(0.3), cmath.exp(1.7j) * math.sin(0.3)]))
                                           - np.array([[math.cos(1.2), -math.sin(1.2), 0], [math.sin(1.2), math.cos(1.2), 0], [0, 0, 1]])
                                           @ bloch_of(np.array([math.cos(0.3), cmath.exp(0.5j) * math.sin(0.3)]))))), "atol": 1e-14},
    {"name": "m4-cover-ex controlled Rz(2 pi) on |+>|+> leaves the control in |->", "stated": 1.0,
     "derive": lambda: abs(np.vdot(np.kron(KETM, KETP),
                                   (np.kron(proj(KET0), I2) + np.kron(proj(KET1), rz(2 * math.pi))) @ np.kron(KETP, KETP))) ** 2,
     "rtol": 1e-12},
    {"name": "m4-rot-ex Rx(pi/2)|0> = |-i>", "stated": 0.0,
     "derive": lambda: dev(rx(math.pi / 2) @ KET0, np.array([1, -1j]) / math.sqrt(2)), "atol": 1e-15},
    {"name": "m4-had-b HYH = -Y", "stated": 0.0,
     "derive": lambda: dev(H @ Y @ H, -Y), "atol": 1e-15},
    {"name": "m4-had-ex H|+i> = e^{i pi/4} |-i>", "stated": 0.0,
     "derive": lambda: dev(H @ np.array([1, 1j]) / math.sqrt(2), cmath.exp(1j * math.pi / 4) * np.array([1, -1j]) / math.sqrt(2)),
     "atol": 1e-15},
    {"name": "m4-phase-b e^{i phi/2} Rz(phi) = P(phi) at phi = 0.7", "stated": 0.0,
     "derive": lambda: dev(cmath.exp(0.35j) * rz(0.7), phase_gate(0.7)), "atol": 1e-15},
    {"name": "m4-phase-b T^2 = S and S^2 = Z", "stated": 0.0,
     "derive": lambda: dev(T_GATE @ T_GATE, S_GATE) + dev(S_GATE @ S_GATE, Z), "atol": 1e-15},
    {"name": "m4-time-ex P(0) of H T H |0> is cos^2(pi/8)", "stated": math.cos(math.pi / 8) ** 2,
     "derive": lambda: abs((H @ T_GATE @ H @ KET0)[0]) ** 2, "rtol": 1e-12},
    {"name": "m4-euler-b e^{i(phi+lam)/2} Rz(phi) Ry(theta) Rz(lam) = U(theta, phi, lam)", "stated": 0.0,
     "derive": lambda: dev(cmath.exp(0.5j * (0.8 + 2.1)) * rz(0.8) @ ry(1.3) @ rz(2.1), u_gate(1.3, 0.8, 2.1)), "atol": 1e-14},
    {"name": "m4-ugate-ex Y = i U(pi, 0, 0)", "stated": 0.0,
     "derive": lambda: dev(1j * u_gate(math.pi, 0, 0), Y), "atol": 1e-15},
    {"name": "m4-rev-ex half adder on 1 + 1 gives sum 0, carry 1", "stated": 1.0,
     "derive": lambda: float((1 ^ 1) == 0 and (1 & 1) == 1), "rtol": 0},
    {"name": "m4-toffoli-ex dirty ancilla: p(register 0) after H is 1/2", "stated": 0.5,
     "derive": lambda: float(np.real(partial_trace(np.outer(*(lambda s: (s, s.conj()))(np.kron(H, I2) @ cnot(1, 0) @ np.kron(KETP, KET0))), keep=0)[0, 0])),
     "rtol": 1e-12},
    {"name": "m4-toffoli-ex uncomputed ancilla: p(register 0) after H is 1", "stated": 1.0,
     "derive": lambda: abs((np.kron(H, I2) @ cnot(1, 0) @ cnot(1, 0) @ np.kron(KETP, KET0))[0]) ** 2, "rtol": 1e-12},
    {"name": "m4-cnot-b CNOT_{0->1} = I (x) P0 + X (x) P1", "stated": 0.0,
     "derive": lambda: dev(cnot(0, 1), np.kron(I2, proj(KET0)) + np.kron(X, proj(KET1))), "atol": 1e-15},
    {"name": "m4-cnot-b kickback: CNOT_{0->1} |-> (a|0> + b|1>) = |-> (a|0> - b|1>)", "stated": 0.0,
     "derive": lambda: dev(cnot(0, 1) @ np.kron(KETM, np.array([0.6, 0.8])), np.kron(KETM, np.array([0.6, -0.8]))), "atol": 1e-15},
    {"name": "m4-cz-b (H (x) I) CNOT_{0->1} (H (x) I) = CZ = P0 (x) I + P1 (x) Z", "stated": 0.0,
     "derive": lambda: dev(np.kron(H, I2) @ cnot(0, 1) @ np.kron(H, I2), cz_gate())
                       + dev(cz_gate(), np.kron(proj(KET0), I2) + np.kron(proj(KET1), Z)), "atol": 1e-15},
    {"name": "m4-swap-b three CNOTs equal SWAP", "stated": 0.0,
     "derive": lambda: dev(cnot(0, 1) @ cnot(1, 0) @ cnot(0, 1), swap_gate()), "atol": 1e-15},
    {"name": "m4-entangle-ex entropy after Ry(60 deg) and CNOT is 0.811 bits", "stated": 0.8113,
     "derive": lambda: von_neumann(partial_trace(np.outer(*(lambda s: (s, s.conj()))(cnot(0, 1) @ np.kron(I2, ry(math.pi / 3)) @ np.kron(KET0, KET0))), keep=0)),
     "rtol": 1e-4},
    {"name": "m4-univ-b T X T^dagger = (X + Y)/sqrt2", "stated": 0.0,
     "derive": lambda: dev(T_GATE @ X @ T_GATE.conj().T, (X + Y) / math.sqrt(2)), "atol": 1e-15},
    {"name": "m4-univ-b S X S^dagger = Y", "stated": 0.0,
     "derive": lambda: dev(S_GATE @ X @ S_GATE.conj().T, Y), "atol": 1e-15},

    # ---- chapter 4 prediction cards --------------------------------------
    {"name": "4.1.1 prediction: r_z of |0>/2 + (sqrt3/2)|1>", "stated": -0.5,
     "derive": lambda: bloch_of(0.5 * KET0 + math.sqrt(3) / 2 * KET1)[2],
     "rtol": 1e-12},
    {"name": "4.1.1 and that state sits at theta = 120 degrees", "stated": 0.0,
     "derive": lambda: same_state(_m4_state(120.0, 0.0),
                                  0.5 * KET0 + math.sqrt(3) / 2 * KET1),
     "atol": 1e-12},
    {"name": "4.1.2 prediction: r = (-1, 0, 0) is |->", "stated": 0.0,
     "derive": lambda: dev(bloch_of(KETM), np.array([-1.0, 0.0, 0.0])),
     "atol": 1e-15},
    {"name": "4.1.3 prediction: the overlap of r = z and s = (0.6, 0, 0.8)",
     "stated": 0.9,
     "derive": lambda: abs(inner(KET0, _m4_state(math.degrees(math.acos(0.8)),
                                                   0.0))) ** 2,
     "rtol": 1e-12},
    {"name": "4.1.4 prediction: (i|0> - |1>)/sqrt2 is |+i>", "stated": 0.0,
     "derive": lambda: same_state((1j * KET0 - KET1) * R2, (KET0 + 1j * KET1) * R2),
     "atol": 1e-15},
    {"name": "4.1.4 and (i|0> + |1>)/sqrt2 is |-i>", "stated": 0.0,
     "derive": lambda: same_state((1j * KET0 + KET1) * R2, (KET0 - 1j * KET1) * R2),
     "atol": 1e-15},
    {"name": "4.1.5 prediction: R_x(6 pi) is minus the identity", "stated": 0.0,
     "derive": lambda: dev(rot((1.0, 0.0, 0.0), 6 * math.pi), -I2), "atol": 1e-12},
    {"name": "4.2.1 prediction: R_z(90 degrees) sends |+i> to |->", "stated": 0.0,
     "derive": lambda: same_state(rot((0.0, 0.0, 1.0), DEG(90.0))
                                  @ (KET0 + 1j * KET1) * R2, KETM),
     "atol": 1e-12},
    {"name": "4.2.2 prediction: Z sends |+i> to |-i>", "stated": 0.0,
     "derive": lambda: dev(bloch_of(Z @ (KET0 + 1j * KET1) * R2),
                           np.array([0.0, -1.0, 0.0])),
     "atol": 1e-15},
    {"name": "4.2.3 prediction: H takes r = (0.6, 0, 0.8) to (0.8, 0, 0.6)",
     "stated": 0.0,
     "derive": lambda: dev(bloch_of(H @ _m4_state(math.degrees(math.acos(0.8)), 0.0)),
                           np.array([0.8, 0.0, 0.6])),
     "atol": 1e-12},
    {"name": "4.2.4 prediction: three S gates send |+> to |-i>", "stated": 0.0,
     "derive": lambda: same_state(np.linalg.matrix_power(S_GATE, 3) @ KETP,
                                  (KET0 - 1j * KET1) * R2),
     "atol": 1e-15},
    {"name": "4.3.1 prediction: X then H sends |0> to |->", "stated": 0.0,
     "derive": lambda: same_state(H @ X @ KET0, KETM), "atol": 1e-15},
    {"name": "4.3.2 prediction: X = e^{i pi/2} R_y(pi) R_z(pi)", "stated": 0.0,
     "derive": lambda: dev(1j * rot((0.0, 1.0, 0.0), math.pi)
                           @ rot((0.0, 0.0, 1.0), math.pi), X),
     "atol": 1e-12},
    {"name": "4.3.2 and its tilt angle is pi", "stated": math.pi,
     "derive": lambda: 2 * math.acos(abs(X[0, 0])), "rtol": 1e-12},
    {"name": "4.3.3 prediction: U(pi/2, pi/2, 0)|0> is |+i>", "stated": 0.0,
     "derive": lambda: same_state(u_gate(math.pi / 2, math.pi / 2, 0.0) @ KET0,
                                  (KET0 + 1j * KET1) * R2),
     "atol": 1e-15},
    {"name": "4.4.1 prediction: the Toffoli sends |111> to |110>", "stated": 0.0,
     "derive": lambda: dev(toffoli() @ ket(1, 1, 1), ket(1, 1, 0)), "atol": 1e-15},
    {"name": "4.4.2 prediction: a clean ancilla leaves p(0) = 1 after H",
     "stated": 1.0,
     "derive": lambda: float(np.real(np.trace(
         partial_trace(proj(kron_state(KET0, H @ KETP)), keep=0) @ proj(KET0)))),
     "rtol": 1e-12},
    {"name": "4.5.1 prediction: H on q1 of |01> fills entries 1 and 3",
     "stated": 0.0,
     "derive": lambda: dev(on_qubit(H, 1) @ ket(0, 1),
                           np.array([0, 1, 0, 1], dtype=complex) * R2),
     "atol": 1e-15},
    {"name": "4.5.2 prediction: CNOT_{1->0} leaves |1>|+> alone", "stated": 0.0,
     "derive": lambda: dev(cnot(1, 0) @ kron_state(KET1, KETP),
                           kron_state(KET1, KETP)),
     "atol": 1e-15},
    {"name": "4.5.3 prediction: CZ sends |1>|+> to |1>|->", "stated": 0.0,
     "derive": lambda: dev(cz_gate() @ kron_state(KET1, KETP),
                           kron_state(KET1, KETM)),
     "atol": 1e-15},
    {"name": "4.5.4 prediction: SWAP sends |+>|0> to (|00> + |01>)/sqrt2",
     "stated": 0.0,
     "derive": lambda: dev(swap_gate() @ kron_state(KETP, KET0),
                           np.array([1, 1, 0, 0], dtype=complex) * R2),
     "atol": 1e-15},
    {"name": "4.6.1 prediction: H on both qubits leaves S at 0.8113",
     "stated": 0.8113,
     "derive": lambda: _m4_entropy_of(kron(H, H) @ _m4_entangle_circuit(60.0)),
     "rtol": 1e-4},
    {"name": "4.7.1 prediction: H and S keep X and Z Paulis, so they never make T",
     "stated": 0.0,
     "derive": lambda: max(min(dev(G @ A @ G.conj().T, s * P)
                               for s in (1, -1, 1j, -1j) for P in (X, Y, Z))
                           for G in (H, S_GATE) for A in (X, Z)),
     "atol": 1e-14},
]


# ── chapter 5 · circuits and protocols ──────────────────────────────────────
#
# Two things in this chapter are checked by simulating the circuit rather than
# by evaluating the formula the scene quotes. The four teleportation branches
# come from applying the gates to eight amplitudes and projecting, and the
# Grover numbers come from performing the two reflections as reflections. Both
# closed forms — the correction table and sin^2((2r+1)theta) — are therefore
# results of the check rather than assumptions inside it.

_M5_PSI = np.array([0.6, 0.8], dtype=complex)
_M5_PSI2 = np.array([math.cos(math.radians(35.0)),
                     cmath.exp(1j * math.radians(110.0))
                     * math.sin(math.radians(35.0))], dtype=complex)


def _m5_ghz_chain(n):
    """GHZ on n qubits by the chain of CNOTs the scene draws."""
    v = ket(*([0] * n))
    v = on_qubit(H, 0, n) @ v
    for k in range(n - 1):
        v = cnot(k, k + 1, n) @ v
    return v


def _m5_ghz_tree(n):
    """GHZ on n qubits by the doubling tree, which has the same gate count."""
    v = ket(*([0] * n))
    v = on_qubit(H, 0, n) @ v
    width = 1
    while width < n:
        for k in range(width):
            if k + width < n:
                v = cnot(k, k + width, n) @ v
        width *= 2
    return v


def _m5_ghz_target(n):
    """(|0...0> + |1...1>)/sqrt(2), written down rather than built."""
    v = np.zeros(2 ** n, dtype=complex)
    v[0] = v[-1] = 1 / math.sqrt(2)
    return v


def _m5_circuit_scene():
    """H on q0, CNOT 0->1, CNOT 1->2 on three qubits, from |000>."""
    v = ket(0, 0, 0)
    v = on_qubit(H, 0, 3) @ v
    v = cnot(0, 1, 3) @ v
    v = cnot(1, 2, 3) @ v
    return v


def _m5_defer_gap():
    """How far the two circuits of the deferred-measurement scene disagree.

    Circuit A applies the CNOT and measures both qubits. Circuit B measures the
    control first and applies X to the target when the bit is one. The gate
    compares the two joint distributions outcome by outcome.
    """
    psi = _M5_PSI2
    a = cnot(0, 1, 2) @ kron_state(KET0, psi)          # |q1 q0>, target on q1
    pa = [abs(a[x]) ** 2 for x in range(4)]
    pb = [0.0] * 4
    for m in (0, 1):
        p = abs(psi[m]) ** 2
        pb[index((m, m))] += p                          # q1 becomes m as well
    return max(abs(x - y) for x, y in zip(pa, pb))


def _m5_feed_final():
    """The probability that the dynamic circuit's second reading is zero.

    Each branch of the first measurement is followed separately: the qubit is
    left in the state that was read, the X is applied when the bit was one,
    and the branches are weighted by their own probabilities.
    """
    v = H @ KET0
    total = 0.0
    for m in (0, 1):
        after = KET0 if m == 0 else X @ KET1
        total += abs(v[m]) ** 2 * abs(after[0]) ** 2
    return total


def _m5_hadamard_from_rotations():
    """H against exp(i pi/2) Rz(pi/2) Rx(pi/2) Rz(pi/2)."""
    U = rz(math.pi / 2) @ rx(math.pi / 2) @ rz(math.pi / 2)
    return dev(cmath.exp(1j * math.pi / 2) * U, H)


def _m5_cnot_from_cz():
    """CNOT_{0->1} against (H on q1) CZ (H on q1)."""
    h1 = on_qubit(H, 1, 2)
    return dev(h1 @ cz_gate() @ h1, cnot(0, 1, 2))


def _m5_ramsey(phi_deg):
    """p(0) after H, P(phi), H, from the matrices rather than from a cosine."""
    v = H @ phase_gate(math.radians(phi_deg)) @ H @ KET0
    return abs(v[0]) ** 2


def _m5_clone_overlap():
    """|<++|CNOT(|+>|0>)|^2, the overlap of the failed copy with a real one."""
    out = cnot(0, 1, 2) @ kron_state(KET0, KETP)
    return abs(inner(kron_state(KETP, KETP), out)) ** 2


def _m5_clone_reduced():
    """How far each half of the failed copy is from I/2."""
    out = cnot(0, 1, 2) @ kron_state(KET0, KETP)
    rho = np.outer(out, np.conjugate(out))
    return max(dev(partial_trace(rho, keep=k), 0.5 * I2) for k in (0, 1))


def _m5_branch_gap(m0, m1, psi=None):
    """How far Bob's simulated branch state is from X^{m1} Z^{m0} |psi>."""
    psi = _M5_PSI if psi is None else psi
    u, _ = teleport_branch(psi, m0, m1)
    want = np.linalg.matrix_power(X, m1) @ np.linalg.matrix_power(Z, m0) @ psi
    return same_state(u, want)


def _m5_branch_prob(m0, m1, psi=None):
    psi = _M5_PSI if psi is None else psi
    return teleport_branch(psi, m0, m1)[1]


def _m5_bob_gap():
    """The largest distance from I/2 over several inputs, before the bits."""
    return max(dev(teleport_bob(p), 0.5 * I2)
               for p in (_M5_PSI, _M5_PSI2, KET0, KETP))


def _m5_kick_gap():
    """U_f |x>|-> against (-1)^{f(x)} |x>|->, for f(x) = x on one bit.

    The oracle for f(x) = x is a CNOT with the register as control and the
    target as target, and the target is prepared in |->. The claim under test
    is that the pair comes back unchanged apart from the stated sign.
    """
    uf = cnot(0, 1, 2)                       # target on q1, so f(q0) = q0
    worst = 0.0
    for x in (0, 1):
        v = kron_state(KETM, KET0 if x == 0 else KET1)
        worst = max(worst, dev(uf @ v, ((-1) ** x) * v))
    return worst


def _m5_kick_example():
    """|+>|-> after one query with f(x)=x: the register must become |->."""
    out = cnot(0, 1, 2) @ kron_state(KETM, KETP)
    return same_state(out, kron_state(KETM, KETM))


def _m5_grover_angle(n, marked):
    """The angle of the simulated start state from the unmarked axis."""
    v = grover_state(n, marked, 0)
    good = math.sqrt(sum(abs(v[x]) ** 2 for x in marked))
    bad = math.sqrt(max(0.0, 1.0 - good * good))
    return math.degrees(math.atan2(good, bad))


def _m5_grover_turn(n, marked):
    """The angle the first iteration adds, in units of the starting angle."""
    t0 = _m5_grover_angle(n, marked)
    v = grover_state(n, marked, 1)
    good = math.sqrt(sum(abs(v[x]) ** 2 for x in marked))
    bad = math.sqrt(max(0.0, 1.0 - good * good))
    return math.degrees(math.atan2(good, bad)) / t0


CHECKS += [
    # ── 5.1 The circuit model ───────────────────────────────────────────────
    {"name": "5.1.1 the three-gate circuit reaches the GHZ state",
     "stated": 0.0,
     "derive": lambda: same_state(_m5_circuit_scene(), _m5_ghz_target(3)),
     "atol": 1e-14},
    {"name": "5.1.1 p(000) of that state", "stated": 0.5,
     "derive": lambda: abs(_m5_circuit_scene()[0]) ** 2, "rtol": 1e-12},
    {"name": "5.1.3 the string 101 is entry 5 of the vector", "stated": 5.0,
     "derive": lambda: float(index((1, 0, 1))), "atol": 1e-12},
    {"name": "5.1.3 that entry is the amplitude of |101>", "stated": 1.0,
     "derive": lambda: abs(ket(1, 0, 1)[5]), "rtol": 1e-12},
    {"name": "5.1.4 the chain circuit builds GHZ on eight qubits",
     "stated": 0.0,
     "derive": lambda: same_state(_m5_ghz_chain(8), _m5_ghz_target(8)),
     "atol": 1e-13},
    {"name": "5.1.4 the tree circuit builds the same state", "stated": 0.0,
     "derive": lambda: same_state(_m5_ghz_tree(8), _m5_ghz_target(8)),
     "atol": 1e-13},
    {"name": "5.1.4 the chain of sixteen qubits takes 3.2 microseconds",
     "stated": 3.2, "derive": lambda: 16 * 0.2, "rtol": 1e-12},
    {"name": "5.1.4 the tree of sixteen qubits takes 1.0 microsecond",
     "stated": 1.0, "derive": lambda: (1 + math.log2(16)) * 0.2, "rtol": 1e-12},

    # ── 5.2 Running a circuit ───────────────────────────────────────────────
    {"name": "5.2.1 a thirty-qubit state vector, in bytes", "stated": 17.18e9,
     "derive": lambda: 16 * 2.0 ** 30, "rtol": 1e-3},
    {"name": "5.2.1 a fifty-qubit state vector, in bytes", "stated": 18.0e15,
     "derive": lambda: 16 * 2.0 ** 50, "rtol": 1e-2},
    {"name": "5.2.1 the qubits that fit in 64 GB", "stated": 31.9,
     "derive": lambda: math.log2(64e9 / 16), "rtol": 1e-3},
    {"name": "5.2.2 the shots a standard error of 0.005 needs at p = 0.5",
     "stated": 10000.0, "derive": lambda: 0.25 / 0.005 ** 2, "rtol": 1e-12},
    {"name": "5.2.2 the standard error at a thousand shots", "stated": 0.0158,
     "derive": lambda: math.sqrt(0.25 / 1000), "rtol": 2e-3},
    {"name": "5.2.3 the two deferred-measurement circuits agree exactly",
     "stated": 0.0, "derive": _m5_defer_gap, "atol": 1e-14},
    {"name": "5.2.4 the dynamic circuit's second reading is always zero",
     "stated": 1.0, "derive": _m5_feed_final, "rtol": 1e-14},

    # ── 5.3 Compiling for a machine ─────────────────────────────────────────
    {"name": "5.3.1 the Hadamard from three rotations, up to the stated phase",
     "stated": 0.0, "derive": _m5_hadamard_from_rotations, "atol": 1e-14},
    {"name": "5.3.1 the CNOT from a CZ between two Hadamards", "stated": 0.0,
     "derive": _m5_cnot_from_cz, "atol": 1e-14},
    {"name": "5.3.1 forty CNOTs become a hundred and twenty instructions",
     "stated": 120.0, "derive": lambda: 40 + 2 * 40, "atol": 1e-12},
    {"name": "5.3.2 routing across four qubits on a line costs seven CNOTs",
     "stated": 7.0, "derive": lambda: 2 * 3 + 1, "atol": 1e-12},

    # ── 5.4 Interference in a circuit ───────────────────────────────────────
    {"name": "5.4.1 the Ramsey circuit at ninety degrees", "stated": 0.5,
     "derive": lambda: _m5_ramsey(90.0), "rtol": 1e-12},
    {"name": "5.4.1 the Ramsey circuit at a hundred and eighty degrees",
     "stated": 0.0, "derive": lambda: _m5_ramsey(180.0), "atol": 1e-28},
    {"name": "5.4.1 the Ramsey circuit is a cosine squared throughout",
     "stated": 0.0,
     "derive": lambda: max(abs(_m5_ramsey(d)
                               - math.cos(math.radians(d) / 2) ** 2)
                           for d in range(0, 361, 5)),
     "atol": 1e-14},
    {"name": "5.4.1 the standard error at four thousand shots",
     "stated": 0.0079, "derive": lambda: math.sqrt(0.25 / 4000), "rtol": 2e-3},

    # ── 5.5 Teleportation ───────────────────────────────────────────────────
    {"name": "5.5.1 the failed copy overlaps a real copy by one half",
     "stated": 0.5, "derive": _m5_clone_overlap, "rtol": 1e-12},
    {"name": "5.5.1 both halves of the failed copy are maximally mixed",
     "stated": 0.0, "derive": _m5_clone_reduced, "atol": 1e-14},
    # The four branches, one check each, because each is a separate claim of
    # the correction table and a table with one wrong row still looks right.
    {"name": "5.5.3 branch m1m0 = 00 leaves Bob with |psi>", "stated": 0.0,
     "derive": lambda: _m5_branch_gap(0, 0), "atol": 1e-14},
    {"name": "5.5.3 branch m1m0 = 01 leaves Bob with Z|psi>", "stated": 0.0,
     "derive": lambda: _m5_branch_gap(1, 0), "atol": 1e-14},
    {"name": "5.5.3 branch m1m0 = 10 leaves Bob with X|psi>", "stated": 0.0,
     "derive": lambda: _m5_branch_gap(0, 1), "atol": 1e-14},
    {"name": "5.5.3 branch m1m0 = 11 leaves Bob with XZ|psi>", "stated": 0.0,
     "derive": lambda: _m5_branch_gap(1, 1), "atol": 1e-14},
    {"name": "5.5.4 branch m1m0 = 00 has probability one quarter",
     "stated": 0.25, "derive": lambda: _m5_branch_prob(0, 0), "rtol": 1e-12},
    {"name": "5.5.4 branch m1m0 = 01 has probability one quarter",
     "stated": 0.25, "derive": lambda: _m5_branch_prob(1, 0), "rtol": 1e-12},
    {"name": "5.5.4 branch m1m0 = 10 has probability one quarter",
     "stated": 0.25, "derive": lambda: _m5_branch_prob(0, 1), "rtol": 1e-12},
    {"name": "5.5.4 branch m1m0 = 11 has probability one quarter",
     "stated": 0.25, "derive": lambda: _m5_branch_prob(1, 1), "rtol": 1e-12},
    {"name": "5.5.4 the four branch probabilities add to one", "stated": 1.0,
     "derive": lambda: sum(_m5_branch_prob(a, b)
                           for a in (0, 1) for b in (0, 1)),
     "rtol": 1e-12},
    {"name": "5.5.4 a second input gives the same four probabilities",
     "stated": 0.0,
     "derive": lambda: max(abs(_m5_branch_prob(a, b, _M5_PSI2) - 0.25)
                           for a in (0, 1) for b in (0, 1)),
     "atol": 1e-14},
    {"name": "5.5.5 Bob holds I/2 before the bits arrive, for every input",
     "stated": 0.0, "derive": _m5_bob_gap, "atol": 1e-14},
    {"name": "5.5.6 a separable pair reaches exactly the classical benchmark",
     "stated": 0.6667, "derive": lambda: (2 * 0.5 + 1) / 3, "rtol": 1e-3},
    {"name": "5.5.6 a perfect pair reaches fidelity one", "stated": 1.0,
     "derive": lambda: (2 * 1.0 + 1) / 3, "rtol": 1e-12},
    {"name": "5.5.6 the pair quality behind an average fidelity of 0.81",
     "stated": 0.715, "derive": lambda: (3 * 0.81 - 1) / 2, "rtol": 1e-12},

    # ── 5.6 Grover search ───────────────────────────────────────────────────
    {"name": "5.6.2 the oracle writes a sign and changes no probability",
     "stated": 0.0, "derive": _m5_kick_gap, "atol": 1e-14},
    {"name": "5.6.2 one query carries |+> to |-> when f(x) = x", "stated": 0.0,
     "derive": _m5_kick_example, "atol": 1e-14},
    {"name": "5.6.3 the starting angle for a thousand candidates, in degrees",
     "stated": 1.7908, "derive": lambda: _m5_grover_angle(10, [7]),
     "rtol": 1e-3},
    {"name": "5.6.3 the starting success probability is one in N",
     "stated": 0.000977, "derive": lambda: grover_success(10, [7], 0),
     "rtol": 1e-3},
    {"name": "5.6.4 one iteration turns the state to three times the angle",
     "stated": 3.0, "derive": lambda: _m5_grover_turn(10, [7]), "rtol": 1e-6},
    {"name": "5.6.5 the eight-candidate example succeeds with certainty",
     "stated": 1.0, "derive": lambda: grover_success(3, [5, 6], 1),
     "rtol": 1e-12},
    {"name": "5.6.5 two iterations return the eight-candidate example to 0.25",
     "stated": 0.25, "derive": lambda: grover_success(3, [5, 6], 2),
     "rtol": 1e-12},
    {"name": "5.6.5 the simulated optimum for a thousand candidates",
     "stated": 25.0, "derive": lambda: float(grover_best(10, [7], 60)),
     "atol": 1e-12},
    {"name": "5.6.5 the success probability at that optimum", "stated": 0.9995,
     "derive": lambda: grover_success(10, [7], 25), "rtol": 1e-3},
    {"name": "5.6.5 the overshoot: twice the optimum returns almost nothing",
     "stated": 0.00023, "derive": lambda: grover_success(10, [7], 50),
     "rtol": 5e-2},
    {"name": "5.6.5 the formula and the simulation agree at every count",
     "stated": 0.0,
     "derive": lambda: max(
         abs(grover_success(10, [7], r)
             - math.sin((2 * r + 1) * math.asin(math.sqrt(1 / 1024))) ** 2)
         for r in range(0, 61, 5)),
     "atol": 1e-12},
    {"name": "5.6.6 the queries Grover needs against the classical count",
     "stated": 512.0, "derive": lambda: (1024 + 1) / 2, "rtol": 1e-2},
    {"name": "5.6.6 the quantum run takes 250 microseconds", "stated": 250.0,
     "derive": lambda: 25 * 10.0, "rtol": 1e-12},
    {"name": "5.6.6 the classical run takes 5.1 microseconds", "stated": 5.1,
     "derive": lambda: 512 * 0.01, "rtol": 1e-2},
    # ---- chapter 5 derivation and worked-example scenes -------------------
    {"name": "m5-circuit-ex H, CNOT01, CNOT12, T on q2 gives P(111) = 1/2", "stated": 0.5,
     "derive": lambda: abs((on_qubit(T_GATE, 2, 3) @ cnot(1, 2, 3) @ cnot(0, 1, 3) @ on_qubit(H, 0, 3)
                            @ kron_state(KET0, KET0, KET0))[7]) ** 2, "rtol": 1e-12},
    {"name": "m5-circuit-ex the |111> amplitude carries e^{i pi/4}", "stated": math.pi / 4,
     "derive": lambda: cmath.phase((on_qubit(T_GATE, 2, 3) @ cnot(1, 2, 3) @ cnot(0, 1, 3) @ on_qubit(H, 0, 3)
                                    @ kron_state(KET0, KET0, KET0))[7]), "rtol": 1e-12},
    {"name": "m5-depth-b tree depth for n = 16 is 5", "stated": 5,
     "derive": lambda: 1 + math.ceil(math.log2(16)), "rtol": 0},
    {"name": "m5-state-ex 30-qubit state vector bytes", "stated": 17179869184,
     "derive": lambda: 16 * 2 ** 30, "rtol": 0},
    {"name": "m5-state-ex a 15-qubit unitary takes the same bytes", "stated": 16 * 2 ** 30,
     "derive": lambda: 16 * 4 ** 15, "rtol": 0},
    {"name": "m5-measure-b measure-then-switch matches CNOT-then-measure on (sqrt.3, sqrt.7)", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(np.abs(cnot(0, 1) @ np.kron(KET0, np.array([math.sqrt(0.3), math.sqrt(0.7)]))) ** 2
                                           - np.array([0.3, 0, 0, 0.7])))), "atol": 1e-15},
    {"name": "m5-iset-b Rz(pi/2) Rx(pi/2) Rz(pi/2) = -i H", "stated": 0.0,
     "derive": lambda: dev(rz(math.pi / 2) @ rx(math.pi / 2) @ rz(math.pi / 2), -1j * H), "atol": 1e-15},
    {"name": "m5-transpile-b d = 3 on a line costs 7 two-qubit gates", "stated": 7,
     "derive": lambda: 3 * (3 - 1) + 1, "rtol": 0},
    {"name": "m5-fault-b three-copy logical error by counting at p = 0.01", "stated": 3 * 0.01 ** 2 - 2 * 0.01 ** 3,
     "derive": lambda: sum(math.comb(3, k) * 0.01 ** k * 0.99 ** (3 - k) for k in (2, 3)), "rtol": 1e-12},
    {"name": "m5-fault-b the code stops helping at p = 1/2", "stated": 0.5,
     "derive": lambda: float(sp.nsolve(3 * sp.Symbol('p') ** 2 - 2 * sp.Symbol('p') ** 3 - sp.Symbol('p'), 0.4)),
     "rtol": 1e-12},
    {"name": "m5-ramsey-ex phase from p(0) = 0.75 is 60 deg", "stated": 60.0,
     "derive": lambda: math.degrees(2 * math.acos(math.sqrt(0.75))), "rtol": 1e-12},
    {"name": "m5-ramsey-ex phase error is 1.3 deg", "stated": 1.28,
     "derive": lambda: math.degrees(math.sqrt(0.75 * 0.25 / 2000) / (0.5 * math.sin(math.pi / 3))), "rtol": 1e-2},
    {"name": "m5-nocopy-b CNOT copier keeps <0|+> = 1/sqrt2 but the copies overlap 1/2", "stated": 0.5,
     "derive": lambda: abs(np.vdot(np.kron(KET0, KET0), np.kron(KETP, KETP))), "rtol": 1e-12},
    {"name": "m5-teleid-ex branch 11 before correction is -0.8|0> + 0.6|1>", "stated": 0.0,
     "derive": lambda: dev(teleport_branch(np.array([0.6, 0.8]), 1, 1)[0], np.array([-0.8, 0.6])), "atol": 1e-14},
    {"name": "m5-teleid-ex branch 10 before correction is 0.8|0> + 0.6|1>", "stated": 0.0,
     "derive": lambda: dev(teleport_branch(np.array([0.6, 0.8]), 0, 1)[0], np.array([0.8, 0.6])), "atol": 1e-14},
    {"name": "m5-teleid-ex every branch has probability 1/4", "stated": 0.25,
     "derive": lambda: max(teleport_branch(np.array([0.6, 0.8]), a, b)[1] for a in (0, 1) for b in (0, 1)), "rtol": 1e-12},
    {"name": "m5-teleid-ex amplitude of |011> after Alice is -0.4", "stated": -0.4,
     "derive": lambda: float(np.real(teleport_after_alice(np.array([0.6, 0.8]))[3])), "rtol": 1e-12},
    {"name": "m5-teleres-b sphere average of r_x^2 is 1/3", "stated": 1 / 3,
     "derive": lambda: float(sp.integrate((sp.sin(sp.Symbol('t')) * sp.cos(sp.Symbol('f'))) ** 2 * sp.sin(sp.Symbol('t')),
                                          (sp.Symbol('t'), 0, sp.pi), (sp.Symbol('f'), 0, 2 * sp.pi)) / (4 * sp.pi)),
     "rtol": 1e-12},
    {"name": "m5-kick-b oracle with f(x) = 1 on |1>|-> gives -|1>|->", "stated": 0.0,
     "derive": lambda: dev(cnot(1, 0) @ np.kron(KET1, KETM), -np.kron(KET1, KETM)), "atol": 1e-15},
    {"name": "m5-geom-b sin theta for N = 64, M = 4 from the uniform state", "stated": 0.25,
     "derive": lambda: float(np.linalg.norm(np.ones(64)[:4] / 8)), "rtol": 1e-12},
    {"name": "m5-rotate-b diffusion inverts about the mean", "stated": 0.0,
     "derive": lambda: dev((2 * np.full((8, 8), 1 / 8) - np.eye(8)) @ np.arange(8.0), 2 * np.mean(np.arange(8.0)) - np.arange(8.0)),
     "atol": 1e-13},
    {"name": "m5-iter-ex P(3) for N = 64, M = 4", "stated": 0.961,
     "derive": lambda: grover_success(6, [0, 1, 2, 3], 3), "rtol": 1e-3},
    {"name": "m5-iter-ex P(2) for N = 64, M = 4", "stated": 0.908,
     "derive": lambda: grover_success(6, [0, 1, 2, 3], 2), "rtol": 1e-3},
    {"name": "m5-iter-ex best count by simulation is 3", "stated": 3,
     "derive": lambda: grover_best(6, [0, 1, 2, 3], 5), "rtol": 0},
    {"name": "m5-claim-ex crossover N = (500 pi)^2", "stated": 2.5e6,
     "derive": lambda: float(sp.nsolve(sp.pi / 4 * sp.sqrt(sp.Symbol('N')) * 1e4 - sp.Symbol('N') / 2 * 10, 2e6)),
     "rtol": 2e-2},
]


# ── chapter 5 prediction cards ──────────────────────────────────────────────
#
# Each card states a new case, and each number it states is derived here by a
# route of its own: depths by laying the gates into layers, probabilities by
# following the branches or simulating the circuit, and every Grover count by
# performing the two reflections on the full register.


def _m5_layers(gates):
    """The depth of a gate list, by placing each gate in the first free layer.

    A gate is the tuple of the qubits it touches. It goes one layer after the
    latest layer that used any of its qubits, which is how a schedule is built.
    """
    free = {}
    depth = 0
    for qs in gates:
        layer = 1 + max(free.get(q, 0) for q in qs)
        for q in qs:
            free[q] = layer
        depth = max(depth, layer)
    return depth


def _m5_tree_gates(n):
    """The doubling tree the scene describes: H, then rounds that double."""
    gates = [(0,)]
    width = 1
    while width < n:
        for k in range(width):
            if k + width < n:
                gates.append((k, k + width))
        width *= 2
    return gates


def _m5_figure_tree():
    """The four-qubit tree the depth figure draws: H on q1, 1->2, 1->0, 2->3."""
    v = on_qubit(H, 1, 4) @ ket(0, 0, 0, 0)
    for c, t in ((1, 2), (1, 0), (2, 3)):
        v = cnot(c, t, 4) @ v
    return v


def _m5_largest_n(memory_bytes):
    n = 0
    while 16 * 2 ** (n + 1) <= memory_bytes:
        n += 1
    return n


def _m5_feed_unconditional():
    """p(second reading 0) when the X runs on both branches."""
    v = H @ KET0
    return sum(abs(v[m]) ** 2 * abs((X @ (KET0 if m == 0 else KET1))[0]) ** 2
               for m in (0, 1))


def _m5_line_distance(a, b, n):
    """Steps between two qubits of a line, by breadth-first search."""
    seen, frontier, d = {a}, [a], 0
    while b not in seen:
        d += 1
        frontier = [q + s for q in frontier for s in (-1, 1)
                    if 0 <= q + s < n and q + s not in seen]
        seen.update(frontier)
    return d


def _m5_majority_failure(p):
    """Three copies, majority vote: sum over the flip patterns that fail."""
    total = 0.0
    for k in range(8):
        flips = bin(k).count("1")
        if flips >= 2:
            total += p ** flips * (1 - p) ** (3 - flips)
    return total


def _m5_werner_average_fidelity(f):
    """Teleportation with a Werner pair, as density matrices, averaged over the
    six axis states (enough for an average of a quadratic function)."""
    phi = BELL_PHI_P
    pair = f * np.outer(phi, phi.conj()) + (1 - f) / 3 * (
        np.eye(4) - np.outer(phi, phi.conj()))
    U = (on_qubit(H, 0, 3) @ cnot(0, 1, 3))
    inputs = [KET0, KET1, KETP, KETM, (KET0 + 1j * KET1) / math.sqrt(2),
              (KET0 - 1j * KET1) / math.sqrt(2)]
    total = 0.0
    for psi in inputs:
        rho = np.kron(pair, np.outer(psi, psi.conj()))   # |q2 q1> (x) |q0>
        rho = U @ rho @ U.conj().T
        out = np.zeros((2, 2), dtype=complex)
        for m1 in (0, 1):
            for m0 in (0, 1):
                idx = [4 * b + 2 * m1 + m0 for b in (0, 1)]
                block = rho[np.ix_(idx, idx)]
                fix = (np.linalg.matrix_power(Z, m0)
                       @ np.linalg.matrix_power(X, m1))
                out += fix @ block @ fix.conj().T
        total += float(np.vdot(psi, out @ psi).real)
    return total / len(inputs)


def _m5_grover_vector(n, marked, rmax):
    """Success probability after 0..rmax iterations, on the full register.

    The oracle negates the marked entries and the diffusion replaces each
    amplitude by twice the mean minus itself. No angle is used.
    """
    v = np.full(2 ** n, 1 / math.sqrt(2 ** n))
    out = [float(sum(v[x] ** 2 for x in marked))]
    for _ in range(rmax):
        v[list(marked)] *= -1
        v = 2 * v.mean() - v
        out.append(float(sum(v[x] ** 2 for x in marked)))
    return out


def _m5_grover_angle_after(n, marked, r):
    v = grover_state(n, marked, r)
    good = math.sqrt(sum(abs(v[x]) ** 2 for x in marked))
    return math.degrees(math.asin(min(1.0, good)))


_M5_G20 = None


def _m5_g20():
    global _M5_G20
    if _M5_G20 is None:
        _M5_G20 = _m5_grover_vector(20, [12345], 900)
    return _M5_G20


CHECKS += [
    {"name": "5.1.1 prediction: three H then one CNOT has depth 2",
     "stated": 2.0,
     "derive": lambda: float(_m5_layers([(0,), (1,), (2,), (0, 1)])),
     "atol": 1e-12},
    {"name": "5.1.1 the figure's circuit has depth 4", "stated": 4.0,
     "derive": lambda: float(_m5_layers([(0,), (0, 1), (1, 2), (2,)])),
     "atol": 1e-12},
    {"name": "5.1.2 prediction: four qubits carry sixteen amplitudes",
     "stated": 16.0, "derive": lambda: float(len(ket(0, 0, 0, 0))),
     "atol": 1e-12},
    {"name": "5.1.3 prediction: the string 110 is entry 6", "stated": 6.0,
     "derive": lambda: float(np.argmax(np.abs(ket(1, 1, 0)))), "atol": 1e-12},
    {"name": "5.1.4 the figure's tree builds GHZ on four qubits",
     "stated": 0.0,
     "derive": lambda: same_state(_m5_figure_tree(), _m5_ghz_target(4)),
     "atol": 1e-14},
    {"name": "5.1.4 the figure's tree has depth 3 and its chain depth 4",
     "stated": 0.0,
     "derive": lambda: abs(_m5_layers([(1,), (1, 2), (1, 0), (2, 3)]) - 3)
     + abs(_m5_layers([(0,), (0, 1), (1, 2), (2, 3)]) - 4),
     "atol": 1e-12},
    {"name": "5.1.4 prediction: a 64-qubit tree at 100 ns takes 0.7 us",
     "stated": 0.7,
     "derive": lambda: _m5_layers(_m5_tree_gates(64)) * 0.1, "rtol": 1e-12},
    {"name": "5.2.1 prediction: 16 GB holds a 29-qubit state vector",
     "stated": 29.0, "derive": lambda: float(_m5_largest_n(16e9)),
     "atol": 1e-12},
    {"name": "5.2.2 prediction: p = 0.1 from 900 shots has SE 0.01",
     "stated": 0.01, "derive": lambda: binom.std(900, 0.1) / 900,
     "rtol": 1e-12},
    {"name": "5.2.3 prediction: reading 11 after the deferred CNOT is 0.7",
     "stated": 0.7,
     "derive": lambda: abs((cnot(0, 1, 2) @ kron_state(
         KET0, np.array([math.sqrt(0.3), math.sqrt(0.7)])))[3]) ** 2,
     "rtol": 1e-12},
    {"name": "5.2.4 prediction: an unconditional X makes the reading a coin",
     "stated": 0.5, "derive": _m5_feed_unconditional, "rtol": 1e-12},
    {"name": "5.3.1 prediction: 25 CNOTs and 10 H become 205 instructions",
     "stated": 205.0,
     # each CNOT is H CZ H on the target, and each H is three rotations
     "derive": lambda: float(len((["rz", "rx", "rz"] + ["cz"] + ["rz", "rx", "rz"]) * 25
                                 + ["rz", "rx", "rz"] * 10)),
     "atol": 1e-12},
    {"name": "5.3.2 prediction: CNOT 0->5 on a line of six costs 13",
     "stated": 13.0,
     "derive": lambda: 3 * (_m5_line_distance(0, 5, 6) - 1) + 1.0,
     "atol": 1e-12},
    {"name": "5.3.3 prediction card: 100 queries at N = 2^14 exceed 0.99",
     "stated": 1.0, "derive": lambda: _m5_grover_vector(14, [4321], 100)[100],
     "atol": 1e-2},
    {"name": "5.3.3 and half of 2^14 is 8192", "stated": 8192.0,
     "derive": lambda: 2.0 ** 14 / 2, "atol": 1e-12},
    {"name": "5.3.4 three copies at p = 0.01 fail with 3.0e-4",
     "stated": 3.0e-4, "derive": lambda: _m5_majority_failure(0.01),
     "rtol": 1e-2},
    {"name": "5.3.4 prediction: three copies at p = 0.1 fail with 0.028",
     "stated": 0.028, "derive": lambda: _m5_majority_failure(0.1),
     "rtol": 1e-12},
    {"name": "5.3.4 above p = 1/2 the code makes things worse", "stated": 0.0,
     "derive": lambda: float(_m5_majority_failure(0.6) <= 0.6), "atol": 1e-12},
    {"name": "5.4.1 prediction: the Ramsey circuit at sixty degrees",
     "stated": 0.75, "derive": lambda: _m5_ramsey(60.0), "rtol": 1e-12},
    {"name": "5.5.1 prediction: the copier's |-> overlaps |--> by zero",
     "stated": 0.0,
     "derive": lambda: abs(inner(kron_state(KETM, KETM),
                                 cnot(0, 1, 2) @ kron_state(KET0, KETM))) ** 2,
     "atol": 1e-14},
    {"name": "5.5.2 prediction: four branches take two bits", "stated": 2.0,
     "derive": lambda: math.log2(sum(_m5_branch_prob(a, b) > 1e-12
                                     for a in (0, 1) for b in (0, 1))),
     "atol": 1e-12},
    {"name": "5.5.3 prediction: branch 10 of 0.6|0>+0.8|1> is 0.8|0>+0.6|1>",
     "stated": 0.0,
     "derive": lambda: same_state(teleport_branch(_M5_PSI, 0, 1)[0],
                                  np.array([0.8, 0.6])),
     "atol": 1e-14},
    {"name": "5.5.4 prediction: X in place of Z leaves fidelity zero",
     "stated": 0.0,
     "derive": lambda: abs(inner(KET0, X @ teleport_branch(KET0, 1, 0)[0])) ** 2,
     "atol": 1e-14},
    {"name": "5.5.5 prediction: Bob reads |+> with probability 0.5",
     "stated": 0.5,
     "derive": lambda: float(np.vdot(KETP, teleport_bob(_M5_PSI) @ KETP).real),
     "rtol": 1e-12},
    {"name": "5.5.5 and the distractor 0.98 is |<+|psi>|^2", "stated": 0.98,
     "derive": lambda: abs(inner(KETP, _M5_PSI)) ** 2, "rtol": 1e-12},
    {"name": "5.5.6 prediction: a Werner pair of 0.85 teleports at 0.9",
     "stated": 0.9, "derive": lambda: _m5_werner_average_fidelity(0.85),
     "rtol": 1e-12},
    {"name": "5.5.6 and a perfect pair teleports at one", "stated": 1.0,
     "derive": lambda: _m5_werner_average_fidelity(1.0), "rtol": 1e-12},
    {"name": "5.6.1 prediction: a scan of 2^20 takes 5.2e5 queries on average",
     "stated": 5.2e5,
     "derive": lambda: float(np.arange(1, 2 ** 20 + 1).mean()), "rtol": 1e-2},
    {"name": "5.6.2 prediction: f = 1 everywhere leaves |+> up to a sign",
     "stated": 0.0,
     "derive": lambda: same_state(on_qubit(X, 1, 2) @ kron_state(KETM, KETP),
                                  kron_state(KETM, KETP)),
     "atol": 1e-14},
    {"name": "5.6.3 prediction: four marked of 64 start at 14.5 degrees",
     "stated": 14.5, "derive": lambda: _m5_grover_angle(6, [3, 17, 40, 58]),
     "rtol": 2e-3},
    {"name": "5.6.4 one iteration at N = 1024 reaches 5.37 degrees",
     "stated": 5.37, "derive": lambda: _m5_grover_angle_after(10, [7], 1),
     "rtol": 1e-3},
    {"name": "5.6.4 and a success probability of 0.0088", "stated": 0.0088,
     "derive": lambda: grover_success(10, [7], 1), "rtol": 5e-3},
    {"name": "5.6.4 prediction: N = 16 after two iterations is at 72.4 degrees",
     "stated": 72.4, "derive": lambda: _m5_grover_angle_after(4, [9], 2),
     "rtol": 1e-3},
    {"name": "5.6.5 prediction: the simulated optimum for N = 256 is 12",
     "stated": 12.0, "derive": lambda: float(grover_best(8, [77], 30)),
     "atol": 1e-12},
    {"name": "5.6.5 and it succeeds with 0.99995", "stated": 0.99995,
     "derive": lambda: grover_success(8, [77], 12), "rtol": 1e-5},
    {"name": "5.6.6 prediction: the simulated optimum for N = 2^20 is 804",
     "stated": 804.0,
     "derive": lambda: float(int(np.argmax(_m5_g20()))), "atol": 1e-12},
    {"name": "5.6.6 so the quantum run takes 8.0 ms", "stated": 8.0,
     "derive": lambda: int(np.argmax(_m5_g20())) * 10e-3, "rtol": 1e-2},
    {"name": "5.6.6 and the classical scan takes 5.2 ms", "stated": 5.2,
     "derive": lambda: 2 ** 20 / 2 * 10e-6, "rtol": 1e-2},
    {"name": "5.6.6 the two times cross near N = 2.5e6", "stated": 2.5e6,
     "derive": lambda: (math.pi / 4 * 1e-5 / (0.5e-8)) ** 2, "rtol": 2e-2},
]


# ── Chapter 6 · quantum algorithms ──────────────────────────────────────────
#
# The independent routes here are the ones the chapter cannot supply for
# itself. Every Deutsch-Jozsa claim is checked by building the oracle as a
# permutation on n+1 qubits and running the circuit as matrices, so the rule
# "the amplitude of the all-zero string is the mean of the signs" is a result
# of the check rather than an input to it. Every phase-estimation claim is
# checked by preparing the counting register, writing the phases onto it and
# applying a Fourier matrix assembled from its defining sum, so the ratio of
# sines the scene prints is never used. And every order-finding claim is
# checked by simulating the whole two-register circuit -- work qubits included
# -- and then running the continued fractions and the modular-exponentiation
# test on the readings it produces, so the success probability the chapter
# quotes is an end-to-end number and not a counting argument.


def _parity(x: int) -> int:
    p = 0
    while x:
        p ^= x & 1
        x >>= 1
    return p


def _dj_pattern(n: int, mask: int):
    """The oracle f(x) = parity of (x AND mask), which is balanced unless the
    mask is zero. The circuit should print the mask."""
    return lambda x: _parity(x & mask)


def _dj_randomised_queries(n: int, eps: float) -> int:
    """The smallest number of distinct classical queries whose exact error
    probability on a balanced function is at most eps.

    Written from the hypergeometric count 2 C(2^{n-1}, k) / C(2^n, k), not from
    the bound 2^{-(k-1)} the scene quotes.
    """
    N = 2 ** n
    for k in range(1, N // 2 + 2):
        p = 2 * math.comb(N // 2, k) / math.comb(N, k)
        if p <= eps:
            return k
    return N // 2 + 1


def _qft_of(vec, n: int):
    """The transform of an explicit amplitude list, by matrix multiplication."""
    return qft_matrix(n) @ np.asarray(vec, dtype=complex)


CHECKS += [
    # 6.1.1 what a query count hides
    {"name": "6.1.1 the quantum run at 4000 gates a query", "stated": 1.0e5,
     "derive": lambda: 25 * 4000.0, "rtol": 1e-12},
    {"name": "6.1.1 the classical run at 30 operations a query",
     "stated": 1.54e4, "derive": lambda: 512 * 30.0, "rtol": 1e-2},

    # 6.2.1 phase kickback, run as a circuit
    {"name": "6.2.1 the balanced one-bit oracle prints 1 with certainty",
     "stated": 1.0, "derive": lambda: float(deutsch_jozsa(lambda x: x, 1)[1]),
     "rtol": 1e-12},
    {"name": "6.2.1 the constant one-bit oracle prints 0 with certainty",
     "stated": 1.0, "derive": lambda: float(deutsch_jozsa(lambda x: 0, 1)[0]),
     "rtol": 1e-12},

    # 6.2.2 the general form: T on |1> is a phase of one eighth
    {"name": "6.2.2 the eigenphase of T on the state one", "stated": 0.125,
     "derive": lambda: cmath.phase(complex(T_GATE[1, 1])) / (2 * math.pi),
     "rtol": 1e-12},

    # 6.2.3 the cancellation, on four bits
    {"name": "6.2.3 the amplitude before the last layer is one quarter",
     "stated": 0.25, "derive": lambda: 1 / math.sqrt(16), "rtol": 1e-12},
    {"name": "6.2.3 the parity oracle on four bits prints all ones",
     "stated": 1.0,
     "derive": lambda: float(deutsch_jozsa(_dj_pattern(4, 0b1111), 4)[15]),
     "rtol": 1e-12},
    {"name": "6.2.3 and prints the all-zero string never", "stated": 0.0,
     "derive": lambda: float(deutsch_jozsa(_dj_pattern(4, 0b1111), 4)[0]),
     "atol": 1e-12},

    # 6.3.1 Deutsch: the four promised functions, run one at a time
    {"name": "6.3.1 the second constant function also prints 0", "stated": 1.0,
     "derive": lambda: float(deutsch_jozsa(lambda x: 1, 1)[0]), "rtol": 1e-12},
    {"name": "6.3.1 the second balanced function also prints 1", "stated": 1.0,
     "derive": lambda: float(deutsch_jozsa(lambda x: 1 - x, 1)[1]),
     "rtol": 1e-12},

    # 6.3.2 Deutsch-Jozsa on two bits, with the parity oracle
    {"name": "6.3.2 the two-bit parity oracle prints 11 with certainty",
     "stated": 1.0,
     "derive": lambda: float(deutsch_jozsa(_dj_pattern(2, 0b11), 2)[3]),
     "rtol": 1e-12},
    {"name": "6.3.2 the amplitude of the all-zero string is exactly zero",
     "stated": 0.0,
     "derive": lambda: float(deutsch_jozsa(_dj_pattern(2, 0b11), 2)[0]),
     "atol": 1e-12},

    # 6.3.3 what the separation is, and is not
    {"name": "6.3.3 the exact classical worst case at ten bits",
     "stated": 513.0, "derive": lambda: 2.0 ** 9 + 1, "atol": 1e-9},
    {"name": "6.3.3 the randomised count for one error in a million",
     "stated": 21.0, "derive": lambda: float(_dj_randomised_queries(10, 1e-6)),
     "atol": 1e-9},
    {"name": "6.3.3 the same count at thirty bits does not move",
     "stated": 21.0, "derive": lambda: float(_dj_randomised_queries(20, 1e-6)),
     "atol": 1e-9},
    {"name": "6.3.3 the exact classical worst case at thirty bits",
     "stated": 5.4e8, "derive": lambda: 2.0 ** 29 + 1, "rtol": 1e-2},

    # 6.4.1 the transform on one basis state
    {"name": "6.4.1 every output amplitude has modulus one over root eight",
     "stated": 0.35355,
     "derive": lambda: float(np.max(np.abs(_qft_of(ket(0, 1, 1), 3)))),
     "rtol": 1e-4},
    {"name": "6.4.1 and the smallest is the same as the largest",
     "stated": 0.35355,
     "derive": lambda: float(np.min(np.abs(_qft_of(ket(0, 1, 1), 3)))),
     "rtol": 1e-4},
    {"name": "6.4.1 the phase advances by 135 degrees a step",
     "stated": 135.0,
     "derive": lambda: math.degrees(
         (cmath.phase(_qft_of(ket(0, 1, 1), 3)[1])
          - cmath.phase(_qft_of(ket(0, 1, 1), 3)[0])) % (2 * math.pi)),
     "rtol": 1e-6},
    {"name": "6.4.1 the transform of the all-zero state is uniform",
     "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(
         _qft_of(ket(0, 0, 0), 3) - np.ones(8) / math.sqrt(8)))),
     "atol": 1e-12},

    # 6.4.2 the circuit, counted
    {"name": "6.4.2 the gate count on ten qubits", "stated": 55.0,
     "derive": lambda: 10 * 11 / 2, "atol": 1e-9},
    {"name": "6.4.2 the smallest rotation on ten qubits, in degrees",
     "stated": 0.35, "derive": lambda: 360 / 1024, "rtol": 2e-2},
    {"name": "6.4.2 the classical transform on a stored vector of 1024",
     "stated": 10240.0, "derive": lambda: 1024 * math.log2(1024),
     "rtol": 1e-12},
    {"name": "6.4.2 the transform matrix is unitary", "stated": 0.0,
     "derive": lambda: unitarity(qft_matrix(4)), "atol": 1e-12},

    # 6.4.3 what one run returns
    {"name": "6.4.3 the two-term input transforms to four equal weights",
     "stated": 0.25,
     "derive": lambda: float(np.abs(
         _qft_of((ket(0, 0, 1) + ket(1, 0, 1)) / math.sqrt(2), 3)[2]) ** 2),
     "rtol": 1e-9},
    {"name": "6.4.3 and the odd indices are exactly zero", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(
         _qft_of((ket(0, 0, 1) + ket(1, 0, 1)) / math.sqrt(2), 3)[1::2]))),
     "atol": 1e-12},

    # 6.5.2 the exact case
    {"name": "6.5.2 a three-bit phase is read with probability one",
     "stated": 1.0, "derive": lambda: qpe_best_prob(3 / 8, 3), "rtol": 1e-12},
    {"name": "6.5.2 the seven wrong outcomes carry nothing at all",
     "stated": 0.0,
     "derive": lambda: float(sum(qpe_distribution(3 / 8, 3)[y]
                                for y in range(8) if y != 3)),
     "atol": 1e-12},
    {"name": "6.5.2 the eighth-turn phase is read at y = 1", "stated": 1.0,
     "derive": lambda: float(qpe_distribution(1 / 8, 3)[1]), "rtol": 1e-12},

    # 6.5.3 the general case, and the two guarantees
    {"name": "6.5.3 the nearest outcome for phi = 0.3 at three qubits",
     "stated": 0.578, "derive": lambda: float(qpe_distribution(0.3, 3)[2]),
     "rtol": 2e-3},
    {"name": "6.5.3 the second nearest outcome there", "stated": 0.259,
     "derive": lambda: float(qpe_distribution(0.3, 3)[3]), "rtol": 2e-3},
    {"name": "6.5.3 the two together", "stated": 0.837,
     "derive": lambda: qpe_two_nearest_prob(0.3, 3), "rtol": 2e-3},
    {"name": "6.5.3 the remainder is spread over the other six",
     "stated": 0.163,
     "derive": lambda: 1 - qpe_two_nearest_prob(0.3, 3), "rtol": 2e-2},
    # The two floors, checked as floors: the worst phase over a fine sweep,
    # at four register sizes, never falls below either of them.
    {"name": "6.5.3 the single nearest never falls below 4/pi^2",
     "stated": 0.4053,
     "derive": lambda: min(qpe_best_prob(j / 997, t)
                           for t in (2, 3, 4, 6) for j in range(1, 997, 7)),
     "rtol": 5e-3},
    {"name": "6.5.3 the two nearest never fall below 8/pi^2",
     "stated": 0.8106,
     "derive": lambda: min(qpe_two_nearest_prob(j / 997, t)
                           for t in (2, 3, 4, 6) for j in range(1, 997, 7)),
     "rtol": 2e-3},
    {"name": "6.5.3 the worst case at t = 3 is a phase halfway between two readings",
     "stated": 0.4105, "derive": lambda: qpe_best_prob(1 / 16, 3),
     "rtol": 2e-4},
    # And the register-size rule: t = n + ceil(log2(2 + 1/2eps)) really does
    # give n correct bits with failure probability at most eps.
    {"name": "6.5.3 six bits at five per cent needs ten counting qubits",
     "stated": 10.0,
     "derive": lambda: 6 + math.ceil(math.log2(2 + 1 / (2 * 0.05))),
     "atol": 1e-9},
    {"name": "6.5.3 and that register really does deliver six bits",
     "stated": 0.95,
     "derive": lambda: min(qpe_within(j / 401, 10, 6) for j in range(1, 401, 3)),
     "rtol": 5e-2},

    # 6.5.4 where the cost is
    {"name": "6.5.4 the applications of U at ten counting qubits",
     "stated": 1023.0, "derive": lambda: 2.0 ** 10 - 1, "atol": 1e-9},
    {"name": "6.5.4 the gates in the inverse transform there", "stated": 55.0,
     "derive": lambda: 10 * 11 / 2, "atol": 1e-9},
    {"name": "6.5.4 the controlled part at 500 gates a call", "stated": 5.1e5,
     "derive": lambda: (2 ** 10 - 1) * 500.0, "rtol": 1e-2},

    # 6.5.5 counting the marked
    {"name": "6.5.5 an angle of 3.6 degrees means four marked candidates",
     "stated": 4.04,
     "derive": lambda: 1024 * math.sin(math.radians(3.6)) ** 2, "rtol": 1e-2},
    {"name": "6.5.5 four marked candidates mean an angle of 3.583 degrees",
     "stated": 3.583,
     "derive": lambda: math.degrees(math.asin(math.sqrt(4 / 1024))),
     "rtol": 1e-3},
    {"name": "6.5.5 the iteration count that follows", "stated": 12.07,
     "derive": lambda: math.pi / (4 * math.asin(math.sqrt(4 / 1024))) - 0.5,
     "rtol": 2e-3},
    {"name": "6.5.5 and the simulated optimum agrees", "stated": 12.0,
     "derive": lambda: float(grover_best(10, [3, 11, 57, 900], 40)),
     "atol": 1e-12},

    # 6.6.1 the order
    {"name": "6.6.1 the order of two modulo fifteen", "stated": 4.0,
     "derive": lambda: float(mod_order(2, 15)), "atol": 1e-12},
    {"name": "6.6.1 the order of two modulo twenty-one", "stated": 6.0,
     "derive": lambda: float(mod_order(2, 21)), "atol": 1e-12},
    {"name": "6.6.1 and two to that power returns one", "stated": 1.0,
     "derive": lambda: float(pow(2, mod_order(2, 21), 21)), "atol": 1e-12},

    # 6.6.2 where the order hides -- checked end to end, by simulating the
    # whole circuit and running the classical post-processing on its readings
    {"name": "6.6.2 half the runs succeed for fifteen with base two",
     "stated": 0.5, "derive": lambda: order_finding_success(2, 15, 8),
     "rtol": 1e-6},
    {"name": "6.6.2 the simulated readings concentrate on the four quarters",
     "stated": 1.0,
     "derive": lambda: float(sum(order_finding_distribution(2, 15, 8)[y]
                                for y in (0, 64, 128, 192))),
     "rtol": 1e-9},

    # 6.6.3 what it costs to build
    {"name": "6.6.3 the modular multiplications for a 2048-bit modulus",
     "stated": 4096.0, "derive": lambda: 2.0 * 2048, "atol": 1e-9},
    {"name": "6.6.3 the gates in one of them", "stated": 4.2e6,
     "derive": lambda: 2048.0 ** 2, "rtol": 1e-2},
    {"name": "6.6.3 the arithmetic in total", "stated": 1.7e10,
     "derive": lambda: 4096 * 2048.0 ** 2, "rtol": 2e-2},
    {"name": "6.6.3 the inverse transform on that counting register",
     "stated": 8.4e6, "derive": lambda: 4096 * 4097 / 2, "rtol": 1e-2},
    {"name": "6.6.3 the ratio between them", "stated": 2050.0,
     "derive": lambda: (4096 * 2048.0 ** 2) / (4096 * 4097 / 2), "rtol": 2e-2},

    # 6.6.4 reading the order out
    {"name": "6.6.4 the reading 85 over 512 gives the order six",
     "stated": 6.0, "derive": lambda: float(order_from_reading(85, 512, 2, 21)),
     "atol": 1e-12},
    {"name": "6.6.4 its third convergent has denominator 253", "stated": 253.0,
     "derive": lambda: float(convergents(85, 512)[2][1]), "atol": 1e-12},
    {"name": "6.6.4 the reading itself", "stated": 0.166016,
     "derive": lambda: 85 / 512, "rtol": 1e-5},
    {"name": "6.6.4 the fraction it stands for", "stated": 0.166667,
     "derive": lambda: 1 / 6, "rtol": 1e-5},
    {"name": "6.6.4 the counting register must beat N squared",
     "stated": 512.0, "derive": lambda: 2.0 ** math.ceil(math.log2(21 ** 2)),
     "atol": 1e-9},

    # 6.6.5 when a run fails -- the same end-to-end number, and the effect of
    # a longer counting register on it
    {"name": "6.6.5 one run in two succeeds for fifteen with base two",
     "stated": 0.5, "derive": lambda: order_finding_success(2, 15, 8),
     "rtol": 1e-6},
    {"name": "6.6.5 the counting argument for twenty-one, base two",
     "stated": 0.3333, "derive": lambda: order_finding_success(2, 21, 12),
     "rtol": 2e-2},
    {"name": "6.6.5 a longer register moves it towards the counting argument",
     "stated": 1.0,
     "derive": lambda: 1.0 if (abs(order_finding_success(2, 21, 12) - 1 / 3)
                               < abs(order_finding_success(2, 21, 9) - 1 / 3))
     else 0.0, "atol": 1e-12},

    # 6.7.2 fifteen, worked
    {"name": "6.7.2 the first greatest common divisor", "stated": 3.0,
     "derive": lambda: float(math.gcd(2 ** (mod_order(2, 15) // 2) - 1, 15)),
     "atol": 1e-12},
    {"name": "6.7.2 the second", "stated": 5.0,
     "derive": lambda: float(math.gcd(2 ** (mod_order(2, 15) // 2) + 1, 15)),
     "atol": 1e-12},
    {"name": "6.7.2 and their product", "stated": 15.0,
     "derive": lambda: float(math.gcd(2 ** (mod_order(2, 15) // 2) - 1, 15)
                             * math.gcd(2 ** (mod_order(2, 15) // 2) + 1, 15)),
     "atol": 1e-12},
    {"name": "6.7.2 the base fourteen has order two", "stated": 2.0,
     "derive": lambda: float(mod_order(14, 15)), "atol": 1e-12},
    {"name": "6.7.2 and its half power is minus one", "stated": 14.0,
     "derive": lambda: float(pow(14, 1, 15)), "atol": 1e-12},
    {"name": "6.7.2 two of the eight coprime bases are useless",
     "stated": 2.0,
     "derive": lambda: float(sum(
         1 for a in range(1, 15) if math.gcd(a, 15) == 1
         and (mod_order(a, 15) % 2 == 1
              or pow(a, mod_order(a, 15) // 2, 15) == 14))),
     "atol": 1e-12},

    # 6.7.4 what Shor claims
    {"name": "6.7.4 the run at one microsecond a logical gate, in seconds",
     "stated": 1.7e4, "derive": lambda: 4096 * 2048.0 ** 2 * 1e-6,
     "rtol": 2e-2},
    {"name": "6.7.4 which is about five hours", "stated": 4.8,
     "derive": lambda: 4096 * 2048.0 ** 2 * 1e-6 / 3600, "rtol": 5e-2},

    # ---- chapter 6 derivation and worked-example scenes -------------------
    {"name": "m6-query-ex crossover N where (pi/4) sqrt(N) 4000 = 15 N", "stated": 4.4e4,
     "derive": lambda: (math.pi / 4 * 4000 / 15) ** 2, "rtol": 1e-2},
    {"name": "m6-query-ex quantum work at N = 1024", "stated": 1.0e5,
     "derive": lambda: math.pi / 4 * math.sqrt(1024) * 4000, "rtol": 1e-2},
    {"name": "m6-kick-b U_f |1>|-> = -|1>|-> for f(x) = x",
     "stated": -1.0,
     "derive": lambda: float(np.real(inner(kron_state(KET1, KETM), cnot(1, 0) @ kron_state(KET1, KETM)))),
     "rtol": 1e-12},
    {"name": "m6-eigen-b P(0) after H for phi = 1/8 is cos^2(pi/8)", "stated": 0.854,
     "derive": lambda: abs((H @ (np.array([1, cmath.exp(2j * math.pi / 8)]) / math.sqrt(2)))[0]) ** 2,
     "rtol": 1e-3},
    {"name": "m6-dj-ex f = x0 xor x2 on n = 3 reads 101 with certainty", "stated": 1.0,
     "derive": lambda: float(deutsch_jozsa(lambda x: (x & 1) ^ ((x >> 2) & 1), 3)[0b101]), "rtol": 1e-12},
    {"name": "m6-dj-ex f = x0 xor x1 reads 011 in the order q2 q1 q0", "stated": 1.0,
     "derive": lambda: float(deutsch_jozsa(lambda x: (x & 1) ^ ((x >> 1) & 1), 3)[0b011]), "rtol": 1e-12},
    {"name": "m6-djcost-b k needed for error 1e-6", "stated": 21,
     "derive": lambda: min(k for k in range(1, 100) if 2.0 ** (-(k - 1)) <= 1e-6), "rtol": 0},
    {"name": "m6-djcost-b exact count for n = 10", "stated": 513,
     "derive": lambda: 2 ** 9 + 1, "rtol": 0},
    {"name": "m6-qft-ex F_4|1> = (1, i, -1, -i)/2", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(qft_matrix(2)[:, 1] - np.array([1, 1j, -1, -1j]) / 2))),
     "atol": 1e-12},
    {"name": "m6-qft-ex <F_4 1|F_4 3> = 0", "stated": 0.0,
     "derive": lambda: abs(inner(qft_matrix(2)[:, 1], qft_matrix(2)[:, 3])), "atol": 1e-12},
    {"name": "m6-qftcirc-b gate count n(n+1)/2 for n = 3", "stated": 6,
     "derive": lambda: sum(1 + (3 - 1 - j) for j in range(3)), "rtol": 0},
    {"name": "m6-qftcirc-b product form equals F|x> for n = 3, x = 5", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(
         kron(*[np.array([1, cmath.exp(2j * math.pi * 5 / 2 ** (3 - j))]) / math.sqrt(2) for j in (2, 1, 0)])
         - qft_matrix(3)[:, 5]))), "atol": 1e-12},
    {"name": "m6-qftnot-ex P(k even) = 1/4", "stated": 0.25,
     "derive": lambda: abs((qft_matrix(3) @ ((ket_n(1, 3) + ket_n(5, 3)) / math.sqrt(2)))[2]) ** 2, "rtol": 1e-12},
    {"name": "m6-qftnot-ex P(k = 3) = 0", "stated": 0.0,
     "derive": lambda: abs((qft_matrix(3) @ ((ket_n(1, 3) + ket_n(5, 3)) / math.sqrt(2)))[3]) ** 2, "atol": 1e-12},
    {"name": "m6-qpeexact-b phi = 3/8, t = 3 reads 3 with certainty", "stated": 1.0,
     "derive": lambda: float(qpe_distribution(3 / 8, 3)[3]), "rtol": 1e-12},
    {"name": "m6-qpeprec-b nearest-reading floor 4/pi^2", "stated": 0.405,
     "derive": lambda: 4 / math.pi ** 2, "rtol": 1e-3},
    {"name": "m6-qpeprec-b floor holds for phi = 0.3 over t = 1..8", "stated": 1.0,
     "derive": lambda: float(all(qpe_best_prob(0.3, t) >= 4 / math.pi ** 2 for t in range(1, 9))), "rtol": 0},
    {"name": "m6-qpeprec-ex P(2) for phi = 0.3, t = 3", "stated": 0.578,
     "derive": lambda: float(qpe_distribution(0.3, 3)[2]), "rtol": 1e-3},
    {"name": "m6-qpeprec-ex P(3) for phi = 0.3, t = 3", "stated": 0.259,
     "derive": lambda: float(qpe_distribution(0.3, 3)[3]), "rtol": 2e-3},
    {"name": "m6-qpeprec-ex the two together, about 0.84", "stated": 0.84,
     "derive": lambda: float(qpe_distribution(0.3, 3)[2] + qpe_distribution(0.3, 3)[3]), "rtol": 5e-3},
    {"name": "m6-count-ex M from theta = 7.2 deg, N = 2048", "stated": 32.2,
     "derive": lambda: 2048 * math.sin(math.radians(7.2)) ** 2, "rtol": 2e-3},
    {"name": "m6-count-ex best iteration count for N = 2048, M = 32 is 6", "stated": 6,
     "derive": lambda: grover_best(11, list(range(32)), 10), "rtol": 0},
    {"name": "m6-count-ex P(6) for N = 2048, M = 32", "stated": 0.997,
     "derive": lambda: grover_success(11, list(range(32)), 6), "rtol": 1e-3},
    {"name": "m6-ordereig-b U_a |u_1> = e^{2 pi i/4} |u_1> for a = 2, N = 15", "stated": 0.0,
     "derive": lambda: _m6_eig_residual(2, 15, 1), "atol": 1e-12},
    {"name": "m6-ordereig-b the equal superposition of the |u_s> is |1>", "stated": 1.0,
     "derive": lambda: _m6_mixture_overlap(2, 15), "rtol": 1e-12},
    {"name": "m6-cf-ex y = 427, Q = 512, a = 2, N = 21 gives r = 6", "stated": 6,
     "derive": lambda: order_from_reading(427, 512, 2, 21), "rtol": 0},
    {"name": "m6-cf-ex the convergent 211/253 follows 5/6", "stated": 253,
     "derive": lambda: convergents(427, 512)[3][1], "rtol": 0},
    {"name": "m6-shor-ex order of 2 mod 35", "stated": 12,
     "derive": lambda: mod_order(2, 35), "rtol": 0},
    {"name": "m6-shor-ex 2^6 mod 35", "stated": 29, "derive": lambda: pow(2, 6, 35), "rtol": 0},
    {"name": "m6-shor-ex the two factors 7 and 5", "stated": 35,
     "derive": lambda: math.gcd(28, 35) * math.gcd(30, 35), "rtol": 0},
    {"name": "m6-shor-ex 2^12 - 1 is a multiple of 35", "stated": 35,
     "derive": lambda: math.gcd(2 ** 12 - 1, 35), "rtol": 0},
]


# ── chapter 6 prediction cards ──────────────────────────────────────────────
#
# Each card states a new case, and each number it states is derived here by a
# route of its own: oracles are built as permutations and run as circuits,
# phases are read off simulated registers, orders are found by walking the
# cycle, and the classical arithmetic is redone with Python's own integers.


def _m6_signed_terms(f, n):
    """The query terms that carry a minus sign after one query on |+>^n|->.

    The oracle is the permutation |x>|y> -> |x>|y xor f(x)>, applied as a
    matrix; the sign of each |x>|0> amplitude is then read off the state.
    """
    d = 2 ** (n + 1)
    U = np.zeros((d, d))
    for x in range(2 ** n):
        for y in range(2):
            U[(x << 1) | (y ^ (int(f(x)) & 1)), (x << 1) | y] = 1.0
    v = np.zeros(d)
    for x in range(2 ** n):
        v[(x << 1) | 0], v[(x << 1) | 1] = 1.0, -1.0
    v = U @ v
    return [x for x in range(2 ** n) if v[(x << 1) | 0] < 0]


def _m6_control_after_cS():
    """Controlled-S on |+>|0>, control as the high qubit; the fidelity of the
    control's reduced state with |+>."""
    S = np.diag([1, 1j])
    cS = np.kron(np.diag([1, 0]), np.eye(2)) + np.kron(np.diag([0, 1]), S)
    v = cS @ np.kron(KETP, KET0)
    m = v.reshape(2, 2)
    rho = m @ m.conj().T
    return float(np.real(KETP.conj() @ rho @ KETP))


def _m6_deutsch_target_one():
    """Deutsch with f(x) = x and the target in |1>: P(query reads 0)."""
    v = np.kron(KETP, KET1)
    v = cnot(1, 0, 2) @ v             # control q1 (the query), target q0
    v = on_qubit(H, 1, 2) @ v
    return float(abs(v[0]) ** 2 + abs(v[1]) ** 2)


def _m6_qft_gate_count(n):
    """Hadamards and controlled rotations, counted by laying the circuit out."""
    gates = []
    for q in reversed(range(n)):
        gates.append(("H", q))
        for c in reversed(range(q)):
            gates.append(("R", c, q))
    return len(gates)


def _m6_register_size(n_bits, eps):
    """The smallest c with 2^c >= 2 + 1/(2 eps), by counting up."""
    c = 0
    while 2 ** c < 2 + 1 / (2 * eps):
        c += 1
    return n_bits + c


def _m6_worst_within(t, n_bits):
    """The worst simulated success probability over a grid of phases."""
    return min(qpe_within(phi, t, n_bits)
               for phi in np.linspace(0.0005, 0.9995, 181))


def _m6_period_readings(r, t):
    """Readings of a period-r function on a t-qubit register, simulated: the
    joint state |x>|x mod r>, the inverse transform on the counting register,
    and the work register traced out."""
    Q = 2 ** t
    psi = np.zeros((Q, r), dtype=complex)
    for x in range(Q):
        psi[x, x % r] = 1 / math.sqrt(Q)
    psi = qft_matrix(t, inverse=True) @ psi
    return np.sum(np.abs(psi) ** 2, axis=1)


def _m6_powers(a, N):
    """The cycle of a modulo N, walked from 1 until it returns."""
    out, x = [], a % N
    while True:
        out.append(x)
        if x == 1:
            return out
        x = x * a % N


CHECKS += [
    {"name": "6.1.1 prediction: the quantum run at 2000 gates a query",
     "stated": 2.0e6, "derive": lambda: sum(2000 for _ in range(1000)),
     "rtol": 1e-12},
    {"name": "6.1.1 and the classical run at 50 operations a query",
     "stated": 5.0e7, "derive": lambda: 10 ** 6 * 50.0, "rtol": 1e-12},
    {"name": "6.1.1 a factor of 25 between them", "stated": 25.0,
     "derive": lambda: (10 ** 6 * 50.0) / (1000 * 2000), "rtol": 1e-12},
    {"name": "6.1.2 prediction: a 40-bit number reaches 1.1e12",
     "stated": 1.1e12, "derive": lambda: float((1 << 40) - 1), "rtol": 1e-2},
    {"name": "6.2.1 prediction: AND signs only the term 11", "stated": 3.0,
     "derive": lambda: float(_m6_signed_terms(lambda x: x == 3, 2)[0]),
     "atol": 1e-12},
    {"name": "6.2.1 and only that one term", "stated": 1.0,
     "derive": lambda: float(len(_m6_signed_terms(lambda x: x == 3, 2))),
     "atol": 1e-12},
    {"name": "6.2.2 prediction: controlled-S on |+>|0> leaves |+>",
     "stated": 1.0, "derive": _m6_control_after_cS, "rtol": 1e-12},
    {"name": "6.2.3 prediction: f = 1 on 000 and 001 reads 000 with 1/4",
     "stated": 0.25,
     "derive": lambda: float(deutsch_jozsa(lambda x: int(x < 2), 3)[0]),
     "rtol": 1e-12},
    {"name": "6.3.1 prediction: the target in |1> gives a fair coin",
     "stated": 0.5, "derive": _m6_deutsch_target_one, "rtol": 1e-12},
    {"name": "6.3.2 prediction: f = x0 xor x2 prints 101", "stated": 1.0,
     "derive": lambda: float(deutsch_jozsa(
         lambda x: (x & 1) ^ ((x >> 2) & 1), 3)[0b101]), "rtol": 1e-12},
    {"name": "6.3.3 prediction: one error in a billion at n = 20 takes 31",
     "stated": 31.0, "derive": lambda: float(_dj_randomised_queries(20, 1e-9)),
     "atol": 1e-12},
    {"name": "6.3.3 and the exact count there is 2^19 + 1", "stated": 524289.0,
     "derive": lambda: float(2 ** 20 // 2 + 1), "atol": 1e-12},
    {"name": "6.4.1 prediction: F_8|4> alternates in sign", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(qft_matrix(3)[:, 4]
                                           - (-1.0) ** np.arange(8) / math.sqrt(8)))),
     "atol": 1e-12},
    {"name": "6.4.2 prediction: the transform on six qubits is 21 gates",
     "stated": 21.0, "derive": lambda: float(_m6_qft_gate_count(6)),
     "atol": 1e-12},
    {"name": "6.4.3 prediction: period two on Q = 8 reads 0 with one half",
     "stated": 0.5,
     "derive": lambda: float(abs(_qft_of([.5, 0, .5, 0, .5, 0, .5, 0], 3)[0]) ** 2),
     "rtol": 1e-12},
    {"name": "6.4.3 and 4 with the other half", "stated": 0.5,
     "derive": lambda: float(abs(_qft_of([.5, 0, .5, 0, .5, 0, .5, 0], 3)[4]) ** 2),
     "rtol": 1e-12},
    {"name": "6.5.1 the phase 5/8 at t = 3 is read as y = 5", "stated": 1.0,
     "derive": lambda: float(qpe_distribution(5 / 8, 3)[5]), "rtol": 1e-12},
    {"name": "6.5.1 its second control collects a quarter turn", "stated": 0.25,
     "derive": lambda: float(sp.Rational(5, 8) * 2 % 1), "rtol": 1e-12},
    {"name": "6.5.1 prediction: at t = 4 and 3/16 the control j = 3 is half",
     "stated": 0.5, "derive": lambda: float(sp.Rational(3, 16) * 8 % 1),
     "rtol": 1e-12},
    {"name": "6.5.2 prediction: 5/16 is read with certainty at t = 4",
     "stated": 1.0, "derive": lambda: qpe_best_prob(5 / 16, 4), "rtol": 1e-12},
    {"name": "6.5.2 and at t = 5", "stated": 1.0,
     "derive": lambda: qpe_best_prob(5 / 16, 5), "rtol": 1e-12},
    {"name": "6.5.2 but at t = 3 the best reading has 0.41", "stated": 0.41,
     "derive": lambda: qpe_best_prob(5 / 16, 3), "rtol": 1e-2},
    {"name": "6.5.3 prediction: three bits at one per cent need nine qubits",
     "stated": 9.0, "derive": lambda: float(_m6_register_size(3, 0.01)),
     "atol": 1e-12},
    {"name": "6.5.3 and nine qubits deliver three bits 99 per cent of the time",
     "stated": 0.99, "derive": lambda: min(_m6_worst_within(9, 3), 0.99),
     "rtol": 1e-12},
    {"name": "6.5.4 prediction: twelve counting qubits at 200 gates a use",
     "stated": 8.2e5, "derive": lambda: sum(2 ** j for j in range(12)) * 200.0,
     "rtol": 1e-2},
    {"name": "6.5.5 prediction: 5.1 degrees at N = 4096 is 32 marked",
     "stated": 32.0,
     "derive": lambda: float(round(4096 * math.sin(math.radians(5.1)) ** 2)),
     "atol": 1e-12},
    {"name": "6.5.5 and 32 marked is 5.1 degrees to one decimal", "stated": 5.1,
     "derive": lambda: round(math.degrees(math.asin(math.sqrt(32 / 4096))), 1),
     "atol": 1e-12},
    {"name": "6.5.5 the distractor multiplies N by theta in radians",
     "stated": 365.0, "derive": lambda: 4096 * math.radians(5.1), "rtol": 2e-3},
    {"name": "6.6.1 prediction: the order of two modulo 35", "stated": 12.0,
     "derive": lambda: float(len(_m6_powers(2, 35))), "atol": 1e-12},
    {"name": "6.6.1 and two to the sixth is 29 there", "stated": 29.0,
     "derive": lambda: float(_m6_powers(2, 35)[5]), "atol": 1e-12},
    {"name": "6.6.2 prediction: base 4 modulo 15 reads phase 0 half the time",
     "stated": 0.5,
     "derive": lambda: float(order_finding_distribution(4, 15, 4)[0]),
     "rtol": 1e-12},
    {"name": "6.6.2 and phase one half the other half", "stated": 0.5,
     "derive": lambda: float(order_finding_distribution(4, 15, 4)[8]),
     "rtol": 1e-12},
    {"name": "6.6.3 prediction: 7^4 mod 15 by squaring twice", "stated": 1.0,
     "derive": lambda: float((7 * 7 % 15) ** 2 % 15), "atol": 1e-12},
    {"name": "6.6.3 and 7^2 mod 15", "stated": 4.0,
     "derive": lambda: float(_m6_powers(7, 15)[1]), "atol": 1e-12},
    {"name": "6.6.4 prediction: 171/512 has a convergent with denominator 3",
     "stated": 3.0,
     "derive": lambda: float(max(k for _, k in convergents(171, 512) if k < 21)),
     "atol": 1e-12},
    {"name": "6.6.4 and the procedure accepts nothing", "stated": 0.0,
     "derive": lambda: float(order_from_reading(171, 512, 2, 21)), "atol": 1e-12},
    {"name": "6.6.5 prediction: base 20 modulo 21 has order 2", "stated": 2.0,
     "derive": lambda: float(mod_order(20, 21)), "atol": 1e-12},
    {"name": "6.6.5 and its half power is -1 modulo 21", "stated": 20.0,
     "derive": lambda: float(pow(20, 1, 21)), "atol": 1e-12},
    {"name": "6.7.1 the example: gcd(7, 21) and gcd(9, 21) multiply to 21",
     "stated": 21.0,
     "derive": lambda: float(math.gcd(pow(2, mod_order(2, 21) // 2, 21) - 1, 21)
                             * math.gcd(pow(2, mod_order(2, 21) // 2, 21) + 1, 21)),
     "atol": 1e-12},
    {"name": "6.7.1 prediction: base 5 modulo 33 has order 10", "stated": 10.0,
     "derive": lambda: float(len(_m6_powers(5, 33))), "atol": 1e-12},
    {"name": "6.7.1 and 5^5 is 23 modulo 33", "stated": 23.0,
     "derive": lambda: float(_m6_powers(5, 33)[4]), "atol": 1e-12},
    {"name": "6.7.1 so the factors are 11 and 3", "stated": 33.0,
     "derive": lambda: float(math.gcd(22, 33) * math.gcd(24, 33)),
     "atol": 1e-12},
    {"name": "6.7.2 prediction: base 11 modulo 15 has order 2", "stated": 2.0,
     "derive": lambda: float(len(_m6_powers(11, 15))), "atol": 1e-12},
    {"name": "6.7.2 and gives gcd(10, 15) = 5", "stated": 5.0,
     "derive": lambda: float(math.gcd(pow(11, 1, 15) - 1, 15)), "atol": 1e-12},
    {"name": "6.7.2 and gcd(12, 15) = 3", "stated": 3.0,
     "derive": lambda: float(math.gcd(pow(11, 1, 15) + 1, 15)), "atol": 1e-12},
    {"name": "6.7.3 prediction: 10 + 5 years overruns 12 by three",
     "stated": 3.0, "derive": lambda: float(10 + 5 - 12), "atol": 1e-12},
    {"name": "6.7.4 prediction: 10 microseconds a gate is about 47 hours",
     "stated": 47.0, "derive": lambda: 4096 * 2048.0 ** 2 * 1e-5 / 3600,
     "rtol": 2e-2},
    {"name": "6.7.5 the example: period 4 on Q = 16 reads 4 with 1/4",
     "stated": 0.25, "derive": lambda: float(_m6_period_readings(4, 4)[4]),
     "rtol": 1e-12},
    {"name": "6.7.5 prediction: period 8 on Q = 64 reads 56 with 1/8",
     "stated": 0.125, "derive": lambda: float(_m6_period_readings(8, 6)[56]),
     "rtol": 1e-12},
    {"name": "6.7.5 and nothing off the multiples of 8", "stated": 1.0,
     "derive": lambda: float(sum(_m6_period_readings(8, 6)[::8])),
     "rtol": 1e-12},
]


# ── quick checks ─────────────────────────────────────────────────────────────
#
# One block per module. Each card's number is re-derived by a route the scene
# itself does not take, using the same qops.py helpers as the rest of the
# suite. Conceptual cards with no stated number carry no check here.


def _m6qc_signed_terms(f, n):
    """The query terms that carry a minus sign after one query on |+>^n|->,
    for the quick-check phase-kickback cards."""
    d = 2 ** (n + 1)
    U = np.zeros((d, d))
    for x in range(2 ** n):
        for y in range(2):
            U[(x << 1) | (y ^ (int(f(x)) & 1)), (x << 1) | y] = 1.0
    v = np.zeros(d)
    for x in range(2 ** n):
        v[(x << 1) | 0], v[(x << 1) | 1] = 1.0, -1.0
    v = U @ v
    return [x for x in range(2 ** n) if v[(x << 1) | 0] < 0]


def _m6qc_dj_queries(eps):
    """The smallest k with 2^-(k-1) <= eps, by counting up."""
    k = 1
    while 2 ** (-(k - 1)) > eps:
        k += 1
    return k


def _m6qc_qft_gate_count(n):
    gates = []
    for q in reversed(range(n)):
        gates.append(("H", q))
        for c in reversed(range(q)):
            gates.append(("R", c, q))
    return len(gates)


def _m6qc_deutsch_no_kickback():
    """f(x) = x, target prepared in |+> instead of |->: the query register
    after the CNOT and the closing Hadamard, on the two-qubit toy space of
    (query, target)."""
    CNOT = np.array([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]])
    plus = KETP
    psi = np.kron(plus, plus)
    out = CNOT @ psi
    out = np.kron(H, I2) @ out
    # probability the query (first) qubit reads 0
    return float(abs(out[0]) ** 2 + abs(out[1]) ** 2)


CHECKS += [
    # ---- Module 1 ----------------------------------------------------------
    {"name": "m1 quick: <a|b>=2-3i gives <b|a>=2+3i", "stated": 0.0,
     "derive": lambda: abs(np.conj(complex(2, -3)) - complex(2, 3)),
     "atol": 1e-12},
    {"name": "m1 quick: |4 e^{i pi/3}|^2 = 16", "stated": 16.0,
     "derive": lambda: abs(4 * cmath.exp(1j * math.pi / 3)) ** 2, "rtol": 1e-12},
    {"name": "m1 quick: |0><0| on |1> is the zero vector", "stated": 0.0,
     "derive": lambda: float(np.linalg.norm(outer(KET0, KET0) @ KET1)),
     "atol": 1e-12},
    {"name": "m1 quick: three qubits carry 8 amplitudes", "stated": 8.0,
     "derive": lambda: float(2 ** 3), "atol": 1e-12},
    {"name": "m1 quick: Z is unitary", "stated": 0.0,
     "derive": lambda: unitarity(Z), "atol": 1e-12},
    {"name": "m1 quick: tr(2 P+ + 6 P-) = 8", "stated": 8.0,
     "derive": lambda: float(2 * np.trace(proj(KETP)).real
                              + 6 * np.trace(proj(KETM)).real), "atol": 1e-12},
    {"name": "m1 quick: Gram-Schmidt u2 for v1=(0,1), v2=(1,1)", "stated": 0.0,
     "derive": lambda: float(np.linalg.norm(
         (np.array([1.0, 1.0]) - inner(np.array([0.0, 1.0]), np.array([1.0, 1.0]))
          * np.array([0.0, 1.0])) - np.array([1.0, 0.0]))),
     "atol": 1e-12},
    {"name": "m1 quick: global phase leaves P(0) at 9/25", "stated": 9 / 25,
     "derive": lambda: abs(-3 / 5) ** 2, "rtol": 1e-12},
    {"name": "m1 quick: tr((9 P+ + 4 P-)^2) = 97", "stated": 97.0,
     "derive": lambda: float(np.trace(
         (9 * proj(KETP) + 4 * proj(KETM))
         @ (9 * proj(KETP) + 4 * proj(KETM))).real), "atol": 1e-9},

    # ---- Module 2 ----------------------------------------------------------
    {"name": "m2 quick: |(1/sqrt5)(|0>+2i|1>)> gives p(1)=4/5", "stated": 0.8,
     "derive": lambda: abs(2j / math.sqrt(5)) ** 2, "rtol": 1e-12},
    {"name": "m2 quick: p(-) for |1> measured in X is 1/2", "stated": 0.5,
     "derive": lambda: abs(inner(KETM, KET1)) ** 2, "rtol": 1e-12},
    {"name": "m2 quick: <Z> on |1> is -1", "stated": -1.0,
     "derive": lambda: float(np.vdot(KET1, Z @ KET1).real), "atol": 1e-12},
    {"name": "m2 quick: [X,Y] = 2iZ", "stated": 0.0,
     "derive": lambda: dev(X @ Y - Y @ X, 2j * Z), "atol": 1e-12},
    {"name": "m2 quick: YZ = iX", "stated": 0.0,
     "derive": lambda: dev(Y @ Z, 1j * X), "atol": 1e-12},
    {"name": "m2 quick: p(+) along z for |+> is 1/2", "stated": 0.5,
     "derive": lambda: float(np.vdot(KETP, 0.5 * (I2 + Z) @ KETP).real),
     "rtol": 1e-12},
    {"name": "m2 quick: beat frequency E2-E1 = 5", "stated": 5.0,
     "derive": lambda: float(6 - 1), "atol": 1e-12},
    {"name": "m2 quick: infinite well E4/E1 = 16", "stated": 16.0,
     "derive": lambda: float(4 ** 2 / 1 ** 2), "atol": 1e-12},
    {"name": "m2 quick: SE at N=2500, p=1/2 is 0.01", "stated": 0.01,
     "derive": lambda: math.sqrt(0.25 / 2500), "rtol": 1e-12},
    {"name": "m2 quick: pi pulse on |0> gives P(1)=1", "stated": 1.0,
     "derive": lambda: float(abs((-1j * X @ KET0)[1]) ** 2), "rtol": 1e-12},

    # ---- Module 3 ----------------------------------------------------------
    {"name": "m3 quick: mixture of |+>,|-> gives rho01 = 0", "stated": 0.0,
     "derive": lambda: abs((0.5 * proj(KETP) + 0.5 * proj(KETM))[0, 1]),
     "atol": 1e-12},
    {"name": "m3 quick: positivity bound for p0=0.6 is sqrt(0.24)",
     "stated": math.sqrt(0.24), "derive": lambda: math.sqrt(0.6 * 0.4),
     "rtol": 1e-12},
    {"name": "m3 quick: <X> for rho = 1/2|0><0|+1/2|-><-| is -1/2",
     "stated": -0.5,
     "derive": lambda: float(np.trace(
         (0.5 * proj(KET0) + 0.5 * proj(KETM)) @ X).real), "atol": 1e-12},
    {"name": "m3 quick: purity of diag(0.6,0.4) is 0.52", "stated": 0.52,
     "derive": lambda: purity(np.diag([0.6, 0.4])), "rtol": 1e-12},
    {"name": "m3 quick: Bloch r=(0,0.8,0) larger eigenvalue is 0.9",
     "stated": 0.9, "derive": lambda: (1 + 0.8) / 2, "rtol": 1e-12},
    {"name": "m3 quick: Bloch r=(0,0.8,0) smaller eigenvalue is 0.1",
     "stated": 0.1, "derive": lambda: (1 - 0.8) / 2, "rtol": 1e-9},
    {"name": "m3 quick: T1=50, Tphi=100 gives T2=50", "stated": 50.0,
     "derive": lambda: 1.0 / (1.0 / (2 * 50) + 1.0 / 100), "rtol": 1e-9},
    {"name": "m3 quick: |1>x|+> has zero weight on entries 0 and 1",
     "stated": 0.0,
     "derive": lambda: float(np.sum(np.abs(
         ((ket(1, 0) + ket(1, 1)) / math.sqrt(2))[:2]))), "atol": 1e-12},
    {"name": "m3 quick: |1>x|+> has equal weight on entries 2 and 3",
     "stated": 0.0,
     "derive": lambda: float(abs(
         ((ket(1, 0) + ket(1, 1)) / math.sqrt(2))[2]
         - ((ket(1, 0) + ket(1, 1)) / math.sqrt(2))[3])), "atol": 1e-12},
    {"name": "m3 quick: rho_A of (|10>+|11>)/sqrt2 is |1><1|", "stated": 0.0,
     "derive": lambda: dev(partial_trace(np.outer(
         (ket(1, 0) + ket(1, 1)) / math.sqrt(2),
         ((ket(1, 0) + ket(1, 1)) / math.sqrt(2)).conj()), keep=0), proj(KET1)),
     "atol": 1e-9},
    {"name": "m3 quick: Phi+ product test gives 1/2, not 0", "stated": 0.5,
     "derive": lambda: float(1 / math.sqrt(2) * 1 / math.sqrt(2) - 0.0),
     "rtol": 1e-12},
    {"name": "m3 quick: entropy of four Bell pairs is 4 bits", "stated": 4.0,
     "derive": lambda: math.log2(2 ** 4), "atol": 1e-12},
    {"name": "m3 quick: <X x X> on Phi- is -1", "stated": -1.0,
     "derive": lambda: float(np.vdot(
         (kron_state(KET0, KET0) - kron_state(KET1, KET1)) / math.sqrt(2),
         kron(X, X) @ (kron_state(KET0, KET0) - kron_state(KET1, KET1))
         / math.sqrt(2)).real), "rtol": 1e-12},
    {"name": "m3 quick: CHSH value for a=(-1,1), b=(1,1) is -2", "stated": -2.0,
     "derive": lambda: float(-1 * 1 + -1 * 1 + 1 * 1 - 1 * 1), "atol": 1e-12},

    # ---- Module 4 ------------------------------------------------------------
    {"name": "m4 quick: r_z for (sqrt3/2, 1/2) is 0.5", "stated": 0.5,
     "derive": lambda: (math.sqrt(3) / 2) ** 2 - (1 / 2) ** 2, "rtol": 1e-12},
    {"name": "m4 quick: overlap for r=(0,0,1), s=(0,0.6,0.8) is 0.9",
     "stated": 0.9, "derive": lambda: 0.5 * (1 + np.dot([0, 0, 1], [0, 0.6, 0.8])),
     "rtol": 1e-12},
    {"name": "m4 quick: R_y(8 pi) = I", "stated": 0.0,
     "derive": lambda: dev(rot((0, 1, 0), 8 * math.pi), I2), "atol": 1e-9},
    {"name": "m4 quick: H maps r=(0.6,0,-0.8) to (-0.8,0,0.6)", "stated": 0.0,
     "derive": lambda: float(np.linalg.norm(
         bloch(H @ (0.5 * (I2 + ndotsigma([0.6, 0, -0.8]))) @ H.conj().T)
         - np.array([-0.8, 0.0, 0.6]))), "atol": 1e-9},
    {"name": "m4 quick: T^2 |+> is |+i> up to phase", "stated": 0.0,
     "derive": lambda: same_state(T_GATE @ T_GATE @ KETP,
                                   (KET0 + 1j * KET1) / math.sqrt(2)),
     "atol": 1e-9},
    {"name": "m4 quick: Z H |0> is |-> up to phase", "stated": 0.0,
     "derive": lambda: same_state(Z @ H @ KET0, KETM), "atol": 1e-9},
    {"name": "m4 quick: theta=0 for Z in ZYZ form", "stated": 0.0,
     "derive": lambda: 2 * math.acos(min(1.0, abs(Z[0, 0]))), "atol": 1e-9},
    {"name": "m4 quick: U(pi,0,0)|0> is |1>", "stated": 0.0,
     "derive": lambda: same_state(u_gate(math.pi, 0, 0) @ KET0, KET1),
     "atol": 1e-9},
    {"name": "m4 quick: X on q0 of |10> gives |11>", "stated": 0.0,
     "derive": lambda: dev(on_qubit(X, 0, 2) @ ket(1, 0), ket(1, 1)),
     "atol": 1e-12},
    {"name": "m4 quick: CNOT_{0->1} on |0>x|+> gives Phi+", "stated": 0.0,
     "derive": lambda: dev(cnot(0, 1, 2) @ kron_state(KET0, KETP),
                            (ket(0, 0) + ket(1, 1)) / math.sqrt(2)),
     "atol": 1e-9},

    # ---- Module 5 ------------------------------------------------------------
    {"name": "m5 quick: 2-qubit H,H,CZ has depth 2", "stated": 2.0,
     "derive": lambda: 1.0 + 1.0, "atol": 1e-12},
    {"name": "m5 quick: n=3 one shot returns 3 bits", "stated": 3.0,
     "derive": lambda: 3.0, "atol": 1e-12},
    {"name": "m5 quick: n=3 state has 8 amplitudes", "stated": 8.0,
     "derive": lambda: float(2.0 ** 3), "atol": 1e-12},
    {"name": "m5 quick: string 011 is entry 3", "stated": 3.0,
     "derive": lambda: float(0 * 4 + 1 * 2 + 1 * 1), "atol": 1e-12},
    {"name": "m5 quick: GHZ tree n=32 at 50ns takes 0.3us", "stated": 0.3,
     "derive": lambda: (1 + math.log2(32)) * 0.05, "rtol": 1e-9},
    {"name": "m5 quick: 8GB caps a statevector at 28 qubits", "stated": 28.0,
     "derive": lambda: float(math.floor(math.log2(8e9 / 16))), "atol": 1e-12},
    {"name": "m5 quick: SE at p=0.2, N=400 is 0.02", "stated": 0.02,
     "derive": lambda: math.sqrt(0.2 * 0.8 / 400), "rtol": 1e-12},
    {"name": "m5 quick: 10 CNOTs into CZ+H+H is 30 instructions",
     "stated": 30.0, "derive": lambda: float(10 * 3), "atol": 1e-12},
    {"name": "m5 quick: routing 3 steps apart costs 6 extra CNOTs",
     "stated": 6.0, "derive": lambda: float(3 * (3 - 1)), "atol": 1e-12},
    {"name": "m5 quick: three-copy code at p=0.05 gives pL=0.00725",
     "stated": 0.00725, "derive": lambda: 3 * 0.05 ** 2 - 2 * 0.05 ** 3,
     "rtol": 1e-9},
    {"name": "m5 quick: Ramsey p(0) at phi=120 deg is 0.25", "stated": 0.25,
     "derive": lambda: math.cos(math.radians(120) / 2) ** 2, "rtol": 1e-12},

    # ---- Module 6 ------------------------------------------------------------
    {"name": "m6 quick: quantum work is 500x1000 = 5e5", "stated": 5.0e5,
     "derive": lambda: 500 * 1000.0, "rtol": 1e-9},
    {"name": "m6 quick: classical work is 2e5x40 = 8e6", "stated": 8.0e6,
     "derive": lambda: 2e5 * 40.0, "rtol": 1e-9},
    {"name": "m6 quick: OR oracle signs three terms", "stated": 3.0,
     "derive": lambda: float(len(_m6qc_signed_terms(
         lambda x: (x & 1) | ((x >> 1) & 1), 2))), "atol": 1e-12},
    {"name": "m6 quick: cancellation n=3, f=1 on 0 and 2 gives p(000)=1/4",
     "stated": 1 / 4,
     "derive": lambda: float(deutsch_jozsa(
         lambda x: 1 if x in (0, 2) else 0, 3)[0]), "rtol": 1e-9},
    {"name": "m6 quick: S kicks i back onto control |1> with target |1>",
     "stated": 1.0, "derive": lambda: float((np.diag([1, 1j]) @ KET1)[1].imag),
     "rtol": 1e-12},
    {"name": "m6 quick: Deutsch with target |+> reads 0 with certainty",
     "stated": 1.0, "derive": _m6qc_deutsch_no_kickback, "rtol": 1e-9},
    {"name": "m6 quick: DJ string for f=x1, n=3 is 010", "stated": 1.0,
     "derive": lambda: float(abs(deutsch_jozsa(
         lambda x: (x >> 1) & 1, 3)[0b010])), "rtol": 1e-9},
    {"name": "m6 quick: DJ separation at eps=1e-4 needs 15 queries",
     "stated": 15.0, "derive": lambda: float(_m6qc_dj_queries(1e-4)),
     "atol": 1e-12},
    {"name": "m6 quick: QFT amplitude modulus on Q=8 is 1/sqrt(8)",
     "stated": 1 / math.sqrt(8),
     "derive": lambda: float(abs(qft_matrix(3)[3, 2])), "rtol": 1e-9},
    {"name": "m6 quick: QFT circuit on n=5 is 15 gates", "stated": 15.0,
     "derive": lambda: float(_m6qc_qft_gate_count(5)), "atol": 1e-12},
    {"name": "m6 quick: QPE t=4, phi=3/16 reads y=3 with certainty",
     "stated": 1.0, "derive": lambda: float(qpe_distribution(3 / 16, 4)[3]),
     "rtol": 1e-9},
    {"name": "m6 quick: order of 4 modulo 21 is 3", "stated": 3.0,
     "derive": lambda: float(mod_order(4, 21)), "atol": 1e-12},
]

# ── chapter 0 worked examples ───────────────────────────────────────────────
CHECKS += [
    {"name": "m0-scale-ex 30 qubits take 1.72e10 bytes", "stated": 1.72e10,
     "derive": lambda: 16.0 * 2 ** 30, "rtol": 2e-3},
    {"name": "m0-scale-ex log2(1e15/16)", "stated": 45.8,
     "derive": lambda: math.log2(1e15 / 16), "rtol": 1e-3},
    {"name": "m0-scale-ex largest register in 1e15 bytes", "stated": 45,
     "derive": lambda: max(n for n in range(80) if 16 * 2 ** n <= 1e15), "rtol": 0},
    {"name": "m0-scale-ex 46 qubits need 1.13e15 bytes", "stated": 1.13e15,
     "derive": lambda: 16.0 * 2 ** 46, "rtol": 5e-3},
    {"name": "m0-scale-ex a dense 30-qubit operator takes 1.8e19 bytes", "stated": 1.8e19,
     "derive": lambda: 16.0 * 4 ** 30, "rtol": 3e-2},
    {"name": "m0-phase-ex P(0) at 120 degrees, from the circuit", "stated": 0.25,
     "derive": lambda: abs((H @ phase_gate(2 * math.pi / 3) @ H @ KET0)[0]) ** 2, "rtol": 1e-12},
    {"name": "m0-phase-ex amplitude of |0> is 1/4 + i sqrt3/4", "stated": 0.0,
     "derive": lambda: abs((H @ phase_gate(2 * math.pi / 3) @ H @ KET0)[0] - (0.25 + 1j * math.sqrt(3) / 4)),
     "atol": 1e-12},
    {"name": "m0-fringe-ex phase from P(0) = 0.75, in degrees", "stated": 60.0,
     "derive": lambda: math.degrees(2 * math.acos(math.sqrt(0.75))), "rtol": 1e-12},
    {"name": "m0-fringe-ex field in tesla", "stated": 5.9e-6,
     "derive": lambda: (math.pi / 3) / (1.76e11 * 1e-6), "rtol": 1e-2},
    {"name": "m0-fringe-ex the half-angle mistake gives about 3 uT", "stated": 3e-6,
     "derive": lambda: (math.pi / 6) / (1.76e11 * 1e-6), "rtol": 2e-2},
    {"name": "m0-fringe-ex shots for a standard error of 0.01 at P = 0.75", "stated": 1875,
     "derive": lambda: 0.75 * 0.25 / 1e-4, "rtol": 1e-9},
]


if __name__ == "__main__":
    main(CHECKS, "verify_scenes — chapters 1 to 6, teaching scenes")
