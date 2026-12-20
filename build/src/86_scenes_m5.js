/* ==========================================================================
   Module 5 — Circuits and protocols.

   Chapter 4 gave the gates. This chapter runs them. It has two halves and one
   argument joining them.

   The first half is the machine as it is actually operated: a circuit is a
   program and not a stored state, a run returns bit strings and not
   amplitudes, a compiler rewrites the circuit before any hardware sees it, and
   the number a coherence time is spent against is the depth rather than the
   gate count.

   The second half works two protocols end to end on that machine. Teleportation
   is where the reader finds out that a protocol can be finished only when the
   classical bits arrive, and that the entanglement on its own moves nothing:
   the correction table is selected by the measured bits, and without the
   classical channel Bob holds exactly the maximally mixed state whatever was
   sent. Grover is where the third sentence of this course finally has a real
   home, because the square-root claim is a claim about queries and a query is
   not a runtime.

   Three things in here are the ones students get wrong, and each has a scene.
   A gate count is not a depth and neither is a runtime. Teleportation is not a
   channel that sends a state faster than a classical bit can travel. And more
   Grover iterations are not better: past the optimum the success probability
   falls, and at twice the optimum it is back to nothing.

   Every figure that carries an angle is drawn in an isotropic frame — the same
   number of pixels to the unit on both axes — and the ratio is written in the
   comment above it. The amplitude-amplification figure is the one where this
   matters, because the rotation by two theta is the whole argument.

   Circuit drawings follow the chapter-4 rules exactly: a control is the `dot`
   item of `P.blocks`, which is a filled disc, and a target is an open circle
   with a cross in it. A control drawn as an open circle is drawn as a target,
   and no gate reads a rendering.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const D2R = Math.PI/180;

/* ---- the circuit-drawing kit every diagram below is built from -----------
   A wire is a hairline in the rule tone, a gate is a box in the operator
   tone, a control is a filled dot and a target is an open circle with a
   cross. A classical wire is drawn as two hairlines three pixels apart,
   which is the standard notation and the only mark on these diagrams that
   means "bits, not amplitudes". */
function wire(y,x0,x1,col){ return {t:'line',d:`M${x0},${y} H${x1}`,color:col||C.rule}; }
function cwire(y,x0,x1){ return [{t:'line',d:`M${x0},${y-2} H${x1}`,color:C.out},
                                 {t:'line',d:`M${x0},${y+2} H${x1}`,color:C.out}]; }
function gate(x,y,label,tex,w,col){ return {t:'box',x:x-(w||34)/2,y:y-17,w:w||34,h:34,
  label,tex:!!tex,fs:15,color:col||C.h}; }
function ctrl(x,y,col){ return {t:'dot',x,y,r:6.5,color:col||C.h}; }
function targ(x,y,col){ const k=col||C.h; return [
  {t:'line',d:`M${x-13},${y} a13,13 0 1,0 26,0 a13,13 0 1,0 -26,0`,color:k},
  {t:'line',d:`M${x},${y-13} V${y+13}`,color:k},
  {t:'line',d:`M${x-13},${y} H${x+13}`,color:k}]; }
/* A CNOT from wire yc to wire yt at x: the link, the control dot, the target. */
function cx(x,yc,yt,col){ const k=col||C.h;
  return [{t:'line',d:`M${x},${yc} V${yt}`,color:k}, ctrl(x,yc,k)].concat(targ(x,yt,k)); }
/* A meter is the box a measurement is drawn as. It carries a plain word, not
   mathematics, so it takes no TeX and no `\text{}` wrapper. */
function meter(x,y,col){ return {t:'box',x:x-MW()/2,y:y-17,w:MW(),h:34,label:'measure',fs:11,
  color:col||C.out}; }
/* The word in a meter is drawn 1.36 times larger in the lecture view, and the
   box widens with it; a classical wire leaving a meter starts at its edge. */
const MW = () => 48*P.labelScale();

/* A box diagram has no axes to stretch, so when a slide grows its figure into
   the spare height of the column, the diagram keeps its size and is centred in
   the taller frame. Chapter 4's helper: a wire here is drawn with absolute
   commands (`M60,50 H250`, `M180,52 V120`), so every absolute y in a path
   moves by the same amount, and not only the first point. The lowercase
   commands are relative and need nothing. */
function growBlocks(spec){
  const h1 = P.hOverride;
  if(!h1 || h1 <= spec.h) return P.blocks(spec);
  const dy = (h1 - spec.h) / 2;
  const items = spec.items.map(it => {
    const o = Object.assign({}, it);
    ['y','y1','y2'].forEach(k => { if(o[k] != null) o[k] += dy; });
    if(o.t === 'line' && o.d) o.d = o.d
      .replace(/([ML])\s*([-\d.]+),([-\d.]+)/g, (m,c,x,y) => `${c}${x},${+y + dy}`)
      .replace(/V\s*([-\d.]+)/g, (m,y) => `V${+y + dy}`);
    return o;
  });
  return P.blocks({w:spec.w, h:h1, items:items});
}

/* ---------------------------------------------------------------- figures --
   Each is a function, so the palette is the one in force when it is drawn.
   The box and circuit diagrams of the slides are drawn 560 to 580 px wide,
   because a 760 px diagram prints its labels too small in the narrow column
   of a slide. Sentences live in the captions and the cards; a figure keeps
   names and short labels. */

/* ---- the navy opening ----------------------------------------------------
   The page under this figure is navy, so the axes take that page's ink and
   the traces the dark-page tints. One fixed sequence of shots of an outcome
   with probability p = 0.3: the running fraction p-hat = K/N wanders inside
   p +/- two standard errors, which narrows as 1/sqrt(N). */
const NAVY = {axis:'rgba(239,231,216,.34)', tick:'#9EACB9', name:'#E6E2D9'};
function figOpening(){
  const p = 0.3, NMAX = 400;
  // a fixed pseudo-random sequence, so the figure is the same on every load
  let s = 20261210; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const run = [0]; let K = 0; for(let n=1; n<=NMAX; n++){ if(rnd() < p) K++; run.push(K/n); }
  const se = n => Math.sqrt(p*(1-p)/n);
  const a = P.Axes({w:520, h:330, xr:[0,NMAX], yr:[0,0.72], grid:false, chrome:NAVY,
    xlabel:'N', xticksOverride:[100,200,300,400], yticksOverride:[0,0.3,0.6], pad:{l:48,r:26,t:24,b:40}});
  // the band p +/- two standard errors, in the page's ink; both start at N = 10
  a.curve(n=>n<10 ? NaN : p+2*se(n), {color:'rgba(230,226,217,.45)', width:1.4, n:400, anim:{delay:0}});
  a.curve(n=>n<10 ? NaN : p-2*se(n), {color:'rgba(230,226,217,.45)', width:1.4, n:400, anim:{delay:0}});
  // the fraction of shots that came out 1, after N shots
  a.curve(n=>n<10 ? NaN : run[Math.round(n)], {color:'#82C27B', width:2.2, n:400, anim:{delay:.4, sweep:'#E4F4E1'}});
  a.note(330, 0.5, 'p \\pm 2\\,\\mathrm{SE}', {fs:15, color:'#E6E2D9', anchor:'middle', tex:true});
  a.note(330, 0.14, '\\hat{p} = K/N', {fs:15, color:'#82C27B', anchor:'middle', tex:true});
  return a.svg();
}

/* A circuit as wires and layers: three qubits, four gates, and the layers
   drawn so that depth and gate count can be counted apart. H, then CNOT 0->1,
   then CNOT 1->2, then T on q2: each gate needs a wire the one before it has
   just used, so there are four layers. */
function figCircuit(){
  const Y = [48,104,160];
  const items = [
    wire(Y[0],60,420), wire(Y[1],60,420), wire(Y[2],60,420),
    {t:'text',x:50,y:Y[0]+5,anchor:'end',label:'q_{0}',tex:true,fs:15},
    {t:'text',x:50,y:Y[1]+5,anchor:'end',label:'q_{1}',tex:true,fs:15},
    {t:'text',x:50,y:Y[2]+5,anchor:'end',label:'q_{2}',tex:true,fs:15},
    gate(100,Y[0],'H',true)
  ].concat(cx(180,Y[0],Y[1])).concat(cx(260,Y[1],Y[2])).concat([
    /* The last gate sits on q2 and not on q0. On q0 it would be free to run
       beside the second CNOT, which would make the depth three and the
       caption false. */
    gate(340,Y[2],'T',true),
    /* the three layer boundaries, drawn faint and named below the wires */
    {t:'line',d:'M140,24 V184',color:C.rule},
    {t:'line',d:'M220,24 V184',color:C.rule},
    {t:'line',d:'M300,24 V184',color:C.rule},
    {t:'text',x:100,y:206,label:'layer 1',fs:13},
    {t:'text',x:180,y:206,label:'layer 2',fs:13},
    {t:'text',x:260,y:206,label:'layer 3',fs:13},
    {t:'text',x:340,y:206,label:'layer 4',fs:13},
    {t:'text',x:490,y:92,anchor:'middle',label:'4 gates',fs:16,color:C.mid},
    {t:'text',x:490,y:126,anchor:'middle',label:'depth 4',fs:16,color:C.out}
  ]);
  return growBlocks({w:560,h:220,items});
}

/* The circuit model of computation, as the four things it licenses. */
function figModel(){
  return growBlocks({w:560,h:130,items:[
    {t:'box',x:12,y:30,w:112,h:54,label:'prepare',fs:14,color:C.in},
    {t:'arrow',x1:124,y1:57,x2:152,y2:57},
    {t:'box',x:152,y:30,w:112,h:54,label:'apply gates',fs:14,color:C.h},
    {t:'arrow',x1:264,y1:57,x2:292,y2:57},
    {t:'box',x:292,y:30,w:112,h:54,label:'measure',fs:14,color:C.out},
    {t:'arrow',x1:404,y1:57,x2:432,y2:57},
    {t:'box',x:432,y:30,w:112,h:54,label:'repeat',fs:14,color:C.mid},
    {t:'text',x:68,y:112,label:'|0\\rangle^{\\otimes n}',tex:true,fs:14},
    {t:'text',x:208,y:112,label:'a fixed set',fs:13},
    {t:'text',x:348,y:112,label:'one basis',fs:13},
    {t:'text',x:488,y:112,label:'N\\text{ times}',tex:true,fs:14}
  ]});
}

/* Bit order: the picture, the ket and the vector index, all naming one
   state. */
function figOrder(){
  const items = [
    wire(48,80,200), wire(100,80,200), wire(152,80,200),
    {t:'text',x:70,y:53,anchor:'end',label:'q_{0}',tex:true,fs:15},
    {t:'text',x:70,y:105,anchor:'end',label:'q_{1}',tex:true,fs:15},
    {t:'text',x:70,y:157,anchor:'end',label:'q_{2}',tex:true,fs:15},
    {t:'text',x:214,y:54,anchor:'start',label:'0',fs:16,color:C.mid},
    {t:'text',x:214,y:106,anchor:'start',label:'0',fs:16,color:C.mid},
    {t:'text',x:214,y:158,anchor:'start',label:'1',fs:16,color:C.mid},
    {t:'text',x:400,y:58,anchor:'middle',label:'|q_{2}q_{1}q_{0}\\rangle = |100\\rangle',tex:true,fs:17,color:C.out},
    {t:'text',x:400,y:106,anchor:'middle',label:'x = 4q_{2}+2q_{1}+q_{0} = 4',tex:true,fs:15},
    {t:'text',x:400,y:152,anchor:'middle',label:'entry 4, printed "100"',fs:13}
  ];
  return growBlocks({w:560,h:190,items});
}

/* The same state prepared two ways: a chain and a tree. Same gate count, and
   the depth is what differs. The tree starts from q0: CNOT 0 to 1, then
   CNOT 0 to 2 and CNOT 1 to 3 together in one layer, drawn side by side
   between the two faint rules. */
function figDepth(){
  /* d opens the rows below the wires in the lecture view, where the names
     are 1.36 times larger */
  const d = P.labelScale()>1 ? 1 : 0;
  const items = [];
  const Y = [40,78,116,154];
  const name = (x,i) => ({t:'text',x,y:Y[i]+5,anchor:'end',label:'q_{'+i+'}',tex:true,fs:14});
  /* left: the chain — every CNOT waits for the one before it */
  Y.forEach((y,i)=>{ items.push(wire(y,52,250)); items.push(name(44,i)); });
  items.push({t:'text',x:150,y:18,label:'the chain',fs:14,color:C.in});
  items.push(gate(80,Y[0],'H',true));
  cx(124,Y[0],Y[1]).forEach(o=>items.push(o));
  cx(166,Y[1],Y[2]).forEach(o=>items.push(o));
  cx(208,Y[2],Y[3]).forEach(o=>items.push(o));
  items.push({t:'text',x:150,y:206+16*d,label:'4 gates, depth 4',fs:14});
  /* right: the tree — the last two CNOTs touch four different qubits, so they
     run together, and the two faint rules are what say so. */
  Y.forEach((y,i)=>{ items.push(wire(y,332,530)); items.push(name(324,i)); });
  items.push({t:'text',x:430,y:18,label:'the tree',fs:14,color:C.out});
  items.push(gate(360,Y[0],'H',true));
  cx(408,Y[0],Y[1]).forEach(o=>items.push(o));
  items.push({t:'line',d:'M438,26 V168',color:C.rule});
  items.push({t:'line',d:'M494,26 V168',color:C.rule});
  cx(452,Y[0],Y[2]).forEach(o=>items.push(o));
  cx(480,Y[1],Y[3]).forEach(o=>items.push(o));
  items.push({t:'text',x:466,y:184+6*d,label:'one layer',fs:13,color:C.out});
  items.push({t:'text',x:430,y:206+16*d,label:'4 gates, depth 3',fs:14});
  return growBlocks({w:560,h:216+16*d,items});
}

/* How much memory an exact statevector needs, against the qubit count.
   Logarithmic in the vertical, so the exponential is a straight line. */
function figState(){
  /* bytes = 16 * 2^n for complex128; the axis is log10 of that. */
  const a = P.Axes({w:560,h:280,xr:[0,60],yr:[0,19],
    xlabel:'n\\,(\\text{qubits})', ylabel:'\\text{bytes stored}',
    pad:{l:78,r:26,t:30,b:48}, xtarget:6,
    yticksOverride:P.decades(0,19).filter(v=>v%3===0), ytickfmt:P.decade});
  a.curve(n => Math.log10(16) + n*Math.log10(2), {color:C.in,width:2.6});
  a.hline(Math.log10(16e9),{color:C.rule,width:1.2,dash:'4 4'});
  a.note(2,10.6,'16\\text{ GB}',{fs:13,color:C.muted,tex:true});
  /* Both names sit below and to the right of their markers, which is the one
     side of a rising curve that is empty. */
  a.point(30,Math.log10(16)+30*Math.log10(2),{color:C.h,r:6});
  /* each name keeps its offset from its point in pixels times the label
     scale, so in the lecture view it moves away from the curve as it grows */
  const k = P.labelScale(), y30 = Math.log10(16)+30*Math.log10(2), y50 = Math.log10(16)+50*Math.log10(2);
  a.note(30+3*k,y30-(y30-8.2)*k,'n=30',{fs:13,color:C.h,anchor:'start',tex:true});
  a.point(50,Math.log10(16)+50*Math.log10(2),{color:C.err,r:6});
  a.note(50+2*k,y50-(y50-13.8)*k,'n=50',{fs:13,color:C.err,anchor:'start',tex:true});
  return a.svg();
}

/* The standard error of a probability read from N shots. Both axes
   logarithmic, so the one-over-root-N law is a straight line of slope -1/2. */
function figShots(){
  /* In the lecture view the axis name under the lower right corner is taller,
     so the frame reaches a little lower, and is drawn taller by as much, to
     keep the end of the line off it. The names beside the two points keep
     their offsets in pixels times the label scale. */
  const k = P.labelScale(), big = k>1;
  const a = P.Axes({w:560,h:big?296:280,xr:[1,7],yr:[big?-4.3:-4,0],
    xlabel:'N\\,(\\text{shots})', ylabel:'\\text{standard error}',
    pad:{l:78,r:26,t:30,b:48},
    xticksOverride:P.decades(1,7), xtickfmt:P.decade,
    yticksOverride:P.decades(-4,0), ytickfmt:P.decade});
  a.curve(L => Math.log10(0.5) - 0.5*L, {color:C.in,width:2.6});
  const p3 = Math.log10(0.5)-1.5, p5 = Math.log10(0.5)-2.5;
  a.point(3,p3,{color:C.h,r:6});
  a.note(3+0.1*k,p3+(-1.5-p3)*k,'1000\\text{ shots}: \\pm 0.016',{fs:13,color:C.h,tex:true});
  a.point(5,p5,{color:C.out,r:6});
  a.note(5+0.1*k,p5+(-2.6-p5)*k,'10^{5}: \\pm 0.0016',{fs:13,color:C.out,tex:true});
  return a.svg();
}

/* The principle of deferred measurement: the two circuits are the same. On
   the right, q0 stops being a qubit wire at the meter and carries a bit. */
function figMeasure(){
  const Y0 = 50, Y1 = 112;
  const items = [
    wire(Y0,60,250), wire(Y1,60,250),
    {t:'text',x:50,y:Y0+5,anchor:'end',label:'q_{0}',tex:true,fs:15},
    {t:'text',x:50,y:Y1+5,anchor:'end',label:'q_{1}',tex:true,fs:15}
  ].concat(cx(120,Y0,Y1)).concat([
    meter(200,Y0),
    {t:'text',x:155,y:162,label:'measure last',fs:14},
    /* the second circuit */
    wire(Y0,320,370-MW()/2), wire(Y1,320,530),
    {t:'text',x:310,y:Y0+5,anchor:'end',label:'q_{0}',tex:true,fs:15},
    {t:'text',x:310,y:Y1+5,anchor:'end',label:'q_{1}',tex:true,fs:15},
    meter(370,Y0)
  ]).concat(cwire(Y0,370+MW()/2,460)).concat([
    {t:'line',d:`M460,${Y0} V${Y1-17}`,color:C.out},
    gate(460,Y1,'X',true),
    {t:'text',x:425,y:162,label:'measure first',fs:14}
  ]);
  return growBlocks({w:560,h:176,items});
}

/* A dynamic circuit: measure, act on the bit, measure again. The qubit wire
   runs on after the first reading; the bit it produced goes down onto the
   classical wire and comes back up to switch the X. */
function figFeed(){
  const Q = 52, B = 128;
  const items = [
    wire(Q,60,500),
    {t:'text',x:50,y:Q+5,anchor:'end',label:'q_{0}',tex:true,fs:15},
    {t:'text',x:50,y:B+5,anchor:'end',label:'c',tex:true,fs:15},
    gate(100,Q,'H',true),
    meter(180,Q),
    {t:'line',d:`M180,${Q+17} V${B}`,color:C.out}
  ].concat(cwire(B,60,500)).concat([
    {t:'line',d:`M290,${B} V${Q+17}`,color:C.out},
    gate(290,Q,'X',true),
    {t:'text',x:300,y:100,anchor:'start',label:'if 1',fs:13,color:C.out},
    meter(390,Q),
    {t:'text',x:430,y:58,anchor:'start',label:'0',fs:16,color:C.out},
    {t:'text',x:390,y:108,label:'every time',fs:13,color:C.out}
  ]);
  return growBlocks({w:560,h:160,items});
}

/* One ideal gate, rewritten into a set a machine actually offers. */
function figIset(){
  return growBlocks({w:560,h:170,items:[
    {t:'text',x:60,y:18,label:'written',fs:13},
    {t:'text',x:338,y:18,label:'run',fs:13},
    {t:'box',x:12,y:32,w:96,h:54,label:'H',tex:true,fs:18,color:C.in},
    {t:'arrow',x1:108,y1:59,x2:148,y2:59},
    {t:'box',x:148,y:32,w:124,h:54,label:'R_{z}(\\pi/2)',tex:true,fs:15,color:C.h},
    {t:'box',x:276,y:32,w:124,h:54,label:'R_{x}(\\pi/2)',tex:true,fs:15,color:C.h},
    {t:'box',x:404,y:32,w:124,h:54,label:'R_{z}(\\pi/2)',tex:true,fs:15,color:C.h},
    {t:'box',x:12,y:106,w:96,h:54,label:'\\mathrm{CNOT}',tex:true,fs:15,color:C.in},
    {t:'arrow',x1:108,y1:133,x2:148,y2:133},
    {t:'box',x:148,y:106,w:124,h:54,label:'H',tex:true,fs:16,color:C.h},
    {t:'box',x:276,y:106,w:124,h:54,label:'\\mathrm{CZ}',tex:true,fs:15,color:C.h},
    {t:'box',x:404,y:106,w:124,h:54,label:'H',tex:true,fs:16,color:C.h}
  ]});
}

/* Routing: the two qubits a gate names are not neighbours on the chip. */
function figRoute(){
  const items = [];
  /* the coupling map: a line of four */
  /* the boxes grow with the names in the lecture view, about the same centres */
  const k = P.labelScale(), bw = 52*k, bh = 44*k;
  for(let i=0;i<4;i++){
    items.push({t:'box',x:92+i*125-bw/2,y:52-bh/2,w:bw,h:bh,label:'Q_{'+i+'}',tex:true,fs:15,color:C.mid});
    if(i<3) items.push({t:'line',d:`M${92+i*125+bw/2},52 H${217+i*125-bw/2}`,color:C.rule});
  }
  items.push({t:'text',x:140,y:130,anchor:'middle',label:'\\mathrm{CNOT}_{0\\to 3}',tex:true,fs:17,color:C.err});
  items.push({t:'arrow',x1:222,y1:124,x2:282,y2:124});
  items.push({t:'text',x:410,y:130,anchor:'middle',label:'2\\times 3 + 1 = 7\\ \\mathrm{CNOT}s',tex:true,fs:17,color:C.out});
  items.push({t:'text',x:140,y:160,label:'not a joined pair',fs:13,color:C.err});
  items.push({t:'text',x:410,y:160,label:'two SWAPs, then the gate',fs:13});
  return growBlocks({w:560,h:176,items});
}

/* The five things a resource claim has to name. */
function figClaimBox(){
  const rows = [
    ['task','what is produced, from what'],
    ['input model','how the data is reached'],
    ['accuracy','what probability, what error'],
    ['hardware model','qubits, connections, noise'],
    ['baseline','the best classical method']
  ];
  const items = [];
  rows.forEach(([k,v],i)=>{
    const y = 16 + i*42;
    /* Only the baseline carries the error tone, and the caption beside the
       figure names that one row. */
    items.push({t:'box',x:20,y,w:150,h:34,label:k,fs:14,color:i>=4?C.err:C.h});
    items.push({t:'text',x:188,y:y+22,anchor:'start',label:v,fs:14});
  });
  return growBlocks({w:560,h:226,items});
}

/* One logical qubit as a protected encoding and the control loop that keeps it
   useful. The threshold condition sits below the loop because it is a
   condition on the whole construction, not another step inside it. */
function figFault(){
  /* In the lecture view the names in the boxes are 1.36 times larger and no
     longer fit 122 px, so the boxes and the frame widen together. */
  const bw = P.labelScale()>1 ? 152 : 122, W = 4*bw + 3*20 + 12, bx = i => 6 + i*(bw+20);
  const box = (i,label,color) => ({t:'box',x:bx(i),y:24,w:bw,h:52,label,fs:13,color});
  const arr = i => ({t:'arrow',x1:bx(i)+bw,y1:50,x2:bx(i+1),y2:50});
  return growBlocks({w:W,h:200,items:[
    box(0,'physical qubits',C.in), arr(0),
    box(1,'syndrome checks',C.h), arr(1),
    box(2,'decoder',C.mid), arr(2),
    box(3,'correction',C.out),
    {t:'text',x:W/2,y:104,label:'one logical qubit',fs:14,color:C.out},
    {t:'line',d:`M${W*3/28},118 H${W*25/28}`,color:C.rule},
    {t:'text',x:W/4,y:146,label:'space overhead',fs:14,color:C.err},
    {t:'text',x:W*3/4,y:146,label:'time overhead',fs:14,color:C.err},
    {t:'text',x:W/2,y:184,label:'p < p_{\\mathrm{th}}',tex:true,fs:16,color:C.h}
  ]});
}

/* The Ramsey sandwich: a phase written between two Hadamards comes out as a
   population, and the curve is what is actually measured. */
function figRamsey(){
  const a = P.Axes({w:560,h:280,xr:[0,360],yr:[0,1.34],
    xlabel:'\\varphi\\,(\\text{degrees})', ylabel:'p(0)',
    pad:{l:68,r:26,t:30,b:48}, xtarget:5, yticksOverride:[0,0.25,0.5,0.75,1]});
  a.curve(d => Math.cos(d*D2R/2)**2, {color:C.in,width:2.6,n:361});
  /* The frame is taller than the curve so that every name has a band of its
     own above it. A name laid on the curve is what `textclash.js` fires on. */
  a.point(90,0.5,{color:C.h,r:6});
  /* in the lecture view both names rise a little, clear of the curve */
  const d = P.labelScale()>1 ? 1 : 0;
  a.note(96,0.62+0.04*d,'\\varphi=90^{\\circ}: \\text{ a fair coin}',{fs:13,color:C.h,tex:true});
  a.point(180,0,{color:C.out,r:6});
  a.note(180,0.34+0.06*d,'\\varphi=180^{\\circ}: \\text{ always } 1',{fs:13,color:C.out,anchor:'middle',tex:true});
  a.note(178,1.22,'p(0)=\\cos^{2}(\\varphi/2)',{fs:14,color:C.in,anchor:'middle',tex:true});
  return a.svg();
}

/* The copier that works on the basis and fails on everything else. */
function figClone(){
  const items = [
    wire(56,80,230), wire(120,80,230),
    {t:'text',x:70,y:61,anchor:'end',label:'|\\psi\\rangle',tex:true,fs:15},
    {t:'text',x:70,y:125,anchor:'end',label:'|0\\rangle',tex:true,fs:15}
  ].concat(cx(155,56,120)).concat([
    {t:'text',x:155,y:164,label:'the obvious copier',fs:13},
    {t:'text',x:400,y:40,anchor:'middle',label:'|0\\rangle \\mapsto |00\\rangle',tex:true,fs:16,color:C.out},
    {t:'text',x:400,y:74,anchor:'middle',label:'|1\\rangle \\mapsto |11\\rangle',tex:true,fs:16,color:C.out},
    {t:'text',x:400,y:118,anchor:'middle',label:'|{+}\\rangle \\mapsto \\tfrac{1}{\\sqrt2}(|00\\rangle+|11\\rangle)',tex:true,fs:16,color:C.err},
    {t:'text',x:400,y:152,anchor:'middle',label:'entangled, not copied',fs:13,color:C.err}
  ]);
  return growBlocks({w:560,h:180,items});
}

/* The teleportation circuit, whole, with the classical wires drawn as the
   double lines they are. With `marks`, the three states the derivation names
   are written above the places they are taken, instead of the stage names
   below. */
function figTele(marks){
  const Y0=44, Y1=100, Y2=156;
  const items = [
    wire(Y0,78,292), wire(Y1,78,292), wire(Y2,78,540),
    {t:'text',x:70,y:Y0+5,anchor:'end',label:'|\\psi\\rangle',tex:true,fs:15},
    {t:'text',x:70,y:Y1+5,anchor:'end',label:'|0\\rangle',tex:true,fs:15},
    {t:'text',x:70,y:Y2+5,anchor:'end',label:'|0\\rangle',tex:true,fs:15},
    /* stage 1: the Bell pair on q1 and q2 */
    gate(104,Y1,'H',true)
  ].concat(cx(146,Y1,Y2)).concat(
    /* stage 2: the Bell-basis rotation on q0 and q1 */
    cx(204,Y0,Y1)).concat([
    gate(250,Y0,'H',true),
    /* stage 3: the two measurements */
    meter(316,Y0), meter(316,Y1)
    /* stage 4: the classical wires, down to the two corrections. m1, from q1,
       chooses the X; m0, from q0, chooses the Z, and the X is applied first.
       Crossing these two wires produces a circuit that repairs one branch in
       four and looks entirely reasonable. */
  ]).concat(cwire(Y1,316+MW()/2,410)).concat(cwire(Y0,316+MW()/2,470)).concat([
    {t:'line',d:`M410,${Y1} V${Y2-17}`,color:C.out},
    {t:'line',d:`M470,${Y0} V${Y2-17}`,color:C.out},
    gate(410,Y2,'X',true,34,C.out),
    gate(470,Y2,'Z',true,34,C.out),
    {t:'text',x:410,y:Y1-8,label:'m_{1}',tex:true,fs:13,color:C.out},
    {t:'text',x:470,y:Y0-8,label:'m_{0}',tex:true,fs:13,color:C.out}
  ]);
  if(marks){
    [[174,'|\\Psi_{0}\\rangle'],[227,'|\\Psi_{1}\\rangle'],[280,'|\\Psi_{2}\\rangle']].forEach(([x,l])=>{
      items.push({t:'line',d:`M${x},28 V174`,color:C.rule});
      items.push({t:'text',x,y:194,label:l,tex:true,fs:15,color:C.mid});
    });
  } else {
    [174,280,352].forEach(x=>items.push({t:'line',d:`M${x},24 V174`,color:C.rule}));
    items.push({t:'text',x:120,y:194,label:'pair',fs:13});
    items.push({t:'text',x:227,y:194,label:'rotate',fs:13});
    items.push({t:'text',x:316,y:194,label:'read',fs:13});
    items.push({t:'text',x:446,y:194,label:'correct',fs:13});
  }
  return growBlocks({w:560,h:206,items});
}

/* The four branches, each with its probability and its correction. The
   correction column is the operator tone throughout, because every entry in
   it is the same kind of thing. */
function figBranch(){
  const rows = [
    ['00','|\\psi\\rangle','\\text{nothing}'],
    ['01','Z|\\psi\\rangle','Z'],
    ['10','X|\\psi\\rangle','X'],
    ['11','XZ|\\psi\\rangle','X\\text{, then }Z']
  ];
  const items = [
    {t:'text',x:62,y:26,anchor:'middle',label:'m_{1}m_{0}',tex:true,fs:14},
    {t:'text',x:176,y:26,anchor:'middle',label:'probability',fs:14},
    {t:'text',x:312,y:26,anchor:'middle',label:'Bob holds',fs:14},
    {t:'text',x:460,y:26,anchor:'middle',label:'Bob applies',fs:14},
    {t:'line',d:'M20,40 H540',color:C.rule}
  ];
  rows.forEach(([m,b,c],i)=>{
    const y = 74 + i*40;
    items.push({t:'text',x:62,y,anchor:'middle',label:m,fs:16,color:C.ink});
    items.push({t:'text',x:176,y,anchor:'middle',label:'0.25',fs:15});
    items.push({t:'text',x:312,y,anchor:'middle',label:b,tex:true,fs:16});
    items.push({t:'text',x:460,y,anchor:'middle',label:c,tex:true,fs:16,color:C.h});
  });
  return growBlocks({w:560,h:210,items});
}

/* Bob's qubit before and after the two bits arrive, as points of the ball.
   Isotropic: 540 px over an x span of 7.65 and 198 px over a y span of 2.805,
   both 70.6 px to the unit, so both balls are drawn as circles. An
   anisotropic frame here would draw the one object the scene is about as an
   ellipse. */
function figNosig(){
  const a = P.Axes({w:600,h:258,xr:[-1.65,6.00],yr:[-1.50,1.305],
    pad:{l:30,r:30,t:30,b:30}, xticksOverride:[], yticksOverride:[],
    grid:false, zeroAxes:false, arrows:false});
  const circle = (cx,cy)=>{ const p=[]; for(let i=0;i<=220;i++){ const s=2*Math.PI*i/220;
    p.push([cx+Math.cos(s), cy+Math.sin(s)]); } return p; };
  a.poly(circle(0,0),{color:C.grid,width:1.6});
  a.poly(circle(4.3,0),{color:C.grid,width:1.6});
  a.point(0,0,{color:C.err,r:7});
  a.note(0,-1.30,'\\text{before the bits: } I/2',{fs:14,color:C.err,anchor:'middle',dy:14,tex:true});
  a.poly([[4.3,0],[4.3+0.55,0.83]],{color:C.out,width:2.6});
  a.point(4.3+0.55,0.83,{color:C.out,r:7});
  a.note(4.3,-1.30,'\\text{after the bits: } |\\psi\\rangle',{fs:14,color:C.out,anchor:'middle',dy:14,tex:true});
  return a.svg();
}

/* The resource ledger of one teleportation, and the fidelity a protocol has to
   beat before it is entitled to the word. */
function figAccount(){
  return growBlocks({w:560,h:176,items:[
    {t:'box',x:12,y:24,w:150,h:46,label:'1 Bell pair',fs:14,color:C.in},
    {t:'box',x:12,y:84,w:150,h:46,label:'2 classical bits',fs:14,color:C.out},
    {t:'arrow',x1:162,y1:77,x2:204,y2:77},
    {t:'box',x:204,y:54,w:140,h:46,label:'1 qubit moved',fs:14,color:C.mid},
    {t:'text',x:87,y:160,label:'both used up',fs:13},
    {t:'text',x:274,y:128,label:'original destroyed',fs:13},
    {t:'text',x:460,y:46,anchor:'middle',label:'F_{\\text{avg}} \\le \\tfrac23',tex:true,fs:17,color:C.err},
    {t:'text',x:460,y:72,anchor:'middle',label:'no entanglement',fs:13,color:C.err},
    {t:'text',x:460,y:122,anchor:'middle',label:'F_{\\text{avg}} = \\tfrac{2f+1}{3}',tex:true,fs:16,color:C.out},
    {t:'text',x:460,y:152,anchor:'middle',label:'\\text{a pair of quality }f',tex:true,fs:13}
  ]});
}

/* The oracle as a box that is only ever asked questions. */
function figOracle(){
  return growBlocks({w:560,h:176,items:[
    {t:'box',x:200,y:30,w:160,h:100,label:'U_{f}',tex:true,fs:22,color:C.h},
    {t:'arrow',x1:60,y1:62,x2:200,y2:62,label:'|y\\rangle',tex:true,color:C.in},
    {t:'arrow',x1:60,y1:108,x2:200,y2:108,label:'|x\\rangle',tex:true,color:C.in},
    {t:'arrow',x1:360,y1:62,x2:500,y2:62,label:'|y \\oplus f(x)\\rangle',tex:true,color:C.out},
    {t:'arrow',x1:360,y1:108,x2:500,y2:108,label:'|x\\rangle',tex:true,color:C.out},
    {t:'text',x:280,y:160,label:'one query',fs:14}
  ]});
}

/* Phase kickback: the target is prepared in the state the flip cannot change,
   so the answer comes back as a sign on the other register. */
function figKick(){
  return growBlocks({w:560,h:176,items:[
    {t:'text',x:280,y:42,anchor:'middle',label:'X|{-}\\rangle = -|{-}\\rangle',tex:true,fs:18,color:C.h},
    {t:'text',x:280,y:72,anchor:'middle',label:'an eigenstate of the flip',fs:14},
    {t:'text',x:280,y:124,anchor:'middle',label:'U_{f}\\,|x\\rangle|{-}\\rangle = (-1)^{f(x)}\\,|x\\rangle|{-}\\rangle',tex:true,fs:18,color:C.mid},
    {t:'text',x:280,y:156,anchor:'middle',label:'the sign lands on the first register',fs:14,color:C.out}
  ]});
}

/* Amplitude amplification, drawn where it happens: the plane spanned by the
   marked and unmarked states. Isotropic: 380 px over an x span of 2.375 and
   224 px over a y span of 1.40, both exactly 160 px to the unit, so the angle
   theta is drawn at its true size, the unit arc is a circle and the
   reflection is a reflection. */
function figGeom(){
  const a = P.Axes({w:444,h:284,xr:[-0.30,2.075],yr:[-0.33,1.07],
    pad:{l:32,r:32,t:30,b:30}, xticksOverride:[], yticksOverride:[],
    grid:false, zeroAxes:false, arrows:false});
  const th = 22*D2R;
  a.poly([[0,0],[1.05,0]],{color:C.rule,width:1.4});
  a.poly([[0,0],[0,1.02]],{color:C.rule,width:1.4});
  a.note(1.07,0,'|B\\rangle',{fs:14,color:C.muted,dy:5,tex:true});
  a.note(0,1.05,'|G\\rangle',{fs:14,color:C.muted,anchor:'middle',tex:true});
  /* the unit arc the three states all sit on */
  const arc=[]; for(let i=0;i<=90;i++){ const s=Math.PI/2*i/90; arc.push([Math.cos(s),Math.sin(s)]); }
  a.poly(arc,{color:C.grid,width:1.2,dash:'3 4'});
  /* the starting state */
  a.poly([[0,0],[Math.cos(th),Math.sin(th)]],{color:C.in,width:2.6});
  a.point(Math.cos(th),Math.sin(th),{color:C.in,r:6});
  a.note(Math.cos(th),Math.sin(th),'|s\\rangle',{fs:14,color:C.in,dx:10,dy:-6,tex:true});
  /* the reflected state, below the axis */
  a.poly([[0,0],[Math.cos(th),-Math.sin(th)]],{color:C.h,width:2.2});
  a.point(Math.cos(th),-Math.sin(th),{color:C.h,r:5.5});
  a.note(Math.cos(th),-Math.sin(th),'O_{f}|s\\rangle',{fs:14,color:C.h,dx:10,dy:10,tex:true});
  /* one full iteration */
  const t3 = 3*th;
  a.poly([[0,0],[Math.cos(t3),Math.sin(t3)]],{color:C.out,width:2.6});
  a.point(Math.cos(t3),Math.sin(t3),{color:C.out,r:6});
  a.note(Math.cos(t3),Math.sin(t3),'DO_{f}|s\\rangle',{fs:14,color:C.out,dx:10,dy:-6,tex:true});
  /* the angle from the horizontal, drawn as an arc */
  const a1=[]; for(let i=0;i<=30;i++){ const s=th*i/30; a1.push([0.40*Math.cos(s),0.40*Math.sin(s)]); }
  a.poly(a1,{color:C.in,width:1.6});
  a.note(0.44,0.05,'\\theta',{fs:14,color:C.in,tex:true});
  const a2=[]; for(let i=0;i<=30;i++){ const s=th+2*th*i/30; a2.push([0.62*Math.cos(s),0.62*Math.sin(s)]); }
  a.poly(a2,{color:C.out,width:1.8});
  a.note(0.60,0.35,'2\\theta',{fs:14,color:C.out,tex:true});
  a.note(1.25,0.80,'\\sin\\theta=\\sqrt{M/N}',{fs:14,color:C.muted,anchor:'start',tex:true});
  return a.svg();
}

/* The success probability against the iteration count, with the optimum and
   the overshoot both on the same axes. */
function figIter(){
  const N = 1024, M = 1, th = Math.asin(Math.sqrt(M/N));
  /* The vertical range reaches past one so that the names have a band of
     their own. A probability cannot enter it, so nothing can collide. */
  const a = P.Axes({w:560,h:280,xr:[0,60],yr:[0,1.34],
    xlabel:'r\\,(\\text{iterations})', ylabel:'P_{\\text{good}}',
    pad:{l:70,r:26,t:30,b:48}, xtarget:6, yticksOverride:[0,0.25,0.5,0.75,1]});
  a.curve(r => Math.sin((2*r+1)*th)**2, {color:C.in,width:2.4,n:600});
  a.point(25, Math.sin(51*th)**2, {color:C.out,r:7});
  a.note(25, 1.16,'r=25:\\;0.9995',{fs:13,color:C.out,anchor:'middle',tex:true});
  a.point(50, Math.sin(101*th)**2, {color:C.err,r:7});
  a.note(50, P.labelScale()>1 ? 0.42 : 0.30,'r=50:\\;0.0002',{fs:13,color:C.err,anchor:'middle',tex:true});
  a.vline(25,{color:C.rule,width:1.2,dash:'3 4'});
  a.note(58,1.16,'N=1024,\\;M=1',{fs:13,color:C.muted,anchor:'end',tex:true});
  return a.svg();
}

/* Grover's claim, laid against the five things a claim has to name. */
function figGroverClaim(){
  const rows = [
    ['task','\\text{find }x\\text{ with }f(x)=1',C.h,true],
    ['input model','a reversible oracle',C.h],
    ['accuracy','0.9995\\text{, if }M\\text{ is known}',C.h,true],
    ['hardware model','ideal qubits, no correction',C.err],
    ['baseline','\\text{about }N/2\\text{ queries}',C.err,true]
  ];
  const items = [];
  rows.forEach(([k,v,col,tex],i)=>{
    const y = 14 + i*40;
    items.push({t:'box',x:20,y,w:150,h:32,label:k,fs:14,color:col});
    items.push({t:'text',x:188,y:y+21,anchor:'start',label:v,tex:!!tex,fs:14});
  });
  /* Twenty-five and not thirty-two: the optimum is (pi/4) sqrt(N) and not
     sqrt(N), and the worked example beside this figure uses twenty-five. */
  items.push({t:'text',x:280,y:236,anchor:'middle',label:'25\\text{ queries against }512',tex:true,fs:17,color:C.out});
  return growBlocks({w:560,h:252,items});
}

/* The chapter as one ladder. */
function figLadder(){
  return P.blocks({w:760,h:200,items:[
    {t:'box',x:24,y:44,w:150,h:56,label:'a circuit',fs:13,color:C.in},
    {t:'arrow',x1:174,y1:72,x2:214,y2:72},
    {t:'box',x:214,y:44,w:150,h:56,label:'a run',fs:13,color:C.h},
    {t:'arrow',x1:364,y1:72,x2:404,y2:72},
    {t:'box',x:404,y:44,w:150,h:56,label:'a protocol',fs:13,color:C.out},
    {t:'arrow',x1:554,y1:72,x2:594,y2:72},
    {t:'box',x:594,y:44,w:146,h:56,label:'a claim',fs:13,color:C.mid},
    {t:'text',x:99,y:124,label:'gates in layers',fs:12},
    {t:'text',x:289,y:124,label:'shots, and a compiler',fs:12},
    {t:'text',x:479,y:124,label:'teleportation, Grover',fs:12},
    {t:'text',x:667,y:124,label:'five things, or nothing',fs:12},
    {t:'text',x:380,y:170,label:'Each step is the one before it, run on something that is not ideal.',fs:12.5}
  ]});
}

/* Small sketches for the projects deck. The projects page is always navy, so
   they are drawn in the dark-page signal tints, following the reference
   course's own summary-card glyphs. */
const G = (()=>{
  const sv = b => `<svg viewBox="0 0 92 44">${b}</svg>`;
  const ln = (d,c,w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w||2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const CY='#4FBECE', GR='#82C27B', RD='#E8785F', VI='#AC99DC', AM='#E5B255';
  return {
    depth: sv(ln('M4 36 H30',CY,2)+ln('M4 24 H44',CY,2)+ln('M4 12 H58',CY,2)
              +ln('M4 36 V6',GR,1.4)+`<circle cx="4" cy="36" r="2.4" fill="${GR}"/>`
              +`<circle cx="4" cy="24" r="2.4" fill="${GR}"/><circle cx="4" cy="12" r="2.4" fill="${GR}"/>`),
    shots:  sv(ln('M4 38 H90',VI,1)+[0,1,2,3,4,5].map(k=>{ const x=10+k*14, h=6+((k*37)%20);
              return ln(`M${x} 38 V${38-h}`,CY,2); }).join('')
              +ln('M4 22 Q46 10 88 22',AM,1.4,'4 3')),
    swap:   sv(ln('M4 14 H88',CY,1.6)+ln('M4 30 H88',GR,1.6)
              +ln('M30 8 L30 20 L50 20 L50 32 L50 20 L30 20',RD,1.6)
              +`<circle cx="30" cy="14" r="3" fill="${RD}"/><circle cx="50" cy="26" r="3" fill="${RD}"/>`),
    defer:  sv(ln('M4 14 H40',CY,1.6)+ln('M40 14 V26',CY,1.4)+ln('M40 26 H88',AM,1.6)
              +`<circle cx="40" cy="14" r="3.4" fill="${GR}"/>`
              +ln('M60 26 V38 H30 V26',VI,1.4)+`<circle cx="30" cy="26" r="3" fill="${VI}"/>`)
  };
})();

/* ---- "Around Us" galleries, one a section, adapted from the reference
   course's realGallery (signals-and-systems/build/src/82_scenes_m1.js).
   No src field: these scenes carry no textbook anchor of their own, since the
   photo and its caption are the content, not a page of the syllabus. */
const EXG = o => Object.assign({w:520,h:230,pad:{l:56,r:22,t:22,b:38},ytarget:3}, o);
function realGallery(cfg){
  return { id:cfg.id, module:'M5', nav:cfg.nav, title:cfg.title,
    objective:cfg.objective, keywords:cfg.keywords,
    budget:cfg.budget||'A gallery of two everyday examples; each figure is one worked case.',
    slide:true, steps:cfg.notes.length-1, blocks:[
    {t:'eyebrow', text:cfg.eyebrow},
    {t:'title', text:cfg.title},
    {t:'cols', ratio:'c-8-4', fill:true, left:[
      {t:'grid', cols:2, gap:'18px 22px', items:cfg.figs.map(([svg,cap])=>
        [{t:'fig', frame:true, svg, caption:cap}])}
    ], right:[{t:'grid', cols:1, gap:'12px', items:[
        [{t:'fig', svg:()=>`<img class="photo" src="${IMG[cfg.photo[0]]}" alt="${cfg.photo[1]}">`, caption:cfg.photo[2]}]
      ]}].concat(cfg.notes.map((n,i)=>i ? {t:'reveal', at:i, items:[n]} : n))}
  ]};
}

/* Shot-noise SE against N at p=0.5, log-log so 1/sqrt(N) is a straight line. */
function figRealShots(){
  /* in the lecture view the frame is taller and reaches lower, so the name
     under the last point stays clear of the bottom of the frame */
  const a = P.Axes(EXG({h:P.labelScale()>1?270:230,xr:[Math.log10(20),Math.log10(20000)],yr:[Math.log10(P.labelScale()>1?0.002:0.003),Math.log10(0.13)],
    xlabel:'N\\ (\\text{shots})', ylabel:'\\mathrm{SE}(\\hat p)', xticksOverride:[], yticksOverride:[]}));
  const lx=n=>Math.log10(n), ly=se=>Math.log10(se);
  a.curve(t=>{ const N=Math.pow(10,t); return ly(Math.sqrt(0.25/N)); },{color:C.in,n:200});
  [[100,0.05],[10000,0.005]].forEach(([N,se])=>{
    a.point(lx(N),ly(se),{color:C.out,r:4.4});
    /* In the lecture view the larger names go below and to the left of their
       points, under the falling line, and the formula moves into the empty
       upper right, away from the axis name. */
    if(P.labelScale()>1) a.note(lx(N),ly(se),`N=${N}`,{fs:11.5,color:C.muted,anchor:'end',dx:-8,dy:14*P.labelScale()});
    else a.note(lx(N),ly(se),`N=${N}`,{fs:11.5,color:C.muted,dx:8,dy:-6});
  });
  if(P.labelScale()>1) a.note(lx(700),ly(0.06),'\\mathrm{SE}=\\sqrt{0.25/N}',{tex:true,fs:12.5,color:C.in});
  else a.note(lx(30),ly(0.11),'\\mathrm{SE}=\\sqrt{0.25/N}',{tex:true,fs:12.5,color:C.in});
  return a.svg();
}

/* The estimate p-hat with its +-2 SE band, at two shot counts, same true p. */
function figRealBand(){
  const a = P.Axes(EXG({xr:[0,2],yr:[0.25,0.55],ylabel:'\\hat p',xstep:1,
    xticksOverride:[0.5,1.5], xtickfmt:()=>''}));
  const p=0.4, cases=[[0.5,200],[1.5,2000]];
  cases.forEach(([x,N])=>{
    const se=Math.sqrt(p*(1-p)/N);
    a.poly([[x,p-2*se],[x,p+2*se]],{color:C.mid,width:2.4});
    a.poly([[x-0.12,p-2*se],[x+0.12,p-2*se]],{color:C.mid,width:2.4});
    a.poly([[x-0.12,p+2*se],[x+0.12,p+2*se]],{color:C.mid,width:2.4});
    a.point(x,p,{color:C.in,r:5});
    a.note(x,0.25,`N{=}${N}`,{tex:true,fs:12,color:C.muted,anchor:'middle',dy:22});
  });
  a.hline(p,{color:C.muted,dash:'3 4'});
  a.note(1.98,p,'p=0.4',{tex:true,fs:11.5,color:C.muted,anchor:'end',dy:-6});
  return a.svg();
}

/* The Ramsey fringe p(0)=cos^2(phi/2) against the phase, two full periods. */
function figRealFringe(){
  const a = P.Axes(EXG({xr:[0,720],yr:[-0.08,1.12],xlabel:'\\varphi\\ (^\\circ)',ylabel:'p(0)',xstep:180}));
  a.curve(phi=>Math.cos(phi*Math.PI/360)**2,{color:C.in,n:900});
  [0,180,360,540,720].forEach(phi=>a.vline(phi,{color:C.grid,opacity:0.5}));
  return a.svg();
}

/* The fringe run out in time, with its oscillation shrinking inside the T2
   envelope: the same curve the note beside m5-ramsey names but never draws. */
function figRealDecay(){
  const T2=1, domega=6*Math.PI;
  const a = P.Axes(EXG({xr:[0,2.2],yr:[-1.08,1.08],xlabel:'t/T_{2}^{*}',ylabel:'p(0)-p(1)'}));
  a.curve(t=>Math.exp(-t/T2),{color:C.muted,dash:'4 4',n:300});
  a.curve(t=>-Math.exp(-t/T2),{color:C.muted,dash:'4 4',n:300});
  a.curve(t=>Math.exp(-t/T2)*Math.cos(domega*t),{color:C.in,n:900});
  a.note(1.55,0.55,'e^{-t/T_{2}^{*}}',{tex:true,fs:12.5,color:C.muted});
  return a.svg();
}

/* Grover success probability against iteration count, N=64, M=1: the peak
   near the optimum and the overshoot past it. */
function figRealGrover(){
  const N=64, M=1, th=Math.asin(Math.sqrt(M/N));
  const a = P.Axes(EXG({xr:[0,13],yr:[0,1.08],xlabel:'r\\ (\\text{iterations})',ylabel:'P(\\text{success})',xstep:3}));
  const pts=[]; for(let r=0;r<=13;r++) pts.push([r,Math.sin((2*r+1)*th)**2]);
  a.poly(pts,{color:C.in,width:2.2});
  pts.forEach(([r,p])=>a.point(r,p,{color:C.in,r:3.4}));
  a.point(6,Math.sin(13*th)**2,{color:C.out,r:5});
  a.note(6,Math.sin(13*th)**2,'r_{*}=6',{tex:true,fs:12,color:C.out,dx:8,dy:-8});
  return a.svg();
}

/* Query counts, quantum against classical, over four decades of N. */
function figRealQueries(){
  const a = P.Axes(EXG({xr:[Math.log10(16),Math.log10(65536)],yr:[Math.log10(3),Math.log10(35000)],
    xlabel:'N',ylabel:'\\text{queries}',xticksOverride:[],yticksOverride:[]}));
  const lx=n=>Math.log10(n);
  a.curve(t=>Math.log10(Math.PI/4*Math.sqrt(Math.pow(10,t))),{color:C.in,n:200});
  a.curve(t=>Math.log10(Math.pow(10,t)/2),{color:C.mid,n:200});
  a.note(lx(40),Math.log10(Math.PI/4*Math.sqrt(65536))-0.05,'\\tfrac{\\pi}{4}\\sqrt{N}',{tex:true,fs:12.5,color:C.in,anchor:'start'});
  a.note(lx(65536),Math.log10(65536/2)+0.36,'N/2',{tex:true,fs:12.5,color:C.mid,anchor:'end'});
  return a.svg();
}

const SC = [

/* ---------------------------------------------------------------- 5.0.1 -- */
{ id:'m5-open', module:'M5', nav:'Module 5 opening', title:'Circuits and Protocols',
  objective:'Say what this chapter adds to the gates of chapter 4, and name the three objects it keeps apart.',
  keywords:'circuit model overview module 5 program run shots protocol teleportation grover resource claim introduction',
  src:'L8 · a circuit is an abstract program', dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 5 · Circuits and protocols'},
  {t:'title', level:1, text:'Circuits and Protocols'},
  {t:'lede', text:'Chapter 4 finished the gates. Nothing new about quantum mechanics is needed after that. What is still missing is everything about running the gates: what a circuit is as an object, what a machine gives back when it runs one, what a compiler does to it first, and how to say honestly what any of it cost.'},
  {t:'cols', ratio:'c-6-6', left:[
    {t:'raw', html:`<div style="margin-top:16px">
      <div style="font-family:var(--mono);font-size:12.5px;letter-spacing:.14em;color:var(--slate);margin-bottom:10px">THE ENTIRE MODULE, IN TWO LINES</div></div>`},
    {t:'eq', tex:'|0\\rangle^{\\otimes n} \\;\\xrightarrow{\\;U_{d}\\cdots U_{2}U_{1}\\;}\\; |\\psi\\rangle \\;\\xrightarrow{\\;\\text{measure}\\;}\\; x \\in \\{0,1\\}^{n}', label:'One shot'},
    {t:'eq', tex:'\\hat{p}=\\frac{K}{N}, \\qquad \\mathrm{SE}(\\hat{p}) = \\sqrt{\\frac{p(1-p)}{N}}', label:'A run of N shots'},
    {t:'note', kind:'ok', head:'Purpose of the circuit model', html:'<span style="color:var(--graphite)">A circuit is a program, a run is an experiment repeated many times, and the result is a table of counts. The state in the middle is never handed to anyone: a simulator can print it and a machine cannot.</span>'}
  ], right:[
    {t:'fig', svg:()=>figOpening()}
  ]}
]},

/* ---------------------------------------------------------------- 5.1.1 -- */
{ id:'m5-circuit', module:'M5', nav:'Quantum Circuits', title:'Quantum Circuits',
  objective:'Read a circuit diagram: wires, gates, layers, and the order the gates act in.',
  keywords:'quantum circuit diagram wires gates layers program abstract not hardware time left to right qubit lines',
  src:'L8 · building an abstract circuit', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · The circuit model'},
  {t:'title', text:'Quantum Circuits'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCircuit(),
      caption:'Three qubits and four gates, with the layer boundaries drawn faint. Each gate needs a wire the gate before it has just used, so the depth equals the gate count here. That is the unusual case.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'A diagram is not a schedule and not a layout', html:'The lines are not wires on a chip and the spacing is not a duration. Two qubits drawn side by side may be far apart on the hardware.'}]},
  ], right:[
    {t:'eq', key:true, label:'A circuit', tex:'\\begin{aligned} &\\text{one line a qubit, time left to right} \\\\ &\\text{gate count} = \\text{gates}, \\qquad \\text{depth} = \\text{layers} \\end{aligned}',
      note:'A circuit is a <b>program</b>: a list of gates and the order they run in. Gates on different qubits with nothing between them may run at the same moment, and a set of gates that run together is a <b>layer</b>.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'|000\\rangle \\;\\longmapsto\\; \\tfrac{1}{\\sqrt2}\\left(|000\\rangle + e^{i\\pi/4}|111\\rangle\\right)',
        note:'$H$ makes $q_{0}$ into $|{+}\\rangle$, the first CNOT copies that bit into $q_{1}$, the second into $q_{2}$, and $T$ puts a phase on the $|111\\rangle$ term. Two outcomes, each with probability $0.5$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A three-qubit circuit: $H$ on each of the three qubits, then $\\mathrm{CNOT}_{0\\to1}$.<div class="nsep"></div>What are its gate count and its depth?',
        ask:{key:'m5-circuit', choices:['4 gates, depth 2','4 gates, depth 4','2 gates, depth 2'], answer:0,
          why:'The three Hadamards act on different qubits, so they form one layer. The CNOT needs $q_{0}$ and $q_{1}$ afterwards and forms the second.'}}]}
  ]}
]},

/* Worked example: the three-qubit circuit followed gate by gate, with its outcome probabilities. */
{ id:'m5-circuit-ex', module:'M5', nav:'Worked example · following a circuit gate by gate', title:'Worked Example: Following a Circuit Gate by Gate',
  objective:'Follow a three-qubit state through four gates, one at a time, and read off the outcome probabilities.',
  keywords:'worked example circuit GHZ hadamard CNOT T gate state after each gate probabilities',
  src:'L8 · building an abstract circuit', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Worked example'},
  {t:'title', text:'Worked Example: Following a Circuit Gate by Gate'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCircuit(),
      caption:'Three qubits and four gates, one layer each. The steps beside it write the state after every layer.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Expecting the $T$ gate to change the counts. It multiplies one amplitude by a phase of modulus one, so $|e^{i\\pi/4}/\\sqrt2|^{2}=\\tfrac12$ as before. Only a later gate that mixes terms could turn it into a probability.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$|000\\rangle$, then $H$ on $q_{0}$, $\\mathrm{CNOT}_{0\\to1}$, $\\mathrm{CNOT}_{1\\to2}$ and $T$ on $q_{2}$.<div class="nsep"></div>What is the probability of reading $111$?',
      ask:{key:'m5-circuit-ex', choices:['$\\tfrac12$','$\\tfrac14$','$\\tfrac18$'], answer:0,
        why:'The final state is $\\tfrac{1}{\\sqrt2}(|000\\rangle+e^{i\\pi/4}|111\\rangle)$, and $|e^{i\\pi/4}|^{2}=1$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The Hadamard', tex:'|000\\rangle\\;\\xrightarrow{\\;H\\text{ on }q_{0}\\;}\\;\\tfrac{1}{\\sqrt2}\\left(|000\\rangle+|001\\rangle\\right)',
        note:'$q_{0}$ is the last digit of the ket. Only that digit splits.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The two CNOTs', tex:'\\xrightarrow{\\;\\mathrm{CNOT}_{0\\to1}\\;}\\;\\tfrac{1}{\\sqrt2}\\left(|000\\rangle+|011\\rangle\\right)\\;\\xrightarrow{\\;\\mathrm{CNOT}_{1\\to2}\\;}\\;\\tfrac{1}{\\sqrt2}\\left(|000\\rangle+|111\\rangle\\right)',
        note:'Each CNOT flips its target only in the term where its control is $1$. The $|000\\rangle$ term is never touched.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The phase, and the readings', tex:'\\xrightarrow{\\;T\\text{ on }q_{2}\\;}\\;\\tfrac{1}{\\sqrt2}\\left(|000\\rangle+e^{i\\pi/4}|111\\rangle\\right),\\qquad P(000)=P(111)=\\tfrac12',
        note:'$T$ multiplies the terms with $q_{2}=1$ by $e^{i\\pi/4}$. The other six strings never appear.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.1.2 -- */
{ id:'m5-model', module:'M5', nav:'The Circuit Model of Computation', title:'The Circuit Model of Computation',
  objective:'State the four steps of the circuit model and say what each one fixes.',
  keywords:'circuit model computation prepare unitary measure repeat computational basis finite gate set model of computation',
  src:'L8 · a circuit is an abstract program', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · The circuit model'},
  {t:'title', text:'The Circuit Model of Computation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figModel(),
      caption:'The four steps. Every quantum algorithm in this course is an instance of this diagram, and the algorithms differ only in the second box.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Where the other operations went', html:'A measurement in another basis is a rotation and then a $Z$ measurement. Another input state is a circuit that builds it from $|0\\rangle$. Nothing is left out; everything is written in the four steps, so counting means something.'}]},
  ], right:[
    {t:'eq', key:true, label:'The model', tex:'|0\\rangle^{\\otimes n} \\;\\xrightarrow{\\;U_{d}\\cdots U_{2}U_{1}\\;}\\; |\\psi\\rangle \\;\\xrightarrow{\\;\\text{measure}\\;}\\; x \\in \\{0,1\\}^{n}',
      note:'Every qubit starts in $|0\\rangle$, every gate comes from one fixed set, the measurement is in the computational basis, and the run is repeated. Each rule does work: an answer cannot hide in the input, and a change of basis is a gate that has to be paid for.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'n = 3:\\quad 2^{3} = 8 \\text{ amplitudes in } |\\psi\\rangle, \\qquad 3 \\text{ bits per run}',
        note:'The state carries eight complex numbers and a run hands back one string such as $101$. The probabilities are never read directly. They are <b>estimated</b> from many runs, and the estimate needs its own error bar.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A circuit on $n=4$ qubits is run for one shot.<div class="nsep"></div>What comes back, and how many amplitudes did the state have?',
        ask:{key:'m5-model', choices:['4 bits; 16 amplitudes','16 numbers; 16 amplitudes','4 bits; 4 amplitudes'], answer:0,
          why:'One run returns one bit a qubit. The state has one amplitude for each of the $2^{4}=16$ strings, and none of them is handed back.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.1.3 -- */
{ id:'m5-read', module:'M5', nav:'Reading Circuit Diagrams', title:'Reading Circuit Diagrams',
  objective:'Translate between the wire order in a diagram, the ket, the vector index and the printed bit string.',
  keywords:'bit order convention wire order ket index vector entry classical register string little endian least significant',
  src:'L8 · bit order: wires, integers, kets and strings', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · The circuit model'},
  {t:'title', text:'Reading Circuit Diagrams'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figOrder(),
      caption:'One state, named four ways. $q_{0}$ is drawn at the top, and its reading is the <b>last</b> digit of the ket, the lowest bit of the index and the last character of the printed string.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'A palindrome hides the error', html:'Reading $101$ backwards gives $101$ again. Try $100$ against $001$: both are legal states, and every number computed from the wrong one is wrong with no symptom.'}]},
  ], right:[
    {t:'eq', key:true, label:'Bit order', tex:'|q_{n-1}\\,\\ldots\\,q_{1}q_{0}\\rangle, \\qquad x = \\sum_{k} 2^{k} q_{k}',
      note:'Chapter 4 fixed this order. The wire order down the page and the digit order across the ket are reverses of each other. A printed string follows the ket: if wire $q_{k}$ is read into bit $c_{k}$, the string is $c_{n-1}\\ldots c_{1}c_{0}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\text{string } 101: \\quad q_{2}=1,\\; q_{1}=0,\\; q_{0}=1, \\qquad x = 4+0+1 = 5',
        note:'The leftmost character is $c_{2}$ and the rightmost is $c_{0}$. So the state is $|101\\rangle$, entry $5$ of the state vector. Check it backwards: $5$ is $101$ in binary, and the top wire read the last digit.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A three-qubit run prints the string $110$.<div class="nsep"></div>Which wire read $0$, and which entry of the state vector is this?',
        ask:{key:'m5-read', choices:['the top wire, $q_{0}$; entry $6$','the bottom wire, $q_{2}$; entry $3$','the top wire, $q_{0}$; entry $3$'], answer:0,
          why:'The last character is $c_{0}$, the reading of the top wire. The index is $4\\cdot1+2\\cdot1+0=6$.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.1.4 -- */
{ id:'m5-depth', module:'M5', nav:'Circuit Depth and Gate Count', title:'Circuit Depth and Gate Count',
  objective:'Compute the depth and the gate count of a circuit and say which one a coherence budget limits.',
  keywords:'depth gate count layers parallel ghz chain tree coherence time budget circuit length two qubit count',
  src:'L8 · GHZ state, transpilation and instruction-set compliance', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · The circuit model'},
  {t:'title', text:'Circuit Depth and Gate Count'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDepth(),
      caption:'The same four-qubit GHZ state, two ways, with four gates in each. The chain waits for each CNOT before the next. The tree applies $H$ to $q_{0}$ and $\\mathrm{CNOT}_{0\\to1}$, then runs $\\mathrm{CNOT}_{0\\to2}$ and $\\mathrm{CNOT}_{1\\to3}$ together in one layer.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Fewer gates is not faster', html:'A rewrite that removes gates but runs in sequence what ran in parallel makes a circuit slower. Compare the two-qubit count, the depth and the duration, and say which one a claim is about.'}]},
  ], right:[
    {t:'eq', key:true, label:'Time', tex:'T_{\\text{circuit}} \\approx d\\,\\tau, \\qquad \\text{useful while } d\\,\\tau \\ll T_{2}',
      note:'The <b>gate count</b> is how much work there is. The <b>depth</b> $d$ is how many layers run one after another. With gates of duration $\\tau$, depth is what uses up the coherence time $T_{2}$ of chapter 3. GHZ on $n$ qubits needs $n-1$ CNOTs either way; a chain has depth $n$ and a tree about $1+\\log_{2}n$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} n = 16,\\ \\tau = 200\\,\\text{ns}: \\quad \\text{chain } &16 \\times 0.2\\,\\mu\\text{s} = 3.2\\,\\mu\\text{s} \\\\ \\text{tree } &(1+\\log_{2}16) \\times 0.2\\,\\mu\\text{s} = 1.0\\,\\mu\\text{s} \\end{aligned}',
        note:'Both circuits have sixteen gates. At $n=1000$ the chain needs $200\\,\\mu\\text{s}$, far past a $T_{2}$ of $80\\,\\mu\\text{s}$, and the tree needs $2.2\\,\\mu\\text{s}$. The gate count never sees the difference.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'GHZ on $n=64$ qubits, built as a tree, with gates of $100\\,\\text{ns}$.<div class="nsep"></div>How long does the circuit take?',
        ask:{key:'m5-depth', choices:['$0.7\\,\\mu\\text{s}$','$6.4\\,\\mu\\text{s}$','$0.6\\,\\mu\\text{s}$'], answer:0,
          why:'The depth is $1+\\log_{2}64=7$ layers: one Hadamard, then six rounds that double the entangled set. Seven times $100\\,\\text{ns}$ is $0.7\\,\\mu\\text{s}$.'}}]}
  ]}
]},

/* Derivation: the depth of the chain and of the tree for a GHZ state. */
{ id:'m5-depth-b', module:'M5', nav:'Circuit Depth and Gate Count (Derivation)', title:'Circuit Depth and Gate Count (Derivation)',
  objective:'Derive the gate count and the depth of the chain and the tree circuits for a GHZ state.',
  keywords:'derivation GHZ chain tree depth logarithm doubling gate count layers',
  src:'L8 · GHZ state, transpilation and instruction-set compliance', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · The circuit model'},
  {t:'title', text:'Circuit Depth and Gate Count (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDepth(),
      caption:'The chain and the tree for four qubits. The steps beside it count their layers for any number of qubits.'}
  ], right:[
    {t:'eq', label:'Step 1 · The gate count is the same', tex:'1\\;H+(n-1)\\;\\mathrm{CNOT}=n\\text{ gates, for both shapes}',
      note:'Every qubit except the first has to be joined to the entangled set once, and one CNOT joins one qubit.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The chain waits', tex:'\\text{depth}_{\\text{chain}}=1+(n-1)=n',
        note:'Each CNOT in the chain uses the qubit the CNOT before it has just reached, so no two can share a layer.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The tree doubles', tex:'\\text{after }k\\text{ CNOT layers: at most }2^{k}\\text{ qubits}\\;\\Longrightarrow\\;2^{k}\\ge n\\;\\Longrightarrow\\;\\text{depth}_{\\text{tree}}=1+\\lceil\\log_{2}n\\rceil',
        note:'Every qubit already in the set can act as a control in the next layer, so the set doubles. For $n=16$: chain $16$, tree $1+4=5$. This assumes the needed connections and gates that run in parallel.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.L3 --- */
{ id:'m5-lab-j1', module:'M5', nav:'Laboratory J1 — Depth Against Gate Count', title:'Laboratory J1 — Depth Against Gate Count',
  objective:'Let the reader build a GHZ state as a chain or a tree and read the depth the schedule needs.',
  keywords:'laboratory depth gate count ghz chain tree schedule layers coherence time two qubit gates',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · The circuit model'},
  {t:'title', text:'Laboratory J1 — Depth Against Gate Count'},
  {t:'small', html:'Choose the number of qubits and the gate duration, then switch between the chain and the tree. Both circuits are run, gate by gate, to find the state and the depth; neither is looked up. Two things to find: the two shapes use the same gate count and the same number of two-qubit gates and still take very different times, and the gap between the two depth curves grows with $n$ while the tree curve grows only as $\\log_{2}n$.'},
  {t:'lab', id:'J1'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m5-code-circuit', module:'M5', nav:'The Circuit Model in Code', title:'The Circuit Model in Code',
  objective:'Build a circuit from its gate list, read the order of its wires, and count its layers.',
  keywords:'code qiskit numpy program circuit unitary gate list depth layers bit order run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 5 · The circuit model'},
  {t:'title', text:'The Circuit Model in Code'},
  {t:'raw', html:()=>CODEBANK.page('m5-code-circuit')}
]},

/* ---------------------------------------------------------------- 5.2.1 -- */
{ id:'m5-state', module:'M5', nav:'Statevector Simulation', title:'Statevector Simulation',
  objective:'Say what an exact statevector simulation gives and where it stops being possible.',
  keywords:'statevector simulation exact amplitudes deterministic memory exponential debugging tool classical simulation limit',
  src:'L8 · exact statevector evolution and the operator representation', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Running a circuit'},
  {t:'title', text:'Statevector Simulation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figState(),
      caption:'The memory one state vector needs, against the number of qubits. The vertical axis is logarithmic, so the exponential is a straight line; more hardware does not bend it. The dashed line is $16\\,\\text{GB}$.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'A simulation limit is not an advantage', html:'Many circuits too large for a state vector are easy another way: Clifford circuits by the stabiliser method, shallow ones by tensor networks. The vector size bounds the difficulty from above only.'}]},
  ], right:[
    {t:'eq', key:true, label:'Memory', tex:'\\text{bytes} = 16\\cdot 2^{n}, \\qquad n=30 \\Rightarrow 17\\,\\text{GB}, \\qquad n=50 \\Rightarrow 18\\,\\text{PB}',
      note:'A classical computer can hold the state of a small circuit and apply every gate exactly: no shots, no noise. That answers the question "is this the circuit I meant". The vector has $2^{n}$ complex entries at sixteen bytes each, and the unitary matrix is worse, with $4^{n}$ entries.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'64\\,\\text{GB}: \\quad 16\\cdot 2^{n} \\le 64\\times10^{9} \\;\\Rightarrow\\; n \\le \\log_{2}(4\\times10^{9}) = 31.9',
        note:'About $31$ qubits, and fewer in practice, because a simulator needs a working copy. Each extra qubit doubles the memory, so going from $31$ to $41$ qubits needs a thousand times more.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A laptop with $16\\,\\text{GB}$ of memory stores one exact state vector.<div class="nsep"></div>What is the largest number of qubits?',
        ask:{key:'m5-state', choices:['$29$','$30$','$34$'], answer:0,
          why:'$16\\cdot2^{n}\\le16\\times10^{9}$ gives $2^{n}\\le10^{9}$ and $n\\le29.9$. Thirty qubits need $17.2\\,\\text{GB}$, just too much.'}}]}
  ]}
]},

/* Worked example: the memory of a state vector and of a unitary matrix. */
{ id:'m5-state-ex', module:'M5', nav:'Worked example · the memory of a simulation', title:'Worked Example: The Memory of a Simulation',
  objective:'Compute the memory of a 30-qubit state vector and compare it with the memory of a unitary matrix.',
  keywords:'worked example statevector memory bytes complex number unitary matrix four to the n gigabytes',
  src:'L8 · exact statevector evolution and the operator representation', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Worked example'},
  {t:'title', text:'Worked Example: The Memory of a Simulation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figState(),
      caption:'The memory of one state vector against the qubit count, on a logarithmic axis. Step 3 shows that the unitary matrix climbs twice as fast.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Counting one byte for each amplitude. A complex number in double precision takes $16$ bytes, $8$ for each part, so the answer is $16$ times larger.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A simulator stores each amplitude as two $8$-byte numbers.<div class="nsep"></div>How much memory does a $30$-qubit state vector take?',
      ask:{key:'m5-state-ex', choices:['$\\approx17.2\\,\\text{GB}$','$\\approx1.1\\,\\text{GB}$','$480\\,\\text{bytes}$'], answer:0,
        why:'$16\\cdot2^{30}=17{,}179{,}869{,}184$ bytes.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Count the amplitudes', tex:'2^{30}=\\left(2^{10}\\right)^{3}=1024^{3}=1{,}073{,}741{,}824',
        note:'One amplitude for each bit string of length $30$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Multiply by the bytes', tex:'16\\cdot2^{30}=17{,}179{,}869{,}184\\text{ bytes}\\approx17.2\\,\\text{GB}',
        note:'A gigabyte here is $10^{9}$ bytes. One more qubit doubles it.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The unitary instead', tex:'16\\cdot4^{n}=16\\cdot2^{2n}:\\qquad n=15\\;\\Longrightarrow\\;16\\cdot2^{30}\\approx17.2\\,\\text{GB}',
        note:'A $2^{n}\\times2^{n}$ matrix has $4^{n}$ entries. The memory that holds a $30$-qubit state holds the unitary of only $15$ qubits.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.2.2 -- */
{ id:'m5-shots', module:'M5', nav:'Shots and Sampling Error', title:'Shots and Sampling Error',
  objective:'Give the standard error of a probability estimated from N shots and separate it from device noise.',
  keywords:'shots sampling binomial standard error one over root n estimation finite statistics not physical noise systematic',
  src:'L8 · measurement, barriers and finite shots', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Running a circuit'},
  {t:'title', text:'Shots and Sampling Error'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figShots(),
      caption:'The error bar on a probability near one half, against the shot count. Both axes are logarithmic, so the law is a straight line of slope minus one half. A hundred times the shots buys ten times the accuracy.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'More shots never remove a bias', html:'A faulty gate or readout changes the distribution being sampled. More shots then estimate the <b>wrong</b> probability more precisely. When a result misses by far more than its error bar, the fix is never more shots.'}]},
  ], right:[
    {t:'eq', key:true, label:'Standard error', tex:'K \\sim \\text{Binomial}(N,p), \\qquad \\hat{p}=\\frac{K}{N}, \\qquad \\mathrm{SE}(\\hat{p}) = \\sqrt{\\frac{p(1-p)}{N}}',
      note:'Each shot returns one string. The fraction $\\hat{p}$ of shots showing an outcome is an <b>estimate</b> of its probability, and chapter 2 gave its spread. Ten times the accuracy costs a hundred times the shots, and each shot is a full run of the circuit.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'p = 0.5,\\ \\mathrm{SE} \\le 0.005: \\quad N \\ge \\frac{0.25}{0.005^{2}} = 10{,}000',
        note:'Choose the shot count from the accuracy you need. At $N=1000$ the error is $0.0158$: ten times fewer shots, about three times the error. That is the square root, seen directly.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'An outcome with $p=0.1$ is estimated from $N=900$ shots.<div class="nsep"></div>What is the standard error of $\\hat{p}$?',
        ask:{key:'m5-shots', choices:['$0.01$','$0.0033$','$0.1$'], answer:0,
          why:'$\\sqrt{0.1\\times0.9/900}=\\sqrt{0.0001}=0.01$. A small $p$ has a smaller spread than $p=0.5$ at the same $N$.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.2.3 -- */
{ id:'m5-measure', module:'M5', nav:'Mid-Circuit Measurement', title:'Mid-Circuit Measurement',
  objective:'Apply the deferred-measurement rule and say which rearrangements it does not permit.',
  keywords:'deferred measurement principle mid circuit measurement implicit measurement control classical equivalence commute barrier',
  src:'L8 · measurement, barriers and finite shots', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Running a circuit'},
  {t:'title', text:'Mid-Circuit Measurement'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figMeasure(),
      caption:'The same circuit twice. On the left the control is measured last; on the right it is measured first and its bit switches the $X$. Every outcome has the same probability in both.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'A gate on the measured wire changes its reading', html:'Put a Hadamard on $q_{0}$ after the measurement and the final reading of $q_{0}$ is no longer the $m$ that controlled the gate. With the same Hadamard after the CNOT in the deferred circuit, the joint counts still agree. A barrier marks a place a compiler may not move a gate across.'}]},
  ], right:[
    {t:'eq', key:true, label:'Deferred measurement', tex:'\\text{measure } q_{0},\\ \\text{then } X^{m}\\ \\text{on } q_{1} \\;\\equiv\\; \\mathrm{CNOT}_{0\\to1},\\ \\text{then measure } q_{0}',
      note:'If a measured qubit is only used to <b>control</b> later gates, the measurement can move to the end and the classical control becomes a quantum one. A control acts on each branch of the control qubit separately and never mixes them, so measuring first changes no count.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\mathrm{CNOT}_{0\\to1}\\,|0\\rangle|{+}\\rangle &= \\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|11\\rangle\\right) \\\\ m=0: |00\\rangle, \\quad m=1: X \\text{ on } q_{1} &\\to |11\\rangle \\end{aligned}',
        note:'With $q_{0}=|{+}\\rangle$ and $q_{1}=|0\\rangle$, the left circuit reads $00$ or $11$ with probability $0.5$ each. On the right the first reading is $0$ or $1$ with probability $0.5$, and the switched $X$ makes $q_{1}$ agree. Same counts.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$q_{0}=\\sqrt{0.3}\\,|0\\rangle+\\sqrt{0.7}\\,|1\\rangle$ and $q_{1}=|0\\rangle$, in the right-hand circuit.<div class="nsep"></div>What is the probability of reading $q_{1}q_{0}=11$?',
        ask:{key:'m5-measure', choices:['$0.7$','$0.49$','$0.3$'], answer:0,
          why:'The first reading is $1$ with probability $0.7$, and then the $X$ sets $q_{1}=1$ too. The left circuit gives $|\\sqrt{0.7}|^{2}=0.7$ on $|11\\rangle$ as well.'}}]}
  ]}
]},

/* Derivation: measuring a control first gives the same counts as controlling first and measuring last. */
{ id:'m5-measure-b', module:'M5', nav:'Mid-Circuit Measurement (Derivation)', title:'Mid-Circuit Measurement (Derivation)',
  objective:'Derive that measuring a control qubit first and switching a gate on its bit gives the same counts as a quantum control measured last.',
  keywords:'derivation deferred measurement CNOT branches probabilities same distribution projector commute',
  src:'L8 · measurement, barriers and finite shots', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Running a circuit'},
  {t:'title', text:'Mid-Circuit Measurement (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figMeasure(),
      caption:'The two circuits. Step 1 runs the left one, Step 2 the right one, for a general state on $q_{0}$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Control first, measure last', tex:'|0\\rangle_{1}\\left(\\alpha|0\\rangle+\\beta|1\\rangle\\right)_{0}\\;\\xrightarrow{\\;\\mathrm{CNOT}_{0\\to1}\\;}\\;\\alpha|00\\rangle+\\beta|11\\rangle,\\qquad P(00)=|\\alpha|^{2},\\;P(11)=|\\beta|^{2}',
      note:'The CNOT flips $q_{1}$ only in the term where $q_{0}=1$. Then both qubits are read. The figure draws only the readout of $q_{0}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Measure first, switch the gate', tex:'m=0:\\;|\\alpha|^{2},\\;|00\\rangle;\\qquad m=1:\\;|\\beta|^{2},\\;X\\text{ on }q_{1}\\to|11\\rangle',
        note:'The reading of $q_{0}$ leaves it in the state that was read. The switched $X$ then makes $q_{1}$ agree. Same strings, same probabilities.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Why it always works', tex:'\\mathrm{CNOT}_{0\\to1}=I\\otimes|0\\rangle\\langle0|+X\\otimes|1\\rangle\\langle1|\\;\\Longrightarrow\\;\\left(I\\otimes|m\\rangle\\langle m|\\right)\\mathrm{CNOT}_{0\\to1}=\\left(X^{m}\\otimes|m\\rangle\\langle m|\\right)',
        note:'The projector of the reading picks one branch of the gate. So the gate acts on each branch separately, and the reading may happen before it or after it.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.2.4 -- */
{ id:'m5-feed', module:'M5', nav:'Classical Feedforward', title:'Classical Feedforward',
  objective:'Read a dynamic circuit and say what feedforward costs that a fixed circuit does not.',
  keywords:'dynamic circuit classical feedforward conditional gate mid circuit measurement latency reset real time control flow',
  src:'L8 · dynamic circuits and classical feedforward', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Running a circuit'},
  {t:'title', text:'Classical Feedforward'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figFeed(),
      caption:'The smallest dynamic circuit. The double line $c$ carries one classical bit, and the $X$ runs only when that bit is $1$. Both readings happen inside one shot.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Feedforward is not free', html:'A mid-circuit measurement takes far longer than a gate, and the electronics need time to act on the bit. Both use coherence time, so compare durations, not gate counts.'}]},
  ], right:[
    {t:'eq', key:true, label:'Dynamic circuit', tex:'\\text{measure } q \\;\\to\\; m, \\qquad \\text{apply } U^{m}, \\qquad \\text{continue}',
      note:'A <b>dynamic circuit</b> reads a qubit part-way through a shot and uses the bit to choose the next gate, inside the same shot. Control electronics beside the machine make the choice. Teleportation, error correction and reset all need a gate that is not known until a reading has happened.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} H|0\\rangle = |{+}\\rangle: \\quad m=0 &\\to |0\\rangle \\\\ m=1 &\\to X|1\\rangle = |0\\rangle \\end{aligned}',
        note:'The first reading is a fair coin, and it leaves the qubit in the state that was read. The $X$ runs only on the $1$ branch and maps it back to $|0\\rangle$. The second reading is $0$ with probability $1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The switched $X$ is replaced by an $X$ that runs every time, whatever the bit.<div class="nsep"></div>What is the probability that the second reading is $0$?',
        ask:{key:'m5-feed', choices:['$0.5$','$1$','$0$'], answer:0,
          why:'Now the $0$ branch is flipped to $|1\\rangle$ and the $1$ branch to $|0\\rangle$. Each has probability $0.5$, so the second reading is a fair coin again.'}}]}
  ]}
]},

/* ------------------------------------------------------------- 5.2 real --- */
realGallery({ id:'m5-real-run', nav:'Running a Circuit Around Us',
  title:'Running a Circuit Around Us', eyebrow:'Module 5 · Running a circuit',
  objective:'Show a real control rack running a circuit as finite shots, and see the sampling error shrink and the estimate settle.',
  keywords:'examples control electronics rack cryostat shots sampling error standard error photo real world running a circuit',
  photo:['m5_rack','A rack of control electronics with coaxial cables, standing beside a dilution-refrigerator cryostat','The pulses that run a circuit are generated and read out here, one shot at a time; the qubits sit in the cryostat behind it.'],
  figs:[
    [figRealShots, 'Standard error of an estimated probability, against shots. It falls as $1/\\sqrt{N}$: a hundred times the shots buys ten times the accuracy.'],
    [figRealBand, 'The estimate for $p=0.4$ with its $\\pm2\\,\\mathrm{SE}$ band, at two shot counts. Ten times the shots narrows it by $\\sqrt{10}$, not by ten.']
  ],
  notes:[
    {t:'note', kind:'def', head:'A shot is a full run', html:'Every point above cost a complete pass through the rack: prepare, run, read out. A reported probability is really a fraction of shots, with the spread chapter 5 derives.'},
    {t:'note', kind:'warn', head:'A narrow band is not a correct one', html:'More shots shrink the spread around whatever the hardware produces. A miscalibrated pulse or a bad readout shifts that number and stays shifted, however many shots are taken.'}
  ]}),

/* ---------------------------------------------------------------- 5.L4 --- */
{ id:'m5-lab-j2', module:'M5', nav:'Laboratory J2 — Deferred Measurement', title:'Laboratory J2 — Deferred Measurement',
  objective:'Let the reader compare measuring first against measuring last, then see what a gate on an already-read wire changes.',
  keywords:'laboratory deferred measurement principle mid circuit measurement equivalence hadamard breaks it joint distribution',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Running a circuit'},
  {t:'title', text:'Laboratory J2 — Deferred Measurement'},
  {t:'small', html:'Choose the state on $q_{0}$, then compare two circuits: the CNOT run first and both qubits read at the end, against $q_{0}$ read first with $X$ on $q_{1}$ switched by its bit. Both are simulated from the actual amplitudes. Two things to find: with the extra switch off the two joint distributions agree exactly, for every input; turn on the Hadamard placed on $q_{0}$ after its own reading, in the second circuit only, and they stop agreeing, because the two are now different circuits and the final reading of $q_{0}$ is no longer the bit that set the $X$.'},
  {t:'lab', id:'J2'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m5-code-run', module:'M5', nav:'Running a Circuit in Code', title:'Running a Circuit in Code',
  objective:'Compare an exact state with finite shots, and follow a measurement and a classically controlled gate branch by branch.',
  keywords:'code qiskit numpy program statevector shots standard error mid circuit measurement feedforward run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 5 · Running a circuit'},
  {t:'title', text:'Running a Circuit in Code'},
  {t:'raw', html:()=>CODEBANK.page('m5-code-run')}
]},

/* ---------------------------------------------------------------- 5.3.1 -- */
{ id:'m5-iset', module:'M5', nav:'Native Gate Sets', title:'Native Gate Sets',
  objective:'Rewrite a gate into a stated instruction set and count what the rewrite costs.',
  keywords:'instruction set native gates basis gates translation rewriting hadamard cz decomposition compile target isa',
  src:'L8 · transpilation and instruction-set compliance', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Compiling for a machine'},
  {t:'title', text:'Native Gate Sets'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figIset(),
      caption:'Two translations. The upper one is exact up to a global phase; the lower one, with the Hadamards on the target $q_{1}$, is exact outright. One written gate becomes three run gates.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'A global phase is not always harmless', html:'The phase $e^{i\\pi/2}$ is invisible on its own. Put the gate under a control and the phase sits on one branch only, where it is observable. A hand-rewritten controlled gate often loses it.'}]},
  ], right:[
    {t:'eq', key:true, label:'Two rewrites', tex:'\\begin{aligned} H &= e^{i\\pi/2}\\, R_{z}\\!\\left(\\tfrac{\\pi}{2}\\right) R_{x}\\!\\left(\\tfrac{\\pi}{2}\\right) R_{z}\\!\\left(\\tfrac{\\pi}{2}\\right) \\\\ \\mathrm{CNOT}_{0\\to1} &= \\left(H \\text{ on } q_{1}\\right)\\,\\mathrm{CZ}\\,\\left(H \\text{ on } q_{1}\\right) \\end{aligned}',
      note:'A machine offers one universal set, its <b>instruction set</b>, and runs nothing else. The identities of chapter 4, read the other way, translate a circuit into it. Nothing is approximated; only length is lost.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'40\\ \\mathrm{CNOT} \\;\\to\\; 40\\ \\mathrm{CZ} + 80\\ H = 120 \\text{ instructions}',
        note:'The only two-qubit gate is CZ, so each CNOT gets a Hadamard on each side of its target. The two-qubit count stays at $40$, and that is the number the error budget cares about: a one-qubit gate costs about a tenth of the error.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A circuit of $25$ CNOTs and $10$ Hadamards runs on a machine with CZ, $R_{z}$ and $R_{x}$ only. Nothing cancels.<div class="nsep"></div>How many instructions does it run?',
        ask:{key:'m5-iset', choices:['$205$','$105$','$75$'], answer:0,
          why:'Each CNOT becomes a CZ and two Hadamards, and each Hadamard becomes three rotations, so each CNOT costs $1+6=7$ instructions: $25\\times7+10\\times3=175+30=205$. The two-qubit count is still $25$.'}}]}
  ]}
]},

/* Derivation: the Hadamard from three native rotations, by multiplying the matrices. */
{ id:'m5-iset-b', module:'M5', nav:'Native Gate Sets (Derivation)', title:'Native Gate Sets (Derivation)',
  objective:'Multiply out three native rotations and show that they give the Hadamard up to a global phase.',
  keywords:'derivation native gate set hadamard Rz Rx product global phase matrix multiplication',
  src:'L8 · transpilation and instruction-set compliance', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Compiling for a machine'},
  {t:'title', text:'Native Gate Sets (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figIset(),
      caption:'Two translations into the instruction set. The steps beside it check the upper one by multiplying its matrices.'}
  ], right:[
    {t:'eq', label:'Step 1 · The two matrices', tex:'R_{z}\\!\\left(\\tfrac{\\pi}{2}\\right)=\\begin{bmatrix}e^{-i\\pi/4}&0\\\\0&e^{i\\pi/4}\\end{bmatrix},\\qquad R_{x}\\!\\left(\\tfrac{\\pi}{2}\\right)=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&-i\\\\-i&1\\end{bmatrix}',
      note:'Both use half the angle: $\\cos\\frac{\\pi}{4}=\\sin\\frac{\\pi}{4}=\\frac{1}{\\sqrt2}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Multiply', tex:'R_{z}R_{x}R_{z}=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}e^{-i\\pi/2}&-i\\\\-i&e^{i\\pi/2}\\end{bmatrix}=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}-i&-i\\\\-i&i\\end{bmatrix}=-i\\,H',
        note:'A diagonal matrix on the left multiplies the rows, and on the right the columns. Entry $(j,k)$ of $R_{x}$ picks up both phases.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Fix the phase', tex:'e^{i\\pi/2}\\cdot(-i\\,H)=i\\cdot(-i)\\,H=H',
        note:'On one qubit the factor $-i$ would be invisible. The rewrite keeps it so the identity also holds under a control.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.3.2 -- */
{ id:'m5-transpile', module:'M5', nav:'Layout and Routing', title:'Layout and Routing',
  objective:'Count what routing a gate between distant qubits costs on a stated coupling map.',
  keywords:'transpilation layout routing coupling map connectivity swap overhead physical qubits virtual mapping compiler passes',
  src:'L8 · transpilation and instruction-set compliance', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Compiling for a machine'},
  {t:'title', text:'Layout and Routing'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figRoute(),
      caption:'A chip whose qubits form a line, and a gate the circuit wrote between the two ends. The algorithm did not change; the chip set the cost, after the circuit was written.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Two compiler runs need not agree', html:'Layout and routing are heuristic searches, often randomised. The same circuit compiled twice can differ a lot in depth. A reported gate count names the compiler, its settings and its seed.'}]},
  ], right:[
    {t:'eq', key:true, label:'Routing cost', tex:'d \\text{ steps apart:} \\quad 3(d-1) \\text{ extra CNOTs}',
      note:'Only pairs joined on the chip can share a gate; the list of joined pairs is the <b>coupling map</b>. <b>Layout</b> places each circuit qubit on the chip, <b>routing</b> adds SWAPs, <b>translation</b> rewrites into the instruction set, and <b>optimisation</b> removes what it can. A SWAP is three CNOTs.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\text{line of 4},\\ \\mathrm{CNOT}_{0\\to3}: \\quad 2\\times 3 + 1 = 7 \\text{ two-qubit gates}',
        note:'Two SWAPs bring the state of $Q_{0}$ next to $Q_{3}$, then the CNOT runs. Swapping back doubles the overhead; relabelling the qubits instead avoids it. A report says which was done.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A line of six qubits and $\\mathrm{CNOT}_{0\\to5}$, with no swap back.<div class="nsep"></div>How many two-qubit gates does it cost?',
        ask:{key:'m5-transpile', choices:['$13$','$16$','$10$'], answer:0,
          why:'$Q_{0}$ and $Q_{5}$ are five steps apart, so four SWAPs bring them together: $4\\times3+1=13$.'}}]}
  ]}
]},

/* Derivation: the two-qubit cost of a CNOT between distant qubits on a line. */
{ id:'m5-transpile-b', module:'M5', nav:'Layout and Routing (Derivation)', title:'Layout and Routing (Derivation)',
  objective:'Derive the two-qubit gate cost of a CNOT between two qubits a given number of steps apart on a line.',
  keywords:'derivation routing SWAP chain distance line coupling map CNOT count swap back',
  src:'L8 · transpilation and instruction-set compliance', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Compiling for a machine'},
  {t:'title', text:'Layout and Routing (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figRoute(),
      caption:'A line-shaped chip and a gate between its two ends. The steps beside it count the SWAPs for any distance.'}
  ], right:[
    {t:'eq', label:'Step 1 · Bring the two qubits together', tex:'d\\text{ steps apart}\\;\\Longrightarrow\\;d-1\\text{ SWAPs}',
      note:'Each SWAP moves one state one place along the line. After $d-1$ moves the two states sit on neighbouring qubits.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Count in CNOTs', tex:'3(d-1)+1\\text{ two-qubit gates}',
        note:'A SWAP is three CNOTs, and the wanted CNOT is one more.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Check, and the swap back', tex:'d=3:\\;3\\cdot2+1=7,\\qquad\\text{with swap back: }2\\cdot3(d-1)+1=13',
        note:'The line of four with $\\mathrm{CNOT}_{0\\to3}$ gives the $7$ of the example. Moving the states back doubles the SWAPs; relabelling avoids that.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.3.3 -- */
{ id:'m5-cost', module:'M5', nav:'Resource Claims', title:'Resource Claims',
  objective:'State the five components of a resource claim and reject a claim that is missing one.',
  keywords:'resource claim task input model accuracy hardware model classical baseline speedup comparison honest reporting',
  src:'L8 · execution time, usage and experimental cost', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Compiling for a machine'},
  {t:'title', text:'Resource Claims'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figClaimBox(),
      caption:'The five. The last one, in the error tone, is where most claims fail: the quantum method is compared against the obvious classical method and not the best one.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'A query count is not a runtime', html:'Most textbook speedups count <b>queries</b> to a black box. One quantum query is a deep circuit taking microseconds; one classical query is a memory read taking nanoseconds.'}]},
  ], right:[
    {t:'eq', key:true, label:'A claim', tex:'\\text{claim} = \\left(\\text{task},\\ \\text{input model},\\ \\text{accuracy},\\ \\text{hardware},\\ \\text{baseline}\\right)',
      note:'This is the third sentence of the course, now as a tool. A statement that one method beats another names all five, or nothing in it can be checked. The baseline fails most often: the quantum method is compared with the obvious classical method, not the best one.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\text{``sorts a list quadratically faster\'\'}: \\quad 5 \\text{ gaps}',
        note:'Sorting what, returned how? Is the list already in a quantum memory? What failure probability? Which machine? Against which sort? And if the list is loaded one item at a time, the loading alone is linear, so no quadratic saving over the whole task is possible.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'"Finds the one marked item among $N=2^{14}$, with probability above $0.99$, in $100$ oracle queries, against $8192$ classical queries."<div class="nsep"></div>Which component is missing?',
        ask:{key:'m5-cost', choices:['the hardware model','the accuracy','the input model'], answer:0,
          why:'The task, the query access, the probability and a classical count are all named. Nothing says how many qubits, how noisy, or whether error correction is counted.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.3.4 -- */
{ id:'m5-fault', module:'M5', nav:'Physical and Logical Qubits', title:'Physical and Logical Qubits',
  objective:'Distinguish physical and logical qubits, explain syndrome checks and the threshold, and identify space and time overhead.',
  keywords:'quantum error correction physical qubit logical qubit code block syndrome checks decoder threshold code distance fault tolerance space overhead time overhead',
  src:'L0 · physical qubits, logical qubits and fault tolerance; L11 · fault-tolerant logical operations; L12 · error budgets and logical qubits; L13 · error correction changes scaling', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Compiling for a machine'},
  {t:'title', text:'Physical and Logical Qubits'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figFault(),
      caption:'The protection loop and its two costs. The logical qubit is the encoded information carried through the loop, not one of the devices in the first box.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Logical resources are not hardware resources', html:'A count of logical qubits is only the first line of an estimate. It still needs the code and distance, the physical error rate, the ancillas, the cycle time and the target failure probability.'}]},
  ], right:[
    {t:'eq', key:true, label:'Threshold', tex:'p < p_{\\mathrm{th}} \\;\\Rightarrow\\; \\text{a larger code gives a lower logical error}',
      note:'A <b>logical qubit</b> is one qubit of information spread over a block of physical qubits. Ancillas measure checks on the block; their results, the <b>syndrome</b>, reveal the error without reading $\\alpha$ or $\\beta$, and a decoder chooses a correction. The <b>distance</b> of the code is the smallest number of physical errors that can change one logical state into another without being detected. The threshold $p_{\\mathrm{th}}$ belongs to a stated code, noise model and control system. A larger code helps only when the physical error rate is below it, $p<p_{\\mathrm{th}}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\text{three copies, majority vote:} \\quad p_{L} = 3p^{2} - 2p^{3}, \\qquad p = 0.01 \\Rightarrow p_{L} = 3.0\\times10^{-4}',
        note:'The smallest case: one bit stored three times, read by majority, against bit flips only. It fails when two or three copies flip. Below $p=\\tfrac12$ it helps, and above it makes things worse. That is a threshold, in the simplest code there is.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The same three-copy code, with each copy flipping with probability $p=0.1$.<div class="nsep"></div>What is the logical error $p_{L}$?',
        ask:{key:'m5-fault', choices:['$0.028$','$0.1$','$0.003$'], answer:0,
          why:'$3(0.1)^{2}-2(0.1)^{3}=0.03-0.002=0.028$. Three times the qubits cut the error by a factor of more than three.'}}]}
  ]}
]},

/* Derivation: the logical error of the three-copy code and its threshold. */
{ id:'m5-fault-b', module:'M5', nav:'Physical and Logical Qubits (Derivation)', title:'Physical and Logical Qubits (Derivation)',
  objective:'Derive the logical error of the three-copy majority code and the physical error below which it helps.',
  keywords:'derivation repetition code majority vote logical error threshold binomial three copies',
  src:'L0 · physical qubits, logical qubits and fault tolerance; L11 · fault-tolerant logical operations; L12 · error budgets and logical qubits; L13 · error correction changes scaling', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Compiling for a machine'},
  {t:'title', text:'Physical and Logical Qubits (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figFault(),
      caption:'The protection loop. The steps beside it work out its smallest case, three copies of one bit against bit flips.'}
  ], right:[
    {t:'eq', label:'Step 1 · When the vote fails', tex:'p_{L}=\\binom32p^{2}(1-p)+\\binom33p^{3}=3p^{2}(1-p)+p^{3}',
      note:'The majority is wrong when two or three of the copies flip. The copies flip independently, so the counts are binomial.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Simplify', tex:'p_{L}=3p^{2}-3p^{3}+p^{3}=3p^{2}-2p^{3}',
        note:'At $p=0.01$: $3\\times10^{-4}-2\\times10^{-6}\\approx3.0\\times10^{-4}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · When the code helps', tex:'p_{L}<p\\iff3p-2p^{2}<1\\iff(2p-1)(p-1)>0\\iff p<\\tfrac12',
        note:'Divide by $p>0$ and factor. For $0<p<1$ the factor $p-1$ is negative, so $2p-1$ must be negative too. That is the threshold of this code.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.L5 --- */
{ id:'m5-lab-j3', module:'M5', nav:'Laboratory J3 — Routing on a Line', title:'Laboratory J3 — Routing on a Line',
  objective:'Let the reader route a CNOT between two distant qubits on a line and check that the routed circuit reproduces the unrouted answer.',
  keywords:'laboratory layout routing coupling map line swap chain two qubit gates cost amplitudes unchanged',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Compiling for a machine'},
  {t:'title', text:'Laboratory J3 — Routing on a Line'},
  {t:'small', html:'Choose the length of a line-shaped chip and the two qubits a $\\mathrm{CNOT}$ is wanted between, then read off the SWAPs the laboratory inserts. The routed circuit is run on a generic multi-qubit state and checked against the same $\\mathrm{CNOT}$ applied directly, with no chip at all. Two things to find: the amplitudes the two routes produce agree to rounding error every time, and the two-qubit gate count grows as three times the distance apart, not as the distance itself.'},
  {t:'lab', id:'J3'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m5-code-compile', module:'M5', nav:'Compiling for a Machine in Code', title:'Compiling for a Machine in Code',
  objective:'Rewrite gates into a basis set, check them up to a global phase, and count what routing on a line costs.',
  keywords:'code qiskit numpy program decomposition basis gates global phase routing swap cnot count run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 5 · Compiling for a machine'},
  {t:'title', text:'Compiling for a Machine in Code'},
  {t:'raw', html:()=>CODEBANK.page('m5-code-compile')}
]},

/* ---------------------------------------------------------------- 5.4.1 -- */
{ id:'m5-ramsey', module:'M5', nav:'Ramsey Interference', title:'Ramsey Interference',
  objective:'Trace the Hadamard sandwich and give the probability it produces from a phase.',
  keywords:'ramsey interference hadamard sandwich phase to population conversion fringe measurement basis change cosine squared',
  src:'L8 · Ramsey-style phase-to-population conversion', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Interference in a circuit'},
  {t:'title', text:'Ramsey Interference'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figRamsey(),
      caption:'The output of the three-gate circuit against the phase written in the middle. This is the fringe of chapter 0, made by a circuit instead of an interferometer.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Why this circuit measures $T_{2}^{*}$', html:'Replace $P(\\varphi)$ by a wait $t$, so $\\varphi=\\Delta\\omega\\,t$ and the counts oscillate. The coherence decays as $e^{-t/T_{2}^{*}}$, and here that decay is the shrinking size of the oscillation. An echo in the middle is needed to measure $T_{2}$.'}]},
  ], right:[
    {t:'eq', key:true, label:'Hadamard sandwich', tex:'\\begin{aligned} |0\\rangle &\\xrightarrow{\\;H\\;} \\tfrac{1}{\\sqrt2}\\left(|0\\rangle+|1\\rangle\\right) \\xrightarrow{\\;P(\\varphi)\\;} \\tfrac{1}{\\sqrt2}\\left(|0\\rangle+e^{i\\varphi}|1\\rangle\\right) \\\\ &\\xrightarrow{\\;H\\;} \\tfrac12\\left(1+e^{i\\varphi}\\right)|0\\rangle + \\tfrac12\\left(1-e^{i\\varphi}\\right)|1\\rangle \\\\ p(0) &= \\cos^{2}\\tfrac{\\varphi}{2} \\end{aligned}',
      note:'Every algorithm here arranges a relative phase and then turns it into a probability. The middle state gives one half on each outcome for every $\\varphi$, so a reading there learns nothing. The second Hadamard brings both amplitudes into one outcome, where they add or cancel.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\varphi = 90^{\\circ},\\ 4000 \\text{ shots}: \\quad p(0) = 0.5, \\qquad \\mathrm{SE} = \\sqrt{0.25/4000} = 0.0079',
        note:'About $2000$ zeros. At $\\varphi=180^{\\circ}$ the same circuit gives $p(0)=0$ exactly. One dial moved, and the reading goes from a coin to a certainty: the phase is the whole content.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The phase in the middle is $\\varphi=60^{\\circ}$.<div class="nsep"></div>What is $p(0)$?',
        ask:{key:'m5-ramsey', choices:['$0.75$','$0.25$','$0.5$'], answer:0,
          why:'$\\cos^{2}30^{\\circ}=0.75$. The half angle is the step to watch: $\\cos^{2}60^{\\circ}$ would give $0.25$.'}}]}
  ]}
]},

/* Worked example: reading a phase back from Ramsey counts, with its error bar. */
{ id:'m5-ramsey-ex', module:'M5', nav:'Worked example · a phase from the counts', title:'Worked Example: A Phase From the Counts',
  objective:'Turn Ramsey counts into an estimate of the phase, and carry the sampling error through to the phase.',
  keywords:'worked example ramsey phase estimate counts arccos standard error derivative propagation',
  src:'L8 · Ramsey-style phase-to-population conversion', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Worked example'},
  {t:'title', text:'Worked Example: A Phase From the Counts'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figRamsey(),
      caption:'The fringe $p(0)=\\cos^{2}(\\varphi/2)$. The example reads it backwards, from a measured $p(0)$ to a phase.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Without the range in the Given, reporting $60^{\\circ}$ as the only answer would be wrong. The fringe is symmetric, so $-60^{\\circ}$ gives the same $p(0)$. One more circuit with an $S$ before the last Hadamard tells the two apart.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'The Hadamard sandwich is run $2000$ times and reads $0$ in $1500$ of them.<div class="nsep"></div>What phase does that indicate, taking $0\\le\\varphi\\le180^{\\circ}$?',
      ask:{key:'m5-ramsey-ex', choices:['$60^{\\circ}$','$30^{\\circ}$','$75^{\\circ}$'], answer:0,
        why:'$\\cos^{2}(\\varphi/2)=0.75$ gives $\\varphi/2=30^{\\circ}$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Estimate and invert', tex:'\\hat{p}=\\tfrac{1500}{2000}=0.75,\\qquad\\cos\\tfrac{\\varphi}{2}=\\sqrt{0.75}\\;\\Longrightarrow\\;\\varphi=2\\cdot30^{\\circ}=60^{\\circ}',
        note:'Solve the fringe for the phase. The half angle is undone by doubling.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The error of the count', tex:'\\mathrm{SE}(\\hat{p})=\\sqrt{\\frac{0.75\\cdot0.25}{2000}}\\approx0.0097',
        note:'The binomial standard error of Chapter 2.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Carry it to the phase', tex:'\\left|\\frac{\\mathrm dp}{\\mathrm d\\varphi}\\right|=\\tfrac12\\sin\\varphi\\approx0.433,\\qquad\\sigma_{\\varphi}\\approx\\frac{0.0097}{0.433}\\approx0.022\\,\\text{rad}\\approx1.3^{\\circ}',
        note:'A small change in $\\varphi$ moves $p$ by the slope times that change. Divide the error of $p$ by the slope. The slope is taken per radian. With shot noise alone, the error of $p$ falls with the slope, so the phase error is about the same at any angle away from the ends of the fringe.'}]}
  ]}
]},

/* ------------------------------------------------------------- 5.4 real --- */
realGallery({ id:'m5-real-ramsey', nav:'Interference Around Us',
  title:'Interference Around Us', eyebrow:'Module 5 · Interference in a circuit',
  objective:'Connect the Hadamard-sandwich fringe to the atomic-clock interrogation it is modelled on, and to the decay that limits it.',
  keywords:'examples atomic clock caesium fountain ramsey fringe interference photo real world coherence time decay',
  photo:['m5_clock','A caesium-fountain atomic-clock laboratory, with the vacuum chamber and optics that launch and interrogate the atoms','A caesium fountain clock counts the ticks of a caesium transition with a Ramsey sequence, the same phase-to-probability step as the circuit here.'],
  figs:[
    [figRealFringe, 'The fringe $p(0)=\\cos^{2}(\\varphi/2)$ against the phase between the two Hadamards, repeating every $360^{\\circ}$.'],
    [figRealDecay, 'With a small detuning the phase grows with the wait time, so the fringe repeats in $t$. It sits inside a decaying envelope $e^{-t/T_{2}^{*}}$, and that envelope is what this coherence time measures; an echo is needed for $T_{2}$.']
  ],
  notes:[
    {t:'note', kind:'def', head:'A clock reads a fringe, not a clock face', html:'An atomic clock steers a probe frequency until the fringe sits at its steepest point, then counts the oscillations of that frequency. The fringe is the fixed point it is locked to.'},
    {t:'note', kind:'warn', head:'A decaying fringe is not a wrong one', html:'The envelope is not measurement error piling up. It is the atom losing its own phase to its surroundings, and it limits how long one Ramsey sequence can usefully run.'}
  ]}),

/* ---------------------------------------------------------------- code --- */
{ id:'m5-code-ramsey', module:'M5', nav:'Interference in a Circuit in Code', title:'Interference in a Circuit in Code',
  objective:'Run the Hadamard sandwich and read the fringe off the counts it predicts.',
  keywords:'code qiskit numpy program ramsey hadamard phase fringe cosine squared run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 5 · Interference in a circuit'},
  {t:'title', text:'Interference in a Circuit in Code'},
  {t:'raw', html:()=>CODEBANK.page('m5-code-ramsey')}
]},

/* ---------------------------------------------------------------- 5.5.1 -- */
{ id:'m5-nocopy', module:'M5', nav:'The No-Cloning Theorem', title:'The No-Cloning Theorem',
  objective:'Show that a universal copier is impossible and say what the CNOT copier actually does.',
  keywords:'no cloning theorem copy unknown state inner product proof cnot copier entangles instead orthogonal states classical bit',
  src:'L9 · the no-cloning theorem', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Teleportation'},
  {t:'title', text:'The No-Cloning Theorem'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figClone(),
      caption:'The circuit everybody tries first. It copies the two basis states and entangles every other one. That is the failure the theorem predicts, not a defect of this circuit.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Not "measurement disturbs the state"', html:'No-cloning follows from linearity alone and holds for a unitary that measures nothing. The uncertainty principle is the wrong argument here, and teleportation next moves an unknown state without breaking either rule.'}]},
  ], right:[
    {t:'eq', key:true, label:'No cloning', tex:'U|\\psi\\rangle|0\\rangle = |\\psi\\rangle|\\psi\\rangle \\ \\text{for all } \\psi \\;\\Rightarrow\\; \\langle\\phi|\\psi\\rangle = \\langle\\phi|\\psi\\rangle^{2} \\;\\Rightarrow\\; \\langle\\phi|\\psi\\rangle \\in \\{0,\\,1\\}',
      note:'Copy two states and take the inner product of the results; a unitary keeps inner products. So a copier works only on states that are identical or orthogonal, which is a set of classical alternatives. A known state can be prepared again, but an <b>unknown</b> one cannot be copied.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} |{+}\\rangle|0\\rangle &\\mapsto \\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|11\\rangle\\right) \\\\ \\left|\\langle{+}{+}|\\Phi^{+}\\rangle\\right|^{2} &= 0.5 \\end{aligned}',
        note:'The copier makes the Bell state $|\\Phi^{+}\\rangle$, not $|{+}\\rangle|{+}\\rangle = \\tfrac12(|00\\rangle+|01\\rangle+|10\\rangle+|11\\rangle)$. The "copy" matches a real one half the time, and each qubit alone is now $I/2$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The CNOT copier is given $|{-}\\rangle|0\\rangle$.<div class="nsep"></div>What is the overlap $|\\langle{-}{-}|\\,\\text{out}\\rangle|^{2}$ with a true copy?',
        ask:{key:'m5-nocopy', choices:['$0$','$0.5$','$1$'], answer:0,
          why:'The output is $\\tfrac{1}{\\sqrt2}(|00\\rangle-|11\\rangle)$ and $|{-}{-}\\rangle=\\tfrac12(|00\\rangle-|01\\rangle-|10\\rangle+|11\\rangle)$. The two terms that meet give $\\tfrac{1}{2\\sqrt2}(1-1)=0$.'}}]}
  ]}
]},

/* Derivation: a copier keeps inner products, which forces every overlap to be 0 or 1. */
{ id:'m5-nocopy-b', module:'M5', nav:'The No-Cloning Theorem (Derivation)', title:'The No-Cloning Theorem (Derivation)',
  objective:'Derive the no-cloning theorem by comparing inner products before and after a hypothetical copier.',
  keywords:'derivation no cloning inner product unitary preserves overlap x equals x squared orthogonal identical',
  src:'L9 · the no-cloning theorem', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Teleportation'},
  {t:'title', text:'The No-Cloning Theorem (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figClone(),
      caption:'The CNOT copier. It works on the two basis states only, and the steps beside it show why no circuit can do better.'}
  ], right:[
    {t:'eq', label:'Step 1 · Suppose a copier exists', tex:'U|\\psi\\rangle|0\\rangle=|\\psi\\rangle|\\psi\\rangle,\\qquad U|\\phi\\rangle|0\\rangle=|\\phi\\rangle|\\phi\\rangle',
      note:'One unitary $U$ that copies two states $|\\psi\\rangle$ and $|\\phi\\rangle$, starting from a blank qubit.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Take the inner product of both sides', tex:'\\left(\\langle\\phi|\\langle0|\\right)U^{\\dagger}U\\left(|\\psi\\rangle|0\\rangle\\right)=\\langle\\phi|\\psi\\rangle\\langle0|0\\rangle=\\langle\\phi|\\psi\\rangle,\\qquad\\left(\\langle\\phi|\\langle\\phi|\\right)\\left(|\\psi\\rangle|\\psi\\rangle\\right)=\\langle\\phi|\\psi\\rangle^{2}',
        note:'On the left $U^{\\dagger}U=I$. On the right the inner product of two products is the product of the inner products.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Solve', tex:'x=x^{2},\\quad x=\\langle\\phi|\\psi\\rangle\\;\\Longrightarrow\\;x(1-x)=0\\;\\Longrightarrow\\;x=0\\text{ or }x=1',
        note:'So the two states are orthogonal or the same. A copier cannot work on $|0\\rangle$ and $|{+}\\rangle$ together, whose overlap is $1/\\sqrt2$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.5.2 -- */
{ id:'m5-tele', module:'M5', nav:'The Teleportation Circuit', title:'The Teleportation Circuit',
  objective:'Read the teleportation circuit stage by stage, name what each stage does, and state its role in a quantum network.',
  keywords:'teleportation circuit quantum network primitive nodes link bell pair bell measurement basis rotation classical wires correction three qubits protocol stages',
  src:'L0 · computing, sensing and networking; L9 · the three-qubit teleportation circuit', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Teleportation'},
  {t:'title', text:'The Teleportation Circuit'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figTele(false),
      caption:'The whole protocol, $q_{0}$ at the top. The double lines are classical bits: $m_{1}$ from $q_{1}$ switches the $X$, $m_{0}$ from $q_{0}$ switches the $Z$. Everything right of them waits for the bits to arrive.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'The input is destroyed, and must be', html:'After the reading, $q_{0}$ holds a bit and nothing else. If $|\\psi\\rangle$ survived on Alice’s side there would be two copies of an unknown state. Teleportation moves a state; it never copies one.'}]},
  ], right:[
    {t:'eq', key:true, label:'Four stages', tex:'\\begin{aligned} &1.\\ H,\\ \\mathrm{CNOT}_{1\\to2}: \\text{ the shared pair on } q_{1}, q_{2} \\\\ &2.\\ \\mathrm{CNOT}_{0\\to1},\\ H \\text{ on } q_{0}: \\text{ the Bell basis becomes the } Z \\text{ basis} \\\\ &3.\\ \\text{Alice reads } m_{0}, m_{1} \\\\ &4.\\ \\text{two bits travel; Bob applies } X^{m_{1}}, \\text{ then } Z^{m_{0}} \\end{aligned}',
      note:'Alice holds the unknown state on $q_{0}$ and half of a shared pair on $q_{1}$; Bob holds $q_{2}$. Teleportation uses up the pair and two bits to move a state between two nodes of a network. The last stage is not a quantum gate.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'|00\\rangle_{21} \\xrightarrow{\\;H \\text{ on } q_{1}\\;} \\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|01\\rangle\\right)_{21} \\xrightarrow{\\;\\mathrm{CNOT}_{1\\to2}\\;} \\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|11\\rangle\\right)_{21}',
        note:'Stage one. The Hadamard puts $q_{1}$ in $|{+}\\rangle$ and the CNOT copies its bit into $q_{2}$: the pair $|\\Phi^{+}\\rangle$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'Alice has made her two readings.<div class="nsep"></div>What must travel, and which way, before Bob holds $|\\psi\\rangle$?',
        ask:{key:'m5-tele', choices:['two classical bits, Alice to Bob','one qubit, Alice to Bob','two classical bits, Bob to Alice'], answer:0,
          why:'The readings select one of four corrections, and four choices take two bits. Only Bob can apply the correction, so the bits go to him.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.5.3 -- */
{ id:'m5-teleid', module:'M5', nav:'Deriving Teleportation', title:'Deriving Teleportation',
  objective:'Derive the four-branch teleportation identity from the initial product state.',
  keywords:'teleportation identity derivation four branches expansion cnot hadamard algebra three qubit state pauli frame',
  src:'L9 · teleportation identity, resources and no signaling', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Teleportation'},
  {t:'title', text:'Deriving Teleportation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figTele(true),
      caption:'The circuit with the three states of the derivation marked where they are taken. $|\\psi\\rangle=\\alpha|0\\rangle+\\beta|1\\rangle$ sits on $q_{0}$, and kets are written $|q_{2}q_{1}q_{0}\\rangle$ throughout.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'The sum is not a mixture yet', html:'Before Alice reads, the four terms are a superposition, not four things that have already happened. Chapter 3 separated a superposition from a mixture, and the difference holds here too.'}]},
  ], right:[
    {t:'eq', key:true, label:'Steps 1 and 2', tex:'\\begin{aligned} |\\Psi_{0}\\rangle &= \\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|11\\rangle\\right)_{21} \\otimes \\left(\\alpha|0\\rangle+\\beta|1\\rangle\\right)_{0} \\\\ &= \\tfrac{1}{\\sqrt2}\\Big[\\alpha\\left(|000\\rangle+|110\\rangle\\right) + \\beta\\left(|001\\rangle+|111\\rangle\\right)\\Big] \\\\ |\\Psi_{1}\\rangle &= \\tfrac{1}{\\sqrt2}\\Big[\\alpha\\left(|000\\rangle+|110\\rangle\\right) + \\beta\\left(|011\\rangle+|101\\rangle\\right)\\Big] \\end{aligned}',
      note:'Multiply out the product, then let $\\mathrm{CNOT}_{0\\to1}$ flip $q_{1}$ where $q_{0}=1$: only the $\\beta$ terms change.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Steps 3 and 4', tex:'\\begin{aligned} |\\Psi_{2}\\rangle = \\tfrac12\\Big[&\\;\\alpha|000\\rangle+\\alpha|001\\rangle+\\alpha|110\\rangle+\\alpha|111\\rangle \\\\ &+ \\beta|010\\rangle-\\beta|011\\rangle+\\beta|100\\rangle-\\beta|101\\rangle\\Big] \\\\ = \\tfrac12 &\\sum_{m_{1},m_{0}} \\left(X^{m_{1}}Z^{m_{0}}|\\psi\\rangle\\right)_{2} \\otimes |m_{1}m_{0}\\rangle_{10} \\end{aligned}',
        note:'$H$ on $q_{0}$ gives eight terms. Group them by $(q_{1},q_{0})=(m_{1},m_{0})$: what is left on $q_{2}$ is $|\\psi\\rangle$ with a Pauli in front, for every $\\alpha$ and $\\beta$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=0.6\\,|0\\rangle+0.8\\,|1\\rangle$, and Alice reads $m_{1}m_{0}=10$.<div class="nsep"></div>What does Bob hold before any correction?',
        ask:{key:'m5-teleid', choices:['$0.8\\,|0\\rangle+0.6\\,|1\\rangle$','$0.6\\,|0\\rangle-0.8\\,|1\\rangle$','$0.6\\,|0\\rangle+0.8\\,|1\\rangle$'], answer:0,
          why:'With $m_{1}=1$ and $m_{0}=0$ Bob holds $X|\\psi\\rangle$, which exchanges the two amplitudes. In the eight terms: $q_{1}q_{0}=10$ picks $\\alpha|110\\rangle$ and $\\beta|010\\rangle$.'}}]}
  ]}
]},

/* Worked example, part 1: teleporting 0.6|0> + 0.8|1>, the state before Alice acts. */
{ id:'m5-teleid-ex', module:'M5', nav:'Worked example · teleporting a state (1/3)', title:'Worked Example: Teleporting a State (1/3)',
  objective:'Write the three-qubit starting state of teleportation for a given input, term by term, in the course qubit order.',
  keywords:'worked example teleportation input state bell pair product expand terms qubit order',
  src:'L9 · teleportation identity, resources and no signaling', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Worked example'},
  {t:'title', text:'Worked Example: Teleporting a State (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figTele(true),
      caption:'The circuit with its marked states. This part builds the state at the first mark for $\\alpha=0.6$, $\\beta=0.8$.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing the input digit first, as $|q_{0}q_{1}q_{2}\\rangle$. Then every later step flips the wrong digit. In this course $q_{0}$ is the <b>last</b> digit of the ket.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'Alice holds $|\\psi\\rangle=0.6\\,|0\\rangle+0.8\\,|1\\rangle$ on $q_{0}$. The pair $\\tfrac{1}{\\sqrt2}(|00\\rangle+|11\\rangle)$ sits on $q_{2}q_{1}$.<div class="nsep"></div>What is the amplitude of $|110\\rangle$ in the starting state?',
      ask:{key:'m5-teleid-ex', choices:['$\\tfrac{0.6}{\\sqrt2}$','$\\tfrac{0.8}{\\sqrt2}$','$0.6$'], answer:0,
        why:'$|110\\rangle$ has $q_{0}=0$, which carries $\\alpha=0.6$, and $q_{2}q_{1}=11$, which carries $1/\\sqrt2$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The two pieces', tex:'|\\psi\\rangle_{0}=0.6\\,|0\\rangle+0.8\\,|1\\rangle,\\qquad|\\Phi^{+}\\rangle_{21}=\\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|11\\rangle\\right)',
        note:'Alice holds $q_{0}$ and $q_{1}$; Bob holds $q_{2}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Multiply out', tex:'|\\Psi_{0}\\rangle=\\tfrac{1}{\\sqrt2}\\Big[0.6\\left(|000\\rangle+|110\\rangle\\right)+0.8\\left(|001\\rangle+|111\\rangle\\right)\\Big]',
        note:'Write each ket as $|q_{2}q_{1}q_{0}\\rangle$: the input digit goes last.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Check the length', tex:'4\\text{ terms}:\\quad\\tfrac12\\left(0.36+0.36+0.64+0.64\\right)=1',
        note:'The product of two normalised states is normalised. This is a useful check before going on.'}]}
  ]}
]},

/* Worked example, part 2: Alice's CNOT and Hadamard on the numbers. */
{ id:'m5-teleid-ex-b', module:'M5', nav:'Worked example · teleporting a state (2/3)', title:'Worked Example: Teleporting a State (2/3)',
  objective:'Apply Alice\u2019s CNOT and Hadamard to the starting state of teleportation, term by term.',
  keywords:'worked example teleportation CNOT hadamard eight terms alice operations',
  src:'L9 · teleportation identity, resources and no signaling', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Worked example'},
  {t:'title', text:'Worked Example: Teleporting a State (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figTele(true),
      caption:'This part runs Alice\u2019s two gates, from the first mark to the third.'}
  ], right:[
    {t:'eq', label:'Step 1 · The CNOT from q0 to q1', tex:'|\\Psi_{1}\\rangle=\\tfrac{1}{\\sqrt2}\\Big[0.6\\left(|000\\rangle+|110\\rangle\\right)+0.8\\left(|011\\rangle+|101\\rangle\\right)\\Big]',
      note:'It flips the middle digit only where the last digit is $1$: $|001\\rangle\\to|011\\rangle$ and $|111\\rangle\\to|101\\rangle$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The Hadamard on q0', tex:'|{\\cdot}{\\cdot}0\\rangle\\to\\tfrac{1}{\\sqrt2}\\left(|{\\cdot}{\\cdot}0\\rangle+|{\\cdot}{\\cdot}1\\rangle\\right),\\qquad|{\\cdot}{\\cdot}1\\rangle\\to\\tfrac{1}{\\sqrt2}\\left(|{\\cdot}{\\cdot}0\\rangle-|{\\cdot}{\\cdot}1\\rangle\\right)',
        note:'Each of the four terms splits in two on its last digit. A term whose last digit was $1$ gets a minus sign on its new $1$ part.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The eight terms', tex:'\\begin{aligned}|\\Psi_{2}\\rangle=\\tfrac12\\Big[&0.6|000\\rangle+0.6|001\\rangle+0.6|110\\rangle+0.6|111\\rangle\\\\&+0.8|010\\rangle-0.8|011\\rangle+0.8|100\\rangle-0.8|101\\rangle\\Big]\\end{aligned}',
        note:'The two factors $1/\\sqrt2$ make $\\tfrac12$. Every amplitude has modulus $0.3$ or $0.4$.'}]}
  ]}
]},

/* Worked example, part 3: grouping by Alice's readings, the branch probabilities and Bob's corrections. */
{ id:'m5-teleid-ex-c', module:'M5', nav:'Worked example · teleporting a state (3/3)', title:'Worked Example: Teleporting a State (3/3)',
  objective:'Group the eight terms by Alice\u2019s two readings, find each branch probability, and apply Bob\u2019s correction.',
  keywords:'worked example teleportation group by readings branch probability correction X Z bob',
  src:'L9 · teleportation identity, resources and no signaling', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Worked example'},
  {t:'title', text:'Worked Example: Teleporting a State (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figTele(true),
      caption:'This part reads Alice\u2019s two qubits and applies the correction on Bob\u2019s wire.'}
  ], right:[
    {t:'eq', label:'Step 1 · Group by the readings', tex:'\\begin{aligned}m_{1}m_{0}=00:&\\;\\tfrac12\\left(0.6|0\\rangle+0.8|1\\rangle\\right)_{2},\\qquad01:\\;\\tfrac12\\left(0.6|0\\rangle-0.8|1\\rangle\\right)_{2}\\\\10:&\\;\\tfrac12\\left(0.8|0\\rangle+0.6|1\\rangle\\right)_{2},\\qquad11:\\;\\tfrac12\\left(-0.8|0\\rangle+0.6|1\\rangle\\right)_{2}\\end{aligned}',
      note:'Collect the terms with the same last two digits $q_{1}q_{0}$; the first digit is Bob\u2019s qubit. For $10$: $0.6|110\\rangle$ and $0.8|010\\rangle$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Each branch has probability one quarter', tex:'P(m_{1}m_{0})=\\tfrac14\\left(0.36+0.64\\right)=\\tfrac14',
        note:'The same two moduli appear in every branch, so the readings say nothing about $\\alpha$ or $\\beta$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Bob corrects', tex:'11:\\;-0.8|0\\rangle+0.6|1\\rangle\\;\\xrightarrow{\\;X\\;}\\;0.6|0\\rangle-0.8|1\\rangle\\;\\xrightarrow{\\;Z\\;}\\;0.6|0\\rangle+0.8|1\\rangle',
        note:'He applies $X^{m_{1}}$, then $Z^{m_{0}}$. Dividing a branch by $\\sqrt{P}=\\tfrac12$ removes its factor $\\tfrac12$. Each of the four branches ends in the input state.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.5.4 -- */
{ id:'m5-telecorr', module:'M5', nav:'The Correction Table', title:'The Correction Table',
  objective:'Read the correction out of the two measured bits and verify one branch by hand.',
  keywords:'correction table pauli frame measured bits branches x z gates classical feedforward teleportation recovery four cases',
  src:'L9 · teleportation identity, resources and no signaling', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Teleportation'},
  {t:'title', text:'The Correction Table'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figBranch(),
      caption:'The four branches. Each has probability exactly one quarter, whatever $|\\psi\\rangle$ was; the next scene builds the no-signalling argument on that fact.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'No correction is not a slightly worse state', html:'Averaging the four branches with weight one quarter is the depolarising channel of chapter 3 at full strength. It gives $I/2$: without the bits, teleportation does not partly work.'}]},
  ], right:[
    {t:'eq', key:true, label:'The correction', tex:'Z^{m_{0}}X^{m_{1}}\\;\\left(X^{m_{1}}Z^{m_{0}}|\\psi\\rangle\\right) = |\\psi\\rangle',
      note:'Bob holds $X^{m_{1}}Z^{m_{0}}|\\psi\\rangle$. $X$ and $Z$ are their own inverses, so he applies $X^{m_{1}}$ and then $Z^{m_{0}}$. The bits are fair coins and say nothing about $\\alpha$ or $\\beta$. They name which known operation happened, which is why two bits move a state with two continuous parameters.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} XZ|\\psi\\rangle &= -\\beta|0\\rangle+\\alpha|1\\rangle \\\\ &\\xrightarrow{\\;X\\;} \\alpha|0\\rangle-\\beta|1\\rangle \\;\\xrightarrow{\\;Z\\;}\\; \\alpha|0\\rangle+\\beta|1\\rangle \\end{aligned}',
        note:'Alice read $m_{1}m_{0}=11$, so Bob applies $X$ first, then $Z$. The other order gives $-|\\psi\\rangle$, a global phase that is harmless here. Inside a larger circuit, where the qubit may be controlled later, it would not be, so check the order every time.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=|0\\rangle$. Alice reads $m_{1}m_{0}=01$, and Bob applies $X$ by mistake instead of $Z$.<div class="nsep"></div>What is his fidelity with $|0\\rangle$?',
        ask:{key:'m5-telecorr', choices:['$0$','$0.5$','$1$'], answer:0,
          why:'Bob holds $Z|0\\rangle=|0\\rangle$, and the wrong $X$ turns it into $|1\\rangle$, orthogonal to the state sent. A wrong correction is not a small error.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.5.5 -- */
{ id:'m5-nosig', module:'M5', nav:'Teleportation and No-Signalling', title:'Teleportation and No-Signalling',
  objective:'Show that Bob’s reduced state is independent of the input and say what that rules out.',
  keywords:'no signaling reduced state maximally mixed independent of input classical channel light speed entanglement alone sends nothing',
  src:'L9 · teleportation identity, resources and no signaling', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Teleportation'},
  {t:'title', text:'Teleportation and No-Signalling'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figNosig(),
      caption:'Bob’s qubit, drawn twice. Before the bits: at the centre of the ball, carrying nothing. After the correction: the state that was sent. The qubit did not move between the two pictures; only the description of it did.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'"Bob’s qubit changed when Alice measured"', html:'Her reading changes what <b>she</b> can say about his qubit. It changes nothing Bob can observe: every measurement he makes has the same statistics as before. That is why the theory and relativity agree.'}]},
  ], right:[
    {t:'eq', key:true, label:'Bob before the bits', tex:'\\rho_{B} = \\tfrac14\\sum_{m_{1},m_{0}} X^{m_{1}}Z^{m_{0}}\\,\\rho\\,Z^{m_{0}}X^{m_{1}} = \\frac{I}{2}',
      note:'Until he learns the bits, Bob’s state is the average of the four equally likely branches. The right-hand side has no $\\rho$ in it: whatever Alice sent, Bob holds the maximally mixed state. This is the chapter-3 theorem that no local operation changes the other half of a pair, as a circuit.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\tfrac14\\Big[(r_{x},r_{y},r_{z}) + (r_{x},-r_{y},-r_{z}) + (-r_{x},-r_{y},r_{z}) + (-r_{x},r_{y},-r_{z})\\Big] = \\mathbf{0}',
        note:'The sum in the Bloch picture. $X$ flips the signs of $r_{y}$ and $r_{z}$, $Z$ flips $r_{x}$ and $r_{y}$, and $XZ$ flips $r_{x}$ and $r_{z}$. Each component cancels, and a Bloch vector of zero is $I/2$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'Alice sends $0.6\\,|0\\rangle+0.8\\,|1\\rangle$. Before the bits arrive, Bob measures his qubit in the $X$ basis.<div class="nsep"></div>What is the probability that he reads $|{+}\\rangle$?',
        ask:{key:'m5-nosig', choices:['$0.5$','$0.98$','$0.02$'], answer:0,
          why:'Before the bits his qubit is $I/2$ for every input, so every basis gives $0.5$ each. The $0.98$ is $|\\langle{+}|\\psi\\rangle|^{2}$, which only the corrected qubit shows.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.5.6 -- */
{ id:'m5-teleres', module:'M5', nav:'The Cost and Fidelity of Teleportation', title:'The Cost and Fidelity of Teleportation',
  objective:'Account for the resources one teleportation consumes and state the fidelity benchmark it must exceed.',
  keywords:'resources ebit classical bits fidelity benchmark two thirds measure and prepare singlet fraction average fidelity claim',
  src:'L9 · teleportation fidelity and experimental claims', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Teleportation'},
  {t:'title', text:'The Cost and Fidelity of Teleportation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figAccount(),
      caption:'The account, and the line a claim has to cross. Measuring the qubit and preparing a new one reaches two thirds on average over the sphere, with no entanglement at all.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'A best-case fidelity is not a result', html:'A claim states the unconditional success rate, what was discarded and why, the pair quality, any readout correction and a confidence interval. One number on one good input proves nothing.'}]},
  ], right:[
    {t:'eq', key:true, label:'Fidelity', tex:'F(\\psi) = \\langle\\psi|\\rho_{\\text{out}}|\\psi\\rangle, \\qquad F_{\\text{avg}} = \\frac{2f+1}{3}',
      note:'Moving one unknown qubit uses up one shared pair and two bits, and destroys the original. A noisy apparatus makes something close to the input, so success needs a number: the overlap of chapter 2. A machine that always outputs $|0\\rangle$ scores $F=1$ on input $|0\\rangle$, so the claim is an <b>average</b> over the sphere, written here for a pair of quality $f$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'F_{\\text{avg}} = 0.81 > \\tfrac23: \\quad f = \\frac{3F_{\\text{avg}}-1}{2} = \\frac{2.43-1}{2} = 0.715',
        note:'The run beats the classical benchmark of $2/3$. Check the formula at both ends: a separable pair, $f=0.5$, gives exactly $2/3$, and a perfect pair, $f=1$, gives $1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A shared pair has quality $f=0.85$.<div class="nsep"></div>What average fidelity can teleportation with it reach?',
        ask:{key:'m5-teleres', choices:['$0.9$','$0.85$','$0.567$'], answer:0,
          why:'$(2\\times0.85+1)/3=2.7/3=0.9$. A pair error applies a wrong Pauli, which still leaves an average overlap of $\\tfrac13$ with the input: $f\\cdot1+(1-f)\\cdot\\tfrac13$.'}}]}
  ]}
]},

/* Derivation: the average fidelity of teleportation with a pair of quality f. */
{ id:'m5-teleres-b', module:'M5', nav:'The Cost and Fidelity of Teleportation (Derivation)', title:'The Cost and Fidelity of Teleportation (Derivation)',
  objective:'Derive the average teleportation fidelity for a pair of quality f, from the average overlap after a wrong Pauli.',
  keywords:'derivation average fidelity teleportation pair quality pauli error sphere average one third',
  src:'L9 · teleportation fidelity and experimental claims', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Teleportation'},
  {t:'title', text:'The Cost and Fidelity of Teleportation (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figAccount(),
      caption:'The account and the classical line at two thirds. The steps beside it derive the fidelity formula from a simple error model.'}
  ], right:[
    {t:'eq', label:'Step 1 · The error model', tex:'\\text{with probability }f:\\;F=1;\\qquad\\text{with probability }1-f:\\;\\text{one of }X,Y,Z\\text{, each equally likely}',
      note:'A faulty pair acts like a wrong Pauli on Bob\u2019s qubit after the correction. Here $f$ is the probability that the pair is the intended Bell state. Each of the other three Bell states is the intended one with $X$, $Y$ or $Z$ on Bob’s qubit, so it leaves that Pauli error after the correction.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The overlap after a wrong Pauli', tex:'\\left|\\langle\\psi|\\sigma_{a}|\\psi\\rangle\\right|^{2}=r_{a}^{2},\\qquad\\overline{r_{a}^{2}}=\\tfrac13\\left(r_{x}^{2}+r_{y}^{2}+r_{z}^{2}\\right)=\\tfrac13',
        note:'The mean of a Pauli is a Bloch component. Averaged over the sphere the three components are alike, and their squares add to one.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Combine', tex:'F_{\\text{avg}}=f\\cdot1+(1-f)\\cdot\\tfrac13=\\frac{2f+1}{3}',
        note:'Check: $f=1$ gives $1$, and $f=\\tfrac12$ gives $\\tfrac23$, the classical line.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.L1 --- */
{ id:'m5-lab-i', module:'M5', nav:'Laboratory I \u2014 Teleportation, Step by Step', title:'Laboratory I \u2014 Teleportation, Step by Step',
  objective:'Let the reader step the teleportation circuit and see the correction selected by the measured bits.',
  keywords:'laboratory teleportation stepped branches correction measured bits reduced state bloch no signaling classical channel',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Teleportation'},
  {t:'title', text:'Laboratory I \u2014 Teleportation, Step by Step'},
  {t:'small', html:'Choose the state to send with the two angles, then walk the circuit one stage at a time. The left panel is the Bloch vector of Bob\u2019s qubit at the chosen stage; the right panel is the fidelity against the tilt of the input. Three things to find: the four branches all have probability one quarter whatever the input is, Bob\u2019s vector sits exactly at the centre until the correction is applied, and applying the wrong correction is not a small error but a completely different state.'},
  {t:'lab', id:'I'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m5-code-tele', module:'M5', nav:'Teleportation in Code', title:'Teleportation in Code',
  objective:'Run the teleportation circuit branch by branch, apply the correction the bits choose, and check what Bob holds before they arrive.',
  keywords:'code qiskit numpy program teleportation branches correction fidelity reduced state maximally mixed run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 5 · Teleportation'},
  {t:'title', text:'Teleportation in Code'},
  {t:'raw', html:()=>CODEBANK.page('m5-code-tele')}
]},

/* ---------------------------------------------------------------- 5.6.1 -- */
{ id:'m5-search', module:'M5', nav:'Unstructured Search', title:'Unstructured Search',
  objective:'State the search problem in the query model and say what the oracle is and is not.',
  keywords:'unstructured search oracle query model black box marked items reversible embedding classical baseline n over two',
  src:'L9 · Grover search and the oracle', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Grover search'},
  {t:'title', text:'Unstructured Search'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figOracle(),
      caption:'The box, and the only thing that may be done with it. How often it is opened has a clean answer; what it cost to build is a separate and messier question.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'"Unstructured" is usually false', html:'A sorted list is searched in $\\log_{2}N$ steps and a hash table in one. The quadratic saving holds only where no structure exists, and comparing it with a linear scan of a problem nobody would scan is the common misuse.'}]},
  ], right:[
    {t:'eq', key:true, label:'The oracle', tex:'U_{f}\\,|x\\rangle|y\\rangle = |x\\rangle\\,|y \\oplus f(x)\\rangle',
      note:'There are $N=2^{n}$ candidates, and $f(x)=1$ marks the $M$ that are solutions. Nothing else is known. $f$ is available only as a black box, built as chapter 4 built every reversible embedding: the exclusive OR keeps it reversible, since $f(x)\\oplus f(x)=0$. One use of the box is one <b>query</b>.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'N = 1024,\\ M = 1: \\quad \\text{about } N/2 = 512 \\text{ classical queries}',
        note:'Check the candidates one at a time. The solution is equally likely to be anywhere, so on average half the list is checked. This is the number Grover is compared with, and it counts queries, not seconds.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$N=2^{20}$ candidates with one solution, searched classically one at a time.<div class="nsep"></div>About how many queries does the search take on average?',
        ask:{key:'m5-search', choices:['$5.2\\times10^{5}$','$1.0\\times10^{3}$','$1.0\\times10^{6}$'], answer:0,
          why:'On average $(N+1)/2 = 524{,}288.5$ queries, half of $1{,}048{,}576$. The number $\\sqrt{N}=1024$ is what Grover is measured against.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.6.2 -- */
{ id:'m5-kick', module:'M5', nav:'The Phase Oracle', title:'The Phase Oracle',
  objective:'Derive phase kickback and use it to turn the standard oracle into a phase oracle.',
  keywords:'phase kickback minus state eigenstate oracle sign marked items reflection relative phase mechanism interference algorithms',
  src:'L9 · oracles and hidden implementation cost', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Grover search'},
  {t:'title', text:'The Phase Oracle'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figKick(),
      caption:'Kickback in two lines. The gate was written to change the target; the target is an eigenstate of that change, so the effect appears on the first register instead.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'A dirty target kills the phase', html:'If the oracle leaves anything behind, such as an ancilla holding a partial result, the first register is entangled with it and the interference at the end does not happen. This is why chapter 4 uncomputes.'}]},
  ], right:[
    {t:'eq', key:true, label:'Kickback', tex:'\\begin{aligned} X|{-}\\rangle &= -|{-}\\rangle \\\\ U_{f}\\,|x\\rangle|{-}\\rangle &= (-1)^{f(x)}\\,|x\\rangle|{-}\\rangle \\end{aligned}',
      note:'The oracle flips a bit, and interference needs a phase. Prepare the target in $|{-}\\rangle$, the eigenstate of the flip with eigenvalue $-1$. The target comes out unchanged, and the answer lands on the <b>first</b> register as a sign. On a superposition one query signs every marked term; no probability changes.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'f(0)=0,\\ f(1)=1: \\quad \\tfrac{1}{\\sqrt2}\\left(|0\\rangle+|1\\rangle\\right)|{-}\\rangle \\;\\mapsto\\; \\tfrac{1}{\\sqrt2}\\left(|0\\rangle-|1\\rangle\\right)|{-}\\rangle',
        note:'The query signs the $|1\\rangle$ term, so the first register moves from $|{+}\\rangle$ to $|{-}\\rangle$. Read it in the $X$ basis and the answer is certain after one query. Read it in the $Z$ basis and it is still a fair coin.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$f(0)=1$ and $f(1)=1$, and the input is $|{+}\\rangle|{-}\\rangle$.<div class="nsep"></div>What is the first register after one query?',
        ask:{key:'m5-kick', choices:['$|{+}\\rangle$, up to a global sign','$|{-}\\rangle$','entangled with the target'], answer:0,
          why:'Both terms get the sign $-1$, so the state is $-|{+}\\rangle|{-}\\rangle$. A sign on every term is a global phase, and nothing observable changed.'}}]}
  ]}
]},

/* Derivation: phase kickback from the two cases of the oracle bit. */
{ id:'m5-kick-b', module:'M5', nav:'The Phase Oracle (Derivation)', title:'The Phase Oracle (Derivation)',
  objective:'Derive phase kickback by applying the bit oracle to the minus state in both cases of the oracle bit.',
  keywords:'derivation phase kickback oracle minus state two cases sign f of x eigenstate',
  src:'L9 · oracles and hidden implementation cost', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Grover search'},
  {t:'title', text:'The Phase Oracle (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figKick(),
      caption:'Kickback in two lines: the top line is $X|-\\rangle=-|-\\rangle$, the bottom line the general oracle identity. The steps beside it derive the bottom line for each value of $f(x)$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Expand the target', tex:'U_{f}|x\\rangle|{-}\\rangle=\\tfrac{1}{\\sqrt2}\\left(|x\\rangle|0\\oplus f(x)\\rangle-|x\\rangle|1\\oplus f(x)\\rangle\\right)',
      note:'Apply the oracle to each of the two terms of $|{-}\\rangle=(|0\\rangle-|1\\rangle)/\\sqrt2$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The two cases', tex:'f(x)=0:\\;\\tfrac{1}{\\sqrt2}|x\\rangle\\left(|0\\rangle-|1\\rangle\\right)=|x\\rangle|{-}\\rangle,\\qquad f(x)=1:\\;\\tfrac{1}{\\sqrt2}|x\\rangle\\left(|1\\rangle-|0\\rangle\\right)=-|x\\rangle|{-}\\rangle',
        note:'When $f(x)=1$ the two terms change places, which is a minus sign.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · One formula, then a superposition', tex:'U_{f}|x\\rangle|{-}\\rangle=(-1)^{f(x)}|x\\rangle|{-}\\rangle\\;\\Longrightarrow\\;U_{f}\\sum_{x}c_{x}|x\\rangle|{-}\\rangle=\\Big(\\sum_{x}(-1)^{f(x)}c_{x}|x\\rangle\\Big)|{-}\\rangle',
        note:'$(-1)^{0}=1$ and $(-1)^{1}=-1$ cover both cases. The oracle is linear, so on a superposition each term gets its own sign.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.6.3 -- */
{ id:'m5-geom', module:'M5', nav:'The Geometry of Grover Search', title:'The Geometry of Grover Search',
  objective:'Write the uniform superposition in the marked and unmarked basis and give the angle it makes.',
  keywords:'grover geometry two dimensional subspace good bad states uniform superposition angle theta arcsin marked fraction plane',
  src:'L9 · geometry of amplitude amplification', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Grover search'},
  {t:'title', text:'The Geometry of Grover Search'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figGeom(),
      caption:'The plane, drawn with equal scales so the angles are the real ones. One iteration is two reflections, and two reflections are a turn by $2\\theta$. $|s\\rangle$ starts near the horizontal because a random guess almost never works.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'$\\theta$ is not a Bloch-sphere angle', html:'This is a real plane inside a $2^{n}$-dimensional space. The half-angle rules of chapter 4 do not apply here, and mixing the two pictures gives answers wrong by a factor of two.'}]},
  ], right:[
    {t:'eq', key:true, label:'The plane', tex:'\\begin{aligned} |G\\rangle &= \\frac{1}{\\sqrt{M}}\\sum_{f(x)=1}|x\\rangle, \\qquad |B\\rangle = \\frac{1}{\\sqrt{N-M}}\\sum_{f(x)=0}|x\\rangle \\\\ |s\\rangle &= \\sin\\theta\\,|G\\rangle + \\cos\\theta\\,|B\\rangle, \\qquad \\sin\\theta = \\sqrt{\\frac{M}{N}} \\end{aligned}',
      note:'$|G\\rangle$ is the equal superposition of the marked candidates and $|B\\rangle$ of the rest; they are orthonormal. The start $|s\\rangle$, Hadamards on every qubit, lies in their plane, and both operations of the algorithm keep it there. A problem in $2^{n}$ dimensions has become a problem in two.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'N = 1024,\\ M = 1: \\quad \\sin\\theta = \\tfrac{1}{32}, \\qquad \\theta = 1.79^{\\circ}, \\qquad \\sin^{2}\\theta = 0.000977',
        note:'The start makes an angle under two degrees with $|B\\rangle$. Measuring straight away finds the marked item with probability $1/1024$, one in $N$, which is the sanity test for the construction.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$N=64$ candidates, of which $M=4$ are marked.<div class="nsep"></div>What is the angle $\\theta$?',
        ask:{key:'m5-geom', choices:['$14.5^{\\circ}$','$3.6^{\\circ}$','$0.25^{\\circ}$'], answer:0,
          why:'$\\sin\\theta=\\sqrt{4/64}=0.25$, so $\\theta=\\arcsin0.25=14.5^{\\circ}$. The $0.25$ is the sine, not the angle.'}}]}
  ]}
]},

/* Derivation: the uniform start written in the plane of the marked and unmarked states. */
{ id:'m5-geom-b', module:'M5', nav:'The Geometry of Grover Search (Derivation)', title:'The Geometry of Grover Search (Derivation)',
  objective:'Derive how the uniform starting state splits into a marked and an unmarked part, and read off the angle.',
  keywords:'derivation grover plane uniform superposition marked unmarked split sine angle M over N',
  src:'L9 · geometry of amplitude amplification', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Grover search'},
  {t:'title', text:'The Geometry of Grover Search (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figGeom(),
      caption:'The plane of $|G\\rangle$ and $|B\\rangle$. The steps beside it show where the start $|s\\rangle$ lies in it.'}
  ], right:[
    {t:'eq', label:'Step 1 · Split the uniform sum', tex:'|s\\rangle=\\frac{1}{\\sqrt N}\\sum_{x}|x\\rangle=\\frac{1}{\\sqrt N}\\sum_{f(x)=1}|x\\rangle+\\frac{1}{\\sqrt N}\\sum_{f(x)=0}|x\\rangle',
      note:'Hadamards on all $n$ qubits give every string the amplitude $1/\\sqrt N$. Sort the strings into marked and unmarked.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Write each part with a unit vector', tex:'|s\\rangle=\\sqrt{\\frac{M}{N}}\\,|G\\rangle+\\sqrt{\\frac{N-M}{N}}\\,|B\\rangle',
        note:'$\\sum_{f(x)=1}|x\\rangle=\\sqrt M\\,|G\\rangle$, because $|G\\rangle$ divides that sum by $\\sqrt M$. The same holds for $|B\\rangle$ with $N-M$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Read the angle', tex:'\\sin\\theta=\\sqrt{\\frac{M}{N}},\\qquad\\cos\\theta=\\sqrt{\\frac{N-M}{N}},\\qquad\\sin^{2}\\theta+\\cos^{2}\\theta=1',
        note:'A unit vector in a plane is $(\\cos\\theta,\\sin\\theta)$. Measuring $|s\\rangle$ at once finds a marked item with probability $\\sin^{2}\\theta=M/N$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.6.4 -- */
{ id:'m5-rotate', module:'M5', nav:'The Grover Iteration', title:'The Grover Iteration',
  objective:'Show that the Grover iteration rotates the state by twice the angle theta.',
  keywords:'grover iteration oracle reflection diffusion operator inversion about the mean rotation two theta amplitude amplification',
  src:'L9 · geometry of amplitude amplification', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Grover search'},
  {t:'title', text:'The Grover Iteration'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figGeom(),
      caption:'One iteration, drawn. The oracle takes the vector below the horizontal; the diffusion brings it back above, past where it started. The two mirrors are $\\theta$ apart, so the net turn is $2\\theta$.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'The diffusion is not free', html:'It holds no information about $f$, so it is not a query. It is still a circuit: $H^{\\otimes n}$, a many-controlled phase with its Toffolis and ancillas, and $H^{\\otimes n}$. A resource estimate counts it.'}]},
  ], right:[
    {t:'eq', key:true, label:'One iteration', tex:'\\begin{aligned} O_{f} &= I - 2\\,|G\\rangle\\langle G|, \\qquad D = 2\\,|s\\rangle\\langle s| - I \\\\ D\\,O_{f} &: \\text{ a turn of the plane by } 2\\theta \\text{ towards } |G\\rangle \\end{aligned}',
      note:'The phase oracle signs the marked terms: a reflection in the $|B\\rangle$ axis. The diffusion reflects in $|s\\rangle$. Two reflections in lines $\\theta$ apart make a rotation by $2\\theta$. After $r$ iterations the angle is $(2r+1)\\theta$. In the computational basis $D$ replaces each amplitude $c_{x}$ by $2\\bar{c}-c_{x}$: inversion about the mean.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'N = 1024: \\quad \\theta = 1.79^{\\circ} \\;\\to\\; 3\\theta = 5.37^{\\circ}, \\qquad \\sin^{2}3\\theta = 0.0088',
        note:'One iteration adds the same angle $2\\theta$ every time, not the same probability. The success probability grows from $0.000977$ to $0.0088$, about nine times, because $\\sin^{2}$ of a small angle grows as its square.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$N=16$ with one marked candidate, after two iterations.<div class="nsep"></div>What angle does the state make with $|B\\rangle$?',
        ask:{key:'m5-rotate', choices:['$72.4^{\\circ}$','$43.4^{\\circ}$','$57.9^{\\circ}$'], answer:0,
          why:'$\\theta=\\arcsin\\tfrac14=14.48^{\\circ}$, and two iterations reach $5\\theta=72.4^{\\circ}$. Each iteration adds $2\\theta$ to the starting $\\theta$.'}}]}
  ]}
]},

/* Derivation: two reflections make a rotation, and the diffusion inverts about the mean. */
{ id:'m5-rotate-b', module:'M5', nav:'The Grover Iteration (Derivation)', title:'The Grover Iteration (Derivation)',
  objective:'Derive that the oracle and the diffusion together turn the state by twice the starting angle, and that the diffusion inverts each amplitude about the mean.',
  keywords:'derivation two reflections rotation two theta inversion about the mean diffusion operator',
  src:'L9 · geometry of amplitude amplification', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Grover search'},
  {t:'title', text:'The Grover Iteration (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figGeom(),
      caption:'One iteration as two mirrors. Steps 1 to 3 follow the angle of the state through both.'}
  ], right:[
    {t:'eq', label:'Step 1 · The oracle reflects in the B axis', tex:'\\cos\\alpha\\,|B\\rangle+\\sin\\alpha\\,|G\\rangle\\;\\xrightarrow{\\;O_{f}\\;}\\;\\cos\\alpha\\,|B\\rangle-\\sin\\alpha\\,|G\\rangle',
      note:'$O_{f}$ signs the marked part. In the plane the angle $\\alpha$ becomes $-\\alpha$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The diffusion reflects in the start', tex:'\\text{angle }-\\alpha\\;\\xrightarrow{\\;D\\;}\\;2\\theta-(-\\alpha)=\\alpha+2\\theta',
        note:'A reflection in a line at angle $\\theta$ sends angle $\\beta$ to $2\\theta-\\beta$. The two steps together add $2\\theta$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · After r iterations', tex:'\\theta\\;\\to\\;3\\theta\\;\\to\\;5\\theta\\;\\to\\;\\cdots\\;\\to\\;(2r+1)\\theta',
        note:'The start sits at $\\theta$, and each iteration adds the same $2\\theta$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · The diffusion in the computational basis', tex:'\\left(D\\,c\\right)_{x}=2\\cdot\\frac{1}{\\sqrt N}\\sum_{y}\\frac{1}{\\sqrt N}c_{y}-c_{x}=2\\bar{c}-c_{x}',
        note:'$D=2|s\\rangle\\langle s|-I$ and every entry of $|s\\rangle$ is $1/\\sqrt N$. Each amplitude is reflected about the mean $\\bar{c}$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.6.5 -- */
{ id:'m5-iter', module:'M5', nav:'The Optimal Number of Iterations', title:'The Optimal Number of Iterations',
  objective:'Compute the optimal iteration count and the success probability, and describe the overshoot.',
  keywords:'optimal iterations grover success probability sine squared overshoot rotate past unknown m quantum counting stopping',
  src:'L9 · geometry of amplitude amplification', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Grover search'},
  {t:'title', text:'The Optimal Number of Iterations'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figIter(),
      caption:'The success probability against the iteration count, for one marked item among $1024$. It reaches almost one at twenty-five iterations and falls back to almost nothing at fifty.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'More iterations are not better', html:'Past $r_{*}$ the vector turns beyond $|G\\rangle$ and the probability falls; near $2r_{*}$ it is back where it began. When $M$ is unknown, the fix is a random schedule of counts or an estimate of $M$, not more iterations.'}]},
  ], right:[
    {t:'eq', key:true, label:'The optimum', tex:'\\begin{aligned} P_{\\text{good}}(r) &= \\sin^{2}\\!\\big((2r+1)\\theta\\big) \\\\ r_{*} &= \\frac{\\pi}{4\\theta} - \\frac12 \\;\\approx\\; \\frac{\\pi}{4}\\sqrt{\\frac{N}{M}} \\quad (M \\ll N) \\end{aligned}',
      note:'The angle after $r$ iterations is $(2r+1)\\theta$, and the probability is its sine squared. It is largest at a right angle; take the nearest whole number to $r_{*}$. Each step adds $2\\theta\\approx2\\sqrt{M/N}$, so the count goes as $\\sqrt{N/M}$. Nothing exponential happened: a small angle was added many times.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'N = 8,\\ M = 2: \\quad \\sin\\theta = 0.5,\\ \\theta = 30^{\\circ}, \\quad r_{*} = \\tfrac{90}{60} - \\tfrac12 = 1, \\quad P = \\sin^{2}90^{\\circ} = 1',
        note:'One iteration makes the answer certain. A second gives $\\sin^{2}150^{\\circ}=0.25$, exactly the probability before any iteration: two iterations undo the work of one.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$N=256$ candidates with one marked.<div class="nsep"></div>What is the best whole number of iterations?',
        ask:{key:'m5-iter', choices:['$12$','$16$','$25$'], answer:0,
          why:'$\\theta=\\arcsin\\tfrac1{16}=0.0625\\,\\text{rad}$, so $r_{*}=\\pi/(4\\theta)-\\tfrac12=12.06$. At $12$ the probability is $0.99995$. The $16$ forgets the factor $\\pi/4$.'}}]}
  ]}
]},

/* Worked example: the best iteration count for 4 marked items among 64, checked on both neighbours. */
{ id:'m5-iter-ex', module:'M5', nav:'Worked example · choosing the iteration count', title:'Worked Example: Choosing the Iteration Count',
  objective:'Compute the optimal Grover iteration count for a given N and M, and check the two whole numbers beside it.',
  keywords:'worked example grover optimal iterations round nearest success probability sine squared',
  src:'L9 · geometry of amplitude amplification', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Worked example'},
  {t:'title', text:'Worked Example: Choosing the Iteration Count'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figIter(),
      caption:'The figure is drawn for one marked item among $1024$. The example has a larger angle, so its peak comes after only a few iterations.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Rounding $r_{*}\\approx2.61$ down to $2$ because "the formula gives $2.something$". Round to the nearest whole number, and check both neighbours when in doubt.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$N=64$ candidates, of which $M=4$ are marked.<div class="nsep"></div>Which whole number of iterations is nearest the first peak?',
      ask:{key:'m5-iter-ex', choices:['$3$','$2$','$6$'], answer:0,
        why:'$r_{*}\\approx2.61$, and $P(3)\\approx0.961$ beats $P(2)\\approx0.908$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The angle', tex:'\\sin\\theta=\\sqrt{\\tfrac{4}{64}}=\\tfrac14\\;\\Longrightarrow\\;\\theta\\approx14.48^{\\circ}',
        note:'The marked fraction gives the sine of the starting angle.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The optimum', tex:'r_{*}=\\frac{90^{\\circ}}{2\\theta}-\\tfrac12\\approx\\frac{90}{28.96}-0.5\\approx2.61',
        note:'This is $\\pi/(4\\theta)-\\tfrac12$ in degrees: the count that brings $(2r+1)\\theta$ to a right angle.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Check the two neighbours', tex:'P(2)=\\sin^{2}5\\theta\\approx\\sin^{2}72.4^{\\circ}\\approx0.908,\\qquad P(3)=\\sin^{2}7\\theta\\approx\\sin^{2}101.3^{\\circ}\\approx0.961',
        note:'Three iterations overshoot the right angle a little and still do better than two.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 5.6.6 -- */
{ id:'m5-claim', module:'M5', nav:'The Grover Speedup', title:'The Grover Speedup',
  objective:'Write Grover\u2019s claim against the five components and say precisely what it does and does not assert.',
  keywords:'grover claim query complexity optimality lower bound end to end cost data loading error correction baseline speedup honest',
  src:'L9 · oracles and hidden implementation cost', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Grover search'},
  {t:'title', text:'The Grover Speedup'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figGroverClaim(),
      caption:'Grover\u2019s claim against the five. The two in the error tone are usually left unstated, and they decide whether the saving survives on a real machine.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'What the result does say', html:'For a problem with no structure, a cheap reversible predicate and no data to load, a quantum computer needs quadratically fewer evaluations of the predicate, and that is optimal. It is a theorem about a count, not a clock.'}]},
  ], right:[
    {t:'eq', key:true, label:'Two counts', tex:'Q_{\\text{quantum}} \\approx \\tfrac{\\pi}{4}\\sqrt{N}, \\qquad Q_{\\text{classical}} \\approx \\tfrac{N}{2}',
      note:'The result is real and provable, and no quantum algorithm does better than order $\\sqrt{N}$ in this model. Three components carry heavy weight. The <b>input model</b>: loading $N$ records into a quantum memory takes $N$ steps. The <b>hardware</b>: $\\sqrt{N}$ oracle calls need error correction. The <b>baseline</b>: real problems are rarely unstructured.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} N = 1024: \\quad \\text{quantum } &25 \\times 10\\,\\mu\\text{s} = 250\\,\\mu\\text{s} \\\\ \\text{classical } &512 \\times 10\\,\\text{ns} = 5.12\\,\\mu\\text{s} \\approx 5.1\\,\\mu\\text{s} \\end{aligned}',
        note:'Twenty times fewer queries, and fifty times slower. Both ratios are correct and they point in opposite directions. The honest question is the $N$ at which $\\sqrt{N}$ slow queries beat $N/2$ fast ones.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The same query times, $10\\,\\mu\\text{s}$ and $10\\,\\text{ns}$, at $N=2^{20}$ with one marked item.<div class="nsep"></div>Which run finishes first?',
        ask:{key:'m5-claim', choices:['classical, $5.2$ vs $8.0\\,\\text{ms}$','quantum, $8.0\\,\\text{ms}$ vs $5.2\\,\\text{s}$','they tie'], answer:0,
          why:'Grover needs $804$ queries, $8.0\\,\\text{ms}$. The classical scan needs $2^{19}=524{,}288$ queries, $5.2\\,\\text{ms}$. The crossing is near $N=2.5\\times10^{6}$.'}}]}
  ]}
]},

/* Worked example: the problem size at which Grover's slower queries start to win. */
{ id:'m5-claim-ex', module:'M5', nav:'Worked example · where the speedup starts', title:'Worked Example: Where the Speedup Starts',
  objective:'Find the problem size at which Grover search with slow queries overtakes a classical scan with fast ones.',
  keywords:'worked example grover crossover problem size query time square root break even classical scan',
  src:'L9 · oracles and hidden implementation cost', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Worked example'},
  {t:'title', text:'Worked Example: Where the Speedup Starts'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figGroverClaim(),
      caption:'Grover\u2019s claim against the five. The figure shows a separate case, $N=1024$ with one marked item. The example puts a number on the hardware row: how long one query takes.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Comparing query counts and calling the quantum run faster. Below about $2.5$ million candidates these query times make the classical scan win.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A quantum query takes $10\\,\\mu\\text{s}$ and a classical one $10\\,\\text{ns}$, with one marked item.<div class="nsep"></div>Above about which $N$ does Grover finish first?',
      ask:{key:'m5-claim-ex', choices:['$2.5\\times10^{6}$','$1570$','$10^{3}$'], answer:0,
        why:'The times are equal at $\\sqrt N=500\\pi\\approx1571$, which is $N\\approx2.5\\times10^{6}$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Write both times', tex:'T_{Q}\\approx\\tfrac{\\pi}{4}\\sqrt N\\cdot10\\,\\mu\\text{s},\\qquad T_{C}\\approx\\tfrac{N}{2}\\cdot10\\,\\text{ns}',
        note:'Query count times the time of one query, for each method. The classical scan checks half the list on average, for a marked item placed at random. The quantum count leaves out preparation, diffusion and readout.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Set them equal', tex:'\\tfrac{\\pi}{4}\\sqrt N\\cdot10^{4}\\,\\text{ns}=\\tfrac{N}{2}\\cdot10\\,\\text{ns}\\;\\Longrightarrow\\;\\sqrt N=\\frac{2\\pi\\cdot10^{4}}{4\\cdot10}=500\\pi\\approx1571',
        note:'Divide both sides by $\\sqrt N$ and by $5\\,\\text{ns}$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The size', tex:'N\\approx1571^{2}\\approx2.5\\times10^{6}',
        note:'Above this size the square root wins. Each tenfold slowdown of the quantum query moves the crossing a hundredfold further out.'}]}
  ]}
]},

/* ------------------------------------------------------------- 5.6 real --- */
realGallery({ id:'m5-real-grover', nav:'Grover Search Around Us',
  title:'Grover Search Around Us', eyebrow:'Module 5 · Grover search',
  objective:'Use a library catalogue as the everyday picture of unstructured search, and see the success probability rise and then fall past the optimum.',
  keywords:'examples library card catalogue drawer search photo real world grover success probability overshoot query',
  photo:['m5_catalogue','A wall of library card-catalogue drawers, one pulled open','A catalogue is alphabetised: finding a title takes a handful of steps. Grover search assumes that kind of structure is not there.'],
  figs:[
    [figRealGrover, 'Success probability against Grover iterations, for one marked candidate among $64$. It peaks near $r_{*}=6$ and falls if the search keeps going past it.'],
    [figRealQueries, 'Queries needed against list size, log scale. Quantum grows as $\\tfrac{\\pi}{4}\\sqrt{N}$, classical as $N/2$.']
  ],
  notes:[
    {t:'note', kind:'warn', head:'The catalogue is the wrong shape for Grover', html:'Alphabetical order is exactly the structure that lets a search skip most drawers. Grover search is for the opposite case: no order to exploit, only "is this the one?" asked one entry at a time.'},
    {t:'note', kind:'err', head:'Running it longer is not always better', html:'Past the peak, another iteration turns the state further and the success probability drops. A search stopped at the right count is not the same algorithm left running.'}
  ]}),

/* ---------------------------------------------------------------- 5.L2 --- */
{ id:'m5-lab-j', module:'M5', nav:'Laboratory J \u2014 Grover Iterations and Overshoot', title:'Laboratory J \u2014 Grover Iterations and Overshoot',
  objective:'Let the reader turn the problem size and the iteration count and watch the success probability rise and fall.',
  keywords:'laboratory grover amplitude amplification iterations angle success probability overshoot optimum marked items amplitudes',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 5 · Grover search'},
  {t:'title', text:'Laboratory J \u2014 Grover Iterations and Overshoot'},
  {t:'small', html:'Choose the number of qubits and how many candidates are marked, then step the iterations. The left panel is the plane of the last two scenes with the state drawn where it actually is; the right panel is the success probability against the iteration count, with every integer marked. Three things to find: the optimum is near $\\tfrac{\\pi}{4}\\sqrt{N/M}$ and is only occasionally exact, running twice the optimum returns almost exactly the probability you started with, and marking a quarter of the candidates makes the algorithm useless because the first step already overshoots.'},
  {t:'lab', id:'J'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m5-code-grover', module:'M5', nav:'Grover Search in Code', title:'Grover Search in Code',
  objective:'Build Grover from two reflections, find the best iteration count, and watch the overshoot.',
  keywords:'code qiskit numpy program grover oracle diffusion reflection iterations success probability overshoot run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 5 · Grover search'},
  {t:'title', text:'Grover Search in Code'},
  {t:'raw', html:()=>CODEBANK.page('m5-code-grover')}
]},

/* ---------------------------------------------------------------- 5.6.7 -- */
{ id:'m5-quick', module:'M5', nav:'Quick Check', title:'Quick Check',
  objective:'Check the module ideas with twelve short predictions.',
  keywords:'quick check predict circuit depth gate count shots native gate set routing fault tolerance ramsey grover',
  budget:'A set of twelve prediction cards; the questions carry no figure.',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 5 · Quick check'},
  {t:'title', text:'Quick Check'},
  {t:'grid', cols:4, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Depth', html:'$H$ on both qubits, then $\\mathrm{CZ}$. Find the depth.',
      ask:{key:'m5-qc0', choices:['$2$','$3$','$1$'], answer:0,
        why:'One layer, then CZ.'}}],
    [{t:'note', kind:'def', head:'Circuit model', html:'$n=3$ qubits, one shot. What comes back?',
      ask:{key:'m5-qc1', choices:['3 bits','8 numbers','3 amps'], answer:0,
        why:'One bit a qubit.'}}],
    [{t:'note', kind:'def', head:'Bit order', html:'A three-qubit run prints $011$. Which entry?',
      ask:{key:'m5-qc2', choices:['$3$','$6$','$4$'], answer:0,
        why:'$0{+}2{+}1=3$.'}}],
    [{t:'note', kind:'def', head:'GHZ tree', html:'$n=32$, gates of $50$ns. Find the time.',
      ask:{key:'m5-qc3', choices:['$0.3\\mu s$','$1.6\\mu s$','$0.25\\mu s$'], answer:0,
        why:'Depth $1{+}\\log_2 32$.'}}],
    [{t:'note', kind:'def', head:'Memory', html:'$8$GB, one state vector. Largest qubit count?',
      ask:{key:'m5-qc4', choices:['$28$','$29$','$32$'], answer:0,
        why:'$16\\cdot2^{n}\\le8\\times10^{9}$.'}}],
    [{t:'note', kind:'def', head:'Shot noise', html:'$p=0.2$, $N=400$. Find the SE.',
      ask:{key:'m5-qc5', choices:['$0.02$','$0.2$','$0.002$'], answer:0,
        why:'$\\sqrt{0.16/400}$.'}}],
    [{t:'note', kind:'def', head:'Gate set', html:'$10$ CNOTs on CZ, $R_z$, $R_x$, nothing cancels. Instructions?',
      ask:{key:'m5-qc6', choices:['$70$','$30$','$10$'], answer:0,
        why:'Seven per CNOT: one CZ and two Hadamards of three rotations each.'}}],
    [{t:'note', kind:'def', head:'Routing', html:'Qubits $3$ steps apart. Extra CNOTs?',
      ask:{key:'m5-qc7', choices:['$6$','$3$','$9$'], answer:0,
        why:'$3(d-1)=6$.'}}],
    [{t:'note', kind:'def', head:'Resource claims', html:'"Solves it in $50$ queries." Missing?',
      ask:{key:'m5-qc8', choices:['most of it','baseline','nothing'], answer:0,
        why:'One of five is named.'}}],
    [{t:'note', kind:'def', head:'Fault tolerance', html:'Three-copy code, $p=0.05$. Find $p_{L}$.',
      ask:{key:'m5-qc9', choices:['$0.0073$','$0.05$','$0.15$'], answer:0,
        why:'$3p^{2}-2p^{3}$.'}}],
    [{t:'note', kind:'def', head:'Ramsey', html:'$\\varphi=120^{\\circ}$. Find $p(0)$.',
      ask:{key:'m5-qc10', choices:['$0.25$','$0.75$','$0.5$'], answer:0,
        why:'$\\cos^{2}60^{\\circ}$.'}}],
    [{t:'note', kind:'def', head:'No-cloning', html:'CNOT copier on $|0\\rangle|0\\rangle$. Succeed?',
      ask:{key:'m5-qc11', choices:['Yes','No','Only half'], answer:0,
        why:'Basis states copy fine.'}}]
  ]}
]},

/* ---------------------------------------------------------------- 5.7.1 -- */
{ id:'m5-synth', module:'M5', nav:'Summary', title:'Summary',
  objective:'Collect what this chapter added and the errors it exists to prevent.',
  keywords:'summary module 5 review circuit depth shots transpilation teleportation grover resource claim query runtime overshoot',
  steps:2, blocks:[
  {t:'eyebrow', text:'Module 5 · Summary'},
  {t:'title', text:'Summary'},
  {t:'fig', frame:true, svg:()=>figLadder(),
    caption:'The chapter as one ladder. A protocol is worth nothing until its cost has been stated in a form somebody else can check.'},
  {t:'grid', cols:4, gap:'20px', items:[
    [{t:'card', head:'The machine', items:[
      {t:'small', html:'Prepare $|0\\rangle^{\\otimes n}$, apply gates from a fixed set, measure, repeat. Depth is layers and is what a coherence time is spent against; the gate count is not. $q_{0}$ is the top wire and the last digit of the ket.'}]}],
    [{t:'card', head:'Running it', items:[
      {t:'small', html:'A state vector costs $16\\cdot2^{n}$ bytes. Sampling error shrinks as $1/\\sqrt N$; device error does not. A logical qubit is an encoded block, and correction expands space and time.'}]}],
    [{t:'card', head:'Teleportation', items:[
      {t:'small', html:'A network spends one distributed pair and two classical bits to move a state between nodes. Bob has $I/2$ before the bits arrive, so the protocol cannot signal faster than light.'}]}],
    [{t:'card', head:'Grover', items:[
      {t:'small', html:'$\\sin\\theta=\\sqrt{M/N}$, one iteration is a rotation by $2\\theta$, and $P(r)=\\sin^{2}((2r+1)\\theta)$ with $r_{*}=\\tfrac{\\pi}{4\\theta}-\\tfrac12$. Past the optimum the probability falls. Quadratic in <b>queries</b>, and silent about time.'}]}]
  ]},
  {t:'reveal', at:1, items:[
    {t:'grid', cols:2, gap:'24px', items:[
      [{t:'note', kind:'ok', head:'Five lines to be able to write without looking', html:'$\\mathrm{SE}=\\sqrt{p(1-p)/N}$ &nbsp;·&nbsp; $U_{f}|x\\rangle|{-}\\rangle=(-1)^{f(x)}|x\\rangle|{-}\\rangle$ &nbsp;·&nbsp; $|\\Psi\\rangle=\\tfrac12\\sum\\left(X^{m_{1}}Z^{m_{0}}|\\psi\\rangle\\right)|m_{1}m_{0}\\rangle$ &nbsp;·&nbsp; $\\sin\\theta=\\sqrt{M/N}$ &nbsp;·&nbsp; $P(r)=\\sin^{2}((2r+1)\\theta)$.'}],
      [{t:'note', kind:'warn', head:'Four errors that cost a whole question', html:'Reporting a gate count where a depth was asked for. Reading a printed bit string backwards. Saying teleportation finished before the bits arrived. Running more Grover iterations than the optimum.'}]
    ]}
  ]},
  {t:'reveal', at:2, items:[
    {t:'note', kind:'def', head:'What comes next', html:'Chapter 6 keeps the oracle and the kickback and changes what is done between them: one mechanism, four algorithms, and the resource discipline of this chapter applied to every one of them.'}
  ]}
]},

/* ---------------------------------------------------------------- 5.7.1b - */
{ id:'m5-projects', module:'M5', nav:'Projects to Try', title:'Projects to Try',
  dark:true, objective:'Offer four optional projects that use the module on circuits and protocols built from scratch.',
  keywords:'projects numpy qiskit depth gate count shots teleportation grover fidelity routing',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 5 · Projects'},
  {t:'title', text:'Projects to Try'},
  {t:'raw', html:()=>PROJECTS.deck('m5', [
    {title:'Race a chain against a tree', glyph:G.depth,
     aim:'Build a GHZ circuit two ways in NumPy and measure the depth each one needs.',
     learn:['Applying a gate to a flat array of amplitudes by pairing indices, as the scenes of this section do.',
            'The difference between a gate count and a depth.',
            'Why a coherence time is spent against layers and not against gates.'],
     steps:['Write `h(v,q)` and `cnot(v,c,t)` on a state of $n$ qubits, indexed $x=\\sum_k 2^k q_k$.',
            'Build the $n$-qubit GHZ state as a chain: $H$ on $q_0$, then $\\mathrm{CNOT}_{k\\to k+1}$ for $k=0,\\ldots,n-2$, one gate a layer.',
            'Build it again as a tree, starting the $H$ at the middle qubit and letting independent CNOTs share a layer.',
            'For $n=4,8,16,32$, print the depth of each version and check both give the same final amplitudes.'],
     look:'The gate count is $n$ for both circuits every time. The chain’s depth equals its gate count; the tree’s grows only as $1+\\log_2 n$. At $n=32$ the two depths already differ by a factor of five, and the amplitudes never do.'},
    {title:'Defer a measurement, then act on the read wire', glyph:G.defer,
     aim:'Simulate the deferred-measurement circuit both ways, then see what a gate on an already-read wire changes.',
     learn:['Projecting a state onto a measurement outcome and renormalising the branch that survives.',
            'Why a qubit used only to control later gates can be measured at the very end with no change of statistics.',
            'What is different about a gate applied to a qubit after it has already been read.'],
     steps:['Prepare $q_0=\\cos(\\theta/2)|0\\rangle+e^{i\\varphi}\\sin(\\theta/2)|1\\rangle$ and $q_1=|0\\rangle$.',
            'Circuit A: apply $\\mathrm{CNOT}_{0\\to1}$, then read both qubits; record $P(q_1q_0)$ over the four outcomes.',
            'Circuit B: read $q_0$ first, giving $m_0$; project and renormalise; apply $X$ on $q_1$ only where $m_0=1$; read both.',
            'Check A and B agree for every $\\theta,\\varphi$ you try, then insert a Hadamard on $q_0$ in circuit B, after its own reading, and compare again.'],
     look:'Without the extra Hadamard the two distributions match to rounding error, whatever $\\theta$ and $\\varphi$ are. With it they disagree, but the gap depends on $\\theta$ and not on $\\varphi$: circuit A has no Hadamard, so the two are now different circuits. The final reading of $q_0$ in B is no longer the bit $m_0$ that set the $X$; the same Hadamard after the CNOT in A would make the joint counts agree again.'},
    {title:'Send a state where fidelity is the only judge', glyph:G.shots,
     aim:'Run the teleportation circuit for many random input states and report the fidelity, not one good example.',
     learn:['Building the three-qubit teleportation circuit as index-pairing gates on eight amplitudes.',
            'Sampling directions on the Bloch sphere uniformly, so a benchmark is not quietly picked to look good.',
            'Reporting an average with a spread, rather than a single favourable run.'],
     steps:['Implement the circuit: $H,\\mathrm{CNOT}_{1\\to2}$ on the pair; $\\mathrm{CNOT}_{0\\to1},H$ on $q_0$; read $q_0,q_1$; apply $X^{m_1}Z^{m_0}$ to $q_2$.',
            'Draw 500 random inputs, each a uniform point on the Bloch sphere, and run the full circuit on each one.',
            'Compute the fidelity $F=|\\langle\\psi|\\phi\\rangle|^2$ between the input and what $q_2$ ends up holding, after the correction.',
            'Now corrupt the shared pair before it is used: apply a random Pauli with probability $1-f$ to $q_2$ right after the pair is made, for a few values of $f$, and repeat the fidelity average.'],
     look:'With a clean pair every run gives $F=1$ to machine precision, whatever direction was drawn — the average is not doing any work here yet. Once the pair is corrupted the average fidelity follows $(2f+1)/3$, and at $f=0.5$ it settles at $2/3$: no better than measuring the qubit and guessing a fresh one, the benchmark the scenes name.'},
    {title:'Move a CNOT down a line of qubits', glyph:G.swap,
     aim:'Route a CNOT between distant qubits on a line-shaped chip and check that the answer does not change.',
     learn:['Building a SWAP from three CNOTs and using it to carry a qubit’s amplitude along a line.',
            'Counting the two-qubit gates a routing decision costs, as a function of distance.',
            'Confirming a compiler pass by comparing final amplitudes, not by trusting the pass.'],
     steps:['On $n=6$ qubits prepare any fixed product state that is not all $|0\\rangle$, so no amplitude cancels by accident.',
            'Apply $\\mathrm{CNOT}_{0\\to5}$ directly, with no notion of a chip, and save the resulting state.',
            'Now treat the six qubits as a line $Q_0,\\ldots,Q_5$: bring $Q_0$ next to $Q_5$ with SWAPs one step at a time, apply the CNOT, and count the two-qubit gates used.',
            'Compare the two final states, and repeat for every pair $(a,b)$ on the line, plotting the gate count against $|a-b|$.'],
     look:'The routed state matches the direct one to rounding error every time: routing is bookkeeping, not a second computation. The gate count grows as $3(|a-b|-1)+1$, so the two ends of a line of six cost thirteen times what two neighbours cost for the identical logical gate.'}
  ])}
]},

/* ---------------------------------------------------------------- 5.7.2 -- */
{ id:'m5-shapes', module:'M5', nav:'Question Types', title:'Question Types',
  objective:'Name the recurring question types of chapter 5 and the method each is answered by.',
  keywords:'question types taxonomy shapes method examination practice circuit depth shots teleportation grover resource claim',
  steps:1, blocks:[
  {t:'eyebrow', text:'Module 5 · Summary and practice'},
  {t:'title', text:'Question Types'},
  {t:'small', html:'Six shapes keep coming back, and a seventh — a <b>full-length question</b> — puts three to five of them in one statement, usually as one protocol followed from its input to a reported number with an error bar on it. Name the shape before starting; the method for each is fixed.'},
  {t:'grid', cols:3, gap:'22px', items:[
    [{t:'drilltypes', module:'M5', from:0, to:2}],
    [{t:'drilltypes', module:'M5', from:2, to:4}],
    [{t:'drilltypes', module:'M5', from:4, to:6}]
  ]},
  {t:'reveal', at:1, items:[
    {t:'note', kind:'ok', head:'The check that catches most of it', html:'Probabilities add to one, a depth is never larger than a gate count, an estimated probability is quoted with $\\sqrt{p(1-p)/N}$ beside it, a reduced state that should be $I/2$ has Bloch vector zero, and a Grover probability is $\\sin^{2}$ of something and therefore never above one. Five one-line tests, and between them they catch nearly every slip this chapter can produce.'}
  ]}
]}

];

window.SCENES_M5 = SC;
})();
