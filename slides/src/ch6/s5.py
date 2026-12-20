"""Part 5 of the Ch. 6 deck: the end of section 6.7 (the Shor speedup), section 6.8, the summary, and the credit (notes pp. 159-161)."""
from common6 import *

P5 = [
slide(S67, 'The claim against the five components',
 li(r'Chapter 5: a resource claim names five things. Written out for factoring, two of the five carry almost all the weight.', f=False)
 + fig('claim', 1100, 440, 1000, 400, 'Shor’s claim against the five components', st='margin:26px 0 0')
 + p(r'The two in the error tone are the ones usually left unstated. They decide whether any of this happens on a real machine.', fs=30, cls='ann', st='margin-top:12px'),
 r'Notes p. 161–162, section 6.7, the subheading “The Shor speedup” (first paragraph) and the figure “The claim against the five”. [inv 6.61, 6.62]', 160),

slide(S67, 'The two components that carry the weight',
 grid('1fr 1fr',
  card('Hardware model', [r'The logical circuit is about $L^{3}$ gates.', r'Every logical qubit is a code block of many physical qubits, and every logical gate needs rounds of error correction.', r'Published estimates for a two-thousand-bit modulus run to <b>millions of physical qubits</b> and <b>hours</b> of running time.']),
  card('Baseline', [r'The general number field sieve takes about $e^{c\,L^{1/3}(\log L)^{2/3}}$ operations: <b>subexponential</b>, not exponential.', r'So the gap is superpolynomial, not exponential, and it is a gap against the best <b>known</b> classical algorithm.']), gap=40, al='stretch'),
 r'Notes p. 161–162, section 6.7, the subheading “The Shor speedup” (the two points “Hardware model” and “Baseline”). [inv 6.62]', 160),

slide(S67, 'What the result does say, stated fairly',
 li(r'On an ideal fault-tolerant quantum computer, factoring takes a number of operations <b>polynomial</b> in the bit length. Every known classical method takes subexponentially many.', f=False)
 + li(r'That is a genuine and important separation, and the strongest known statement of its kind.')
 + box('A statement about two algorithms', [r'Not about the difficulty of the problem: no theorem says factoring is hard.',
       r'A fast classical factoring algorithm would remove the separation without making any of the quantum mechanics wrong.'], kind='green', st='margin-top:30px', fs=34),
 r'Notes p. 162, the box “What the result does say, stated fairly”. [inv 6.63]', 160),

slide(S67, 'Hidden structure: where the speedups live',
 li(r'Nothing in the order-finding circuit used that the operation was multiplication. It used only that some function <b>repeats</b>, with distinct values within one period.', f=False)
 + li(r'Given a circuit for such a function, the same construction returns the period.')
 + grid('1fr 1fr',
     card('Instances of one statement', [r'Order finding is the case $f(x)=a^{x}\bmod N$. The discrete logarithm is another.', r'All of them are hidden structure in a commutative group: where nearly all known superpolynomial quantum speedups live.']),
     card('The exception', [r'Grover. Unstructured search has no such structure to find.', r'That is exactly why its saving is only a square root.']), gap=40, al='stretch', st='margin-top:28px'),
 r'Notes p. 161–162, section 6.7, the subheading “The Shor speedup” (last paragraph, “One last placing”). [inv 6.61]', 160),

summary(S69, 'Summary (1/3)', 'Kickback, interference, Deutsch–Jozsa, the transform',
 li(r'Phase kickback is the one mechanism: $U_{f}|x\rangle|{-}\rangle=(-1)^{f(x)}|x\rangle|{-}\rangle$. With any unitary, a controlled $U$ acting on one of its eigenstates puts $e^{2\pi i\varphi}$ on the control.', f=False, fs=31)
 + li(r'A superposition costs one layer of Hadamards and buys nothing on its own. Every gain comes from making the unwanted amplitudes cancel before the measurement.', fs=31)
 + li(r'Deutsch–Jozsa: the amplitude of $0^{n}$ is $2^{-n}\sum_{x}(-1)^{f(x)}$: $\pm1$ for a constant function, exactly $0$ for a balanced one. One query, against $2^{n-1}+1$ exact classical queries, and against about $21$ randomised ones (error below $10^{-6}$) whatever $n$ is.', fs=31)
 + li(r'The transform $F_{Q}|x\rangle=Q^{-1/2}\sum_{k}e^{2\pi ixk/Q}|k\rangle$ costs $\tfrac12n(n+1)$ gates and returns one index, never a spectrum.', fs=31),
 r'Notes p. 162–163, section 6.8, summary points 1–4. [inv 6.64]', 160),

summary(S69, 'Summary (2/3)', 'Phase estimation, order finding, factoring',
 li(r'Phase estimation costs $2^{t}-1$ applications of $U$ against $\tfrac12t(t+1)$ gates in the inverse transform. A $t$-bit fraction is read with certainty; otherwise the two nearest readings carry at least $8/\pi^{2}$, and $t=n+\lceil\log_{2}(2+\tfrac{1}{2\varepsilon})\rceil$ buys $n$ bits at confidence $1-\varepsilon$.', f=False, fs=31)
 + li(r'Order finding: $U_{a}|y\rangle=|ay\bmod N\rangle$ has eigenphases $s/r$, and the state one is the equal superposition of their eigenstates. Continued fractions recover $r$ from a reading, one modular exponentiation confirms it, and $\gcd(a^{r/2}\pm1,N)$ gives the factors.', fs=31)
 + li(r'Modular exponentiation is order $L^{3}$ and the transform is order $L^{2}$, so the arithmetic is the algorithm’s cost. Everything around order finding (the base, the continued fractions, the checks, the repeats) is classical.', fs=31),
 r'Notes p. 162, section 6.8, summary points 5–7. [inv 6.64]', 161),

summary(S69, 'Summary (3/3)', 'The errors to avoid, and the three sentences of chapter 0',
 box('Four errors that cost a whole question', [r'Calling a query count a runtime. Quoting the Deutsch–Jozsa separation without the words “exact” and “promised”.',
     r'Saying that the Fourier transform returns the spectrum. Treating the classical work around order finding as the expensive part of factoring.'], kind='red', f=False, fs=30)
 + box('Where this leaves the three sentences of chapter 0', [r'<b>The state is large and the readout is small:</b> every algorithm here reads $n$ bits and had to make everything else cancel first.',
     r'<b>A relative phase is everything:</b> kickback writes the answer as one, and the transform reads it back.',
     r'<b>A resource claim names five things:</b> written out in full, Deutsch–Jozsa is a promise problem, Grover is quadratic, and Shor is a gap against one classical algorithm, not against a proof.'], kind='green', st='margin-top:26px', fs=30),
 r'Notes p. 163, the boxes “Four errors that cost a whole question” and “Where this leaves the three sentences of chapter 0”. [inv 6.65, 6.66]', 161),

f'''<section class="slide" data-p="">
 <div class="hd"><div class="crumb"><p>{CRUMB}</p><p class="eb">Credit</p></div><h2>About this course</h2>{RULE}</div>
 <div class="stage">
  <p class="lead" style="font-size:36px">This course is an adaptation. Its syllabus and the sequence of topics it teaches derive from <b>Quantum Computing Lectures</b> by Aleksandr Krasnok, <a href="https://github.com/AlexKrasnok/quantum-computing-lectures" class="url">github.com/AlexKrasnok/quantum-computing-lectures</a>, used under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Every scene, figure, laboratory and question here is written for this artifact.</p>
  <p class="lead" style="font-size:30px;margin-top:40px;color:#4E5370">Textbook anchors for this chapter: <b>NC 1.4.2</b>, <b>NC 1.4.3</b>, <b>NC 1.4.4</b>, <b>NC 3.2.1</b>, <b>NC 5.1</b>, <b>NC 5.2</b>, <b>NC 5.2.1</b>, <b>NC 5.3.1</b>, <b>NC 5.3.2</b>, <b>NC 5.4.1</b> and <b>NC 6.3</b> in Nielsen and Chuang, <i>Quantum Computation and Quantum Information</i>, tenth anniversary edition.</p>
 </div>
 <aside>The credit line the licence requires, unchanged, and the NC anchors of Chapter 6.</aside>
</section>
''',
]
