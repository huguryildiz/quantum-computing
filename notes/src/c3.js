/* Course notes — Chapter 3.

   The reading edition of the artifact's chapter 3. It says the same things in
   the same order and is not a transcript: a scene builds in reveal steps and a
   page does not, so an argument that arrives in four steps on screen arrives
   here as one paragraph with the same intermediate lines shown. */
(function(){
const P=PLOT, C=P.COL;
const ax=o=>P.Axes(Object.assign({w:700,h:230,pad:{l:58,r:22,t:24,b:40},xtarget:6,ytarget:4},o));

/* Which qubit matrices are states. Isotropic, because the shape of the region
   is the claim: 400 px over an x span of 1.60 and 240 px over a y span of
   0.96, both 250 px to the unit. */
function physical(){
  const a=P.Axes({w:480,h:314,xr:[-0.30,1.30],yr:[-0.05,0.91],
    pad:{l:56,r:24,t:30,b:44},
    xticksOverride:[0,0.25,0.5,0.75,1],yticksOverride:[0,0.25,0.5,0.75],
    grid:false,zeroAxes:true,arrows:false});
  a.area(p=>Math.sqrt(Math.max(0,p*(1-p))),0,1,{color:C.dec.in});
  const arc=[]; for(let i=0;i<=160;i++){ const p=i/160; arc.push([p,Math.sqrt(Math.max(0,p*(1-p)))]); }
  a.poly(arc,{color:C.in,width:2.2});
  a.point(0.55,0.20,{color:C.out,r:5});
  a.note(0.55,0.20,'\\text{a state}',{fs:12,color:C.out,dx:12,dy:26,tex:true});
  a.point(0.5,0.8,{color:C.err,r:5});
  a.note(0.5,0.8,'\\text{not a state}',{fs:12,color:C.err,dx:12,dy:5,tex:true});
  a.note(1.26,0,'p',{fs:12,color:C.ink,anchor:'end',dy:34,tex:true});
  a.note(-0.28,0.30,'|c|',{fs:12,color:C.ink,tex:true});
  return a.svg();
}

/* A flat cross-section of the ball of qubit states. Isotropic: 400 px over an
   x span of 5.52 and 174 px over a y span of 2.40, both 72.5 px to the unit,
   so the rim is a circle and the length of a vector is readable. */
function ball(){
  const a=P.Axes({w:452,h:226,xr:[-2.76,2.76],yr:[-1.20,1.20],
    pad:{l:26,r:26,t:26,b:26},xticksOverride:[],yticksOverride:[],
    grid:false,zeroAxes:false,arrows:false});
  const ring=[]; for(let i=0;i<=200;i++){ const t=2*Math.PI*i/200; ring.push([Math.cos(t),Math.sin(t)]); }
  a.poly(ring,{color:C.grid,width:1.5});
  a.poly([[-1.18,0],[1.18,0]],{color:C.rule,width:1.1});
  a.poly([[0,-1.18],[0,1.18]],{color:C.rule,width:1.1});
  const pu=[Math.cos(0.9),Math.sin(0.9)];
  a.poly([[0,0],pu],{color:C.in,width:2.4});
  a.point(pu[0],pu[1],{color:C.in,r:5});
  a.note(pu[0],pu[1],'\\text{pure}',{fs:12,color:C.in,dx:10,dy:-6,tex:true});
  const mx=[0.46*Math.cos(-0.6),0.46*Math.sin(-0.6)];
  a.poly([[0,0],mx],{color:C.mid,width:2.4});
  a.point(mx[0],mx[1],{color:C.mid,r:5});
  a.note(mx[0],mx[1],'\\text{mixed}',{fs:12,color:C.mid,dx:10,dy:16,tex:true});
  a.point(0,0,{color:C.ink,r:5});
  a.note(0,0,'I/2',{fs:12,color:C.ink,dx:-10,dy:-12,tex:true,anchor:'end'});
  a.note(1.22,0,'x',{fs:12,color:C.muted,dx:6,dy:18,tex:true});
  a.note(0,1.10,'z',{fs:12,color:C.muted,dx:8,tex:true});
  return a.svg();
}

/* The two elementary channels acting on |+>, side by side in one frame is not
   possible — the parameters mean different things — so they are two figures.
   Damping first: the population falls linearly and the coherence as a square
   root. */
function damping(){
  const a=ax({w:420,h:290,xr:[0,1],yr:[0,0.78],
    xlabel:'\\gamma',ylabel:'\\text{value}',
    pad:{l:60,r:22,t:30,b:44},xtarget:4,ytarget:4});
  a.curve(g=>0.5*(1-g),{color:C.in,width:2.2});
  a.curve(g=>0.5*Math.sqrt(1-g),{color:C.mid,width:2.0,dash:'5 4'});
  a.note(0.26,0.70,'\\rho_{11}',{fs:12,color:C.in,tex:true});
  a.note(0.60,0.70,'|\\rho_{01}|',{fs:12,color:C.mid,tex:true});
  return a.svg();
}

/* Dephasing: the populations are a flat line and only the coherence moves. */
function dephasing(){
  const a=ax({w:420,h:290,xr:[0,1],yr:[0,0.78],
    xlabel:'p',ylabel:'\\text{value}',
    pad:{l:60,r:22,t:30,b:44},xtarget:4,ytarget:4});
  a.curve(()=>0.5,{color:C.in,width:2.2});
  a.curve(p=>0.5*Math.abs(1-2*p),{color:C.mid,width:2.0,dash:'5 4'});
  a.point(0.5,0,{color:C.err,r:5});
  a.note(0.5,0.20,'\\text{coherence gone}',{fs:12,color:C.err,anchor:'middle',tex:true});
  a.note(0.05,0.70,'\\rho_{00},\\rho_{11}',{fs:12,color:C.in,tex:true});
  a.note(0.80,0.70,'|\\rho_{01}|',{fs:12,color:C.mid,tex:true});
  return a.svg();
}

/* Relaxation and dephasing in time, with the ceiling the model imposes drawn
   beside the coherence it bounds. */
function times(){
  const T2=1.5;
  const a=ax({w:700,h:250,xr:[0,4],yr:[0,1.35],
    xlabel:'t/T_{1}',ylabel:'\\text{value}',
    pad:{l:58,r:22,t:30,b:44},xtarget:4,ytarget:4});
  a.curve(t=>Math.exp(-t),{color:C.in,width:2.2});
  a.curve(t=>Math.exp(-t/T2),{color:C.mid,width:2.0,dash:'5 4'});
  a.curve(t=>Math.exp(-t/2),{color:C.grid,width:1.5});
  a.note(1.15,1.22,'\\rho_{11}',{fs:12,color:C.in,tex:true});
  a.note(1.95,1.22,'|\\rho_{01}|',{fs:12,color:C.mid,tex:true});
  a.note(2.85,1.22,'T_{2}=2T_{1}',{fs:12,color:C.muted,tex:true});
  return a.svg();
}

/* The two squared Schmidt coefficients of the standard one-parameter family. */
function schmidt(){
  const a=ax({w:420,h:290,xr:[0,Math.PI/2],yr:[0,1.10],
    xlabel:'\\theta',ylabel:'\\lambda',
    pad:{l:56,r:22,t:30,b:44},xtarget:4,ytarget:4});
  a.curve(t=>Math.cos(t)**2,{color:C.in,width:2.2});
  a.curve(t=>Math.sin(t)**2,{color:C.mid,width:2.0,dash:'5 4'});
  a.vline(Math.PI/4,{color:C.err,width:1.5,dash:'3 4'});
  a.note(0.25,0.45,'\\lambda_{1}',{fs:12,color:C.in,tex:true});
  a.note(1.10,0.45,'\\lambda_{2}',{fs:12,color:C.mid,tex:true});
  return a.svg();
}

/* The entropy of a two-term Schmidt spectrum. */
function entropy(){
  const h=l=>(l<=0||l>=1)?0:-l*Math.log2(l)-(1-l)*Math.log2(1-l);
  const a=ax({w:420,h:290,xr:[0,1],yr:[0,1.12],
    xlabel:'\\lambda_{1}',ylabel:'S\\,(\\text{bits})',
    pad:{l:60,r:22,t:30,b:44},xtarget:4,ytarget:4});
  a.curve(h,{color:C.in,width:2.2});
  a.point(0.5,1,{color:C.out,r:5});
  a.note(0.5,1,'\\text{one ebit}',{fs:12,color:C.out,anchor:'middle',dy:-12,tex:true});
  return a.svg();
}

/* The CHSH value over one family of angles, with both bounds drawn. */
function chsh(){
  const d=Math.PI/180;
  const a=ax({w:700,h:250,xr:[0,90],yr:[0,3.2],
    xlabel:'\\varphi\\,(\\text{degrees})',ylabel:'S',
    pad:{l:56,r:22,t:30,b:44},xtarget:4,ytarget:4});
  a.curve(f=>2*(Math.cos(f*d)+Math.sin(f*d)),{color:C.in,width:2.2});
  a.hline(2,{color:C.err,width:1.7,dash:'5 4'});
  a.hline(2*Math.SQRT2,{color:C.out,width:1.3,dash:'2 4'});
  a.point(45,2*Math.SQRT2,{color:C.out,r:5});
  a.note(45,2*Math.SQRT2,'2\\sqrt2',{fs:12,color:C.out,anchor:'middle',dy:-12,tex:true});
  a.note(8,1.28,'\\text{classical bound}',{fs:12,color:C.err,tex:true});
  return a.svg();
}

window.C3 = [

{t:'page'},

{t:'h1', num:'3', text:'Mixed states and entanglement'},

{t:'p', lead:true, text:'Chapters 1 and 2 assumed two things without saying so: that the system is alone, and that its preparation is known exactly. Both fail as soon as a qubit sits beside anything else. This chapter replaces the state vector with an operator that survives both failures, and it needs no new postulate to do it.'},

{t:'p', text:'Two ordinary situations break the vector. In the first, a device emits $|0\\rangle$ half the time and $|1\\rangle$ the other half and nobody records which; that is not the superposition $\\left(|0\\rangle+|1\\rangle\\right)/\\sqrt2$, because the superposition gives a certain answer in the $X$ basis and the device gives a coin there. In the second, two qubits are in a pure state of the pair while neither one has a vector of its own. What replaces the vector in both cases is one matrix, the <b>density operator</b>.'},

/* ---- 3.1 ---- */
{t:'h2', num:'3.1', text:'The density operator'},

{t:'p', text:'For a pure state the definition is the outer product of chapter 1. For a preparation that produces $|\\psi_i\\rangle$ with classical probability $p_i$ it is the weighted sum of those. The weights are ordinary probabilities describing a classical coin, and they are added rather than superposed: a superposition of two states is a third state, and a mixture of two states is neither of them and is not a vector at all.'},

{t:'eqbox', cap:'the density operator', tex:['\\rho_{\\psi} = |\\psi\\rangle\\langle\\psi|', '\\rho = \\sum_{i} p_{i}\\,|\\psi_{i}\\rangle\\langle\\psi_{i}|, \\qquad p_{i}\\ge0, \\qquad \\sum_{i}p_{i}=1'],
 after:'For one qubit the diagonal entries are the probabilities a computational-basis reading returns, and the off-diagonal entry is the <b>coherence</b> — the only place a relative phase survives, and therefore the only thing an $X$ or a $Y$ reading can see. Replacing $|\\psi\\rangle$ by $e^{i\\gamma}|\\psi\\rangle$ leaves $\\rho$ unchanged, because the two phases meet as $e^{i\\gamma}e^{-i\\gamma}$: the global-phase convention of chapter 1 stops being a convention here and becomes a property of the object.'},

{t:'ex', hd:'Derivation 3.1 · the density matrix of a pure state', rows:[
 ['Step 1 · Multiply the column by the row','The bra is the conjugate transpose of the ket, and a column times a row is a matrix whose entry $jk$ is $c_{j}c_{k}^{*}$. $$\\begin{aligned}|\\psi\\rangle\\langle\\psi|&=\\begin{bmatrix}c_{0}\\\\c_{1}\\end{bmatrix}\\begin{bmatrix}c_{0}^{*}&c_{1}^{*}\\end{bmatrix}\\\\&=\\begin{bmatrix}|c_{0}|^{2}&c_{0}c_{1}^{*}\\\\c_{1}c_{0}^{*}&|c_{1}|^{2}\\end{bmatrix}\\end{aligned}$$'],
 ['Step 2 · Put in the numbers','Take $|\\psi\\rangle=\\tfrac{1}{\\sqrt2}(|0\\rangle+i|1\\rangle)$. Conjugating $c_{1}=i/\\sqrt2$ gives $-i/\\sqrt2$. The relative phase is $+\\pi/2$; the minus sign comes from the conjugation, so the upper-right entry holds the conjugate phase factor. $$\\begin{aligned}c_{0}&=\\tfrac{1}{\\sqrt2},\\quad c_{1}=\\tfrac{i}{\\sqrt2},\\quad c_{0}c_{1}^{*}=\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{-i}{\\sqrt2}=-\\tfrac{i}{2}\\\\\\rho&=\\tfrac12\\begin{bmatrix}1&-i\\\\i&1\\end{bmatrix}\\end{aligned}$$'],
 ['Step 3 · Check that it is pure','Square the matrix row by column. The result is $\\rho$ again, and $\\operatorname{Tr}\\rho=\\tfrac12+\\tfrac12=1$; both hold for every pure state, because $\\langle\\psi|\\psi\\rangle=1$. $$\\begin{aligned}\\rho^{2}&=\\tfrac14\\begin{bmatrix}1+(-i)(i)&-i-i\\\\i+i&(i)(-i)+1\\end{bmatrix}\\\\&=\\tfrac14\\begin{bmatrix}2&-2i\\\\2i&2\\end{bmatrix}=\\rho\\end{aligned}$$']]},

{t:'p', text:'Not every square matrix is a state. Three conditions are needed, and each protects a probability: Hermiticity makes every expectation value real, positivity makes every probability non-negative, and unit trace makes them add to one. Together the eigenvalues of $\\rho$ are a probability distribution.'},

{t:'eqbox', cap:'which matrices are physical', tex:'\\rho=\\rho^{\\dagger}, \\qquad \\rho\\succeq0, \\qquad \\operatorname{Tr}\\rho=1',
 after:'For one qubit these collapse to a single inequality on the coherence, $|\\rho_{01}|^{2}\\le\\rho_{00}\\rho_{11}$, which is positivity written as "the determinant is not negative". It is a real physical statement rather than bookkeeping: a nearly-certain qubit is nearly incoherent.'},

{t:'ex', hd:'Derivation 3.1 · positivity of a qubit matrix', rows:[
 ['Step 1 · Write a Hermitian matrix of trace one','Hermitian puts $c^{*}$ below the diagonal, and trace one fixes the second diagonal entry. Positivity is the only test left. $$M=\\begin{bmatrix}p&c\\\\c^{*}&1-p\\end{bmatrix},\\qquad \\det M=p(1-p)-|c|^{2}$$'],
 ['Step 2 · Find the two eigenvalues','For a two-by-two matrix the characteristic polynomial is $\\lambda^{2}-(\\operatorname{Tr}M)\\lambda+\\det M$, and here $\\operatorname{Tr}M=1$. $$\\begin{aligned}\\lambda^{2}-\\lambda+\\det M&=0\\\\\\lambda&=\\tfrac12\\pm\\sqrt{\\tfrac14-\\det M}\\end{aligned}$$'],
 ['Step 3 · Ask for the smaller one to be non-negative','The larger eigenvalue is never the problem, so the test is on $\\lambda_{-}$. $$\\begin{aligned}\\lambda_{-}\\ge0&\\iff\\sqrt{\\tfrac14-\\det M}\\le\\tfrac12\\\\&\\iff\\det M\\ge0\\iff|c|^{2}\\le p(1-p)\\end{aligned}$$'],
 ['Step 4 · Apply it to a matrix that fails','Take $p=0.5$ and $c=0.8$, the upper point in the figure below. Then $\\det M=0.25-0.64=-0.39$, and the negative eigenvalue is the failure. $$\\lambda=0.5\\pm\\sqrt{0.64}=1.3,\\;-0.3$$']]},

{t:'fig', svg:physical, cap:'Every one-qubit matrix with a real coherence, drawn as a point. The shaded half disc is the physical region and the curve is its edge, where the matrix is pure. The upper point is Hermitian and has trace one, and is still not a state.'},

{t:'box', kind:'err', hd:'Two tests are not three', html:'Hermitian with unit trace is easy to arrange and means nothing on its own. Positivity is the condition that actually restricts, and it is the one skipped: a matrix estimated from noisy measured data very often fails it by a small amount, and every tomography routine has to project back onto the physical set. A reported state with a negative eigenvalue is a report that has not finished.'},

{t:'p', text:'Every prediction comes from one trace, and the same formula covers pure and mixed states with no change of case. That it agrees with the average over branches is a calculation rather than a definition, and the derivation after the box does it: the quantum average inside each branch, then the classical average over branches.'},

{t:'eqbox', cap:'every prediction, from one trace', tex:'\\langle A\\rangle = \\operatorname{Tr}\\left(\\rho A\\right), \\qquad p(m) = \\operatorname{Tr}\\left(\\rho E_{m}\\right)',
 after:'So $\\rho$ carries exactly what is needed to predict every measurement on the system, and nothing else. It is not a shorthand for a longer story about which state was really made; it is the complete answer to every question that can be asked of the system alone.'},

{t:'ex', hd:'Derivation 3.1 · the trace formula for a mean', rows:[
 ['Step 1 · The trace of an outer product','Write the trace in a basis. The two factors are numbers, so swap them, and then use completeness, $\\sum_{k}|k\\rangle\\langle k|=I$. $$\\begin{aligned}\\operatorname{Tr}\\left(|u\\rangle\\langle v|\\right)&=\\sum_{k}\\langle k|u\\rangle\\langle v|k\\rangle\\\\&=\\langle v|\\Big(\\sum_{k}|k\\rangle\\langle k|\\Big)|u\\rangle=\\langle v|u\\rangle\\end{aligned}$$'],
 ['Step 2 · Apply it to a mixture','In Step 1 take $|u\\rangle=|\\psi\\rangle$ and $\\langle v|=\\langle\\psi|A$. The trace is linear, so the weights $p_{i}$ come outside. $$\\begin{aligned}\\operatorname{Tr}\\left(|\\psi\\rangle\\langle\\psi|A\\right)&=\\langle\\psi|A|\\psi\\rangle\\\\\\operatorname{Tr}(\\rho A)&=\\sum_{i}p_{i}\\operatorname{Tr}\\left(|\\psi_{i}\\rangle\\langle\\psi_{i}|A\\right)=\\sum_{i}p_{i}\\langle\\psi_{i}|A|\\psi_{i}\\rangle\\end{aligned}$$'],
 ['Step 3 · An example by matrices','Take $\\rho=\\tfrac12|0\\rangle\\langle 0|+\\tfrac12|{+}\\rangle\\langle{+}|=\\begin{bmatrix}0.75&0.25\\\\0.25&0.25\\end{bmatrix}$. $Z$ on the right changes the sign of the second column, $X$ on the right swaps the two columns, and the mean is the sum of the diagonal of each product. $$\\begin{aligned}\\rho Z&=\\begin{bmatrix}0.75&-0.25\\\\0.25&-0.25\\end{bmatrix},\\quad\\langle Z\\rangle=0.75-0.25=0.5\\\\\\rho X&=\\begin{bmatrix}0.25&0.75\\\\0.25&0.25\\end{bmatrix},\\quad\\langle X\\rangle=0.25+0.25=0.5\\end{aligned}$$'],
 ['Step 4 · Check by branches','The same means come from the branches, with no matrix multiplied: $|0\\rangle$ gives $\\langle Z\\rangle=1$ and $|{+}\\rangle$ gives $\\langle Z\\rangle=0$. $$\\langle Z\\rangle=\\tfrac12(1)+\\tfrac12(0)=0.5$$']]},

{t:'ex', hd:'Example 3.1 · one matrix, three preparations', rows:[
 ['Given','Device A emits $|{+}\\rangle$ or $|{-}\\rangle$, each with probability $\\tfrac12$. Device B emits $|0\\rangle$ or $|1\\rangle$, each with probability $\\tfrac12$. Device C emits $|{+}i\\rangle$ or $|{-}i\\rangle$, each with probability $\\tfrac12$.'],
 ['Find','The density matrix of each device, and whether any measurement separates them.'],
 ['Step 1 · Write each outer product','Use entry $jk=c_{j}c_{k}^{*}$, from the derivation of the density matrix of a pure state. For $|{+}i\\rangle=\\tfrac{1}{\\sqrt2}(1,\\,i)$ the top-right entry is $\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{-i}{\\sqrt2}=-\\tfrac{i}{2}$. $$\\begin{aligned}|{\\pm}\\rangle\\langle{\\pm}|&=\\tfrac12\\begin{bmatrix}1&\\pm1\\\\\\pm1&1\\end{bmatrix}\\\\|{\\pm}i\\rangle\\langle{\\pm}i|&=\\tfrac12\\begin{bmatrix}1&\\mp i\\\\\\pm i&1\\end{bmatrix}\\end{aligned}$$'],
 ['Step 2 · Average the X-basis pair','Each weight is $\\tfrac12$ and each matrix carries another $\\tfrac12$. Inside that factor $\\tfrac12$ the off-diagonal entries are $+1$ and $-1$, and they cancel. $$\\tfrac12\\left(|{+}\\rangle\\langle{+}|+|{-}\\rangle\\langle{-}|\\right)=\\tfrac14\\begin{bmatrix}1+1&1-1\\\\1-1&1+1\\end{bmatrix}=\\tfrac12 I$$'],
 ['Step 3 · Average the Y-basis pair','The same cancellation happens, with $\\pm i$ in place of $\\pm1$. $$\\tfrac12\\left(|{+}i\\rangle\\langle{+}i|+|{-}i\\rangle\\langle{-}i|\\right)=\\tfrac14\\begin{bmatrix}2&-i+i\\\\i-i&2\\end{bmatrix}=\\tfrac12 I$$'],
 ['Step 4 · Compare the three','Device B has no off-diagonal entries to cancel. All three matrices are equal, and every prediction is $\\operatorname{Tr}(\\rho E)$, so every probability of every outcome of every measurement agrees, on any number of copies. $$\\tfrac12\\left(|0\\rangle\\langle 0|+|1\\rangle\\langle 1|\\right)=\\tfrac12 I$$'],
 ['Check','Try $X$ on device A. It emits $X$ eigenstates, but which one is a fair coin, so the $X$ reading is a coin as well — exactly as it is for device B.'],
 ['Common error','Adding the two kets instead of the two matrices. That gives $\\tfrac{1}{\\sqrt2}\\left(|{+}\\rangle+|{-}\\rangle\\right)=|0\\rangle$, a pure state, and a mixture is not a vector at all.']]},

{t:'box', kind:'warn', hd:'Where this is misread', html:'"The qubit really was in $|0\\rangle$ or $|1\\rangle$, we just do not know which" is a story, not a fact, and device A shows it is not forced. Nothing in the mathematics picks a preferred decomposition and no experiment does either. The matrix is the physics; the ensemble behind it is a description of a laboratory.'},

/* ---- 3.2 ---- */
{t:'h2', num:'3.2', text:'Purity and the ball of states'},

{t:'p', text:'The single most useful number about a density operator is the trace of its square. It is one exactly for pure states, where $\\rho^{2}=\\rho$ and the rank is one, and it is $1/d$ for the maximally mixed state $I/d$. It needs no diagonalisation: it is the sum of the squared moduli of all the entries.'},

{t:'eqbox', cap:'purity', tex:'\\gamma = \\operatorname{Tr}\\left(\\rho^{2}\\right) = \\sum_{k}\\lambda_{k}^{2}, \\qquad \\frac1d \\le \\gamma \\le 1',
 after:'Purity says <b>how</b> mixed and never <b>which</b> state. It is one number and a qubit state needs three: for a qubit the trace and the purity fix the two eigenvalues but say nothing about the eigenbasis, so a whole family shares one purity.'},

{t:'ex', hd:'Derivation 3.2 · the entry formula and the two bounds', rows:[
 ['Step 1 · Write the trace of the square','Entry $jj$ of $\\rho^{2}$ is $\\sum_{k}\\rho_{jk}\\rho_{kj}$. Since $\\rho$ is Hermitian, $\\rho_{kj}=\\rho_{jk}^{*}$, and each product is a squared modulus. $$\\operatorname{Tr}\\left(\\rho^{2}\\right)=\\sum_{j}\\sum_{k}\\rho_{jk}\\,\\rho_{kj}=\\sum_{j,k}|\\rho_{jk}|^{2}$$'],
 ['Step 2 · The upper bound','In the eigenbasis $\\rho^{2}$ has entries $\\lambda_{k}^{2}$. Each $\\lambda_{k}$ is a probability, so $\\lambda_{k}^{2}\\le\\lambda_{k}$; equality needs every $\\lambda_{k}$ to be $0$ or $1$, which is a pure state. $$0\\le\\lambda_{k}\\le1\\;\\Longrightarrow\\;\\gamma=\\sum_{k}\\lambda_{k}^{2}\\le\\sum_{k}\\lambda_{k}=1$$'],
 ['Step 3 · The lower bound','Use the Cauchy-Schwarz inequality for the vector of ones and the vector of eigenvalues. Equality needs the two vectors to be parallel, so every $\\lambda_{k}=1/d$, which is $I/d$. $$1=\\Big(\\sum_{k=1}^{d}1\\cdot\\lambda_{k}\\Big)^{2}\\le d\\sum_{k}\\lambda_{k}^{2}\\;\\Longrightarrow\\;\\gamma\\ge\\frac1d$$']]},

{t:'p', text:'For a qubit there is a complete picture. The three Pauli means chapter 2 collected into a vector are not a summary of the state, they <b>are</b> the state: the four matrices $I,X,Y,Z$ span every two-by-two matrix, and the trace condition fixes the coefficient of $I$.'},

{t:'eqbox', cap:'a qubit state as a vector', tex:['\\rho = \\tfrac12\\left(I+\\mathbf{r}\\cdot\\boldsymbol\\sigma\\right), \\qquad r_{a}=\\operatorname{Tr}\\left(\\rho\\,\\sigma_{a}\\right)', '\\lambda_{\\pm}=\\tfrac12\\left(1\\pm|\\mathbf{r}|\\right), \\qquad \\operatorname{Tr}\\rho^{2}=\\tfrac12\\left(1+|\\mathbf{r}|^{2}\\right)'],
 after:'Positivity is now the single statement $|\\mathbf{r}|\\le1$, so the set of qubit states is a solid ball: pure states on the surface, mixed states inside, and $I/2$ at the exact centre. Chapter 4 draws the whole sphere and names the two angles; here only the length matters.'},

{t:'ex', hd:'Derivation 3.2 · purity and eigenvalues from the Bloch vector', rows:[
 ['Step 1 · Write the Pauli form as a matrix','Add the four matrices entry by entry. $X$ fills the off-diagonal with $r_{x}$, $Y$ with $\\mp ir_{y}$, and $Z$ the diagonal with $\\pm r_{z}$. $$\\begin{aligned}\\rho&=\\tfrac12\\left(I+r_{x}X+r_{y}Y+r_{z}Z\\right)\\\\&=\\tfrac12\\begin{bmatrix}1+r_{z}&r_{x}-ir_{y}\\\\r_{x}+ir_{y}&1-r_{z}\\end{bmatrix}\\end{aligned}$$'],
 ['Step 2 · The purity','Use the purity as the sum of $|\\rho_{jk}|^{2}$. The off-diagonal entries are $(r_{x}\\mp ir_{y})/2$; inside the factor $\\tfrac12$, which the purity line carries as $\\tfrac14$, each has $|r_{x}\\mp ir_{y}|^{2}=r_{x}^{2}+r_{y}^{2}$, and the cross terms $\\pm2r_{z}$ cancel. $$\\begin{aligned}\\operatorname{Tr}\\rho^{2}&=\\tfrac14\\left[(1+r_{z})^{2}+(1-r_{z})^{2}+2(r_{x}^{2}+r_{y}^{2})\\right]\\\\&=\\tfrac14\\left[2+2|\\mathbf{r}|^{2}\\right]=\\tfrac12\\left(1+|\\mathbf{r}|^{2}\\right)\\end{aligned}$$'],
 ['Step 3 · The eigenvalues','The determinant is $\\tfrac14\\left[(1-r_{z}^{2})-(r_{x}^{2}+r_{y}^{2})\\right]$. Put it into the eigenvalue formula from the derivation of positivity in section 3.1. At $|\\mathbf{r}|=1$ the smaller eigenvalue reaches $0$, which is why the rim is the edge. $$\\begin{aligned}\\det\\rho&=\\tfrac14\\left(1-|\\mathbf{r}|^{2}\\right)\\\\\\lambda&=\\tfrac12\\pm\\sqrt{\\tfrac14-\\det\\rho}=\\tfrac12\\left(1\\pm|\\mathbf{r}|\\right)\\end{aligned}$$']]},

{t:'fig', svg:ball, cap:'A flat cross-section through the ball of qubit states. A pure state reaches the rim, a mixed one falls short, and $I/2$ sits at the centre with no direction at all.'},

{t:'box', kind:'err', hd:'The centre is not half way between $|0\\rangle$ and $|1\\rangle$', html:'$\\left(|0\\rangle+|1\\rangle\\right)/\\sqrt2$ is $|{+}\\rangle$, a pure state on the rim. The centre of the ball is the <b>mixture</b> of $|0\\rangle$ and $|1\\rangle$, which is a different object entirely. Adding vectors and adding matrices are two different operations, and this is the picture in which the difference is impossible to miss.'},

/* ---- 3.3 ---- */
{t:'h2', num:'3.3', text:'Quantum channels'},

{t:'p', text:'A closed system evolves by a unitary; a qubit on a chip is not closed. The evolution of an open system is a <b>quantum channel</b>, and every channel can be written as a sum of terms of one shape. The second condition below is what keeps the trace at one, as the derivation after the box shows. A unitary is the one-term case.'},

{t:'eqbox', cap:'a channel in Kraus form', tex:'\\mathcal{E}(\\rho)=\\sum_{k}K_{k}\\,\\rho\\,K_{k}^{\\dagger}, \\qquad \\sum_{k}K_{k}^{\\dagger}K_{k}=I',
 after:'The form is general rather than convenient: couple the system to an environment, run one unitary on the pair, then ignore the environment, and every channel arises that way. Nothing in the theory has been weakened — the whole is still a closed system running a unitary, and what makes the map on $\\rho$ non-unitary is only that part of the result is never looked at. Two different sets of Kraus operators can describe the same channel, so the operators are not physical and the map is.'},

{t:'ex', hd:'Derivation 3.3 · the trace is kept, and a bit flip term by term', rows:[
 ['Step 1 · The trace is kept','The trace is linear, and a product inside a trace may be rotated: $\\operatorname{Tr}(ABC)=\\operatorname{Tr}(CAB)$. The completeness condition then turns the sum into $I$. $$\\begin{aligned}\\operatorname{Tr}\\mathcal{E}(\\rho)&=\\sum_{k}\\operatorname{Tr}\\left(K_{k}\\rho K_{k}^{\\dagger}\\right)=\\sum_{k}\\operatorname{Tr}\\left(K_{k}^{\\dagger}K_{k}\\rho\\right)\\\\&=\\operatorname{Tr}\\Big(\\big(\\textstyle\\sum_{k}K_{k}^{\\dagger}K_{k}\\big)\\rho\\Big)=\\operatorname{Tr}\\rho=1\\end{aligned}$$'],
 ['Step 2 · Define the bit-flip channel','The <b>bit-flip</b> channel applies $X$ with probability $p$ and does nothing otherwise. $X^{\\dagger}X=I$, so the two terms add to the identity. $$\\begin{aligned}K_{0}&=\\sqrt{1-p}\\,I,\\quad K_{1}=\\sqrt{p}\\,X\\\\K_{0}^{\\dagger}K_{0}+K_{1}^{\\dagger}K_{1}&=(1-p)\\,I+p\\,I=I\\end{aligned}$$'],
 ['Step 3 · Apply it to the ground state, term by term','Take $\\rho=|0\\rangle\\langle 0|$ and $p=\\tfrac14$, so $K_{0}=\\sqrt{3/4}\\,I$ and $K_{1}=\\sqrt{1/4}\\,X$. Each square root appears twice, once on each side, so it gives the weight itself. $$\\begin{aligned}K_{0}\\rho K_{0}^{\\dagger}&=\\tfrac34\\,|0\\rangle\\langle 0|\\\\K_{1}\\rho K_{1}^{\\dagger}&=\\tfrac14\\,X|0\\rangle\\langle 0|X=\\tfrac14\\,|1\\rangle\\langle 1|\\end{aligned}$$'],
 ['Step 4 · Add the branches','A pure input has become a mixture. The trace is one, as Step 1 promised. $$\\mathcal{E}(\\rho)=\\begin{bmatrix}\\tfrac34&0\\\\0&\\tfrac14\\end{bmatrix},\\qquad\\operatorname{Tr}\\mathcal{E}(\\rho)=\\tfrac34+\\tfrac14=1$$']]},

{t:'p', text:'Two elementary qubit channels carry almost all of the practice. <b>Amplitude damping</b> describes a qubit in its upper level emitting and falling to the lower one, with $\\gamma$ the probability that the emission happens. <b>Dephasing</b>, in its phase-flip form, applies $Z$ with probability $p$ and does nothing otherwise.'},

{t:'eqbox', cap:'amplitude damping', tex:['K_{0}=\\begin{bmatrix}1&0\\\\0&\\sqrt{1-\\gamma}\\end{bmatrix}, \\qquad K_{1}=\\begin{bmatrix}0&\\sqrt{\\gamma}\\\\0&0\\end{bmatrix}', '\\rho_{11}\\mapsto(1-\\gamma)\\rho_{11}, \\qquad \\rho_{01}\\mapsto\\sqrt{1-\\gamma}\\,\\rho_{01}'],
 after:'$K_{1}$ is not a matrix any unitary could be: it sends $|1\\rangle$ to $\\sqrt{\\gamma}\\,|0\\rangle$ and $|0\\rangle$ to the zero vector, describing the branch in which a photon was emitted, and that branch is not reversible because the photon is gone. The two branches together do preserve the trace. At $\\gamma=1$ every state becomes $|0\\rangle$, which is why this is the model of relaxation towards a cold equilibrium.'},

{t:'ex', hd:'Derivation 3.3 · amplitude damping entry by entry', rows:[
 ['Step 1 · The term that keeps the qubit','$K_{0}=\\operatorname{diag}(1,\\sqrt{1-\\gamma})$ is diagonal, so entry $jk$ is multiplied by $d_{j}d_{k}$. The upper level appears twice in $\\rho_{11}$ and once in $\\rho_{01}$. $$K_{0}\\rho K_{0}^{\\dagger}=\\begin{bmatrix}\\rho_{00}&\\sqrt{1-\\gamma}\\,\\rho_{01}\\\\\\sqrt{1-\\gamma}\\,\\rho_{10}&(1-\\gamma)\\,\\rho_{11}\\end{bmatrix}$$'],
 ['Step 2 · The term that emits','$K_{1}=\\sqrt{\\gamma}\\,|0\\rangle\\langle 1|$ takes the upper level to the lower one, and $\\langle 1|\\rho|1\\rangle=\\rho_{11}$ is a number. $$K_{1}\\rho K_{1}^{\\dagger}=\\gamma\\,|0\\rangle\\langle 1|\\rho|1\\rangle\\langle 0|=\\gamma\\,\\rho_{11}\\,|0\\rangle\\langle 0|$$'],
 ['Step 3 · Add the two terms','The population $\\gamma\\rho_{11}$ leaves the upper level and arrives in the lower one, so the trace is kept. The coherence only shrinks. $$\\mathcal{E}(\\rho)=\\begin{bmatrix}\\rho_{00}+\\gamma\\rho_{11}&\\sqrt{1-\\gamma}\\,\\rho_{01}\\\\\\sqrt{1-\\gamma}\\,\\rho_{10}&(1-\\gamma)\\,\\rho_{11}\\end{bmatrix}$$']]},

{t:'ex', hd:'Example 3.2 · damping a superposition', rows:[
 ['Given','$|{+}\\rangle$ goes through amplitude damping with $\\gamma=\\tfrac12$.'],
 ['Find','The output density matrix and its purity.'],
 ['Step 1 · Write the input and the map','Every entry of $|{+}\\rangle\\langle{+}|$ is $\\tfrac12$. The map on each entry is the one just derived. $$\\begin{aligned}\\rho&=\\tfrac12\\begin{bmatrix}1&1\\\\1&1\\end{bmatrix}\\\\\\rho_{00}&\\to\\rho_{00}+\\gamma\\rho_{11},\\quad\\rho_{11}\\to(1-\\gamma)\\rho_{11},\\quad\\rho_{01}\\to\\sqrt{1-\\gamma}\\,\\rho_{01}\\end{aligned}$$'],
 ['Step 2 · Put in the numbers','Apply each rule with $\\gamma=\\tfrac12$. The trace is $0.75+0.25=1$, so no probability was lost. $$\\rho_{00}=\\tfrac12+\\tfrac12\\cdot\\tfrac12=0.75,\\quad\\rho_{11}=\\tfrac12\\cdot\\tfrac12=0.25,\\quad\\rho_{01}=\\sqrt{0.5}\\cdot\\tfrac12\\approx0.354$$'],
 ['Step 3 · The purity','Add $|\\rho_{jk}|^{2}$ over all four entries; the coherence appears twice, and $\\sqrt{0.5}\\cdot\\tfrac12=\\tfrac{\\sqrt2}{4}$. $$\\begin{aligned}\\operatorname{Tr}\\rho_{\\mathrm{out}}^{2}&=0.75^{2}+0.25^{2}+2\\left(\\tfrac{\\sqrt2}{4}\\right)^{2}\\\\&=0.5625+0.0625+0.25=0.875\\end{aligned}$$'],
 ['Check','The purity is below one, so the output is mixed: the state has moved inside the ball and towards $|0\\rangle$, where all the population ends up at $\\gamma=1$.'],
 ['Common error','Multiplying the coherence by $1-\\gamma$, like the population. That gives $\\rho_{01}=0.25$ and a purity of $0.75$. The coherence carries one factor of the amplitude, so it takes the square root.']]},

{t:'eqbox', cap:'the phase-flip channel', tex:['\\mathcal{E}_{Z}(\\rho)=(1-p)\\,\\rho + p\\,Z\\rho Z', '\\rho_{00},\\rho_{11}\\ \\text{unchanged}, \\qquad \\rho_{01}\\mapsto(1-2p)\\,\\rho_{01}'],
 after:'At $p=\\tfrac12$ the coherence is gone completely and what is left is the diagonal part of what was there. That is exactly the unrecorded measurement chapter 2 promised to describe: measuring $Z$ and throwing the result away is $\\rho\\mapsto|0\\rangle\\langle0|\\rho|0\\rangle\\langle0|+|1\\rangle\\langle1|\\rho|1\\rangle\\langle1|$, and no new postulate was needed. At $p=1$ the channel is the gate $Z$ and nothing has been lost, so the destruction is greatest in the middle and not at the end.'},

{t:'ex', hd:'Derivation 3.3 · dephasing entry by entry', rows:[
 ['Step 1 · What Z does on both sides','$Z=\\operatorname{diag}(1,-1)$, so entry $jk$ is multiplied by $z_{j}z_{k}$. On the diagonal that is $(\\pm1)^{2}=1$; off it, $(1)(-1)=-1$. $$Z\\rho Z=\\begin{bmatrix}\\rho_{00}&-\\rho_{01}\\\\-\\rho_{10}&\\rho_{11}\\end{bmatrix}$$'],
 ['Step 2 · Mix the two branches','The diagonal gets $(1-p)+p=1$. The off-diagonal gets $(1-p)-p=1-2p$. $$(1-p)\\rho+pZ\\rho Z=\\begin{bmatrix}\\rho_{00}&(1-2p)\\,\\rho_{01}\\\\(1-2p)\\,\\rho_{10}&\\rho_{11}\\end{bmatrix}$$'],
 ['Step 3 · At one half','$|0\\rangle\\langle 0|\\rho|0\\rangle\\langle 0|=\\rho_{00}|0\\rangle\\langle 0|$, and the same for $1$. So this is a $Z$ measurement whose result nobody reads. $$p=\\tfrac12:\\quad\\begin{bmatrix}\\rho_{00}&0\\\\0&\\rho_{11}\\end{bmatrix}=|0\\rangle\\langle 0|\\rho|0\\rangle\\langle 0|+|1\\rangle\\langle 1|\\rho|1\\rangle\\langle 1|$$']]},

{t:'figrow', n:2, items:[
 {svg:damping, cap:'The upper population and the coherence of $|{+}\\rangle$ under amplitude damping. The population falls linearly in $\\gamma$ and the coherence as its square root, so at every partial damping more coherence is left than population.'},
 {svg:dephasing, cap:'The same two quantities under the phase-flip channel. The populations are a flat line at one half for every $p$. Only the coherence moves, and it is what carries every interference effect in this course.'}]},

{t:'box', kind:'warn', hd:'Decoherence is basis-dependent and often misstated', html:'The phase-flip channel destroys coherence <b>in the $Z$ basis</b> and does nothing at all to a state already diagonal there: a qubit sitting in $|0\\rangle$ is untouched by any amount of dephasing. "The environment destroys superpositions" is only true once the basis is named, and naming it is what the engineering of a qubit is about.'},

/* ---- 3.4 ---- */
{t:'h2', num:'3.4', text:'Relaxation and dephasing'},

{t:'p', text:'Applied continuously rather than once, the two channels give two exponentials with two time constants. $T_{1}$ is how long a population survives and $T_{2}$ how long a relative phase does, and they are not independent: losing the population also destroys the coherence, at half the rate, which is the same $\\sqrt{1-\\gamma}$ seen above.'},

{t:'eqbox', cap:'the two decays, and the inequality between them', tex:['\\rho_{11}(t)=\\rho_{11}^{\\mathrm{eq}}+\\left[\\rho_{11}(0)-\\rho_{11}^{\\mathrm{eq}}\\right]e^{-t/T_{1}}, \\qquad \\rho_{01}(t)=e^{-t/T_{2}}\\rho_{01}(0)', '\\frac{1}{T_{2}}=\\frac{1}{2T_{1}}+\\frac{1}{T_{\\phi}} \\qquad\\Longrightarrow\\qquad T_{2}\\le 2T_{1}'],
 after:'Here $T_{\\phi}$ is the time constant of pure dephasing, the loss of phase that moves no population. Equality holds when there is no pure dephasing at all, so $T_{2}=2T_{1}$ is the best a qubit can do and every real device is below it. These are the time constants of a Markovian model in which the environment has no memory: reporting a $T_{1}$ and a $T_{2}$ is reporting the parameters of a fitted model, and a decay that is not exponential does not have them.'},

{t:'ex', hd:'Derivation 3.4 · the rate formula for T2', rows:[
 ['Step 1 · Damping over a time interval','Take the qubit cold enough that $\\rho_{11}^{\\mathrm{eq}}=0$. Then the population rule $(1-\\gamma)\\rho_{11}$ of amplitude damping is the $T_{1}$ decay. $$1-\\gamma(t)=e^{-t/T_{1}}\\;\\Longrightarrow\\;\\rho_{11}(t)=e^{-t/T_{1}}\\,\\rho_{11}(0)$$'],
 ['Step 2 · What damping does to the coherence','The coherence takes the square root of the same factor, so it decays at half the rate. Damping alone gives $T_{2}=2T_{1}$. $$\\sqrt{1-\\gamma(t)}=\\sqrt{e^{-t/T_{1}}}=e^{-t/(2T_{1})}$$'],
 ['Step 3 · Add pure dephasing','Dephasing multiplies the coherence by its own factor and leaves the populations alone. Exponentials multiply, so the rates add. $$\\begin{aligned}\\rho_{01}(t)&=e^{-t/(2T_{1})}\\,e^{-t/T_{\\phi}}\\,\\rho_{01}(0)=e^{-t/T_{2}}\\,\\rho_{01}(0)\\\\\\frac{1}{T_{2}}&=\\frac{1}{2T_{1}}+\\frac{1}{T_{\\phi}}\\ge\\frac{1}{2T_{1}}\\;\\Longrightarrow\\;T_{2}\\le2T_{1}\\end{aligned}$$'],
 ['Step 4 · An example','Take $T_{1}=100\\,\\mu\\text{s}$ and $T_{\\phi}=200\\,\\mu\\text{s}$. The result is half the ceiling $2T_{1}=200\\,\\mu\\text{s}$. $$\\frac{1}{T_{2}}=\\frac{1}{200}+\\frac{1}{200}=\\frac{1}{100}\\;\\Longrightarrow\\;T_{2}=100\\,\\mu\\text{s}$$']]},

{t:'fig', svg:times, cap:'The population $\\rho_{11}$ and the coherence $|\\rho_{01}|$ against time, in units of $T_{1}$, each divided by its value at $t=0$, for a device with $T_{2}=1.5\\,T_{1}$. The faint curve is the ceiling $T_{2}=2T_{1}$: no coherence may decay more slowly than that, whatever else is done.'},

{t:'box', kind:'warn', hd:'$T_{2}$ and $T_{2}^{*}$ are different measurements', html:'$T_{2}^{*}$ is the decay seen in a plain interference experiment, and it includes drift of the qubit frequency between one run and the next. A spin echo cancels a frequency offset that stays constant during each run, and the $T_{2}$ it returns can be longer than $T_{2}^{*}$. Quoting one where the other was measured overstates or understates the device by a large factor, and the two are routinely confused.'},

/* ---- 3.5 ---- */
{t:'h2', num:'3.5', text:'Composite systems and the partial trace'},

{t:'p', text:'A general two-qubit pure state has four amplitudes, $c_{0}|00\\rangle+c_{1}|01\\rangle+c_{2}|10\\rangle+c_{3}|11\\rangle$, and the product of two single-qubit states is the special case in which they factor. Reading the product column below shows the ordering: the left factor changes the amplitude in pairs and the right factor changes it every entry, so the left factor is the more significant bit and entry $x$ of the column is the amplitude of the bit string $x$ written in binary.'},

{t:'eqbox', cap:'the ordering this course fixes', tex:'\\begin{bmatrix}a\\\\b\\end{bmatrix}\\otimes\\begin{bmatrix}c\\\\d\\end{bmatrix}=\\begin{bmatrix}ac\\\\ad\\\\bc\\\\bd\\end{bmatrix}, \\qquad |q_{1}q_{0}\\rangle',
 after:'This is the convention that fails silently. A library that counts qubits the other way builds $(ac,\\,bc,\\,ad,\\,bd)$ from the same two states: nothing raises an error, the norm is still one, two of the four entries agree, and every number downstream describes a different state. Whenever a state crosses from one piece of software to another, print the four amplitudes and look at them. An operation on the first qubit alone is $A\\otimes I$ and on the second alone $I\\otimes B$, and those two commute because they act on different factors.'},

{t:'ex', hd:'Derivation 3.5 · the product of two qubit states', rows:[
 ['Step 1 · Distribute the product','The tensor product is linear in each factor, like an ordinary product. Each pair of kets joins into one bit string, left bit first: $|x\\rangle\\otimes|y\\rangle=|xy\\rangle$. $$\\begin{aligned}&\\left(a|0\\rangle+b|1\\rangle\\right)\\otimes\\left(c|0\\rangle+d|1\\rangle\\right)\\\\&\\quad=ac\\,|00\\rangle+ad\\,|01\\rangle+bc\\,|10\\rangle+bd\\,|11\\rangle\\end{aligned}$$'],
 ['Step 2 · Read the entries in order','Entry $x$ is the amplitude of the bit string $x$ written in binary: $00,01,10,11$ are entries $0,1,2,3$. $$\\left(c_{0},c_{1},c_{2},c_{3}\\right)=\\left(ac,\\;ad,\\;bc,\\;bd\\right)$$'],
 ['Step 3 · An example','Take $|{+}\\rangle\\otimes|1\\rangle$. Only $ad$ and $bd$ survive, entries $1$ and $3$; both strings end in $1$, the value of the right qubit. $$|{+}\\rangle\\otimes|1\\rangle:\\quad a=b=\\tfrac{1}{\\sqrt2},\\;c=0,\\;d=1\\;\\Longrightarrow\\;\\left(0,\\;\\tfrac{1}{\\sqrt2},\\;0,\\;\\tfrac{1}{\\sqrt2}\\right)$$']]},

{t:'p', text:'Given a joint state, the operation that answers "what is the state of $A$ by itself" is the <b>partial trace</b>. It does not depend on which basis of $B$ is used, and it is the only operation with the property that makes it the right answer: it reproduces every measurement performed on $A$ alone. That second line is the definition worth remembering — $\\rho_A$ is not an approximation and not an average over anything, it is the exact state for that class of questions.'},

{t:'eqbox', cap:'the partial trace', tex:['\\rho_{A}=\\operatorname{Tr}_{B}\\left(\\rho_{AB}\\right)=\\sum_{j}\\left(I_{A}\\otimes\\langle j|\\right)\\rho_{AB}\\left(I_{A}\\otimes|j\\rangle\\right)', '\\operatorname{Tr}\\left(\\rho_{A}A\\right)=\\operatorname{Tr}\\left[\\rho_{AB}\\left(A\\otimes I_{B}\\right)\\right] \\quad\\text{for every }A'],
 after:'For two qubits there is a block rule. Cut the four-by-four matrix into four two-by-two blocks: the traces of the blocks are $\\rho_{A}$, and the sum of the two diagonal blocks is $\\rho_{B}$. Two different operations, and getting them the wrong way round is the usual slip.'},

{t:'ex', hd:'Example 3.3 · one qubit of a Bell pair', rows:[
 ['Given','Two qubits in the Bell state $|\\Phi^{+}\\rangle=\\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|11\\rangle\\right)$.'],
 ['Find','The reduced state $\\rho_{A}=\\operatorname{Tr}_{B}\\,|\\Phi^{+}\\rangle\\langle\\Phi^{+}|$, and in particular its off-diagonal entry $\\langle 0|\\rho_{A}|1\\rangle$.'],
 ['Step 1 · Form the joint density operator','A pure state gives $\\rho=|\\psi\\rangle\\langle\\psi|$. Multiply out the two brackets: two terms times two terms gives four, and the two factors of $\\tfrac{1}{\\sqrt2}$ give $\\tfrac12$. $$\\begin{aligned}\\rho_{AB}&=\\tfrac12\\left(|00\\rangle+|11\\rangle\\right)\\left(\\langle 00|+\\langle 11|\\right)\\\\&=\\tfrac12\\left(|00\\rangle\\langle 00|+|00\\rangle\\langle 11|+|11\\rangle\\langle 00|+|11\\rangle\\langle 11|\\right)\\end{aligned}$$'],
 ['Step 2 · Split each term into A and B','The first letter of each string belongs to $A$ and the second to $B$, so $|00\\rangle\\langle 11|$ becomes $|0\\rangle\\langle 1|\\otimes|0\\rangle\\langle 1|$. The partial trace will act on the right-hand factor only. $$\\begin{aligned}|ab\\rangle\\langle cd|&=|a\\rangle\\langle c|\\otimes|b\\rangle\\langle d|\\\\\\rho_{AB}&=\\tfrac12\\big(|0\\rangle\\langle 0|\\otimes|0\\rangle\\langle 0|+|0\\rangle\\langle 1|\\otimes|0\\rangle\\langle 1|\\\\&\\qquad+|1\\rangle\\langle 0|\\otimes|1\\rangle\\langle 0|+|1\\rangle\\langle 1|\\otimes|1\\rangle\\langle 1|\\big)\\end{aligned}$$'],
 ['Step 3 · The partial trace of one term','Use the definition $\\operatorname{Tr}_{B}\\,M=\\sum_{j}\\left(I\\otimes\\langle j|\\right)M\\left(I\\otimes|j\\rangle\\right)$. The bra $\\langle j|$ and the ket $|j\\rangle$ reach only the $B$ factor and leave two numbers; reorder them, then use completeness. $$\\begin{aligned}\\operatorname{Tr}_{B}\\left(|a\\rangle\\langle c|\\otimes|b\\rangle\\langle d|\\right)&=\\sum_{j}|a\\rangle\\langle c|\\,\\langle j|b\\rangle\\langle d|j\\rangle\\\\&=|a\\rangle\\langle c|\\,\\langle d|\\Big(\\sum_{j}|j\\rangle\\langle j|\\Big)|b\\rangle=|a\\rangle\\langle c|\\,\\langle d|b\\rangle\\end{aligned}$$'],
 ['Step 4 · Apply it to the four terms','Each term keeps its $A$ factor and is weighted by $\\langle d|b\\rangle$ from its $B$ factor. The two cross terms get $\\langle 1|0\\rangle=\\langle 0|1\\rangle=0$ and drop out, so $\\langle 0|\\rho_{A}|1\\rangle=0$. $$\\begin{aligned}\\rho_{A}&=\\tfrac12\\left(|0\\rangle\\langle 0|\\,\\langle 0|0\\rangle+|0\\rangle\\langle 1|\\,\\langle 1|0\\rangle+|1\\rangle\\langle 0|\\,\\langle 0|1\\rangle+|1\\rangle\\langle 1|\\,\\langle 1|1\\rangle\\right)\\\\&=\\tfrac12\\left(|0\\rangle\\langle 0|+|1\\rangle\\langle 1|\\right)=\\tfrac12 I\\end{aligned}$$'],
 ['Step 5 · Check by the block rule','In the basis $|00\\rangle,|01\\rangle,|10\\rangle,|11\\rangle$ the $1$s sit at rows and columns $00$ and $11$. So $M_{00}=\\tfrac12\\operatorname{diag}(1,0)$, $M_{11}=\\tfrac12\\operatorname{diag}(0,1)$, and $M_{01}$, $M_{10}$ hold their $\\tfrac12$ off the diagonal, so their trace is $0$. $$\\begin{aligned}\\rho_{AB}&=\\tfrac12\\begin{bmatrix}1&0&0&1\\\\0&0&0&0\\\\0&0&0&0\\\\1&0&0&1\\end{bmatrix}\\\\\\rho_{A}&=\\begin{bmatrix}\\operatorname{Tr}M_{00}&\\operatorname{Tr}M_{01}\\\\\\operatorname{Tr}M_{10}&\\operatorname{Tr}M_{11}\\end{bmatrix}=\\begin{bmatrix}\\tfrac12&0\\\\0&\\tfrac12\\end{bmatrix}\\end{aligned}$$'],
 ['Check','The two routes agree, and $\\operatorname{Tr}\\rho_{A}=\\tfrac12+\\tfrac12=1$, as every density operator needs. Every measurement on one qubit of a Bell pair is a fair coin, in every basis, which is what $I/2$ says.'],
 ['Common error','Taking the trace of the left factor, $\\langle c|a\\rangle$, instead of the right one. That traces out $A$ and gives $\\rho_{B}$. For $|\\Phi^{+}\\rangle$ the two are equal, so the slip stays hidden until the state is not symmetric.']]},

{t:'ex', hd:'Derivation 3.5 · the purity of a pure pair and of its halves', rows:[
 ['Step 1 · A pure pair has purity one','The middle factor $\\langle\\psi|\\psi\\rangle$ is $1$. This holds for every pure state, entangled or not. $$\\rho_{AB}^{2}=|\\psi\\rangle\\langle\\psi|\\psi\\rangle\\langle\\psi|=\\rho_{AB}\\;\\Longrightarrow\\;\\operatorname{Tr}\\rho_{AB}^{2}=\\operatorname{Tr}\\rho_{AB}=1$$'],
 ['Step 2 · A product pair has a pure half','Use the one-term rule of Step 3 in Example 3.3: keep the $A$ factor and multiply by the trace of the $B$ factor. $$\\operatorname{Tr}_{B}\\left(|a\\rangle\\langle a|\\otimes|b\\rangle\\langle b|\\right)=|a\\rangle\\langle a|\\,\\langle b|b\\rangle=|a\\rangle\\langle a|$$'],
 ['Step 3 · A singlet has a mixed half','For $\\tfrac{1}{\\sqrt2}(|01\\rangle-|10\\rangle)$, $\\rho_{AB}$ has four terms. In the cross terms the $B$ factors are $|1\\rangle\\langle 0|$ and $|0\\rangle\\langle 1|$, whose traces are $0$. $$\\begin{aligned}\\rho_{A}&=\\tfrac12\\left(|0\\rangle\\langle 0|\\langle 1|1\\rangle-|0\\rangle\\langle 1|\\langle 0|1\\rangle-|1\\rangle\\langle 0|\\langle 1|0\\rangle+|1\\rangle\\langle 1|\\langle 0|0\\rangle\\right)\\\\&=\\tfrac12 I,\\qquad\\operatorname{Tr}\\rho_{A}^{2}=\\tfrac14+\\tfrac14=\\tfrac12\\end{aligned}$$'],
 ['Step 4 · Compare','Both pairs are pure. The product pair has pure halves, and the entangled pair has halves at the bottom of the range: nothing about the pair is unknown and everything about each qubit is. That cannot happen classically, where a certain joint description makes every part certain too.']]},

{t:'box', kind:'ok', hd:'A working definition of entanglement', html:'A pure joint state is <b>entangled</b> exactly when its reduced states are mixed. There are then two sources of a mixed state and they are not distinguishable from inside: either a classical coin decided the preparation, or the system is entangled with something else that is not being looked at. On real hardware the second is usually the honest description — the qubit is entangled with its environment, and $\\rho$ is what is left after tracing the environment out.'},

{t:'box', kind:'warn', hd:'A partial trace cannot be undone', html:'Two very different joint states can share a reduced state: the Bell pair and the classical mixture $\\tfrac12|00\\rangle\\langle00|+\\tfrac12|11\\rangle\\langle11|$ both give $I/2$ on each side. So $\\rho_{A}$ and $\\rho_{B}$ together do not determine $\\rho_{AB}$, and everything that distinguishes those two joint states lives in the correlations the partial trace threw away.'},

/* ---- 3.6 ---- */
{t:'h2', num:'3.6', text:'Separability and the Schmidt decomposition'},

{t:'p', text:'A bipartite pure state is <b>separable</b> when it is a product and <b>entangled</b> when it is not. For two qubits the test is one determinant, and it vanishes exactly when the four amplitudes factor as $ac,\\,ad,\\,bc,\\,bd$. So $\\tfrac{1}{\\sqrt2}(|01\\rangle+|11\\rangle)$ is $|{+}\\rangle\\otimes|1\\rangle$, while $\\tfrac{1}{\\sqrt2}(|00\\rangle+|11\\rangle)$ is no product at all, for any choice of the two single-qubit states.'},

{t:'eqbox', cap:'the amplitude test, and the general form', tex:['|\\psi\\rangle \\text{ is a product} \\iff c_{0}c_{3}-c_{1}c_{2}=0', '|\\psi\\rangle_{AB}=\\sum_{k=1}^{r}\\sqrt{\\lambda_{k}}\\,|u_{k}\\rangle_{A}|v_{k}\\rangle_{B}, \\qquad \\lambda_{k}>0, \\quad \\sum_{k}\\lambda_{k}=1'],
 after:'The second line is the <b>Schmidt decomposition</b>: two orthonormal sets, chosen for the state, in which only the diagonal terms survive. The number of terms $r$ is the <b>Schmidt rank</b>, the reduced states are $\\rho_{A}=\\sum_k\\lambda_k|u_k\\rangle\\langle u_k|$ and likewise for $B$, and the state is entangled exactly when $r>1$. Both sides always have the same non-zero eigenvalues, so the smaller side caps the rank and entanglement of a pure state cannot be more on one side than on the other. For mixed states "separable" means a mixture of products rather than one product, and the determinant test no longer applies: it is a test for pure states only.'},

{t:'ex', hd:'Derivation 3.6 · the product test', rows:[
 ['Step 1 · A product has determinant zero','Write the four amplitudes as an array, rows for $q_{1}$ and columns for $q_{0}$. The amplitudes of a product come from the derivation of the product of two qubit states in section 3.5, and the two products in the determinant are the same four numbers. $$\\begin{bmatrix}c_{0}&c_{1}\\\\c_{2}&c_{3}\\end{bmatrix}=\\begin{bmatrix}ac&ad\\\\bc&bd\\end{bmatrix},\\qquad(ac)(bd)-(ad)(bc)=0$$'],
 ['Step 2 · Determinant zero gives a product','A non-zero two-by-two matrix with determinant zero has rank one; this one is not zero, because the state is normalised. So both rows are multiples of one row $(c,d)$, taken as a unit row. Those multiples are the amplitudes of the left qubit. $$\\begin{aligned}c_{0}c_{3}=c_{1}c_{2}&\\;\\Longrightarrow\\;(c_{0},c_{1})=a\\,(c,d),\\;\\;(c_{2},c_{3})=b\\,(c,d)\\\\&\\;\\Longrightarrow\\;|\\psi\\rangle=\\left(a|0\\rangle+b|1\\rangle\\right)\\otimes\\left(c|0\\rangle+d|1\\rangle\\right)\\end{aligned}$$'],
 ['Step 3 · Factor an example','Take the amplitudes $\\tfrac12(1,1,1,1)$; the determinant of their $2\\times2$ array is $\\tfrac14-\\tfrac14=0$. Both rows are $\\tfrac{1}{\\sqrt2}$ times the unit row $\\tfrac{1}{\\sqrt2}(1,1)$; check: $ac=\\tfrac12$, as in the array. $$\\tfrac12\\begin{bmatrix}1&1\\\\1&1\\end{bmatrix}:\\quad(c,d)=\\tfrac{1}{\\sqrt2}(1,1),\\;\\;a=b=\\tfrac{1}{\\sqrt2}\\;\\Longrightarrow\\;|{+}\\rangle\\otimes|{+}\\rangle$$']]},

{t:'ex', hd:'Derivation 3.6 · the reduced states from the Schmidt form', rows:[
 ['Step 1 · Form the joint operator','Multiply the Schmidt sum by its own bra. Each term of the double sum is already split into an $A$ factor and a $B$ factor. $$\\rho_{AB}=\\sum_{k,l}\\sqrt{\\lambda_{k}\\lambda_{l}}\\;|u_{k}\\rangle\\langle u_{l}|\\otimes|v_{k}\\rangle\\langle v_{l}|$$'],
 ['Step 2 · Trace out each side','Use the one-term rule of Example 3.3. The $v_{k}$ are orthonormal, so $\\langle v_{l}|v_{k}\\rangle$ is $1$ when $l=k$ and $0$ otherwise; the same with the $u_{k}$ gives $\\rho_{B}$. Both have the eigenvalues $\\lambda_{k}$. $$\\begin{aligned}\\rho_{A}&=\\sum_{k,l}\\sqrt{\\lambda_{k}\\lambda_{l}}\\,|u_{k}\\rangle\\langle u_{l}|\\,\\langle v_{l}|v_{k}\\rangle=\\sum_{k}\\lambda_{k}|u_{k}\\rangle\\langle u_{k}|\\\\\\rho_{B}&=\\sum_{k}\\lambda_{k}|v_{k}\\rangle\\langle v_{k}|\\end{aligned}$$'],
 ['Step 3 · An example','Take $\\tfrac{\\sqrt3}{2}|00\\rangle+\\tfrac12|11\\rangle$, already in Schmidt form with $\\sqrt{\\lambda_{1}}=\\tfrac{\\sqrt3}{2}$ and $\\sqrt{\\lambda_{2}}=\\tfrac12$. Two terms, so the state is entangled; the purity is above one half, so not maximally. $$\\rho_{A}=\\begin{bmatrix}\\tfrac34&0\\\\0&\\tfrac14\\end{bmatrix},\\quad\\operatorname{Tr}\\rho_{A}^{2}=\\tfrac{9}{16}+\\tfrac{1}{16}=0.625$$']]},

{t:'p', text:'The decomposition is computed with a singular value decomposition. Write the amplitudes as a matrix instead of a column, rows indexed by the first system and columns by the second; then $C=U\\Sigma V^{\\dagger}$ is the Schmidt decomposition and the singular values are $\\sqrt{\\lambda_k}$. The Schmidt basis of the first system is the columns of $U$, and that of the second is the columns of $V^{*}$, the complex conjugate of $V$, because $C=\\sum_k s_k\\,u_k v_k^{\\dagger}$. For a real $C$, as in Example 3.4, the SVD can be chosen real, and then $V^{*}=V$. Nothing has to be derived twice: $\\rho_{A}=CC^{\\dagger}$, and the singular values of $C$ are the square roots of the eigenvalues of $CC^{\\dagger}$ by definition.'},

{t:'ex', hd:'Example 3.4 · a Schmidt decomposition by hand', rows:[
 ['Given','$|\\psi\\rangle=\\tfrac{1}{\\sqrt3}\\left(|00\\rangle+|01\\rangle+|11\\rangle\\right)$.'],
 ['Find','The eigenvalues $\\lambda_{k}$ of its reduced state, and its Schmidt coefficients, the singular values $\\sqrt{\\lambda_{k}}$.'],
 ['Step 1 · Reshape the amplitudes','Rows are the values of $q_{1}$ and columns the values of $q_{0}$: entry $C_{ij}$ is the amplitude of $|ij\\rangle$. $$c=\\tfrac{1}{\\sqrt3}\\left(1,\\,1,\\,0,\\,1\\right)\\;\\Longrightarrow\\;C=\\tfrac{1}{\\sqrt3}\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}$$'],
 ['Step 2 · Form the reduced state','$C^{\\dagger}$ is the conjugate transpose; the entries are real, so it is the transpose. The trace is $\\tfrac23+\\tfrac13=1$, as a state needs. $$\\rho_{A}=CC^{\\dagger}=\\tfrac13\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}\\begin{bmatrix}1&0\\\\1&1\\end{bmatrix}=\\tfrac13\\begin{bmatrix}2&1\\\\1&1\\end{bmatrix}$$'],
 ['Step 3 · The eigenvalues','Use the two-by-two rule $\\lambda=\\tfrac12\\pm\\sqrt{\\tfrac14-\\det}$ from section 3.1, with $\\tfrac14-\\tfrac19=\\tfrac{5}{36}$. $$\\begin{aligned}\\det\\rho_{A}&=\\tfrac19(2\\cdot1-1\\cdot1)=\\tfrac19\\\\\\lambda&=\\tfrac12\\pm\\sqrt{\\tfrac14-\\tfrac19}=\\tfrac12\\pm\\tfrac{\\sqrt5}{6}\\approx0.873,\\;0.127\\end{aligned}$$'],
 ['Step 4 · The Schmidt coefficients','Take square roots. Two non-zero terms, so the state is entangled, though far from maximally: the larger squared coefficient, $\\lambda_{1}$, carries $87\\%$ of the weight. $$\\sqrt{\\lambda_{1}}\\approx0.934,\\qquad\\sqrt{\\lambda_{2}}\\approx0.357,\\qquad r=2$$'],
 ['Check','The two $\\lambda$ add to $1$. The singular values multiply to $|\\det C|=\\tfrac13$: $0.934\\times0.357\\approx0.333$. And $\\det C\\neq0$, so the product test also says entangled.'],
 ['Common error','Putting $q_{0}$ in the rows. That gives $C^{\\mathsf T}$. The singular values do not change, but the two Schmidt bases swap sides, and every later step names the wrong qubit. A second slip is to answer $\\tfrac23$: that is $|c_{0}|^{2}+|c_{1}|^{2}$, the probability that $q_{1}$ reads $0$, not an eigenvalue.']]},

{t:'box', kind:'err', hd:'Two things to state before reshaping', html:'The qubit ordering, and which qubits go into the rows. Reshaping the wrong way round transposes $C$, which leaves the singular values alone and swaps the two Schmidt bases — so the entanglement number looks right while the states attached to it belong to the other system. And the rank is the count of singular values above a stated tolerance: a value of $10^{-16}$ is a zero, and calling it a third Schmidt term is reporting rounding.'},

/* ---- 3.7 ---- */
{t:'h2', num:'3.7', text:'Entropy'},

{t:'p', text:'The rank counts; the entropy weighs. The von Neumann entropy is the Shannon entropy of the eigenvalues of $\\rho$, in bits, and for a <b>pure</b> bipartite state the entropy of either reduced state is the amount of entanglement the pair carries. A maximally entangled pair of qubits carries one bit, called one <b>ebit</b>, and it is the unit every protocol in chapter 5 is priced in.'},

{t:'eqbox', cap:'entanglement entropy', tex:'S(\\rho)=-\\operatorname{Tr}\\left(\\rho\\log_{2}\\rho\\right)=-\\sum_{k}\\lambda_{k}\\log_{2}\\lambda_{k}, \\qquad S(\\rho_{A})=S(\\rho_{B})',
 after:'This measure is only for pure pairs. For a mixed joint state $S(\\rho_A)$ measures the total uncertainty about $A$, which mixes entanglement together with ordinary classical noise, and a separable mixed state can have a large $S(\\rho_A)$ while carrying no entanglement at all. Quoting the reduced entropy of a noisy pair as its entanglement is a common and serious overstatement.'},

{t:'ex', hd:'Derivation 3.7 · the entropy at its two ends, and one value between', rows:[
 ['Step 1 · A pure state','$\\log_{2}1=0$. The term $0\\log_{2}0$ is taken as $0$, its limit, because $x\\log_{2}x\\to0$ as $x\\to0$. $$\\lambda=(1,0,\\ldots,0):\\quad S=-1\\log_{2}1-0\\log_{2}0=0$$'],
 ['Step 2 · The maximally mixed state','All $d$ terms are equal, so the sum is $d$ times one term. For a qubit, $d=2$ gives one bit. $$\\lambda_{k}=\\tfrac1d:\\quad S=-\\sum_{k=1}^{d}\\tfrac1d\\log_{2}\\tfrac1d=-\\log_{2}\\tfrac1d=\\log_{2}d$$'],
 ['Step 3 · An example','Take $\\lambda=\\tfrac34,\\tfrac14$, the spectrum of either reduced state of $\\tfrac{\\sqrt3}{2}|00\\rangle+\\tfrac12|11\\rangle$ from the derivation of the reduced states above. Write $0.75=3/4$, so $\\log_{2}0.75=\\log_{2}3-\\log_{2}4$ with $\\log_{2}3\\approx1.585$; the minus signs in $S$ make both terms positive. $$\\begin{aligned}\\log_{2}0.75&=\\log_{2}3-2\\approx-0.415,\\qquad\\log_{2}0.25=-2\\\\S&\\approx0.75(0.415)+0.25(2)\\approx0.311+0.5\\approx0.811\\end{aligned}$$']]},

{t:'figrow', n:2, items:[
 {svg:schmidt, cap:'The squared Schmidt coefficients $\\lambda_{1}=\\cos^{2}\\theta$ and $\\lambda_{2}=\\sin^{2}\\theta$ of $\\cos\\theta\\,|00\\rangle+\\sin\\theta\\,|11\\rangle$. At the ends one of them is zero, the rank is one, and the state is a product; where they are equal the pair is maximally entangled.'},
 {svg:entropy, cap:'The entanglement entropy of a two-term Schmidt spectrum, against $\\lambda_{1}$, with $\\lambda_{2}=1-\\lambda_{1}$. Zero at both ends, where the state is a product, and one bit in the middle.'}]},

/* ---- 3.8 ---- */
{t:'h2', num:'3.8', text:'Bell correlations'},

{t:'p', text:'Four maximally entangled two-qubit states are used constantly, and together they are an orthonormal basis of the four-dimensional space. Every one of them has $\\rho_{A}=\\rho_{B}=I/2$, so no measurement on one qubit tells them apart; what separates them is entirely in the joint correlations.'},

{t:'eqbox', cap:'the Bell states, and the correlations of one of them', tex:['|\\Phi^{\\pm}\\rangle=\\frac{|00\\rangle\\pm|11\\rangle}{\\sqrt2}, \\qquad |\\Psi^{\\pm}\\rangle=\\frac{|01\\rangle\\pm|10\\rangle}{\\sqrt2}', '\\langle X\\otimes X\\rangle=1, \\qquad \\langle Y\\otimes Y\\rangle=-1, \\qquad \\langle Z\\otimes Z\\rangle=1'],
 after:'Each correlation is $\\pm1$, so each is a certain statement about the pair: measure both qubits in the $X$ basis and the two answers always agree, even though each answer alone is a fair coin. The classical mixture $\\tfrac12|00\\rangle\\langle00|+\\tfrac12|11\\rangle\\langle11|$ reproduces the $Z$ correlation exactly and gives zero for the other two, so any model saying "the pair was made as $00$ or as $11$, we just do not know which" gets the first right and the other two wrong.'},

{t:'ex', hd:'Derivation 3.8 · the three correlations of a Bell state', rows:[
 ['Step 1 · X on both qubits','$X$ flips a bit, so the two terms of $|\\Phi^{+}\\rangle$ swap, and a sum does not change when its terms swap. An eigenvector with eigenvalue $1$ has mean $1$. $$\\begin{aligned}X\\otimes X\\,|00\\rangle&=|11\\rangle,\\quad X\\otimes X\\,|11\\rangle=|00\\rangle\\\\&\\Longrightarrow\\;X\\otimes X\\,|\\Phi^{+}\\rangle=|\\Phi^{+}\\rangle,\\;\\;\\langle X\\otimes X\\rangle=1\\end{aligned}$$'],
 ['Step 2 · Y on both qubits','$Y|0\\rangle=i|1\\rangle$ and $Y|1\\rangle=-i|0\\rangle$, from the columns of $Y$. Both terms pick up $-1$, so the state is an eigenvector with eigenvalue $-1$. $$\\begin{aligned}Y\\otimes Y\\,|00\\rangle&=(i)(i)\\,|11\\rangle=-|11\\rangle,\\quad Y\\otimes Y\\,|11\\rangle=(-i)(-i)\\,|00\\rangle=-|00\\rangle\\\\&\\Longrightarrow\\;\\langle Y\\otimes Y\\rangle=-1\\end{aligned}$$'],
 ['Step 3 · Z on both, and the mixture','Each term has equal bits, so $Z\\otimes Z$ gives $+1$, and the classical mixture agrees. On $X\\otimes X$ each branch of the mixture is sent to the other, which is orthogonal to it, so the mean is $0$; the mean of $Y\\otimes Y$ is $0$ the same way. $$\\begin{aligned}Z\\otimes Z\\,|00\\rangle&=|00\\rangle,\\quad Z\\otimes Z\\,|11\\rangle=(-1)^{2}|11\\rangle\\;\\Longrightarrow\\;\\langle Z\\otimes Z\\rangle=1\\\\\\text{mixture: }\\langle X\\otimes X\\rangle&=\\tfrac12\\langle 00|11\\rangle+\\tfrac12\\langle 11|00\\rangle=0\\end{aligned}$$']]},

{t:'p', text:'That is not yet a proof that no such model works, because a cleverer one might be built. The argument that closes it uses two measurements on each side, each returning $\\pm1$, combined into one number with the fourth term subtracted. Suppose every run carries definite values $a_0,a_1,b_0,b_1\\in\\{\\pm1\\}$, fixed before the settings are chosen. The derivation after the box shows that this assumption alone bounds the combination.'},

{t:'eqbox', cap:'the CHSH combination and its classical bound', tex:['S=\\langle A_{0}B_{0}\\rangle+\\langle A_{0}B_{1}\\rangle+\\langle A_{1}B_{0}\\rangle-\\langle A_{1}B_{1}\\rangle', '\\left|S\\right|\\le2 \\qquad \\text{for every local model with pre-existing values}'],
 after:'No quantum mechanics went into that derivation. It uses only three things. The four numbers exist together in each run, which is what "the values were there before anyone looked" means. One party\u2019s value does not depend on the other party\u2019s setting. And the settings are chosen independently of the values. The minus sign is what makes the bound bite: with four plus signs the classical bound would be four and so would the quantum one.'},

{t:'ex', hd:'Derivation 3.8 · the classical bound', rows:[
 ['Step 1 · Group one run','Take out $a_{0}$ from the first two terms and $a_{1}$ from the last two. This needs all four values in the same run, which is the assumption. $$\\begin{aligned}s&=a_{0}b_{0}+a_{0}b_{1}+a_{1}b_{0}-a_{1}b_{1}\\\\&=a_{0}\\left(b_{0}+b_{1}\\right)+a_{1}\\left(b_{0}-b_{1}\\right)\\end{aligned}$$'],
 ['Step 2 · Check the two cases','$b_{0}$ and $b_{1}$ are each $\\pm1$, so they are either equal or opposite. In each case one bracket is $0$ and the other is $\\pm2$. $$\\begin{aligned}b_{0}=b_{1}:&\\quad s=a_{0}(\\pm2)+a_{1}(0)=\\pm2\\\\b_{0}=-b_{1}:&\\quad s=a_{0}(0)+a_{1}(\\pm2)=\\pm2\\end{aligned}$$'],
 ['Step 3 · Average over runs','Each correlation is an average of a product, and each pair of settings is measured on different runs. If the settings are chosen independently of the values, the four averages are over the same population of runs, so $S$ is the average of $s$, and an average of numbers $\\pm2$ stays in $[-2,2]$. $$S=\\langle A_{0}B_{0}\\rangle+\\langle A_{0}B_{1}\\rangle+\\langle A_{1}B_{0}\\rangle-\\langle A_{1}B_{1}\\rangle=\\overline{s}\\;\\Longrightarrow\\;|S|\\le2$$']]},

{t:'ex', hd:'Derivation 3.8 · the correlation for two measurement directions', rows:[
 ['Step 1 · Expand both directions','$\\mathbf{n}\\cdot\\boldsymbol\\sigma=n_{x}X+n_{y}Y+n_{z}Z$. The tensor product and the mean are both linear, so nine terms appear. $$\\langle(\\mathbf{n}\\cdot\\boldsymbol\\sigma)\\otimes(\\mathbf{m}\\cdot\\boldsymbol\\sigma)\\rangle=\\sum_{a,b\\in\\{x,y,z\\}}n_{a}m_{b}\\,\\langle\\sigma_{a}\\otimes\\sigma_{b}\\rangle$$'],
 ['Step 2 · Find the nine Pauli correlations','The three equal pairs come from the derivation of the Bell-state correlations. Every unequal pair sends $|\\Phi^{+}\\rangle$ to another Bell state, as $X\\otimes Z$ does here, and the Bell states are orthogonal. $$\\begin{aligned}\\langle X\\otimes X\\rangle&=1,\\quad\\langle Y\\otimes Y\\rangle=-1,\\quad\\langle Z\\otimes Z\\rangle=1\\\\X\\otimes Z\\,|\\Phi^{+}\\rangle&=\\tfrac{1}{\\sqrt2}\\left(|10\\rangle-|01\\rangle\\right)\\perp|\\Phi^{+}\\rangle\\;\\Longrightarrow\\;\\langle X\\otimes Z\\rangle=0\\end{aligned}$$'],
 ['Step 3 · Sum, then use angles','Only the three equal pairs survive. In the $z$–$x$ plane $n_{y}=m_{y}=0$, and the angle-difference formula finishes it. $$\\begin{aligned}\\langle(\\mathbf{n}\\cdot\\boldsymbol\\sigma)\\otimes(\\mathbf{m}\\cdot\\boldsymbol\\sigma)\\rangle&=n_{x}m_{x}-n_{y}m_{y}+n_{z}m_{z}\\\\&=\\sin\\alpha\\sin\\beta+\\cos\\alpha\\cos\\beta=\\cos(\\alpha-\\beta)\\end{aligned}$$ The second line puts in $\\mathbf{n}=(\\sin\\alpha,0,\\cos\\alpha)$ and $\\mathbf{m}=(\\sin\\beta,0,\\cos\\beta)$.']]},

{t:'ex', hd:'Example 3.5 · reaching 2√2', rows:[
 ['Given','$|\\Phi^{+}\\rangle$, with $A_{0}=Z$, $A_{1}=X$, $B_{0}=(Z+X)/\\sqrt2$ and $B_{1}=(Z-X)/\\sqrt2$.'],
 ['Find','The four correlations and the CHSH value $S$.'],
 ['Step 1 · Turn each setting into an angle','Each setting is $\\mathbf{n}\\cdot\\boldsymbol\\sigma$ for a direction in the $z$–$x$ plane, at an angle from $z$. $(Z-X)/\\sqrt2$ has $\\mathbf{m}=(-\\tfrac{1}{\\sqrt2},0,\\tfrac{1}{\\sqrt2})$, so $\\sin\\beta<0$ and $\\beta=-45^{\\circ}$. $$A_{0}:\\;\\alpha=0^{\\circ},\\quad A_{1}:\\;\\alpha=90^{\\circ},\\quad B_{0}:\\;\\beta=45^{\\circ},\\quad B_{1}:\\;\\beta=-45^{\\circ}$$'],
 ['Step 2 · The four correlations','Use $\\cos(\\alpha-\\beta)$ from the derivation above, in the order $A_{0}B_{0}$, $A_{0}B_{1}$, $A_{1}B_{0}$, $A_{1}B_{1}$. $$\\cos(-45^{\\circ})=\\cos45^{\\circ}=\\cos45^{\\circ}=\\tfrac{1}{\\sqrt2},\\qquad\\cos135^{\\circ}=-\\tfrac{1}{\\sqrt2}$$'],
 ['Step 3 · Add them with the CHSH signs','The minus sign in $S$ meets the minus sign of the fourth correlation. The result is above the classical bound by about $41\\%$. $$S=\\tfrac{1}{\\sqrt2}+\\tfrac{1}{\\sqrt2}+\\tfrac{1}{\\sqrt2}-\\left(-\\tfrac{1}{\\sqrt2}\\right)=\\tfrac{4}{\\sqrt2}=2\\sqrt2\\approx2.828>2$$'],
 ['Check','Every term has modulus at most one, so $S$ could in principle be four. Quantum mechanics stops at $2\\sqrt2$, and that ceiling is a theorem rather than an accident of these four angles.'],
 ['Common error','Losing one of the two minus signs, the one in $S$ or the one in $\\cos135^{\\circ}$, gives $S=\\sqrt2$. Both are needed: together they make the last term $+\\tfrac{1}{\\sqrt2}$.']]},

{t:'fig', svg:chsh, cap:'The CHSH value for $|\\Phi^{+}\\rangle$ with $A_{0}=Z$, $A_{1}=X$, and the other party\u2019s two settings placed symmetrically at $\\pm\\varphi$ in the same plane. The curve is above the classical bound over a wide range of angles rather than at one exact setting, which is what makes the experiment possible with imperfect apparatus.'},

{t:'box', kind:'err', hd:'What is refuted, exactly', html:'Not "the qubits communicate". The assumption that fails is that the four outcomes exist together before the settings are chosen. And $S$ is estimated from four finite runs, so each term carries the sampling error of chapter 2: reporting $S=2.6$ without a shot count and an interval is not reporting a violation.'},

{t:'p', text:'It is tempting to read the correlation as a channel. It is not one, and the proof is the partial trace. Whatever the second party measures, the first party\u2019s state — averaged over outcomes they have not been told — is the operator it was before, because the effects are complete: $\\operatorname{Tr}[\\rho_{AB}(A\\otimes\\sum_m E_m)]=\\operatorname{Tr}[\\rho_{AB}(A\\otimes I)]=\\operatorname{Tr}(\\rho_A A)$. The second party\u2019s choice disappears from the expression before any number is computed.'},

{t:'ex', hd:'Example 3.6 · a measurement nobody hears about', rows:[
 ['Given','The second party measures their half of $|\\Phi^{+}\\rangle$ in the $Z$ basis, and then, in a second run, in the $X$ basis. They tell no one the reading.'],
 ['Find','The first party’s state after each reading, and the state of a first party who is not told the reading.'],
 ['Step 1 · Each outcome of a Z measurement','Apply the bra to the second qubit only. The squared length of what is left is the probability, $\\tfrac12$ each, and its direction is the first qubit’s state, $|0\\rangle$ or $|1\\rangle$. $$\\left(I\\otimes\\langle 0|\\right)|\\Phi^{+}\\rangle=\\tfrac{1}{\\sqrt2}|0\\rangle,\\qquad\\left(I\\otimes\\langle 1|\\right)|\\Phi^{+}\\rangle=\\tfrac{1}{\\sqrt2}|1\\rangle$$'],
 ['Step 2 · Average over the outcomes','Nobody told the first party the outcome, so they hold the weighted mixture. It is $\\rho_{A}$ from Example 3.3: nothing changed. $$\\tfrac12|0\\rangle\\langle 0|+\\tfrac12|1\\rangle\\langle 1|=\\tfrac12 I=\\rho_{A}$$'],
 ['Step 3 · Measure X instead','Expand $|{+}{+}\\rangle$ and $|{-}{-}\\rangle$: the $|01\\rangle$ and $|10\\rangle$ terms cancel, so the reading $+$ leaves $|{+}\\rangle$ and the reading $-$ leaves $|{-}\\rangle$. A different measurement gives a different ensemble, and the same matrix. $$|\\Phi^{+}\\rangle=\\tfrac{1}{\\sqrt2}\\left(|{+}{+}\\rangle+|{-}{-}\\rangle\\right)\\;\\Longrightarrow\\;\\tfrac12|{+}\\rangle\\langle{+}|+\\tfrac12|{-}\\rangle\\langle{-}|=\\tfrac12 I$$'],
 ['Check','In both runs the first party predicts $p(0)=\\tfrac12$ in $Z$, as before the measurement: the second party’s choice of basis moved nothing on the first side.'],
 ['Common error','Saying the first qubit "becomes $|0\\rangle$" once the second reads $0$. That is true only for someone who knows the reading. Without it, the first party must average over the readings.']]},

{t:'box', kind:'ok', hd:'Where the correlation actually appears', html:'Only when the two records are brought together and compared, which needs an ordinary classical channel and travels no faster than one. Entanglement is a resource that makes two records agree in ways no classical preparation could; it is not a wire. Every protocol in chapter 5 that uses a Bell pair also sends classical bits, and that is why. "Measuring one qubit instantly collapses the other" describes a bookkeeping step: two parties who have not spoken hold different descriptions of the same pair, and both are correct, because a description is a statement about what its holder can predict.'},

/* ---- 3.9 ---- */
{t:'h2', num:'3.9', text:'Summary'},

{t:'ul', items:[
 'A density operator is Hermitian, positive semidefinite and of unit trace, and every prediction is $\\operatorname{Tr}(\\rho A)$. It does not remember which preparation produced it, and two ensembles giving the same matrix are separated by no experiment.',
 'Purity $\\operatorname{Tr}\\rho^{2}$ runs from $1/d$ to one. For a qubit, $\\rho=\\tfrac12(I+\\mathbf{r}\\cdot\\boldsymbol\\sigma)$ with $|\\mathbf{r}|\\le1$, and the states form a solid ball.',
 'A channel is $\\sum_k K_k\\rho K_k^{\\dagger}$ with $\\sum_k K_k^{\\dagger}K_k=I$: a unitary on a larger system with the rest ignored. Damping moves populations, dephasing moves only coherences, and $T_{2}\\le2T_{1}$.',
 'The partial trace is defined by reproducing every measurement on one system. A pure pair with mixed parts is entangled; the Schmidt rank counts and $S(\\rho_A)$ weighs, in bits.',
 'The Bell states share one reduced state and differ in their pattern of joint correlations. $|S|\\le2$ for any model with pre-existing values, and quantum mechanics reaches $2\\sqrt2$.',
 'No choice of local measurement moves the other party\u2019s distribution, so entanglement carries no message on its own.']},

{t:'box', kind:'err', hd:'Four errors that cost a whole question', html:'Treating a mixture as a superposition. Checking Hermiticity and trace and calling the result a state. Swapping the two partial traces, so $\\rho_{A}$ is computed where $\\rho_{B}$ was asked for. And reading a Bell violation as communication.'},

{t:'box', kind:'ok', hd:'What comes next', html:'Chapter 4 draws the ball this chapter has been computing in, gives the two angles of a pure state their names, and turns every single-qubit gate into a rotation of it. It also builds the two-qubit gate that makes a Bell state out of a product one, so the pairs used here stop being assumed and start being constructed.'}

];
})();
