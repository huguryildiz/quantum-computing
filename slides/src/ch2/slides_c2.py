"""The slides of the Ch. 2 deck, one list per part. Source: lecture notes, Chapter 2 (pp. 35-57),
notes/src/c2.js. gen.py turns PARTS into part*.body.html."""
from gen import *

S20 = 'States, Measurement and Dynamics'
S21 = 'The Born Rule'
S22 = 'Projective Measurement'
S23 = 'Observables'
S24 = 'Compatibility and Uncertainty'
S25 = 'The Pauli Algebra'
S26 = 'Dynamics'
S27 = 'Finite Shots'
S28 = 'Summary'

COVER = '''<section class="slide cover" data-p="">
 <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">
  <div>
   <p class="cv-eb">EE 5XX &nbsp;•&nbsp; Quantum Computing</p>
   <svg width="200" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 52px"><rect width="200" height="8" fill="#C8102E"/></svg>
   <p class="cv-ch">CHAPTER 2</p>
   <p class="cv-t" style="margin-top:18px">States, Measurement<br>and Dynamics</p>
  </div>
  <p class="bignum">2</p>
 </div>
 <div class="cv-band"><p><b>Dr. Huseyin Ugur Yildiz</b> &nbsp;·&nbsp; Lecture notes, Chapter 2 &nbsp;·&nbsp; Module 2 of the course site</p></div>
 <aside>Cover of the Chapter 2 deck.</aside>
</section>
'''

CONTENTS = f'''<section class="slide" data-p="">
 <div class="hd"><div class="crumb"><p>{CRUMB}</p><p class="eb">Contents</p></div><h2>What this chapter covers</h2>{RULE}</div>
 <div class="stage">
  <div class="toc" style="display:grid;grid-template-columns:1fr 1fr;gap:0 70px">
   <div><p><b>2.1</b>The Born rule</p><p><b>2.2</b>Projective measurement</p><p><b>2.3</b>Observables</p><p><b>2.4</b>Compatibility and uncertainty</p></div>
   <div><p><b>2.5</b>The Pauli algebra</p><p><b>2.6</b>Dynamics</p><p><b>2.7</b>Finite shots</p><p><b>2.8</b>Summary</p></div>
  </div>
 </div>
 <aside>The eight sections of Chapter 2, in the order of the notes.</aside>
</section>
'''

# ---------------------------------------------------------------- part 1: opening and 2.1
P1 = [COVER, CONTENTS,

slide(S20, 'From a language to a laboratory',
 li(r'Chapter 1 built a language. This chapter adds the four statements that connect it to an experiment.', f=False)
 + li(r'They are <b>postulates</b>: they are not derived from anything. They are what experiment has found to hold, and everything after them follows.')
 + grid('1fr 1fr',
     card('Already used', [r'<b>State:</b> a pure state is a normalised vector. Two vectors that differ by a global phase are the same physical state.', r'<b>Composition:</b> two systems combine by the tensor product.']),
     card('This chapter', [r'<b>Evolution:</b> how a state changes in time.', r'<b>Measurement:</b> what happens when a state is read.'], kind='green'), gap=40, al='stretch', st='margin-top:30px'),
 'Notes p. 35, the chapter opening (two paragraphs). [inv 2.1]', 35),

slide(S20, 'Evolution and measurement',
 grid('1fr 1fr',
  box('Evolution', [r'A closed system evolves by a unitary operator $U(t)=e^{-iHt}$, where $H$ is a Hermitian operator.', '<div class="M" style="font-size:44px;margin:18px 0 0">' + esc(r'|\psi(t)\rangle=e^{-iHt}|\psi(0)\rangle') + '</div>'], kind='green', f=False),
  box('Measurement', [r'A measurement returns <b>one</b> outcome.', r'The probability of each outcome is fixed by the state.', r'The measurement can leave the state <b>changed</b>.'], kind='green'), gap=48, al='stretch')
 + p(r'Everything in this chapter is one of those two.', fs=36, st='margin-top:40px'),
 'Notes p. 35, the box “Evolution and measurement”. [inv 2.2]', 35),

opener('2.1', S21, ['Probability amplitudes', 'Modulus squared', 'Choosing a basis', 'Distinguishing states'],
 'The one rule that turns an amplitude into something a laboratory can count.', 35),

slide(S21, 'The Born rule',
 grid('1fr 640px',
  col(li(r'An amplitude cannot be observed. The Born rule turns it into something a laboratory can count.', f=False),
      li(r'Measure in an orthonormal basis $\{|n\rangle\}$. The probability of outcome $n$ is the <b>squared modulus</b> of the coefficient.'),
      li(r'The coefficients of Chapter 1 now have a name: <b>probability amplitudes</b>.'),
      li(r'That the probabilities add to one is a theorem, not a second postulate. Normalisation was the bookkeeping; this is what it was for.')),
  col(result(r'p(n)=\left|\langle n|\psi\rangle\right|^{2}', fs=56, st='padding:34px 44px'),
      p('the Born rule', fs=30, cls='ann', st='margin-top:12px')), gap=60, al='center'),
 'Notes p. 35, section 2.1 and the formula box “the Born rule”. [inv 2.3, 2.4]', 35),

slide(S21, 'Derivation 2.1: Born probabilities are a distribution',
 step(1, r'Each probability is a squared modulus. A squared modulus is real and never negative, so the rule always gives a number that can be a probability',
      r'p(n)=\left|\langle n|\psi\rangle\right|^{2}=\langle n|\psi\rangle^{*}\langle n|\psi\rangle\ge0', f=False, st='', fs=38)
 + step(2, r'Add them up. Write $\langle n|\psi\rangle^{*}$ as $\langle\psi|n\rangle$. The sum in the bracket is the resolution of the identity, and the state is normalised',
      r'\sum_{n}p(n)=\sum_{n}\langle\psi|n\rangle\langle n|\psi\rangle=\langle\psi|\Big(\sum_{n}|n\rangle\langle n|\Big)|\psi\rangle=\langle\psi|\psi\rangle=1', fs=38)
 + step(3, r'A phase on one amplitude cancels. So $(3|0\rangle+4i|1\rangle)/5$ and $(3|0\rangle+4|1\rangle)/5$ give the same $\tfrac{9}{25}$ and $\tfrac{16}{25}$ in this basis',
      r'\left|e^{i\varphi}c_{n}\right|^{2}=\left(e^{-i\varphi}c_{n}^{*}\right)\left(e^{i\varphi}c_{n}\right)=|c_{n}|^{2}', fs=38),
 'Notes p. 35–36, Derivation 2.1 “Born probabilities are a distribution”. [inv 2.5]', 35),

slide(S21, 'The modulus, not the square',
 grid('1fr 1fr',
  box('Wrong: the square', [r'For $c=\tfrac{4i}{5}$:', '<div class="M" style="font-size:46px;margin:14px 0">' + esc(r'c^{2}=-\tfrac{16}{25}') + '</div>', r'A negative probability.'], kind='red', f=False),
  box('Right: the squared modulus', [r'For $c=\tfrac{4i}{5}$:', '<div class="M" style="font-size:46px;margin:14px 0">' + esc(r'|c|^{2}=c^{*}c=\tfrac{16}{25}') + '</div>', r'Never negative.'], kind='green', f=False), gap=48, al='stretch')
 + li(r'$p(n)$ is $|c_{n}|^{2}$, never $c_{n}^{2}$. Squaring the coefficient instead of its modulus is the commonest first error in the subject.')
 + li(r'A negative or complex “probability” almost always comes from this mistake.'),
 'Notes p. 36, the box “The modulus, not the square”. [inv 2.6]', 36),

slide(S21, 'Example 2.1: Born probabilities (1/2)',
 grid('540px 1fr',
  given(r'$|\psi\rangle=\tfrac{1}{\sqrt6}\left(|0\rangle+(1+2i)|1\rangle\right)$, measured in the computational basis.', r'$p(0)$ and $p(1)$.'),
  col(step(1, r'Read off the amplitudes. In the computational basis they are the entries of the column', r'c_{0}=\langle0|\psi\rangle=\tfrac{1}{\sqrt6},\qquad c_{1}=\langle1|\psi\rangle=\tfrac{1+2i}{\sqrt6}', st='', fs=42),
      step(2, r'Square the moduli. Multiply each amplitude by its conjugate; the cross terms $\pm2i$ cancel', r'\begin{aligned}p(0)&=\tfrac16\\p(1)&=\tfrac{(1-2i)(1+2i)}{6}=\tfrac{1+4}{6}=\tfrac56\end{aligned}', st='margin-top:36px', fs=42)), gap=56, al='center'),
 'Notes p. 36, Example 2.1 (given, find, steps 1 and 2). Same data as site scene m2-born-ex. [inv 2.7]', 36),

slide(S21, 'Example 2.1: Born probabilities (2/2)',
 grid('1fr 1fr',
  col(step('✓', r'Check: the two probabilities add to one. The sum is one because the state was normalised: $1+5=6$ under the root', r'p(0)+p(1)=\tfrac16+\tfrac56=1', f=False, st='', fs=44),
      result(r'p(0)=\tfrac16,\qquad p(1)=\tfrac56', st='margin-top:40px;display:inline-block')),
  box('Common error', [r'Squaring the amplitude instead of its modulus:', '<div class="M" style="font-size:42px;margin:14px 0">' + esc(r'(1+2i)^{2}=-3+4i') + '</div>', r'That is not even a real number. Always use $|c|^{2}=c^{*}c$.'], kind='red'), gap=56, al='center'),
 'Notes p. 36, Example 2.1 (check, common error). [inv 2.7]', 36),

slide(S21, 'Two things called “changing the basis”',
 grid('1fr 1fr 1fr',
  card('Passive: new coordinates', [r'Rewrite the same state and the same operator in another orthonormal basis.', r'Every prediction is <b>unchanged</b>.']),
  card('Active: a transformation', [r'A gate or a physical evolution moves the state; coordinates and $A$ stay fixed.', r'Probabilities <b>generally change</b>.'], kind='red'),
  card('Choosing what to measure', [r'An instrument that measures in the $X$ eigenbasis is a <b>different instrument</b> from one that measures in the $Z$ eigenbasis: its projectors differ.', r'The same state can give a different distribution.'], kind='green'), gap=30, al='stretch')
 + result(r'\begin{aligned}\text{passive:}\quad&|\psi\rangle^{\prime}=V^{\dagger}|\psi\rangle,\quad A^{\prime}=V^{\dagger}AV,\quad\langle\psi|A|\psi\rangle=\langle\psi^{\prime}|A^{\prime}|\psi^{\prime}\rangle\\\text{active:}\quad&|\psi\rangle\longmapsto U|\psi\rangle\quad\text{with the coordinates and }A\text{ fixed}\end{aligned}', fs=38, st='margin-top:34px;padding:22px 36px'),
 'Notes p. 37, the paragraph on two kinds of basis change and the formula box “passive coordinates against an active transformation”. Choosing a new measurement basis changes the projectors of the apparatus: a third operation. [inv 2.8]', 37),

slide(S21, 'One state, three instruments',
 grid('1fr 560px',
  fig('threebases', 1040, 560, 1040, 560, 'Outcome probabilities of one state in the Z, X and Y bases'),
  col(li(r'The state is that of Example 2.2: $|\psi\rangle=\tfrac12\left(\sqrt3\,|0\rangle+|1\rangle\right)$.', f=False),
      li(r'The three groups are the eigenbases of $Z$, $X$ and $Y$. The bars are computed from the state.'),
      li(r'Nothing about the state changed between the three groups. The <b>apparatus</b> did.')), gap=50, al='center'),
 'Notes p. 37, the figure “One state, read by three different instruments”, drawn here for the state of Example 2.2. [inv 2.9]', 37),

slide(S21, 'Example 2.2: one state, three bases (1/2)',
 grid('520px 1fr',
  given(r'$|\psi\rangle=\tfrac12\left(\sqrt3\,|0\rangle+|1\rangle\right)$, measured in $Z$, in $X$ and in $Y$.', r'the outcome probabilities in each basis, and which measurement gives the most certain answer.'),
  col(step(1, r'The $Z$ basis. The amplitudes are the entries of the column', r'p(0)=\left|\tfrac{\sqrt3}{2}\right|^{2}=\tfrac34,\qquad p(1)=\left|\tfrac12\right|^{2}=\tfrac14', st='', fs=40),
      step(2, r'The $X$ basis. Take the inner product with $|+\rangle=(|0\rangle+|1\rangle)/\sqrt2$, then square. The other outcome has $p(-)=\tfrac{2-\sqrt3}{4}\approx0.067$', r'\begin{aligned}\langle+|\psi\rangle&=\tfrac{1}{\sqrt2}\cdot\tfrac{\sqrt3+1}{2}\\p(+)&=\tfrac{(\sqrt3+1)^{2}}{8}=\tfrac{4+2\sqrt3}{8}=\tfrac{2+\sqrt3}{4}\approx0.933\end{aligned}', st='margin-top:30px', fs=40)), gap=50, al='center'),
 'Notes p. 37, Example 2.2 (given, find, steps 1 and 2). Same data as site scene m2-bases-ex. [inv 2.10]', 37),

slide(S21, 'Example 2.2: one state, three bases (2/2)',
 grid('1fr 600px',
  col(step(3, r'The $Y$ basis. The bra of $|{+}i\rangle=(|0\rangle+i|1\rangle)/\sqrt2$ carries $-i$. The state has no imaginary part, so both $Y$ outcomes have probability $\tfrac12$', r'\langle{+}i|\psi\rangle=\tfrac{1}{\sqrt2}\cdot\tfrac{\sqrt3-i}{2},\qquad p({+}i)=\tfrac{3+1}{8}=\tfrac12', f=False, st='', fs=40),
      step('✓', r'Check: in each basis the two probabilities add to one. The most certain answer comes from $X$: $0.933$, against $0.75$ in $Z$ and $0.5$ in $Y$', st='margin-top:36px')),
  box('Common error', [r'Mixing probabilities instead of amplitudes:', '<div class="M" style="font-size:38px;margin:14px 0">' + esc(r'p(+)\ne\tfrac34\cdot\tfrac12+\tfrac14\cdot\tfrac12=\tfrac12') + '</div>', r'That drops the cross term. Add the amplitudes first, then square.'], kind='red'), gap=50, al='center'),
 'Notes p. 37–38, Example 2.2 (step 3, check, common error). [inv 2.10]', 38),

slide(S21, 'And what a change of basis costs',
 li(r'Real hardware measures in <b>one</b> basis only, almost always the computational one.', f=False)
 + li(r'To measure $X$: apply a gate that rotates the $X$ eigenstates onto the computational ones, then measure as usual.')
 + box('The cost', r'A change of measurement basis costs a gate. That gate has an error. A scheme that needs many bases pays for each of them.', kind='red', st='margin-top:34px', fs=36),
 'Notes p. 38, the box “And what a change of basis costs”. [inv 2.11]', 38),

slide(S21, 'When can two states be told apart?',
 grid('1fr 1fr',
  card('Orthogonal: $\\langle a|b\\rangle=0$', [r'Measure with $P_{a}=|a\rangle\langle a|$ and $I-P_{a}$.', r'On $|a\rangle$ the first outcome is certain. On $|b\rangle$ it has probability $|\langle a|b\rangle|^{2}=0$.', r'One copy is enough: <b>perfectly distinguishable</b>.'], kind='green'),
  card('Not orthogonal', [r'No measurement tells them apart with certainty from one copy.', r'If each is sent half the time, the best guess succeeds with probability $\tfrac12(1+\sin\theta)$.'], kind='red'), gap=44, al='stretch')
 + result(r'p_{\text{correct}}=\tfrac12(1+\sin\theta),\qquad\cos\theta=|\langle a|b\rangle|', fs=44, st='margin-top:34px'),
 'Notes p. 38, the paragraph before Derivation 2.1 “the best guess between two states”. The derivation is for two real states, each sent half the time. [inv 2.12]', 38),

slide(S21, 'Derivation 2.1: the best guess between two states (1/2)',
 step(1, r'Place the basis symmetrically. $|a\rangle$ and $|b\rangle$ are real and $\theta$ apart; each is sent half the time. The two measurement vectors are $\pi/2$ apart. Share the leftover angle $\tfrac{\pi}{2}-\theta$ equally between the two sides, and read $m_{a}$ as “guess $a$”',
      r'|m_{a}\rangle\perp|m_{b}\rangle,\qquad\angle(a,m_{a})=\angle(b,m_{b})=\tfrac12\left(\tfrac{\pi}{2}-\theta\right)', f=False, st='', fs=42)
 + step(2, r'The chance of a right guess. For real unit vectors the overlap is the cosine of the angle between them, and the two terms are equal',
      r'p_{\text{correct}}=\tfrac12\left|\langle m_{a}|a\rangle\right|^{2}+\tfrac12\left|\langle m_{b}|b\rangle\right|^{2}=\cos^{2}\!\left(\tfrac{\pi}{4}-\tfrac{\theta}{2}\right)', fs=42, st='margin-top:40px'),
 'Notes p. 38, Derivation 2.1 “the best guess between two states” (steps 1 and 2). Same steps as site scene m2-distinguish-b. [inv 2.12]', 38),

slide(S21, 'Derivation 2.1: the best guess between two states (2/2)',
 step(3, r'Use the double-angle rule $\cos^{2}u=\tfrac12(1+\cos2u)$ and $\cos(\pi/2-\theta)=\sin\theta$',
      r'p_{\text{correct}}=\tfrac12\left(1+\cos\left(\tfrac{\pi}{2}-\theta\right)\right)=\tfrac12(1+\sin\theta)', f=False, st='', fs=42,
      after=r'At $\theta=\pi/4$: $\tfrac12\left(1+\tfrac{\sqrt2}{2}\right)\approx0.854$. At $\theta=\pi/2$: $1$. At $\theta=0$: $\tfrac12$, a blind guess.')
 + step(4, r'Why the symmetric choice is best. Put the basis at angle $u$ beyond $|a\rangle$ and $c-u$ beyond $|b\rangle$, with $c=\tfrac{\pi}{2}-\theta$. The chance is largest at $u=c/2$, the symmetric choice of Step 1',
      r'p_{\text{correct}}(u)=\tfrac12+\tfrac12\cos c\,\cos(2u-c)', fs=44, st='margin-top:40px'),
 'Notes p. 39, Derivation 2.1 “the best guess between two states” (steps 3 and 4). [inv 2.12]', 39),
]

# ---------------------------------------------------------------- part 2: 2.2
P2 = [
opener('2.2', S22, ['Projectors', 'Repeated eigenvalues', 'The update rule', 'POVMs', 'Readout error'],
 'The general form of a measurement, what it does to the state, and a readout that sometimes lies.', 39),

slide(S22, 'A projective measurement',
 grid('1fr 660px',
  col(li(r'The Born rule was written for a basis. The general form uses the <b>projectors</b> $P_{a}$ of the spectral decomposition instead.', f=False),
      li(r'<b>Orthogonality</b> makes the outcomes exclusive. <b>Completeness</b> makes the probabilities add to one.'),
      li(r'When every projector has rank one, this is $p(a)=|\langle a|\psi\rangle|^{2}$ again.'),
      li(r'The new case is a repeated eigenvalue. Its projector has higher rank: the instrument reports a number and cannot tell apart the states inside that eigenspace.')),
  col(result(r'\begin{aligned}p(a)&=\langle\psi|P_{a}|\psi\rangle\\P_{j}P_{k}&=\delta_{jk}P_{k}\\\textstyle\sum_{a}P_{a}&=I\end{aligned}', fs=48, st='padding:30px 40px'),
      p('a projective measurement', fs=30, cls='ann', st='margin-top:12px')), gap=56, al='center'),
 'Notes p. 39, section 2.2 and the formula box “a projective measurement”. [inv 2.13, 2.14]', 39),

slide(S22, 'Derivation 2.2: projector probabilities are a distribution',
 step(1, r'Each probability is a squared length. A projector is Hermitian and squares to itself, so $P_{a}=P_{a}^{\dagger}P_{a}$. A squared length is never negative',
      r'p(a)=\langle\psi|P_{a}|\psi\rangle=\langle\psi|P_{a}^{\dagger}P_{a}|\psi\rangle=\left\|P_{a}|\psi\rangle\right\|^{2}\ge0', f=False, st='', fs=38)
 + step(2, r'The probabilities add to one. Move the sum between the bra and the ket, then use completeness',
      r'\sum_{a}p(a)=\langle\psi|\Big(\sum_{a}P_{a}\Big)|\psi\rangle=\langle\psi|I|\psi\rangle=1', fs=38)
 + step(3, r'Rank one gives the Born rule. For the state of Example 2.3, the rank-two projector gives $p(+1)=\tfrac23$, the rank-one projector gives $p(-1)=\left|\tfrac{1}{\sqrt3}\right|^{2}=\tfrac13$, and the two add to one',
      r'P_{n}=|n\rangle\langle n|\;\Longrightarrow\;p(n)=\langle\psi|n\rangle\langle n|\psi\rangle=\left|\langle n|\psi\rangle\right|^{2}', fs=38),
 'Notes p. 39–40, Derivation 2.2 “projector probabilities are a distribution”. [inv 2.15]', 40),

slide(S22, 'The update rule',
 grid('1fr 620px',
  col(li(r'A measurement also changes the state. After outcome $a$, what is left is the projected state, put back to length one.', f=False),
      li(r'A projector shortens a state. The <b>squared</b> length it removes is the probability of the other outcomes; the division renormalises.'),
      li(r'Measure the same observable again at once: $P_{a}|\psi_{a}\rangle=|\psi_{a}\rangle$, so the same reading comes back with certainty.'),
      li(r'That is what makes a reading mean something, and it is what the word <b>projective</b> names.')),
  col(result(r'|\psi_{a}\rangle=\frac{P_{a}|\psi\rangle}{\sqrt{p(a)}}', fs=56, st='padding:30px 44px'),
      p('the update rule', fs=30, cls='ann', st='margin-top:12px')), gap=56, al='center'),
 'Notes p. 40, the formula box “the update rule” and the text after it. [inv 2.16]', 40),

slide(S22, 'Example 2.3: a degenerate reading (1/2)',
 grid('500px 1fr',
  given(r'$A=\operatorname{diag}(1,1,-1)$ is measured on $|\psi\rangle=\tfrac{1}{\sqrt3}\left(|0\rangle+|1\rangle+|2\rangle\right)$, and the reading is $+1$.', r'the probability of that reading and the state afterwards.'),
  col(step(1, r'Project. The projector keeps the parts along $|0\rangle$ and $|1\rangle$ and removes the part along $|2\rangle$', r'P_{+1}|\psi\rangle=\left(|0\rangle\langle0|+|1\rangle\langle1|\right)|\psi\rangle=\tfrac{1}{\sqrt3}\left(|0\rangle+|1\rangle\right)', st='', fs=38),
      step(2, r'Renormalise. The probability is the squared length of the projected state. Divide by its square root: $\tfrac{1}{\sqrt3}\big/\sqrt{\tfrac23}=\tfrac{1}{\sqrt2}$', r'\begin{aligned}p(+1)&=\left\|P_{+1}|\psi\rangle\right\|^{2}=\tfrac23\\|\psi_{+1}\rangle&=\frac{\tfrac{1}{\sqrt3}\left(|0\rangle+|1\rangle\right)}{\sqrt{2/3}}=\tfrac{1}{\sqrt2}\left(|0\rangle+|1\rangle\right)\end{aligned}', st='margin-top:30px', fs=38)), gap=50, al='center'),
 'Notes p. 40, Example 2.3 (given, find, steps 1 and 2). Same data as site scene m2-collapse-ex. [inv 2.17]', 40),

slide(S22, 'Example 2.3: a degenerate reading (2/2)',
 grid('1fr 600px',
  col(step(3, r'Check with a repeat. The new state lies inside the eigenspace, so a second reading gives $+1$ with certainty', r'\langle\psi_{+1}|P_{+1}|\psi_{+1}\rangle=\tfrac12+\tfrac12=1', f=False, st='', fs=44),
      step('✓', r'Check: the two readings have $p(+1)=\tfrac23$ and $p(-1)=\tfrac13$, which add to one', st='margin-top:40px')),
  box('Common error', r'Collapsing to one eigenvector, say $|0\rangle$. The reading $+1$ does not tell $|0\rangle$ from $|1\rangle$, so the projector keeps both, with their relative phase.', kind='red'), gap=56, al='center'),
 'Notes p. 40, Example 2.3 (step 3, check, common error). [inv 2.17]', 40),

slide(S22, 'Example 2.4: three measurements in a row (1/2)',
 grid('500px 1fr',
  given(r'A qubit in $|0\rangle$. Measure $Z$, then $X$, then $Z$ again.', r'the probability that the third reading agrees with the first.'),
  col(step(1, r'The first $Z$ reading. The state is the $+1$ eigenstate of $Z$, so the reading is $+1$ with certainty and the state stays $|0\rangle$', r'p_{1}(+1)=|\langle0|0\rangle|^{2}=1', st='', fs=44),
      step(2, r'The $X$ reading. Each $X$ outcome has probability one half. The update rule leaves $|+\rangle$ or $|-\rangle$', r'p_{2}(\pm)=|\langle\pm|0\rangle|^{2}=\tfrac12', st='margin-top:36px', fs=44)), gap=50, al='center'),
 'Notes p. 40, Example 2.4 (given, find, steps 1 and 2). [inv 2.18]', 40),

slide(S22, 'Example 2.4: three measurements in a row (2/2)',
 step(3, r'The second $Z$ reading. From either $|+\rangle$ or $|-\rangle$ the reading $+1$ has probability one half. Add over the two branches of Step 2',
      r'p(\text{agree})=\tfrac12\cdot|\langle0|+\rangle|^{2}+\tfrac12\cdot|\langle0|-\rangle|^{2}=\tfrac12\cdot\tfrac12+\tfrac12\cdot\tfrac12=\tfrac12', f=False, st='', fs=40)
 + grid('1fr 1fr',
     step('✓', r'Check: leave out the middle measurement and the answer is $1$, because an immediate repeat is certain. The whole difference is that $Z$ and $X$ do not commute, $ZX\ne XZ$; no noise was added anywhere', st=''),
     box('Common error', r'Thinking the middle reading only “looks” at the qubit. It changes the state to $|\pm\rangle$, and that change lowers the answer from $1$ to $\tfrac12$.', kind='red'), gap=50, al='center', st='margin-top:40px'),
 'Notes p. 41, Example 2.4 (step 3, check, common error). [inv 2.18]', 41),

slide(S22, 'Generalised measurements: POVMs',
 grid('1fr 600px',
  col(li(r'A projective measurement is not the most general one. The general form keeps only what makes the probabilities a distribution.', f=False, fs=31),
      li(r'<b>Effects</b> $E_{m}$: positive operators that add to $I$, with $p(m)=\langle\psi|E_{m}|\psi\rangle$. Such a set is a <b>POVM</b> (positive operator-valued measure). Projectors are the special case.', fs=31),
      li(r'Effects need not be orthogonal, and their number need not equal the dimension of the space.', fs=31),
      li(r'The effects do not fix the state after the reading. Two devices with one POVM can disturb the system differently: their <b>instruments</b>, the measurement operators $M_{m\alpha}$, differ.', fs=31)),
  col(result(r'\begin{aligned}E_m&=\textstyle\sum_{\alpha}M_{m\alpha}^{\dagger}M_{m\alpha}\\p(m)&=\operatorname{Tr}(\rho E_m)\\\rho_m&=\frac{\sum_{\alpha}M_{m\alpha}\rho M_{m\alpha}^{\dagger}}{p(m)}\end{aligned}', fs=40, st='padding:24px 34px'),
      p(r'$\operatorname{Tr}$ is the trace, the sum of the diagonal entries. For a pure state $\rho=|\psi\rangle\langle\psi|$ and $\operatorname{Tr}(\rho E_m)=\langle\psi|E_m|\psi\rangle$. Projective case: $M_m=P_m$.', fs=26, cls='ann', st='margin-top:10px')), gap=46, al='center'),
 'Notes p. 41, the paragraph on effects and the formula box “a POVM gives probabilities and an instrument gives the state”. The density operator $\\rho$ is treated in Chapter 3. [inv 2.19]', 41),

slide(S22, 'Example 2.5: a readout that sometimes lies (1/3)',
 grid('600px 1fr',
  given(r'A symmetric assignment error $\epsilon$: $E_{0}=(1-\epsilon)|0\rangle\langle0|+\epsilon|1\rangle\langle1|$ and $E_{1}=I-E_{0}$. For the numbers: $\epsilon=0.05$ and a measured frequency $p_{\text{rep}}=0.77$.', r'what the instrument reports for a state with true $p(0)=q$, and the true $q$ behind the measured $0.77$.'),
  step(1, r'Compute $\langle\psi|E_{0}|\psi\rangle$. $E_{0}$ is a weighted sum of two projectors, so the result is the same weighted sum of the Born probabilities $q$ and $1-q$. The result is a straight line in $q$ of slope $1-2\epsilon$', r'\begin{aligned}p_{\text{rep}}(0)&=\langle\psi|E_{0}|\psi\rangle\\&=(1-\epsilon)\left|\langle0|\psi\rangle\right|^{2}+\epsilon\left|\langle1|\psi\rangle\right|^{2}\\&=(1-\epsilon)q+\epsilon(1-q)=\epsilon+(1-2\epsilon)q\end{aligned}', f=False, st='', fs=38), gap=50, al='center'),
 'Notes p. 41, Example 2.5 (given, find, step 1). Same data as site scene m2-povm-b. [inv 2.20]', 41),

slide(S22, 'Example 2.5: a readout that sometimes lies (2/3)',
 step(2, r'Solve for the true value. Collect the terms in $q$, then divide. This needs $\epsilon\ne\tfrac12$: at $\tfrac12$ the readout carries no information',
      r'q=\frac{p_{\text{rep}}-\epsilon}{1-2\epsilon}', f=False, st='', fs=48)
 + step(3, r'Correct a measured number. Put in the two numbers. The sampling error bar on $0.77$ is also divided by $0.9$, so it grows by about $11\%$',
      r'\epsilon=0.05,\;p_{\text{rep}}=0.77:\qquad q=\frac{0.77-0.05}{0.9}=0.8', fs=48, st='margin-top:44px')
 + result(r'q=0.8', st='margin-top:40px;align-self:flex-start'),
 'Notes p. 41, Example 2.5 (steps 2 and 3). [inv 2.20]', 41),

slide(S22, 'Example 2.5: a readout that sometimes lies (3/3)',
 grid('1fr 600px',
  step('✓', r'Check: $E_{0}=\operatorname{diag}(1-\epsilon,\epsilon)$ and $E_{1}=\operatorname{diag}(\epsilon,1-\epsilon)$ have no negative eigenvalue and add to $I$, so they form a POVM. Neither squares to itself unless $\epsilon$ is $0$ or $1$. At $\epsilon=0$ the line is $q$. At $\epsilon=\tfrac12$ it is $\tfrac12$ whatever $q$ is: the instrument reports nothing about the state', f=False, st=''),
  box('Common error', r'Reporting the measured $0.77$ as the probability. The readout error biases it $0.03$ below the true $0.8$, and more shots do not remove that bias.', kind='red'), gap=56, al='center'),
 'Notes p. 41–42, Example 2.5 (check, common error). [inv 2.20]', 42),

slide(S22, 'Inverting the calibration is not free',
 li(r'The line $p_{\text{rep}}=\epsilon+(1-2\epsilon)q$ can be inverted to recover $q$. That is what <b>readout-error mitigation</b> does.', f=False)
 + li(r'Dividing by $1-2\epsilon$ (with $\epsilon<\tfrac12$) removes the bias. It also multiplies the statistical error by $1/(1-2\epsilon)$.')
 + li(r'The correction is exact in expectation and noisier in practice.')
 + box('What to report', r'A corrected number without the widened error bar does not report the measurement that was made.', kind='red', st='margin-top:30px', fs=36),
 'Notes p. 42, the box “Inverting the calibration is not free”. [inv 2.21]', 42),
]


# ---------------------------------------------------------------- part 3: 2.3 and 2.4
P3 = [
opener('2.3', S23, ['Observables', 'The sandwich', 'Mean and spread', 'Eigenstates'],
 'The mean of many readings is one sandwich, and its spread vanishes exactly on the eigenstates.', 42),

slide(S23, 'Expectation and variance',
 grid('1fr 640px',
  col(li(r'An <b>observable</b> is a Hermitian operator. Its eigenvalues are the numbers an instrument can report; its projectors say how often.', f=False),
      li(r'The long-run average of the readings is one <b>sandwich</b>, $\langle\psi|A|\psi\rangle$. That it equals the average is a calculation, not a definition (next slide).'),
      li(r'$\langle A^{2}\rangle$ squares the <b>matrix</b> before the sandwich. $\langle A\rangle^{2}$ squares the <b>number</b> afterwards. Their difference is the whole quantity.'),
      li(r'For any Pauli, $A^{2}=I$, so $\operatorname{Var}(A)=1-\langle A\rangle^{2}$: no second sandwich is needed.')),
  col(result(r'\begin{aligned}\langle A\rangle&=\langle\psi|A|\psi\rangle\\&=\textstyle\sum_{a}a\,p(a)\\\operatorname{Var}(A)&=\langle A^{2}\rangle-\langle A\rangle^{2}\end{aligned}', fs=44, st='padding:26px 34px'),
      p('expectation and variance', fs=30, cls='ann', st='margin-top:12px')), gap=56, al='center'),
 'Notes p. 42, section 2.3 and the formula box “expectation and variance”. [inv 2.22, 2.23]', 42),

slide(S23, 'Derivation 2.3: the sandwich is the mean',
 step(1, r'Insert the spectral form. Write $A$ as eigenvalues times projectors and pull the numbers $a$ out of the sandwich. What is left is the probability of each reading',
      r'\langle\psi|A|\psi\rangle=\langle\psi|\Big(\sum_{a}a\,P_{a}\Big)|\psi\rangle=\sum_{a}a\,\langle\psi|P_{a}|\psi\rangle=\sum_{a}a\,p(a)', f=False, st='', fs=38)
 + step(2, r'Show that it is real. Conjugating a sandwich takes the adjoint of the middle. For a Hermitian $A$ that changes nothing',
      r'\langle\psi|A|\psi\rangle^{*}=\langle\psi|A^{\dagger}|\psi\rangle=\langle\psi|A|\psi\rangle', fs=38)
 + step(3, r'Check both routes on $|\psi\rangle=\tfrac{1}{\sqrt5}(2|0\rangle+|1\rangle)$. Here $X|\psi\rangle=\tfrac{1}{\sqrt5}(1,2)$ and $p(\pm)=\tfrac{(2\pm1)^{2}}{10}$',
      r'\text{matrix: }\langle X\rangle=\tfrac15\begin{bmatrix}2&1\end{bmatrix}\begin{bmatrix}1\\2\end{bmatrix}=\tfrac45,\qquad\text{probabilities: }\langle X\rangle=\tfrac{9}{10}-\tfrac{1}{10}=\tfrac45', fs=38),
 'Notes p. 43, Derivation 2.3 “the sandwich is the mean”. [inv 2.24]', 43),

slide(S23, 'A mean that no instrument returns',
 grid('1fr 1fr',
  col(fig('expectation', 720, 500, 720, 500, 'Two outcome stems at minus one and plus one, and the mean as a dashed line'),
      p(r'Outcomes $-1$ and $+1$ with $p(+1)=0.7$. The instrument returns one of the two stems, never the dashed line. The dashed line is where the stems balance.', fs=28, cls='ann', st='margin-top:8px')),
  col(fig('variance', 720, 500, 720, 500, 'Mean and spread of Z over a family of states'),
      p(r'$\langle Z\rangle$ and the spread $\Delta Z=\sqrt{\operatorname{Var}(Z)}$ over $\cos(\theta/2)|0\rangle+\sin(\theta/2)|1\rangle$. At both ends the state is an eigenstate: the spread is zero and the mean is the eigenvalue.', fs=28, cls='ann', st='margin-top:8px')), gap=60, al='start'),
 'Notes p. 43, the two figures beside Example 2.6. [inv 2.25, 2.26]', 43),

slide(S23, 'Example 2.6: a spread computed two ways (1/2)',
 grid('520px 1fr',
  given(r'$|\psi\rangle=\tfrac{1}{\sqrt5}\left(2|0\rangle+|1\rangle\right)$, on which $\langle X\rangle=\tfrac45$ (Derivation 2.3).', r'$\operatorname{Var}(X)$ and $\Delta X$.'),
  col(step(1, r'The two averages. $X^{2}=I$, and the sandwich of $I$ is the squared length of the state', r'\langle X^{2}\rangle=\langle I\rangle=1,\qquad\langle X\rangle^{2}=\left(\tfrac45\right)^{2}=\tfrac{16}{25}', st='', fs=42),
      step(2, r'Subtract and take the root. The standard deviation has the same units as the readings', r'\operatorname{Var}(X)=1-\tfrac{16}{25}=\tfrac{9}{25},\qquad\Delta X=\tfrac35', st='margin-top:36px', fs=42)), gap=50, al='center'),
 'Notes p. 43, Example 2.6 (given, find, steps 1 and 2). Same data as site scene m2-var-ex. [inv 2.27]', 43),

slide(S23, 'Example 2.6: a spread computed two ways (2/2)',
 step(3, r'Check from the distribution. Weight the squared distance of each reading from the mean by $p(+)=\tfrac{9}{10}$ and $p(-)=\tfrac{1}{10}$',
      r'\operatorname{Var}(X)=\left(1-\tfrac45\right)^{2}\cdot\tfrac{9}{10}+\left(-1-\tfrac45\right)^{2}\cdot\tfrac{1}{10}=\tfrac{9}{250}+\tfrac{81}{250}=\tfrac{9}{25}', f=False, st='', fs=40)
 + grid('1fr 1fr',
     step('✓', r'Check: the two routes agree. The variance is between $0$ and $1$, as it must be for readings of $\pm1$', st=''),
     box('Common error', r'Writing $\langle X^{2}\rangle=\langle X\rangle^{2}=\tfrac{16}{25}$. Then the variance is zero, which would mean every reading is the same. Square the matrix first: $X^{2}=I$.', kind='red'), gap=50, al='center', st='margin-top:44px'),
 'Notes p. 43–44, Example 2.6 (step 3, check, common error). [inv 2.27]', 44),

slide(S23, 'An expectation value is not a reading',
 li(r'An instrument measuring $Z$ returns $+1$ or $-1$. It never returns $0.6$, and no single shot ever will.', f=False)
 + li(r'$\langle Z\rangle=0.6$ is a statement about a long run of identically prepared systems.')
 + li(r'Reporting it without the shot count and the error bar reports a number nobody measured.')
 + box('The spread vanishes exactly on the eigenstates', '<div class="M" style="font-size:46px;margin:6px 0">' + esc(r'\Delta A=0\quad\Longleftrightarrow\quad A|\psi\rangle=a|\psi\rangle') + '</div>', kind='green', st='margin-top:30px'),
 'Notes p. 44, the box “An expectation value is not a reading”. [inv 2.28]', 44),

opener('2.4', S24, ['Commutator', 'Shared eigenbasis', 'Robertson relation', 'Two distributions'],
 'When two observables can both be sharp, and how sharp they can be together when they cannot.', 44),

slide(S24, 'Compatibility and the commutator',
 grid('1fr 560px',
  col(li(r'Two observables have a <b>common eigenbasis</b>, so that both readings are sharp (zero spread) on each of its states, exactly when their commutator vanishes.', f=False),
      li(r'This test needs no eigenvectors.'),
      li(r'One direction is immediate: diagonal matrices commute (next slide).'),
      li(r'The other direction is the theorem. It holds for Hermitian operators in finite dimensions.')),
  col(result(r'[A,B]=AB-BA=0', fs=46, st='padding:28px 30px'),
      p('the test for a shared eigenbasis', fs=30, cls='ann', st='margin-top:12px')), gap=56, al='center'),
 'Notes p. 44, section 2.4, opening paragraph. The converse (commuting Hermitian operators share an eigenbasis) is stated without proof. [inv 2.29]', 44),

slide(S24, 'Derivation 2.4: a shared eigenbasis means the commutator vanishes',
 step(1, r'Write both in the shared basis. If every $|k\rangle$ is an eigenvector of both, both operators are diagonal in that basis',
      r'A=\sum_{k}a_{k}|k\rangle\langle k|,\qquad B=\sum_{k}b_{k}|k\rangle\langle k|', f=False, st='', fs=40)
 + step(2, r'Multiply in both orders. $\langle j|k\rangle=\delta_{jk}$ keeps only $j=k$. The numbers $a_{k}b_{k}$ do not care about order, so $[A,B]=0$',
      r'AB=\sum_{j,k}a_{j}b_{k}|j\rangle\langle j|k\rangle\langle k|=\sum_{k}a_{k}b_{k}|k\rangle\langle k|=BA', fs=40)
 + step(3, r'Apply it to $X$ and $Z$. A common eigenvector $|\psi\rangle$ would make $[X,Z]|\psi\rangle$ zero. But it equals $-2iY|\psi\rangle$, and $Y^{2}=I$ means $Y|\psi\rangle\ne0$. No state gives both readings with certainty',
      r'[X,Z]=-2iY\ne0\;\Longrightarrow\;\text{no common eigenvector}', fs=40),
 'Notes p. 44–45, Derivation 2.4 “a shared eigenbasis means the commutator vanishes”. [inv 2.30]', 45),

slide(S24, 'The Robertson relation',
 grid('1fr 620px',
  col(li(r'The commutator also <b>bounds</b> how sharp two readings can be at once, on any state.', f=False),
      li(r'The proof is the Cauchy–Schwarz inequality of Chapter 1, applied to the shifted operators $A-\langle A\rangle I$ and $B-\langle B\rangle I$.'),
      li(r'For $X$ and $Z$, $[X,Z]=-2iY$, so the bound is $|\langle Y\rangle|$: it <b>depends on the state</b>.')),
  col(result(r'\Delta A\,\Delta B\;\ge\;\tfrac12\left|\langle[A,B]\rangle\right|', fs=50, st='padding:32px 36px'),
      p('the Robertson relation', fs=30, cls='ann', st='margin-top:12px')), gap=56, al='center')
 + grid('1fr 1fr',
     card(r'On $|0\rangle$', r'The bound is $0$ and the relation says nothing. That is correct: $\Delta Z=0$ makes the left side zero too.'),
     card(r'On $|{+}i\rangle$', r'The bound is $1$, and $\Delta X\,\Delta Z=1\cdot1=1$. The product equals the bound: the relation is saturated.'), gap=40, al='stretch', st='margin-top:30px'),
 'Notes p. 45, the paragraph before the formula box “the Robertson relation” and the text after it. [inv 2.31]', 45),

slide(S24, 'Derivation 2.4: the Robertson relation (1/2)',
 step(1, r'Two shifted vectors. Shift each operator by its mean and apply it to the state. $A-\langle A\rangle$ is Hermitian, so $\langle f|f\rangle=\langle(A-\langle A\rangle)^{2}\rangle=\langle A^{2}\rangle-\langle A\rangle^{2}$',
      r'\begin{aligned}|f\rangle&=(A-\langle A\rangle)|\psi\rangle,\qquad|g\rangle=(B-\langle B\rangle)|\psi\rangle\\\langle f|f\rangle&=\operatorname{Var}(A),\qquad\langle g|g\rangle=\operatorname{Var}(B)\end{aligned}', f=False, st='', fs=40)
 + step(2, r'Cauchy–Schwarz, then keep the imaginary part. For any complex $z$, $|z|^{2}=(\operatorname{Re}z)^{2}+(\operatorname{Im}z)^{2}\ge(\operatorname{Im}z)^{2}$. $\langle g|f\rangle$ is the conjugate of $\langle f|g\rangle$, so their difference is $2i\operatorname{Im}\langle f|g\rangle$',
      r'\operatorname{Var}(A)\operatorname{Var}(B)\ge\left|\langle f|g\rangle\right|^{2}\ge\left(\operatorname{Im}\langle f|g\rangle\right)^{2}=\tfrac14\left|\langle f|g\rangle-\langle g|f\rangle\right|^{2}', fs=40, st='margin-top:36px'),
 'Notes p. 45, Derivation 2.4 “the Robertson relation” (steps 1 and 2). [inv 2.32]', 45),

slide(S24, 'Derivation 2.4: the Robertson relation (2/2)',
 step(3, r'The difference is the commutator. Multiply out both products. Every term that contains a number $\langle A\rangle$ or $\langle B\rangle$ appears in both and cancels',
      r'\begin{aligned}\langle f|g\rangle-\langle g|f\rangle&=\langle\psi|(A-\langle A\rangle)(B-\langle B\rangle)-(B-\langle B\rangle)(A-\langle A\rangle)|\psi\rangle\\&=\langle[A,B]\rangle\end{aligned}', f=False, st='', fs=40)
 + step(4, r'Take the square root. Both sides of Step 2 are not negative, so the square root keeps the inequality',
      r'\Delta A\,\Delta B\ge\tfrac12\left|\langle[A,B]\rangle\right|', fs=46, st='margin-top:40px'),
 'Notes p. 45–46, Derivation 2.4 “the Robertson relation” (steps 3 and 4). [inv 2.32]', 46),

slide(S24, 'Example 2.7: checking the bound (1/3)',
 grid('540px 1fr',
  given(r'$|\psi\rangle=\tfrac12\left(\sqrt3\,|0\rangle+e^{i\pi/4}|1\rangle\right)$ and the pair $X$, $Z$, with $[X,Z]=-2iY$.', r'the bound $\tfrac12|\langle[X,Z]\rangle|=|\langle Y\rangle|$ and the product $\Delta X\,\Delta Z$.'),
  step(1, r'The three means. For $\alpha|0\rangle+\beta|1\rangle$ the sandwiches of $X$ and $Y$ come from the cross term $\alpha^{*}\beta$. Use $e^{i\pi/4}=(1+i)/\sqrt2$', r'\begin{aligned}\alpha^{*}\beta&=\tfrac{\sqrt3}{4}e^{i\pi/4}=\tfrac{\sqrt6}{8}(1+i)\\\langle X\rangle&=2\operatorname{Re}(\alpha^{*}\beta)=\tfrac{\sqrt6}{4}\\\langle Y\rangle&=2\operatorname{Im}(\alpha^{*}\beta)=\tfrac{\sqrt6}{4}\\\langle Z\rangle&=\tfrac34-\tfrac14=\tfrac12\end{aligned}', f=False, st='', fs=40), gap=50, al='center'),
 'Notes p. 46, Example 2.7 (given, find, step 1). Same data as site scene m2-uncert-ex. [inv 2.33]', 46),

slide(S24, 'Example 2.7: checking the bound (2/3)',
 step(2, r'The two spreads. Every Pauli squares to $I$, so $\operatorname{Var}=1-\langle\cdot\rangle^{2}$',
      r'\Delta X=\sqrt{1-\tfrac{6}{16}}=\tfrac{\sqrt{10}}{4},\qquad\Delta Z=\sqrt{1-\tfrac14}=\tfrac{\sqrt3}{2}', f=False, st='', fs=46)
 + step(3, r'Compare. Multiply the two spreads and set the product beside the bound. The product is larger than the bound, so the relation holds',
      r'\Delta X\,\Delta Z=\tfrac{\sqrt{30}}{8}\approx0.685\;\ge\;|\langle Y\rangle|=\tfrac{\sqrt6}{4}\approx0.612', fs=46, st='margin-top:44px'),
 'Notes p. 46, Example 2.7 (steps 2 and 3). [inv 2.33]', 46),

slide(S24, 'Example 2.7: checking the bound (3/3)',
 grid('1fr 600px',
  step('✓', r'Check: for a pure qubit state the squared product exceeds the squared bound by exactly $\langle X\rangle^{2}\langle Z\rangle^{2}$. Here that is $\tfrac{6}{16}\cdot\tfrac14=\tfrac{3}{32}$', r'\tfrac{30}{64}-\tfrac{6}{16}=\tfrac{3}{32}', f=False, st='', fs=46),
  box('Common error', r'Dropping the $\tfrac12$. The bound then reads $|\langle-2iY\rangle|=2|\langle Y\rangle|\approx1.22$, which is larger than the product, and the relation seems to fail.', kind='red'), gap=56, al='center'),
 'Notes p. 46, Example 2.7 (check, common error). [inv 2.33]', 46),

slide(S24, 'It is not about clumsy instruments',
 li(r'The relation says nothing about disturbing a system by looking at it.', f=False)
 + li(r'$\Delta A$ is the spread of the readings of $A$ over many runs of <b>one</b> preparation. $\Delta B$ is the same for $B$, over a separate set of runs of the same preparation.')
 + li(r'No single experiment measures both, and none has to: the claim is about <b>two distributions</b>.')
 + box('Position and momentum', r'$[x,p]=i\hbar I$ gives the constant bound $\hbar/2$. The qubit case, where the bound moves with the state, is the general one; the constant is the special case.', st='margin-top:30px', fs=34),
 'Notes p. 46, the box “It is not about clumsy instruments”. [inv 2.34]', 46),
]

# ---------------------------------------------------------------- part 4: 2.5
P4 = [
opener('2.5', S25, ['X, Y, Z', 'Eigenvalues ±1', 'The product rule', 'Anticommutation', 'A tilted instrument'],
 'Three matrices that are observables and gates at once, and how they multiply.', 46),

slide(S25, 'Three matrices: observables and gates',
 li(r'Three matrices carry almost all of the one-qubit course. Each is <b>Hermitian</b>, so it is an observable. Each is also <b>unitary</b>, so it is a gate: a Hermitian matrix whose square is $I$ is both.', f=False)
 + table(['Observable', r'$+1$ eigenstate', r'$-1$ eigenstate'], [
     [r'$X=\begin{bmatrix}0&1\\1&0\end{bmatrix}$', r'$|+\rangle=\tfrac{1}{\sqrt2}(1,1)$', r'$|-\rangle=\tfrac{1}{\sqrt2}(1,-1)$'],
     [r'$Y=\begin{bmatrix}0&-i\\i&0\end{bmatrix}$', r'$|{+}i\rangle=\tfrac{1}{\sqrt2}(1,i)$', r'$|{-}i\rangle=\tfrac{1}{\sqrt2}(1,-i)$'],
     [r'$Z=\begin{bmatrix}1&0\\0&-1\end{bmatrix}$', r'$|0\rangle=(1,0)$', r'$|1\rangle=(0,1)$']], fs=34, st='margin-top:24px;width:100%'),
 'Notes p. 46–47, section 2.5, opening paragraph and the table of the three Pauli observables and their eigenstates (p. 47). [inv 2.35, 2.36]', 47),

slide(S25, 'Derivation 2.5: the eigenvalues of a Pauli operator',
 p(r'Each Pauli squares to the identity and is traceless. Those two facts force the eigenvalues: $+1$ and $-1$, one of each.', fs=34, f=False, st='margin-bottom:10px')
 + step(1, r'Square the eigenvalue equation. Apply $\sigma$ twice. Since $\sigma^{2}=I$ and $|v\rangle\ne0$, $\lambda^{2}=1$',
      r'\sigma|v\rangle=\lambda|v\rangle\;\Longrightarrow\;|v\rangle=\sigma^{2}|v\rangle=\lambda^{2}|v\rangle\;\Longrightarrow\;\lambda=\pm1', fs=38, st='margin-top:16px')
 + step(2, r'The trace picks one of each. The trace is the sum of the eigenvalues. Two values from $\pm1$ that add to zero are one $+1$ and one $-1$',
      r'\lambda_{1}+\lambda_{2}=\operatorname{tr}\sigma=0\;\Longrightarrow\;\{\lambda_{1},\lambda_{2}\}=\{+1,-1\}', fs=38)
 + step(3, r'Check an eigenvector of $Y$. So $|{+}i\rangle$ has eigenvalue $+1$. The same product for $(1,-i)$ gives $(-1,i)$, which is $-1$ times it',
      r'Y\begin{bmatrix}1\\i\end{bmatrix}=\begin{bmatrix}0&-i\\i&0\end{bmatrix}\begin{bmatrix}1\\i\end{bmatrix}=\begin{bmatrix}-i\cdot i\\i\end{bmatrix}=\begin{bmatrix}1\\i\end{bmatrix}', fs=34),
 'Notes p. 47, the sentence before Derivation 2.5 and Derivation 2.5 “the eigenvalues of a Pauli operator”. [inv 2.37]', 47),

slide(S25, 'The Pauli product rule',
 grid('1fr 720px',
  col(li(r'Multiplying two Paulis never needs a matrix.', f=False),
      li(r'<b>Same index:</b> the identity.'),
      li(r'<b>Different indices:</b> $i$ times the third. The sign is $+$ in the cyclic order $X\to Y\to Z\to X$ and $-$ against it.'),
      li(r'The symbol $\varepsilon_{ijk}$ is $+1$ in the cyclic order, $-1$ against it and $0$ for a repeated index. The anticommutator is $\{A,B\}=AB+BA$.'),
      li(r'So two different Paulis <b>anticommute</b>. That single fact does most of the work in Chapters 4 and 5.')),
  col(result(r'\begin{aligned}\sigma_{i}\sigma_{j}&=\delta_{ij}\,I+i\textstyle\sum_{k}\varepsilon_{ijk}\,\sigma_{k}\\\left[\sigma_{i},\sigma_{j}\right]&=2i\textstyle\sum_{k}\varepsilon_{ijk}\sigma_{k}\\\{\sigma_{i},\sigma_{j}\}&=2\delta_{ij}I\end{aligned}', fs=46, st='padding:28px 36px'),
      p('the Pauli product rule', fs=30, cls='ann', st='margin-top:12px')), gap=56, al='center'),
 'Notes p. 47, the formula box “the Pauli product rule” and the text after it. [inv 2.38]', 47),

slide(S25, 'Example 2.8: products without matrices (1/2)',
 grid('500px 1fr',
  given(r'The product $XYZ$, and $H=\tfrac{1}{\sqrt2}(X+Z)$.', r'$XYZ$ and $H^{2}$, using the product rule alone.'),
  col(step(1, r'The last two first. $Y\to Z$ follows the cycle, so the sign is $+i$', r'YZ=iX', st='', fs=48),
      step(2, r'Finish the triple product. A number moves freely past an operator, and every Pauli squares to $I$', r'XYZ=X(iX)=i\,X^{2}=i\,I', st='margin-top:40px', fs=48)), gap=50, al='center'),
 'Notes p. 48, Example 2.8 (given, find, steps 1 and 2). Same data as site scene m2-paulialg-ex. [inv 2.39]', 48),

slide(S25, 'Example 2.8: products without matrices (2/2)',
 grid('1fr 600px',
  col(step(3, r'The square of a sum. Expand without changing the order of any product. Here $XZ=-iY$ and $ZX=+iY$: the two cross terms cancel', r'\begin{aligned}H^{2}&=\tfrac12\left(X^{2}+XZ+ZX+Z^{2}\right)\\&=\tfrac12\left(I-iY+iY+I\right)=I\end{aligned}', f=False, st='', fs=42),
      step('✓', r'Check: $H^{2}=I$ says the Hadamard gate is its own inverse. This matches Chapter 1, where $H$ sent $|\pm\rangle$ back to $|0\rangle$ and $|1\rangle$', st='margin-top:36px')),
  box('Common error', r'Writing $XZ=iY$. The step $X\to Z$ goes against the cycle, so $XZ=-iY$ and $ZX=+iY$. With the wrong sign the two terms do not cancel in Step 3.', kind='red'), gap=50, al='center'),
 'Notes p. 48, Example 2.8 (step 3, check, common error). [inv 2.39]', 48),

slide(S25, 'A measurement along a direction',
 grid('1fr 600px',
  col(li(r'An instrument along a unit vector $\mathbf{n}$ measures $\mathbf{n}\cdot\boldsymbol\sigma$: square $I$, eigenvalues $\pm1$, projectors $P_{\pm}=\tfrac12(I\pm\mathbf{n}\cdot\boldsymbol\sigma)$.', f=False, fs=31),
      li(r'Collect the Pauli means in a real vector $r_{a}=\langle\sigma_{a}\rangle$. Every one-qubit projective measurement then becomes a dot product.', fs=31),
      li(r'A pure state has $|\mathbf{r}|=1$. Three numbers describe it, and each is measurable: run the circuit many times in each of the three bases.', fs=31)),
  col(result(r'p(\pm)=\tfrac12\left(1\pm\mathbf{n}\cdot\mathbf{r}\right)', fs=52, st='padding:32px 40px'),
      p('a measurement along a direction', fs=30, cls='ann', st='margin-top:12px')), gap=50, al='center')
 + box('Twice the angle', r'With $\mathbf{n}\cdot\mathbf{r}=\cos\alpha$, $p(+)=\cos^{2}(\alpha/2)$. $\alpha$ is the angle between two <b>vectors</b>, twice the angle between the states: orthogonal states sit at opposite ends of the sphere. This is the double cover of Chapter 1, seen as geometry.', st='margin-top:22px', fs=28),
 'Notes p. 48, the paragraph on $\\mathbf{n}\\cdot\\boldsymbol\\sigma$ and the formula box “a measurement along a direction”. [inv 2.40]', 48),

slide(S25, 'Derivation 2.5: a measurement along a direction',
 step(1, r'Square with the product rule. $n_{i}n_{j}$ does not change when $i$ and $j$ swap, and $\varepsilon_{ijk}$ changes sign, so every cross term cancels with its partner',
      r'(\mathbf{n}\cdot\boldsymbol\sigma)^{2}=\sum_{i,j}n_{i}n_{j}\,\sigma_{i}\sigma_{j}=\sum_{i,j}n_{i}n_{j}\Big(\delta_{ij}I+i\sum_{k}\varepsilon_{ijk}\sigma_{k}\Big)=|\mathbf{n}|^{2}I=I', f=False, st='', fs=36)
 + step(2, r'The half-sum is a projector. Use Step 1 for the last term. The same working gives $P_{-}^{2}=P_{-}$, and $P_{+}+P_{-}=I$',
      r'P_{+}^{2}=\tfrac14\left(I+2\,\mathbf{n}\cdot\boldsymbol\sigma+(\mathbf{n}\cdot\boldsymbol\sigma)^{2}\right)=\tfrac14\left(2I+2\,\mathbf{n}\cdot\boldsymbol\sigma\right)=P_{+}', fs=36)
 + step(3, r'Sandwich it. The sandwich is linear, $\langle I\rangle=1$, and $r_{a}=\langle\sigma_{a}\rangle$ by definition',
      r'p(+)=\langle\psi|P_{+}|\psi\rangle=\tfrac12\Big(1+\sum_{a}n_{a}\langle\sigma_{a}\rangle\Big)=\tfrac12\left(1+\mathbf{n}\cdot\mathbf{r}\right)', fs=36),
 'Notes p. 48–49, Derivation 2.5 “a measurement along a direction”. [inv 2.41]', 49),

slide(S25, 'Example 2.9: a tilted instrument (1/2)',
 grid('540px 1fr',
  given(r'The state $|+\rangle$ and an instrument along $\mathbf{n}=\left(\tfrac{\sqrt3}{2},0,\tfrac12\right)$, which is $60^{\circ}$ from $z$.', r'$p(+)$, by the dot product and again by the eigenvector.'),
  col(step(1, r'The Bloch vector of the state. $|+\rangle$ is the $+1$ eigenstate of $X$, so $\langle X\rangle=1$ and the other two means are zero', r'\mathbf{r}=\left(\langle X\rangle,\langle Y\rangle,\langle Z\rangle\right)=(1,0,0)', st='', fs=44),
      step(2, r'Use the formula. The angle between $\mathbf{n}$ and $\mathbf{r}$ is $30^{\circ}$, and $\cos30^{\circ}=\sqrt3/2$', r'p(+)=\tfrac12\left(1+\tfrac{\sqrt3}{2}\right)=\tfrac{2+\sqrt3}{4}\approx0.933', st='margin-top:36px', fs=44)), gap=50, al='center'),
 'Notes p. 49, Example 2.9 (given, find, steps 1 and 2). Same data as site scene m2-ndotsigma-ex. [inv 2.42]', 49),

slide(S25, 'Example 2.9: a tilted instrument (2/2)',
 grid('1fr 560px',
  col(step(3, r'Check with the eigenvector. The $+1$ eigenvector is $(\cos30^{\circ},\sin30^{\circ})$, at half the $60^{\circ}$ tilt. The Born rule on it gives the same number', r'\begin{aligned}\mathbf{n}\cdot\boldsymbol\sigma&=\begin{bmatrix}\tfrac12&\tfrac{\sqrt3}{2}\\\tfrac{\sqrt3}{2}&-\tfrac12\end{bmatrix},\quad|n_{+}\rangle=\begin{bmatrix}\tfrac{\sqrt3}{2}\\\tfrac12\end{bmatrix}\\\left|\langle n_{+}|+\rangle\right|^{2}&=\tfrac{(\sqrt3+1)^{2}}{8}=\tfrac{2+\sqrt3}{4}\end{aligned}', f=False, st='', fs=38),
      step('✓', r'Check: the two routes agree. The number also matches $p(+)$ of Example 2.2: $|n_{+}\rangle$ is the state of that example, and the squared overlap does not change when the two states swap roles', st='margin-top:30px')),
  box('Common error', r'Taking $\cos^{2}$ of the angle between the vectors: $\cos^{2}30^{\circ}=\tfrac34$. The state angle is half the vector angle, so the right value is $\cos^{2}15^{\circ}\approx0.933$.', kind='red'), gap=50, al='center'),
 'Notes p. 49–50, Example 2.9 (step 3, check, common error). [inv 2.42]', 50),
]


# ---------------------------------------------------------------- part 5: 2.6
P5 = [
opener('2.6', S26, ['Position and momentum', 'The square well', 'Schrödinger equation', 'Stationary states', 'A driven qubit'],
 'Wavefunctions, the infinite square well, closed-system evolution, beats and gates as Hamiltonians run for a time.', 50),

slide(S26, 'Position, momentum and a free particle',
 grid('1fr 700px',
  col(li(r'The function-space vectors of section 1.9 become physical <b>wavefunctions</b> when the coordinate is position.', f=False, fs=31),
      li(r'In one dimension, position <b>multiplies</b> a wavefunction and momentum <b>differentiates</b> it.', fs=31),
      li(r'A free particle has kinetic energy only.', fs=31),
      li(r'The plane wave $e^{ikx}$ (wave number $k$, particle mass $m$) has momentum $p=\hbar k$ and energy $E=\hbar^{2}k^{2}/(2m)$. It fills all space and is not square-integrable. A physical free-particle state is a normalisable <b>wave packet</b>: a continuous superposition of plane waves.', fs=31)),
  col(result(r'\begin{aligned}(\hat{x}\psi)(x)&=x\,\psi(x)\\(\hat{p}\psi)(x)&=-i\hbar\frac{\mathrm d\psi}{\mathrm dx}\\\hat H_0&=\frac{\hat p^{2}}{2m}=-\frac{\hbar^{2}}{2m}\frac{\mathrm d^{2}}{\mathrm dx^{2}}\end{aligned}', fs=44, st='padding:26px 36px'),
      p('coordinate representation and a free particle', fs=28, cls='ann', st='margin-top:10px')), gap=50, al='center'),
 'Notes p. 50, section 2.6 and the formula box “coordinate representation and a free particle”. The notes keep $\\hbar$ explicit in this part of the section. [inv 2.43, 2.44]', 50),

slide(S26, 'Derivation 2.6: the commutator of position and momentum',
 step(1, r'Apply the two orders to a function. In $\hat{p}\hat{x}$ the derivative acts on the product $x\psi$, so the product rule gives two terms',
      r'\hat{x}\hat{p}\,\psi=x\left(-i\hbar\,\psi^{\prime}\right),\qquad\hat{p}\hat{x}\,\psi=-i\hbar\,\frac{\mathrm d}{\mathrm dx}\left(x\psi\right)=-i\hbar\left(\psi+x\psi^{\prime}\right)', f=False, st='', fs=38)
 + step(2, r'Subtract. The terms with $\psi^{\prime}$ cancel. What is left holds for every $\psi$, so $[\hat{x},\hat{p}]=i\hbar$',
      r'[\hat{x},\hat{p}]\,\psi=-i\hbar x\psi^{\prime}+i\hbar\psi+i\hbar x\psi^{\prime}=i\hbar\,\psi', fs=38)
 + step(3, r'Check on $\psi=x$ with $\frac{\mathrm d}{\mathrm dx}x^{2}=2x$. Then put the commutator into the Robertson relation: the bound is the same for every state',
      r'\hat{x}\hat{p}\,x-\hat{p}\hat{x}\,x=-i\hbar x-(-2i\hbar x)=i\hbar x,\qquad\Delta x\,\Delta p\ge\tfrac12\left|\langle i\hbar\rangle\right|=\tfrac{\hbar}{2}', fs=38),
 'Notes p. 50–51, Derivation 2.6 “the commutator of position and momentum”. [inv 2.45]', 51),

slide(S26, 'The infinite square well',
 grid('1fr 640px',
  col(li(r'Confine the particle to $0<x<a$ with infinite walls. Inside, the free-particle equation still holds; the walls add $\phi(0)=\phi(a)=0$.', f=False),
      li(r'Those conditions select a discrete set of standing waves. There is no $n=0$ state: it is the zero function.'),
      li(r'Each energy eigenstate has a probability density that does not change in time.'),
      li(r'A superposition of two levels has a moving cross term at angular frequency $(E_m-E_n)/\hbar$. For the first two levels $E_2=4E_1$, so the period is $2\pi\hbar/(3E_1)$.')),
  col(result(r'\begin{aligned}\phi_n(x)&=\sqrt{\frac{2}{a}}\sin\!\left(\frac{n\pi x}{a}\right)\\E_n&=\frac{\hbar^{2}\pi^{2}n^{2}}{2ma^{2}}\end{aligned}', fs=42, st='padding:28px 32px'),
      p(r'the infinite square well, $n=1,2,\ldots$', fs=28, cls='ann', st='margin-top:10px')), gap=50, al='center'),
 'Notes p. 51, the paragraph on the well and the formula box “the infinite square well”. [inv 2.46]', 51),

slide(S26, 'Derivation 2.6: the infinite square well (1/2)',
 step(1, r'Solve inside the well. Inside $0<x<a$ there is no potential, so the equation is the free one. Its solutions are sines and cosines',
      r'-\frac{\hbar^{2}}{2m}\phi^{\prime\prime}=E\phi\;\Longrightarrow\;\phi(x)=A\sin kx+B\cos kx,\qquad k=\frac{\sqrt{2mE}}{\hbar}', f=False, st='', fs=42)
 + step(2, r'Make it vanish at both walls. The first wall removes the cosine. The second needs a zero of the sine at $x=a$, since $A=0$ would leave no particle at all',
      r'\phi(0)=B=0,\qquad\phi(a)=A\sin ka=0\;\Longrightarrow\;k_{n}=\frac{n\pi}{a},\;n=1,2,\ldots', fs=42, st='margin-top:40px'),
 'Notes p. 51, Derivation 2.6 “the infinite square well” (steps 1 and 2). [inv 2.47]', 51),

slide(S26, 'Derivation 2.6: the infinite square well (2/2)',
 step(3, r'Energy from the wave number. Invert $k=\sqrt{2mE}/\hbar$. Only the allowed $k_{n}$ are possible, so only these energies are',
      r'E_{n}=\frac{\hbar^{2}k_{n}^{2}}{2m}=\frac{\hbar^{2}\pi^{2}n^{2}}{2ma^{2}}', f=False, st='', fs=44)
 + step(4, r'Normalise. Use $\sin^{2}u=\tfrac12(1-\cos2u)$ with $u=n\pi x/a$. The cosine runs over whole periods and integrates to zero',
      r'\int_{0}^{a}A^{2}\sin^{2}\!\frac{n\pi x}{a}\,\mathrm dx=A^{2}\cdot\frac{a}{2}=1\;\Longrightarrow\;A=\sqrt{\frac{2}{a}}', fs=44, st='margin-top:40px'),
 'Notes p. 52, Derivation 2.6 “the infinite square well” (steps 3 and 4). [inv 2.47]', 52),

slide(S26, 'Closed-system evolution',
 grid('1fr 640px',
  col(li(r'A closed system evolves by a differential equation with one operator in it: the <b>Hamiltonian</b> $H$. From here on $\hbar=1$.', f=False),
      li(r'For an $H$ that does not depend on time, the solution is the exponential of Chapter 1. No new mathematics is needed.'),
      li(r'$H$ is Hermitian: it is the observable called energy. For real $t$, $e^{-iHt}$ is then unitary, so every inner product is kept and the probabilities add to one at every time.'),
      li(r'Replacing $H$ by $H+cI$ multiplies $U$ by a global phase. Only energy <b>differences</b> are physical.')),
  col(result(r'\begin{aligned}&i\,\frac{\mathrm{d}}{\mathrm{d}t}|\psi(t)\rangle=H\,|\psi(t)\rangle\\&|\psi(t)\rangle=U(t)|\psi(0)\rangle\\&U(t)=e^{-iHt}\end{aligned}', fs=44, st='padding:28px 32px'),
      p('closed-system evolution', fs=28, cls='ann', st='margin-top:10px')), gap=50, al='center'),
 'Notes p. 52, the paragraph on the Hamiltonian and the formula box “closed-system evolution”. [inv 2.48]', 52),

slide(S26, 'Derivation 2.6: the exponential solves the equation and keeps the length',
 step(1, r'Differentiate the power series term by term. Multiply by $i$: then $i\frac{\mathrm d}{\mathrm dt}|\psi(t)\rangle=H|\psi(t)\rangle$, the Schrödinger equation',
      r'\frac{\mathrm d}{\mathrm dt}e^{-iHt}=\frac{\mathrm d}{\mathrm dt}\sum_{n}\frac{(-iHt)^{n}}{n!}=-iH\sum_{n\ge1}\frac{(-iHt)^{n-1}}{(n-1)!}=-iH\,e^{-iHt}', f=False, st='', fs=36)
 + step(2, r'The adjoint undoes it. The adjoint conjugates $-i$ and uses $H^{\dagger}=H$. Both exponents are multiples of the same $H$, so they add like numbers',
      r'U^{\dagger}=\left(e^{-iHt}\right)^{\dagger}=e^{iH^{\dagger}t}=e^{iHt},\qquad U^{\dagger}U=e^{iHt}e^{-iHt}=I', fs=36)
 + step(3, r'The length is kept. Move $U$ across the inner product. For $H=\tfrac{\omega}{2}Z$, $U=\operatorname{diag}(e^{-i\omega t/2},e^{i\omega t/2})$, and each diagonal entry has modulus one',
      r'\langle\psi(t)|\psi(t)\rangle=\langle\psi(0)|U^{\dagger}U|\psi(0)\rangle=\langle\psi(0)|\psi(0)\rangle=1', fs=36),
 'Notes p. 52–53, Derivation 2.6 “the exponential solves the equation and keeps the length”. [inv 2.49]', 53),

slide(S26, 'Stationary states and a beat',
 li(r'Start in an eigenstate of $H$: $|E_{n}(t)\rangle=e^{-iE_{n}t}|E_{n}\rangle$. The phase is global, so no probability ever changes: the state is <b>stationary</b>.', f=False, fs=32)
 + li(r'Start in a superposition of two: each term gets its own phase. Pull out the first as global; a relative phase is left, turning at $E_{2}-E_{1}$.', fs=32)
 + fig('beat', 1500, 360, 1500, 420, 'P(+) in the X basis against omega t, and P(0) in the Z basis', st='margin-top:8px')
 + p(r'$|+\rangle$ under $H=\tfrac{\omega}{2}Z$. In the $X$ basis it beats. In the computational basis $P(0)=\tfrac12$ at all times: a reader watching only that basis would see no change at all.', fs=26, cls='ann', st='margin-top:4px'),
 'Notes p. 53, the paragraph on stationary states and the figure of a qubit started in $|+\\rangle$ under $H=\\tfrac{\\omega}{2}Z$. [inv 2.50]', 53),

slide(S26, 'Example 2.10: a beat in the X basis (1/2)',
 grid('540px 1fr',
  given(r'$H=\operatorname{diag}(E_{1},E_{2})$ with $E_{1}=1$, $E_{2}=3$ ($\hbar=1$). The state starts as $|+\rangle$ and is measured in the $X$ basis.', r'$P(+)$ as a function of time, and its values at $t=\pi/4$ and $t=\pi/2$.'),
  col(step(1, r'Evolve and pull out a global phase. Each energy eigenstate gains its own phase $e^{-iE_{n}t}$. Taking $e^{-it}$ outside leaves the relative phase $e^{-2it}$', r'|\psi(t)\rangle=\tfrac{1}{\sqrt2}\left(e^{-it}|0\rangle+e^{-3it}|1\rangle\right)\equiv\tfrac{1}{\sqrt2}\left(|0\rangle+e^{-2it}|1\rangle\right)', st='', fs=38),
      step(2, r'Project onto the plus state. Use $|1+e^{-iu}|^{2}=2+2\cos u$, and $\tfrac12(1+\cos2t)=\cos^{2}t$', r'\begin{aligned}\langle+|\psi(t)\rangle&=\tfrac12\left(1+e^{-2it}\right)\\P(+)&=\tfrac14\left|1+e^{-2it}\right|^{2}=\tfrac14(2+2\cos2t)=\cos^{2}t\end{aligned}', st='margin-top:30px', fs=38)), gap=50, al='center'),
 'Notes p. 53, Example 2.10 (given, find, steps 1 and 2). Same data as site scene m2-stationary-ex. [inv 2.51]', 53),

slide(S26, 'Example 2.10: a beat in the X basis (2/2)',
 step(3, r'Read off two times. At $t=\pi/2$ the relative phase is $e^{-i\pi}=-1$, so the state is $|-\rangle$',
      r't=\tfrac{\pi}{4}:\;P(+)=\tfrac12,\qquad t=\tfrac{\pi}{2}:\;P(+)=0', f=False, st='', fs=46)
 + grid('1fr 1fr',
     step('✓', r'Check: the beat runs at $\omega=E_{2}-E_{1}=2$, so $P(+)$ first reaches zero at $\omega t=\pi$, which is $t=\pi/2$. In the $Z$ basis $P(0)=\tfrac12$ at every time', st=''),
     box('Common error', r'Using the sum $E_{1}+E_{2}=4$ as the frequency. The phase $e^{-iE_{1}t}$ is global and drops out, so only the difference $2$ can appear.', kind='red'), gap=50, al='center', st='margin-top:44px'),
 'Notes p. 54, Example 2.10 (step 3, check, common error). [inv 2.51]', 54),

slide(S26, 'A driven qubit',
 grid('1fr 860px',
  col(li(r'A qubit driven by an engineered field has, in the frame of the drive, a Hamiltonian built from the three Paulis alone.', f=False, fs=32),
      li(r'$(\mathbf{n}\cdot\boldsymbol\sigma)^{2}=I$, so the closed form applies at once.', fs=32),
      li(r'A gate is what a Hamiltonian does for a chosen length of time.', fs=32)),
  col(result(r'\begin{aligned}H&=\tfrac12\left(\Omega_{x}X+\Omega_{y}Y+\Delta Z\right)=\tfrac{\Omega}{2}\,\mathbf{n}\cdot\boldsymbol\sigma\\U(t)&=\cos\!\left(\tfrac{\Omega t}{2}\right)I-i\sin\!\left(\tfrac{\Omega t}{2}\right)\mathbf{n}\cdot\boldsymbol\sigma\end{aligned}', fs=36, st='padding:22px 26px'),
      p(r'a driven qubit, with $\Omega=\sqrt{\Omega_{x}^{2}+\Omega_{y}^{2}+\Delta^{2}}$', fs=26, cls='ann', st='margin-top:8px')), gap=40, al='center')
 + grid('1fr 1fr 1fr',
     card('Pulse area $\\Omega t$', r'Sets the angle turned. On resonance, from $|0\rangle$: a $\pi$ pulse gives $|1\rangle$; a $\pi/2$ pulse an even superposition.', fs=27),
     card('Phase of the drive', r'Chooses an axis in the equator.', fs=27),
     card('Detuning $\\Delta$', r'Tilts the axis towards $z$. From $|0\rangle$, $P(1)$ then reaches at most $(\Omega_{x}^{2}+\Omega_{y}^{2})/\Omega^{2}$.', kind='red', fs=27), gap=28, al='stretch', st='margin-top:22px'),
 'Notes p. 54, the paragraph on a driven qubit, the formula box “a driven qubit” and the text after it. [inv 2.52]', 54),

slide(S26, 'Example 2.11: a detuned pulse (1/2)',
 grid('520px 1fr',
  given(r'A drive with $\Omega_{y}=0$ and $\Delta=\Omega_{x}>0$, and a pulse with $\Omega t=\pi$, acting on $|0\rangle$.', r'the gate the pulse makes, $P(1)$ afterwards, and the largest $P(1)$ this drive can reach.'),
  col(step(1, r'The rate and the axis. Divide $(\Omega_{x},0,\Delta)$ by its length. The resulting operator is the Hadamard matrix', r'\begin{aligned}\Omega&=\sqrt{\Omega_{x}^{2}+\Delta^{2}}=\sqrt2\,\Omega_{x},\qquad\mathbf{n}=\tfrac{1}{\sqrt2}(1,0,1)\\\mathbf{n}\cdot\boldsymbol\sigma&=\tfrac{1}{\sqrt2}(X+Z)=H\end{aligned}', st='', fs=40),
      step(2, r'The gate for this pulse. $\Omega t=\pi$ makes the cosine zero. The factor $-i$ is a global phase', r'U=\cos\tfrac{\pi}{2}\,I-i\sin\tfrac{\pi}{2}\,H=-iH,\qquad U|0\rangle=-i|+\rangle', st='margin-top:34px', fs=40)), gap=50, al='center'),
 'Notes p. 54, Example 2.11 (given, find, steps 1 and 2). Same data as site scene m2-gate-ex. [inv 2.53]', 54),

slide(S26, 'Example 2.11: a detuned pulse (2/2)',
 step(3, r'The population and its ceiling. In general $P(1)=(n_{x}^{2}+n_{y}^{2})\sin^{2}(\Omega t/2)$. Here the pulse already reaches the largest value this drive allows',
      r'P(1)=\left|\tfrac{1}{\sqrt2}\right|^{2}=\tfrac12,\qquad P(1)\le n_{x}^{2}+n_{y}^{2}=\frac{\Omega_{x}^{2}}{\Omega^{2}}=\tfrac12', f=False, st='', fs=44)
 + grid('1fr 1fr',
     step('✓', r'Check: the general formula at $\Omega t=\pi$ gives $\tfrac12\cdot\sin^{2}\tfrac{\pi}{2}=\tfrac12$, the same as Step 3', st=''),
     box('Common error', r'Timing the pulse from the drive alone, $\Omega_{x}t=\pi$, as if on resonance. With detuning the rate is $\Omega$, not $\Omega_{x}$, and the axis is tilted: no pulse length gives $P(1)$ above $\tfrac12$.', kind='red'), gap=50, al='center', st='margin-top:44px'),
 'Notes p. 54–55, Example 2.11 (step 3, check, common error). [inv 2.53]', 55),

slide(S26, 'The axis the drive turns about',
 grid('760px 1fr',
  fig('driveaxis', 760, 620, 760, 620, 'Rotation axes in the x-z plane for four detunings at one drive strength'),
  col(li(r'Four detunings at one drive strength $\Omega_{x}$ ($\Omega_{y}=0$). The axis points along $(\Omega_{x},0,\Delta)$.', f=False),
      li(r'<b>On resonance</b> the axis lies in the equator, and the drive moves the population fully.'),
      li(r'<b>Far off resonance</b> the axis lies almost along $z$, and the drive barely tips the state.'),
      li(r'The ceiling under each axis is $(\Omega_{x}/\Omega)^{2}$. The middle case $\Delta=\Omega_{x}$ is Example 2.11.')), gap=56, al='center'),
 'Notes p. 55, the figure “The axis the drive turns the qubit about, for four detunings at one drive strength”. [inv 2.54]', 55),

slide(S26, 'Where a gate error comes from',
 grid('1fr 1fr',
  box('A pulse a few per cent too long', r'It turns through a few per cent too much. This is a <b>coherent</b> error: the same every time, so it accumulates over a circuit instead of averaging away.', kind='red', f=False),
  box('A residual detuning', r'It turns about a slightly wrong axis. The same kind of error.', kind='red', f=False), gap=48, al='stretch')
 + p(r'Both are <b>calibration failures</b>, not noise. Both are why Chapter 5 counts circuit depth.', fs=36, st='margin-top:40px'),
 'Notes p. 55, the box “Where a gate error comes from”. [inv 2.56]', 55),
]

# ---------------------------------------------------------------- part 6: 2.7, summary, credit
P6 = [
opener('2.7', S27, ['Counts', 'Binomial', 'Standard error', 'Shot budget', 'Systematic error'],
 'Every probability in this chapter is exact, and none is ever observed: what is observed is a count.', 55),

slide(S27, 'The cost of a measurement',
 grid('1fr 700px',
  col(li(r'What is observed is a <b>count</b>: run the circuit $N$ independent times, see the outcome $K$ times, report $K/N$.', f=False),
      li(r'That fraction is a random variable. Its spread, the <b>standard error</b> (SE), is known.'),
      li(r'The worst case is $p=\tfrac12$: $\mathrm{SE}=1/(2\sqrt N)$. One more decimal place costs a hundred times the shots: $2\,500$ shots for $0.01$, $250\,000$ for $0.001$.'),
      li(r'No hardware improvement changes this. It is counting, not physics.')),
  col(result(r'\begin{aligned}&K\sim\mathrm{Binomial}(N,p)\\&\mathrm{SE}\!\left(\tfrac{K}{N}\right)=\sqrt{\frac{p(1-p)}{N}}\end{aligned}', fs=46, st='padding:28px 36px'),
      p(r'the cost of a measurement. For a $\pm1$ observable: $\mathrm{SE}=\sqrt{(1-\langle A\rangle^{2})/N}$', fs=28, cls='ann', st='margin-top:10px')), gap=50, al='center'),
 'Notes p. 55–56, section 2.7 and the formula box “the cost of a measurement”. [inv 2.57, 2.58]', 56),

slide(S27, 'The square root, drawn',
 grid('760px 1fr',
  fig('shots', 760, 520, 760, 520, 'Standard error against shot count on decade axes for p = 1/2 and p = 0.1'),
  col(li(r'The standard error of an estimated probability against the shot count, on decade axes.', f=False),
      li(r'Both lines have slope $-\tfrac12$: that is the square root, drawn.'),
      li(r'For the same $N$, a rare outcome ($p=0.1$) has a smaller absolute error and a larger relative error.')), gap=56, al='center'),
 'Notes p. 55, the figure “The standard error of an estimated probability against the shot count”. [inv 2.55]', 55),

slide(S27, 'Derivation 2.7: the standard error of a shot fraction',
 step(1, r'One shot gives $0$ or $1$. Write $1$ for the outcome being counted. Since $X_{i}^{2}=X_{i}$, $\mathbb{E}X_{i}^{2}=p$',
      r'X_{i}\in\{0,1\},\;\Pr(X_{i}=1)=p:\qquad\mathbb{E}X_{i}=p,\qquad\operatorname{Var}X_{i}=\mathbb{E}X_{i}^{2}-p^{2}=p-p^{2}=p(1-p)', f=False, st='', fs=36)
 + step(2, r'Add independent shots. Each shot starts from a fresh preparation, so the shots are independent and their variances add',
      r'K=\sum_{i=1}^{N}X_{i},\qquad\operatorname{Var}K=\sum_{i=1}^{N}\operatorname{Var}X_{i}=N\,p(1-p)', fs=36)
 + step(3, r'Divide by the shot count. Scaling by $1/N$ scales the variance by $1/N^{2}$. Check: $p=\tfrac12$ and $N=1000$ give $\sqrt{0.25/1000}\approx0.0158$',
      r'\operatorname{Var}\!\left(\tfrac{K}{N}\right)=\frac{N\,p(1-p)}{N^{2}}=\frac{p(1-p)}{N},\qquad\mathrm{SE}=\sqrt{\frac{p(1-p)}{N}}', fs=36),
 'Notes p. 56, Derivation 2.7 “the standard error of a shot fraction”. [inv 2.59]', 56),

slide(S27, 'Example 2.12: planning the shot count (1/2)',
 grid('540px 1fr',
  given(r'An outcome with $p=0.2$ is to be estimated with a standard error of $0.01$.', r'the number of shots, the number when $p$ is not known in advance, and the number for half the error.'),
  col(step(1, r'Solve the formula for the shot count. Square both sides, then multiply across', r'\mathrm{SE}=\sqrt{\frac{p(1-p)}{N}}\;\Longrightarrow\;N=\frac{p(1-p)}{\mathrm{SE}^{2}}', st='', fs=42),
      step(2, r'Put in the numbers. If $p$ is not known in advance, use the worst case $p=\tfrac12$: $N=0.25/0.0001=2500$', r'N=\frac{0.2\cdot0.8}{0.01^{2}}=\frac{0.16}{0.0001}=1600', st='margin-top:34px', fs=42)), gap=50, al='center'),
 'Notes p. 56, Example 2.12 (given, find, steps 1 and 2). Same data as site scene m2-shots-ex. [inv 2.60]', 56),

slide(S27, 'Example 2.12: planning the shot count (2/2)',
 step(3, r'Halve the error. The target appears squared in the denominator. Each extra decimal place of precision costs a hundred times the shots',
      r'\mathrm{SE}=0.005:\qquad N=\frac{0.16}{0.005^{2}}=6400=4\times1600', f=False, st='', fs=46)
 + grid('1fr 1fr',
     step('✓', r'Check: put $N=1600$ back into the formula', r'\sqrt{0.16/1600}=\sqrt{0.0001}=0.01', st='', fs=40),
     box('Common error', r'Doubling the shots to halve the error. The error falls as $1/\sqrt{N}$, so halving it takes four times the shots.', kind='red'), gap=50, al='center', st='margin-top:44px'),
 'Notes p. 56–57, Example 2.12 (step 3, check, common error). [inv 2.60]', 57),

slide(S27, 'Sampling error is not noise',
 grid('1fr 1fr',
  box('Sampling error', [r'Present on a perfect device.', r'Shrinks as $1/\sqrt N$.'], f=False),
  box('State-preparation, gate and readout errors', [r'<b>Systematic</b>: they bias the answer.', r'More shots make the wrong number more precise, not more right.'], kind='red', f=False), gap=48, al='stretch')
 + p(r'A report that gives a shot count and no error bar, or an error bar without saying which of the two it covers, has not reported the measurement.', fs=34, st='margin-top:40px'),
 'Notes p. 57, the box “Sampling error is not noise”. [inv 2.61]', 57),

summary(S28, 'Summary (1/2)', 'Measurement, bases, means and compatibility',
 li(r'A measurement returns one outcome with probability $p(a)=\langle\psi|P_{a}|\psi\rangle$ and leaves the state $P_{a}|\psi\rangle$, put back to length one. The outcomes are the eigenvalues, not the eigenvectors.', f=False, fs=34)
 + li(r'Choosing a measurement basis is choosing an experiment, not a coordinate system. On real hardware it costs a gate.', fs=34)
 + li(r'An expectation value is a mean over repetitions, usually not a reading any instrument can return. A variance vanishes exactly on the eigenstates.', fs=34)
 + li(r'Two observables have a common eigenbasis exactly when they commute. In general $\Delta A\,\Delta B\ge\tfrac12|\langle[A,B]\rangle|$: a statement about two distributions, not about a clumsy apparatus.', fs=34),
 'Notes p. 57, section 2.8, summary points 1–4. [inv 2.62]', 57),

summary(S28, 'Summary (2/2)', 'Paulis, dynamics and counts',
 li(r'The three Pauli operators are Hermitian and unitary at once, square to the identity, and multiply by one cyclic rule.', f=False, fs=36)
 + li(r'A closed system evolves by $U(t)=e^{-iHt}$. An energy eigenstate is stationary; two of them beat at their difference; a gate is a Hamiltonian run for a chosen time.', fs=36)
 + li(r'A histogram of counts is an estimate with an error bar of $\sqrt{p(1-p)/N}$, never the distribution itself.', fs=36),
 'Notes p. 57, section 2.8, summary points 5–7. [inv 2.62]', 57),

summary(S28, 'Four errors, and what comes next', 'What costs a whole question, and where Chapter 3 goes',
 box('Four errors that cost a whole question', [r'Squaring an amplitude instead of its modulus.', r'Reporting an expectation value as though an instrument could return it.', r'Reading the uncertainty relation as a statement about disturbing the system.', r'Treating a histogram of counts as the distribution rather than as an estimate of it.'], kind='red', f=False, fs=32)
 + box('What comes next', r'Everything here assumed the system is alone and its state is a single vector. Chapter 3 drops both. A system that is one half of a larger one in general has no vector of its own; describing it needs the <b>density operator</b>. That is also where a measurement whose result was thrown away gets a proper description.', kind='green', st='margin-top:28px', fs=30),
 'Notes p. 57, the boxes “Four errors that cost a whole question” and “What comes next”. [inv 2.63, 2.64]', 57),

f'''<section class="slide" data-p="">
 <div class="hd"><div class="crumb"><p>{CRUMB}</p><p class="eb">Credit</p></div><h2>About this course</h2>{RULE}</div>
 <div class="stage">
  <p class="lead" style="font-size:36px">This course is an adaptation. Its syllabus and the sequence of topics it teaches derive from <b>Quantum Computing Lectures</b> by Aleksandr Krasnok, <a href="https://github.com/AlexKrasnok/quantum-computing-lectures" class="url">github.com/AlexKrasnok/quantum-computing-lectures</a>, used under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Every scene, figure, laboratory and question here is written for this artifact.</p>
  <p class="lead" style="font-size:30px;margin-top:40px;color:#4E5370">Textbook anchors for this chapter: <b>NC 2.1.3</b>, <b>NC 2.1.9</b> and <b>NC 2.2.2–2.2.6</b> in Nielsen and Chuang, <i>Quantum Computation and Quantum Information</i>, tenth anniversary edition.</p>
 </div>
 <aside>The credit line the licence requires, unchanged, and the NC anchors of Chapter 2.</aside>
</section>
''',
]

PARTS = [P1, P2, P3, P4, P5, P6]
