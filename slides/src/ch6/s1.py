"""Part 1 of the Ch. 6 deck: cover, contents, the chapter opening, 6.1 and 6.2 (notes pp. 135-139)."""
from common6 import *

COVER = '''<section class="slide cover" data-p="">
 <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">
  <div>
   <p class="cv-eb">EE 5XX &nbsp;•&nbsp; Quantum Computing</p>
   <svg width="200" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 52px"><rect width="200" height="8" fill="#C8102E"/></svg>
   <p class="cv-ch">CHAPTER 6</p>
   <p class="cv-t" style="margin-top:18px">Quantum<br>Algorithms</p>
  </div>
  <p class="bignum">6</p>
 </div>
 <div class="cv-band"><p><b>Dr. Huseyin Ugur Yildiz</b> &nbsp;·&nbsp; Lecture notes, Chapter 6 &nbsp;·&nbsp; Module 6 of the course site</p></div>
 <aside>Cover of the Chapter 6 deck.</aside>
</section>
'''

CONTENTS = f'''<section class="slide" data-p="">
 <div class="hd"><div class="crumb"><p>{CRUMB}</p><p class="eb">Contents</p></div><h2>What this chapter covers</h2>{RULE}</div>
 <div class="stage">
  <div class="toc" style="display:grid;grid-template-columns:1fr 1fr;gap:0 70px">
   <div><p><b>6.1</b>The query model and complexity classes</p><p><b>6.2</b>Phase kickback</p><p><b>6.3</b>Deutsch and Deutsch–Jozsa</p><p><b>6.4</b>The quantum Fourier transform</p><p><b>6.5</b>Phase estimation</p></div>
   <div><p><b>6.6</b>Order finding</p><p><b>6.7</b>Factoring and period finding</p><p><b>6.8</b>Summary</p></div>
  </div>
 </div>
 <aside>The eight sections of Chapter 6, in the order of the notes.</aside>
</section>
'''

P1 = [COVER, CONTENTS,

slide(S60, 'What an algorithm has to arrange',
 li(r'A quantum computer does <b>not</b> try every answer at once.', f=False)
 + li(r'It holds many amplitudes, and a measurement returns <b>one</b> string of bits.')
 + li(r'An algorithm gains something only if it makes the amplitudes of the answers it does <b>not</b> want <b>cancel</b>, before that measurement.')
 + box('This chapter', r'Four ways of arranging exactly that. All four are the same arrangement.', kind='green', st='margin-top:34px', fs=36),
 r'Notes p. 137, the chapter opening (first paragraph). [inv 6.1]', 135),

slide(S60, 'One mechanism: phase kickback',
 li(r'An operation is written to change one register.', f=False)
 + li(r'It is applied instead to a register already prepared in a state that the operation <b>cannot move</b>.')
 + li(r'So the only thing it can do is write a <b>phase</b> onto the register that controlled it. This is <b>phase kickback</b>.')
 + grid('1fr 1fr 1fr 1fr',
     card('Deutsch', [r'one bit of a function']), card('Deutsch–Jozsa', [r'a global property of a table']),
     card('Phase estimation', [r'the phase of an eigenvalue']), card('Order finding', [r'the order inside Shor’s algorithm']), gap=28, al='stretch', st='margin-top:26px')
 + p(r'What differs between them: which question is written into the phase, and which transform makes the wrong answers cancel afterwards.', fs=32, st='margin-top:24px'),
 r'Notes p. 137, the chapter opening (second paragraph). [inv 6.1]', 135),

slide(S60, 'The superposition is free, and worth nothing on its own',
 box('The sentence every section here answers',
     [r'Preparing a superposition of $2^{n}$ inputs is one layer of Hadamards. It is free.',
      r'On its own it is worth nothing: a measurement of that state returns a uniformly random string, which is what a coin does.',
      r'Every gain in this chapter comes from the <b>interference after the query</b>, never from the superposition before it.'], kind='red', f=False, fs=36),
 r'Notes p. 137, the box “The sentence every section here answers”. [inv 6.2]', 135),

opener('6.1', S61, ['The query model', 'Three costs', 'Where the saving pays', 'P, BPP, BQP, NP'],
 'What one query counts, what it leaves out, and the four complexity classes.', 135),

slide(S61, 'The query model',
 grid('1fr 760px',
  col(li(r'The algorithm is given a <b>black box</b> that computes an unknown function $f$.', f=False),
      li(r'It is charged one <b>query</b> each time it uses the box, whatever is inside.'),
      li(r'The exclusive-or in the second register makes the box <b>reversible</b>. Chapter 4 built exactly this embedding.'),
      li(r'The model can be reasoned about: how many queries are needed to force the answer can be <b>proved</b>.')),
  col(result(r'U_{f}\,|x\rangle|y\rangle=|x\rangle\,|y\oplus f(x)\rangle', fs=48, st='padding:30px 30px'),
      p('the oracle, and what one query means', fs=28, cls='ann', st='margin-top:12px')), gap=50, al='center'),
 r'Notes p. 137, section 6.1 (first paragraph) and the formula box “the oracle, and what one query means”. [inv 6.3, 6.4]', 135),

slide(S61, 'What the query model hides on purpose',
 li(r'Building $U_{f}$ as a real circuit costs gates. Those gates are <b>not counted</b>.', f=False)
 + li(r'If the function is a lookup and not a formula, loading the data into the box is <b>not counted</b>.')
 + li(r'Error correction is <b>not counted</b>.')
 + box('One cost of three', r'A query separation (a gap in query counts) is a theorem about <b>one</b> of the three costs on the next slide.', kind='red', st='margin-top:34px', fs=36),
 r'Notes p. 137, the text after the formula box “the oracle, and what one query means”. [inv 6.4]', 135),

slide(S61, 'Three costs, and they are not interchangeable',
 table(['Cost', 'What it counts'],
       [[r'<b>Query count</b>', r'how many times the box is opened'],
        [r'<b>Gate count</b>', r'what it cost to build the box and everything around it'],
        [r'<b>End-to-end cost</b>', r'both of those, plus input preparation, fault tolerance, measurement and classical post-processing']], fs=32)
 + li(r'An algorithm that needs $25$ queries where a classical method needs $512$ improves the <b>query count</b> by a factor of about twenty.', st='margin-top:30px', fs=32)
 + li(r'If one quantum query is a circuit of $4000$ gates and one classical evaluation is $30$ operations, the <b>gate count</b> is about <b>six times worse</b>.', fs=32),
 r'Notes p. 137, section 6.1 (the paragraph on three costs). Example 6.1 explains these numbers. [inv 6.3]', 136),

slide(S61, 'Example 6.1: where the query saving pays (1/2)',
 grid('600px 1fr',
  given(r'A search over $N$ items with one marked. The quantum method needs $\tfrac{\pi}{4}\sqrt N$ queries at $4000$ gates each. The classical scan needs $N/2$ queries at $30$ operations each.', r'the $N$ above which the quantum method does less work.'),
  col(step(1, r'Write both totals. Total work is the number of queries times the work in one query, for each method',
           r'\begin{aligned}W_{Q}&=\tfrac{\pi}{4}\sqrt N\cdot4000\approx3142\sqrt N\\W_{C}&=\tfrac{N}{2}\cdot30=15N\end{aligned}', f=False, st='', fs=40),
      step(2, r'Set them equal. Divide both sides by $15\sqrt N$, then square',
           r'\begin{aligned}\tfrac{\pi}{4}\cdot4000\sqrt N&=15N\\\sqrt N&=\frac{1000\pi}{15}\approx209.4\\N&\approx4.4\times10^{4}\end{aligned}', fs=40, st='margin-top:30px')), gap=50, al='center'),
 r'Notes p. 138, Example 6.1 (given, find, steps 1 and 2). Same data as site scene m6-query-ex. [inv 6.5]', 136),

slide(S61, 'Example 6.1: where the query saving pays (2/2)',
 step(3, r'Check below the crossing. Below the crossing the classical scan does less work. These are the numbers of the three-cost slide',
      r'\begin{aligned}N=1024:\quad W_{Q}&\approx3142\times32\approx1.0\times10^{5}\\W_{C}&=15\times1024\approx1.5\times10^{4}\end{aligned}', f=False, st='', fs=46)
 + grid('1fr 1fr',
     chk(r'Check: the ratio at $N=1024$ is about $6.5$, the “six times worse” of the three-cost slide'),
     err(r'Comparing query counts alone. At $N=1024$, $25$ queries against $512$ looks like a win, but one quantum query here costs more than $100$ times the work of a classical one.'), gap=50, al='center', st='margin-top:40px'),
 r'Notes p. 138, Example 6.1 (step 3, check, common error). [inv 6.5]', 136),

slide(S61, 'The size of an input, and four complexity classes',
 grid('1fr 1fr',
  col(li(r'A <b>decision problem</b> asks a yes-or-no question. Its size is the number of bits the input is written in.', f=False, fs=31),
      li(r'The number $N$ has about $\log_{2}N$ bits.', fs=31),
      li(r'So an algorithm that runs in time $N$ is <b>exponential</b> in the size of its input, not linear. This one point decides most of the arguments in this subject.', fs=31)),
  table(['Class', 'Decision problems that…'],
        [[r'<b>P</b>', r'an ordinary algorithm settles in polynomial time'],
         [r'<b>BPP</b>', r'the same, for an algorithm allowed to toss coins and be wrong with probability below one third'],
         [r'<b>BQP</b>', r'the same, for a quantum algorithm with the same allowance'],
         [r'<b>NP</b>', r'have yes answers with a certificate that can be checked quickly; this says nothing about finding it']], fs=29), gap=50, al='center'),
 r'Notes p. 137, section 6.1 (the paragraph on decision problems and the list of the four classes). [inv 6.3]', 136),

slide(S61, 'What is known, and what is not',
 grid('1fr 1fr',
  card('Known', [r'$\mathrm{P}\subseteq\mathrm{BPP}\subseteq\mathrm{BQP}$ and $\mathrm{P}\subseteq\mathrm{NP}$. (An <b>NP-complete</b> problem is in NP, and every NP problem reduces to it in polynomial time.)',
                 r'Factoring is in NP and in BQP, and is <b>not</b> known to be NP-complete.']),
  card('Open', [r'Whether $\mathrm{NP}\subseteq\mathrm{BQP}$ is open.',
                r'No efficient quantum algorithm is known for any NP-complete problem.']), gap=40, al='stretch')
 + li(r'Grover gives a square root on the search, and a square root of an exponential is still an exponential.', st='margin-top:30px')
 + box('Why factoring', r'Because factoring is not known to be NP-complete, it can have the structure that the rest of this chapter exploits.', kind='red', st='margin-top:24px', fs=32),
 r'Notes p. 139, the box “What is known, and what is not”. The inclusions are stated without proof, as in the notes. [inv 6.6]', 137),

opener('6.2', S62, ['The kickback identity', 'A phase from an eigenstate', 'What the last Hadamards are for'],
 'How a query writes its answer as a sign, and why the sign is useful only after interference.', 137),

slide(S62, 'Choose the target the flip cannot move',
 li(r'The oracle writes $f(x)$ into the second register by <b>flipping</b> it, and a flip is the gate $X$.', f=False)
 + li(r'So prepare the second register in the one state that $X$ turns into <b>minus itself</b>.')
 + li(r'When $f(x)=0$ nothing happens. When $f(x)=1$ the flip happens and gives a minus sign. Both cases are one line:')
 + result(r'X\,|{-}\rangle=-\,|{-}\rangle,\qquad U_{f}\,|x\rangle|{-}\rangle=(-1)^{f(x)}\,|x\rangle|{-}\rangle', fs=48, st='margin-top:30px')
 + p('phase kickback', fs=28, cls='ann', st='margin-top:10px'),
 r'Notes p. 139, section 6.2 (first paragraph) and the formula box “phase kickback”. [inv 6.7, 6.8]', 137),

slide(S62, 'The sign belongs to the first register',
 grid('1fr 820px',
  col(li(r'The second register never changes. It can be prepared once and then ignored.', f=False, fs=31),
      li(r'The value of $f$ is now a <b>relative phase</b> among the terms of the first register. Chapter 1: a relative phase is observable, through interference and through nothing else.', fs=31),
      li(r'The gate was written on the second register, but the sign multiplies a term of the <b>whole</b> state.', fs=31),
      li(r'The second factor is the same $|{-}\rangle$ in every term, so the sign can only make a difference <b>between the terms of the first</b>.', fs=31)),
  col(fig('kick', 800, 300, 800, 300, 'The oracle on x and minus, minus on the top wire; the target comes out unchanged'),
      p(r'The oracle acts. The target wire comes out exactly as it went in, and the answer is a sign on the query wire. Nothing was measured and nothing was copied.', fs=27, cls='ann', st='margin-top:10px')), gap=44, al='center'),
 r'Notes p. 139–140, the text after the formula box “phase kickback” and the figure of the oracle on $|x\rangle|{-}\rangle$, redrawn with the target $|{-}\rangle$, the last factor, on the top wire. [inv 6.8, 6.10]', 138),

slide(S62, 'Derivation 6.2: phase kickback (1/2)',
 step(1, r'Apply the oracle to each term. Write $|{-}\rangle=(|0\rangle-|1\rangle)/\sqrt2$ and use $U_{f}|x\rangle|y\rangle=|x\rangle|y\oplus f(x)\rangle$ on each of its two terms',
      r'U_{f}\,|x\rangle|{-}\rangle=|x\rangle\,\frac{|f(x)\rangle-|1\oplus f(x)\rangle}{\sqrt2}', f=False, st='', fs=46)
 + step(2, r'Take the two cases. When $f(x)=1$ the two terms change places, and that changes the sign of the difference',
      r'\begin{aligned}f(x)=0:&\quad\frac{|0\rangle-|1\rangle}{\sqrt2}=|{-}\rangle\\f(x)=1:&\quad\frac{|1\rangle-|0\rangle}{\sqrt2}=-|{-}\rangle\end{aligned}', fs=46, st='margin-top:36px'),
 r'Notes p. 139–140, Derivation 6.2 “phase kickback” (steps 1 and 2). [inv 6.9]', 137),

slide(S62, 'Derivation 6.2: phase kickback (2/2)',
 step(3, r'Write one formula, then a superposition. The target factor is the same in every term, so it stays a separate factor',
      r'\begin{aligned}U_{f}\,|x\rangle|{-}\rangle&=(-1)^{f(x)}\,|x\rangle|{-}\rangle\\U_{f}\sum_{x}c_{x}|x\rangle|{-}\rangle&=\Big(\sum_{x}(-1)^{f(x)}c_{x}|x\rangle\Big)|{-}\rangle\end{aligned}', f=False, st='', fs=48)
 + box('Relative or global', r'The phase is relative only when two terms of the superposition have different values of $f(x)$. Otherwise it is a global phase, and it cannot be seen.', st='margin-top:40px', fs=34),
 r'Notes p. 139, Derivation 6.2 “phase kickback” (step 3). [inv 6.9]', 138),

slide(S62, 'The general form: any unitary, any eigenstate',
 grid('1fr 900px',
  col(li(r'The argument used only one fact: the target was an <b>eigenstate</b> of the operation. It never used that the operation was a bit flip.', f=False, fs=31),
      li(r'Replace $X$ by any unitary $U$, and $|{-}\rangle$ by an eigenstate $|u\rangle$. A general phase takes the place of the sign.', fs=31),
      li(r'A unitary has eigenvalues of modulus one, so they are pure phases and can always be written $e^{2\pi i\varphi}$.', fs=31)),
  col(fig('eigen', 880, 300, 880, 300, 'A controlled U: u on the top wire, the plus control below'),
      result(r'\begin{aligned}&U\,|u\rangle=e^{2\pi i\varphi}\,|u\rangle\\&\mathrm{c}U\,\tfrac{1}{\sqrt2}\big(|0\rangle+|1\rangle\big)|u\rangle=\tfrac{1}{\sqrt2}\big(|0\rangle+e^{2\pi i\varphi}|1\rangle\big)|u\rangle\end{aligned}', fs=38, st='margin-top:16px;padding:18px 20px'),
      p('the general form', fs=28, cls='ann', st='margin-top:8px')), gap=40, al='center'),
 r'Notes p. 140, the paragraph before the formula box “the general form”, and the box. The figure redraws the controlled gate that the box describes, with the target $|u\rangle$, the last factor, on the top wire. [inv 6.11]', 138),

slide(S62, 'One eigenphase is sampled, not the spectrum',
 li(r'The number wanted is now a <b>relative phase on one qubit</b>. That is the one kind of number this course can read.', f=False)
 + li(r'Suppose the target register holds a superposition $\sum_{k}c_{k}|u_{k}\rangle$ and not a single eigenstate.')
 + li(r'Then the phase-estimation procedure (section 6.5) returns an estimate of $\varphi_{k}$ with probability $|c_{k}|^{2}$. It <b>samples one eigenphase</b>; it does not list the spectrum.')
 + grid('1fr 1fr',
     card('Elsewhere in the chapter', [r'This sampling is a <b>limitation</b>.']),
     card('In order finding', [r'This sampling is the <b>whole mechanism</b> (section 6.6).']), gap=40, al='stretch', st='margin-top:30px'),
 r'Notes p. 140, the text after the formula box “the general form”. [inv 6.11]', 138),

slide(S62, 'Derivation 6.2: phase kickback from an eigenstate (1/2)',
 step(1, r'Let the control act term by term. The controlled gate does nothing to the term with control $0$, and applies $U$ to the term with control $1$',
      r'\mathrm{c}U\,\tfrac{1}{\sqrt2}\big(|0\rangle+|1\rangle\big)|u\rangle=\tfrac{1}{\sqrt2}\big(|0\rangle|u\rangle+|1\rangle\,U|u\rangle\big)', f=False, st='', fs=46)
 + step(2, r'Use the eigenvalue. $U|u\rangle$ is $|u\rangle$ times a number, so $|u\rangle$ is a common factor of both terms and comes out',
      r'\begin{aligned}&=\tfrac{1}{\sqrt2}\big(|0\rangle|u\rangle+e^{2\pi i\varphi}|1\rangle|u\rangle\big)\\&=\tfrac{1}{\sqrt2}\big(|0\rangle+e^{2\pi i\varphi}|1\rangle\big)\otimes|u\rangle\end{aligned}', fs=46, st='margin-top:36px'),
 r'Notes p. 140, Derivation 6.2 “phase kickback from an eigenstate” (steps 1 and 2). [inv 6.12]', 138),

slide(S62, 'Derivation 6.2: phase kickback from an eigenstate (2/2)',
 step(3, r'Read the phase with a Hadamard. Apply $H$ to the control and use $|1+e^{i\alpha}|^{2}=2+2\cos\alpha=4\cos^{2}(\alpha/2)$',
      r'\begin{aligned}H:\quad&\tfrac12\big(1+e^{2\pi i\varphi}\big)|0\rangle+\tfrac12\big(1-e^{2\pi i\varphi}\big)|1\rangle\\P(0)&=\tfrac14\left|1+e^{2\pi i\varphi}\right|^{2}=\cos^{2}(\pi\varphi)\end{aligned}', f=False, st='', fs=46)
 + chk(r'Check: for $\varphi=\tfrac18$, $P(0)=\cos^{2}22.5^{\circ}\approx0.854$', st='margin-top:44px'),
 r'Notes p. 140–141, Derivation 6.2 “phase kickback from an eigenstate” (step 3 and check). [inv 6.12]', 139),

slide(S62, 'A query on a superposition, measured at once, is a coin toss',
 li(r'One layer of Hadamards on $n$ qubits produces every input at once. One query produces every output at once.', f=False)
 + li(r'Measure at that point: every amplitude has the same modulus, so every string is equally likely. A uniformly random $x$ comes out.')
 + li(r'The signs are the whole content of what the query returned, and they are <b>invisible</b> in this basis.')
 + box('The cost of that run', r'One query, and the result is a coin toss.', kind='red', st='margin-top:34px', fs=36),
 r'Notes p. 141, section 6.2 (the paragraph before the formula box “what the last layer of Hadamards is for”). [inv 6.13]', 139),

slide(S62, 'What the last layer of Hadamards is for',
 result(r'\langle 0^{n}|\,H^{\otimes n}\Big(\tfrac{1}{2^{n/2}}\textstyle\sum_{x}(-1)^{f(x)}|x\rangle\Big)=\frac{1}{2^{n}}\sum_{x}(-1)^{f(x)}', fs=48, f=False)
 + li(r'That single number is what the algorithm is for. It is not one value of $f$. It is a <b>global property of the whole table</b>, and it arrives because the unwanted terms cancel.', st='margin-top:34px')
 + li(r'An algorithm has to make the amplitudes of every answer it does not want cancel, and it has to do that <b>before</b> anything is measured.')
 + li(r'The readout returns $n$ bits, never $2^{n}$ numbers. A design that needs to see many amplitudes has already failed.'),
 r'Notes p. 141, the formula box “what the last layer of Hadamards is for” and the text after it. [inv 6.13]', 139),

slide(S62, '“It computes all the values in parallel” is true and useless',
 grid('1fr 1fr',
  card('True', [r'The superposition really does contain all $2^{n}$ values.']),
  card('Useless', [r'The only way to look at it is to measure it.', r'A measurement of a state with $2^{n}$ equal amplitudes is a random number generator.']), gap=40, al='stretch')
 + box('The question to ask', r'Never how many values are held. Always: which arrangement of phases lets one number survive the sum.', kind='red', st='margin-top:34px', fs=36),
 r'Notes p. 141, the box ““It computes all the values in parallel” is true and useless”. [inv 6.14]', 139),
]
