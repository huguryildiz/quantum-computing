"""Re-derives every number the lecture notes of chapter 1 (notes/src/c1.js) state.

Modelled on the reference suite in signals-and-systems/verify/notes_c1.py, but built
on this repo's own runner (`qcheck.py`) and operators (`qops.py`). Every check below
reaches its number by a route the notes do not take: a hand overlap is checked
symbolically or against a matrix exponential, a hand-eigendecomposition is checked
against `numpy.linalg.eigvalsh`, and so on. Copying the page's own arithmetic into
Python would only confirm that JavaScript and Python agree about multiplication.

Numbers already re-derived in `verify_scenes.py` for an identical scene claim are
not repeated here unless the notes state them independently (a different example,
a different route, or a number the scene never prints).
"""

from __future__ import annotations

import math
import os
import sys

import numpy as np
import sympy as sp
from scipy.integrate import quad
from scipy.linalg import expm, sqrtm

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from qcheck import main                                       # noqa: E402
from qops import (H, I2, KET0, KET1, KETM, KETP, X, Y, Z,       # noqa: E402
                  inner, ket, kron, outer)


# ── 1.1 · Example 1.2, an overlap with the conjugate in the right place ─────


def _example_1_2_overlap():
    """<a|b> for a = (1,i)/sqrt2, b = (1,-i)/sqrt2, done symbolically.

    The notes compute this by writing out the bra by hand. SymPy is given the
    two kets and told to conjugate and multiply, so agreement is a check on the
    hand arithmetic rather than a restatement of it.
    """
    r = 1 / sp.sqrt(2)
    a = sp.Matrix([r, r * sp.I])
    b = sp.Matrix([r, -r * sp.I])
    return complex(sp.simplify((a.conjugate().T * b)[0, 0])).real


def _example_1_2_wrong_way():
    """The value the notes' error box warns about: the same sum without the
    conjugate. Built from the definition of the unconjugated bilinear form,
    not from calling the correct routine and pretending the conjugate was
    skipped."""
    r = 1 / sp.sqrt(2)
    a = sp.Matrix([r, r * sp.I])
    b = sp.Matrix([r, -r * sp.I])
    return complex(sp.simplify((a.T * b)[0, 0])).real


# ── 1.4 · Example 1.5, Gram-Schmidt in the plane ────────────────────────────


def _example_1_5_e1_first_entry():
    """e1 = v1/||v1|| for v1=(1,1), against a QR factorisation.

    QR uses Householder reflections and never subtracts a projection, so it is
    an independent route to the same first basis vector.
    """
    V = np.array([[1.0, 1.0], [1.0, 0.0]])
    Q, _ = np.linalg.qr(V)
    # QR may fix either overall sign; compare magnitudes of the two entries.
    return abs(float(Q[0, 0]))


def _example_1_5_e2_orthogonal_to_e1():
    """<e1|e2> for the notes' own e1=(1,1)/sqrt2 and e2=(1,-1)/sqrt2, done by
    direct inner product rather than by trusting the subtraction step."""
    e1 = np.array([1.0, 1.0]) / math.sqrt(2)
    e2 = np.array([1.0, -1.0]) / math.sqrt(2)
    return float(np.vdot(e1, e2))


def _example_1_5_u2_length_by_qr():
    """The length of u2 = (1/2,-1/2), against the R factor of a QR
    decomposition of the same two columns (|R[1,1]| is that length)."""
    V = np.array([[1.0, 1.0], [1.0, 0.0]])
    _, R = np.linalg.qr(V)
    return abs(float(R[1, 1]))


# ── 1.6 · Derivation 1.6, the half angle: a rotation about z ────────────────


def _halfangle_cos_pi_over_6():
    return float(sp.cos(sp.pi / 6))


def _halfangle_sin_pi_over_6():
    return float(sp.sin(sp.pi / 6))


def _halfangle_relative_phase():
    """The relative phase between the two diagonal entries of R_z(pi/3),
    reached from the matrix exponential (expm) rather than from the closed
    form the notes derive.

    R_z(pi/3) = exp(-i (pi/3) Z / 2). Its two diagonal entries are
    e^{-i pi/6} and e^{i pi/6}; the phase between them is the difference of
    their arguments.
    """
    Rz = expm(-1j * (math.pi / 3) * Z / 2)
    return float(np.angle(Rz[1, 1]) - np.angle(Rz[0, 0]))


def _halfangle_unitarity():
    """U^dagger U = I for the same matrix, checked directly (not assumed)."""
    Rz = expm(-1j * (math.pi / 3) * Z / 2)
    return float(np.linalg.norm(Rz.conj().T @ Rz - I2))


# ── 1.6 · full turn of a Pauli rotation ──────────────────────────────────────


def _full_turn_cosine():
    """cos(theta/2) at theta = 2 pi, from the trig function directly."""
    return math.cos(2 * math.pi / 2)


def _full_turn_sine():
    return math.sin(2 * math.pi / 2)


def _full_turn_matrix_is_minus_identity():
    """exp(-i(2 pi)Z/2) = -I, via expm, independent of the cos/sin closed form
    the figure and its caption both use."""
    return float(np.linalg.norm(expm(-1j * (2 * math.pi) * Z / 2) - (-I2)))


# ── 1.1 · the overlap figure's three marked points ──────────────────────────


def _overlap_figure_theta_0():
    """|<0|psi(theta)>|^2 at theta=0, with psi(theta) produced by the matrix
    exponential exp(-i theta Y/2)|0> rather than by writing cos/sin down."""
    psi = expm(-1j * 0.0 * Y / 2) @ KET0
    return abs(inner(KET0, psi)) ** 2


def _overlap_figure_theta_pi_over_2():
    psi = expm(-1j * (math.pi / 2) * Y / 2) @ KET0
    return abs(inner(KET0, psi)) ** 2


def _overlap_figure_theta_pi():
    psi = expm(-1j * math.pi * Y / 2) @ KET0
    return abs(inner(KET0, psi)) ** 2


# ── 1.7 · Example 1.9, a spectral decomposition end to end ──────────────────

A_EX_1_9 = np.array([[2, 1], [1, 2]], dtype=complex)


def _example_1_9_eigenvalue_plus():
    """The larger eigenvalue of A = [[2,1],[1,2]], from eigvalsh rather than
    from the characteristic-polynomial route the notes take."""
    return float(np.max(np.linalg.eigvalsh(A_EX_1_9)))


def _example_1_9_eigenvalue_minus():
    return float(np.min(np.linalg.eigvalsh(A_EX_1_9)))


def _example_1_9_trace_check():
    """Sum of eigenvalues equals the trace: 3 + 1 = 4."""
    return float(np.sum(np.linalg.eigvalsh(A_EX_1_9)))


def _example_1_9_det_check():
    """Product of eigenvalues equals the determinant: 3 * 1 = 3."""
    lam = np.linalg.eigvalsh(A_EX_1_9)
    return float(lam[0] * lam[1])


def _example_1_9_exponential_at_zero_is_identity():
    """e^{-iAt} at t=0 equals I, from the spectral sum sum_k e^{-i lambda_k t} P_k
    built from eigh's own eigenvectors -- not assumed, evaluated at t=0."""
    lam, vec = np.linalg.eigh(A_EX_1_9)
    t = 0.0
    out = sum(np.exp(-1j * l * t) * np.outer(vec[:, k], vec[:, k].conj())
               for k, l in enumerate(lam))
    return float(np.linalg.norm(out - I2))


# ── 1.7 · the entrywise-exponential trap ────────────────────────────────────

X_REAL = np.array([[0, 1], [1, 0]], dtype=complex)


def _exp_of_x_diagonal_entry():
    """cosh(1), the (0,0) and (1,1) entry of e^X for X the bit-flip matrix,
    via scipy's expm (scaling-and-squaring), independent of the cosh/sinh
    closed form the notes state."""
    return float(np.real(expm(X_REAL)[0, 0]))


def _exp_of_x_offdiagonal_entry():
    """sinh(1), the off-diagonal entry of e^X, via expm."""
    return float(np.real(expm(X_REAL)[0, 1]))


def _exp_of_x_eigenvalues():
    """The eigenvalues of e^X are e and e^{-1}, read off expm's own output
    rather than computed as exp(+-1) directly."""
    return float(np.max(np.linalg.eigvalsh(expm(X_REAL))))


def _entrywise_exponential_is_wrong():
    """The number the error box warns about: exponentiating each entry of X
    separately, [[1,e],[e,1]], and reading its largest eigenvalue -- which the
    notes say is negative-eigenvalue nonsense (1 - e < 0) and not the matrix
    exponential at all."""
    wrong = np.array([[1.0, math.e], [math.e, 1.0]])
    return float(np.min(np.linalg.eigvalsh(wrong)))


# ── Step-form examples and derivations added to match the teaching scenes ───
# Each function reaches the page's number from the definition (a matrix, an
# integral, a factorisation), never by repeating the page's own arithmetic.


KETPI = (KET0 + 1j * KET1) / math.sqrt(2)    # |+i>
KETMI = (KET0 - 1j * KET1) / math.sqrt(2)    # |-i>


def _unit_up_to_phase(u, v):
    """|<u|v>| for two unit vectors: 1 exactly when they agree up to a phase."""
    return abs(np.vdot(u / np.linalg.norm(u), v / np.linalg.norm(v)))


# 1.1 · Example 1.1, normalising |0> + 2i|1>
V_EX_1_1 = np.array([1, 2j])


def _ex11_norm_sq():
    """<v|v> by np.vdot, the conjugating inner product."""
    return float(np.vdot(V_EX_1_1, V_EX_1_1).real)


def _ex11_beta_sq():
    """|beta|^2 after dividing the column by its 2-norm."""
    psi = V_EX_1_1 / np.linalg.norm(V_EX_1_1)
    return float(abs(psi[1]) ** 2)


def _ex11_alpha_sq():
    psi = V_EX_1_1 / np.linalg.norm(V_EX_1_1)
    return float(abs(psi[0]) ** 2)


def _ex11_wrong_length():
    """The common error: sum of plain squares, no conjugate (bilinear form)."""
    return float((V_EX_1_1 @ V_EX_1_1).real)


# 1.1 · Derivation 1.1, conjugate symmetry on a=(1,i), b=(2,1)
A_D11 = np.array([1, 1j])
B_D11 = np.array([2, 1])


def _d11_ab_real():
    return float(np.vdot(A_D11, B_D11).real)


def _d11_ab_imag():
    return float(np.vdot(A_D11, B_D11).imag)


def _d11_ba_imag():
    return float(np.vdot(B_D11, A_D11).imag)


def _d11_no_conjugate_length():
    """(1,i) without the conjugate: 1 + i^2."""
    return float(abs(A_D11 @ A_D11))


# 1.1 · Example 1.3, |1> in the Y basis
def _ex13_coeff_plus_imag():
    """Im <+i|1>, with the bra formed by np.vdot."""
    return float(np.vdot(KETPI, KET1).imag)


def _ex13_coeff_minus_imag():
    return float(np.vdot(KETMI, KET1).imag)


def _ex13_rebuild_error():
    """|| sum_k <k|1> |k> - |1> || over the Y basis."""
    rebuilt = np.vdot(KETPI, KET1) * KETPI + np.vdot(KETMI, KET1) * KETMI
    return float(np.linalg.norm(rebuilt - KET1))


def _ex13_slip_on_one():
    """Unconjugated coefficients rebuild -|1>: second entry of the result."""
    rebuilt = (KETPI @ KET1) * KETPI + (KETMI @ KET1) * KETMI
    return float(rebuilt[1].real)


def _ex13_slip_on_plus():
    """Unconjugated coefficients turn |+> into |->: fidelity with |->."""
    rebuilt = (KETPI @ KETP) * KETPI + (KETMI @ KETP) * KETMI
    return _unit_up_to_phase(rebuilt, KETM)


# 1.2 · Derivation 1.2, polar form of -1+i and of (-1+i) i
def _d12_modulus():
    return float(abs(-1 + 1j))


def _d12_phase():
    return float(np.angle(-1 + 1j))


def _d12_product_phase():
    """Argument of (-1+i)*i, mapped into [0, 2 pi)."""
    return float(np.angle((-1 + 1j) * 1j) % (2 * math.pi))


def _d12_product_modulus():
    return float(abs((-1 + 1j) * 1j))


# 1.2 · Example 1.4, (|0> + e^{i phi}|1>)/sqrt2 through H
def _p0_after_h(phase):
    psi = (KET0 + phase * KET1) / math.sqrt(2)
    return float(abs((H @ psi)[0]) ** 2)


def _ex14_p0():
    return _p0_after_h(1j)


def _ex14_p1():
    psi = (KET0 + 1j * KET1) / math.sqrt(2)
    return float(abs((H @ psi)[1]) ** 2)


def _ex14_phase_plus_one():
    return _p0_after_h(1)


def _ex14_phase_minus_one():
    return _p0_after_h(-1)


# 1.3 · the three derivations of section 1.3
def _d13_outer_action():
    """|+><0| (alpha, beta) - alpha |+> for an arbitrary column."""
    v = np.array([0.3 - 0.4j, 0.7 + 0.2j])
    return float(np.linalg.norm(outer(KETP, KET0) @ v - v[0] * KETP))


def _d13_projection_length():
    """|| |1><1| v || for v = (sqrt3/2, 1/2)."""
    v = np.array([math.sqrt(3) / 2, 0.5])
    return float(np.linalg.norm(outer(KET1, KET1) @ v))


def _d13_x_basis_resolves_identity():
    return float(np.linalg.norm(outer(KETP, KETP) + outer(KETM, KETM) - I2))


# 1.4 · Example 1.5 common error, and Example 1.6 in three dimensions
def _ex15_wrong_subtraction():
    """<v1 | v2 - <v1|v2> v1> for v1=(1,1), v2=(1,0)."""
    v1, v2 = np.array([1.0, 1.0]), np.array([1.0, 0.0])
    return float(np.dot(v1, v2 - np.dot(v1, v2) * v1))


V3D = np.array([[1.0, 1.0, 0.0], [1.0, 0.0, 1.0], [0.0, 1.0, 1.0]]).T   # columns v1, v2, v3


def _ex16_e2_matches():
    """Second column of a Householder QR against (1,-1,2)/sqrt6, up to sign."""
    Q, _ = np.linalg.qr(V3D)
    return _unit_up_to_phase(Q[:, 1], np.array([1.0, -1.0, 2.0]))


def _ex16_e3_matches():
    Q, _ = np.linalg.qr(V3D)
    return _unit_up_to_phase(Q[:, 2], np.array([-1.0, 1.0, 1.0]))


def _ex16_u2_norm_sq():
    """|R[1,1]|^2 of the QR factor is ||u2||^2."""
    _, R = np.linalg.qr(V3D)
    return float(R[1, 1] ** 2)


def _ex16_u3_norm_sq():
    _, R = np.linalg.qr(V3D)
    return float(R[2, 2] ** 2)


def _ex16_overlap_e2_v3():
    """|R[1,2]| is |<e2|v3>|."""
    _, R = np.linalg.qr(V3D)
    return float(abs(R[1, 2]))


def _ex16_wrong_subtraction():
    """<v1 | v2 - v1> with v1=(1,1,0), v2=(1,0,1): not zero."""
    v1, v2 = V3D[:, 0], V3D[:, 1]
    return float(np.dot(v1, v2 - np.dot(v1, v2) * v1))


# 1.5 · Example 1.7 memory, and Derivation 1.5 on product states
def _ex17_bytes_30():
    return float(np.complex128(0).nbytes * (1 << 30))


def _ex17_bytes_50():
    return float(np.complex128(0).nbytes * (1 << 50))


def _ex17_ratio():
    return float((1 << 50) // (1 << 30))


def _ex17_wrong_bytes():
    return float(np.complex128(0).nbytes * 2 * 30)


def _d15_x_on_left():
    """(X kron I)|10> against |00>, with the register order |q1 q0>."""
    return float(np.linalg.norm(kron(X, I2) @ ket(1, 0) - ket(0, 0)))


def _d15_product_overlap():
    return float(abs(np.vdot(np.kron(KET0, KETP), np.kron(KET0, KETM))))


# 1.6 · adjoint, Hermitian example, unitary, Pauli exponential, half angle
A_D16 = np.array([[1, 2j], [2j, 3]])
A_EX_1_8 = np.array([[3, 1 - 1j], [1 + 1j, 2]])


def _d16_adjoint_entry_imag():
    return float(A_D16.conj().T[0, 1].imag)


def _d16_product_rule():
    rng = np.random.default_rng(7)
    A = rng.normal(size=(3, 3)) + 1j * rng.normal(size=(3, 3))
    B = rng.normal(size=(3, 3)) + 1j * rng.normal(size=(3, 3))
    return float(np.linalg.norm((A @ B).conj().T - B.conj().T @ A.conj().T))


def _ex18_eig_low():
    return float(np.min(np.linalg.eigvalsh(A_EX_1_8)))


def _ex18_eig_high():
    return float(np.max(np.linalg.eigvalsh(A_EX_1_8)))


def _ex18_vec_for_4():
    lam, vec = np.linalg.eigh(A_EX_1_8)
    return _unit_up_to_phase(vec[:, np.argmax(lam)], np.array([1 - 1j, 1]))


def _ex18_vec_for_1():
    lam, vec = np.linalg.eigh(A_EX_1_8)
    return _unit_up_to_phase(vec[:, np.argmin(lam)], np.array([1 - 1j, -2]))


def _ex18_orthogonal():
    v = np.array([1 - 1j, 1]) / math.sqrt(3)
    w = np.array([1 - 1j, -2]) / math.sqrt(6)
    return float(abs(np.vdot(v, w)))


def _ex18_wrong_polynomial_has_complex_roots():
    """1 when both roots of lambda^2 - 5 lambda + 6 + 2i have a non-zero
    imaginary part, so no Hermitian matrix could have that polynomial."""
    return float(np.all(np.abs(np.roots([1, -5, 6 + 2j]).imag) > 1e-6))


U_D16 = np.array([[0, 1j], [1j, 0]])


def _d16_unitary():
    return float(np.linalg.norm(U_D16.conj().T @ U_D16 - I2))


def _d16_unitary_eig_modulus():
    return float(np.max(np.abs(np.linalg.eigvals(U_D16))))


def _d16_unitary_eig_imag():
    return float(np.max(np.linalg.eigvals(U_D16).imag))


def _d16_pauli_exp_at_pi():
    """expm(-i pi X/2) against -iX."""
    return float(np.linalg.norm(expm(-1j * math.pi * X / 2) - (-1j * X)))


def _d16_rz_four_pi():
    return float(np.linalg.norm(expm(-1j * 4 * math.pi * Z / 2) - I2))


# 1.7 · spectral rebuild and square root
P_PLUS, P_MINUS = outer(KETP, KETP), outer(KETM, KETM)


def _d17_rebuild_diag():
    return float((4 * P_PLUS - P_MINUS)[0, 0].real)


def _d17_rebuild_off():
    return float((4 * P_PLUS - P_MINUS)[0, 1].real)


def _d17_rebuild_det():
    return float(np.linalg.det(4 * P_PLUS - P_MINUS).real)


def _d17_sqrt_diag():
    """scipy's sqrtm (Schur method) of 4P+ + 9P-, entry (0,0)."""
    return float(sqrtm(4 * P_PLUS + 9 * P_MINUS)[0, 0].real)


def _d17_sqrt_off():
    return float(sqrtm(4 * P_PLUS + 9 * P_MINUS)[0, 1].real)


def _d17_square_diag():
    return float((4 * P_PLUS + 9 * P_MINUS)[0, 0].real)


def _d17_square_off():
    return float((4 * P_PLUS + 9 * P_MINUS)[0, 1].real)


# 1.8 · Example 1.10
def _ex110_outer_form():
    return float(np.linalg.norm(outer(KET0, KET1) + outer(KET1, KET0) - X))


def _ex110_expectation():
    return float(np.vdot(KETP, X @ KETP).real)


# 1.9 · function inner products and Parseval, by quadrature
def _d19_sin_cos():
    return quad(lambda x: math.sin(x) * math.cos(x) / math.pi, -math.pi, math.pi)[0]


def _d19_sin_norm():
    return quad(lambda x: math.sin(x) ** 2 / math.pi, -math.pi, math.pi)[0]


def _d19_const_norm():
    return math.sqrt(quad(lambda x: 1.0, 0, 4)[0])


def _parseval_f(x):
    """f = sqrt(.5) u1 + sqrt(.3) u2 + sqrt(.2) u3 with u_n = sin(n x)/sqrt(pi)."""
    c = (math.sqrt(0.5), math.sqrt(0.3), math.sqrt(0.2))
    return sum(cn * math.sin((n + 1) * x) / math.sqrt(math.pi) for n, cn in enumerate(c))


def _d19_parseval_norm():
    return quad(lambda x: _parseval_f(x) ** 2, -math.pi, math.pi, limit=200)[0]


def _d19_truncation_error():
    """Squared integral error of f minus its first two terms."""
    c = (math.sqrt(0.5), math.sqrt(0.3))
    g = lambda x: _parseval_f(x) - sum(cn * math.sin((n + 1) * x) / math.sqrt(math.pi)
                                       for n, cn in enumerate(c))
    return quad(lambda x: g(x) ** 2, -math.pi, math.pi, limit=200)[0]


def _ex16_overlap_e1_v2():
    """|R[0,1]| is |<e1|v2>|."""
    _, R = np.linalg.qr(V3D)
    return float(abs(R[0, 1]))


def _ex16_overlap_e1_v3():
    _, R = np.linalg.qr(V3D)
    return float(abs(R[0, 2]))


def _ex16_u3_norm():
    _, R = np.linalg.qr(V3D)
    return float(abs(R[2, 2]))


def _ex18_trace():
    return float(np.sum(np.linalg.eigvalsh(A_EX_1_8)))


def _ex18_det():
    return float(np.prod(np.linalg.eigvalsh(A_EX_1_8)))


def _d16_unitary_eig_imag_low():
    return float(np.min(np.linalg.eigvals(U_D16).imag))


def _d17_rebuild_trace():
    return float(np.trace(4 * P_PLUS - P_MINUS).real)


CHECKS = [
    {"name": "1.1 Example 1.2: <a|b> for a=(1,i)/sqrt2, b=(1,-i)/sqrt2",
     "stated": 0.0, "derive": _example_1_2_overlap, "atol": 1e-12},
    {"name": "1.1 Example 1.2 error box: the same sum without the conjugate",
     "stated": 1.0, "derive": _example_1_2_wrong_way, "atol": 1e-12},

    {"name": "1.4 Example 1.5: |e1 first entry| = 1/sqrt2",
     "stated": 1 / math.sqrt(2), "derive": _example_1_5_e1_first_entry},
    {"name": "1.4 Example 1.5: <e1|e2> = 0",
     "stated": 0.0, "derive": _example_1_5_e2_orthogonal_to_e1, "atol": 1e-12},
    {"name": "1.4 Example 1.5: ||u2|| = 1/sqrt2",
     "stated": 1 / math.sqrt(2), "derive": _example_1_5_u2_length_by_qr},

    {"name": "1.6 Derivation 1.6 half angle: cos(pi/6) = sqrt3/2",
     "stated": math.sqrt(3) / 2, "derive": _halfangle_cos_pi_over_6},
    {"name": "1.6 Derivation 1.6 half angle: sin(pi/6) = 1/2",
     "stated": 0.5, "derive": _halfangle_sin_pi_over_6},
    {"name": "1.6 Derivation 1.6 half angle: relative phase between the two entries = pi/3",
     "stated": math.pi / 3, "derive": _halfangle_relative_phase},
    {"name": "1.6 Derivation 1.6 half angle: R_z(pi/3) is unitary",
     "stated": 0.0, "derive": _halfangle_unitarity, "atol": 1e-10},

    {"name": "1.6 full turn: cos(theta/2) at theta=2pi is -1",
     "stated": -1.0, "derive": _full_turn_cosine, "atol": 1e-12},
    {"name": "1.6 full turn: sin(theta/2) at theta=2pi is 0",
     "stated": 0.0, "derive": _full_turn_sine, "atol": 1e-12},
    {"name": "1.6 full turn: the matrix itself is -I",
     "stated": 0.0, "derive": _full_turn_matrix_is_minus_identity, "atol": 1e-10},

    {"name": "1.1 overlap figure: theta=0 gives probability 1",
     "stated": 1.0, "derive": _overlap_figure_theta_0, "atol": 1e-12},
    {"name": "1.1 overlap figure: theta=pi/2 gives probability 1/2",
     "stated": 0.5, "derive": _overlap_figure_theta_pi_over_2},
    {"name": "1.1 overlap figure: theta=pi gives probability 0",
     "stated": 0.0, "derive": _overlap_figure_theta_pi, "atol": 1e-12},

    {"name": "1.7 Example 1.9: larger eigenvalue is 3",
     "stated": 3.0, "derive": _example_1_9_eigenvalue_plus},
    {"name": "1.7 Example 1.9: smaller eigenvalue is 1",
     "stated": 1.0, "derive": _example_1_9_eigenvalue_minus},
    {"name": "1.7 Example 1.9 check: eigenvalues sum to the trace, 4",
     "stated": 4.0, "derive": _example_1_9_trace_check},
    {"name": "1.7 Example 1.9 check: eigenvalues multiply to the determinant, 3",
     "stated": 3.0, "derive": _example_1_9_det_check},
    {"name": "1.7 Example 1.9 check: e^{-iAt} at t=0 is the identity",
     "stated": 0.0, "derive": _example_1_9_exponential_at_zero_is_identity, "atol": 1e-10},

    {"name": "1.7 error box: (e^X)_00 = cosh(1) = 1.5431",
     "stated": math.cosh(1), "derive": _exp_of_x_diagonal_entry},
    {"name": "1.7 error box: (e^X)_01 = sinh(1) = 1.1752",
     "stated": math.sinh(1), "derive": _exp_of_x_offdiagonal_entry},
    {"name": "1.7 error box: larger eigenvalue of e^X is e",
     "stated": math.e, "derive": _exp_of_x_eigenvalues},
    {"name": "1.7 error box: entrywise exponential has a negative eigenvalue (1-e)",
     "stated": 1 - math.e, "derive": _entrywise_exponential_is_wrong},
    {"name": "1.1 Example 1.1: ||v||^2 = 5 for |0>+2i|1>",
     "stated": 5.0, "derive": _ex11_norm_sq},
    {"name": "1.1 Example 1.1: |beta|^2 = 4/5 after normalising",
     "stated": 0.8, "derive": _ex11_beta_sq},
    {"name": "1.1 Example 1.1 check: |alpha|^2 = 1/5",
     "stated": 0.2, "derive": _ex11_alpha_sq},
    {"name": "1.1 Example 1.1 common error: plain squares give 1-4 = -3",
     "stated": -3.0, "derive": _ex11_wrong_length},
    {"name": "1.1 Derivation 1.1: Re <a|b> = 2 for a=(1,i), b=(2,1)",
     "stated": 2.0, "derive": _d11_ab_real},
    {"name": "1.1 Derivation 1.1: Im <a|b> = -1",
     "stated": -1.0, "derive": _d11_ab_imag},
    {"name": "1.1 Derivation 1.1: Im <b|a> = +1, the conjugate",
     "stated": 1.0, "derive": _d11_ba_imag},
    {"name": "1.1 Derivation 1.1: (1,i) without the conjugate has squared length 0",
     "stated": 0.0, "derive": _d11_no_conjugate_length, "atol": 1e-12},
    {"name": "1.1 Example 1.3: <+i|1> = -i/sqrt2",
     "stated": -1 / math.sqrt(2), "derive": _ex13_coeff_plus_imag},
    {"name": "1.1 Example 1.3: <-i|1> = +i/sqrt2",
     "stated": 1 / math.sqrt(2), "derive": _ex13_coeff_minus_imag},
    {"name": "1.1 Example 1.3: the coefficients rebuild |1>",
     "stated": 0.0, "derive": _ex13_rebuild_error, "atol": 1e-12},
    {"name": "1.1 Example 1.3 common error: the slip rebuilds -|1>",
     "stated": -1.0, "derive": _ex13_slip_on_one},
    {"name": "1.1 Example 1.3 common error: on |+> the slip rebuilds |->",
     "stated": 1.0, "derive": _ex13_slip_on_plus},
    {"name": "1.2 Derivation 1.2: |-1+i| = sqrt2",
     "stated": math.sqrt(2), "derive": _d12_modulus},
    {"name": "1.2 Derivation 1.2: arg(-1+i) = 3pi/4",
     "stated": 3 * math.pi / 4, "derive": _d12_phase},
    {"name": "1.2 Derivation 1.2: |(-1+i) i| = sqrt2",
     "stated": math.sqrt(2), "derive": _d12_product_modulus},
    {"name": "1.2 Derivation 1.2: arg((-1+i) i) = 5pi/4",
     "stated": 5 * math.pi / 4, "derive": _d12_product_phase},
    {"name": "1.2 Example 1.4: P(0) = 1/2 for a relative phase i",
     "stated": 0.5, "derive": _ex14_p0},
    {"name": "1.2 Example 1.4: P(1) = 1/2",
     "stated": 0.5, "derive": _ex14_p1},
    {"name": "1.2 Example 1.4 check: relative phase 1 gives P(0) = 1",
     "stated": 1.0, "derive": _ex14_phase_plus_one},
    {"name": "1.2 Example 1.4 check: relative phase -1 gives P(0) = 0",
     "stated": 0.0, "derive": _ex14_phase_minus_one, "atol": 1e-12},
    {"name": "1.3 Derivation 1.3: |+><0| v = alpha |+>",
     "stated": 0.0, "derive": _d13_outer_action, "atol": 1e-12},
    {"name": "1.3 Derivation 1.3: ||P_1 v|| = 1/2 for v=(sqrt3/2, 1/2)",
     "stated": 0.5, "derive": _d13_projection_length},
    {"name": "1.3 Derivation 1.3: |+><+| + |-><-| = I",
     "stated": 0.0, "derive": _d13_x_basis_resolves_identity, "atol": 1e-12},
    {"name": "1.4 Example 1.5 common error: <v1|(0,-1)> = -1",
     "stated": -1.0, "derive": _ex15_wrong_subtraction},
    {"name": "1.4 Example 1.6: e2 = (1,-1,2)/sqrt6",
     "stated": 1.0, "derive": _ex16_e2_matches},
    {"name": "1.4 Example 1.6: e3 = (-1,1,1)/sqrt3",
     "stated": 1.0, "derive": _ex16_e3_matches},
    {"name": "1.4 Example 1.6: ||u2||^2 = 3/2",
     "stated": 1.5, "derive": _ex16_u2_norm_sq},
    {"name": "1.4 Example 1.6: ||u3||^2 = 4/3",
     "stated": 4 / 3, "derive": _ex16_u3_norm_sq},
    {"name": "1.4 Example 1.6: |<e2|v3>| = 1/sqrt6",
     "stated": 1 / math.sqrt(6), "derive": _ex16_overlap_e2_v3},
    {"name": "1.4 Example 1.6 common error: (0,-1,1) has overlap -1 with v1",
     "stated": -1.0, "derive": _ex16_wrong_subtraction},
    {"name": "1.5 Example 1.7: 30 qubits take 17 179 869 184 bytes",
     "stated": 17179869184.0, "derive": _ex17_bytes_30},
    {"name": "1.5 Example 1.7: 50 qubits take about 1.8e16 bytes",
     "stated": 1.8e16, "derive": _ex17_bytes_50, "rtol": 1e-2},
    {"name": "1.5 Example 1.7 check: the ratio is 2^20 = 1 048 576",
     "stated": 1048576.0, "derive": _ex17_ratio},
    {"name": "1.5 Example 1.7 common error: 2n amplitudes give 960 bytes",
     "stated": 960.0, "derive": _ex17_wrong_bytes},
    {"name": "1.5 Derivation 1.5: (X kron I)|10> = |00>",
     "stated": 0.0, "derive": _d15_x_on_left, "atol": 1e-12},
    {"name": "1.5 Derivation 1.5: <0+|0-> = 0",
     "stated": 0.0, "derive": _d15_product_overlap, "atol": 1e-12},
    {"name": "1.6 Derivation 1.6 adjoint: (A^dagger)_01 = -2i",
     "stated": -2.0, "derive": _d16_adjoint_entry_imag},
    {"name": "1.6 Derivation 1.6 adjoint: (AB)^dagger = B^dagger A^dagger",
     "stated": 0.0, "derive": _d16_product_rule, "atol": 1e-12},
    {"name": "1.6 Example 1.8: smaller eigenvalue is 1",
     "stated": 1.0, "derive": _ex18_eig_low},
    {"name": "1.6 Example 1.8: larger eigenvalue is 4",
     "stated": 4.0, "derive": _ex18_eig_high},
    {"name": "1.6 Example 1.8: eigenvector for 4 is (1-i, 1)/sqrt3",
     "stated": 1.0, "derive": _ex18_vec_for_4},
    {"name": "1.6 Example 1.8: eigenvector for 1 is (1-i, -2)/sqrt6",
     "stated": 1.0, "derive": _ex18_vec_for_1},
    {"name": "1.6 Example 1.8: <v|w> = 0",
     "stated": 0.0, "derive": _ex18_orthogonal, "atol": 1e-12},
    {"name": "1.6 Example 1.8 common error: the wrong polynomial has complex roots",
     "stated": 1.0, "derive": _ex18_wrong_polynomial_has_complex_roots},
    {"name": "1.6 Derivation 1.6 unitary: U^dagger U = I for [[0,i],[i,0]]",
     "stated": 0.0, "derive": _d16_unitary, "atol": 1e-12},
    {"name": "1.6 Derivation 1.6 unitary: eigenvalues have modulus 1",
     "stated": 1.0, "derive": _d16_unitary_eig_modulus},
    {"name": "1.6 Derivation 1.6 unitary: one eigenvalue is +i",
     "stated": 1.0, "derive": _d16_unitary_eig_imag},
    {"name": "1.6 Derivation 1.6 Pauli exponential: theta=pi, sigma=X gives -iX",
     "stated": 0.0, "derive": _d16_pauli_exp_at_pi, "atol": 1e-10},
    {"name": "1.6 Derivation 1.6 half angle: R_z(4pi) = I",
     "stated": 0.0, "derive": _d16_rz_four_pi, "atol": 1e-10},
    {"name": "1.7 Derivation 1.7 spectral: 4P+ - P- has diagonal 3/2",
     "stated": 1.5, "derive": _d17_rebuild_diag},
    {"name": "1.7 Derivation 1.7 spectral: 4P+ - P- has off-diagonal 5/2",
     "stated": 2.5, "derive": _d17_rebuild_off},
    {"name": "1.7 Derivation 1.7 spectral: determinant -4",
     "stated": -4.0, "derive": _d17_rebuild_det},
    {"name": "1.7 Derivation 1.7 function: sqrt(4P+ + 9P-) diagonal 5/2",
     "stated": 2.5, "derive": _d17_sqrt_diag},
    {"name": "1.7 Derivation 1.7 function: sqrt(4P+ + 9P-) off-diagonal -1/2",
     "stated": -0.5, "derive": _d17_sqrt_off},
    {"name": "1.7 Derivation 1.7 function: 4P+ + 9P- diagonal 13/2",
     "stated": 6.5, "derive": _d17_square_diag},
    {"name": "1.7 Derivation 1.7 function: 4P+ + 9P- off-diagonal -5/2",
     "stated": -2.5, "derive": _d17_square_off},
    {"name": "1.8 Example 1.10: X = |0><1| + |1><0|",
     "stated": 0.0, "derive": _ex110_outer_form, "atol": 1e-12},
    {"name": "1.8 Example 1.10: <+|X|+> = 1",
     "stated": 1.0, "derive": _ex110_expectation},
    {"name": "1.9 Derivation 1.9: sin and cos are orthogonal on [-pi, pi]",
     "stated": 0.0, "derive": _d19_sin_cos, "atol": 1e-10},
    {"name": "1.9 Derivation 1.9: sin x/sqrt(pi) has length 1",
     "stated": 1.0, "derive": _d19_sin_norm},
    {"name": "1.9 Derivation 1.9: f=1 on [0,4] has norm 2",
     "stated": 2.0, "derive": _d19_const_norm},
    {"name": "1.9 Derivation 1.9 Parseval: ||f||^2 = 1 by quadrature",
     "stated": 1.0, "derive": _d19_parseval_norm},
    {"name": "1.9 Derivation 1.9 Parseval: squared error with N=2 is 0.2",
     "stated": 0.2, "derive": _d19_truncation_error},
    {"name": "1.4 Example 1.6: |<e1|v2>| = 1/sqrt2",
     "stated": 1 / math.sqrt(2), "derive": _ex16_overlap_e1_v2},
    {"name": "1.4 Example 1.6: |<e1|v3>| = 1/sqrt2",
     "stated": 1 / math.sqrt(2), "derive": _ex16_overlap_e1_v3},
    {"name": "1.4 Example 1.6: ||u3|| = 2/sqrt3",
     "stated": 2 / math.sqrt(3), "derive": _ex16_u3_norm},
    {"name": "1.6 Example 1.8 check: eigenvalues add to Tr A = 5",
     "stated": 5.0, "derive": _ex18_trace},
    {"name": "1.6 Example 1.8 check: eigenvalues multiply to det A = 4",
     "stated": 4.0, "derive": _ex18_det},
    {"name": "1.6 Derivation 1.6 unitary: the other eigenvalue is -i",
     "stated": -1.0, "derive": _d16_unitary_eig_imag_low},
    {"name": "1.7 Derivation 1.7 spectral: trace 3",
     "stated": 3.0, "derive": _d17_rebuild_trace},
]


if __name__ == "__main__":
    main(CHECKS, "Chapter 1 lecture notes")
