"""Part 2 of the Ch. 6 deck: section 6.3, Deutsch and Deutsch-Jozsa (notes pp. 139-143)."""
from common6 import *

SIGNS = table([r'Function', r'$(-1)^{f(x)}$ for $x=0,1,\ldots,7$', r'Mean'],
              [[r'<span style="color:#14707F">constant, value $0$</span>', r'<span style="color:#14707F;letter-spacing:6px">+ + + + + + + +</span>', r'<span style="color:#14707F">$+1$</span>'],
               [r'<span style="color:#14707F">constant, value $1$</span>', r'<span style="color:#14707F;letter-spacing:6px">− − − − − − − −</span>', r'<span style="color:#14707F">$-1$</span>'],
               [r'<span style="color:#4A7A46">balanced, parity $x_{0}\oplus x_{1}\oplus x_{2}$</span>', r'<span style="color:#4A7A46;letter-spacing:6px">+ − − + − + + −</span>', r'<span style="color:#4A7A46">$0$</span>'],
               [r'<span style="color:#4A7A46">balanced, top bit $x_{2}$</span>', r'<span style="color:#4A7A46;letter-spacing:6px">+ + + + − − − −</span>', r'<span style="color:#4A7A46">$0$</span>']], fs=32)

P2 = [
opener('6.3', S63, ['Deutsch’s algorithm', 'n query qubits', 'The promise', 'Exact against randomised'],
 'One query decides a promised property; the exact classical count grows, the randomised one does not.', 139),

slide(S63, 'Deutsch’s problem: constant or balanced?',
 li(r'A black box holds one of the four functions $f:\{0,1\}\to\{0,1\}$.', f=False)
 + grid('1fr 1fr',
     card('Constant (two functions)', [r'$f(0)=f(1)$: always $0$, or always $1$.']),
     card('Balanced (two functions)', [r'$f$ returns $0$ once and $1$ once.']), gap=40, al='stretch', st='margin:24px 0')
 + li(r'The task is to say which <b>class</b> $f$ is in, not to find the function.')
 + li(r'Classically this needs <b>both</b> values: knowing $f(0)$ alone cannot tell the two classes apart.')
 + li(r'The quantum circuit uses <b>one</b> query: prepare $|{+}\rangle|{-}\rangle$, query once, apply a Hadamard to the query qubit.'),
 r'Notes p. 139, section 6.3 (first paragraph). [inv 6.15]', 139),

slide(S63, 'Deutsch’s algorithm, in one line',
 result(r'\tfrac{1}{\sqrt2}\Big((-1)^{f(0)}|0\rangle+(-1)^{f(1)}|1\rangle\Big)\;\xrightarrow{\;H\;}\;\pm\,|\,f(0)\oplus f(1)\,\rangle', fs=46, f=False)
 + grid('1fr 760px',
     col(li(r'The reading is $f(0)\oplus f(1)$: $0$ for both constant functions, $1$ for both balanced ones.', fs=31),
         li(r'It is exactly the one bit that was asked for. The two bits that were not asked for never appear.', fs=31),
         li(r'Saving one query on a problem with four instances is not a useful computation, and this is not a benchmark. It matters as the <b>smallest complete example</b> of the mechanism.', fs=31)),
     fig('deutsch', 740, 300, 740, 300, 'Deutsch circuit, target on the top wire: two Hadamards, one query, one Hadamard and one reading on the query qubit'), gap=40, al='center', st='margin-top:24px'),
 r'Notes p. 139–140, the formula box “Deutsch’s algorithm, in one line” and the text after it. The figure redraws the circuit the first paragraph of 6.3 describes, with the target $|1\rangle$, the last factor, on the top wire. [inv 6.16]', 140),

slide(S63, 'Derivation 6.3: Deutsch’s algorithm (1/2)',
 step(1, r'Prepare. The first qubit is the query qubit and the second is the target. $H|1\rangle=|{-}\rangle$, the state that makes the oracle kick back',
      r'|0\rangle|1\rangle\;\xrightarrow{\;H\otimes H\;}\;\tfrac{1}{\sqrt2}\big(|0\rangle+|1\rangle\big)|{-}\rangle', f=False, st='', fs=46)
 + step(2, r'Query once. Kickback acts on each term with its own value of $f$. One query has touched both values',
      r'\xrightarrow{\;U_{f}\;}\;\tfrac{1}{\sqrt2}\Big((-1)^{f(0)}|0\rangle+(-1)^{f(1)}|1\rangle\Big)|{-}\rangle', fs=46, st='margin-top:40px'),
 r'Notes p. 140, Derivation 6.3 “Deutsch’s algorithm” (steps 1 and 2). [inv 6.17]', 140),

slide(S63, 'Derivation 6.3: Deutsch’s algorithm (2/2)',
 step(3, r'Take out the first sign. The signs multiply when the bits add modulo two, so $(-1)^{f(1)}=(-1)^{f(0)}(-1)^{f(0)\oplus f(1)}$. The factor in front is a global phase and is dropped',
      r'=(-1)^{f(0)}\,\tfrac{1}{\sqrt2}\Big(|0\rangle+(-1)^{f(0)\oplus f(1)}|1\rangle\Big)|{-}\rangle', f=False, st='', fs=46)
 + step(4, r'Apply the last Hadamard. Constant: the bits agree, the sign is $+$, and the reading is $0$. Balanced: the sign is $-$ and the reading is $1$',
      r'H\,\tfrac{1}{\sqrt2}\big(|0\rangle\pm|1\rangle\big)=|0\rangle\text{ or }|1\rangle\;\Longrightarrow\;\text{reading }f(0)\oplus f(1)', fs=46, st='margin-top:40px'),
 r'Notes p. 140, Derivation 6.3 “Deutsch’s algorithm” (steps 3 and 4). [inv 6.17]', 140),

slide(S63, 'Deutsch–Jozsa: n query qubits and a promise',
 li(r'The same circuit works on $n$ query qubits, for a function <b>promised</b> to be constant, or to return $1$ on exactly half of its $2^{n}$ inputs (balanced).', f=False, fs=31)
 + li(r'Only one amplitude has to be computed: that of the string $0^{n}$. The Hadamard layer makes it a plain <b>average of the signs</b>.', fs=31)
 + SIGNS.replace('class="tbl"', 'class="tbl f"').replace('background:#FFFFFF;', 'background:#FFFFFF;margin:22px 0;')
 + li(r'Constant: every sign is the same, the average is $\pm1$, and $0^{n}$ is read with probability one. Balanced: $2^{n-1}$ plus and $2^{n-1}$ minus signs, the average is exactly zero. Nothing is approximate.', fs=31),
 r'Notes p. 140, section 6.3 (the paragraph on $n$ query qubits) and the figure “Four promised functions on three bits”: the two balanced rows cancel, and the promise is what guarantees it. [inv 6.15, 6.18]', 140),

slide(S63, 'Derivation 6.3: the Deutsch–Jozsa amplitudes (1/2)',
 step(1, r'Apply one Hadamard. For $x=0$ both signs are $+$. For $x=1$ only the $|1\rangle$ term is negative, and that is the case $xz=1$',
      r'H|x\rangle=\tfrac{1}{\sqrt2}\sum_{z\in\{0,1\}}(-1)^{xz}|z\rangle', f=False, st='', fs=46)
 + step(2, r'Apply Hadamards on $n$ qubits. Multiply out the $n$ one-qubit sums. The signs multiply, so their exponents add, and only the sum modulo two matters',
      r'\begin{aligned}H^{\otimes n}|x\rangle&=\frac{1}{2^{n/2}}\sum_{z\in\{0,1\}^{n}}(-1)^{x\cdot z}|z\rangle\\x\cdot z&=x_{0}z_{0}\oplus\cdots\oplus x_{n-1}z_{n-1}\end{aligned}', fs=46, st='margin-top:36px'),
 r'Notes p. 141, Derivation 6.3 “the Deutsch–Jozsa amplitudes” (steps 1 and 2). [inv 6.19]', 141),

slide(S63, 'Derivation 6.3: the Deutsch–Jozsa amplitudes (2/2)',
 step(3, r'Apply the last layer. The first layer and one query with kickback give the state on the first line. Apply step 2 to every $|x\rangle$ and collect the terms of each $|z\rangle$',
      r'\begin{aligned}&\frac{1}{2^{n/2}}\sum_{x}(-1)^{f(x)}|x\rangle\\&\xrightarrow{\;H^{\otimes n}\;}\;\frac{1}{2^{n}}\sum_{z}\Big(\sum_{x}(-1)^{f(x)+x\cdot z}\Big)|z\rangle\end{aligned}', f=False, st='', fs=44)
 + step(4, r'Read off the all-zero string. For $z=0^{n}$ every dot product is $0$. A constant $f$ gives $2^{n}$ equal signs. A balanced one gives $2^{n-1}$ plus and $2^{n-1}$ minus signs, which cancel exactly',
      r'a_{0^{n}}=\frac{1}{2^{n}}\sum_{x}(-1)^{f(x)}=\begin{cases}\pm1&\text{constant}\\0&\text{balanced}\end{cases}', fs=44, st='margin-top:30px'),
 r'Notes p. 141, Derivation 6.3 “the Deutsch–Jozsa amplitudes” (steps 3 and 4). [inv 6.19]', 141),

slide(S63, 'Example 6.2: Deutsch–Jozsa on three qubits (1/2)',
 grid('560px 1fr',
  given(r'Deutsch–Jozsa with $n=3$ and the balanced function $f(x)=x_{0}\oplus x_{2}$.', r'every output amplitude after the last layer, and the reading.'),
  col(step(1, r'Write $f$ as a dot product. $s$ has a $1$ at each bit that $f$ uses: bits $0$ and $2$',
           r'f(x)=x_{0}\oplus x_{2}=x\cdot s,\qquad s=101\;\;(\text{order }q_{2}q_{1}q_{0})', f=False, st='', fs=36),
      step(2, r'Write the amplitude of any $z$. Use step 3 of the derivation. Two dot products with the same $x$ add bit by bit: $x\cdot s\oplus x\cdot z=x\cdot(s\oplus z)$',
           r'a_{z}=\frac18\sum_{x}(-1)^{x\cdot s+x\cdot z}=\frac18\sum_{x}(-1)^{x\cdot(s\oplus z)}', fs=40, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 141, Example 6.2 (given, find, steps 1 and 2). Same data as site scene m6-dj-ex. [inv 6.20]', 141),

slide(S63, 'Example 6.2: Deutsch–Jozsa on three qubits (2/2)',
 step(3, r'Sum the signs. If $s\oplus z$ has a $1$ in some bit, flipping that bit of $x$ flips the sign, so the eight terms cancel in pairs',
      r'\begin{aligned}z=s:&\quad s\oplus z=000,\ \ a_{101}=\tfrac88=1\\z\ne s:&\quad\text{4 signs }+,\ \text{4 signs }-,\ \ a_{z}=0\end{aligned}', f=False, st='', fs=46)
 + grid('1fr 1fr',
     chk(r'Check: every shot reads $101$. The amplitude of $000$ is $0$, as a balanced function requires'),
     err(r'Writing the bits left to right as $x_{0}x_{1}x_{2}$. The course writes $q_{2}q_{1}q_{0}$, so for $f=x_{0}\oplus x_{1}$ the reading is $011$, not $110$.'), gap=50, al='center', st='margin-top:40px'),
 r'Notes p. 141–142, Example 6.2 (step 3, check, common error). [inv 6.20]', 142),

slide(S63, 'The promise is not decoration',
 li(r'Drop the promise and the algorithm is worthless.', f=False)
 + li(r'For a function that is neither constant nor balanced, the amplitude of $0^{n}$ is some number between $-1$ and $1$.')
 + li(r'Then a reading of $0^{n}$ no longer proves “constant”, and a reading of something else proves only “not constant”, never “balanced”.')
 + box('A function that breaks the promise', [r'Four bits, $1$ on six of the sixteen inputs: ten signs $+$ and six signs $-$.',
       r'Amplitude of $0^{n}$: $(10-6)/16=0.25$. Probability: $0.0625$. Neither reading says which class the function is in.'], kind='red', st='margin-top:30px', fs=33),
 r'Notes p. 142, the box “The promise is not decoration”. The ten-and-six count is the box’s own numbers written out. [inv 6.21]', 142),

slide(S63, 'The separation, stated carefully',
 li(r'A classical algorithm that must <b>never be wrong</b> keeps asking until the answer is forced.', f=False)
 + li(r'In the worst case it sees $2^{n-1}$ equal values and still cannot tell. So it needs $2^{n-1}+1$ queries, against the quantum circuit’s one.')
 + box('What the separation is', r'A genuine exponential separation, between <b>exact</b> query complexities, <b>under a promise</b>.', kind='green', st='margin-top:34px', fs=36),
 r'Notes p. 142, section 6.3 (the paragraph “What the separation is, stated carefully”). [inv 6.22]', 142),

slide(S63, 'Derivation 6.3: the Deutsch–Jozsa separation (1/2)',
 step(1, r'Find the exact count. A balanced $f$ has $2^{n-1}$ zeros. The first $2^{n-1}$ answers can all be $0$, and both a constant and a balanced $f$ still agree with them. One more query decides',
      r'2^{n-1}\text{ equal answers fit both cases}\;\Longrightarrow\;2^{n-1}+1\text{ queries}', f=False, st='', fs=44)
 + step(2, r'Find the error of $k$ random queries. Each query picks an input at random, independently. On a balanced $f$, each answer after the first agrees with the first with probability $\tfrac12$. The tester says constant when all agree. A constant $f$ is never called balanced, so this is the only error',
      r'P(\text{all }k\text{ agree}\mid\text{balanced})=\left(\tfrac12\right)^{k-1}', fs=46, st='margin-top:36px'),
 r'Notes p. 142, Derivation 6.3 “the Deutsch–Jozsa separation” (steps 1 and 2). [inv 6.22]', 142),

slide(S63, 'Derivation 6.3: the Deutsch–Jozsa separation (2/2)',
 step(3, r'Solve for $k$. Take $\log_{2}$ of both sides. The bound does not contain $n$, which is why the randomised count does not grow',
      r'\begin{aligned}2^{-(k-1)}\le\varepsilon\;&\Longrightarrow\;k\ge1+\log_{2}\frac{1}{\varepsilon}\\\varepsilon=10^{-6}:\;&\quad k\ge20.93,\ k=21\end{aligned}', f=False, st='', fs=50),
 r'Notes p. 142, Derivation 6.3 “the Deutsch–Jozsa separation” (step 3). [inv 6.22]', 142),

slide(S63, 'Example 6.3: the gap collapses against a randomised algorithm (1/2)',
 grid('560px 1fr',
  given(r'A promised function on $n=10$ bits, so $1024$ inputs.', r'the exact classical count, the quantum count, and the count for an error probability below $10^{-6}$.'),
  col(step(1, r'Count exactly. Use step 1 of the derivation',
           r'2^{9}+1=513', f=False, st='', fs=44),
      step(2, r'Count for the quantum circuit. One query, followed by a reading of $0^{n}$ or not, decides the question with certainty',
           r'1\text{ query}', fs=44, st='margin-top:28px'),
      step(3, r'Count for a randomised tester. $k$ random queries all agree on a balanced function with probability $2^{-(k-1)}$. Use step 3 of the derivation',
           r'2^{-20}\approx9.5\times10^{-7}<10^{-6}\;\Longrightarrow\;k=21', fs=42, st='margin-top:28px')), gap=50, al='center'),
 r'Notes p. 143, Example 6.3 (given, find, steps 1–3). [inv 6.23]', 143),

slide(S63, 'Example 6.3: the gap collapses against a randomised algorithm (2/2)',
 grid('1fr 1fr',
  chk(r'Check: set $n=30$. The exact count becomes $5.4\times10^{8}$, and the randomised count is still $21$: the first grows and the second does not. The exponential separation is the distance to the first count only'),
  err(r'Quoting the exponential separation against every classical method. The $513$ holds only for a tester that must never be wrong; allowing an error of $10^{-6}$ brings it down to $21$.'), gap=50, al='center'),
 r'Notes p. 143, Example 6.3 (check, common error). [inv 6.23]', 143),
]
