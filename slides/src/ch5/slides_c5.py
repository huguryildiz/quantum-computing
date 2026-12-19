"""The slides of the Ch. 5 deck, one list per part. Source: lecture notes, Chapter 5 (pp. 109-134),
notes/src/c5.js. gen.py turns PARTS into part*.body.html."""
from gen import *

S50 = 'Circuits and Protocols'
S51 = 'The Circuit Model'
S52 = 'Running a Circuit'
S53 = 'Compiling for a Machine'
S54 = 'Interference in a Circuit'
S55 = 'Teleportation'
S56 = 'Grover Search'
S58 = 'Summary'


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
   <p class="cv-ch">CHAPTER 5</p>
   <p class="cv-t" style="margin-top:18px">Circuits<br>and Protocols</p>
  </div>
  <p class="bignum">5</p>
 </div>
 <div class="cv-band"><p><b>Dr. Huseyin Ugur Yildiz</b> &nbsp;·&nbsp; Lecture notes, Chapter 5 &nbsp;·&nbsp; Module 5 of the course site</p></div>
 <aside>Cover of the Chapter 5 deck.</aside>
</section>
'''

CONTENTS = f'''<section class="slide" data-p="">
 <div class="hd"><div class="crumb"><p>{CRUMB}</p><p class="eb">Contents</p></div><h2>What this chapter covers</h2>{RULE}</div>
 <div class="stage">
  <div class="toc" style="display:grid;grid-template-columns:1fr 1fr;gap:0 70px">
   <div><p><b>5.1</b>The circuit model</p><p><b>5.2</b>Running a circuit</p><p><b>5.3</b>Compiling for a machine</p><p><b>5.4</b>Interference in a circuit</p></div>
   <div><p><b>5.5</b>Teleportation</p><p><b>5.6</b>Grover search</p><p><b>5.7</b>Summary</p></div>
  </div>
 </div>
 <aside>The seven sections of Chapter 5, in the order of the notes.</aside>
</section>
'''

# ---------------------------------------------------------------- part 1: opening, 5.1 and 5.2
P1 = [COVER, CONTENTS,

slide(S50, 'From gates to running them',
 li(r'Chapter 4 finished the gates. No new quantum mechanics is needed after it.', f=False)
 + li(r'What is still missing is everything about <b>running</b> the gates: what a circuit is, what a machine gives back, what a compiler does first, and how to say honestly what it cost.')
 + grid('1fr 1fr 1fr',
     card('A circuit', [r'A <b>program</b>: wires, gates, and the order they run in.']),
     card('A run', [r'A <b>physical experiment</b>, repeated.']),
     card('The result', [r'A <b>table of bit strings</b> and how often each came up.']), gap=36, al='stretch', st='margin:26px 0')
 + li(r'The state in the middle is never handed to anyone. A simulator can print it; a machine cannot. Every claim in this chapter must hold with that limit.'),
 r'Notes p. 109, the chapter opening (two paragraphs). [inv 5.1]', 109),

slide(S50, 'The two halves of the chapter',
 grid('1fr 1fr',
  card('First half: the machine', [r'Circuits and shots.', r'Measurement inside a circuit.', r'What a compiler does.']),
  card('Second half: two complete protocols', [r'<b>Teleportation</b> is not complete until a classical channel has delivered two bits.', r'<b>Grover</b> is where a resource claim finally has to be written out in full.']), gap=40, al='stretch')
 + box('The two halves', r'The machine first; then two protocols run on it, with nothing beyond the gates of Chapter 4.', kind='green', st='margin-top:34px', fs=34),
 r'Notes p. 109, the box “The two halves”. [inv 5.2]', 109),

opener('5.1', S51, ['A circuit is a program', 'The circuit model', 'Wire order and digit order', 'Gate count and depth'],
 'What a circuit diagram says, and the two numbers that describe its size.', 109),

slide(S51, 'How to read a circuit diagram',
 grid('1fr 820px',
  col(li(r'One horizontal line for each qubit. Time runs <b>left to right</b> along the lines.', f=False, fs=31),
      li(r'A box on a line is a gate on that qubit. A dot on one line joined to a symbol on another is a gate on both.', fs=31),
      li(r'What it describes is a <b>program</b>: a list of instructions and their order. It is not a stored state, and not a drawing of a chip.', fs=31),
      li(r'The dashed rules are the <b>layer</b> boundaries. Here each gate waits for the one before it, so the depth equals the gate count. That is not the usual case.', fs=31)),
  fig('circuit', 800, 380, 800, 380, 'Three qubits and four gates, one gate a layer'), gap=44, al='center'),
 r'Notes p. 109, section 5.1 (first paragraph) and the figure “Three qubits and four gates”. The last gate sits on $q_{2}$, so the depth really is four. [inv 5.3, 5.4]', 109),

slide(S51, 'The circuit model, in one line',
 result(r'|0\rangle^{\otimes n}\;\xrightarrow{\;U_{d}\cdots U_{2}U_{1}\;}\;|\psi\rangle\;\xrightarrow{\;\text{measure}\;}\;x\in\{0,1\}^{n}', fs=50, f=False)
 + grid('1fr 1fr 1fr',
     card('Fixed input', [r'Every qubit starts in $|0\rangle$.', r'So the preparation cannot carry a hidden answer into the algorithm.']),
     card('Fixed gate set', [r'Every gate comes from one fixed finite set.', r'So the cost of a circuit is the number of its gates.']),
     card('Fixed measurement', [r'The reading is in the computational basis.', r'So a change of basis is a gate, and is paid for.']), gap=34, al='stretch', st='margin-top:34px')
 + p(r'$U_{1},\ldots,U_{d}$ are the $d$ layers of gates, in the order they run. The whole thing is <b>repeated</b>, because one run gives one string. The narrow model is what makes a cost statement possible.', fs=32, st='margin-top:28px'),
 r'Notes p. 110, the formula box “the circuit model, in one line” and the text after it. [inv 5.5]', 110),

slide(S51, 'Wire order and digit order run opposite ways',
 grid('1fr 700px',
  col(li(r'Qubit $q_{0}$ is drawn on the <b>top</b> wire.', f=False),
      li(r'$q_{0}$ is also the <b>last</b> digit of the ket and the <b>least significant</b> bit of the index.'),
      li(r'So the order down the page and the order across the ket are reverses. The printed string follows the ket: the top wire is its <b>rightmost</b> character.'),
      li(r'A run that prints $101$ on three qubits read $q_{2}=1$, $q_{1}=0$, $q_{0}=1$: the ket $|101\rangle$, entry $5$ of the state vector.')),
  col(result(r'|q_{n-1}\,\ldots\,q_{1}q_{0}\rangle,\qquad x=\sum_{k}2^{k}q_{k}', fs=42, st='padding:28px 30px'),
      p('one state, named four ways: wires, ket, index, printed string', fs=28, cls='ann', st='margin-top:12px'),
      err([r'Reading the string onto the wires from the top. For $101$ that names $|101\rangle$ again: a palindrome cannot expose the error.', r'For a printed $100$ it names $|001\rangle$ instead of $|100\rangle$. Both are legal normalised states, so no later check reports the error.'], tab='The error that hides')), gap=50, al='center'),
 r'Notes p. 110, the paragraph on the ordering convention and the formula box “one state, named four ways”. [inv 5.6]', 110),

slide(S51, 'Example 5.1: following a circuit gate by gate (1/2)',
 grid('600px 1fr',
  given(r'$|000\rangle$, then $H$ on $q_{0}$, $\mathrm{CNOT}_{0\to1}$, $\mathrm{CNOT}_{1\to2}$ and $T$ on $q_{2}$: the four gates of the figure, one layer each.', r'the state after every gate, and the probability of reading $111$.'),
  col(step(1, r'Apply the Hadamard. $q_{0}$ is the last digit of the ket, so only that digit splits',
           r'|000\rangle\;\xrightarrow{\;H\text{ on }q_{0}\;}\;\tfrac{1}{\sqrt2}\left(|000\rangle+|001\rangle\right)', f=False, st='', fs=40),
      step(2, r'Apply the two CNOTs. Each flips its target only in the term where its control is $1$. The $|000\rangle$ term is never touched',
           r'\begin{aligned}&\xrightarrow{\;\mathrm{CNOT}_{0\to1}\;}\;\tfrac{1}{\sqrt2}\left(|000\rangle+|011\rangle\right)\\&\xrightarrow{\;\mathrm{CNOT}_{1\to2}\;}\;\tfrac{1}{\sqrt2}\left(|000\rangle+|111\rangle\right)\end{aligned}', fs=40, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 110, Example 5.1 (given, find, steps 1 and 2). Same data as the worked example in site scene m5-circuit-ex. [inv 5.7]', 110),

slide(S51, 'Example 5.1: following a circuit gate by gate (2/2)',
 grid('1fr 640px', step(3, r'Apply the phase and read the probabilities. $T$ multiplies the terms with $q_{2}=1$ by $e^{i\pi/4}$. The other six strings never appear',
      r'\begin{aligned}&\xrightarrow{\;T\text{ on }q_{2}\;}\;\tfrac{1}{\sqrt2}\left(|000\rangle+e^{i\pi/4}|111\rangle\right)\\&P(000)=P(111)=\tfrac12\end{aligned}', f=False, st='', fs=44),
   fig('circuit', 640, 304, 800, 380, 'The circuit of Example 5.1'), gap=40, al='center')
 + grid('1fr 1fr',
     chk(r'Check: the two probabilities add to one, and $|e^{i\pi/4}/\sqrt2|^{2}=\tfrac12$'),
     err(r'Expecting the $T$ gate to change the counts. It multiplies one amplitude by a phase of modulus one, so the probability is $\tfrac12$ as before. Only a later gate that mixes terms could turn it into a probability.'), gap=50, al='center', st='margin-top:44px'),
 r'Notes p. 110–111, Example 5.1 (step 3, check, common error). [inv 5.7]', 111),

slide(S51, 'Gate count and depth',
 li(r'Two numbers describe how big a circuit is. The figure makes the four-qubit GHZ state $\tfrac{1}{\sqrt2}(|0000\rangle+|1111\rangle)$ in two ways.', f=False, fs=30)
 + li(r'The <b>gate count</b> is how much work there is. The <b>depth</b> is how many layers must run one after another: how long the circuit takes.', fs=30)
 + fig('depth', 1000, 320, 1000, 320, 'The same four-qubit GHZ state as a chain and as a tree', st='margin:0 auto')
 + p(r'The depth is the number that limits a circuit. A qubit keeps its phase for a time $T_{2}$ (Chapter 3). A circuit of depth $d$, with gates of duration $\tau$, takes about $d\tau$: it is useful only while $d\tau\ll T_{2}$.', fs=30, st='margin-top:14px'),
 r'Notes p. 111, the paragraph on gate count and depth, and the figure “The same four-qubit GHZ state, two ways”. The tree runs its last two CNOTs in one layer. [inv 5.8]', 111),

slide(S51, 'Derivation 5.1: gate count and depth of a GHZ circuit (1/2)',
 step(1, r'Count the gates. Every qubit except the first has to join the entangled set once, and one CNOT joins one qubit. The count is the same for both shapes',
      r'1\;H+(n-1)\;\mathrm{CNOT}=n\text{ gates}', f=False, st='', fs=48)
 + step(2, r'Count the layers of the chain. Each CNOT uses the qubit that the CNOT before it has just reached. So no two CNOTs can share a layer',
      r'\text{depth}_{\text{chain}}=1+(n-1)=n', fs=48, st='margin-top:40px'),
 r'Notes p. 111, Derivation 5.1 “the gate count and the depth of a GHZ circuit” (steps 1 and 2). [inv 5.9]', 111),

slide(S51, 'Derivation 5.1: gate count and depth of a GHZ circuit (2/2)',
 step(3, r'Count the layers of the tree. Every qubit already in the set can be a control in the next layer, so the set can at most double each layer. After $k$ CNOT layers it holds at most $2^{k}$ qubits, and it must hold all $n$',
      r'\begin{aligned}2^{k}&\ge n\\\text{depth}_{\text{tree}}&=1+\lceil\log_{2}n\rceil\end{aligned}', f=False, st='', fs=48)
 + chk(r'Check: for $n=16$ the chain has depth $16$ and the tree has depth $1+4=5$. The tree count assumes that the needed qubits are connected, and that gates on different qubits can run at the same time', st='margin-top:44px'),
 r'Notes p. 111–112, Derivation 5.1 (step 3 and check). [inv 5.9]', 112),

slide(S51, 'Example 5.2: the same work, a third of the time (1/2)',
 grid('560px 1fr',
  given(r'GHZ on $n=16$ qubits, gates of $200\,\text{ns}$, $T_{2}=80\,\mu\text{s}$.', r'the gate count, the depth and the duration of each construction.'),
  col(step(1, r'Count the gates. Derivation 5.1 gives $n$ gates for both shapes',
           r'1+15=16\text{ gates}', f=False, st='', fs=44),
      step(2, r'Count the layers. The chain has one layer for each gate. The tree doubles the entangled set in each CNOT layer',
           r'\text{depth}_{\text{chain}}=16,\qquad\text{depth}_{\text{tree}}=1+\log_{2}16=5', fs=38, st='margin-top:30px'),
      step(3, r'Multiply the depth by the gate time. The duration is the number of layers times the time of one layer',
           r'16\times200\,\text{ns}=3.2\,\mu\text{s},\qquad5\times200\,\text{ns}=1.0\,\mu\text{s}', fs=38, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 112, Example 5.2 (given, find, steps 1–3). [inv 5.10]', 112),

slide(S51, 'Example 5.2: the same work, a third of the time (2/2)',
 grid('1fr 1fr',
  chk(r'Check: put $n=1000$ in. The chain needs $1000\times200\,\text{ns}=200\,\mu\text{s}$, against a $T_{2}$ of $80\,\mu\text{s}$: impossible. The tree needs $(1+10)\times200\,\text{ns}=2.2\,\mu\text{s}$: possible. Both circuits have the same gate count'),
  err(r'Multiplying the gate count by the gate time. That gives $16\times200\,\text{ns}=3.2\,\mu\text{s}$ for both circuits. The duration follows the depth, because gates in one layer run at the same time.'), gap=50, al='center'),
 r'Notes p. 112, Example 5.2 (check, common error). For $n=1000$ the tree has $1+\lceil\log_{2}1000\rceil=11$ layers. [inv 5.10]', 112),

slide(S51, '“Fewer gates” is not “faster” and not “more accurate”',
 grid('1fr 1fr',
  card('Slower with fewer gates', [r'A rewrite that removes gates but makes parallel gates run one after another makes the circuit <b>slower</b>.']),
  card('Less accurate with fewer gates', [r'A rewrite that removes one-qubit gates and adds one two-qubit gate is usually <b>less accurate</b>.', r'A two-qubit gate is the expensive one, by an order of magnitude.']), gap=40, al='stretch')
 + box('Say which number', r'Compare the two-qubit count, the depth and the duration, and say which of the three the claim is about.', kind='red', st='margin-top:34px', fs=36),
 r'Notes p. 112, the box ““Fewer gates” is not “faster” and not “more accurate””. [inv 5.11]', 112),

opener('5.2', S52, ['Exact simulation', 'Shots and error bars', 'Bias', 'Deferred measurement', 'Dynamic circuits'],
 'What a simulator gives, what a machine gives, and when a measurement may move.', 112),

slide(S52, 'What an exact simulation costs',
 grid('1fr 1fr',
  col(li(r'A classical computer can hold the state vector of a small circuit and apply the gates exactly. No shots, no noise; the amplitudes are exact up to rounding.', f=False, fs=31),
      li(r'That is what makes it useful: it answers whether the circuit is the circuit that was meant.', fs=31),
      li(r'Memory sets its limit: the vector has $2^{n}$ complex entries at sixteen bytes each.', fs=31),
      li(r'The unitary matrix is worse, at $16\cdot4^{n}$: a fifteen-qubit gate matrix already needs $17\,\text{GB}$. So a circuit is checked by acting on states, not by forming its matrix.', fs=31)),
  col(result(r'\begin{aligned}&\text{bytes}=16\cdot2^{n}\\&n=30\;\Rightarrow\;17\,\text{GB}\\&n=50\;\Rightarrow\;18\,\text{PB}\end{aligned}', fs=46, st='padding:28px 30px'),
      p('what an exact simulation costs', fs=28, cls='ann', st='margin-top:12px')), gap=56, al='center'),
 r'Notes p. 112–113, section 5.2 (first paragraph) and the formula box “what an exact simulation costs”. [inv 5.12, 5.13]', 113),

slide(S52, 'The cost is an upper bound on the difficulty',
 grid('780px 1fr',
  fig('statecost', 760, 470, 760, 470, 'Bytes of one state vector against the number of qubits'),
  col(li(r'The vertical axis is logarithmic, so the exponential is a <b>straight line</b>. No amount of extra hardware bends it.', f=False),
      li(r'At $n=30$ the vector already needs more than $16$ GB; at $n=50$, $18$ petabytes.'),
      box('What this does not establish', [r'“A classical computer cannot store this state” is a statement about <b>one method</b>.', r'Many circuits far too large for a state vector are easy to simulate another way. The size of the vector is an <b>upper</b> bound on the difficulty, never a lower one.'], kind='red', st='margin-top:26px', fs=30)), gap=50, al='center'),
 r'Notes p. 113, the text after the formula box and the figure “What one state vector costs”. [inv 5.13, 5.14]', 113),

slide(S52, 'Example 5.3: the memory of a simulation (1/2)',
 grid('560px 1fr',
  given(r'A simulator stores each amplitude as two $8$-byte numbers.', r'the memory of a $30$-qubit state vector, and the largest unitary matrix that fits in the same memory.'),
  col(step(1, r'Count the amplitudes. There is one amplitude for each bit string of length $30$',
           r'2^{30}=\left(2^{10}\right)^{3}=1024^{3}=1{,}073{,}741{,}824', f=False, st='', fs=42),
      step(2, r'Multiply by the bytes. A gigabyte here is $10^{9}$ bytes. One more qubit doubles the memory',
           r'16\cdot2^{30}=17{,}179{,}869{,}184\text{ bytes}\approx17.2\,\text{GB}', fs=42, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 113, Example 5.3 (given, find, steps 1 and 2). Same data as site scene m5-state-ex. [inv 5.15]', 113),

slide(S52, 'Example 5.3: the memory of a simulation (2/2)',
 step(3, r'Do the same for the unitary. A $2^{n}\times2^{n}$ matrix has $4^{n}$ entries',
      r'\begin{aligned}16\cdot4^{n}&=16\cdot2^{2n}\\n=15:\quad16\cdot2^{30}&\approx17.2\,\text{GB}\end{aligned}', f=False, st='', fs=48)
 + grid('1fr 1fr',
     chk(r'Check: the memory that holds a $30$-qubit state holds the unitary of only $15$ qubits'),
     err(r'Counting one byte for each amplitude. A complex number in double precision takes $16$ bytes, $8$ for each part, so the answer is $16$ times larger.'), gap=50, al='center', st='margin-top:44px'),
 r'Notes p. 113–114, Example 5.3 (step 3, check, common error). [inv 5.15]', 114),

slide(S52, 'A machine gives back strings, not amplitudes',
 grid('1fr 1fr',
  col(li(r'Count how often an outcome came up ($K$ times) and divide by the number of shots $N$. That is an <b>estimate</b> $\hat{p}=K/N$ of its probability, and an estimate is not the probability.', f=False, fs=31),
      li(r'The square root sets the cost of a quantum computer: ten times the accuracy costs a <b>hundred</b> times the shots. Every shot is a full circuit run on the machine.', fs=31),
      li(r'An estimate near one half to within $\pm0.005$ (one standard error) needs ten thousand shots: $\sqrt{0.25/10^{4}}=0.005$.', fs=31),
      li(r'Choose the shot count from a target accuracy, not from habit: it is the difference between a five-minute job and a five-hour one.', fs=31)),
  col(result(r'\begin{aligned}&K\sim\text{Binomial}(N,p)\\&\mathrm{SE}(\hat{p})=\sqrt{\frac{p(1-p)}{N}}\end{aligned}', fs=48, st='padding:28px 30px'),
      p('the error bar on a probability read from a finite run', fs=28, cls='ann', st='margin-top:12px')), gap=56, al='center'),
 r'Notes p. 114, the paragraph on shots and the formula box “the error bar on a probability read from a finite run”. [inv 5.16]', 114),

slide(S52, 'More shots never remove a bias',
 grid('1fr 1fr',
  card('Sampling error', [r'Shrinks as $1/\sqrt{N}$ and goes to zero.']),
  card('Device error', [r'Does not shrink. A faulty gate or a mis-calibrated readout changes the distribution being sampled.', r'More shots estimate the <b>wrong</b> probability more precisely.']), gap=40, al='stretch')
 + box('When the result is far off', r'When a result disagrees with the ideal value by far more than its error bar, the answer is never more shots.', kind='red', st='margin-top:34px', fs=36),
 r'Notes p. 114, the box “More shots never remove a bias”. [inv 5.17]', 114),

slide(S52, 'Deferred measurement',
 li(r'A measurement need not be the last thing a circuit does. One question decides whether it can be moved: does anything after it act <b>on the measured wire</b>?', f=False, fs=31)
 + li(r'If its result only <b>controls</b> later gates, push the measurement to the end and replace the classical control by a quantum one. Each outcome has the same probability in both circuits.', fs=31)
 + grid('1fr 1fr',
     fig('defer', 760, 252, 760, 252, 'A measured control and a quantum control, side by side'),
     col(result(r'\begin{aligned}&\text{measure }q_{0},\ \text{then }X^{m}\text{ on }q_{1}\\&\;\equiv\;\mathrm{CNOT}_{0\to1},\ \text{then measure }q_{0}\end{aligned}', fs=36, st='padding:22px 24px'),
         p('deferred measurement', fs=28, cls='ann', st='margin-top:10px')), gap=40, al='center', st='margin-top:16px')
 + li(r'Why: a control acts differently on the two branches of the control qubit and never mixes them. Whether the branches were separated first changes no later count.', fs=31, st='margin-top:12px'),
 r'Notes p. 114, the paragraph on mid-circuit measurement and the formula box “deferred measurement”. [inv 5.18]', 114),

slide(S52, 'Derivation 5.2: deferred measurement (1/2)',
 step(1, r'Control first, measure last. Put a general state $\alpha|0\rangle+\beta|1\rangle$ on $q_{0}$. The CNOT flips $q_{1}$ only in the term where $q_{0}=1$. Then both qubits are read',
      r'\begin{aligned}&|0\rangle_{1}\otimes\left(\alpha|0\rangle+\beta|1\rangle\right)_{0}\;\xrightarrow{\;\mathrm{CNOT}_{0\to1}\;}\;\alpha|00\rangle+\beta|11\rangle\\&P(00)=|\alpha|^{2},\qquad P(11)=|\beta|^{2}\end{aligned}', f=False, st='', fs=44)
 + step(2, r'Measure first, then switch the gate. The reading of $q_{0}$ leaves it in the state that was read. The switched $X$ then makes $q_{1}$ agree. The strings and probabilities are those of step 1',
      r'\begin{aligned}m=0:&\quad|\alpha|^{2},\;|00\rangle\\m=1:&\quad|\beta|^{2},\;X\text{ on }q_{1}\to|11\rangle\end{aligned}', fs=44, st='margin-top:34px'),
 r'Notes p. 115, Derivation 5.2 “deferred measurement” (steps 1 and 2). [inv 5.19]', 115),

slide(S52, 'Derivation 5.2: deferred measurement (2/2)',
 step(3, r'Show why it always works. Write the CNOT as a sum over the two values of the control. The projector of the reading picks one branch of the gate',
      r'\begin{aligned}\mathrm{CNOT}_{0\to1}&=I\otimes|0\rangle\langle0|+X\otimes|1\rangle\langle1|\\\left(I\otimes|m\rangle\langle m|\right)\mathrm{CNOT}_{0\to1}&=X^{m}\otimes|m\rangle\langle m|\end{aligned}', f=False, st='', fs=40)
 + grid('1fr 1fr',
     box('What step 3 says', r'The gate acts on each branch separately. So the reading may happen before it or after it; each outcome keeps its probability.', kind='green', fs=28),
     box('Where it stops', [r'A Hadamard on $q_{0}$ <b>after</b> the measurement blocks the move: a reading taken after the Hadamard is no longer the reading $m$.', r'The rule covers a measured wire used as a control, nothing else. A <b>barrier</b> tells an optimiser not to move an instruction across that place.'], kind='red', fs=28), gap=40, al='start', st='margin-top:22px'),
 r'Notes p. 114–115, Derivation 5.2 (step 3) and the text after the formula box “deferred measurement”. The tensor factors are written $q_{1}\otimes q_{0}$, in the course order. [inv 5.18, 5.19]', 115),

slide(S52, 'Dynamic circuits and feedforward',
 li(r'A <b>dynamic circuit</b> goes the other way. It measures part-way through a shot and uses that bit to decide what to do next, inside the same shot.', f=False)
 + li(r'The decision is made by control electronics beside the machine.')
 + li(r'Teleportation, error correction and state reset all need a gate that is not known until a measurement has happened. None of them can wait for a result to travel to a host computer and back.')
 + box('Feedforward is not free', r'A mid-circuit measurement takes far longer than a gate, and the electronics need time to read the bit and act on it. A dynamic circuit can be worse than the fixed circuit it replaced, even with fewer gates.', kind='red', st='margin-top:30px', fs=32),
 r'Notes p. 115, the paragraph on dynamic circuits. [inv 5.19]', 115),
]

#P2
# ---------------------------------------------------------------- part 2: 5.3 and 5.4
P2 = [
opener('5.3', S53, ['Instruction sets', 'Exact rewrites', 'Layout and routing', 'Five things a claim names', 'Logical qubits'],
 'What a compiler does to a circuit before the machine sees it, and what a cost claim must name.', 115),

slide(S53, 'A machine runs only its instruction set',
 grid('1fr 1fr',
  col(li(r'Chapter 4 showed that a small set of gates is universal. A real machine chooses one such set, its <b>instruction set</b>, and runs nothing else.', f=False, fs=31),
      li(r'So a circuit written in convenient gates is translated first. The translations are the identities of Chapter 4 used in the other direction. None is an approximation.', fs=31),
      li(r'The cost is only length: one gate becomes three, and a circuit of a thousand gates can become three thousand. The two-qubit count, the number the error budget cares about, does not move.', fs=31),
      li(r'The phase $e^{i\pi/2}$ is invisible on its own and fully observable once the gate is controlled. A compiler tracks it; a person rewriting a controlled gate by hand often does not.', fs=31)),
  col(result(r'\begin{aligned}H&=e^{i\pi/2}R_{z}\!\left(\tfrac{\pi}{2}\right)R_{x}\!\left(\tfrac{\pi}{2}\right)R_{z}\!\left(\tfrac{\pi}{2}\right)\\\mathrm{CNOT}_{0\to1}&=\left(H\text{ on }q_{1}\right)\;\mathrm{CZ}\;\left(H\text{ on }q_{1}\right)\end{aligned}', fs=36, st='padding:28px 24px'),
      p('two exact rewrites', fs=28, cls='ann', st='margin-top:12px')), gap=50, al='center'),
 r'Notes p. 115–116, section 5.3 (first paragraph), the formula box “two exact rewrites” and the text after it. [inv 5.20, 5.21]', 116),

slide(S53, 'Derivation 5.3: the Hadamard from three native rotations (1/2)',
 step(1, r'Write the two matrices. Both rotations use half the angle, and $\cos\frac{\pi}{4}=\sin\frac{\pi}{4}=\frac{1}{\sqrt2}$',
      r'R_{z}\!\left(\tfrac{\pi}{2}\right)=\begin{bmatrix}e^{-i\pi/4}&0\\0&e^{i\pi/4}\end{bmatrix},\qquad R_{x}\!\left(\tfrac{\pi}{2}\right)=\tfrac{1}{\sqrt2}\begin{bmatrix}1&-i\\-i&1\end{bmatrix}', f=False, st='', fs=46)
 + box('The plan', r'Multiply the three matrices, find $-i\,H$, then let the phase $e^{i\pi/2}$ of the rewrite cancel the $-i$.', kind='green', st='margin-top:40px', fs=34),
 r'Notes p. 116, Derivation 5.3 “the Hadamard from three native rotations” (step 1). [inv 5.22]', 116),

slide(S53, 'Derivation 5.3: the Hadamard from three native rotations (2/2)',
 step(2, r'Multiply. A diagonal matrix on the left multiplies the rows; on the right it multiplies the columns. So entry $(j,k)$ of $R_{x}$ picks up both phases',
      r'\begin{aligned}R_{z}R_{x}R_{z}&=\tfrac{1}{\sqrt2}\begin{bmatrix}e^{-i\pi/2}&-i\\-i&e^{i\pi/2}\end{bmatrix}\\&=\tfrac{1}{\sqrt2}\begin{bmatrix}-i&-i\\-i&i\end{bmatrix}=-i\,H\end{aligned}', f=False, st='', fs=44)
 + step(3, r'Fix the phase. Multiply by the global phase of the rewrite. On one qubit the factor $-i$ would be invisible; the rewrite keeps it so that the identity also holds under a control',
      r'e^{i\pi/2}\cdot(-i\,H)=i\cdot(-i)\,H=H', fs=46, st='margin-top:34px'),
 r'Notes p. 116, Derivation 5.3 (steps 2 and 3). [inv 5.22]', 116),

slide(S53, 'From a circuit to a chip: four compiler passes',
 li(r'A circuit assumes that any two qubits can share a gate. A chip does not: only certain pairs are physically joined. The list of joined pairs is the <b>coupling map</b>.', f=False)
 + grid('1fr 1fr 1fr 1fr',
     card('Layout', [r'Chooses which physical qubit plays each qubit of the circuit.']),
     card('Routing', [r'Inserts SWAP gates so that every two-qubit gate acts on a joined pair when it runs.']),
     card('Translation', [r'Rewrites into the instruction set.']),
     card('Optimisation', [r'Removes what it can.']), gap=30, al='stretch', st='margin:28px 0')
 + li(r'Routing is the expensive pass, because it adds two-qubit gates. A SWAP is three CNOTs, and a CNOT is the gate with the largest error.'),
 r'Notes p. 116, the paragraph on the coupling map and the four passes, and the first sentences on routing. [inv 5.20, 5.23]', 116),

slide(S53, 'Routing: the chip decides the cost',
 li(r'A gate between qubits $d$ steps apart costs about $3(d-1)$ extra CNOTs to bring them together, and possibly the same again to put them back.', f=False)
 + grid('1fr 1fr',
     card(r'A line of five qubits, CNOT between the ends', [r'$d=4$: $3\cdot3+1=10$ two-qubit gates.']),
     card(r'The same, with the layout restored', [r'$2\cdot3\cdot3+1=19$ two-qubit gates.']), gap=40, al='stretch', st='margin:28px 0')
 + box('Nothing about the algorithm changed', r'The chip decided the cost, after the circuit was written.', kind='red', st='margin-top:10px', fs=36),
 r'Notes p. 116, the paragraph on routing (the five-qubit line). [inv 5.23]', 116),

slide(S53, 'Derivation 5.3: the cost of a CNOT across a line',
 step(1, r'Bring the two qubits together. Each SWAP moves one state one place along the line. After $d-1$ moves the two states sit on neighbouring qubits',
      r'd\text{ steps apart}\;\Longrightarrow\;d-1\text{ SWAPs}', f=False, st='', fs=42)
 + step(2, r'Count in CNOTs. A SWAP is three CNOTs, and the wanted CNOT is one more',
      r'3(d-1)+1\text{ two-qubit gates}', fs=42, st='margin-top:26px')
 + step(3, r'Check, and add the swap back. On a line of four qubits, $\mathrm{CNOT}_{0\to3}$ has $d=3$. Moving the states back doubles the SWAPs; relabelling the qubits avoids that',
      r'\begin{aligned}d=3:&\quad3\cdot2+1=7\\\text{with swap back:}&\quad2\cdot3(d-1)+1=13\end{aligned}', fs=42, st='margin-top:26px'),
 r'Notes p. 117, Derivation 5.3 “the cost of a CNOT across a line” (steps 1–3). [inv 5.23]', 117),

slide(S53, 'Two runs of a compiler need not agree',
 li(r'Layout and routing are <b>heuristic</b> searches: they look for a good solution, not a proven best one. Most of them make random choices; the <b>seed</b> is the number that fixes those choices.', f=False)
 + li(r'So the same circuit compiled twice can differ in depth by a large factor, and both results are correct.')
 + box('A gate count needs its compiler', r'A published gate count is incomplete unless it names the compiler, its settings and its seed: the same discipline any numerical result needs.', st='margin-top:34px', fs=36),
 r'Notes p. 117, the box “Two runs of a compiler need not agree”. [inv 5.24]', 117),

slide(S53, 'A resource claim names five things',
 li(r'The third of the course’s three key sentences, “a resource claim names five things”, now becomes a working tool. A statement that one method beats another has to name all five. A statement missing any of them cannot be checked at all.', f=False)
 + fig('claim', 900, 360, 1000, 400, 'The five things a resource claim names', st='margin:14px auto 0')
 + p(r'The last one is where most claims fail: the quantum method is compared against the <b>obvious</b> classical method, not the <b>best</b> one.', fs=32, st='margin-top:18px'),
 r'Notes p. 117, the paragraph before the figure and the figure “The five”. [inv 5.25]', 117),

slide(S53, 'A query count is not a runtime',
 li(r'Almost every quantum speedup in a textbook is stated as a count of <b>queries</b>: one query is one use of a black box. That is a real and provable statement, and it is not a time.', f=False)
 + grid('1fr 1fr',
     card('One quantum query', [r'A whole circuit, deep and error-corrected, running for <b>microseconds</b>.']),
     card('One classical query', [r'A memory read, taking <b>nanoseconds</b>.']), gap=40, al='stretch', st='margin:28px 0')
 + box('Two ratios', r'A ratio of query counts and a ratio of runtimes can point in opposite directions. Section 5.6 works an example where they do.', kind='red', fs=34),
 r'Notes p. 118, the box “A query count is not a runtime”. [inv 5.26]', 118),

slide(S53, 'From physical qubits to logical qubits',
 grid('1fr 1fr',
  card('Physical qubit', [r'A device on a chip.']),
  card('Logical qubit', [r'Quantum information <b>encoded</b> across a block of physical data qubits.']), gap=40, al='stretch')
 + li(r'Extra <b>ancilla</b> qubits measure checks on the block. Their results form a <b>syndrome</b>: it reveals information about an error pattern without reading the unknown amplitudes.', st='margin-top:26px')
 + li(r'A classical <b>decoder</b> maps the syndrome to a correction. The checks repeat while the computation runs.'),
 r'Notes p. 118, subsection “From physical qubits to logical qubits” (first paragraph). [inv 5.27]', 118),

slide(S53, 'Distance and threshold',
 li(r'A code corrects only the error patterns it was designed to handle.', f=False, fs=31)
 + li(r'The <b>distance</b> of a code is the smallest number of physical errors that can change one logical state into another without being detected. A larger distance can protect against more faults. It also needs more physical qubits and more check rounds.')
 + li(r'Let $p$ be the physical error rate and $p_{\mathrm{th}}$ the <b>threshold</b> for a stated code, noise model and control system.')
 + grid('1fr 1fr',
     card(r'Below threshold, $p<p_{\mathrm{th}}$', [r'A larger distance can reduce the logical error rate.']),
     card(r'Above threshold', [r'Making the same code larger does not give scalable reliability.']), gap=40, al='stretch', st='margin:16px 0')
 + p(r'The threshold is not one universal hardware number.', fs=32),
 r'Notes p. 118, subsection “From physical qubits to logical qubits” (second paragraph). [inv 5.27]', 118),

slide(S53, 'Derivation 5.3: the three-copy majority code (1/2)',
 step(1, r'Find when the vote fails. The smallest repetition code that corrects one bit flip stores one bit as three copies and reads it by majority vote. Each copy flips with probability $p$, independently. The vote is wrong when two or three copies flip, and the counts are binomial',
      r'p_{L}=\binom32p^{2}(1-p)+\binom33p^{3}=3p^{2}(1-p)+p^{3}', f=False, st='', fs=44)
 + step(2, r'Simplify. Multiply out the bracket and collect the cubes',
      r'p_{L}=3p^{2}-3p^{3}+p^{3}=3p^{2}-2p^{3}', fs=46, st='margin-top:30px')
 + step(3, r'Put in a number. At $p=0.01$ the cube is small beside the square',
      r'p_{L}=3\times10^{-4}-2\times10^{-6}\approx3.0\times10^{-4}', fs=46, st='margin-top:30px'),
 r'Notes p. 118, Derivation 5.3 “the three-copy majority code” (steps 1–3). [inv 5.28]', 118),

slide(S53, 'Derivation 5.3: the three-copy majority code (2/2)',
 step(4, r'Find when the code helps: when $p_{L}<p$. Divide by $p>0$ and factor. For $0<p<1$ the factor $p-1$ is negative, so $2p-1$ must be negative too',
      r'\begin{aligned}p_{L}<p&\iff3p-2p^{2}<1\\&\iff(2p-1)(p-1)>0\\&\iff p<\tfrac12\end{aligned}', f=False, st='', fs=48)
 + chk(r'Check: $p=\tfrac12$ is the threshold of this code. It protects only against bit flips, so it shows the idea of a threshold, not the number for a real chip', st='margin-top:40px'),
 r'Notes p. 118–119, Derivation 5.3 (step 4 and check). [inv 5.28]', 119),

slide(S53, 'Logical resources are not hardware resources',
 li(r'A count of logical qubits and logical gates is only the <b>first line</b> of a hardware estimate.', f=False)
 + grid('1fr 1fr',
     card('The estimate must also name', [r'the code and its distance;', r'the physical error assumptions;', r'the ancillas and the routing.']),
     card('And', [r'the correction-cycle time;', r'the target failure probability.']), gap=40, al='stretch', st='margin:26px 0')
 + box('Space and time', r'Error correction expands both space and time, sometimes by many orders of magnitude.', kind='red', fs=36),
 r'Notes p. 119, the box “Logical resources are not hardware resources”. [inv 5.29]', 119),

opener('5.4', S54, ['Phase to probability', 'The Hadamard sandwich', 'A phase from counts', 'A field from a fringe'],
 'The smallest circuit that turns a relative phase into a probability.', 119),

slide(S54, 'A phase written between two Hadamards',
 li(r'Every algorithm in this course and the next arranges a relative phase and then turns it into a probability. The smallest circuit that does both is three gates long.', f=False)
 + fig('ramsey', 760, 160, 760, 160, 'H, then a phase gate, then H, then a reading', st='margin:20px auto 10px')
 + result(r'\begin{aligned}|0\rangle&\;\xrightarrow{\;H\;}\;\tfrac{1}{\sqrt2}\left(|0\rangle+|1\rangle\right)\;\xrightarrow{\;P(\varphi)\;}\;\tfrac{1}{\sqrt2}\left(|0\rangle+e^{i\varphi}|1\rangle\right)\\&\;\xrightarrow{\;H\;}\;\tfrac12\left(1+e^{i\varphi}\right)|0\rangle+\tfrac12\left(1-e^{i\varphi}\right)|1\rangle,\qquad p(0)=\cos^{2}\frac{\varphi}{2}\end{aligned}', fs=40, st='padding:24px 30px'),
 r'Notes p. 119, section 5.4 (first paragraph) and the formula box “a phase written between two Hadamards”. [inv 5.30, 5.31]', 119),

slide(S54, 'Why the second Hadamard is needed',
 li(r'The middle state has probability one half on each outcome, <b>for every</b> $\varphi$. Measuring there learns nothing about the phase.', f=False)
 + li(r'The second Hadamard makes the phase readable. It brings the two amplitudes into the same outcome, so that they can add or cancel.')
 + li(r'Replace $P(\varphi)$ by a wait of duration $t$. If the qubit and the reference differ in angular frequency by $\Delta\omega$, the phase becomes $\Delta\omega\,t$. The counts oscillate as the wait grows. The size of the oscillation shrinks, and the time over which it shrinks is the $T_{2}^{*}$ of Chapter 3.')
 + box('On real hardware', r'The most common measurement made on a real qubit is this circuit with a dial on the middle gate.', kind='green', st='margin-top:30px', fs=34),
 r'Notes p. 119, the text after the formula box “a phase written between two Hadamards”. [inv 5.31]', 119),

slide(S54, 'Example 5.4: a phase from the counts (1/2)',
 grid('560px 1fr',
  given(r'The Hadamard sandwich is run $2000$ times and reads $0$ in $1500$ of them. The phase lies in $0\le\varphi\le180^{\circ}$.', r'the phase, and its error from the finite number of shots.'),
  col(step(1, r'Estimate the probability and invert the fringe. Solve $p(0)=\cos^{2}(\varphi/2)$ for the phase. The half angle is undone by doubling',
           r'\begin{aligned}\hat{p}&=\tfrac{1500}{2000}=0.75\\\cos\tfrac{\varphi}{2}&=\sqrt{0.75}\;\Longrightarrow\;\varphi=2\cdot30^{\circ}=60^{\circ}\end{aligned}', f=False, st='', fs=42),
      step(2, r'Find the standard error of the estimate. Use the binomial standard error of Chapter 2',
           r'\mathrm{SE}(\hat{p})=\sqrt{\frac{0.75\cdot0.25}{2000}}\approx0.0097', fs=42, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 119–120, Example 5.4 (given, find, steps 1 and 2). Same data as site scene m5-ramsey-ex. [inv 5.32]', 120),

slide(S54, 'Example 5.4: a phase from the counts (2/2)',
 step(3, r'Carry the error to the phase. A small change in $\varphi$ moves $p$ by the slope times that change. So divide the error of $p$ by the slope, taken per radian',
      r'\begin{aligned}\left|\frac{\mathrm dp}{\mathrm d\varphi}\right|&=\tfrac12\sin\varphi\approx0.433\\\sigma_{\varphi}&\approx\frac{0.0097}{0.433}\approx0.022\,\text{rad}\approx1.3^{\circ}\end{aligned}', f=False, st='', fs=44)
 + grid('1fr 1fr',
     chk(r'Check: with shot noise alone, the error of $p$ falls in step with the slope. So the phase error is about the same at any angle away from the ends of the fringe'),
     err(r'Reporting $60^{\circ}$ as the only answer when the range is not given. The fringe is symmetric, so $-60^{\circ}$ gives the same $p(0)$. One more circuit, with an $S$ before the last Hadamard, tells the two apart.'), gap=50, al='center', st='margin-top:36px'),
 r'Notes p. 120, Example 5.4 (step 3, check, common error). [inv 5.32]', 120),

slide(S54, 'Example 5.5: one phase through the interferometer (1/2)',
 grid('560px 1fr',
  given(r'From $|0\rangle$: $H$, a phase $\varphi=120^{\circ}$ on the $|1\rangle$ term, then $H$.', r'the probability of reading $0$, and of reading $1$.'),
  col(step(1, r'The phase as a number: split the phase factor into real and imaginary parts',
           r'e^{i\,120^{\circ}}=\cos120^{\circ}+i\sin120^{\circ}=-\tfrac12+i\tfrac{\sqrt3}{2}', f=False, st='', fs=44),
      step(2, r'The two amplitudes after the second Hadamard',
           r'\begin{aligned}\tfrac12\big(1+e^{i\varphi}\big)&=\tfrac12\big(\tfrac12+i\tfrac{\sqrt3}{2}\big)=\tfrac14+i\tfrac{\sqrt3}{4}\\\tfrac12\big(1-e^{i\varphi}\big)&=\tfrac12\big(\tfrac32-i\tfrac{\sqrt3}{2}\big)=\tfrac34-i\tfrac{\sqrt3}{4}\end{aligned}', fs=44, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 120, Example 5.5 (given, find, steps 1 and 2). The same example is in the Ch. 0 deck and site scene m0-phase-ex, number for number. [inv 5.33]', 120),

slide(S54, 'Example 5.5: one phase through the interferometer (2/2)',
 step(3, r'Probabilities, and a check. Square the real part, square the imaginary part, add. The two add to one, and they are $\cos^{2}(\varphi/2)$ and $\sin^{2}(\varphi/2)$',
      r'\begin{aligned}P(0)&=\tfrac{1}{16}+\tfrac{3}{16}=\tfrac14=\cos^{2}60^{\circ}\\P(1)&=\tfrac{9}{16}+\tfrac{3}{16}=\tfrac34=\sin^{2}60^{\circ}\end{aligned}', f=False, st='', fs=48)
 + err(r'Squaring the amplitude instead of its modulus. $\left(\tfrac14+i\tfrac{\sqrt3}{4}\right)^{2}$ is a complex number, not a probability.'),
 r'Notes p. 120, Example 5.5 (step 3, common error). [inv 5.33]', 120),

slide(S54, 'Example 5.6: a field from the fringe (1/2)',
 grid('600px 1fr',
  given(r'An electron spin with $\gamma=1.76\times10^{11}\ \text{rad s}^{-1}\text{T}^{-1}$ is exposed for $t=1\ \mu\text{s}$. The fraction of zeros is $P(0)=0.75$. The phase lies between $0$ and $180^{\circ}$, and the field writes it as $\varphi=\gamma Bt$.', r'the field $B$, and the shots needed for that fraction to have a standard error of $0.01$.'),
  col(step(1, r'Invert the fringe. Take the positive root, because $\varphi/2$ lies between $0$ and $90^{\circ}$',
           r'\begin{aligned}\cos^{2}\tfrac{\varphi}{2}=0.75\;\Rightarrow\;\cos\tfrac{\varphi}{2}&=\tfrac{\sqrt3}{2}\\\tfrac{\varphi}{2}=30^{\circ},\quad\varphi&=60^{\circ}=\tfrac{\pi}{3}\end{aligned}', f=False, st='', fs=42),
      step(2, r'Invert the phase. Use radians, because $\gamma$ is in radians per second per tesla',
           r'\begin{aligned}B&=\frac{\varphi}{\gamma t}\approx\frac{1.047}{1.76\times10^{11}\times10^{-6}}\\&\approx5.9\times10^{-6}\ \text{T}\end{aligned}', fs=42, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 121, Example 5.6 (given, find, steps 1 and 2). The same example is in the Ch. 0 deck and site scene m0-fringe-ex, number for number. [inv 5.34]', 121),

slide(S54, 'Example 5.6: a field from the fringe (2/2)',
 step(3, r'What the fraction cost. Each shot returns one bit, so $P(0)=0.75$ is itself an estimate. At $P=0.75$, about $1900$ independent shots give a standard error of $0.01$',
      r'\begin{aligned}\sigma_{P}=\sqrt{\frac{P(1-P)}{N}}&\le0.01\\\Rightarrow\;N&\ge\frac{0.75\times0.25}{10^{-4}}=1875\end{aligned}', f=False, st='', fs=46)
 + err(r'Forgetting that the fringe repeats. $P(0)=0.75$ also fits $\varphi=-60^{\circ}$ and $\varphi=300^{\circ}$. The answer is unique only because the phase is known to lie between $0$ and $180^{\circ}$.'),
 r'Notes p. 121, Example 5.6 (step 3, common error). [inv 5.34]', 121),
]

# ---------------------------------------------------------------- part 3: 5.5
P3 = [
opener('5.5', S55, ['No-cloning', 'Four stages', 'One identity', 'No signalling', 'Fidelity'],
 'Why a quantum state cannot be copied, and how it is moved instead.', 121),

slide(S55, 'Why the classical answer is unavailable',
 li(r'Before moving a quantum state from one place to another, ask why the classical answer, <b>copy it and send the copy</b>, does not work.', f=False)
 + li(r'The argument supposes that one unitary copies two states, and compares inner products before and after it.')
 + li(r'A unitary preserves inner products. That is the whole proof.')
 + box('The plan', r'Suppose a copier exists, take the inner product of its two outputs in two ways, and solve.', kind='green', st='margin-top:30px', fs=34),
 r'Notes p. 121, section 5.5 (first paragraph). [inv 5.35]', 121),

slide(S55, 'Derivation 5.5: the no-cloning theorem (1/2)',
 step(1, r'Suppose a copier exists. Take one unitary $U$ that copies two states $|\psi\rangle$ and $|\phi\rangle$, starting from a blank qubit',
      r'U|\psi\rangle|0\rangle=|\psi\rangle|\psi\rangle,\qquad U|\phi\rangle|0\rangle=|\phi\rangle|\phi\rangle', f=False, st='', fs=46)
 + step(2, r'Take the inner product of both sides. On the left $U^{\dagger}U=I$. On the right, the inner product of two products is the product of the inner products',
      r'\begin{aligned}\left(\langle\phi|\langle0|\right)U^{\dagger}U\left(|\psi\rangle|0\rangle\right)&=\langle\phi|\psi\rangle\langle0|0\rangle=\langle\phi|\psi\rangle\\\left(\langle\phi|\langle\phi|\right)\left(|\psi\rangle|\psi\rangle\right)&=\langle\phi|\psi\rangle^{2}\end{aligned}', fs=44, st='margin-top:34px'),
 r'Notes p. 121–122, Derivation 5.5 “the no-cloning theorem” (steps 1 and 2). [inv 5.36]', 122),

slide(S55, 'Derivation 5.5: the no-cloning theorem (2/2)',
 step(3, r'Solve. Both lines are the inner product of the same two output states, so they are equal. Call the overlap $x$',
      r'\begin{aligned}x&=x^{2},\quad x=\langle\phi|\psi\rangle\\x(1-x)&=0\;\Longrightarrow\;x=0\text{ or }x=1\end{aligned}', f=False, st='', fs=48)
 + chk(r'Check: so the two states are orthogonal or the same. A copier cannot work on $|0\rangle$ and $|{+}\rangle$ together, whose overlap is $1/\sqrt2$', st='margin-top:40px'),
 r'Notes p. 122, Derivation 5.5 (step 3 and check). [inv 5.36]', 122),

slide(S55, 'What no-cloning does and does not forbid',
 grid('1fr 1fr',
  card('Allowed', [r'A copier for a set of states that are all identical or orthogonal: a set of classical alternatives. That is why classical bits can be copied.', r'Preparing a <b>known</b> state again, as often as wanted.']),
  card('Forbidden', [r'Copying a state nobody has been told.']), gap=40, al='stretch')
 + box('The obvious circuit fails', [r'A CNOT sends $|{+}\rangle|0\rangle$ to $\tfrac{1}{\sqrt2}(|00\rangle+|11\rangle)$. This overlaps the real copy $|{+}\rangle|{+}\rangle$ with probability one half, and leaves each half maximally mixed.', r'It entangled instead of copying.'], st='margin-top:30px', fs=32),
 r'Notes p. 122, the box “What no-cloning does and does not forbid”. [inv 5.37]', 122),

slide(S55, 'Teleportation moves the state instead',
 li(r'Three qubits, and each belongs to somebody: $q_{0}$ carries the unknown state (Alice); $q_{1}$ is Alice’s half of an entangled pair; $q_{2}$ is Bob’s half, which he has taken away.', f=False)
 + fig('tele', 1380, 430, 1380, 430, 'The teleportation circuit', st='margin:18px auto 6px')
 + p(r'The double lines are classical bits. Everything right of them <b>waits</b> for those bits to arrive. That wait is not a detail of the drawing: it is why nothing here travels faster than light.', fs=30),
 r'Notes p. 122, the paragraph on the three qubits and the figure “The whole protocol”. $m_{1}$ (from $q_{1}$) switches the $X$, $m_{0}$ (from $q_{0}$) switches the $Z$, and the $X$ comes first. [inv 5.38]', 122),

slide(S55, 'The protocol is one identity: steps one and two',
 li(r'Write $|\psi\rangle=\alpha|0\rangle+\beta|1\rangle$ on $q_{0}$ and the shared pair on $q_{1}$ and $q_{2}$. Kets are written $|q_{2}q_{1}q_{0}\rangle$ throughout.', f=False)
 + step(1, r'The starting state, multiplied out',
      r'|\Psi_{0}\rangle=\tfrac{1}{\sqrt2}\left(|00\rangle+|11\rangle\right)_{21}\otimes\left(\alpha|0\rangle+\beta|1\rangle\right)_{0}=\tfrac{1}{\sqrt2}\Big[\alpha\left(|000\rangle+|110\rangle\right)+\beta\left(|001\rangle+|111\rangle\right)\Big]', fs=34, st='margin-top:30px')
 + step(2, r'The CNOT from $q_{0}$ to $q_{1}$ flips $q_{1}$ where $q_{0}=1$',
      r'|\Psi_{1}\rangle=\tfrac{1}{\sqrt2}\Big[\alpha\left(|000\rangle+|110\rangle\right)+\beta\left(|011\rangle+|101\rangle\right)\Big]', fs=40, st='margin-top:30px'),
 r'Notes p. 122–123, the paragraph before the steps and the formula boxes “step one” and “step two”. [inv 5.39, 5.40]', 123),

slide(S55, 'The protocol is one identity: step three',
 step(3, r'The Hadamard on $q_{0}$ splits every term. A term whose last digit was $1$ gets a minus sign on its new $1$ part; the two factors $1/\sqrt2$ make $\tfrac12$',
      r'\begin{aligned}|\Psi_{2}\rangle=\tfrac12\Big[&\;\alpha|000\rangle+\alpha|001\rangle+\alpha|110\rangle+\alpha|111\rangle\\&+\beta|010\rangle-\beta|011\rangle+\beta|100\rangle-\beta|101\rangle\Big]\end{aligned}', f=False, st='', fs=46),
 r'Notes p. 123, the formula box “step three: the Hadamard on $q_{0}$ splits every term”. [inv 5.41]', 123),

slide(S55, 'The protocol is one identity: step four',
 step(4, r'Collect the terms by what Alice will read, the last two digits $m_{1}m_{0}$. The first digit is Bob’s qubit',
      r'|\Psi_{2}\rangle=\tfrac12\sum_{m_{1},m_{0}\in\{0,1\}}\left(X^{m_{1}}Z^{m_{0}}|\psi\rangle\right)_{2}\otimes|m_{1}m_{0}\rangle_{10}', f=False, st='', fs=46)
 + li(r'It is exact, it holds for every $\alpha$ and $\beta$, and nothing in it depends on knowing them. That is the point: Alice does not know them.', st='margin-top:30px')
 + box('How to read it', r'Before Alice measures, the four terms are a <b>superposition</b>, not four alternatives that have already happened. Treating them as four equally likely cases gives the right number here and is the wrong description of the state: the Chapter 3 difference between a superposition and a mixture.', kind='red', st='margin-top:22px', fs=30),
 r'Notes p. 123, the formula box “step four: collect the terms by what Alice will read” and the text after it. [inv 5.42]', 123),

slide(S55, 'Four readings, four corrections',
 grid('1fr 1fr',
  col(li(r'$X$ and $Z$ are their own inverses, so undoing the operator is immediate.', f=False),
      li(r'Bob applies $X^{m_{1}}$ and then $Z^{m_{0}}$: $Z^{m_{0}}X^{m_{1}}\cdot X^{m_{1}}Z^{m_{0}}=I$.'),
      li(r'Four bit patterns, four corrections. The choice is made by the bits and by nothing else.')),
  table(['$m_{1}m_{0}$', 'probability', 'what Bob holds', 'what Bob applies'],
        [['$00$', '$0.25$', r'$|\psi\rangle$', '$I$'], ['$01$', '$0.25$', r'$Z|\psi\rangle$', '$Z$'],
         ['$10$', '$0.25$', r'$X|\psi\rangle$', '$X$'], ['$11$', '$0.25$', r'$XZ|\psi\rangle$', '$X$ then $Z$']], fs=34), gap=50, al='center'),
 r'Notes p. 123, the paragraph on the correction and the table. [inv 5.43]', 123),

slide(S55, 'Example 5.7: teleporting a state (1/5)',
 grid('560px 1fr',
  given(r'Alice holds $|\psi\rangle=0.6\,|0\rangle+0.8\,|1\rangle$ on $q_{0}$. The pair $\tfrac{1}{\sqrt2}(|00\rangle+|11\rangle)$ sits on $q_{2}q_{1}$. Alice holds $q_{0}$ and $q_{1}$; Bob holds $q_{2}$.', r'the state after each of Alice’s gates, the probability of each of her four readings, and Bob’s state after his correction.'),
  col(step(1, r'Write the two pieces. The input sits on $q_{0}$ and the pair on $q_{2}q_{1}$',
           r'\begin{aligned}|\psi\rangle_{0}&=0.6\,|0\rangle+0.8\,|1\rangle\\|\Phi^{+}\rangle_{21}&=\tfrac{1}{\sqrt2}\left(|00\rangle+|11\rangle\right)\end{aligned}', f=False, st='', fs=42),
      step(2, r'Multiply out. Write each ket as $|q_{2}q_{1}q_{0}\rangle$, so the input digit goes last. $|110\rangle$ has $q_{0}=0$, which carries $0.6$, and $q_{2}q_{1}=11$, which carries $1/\sqrt2$',
           r'|\Psi_{0}\rangle=\tfrac{1}{\sqrt2}\Big[0.6\left(|000\rangle+|110\rangle\right)+0.8\left(|001\rangle+|111\rangle\right)\Big]', fs=34, st='margin-top:28px')), gap=46, al='center'),
 r'Notes p. 123–124, Example 5.7 (given, find, steps 1 and 2). Same data as site scenes m5-teleid-ex to m5-teleid-ex-c. [inv 5.44]', 124),

slide(S55, 'Example 5.7: teleporting a state (2/5)',
 step(3, r'Check the length. The product of two normalised states is normalised; a useful check before going on',
      r'4\text{ terms}:\quad\tfrac12\left(0.36+0.36+0.64+0.64\right)=1', f=False, st='', fs=44)
 + step(4, r'Apply the CNOT from $q_{0}$ to $q_{1}$. It flips the middle digit only where the last digit is $1$: $|001\rangle\to|011\rangle$ and $|111\rangle\to|101\rangle$',
      r'|\Psi_{1}\rangle=\tfrac{1}{\sqrt2}\Big[0.6\left(|000\rangle+|110\rangle\right)+0.8\left(|011\rangle+|101\rangle\right)\Big]', fs=42, st='margin-top:30px')
 + step(5, r'Apply the Hadamard on $q_{0}$. Each term splits in two on its last digit. A term whose last digit was $1$ gets a minus sign on its new $1$ part',
      r'|{\cdot}{\cdot}0\rangle\to\tfrac{1}{\sqrt2}\left(|{\cdot}{\cdot}0\rangle+|{\cdot}{\cdot}1\rangle\right),\qquad|{\cdot}{\cdot}1\rangle\to\tfrac{1}{\sqrt2}\left(|{\cdot}{\cdot}0\rangle-|{\cdot}{\cdot}1\rangle\right)', fs=40, st='margin-top:30px'),
 r'Notes p. 124, Example 5.7 (steps 3–5). [inv 5.44]', 124),

slide(S55, 'Example 5.7: teleporting a state (3/5)',
 step(6, r'Write the eight terms. The two factors $1/\sqrt2$ make $\tfrac12$. Every amplitude has modulus $0.3$ or $0.4$',
      r'\begin{aligned}|\Psi_{2}\rangle=\tfrac12\Big[&0.6|000\rangle+0.6|001\rangle+0.6|110\rangle+0.6|111\rangle\\&+0.8|010\rangle-0.8|011\rangle+0.8|100\rangle-0.8|101\rangle\Big]\end{aligned}', f=False, st='', fs=46),
 r'Notes p. 124, Example 5.7 (step 6). [inv 5.44]', 124),

slide(S55, 'Example 5.7: teleporting a state (4/5)',
 step(7, r'Group the terms by the readings. Collect the terms with the same last two digits $q_{1}q_{0}$; the first digit is Bob’s qubit. For $10$ these are $0.6|110\rangle$ and $0.8|010\rangle$',
      r'\begin{aligned}m_{1}m_{0}=00:&\;\tfrac12\left(0.6|0\rangle+0.8|1\rangle\right)_{2}\\01:&\;\tfrac12\left(0.6|0\rangle-0.8|1\rangle\right)_{2}\\10:&\;\tfrac12\left(0.8|0\rangle+0.6|1\rangle\right)_{2}\\11:&\;\tfrac12\left(-0.8|0\rangle+0.6|1\rangle\right)_{2}\end{aligned}', f=False, st='', fs=44),
 r'Notes p. 124, Example 5.7 (step 7). [inv 5.44]', 124),

slide(S55, 'Example 5.7: teleporting a state (5/5)',
 grid('1fr 1fr',
  step(8, r'Find the probability of each branch. The same two moduli appear in every branch, so the readings say nothing about $\alpha$ or $\beta$',
       r'P(m_{1}m_{0})=\tfrac14\left(0.36+0.64\right)=\tfrac14', f=False, st='', fs=40),
  step(9, r'Apply the correction: $X^{m_{1}}$, then $Z^{m_{0}}$. Dividing a branch by $\sqrt{P}=\tfrac12$ removes its factor $\tfrac12$. For the reading $11$',
       r'\begin{aligned}-0.8|0\rangle+0.6|1\rangle\;&\xrightarrow{\;X\;}\;0.6|0\rangle-0.8|1\rangle\\&\xrightarrow{\;Z\;}\;0.6|0\rangle+0.8|1\rangle\end{aligned}', f=False, st='', fs=38), gap=50, al='start')
 + grid('1fr 1fr',
     chk(r'Check: each of the four branches ends in the input state $0.6|0\rangle+0.8|1\rangle$, as the table says'),
     err(r'Writing the input digit first, as $|q_{0}q_{1}q_{2}\rangle$. Then every later step flips the wrong digit. In this course $q_{0}$ is the <b>last</b> digit of the ket.'), gap=50, al='center', st='margin-top:30px'),
 r'Notes p. 125, Example 5.7 (steps 8 and 9, check, common error). [inv 5.44]', 125),

slide(S55, 'The two bits select a correction',
 li(r'Each of the two bits is a fair coin. They carry <b>no information</b> about $\alpha$ or $\beta$.', f=False)
 + li(r'What they carry is which of four known operations was applied. That is why two classical bits are enough to move a state described by two continuous parameters: the bits do not describe the state, they <b>select a correction</b>.')
 + box('Skipping the correction', r'Skipping it does not give a slightly worse state. Averaging the four branches, each with weight one quarter, is the depolarising channel of Chapter 3 at full strength: it destroys the state completely.', kind='red', st='margin-top:30px', fs=32),
 r'Notes p. 125, the paragraph after Example 5.7. [inv 5.44, 5.45]', 125),

slide(S55, 'What Bob holds before the bits arrive',
 grid('1fr 1fr',
  col(li(r'Chapter 3 proved that no local operation on one half of an entangled pair changes the other half’s reduced state. Here that theorem becomes a circuit.', f=False, fs=31),
      li(r'The right-hand side has no $\rho$ in it. Whatever Alice was sending, whatever she did, and whether or not she ran the protocol, Before he receives either classical bit, Bob’s qubit is maximally mixed.', fs=31)),
  col(result(r'\rho_{B}=\tfrac14\sum_{m_{1},m_{0}}X^{m_{1}}Z^{m_{0}}\,\rho\,Z^{m_{0}}X^{m_{1}}=\frac{I}{2}', fs=42, st='padding:30px 24px'),
      p('what Bob holds before the bits arrive', fs=28, cls='ann', st='margin-top:12px')), gap=50, al='center')
 + box('No signalling', r'Alice’s measurement changes what <b>she</b> can say about Bob’s qubit. It changes nothing he can observe. That is why the theory and relativity do not collide.', kind='green', st='margin-top:30px', fs=32),
 r'Notes p. 125, the paragraph on no signalling, the formula box “what Bob holds before the bits arrive” and the text after it. [inv 5.45]', 125),

slide(S55, 'Checking the sum in the Bloch picture',
 li(r'Write $\rho=\tfrac12(I+\mathbf{r}\cdot\boldsymbol\sigma)$. Each Pauli flips the signs of the two Bloch components it does not share.', f=False)
 + table(['operator', 'flips', 'leaves'], [[r'$I$', 'nothing', r'$r_{x},\;r_{y},\;r_{z}$'], [r'$X$', r'$r_{y},\;r_{z}$', r'$r_{x}$'], [r'$Z$', r'$r_{x},\;r_{y}$', r'$r_{z}$'], [r'$XZ$', r'$r_{x},\;r_{z}$', r'$r_{y}$']], fs=34, st='margin:26px 0')
 + li(r'Each component appears twice with each sign, so the four vectors add to zero. The average of the four states is $I/2$.'),
 r'Notes p. 125, the text after the formula box “what Bob holds before the bits arrive” (the Bloch check). [inv 5.45]', 125),

slide(S55, 'The account, and the number that says it worked',
 grid('1fr 1fr 1fr',
  card('Consumed', [r'One shared entangled pair.']),
  card('Sent', [r'Two classical bits.']),
  card('Destroyed', [r'The original. Nothing is reusable; a second qubit needs a second pair.']), gap=36, al='stretch')
 + li(r'Saying that a laboratory has <b>done</b> this needs a number. A noisy apparatus produces something that only resembles the input.', st='margin-top:28px')
 + result(r'\text{fidelity: }\;F(\psi)=\langle\psi|\rho_{\text{out}}|\psi\rangle', fs=46, st='margin-top:16px'),
 r'Notes p. 125, the paragraph on the cost of teleportation and the fidelity. [inv 5.46]', 125),

slide(S55, 'Why this is a quantum-network primitive',
 li(r'A quantum network first distributes an entangled pair across a link.', f=False)
 + li(r'Teleportation then consumes that pair and two classical bits to move a state between nodes, without sending the data qubit through the link.')
 + box('What teleportation does not do', [r'It does not create the pair, remove loss, or extend the link by itself.', r'A repeater needs entanglement generation, verification and link joining around it.'], st='margin-top:30px', fs=32),
 r'Notes p. 126, the box “Why this is a quantum-network primitive”. [inv 5.46]', 126),

slide(S55, 'A best-case fidelity is not a result',
 li(r'One fidelity on one input proves nothing. A machine that always outputs $|0\rangle$ scores $F=1$ whenever the input happened to be $|0\rangle$.', f=False)
 + li(r'The claim must be an <b>average</b> over inputs covering the sphere, and it must beat $2/3$: what measuring the qubit and preparing a new one achieves with no entanglement at all.')
 + li(r'With pairs that are the intended Bell state with probability $f$, the best average is $F_{\text{avg}}=\tfrac{2f+1}{3}$. It meets both ends: $f=0.5$ gives exactly $2/3$, and $f=1$ gives $1$.')
 + box('A report must also state', r'The unconditional success rate, what was discarded and by what rule, and a confidence interval.', kind='red', st='margin-top:26px', fs=32),
 r'Notes p. 126, the box “A best-case fidelity is not a result”. [inv 5.47]', 126),

slide(S55, 'Derivation 5.5: the average fidelity of teleportation (1/2)',
 step(1, r'Choose an error model. Let $f$ be the probability that the pair is the intended Bell state. Each of the other three Bell states is the intended one with $X$, $Y$ or $Z$ on Bob’s qubit, so after the correction it leaves that Pauli as an error',
      r'\begin{aligned}&\text{with probability }f:\;F=1\\&\text{with probability }1-f:\;\text{one of }X,Y,Z\text{, each equally likely}\end{aligned}', f=False, st='', fs=44),
 r'Notes p. 126, Derivation 5.5 “the average fidelity of teleportation” (step 1). [inv 5.48]', 126),

slide(S55, 'Derivation 5.5: the average fidelity of teleportation (2/2)',
 step(2, r'Find the overlap after a wrong Pauli. The mean of a Pauli in a pure state is a Bloch component. Averaged over the sphere the three components are alike, and their squares add to one',
      r'\left|\langle\psi|\sigma_{a}|\psi\rangle\right|^{2}=r_{a}^{2},\qquad\overline{r_{a}^{2}}=\tfrac13\left(r_{x}^{2}+r_{y}^{2}+r_{z}^{2}\right)=\tfrac13', f=False, st='', fs=44)
 + step(3, r'Combine the two cases. Weight each case by its probability',
      r'F_{\text{avg}}=f\cdot1+(1-f)\cdot\tfrac13=\frac{2f+1}{3}', fs=48, st='margin-top:30px')
 + chk(r'Check: $f=1$ gives $1$, and $f=\tfrac12$ gives $\tfrac23$, the classical line', st='margin-top:26px'),
 r'Notes p. 126, Derivation 5.5 (steps 2 and 3, check). [inv 5.48]', 126),
]

# ---------------------------------------------------------------- part 4: 5.6
P4 = [
opener('5.6', S56, ['Query model', 'Phase kickback', 'A plane of two vectors', 'Two reflections', 'The iteration count', 'The Grover speedup'],
 'Unstructured search as a rotation in a plane, and the Grover result written out against the five components of a claim.', 126),

slide(S56, 'The problem, stated carefully',
 li(r'There are $N=2^{n}$ candidates. A function $f$ returns $1$ for a solution and $0$ otherwise. Exactly $M$ candidates are solutions.', f=False)
 + li(r'Nothing else is known: the candidates have no order and no structure to exploit.')
 + li(r'$f$ is available only as a black box, built as Chapter 4 built every reversible embedding:')
 + result(r'U_{f}|x\rangle|y\rangle=|x\rangle|y\oplus f(x)\rangle', fs=46, st='margin:20px 0')
 + li(r'One use of that box is one <b>query</b>. The classical cost in the same model is about $N/2$ queries when $M=1$.'),
 r'Notes p. 126–127, section 5.6 (first paragraph). [inv 5.49]', 127),

slide(S56, 'Phase kickback',
 li(r'The oracle flips a target bit, and interference needs a phase. One line of preparation turns one into the other. Grover search and the algorithms of Chapter 6 run on this mechanism.', f=False)
 + grid('1fr 1fr',
     fig('kick', 760, 230, 760, 230, 'The oracle on a register and a target in the minus state'),
     col(result(r'\begin{aligned}X|{-}\rangle&=-|{-}\rangle\\U_{f}\,|x\rangle|{-}\rangle&=(-1)^{f(x)}\,|x\rangle|{-}\rangle\end{aligned}', fs=40, st='padding:24px 26px'),
         p('phase kickback', fs=28, cls='ann', st='margin-top:10px')), gap=40, al='center', st='margin:20px 0')
 + li(r'The target comes out exactly as it went in, so it is not entangled with anything and can be ignored. The answer is now on the first register, as a <b>sign</b>.'),
 r'Notes p. 127, the paragraph before it and the formula box “phase kickback”. The target $|{-}\rangle$ is the last factor of the ket, so it is $q_{0}$ and sits on the top wire; the register $|x\rangle$ is below it. [inv 5.50]', 127),

slide(S56, 'What one query does, and does not do',
 li(r'Applied to a superposition, one query signs every marked term at once.', f=False)
 + box('Not “trying every answer at once”', r'No probability has changed, and a measurement here still returns one string. What has changed is a set of <b>relative phases</b>, and relative phases are the only thing an algorithm can work with.', kind='red', st='margin-top:24px', fs=32)
 + li(r'The argument needs the target to come out unchanged. An oracle that leaves an ancilla behind entangles the register with it, and the interference at the end does not happen.', st='margin-top:28px'),
 r'Notes p. 127, the text after the formula box “phase kickback”. [inv 5.50]', 127),

slide(S56, 'Derivation 5.6: phase kickback (1/2)',
 step(1, r'Expand the target. Write $|{-}\rangle=(|0\rangle-|1\rangle)/\sqrt2$ and apply the oracle to each of its two terms',
      r'U_{f}|x\rangle|{-}\rangle=\tfrac{1}{\sqrt2}\left(|x\rangle|0\oplus f(x)\rangle-|x\rangle|1\oplus f(x)\rangle\right)', f=False, st='', fs=44)
 + step(2, r'Take the two cases. When $f(x)=1$ the two terms change places, which is a minus sign',
      r'\begin{aligned}f(x)=0:&\quad\tfrac{1}{\sqrt2}|x\rangle\left(|0\rangle-|1\rangle\right)=|x\rangle|{-}\rangle\\f(x)=1:&\quad\tfrac{1}{\sqrt2}|x\rangle\left(|1\rangle-|0\rangle\right)=-|x\rangle|{-}\rangle\end{aligned}', fs=44, st='margin-top:34px'),
 r'Notes p. 127, Derivation 5.6 “phase kickback” (steps 1 and 2). [inv 5.51]', 127),

slide(S56, 'Derivation 5.6: phase kickback (2/2)',
 step(3, r'Write one formula, then use linearity. $(-1)^{0}=1$ and $(-1)^{1}=-1$ cover both cases. The oracle is linear, so on a superposition each term gets its own sign',
      r'\begin{aligned}U_{f}|x\rangle|{-}\rangle&=(-1)^{f(x)}|x\rangle|{-}\rangle\\U_{f}\sum_{x}c_{x}|x\rangle|{-}\rangle&=\Big(\sum_{x}(-1)^{f(x)}c_{x}|x\rangle\Big)|{-}\rangle\end{aligned}', f=False, st='', fs=48),
 r'Notes p. 127, Derivation 5.6 (step 3). [inv 5.51]', 127),

slide(S56, 'The plane the algorithm lives in',
 li(r'An $n$-qubit state lives in $2^{n}$ dimensions. Following it there would be hopeless, and it is not necessary.', f=False, fs=31)
 + li(r'Define the equal superposition of the marked candidates and of the rest. They are orthonormal, the start lies in their plane, and both operations keep the state there.', fs=31)
 + result(r'\begin{aligned}&|G\rangle=\frac{1}{\sqrt{M}}\sum_{f(x)=1}|x\rangle,\qquad|B\rangle=\frac{1}{\sqrt{N-M}}\sum_{f(x)=0}|x\rangle\\&|s\rangle=\sin\theta\,|G\rangle+\cos\theta\,|B\rangle,\qquad\sin\theta=\sqrt{\frac{M}{N}}\end{aligned}', fs=36, st='margin:16px 0;padding:18px 30px')
 + box('Not a Bloch sphere', r'A two-dimensional <b>real</b> plane inside a $2^{n}$-dimensional complex space. Its vectors are not Bloch vectors; the half-angle rules of Chapter 4 do not apply.', kind='red', fs=28),
 r'Notes p. 127–128, the paragraph and the formula box “the plane the algorithm lives in”, with the text after it. [inv 5.52]', 128),

slide(S56, 'Derivation 5.6: where the starting state lies (1/2)',
 step(1, r'Split the uniform sum. Hadamards on all $n$ qubits give every string the amplitude $1/\sqrt N$. Sort the strings into marked and unmarked',
      r'|s\rangle=\frac{1}{\sqrt N}\sum_{x}|x\rangle=\frac{1}{\sqrt N}\sum_{f(x)=1}|x\rangle+\frac{1}{\sqrt N}\sum_{f(x)=0}|x\rangle', f=False, st='', fs=44)
 + step(2, r'Write each part with a unit vector. $|G\rangle$ divides the marked sum by $\sqrt M$, so that sum is $\sqrt M\,|G\rangle$. The same holds for $|B\rangle$ with $N-M$',
      r'|s\rangle=\sqrt{\frac{M}{N}}\,|G\rangle+\sqrt{\frac{N-M}{N}}\,|B\rangle', fs=46, st='margin-top:34px'),
 r'Notes p. 128, Derivation 5.6 “where the starting state lies in the plane” (steps 1 and 2). [inv 5.53]', 128),

slide(S56, 'Derivation 5.6: where the starting state lies (2/2)',
 step(3, r'Read the angle. A unit vector in a plane is $(\cos\theta,\sin\theta)$',
      r'\begin{aligned}\sin\theta&=\sqrt{\frac{M}{N}},\qquad\cos\theta=\sqrt{\frac{N-M}{N}}\\\sin^{2}\theta+\cos^{2}\theta&=1\end{aligned}', f=False, st='', fs=48)
 + chk(r'Check: measuring $|s\rangle$ at once finds a marked item with probability $\sin^{2}\theta=M/N$: the chance of a random guess', st='margin-top:40px'),
 r'Notes p. 128, Derivation 5.6 (step 3 and check). [inv 5.53]', 128),

slide(S56, 'One iteration is two reflections',
 grid('1fr 660px',
  col(li(r'The <b>phase oracle</b> $O_{f}=I-2|G\rangle\langle G|$ puts a minus sign on the marked terms: a reflection in the $|B\rangle$ axis.', f=False, fs=31),
      li(r'The <b>diffusion operator</b> $D=2|s\rangle\langle s|-I$ reflects in the starting vector.', fs=31),
      li(r'Two reflections of a plane, in lines an angle apart, compose to a rotation by <b>twice</b> that angle. Here the two lines are $\theta$ apart.', fs=31),
      li(r'The oracle takes the vector below the horizontal; the diffusion takes it back above, past where it started. The net turn is $2\theta$.', fs=31)),
  fig('geom', 640, 640, 640, 640, 'One Grover iteration in the plane of the marked and unmarked states'), gap=44, al='center'),
 r'Notes p. 128–129, the paragraph on the two reflections and the figure “One iteration”, drawn isotropically ($\theta=22^{\circ}$) so the angles are the real ones. [inv 5.54]', 129),

slide(S56, 'Inversion about the mean',
 li(r'Written in the computational basis, $D$ says: replace each amplitude by <b>twice the mean</b> of all the amplitudes, minus itself.', f=False)
 + li(r'That is the familiar “inversion about the mean”. It is the same operator in a different basis.')
 + grid('1fr 1fr',
     card('The reflection picture', [r'The one to <b>reason</b> with.']),
     card('The mean picture', [r'The one to <b>program</b>.']), gap=40, al='stretch', st='margin:26px 0')
 + box('What D is not', r'$D$ contains no information about $f$, so it is not counted as a query. It is still a circuit: its multiply-controlled phase needs a chain of Toffolis and their ancillas.', kind='red', fs=32),
 r'Notes p. 129, the paragraph on the diffusion operator in the computational basis. [inv 5.55]', 129),

slide(S56, 'Derivation 5.6: one iteration turns the state by 2θ (1/2)',
 step(1, r'The oracle reflects in the $B$ axis. $O_{f}$ signs the marked part. In the plane, the angle $\alpha$ becomes $-\alpha$',
      r'\cos\alpha\,|B\rangle+\sin\alpha\,|G\rangle\;\xrightarrow{\;O_{f}\;}\;\cos\alpha\,|B\rangle-\sin\alpha\,|G\rangle', f=False, st='', fs=44)
 + step(2, r'The diffusion reflects in the start. A reflection in a line at angle $\theta$ sends angle $\beta$ to $2\theta-\beta$. The two steps together add $2\theta$',
      r'\text{angle }-\alpha\;\xrightarrow{\;D\;}\;2\theta-(-\alpha)=\alpha+2\theta', fs=46, st='margin-top:34px'),
 r'Notes p. 129, Derivation 5.6 “one iteration turns the state by two theta” (steps 1 and 2). [inv 5.55]', 129),

slide(S56, 'Derivation 5.6: one iteration turns the state by 2θ (2/2)',
 step(3, r'Repeat $r$ times. The start sits at $\theta$, and each iteration adds the same $2\theta$',
      r'\theta\;\to\;3\theta\;\to\;5\theta\;\to\;\cdots\;\to\;(2r+1)\theta', f=False, st='', fs=48)
 + step(4, r'Write the diffusion in the computational basis. Use $D=2|s\rangle\langle s|-I$, where every entry of $|s\rangle$ is $1/\sqrt N$. Each amplitude is reflected about the mean $\bar{c}$',
      r'\left(D\,c\right)_{x}=2\cdot\frac{1}{\sqrt N}\sum_{y}\frac{1}{\sqrt N}c_{y}-c_{x}=2\bar{c}-c_{x}', fs=46, st='margin-top:34px'),
 r'Notes p. 129–130, Derivation 5.6 (steps 3 and 4). [inv 5.55]', 130),

slide(S56, 'The success probability, and where it peaks',
 li(r'After $r$ iterations the state is at $(2r+1)\theta$ from the $|B\rangle$ axis. The probability of reading a marked candidate is a sine squared and nothing else.', f=False)
 + result(r'\begin{aligned}&P_{\text{good}}(r)=\sin^{2}\!\big((2r+1)\theta\big)\\&r_{*}=\frac{\pi}{4\theta}-\frac12,\qquad r_{*}\approx\frac{\pi}{4}\sqrt{\frac{N}{M}}\ \text{ when }M\ll N\end{aligned}', fs=44, st='margin:26px 0;padding:24px 34px')
 + li(r'The square root arrives here, at the end. Each iteration adds a fixed angle $2\theta\approx2\sqrt{M/N}$, and a right angle has to be reached: the number of steps goes as $\sqrt{N/M}$.')
 + li(r'Nothing exponential ever happened. A small angle was added many times.'),
 r'Notes p. 130, the paragraph and the formula box “the success probability, and where it peaks”, with the text after it. [inv 5.56]', 130),

slide(S56, 'The curve keeps going',
 grid('780px 1fr',
  fig('iter', 760, 470, 760, 470, 'The success probability against the iteration count for N = 1024 and M = 1'),
  col(li(r'$N=1024$ candidates, one of them marked.', f=False),
      li(r'The probability rises to almost one at $r=25$ iterations ($0.9995$).'),
      li(r'It falls back to almost nothing at $r=50$ ($0.0002$).'),
      li(r'The curve is a sine squared, and it keeps going: past the peak, more iterations make it worse.')), gap=50, al='center'),
 r'Notes p. 130, the figure “The success probability against the iteration count”. [inv 5.57]', 130),

slide(S56, 'Example 5.8: eight candidates, two marked (1/2)',
 grid('520px 1fr',
  given(r'$N=8$ and $M=2$.', r'the angle, the best iteration count, and the success probability at it and at the next one.'),
  col(step(1, r'Find the angle. The marked fraction gives the sine of the starting angle',
           r'\sin\theta=\sqrt{\tfrac{2}{8}}=0.5\;\Longrightarrow\;\theta=30^{\circ}', f=False, st='', fs=44),
      step(2, r'Find the best count. Bring $(2r+1)\theta$ to a right angle',
           r'r_{*}=\frac{90^{\circ}}{2\theta}-\tfrac12=\tfrac{90}{60}-\tfrac12=1', fs=44, st='margin-top:30px'),
      step(3, r'Find the success probability. One iteration turns the state to $3\theta$: the answer is certain',
           r'P(1)=\sin^{2}(3\cdot30^{\circ})=\sin^{2}90^{\circ}=1', fs=44, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 130–131, Example 5.8 (given, find, steps 1–3). [inv 5.58]', 131),

slide(S56, 'Example 5.8: eight candidates, two marked (2/2)',
 chk(r'Check: a second iteration gives $P(2)=\sin^{2}(5\cdot30^{\circ})=\sin^{2}150^{\circ}=0.25$. That is exactly $P(0)=\sin^{2}30^{\circ}$, the probability before any iteration. Two iterations have undone the work of one')
 + err(r'Running a second iteration “to be safe”. It carries the state past $|G\rangle$ and drops the success probability from $1$ to $0.25$.'),
 r'Notes p. 131, Example 5.8 (check, common error). [inv 5.58]', 131),

slide(S56, 'Example 5.9: choosing the iteration count (1/2)',
 grid('520px 1fr',
  given(r'$N=64$ candidates, of which $M=4$ are marked.', r'the whole number of iterations nearest the first peak, and the success probability there.'),
  col(step(1, r'Find the angle. The marked fraction gives the sine of the starting angle',
           r'\sin\theta=\sqrt{\tfrac{4}{64}}=\tfrac14\;\Longrightarrow\;\theta\approx14.48^{\circ}', f=False, st='', fs=44),
      step(2, r'Find the optimum. This is $\pi/(4\theta)-\tfrac12$ in degrees: the count that brings $(2r+1)\theta$ to a right angle',
           r'r_{*}=\frac{90^{\circ}}{2\theta}-\tfrac12\approx\frac{90}{28.96}-0.5\approx2.61', fs=44, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 131, Example 5.9 (given, find, steps 1 and 2). Same data as site scene m5-iter-ex. [inv 5.59]', 131),

slide(S56, 'Example 5.9: choosing the iteration count (2/2)',
 step(3, r'Check the two whole numbers beside it. Three iterations overshoot the right angle a little and still do better than two',
      r'\begin{aligned}P(2)&=\sin^{2}5\theta\approx\sin^{2}72.4^{\circ}\approx0.908\\P(3)&=\sin^{2}7\theta\approx\sin^{2}101.3^{\circ}\approx0.961\end{aligned}', f=False, st='', fs=46)
 + grid('1fr 1fr',
     chk(r'Check: $P(3)>P(2)$, so three iterations is the answer. Both values are far above the $M/N=\tfrac{1}{16}$ of a random guess'),
     err(r'Rounding $r_{*}\approx2.61$ down to $2$ because “the formula gives $2$-something”. Round to the nearest whole number, and check both neighbours when in doubt.'), gap=50, al='center', st='margin-top:36px'),
 r'Notes p. 131, Example 5.9 (step 3, check, common error). [inv 5.59]', 131),

slide(S56, 'More iterations are not better',
 li(r'Past $r_{*}$ the rotation carries the vector beyond $|G\rangle$, and the success probability falls. At about $2r_{*}$ it is back where it started.', f=False)
 + li(r'Running “as many as the time allows” is worse than running the right number.')
 + li(r'It fails in a way that looks like a broken machine, a flat distribution over every outcome, produced by a perfect machine following a bad plan.')
 + box('When M is not known', r'The fix is not more iterations. It is a randomised schedule of iteration counts, or estimating $M$ first.', kind='red', st='margin-top:30px', fs=34),
 r'Notes p. 132, the box “More iterations are not better”. [inv 5.60]', 132),
]

# ---------------------------------------------------------------- part 5: end of 5.6, summary and credit
P5 = [
slide(S56, 'The result, against the five components',
 li(r'With one marked candidate among $N$, about $\tfrac{\pi}{4}\sqrt{N}$ queries find it; a classical search needs about $N/2$. No quantum algorithm in this model does better than order $\sqrt{N}$: the quadratic saving is optimal (stated here without proof).', f=False, fs=31)
 + grid('1fr 1fr 1fr',
     card('Input model', [r'It assumes query access to a reversible circuit for $f$. Records in a database must first be loaded into a quantum memory: at least $N$ operations, which destroys the saving.'], fs=28),
     card('Hardware model', [r'It assumes ideal qubits. $\sqrt{N}$ oracle calls, with their Toffolis and ancillas, need error correction, which multiplies the qubit count and the depth by a large factor.'], fs=28),
     card('Baseline', [r'It assumes the classical method must scan. Almost no real problem has so little structure: a sorted list is searched in $\log_{2}N$ steps and a hash table in one.'], fs=28), gap=30, al='stretch', st='margin-top:26px'),
 r'Notes p. 132, section 5.6, the subheading “The Grover speedup” (first paragraph and the three points). Optimality is stated in the notes without proof. [inv 5.61]', 132),

slide(S56, 'Example 5.10: queries and time point opposite ways (1/2)',
 grid('560px 1fr',
  given(r'$N=1024$ with one marked candidate, an oracle circuit taking $10\,\mu\text{s}$ per call, and a classical processor evaluating the same predicate in $10\,\text{ns}$.', r'the two query counts and the two runtimes.'),
  col(step(1, r'Count the queries. Grover needs about $\tfrac{\pi}{4}\sqrt N$ queries. A classical scan checks about half the list on average',
           r'\tfrac{\pi}{4}\sqrt{1024}\approx25,\qquad\tfrac{1024}{2}=512', f=False, st='', fs=44),
      step(2, r'Multiply by the time of one query. The query count saves about twenty times; the time goes the other way: the classical run is about fifty times faster',
           r'25\times10\,\mu\text{s}=250\,\mu\text{s},\qquad512\times10\,\text{ns}\approx5.1\,\mu\text{s}', fs=42, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 132, Example 5.10 (given, find, steps 1 and 2). [inv 5.62]', 132),

slide(S56, 'Example 5.10: queries and time point opposite ways (2/2)',
 grid('1fr 1fr',
  card('Queries', [r'$512/25\approx20$ times fewer for Grover.']),
  card('Time', [r'$250/5.12\approx50$ times shorter for the classical scan.']), gap=40, al='stretch')
 + chk(r'Check: both ratios are correct. The crossing point is the $N$ at which $\sqrt{N}$ slow queries beat $N$ fast ones; Example 5.11 finds that $N$', st='margin-top:34px')
 + err(r'Reporting the query saving as a speedup. A speedup is a ratio of times, and here the times point the other way.'),
 r'Notes p. 132, Example 5.10 (step 2, check, common error). [inv 5.62]', 132),

slide(S56, 'Example 5.11: where the speedup starts (1/2)',
 grid('520px 1fr',
  given(r'A quantum query takes $10\,\mu\text{s}$ and a classical one $10\,\text{ns}$, with one marked item.', r'the $N$ above which Grover finishes first.'),
  col(step(1, r'Write both times: the query count times the time of one query. The classical scan checks about half the list on average, for a marked item placed at random. The quantum count leaves out preparation, diffusion and readout',
           r'T_{Q}\approx\tfrac{\pi}{4}\sqrt N\cdot10\,\mu\text{s},\qquad T_{C}\approx\tfrac{N}{2}\cdot10\,\text{ns}', f=False, st='', fs=42),
      step(2, r'Set them equal. Write both times in nanoseconds. Divide both sides by $\sqrt N$ and by $5\,\text{ns}$',
           r'\begin{aligned}\tfrac{\pi}{4}\sqrt N\cdot10^{4}\,\text{ns}&=\tfrac{N}{2}\cdot10\,\text{ns}\\\sqrt N&=\frac{2\pi\cdot10^{4}}{4\cdot10}=500\pi\approx1571\end{aligned}', fs=42, st='margin-top:28px')), gap=50, al='center'),
 r'Notes p. 133, Example 5.11 (given, find, steps 1 and 2). Same data as site scene m5-claim-ex. [inv 5.63]', 133),

slide(S56, 'Example 5.11: where the speedup starts (2/2)',
 step(3, r'Find the size. Square the root. Above this size the Grover queries take less time',
      r'N\approx1571^{2}\approx2.5\times10^{6}', f=False, st='', fs=50)
 + grid('1fr 1fr',
     chk(r'Check: each tenfold slowdown of the quantum query moves the crossing a hundredfold further out, because $N$ grows as the square of the time ratio'),
     err(r'Comparing query counts and calling the quantum run faster. Below about $2.5$ million candidates these query times make the classical scan win.'), gap=50, al='center', st='margin-top:40px'),
 r'Notes p. 133, Example 5.11 (step 3, check, common error). [inv 5.63]', 133),

slide(S56, 'What the result does say, stated fairly',
 li(r'Take a problem with genuinely no structure, where the predicate is cheap to build as a reversible circuit and the data never has to be loaded.', f=False)
 + li(r'There a quantum computer needs <b>quadratically fewer</b> evaluations of that predicate, and this is optimal. That is a strong theorem.')
 + box('A theorem about a count', r'Turning it into a statement about running time needs all four of the other components to be stated.', kind='green', st='margin-top:30px', fs=36),
 r'Notes p. 133, the box “What the result does say, stated fairly”. [inv 5.64]', 133),

summary(S58, 'Summary (1/3)', 'Circuits, simulation, shots',
 li(r'A circuit is a program: prepare $|0\rangle^{\otimes n}$, apply gates from a fixed set, measure in the computational basis, repeat. Depth is layers, and the duration it sets must stay short against the coherence time; the gate count is a different number, only accidentally equal to it.', f=False, fs=32)
 + li(r'$q_{0}$ is the top wire, the last digit of the ket and the least significant bit of the index: the wire order and the ket digits run opposite ways.', fs=32)
 + li(r'An exact state vector costs $16\cdot2^{n}$ bytes and stops near thirty qubits; a circuit matrix costs $16\cdot4^{n}$ and stops much sooner.', fs=32)
 + li(r'A probability from $N$ shots carries $\sqrt{p(1-p)/N}$, which shrinks as $1/\sqrt N$. Device error does not shrink, so a large disagreement is never a reason for more shots.', fs=32),
 r'Notes p. 133–134, section 5.7, summary points 1–4. [inv 5.65]', 133),

summary(S58, 'Summary (2/3)', 'Compiling, logical qubits, teleportation',
 li(r'A measured control may be deferred to the end of a circuit; a gate on the measured wire may not cross the measurement. A compiler rewrites gates exactly and routes them at three CNOTs per SWAP, and two runs of it need not agree.', f=False, fs=32)
 + li(r'A logical qubit is an encoded block of physical data qubits and check ancillas. Syndromes guide corrections. Below the threshold, more distance can suppress logical error; the encoding and correction cycles expand both space and time.', fs=32)
 + li(r'Teleportation: $|\Psi\rangle=\tfrac12\sum_{m_{1}m_{0}}\left(X^{m_{1}}Z^{m_{0}}|\psi\rangle\right)_{2}\otimes|m_{1}m_{0}\rangle_{10}$, four branches of probability $\tfrac14$ for every input, so $\rho_{B}=I/2$ before Bob receives either classical bit. A network consumes one distributed pair and those two bits to move one state between nodes.', fs=32),
 r'Notes p. 134, section 5.7, summary points 5–7. [inv 5.65]', 134),

summary(S58, 'Summary (3/3)', 'Grover, the errors to avoid, and what comes next',
 li(r'Grover: $\sin\theta=\sqrt{M/N}$, one iteration is a rotation by $2\theta$, and $P(r)=\sin^{2}((2r+1)\theta)$ with $r_{*}=\tfrac{\pi}{4\theta}-\tfrac12$. Past the optimum the probability falls. Quadratic in queries, optimal in that model, and silent about time.', f=False, fs=30)
 + box('Four errors that cost a whole question', [r'Reporting a gate count where a depth was asked for. Reading a printed bit string in the wrong direction.', r'Saying that teleportation finished before the classical bits arrived. Running more Grover iterations than the optimum, which lowers the success probability.'], kind='red', st='margin-top:22px', fs=29)
 + box('What comes next', r'Chapter 6 keeps the oracle and the kickback and changes what is done between them: one mechanism, four algorithms, and the resource discipline of this chapter applied to each.', kind='green', st='margin-top:22px', fs=29),
 r'Notes p. 134, section 5.7, summary point 8, and the boxes “Four errors that cost a whole question” and “What comes next”. [inv 5.65, 5.66, 5.67]', 134),

f'''<section class="slide" data-p="">
 <div class="hd"><div class="crumb"><p>{CRUMB}</p><p class="eb">Credit</p></div><h2>About this course</h2>{RULE}</div>
 <div class="stage">
  <p class="lead" style="font-size:36px">This course is an adaptation. Its syllabus and the sequence of topics it teaches derive from <b>Quantum Computing Lectures</b> by Aleksandr Krasnok, <a href="https://github.com/AlexKrasnok/quantum-computing-lectures" class="url">github.com/AlexKrasnok/quantum-computing-lectures</a>, used under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Every scene, figure, laboratory and question here is written for this artifact.</p>
  <p class="lead" style="font-size:30px;margin-top:40px;color:#4E5370">Textbook anchors for this chapter: <b>NC 1.3.4</b>, <b>NC 1.3.5</b>, <b>NC 1.3.7</b>, <b>NC 2.2.8</b>, <b>NC 3.2.1</b>, <b>NC 4.2</b>, <b>NC 4.4</b>, <b>NC 4.5.3</b>, <b>NC 4.6</b>, <b>NC 6.1.1</b>, <b>NC 6.1.2</b>, <b>NC 6.1.3</b>, <b>NC 6.1.4</b>, <b>NC 6.6</b> and <b>NC 12.5</b> in Nielsen and Chuang, <i>Quantum Computation and Quantum Information</i>, tenth anniversary edition.</p>
 </div>
 <aside>The credit line the licence requires, unchanged, and the NC anchors of Chapter 5.</aside>
</section>
''',
]

PARTS = [P1, P2, P3, P4, P5]
