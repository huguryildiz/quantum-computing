"""Part 3 of the Ch. 6 deck: sections 6.4, the quantum Fourier transform, and 6.5, phase estimation (notes pp. 143-152)."""
from common6 import *

P3 = [
opener('6.4', S64, ['The transform', 'Two qubits by hand', 'The circuit and its size', 'Not a spectrum'],
 'A change of basis whose phases turn at a rate set by the input, built from a short circuit.', 143),

slide(S64, 'The quantum Fourier transform',
 result(r'F_{Q}\,|x\rangle=\frac{1}{\sqrt{Q}}\sum_{k=0}^{Q-1}e^{2\pi i\,xk/Q}\,|k\rangle', fs=52, f=False)
 + p('the transform', fs=28, cls='ann', st='margin-top:10px')
 + li(r'On $n$ qubits there are $Q=2^{n}$ basis states, and the transform is defined on each of them.', st='margin-top:24px')
 + li(r'For each basis input, every output amplitude has the same modulus $1/\sqrt{Q}$.')
 + li(r'What carries the input is the <b>rate</b> at which the phase turns as the output index $k$ advances.'),
 r'Notes p. 143, section 6.4 (first paragraph) and the formula box “the transform”. [inv 6.24, 6.25]', 143),

slide(S64, 'A change of basis, and nothing more',
 li(r'The transform is <b>unitary</b>, so it is a change of basis. No information is created and none is destroyed.', f=False)
 + li(r'The inverse takes the opposite sign in the exponent. On a general input the transform acts by linearity.')
 + li(r'The one input worth memorising is $|0\rangle$: every phase is one, so $F_{Q}|0\rangle$ is the uniform superposition.')
 + grid('1fr 1fr',
     card('The first layer', [r'On the all-zero state, the layer of Hadamards that starts every algorithm in this chapter <b>is</b> the transform: it makes the same uniform superposition.']),
     card('One qubit', [r'On one qubit the Hadamard is exactly $F_{2}$.']), gap=40, al='stretch', st='margin-top:30px'),
 r'Notes p. 143, the text after the formula box “the transform”. [inv 6.25]', 143),

slide(S64, 'The eight amplitudes of the transform of three',
 grid('600px 1fr',
  fig('fourier', 580, 580, 580, 580, 'The eight amplitudes of F8 applied to 3, in the complex plane'),
  col(result(r'F_{8}|3\rangle=\tfrac{1}{\sqrt8}\sum_{k}e^{2\pi i\,3k/8}|k\rangle', fs=42, st='padding:22px 30px'),
      li(r'All eight amplitudes have the same length, $1/\sqrt8$. The figure draws them on the unit circle, scaled by $\sqrt8$.', fs=31, st='margin-top:26px'),
      li(r'Each step in $k$ turns the phase by $3\times45^{\circ}=135^{\circ}$.', fs=31),
      li(r'Measuring at this point returns a <b>uniformly random</b> index, whatever basis state went in.', fs=31)), gap=50, al='center'),
 r'Notes p. 144, the figure “The eight amplitudes of the transform of the state three”. Drawn in an isotropic frame, so the eight equal lengths are drawn equal. [inv 6.26]', 144),

slide(S64, 'Example 6.4: the transform on two qubits (1/2)',
 grid('520px 1fr',
  given(r'$Q=4$ and the input $|1\rangle$.', r'the four amplitudes of $F_{4}|1\rangle$, for $k=0,1,2,3$.'),
  col(step(1, r'Find the turn per step. The input $x=1$ sets how far the phase turns from one output index to the next',
           r'\frac{2\pi x}{Q}=\frac{2\pi}{4}=\frac{\pi}{2},\qquad e^{i\pi/2}=i', f=False, st='', fs=44),
      step(2, r'Write the amplitudes. $i^{2}=-1$ and $i^{3}=-i$. Every amplitude has modulus $\tfrac12$, so the state is normalised: $4\times\tfrac14=1$',
           r'a_{k}=\tfrac12\,i^{k}:\qquad F_{4}|1\rangle=\tfrac12\big(|0\rangle+i|1\rangle-|2\rangle-i|3\rangle\big)', fs=42, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 144, Example 6.4 (given, find, steps 1 and 2). Same data as site scene m6-qft-ex. [inv 6.27]', 144),

slide(S64, 'Example 6.4: the transform on two qubits (2/2)',
 step(3, r'Check against the input $3$. The inner product conjugates the first vector, and $\overline{i^{k}}=(-i)^{k}$. A unitary maps orthogonal inputs to orthogonal outputs',
      r'\begin{aligned}F_{4}|3\rangle&=\tfrac12\big(1,-i,-1,i\big)\\\langle F_{4}1|F_{4}3\rangle&=\tfrac14\sum_{k}(-i)^{k}(-i)^{k}=\tfrac14(1-1+1-1)=0\end{aligned}', f=False, st='', fs=44)
 + grid('1fr 1fr',
     chk(r'Check: $F_{4}|0\rangle=\tfrac12(1,1,1,1)$ and $F_{4}|2\rangle=\tfrac12(1,-1,1,-1)$ turn by $0$ and by a half turn per step. Each input sets its own rate of turning'),
     err(r'Leaving out the conjugate in the check. Then the sum is $\sum_{k}i^{k}(-i)^{k}=4$, which would say the two outputs are the same state.'), gap=50, al='center', st='margin-top:36px'),
 r'Notes p. 144–145, Example 6.4 (step 3, check, common error). [inv 6.27]', 145),

slide(S64, 'The circuit, and its size',
 grid('1fr 760px',
  col(li(r'As one $Q\times Q$ matrix the transform would take $Q^{2}$ multiplications to apply.', f=False, fs=31),
      li(r'It factors into a short circuit instead, because the phase separates into one factor per bit of the input.', fs=31),
      li(r'Each qubit gets one Hadamard, then one controlled rotation from every <b>lower-numbered</b> qubit. The rotation gets smaller as the control gets further away.', fs=31)),
  col(result(r'\begin{aligned}R_{k}&=\begin{bmatrix}1&0\\0&e^{2\pi i/2^{k}}\end{bmatrix}\\[6pt]&n\text{ Hadamards}+\tfrac12n(n-1)\text{ rotations}\\&=\tfrac12n(n+1)\text{ gates}\end{aligned}', fs=38, st='padding:24px 24px'),
      p('the circuit, and its size', fs=28, cls='ann', st='margin-top:10px')), gap=44, al='center'),
 r'Notes p. 145, section 6.4 (the paragraph on the circuit) and the formula box “the circuit, and its size”. [inv 6.28]', 145),

slide(S64, 'Ten qubits, and the approximate transform',
 grid('1fr 1fr',
  card('Ten qubits', [r'$\tfrac12\cdot10\cdot11=55$ gates, and $5$ output swaps.', r'The smallest rotation is $2\pi/1024$, about a third of a degree.']),
  card('The approximate transform', [r'Rotations below a threshold are usually dropped.', r'That turns a hardware problem into a bounded algorithmic error, and takes the gate count from $O(n^{2})$ to $O(n\log n)$ (stated here without proof).']), gap=40, al='stretch')
 + box('In practice', r'The approximate transform is the standard choice in every resource estimate for factoring.', kind='green', st='margin-top:34px', fs=34),
 r'Notes p. 145, the text after the formula box “the circuit, and its size”. [inv 6.28]', 145),

slide(S64, 'Derivation 6.4: the transform as a circuit (1/2)',
 step(1, r'Write $k$ in binary. The exponential of a sum is a product, one factor for each bit of $k$',
      r'\begin{aligned}k&=\sum_{j=0}^{n-1}k_{j}2^{j}\\e^{2\pi i\,xk/2^{n}}&=\prod_{j=0}^{n-1}e^{2\pi i\,x\,k_{j}2^{j}/2^{n}}\end{aligned}', f=False, st='', fs=44)
 + step(2, r'Sum each bit on its own. Each $k_{j}$ is $0$ or $1$ on its own, so the sum over $k$ is a product of $n$ two-term sums. Factor $j$ sits on qubit $j$',
      r'F|x\rangle=\bigotimes_{j=n-1}^{0}\frac{|0\rangle+e^{2\pi i\,x/2^{n-j}}|1\rangle}{\sqrt2}', fs=46, st='margin-top:30px'),
 r'Notes p. 145, Derivation 6.4 “the transform as a circuit” (steps 1 and 2). [inv 6.29]', 145),

slide(S64, 'Derivation 6.4: the transform as a circuit (2/2)',
 grid('1fr 1fr',
  step(3, r'Find which input bits enter. Write $x=\sum_{m}x_{m}2^{m}$. Bits with $m\ge n-j$ add whole turns. The half-turn bit is a Hadamard; each smaller bit is a controlled $R_{k}$ with $k=n-j-m$',
       r'\begin{aligned}\frac{x}{2^{n-j}}&=\sum_{m}x_{m}\,2^{m-(n-j)}\\m=n-1-j:&\quad\tfrac12\\\text{smaller }m:&\quad\frac{1}{2^{\,n-j-m}}\end{aligned}', f=False, st='', fs=42),
  step(4, r'Count the gates. Each factor needs one Hadamard and $n-1-j$ rotations. Factor $j$ lands on the wire of input bit $n-1-j$, so swaps restore the order',
       r'\begin{aligned}&\sum_{j=0}^{n-1}\big(1+(n-1-j)\big)\\&=n+\tfrac12n(n-1)\\&=\tfrac12n(n+1)\\&n=3:\quad6\end{aligned}', fs=40, st=''), gap=50, al='start'),
 r'Notes p. 145–146, Derivation 6.4 “the transform as a circuit” (steps 3 and 4). [inv 6.29]', 146),

slide(S64, 'The transform on three qubits',
 fig('qftcirc', 1200, 420, 1200, 420, 'The transform circuit on three qubits with q0 on the top wire', st='margin:0 auto')
 + grid('1fr 1fr',
     li(r'Three Hadamards, three controlled rotations and one swap. <b>Six gates</b> (not counting the swap) for a transform whose matrix has <b>sixty-four</b> entries.', fs=31),
     li(r'$q_{2}$ takes the half turn and the rotations from $q_{1}$ and $q_{0}$. The swap of $q_{0}$ and $q_{2}$ restores the bit order.', fs=31), gap=50, al='start', st='margin-top:20px'),
 r'Notes p. 146, the figure “Three qubits: three Hadamards, three controlled rotations and one swap”. Redrawn with $q_{0}$ on the top wire and the swap drawn as a swap. [inv 6.30]', 146),

slide(S64, 'The transform does not return a spectrum',
 li(r'Hand it a state $\sum_{x}a_{x}|x\rangle$, and it produces $\sum_{k}\tilde a_{k}|k\rangle$.', f=False)
 + li(r'It does not print the $Q$ numbers $\tilde a_{k}$, and it cannot: the readout returns $n$ bits. One run returns one index $k$, drawn with probability $|\tilde a_{k}|^{2}$.')
 + li(r'It is useful only where the thing wanted can be inferred from samples of that distribution: a period, an order, an eigenphase.')
 + box('Not the classical FFT', r'A classical fast Fourier transform takes a stored vector of $Q$ numbers and returns $Q$ numbers in about $Q\log_{2}Q$ operations. The two solve different problems; do not compare their costs as if they did not.', kind='red', st='margin-top:30px', fs=33),
 r'Notes p. 146, the box “The transform does not return a spectrum”. [inv 6.31]', 146),

slide(S64, 'Example 6.5: the transform of a periodic input (1/2)',
 grid('520px 1fr',
  given(r'The input $\tfrac{1}{\sqrt2}\big(|1\rangle+|5\rangle\big)$ on $Q=8$.', r'the eight amplitudes after the transform, and the probability of each reading.'),
  col(step(1, r'Transform each term. The transform is linear: transform $|1\rangle$ and $|5\rangle$ on their own and add the results',
           r'\tilde a_{k}=\frac{1}{\sqrt2}\cdot\frac{1}{\sqrt8}\Big(e^{2\pi i\,k/8}+e^{2\pi i\,5k/8}\Big)', f=False, st='', fs=42),
      step(2, r'Take out the common phase. $5k/8=k/8+k/2$, and $e^{i\pi k}=(-1)^{k}$. Also $\tfrac{1}{\sqrt2}\cdot\tfrac{1}{\sqrt8}=\tfrac14$',
           r'\begin{aligned}e^{2\pi i\,5k/8}&=e^{2\pi i\,k/8}\,e^{i\pi k}\\\tilde a_{k}&=\tfrac14\,e^{2\pi i\,k/8}\big(1+(-1)^{k}\big)\end{aligned}', fs=42, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 147, Example 6.5 (given, find, steps 1 and 2). Same data as site scene m6-qftnot-ex. [inv 6.32]', 147),

slide(S64, 'Example 6.5: the transform of a periodic input (2/2)',
 step(3, r'Read the outcomes. For even $k$ the bracket is $2$, and for odd $k$ it is $0$',
      r'k\text{ even}:\ |\tilde a_{k}|=\tfrac12,\ P=\tfrac14;\qquad k\text{ odd}:\ \tilde a_{k}=0', f=False, st='', fs=46)
 + grid('1fr 1fr',
     chk(r'Check: the four even readings carry $4\times\tfrac14=1$. The two inputs are $4$ apart, so the input repeats with period $4$, and the weight sits on multiples of $8/4=2$. One run returns one of $0,2,4,6$, never the eight numbers'),
     err(r'Adding the probabilities of the two inputs instead of their amplitudes. That gives $\tfrac18$ for every $k$ and loses the cancellation the method relies on.'), gap=50, al='center', st='margin-top:40px'),
 r'Notes p. 147, Example 6.5 (step 3, check, common error). [inv 6.32]', 147),

opener('6.5', S65, ['The counting register', 'The exact case', 'The general case', 'What it costs', 'Counting, then searching'],
 'Kickback on many controls, read out by the inverse transform.', 147),

slide(S65, 'Phase estimation: many controls, doubled powers',
 li(r'One controlled $U$ put a phase onto one control qubit.', f=False)
 + li(r'Use $t$ control qubits, and let control $j$ apply $U$ raised to the power $2^{j}$. The phase it collects doubles each time.')
 + result(r'\frac{1}{\sqrt{2^{t}}}\sum_{k=0}^{2^{t}-1}e^{2\pi i k\varphi}\,|k\rangle', fs=50, st='margin-top:28px')
 + p('what the counting register holds before the inverse transform', fs=28, cls='ann', st='margin-top:10px')
 + li(r'When $2^{t}\varphi$ is a whole number $m$, this is exactly the state the Fourier transform makes from $|m\rangle$. So the <b>inverse</b> transform collapses the phase ramp onto the number that produced it.', st='margin-top:22px'),
 r'Notes p. 147, section 6.5 (first paragraph) and the formula box “what the counting register holds before the inverse transform”. [inv 6.33, 6.34]', 147),

slide(S65, 'A binary expansion written in phases',
 li(r'Measuring the $t$ qubits gives an integer $y$, and $y/2^{t}$ estimates $\varphi$.', f=False)
 + li(r'A $t$-bit binary fraction is $\varphi\approx0.b_{1}b_{2}\ldots b_{t}$. Multiplying by $2^{j}$ shifts the binary point $j$ places.')
 + li(r'So the control that applies $U^{2^{j}}$ is reading <b>one bit</b> of the answer. That is why the powers are powers of two.')
 + grid('1fr 1fr',
     card('The circuit', [r'A binary expansion written in phases.']),
     card('The inverse transform', [r'The machine that reads a binary expansion out of phases.']), gap=40, al='stretch', st='margin-top:30px'),
 r'Notes p. 148, the text after the formula box “what the counting register holds before the inverse transform”. [inv 6.34]', 148),

slide(S65, 'Derivation 6.5: the counting register (1/2)',
 step(1, r'Take one control at a time. Applying $U$ $2^{j}$ times multiplies the eigenvalue by itself $2^{j}$ times. Kickback puts that phase on control $j$, and $|u\rangle$ is not changed',
      r'\begin{aligned}U^{2^{j}}|u\rangle&=e^{2\pi i\,2^{j}\varphi}|u\rangle\\\text{control }j:&\quad\frac{|0\rangle+e^{2\pi i\,2^{j}\varphi}|1\rangle}{\sqrt2}\end{aligned}', f=False, st='', fs=46)
 + step(2, r'Put all $t$ controls together. Multiply out the product with $k=\sum_{j}k_{j}2^{j}$. The phases of the chosen terms multiply into $e^{2\pi i\varphi\sum_{j}k_{j}2^{j}}=e^{2\pi ik\varphi}$',
      r'\bigotimes_{j=t-1}^{0}\frac{|0\rangle+e^{2\pi i\,2^{j}\varphi}|1\rangle}{\sqrt2}=\frac{1}{2^{t/2}}\sum_{k=0}^{2^{t}-1}e^{2\pi i\,k\varphi}|k\rangle', fs=44, st='margin-top:30px'),
 r'Notes p. 148, Derivation 6.5 “the counting register” (steps 1 and 2). [inv 6.35]', 148),

slide(S65, 'Derivation 6.5: the counting register (2/2)',
 step(3, r'Compare with the transform. The transform of $|m\rangle$ with $Q=2^{t}$ has the phase $2\pi mk/2^{t}=2\pi k\varphi$, so it is the same state. Undoing the transform returns the number $m$',
      r'\begin{aligned}\varphi=\frac{m}{2^{t}}:\quad\frac{1}{2^{t/2}}\sum_{k}e^{2\pi i\,mk/2^{t}}|k\rangle&=F|m\rangle\\F^{-1}\text{ returns }&|m\rangle\end{aligned}', f=False, st='', fs=50),
 r'Notes p. 148, Derivation 6.5 “the counting register” (step 3). [inv 6.35]', 148),

slide(S65, 'The phase-estimation circuit',
 fig('qpecirc', 1180, 470, 1180, 470, 'Phase estimation with three counting qubits, the eigenstate on the bottom wire', st='margin:0 auto')
 + grid('1fr 1fr',
     li(r'Three counting qubits, three controlled powers $U$, $U^{2}$, $U^{4}$, and the inverse transform $F^{\dagger}$. Control $j$ applies $U^{2^{j}}$.', fs=31),
     li(r'The eigenstate $|u\rangle$ on the bottom wire is unchanged from beginning to end. The readings give $y$, and $\varphi\approx y/2^{t}$.', fs=31), gap=50, al='start', st='margin-top:16px'),
 r'Notes p. 148, the figure “Three counting qubits, three controlled powers and the inverse transform”. Redrawn with $q_{0}$ on the top wire and the eigenstate on the bottom wire. [inv 6.36]', 148),

slide(S65, 'The exact case: a phase that is a t-bit fraction',
 li(r'Suppose the phase happens to be a $t$-bit binary fraction, $\varphi=m/2^{t}$.', f=False)
 + li(r'Then the counting register holds exactly the transform of $|m\rangle$. The inverse transform returns $|m\rangle$, and the other $2^{t}-1$ outcomes have amplitude exactly zero.')
 + li(r'Why: the amplitude of outcome $y$ is a geometric sum. Away from $y=m$ its terms are $2^{t}$ unit vectors that go evenly round the circle (some directions repeat), and they add to nothing.')
 + box('The special case', r'The cancellation of section 6.2, complete and not approximate. It is the special case: almost every real number is not a $t$-bit fraction.', kind='red', st='margin-top:30px', fs=34),
 r'Notes p. 149, section 6.5 (the paragraph on the exact case). [inv 6.37]', 149),

slide(S65, 'Derivation 6.5: exact phase estimation (1/2)',
 step(1, r'Write the amplitude of a reading. The inverse transform has the conjugate phase $e^{-2\pi iky/2^{t}}$. Collect the two phases of each term into one power of $\omega$',
      r'\begin{aligned}a_{y}&=\frac{1}{2^{t}}\sum_{k=0}^{2^{t}-1}e^{2\pi i\,k\varphi}e^{-2\pi i\,ky/2^{t}}=\frac{1}{2^{t}}\sum_{k=0}^{2^{t}-1}\omega^{k}\\\omega&=e^{2\pi i\delta},\qquad\delta=\varphi-\frac{y}{2^{t}}\end{aligned}', f=False, st='', fs=42)
 + step(2, r'Sum the geometric series. Multiply the sum by $1-\omega$: every term cancels except the first and the last',
      r'\sum_{k=0}^{2^{t}-1}\omega^{k}=\frac{1-\omega^{2^{t}}}{1-\omega}\qquad(\omega\ne1)', fs=44, st='margin-top:30px'),
 r'Notes p. 149, Derivation 6.5 “exact phase estimation” (steps 1 and 2). [inv 6.37]', 149),

slide(S65, 'Derivation 6.5: exact phase estimation (2/2)',
 step(3, r'Put in an exact phase. For $y\ne m$, $2^{t}\delta=m-y$ is a whole number that is not zero. So $\omega\ne1$ while $\omega^{2^{t}}=1$, and the numerator vanishes',
      r'\begin{aligned}\varphi=\tfrac{m}{2^{t}},\ y=m:&\quad\omega=1,\ a_{m}=\tfrac{2^{t}}{2^{t}}=1\\y\ne m:&\quad\omega^{2^{t}}=e^{2\pi i(m-y)}=1,\ a_{y}=0\end{aligned}', f=False, st='', fs=46)
 + chk(r'Check: with $t=3$ and $\varphi=3/8$, the reading $3$ has probability one, and the other seven readings have probability exactly zero', st='margin-top:44px'),
 r'Notes p. 149, Derivation 6.5 “exact phase estimation” (step 3 and check). [inv 6.37]', 149),

slide(S65, 'The general case',
 result(r'P(y)=\frac{1}{2^{2t}}\left|\frac{\sin\!\big(\pi\,2^{t}\delta\big)}{\sin(\pi\delta)}\right|^{2},\qquad\delta=\varphi-\frac{y}{2^{t}}', fs=48, f=False)
 + p(r'For $\delta\ne0$; at $\delta=0$ the reading is certain, $P(y)=1$.', fs=28, cls='ann', st='margin-top:10px')
 + grid('1fr 1fr',
     card('Two guarantees', [r'The single nearest outcome carries at least $4/\pi^{2}\approx0.405$.', r'The two nearest together carry at least $8/\pi^{2}\approx0.811$ (stated without proof).', r'Neither floor moves as the register grows.'], fs=29),
     card('How many counting qubits', [r'For $n$ correct bits with failure probability at most $\varepsilon$: $t=n+\lceil\log_{2}(2+\tfrac{1}{2\varepsilon})\rceil$ (stated without proof).', r'Extra qubits are cheap: halving $\varepsilon$ adds about one. Accuracy is expensive: each extra bit of $n$ doubles the applications of $U$.'], fs=29), gap=36, al='stretch', st='margin-top:30px'),
 r'Notes p. 149–150, the formula box “the general case” and the text after it. [inv 6.38]', 150),

slide(S65, 'Derivation 6.5: the floor on the nearest reading (1/2)',
 step(1, r'Take the modulus of the sum. Start from the geometric sum of the exact case. Use $|1-e^{i\alpha}|=2|\sin(\alpha/2)|$ in the numerator and in the denominator',
      r'|a_{y}|=\frac{1}{2^{t}}\left|\frac{1-e^{2\pi i\,2^{t}\delta}}{1-e^{2\pi i\delta}}\right|=\frac{\left|\sin\!\big(\pi\,2^{t}\delta\big)\right|}{2^{t}\left|\sin(\pi\delta)\right|}', f=False, st='', fs=44)
 + step(2, r'Choose the nearest reading. The readings are whole numbers one step apart, taken around a circle, so $2^{t}$ is the same reading as $0$. A whole turn added to $\delta$ does not change $|a_{y}|$, so $\delta$ is measured to the nearest reading on that circle',
      r'\begin{aligned}\tilde y&=\operatorname{round}\big(2^{t}\varphi\big),\quad y=\tilde y\bmod2^{t},\quad\delta=\varphi-\frac{\tilde y}{2^{t}}\\\left|2^{t}\delta\right|&\le\tfrac12\end{aligned}', fs=42, st='margin-top:30px'),
 r'Notes p. 150, Derivation 6.5 “the floor on the nearest reading” (steps 1 and 2). [inv 6.39]', 150),

slide(S65, 'Derivation 6.5: the floor on the nearest reading (2/2)',
 step(3, r'Bound the two sines. On $[0,\tfrac12]$ the curve $\sin\pi u$ lies above its chord $2u$. For $v\ge0$, $-v\le\sin v\le v$, and the sine is odd, so $|\sin v|\le|v|$',
      r'|\sin\pi u|\ge2|u|\ \ \text{for }|u|\le\tfrac12,\qquad|\sin\pi\delta|\le\pi|\delta|', f=False, st='', fs=44)
 + step(4, r'Combine. If $\delta=0$ the phase is exact and $P(y)=1$. Otherwise use the first bound with $u=2^{t}\delta$ in the numerator and the second in the denominator. Then $|\delta|$ and $2^{t}$ cancel, and the bound holds for every $t$',
      r'|a_{y}|\ge\frac{2\cdot2^{t}|\delta|}{2^{t}\,\pi|\delta|}=\frac{2}{\pi},\qquad P(y)\ge\frac{4}{\pi^{2}}\approx0.405', fs=44, st='margin-top:30px'),
 r'Notes p. 150, Derivation 6.5 “the floor on the nearest reading” (steps 3 and 4). [inv 6.39]', 150),

slide(S65, 'Three counting qubits against six',
 grid('800px 1fr',
  fig('qpedist', 780, 470, 780, 470, 'Readings for phi = 0.3 with three and with six counting qubits'),
  col(li(r'The same phase, $\varphi=0.3$, read with $t=3$ and with $t=6$ counting qubits.', f=False),
      li(r'The peak sharpens onto a finer grid and the tails shrink. The tallest six-qubit reading carries $0.875$.'),
      li(r'At no register size does one outcome carry all the probability, because $0.3$ is not a binary fraction.')), gap=50, al='center'),
 r'Notes p. 151, the figure “The same phase read with three counting qubits and with six”. [inv 6.40]', 151),

slide(S65, 'Example 6.6: a phase that fits nothing (1/2)',
 grid('500px 1fr',
  given(r'$\varphi=0.3$ and $t=3$, so $2^{t}\varphi=2.4$.', r'the two most likely readings and their probabilities.'),
  col(step(1, r'Find where the peak sits. The two nearest readings are $2$ and $3$. Each $\delta$ is the signed difference between the phase and that reading, in turns',
           r'\begin{aligned}2^{t}\varphi&=8\times0.3=2.4\\\delta_{2}&=0.3-\tfrac28=0.05\\\delta_{3}&=0.3-\tfrac38=-0.075\end{aligned}', f=False, st='', fs=40),
      step(2, r'Compute the reading $2$. Put $2^{t}\delta=0.4$ and $\delta=0.05$ into the formula of the general case, then square',
           r'\begin{aligned}P(2)&=\frac{1}{64}\left(\frac{\sin(0.4\pi)}{\sin(0.05\pi)}\right)^{2}\approx\frac{1}{64}\left(\frac{0.9511}{0.1564}\right)^{2}\\&\approx\frac{36.96}{64}\approx0.578\end{aligned}', fs=40, st='margin-top:26px')), gap=50, al='center'),
 r'Notes p. 151, Example 6.6 (given, find, steps 1 and 2). Same data as site scene m6-qpeprec-ex. [inv 6.41]', 151),

slide(S65, 'Example 6.6: a phase that fits nothing (2/2)',
 step(3, r'Compute the reading $3$. $\sin0.6\pi=\sin0.4\pi$, so only the denominator changes',
      r'P(3)=\frac{1}{64}\left(\frac{\sin(0.6\pi)}{\sin(0.075\pi)}\right)^{2}\approx\frac{1}{64}\left(\frac{0.9511}{0.2334}\right)^{2}\approx0.259', f=False, st='', fs=44)
 + grid('1fr 1fr',
     chk(r'Check: together $0.837$, above the guaranteed $8/\pi^{2}\approx0.811$, as it must be. The remaining $0.163$ is spread over the other six outcomes, and a run that lands there returns a badly wrong phase with no warning'),
     err(r'Rounding $2.4$ to $2$ and treating the reading as certain. A phase that is not a three-bit fraction always spreads, and here about one run in six lands on neither neighbour.'), gap=50, al='center', st='margin-top:36px'),
 r'Notes p. 151–152, Example 6.6 (step 3, check, common error). [inv 6.41]', 151),

slide(S65, 'What the circuit asks for',
 grid('1fr 1fr',
  card('The inverse transform', [r'$\tfrac12t(t+1)$ gates.']),
  card('The controlled powers', [r'$U$ applied $1+2+\cdots+2^{t-1}=2^{t}-1$ times: exponential in the register size.', r'It has to be: reading $t$ bits of a phase means evolving for a time proportional to $2^{t}$, however the circuit is arranged.']), gap=40, al='stretch')
 + result(r'\begin{aligned}t=10:&\quad2^{10}-1=1023\text{ applications of }U\text{ against }\tfrac12\cdot10\cdot11=55\text{ gates}\\U\text{ of }500\text{ gates}:&\quad\frac{55}{1023\times500}\approx1.1\times10^{-4}\end{aligned}', fs=38, st='margin-top:30px')
 + p(r'The transform is about one part in ten thousand of the circuit.', fs=32, st='margin-top:16px'),
 r'Notes p. 151–152, section 6.5 (the paragraph on what the circuit asks for). The ratio is the notes’ “one part in ten thousand” written out. [inv 6.42]', 152),

slide(S65, 'Efficient only when the powers can be built directly',
 li(r'Phase estimation is efficient when $U^{2^{j}}$ can be built in a circuit of size polynomial in $j$, and not by repeating $U$ that many times.', f=False)
 + li(r'Order finding can do it: squaring a modular multiplier gives another modular multiplier.')
 + li(r'For an arbitrary $U$ it cannot be done. Calling the inverse transform efficient does not make the algorithm efficient.')
 + box('One reused qubit', r'Replacing the counting register by one qubit, measured and reused with the earlier results fed forward, saves $t-1$ qubits. It saves nothing at all in the controlled evolution.', kind='red', st='margin-top:30px', fs=34),
 r'Notes p. 152, the box “Efficient only when the powers can be built directly”. [inv 6.42]', 152),

slide(S65, 'Counting the marked items with phase estimation',
 li(r'The best number of Grover iterations needs the number $M$ of marked candidates, which is usually exactly what is not known.', f=False, fs=31)
 + li(r'The Grover step is a rotation of a plane by $2\theta$, and a rotation of a plane has eigenvalues $e^{\pm2i\theta}$. So it is a unitary with the wanted number in its eigenphase.', fs=31)
 + result(r'M=N\sin^{2}\theta', fs=48, st='margin:24px 0')
 + li(r'No eigenstate is needed: the uniform superposition is a combination of the two eigenvectors, and $\pm\theta$ give the same $\sin^{2}\theta$.', fs=31)
 + li(r'Counting costs about $\sqrt{N}$ applications itself, so counting first and searching after is still a square-root method overall.', fs=31),
 r'Notes p. 152, section 6.5 (the paragraph on counting before Grover search). [inv 6.43]', 152),

slide(S65, 'Example 6.7: counting, then searching (1/2)',
 grid('520px 1fr',
  given(r'$N=2048$ candidates, and counting returns the angle $\theta\approx7.2^{\circ}$.', r'the number of marked items, and the number of Grover iterations the search should run.'),
  col(step(1, r'Find the marked count. $M$ is a whole number, so round the estimate',
           r'\begin{aligned}M&=N\sin^{2}\theta\approx2048\times0.01571\\&\approx32.2\;\to\;M=32\end{aligned}', f=False, st='', fs=42),
      step(2, r'Recompute the angle from the whole number. From here on the example assumes that the rounded estimate is the true count',
           r'\begin{aligned}\theta&=\arcsin\sqrt{M/N}=\arcsin\sqrt{32/2048}\\&=\arcsin0.125\approx7.18^{\circ}\end{aligned}', fs=42, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 152, Example 6.7 (given, find, steps 1 and 2). Same data as site scene m6-count-ex. [inv 6.43]', 152),

slide(S65, 'Example 6.7: counting, then searching (2/2)',
 step(3, r'Find the iterations. Use the exact angle, with $\pi/4$ written as $90^{\circ}/2$. After $r$ iterations the angle from the unmarked direction is $(2r+1)\theta$',
      r'\begin{aligned}r_{*}&=\frac{90^{\circ}}{2\theta}-\tfrac12\approx\frac{90^{\circ}}{14.36^{\circ}}-\tfrac12\approx5.77\;\to\;6\\P(6)&=\sin^{2}(13\theta)\approx\sin^{2}93.3^{\circ}\approx0.997\end{aligned}', f=False, st='', fs=46)
 + grid('1fr 1fr',
     chk(r'Check: six iterations turn the state $3.3^{\circ}$ past the right angle, and the success probability is still $0.997$'),
     err(r'Using the count for one marked item, $\tfrac{\pi}{4}\sqrt{2048}\approx36$ iterations. With $32$ marked items that turns the state far past the target.'), gap=50, al='center', st='margin-top:36px'),
 r'Notes p. 152–153, Example 6.7 (step 3, check, common error). [inv 6.43]', 153),
]
