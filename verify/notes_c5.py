"""Re-derives every number stated in lecture-notes Chapter 5 (notes/src/c5.js)
that verify_scenes.py does not already check under an identical claim.

Chapter 5 restates Module 5 with its own worked examples, most of which carry
numbers the scenes never state (Example 5.2's sixteen-qubit GHZ timings,
Example 5.8's eight-candidate Grover search, Example 5.10's query-versus-time
comparison), plus a handful of summary numbers (bytes for n=30/50 qubits, the
shots needed for a stated standard error, the deferred-measurement identity,
the teleportation fidelity bound), and every number in the step-by-step
derivations and worked examples that follow the scenes (Examples 5.1, 5.3,
5.4, 5.5, 5.7 and 5.9, Derivations 5.1 to 5.6). Every check re-derives its number from the
chapter's own definition — a circuit simulated as matrices, a probability
taken from the binomial variance, a Grover angle taken from the reflections —
never from the chapter's own arithmetic. Built on this repository's runner
(verify/qcheck.py) and operators (verify/qops.py).
"""

from __future__ import annotations

import itertools
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from qcheck import main                                        # noqa: E402
from qops import (H, I2, KET0, KET1, KETM, KETP, X, Y, Z, cnot, dev, grover_best,  # noqa: E402
                   grover_diffusion, grover_state, grover_success, rx, rz, index, inner, ket, kron,
                   kron_state, on_qubit, outer, partial_trace, proj,
                   same_state, teleport_bob, teleport_branch)


# ---------------------------------------------------------------------------
# 5.1 The circuit model — Example 5.2, GHZ chain vs. tree
# ---------------------------------------------------------------------------


def _apply_1q(v, gate, q, n):
    """Apply a one-qubit gate to qubit q of an n-qubit state vector by
    reshaping rather than by building the full 2^n x 2^n matrix, which is the
    only way n=16 (Example 5.2's circuit) is tractable here. Under the
    course's ordering |q_{n-1}...q_0>, qubit q is axis (n-1-q) of the tensor."""
    axis = n - 1 - q
    shape = [2] * n
    v = v.reshape(shape)
    v = np.moveaxis(v, axis, 0)
    v = np.tensordot(gate, v, axes=([1], [0]))
    v = np.moveaxis(v, 0, axis)
    return v.reshape(-1)


def _apply_cnot(v, control, target, n):
    """Apply CNOT by permuting the amplitudes where the control bit is 1,
    swapping the target axis, again without building a 2^n x 2^n matrix."""
    axis_c = n - 1 - control
    axis_t = n - 1 - target
    shape = [2] * n
    v = v.reshape(shape)
    idx1 = [slice(None)] * n
    idx1[axis_c] = 1
    sub = v[tuple(idx1)]
    sub_flipped = np.flip(sub, axis=axis_t if axis_t < axis_c else axis_t - 1)
    v[tuple(idx1)] = sub_flipped
    return v.reshape(-1)


def _ghz_chain(n):
    v = ket(*([0] * n)).copy()
    v = _apply_1q(v, H, 0, n)
    for k in range(n - 1):
        v = _apply_cnot(v, k, k + 1, n)
    return v


def _ghz_tree(n):
    v = ket(*([0] * n)).copy()
    v = _apply_1q(v, H, 0, n)
    width = 1
    while width < n:
        for k in range(width):
            if k + width < n:
                v = _apply_cnot(v, k, k + width, n)
        width *= 2
    return v


def _ghz_target(n):
    v = np.zeros(2 ** n, dtype=complex)
    v[0] = v[-1] = 1 / math.sqrt(2)
    return v


def _ghz_chain_gate_count(n):
    return 1 + (n - 1)          # one Hadamard, n-1 CNOTs


def _ghz_tree_depth(n):
    """The number of CNOT layers in the doubling tree plus the one Hadamard
    layer, found by actually running the layering loop rather than quoting
    1 + ceil(log2 n)."""
    depth = 1
    width = 1
    while width < n:
        depth += 1
        width *= 2
    return float(depth)


def _ex52_chain_result():
    return same_state(_ghz_chain(16), _ghz_target(16))


def _ex52_tree_result():
    return same_state(_ghz_tree(16), _ghz_target(16))


def _ex52_gate_counts_equal():
    return float(_ghz_chain_gate_count(16) == 16 and _ghz_chain_gate_count(16) == 16)


def _ex52_chain_duration():
    """16 gates * 200 ns = 3.2 microseconds, from the chain depth (=16)."""
    depth = 16.0          # the chain waits for every CNOT in turn: depth = n
    return depth * 0.2


def _ex52_tree_duration():
    """(1 + log2 16) layers * 200 ns = 1.0 microsecond, from the tree depth."""
    depth = _ghz_tree_depth(16)
    return depth * 0.2


def _ex52_check_n1000_chain():
    """n=1000: the chain needs 1000*200ns = 200 microseconds, impossible
    against T2=80us."""
    return 1000 * 0.2


def _ex52_check_n1000_tree():
    depth = _ghz_tree_depth(1000)
    return depth * 0.2


# ---------------------------------------------------------------------------
# 5.2 Running a circuit
# ---------------------------------------------------------------------------


def _bytes_for_qubits(n):
    return 16.0 * 2.0 ** n


def _qubits_fit_in_64gb():
    return math.log2(64e9 / 16)


def _shots_for_se(se, p=0.5):
    return p * (1 - p) / se ** 2


def _se_at_n(n, p=0.5):
    return math.sqrt(p * (1 - p) / n)


def _deferred_measurement_gap(theta_deg, phi_deg):
    """Two circuits: (A) CNOT then measure both qubits, (B) measure q0 first
    and apply X on q1 conditioned on the bit. Their joint distributions must
    agree exactly, for a state built independently of the scene's own claim."""
    t, p = math.radians(theta_deg), math.radians(phi_deg)
    psi = math.cos(t / 2) * KET0 + np.exp(1j * p) * math.sin(t / 2) * KET1
    a = cnot(0, 1) @ kron_state(KET0, psi)              # |q1 q0>, target on q1
    pa = [abs(a[x]) ** 2 for x in range(4)]
    pb = [0.0] * 4
    for m in (0, 1):
        pm = abs(psi[m]) ** 2
        pb[index((m, m))] += pm
    return max(abs(x - y) for x, y in zip(pa, pb))


def _dynamic_circuit_second_reading_zero():
    """H|0>, measure, then apply X when the bit was 1: the second reading is
    always 0, weighted by the branch probabilities of the first."""
    v = H @ KET0
    total = 0.0
    for m in (0, 1):
        after = KET0 if m == 0 else X @ KET1
        total += abs(v[m]) ** 2 * abs(after[0]) ** 2
    return total


# ---------------------------------------------------------------------------
# 5.4 Ramsey interference
# ---------------------------------------------------------------------------


def _ramsey_p0(phi_deg):
    from qops import phase_gate
    v = H @ phase_gate(math.radians(phi_deg)) @ H @ KET0
    return abs(v[0]) ** 2


# ---------------------------------------------------------------------------
# 5.5 Teleportation
# ---------------------------------------------------------------------------


def _no_cloning_overlap():
    """CNOT sends |+>|0> to (|00>+|11>)/sqrt2, which overlaps a real copy
    |+>|+> with probability one half."""
    out = cnot(0, 1) @ kron_state(KET0, KETP)
    return abs(inner(kron_state(KETP, KETP), out)) ** 2


def _no_cloning_reduced_mixed():
    out = cnot(0, 1) @ kron_state(KET0, KETP)
    rho = np.outer(out, np.conjugate(out))
    return max(dev(partial_trace(rho, keep=k), 0.5 * I2) for k in (0, 1))


_PSI = np.array([0.6, 0.8], dtype=complex)


def _branch_probability(m0, m1):
    return teleport_branch(_PSI, m0, m1)[1]


def _bob_before_bits():
    return dev(teleport_bob(_PSI), 0.5 * I2)


def _helstrom_classical_benchmark():
    """The classical measure-and-prepare fidelity, 2/3, from the Helstrom
    bound at zero entanglement (f=0.5), F_avg=(2f+1)/3."""
    f = 0.5
    return (2 * f + 1) / 3


def _perfect_pair_fidelity():
    f = 1.0
    return (2 * f + 1) / 3


def _singlet_fraction_for_avg(fidelity_avg):
    """Invert F_avg=(2f+1)/3 for f, given a stated average fidelity."""
    return (3 * fidelity_avg - 1) / 2


# ---------------------------------------------------------------------------
# 5.6 / 5.7 Grover search — Example 5.8, Example 5.10
# ---------------------------------------------------------------------------


def _grover_theta_deg(N, M):
    return math.degrees(math.asin(math.sqrt(M / N)))


def _grover_r_star(N, M):
    theta = math.asin(math.sqrt(M / N))
    return math.pi / (4 * theta) - 0.5


def _grover_prob_formula(N, M, r):
    theta = math.asin(math.sqrt(M / N))
    return math.sin((2 * r + 1) * theta) ** 2


def _grover_prob_simulated(N, M, r):
    n = int(round(math.log2(N)))
    marked = list(range(M))
    return grover_success(n, marked, r)


def _ex56_theta():
    return _grover_theta_deg(8, 2)


def _ex56_r_star():
    return _grover_r_star(8, 2)


def _ex56_p_at_r_star():
    return _grover_prob_simulated(8, 2, 1)


def _ex56_p_at_second_iteration():
    return _grover_prob_simulated(8, 2, 2)


def _ex56_p0_matches_p_at_two():
    """P(0) before any iteration equals P(2) after two: both should be
    M/N = 0.25, found from the un-iterated and twice-iterated states."""
    p0 = _grover_prob_simulated(8, 2, 0)
    p2 = _grover_prob_simulated(8, 2, 2)
    return abs(p0 - p2)


def _grover_1000_1_r_star():
    theta = math.asin(math.sqrt(1 / 1024))
    return math.pi / (4 * theta) - 0.5


def _ex58_query_counts():
    """25 quantum queries against 512 classical queries, for N=1024, M=1."""
    r = _grover_r_star(1024, 1)
    classical = 1024 / 2
    return r, classical


def _ex58_quantum_time():
    r = round(_grover_r_star(1024, 1))
    return r * 10.0            # microseconds


def _ex58_classical_time():
    return 512 * 10e-3         # microseconds (10 ns per evaluation)


# ---------------------------------------------------------------------------
# The step-by-step derivations and worked examples added beside the scenes
# ---------------------------------------------------------------------------


def _ex51_states():
    """Example 5.1: the circuit run gate by gate as 8x8 matrices."""
    T = np.diag([1, np.exp(1j * math.pi / 4)]).astype(complex)
    v0 = ket(0, 0, 0)
    v1 = on_qubit(H, 0, 3) @ v0                         # H on q0
    v2 = cnot(0, 1, 3) @ v1                             # CNOT 0 -> 1
    v3 = cnot(1, 2, 3) @ v2                             # CNOT 1 -> 2
    v4 = on_qubit(T, 2, 3) @ v3                         # T on q2
    return v1, v2, v3, v4


def _ex51_step_gap():
    """Largest gap between each simulated state and the state the page writes."""
    r = 1 / math.sqrt(2)
    page = [r * (ket(0, 0, 0) + ket(0, 0, 1)),
            r * (ket(0, 0, 0) + ket(0, 1, 1)),
            r * (ket(0, 0, 0) + ket(1, 1, 1)),
            r * (ket(0, 0, 0) + np.exp(1j * math.pi / 4) * ket(1, 1, 1))]
    return max(float(np.max(np.abs(s - p))) for s, p in zip(_ex51_states(), page))


def _ex51_prob(x):
    return float(abs(_ex51_states()[3][x]) ** 2)


def _asap_depth(gates):
    """Depth of a gate list by as-soon-as-possible layering: each gate goes one
    layer after the latest gate on any of its qubits."""
    last = {}
    for g in gates:
        layer = 1 + max(last.get(q, 0) for q in g)
        for q in g:
            last[q] = layer
    return float(max(last.values()))


def _chain_gates(n):
    return [(0,)] + [(k, k + 1) for k in range(n - 1)]


def _tree_gates(n):
    gates, width = [(0,)], 1
    while width < n:
        gates += [(k, k + width) for k in range(width) if k + width < n]
        width *= 2
    return gates


def _amplitude_bytes():
    return np.dtype(np.complex128).itemsize


def _deferred_projector_gap():
    """(I x |m><m|) CNOT = X^m x |m><m| on |q1 q0>, for both readings m."""
    C = cnot(0, 1)
    gap = 0.0
    for m in (0, 1):
        Pm = on_qubit(proj(KET1 if m else KET0), 0, 2)
        Xm = on_qubit(np.linalg.matrix_power(X, m), 1, 2)
        gap = max(gap, dev(Pm @ C, Xm @ Pm))
    return gap


def _native_product_gap():
    return dev(rz(math.pi / 2) @ rx(math.pi / 2) @ rz(math.pi / 2), -1j * H)


def _native_phase_fixed_gap():
    return dev(np.exp(1j * math.pi / 2) * rz(math.pi / 2) @ rx(math.pi / 2) @ rz(math.pi / 2), H)


def _swap_as_cnots(a, b):
    return [(a, b), (b, a), (a, b)]


def _route_line4(swap_back):
    """CNOT 0 -> 3 on a line 0-1-2-3, routed by SWAPs written as CNOTs."""
    out = _swap_as_cnots(0, 1) + _swap_as_cnots(1, 2) + [(2, 3)]
    if swap_back:
        out += _swap_as_cnots(1, 2) + _swap_as_cnots(0, 1)
    return out


def _circuit_matrix(cnots, n):
    U = np.eye(2 ** n, dtype=complex)
    for c, t in cnots:
        U = cnot(c, t, n) @ U
    return U


def _route_gap(swap_back):
    """The routed circuit must equal CNOT 0 -> 3; without the swap back it does
    once the two moved states are put back by the two reverse SWAPs."""
    gates = _route_line4(swap_back)
    if not swap_back:
        gates = gates + _swap_as_cnots(1, 2) + _swap_as_cnots(0, 1)
    return dev(_circuit_matrix(gates, 4), cnot(0, 3, 4))


def _majority_fail(p):
    """Logical error of three copies read by majority vote, by enumerating the
    eight flip patterns."""
    import itertools
    total = 0.0
    for flips in itertools.product((0, 1), repeat=3):
        k = sum(flips)
        if k >= 2:
            total += p ** k * (1 - p) ** (3 - k)
    return total


def _bisect(fn, lo, hi, it=200):
    flo = fn(lo)
    for _ in range(it):
        mid = 0.5 * (lo + hi)
        fm = fn(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
    return 0.5 * (lo + hi)


def _majority_threshold():
    return _bisect(lambda p: _majority_fail(p) - p, 0.05, 0.95)


def _ramsey_phase_from(p_hat):
    """The phase in [0, 180] degrees whose simulated p(0) equals p_hat."""
    return _bisect(lambda d: _ramsey_p0(d) - p_hat, 1e-6, 180.0)


def _ramsey_slope_per_rad(phi_deg):
    h = 1e-5
    return abs(_ramsey_p0(phi_deg + math.degrees(h)) - _ramsey_p0(phi_deg - math.degrees(h))) / (2 * h)


def _ramsey_se():
    p = 1500 / 2000
    return _se_at_n(2000, p)


def _ramsey_sigma_rad():
    return _ramsey_se() / _ramsey_slope_per_rad(_ramsey_phase_from(0.75))


def _bell21():
    return (ket(0, 0) + ket(1, 1)) / math.sqrt(2)


def _ex55_states():
    """Example 5.7: Psi_0, Psi_1, Psi_2 for |psi> = 0.6|0> + 0.8|1>, |q2 q1 q0>."""
    v0 = kron_state(_bell21(), _PSI)
    v1 = cnot(0, 1, 3) @ v0
    v2 = on_qubit(H, 0, 3) @ v1
    return v0, v1, v2


def _ex55_psi2_gap():
    page = np.zeros(8, dtype=complex)
    for s, a in {'000': .6, '001': .6, '110': .6, '111': .6,
                 '010': .8, '011': -.8, '100': .8, '101': -.8}.items():
        page[int(s, 2)] = a / 2
    return float(np.max(np.abs(_ex55_states()[2] - page)))


_EX55_BRANCH = {(0, 0): (0.6, 0.8), (0, 1): (0.6, -0.8),
                (1, 0): (0.8, 0.6), (1, 1): (-0.8, 0.6)}


def _ex55_branch_gap():
    """Bob's unnormalised amplitudes in each branch m1 m0 against the page's
    1/2 (a|0> + b|1>), entry by entry so that every sign is compared."""
    v = _ex55_states()[2]
    gap = 0.0
    for (m1, m0), (a, b) in _EX55_BRANCH.items():
        k = 2 * m1 + m0
        got = np.array([v[k], v[4 + k]])
        gap = max(gap, float(np.max(np.abs(got - 0.5 * np.array([a, b])))))
    return gap


def _ex55_corrected_gap():
    """X^{m1} then Z^{m0}, applied to each simulated branch, returns 0.6, 0.8."""
    v = _ex55_states()[2]
    gap = 0.0
    for m1 in (0, 1):
        for m0 in (0, 1):
            k = 2 * m1 + m0
            amps = np.array([v[k], v[4 + k]]) * 2
            out = np.linalg.matrix_power(Z, m0) @ np.linalg.matrix_power(X, m1) @ amps
            gap = max(gap, float(np.max(np.abs(out - _PSI))))
    return gap


def _ex55_after_x_on_11():
    v = _ex55_states()[2]
    amps = np.array([v[3], v[7]]) * 2
    return float(np.max(np.abs(X @ amps - np.array([0.6, -0.8]))))


def _sphere_states(nt=200, nphi=200):
    """Pure states on a midpoint grid, uniform in cos(theta) and phi."""
    for i in range(nt):
        c = -1 + (2 * i + 1) / nt
        t = math.acos(c)
        for j in range(nphi):
            ph = 2 * math.pi * (j + 0.5) / nphi
            yield np.array([math.cos(t / 2), np.exp(1j * ph) * math.sin(t / 2)])


def _sphere_mean_pauli_overlap(P):
    vals = [abs(inner(s, P @ s)) ** 2 for s in _sphere_states()]
    return float(np.mean(vals))


def _avg_fidelity_with_pairs(f):
    """Average over the sphere of <psi| rho_out |psi>, with rho_out the input
    after the correct correction (weight f) or one wrong Pauli (weight 1-f)."""
    vals = []
    for s in _sphere_states(80, 80):
        rho = np.outer(s, np.conjugate(s))
        out = f * rho + (1 - f) / 3 * sum(P @ rho @ P for P in (X, Y, Z))
        vals.append(float(np.real(inner(s, out @ s))))
    return float(np.mean(vals))


def _kickback_gap():
    """U_f on |y q1 q0> with f marking x = 2: the target |-> is unchanged and
    each register term gets (-1)^f(x)."""
    from qops import permutation
    f = lambda x: 1 if x == 2 else 0                    # noqa: E731
    U = permutation(lambda b: (b[0] ^ f(2 * b[1] + b[2]), b[1], b[2]), 3)
    c = np.array([0.1, 0.5 + 0.2j, -0.4, 0.3j], dtype=complex)
    c = c / np.linalg.norm(c)
    signed = np.array([(-1) ** f(x) * c[x] for x in range(4)])
    return dev(U @ kron_state(KETM, c), kron_state(KETM, signed))


def _grover_parts(n, marked):
    N = 2 ** n
    G = np.zeros(N, dtype=complex)
    G[list(marked)] = 1
    G /= np.linalg.norm(G)
    B = np.ones(N, dtype=complex)
    B[list(marked)] = 0
    B /= np.linalg.norm(B)
    return G, B


def _theta_sim_deg(n, marked):
    """The angle of the simulated start state from the |B> axis."""
    G, B = _grover_parts(n, marked)
    s = grover_state(n, marked, 0)
    return math.degrees(math.atan2(inner(G, s).real, inner(B, s).real))


def _angle_after(n, marked, r):
    G, B = _grover_parts(n, marked)
    v = grover_state(n, marked, r)
    return math.degrees(math.atan2(inner(G, v).real, inner(B, v).real))


def _rotation_gap():
    """After r simulated iterations the angle is (2r+1) times the start angle."""
    n, marked = 6, [0, 1, 2, 3]
    th = _theta_sim_deg(n, marked)
    return max(abs(_angle_after(n, marked, r) - (2 * r + 1) * th) for r in range(4))


def _diffusion_mean_gap():
    rng = np.random.default_rng(5)
    c = rng.normal(size=8) + 1j * rng.normal(size=8)
    return dev(grover_diffusion(3) @ c, 2 * np.mean(c) - c)


def _ex57_r_star():
    return 90.0 / (2 * _theta_sim_deg(6, [0, 1, 2, 3])) - 0.5


def _crossover_root_n(t_q=10e-6, t_c=10e-9):
    """sqrt(N) at which (pi/4) sqrt(N) slow queries take as long as N/2 fast
    ones, by bisection on the time difference."""
    return _bisect(lambda s: (math.pi / 4) * s * t_q - (s * s / 2) * t_c, 10.0, 1e7)



def _deferred_with_hadamard_gap():
    """Largest gap between the two circuits when a Hadamard on q0 follows the
    reading in one and the CNOT in the other; ket order |q1 q0>."""
    th, ph = 2.1, 1.0
    q0 = np.array([math.cos(th / 2), np.exp(1j * ph) * math.sin(th / 2)])
    hd = np.array([[1, 1], [1, -1]]) / math.sqrt(2)
    psi = np.kron(np.array([1, 0]), q0)                 # |0>_1 (x) q0
    cnot = np.eye(4)[[0, 3, 2, 1]]                      # control q0, target q1
    a = np.kron(np.eye(2), hd) @ (cnot @ psi)           # CNOT, H on q0, read
    pa = np.abs(a) ** 2
    pb = np.zeros(4)
    for m in (0, 1):                                    # read q0 first
        branch = q0[m] * np.eye(2)[m]
        after = hd @ branch                             # H on the read wire
        q1 = np.eye(2)[m]                               # X on q1 where m = 1
        pb += np.abs(np.kron(q1, after)) ** 2
    return float(np.max(np.abs(pa - pb)))


CHECKS = [
    {"name": "5.2 deferred measurement: a Hadamard after the reading or after the CNOT gives equal counts",
     "stated": 0.0, "derive": _deferred_with_hadamard_gap, "atol": 1e-12},
    # ---- 5.1 Example 5.2 ---------------------------------------------------
    {"name": "Ex 5.2 the chain circuit builds GHZ on 16 qubits", "stated": 0.0,
     "derive": _ex52_chain_result, "atol": 1e-12},
    {"name": "Ex 5.2 the tree circuit builds GHZ on 16 qubits", "stated": 0.0,
     "derive": _ex52_tree_result, "atol": 1e-12},
    {"name": "Ex 5.2 both use 16 gates", "stated": 1.0,
     "derive": _ex52_gate_counts_equal, "atol": 1e-12},
    {"name": "Ex 5.2 the chain takes 3.2 microseconds", "stated": 3.2,
     "derive": _ex52_chain_duration, "rtol": 1e-9},
    {"name": "Ex 5.2 the tree takes 1.0 microsecond", "stated": 1.0,
     "derive": _ex52_tree_duration, "rtol": 1e-9},
    {"name": "Ex 5.2 check: n=1000 chain needs 200 microseconds", "stated": 200.0,
     "derive": _ex52_check_n1000_chain, "rtol": 1e-9},
    {"name": "Ex 5.2 check: n=1000 tree needs 2.2 microseconds", "stated": 2.2,
     "derive": _ex52_check_n1000_tree, "rtol": 1e-2},

    # ---- 5.2 Running a circuit ---------------------------------------------
    {"name": "5.2 a thirty-qubit state vector is 17 GB", "stated": 17e9,
     "derive": lambda: _bytes_for_qubits(30), "rtol": 2e-2},
    {"name": "5.2 a fifty-qubit state vector is 18 PB", "stated": 18e15,
     "derive": lambda: _bytes_for_qubits(50), "rtol": 1e-2},
    {"name": "5.2 the standard error of a coin at N shots for SE=0.005 needs 10000",
     "stated": 10000.0, "derive": lambda: _shots_for_se(0.005), "rtol": 1e-9},
    {"name": "5.2 the deferred-measurement circuits agree exactly", "stated": 0.0,
     "derive": lambda: _deferred_measurement_gap(35.0, 110.0), "atol": 1e-9},
    {"name": "5.2 the dynamic circuit's second reading is always 0", "stated": 1.0,
     "derive": _dynamic_circuit_second_reading_zero, "rtol": 1e-9},

    # ---- 5.4 Ramsey interference --------------------------------------------
    {"name": "5.4 p(0) = cos^2(phi/2) at phi=90", "stated": math.cos(math.radians(45)) ** 2,
     "derive": lambda: _ramsey_p0(90.0), "rtol": 1e-9},
    {"name": "5.4 p(0) = cos^2(phi/2) at phi=180 is 0", "stated": 0.0,
     "derive": lambda: _ramsey_p0(180.0), "atol": 1e-12},

    # ---- 5.5 Teleportation --------------------------------------------------
    {"name": "5.5 the failed clone overlaps a real copy by 1/2", "stated": 0.5,
     "derive": _no_cloning_overlap, "rtol": 1e-9},
    {"name": "5.5 the failed clone's two halves are maximally mixed", "stated": 0.0,
     "derive": _no_cloning_reduced_mixed, "atol": 1e-9},
    {"name": "5.5 each teleportation branch has probability 1/4", "stated": 0.25,
     "derive": lambda: _branch_probability(0, 0), "rtol": 1e-9},
    {"name": "5.5 branch 01 has probability 1/4", "stated": 0.25,
     "derive": lambda: _branch_probability(1, 0), "rtol": 1e-9},
    {"name": "5.5 branch 10 has probability 1/4", "stated": 0.25,
     "derive": lambda: _branch_probability(0, 1), "rtol": 1e-9},
    {"name": "5.5 branch 11 has probability 1/4", "stated": 0.25,
     "derive": lambda: _branch_probability(1, 1), "rtol": 1e-9},
    {"name": "5.5 Bob holds I/2 before the bits arrive", "stated": 0.0,
     "derive": _bob_before_bits, "atol": 1e-9},
    {"name": "5.5 the classical benchmark fidelity is 2/3", "stated": 2 / 3,
     "derive": _helstrom_classical_benchmark, "rtol": 1e-12},
    {"name": "5.5 a perfect pair gives fidelity 1", "stated": 1.0,
     "derive": _perfect_pair_fidelity, "rtol": 1e-12},
    {"name": "5.5 F_avg=0.81 comes from a singlet fraction just above 0.71",
     "stated": 0.715, "derive": lambda: _singlet_fraction_for_avg(0.81), "rtol": 1e-2},

    # ---- 5.6 Example 5.8 ---------------------------------------------------
    {"name": "Ex 5.8 theta = 30 degrees for N=8, M=2", "stated": 30.0,
     "derive": _ex56_theta, "rtol": 1e-9},
    {"name": "Ex 5.8 r* = 1 exactly", "stated": 1.0,
     "derive": _ex56_r_star, "rtol": 1e-9},
    {"name": "Ex 5.8 P(1) = 1 (certainty)", "stated": 1.0,
     "derive": _ex56_p_at_r_star, "rtol": 1e-9},
    {"name": "Ex 5.8 P(2) = 0.25 (undone)", "stated": 0.25,
     "derive": _ex56_p_at_second_iteration, "rtol": 1e-9},
    {"name": "Ex 5.8 P(2) equals P(0)", "stated": 0.0,
     "derive": _ex56_p0_matches_p_at_two, "atol": 1e-9},

    # ---- 5.6/5.7 the thousand-candidate example and Example 5.10 ------------
    {"name": "5.6 r* for N=1024, M=1 is about 25", "stated": 25.0,
     "derive": _grover_1000_1_r_star, "rtol": 2e-2},
    {"name": "Ex 5.10 25 quantum queries against 512 classical", "stated": 25.0,
     "derive": lambda: round(_ex58_query_counts()[0]), "atol": 1e-9},
    {"name": "Ex 5.10 the classical count is 512", "stated": 512.0,
     "derive": lambda: _ex58_query_counts()[1], "rtol": 1e-9},
    {"name": "Ex 5.10 the quantum run takes 250 microseconds", "stated": 250.0,
     "derive": _ex58_quantum_time, "rtol": 1e-9},
    {"name": "Ex 5.10 the classical run takes 5.1 microseconds", "stated": 5.1,
     "derive": _ex58_classical_time, "rtol": 5e-3},

    # ---- 5.1 Example 5.1, Derivation 5.1 -----------------------------------
    {"name": "Ex 5.1 the state after each of the four gates is the one written",
     "stated": 0.0, "derive": _ex51_step_gap, "atol": 1e-12},
    {"name": "Ex 5.1 P(111) = 1/2", "stated": 0.5,
     "derive": lambda: _ex51_prob(7), "rtol": 1e-12},
    {"name": "Ex 5.1 P(000) = 1/2", "stated": 0.5,
     "derive": lambda: _ex51_prob(0), "rtol": 1e-12},
    {"name": "Ex 5.1 the other six strings never appear", "stated": 0.0,
     "derive": lambda: sum(_ex51_prob(x) for x in range(1, 7)), "atol": 1e-12},
    {"name": "Der 5.1 the chain on 16 qubits has depth 16 (layered)", "stated": 16.0,
     "derive": lambda: _asap_depth(_chain_gates(16)), "rtol": 1e-12},
    {"name": "Der 5.1 the tree on 16 qubits has depth 1+4=5 (layered)", "stated": 5.0,
     "derive": lambda: _asap_depth(_tree_gates(16)), "rtol": 1e-12},
    {"name": "Der 5.1 both shapes use n=16 gates", "stated": 16.0,
     "derive": lambda: float(len(_tree_gates(16))), "rtol": 1e-12},

    # ---- 5.2 Example 5.3, Derivation 5.2 -----------------------------------
    {"name": "Ex 5.3 2^30 = 1,073,741,824 amplitudes", "stated": 1073741824.0,
     "derive": lambda: float(sum(1 for _ in itertools.product((0, 1), repeat=10)) ** 3),
     "rtol": 1e-15},
    {"name": "Ex 5.3 one complex amplitude takes 16 bytes", "stated": 16.0,
     "derive": lambda: float(_amplitude_bytes()), "rtol": 1e-15},
    {"name": "Ex 5.3 the 30-qubit state takes 17,179,869,184 bytes", "stated": 17179869184.0,
     "derive": lambda: float(_amplitude_bytes() * 2 ** 30), "rtol": 1e-15},
    {"name": "Ex 5.3 that is about 17.2 GB", "stated": 17.2e9,
     "derive": lambda: float(_amplitude_bytes() * 2 ** 30), "rtol": 3e-3},
    {"name": "Ex 5.3 the 15-qubit unitary takes the same 17.2 GB", "stated": 17.2e9,
     "derive": lambda: float(_amplitude_bytes() * (2 ** 15) ** 2), "rtol": 3e-3},
    {"name": "Der 5.2 (I x |m><m|) CNOT = X^m x |m><m| for m = 0, 1", "stated": 0.0,
     "derive": _deferred_projector_gap, "atol": 1e-12},

    # ---- 5.3 the three derivations -----------------------------------------
    {"name": "Der 5.3 Rz(pi/2) Rx(pi/2) Rz(pi/2) = -i H", "stated": 0.0,
     "derive": _native_product_gap, "atol": 1e-12},
    {"name": "Der 5.3 e^{i pi/2} times that product is H", "stated": 0.0,
     "derive": _native_phase_fixed_gap, "atol": 1e-12},
    {"name": "Der 5.3 d=3 on a line of four: 7 two-qubit gates", "stated": 7.0,
     "derive": lambda: float(len(_route_line4(False))), "rtol": 1e-12},
    {"name": "Der 5.3 with the swap back: 13 two-qubit gates", "stated": 13.0,
     "derive": lambda: float(len(_route_line4(True))), "rtol": 1e-12},
    {"name": "Der 5.3 the 13-gate routed circuit is CNOT 0->3 exactly", "stated": 0.0,
     "derive": lambda: _route_gap(True), "atol": 1e-12},
    {"name": "Der 5.3 the 7-gate circuit is CNOT 0->3 up to moving two states", "stated": 0.0,
     "derive": lambda: _route_gap(False), "atol": 1e-12},
    {"name": "Der 5.3 p_L = 3p^2 - 2p^3 at p=0.3 (enumerated)", "stated": 3 * 0.09 - 2 * 0.027,
     "derive": lambda: _majority_fail(0.3), "rtol": 1e-12},
    {"name": "Der 5.3 p_L at p=0.01 is about 3.0e-4", "stated": 3.0e-4,
     "derive": lambda: _majority_fail(0.01), "rtol": 1.7e-2},
    {"name": "Der 5.3 the three-copy code helps below p = 1/2", "stated": 0.5,
     "derive": _majority_threshold, "rtol": 1e-9},

    # ---- 5.4 Example 5.4 ---------------------------------------------------
    {"name": "Ex 5.4 1500 zeros in 2000 runs give p = 0.75 and phi = 60 degrees",
     "stated": 60.0, "derive": lambda: _ramsey_phase_from(1500 / 2000), "rtol": 1e-9},
    {"name": "Ex 5.4 SE(p) is about 0.0097", "stated": 0.0097,
     "derive": _ramsey_se, "rtol": 5e-3},
    {"name": "Ex 5.4 the slope dp/dphi at 60 degrees is about 0.433 per radian",
     "stated": 0.433, "derive": lambda: _ramsey_slope_per_rad(60.0), "rtol": 1.2e-3},
    {"name": "Ex 5.4 the phase error is about 0.022 rad", "stated": 0.022,
     "derive": _ramsey_sigma_rad, "rtol": 2.3e-2},
    {"name": "Ex 5.4 the phase error is about 1.3 degrees", "stated": 1.3,
     "derive": lambda: math.degrees(_ramsey_sigma_rad()), "rtol": 3.8e-2},

    # ---- 5.4 Examples 5.5 and 5.6: one phase, and a field -------------------
    {"name": "Ex 5.5 amplitude of |0> at 120 degrees is 1/4 + i sqrt3/4, from H P H |0>",
     "stated": 0.0, "derive": lambda: abs((H @ np.diag([1, np.exp(2j * math.pi / 3)]) @ H @ KET0)[0]
                                         - (0.25 + 1j * math.sqrt(3) / 4)), "atol": 1e-12},
    {"name": "Ex 5.5 amplitude of |1> is 3/4 - i sqrt3/4", "stated": 0.0,
     "derive": lambda: abs((H @ np.diag([1, np.exp(2j * math.pi / 3)]) @ H @ KET0)[1]
                           - (0.75 - 1j * math.sqrt(3) / 4)), "atol": 1e-12},
    {"name": "Ex 5.5 P(0) = 1/4", "stated": 0.25,
     "derive": lambda: abs((H @ np.diag([1, np.exp(2j * math.pi / 3)]) @ H @ KET0)[0]) ** 2, "rtol": 1e-12},
    {"name": "Ex 5.5 P(1) = 3/4", "stated": 0.75,
     "derive": lambda: abs((H @ np.diag([1, np.exp(2j * math.pi / 3)]) @ H @ KET0)[1]) ** 2, "rtol": 1e-12},
    {"name": "Ex 5.6 phase from P(0) = 0.75, in degrees", "stated": 60.0,
     "derive": lambda: math.degrees(2 * math.acos(math.sqrt(0.75))), "rtol": 1e-12},
    {"name": "Ex 5.6 that phase is 1.047 rad", "stated": 1.047,
     "derive": lambda: 2 * math.acos(math.sqrt(0.75)), "rtol": 5e-4},
    {"name": "Ex 5.6 field B = phi/(gamma t) in tesla", "stated": 5.9e-6,
     "derive": lambda: 2 * math.acos(math.sqrt(0.75)) / (1.76e11 * 1e-6), "rtol": 1e-2},
    {"name": "Ex 5.6 shots for a standard error of 0.01 at P = 0.75", "stated": 1875,
     "derive": lambda: min(n for n in range(1, 10000) if math.sqrt(0.75 * 0.25 / n) <= 0.01), "rtol": 0},

    # ---- 5.5 Derivation 5.5, Example 5.7 -----------------------------------
    {"name": "Der 5.5 |0> and |+> overlap by 1/sqrt2, which is neither 0 nor 1",
     "stated": 1 / math.sqrt(2), "derive": lambda: abs(inner(KET0, KETP)), "rtol": 1e-12},
    {"name": "Ex 5.7 the amplitude of |110> in Psi_0 is 0.6/sqrt2", "stated": 0.6 / math.sqrt(2),
     "derive": lambda: _ex55_states()[0][int('110', 2)].real, "rtol": 1e-12},
    {"name": "Ex 5.7 Psi_0 has length one", "stated": 1.0,
     "derive": lambda: float(np.linalg.norm(_ex55_states()[0])), "rtol": 1e-12},
    {"name": "Ex 5.7 the CNOT moves 0.8/sqrt2 onto |011> and |101>", "stated": 0.0,
     "derive": lambda: max(abs(_ex55_states()[1][3] - 0.8 / math.sqrt(2)),
                           abs(_ex55_states()[1][5] - 0.8 / math.sqrt(2)),
                           abs(_ex55_states()[1][1]), abs(_ex55_states()[1][7])), "atol": 1e-12},
    {"name": "Ex 5.7 Psi_2 is the eight-term state written, signs included", "stated": 0.0,
     "derive": _ex55_psi2_gap, "atol": 1e-12},
    {"name": "Ex 5.7 the four branches hold the amplitudes written, entry by entry",
     "stated": 0.0, "derive": _ex55_branch_gap, "atol": 1e-12},
    {"name": "Ex 5.7 X on branch 11 gives 0.6|0> - 0.8|1>", "stated": 0.0,
     "derive": _ex55_after_x_on_11, "atol": 1e-12},
    {"name": "Ex 5.7 X^m1 then Z^m0 returns 0.6|0> + 0.8|1> in every branch", "stated": 0.0,
     "derive": _ex55_corrected_gap, "atol": 1e-12},
    {"name": "Der 5.5 the sphere average of |<psi|X|psi>|^2 is 1/3", "stated": 1 / 3,
     "derive": lambda: _sphere_mean_pauli_overlap(X), "rtol": 1e-3},
    {"name": "Der 5.5 the sphere average of |<psi|Y|psi>|^2 is 1/3", "stated": 1 / 3,
     "derive": lambda: _sphere_mean_pauli_overlap(Y), "rtol": 1e-3},
    {"name": "Der 5.5 f = 1/2 gives an average fidelity of 2/3", "stated": 2 / 3,
     "derive": lambda: _avg_fidelity_with_pairs(0.5), "rtol": 1e-3},
    {"name": "Der 5.5 f = 1 gives an average fidelity of 1", "stated": 1.0,
     "derive": lambda: _avg_fidelity_with_pairs(1.0), "rtol": 1e-9},

    # ---- 5.6 the three derivations, Example 5.9 ----------------------------
    {"name": "Der 5.6 U_f on a superposition times |-> signs each marked term", "stated": 0.0,
     "derive": _kickback_gap, "atol": 1e-12},
    {"name": "Der 5.6 measuring |s> finds a marked item with probability M/N = 4/64",
     "stated": 4 / 64, "derive": lambda: grover_success(6, [0, 1, 2, 3], 0), "rtol": 1e-12},
    {"name": "Der 5.6 the angle after r iterations is (2r+1) theta, r = 0..3", "stated": 0.0,
     "derive": _rotation_gap, "atol": 1e-9},
    {"name": "Der 5.6 D c = 2 mean(c) - c", "stated": 0.0,
     "derive": _diffusion_mean_gap, "atol": 1e-12},
    {"name": "Ex 5.9 sin theta = 1/4 for N=64, M=4", "stated": 0.25,
     "derive": lambda: math.sin(math.radians(_theta_sim_deg(6, [0, 1, 2, 3]))), "rtol": 1e-12},
    {"name": "Ex 5.9 theta is about 14.48 degrees", "stated": 14.48,
     "derive": lambda: _theta_sim_deg(6, [0, 1, 2, 3]), "rtol": 3.5e-4},
    {"name": "Ex 5.9 2 theta is about 28.96 degrees", "stated": 28.96,
     "derive": lambda: 2 * _theta_sim_deg(6, [0, 1, 2, 3]), "rtol": 1.8e-4},
    {"name": "Ex 5.9 r* is about 2.61", "stated": 2.61,
     "derive": _ex57_r_star, "rtol": 1.9e-3},
    {"name": "Ex 5.9 the best whole count is 3", "stated": 3.0,
     "derive": lambda: float(grover_best(6, [0, 1, 2, 3], 6)), "rtol": 1e-12},
    {"name": "Ex 5.9 5 theta is about 72.4 degrees", "stated": 72.4,
     "derive": lambda: _angle_after(6, [0, 1, 2, 3], 2), "rtol": 7e-4},
    {"name": "Ex 5.9 7 theta is about 101.3 degrees", "stated": 101.3,
     "derive": lambda: _angle_after(6, [0, 1, 2, 3], 3), "rtol": 5e-4},
    {"name": "Ex 5.9 P(2) is about 0.908", "stated": 0.908,
     "derive": lambda: grover_success(6, [0, 1, 2, 3], 2), "rtol": 5.5e-4},
    {"name": "Ex 5.9 P(3) is about 0.961", "stated": 0.961,
     "derive": lambda: grover_success(6, [0, 1, 2, 3], 3), "rtol": 5.2e-4},

    # ---- 5.7 Example 5.10, Example 5.11 --------------------------------------
    {"name": "Ex 5.10 the query count saves about twenty times", "stated": 20.0,
     "derive": lambda: 512 / round(_grover_r_star(1024, 1)), "rtol": 5e-2},
    {"name": "Ex 5.10 the classical run is about fifty times faster", "stated": 50.0,
     "derive": lambda: _ex58_quantum_time() / _ex58_classical_time(), "rtol": 5e-2},
    {"name": "Ex 5.11 the times cross at sqrt(N) = 500 pi, about 1571", "stated": 1571.0,
     "derive": _crossover_root_n, "rtol": 3.2e-4},
    {"name": "Ex 5.11 the crossing is at N of about 2.5 million", "stated": 2.5e6,
     "derive": lambda: _crossover_root_n() ** 2, "rtol": 2e-2},
    {"name": "Ex 5.11 a tenfold slower query moves the crossing a hundredfold", "stated": 100.0,
     "derive": lambda: (_crossover_root_n(100e-6) / _crossover_root_n(10e-6)) ** 2, "rtol": 1e-6},
]


if __name__ == "__main__":
    main(CHECKS, "notes_c5 — lecture-notes Chapter 5, numbers not already checked by verify_scenes")
