"""Part 4 of the Ch. 6 deck: sections 6.6, order finding, and 6.7, factoring and period finding (notes pp. 152-159)."""
from common6 import *

P4 = [
opener('6.6', S66, ['The modular multiplier', 'Its eigenphases', 'Modular exponentiation', 'Continued fractions', 'Failures that announce themselves'],
 'Phase estimation on a modular multiplier reads s/r; continued fractions turn the reading into the order r.', 152),

slide(S66, 'The order, and the multiplier that finds it',
 li(r'Fix a composite $N$ and a number $a$ with no factor in common with it.', f=False)
 + li(r'The <b>order</b> of $a$ modulo $N$ is the smallest positive $r$ with $a^{r}\equiv1$.')
 + li(r'Because $a$ and $N$ share no factor, multiplying by $a$ is a <b>permutation</b> of $0,1,\ldots,N-1$: nothing is lost and nothing collides.')
 + li(r'A permutation is a unitary, so it is a legal gate.')
 + li(r'The work register holds $m$ qubits with $2^{m}\ge N$. On the unused basis states, from $N$ to $2^{m}-1$, the gate is completed as any permutation, usually the identity.'),
 r'Notes p. 154–155, section 6.6 (first paragraph). [inv 6.44]', 153),

slide(S66, 'The multiplier, and what its eigenphases carry',
 result(r'\begin{aligned}&U_{a}\,|y\rangle=|\,a\,y\bmod N\,\rangle\\&U_{a}\,|u_{s}\rangle=e^{2\pi i s/r}\,|u_{s}\rangle,\qquad|u_{s}\rangle=\frac{1}{\sqrt r}\sum_{k=0}^{r-1}e^{-2\pi i sk/r}\,|a^{k}\bmod N\rangle\end{aligned}', fs=42, f=False)
 + li(r'The order sits in the <b>denominators</b> of the eigenphases $s/r$, and phase estimation reads eigenphases. That is the whole reduction.', st='margin-top:30px')
 + li(r'One obstacle: preparing $|u_{s}\rangle$ needs $r$, which is what is being looked for.')
 + li(r'The way round it: the $r$ eigenvectors add up to something trivial, $r^{-1/2}\sum_{s}|u_{s}\rangle=|1\rangle$. Starting the work register in the state one costs a single gate.'),
 r'Notes p. 155, the formula box “the multiplier, and what its eigenphases carry” and the text after it. [inv 6.45]', 153),

slide(S66, 'The limitation has become the preparation',
 li(r'Started from $|1\rangle$, the circuit samples one eigenphase $s/r$, with $s$ uniform on $0,\ldots,r-1$.', f=False)
 + grid('1fr 1fr',
     card('Section 6.2', [r'A superposition of eigenstates gives <b>one sampled</b> eigenphase, not the spectrum: a limitation.']),
     card('Order finding', [r'The state one is the equal superposition of all $r$ eigenstates. Every sample is one of the fractions $s/r$.']), gap=40, al='stretch', st='margin-top:30px')
 + box('The point', r'The limitation of section 6.2 has become the preparation.', kind='green', st='margin-top:30px', fs=36),
 r'Notes p. 155, the text after the formula box “the multiplier, and what its eigenphases carry” (last sentences). [inv 6.45]', 153),

slide(S66, 'Derivation 6.6: the eigenphases of modular multiplication (1/2)',
 step(1, r'Apply the multiplication. $U_{a}$ multiplies each state of the cycle by $a$, so it moves every term one place along the cycle',
      r'U_{a}|u_{s}\rangle=\frac{1}{\sqrt r}\sum_{k=0}^{r-1}e^{-2\pi i\,sk/r}\,|a^{k+1}\bmod N\rangle', f=False, st='', fs=46)
 + step(2, r"Shift the index. Put $k'=k+1$. The term $k'=r$ is the same state as $k'=0$, because $a^{r}\equiv1$, and its phase agrees since $e^{-2\pi is}=1$. The factor $e^{2\pi is/r}$ comes out of every term",
      r"\begin{aligned}U_{a}|u_{s}\rangle&=\frac{1}{\sqrt r}\sum_{k'=0}^{r-1}e^{-2\pi i\,s(k'-1)/r}\,|a^{k'}\bmod N\rangle\\&=e^{2\pi i\,s/r}\,|u_{s}\rangle\end{aligned}", fs=44, st='margin-top:30px'),
 r'Notes p. 155–156, Derivation 6.6 “the eigenphases of modular multiplication” (steps 1 and 2). [inv 6.46]', 153),

slide(S66, 'Derivation 6.6: the eigenphases of modular multiplication (2/2)',
 step(3, r'Add the eigenvectors in an equal superposition. Swap the two sums. The inner sum is $r$ when $k=0$ and $0$ otherwise, because $r$ points evenly spaced on a circle add to zero. Only $|a^{0}\rangle=|1\rangle$ is left',
      r'\frac{1}{\sqrt r}\sum_{s=0}^{r-1}|u_{s}\rangle=\frac1r\sum_{k=0}^{r-1}\Big(\sum_{s=0}^{r-1}e^{-2\pi i\,sk/r}\Big)|a^{k}\bmod N\rangle=|1\rangle', f=False, st='', fs=44)
 + chk(r'Check: for $a=2$ and $N=15$ the order is $4$, and the four eigenphases are $0$, $\tfrac14$, $\tfrac12$ and $\tfrac34$', st='margin-top:44px'),
 r'Notes p. 155, Derivation 6.6 “the eigenphases of modular multiplication” (step 3 and check). [inv 6.46]', 154),

slide(S66, 'Powers of two modulo fifteen',
 grid('800px 1fr',
  fig('orderfig', 780, 440, 780, 440, 'Powers of two modulo fifteen for k from 0 to 12'),
  col(li(r'$2^{k}\bmod15$: $1,2,4,8,1,2,4,8,\ldots$', f=False),
      li(r'The sequence returns to one after four steps and then repeats forever. So the order is $r=4$.'),
      li(r'Finding this length is the <b>only quantum step</b> in factoring.')), gap=50, al='center'),
 r'Notes p. 156, the figure “Powers of two modulo fifteen”. [inv 6.47]', 154),

slide(S66, 'Modular exponentiation: square the number, not the gate',
 grid('1fr 800px',
  col(li(r'Phase estimation needs $U_{a}^{2^{j}}$ for every counting qubit. Applying $U_{a}$ that many times would be exponential.', f=False, fs=30),
      li(r'Square the number instead of repeating the gate: $U_{a}^{2^{j}}=U_{a^{2^{j}}\bmod N}$. The constant $a^{2^{j}}\bmod N$ is computed classically, before the circuit is built.', fs=30),
      li(r'Each counting qubit controls one modular multiplication by a precomputed constant. The whole middle of the circuit is a <b>reversible modular exponentiation</b>.', fs=30)),
  col(fig('costfig', 780, 470, 780, 470, 'Gate counts of the two parts of the circuit against the bit length'),
      p(r'A reversible multiplier on $L$-bit numbers costs about $L^{2}$ gates, and there are about $2L$ of them: the arithmetic is order $L^{3}$, the transform order $L^{2}$.', fs=26, cls='ann', st='margin-top:8px')), gap=40, al='center'),
 r'Notes p. 157–158, section 6.6 (the paragraph on modular exponentiation) and the figure “The two parts of the circuit against the size of the number being factored”. [inv 6.48]', 155),

slide(S66, '“Shor’s algorithm is the quantum Fourier transform” is the wrong summary',
 li(r'At two thousand bits the arithmetic is about <b>two thousand times</b> the transform.', f=False)
 + grid('1fr 1fr',
     card('What makes it work', [r'Modular exponentiation can be done coherently and reversibly, so the phase information survives it.']),
     card('What makes it expensive', [r'The same modular exponentiation <b>has to be</b> done coherently and reversibly.']), gap=40, al='stretch', st='margin-top:28px')
 + box('Where the cost comes from', r'The ancillas and the uncomputing of Chapter 4.', kind='red', st='margin-top:30px', fs=36),
 r'Notes p. 157, the box ““Shor’s algorithm is the quantum Fourier transform” is the wrong summary”. [inv 6.49]', 155),

slide(S66, 'From a reading to an order: continued fractions',
 li(r'The measurement returns an integer $y$, and $y/Q$ is close to some $s/r$. In general it does not equal it: $Q$ is a power of two and $r$ usually is not.', f=False, fs=31)
 + li(r'Needed: a fraction with a small denominator near a given number. That is an old classical algorithm: <b>repeatedly take the whole part and invert the remainder</b>.', fs=31)
 + li(r'The fractions it builds, the <b>convergents</b>, are the best approximations with small denominators. The one wanted is the last whose denominator is below $N$.', fs=31)
 + result(r'\left|\frac{y}{Q}-\frac{s}{r}\right|\le\frac{1}{2Q},\qquad Q>N^{2}\;\Longrightarrow\;\frac{s}{r}\text{ is the only such fraction}', fs=44, st='margin-top:24px')
 + p('why the reading is enough (stated without proof)', fs=28, cls='ann', st='margin-top:10px'),
 r'Notes p. 157, section 6.6 (the paragraph on continued fractions) and the formula box “why the reading is enough”. That continued fractions recover $r$ is stated without proof, as in the notes. [inv 6.50]', 155),

slide(S66, 'The counting register is twice as long as the number',
 li(r'Uniqueness needs $Q>N^{2}$, so the counting register carries about $2L$ qubits for an $L$-bit $N$.', f=False)
 + li(r'That is not a detail. It doubles the counting register and doubles the number of controlled modular multiplications.')
 + li(r'It is where the qubit counts in published resource estimates come from.')
 + box('Confirm, then accept', r'The candidate is confirmed by computing $a^{r}\bmod N$ once, which is fast, and rejected if the answer is not one.', kind='green', st='margin-top:30px', fs=34),
 r'Notes p. 157, the text after the formula box “why the reading is enough”. [inv 6.50]', 155),

slide(S66, 'Example 6.8: one reading, one order (1/2)',
 grid('500px 1fr',
  given(r'$N=21$, $a=2$, $t=9$ so $Q=512$, and a reading of $y=427$.', r'the order.'),
  step(1, r'Expand the fraction. $427/512\approx0.833984$. Take the whole part, invert the remainder, repeat. These are the division steps of Euclid’s algorithm on $427$ and $512$',
       r'\begin{aligned}512&=1\cdot427+85\\427&=5\cdot85+2\\85&=42\cdot2+1\\2&=2\cdot1\\\frac{427}{512}&=[0;1,5,42,2]\end{aligned}', f=False, st='', fs=44), gap=50, al='center'),
 r'Notes p. 158–159, Example 6.8 (given, find, step 1). Same data as site scene m6-cf-ex. [inv 6.51]', 156),

slide(S66, 'Example 6.8: one reading, one order (2/2)',
 step(2, r'List the convergents. Each convergent is the fraction cut off after one more term. Keep the last one whose denominator is below $N=21$',
      r'\tfrac01,\ \tfrac11,\ \tfrac56,\ \tfrac{211}{253},\ \tfrac{427}{512}\;\Longrightarrow\;r=6\text{ is the candidate}', f=False, st='', fs=44)
 + step(3, r'Confirm the candidate. No proper divisor of $6$ gives $1$, so the order is exactly $6$',
      r'2^{6}=64=3\cdot21+1\equiv1,\qquad2^{1}\equiv2,\ 2^{2}\equiv4,\ 2^{3}\equiv8', fs=44, st='margin-top:26px')
 + grid('1fr 1fr',
     chk(r'Check: the true fraction is $5/6\approx0.833333$. The reading missed it by $0.00065$, below $\tfrac{1}{2Q}\approx0.00098$, as the bound promises. The reading was never exact and did not need to be'),
     err(r'Stopping at the first small denominator. $\tfrac11$ comes before $\tfrac56$, and $2^{1}=2\not\equiv1$. Keep going while the denominator stays below $N$.'), gap=50, al='center', st='margin-top:28px'),
 r'Notes p. 158, Example 6.8 (steps 2 and 3, check, common error). [inv 6.51]', 156),

slide(S66, 'Four ways a run can fail, all detected for free',
 table(['Failure', 'What goes wrong', 'Repair'],
       [[r'$s=0$', r'the reading says nothing about $r$', r'run the circuit again'],
        [r'$s$ and $r$ share a factor', r'the convergent is a proper divisor of $r$; the check fails', r'run the circuit again'],
        [r'$r$ is odd', r'there is no square root to take', r'choose a different $a$'],
        [r'$a^{r/2}\equiv-1\pmod N$', r'both greatest common divisors come out trivial', r'choose a different $a$']], fs=31)
 + p(r'All four are detected by arithmetic that costs nothing.', fs=32, st='margin-top:26px'),
 r'Notes p. 158, section 6.6 (the paragraph on the four ways a run can fail). [inv 6.44]', 156),

slide(S66, 'A failure that announces itself is not a real problem',
 li(r'For $N=pq$, the probability that the order is even and its half power is not $-1$ is at least a half (stated without proof).', f=False)
 + li(r'So a constant number of attempts suffices. The repetition costs a <b>factor</b>, not an exponent.')
 + li(r'What makes this tolerable: success is <b>checkable</b>. Multiply the candidate factors and see whether they give $N$.')
 + box('Compare', r'In Deutsch–Jozsa or Grover a wrong answer looks exactly like a right one. There the confidence has to come from the analysis instead.', kind='green', st='margin-top:30px', fs=34),
 r'Notes p. 158, the box “A failure that announces itself is not a real problem”. [inv 6.52]', 156),

opener('6.7', S67, ['From the order to the factors', 'Why the gcd works', 'Factoring 35 and 15', 'What it means for cryptography', 'The Shor speedup'],
 'A page of school algebra turns an order into two factors; then factoring written out as a resource claim, and where the superpolynomial speedups live.', 156),

slide(S67, 'The factors, from the order',
 li(r'Suppose the order $r$ of $a$ is even. Then $a^{r}-1\equiv0$, so $N$ divides the product of $a^{r/2}-1$ and $a^{r/2}+1$.', f=False)
 + li(r'Provided $a^{r/2}\not\equiv\pm1$, neither factor is divisible by $N$ on its own. So the prime factors of $N$ must be split between the two.')
 + result(r'\gcd\big(a^{r/2}-1,\,N\big)\quad\text{and}\quad\gcd\big(a^{r/2}+1,\,N\big)', fs=48, st='margin-top:28px')
 + p('the factors, from the order', fs=28, cls='ann', st='margin-top:10px')
 + li(r'Euclid’s algorithm finds a greatest common divisor in about $\log N$ steps. It is the cheapest thing in the whole procedure.', st='margin-top:20px'),
 r'Notes p. 159–160, section 6.7 (first paragraph) and the formula box “the factors, from the order”. [inv 6.53, 6.54]', 157),

slide(S67, 'What the quantum step is for',
 grid('1fr 1fr',
  card('A hard question', [r'“The number $N$ is a product.”']),
  card('An easy question', [r'“These two specific numbers share a factor with $N$.”']), gap=40, al='stretch')
 + li(r'The algebra turns the first question into the second.', st='margin-top:34px')
 + box('The quantum step', r'It exists only to supply the exponent that makes the algebra apply.', kind='green', st='margin-top:28px', fs=36),
 r'Notes p. 159, the text after the formula box “the factors, from the order”. [inv 6.54]', 157),

slide(S67, 'Derivation 6.7: why the gcd gives a factor (1/2)',
 step(1, r'Write a difference of squares. This needs $r$ even, so that $a^{r/2}$ is a whole number. $N$ divides the product',
      r'a^{r}\equiv1\;\Longrightarrow\;\big(a^{r/2}-1\big)\big(a^{r/2}+1\big)=a^{r}-1\equiv0\pmod N', f=False, st='', fs=44)
 + step(2, r'Show that $N$ divides neither factor. If $a^{r/2}\equiv1$, the order would be $r/2$ or less. The second line is the case the procedure has to exclude by checking',
      r'\begin{aligned}a^{r/2}-1\not\equiv0:&\quad r\text{ is the smallest order}\\a^{r/2}+1\not\equiv0:&\quad\text{the condition }a^{r/2}\not\equiv-1\end{aligned}', fs=44, st='margin-top:30px'),
 r'Notes p. 159, Derivation 6.7 “why the gcd gives a factor” (steps 1 and 2). [inv 6.55]', 157),

slide(S67, 'Derivation 6.7: why the gcd gives a factor (2/2)',
 step(3, r'Conclude that the gcd is a proper factor. It is less than $N$, because $N$ does not divide $a^{r/2}-1$. If it were $1$, $N$ would share nothing with $a^{r/2}-1$, so $N$ would divide $a^{r/2}+1$, which step 2 excludes. The same holds for $a^{r/2}+1$',
      r'1<\gcd\big(a^{r/2}-1,\,N\big)<N', f=False, st='', fs=52),
 r'Notes p. 159, Derivation 6.7 “why the gcd gives a factor” (step 3). [inv 6.55]', 157),

slide(S67, 'The five steps of factoring',
 grid('1fr 520px',
  fig('workflow', 1000, 420, 1000, 420, 'The five steps of factoring, the quantum one marked'),
  col(li(r'One step is quantum: finding the order.', f=False),
      li(r'Four of them run on a laptop in microseconds.'),
      li(r'The whole cost of the algorithm is inside the one box that does not.')), gap=40, al='center'),
 r'Notes p. 160, the figure “The five steps, with the quantum one marked”. [inv 6.56]', 157),

slide(S67, 'Example 6.9: factoring 35 (1/2)',
 grid('520px 1fr',
  given(r'$N=35$, $a=2$, and the circuit returns the order $r=12$.', r'the factors the procedure returns.'),
  col(step(1, r'Make the first checks. A shared factor would end the work at once. An even order lets the half power be formed',
           r'\gcd(2,35)=1,\qquad r=12\text{ is even}', f=False, st='', fs=44),
      step(2, r'Form the half power. Reduce modulo $35$ before the check. The result is neither $1$ nor $34$, so both gcds will be proper',
           r'\begin{aligned}2^{6}&=64=1\cdot35+29\equiv29\\29&\not\equiv\pm1\quad(-1\equiv34)\end{aligned}', fs=42, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 160, Example 6.9 (given, find, steps 1 and 2). Same data as site scene m6-shor-ex. [inv 6.57]', 158),

slide(S67, 'Example 6.9: factoring 35 (2/2)',
 step(3, r'Take two gcds. Run Euclid’s algorithm, a few lines each',
      r'\begin{aligned}\gcd(28,35):&\quad35=1\cdot28+7,\ 28=4\cdot7\;\Rightarrow\;7\\\gcd(30,35):&\quad35=1\cdot30+5,\ 30=6\cdot5\;\Rightarrow\;5\end{aligned}', f=False, st='', fs=46)
 + grid('1fr 1fr',
     chk(r'Check: $5\times7=35$'),
     err(r'Using the full power $2^{12}$ instead of the half power. $2^{12}-1=4095=117\times35$, so its gcd with $35$ is $35$ and gives nothing.'), gap=50, al='center', st='margin-top:40px'),
 r'Notes p. 160, Example 6.9 (step 3, check, common error). [inv 6.57]', 158),

slide(S67, 'Example 6.10: fifteen, and the base that fails (1/2)',
 grid('520px 1fr',
  given(r'$N=15$ with $a=2$, and then the same $N$ with $a=14$.', r'the factors in each case.'),
  col(step(1, r'Find the order of $2$. List the powers of $2$ modulo fifteen until one returns',
           r'2^{0},2^{1},2^{2},2^{3},2^{4}\equiv1,2,4,8,1\;\Longrightarrow\;r=4', f=False, st='', fs=42),
      step(2, r'Take the two gcds for $a=2$. The order is even, and $2^{2}=4$ is not $-1$ modulo fifteen',
           r'\begin{aligned}\gcd(4-1,15)&=\gcd(3,15)=3\\\gcd(4+1,15)&=\gcd(5,15)=5\end{aligned}', fs=42, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 160, Example 6.10 (given, find, steps 1 and 2). The same data is on site scene m6-shor15. [inv 6.58]', 158),

slide(S67, 'Example 6.10: fifteen, and the base that fails (2/2)',
 step(3, r'Try $a=14$. The order is even, but the half power is $-1$, so both divisors come out trivial',
      r'14^{2}=196=13\times15+1\;\Longrightarrow\;r=2,\qquad14\equiv-1', f=False, st='', fs=46)
 + grid('1fr 1fr',
     chk(r'Check: $3\times5=15$. And $a=14$ is not a rare accident: of the eight numbers below fifteen coprime to it, two are useless, one because its order is odd and one for the reason above. The procedure has to be ready to discard a base and pick another'),
     err(r'Taking $\gcd(14-1,15)=1$ and $\gcd(14+1,15)=15$ as an answer. Both are trivial, and the base has to be replaced.'), gap=50, al='center', st='margin-top:36px'),
 r'Notes p. 160–161, Example 6.10 (step 3, check, common error). [inv 6.58]', 159),

slide(S67, 'What a small demonstration shows',
 li(r'Fifteen has been factored on hardware many times.', f=False)
 + li(r'The circuits used are almost always simplified using knowledge of the answer. A multiplier built for a known order is not the general circuit.')
 + li(r'A demonstration at this size shows that the pieces fit together.')
 + box('What it is not', r'It is not evidence about what a large number would cost. The difference between the two is about ten orders of magnitude.', kind='red', st='margin-top:30px', fs=36),
 r'Notes p. 161, the box “What a small demonstration shows”. [inv 6.59]', 159),

slide(S67, 'What factoring means for cryptography',
 grid('1fr 1fr 1fr',
  card('RSA', [r'Publishes a modulus $N=pq$ and keeps the factorisation secret. Anyone who can factor $N$ has the private key.']),
  card('Diffie–Hellman, elliptic curves', [r'Rest on the discrete logarithm, which the same machinery solves.']),
  card('Symmetric ciphers, hashes', [r'The best known quantum attack is Grover, a square root. Doubling the key length (for a hash, the output length) restores the margin.']), gap=32, al='stretch')
 + li(r'Their security was never a proof in either case. It is the absence of a known efficient attack at the sizes in use.', st='margin-top:30px')
 + li(r'That is what changed when the attack became known and only the machine was missing.'),
 r'Notes p. 161, section 6.7 (the paragraph on RSA, Diffie–Hellman and symmetric ciphers). [inv 6.53]', 159),

slide(S67, 'The migration deadline is set by the data, not by the machine',
 li(r'Traffic can be recorded today at negligible cost, and decrypted whenever a capable machine exists.', f=False)
 + li(r'So the question for a particular secret is how long it has to hold. A secret that must last twenty years is already exposed.')
 + grid('1fr 1fr',
     card('Post-quantum cryptography', [r'A <b>classical</b> algorithm that runs on ordinary computers.', r'Chosen because it rests on a problem with no known efficient quantum attack.']),
     card('Quantum cryptography', [r'A different subject: distributing keys over physical channels.']), gap=40, al='stretch', st='margin-top:30px'),
 r'Notes p. 161, the box “The migration deadline is set by the data, not by the machine”. [inv 6.60]', 159),
]
