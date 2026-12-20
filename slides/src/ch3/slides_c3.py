"""The slides of the Ch. 3 deck, one list per part. Source: lecture notes, Chapter 3 (pp. 58-83),
notes/src/c3.js. gen.py turns PARTS into part*.body.html."""
from gen import *

S30 = 'Mixed States and Entanglement'
S31 = 'The Density Operator'
S32 = 'Purity and the Ball of States'
S33 = 'Quantum Channels'
S34 = 'Relaxation and Dephasing'
S35 = 'Composite Systems and the Partial Trace'
S36 = 'Separability and the Schmidt Decomposition'
S3E = 'Entropy'
S37 = 'Bell Correlations'
S38 = 'Summary'


def D(tex, fs=40, st='margin:14px 0'):                       # display formula inside a box or card
    return f'<div class="M" style="font-size:{fs}px;{st}">{esc(tex)}</div>'


def err(body, tab='Common error'):                            # red common-error box
    return box(tab, body, kind='red')


COVER = '''<section class="slide cover" data-p="">
 <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">
  <div>
   <p class="cv-eb">EE 5XX &nbsp;•&nbsp; Quantum Computing</p>
   <svg width="200" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 52px"><rect width="200" height="8" fill="#C8102E"/></svg>
   <p class="cv-ch">CHAPTER 3</p>
   <p class="cv-t" style="margin-top:18px">Mixed States<br>and Entanglement</p>
  </div>
  <p class="bignum">3</p>
 </div>
 <div class="cv-band"><p><b>Dr. Huseyin Ugur Yildiz</b> &nbsp;·&nbsp; Lecture notes, Chapter 3 &nbsp;·&nbsp; Module 3 of the course site</p></div>
 <aside>Cover of the Chapter 3 deck.</aside>
</section>
'''

CONTENTS = f'''<section class="slide" data-p="">
 <div class="hd"><div class="crumb"><p>{CRUMB}</p><p class="eb">Contents</p></div><h2>What this chapter covers</h2>{RULE}</div>
 <div class="stage">
  <div class="toc" style="display:grid;grid-template-columns:1fr 1fr;gap:0 70px">
   <div><p><b>3.1</b>The density operator</p><p><b>3.2</b>Purity and the ball of states</p><p><b>3.3</b>Quantum channels</p><p><b>3.4</b>Relaxation and dephasing</p><p><b>3.5</b>Composite systems and the partial trace</p></div>
   <div><p><b>3.6</b>Separability and the Schmidt decomposition</p><p><b>3.7</b>Entropy</p><p><b>3.8</b>Bell correlations</p><p><b>3.9</b>Summary</p></div>
  </div>
 </div>
 <aside>The nine sections of Chapter 3, in the order of the notes.</aside>
</section>
'''

# ---------------------------------------------------------------- part 1: opening and 3.1
P1 = [COVER, CONTENTS,

slide(S30, 'Two situations that break the vector',
 li(r'Chapters 1 and 2 assumed two things without saying so: the system is <b>alone</b>, and its preparation is <b>known exactly</b>. Both fail as soon as a qubit sits beside anything else.', f=False)
 + grid('1fr 1fr',
     card('An unrecorded coin', [r'A device emits $|0\rangle$ half the time and $|1\rangle$ the other half, and nobody records which.', r'This is <b>not</b> $\left(|0\rangle+|1\rangle\right)/\sqrt2$: that superposition gives a certain answer in the $X$ basis, and the device gives a coin there.']),
     card('Half of a pair', [r'Two qubits are in a pure state of the pair.', r'Neither qubit has a vector of its own.']), gap=40, al='stretch', st='margin-top:30px')
 + li(r'One matrix replaces the vector in both cases: the <b>density operator</b>. No new postulate is needed.'),
 'Notes p. 59, the chapter opening (two paragraphs). [inv 3.1]', 58),

opener('3.1', S31, ['Mixtures', 'Coherence', 'Which matrices are states', 'The trace formula', 'Ensembles'],
 'The operator that replaces the state vector, and the three conditions that make a matrix a state.', 58),

slide(S31, 'The density operator',
 grid('1fr 700px',
  col(li(r'For a pure state: the outer product of Chapter 1.', f=False, fs=31),
      li(r'For a preparation that gives $|\psi_{i}\rangle$ with probability $p_{i}$: the weighted sum. The weights are a classical coin, <b>added</b>, not superposed.', fs=31),
      li(r'A superposition of two states is a third state. A mixture of two states is neither, and is not a vector at all.', fs=31),
      li(r'For a qubit, the diagonal entries are the probabilities of a computational-basis reading. The off-diagonal entry is the <b>coherence</b>: the only place a relative phase survives, so the only thing an $X$ or $Y$ reading can see.', fs=31)),
  col(result(r'\begin{aligned}&\rho_{\psi}=|\psi\rangle\langle\psi|\\&\rho=\sum_{i}p_{i}\,|\psi_{i}\rangle\langle\psi_{i}|\\&p_{i}\ge0,\qquad\textstyle\sum_{i}p_{i}=1\end{aligned}', fs=44, st='padding:28px 40px'),
      p(r'the density operator. A global phase cancels: $e^{i\gamma}e^{-i\gamma}=1$, so $\rho$ does not see it.', fs=28, cls='ann', st='margin-top:12px')), gap=56, al='center'),
 'Notes p. 59, section 3.1 and the formula box “the density operator”. The global-phase convention becomes a property of $\\rho$. [inv 3.2, 3.3]', 58),

slide(S31, 'Derivation 3.1: the density matrix of a pure state (1/2)',
 step(1, r'Multiply the column by the row. The bra is the conjugate transpose of the ket, and a column times a row is a matrix with entry $jk$ equal to $c_{j}c_{k}^{*}$',
      r'|\psi\rangle\langle\psi|=\begin{bmatrix}c_{0}\\c_{1}\end{bmatrix}\begin{bmatrix}c_{0}^{*}&c_{1}^{*}\end{bmatrix}=\begin{bmatrix}|c_{0}|^{2}&c_{0}c_{1}^{*}\\c_{1}c_{0}^{*}&|c_{1}|^{2}\end{bmatrix}', f=False, st='', fs=42)
 + step(2, r'Put in the numbers. Take $|\psi\rangle=\tfrac{1}{\sqrt2}(|0\rangle+i|1\rangle)$. Conjugating $c_{1}=i/\sqrt2$ gives $-i/\sqrt2$; that minus sign comes from the conjugation',
      r'\begin{aligned}c_{0}&=\tfrac{1}{\sqrt2},\quad c_{1}=\tfrac{i}{\sqrt2},\quad c_{0}c_{1}^{*}=\tfrac{1}{\sqrt2}\cdot\tfrac{-i}{\sqrt2}=-\tfrac{i}{2}\\\rho&=\tfrac12\begin{bmatrix}1&-i\\i&1\end{bmatrix}\end{aligned}', fs=42, st='margin-top:34px'),
 'Notes p. 59–60, Derivation 3.1 “the density matrix of a pure state” (steps 1 and 2). [inv 3.4]', 58),

slide(S31, 'Derivation 3.1: the density matrix of a pure state (2/2)',
 grid('1fr 620px',
  step(3, r'Check that it is pure. Square the matrix, row by column. The result is $\rho$ again, and $\operatorname{Tr}\rho=\tfrac12+\tfrac12=1$',
       r'\begin{aligned}\rho^{2}&=\tfrac14\begin{bmatrix}1+(-i)(i)&-i-i\\i+i&(i)(-i)+1\end{bmatrix}\\&=\tfrac14\begin{bmatrix}2&-2i\\2i&2\end{bmatrix}=\rho\end{aligned}', f=False, st='', fs=44),
  box('For every pure state', [r'$\rho^{2}=\rho$ and $\operatorname{Tr}\rho=1$.', r'Both hold because $\langle\psi|\psi\rangle=1$:', D(r'\rho^{2}=|\psi\rangle\langle\psi|\psi\rangle\langle\psi|=\rho', 40)], kind='green'), gap=56, al='center'),
 'Notes p. 60, Derivation 3.1 “the density matrix of a pure state” (step 3). [inv 3.4]', 58),

slide(S31, 'Which matrices are physical',
 grid('1fr 640px',
  col(li(r'Not every square matrix is a state. Three conditions are needed, and each protects a probability:', f=False),
      li(r'<b>Hermitian</b>: every expectation value is real.'),
      li(r'<b>Positive</b> ($\rho\succeq0$, no negative eigenvalue): every probability is non-negative.'),
      li(r'<b>Unit trace</b>: the probabilities add to one. Together, the eigenvalues of $\rho$ are a probability distribution.'),
      li(r'For a Hermitian qubit matrix of trace one, positivity becomes one inequality on the coherence. It is “the determinant is not negative”, and it is physics: a nearly certain qubit is nearly incoherent.')),
  col(result(r'\rho=\rho^{\dagger},\qquad\rho\succeq0,\qquad\operatorname{Tr}\rho=1', fs=38, st='padding:24px 28px'),
      p('which matrices are physical', fs=28, cls='ann', st='margin-top:10px'),
      result(r'|\rho_{01}|^{2}\le\rho_{00}\,\rho_{11}', fs=46, st='margin-top:30px;padding:22px 34px'),
      p('one qubit', fs=28, cls='ann', st='margin-top:10px')), gap=56, al='center'),
 'Notes p. 60, the paragraph and the formula box “which matrices are physical”. [inv 3.5]', 59),

slide(S31, 'Derivation 3.1: positivity of a qubit matrix (1/2)',
 step(1, r'Write a Hermitian matrix of trace one. Hermitian puts $c^{*}$ below the diagonal; trace one fixes the second diagonal entry. Positivity is the only test left',
      r'M=\begin{bmatrix}p&c\\c^{*}&1-p\end{bmatrix},\qquad\det M=p(1-p)-|c|^{2}', f=False, st='', fs=44)
 + step(2, r'Find the two eigenvalues. For a two-by-two matrix the characteristic polynomial is $\lambda^{2}-(\operatorname{Tr}M)\lambda+\det M$, and here $\operatorname{Tr}M=1$',
      r'\lambda^{2}-\lambda+\det M=0\;\Longrightarrow\;\lambda=\tfrac12\pm\sqrt{\tfrac14-\det M}', fs=44, st='margin-top:40px'),
 'Notes p. 60–61, Derivation 3.1 “positivity of a qubit matrix” (steps 1 and 2). [inv 3.6]', 59),

slide(S31, 'Derivation 3.1: positivity of a qubit matrix (2/2)',
 step(3, r'Ask for the smaller eigenvalue to be non-negative. The larger one is never the problem, so the test is on $\lambda_{-}$',
      r'\lambda_{-}\ge0\iff\sqrt{\tfrac14-\det M}\le\tfrac12\iff\det M\ge0\iff|c|^{2}\le p(1-p)', f=False, st='', fs=42)
 + grid('1fr 560px',
     step(4, r'Apply it to a matrix that fails. Take $p=0.5$ and $c=0.8$. Then $\det M=0.25-0.64=-0.39$, and the negative eigenvalue is the failure',
          r'\lambda=0.5\pm\sqrt{0.64}=1.3,\;-0.3', st='', fs=44),
     err(r'Stopping after Hermitian and trace one. This matrix passes both and is still not a state.', tab='The trap'), gap=50, al='center', st='margin-top:40px'),
 'Notes p. 61, Derivation 3.1 “positivity of a qubit matrix” (steps 3 and 4). [inv 3.6]', 59),

slide(S31, 'The physical region, drawn',
 grid('660px 1fr',
  fig('physical', 624, 451, 624, 451, 'The physical region of one-qubit matrices with a real coherence'),
  col(li(r'Every one-qubit matrix $\begin{bmatrix}p&c\\c&1-p\end{bmatrix}$ with a real coherence $c$, drawn as a point at height $|c|$: $c$ and $-c$ give the same point.', f=False),
      li(r'The shaded half disc is the physical region, $c^{2}\le p(1-p)$. The curve is its edge, where the matrix is <b>pure</b>.'),
      li(r'The upper point is the matrix of Step 4: $p=0.5$, $c=0.8$. It is Hermitian and has trace one, and it is still not a state.')), gap=60, al='center'),
 'Notes p. 61, the figure “Every one-qubit matrix with a real coherence, drawn as a point”. The marked failing point is the matrix of Step 4. [inv 3.7]', 60),

slide(S31, 'Two tests are not three',
 li(r'Hermitian with unit trace is easy to arrange, and means nothing on its own.', f=False)
 + li(r'<b>Positivity</b> is the condition that actually restricts, and it is the one that gets skipped.')
 + li(r'A matrix estimated from noisy measured data very often fails it by a small amount. Such an estimate has to be corrected back onto the physical set before it describes a state.')
 + box('What to report', r'A reported state with a negative eigenvalue is a report that has not finished.', kind='red', st='margin-top:34px', fs=36),
 'Notes p. 62, the box “Two tests are not three”. [inv 3.8]', 60),

slide(S31, 'Every prediction, from one trace',
 grid('1fr 660px',
  col(li(r'The same formula covers pure and mixed states, with no change of case.', f=False),
      li(r'That it agrees with the average over branches is a <b>calculation</b>, not a definition. The derivation that follows does it: the quantum average inside each branch, then the classical average over branches.'),
      li(r'So $\rho$ carries exactly what is needed to predict every measurement on the system, and nothing else.'),
      li(r'It is not a shorthand for a longer story about which state was “really” made. It is the complete answer to every question about the system alone.')),
  col(result(r'\begin{aligned}\langle A\rangle&=\operatorname{Tr}\left(\rho A\right)\\p(m)&=\operatorname{Tr}\left(\rho E_{m}\right)\end{aligned}', fs=48, st='padding:30px 40px'),
      p(r'every prediction, from one trace. $E_{m}$ are the effects of a POVM (Chapter 2).', fs=28, cls='ann', st='margin-top:12px')), gap=56, al='center'),
 'Notes p. 62, the paragraph and the formula box “every prediction, from one trace”. [inv 3.9]', 61),

slide(S31, 'Derivation 3.1: the trace formula for a mean (1/2)',
 step(1, r'The trace of an outer product. Write the trace in a basis. The two factors are numbers, so swap them; then use completeness, $\sum_{k}|k\rangle\langle k|=I$',
      r'\operatorname{Tr}\left(|u\rangle\langle v|\right)=\sum_{k}\langle k|u\rangle\langle v|k\rangle=\langle v|\Big(\sum_{k}|k\rangle\langle k|\Big)|u\rangle=\langle v|u\rangle', f=False, st='', fs=40)
 + step(2, r'Apply it to a mixture. In Step 1 take $|u\rangle=|\psi\rangle$ and $\langle v|=\langle\psi|A$. The trace is linear, so the weights $p_{i}$ come outside',
      r'\begin{aligned}\operatorname{Tr}\left(|\psi\rangle\langle\psi|A\right)&=\langle\psi|A|\psi\rangle\\\operatorname{Tr}(\rho A)&=\sum_{i}p_{i}\operatorname{Tr}\left(|\psi_{i}\rangle\langle\psi_{i}|A\right)=\sum_{i}p_{i}\langle\psi_{i}|A|\psi_{i}\rangle\end{aligned}', fs=40, st='margin-top:36px'),
 'Notes p. 62, Derivation 3.1 “the trace formula for a mean” (steps 1 and 2). [inv 3.10]', 61),

slide(S31, 'Derivation 3.1: the trace formula for a mean (2/2)',
 step(3, r'An example by matrices. Take $\rho=\tfrac12|0\rangle\langle0|+\tfrac12|{+}\rangle\langle{+}|$. $Z$ on the right changes the sign of the second column; $X$ on the right swaps the two columns. The mean is the sum of the diagonal of each product',
      r'\begin{aligned}\rho&=\begin{bmatrix}0.75&0.25\\0.25&0.25\end{bmatrix}\\\rho Z&=\begin{bmatrix}0.75&-0.25\\0.25&-0.25\end{bmatrix},\quad\langle Z\rangle=0.75-0.25=0.5\\\rho X&=\begin{bmatrix}0.25&0.75\\0.25&0.25\end{bmatrix},\quad\langle X\rangle=0.25+0.25=0.5\end{aligned}', f=False, st='', fs=36)
 + step(4, r'Check by branches, with no matrix multiplied: $|0\rangle$ gives $\langle Z\rangle=1$ and $|{+}\rangle$ gives $\langle Z\rangle=0$',
      r'\langle Z\rangle=\tfrac12(1)+\tfrac12(0)=0.5', fs=40, st='margin-top:26px'),
 'Notes p. 62–63, Derivation 3.1 “the trace formula for a mean” (steps 3 and 4). [inv 3.10]', 61),

slide(S31, 'Example 3.1: one matrix, three preparations (1/3)',
 grid('560px 1fr',
  given(r'Device A emits $|{+}\rangle$ or $|{-}\rangle$, device B emits $|0\rangle$ or $|1\rangle$, device C emits $|{+}i\rangle$ or $|{-}i\rangle$; each with probability $\tfrac12$.', r'the density matrix of each device, and whether any measurement separates them.'),
  step(1, r'Write each outer product. Use entry $jk=c_{j}c_{k}^{*}$ from Derivation 3.1. For $|{+}i\rangle=\tfrac{1}{\sqrt2}(1,\,i)$ the top-right entry is $\tfrac{1}{\sqrt2}\cdot\tfrac{-i}{\sqrt2}=-\tfrac{i}{2}$',
       r'\begin{aligned}|{\pm}\rangle\langle{\pm}|&=\tfrac12\begin{bmatrix}1&\pm1\\\pm1&1\end{bmatrix}\\|{\pm}i\rangle\langle{\pm}i|&=\tfrac12\begin{bmatrix}1&\mp i\\\pm i&1\end{bmatrix}\end{aligned}', f=False, st='', fs=42), gap=56, al='center'),
 'Notes p. 63, Example 3.1 (given, find, step 1). Same data as site scenes m3-ensemble and m3-ensemble-b. [inv 3.11]', 62),

slide(S31, 'Example 3.1: one matrix, three preparations (2/3)',
 step(2, r'Average the $X$-basis pair (device A). Each weight is $\tfrac12$ and each matrix carries another $\tfrac12$. Inside that $\tfrac12$ the off-diagonal entries are $+1$ and $-1$, and they cancel',
      r'\tfrac12\left(|{+}\rangle\langle{+}|+|{-}\rangle\langle{-}|\right)=\tfrac14\begin{bmatrix}1+1&1-1\\1-1&1+1\end{bmatrix}=\tfrac12 I', f=False, st='', fs=44)
 + step(3, r'Average the $Y$-basis pair (device C). The same cancellation happens, with $\pm i$ in place of $\pm1$',
      r'\tfrac12\left(|{+}i\rangle\langle{+}i|+|{-}i\rangle\langle{-}i|\right)=\tfrac14\begin{bmatrix}2&-i+i\\i-i&2\end{bmatrix}=\tfrac12 I', fs=44, st='margin-top:40px'),
 'Notes p. 63, Example 3.1 (steps 2 and 3). [inv 3.11]', 62),

slide(S31, 'Example 3.1: one matrix, three preparations (3/3)',
 step(4, r'Compare the three. Device B has no off-diagonal entries to cancel. All three matrices are equal, and every prediction is $\operatorname{Tr}(\rho E)$: every probability of every measurement agrees, on any number of independently prepared copies',
      r'\tfrac12\left(|0\rangle\langle0|+|1\rangle\langle1|\right)=\tfrac12 I', f=False, st='', fs=44)
 + grid('1fr 1fr',
     step('✓', r'Check: try $X$ on device A. It emits $X$ eigenstates, but which one is a fair coin, so the $X$ reading is a coin as well, exactly as for device B', st=''),
     err([r'Adding the two kets instead of the two matrices:', D(r'\tfrac{1}{\sqrt2}\left(|{+}\rangle+|{-}\rangle\right)=|0\rangle', 38), r'That is a pure state. A mixture is not a vector at all.']), gap=50, al='center', st='margin-top:40px'),
 'Notes p. 63–64, Example 3.1 (step 4, check, common error). [inv 3.11]', 62),

slide(S31, 'Where this is misread',
 li(r'“The qubit really was in $|0\rangle$ or $|1\rangle$; we just do not know which” is a <b>story</b>, not a fact.', f=False)
 + li(r'Device A shows that the story is not forced: the same matrix comes from $|{+}\rangle$ and $|{-}\rangle$.')
 + li(r'Nothing in the mathematics picks a preferred decomposition, and no experiment does either.')
 + box('The rule', r'The matrix is the physics. The ensemble behind it is a description of a laboratory.', kind='green', st='margin-top:34px', fs=36),
 'Notes p. 64, the box “Where this is misread”. [inv 3.12]', 62),
]

# ---------------------------------------------------------------- part 2: 3.2 and 3.3
P2 = [
opener('3.2', S32, ['Purity', 'Its two bounds', 'The Bloch vector', 'The ball of states'],
 'One number that says how mixed a state is, and a complete picture of every qubit state.', 63),

slide(S32, 'Purity',
 grid('1fr 640px',
  col(li(r'The most useful single number about a density operator: the trace of its square.', f=False),
      li(r'It is $1$ exactly for pure states, where $\rho^{2}=\rho$ and the rank is one. It is $1/d$ for the maximally mixed state $I/d$.'),
      li(r'It needs no diagonalisation: it is the sum of the squared moduli of all the entries.'),
      li(r'Purity says <b>how</b> mixed, not <b>which</b> state; only its minimum fixes the state, $I/d$. For a qubit, the trace and the purity fix the two eigenvalues but say nothing about the eigenbasis: one number cannot fix the three real parameters of a qubit state.')),
  col(result(r'\begin{aligned}&\gamma=\operatorname{Tr}\left(\rho^{2}\right)=\sum_{k}\lambda_{k}^{2}\\&\frac1d\le\gamma\le1\end{aligned}', fs=48, st='padding:28px 40px'),
      p(r'purity. $\lambda_{k}$ are the eigenvalues of $\rho$; $d$ is the dimension.', fs=28, cls='ann', st='margin-top:12px')), gap=56, al='center'),
 'Notes p. 64, section 3.2 and the formula box “purity”. [inv 3.13, 3.14]', 63),

slide(S32, 'Derivation 3.2: the entry formula and the two bounds (1/2)',
 step(1, r'Write the trace of the square. Entry $jj$ of $\rho^{2}$ is $\sum_{k}\rho_{jk}\rho_{kj}$. Since $\rho$ is Hermitian, $\rho_{kj}=\rho_{jk}^{*}$, so each product is a squared modulus',
      r'\operatorname{Tr}\left(\rho^{2}\right)=\sum_{j}\sum_{k}\rho_{jk}\,\rho_{kj}=\sum_{j,k}|\rho_{jk}|^{2}', f=False, st='', fs=44)
 + step(2, r'The upper bound. In the eigenbasis $\rho^{2}$ has entries $\lambda_{k}^{2}$. Each $\lambda_{k}$ is a probability, so $\lambda_{k}^{2}\le\lambda_{k}$. Equality needs every $\lambda_{k}$ to be $0$ or $1$: a pure state',
      r'0\le\lambda_{k}\le1\;\Longrightarrow\;\gamma=\sum_{k}\lambda_{k}^{2}\le\sum_{k}\lambda_{k}=1', fs=44, st='margin-top:40px'),
 'Notes p. 64, Derivation 3.2 “the entry formula and the two bounds” (steps 1 and 2). [inv 3.15]', 63),

slide(S32, 'Derivation 3.2: the entry formula and the two bounds (2/2)',
 step(3, r'The lower bound. Use the Cauchy–Schwarz inequality for the vector of ones and the vector of eigenvalues. Equality needs the two vectors to be parallel, so every $\lambda_{k}=1/d$: the state $I/d$',
      r'1=\Big(\sum_{k=1}^{d}1\cdot\lambda_{k}\Big)^{2}\le d\sum_{k}\lambda_{k}^{2}\;\Longrightarrow\;\gamma\ge\frac1d', f=False, st='', fs=46)
 + grid('1fr 1fr',
     card('Upper end: $\\gamma=1$', [r'One eigenvalue is $1$, the rest $0$.', r'A pure state.']),
     card('Lower end: $\\gamma=1/d$', [r'All eigenvalues equal $1/d$.', r'The maximally mixed state $I/d$; for a qubit, $\gamma=\tfrac12$.']), gap=40, al='stretch', st='margin-top:44px'),
 'Notes p. 65, Derivation 3.2 “the entry formula and the two bounds” (step 3). [inv 3.15]', 63),

slide(S32, 'A qubit state as a vector',
 grid('1fr 560px',
  col(li(r'For a qubit there is a complete picture. The three Pauli means of Chapter 2, collected into a vector $\mathbf{r}$, are not a summary of the state: they <b>are</b> the state.', f=False),
      li(r'Reason: $I,X,Y,Z$ span every two-by-two matrix, and the trace condition fixes the coefficient of $I$.'),
      li(r'Positivity is now one statement, $|\mathbf{r}|\le1$. The qubit states form a <b>solid ball</b>: pure states on the surface, mixed states inside, $I/2$ at the centre.'),
      li(r'Chapter 4 draws the whole sphere and names its two angles. Here only the length matters.')),
  col(result(r'\begin{aligned}\rho&=\tfrac12\left(I+\mathbf{r}\cdot\boldsymbol\sigma\right)\\r_{a}&=\operatorname{Tr}\left(\rho\,\sigma_{a}\right)\\\lambda_{\pm}&=\tfrac12\left(1\pm|\mathbf{r}|\right)\\\operatorname{Tr}\rho^{2}&=\tfrac12\left(1+|\mathbf{r}|^{2}\right)\end{aligned}', fs=42, st='padding:24px 40px'),
      p(r'a qubit state as a vector. $\mathbf{r}\cdot\boldsymbol\sigma=r_{x}X+r_{y}Y+r_{z}Z$.', fs=28, cls='ann', st='margin-top:12px')), gap=50, al='center'),
 'Notes p. 65, the paragraph and the formula box “a qubit state as a vector”. [inv 3.16]', 64),

slide(S32, 'Derivation 3.2: purity and eigenvalues from the Bloch vector (1/2)',
 step(1, r'Write the Pauli form as a matrix. Add the four matrices entry by entry: $X$ fills the off-diagonal with $r_{x}$, $Y$ with $\mp ir_{y}$, and $Z$ the diagonal with $\pm r_{z}$',
      r'\rho=\tfrac12\left(I+r_{x}X+r_{y}Y+r_{z}Z\right)=\tfrac12\begin{bmatrix}1+r_{z}&r_{x}-ir_{y}\\r_{x}+ir_{y}&1-r_{z}\end{bmatrix}', f=False, st='', fs=42)
 + step(2, r'The purity. Use the purity as the sum of $|\rho_{jk}|^{2}$. Inside the factor $\tfrac12$ each off-diagonal entry is $r_{x}\mp ir_{y}$, with $|r_{x}\mp ir_{y}|^{2}=r_{x}^{2}+r_{y}^{2}$, and the cross terms $\pm2r_{z}$ cancel',
      r'\begin{aligned}\operatorname{Tr}\rho^{2}&=\tfrac14\left[(1+r_{z})^{2}+(1-r_{z})^{2}+2(r_{x}^{2}+r_{y}^{2})\right]\\&=\tfrac14\left[2+2|\mathbf{r}|^{2}\right]=\tfrac12\left(1+|\mathbf{r}|^{2}\right)\end{aligned}', fs=42, st='margin-top:34px'),
 'Notes p. 65, Derivation 3.2 “purity and eigenvalues from the Bloch vector” (steps 1 and 2). [inv 3.17]', 64),

slide(S32, 'Derivation 3.2: purity and eigenvalues from the Bloch vector (2/2)',
 step(3, r'The eigenvalues. The determinant is $\tfrac14\left[(1-r_{z}^{2})-(r_{x}^{2}+r_{y}^{2})\right]$. Put it into the eigenvalue formula from the positivity derivation of section 3.1',
      r'\begin{aligned}\det\rho&=\tfrac14\left(1-|\mathbf{r}|^{2}\right)\\\lambda&=\tfrac12\pm\sqrt{\tfrac14-\det\rho}=\tfrac12\pm\sqrt{\tfrac14|\mathbf{r}|^{2}}=\tfrac12\left(1\pm|\mathbf{r}|\right)\end{aligned}', f=False, st='', fs=44)
 + box('Why the rim is the edge', r'At $|\mathbf{r}|=1$ the smaller eigenvalue reaches $0$. Beyond it, $\lambda_{-}<0$ and the matrix is not a state.', kind='green', st='margin-top:40px', fs=34),
 'Notes p. 65, Derivation 3.2 “purity and eigenvalues from the Bloch vector” (step 3). [inv 3.17]', 64),

slide(S32, 'The ball of qubit states',
 grid('640px 1fr',
  fig('ball', 626, 605, 626, 605, 'A cross-section through the ball of qubit states'),
  col(li(r'A flat cross-section through the ball, in the $x$–$z$ plane, drawn to one scale on both axes.', f=False),
      li(r'A pure state reaches the rim. A mixed one falls short. $I/2$ sits at the centre, with no direction at all.'),
      err(r'$\left(|0\rangle+|1\rangle\right)/\sqrt2$ is $|{+}\rangle$, a pure state on the rim. The centre is the <b>mixture</b> of $|0\rangle$ and $|1\rangle$, a different object. Adding vectors and adding matrices are two different operations.', tab='The centre is a mixture, not a superposition')), gap=56, al='center'),
 'Notes p. 66, the figure “A flat cross-section through the ball of qubit states” and the box “The centre is not half way between $|0\\rangle$ and $|1\\rangle$”. [inv 3.18, 3.19]', 65),

opener('3.3', S33, ['Kraus form', 'Bit flip', 'Amplitude damping', 'Dephasing', 'Basis dependence'],
 'How an open system evolves: a unitary on a larger system, with part of the result never looked at.', 65),

slide(S33, 'A channel in Kraus form',
 grid('1fr 640px',
  col(li(r'A closed system evolves by a unitary. A qubit on a chip is not closed: its evolution is a <b>quantum channel</b>.', f=False, fs=30),
      li(r'Every channel can be written in one shape, the <b>Kraus form</b>. The second condition keeps the trace at one. A unitary is the one-term case.', fs=30),
      li(r'The form is general: couple the system to an environment, run one unitary on the pair, then ignore the environment. Every channel arises that way.', fs=30),
      li(r'Nothing was weakened: the whole is still closed and unitary. The map on $\rho$ is non-unitary only because part of the result is never looked at.', fs=30),
      li(r'Two different sets of Kraus operators can describe the same channel. The operators are not unique; the map is.', fs=30)),
  col(result(r'\begin{aligned}&\mathcal{E}(\rho)=\sum_{k}K_{k}\,\rho\,K_{k}^{\dagger}\\&\sum_{k}K_{k}^{\dagger}K_{k}=I\end{aligned}', fs=48, st='padding:30px 40px'),
      p('a channel in Kraus form', fs=28, cls='ann', st='margin-top:12px')), gap=56, al='center'),
 'Notes p. 66, section 3.3 and the formula box “a channel in Kraus form”. The existence of a Kraus form and its non-uniqueness are stated without proof, as in the notes. [inv 3.20, 3.21]', 65),

slide(S33, 'Derivation 3.3: the trace is kept, and a bit flip (1/2)',
 step(1, r'The trace is kept. The trace is linear, and a product inside a trace may be rotated: $\operatorname{Tr}(ABC)=\operatorname{Tr}(CAB)$. The completeness condition then turns the sum into $I$',
      r'\begin{aligned}\operatorname{Tr}\mathcal{E}(\rho)&=\sum_{k}\operatorname{Tr}\left(K_{k}\rho K_{k}^{\dagger}\right)=\sum_{k}\operatorname{Tr}\left(K_{k}^{\dagger}K_{k}\rho\right)\\&=\operatorname{Tr}\Big(\big(\textstyle\sum_{k}K_{k}^{\dagger}K_{k}\big)\rho\Big)=\operatorname{Tr}\rho=1\end{aligned}', f=False, st='', fs=40)
 + step(2, r'Define the <b>bit-flip</b> channel: apply $X$ with probability $p$, do nothing otherwise. $X^{\dagger}X=I$, so the two terms add to the identity',
      r'K_{0}=\sqrt{1-p}\,I,\quad K_{1}=\sqrt{p}\,X,\qquad K_{0}^{\dagger}K_{0}+K_{1}^{\dagger}K_{1}=(1-p)\,I+p\,I=I', fs=40, st='margin-top:36px'),
 'Notes p. 67, Derivation 3.3 “the trace is kept, and a bit flip term by term” (steps 1 and 2). [inv 3.22]', 66),

slide(S33, 'Derivation 3.3: the trace is kept, and a bit flip (2/2)',
 step(3, r'Apply it to the ground state, term by term. Take $\rho=|0\rangle\langle0|$ and $p=\tfrac14$, so $K_{0}=\sqrt{3/4}\,I$ and $K_{1}=\sqrt{1/4}\,X$. Each square root appears twice, once on each side, so it gives the weight itself',
      r'\begin{aligned}K_{0}\rho K_{0}^{\dagger}&=\tfrac34\,|0\rangle\langle0|\\K_{1}\rho K_{1}^{\dagger}&=\tfrac14\,X|0\rangle\langle0|X=\tfrac14\,|1\rangle\langle1|\end{aligned}', f=False, st='', fs=44)
 + step(4, r'Add the branches. A pure input has become a mixture. The trace is one, as Step 1 promised',
      r'\mathcal{E}(\rho)=\begin{bmatrix}\tfrac34&0\\0&\tfrac14\end{bmatrix},\qquad\operatorname{Tr}\mathcal{E}(\rho)=\tfrac34+\tfrac14=1', fs=44, st='margin-top:36px'),
 'Notes p. 67, Derivation 3.3 “the trace is kept, and a bit flip term by term” (steps 3 and 4). [inv 3.22]', 66),

slide(S33, 'Amplitude damping',
 grid('1fr 740px',
  col(li(r'Two elementary qubit channels carry almost all of the practice.', f=False, fs=31),
      li(r'<b>Amplitude damping</b>: a qubit in its upper level emits and falls to the lower one. $\gamma$ is the probability that the emission happens.', fs=31),
      li(r'$K_{1}$ is not a matrix any unitary could be: $K_{1}|1\rangle=\sqrt{\gamma}\,|0\rangle$ and $K_{1}|0\rangle=0$. It is the branch in which a photon was emitted, and that branch cannot be reversed: the photon is gone.', fs=31),
      li(r'The two branches together keep the trace. At $\gamma=1$ every state becomes $|0\rangle$: the model of relaxation towards a cold equilibrium.', fs=31)),
  col(result(r'\begin{aligned}K_{0}&=\begin{bmatrix}1&0\\0&\sqrt{1-\gamma}\end{bmatrix}\\K_{1}&=\begin{bmatrix}0&\sqrt{\gamma}\\0&0\end{bmatrix}\\\rho_{11}&\mapsto(1-\gamma)\,\rho_{11}\\\rho_{01}&\mapsto\sqrt{1-\gamma}\,\rho_{01}\end{aligned}', fs=38, st='padding:24px 30px'),
      p('amplitude damping', fs=28, cls='ann', st='margin-top:12px')), gap=50, al='center'),
 'Notes p. 67, the paragraph on the two elementary channels and the formula box “amplitude damping”. [inv 3.23]', 66),

slide(S33, 'Derivation 3.3: amplitude damping entry by entry (1/2)',
 step(1, r'The term that keeps the qubit. $K_{0}=\operatorname{diag}(1,\sqrt{1-\gamma})$ is diagonal, so entry $jk$ is multiplied by $d_{j}d_{k}$. The upper level appears twice in $\rho_{11}$ and once in $\rho_{01}$',
      r'K_{0}\rho K_{0}^{\dagger}=\begin{bmatrix}\rho_{00}&\sqrt{1-\gamma}\,\rho_{01}\\\sqrt{1-\gamma}\,\rho_{10}&(1-\gamma)\,\rho_{11}\end{bmatrix}', f=False, st='', fs=44)
 + step(2, r'The term that emits. $K_{1}=\sqrt{\gamma}\,|0\rangle\langle1|$ takes the upper level to the lower one, and $\langle1|\rho|1\rangle=\rho_{11}$ is a number',
      r'K_{1}\rho K_{1}^{\dagger}=\gamma\,|0\rangle\langle1|\rho|1\rangle\langle0|=\gamma\,\rho_{11}\,|0\rangle\langle0|', fs=44, st='margin-top:40px'),
 'Notes p. 68, Derivation 3.3 “amplitude damping entry by entry” (steps 1 and 2). [inv 3.24]', 67),

slide(S33, 'Derivation 3.3: amplitude damping entry by entry (2/2)',
 step(3, r'Add the two terms. The population $\gamma\rho_{11}$ leaves the upper level and arrives in the lower one, so the trace is kept. The coherence only shrinks',
      r'\mathcal{E}(\rho)=\begin{bmatrix}\rho_{00}+\gamma\rho_{11}&\sqrt{1-\gamma}\,\rho_{01}\\\sqrt{1-\gamma}\,\rho_{10}&(1-\gamma)\,\rho_{11}\end{bmatrix}', f=False, st='', fs=48)
 + grid('1fr 1fr',
     card('Population', [r'Falls by the factor $1-\gamma$.', r'What leaves $\rho_{11}$ arrives in $\rho_{00}$.']),
     card('Coherence', [r'Falls by the factor $\sqrt{1-\gamma}$.', r'One factor of the amplitude, so a square root.']), gap=40, al='stretch', st='margin-top:44px'),
 'Notes p. 68, Derivation 3.3 “amplitude damping entry by entry” (step 3). [inv 3.24]', 67),

slide(S33, 'Example 3.2: damping a superposition (1/2)',
 grid('500px 1fr',
  given(r'$|{+}\rangle$ goes through amplitude damping with $\gamma=\tfrac12$.', r'the output density matrix and its purity.'),
  col(step(1, r'Write the input and the map. Every entry of $|{+}\rangle\langle{+}|$ is $\tfrac12$; the map on each entry is the one just derived',
           r'\begin{aligned}\rho&=\tfrac12\begin{bmatrix}1&1\\1&1\end{bmatrix}\\\rho_{00}&\to\rho_{00}+\gamma\rho_{11},\quad\rho_{11}\to(1-\gamma)\rho_{11}\\\rho_{01}&\to\sqrt{1-\gamma}\,\rho_{01}\end{aligned}', f=False, st='', fs=38),
      step(2, r'Put in the numbers with $\gamma=\tfrac12$. The trace is $0.75+0.25=1$, so no probability was lost',
           r'\begin{aligned}\rho_{00}&=\tfrac12+\tfrac12\cdot\tfrac12=0.75,\qquad\rho_{11}=\tfrac12\cdot\tfrac12=0.25\\\rho_{01}&=\sqrt{0.5}\cdot\tfrac12=\tfrac{\sqrt2}{4}\approx0.354\end{aligned}', st='margin-top:30px', fs=38)), gap=50, al='center'),
 'Notes p. 68, Example 3.2 (given, find, steps 1 and 2). Same data as site scene m3-damp-ex. [inv 3.25]', 67),

slide(S33, 'Example 3.2: damping a superposition (2/2)',
 step(3, r'The purity. Add $|\rho_{jk}|^{2}$ over all four entries; the coherence appears twice',
      r'\begin{aligned}\operatorname{Tr}\rho_{\mathrm{out}}^{2}&=0.75^{2}+0.25^{2}+2\left(\tfrac{\sqrt2}{4}\right)^{2}\\&=0.5625+0.0625+0.25=0.875\end{aligned}', f=False, st='', fs=46)
 + grid('1fr 1fr',
     step('✓', r'Check: the purity is below one, so the output is mixed. The state has moved inside the ball and towards $|0\rangle$, where all the population ends up at $\gamma=1$', st=''),
     err(r'Multiplying the coherence by $1-\gamma$, like the population. That gives $\rho_{01}=0.25$ and a purity of $0.75$. The coherence carries one factor of the amplitude, so it takes the square root.'), gap=50, al='center', st='margin-top:40px'),
 'Notes p. 68–69, Example 3.2 (step 3, check, common error). [inv 3.25]', 68),

slide(S33, 'The phase-flip channel',
 grid('1fr 660px',
  col(li(r'<b>Dephasing</b>, in its phase-flip form: apply $Z$ with probability $p$, do nothing otherwise.', f=False),
      li(r'At $p=\tfrac12$ the coherence is gone and only the diagonal part is left. That is the unrecorded measurement Chapter 2 promised: measure $Z$ and throw the result away. No new postulate was needed.'),
      li(r'At $p=1$ the channel is the gate $Z$, and nothing has been lost. The destruction is greatest in the <b>middle</b>, not at the end.')),
  col(result(r'\begin{aligned}&\mathcal{E}_{Z}(\rho)=(1-p)\,\rho+p\,Z\rho Z\\&\rho_{00},\,\rho_{11}\ \text{unchanged}\\&\rho_{01}\mapsto(1-2p)\,\rho_{01}\end{aligned}', fs=42, st='padding:28px 36px'),
      p('the phase-flip channel', fs=28, cls='ann', st='margin-top:12px')), gap=50, al='center'),
 'Notes p. 69, the formula box “the phase-flip channel” and the text after it. [inv 3.26]', 68),

slide(S33, 'Derivation 3.3: dephasing entry by entry',
 step(1, r'What $Z$ does on both sides. $Z=\operatorname{diag}(1,-1)$, so entry $jk$ is multiplied by $z_{j}z_{k}$: $(\pm1)^{2}=1$ on the diagonal, $(1)(-1)=-1$ off it',
      r'Z\rho Z=\begin{bmatrix}\rho_{00}&-\rho_{01}\\-\rho_{10}&\rho_{11}\end{bmatrix}', f=False, st='', fs=40)
 + step(2, r'Mix the two branches. The diagonal gets $(1-p)+p=1$; the off-diagonal gets $(1-p)-p=1-2p$',
      r'(1-p)\rho+pZ\rho Z=\begin{bmatrix}\rho_{00}&(1-2p)\,\rho_{01}\\(1-2p)\,\rho_{10}&\rho_{11}\end{bmatrix}', fs=40)
 + step(3, r'At one half. $|0\rangle\langle0|\rho|0\rangle\langle0|=\rho_{00}|0\rangle\langle0|$, and the same for $1$. So this is a $Z$ measurement whose result nobody reads',
      r'p=\tfrac12:\quad\begin{bmatrix}\rho_{00}&0\\0&\rho_{11}\end{bmatrix}=|0\rangle\langle0|\rho|0\rangle\langle0|+|1\rangle\langle1|\rho|1\rangle\langle1|', fs=40),
 'Notes p. 69, Derivation 3.3 “dephasing entry by entry”. [inv 3.27]', 68),

slide(S33, 'The two channels on |+⟩, drawn',
 grid('1fr 1fr',
  col(fig('damping', 700, 470, 700, 470, 'Population and coherence of |+> under amplitude damping'),
      p(r'<b>Amplitude damping.</b> The population falls by the factor $1-\gamma$, the coherence by $\sqrt{1-\gamma}$. At every partial damping more coherence is left than population.', fs=28, f=False, st='margin-top:8px')),
  col(fig('dephasing', 700, 470, 700, 470, 'Population and coherence of |+> under the phase-flip channel'),
      p(r'<b>Phase flip.</b> The populations are a flat line at one half for every $p$. Only the coherence moves, and it carries every interference effect in this course.', fs=28, f=False, st='margin-top:8px')), gap=60, al='start'),
 'Notes p. 70, the two figures of the upper population and the coherence of $|{+}\\rangle$ under amplitude damping and under the phase-flip channel. [inv 3.28, 3.29]', 69),

slide(S33, 'Decoherence is basis-dependent',
 li(r'The phase-flip channel destroys coherence <b>in the $Z$ basis</b>.', f=False)
 + li(r'It does nothing at all to a state already diagonal there: a qubit in $|0\rangle$ is untouched by any amount of dephasing.')
 + li(r'“The environment destroys superpositions” is true only once the basis is named.')
 + box('Often misstated', r'Naming the basis is what the engineering of a qubit is about.', kind='red', st='margin-top:34px', fs=36),
 'Notes p. 70, the box “Decoherence is basis-dependent and often misstated”. [inv 3.30]', 69),
]

# ---------------------------------------------------------------- part 3: 3.4 and 3.5
P3 = [
opener('3.4', S34, ['T1 and T2', 'The rate formula', 'T2 ≤ 2T1', 'T2 and T2*'],
 'The two channels applied continuously give two exponentials with two time constants.', 69),

slide(S34, 'The two decays',
 grid('1fr 740px',
  col(li(r'Applied continuously, the two channels give two exponentials. $T_{1}$ is how long a <b>population</b> survives; $T_{2}$ is how long a <b>relative phase</b> survives.', f=False, fs=30),
      li(r'They are not independent: losing the population also destroys the coherence, at half the rate. It is the same $\sqrt{1-\gamma}$ as before.', fs=30),
      li(r'$T_{\phi}$ is the time constant of pure dephasing. Equality $T_{2}=2T_{1}$ holds with no pure dephasing at all: in this model it is the best a qubit can do. $\rho_{11}^{\mathrm{eq}}$ is the population at equilibrium.', fs=30),
      li(r'$T_{1}$ and $T_{2}$ are parameters fitted to a <b>Markovian</b> model, one whose environment has no memory. A decay that is not exponential is not described by them.', fs=30)),
  col(result(r'\begin{aligned}&\rho_{11}(t)=\rho_{11}^{\mathrm{eq}}+\left[\rho_{11}(0)-\rho_{11}^{\mathrm{eq}}\right]e^{-t/T_{1}}\\&\rho_{01}(t)=e^{-t/T_{2}}\rho_{01}(0)\\&\frac{1}{T_{2}}=\frac{1}{2T_{1}}+\frac{1}{T_{\phi}}\;\Longrightarrow\;T_{2}\le2T_{1}\end{aligned}', fs=38, st='padding:26px 30px'),
      p('the two decays, and the inequality between them', fs=28, cls='ann', st='margin-top:12px')), gap=50, al='center'),
 'Notes p. 70, section 3.4 and the formula box “the two decays, and the inequality between them”. [inv 3.31, 3.32]', 69),

slide(S34, 'Derivation 3.4: the rate formula for T₂ (1/2)',
 step(1, r'Damping over a time interval. Take the qubit cold enough that $\rho_{11}^{\mathrm{eq}}=0$. Then the population rule $(1-\gamma)\rho_{11}$ of amplitude damping is the $T_{1}$ decay',
      r'1-\gamma(t)=e^{-t/T_{1}}\;\Longrightarrow\;\rho_{11}(t)=e^{-t/T_{1}}\,\rho_{11}(0)', f=False, st='', fs=46)
 + step(2, r'What damping does to the coherence. The coherence takes the square root of the same factor, so it decays at half the rate. Damping alone gives $T_{2}=2T_{1}$',
      r'\sqrt{1-\gamma(t)}=\sqrt{e^{-t/T_{1}}}=e^{-t/(2T_{1})}', fs=46, st='margin-top:40px'),
 'Notes p. 70–71, Derivation 3.4 “the rate formula for T2” (steps 1 and 2). [inv 3.33]', 70),

slide(S34, 'Derivation 3.4: the rate formula for T₂ (2/2)',
 step(3, r'Add pure dephasing. Dephasing multiplies the coherence by its own factor and leaves the populations alone. Exponentials multiply, so the rates add',
      r'\begin{aligned}\rho_{01}(t)&=e^{-t/(2T_{1})}\,e^{-t/T_{\phi}}\,\rho_{01}(0)=e^{-t/T_{2}}\,\rho_{01}(0)\\\frac{1}{T_{2}}&=\frac{1}{2T_{1}}+\frac{1}{T_{\phi}}\ge\frac{1}{2T_{1}}\;\Longrightarrow\;T_{2}\le2T_{1}\end{aligned}', f=False, st='', fs=42)
 + step(4, r'An example. Take $T_{1}=100\,\mu\text{s}$ and $T_{\phi}=200\,\mu\text{s}$. The result is half the ceiling $2T_{1}=200\,\mu\text{s}$',
      r'\frac{1}{T_{2}}=\frac{1}{200\,\mu\text{s}}+\frac{1}{200\,\mu\text{s}}=\frac{1}{100\,\mu\text{s}}\;\Longrightarrow\;T_{2}=100\,\mu\text{s}', fs=42, st='margin-top:36px'),
 'Notes p. 71, Derivation 3.4 “the rate formula for T2” (steps 3 and 4). [inv 3.33]', 70),

slide(S34, 'Population and coherence in time',
 fig('times', 1000, 427, 1100, 470, 'Population and coherence against time for T2 = 1.5 T1', st='margin:0 auto')
 + grid('1fr 1fr',
     li(r'A device with $T_{2}=1.5\,T_{1}$. Each curve is divided by its value at $t=0$, and time is in units of $T_{1}$. The population decays to $\rho_{11}^{\mathrm{eq}}=0$.', f=False),
     li(r'The faint curve is the ceiling $T_{2}=2T_{1}$: in this model no coherence decays more slowly than that.'), gap=50, st='margin-top:24px'),
 'Notes p. 71, the figure “The population and the coherence against time, in units of $T_{1}$, for a device with $T_{2}=1.5\\,T_{1}$”. The curves are drawn relative to their starting values. [inv 3.34]', 70),

slide(S34, 'T₂ and T₂* are different measurements',
 grid('1fr 1fr',
  card('$T_{2}^{*}$', [r'The decay seen in a plain interference experiment.', r'It includes drift of the qubit frequency between one run and the next.']),
  card('$T_{2}$', [r'A <b>spin echo</b> cancels an offset that stays constant during each run.', r'The time it returns, $T_{2}$, can be longer.']), gap=48, al='stretch')
 + box('Routinely confused', r'Quoting one where the other was measured overstates or understates the device by a large factor.', kind='red', st='margin-top:40px', fs=36),
 'Notes p. 71, the box “$T_{2}$ and $T_{2}^{*}$ are different measurements”. [inv 3.35]', 70),

opener('3.5', S35, ['Qubit ordering', 'The partial trace', 'One qubit of a Bell pair', 'Pure pairs, mixed halves'],
 'Two systems: how their states combine, and how to recover the state of one of them alone.', 71),

slide(S35, 'The ordering this course fixes',
 grid('1fr 1fr',
  col(li(r'A general two-qubit pure state has four amplitudes: $c_{0}|00\rangle+c_{1}|01\rangle+c_{2}|10\rangle+c_{3}|11\rangle$. A product of two qubit states is the case in which they factor.', f=False, fs=31),
      li(r'The left factor changes the amplitude in pairs, the right factor at every entry. So the left factor is the more significant bit: entry $x$ is the amplitude of the bit string $x$ in binary.', fs=31),
      li(r'An operation on the first qubit alone is $A\otimes I$, on the second alone $I\otimes B$. They commute: they act on different factors.', fs=31)),
  col(result(r'\begin{bmatrix}a\\b\end{bmatrix}\otimes\begin{bmatrix}c\\d\end{bmatrix}=\begin{bmatrix}ac\\ad\\bc\\bd\end{bmatrix},\qquad|q_{1}q_{0}\rangle', fs=38, st='padding:18px 30px'),
      p('the ordering this course fixes', fs=26, cls='ann', st='margin-top:8px'),
      box('It fails silently', r'A library that counts qubits the other way builds $(ac,\,bc,\,ad,\,bd)$. No error is raised, the norm is still one, two entries agree, and unless the middle two are equal every later number describes another state. Print the four amplitudes whenever a state crosses between programs.', kind='red', st='margin-top:22px', fs=27)), gap=50, al='center'),
 'Notes p. 72, section 3.5 and the formula box “the ordering this course fixes”. [inv 3.36, 3.37]', 71),

slide(S35, 'Derivation 3.5: the product of two qubit states',
 step(1, r'Distribute the product. The tensor product is linear in each factor, like an ordinary product. Each pair of kets joins into one bit string, left bit first: $|x\rangle\otimes|y\rangle=|xy\rangle$',
      r'\left(a|0\rangle+b|1\rangle\right)\otimes\left(c|0\rangle+d|1\rangle\right)=ac\,|00\rangle+ad\,|01\rangle+bc\,|10\rangle+bd\,|11\rangle', f=False, st='', fs=40)
 + step(2, r'Read the entries in order. Entry $x$ is the amplitude of the bit string $x$ written in binary: $00,01,10,11$ are entries $0,1,2,3$',
      r'\left(c_{0},c_{1},c_{2},c_{3}\right)=\left(ac,\;ad,\;bc,\;bd\right)', fs=40)
 + step(3, r'An example: $|{+}\rangle\otimes|1\rangle$. Only $ad$ and $bd$ survive, entries $1$ and $3$; both strings end in $1$, the value of the right qubit',
      r'a=b=\tfrac{1}{\sqrt2},\;c=0,\;d=1\;\Longrightarrow\;\left(0,\;\tfrac{1}{\sqrt2},\;0,\;\tfrac{1}{\sqrt2}\right)', fs=40),
 'Notes p. 72, Derivation 3.5 “the product of two qubit states”. [inv 3.38]', 71),

slide(S35, 'The partial trace',
 grid('1fr 780px',
  col(li(r'Given a joint state, the <b>partial trace</b> answers “what is the state of $A$ by itself?”', f=False),
      li(r'It does not depend on which basis of $B$ is used. It is the only operation that reproduces every measurement made on $A$ alone (second line).'),
      li(r'$\rho_{A}$ is not an approximation. It is the exact state for that class of questions.'),
      li(r'<b>Block rule</b> for two qubits: cut the $4\times4$ matrix into four $2\times2$ blocks. The <b>traces of the blocks</b> are $\rho_{A}$; the <b>sum of the two diagonal blocks</b> is $\rho_{B}$. Swapping the two is the usual slip.')),
  col(result(r'\begin{aligned}&\rho_{A}=\operatorname{Tr}_{B}\left(\rho_{AB}\right)=\sum_{j}\left(I_{A}\otimes\langle j|\right)\rho_{AB}\left(I_{A}\otimes|j\rangle\right)\\&\operatorname{Tr}\left(\rho_{A}A\right)=\operatorname{Tr}\left[\rho_{AB}\left(A\otimes I_{B}\right)\right]\quad\text{for every }A\end{aligned}', fs=31, st='padding:22px 22px'),
      p(r'the partial trace. $A$ is the left factor, $q_{1}$.', fs=28, cls='ann', st='margin-top:12px')), gap=44, al='center'),
 'Notes p. 72–73, the paragraph, the formula box “the partial trace” and the block rule after it. [inv 3.39]', 71),

slide(S35, 'Example 3.3: one qubit of a Bell pair (1/3)',
 grid('500px 1fr',
  given(r'Two qubits in the Bell state $|\Phi^{+}\rangle=\tfrac{1}{\sqrt2}\left(|00\rangle+|11\rangle\right)$.', r'the reduced state $\rho_{A}=\operatorname{Tr}_{B}\,|\Phi^{+}\rangle\langle\Phi^{+}|$, and its off-diagonal entry $\langle0|\rho_{A}|1\rangle$.'),
  col(step(1, r'Form the joint density operator. Multiply out the two brackets: two terms times two gives four, and the two factors $\tfrac{1}{\sqrt2}$ give $\tfrac12$',
           r'\begin{aligned}\rho_{AB}&=|\Phi^{+}\rangle\langle\Phi^{+}|=\tfrac12\left(|00\rangle+|11\rangle\right)\left(\langle00|+\langle11|\right)\\&=\tfrac12\left(|00\rangle\langle00|+|00\rangle\langle11|+|11\rangle\langle00|+|11\rangle\langle11|\right)\end{aligned}', f=False, st='', fs=36),
      step(2, r'Split each term into $A$ and $B$. The first letter of each string belongs to $A$, the second to $B$. The partial trace will act on the right-hand factor only',
           r'\begin{aligned}|ab\rangle\langle cd|&=|a\rangle\langle c|\otimes|b\rangle\langle d|\\\rho_{AB}&=\tfrac12\big(|0\rangle\langle0|\otimes|0\rangle\langle0|+|0\rangle\langle1|\otimes|0\rangle\langle1|\\&\qquad+|1\rangle\langle0|\otimes|1\rangle\langle0|+|1\rangle\langle1|\otimes|1\rangle\langle1|\big)\end{aligned}', st='margin-top:30px', fs=36)), gap=46, al='center'),
 'Notes p. 73, Example 3.3 (given, find, steps 1 and 2). Same data as site scene m3-ptrace-ex. [inv 3.40]', 72),

slide(S35, 'Example 3.3: one qubit of a Bell pair (2/3)',
 step(3, r'The partial trace of one term. Use the definition. The bra $\langle j|$ and the ket $|j\rangle$ reach only the $B$ factor and leave two numbers; reorder them, then use completeness',
      r'\begin{aligned}&\operatorname{Tr}_{B}M=\sum_{j}\left(I\otimes\langle j|\right)M\left(I\otimes|j\rangle\right)\\&\operatorname{Tr}_{B}\left(|a\rangle\langle c|\otimes|b\rangle\langle d|\right)=\sum_{j}|a\rangle\langle c|\,\langle j|b\rangle\langle d|j\rangle=|a\rangle\langle c|\,\langle d|\Big(\sum_{j}|j\rangle\langle j|\Big)|b\rangle=|a\rangle\langle c|\,\langle d|b\rangle\end{aligned}', f=False, st='', fs=34)
 + step(4, r'Apply it to the four terms. Each term keeps its $A$ factor, weighted by $\langle d|b\rangle$. The two cross terms get $\langle1|0\rangle=\langle0|1\rangle=0$ and drop out, so $\langle0|\rho_{A}|1\rangle=0$',
      r'\begin{aligned}\rho_{A}&=\tfrac12\left(|0\rangle\langle0|\,\langle0|0\rangle+|0\rangle\langle1|\,\langle1|0\rangle+|1\rangle\langle0|\,\langle0|1\rangle+|1\rangle\langle1|\,\langle1|1\rangle\right)\\&=\tfrac12\left(|0\rangle\langle0|+|1\rangle\langle1|\right)=\tfrac12 I\end{aligned}', fs=36, st='margin-top:36px'),
 'Notes p. 73, Example 3.3 (steps 3 and 4). Same steps as site scene m3-ptrace-ex-b. [inv 3.40]', 72),

slide(S35, 'Example 3.3: one qubit of a Bell pair (3/3)',
 grid('1fr 600px',
  step(5, r'Check by the block rule. In the basis $|00\rangle,|01\rangle,|10\rangle,|11\rangle$ the $1$s sit at rows and columns $00$ and $11$. $M_{00}=\tfrac12\operatorname{diag}(1,0)$, $M_{11}=\tfrac12\operatorname{diag}(0,1)$; $M_{01}$ and $M_{10}$ hold their $\tfrac12$ off the diagonal, so their trace is $0$',
       r'\begin{aligned}\rho_{AB}&=\tfrac12\begin{bmatrix}1&0&0&1\\0&0&0&0\\0&0&0&0\\1&0&0&1\end{bmatrix}\\\rho_{A}&=\begin{bmatrix}\operatorname{Tr}M_{00}&\operatorname{Tr}M_{01}\\\operatorname{Tr}M_{10}&\operatorname{Tr}M_{11}\end{bmatrix}=\begin{bmatrix}\tfrac12&0\\0&\tfrac12\end{bmatrix}\end{aligned}', f=False, st='', fs=36),
  col(step('✓', r'Check: the two routes agree, and $\operatorname{Tr}\rho_{A}=\tfrac12+\tfrac12=1$. A measurement on one qubit of a Bell pair is a fair coin, in every basis: that is what $I/2$ says', st=''),
      err(r'Taking the trace of the left factor, $\langle c|a\rangle$, instead of the right one. That traces out $A$ and gives $\rho_{B}$. For $|\Phi^{+}\rangle$ the two are equal, so the slip stays hidden until the state is not symmetric.'))
  , gap=46, al='center'),
 'Notes p. 73–74, Example 3.3 (step 5, check, common error). Same steps as site scene m3-ptrace-ex-c. [inv 3.40]', 73),

slide(S35, 'Derivation 3.5: the purity of a pure pair and of its halves (1/2)',
 step(1, r'A pure pair has purity one. The middle factor $\langle\psi|\psi\rangle$ is $1$. This holds for every pure state, entangled or not',
      r'\rho_{AB}^{2}=|\psi\rangle\langle\psi|\psi\rangle\langle\psi|=\rho_{AB}\;\Longrightarrow\;\operatorname{Tr}\rho_{AB}^{2}=\operatorname{Tr}\rho_{AB}=1', f=False, st='', fs=44)
 + step(2, r'A product pair has a pure half. Use the one-term rule of Step 3 in Example 3.3: keep the $A$ factor and multiply by the trace of the $B$ factor',
      r'\operatorname{Tr}_{B}\left(|a\rangle\langle a|\otimes|b\rangle\langle b|\right)=|a\rangle\langle a|\,\langle b|b\rangle=|a\rangle\langle a|', fs=44, st='margin-top:40px'),
 'Notes p. 74, Derivation 3.5 “the purity of a pure pair and of its halves” (steps 1 and 2). [inv 3.41]', 73),

slide(S35, 'Derivation 3.5: the purity of a pure pair and of its halves (2/2)',
 step(3, r'A singlet has a mixed half. For $\tfrac{1}{\sqrt2}(|01\rangle-|10\rangle)$, $\rho_{AB}$ has four terms. In the cross terms the $B$ factors are $|1\rangle\langle0|$ and $|0\rangle\langle1|$, whose traces are $0$',
      r'\begin{aligned}\rho_{A}&=\tfrac12\left(|0\rangle\langle0|\,\langle1|1\rangle-|0\rangle\langle1|\,\langle0|1\rangle-|1\rangle\langle0|\,\langle1|0\rangle+|1\rangle\langle1|\,\langle0|0\rangle\right)\\&=\tfrac12 I,\qquad\operatorname{Tr}\rho_{A}^{2}=\tfrac14+\tfrac14=\tfrac12\end{aligned}', f=False, st='', fs=38)
 + step(4, r'Compare. Both pairs are pure. The product pair has pure halves; the entangled pair has halves at the bottom of the range. Nothing about the pair is unknown, and everything about each qubit is. That cannot happen classically, where a certain joint description makes every part certain too', st='margin-top:36px'),
 'Notes p. 74, Derivation 3.5 “the purity of a pure pair and of its halves” (steps 3 and 4). [inv 3.41]', 73),

slide(S35, 'Entanglement, and what the partial trace throws away',
 grid('1fr 1fr',
  box('A working definition of entanglement', [r'A pure joint state is <b>entangled</b> exactly when its reduced states are mixed.', r'Two sources of a mixed state cannot be told apart from inside: a classical coin decided the preparation, or the system is entangled with something not being looked at.', r'On real hardware the second is usually the honest one: $\rho$ is what is left after tracing out the environment.'], kind='green', f=False, fs=30),
  box('A partial trace cannot be undone', [r'The Bell pair and the classical mixture $\tfrac12|00\rangle\langle00|+\tfrac12|11\rangle\langle11|$ both give $I/2$ on each side.', r'So $\rho_{A}$ and $\rho_{B}$ together do not fix $\rho_{AB}$. What tells those two joint states apart lives in the correlations the partial trace threw away.'], kind='red', fs=30), gap=48, al='stretch'),
 'Notes p. 75, the boxes “A working definition of entanglement” and “A partial trace cannot be undone”. [inv 3.42, 3.43]', 74),
]

# ---------------------------------------------------------------- part 4: 3.6 and 3.7
P4 = [
opener('3.6', S36, ['The product test', 'The Schmidt decomposition', 'SVD by hand'],
 'When a pure pair factors, and the normal form of one that does not.', 74),

slide(S36, 'Separable or entangled: the amplitude test',
 grid('1fr 640px',
  col(li(r'A bipartite pure state is <b>separable</b> when it is a product, and <b>entangled</b> when it is not.', f=False),
      li(r'For two qubits the test is one determinant. It vanishes exactly when the four amplitudes factor as $ac,\,ad,\,bc,\,bd$.'),
      li(r'$\tfrac{1}{\sqrt2}(|01\rangle+|11\rangle)$ passes: it is $|{+}\rangle\otimes|1\rangle$.'),
      li(r'$\tfrac{1}{\sqrt2}(|00\rangle+|11\rangle)$ fails: $\tfrac12-0\ne0$, so it is no product at all, for any choice of the two single-qubit states.')),
  col(result(r'\begin{aligned}&|\psi\rangle\text{ is a product}\\&\iff c_{0}c_{3}-c_{1}c_{2}=0\end{aligned}', fs=46, st='padding:30px 40px'),
      p('the amplitude test', fs=28, cls='ann', st='margin-top:12px')), gap=56, al='center'),
 'Notes p. 75, section 3.6 and the first line of the formula box “the amplitude test, and the general form”. [inv 3.44, 3.45]', 74),

slide(S36, 'The Schmidt decomposition',
 grid('1fr 640px',
  col(li(r'The <b>Schmidt decomposition</b>: two orthonormal sets $\{|u_{k}\rangle\}$, $\{|v_{k}\rangle\}$, chosen for the state, in which only the diagonal terms survive. The numbers $\sqrt{\lambda_{k}}$ are the <b>Schmidt coefficients</b>.', f=False, fs=31),
      li(r'The number of terms $r$ is the <b>Schmidt rank</b>. The state is entangled exactly when $r>1$.', fs=31),
      li(r'Both sides have the same non-zero eigenvalues $\lambda_{k}$. So the smaller side caps the rank, and the entanglement of a pure state cannot be more on one side than on the other.', fs=31),
      li(r'For mixed states, “separable” means a mixture of products, not one product. The determinant test is for pure states only.', fs=31)),
  col(result(r'\begin{aligned}&|\psi\rangle_{AB}=\sum_{k=1}^{r}\sqrt{\lambda_{k}}\,|u_{k}\rangle_{A}|v_{k}\rangle_{B}\\&\lambda_{k}>0,\qquad\textstyle\sum_{k}\lambda_{k}=1\\&\rho_{A}=\textstyle\sum_{k}\lambda_{k}|u_{k}\rangle\langle u_{k}|\\&\rho_{B}=\textstyle\sum_{k}\lambda_{k}|v_{k}\rangle\langle v_{k}|\end{aligned}', fs=38, st='padding:26px 30px'),
      p('the general form', fs=28, cls='ann', st='margin-top:12px')), gap=50, al='center'),
 'Notes p. 75–76, the second line of the formula box “the amplitude test, and the general form” and the text after it. [inv 3.45]', 75),

slide(S36, 'Derivation 3.6: the product test (1/2)',
 step(1, r'A product has determinant zero. Write the four amplitudes as an array: rows for $q_{1}$, columns for $q_{0}$. The amplitudes of a product come from Derivation 3.5; the two products in the determinant are the same four numbers',
      r'\begin{bmatrix}c_{0}&c_{1}\\c_{2}&c_{3}\end{bmatrix}=\begin{bmatrix}ac&ad\\bc&bd\end{bmatrix},\qquad(ac)(bd)-(ad)(bc)=0', f=False, st='', fs=44)
 + step(2, r'Determinant zero gives a product. The array is not zero, since the state is normalised; with determinant zero it has rank one, so both rows are multiples of one unit row $(c,d)$. Those multiples are the amplitudes of the left qubit',
      r'\begin{aligned}c_{0}c_{3}=c_{1}c_{2}&\;\Longrightarrow\;(c_{0},c_{1})=a\,(c,d),\;\;(c_{2},c_{3})=b\,(c,d)\\&\;\Longrightarrow\;|\psi\rangle=\left(a|0\rangle+b|1\rangle\right)\otimes\left(c|0\rangle+d|1\rangle\right)\end{aligned}', fs=40, st='margin-top:36px'),
 'Notes p. 75–76, Derivation 3.6 “the product test” (steps 1 and 2). [inv 3.46]', 75),

slide(S36, 'Derivation 3.6: the product test (2/2)',
 step(3, r'Factor an example. Take the amplitudes $\tfrac12(1,1,1,1)$; the determinant of their array is $\tfrac14-\tfrac14=0$. Each row $(\tfrac12,\tfrac12)$ is $\tfrac{1}{\sqrt2}$ times the unit row $\tfrac{1}{\sqrt2}(1,1)$',
      r'\tfrac12\begin{bmatrix}1&1\\1&1\end{bmatrix}:\quad(c,d)=\tfrac{1}{\sqrt2}(1,1),\;\;a=b=\tfrac{1}{\sqrt2}\;\Longrightarrow\;|{+}\rangle\otimes|{+}\rangle', f=False, st='', fs=46)
 + step('✓', r'Check one entry: $ac=\tfrac{1}{\sqrt2}\cdot\tfrac{1}{\sqrt2}=\tfrac12$, as in the array', st='margin-top:44px'),
 'Notes p. 76, Derivation 3.6 “the product test” (step 3). [inv 3.46]', 75),

slide(S36, 'Derivation 3.6: the reduced states from the Schmidt form (1/2)',
 step(1, r'Form the joint operator. Multiply the Schmidt sum by its own bra. Each term of the double sum is already split into an $A$ factor and a $B$ factor',
      r'\rho_{AB}=\sum_{k,l}\sqrt{\lambda_{k}\lambda_{l}}\;|u_{k}\rangle\langle u_{l}|\otimes|v_{k}\rangle\langle v_{l}|', f=False, st='', fs=46)
 + step(2, r'Trace out each side. Use the one-term rule of Example 3.3. The $v_{k}$ are orthonormal, so $\langle v_{l}|v_{k}\rangle$ is $1$ when $l=k$ and $0$ otherwise. The same with the $u_{k}$ gives $\rho_{B}$; both have the same non-zero eigenvalues $\lambda_{k}$',
      r'\begin{aligned}\rho_{A}&=\sum_{k,l}\sqrt{\lambda_{k}\lambda_{l}}\,|u_{k}\rangle\langle u_{l}|\,\langle v_{l}|v_{k}\rangle=\sum_{k}\lambda_{k}|u_{k}\rangle\langle u_{k}|\\\rho_{B}&=\sum_{k}\lambda_{k}|v_{k}\rangle\langle v_{k}|\end{aligned}', fs=42, st='margin-top:36px'),
 'Notes p. 76, Derivation 3.6 “the reduced states from the Schmidt form” (steps 1 and 2). [inv 3.47]', 75),

slide(S36, 'Derivation 3.6: the reduced states from the Schmidt form (2/2)',
 step(3, r'An example: $\tfrac{\sqrt3}{2}|00\rangle+\tfrac12|11\rangle$, already in Schmidt form with $\sqrt{\lambda_{1}}=\tfrac{\sqrt3}{2}$ and $\sqrt{\lambda_{2}}=\tfrac12$',
      r'\rho_{A}=\begin{bmatrix}\tfrac34&0\\0&\tfrac14\end{bmatrix},\qquad\operatorname{Tr}\rho_{A}^{2}=\tfrac{9}{16}+\tfrac{1}{16}=0.625', f=False, st='', fs=48)
 + grid('1fr 1fr',
     card('Two terms', [r'Schmidt rank $r=2$, so the state is entangled.']),
     card('Purity above one half', [r'$0.625>\tfrac12$, so it is not maximally entangled.']), gap=40, al='stretch', st='margin-top:44px'),
 'Notes p. 76, Derivation 3.6 “the reduced states from the Schmidt form” (step 3). [inv 3.47]', 75),

slide(S36, 'Computing the decomposition: the SVD',
 li(r'The decomposition is computed with a <b>singular value decomposition</b> (SVD).', f=False)
 + li(r'Write the amplitudes as a matrix $C$ instead of a column: rows indexed by the first system, columns by the second. Entry $C_{ij}$ is the amplitude of $|ij\rangle$.')
 + li(r'Then $C=U\Sigma V^{\dagger}$ <b>is</b> the Schmidt decomposition. The singular values are the Schmidt coefficients $\sqrt{\lambda_{k}}$; the columns of $U$ are the Schmidt basis of $A$ and the columns of $V^{*}$ that of $B$.')
 + li(r'Nothing has to be derived twice: $\rho_{A}=CC^{\dagger}$, and the singular values of $C$ are the square roots of the eigenvalues of $CC^{\dagger}$ by definition.')
 + result(r'C=U\Sigma V^{\dagger},\qquad\rho_{A}=CC^{\dagger}', fs=46, st='margin-top:30px;align-self:flex-start'),
 'Notes p. 76, the paragraph on computing the decomposition with an SVD, before Example 3.4.', 75),

slide(S36, 'Example 3.4: a Schmidt decomposition by hand (1/3)',
 grid('500px 1fr',
  given(r'$|\psi\rangle=\tfrac{1}{\sqrt3}\left(|00\rangle+|01\rangle+|11\rangle\right)$.', r'the eigenvalues $\lambda_{k}$ of $\rho_{A}$ and the Schmidt coefficients $\sqrt{\lambda_{k}}$.'),
  col(step(1, r'Reshape the amplitudes. Rows are the values of $q_{1}$, columns the values of $q_{0}$: entry $C_{ij}$ is the amplitude of $|ij\rangle$',
           r'c=\tfrac{1}{\sqrt3}\left(1,\,1,\,0,\,1\right)\;\Longrightarrow\;C=\tfrac{1}{\sqrt3}\begin{bmatrix}1&1\\0&1\end{bmatrix}', f=False, st='', fs=42),
      step(2, r'Form the reduced state. $C^{\dagger}$ is the conjugate transpose; the entries are real, so it is the transpose. The trace is $\tfrac23+\tfrac13=1$, as a state needs',
           r'\rho_{A}=CC^{\dagger}=\tfrac13\begin{bmatrix}1&1\\0&1\end{bmatrix}\begin{bmatrix}1&0\\1&1\end{bmatrix}=\tfrac13\begin{bmatrix}2&1\\1&1\end{bmatrix}', st='margin-top:34px', fs=42)), gap=50, al='center'),
 'Notes p. 77, Example 3.4 (given, find, steps 1 and 2). Same data as site scene m3-svd-ex. [inv 3.48]', 76),

slide(S36, 'Example 3.4: a Schmidt decomposition by hand (2/3)',
 step(3, r'The eigenvalues. Use the two-by-two rule $\lambda=\tfrac12\pm\sqrt{\tfrac14-\det}$ from section 3.1, with $\tfrac14-\tfrac19=\tfrac{5}{36}$',
      r'\begin{aligned}\det\rho_{A}&=\tfrac19(2\cdot1-1\cdot1)=\tfrac19\\\lambda&=\tfrac12\pm\sqrt{\tfrac14-\tfrac19}=\tfrac12\pm\tfrac{\sqrt5}{6}\approx0.873,\;0.127\end{aligned}', f=False, st='', fs=46)
 + step(4, r'The Schmidt coefficients. Take square roots. Two non-zero terms, so the state is entangled, though far from maximally: the larger term carries $87\%$ of the weight',
      r'\sqrt{\lambda_{1}}\approx0.934,\qquad\sqrt{\lambda_{2}}\approx0.357,\qquad r=2', fs=46, st='margin-top:40px'),
 'Notes p. 77, Example 3.4 (steps 3 and 4). Same steps as site scene m3-svd-ex-b. [inv 3.48]', 76),

slide(S36, 'Example 3.4: a Schmidt decomposition by hand (3/3)',
 grid('1fr 1fr',
  step('✓', r'Check: the two $\lambda$ add to $1$. The singular values multiply to $|\det C|=\tfrac13$: $0.934\times0.357\approx0.333$. And $\det C\ne0$, so the product test also says entangled', r'\begin{aligned}&\lambda_{1}+\lambda_{2}=1\\&\sqrt{\lambda_{1}}\,\sqrt{\lambda_{2}}=|\det C|=\tfrac13\end{aligned}', f=False, st='', fs=40),
  err([r'Putting $q_{0}$ in the rows. That gives $C^{\mathsf T}$: the singular values do not change, but the two Schmidt bases swap sides, and every later step names the wrong qubit.', r'Answering $\tfrac23$. That is $|c_{0}|^{2}+|c_{1}|^{2}$, the probability that $q_{1}$ reads $0$, not an eigenvalue.']), gap=56, al='center'),
 'Notes p. 77, Example 3.4 (check, common error). [inv 3.48]', 76),

slide(S36, 'Two things to state before reshaping',
 grid('1fr 1fr',
  card('The qubit ordering, and which qubits go into the rows', [r'Reshaping the wrong way round transposes $C$.', r'The singular values stay; the two Schmidt bases swap.', r'So the entanglement number looks right while the states attached to it belong to the other system.']),
  card('A tolerance for the rank', [r'The rank is the count of singular values above a stated tolerance.', r'With a stated tolerance above $10^{-16}$, such a value counts as zero. Calling it a Schmidt term is reporting rounding.']), gap=48, al='stretch'),
 'Notes p. 77, the box “Two things to state before reshaping”. [inv 3.49]', 76),

opener('3.7', S3E, ['Entanglement entropy', 'The ebit', 'Its two ends', 'Schmidt weights'],
 'How much entanglement a pure pair carries: the entropy of either half.', 77),

slide(S3E, 'Entanglement entropy',
 grid('1fr 640px',
  col(li(r'The rank counts; the entropy weighs. The <b>von Neumann entropy</b> is the Shannon entropy of the eigenvalues of $\rho$, in bits.', f=False),
      li(r'For a <b>pure</b> bipartite state, the entropy of either reduced state is the amount of entanglement the pair carries.'),
      li(r'A maximally entangled pair of qubits carries one bit: one <b>ebit</b>. The protocols of Chapter 5 that use entanglement are priced in it.'),
      li(r'Only for pure pairs. For a mixed joint state, $S(\rho_{A})$ also counts classical noise; a separable mixed state can have a large $S(\rho_{A})$ and no entanglement.')),
  col(result(r'\begin{aligned}S(\rho)&=-\operatorname{Tr}\left(\rho\log_{2}\rho\right)\\&=-\sum_{k}\lambda_{k}\log_{2}\lambda_{k}\\S(\rho_{A})&=S(\rho_{B})\end{aligned}', fs=40, st='padding:24px 36px'),
      p('entanglement entropy', fs=28, cls='ann', st='margin-top:10px'),
      err(r'Quoting the reduced entropy of a noisy pair as its entanglement: a common and serious overstatement.', tab='Overstated')), gap=50, al='center'),
 'Notes p. 78, the paragraph and the formula box “entanglement entropy”. [inv 3.50]', 77),

slide(S3E, 'Derivation 3.7: the entropy at its two ends, and one value between (1/2)',
 step(1, r'A pure state. $\log_{2}1=0$. The term $0\log_{2}0$ is taken as $0$, its limit, because $x\log_{2}x\to0$ as $x\to0$',
      r'\lambda=(1,0,\ldots,0):\quad S=-1\log_{2}1-0\log_{2}0=0', f=False, st='', fs=46)
 + step(2, r'The maximally mixed state. All $d$ terms are equal, so the sum is $d$ times one term. For a qubit, $d=2$ gives one bit',
      r'\lambda_{k}=\tfrac1d:\quad S=-\sum_{k=1}^{d}\tfrac1d\log_{2}\tfrac1d=-\log_{2}\tfrac1d=\log_{2}d', fs=46, st='margin-top:40px'),
 'Notes p. 78, Derivation 3.7 “the entropy at its two ends, and one value between” (steps 1 and 2). [inv 3.51]', 77),

slide(S3E, 'Derivation 3.7: the entropy at its two ends, and one value between (2/2)',
 step(3, r'An example: $\lambda=\tfrac34,\tfrac14$, the eigenvalues of $\rho_{A}$ for $\tfrac{\sqrt3}{2}|00\rangle+\tfrac12|11\rangle$ from the reduced-states derivation. Write $\log_{2}0.75=\log_{2}3-\log_{2}4$, with $\log_{2}3\approx1.585$; the minus signs in $S$ make both terms positive',
      r'\begin{aligned}\log_{2}0.75&=\log_{2}3-2\approx-0.415,\qquad\log_{2}0.25=-2\\S&\approx0.75(0.415)+0.25(2)\approx0.311+0.5\approx0.811\end{aligned}', f=False, st='', fs=46)
 + p(r'Between the two ends: entangled, at $0.811$ of an ebit.', fs=34, st='margin-top:40px'),
 'Notes p. 78, Derivation 3.7 “the entropy at its two ends, and one value between” (step 3). [inv 3.51]', 77),

slide(S3E, 'Schmidt weights and entropy, drawn',
 grid('1fr 1fr',
  col(fig('schmidt', 700, 470, 700, 470, 'The squared Schmidt coefficients of cos theta |00> + sin theta |11>'),
      p(r'The squared Schmidt coefficients $\lambda_{1},\lambda_{2}$ of $\cos\theta\,|00\rangle+\sin\theta\,|11\rangle$. At the ends one is zero: rank one, a product. Where they are equal, the pair is maximally entangled.', fs=27, f=False, st='margin-top:8px')),
  col(fig('entropy', 700, 470, 700, 470, 'Entanglement entropy of a two-term Schmidt spectrum'),
      p(r'The entanglement entropy of a two-term spectrum, against $\lambda_{1}$ (with $\lambda_{2}=1-\lambda_{1}$). Zero at both ends, where the state is a product; one bit in the middle.', fs=27, f=False, st='margin-top:8px')), gap=60, al='start'),
 'Notes p. 79, the figures of the two squared Schmidt coefficients of $\\cos\\theta|00\\rangle+\\sin\\theta|11\\rangle$ and of the entanglement entropy of a two-term spectrum. [inv 3.52, 3.53]', 78),
]

# ---------------------------------------------------------------- part 5: 3.8
P5 = [
opener('3.8', S37, ['Bell states', 'Correlations', 'The CHSH bound', 'Reaching 2√2', 'No signalling'],
 'What separates the Bell states, why no pre-existing values can explain it, and why it carries no message.', 78),

slide(S37, 'The Bell states',
 grid('1fr 700px',
  col(li(r'Four maximally entangled two-qubit states, used constantly. Together they are an orthonormal basis of the four-dimensional space.', f=False, fs=30),
      li(r'Every one has $\rho_{A}=\rho_{B}=I/2$: no measurement on one qubit tells them apart. What separates them is entirely in the <b>joint correlations</b>.', fs=30),
      li(r'The three correlations of $|\Phi^{+}\rangle$ in the box are each $\pm1$: measure both in $X$ and the answers always agree, though each alone is a fair coin.', fs=30),
      li(r'The classical mixture $\tfrac12|00\rangle\langle00|+\tfrac12|11\rangle\langle11|$ gets the $Z$ correlation right and gives $0$ for the other two.', fs=30)),
  col(result(r'\begin{aligned}&|\Phi^{\pm}\rangle=\frac{|00\rangle\pm|11\rangle}{\sqrt2}\\&|\Psi^{\pm}\rangle=\frac{|01\rangle\pm|10\rangle}{\sqrt2}\\&\langle X\otimes X\rangle=1,\quad\langle Y\otimes Y\rangle=-1\\&\langle Z\otimes Z\rangle=1\end{aligned}', fs=32, st='padding:22px 30px'),
      p(r'the Bell states, and the correlations of $|\Phi^{+}\rangle$', fs=28, cls='ann', st='margin-top:12px')), gap=50, al='center'),
 'Notes p. 79, section 3.8 and the formula box “the Bell states, and the correlations of one of them”. [inv 3.54, 3.55]', 78),

slide(S37, 'Derivation 3.8: the three correlations of a Bell state (1/2)',
 step(1, r'$X$ on both qubits. $X$ flips a bit, so the two terms of $|\Phi^{+}\rangle$ swap, and a sum does not change when its terms swap. An eigenvector with eigenvalue $1$ has mean $1$',
      r'X\otimes X\,|00\rangle=|11\rangle,\quad X\otimes X\,|11\rangle=|00\rangle\;\Longrightarrow\;X\otimes X\,|\Phi^{+}\rangle=|\Phi^{+}\rangle,\;\;\langle X\otimes X\rangle=1', f=False, st='', fs=38)
 + step(2, r'$Y$ on both qubits. $Y|0\rangle=i|1\rangle$ and $Y|1\rangle=-i|0\rangle$, from the columns of $Y$. Both terms pick up $-1$, so the state is an eigenvector with eigenvalue $-1$',
      r'\begin{aligned}Y\otimes Y\,|00\rangle&=(i)(i)\,|11\rangle=-|11\rangle,\quad Y\otimes Y\,|11\rangle=(-i)(-i)\,|00\rangle=-|00\rangle\\&\Longrightarrow\;\langle Y\otimes Y\rangle=-1\end{aligned}', fs=38, st='margin-top:36px'),
 'Notes p. 79–80, Derivation 3.8 “the three correlations of a Bell state” (steps 1 and 2). [inv 3.56]', 79),

slide(S37, 'Derivation 3.8: the three correlations of a Bell state (2/2)',
 step(3, r'$Z$ on both, and the mixture. Each term has equal bits, so $Z\otimes Z$ gives $+1$, and the classical mixture agrees. On $X\otimes X$ each branch of the mixture is sent to the other, which is orthogonal to it, so the mean is $0$; the mixture also gives $\langle Y\otimes Y\rangle=0$',
      r'\begin{aligned}Z\otimes Z\,|00\rangle&=|00\rangle,\quad Z\otimes Z\,|11\rangle=(-1)^{2}|11\rangle\;\Longrightarrow\;\langle Z\otimes Z\rangle=1\\\text{mixture: }\langle X\otimes X\rangle&=\tfrac12\langle00|11\rangle+\tfrac12\langle11|00\rangle=0\end{aligned}', f=False, st='', fs=40)
 + table(['', r'$\langle X\otimes X\rangle$', r'$\langle Y\otimes Y\rangle$', r'$\langle Z\otimes Z\rangle$'],
         [[r'$|\Phi^{+}\rangle$', '$1$', '$-1$', '$1$'], ['classical mixture', '$0$', '$0$', '$1$']], fs=34, st='margin-top:36px;width:1100px'),
 'Notes p. 80, Derivation 3.8 “the three correlations of a Bell state” (step 3). [inv 3.56]', 79),

slide(S37, 'The CHSH combination and its classical bound',
 grid('1fr 760px',
  col(li(r'Getting two correlations wrong is not yet a proof that <b>no</b> such model works; a cleverer one might be built.', f=False, fs=30),
      li(r'The argument that closes it: two measurements on each side, each returning $\pm1$, combined into one number with the fourth term subtracted.', fs=30),
      li(r'Suppose every run carries definite values $a_{0},a_{1},b_{0},b_{1}\in\{\pm1\}$, fixed before the settings are chosen; one side’s value does not depend on the other side’s setting, and the settings are chosen independently of the values. These alone bound the combination.', fs=30),
      li(r'No quantum mechanics goes into the bound. The minus sign makes it bite: with four plus signs both the classical and the quantum bound would be four.', fs=30)),
  col(result(r'\begin{aligned}S&=\langle A_{0}B_{0}\rangle+\langle A_{0}B_{1}\rangle\\&\quad+\langle A_{1}B_{0}\rangle-\langle A_{1}B_{1}\rangle\\|S|&\le2\end{aligned}', fs=42, st='padding:26px 36px'),
      p(r'the CHSH combination and its classical bound: $|S|\le2$ for every local model with pre-existing values', fs=28, cls='ann', st='margin-top:12px')), gap=50, al='center'),
 'Notes p. 79–80, the paragraph, the formula box “the CHSH combination and its classical bound” and the text after it. [inv 3.57]', 79),

slide(S37, 'Derivation 3.8: the classical bound',
 step(1, r'Group one run. Take out $a_{0}$ from the first two terms and $a_{1}$ from the last two. This needs all four values in the same run, which is the assumption',
      r's=a_{0}b_{0}+a_{0}b_{1}+a_{1}b_{0}-a_{1}b_{1}=a_{0}\left(b_{0}+b_{1}\right)+a_{1}\left(b_{0}-b_{1}\right)', f=False, st='', fs=40)
 + step(2, r'Check the two cases. $b_{0}$ and $b_{1}$ are each $\pm1$, so they are equal or opposite. In each case one bracket is $0$ and the other is $\pm2$',
      r'b_{0}=b_{1}:\;\;s=a_{0}(\pm2)+a_{1}(0)=\pm2,\qquad b_{0}=-b_{1}:\;\;s=a_{0}(0)+a_{1}(\pm2)=\pm2', fs=40)
 + step(3, r'Average over runs. Each correlation is an average of a product over the runs with those settings. If the settings are chosen independently of the values, all four averages are over the same population of runs, so $S$ is the average of $s$; an average of numbers $\pm2$ stays in $[-2,2]$',
      r'S=\langle A_{0}B_{0}\rangle+\langle A_{0}B_{1}\rangle+\langle A_{1}B_{0}\rangle-\langle A_{1}B_{1}\rangle=\overline{s}\;\Longrightarrow\;|S|\le2', fs=40),
 'Notes p. 80–81, Derivation 3.8 “the classical bound”. [inv 3.58]', 80),

slide(S37, 'Derivation 3.8: the correlation for two directions (1/2)',
 step(1, r'Expand both directions. $\mathbf{n}\cdot\boldsymbol\sigma=n_{x}X+n_{y}Y+n_{z}Z$. The tensor product and the mean are both linear, so nine terms appear',
      r'\langle(\mathbf{n}\cdot\boldsymbol\sigma)\otimes(\mathbf{m}\cdot\boldsymbol\sigma)\rangle=\sum_{a,b\in\{x,y,z\}}n_{a}m_{b}\,\langle\sigma_{a}\otimes\sigma_{b}\rangle', f=False, st='', fs=44)
 + step(2, r'Find the nine Pauli correlations. The three equal pairs come from the three-correlation derivation. Every unequal pair sends $|\Phi^{+}\rangle$ to another Bell state, as $X\otimes Z$ does here, and the Bell states are orthogonal',
      r'\begin{aligned}\langle X\otimes X\rangle&=1,\quad\langle Y\otimes Y\rangle=-1,\quad\langle Z\otimes Z\rangle=1\\X\otimes Z\,|\Phi^{+}\rangle&=\tfrac{1}{\sqrt2}\left(|10\rangle-|01\rangle\right)\perp|\Phi^{+}\rangle\;\Longrightarrow\;\langle X\otimes Z\rangle=0\end{aligned}', fs=40, st='margin-top:36px'),
 'Notes p. 81, Derivation 3.8 “the correlation for two measurement directions” (steps 1 and 2). [inv 3.59]', 80),

slide(S37, 'Derivation 3.8: the correlation for two directions (2/2)',
 step(3, r'Sum, then use angles. Only the three equal pairs survive. In the $z$–$x$ plane $n_{y}=m_{y}=0$; put in $\mathbf{n}=(\sin\alpha,0,\cos\alpha)$ and $\mathbf{m}=(\sin\beta,0,\cos\beta)$, and the angle-difference formula finishes it',
      r'\begin{aligned}\langle(\mathbf{n}\cdot\boldsymbol\sigma)\otimes(\mathbf{m}\cdot\boldsymbol\sigma)\rangle&=n_{x}m_{x}-n_{y}m_{y}+n_{z}m_{z}\\&=\sin\alpha\sin\beta+\cos\alpha\cos\beta=\cos(\alpha-\beta)\end{aligned}', f=False, st='', fs=46)
 + result(r'\langle(\mathbf{n}\cdot\boldsymbol\sigma)\otimes(\mathbf{m}\cdot\boldsymbol\sigma)\rangle_{\Phi^{+}}=\cos(\alpha-\beta)', fs=44, st='margin-top:40px;align-self:flex-start'),
 'Notes p. 81, Derivation 3.8 “the correlation for two measurement directions” (step 3). [inv 3.59]', 80),

slide(S37, 'Example 3.5: reaching 2√2 (1/2)',
 grid('520px 1fr',
  given(r'$|\Phi^{+}\rangle$, with $A_{0}=Z$, $A_{1}=X$, $B_{0}=(Z+X)/\sqrt2$ and $B_{1}=(Z-X)/\sqrt2$.', r'the four correlations and the CHSH value $S$.'),
  col(step(1, r'Turn each setting into an angle from $z$ in the $z$–$x$ plane. $(Z-X)/\sqrt2$ has $\mathbf{m}=(-\tfrac{1}{\sqrt2},0,\tfrac{1}{\sqrt2})$, so $\sin\beta<0$ and $\beta=-45^{\circ}$',
           r'\begin{aligned}A_{0}&:\;\alpha=0^{\circ},\quad A_{1}:\;\alpha=90^{\circ}\\B_{0}&:\;\beta=45^{\circ},\quad B_{1}:\;\beta=-45^{\circ}\end{aligned}', f=False, st='', fs=42),
      step(2, r'The four correlations, from $\cos(\alpha-\beta)$, in the order $A_{0}B_{0}$, $A_{0}B_{1}$, $A_{1}B_{0}$, $A_{1}B_{1}$',
           r'\begin{aligned}&\cos(-45^{\circ})=\cos45^{\circ}=\cos45^{\circ}=\tfrac{1}{\sqrt2}\\&\cos135^{\circ}=-\tfrac{1}{\sqrt2}\end{aligned}', st='margin-top:34px', fs=40)), gap=50, al='center'),
 'Notes p. 81–82, Example 3.5 (given, find, steps 1 and 2). Same data as site scene m3-violate-ex. [inv 3.60]', 80),

slide(S37, 'Example 3.5: reaching 2√2 (2/2)',
 step(3, r'Add them with the CHSH signs. The minus sign in $S$ meets the minus sign of the fourth correlation. The result is above the classical bound by about $41\%$',
      r'S=\tfrac{1}{\sqrt2}+\tfrac{1}{\sqrt2}+\tfrac{1}{\sqrt2}-\left(-\tfrac{1}{\sqrt2}\right)=\tfrac{4}{\sqrt2}=2\sqrt2\approx2.828>2', f=False, st='', fs=46)
 + grid('1fr 1fr',
     step('✓', r'Check: every term has modulus at most one, so $S$ could in principle be four. Quantum mechanics stops at $2\sqrt2$, and that ceiling is a theorem, not an accident of these four angles', st=''),
     err(r'Losing one of the two minus signs, the one in $S$ or the one in $\cos135^{\circ}$, gives $S=\sqrt2$. Both are needed: together they make the last term $+\tfrac{1}{\sqrt2}$.'), gap=50, al='center', st='margin-top:40px'),
 'Notes p. 81–82, Example 3.5 (step 3, check, common error). The $2\\sqrt2$ ceiling is stated without proof, as in the notes. [inv 3.60]', 81),

slide(S37, 'The CHSH value over a range of angles',
 fig('chsh', 1000, 427, 1100, 470, 'The CHSH value against the angle phi', st='margin:0 auto')
 + grid('1fr 1fr',
     li(r'$|\Phi^{+}\rangle$ with $A_{0}=Z$, $A_{1}=X$; the other party’s two settings sit symmetrically at $\pm\varphi$ in the same plane, so $S=2(\cos\varphi+\sin\varphi)$.', f=False),
     li(r'The curve is above the classical bound over a wide range of angles, not at one exact setting. That makes the experiment possible with imperfect apparatus.'), gap=50, st='margin-top:20px'),
 'Notes p. 82, the figure “The CHSH value for $|\\Phi^{+}\\rangle$ with $A_{0}=Z$, $A_{1}=X$”. [inv 3.61]', 81),

slide(S37, 'What is refuted, exactly',
 grid('1fr 1fr',
  box('Not “the qubits communicate”', r'The assumption that fails is that the four outcomes exist together before the settings are chosen.', kind='red', f=False, fs=34),
  box('Not without error bars', r'$S$ is estimated from four finite samples, one per setting pair, so each term carries the sampling error of Chapter 2. Reporting $S=2.6$ without a shot count and an interval is not reporting a violation.', kind='red', f=False, fs=34), gap=48, al='stretch'),
 'Notes p. 82, the box “What is refuted, exactly”. [inv 3.62]', 81),

slide(S37, 'No signalling',
 grid('1fr 700px',
  col(li(r'It is tempting to read the correlation as a channel. It is not one, and the proof is the partial trace.', f=False),
      li(r'Whatever the second party measures, the first party’s state, averaged over outcomes they have not been told, is the operator it was before.'),
      li(r'Reason: the effects are complete, $\sum_{m}E_{m}=I$. The second party’s choice disappears from the expression before any number is computed.')),
  result(r'\begin{aligned}&\operatorname{Tr}\Big[\rho_{AB}\Big(A\otimes\textstyle\sum_{m}E_{m}\Big)\Big]\\&\quad=\operatorname{Tr}\left[\rho_{AB}\left(A\otimes I\right)\right]\\&\quad=\operatorname{Tr}\left(\rho_{A}A\right)\end{aligned}', fs=42, st='padding:30px 34px'), gap=50, al='center'),
 'Notes p. 82, the paragraph before Example 3.6.', 81),

slide(S37, 'Example 3.6: a measurement nobody hears about (1/2)',
 grid('540px 1fr',
  given(r'The second party measures their half of $|\Phi^{+}\rangle$ in the $Z$ basis and, in a second run, in the $X$ basis. They tell no one the reading.', r'the first party’s state after each reading, and the state of a first party who is not told the reading.'),
  col(step(1, r'Each outcome of a $Z$ measurement. Apply the bra to the second qubit only. The squared length of what is left is the probability, $\tfrac12$ each; its direction is the first qubit’s state, $|0\rangle$ or $|1\rangle$',
           r'\left(I\otimes\langle0|\right)|\Phi^{+}\rangle=\tfrac{1}{\sqrt2}|0\rangle,\qquad\left(I\otimes\langle1|\right)|\Phi^{+}\rangle=\tfrac{1}{\sqrt2}|1\rangle', f=False, st='', fs=38),
      step(2, r'Average over the outcomes. Nobody told the first party the outcome, so they hold the weighted mixture. It is $\rho_{A}$ from Example 3.3: nothing changed',
           r'\tfrac12|0\rangle\langle0|+\tfrac12|1\rangle\langle1|=\tfrac12 I=\rho_{A}', st='margin-top:34px', fs=42)), gap=50, al='center'),
 'Notes p. 82–83, Example 3.6 (given, find, steps 1 and 2). Same steps as site scene m3-nosig-ex. [inv 3.63]', 82),

slide(S37, 'Example 3.6: a measurement nobody hears about (2/2)',
 step(3, r'Measure $X$ instead. Expand $|{+}{+}\rangle$ and $|{-}{-}\rangle$: the $|01\rangle$ and $|10\rangle$ terms cancel, so the reading $+$ leaves $|{+}\rangle$ and the reading $-$ leaves $|{-}\rangle$. A different measurement gives a different ensemble, and the same matrix',
      r'|\Phi^{+}\rangle=\tfrac{1}{\sqrt2}\left(|{+}{+}\rangle+|{-}{-}\rangle\right)\;\Longrightarrow\;\tfrac12|{+}\rangle\langle{+}|+\tfrac12|{-}\rangle\langle{-}|=\tfrac12 I', f=False, st='', fs=42)
 + grid('1fr 1fr',
     step('✓', r'Check: in both runs the first party predicts $p(0)=\tfrac12$ in $Z$, as before the measurement. The second party’s choice of basis moved nothing on the first side', st=''),
     err(r'Saying the first qubit “becomes $|0\rangle$” once the second reads $0$. That is true only for someone who knows the reading. Without it, the first party must average over the readings.'), gap=50, al='center', st='margin-top:40px'),
 'Notes p. 83, Example 3.6 (step 3, check, common error). [inv 3.63]', 82),

slide(S37, 'Where the correlation actually appears',
 li(r'Only when the two records are brought together and compared. That needs an ordinary classical channel, and travels no faster than one.', f=False)
 + li(r'Entanglement is a resource that makes two records agree in ways no classical preparation could. It is <b>not a wire</b>.')
 + li(r'Every protocol in Chapter 5 that uses a Bell pair also sends classical bits, and this is why.')
 + box('“Measuring one qubit instantly collapses the other”', r'This describes a bookkeeping step. Two parties who have not spoken hold different descriptions of the same pair, and both are correct: a description is a statement about what its holder can predict.', kind='green', st='margin-top:30px', fs=32),
 'Notes p. 83, the box “Where the correlation actually appears”. [inv 3.64]', 82),
]

# ---------------------------------------------------------------- part 6: summary and credit
P6 = [
summary(S38, 'Summary (1/2)', 'Density operators, purity, channels',
 li(r'A density operator is Hermitian, positive semidefinite and of unit trace, and every prediction is $\operatorname{Tr}(\rho A)$. It does not remember which preparation produced it; two ensembles with the same matrix are separated by no experiment.', f=False, fs=34)
 + li(r'Purity $\operatorname{Tr}\rho^{2}$ runs from $1/d$ to one. For a qubit, $\rho=\tfrac12(I+\mathbf{r}\cdot\boldsymbol\sigma)$ with $|\mathbf{r}|\le1$: the states form a solid ball.', fs=34)
 + li(r'A channel is $\sum_{k}K_{k}\rho K_{k}^{\dagger}$ with $\sum_{k}K_{k}^{\dagger}K_{k}=I$: a unitary on a larger system with the rest ignored. Damping moves populations, dephasing moves only coherences, and $T_{2}\le2T_{1}$.', fs=34),
 'Notes p. 83–84, section 3.9, summary points 1–3. [inv 3.65]', 82),

summary(S38, 'Summary (2/2)', 'Partial trace, entanglement, Bell correlations',
 li(r'The partial trace is defined by reproducing every measurement on one system. A pure pair with mixed parts is entangled; the Schmidt rank counts, and $S(\rho_{A})$ weighs, in bits.', f=False, fs=34)
 + li(r'The Bell states share one reduced state and have different patterns of joint correlations. $|S|\le2$ for any local model with pre-existing values, and quantum mechanics reaches $2\sqrt2$.', fs=34)
 + li(r'No choice of local measurement moves the other party’s distribution, so entanglement carries no message on its own.', fs=34),
 'Notes p. 84, section 3.9, summary points 4–6. [inv 3.65]', 82),

summary(S38, 'Four errors, and what comes next', 'What costs a whole question, and where Chapter 4 goes',
 box('Four errors that cost a whole question', [r'Treating a mixture as a superposition.', r'Checking Hermiticity and trace, and calling the result a state.', r'Swapping the two partial traces, so $\rho_{A}$ is computed where $\rho_{B}$ was asked for.', r'Reading a Bell violation as communication.'], kind='red', f=False, fs=32)
 + box('What comes next', r'Chapter 4 draws the ball this chapter has been computing in, names the two angles of a pure state, and turns every single-qubit gate into a rotation of it. It also builds the two-qubit gate that makes a Bell state out of a product one: the pairs used here stop being assumed and start being constructed.', kind='green', st='margin-top:28px', fs=30),
 'Notes p. 84, the boxes “Four errors that cost a whole question” and “What comes next”. [inv 3.66, 3.67]', 83),

f'''<section class="slide" data-p="">
 <div class="hd"><div class="crumb"><p>{CRUMB}</p><p class="eb">Credit</p></div><h2>About this course</h2>{RULE}</div>
 <div class="stage">
  <p class="lead" style="font-size:36px">This course is an adaptation. Its syllabus and the sequence of topics it teaches derive from <b>Quantum Computing Lectures</b> by Aleksandr Krasnok, <a href="https://github.com/AlexKrasnok/quantum-computing-lectures" class="url">github.com/AlexKrasnok/quantum-computing-lectures</a>, used under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Every scene, figure, laboratory and question here is written for this artifact.</p>
  <p class="lead" style="font-size:30px;margin-top:40px;color:#4E5370">Textbook anchors for this chapter: <b>NC 2.4.1–2.4.3</b>, <b>NC 2.2.8</b>, <b>NC 2.1.10</b>, <b>NC 2.5</b>, <b>NC 2.6</b>, <b>NC 1.3.6</b>, <b>NC 8.2.3</b>, <b>NC 8.3.5</b>, <b>NC 8.3.6</b>, <b>NC 8.4.1</b> and <b>NC 11.3</b> in Nielsen and Chuang, <i>Quantum Computation and Quantum Information</i>, tenth anniversary edition.</p>
 </div>
 <aside>The credit line the licence requires, unchanged, and the NC anchors of Chapter 3.</aside>
</section>
''',
]

PARTS = [P1, P2, P3, P4, P5, P6]
