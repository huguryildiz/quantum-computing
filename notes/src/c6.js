/* Course notes — Chapter 6.

   The reading edition of the artifact's chapter 6. It says the same things in
   the same order and is not a transcript: a scene builds in reveal steps and a
   page does not, so an argument that arrives in four steps on screen arrives
   here as one paragraph with the same intermediate lines shown.

   One figure here carries an angle — the eight amplitudes of the transform,
   drawn in the complex plane — and it is in an isotropic frame, with the ratio
   written in the comment above it. An anisotropic frame there would draw the
   equal moduli as unequal ones, which is the one thing that figure exists to
   show.

   Circuit drawings follow the same rules as chapters 4 and 5: a control is a
   filled dot, a target is an open circle with a cross in it, and a vertical
   control line starts at the edge of a gate box and not at its centre, so it
   never runs through the gate's own label. */
(function(){
const P=PLOT, C=P.COL;
const TAU=2*Math.PI;

/* ---- the circuit kit ---------------------------------------------------- */
const wire=(y,x0,x1,col)=>({t:'line',d:`M${x0},${y} H${x1}`,color:col||C.rule});
const gate=(x,y,label,tex,w,col)=>({t:'box',x:x-(w||32)/2,y:y-16,w:w||32,h:32,
  label,tex:!!tex,fs:14,color:col||C.h});
const ctrl=(x,y,col)=>({t:'dot',x,y,r:6,color:col||C.h});
const meter=(x,y)=>({t:'box',x:x-22,y:y-16,w:44,h:32,label:'measure',fs:10.5,
  color:C.out});

/* Phase kickback: the target is the one state the flip cannot move, so the
   answer comes back as a sign on the query wire. The target is the last
   factor of |x>|->, so it is q0 and takes the top wire. */
function kick(){
  const items=[
    wire(52,170,430), wire(118,170,430),
    {t:'text',x:162,y:57,anchor:'end',label:'|{-}\\rangle',tex:true,fs:13.5},
    {t:'text',x:162,y:123,anchor:'end',label:'|x\\rangle',tex:true,fs:13.5},
    {t:'box',x:236,y:32,w:90,h:106,label:'U_{f}',tex:true,fs:18,color:C.h},
    {t:'text',x:450,y:57,anchor:'start',label:'|{-}\\rangle',tex:true,fs:13.5,color:C.in},
    {t:'text',x:450,y:123,anchor:'start',label:'(-1)^{f(x)}|x\\rangle',tex:true,fs:14,color:C.out},
    {t:'text',x:281,y:174,label:'the target leaves unchanged',fs:11.5}
  ];
  return P.blocks({w:720,h:190,items});
}

/* The signs a promised function writes, and the average of them. */
function signs(){
  const items=[];
  const row=(y,cells,name,col,val)=>{
    items.push({t:'text',x:44,y,anchor:'start',label:name,fs:12,color:col});
    cells.forEach((s,i)=>items.push({t:'text',x:232+i*42,y,anchor:'middle',label:s,fs:15,color:col}));
    items.push({t:'text',x:608,y,anchor:'start',label:val,tex:true,fs:14,color:col});
  };
  items.push({t:'text',x:232,y:26,anchor:'start',label:'(-1)^{f(x)}\\text{ for the eight inputs}',tex:true,fs:12});
  items.push({t:'text',x:608,y:26,anchor:'start',label:'\\text{mean}',tex:true,fs:12});
  items.push({t:'line',d:'M36,38 H690',color:C.rule});
  row(68,['+','+','+','+','+','+','+','+'],'constant, value 0',C.in,'+1');
  row(102,['-','-','-','-','-','-','-','-'],'constant, value 1',C.in,'-1');
  row(142,['+','-','-','+','-','+','+','-'],'balanced, parity',C.out,'0');
  row(176,['+','+','+','+','-','-','-','-'],'balanced, top bit',C.out,'0');
  return P.blocks({w:720,h:196,items});
}

/* The eight amplitudes of the transform of one basis state, in the complex
   plane. Isotropic: 330 px over an x span of 3.9875 and 240 px over a y span
   of 2.90, both 82.8 px to the unit, so the eight equal moduli are drawn
   equal and the winding is drawn at its true rate. */
function fourier(){
  const a=P.Axes({w:620,h:300,xr:[-1.45,2.5375],yr:[-1.45,1.45],
    pad:{l:24,r:266,t:30,b:30}, xticksOverride:[], yticksOverride:[],
    grid:false, zeroAxes:false, arrows:false});
  const ring=[]; for(let i=0;i<=220;i++){ const s=TAU*i/220; ring.push([Math.cos(s),Math.sin(s)]); }
  a.poly(ring,{color:C.grid,width:1.4,dash:'3 4'});
  a.poly([[-1.18,0],[1.18,0]],{color:C.rule,width:1.1});
  a.poly([[0,-1.18],[0,1.18]],{color:C.rule,width:1.1});
  for(let k=0;k<8;k++){
    const th=TAU*3*k/8;
    a.poly([[0,0],[Math.cos(th),Math.sin(th)]],{color:k===0?C.out:C.in,width:k===0?2.4:1.6});
    a.point(Math.cos(th),Math.sin(th),{color:k===0?C.out:C.in,r:k===0?5.5:4.2});
    a.note(1.16*Math.cos(th),1.16*Math.sin(th),String(k),{fs:11.5,color:C.muted,anchor:'middle'});
  }
  a.note(1.32,0.98,'F_{8}|3\\rangle = \\tfrac{1}{\\sqrt8}\\sum_{k} e^{2\\pi i\\,3k/8}|k\\rangle',{fs:12.5,color:C.mid,anchor:'start',tex:true});
  a.note(1.32,0.46,'\\text{every magnitude is }1/\\sqrt8',{fs:12,color:C.in,anchor:'start',tex:true});
  a.note(1.32,0.02,'\\text{each step turns by }135^{\\circ}',{fs:12,color:C.in,anchor:'start',tex:true});
  return a.svg();
}

/* The transform circuit on three qubits, q0 on the top wire. The most
   significant bit q2 takes a Hadamard and then a controlled rotation from each
   less significant bit; q1 and q0 follow; the swap of q0 and q2 puts the
   output back in order. */
function qftcirc(){
  const Y=[48,110,172];
  const sw=(x,y)=>[{t:'line',d:`M${x-7},${y-7} L${x+7},${y+7}`,color:C.mid},
                   {t:'line',d:`M${x-7},${y+7} L${x+7},${y-7}`,color:C.mid}];
  const items=[
    wire(Y[0],120,620), wire(Y[1],120,620), wire(Y[2],120,620),
    {t:'text',x:112,y:Y[0]+5,anchor:'end',label:'q_{0}',tex:true,fs:12.5},
    {t:'text',x:112,y:Y[1]+5,anchor:'end',label:'q_{1}',tex:true,fs:12.5},
    {t:'text',x:112,y:Y[2]+5,anchor:'end',label:'q_{2}',tex:true,fs:12.5},
    gate(156,Y[2],'H',true),
    {t:'line',d:`M212,${Y[1]} V${Y[2]-16}`,color:C.h}, ctrl(212,Y[1]),
    gate(212,Y[2],'R_{2}',true,42),
    {t:'line',d:`M288,${Y[0]} V${Y[2]-16}`,color:C.h}, ctrl(288,Y[0]),
    gate(288,Y[2],'R_{3}',true,42),
    gate(364,Y[1],'H',true),
    {t:'line',d:`M420,${Y[0]} V${Y[1]-16}`,color:C.h}, ctrl(420,Y[0]),
    gate(420,Y[1],'R_{2}',true,42),
    gate(496,Y[0],'H',true),
    {t:'line',d:`M576,${Y[0]} V${Y[2]}`,color:C.mid}
  ].concat(sw(576,Y[0])).concat(sw(576,Y[2])).concat([
    {t:'text',x:576,y:210,label:'swap',fs:11,color:C.mid},
    {t:'text',x:280,y:210,label:'the rotations get smaller as the control gets further away',fs:11.5}
  ]);
  return P.blocks({w:720,h:222,items});
}

/* The phase-estimation circuit, q0 on the top wire: counting qubit j
   controls U raised to 2^j, so the top wire applies U once and the third
   applies it four times; the eigenstate is on the bottom wire. */
function qpecirc(){
  const Y=[44,94,144,200];
  const items=[
    wire(Y[0],140,660), wire(Y[1],140,660), wire(Y[2],140,660), wire(Y[3],140,624),
    {t:'text',x:132,y:Y[0]+5,anchor:'end',label:'|0\\rangle',tex:true,fs:12.5},
    {t:'text',x:132,y:Y[1]+5,anchor:'end',label:'|0\\rangle',tex:true,fs:12.5},
    {t:'text',x:132,y:Y[2]+5,anchor:'end',label:'|0\\rangle',tex:true,fs:12.5},
    {t:'text',x:132,y:Y[3]+5,anchor:'end',label:'|u\\rangle',tex:true,fs:12.5},
    gate(176,Y[0],'H',true), gate(176,Y[1],'H',true), gate(176,Y[2],'H',true),
    {t:'line',d:`M240,${Y[0]} V${Y[3]-16}`,color:C.h}, ctrl(240,Y[0]),
    gate(240,Y[3],'U',true,42),
    {t:'line',d:`M316,${Y[1]} V${Y[3]-16}`,color:C.h}, ctrl(316,Y[1]),
    gate(316,Y[3],'U^{2}',true,52),
    {t:'line',d:`M400,${Y[2]} V${Y[3]-16}`,color:C.h}, ctrl(400,Y[2]),
    gate(400,Y[3],'U^{4}',true,52),
    {t:'box',x:466,y:26,w:70,h:140,label:'F^{\\dagger}',tex:true,fs:16,color:C.mid},
    meter(586,Y[0]), meter(586,Y[1]), meter(586,Y[2]),
    {t:'text',x:320,y:236,label:'each control writes its own power of the phase',fs:11.5}
  ];
  return P.blocks({w:720,h:250,items});
}

/* The outcome distribution at two register sizes, for a phase that fits
   neither. */
function qpedist(){
  const prob=(phi,t,y)=>{ const Q=1<<t, d=phi-y/Q;
    if(Math.abs(d-Math.round(d))<1e-12) return 1;
    const n=Math.sin(Math.PI*Q*d), m=Math.sin(Math.PI*d);
    return (n*n)/(Q*Q*m*m); };
  /* The frame reaches past one because the six-qubit peak is 0.875 and a stem
     is drawn outside the clip: a shorter range would let it run off the top. */
  const a=P.Axes({w:540,h:280,xr:[-0.02,1.02],yr:[0,1.40],
    xlabel:'y/2^{t}', ylabel:'P',
    pad:{l:66,r:26,t:28,b:46}, xtarget:5, yticksOverride:[0,0.25,0.5,0.75,1]});
  const draw=(t,col,r)=>{ const Q=1<<t, pts=[];
    for(let y=0;y<Q;y++) pts.push([y/Q, prob(0.3,t,y)]);
    a.stem(pts,{color:col,r,width:1.7,showZero:true}); };
  draw(3,C.in,4.2); draw(6,C.out,2.8);
  a.vline(0.3,{color:C.err,width:1.5,dash:'4 4'});
  a.note(0.32,1.06,'\\varphi = 0.3',{fs:12,color:C.err,anchor:'start',tex:true});
  a.note(0.56,1.32,'t=3',{fs:12,color:C.in,anchor:'start',tex:true});
  a.note(0.56,1.18,'t=6',{fs:12,color:C.out,anchor:'start',tex:true});
  return a.svg();
}

/* The powers of a fixed base modulo a fixed number, and the period they show. */
function orderfig(){
  const pts=[]; let x=1;
  for(let k=0;k<=12;k++){ pts.push([k,x]); x=(x*2)%15; }
  const a=P.Axes({w:540,h:270,xr:[0,12],yr:[0,15.8],
    xlabel:'k', ylabel:'2^{k} \\bmod 15',
    pad:{l:66,r:26,t:28,b:46}, xtarget:6, yticksOverride:[0,4,8,12]});
  a.stem(pts,{color:C.in,r:4.6,width:1.9});
  [0,4,8,12].forEach(k=>a.point(k,1,{color:C.out,r:6.5}));
  a.span(0,4,13.6,'r = 4',{color:C.out,fs:12.5,tex:true});
  a.note(5.2,13.0,'\\text{the period is the order}',{fs:12,color:C.muted,anchor:'start',tex:true});
  return a.svg();
}

/* Where the cost of the order-finding circuit sits. */
function costfig(){
  const a=P.Axes({w:540,h:270,xr:[0,2600],yr:[2,12.4],
    xlabel:'L\\,(\\text{bits of }N)', ylabel:'\\text{gates}',
    pad:{l:74,r:26,t:28,b:46}, xtarget:5,
    yticksOverride:P.decades(2,11).filter(v=>v%2===0), ytickfmt:P.decade});
  a.curve(L=>L>0?3*Math.log10(L)+Math.log10(4):null,{color:C.err,width:2.4});
  a.curve(L=>L>0?2*Math.log10(2*L):null,{color:C.out,width:2.4});
  a.note(120,12.0,'\\text{modular exponentiation: order } L^{3}',{fs:12,color:C.err,anchor:'start',tex:true});
  a.note(1180,7.9,'\\text{the transform: order } L^{2}',{fs:12,color:C.out,anchor:'start',tex:true});
  a.vline(2048,{color:C.rule,width:1.2,dash:'3 4'});
  a.note(2048,2.9,'L=2048',{fs:11.5,color:C.muted,anchor:'middle',tex:true});
  return a.svg();
}

/* The factoring workflow, with the one quantum step marked. */
function workflow(){
  const steps=[
    ['choose a base, and take one greatest common divisor','classical'],
    ['find the order of that base','quantum'],
    ['read the order off by continued fractions','classical'],
    ['confirm the candidate order','classical'],
    ['take two more greatest common divisors','classical']
  ];
  const items=[];
  steps.forEach(([txt,kind],i)=>{
    const y=20+i*40, q=kind==='quantum';
    items.push({t:'box',x:60,y,w:380,h:32,label:txt,fs:12,color:q?C.h:C.rule});
    items.push({t:'text',x:474,y:y+21,anchor:'start',label:kind,fs:12,color:q?C.h:C.muted});
    if(i<4) items.push({t:'line',d:`M250,${y+32} V${y+40}`,color:C.rule});
  });
  return P.blocks({w:720,h:226,items});
}

/* Shor's claim, against the five components. */
function claim(){
  const rows=[['task','factor a number of a given bit length'],
              ['input model','the number itself, with nothing to load'],
              ['accuracy','a constant chance per attempt, checked classically'],
              ['hardware model','fault tolerant, millions of physical qubits'],
              ['baseline','the number field sieve, which is subexponential']];
  const items=[];
  rows.forEach(([k,v],i)=>{
    const y=18+i*38;
    items.push({t:'box',x:28,y,w:142,h:30,label:k,fs:12.5,color:i>=3?C.err:C.h});
    items.push({t:'text',x:186,y:y+20,anchor:'start',label:v,fs:12.5});
  });
  return P.blocks({w:720,h:206,items});
}

window.C6 = [

{t:'page'},

/* ---------------- chapter 6 ---------------- */
{t:'h1', num:'6', text:'Quantum algorithms'},

{t:'p', lead:true, text:'A quantum computer does not try every answer at once. It holds many amplitudes, and a measurement returns one string of bits. An algorithm earns something only if it can arrange for the amplitudes of the answers it does not want to cancel before that measurement happens. This chapter is four ways of arranging exactly that, and they are all the same arrangement.'},

{t:'p', text:'The mechanism is called <b>phase kickback</b>. An operation is written to change one register; it is pointed instead at a register already prepared in a state that operation cannot move; and so the only thing it can do is write a phase onto the register that controlled it. That is the whole of Deutsch, of Deutsch\u2013Jozsa, of phase estimation and of the order finding inside Shor\u2019s algorithm. What differs between them is which question was written into the phase, and which transform was used to make the wrong answers cancel afterwards.'},

{t:'box', kind:'err', hd:'The sentence every section here answers', html:'Preparing a superposition of $2^{n}$ inputs is one layer of Hadamards, it is free, and on its own it is worth nothing: a measurement of that state returns a uniformly random string, which is what a coin does. Every gain in this chapter comes from the interference after the query, never from the superposition before it.'},

/* ---- 6.1 ---- */
{t:'h2', num:'6.1', text:'The query model and complexity classes'},

{t:'p', text:'Most of the results here are stated in a <b>query model</b>. The algorithm is given a black box that computes an unknown function $f$, and it is charged one <b>query</b> each time it uses that box, whatever is inside. The exclusive-or in the second register is what makes the box reversible, and chapter 4 built exactly this embedding.'},

{t:'eqbox', cap:'the oracle, and what one query means', tex:'U_{f}\\,|x\\rangle|y\\rangle = |x\\rangle\\,|y \\oplus f(x)\\rangle',
 after:'The model is useful because it can be reasoned about: how many questions must be asked before the answer is forced is a question with a proof attached to it. It is also a model that hides things on purpose. Building $U_{f}$ as a real circuit costs gates, and those gates are not counted. Loading data into the box, if the function is a lookup rather than a formula, is not counted. Error correction is not counted. A query separation is a theorem about one column of a table with three columns in it.'},

{t:'p', text:'Three costs, then, and they are not interchangeable. The <b>query count</b> is how many times the box is opened. The <b>gate count</b> is what it cost to build the box and everything around it. The <b>end-to-end cost</b> is both of those plus input preparation, fault tolerance, measurement and classical post-processing. An algorithm that needs $25$ queries where a classical method needs $512$ has improved the first column by a factor of twenty; if one quantum query is a circuit of four thousand gates and one classical evaluation is thirty operations, the second column has got six times worse.'},

{t:'ex', hd:'Example 6.1 · where the query saving pays', rows:[
 ['Given','A search over $N$ items with one marked. The quantum method needs $\\tfrac{\\pi}{4}\\sqrt N$ queries at $4000$ gates each. The classical scan needs $N/2$ queries at $30$ operations each.'],
 ['Find','The $N$ above which the quantum method does less work.'],
 ['Step 1 · Write both totals','Total work is the number of queries times the work in one query, for each method. $$W_{Q}=\\tfrac{\\pi}{4}\\sqrt N\\cdot4000\\approx3142\\sqrt N,\\qquad W_{C}=\\tfrac{N}{2}\\cdot30=15N$$'],
 ['Step 2 · Set them equal','Keep $\\tfrac{\\pi}{4}\\cdot4000=1000\\pi$ exact. Divide both sides by $15\\sqrt N$, then square. $$\\begin{aligned}1000\\pi\\sqrt N&=15N\\\\\\sqrt N&=\\frac{1000\\pi}{15}\\approx209.4\\\\N&\\approx4.4\\times10^{4}\\end{aligned}$$'],
 ['Step 3 · Check below the crossing','Below the crossing the classical scan does less work. These are the numbers of the paragraph above. $$\\begin{aligned}N=1024:\\quad W_{Q}&\\approx3142\\times32\\approx1.0\\times10^{5}\\\\W_{C}&=15\\times1024\\approx1.5\\times10^{4}\\end{aligned}$$'],
 ['Check','The ratio at $N=1024$ is about $6.5$, the "six times worse" of the paragraph above.'],
 ['Common error','Comparing query counts alone. At $N=1024$, $25$ queries against $512$ looks like a win, but one quantum query here costs more than $100$ times the work of a classical one.']]},

{t:'p', text:'A word about what is being counted as an input. A <b>decision problem</b> asks a yes-or-no question, and its size is the number of bits the input is written in. The number $N$ has about $\\log_{2}N$ bits, so an algorithm that runs in time $N$ is exponential in the size of its input and not linear. That single point decides most of the arguments in this subject.'},

{t:'ul', items:[
 '<b>P</b> \u2014 decision problems an ordinary algorithm settles in polynomial time.',
 '<b>BPP</b> \u2014 the same, for an algorithm allowed to toss coins and be wrong with probability below one third.',
 '<b>BQP</b> \u2014 the same, for a quantum algorithm with the same allowance.',
 '<b>NP</b> \u2014 problems whose yes answers carry a certificate that can be checked quickly, which says nothing about finding it.']},

{t:'box', kind:'warn', hd:'What is known, and what is not', html:'$\\mathrm{P}\\subseteq\\mathrm{BPP}\\subseteq\\mathrm{BQP}$ and $\\mathrm{P}\\subseteq\\mathrm{NP}$. Whether $\\mathrm{NP}\\subseteq\\mathrm{BQP}$ is open, and no efficient quantum algorithm is known for any NP-complete problem. Grover gives a square root on the search, and a square root of an exponential is still an exponential. Factoring is in NP and in BQP and is not known to be NP-complete \u2014 which is exactly why it can have the structure the rest of this chapter exploits.'},

/* ---- 6.2 ---- */
{t:'h2', num:'6.2', text:'Phase kickback'},

{t:'p', text:'The oracle writes $f(x)$ into the second register by flipping it, and a flip is the gate $X$. So choose for the second register the one state that $X$ leaves alone up to a sign. When $f(x)=0$ nothing happens; when $f(x)=1$ the flip happens and produces a minus sign; and both cases are one line.'},

{t:'eqbox', cap:'phase kickback', tex:['X\\,|{-}\\rangle = -\\,|{-}\\rangle', 'U_{f}\\,|x\\rangle|{-}\\rangle = (-1)^{f(x)}\\,|x\\rangle|{-}\\rangle'],
 after:'The second register never changes, so it can be prepared once and ignored. The value of $f$ has become a <b>relative phase</b> among the terms of the first register, and chapter 1 said what that is worth: a relative phase is observable, and it is observable through interference and through nothing else. The step readers re-derive three times before believing it is that the sign belongs to the first register even though the gate was written on the second. It multiplies a term of the whole state, and because the second factor is the same $|{-}\\rangle$ in every term, the only place the sign can make a difference is between the terms of the first.'},

{t:'ex', hd:'Derivation 6.2 · phase kickback', rows:[
 ['Step 1 · Apply the oracle to each term','Write $|{-}\\rangle=(|0\\rangle-|1\\rangle)/\\sqrt2$ and use $U_{f}|x\\rangle|y\\rangle=|x\\rangle|y\\oplus f(x)\\rangle$ on each of its two terms. $$U_{f}\\,|x\\rangle|{-}\\rangle=|x\\rangle\\,\\frac{|f(x)\\rangle-|1\\oplus f(x)\\rangle}{\\sqrt2}$$'],
 ['Step 2 · Take the two cases','When $f(x)=1$ the two terms change places, and that changes the sign of the difference. $$\\begin{aligned}f(x)=0:&\\quad\\frac{|0\\rangle-|1\\rangle}{\\sqrt2}=|{-}\\rangle\\\\f(x)=1:&\\quad\\frac{|1\\rangle-|0\\rangle}{\\sqrt2}=-|{-}\\rangle\\end{aligned}$$'],
 ['Step 3 · Write one formula, then a superposition','The target factor is the same in every term, so it stays a separate factor. The phase is relative only when two terms of the superposition have different values of $f(x)$; otherwise it is global. $$\\begin{aligned}U_{f}\\,|x\\rangle|{-}\\rangle&=(-1)^{f(x)}\\,|x\\rangle|{-}\\rangle\\\\U_{f}\\sum_{x}c_{x}|x\\rangle|{-}\\rangle&=\\Big(\\sum_{x}(-1)^{f(x)}c_{x}|x\\rangle\\Big)|{-}\\rangle\\end{aligned}$$']]},

{t:'fig', svg:kick, cap:'The oracle acts, the target on the top wire comes out exactly as it went in, and the answer is a sign attached to the query wire below it. Nothing was measured and nothing was copied.'},

{t:'p', text:'Nothing in that argument used the fact that the operation was a bit flip. It used only that the target was prepared in an <b>eigenstate</b> of it. Replace $X$ by any unitary $U$ and $|{-}\\rangle$ by an eigenstate $|u\\rangle$, and the same thing happens with a general phase in place of the sign. Because $U$ is unitary its eigenvalues have modulus one, so they are pure phases and can always be written this way.'},

{t:'eqbox', cap:'the general form', tex:['U\\,|u\\rangle = e^{2\\pi i \\varphi}\\,|u\\rangle', '\\mathrm{c}U\\,\\tfrac{1}{\\sqrt2}\\big(|0\\rangle+|1\\rangle\\big)|u\\rangle = \\tfrac{1}{\\sqrt2}\\big(|0\\rangle+e^{2\\pi i \\varphi}|1\\rangle\\big)|u\\rangle'],
 after:'The number wanted is now a relative phase on one qubit, which is the one kind of number this course can read. If the target register holds a superposition $\\sum_{k}c_{k}|u_{k}\\rangle$ rather than a single eigenstate, the procedure returns an estimate of $\\varphi_{k}$ with probability $|c_{k}|^{2}$: it samples one eigenphase and does not list the spectrum. That is a limitation everywhere else in the chapter and it is the whole mechanism of order finding.'},

{t:'ex', hd:'Derivation 6.2 · phase kickback from an eigenstate', rows:[
 ['Step 1 · Let the control act term by term','The controlled gate does nothing to the term with control $0$ and applies $U$ to the term with control $1$. $$\\mathrm{c}U\\,\\tfrac{1}{\\sqrt2}\\big(|0\\rangle+|1\\rangle\\big)|u\\rangle=\\tfrac{1}{\\sqrt2}\\big(|0\\rangle|u\\rangle+|1\\rangle\\,U|u\\rangle\\big)$$'],
 ['Step 2 · Use the eigenvalue','$U|u\\rangle$ is $|u\\rangle$ times a number, so $|u\\rangle$ is a common factor of both terms and comes out. $$\\begin{aligned}&=\\tfrac{1}{\\sqrt2}\\big(|0\\rangle|u\\rangle+e^{2\\pi i\\varphi}|1\\rangle|u\\rangle\\big)\\\\&=\\tfrac{1}{\\sqrt2}\\big(|0\\rangle+e^{2\\pi i\\varphi}|1\\rangle\\big)\\otimes|u\\rangle\\end{aligned}$$'],
 ['Step 3 · Read the phase with a Hadamard','Apply $H$ to the control and use $|1+e^{i\\alpha}|^{2}=2+2\\cos\\alpha=4\\cos^{2}(\\alpha/2)$. $$\\begin{aligned}H:\\quad&\\tfrac12\\big(1+e^{2\\pi i\\varphi}\\big)|0\\rangle+\\tfrac12\\big(1-e^{2\\pi i\\varphi}\\big)|1\\rangle\\\\P(0)&=\\tfrac14\\left|1+e^{2\\pi i\\varphi}\\right|^{2}=\\cos^{2}(\\pi\\varphi)\\end{aligned}$$'],
 ['Check','For $\\varphi=\\tfrac18$: $P(0)=\\cos^{2}22.5^{\\circ}\\approx0.854$.']]},

{t:'p', text:'Now the rule the rest of the chapter answers to. One layer of Hadamards on $n$ qubits produces every input at once, and one query produces every output at once. Measure at that point and a uniformly random $x$ comes out: every amplitude has the same modulus, so every string is equally likely, and the signs \u2014 which are the entire content of what the query returned \u2014 are invisible in this basis. The run has cost a query and returned a coin toss.'},

{t:'eqbox', cap:'what the last layer of Hadamards is for', tex:'\\langle 0^{n}|\\,H^{\\otimes n}\\Big(\\tfrac{1}{2^{n/2}}\\textstyle\\sum_{x}(-1)^{f(x)}|x\\rangle\\Big) = \\frac{1}{2^{n}}\\sum_{x}(-1)^{f(x)}',
 after:'That single number is what the algorithm is for. It is not any one value of $f$; it is a global property of the whole table, and it arrived because the unwanted terms cancelled. A quantum algorithm has to make the amplitudes of every answer it does not want cancel, and it has to do that before anything is measured. The readout returns $n$ bits, never $2^{n}$ numbers, so a design that needs to see many amplitudes has already failed.'},

{t:'box', kind:'err', hd:'"It computes all the values in parallel" is true and useless', html:'The superposition really does contain all $2^{n}$ values. It is useless because the only way to look at it is to measure it, and a measurement of a state with $2^{n}$ equal amplitudes is a random number generator. The interesting question is never how many values are held; it is which arrangement of phases lets one number survive the sum.'},

/* ---- 6.3 ---- */
{t:'h2', num:'6.3', text:'Deutsch and Deutsch\u2013Jozsa'},

{t:'p', text:'A black box holds one of the four functions $f:\\{0,1\\}\\to\\{0,1\\}$. Two of them are <b>constant</b> and two are <b>balanced</b>, returning $0$ once and $1$ once. The task is to say which class it is in, and not to find the function. Classically this needs both values, because knowing $f(0)$ alone rules nothing out. The quantum circuit uses one query: prepare $|{+}\\rangle|{-}\\rangle$, query once, and apply a Hadamard to the query qubit.'},

{t:'eqbox', cap:'Deutsch\u2019s algorithm, in one line', tex:'\\tfrac{1}{\\sqrt2}\\Big((-1)^{f(0)}|0\\rangle + (-1)^{f(1)}|1\\rangle\\Big) \\;\\xrightarrow{\\;H\\;}\\; \\pm\\,|\\,f(0)\\oplus f(1)\\,\\rangle',
 after:'The reading is $f(0)\\oplus f(1)$, which is $0$ for both constant functions and $1$ for both balanced ones. It is exactly the one bit that was asked for, and the two bits that were not asked for never appear. A saving of one query on a problem with four instances is not a useful computation and this circuit is not a benchmark; its importance is that it is the smallest complete example of the mechanism.'},

{t:'ex', hd:'Derivation 6.3 · Deutsch’s algorithm', rows:[
 ['Step 1 · Prepare','The first qubit is the query qubit and the second is the target. $H|1\\rangle=|{-}\\rangle$, the state that makes the oracle kick back. $$|0\\rangle|1\\rangle\\;\\xrightarrow{\\;H\\otimes H\\;}\\;\\tfrac{1}{\\sqrt2}\\big(|0\\rangle+|1\\rangle\\big)|{-}\\rangle$$'],
 ['Step 2 · Query once','Kickback acts on each term with its own value of $f$. One query has touched both values. $$\\xrightarrow{\\;U_{f}\\;}\\;\\tfrac{1}{\\sqrt2}\\Big((-1)^{f(0)}|0\\rangle+(-1)^{f(1)}|1\\rangle\\Big)|{-}\\rangle$$'],
 ['Step 3 · Take out the first sign','The signs multiply when the bits add modulo two, so $(-1)^{f(1)}=(-1)^{f(0)}(-1)^{f(0)\\oplus f(1)}$. The factor in front is a global phase and is dropped. $$=(-1)^{f(0)}\\,\\tfrac{1}{\\sqrt2}\\Big(|0\\rangle+(-1)^{f(0)\\oplus f(1)}|1\\rangle\\Big)|{-}\\rangle$$'],
 ['Step 4 · Apply the last Hadamard','Constant: the bits agree, the sign is $+$, and the reading is $0$. Balanced: the sign is $-$ and the reading is $1$. $$H\\,\\tfrac{1}{\\sqrt2}\\big(|0\\rangle\\pm|1\\rangle\\big)=|0\\rangle\\text{ or }|1\\rangle\\;\\Longrightarrow\\;\\text{reading }f(0)\\oplus f(1)$$']]},

{t:'p', text:'The same circuit works on $n$ query qubits, for a function promised to be constant or to return $1$ on exactly half of its $2^{n}$ inputs. The only quantity that has to be computed is the amplitude of the string $0^{n}$, and the Hadamard layer makes that a plain average of the signs. A constant function makes every sign the same, so the average is $\\pm1$ and the probability of reading $0^{n}$ is one. A balanced function has exactly $2^{n-1}$ plus signs and $2^{n-1}$ minus signs, so the average is exactly zero. Nothing is approximate.'},

{t:'fig', svg:signs, cap:'Four promised functions on three bits and the average of their signs. The two balanced rows cancel term by term; that cancellation is the algorithm, and the promise is what guarantees it.'},

{t:'ex', hd:'Derivation 6.3 · the Deutsch\u2013Jozsa amplitudes', rows:[
 ['Step 1 · Apply one Hadamard','For $x=0$ both signs are $+$. For $x=1$ only the $|1\\rangle$ term is negative, and that is the case $xz=1$. $$H|x\\rangle=\\tfrac{1}{\\sqrt2}\\sum_{z\\in\\{0,1\\}}(-1)^{xz}|z\\rangle$$'],
 ['Step 2 · Apply Hadamards on n qubits','Multiply out the $n$ one-qubit sums. The signs multiply, so their exponents add, and only the sum modulo two matters. $$\\begin{aligned}H^{\\otimes n}|x\\rangle&=\\frac{1}{2^{n/2}}\\sum_{z\\in\\{0,1\\}^{n}}(-1)^{x\\cdot z}|z\\rangle\\\\x\\cdot z&=x_{0}z_{0}\\oplus\\cdots\\oplus x_{n-1}z_{n-1}\\end{aligned}$$'],
 ['Step 3 · Apply the last layer','The first layer and one query with kickback give the state on the first line. Apply Step 2 to every $|x\\rangle$ and collect the terms of each $|z\\rangle$. $$\\begin{aligned}&\\frac{1}{2^{n/2}}\\sum_{x}(-1)^{f(x)}|x\\rangle\\\\&\\xrightarrow{\\;H^{\\otimes n}\\;}\\;\\frac{1}{2^{n}}\\sum_{z}\\Big(\\sum_{x}(-1)^{f(x)+x\\cdot z}\\Big)|z\\rangle\\end{aligned}$$'],
 ['Step 4 · Read off the all-zero string','For $z=0^{n}$ every dot product is $0$. A constant $f$ gives $2^{n}$ equal signs. A balanced one gives $2^{n-1}$ plus signs and $2^{n-1}$ minus signs, which cancel exactly. $$a_{0^{n}}=\\frac{1}{2^{n}}\\sum_{x}(-1)^{f(x)}=\\begin{cases}\\pm1&\\text{constant}\\\\0&\\text{balanced}\\end{cases}$$']]},

{t:'ex', hd:'Example 6.2 · Deutsch\u2013Jozsa on three qubits', rows:[
 ['Given','Deutsch\u2013Jozsa with $n=3$ and the balanced function $f(x)=x_{0}\\oplus x_{2}$.'],
 ['Find','Every output amplitude after the last layer, and the reading.'],
 ['Step 1 · Write f as a dot product','$s$ has a $1$ at each bit that $f$ uses: bits $0$ and $2$. $$f(x)=x_{0}\\oplus x_{2}=x\\cdot s,\\qquad s=101\\;\\;(\\text{order }q_{2}q_{1}q_{0})$$'],
 ['Step 2 · Write the amplitude of any z','Use Step 3 of the Deutsch\u2013Jozsa derivation above. Two dot products with the same $x$ add bit by bit: $x\\cdot s\\oplus x\\cdot z=x\\cdot(s\\oplus z)$. $$a_{z}=\\frac18\\sum_{x}(-1)^{x\\cdot s+x\\cdot z}=\\frac18\\sum_{x}(-1)^{x\\cdot(s\\oplus z)}$$'],
 ['Step 3 · Sum the signs','If $s\\oplus z$ has a $1$ in some bit, flipping that bit of $x$ flips the sign, so the eight terms cancel in pairs. $$\\begin{aligned}z=s:&\\quad s\\oplus z=000,\\ \\ a_{101}=\\tfrac88=1\\\\z\\ne s:&\\quad\\text{4 signs }+,\\ \\text{4 signs }-,\\ \\ a_{z}=0\\end{aligned}$$'],
 ['Check','Every shot reads $101$. The amplitude of $000$ is $0$, as a balanced function requires.'],
 ['Common error','Writing the bits left to right as $x_{0}x_{1}x_{2}$. The course writes $q_{2}q_{1}q_{0}$, so for $f=x_{0}\\oplus x_{1}$ the reading is $011$, not $110$.']]},

{t:'box', kind:'err', hd:'The promise is not decoration', html:'Drop it and the algorithm loses its one-query guarantee. For a function that is neither constant nor balanced the amplitude of $0^{n}$ is some number between $-1$ and $1$, so a reading of $0^{n}$ no longer proves the function constant. A reading of something else still proves it is not constant, since that amplitude is exactly zero for a constant $f$, but it no longer proves the function balanced. A function on four bits returning $1$ on six of its sixteen inputs gives an amplitude of $0.25$ and a probability of $0.0625$, and neither reading says which of the two promised classes the function is in, because it is in neither.'},

{t:'p', text:'What the separation is, stated carefully. A classical algorithm that must never be wrong has to keep asking until the answer is forced: in the worst case it sees $2^{n-1}$ equal values and still cannot tell, so it needs $2^{n-1}+1$ queries against the quantum circuit\u2019s one. That is a genuine exponential separation, and it is a separation between <b>exact</b> query complexities <b>under a promise</b>.'},

{t:'ex', hd:'Derivation 6.3 · the Deutsch–Jozsa separation', rows:[
 ['Step 1 · Find the exact count','A balanced $f$ has $2^{n-1}$ zeros. The first $2^{n-1}$ answers can all be $0$, and both a constant and a balanced $f$ still agree with them. One more query decides. $$2^{n-1}\\text{ equal answers fit both cases}\\;\\Longrightarrow\\;2^{n-1}+1\\text{ queries}$$'],
 ['Step 2 · Find the error of k random queries','Each query picks an input at random, independently. On a balanced $f$, each answer after the first agrees with the first with probability $\\tfrac12$. The tester says constant when all agree. A constant $f$ is never called balanced, so this is the only error. $$P(\\text{all }k\\text{ agree}\\mid\\text{balanced})=\\left(\\tfrac12\\right)^{k-1}$$'],
 ['Step 3 · Solve for k','Take $\\log_{2}$ of both sides. The bound does not contain $n$, which is why the randomised count does not grow. $$\\begin{aligned}2^{-(k-1)}\\le\\varepsilon\\;&\\Longrightarrow\\;k\\ge1+\\log_{2}\\frac{1}{\\varepsilon}\\\\\\varepsilon=10^{-6}:\\;&\\quad k\\ge20.93,\\ k=21\\end{aligned}$$']]},

{t:'ex', hd:'Example 6.3 · the gap collapses against a randomised algorithm', rows:[
 ['Given','A promised function on $n=10$ bits, so $1024$ inputs.'],
 ['Find','The exact classical count, the quantum count, and the count for an error probability below $10^{-6}$.'],
 ['Step 1 · Count exactly','Use Step 1 of the derivation above. $$2^{9}+1=513$$'],
 ['Step 2 · Count for the quantum circuit','One query, followed by a reading of $0^{n}$ or not, decides the question with certainty. $$1\\text{ query}$$'],
 ['Step 3 · Count for a randomised tester','$k$ random queries all agree on a balanced function with probability $2^{-(k-1)}$. Use Step 3 of the derivation above. $$2^{-20}\\approx9.5\\times10^{-7}<10^{-6}\\;\\Longrightarrow\\;k=21$$'],
 ['Check','Push $n$ to $30$. The exact count becomes $5.4\\times10^{8}$ and the randomised count is still $21$: the first grows and the second does not. The exponential separation is the distance to the first count only.'],
 ['Common error','Quoting the exponential separation against every classical method. The $513$ holds only for a tester that must never be wrong; allowing an error of $10^{-6}$ brings it down to $21$.']]},

/* ---- 6.4 ---- */
{t:'h2', num:'6.4', text:'The quantum Fourier transform'},

{t:'p', text:'On $n$ qubits there are $Q=2^{n}$ basis states, and the transform is defined on each of them. Every output amplitude has the same modulus $1/\\sqrt{Q}$; what carries the input is the <b>rate</b> at which the phase turns as the output index advances.'},

{t:'eqbox', cap:'the transform', tex:'F_{Q}\\,|x\\rangle = \\frac{1}{\\sqrt{Q}}\\sum_{k=0}^{Q-1} e^{2\\pi i\\,xk/Q}\\,|k\\rangle',
 after:'It is unitary, so it is a change of basis and nothing more: no information is created and none is destroyed, and the inverse takes the opposite sign in the exponent. On a general input it acts by linearity. The one input worth memorising is $F_{Q}|0\\rangle$, which is the uniform superposition because every phase is one \u2014 so the layer of Hadamards that starts every algorithm in this chapter <b>is</b> the transform of the all-zero state, and on one qubit the Hadamard is exactly $F_{2}$.'},

{t:'fig', svg:fourier, cap:'The eight amplitudes of the transform of the state three, drawn in the complex plane. All eight have the same length, and each step turns by $3\\times45^{\\circ}=135^{\\circ}$. Measuring at this point returns a uniformly random index, whatever the input was.'},

{t:'ex', hd:'Example 6.4 · the transform on two qubits', rows:[
 ['Given','$Q=4$ and the input $|1\\rangle$.'],
 ['Find','The four amplitudes of $F_{4}|1\\rangle$, for $k=0,1,2,3$.'],
 ['Step 1 · Find the turn per step','The input $x=1$ sets how far the phase turns from one output index to the next. $$\\frac{2\\pi x}{Q}=\\frac{2\\pi}{4}=\\frac{\\pi}{2},\\qquad e^{i\\pi/2}=i$$'],
 ['Step 2 · Write the amplitudes','$i^{2}=-1$ and $i^{3}=-i$. Every amplitude has modulus $\\tfrac12$, so the state is normalised: $4\\times\\tfrac14=1$. $$a_{k}=\\tfrac12\\,i^{k}:\\qquad F_{4}|1\\rangle=\\tfrac12\\big(|0\\rangle+i|1\\rangle-|2\\rangle-i|3\\rangle\\big)$$'],
 ['Step 3 · Check against the input 3','The inner product conjugates the first vector, and $\\overline{i^{k}}=(-i)^{k}$. A unitary maps orthogonal inputs to orthogonal outputs. $$\\begin{aligned}F_{4}|3\\rangle&=\\tfrac12\\big(1,-i,-1,i\\big)\\\\\\langle F_{4}1|F_{4}3\\rangle&=\\tfrac14\\sum_{k}(-i)^{k}(-i)^{k}=\\tfrac14(1-1+1-1)=0\\end{aligned}$$'],
 ['Check','$F_{4}|0\\rangle=\\tfrac12(1,1,1,1)$ and $F_{4}|2\\rangle=\\tfrac12(1,-1,1,-1)$ turn by $0$ and by a half turn per step. Each input sets its own rate of turning.'],
 ['Common error','Leaving out the conjugate in the check. Then the sum is $\\sum_{k}i^{k}(-i)^{k}=4$, which would say the two outputs are the same state.']]},

{t:'p', text:'The transform looks like a $Q\\times Q$ matrix and would take $Q^{2}$ multiplications to apply as one. It factors instead into a short circuit, because the phase separates into one factor per bit of the input. Each qubit gets one Hadamard and then one controlled rotation from every less significant qubit, with the rotation getting smaller as the control gets further away.'},

{t:'eqbox', cap:'the circuit, and its size', tex:['R_{k} = \\begin{bmatrix} 1 & 0 \\\\ 0 & e^{2\\pi i/2^{k}} \\end{bmatrix}', 'n \\text{ Hadamards} + \\tfrac12 n(n-1) \\text{ rotations} = \\tfrac12 n(n+1) \\text{ gates}'],
 after:'Ten qubits means fifty-five gates and five output swaps; the smallest rotation there is an angle of $2\\pi/1024$, about a third of a degree. Rotations below a threshold are usually dropped, which turns a hardware problem into a bounded algorithmic error and takes the gate count from $O(n^{2})$ to $O(n\\log n)$. That approximate transform is the standard choice in every resource estimate for factoring.'},

{t:'ex', hd:'Derivation 6.4 · the transform as a circuit', rows:[
 ['Step 1 · Write k in binary','The exponential of a sum is a product, one factor for each bit of $k$. $$\\begin{aligned}k&=\\sum_{j=0}^{n-1}k_{j}2^{j}\\\\e^{2\\pi i\\,xk/2^{n}}&=\\prod_{j=0}^{n-1}e^{2\\pi i\\,x\\,k_{j}2^{j}/2^{n}}\\end{aligned}$$'],
 ['Step 2 · Sum each bit on its own','Each $k_{j}$ is $0$ or $1$ on its own, so the sum over $k$ is a product of $n$ two-term sums. Factor $j$ sits on qubit $j$. $$F|x\\rangle=\\bigotimes_{j=n-1}^{0}\\frac{|0\\rangle+e^{2\\pi i\\,x/2^{n-j}}|1\\rangle}{\\sqrt2}$$'],
 ['Step 3 · Find which input bits enter','Write $x=\\sum_{m}x_{m}2^{m}$. Bits with $m\\ge n-j$ add whole turns. The half-turn bit is a Hadamard; each smaller bit is a controlled $R_{k}$ with $k=n-j-m$. $$\\begin{aligned}\\frac{x}{2^{n-j}}&=\\sum_{m}x_{m}\\,2^{m-(n-j)}\\\\m=n-1-j:&\\quad\\tfrac12\\\\\\text{smaller }m:&\\quad\\frac{1}{2^{\\,n-j-m}}\\end{aligned}$$'],
 ['Step 4 · Count the gates','Each factor needs one Hadamard and $n-1-j$ rotations. Factor $j$ lands on the wire of input bit $n-1-j$, so swaps restore the order. $$\\begin{aligned}\\sum_{j=0}^{n-1}\\big(1+(n-1-j)\\big)&=n+\\tfrac12n(n-1)=\\tfrac12n(n+1)\\\\n=3:&\\quad6\\end{aligned}$$']]},

{t:'fig', svg:qftcirc, cap:'Three qubits: three Hadamards, three controlled rotations and one swap. Six gates for a transform whose matrix has sixty-four entries.'},

{t:'box', kind:'err', hd:'The transform does not return a spectrum', html:'Hand it a state $\\sum_{x}a_{x}|x\\rangle$ and it produces $\\sum_{k}\\tilde a_{k}|k\\rangle$. It does not print the $Q$ numbers $\\tilde a_{k}$, and it cannot: the readout returns $n$ bits, so one run returns one index $k$ drawn with probability $|\\tilde a_{k}|^{2}$. It is useful only where the thing wanted can be inferred from samples of that distribution \u2014 a period, an order, an eigenphase. A classical fast Fourier transform takes a stored vector of $Q$ numbers and returns $Q$ numbers in about $Q\\log_{2}Q$ operations; the two solve different problems and their costs should not be compared as though they did not.'},

{t:'ex', hd:'Example 6.5 · the transform of a periodic input', rows:[
 ['Given','The input $\\tfrac{1}{\\sqrt2}\\big(|1\\rangle+|5\\rangle\\big)$ on $Q=8$.'],
 ['Find','The eight amplitudes after the transform, and the probability of each reading.'],
 ['Step 1 · Transform each term','The transform is linear: transform $|1\\rangle$ and $|5\\rangle$ on their own and add the results. $$\\tilde a_{k}=\\frac{1}{\\sqrt2}\\cdot\\frac{1}{\\sqrt8}\\Big(e^{2\\pi i\\,k/8}+e^{2\\pi i\\,5k/8}\\Big)$$'],
 ['Step 2 · Take out the common phase','$5k/8=k/8+k/2$, and $e^{i\\pi k}=(-1)^{k}$. Also $\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{1}{\\sqrt8}=\\tfrac14$. $$e^{2\\pi i\\,5k/8}=e^{2\\pi i\\,k/8}\\,e^{i\\pi k}\\;\\Longrightarrow\\;\\tilde a_{k}=\\tfrac14\\,e^{2\\pi i\\,k/8}\\big(1+(-1)^{k}\\big)$$'],
 ['Step 3 · Read the outcomes','For even $k$ the bracket is $2$, and for odd $k$ it is $0$. $$k\\text{ even}:\\ |\\tilde a_{k}|=\\tfrac12,\\ P=\\tfrac14;\\qquad k\\text{ odd}:\\ \\tilde a_{k}=0$$'],
 ['Check','The four even readings carry $4\\times\\tfrac14=1$. The two inputs are $4$ apart, so the input repeats with period $4$, and the weight sits on multiples of $8/4=2$. One run returns one of $0,2,4,6$, never the eight numbers.'],
 ['Common error','Adding the probabilities of the two inputs instead of their amplitudes. That gives $\\tfrac18$ for every $k$ and loses the cancellation the method relies on.']]},

/* ---- 6.5 ---- */
{t:'h2', num:'6.5', text:'Phase estimation'},

{t:'p', text:'One controlled $U$ put a phase onto one control qubit. Use $t$ control qubits, and let control $j$ apply $U$ raised to the power $2^{j}$, so that the phase it collects is doubled each time. When $2^{t}\\varphi$ is a whole number $m$, the counting register is then exactly $F|m\\rangle$, the state the Fourier transform produces from that number, so applying the <b>inverse</b> transform collapses the phase ramp onto the number that produced it.'},

{t:'eqbox', cap:'what the counting register holds before the inverse transform', tex:'\\frac{1}{\\sqrt{2^{t}}}\\sum_{k=0}^{2^{t}-1} e^{2\\pi i k\\varphi}\\,|k\\rangle',
 after:'Measuring the $t$ qubits gives an integer $y$, and $y/2^{t}$ estimates $\\varphi$. The powers are powers of two because a $t$-bit binary fraction is $\\varphi \\approx 0.b_{1}b_{2}\\ldots b_{t}$ and multiplying by $2^{j}$ shifts the binary point $j$ places: the control that applies $U^{2^{j}}$ is reading one bit of the answer. The circuit is a binary expansion written in phases, and the inverse transform is the machine that reads a binary expansion out of phases.'},

{t:'ex', hd:'Derivation 6.5 · the counting register', rows:[
 ['Step 1 · Take one control at a time','Applying $U$ $2^{j}$ times multiplies the eigenvalue by itself $2^{j}$ times. Kickback puts that phase on control $j$, and $|u\\rangle$ is not changed. $$\\begin{aligned}U^{2^{j}}|u\\rangle&=e^{2\\pi i\\,2^{j}\\varphi}|u\\rangle\\\\\\text{control }j:&\\quad\\frac{|0\\rangle+e^{2\\pi i\\,2^{j}\\varphi}|1\\rangle}{\\sqrt2}\\end{aligned}$$'],
 ['Step 2 · Put all t controls together','Multiply out the product with $k=\\sum_{j}k_{j}2^{j}$. The phases of the chosen terms multiply into $e^{2\\pi i\\varphi\\sum_{j}k_{j}2^{j}}=e^{2\\pi ik\\varphi}$. $$\\begin{aligned}&\\bigotimes_{j=t-1}^{0}\\frac{|0\\rangle+e^{2\\pi i\\,2^{j}\\varphi}|1\\rangle}{\\sqrt2}\\\\&=\\frac{1}{2^{t/2}}\\sum_{k=0}^{2^{t}-1}e^{2\\pi i\\,k\\varphi}|k\\rangle\\end{aligned}$$'],
 ['Step 3 · Compare with the transform','The transform of $|m\\rangle$ with $Q=2^{t}$ has the phase $2\\pi mk/2^{t}=2\\pi k\\varphi$, so it is the same state. Undoing the transform returns the number $m$. $$\\begin{aligned}\\varphi=\\frac{m}{2^{t}}:\\quad\\frac{1}{2^{t/2}}\\sum_{k}e^{2\\pi i\\,mk/2^{t}}|k\\rangle&=F|m\\rangle\\\\F^{-1}\\text{ returns }&|m\\rangle\\end{aligned}$$']]},

{t:'fig', svg:qpecirc, cap:'Three counting qubits, three controlled powers and the inverse transform. The eigenstate on the bottom wire is unchanged from beginning to end.'},

{t:'p', text:'Take first the case where the phase happens to be a $t$-bit binary fraction, $\\varphi = m/2^{t}$. Then the counting register holds exactly the transform of $|m\\rangle$, the inverse transform returns $|m\\rangle$, and the other $2^{t}-1$ outcomes have amplitude exactly zero. It is worth seeing why: the amplitude of outcome $y$ is a geometric sum, and away from $y=m$ its terms are $2^{t}$ unit vectors that go evenly round the circle, some directions repeated, and they add to nothing. That is the cancellation of section 6.2, complete rather than approximate \u2014 and it is the special case, because almost every real number is not a $t$-bit fraction.'},

{t:'ex', hd:'Derivation 6.5 · exact phase estimation', rows:[
 ['Step 1 · Write the amplitude of a reading','The inverse transform has the conjugate phase $e^{-2\\pi iky/2^{t}}$. Collect the two phases of each term into one power of $\\omega$. $$\\begin{aligned}a_{y}&=\\frac{1}{2^{t}}\\sum_{k=0}^{2^{t}-1}e^{2\\pi i\\,k\\varphi}e^{-2\\pi i\\,ky/2^{t}}=\\frac{1}{2^{t}}\\sum_{k=0}^{2^{t}-1}\\omega^{k}\\\\\\omega&=e^{2\\pi i\\delta},\\qquad\\delta=\\varphi-\\frac{y}{2^{t}}\\end{aligned}$$'],
 ['Step 2 · Sum the geometric series','Multiply the sum by $1-\\omega$: every term cancels except the first and the last. $$\\sum_{k=0}^{2^{t}-1}\\omega^{k}=\\frac{1-\\omega^{2^{t}}}{1-\\omega}\\qquad(\\omega\\ne1)$$'],
 ['Step 3 · Put in an exact phase','For $y\\ne m$, $2^{t}\\delta=m-y$ is a whole number that is not zero. So $\\omega\\ne1$ while $\\omega^{2^{t}}=1$, and the numerator vanishes. $$\\begin{aligned}\\varphi=\\tfrac{m}{2^{t}},\\ y=m:&\\quad\\omega=1,\\ a_{m}=\\tfrac{2^{t}}{2^{t}}=1\\\\y\\ne m:&\\quad\\omega^{2^{t}}=e^{2\\pi i(m-y)}=1,\\ a_{y}=0\\end{aligned}$$'],
 ['Check','With $t=3$ and $\\varphi=3/8$, the reading $3$ has probability one and the other seven readings have probability exactly zero.']]},

{t:'eqbox', cap:'the general case', tex:'P(y) = \\frac{1}{2^{2t}}\\left|\\frac{\\sin\\!\\big(\\pi\\,2^{t}\\delta\\big)}{\\sin(\\pi\\delta)}\\right|^{2}, \\qquad \\delta = \\varphi - \\frac{y}{2^{t}}',
 after:'At $\\delta=0$ the ratio reads $0/0$; there $P(y)=1$, the exact case above. Two guarantees follow and both are worth remembering: the single nearest outcome carries at least $4/\\pi^{2}\\approx0.405$, and the two nearest together at least $8/\\pi^{2}\\approx0.811$. Neither floor moves as the register grows. To get $n$ correct bits with failure probability at most $\\varepsilon$, take $t = n + \\lceil \\log_{2}(2 + 1/2\\varepsilon) \\rceil$ counting qubits: the extra qubits are cheap, since halving the failure probability adds about one, while accuracy is expensive, because each extra bit of $n$ doubles the applications of $U$.'},

{t:'ex', hd:'Derivation 6.5 · the floor on the nearest reading', rows:[
 ['Step 1 · Take the modulus of the sum','Start from the geometric sum of the exact case. Use $|1-e^{i\\alpha}|=2|\\sin(\\alpha/2)|$ in the numerator and in the denominator. $$\\begin{aligned}|a_{y}|&=\\frac{1}{2^{t}}\\left|\\frac{1-e^{2\\pi i\\,2^{t}\\delta}}{1-e^{2\\pi i\\delta}}\\right|\\\\&=\\frac{\\left|\\sin\\!\\big(\\pi\\,2^{t}\\delta\\big)\\right|}{2^{t}\\left|\\sin(\\pi\\delta)\\right|}\\end{aligned}$$'],
 ['Step 2 · Choose the nearest reading','The readings are whole numbers one step apart, taken around a circle, so $2^{t}$ is the same reading as $0$. A whole turn added to $\\delta$ does not change $|a_{y}|$, so $\\delta$ is measured to the nearest reading on that circle. $$\\begin{aligned}\\tilde y&=\\operatorname{round}\\big(2^{t}\\varphi\\big),\\quad y=\\tilde y\\bmod2^{t},\\quad\\delta=\\varphi-\\frac{\\tilde y}{2^{t}}\\\\\\left|2^{t}\\delta\\right|&\\le\\tfrac12\\end{aligned}$$'],
 ['Step 3 · Bound the two sines','On $[0,\\tfrac12]$ the curve $\\sin\\pi u$ lies above its chord $2u$. For $v\\ge0$, $-v\\le\\sin v\\le v$, and the sine is odd, so $|\\sin v|\\le|v|$ for every $v$. $$|\\sin\\pi u|\\ge2|u|\\ \\ \\text{for }|u|\\le\\tfrac12,\\qquad|\\sin\\pi\\delta|\\le\\pi|\\delta|$$'],
 ['Step 4 · Combine','If $\\delta=0$ the phase is exact and $P(y)=1$. Otherwise use the first bound with $u=2^{t}\\delta$ in the numerator and the second in the denominator. Then $|\\delta|$ and $2^{t}$ cancel, and the bound holds for every $t$. $$\\begin{aligned}|a_{y}|&\\ge\\frac{2\\cdot2^{t}|\\delta|}{2^{t}\\,\\pi|\\delta|}=\\frac{2}{\\pi}\\\\P(y)&\\ge\\frac{4}{\\pi^{2}}\\approx0.405\\end{aligned}$$']]},

{t:'fig', svg:qpedist, cap:'The same phase read with three counting qubits and with six. The peak sharpens onto a finer grid and the tails shrink, and at no register size does one outcome carry all the probability.'},

{t:'ex', hd:'Example 6.6 · a phase that fits nothing', rows:[
 ['Given','$\\varphi = 0.3$ and $t=3$, so $2^{t}\\varphi = 2.4$.'],
 ['Find','The two most likely readings and their probabilities.'],
 ['Step 1 · Find where the peak sits','The two nearest readings are $2$ and $3$. Each $\\delta$ is the signed difference between the phase and that reading, in turns. $$\\begin{aligned}2^{t}\\varphi&=8\\times0.3=2.4\\\\\\delta_{2}&=0.3-\\tfrac28=0.05\\\\\\delta_{3}&=0.3-\\tfrac38=-0.075\\end{aligned}$$'],
 ['Step 2 · Compute the reading 2','Put $2^{t}\\delta=0.4$ and $\\delta=0.05$ into the formula of the general case, then square. $$\\begin{aligned}P(2)&=\\frac{1}{64}\\left(\\frac{\\sin(0.4\\pi)}{\\sin(0.05\\pi)}\\right)^{2}\\approx\\frac{1}{64}\\left(\\frac{0.9511}{0.1564}\\right)^{2}\\\\&\\approx\\frac{36.96}{64}\\approx0.578\\end{aligned}$$'],
 ['Step 3 · Compute the reading 3','$\\sin0.6\\pi=\\sin0.4\\pi$, so only the denominator changes. $$P(3)=\\frac{1}{64}\\left(\\frac{\\sin(0.6\\pi)}{\\sin(0.075\\pi)}\\right)^{2}\\approx\\frac{1}{64}\\left(\\frac{0.9511}{0.2334}\\right)^{2}\\approx0.259$$'],
 ['Check','Together $0.837$, above the guaranteed $8/\\pi^{2}\\approx0.811$ as it must be. The remaining $0.163$ is spread over the other six outcomes, and a run that lands there returns a badly wrong phase with no warning attached.'],
 ['Common error','Rounding $2.4$ to $2$ and treating the reading as certain. A phase that is not a three-bit fraction always spreads, and here about one run in six lands on neither neighbour.']]},

{t:'p', text:'Now add up what the circuit asks for. The inverse transform is $\\tfrac12 t(t+1)$ gates. The controlled powers are $U$ applied $1+2+\\cdots+2^{t-1} = 2^{t}-1$ times, which is exponential in the register size and has to be: reading $t$ bits of a phase means evolving for a time proportional to $2^{t}$, however the circuit is arranged. At ten counting qubits that is $1023$ applications against $55$ gates, and at a $U$ costing $500$ gates the transform is about one part in ten thousand of the circuit.'},

{t:'box', kind:'warn', hd:'Efficient only when the powers can be built directly', html:'Phase estimation is efficient when $U^{2^{j}}$ can be built in a circuit of size polynomial in $j$, rather than by repeating $U$ that many times. Order finding can do it, because squaring a modular multiplier is another modular multiplier. For an arbitrary $U$ it cannot be done, and calling the inverse transform efficient does not make the algorithm efficient. Replacing the counting register by one qubit measured and reused, with the earlier results fed forward, saves $t-1$ qubits and saves nothing at all in the controlled evolution.'},

{t:'p', text:'One application closes a hole chapter 5 left open. The best number of Grover iterations needs the number of marked candidates, which is usually exactly what is not known. The Grover step is a rotation of a plane by $2\\theta$ and a rotation of a plane has eigenvalues $e^{\\pm2i\\theta}$, so it is a unitary with the wanted number in its eigenphase. Estimating $\\theta$ gives $M = N\\sin^{2}\\theta$, and the register does not even need an eigenstate: the uniform superposition is a combination of the two eigenvectors, and $\\pm\\theta$ give the same $\\sin^{2}\\theta$. The counting costs about $\\sqrt{N}$ applications itself, so counting first and searching after is still a square-root method overall.'},

{t:'ex', hd:'Example 6.7 · counting, then searching', rows:[
 ['Given','$N=2048$ candidates, and counting returns the angle $\\theta\\approx7.2^{\\circ}$.'],
 ['Find','The number of marked items, and the number of Grover iterations the search should run.'],
 ['Step 1 · Find the marked count','$M$ is a whole number, so round the estimate. $$M=N\\sin^{2}\\theta\\approx2048\\times0.01571\\approx32.2\\;\\to\\;M=32$$'],
 ['Step 2 · Recompute the angle from the whole number','From here on the example assumes that the rounded estimate is the true count. $$\\theta=\\arcsin\\sqrt{M/N}=\\arcsin\\sqrt{32/2048}=\\arcsin0.125\\approx7.18^{\\circ}$$'],
 ['Step 3 · Find the iterations','Use the exact angle, with $\\pi/4$ written as $90^{\\circ}/2$. After $r$ iterations the angle from the unmarked direction is $(2r+1)\\theta$. $$\\begin{aligned}r_{*}&=\\frac{90^{\\circ}}{2\\theta}-\\tfrac12\\approx\\frac{90^{\\circ}}{14.36^{\\circ}}-\\tfrac12\\approx5.77\\;\\to\\;6\\\\P(6)&=\\sin^{2}(13\\theta)\\approx\\sin^{2}93.3^{\\circ}\\approx0.997\\end{aligned}$$'],
 ['Check','Six iterations turn the state $3.3^{\\circ}$ past the right angle, and the success probability is still $0.997$.'],
 ['Common error','Using the count for one marked item, $\\tfrac{\\pi}{4}\\sqrt{2048}\\approx36$ iterations. With $32$ marked items that turns the state far past the target.']]},

/* ---- 6.6 ---- */
{t:'h2', num:'6.6', text:'Order finding'},

{t:'p', text:'Fix a composite $N$ and a number $a$ with no factor in common with it. The <b>order</b> of $a$ modulo $N$ is the smallest positive $r$ with $a^{r}\\equiv1$. Because $a$ and $N$ share no factor, multiplying by $a$ is a permutation of $0,1,\\ldots,N-1$ \u2014 nothing is lost and nothing collides \u2014 and a permutation is a unitary, so it is a legal gate. The work register holds $m$ qubits with $2^{m}\\ge N$, and the basis states from $N$ to $2^{m}-1$ are completed as any permutation, usually the identity.'},

{t:'eqbox', cap:'the multiplier, and what its eigenphases carry', tex:['U_{a}\\,|y\\rangle = |\\,a\\,y \\bmod N\\,\\rangle', 'U_{a}\\,|u_{s}\\rangle = e^{2\\pi i s/r}\\,|u_{s}\\rangle, \\qquad |u_{s}\\rangle = \\frac{1}{\\sqrt r}\\sum_{k=0}^{r-1} e^{-2\\pi i sk/r}\\,|a^{k} \\bmod N\\rangle'],
 after:'The order sits in the denominators of the eigenphases, and phase estimation reads eigenphases: that is the whole reduction. One obstacle remains \u2014 preparing $|u_{s}\\rangle$ needs $r$, which is what is being looked for \u2014 and the way round it is that the $r$ eigenvectors add up to something trivial. Since $r^{-1/2}\\sum_{s}|u_{s}\\rangle = |1\\rangle$, starting the work register in the state one costs a single gate, and the circuit then samples one eigenphase $s/r$ with $s$ uniform on $0,\\ldots,r-1$. The limitation of section 6.2 has become the preparation.'},

{t:'ex', hd:'Derivation 6.6 · the eigenphases of modular multiplication', rows:[
 ['Step 1 · Apply the multiplication','$U_{a}$ multiplies each state of the cycle by $a$, so it moves every term one place along the cycle. $$U_{a}|u_{s}\\rangle=\\frac{1}{\\sqrt r}\\sum_{k=0}^{r-1}e^{-2\\pi i\\,sk/r}\\,|a^{k+1}\\bmod N\\rangle$$'],
 ['Step 2 · Shift the index','Put $k\'=k+1$. The term $k\'=r$ is the same state as $k\'=0$, because $a^{r}\\equiv1$, and its phase agrees since $e^{-2\\pi is}=1$. The factor $e^{2\\pi is/r}$ comes out of every term. $$\\begin{aligned}U_{a}|u_{s}\\rangle&=\\frac{1}{\\sqrt r}\\sum_{k\'=0}^{r-1}e^{-2\\pi i\\,s(k\'-1)/r}\\,|a^{k\'}\\bmod N\\rangle\\\\&=e^{2\\pi i\\,s/r}\\,|u_{s}\\rangle\\end{aligned}$$'],
 ['Step 3 · Add the eigenvectors in an equal superposition','Swap the two sums. The inner sum is $r$ when $k=0$ and $0$ otherwise, because $r$ points evenly spaced on a circle add to zero. Only $|a^{0}\\rangle=|1\\rangle$ is left. $$\\begin{aligned}\\frac{1}{\\sqrt r}\\sum_{s=0}^{r-1}|u_{s}\\rangle&=\\frac1r\\sum_{k=0}^{r-1}\\Big(\\sum_{s=0}^{r-1}e^{-2\\pi i\\,sk/r}\\Big)|a^{k}\\bmod N\\rangle\\\\&=|1\\rangle\\end{aligned}$$'],
 ['Check','For $a=2$ and $N=15$ the order is $4$, and the four eigenphases are $0$, $\\tfrac14$, $\\tfrac12$ and $\\tfrac34$.']]},

{t:'fig', svg:orderfig, cap:'Powers of two modulo fifteen. The sequence returns to one after four steps and then repeats forever, so the order is four. Finding this length is the only quantum step in factoring.'},

{t:'p', text:'Phase estimation needs $U_{a}^{2^{j}}$ for every counting qubit, and applying $U_{a}$ that many times would be exponential. It is not done that way: squaring the number instead of repeating the gate gives $U_{a}^{2^{j}} = U_{a^{2^{j}} \\bmod N}$, and the constant $a^{2^{j}} \\bmod N$ is computed classically before the circuit is built. Each counting qubit therefore controls one modular multiplication by a precomputed constant, and the whole middle of the circuit is a reversible modular exponentiation.'},

{t:'fig', svg:costfig, cap:'The two parts of the circuit against the size of the number being factored. A reversible multiplier on $L$-bit numbers costs about $L^{2}$ gates and there are about $2L$ of them, so the arithmetic is order $L^{3}$ where the transform is order $L^{2}$.'},

{t:'box', kind:'err', hd:'"Shor\u2019s algorithm is the quantum Fourier transform" is the wrong summary', html:'At two thousand bits the arithmetic is about two thousand times the transform. What makes the algorithm work is that modular exponentiation can be done coherently and reversibly, so the phase information survives it; what makes it expensive is that the same modular exponentiation has to be done coherently and reversibly. Chapter 4\u2019s ancillas and uncomputing are where that cost comes from.'},

{t:'p', text:'The measurement returns an integer $y$, and $y/Q$ is close to some $s/r$ \u2014 but in general it does not equal it, because $r$ is usually not a power of two. When $r$ is a power of two, as for $a=2$ and $N=15$ with $r=4$, a reading can equal $s/r$ exactly. What is needed is a way to find a fraction with a small denominator near a given number, and that is an old classical algorithm: repeatedly take the whole part and invert the remainder. The fractions this builds, the <b>convergents</b>, are the best approximations with small denominators, and the one wanted is the last whose denominator is below $N$.'},

{t:'eqbox', cap:'why the reading is enough', tex:'\\left| \\frac{y}{Q} - \\frac{s}{r} \\right| \\le \\frac{1}{2Q}, \\qquad Q > N^{2} \\;\\Longrightarrow\\; \\frac{s}{r} \\text{ is the only such fraction}',
 after:'The uniqueness needs $Q>N^{2}$, so the counting register carries about $2L$ qubits for an $L$-bit $N$. That is not a detail: it doubles the counting register and doubles the number of controlled modular multiplications, and it is where the qubit counts in published resource estimates come from. The candidate is then confirmed by computing $a^{r} \\bmod N$ once, which is fast, and rejected if the answer is not one.'},

{t:'ex', hd:'Example 6.8 · one reading, one order', rows:[
 ['Given','$N=21$, $a=2$, $t=9$ so $Q=512$, and a reading of $y=427$.'],
 ['Find','The order.'],
 ['Step 1 · Expand the fraction','$427/512\\approx0.833984$. Take the whole part, invert the remainder, repeat. These are the division steps of Euclid’s algorithm on $427$ and $512$. $$\\begin{aligned}512&=1\\cdot427+85,&427&=5\\cdot85+2\\\\85&=42\\cdot2+1,&2&=2\\cdot1\\end{aligned}$$ $$\\frac{427}{512}=[0;1,5,42,2]$$'],
 ['Step 2 · List the convergents','Each convergent is the fraction cut off after one more term. Keep the last one whose denominator is below $N=21$. $$\\tfrac01,\\ \\tfrac11,\\ \\tfrac56,\\ \\tfrac{211}{253},\\ \\tfrac{427}{512}\\;\\Longrightarrow\\;r=6\\text{ is the candidate}$$'],
 ['Step 3 · Confirm the candidate','No proper divisor of $6$ gives $1$, so the order is exactly $6$. $$2^{6}=64=3\\cdot21+1\\equiv1,\\qquad2^{1}\\equiv2,\\ 2^{2}\\equiv4,\\ 2^{3}\\equiv8$$'],
 ['Check','The true fraction is $5/6\\approx0.833333$, and the reading missed it by $0.00065$ — below $\\tfrac{1}{2Q}\\approx0.00098$, exactly as the bound promises. The reading was never exact and did not need to be.'],
 ['Common error','Stopping at the first small denominator. $\\tfrac11$ comes before $\\tfrac56$, and $2^{1}=2\\not\\equiv1$. Keep going while the denominator stays below $N$.']]},

{t:'p', text:'A run can fail in four ways, and all four are detected by arithmetic that costs nothing. The measurement can land on $s=0$, which says nothing about $r$. The values $s$ and $r$ can share a factor, so the convergent is a proper divisor of $r$ and the check fails. The order can turn out odd, so there is no square root to take. And $a^{r/2}$ can be $-1$ modulo $N$, in which case both greatest common divisors come out trivial. The first two are repaired by running the circuit again; the last two by choosing a different $a$.'},

{t:'box', kind:'ok', hd:'A failure that announces itself is not a real problem', html:'For $N=pq$ the probability that the order is even and its half power is not $-1$ is at least a half, so a constant number of attempts suffices and the repetition costs a factor rather than an exponent. What makes this tolerable is that success is <b>checkable</b>: multiply the candidate factors and see whether they give $N$. Compare Deutsch\u2013Jozsa or Grover, where a wrong answer looks exactly like a right one and the confidence has to come from the analysis instead.'},

/* ---- 6.7 ---- */
{t:'h2', num:'6.7', text:'Factoring and period finding'},

{t:'p', text:'The reduction from factoring to order finding is a page of school algebra. Suppose the order $r$ of $a$ is even. Then $a^{r}-1 \\equiv 0$, so the product of $a^{r/2}-1$ and $a^{r/2}+1$ is divisible by $N$ \u2014 and provided $a^{r/2}\\not\\equiv\\pm1$, neither factor is divisible by $N$ on its own. The prime factors of $N$ must therefore be split between the two.'},

{t:'eqbox', cap:'the factors, from the order', tex:'\\gcd\\big(a^{r/2}-1,\\,N\\big) \\quad\\text{and}\\quad \\gcd\\big(a^{r/2}+1,\\,N\\big)',
 after:'Euclid\u2019s algorithm finds a greatest common divisor in about $\\log N$ steps and it is the cheapest thing in the whole procedure. The algebra above turns "the number $N$ is a product" into "these two specific numbers share a factor with $N$", and the second question is easy. The quantum step exists only to supply the exponent that makes the algebra apply.'},

{t:'ex', hd:'Derivation 6.7 · why the gcd gives a factor', rows:[
 ['Step 1 · Write a difference of squares','This needs $r$ even, so that $a^{r/2}$ is a whole number. $N$ divides the product. $$\\begin{aligned}&a^{r}\\equiv1\\;\\Longrightarrow\\\\&\\big(a^{r/2}-1\\big)\\big(a^{r/2}+1\\big)=a^{r}-1\\equiv0\\pmod N\\end{aligned}$$'],
 ['Step 2 · Show that N divides neither factor','If $a^{r/2}\\equiv1$, the order would be $r/2$ or less. The second line is the case the procedure has to exclude by checking. $$\\begin{aligned}a^{r/2}-1\\not\\equiv0:&\\quad r\\text{ is the smallest order}\\\\a^{r/2}+1\\not\\equiv0:&\\quad\\text{the condition }a^{r/2}\\not\\equiv-1\\end{aligned}$$'],
 ['Step 3 · Conclude that the gcd is a proper factor','It is less than $N$ because $N$ does not divide $a^{r/2}-1$. If it were $1$, $N$ would share nothing with $a^{r/2}-1$, so $N$ would divide $a^{r/2}+1$, which Step 2 excludes. The same holds for $a^{r/2}+1$. $$1<\\gcd\\big(a^{r/2}-1,\\,N\\big)<N$$']]},

{t:'fig', svg:workflow, cap:'The five steps, with the quantum one marked. Four of them run on a laptop in microseconds; the whole cost of the algorithm is inside the one box that does not.'},

{t:'ex', hd:'Example 6.9 · factoring 35', rows:[
 ['Given','$N=35$, $a=2$, and the circuit returns the order $r=12$.'],
 ['Find','The factors the procedure returns.'],
 ['Step 1 · Make the first checks','A shared factor would end the work at once. An even order lets the half power be formed. $$\\gcd(2,35)=1,\\qquad r=12\\text{ is even}$$'],
 ['Step 2 · Form the half power','Reduce modulo $35$ before the check. The result is neither $1$ nor $34$, so both gcds will be proper. $$2^{6}=64=1\\cdot35+29\\equiv29,\\qquad29\\not\\equiv\\pm1\\ \\ (-1\\equiv34)$$'],
 ['Step 3 · Take two gcds','Run Euclid’s algorithm, a few lines each. $$\\begin{aligned}\\gcd(28,35):&\\quad35=1\\cdot28+7,\\ 28=4\\cdot7\\;\\Rightarrow\\;7\\\\\\gcd(30,35):&\\quad35=1\\cdot30+5,\\ 30=6\\cdot5\\;\\Rightarrow\\;5\\end{aligned}$$'],
 ['Check','$5\\times7=35$.'],
 ['Common error','Using the full power $2^{12}$ instead of the half power. $2^{12}-1=4095=117\\times35$, so its gcd with $35$ is $35$ and gives nothing.']]},

{t:'ex', hd:'Example 6.10 · fifteen, and the base that fails', rows:[
 ['Given','$N=15$ with $a=2$, and then the same $N$ with $a=14$.'],
 ['Find','The factors in each case.'],
 ['Step 1 · Find the order of 2','List the powers of $2$ modulo fifteen until one returns. $$2^{0},2^{1},2^{2},2^{3},2^{4}\\equiv1,2,4,8,1\\;\\Longrightarrow\\;r=4$$'],
 ['Step 2 · Take the two gcds for a = 2','The order is even, and $2^{2}=4$ is not $-1$ modulo fifteen. $$\\gcd(4-1,15)=\\gcd(3,15)=3,\\qquad\\gcd(4+1,15)=\\gcd(5,15)=5$$'],
 ['Step 3 · Try a = 14','The order is even, but the half power is $-1$, so both divisors come out trivial. $$14^{2}=196=13\\times15+1\\;\\Longrightarrow\\;r=2,\\qquad14\\equiv-1$$'],
 ['Check','$3\\times5=15$. And $a=14$ is not a rare accident: of the eight numbers below fifteen coprime to it, two are useless — one because its order is odd and one for the reason above — so the procedure has to be ready to discard a base and pick another.'],
 ['Common error','Taking $\\gcd(14-1,15)=1$ and $\\gcd(14+1,15)=15$ as an answer. Both are trivial, and the base has to be replaced.']]},

{t:'box', kind:'warn', hd:'What a small demonstration shows', html:'Fifteen has been factored on hardware many times, and the circuits used are almost always simplified using knowledge of the answer: a multiplier built for a known order is not the general circuit. A demonstration at this size shows that the pieces fit together. It is not evidence about what a large number would cost, and the difference between the two is about ten orders of magnitude.'},

{t:'p', text:'RSA publishes a modulus $N=pq$ and keeps the factorisation secret; anyone who can factor $N$ has the private key. Diffie\u2013Hellman and elliptic-curve schemes rest on the discrete logarithm, which the same machinery solves. Symmetric ciphers and hash functions are in a different position: the best known quantum attack is Grover, a square root, and doubling the key length, or for a hash function the output length, restores the margin. Their security was never a proof in either case \u2014 it is the absence of a known efficient attack at the sizes in use, and that is what changed when the attack became known and only the machine was missing.'},

{t:'box', kind:'err', hd:'The migration deadline is set by the data, not by the machine', html:'Traffic can be recorded today at negligible cost and decrypted whenever a capable machine exists. So the question for any particular secret is how long it has to hold, and a secret that must last twenty years is already exposed. A <b>post-quantum</b> scheme is a classical algorithm \u2014 it runs on ordinary computers \u2014 chosen because it rests on a problem for which no efficient quantum attack is known. It is not quantum cryptography, which is a different subject about distributing keys over physical channels.'},

/* ---- 6.7, continued ---- */
{t:'h3', text:'The Shor speedup'},

{t:'p', text:'Chapter 5 said a resource claim names five things. Written out for factoring, two of the five carry almost all the weight.'},

{t:'fig', svg:claim, cap:'The claim against the five. The two in the error tone are the ones usually left unstated, and they are the ones that decide whether any of this happens on a real machine.'},

{t:'ul', items:[
 '<b>Hardware model.</b> The logical circuit is about $L^{3}$ gates, but every logical qubit is a code block of many physical qubits, and every logical gate needs rounds of error correction. Published estimates for a two-thousand-bit modulus run to millions of physical qubits and hours of running time.',
 '<b>Baseline.</b> The general number field sieve takes about $e^{c\\,L^{1/3}(\\log L)^{2/3}}$ operations, which is subexponential and not exponential. So the gap is superpolynomial rather than exponential, and it is a gap against the best <b>known</b> classical algorithm.']},

{t:'box', kind:'ok', hd:'What the result does say, stated fairly', html:'On an ideal fault-tolerant quantum computer, factoring takes a number of operations polynomial in the bit length, where every known classical method takes subexponentially many. That is a genuine and important separation and the strongest known statement of its kind. It is a statement about two algorithms, not about the difficulty of the problem: no theorem says factoring is hard, and a fast classical factoring algorithm would remove the separation without making any of the quantum mechanics wrong.'},

{t:'p', text:'One last placing. Nothing in the order-finding circuit used the fact that the operation was multiplication; it used that some function repeats, with distinct values within one period. Given a circuit for such a function, the same construction returns the period. Order finding is the case $f(x)=a^{x}\\bmod N$, the discrete logarithm is another case, and all of them are instances of one statement about hidden structure in a commutative group. That is where nearly all the known superpolynomial quantum speedups live. Grover is the conspicuous exception, and it is an exception because unstructured search has no such structure to find \u2014 which is exactly why its saving is only a square root.'},

/* ---- 6.8 ---- */
{t:'h2', num:'6.8', text:'Summary'},

{t:'ul', items:[
 'Phase kickback is the one mechanism: $U_{f}|x\\rangle|{-}\\rangle=(-1)^{f(x)}|x\\rangle|{-}\\rangle$, and with any unitary, a controlled $U$ acting on one of its eigenstates puts $e^{2\\pi i\\varphi}$ on the control.',
 'A superposition costs one layer of Hadamards and buys nothing on its own. Every gain comes from making the unwanted amplitudes cancel before the measurement.',
 'Deutsch\u2013Jozsa: the amplitude of $0^{n}$ is $2^{-n}\\sum_{x}(-1)^{f(x)}$, which is $\\pm1$ for a constant function and exactly $0$ for a balanced one. One query against $2^{n-1}+1$ exact classical queries, and against about $21$ randomised ones for an error below $10^{-6}$, whatever $n$ is.',
 'The transform $F_{Q}|x\\rangle = Q^{-1/2}\\sum_{k}e^{2\\pi ixk/Q}|k\\rangle$ costs $\\tfrac12 n(n+1)$ gates and returns one index, never a spectrum.',
 'Phase estimation costs $2^{t}-1$ applications of $U$ against $\\tfrac12 t(t+1)$ gates in the inverse transform. A phase that is a $t$-bit fraction is read with certainty; otherwise the two nearest readings carry at least $8/\\pi^{2}$, and $t = n + \\lceil\\log_{2}(2+1/2\\varepsilon)\\rceil$ buys $n$ bits at confidence $1-\\varepsilon$.',
 'Order finding: $U_{a}|y\\rangle=|ay \\bmod N\\rangle$ has eigenphases $s/r$, and the state one is the equal superposition of the eigenstates $|u_{s}\\rangle$. Continued fractions recover $r$ from a reading, one modular exponentiation confirms it, and $\\gcd(a^{r/2}\\pm1,N)$ gives the factors.',
 'Modular exponentiation is order $L^{3}$ and the transform is order $L^{2}$, so the arithmetic is the algorithm\u2019s cost. Everything around order finding \u2014 the base, the continued fractions, the checks, the repeats \u2014 is classical.']},

{t:'box', kind:'err', hd:'Four errors that cost a whole question', html:'Calling a query count a runtime. Quoting the Deutsch\u2013Jozsa separation without the words "exact" and "promised". Saying that the Fourier transform returns the spectrum. And treating the classical work around order finding as the expensive part of factoring.'},

{t:'box', kind:'ok', hd:'Where this leaves the three sentences of chapter 0', html:'The state is large and the readout is small: every algorithm here reads $n$ bits and had to make everything else cancel first. A relative phase is everything: kickback writes the answer as one and the transform reads it back. And a resource claim names five things: written out in full, Deutsch\u2013Jozsa is a promise problem, Grover is quadratic, and Shor is a gap against one classical algorithm rather than against a proof.'}

];
})();
