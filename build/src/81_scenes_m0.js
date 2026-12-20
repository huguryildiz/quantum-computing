/* ==========================================================================
   Module 0 — The frame of the course.

   It carries no examinable method and therefore no question section: nothing
   here is on a paper, and everything here is needed to read the rest.

   The module has one job that the rest of the course cannot do for itself. A
   student arrives having been told that a quantum computer tries every answer
   at once, and every later scene is harder to read while that sentence is
   still believed. So the frame states the honest version early: the state
   space is large, only one string of it is ever read out, and the whole art is
   arranging the phases so that the string which is read is the one that was
   wanted.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;

/* The six modules on a circle around the question they all answer. A list
   would say the same thing and would imply an order the course does not quite
   have — modules 1 to 4 build one object in four passes, and the ring shows
   that better than a column of numbers. */
function figMap(){
  const R = 0.95;
  /* The ring is drawn inside a wider frame than the circle needs, because the
     labels beside it are the chapter titles rather than short tags. Each title
     is centred over its point rather than run outwards from it: centred, a
     title spends half its width on each side, so a font that measures wider
     than this one does cannot push it off the frame. */
  const a = P.Axes({w:570,h:416,xr:[-2.24,2.24],yr:[-1.6,1.6],
    pad:{l:12,r:12,t:12,b:12}, xticksOverride:[], yticksOverride:[],
    grid:false, zeroAxes:false, arrows:false});
  const items = [
    ['1', 'The mathematics of states', C.in],
    ['2', 'Measurement and dynamics',  C.out],
    ['3', 'Mixed states, entanglement',C.h],
    ['4', 'The Bloch sphere and gates',C.err],
    ['5', 'Circuits and protocols',    C.in],
    ['6', 'Quantum algorithms',        C.out]
  ];
  /* In the lecture view the discs grow with the labels, so each side title
     steps a few pixels further out to keep clear of its disc. */
  const tdx = (P.labelScale() > 1 ? 6 : 0) / (a.sx(1) - a.sx(0));
  items.forEach((it,i)=>{
    const th = Math.PI/2 - i*2*Math.PI/6;
    const x = R*Math.cos(th), y = R*Math.sin(th);
    a.poly([[0,0],[x*0.74,y*0.74]], {color:C.grid, width:1.2});
    a.point(x, y, {color:it[2], r:18});
    /* The number, so the ring and the cards beside it can be matched without
       reading a label twice. */
    a.note(x, y - 0.062, it[0], {fs:17, color:C.plate, anchor:'middle'});
    /* The title sits outside the point, clear of it above or below depending
       on which half of the ring the point is in. No point of a six-point ring
       lies on the horizontal axis, so there is no third case. */
    const out = 1.28;
    a.note(x*out + Math.sign(Math.round(x*1e6))*tdx, y*out + (y > 0 ? 0.24 : -0.24), it[1],
      {fs:12.5, color:C.muted, anchor:'middle'});
  });
  a.point(0, 0, {color:C.ink, r:5});
  a.note(0, -0.22, 'one question', {fs:12.5, color:C.muted, anchor:'middle'});
  return a.svg();
}

/* Where the machine sits. The picture that has to replace "a faster computer"
   in a reader's head is a coprocessor on the end of a loop, which is what
   every quantum program written today actually is. */
function figCoprocessor(){
  /* In the lecture view the line under the classical box is wider than the
     space left of its centre, so it starts at the frame edge instead. */
  const big = P.labelScale() > 1;
  return P.blocks({w:760,h:198,items:[
    {t:'box',x:40,y:62,w:180,h:70,label:'Classical computer',fs:14},
    {t:'arrow',x1:220,y1:84,x2:330,y2:84},
    {t:'box',x:330,y:44,w:190,h:106,label:'Quantum processor',fs:14},
    {t:'arrow',x1:520,y1:126,x2:610,y2:126},
    {t:'box',x:610,y:100,w:120,h:52,label:'counts',fs:14},
    /* The return path is routed above everything rather than level with the
       processor box: drawn at the box's own top edge it read as part of the
       box instead of as a wire leaving the counts. */
    {t:'line',d:'M670,100 v-80 h-560 v6'},
    {t:'arrow',x1:110,y1:26,x2:110,y2:60},
    {t:'text',x:275,y:70,label:'\\text{a circuit}',tex:true,fs:14},
    {t:'text',x:670,y:180,label:'one bit string a shot',fs:12},
    {t:'text',x:425,y:174,label:'prepares, transforms, measures',fs:12},
    big ? {t:'text',x:8,y:158,anchor:'start',label:'writes the circuit, reads the statistics',fs:12}
        : {t:'text',x:130,y:158,label:'writes the circuit, reads the statistics',fs:12}
  ]});
}

/* The memory a dense classical description of n qubits needs, drawn as its
   own logarithm because the quantity itself cannot be drawn: at n = 50 it is
   already eighteen petabytes, and a linear axis carrying that shows one
   vertical line and nothing else.

   Two horizontal marks give the curve a meaning a reader can hold: a laptop
   and a large supercomputer. They are drawn from the same formula as the
   curve, so the crossings are where they are because of the arithmetic and not
   because of where the label fitted. */
function figMemory(){
  const a = P.Axes({w:520,h:320,xr:[0,60],yr:[0,20],
    xlabel:'n\\;(\\text{qubits})', ylabel:'\\log_{10}(\\text{bytes})',
    pad:{l:66,r:24,t:26,b:46}, xtarget:6, ytarget:5});
  a.curve(n => Math.log10(16) + n*Math.log10(2), {color:C.in, width:2.4});
  /* 16 GiB (16 x 2^30 bytes) and 1 PB, as powers of ten so the line and the
     curve are in the same units. */
  a.hline(Math.log10(16*2**30), {color:C.muted, width:1.3, dash:'4 4'});
  a.hline(Math.log10(1e15), {color:C.muted, width:1.3, dash:'4 4'});
  a.note(2.0, Math.log10(16*2**30) + 0.7, '16 GiB — a laptop', {fs:12.5, color:C.muted});
  a.note(2.0, Math.log10(1e15) + 0.7, '1 PB — a large machine', {fs:12.5, color:C.muted});
  a.point(30, Math.log10(16) + 30*Math.log10(2), {color:C.h, r:6});
  a.point(46, Math.log10(16) + 46*Math.log10(2), {color:C.h, r:6});
  /* In the lecture view the two names drop a few pixels further, below the
     dashed mark each point sits on and clear of the rising curve. */
  const big = P.labelScale() > 1;
  a.note(31.5, Math.log10(16) + 30*Math.log10(2) - 1.5, 'n=30', {fs:12.5, color:C.h, tex:true, dy:big?16:0});
  a.note(47.5, Math.log10(16) + 46*Math.log10(2) - 1.5, 'n=46', {fs:12.5, color:C.h, tex:true, dy:big?16:0});
  return a.svg();
}

/* The three-gate interferometer, and the probability it produces. Drawn from
   the same expression the scene derives, so the picture cannot disagree with
   the algebra beside it. */
function figInterferometer(){
  const big = P.labelScale() > 1;
  return P.blocks({w:640,h:150,items:[
    /* In the lecture view the wire stops at each gate, so the larger gate names
       inside the boxes are not drawn across it. */
    {t:'line',d:big ? 'M40,75 H120 M176,75 H270 M374,75 H456 M512,75 H560' : 'M40,75 h520'},
    {t:'box',x:120,y:48,w:56,h:54,label:'H',tex:true,fs:16},
    {t:'box',x:270,y:48,w:104,h:54,label:'R_z(\\varphi)',tex:true,fs:15},
    {t:'box',x:456,y:48,w:56,h:54,label:'H',tex:true,fs:16},
    {t:'text',x:70,y:60,label:'|0\\rangle',tex:true,fs:16},
    {t:'text',x:225,y:60,label:'|+\\rangle',tex:true,fs:16},
    {t:'text',x:big?552:545,y:60,label:'measure',fs:12}
  ]});
}
function figFringe(){
  const a = P.Axes({w:520,h:280,xr:[0,4*Math.PI],yr:[0,1.12],
    xlabel:'\\varphi', ylabel:'P(0)',
    pad:{l:60,r:24,t:24,b:46}, xtarget:5, ytarget:5});
  a.curve(v => Math.cos(v/2)**2, {color:C.in, width:2.4});
  return a.svg();
}

/* The field's development as a change in engineering regime. The dates are
   landmarks, not a claim that one resource model superseded all the others. */
function figRegimes(){
  return P.blocks({w:760,h:112,items:[
    {t:'box',x:24,y:18,w:154,h:52,label:'device scaling',fs:14},
    {t:'arrow',x1:178,y1:44,x2:218,y2:44},
    {t:'box',x:218,y:18,w:154,h:52,label:'quantum models',fs:14},
    {t:'arrow',x1:372,y1:44,x2:412,y2:44},
    {t:'box',x:412,y:18,w:154,h:52,label:'algorithms',fs:14},
    {t:'arrow',x1:566,y1:44,x2:606,y2:44},
    {t:'box',x:606,y:18,w:130,h:52,label:'NISQ',fs:14},
    {t:'text',x:101,y:96,label:'1965 — scaling',fs:11.5},
    {t:'text',x:295,y:96,label:'1982–85 — model',fs:11.5},
    {t:'text',x:489,y:96,label:'1994–96 — algorithms',fs:11.5},
    {t:'text',x:671,y:96,label:'2018 — regime',fs:11.5}
  ]});
}

/* ---- pictograms for the how-to-read strip ----
   Four small emblems, one per habit the reader needs. Each is a shape, not a
   diagram: it marks the card the way an icon marks a control. */
function mini(w,h,xr,yr){ return P.Axes({w:w,h:h,xr:xr,yr:yr,pad:{l:10,r:10,t:8,b:8},
  xticksOverride:[], yticksOverride:[], grid:false, zeroAxes:false, arrows:false}); }
function icoSteps(){
  const a = mini(300,64,[0,10],[-1.2,1.2]);
  a.point(2,0,{color:C.ink,r:6}); a.point(5,0,{color:C.ink,r:6});
  a.point(8,0,{color:C.grid,r:6});
  a.poly([[2.8,0],[4.2,0]],{color:C.grid,width:1.6});
  a.poly([[5.8,0],[7.2,0]],{color:C.grid,width:1.6});
  return a.svg();
}
function icoLab(){
  const a = mini(300,64,[0,10],[-1.4,1.4]);
  a.poly([[1,0.6],[9,0.6]],{color:C.grid,width:2});
  a.point(6.2,0.6,{color:C.h,r:6});
  a.poly([[1,-0.7],[9,-0.7]],{color:C.grid,width:2});
  a.point(3.4,-0.7,{color:C.h,r:6});
  return a.svg();
}
function icoModes(){
  const a = mini(300,64,[0,10],[-1.2,1.2]);
  [[0.8,C.dec.in],[3.1,C.dec.out],[5.4,C.dec.mid],[7.7,C.dec.h]].forEach(([x,f])=>
    a.rect(x,-0.85,x+1.6,0.85,{fill:f}));
  return a.svg();
}
/* The mark of the course, at pictogram size: a ball with an equator and one
   state on it. */
function icoBloch(){
  const a = mini(300,64,[-3,3],[-1.25,1.25]);
  const ring=[]; for(let i=0;i<=120;i++){ const t=2*Math.PI*i/120; ring.push([1.1*Math.cos(t),1.1*Math.sin(t)]); }
  a.poly(ring,{color:C.grid,width:1.6});
  const eq=[]; for(let i=0;i<=120;i++){ const t=2*Math.PI*i/120; eq.push([1.1*Math.cos(t),0.38*Math.sin(t)]); }
  a.poly(eq,{color:C.grid,width:1.2});
  a.poly([[0,0],[0.72,0.83]],{color:C.in,width:2.2});
  a.point(0.72,0.83,{color:C.in,r:5});
  return a.svg();
}

const SC = [

/* The cover takes no address. It is the one scene in the artifact that does
   not, and the way that is marked is by leaving it out of `CONTENT.SECTIONS`
   entirely: an address is derived only for a scene that is declared there. */
{ id:'title', module:'M0', nav:'Title', title:'Quantum Computing',
  keywords:'title cover version', steps:0, blocks:[
  {t:'stack', style:'justify-content:center;flex:1;align-items:flex-start', items:[
    {t:'eyebrow', text:'Quantum Computing'},
    {t:'title', level:1, text:'Quantum Computing'},
    {t:'lede', text:'A quantum computer holds a state that a classical description cannot write down, transforms it with operations that never look at it, and then reads out one string of bits. The course is the study of what can be arranged in between, and of what the reading out costs.'},
    {t:'small', html:'This opening module and six more, with laboratories and worked practice questions throughout. Every figure is drawn from the mathematics beside it, and every number is checked by a program that computes it a second way.'}
  ]}
]},

/* ---------------------------------------------------------------- 0.1 ---- */
{ id:'m0-open', module:'M0', nav:'The Frame of the Course', title:'The Frame of the Course',
  objective:'State the question the whole course answers before any machinery is introduced.',
  keywords:'opening quantum advantage coprocessor amplitude phase interference measurement',
  src:'L0 · why quantum engineering', steps:2, blocks:[
  {t:'eyebrow', text:'Module 0 · The frame of the course'},
  {t:'title', text:'The Frame of the Course'},
  {t:'lede', text:'A quantum processor is handed a circuit. It prepares a state, transforms it without ever reading it, and returns one string of bits. Everything in this course is one of three things: a way of describing that state, a way of transforming it, or a way of arranging the transformation so that the string which comes back is the one that was wanted.'},
  {t:'fig', frame:true, svg:()=>figCoprocessor(),
    caption:'Where the machine sits. A classical computer writes the circuit and collects the statistics; the quantum processor runs it and returns one bit string per shot. Nothing in this course is a picture of a quantum computer replacing the box on the left.'},
  {t:'reveal', at:1, items:[
    {t:'grid', cols:3, gap:'22px', items:[
      [{t:'card', head:'What is held', items:[
        {t:'small', html:'A state of $n$ qubits carries $2^n$ complex amplitudes. Writing that down, and knowing what of it is physical, is Modules 1, 2 and 3.'}]}],
      [{t:'card', head:'What is done to it', items:[
        {t:'small', html:'Unitary operations, which move amplitude between basis states without ever measuring it. That is Modules 4 and 5.'}]}],
      [{t:'card', head:'What comes out', items:[
        {t:'small', html:'One string of $n$ bits, with a probability given by one amplitude. Arranging for the right string to be likely is Module 6.'}]}]
    ]}
  ]},
  {t:'reveal', at:2, items:[
    {t:'note', kind:'ok', head:'The sentence the course keeps returning to', html:'<b>The state is large, the readout is small, and the whole art is interference.</b> A measurement returns $n$ bits, not $2^n$ amplitudes, so an algorithm earns nothing by holding many amplitudes unless it can make the unwanted ones cancel before the readout. If one sentence survives the term, it should be this one.'}
  ]}
]},

/* ---------------------------------------------------------------- 0.2 ---- */
{ id:'m0-what', module:'M0', nav:'What a Quantum Computer Is For', title:'What a Quantum Computer Is For',
  objective:'Give the honest scope of the machine, and the shape of a defensible advantage claim.',
  keywords:'quantum advantage claim coprocessor simulation cannot replace classical baseline resources',
  src:'L0 · quantum computers do not replace classical computers', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 0 · The frame of the course'},
  {t:'title', text:'What a Quantum Computer Is For'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'body', html:'<p>A classical computer is the right machine for almost everything: mail, databases, graphics, control, and most of scientific computing. The reason to build a quantum one is narrower and it is physical. Molecules, spins, electrons and light <b>are</b> quantum systems. Their states are complex amplitudes, and a general many-body state has too many of them to write down.</p>'},
    {t:'body', html:'<p>So the machine is best read as a <b>specialised coprocessor</b>. It earns its place on a task only when three things hold together.</p>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Three conditions, and all three are needed', html:'<b>One.</b> The problem has structure a quantum algorithm can use. <b>Two.</b> That algorithm reaches the answer with fewer of some named resource than the best classical method. <b>Three.</b> The full cost — loading the input, correcting errors, repeating the circuit, moving the data — does not eat the difference.'}
    ]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Where claims go wrong', html:'Almost every overstated claim drops the third condition. A query count is not a runtime: an oracle that costs one query may cost ten thousand gates to build, and a circuit that runs in a microsecond may need a million shots. This course counts the gates and the shots as well as the queries.'}
    ]}
  ], right:[
    {t:'grid', cols:2, gap:'18px', items:[
      [{t:'card', head:'It can, in principle', items:[
        {t:'small', html:'Simulate selected quantum systems in their own language. Give proven asymptotic advantages on specific mathematical problems. Use interference and entanglement as resources. Sit inside a hybrid workflow as an accelerator.'}]}],
      [{t:'card', head:'It does not', items:[
        {t:'small', html:'Replace a classical computer for ordinary work. Make every search or optimisation easy. Reveal all $2^n$ amplitudes in one measurement. Repair a poor model, biased data, or an ill-posed question.'}]}]
    ]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'ok', head:'The shape of a claim worth making', html:'<b>For this task, this input model, this accuracy and this hardware model, this quantum procedure uses fewer of this named resource than the best relevant classical alternative.</b> A claim missing any one of those five is not yet a claim. Every comparison in this course is written in that form.'}
    ]}
  ]}
]},

/* ---------------------------------------------------------------- 0.3 ---- */
{ id:'m0-regimes', module:'M0', nav:'From Moore\u2019s Law to the NISQ Era', title:'From Moore\u2019s Law to the NISQ Era',
  objective:'Place NISQ hardware in the development of the field and state what its results do and do not establish.',
  keywords:'semiconductor scaling quantum engineering history Feynman Deutsch Shor Grover Preskill NISQ mitigation fault tolerance evidence',
  src:'L0 · from semiconductor scaling to quantum engineering; how the field developed; the NISQ engineering regime', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 0 · The frame of the course'},
  {t:'title', text:'From Moore\u2019s Law to the NISQ Era'},
  {t:'lede', text:'As devices became smaller, quantum effects changed from limits to suppress into effects selected platforms could control. The field then added a computational model, algorithms with proved advantages, and hardware able to run small noisy circuits.'},
  {t:'fig', frame:true, svg:()=>figRegimes(),
    caption:'Four landmarks, from device scaling to the present noisy-hardware regime: different questions, one evidence standard.'},
  {t:'reveal', at:1, items:[
    {t:'grid', cols:3, gap:'18px', items:[
      [{t:'card', head:'The model', items:[{t:'small', html:'Feynman framed quantum simulation. Deutsch gave a general computational model. Neither step selected one hardware platform.'}]}],
      [{t:'card', head:'The algorithms', items:[{t:'small', html:'Shor and Grover proved different advantages under stated resource models. They did not make every task easy.'}]}],
      [{t:'card', head:'The regime', items:[{t:'small', html:'NISQ processors support calibration studies and small demonstrations. Noise, leakage, crosstalk, drift and limited coherence remain part of each result.'}]}]
    ]}
  ]},
  {t:'reveal', at:2, items:[
    {t:'note', kind:'warn', head:'Mitigation is not fault tolerance', html:'Mitigation reduces or estimates bias with extra circuits, a noise model or calibration. It does not encode logical qubits that correct faults during a computation. A mitigated result supports that experiment under its stated conditions, not a long fault-tolerant computation.'}
  ]},
  {t:'reveal', at:3, items:[
    {t:'note', kind:'ok', head:'A defensible NISQ claim', html:'Report the task, classical baseline, hardware conditions, shot count, uncertainty and mitigation cost. Without them, an improvement cannot be separated from a favourable comparison, sampling variation or calibration choice.'}
  ]}
]},

/* ---------------------------------------------------------------- 0.4 ---- */
{ id:'m0-scale', module:'M0', nav:'The Size of the State', title:'The Size of the State',
  objective:'Compute the classical memory a dense n-qubit state needs, and separate that from a speedup claim.',
  keywords:'state space scaling exponential memory statevector simulation not automatic speedup structure',
  src:'L0 · the state-space scaling challenge', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 0 · The frame of the course'},
  {t:'title', text:'The Size of the State'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'body', html:'<p>A classical bit holds one definite value. A qubit is described by two complex amplitudes, and $n$ qubits by one amplitude for every basis string:</p>'},
    {t:'eq', key:true, tex:'N_{\\mathrm{amp}} = 2^{n}'},
    {t:'body', html:'<p>Store each amplitude as two double-precision numbers — sixteen bytes — and the state vector alone occupies</p>'},
    {t:'eq', tex:'M_{\\mathrm{bytes}} = 16 \\times 2^{n}'},
    {t:'reveal', at:1, items:[
      {t:'small', html:'That is the state vector and nothing else. A simulator also needs temporaries, operators and buffers, and a dense $2^n\\times 2^n$ operator holds $4^n$ complex entries — at thirty qubits that operator is already beyond any machine, while the state vector is still sixteen gigabytes.'}
    ]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'The mistake this scene exists to stop', html:'The exponential is a statement about <b>a generic dense classical description</b>. It is not a proof that the physics is hard. Classical methods exploit locality, symmetry, sparsity, low entanglement, stabilizer structure and tensor-network compressibility, and a great many quantum states fall to one of them. A state being big is not the same as a state being useful.'}
    ]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'ok', head:'The test to apply instead', html:'Compare <b>end-to-end</b> resources for the best known classical and the best known quantum approach, at the same accuracy and the same success probability. That is the only comparison that survives contact with a real machine, and it is the one this course keeps making.'}
    ]}
  ], right:[
    {t:'fig', frame:true, svg:()=>figMemory(),
      caption:'Memory for a dense state vector against the number of qubits, drawn as its own logarithm because the quantity itself cannot be drawn. Around thirty qubits it passes a laptop and around forty-six a very large machine. Each further qubit doubles it.'},
    {t:'small', html:'Read the curve as an argument about <b>storage</b>, not about difficulty. It says that writing the state down becomes impossible; it does not say that predicting a particular number about the state becomes impossible.'}
  ]}
]},

/* Worked example: the memory of a dense state vector and of a dense operator. */
{ id:'m0-scale-ex', module:'M0', nav:'Worked example · how many qubits fit', title:'Worked Example: How Many Qubits Fit',
  objective:'Compute the memory of a dense state vector, find the largest register a given memory can hold, and compare with a dense operator.',
  keywords:'worked example state vector memory bytes petabyte logarithm largest register dense operator four to the n',
  src:'L0 · the state-space scaling challenge', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 0 · Worked example'},
  {t:'title', text:'Worked Example: How Many Qubits Fit'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figMemory(),
      caption:'Memory for a dense state vector against the number of qubits. The example reads three points of this curve by hand.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Rounding $45.8$ up to $46$. The $46$-qubit vector needs $1.13\\times10^{15}$ bytes, more than the machine has, so the answer is the whole number below.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'Each amplitude takes $16$ bytes. A machine has $10^{15}$ bytes of memory, one petabyte.<div class="nsep"></div>What is the largest number of qubits whose dense state vector fits?',
      ask:{key:'m0-scale-ex', choices:['$45$','$46$','$50$'], answer:0,
        why:'$16\\times2^{n}\\le10^{15}$ gives $n\\le45.8$, so the largest is $n=45$. At $46$ the vector is $1.13\\times10^{15}$ bytes.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Thirty qubits', tex:'M=16\\times2^{30}\\ \\text{bytes}=16\\ \\text{GiB}\\approx1.72\\times10^{10}\\ \\text{bytes}',
        note:'One amplitude for each of the $2^{30}$ basis strings, sixteen bytes each. That is $16$ GiB, more than a typical laptop leaves free.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Solve for n', tex:'16\\times2^{n}\\le10^{15}\\;\\Longrightarrow\\;n\\le\\log_{2}\\frac{10^{15}}{16}=\\log_{2}\\big(6.25\\times10^{13}\\big)\\approx45.8\\;\\Longrightarrow\\;n_{\\max}=45',
        note:'Divide by $16$, then take $\\log_{2}$ of both sides. The number of qubits is a whole number, and every smaller $n$ fits too.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The operator is worse', tex:'16\\times4^{30}=16\\times2^{60}\\approx1.8\\times10^{19}\\ \\text{bytes}',
        note:'A dense operator on $30$ qubits has $2^{30}\\times2^{30}=4^{30}$ entries. That is about $10^{9}$ times the state vector, and far beyond the petabyte machine.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 0.4 ---- */
{ id:'m0-phase', module:'M0', nav:'From Phase to Probability', title:'From Phase to Probability',
  objective:'Follow the three-gate interferometer that turns a relative phase into a measurable population.',
  keywords:'interference relative phase hadamard rz interferometer ramsey probability cos squared sensing',
  src:'L0 · converting phase into a measurable probability', steps:4, slide:true, blocks:[
  {t:'eyebrow', text:'Module 0 · The frame of the course'},
  {t:'title', text:'From Phase to Probability'},
  {t:'lede', text:'A phase cannot be read off directly: a global phase never, a relative phase only through interference. A probability can be estimated from counts. This scene is the smallest machine that turns a relative phase into a probability, and every algorithm in Module 6 is a larger version of it.'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'body', html:'<p>Start in $|0\\rangle$ and apply a Hadamard, a rotation about $z$ by $\\varphi$, and a second Hadamard. The first Hadamard makes two coherent alternatives of equal size:</p>'},
    {t:'eq', tex:'|0\\rangle \\;\\xrightarrow{\\;H\\;}\\; |+\\rangle = \\tfrac{1}{\\sqrt2}\\left(|0\\rangle + |1\\rangle\\right)'},
    {t:'reveal', at:1, items:[
      {t:'body', html:'<p>The rotation leaves both sizes alone and puts an angle between them. Only the difference of the two phases can ever matter, so write it all on the second term, dropping the global phase $e^{-i\\varphi/2}$:</p>'},
      {t:'eq', tex:'|+\\rangle \\;\\xrightarrow{\\;R_z(\\varphi)\\;}\\; \\tfrac{1}{\\sqrt2}\\left(|0\\rangle + e^{i\\varphi}|1\\rangle\\right)'}
    ]},
    {t:'reveal', at:2, items:[
      {t:'body', html:'<p>The second Hadamard sends $|0\\rangle\\mapsto(|0\\rangle+|1\\rangle)/\\sqrt2$ and $|1\\rangle\\mapsto(|0\\rangle-|1\\rangle)/\\sqrt2$. Substitute both and collect the two basis states:</p>'},
      {t:'eq', tex:'\\begin{aligned} \\tfrac{1}{\\sqrt2}\\left(|0\\rangle + e^{i\\varphi}|1\\rangle\\right) &\\;\\xrightarrow{\\;H\\;}\\; \\tfrac{1}{2}\\left(|0\\rangle+|1\\rangle\\right) + \\tfrac{e^{i\\varphi}}{2}\\left(|0\\rangle-|1\\rangle\\right) \\\\ &= \\tfrac{1+e^{i\\varphi}}{2}\\,|0\\rangle \\;+\\; \\tfrac{1-e^{i\\varphi}}{2}\\,|1\\rangle \\end{aligned}'},
    ]},
    {t:'reveal', at:3, items:[
      {t:'body', html:'<p>Now take the squared modulus of the first amplitude. Writing $1+e^{i\\varphi} = e^{i\\varphi/2}\\left(e^{-i\\varphi/2}+e^{i\\varphi/2}\\right) = 2e^{i\\varphi/2}\\cos(\\varphi/2)$ makes the modulus immediate:</p>'},
      {t:'eq', key:true, tex:'P(0) = \\left|\\tfrac{1+e^{i\\varphi}}{2}\\right|^{2} = \\cos^{2}\\!\\left(\\tfrac{\\varphi}{2}\\right), \\qquad P(1) = \\sin^{2}\\!\\left(\\tfrac{\\varphi}{2}\\right)'}
    ]}
  ], right:[
    {t:'fig', frame:true, svg:()=>figInterferometer(),
      caption:'Split, phase, recombine. The first gate creates two alternatives, the middle gate puts an angle between them, and the last gate makes them add.'},
    {t:'reveal', at:2, items:[
      {t:'small', html:'The phase factor $e^{i\\varphi}$ is still there, but it now sits inside a <b>sum</b> of two amplitudes, and the size of that sum depends on it. That step is the whole mechanism, and it is why the gate had to be applied twice: once to split, once to recombine.'}
    ]},
    {t:'reveal', at:4, items:[
      {t:'note', kind:'ok', head:'Why this is the pattern to remember', html:'Every algorithm in Module 6 has this shape. Something is put into superposition, the problem writes a phase onto the branches, and a final transform makes the branches add where the answer is and cancel where it is not. Only the middle step ever changes.'}
    ]}
  ]}
]},

/* Worked example: the interferometer at one phase, amplitude by amplitude. */
{ id:'m0-phase-ex', module:'M0', nav:'Worked example · one phase through the interferometer', title:'Worked Example: One Phase Through the Interferometer',
  objective:'Follow the three-gate interferometer at a phase of 120 degrees and compute both outcome probabilities from the amplitudes.',
  keywords:'worked example interferometer hadamard phase 120 degrees amplitude modulus squared probability check cos squared',
  src:'L0 · converting phase into a measurable probability', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 0 · Worked example'},
  {t:'title', text:'Worked Example: One Phase Through the Interferometer'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figInterferometer(),
      caption:'Split, phase, recombine. The example puts one number in the middle gate and follows it to the readout.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Squaring the amplitude instead of its modulus. $(\\tfrac14+i\\tfrac{\\sqrt3}{4})^{2}$ is a complex number, not a probability.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'From $|0\\rangle$: $H$, a phase $\\varphi=120^{\\circ}$ on the $|1\\rangle$ term, then $H$.<div class="nsep"></div>What is the probability of reading $0$?',
      ask:{key:'m0-phase-ex', choices:['$\\tfrac14$','$\\tfrac34$','$\\tfrac12$'], answer:0,
        why:'The amplitude of $|0\\rangle$ is $\\tfrac14+i\\tfrac{\\sqrt3}{4}$, and $\\tfrac{1}{16}+\\tfrac{3}{16}=\\tfrac14$. $\\tfrac34$ is the probability of reading $1$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The phase as a number', tex:'e^{i\\,120^{\\circ}}=\\cos120^{\\circ}+i\\sin120^{\\circ}=-\\tfrac12+i\\tfrac{\\sqrt3}{2}',
        note:'Split the phase factor into real and imaginary parts.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The two amplitudes', tex:'\\begin{aligned} \\tfrac12\\big(1+e^{i\\varphi}\\big)&=\\tfrac12\\big(\\tfrac12+i\\tfrac{\\sqrt3}{2}\\big)=\\tfrac14+i\\tfrac{\\sqrt3}{4} \\\\ \\tfrac12\\big(1-e^{i\\varphi}\\big)&=\\tfrac12\\big(\\tfrac32-i\\tfrac{\\sqrt3}{2}\\big)=\\tfrac34-i\\tfrac{\\sqrt3}{4} \\end{aligned}',
        note:'The amplitudes of $|0\\rangle$ and $|1\\rangle$ after the second Hadamard.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Probabilities, and a check', tex:'\\begin{aligned} P(0)&=\\tfrac{1}{16}+\\tfrac{3}{16}=\\tfrac14=\\cos^{2}60^{\\circ} \\\\ P(1)&=\\tfrac{9}{16}+\\tfrac{3}{16}=\\tfrac34=\\sin^{2}60^{\\circ} \\end{aligned}',
        note:'Square the real part, square the imaginary part, add. The two add to one and match $\\cos^{2}(\\varphi/2)$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 0.5 ----
   The fringe and the sensing reading are their own scene. Held together with
   the derivation the scene needed a scale of 0.82 to fit, which is the layout
   sweep saying what a reader would have said: that is two ideas. */
{ id:'m0-fringe', module:'M0', nav:'Interference Fringes and Sensing', title:'Interference Fringes and Sensing',
  objective:'Read the interference curve as a measurement, and identify the phase source that turns it into a sensor.',
  keywords:'fringe interference curve ramsey sensing magnetometry coherence time shots estimate field',
  src:'L0 · why the same sequence is useful for sensing', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 0 · The frame of the course'},
  {t:'title', text:'Interference Fringes and Sensing'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'body', html:'<p>The probability derived in the last scene is a curve in the applied phase:</p>'},
    {t:'eq', key:true, tex:'P(0)=\\cos^{2}\\!\\left(\\tfrac{\\varphi}{2}\\right)'},
    {t:'body', html:'<p>No single shot shows it. Each shot returns one bit, and the curve appears only as the fraction of zeros over many repetitions. With $N$ shots that fraction carries a standard error of about $\\sqrt{P(1-P)/N}$, so resolving a fringe to one part in a hundred costs a few thousand shots, at most $2500$ at $P=\\tfrac12$.</p>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'The same machine is a sensor', html:'Let the phase be written by a field rather than by a gate, $\\varphi=\\gamma B t$, where $\\gamma$ is a coupling and $t$ the time the state was exposed. Reading the fringe now estimates $B$. Nothing about the circuit changed: only the origin of the phase did.'}
    ]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'And where it stops', html:'Waiting longer accumulates more phase and sharpens the estimate — but only while the state stays coherent. Past that, the fringe flattens and the extra time buys nothing. Sensitivity is therefore a balance of coupling, coherence time, readout fidelity and the number of shots, and no part of it can be improved alone.'}
    ]}
  ], right:[
    {t:'fig', frame:true, svg:()=>figFringe(),
      caption:'The probability of reading zero, against the phase that was applied. A quantity that could not be measured has become a curve that can be, one shot at a time.'}
  ]}
]},

/* Worked example: a field from one point of the fringe. */
{ id:'m0-fringe-ex', module:'M0', nav:'Worked example · a field from the fringe', title:'Worked Example: A Field from the Fringe',
  objective:'Turn a measured fraction of zeros into a phase and then into a magnetic field, and state the shot cost of that fraction.',
  keywords:'worked example sensing magnetometer fringe phase field gyromagnetic ratio exposure time standard error shots',
  src:'L0 · why the same sequence is useful for sensing', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 0 · Worked example'},
  {t:'title', text:'Worked Example: A Field from the Fringe'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figFringe(),
      caption:'The probability of reading zero against the phase. The example reads one point of this curve backwards, from a probability to a phase.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Forgetting that the fringe repeats. $P(0)=0.75$ also fits $\\varphi=-60^{\\circ}$ and $\\varphi=300^{\\circ}$. The answer is unique only because the phase is known to lie between $0$ and $180^{\\circ}$.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'An electron spin with $\\gamma=1.76\\times10^{11}\\ \\text{rad s}^{-1}\\text{T}^{-1}$ is exposed for $t=1\\ \\mu\\text{s}$, and the fraction of zeros is $P(0)=0.75$. The phase is known to lie between $0$ and $180^{\\circ}$.<div class="nsep"></div>What is the field $B$?',
      ask:{key:'m0-fringe-ex', choices:['about $6\\ \\mu\\text{T}$','about $3\\ \\mu\\text{T}$','about $0.6\\ \\mu\\text{T}$'], answer:0,
        why:'$\\varphi=\\pi/3\\approx1.047$ rad, and $B\\approx1.047/(1.76\\times10^{11}\\times10^{-6})\\approx5.9\\ \\mu\\text{T}$. The second choice uses $\\varphi/2$ in place of $\\varphi$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Invert the fringe', tex:'\\cos^{2}\\!\\tfrac{\\varphi}{2}=0.75\\;\\Longrightarrow\\;\\cos\\tfrac{\\varphi}{2}=\\tfrac{\\sqrt3}{2}\\;\\Longrightarrow\\;\\tfrac{\\varphi}{2}=30^{\\circ},\\ \\ \\varphi=60^{\\circ}=\\tfrac{\\pi}{3}',
        note:'Take the positive root, because $\\varphi/2$ lies between $0$ and $90^{\\circ}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Invert the phase', tex:'\\varphi=\\gamma Bt\\;\\Longrightarrow\\;B=\\frac{\\varphi}{\\gamma t}\\approx\\frac{1.047}{1.76\\times10^{11}\\times10^{-6}}\\approx5.9\\times10^{-6}\\ \\text{T}',
        note:'The phase must be in radians here, because $\\gamma$ is in radians per second per tesla.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · What the fraction cost', tex:'\\sigma_{P}=\\sqrt{\\frac{P(1-P)}{N}}\\le0.01\\;\\Longrightarrow\\;N\\ge\\frac{0.75\\times0.25}{10^{-4}}=1875\\ \\text{shots}',
        note:'Each shot returns one bit, so $P(0)=0.75$ is itself an estimate. At $P=0.75$, about $1900$ independent shots give a standard error of $0.01$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 0.5 ---- */
{ id:'m0-map', module:'M0', nav:'The Six Modules', title:'The Six Modules',
  objective:'Give the shape of the course and how the modules depend on each other.',
  keywords:'course map modules overview structure dependencies linear algebra measurement entanglement gates circuits algorithms',
  steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 0 · The frame of the course'},
  {t:'title', text:'The Six Modules'},
  {t:'cols', ratio:'c-5-7', vcenter:true, left:[
    {t:'fig', frame:true, svg:()=>figMap(),
      caption:'The six modules and the one question at the centre of them. Modules 1 to 4 build a single object in four passes: the state, what can be asked of it, what happens when it is not alone, and how it is moved.'},
  ], right:[
    {t:'grid', cols:2, gap:'16px', items:[
      [{t:'card', head:'1 · The mathematics of quantum states', items:[
        {t:'small', html:'Complex vectors, inner and outer products, projectors, tensor products, and the Hermitian and unitary operators that act on them.'}]}],
      [{t:'card', head:'2 · States, measurement and dynamics', items:[
        {t:'small', html:'The Born rule, projective and general measurement, expectation values, the uncertainty relation, and evolution under a Hamiltonian.'}]}],
      [{t:'card', head:'3 · Mixed states and entanglement', items:[
        {t:'small', html:'The density operator, quantum channels, relaxation and dephasing, the partial trace, the Schmidt decomposition, and the Bell correlations no local classical model reproduces.'}]}],
      [{t:'card', head:'4 · The Bloch sphere and quantum gates', items:[
        {t:'small', html:'One qubit drawn as a ball, every single-qubit gate as a rotation of it, and the two-qubit gates that entangle.'}]}],
      [{t:'card', head:'5 · Circuits and protocols', items:[
        {t:'small', html:'The circuit model as it is run: shots, depth, compilation. Then teleportation and Grover search.'}]}],
      [{t:'card', head:'6 · Quantum algorithms', items:[
        {t:'small', html:'Phase kickback, Deutsch–Jozsa, the quantum Fourier transform, phase estimation, and the order finding inside factoring.'}]}]
    ]},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'What depends on what', html:'Module 1 is the language and everything uses it. Modules 2 and 4 should be read in order; Module 3 can wait until after 4. Module 6 rests on 5, and 5 on 4.'}
    ]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Laboratories and worked questions', html:'Each module carries laboratories, where every control changes the mathematics rather than the picture, and practice questions whose solutions are worked rather than stated.'}
    ]}
  ]}
]},

/* ---------------------------------------------------------------- 0.6 ---- */
{ id:'m0-how', module:'M0', nav:'How to Use This Course', title:'How to Use This Course',
  objective:'Explain the reveal, the laboratories, the editions and the textbook anchor convention.',
  keywords:'how to read reveal steps laboratories editions anchors textbook convention notation bit order',
  steps:1, slide:true, blocks:[
  {t:'eyebrow', text:'Module 0 · The frame of the course'},
  {t:'title', text:'How to Use This Course'},
  {t:'grid', cols:4, gap:'20px', items:[
    [{t:'card', head:'Scenes build in steps', items:[
      {t:'fig', svg:icoSteps},
      {t:'small', html:'Space or the right arrow takes the next step. Pause at each one: a question is worth answering before its answer appears.'}
    ]}],
    [{t:'card', head:'The laboratories are live', items:[
      {t:'fig', svg:icoLab},
      {t:'small', html:'Every control changes the mathematics, not the drawing. The numbers beside a figure are recomputed the moment a control moves.'}
    ]}],
    [{t:'card', head:'Four ways to read it', items:[
      {t:'fig', svg:icoModes},
      {t:'small', html:'Read it, work the laboratories, answer the practice questions, and follow a lecture given from the same pages. The controls are along the top.'}
    ]}],
    [{t:'card', head:'The conventions are fixed', items:[
      {t:'fig', svg:icoBloch},
      {t:'small', html:'Qubits are ordered $|q_{n-1}\\ldots q_0\\rangle$; a global phase is not physical and a relative one is; the inner product conjugates its first argument; $\\hbar=1$. The notation panel repeats all of them.'}
    ]}]
  ]},
  {t:'reveal', at:1, items:[
    {t:'grid', cols:2, gap:'24px', items:[
      [{t:'note', kind:'def', head:'Where the textbook is', html:'Most scenes carry a small chip beside their address, such as <b>NC CH2.2.5</b>, pointing into the course textbook; the marker says the address belongs to the book and not to this artifact. The two numbering systems agree nowhere, so the marker is never dropped. A scene with no chip is one the textbook does not cover in that form.'}],
      [{t:'note', kind:'ok', head:'And where the numbers come from', html:'Every number stated in a scene or a solution is recomputed by a separate program that reaches it a different way. Gate identities are checked against matrix arithmetic, probabilities against sampling, and every entangled state against its own partial trace.'}]
    ]},
    {t:'small', html:CONTENT.META.adapted}
  ]}
]}

];

window.SCENES_M0 = SC;
})();
