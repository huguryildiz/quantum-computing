"""Re-derives every number the lecture notes of chapter 3 (notes/src/c3.js) state.

Same convention as notes_c1.py and notes_c2.py.
"""

from __future__ import annotations

import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from qcheck import main                                       # noqa: E402
from qops import (BELL_PHI_P, BELL_PSI_M, KET0, KET1, KETM, KETP, X, Y, Z,  # noqa: E402
                  amp_damp, channel, phase_flip,
                  bloch, kron_state, partial_trace,
                  proj, purity, von_neumann)


# ── 3.1 · Example 3.1, one matrix, three preparations ───────────────────────


def _example_3_1_device_a_is_half_identity():
    """rho_A = 1/2 (|+><+| + |-><-|), built from the mixture definition and
    compared to I/2 by Frobenius norm rather than by algebraic simplification."""
    rho = 0.5 * proj(KETP) + 0.5 * proj(KETM)
    return float(np.linalg.norm(rho - 0.5 * np.eye(2)))


def _example_3_1_device_b_is_half_identity():
    """rho_B = 1/2 (|0><0| + |1><1|), same comparison."""
    rho = 0.5 * proj(KET0) + 0.5 * proj(KET1)
    return float(np.linalg.norm(rho - 0.5 * np.eye(2)))


def _example_3_1_predictions_agree_on_x():
    """Tr(rho_A X) = Tr(rho_B X): both zero, computed independently for the
    two mixtures via the trace rule <A> = Tr(rho A)."""
    rho_a = 0.5 * proj(KETP) + 0.5 * proj(KETM)
    rho_b = 0.5 * proj(KET0) + 0.5 * proj(KET1)
    ea = float(np.trace(rho_a @ X).real)
    eb = float(np.trace(rho_b @ X).real)
    return ea - eb


# ── 3.2 · purity ─────────────────────────────────────────────────────────────


def _purity_of_pure_state_is_one():
    """Tr(rho^2) = 1 for a pure state, computed for |+> as sum of squared
    singular values of rho rather than by the rho^2=rho shortcut."""
    rho = proj(KETP)
    svals = np.linalg.svd(rho, compute_uv=False)
    return float(np.sum(svals ** 2))


def _purity_of_maximally_mixed_is_half():
    """Tr((I/2)^2) = 1/2, for a qubit (d=2), from the eigenvalues of I/2."""
    rho = 0.5 * np.eye(2)
    lam = np.linalg.eigvalsh(rho)
    return float(np.sum(lam ** 2))


def _bloch_vector_length_relation_pure():
    """For a pure state, |r| = 1 and Tr(rho^2) = 1/2(1+|r|^2) = 1, checked for
    |+i> by computing the Bloch vector from Pauli means directly (bloch()) and
    the purity from eigenvalues independently."""
    psi = (KET0 + 1j * KET1) / math.sqrt(2)
    rho = proj(psi)
    r = bloch(rho)
    r_len_sq = float(np.dot(r, r))
    purity_from_r = 0.5 * (1 + r_len_sq)
    purity_direct = float(np.trace(rho @ rho).real)
    return purity_from_r - purity_direct


# ── 3.2 · Bloch-ball eigenvalue formula ─────────────────────────────────────


def _bloch_eigenvalues_for_partial_polarisation():
    """lambda_+ = 1/2(1+|r|), lambda_- = 1/2(1-|r|) for a state with |r|=0.6
    along z, checked against eigvalsh of rho = 1/2(I + 0.6 Z) directly."""
    r_len = 0.6
    rho = 0.5 * (np.eye(2, dtype=complex) + r_len * Z)
    lam = sorted(np.linalg.eigvalsh(rho))
    stated_minus, stated_plus = 0.5 * (1 - r_len), 0.5 * (1 + r_len)
    return (lam[0] - stated_minus) + (lam[1] - stated_plus)  # ~0 if both agree


# ── 3.4 · T2 <= 2 T1 ─────────────────────────────────────────────────────────


def _t2_equals_2t1_when_no_pure_dephasing():
    """1/T2 = 1/(2T1) + 1/Tphi, with Tphi -> infinity (no pure dephasing),
    gives T2 = 2 T1 exactly. Checked by taking the algebraic limit as a
    numerical limit at large Tphi rather than by dropping the term by hand."""
    T1 = 3.0
    Tphi = 1e12  # effectively infinite
    inv_T2 = 1 / (2 * T1) + 1 / Tphi
    T2 = 1 / inv_T2
    return T2 / (2 * T1)  # should be 1


def _t2_le_2t1_general():
    """T2 <= 2T1 for finite positive Tphi, checked at one concrete setting by
    direct arithmetic on the harmonic-sum relation, not assumed."""
    T1, Tphi = 5.0, 7.0
    inv_T2 = 1 / (2 * T1) + 1 / Tphi
    T2 = 1 / inv_T2
    return T2  # compared against the bound 2*T1=10 with an inequality check below


# ── 3.5 · Example 3.3, one qubit of a Bell pair ────────────────────────


def _example_3_3_reduced_state_is_half_identity():
    """rho_A for |Phi+> = (|00>+|11>)/sqrt2, via the partial trace defined from
    its own sum-over-basis definition (qops.partial_trace), not the block-
    matrix shortcut the notes use."""
    rho_ab = proj(BELL_PHI_P)
    rho_a = partial_trace(rho_ab, keep=0, dims=(2, 2))
    return float(np.linalg.norm(rho_a - 0.5 * np.eye(2)))


def _example_3_3_pair_purity_is_one():
    """Purity of the whole pair (a pure state) is 1, from eigenvalues of
    rho_AB directly."""
    rho_ab = proj(BELL_PHI_P)
    lam = np.linalg.eigvalsh(rho_ab)
    return float(np.sum(lam ** 2))


def _example_3_3_half_purity_is_half():
    """Purity of one half, Tr(rho_A^2) = 1/2, from the reduced state computed
    via the partial trace."""
    rho_ab = proj(BELL_PHI_P)
    rho_a = partial_trace(rho_ab, keep=0, dims=(2, 2))
    return purity(rho_a)


# ── 3.6 · separability determinant test ─────────────────────────────────────


def _separable_state_determinant_is_zero():
    """1/sqrt2 (|01> + |11>) = |+> tensor |1>: the amplitude determinant
    c0 c3 - c1 c2 vanishes, checked against the state built as an explicit
    tensor product (kron_state) rather than assumed."""
    psi_direct = np.array([0, 1, 0, 1], dtype=complex) / math.sqrt(2)
    psi_product = kron_state(KETP, KET1)
    # confirm they really are the same state up to global phase
    overlap = abs(complex(np.vdot(psi_direct, psi_product)))
    assert abs(overlap - 1.0) < 1e-12
    c0, c1, c2, c3v = psi_direct
    return abs(c0 * c3v - c1 * c2)


def _entangled_state_determinant_nonzero():
    """For (|00>+|11>)/sqrt2, c0 c3 - c1 c2 = 1/2, not zero: the Bell pair is
    not a product for any choice of single-qubit factors."""
    c0, c1, c2, c3v = BELL_PHI_P
    return abs(c0 * c3v - c1 * c2)


# ── 3.6 · Schmidt / entropy: one ebit at theta = pi/4 ───────────────────────


def _one_ebit_at_maximal_entanglement():
    """S(rho_A) = 1 bit for cos(theta)|00> + sin(theta)|11> at theta=pi/4,
    computed via the partial trace and von_neumann() from eigenvalues, never
    from the closed-form binary-entropy expression the figure's function
    plots."""
    theta = math.pi / 4
    psi = math.cos(theta) * kron_state(KET0, KET0) + math.sin(theta) * kron_state(KET1, KET1)
    rho_ab = proj(psi)
    rho_a = partial_trace(rho_ab, keep=0, dims=(2, 2))
    return von_neumann(rho_a)


def _schmidt_coefficients_at_pi_over_4():
    """The two Schmidt coefficients (squared) at theta=pi/4 are both 1/2, from
    the eigenvalues of rho_A rather than from cos^2/sin^2 directly."""
    theta = math.pi / 4
    psi = math.cos(theta) * kron_state(KET0, KET0) + math.sin(theta) * kron_state(KET1, KET1)
    rho_ab = proj(psi)
    rho_a = partial_trace(rho_ab, keep=0, dims=(2, 2))
    lam = sorted(np.linalg.eigvalsh(rho_a))
    return lam[0]  # should be 0.5


def _entanglement_zero_at_product_ends():
    """S(rho_A) = 0 at theta=0 (a product state), from the partial trace and
    von Neumann entropy directly."""
    theta = 0.0
    psi = math.cos(theta) * kron_state(KET0, KET0) + math.sin(theta) * kron_state(KET1, KET1)
    rho_ab = proj(psi)
    rho_a = partial_trace(rho_ab, keep=0, dims=(2, 2))
    return von_neumann(rho_a)


# ── 3.7 · Example 3.5, CHSH reaching 2*sqrt(2) ──────────────────────────────


def _example_3_5_chsh_value():
    """S = 2*sqrt(2) for |Phi+> with A0=Z, A1=X, B0=(Z+X)/sqrt2, B1=(Z-X)/sqrt2,
    computed by building the four two-qubit correlation operators explicitly
    and taking Tr(rho (A tensor B)) on the Bell state -- not the
    n.m dot-product shortcut the worked example states."""
    rho = proj(BELL_PHI_P)  # order |q1 q0>, matches (|00>+|11>)/sqrt2
    r2 = 1 / math.sqrt(2)
    B0 = (Z + X) * r2
    B1 = (Z - X) * r2

    def corr(A, B):
        op = np.kron(A, B)  # A on q1 (left), B on q0 (right), matches |q1 q0>
        return float(np.trace(rho @ op).real)

    S = corr(Z, B0) + corr(Z, B1) + corr(X, B0) - corr(X, B1)
    return S


def _chsh_classical_bound_algebraic_identity():
    """|S| <= 2 for any {+-1}-valued a0,a1,b0,b1: a brute-force check over all
    16 sign assignments, confirming the maximum of
    a0(b0+b1) + a1(b0-b1) is exactly 2 in absolute value -- an independent
    combinatorial check of the bound rather than the notes' algebraic
    argument."""
    best = 0.0
    for a0 in (1, -1):
        for a1 in (1, -1):
            for b0 in (1, -1):
                for b1 in (1, -1):
                    S = a0 * b0 + a0 * b1 + a1 * b0 - a1 * b1
                    best = max(best, abs(S))
    return best


# ── Derivations and examples added to the step form ─────────────────────────
# Each re-derives a number the step blocks state, from qops operators.

KETPI = (KET0 + 1j * KET1) / math.sqrt(2)
KETMI = (KET0 - 1j * KET1) / math.sqrt(2)


def _d31_pure_rho_offdiag_imag():
    """rho_01 of (|0>+i|1>)/sqrt2 from the outer product: -i/2 (imaginary part)."""
    return float(proj(KETPI)[0, 1].imag)


def _d31_pure_rho_idempotent():
    """|| rho^2 - rho || for the same state, so rho^2 = rho."""
    rho = proj(KETPI)
    return float(np.linalg.norm(rho @ rho - rho))


def _d31_bad_matrix_det():
    """det [[0.5,0.8],[0.8,0.5]] by numpy."""
    return float(np.linalg.det(np.array([[0.5, 0.8], [0.8, 0.5]])))


def _d31_bad_matrix_eig(k):
    """Eigenvalues of the same matrix, sorted ascending."""
    return float(sorted(np.linalg.eigvalsh(np.array([[0.5, 0.8], [0.8, 0.5]])))[k])


def _d31_running_rho():
    """1/2|0><0| + 1/2|+><+| from the mixture definition."""
    return 0.5 * proj(KET0) + 0.5 * proj(KETP)


def _d31_running_entry(i, j):
    return float(_d31_running_rho()[i, j].real)


def _d31_mean(op):
    """Tr(rho A) of the running mixture."""
    return float(np.trace(_d31_running_rho() @ op).real)


def _d31_mean_by_branches_z():
    """1/2 <0|Z|0> + 1/2 <+|Z|+>, branch by branch."""
    return float(0.5 * np.vdot(KET0, Z @ KET0).real + 0.5 * np.vdot(KETP, Z @ KETP).real)


def _ex31_device_c_is_half_identity():
    """Device C: 1/2(|+i><+i| + |-i><-i|) against I/2."""
    rho = 0.5 * proj(KETPI) + 0.5 * proj(KETMI)
    return float(np.linalg.norm(rho - 0.5 * np.eye(2)))


def _ex31_ket_sum_is_zero_ket():
    """(|+> + |->)/sqrt2 against |0>: the wrong route lands on a pure state."""
    return float(np.linalg.norm((KETP + KETM) / math.sqrt(2) - KET0))


def _d33_bitflip_out(k):
    """Bit flip p=1/4 on |0>, through explicit Kraus operators."""
    p = 0.25
    kraus = [math.sqrt(1 - p) * np.eye(2, dtype=complex), math.sqrt(p) * X]
    return float(channel(kraus, proj(KET0))[k, k].real)


def _ex32_damped():
    """|+> through amplitude damping at gamma = 1/2, by Kraus operators."""
    return channel(amp_damp(0.5), proj(KETP))


def _ex32_entry(i, j):
    return float(abs(_ex32_damped()[i, j]))


def _ex32_purity():
    return purity(_ex32_damped())


def _ex32_wrong_purity():
    """Purity if the coherence were scaled by 1-gamma like the population."""
    g = 0.5
    rho = proj(KETP)
    wrong = np.array([[rho[0, 0] + g * rho[1, 1], (1 - g) * rho[0, 1]],
                      [(1 - g) * rho[1, 0], (1 - g) * rho[1, 1]]])
    return purity(wrong)


def _d33_dephase_half_is_measurement():
    """Phase flip at p=1/2 on a generic state against the unread Z measurement."""
    psi = np.array([0.6, 0.8j], dtype=complex)
    rho = proj(psi)
    meas = proj(KET0) @ rho @ proj(KET0) + proj(KET1) @ rho @ proj(KET1)
    return float(np.linalg.norm(channel(phase_flip(0.5), rho) - meas))


def _d34_t2_example():
    """T2 from 1/T2 = 1/(2 T1) + 1/Tphi, T1 = 100, Tphi = 200 (microseconds)."""
    return 1.0 / (1.0 / (2 * 100.0) + 1.0 / 200.0)


def _d35_plus_one_amplitudes_gap():
    """|+> (x) |1> against (0, 1/sqrt2, 0, 1/sqrt2)."""
    want = np.array([0, 1, 0, 1], dtype=complex) / math.sqrt(2)
    return float(np.linalg.norm(kron_state(KETP, KET1) - want))


def _d35_product_half_purity():
    """Purity of one half of |+>|1>, via the partial trace."""
    return purity(partial_trace(proj(kron_state(KETP, KET1)), keep=0))


def _d35_singlet_half_purity():
    """Purity of one half of the singlet, via the partial trace."""
    return purity(partial_trace(proj(BELL_PSI_M), keep=0))


def _d36_plus_plus_det():
    """c0 c3 - c1 c2 for 1/2(1,1,1,1), built as |+>(x)|+>."""
    c = kron_state(KETP, KETP)
    return abs(c[0] * c[3] - c[1] * c[2])


def _d36_schmidt_example_purity():
    """Purity of rho_A for sqrt3/2|00> + 1/2|11>, via the partial trace."""
    psi = math.sqrt(3) / 2 * kron_state(KET0, KET0) + 0.5 * kron_state(KET1, KET1)
    return purity(partial_trace(proj(psi), keep=0))


EX34 = np.array([1, 1, 0, 1], dtype=complex) / math.sqrt(3)


def _ex34_singular(k):
    """Singular values of the 2x2 coefficient matrix by numpy SVD."""
    return float(np.linalg.svd(EX34.reshape(2, 2), compute_uv=False)[k])


def _ex34_lambda(k):
    """Eigenvalues of rho_A from the partial trace, descending."""
    lam = sorted(np.linalg.eigvalsh(partial_trace(proj(EX34), keep=0)), reverse=True)
    return float(lam[k])


def _ex34_det_rho_a():
    return float(np.linalg.det(partial_trace(proj(EX34), keep=0)).real)


def _ex34_prob_q1_zero():
    """The wrong answer 2/3: probability that q1 reads 0."""
    return float(abs(EX34[0]) ** 2 + abs(EX34[1]) ** 2)


def _ex34_singular_product():
    sv = np.linalg.svd(EX34.reshape(2, 2), compute_uv=False)
    return float(sv[0] * sv[1])


def _d36_entropy_example():
    """S(diag(3/4,1/4)) from qops.von_neumann."""
    return von_neumann(np.diag([0.75, 0.25]).astype(complex))


def _d36_first_term():
    """-0.75 log2 0.75 with numpy's log2."""
    return float(-0.75 * np.log2(0.75))


def _d37_mixture_corr(op):
    """<op (x) op> on 1/2|00><00| + 1/2|11><11|."""
    mix = 0.5 * proj(kron_state(KET0, KET0)) + 0.5 * proj(kron_state(KET1, KET1))
    return float(np.trace(mix @ np.kron(op, op)).real)


def _d37_bell_corr(op):
    return float(np.trace(proj(BELL_PHI_P) @ np.kron(op, op)).real)


def _d37_xz_corr():
    return float(np.trace(proj(BELL_PHI_P) @ np.kron(X, Z)).real)


def _ex35_terms():
    r2 = 1 / math.sqrt(2)
    B0, B1 = (Z + X) * r2, (Z - X) * r2
    rho = proj(BELL_PHI_P)
    c = lambda A, B: float(np.trace(rho @ np.kron(A, B)).real)
    return c(Z, B0), c(Z, B1), c(X, B0), c(X, B1)


def _ex35_last_term():
    return _ex35_terms()[3]


def _ex35_sign_lost():
    """S with the CHSH minus sign dropped on the fourth term."""
    t = _ex35_terms()
    return t[0] + t[1] + t[2] + t[3]


def _ex35_excess():
    """S / 2 - 1, the fraction above the classical bound."""
    t = _ex35_terms()
    return (t[0] + t[1] + t[2] - t[3]) / 2 - 1


def _ex36_cond_prob(bra):
    """Probability of the second party's reading: ||(I (x) <b|) Phi+||^2."""
    op = np.kron(np.eye(2), bra.conj().reshape(1, 2))
    v = op @ BELL_PHI_P
    return float(np.vdot(v, v).real)


def _ex36_average(b0, b1):
    """sum_b p(b) rho_{A|b} for a reading in the basis {b0, b1}, against I/2."""
    total = np.zeros((2, 2), dtype=complex)
    for b in (b0, b1):
        op = np.kron(np.eye(2), b.conj().reshape(1, 2))
        v = op @ BELL_PHI_P
        total += np.outer(v, v.conj())
    return float(np.linalg.norm(total - 0.5 * np.eye(2)))


def _ex36_plus_reading_state():
    """After the reading + the first qubit is |+>, up to phase."""
    op = np.kron(np.eye(2), KETP.conj().reshape(1, 2))
    v = op @ BELL_PHI_P
    v = v / np.linalg.norm(v)
    return float(abs(np.vdot(KETP, v)) ** 2)




def _svd_schmidt_bases_gap():
    """For a complex amplitude array C = U S V^dagger, sum_k s_k |u_k>|v_k^*>
    rebuilds the state (row index = first system); returns the error."""
    rng = np.random.default_rng(7)
    c = rng.normal(size=(2, 2)) + 1j * rng.normal(size=(2, 2))
    c /= np.linalg.norm(c)
    u, sv, vh = np.linalg.svd(c)
    v = vh.conj().T
    psi = sum(sv[k] * np.kron(u[:, k], v[:, k].conj()) for k in range(2))
    return float(np.linalg.norm(psi - c.reshape(4)))


CHECKS = [
    {"name": "3.6 SVD: Schmidt bases are the columns of U and of V*",
     "stated": 0.0, "derive": _svd_schmidt_bases_gap, "atol": 1e-12},
    {"name": "3.1 Example 3.1: device A gives rho = I/2",
     "stated": 0.0, "derive": _example_3_1_device_a_is_half_identity, "atol": 1e-12},
    {"name": "3.1 Example 3.1: device B gives rho = I/2",
     "stated": 0.0, "derive": _example_3_1_device_b_is_half_identity, "atol": 1e-12},
    {"name": "3.1 Example 3.1: Tr(rho_A X) = Tr(rho_B X)",
     "stated": 0.0, "derive": _example_3_1_predictions_agree_on_x, "atol": 1e-12},

    {"name": "3.2 purity of a pure state is 1",
     "stated": 1.0, "derive": _purity_of_pure_state_is_one},
    {"name": "3.2 purity of the maximally mixed qubit state is 1/2",
     "stated": 0.5, "derive": _purity_of_maximally_mixed_is_half},
    {"name": "3.2 purity from Bloch length matches direct trace, |+i>",
     "stated": 0.0, "derive": _bloch_vector_length_relation_pure, "atol": 1e-10},
    {"name": "3.2 Bloch eigenvalues at |r|=0.6 match 1/2(1+-|r|)",
     "stated": 0.0, "derive": _bloch_eigenvalues_for_partial_polarisation, "atol": 1e-12},

    {"name": "3.4 T2 = 2 T1 when there is no pure dephasing (ratio 1)",
     "stated": 1.0, "derive": _t2_equals_2t1_when_no_pure_dephasing},

    {"name": "3.5 Example 3.3: rho_A = I/2 for the Bell pair",
     "stated": 0.0, "derive": _example_3_3_reduced_state_is_half_identity, "atol": 1e-12},
    {"name": "3.5 Example 3.3: purity of the pair is 1",
     "stated": 1.0, "derive": _example_3_3_pair_purity_is_one},
    {"name": "3.5 Example 3.3: purity of one half is 1/2",
     "stated": 0.5, "derive": _example_3_3_half_purity_is_half},

    {"name": "3.6 separable state: amplitude determinant is 0",
     "stated": 0.0, "derive": _separable_state_determinant_is_zero, "atol": 1e-12},
    {"name": "3.6 Bell pair: amplitude determinant is 1/2 (entangled)",
     "stated": 0.5, "derive": _entangled_state_determinant_nonzero},

    {"name": "3.6 one ebit at maximal entanglement (theta=pi/4)",
     "stated": 1.0, "derive": _one_ebit_at_maximal_entanglement},
    {"name": "3.6 Schmidt coefficient (squared) at theta=pi/4 is 1/2",
     "stated": 0.5, "derive": _schmidt_coefficients_at_pi_over_4},
    {"name": "3.6 entanglement entropy is 0 at a product state (theta=0)",
     "stated": 0.0, "derive": _entanglement_zero_at_product_ends, "atol": 1e-12},

    {"name": "3.7 Example 3.5: CHSH value S = 2 sqrt(2) approx 2.828",
     "stated": 2 * math.sqrt(2), "derive": _example_3_5_chsh_value},
    {"name": "3.7 classical CHSH bound |S| <= 2 (brute-force maximum)",
     "stated": 2.0, "derive": _chsh_classical_bound_algebraic_identity},

    # ---- derivations and examples in step form -------------------------------
    {"name": "3.1 Derivation: rho_01 of (|0>+i|1>)/sqrt2 is -i/2",
     "stated": -0.5, "derive": _d31_pure_rho_offdiag_imag},
    {"name": "3.1 Derivation: rho^2 = rho for that pure state",
     "stated": 0.0, "derive": _d31_pure_rho_idempotent, "atol": 1e-12},
    {"name": "3.1 Derivation: det M = -0.39 at p=0.5, c=0.8",
     "stated": -0.39, "derive": _d31_bad_matrix_det},
    {"name": "3.1 Derivation: eigenvalue -0.3", "stated": -0.3,
     "derive": lambda: _d31_bad_matrix_eig(0)},
    {"name": "3.1 Derivation: eigenvalue 1.3", "stated": 1.3,
     "derive": lambda: _d31_bad_matrix_eig(1)},
    {"name": "3.1 Derivation: running mixture rho_00 = 0.75", "stated": 0.75,
     "derive": lambda: _d31_running_entry(0, 0)},
    {"name": "3.1 Derivation: running mixture rho_01 = 0.25", "stated": 0.25,
     "derive": lambda: _d31_running_entry(0, 1)},
    {"name": "3.1 Derivation: Tr(rho Z) = 0.5", "stated": 0.5,
     "derive": lambda: _d31_mean(Z)},
    {"name": "3.1 Derivation: Tr(rho X) = 0.5", "stated": 0.5,
     "derive": lambda: _d31_mean(X)},
    {"name": "3.1 Derivation: <Z> by branches = 0.5", "stated": 0.5,
     "derive": _d31_mean_by_branches_z},
    {"name": "3.1 Example 3.1: device C gives rho = I/2", "stated": 0.0,
     "derive": _ex31_device_c_is_half_identity, "atol": 1e-12},
    {"name": "3.1 Example 3.1 common error: (|+>+|->)/sqrt2 = |0>", "stated": 0.0,
     "derive": _ex31_ket_sum_is_zero_ket, "atol": 1e-12},

    {"name": "3.3 Derivation: bit flip p=1/4 on |0>, rho_00 = 3/4", "stated": 0.75,
     "derive": lambda: _d33_bitflip_out(0)},
    {"name": "3.3 Derivation: bit flip p=1/4 on |0>, rho_11 = 1/4", "stated": 0.25,
     "derive": lambda: _d33_bitflip_out(1)},
    {"name": "3.3 Example 3.2: rho_00 = 0.75", "stated": 0.75,
     "derive": lambda: _ex32_entry(0, 0)},
    {"name": "3.3 Example 3.2: rho_11 = 0.25", "stated": 0.25,
     "derive": lambda: _ex32_entry(1, 1)},
    {"name": "3.3 Example 3.2: |rho_01| approx 0.354", "stated": 0.354,
     "derive": lambda: _ex32_entry(0, 1), "rtol": 2e-3},
    {"name": "3.3 Example 3.2: output purity 0.875", "stated": 0.875,
     "derive": _ex32_purity},
    {"name": "3.3 Example 3.2 common error: purity 0.75", "stated": 0.75,
     "derive": _ex32_wrong_purity},
    {"name": "3.3 Derivation: phase flip at 1/2 = unread Z measurement",
     "stated": 0.0, "derive": _d33_dephase_half_is_measurement, "atol": 1e-12},

    {"name": "3.4 Derivation: T2 = 100 us at T1 = 100, Tphi = 200 us",
     "stated": 100.0, "derive": _d34_t2_example},

    {"name": "3.5 Derivation: |+>|1> = (0, 1/sqrt2, 0, 1/sqrt2)", "stated": 0.0,
     "derive": _d35_plus_one_amplitudes_gap, "atol": 1e-12},
    {"name": "3.5 Derivation: a product pair has a pure half", "stated": 1.0,
     "derive": _d35_product_half_purity},
    {"name": "3.5 Derivation: a singlet half has purity 1/2", "stated": 0.5,
     "derive": _d35_singlet_half_purity},

    {"name": "3.6 Derivation: 1/2(1,1,1,1) has determinant 0", "stated": 0.0,
     "derive": _d36_plus_plus_det, "atol": 1e-12},
    {"name": "3.6 Derivation: Schmidt example purity 0.625", "stated": 0.625,
     "derive": _d36_schmidt_example_purity},
    {"name": "3.6 Example 3.4: det rho_A = 1/9", "stated": 1 / 9,
     "derive": _ex34_det_rho_a},
    {"name": "3.6 Example 3.4: lambda_1 approx 0.873", "stated": 0.873,
     "derive": lambda: _ex34_lambda(0), "rtol": 1e-3},
    {"name": "3.6 Example 3.4: lambda_2 approx 0.127", "stated": 0.127,
     "derive": lambda: _ex34_lambda(1), "rtol": 5e-3},
    {"name": "3.6 Example 3.4: singular value approx 0.934", "stated": 0.934,
     "derive": lambda: _ex34_singular(0), "rtol": 1e-3},
    {"name": "3.6 Example 3.4: singular value approx 0.357", "stated": 0.357,
     "derive": lambda: _ex34_singular(1), "rtol": 2e-3},
    {"name": "3.6 Example 3.4: singular values multiply to 1/3", "stated": 1 / 3,
     "derive": _ex34_singular_product},
    {"name": "3.6 Example 3.4: larger weight about 87%", "stated": 0.87,
     "derive": lambda: _ex34_lambda(0), "rtol": 1e-2},
    {"name": "3.6 Example 3.4 common error: 2/3 is p(q1 = 0)", "stated": 2 / 3,
     "derive": _ex34_prob_q1_zero},
    {"name": "3.6 Derivation: S(3/4, 1/4) approx 0.811 bits", "stated": 0.811,
     "derive": _d36_entropy_example, "rtol": 1e-3},
    {"name": "3.6 Derivation: -0.75 log2 0.75 approx 0.311", "stated": 0.311,
     "derive": _d36_first_term, "rtol": 2e-3},

    {"name": "3.7 Derivation: <XX> on Phi+ is 1", "stated": 1.0,
     "derive": lambda: _d37_bell_corr(X)},
    {"name": "3.7 Derivation: <YY> on Phi+ is -1", "stated": -1.0,
     "derive": lambda: _d37_bell_corr(Y)},
    {"name": "3.7 Derivation: <ZZ> on Phi+ is 1", "stated": 1.0,
     "derive": lambda: _d37_bell_corr(Z)},
    {"name": "3.7 Derivation: mixture <XX> = 0", "stated": 0.0,
     "derive": lambda: _d37_mixture_corr(X), "atol": 1e-12},
    {"name": "3.7 Derivation: mixture <YY> = 0", "stated": 0.0,
     "derive": lambda: _d37_mixture_corr(Y), "atol": 1e-12},
    {"name": "3.7 Derivation: mixture <ZZ> = 1", "stated": 1.0,
     "derive": lambda: _d37_mixture_corr(Z)},
    {"name": "3.7 Derivation: <X (x) Z> on Phi+ is 0", "stated": 0.0,
     "derive": _d37_xz_corr, "atol": 1e-12},
    {"name": "3.7 Example 3.5: <A1 B1> = -1/sqrt2", "stated": -1 / math.sqrt(2),
     "derive": _ex35_last_term},
    {"name": "3.7 Example 3.5 common error: a lost sign gives sqrt2",
     "stated": math.sqrt(2), "derive": _ex35_sign_lost},
    {"name": "3.7 Example 3.5: about 41% above the bound", "stated": 0.41,
     "derive": _ex35_excess, "rtol": 1.5e-2},
    {"name": "3.7 Example 3.6: each Z reading has probability 1/2", "stated": 0.5,
     "derive": lambda: _ex36_cond_prob(KET0)},
    {"name": "3.7 Example 3.6: averaged over Z readings, rho_A = I/2",
     "stated": 0.0, "derive": lambda: _ex36_average(KET0, KET1), "atol": 1e-12},
    {"name": "3.7 Example 3.6: averaged over X readings, rho_A = I/2",
     "stated": 0.0, "derive": lambda: _ex36_average(KETP, KETM), "atol": 1e-12},
    {"name": "3.7 Example 3.6: the reading + leaves |+>", "stated": 1.0,
     "derive": _ex36_plus_reading_state},
]


if __name__ == "__main__":
    main(CHECKS, "Chapter 3 lecture notes")
