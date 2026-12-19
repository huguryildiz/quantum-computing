/* Course notes — Chapter 2.

   The reading edition of the artifact's chapter 2. It says the same things in
   the same order and is not a transcript: a scene builds in reveal steps and a
   page does not. Each derivation and worked example of a scene appears here as
   a numbered list of steps, with the same intermediate lines and numbers. */
(function(){
const P=PLOT, C=P.COL;
const ax=o=>P.Axes(Object.assign({w:700,h:230,pad:{l:58,r:22,t:24,b:40},xtarget:6,ytarget:4},o));

/* One state, three instruments. The bars are computed from the state, so the
   three groups are three predictions rather than three drawings. */
function threebases(){
  const th=Math.PI/3, ph=0;
  const rx=Math.sin(th)*Math.cos(ph), ry=Math.sin(th)*Math.sin(ph), rz=Math.cos(th);
  const a=ax({w:700,h:250,xr:[-0.7,5.8],yr:[0,1.12],
    ylabel:'\\text{probability}',pad:{l:58,r:22,t:24,b:56},
    xticksOverride:[],ytarget:4});
  const bar=(n,v,f,l)=>{ a.rect(n-0.26,0,n+0.26,v,{fill:f});
    a.poly([[n-0.26,v],[n+0.26,v]],{color:l,width:2.2}); };
  bar(0,(1+rz)/2,C.dec.in,C.in);   bar(1,(1-rz)/2,C.dec.in,C.in);
  bar(2,(1+rx)/2,C.dec.mid,C.mid); bar(3,(1-rx)/2,C.dec.mid,C.mid);
  bar(4,(1+ry)/2,C.dec.out,C.out); bar(5,(1-ry)/2,C.dec.out,C.out);
  [['0',0],['1',1],['+',2],['-',3],['+i',4],['-i',5]].forEach(([t,k])=>
    a.note(k,0,t,{fs:12,color:C.muted,anchor:'middle',dy:24}));
  [['Z',0.5,C.in],['X',2.5,C.mid],['Y',4.5,C.out]].forEach(([t,x,col])=>
    a.note(x,0,t,{fs:14,color:col,anchor:'middle',dy:46,tex:true}));
  return a.svg();
}

/* The outcomes of a qubit observable, and the mean of many readings. The
   instrument returns one of the two stems and never the dashed line. */
function expectation(){
  const p0=0.7;
  const a=ax({w:420,h:290,xr:[-1.6,1.6],yr:[0,0.95],
    xlabel:'\\text{outcome}',ylabel:'\\text{probability}',
    pad:{l:58,r:22,t:24,b:44},xtarget:4,ytarget:4});
  a.stem([[-1,1-p0],[1,p0]],{color:C.in,r:5});
  a.vline(2*p0-1,{color:C.err,width:1.6,dash:'4 4'});
  a.note(2*p0-1,0.86,'\\langle A\\rangle',{fs:13,color:C.err,dx:8,tex:true});
  return a.svg();
}

/* The mean and the spread of Z over a family of states. At the two ends the
   state is an eigenstate; between them the mean is a number no instrument
   ever returns. */
function variance(){
  const a=ax({w:420,h:290,xr:[0,Math.PI],yr:[-1.15,1.15],
    xlabel:'\\theta',ylabel:'\\text{value}',
    pad:{l:56,r:22,t:24,b:44},xtarget:4,ytarget:5});
  a.curve(t=>Math.cos(t),{color:C.in,width:2.2});
  a.curve(t=>Math.abs(Math.sin(t)),{color:C.err,width:2.0,dash:'5 4'});
  a.note(2.45,-0.6,'\\langle Z\\rangle',{fs:13,color:C.in,tex:true});
  a.note(1.18,1.02,'\\Delta Z',{fs:13,color:C.err,tex:true});
  return a.svg();
}

/* A superposition of two energy eigenstates, watched in a basis that mixes
   them. Every component is stationary and the sum is not. */
function beat(){
  const a=ax({w:700,h:230,xr:[0,4*Math.PI],yr:[0,1.12],
    xlabel:'\\omega t',ylabel:'P(+)',
    pad:{l:58,r:22,t:24,b:42},xtarget:5,ytarget:4});
  a.curve(t=>Math.cos(t/2)**2,{color:C.in,width:2.2});
  a.hline(0.5,{color:C.muted,width:1.1,dash:'4 4'});
  return a.svg();
}

/* The axis a drive turns the qubit about, for four detunings at one drive
   strength. Isotropic, because the tilt of the axis is the quantity. */
function driveaxis(){
  /* 348 px over an x span of 2.90 and 240 px over a y span of 2.00: both
     120 px to the unit. */
  const a=ax({w:400,h:300,xr:[-0.45,2.45],yr:[-0.35,1.65],
    pad:{l:30,r:22,t:30,b:30},xticksOverride:[],yticksOverride:[],
    grid:false,zeroAxes:true,arrows:true});
  [[1,0,'\\Omega_{x}'],[0,1,'\\Delta']].forEach(([x,y,t])=>{
    a.poly([[0,0],[x,y]],{color:C.grid,width:1.3,dash:'4 4'});
    a.note(x,y,t,{fs:13,color:C.muted,dx:x>0?8:10,dy:y>0?-6:22,tex:true});
  });
  [4,1,0.5,0].forEach((d,i)=>{
    const ang=Math.atan(d), col=[C.err,C.h,C.out,C.mid][i];
    a.poly([[0,0],[Math.cos(ang)*1.15,Math.sin(ang)*1.15]],{color:col,width:2.2});
    a.point(Math.cos(ang)*1.15,Math.sin(ang)*1.15,{color:col,r:4});
  });
  a.note(1.20,0.14,'\\text{on resonance}',{fs:12,color:C.mid,tex:true});
  a.note(0.30,1.44,'\\text{far detuned}',{fs:12,color:C.err,tex:true});
  return a.svg();
}

/* The standard error of an estimated probability against the shot count, on
   decade axes. The slope is minus one half: that is the square root, drawn. */
function shots(){
  const a=ax({w:400,h:300,xr:[1,7],yr:[-4,-0.5],
    xlabel:'\\log_{10} N',ylabel:'\\log_{10}\\mathrm{SE}',
    pad:{l:60,r:22,t:24,b:44},xtarget:4,ytarget:4});
  a.curve(k=>Math.log10(0.5)-k/2,{color:C.err,width:2.2});
  a.curve(k=>Math.log10(Math.sqrt(0.09))-k/2,{color:C.in,width:2.0,dash:'5 4'});
  a.note(2.4,Math.log10(0.5)-1.2,'p=\\tfrac12',{fs:12,color:C.err,dy:-12,tex:true});
  a.note(4.4,Math.log10(Math.sqrt(0.09))-2.2,'p=0.1',{fs:12,color:C.in,dy:40,tex:true});
  return a.svg();
}

window.C2 = [

{t:'page'},

{t:'h1', num:'2', text:'States, measurement and dynamics'},

{t:'p', lead:true, text:'Chapter 1 built a language and nothing in it could have been argued with. This chapter adds the four statements that connect that language to a laboratory. They are postulates: they are not derived from anything, they are what experiment has found to hold, and everything after them follows.'},

{t:'p', text:'Two of the four were already used. The <b>state</b> postulate says a pure state is a normalised vector, with two vectors differing by a global phase describing the same physical state; the <b>composition</b> postulate says two systems combine by the tensor product. This chapter is about the other two: how a state evolves, and what happens when it is read.'},

{t:'box', kind:'ok', hd:'Evolution and measurement', html:'<b>Evolution.</b> A closed system evolves by a unitary operator, and that operator is $e^{-iHt}$, the exponential of $-it$ times a Hermitian $H$: $|\\psi(t)\\rangle=e^{-iHt}|\\psi(0)\\rangle$. <b>Measurement.</b> A measurement returns one outcome, with a probability fixed by the state, and it can leave the state changed; an eigenstate of the measured observable is left as it was. Everything in this chapter is one of those two.'},

/* ---- 2.1 ---- */
{t:'h2', num:'2.1', text:'The Born rule'},

{t:'p', text:'An amplitude is not observable. The rule that turns one into something a laboratory can count is the only bridge in the subject between the mathematics and an experiment, and it is one line. Measure in an orthonormal basis $\\{|n\\rangle\\}$; the probability of outcome $n$ is the squared modulus of the coefficient.'},

{t:'eqbox', cap:'the Born rule', tex:'p(n) = \\left|\\langle n|\\psi\\rangle\\right|^{2}',
 after:'The coefficients of chapter 1 now have a name: <b>probability amplitudes</b>. That the probabilities add to one is a theorem rather than a second postulate, and the derivation below proves it. Normalisation was the bookkeeping; this is what it was bookkeeping for.'},

{t:'ex', hd:'Derivation 2.1 · Born probabilities are a distribution', rows:[
 ['Step 1 · Each probability is a squared modulus','A squared modulus is real and never negative, so the rule always gives a number a probability can be. $$p(n)=\\left|\\langle n|\\psi\\rangle\\right|^{2}=\\langle n|\\psi\\rangle^{*}\\langle n|\\psi\\rangle\\ge0$$'],
 ['Step 2 · Add them up','Write $\\langle n|\\psi\\rangle^{*}$ as $\\langle\\psi|n\\rangle$. The sum in the bracket is the resolution of the identity from chapter 1, and the state is normalised. $$\\begin{aligned}\\sum_{n}p(n)&=\\sum_{n}\\langle\\psi|n\\rangle\\langle n|\\psi\\rangle\\\\&=\\langle\\psi|\\Big(\\sum_{n}|n\\rangle\\langle n|\\Big)|\\psi\\rangle=\\langle\\psi|\\psi\\rangle=1\\end{aligned}$$'],
 ['Step 3 · A phase on one amplitude','The two phase factors cancel. So $3|0\\rangle+4i|1\\rangle$ and $3|0\\rangle+4|1\\rangle$, each over $5$, give the same $\\tfrac{9}{25}$ and $\\tfrac{16}{25}$ in this basis. $$\\left|e^{i\\varphi}c_{n}\\right|^{2}=\\left(e^{-i\\varphi}c_{n}^{*}\\right)\\left(e^{i\\varphi}c_{n}\\right)=|c_{n}|^{2}$$']]},

{t:'box', kind:'err', hd:'The modulus, not the square', html:'$p(n)$ is $|c_{n}|^{2}$ and never $c_{n}^{2}$. For $c=4i/5$ the square is $-16/25$, a negative probability. Squaring the coefficient instead of its modulus is the commonest first error in the subject, and a negative or complex probability almost always comes from this mistake, though other algebra slips can give one too.'},

{t:'ex', hd:'Example 2.1 · Born probabilities', rows:[
 ['Given','$|\\psi\\rangle=\\tfrac{1}{\\sqrt6}\\left(|0\\rangle+(1+2i)|1\\rangle\\right)$, measured in the computational basis.'],
 ['Find','$p(0)$ and $p(1)$.'],
 ['Step 1 · Read off the amplitudes','In the computational basis the amplitudes are the entries of the column. $$c_{0}=\\langle 0|\\psi\\rangle=\\tfrac{1}{\\sqrt6},\\qquad c_{1}=\\langle 1|\\psi\\rangle=\\tfrac{1+2i}{\\sqrt6}$$'],
 ['Step 2 · Square the moduli','Multiply each amplitude by its conjugate. The cross terms $\\pm2i$ cancel. $$\\begin{aligned}p(0)&=\\tfrac16\\\\p(1)&=\\tfrac{(1-2i)(1+2i)}{6}=\\tfrac{1+4}{6}=\\tfrac56\\end{aligned}$$'],
 ['Check','$p(0)+p(1)=\\tfrac16+\\tfrac56=1$. The sum is one because the state was normalised: $1+5=6$ under the root.'],
 ['Common error','Squaring the amplitude instead of its modulus: $(1+2i)^{2}=-3+4i$, which is not even a real number. Always use $|c|^{2}=c^{*}c$.']]},

{t:'p', text:'Two things in this course are both called "changing the basis" and they are not the same. A <b>passive change of coordinates</b> rewrites the same state and the same operator in a different orthonormal basis, and every physical prediction is unchanged. <b>Choosing what to measure</b> is a different matter: an instrument whose projectors are fixed by the $X$ eigenstates is a different instrument from one whose projectors are fixed by the $Z$ eigenstates, and it can return a different distribution from the same state.'},

{t:'eqbox', cap:'passive coordinates against an active transformation', tex:['|\\psi\\rangle^{\\prime}=V^{\\dagger}|\\psi\\rangle, \\qquad A^{\\prime}=V^{\\dagger}AV, \\qquad \\langle\\psi|A|\\psi\\rangle=\\langle\\psi^{\\prime}|A^{\\prime}|\\psi^{\\prime}\\rangle', '|\\psi\\rangle\\longmapsto U|\\psi\\rangle \\qquad \\text{with the coordinates and } A \\text{ fixed}'],
 after:'The first line changes only the numbers used to describe the same state and observable, so every prediction is invariant. The second is active: a gate or physical evolution moves the state, and its probabilities generally change. Choosing a new measurement basis changes the projectors of the apparatus and is a third operation.'},

{t:'fig', svg:threebases, cap:'The state of Example 2.2, read by three different instruments. The three groups are the eigenbases of $Z$, $X$ and $Y$, and the bars are computed from the state itself. Nothing about the state changed between them; the apparatus did.'},

{t:'ex', hd:'Example 2.2 · one state, three bases', rows:[
 ['Given','$|\\psi\\rangle=\\tfrac12\\left(\\sqrt3\\,|0\\rangle+|1\\rangle\\right)$, measured in $Z$, in $X$ and in $Y$.'],
 ['Find','The outcome probabilities in each basis, and which measurement gives the most certain answer.'],
 ['Step 1 · The Z basis','In $Z$ the amplitudes are the entries of the column. $$p(0)=\\left|\\tfrac{\\sqrt3}{2}\\right|^{2}=\\tfrac34,\\qquad p(1)=\\left|\\tfrac12\\right|^{2}=\\tfrac14$$'],
 ['Step 2 · The X basis','Take the inner product with $|+\\rangle=(|0\\rangle+|1\\rangle)/\\sqrt2$, then square. The other outcome has $p(-)=\\tfrac{2-\\sqrt3}{4}\\approx0.067$. $$\\begin{aligned}\\langle +|\\psi\\rangle&=\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{\\sqrt3+1}{2}\\\\p(+)&=\\tfrac{(\\sqrt3+1)^{2}}{8}=\\tfrac{4+2\\sqrt3}{8}=\\tfrac{2+\\sqrt3}{4}\\approx0.933\\end{aligned}$$'],
 ['Step 3 · The Y basis','The bra of $|{+}i\\rangle=(|0\\rangle+i|1\\rangle)/\\sqrt2$ carries $-i$. The state has no imaginary part, so in $Y$ it is a coin. $$\\langle {+}i|\\psi\\rangle=\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{\\sqrt3-i}{2},\\qquad p({+}i)=\\tfrac{3+1}{8}=\\tfrac12$$'],
 ['Check','In each basis the two probabilities add to one. The most certain answer comes from $X$: $0.933$, against $0.75$ in $Z$ and $0.5$ in $Y$.'],
 ['Common error','Mixing probabilities instead of amplitudes: $\\tfrac34\\cdot\\tfrac12+\\tfrac14\\cdot\\tfrac12=\\tfrac12$ for $p(+)$. That drops the cross term. Add the amplitudes first, then square.']]},

{t:'box', kind:'warn', hd:'And what a change of basis costs', html:'Real hardware measures in one basis only, almost always the computational one. Measuring $X$ means applying a gate that rotates the $X$ eigenstates onto the computational ones and then measuring as usual. A change of measurement basis therefore costs a gate, that gate has an error, and a scheme that needs many bases pays for each of them.'},

{t:'p', text:'Chapter 1 said that an overlap of zero means two states are perfectly distinguishable. The argument is short. If $\\langle a|b\\rangle=0$, measure with $P_{a}=|a\\rangle\\langle a|$ and $I-P_{a}$: on $|a\\rangle$ the first outcome is certain, and on $|b\\rangle$ it has probability $|\\langle a|b\\rangle|^{2}=0$. If they are not orthogonal, no measurement tells them apart with certainty from one copy. When each is sent half the time, the best guess succeeds with probability $\\tfrac12(1+\\sin\\theta)$, where $\\cos\\theta=|\\langle a|b\\rangle|$, and the derivation below shows where that comes from for two real states.'},

{t:'ex', hd:'Derivation 2.1 · the best guess between two states', rows:[
 ['Step 1 · Place the basis symmetrically','The two states $|a\\rangle$ and $|b\\rangle$ are real and $\\theta$ apart, and each is sent half the time. The two measurement vectors are $\\pi/2$ apart. Share the leftover angle $\\tfrac{\\pi}{2}-\\theta$ equally between the two sides, and read $m_{a}$ as "guess $a$". $$|m_{a}\\rangle\\perp|m_{b}\\rangle,\\qquad\\angle(a,m_{a})=\\angle(b,m_{b})=\\tfrac12\\left(\\tfrac{\\pi}{2}-\\theta\\right)$$'],
 ['Step 2 · The chance of a right guess','For real unit vectors the overlap is the cosine of the angle between them, and the two terms are equal. $$p_{\\text{correct}}=\\tfrac12\\left|\\langle m_{a}|a\\rangle\\right|^{2}+\\tfrac12\\left|\\langle m_{b}|b\\rangle\\right|^{2}=\\cos^{2}\\!\\left(\\tfrac{\\pi}{4}-\\tfrac{\\theta}{2}\\right)$$'],
 ['Step 3 · Use the double-angle rule','Use $\\cos^{2}u=\\tfrac12(1+\\cos2u)$ and $\\cos(\\pi/2-\\theta)=\\sin\\theta$. At $\\theta=\\pi/4$ this is $\\tfrac12\\left(1+\\tfrac{\\sqrt2}{2}\\right)\\approx0.854$; at $\\theta=\\pi/2$ it is $1$; at $\\theta=0$ it is $\\tfrac12$, a blind guess. $$p_{\\text{correct}}=\\tfrac12\\left(1+\\cos\\left(\\tfrac{\\pi}{2}-\\theta\\right)\\right)=\\tfrac12(1+\\sin\\theta)$$'],
 ['Step 4 · Why the symmetric choice is best','Put the basis at angle $u$ beyond $|a\\rangle$ and $c-u$ beyond $|b\\rangle$, with $c=\\tfrac{\\pi}{2}-\\theta$. The chance of a right guess is then largest at $u=c/2$, which is the symmetric choice of Step 1. $$p_{\\text{correct}}(u)=\\tfrac12+\\tfrac12\\cos c\\,\\cos(2u-c)$$']]},

/* ---- 2.2 ---- */
{t:'h2', num:'2.2', text:'Projective measurement'},

{t:'p', text:'The Born rule was written for an orthonormal basis. The general form replaces the basis vectors by the projectors of the spectral decomposition, and says the same thing wherever both apply.'},

{t:'eqbox', cap:'a projective measurement', tex:['p(a) = \\langle\\psi|P_{a}|\\psi\\rangle', 'P_{j}P_{k}=\\delta_{jk}P_{k}, \\qquad \\sum_{a}P_{a}=I'],
 after:'The two conditions are not decoration. Orthogonality makes the outcomes exclusive, and completeness, with positivity, makes the probabilities a distribution that adds to one. Drop completeness and the probabilities need not add to one. More generally, positive effects that add up to the identity give a distribution even when they are not orthogonal projectors, as the POVM below shows. When every projector has rank one this reduces to $p(a)=|\\langle a|\\psi\\rangle|^{2}$. The new case is a repeated eigenvalue, whose projector has higher rank: the instrument then reports a number and cannot tell apart the states inside that eigenspace.'},

{t:'ex', hd:'Derivation 2.2 · projector probabilities are a distribution', rows:[
 ['Step 1 · Each probability is a squared length','A projector is Hermitian and squares to itself, so $P_{a}=P_{a}^{\\dagger}P_{a}$. A squared length is never negative. $$p(a)=\\langle\\psi|P_{a}|\\psi\\rangle=\\langle\\psi|P_{a}^{\\dagger}P_{a}|\\psi\\rangle=\\left\\|P_{a}|\\psi\\rangle\\right\\|^{2}\\ge0$$'],
 ['Step 2 · The probabilities add to one','Move the sum inside the sandwich, then use completeness. $$\\sum_{a}p(a)=\\langle\\psi|\\Big(\\sum_{a}P_{a}\\Big)|\\psi\\rangle=\\langle\\psi|I|\\psi\\rangle=1$$'],
 ['Step 3 · Rank one gives the Born rule','Put in a projector onto one basis vector. For the state of Example 2.3 below, the rank-two projector gives $p(+1)=\\tfrac23$, the rank-one projector gives $p(-1)=\\left|\\tfrac{1}{\\sqrt3}\\right|^{2}=\\tfrac13$, and the two add to one. $$P_{n}=|n\\rangle\\langle n|\\;\\Longrightarrow\\;p(n)=\\langle\\psi|n\\rangle\\langle n|\\psi\\rangle=\\left|\\langle n|\\psi\\rangle\\right|^{2}$$']]},

{t:'p', text:'A measurement also changes the state. Given the outcome $a$, what is left is the projected state, put back to length one.'},

{t:'eqbox', cap:'the update rule', tex:'|\\psi_{a}\\rangle = \\frac{P_{a}|\\psi\\rangle}{\\sqrt{p(a)}}',
 after:'The division is the renormalisation chapter 1 deliberately did not do: a projector shortens a state, and the squared length it removes, $1-\\|P_{a}|\\psi\\rangle\\|^{2}$, is the probability of the other outcomes. Measure the same observable again immediately and $P_{a}|\\psi_{a}\\rangle=|\\psi_{a}\\rangle$, so the same reading comes back with certainty. That is what makes a reading mean something, and it is what the word <b>projective</b> names.'},

{t:'ex', hd:'Example 2.3 · a degenerate reading', rows:[
 ['Given','$A=\\operatorname{diag}(1,1,-1)$ is measured on $|\\psi\\rangle=\\tfrac{1}{\\sqrt3}\\left(|0\\rangle+|1\\rangle+|2\\rangle\\right)$, and the reading is $+1$.'],
 ['Find','The probability of that reading and the state afterwards.'],
 ['Step 1 · Project','The projector keeps the parts along $|0\\rangle$ and $|1\\rangle$ and removes the part along $|2\\rangle$. $$P_{+1}|\\psi\\rangle=\\left(|0\\rangle\\langle 0|+|1\\rangle\\langle 1|\\right)|\\psi\\rangle=\\tfrac{1}{\\sqrt3}\\left(|0\\rangle+|1\\rangle\\right)$$'],
 ['Step 2 · Renormalise','The probability is the squared length of the projected state. Divide by its square root: $\\tfrac{1}{\\sqrt3}\\big/\\sqrt{\\tfrac23}=\\tfrac{1}{\\sqrt2}$. $$\\begin{aligned}p(+1)&=\\left\\|P_{+1}|\\psi\\rangle\\right\\|^{2}=\\tfrac23\\\\|\\psi_{+1}\\rangle&=\\frac{\\tfrac{1}{\\sqrt3}\\left(|0\\rangle+|1\\rangle\\right)}{\\sqrt{2/3}}=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle+|1\\rangle\\right)\\end{aligned}$$'],
 ['Step 3 · Check with a repeat','The new state lies inside the eigenspace, so a second reading gives $+1$ with certainty. $$\\langle\\psi_{+1}|P_{+1}|\\psi_{+1}\\rangle=\\tfrac12+\\tfrac12=1$$'],
 ['Check','The two readings have $p(+1)=\\tfrac23$ and $p(-1)=\\tfrac13$, which add to one.'],
 ['Common error','Collapsing to one eigenvector, say $|0\\rangle$. The reading $+1$ does not tell $|0\\rangle$ from $|1\\rangle$, so the projector keeps both, with their relative phase.']]},

{t:'ex', hd:'Example 2.4 · three measurements in a row', rows:[
 ['Given','A qubit in $|0\\rangle$. Measure $Z$, then $X$, then $Z$ again.'],
 ['Find','The probability that the third reading agrees with the first.'],
 ['Step 1 · The first Z reading','The state is the $+1$ eigenstate of $Z$, so the reading is $+1$ with certainty and the state stays $|0\\rangle$. $$p_{1}(+1)=|\\langle0|0\\rangle|^{2}=1$$'],
 ['Step 2 · The X reading','Each $X$ outcome has probability one half. The update rule leaves $|+\\rangle$ or $|-\\rangle$. $$p_{2}(\\pm)=|\\langle\\pm|0\\rangle|^{2}=\\tfrac12$$'],
 ['Step 3 · The second Z reading','From either $|+\\rangle$ or $|-\\rangle$ the reading $+1$ has probability one half. Add over the two branches of Step 2. $$p(\\text{agree})=\\tfrac12\\cdot|\\langle0|+\\rangle|^{2}+\\tfrac12\\cdot|\\langle0|-\\rangle|^{2}=\\tfrac12\\cdot\\tfrac12+\\tfrac12\\cdot\\tfrac12=\\tfrac12$$'],
 ['Check','Omit the middle measurement and the answer is one, because an immediate repeat is certain. The difference is entirely $[Z,X]\\ne0$, and no noise was added anywhere in the story.'],
 ['Common error','Thinking that the middle reading only "looks" at the qubit. It changes the state to $|\\pm\\rangle$, and that change is what lowers the answer from $1$ to $\\tfrac12$.']]},

{t:'p', text:'A projective measurement is not the most general one an apparatus can perform. The general form keeps only what is needed for the probabilities to be a distribution: a set of positive operators called <b>effects</b> that add to the identity, with $p(m)=\\langle\\psi|E_{m}|\\psi\\rangle$. Projectors are the special case. Effects need not be orthogonal and there need not be as many of them as the space has dimensions.'},

{t:'eqbox', cap:'a POVM gives probabilities and an instrument gives the state', tex:['E_m=\\sum_{\\alpha}M_{m\\alpha}^{\\dagger}M_{m\\alpha}, \\qquad p(m)=\\operatorname{Tr}(\\rho E_m)', '\\rho_m=\\frac{\\sum_{\\alpha}M_{m\\alpha}\\rho M_{m\\alpha}^{\\dagger}}{p(m)}'],
 after:'Here $\\rho$ is the density operator of chapter 3. For a pure state $\\rho=|\\psi\\rangle\\langle\\psi|$, and $\\operatorname{Tr}(\\rho E_m)=\\langle\\psi|E_m|\\psi\\rangle$, the form of the paragraph above. The effects alone do not determine the conditional state. Two devices can have the same POVM and disturb the system differently because their instruments differ. A projective measurement is the special case $M_m=P_m$.'},

{t:'ex', hd:'Example 2.5 · a readout that sometimes lies', rows:[
 ['Given','A symmetric assignment error $\\epsilon$: $E_{0}=(1-\\epsilon)|0\\rangle\\langle0|+\\epsilon|1\\rangle\\langle1|$ and $E_{1}=I-E_{0}$. For the numbers, $\\epsilon=0.05$ and a measured frequency $p_{\\text{rep}}=0.77$.'],
 ['Find','What the instrument reports for a state with true $p(0)=q$, and the true $q$ behind the measured $0.77$.'],
 ['Step 1 · Sandwich the effect','$E_{0}$ is a weighted sum of the two projectors, so the sandwich is the same weighted sum of the two Born probabilities $q$ and $1-q$. The result is a straight line in $q$ of slope $1-2\\epsilon$. $$\\begin{aligned}p_{\\text{rep}}(0)&=\\langle\\psi|E_{0}|\\psi\\rangle=(1-\\epsilon)\\left|\\langle 0|\\psi\\rangle\\right|^{2}+\\epsilon\\left|\\langle 1|\\psi\\rangle\\right|^{2}\\\\&=(1-\\epsilon)q+\\epsilon(1-q)=\\epsilon+(1-2\\epsilon)q\\end{aligned}$$'],
 ['Step 2 · Solve for the true value','Collect the terms in $q$, then divide. This needs $\\epsilon\\ne\\tfrac12$: at $\\tfrac12$ the readout carries no information. $$q=\\frac{p_{\\text{rep}}-\\epsilon}{1-2\\epsilon}$$'],
 ['Step 3 · Correct a measured number','Put in the two numbers. The sampling error bar on $0.77$ is also divided by $0.9$, so it grows by about $11\\%$. $$\\epsilon=0.05,\\;p_{\\text{rep}}=0.77:\\qquad q=\\frac{0.77-0.05}{0.9}=0.8$$'],
 ['Check','$E_{0}=\\operatorname{diag}(1-\\epsilon,\\epsilon)$ and $E_{1}=\\operatorname{diag}(\\epsilon,1-\\epsilon)$ have no negative eigenvalue and add to $I$, so they form a POVM. Neither squares to itself unless $\\epsilon$ is $0$ or $1$. At $\\epsilon=0$ the line is $q$; at $\\epsilon=\\tfrac12$ it is $\\tfrac12$ whatever $q$ is, and the instrument has stopped reporting anything about the state.'],
 ['Common error','Reporting the measured $0.77$ as the probability. The readout error biases it by $0.03$ below the true $0.8$, and more shots do not remove that bias.']]},

{t:'box', kind:'warn', hd:'Inverting the calibration is not free', html:'That line can be inverted to recover $q$, which is what readout-error mitigation does. Dividing by $1-2\\epsilon$ removes the bias and multiplies the statistical error by $1/(1-2\\epsilon)$. The correction is exact in expectation and noisier in practice, and a report that gives the corrected number without the widened error bar has not reported the measurement it made.'},

/* ---- 2.3 ---- */
{t:'h2', num:'2.3', text:'Observables'},

{t:'p', text:'An observable is a Hermitian operator, its eigenvalues are the numbers an instrument can report, and its projectors say how often. The average of many readings is one sandwich, and that it agrees with the average is a calculation rather than a definition: expand $A$ spectrally and use the Born rule on each term.'},

{t:'eqbox', cap:'expectation and variance', tex:['\\langle A\\rangle = \\langle\\psi|A|\\psi\\rangle = \\sum_{a} a\\,p(a)', '\\operatorname{Var}(A) = \\langle A^{2}\\rangle - \\langle A\\rangle^{2}'],
 after:'Note which operator is squared where: $\\langle A^{2}\\rangle$ squares the matrix before the sandwich, and $\\langle A\\rangle^{2}$ squares the number afterwards. Their difference is the whole quantity. For any Pauli, $A^{2}=I$, so $\\operatorname{Var}(A)=1-\\langle A\\rangle^{2}$ and no second sandwich is needed.'},

{t:'ex', hd:'Derivation 2.3 · the sandwich is the mean', rows:[
 ['Step 1 · Insert the spectral form','Write $A$ as eigenvalues times projectors, then pull the numbers $a$ out of the sandwich. What is left is the probability of each reading. $$\\begin{aligned}\\langle\\psi|A|\\psi\\rangle&=\\langle\\psi|\\Big(\\sum_{a}a\\,P_{a}\\Big)|\\psi\\rangle\\\\&=\\sum_{a}a\\,\\langle\\psi|P_{a}|\\psi\\rangle=\\sum_{a}a\\,p(a)\\end{aligned}$$'],
 ['Step 2 · Show that it is real','Conjugating a sandwich takes the adjoint of the middle. For a Hermitian $A$ that changes nothing, so the number equals its own conjugate. $$\\langle\\psi|A|\\psi\\rangle^{*}=\\langle\\psi|A^{\\dagger}|\\psi\\rangle=\\langle\\psi|A|\\psi\\rangle$$'],
 ['Step 3 · Check both routes','Take $|\\psi\\rangle=\\tfrac{1}{\\sqrt5}(2|0\\rangle+|1\\rangle)$. Then $X|\\psi\\rangle=\\tfrac{1}{\\sqrt5}(1,2)$, and $p(\\pm)=\\tfrac{(2\\pm1)^{2}}{10}$. $$\\begin{aligned}\\text{matrix: }\\langle X\\rangle&=\\tfrac15\\begin{bmatrix}2&1\\end{bmatrix}\\begin{bmatrix}1\\\\2\\end{bmatrix}=\\tfrac45\\\\\\text{probabilities: }\\langle X\\rangle&=\\tfrac{9}{10}-\\tfrac{1}{10}=\\tfrac45\\end{aligned}$$']]},

{t:'figrow', n:2, items:[
 {svg:expectation, cap:'A qubit observable with outcomes $-1$ and $+1$, and the mean of many readings. The instrument returns one of the two stems and never the dashed line; the dashed line is where the stems balance.'},
 {svg:variance, cap:'The mean and the spread of $Z$ over the family $\\cos(\\theta/2)|0\\rangle+\\sin(\\theta/2)|1\\rangle$. At the two ends the state is an eigenstate: the spread is zero and the mean is the eigenvalue.'}]},

{t:'ex', hd:'Example 2.6 · a spread computed two ways', rows:[
 ['Given','$|\\psi\\rangle=\\tfrac{1}{\\sqrt5}\\left(2|0\\rangle+|1\\rangle\\right)$, on which $\\langle X\\rangle=\\tfrac45$ (Derivation 2.3).'],
 ['Find','$\\operatorname{Var}(X)$ and $\\Delta X$.'],
 ['Step 1 · The two averages','$X^{2}=I$, and the sandwich of $I$ is the squared length of the state. $$\\langle X^{2}\\rangle=\\langle I\\rangle=1,\\qquad\\langle X\\rangle^{2}=\\left(\\tfrac45\\right)^{2}=\\tfrac{16}{25}$$'],
 ['Step 2 · Subtract and take the root','The standard deviation has the same units as the readings. $$\\operatorname{Var}(X)=1-\\tfrac{16}{25}=\\tfrac{9}{25},\\qquad\\Delta X=\\tfrac35$$'],
 ['Step 3 · Check from the distribution','Weight the squared distance of each reading from the mean by $p(+)=\\tfrac{9}{10}$ and $p(-)=\\tfrac{1}{10}$. $$\\begin{aligned}\\operatorname{Var}(X)&=\\left(1-\\tfrac45\\right)^{2}\\cdot\\tfrac{9}{10}+\\left(-1-\\tfrac45\\right)^{2}\\cdot\\tfrac{1}{10}\\\\&=\\tfrac{9}{250}+\\tfrac{81}{250}=\\tfrac{9}{25}\\end{aligned}$$'],
 ['Check','The two routes agree, and the variance is between $0$ and $1$, as it must be for readings of $\\pm1$.'],
 ['Common error','Writing $\\langle X^{2}\\rangle=\\langle X\\rangle^{2}=\\tfrac{16}{25}$. Then the variance is zero, which would mean every reading is the same. Square the matrix first: $X^{2}=I$.']]},

{t:'box', kind:'err', hd:'An expectation value is not a reading', html:'An instrument measuring $Z$ returns $+1$ or $-1$. It never returns $0.6$, and no single shot ever will. $\\langle Z\\rangle=0.6$ is a statement about a long run of identically prepared systems, and reporting it without the shot count and the error bar is reporting a number nobody measured. The spread vanishes exactly on the eigenstates: $\\Delta A=0$ if and only if $A|\\psi\\rangle=a|\\psi\\rangle$.'},

/* ---- 2.4 ---- */
{t:'h2', num:'2.4', text:'Compatibility and uncertainty'},

{t:'p', text:'Two observables are both sharp on one state when that state is an eigenvector of both. They share a whole eigenbasis, so that both are sharp on every state of it, exactly when a test that needs no eigenvectors is passed: the commutator $[A,B]=AB-BA$ vanishes. One direction is immediate, since diagonal matrices commute; the other is the theorem, and it holds for Hermitian operators in finite dimensions.'},

{t:'ex', hd:'Derivation 2.4 · a shared eigenbasis means the commutator vanishes', rows:[
 ['Step 1 · Write both in the shared basis','If every $|k\\rangle$ is an eigenvector of both, both operators are diagonal in that basis. $$A=\\sum_{k}a_{k}|k\\rangle\\langle k|,\\qquad B=\\sum_{k}b_{k}|k\\rangle\\langle k|$$'],
 ['Step 2 · Multiply in both orders','$\\langle j|k\\rangle=\\delta_{jk}$ keeps only $j=k$. The numbers $a_{k}b_{k}$ do not care about order, so $[A,B]=0$. $$AB=\\sum_{j,k}a_{j}b_{k}|j\\rangle\\langle j|k\\rangle\\langle k|=\\sum_{k}a_{k}b_{k}|k\\rangle\\langle k|=BA$$'],
 ['Step 3 · Apply it to X and Z','If $|\\psi\\rangle$ were an eigenvector of both, $[X,Z]|\\psi\\rangle$ would be zero. But it equals $-2iY|\\psi\\rangle$, and $Y^{2}=I$ means $Y|\\psi\\rangle\\ne0$. So no state gives both readings with certainty. $$[X,Z]=-2iY\\ne0\\;\\Longrightarrow\\;\\text{no common eigenvector}$$']]},

{t:'p', text:'The commutator does more than answer yes or no. It bounds how sharp two readings can be at once, on any state at all. The proof is the Cauchy–Schwarz inequality of chapter 1, applied to the two shifted operators $A-\\langle A\\rangle I$ and $B-\\langle B\\rangle I$.'},

{t:'eqbox', cap:'the Robertson relation', tex:'\\Delta A \\,\\Delta B \\;\\ge\\; \\tfrac12\\left|\\langle [A,B]\\rangle\\right|',
 after:'For $X$ and $Z$ the commutator is $-2iY$, so the bound is $\\left|\\langle Y\\rangle\\right|$ — a number that depends on the state. On $|0\\rangle$ it is zero and the relation says nothing, correctly, since $\\Delta Z=0$ there makes the left side zero too. On $|{+}i\\rangle$ it is one, and the product of the two spreads is also one: the relation is saturated: on this state the product equals the bound.'},

{t:'ex', hd:'Derivation 2.4 · the Robertson relation', rows:[
 ['Step 1 · Two shifted vectors','Shift each operator by its mean and apply it to the state. The two vectors need not be normalised, and either can be zero. $A-\\langle A\\rangle$ is Hermitian, so $\\langle f|f\\rangle=\\langle(A-\\langle A\\rangle)^{2}\\rangle=\\langle A^{2}\\rangle-\\langle A\\rangle^{2}$. $$\\begin{aligned}|f\\rangle&=(A-\\langle A\\rangle)|\\psi\\rangle,\\quad|g\\rangle=(B-\\langle B\\rangle)|\\psi\\rangle\\\\\\langle f|f\\rangle&=\\operatorname{Var}(A),\\quad\\langle g|g\\rangle=\\operatorname{Var}(B)\\end{aligned}$$'],
 ['Step 2 · Cauchy-Schwarz, then keep the imaginary part','For any complex number, $|z|^{2}=(\\operatorname{Re}z)^{2}+(\\operatorname{Im}z)^{2}\\ge(\\operatorname{Im}z)^{2}$. $\\langle g|f\\rangle$ is the conjugate of $\\langle f|g\\rangle$, so their difference is $2i\\operatorname{Im}\\langle f|g\\rangle$. $$\\begin{aligned}\\operatorname{Var}(A)\\operatorname{Var}(B)&\\ge\\left|\\langle f|g\\rangle\\right|^{2}\\ge\\left(\\operatorname{Im}\\langle f|g\\rangle\\right)^{2}\\\\&=\\tfrac14\\left|\\langle f|g\\rangle-\\langle g|f\\rangle\\right|^{2}\\end{aligned}$$'],
 ['Step 3 · The difference is the commutator','Multiply out both products. Every term that contains a number $\\langle A\\rangle$ or $\\langle B\\rangle$ appears in both and cancels. $$\\begin{aligned}\\langle f|g\\rangle-\\langle g|f\\rangle&=\\langle\\psi|(A-\\langle A\\rangle)(B-\\langle B\\rangle)-(B-\\langle B\\rangle)(A-\\langle A\\rangle)|\\psi\\rangle\\\\&=\\langle[A,B]\\rangle\\end{aligned}$$'],
 ['Step 4 · Take the square root','Both sides of Step 2 are not negative, so the square root keeps the inequality. $$\\Delta A\\,\\Delta B\\ge\\tfrac12\\left|\\langle[A,B]\\rangle\\right|$$']]},

{t:'ex', hd:'Example 2.7 · checking the bound', rows:[
 ['Given','$|\\psi\\rangle=\\tfrac12\\left(\\sqrt3\\,|0\\rangle+e^{i\\pi/4}|1\\rangle\\right)$ and the pair $X$, $Z$, with $[X,Z]=-2iY$.'],
 ['Find','The bound $\\tfrac12|\\langle[X,Z]\\rangle|=|\\langle Y\\rangle|$ and the product $\\Delta X\\,\\Delta Z$.'],
 ['Step 1 · The three means','For $\\alpha|0\\rangle+\\beta|1\\rangle$ the sandwiches of $X$ and $Y$ come from the cross term $\\alpha^{*}\\beta$. Use $e^{i\\pi/4}=(1+i)/\\sqrt2$. $$\\begin{aligned}\\alpha^{*}\\beta&=\\tfrac{\\sqrt3}{4}e^{i\\pi/4}=\\tfrac{\\sqrt6}{8}(1+i)\\\\\\langle X\\rangle&=2\\operatorname{Re}(\\alpha^{*}\\beta)=\\tfrac{\\sqrt6}{4},\\quad\\langle Y\\rangle=2\\operatorname{Im}(\\alpha^{*}\\beta)=\\tfrac{\\sqrt6}{4}\\\\\\langle Z\\rangle&=\\tfrac34-\\tfrac14=\\tfrac12\\end{aligned}$$'],
 ['Step 2 · The two spreads','Every Pauli squares to $I$, so $\\operatorname{Var}=1-\\langle\\cdot\\rangle^{2}$. $$\\Delta X=\\sqrt{1-\\tfrac{6}{16}}=\\tfrac{\\sqrt{10}}{4},\\qquad\\Delta Z=\\sqrt{1-\\tfrac14}=\\tfrac{\\sqrt3}{2}$$'],
 ['Step 3 · Compare','Multiply the two spreads and set the product beside the bound. The relation holds with room to spare. $$\\Delta X\\,\\Delta Z=\\tfrac{\\sqrt{30}}{8}\\approx0.685\\;\\ge\\;|\\langle Y\\rangle|=\\tfrac{\\sqrt6}{4}\\approx0.612$$'],
 ['Check','For a pure qubit state the squared product exceeds the squared bound by exactly $\\langle X\\rangle^{2}\\langle Z\\rangle^{2}$. Here that is $\\tfrac{6}{16}\\cdot\\tfrac14=\\tfrac{3}{32}$, and indeed $\\tfrac{30}{64}-\\tfrac{6}{16}=\\tfrac{3}{32}$.'],
 ['Common error','Dropping the $\\tfrac12$: the bound then reads $|\\langle -2iY\\rangle|=2|\\langle Y\\rangle|\\approx1.22$, which is larger than the product, and the relation seems to fail.']]},

{t:'box', kind:'err', hd:'It is not about clumsy instruments', html:'The relation says nothing about disturbing a system by looking at it. $\\Delta A$ is the spread of the readings of $A$ over many runs of <b>one</b> preparation, and $\\Delta B$ the same for $B$ over a separate set of runs of the same preparation. No single experiment measures both, and none has to: the claim is about two distributions. For position and momentum, $[x,p]=i\\hbar I$ gives the constant $\\hbar/2$; the qubit case, where the bound moves with the state, is the general one and the constant is the accident.'},

/* ---- 2.5 ---- */
{t:'h2', num:'2.5', text:'The Pauli algebra'},

{t:'p', text:'Three matrices carry almost all of the one-qubit course. Each is Hermitian, so each is an observable; each is also unitary, so each is a gate. Every Hermitian matrix whose square is $I$ is both, the Hadamard among them; the Paulis are the three that matter here, and that is why they appear on both sides of every calculation here.'},

{t:'table', head:['Observable','$+1$ eigenstate','$-1$ eigenstate'], rows:[
 ['$X=\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix}$','$|+\\rangle=\\tfrac{1}{\\sqrt2}(1,1)$','$|-\\rangle=\\tfrac{1}{\\sqrt2}(1,-1)$'],
 ['$Y=\\begin{bmatrix}0&-i\\\\i&0\\end{bmatrix}$','$|{+}i\\rangle=\\tfrac{1}{\\sqrt2}(1,i)$','$|{-}i\\rangle=\\tfrac{1}{\\sqrt2}(1,-i)$'],
 ['$Z=\\begin{bmatrix}1&0\\\\0&-1\\end{bmatrix}$','$|0\\rangle=(1,0)$','$|1\\rangle=(0,1)$']]},

{t:'p', text:'Each squares to the identity and each is traceless, and those two facts force the eigenvalues: $+1$ and $-1$, one of each.'},

{t:'ex', hd:'Derivation 2.5 · the eigenvalues of a Pauli operator', rows:[
 ['Step 1 · Square the eigenvalue equation','Apply $\\sigma$ twice. Since $\\sigma^{2}=I$ and $|v\\rangle\\ne0$, $\\lambda^{2}=1$. $$\\sigma|v\\rangle=\\lambda|v\\rangle\\;\\Longrightarrow\\;|v\\rangle=\\sigma^{2}|v\\rangle=\\lambda^{2}|v\\rangle\\;\\Longrightarrow\\;\\lambda=\\pm1$$'],
 ['Step 2 · The trace picks one of each','The trace is the sum of the eigenvalues. Two values from $\\pm1$ that add to zero must be one $+1$ and one $-1$. $$\\lambda_{1}+\\lambda_{2}=\\operatorname{tr}\\sigma=0\\;\\Longrightarrow\\;\\{\\lambda_{1},\\lambda_{2}\\}=\\{+1,-1\\}$$'],
 ['Step 3 · Check an eigenvector of Y','So $|{+}i\\rangle=(|0\\rangle+i|1\\rangle)/\\sqrt2$ has eigenvalue $+1$. The same product for $(1,-i)$ gives $(-1,i)$, which is $-1$ times it. $$Y\\begin{bmatrix}1\\\\i\\end{bmatrix}=\\begin{bmatrix}0&-i\\\\i&0\\end{bmatrix}\\begin{bmatrix}1\\\\i\\end{bmatrix}=\\begin{bmatrix}-i\\cdot i\\\\i\\end{bmatrix}=\\begin{bmatrix}1\\\\i\\end{bmatrix}$$']]},

{t:'p', text:'Multiplying two of them never needs a matrix.'},

{t:'eqbox', cap:'the Pauli product rule', tex:['\\sigma_{i}\\sigma_{j} = \\delta_{ij}\\,I + i\\sum_{k}\\varepsilon_{ijk}\\,\\sigma_{k}', '[\\sigma_{i},\\sigma_{j}] = 2i\\sum_{k}\\varepsilon_{ijk}\\sigma_{k}, \\qquad \\{\\sigma_{i},\\sigma_{j}\\} = 2\\delta_{ij}I'],
 after:'Read the first line in two halves. Same index: the identity. Different indices: $i$ times the third, with a plus sign in the cyclic order $X\\to Y\\to Z\\to X$ and a minus against it. Two different Pauli operators therefore <b>anticommute</b>, and that single fact does most of the work in chapters 4 and 5.'},

{t:'ex', hd:'Example 2.8 · products without matrices', rows:[
 ['Given','The product $XYZ$, and $H=\\tfrac{1}{\\sqrt2}(X+Z)$.'],
 ['Find','$XYZ$ and $H^{2}$, using the product rule alone.'],
 ['Step 1 · The last two first','$Y\\to Z$ follows the cycle, so the sign is $+i$. $$YZ=iX$$'],
 ['Step 2 · Finish the triple product','A number moves freely past an operator, and every Pauli squares to $I$. $$XYZ=X(iX)=i\\,X^{2}=i\\,I$$'],
 ['Step 3 · The square of a sum','Expand without changing the order of any product. Here $XZ=-iY$ and $ZX=+iY$. $X$ and $Z$ anticommute, so the two cross terms cancel. $$\\begin{aligned}H^{2}&=\\tfrac12\\left(X^{2}+XZ+ZX+Z^{2}\\right)\\\\&=\\tfrac12\\left(I-iY+iY+I\\right)=I\\end{aligned}$$'],
 ['Check','$H^{2}=I$ says that the Hadamard gate is its own inverse, which matches chapter 1, where $H$ sent $|{\\pm}\\rangle$ back to $|0\\rangle$ and $|1\\rangle$.'],
 ['Common error','Writing $XZ=iY$. The step $X\\to Z$ goes against the cycle, so $XZ=-iY$ and $ZX=+iY$. With the wrong sign the two do not cancel in Step 3.']]},

{t:'p', text:'An instrument can be aimed along any direction. For a unit vector $\\mathbf{n}$ the observable is $\\mathbf{n}\\cdot\\boldsymbol\\sigma$, its square is the identity, its eigenvalues are again $\\pm1$, and its projectors are one line: $P_{\\pm}=\\tfrac12(I\\pm\\mathbf{n}\\cdot\\boldsymbol\\sigma)$. Collecting the three Pauli means of the state into a real vector $r_{a}=\\langle\\sigma_{a}\\rangle$ turns every one-qubit projective measurement question into a dot product.'},

{t:'eqbox', cap:'a measurement along a direction', tex:'p(\\pm) = \\tfrac12\\left(1 \\pm \\mathbf{n}\\cdot\\mathbf{r}\\right)',
 after:'A pure state has $|\\mathbf{r}|=1$, so three numbers describe it completely, and they are measurable: run the circuit three times over, once in each basis. Writing $\\mathbf{n}\\cdot\\mathbf{r}=\\cos\\alpha$ gives $p(+)=\\cos^{2}(\\alpha/2)$, and $\\alpha$ is the angle between two <b>vectors</b> — twice the angle between the corresponding states. Two orthogonal states sit at opposite ends of the sphere, not at a right angle. That factor of two is the double cover of chapter 4, appearing here first as geometry.'},

{t:'ex', hd:'Derivation 2.5 · a measurement along a direction', rows:[
 ['Step 1 · Square with the product rule','$n_{i}n_{j}$ does not change when $i$ and $j$ swap, and $\\varepsilon_{ijk}$ changes sign, so every cross term cancels with its partner. $$\\begin{aligned}(\\mathbf{n}\\cdot\\boldsymbol\\sigma)^{2}&=\\sum_{i,j}n_{i}n_{j}\\,\\sigma_{i}\\sigma_{j}=\\sum_{i,j}n_{i}n_{j}\\left(\\delta_{ij}I+i\\sum_{k}\\varepsilon_{ijk}\\sigma_{k}\\right)\\\\&=|\\mathbf{n}|^{2}I=I\\end{aligned}$$'],
 ['Step 2 · The half-sum is a projector','Use Step 1 for the last term. The same working gives $P_{-}^{2}=P_{-}$, and $P_{+}+P_{-}=I$. $$P_{+}^{2}=\\tfrac14\\left(I+2\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma+(\\mathbf{n}\\cdot\\boldsymbol\\sigma)^{2}\\right)=\\tfrac14\\left(2I+2\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma\\right)=P_{+}$$'],
 ['Step 3 · Sandwich it','The sandwich is linear, $\\langle I\\rangle=1$, and $r_{a}=\\langle\\sigma_{a}\\rangle$ by definition. $$p(+)=\\langle\\psi|P_{+}|\\psi\\rangle=\\tfrac12\\Big(1+\\sum_{a}n_{a}\\langle\\sigma_{a}\\rangle\\Big)=\\tfrac12\\left(1+\\mathbf{n}\\cdot\\mathbf{r}\\right)$$']]},

{t:'ex', hd:'Example 2.9 · a tilted instrument', rows:[
 ['Given','The state $|+\\rangle$ and an instrument along $\\mathbf{n}=\\left(\\tfrac{\\sqrt3}{2},0,\\tfrac12\\right)$, which is $60^{\\circ}$ from $z$.'],
 ['Find','$p(+)$, by the dot product and again by the eigenvector.'],
 ['Step 1 · The Bloch vector of the state','$|+\\rangle$ is the $+1$ eigenstate of $X$, so $\\langle X\\rangle=1$ and the other two means are zero. $$\\mathbf{r}=\\left(\\langle X\\rangle,\\langle Y\\rangle,\\langle Z\\rangle\\right)=(1,0,0)$$'],
 ['Step 2 · Use the formula','The angle between $\\mathbf{n}$ and $\\mathbf{r}$ is $30^{\\circ}$, and $\\cos30^{\\circ}=\\sqrt3/2$. $$p(+)=\\tfrac12\\left(1+\\tfrac{\\sqrt3}{2}\\right)=\\tfrac{2+\\sqrt3}{4}\\approx0.933$$'],
 ['Step 3 · Check with the eigenvector','The $+1$ eigenvector is $(\\cos30^{\\circ},\\sin30^{\\circ})$, at half the $60^{\\circ}$ tilt. The Born rule on it gives the same number. $$\\begin{aligned}\\mathbf{n}\\cdot\\boldsymbol\\sigma&=\\begin{bmatrix}\\tfrac12&\\tfrac{\\sqrt3}{2}\\\\\\tfrac{\\sqrt3}{2}&-\\tfrac12\\end{bmatrix},\\quad|n_{+}\\rangle=\\begin{bmatrix}\\tfrac{\\sqrt3}{2}\\\\\\tfrac12\\end{bmatrix}\\\\\\left|\\langle n_{+}|+\\rangle\\right|^{2}&=\\tfrac{(\\sqrt3+1)^{2}}{8}=\\tfrac{2+\\sqrt3}{4}\\end{aligned}$$'],
 ['Check','The two routes of Steps 2 and 3 agree. The number also matches $p(+)$ in Example 2.2, because $|n_{+}\\rangle$ is the state of that example and a squared overlap does not care which of the two states is called the instrument.'],
 ['Common error','Taking $\\cos^{2}$ of the angle between the vectors: $\\cos^{2}30^{\\circ}=\\tfrac34$. The state angle is half the vector angle, so the right value is $\\cos^{2}15^{\\circ}\\approx0.933$.']]},

/* ---- 2.6 ---- */
{t:'h2', num:'2.6', text:'Dynamics'},

{t:'p', text:'The function-space vectors of section 1.9 become physical wavefunctions when the coordinate is position. In one dimension, position multiplies a wavefunction and momentum differentiates it. A free particle has kinetic energy only.'},

{t:'eqbox', cap:'coordinate representation and a free particle', tex:['(\\hat{x}\\psi)(x)=x\\psi(x), \\qquad (\\hat{p}\\psi)(x)=-i\\hbar\\frac{\\mathrm d\\psi}{\\mathrm dx}', '\\hat H_0=\\frac{\\hat p^{2}}{2m}=-\\frac{\\hbar^{2}}{2m}\\frac{\\mathrm d^{2}}{\\mathrm dx^{2}}'],
 after:'The plane wave $e^{ikx}$ has momentum $p=\\hbar k$ and energy $E=\\hbar^{2}k^{2}/(2m)$. It extends across all space and is not square-integrable, so a physical free-particle state is a normalisable wave packet built as a continuous superposition of plane waves.'},

{t:'ex', hd:'Derivation 2.6 · the commutator of position and momentum', rows:[
 ['Step 1 · Apply the two orders to a function','In $\\hat{p}\\hat{x}$ the derivative acts on the product $x\\psi$, so the product rule gives two terms. $$\\hat{x}\\hat{p}\\,\\psi=x\\left(-i\\hbar\\,\\psi^{\\prime}\\right),\\qquad\\hat{p}\\hat{x}\\,\\psi=-i\\hbar\\,\\frac{\\mathrm d}{\\mathrm dx}\\left(x\\psi\\right)=-i\\hbar\\left(\\psi+x\\psi^{\\prime}\\right)$$'],
 ['Step 2 · Subtract','The terms with $\\psi^{\\prime}$ cancel. What is left holds for every $\\psi$, so $[\\hat{x},\\hat{p}]=i\\hbar$. $$[\\hat{x},\\hat{p}]\\,\\psi=-i\\hbar x\\psi^{\\prime}+i\\hbar\\psi+i\\hbar x\\psi^{\\prime}=i\\hbar\\,\\psi$$'],
 ['Step 3 · Check on one function and conclude','Take $\\psi=x$ and use $\\frac{\\mathrm d}{\\mathrm dx}x^{2}=2x$. Then put the commutator into the Robertson relation of section 2.4: the bound is the same for every state. $$\\begin{aligned}\\hat{x}\\hat{p}\\,x-\\hat{p}\\hat{x}\\,x&=-i\\hbar x-(-2i\\hbar x)=i\\hbar x\\\\\\Delta x\\,\\Delta p&\\ge\\tfrac12\\left|\\langle i\\hbar\\rangle\\right|=\\tfrac{\\hbar}{2}\\end{aligned}$$']]},

{t:'p', text:'Confining the particle to $0<x<a$ with infinite walls keeps the free-particle equation inside the well and adds the boundary conditions $\\phi(0)=\\phi(a)=0$. Those conditions select a discrete set of standing waves.'},

{t:'eqbox', cap:'the infinite square well', tex:['\\phi_n(x)=\\sqrt{\\frac{2}{a}}\\sin\\!\\left(\\frac{n\\pi x}{a}\\right), \\qquad n=1,2,\\ldots', 'E_n=\\frac{\\hbar^{2}\\pi^{2}n^{2}}{2ma^{2}}'],
 after:'There is no $n=0$ state because it is the zero function. Each energy eigenstate has a time-independent probability density. A superposition of two levels has a moving cross term at angular frequency $(E_m-E_n)/\\hbar$. For the first two levels, $E_2=4E_1$ and the period is $2\\pi\\hbar/(3E_1)$.'},

{t:'ex', hd:'Derivation 2.6 · the infinite square well', rows:[
 ['Step 1 · Solve inside the well','Inside $0<x<a$ there is no potential, so the equation is the free one. Its solutions are sines and cosines. $$-\\frac{\\hbar^{2}}{2m}\\phi^{\\prime\\prime}=E\\phi\\;\\Longrightarrow\\;\\phi(x)=A\\sin kx+B\\cos kx,\\qquad k=\\frac{\\sqrt{2mE}}{\\hbar}$$'],
 ['Step 2 · Make it vanish at both walls','The first wall removes the cosine. The second needs a zero of the sine at $x=a$, since $A=0$ would leave no particle at all. $$\\phi(0)=B=0,\\qquad\\phi(a)=A\\sin ka=0\\;\\Longrightarrow\\;k_{n}=\\frac{n\\pi}{a},\\;n=1,2,\\ldots$$'],
 ['Step 3 · Energy from the wave number','Invert $k=\\sqrt{2mE}/\\hbar$. Only the allowed $k_{n}$ are possible, so only these energies are. $$E_{n}=\\frac{\\hbar^{2}k_{n}^{2}}{2m}=\\frac{\\hbar^{2}\\pi^{2}n^{2}}{2ma^{2}}$$'],
 ['Step 4 · Normalise','Use $\\sin^{2}u=\\tfrac12(1-\\cos2u)$ with $u=n\\pi x/a$. The cosine runs over whole periods and integrates to zero. $$\\int_{0}^{a}A^{2}\\sin^{2}\\!\\frac{n\\pi x}{a}\\,\\mathrm dx=A^{2}\\cdot\\frac{a}{2}=1\\;\\Longrightarrow\\;A=\\sqrt{\\frac{2}{a}}$$']]},

{t:'p', text:'A closed system evolves by a differential equation with one operator in it, the <b>Hamiltonian</b>. With $\\hbar=1$, and for a Hamiltonian that does not depend on time, the solution is the exponential of chapter 1 and no new mathematics is needed.'},

{t:'eqbox', cap:'closed-system evolution', tex:['i\\,\\frac{\\mathrm{d}}{\\mathrm{d}t}|\\psi(t)\\rangle = H\\,|\\psi(t)\\rangle', '|\\psi(t)\\rangle = U(t)|\\psi(0)\\rangle, \\qquad U(t)=e^{-iHt}'],
 after:'$H$ is Hermitian because it is the observable called energy, and $e^{-iHt}$ with $H$ Hermitian and $t$ real is unitary. So the evolution preserves every inner product and the probabilities keep adding to one at every time, and nothing had to be imposed to make that true. Replacing $H$ by $H+cI$ multiplies $U$ by a global phase, so only energy <b>differences</b> are physical.'},

{t:'ex', hd:'Derivation 2.6 · the exponential solves the equation and keeps the length', rows:[
 ['Step 1 · Differentiate the exponential','Differentiate the power series term by term. Multiply by $i$: then $i\\frac{\\mathrm d}{\\mathrm dt}|\\psi(t)\\rangle=H|\\psi(t)\\rangle$, the Schrödinger equation. $$\\begin{aligned}\\frac{\\mathrm d}{\\mathrm dt}e^{-iHt}&=\\frac{\\mathrm d}{\\mathrm dt}\\sum_{n}\\frac{(-iHt)^{n}}{n!}\\\\&=-iH\\sum_{n\\ge1}\\frac{(-iHt)^{n-1}}{(n-1)!}=-iH\\,e^{-iHt}\\end{aligned}$$'],
 ['Step 2 · The adjoint undoes it','The adjoint conjugates $-i$ and takes $H^{\\dagger}=H$. Both exponents are multiples of the same $H$, so they add like numbers. $$U^{\\dagger}=\\left(e^{-iHt}\\right)^{\\dagger}=e^{iH^{\\dagger}t}=e^{iHt},\\qquad U^{\\dagger}U=e^{iHt}e^{-iHt}=I$$'],
 ['Step 3 · The length is kept','Move $U$ across the inner product. For $H=\\tfrac{\\omega}{2}Z$, $U=\\operatorname{diag}(e^{-i\\omega t/2},e^{i\\omega t/2})$, and each diagonal entry has modulus one; the off-diagonal entries are zero. $$\\langle\\psi(t)|\\psi(t)\\rangle=\\langle\\psi(0)|U^{\\dagger}U|\\psi(0)\\rangle=\\langle\\psi(0)|\\psi(0)\\rangle=1$$']]},

{t:'p', text:'Start in an eigenstate of the Hamiltonian and the exponential returns a phase, $|E_{n}(t)\\rangle=e^{-iE_{n}t}|E_{n}\\rangle$. That is a global phase, so no probability changes ever: such a state is <b>stationary</b>, and the name is exact. Start in a superposition of two of them and each term picks up its own phase; pulling out the first as a global one leaves a relative phase turning at the difference $E_{2}-E_{1}$.'},

{t:'fig', svg:beat, cap:'A qubit started in $|+\\rangle$ under $H=\\tfrac{\\omega}{2}Z$, watched in the $X$ basis. The two energy eigenstates are each stationary and their sum is not. In the computational basis nothing at all happens: $P(0)=\\tfrac12$ at every time, and a reader watching only that basis would report a dead qubit.'},

{t:'ex', hd:'Example 2.10 · a beat in the X basis', rows:[
 ['Given','$H=\\operatorname{diag}(E_{1},E_{2})$ with $E_{1}=1$, $E_{2}=3$, in units with $\\hbar=1$. The state starts as $|+\\rangle$ and is measured in the $X$ basis.'],
 ['Find','$P(+)$ as a function of time, and its values at $t=\\pi/4$ and $t=\\pi/2$.'],
 ['Step 1 · Evolve and pull out a global phase','Each energy eigenstate gains its own phase $e^{-iE_{n}t}$. Taking $e^{-it}$ outside leaves the relative phase $e^{-2it}$. $$|\\psi(t)\\rangle=\\tfrac{1}{\\sqrt2}\\left(e^{-it}|0\\rangle+e^{-3it}|1\\rangle\\right)\\equiv\\tfrac{1}{\\sqrt2}\\left(|0\\rangle+e^{-2it}|1\\rangle\\right)$$'],
 ['Step 2 · Project onto the plus state','Use $|1+e^{-iu}|^{2}=2+2\\cos u$, and $\\tfrac12(1+\\cos2t)=\\cos^{2}t$. $$\\begin{aligned}\\langle +|\\psi(t)\\rangle&=\\tfrac12\\left(1+e^{-2it}\\right)\\\\P(+)&=\\tfrac14\\left|1+e^{-2it}\\right|^{2}=\\tfrac14(2+2\\cos2t)=\\cos^{2}t\\end{aligned}$$'],
 ['Step 3 · Read off two times','Put the two times into $\\cos^{2}t$. At $t=\\pi/2$ the relative phase is $e^{-i\\pi}=-1$, so the state is $|-\\rangle$. $$t=\\tfrac{\\pi}{4}:\\;P(+)=\\tfrac12,\\qquad t=\\tfrac{\\pi}{2}:\\;P(+)=0$$'],
 ['Check','The beat runs at $\\omega=E_{2}-E_{1}=2$, so $P(+)$ first reaches zero at $\\omega t=\\pi$, which is $t=\\pi/2$. In the $Z$ basis $P(0)=\\tfrac12$ at every time.'],
 ['Common error','Using the sum $E_{1}+E_{2}=4$ as the frequency. The phase $e^{-iE_{1}t}$ is global and drops out, so only the difference $2$ can appear.']]},

{t:'p', text:'A qubit driven by an engineered field has, in the frame the drive defines, a Hamiltonian built from the three Pauli operators and nothing else. Since $(\\mathbf{n}\\cdot\\boldsymbol\\sigma)^{2}=I$, the closed form applies at once, and a gate is not a separate kind of object bolted onto the theory: it is what a Hamiltonian does for a chosen length of time.'},

{t:'eqbox', cap:'a driven qubit', tex:['H = \\tfrac12\\left(\\Omega_{x}X+\\Omega_{y}Y+\\Delta Z\\right) = \\tfrac{\\Omega}{2}\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma', 'U(t) = \\cos\\!\\left(\\tfrac{\\Omega t}{2}\\right)I - i\\sin\\!\\left(\\tfrac{\\Omega t}{2}\\right)\\mathbf{n}\\cdot\\boldsymbol\\sigma'],
 after:'Three knobs, three properties of one rotation. The <b>pulse area</b> $\\Omega t$ sets the angle turned through, so on resonance a $\\pi$ pulse exchanges the populations of $|0\\rangle$ and $|1\\rangle$, and a $\\pi/2$ pulse takes $|0\\rangle$ to an even superposition. The <b>phase of the drive</b> chooses an axis in the equator. The <b>detuning</b> tilts that axis towards $z$, and the population of $|1\\rangle$, starting from $|0\\rangle$, can then reach only $(\\Omega_{x}^{2}+\\Omega_{y}^{2})/\\Omega^{2}$.'},

{t:'ex', hd:'Example 2.11 · a detuned pulse', rows:[
 ['Given','A drive with $\\Omega_{y}=0$ and $\\Delta=\\Omega_{x}>0$, and a pulse with $\\Omega t=\\pi$, acting on $|0\\rangle$.'],
 ['Find','The gate the pulse makes, $P(1)$ afterwards, and the largest $P(1)$ this drive can reach.'],
 ['Step 1 · The rate and the axis','Divide $(\\Omega_{x},0,\\Delta)$ by its length. The resulting operator is the Hadamard matrix. $$\\begin{aligned}\\Omega&=\\sqrt{\\Omega_{x}^{2}+\\Delta^{2}}=\\sqrt2\\,\\Omega_{x},\\qquad\\mathbf{n}=\\tfrac{1}{\\sqrt2}(1,0,1)\\\\\\mathbf{n}\\cdot\\boldsymbol\\sigma&=\\tfrac{1}{\\sqrt2}(X+Z)=H\\end{aligned}$$'],
 ['Step 2 · The gate for this pulse','$\\Omega t=\\pi$ makes the cosine zero. The factor $-i$ is a global phase. $$U=\\cos\\tfrac{\\pi}{2}\\,I-i\\sin\\tfrac{\\pi}{2}\\,H=-iH,\\qquad U|0\\rangle=-i|+\\rangle$$'],
 ['Step 3 · The population and its ceiling','In general $P(1)=(n_{x}^{2}+n_{y}^{2})\\sin^{2}(\\Omega t/2)$. Here the pulse already reaches the largest value this drive allows. $$P(1)=\\left|\\tfrac{1}{\\sqrt2}\\right|^{2}=\\tfrac12,\\qquad P(1)\\le n_{x}^{2}+n_{y}^{2}=\\frac{\\Omega_{x}^{2}}{\\Omega^{2}}=\\tfrac12$$'],
 ['Check','The general formula at $\\Omega t=\\pi$ gives $\\tfrac12\\cdot\\sin^{2}\\tfrac{\\pi}{2}=\\tfrac12$, the same as Step 3.'],
 ['Common error','Timing the pulse from the drive alone, $\\Omega_{x}t=\\pi$, as if on resonance. With detuning the rate is $\\Omega$, not $\\Omega_{x}$, and the axis is tilted, so no pulse length gives $P(1)$ above $\\tfrac12$.']]},

{t:'figrow', n:2, items:[
 {svg:driveaxis, cap:'The axis the drive turns the qubit about, for four detunings at one drive strength. On resonance it lies in the equator and the drive moves the population fully; far off it lies almost along $z$ and the drive barely tips the state at all.'},
 {svg:shots, cap:'The standard error of an estimated probability against the shot count, on decade axes. The slope is $-\\tfrac12$ in both cases: that is the square root, drawn. A rare outcome is cheaper in absolute terms and dearer in relative ones.'}]},

{t:'box', kind:'warn', hd:'Where a gate error comes from', html:'A pulse a few per cent too long turns through a few per cent too much: a <b>coherent</b> error, the same every time, which accumulates over a circuit rather than averaging away. A residual detuning does the same about a slightly wrong axis. Both are calibration failures rather than noise, and both are why chapter 5 counts depth.'},

/* ---- 2.7 ---- */
{t:'h2', num:'2.7', text:'Finite shots'},

{t:'p', text:'Every probability in this chapter is exact and none of them is ever observed. What is observed is a count: run the circuit $N$ times, see the outcome $K$ times, report $K/N$. That number is a random variable and its spread is known.'},

{t:'eqbox', cap:'the cost of a measurement', tex:'K\\sim\\mathrm{Binomial}(N,p), \\qquad \\mathrm{SE}\\!\\left(\\tfrac{K}{N}\\right)=\\sqrt{\\frac{p(1-p)}{N}}',
 after:'The worst case is $p=\\tfrac12$, where the standard error is $1/(2\\sqrt N)$. One more decimal place costs a hundred times as many shots: one per cent needs $2500$ shots, one part in a thousand $250\\,000$. No hardware improvement changes this, because it is counting and not physics. For a $\\pm1$ observable the same statement reads $\\mathrm{SE}=\\sqrt{(1-\\langle A\\rangle^{2})/N}$.'},

{t:'ex', hd:'Derivation 2.7 · the standard error of a shot fraction', rows:[
 ['Step 1 · One shot is a coin','Write $1$ for the outcome being counted. Since $X_{i}^{2}=X_{i}$, $\\mathbb{E}X_{i}^{2}=p$. $$\\begin{aligned}X_{i}\\in\\{0,1\\},\\quad\\Pr(X_{i}=1)&=p:\\qquad\\mathbb{E}X_{i}=p\\\\\\operatorname{Var}X_{i}&=\\mathbb{E}X_{i}^{2}-p^{2}=p-p^{2}=p(1-p)\\end{aligned}$$'],
 ['Step 2 · Add independent shots','For independent shots the variances add. Each shot starts from a fresh preparation, so the shots are independent. $$K=\\sum_{i=1}^{N}X_{i},\\qquad\\operatorname{Var}K=\\sum_{i=1}^{N}\\operatorname{Var}X_{i}=N\\,p(1-p)$$'],
 ['Step 3 · Divide by the shot count','Scaling a quantity by $1/N$ scales its variance by $1/N^{2}$. As a check, $p=\\tfrac12$ and $N=1000$ give $\\sqrt{0.25/1000}\\approx0.0158$. $$\\operatorname{Var}\\!\\left(\\tfrac{K}{N}\\right)=\\frac{N\\,p(1-p)}{N^{2}}=\\frac{p(1-p)}{N},\\qquad\\mathrm{SE}=\\sqrt{\\frac{p(1-p)}{N}}$$']]},

{t:'ex', hd:'Example 2.12 · planning the shot count', rows:[
 ['Given','An outcome with $p=0.2$ is to be estimated with a standard error of $0.01$.'],
 ['Find','The number of shots that takes, the number when $p$ is not known in advance, and the number for half the error.'],
 ['Step 1 · Solve the formula for the shot count','Square both sides, then multiply across. $$\\mathrm{SE}=\\sqrt{\\frac{p(1-p)}{N}}\\;\\Longrightarrow\\;N=\\frac{p(1-p)}{\\mathrm{SE}^{2}}$$'],
 ['Step 2 · Put in the numbers','If $p$ is not known in advance, use the worst case $p=\\tfrac12$: $N=0.25/0.0001=2500$. $$N=\\frac{0.2\\cdot0.8}{0.01^{2}}=\\frac{0.16}{0.0001}=1600$$'],
 ['Step 3 · Halve the error','The target appears squared in the denominator. Each extra decimal place of precision costs a hundred times the shots. $$\\mathrm{SE}=0.005:\\qquad N=\\frac{0.16}{0.005^{2}}=6400=4\\times1600$$'],
 ['Check','Put $N=1600$ back into the formula: $\\sqrt{0.16/1600}=\\sqrt{0.0001}=0.01$.'],
 ['Common error','Doubling the shots to halve the error. The error falls as $1/\\sqrt{N}$, so halving it takes four times the shots.']]},

{t:'box', kind:'err', hd:'Sampling error is not noise', html:'Sampling error is present on a perfect device and shrinks as $1/\\sqrt N$. State-preparation, gate and readout errors are <b>systematic</b>: they bias the answer, and more shots make the wrong number more precise rather than more right. A report that gives a shot count and no error bar, or an error bar with no statement of which of the two it covers, has not reported the measurement.'},

/* ---- 2.8 ---- */
{t:'h2', num:'2.8', text:'Summary'},

{t:'ul', items:[
 'A measurement returns one outcome with probability $p(a)=\\langle\\psi|P_{a}|\\psi\\rangle$, and leaves the state $P_{a}|\\psi\\rangle$ put back to length one. The outcomes are the eigenvalues, not the eigenvectors.',
 'Choosing a measurement basis is choosing an experiment, not a coordinate system. On real hardware it costs a gate.',
 'An expectation value is a mean over repetitions and is usually not a reading any instrument can return. A variance vanishes exactly on the eigenstates.',
 'Two observables have a common eigenbasis exactly when they commute; otherwise $\\Delta A\\,\\Delta B\\ge\\tfrac12|\\langle[A,B]\\rangle|$, which is a statement about two distributions and not about a clumsy apparatus.',
 'The three Pauli operators are Hermitian and unitary at once, square to the identity, and multiply by one cyclic rule.',
 'A closed system evolves by $U(t)=e^{-iHt}$. An energy eigenstate is stationary; two of them beat at their difference; a gate is a Hamiltonian run for a chosen time.',
 'A histogram of counts is an estimate with an error bar of $\\sqrt{p(1-p)/N}$, and never the distribution itself.']},

{t:'box', kind:'err', hd:'Four errors that cost a whole question', html:'Squaring an amplitude instead of its modulus. Reporting an expectation value as though an instrument could return it. Reading the uncertainty relation as a statement about disturbing the system. And treating a histogram of counts as the distribution rather than as an estimate of it.'},

{t:'box', kind:'ok', hd:'What comes next', html:'Everything here assumed the system is alone and its state is a single vector. Chapter 3 drops both: a system that is one half of a larger, entangled one has no vector of its own, and describing it needs the density operator. That is also where a measurement whose result was thrown away finally gets a proper description.'}

];
})();
