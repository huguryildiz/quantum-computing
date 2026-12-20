"""The slides of the Ch. 4 deck, one list per part. Source: lecture notes, Chapter 4 (pp. 84-108),
notes/src/c4.js. gen.py turns PARTS into part*.body.html."""
from gen import *

S40 = 'The Bloch Sphere and Quantum Gates'
S41 = 'The Bloch Sphere'
S43 = 'Single-Qubit Gates as Rotations'
S44 = 'Composing Gates'
S45 = 'Reversible Embeddings'
S46 = 'Two-Qubit Gates'
S47 = 'Entanglement from a Gate'
S4U = 'Universality'
S48 = 'Summary'


def D(tex, fs=40, st='margin:14px 0'):                       # display formula inside a box or card
    return f'<div class="M" style="font-size:{fs}px;{st}">{esc(tex)}</div>'


def err(body, tab='Common error'):                            # red common-error box
    return box(tab, body, kind='red')


def chk(body, st=''):                                         # check step
    return step('✓', body, st=st)


COVER = '''<section class="slide cover" data-p="">
 <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">
  <div>
   <p class="cv-eb">EE 5XX &nbsp;•&nbsp; Quantum Computing</p>
   <svg width="200" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 52px"><rect width="200" height="8" fill="#C8102E"/></svg>
   <p class="cv-ch">CHAPTER 4</p>
   <p class="cv-t" style="margin-top:18px">The Bloch Sphere<br>and Quantum Gates</p>
  </div>
  <p class="bignum">4</p>
 </div>
 <div class="cv-band"><p><b>Dr. Huseyin Ugur Yildiz</b> &nbsp;·&nbsp; Lecture notes, Chapter 4 &nbsp;·&nbsp; Module 4 of the course site</p></div>
 <aside>Cover of the Chapter 4 deck.</aside>
</section>
'''

CONTENTS = f'''<section class="slide" data-p="">
 <div class="hd"><div class="crumb"><p>{CRUMB}</p><p class="eb">Contents</p></div><h2>What this chapter covers</h2>{RULE}</div>
 <div class="stage">
  <div class="toc" style="display:grid;grid-template-columns:1fr 1fr;gap:0 70px">
   <div><p><b>4.1</b>The Bloch sphere</p><p><b>4.2</b>Single-qubit gates as rotations</p><p><b>4.3</b>Composing gates</p><p><b>4.4</b>Reversible embeddings</p></div>
   <div><p><b>4.5</b>Two-qubit gates</p><p><b>4.6</b>Entanglement from a gate</p><p><b>4.7</b>Universality</p><p><b>4.8</b>Summary</p></div>
  </div>
 </div>
 <aside>The eight sections of Chapter 4, in the order of the notes.</aside>
</section>
'''

# ---------------------------------------------------------------- part 1: opening and 4.1
P1 = [COVER, CONTENTS,

slide(S40, 'The same algebra, as a drawing',
 li(r'Chapters 1–3 said what a qubit state is and what may be done to it. This chapter says it again as a <b>drawing</b>, and nothing is lost:', f=False)
 + grid('1fr 1fr 1fr',
     card('A pure state', [r'A point <b>on</b> a sphere.']),
     card('A mixed state', [r'A point <b>inside</b> it.']),
     card('A gate', [r'A <b>rotation</b> of the sphere.']), gap=36, al='stretch', st='margin:26px 0')
 + li(r'<b>Count the states.</b> Two complex amplitudes are four real numbers. Normalisation removes one, the global phase removes another: two are left, and two angles name a point on a sphere.')
 + li(r'<b>Count the gates.</b> A two-by-two unitary has four real parameters. One is a phase nobody can see. The three left are an axis (two) and an angle (one): a rotation.'),
 'Notes p. 85, the chapter opening (two paragraphs). [inv 4.1]', 84),

slide(S40, 'The picture is for one qubit',
 li(r'There is no drawing like this for two qubits.', f=False)
 + grid('1fr 1fr',
     card('A pure state of a pair', [r'Six real parameters.']),
     card('A mixed state of a pair', [r'Fifteen real parameters.']), gap=40, al='stretch', st='margin:26px 0')
 + li(r'So the entangling gates of the second half of the chapter are done in <b>algebra</b>.')
 + li(r'The sphere is used only for what each qubit does alone.')
 + box('Keep in view', r'The picture stops at one qubit.', kind='red', st='margin-top:30px', fs=36),
 'Notes p. 85, the box “The picture is for one qubit and stops there”. [inv 4.2]', 84),

opener('4.1', S41, ['Two angles', 'The Bloch vector', 'The six states', 'Overlap from an angle', 'Global and relative phase', 'The double cover'],
 'Every pure qubit state is a point of a sphere, named by two angles; then the two phases and the double cover.', 84),

slide(S41, 'A pure qubit state, and the point it names',
 grid('1fr 760px',
  col(li(r'Start from any normalised state. Multiply by the global phase that makes the first amplitude real and not negative.', f=False, fs=31),
      li(r'What is left: one real number in the first amplitude, one phase in the second. That is <b>two angles</b>: the polar angle $\theta$, measured from $+z$, and the azimuth $\varphi$, measured round $z$ from $+x$.', fs=31),
      li(r'The last line is the Bloch vector of Chapter 3, now written in the two angles. A mixed state has $|\mathbf{r}|<1$, so the sphere is the surface of the Chapter 3 ball.', fs=31),
      li(r'At a pole the azimuth means nothing: one amplitude is zero, so the phase $e^{i\varphi}$ has nothing to be relative to: every $\varphi$ names the same point, as longitude does at a pole of the Earth.', fs=31)),
  col(result(r'\begin{aligned}&|\psi(\theta,\varphi)\rangle=\cos\tfrac{\theta}{2}\,|0\rangle+e^{i\varphi}\sin\tfrac{\theta}{2}\,|1\rangle\\&0\le\theta\le\pi,\qquad0\le\varphi<2\pi\\&\mathbf{r}=\left(\sin\theta\cos\varphi,\;\sin\theta\sin\varphi,\;\cos\theta\right),\quad|\mathbf{r}|=1\end{aligned}', fs=31, st='padding:26px 24px'),
      p(r'a pure qubit state, and the point it names. A phase reported for a state at the north pole is a number no experiment can contain.', fs=28, cls='ann', st='margin-top:12px')), gap=44, al='center'),
 'Notes p. 85, section 4.1 and the formula box “a pure qubit state, and the point it names”. [inv 4.3, 4.4]', 84),

slide(S41, 'Derivation 4.1: the Bloch vector from the two angles (1/2)',
 step(1, r'The $Z$ mean. Write $\alpha=\cos\frac{\theta}{2}$ and $\beta=e^{i\varphi}\sin\frac{\theta}{2}$ for the two amplitudes. The double-angle rule turns the half angle into the full angle',
      r'\langle Z\rangle=|\alpha|^{2}-|\beta|^{2}=\cos^{2}\tfrac{\theta}{2}-\sin^{2}\tfrac{\theta}{2}=\cos\theta', f=False, st='', fs=46)
 + step(2, r'The cross term. $X$ and $Y$ only swap or mix the two amplitudes, so their means come from this one product. Use $2\sin u\cos u=\sin2u$',
      r'\alpha^{*}\beta=e^{i\varphi}\cos\tfrac{\theta}{2}\sin\tfrac{\theta}{2}=\tfrac12\,e^{i\varphi}\sin\theta', fs=46, st='margin-top:40px'),
 'Notes p. 86, Derivation 4.1 “the Bloch vector from the two angles” (steps 1 and 2). [inv 4.5]', 85),

slide(S41, 'Derivation 4.1: the Bloch vector from the two angles (2/2)',
 step(3, r'The $X$ and $Y$ means. $\langle X\rangle=\alpha^{*}\beta+\beta^{*}\alpha$ and $\langle Y\rangle=-i\alpha^{*}\beta+i\beta^{*}\alpha$. The three means are the components of the point at polar angle $\theta$ and azimuth $\varphi$',
      r'\begin{aligned}\langle X\rangle&=2\operatorname{Re}(\alpha^{*}\beta)=\sin\theta\cos\varphi\\\langle Y\rangle&=2\operatorname{Im}(\alpha^{*}\beta)=\sin\theta\sin\varphi\end{aligned}', f=False, st='', fs=46)
 + box('Why the half angle', [r'A state and its negative are the same state. So the state may take <b>two</b> turns while the vector takes <b>one</b>.', r'Halving the angle in the amplitudes arranges exactly that. The double cover, later in this section, shows the same factor from the other side.'], kind='green', st='margin-top:40px', fs=32),
 'Notes p. 86, Derivation 4.1 (step 3) and the paragraph on the half angle that follows it. [inv 4.5]', 85),

slide(S41, 'One state on the sphere',
 grid('700px 1fr',
  fig('sphere', 680, 555, 680, 555, 'One state on the Bloch sphere with its two angles'),
  col(li(r'The plane of the page is the $x$–$z$ plane, drawn undistorted. The outline is a true circle, and an angle inside that plane is drawn at its real size.', f=False),
      li(r'The $y$ direction is foreshortened and drawn up and to the right. That is what makes the equator an ellipse.'),
      li(r'$\theta$ is measured down from $|0\rangle$; $\varphi$ is measured round the equator from $x$.'),
      li(r'The state drawn has $\theta=60^{\circ}$ and $\varphi=135^{\circ}$: it is the state of Example 4.1. It lies off the page plane, so its $\theta$ arc is foreshortened.')), gap=50, al='center'),
 'Notes p. 87, the figure “One state on the sphere”. The angles drawn are those of Example 4.1, as in the notes. [inv 4.6]', 85),

slide(S41, 'The six states',
 grid('700px 1fr',
  fig('cardinal', 680, 555, 680, 555, 'The six states on the Bloch sphere'),
  col(li(r'Six states carry most of a first course: the two eigenstates of each Pauli operator.', f=False),
      li(r'They are the six points where the axes meet the surface.'),
      table(['Axis', 'States', 'Basis'], [[r'$\pm\hat{z}$', r'$|0\rangle,\;|1\rangle$', r'$Z$'], [r'$\pm\hat{x}$', r'$|{+}\rangle,\;|{-}\rangle$', r'$X$'], [r'$\pm\hat{y}$', r'$|{+}i\rangle,\;|{-}i\rangle$', r'$Y$']], fs=32, st='margin-top:20px'),
      li(r'Each pair is one measurement basis, at the two ends of one axis. The frame is isotropic, so the $x$ and $z$ axes really are at a right angle on the page.')), gap=50, al='center'),
 'Notes p. 87, the paragraph on the six states and the figure “The six states”. [inv 4.7]', 86),

slide(S41, 'The overlap of two pure states',
 grid('1fr 660px',
  col(li(r'One formula turns the picture into probabilities. $\mathbf{r}$ and $\mathbf{s}$ are the Bloch vectors of $|\psi\rangle$ and $|\chi\rangle$; $\Theta$ is the angle between them.', f=False),
      li(r'Two states are <b>orthogonal</b>, perfectly distinguishable in one measurement, exactly when their points are <b>opposite</b>: $\Theta=\pi$.'),
      li(r'Two points at a <b>right angle</b> on the sphere overlap with probability one half: a fair coin.'),
      li(r'Read that once and the half angle stops being strange.')),
  col(result(r'\left|\langle\chi|\psi\rangle\right|^{2}=\frac{1+\mathbf{r}\cdot\mathbf{s}}{2}=\cos^{2}\frac{\Theta}{2}', fs=38, st='padding:30px 28px'),
      p('the overlap of two pure states, from the angle between their vectors', fs=28, cls='ann', st='margin-top:12px')), gap=56, al='center'),
 'Notes p. 88, the formula box “the overlap of two pure states, from the angle between their vectors”. [inv 4.8]', 86),

slide(S41, 'Derivation 4.1: the overlap from the angle (1/2)',
 step(1, r'Write the overlap as a trace. A number $\langle\chi|M|\chi\rangle$ is the trace of $M|\chi\rangle\langle\chi|$. Write each pure state in its Bloch form from Chapter 3',
      r'\begin{aligned}\left|\langle\chi|\psi\rangle\right|^{2}&=\langle\chi|\psi\rangle\langle\psi|\chi\rangle=\operatorname{Tr}\left(\rho_{\psi}\,\rho_{\chi}\right)\\\rho&=\tfrac12\left(I+\mathbf{r}\cdot\boldsymbol\sigma\right)\end{aligned}', f=False, st='', fs=44)
 + step(2, r'Multiply out and take traces. $\operatorname{Tr}I=2$, every Pauli has trace $0$, and $\operatorname{Tr}(\sigma_{i}\sigma_{j})=2\delta_{ij}$. Only the matching pairs survive',
      r'\begin{aligned}\operatorname{Tr}\left(\rho_{\psi}\rho_{\chi}\right)&=\tfrac14\operatorname{Tr}\Big(I+\mathbf{r}\cdot\boldsymbol\sigma+\mathbf{s}\cdot\boldsymbol\sigma+\sum_{i,j}r_{i}s_{j}\sigma_{i}\sigma_{j}\Big)\\&=\tfrac14\left(2+2\,\mathbf{r}\cdot\mathbf{s}\right)\end{aligned}', fs=42, st='margin-top:34px'),
 'Notes p. 88, Derivation 4.1 “the overlap from the angle between two vectors” (steps 1 and 2). [inv 4.9]', 86),

slide(S41, 'Derivation 4.1: the overlap from the angle (2/2)',
 step(3, r'Use the angle between the vectors. Both vectors have length one, so $\mathbf{r}\cdot\mathbf{s}=\cos\Theta$. Then the double-angle rule',
      r'\left|\langle\chi|\psi\rangle\right|^{2}=\frac{1+\mathbf{r}\cdot\mathbf{s}}{2}=\frac{1+\cos\Theta}{2}=\cos^{2}\frac{\Theta}{2}', f=False, st='', fs=48)
 + grid('1fr 1fr',
     card(r'$\Theta=\pi$: opposite points', [r'Overlap $\cos^{2}\frac{\pi}{2}=0$.', r'Orthogonal states.']),
     card(r'$\Theta=\pi/2$: a right angle', [r'Overlap $\cos^{2}\frac{\pi}{4}=\tfrac12$.', r'A fair coin.']), gap=40, al='stretch', st='margin-top:44px'),
 'Notes p. 88, Derivation 4.1 “the overlap from the angle between two vectors” (step 3). [inv 4.9]', 86),

slide(S41, 'Right angles on the sphere are not orthogonality',
 grid('1fr 720px',
  col(err([r'The word is the same; the meaning is not.', r'The states at $\pm\hat{z}$ are orthogonal. The states at $+\hat{z}$ and $+\hat{x}$ are not: a $Z$ reading of the $+\hat{x}$ state is a fair coin.', r'Reading the geometry with the wrong meaning of the word is the fastest way to lose a whole question in this chapter.'], tab='Right angle ≠ orthogonal'),
      p(r'The curve is one half at a right angle and reaches zero only at the far side. The half angle in the amplitudes is there to produce exactly this.', fs=30, st='margin-top:24px')),
  fig('half', 700, 440, 700, 440, 'The overlap against the angle on the sphere'), gap=50, al='center'),
 'Notes p. 88–89, the box “Right angles on the sphere are not orthogonality” and the figure “The overlap against the angle on the sphere”. [inv 4.10, 4.11]', 87),

slide(S41, 'Example 4.1: from angles to numbers (1/2)',
 grid('520px 1fr',
  given(r'$\theta=60^{\circ}$ and $\varphi=135^{\circ}$.', r'the state, its Bloch vector, and $p(0)$.'),
  col(step(1, r'Halve the polar angle. The amplitudes take $\theta/2=30^{\circ}$, and the azimuth goes into the phase, $135^{\circ}=3\pi/4$',
           r'\begin{aligned}&\cos30^{\circ}=\tfrac{\sqrt3}{2}\approx0.8660,\qquad\sin30^{\circ}=0.5\\&|\psi\rangle\approx0.8660\,|0\rangle+0.5\,e^{i3\pi/4}|1\rangle\end{aligned}', f=False, st='', fs=40),
      step(2, r'The Bloch vector takes the <b>full</b> angle: $\sin60^{\circ}\approx0.8660$, $\cos60^{\circ}=0.5$, $\cos135^{\circ}\approx-0.7071$, $\sin135^{\circ}\approx0.7071$',
           r'\begin{aligned}\mathbf{r}&=\left(\tfrac{\sqrt3}{2}\cdot\left(-\tfrac{\sqrt2}{2}\right),\;\tfrac{\sqrt3}{2}\cdot\tfrac{\sqrt2}{2},\;\tfrac12\right)=\left(-\tfrac{\sqrt6}{4},\;\tfrac{\sqrt6}{4},\;\tfrac12\right)\\&\approx\left(-0.6124,\;0.6124,\;0.5\right)\end{aligned}', fs=36, st='margin-top:30px')), gap=50, al='center'),
 'Notes p. 89, Example 4.1 (given, find, steps 1 and 2). Same data as the worked example in site scene m4-sphere. [inv 4.12]', 87),

slide(S41, 'Example 4.1: from angles to numbers (2/2)',
 step(3, r'The probability. Square the first amplitude',
      r'p(0)=\cos^{2}30^{\circ}=0.75', f=False, st='', fs=48)
 + grid('1fr 1fr',
     chk(r'Check: $0.6124^{2}+0.6124^{2}+0.5^{2}\approx1$ (exactly $\tfrac38+\tfrac38+\tfrac14=1$), so the point is on the surface, as a pure state must be. And $\tfrac12(1+r_{z})=\tfrac12(1+0.5)=0.75$ agrees with the amplitude'),
     err(r'Putting the full angle into the amplitudes. Then $\cos60^{\circ}=0.5$ gives $p(0)=0.25$: the probability of a state much further south.'), gap=50, al='center', st='margin-top:44px'),
 'Notes p. 89–90, Example 4.1 (step 3, check, common error). [inv 4.12]', 87),

slide(S41, 'Example 4.2: placing a state on the sphere (1/2)',
 grid('520px 1fr',
  given(r'$|\psi\rangle=\tfrac{1}{\sqrt5}\left(2|0\rangle+i|1\rangle\right)$.', r'the two angles $\theta$ and $\varphi$, and the Bloch vector.'),
  col(step(1, r'Match the two-angle form. The first amplitude is already real and positive, so no global phase has to be removed. $i=e^{i\pi/2}$ gives the azimuth',
           r'\cos\tfrac{\theta}{2}=\tfrac{2}{\sqrt5},\qquad e^{i\varphi}\sin\tfrac{\theta}{2}=\tfrac{i}{\sqrt5}\;\Longrightarrow\;\varphi=\tfrac{\pi}{2}', f=False, st='', fs=40),
      step(2, r'The full angle. Use the double-angle rules, not the half angle itself. Then $\theta\approx53.1^{\circ}$',
           r'\begin{aligned}\cos\theta&=2\cos^{2}\tfrac{\theta}{2}-1=\tfrac85-1=\tfrac35\\\sin\theta&=2\cdot\tfrac{2}{\sqrt5}\cdot\tfrac{1}{\sqrt5}=\tfrac45\end{aligned}', fs=40, st='margin-top:30px')), gap=50, al='center'),
 'Notes p. 90, Example 4.2 (given, find, steps 1 and 2). Same data as site scene m4-sphere-ex. [inv 4.13]', 88),

slide(S41, 'Example 4.2: placing a state on the sphere (2/2)',
 step(3, r'The Bloch vector. Put the two angles into the formula of section 4.1: $\cos\varphi=0$ and $\sin\varphi=1$',
      r'\mathbf{r}=\left(\sin\theta\cos\varphi,\;\sin\theta\sin\varphi,\;\cos\theta\right)=\left(0,\;\tfrac45,\;\tfrac35\right)', f=False, st='', fs=46)
 + grid('1fr 1fr',
     chk(r'Check: $0+\tfrac{16}{25}+\tfrac{9}{25}=1$, so the point is on the surface. And $p(0)=\tfrac45=\tfrac12(1+r_{z})=\tfrac12\left(1+\tfrac35\right)$'),
     err(r'Taking $\cos\theta=\tfrac{2}{\sqrt5}$ instead of $\cos\frac{\theta}{2}$. That gives $\theta\approx26.6^{\circ}$, half the true angle, and a point too close to the north pole.'), gap=50, al='center', st='margin-top:44px'),
 'Notes p. 90, Example 4.2 (step 3, check, common error). [inv 4.13]', 88),
]

# ---------------------------------------------------------------- part 2: end of 4.1, and 4.2
P2 = [
slide(S41, 'The two phases, drawn apart',
 grid('1fr 700px',
  col(li(r'The rule of Chapter 1, proved in Chapter 3, is now a fact about a drawing.', f=False),
      li(r'A <b>global</b> phase leaves $\rho$ alone, so it leaves the point alone. It is a change of nothing.'),
      li(r'A <b>relative</b> phase, between the two amplitudes, turns the point about the $z$ axis by exactly that angle, at a fixed height.'),
      li(r'At $\varphi=\pi$ it has carried $|{+}\rangle$ all the way to $|{-}\rangle$. Any $X$ measurement separates the two, every single time.')),
  col(result(r'\begin{aligned}&e^{i\gamma}|\psi\rangle\;\longmapsto\;\text{the same }\mathbf{r}\\&\cos\tfrac{\theta}{2}|0\rangle+e^{i\varphi}\sin\tfrac{\theta}{2}|1\rangle\;\longmapsto\;\varphi\end{aligned}', fs=40, st='padding:28px 30px'),
      p(r'the azimuth is defined for $0<\theta<\pi$', fs=28, cls='ann', st='margin-top:12px')), gap=50, al='center'),
 'Notes p. 90, section 4.1, the subheading “Global phase, relative phase and the double cover”, and the formula box “the two phases, drawn apart”. [inv 4.14, 4.15]', 89),

slide(S41, 'Derivation 4.1: what each phase does to the Bloch vector (1/2)',
 step(1, r'A global phase cancels. The bra carries the conjugate phase. So the density operator, every Pauli mean and the Bloch vector are unchanged',
      r'\left(e^{i\gamma}|\psi\rangle\right)\left(e^{i\gamma}|\psi\rangle\right)^{\dagger}=e^{i\gamma}e^{-i\gamma}\,|\psi\rangle\langle\psi|=|\psi\rangle\langle\psi|', f=False, st='', fs=44)
 + step(2, r'A relative phase multiplies the cross term. Read $r_{x}+ir_{y}$ as a point in the plane. Multiplying it by $e^{i\chi}$ turns it by $\chi$; the moduli in $r_{z}$ do not see the phase',
      r'\begin{aligned}\beta\to e^{i\chi}\beta:\qquad r_{x}+i\,r_{y}=2\,\alpha^{*}\beta&\;\longrightarrow\;e^{i\chi}\left(r_{x}+i\,r_{y}\right)\\r_{z}=|\alpha|^{2}-|\beta|^{2}&\;\text{ unchanged}\end{aligned}', fs=42, st='margin-top:34px'),
 'Notes p. 91, Derivation 4.1 “what each phase does to the Bloch vector” (steps 1 and 2). [inv 4.16]', 89),

slide(S41, 'Derivation 4.1: what each phase does to the Bloch vector (2/2)',
 step(3, r'Check on the plus state. $|{+}\rangle$ sits at $+\hat{x}$, so $r_{x}+ir_{y}=1$. A relative phase $\chi=\pi$ is a half turn about $z$, and it carries $+\hat{x}$ to $-\hat{x}$',
      r'\chi=\pi:\quad r_{x}+i\,r_{y}=1\;\longrightarrow\;e^{i\pi}\cdot1=-1,\qquad|{+}\rangle\;\longrightarrow\;|{-}\rangle', f=False, st='', fs=46)
 + grid('1fr 1fr',
     card('Global phase', [r'Moves nothing.', r'Not physical.']),
     card('Relative phase', [r'Turns the point about $z$ by the phase itself.', r'Observable.']), gap=40, al='stretch', st='margin-top:44px'),
 'Notes p. 91, Derivation 4.1 “what each phase does to the Bloch vector” (step 3). [inv 4.16]', 89),

slide(S41, 'A full turn is not the identity',
 grid('1fr 660px',
  col(li(r'A rotation about an axis $\mathbf{n}$ by an angle $\alpha$, the operator of section 4.2, <b>halves</b> the angle inside. So a full turn of the Bloch vector is a half turn in the amplitudes.', f=False, fs=31),
      li(r'The Bloch vector is back where it started after $2\pi$: it is an ordinary vector turned in ordinary space.', fs=31),
      li(r'The state vector is not: it has picked up a minus sign (the same physical state). Only after a second full turn does the vector itself return.', fs=31),
      li(r'So $U$ and $-U$ give the same rotation of the sphere: the map from the operators $R_{\mathbf{n}}(\alpha)$ to rotations is <b>two to one</b>. This is a fact about the geometry, not a convention anyone chose.', fs=31)),
  col(result(r'R_{\mathbf{n}}(2\pi)=-I,\qquad R_{\mathbf{n}}(4\pi)=+I', fs=38, st='padding:30px 26px'),
      p('a full turn is not the identity', fs=28, cls='ann', st='margin-top:12px')), gap=40, al='center'),
 'Notes p. 91, the paragraph on the double cover and the formula box “a full turn is not the identity”. [inv 4.17]', 89),

slide(S41, 'What a turn about its own axis leaves behind',
 grid('720px 1fr',
  fig('cover', 700, 440, 700, 440, 'The amplitude left after a turn about the state’s own axis'),
  col(li(r'Turn a state about its own axis by $\alpha$. The vector does not move. The state only picks up a phase: for $|0\rangle$ and $R_{z}$, $\langle0|R_{z}(\alpha)|0\rangle=e^{-i\alpha/2}$. The curve is its real part, $\cos(\alpha/2)$.', f=False),
      li(r'At one full turn, $\alpha=2\pi$, the amplitude is $-1$: the same state, with a sign.'),
      li(r'At two full turns, $\alpha=4\pi$, the gate is the identity itself.')), gap=50, al='center'),
 'Notes p. 92, the figure “What is left of the state after a turn about its own axis”. The curve is the real part of $\\langle0|R_{z}(\\alpha)|0\\rangle$, $\\cos(\\alpha/2)$. [inv 4.18]', 90),

slide(S41, '“A rotation by 2π does nothing” is false for a gate',
 li(r'It does nothing to that qubit <b>alone</b>.', f=False)
 + li(r'As a gate inside a larger circuit it is $-I$. Applied on one branch of a superposition, $-I$ is a sign that survives into the interference.')
 + li(r'Put a $2\pi$ rotation under a control, with the control in $|{+}\rangle$: the control comes out as $|{-}\rangle$, which is fully observable.')
 + box('The habit to break', r'Dropping a global phase is right for a <b>state</b> and wrong for a <b>gate</b>.', kind='red', st='margin-top:34px', fs=36),
 'Notes p. 92, the box “‘A rotation by $2\\pi$ does nothing’ is false for a gate”. [inv 4.19]', 90),

slide(S41, 'Example 4.3: a controlled full turn (1/2)',
 grid('600px 1fr',
  col(given(r'A control $c$ in $|{+}\rangle$ and a target $t$ in $|{+}\rangle$. $R_{z}(2\pi)$ acts on $t$ only when $c$ is $|1\rangle$. Then $c$ is measured in the $X$ basis.', r'the probability $p(-)$ of the reading $-$.'),
      fig('cfull', 560, 220, 560, 220, 'A controlled full turn about z, then an X reading of the control', st='margin-top:20px')),
  col(step(1, r'The full turn as a matrix. $R_{z}(\alpha)=\operatorname{diag}(e^{-i\alpha/2},e^{i\alpha/2})$, from section 4.2, and $e^{\pm i\pi}=-1$',
           r'R_{z}(2\pi)=\begin{bmatrix}e^{-i\pi}&0\\0&e^{i\pi}\end{bmatrix}=-I', f=False, st='', fs=42),
      step(2, r'Split by the control. The gate acts only in the branch where the control is $|1\rangle$, and there it multiplies by $-1$',
           r'\tfrac{1}{\sqrt2}\left(|0\rangle_{c}|{+}\rangle_{t}+|1\rangle_{c}\,R_{z}(2\pi)|{+}\rangle_{t}\right)=\tfrac{1}{\sqrt2}\left(|0\rangle_{c}-|1\rangle_{c}\right)|{+}\rangle_{t}', fs=34, st='margin-top:30px')), gap=46, al='center'),
 'Notes p. 92, Example 4.3 (given, find, steps 1 and 2). Same data as site scene m4-cover-ex. [inv 4.20]', 90),

slide(S41, 'Example 4.3: a controlled full turn (2/2)',
 step(3, r'Read the control. The sign has moved to the control as a relative phase',
      r'|{-}\rangle_{c}\,|{+}\rangle_{t},\qquad p(-)=\left|\langle{-}|{-}\rangle\right|^{2}=1', f=False, st='', fs=48)
 + grid('1fr 1fr',
     chk(r'Check: the target is untouched, as a full turn requires. It leaves in $|{+}\rangle$'),
     err(r'Reasoning that a $2\pi$ turn “does nothing”, so the controlled version does nothing too. The $-1$ lands on one branch only, and the control flips from $|{+}\rangle$ to $|{-}\rangle$.'), gap=50, al='center', st='margin-top:44px'),
 'Notes p. 93, Example 4.3 (step 3, check, common error). [inv 4.20]', 91),

opener('4.2', S43, ['The rotation operator', 'Half the angle', 'Pauli gates', 'The Hadamard', 'Phase gates'],
 'Every one-qubit gate is a rotation of the Bloch sphere, up to a phase.', 91),

slide(S43, 'The rotation operator',
 grid('1fr 720px',
  col(li(r'Chapter 2 built $\mathbf{n}\cdot\boldsymbol\sigma$ and showed its square is $I$. Split the exponential series into even and odd terms: each is a plain cosine or sine series.', f=False, fs=31),
      li(r'$\mathbf{n}$ is a unit vector. The second block is the case $\mathbf{n}=\hat{z}$ written out: a plain rotation of the Bloch vector by $\alpha$. Any other axis is this one in turned coordinates, with $z$ along $\mathbf{n}$.', fs=31),
      li(r'Conversely, every two-by-two unitary is $e^{i\gamma}R_{\mathbf{n}}(\alpha)$ for some phase, axis and angle. <b>Rotation</b> is not one family of gates among many: it is all of them.', fs=31)),
  col(result(r'\begin{aligned}&R_{\mathbf{n}}(\alpha)=e^{-i\alpha\,\mathbf{n}\cdot\boldsymbol\sigma/2}=\cos\tfrac{\alpha}{2}\,I-i\sin\tfrac{\alpha}{2}\;\mathbf{n}\cdot\boldsymbol\sigma\\[4pt]&r_{x}\mapsto r_{x}\cos\alpha-r_{y}\sin\alpha\\&r_{y}\mapsto r_{x}\sin\alpha+r_{y}\cos\alpha\\&r_{z}\mapsto r_{z}\end{aligned}', fs=31, st='padding:26px 28px'),
      p(r'the rotation operator. The second block is $\mathbf{n}=\hat{z}$.', fs=28, cls='ann', st='margin-top:12px')), gap=44, al='center'),
 'Notes p. 93, section 4.2 and the formula box “the rotation operator”. That every unitary is a phase times a rotation is stated, as in the notes. [inv 4.21, 4.22]', 91),

slide(S43, 'The angle in the matrix is half the angle on the sphere',
 li(r'$R_{z}(\pi)$ contains $\cos(\pi/2)=0$ and $\sin(\pi/2)=1$.', f=False)
 + D(r'R_{z}(\pi)=\cos\tfrac{\pi}{2}\,I-i\sin\tfrac{\pi}{2}\,Z=-iZ', 46, 'margin:26px 0')
 + li(r'It turns the vector by a <b>half</b> turn, not a quarter.')
 + li(r'Reading the number inside the exponential as the angle on the sphere is the most common slip in this chapter.')
 + box('Always wrong by a factor of two', r'The sphere angle is $\alpha$; the matrix uses $\alpha/2$.', kind='red', st='margin-top:30px', fs=36),
 'Notes p. 93, the box “The angle in the matrix is half the angle on the sphere”. [inv 4.23]', 91),

slide(S43, 'Example 4.4: a quarter turn about x (1/2)',
 grid('500px 1fr',
  given(r'$R_{x}(\pi/2)$ acts on $|0\rangle$.', r'the state that comes out, and its point on the sphere.'),
  col(step(1, r'Halve the angle. The cosine and sine take $\alpha/2=\pi/4$, and both equal $1/\sqrt2$',
           r'R_{x}\!\left(\tfrac{\pi}{2}\right)=\cos\tfrac{\pi}{4}\,I-i\sin\tfrac{\pi}{4}\,X=\tfrac{1}{\sqrt2}\begin{bmatrix}1&-i\\-i&1\end{bmatrix}', f=False, st='', fs=40),
      step(2, r'Act on the ground state. Acting on $|0\rangle$ picks out the first column',
           r'R_{x}\!\left(\tfrac{\pi}{2}\right)|0\rangle=\tfrac{1}{\sqrt2}\begin{bmatrix}1\\-i\end{bmatrix}=\tfrac{1}{\sqrt2}\left(|0\rangle-i|1\rangle\right)=|{-}i\rangle', fs=40, st='margin-top:30px')), gap=50, al='center'),
 'Notes p. 93, Example 4.4 (given, find, steps 1 and 2). Same data as site scene m4-rot-ex. [inv 4.24]', 92),

slide(S43, 'Example 4.4: a quarter turn about x (2/2)',
 step(3, r'Check on the sphere. Turning about $+\hat{x}$ by the right-hand rule carries $+\hat{z}$ to $-\hat{y}$, which is the point of $|{-}i\rangle$',
      r'(0,0,1)\;\xrightarrow{\;90^{\circ}\text{ about }x\;}\;(0,-1,0)', f=False, st='', fs=48)
 + box('Common error', r'Putting the full angle in the cosine: $\cos\frac{\pi}{2}I-i\sin\frac{\pi}{2}X=-iX$. That is a half turn, and it sends $|0\rangle$ to $|1\rangle$ instead of to the equator.', kind='red', st='margin-top:44px'),
 'Notes p. 94, Example 4.4 (step 3, common error). [inv 4.24]', 92),

slide(S43, 'A rotation about a tilted axis',
 grid('720px 1fr',
  fig('rotation', 700, 560, 700, 560, 'A rotation about an axis tilted from z'),
  col(li(r'The axis $\mathbf{n}$ is tilted $35^{\circ}$ from $z$ in the plane of the page.', f=False),
      li(r'The vector $\mathbf{r}$ is carried round the amber circle and keeps its angle to the axis. Here it has been turned by $120^{\circ}$ to $\mathbf{r}^{\prime}$.'),
      li(r'So its length never changes: that is <b>unitarity</b>, drawn.'),
      li(r'The axis sits at its true angle to $z$ because the frame is isotropic.')), gap=50, al='center'),
 'Notes p. 94, the figure “A rotation about a tilted axis”. Tilt and turn angle are those of the notes’ figure. [inv 4.25]', 92),

slide(S43, 'The Pauli gates',
 grid('1fr 700px',
  col(li(r'Put $\alpha=\pi$ into the rotation: the cosine is zero and one Pauli is left, with a phase in front.', f=False, fs=31),
      li(r'So each Pauli gate is a <b>half turn about its own axis</b>, up to a phase no measurement on that qubit can see. It fixes the two points on the axis and reverses the part of every vector across the axis.', fs=31),
      li(r'“$X$ is a bit flip” is only half the story: $|{+}\rangle$ and $|{-}\rangle$ lie on its axis and stay put. Likewise $Z$, the “phase flip”, does nothing to $|0\rangle$ or $|1\rangle$.', fs=31),
      li(r'Which gate looks like a flip depends on the basis the state is written in. The sphere is where that stops being confusing.', fs=31)),
  col(result(r'\begin{aligned}&R_{x}(\pi)=-iX,\quad R_{y}(\pi)=-iY\\&R_{z}(\pi)=-iZ\\[4pt]&X:\;|0\rangle\leftrightarrow|1\rangle,\quad|{+}\rangle,\,|{-}\rangle\text{ fixed}\\&Z:\;|{+}\rangle\leftrightarrow|{-}\rangle,\quad|0\rangle,\,|1\rangle\text{ fixed}\end{aligned}', fs=33, st='padding:26px 28px'),
      p('the Pauli gates', fs=28, cls='ann', st='margin-top:12px')), gap=44, al='center'),
 'Notes p. 94–95, the paragraph and the formula box “the Pauli gates”, and the text after it. [inv 4.26]', 93),

slide(S43, 'The Hadamard',
 grid('1fr 640px',
  col(li(r'The Hadamard is the same kind of gate with a different axis. It is the normalised sum of two Paulis, so it is $\mathbf{n}\cdot\boldsymbol\sigma$ for the direction halfway between $\hat{x}$ and $\hat{z}$.', f=False),
      li(r'A half turn about that diagonal exchanges the two axes it sits between and reverses the third.'),
      li(r'That is why $H$ is the standard change of measurement basis: measuring $X$ is the same experiment as applying $H$ and then measuring $Z$.'),
      li(r'A machine that can only read the computational basis needs exactly this gate to read the $X$ basis.')),
  col(result(r'\begin{aligned}&H=\frac{1}{\sqrt2}\begin{bmatrix}1&1\\1&-1\end{bmatrix}=\frac{X+Z}{\sqrt2}\\[4pt]&H^{2}=I\\[4pt]&HXH=Z,\quad HZH=X,\quad HYH=-Y\end{aligned}', fs=30, st='padding:26px 28px'),
      p('the Hadamard, and what a half turn about a diagonal does', fs=28, cls='ann', st='margin-top:12px')), gap=44, al='center'),
 'Notes p. 95, the paragraph and the formula box “the Hadamard, and what a half turn about a diagonal does”. [inv 4.27]', 93),

slide(S43, 'Derivation 4.2: how the Hadamard conjugates the Paulis (1/2)',
 step(1, r'$HXH$ by matrices. $X$ on the right swaps the two columns of $H$. Then multiply row by column',
      r'\begin{aligned}HX&=\tfrac{1}{\sqrt2}\begin{bmatrix}1&1\\-1&1\end{bmatrix}\\HXH&=\tfrac12\begin{bmatrix}1&1\\-1&1\end{bmatrix}\begin{bmatrix}1&1\\1&-1\end{bmatrix}=\tfrac12\begin{bmatrix}2&0\\0&-2\end{bmatrix}=Z\end{aligned}', f=False, st='', fs=42)
 + step(2, r'$HZH$ from $H^{2}=I$. Put Step 1 in place of $Z$. A gate that is its own inverse undoes its own conjugation',
      r'H^{2}=I\;\Longrightarrow\;HZH=H\left(HXH\right)H=H^{2}XH^{2}=X', fs=42, st='margin-top:34px'),
 'Notes p. 95, Derivation 4.2 “how the Hadamard conjugates the Paulis” (steps 1 and 2). [inv 4.28]', 93),

slide(S43, 'Derivation 4.2: how the Hadamard conjugates the Paulis (2/2)',
 step(3, r'$HYH$ from the product rule. $Y$ anticommutes with $X$ and with $Z$, so $XYX=-Y$ and $ZYZ=-Y$. Also $XYZ=iI$, and $ZYX$ is its adjoint, $-iI$',
      r'\begin{aligned}HYH&=\tfrac12(X+Z)\,Y\,(X+Z)=\tfrac12\left(XYX+XYZ+ZYX+ZYZ\right)\\&=\tfrac12\left(-Y+iI-iI-Y\right)=-Y\end{aligned}', f=False, st='', fs=44)
 + box('On the sphere', r'$x\leftrightarrow z$ swap, and $y\to-y$: a half turn about the diagonal between $x$ and $z$.', kind='green', st='margin-top:40px', fs=34),
 'Notes p. 95, Derivation 4.2 “how the Hadamard conjugates the Paulis” (step 3). [inv 4.28]', 93),

slide(S43, 'Example 4.5: a Hadamard on a Y state (1/2)',
 grid('520px 1fr',
  given(r'$H$ acts on $|{+}i\rangle=\tfrac{1}{\sqrt2}\left(|0\rangle+i|1\rangle\right)$.', r'the state that comes out, up to a global phase.'),
  col(step(1, r'Multiply. The two factors $1/\sqrt2$ give $\tfrac12$',
           r'H|{+}i\rangle=\tfrac12\begin{bmatrix}1&1\\1&-1\end{bmatrix}\begin{bmatrix}1\\i\end{bmatrix}=\tfrac12\begin{bmatrix}1+i\\1-i\end{bmatrix}', f=False, st='', fs=40),
      step(2, r'Take out the phase of the first entry. Divide the second entry by the first to see the relative phase; $(1-i)^{2}=-2i$',
           r'\begin{aligned}1+i&=\sqrt2\,e^{i\pi/4},\qquad\frac{1-i}{1+i}=\frac{(1-i)^{2}}{2}=-i\\H|{+}i\rangle&=e^{i\pi/4}\,\tfrac{1}{\sqrt2}\begin{bmatrix}1\\-i\end{bmatrix}\end{aligned}', fs=38, st='margin-top:30px')), gap=50, al='center'),
 'Notes p. 95–96, Example 4.5 (given, find, steps 1 and 2). Same data as site scene m4-had-ex. [inv 4.29]', 94),

slide(S43, 'Example 4.5: a Hadamard on a Y state (2/2)',
 step(3, r'Name the state. $e^{i\pi/4}$ is a global phase',
      r'H|{+}i\rangle=e^{i\pi/4}\,|{-}i\rangle\;\equiv\;|{-}i\rangle', f=False, st='', fs=48)
 + grid('1fr 1fr',
     chk(r'Check: on the sphere $(0,1,0)$ went to $(0,-1,0)$, as $HYH=-Y$ says. The axis of $H$ lies in the $x$–$z$ plane, at a right angle to $y$'),
     err(r'Seeing $\tfrac12(1+i,\,1-i)$ and calling it a new state that is not on the list. Take out the phase of the first entry first; what is left is one of the six states of section 4.1.'), gap=50, al='center', st='margin-top:44px'),
 'Notes p. 96, Example 4.5 (step 3, check, common error). [inv 4.29]', 94),

slide(S43, 'The Hadamard does not create superpositions',
 grid('1fr 680px',
  col(err([r'It creates one from $|0\rangle$ and destroys one from $|{+}\rangle$: $H|{+}\rangle=|0\rangle$.', r'It <b>swaps the $Z$ and $X$ bases</b>, and it is its own inverse. It is never a machine that makes superposition out of nothing.', r'“Apply $H$ to get a superposition” is a sentence about one particular input.'], tab='A common misreading'),
      p(r'The axis of $H$ sits at $45^{\circ}$ between $x$ and $z$, and the half turn about it carries $|0\rangle$ to $|{+}\rangle$ along the dashed path. The $45^{\circ}$ on the page is $45^{\circ}$ in the data.', fs=30, st='margin-top:24px')),
  fig('hadamard', 660, 550, 660, 550, 'The Hadamard axis between x and z'), gap=50, al='center'),
 'Notes p. 96, the box “The Hadamard does not create superpositions” and the figure of the Hadamard axis. [inv 4.30, 4.31]', 94),

slide(S43, 'The phase gates',
 grid('1fr 640px',
  col(li(r'The last family is diagonal: a phase on the second amplitude, the first left alone. It is a turn about $\hat{z}$, carrying a phase.', f=False),
      li(r'$S$ is a quarter turn of the equator and $T$ an eighth of one. Eight applications of $T$ are a full turn and give the identity back.'),
      li(r'The two are not interchangeable in practice: $S$ is a <b>Clifford</b> gate (it maps every Pauli $P$ to a Pauli, $P\mapsto SPS^{\dagger}$) and cheap to correct for in a fault-tolerant machine, and $T$ is not. That is the subject of section 4.7.')),
  col(result(r'\begin{aligned}&P(\varphi)=\begin{bmatrix}1&0\\0&e^{i\varphi}\end{bmatrix}=e^{i\varphi/2}\,R_{z}(\varphi)\\[4pt]&S=P\!\left(\tfrac{\pi}{2}\right),\qquad T=P\!\left(\tfrac{\pi}{4}\right)\\&S^{2}=Z,\qquad T^{2}=S\end{aligned}', fs=36, st='padding:26px 30px'),
      p('the phase gates', fs=28, cls='ann', st='margin-top:12px')), gap=50, al='center'),
 'Notes p. 97, the paragraph and the formula box “the phase gates”. [inv 4.33]', 95),

slide(S43, 'The equator seen from above',
 grid('640px 1fr',
  fig('phases', 620, 550, 620, 550, 'The equator seen from above with |+> turned by T, S and Z'),
  col(li(r'Look down the $z$ axis: the equator is a circle. $|{+}\rangle$ sits on $+x$.', f=False),
      li(r'$T$ turns it by $45^{\circ}$, $S$ by $90^{\circ}$, and $Z$ by $180^{\circ}$ to $|{-}\rangle$.'),
      li(r'Each is the same gate with a different angle: every phase gate turns about $z$.')), gap=56, al='center'),
 'Notes p. 96, the figure “The equator seen from above, with $|{+}\\rangle$ carried round by $T$, by $S$ and by $Z$”. [inv 4.32]', 94),

slide(S43, 'Derivation 4.2: the phase gates as turns about z',
 step(1, r'Factor out a phase. Multiply each diagonal entry by $e^{i\varphi/2}$. The factor is global, so $P(\varphi)$ turns the sphere exactly as $R_{z}(\varphi)$ does',
      r'e^{i\varphi/2}R_{z}(\varphi)=e^{i\varphi/2}\begin{bmatrix}e^{-i\varphi/2}&0\\0&e^{i\varphi/2}\end{bmatrix}=\begin{bmatrix}1&0\\0&e^{i\varphi}\end{bmatrix}=P(\varphi)', f=False, st='', fs=40)
 + step(2, r'Two phase gates add their angles. Diagonal matrices multiply entry by entry',
      r'P(\varphi_{1})\,P(\varphi_{2})=\begin{bmatrix}1&0\\0&e^{i\varphi_{1}}e^{i\varphi_{2}}\end{bmatrix}=P(\varphi_{1}+\varphi_{2})', fs=40)
 + step(3, r'$S$ and $T$. $S=P(\pi/2)$ and $T=P(\pi/4)$, so by Step 2 their squares double the angle',
      r'S^{2}=P(\pi)=\operatorname{diag}(1,-1)=Z,\qquad T^{2}=P\!\left(\tfrac{\pi}{2}\right)=S', fs=40),
 'Notes p. 97, Derivation 4.2 “the phase gates as turns about z”. [inv 4.34]', 95),

slide(S43, 'A phase gate does nothing to a computational-basis state',
 li(r'Both poles sit on the axis of the turn.', f=False)
 + li(r'So $P(\varphi)$ cannot change any $Z$ probability at all, ever.')
 + li(r'On a superposition, its effect shows only after a later gate turns the relative phase into $Z$ probabilities: in practice, a Hadamard.')
 + box('The pattern of Chapter 6', r'Write a phase, then convert it. That two-step pattern is the mechanism of every algorithm in Chapter 6.', kind='green', st='margin-top:34px', fs=36),
 'Notes p. 97, the box “A phase gate does nothing to a computational-basis state”. [inv 4.35]', 95),
]

# ---------------------------------------------------------------- part 3: 4.3 and 4.4
P3 = [
opener('4.3', S44, ['Circuit order', 'Three gates in a row', 'Euler angles', 'The U gate'],
 'How gates combine, and how three turns and a phase reach every one-qubit gate.', 95),

slide(S44, 'The order a circuit multiplies in',
 grid('1fr 700px',
  col(li(r'A circuit diagram is a picture of time: the first gate is on the <b>left</b>. A matrix acts on a ket to its right, so the first gate is the one written <b>last</b>.', f=False, fs=31),
      li(r'This is the transcription error of the chapter. It is invisible whenever the example is symmetric.', fs=31),
      li(r'Gates on <b>different</b> qubits always commute: they act on different tensor factors. A scheduler may run them at the same moment.', fs=31),
      li(r'Gates that share a qubit usually do not: $SH|0\rangle=|{+}i\rangle$ while $HS|0\rangle=|{+}\rangle$, two states at a right angle on the sphere.', fs=31)),
  col(result(r'\begin{aligned}&U_{1}\text{ first},\;U_{2}\text{ next},\;U_{3}\text{ last}\;\Longrightarrow\;U=U_{3}\,U_{2}\,U_{1}\\[4pt]&\left(A\otimes I\right)\left(I\otimes B\right)=A\otimes B=\left(I\otimes B\right)\left(A\otimes I\right)\end{aligned}', fs=28, st='padding:26px 26px'),
      p('the order a circuit multiplies in', fs=28, cls='ann', st='margin-top:12px')), gap=44, al='center'),
 'Notes p. 97–98, section 4.3 and the formula box “the order a circuit multiplies in”. [inv 4.36, 4.37]', 96),

slide(S44, 'Example 4.6: three gates in a row (1/3)',
 grid('600px 1fr',
  col(given(r'On $|0\rangle$ the circuit applies $H$, then $T$, then $H$, and measures in $Z$.', r'the probability $P(0)$, and what it would be without the last Hadamard.'),
      fig('hth', 560, 180, 560, 180, 'H, T, H on |0>, then a Z reading', st='margin-top:24px')),
  step(1, r'The first gate goes on the right. Apply the gates one at a time from the ket outwards. $T$ multiplies only the $|1\rangle$ amplitude',
       r'\begin{aligned}U&=H\,T\,H,\qquad H|0\rangle=|{+}\rangle\\T|{+}\rangle&=\tfrac{1}{\sqrt2}\left(|0\rangle+e^{i\pi/4}|1\rangle\right)\end{aligned}', f=False, st='', fs=42), gap=50, al='center'),
 'Notes p. 98, Example 4.6 (given, find, step 1). Same data as site scene m4-time-ex. [inv 4.38]', 96),

slide(S44, 'Example 4.6: three gates in a row (2/3)',
 step(2, r'Read before the last gate. $T|{+}\rangle$ has $\theta=90^{\circ}$ and $\varphi=45^{\circ}$, so its Bloch vector is $(\tfrac{1}{\sqrt2},\,\tfrac{1}{\sqrt2},\,0)\approx(0.7071,\,0.7071,\,0)$. With $r_{z}=0$, a $Z$ reading at this point is blind to the phase',
      r'P(0)=\tfrac12\left(1+r_{z}\right)=\tfrac12', f=False, st='', fs=46)
 + step(3, r'The last Hadamard. Use $H|0\rangle=|{+}\rangle$ and $H|1\rangle=|{-}\rangle$, then collect the $|0\rangle$ and $|1\rangle$ parts',
      r'H\,T|{+}\rangle=\tfrac12\left[\left(1+e^{i\pi/4}\right)|0\rangle+\left(1-e^{i\pi/4}\right)|1\rangle\right]', fs=44, st='margin-top:40px'),
 'Notes p. 98, Example 4.6 (steps 2 and 3). [inv 4.38]', 96),

slide(S44, 'Example 4.6: three gates in a row (3/3)',
 step(4, r'The probability. Use $|1+e^{iu}|^{2}=2+2\cos u$ and $\tfrac12(1+\cos u)=\cos^{2}(u/2)$. The phase of $T$ has become a change in probability',
      r'P(0)=\tfrac14\left|1+e^{i\pi/4}\right|^{2}=\tfrac14\left(2+2\cos\tfrac{\pi}{4}\right)=\cos^{2}\tfrac{\pi}{8}\approx0.854', f=False, st='', fs=42)
 + grid('1fr 1fr',
     chk(r'Check: $H$ swaps $x$ with $z$ and reverses $y$, so it sends $(\tfrac{1}{\sqrt2},\tfrac{1}{\sqrt2},0)$ to $(0,-\tfrac{1}{\sqrt2},\tfrac{1}{\sqrt2})$. Then $P(0)=\tfrac12(1+\tfrac{1}{\sqrt2})\approx0.854$. Both lengths are one, as two rotations require'),
     err(r'Moving $T$ outside the two Hadamards, as $T\,H\,H|0\rangle$. Then $H^{2}=I$, $T|0\rangle=|0\rangle$ and $P(0)=1$: the interference has gone. Gates that do not commute cannot change places.'), gap=50, al='center', st='margin-top:40px'),
 'Notes p. 98, Example 4.6 (step 4, check, common error). [inv 4.38]', 97),

slide(S44, 'The Euler decomposition',
 grid('1fr 720px',
  col(li(r'Any rotation of a sphere is three turns about two fixed axes: spin about $z$, tilt about $y$, spin about $z$ again. The gates are the same, with one phase left over.', f=False, fs=30),
      li(r'Nothing is spare: four real parameters in a two-by-two unitary, against three angles and a phase.', fs=30),
      li(r'The second form is what most software presents, with the global phase fixed by a convention. Its first column is the state it prepares from $|0\rangle$: $\theta$ and $\phi$ are that state’s polar and azimuthal angles, and $\lambda$, with $\theta$ and $\phi$ fixed, sets the phase of the second column.', fs=30),
      li(r'Every named gate is one choice of the three angles: $H=U(\tfrac{\pi}{2},0,\pi)$, $X=U(\pi,0,\pi)$, $P(\varphi)=U(0,\varphi,0)$.', fs=30)),
  col(result(r'\begin{aligned}&U=e^{i\alpha}\,R_{z}(\phi)\,R_{y}(\theta)\,R_{z}(\lambda)\\[6pt]&U(\theta,\phi,\lambda)=\begin{bmatrix}\cos\frac{\theta}{2}&-e^{i\lambda}\sin\frac{\theta}{2}\\[2pt]e^{i\phi}\sin\frac{\theta}{2}&e^{i(\phi+\lambda)}\cos\frac{\theta}{2}\end{bmatrix}\end{aligned}', fs=38, st='padding:26px 28px'),
      p('the Euler decomposition, and the same gate as one matrix', fs=28, cls='ann', st='margin-top:12px')), gap=44, al='center'),
 'Notes p. 99, the paragraph and the formula box “the Euler decomposition, and the same gate as one matrix”. [inv 4.39]', 97),

slide(S44, 'Derivation 4.3: the U gate from the ZYZ product (1/2)',
 step(1, r'The tilt after the first spin. Write $c=\cos\frac{\theta}{2}$ and $s=\sin\frac{\theta}{2}$. A diagonal matrix on the right multiplies the columns',
      r'R_{y}(\theta)R_{z}(\lambda)=\begin{bmatrix}c&-s\\s&c\end{bmatrix}\begin{bmatrix}e^{-i\lambda/2}&0\\0&e^{i\lambda/2}\end{bmatrix}=\begin{bmatrix}c\,e^{-i\lambda/2}&-s\,e^{i\lambda/2}\\s\,e^{-i\lambda/2}&c\,e^{i\lambda/2}\end{bmatrix}', f=False, st='', fs=38)
 + step(2, r'The second spin. A diagonal matrix on the left multiplies the rows: the first by $e^{-i\phi/2}$, the second by $e^{i\phi/2}$',
      r'R_{z}(\phi)R_{y}(\theta)R_{z}(\lambda)=\begin{bmatrix}c\,e^{-i(\phi+\lambda)/2}&-s\,e^{-i(\phi-\lambda)/2}\\s\,e^{i(\phi-\lambda)/2}&c\,e^{i(\phi+\lambda)/2}\end{bmatrix}', fs=40, st='margin-top:36px'),
 'Notes p. 99, Derivation 4.3 “the U gate from the ZYZ product” (steps 1 and 2). [inv 4.40]', 97),

slide(S44, 'Derivation 4.3: the U gate from the ZYZ product (2/2)',
 step(3, r'Choose the global phase. This phase makes the top-left entry real and not negative, so $|U_{00}|=\cos\frac{\theta}{2}$ fixes $\theta$. For $0<\theta<\pi$ the other phases fix $\phi$ and $\lambda$; at $\theta=0$ or $\pi$ only a combination of the two is fixed',
      r'e^{i(\phi+\lambda)/2}\,R_{z}(\phi)R_{y}(\theta)R_{z}(\lambda)=\begin{bmatrix}c&-e^{i\lambda}s\\e^{i\phi}s&e^{i(\phi+\lambda)}c\end{bmatrix}=U(\theta,\phi,\lambda)', f=False, st='', fs=40)
 + box('What a compiler does', [r'A machine calibrates a few native rotations (ones its hardware runs directly) about different axes, and reaches everything else through this identity.', r'It does not calibrate every gate a user might ask for. That is why a small instruction set is not a limitation.'], kind='green', st='margin-top:36px', fs=32),
 'Notes p. 99–100, Derivation 4.3 (step 3) and the paragraph on compilers that follows it. [inv 4.40]', 98),

slide(S44, 'Example 4.7: the Euler form of the Hadamard (1/2)',
 grid('560px 1fr',
  given(r'$H=\tfrac{1}{\sqrt2}\begin{bmatrix}1&1\\1&-1\end{bmatrix}$.', r'angles $\alpha,\phi,\theta,\lambda$ with $H=e^{i\alpha}R_{z}(\phi)R_{y}(\theta)R_{z}(\lambda)$.'),
  col(step(1, r'The polar parameter. A global phase cannot change a modulus, so the top-left entry fixes $\theta$ alone',
           r'|H_{00}|=\tfrac{1}{\sqrt2}=\cos\tfrac{\theta}{2}\;\Longrightarrow\;\theta=\tfrac{\pi}{2}', f=False, st='', fs=42),
      step(2, r'Match the phases. $H_{00}$ is already real and positive, so $H$ is exactly $U(\theta,\phi,\lambda)$. The bottom-left entry gives $e^{i\phi}$; the top-right entry, minus sign included, gives $e^{i\lambda}$',
           r'\begin{aligned}e^{i\phi}\sin\tfrac{\pi}{4}=\tfrac{1}{\sqrt2}&\;\Longrightarrow\;\phi=0\\-e^{i\lambda}\sin\tfrac{\pi}{4}=\tfrac{1}{\sqrt2}&\;\Longrightarrow\;\lambda=\pi\end{aligned}', fs=40, st='margin-top:28px')), gap=50, al='center'),
 'Notes p. 100, Example 4.7 (given, find, steps 1 and 2). The same numbers as site scene m4-euler. [inv 4.41]', 98),

slide(S44, 'Example 4.7: the Euler form of the Hadamard (2/2)',
 step(3, r'The global phase. By Derivation 4.3, $U(\theta,\phi,\lambda)=e^{i(\phi+\lambda)/2}R_{z}(\phi)R_{y}(\theta)R_{z}(\lambda)$, so $\alpha=(0+\pi)/2=\pi/2$',
      r'H=e^{i\pi/2}\,R_{y}(\pi/2)\,R_{z}(\pi)', f=False, st='', fs=46)
 + grid('1fr 1fr',
     chk(r'Check: $R_{z}(\pi)=-iZ$ and $R_{y}(\pi/2)=\tfrac{1}{\sqrt2}\begin{bmatrix}1&-1\\1&1\end{bmatrix}$, so the product is $i(-i)\tfrac{1}{\sqrt2}\begin{bmatrix}1&-1\\1&1\end{bmatrix}Z=H$. $R_{z}(\pi)$ is applied first, because it is written on the right'),
     err(r'Applying $R_{y}(\pi/2)$ first. Then $e^{i\pi/2}R_{z}(\pi)R_{y}(\pi/2)=\tfrac{1}{\sqrt2}\begin{bmatrix}1&-1\\-1&-1\end{bmatrix}$, which is not $H$.'), gap=50, al='center', st='margin-top:40px'),
 'Notes p. 100, Example 4.7 (step 3, check, common error). [inv 4.41]', 98),

slide(S44, 'Example 4.8: the Y gate as a U gate (1/2)',
 grid('560px 1fr',
  given(r'$Y=\begin{bmatrix}0&-i\\i&0\end{bmatrix}$ is to be written as $e^{i\alpha}U(\theta,\phi,\lambda)$.', r'the three parameters and the global phase.'),
  col(step(1, r'The polar parameter. A global phase cannot change a modulus, so the top-left entry fixes $\theta$ alone',
           r'\begin{aligned}&|Y_{00}|=0=\cos\tfrac{\theta}{2}\;\Longrightarrow\;\theta=\pi\\&U(\pi,\phi,\lambda)=\begin{bmatrix}0&-e^{i\lambda}\\e^{i\phi}&0\end{bmatrix}\end{aligned}', f=False, st='', fs=38),
      step(2, r'Match the two phases. The bottom-left entry gives the first equation; the top-right entry, minus sign included, the second. Only $\alpha+\phi$ and $\alpha+\lambda$ are fixed, so pick $\alpha=\pi/2$',
           r'e^{i\alpha}e^{i\phi}=i,\qquad e^{i\alpha}e^{i\lambda}=i\;\Longrightarrow\;\alpha=\tfrac{\pi}{2},\;\phi=\lambda=0', fs=40, st='margin-top:28px')), gap=50, al='center'),
 'Notes p. 100, Example 4.8 (given, find, steps 1 and 2). Same data as site scene m4-ugate-ex. [inv 4.42]', 99),

slide(S44, 'Example 4.8: the Y gate as a U gate (2/2)',
 step(3, r'Check: multiply back. On one qubit the factor $i$ is invisible, so $U(\pi,0,0)$ and $Y$ are the same gate; under a control they are not',
      r'i\,U(\pi,0,0)=i\begin{bmatrix}0&-1\\1&0\end{bmatrix}=\begin{bmatrix}0&-i\\i&0\end{bmatrix}=Y', f=False, st='', fs=46)
 + box('Common error', r'Concluding that $Y$ is not a $U$ gate because $U_{10}=e^{i\phi}$ can never equal $i$ with $\phi=0$. Allow the global phase first: only the gate up to $e^{i\alpha}$ has to match.', kind='red', st='margin-top:44px'),
 'Notes p. 101, Example 4.8 (step 3, common error). [inv 4.42]', 99),

slide(S44, 'The phase is not optional when the gate is controlled',
 li(r'Dropping $e^{i\alpha}$ gives a gate with the same effect on any single qubit.', f=False)
 + li(r'Put it under a control and the dropped phase becomes a <b>relative</b> phase between two branches: the circuit is wrong.')
 + li(r'A controlled version of a decomposed gate has to carry that phase explicitly, usually as an extra phase gate on the control.')
 + box('Three correct answers', r'Three programs can implement the same rotation and print three different matrices, all correct, differing only in $e^{i\alpha}$. That is harmless until one of them is controlled.', kind='red', st='margin-top:30px', fs=34),
 'Notes p. 101, the box “The phase is not optional when the gate is controlled”. [inv 4.43]', 99),

opener('4.4', S45, ['Reversible embeddings', 'A half adder', 'Landauer', 'Ancillas', 'Uncomputing'],
 'How an irreversible function becomes a unitary, and why the scratch qubits must be cleaned.', 99),

slide(S45, 'The reversible embeddings',
 grid('1fr 700px',
  col(li(r'AND takes two bits and returns one: four inputs land on two outputs, so the map is not invertible. A unitary is invertible, so no unitary implements AND as written.', f=False, fs=30),
      li(r'The fix: keep enough of the input alongside the answer. The first map is its own inverse ($a\oplus b\oplus a=b$), so it is a permutation of the four inputs: a unitary on the basis. It is the <b>controlled-NOT</b> (CNOT): $a$ stays, $b$ flips when $a=1$.', fs=30),
      li(r'The second is the general pattern: keep the input, and write the answer into a second register by <b>addition</b> ($\oplus$: addition modulo 2 on each bit), not by overwriting. Chapter 6 calls it an oracle and builds every algorithm on it.', fs=30),
      li(r'AND itself needs a third wire, $(a,b,c)\mapsto(a,b,c\oplus ab)$: the <b>Toffoli</b> gate.', fs=30)),
  col(result(r'\begin{aligned}&(a,\,b)\longmapsto(a,\;a\oplus b)\qquad\text{is exactly CNOT}\\[4pt]&|x\rangle|y\rangle\longmapsto|x\rangle\,|y\oplus f(x)\rangle\qquad\text{for any }f\end{aligned}', fs=30, st='padding:26px 28px'),
      p('the reversible embeddings', fs=28, cls='ann', st='margin-top:12px')), gap=44, al='center'),
 'Notes p. 101, section 4.4 and the formula box “the reversible embeddings”. [inv 4.44, 4.45]', 99),

slide(S45, 'Example 4.9: a reversible half adder (1/2)',
 grid('660px 1fr',
  col(given(r'Sum $s=a\oplus b$, carry $c=ab$. Wires $(a,b,s,c)$ start as $(1,1,0,0)$. CNOTs from $a$ and $b$ write into $s$; a Toffoli on $a,b$ writes into $c$.', r'the outputs $(s,c)$, and a check that the circuit can be undone.'),
      fig('adder', 470, 230, 470, 230, 'The reversible half adder', st='margin-top:8px')),
  col(step(1, r'The two CNOTs write the sum. Each CNOT adds its control into $s$. After both, $s=0\oplus1\oplus1=a\oplus b=0$',
           r'(1,1,0,0)\;\xrightarrow{\;a\to s\;}\;(1,1,1,0)\;\xrightarrow{\;b\to s\;}\;(1,1,0,0)', f=False, st='', fs=38),
      step(2, r'The Toffoli writes the carry. It adds $ab=1$ into $c$. The inputs are still there, so the output names the input. One plus one is $10$ in binary',
           r'(1,1,0,0)\;\xrightarrow{\;ab\to c\;}\;(1,1,0,1)', fs=38, st='margin-top:30px')), gap=44, al='center'),
 'Notes p. 101–102, Example 4.9 (given, find, steps 1 and 2). Same data as site scene m4-rev-ex. [inv 4.46]', 100),

slide(S45, 'Example 4.9: a reversible half adder (2/2)',
 step(3, r'Run it backwards. Each of these gates is its own inverse, so the reverse circuit is the same gates in reverse order. All four wires return to the start',
      r'(1,1,0,1)\;\xrightarrow{\;ab\to c\;}\;(1,1,0,0)\;\xrightarrow{\;b\to s\;}\;(1,1,1,0)\;\xrightarrow{\;a\to s\;}\;(1,1,0,0)', f=False, st='', fs=40)
 + grid('1fr 1fr',
     chk(r'Check: the same three gates give $(a,b,0,0)\mapsto(a,b,a\oplus b,ab)$ for all four inputs. The map is invertible because the inputs were preserved'),
     err(r'Writing the sum onto $b$ itself with a CNOT from $a$. Then $b$ holds $a\oplus b=0$ when the Toffoli reads it, and the carry comes out $1\cdot0=0$ instead of $1$.'), gap=50, al='center', st='margin-top:44px'),
 'Notes p. 102, Example 4.9 (step 3, check, common error). [inv 4.46]', 100),

slide(S45, 'Erasing a bit costs energy',
 li(r'Landauer’s argument ties the erasure of one unknown, equally likely bit to a definite minimum heat released into the environment ($k_{B}$ is Boltzmann’s constant, $T$ the absolute temperature):', f=False)
 + D(r'k_{B}T\ln2\quad\text{per erased bit}', 48, 'margin:26px 0')
 + li(r'Reversible computation is the way around it.')
 + box('Why it matters here', r'Here the point is stricter: a quantum computer cannot erase inside a coherent block <b>at all</b>, because erasure is exactly the operation a unitary is not.', kind='green', st='margin-top:30px', fs=34),
 'Notes p. 102, the box “Erasing a bit costs energy, and that is not a metaphor”. The Landauer bound is stated without proof, as in the notes. [inv 4.47]', 100),

slide(S45, 'Compute, copy out, uncompute',
 grid('1fr 740px',
  col(li(r'Intermediate results need somewhere to go. Those extra qubits are <b>ancillas</b>: they start in a known state.', f=False, fs=30),
      li(r'On an input in superposition, the ancilla can hold a different value $g(x)$ in each branch. The output register is <b>entangled</b> with the workings: the first line.', fs=30),
      li(r'The repair is three steps: compute ($V_{f}$), copy the answer out with a CNOT, then run the computation backwards ($V_{f}^{\dagger}$).', fs=30),
      li(r'The ancilla leaves as it arrived and every branch agrees about it. It is entangled with nothing, and the branches can interfere again. The cost: the work is done twice.', fs=30)),
  col(result(r'\begin{aligned}&\sum_{x}c_{x}\,|x\rangle|0\rangle\;\longmapsto\;\sum_{x}c_{x}\,|x\rangle\,|g(x)\rangle\quad\text{(dirty)}\\[6pt]&V_{f}^{\dagger}\,(\text{copy})\,V_{f}:\;|x\rangle|0\rangle|y\rangle\;\longmapsto\;|x\rangle|0\rangle|y\oplus f(x)\rangle\end{aligned}', fs=28, st='padding:26px 24px'),
      p('compute, copy out, uncompute', fs=28, cls='ann', st='margin-top:12px')), gap=44, al='center'),
 'Notes p. 102, the paragraph on ancillas and the formula box “compute, copy out, uncompute”. [inv 4.48]', 100),

slide(S45, 'Example 4.10: a dirty ancilla (1/3)',
 grid('620px 1fr',
  col(given(r'The register is $|{+}\rangle_{r}$ and the ancilla $|0\rangle_{a}$. A CNOT from $r$ to $a$ writes $g(x)=x$. Then $H$ acts on $r$, and $r$ is read.', r'$p(0)$ for the register, and $p(0)$ when the ancilla is uncomputed before the Hadamard.'),
      fig('dirty', 470, 200, 470, 200, 'The dirty-ancilla circuit', st='margin-top:12px')),
  step(1, r'Compute. The CNOT flips the ancilla only in the branch $x=1$',
       r'\tfrac{1}{\sqrt2}\left(|0\rangle_{r}+|1\rangle_{r}\right)|0\rangle_{a}\;\longmapsto\;\tfrac{1}{\sqrt2}\left(|0\rangle_{r}|0\rangle_{a}+|1\rangle_{r}|1\rangle_{a}\right)', f=False, st='', fs=38), gap=50, al='center'),
 'Notes p. 102, Example 4.10 (given, find, step 1). Same data as site scene m4-toffoli-ex. [inv 4.49]', 100),

slide(S45, 'Example 4.10: a dirty ancilla (2/3)',
 step(2, r'Hadamard with the ancilla dirty. Expand $H|0\rangle$ and $H|1\rangle$ and group by the register. The two $|0\rangle_{r}$ terms sit beside orthogonal ancilla states, so they do not interfere: their probabilities add',
      r'\begin{aligned}&\tfrac12\left[|0\rangle_{r}\left(|0\rangle_{a}+|1\rangle_{a}\right)+|1\rangle_{r}\left(|0\rangle_{a}-|1\rangle_{a}\right)\right]\\&p(0)=\left\|\tfrac12\left(|0\rangle_{a}+|1\rangle_{a}\right)\right\|^{2}=\tfrac14+\tfrac14=\tfrac12\end{aligned}', f=False, st='', fs=42)
 + chk(r'Check: with the ancilla dirty, the register alone is $\rho_{r}=I/2$. Every reading of $I/2$, in any basis, is a fair coin: the $\tfrac12$ above', st='margin-top:36px'),
 'Notes p. 103, Example 4.10 (step 2 and check). [inv 4.49]', 101),

slide(S45, 'Example 4.10: a dirty ancilla (3/3)',
 grid('1fr 600px',
  step(3, r'Restart from Step 1 and uncompute first. Take the state after Step 1, not the one after Step 2. A second CNOT clears the ancilla in both branches; the register is a product with it again, and the interference is back',
       r'\begin{aligned}\tfrac{1}{\sqrt2}\left(|00\rangle+|11\rangle\right)&\;\xrightarrow{\;\text{CNOT}\;}\;|{+}\rangle_{r}|0\rangle_{a}\\&\;\xrightarrow{\;H\;}\;|0\rangle_{r}|0\rangle_{a},\qquad p(0)=1\end{aligned}', f=False, st='', fs=40),
  fig('clean', 580, 230, 580, 230, 'The same circuit with the ancilla uncomputed'), gap=40, al='center')
 + box('Common error', r'Treating the ancilla as scratch that can be ignored. It is entangled with the register, and ignoring it is the same as tracing it out: the register becomes $I/2$.', kind='red', st='margin-top:36px'),
 'Notes p. 102–103, Example 4.10 (step 3, common error). In the pair $|r\\,a\\rangle$ the register is written first, as in the notes. [inv 4.49]', 101),

slide(S45, 'A dirty ancilla destroys an algorithm silently',
 li(r'It raises no error. The state is still normalised, and the circuit still runs.', f=False)
 + li(r'What is lost is the cancellation every algorithm in Chapter 6 depends on. The symptom is a flat output distribution that looks like noise.')
 + li(r'The smallest case: a register left as a Bell pair with its ancilla. The register alone is $I/2$, so a Hadamard and a measurement return a coin where a clean ancilla gives $0$ with certainty.')
 + box('Part of reading a circuit', r'Count the ancillas and check that each returns to $|0\rangle$. This is part of reading a circuit, not an optimisation afterwards.', kind='red', st='margin-top:30px', fs=34),
 'Notes p. 103, the box “A dirty ancilla destroys an algorithm silently”. [inv 4.50]', 101),
]

# ---------------------------------------------------------------- part 4: 4.5, 4.6 and 4.7
P4 = [
opener('4.5', S46, ['Qubit ordering', 'Two CNOTs', 'Phase kickback', 'CZ and SWAP'],
 'Where the ordering convention starts breaking results, and the two-qubit gates the course needs.', 101),

slide(S46, 'A one-qubit gate on a named qubit of a pair',
 grid('1fr 640px',
  col(li(r'A pair is written $|q_{1}q_{0}\rangle$, higher-numbered qubit on the left. Entry $x$ of the column is the amplitude of the bit string $x$, so $x=2q_{1}+q_{0}$.', f=False, fs=30),
      li(r'A gate on one qubit alone has the identity in the other slot, and <b>which</b> slot is the whole content of the statement.', fs=30),
      li(r'Both are valid four-by-four unitaries, and they do different things. The wrong result is still normalised, and describes a different experiment.', fs=30),
      li(r'When a state or gate moves between two programs: prepare $|10\rangle$, apply $X$ to the qubit you mean, print all four amplitudes. Reading the wire order off a picture is not a test: drawing order and index order are separate conventions.', fs=30)),
  col(result(r'\begin{aligned}&\text{on }q_{0}:\;I\otimes A,\qquad\text{on }q_{1}:\;A\otimes I\\[4pt]&\left(I\otimes X\right)|10\rangle=|11\rangle\\&\left(X\otimes I\right)|10\rangle=|00\rangle\end{aligned}', fs=33, st='padding:26px 26px'),
      p('a one-qubit gate on a named qubit of a pair', fs=28, cls='ann', st='margin-top:12px')), gap=44, al='center'),
 'Notes p. 103–104, section 4.5 and the formula box “a one-qubit gate on a named qubit of a pair”. [inv 4.51, 4.52]', 102),

slide(S46, 'The two CNOT matrices',
 grid('620px 1fr',
  col(li(r'The CNOT flips one qubit exactly when the other is one. Which qubit is the control changes the matrix: a CNOT without a named control and target is not yet a gate.', f=False, fs=30),
      li(r'This course draws $q_{0}$ at the top and uses it as the control unless a slide says otherwise. The subscript reads control to target.', fs=30),
      grid('1fr 1fr', col(fig('cnot01', 280, 190, 280, 190, 'CNOT from q0 to q1'), p(r'$\mathrm{CNOT}_{0\to1}$', fs=28, cls='ann', st='text-align:center')),
           col(fig('cnot10', 280, 190, 280, 190, 'CNOT from q1 to q0'), p(r'$\mathrm{CNOT}_{1\to0}$', fs=28, cls='ann', st='text-align:center')), gap=30, st='margin-top:16px')),
  col(result(r'\begin{aligned}&\mathrm{CNOT}:\;|c\rangle|t\rangle\longmapsto|c\rangle|c\oplus t\rangle\\[4pt]&\mathrm{CNOT}_{0\to1}=\begin{bmatrix}1&0&0&0\\0&0&0&1\\0&0&1&0\\0&1&0&0\end{bmatrix},\quad\mathrm{CNOT}_{1\to0}=\begin{bmatrix}1&0&0&0\\0&1&0&0\\0&0&0&1\\0&0&1&0\end{bmatrix}\end{aligned}', fs=27, st='padding:24px 18px'),
      p(r'basis order $|00\rangle,|01\rangle,|10\rangle,|11\rangle$. The first exchanges the second and fourth basis states; the second exchanges the third and fourth. Handed $\tfrac{1}{\sqrt2}(|00\rangle+|10\rangle)$, one does nothing and the other makes a maximally entangled pair.', fs=27, cls='ann', st='margin-top:12px')), gap=44, al='center'),
 'Notes p. 104, the paragraph and the formula box “the two CNOT matrices”. [inv 4.53]', 102),

slide(S46, 'Derivation 4.5: the CNOT in branch form (1/2)',
 step(1, r'One term for each control value. The right factor acts on $q_{0}$, the control. When it is $|0\rangle$ the target gets $I$; when it is $|1\rangle$ the target gets $X$',
      r'\mathrm{CNOT}_{0\to1}=I\otimes|0\rangle\langle0|+X\otimes|1\rangle\langle1|', f=False, st='', fs=46)
 + step(2, r'Rebuild the columns. Write $|q_{1}q_{0}\rangle$. The two strings with $q_{0}=1$ swap: the gate exchanges basis states $1$ and $3$ (counting from $0$)',
      r'|00\rangle\mapsto|00\rangle,\quad|01\rangle\mapsto|11\rangle,\quad|10\rangle\mapsto|10\rangle,\quad|11\rangle\mapsto|01\rangle', fs=42, st='margin-top:40px'),
 'Notes p. 104, Derivation 4.5 “the CNOT in branch form, and phase kickback” (steps 1 and 2). [inv 4.54]', 102),

slide(S46, 'Derivation 4.5: phase kickback (2/2)',
 col(
  step(3, r'Phase kickback. Apply each term of Step 1 to its branch, with the target $q_{1}$ in $|{-}\rangle$. $X|{-}\rangle=-|{-}\rangle$, and the sign moves onto the $|1\rangle$ branch of the control',
       r'\begin{aligned}\mathrm{CNOT}_{0\to1}\,|{-}\rangle\left(\alpha|0\rangle+\beta|1\rangle\right)&=\alpha|{-}\rangle|0\rangle+\beta\left(X|{-}\rangle\right)|1\rangle\\&=|{-}\rangle\left(\alpha|0\rangle-\beta|1\rangle\right)\end{aligned}', f=False, st='', fs=42),
  fig('kick', 900, 250, 900, 250, 'Phase kickback through a CNOT', st='margin:40px auto 0')),
 'Notes p. 104, Derivation 4.5 “the CNOT in branch form, and phase kickback” (step 3). [inv 4.54]', 102),

slide(S46, 'The control is not a spectator',
 li(r'Target in $|{-}\rangle$, control in $\alpha|0\rangle+\beta|1\rangle$. In the $|0\rangle$ branch the gate does nothing; in the $|1\rangle$ branch it applies $X$, and $X|{-}\rangle=-|{-}\rangle$.', f=False)
 + li(r'The target comes out exactly as it went in. The control comes out as $\alpha|0\rangle-\beta|1\rangle$: $Z$ has acted on it.')
 + li(r'This is <b>phase kickback</b>, two chapters before it is needed. It is the whole mechanism of Chapter 6.')
 + box('Consistently', [r'In the $X$ basis the gate runs the other way round:', D(r'\mathrm{CNOT}_{0\to1}=(H\otimes H)\,\mathrm{CNOT}_{1\to0}\,(H\otimes H)', 40)], kind='green', st='margin-top:26px', fs=34),
 'Notes p. 105, the box “The control is not a spectator”. [inv 4.55]', 103),

slide(S46, 'CZ and SWAP, and what each costs',
 grid('1fr 780px',
  col(li(r'<b>CZ</b> multiplies one basis state by $-1$. Being diagonal, it moves no computational-basis probability; being symmetric in its qubits, it has no unique target.', f=False, fs=30),
      li(r'<b>SWAP</b> exchanges the two qubits, sends products to products, and creates no entanglement whatever it is given.', fs=30),
      li(r'A machine with one of CZ and CNOT has both, for two one-qubit gates. Which is native is a hardware question.', fs=30),
      li(r'SWAP is the expensive one: three two-qubit gates to move a state one step. Hardware lets only some pairs interact (the coupling map), so a compiler moves qubits with SWAPs until the pair it needs is adjacent, and on some circuits these routing gates outnumber the gates the programmer wrote.', fs=30)),
  col(result(r'\begin{aligned}&\mathrm{CZ}=\operatorname{diag}(1,1,1,-1)=\left(H\otimes I\right)\,\mathrm{CNOT}_{0\to1}\,\left(H\otimes I\right)\\[4pt]&\mathrm{SWAP}=\mathrm{CNOT}_{0\to1}\;\mathrm{CNOT}_{1\to0}\;\mathrm{CNOT}_{0\to1}\end{aligned}', fs=28, st='padding:26px 20px'),
      p('CZ and SWAP, and what each costs', fs=28, cls='ann', st='margin-top:12px')), gap=44, al='center'),
 'Notes p. 105, the paragraph and the formula box “CZ and SWAP, and what each costs”. [inv 4.56]', 103),

slide(S46, 'Derivation 4.5: CZ from a CNOT',
 grid('1fr 420px',
  col(step(1, r'Conjugate the branch form. The Hadamards act on $q_{1}$, the left factor, and pass through the right factor untouched',
           r'\begin{aligned}&(H\otimes I)\left(I\otimes|0\rangle\langle0|+X\otimes|1\rangle\langle1|\right)(H\otimes I)\\&\quad=H^{2}\otimes|0\rangle\langle0|+HXH\otimes|1\rangle\langle1|\end{aligned}', f=False, st='', fs=36),
      step(2, r'Simplify. $H^{2}=I$ and $HXH=Z$. Only $|11\rangle$ meets a $-1$: $q_{0}=1$ applies $Z$ to $q_{1}=1$',
           r'=I\otimes|0\rangle\langle0|+Z\otimes|1\rangle\langle1|=\operatorname{diag}(1,1,1,-1)', fs=36, st='margin-top:22px'),
      step(3, r'The roles can swap. This form puts the control on $q_{1}$ and gives the same diagonal: the sign appears only when both bits are $1$',
           r'\mathrm{CZ}=|0\rangle\langle0|\otimes I+|1\rangle\langle1|\otimes Z', fs=36, st='margin-top:22px')),
  fig('czh', 400, 190, 400, 190, 'CZ as a CNOT between two Hadamards on q1'), gap=40, al='center'),
 'Notes p. 105–106, Derivation 4.5 “CZ from a CNOT, and why it has no preferred control”. [inv 4.57]', 104),

slide(S46, 'Derivation 4.5: SWAP from three CNOTs',
 grid('1fr 560px',
  col(step(1, r'The first CNOT. Write $|q_{1}q_{0}\rangle=|a\,b\rangle$. The control $q_{0}=b$ is added into $q_{1}$',
           r'|a\,b\rangle\;\xrightarrow{\;0\to1\;}\;|a\oplus b,\;b\rangle', f=False, st='', fs=40),
      step(2, r'The middle CNOT. Now $q_{1}$ is the control. $b\oplus b=0$, so $q_{0}$ is left holding $a$',
           r'|a\oplus b,\;b\rangle\;\xrightarrow{\;1\to0\;}\;|a\oplus b,\;b\oplus a\oplus b\rangle=|a\oplus b,\;a\rangle', fs=40, st='margin-top:24px'),
      step(3, r'The last CNOT. Every basis string is exchanged. The gates are linear, so every superposition of strings is exchanged too',
           r'|a\oplus b,\;a\rangle\;\xrightarrow{\;0\to1\;}\;|a\oplus b\oplus a,\;a\rangle=|b\,a\rangle', fs=40, st='margin-top:24px')),
  fig('swap3', 540, 190, 540, 190, 'SWAP as three CNOTs'), gap=40, al='center'),
 'Notes p. 106, Derivation 4.5 “SWAP from three CNOTs”. [inv 4.58]', 104),

slide(S46, 'A diagonal gate is not a harmless gate',
 li(r'CZ changes no outcome probability of a computational-basis measurement made right after it. That makes it look inert.', f=False)
 + li(r'It is not: handed $|{+}\rangle\otimes|{+}\rangle$, it produces a maximally entangled state.')
 + li(r'The phase it writes is relative between branches, and one later Hadamard turns it into a change in the joint computational-basis probabilities.')
 + box('Relabelling is free; swapping is not', r'A SWAP is needed only when two qubits must physically move relative to a fixed coupling map.', kind='red', st='margin-top:30px', fs=34),
 'Notes p. 106, the box “A diagonal gate is not a harmless gate”. [inv 4.59]', 104),

opener('4.6', S47, ['Local gates', 'One CNOT', 'A tilted control', 'Naming is not measuring'],
 'What one entangling gate makes.', 104),

slide(S47, 'One CNOT, and how much it makes',
 grid('1fr 800px',
  col(li(r'A gate $U_{A}\otimes U_{B}$ acts on each half separately. In the Schmidt form of Chapter 3 it rotates the two bases and leaves the coefficients where they were.', f=False, fs=30),
      li(r'So the entropy is unchanged, and <b>no amount of one-qubit work creates entanglement</b>. A two-qubit gate that entangles some product input is required (SWAP acts on both qubits and entangles nothing): an <b>entangling gate</b>.', fs=30),
      li(r'At $\theta=90^{\circ}$ the output is $|\Phi^{+}\rangle$, maximally entangled. At $\theta=0$ the same gate produced a product state.', fs=30),
      li(r'A gate is entangling if it entangles <b>some</b> product input, not every input.', fs=30)),
  col(result(r'\begin{aligned}&\left(U_{A}\otimes U_{B}\right)\sum_{k}\sqrt{\lambda_{k}}\,|u_{k}\rangle|v_{k}\rangle=\sum_{k}\sqrt{\lambda_{k}}\,\left(U_{A}|u_{k}\rangle\right)\left(U_{B}|v_{k}\rangle\right)\\[6pt]&|00\rangle\xrightarrow{\;I\otimes R_{y}(\theta)\;}\cos\tfrac{\theta}{2}|00\rangle+\sin\tfrac{\theta}{2}|01\rangle\\&\qquad\xrightarrow{\;\mathrm{CNOT}_{0\to1}\;}\cos\tfrac{\theta}{2}|00\rangle+\sin\tfrac{\theta}{2}|11\rangle\end{aligned}', fs=26, st='padding:24px 18px'),
      p('one CNOT, and how much it makes', fs=28, cls='ann', st='margin-top:12px')), gap=40, al='center'),
 'Notes p. 106–107, section 4.6 and the formula box “one CNOT, and how much it makes”. [inv 4.60, 4.61]', 104),

slide(S47, 'How much entanglement one CNOT makes',
 grid('720px 1fr',
  fig('entangling', 700, 440, 700, 440, 'Entanglement entropy after one CNOT against the tilt of the control'),
  col(li(r'The entropy of either qubit after the CNOT, against the tilt $\theta$ the control is handed.', f=False),
      li(r'Zero at both ends: there the input is a computational-basis state, and the gate is a permutation.'),
      li(r'One full bit in the middle, at $\theta=90^{\circ}$. The marked point at $60^{\circ}$ is Example 4.11.')), gap=50, al='center'),
 'Notes p. 107, the figure “How much entanglement one CNOT produces, against the tilt it is handed”. The $60^{\\circ}$ point is the value of Example 4.11. [inv 4.62]', 105),

slide(S47, 'Example 4.11: entanglement from a tilted control (1/2)',
 grid('600px 1fr',
  col(given(r'$|00\rangle$, then $R_{y}(60^{\circ})$ on $q_{0}$, then $\mathrm{CNOT}_{0\to1}$.', r'the entanglement entropy of either qubit.'),
      fig('tilt', 560, 240, 560, 240, 'R_y(60 degrees) on q0, then a CNOT', st='margin-top:16px')),
  col(step(1, r'Tilt, then entangle. $R_{y}(60^{\circ})$ uses half the angle. The CNOT flips $q_{1}$ in the branch where $q_{0}=1$',
           r'|00\rangle\;\to\;\cos30^{\circ}|00\rangle+\sin30^{\circ}|01\rangle\;\to\;\tfrac{\sqrt3}{2}|00\rangle+\tfrac12|11\rangle', f=False, st='', fs=34),
      step(2, r'The reduced state. The state is already in Schmidt form, so tracing out one qubit leaves the squared coefficients on the diagonal',
           r'\rho=\operatorname{diag}\left(\tfrac34,\;\tfrac14\right)', fs=42, st='margin-top:30px')), gap=46, al='center'),
 'Notes p. 107, Example 4.11 (given, find, steps 1 and 2). Same data as site scene m4-entangle-ex. [inv 4.63]', 105),

slide(S47, 'Example 4.11: entanglement from a tilted control (2/2)',
 step(3, r'The entropy. $-\tfrac14\log_{2}\tfrac14=\tfrac12$ exactly, and $-\tfrac34\log_{2}\tfrac34\approx0.311$',
      r'S=-\tfrac34\log_{2}\tfrac34-\tfrac14\log_{2}\tfrac14\approx0.311+0.5=0.811\text{ bits}', f=False, st='', fs=46)
 + grid('1fr 1fr',
     chk(r'Check: between $0$ and $1$ bit, so the pair is entangled but not maximally. A Hadamard on each qubit afterwards is a local gate: it leaves the Schmidt coefficients, and the $0.811$ bits, unchanged'),
     err(r'Putting the amplitudes $0.866$ and $0.5$ into the entropy formula. The entropy takes the eigenvalues of $\rho$, which are their squares.'), gap=50, al='center', st='margin-top:44px'),
 'Notes p. 108, Example 4.11 (step 3, check, common error). [inv 4.63]', 106),

slide(S47, 'A circuit diagram is not a proof of entanglement',
 li(r'The output of a Bell circuit on real hardware is entangled only if the gates were good enough.', f=False)
 + li(r'Establishing it needs measurements in more than one basis, or a witness (a measured quantity whose value can certify entanglement), with the uncertainty reported.')
 + li(r'A noisy Bell circuit produces a separable mixture long before it stops producing something.')
 + box('Naming is not measuring', r'Naming the circuit is not measuring the state.', kind='red', st='margin-top:34px', fs=36),
 'Notes p. 108, the box “A circuit diagram is not a proof of entanglement”. [inv 4.64]', 106),

opener('4.7', S4U, ['Universal sets', 'Clifford and T', 'Direction matters'],
 'Which gate sets reach every unitary.', 106),

slide(S4U, 'Two universal sets',
 grid('1fr 680px',
  col(li(r'The two statements promise different things. Both need one entangling gate; no set of one-qubit gates alone is universal.', f=False, fs=30),
      li(r'The exact one needs a continuum of one-qubit gates. The approximate one shown here uses four fixed gates and a budget: an allowed error $\varepsilon$.', fs=30),
      li(r'Only approximation is possible with a finite set: it generates a countable set of circuits, and the unitaries are not countable.', fs=30),
      li(r'The price of $\varepsilon$ is length. The Solovay–Kitaev result: a one-qubit gate takes a number of gates growing like a power of $\log(1/\varepsilon)$. For a length growing like $\log^{2}(1/\varepsilon)$, $\varepsilon$ from $10^{-2}$ to $10^{-4}$ multiplies the length by four.', fs=30)),
  col(result(r'\begin{aligned}&\left\{\text{every one-qubit gate}\right\}\cup\left\{\mathrm{CNOT}\right\}\\&\qquad\Longrightarrow\;\text{every unitary, exactly}\\[8pt]&\left\{H,\;S,\;T,\;\mathrm{CNOT}\right\}\\&\qquad\Longrightarrow\;\text{every unitary, to any }\varepsilon>0\\&\qquad\text{(up to a global phase)}\end{aligned}', fs=32, st='padding:26px 20px'),
      p('two universal sets', fs=28, cls='ann', st='margin-top:12px')), gap=44, al='center'),
 'Notes p. 108, the paragraph and the formula box “two universal sets”. The Solovay–Kitaev length bound is stated without proof. [inv 4.65]', 106),

slide(S4U, 'Why T is singled out',
 grid('1fr 1fr',
  card('The Clifford group', [r'$H$, $S$ and CNOT generate it. It maps Pauli operators to Pauli operators.', r'That structure makes Clifford circuits classically simulable in polynomial time: a Clifford-only machine offers no advantage.']),
  card('The T gate', [r'$T$ is the gate of the set $\{H,S,T,\mathrm{CNOT}\}$ that leaves the group.', r'Counting $T$ gates is how the cost of a fault-tolerant circuit is usually reported.']), gap=40, al='stretch')
 + box('What “universal” does not promise', r'Universality is a reachability claim, not a performance claim. There are far more $n$-qubit unitaries than short circuits, so a generic one needs a circuit exponential in $n$. It makes a machine programmable; it never shows that a task is fast.', kind='red', st='margin-top:30px', fs=32),
 'Notes p. 108, the box “Why $T$ is singled out, and what ‘universal’ does not promise”. [inv 4.66]', 106),

slide(S4U, 'Derivation 4.7: S keeps X a Pauli and T does not (1/2)',
 step(1, r'Conjugate $X$ by a phase gate. The left factor multiplies the second row by $e^{i\varphi}$; the right factor multiplies the second column by $e^{-i\varphi}$',
      r'P(\varphi)\,X\,P(\varphi)^{\dagger}=\begin{bmatrix}1&0\\0&e^{i\varphi}\end{bmatrix}\begin{bmatrix}0&1\\1&0\end{bmatrix}\begin{bmatrix}1&0\\0&e^{-i\varphi}\end{bmatrix}=\begin{bmatrix}0&e^{-i\varphi}\\e^{i\varphi}&0\end{bmatrix}', f=False, st='', fs=40)
 + step(2, r'Write it in Paulis. $\cos\varphi\,X+\sin\varphi\,Y$ has off-diagonal entries $\cos\varphi\mp i\sin\varphi$. The axis of $X$ has turned by $\varphi$ about $z$',
      r'\begin{bmatrix}0&e^{-i\varphi}\\e^{i\varphi}&0\end{bmatrix}=\cos\varphi\,X+\sin\varphi\,Y', fs=44, st='margin-top:36px'),
 'Notes p. 109, Derivation 4.7 “S keeps X a Pauli and T does not” (steps 1 and 2). [inv 4.67]', 107),

slide(S4U, 'Derivation 4.7: S keeps X a Pauli and T does not (2/2)',
 step(3, r'$S$ and $T$. $\varphi=\pi/2$ lands on a Pauli. $\varphi=\pi/4$ lands between two, so $T$ is not a Clifford gate',
      r'S\,X\,S^{\dagger}=Y,\qquad T\,X\,T^{\dagger}=\tfrac{1}{\sqrt2}\left(X+Y\right)', f=False, st='', fs=48)
 + grid('1fr 1fr',
     card(r'$S$: a quarter turn', [r'$X\to Y$: a Pauli goes to a Pauli.', r'$S$ is in the Clifford group.']),
     card(r'$T$: an eighth of a turn', [r'$X\to(X+Y)/\sqrt2$: between two Paulis.', r'$T$ leaves the Clifford group.']), gap=40, al='stretch', st='margin-top:44px'),
 'Notes p. 109, Derivation 4.7 “S keeps X a Pauli and T does not” (step 3). [inv 4.67]', 107),

slide(S4U, 'Example 4.12: one gate, two directions',
 grid('560px 1fr',
  given(r'$\tfrac{1}{\sqrt2}(|00\rangle+|10\rangle)$, that is $q_{1}$ in $|{+}\rangle$ and $q_{0}$ in $|0\rangle$, and a CNOT whose direction has not been named.', r'the output for each direction, and its entanglement.'),
  col(step(1, r'$q_{0}$ as control. The control is $0$ in both terms, so nothing happens. The state stays a product',
           r'\begin{aligned}&\mathrm{CNOT}_{0\to1}:\;\tfrac{1}{\sqrt2}\left(|00\rangle+|10\rangle\right)\;\longmapsto\;\tfrac{1}{\sqrt2}\left(|00\rangle+|10\rangle\right)\\&S=0\end{aligned}', f=False, st='', fs=34),
      step(2, r'$q_{1}$ as control. $|10\rangle\to|11\rangle$: the Bell state, with Schmidt weights $\tfrac12,\tfrac12$',
           r'\begin{aligned}&\mathrm{CNOT}_{1\to0}:\;\tfrac{1}{\sqrt2}\left(|00\rangle+|10\rangle\right)\;\longmapsto\;\tfrac{1}{\sqrt2}\left(|00\rangle+|11\rangle\right)=|\Phi^{+}\rangle\\&S=1\text{ bit}\end{aligned}', fs=34, st='margin-top:24px'),
      chk(r'Check: after the first, each qubit is pure, with purity one; after the second, both are $I/2$, with purity one half. “Apply a CNOT” was never an instruction', st='margin-top:24px')), gap=44, al='center'),
 'Notes p. 109, Example 4.12 (given, find, solution, check). [inv 4.68]', 107),
]

# ---------------------------------------------------------------- part 5: summary and credit
P5 = [
summary(S48, 'Summary (1/2)', 'The sphere, the two phases, rotations',
 li(r'A pure qubit state is $\cos\frac{\theta}{2}|0\rangle+e^{i\varphi}\sin\frac{\theta}{2}|1\rangle$ at $\mathbf{r}=(\sin\theta\cos\varphi,\sin\theta\sin\varphi,\cos\theta)$. Opposite points are orthogonal states, and $|\langle\chi|\psi\rangle|^{2}=\cos^{2}(\Theta/2)$.', f=False, fs=32)
 + li(r'A global phase moves nothing; a relative phase $\chi$ adds $\chi$ to the azimuth. A $2\pi$ rotation is $-I$: invisible on one qubit, observable under a control.', fs=32)
 + li(r'$R_{\mathbf{n}}(\alpha)=\cos\frac{\alpha}{2}I-i\sin\frac{\alpha}{2}\,\mathbf{n}\cdot\boldsymbol\sigma$ turns the Bloch vector about $\mathbf{n}$ by $\alpha$; every one-qubit gate is one of these up to a phase. Each Pauli is a half turn, $H$ a half turn about $(\hat{x}+\hat{z})/\sqrt2$, and $P(\varphi)$ a turn about $z$.', fs=32)
 + li(r'A circuit reads left to right; its matrices multiply right to left. Three turns and a phase reach every one-qubit gate, and $U(\theta,\phi,\lambda)$ says the same as one matrix.', fs=32),
 'Notes p. 109–110, section 4.8, summary points 1–4. [inv 4.69]', 107),

summary(S48, 'Summary (2/2)', 'Embeddings, two-qubit gates, universality',
 li(r'An irreversible function is embedded as $|x\rangle|y\rangle\mapsto|x\rangle|y\oplus f(x)\rangle$. The ancillas it needs must be uncomputed, or the interference is lost.', f=False, fs=34)
 + li(r'Two qubits are $|q_{1}q_{0}\rangle$ with $x=2q_{1}+q_{0}$; a gate on one is $A\otimes I$ or $I\otimes A$; a CNOT is not a gate until its control is named. CZ writes a phase and is symmetric; SWAP costs three CNOTs.', fs=34)
 + li(r'No local gate changes the Schmidt coefficients: one kind of entangling gate is needed, and one kind is enough. Every one-qubit gate plus CNOT is exactly universal; $H,S,T$ and CNOT reach any accuracy, paid for in depth.', fs=34),
 'Notes p. 109, section 4.8, summary points 5–7. [inv 4.69]', 108),

summary(S48, 'Four errors, and what comes next', 'What costs a whole question, and where Chapter 5 goes',
 box('Four errors that cost a whole question', [r'Reading the angle inside a rotation as the angle on the sphere: always wrong by a factor of two.', r'Multiplying a circuit left to right.', r'Dropping a global phase from a gate that is about to be controlled.', r'Applying a one-qubit gate to the other qubit of a pair, which no later check will catch on its own.'], kind='red', f=False, fs=31)
 + box('What comes next', r'Chapter 5 runs these gates: how a circuit is executed, what repeated runs (shots) give against an exact statevector, and what a compiler does to a circuit before the machine sees it. Then two protocols are worked end to end, teleportation and Grover, with nothing beyond the gates written down here.', kind='green', st='margin-top:26px', fs=30),
 'Notes p. 110, the boxes “Four errors that cost a whole question” and “What comes next”. [inv 4.70, 4.71]', 108),

f'''<section class="slide" data-p="">
 <div class="hd"><div class="crumb"><p>{CRUMB}</p><p class="eb">Credit</p></div><h2>About this course</h2>{RULE}</div>
 <div class="stage">
  <p class="lead" style="font-size:36px">This course is an adaptation. Its syllabus and the sequence of topics it teaches derive from <b>Quantum Computing Lectures</b> by Aleksandr Krasnok, <a href="https://github.com/AlexKrasnok/quantum-computing-lectures" class="url">github.com/AlexKrasnok/quantum-computing-lectures</a>, used under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Every scene, figure, laboratory and question here is written for this artifact.</p>
  <p class="lead" style="font-size:30px;margin-top:40px;color:#4E5370">Textbook anchors for this chapter: <b>NC 1.2</b>, <b>NC 1.3.1</b>, <b>NC 1.3.2</b>, <b>NC 1.3.4</b>, <b>NC 1.3.6</b>, <b>NC 2.2.7</b>, <b>NC 2.2.8</b>, <b>NC 3.2.5</b>, <b>NC 4.2</b>, <b>NC 4.3</b> and <b>NC 4.5</b> in Nielsen and Chuang, <i>Quantum Computation and Quantum Information</i>, tenth anniversary edition.</p>
 </div>
 <aside>The credit line the licence requires, unchanged, and the NC anchors of Chapter 4.</aside>
</section>
''',
]

PARTS = [P1, P2, P3, P4, P5]
