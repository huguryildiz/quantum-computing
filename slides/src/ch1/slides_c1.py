"""The slides of the Ch. 1 deck, one list per part. Source: lecture notes, Chapter 1 (pp. 9-34),
notes/src/c1.js. gen.py turns PARTS into part*.body.html."""
from gen import *

S11 = 'Vectors, Dual Vectors and the Inner Product'
S12 = 'Amplitude, Phase and Interference'
S13 = 'Outer Products and Projectors'
S14 = 'Building an Orthonormal Basis'
S15 = 'The Tensor Product'
S16 = 'Hermitian and Unitary Operators'
S17 = 'The Spectral Theorem and Functions of an Operator'
S18 = 'Dirac Notation'
S19 = 'Functions as Vectors'
S110 = 'Summary'

COVER = '''<section class="slide cover" data-p="">
 <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">
  <div>
   <p class="cv-eb">EE 5XX &nbsp;•&nbsp; Quantum Computing</p>
   <svg width="200" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 52px"><rect width="200" height="8" fill="#C8102E"/></svg>
   <p class="cv-ch">CHAPTER 1</p>
   <p class="cv-t" style="margin-top:18px">The Mathematics<br>of Quantum States</p>
  </div>
  <p class="bignum">1</p>
 </div>
 <div class="cv-band"><p><b>Dr. Huseyin Ugur Yildiz</b> &nbsp;·&nbsp; Lecture notes, Chapter 1 &nbsp;·&nbsp; Module 1 of the course site</p></div>
 <aside>Cover of the Chapter 1 deck.</aside>
</section>
'''

CONTENTS = f'''<section class="slide" data-p="">
 <div class="hd"><div class="crumb"><p>{CRUMB}</p><p class="eb">Contents</p></div><h2>What this chapter covers</h2>{RULE}</div>
 <div class="stage">
  <div class="toc" style="display:grid;grid-template-columns:1fr 1fr;gap:0 70px">
   <div><p><b>1.1</b>Vectors, dual vectors and the inner product</p><p><b>1.2</b>Amplitude, phase and interference</p><p><b>1.3</b>Outer products and projectors</p><p><b>1.4</b>Building an orthonormal basis</p><p><b>1.5</b>The tensor product</p></div>
   <div><p><b>1.6</b>Hermitian and unitary operators</p><p><b>1.7</b>The spectral theorem and functions of an operator</p><p><b>1.8</b>Dirac notation</p><p><b>1.9</b>Functions as vectors</p><p><b>1.10</b>Summary</p></div>
  </div>
 </div>
 <aside>The ten sections of Chapter 1, in the order of the notes.</aside>
</section>
'''

P1 = [COVER, CONTENTS,

slide('The Mathematics of Quantum States', 'The language, before the physics',
 li('Nothing in this chapter is quantum mechanics. It is the <b>language</b> the rest of the course is written in. Learn it first: a reader who is decoding the notation cannot also follow the physics.', f=False)
 + li('Fix a basis, a list of the outcomes a system can be found in. Then three things become concrete:')
 + grid('1fr 1fr 1fr',
     card('A state', 'A column of complex numbers, one for each outcome.'),
     card('An operation', 'A matrix that acts on that column.'),
     card('A question', 'One number, formed from two columns by an inner product.'), gap=30, st='margin:6px 0 26px')
 + box('The four constructions', 'The <b>inner product</b> $\\langle\\phi|\\psi\\rangle$ turns two states into a number; every probability comes from it. The <b>outer product</b> $|\\phi\\rangle\\langle\\psi|$ turns two states into an operator. The <b>tensor product</b> $\\otimes$ turns two systems into one. The <b>spectral decomposition</b> turns an operator into its eigenvalues and their projectors.', kind='green', fs=32),
 'Notes p. 9, chapter opening and the box “The four constructions”. For $n$ qubits the column has $2^n$ entries: large, not complicated. [inv 1.1, 1.2]', 9),

opener('1.1', S11, ['Kets', 'Bras', 'Inner product', 'Cauchy–Schwarz', 'Orthonormal basis'],
 'States as complex columns, the conjugating inner product, length and overlap, and coefficients in a basis.', 9),

slide(S11, 'A state is a column of amplitudes',
 grid('1fr 700px',
  col(li('A quantum state is written $|\\psi\\rangle$ and is called a <b>ket</b>.', f=False),
      li('Once a basis $\\{|0\\rangle,|1\\rangle\\}$ is named, the ket is a column of two complex numbers, the <b>amplitudes</b>.'),
      li('The states live in a complex vector space: a sum of two state vectors, or a complex multiple of one, is again a vector of the space. That closure is the whole content of the word <b>superposition</b>.'),
      li('Normalisation is not a mathematical necessity. It is the bookkeeping that makes the probabilities of Chapter 2 add to one.')),
  col(result('\\begin{aligned}|\\psi\\rangle&=\\alpha|0\\rangle+\\beta|1\\rangle=\\begin{bmatrix}\\alpha\\\\ \\beta\\end{bmatrix}\\\\|\\alpha|^{2}&+|\\beta|^{2}=1\\end{aligned}', fs=48, st='padding:30px 44px'),
      p('a qubit state', fs=30, cls='ann', st='margin-top:12px')), gap=60, al='center'),
 'Notes p. 9, section 1.1 and the formula box “a qubit state”. [inv 1.3, 1.4]', 9),

slide(S11, 'Example 1.1: normalising a ket (1/2)',
 grid('520px 1fr',
  given('$|v\\rangle=|0\\rangle+2i|1\\rangle$, which is not of length one.', 'the normalised state, and $|\\beta|^{2}$ once $|v\\rangle$ is normalised.'),
  col(step(1, 'Square each modulus. For a complex number $|z|^{2}=z^{*}z$; conjugating $2i$ flips the sign of $i$', '|1|^{2}=1,\\qquad|2i|^{2}=(2i)^{*}(2i)=(-2i)(2i)=4', st=''),
      step(2, 'Add for the length. The squared length is the sum of the squared moduli, $\\langle v|v\\rangle$', '\\|v\\|^{2}=1+4=5,\\qquad\\|v\\|=\\sqrt5', st='margin-top:40px')), gap=56, al='center'),
 'Notes p. 9–10, Example 1.1 (given, find, steps 1 and 2). Same data as site scene m1-ket-ex. [inv 1.5]', 9),

slide(S11, 'Example 1.1: normalising a ket (2/2)',
 grid('1fr 600px',
  col(step(3, 'Divide by the length. Dividing each amplitude by $\\sqrt5$ divides each squared modulus by $5$', '|\\psi\\rangle=\\tfrac{1}{\\sqrt5}|0\\rangle+\\tfrac{2i}{\\sqrt5}|1\\rangle,\\qquad|\\beta|^{2}=\\tfrac45', f=False, st=''),
      step('✓', 'Check: the two probabilities add to one', '|\\alpha|^{2}+|\\beta|^{2}=\\tfrac15+\\tfrac45=1', st='margin-top:40px'),
      result('|\\beta|^{2}=\\tfrac45', st='margin-top:36px;display:inline-block')),
  box('Common error', 'Squaring the amplitude instead of taking its squared modulus. That gives $(2i)^{2}=-4$ and a “squared length” of $1-4=-3$. A squared modulus is $\\beta^{*}\\beta$, and it is never negative.', kind='red'), gap=56, al='center'),
 'Notes p. 10, Example 1.1 (step 3, check, common error). [inv 1.5]', 10),
]


P1 += [
slide(S11, 'What a superposition is not',
 li(r'A superposition is <b>not</b> the statement that the qubit is really in $|0\rangle$ or really in $|1\rangle$, and that we do not yet know which.', f=False)
 + li(r'That “unknown but definite” description predicts different numbers. An interference experiment separates the two descriptions.')
 + box('What a superposition is', r'One state with two amplitudes, and both of them are there at once.', kind='green', st='margin-top:30px', fs=40),
 'Notes p. 10, the box “What a superposition is not”. [inv 1.6]', 10),

slide(S11, 'Bras and the inner product',
 grid('1fr 760px',
  col(li(r'Every ket has a partner. The <b>bra</b> $\langle a|$ is the ket $|a\rangle$ transposed and conjugated, so it is a row.', f=False),
      li(r'A row on the left of a column contracts to one number: the <b>inner product</b>.'),
      li(r'The conjugate sits on the <b>first</b> argument and on nothing else.'),
      li(r'So swapping the arguments conjugates the answer, and $\langle a|a\rangle=\sum_k|a_k|^{2}$ is real and never negative. That is what lets it be a squared length.')),
  col(result(r'\begin{aligned}\langle a|&=|a\rangle^{\dagger}=\begin{bmatrix}a_{1}^{*}&\cdots&a_{n}^{*}\end{bmatrix}\\\langle a|b\rangle&=\sum_{k}a_{k}^{*}\,b_{k}\end{aligned}', fs=46, st='padding:30px 40px'),
      p('the inner product', fs=30, cls='ann', st='margin-top:12px'),
      M(r'\langle b|a\rangle=\langle a|b\rangle^{*}', 44, 'margin-top:30px')), gap=60, al='center'),
 'Notes p. 10, the formula box “the inner product” and the text after it. [inv 1.7]', 10),

slide(S11, 'Derivation 1.1: swapping the arguments',
 step(1, r'Swap the two arguments. Conjugating a product conjugates each factor, $(a_k^{*})^{*}=a_k$, and the conjugate of a sum is the sum of the conjugates',
      r'\langle b|a\rangle=\sum_{k}b_{k}^{*}a_{k}=\sum_{k}\left(a_{k}^{*}b_{k}\right)^{*}=\Big(\sum_{k}a_{k}^{*}b_{k}\Big)^{*}=\langle a|b\rangle^{*}', f=False, st='', fs=36)
 + step(2, r'A vector with itself. Every term is a squared modulus, real and not negative. Without the conjugate, $(1,i)$ would have squared length $1+i^{2}=0$',
      r'\langle a|a\rangle=\sum_{k}a_{k}^{*}a_{k}=\sum_{k}|a_{k}|^{2}\ge0', fs=36)
 + step(3, r'Check on numbers: $a=(1,i)$, $b=(2,1)$. Conjugate the entries of the first vector only; swapping the order changes which vector is conjugated',
      r'\langle a|b\rangle=(1)(2)+(-i)(1)=2-i,\qquad\langle b|a\rangle=(2)(1)+(1)(i)=2+i=\langle a|b\rangle^{*}', fs=36),
 'Notes p. 10, Derivation 1.1 “swapping the arguments conjugates the inner product”. [inv 1.8]', 10),

slide(S11, 'Example 1.2: an overlap, with the conjugate in place',
 grid('560px 1fr',
  given(r'$|a\rangle=\tfrac{1}{\sqrt2}(1,\,i)$ and $|b\rangle=\tfrac{1}{\sqrt2}(1,\,-i)$.', r'$\langle a|b\rangle$.'),
  col(step(1, 'Write the bra: conjugate every entry of the first vector and write it as a row', r'\langle a|=\tfrac{1}{\sqrt2}\begin{bmatrix}1&-i\end{bmatrix}', st=''),
      step(2, r'Multiply term by term and add. The two factors $\tfrac{1}{\sqrt2}$ give $\tfrac12$, and $(-i)(-i)=i^{2}=-1$', r'\langle a|b\rangle=\tfrac12\left[(1)(1)+(-i)(-i)\right]=\tfrac12\left[1-1\right]=0', st='margin-top:34px'),
      step('✓', r'Check: both states are normalised, so the Cauchy–Schwarz inequality (next slides) allows $0$ to $1$ in modulus. Zero is the smallest possible value: the two states are orthogonal, so perfectly distinguishable', st='margin-top:34px')), gap=56, al='center'),
 'Notes p. 11, Example 1.2. The common error, a missing conjugate, is the next slide. [inv 1.9]', 11),

slide(S11, 'The mistake this section exists to stop',
 grid('1fr 1fr',
  box('Without the conjugate', [r'$\tfrac12\left[(1)(1)+(i)(-i)\right]=1$', r'An overlap of one says the two are <b>the same state</b>. The truth is that they are as different as two states can be.'], kind='red', f=False),
  box('With the conjugate', [r'$\tfrac12\left[(1)(1)+(-i)(-i)\right]=0$', r'The two states are orthogonal. A single measurement separates them with certainty.'], kind='green', f=False), gap=48, al='stretch')
 + box('In NumPy', r'The conjugating product is <code>np.vdot(a, b)</code>. The call <code>np.dot(a, b)</code> leaves the conjugate out and returns the wrong number without complaint.', st='margin-top:40px'),
 'Notes p. 11, the box “The mistake this section exists to stop” (the common error of Example 1.2). [inv 1.10, 1.9]', 11),

slide(S11, 'Length, overlap and the Cauchy–Schwarz inequality',
 grid('1fr 700px',
  col(li(r'A state with itself gives its squared <b>length</b>: $\|a\|^{2}=\langle a|a\rangle$.', f=False),
      li(r'Two different states give their <b>overlap</b>: how alike they are. It is bounded in any inner-product space.'),
      li(r'For two normalised states: $0\le|\langle a|b\rangle|^{2}\le1$.')),
  col(result(r'|\langle a|b\rangle|\le\|a\|\,\|b\|', fs=50, st='padding:26px 40px'), p('Cauchy–Schwarz inequality', fs=30, cls='ann', st='margin-top:10px')), gap=60, al='center')
 + grid('1fr 1fr',
     card('Overlap 0: orthogonal', 'A single measurement separates the two states with certainty.'),
     card('Overlap 1: the same state', 'Up to a phase on the whole vector. Nothing ever separates them.', kind='red'), gap=40, st='margin-top:30px'),
 'Notes p. 12, the paragraph before Derivation 1.1 (Cauchy–Schwarz). [inv 1.11]', 11),

slide(S11, 'Derivation 1.1: the Cauchy–Schwarz inequality',
 step(1, r'Split $b$ along a unit vector $a$ ($\|a\|=1$). $|b_\perp\rangle$ is what is left after the part along $|a\rangle$ is removed; it is orthogonal to $|a\rangle$ because $\langle a|a\rangle=1$',
      r'|b\rangle=\langle a|b\rangle\,|a\rangle+|b_{\perp}\rangle,\qquad\langle a|b_{\perp}\rangle=\langle a|b\rangle-\langle a|b\rangle\langle a|a\rangle=0', f=False, st='', fs=40)
 + step(2, r'Add the squared lengths. Expand $\langle b|b\rangle$ with this split; the two cross terms contain $\langle a|b_\perp\rangle=0$ or its conjugate. This is Pythagoras',
      r'\|b\|^{2}=|\langle a|b\rangle|^{2}+\|b_{\perp}\|^{2}', fs=40)
 + step(3, r'Drop the term $\|b_\perp\|^{2}$, which is not negative. For a non-zero $|a\rangle$ not of unit length, apply the result to $|a\rangle/\|a\|$. Equality needs $|b_\perp\rangle=0$: the vectors are parallel',
      r'|\langle a|b\rangle|^{2}\le\|b\|^{2}\;\Longrightarrow\;|\langle a|b\rangle|\le\|a\|\,\|b\|', fs=40),
 'Notes p. 12, Derivation 1.1 “the Cauchy–Schwarz inequality”. [inv 1.11]', 12),

slide(S11, 'The squared overlap of two states, against θ',
 fig('overlap', 1500, 450, 1500, 450, 'Plot of the squared overlap of |0> with cos(theta/2)|0> + sin(theta/2)|1> for theta from 0 to 2 pi: a cos squared curve from 1 down to 0 at pi and back to 1; marks at theta = 0, pi/2 and pi', st='margin:0 auto')
 + grid('1fr 1fr 1fr',
     p(r'$\theta=0$: the states coincide, squared overlap $1$.', fs=30, cls='ann'),
     p(r'$\theta=\pi/2$: squared overlap $\tfrac12$.', fs=30, cls='ann'),
     p(r'$\theta=\pi$: orthogonal, squared overlap $0$.', fs=30, cls='ann'), gap=30, st='margin-top:14px')
 + p(r'The family is $|\psi(\theta)\rangle=\cos(\theta/2)|0\rangle+\sin(\theta/2)|1\rangle$. The half angle is a first sight of a factor Chapter 4 explains.', fs=32, st='margin-top:16px'),
 'Notes p. 12, figure “The squared overlap of |0⟩ with the family |ψ(θ)⟩”. [inv 1.12]', 12),

slide(S11, 'An orthonormal basis, and the coefficients in it',
 li(r'$\{|e_1\rangle,\ldots,|e_n\rangle\}$ is an <b>orthonormal basis</b> when $\langle e_i|e_j\rangle=\delta_{ij}$ ($1$ if $i=j$, else $0$) and it spans the space. Every vector has one expansion in it.', f=False)
 + li(r'Apply $\langle e_j|$ to both sides of $|v\rangle=\sum_i v_i|e_i\rangle$:')
 + result(r'\langle e_{j}|v\rangle=\sum_{i}v_{i}\,\langle e_{j}|e_{i}\rangle=\sum_{i}v_{i}\,\delta_{ji}=v_{j}', fs=46, st='margin:4px 0 24px')
 + li(r'<b>A coefficient is an inner product with its basis vector.</b> This is why the basis is chosen orthonormal; it fails as soon as the basis is not.')
 + li(r'The coefficients belong to the basis, not to the state: with $|\pm\rangle=(|0\rangle\pm|1\rangle)/\sqrt2$, $|0\rangle=\tfrac{1}{\sqrt2}|+\rangle+\tfrac{1}{\sqrt2}|-\rangle$ is the same state. A state is a superposition <b>with respect to a named basis</b>.'),
 'Notes p. 12, the paragraphs on an orthonormal basis before Example 1.3. [inv 1.3]', 12),

slide(S11, 'Example 1.3: a change of basis (1/2)',
 grid('560px 1fr',
  given(r'The state $|1\rangle$ and the basis $|{\pm}i\rangle=\tfrac{1}{\sqrt2}\left(|0\rangle\pm i|1\rangle\right)$.', r'the coefficients $\langle{+}i|1\rangle$ and $\langle{-}i|1\rangle$.'),
  col(step(1, r'Write the two bras. A bra is the conjugate transpose of its ket, so the sign of every $i$ flips', r'\langle{+}i|=\tfrac{1}{\sqrt2}\begin{bmatrix}1&-i\end{bmatrix},\qquad\langle{-}i|=\tfrac{1}{\sqrt2}\begin{bmatrix}1&i\end{bmatrix}', st=''),
      step(2, r'Take the two inner products. The ket $|1\rangle=(0,1)$ picks out the second entry of each bra', r'\langle{+}i|1\rangle=-\tfrac{i}{\sqrt2},\qquad\langle{-}i|1\rangle=\tfrac{i}{\sqrt2}', st='margin-top:40px')), gap=56, al='center'),
 'Notes p. 13, Example 1.3 (given, find, steps 1 and 2). Same data as site scene m1-basis-ex. [inv 1.13]', 13),

slide(S11, 'Example 1.3: a change of basis (2/2)',
 step(3, r'Rebuild the state: multiply each coefficient by its basis vector and add', r'-\tfrac{i}{\sqrt2}\cdot\tfrac{1}{\sqrt2}\begin{bmatrix}1\\i\end{bmatrix}+\tfrac{i}{\sqrt2}\cdot\tfrac{1}{\sqrt2}\begin{bmatrix}1\\-i\end{bmatrix}=\tfrac12\begin{bmatrix}-i+i\\1+1\end{bmatrix}=\begin{bmatrix}0\\1\end{bmatrix}', f=False, st='')
 + grid('1fr 1fr',
     box('Check', r'The rebuilt column is $|1\rangle$ again, so the coefficients are right. Their squared moduli, $\tfrac12$ each, add to one.', kind='green'),
     box('Common error', r'Not conjugating the basis vector gives $+i/\sqrt2$ and $-i/\sqrt2$, and the rebuilt state is $-|1\rangle$. Here the slip hides in an overall factor $-1$, a global phase (section 1.2). On $|+\rangle$ the same slip rebuilds $|-\rangle$, a different state.', kind='red'), gap=40, al='stretch', st='margin-top:34px'),
 'Notes p. 13, Example 1.3 (step 3, check, common error). [inv 1.13]', 13),
]

P2 = [
opener('1.2', S12, ['Modulus and phase', 'Euler’s formula', 'Global phase', 'Relative phase', 'Hadamard'],
 'An amplitude as a size and an angle, and which phases an experiment can see.', 13),

slide(S12, 'An amplitude is a size and an angle',
 li(r'An amplitude is one complex number, and it carries two real ones.', f=False)
 + li(r'Cartesian form: a real part and an imaginary part. Polar form: a size $r$ and an angle $\varphi$. <b>Euler’s formula</b> joins them: $e^{i\varphi}=\cos\varphi+i\sin\varphi$.')
 + result(r'z=x+iy=r\,e^{i\varphi},\qquad zz^{*}=x^{2}+y^{2}=|z|^{2}', fs=48, st='margin:8px 0 6px')
 + p('modulus and phase', fs=30, cls='ann', st='margin-bottom:22px')
 + li(r'Every probability in this course is a $|z|^{2}$. Every interference effect depends on a difference of two angles $\varphi$.')
 + li(r'The squared modulus becomes a probability. The phase never becomes a probability on its own: it only acts when it is added to, or subtracted from, another phase.'),
 'Notes p. 13–14, section 1.2 and the formula box “modulus and phase”. [inv 1.14, 1.15]', 13),

slide(S12, 'Derivation 1.2: the squared modulus and a product in polar form',
 step(1, r'The squared modulus. The conjugate flips the sign of the imaginary part; the cross terms $\pm ixy$ cancel, and $i^{2}=-1$',
      r'|z|^{2}=z^{*}z=(x-iy)(x+iy)=x^{2}-i^{2}y^{2}=x^{2}+y^{2}=r^{2}', f=False, st='', fs=40)
 + step(2, r'Multiply in polar form: exponents add. A pure phase has modulus one, so it changes the angle and not the length',
      r'\begin{aligned}z_{1}z_{2}&=r_{1}e^{i\varphi_{1}}\,r_{2}e^{i\varphi_{2}}=r_{1}r_{2}\,e^{i(\varphi_{1}+\varphi_{2})}\\|e^{i\gamma}|^{2}&=\cos^{2}\gamma+\sin^{2}\gamma=1\end{aligned}', fs=38)
 + step(3, r'Check on numbers: $-1+i$ has $r=\sqrt2$ and $\varphi=\operatorname{atan2}(1,-1)=3\pi/4$ (the angle of the point $(x,y)=(-1,1)$). Multiplying by $i=e^{i\pi/2}$ keeps $r$ and turns the angle a quarter turn, to $-1-i$ in the third quadrant',
      r'(-1+i)\cdot i=-i+i^{2}=-1-i:\qquad r=\sqrt2,\quad\varphi=\tfrac{3\pi}{4}+\tfrac{\pi}{2}=\tfrac{5\pi}{4}', fs=40),
 'Notes p. 14, Derivation 1.2. [inv 1.16]', 14),

slide(S12, 'Conjugation, and where the phase gets lost',
 grid('640px 1fr',
  col(fig('argand', 640, 528, 400, 330, 'Complex plane: the point z = 2 + 1.5 i and its conjugate 2 - 1.5 i, mirror images in the real axis'),
      p(r'A complex number and its conjugate. Conjugation is a <b>reflection in the real axis</b>. It is not a rotation by $\pi$, which would send $z$ to $-z$.', fs=28, cls='ann', st='margin-top:8px')),
  col(box('Where the phase gets lost', [r'Computing the phase as $\arctan(y/x)$ throws the quadrant away. For $z=-1+i$ it returns $-\pi/4$, which points at $1-i$.',
          r'The function that keeps the quadrant takes the two arguments separately: $\operatorname{atan2}(y,x)$. In NumPy that is <code>np.arctan2(y, x)</code>, or <code>np.angle(z)</code>. It also works at $x=0$, where the ratio does not exist.'], kind='red', f=False)), gap=56, al='center'),
 'Notes p. 15–16, figure “A complex number and its conjugate” and the box “Where the phase gets lost”. [inv 1.17, 1.19]', 14),

slide(S12, 'A global phase is not physical',
 li(r'Multiply a whole state by a phase $e^{i\gamma}$. Take any other state $|\phi\rangle$ and form the overlap:', f=False)
 + M(r'\left|\langle\phi|e^{i\gamma}\psi\rangle\right|^{2}=\left|e^{i\gamma}\right|^{2}\left|\langle\phi|\psi\rangle\right|^{2}=\left|\langle\phi|\psi\rangle\right|^{2}', 46, 'margin:6px 0 26px 60px')
 + li(r'Nothing changes, because $|e^{i\gamma}|=1$. The global phase cancels from every such squared overlap, so no probability changes.')
 + result(r'e^{i\gamma}|\psi\rangle\;\equiv\;|\psi\rangle', fs=56, st='margin-top:28px;display:inline-block;padding:22px 60px')
 + p('a global phase is not physical', fs=30, cls='ann', st='margin-top:10px'),
 'Notes p. 15, the paragraph before the formula box and the box “a global phase is not physical”. [inv 1.20]', 15),

slide(S12, 'A relative phase is physical',
 grid('1fr 600px',
  col(li(r'$|\pm\rangle=(|0\rangle\pm|1\rangle)/\sqrt2$ differ by a <b>relative phase</b> of $\pi$, a phase on one term only.', f=False),
      li(r'Both give $\left|\pm\tfrac{1}{\sqrt2}\right|^{2}=\tfrac12$ for each outcome. A measurement in the $\{|0\rangle,|1\rangle\}$ basis cannot tell them apart.'),
      li(r'Apply a Hadamard, $|0\rangle\mapsto(|0\rangle+|1\rangle)/\sqrt2$ and $|1\rangle\mapsto(|0\rangle-|1\rangle)/\sqrt2$, and collect terms:'),
      M(r'\begin{aligned}H|+\rangle&=\tfrac12\left(|0\rangle+|1\rangle\right)+\tfrac12\left(|0\rangle-|1\rangle\right)=|0\rangle\\H|-\rangle&=\tfrac12\left(|0\rangle+|1\rangle\right)-\tfrac12\left(|0\rangle-|1\rangle\right)=|1\rangle\end{aligned}', 40, 'margin-left:60px')),
  col(fig('phasebars', 600, 495, 400, 330, 'Bar chart: after a Hadamard, |+> gives outcome 0 with probability 1 and |-> gives outcome 1 with probability 1'),
      p(r'After one Hadamard, $|+\rangle$ and $|-\rangle$ give opposite certain answers. Before the gate all four bars were $\tfrac12$.', fs=28, cls='ann', st='margin-top:8px')), gap=50, al='center'),
 'Notes p. 15–16, the paragraph on |±⟩ and the figure “After one Hadamard, |+⟩ and |−⟩ give opposite certain answers”. [inv 1.18]', 15),

slide(S12, 'Example 1.4: a relative phase through a Hadamard (1/2)',
 grid('560px 1fr',
  given(r'$|\psi\rangle=\tfrac{1}{\sqrt2}\left(|0\rangle+i|1\rangle\right)$ goes through a Hadamard, with $H|0\rangle=|{+}\rangle$ and $H|1\rangle=|{-}\rangle$.', r'$P(0)$ and $P(1)$ at the output.'),
  col(step(1, 'Apply $H$ term by term. A gate is linear, so it acts on each term and keeps the coefficients', r'H|\psi\rangle=\tfrac{1}{\sqrt2}\left(H|0\rangle+i\,H|1\rangle\right)=\tfrac{1}{\sqrt2}\left(|{+}\rangle+i|{-}\rangle\right)', st='', fs=40),
      step(2, r'Collect the amplitudes. Write $|{\pm}\rangle$ in the $Z$ basis $\{|0\rangle,|1\rangle\}$, then add the coefficients of $|0\rangle$ and of $|1\rangle$ separately', r'\tfrac{1}{\sqrt2}\cdot\tfrac{1}{\sqrt2}\left[(|0\rangle+|1\rangle)+i(|0\rangle-|1\rangle)\right]=\tfrac{1+i}{2}|0\rangle+\tfrac{1-i}{2}|1\rangle', st='margin-top:40px', fs=36)), gap=50, al='center'),
 'Notes p. 16, Example 1.4 (given, find, steps 1 and 2). Same data as site scene m1-phase-ex. [inv 1.21]', 15),

slide(S12, 'Example 1.4: a relative phase through a Hadamard (2/2)',
 grid('1fr 600px',
  col(step(3, r'Take the squared moduli. The squared modulus of $1\pm i$ is $1+1=2$', r'P(0)=\left|\tfrac{1+i}{2}\right|^{2}=\tfrac{1^{2}+1^{2}}{4}=\tfrac12,\qquad P(1)=\left|\tfrac{1-i}{2}\right|^{2}=\tfrac12', f=False, st='', fs=40),
      step('✓', r'Check: the two probabilities add to one. The amplitudes $\tfrac{1}{\sqrt2}$ and $\tfrac{i}{\sqrt2}$ are at right angles, so they neither add up fully nor cancel. A relative phase factor of $1$ would give $P(0)=1$; a factor of $-1$ would give $P(0)=0$', st='margin-top:40px')),
  box('Common error', r'Dropping the $i$ as “only a phase”. It is a <b>relative</b> phase factor, between the two amplitudes. Without it the state is $|{+}\rangle$ and $P(0)=1$; with it $P(0)=\tfrac12$.', kind='red'), gap=50, al='center'),
 'Notes p. 16, Example 1.4 (step 3, check, common error). [inv 1.21]', 16),

slide(S12, 'The rule to carry forward',
 grid('1fr 1fr',
  card('A phase on the whole state', ['<p class="lead" style="font-size:36px;margin-top:6px">can <b>always</b> be dropped.</p>']),
  card('A phase between two terms', ['<p class="lead" style="font-size:36px;margin-top:6px">can <b>never</b> be dropped.</p>'], kind='red'), gap=40, st='margin-bottom:34px')
 + li(r'Interference is the only mechanism any algorithm in this course has, and interference is entirely a statement about <b>relative phase</b>.')
 + box('The trap inside the rule', r'A phase that looks global on one qubit becomes a relative phase when it is applied in only one branch of a larger superposition. Chapter 6 builds its whole mechanism out of exactly this.', st='margin-top:20px'),
 'Notes p. 16, the box “The rule to carry forward”. [inv 1.22]', 16),
]

P2 += [
opener('1.3', S13, ['Outer product', 'Shapes', 'Projectors', 'Resolution of the identity'],
 'The construction that turns states into operators, and the projectors that become measurements in Chapter 2.', 16),

slide(S13, 'The outer product: a column times a row',
 li(r'Reverse the order of the row and the column. A column on the left of a row does not contract: it spreads into a square array, an <b>operator</b>.', f=False)
 + result(r'|a\rangle\langle b|=|a\rangle\,|b\rangle^{\dagger},\qquad\left(|a\rangle\langle b|\right)_{jk}=a_{j}\,b_{k}^{*}', fs=48, st='margin:8px 0 6px')
 + p('the outer product', fs=30, cls='ann', st='margin-bottom:22px')
 + li(r'What it does: $\left(|a\rangle\langle b|\right)|v\rangle=\langle b|v\rangle\,|a\rangle$, because the bra meets the ket first.')
 + li(r'So every outer product sends the whole space onto the one line through $|a\rangle$. The number it multiplies by is the overlap of the input with $|b\rangle$.'),
 'Notes p. 16, section 1.3 and the formula box “the outer product”. [inv 1.23, 1.24]', 16),

slide(S13, 'Derivation 1.3: how an outer product acts on a vector',
 step(1, r'Act on a vector, entry by entry. $a_j$ does not depend on $k$, so it leaves the sum; what is left is an inner product',
      r'\left(|a\rangle\langle b|\,v\right)_{j}=\sum_{k}a_{j}b_{k}^{*}v_{k}=a_{j}\sum_{k}b_{k}^{*}v_{k}=a_{j}\,\langle b|v\rangle', f=False, st='', fs=40)
 + step(2, r'Do the same in Dirac notation. Matrix products can be regrouped: the bra meets the ket first and gives a number, and a number can move to the front',
      r'\left(|a\rangle\langle b|\right)|v\rangle=|a\rangle\left(\langle b|v\rangle\right)=\langle b|v\rangle\,|a\rangle', fs=40)
 + step(3, r'Check one case: $|a\rangle=|{+}\rangle$, $\langle b|=\langle0|$, $|v\rangle=(\alpha,\beta)$. Step 2 predicts $\langle0|v\rangle\,|{+}\rangle=\alpha|{+}\rangle$, and the matrix product agrees',
      r'|{+}\rangle\langle0|\begin{bmatrix}\alpha\\\beta\end{bmatrix}=\tfrac{1}{\sqrt2}\begin{bmatrix}1&0\\1&0\end{bmatrix}\begin{bmatrix}\alpha\\\beta\end{bmatrix}=\tfrac{\alpha}{\sqrt2}\begin{bmatrix}1\\1\end{bmatrix}=\alpha\,|{+}\rangle', fs=38),
 'Notes p. 17–18, Derivation 1.3 “how an outer product acts on a vector”. [inv 1.25]', 17),

slide(S13, 'Three products, three shapes',
 table(['Written', 'Shape', 'What it is'],
       [[r'$\langle a|b\rangle$', r'$1\times n$ times $n\times1$', 'a number'],
        [r'$|a\rangle\langle b|$', r'$n\times1$ times $1\times n$', 'an operator'],
        [r'$|a\rangle\otimes|b\rangle$', r'$n\times1$ with $m\times1$', r'a longer column, of length $nm$']], fs=40)
 + '<div style="margin-top:44px">' + li(r'The shape says what kind of object the product is. A row before a column gives a number. A column before a row gives a matrix. A tensor product gives a longer column.') + '</div>',
 'Notes p. 17, the table “Written / Shape / What it is”. [inv 1.26]', 17),

slide(S13, 'A projector keeps one direction',
 li(r'The outer product of a normalised state with itself is a <b>projector</b>, $P_u=|u\rangle\langle u|$.', f=False)
 + li(r'It is its own adjoint (equal to its conjugate transpose): reversing an outer product swaps two copies of the same state. Applying it twice is the same as applying it once:')
 + M(r'P_{u}^{2}=|u\rangle\underbrace{\langle u|u\rangle}_{=\,1}\langle u|=P_{u}', 46, 'margin:4px 0 22px 60px')
 + li(r'$P^{2}=P$ allows only the eigenvalues $0$ and $1$, since $\lambda^{2}=\lambda$: “discarded” and “kept”. In Chapter 2 they become the two things a measurement can report.')
 + li(r'A projector does not preserve length. $P=|+\rangle\langle+|$ sends $|0\rangle$ to $\tfrac12(|0\rangle+|1\rangle)$, of length $1/\sqrt2$. The lost <b>squared</b> length, $1-\tfrac12=\tfrac12$, is the probability of the other outcome.'),
 'Notes p. 17, the paragraphs on the projector before Derivation 1.3. [inv 1.27]', 17),

slide(S13, 'Derivation 1.3: what a projector does to a vector',
 step(1, r'Apply $P$ to a vector. Use the rule for an outer product acting on a vector: the result points along $|u\rangle$, scaled by the overlap',
      r'P_{u}|v\rangle=|u\rangle\langle u|v\rangle=\langle u|v\rangle\,|u\rangle', f=False, st='', fs=40)
 + step(2, r'The removed part is orthogonal. Distribute the bra over the difference and use $\langle u|u\rangle=1$. So $|v\rangle$ splits into a part along $|u\rangle$ and a part at right angles to it',
      r'\langle u|\left(v-P_{u}v\right)\rangle=\langle u|v\rangle-\langle u|v\rangle\langle u|u\rangle=0', fs=40)
 + step(3, r'The length of the projection: a number times a unit vector has the modulus of the number as its length. For $P_1=|1\rangle\langle1|$ and $v=\left(\tfrac{\sqrt3}{2},\tfrac12\right)$ the overlap is the second entry',
      r'\|P_{u}v\|=|\langle u|v\rangle|\,\|u\|=|\langle u|v\rangle|:\qquad P_{1}v=\tfrac12|1\rangle,\quad\|P_{1}v\|=\tfrac12', fs=40),
 'Notes p. 17–18, Derivation 1.3 “what a projector does to a vector”. [inv 1.27]', 18),

slide(S13, 'The resolution of the identity',
 li(r'Take one projector for each vector of an orthonormal basis and add them. Nothing has been thrown away, so nothing has changed.', f=False)
 + result(r'\sum_{k}|e_{k}\rangle\langle e_{k}|=I', fs=56, st='margin:8px 0 6px;display:inline-block;padding:22px 60px')
 + p('the resolution of the identity', fs=30, cls='ann', st='margin-bottom:20px')
 + li(r'It is used as a <b>move</b>, not as a fact. Inserting it gives the basis expansion of section 1.1 instead of assuming it: $|v\rangle=I|v\rangle=\sum_k|e_k\rangle\langle e_k|v\rangle$.')
 + li(r'Between a bra and a ket it turns an inner product into a sum: $\langle a|b\rangle=\sum_k\langle a|e_k\rangle\langle e_k|b\rangle$. Insert whichever basis makes an object in the expression simple.'),
 'Notes p. 18, the formula box “the resolution of the identity” and the text after it. [inv 1.28]', 18),

slide(S13, 'Derivation 1.3: the resolution of the identity',
 step(1, r'Apply the sum to any vector. The result is the expansion of $|v\rangle$ in the basis, with coefficients $\langle e_k|v\rangle$. An operator that returns every vector unchanged is $I$',
      r'\Big(\sum_{k}|e_{k}\rangle\langle e_{k}|\Big)|v\rangle=\sum_{k}\langle e_{k}|v\rangle\,|e_{k}\rangle=|v\rangle', f=False, st='', fs=40)
 + step(2, r'Check in the $X$ basis $\{|+\rangle,|-\rangle\}$. Each outer product has entries $c_jc_k^{*}$; the off-diagonal entries $\pm\tfrac12$ cancel',
      r'|{+}\rangle\langle{+}|+|{-}\rangle\langle{-}|=\tfrac12\begin{bmatrix}1&1\\1&1\end{bmatrix}+\tfrac12\begin{bmatrix}1&-1\\-1&1\end{bmatrix}=\begin{bmatrix}1&0\\0&1\end{bmatrix}', fs=38)
 + step(3, r'Insert it into an inner product, as the $X$-basis sum. The answer is $0$, as it must be for $\langle0|1\rangle$',
      r'\begin{aligned}\langle0|1\rangle&=\langle0|{+}\rangle\langle{+}|1\rangle+\langle0|{-}\rangle\langle{-}|1\rangle\\&=\tfrac{1}{\sqrt2}\cdot\tfrac{1}{\sqrt2}+\tfrac{1}{\sqrt2}\cdot\left(-\tfrac{1}{\sqrt2}\right)=0\end{aligned}', fs=36),
 'Notes p. 18, Derivation 1.3 “the resolution of the identity”. [inv 1.29]', 18),
]

P3 = [
opener('1.4', S14, ['Gram–Schmidt', 'Two vectors in the plane', 'Three dimensions', 'Rounding error and QR'],
 'Building an orthonormal set from independent vectors, and why a computer runs QR instead.', 18),

slide(S14, 'The Gram–Schmidt procedure',
 grid('1fr 600px',
  col(li(r'Given independent vectors $v_1,\ldots,v_k$, <b>Gram–Schmidt</b> builds an orthonormal set with the same span.', f=False),
      li(r'Each step removes from the next vector everything that already lies along the vectors built so far, then divides by the length of what is left.'),
      result(r'u_{j}=v_{j}-\sum_{i<j}\langle e_{i}|v_{j}\rangle\,e_{i},\qquad e_{j}=\frac{u_{j}}{\|u_{j}\|}', fs=44, st='margin-top:16px'),
      p('Gram–Schmidt', fs=30, cls='ann', st='margin-top:10px')),
  col(fig('gram', 600, 495, 400, 330, 'One Gram-Schmidt step in the plane: v1 = (1,1), v2 = (1,0); the amber part of v2 along e1 is removed, leaving u2 = (1/2, -1/2), at a right angle to e1'),
      p(r'One step. The <b>amber</b> segment is the part of $v_2$ that already lies along $e_1$. Removing it leaves $u_2$, at a right angle to $e_1$; it only has to be scaled to length one.', fs=28, cls='ann', st='margin-top:8px')), gap=50, al='center'),
 'Notes p. 19–20, section 1.4, the formula box “Gram–Schmidt” and the figure “One step of the procedure”. [inv 1.30, 1.31, 1.32]', 19),

slide(S14, 'Example 1.5: two vectors in the plane (1/2)',
 grid('520px 1fr',
  given(r'$v_1=(1,1)$ and $v_2=(1,0)$, real.', r'an orthonormal pair $e_1$, $e_2$ with the same span.'),
  col(step(1, r'Normalise the first vector. It has nothing to be orthogonal to yet, so it only needs length one', r'\|v_1\|=\sqrt{1+1}=\sqrt2,\qquad e_1=\tfrac{1}{\sqrt2}(1,1)', st=''),
      step(2, r'Remove the part along $e_1$: subtract the projection $\langle e_1|v_2\rangle\,e_1$ from $v_2$', r'\langle e_1|v_2\rangle=\tfrac{1}{\sqrt2},\qquad u_2=(1,0)-\tfrac{1}{\sqrt2}\cdot\tfrac{1}{\sqrt2}(1,1)=\left(\tfrac12,-\tfrac12\right)', st='margin-top:40px', fs=40)), gap=50, al='center'),
 'Notes p. 19–20, Example 1.5 (given, find, steps 1 and 2). Same data as the site scene m1-gs and its figure. [inv 1.34]', 19),

slide(S14, 'Example 1.5: two vectors in the plane (2/2)',
 grid('1fr 600px',
  col(step(3, r'Normalise what is left: divide $u_2$ by its length', r'\|u_2\|=\sqrt{\tfrac14+\tfrac14}=\tfrac{1}{\sqrt2},\qquad e_2=\tfrac{1}{\sqrt2}(1,-1)', f=False, st=''),
      step('✓', r'Check: $\langle e_1|e_2\rangle=\tfrac12(1-1)=0$, and both have length one. The pair is the states $|+\rangle$ and $|-\rangle$', st='margin-top:40px')),
  box('Common error', r'Subtracting along $v_1$ instead of $e_1$. That gives $(1,0)-1\cdot(1,1)=(0,-1)$, whose inner product with $v_1$ is $-1$, not $0$. Project onto the <b>unit</b> vector.', kind='red'), gap=50, al='center'),
 'Notes p. 20, Example 1.5 (step 3, check, common error). [inv 1.34]', 19),

slide(S14, 'Example 1.6: Gram–Schmidt in three dimensions (1/3)',
 grid('520px 1fr',
  given(r'$v_{1}=(1,1,0)$, $v_{2}=(1,0,1)$, $v_{3}=(0,1,1)$.', r'the orthonormal basis $e_1$, $e_2$, $e_3$ that Gram–Schmidt builds from them.'),
  col(step(1, r'Normalise the first vector. It only needs length one', r'\|v_{1}\|=\sqrt{1+1+0}=\sqrt2,\qquad e_{1}=\tfrac{1}{\sqrt2}(1,1,0)', st=''),
      step(2, r'Remove the part of $v_2$ along $e_1$. The result is orthogonal to $e_1$: $\langle e_1|u_2\rangle=\tfrac{1}{\sqrt2}\left(\tfrac12-\tfrac12\right)=0$', r'\begin{aligned}\langle e_{1}|v_{2}\rangle&=\tfrac{1}{\sqrt2}\\u_{2}&=(1,0,1)-\tfrac{1}{\sqrt2}\cdot\tfrac{1}{\sqrt2}(1,1,0)=\left(\tfrac12,-\tfrac12,1\right)\end{aligned}', st='margin-top:36px', fs=40)), gap=50, al='center'),
 'Notes p. 20, Example 1.6 (given, find, steps 1 and 2). Same data as site scene m1-gs-ex. [inv 1.35]', 20),

slide(S14, 'Example 1.6: Gram–Schmidt in three dimensions (2/3)',
 step(3, r'Normalise $u_2$. Dividing $\left(\tfrac12,-\tfrac12,1\right)$ by $\sqrt{3/2}$ is the same as multiplying $(1,-1,2)$ by $\tfrac12\sqrt{2/3}=1/\sqrt6$',
      r'\|u_{2}\|^{2}=\tfrac14+\tfrac14+1=\tfrac32,\qquad e_{2}=\frac{u_{2}}{\sqrt{3/2}}=\tfrac{1}{\sqrt6}(1,-1,2)', f=False, st='', fs=44)
 + step(4, r'Find the two overlaps of $v_3$: the inner product of $v_3=(0,1,1)$ with each unit vector found so far',
      r'\langle e_{1}|v_{3}\rangle=\tfrac{1}{\sqrt2}(0+1+0)=\tfrac{1}{\sqrt2},\qquad\langle e_{2}|v_{3}\rangle=\tfrac{1}{\sqrt6}(0-1+2)=\tfrac{1}{\sqrt6}', st='margin-top:48px', fs=44),
 'Notes p. 20, Example 1.6 (steps 3 and 4). [inv 1.35]', 20),

slide(S14, 'Example 1.6: Gram–Schmidt in three dimensions (3/3)',
 step(5, r'Subtract both parts, then normalise. Each projection is the overlap times the unit vector: $\tfrac{1}{\sqrt2}\cdot\tfrac{1}{\sqrt2}=\tfrac12$ and $\tfrac{1}{\sqrt6}\cdot\tfrac{1}{\sqrt6}=\tfrac16$. Then divide by $\|u_3\|=2/\sqrt3$',
      r'\begin{aligned}u_{3}&=(0,1,1)-\tfrac12(1,1,0)-\tfrac16(1,-1,2)=\left(-\tfrac23,\tfrac23,\tfrac23\right)\\\|u_{3}\|^{2}&=3\cdot\tfrac49=\tfrac43,\qquad e_{3}=\tfrac{1}{\sqrt3}(-1,1,1)\end{aligned}', f=False, st='', fs=40)
 + grid('1fr 1fr',
     box('Check', r'$\langle e_1|e_3\rangle\propto-1+1+0=0$, $\langle e_2|e_3\rangle\propto-1-1+2=0$, $\langle e_1|e_2\rangle\propto1-1+0=0$, and each vector has length one. The three form an orthonormal basis.', kind='green', fs=32),
     box('Common error', r'Subtracting along $v_1$ instead of $e_1$ in Step 2. That gives $(1,0,1)-(1,1,0)=(0,-1,1)$, which is not orthogonal to $v_1$. Project onto the unit vector.', kind='red', fs=32), gap=40, al='stretch', st='margin-top:30px'),
 'Notes p. 20–21, Example 1.6 (step 5, check, common error). [inv 1.35]', 20),

slide(S14, 'Where it breaks on a computer',
 grid('1fr 600px',
  col(li(r'If two input vectors are nearly parallel, the subtraction cancels almost everything. $u_j$ is then a small difference of large numbers.', f=False, fs=34),
      li(r'Rounding error, negligible in the inputs, becomes a large fraction of the result. The “orthonormal” vectors can come out far from orthogonal.', fs=34),
      li(r'A <b>QR factorisation</b> computes the same span by another arithmetic route and loses far less. In NumPy: <code>np.linalg.qr</code>; the columns of $Q$ are the orthonormal set.', fs=34),
      box('Know one, run the other', r'Gram–Schmidt says <b>what</b> is computed. QR says <b>how</b> to compute it.', kind='green', fs=34, st='margin-top:10px')),
  col(fig('conditioning', 600, 495, 400, 330, 'Correct digits of orthogonality against minus log10 of the angle between the first two of three input vectors, for the classical and the modified recursion'),
      p(r'Digits of orthogonality left for three vectors in space, against the angle $\theta$ between the first two. The classical recursion of section 1.4 and the modified one, which subtracts from what is left, run on the same inputs.', fs=24, cls='ann', st='margin-top:8px')), gap=50, al='center'),
 'Notes p. 19–21, the figure “How many digits of orthogonality survive” and the box “Where it breaks on a computer”. [inv 1.36, 1.33]', 20),

opener('1.5', S15, ['Tensor product', 'Qubit order', 'Product states', '2ⁿ amplitudes', 'Memory'],
 'How two systems become one, the qubit-order convention, and where the exponential comes from.', 21),

slide(S15, 'Two systems become one',
 grid('1fr 560px',
  col(li(r'Two separate systems are described by <b>one</b> state. The construction that builds it is the <b>tensor product</b>: every product of an entry of the first with an entry of the second.', f=False),
      li(r'So two qubits are described by <b>four</b> amplitudes ($2\times2$), one for each pair of basis states, not by two plus two.'),
      li(r'For matrices the rule is the same, block by block: $A\otimes B$ carries the block $A_{ij}B$ in position $(i,j)$.')),
  col(result(r'\begin{bmatrix}a_{1}\\a_{2}\end{bmatrix}\otimes\begin{bmatrix}b_{1}\\b_{2}\end{bmatrix}=\begin{bmatrix}a_{1}b_{1}\\a_{1}b_{2}\\a_{2}b_{1}\\a_{2}b_{2}\end{bmatrix}', fs=48, st='padding:26px 40px'),
      p('the tensor product of two columns', fs=30, cls='ann', st='margin-top:10px')), gap=56, al='center'),
 'Notes p. 21, section 1.5 and the formula box “the tensor product of two columns”. [inv 1.37, 1.38]', 21),

slide(S15, 'The convention that fails silently',
 grid('1fr 620px',
  col(li(r'This course writes a register as $|q_{n-1}\ldots q_1q_0\rangle$.', f=False),
      li(r'Entry $x$ of the column is the amplitude of $|x\rangle$, with $x$ read as a binary number.'),
      li(r'So $|10\rangle$ means $q_1=1$ and $q_0=0$, and it is entry $2$.'),
      box('Why it is dangerous', r'Courses that count the other way write the same symbols and mean a different state. Nothing looks wrong when the two are mixed; every later number is simply the answer to another problem.', kind='red', fs=32, st='margin-top:14px')),
  col(table(['Entry', 'Ket', '$q_1$', '$q_0$'],
            [['0', r'$|00\rangle$', '0', '0'], ['1', r'$|01\rangle$', '0', '1'],
             [r'<b>2</b>', r'$|10\rangle$', '<b>1</b>', '<b>0</b>'], ['3', r'$|11\rangle$', '1', '1']], fs=36)), gap=56, al='center'),
 'Notes p. 21, the box “The convention that fails silently”. The table lists the four entries the box’s rule assigns. [inv 1.39]', 21),

slide(S15, 'Derivation 1.5: inner products and operators on product states',
 step(1, r'Factor the inner product. Entry $(j,k)$ of a product column is $a_jb_k$. Each term of the double sum is a $j$ part times a $k$ part, so it splits into two single sums',
      r'\langle a\otimes b|c\otimes d\rangle=\sum_{j,k}(a_{j}b_{k})^{*}c_{j}d_{k}=\Big(\sum_{j}a_{j}^{*}c_{j}\Big)\Big(\sum_{k}b_{k}^{*}d_{k}\Big)=\langle a|c\rangle\langle b|d\rangle', f=False, st='', fs=38)
 + step(2, r'Each operator acts on its own factor. $A\otimes B$ has the block $A_{ij}B$; $|a\rangle\otimes|b\rangle$ stacks the blocks $a_j|b\rangle$. Block $i$ of the product is $\sum_jA_{ij}a_j\,B|b\rangle=(A|a\rangle)_i\,B|b\rangle$',
      r'(A\otimes B)\left(|a\rangle\otimes|b\rangle\right)=A|a\rangle\otimes B|b\rangle', fs=40)
 + step(3, r'Check on two examples. $X$ flips only the left qubit, $q_1$. Two product states are orthogonal as soon as one pair of factors is',
      r'\begin{aligned}(X\otimes I)(|1\rangle\otimes|0\rangle)&=X|1\rangle\otimes|0\rangle=|0\rangle\otimes|0\rangle=|00\rangle\\\langle0{+}|0{-}\rangle&=\langle0|0\rangle\,\langle{+}|{-}\rangle=1\cdot0=0\end{aligned}', fs=36),
 'Notes p. 21–22, Derivation 1.5. [inv 1.40]', 22),

slide(S15, 'Where the exponential comes from',
 grid('1fr 760px',
  col(li(r'The tensor product <b>multiplies</b> dimensions. Adding a qubit doubles the space:', f=False),
      result(r'\dim\left(\mathbb{C}^{2}\right)^{\otimes n}=2^{n}', fs=48, st='margin:6px 0 24px;display:inline-block;padding:18px 44px'),
      li(r'That is the whole origin of the exponential this subject is famous for.'),
      li(r'It is not a physical postulate, not an assumption about speed, and not special to quantum mechanics. It is what “combine two systems” means, applied $n$ times.')),
  col(fig('tree', 760, 300, 700, 276, 'A binary tree: one root, then 2, 4 and 8 nodes; each new qubit gives every basis string two continuations'),
      p(r'Why the count doubles. Each new qubit gives every basis string two continuations, so the number of strings goes $1$, $2$, $4$, $8$, and the amplitude column grows with it.', fs=28, cls='ann', st='margin-top:12px')), gap=50, al='center'),
 'Notes p. 22, the paragraph after Derivation 1.5 and the figure “Why the count doubles”. [inv 1.41]', 22),

slide(S15, 'Example 1.7: storing a register (1/2)',
 grid('520px 1fr',
  given(r'A program stores each complex amplitude in $16$ bytes: $8$ for the real part and $8$ for the imaginary part.', r'the memory of a $30$-qubit state, and of a $50$-qubit state.'),
  col(step(1, r'Count the amplitudes: one for each of the $2^{30}$ bit strings. Writing $2^{30}$ as $1024^{3}$ makes it easy to estimate', r'2^{30}=\left(2^{10}\right)^{3}=1024^{3}=1\,073\,741\,824\approx1.07\times10^{9}', st='', fs=40),
      step(2, r'Multiply by the bytes. A gigabyte is $10^{9}$ bytes', r'\begin{aligned}1\,073\,741\,824\times16&=17\,179\,869\,184\text{ bytes}\\&\approx1.72\times10^{10}\text{ bytes}\approx17\text{ GB}\end{aligned}', st='margin-top:40px', fs=40)), gap=50, al='center'),
 'Notes p. 22–23, Example 1.7 (given, find, steps 1 and 2). Same data as site scene m1-expo-ex. [inv 1.42]', 22),

slide(S15, 'Example 1.7: storing a register (2/2)',
 grid('1fr 560px',
  col(step(3, r'Add twenty more qubits: the memory grows by $2^{20}\approx10^{6}$. A petabyte is $10^{15}$ bytes', r'\begin{aligned}2^{50}\times16&\approx1.13\times10^{15}\times16\\&\approx1.8\times10^{16}\text{ bytes}\approx18\text{ PB}\end{aligned}', f=False, st='', fs=40),
      step('✓', r'Check: a laptop with $16$ GB of memory, $1.6\times10^{10}$ bytes, cannot hold the $30$-qubit state. The ratio of the two answers is $2^{20}=1\,048\,576$, matching the twenty extra qubits', st='margin-top:40px')),
  box('Common error', r'Counting $2n$ amplitudes instead of $2^{n}$, as if each qubit had its own two. For $30$ qubits that gives $60$ amplitudes, or $960$ bytes. The joint state needs one amplitude for each bit string.', kind='red'), gap=50, al='center'),
 'Notes p. 23, Example 1.7 (step 3, check, common error). [inv 1.42]', 23),

slide(S15, 'And what the size does not buy',
 li(r'A measurement of $n$ qubits returns $n$ bits: one string, not $2^{n}$ amplitudes and not a summary of them.', f=False)
 + li(r'So holding many amplitudes is worth nothing on its own. An algorithm has to make the unwanted ones cancel <b>before</b> the readout.')
 + box('A large state space is not proof of hardness', r'Classical methods use locality, symmetry, sparsity, low entanglement and stabilizer structure, and many quantum states can be simulated efficiently with one of them. The dimension is a fact about a generic dense description: a reason the problem <b>might</b> be interesting, not a proof that it is.', st='margin-top:24px'),
 'Notes p. 23, the box “And what the size does not buy”. [inv 1.43]', 23),
]

P4 = [
opener('1.6', S16, ['Adjoint', 'Hermitian', 'Real eigenvalues', 'Unitary', 'Pauli rotation', 'Half angle'],
 'The two kinds of operator the course uses, observables and gates, and the exponential that joins them.', 23),

slide(S16, 'The adjoint',
 li(r'The <b>adjoint</b> of an operator is its conjugate transpose, $A^{\dagger}=(A^{*})^{T}$: the operation that turned a ket into a bra, applied to a square array.', f=False)
 + li(r'Two things happen, and both are needed: every entry is <b>conjugated</b>, and every entry is <b>moved across the diagonal</b>.')
 + li(r'The adjoint reverses a product: $(AB)^{\dagger}=B^{\dagger}A^{\dagger}$.')
 + box('In NumPy', r'<code>A.conj().T</code> is the adjoint. <code>A.T</code> alone is the real-valued version: it drops the conjugation without warning.', kind='red', st='margin-top:20px'),
 'Notes p. 23, section 1.6, the paragraph on the adjoint. [inv 1.44]', 23),

slide(S16, 'Derivation 1.6: the adjoint',
 step(1, r'Move the operator across. Write the inner product as a sum and put in $(A^{\dagger})_{jk}=A_{kj}^{*}$; the inner sum is entry $k$ of $A|v\rangle$, conjugated',
      r'\langle v|A^{\dagger}w\rangle=\sum_{j,k}v_{j}^{*}A_{kj}^{*}w_{k}=\sum_{k}\Big(\sum_{j}A_{kj}v_{j}\Big)^{*}w_{k}=\langle Av|w\rangle', f=False, st='', fs=34)
 + step(2, r'The adjoint of a product. Conjugate the entry of the product, then read each factor as an entry of an adjoint. The order reverses, as for a transpose',
      r'\left((AB)^{\dagger}\right)_{jk}=(AB)_{kj}^{*}=\sum_{l}A_{kl}^{*}B_{lj}^{*}=\sum_{l}(B^{\dagger})_{jl}(A^{\dagger})_{lk}=(B^{\dagger}A^{\dagger})_{jk}', fs=34)
 + step(3, r'Test an example for Hermiticity ($A^{\dagger}=A$). This $A$ equals its transpose, so only the conjugate changes it. A Hermitian matrix needs each off-diagonal entry to be the conjugate of its mirror: $2i$ would need $-2i$ opposite it',
      r'A=\begin{bmatrix}1&2i\\2i&3\end{bmatrix}:\qquad A^{\dagger}=\begin{bmatrix}1&-2i\\-2i&3\end{bmatrix}\ne A', fs=30),
 'Notes p. 23–24, Derivation 1.6 “the adjoint”. [inv 1.45]', 24),

slide(S16, 'Hermitian operators have real eigenvalues',
 li(r'An operator equal to its own adjoint, $A^{\dagger}=A$, is <b>Hermitian</b>. Its diagonal entries are real; its off-diagonal entries come in conjugate pairs.', f=False)
 + li(r'Let $A|v\rangle=\lambda|v\rangle$ with $|v\rangle$ normalised, and compute $\langle v|A|v\rangle$ twice. To the right it gives $\lambda$; to the left it uses $A^{\dagger}=A$ and gives $\lambda^{*}$:')
 + M(r'\langle v|A|v\rangle=\langle v|\lambda v\rangle=\lambda,\qquad\langle v|A|v\rangle=\langle Av|v\rangle=\lambda^{*}\;\Longrightarrow\;\lambda\in\mathbb{R}', 42, 'margin:4px 0 22px 60px')
 + li(r'An instrument reports a real number. An operator that carries the list of possible readings must have real eigenvalues, and Hermiticity guarantees it.')
 + li(r'The same theorem gives an orthonormal basis of eigenvectors. That makes two different readings perfectly distinguishable.'),
 'Notes p. 23, the paragraphs on Hermitian operators before Example 1.8. [inv 1.44]', 24),

slide(S16, 'Example 1.8: a Hermitian matrix diagonalised (1/3)',
 grid('520px 1fr',
  given(r'$A=\begin{bmatrix}3&1-i\\1+i&2\end{bmatrix}$.', r'its eigenvalues and its normalised eigenvectors.'),
  col(step(1, r'The characteristic polynomial. A $2\times2$ determinant is the product of the diagonal minus the product of the off-diagonal, and $(1-i)(1+i)=1-i^{2}=2$', r'\begin{aligned}\det(A-\lambda I)&=(3-\lambda)(2-\lambda)-(1-i)(1+i)\\&=\lambda^{2}-5\lambda+6-2=\lambda^{2}-5\lambda+4\end{aligned}', st='', fs=40),
      step(2, r'Find the roots by factoring. Both are real, as the argument before says they must be', r'\lambda^{2}-5\lambda+4=(\lambda-1)(\lambda-4)=0\;\Longrightarrow\;\lambda=1,\;4', st='margin-top:36px', fs=40)), gap=50, al='center'),
 'Notes p. 24, Example 1.8 (given, find, steps 1 and 2). Same data as site scene m1-herm-ex. [inv 1.46]', 24),

slide(S16, 'Example 1.8: a Hermitian matrix diagonalised (2/3)',
 step(3, r'The eigenvector for $4$. The first row gives $-v_1+(1-i)v_2=0$. Take $v_2=1$; the squared length is $|1-i|^{2}+1=3$',
      r'(A-4I)v=\begin{bmatrix}-1&1-i\\1+i&-2\end{bmatrix}v=0\;\Longrightarrow\;v_{1}=(1-i)\,v_{2},\quad v=\tfrac{1}{\sqrt3}\begin{bmatrix}1-i\\1\end{bmatrix}', f=False, st='', fs=42)
 + step(4, r'The eigenvector for $1$. The first row gives $2w_1+(1-i)w_2=0$. Take $w_2=-2$, so $w_1=1-i$; the squared length is $2+4=6$',
      r'(A-I)w=\begin{bmatrix}2&1-i\\1+i&1\end{bmatrix}w=0\;\Longrightarrow\;w=\tfrac{1}{\sqrt6}\begin{bmatrix}1-i\\-2\end{bmatrix}', st='margin-top:48px', fs=42),
 'Notes p. 24–25, Example 1.8 (steps 3 and 4). [inv 1.46]', 25),

slide(S16, 'Example 1.8: a Hermitian matrix diagonalised (3/3)',
 step(5, r'Check orthogonality. Conjugate the entries of $v$: $(1-i)^{*}(1-i)=|1-i|^{2}=2$',
      r'\langle v|w\rangle=\tfrac{1}{\sqrt{18}}\left[(1-i)^{*}(1-i)+(1)(-2)\right]=\tfrac{1}{\sqrt{18}}\left[2-2\right]=0', f=False, st='', fs=42)
 + grid('1fr 1fr',
     box('Check', r'The eigenvalues add to $5=\operatorname{Tr}A$ and multiply to $4=\det A$. The second row of $A-4I$ agrees with Step 3: $(1+i)(1-i)-2=0$. Eigenvectors of a Hermitian matrix for different eigenvalues are always orthogonal, and Step 5 confirms it.', kind='green', fs=31),
     box('Common error', r'Writing the off-diagonal product as $(1-i)^{2}=-2i$ instead of $(1-i)(1+i)=2$. The polynomial becomes $\lambda^{2}-5\lambda+6+2i$, with complex roots, which a Hermitian matrix cannot have.', kind='red', fs=31), gap=40, al='stretch', st='margin-top:34px'),
 'Notes p. 25, Example 1.8 (step 5, check, common error). [inv 1.46]', 25),

slide(S16, 'Unitary operators preserve every overlap',
 grid('1fr 640px',
  col(li(r'Ask for the operators that leave every overlap alone. Apply $U$ to both arguments and move one copy across: $\langle Ua|Ub\rangle=\langle a|U^{\dagger}U|b\rangle$.', f=False, fs=36),
      li(r'For this to equal $\langle a|b\rangle$ for every pair, the operator in the middle must be $I$.', fs=36),
      li(r'Three consequences. Lengths are preserved, so probabilities keep adding to one. $U$ is invertible, so the evolution is reversible. The columns of $U$ are an orthonormal basis.', fs=36)),
  col(result(r'U^{\dagger}U=I\;\Longleftrightarrow\;U^{-1}=U^{\dagger}', fs=40, st='padding:24px 30px'), p('unitary', fs=30, cls='ann', st='margin:10px 0 26px'),
      box('A determinant of modulus one is not enough', r'The shear $\begin{bmatrix}1&1\\0&1\end{bmatrix}$ has determinant $1$ and is invertible, but it sends $(0,1)$ to $(1,1)$, of length $\sqrt2$. Test unitarity with $U^{\dagger}U=I$.', kind='red', fs=30)), gap=50, al='center'),
 'Notes p. 25, the formula box “unitary” and the box “A determinant of modulus one is not enough”. [inv 1.47, 1.48]', 25),

slide(S16, 'Derivation 1.6: the column test and the eigenvalues of a unitary',
 step(1, r'Unitary means orthonormal columns. Row $j$ of $U^{\dagger}$ is column $j$ of $U$, conjugated; so each entry of $U^{\dagger}U$ is an inner product of two columns',
      r'(U^{\dagger}U)_{jk}=\sum_{l}U_{lj}^{*}U_{lk}=\langle\text{col}_{j}|\text{col}_{k}\rangle,\qquad U^{\dagger}U=I\iff\langle\text{col}_{j}|\text{col}_{k}\rangle=\delta_{jk}', f=False, st='', fs=38)
 + step(2, r'Apply the test to one matrix. Both columns have length one and they are orthogonal, so $U$ is unitary',
      r'U=\begin{bmatrix}0&i\\i&0\end{bmatrix}:\quad\|\text{col}_{0}\|^{2}=|i|^{2}=1,\quad\|\text{col}_{1}\|^{2}=1,\quad\langle\text{col}_{0}|\text{col}_{1}\rangle=0^{*}\cdot i+i^{*}\cdot0=0', fs=36)
 + step(3, r'Eigenvalues have modulus one: take the squared length of $U|v\rangle$ two ways, then divide by $\langle v|v\rangle$. For this $U$, $U(1,1)=(i,i)=i(1,1)$ and $U(1,-1)=(-i,i)=-i(1,-1)$: eigenvalues $\pm i$, both of modulus one',
      r'U|v\rangle=\lambda|v\rangle:\quad|\lambda|^{2}\langle v|v\rangle=\langle Uv|Uv\rangle=\langle v|U^{\dagger}U|v\rangle=\langle v|v\rangle\;\Longrightarrow\;|\lambda|=1', fs=38),
 'Notes p. 25–26, Derivation 1.6 “the column test and the eigenvalues of a unitary”. [inv 1.49]', 26),

slide(S16, 'The exponential joins the two kinds',
 li(r'If $G$ is Hermitian and $\theta$ is real, then $U(\theta)=e^{-i\theta G}$ is <b>unitary</b>.', f=False)
 + li(r'Why: $U^{\dagger}=e^{+i\theta G}$. Both exponents are multiples of the same matrix $G$, so they commute and add to zero: $U^{\dagger}U=I$.')
 + li(r'For a Pauli operator $\sigma$ ($X$, $Y$ or $Z$) the power series reduces to two terms, one with $I$ and one with $\sigma$:')
 + result(r'e^{-i\theta\sigma/2}=\cos\!\left(\tfrac{\theta}{2}\right)I\;-\;i\sin\!\left(\tfrac{\theta}{2}\right)\sigma', fs=52, st='margin:10px 0 6px;display:inline-block;padding:22px 50px')
 + p('a Pauli rotation', fs=30, cls='ann'),
 'Notes p. 26, the paragraph on the exponential and the formula box “a Pauli rotation”. [inv 1.50]', 26),

slide(S16, 'Derivation 1.6: the closed form of a Pauli exponential',
 step(1, r'Square a Pauli matrix. The same holds for $Y$ and $Z$, so every even power of $\sigma$ is $I$ and every odd power is $\sigma$',
      r'X^{2}=\begin{bmatrix}0&1\\1&0\end{bmatrix}\begin{bmatrix}0&1\\1&0\end{bmatrix}=I,\qquad\sigma^{2m}=I,\quad\sigma^{2m+1}=\sigma', f=False, st='', fs=38)
 + step(2, r'Split the series into even powers $n=2m$ and odd powers $n=2m+1$. Use $(-i)^{2m}=(-1)^{m}$ and $(-i)^{2m+1}=-i(-1)^{m}$',
      r'\begin{aligned}e^{-i\theta\sigma/2}&=\sum_{n}\frac{(-i\theta/2)^{n}}{n!}\sigma^{n}\\&=\Big[\sum_{m}\frac{(-1)^{m}(\theta/2)^{2m}}{(2m)!}\Big]I-i\Big[\sum_{m}\frac{(-1)^{m}(\theta/2)^{2m+1}}{(2m+1)!}\Big]\sigma\end{aligned}', fs=32)
 + step(3, r'Recognise the cosine and the sine: the brackets are their power series. At $\theta=\pi$ with $\sigma=X$ the cosine is $0$ and the sine is $1$',
      r'e^{-i\theta\sigma/2}=\cos\!\left(\tfrac{\theta}{2}\right)I-i\sin\!\left(\tfrac{\theta}{2}\right)\sigma;\qquad\theta=\pi,\;\sigma=X:\;\;-iX', fs=38),
 'Notes p. 26, Derivation 1.6 “the closed form of a Pauli exponential”. [inv 1.51]', 26),

slide(S16, 'The half angle',
 fig('halfangle', 1500, 450, 1500, 450, 'cos(theta/2) and sin(theta/2) for theta from 0 to 4 pi; at theta = 2 pi the cosine is -1 and the sine is 0', st='margin:0 auto')
 + p(r'The factors $\cos(\theta/2)$ and $\sin(\theta/2)$ of $e^{-i\theta\sigma/2}$ over two full turns. At $\theta=2\pi$ the cosine is $-1$ and the sine is $0$, so the operator is $-I$: the matrix returns to $I$ only at $4\pi$. At $2\pi$ every state is unchanged up to that sign, a global phase, so no experiment sees it.', fs=30, cls='ann', st='margin-top:10px')
 + '<div style="margin-top:20px">' + li(r'Chapter 2: a closed system evolves as $U(t)=e^{-iHt}$, with $H$ the Hamiltonian. That is this section with $\theta G$ replaced by $Ht$. What Chapter 2 adds is the claim that nature does it.', fs=34) + '</div>',
 'Notes p. 27–28, the figure “The two coefficients over two full turns” and the paragraph closing section 1.6. [inv 1.52]', 26),

slide(S16, 'Derivation 1.6: the half angle',
 step(1, r'Put $Z=\operatorname{diag}(1,-1)$ into the closed form: the sine term enters the two diagonal entries with opposite signs. Euler’s formula turns each entry into a phase',
      r'R_{z}(\theta)=\cos\tfrac{\theta}{2}\,I-i\sin\tfrac{\theta}{2}\,Z=\begin{bmatrix}\cos\tfrac{\theta}{2}-i\sin\tfrac{\theta}{2}&0\\0&\cos\tfrac{\theta}{2}+i\sin\tfrac{\theta}{2}\end{bmatrix}=\begin{bmatrix}e^{-i\theta/2}&0\\0&e^{i\theta/2}\end{bmatrix}', f=False, st='', fs=32)
 + step(2, r'Put in $\theta=\pi/3$: $\cos(\pi/6)=\tfrac{\sqrt3}{2}$, $\sin(\pi/6)=\tfrac12$. Each entry turns by half the angle. The <b>relative</b> phase between the entries is the whole angle, and only it changes predictions',
      r'R_{z}(\pi/3)=\begin{bmatrix}e^{-i\pi/6}&0\\0&e^{i\pi/6}\end{bmatrix},\qquad\frac{e^{i\pi/6}}{e^{-i\pi/6}}=e^{i\pi/3}', fs=32)
 + step(3, r'One and two full turns: $e^{\pm i\pi}=-1$, $e^{\pm2\pi i}=1$. The sign $-1$ is a global phase on one qubit. Each diagonal entry has modulus one at every angle, so $R_z(\theta)$ is unitary',
      r'R_{z}(2\pi)=\begin{bmatrix}e^{-i\pi}&0\\0&e^{i\pi}\end{bmatrix}=-I,\qquad R_{z}(4\pi)=\begin{bmatrix}e^{-2\pi i}&0\\0&e^{2\pi i}\end{bmatrix}=I', fs=32),
 'Notes p. 27, Derivation 1.6 “the half angle”. [inv 1.53]', 27),
]

P5 = [
opener('1.7', S17, ['Eigenvalues', 'Spectral decomposition', 'Functions of an operator', 'Evolution operator'],
 'Eigenvalues and projectors, the spectral theorem, and how a function acts on an operator.', 27),

slide(S17, 'Eigenvectors and eigenvalues',
 li(r'Most vectors are turned by an operator. A few come back along the same line, scaled by a number: the <b>eigenvectors</b>, and the numbers are the <b>eigenvalues</b>.', f=False)
 + li(r'$(A-\lambda I)|v\rangle=0$ has a non-zero solution only when $\det(A-\lambda I)=0$.')
 + li(r'For a $2\times2$ matrix this reads as below; both coefficients are read straight off the matrix:')
 + result(r'\lambda^{2}-(\operatorname{tr}A)\,\lambda+\det A=0', fs=48, st='margin:6px 0 24px;display:inline-block;padding:18px 50px')
 + li(r'What matters in an eigenvector is its <b>direction</b>: every non-zero multiple is an eigenvector too. Normalising leaves only a phase; for a quantum state that phase is global and unobservable, so an eigenvector is one physical state.'),
 'Notes p. 28, section 1.7, the paragraph on eigenvectors. [inv 1.54]', 27),

slide(S17, 'Derivation 1.7: why an eigenvalue makes the determinant vanish',
 step(1, r'Move everything to one side. Subtract $\lambda|v\rangle$ from both sides and write it as $\lambda I|v\rangle$',
      r'A|v\rangle=\lambda|v\rangle\iff(A-\lambda I)|v\rangle=0', f=False, st='', fs=46)
 + step(2, r'Ask for a non-zero solution. A matrix that sends a non-zero vector to zero cannot be inverted, and a matrix that cannot be inverted has determinant zero',
      r'\exists\,|v\rangle\ne0:\;(A-\lambda I)|v\rangle=0\iff\det(A-\lambda I)=0', st='margin-top:56px', fs=46),
 'Notes p. 28–29, Derivation 1.7 “why an eigenvalue makes the determinant vanish”. [inv 1.55]', 28),

slide(S17, 'The spectral decomposition',
 grid('1fr 780px',
  col(li(r'A Hermitian operator has an orthonormal basis of eigenvectors.', f=False),
      li(r'Take the projector onto each eigenvector, weight it by its eigenvalue, and add: the operator comes back.'),
      li(r'The second line is the resolution of the identity again, now in the eigenbasis of one operator.'),
      li(r'This is the shape of every measurement in Chapter 2: one outcome per distinct eigenvalue. Its eigenspace projector gives the probability and the state after it.', fs=34)),
  col(result(r'\begin{aligned}A&=\sum_{k}\lambda_{k}P_{k},\quad P_{k}=|v_{k}\rangle\langle v_{k}|\\P_{j}P_{k}&=\delta_{jk}P_{k},\quad\sum_{k}P_{k}=I\end{aligned}', fs=40, st='padding:28px 30px'),
      p('the spectral decomposition', fs=30, cls='ann', st='margin-top:10px'),
      p(r'For a repeated eigenvalue, its projectors add up to the projector onto its eigenspace.', fs=28, cls='ann', st='margin-top:6px')), gap=50, al='center'),
 'Notes p. 28, the formula box “the spectral decomposition” and the text around it. The orthonormal eigenbasis of a Hermitian operator is stated in the notes without proof. [inv 1.56]', 28),

slide(S17, 'Derivation 1.7: the spectral decomposition',
 step(1, r'Insert the eigenbasis. Its projectors resolve the identity; then use $A|v_k\rangle=\lambda_k|v_k\rangle$ term by term',
      r'\begin{aligned}A&=A\,I=A\sum_{k}|v_{k}\rangle\langle v_{k}|\\&=\sum_{k}\left(A|v_{k}\rangle\right)\langle v_{k}|=\sum_{k}\lambda_{k}|v_{k}\rangle\langle v_{k}|\end{aligned}', f=False, st='', fs=36)
 + step(2, r'Multiply two projectors. The middle factor is the inner product of two eigenvectors: $1$ when $j=k$ and $0$ otherwise',
      r'P_{j}P_{k}=|v_{j}\rangle\langle v_{j}|v_{k}\rangle\langle v_{k}|=\delta_{jk}\,P_{k}', fs=40)
 + step(3, r'Rebuild a matrix: weights $4$ on $P_+$ and $-1$ on $P_-$; the eigenvalues are read off the weights. Check: trace $3=4-1$, determinant $\tfrac94-\tfrac{25}{4}=-4=4\cdot(-1)$',
      r'4P_{+}-P_{-}=4\cdot\tfrac12\begin{bmatrix}1&1\\1&1\end{bmatrix}-\tfrac12\begin{bmatrix}1&-1\\-1&1\end{bmatrix}=\begin{bmatrix}\tfrac32&\tfrac52\\\tfrac52&\tfrac32\end{bmatrix}', fs=40),
 'Notes p. 29, Derivation 1.7 “the spectral decomposition”. [inv 1.57]', 28),

slide(S17, 'A function of an operator',
 li(r'Once an operator is written as $\sum_k\lambda_kP_k$, a function of it means one thing only: apply the function to the <b>eigenvalues</b>, and leave the projectors alone.', f=False)
 + result(r'f(A)=\sum_{k}f(\lambda_{k})\,P_{k}', fs=56, st='margin:10px 0 6px;display:inline-block;padding:22px 60px')
 + p('a function of an operator', fs=30, cls='ann', st='margin-bottom:22px')
 + li(r'It agrees with the power-series definition wherever that one exists (next slide). It also works for functions with no power series about zero, such as the square root.')
 + li(r'The case this course needs all the time: $e^{-iAt}=\sum_k e^{-i\lambda_kt}P_k$. It is what makes an evolution operator computable.'),
 'Notes p. 29, the formula box “a function of an operator” and the text after it. [inv 1.58]', 29),

slide(S17, 'Derivation 1.7: a function of an operator',
 step(1, r'Square the spectral form. Multiply the two sums out and use $P_jP_k=\delta_{jk}P_k$: only the terms with $j=k$ survive',
      r'A^{2}=\sum_{j,k}\lambda_{j}\lambda_{k}\,P_{j}P_{k}=\sum_{k}\lambda_{k}^{2}P_{k}', f=False, st='', fs=34)
 + step(2, r'Any power, then any series. Repeat Step 1 for each power. A power series $\sum c_nx^n$ that converges at every eigenvalue acts on each eigenvalue separately. A square root is defined by the same rule',
      r'A^{n}=\sum_{k}\lambda_{k}^{n}P_{k},\qquad f(A)=\sum_{n}c_{n}A^{n}=\sum_{k}\Big(\sum_{n}c_{n}\lambda_{k}^{n}\Big)P_{k}=\sum_{k}f(\lambda_{k})P_{k}', fs=34)
 + step(3, r'A square root by hand: the positive root of each eigenvalue. Square the answer to check: $\tfrac{25}{4}+\tfrac14=\tfrac{13}{2}$ on the diagonal, $-\tfrac54-\tfrac54=-\tfrac52$ off it',
      r'\begin{aligned}\sqrt{4P_{+}+9P_{-}}&=2P_{+}+3P_{-}=\begin{bmatrix}\tfrac52&-\tfrac12\\-\tfrac12&\tfrac52\end{bmatrix}\\\begin{bmatrix}\tfrac52&-\tfrac12\\-\tfrac12&\tfrac52\end{bmatrix}^{2}&=\begin{bmatrix}\tfrac{13}{2}&-\tfrac52\\-\tfrac52&\tfrac{13}{2}\end{bmatrix}=4P_{+}+9P_{-}\end{aligned}', fs=26),
 'Notes p. 29, Derivation 1.7 “a function of an operator”. [inv 1.59]', 29),

slide(S17, 'Example 1.9: a spectral decomposition end to end (1/2)',
 grid('480px 1fr',
  given(r'$A=\begin{bmatrix}2&1\\1&2\end{bmatrix}$.', r'its eigenvalues, its projectors, and $e^{-iAt}$.'),
  col(step(1, r'The characteristic equation. Take the square root of both sides of $(2-\lambda)^{2}=1$, keeping both signs', r'\begin{aligned}\det\begin{bmatrix}2-\lambda&1\\1&2-\lambda\end{bmatrix}&=(2-\lambda)^{2}-1=0\\\Longrightarrow\;2-\lambda=\pm1\;&\Longrightarrow\;\lambda=1,\;3\end{aligned}', st='', fs=36),
      step(2, r'Find the eigenvectors. Put each eigenvalue into $A-\lambda I$ and solve one row', r'\begin{aligned}\lambda=3:&\quad\begin{bmatrix}-1&1\\1&-1\end{bmatrix}v=0\Rightarrow v_{1}=v_{2},\quad v=\tfrac{1}{\sqrt2}(1,1)=|+\rangle\\\lambda=1:&\quad\begin{bmatrix}1&1\\1&1\end{bmatrix}v=0\Rightarrow v_{1}=-v_{2},\quad v=\tfrac{1}{\sqrt2}(1,-1)=|-\rangle\end{aligned}', st='margin-top:34px', fs=36)), gap=46, al='center'),
 'Notes p. 30, Example 1.9 (given, find, steps 1 and 2). Same matrix and results as the site scenes m1-eig, m1-spectral and m1-fofa. [inv 1.60]', 29),

slide(S17, 'Example 1.9: a spectral decomposition end to end (2/2)',
 grid('1fr 560px',
  col(step(3, r'Weight the projectors: each eigenvalue multiplies the projector onto its own eigenvector', r'A=3\,|+\rangle\langle+|+1\,|-\rangle\langle-|', f=False, st='', fs=44),
      step(4, r'Apply the function: replace each eigenvalue $\lambda$ by $e^{-i\lambda t}$ and keep the projectors', r'e^{-iAt}=e^{-3it}|+\rangle\langle+|+e^{-it}|-\rangle\langle-|', st='margin-top:34px', fs=44),
      step('✓', r'Check: $A(1,1)=(3,3)=3(1,1)$. The eigenvalues add to the trace, $3+1=4=2+2$, and multiply to the determinant, $3\times1=3=4-1$. At $t=0$ both exponentials are $1$, so the sum is $P_++P_-=I$, as any evolution operator must be at zero time', st='margin-top:34px')),
  box('Common error', r'Exponentiating the <b>entries</b> of $A$ instead of its eigenvalues. The next slide shows why that fails.', kind='red'), gap=50, al='center'),
 'Notes p. 30–31, Example 1.9 (steps 3 and 4, check, common error). [inv 1.60]', 30),

slide(S17, 'A function of an operator is never applied entry by entry',
 grid('1fr 1fr',
  box('Correct', [r'$e^{X}=\cosh(1)\,I+\sinh(1)\,X$', r'Entries $1.5431$ (diagonal) and $1.1752$ (off-diagonal). Eigenvalues $e$ and $e^{-1}$.'], kind='green', f=False),
  box('Entry by entry', [r'$\begin{bmatrix}1&e\\e&1\end{bmatrix}$', r'Eigenvalues $1\pm e$, and one of them is negative. So it is not the exponential of any Hermitian matrix.'], kind='red', f=False), gap=48, al='stretch')
 + '<div style="margin-top:40px">' + li(r'Here $X=\begin{bmatrix}0&1\\1&0\end{bmatrix}$. For a <b>diagonal</b> matrix, exponentiating the diagonal entries does give the right answer (the zeros off the diagonal must stay $0$, not become $e^{0}=1$). That is why testing on a diagonal matrix teaches the wrong lesson.') + '</div>',
 'Notes p. 31, the box “A function of an operator is never applied entry by entry”. [inv 1.61]', 30),

opener('1.8', S18, ['Kets and bras', 'Order shows shape', 'Order of operators', 'Matrix elements'],
 'The notation, read in a basis and without one.', 30),

slide(S18, 'Why use Dirac notation',
 li(r'Nothing in this chapter needed the notation. Every result was a statement about columns, rows and matrices, and could have been written that way.', f=False)
 + li(r'It is used for two reasons:')
 + grid('1fr 1fr',
     card('It needs no basis', 'It says which object is which without naming a basis.'),
     card('The order shows the shape', 'A bra before a ket is a number; a ket before a bra is an operator. A wrong order is visible on the page.'), gap=40, st='margin-top:10px'),
 'Notes p. 31, section 1.8, the opening paragraph. [inv 1.62]', 30),

slide(S18, 'The notation, read in a basis',
 table(['Written', 'Once a basis is chosen', 'What it is'],
       [[r'$|\psi\rangle$', r'a column of $n$ complex numbers', 'a state'],
        [r'$\langle\psi|$', 'the same column, conjugated and written as a row', 'a row'],
        [r'$\langle\phi|\psi\rangle$', 'row times column', 'one complex number'],
        [r'$|\phi\rangle\langle\psi|$', 'column times row', r'an $n\times n$ operator'],
        [r'$A|\psi\rangle$', 'matrix times column', 'another vector'],
        [r'$\langle\psi|A|\psi\rangle$', 'row times matrix times column', 'the expectation value of Chapter 2']], fs=36),
 'Notes p. 31, the table “Written / Once a basis is chosen / What it is”. [inv 1.63]', 31),

slide(S18, 'Order, and an operator with no matrix',
 li(r'A matrix multiplies a ket from the left. So the operator written <b>last</b> in a product, next to the ket, is applied <b>first</b>.', f=False)
 + li(r'A circuit that runs $H$, then $R_z$, then $H$ is the operator $HR_zH$. Circuit diagrams run left to right, algebra right to left: two orders for the same sequence.')
 + li(r'An operator can be written entirely in the notation. Insert the identity on both sides:')
 + result(r'A=\sum_{j,k}|e_{j}\rangle\langle e_{j}|A|e_{k}\rangle\langle e_{k}|,\qquad\langle e_{j}|A|e_{k}\rangle=A_{jk}', fs=46, st='margin:6px 0 22px')
 + li(r'The matrix is not a different object from the operator. It is the operator, <b>read in a basis</b>.'),
 'Notes p. 31, the paragraph after the table. [inv 1.62]', 31),

slide(S18, 'Example 1.10: an operator in Dirac notation (1/2)',
 grid('520px 1fr',
  given(r'$X=\begin{bmatrix}0&1\\1&0\end{bmatrix}$ and $|{+}\rangle=\tfrac{1}{\sqrt2}(|0\rangle+|1\rangle)$.', r'$X$ in Dirac notation, and $\langle{+}|X|{+}\rangle$ without matrices.'),
  col(step(1, r'Read off the matrix elements. $\langle e_j|X|e_k\rangle$ is the entry in row $j$ and column $k$', r'\begin{aligned}\langle0|X|0\rangle&=0,\quad\langle0|X|1\rangle=1\\\langle1|X|0\rangle&=1,\quad\langle1|X|1\rangle=0\end{aligned}', st='', fs=42),
      step(2, r'Write $X$ as outer products. Insert the identity on both sides; only the two non-zero elements leave a term, each the element times $|e_j\rangle\langle e_k|$', r'X=\sum_{j,k}|e_{j}\rangle\langle e_{j}|X|e_{k}\rangle\langle e_{k}|=|0\rangle\langle1|+|1\rangle\langle0|', st='margin-top:36px', fs=40)), gap=50, al='center'),
 'Notes p. 32, Example 1.10 (given, find, steps 1 and 2). Same data as site scene m1-dirac-ex. [inv 1.64]', 31),

slide(S18, 'Example 1.10: an operator in Dirac notation (2/2)',
 grid('1fr 560px',
  col(step(3, r'Act on the plus state. Of the four products, the two that contain $\langle1|0\rangle$ or $\langle0|1\rangle$ are zero', r'\begin{aligned}X|{+}\rangle&=\tfrac{1}{\sqrt2}\left(|0\rangle\langle1|1\rangle+|1\rangle\langle0|0\rangle\right)\\&=\tfrac{1}{\sqrt2}(|0\rangle+|1\rangle)=|{+}\rangle\\\langle{+}|X|{+}\rangle&=\langle{+}|{+}\rangle=1\end{aligned}', f=False, st='', fs=38),
      step('✓', r'Check: $|{+}\rangle$ is an eigenvector of $X$ with eigenvalue $1$, so $\langle{+}|X|{+}\rangle$ must be $1\cdot\langle{+}|{+}\rangle=1$', st='margin-top:40px')),
  box('Common error', r'Reading $|0\rangle\langle1|$ as sending $|0\rangle$ to $|1\rangle$. The bra $\langle1|$ meets the input first: $|0\rangle\langle1|$ sends $|1\rangle$ to $|0\rangle$, and sends $|0\rangle$ to zero.', kind='red'), gap=50, al='center'),
 'Notes p. 32, Example 1.10 (step 3, check, common error). [inv 1.64]', 32),
]

P6 = [
opener('1.9', S19, ['Square-integrable functions', 'Integral inner product', 'Completeness', 'Parseval', 'Truncation error'],
 'Functions as vectors: the same construction with an integral in place of a sum.', 32),

slide(S19, 'Functions are vectors too',
 grid('1fr 700px',
  col(li(r'A column labels its entries with integers. A function labels them with a continuous coordinate. The same construction uses an <b>integral</b> in place of a sum.', f=False),
      li(r'A function belongs to $L^{2}[a,b]$ when $|f|^{2}$ has a finite integral. It then has a finite norm and, if the norm is not zero, can be normalised.'),
      li(r'Example: $\sin x/\sqrt\pi$ and $\cos x/\sqrt\pi$ are orthonormal on $[-\pi,\pi]$. Their curves cross, but orthogonality is decided by the integral of their product.')),
  col(result(r'\begin{aligned}\langle f|g\rangle&=\int_a^b f^{*}(x)\,g(x)\,\mathrm dx\\\|f\|^{2}&=\int_a^b |f(x)|^{2}\,\mathrm dx\end{aligned}', fs=46, st='padding:28px 40px'),
      p('the function-space inner product', fs=30, cls='ann', st='margin-top:10px')), gap=50, al='center'),
 'Notes p. 32, section 1.9 and the formula box “the function-space inner product”. [inv 1.65, 1.66]', 32),

slide(S19, 'Derivation 1.9: inner products of functions',
 step(1, r'Sine and cosine are orthogonal. With $u=\sin x/\sqrt\pi$, $v=\cos x/\sqrt\pi$, both real, the conjugate does nothing. $\sin x\cos x$ is odd (it changes sign with $x$), so over an interval centred on $0$ the two halves cancel',
      r'\langle u|v\rangle=\tfrac{1}{\pi}\int_{-\pi}^{\pi}\sin x\cos x\,\mathrm{d}x=0', f=False, st='', fs=40)
 + step(2, r'The sine has length one. Use $\sin^{2}x=\tfrac12(1-\cos2x)$; the cosine runs over two full periods and integrates to $0$. The factor $\tfrac1\pi$ was chosen to make the result $1$',
      r'\|u\|^{2}=\tfrac{1}{\pi}\int_{-\pi}^{\pi}\tfrac12\left(1-\cos2x\right)\mathrm{d}x=\tfrac{1}{\pi}\left(\tfrac12\cdot2\pi-0\right)=1', fs=40)
 + step(3, r'A constant function. The squared norm is the area under $|f|^{2}$. To normalise, divide by $2$: $f(x)/2=\tfrac12$ has length one',
      r'f(x)=1\text{ on }[0,4]:\quad\|f\|^{2}=\int_{0}^{4}1^{2}\,\mathrm{d}x=4,\qquad\|f\|=2', fs=40),
 'Notes p. 33–34, Derivation 1.9 “inner products of functions”. [inv 1.67]', 33),

slide(S19, 'Completeness, Parseval and truncation',
 li(r'An orthonormal family is <b>complete</b> when no non-zero vector is orthogonal to every member. Then the inner products with the basis recover the function.', f=False)
 + li(r'Fourier expansion is this statement for the normalised constant, sine and cosine functions on a finite interval.')
 + result(r'|f\rangle=\sum_{n=1}^{\infty}c_n|u_n\rangle,\quad c_n=\langle u_n|f\rangle;\qquad\|f\|^{2}=\sum_{n=1}^{\infty}|c_n|^{2},\quad\Big\|f-\sum_{n=1}^{N}c_nu_n\Big\|^{2}=\sum_{n>N}|c_n|^{2}', fs=36, st='margin:8px 0 6px')
 + p('completeness, Parseval and truncation', fs=28, cls='ann', st='margin-bottom:8px')
 + li(r'Parseval turns the coefficient tail into the <b>exact</b> squared error of the truncated sum. It guarantees convergence in norm, not uniform or pointwise convergence.'),
 'Notes p. 33, the paragraph on completeness and the formula box “completeness, Parseval and truncation”. Completeness of the Fourier family is stated in the notes without proof. [inv 1.68]', 33),

slide(S19, 'Derivation 1.9: Parseval and the truncation error',
 step(1, r'Expand the squared norm. The coefficients of the first argument are conjugated; orthonormality, $\langle u_m|u_n\rangle=\delta_{mn}$, keeps only the terms with $m=n$',
      r'\begin{aligned}\|f\|^{2}&=\Big\langle\sum_{m}c_{m}u_{m}\Big|\sum_{n}c_{n}u_{n}\Big\rangle\\&=\sum_{m,n}c_{m}^{*}c_{n}\langle u_{m}|u_{n}\rangle=\sum_{n}|c_{n}|^{2}\end{aligned}', f=False, st='', fs=32)
 + step(2, r'The error of a truncated sum is itself an expansion, in the terms that were left out. Step 1 applies to it unchanged',
      r'f-\sum_{n=1}^{N}c_{n}u_{n}=\sum_{n>N}c_{n}u_{n}\;\Longrightarrow\;\Big\|f-\sum_{n=1}^{N}c_{n}u_{n}\Big\|^{2}=\sum_{n>N}|c_{n}|^{2}', fs=34)
 + step(3, r'An example: $|c_1|^{2}=0.5$, $|c_2|^{2}=0.3$, $|c_3|^{2}=0.2$, every other $c_n$ zero; keep the first two terms. Only the third coefficient is outside them',
      r'\|f\|^{2}=0.5+0.3+0.2=1,\qquad\text{squared error with }N=2:\;0.2=20\%\text{ of }\|f\|^{2}', fs=34),
 'Notes p. 33, Derivation 1.9 “Parseval and the truncation error”. [inv 1.69]', 33),

slide(S19, 'Two tests that a plot cannot replace',
 grid('1fr 1fr',
  box('Membership in L²', [r'A function can be finite at every point and still have an infinite squared norm on an unbounded interval.', r'<b>Test the integral</b> of $|f|^{2}$.'], kind='red', f=False),
  box('The error of a truncation', [r'A truncated Fourier plot can look accurate while its pointwise error is poor at selected coordinates.', r'<b>Use the coefficient tail</b> for the norm error.'], kind='red', f=False), gap=48, al='stretch'),
 'Notes p. 34, the box “Two tests that a plot cannot replace”. [inv 1.70]', 33),

summary(S110, 'Summary (1/2)', 'States, phase and operators built from states',
 li(r'A state is a normalised column of complex amplitudes. Its coefficients in an orthonormal basis are inner products with that basis; they change when the basis does, while the state does not.', f=False, fs=36)
 + li(r'The inner product conjugates its first argument. Nearly every wrong answer in this chapter is a missing conjugate.', fs=36)
 + li(r'A phase on the whole state is not physical and may be dropped. A phase between two terms is physical and may never be dropped.', fs=36)
 + li(r'A ket beside a bra is an operator. The projectors of an orthonormal basis add to the identity, and inserting that identity is a derivation step with a name.', fs=36),
 'Notes p. 34–35, section 1.10, summary points 1–4. [inv 1.71]', 33),

summary(S110, 'Summary (2/2)', 'Systems, observables, gates and functions',
 li(r'Two systems make one by the tensor product, so dimensions multiply and $n$ qubits carry $2^{n}$ amplitudes. A measurement returns $n$ bits.', f=False, fs=34)
 + li(r'Hermitian means real eigenvalues and an orthonormal eigenbasis: what an observable needs. Unitary means every inner product is preserved: what a gate needs. For real $\theta$, the exponential of $-i\theta$ times a Hermitian operator is unitary.', fs=34)
 + li(r'A function of an operator acts on its eigenvalues and leaves its projectors alone.', fs=34)
 + li(r'Square-integrable functions are vectors with an integral inner product. In a complete orthonormal basis, Parseval gives both the norm and the exact truncation error.', fs=34),
 'Notes p. 34, section 1.10, summary points 5–8. [inv 1.71]', 34),

summary(S110, 'Six lines, and four errors', 'What to write without looking, and what costs a whole question',
 box('Six lines to be able to write without looking', '<div class="M" style="font-size:40px;margin:0">' + esc(r'\begin{aligned}&\langle a|b\rangle=\textstyle\sum_k a_k^{*}b_k\qquad v_j=\langle e_j|v\rangle\qquad\textstyle\sum_k|e_k\rangle\langle e_k|=I\\&A=\textstyle\sum_k\lambda_kP_k\qquad f(A)=\textstyle\sum_kf(\lambda_k)P_k\qquad e^{-i\theta\sigma/2}=\cos(\theta/2)I-i\sin(\theta/2)\sigma\end{aligned}') + '</div>', kind='green', f=False)
 + box('Four errors that cost a whole question', r'A missing conjugate in an inner product. A phase cancelled as global when it sat on one branch of a superposition. A function of a matrix applied entry by entry. A two-qubit state written in the other bit order: not an approximately wrong answer, but an answer to a different question.', kind='red', st='margin-top:30px', fs=32),
 'Notes p. 34–35, the boxes “Six lines to be able to write without looking” and “Four errors that cost a whole question”. [inv 1.72, 1.73]', 34),

f'''<section class="slide" data-p="">
 <div class="hd"><div class="crumb"><p>{CRUMB}</p><p class="eb">Credit</p></div><h2>About this course</h2>{RULE}</div>
 <div class="stage">
  <p class="lead" style="font-size:36px">This course is an adaptation. Its syllabus and the sequence of topics it teaches derive from <b>Quantum Computing Lectures</b> by Aleksandr Krasnok, <a href="https://github.com/AlexKrasnok/quantum-computing-lectures" class="url">github.com/AlexKrasnok/quantum-computing-lectures</a>, used under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Every scene, figure, laboratory and question here is written for this artifact.</p>
  <p class="lead" style="font-size:30px;margin-top:40px;color:#4E5370">Textbook anchors for this chapter: <b>NC 2.1</b>, <b>NC 2.2.2</b> and <b>NC 2.2.7</b> in Nielsen and Chuang, <i>Quantum Computation and Quantum Information</i>, tenth anniversary edition.</p>
 </div>
 <aside>The credit line the licence requires, unchanged, and the NC anchors of Chapter 1.</aside>
</section>
''',
]

PARTS = [P1, P2, P3, P4, P5, P6]
