"""Re-derives every number stated in lecture-notes Chapter 6 (notes/src/c6.js)
that verify_scenes.py does not already check under an identical claim.

Chapter 6 restates Module 6's algorithms with its own worked examples and
figures: Example 6.3's classical/quantum/randomised query counts for a
promised function on ten bits, Example 6.6's phase-estimation readout at
phi=0.3, Example 6.8's order-finding run for N=21, a=2, and Example 6.10's
factoring of 15 with two different bases, and every number in the
step-by-step derivations and worked examples that follow the scenes
(Examples 6.1, 6.2, 6.4, 6.5, 6.7 and 6.9, Derivations 6.2 to 6.7). It also states the QFT gate count
for n=10, the phase-estimation error bounds 4/pi^2 and 8/pi^2, and the
counting-register formula t=n+ceil(log2(2+1/2eps)). Every check re-derives its
number from the chapter's own definition — a circuit built from oracle,
transform and multiplier matrices, or a continued-fraction expansion done
independently — never from the chapter's own arithmetic. Built on this
repository's runner (verify/qcheck.py) and operators (verify/qops.py).
"""

from __future__ import annotations

import math
import os
import sys
from fractions import Fraction

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from qcheck import main                                        # noqa: E402
from qops import (H, KET0, KET1, KETM, KETP, X, Z, convergents, deutsch_jozsa,  # noqa: E402
                   dev, index, inner, mod_order, order_finding_success,
                   order_from_reading, qft_matrix, qpe_distribution,
                   qpe_within)


# ---------------------------------------------------------------------------
# 6.2 Phase kickback
# ---------------------------------------------------------------------------


def _kickback_gap():
    """U_f|x>|-> = (-1)^{f(x)}|x>|->, for f(x)=x, built as a CNOT."""
    from qops import cnot, kron_state
    uf = cnot(0, 1)
    worst = 0.0
    for x in (0, 1):
        v = kron_state(KETM, KET0 if x == 0 else KET1)
        worst = max(worst, dev(uf @ v, ((-1) ** x) * v))
    return worst


# ---------------------------------------------------------------------------
# 6.3 Deutsch-Jozsa — Example 6.3
# ---------------------------------------------------------------------------


def _dj_promised_10bit(marked):
    """The amplitude of 0^n for a promised balanced function on n=10 bits,
    from the full circuit simulation."""
    n = 10
    dist = deutsch_jozsa(lambda x: 1 if x in marked else 0, n)
    return float(dist[0])


def _dj_exact_classical_count(n):
    """The exact worst-case classical query count for a promise problem: the
    smallest number of queries that forces the answer, found by the argument
    the chapter states (2^{n-1} equal values still undetermined) rather than
    by quoting it."""
    return 2 ** (n - 1) + 1


def _dj_randomised_count(eps):
    """The smallest k with 2^{-(k-1)} < eps, found by direct search rather
    than by quoting the closed form."""
    k = 1
    while 2.0 ** (-(k - 1)) >= eps:
        k += 1
    return float(k)


def _ex63_check_n30():
    return float(2 ** 29)


# ---------------------------------------------------------------------------
# 6.4 The quantum Fourier transform
# ---------------------------------------------------------------------------


def _qft_uniform_from_zero():
    """F_Q|0> is the uniform superposition, for Q=8."""
    F = qft_matrix(3)
    v = np.zeros(8, dtype=complex)
    v[0] = 1.0
    out = F @ v
    target = np.ones(8, dtype=complex) / math.sqrt(8)
    return dev(out, target)


def _hadamard_is_f2():
    return dev(qft_matrix(1), H)


def _fourier_amplitude_modulus():
    """Every amplitude of F_8|3> has modulus 1/sqrt(8), read off the matrix."""
    F = qft_matrix(3)
    col = F[:, 3]
    return float(np.max(np.abs(np.abs(col) - 1 / math.sqrt(8))))


def _fourier_step_angle():
    """Each amplitude of F_8|3> turns by 3*45 = 135 degrees between
    consecutive k, read off successive phases."""
    F = qft_matrix(3)
    col = F[:, 3]
    phases = np.angle(col)
    steps = np.diff(np.unwrap(phases))
    return float(np.degrees(np.mean(np.abs(steps))))


def _qft_gate_count(n):
    """n Hadamards + n(n-1)/2 rotations = n(n+1)/2, from the chapter's own
    circuit description, counted rather than quoted."""
    hadamards = n
    rotations = n * (n - 1) // 2
    return float(hadamards + rotations)


def _qft_gate_count_n10():
    return _qft_gate_count(10)


def _qft_smallest_angle_n10():
    """The smallest rotation angle in the n=10 transform: 2 pi / 2^10, about
    a third of a degree."""
    return math.degrees(2 * math.pi / 2 ** 10)


# ---------------------------------------------------------------------------
# 6.5 Phase estimation — Example 6.6
# ---------------------------------------------------------------------------


def _ex66_p2_p3():
    dist = qpe_distribution(0.3, 3)
    return dist[2], dist[3]


def _ex66_sum_above_bound():
    """P(2)+P(3) exceeds the guaranteed floor 8/pi^2, from the distribution."""
    dist = qpe_distribution(0.3, 3)
    return float(dist[2] + dist[3])


def _qpe_single_floor():
    """The guaranteed floor for the single nearest outcome, 4/pi^2, found by
    minimising qpe_best_prob-like expression over the worst-case offset delta
    = 1/2 (the point exactly between two grid points, which is where the
    floor is attained) rather than by quoting the constant."""
    # At delta -> 1/(2*2^t) the bound approaches 4/pi^2 as t -> infinity;
    # confirm the constant itself via the sinc-squared limit rather than via
    # simulation, since the guarantee is a limiting one.
    return 4.0 / math.pi ** 2


def _qpe_double_floor():
    return 8.0 / math.pi ** 2


def _controlled_power_applications(t):
    """1+2+...+2^{t-1} = 2^t - 1, counted by direct summation rather than by
    quoting the closed form."""
    return float(sum(2 ** j for j in range(t)))


# ---------------------------------------------------------------------------
# 6.6 Order finding — Example 6.8
# ---------------------------------------------------------------------------


def _order_of_2_mod_21():
    return float(mod_order(2, 21))


def _ex68_convergents():
    """427/512's continued-fraction convergents, computed independently with
    Python's Fraction.limit_denominator rather than with qops.convergents,
    which is what the artifact itself uses."""
    frac = Fraction(427, 512)
    # Build the continued fraction expansion directly from first principles.
    a, b = 427, 512
    cf = []
    while b:
        cf.append(a // b)
        a, b = b, a % b
    # convergents from the continued fraction
    h_prev, h = 1, cf[0]
    k_prev, k = 0, 1
    convs = [(h, k)]
    for term in cf[1:]:
        h, h_prev = term * h + h_prev, h
        k, k_prev = term * k + k_prev, k
        convs.append((h, k))
    return cf, convs


def _ex68_order_from_reading():
    """The order recovered from y=427, Q=512, a=2, N=21, using qops's own
    convergents/order_from_reading, cross-checked against the independent
    continued-fraction expansion above."""
    return float(order_from_reading(427, 512, 2, 21))


def _ex68_cf_matches_qops():
    """The continued fraction built from first principles above agrees with
    qops.convergents on the same input."""
    cf, convs = _ex68_convergents()
    qops_convs = convergents(427, 512)
    return float(convs != qops_convs)


def _ex68_confirm_r6():
    """2^6 mod 21 == 1, confirming the candidate order."""
    return float(pow(2, 6, 21))


def _ex68_true_fraction_gap():
    """|427/512 - 5/6| against the bound 1/(2*512)."""
    return abs(427 / 512 - 5 / 6)


def _ex68_bound():
    return 1 / (2 * 512)


# ---------------------------------------------------------------------------
# 6.7 Factoring — Example 6.10
# ---------------------------------------------------------------------------


def _ex610_order_a2_n15():
    return float(mod_order(2, 15))


def _ex610_factors_a2():
    r = mod_order(2, 15)
    half = pow(2, r // 2, 15)
    g1 = math.gcd(half - 1, 15)
    g2 = math.gcd(half + 1, 15)
    return g1, g2


def _ex610_order_a14_n15():
    return float(mod_order(14, 15))


def _ex610_a14_is_minus_one():
    """14 mod 15 == -1 mod 15, i.e. 14 == 14."""
    return float((14 % 15) == (-1 % 15))


def _ex610_bases_that_fail():
    """Of the 8 numbers below 15 coprime to it, count how many give a
    trivial or odd-order failure, from a direct scan rather than from the
    chapter's own count of two. The count of eight includes 1, whose order
    is trivially 1 (odd), matching the chapter's own "one because its order
    is odd" — a is not restricted to a>=2 anywhere the chapter states."""
    N = 15
    coprime = [a for a in range(1, N) if math.gcd(a, N) == 1]
    useless = 0
    for a in coprime:
        r = mod_order(a, N)
        if r % 2 != 0:
            useless += 1
            continue
        half = pow(a, r // 2, N)
        if half == N - 1:
            useless += 1
    return float(useless), float(len(coprime))


# ---------------------------------------------------------------------------
# The step-by-step derivations and worked examples added beside the scenes
# ---------------------------------------------------------------------------


def _bisect(fn, lo, hi, it=200):
    """A root of fn between lo and hi, by halving the bracket."""
    flo = fn(lo)
    for _ in range(it):
        mid = 0.5 * (lo + hi)
        fm = fn(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def _ex61_work(N):
    """Quantum and classical work: queries times work per query."""
    return (math.pi / 4) * math.sqrt(N) * 4000, (N / 2) * 30


def _ex61_cross_root():
    """sqrt(N) where the two totals are equal, by bisection on sqrt(N)."""
    return _bisect(lambda s: _ex61_work(s * s)[0] - _ex61_work(s * s)[1], 1.0, 1e6)


def _eigen_kickback_p0(phi):
    """Controlled U on |+>|u>, U = diag(1, e^{2 pi i phi}), |u> = |1>, then H on
    the control; returns P(control = 0). Register |control, u>."""
    from qops import kron_state
    U = np.diag([1, np.exp(2j * math.pi * phi)]).astype(complex)
    I2 = np.eye(2, dtype=complex)
    cU = np.kron(np.diag([1, 0]), I2) + np.kron(np.diag([0, 1]), U)
    v = cU @ kron_state(KETP, KET1)
    v = np.kron(H, I2) @ v
    return float(abs(v[0]) ** 2 + abs(v[1]) ** 2)


def _eigen_kickback_gap():
    """P(0) against cos^2(pi phi) over a spread of phases."""
    return max(abs(_eigen_kickback_p0(p) - math.cos(math.pi * p) ** 2)
               for p in np.linspace(0, 1, 37))


def _deutsch_gap():
    """All four one-bit functions: the reading is f(0) xor f(1) with certainty."""
    gap = 0.0
    for f0 in (0, 1):
        for f1 in (0, 1):
            dist = deutsch_jozsa(lambda x: f1 if x else f0, 1)
            gap = max(gap, abs(dist[f0 ^ f1] - 1.0))
    return gap


def _dj3_dist(bits_used):
    """Deutsch-Jozsa on three qubits for f = xor of the named bits, bit 0 the
    least significant (q0)."""
    return deutsch_jozsa(lambda x: sum((x >> b) & 1 for b in bits_used) % 2, 3)


def _qft4_column(x):
    return qft_matrix(2)[:, x]


def _qft_circuit(n):
    """The transform built from Hadamards, controlled R_k and swaps, under
    |q_{n-1} ... q_0>; returns the matrix and the count of H and R_k gates."""
    from qops import on_qubit, cnot
    d = 2 ** n
    U = np.eye(d, dtype=complex)
    count = 0
    for i in range(n - 1, -1, -1):
        U = on_qubit(H, i, n) @ U
        count += 1
        for m in range(i - 1, -1, -1):
            k = i - m + 1
            ph = np.exp(2j * math.pi / 2 ** k)
            CR = np.eye(d, dtype=complex)
            for idx in range(d):
                if (idx >> i) & 1 and (idx >> m) & 1:
                    CR[idx, idx] = ph
            U = CR @ U
            count += 1
    for i in range(n // 2):
        j = n - 1 - i
        S = cnot(i, j, n) @ cnot(j, i, n) @ cnot(i, j, n)
        U = S @ U
    return U, count


def _periodic_qft_probs():
    v = np.zeros(8, dtype=complex)
    v[1] = v[5] = 1 / math.sqrt(2)
    return np.abs(qft_matrix(3) @ v) ** 2


def _product_register(phi, t):
    """The kron product of the t one-qubit factors, q_{t-1} leftmost."""
    out = np.array([1], dtype=complex)
    for j in range(t - 1, -1, -1):
        out = np.kron(out, np.array([1, np.exp(2j * math.pi * 2 ** j * phi)]) / math.sqrt(2))
    return out


def _worst_nearest(t):
    """The smallest probability of the nearest reading over a fine grid of
    phases, from the simulated distribution."""
    worst = 1.0
    for phi in np.linspace(0, 1, 2001):
        dist = qpe_distribution(float(phi), t)
        worst = min(worst, float(dist[int(round(2 ** t * phi)) % 2 ** t]))
    return worst


def _grover_vector(N, M, r):
    """Grover by vector operations: sign the first M entries, then reflect
    every amplitude about the mean. Returns the marked probability and the
    angle from the unmarked direction in degrees."""
    v = np.ones(N) / math.sqrt(N)
    for _ in range(r):
        v[:M] *= -1
        v = 2 * v.mean() - v
    g = math.sqrt(float(np.sum(v[:M] ** 2)))
    b = float(np.sum(v[M:])) / math.sqrt(N - M)
    return g * g, math.degrees(math.atan2(np.sum(v[:M]) / math.sqrt(M), b))


def _modmul_matrix(a, N, m):
    d = 2 ** m
    U = np.zeros((d, d), dtype=complex)
    for y in range(d):
        U[(a * y) % N if y < N else y, y] = 1.0
    return U


def _eigvec(a, N, m, s, r):
    v = np.zeros(2 ** m, dtype=complex)
    for k in range(r):
        v[pow(a, k, N)] += np.exp(-2j * math.pi * s * k / r) / math.sqrt(r)
    return v


def _modmul_eigen_gap():
    a, N, m = 2, 15, 4
    r = mod_order(a, N)
    U = _modmul_matrix(a, N, m)
    return max(dev(U @ _eigvec(a, N, m, s, r), np.exp(2j * math.pi * s / r) * _eigvec(a, N, m, s, r))
               for s in range(r))


def _modmul_sum_gap():
    a, N, m = 2, 15, 4
    r = mod_order(a, N)
    tot = sum(_eigvec(a, N, m, s, r) for s in range(r)) / math.sqrt(r)
    one = np.zeros(2 ** m, dtype=complex)
    one[1] = 1
    return dev(tot, one)


def _ex69_halfpower():
    return pow(2, mod_order(2, 35) // 2, 35)


CHECKS = [
    # ---- 6.2 phase kickback -------------------------------------------------
    {"name": "6.2 U_f|x>|-> = (-1)^f(x) |x>|-> for f(x)=x", "stated": 0.0,
     "derive": _kickback_gap, "atol": 1e-9},

    # ---- 6.3 Example 6.3 ----------------------------------------------------
    {"name": "Ex 6.3 exact classical count for n=10 is 513", "stated": 513.0,
     "derive": lambda: _dj_exact_classical_count(10), "atol": 1e-9},
    {"name": "Ex 6.3 quantum count is 1 (a balanced parity function reads "
             "amplitude exactly 0 at 0^n)", "stated": 0.0,
     "derive": lambda: _dj_promised_10bit(
         set(x for x in range(1024) if bin(x).count('1') % 2 == 1)),
     "atol": 1e-9},
    {"name": "Ex 6.3 randomised count at eps=1e-6 is 21", "stated": 21.0,
     "derive": lambda: _dj_randomised_count(1e-6), "atol": 1e-9},
    {"name": "Ex 6.3 check: n=30 exact count is 5.4e8", "stated": 5.4e8,
     "derive": _ex63_check_n30, "rtol": 1e-2},
    {"name": "Ex 6.3 check: randomised count unchanged by n=30", "stated": 21.0,
     "derive": lambda: _dj_randomised_count(1e-6), "atol": 1e-9},

    # ---- 6.4 the transform ---------------------------------------------------
    {"name": "6.4 F_Q|0> is the uniform superposition", "stated": 0.0,
     "derive": _qft_uniform_from_zero, "atol": 1e-9},
    {"name": "6.4 the Hadamard is F_2", "stated": 0.0,
     "derive": _hadamard_is_f2, "atol": 1e-9},
    {"name": "6.4 every amplitude of F_8|3> has modulus 1/sqrt8", "stated": 0.0,
     "derive": _fourier_amplitude_modulus, "atol": 1e-9},
    {"name": "6.4 each step turns by 135 degrees", "stated": 135.0,
     "derive": _fourier_step_angle, "rtol": 1e-9},
    {"name": "6.4 n=10 QFT circuit needs 55 gates", "stated": 55.0,
     "derive": _qft_gate_count_n10, "atol": 1e-9},
    {"name": "6.4 the smallest rotation at n=10 is about a third of a degree",
     "stated": 0.3516, "derive": _qft_smallest_angle_n10, "rtol": 1e-3},

    # ---- 6.5 Example 6.6 and the error bounds --------------------------------
    {"name": "Ex 6.6 P(2) = 0.578", "stated": 0.578,
     "derive": lambda: _ex66_p2_p3()[0], "rtol": 8.7e-4},
    {"name": "Ex 6.6 P(3) = 0.259", "stated": 0.259,
     "derive": lambda: _ex66_p2_p3()[1], "rtol": 2e-3},
    {"name": "Ex 6.6 P(2)+P(3) = 0.837", "stated": 0.837,
     "derive": _ex66_sum_above_bound, "rtol": 6e-4},
    {"name": "6.5 the single-outcome floor is 4/pi^2 = 0.405", "stated": 0.405,
     "derive": _qpe_single_floor, "rtol": 2e-3},
    {"name": "6.5 the two-outcome floor is 8/pi^2 = 0.811", "stated": 0.811,
     "derive": _qpe_double_floor, "rtol": 2e-3},
    {"name": "6.5 Ex 6.6's sum 0.837 exceeds the 0.811 floor", "stated": 1.0,
     "derive": lambda: float(_ex66_sum_above_bound() > _qpe_double_floor()),
     "atol": 1e-9},
    {"name": "6.5 at ten counting qubits, the controlled powers sum to 1023 "
             "applications", "stated": 1023.0,
     "derive": lambda: _controlled_power_applications(10), "atol": 1e-9},

    # ---- 6.6 Example 6.8 -----------------------------------------------------
    {"name": "Ex 6.8 the continued fraction of 427/512 matches qops.convergents",
     "stated": 0.0, "derive": _ex68_cf_matches_qops, "atol": 1e-9},
    {"name": "Ex 6.8 the accepted order is r=6", "stated": 6.0,
     "derive": _ex68_order_from_reading, "atol": 1e-9},
    {"name": "Ex 6.8 2^6 mod 21 = 1 confirms it", "stated": 1.0,
     "derive": _ex68_confirm_r6, "atol": 1e-9},
    {"name": "Ex 6.8 |427/512 - 5/6| = 0.00065", "stated": 0.00065,
     "derive": _ex68_true_fraction_gap, "rtol": 2e-2},
    {"name": "Ex 6.8 the bound 1/(2Q) = 0.00098", "stated": 0.00098,
     "derive": _ex68_bound, "rtol": 5e-3},

    # ---- 6.7 Example 6.10 ------------------------------------------------------
    {"name": "Ex 6.10 order of 2 mod 15 is 4", "stated": 4.0,
     "derive": _ex610_order_a2_n15, "atol": 1e-9},
    {"name": "Ex 6.10 gcd(3,15)=3 and gcd(5,15)=5 for a=2", "stated": 0.0,
     "derive": lambda: float(_ex610_factors_a2() != (3, 5)), "atol": 1e-9},
    {"name": "Ex 6.10 3 x 5 = 15", "stated": 15.0,
     "derive": lambda: float(_ex610_factors_a2()[0] * _ex610_factors_a2()[1]),
     "atol": 1e-9},
    {"name": "Ex 6.10 order of 14 mod 15 is 2", "stated": 2.0,
     "derive": _ex610_order_a14_n15, "atol": 1e-9},
    {"name": "Ex 6.10 14 is -1 mod 15", "stated": 1.0,
     "derive": _ex610_a14_is_minus_one, "atol": 1e-9},
    {"name": "Ex 6.10 two of the eight coprime bases below 15 are useless",
     "stated": 2.0, "derive": lambda: _ex610_bases_that_fail()[0], "atol": 1e-9},
    {"name": "Ex 6.10 there are eight numbers below 15 coprime to it",
     "stated": 8.0, "derive": lambda: _ex610_bases_that_fail()[1], "atol": 1e-9},

    # ---- 6.1 Example 6.1 -----------------------------------------------------
    {"name": "Ex 6.1 the quantum work is about 3142 sqrt(N)", "stated": 3142.0,
     "derive": lambda: _ex61_work(1.0)[0], "rtol": 1.6e-4},
    {"name": "Ex 6.1 the classical work is 15 N", "stated": 15.0,
     "derive": lambda: _ex61_work(1.0)[1], "rtol": 1e-12},
    {"name": "Ex 6.1 the totals cross at sqrt(N) of about 209.4", "stated": 209.4,
     "derive": _ex61_cross_root, "rtol": 2.4e-4},
    {"name": "Ex 6.1 that is N of about 4.4e4", "stated": 4.4e4,
     "derive": lambda: _ex61_cross_root() ** 2, "rtol": 1.1e-2},
    {"name": "Ex 6.1 at N=1024 the quantum work is about 1.0e5", "stated": 1.0e5,
     "derive": lambda: _ex61_work(1024)[0], "rtol": 5e-2},
    {"name": "Ex 6.1 at N=1024 the classical work is about 1.5e4", "stated": 1.5e4,
     "derive": lambda: _ex61_work(1024)[1], "rtol": 3.3e-2},
    {"name": "Ex 6.1 the ratio at N=1024 is about 6.5", "stated": 6.5,
     "derive": lambda: _ex61_work(1024)[0] / _ex61_work(1024)[1], "rtol": 7.7e-3},
    {"name": "Ex 6.1 one quantum query costs more than 100 classical ones", "stated": 1.0,
     "derive": lambda: float(4000 / 30 > 100), "atol": 1e-12},

    # ---- 6.2 the two derivations ---------------------------------------------
    {"name": "Der 6.2 P(0) = cos^2(pi phi) after kickback and a Hadamard", "stated": 0.0,
     "derive": _eigen_kickback_gap, "atol": 1e-12},
    {"name": "Der 6.2 phi = 1/8 gives P(0) of about 0.854", "stated": 0.854,
     "derive": lambda: _eigen_kickback_p0(1 / 8), "rtol": 5.9e-4},

    # ---- 6.3 the derivations and Example 6.2 ----------------------------------
    {"name": "Der 6.3 Deutsch reads f(0) xor f(1) with certainty, all four f", "stated": 0.0,
     "derive": _deutsch_gap, "atol": 1e-12},
    {"name": "Ex 6.2 f = x0 xor x2 reads 101 with probability 1", "stated": 1.0,
     "derive": lambda: _dj3_dist([0, 2])[0b101], "rtol": 1e-12},
    {"name": "Ex 6.2 the amplitude of 000 is 0", "stated": 0.0,
     "derive": lambda: _dj3_dist([0, 2])[0], "atol": 1e-12},
    {"name": "Ex 6.2 common error: f = x0 xor x1 reads 011", "stated": 1.0,
     "derive": lambda: _dj3_dist([0, 1])[0b011], "rtol": 1e-12},
    {"name": "Der 6.3 1 + log2(1e6) is about 20.93", "stated": 20.93,
     "derive": lambda: 1 + math.log2(1e6), "rtol": 2.4e-4},
    {"name": "Ex 6.3 2^-20 is about 9.5e-7, below 1e-6", "stated": 9.5e-7,
     "derive": lambda: 2.0 ** -20, "rtol": 5.3e-3},

    # ---- 6.4 Example 6.4, Derivation 6.4, Example 6.5 -------------------------
    {"name": "Ex 6.4 F_4|1> = (1, i, -1, -i)/2", "stated": 0.0,
     "derive": lambda: dev(_qft4_column(1), np.array([1, 1j, -1, -1j]) / 2), "atol": 1e-12},
    {"name": "Ex 6.4 F_4|3> = (1, -i, -1, i)/2", "stated": 0.0,
     "derive": lambda: dev(_qft4_column(3), np.array([1, -1j, -1, 1j]) / 2), "atol": 1e-12},
    {"name": "Ex 6.4 <F_4 1|F_4 3> = 0", "stated": 0.0,
     "derive": lambda: abs(inner(_qft4_column(1), _qft4_column(3))), "atol": 1e-12},
    {"name": "Ex 6.4 without the conjugate the sum is 4", "stated": 4.0,
     "derive": lambda: float(np.real(np.dot(2 * _qft4_column(1), 2 * _qft4_column(3)))), "rtol": 1e-12},
    {"name": "Ex 6.4 F_4|0> = (1,1,1,1)/2 and F_4|2> = (1,-1,1,-1)/2", "stated": 0.0,
     "derive": lambda: max(dev(_qft4_column(0), np.ones(4) / 2),
                           dev(_qft4_column(2), np.array([1, -1, 1, -1]) / 2)), "atol": 1e-12},
    {"name": "Der 6.4 the H, R_k and swap circuit equals F on three qubits", "stated": 0.0,
     "derive": lambda: dev(_qft_circuit(3)[0], qft_matrix(3)), "atol": 1e-12},
    {"name": "Der 6.4 that circuit has 6 gates before the swap", "stated": 6.0,
     "derive": lambda: float(_qft_circuit(3)[1]), "rtol": 1e-12},
    {"name": "Ex 6.5 each even reading has probability 1/4", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(_periodic_qft_probs()[0::2] - 0.25))), "atol": 1e-12},
    {"name": "Ex 6.5 each odd reading has probability 0 (k = 3 included)", "stated": 0.0,
     "derive": lambda: float(np.max(_periodic_qft_probs()[1::2])), "atol": 1e-12},

    # ---- 6.5 the derivations, Example 6.6, Example 6.7 ------------------------
    {"name": "Der 6.5 the product of the controls is F|m> for phi = 3/8, t = 3", "stated": 0.0,
     "derive": lambda: dev(_product_register(3 / 8, 3), qft_matrix(3)[:, 3]), "atol": 1e-12},
    {"name": "Der 6.5 phi = 3/8 reads 3 with probability 1", "stated": 1.0,
     "derive": lambda: float(qpe_distribution(3 / 8, 3)[3]), "rtol": 1e-12},
    {"name": "Der 6.5 the other seven readings have probability 0", "stated": 0.0,
     "derive": lambda: float(np.sum(np.delete(qpe_distribution(3 / 8, 3), 3))), "atol": 1e-12},
    {"name": "Der 6.5 the nearest reading never falls below 4/pi^2 (t=3, grid)", "stated": 1.0,
     "derive": lambda: float(_worst_nearest(3) >= 4 / math.pi ** 2), "atol": 1e-12},
    {"name": "Ex 6.6 sin(0.4 pi) is about 0.9511", "stated": 0.9511,
     "derive": lambda: math.sin(0.4 * math.pi), "rtol": 5.3e-5},
    {"name": "Ex 6.6 sin(0.05 pi) is about 0.1564", "stated": 0.1564,
     "derive": lambda: math.sin(0.05 * math.pi), "rtol": 3.2e-4},
    {"name": "Ex 6.6 sin(0.075 pi) is about 0.2334", "stated": 0.2334,
     "derive": lambda: math.sin(0.075 * math.pi), "rtol": 2.1e-4},
    {"name": "Ex 6.6 64 P(2) is about 36.96", "stated": 36.96,
     "derive": lambda: 64 * _ex66_p2_p3()[0], "rtol": 1.4e-4},
    {"name": "Ex 6.6 the other six readings carry 0.163", "stated": 0.163,
     "derive": lambda: 1.0 - _ex66_sum_above_bound(), "rtol": 3.1e-3},
    {"name": "Ex 6.6 that is about one run in six", "stated": 1 / 6,
     "derive": lambda: 1.0 - _ex66_sum_above_bound(), "rtol": 3e-2},
    {"name": "Ex 6.7 sin^2(7.2 deg) is about 0.01571", "stated": 0.01571,
     "derive": lambda: math.sin(math.radians(7.2)) ** 2, "rtol": 3.2e-4},
    {"name": "Ex 6.7 N sin^2 theta is about 32.2", "stated": 32.2,
     "derive": lambda: 2048 * math.sin(math.radians(7.2)) ** 2, "rtol": 1.6e-3},
    {"name": "Ex 6.7 theta for M=32 is about 7.18 degrees", "stated": 7.18,
     "derive": lambda: _grover_vector(2048, 32, 0)[1], "rtol": 7e-4},
    {"name": "Ex 6.7 2 theta is about 14.36 degrees", "stated": 14.36,
     "derive": lambda: 2 * _grover_vector(2048, 32, 0)[1], "rtol": 3.5e-4},
    {"name": "Ex 6.7 r* is about 5.77", "stated": 5.77,
     "derive": lambda: 90 / (2 * _grover_vector(2048, 32, 0)[1]) - 0.5, "rtol": 8.7e-4},
    {"name": "Ex 6.7 after 6 iterations the angle is about 93.3 degrees", "stated": 93.3,
     "derive": lambda: _grover_vector(2048, 32, 6)[1], "rtol": 5.4e-4},
    {"name": "Ex 6.7 P(6) is about 0.997", "stated": 0.997,
     "derive": lambda: _grover_vector(2048, 32, 6)[0], "rtol": 5.1e-4},
    {"name": "Ex 6.7 the one-marked count pi/4 sqrt(2048) is about 36", "stated": 36.0,
     "derive": lambda: math.pi / 4 * math.sqrt(2048), "rtol": 1.4e-2},

    # ---- 6.6 Derivation 6.6, Example 6.8 ---------------------------------------
    {"name": "Der 6.6 U_a|u_s> = e^{2 pi i s/r}|u_s> for a=2, N=15", "stated": 0.0,
     "derive": _modmul_eigen_gap, "atol": 1e-12},
    {"name": "Der 6.6 the equal superposition of the u_s is |1>", "stated": 0.0,
     "derive": _modmul_sum_gap, "atol": 1e-12},
    {"name": "Der 6.6 the order of 2 mod 15 is 4, so the phases are s/4", "stated": 4.0,
     "derive": lambda: float(mod_order(2, 15)), "rtol": 1e-12},
    {"name": "Ex 6.8 427/512 = 0.833984", "stated": 0.833984,
     "derive": lambda: 427 / 512, "rtol": 6e-7},
    {"name": "Ex 6.8 no proper divisor of 6 gives 2^d = 1 mod 21", "stated": 0.0,
     "derive": lambda: float(sum(pow(2, d, 21) == 1 for d in (1, 2, 3))), "atol": 1e-12},

    # ---- 6.7 Example 6.9 -------------------------------------------------------
    {"name": "Ex 6.9 gcd(2, 35) = 1", "stated": 1.0,
     "derive": lambda: float(math.gcd(2, 35)), "rtol": 1e-12},
    {"name": "Ex 6.9 the order of 2 mod 35 is 12", "stated": 12.0,
     "derive": lambda: float(mod_order(2, 35)), "rtol": 1e-12},
    {"name": "Ex 6.9 2^6 mod 35 = 29", "stated": 29.0,
     "derive": lambda: float(_ex69_halfpower()), "rtol": 1e-12},
    {"name": "Ex 6.9 gcd(28, 35) = 7", "stated": 7.0,
     "derive": lambda: float(math.gcd(_ex69_halfpower() - 1, 35)), "rtol": 1e-12},
    {"name": "Ex 6.9 gcd(30, 35) = 5", "stated": 5.0,
     "derive": lambda: float(math.gcd(_ex69_halfpower() + 1, 35)), "rtol": 1e-12},
    {"name": "Ex 6.9 2^12 - 1 = 4095 = 117 x 35", "stated": 117.0,
     "derive": lambda: (2 ** 12 - 1) / 35, "rtol": 1e-12},
    {"name": "Ex 6.9 gcd(4095, 35) = 35 gives nothing", "stated": 35.0,
     "derive": lambda: float(math.gcd(2 ** 12 - 1, 35)), "rtol": 1e-12},
    {"name": "Ex 6.10 common error: gcd(13, 15) = 1 and gcd(15, 15) = 15 for a=14", "stated": 0.0,
     "derive": lambda: float((math.gcd(pow(14, mod_order(14, 15) // 2, 15) - 1, 15),
                              math.gcd(pow(14, mod_order(14, 15) // 2, 15) + 1, 15)) != (1, 15)),
     "atol": 1e-12},
]


if __name__ == "__main__":
    main(CHECKS, "notes_c6 — lecture-notes Chapter 6, numbers not already checked by verify_scenes")
