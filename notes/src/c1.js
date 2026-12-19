/* Course notes — front matter and Chapter 1.

   The front matter lives here because chapter 1 is the first chapter file the
   builder finds. It moves to `c0.js` when the course opening is written for the
   notes as well. The contents lists the chapters that exist; it grows as they
   are added.

   These notes are the reading edition of the same material the artifact
   presents scene by scene. They say the same things in the same order and they
   are not a transcript: a scene builds in reveal steps and a page does not.
   Each derivation and worked example of a scene appears here as a numbered
   list of steps, with the same intermediate lines and the same numbers. */
(function(){
const P=PLOT, C=P.COL;
const ax=o=>P.Axes(Object.assign({w:700,h:220,pad:{l:56,r:22,t:24,b:38},xtarget:6,ytarget:4},o));

/* The overlap of one state with a family of states, against the angle between
   them. Drawn from the definition, so the two ends of the curve are the two
   cases the text names rather than two points chosen to look right. */
function overlap(){
  const a=ax({w:700,h:240,xr:[0,2*Math.PI],yr:[0,1.12],
    xlabel:'\\theta',ylabel:'|\\langle 0|\\psi(\\theta)\\rangle|^{2}',
    pad:{l:62,r:22,t:24,b:42},xtarget:5,ytarget:4});
  a.curve(t=>Math.cos(t/2)**2,{color:C.in,width:2.2});
  a.point(0,1,{color:C.out,r:5});
  a.point(Math.PI/2,0.5,{color:C.mid,r:5});
  a.point(Math.PI,0,{color:C.err,r:5});
  return a.svg();
}

/* A complex number and its conjugate: a reflection in the real axis, drawn as
   one so that a reader who has been treating conjugation as a rotation sees the
   difference rather than being told about it. */
function argand(){
  const a=ax({w:400,h:330,xr:[-0.9,3.75],yr:[-1.9,1.9],
    xlabel:'\\operatorname{Re} z',ylabel:'\\operatorname{Im} z',
    pad:{l:52,r:20,t:24,b:38},xtarget:4,ytarget:4});
  a.poly([[0,0],[2,1.5]],{color:C.in,width:2.4});
  a.point(2,1.5,{color:C.in,r:5});
  a.poly([[2,0],[2,1.5]],{color:C.grid,width:1.1,dash:'3 4'});
  a.poly([[0,1.5],[2,1.5]],{color:C.grid,width:1.1,dash:'3 4'});
  a.poly([[0,0],[2,-1.5]],{color:C.mid,width:1.4,dash:'4 4'});
  a.point(2,-1.5,{color:C.mid,r:5});
  a.note(2,1.5,'z',{fs:13,color:C.in,dx:12,dy:-9,tex:true});
  a.note(2,-1.5,'z^{*}',{fs:13,color:C.mid,dx:12,dy:26,tex:true});
  return a.svg();
}

/* One step of Gram-Schmidt in the plane. The subtraction is the whole proof:
   what is left after the component along the first vector is removed has no
   component along it. */
function gram(){
  const a=ax({w:400,h:330,xr:[-0.6,2.02],yr:[-0.85,1.25],
    pad:{l:26,r:22,t:22,b:26},xticksOverride:[],yticksOverride:[],
    grid:false,zeroAxes:true,arrows:false});
  a.poly([[0,0],[1,1]],{color:C.in,width:2.2});   a.point(1,1,{color:C.in,r:5});
  a.poly([[0,0],[1,0]],{color:C.mid,width:2.2});  a.point(1,0,{color:C.mid,r:5});
  a.poly([[0,0],[0.5,0.5]],{color:C.h,width:3});
  a.poly([[0.5,0.5],[1,0]],{color:C.grid,width:1.2,dash:'4 4'});
  a.poly([[0,0],[0.5,-0.5]],{color:C.out,width:2.8});
  a.point(0.5,-0.5,{color:C.out,r:5});
  a.note(1,1,'v_{1}',{fs:13,color:C.in,dx:12,dy:-8,tex:true});
  a.note(1,0,'v_{2}',{fs:13,color:C.mid,dx:12,dy:-8,tex:true});
  a.note(0.5,-0.5,'u_{2}',{fs:13,color:C.out,dx:12,dy:22,tex:true});
  return a.svg();
}

/* The two states a Z measurement cannot separate, after one Hadamard. Before
   the gate all four bars are one half, which is the half of the story the
   figure deliberately does not draw. */
function phasebars(){
  const a=ax({w:400,h:330,xr:[-0.6,3.8],yr:[0,1.12],
    ylabel:'\\text{probability}',pad:{l:56,r:20,t:26,b:58},
    xticksOverride:[],ytarget:4});
  const bar=(n,v,fill,line)=>{ a.rect(n-0.24,0,n+0.24,v,{fill:fill});
    a.poly([[n-0.24,v],[n+0.24,v]],{color:line,width:2.2}); };
  bar(0,1,C.dec.out,C.out); bar(1,0,C.dec.out,C.out);
  bar(2,0,C.dec.err,C.err); bar(3,1,C.dec.err,C.err);
  ['0','1','0','1'].forEach((t,k)=>a.note(k,0,t,{fs:12,color:C.muted,anchor:'middle',dy:26}));
  a.note(0.5,0,'H|+\\rangle',{fs:13,color:C.out,anchor:'middle',dy:48,tex:true});
  a.note(2.5,0,'H|-\\rangle',{fs:13,color:C.err,anchor:'middle',dy:48,tex:true});
  return a.svg();
}

/* How many digits of orthogonality survive, against how nearly parallel the
   inputs are. Measured rather than predicted: the recursion is run at each
   setting and the largest entry of E^dagger E - I is read off the result. */
function conditioning(){
  const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
  const nrm=u=>Math.sqrt(dot(u,u));
  const sub=(u,v)=>[u[0]-v[0],u[1]-v[1],u[2]-v[2]];
  const mul=(u,c)=>[u[0]*c,u[1]*c,u[2]*c];
  const crs=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  /* One fixed generic rotation, so that no coordinate is special. Built on the
     axes, the first subtraction cancels a coordinate against itself and comes
     out exactly zero, and the figure would report perfect orthogonality
     everywhere — a property of the coordinates and not of the recursion. */
  const n=mul([1,2,3],1/nrm([1,2,3])), CA=Math.cos(0.7), SA=Math.sin(0.7);
  const turn=v=>{ const c=crs(n,v), d=dot(n,v);
    return [0,1,2].map(i=>v[i]*CA + c[i]*SA + n[i]*d*(1-CA)); };
  function gs(V,mod){ const E=[];
    for(let j=0;j<3;j++){ let u=V[j].slice();
      for(let i=0;i<E.length;i++){ const c=mod?dot(E[i],u):dot(E[i],V[j]);
        u=sub(u,mul(E[i],c)); }
      const q=nrm(u); E.push(q>0?mul(u,1/q):[0,0,0]); }
    return E; }
  const defect=E=>{ let w=0;
    for(let i=0;i<3;i++) for(let j=0;j<3;j++)
      w=Math.max(w,Math.abs(dot(E[i],E[j])-(i===j?1:0)));
    return w; };
  const a=ax({w:400,h:330,xr:[-0.5,9.5],yr:[0,17.5],
    xlabel:'-\\log_{10}\\theta',ylabel:'\\text{correct digits}',
    pad:{l:56,r:20,t:52,b:42},xtarget:4,ytarget:5});
  const sweep=mod=>{ const pts=[];
    for(let k=0;k<=9;k+=0.25){ const th=Math.pow(10,-k), h=1e-6;
      const w=[Math.cos(th/2),Math.sin(th/2),h];
      const V=[[1,0,0],[Math.cos(th),Math.sin(th),0],mul(w,1/nrm(w))].map(turn);
      pts.push([k,-Math.log10(Math.max(defect(gs(V,mod)),1e-17))]); }
    return pts; };
  a.poly(sweep(false),{color:C.err,width:2.2});
  a.poly(sweep(true),{color:C.out,width:2.0,dash:'5 4'});
  a.note(5.4,18.6,'classical',{fs:12,color:C.err});
  a.note(7.7,18.6,'modified',{fs:12,color:C.out});
  return a.svg();
}

/* Why the amplitude count doubles: each new qubit gives every basis string of
   the register two continuations rather than one. */
function tree(){
  const a=ax({w:700,h:250,xr:[-0.35,3.5],yr:[-0.9,8.6],
    pad:{l:24,r:22,t:22,b:36},xticksOverride:[],yticksOverride:[],
    grid:false,zeroAxes:false,arrows:false});
  const lv=[[4],[2,6],[1,3,5,7],[0.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5]];
  for(let k=1;k<lv.length;k++)
    lv[k].forEach((y,i)=>a.poly([[k-1,lv[k-1][i>>1]],[k,y]],{color:C.grid,width:1.2}));
  const hue=[C.ink,C.in,C.mid,C.out];
  lv.forEach((ys,k)=>ys.forEach(y=>a.point(k,y,{color:hue[k],r:k===3?3.5:4.5})));
  [['1',0],['2',1],['4',2],['8',3]].forEach(([t,k])=>
    a.note(k,-0.55,t,{fs:13,color:hue[k],anchor:'middle'}));
  return a.svg();
}

/* The two coefficients of a Pauli rotation over two full turns. The matrix has
   twice the period of the state it acts on, and this is where that is first
   visible. */
function halfangle(){
  const a=ax({w:700,h:240,xr:[0,4*Math.PI],yr:[-1.45,1.4],
    xlabel:'\\theta',ylabel:'\\text{coefficient}',
    pad:{l:58,r:22,t:26,b:42},xtarget:5,ytarget:4});
  a.curve(t=>Math.cos(t/2),{color:C.in,width:2.2});
  a.curve(t=>Math.sin(t/2),{color:C.mid,width:2.0,dash:'5 4'});
  a.vline(2*Math.PI,{color:C.err,width:1.2,dash:'4 4'});
  a.note(2.4,1.12,'\\cos(\\theta/2)',{fs:12,color:C.in,tex:true});
  a.note(5.0,-1.28,'\\sin(\\theta/2)',{fs:12,color:C.mid,tex:true});
  return a.svg();
}

window.C1 = [

/* ---------------- front matter ---------------- */
/* Contents on a page of its own, straight after the cover, then the reading
   notes, as in the signals-and-systems notes. */
{t:'h1', text:'Contents', rule:false},
{t:'toc', items:[
 ['1','The mathematics of quantum states',
  'States as complex columns; bras and the inner product; length, orthogonality and overlap; orthonormal bases. Amplitude and phase, and the difference between a global and a relative one. Outer products, projectors and the resolution of the identity. Gram–Schmidt. The tensor product and where the exponential comes from. The adjoint, Hermitian and unitary operators, and the exponential that joins them. Eigenvectors, the spectral theorem and functions of an operator. Dirac notation. Square-integrable functions as vectors, complete bases, Parseval and truncation.',
  'NC CH2.1 · NC CH2.2.2 · NC CH2.2.7'],
 ['2','States, measurement and dynamics',
  'The Born rule, active and passive transformations, and why choosing a measurement basis is choosing an experiment. Projective measurement, the state it leaves behind, and the instrument behind a general measurement. Observables, means and spreads. Compatibility, the commutator, and the uncertainty relation. The Pauli algebra and a measurement along any direction. Position and momentum, the free particle, the infinite square well, stationary states and why a gate is an exponential. What a finite run of shots is worth.',
  'NC CH2.2, NC CH2.1.3, NC CH2.1.9'],
 ['3','Mixed states and entanglement',
  'The density operator, and the two situations no state vector describes. Which matrices are states, and the purity that says how mixed one is. Quantum channels in Kraus form, amplitude damping and dephasing, and the two decay times they become in continuous time. The partial trace, and a pure pair whose halves are mixed. Separability, the Schmidt decomposition and the entropy that weighs it. The Bell states, CHSH, and why entanglement sends nothing.',
  'NC CH2.4 · NC CH2.5 · NC CH2.6 · NC CH8.2 · NC CH11.3'],
 ['4','The Bloch sphere and quantum gates',
  'One qubit drawn: the two angles, the half angle, and why opposite points are the orthogonal ones. Global against relative phase, and the double cover. Every one-qubit gate as a rotation — the Pauli gates, the Hadamard and the phase family. The order a circuit multiplies in, the Euler decomposition, and the three-parameter gate a machine offers. Reversible embeddings, ancillas and uncomputing. Two-qubit gates and the ordering that fails silently. Entangling power and universality.',
  'NC CH1.2 · NC CH1.3 · NC CH3.2.5 · NC CH4.2 · NC CH4.5'],
 ['5','Circuits and protocols',
  'A circuit as a program, and the model of computation it belongs to. Depth against gate count, and which one a coherence time is spent against. Exact simulation and where it stops; shots, error bars, and the difference between sampling noise and a broken machine. Measurement inside a circuit, classical feedforward, and what a compiler does before the hardware sees anything. Then the five things a resource claim must name, and two protocols worked end to end against them: teleportation, which finishes nothing until two classical bits arrive, and Grover, whose square root is a count of queries and not a time.',
  'NC CH1.3.4 · NC CH1.3.5 · NC CH1.3.7 · NC CH4.4 · NC CH4.6 · NC CH6.1 · NC CH6.6'],
 ['6','Quantum algorithms',
  'What a query model counts, and what a query count is not. One mechanism — phase kickback — first with a Boolean oracle and then with any unitary, and the rule that a superposition which never interferes has bought nothing. Deutsch and Deutsch–Jozsa. The quantum Fourier transform, its circuit and what it does not return. Phase estimation, the two floors it guarantees, and quantum counting. Order finding, the continued fractions that read it, and the factoring that follows — with the reach of the same mechanism named at the end.',
  'NC CH1.4.2 · NC CH1.4.3 · NC CH1.4.4 · NC CH5.1 · NC CH5.2 · NC CH5.3 · NC CH6.3'],
 ['A','Formula summary',
  'Every formula the six chapters establish, in the order they establish it, each entry naming the section that develops it. Nothing is derived there.',
  '']
]},

{t:'h3', text:'How to read these notes'},
{t:'p', text:'These notes cover the software half of the course: what a quantum state is, what can be done to it, what a measurement returns, and what an algorithm has to arrange before that measurement is worth making. They assume linear algebra over the real numbers and some Python.'},
{t:'p', text:'Each idea arrives in the same order: what it is for, a definition, an equation, a short derivation with every step shown, a worked example, and the mistake that is easiest to make. A derivation is set out as numbered steps, and each step names the move it makes. A worked example has the headings Given and Find, then numbered steps from the data to the final number, then a Check and the Common error. Do the Check step yourself before reading it; it is where a wrong answer is most likely to survive, because a calculation that goes wrong in the middle usually goes wrong in the check as well and agrees with itself.'},
{t:'p', text:'Four conventions apply everywhere, and the first two are worth fixing now because getting either wrong costs an error that nothing on the page reveals. A register of $n$ qubits is written $|q_{n-1}\\ldots q_1q_0\\rangle$, and entry $x$ of its column of amplitudes is the amplitude of $|x\\rangle$ with $x$ read as a binary number. A phase on the whole state is not physical and may be dropped; a phase between two terms is physical and may never be dropped. The inner product conjugates its first argument, $\\langle u|v\\rangle=\\sum_k u_k^{*}v_k$, which in NumPy is <code>np.vdot(u, v)</code> and never <code>np.dot</code>. And $\\hbar=1$, so a Hamiltonian is measured in angular frequency and evolution is $U(t)=e^{-iHt}$.'},
{t:'p', text:'The contents above carries a third column. An entry such as <b>NC CH2.1.4</b> points into the course textbook, Nielsen and Chuang, <i>Quantum Computation and Quantum Information</i>, tenth anniversary edition, where the same material is developed at length. The <b>NC</b> marker is what tells the two numbering systems apart, and it is not decorative: this chapter is chapter 1 here and section 2.1 there, and every later chapter disagrees with the book by a different amount.'},

{t:'box', kind:'def', hd:'The engineering regime these notes assume', html:'Semiconductor scaling made quantum effects unavoidable at small dimensions. Quantum engineering asks when selected effects can instead be controlled as resources. The field then added a general computational model, algorithms with proved advantages under stated resource models, and today\u2019s noisy intermediate-scale quantum (NISQ) processors. NISQ hardware supports calibration studies, small demonstrations and experiments with noise. It is not fault-tolerant hardware, and error mitigation is not error correction. A defensible result names the task, classical baseline, hardware conditions, shot count, uncertainty and mitigation cost.'},

/* The credit CC BY 4.0 asks for. It sits in the front matter rather than in a
   colophon at the back, because a reader who never reaches the last page has
   still been told. The artifact prints the same sentence from
   `CONTENT.META.adapted`; this pipeline does not load that file, so the two
   are kept in step by hand. */
{t:'p', text:'These notes are an adaptation. Their syllabus and the sequence of topics they teach derive from <b>Quantum Computing Lectures</b> by Aleksandr Krasnok, <i class="url">github.com/AlexKrasnok/quantum-computing-lectures</i>, used under CC BY 4.0. Every page here — the prose, the figures, the worked examples and the questions — is written for this edition.'},

{t:'page'},

/* ---------------- chapter 1 ---------------- */
{t:'h1', num:'1', text:'The mathematics of quantum states'},

{t:'p', lead:true, text:'Nothing in this chapter is quantum mechanics. It is the language the quantum mechanics of the rest of the course is written in, and it is worth learning on its own terms first: a reader who is decoding the notation cannot also be following the physics.'},

{t:'p', text:'Fix a basis — a list of the outcomes a system can be found in — and three things become concrete at once. A <b>state</b> is a column of complex numbers, one for each outcome. An <b>operation</b> is a matrix acting on that column. A <b>question</b> is a single number, formed from two columns by an inner product. For $n$ qubits the column has $2^{n}$ entries, so the objects are large; they are not complicated, and everything done to them in this course is built from four constructions, all of them in this chapter.'},

{t:'box', kind:'ok', hd:'The four constructions', html:'The <b>inner product</b> $\\langle\\phi|\\psi\\rangle$, which turns two states into a number and is where every probability comes from. The <b>outer product</b> $|\\phi\\rangle\\langle\\psi|$, which turns two states into an operator. The <b>tensor product</b> $\\otimes$, which turns two systems into one. The <b>spectral decomposition</b>, which turns an operator into its eigenvalues and the projectors that belong to them.'},

/* ---- 1.1 ---- */
{t:'h2', num:'1.1', text:'Vectors, dual vectors and the inner product'},

{t:'p', text:'A quantum state is written $|\\psi\\rangle$ and is called a <b>ket</b>. Once a basis $\\{|0\\rangle,|1\\rangle\\}$ has been named, the ket is a column of two complex numbers called <b>amplitudes</b>.'},

{t:'eqbox', cap:'a qubit state', tex:'|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle = \\begin{bmatrix}\\alpha\\\\ \\beta\\end{bmatrix}, \\qquad |\\alpha|^{2}+|\\beta|^{2}=1',
 after:'The space these live in is a complex vector space, which means only that adding two state vectors gives a vector in the same space and multiplying one by a complex number does too. A sum of two normalised states need not be normalised; if it is not zero, it is rescaled before it is called a state. That closure is the whole content of the word <b>superposition</b>. The normalisation is not a mathematical necessity; it is the bookkeeping that makes the probabilities of the next chapter add to one.'},

{t:'ex', hd:'Example 1.1 · normalising a ket', rows:[
 ['Given','$|v\\rangle=|0\\rangle+2i|1\\rangle$, which is not of length one.'],
 ['Find','The normalised state, and $|\\beta|^{2}$ once $|v\\rangle$ is normalised.'],
 ['Step 1 · Square each modulus','For a complex number $|z|^{2}=z^{*}z$, and conjugating $2i$ flips the sign of $i$. $$|1|^{2}=1,\\qquad|2i|^{2}=(2i)^{*}(2i)=(-2i)(2i)=4$$'],
 ['Step 2 · Add for the length','The squared length is the sum of the squared moduli, $\\langle v|v\\rangle$. $$\\|v\\|^{2}=1+4=5,\\qquad\\|v\\|=\\sqrt5$$'],
 ['Step 3 · Divide by the length','Dividing each amplitude by $\\sqrt5$ divides each squared modulus by $5$. $$|\\psi\\rangle=\\tfrac{1}{\\sqrt5}|0\\rangle+\\tfrac{2i}{\\sqrt5}|1\\rangle,\\qquad|\\beta|^{2}=\\tfrac45$$'],
 ['Check','The two probabilities add to one: $|\\alpha|^{2}+|\\beta|^{2}=\\tfrac15+\\tfrac45=1$.'],
 ['Common error','Squaring the amplitude instead of taking its squared modulus. That gives $(2i)^{2}=-4$ and a "squared length" of $1-4=-3$. A squared modulus is $\\beta^{*}\\beta$, and it is never negative.']]},

{t:'box', kind:'warn', hd:'What a superposition is not', html:'It is not the statement that the qubit is really in $|0\\rangle$ or really in $|1\\rangle$ and that we do not yet know which. That description predicts different numbers, and an interference experiment separates the two. A superposition is one state with two amplitudes, and both of them are there at once.'},

{t:'p', text:'Every ket has a partner. The <b>bra</b> $\\langle a|$ is the ket $|a\\rangle$ transposed and conjugated, so it is a row. A row on the left of a column contracts to a single number, and that number is the <b>inner product</b>.'},

{t:'eqbox', cap:'the inner product', tex:['\\langle a| = |a\\rangle^{\\dagger} = \\begin{bmatrix}a_{1}^{*} & \\cdots & a_{n}^{*}\\end{bmatrix}', '\\langle a|b\\rangle = \\sum_{k} a_{k}^{*}\\,b_{k}'],
 after:'The conjugate sits on the <b>first</b> argument and on nothing else. Swapping the arguments therefore conjugates the answer, $\\langle b|a\\rangle=\\langle a|b\\rangle^{*}$, and $\\langle a|a\\rangle=\\sum_k|a_k|^{2}$ is real and never negative — which is what lets it be a squared length.'},

{t:'ex', hd:'Derivation 1.1 · swapping the arguments conjugates the inner product', rows:[
 ['Step 1 · Swap the two arguments','Conjugating a product conjugates each factor, and $(a_{k}^{*})^{*}=a_{k}$. The conjugate of a sum is the sum of the conjugates. $$\\begin{aligned}\\langle b|a\\rangle&=\\sum_{k}b_{k}^{*}a_{k}=\\sum_{k}\\left(a_{k}^{*}b_{k}\\right)^{*}\\\\&=\\Big(\\sum_{k}a_{k}^{*}b_{k}\\Big)^{*}=\\langle a|b\\rangle^{*}\\end{aligned}$$'],
 ['Step 2 · A vector with itself','Every term is a squared modulus, so it is real and not negative. This is why the conjugate goes on the first argument: without it, $(1,i)$ would have squared length $1+i^{2}=0$. $$\\langle a|a\\rangle=\\sum_{k}a_{k}^{*}a_{k}=\\sum_{k}|a_{k}|^{2}\\ge0$$'],
 ['Step 3 · Check on numbers','Take $a=(1,i)$ and $b=(2,1)$, and conjugate the entries of the first vector only. Swapping the order changes which vector is conjugated, so the answer comes out conjugated. $$\\begin{aligned}\\langle a|b\\rangle&=(1)(2)+(-i)(1)=2-i\\\\\\langle b|a\\rangle&=(2)(1)+(1)(i)=2+i=\\langle a|b\\rangle^{*}\\end{aligned}$$']]},

{t:'ex', hd:'Example 1.2 · an overlap, with the conjugate in the right place', rows:[
 ['Given','$|a\\rangle=\\tfrac{1}{\\sqrt2}(1,\\,i)$ and $|b\\rangle=\\tfrac{1}{\\sqrt2}(1,\\,-i)$.'],
 ['Find','$\\langle a|b\\rangle$.'],
 ['Step 1 · Write the bra','Conjugate every entry of the first vector and lay it on its side. $$\\langle a|=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&-i\\end{bmatrix}$$'],
 ['Step 2 · Multiply term by term and add','The two factors of $\\tfrac{1}{\\sqrt2}$ give $\\tfrac12$, and $(-i)(-i)=i^{2}=-1$. The sum is zero, so the two states are orthogonal. $$\\langle a|b\\rangle=\\tfrac12\\left[(1)(1)+(-i)(-i)\\right]=\\tfrac12\\left[1-1\\right]=0$$'],
 ['Check','Both are normalised, so Cauchy–Schwarz allows anything from $0$ to $1$ in modulus. Zero is the smallest it could have been, and it says the two states are perfectly distinguishable.'],
 ['Common error','Leaving the conjugate out. The box below shows what that does.']]},

{t:'box', kind:'err', hd:'The mistake this section exists to stop', html:'Leaving the conjugate out gives $\\tfrac12\\left[(1)(1)+(i)(-i)\\right]=1$. That is not a small error: an overlap of one says the two are <b>the same state</b>, where the truth is that they are as different as two states can be. In NumPy the conjugating product is <code>np.vdot(a, b)</code>; <code>np.dot(a, b)</code> is the version without it and returns the wrong number without complaint.'},

{t:'p', text:'The inner product of a state with itself gives its squared length, so $\\|a\\|=\\sqrt{\\langle a|a\\rangle}$, and the inner product of two different states says how alike they are. The second is bounded: in any inner-product space the <b>Cauchy–Schwarz inequality</b> holds, $|\\langle a|b\\rangle|\\le\\|a\\|\\,\\|b\\|$. For two normalised states that reads $0\\le|\\langle a|b\\rangle|^{2}\\le1$, and the two ends have names. Zero means <b>orthogonal</b> and a single measurement separates them with certainty. One means the same state up to a phase on the whole vector, and nothing separates them ever.'},

{t:'ex', hd:'Derivation 1.1 · the Cauchy–Schwarz inequality', rows:[
 ['Step 1 · Split b along a unit vector a','Take $\\|a\\|=1$. Define $|b_{\\perp}\\rangle$ as what is left of $|b\\rangle$ after the part along $|a\\rangle$ is removed. It is orthogonal to $|a\\rangle$ because $\\langle a|a\\rangle=1$. $$\\begin{aligned}|b\\rangle&=\\langle a|b\\rangle\\,|a\\rangle+|b_{\\perp}\\rangle\\\\\\langle a|b_{\\perp}\\rangle&=\\langle a|b\\rangle-\\langle a|b\\rangle\\langle a|a\\rangle=0\\end{aligned}$$'],
 ['Step 2 · Add the squared lengths','Expand $\\langle b|b\\rangle$ with the split of Step 1. One cross term contains $\\langle a|b_{\\perp}\\rangle=0$ and the other its conjugate, which is also zero, so only the two squared lengths are left. This is Pythagoras. $$\\|b\\|^{2}=|\\langle a|b\\rangle|^{2}+\\|b_{\\perp}\\|^{2}$$'],
 ['Step 3 · Drop the orthogonal part','The dropped term $\\|b_{\\perp}\\|^{2}$ is not negative. For a non-zero $|a\\rangle$ that is not of unit length, apply the result to $|a\\rangle/\\|a\\|$. Equality needs $|b_{\\perp}\\rangle=0$, so the two vectors are parallel. $$|\\langle a|b\\rangle|^{2}\\le\\|b\\|^{2}\\;\\Longrightarrow\\;|\\langle a|b\\rangle|\\le\\|a\\|\\,\\|b\\|$$']]},

{t:'fig', svg:overlap, cap:'The squared overlap of $|0\\rangle$ with the family $|\\psi(\\theta)\\rangle=\\cos(\\theta/2)|0\\rangle+\\sin(\\theta/2)|1\\rangle$. The three marks are $\\theta=0$, where the states coincide; $\\theta=\\pi/2$, where the squared overlap is one half; and $\\theta=\\pi$, where they are orthogonal. The half angle is the first sighting of a factor chapter 4 explains.'},

{t:'p', text:'A set $\\{|e_1\\rangle,\\ldots,|e_n\\rangle\\}$ is an <b>orthonormal basis</b> when $\\langle e_i|e_j\\rangle=\\delta_{ij}$ and it spans the space. Every vector then has one expansion in it, and the coefficients are computed rather than guessed. Apply $\\langle e_j|$ to both sides of $|v\\rangle=\\sum_i v_i|e_i\\rangle$:'},

{t:'eq', tex:'\\langle e_{j}|v\\rangle = \\sum_{i} v_{i}\\,\\langle e_{j}|e_{i}\\rangle = \\sum_{i} v_{i}\\,\\delta_{ji} = v_{j}'},

{t:'p', text:'One line, and it is used constantly: <b>a coefficient is an inner product with the corresponding basis vector</b>. It is why the basis is chosen orthonormal in the first place, and it fails as soon as the basis is not. It also makes clear that the coefficients belong to the basis and not to the state: writing $|0\\rangle=\\tfrac{1}{\\sqrt2}|+\\rangle+\\tfrac{1}{\\sqrt2}|-\\rangle$ changes nothing about the state, and the word "superposition" is therefore incomplete on its own. A state is a superposition <b>with respect to a named basis</b>.'},

{t:'ex', hd:'Example 1.3 · a change of basis', rows:[
 ['Given','The state $|1\\rangle$ and the basis $|{\\pm}i\\rangle=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle\\pm i|1\\rangle\\right)$.'],
 ['Find','The two coefficients $\\langle{+}i|1\\rangle$ and $\\langle{-}i|1\\rangle$.'],
 ['Step 1 · Write the two bras','A bra is the conjugate transpose of its ket, so the sign of every $i$ flips. $$\\langle{+}i|=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&-i\\end{bmatrix},\\qquad\\langle{-}i|=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&i\\end{bmatrix}$$'],
 ['Step 2 · Take the two inner products','The ket $|1\\rangle=(0,1)$ picks out the second entry of each bra. $$\\langle{+}i|1\\rangle=-\\tfrac{i}{\\sqrt2},\\qquad\\langle{-}i|1\\rangle=\\tfrac{i}{\\sqrt2}$$'],
 ['Step 3 · Rebuild the state','Multiply each coefficient by its basis vector and add. $$-\\tfrac{i}{\\sqrt2}\\cdot\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1\\\\i\\end{bmatrix}+\\tfrac{i}{\\sqrt2}\\cdot\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1\\\\-i\\end{bmatrix}=\\tfrac12\\begin{bmatrix}-i+i\\\\1+1\\end{bmatrix}=\\begin{bmatrix}0\\\\1\\end{bmatrix}$$'],
 ['Check','The rebuilt column is $|1\\rangle$ again, so the coefficients are right. Their squared moduli, $\\tfrac12$ each, add to one.'],
 ['Common error','Forgetting to conjugate the basis vector. That gives $\\langle{+}i|1\\rangle=+i/\\sqrt2$ and $\\langle{-}i|1\\rangle=-i/\\sqrt2$, and the rebuilt state is $-|1\\rangle$. Here the slip hides inside a global phase. On $|+\\rangle$ the same slip rebuilds $|-\\rangle$, which is a different state.']]},

/* ---- 1.2 ---- */
{t:'h2', num:'1.2', text:'Amplitude, phase and interference'},

{t:'p', text:'An amplitude is one complex number and it carries two real ones. In Cartesian form it is a real part and an imaginary part; in polar form it is a size and an angle, and Euler\u2019s formula $e^{i\\varphi}=\\cos\\varphi+i\\sin\\varphi$ is the bridge between them.'},

{t:'eqbox', cap:'modulus and phase', tex:'z = x+iy = r\\,e^{i\\varphi}, \\qquad zz^{*} = x^{2}+y^{2} = |z|^{2}',
 after:'Every probability in this course is a $|z|^{2}$, and every interference effect is a difference of two $\\varphi$. The squared modulus becomes a probability; the phase never becomes a probability on its own, and only ever acts by being added to or subtracted from another phase.'},

{t:'ex', hd:'Derivation 1.2 · the squared modulus, and a product in polar form', rows:[
 ['Step 1 · The squared modulus','The conjugate flips the sign of the imaginary part. The two cross terms $\\pm ixy$ cancel, and $i^{2}=-1$. $$|z|^{2}=z^{*}z=(x-iy)(x+iy)=x^{2}-i^{2}y^{2}=x^{2}+y^{2}=r^{2}$$'],
 ['Step 2 · Multiply in polar form','Exponents add when exponentials multiply. Euler\u2019s formula shows that a pure phase has modulus one, so it changes the angle and not the length. $$\\begin{aligned}z_{1}z_{2}&=r_{1}e^{i\\varphi_{1}}\\,r_{2}e^{i\\varphi_{2}}=r_{1}r_{2}\\,e^{i(\\varphi_{1}+\\varphi_{2})}\\\\|e^{i\\gamma}|^{2}&=\\cos^{2}\\gamma+\\sin^{2}\\gamma=1\\end{aligned}$$'],
 ['Step 3 · Check on numbers','The number $-1+i$ has $r=\\sqrt2$ and $\\varphi=\\operatorname{atan2}(1,-1)=3\\pi/4$. Multiply it by $i=e^{i\\pi/2}$, which has modulus one. The product keeps the modulus $\\sqrt2$ and turns the angle by a quarter turn, into the third quadrant where $-1-i$ lies. $$(-1+i)\\cdot i=-i+i^{2}=-1-i:\\qquad r=\\sqrt2,\\quad\\varphi=\\tfrac{3\\pi}{4}+\\tfrac{\\pi}{2}=\\tfrac{5\\pi}{4}$$']]},

{t:'figrow', n:2, items:[
 {svg:argand, cap:'A complex number and its conjugate. Conjugation is a reflection in the real axis. It is not a rotation by $\\pi$, which would send $z$ to $-z$ instead.'},
 {svg:phasebars, cap:'After one Hadamard, $|+\\rangle$ and $|-\\rangle$ give opposite certain answers. Before the gate all four bars were one half, which is why the figure shows only the half of the story the relative phase decides.'}]},

{t:'box', kind:'err', hd:'Where the phase gets lost', html:'Computing the phase as $\\arctan(y/x)$ throws the quadrant away: for $z=-1+i$ it returns $-\\pi/4$, which points at $1-i$. The function that keeps the quadrant takes the two arguments separately, $\\operatorname{atan2}(y,x)$, which is <code>np.arctan2(y, x)</code> in NumPy, or <code>np.angle(z)</code> for a complex <code>z</code>. It also survives $x=0$, where the ratio does not exist at all.'},

{t:'p', text:'Now multiply a whole state by a phase and ask what changes. Take any other state $|\\phi\\rangle$ and form the overlap: $\\left|\\langle\\phi|e^{i\\gamma}\\psi\\rangle\\right|^{2}=\\left|e^{i\\gamma}\\right|^{2}\\left|\\langle\\phi|\\psi\\rangle\\right|^{2}=\\left|\\langle\\phi|\\psi\\rangle\\right|^{2}$. Nothing changes, because $|e^{i\\gamma}|=1$. Every probability is built from overlaps of this kind, so the global phase cancels from all of them and no probability changes.'},

{t:'eqbox', cap:'a global phase is not physical', tex:'e^{i\\gamma}|\\psi\\rangle \\;\\equiv\\; |\\psi\\rangle'},

{t:'p', text:'Put the phase on one term only and the conclusion reverses. The states $|\\pm\\rangle=(|0\\rangle\\pm|1\\rangle)/\\sqrt2$ differ by a relative phase of $\\pi$. Both give $\\left|\\pm\\tfrac{1}{\\sqrt2}\\right|^{2}=\\tfrac12$ for each computational outcome, so a measurement in that basis cannot tell them apart. Apply a Hadamard, which sends $|0\\rangle\\mapsto(|0\\rangle+|1\\rangle)/\\sqrt2$ and $|1\\rangle\\mapsto(|0\\rangle-|1\\rangle)/\\sqrt2$, and collect terms:'},

{t:'eq', tex:'\\begin{aligned} H|+\\rangle &= \\tfrac12\\left(|0\\rangle+|1\\rangle\\right)+\\tfrac12\\left(|0\\rangle-|1\\rangle\\right) = |0\\rangle \\\\ H|-\\rangle &= \\tfrac12\\left(|0\\rangle+|1\\rangle\\right)-\\tfrac12\\left(|0\\rangle-|1\\rangle\\right) = |1\\rangle \\end{aligned}'},

{t:'ex', hd:'Example 1.4 · a relative phase through a Hadamard', rows:[
 ['Given','$|\\psi\\rangle=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle+i|1\\rangle\\right)$ goes through a Hadamard, with $H|0\\rangle=|{+}\\rangle$ and $H|1\\rangle=|{-}\\rangle$.'],
 ['Find','$P(0)$ and $P(1)$ at the output.'],
 ['Step 1 · Apply H term by term','A gate is linear, so it acts on each term and keeps the coefficients. $$H|\\psi\\rangle=\\tfrac{1}{\\sqrt2}\\left(H|0\\rangle+i\\,H|1\\rangle\\right)=\\tfrac{1}{\\sqrt2}\\left(|{+}\\rangle+i|{-}\\rangle\\right)$$'],
 ['Step 2 · Collect the amplitudes','Write $|{\\pm}\\rangle$ in the $Z$ basis. Then add the coefficients of $|0\\rangle$ and of $|1\\rangle$ separately. $$\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{1}{\\sqrt2}\\left[(|0\\rangle+|1\\rangle)+i(|0\\rangle-|1\\rangle)\\right]=\\tfrac{1+i}{2}|0\\rangle+\\tfrac{1-i}{2}|1\\rangle$$'],
 ['Step 3 · Take the squared moduli','The squared modulus of $1\\pm i$ is $1+1=2$. $$P(0)=\\left|\\tfrac{1+i}{2}\\right|^{2}=\\tfrac{1^{2}+1^{2}}{4}=\\tfrac12,\\qquad P(1)=\\left|\\tfrac{1-i}{2}\\right|^{2}=\\tfrac12$$'],
 ['Check','The two probabilities add to one. The amplitudes $1/\\sqrt2$ and $i/\\sqrt2$ are at right angles in the complex plane, so they neither add up fully nor cancel. A relative phase factor of $1$ (phase $0$) would give $P(0)=1$, and a factor of $-1$ (phase $\\pi$) would give $P(0)=0$.'],
 ['Common error','Dropping the $i$ as "only a phase". It is a relative phase factor between the two amplitudes, a relative phase of $\\pi/2$. Without it the state is $|{+}\\rangle$ and $P(0)=1$; with it $P(0)=\\tfrac12$.']]},

{t:'box', kind:'ok', hd:'The rule to carry forward', html:'A phase on the <b>whole</b> state can always be dropped. A phase <b>between two terms</b> can never be dropped. Interference is the only mechanism any algorithm in this course has, and interference is entirely a statement about relative phase. The trap inside that rule: a phase that is global for one qubit becomes relative as soon as it is applied in only one branch of a larger superposition, and chapter 6 builds its whole mechanism out of exactly this.'},

/* ---- 1.3 ---- */
{t:'h2', num:'1.3', text:'Outer products and projectors'},

{t:'p', text:'Reverse the order of the row and the column. A column on the left of a row does not contract; it spreads into a square array, and that array is an operator. This is the one construction that turns states into the things that act on states.'},

{t:'eqbox', cap:'the outer product', tex:'|a\\rangle\\langle b| = |a\\rangle\\,|b\\rangle^{\\dagger}, \\qquad \\left(|a\\rangle\\langle b|\\right)_{jk} = a_{j}\\,b_{k}^{*}',
 after:'What it does is easy to read: $\\left(|a\\rangle\\langle b|\\right)|v\\rangle=\\langle b|v\\rangle\\,|a\\rangle$, because the bra eats the ket first. Every outer product therefore sends the whole space onto the one line through $|a\\rangle$, and the number it multiplies by is the overlap of the input with $|b\\rangle$.'},

{t:'ex', hd:'Derivation 1.3 · how an outer product acts on a vector', rows:[
 ['Step 1 · Act on a vector, entry by entry','Use the entries $a_{j}b_{k}^{*}$ of the outer product. The factor $a_{j}$ does not depend on $k$, so it comes out of the sum, and the sum that is left is an inner product. $$\\left(|a\\rangle\\langle b|\\,v\\right)_{j}=\\sum_{k}a_{j}b_{k}^{*}v_{k}=a_{j}\\sum_{k}b_{k}^{*}v_{k}=a_{j}\\,\\langle b|v\\rangle$$'],
 ['Step 2 · Do the same in the notation','Matrix products can be regrouped. The bra meets the ket first and gives a number, and a number can move to the front. $$\\left(|a\\rangle\\langle b|\\right)|v\\rangle=|a\\rangle\\left(\\langle b|v\\rangle\\right)=\\langle b|v\\rangle\\,|a\\rangle$$'],
 ['Step 3 · Check one case','Take $|a\\rangle=|{+}\\rangle$, $\\langle b|=\\langle0|$ and $|v\\rangle=(\\alpha,\\beta)$. Step 2 predicts $\\langle0|v\\rangle\\,|{+}\\rangle=\\alpha|{+}\\rangle$, and the matrix product agrees. $$|{+}\\rangle\\langle0|\\begin{bmatrix}\\alpha\\\\\\beta\\end{bmatrix}=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&0\\\\1&0\\end{bmatrix}\\begin{bmatrix}\\alpha\\\\\\beta\\end{bmatrix}=\\tfrac{\\alpha}{\\sqrt2}\\begin{bmatrix}1\\\\1\\end{bmatrix}=\\alpha\\,|{+}\\rangle$$']]},

{t:'table', head:['Written','Shape','What it is'], rows:[
 ['$\\langle a|b\\rangle$','$1\\times n$ times $n\\times1$','a number'],
 ['$|a\\rangle\\langle b|$','$n\\times1$ times $1\\times n$','an operator'],
 ['$|a\\rangle\\otimes|b\\rangle$','$n\\times1$ with $m\\times1$','a longer column, of length $nm$']]},

{t:'p', text:'Take the outer product of a normalised state with itself and the result is a <b>projector</b>, $P_u=|u\\rangle\\langle u|$. It is its own adjoint, because reversing an outer product swaps two copies of the same state, and applying it twice is the same as applying it once:'},

{t:'eq', tex:'P_{u}^{2} = |u\\rangle\\underbrace{\\langle u|u\\rangle}_{=\\,1}\\langle u| = P_{u}'},

{t:'p', text:'An operator with $P^{2}=P$ can only have eigenvalues $0$ and $1$, since $\\lambda^{2}=\\lambda$. Those two numbers are "discarded" ($0$) and "kept" ($1$), and in chapter 2 they become the two things a measurement can report. A projector does not preserve length: for $P=|+\\rangle\\langle+|$ and $|v\\rangle=|0\\rangle$ the output $P|0\\rangle=\\tfrac12(|0\\rangle+|1\\rangle)$ has length $1/\\sqrt2$. The lost squared length, $1-\\tfrac12=\\tfrac12$, is exactly the probability of the other outcome; the lost length itself, $1-1/\\sqrt2\\approx0.29$, is not a probability.'},

{t:'ex', hd:'Derivation 1.3 · what a projector does to a vector', rows:[
 ['Step 1 · Apply P to a vector','Use the rule for an outer product acting on a vector. The result points along $|u\\rangle$, scaled by the overlap. $$P_{u}|v\\rangle=|u\\rangle\\langle u|v\\rangle=\\langle u|v\\rangle\\,|u\\rangle$$'],
 ['Step 2 · The removed part is orthogonal','Distribute the bra over the difference and use $\\langle u|u\\rangle=1$. So $|v\\rangle$ splits into a part along $|u\\rangle$ and a part at right angles to it. $$\\langle u|\\left(v-P_{u}v\\right)\\rangle=\\langle u|v\\rangle-\\langle u|v\\rangle\\langle u|u\\rangle=0$$'],
 ['Step 3 · The length of the projection','A number times a unit vector has a length equal to the modulus of the number. For $P_{1}=|1\\rangle\\langle1|$ and $v=\\left(\\tfrac{\\sqrt3}{2},\\tfrac12\\right)$ the overlap is the second entry, $\\tfrac12$. $$\\|P_{u}v\\|=|\\langle u|v\\rangle|\\,\\|u\\|=|\\langle u|v\\rangle|:\\qquad P_{1}v=\\tfrac12|1\\rangle,\\quad\\|P_{1}v\\|=\\tfrac12$$']]},

{t:'p', text:'Now take one projector for each vector of an orthonormal basis and add them. Nothing has been thrown away, so nothing has changed.'},

{t:'eqbox', cap:'the resolution of the identity', tex:'\\sum_{k} |e_{k}\\rangle\\langle e_{k}| = I',
 after:'This is used as a <b>move</b> rather than as a fact. Inserting it turns a statement about a vector into a statement about its coefficients, and it derives the basis expansion of section 1.1 rather than assuming it: $|v\\rangle=I|v\\rangle=\\sum_k|e_k\\rangle\\langle e_k|v\\rangle$. The same move between a bra and a ket turns an inner product into a sum, $\\langle a|b\\rangle=\\sum_k\\langle a|e_k\\rangle\\langle e_k|b\\rangle$, and the basis to insert is whichever one makes an object in the expression simple.'},

{t:'ex', hd:'Derivation 1.3 · the resolution of the identity', rows:[
 ['Step 1 · Apply the sum to any vector','Each term is an outer product acting on $|v\\rangle$. The last sum is the expansion of $|v\\rangle$ in the basis, with coefficients $\\langle e_{k}|v\\rangle$. An operator that returns every vector unchanged is $I$. $$\\Big(\\sum_{k}|e_{k}\\rangle\\langle e_{k}|\\Big)|v\\rangle=\\sum_{k}\\langle e_{k}|v\\rangle\\,|e_{k}\\rangle=|v\\rangle$$'],
 ['Step 2 · Check in the X basis','Each outer product has entries $c_{j}c_{k}^{*}$. The off-diagonal entries $\\pm\\tfrac12$ cancel. $$|{+}\\rangle\\langle{+}|+|{-}\\rangle\\langle{-}|=\\tfrac12\\begin{bmatrix}1&1\\\\1&1\\end{bmatrix}+\\tfrac12\\begin{bmatrix}1&-1\\\\-1&1\\end{bmatrix}=\\begin{bmatrix}1&0\\\\0&1\\end{bmatrix}$$'],
 ['Step 3 · Insert it into an inner product','Put $I$ between the bra and the ket, and write $I$ as the $X$-basis sum. The answer is $0$, as it must be for $\\langle0|1\\rangle$. $$\\begin{aligned}\\langle0|1\\rangle&=\\langle0|{+}\\rangle\\langle{+}|1\\rangle+\\langle0|{-}\\rangle\\langle{-}|1\\rangle\\\\&=\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{1}{\\sqrt2}+\\tfrac{1}{\\sqrt2}\\cdot\\left(-\\tfrac{1}{\\sqrt2}\\right)=0\\end{aligned}$$']]},

/* ---- 1.4 ---- */
{t:'h2', num:'1.4', text:'Building an orthonormal basis'},

{t:'p', text:'Given independent vectors $v_1,\\ldots,v_k$, the <b>Gram–Schmidt procedure</b> produces an orthonormal set spanning the same space. Each step removes from the next vector everything that already lies along the vectors already built, then divides by the length of what is left.'},

{t:'eqbox', cap:'Gram–Schmidt', tex:'u_{j} = v_{j} - \\sum_{i<j}\\langle e_{i}|v_{j}\\rangle\\,e_{i}, \\qquad e_{j} = \\frac{u_{j}}{\\|u_{j}\\|}'},

{t:'figrow', n:2, items:[
 {svg:gram, cap:'One step of the procedure. The amber arrow is the part of $v_2$ that already lies along $e_1$; removing it leaves $u_2$, which is at a right angle to $e_1$ by construction and only has to be scaled to length one.'},
 {svg:conditioning, cap:'How many digits of orthogonality survive three vectors in space, against how nearly parallel the first two are. The recursion above is run at every setting and the result measured; the modified recursion, which subtracts from what is left rather than from the original, is run on the same inputs.'}]},

{t:'ex', hd:'Example 1.5 · two vectors in the plane', rows:[
 ['Given','$v_1=(1,1)$ and $v_2=(1,0)$, real.'],
 ['Find','An orthonormal pair $e_1$, $e_2$ with the same span.'],
 ['Step 1 · Normalise the first vector','The first vector has nothing to be orthogonal to yet, so it only needs length one. $$\\|v_1\\|=\\sqrt{1+1}=\\sqrt2,\\qquad e_1=\\tfrac{1}{\\sqrt2}(1,1)$$'],
 ['Step 2 · Remove the part along e1','Subtract the projection $\\langle e_1|v_2\\rangle\\,e_1$ from $v_2$. $$\\langle e_1|v_2\\rangle=\\tfrac{1}{\\sqrt2},\\qquad u_2=(1,0)-\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{1}{\\sqrt2}(1,1)=\\left(\\tfrac12,-\\tfrac12\\right)$$'],
 ['Step 3 · Normalise what is left','Divide $u_2$ by its length. $$\\|u_2\\|=\\sqrt{\\tfrac14+\\tfrac14}=\\tfrac{1}{\\sqrt2},\\qquad e_2=\\tfrac{1}{\\sqrt2}(1,-1)$$'],
 ['Check','$\\langle e_1|e_2\\rangle=\\tfrac12(1-1)=0$ and both have length one. The pair is $|+\\rangle$ and $|-\\rangle$ in disguise.'],
 ['Common error','Subtracting along $v_1$ instead of $e_1$. That gives $(1,0)-1\\cdot(1,1)=(0,-1)$, whose inner product with $v_1$ is $-1$ and not $0$. Project onto the unit vector.']]},

{t:'ex', hd:'Example 1.6 · Gram–Schmidt in three dimensions', rows:[
 ['Given','$v_{1}=(1,1,0)$, $v_{2}=(1,0,1)$, $v_{3}=(0,1,1)$.'],
 ['Find','The orthonormal basis $e_1$, $e_2$, $e_3$ that Gram–Schmidt builds from them.'],
 ['Step 1 · Normalise the first vector','The first vector only needs length one. $$\\|v_{1}\\|=\\sqrt{1+1+0}=\\sqrt2,\\qquad e_{1}=\\tfrac{1}{\\sqrt2}(1,1,0)$$'],
 ['Step 2 · Remove the part of v2 along e1','Subtract the projection $\\langle e_{1}|v_{2}\\rangle\\,e_{1}$. The result is orthogonal to $e_1$: $\\langle e_{1}|u_{2}\\rangle=\\tfrac{1}{\\sqrt2}\\left(\\tfrac12-\\tfrac12\\right)=0$. $$\\langle e_{1}|v_{2}\\rangle=\\tfrac{1}{\\sqrt2},\\qquad u_{2}=(1,0,1)-\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{1}{\\sqrt2}(1,1,0)=\\left(\\tfrac12,-\\tfrac12,1\\right)$$'],
 ['Step 3 · Normalise u2','Dividing $(\\tfrac12,-\\tfrac12,1)$ by $\\sqrt{3/2}$ is the same as multiplying $(1,-1,2)$ by $\\tfrac12\\sqrt{2/3}=1/\\sqrt6$. $$\\|u_{2}\\|^{2}=\\tfrac14+\\tfrac14+1=\\tfrac32,\\qquad e_{2}=\\frac{u_{2}}{\\sqrt{3/2}}=\\tfrac{1}{\\sqrt6}(1,-1,2)$$'],
 ['Step 4 · Find the two overlaps of v3','Take the inner product of $v_{3}=(0,1,1)$ with each unit vector found so far. $$\\langle e_{1}|v_{3}\\rangle=\\tfrac{1}{\\sqrt2}(0+1+0)=\\tfrac{1}{\\sqrt2},\\qquad\\langle e_{2}|v_{3}\\rangle=\\tfrac{1}{\\sqrt6}(0-1+2)=\\tfrac{1}{\\sqrt6}$$'],
 ['Step 5 · Subtract both parts, normalise','Each projection is the overlap times the unit vector: $\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{1}{\\sqrt2}=\\tfrac12$ and $\\tfrac{1}{\\sqrt6}\\cdot\\tfrac{1}{\\sqrt6}=\\tfrac16$. Then divide by $\\|u_{3}\\|=2/\\sqrt3$. $$\\begin{aligned}u_{3}&=(0,1,1)-\\tfrac12(1,1,0)-\\tfrac16(1,-1,2)=\\left(-\\tfrac23,\\tfrac23,\\tfrac23\\right)\\\\\\|u_{3}\\|^{2}&=3\\cdot\\tfrac49=\\tfrac43,\\qquad e_{3}=\\tfrac{1}{\\sqrt3}(-1,1,1)\\end{aligned}$$'],
 ['Check','$\\langle e_{1}|e_{3}\\rangle\\propto-1+1+0=0$, $\\langle e_{2}|e_{3}\\rangle\\propto-1-1+2=0$ and $\\langle e_{1}|e_{2}\\rangle\\propto1-1+0=0$, and each vector has length one. The three form an orthonormal basis.'],
 ['Common error','Subtracting along $v_{1}$ instead of $e_{1}$ in Step 2. That gives $(1,0,1)-(1,1,0)=(0,-1,1)$, which is not orthogonal to $v_{1}$. Project onto the unit vector.']]},

{t:'box', kind:'warn', hd:'Where it breaks on a computer', html:'If two input vectors are nearly parallel, the subtraction cancels almost everything and $u_j$ is a small difference of large numbers. Rounding error, negligible in the inputs, is then a large fraction of the result, and the "orthonormal" vectors stay close to unit length but come out far from orthogonal. A QR factorisation computes the same span by a different arithmetic route and loses far less; in NumPy that is <code>np.linalg.qr</code>, and the columns of $Q$ are the orthonormal set. Gram–Schmidt stays the right thing to know because it says <b>what</b> is being computed; QR is the right thing to run because it says how.'},

/* ---- 1.5 ---- */
{t:'h2', num:'1.5', text:'The tensor product'},

{t:'p', text:'Two separate systems are described by one state, and the construction that builds it is the <b>tensor product</b>: every product of an entry of the first with an entry of the second.'},

{t:'eqbox', cap:'the tensor product of two columns', tex:'\\begin{bmatrix}a_{1}\\\\a_{2}\\end{bmatrix}\\otimes\\begin{bmatrix}b_{1}\\\\b_{2}\\end{bmatrix} = \\begin{bmatrix}a_{1}b_{1}\\\\a_{1}b_{2}\\\\a_{2}b_{1}\\\\a_{2}b_{2}\\end{bmatrix}',
 after:'Two qubits are therefore described by four amplitudes, one for each pair of basis states, and not by two plus two. For matrices the rule is the same block by block: $A\\otimes B$ carries the block $A_{ij}B$ in position $(i,j)$.'},

{t:'box', kind:'err', hd:'The convention that fails silently', html:'This course writes a register as $|q_{n-1}\\ldots q_1q_0\\rangle$, and entry $x$ of the column is the amplitude of $|x\\rangle$ read as a binary number. So $|10\\rangle$ means $q_1=1$ and $q_0=0$, and it is entry $2$. Courses that count the other way write the same symbols and mean a different state. Nothing looks wrong when the two are mixed; every number afterwards is simply another problem\u2019s answer.'},

{t:'ex', hd:'Derivation 1.5 · inner products and operators on product states', rows:[
 ['Step 1 · Factor the inner product','Entry $(j,k)$ of a product column is $a_{j}b_{k}$. The double sum runs over every pair $(j,k)$, and each term is a $j$ part times a $k$ part, so it splits into two single sums. $$\\begin{aligned}\\langle a\\otimes b|c\\otimes d\\rangle&=\\sum_{j,k}(a_{j}b_{k})^{*}c_{j}d_{k}\\\\&=\\Big(\\sum_{j}a_{j}^{*}c_{j}\\Big)\\Big(\\sum_{k}b_{k}^{*}d_{k}\\Big)=\\langle a|c\\rangle\\langle b|d\\rangle\\end{aligned}$$'],
 ['Step 2 · Each operator acts on its own factor','$A\\otimes B$ has the block $A_{ij}B$ at block position $(i,j)$, and $|a\\rangle\\otimes|b\\rangle$ stacks the blocks $a_{j}|b\\rangle$. Block $i$ of the product is $\\sum_{j}A_{ij}a_{j}\\,B|b\\rangle=(A|a\\rangle)_{i}\\,B|b\\rangle$. $$(A\\otimes B)\\left(|a\\rangle\\otimes|b\\rangle\\right)=A|a\\rangle\\otimes B|b\\rangle$$'],
 ['Step 3 · Check on two examples','$X$ flips only the left qubit, $q_{1}$. Two product states are orthogonal as soon as one pair of factors is. $$\\begin{aligned}(X\\otimes I)\\,|1\\rangle\\otimes|0\\rangle&=X|1\\rangle\\otimes|0\\rangle=|0\\rangle\\otimes|0\\rangle=|00\\rangle\\\\\\langle0{+}|0{-}\\rangle&=\\langle0|0\\rangle\\,\\langle{+}|{-}\\rangle=1\\cdot0=0\\end{aligned}$$']]},

{t:'p', text:'The tensor product multiplies dimensions, so adding a qubit doubles the space and $n$ of them give $\\dim(\\mathbb{C}^{2})^{\\otimes n}=2^{n}$. That is the entire origin of the exponential this subject is famous for. It is not a physical postulate, it is not an assumption about speed, and it is not special to quantum mechanics: it is what "combine two systems" means, applied $n$ times.'},

{t:'fig', svg:tree, cap:'Why the count doubles. Each new qubit gives every basis string of the register two continuations rather than one, so the number of strings goes $1$, $2$, $4$, $8$ and the amplitude column grows with it.'},

{t:'ex', hd:'Example 1.7 · storing a register', rows:[
 ['Given','A program stores each complex amplitude in $16$ bytes: $8$ for the real part and $8$ for the imaginary part.'],
 ['Find','The memory a $30$-qubit state takes, and the memory a $50$-qubit state takes.'],
 ['Step 1 · Count the amplitudes','There is one amplitude for each of the $2^{30}$ bit strings. Writing $2^{30}$ as $1024^{3}$ makes it easy to estimate. $$2^{30}=\\left(2^{10}\\right)^{3}=1024^{3}=1\\,073\\,741\\,824\\approx1.07\\times10^{9}$$'],
 ['Step 2 · Multiply by the bytes','A gigabyte is $10^{9}$ bytes. $$1\\,073\\,741\\,824\\times16=17\\,179\\,869\\,184\\text{ bytes}\\approx1.72\\times10^{10}\\text{ bytes}\\approx17\\text{ GB}$$'],
 ['Step 3 · Add twenty more qubits','Twenty more qubits multiply the memory by $2^{20}\\approx10^{6}$. A petabyte is $10^{15}$ bytes. $$2^{50}\\times16\\approx1.13\\times10^{15}\\times16\\approx1.8\\times10^{16}\\text{ bytes}\\approx18\\text{ PB}$$'],
 ['Check','A laptop with $16$ GB of memory cannot hold the $30$-qubit state. The ratio of the two answers is $2^{20}=1\\,048\\,576$, which matches the twenty extra qubits.'],
 ['Common error','Counting $2n$ amplitudes instead of $2^{n}$, as if each qubit had its own two. For $30$ qubits that gives $60$ amplitudes, or $960$ bytes. The joint state needs one amplitude for each bit string.']]},

{t:'box', kind:'ok', hd:'And what the size does not buy', html:'A measurement of $n$ qubits returns $n$ bits — one string, not $2^{n}$ amplitudes and not a summary of them. Holding many amplitudes is therefore worth nothing on its own, and an algorithm has to make the unwanted ones cancel <b>before</b> the readout. Nor does a large state space prove the physics is hard to simulate: classical methods use locality, symmetry, sparsity, low entanglement and stabilizer structure, and a great many quantum states fall to one of them. The dimension is a fact about a generic dense description, and a reason the problem might be interesting rather than a proof that it is.'},

/* ---- 1.6 ---- */
{t:'h2', num:'1.6', text:'Hermitian and unitary operators'},

{t:'p', text:'The <b>adjoint</b> of an operator is its conjugate transpose, $A^{\\dagger}=(A^{*})^{T}$ — the same operation that turned a ket into a bra, applied to a square array. Two things happen and both are needed: every entry is conjugated, and every entry is moved across the diagonal. In NumPy that is <code>A.conj().T</code>; <code>A.T</code> alone is the real-valued version and drops the conjugation without warning. The adjoint reverses a product, $(AB)^{\\dagger}=B^{\\dagger}A^{\\dagger}$.'},

{t:'ex', hd:'Derivation 1.6 · the adjoint', rows:[
 ['Step 1 · Move the operator across','Write the inner product as a sum and put in $(A^{\\dagger})_{jk}=A_{kj}^{*}$. The inner sum is entry $k$ of $A|v\\rangle$, conjugated. $$\\langle v|A^{\\dagger}w\\rangle=\\sum_{j,k}v_{j}^{*}A_{kj}^{*}w_{k}=\\sum_{k}\\Big(\\sum_{j}A_{kj}v_{j}\\Big)^{*}w_{k}=\\langle Av|w\\rangle$$'],
 ['Step 2 · Take the adjoint of a product','Conjugate the entry of the product, then read each factor as an entry of an adjoint. The order reverses, as it does for a transpose. $$\\left((AB)^{\\dagger}\\right)_{jk}=(AB)_{kj}^{*}=\\sum_{l}A_{kl}^{*}B_{lj}^{*}=\\sum_{l}(B^{\\dagger})_{jl}(A^{\\dagger})_{lk}=(B^{\\dagger}A^{\\dagger})_{jk}$$'],
 ['Step 3 · Test an example for Hermiticity','This $A$ equals its own transpose, so only the conjugate changes it, and the conjugate flips both $2i$ entries. A Hermitian matrix needs each off-diagonal entry to be the conjugate of its mirror: $2i$ would need $-2i$ opposite it. $$A=\\begin{bmatrix}1&2i\\\\2i&3\\end{bmatrix}:\\quad A^{\\dagger}=\\begin{bmatrix}1&-2i\\\\-2i&3\\end{bmatrix}\\ne A$$']]},

{t:'p', text:'An operator equal to its own adjoint is <b>Hermitian</b>. Its diagonal entries are real and its off-diagonal entries come in conjugate pairs, both visible at a glance. The consequence that matters is one short argument. Let $A|v\\rangle=\\lambda|v\\rangle$ with $|v\\rangle$ normalised, and compute $\\langle v|A|v\\rangle$ twice. Reading the operator to the right gives $\\lambda$; reading it to the left uses $A^{\\dagger}=A$ and gives $\\lambda^{*}$:'},

{t:'eq', tex:'\\langle v|A|v\\rangle = \\langle v|\\lambda v\\rangle = \\lambda, \\qquad \\langle v|A|v\\rangle = \\langle A v|v\\rangle = \\lambda^{*} \\;\\Longrightarrow\\; \\lambda\\in\\mathbb{R}'},

{t:'p', text:'A measuring instrument reports a real number, so an operator whose job is to carry the list of readings it can produce must have real eigenvalues, and Hermiticity is the condition that guarantees it. The same theorem gives an orthonormal basis of eigenvectors, which is what makes two different readings perfectly distinguishable.'},

{t:'ex', hd:'Example 1.8 · a Hermitian matrix diagonalised', rows:[
 ['Given','$A=\\begin{bmatrix}3&1-i\\\\1+i&2\\end{bmatrix}$.'],
 ['Find','Its eigenvalues and its normalised eigenvectors.'],
 ['Step 1 · The characteristic polynomial','A two-by-two determinant is the product of the diagonal minus the product of the off-diagonal, and $(1-i)(1+i)=1-i^{2}=2$. $$\\begin{aligned}\\det(A-\\lambda I)&=(3-\\lambda)(2-\\lambda)-(1-i)(1+i)\\\\&=\\lambda^{2}-5\\lambda+6-2=\\lambda^{2}-5\\lambda+4\\end{aligned}$$'],
 ['Step 2 · Find the roots','Factor the quadratic. Both roots are real, as the argument above says they must be. $$\\lambda^{2}-5\\lambda+4=(\\lambda-1)(\\lambda-4)=0\\;\\Longrightarrow\\;\\lambda=1,\\;4$$'],
 ['Step 3 · Find the eigenvector for 4','The first row gives $-v_{1}+(1-i)v_{2}=0$. Take $v_{2}=1$. The squared length is $|1-i|^{2}+1=3$. $$(A-4I)v=\\begin{bmatrix}-1&1-i\\\\1+i&-2\\end{bmatrix}v=0\\;\\Longrightarrow\\;v_{1}=(1-i)\\,v_{2},\\quad v=\\tfrac{1}{\\sqrt3}\\begin{bmatrix}1-i\\\\1\\end{bmatrix}$$'],
 ['Step 4 · Find the eigenvector for 1','The first row gives $2w_{1}+(1-i)w_{2}=0$. Take $w_{2}=-2$, so $w_{1}=1-i$. The squared length is $2+4=6$. $$(A-I)w=\\begin{bmatrix}2&1-i\\\\1+i&1\\end{bmatrix}w=0\\;\\Longrightarrow\\;w=\\tfrac{1}{\\sqrt6}\\begin{bmatrix}1-i\\\\-2\\end{bmatrix}$$'],
 ['Step 5 · Check orthogonality','Conjugate the entries of $v$: $(1-i)^{*}(1-i)=|1-i|^{2}=2$. $$\\langle v|w\\rangle=\\tfrac{1}{\\sqrt{18}}\\left[(1-i)^{*}(1-i)+(1)(-2)\\right]=\\tfrac{1}{\\sqrt{18}}\\left[2-2\\right]=0$$'],
 ['Check','The eigenvalues add to $5=\\operatorname{Tr}A$ and multiply to $4=\\det A$. The second row of $A-4I$ agrees with Step 3: $(1+i)(1-i)-2=0$. Eigenvectors of a Hermitian matrix for different eigenvalues are always orthogonal, and Step 5 confirms it.'],
 ['Common error','Writing the off-diagonal product as $(1-i)^{2}=-2i$ instead of $(1-i)(1+i)=2$. The polynomial then becomes $\\lambda^{2}-5\\lambda+6+2i$, with complex roots, which a Hermitian matrix cannot have.']]},

{t:'p', text:'Ask instead for the operators that leave every overlap alone, and the condition writes itself. Apply $U$ to both arguments and move one copy across the inner product: $\\langle Ua|Ub\\rangle=\\langle a|U^{\\dagger}U|b\\rangle$. For this to equal $\\langle a|b\\rangle$ for every pair, the operator in the middle must be the identity.'},

{t:'eqbox', cap:'unitary', tex:'U^{\\dagger}U = I \\qquad\\Longleftrightarrow\\qquad U^{-1}=U^{\\dagger}',
 after:'Three consequences follow at once. Lengths are preserved, so a normalised state stays normalised and the probabilities of chapter 2 keep adding to one. The operator is invertible, so the evolution is reversible. And the columns of $U$ are an orthonormal basis, which is what the condition says entry by entry.'},

{t:'box', kind:'warn', hd:'A determinant of modulus one is not enough', html:'The shear $\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}$ has determinant $1$ and is invertible, and it is not unitary: it sends $(0,1)$ to $(1,1)$, of length $\\sqrt2$. Unitarity is a statement about every vector, and a unit-modulus determinant is not enough to establish it; the direct test is $U^{\\dagger}U=I$.'},

{t:'ex', hd:'Derivation 1.6 · the column test and the eigenvalues of a unitary', rows:[
 ['Step 1 · Unitary means orthonormal columns','Row $j$ of $U^{\\dagger}$ is column $j$ of $U$, conjugated. So each entry of $U^{\\dagger}U$ is an inner product of two columns. $$\\begin{aligned}(U^{\\dagger}U)_{jk}&=\\sum_{l}U_{lj}^{*}U_{lk}=\\langle\\text{col}_{j}|\\text{col}_{k}\\rangle\\\\U^{\\dagger}U=I&\\iff\\langle\\text{col}_{j}|\\text{col}_{k}\\rangle=\\delta_{jk}\\end{aligned}$$'],
 ['Step 2 · Apply the test to one matrix','Both columns have length one and they are orthogonal, so $U$ is unitary. $$\\begin{aligned}U&=\\begin{bmatrix}0&i\\\\i&0\\end{bmatrix}:\\quad\\|\\text{col}_{0}\\|^{2}=|i|^{2}=1,\\quad\\|\\text{col}_{1}\\|^{2}=1\\\\\\langle\\text{col}_{0}|\\text{col}_{1}\\rangle&=0^{*}\\cdot i+i^{*}\\cdot0=0\\end{aligned}$$'],
 ['Step 3 · Eigenvalues have modulus one','Take the squared length of $U|v\\rangle$ in two ways and divide by $\\langle v|v\\rangle$. For this $U$, $U(1,1)=(i,i)=i(1,1)$ and $U(1,-1)=(-i,i)=-i(1,-1)$, so the eigenvalues are $\\pm i$, both of modulus one. $$U|v\\rangle=\\lambda|v\\rangle:\\quad|\\lambda|^{2}\\langle v|v\\rangle=\\langle Uv|Uv\\rangle=\\langle v|U^{\\dagger}U|v\\rangle=\\langle v|v\\rangle\\;\\Longrightarrow\\;|\\lambda|=1$$']]},

{t:'p', text:'The two kinds of operator are joined by an exponential. If $G$ is Hermitian and $\\theta$ is real then $U(\\theta)=e^{-i\\theta G}$ is unitary, because $U^{\\dagger}=e^{+i\\theta G}$ and the two exponentials share a generator, so their exponents add to zero. For a Pauli operator the power series closes in two terms, and the derivation below shows how.'},

{t:'eqbox', cap:'a Pauli rotation', tex:'e^{-i\\theta\\sigma/2} = \\cos\\!\\left(\\tfrac{\\theta}{2}\\right) I \\;-\\; i\\sin\\!\\left(\\tfrac{\\theta}{2}\\right)\\sigma'},

{t:'ex', hd:'Derivation 1.6 · the closed form of a Pauli exponential', rows:[
 ['Step 1 · Square a Pauli matrix','Multiply $X$ by itself. The same holds for $Y$ and $Z$, so every even power of $\\sigma$ is $I$ and every odd power is $\\sigma$. $$X^{2}=\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix}\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix}=I,\\qquad\\sigma^{2m}=I,\\quad\\sigma^{2m+1}=\\sigma$$'],
 ['Step 2 · Split the series','Put the even powers $n=2m$ together and the odd powers $n=2m+1$ together. Use $(-i)^{2m}=(-1)^{m}$ and $(-i)^{2m+1}=-i(-1)^{m}$. $$\\begin{aligned}e^{-i\\theta\\sigma/2}&=\\sum_{n}\\frac{(-i\\theta/2)^{n}}{n!}\\sigma^{n}\\\\&=\\Big[\\sum_{m}\\frac{(-1)^{m}(\\theta/2)^{2m}}{(2m)!}\\Big]I-i\\Big[\\sum_{m}\\frac{(-1)^{m}(\\theta/2)^{2m+1}}{(2m+1)!}\\Big]\\sigma\\end{aligned}$$'],
 ['Step 3 · Recognise the cosine and the sine','The two brackets are the power series of $\\cos(\\theta/2)$ and $\\sin(\\theta/2)$. At $\\theta=\\pi$ with $\\sigma=X$ the cosine is $0$ and the sine is $1$. $$e^{-i\\theta\\sigma/2}=\\cos\\!\\left(\\tfrac{\\theta}{2}\\right)I-i\\sin\\!\\left(\\tfrac{\\theta}{2}\\right)\\sigma;\\qquad\\theta=\\pi,\\;\\sigma=X:\\;\\;-iX$$']]},

{t:'fig', svg:halfangle, cap:'The two factors $\\cos(\\theta/2)$ and $\\sin(\\theta/2)$ over two full turns. At $\\theta=2\\pi$ the cosine is $-1$ and the sine is $0$, so the operator is $-I$ and every state is unchanged up to a global phase; the matrix itself returns to $I$ only at $\\theta=4\\pi$. The leftover sign is a global phase and no experiment sees it, which is why the two are consistent.'},

{t:'ex', hd:'Derivation 1.6 · the half angle', rows:[
 ['Step 1 · Put Z into the closed form','$Z=\\operatorname{diag}(1,-1)$, so the sine term enters the two diagonal entries with opposite signs. Euler\u2019s formula turns each entry into a phase. $$\\begin{aligned}R_{z}(\\theta)&=\\cos\\tfrac{\\theta}{2}\\,I-i\\sin\\tfrac{\\theta}{2}\\,Z\\\\&=\\begin{bmatrix}\\cos\\tfrac{\\theta}{2}-i\\sin\\tfrac{\\theta}{2}&0\\\\0&\\cos\\tfrac{\\theta}{2}+i\\sin\\tfrac{\\theta}{2}\\end{bmatrix}=\\begin{bmatrix}e^{-i\\theta/2}&0\\\\0&e^{i\\theta/2}\\end{bmatrix}\\end{aligned}$$'],
 ['Step 2 · Put in the angle pi/3','Here $\\cos(\\pi/6)=\\tfrac{\\sqrt3}{2}$ and $\\sin(\\pi/6)=\\tfrac12$. Each entry turns by half the angle. The relative phase between the two entries is the whole angle $\\theta=\\pi/3$, and only that relative phase changes predictions. $$R_{z}(\\pi/3)=\\begin{bmatrix}e^{-i\\pi/6}&0\\\\0&e^{i\\pi/6}\\end{bmatrix},\\qquad\\frac{e^{i\\pi/6}}{e^{-i\\pi/6}}=e^{i\\pi/3}$$'],
 ['Step 3 · Make one and two full turns','Use $e^{\\pm i\\pi}=-1$ and $e^{\\pm2\\pi i}=1$. The sign $-1$ is a global phase on one qubit, so no measurement sees it. Each diagonal entry has modulus one at every angle, so $R_z(\\theta)$ is unitary. $$R_{z}(2\\pi)=\\begin{bmatrix}e^{-i\\pi}&0\\\\0&e^{i\\pi}\\end{bmatrix}=-I,\\qquad R_{z}(4\\pi)=\\begin{bmatrix}e^{-2\\pi i}&0\\\\0&e^{2\\pi i}\\end{bmatrix}=I$$']]},

{t:'p', text:'Chapter 2 will say that a closed system evolves as $U(t)=e^{-iHt}$ with $H$ the Hamiltonian. None of that is new mathematics: it is this section with $\\theta G$ replaced by $Ht$. What chapter 2 adds is the claim that nature does it.'},

/* ---- 1.7 ---- */
{t:'h2', num:'1.7', text:'The spectral theorem and functions of an operator'},

{t:'p', text:'Most vectors are turned by an operator; a few come back pointing the same way, scaled by a number. Those are its <b>eigenvectors</b> and the numbers are its <b>eigenvalues</b>, and $(A-\\lambda I)|v\\rangle=0$ has a non-zero solution only when $\\det(A-\\lambda I)=0$. For a $2\\times2$ that is $\\lambda^{2}-(\\operatorname{tr}A)\\lambda+\\det A=0$, whose two coefficients are read straight off the matrix. An eigenvector is a non-zero vector, and every non-zero multiple of it is an eigenvector too: normalising leaves only a phase, and for a quantum state that phase is global and unobservable, so an eigenvector really is one physical state.'},

{t:'ex', hd:'Derivation 1.7 · why an eigenvalue makes the determinant vanish', rows:[
 ['Step 1 · Move everything to one side','Subtract $\\lambda|v\\rangle$ from both sides and write it as $\\lambda I|v\\rangle$. $$A|v\\rangle=\\lambda|v\\rangle\\iff(A-\\lambda I)|v\\rangle=0$$'],
 ['Step 2 · Ask for a non-zero solution','A matrix that sends a non-zero vector to zero cannot be inverted, and a matrix that cannot be inverted has determinant zero. $$\\exists\\,|v\\rangle\\ne0:\\;(A-\\lambda I)|v\\rangle=0\\iff\\det(A-\\lambda I)=0$$']]},

{t:'p', text:'A Hermitian operator has an orthonormal basis of eigenvectors. Take the projector onto each eigenspace and weight it by that eigenvalue, and the operator comes back.'},

{t:'eqbox', cap:'the spectral decomposition', tex:['A = \\sum_{k}\\lambda_{k}P_{k}, \\qquad P_{k}=|v_{k}\\rangle\\langle v_{k}|', 'P_{j}P_{k} = \\delta_{jk}P_{k}, \\qquad \\sum_{k}P_{k} = I'],
 after:'The second line is the resolution of the identity again, now in the eigenbasis of a particular operator. This is the shape of every projective measurement in chapter 2: one outcome per eigenvalue, with $P_k$ deciding both how likely that outcome is and what the state becomes afterwards. When an eigenvalue repeats, the $P_k$ of its eigenvectors add up to the projector onto its eigenspace, and that sum is what sets the outcome.'},

{t:'ex', hd:'Derivation 1.7 · the spectral decomposition', rows:[
 ['Step 1 · Insert the eigenbasis','A Hermitian matrix has an orthonormal basis of eigenvectors, so its projectors resolve the identity. Then use $A|v_{k}\\rangle=\\lambda_{k}|v_{k}\\rangle$ term by term. $$A=A\\,I=A\\sum_{k}|v_{k}\\rangle\\langle v_{k}|=\\sum_{k}\\left(A|v_{k}\\rangle\\right)\\langle v_{k}|=\\sum_{k}\\lambda_{k}|v_{k}\\rangle\\langle v_{k}|$$'],
 ['Step 2 · Multiply two projectors','The middle factor is the inner product of two eigenvectors: $1$ when $j=k$ and $0$ otherwise. $$P_{j}P_{k}=|v_{j}\\rangle\\langle v_{j}|v_{k}\\rangle\\langle v_{k}|=\\delta_{jk}\\,P_{k}$$'],
 ['Step 3 · Rebuild a matrix','Choose the weights $4$ on $P_{+}$ and $-1$ on $P_{-}$, and add the two weighted matrices. The eigenvalues $4$ and $-1$ are read off the weights. As a check, the trace of the result is $3=4-1$ and its determinant is $\\tfrac94-\\tfrac{25}{4}=-4=4\\cdot(-1)$. $$4P_{+}-P_{-}=4\\cdot\\tfrac12\\begin{bmatrix}1&1\\\\1&1\\end{bmatrix}-\\tfrac12\\begin{bmatrix}1&-1\\\\-1&1\\end{bmatrix}=\\begin{bmatrix}\\tfrac32&\\tfrac52\\\\\\tfrac52&\\tfrac32\\end{bmatrix}$$']]},

{t:'p', text:'Once an operator is written that way, a function of it means one thing only: apply the function to the eigenvalues and leave the projectors alone.'},

{t:'eqbox', cap:'a function of an operator', tex:'f(A) = \\sum_{k} f(\\lambda_{k})\\,P_{k}',
 after:'This agrees with the obvious definition wherever the obvious one exists, and the derivation below shows why. The definition may then be used for functions with no power series about $0$, such as a square root. The case this course needs constantly is $e^{-iAt}=\\sum_k e^{-i\\lambda_kt}P_k$, which is what makes an evolution operator computable at all.'},

{t:'ex', hd:'Derivation 1.7 · a function of an operator', rows:[
 ['Step 1 · Square the spectral form','Multiply the two sums out and use $P_{j}P_{k}=\\delta_{jk}P_{k}$. Only the terms with $j=k$ survive. $$A^{2}=\\sum_{j,k}\\lambda_{j}\\lambda_{k}\\,P_{j}P_{k}=\\sum_{k}\\lambda_{k}^{2}P_{k}$$'],
 ['Step 2 · Any power, then any series','Repeat Step 1 for each power. A function given by a power series $\\sum c_{n}x^{n}$ that converges at every eigenvalue then acts on each eigenvalue separately. A function such as the square root is defined by the same rule. $$\\begin{aligned}A^{n}&=\\sum_{k}\\lambda_{k}^{n}P_{k}\\\\f(A)&=\\sum_{n}c_{n}A^{n}=\\sum_{k}\\Big(\\sum_{n}c_{n}\\lambda_{k}^{n}\\Big)P_{k}=\\sum_{k}f(\\lambda_{k})P_{k}\\end{aligned}$$'],
 ['Step 3 · Take a square root by hand','Take the positive root of each eigenvalue, then square the answer to check it: $\\tfrac{25}{4}+\\tfrac14=\\tfrac{13}{2}$ on the diagonal and $-\\tfrac54-\\tfrac54=-\\tfrac52$ off it. $$\\begin{aligned}\\sqrt{4P_{+}+9P_{-}}&=2P_{+}+3P_{-}=\\begin{bmatrix}\\tfrac52&-\\tfrac12\\\\-\\tfrac12&\\tfrac52\\end{bmatrix}\\\\\\begin{bmatrix}\\tfrac52&-\\tfrac12\\\\-\\tfrac12&\\tfrac52\\end{bmatrix}^{2}&=\\begin{bmatrix}\\tfrac{13}{2}&-\\tfrac52\\\\-\\tfrac52&\\tfrac{13}{2}\\end{bmatrix}=4P_{+}+9P_{-}\\end{aligned}$$']]},

{t:'ex', hd:'Example 1.9 · a spectral decomposition end to end', rows:[
 ['Given','$A=\\begin{bmatrix}2&1\\\\1&2\\end{bmatrix}$.'],
 ['Find','Its eigenvalues, its projectors, and $e^{-iAt}$.'],
 ['Step 1 · The characteristic equation','Take the square root of both sides of $(2-\\lambda)^{2}=1$, keeping both signs. $$\\det\\begin{bmatrix}2-\\lambda&1\\\\1&2-\\lambda\\end{bmatrix}=(2-\\lambda)^{2}-1=0\\;\\Longrightarrow\\;2-\\lambda=\\pm1\\;\\Longrightarrow\\;\\lambda=1,\\;3$$'],
 ['Step 2 · Find the eigenvectors','Put each eigenvalue into $A-\\lambda I$ and solve one row. $$\\begin{aligned}\\lambda=3:&\\quad\\begin{bmatrix}-1&1\\\\1&-1\\end{bmatrix}v=0\\Rightarrow v_{1}=v_{2},\\quad v=\\tfrac{1}{\\sqrt2}(1,1)=|+\\rangle\\\\\\lambda=1:&\\quad\\begin{bmatrix}1&1\\\\1&1\\end{bmatrix}v=0\\Rightarrow v_{1}=-v_{2},\\quad v=\\tfrac{1}{\\sqrt2}(1,-1)=|-\\rangle\\end{aligned}$$'],
 ['Step 3 · Weight the projectors','Each eigenvalue multiplies the projector onto its own eigenvector. $$A=3\\,|+\\rangle\\langle+|+1\\,|-\\rangle\\langle-|$$'],
 ['Step 4 · Apply the function','Replace each eigenvalue $\\lambda$ by $e^{-i\\lambda t}$ and keep the projectors. $$e^{-iAt}=e^{-3it}|+\\rangle\\langle+|+e^{-it}|-\\rangle\\langle-|$$'],
 ['Check','$A(1,1)=(3,3)=3(1,1)$. The eigenvalues add to the trace, $3+1=4=2+2$, and multiply to the determinant, $3\\times1=3=4-1$. At $t=0$ both exponentials are one and the sum is $P_++P_-=I$, as any evolution operator must be at zero time.'],
 ['Common error','Exponentiating the entries of $A$ instead of its eigenvalues. The box below shows why that fails.']]},

{t:'box', kind:'err', hd:'A function of an operator is never applied entry by entry', html:'For $X=\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix}$ the correct $e^{X}=\\cosh(1)I+\\sinh(1)X$ has entries $1.5431$ and $1.1752$ and eigenvalues $e$ and $e^{-1}$. Exponentiating the entries gives $\\begin{bmatrix}1&e\\\\e&1\\end{bmatrix}$, whose eigenvalues are $1\\pm e$ — one of them negative, so it is not the exponential of any Hermitian matrix. Even for a diagonal matrix the entrywise rule fails, because it turns the off-diagonal zeros into $e^{0}=1$; only exponentiating the diagonal entries, with the zeros kept, gives the right answer, which is why testing on one teaches the wrong lesson.'},

/* ---- 1.8 ---- */
{t:'h2', num:'1.8', text:'Dirac notation'},

{t:'p', text:'Nothing in this chapter needed the notation. Every result was a statement about columns, rows and matrices and could have been written that way throughout. The notation earns its place because it says which object is which without naming a basis, and because the shapes then check themselves.'},

{t:'table', head:['Written','Once a basis is chosen','What it is'], rows:[
 ['$|\\psi\\rangle$','a column of $n$ complex numbers','a state'],
 ['$\\langle\\psi|$','the same column, conjugated and laid on its side','a row'],
 ['$\\langle\\phi|\\psi\\rangle$','row times column','one complex number'],
 ['$|\\phi\\rangle\\langle\\psi|$','column times row','an $n\\times n$ operator'],
 ['$A|\\psi\\rangle$','matrix times column','another vector, not always normalised'],
 ['$\\langle\\psi|A|\\psi\\rangle$','row times matrix times column','the expectation value of chapter 2']]},

{t:'p', text:'A matrix multiplies a ket from the left, so the operator written <b>last</b>, next to the ket, in a product is applied <b>first</b>: a circuit that runs $H$, then $R_z$, then $H$ is the operator $HR_zH$. Circuit diagrams run left to right and algebra runs right to left, and the two are not in conflict — they are two orders for the same sequence. An operator can also be written entirely in the notation, with no matrix anywhere, by inserting the identity on both sides: $A=\\sum_{j,k}|e_j\\rangle\\langle e_j|A|e_k\\rangle\\langle e_k|$, where $\\langle e_j|A|e_k\\rangle$ is the matrix entry $A_{jk}$. The matrix is not a different object from the operator; it is the operator, read in a basis.'},

{t:'ex', hd:'Example 1.10 · an operator in Dirac notation', rows:[
 ['Given','$X=\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix}$ and $|{+}\\rangle=\\tfrac{1}{\\sqrt2}(|0\\rangle+|1\\rangle)$.'],
 ['Find','$X$ written in Dirac notation, and $\\langle{+}|X|{+}\\rangle$ computed without matrices.'],
 ['Step 1 · Read off the matrix elements','The element $\\langle e_{j}|X|e_{k}\\rangle$ is the entry in row $j$ and column $k$. $$\\langle0|X|0\\rangle=0,\\quad\\langle0|X|1\\rangle=1,\\quad\\langle1|X|0\\rangle=1,\\quad\\langle1|X|1\\rangle=0$$'],
 ['Step 2 · Write X as outer products','Insert the identity on both sides. Only the two non-zero elements leave a term, and each term is the element times $|e_{j}\\rangle\\langle e_{k}|$. $$X=\\sum_{j,k}|e_{j}\\rangle\\langle e_{j}|X|e_{k}\\rangle\\langle e_{k}|=|0\\rangle\\langle1|+|1\\rangle\\langle0|$$'],
 ['Step 3 · Act on the plus state','Of the four products, the two that contain $\\langle1|0\\rangle$ or $\\langle0|1\\rangle$ are zero. $$\\begin{aligned}X|{+}\\rangle&=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle\\langle1|1\\rangle+|1\\rangle\\langle0|0\\rangle\\right)=\\tfrac{1}{\\sqrt2}(|0\\rangle+|1\\rangle)=|{+}\\rangle\\\\\\langle{+}|X|{+}\\rangle&=\\langle{+}|{+}\\rangle=1\\end{aligned}$$'],
 ['Check','$|{+}\\rangle$ is an eigenvector of $X$ with eigenvalue $1$, so $\\langle{+}|X|{+}\\rangle$ must be $1\\cdot\\langle{+}|{+}\\rangle=1$.'],
 ['Common error','Reading $|0\\rangle\\langle1|$ as sending $|0\\rangle$ to $|1\\rangle$. The bra $\\langle1|$ meets the input first, so $|0\\rangle\\langle1|$ sends $|1\\rangle$ to $|0\\rangle$ and sends $|0\\rangle$ to zero.']]},

/* ---- 1.9 ---- */
{t:'h2', num:'1.9', text:'Functions as vectors'},

{t:'p', text:'A column labels its entries with integers. A function labels them with a continuous coordinate. The same vector-space construction therefore uses an integral in place of a sum. A function belongs to $L^{2}[a,b]$ when its squared modulus has a finite integral, which gives it a finite norm and, when that norm is not zero, allows it to be normalised.'},

{t:'eqbox', cap:'the function-space inner product', tex:['\\langle f|g\\rangle=\\int_a^b f^{*}(x)g(x)\\,\\mathrm dx', '\\|f\\|^{2}=\\int_a^b |f(x)|^{2}\\,\\mathrm dx'],
 after:'For example, $\\sin x/\\sqrt\\pi$ and $\\cos x/\\sqrt\\pi$ are orthonormal on $[-\\pi,\\pi]$. Their curves cross, but orthogonality is decided by the integral of their product.'},

{t:'ex', hd:'Derivation 1.9 · inner products of functions', rows:[
 ['Step 1 · Sine and cosine are orthogonal','Take $u=\\sin x/\\sqrt\\pi$ and $v=\\cos x/\\sqrt\\pi$. Both are real, so the conjugate does nothing. The product $\\sin x\\cos x$ is odd: it changes sign when $x$ does. Over an interval centred on $0$ the two halves cancel. $$\\langle u|v\\rangle=\\tfrac{1}{\\pi}\\int_{-\\pi}^{\\pi}\\sin x\\cos x\\,\\mathrm{d}x=0$$'],
 ['Step 2 · The sine has length one','Use $\\sin^{2}x=\\tfrac12(1-\\cos2x)$. The cosine runs over two full periods and integrates to $0$. The factor $\\tfrac{1}{\\pi}$ was chosen to make the result $1$. $$\\|u\\|^{2}=\\tfrac{1}{\\pi}\\int_{-\\pi}^{\\pi}\\tfrac12\\left(1-\\cos2x\\right)\\mathrm{d}x=\\tfrac{1}{\\pi}\\left(\\tfrac12\\cdot2\\pi-0\\right)=1$$'],
 ['Step 3 · A constant function','The squared norm is the area under $|f|^{2}$. To normalise, divide by $2$: $f(x)/2=\\tfrac12$ has length one. $$f(x)=1\\text{ on }[0,4]:\\quad\\|f\\|^{2}=\\int_{0}^{4}1^{2}\\,\\mathrm{d}x=4,\\qquad\\|f\\|=2$$']]},

{t:'p', text:'An orthonormal family is <b>complete</b> when no non-zero vector is orthogonal to every member. Then the inner products with the basis recover the function. Fourier expansion is this statement for the normalised constant, sine and cosine functions on a finite interval.'},

{t:'eqbox', cap:'completeness, Parseval and truncation', tex:['|f\\rangle=\\sum_{n=1}^{\\infty}c_n|u_n\\rangle, \\qquad c_n=\\langle u_n|f\\rangle', '\\|f\\|^{2}=\\sum_{n=1}^{\\infty}|c_n|^{2}, \\qquad \\left\\|f-\\sum_{n=1}^{N}c_nu_n\\right\\|^{2}=\\sum_{n>N}|c_n|^{2}'],
 after:'Parseval turns the coefficient tail into an exact squared error for the truncated approximation. It controls convergence in norm, not uniform or pointwise convergence at every coordinate.'},

{t:'ex', hd:'Derivation 1.9 · Parseval and the truncation error', rows:[
 ['Step 1 · Expand the squared norm','The coefficients of the first argument are conjugated. Orthonormality, $\\langle u_{m}|u_{n}\\rangle=\\delta_{mn}$, keeps only the terms with $m=n$. $$\\|f\\|^{2}=\\Big\\langle\\sum_{m}c_{m}u_{m}\\Big|\\sum_{n}c_{n}u_{n}\\Big\\rangle=\\sum_{m,n}c_{m}^{*}c_{n}\\langle u_{m}|u_{n}\\rangle=\\sum_{n}|c_{n}|^{2}$$'],
 ['Step 2 · The error of a truncated sum','The error is itself an expansion, in the terms that were left out. Step 1 applies to it unchanged. $$f-\\sum_{n=1}^{N}c_{n}u_{n}=\\sum_{n>N}c_{n}u_{n}\\;\\Longrightarrow\\;\\Big\\|f-\\sum_{n=1}^{N}c_{n}u_{n}\\Big\\|^{2}=\\sum_{n>N}|c_{n}|^{2}$$'],
 ['Step 3 · Apply it to an example','Take $|c_{1}|^{2}=0.5$, $|c_{2}|^{2}=0.3$, $|c_{3}|^{2}=0.2$, with every other $c_{n}$ zero, and keep the first two terms. Only the third coefficient is outside them. $$\\begin{aligned}\\|f\\|^{2}&=0.5+0.3+0.2=1\\\\\\text{squared error with }N=2&=0.2=20\\%\\text{ of }\\|f\\|^{2}\\end{aligned}$$']]},

{t:'box', kind:'err', hd:'Two tests that a plot cannot replace', html:'A function can be finite at every point and still have an infinite squared norm on an unbounded interval. A truncated Fourier plot can also look accurate while its pointwise error is poor at selected coordinates. Test the integral for membership in $L^{2}$ and use the coefficient tail for the norm error.'},

/* ---- 1.10 ---- */
{t:'h2', num:'1.10', text:'Summary'},

{t:'ul', items:[
 'A state is a normalised column of complex amplitudes. Its coefficients in an orthonormal basis are inner products with that basis, and they change when the basis does while the state does not.',
 'The inner product conjugates its first argument. Nearly every wrong answer in this chapter is a missing conjugate.',
 'A phase on the whole state is not physical and may be dropped. A phase between two terms is physical and may never be dropped.',
 'A ket beside a bra is an operator; the projectors of an orthonormal basis add to the identity, and inserting that identity is a derivation step with a name.',
 'Two systems make one by the tensor product, so dimensions multiply and $n$ qubits carry $2^{n}$ amplitudes. A measurement returns $n$ bits.',
 'Hermitian means real eigenvalues and an orthonormal eigenbasis, which is what an observable needs. Unitary means every inner product is preserved, which is what a gate needs. With $G$ Hermitian and $\\theta$ real, $e^{-i\\theta G}$ is unitary; $e^{G}$ itself is not in general.',
 'A function of an operator acts on its eigenvalues and leaves its projectors alone.',
 'Square-integrable functions are vectors with an integral inner product. In a complete orthonormal basis, Parseval gives both the norm and the exact truncation error.']},

{t:'box', kind:'ok', hd:'Six lines to be able to write without looking', html:'$\\langle a|b\\rangle=\\sum_k a_k^{*}b_k$ &nbsp;·&nbsp; $v_j=\\langle e_j|v\\rangle$ &nbsp;·&nbsp; $\\sum_k|e_k\\rangle\\langle e_k|=I$ &nbsp;·&nbsp; $A=\\sum_k\\lambda_kP_k$ &nbsp;·&nbsp; $f(A)=\\sum_kf(\\lambda_k)P_k$ &nbsp;·&nbsp; $e^{-i\\theta\\sigma/2}=\\cos(\\theta/2)I-i\\sin(\\theta/2)\\sigma$.'},

{t:'box', kind:'err', hd:'Four errors that cost a whole question', html:'A missing conjugate in an inner product. A phase cancelled as global when it sat on one branch of a superposition. A function of a matrix applied entry by entry. And a two-qubit state written in the other bit order, which does not make an answer approximately wrong — it makes it an answer to a different question.'}

];
})();
