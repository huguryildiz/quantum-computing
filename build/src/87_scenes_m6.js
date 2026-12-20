/* ==========================================================================
   Module 6 — Quantum algorithms.

   This chapter has one mechanism in it and four uses of that mechanism. The
   mechanism is phase kickback: an operation written to change one register
   writes a phase onto another one instead, because the register it was
   pointed at was prepared in a state that operation cannot move. Deutsch,
   Deutsch-Jozsa, phase estimation and order finding are four instances of
   that one move, and each of them is written here against the same sentence:
   nothing is gained until the unwanted amplitudes have been made to cancel.

   That sentence is the reason the chapter is arranged this way. A student who
   believes a quantum computer tries every answer at once reads the uniform
   superposition as the answer and the rest of the circuit as bookkeeping. It
   is the other way round. Preparing the superposition is free and worth
   nothing; the interference that follows it is the algorithm, and every one
   of these four algorithms is the same interference with a different question
   written into the phases.

   Two things this chapter refuses to say. The quantum Fourier transform does
   not return a spectrum: what it produces is a set of amplitudes that still
   has to be measured, and a measurement returns one index. And Shor's
   algorithm is not a quantum algorithm for factoring: the only quantum step in
   it is order finding, and the modular exponentiation that dominates its cost,
   the continued fractions that read the answer, the greatest common divisors
   that extract the factors and the repetition that covers the failures are all
   classical or classically dominated. Chapter 5's five-part resource claim is
   applied to it in full, and the answer is not a slogan.

   Every figure that carries an angle is drawn in an isotropic frame — the same
   number of pixels to the unit on both axes — and the ratio is written in the
   comment above it. Circuit drawings follow the chapter-4 rules exactly: a
   control is the `dot` item of `P.blocks`, which is a filled disc, and a target
   is an open circle with a cross in it.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const TAU = 2*Math.PI;

/* ---- the circuit-drawing kit, the same one chapters 4 and 5 use ---------- */
function wire(y,x0,x1,col){ return {t:'line',d:`M${x0},${y} H${x1}`,color:col||C.rule}; }
function cwire(y,x0,x1){ return [{t:'line',d:`M${x0},${y-2} H${x1}`,color:C.out},
                                 {t:'line',d:`M${x0},${y+2} H${x1}`,color:C.out}]; }
/* In projector mode the labels grow from a fixed baseline, so a gate and a
   meter grow with them: taller, so a label clears the control line that ends
   on the box, and the meter wider, so its word stays inside. GH2() is half
   the gate height, the offset every control line stops at. */
const BIG = () => P.labelScale() > 1;
const GH2 = () => BIG() ? 20 : 17;
function gate(x,y,label,tex,w,col){ const h=2*GH2();
  /* A box label's baseline does not move as the label grows, so in projector
     mode the grown label rode up into the top edge; there the label is drawn
     as its own item, lower, and the box carries none. */
  if(BIG()) return [{t:'box',x:x-(w||34)/2,y:y-h/2,w:w||34,h,label:'',color:col||C.h},
    {t:'text',x,y:y+11,label,tex:!!tex,fs:15,color:C.ink}];
  return {t:'box',x:x-(w||34)/2,y:y-h/2,w:w||34,h,
  label,tex:!!tex,fs:15,color:col||C.h}; }
function ctrl(x,y,col){ return {t:'dot',x,y,r:6.5,color:col||C.h}; }
function targ(x,y,col){ const k=col||C.h; return [
  {t:'line',d:`M${x-13},${y} a13,13 0 1,0 26,0 a13,13 0 1,0 -26,0`,color:k},
  {t:'line',d:`M${x},${y-13} V${y+13}`,color:k},
  {t:'line',d:`M${x-13},${y} H${x+13}`,color:k}]; }
/* A meter carries a plain word, so it takes no TeX and no `\text{}` wrapper. */
function meter(x,y,col){ const w=BIG()?64:48, h=2*GH2(); return {t:'box',x:x-w/2,y:y-h/2,w,h,label:'measure',fs:11,
  color:col||C.out}; }

/* A swap is drawn as the two crosses joined by a line, the standard mark. Two
   wires drawn crossing each other would pass straight through the wire
   between them and read as nothing at all. */
function swapMark(x,y0,y1,col){ const k=col||C.mid, c=(y)=>[
    {t:'line',d:`M${x-7},${y-7} L${x+7},${y+7}`,color:k},
    {t:'line',d:`M${x-7},${y+7} L${x+7},${y-7}`,color:k}];
  return [{t:'line',d:`M${x},${y0} V${y1}`,color:k}].concat(c(y0)).concat(c(y1)); }

/* A box diagram has no axes to stretch, so when a slide grows its figure into
   the spare height of the column, the diagram keeps its size and is centred in
   the taller frame. Chapter 4's helper: a wire here is drawn with absolute
   commands (`M60,50 H250`, `M180,52 V120`), so every absolute y in a path
   moves by the same amount, and not only the first point. The lowercase
   commands are relative and need nothing. */
function growBlocks(spec){
  const h1 = P.hOverride;
  /* A gate may be two items (box and label), so the list is flattened first. */
  const flat = spec.items.flat();
  if(!h1 || h1 <= spec.h) return P.blocks({w:spec.w, h:spec.h, items:flat});
  const dy = (h1 - spec.h) / 2;
  const items = flat.map(it => {
    const o = Object.assign({}, it);
    ['y','y1','y2'].forEach(k => { if(o[k] != null) o[k] += dy; });
    if(o.t === 'line' && o.d) o.d = o.d
      .replace(/([ML])\s*([-\d.]+),([-\d.]+)/g, (m,c,x,y) => `${c}${x},${+y + dy}`)
      .replace(/V\s*([-\d.]+)/g, (m,y) => `V${+y + dy}`);
    return o;
  });
  return P.blocks({w:spec.w, h:h1, items:items});
}

/* ---- the arithmetic the figures below compute their own numbers from -----
   Nothing in this file is a tabulated value. Each of these is the definition,
   written once, so that a figure and the caption beside it cannot drift. */

/* The phase-estimation distribution: t counting qubits in a uniform
   superposition, a phase e^{2 pi i 2^k phi} written onto each of them, then
   the inverse transform. The amplitude of the outcome y is the geometric sum
   below, and its modulus squared is the probability. */
function qpeProb(phi, t, y){
  const Q = Math.pow(2,t), d = phi - y/Q;
  /* The sum of Q terms e^{2 pi i k d} is Q when d is a whole number. */
  if(Math.abs(d - Math.round(d)) < 1e-12) return 1;
  const num = Math.sin(Math.PI*Q*d), den = Math.sin(Math.PI*d);
  return (num*num)/(Q*Q*den*den);
}
/* The order of a modulo N, by direct search. Small numbers only, which is the
   whole point of the scene it is drawn for. */
function orderOf(a,N){ let x=1%N; for(let r=1;r<=N;r++){ x=(x*a)%N; if(x===1) return r; } return 0; }
function gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){ const t=a%b; a=b; b=t; } return a; }

/* ---------------------------------------------------------------- figures --
   Each is a function, so the palette is the one in force when it is drawn. */

/* ---- the navy opening ----------------------------------------------------
   The page under these figures is navy, so the axes take that page's ink and
   the stems the dark-page tints. Four counting qubits, sixteen outcomes. Read
   straight after the Hadamards, every outcome has probability 1/16; read
   after phase estimation of phi = 0.3, the probability gathers at y = 5,
   the outcome nearest 16 phi = 4.8. */
const NAVY = {axis:'rgba(239,231,216,.34)', tick:'#9EACB9', name:'#E6E2D9'};
function openAxes(label){
  return P.Axes({w:520, h:200, xr:[-0.8,15.8], yr:[0,1.05], grid:false, chrome:NAVY,
    xlabel:label, xticksOverride:[0,5,10,15], yticksOverride:[0,1], pad:{l:44,r:26,t:16,b:40}});
}
function figOpeningBefore(){
  const a = openAxes('y');
  a.stem([...Array(16)].map((_,y)=>[y,1/16]), {color:'#82C27B', anim:{delay:0, step:.05}});
  a.note(7.5, 0.6, '\\text{superposition only: } p(y)=\\tfrac{1}{16}', {fs:15, color:'#82C27B', anchor:'middle', tex:true});
  return a.svg();
}
function figOpeningAfter(){
  const phi = 0.3, t = 4, Q = 1<<t;
  // P(y) = |(1/Q) sum_k e^{2 pi i k (phi - y/Q)}|^2
  const P_y = y => { let re=0, im=0; for(let k=0;k<Q;k++){ const g=2*Math.PI*k*(phi-y/Q); re+=Math.cos(g); im+=Math.sin(g); } return (re*re+im*im)/(Q*Q); };
  const a = openAxes('y');
  a.stem([...Array(Q)].map((_,y)=>[y,P_y(y)]), {color:'#82C27B', anim:{delay:.9, step:.05, tip:true}});
  a.note(10.5, 0.6, '\\text{after } F_{16}^{\\dagger},\\ \\varphi = 0.3', {fs:15, color:'#82C27B', anchor:'middle', tex:true});
  return a.svg();
}

/* What a query counts, and what it hides: the same box, opened once, and the
   three numbers a cost can mean. */
function figQuery(){
  return growBlocks({w:560,h:212,items:[
    {t:'box',x:200,y:22,w:160,h:92,label:'U_{f}',tex:true,fs:22,color:C.h},
    {t:'arrow',x1:60,y1:48,x2:200,y2:48,label:'|y\\rangle',tex:true,color:C.in},
    {t:'arrow',x1:60,y1:90,x2:200,y2:90,label:'|x\\rangle',tex:true,color:C.in},
    {t:'arrow',x1:360,y1:48,x2:500,y2:48,label:'|y \\oplus f(x)\\rangle',tex:true,color:C.out},
    {t:'arrow',x1:360,y1:90,x2:500,y2:90,label:'|x\\rangle',tex:true,color:C.out},
    {t:'line',d:'M20,134 H540',color:C.rule},
    {t:'text',x:95,y:166,label:'query count',fs:15,color:C.out},
    {t:'text',x:95,y:192,label:'boxes opened',fs:13},
    {t:'text',x:280,y:166,label:'gate count',fs:15,color:C.h},
    {t:'text',x:280,y:192,label:'the box, built',fs:13},
    {t:'text',x:465,y:166,label:'end-to-end',fs:15,color:C.err},
    {t:'text',x:465,y:192,label:'plus loading, repeats',fs:13}
  ]});
}

/* The four classes and the containments that are known. Deliberately not a
   Venn diagram: a nested-box picture of these four has to assert something
   about every pair, and two of those pairs are open questions, so the picture
   would be stating things nobody knows. Four separate boxes, and the
   containments written out underneath. */
function figClasses(){
  const cols = [
    ['\\mathrm{P}',   'deterministic', C.in, 12],
    ['\\mathrm{BPP}', 'with coins',    C.in, 142],
    ['\\mathrm{BQP}', 'quantum',       C.h,  272],
    ['\\mathrm{NP}',  'checkable',     C.mid, 436]
  ];
  const items = [];
  cols.forEach(([k,v,col,x])=>{
    /* Taller in projector mode, about the same centre, so the grown name
       clears the top edge, and the word under it a little lower. */
    items.push(BIG() ? {t:'box',x,y:17,w:112,h:58,label:k,tex:true,fs:19,color:col}
                     : {t:'box',x,y:22,w:112,h:50,label:k,tex:true,fs:19,color:col});
    items.push({t:'text',x:x+56,y:BIG()?101:96,label:v,fs:14});
  });
  items.push({t:'arrow',x1:124,y1:47,x2:142,y2:47});
  items.push({t:'arrow',x1:254,y1:47,x2:272,y2:47});
  items.push({t:'line',d:'M12,118 H548',color:C.rule});
  items.push({t:'text',x:180,y:152,anchor:'middle',label:'\\mathrm{P} \\subseteq \\mathrm{BPP} \\subseteq \\mathrm{BQP}',tex:true,fs:17,color:C.out});
  items.push({t:'text',x:440,y:152,anchor:'middle',label:'\\mathrm{P} \\subseteq \\mathrm{NP}',tex:true,fs:17,color:C.out});
  items.push({t:'text',x:280,y:194,anchor:'middle',label:'\\mathrm{NP} \\subseteq \\mathrm{BQP}\\ ?\\quad\\text{open}',tex:true,fs:17,color:C.err});
  return growBlocks({w:560,h:214,items});
}

/* Phase kickback for a Boolean oracle: the target is the one state the flip
   cannot move, so the answer comes back as a sign on the query wire. The
   target is the last factor of |x>|->, so it is q0 and takes the top wire. */
function figKick(){
  const Y0 = 52, Y1 = 124;
  return growBlocks({w:560,h:204,items:[
    wire(Y0,88,370), wire(Y1,88,370),
    {t:'text',x:78,y:Y0+5,anchor:'end',label:'|{-}\\rangle',tex:true,fs:16},
    {t:'text',x:78,y:Y1+5,anchor:'end',label:'|x\\rangle',tex:true,fs:16},
    {t:'box',x:180,y:28,w:100,h:120,label:'U_{f}',tex:true,fs:22,color:C.h},
    {t:'text',x:382,y:Y0+5,anchor:'start',label:'|{-}\\rangle',tex:true,fs:16,color:C.in},
    {t:'text',x:382,y:Y0+36,anchor:'start',label:'unchanged',fs:14,color:C.in},
    {t:'text',x:382,y:Y1+5,anchor:'start',label:'(-1)^{f(x)}|x\\rangle',tex:true,fs:16,color:C.out},
    {t:'text',x:230,y:182,label:'one query',fs:14}
  ]});
}

/* The same move with a general unitary: an eigenstate sends its eigenvalue up
   onto the control. The target |u> is the last factor, so it is q0 and takes
   the top wire; the control line stops at the bottom edge of the box. */
function figEigen(){
  const Y0 = 52, Y1 = 128;
  return growBlocks({w:560,h:200,items:[
    wire(Y0,88,322), wire(Y1,88,322),
    {t:'text',x:78,y:Y0+5,anchor:'end',label:'|u\\rangle',tex:true,fs:16},
    {t:'text',x:78,y:Y1+5,anchor:'end',label:'|{+}\\rangle',tex:true,fs:16},
    {t:'line',d:`M200,${Y1} V${Y0+GH2()}`,color:C.h},
    ctrl(200,Y1),
    gate(200,Y0,'U',true,44),
    {t:'text',x:334,y:Y0+5,anchor:'start',label:'|u\\rangle',tex:true,fs:16,color:C.in},
    {t:'text',x:334,y:Y0+36,anchor:'start',label:'unchanged',fs:14,color:C.in},
    {t:'text',x:334,y:Y1+5,anchor:'start',label:'\\tfrac{1}{\\sqrt2}\\big(|0\\rangle+e^{2\\pi i\\varphi}|1\\rangle\\big)',tex:true,fs:15,color:C.out},
    {t:'text',x:200,y:180,label:'one controlled gate',fs:14}
  ]});
}

/* The rule the whole chapter answers to: sixteen amplitudes before the last
   layer of Hadamards and after it, for a balanced function on four bits.
   Nothing is gained by the first picture; everything is gained by the second. */
function figCancel(){
  const n = 4, Q = 1 << n;
  /* f(x) = the parity of x, which is balanced. The amplitude before the last
     Hadamards is (-1)^{f(x)} / 4, and after them the state is the single
     basis state |1111>, which is what the sum below computes. */
  const par = x => { let p=0,y=x; while(y){ p^=y&1; y>>=1; } return p; };
  const before = [], after = [];
  for(let k=0;k<Q;k++){
    let s = 0;
    for(let x=0;x<Q;x++){
      let dot=0, t=x&k; while(t){ dot^=t&1; t>>=1; }
      s += Math.pow(-1, par(x)+dot);
    }
    before.push([k, Math.pow(-1,par(k))/Math.sqrt(Q)]);
    after.push([k, s/Q]);
  }
  const a = P.Axes({w:560,h:280,xr:[-0.6,15.6],yr:[-0.60,1.34],
    xlabel:'x\\text{ or }k', ylabel:'\\text{amplitude}',
    pad:{l:70,r:26,t:30,b:48}, xtarget:8, yticksOverride:[-0.25,0,0.25,0.5,0.75,1]});
  a.stem(before,{color:C.in,r:3.4,width:1.6});
  a.stem(after,{color:C.out,r:5.0,width:2.4});
  a.note(-0.2,1.24,'\\text{before the last layer: sixteen of size }1/4',{fs:13,color:C.in,anchor:'start',tex:true});
  /* In projector mode the note under the axis meets the grown tick numbers,
     so it moves beside the one stem it names, in the empty upper right. */
  if(BIG()) a.note(14.4,0.94,'\\text{after it: one of size }1',{fs:13,color:C.out,anchor:'end',tex:true});
  else a.note(-0.2,-0.50,'\\text{after it: one of size }1',{fs:13,color:C.out,anchor:'start',tex:true});
  return a.svg();
}

/* Deutsch's problem: the circuit, and the four promised functions with the
   one bit the circuit returns for each. */
function figDeutsch(){
  const Y0 = 50, Y1 = 112;
  /* Projector mode: the grown table needs more room, so the circuit closes
     up to the left (a narrower oracle box, the gates nearer to it) and the
     divider and the three columns follow it. */
  const big = BIG(), XH1 = big?86:92, XU = big?112:126, WU = big?58:64, XH2 = big?194:220,
        XM = big?246:266, XW = big?282:290, XD = big?292:306, XF = 360, XC = big?465:452, XR = big?535:526;
  const items = [
    wire(Y0,60,XW), wire(Y1,60,XW),
    {t:'text',x:52,y:Y0+5,anchor:'end',label:'|1\\rangle',tex:true,fs:15},
    {t:'text',x:52,y:Y1+5,anchor:'end',label:'|0\\rangle',tex:true,fs:15},
    gate(XH1,Y0,'H',true), gate(XH1,Y1,'H',true),
    {t:'box',x:XU,y:28,w:WU,h:106,label:'U_{f}',tex:true,fs:19,color:C.h},
    gate(XH2,Y1,'H',true),
    meter(XM,Y1),
    {t:'text',x:XU+WU/2,y:166,label:'one query',fs:14},
    {t:'line',d:`M${XD},18 V172`,color:C.rule},
    {t:'text',x:XF,y:34,label:'f',tex:true,fs:15},
    {t:'text',x:XC,y:34,label:'class',fs:14},
    {t:'text',x:XR,y:34,label:'reads',fs:14}
  ];
  [['f(x)=0','constant','0'],['f(x)=1','constant','0'],
   ['f(x)=x','balanced','1'],['f(x)=1\\oplus x','balanced','1']].forEach(([f,cls,out],i)=>{
    const y = 70 + i*32, col = i<2 ? C.in : C.out;
    items.push({t:'text',x:XF,y,anchor:'middle',label:f,tex:true,fs:15});
    items.push({t:'text',x:XC,y,anchor:'middle',label:cls,fs:14,color:col});
    items.push({t:'text',x:XR,y,anchor:'middle',label:out,fs:16,color:col});
  });
  return growBlocks({w:560,h:186,items});
}

/* Deutsch-Jozsa: the amplitude of the all-zero string is the mean of the
   signs, so the two promised cases land on 1 and on 0 and on nothing else. */
function figDJ(){
  const items = [
    {t:'text',x:289,y:30,anchor:'middle',label:'(-1)^{f(x)}\\text{ for the eight inputs}',tex:true,fs:14},
    {t:'text',x:500,y:30,anchor:'middle',label:'\\text{mean}',tex:true,fs:14},
    {t:'line',d:'M12,44 H548',color:C.rule}
  ];
  const draw = (y, signs, label, col, val) => {
    items.push({t:'text',x:12,y,anchor:'start',label,fs:14,color:col});
    signs.forEach((s,i)=>items.push({t:'text',x:170+i*34,y,anchor:'middle',label:s,fs:17,color:col}));
    items.push({t:'text',x:500,y,anchor:'middle',label:val,tex:true,fs:16,color:col});
  };
  draw(76, ['+','+','+','+','+','+','+','+'],'constant 0',C.in,'+1');
  draw(110,['-','-','-','-','-','-','-','-'],'constant 1',C.in,'-1');
  draw(152,['+','-','-','+','-','+','+','-'],'parity',C.out,'0');
  draw(186,['+','+','+','+','-','-','-','-'],'top bit',C.out,'0');
  return growBlocks({w:560,h:204,items});
}

/* What the separation is: exact against exact. Both classical curves are
   drawn, because quoting only the deterministic one overstates the result. */
function figDJcost(){
  const a = P.Axes({w:560,h:280,xr:[1,20],yr:[0,8.6],
    xlabel:'n\\,(\\text{input bits})', ylabel:'\\text{queries}',
    pad:{l:76,r:26,t:30,b:48}, xtarget:6,
    yticksOverride:P.decades(0,6), ytickfmt:P.decade});
  a.curve(n => Math.log10(Math.pow(2,n-1)+1), {color:C.err,width:2.6});
  a.curve(() => Math.log10(21), {color:C.h,width:2.2,dash:'5 4'});
  a.curve(() => 0, {color:C.out,width:2.6});
  /* The three names stack in a band above the highest curve, which reaches
     5.72 at twenty bits, and each is drawn in the colour of the curve it
     names rather than in the colour of anything it mentions. */
  /* In projector mode the band is laid out in pixels: the first name clear of
     the frame's top edge, the next two one grown line apart. */
  const py = 1/(a.sy(0)-a.sy(1)), s = P.labelScale(), big = s > 1;
  const y1 = big ? 8.6 - 26*s*py : 7.9, dy = big ? 21*s*py : 0.9;
  a.note(1.4,y1,'\\text{classical, exact: }2^{n-1}+1',{fs:13,color:C.err,anchor:'start',tex:true});
  a.note(1.4,y1-dy,'\\text{classical, wrong once in a million: }21',{fs:13,color:C.h,anchor:'start',tex:true});
  a.note(1.4,y1-2*dy,'\\text{quantum, exact: }1',{fs:13,color:C.out,anchor:'start',tex:true});
  return a.svg();
}

/* The transform on one basis state: every magnitude the same, and the phase
   winding at a rate the input index sets. Isotropic: the plot area is 330 px
   over an x span of 3.9875 and 240 px over a y span of 2.90, so 82.8 px to the
   unit either way and the eight phases sit on a genuine circle. The x range
   runs past the circle to hold the two notes; the formula and the sentence
   about the rate are in the caption and the cards. */
function figQFT(){
  const a = P.Axes({w:560,h:300,xr:[-1.45,2.5375],yr:[-1.45,1.45],
    pad:{l:24,r:206,t:30,b:30}, xticksOverride:[], yticksOverride:[],
    grid:false, zeroAxes:false, arrows:false});
  const ring=[]; for(let i=0;i<=220;i++){ const s=TAU*i/220; ring.push([Math.cos(s),Math.sin(s)]); }
  a.poly(ring,{color:C.grid,width:1.4,dash:'3 4'});
  a.poly([[-1.18,0],[1.18,0]],{color:C.rule,width:1.1});
  a.poly([[0,-1.18],[0,1.18]],{color:C.rule,width:1.1});
  /* x = 3 and Q = 8: the phase of amplitude k is 2 pi (3 k) / 8, so each step
     turns by 135 degrees and the eight arrows land on all eight eighths. */
  for(let k=0;k<8;k++){
    const th = TAU*3*k/8;
    a.poly([[0,0],[Math.cos(th),Math.sin(th)]],{color:k===0?C.out:C.in,width:k===0?2.6:1.8});
    a.point(Math.cos(th),Math.sin(th),{color:k===0?C.out:C.in,r:k===0?6:4.6});
    a.note(1.16*Math.cos(th),1.16*Math.sin(th),String(k),{fs:13,color:C.muted,anchor:'middle'});
  }
  a.note(1.42,0.30,'|a_{k}| = 1/\\sqrt8 = 0.354',{fs:14,color:C.in,anchor:'start',tex:true});
  a.note(1.42,-0.34,'135^{\\circ}\\text{ a step}',{fs:14,color:C.in,anchor:'start',tex:true});
  return a.svg();
}

/* The circuit on three qubits, q0 on the top wire. The most significant bit
   q2 takes a Hadamard and then a controlled rotation from each lower bit, the
   rotation halving as the control gets further away; q1 and q0 follow; and
   the swap of q0 and q2 puts the output back in order. Every control line
   stops at the edge of the box it controls. */
function figQFTcirc(){
  const Y = [44,100,156];
  const items = [
    wire(Y[0],60,530), wire(Y[1],60,530), wire(Y[2],60,530),
    {t:'text',x:52,y:Y[0]+5,anchor:'end',label:'q_{0}',tex:true,fs:15},
    {t:'text',x:52,y:Y[1]+5,anchor:'end',label:'q_{1}',tex:true,fs:15},
    {t:'text',x:52,y:Y[2]+5,anchor:'end',label:'q_{2}',tex:true,fs:15},
    gate(96,Y[2],'H',true),
    {t:'line',d:`M158,${Y[1]} V${Y[2]-GH2()}`,color:C.h}, ctrl(158,Y[1]),
    gate(158,Y[2],'R_{2}',true,BIG()?52:44),
    {t:'line',d:`M226,${Y[0]} V${Y[2]-GH2()}`,color:C.h}, ctrl(226,Y[0]),
    gate(226,Y[2],'R_{3}',true,BIG()?52:44),
    gate(292,Y[1],'H',true),
    {t:'line',d:`M354,${Y[0]} V${Y[1]-GH2()}`,color:C.h}, ctrl(354,Y[0]),
    gate(354,Y[1],'R_{2}',true,BIG()?52:44),
    gate(418,Y[0],'H',true)
  ].concat(swapMark(484,Y[0],Y[2])).concat([
    {t:'text',x:484,y:186,label:'swap',fs:14,color:C.mid}
  ]);
  return growBlocks({w:560,h:198,items});
}

/* What comes out: a distribution over indices, and one draw from it. The bars
   are what exists; the single mark is what is seen. */
function figQFTnot(){
  const Q = 8;
  /* A state with two components, so the transform has a shape worth sampling:
     the equal mixture of |1> and |5>, whose transform has weight on the even
     indices only. Computed here rather than tabulated. */
  const amp = k => {
    let re=0, im=0;
    [1,5].forEach(x=>{ const th=TAU*x*k/Q; re+=Math.cos(th)/Math.sqrt(2); im+=Math.sin(th)/Math.sqrt(2); });
    return (re*re+im*im)/Q;
  };
  const pts=[]; for(let k=0;k<Q;k++) pts.push([k,amp(k)]);
  const a = P.Axes({w:560,h:280,xr:[-0.6,7.6],yr:[0,0.62],
    xlabel:'k', ylabel:'|\\tilde a_{k}|^{2}',
    pad:{l:74,r:26,t:28,b:46}, xtarget:8, yticksOverride:[0,0.125,0.25,0.375,0.5]});
  a.stem(pts,{color:C.in,r:5,width:2.4});
  a.point(2,amp(2),{color:C.out,r:8});
  a.note(2.2,0.56,'\\text{one run returns } k=2',{fs:13,color:C.out,anchor:'start',tex:true});
  a.note(3.2,0.44,'\\text{eight numbers exist}',{fs:13,color:C.in,anchor:'start',tex:true});
  return a.svg();
}

/* The phase-estimation circuit with q0 on the top wire: counting qubit j
   controls U raised to 2^j, so the top wire applies U once and the third
   applies it four times. Then the inverse transform and the readings. */
function figQPE(){
  const Y = [40,88,136,196];
  const items = [
    wire(Y[0],60,448), wire(Y[1],60,448), wire(Y[2],60,448), wire(Y[3],60,392),
    {t:'text',x:52,y:Y[0]+5,anchor:'end',label:'|0\\rangle',tex:true,fs:15},
    {t:'text',x:52,y:Y[1]+5,anchor:'end',label:'|0\\rangle',tex:true,fs:15},
    {t:'text',x:52,y:Y[2]+5,anchor:'end',label:'|0\\rangle',tex:true,fs:15},
    {t:'text',x:52,y:Y[3]+5,anchor:'end',label:'|u\\rangle',tex:true,fs:15},
    gate(92,Y[0],'H',true), gate(92,Y[1],'H',true), gate(92,Y[2],'H',true),
    {t:'line',d:`M148,${Y[0]} V${Y[3]-GH2()}`,color:C.h}, ctrl(148,Y[0]),
    gate(148,Y[3],'U',true,40),
    {t:'line',d:`M206,${Y[1]} V${Y[3]-GH2()}`,color:C.h}, ctrl(206,Y[1]),
    gate(206,Y[3],'U^{2}',true,48),
    {t:'line',d:`M266,${Y[2]} V${Y[3]-GH2()}`,color:C.h}, ctrl(266,Y[2]),
    gate(266,Y[3],'U^{4}',true,48),
    {t:'box',x:308,y:20,w:62,h:136,label:'F^{\\dagger}',tex:true,fs:19,color:C.mid},
    meter(420,Y[0]), meter(420,Y[1]), meter(420,Y[2]),
    {t:'text',x:500,y:Y[1]+5,anchor:'middle',label:'y',tex:true,fs:17,color:C.out},
    {t:'text',x:470,y:Y[3]+5,anchor:'middle',label:'\\varphi \\approx y/2^{t}',tex:true,fs:15,color:C.out}
  ];
  return growBlocks({w:560,h:222,items});
}

/* The exact case: a phase that is a whole number of steps, and every wrong
   outcome cancelling to nothing. */
function figQPEexact(){
  const t = 3, Q = 8, phi = 3/8;
  const pts=[]; for(let y=0;y<Q;y++) pts.push([y, qpeProb(phi,t,y)]);
  const a = P.Axes({w:560,h:280,xr:[-0.6,7.6],yr:[0,1.34],
    xlabel:'y', ylabel:'P(y)',
    pad:{l:70,r:26,t:30,b:48}, xtarget:8, yticksOverride:[0,0.25,0.5,0.75,1]});
  a.stem(pts,{color:C.in,r:5,width:2.4,showZero:true});
  a.point(3,1,{color:C.out,r:7.5});
  a.note(3.3,1.16,'y=3,\\; \\varphi = 3/8',{fs:13,color:C.out,anchor:'start',tex:true});
  a.note(4.2,0.36,'\\text{seven are exactly }0',{fs:13,color:C.in,anchor:'start',tex:true});
  return a.svg();
}

/* The inexact case, at two register sizes: the mass concentrates and the
   answer is still only very probable. */
function figQPEprec(){
  const phi = 0.3;
  /* The frame reaches to 1.40 because the six-qubit peak is 0.875 and a stem
     is drawn outside the clip: a range that stopped at 0.78 would let the one
     peak this figure exists to show run off the top of the frame. */
  const a = P.Axes({w:560,h:280,xr:[-0.02,1.02],yr:[0,1.40],
    xlabel:'y/2^{t}', ylabel:'P',
    pad:{l:70,r:26,t:30,b:48}, xtarget:5, yticksOverride:[0,0.25,0.5,0.75,1]});
  const draw = (t,col,r) => { const Q=1<<t, pts=[];
    for(let y=0;y<Q;y++) pts.push([y/Q, qpeProb(phi,t,y)]);
    a.stem(pts,{color:col,r,width:1.8,showZero:true}); };
  draw(3,C.in,4.6);
  draw(6,C.out,3.0);
  a.vline(phi,{color:C.err,width:1.6,dash:'4 4'});
  a.note(0.32,1.06,'\\varphi = 0.3',{fs:13,color:C.err,anchor:'start',tex:true});
  /* The two names are one grown line apart in projector mode, in pixels. */
  const py = 1/(a.sy(0)-a.sy(1)), s = P.labelScale(), big = s > 1;
  const y1 = big ? 1.26 : 1.30, y2 = big ? y1 - 22*s*py : 1.14;
  a.note(0.50,y1,'t=3\\text{: coarse}',{fs:13,color:C.in,anchor:'start',tex:true});
  a.note(0.50,y2,'t=6\\text{: tighter, still spread}',{fs:13,color:C.out,anchor:'start',tex:true});
  return a.svg();
}

/* Where the cost is: the controlled powers, against the transform that reads
   them. Both axes are counts, and the vertical one is logarithmic because the
   two differ by three decades before the register is large. */
function figQPEcost(){
  const a = P.Axes({w:560,h:280,xr:[2,14],yr:[0,4.4],
    xlabel:'t\\,(\\text{counting qubits})', ylabel:'\\text{operations}',
    pad:{l:78,r:26,t:30,b:48}, xtarget:6,
    yticksOverride:P.decades(0,4), ytickfmt:P.decade});
  a.curve(t => Math.log10(Math.pow(2,t)-1), {color:C.err,width:2.6});
  a.curve(t => Math.log10(t*(t+1)/2), {color:C.out,width:2.6});
  a.note(5.6,3.9,'\\text{uses of } U:\\; 2^{t}-1',{fs:13,color:C.err,anchor:'start',tex:true});
  a.note(6.4,BIG()?0.5:0.66,'\\text{gates in } F^{\\dagger}:\\; \\tfrac12 t(t+1)',{fs:13,color:C.out,anchor:'start',tex:true});
  a.point(10,Math.log10(1023),{color:C.err,r:6});
  a.point(10,Math.log10(55),{color:C.out,r:6});
  a.note(10.3,2.72,'1023',{fs:13,color:C.err,anchor:'start'});
  a.note(10.3,1.94,'55',{fs:13,color:C.out,anchor:'start'});
  return a.svg();
}

/* Quantum counting: the same estimator pointed at the Grover iteration, so
   that the number of marked candidates comes out before the search is run. */
function figCount(){
  /* Projector mode: wider boxes and shorter arrows, so the grown names stay inside. */
  const big = BIG(), W = big?170:150, X = big?[6,195,384]:[12,205,398];
  return growBlocks({w:560,h:150,items:[
    {t:'box',x:X[0],y:30,w:W,h:54,label:'the Grover step',fs:14,color:C.h},
    {t:'arrow',x1:X[0]+W,y1:57,x2:X[1],y2:57},
    {t:'box',x:X[1],y:30,w:W,h:54,label:'phase estimation',fs:14,color:C.mid},
    {t:'arrow',x1:X[1]+W,y1:57,x2:X[2],y2:57},
    {t:'box',x:X[2],y:30,w:W,h:54,label:'\\text{an estimate of }M',tex:true,fs:14,color:C.out},
    {t:'text',x:X[0]+W/2,y:116,label:'e^{\\pm 2i\\theta}',tex:true,fs:16},
    {t:'text',x:X[1]+W/2,y:116,label:'\\text{reads }\\theta',tex:true,fs:15},
    {t:'text',x:X[2]+W/2,y:116,label:'M = N\\sin^{2}\\theta',tex:true,fs:15}
  ]});
}

/* The order of a modulo N, as the thing that repeats. */
function figOrder(){
  const N = 15, a0 = 2, r = orderOf(a0,N);
  const pts=[]; let x=1;
  for(let k=0;k<=12;k++){ pts.push([k,x]); x=(x*a0)%N; }
  const a = P.Axes({w:560,h:280,xr:[0,12],yr:[0,15.8],
    xlabel:'k', ylabel:'2^{k} \\bmod 15',
    pad:{l:70,r:26,t:30,b:48}, xtarget:6, yticksOverride:[0,4,8,12]});
  a.stem(pts,{color:C.in,r:5,width:2.0});
  [0,4,8,12].forEach(k=>a.point(k,1,{color:C.out,r:7}));
  a.span(0,4,13.6,'r = '+r,{color:C.out,fs:14,tex:true});
  a.note(5.2,13.0,'\\text{the period is the order}',{fs:13,color:C.muted,anchor:'start',tex:true});
  return a.svg();
}

/* Where the order hides: the eigenphases of the multiplication operator are
   the r fractions s/r, and the state the circuit actually starts in is their
   equal superposition. */
function figOrderEig(){
  const r = 4;
  const a = P.Axes({w:560,h:280,xr:[-0.06,1.06],yr:[0,1.30],
    xlabel:'\\varphi', ylabel:'\\text{weight}',
    pad:{l:70,r:26,t:30,b:48}, xtarget:5, yticksOverride:[0,0.25,0.5,0.75,1]});
  const pts=[]; for(let s=0;s<r;s++) pts.push([s/r, 1/r]);
  a.stem(pts,{color:C.in,r:6,width:2.4});
  /* The first name starts at its stem rather than centring on it, so that it
     clears the axis and the tick labels to its left. */
  ['0','\\tfrac14','\\tfrac12','\\tfrac34'].forEach((L,s)=>
    a.note(s/r+(s?0:0.015),0.40,'\\varphi='+L,{fs:13,color:C.in,anchor:s?'middle':'start',tex:true}));
  a.note(0.02,1.18,'\\text{each drawn with probability } 1/r',{fs:13,color:C.muted,anchor:'start',tex:true});
  return a.svg();
}

/* The cost of the whole order-finding circuit, and where it sits: the
   modular exponentiation, and not the transform that reads it. */
function figModexp(){
  const a = P.Axes({w:560,h:280,xr:[0,2600],yr:[2,13.4],
    xlabel:'L\\,(\\text{bits of }N)', ylabel:'\\text{gates}',
    pad:{l:78,r:26,t:30,b:48}, xtarget:5,
    yticksOverride:P.decades(2,11).filter(v=>v%2===0), ytickfmt:P.decade});
  a.curve(L => L>0 ? 3*Math.log10(L) + Math.log10(4) : null, {color:C.err,width:2.6});
  a.curve(L => L>0 ? 2*Math.log10(2*L) : null, {color:C.out,width:2.6});
  /* Both names sit clear of the curves: the arithmetic tops out at 10.8 and
     the frame reaches 13.4, and the transform's name sits under its curve. */
  a.note(120,12.2,'\\text{modular exponentiation: } L^{3}',{fs:13,color:C.err,anchor:'start',tex:true});
  a.note(1180,BIG()?4.8:5.2,'\\text{the transform: } L^{2}',{fs:13,color:C.out,anchor:'start',tex:true});
  a.vline(2048,{color:C.rule,width:1.3,dash:'3 4'});
  a.note(2048,BIG()?2.55:2.9,'L=2048',{fs:13,color:C.muted,anchor:'middle',tex:true});
  return a.svg();
}

/* Continued fractions: the measured fraction, and the ladder that turns it
   into the small denominator hiding inside it. */
function figCF(){
  const items = [
    {t:'text',x:280,y:BIG()?40:30,anchor:'middle',label:'\\frac{y}{Q} = \\frac{85}{512} = 0.166016\\ldots',tex:true,fs:18,color:C.in},
    {t:'text',x:90,y:78,anchor:'middle',label:'step',fs:14},
    {t:'text',x:230,y:78,anchor:'middle',label:'quotient',fs:14},
    {t:'text',x:380,y:78,anchor:'middle',label:'convergent',fs:14},
    {t:'line',d:'M20,90 H540',color:C.rule}
  ];
  [['1','0','0/1'],['2','6','1/6'],['3','42','42/253']].forEach(([k,q,c],i)=>{
    const y = 120 + i*34, hit = i===1;
    items.push({t:'text',x:90,y,anchor:'middle',label:k,fs:15});
    items.push({t:'text',x:230,y,anchor:'middle',label:q,fs:15});
    items.push({t:'text',x:380,y,anchor:'middle',label:c,tex:true,fs:16,color:hit?C.out:C.muted});
  });
  items.push({t:'text',x:448,y:154,anchor:'start',label:'\\leftarrow r=6',tex:true,fs:16,color:C.out});
  return growBlocks({w:560,h:204,items});
}

/* The failure modes, and what each of them costs: a run that fails is
   detected and repeated, and none of the repairs is quantum. */
function figRepeat(){
  /* The colour marks the repair and not the row, because the repair is what
     the third column is about: amber for a run that is simply repeated, red
     for one that costs a whole base, green for the one that finishes. Two
     rows share a repair and therefore share a colour. */
  const rows = [
    ['s=0','\\text{nothing about }r','run again',C.h],
    ['\\gcd(s,r)>1','\\text{a divisor of }r','run again',C.h],
    ['r\\text{ odd}','\\text{no square root}','new base',C.err],
    ['a^{r/2} \\equiv -1','\\text{trivial divisors}','new base',C.err],
    ['\\text{otherwise}','\\text{two factors}','done',C.out]
  ];
  const items = [
    {t:'text',x:100,y:28,anchor:'middle',label:'what went wrong',fs:14},
    {t:'text',x:300,y:28,anchor:'middle',label:'what comes out',fs:14},
    {t:'text',x:470,y:28,anchor:'middle',label:'what to do',fs:14},
    {t:'line',d:'M12,40 H548',color:C.rule}
  ];
  rows.forEach(([a,b,c,col],i)=>{
    const y = 70 + i*34;
    items.push({t:'text',x:100,y,anchor:'middle',label:a,tex:true,fs:15,color:col});
    items.push({t:'text',x:300,y,anchor:'middle',label:b,tex:true,fs:15});
    items.push({t:'text',x:470,y,anchor:'middle',label:c,fs:14,color:col});
  });
  return growBlocks({w:560,h:222,items});
}

/* The workflow, with the one quantum box marked and everything else in the
   tone of the classical work it is. */
function figShor(){
  const steps = [
    ['choose a base, take one gcd','classical'],
    ['find the order of the base','quantum'],
    ['continued fractions','classical'],
    ['confirm the order','classical'],
    ['two more gcds','classical']
  ];
  const items = [];
  steps.forEach(([txt,kind],i)=>{
    const y = 14 + i*40, q = kind==='quantum';
    items.push({t:'box',x:40,y,w:300,h:30,label:txt,fs:14,color:q?C.h:C.rule});
    items.push({t:'text',x:364,y:y+20,anchor:'start',label:kind,fs:14,color:q?C.h:C.muted});
    if(i<4) items.push({t:'line',d:`M190,${y+30} V${y+40}`,color:C.rule});
  });
  return growBlocks({w:560,h:212,items});
}

/* The whole of N = 15 with a = 2, worked, so that the classical steps can be
   checked by hand and the quantum step can be seen to be one of five. */
function figShor15(){
  const N = 15, a0 = 2, r = orderOf(a0,N);
  const half = Math.pow(a0,r/2);
  return growBlocks({w:560,h:236,items:[
    {t:'text',x:280,y:30,anchor:'middle',label:'N = 15, \\quad a = 2, \\quad \\gcd(2,15) = 1',tex:true,fs:16,color:C.in},
    {t:'text',x:280,y:70,anchor:'middle',label:'2^{0},\\ldots,2^{4} \\equiv 1,\\,2,\\,4,\\,8,\\,1 \\pmod{15}',tex:true,fs:16},
    {t:'text',x:280,y:106,anchor:'middle',label:'r = '+r+'\\text{, even}',tex:true,fs:16,color:C.h},
    {t:'text',x:280,y:142,anchor:'middle',label:'2^{r/2} = '+half+' \\not\\equiv -1 \\pmod{15}',tex:true,fs:16,color:C.h},
    {t:'text',x:160,y:182,anchor:'middle',label:'\\gcd('+(half-1)+',15) = '+gcd(half-1,N),tex:true,fs:16,color:C.out},
    {t:'text',x:400,y:182,anchor:'middle',label:'\\gcd('+(half+1)+',15) = '+gcd(half+1,N),tex:true,fs:16,color:C.out},
    {t:'text',x:280,y:220,anchor:'middle',label:'15 = 3 \\times 5',tex:true,fs:17,color:C.out}
  ]});
}

/* What the result threatens and what it does not. */
function figRSA(){
  return growBlocks({w:560,h:196,items:[
    {t:'box',x:12,y:22,w:270,h:42,label:'RSA, Diffie-Hellman, ECC',fs:14,color:C.err},
    {t:'text',x:147,y:86,label:'broken, once the machine exists',fs:13,color:C.err},
    {t:'box',x:12,y:112,w:270,h:42,label:'AES and hash functions',fs:14,color:C.out},
    {t:'text',x:147,y:176,label:'a square root: longer keys',fs:13,color:C.out},
    {t:'box',x:306,y:22,w:242,h:132,label:'',color:C.rule},
    {t:'text',x:427,y:56,label:'why move now',fs:15,color:C.h},
    {t:'text',x:427,y:90,label:'recorded today',fs:14},
    {t:'text',x:427,y:116,label:'decrypted later',fs:14}
  ]});
}

/* Shor's claim, laid against the five things a claim has to name. */
function figShorClaim(){
  const rows = [
    ['task','\\text{factor an }L\\text{-bit } N = pq',C.h,true],
    ['input model','the number itself, nothing to load',C.h],
    ['accuracy','constant, checked classically',C.h],
    ['hardware model','fault tolerant, millions of qubits',C.err],
    ['baseline','\\text{number field sieve: } e^{c\\,L^{1/3}(\\log L)^{2/3}}',C.err,true]
  ];
  const items = [];
  rows.forEach(([k,v,col,tex],i)=>{
    const y = 14 + i*40;
    items.push({t:'box',x:12,y,w:146,h:32,label:k,fs:14,color:col});
    items.push({t:'text',x:172,y:y+21,anchor:'start',label:v,tex:!!tex,fs:14});
  });
  /* The two boxes in the error tone are the last two, and the caption beside
     this figure says two. A caption that names a count has to match what the
     figure marks. */
  return growBlocks({w:560,h:214,items});
}

/* The family the one move belongs to. Order finding sits inside period
   finding with factoring in it; the discrete logarithm is a period-finding
   problem in two variables and so sits beside order finding, not inside it. */
function figFamily(){
  return growBlocks({w:560,h:236,items:[
    {t:'box',x:12,y:14,w:536,h:190,label:'',color:C.rule},
    {t:'text',x:280,y:40,label:'the hidden subgroup problem',fs:15,color:C.muted},
    {t:'box',x:40,y:56,w:480,h:136,label:'',color:C.mid},
    {t:'text',x:280,y:82,label:'period finding',fs:15,color:C.mid},
    {t:'box',x:62,y:98,w:236,h:80,label:'',color:C.in},
    {t:'text',x:180,y:128,label:'order finding',fs:15,color:C.in},
    {t:'text',x:180,y:156,label:'factoring',fs:14,color:C.in},
    {t:'text',x:410,y:142,label:'discrete logarithms',fs:14,color:C.mid},
    {t:'text',x:280,y:226,label:'Grover sits outside every box',fs:14,color:C.err}
  ]});
}

/* The chapter as one ladder. The sentence that closes it is the caption. */
function figLadder(){
  return P.blocks({w:760,h:146,items:[
    {t:'box',x:24,y:44,w:150,h:56,label:'a phase',fs:13,color:C.in},
    {t:'arrow',x1:174,y1:72,x2:214,y2:72},
    {t:'box',x:214,y:44,w:150,h:56,label:'interference',fs:13,color:C.h},
    {t:'arrow',x1:364,y1:72,x2:404,y2:72},
    {t:'box',x:404,y:44,w:150,h:56,label:'a number read',fs:13,color:C.out},
    {t:'arrow',x1:554,y1:72,x2:594,y2:72},
    {t:'box',x:594,y:44,w:146,h:56,label:'a claim',fs:13,color:C.mid},
    {t:'text',x:99,y:124,label:'kickback writes it',fs:12},
    {t:'text',x:289,y:124,label:'the wrong answers cancel',fs:12},
    {t:'text',x:479,y:124,label:'one index, not a spectrum',fs:12},
    {t:'text',x:667,y:124,label:'five things, or nothing',fs:12}
  ]});
}

/* ==== Around Us figures — one gallery slide at the end of three sections.
   The figures below are schematic but true: each is computed from the same
   definitions the teaching scenes use (`qpeProb`, `orderOf`, `gcd`), not
   drawn from a table. ==== */

/* Phase estimation, read as a tuning fork reads a pitch: the register never
   lands on the true phase unless it happens to be an exact t-bit fraction,
   but it always piles most of the probability onto the nearest reading. */
function figForksSpread(){
  const phi = 0.27, t = 4, Q = 1<<t;
  const a = P.Axes({w:520,h:260,xr:[-0.02,1.02],yr:[0,0.62],
    xlabel:'y/2^{t}', ylabel:'P(y)',
    pad:{l:64,r:20,t:26,b:44}, xtarget:5, yticksOverride:[0,0.2,0.4,0.6]});
  const pts=[]; for(let y=0;y<Q;y++) pts.push([y/Q, qpeProb(phi,t,y)]);
  a.stem(pts,{color:C.in,r:4});
  const near = Math.round(phi*Q);
  a.point(near/Q, qpeProb(phi,t,near), {color:C.out,r:6});
  a.vline(phi,{color:C.err,width:1.4,dash:'4 4'});
  a.note(phi+0.02,0.58,'\\varphi = 0.27',{fs:12,color:C.err,anchor:'start',tex:true});
  return a.svg();
}
/* The floor is the physics, not the luck of one example: for every phase and
   a fixed register size, the two nearest readings together never fall below
   8/pi^2, the same bound m6-qpeprec states. Swept here over 400 phases. */
function figForksFloor(){
  const t = 4, Q = 1<<t, floor = 8/(Math.PI*Math.PI);
  const a = P.Axes({w:520,h:260,xr:[0,1],yr:[0.75,1.02],
    xlabel:'\\varphi', ylabel:'\\text{top two outcomes}',
    pad:{l:64,r:20,t:26,b:44}, xtarget:5, yticksOverride:[0.75,0.811,0.9,1.0]});
  a.curve(phi=>{
    const probs=[]; for(let y=0;y<Q;y++) probs.push(qpeProb(phi,t,y));
    probs.sort((x,y)=>y-x); return probs[0]+probs[1];
  }, {color:C.in, n:400});
  a.hline(floor, {color:C.err,width:1.4,dash:'4 4'});
  a.note(0.55,BIG()?0.763:0.775,'8/\\pi^{2} = 0.811',{fs:12,color:C.err,anchor:'start',tex:true});
  return a.svg();
}

/* Order finding, read as a gear train: multiplying by a modulo N is one turn
   of the mechanism, and it returns to the start after r turns whatever N and
   a are, the same computation figOrder uses with a different pair. */
function figGearsCycle(){
  const N = 15, a0 = 7, r = orderOf(a0,N);
  const pts=[]; let x=1;
  for(let k=0;k<=10;k++){ pts.push([k,x]); x=(x*a0)%N; }
  /* Projector mode: a taller range, so the span's grown name stays below the axis name. */
  const a = P.Axes({w:520,h:260,xr:[0,10],yr:[0,BIG()?18:15.8],
    xlabel:'k', ylabel:'7^{k} \\bmod 15',
    pad:{l:64,r:20,t:26,b:44}, xtarget:5, yticksOverride:[0,4,8,12]});
  a.stem(pts,{color:C.in,r:4.6});
  for(let k=0;k<=10;k+=r) a.point(k,1,{color:C.out,r:6});
  a.span(0,r,13.8,'r = '+r,{color:C.out,fs:13,tex:true});
  return a.svg();
}
/* The order is a property of the base as much as of the modulus: sweeping a
   over every value coprime to 15 gives orders of very different lengths, the
   gear analogy for six forks each ringing a different, fixed number of beats
   before the whole train realigns. */
function figGearsSpread(){
  const N = 15, bases=[]; for(let x=1;x<N;x++) if(gcd(x,N)===1) bases.push(x);
  const pts = bases.map((x,i)=>[i,orderOf(x,N)]);
  const a = P.Axes({w:520,h:260,xr:[-0.5,bases.length-0.5],yr:[0,5],
    xlabel:'a', ylabel:'\\text{order of }a\\text{ mod }15',
    pad:{l:64,r:20,t:26,b:44}, xtarget:8, xticksOverride:bases.map((_,i)=>i),
    xtickfmt:(v)=>String(bases[Math.round(v)]??''), yticksOverride:[0,1,2,4]});
  a.stem(pts,{color:C.in,r:4.6});
  return a.svg();
}

/* Factoring, read against the data centre it protects: the classical route
   through the modulus (trial division, about sqrt(N) = 2^{L/2} steps) and
   the arithmetic order finding needs (about L^3 gates, m6-modexp's own
   scaling) against the size of the modulus in bits. */
function figDataGrowth(){
  const a = P.Axes({w:520,h:260,xr:[0,256],yr:[0,42],
    xlabel:'L\\,(\\text{bits of }N)', ylabel:'\\log_{10}(\\text{steps})',
    pad:{l:64,r:20,t:26,b:44}, xtarget:5, yticksOverride:[0,10,20,30,40]});
  a.curve(L=>L>0? (L/2)*Math.log10(2) : null, {color:C.err,width:2.4});
  a.curve(L=>L>0? 3*Math.log10(L) : null, {color:C.out,width:2.4});
  a.note(6,34,'\\text{trial division: }2^{L/2}',{fs:12,color:C.err,anchor:'start',tex:true});
  a.note(6,18,'\\text{order finding: }L^{3}',{fs:12,color:C.out,anchor:'start',tex:true});
  return a.svg();
}
/* The one classical step in Shor's own procedure, shown as what it is: two
   greatest-common-divisor computations turning one order into two factors.
   Same N=21, a=2, r=6 the m6-shor worked example already states and checks. */
function figDataGcd(){
  const rows = [['a^{r/2}-1=7','\\gcd(7,21)=7',C.in],['a^{r/2}+1=9','\\gcd(9,21)=3',C.h]];
  const items=[];
  rows.forEach(([lab,glab,col],i)=>{
    const y=20+i*100;
    items.push({t:'text',x:130,y:y+18,anchor:'middle',label:lab,tex:true,fs:15,color:C.muted});
    items.push({t:'text',x:280,y:y+18,anchor:'middle',label:'\\to',tex:true,fs:15,color:C.muted});
    items.push({t:'box',x:330,y,w:150,h:44,label:glab,tex:true,fs:14,color:col});
  });
  return growBlocks({w:520,h:220,items});
}

/* Small sketches for the projects cards. The projects page is dark, so they
   are drawn in the dark-page signal tints, the same four used throughout this
   file's figures. Modelled on the equivalent block in the reference course;
   defined locally here rather than touching 90_app.js. */
const G6 = (() => {
  const sv = b => `<svg viewBox="0 0 92 44">${b}</svg>`;
  const ln = (d,c,w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w||2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const AX='rgba(239,231,216,.30)', CY='#4FBECE', GR='#82C27B', AM='#E5B255', VI='#AC99DC';
  return {
    signs: sv(ln('M2 38 H90',AX,1)+[0,10,20,30,40,50,60,70,80].map((x,i)=>
      ln(`M${x+3} 22 v${i%2?10:-10}`,CY,1.8)).join('')),
    wheel: sv(`<circle cx="46" cy="22" r="17" fill="none" stroke="${AX}" stroke-width="1.4"/>`
      +[0,1,2,3,4,5].map(k=>{ const a=k*Math.PI/3; return ln(`M46 22 L${(46+17*Math.cos(a)).toFixed(1)} ${(22-17*Math.sin(a)).toFixed(1)}`,GR,1.4); }).join('')
      +ln('M46 22 L63 22',AM,2)+`<circle cx="63" cy="22" r="3" fill="${AM}"/>`),
    order: sv(ln('M2 30 H90',AX,1)+[6,16,26,36,46,56].map((x,i)=>{
        const h=[6,12,20,32,20,6][i]; return ln(`M${x} 30 V${30-h}`,VI,2.2)+`<circle cx="${x}" cy="${30-h}" r="2" fill="${VI}"/>`; }).join('')),
    factor: sv(ln('M14 8 H78 V36 H14 Z',AX,1.3)+ln('M14 22 H46',AX,1)+ln('M46 8 V36',AX,1)
      +`<circle cx="30" cy="15" r="3" fill="${CY}"/>`+`<circle cx="30" cy="29" r="3" fill="${CY}"/>`
      +`<circle cx="62" cy="22" r="4" fill="${AM}"/>`)
  };
})();

/* ==== Around Us — one gallery slide at the end of three sections. Adapted
   from the reference course's realGallery (signals-and-systems, 82_scenes_m1.js):
   no `src` field, module fixed to M6. ==== */
function realGallery(cfg){
  return { id:cfg.id, module:'M6', nav:cfg.nav, title:cfg.title,
    objective:cfg.objective, keywords:cfg.keywords,
    budget:cfg.budget||'A gallery of two figures and a photo; each figure is one example.',
    slide:true, steps:cfg.notes.length-1, blocks:[
    {t:'eyebrow', text:cfg.eyebrow},
    {t:'title', text:cfg.title},
    {t:'cols', ratio:'c-8-4', fill:true, left:[
      {t:'grid', cols:2, gap:'18px 22px', items:cfg.figs.map(([svg,cap])=>
        [{t:'fig', frame:true, svg, caption:cap}])}
    ], right:(cfg.photos ? [{t:'grid', cols:cfg.photos.length, gap:'12px 14px', items:cfg.photos.map(([k,alt,cap])=>
        [{t:'fig', svg:()=>`<img class="photo" src="${IMG[k]}" alt="${alt}">`, caption:cap}])}] : [])
      .concat(cfg.notes.map((n,i)=>i ? {t:'reveal', at:i, items:[n]} : n))}
  ]};
}

/* ---------------------------------------------------------------- 6.5.6 -- */
const M6_REAL_FORKS = realGallery({ id:'m6-real-forks', nav:'Phase Estimation Around Us',
  title:'Phase Estimation Around Us', eyebrow:'Module 6 · Phase estimation',
  objective:'Connect reading off a fixed pitch or frequency to the way phase estimation reads off a fixed phase.',
  keywords:'examples tuning fork pitch frequency reading register precision phase estimation everyday',
  photos:[['m6_forks','A row of six graded steel tuning forks of different sizes standing on wooden blocks',
    'Each fork is built to ring at one fixed pitch. Phase estimation is the same kind of reading: naming a fixed number as precisely as the instrument allows.']],
  figs:[
    [()=>figForksSpread(), 'A phase that is not an exact fraction of the register: the reading spreads over several outcomes, but almost all of it piles onto the one nearest the truth (green).'],
    [()=>figForksFloor(), 'The two nearest outcomes together, for every possible phase, at a fixed register size. The curve never dips below $8/\\pi^{2}$: the guarantee is a property of the method, not of a lucky phase.']
  ],
  notes:[
    {t:'note', kind:'def', head:'A count, not a spectrum', html:'A fork gives you one number, its pitch. Phase estimation returns one register reading, and $8/\\pi^{2}\\approx0.811$ is how often it is one of the two closest to the truth.'},
    {t:'note', kind:'warn', head:'More qubits is a finer scale', html:'A longer row of forks only narrows which one you are nearest to; more counting qubits narrow the reading the same way, without making it exact.'}
  ]});

/* ---------------------------------------------------------------- 6.6.6 -- */
const M6_REAL_GEARS = realGallery({ id:'m6-real-gears', nav:'Order Finding Around Us',
  title:'Order Finding Around Us', eyebrow:'Module 6 · Order finding',
  objective:'Connect a meshing gear train returning to its starting alignment to the order of a modular multiplication.',
  keywords:'examples clock gears mechanism teeth cycle period order finding everyday interlocking',
  photos:[['m6_gears','Interlocking brass gears of different tooth counts inside an old clock mechanism',
    'Gears with different tooth counts realign only after a fixed number of turns, the mechanical version of an order.']],
  figs:[
    [()=>figGearsCycle(), 'Repeated multiplication by $7$ modulo $15$: the sequence returns to $1$ after $r=4$ steps (green), then repeats.'],
    [()=>figGearsSpread(), 'The order of $a$ modulo $15$ for every $a$ coprime to $15$. Some bases cycle back in one step, others in four.']
  ],
  notes:[
    {t:'note', kind:'def', head:'The period is the point', html:'A twelve-tooth gear meshed with an eight-tooth one realigns every $\\mathrm{lcm}(12,8)=24$ teeth; order finding computes the modular version, $a^{r}\\equiv1\\pmod N$.'},
    {t:'note', kind:'warn', head:'Size is the difficulty', html:'$N=15$ is short enough to draw; real moduli have hundreds of digits, where walking the cycle classically is the step order finding replaces.'}
  ]});

/* ---------------------------------------------------------------- 6.7.7 -- */
const M6_REAL_DATACENTRE = realGallery({ id:'m6-real-datacentre', nav:'Factoring Around Us',
  title:'Factoring Around Us', eyebrow:'Module 6 · Factoring and period finding',
  objective:'Connect public-key cryptography in data centres to the classical-versus-quantum cost gap that order finding opens.',
  keywords:'examples data centre server racks rsa keys encryption factoring cost gcd everyday',
  photos:[['m6_datacentre','A data-centre aisle lined with tall server racks, cabling running along the ceiling',
    'Public-key schemes such as RSA secure links to machines like these; RSA rests on a modulus that is hard to factor.']],
  figs:[
    [()=>figDataGrowth(), 'Steps against the modulus size: trial division ($2^{L/2}$, red) against the arithmetic order finding needs ($L^{3}$, green). The gap widens with every added bit.'],
    [()=>figDataGcd(), 'The one classical step that turns an order into two factors: two gcd computations, for the $N=21$, $r=6$ example already checked on the order-finding pages.']
  ],
  notes:[
    {t:'note', kind:'def', head:'One step changes, four do not', html:'Choosing the base, the two gcd computations and the classical check are ordinary arithmetic; order finding is the one piece no known classical method does quickly at RSA sizes.'},
    {t:'note', kind:'warn', head:'A simpler baseline than the real attack', html:'Trial division is plotted because it states cleanly; the number field sieve that real attacks use is much faster, yet its cost still grows faster than any power of $L$.'}
  ]});

const SC = [

/* ---------------------------------------------------------------- 6.0.1 -- */
{ id:'m6-open', module:'M6', nav:'Module 6 opening', title:'Quantum Algorithms',
  objective:'State the one mechanism this chapter is built on and the sentence every algorithm in it has to answer.',
  keywords:'quantum algorithms overview module 6 phase kickback interference cancellation deutsch jozsa fourier phase estimation shor introduction',
  src:'L10 · computational models: what is being counted?', dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Quantum algorithms'},
  {t:'title', level:1, text:'Quantum Algorithms'},
  {t:'lede', text:'A quantum computer does not try every answer at once. It holds many amplitudes, and a measurement returns one string of bits. An algorithm earns something only if it can arrange for the amplitudes of the answers it does not want to cancel before that measurement happens. This chapter is four ways of arranging exactly that, and they are all the same arrangement.'},
  {t:'cols', ratio:'c-6-6', left:[
    {t:'raw', html:`<div style="margin-top:16px">
      <div style="font-family:var(--mono);font-size:12.5px;letter-spacing:.14em;color:var(--slate);margin-bottom:10px">THE ENTIRE MODULE, IN TWO LINES</div></div>`},
    {t:'eq', tex:'U_{f}\\,|x\\rangle|{-}\\rangle = (-1)^{f(x)}\\,|x\\rangle|{-}\\rangle', label:'Kickback'},
    {t:'eq', tex:'F_{Q}\\,|x\\rangle = \\frac{1}{\\sqrt{Q}}\\sum_{k=0}^{Q-1} e^{2\\pi i\\,xk/Q}\\,|k\\rangle', label:'The transform'},
    {t:'note', kind:'ok', head:'Purpose of the interference', html:'<span style="color:var(--graphite)">Kickback writes the question into a phase, and a transform makes most of the wrong answers cancel. An equal superposition of $2^{n}$ inputs takes one layer of Hadamards, and on its own it is worth nothing: measured, it returns a uniformly random string. Every gain comes from the interference after the query.</span>'}
  ], right:[
    {t:'grid', cols:1, gap:'24px', items:[
      [{t:'fig', svg:()=>figOpeningBefore()}],
      [{t:'fig', svg:()=>figOpeningAfter()}]
    ]}
  ]}
]},

/* ---------------------------------------------------------------- 6.1.1 -- */
{ id:'m6-query', module:'M6', nav:'The Query Model', title:'The Query Model',
  objective:'Distinguish query complexity, gate complexity and end-to-end cost, and say what each one omits.',
  keywords:'query model oracle black box query complexity gate complexity end to end cost separation counting calls resource claim',
  src:'L10 · computational models: what is being counted?', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · The query model and complexity classes'},
  {t:'title', text:'The Query Model'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQuery(),
      caption:'The same box, counted three ways. A separation in the first column is a real theorem; it becomes a saving in seconds only when the other two are filled in.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'"Exponential" needs its qualifiers', html:'Deutsch\u2013Jozsa has an exponential separation in <b>exact</b> query complexity <b>under a promise</b>. Remove any one of those words and the statement is false.'}]}
  ], right:[
    {t:'eq', key:true, label:'A query', tex:'U_{f}\\,|x\\rangle|y\\rangle = |x\\rangle\\,|y \\oplus f(x)\\rangle',
      note:'The algorithm is charged one query each time it uses the box, whatever is inside. The exclusive-or keeps the box reversible; chapter 4 built this embedding. What the box costs to build, to load with data and to protect from errors is not counted.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\text{quantum: } 25 \\times 4000 &= 10^{5}\\text{ gates} \\\\ \\text{classical: } 512 \\times 30 &= 1.54\\times10^{4}\\text{ operations} \\end{aligned}',
        note:'Twenty times fewer queries, and about six times more work. Both numbers are right. The query saving becomes a real one only when the problem is large enough for $\\sqrt{N}$ against $N$ to beat the ratio of the two query costs.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A quantum method needs $1000$ queries at $2000$ gates each. A classical method needs $10^{6}$ queries at $50$ operations each.<div class="nsep"></div>Which run does less work in total?',
        ask:{key:'m6-query', choices:['quantum: $2\\times10^{6}$ against $5\\times10^{7}$','classical: its query is cheaper','they tie'], answer:0,
          why:'$1000\\times2000 = 2\\times10^{6}$ and $10^{6}\\times50 = 5\\times10^{7}$. Here the query saving pays for the dearer query, with a factor of $25$ to spare.'}}]}
  ]}
]},

/* Worked example: the problem size at which a query saving becomes a saving in work. */
{ id:'m6-query-ex', module:'M6', nav:'Worked example · where the query saving pays', title:'Worked Example: Where the Query Saving Pays',
  objective:'Find the search size at which a quantum method with costly queries does less total work than a classical scan with cheap ones.',
  keywords:'worked example query count gate count total work crossover square root search cost of one query',
  src:'L10 · computational models: what is being counted?', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: Where the Query Saving Pays'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQuery(),
      caption:'The same box, counted three ways. The example puts a number on the cost of one query, which the query count leaves out.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Comparing query counts alone. At $N=1024$, $25$ queries against $512$ looks like a win, but one quantum query here costs more than $100$ times the work of a classical one.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A search over $N$ items with one marked. The quantum method needs $\\tfrac{\\pi}{4}\\sqrt N$ queries at $4000$ gates each. The classical scan needs $N/2$ queries at $30$ operations each.<div class="nsep"></div>Above about which $N$ does the quantum method do less work?',
      ask:{key:'m6-query-ex', choices:['about $4.4\\times10^{4}$','about $210$','about $1024$'], answer:0,
        why:'$\\sqrt N\\approx3142/15\\approx209$, so $N\\approx209^{2}\\approx4.4\\times10^{4}$. The second choice forgets to square.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Write both totals', tex:'W_{Q}=\\tfrac{\\pi}{4}\\sqrt N\\cdot4000\\approx3142\\sqrt N,\\qquad W_{C}=\\tfrac{N}{2}\\cdot30=15N',
        note:'Total work is the number of queries times the work in one query, for each method.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Set them equal', tex:'1000\\pi\\sqrt N=15N\\;\\Longrightarrow\\;\\sqrt N=\\frac{1000\\pi}{15}\\approx209.4\\;\\Longrightarrow\\;N\\approx4.4\\times10^{4}',
        note:'Divide both sides by $15\\sqrt N$, then square.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Check below the crossing', tex:'N=1024:\\qquad W_{Q}\\approx3142\\times32\\approx1.0\\times10^{5},\\qquad W_{C}=15\\times1024\\approx1.5\\times10^{4}',
        note:'Below the crossing the classical scan does less work. These are the numbers of the scene before, now explained.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.1.2 -- */
{ id:'m6-classes', module:'M6', nav:'Complexity Classes', title:'Complexity Classes',
  objective:'State what P, BPP, BQP and NP contain, and which containments are known.',
  keywords:'complexity classes P BPP BQP NP decision problem polynomial time bounded error containment factoring np complete input length',
  src:'L10 · computational models: what is being counted?', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · The query model and complexity classes'},
  {t:'title', text:'Complexity Classes'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figClasses(),
      caption:'Four separate classes and the containments that are known. Not a Venn diagram: a nested picture would assert something about every pair, and two of the pairs are open questions.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'"Quantum computers solve NP-complete problems" is false as far as anyone knows', html:'The known fast quantum algorithms need hidden algebraic structure: a period, an order, a discrete logarithm. Grover gives a square root on search, and the square root of an exponential is still an exponential.'}]}
  ], right:[
    {t:'eq', key:true, label:'What is known', tex:'\\mathrm{P} \\subseteq \\mathrm{BPP} \\subseteq \\mathrm{BQP}, \\qquad \\mathrm{P} \\subseteq \\mathrm{NP}, \\qquad \\mathrm{NP} \\subseteq \\mathrm{BQP}\\ ?',
      note:'Each class promises polynomial time in the <b>bit length</b> of the input. BPP may toss coins and err below one third, BQP is its quantum version, and NP asks only that a yes answer can be <b>checked</b> quickly. Whether NP sits inside BQP is open.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'2048 \\text{ bits: } \\quad \\text{trial division} \\approx 2^{1024} \\text{ steps}, \\qquad \\text{Shor: polynomial in } 2048',
        note:'Factoring is in NP and in BQP and is not known to be NP-complete. Checking a factor is fast; finding one is the question.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'An algorithm takes $N$ steps on the input number $N$, and $N$ is written in $40$ bits.<div class="nsep"></div>In the size of its input, the algorithm is:',
        ask:{key:'m6-classes', choices:['exponential: up to $2^{40}\\approx1.1\\times10^{12}$ steps','linear: $N$ steps for the input $N$','polynomial, of degree $40$'], answer:0,
          why:'The input is $40$ bits long and $N$ can be as large as $2^{40}$. Time linear in the value of a number is exponential in its length.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m6-code-query', module:'M6', nav:'The Query Model in Code', title:'The Query Model in Code',
  objective:'Build an oracle as a permutation, count the queries a tester makes, and price a randomised one.',
  keywords:'code qiskit numpy program oracle permutation query count exact randomised tester error',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 6 · The query model and complexity classes'},
  {t:'title', text:'The Query Model in Code'},
  {t:'raw', html:()=>CODEBANK.page('m6-code-query')}
]},

/* ---------------------------------------------------------------- 6.2.1 -- */
{ id:'m6-kick', module:'M6', nav:'Phase Kickback', title:'Phase Kickback',
  objective:'Derive phase kickback for a Boolean oracle and say why the target register is left untouched.',
  keywords:'phase kickback minus state eigenstate of x oracle boolean function sign relative phase mechanism ancilla unchanged',
  src:'L10 · phase kickback and the Deutsch-Jozsa proof', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase kickback'},
  {t:'title', text:'Phase Kickback'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figKick(),
      caption:'The oracle acts, the target on the top wire comes out exactly as it went in, and the answer is a sign on the query wire below it. Nothing was measured and nothing was copied.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'The sign lands on the first register', html:'The sign multiplies a term of the whole state. The second factor is the same $|{-}\\rangle$ in every term, so the sign can only make a difference between the terms of the first.'}]}
  ], right:[
    {t:'eq', key:true, label:'Kickback', tex:'\\begin{aligned} X\\,|{-}\\rangle &= -\\,|{-}\\rangle \\\\ U_{f}\\,|x\\rangle|{-}\\rangle &= (-1)^{f(x)}\\,|x\\rangle|{-}\\rangle \\end{aligned}',
      note:'The oracle writes $f(x)$ by flipping the target, and $|{-}\\rangle$ is the state a flip leaves alone up to a sign. When $f(x)=0$ nothing happens; when $f(x)=1$ the sign appears. The target never changes, and $f$ is now a relative phase on the first register, observable through interference.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'f(x) = x: \\quad |{+}\\rangle|{-}\\rangle \\;\\xrightarrow{\\;U_{f}\\;}\\; |{-}\\rangle|{-}\\rangle \\;\\xrightarrow{\\;H\\;}\\; |1\\rangle|{-}\\rangle',
        note:'The query signs the $|1\\rangle$ term, so the query qubit moves from $|{+}\\rangle$ to $|{-}\\rangle$ and a Hadamard reads $1$ with certainty. With $f(x)=0$ nothing moves, and the Hadamard returns $|0\\rangle$ every time.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'Two query qubits in $|{+}\\rangle|{+}\\rangle$, the target in $|{-}\\rangle$, and $f(x_{1},x_{0}) = x_{1}\\text{ AND }x_{0}$.<div class="nsep"></div>Which terms of the query register pick up a minus sign?',
        ask:{key:'m6-kick', choices:['only $|11\\rangle$','$|01\\rangle$ and $|10\\rangle$','all four, as a global sign'], answer:0,
          why:'$f$ is $1$ only at $x=11$, so one query gives $\\tfrac12\\big(|00\\rangle+|01\\rangle+|10\\rangle-|11\\rangle\\big)|{-}\\rangle$. One sign in four is a relative phase.'}}]}
  ]}
]},

/* Derivation: phase kickback from the definition of the oracle. */
{ id:'m6-kick-b', module:'M6', nav:'Phase Kickback (Derivation)', title:'Phase Kickback (Derivation)',
  objective:'Derive the kickback identity from the definition of the oracle, one case of f(x) at a time.',
  keywords:'derivation phase kickback minus state oracle exclusive or swap terms sign relative phase',
  src:'L10 · phase kickback and the Deutsch-Jozsa proof', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase kickback'},
  {t:'title', text:'Phase Kickback (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figKick(),
      caption:'The oracle with its target in $|{-}\\rangle$. The steps beside it show why the target comes out unchanged and the sign moves to the query register.'}
  ], right:[
    {t:'eq', label:'Step 1 · Apply the oracle to each term', tex:'U_{f}\\,|x\\rangle|{-}\\rangle=|x\\rangle\\,\\frac{|f(x)\\rangle-|1\\oplus f(x)\\rangle}{\\sqrt2}',
      note:'Write $|{-}\\rangle=(|0\\rangle-|1\\rangle)/\\sqrt2$ and use $U_{f}|x\\rangle|y\\rangle=|x\\rangle|y\\oplus f(x)\\rangle$ on each of its two terms.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The two cases', tex:'\\begin{aligned} f(x)=0:&\\quad\\frac{|0\\rangle-|1\\rangle}{\\sqrt2}=|{-}\\rangle \\\\ f(x)=1:&\\quad\\frac{|1\\rangle-|0\\rangle}{\\sqrt2}=-|{-}\\rangle \\end{aligned}',
        note:'When $f(x)=1$ the two terms change places, and that changes the sign of the difference.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · One formula, then a superposition', tex:'\\begin{aligned} U_{f}\\,|x\\rangle|{-}\\rangle &= (-1)^{f(x)}\\,|x\\rangle|{-}\\rangle \\\\ U_{f}\\sum_{x}c_{x}|x\\rangle|{-}\\rangle &= \\Big(\\sum_{x}(-1)^{f(x)}c_{x}|x\\rangle\\Big)|{-}\\rangle \\end{aligned}',
        note:'The phase is relative only when two terms of the superposition have different values of $f(x)$; otherwise it is global. The target factor is the same in every term, so it stays a separate factor.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.2.2 -- */
{ id:'m6-eigen', module:'M6', nav:'Phase Kickback from an Eigenstate', title:'Phase Kickback from an Eigenstate',
  objective:'Show that a controlled unitary acting on one of its eigenstates writes the eigenphase onto the control qubit.',
  keywords:'controlled unitary eigenstate eigenphase kickback general form control qubit relative phase estimation preparation',
  src:'L10 · quantum phase estimation: interface and limitations', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase kickback'},
  {t:'title', text:'Phase Kickback from an Eigenstate'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figEigen(),
      caption:'One controlled gate. The target on the top wire is unchanged and the control below it has picked up the eigenvalue as a relative phase, the kind of number this course can read.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'This needs an eigenstate', html:'Given a superposition $\\sum_{k}c_{k}|u_{k}\\rangle$ instead, the procedure returns $\\varphi_{k}$ with probability $|c_{k}|^{2}$. It samples one eigenphase; it does not list the spectrum.'}]}
  ], right:[
    {t:'eq', key:true, label:'Kickback, general form', tex:'\\begin{aligned} U\\,|u\\rangle &= e^{2\\pi i \\varphi}\\,|u\\rangle, \\qquad 0 \\le \\varphi < 1 \\\\ \\mathrm{c}U\\,\\tfrac{1}{\\sqrt2}\\big(|0\\rangle+|1\\rangle\\big)|u\\rangle &= \\tfrac{1}{\\sqrt2}\\big(|0\\rangle+e^{2\\pi i \\varphi}|1\\rangle\\big)|u\\rangle \\end{aligned}',
      note:'The Boolean case used only that the target was an eigenstate of the flip. A unitary has eigenvalues of modulus one, so each is a pure phase. The target is untouched, and the eigenphase is a relative phase on the control, which a Hadamard turns into a probability.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'U = T,\\ |u\\rangle = |1\\rangle: \\quad T|1\\rangle = e^{i\\pi/4}|1\\rangle, \\qquad \\varphi = \\tfrac18',
        note:'The control comes out as $\\tfrac{1}{\\sqrt2}\\big(|0\\rangle+e^{i\\pi/4}|1\\rangle\\big)$, on the equator at azimuth $45^{\\circ}$. In binary $\\varphi = 0.001$, so three counting qubits should read it exactly; phase estimation does that.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$U = S = \\operatorname{diag}(1, i)$, the control in $|{+}\\rangle$, and the target in $|0\\rangle$.<div class="nsep"></div>What is the control after the controlled-$S$?',
        ask:{key:'m6-eigen', choices:['$|{+}\\rangle$, unchanged: here $\\varphi = 0$','$\\tfrac{1}{\\sqrt2}\\big(|0\\rangle+i|1\\rangle\\big)$','entangled with the target'], answer:0,
          why:'$S|0\\rangle = |0\\rangle$, so the eigenvalue is $1$ and $\\varphi = 0$. The phase $i$ belongs to the other eigenstate, $|1\\rangle$.'}}]}
  ]}
]},

/* Derivation: kickback from an eigenstate, and the probability a Hadamard then gives. */
{ id:'m6-eigen-b', module:'M6', nav:'Phase Kickback from an Eigenstate (Derivation)', title:'Phase Kickback from an Eigenstate (Derivation)',
  objective:'Derive the state of the control after a controlled unitary acts on an eigenstate, and the probability a Hadamard then gives.',
  keywords:'derivation controlled unitary eigenstate eigenphase factor out hadamard probability cosine squared',
  src:'L10 · quantum phase estimation: interface and limitations', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase kickback'},
  {t:'title', text:'Phase Kickback from an Eigenstate (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figEigen(),
      caption:'One controlled gate on an eigenstate. The steps beside it show the target factoring out and the phase landing on the control.'}
  ], right:[
    {t:'eq', label:'Step 1 · The control acts term by term', tex:'\\mathrm{c}U\\,\\tfrac{1}{\\sqrt2}\\big(|0\\rangle+|1\\rangle\\big)|u\\rangle=\\tfrac{1}{\\sqrt2}\\big(|0\\rangle|u\\rangle+|1\\rangle\\,U|u\\rangle\\big)',
      note:'The controlled gate does nothing to the term with control $0$ and applies $U$ to the term with control $1$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Use the eigenvalue', tex:'=\\tfrac{1}{\\sqrt2}\\big(|0\\rangle|u\\rangle+e^{2\\pi i\\varphi}|1\\rangle|u\\rangle\\big)=\\tfrac{1}{\\sqrt2}\\big(|0\\rangle+e^{2\\pi i\\varphi}|1\\rangle\\big)\\otimes|u\\rangle',
        note:'$U|u\\rangle$ is $|u\\rangle$ times a number, so $|u\\rangle$ is a common factor of both terms and comes out.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Read it with a Hadamard', tex:'\\begin{aligned} H:\\quad &\\tfrac12\\big(1+e^{2\\pi i\\varphi}\\big)|0\\rangle+\\tfrac12\\big(1-e^{2\\pi i\\varphi}\\big)|1\\rangle \\\\ P(0)&=\\tfrac14\\left|1+e^{2\\pi i\\varphi}\\right|^{2}=\\cos^{2}(\\pi\\varphi) \\end{aligned}',
        note:'Use $|1+e^{i\\alpha}|^{2}=2+2\\cos\\alpha=4\\cos^{2}(\\alpha/2)$. For $\\varphi=\\tfrac18$: $P(0)=\\cos^{2}22.5^{\\circ}\\approx0.854$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.2.3 -- */
{ id:'m6-cancel', module:'M6', nav:'Quantum Parallelism and Interference', title:'Quantum Parallelism and Interference',
  objective:'Explain why quantum parallelism alone gives no advantage, and what interference has to do before a measurement is worth taking.',
  keywords:'quantum parallelism superposition free interference cancellation readout small state large amplitudes measurement one string',
  src:'L10 · phase kickback and the Deutsch-Jozsa proof', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase kickback'},
  {t:'title', text:'Quantum Parallelism and Interference'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCancel(),
      caption:'Sixteen amplitudes before the last layer of Hadamards and one after it, for a balanced function on four bits. The first picture is worth nothing; the second is the whole answer.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'"It computes all the values in parallel" is true and useless', html:'The only way to look at the superposition is to measure it, and $2^{n}$ equal amplitudes measure as a random number. The question is which arrangement of phases lets one number survive the sum.'}]}
  ], right:[
    {t:'eq', key:true, label:'What the last layer computes', tex:'\\langle 0^{n}|\\,H^{\\otimes n}\\Big(\\tfrac{1}{2^{n/2}}\\textstyle\\sum_{x}(-1)^{f(x)}|x\\rangle\\Big) = \\frac{1}{2^{n}}\\sum_{x}(-1)^{f(x)}',
      note:'One layer of Hadamards and one query produce every output at once, all with the same modulus. Measured now, the state gives a uniformly random string and the signs are invisible. The last layer adds the signed amplitudes, so a plus and a minus destroy each other and one global property of $f$ survives.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'n = 4,\\ f = \\text{parity}: \\quad 16 \\text{ amplitudes } \\pm\\tfrac14 \\;\\xrightarrow{\\;H^{\\otimes 4}\\;}\\; |1111\\rangle',
        note:'After the last layer one string carries all the probability and fifteen carry none, and $0000$ is never printed. That cancellation is the answer.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$n = 3$, and $f(x) = 1$ on the two inputs $000$ and $001$ only.<div class="nsep"></div>What is the probability of reading $000$?',
        ask:{key:'m6-cancel', choices:['$\\tfrac14$','$0$','$\\tfrac34$'], answer:0,
          why:'Six signs are $+$ and two are $-$, so the mean is $\\tfrac{6-2}{8} = \\tfrac12$ and the probability is its square. This $f$ is neither constant nor balanced, and the reading proves nothing.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m6-code-kick', module:'M6', nav:'Phase Kickback in Code', title:'Phase Kickback in Code',
  objective:'Watch an oracle write a sign, a controlled gate write an eigenphase, and interference turn signs into one string.',
  keywords:'code qiskit numpy program phase kickback oracle sign eigenstate controlled phase interference',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 6 · Phase kickback'},
  {t:'title', text:'Phase Kickback in Code'},
  {t:'raw', html:()=>CODEBANK.page('m6-code-kick')}
]},

/* ---------------------------------------------------------------- 6.3.1 -- */
{ id:'m6-deutsch', module:'M6', nav:'Deutsch\u2019s Algorithm', title:'Deutsch\u2019s Algorithm',
  objective:'State Deutsch\u2019s promise problem, run the three-gate circuit, and say exactly what the reading means.',
  keywords:'deutsch algorithm promise problem constant balanced one query four functions circuit hadamard oracle single bit',
  src:'L10 · Deutsch\u2019s promise problem', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Deutsch and Deutsch\u2013Jozsa'},
  {t:'title', text:'Deutsch\u2019s Algorithm'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDeutsch(),
      caption:'The circuit and the four promised functions. Each pair gives the same reading, because the reading is the property and not the function.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'What this result is', html:'One query saved on a problem with four instances is not a useful computation. It is the smallest complete example of the mechanism: a promise, a query answered into a phase, and interference that turns the phase into a certain bit.'}]}
  ], right:[
    {t:'eq', key:true, label:'Deutsch', tex:'\\tfrac{1}{\\sqrt2}\\Big((-1)^{f(0)}|0\\rangle + (-1)^{f(1)}|1\\rangle\\Big) \\;\\xrightarrow{\\;H\\;}\\; \\pm\\,|\\,f(0)\\oplus f(1)\\,\\rangle',
      note:'Two of the four functions $f:\\{0,1\\}\\to\\{0,1\\}$ are constant and two are balanced; the task is to say which class, not which function. Classically that needs both values. Prepare $|{+}\\rangle|{-}\\rangle$, query once, apply a Hadamard: the reading is $f(0)\\oplus f(1)$, the one bit asked for.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'f(x) = x: \\quad |{+}\\rangle \\;\\xrightarrow{\\;U_{f}\\;}\\; |{-}\\rangle \\;\\xrightarrow{\\;H\\;}\\; |1\\rangle',
        note:'The oracle is a CNOT from the query qubit to the target. Every ideal shot reads $1$: balanced. The target stays $|{-}\\rangle$, unentangled, and measuring it would give a fair coin.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The balanced oracle $f(x) = x$ again, but the target is prepared in $|1\\rangle$, with no Hadamard on it.<div class="nsep"></div>What does the query qubit read?',
        ask:{key:'m6-deutsch', choices:['a fair coin','$1$, every shot','$0$, every shot'], answer:0,
          why:'The CNOT turns $|{+}\\rangle|1\\rangle$ into $\\tfrac{1}{\\sqrt2}\\big(|0\\rangle|1\\rangle+|1\\rangle|0\\rangle\\big)$, which is entangled. $|1\\rangle$ is not an eigenstate of the flip, nothing is kicked back, and the reading is $0$ or $1$ with probability $\\tfrac12$ each.'}}]}
  ]}
]},

/* Derivation: Deutsch's algorithm, state by state. */
{ id:'m6-deutsch-b', module:'M6', nav:'Deutsch\u2019s Algorithm (Derivation)', title:'Deutsch\u2019s Algorithm (Derivation)',
  objective:'Follow the state through Deutsch\u2019s circuit and show that the reading is f(0) XOR f(1).',
  keywords:'derivation deutsch algorithm hadamard oracle kickback global phase exclusive or reading',
  src:'L10 · Deutsch\u2019s promise problem', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Deutsch and Deutsch\u2013Jozsa'},
  {t:'title', text:'Deutsch\u2019s Algorithm (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDeutsch(),
      caption:'The circuit and the four promised functions. The steps beside it follow the state through the circuit for any of the four.'}
  ], right:[
    {t:'eq', label:'Step 1 · Prepare', tex:'|0\\rangle|1\\rangle\\;\\xrightarrow{\\;H\\otimes H\\;}\\;\\tfrac{1}{\\sqrt2}\\big(|0\\rangle+|1\\rangle\\big)|{-}\\rangle',
      note:'The first qubit is the query qubit and the second is the target. $H|1\\rangle=|{-}\\rangle$, the state that makes the oracle kick back.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Query once', tex:'\\xrightarrow{\\;U_{f}\\;}\\;\\tfrac{1}{\\sqrt2}\\Big((-1)^{f(0)}|0\\rangle+(-1)^{f(1)}|1\\rangle\\Big)|{-}\\rangle',
        note:'Kickback acts on each term with its own value of $f$. One query has touched both values.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Take out the first sign', tex:'=(-1)^{f(0)}\\,\\tfrac{1}{\\sqrt2}\\Big(|0\\rangle+(-1)^{f(0)\\oplus f(1)}|1\\rangle\\Big)|{-}\\rangle',
        note:'$(-1)^{f(1)}=(-1)^{f(0)}(-1)^{f(0)\\oplus f(1)}$, because the signs multiply when the bits add modulo two. The factor in front is a global phase and is dropped.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · The last Hadamard', tex:'H\\,\\tfrac{1}{\\sqrt2}\\big(|0\\rangle\\pm|1\\rangle\\big)=|0\\rangle\\text{ or }|1\\rangle\\;\\Longrightarrow\\;\\text{reading }f(0)\\oplus f(1)',
        note:'Constant: the bits agree, the sign is $+$, and the reading is $0$. Balanced: the sign is $-$ and the reading is $1$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.3.2 -- */
{ id:'m6-dj', module:'M6', nav:'The Deutsch\u2013Jozsa Algorithm', title:'The Deutsch\u2013Jozsa Algorithm',
  objective:'Run the Deutsch-Jozsa circuit on n query qubits and evaluate the amplitude of the all-zero string.',
  keywords:'deutsch jozsa n qubits balanced constant promise all zero string amplitude mean of signs certainty hadamard transform',
  src:'L10 · extending Deutsch\u2019s algorithm to n inputs', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Deutsch and Deutsch\u2013Jozsa'},
  {t:'title', text:'The Deutsch\u2013Jozsa Algorithm'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDJ(),
      caption:'Four promised functions on three bits and the mean of their signs. The balanced rows cancel term by term; the promise is what guarantees it.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'The promise is not decoration', html:'For a function that is neither constant nor balanced the amplitude of $0^{n}$ lies between $-1$ and $1$. A reading of $0^{n}$ no longer proves it constant, and any other reading, which still rules out constant, no longer proves it balanced. Stating the promise is part of stating the result.'}]}
  ], right:[
    {t:'eq', key:true, label:'The all-zero amplitude', tex:'a_{0^{n}} = \\frac{1}{2^{n}}\\sum_{x\\in\\{0,1\\}^{n}} (-1)^{f(x)}',
      note:'The promise: $f$ is constant, or it is $1$ on exactly half its $2^{n}$ inputs. The circuit is Deutsch\u2019s on $n$ query qubits. A constant $f$ makes the mean $\\pm1$, so $0^{n}$ is read with certainty; a balanced $f$ makes it exactly zero, so $0^{n}$ is never read.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'n = 2,\\ f = x_{0}\\oplus x_{1}: \\quad a_{00} = \\tfrac14(1-1-1+1) = 0, \\qquad \\text{reading } 11',
        note:'The signs $+,-,-,+$ make the state before the last Hadamards $|{-}\\rangle|{-}\\rangle$, and the Hadamards send it to $|11\\rangle$. A constant oracle, the empty circuit, prints $00$ every time.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$n = 3$ and the balanced oracle $f(x) = x_{0}\\oplus x_{2}$.<div class="nsep"></div>Which string does every ideal shot print?',
        ask:{key:'m6-dj', choices:['$101$','$000$','$010$'], answer:0,
          why:'The parity of the bits picked out by $s = 101$ puts the sign $(-1)^{x\\cdot s}$ on each term, and the Hadamards send that pattern to $|s\\rangle$. Any reading but $000$ says balanced.'}}]}
  ]}
]},

/* Derivation: the Hadamard transform of a basis state and the all-zero amplitude. */
{ id:'m6-dj-b', module:'M6', nav:'The Deutsch\u2013Jozsa Algorithm (Derivation)', title:'The Deutsch\u2013Jozsa Algorithm (Derivation)',
  objective:'Derive the Hadamard transform of a basis state and from it the amplitude of the all-zero string.',
  keywords:'derivation hadamard transform basis state dot product modulo two all zero amplitude mean of signs',
  src:'L10 · extending Deutsch\u2019s algorithm to n inputs', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Deutsch and Deutsch\u2013Jozsa'},
  {t:'title', text:'The Deutsch\u2013Jozsa Algorithm (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDJ(),
      caption:'Four promised functions on three bits and the mean of their signs. The steps beside it show where that mean comes from.'}
  ], right:[
    {t:'eq', label:'Step 1 · One Hadamard', tex:'H|x\\rangle=\\tfrac{1}{\\sqrt2}\\sum_{z\\in\\{0,1\\}}(-1)^{xz}|z\\rangle',
      note:'For $x=0$ both signs are $+$. For $x=1$ only the $|1\\rangle$ term is negative, and that is the case $xz=1$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Hadamards on n qubits', tex:'H^{\\otimes n}|x\\rangle=\\frac{1}{2^{n/2}}\\sum_{z\\in\\{0,1\\}^{n}}(-1)^{x\\cdot z}|z\\rangle,\\qquad x\\cdot z=x_{0}z_{0}\\oplus\\cdots\\oplus x_{n-1}z_{n-1}',
        note:'Multiply out the $n$ one-qubit sums. The signs multiply, so their exponents add, and only the sum modulo two matters.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The state before the last layer', tex:'\\frac{1}{2^{n/2}}\\sum_{x}(-1)^{f(x)}|x\\rangle\\;\\xrightarrow{\\;H^{\\otimes n}\\;}\\;\\frac{1}{2^{n}}\\sum_{z}\\Big(\\sum_{x}(-1)^{f(x)+x\\cdot z}\\Big)|z\\rangle',
        note:'The first layer and one query with kickback give the left state. Apply Step 2 to every $|x\\rangle$ and collect the terms of each $|z\\rangle$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · The all-zero string', tex:'z=0^{n}:\\quad x\\cdot z=0\\;\\Longrightarrow\\;a_{0^{n}}=\\frac{1}{2^{n}}\\sum_{x}(-1)^{f(x)}=\\begin{cases}\\pm1&\\text{constant}\\\\0&\\text{balanced}\\end{cases}',
        note:'A constant $f$ gives $2^{n}$ equal signs. A balanced one gives $2^{n-1}$ plus signs and $2^{n-1}$ minus signs, which cancel exactly.'}]}
  ]}
]},

/* Worked example: every amplitude of Deutsch-Jozsa for one balanced function on three bits. */
{ id:'m6-dj-ex', module:'M6', nav:'Worked example · Deutsch\u2013Jozsa on three qubits', title:'Worked Example: Deutsch\u2013Jozsa on Three Qubits',
  objective:'Compute every output amplitude of Deutsch\u2013Jozsa for a balanced parity function on three bits, and read the result.',
  keywords:'worked example deutsch jozsa three qubits parity function hidden string amplitude cancellation reading qubit order',
  src:'L10 · extending Deutsch\u2019s algorithm to n inputs', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: Deutsch\u2013Jozsa on Three Qubits'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDJ(),
      caption:'Four promised functions and the mean of their signs. The example computes every output amplitude for one balanced function, not only the one of $000$.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing the bits left to right as $x_{0}x_{1}x_{2}$. The course writes $q_{2}q_{1}q_{0}$, so for $f=x_{0}\\oplus x_{1}$ the reading is $011$, not $110$.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'Deutsch\u2013Jozsa with $n=3$ and the balanced function $f(x)=x_{0}\\oplus x_{2}$.<div class="nsep"></div>What is the amplitude of $|101\\rangle$ after the last layer?',
      ask:{key:'m6-dj-ex', choices:['$1$','$\\tfrac18$','$0$'], answer:0,
        why:'All eight terms of the sum for $z=101$ are $+1$, so the amplitude is $8/8=1$. The third choice is the amplitude of $000$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Write f as a dot product', tex:'f(x)=x_{0}\\oplus x_{2}=x\\cdot s,\\qquad s=101\\;\\;(\\text{order }q_{2}q_{1}q_{0})',
        note:'$s$ has a $1$ at each bit that $f$ uses: bits $0$ and $2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The amplitude of any z', tex:'a_{z}=\\frac18\\sum_{x}(-1)^{x\\cdot s+x\\cdot z}=\\frac18\\sum_{x}(-1)^{x\\cdot(s\\oplus z)}',
        note:'Use Step 3 of the derivation. Two dot products with the same $x$ add bit by bit: $x\\cdot s\\oplus x\\cdot z=x\\cdot(s\\oplus z)$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Sum the signs', tex:'\\begin{aligned} z=s:&\\quad s\\oplus z=000,\\ \\ a_{101}=\\tfrac88=1 \\\\ z\\ne s:&\\quad\\text{4 signs }+,\\ \\text{4 signs }-,\\ \\ a_{z}=0 \\end{aligned}',
        note:'If $s\\oplus z$ has a $1$ in some bit, flipping that bit of $x$ flips the sign, so the eight terms cancel in pairs. Every shot reads $101$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.3.3 -- */
{ id:'m6-djcost', module:'M6', nav:'The Deutsch\u2013Jozsa Separation', title:'The Deutsch\u2013Jozsa Separation',
  objective:'Compare the quantum query count with the exact and the randomised classical query counts, and say which separation is real.',
  keywords:'separation exact deterministic randomised bounded error queries worst case exponential gap honest statement promise problem',
  src:'L10 · extending Deutsch\u2019s algorithm to n inputs', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Deutsch and Deutsch\u2013Jozsa'},
  {t:'title', text:'The Deutsch\u2013Jozsa Separation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDJcost(),
      caption:'Three counts on a logarithmic axis. The exponential gap is the distance to the top curve; for anyone willing to be wrong once in a million it is the distance to the flat line at twenty-one.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Why the result still matters', html:'It was the first proof that a quantum computer can settle a question with fewer queries than any classical machine. It must not be quoted as an exponential speedup for a practical task.'}]}
  ], right:[
    {t:'eq', key:true, label:'Exact against exact', tex:'2^{n-1}+1 \\ \\text{ classical queries, against } 1',
      note:'A classical algorithm that must never be wrong can see $2^{n-1}$ equal values and still not know. That gap is a theorem about exact algorithms. Allow an error: $k$ random queries err below $2^{-(k-1)}$, for every $n$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} n = 10: \\quad \\text{exact } &2^{9}+1 = 513 \\\\ \\text{error below } 10^{-6}: \\quad &21 \\end{aligned}',
        note:'The ratio anyone would use is $21$, not $513$. At $n = 30$ the randomised count is still $21$, and the exact count has grown to $5.4\\times10^{8}$ queries.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A randomised classical tester may be wrong once in a billion, $\\varepsilon = 10^{-9}$, and $n = 20$.<div class="nsep"></div>How many queries does it need?',
        ask:{key:'m6-djcost', choices:['$31$','$524\\,289$','$30$'], answer:0,
          why:'$2^{-(k-1)} \\le 10^{-9}$ needs $k-1 \\ge 29.9$, so $k = 31$, whatever $n$ is. $524\\,289 = 2^{19}+1$ is the exact count.'}}]}
  ]}
]},

/* Derivation: the exact classical count and the randomised error bound. */
{ id:'m6-djcost-b', module:'M6', nav:'The Deutsch\u2013Jozsa Separation (Derivation)', title:'The Deutsch\u2013Jozsa Separation (Derivation)',
  objective:'Derive the exact classical query count and the error of a randomised tester that makes k queries.',
  keywords:'derivation exact classical queries adversary randomised tester error bound independent queries logarithm',
  src:'L10 · extending Deutsch\u2019s algorithm to n inputs', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Deutsch and Deutsch\u2013Jozsa'},
  {t:'title', text:'The Deutsch\u2013Jozsa Separation (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDJcost(),
      caption:'Three counts on a logarithmic axis. The steps beside it derive the top curve and the flat line.'}
  ], right:[
    {t:'eq', label:'Step 1 · The exact count', tex:'2^{n-1}\\text{ equal answers fit both cases}\\;\\Longrightarrow\\;2^{n-1}+1\\text{ queries}',
      note:'A balanced $f$ has $2^{n-1}$ zeros. The first $2^{n-1}$ answers can all be $0$, and both a constant and a balanced $f$ still agree with them. One more query decides.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The error of k random queries', tex:'P(\\text{all }k\\text{ agree}\\mid\\text{balanced})=\\left(\\tfrac12\\right)^{k-1}',
        note:'Each query picks an input at random, independently. On a balanced $f$, each answer after the first agrees with the first with probability $\\tfrac12$. The tester says constant when all agree; a constant $f$ is never called balanced, so this is the only error.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Solve for k', tex:'2^{-(k-1)}\\le\\varepsilon\\;\\Longrightarrow\\;k\\ge1+\\log_{2}\\frac{1}{\\varepsilon};\\qquad\\varepsilon=10^{-6}:\\ k\\ge20.93,\\ k=21',
        note:'Take $\\log_{2}$ of both sides. The bound does not contain $n$, which is why the randomised line is flat.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.3.L -- */
{ id:'m6-lab-k1', module:'M6', nav:'Laboratory K1 \u2014 Deutsch\u2013Jozsa', title:'Laboratory K1 \u2014 Deutsch\u2013Jozsa',
  objective:'Let the reader choose n and a function and watch the signs and their mean answer the promise.',
  keywords:'laboratory deutsch jozsa signs mean amplitude constant balanced promise cancellation certainty distribution',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 \u00b7 Deutsch and Deutsch\u2013Jozsa'},
  {t:'title', text:'Laboratory K1 \u2014 Deutsch\u2013Jozsa'},
  {t:'small', html:'Choose the number of query qubits and one of four functions. The left panel is the sign $(-1)^{f(x)}$ at every input; the right panel is the same mean, squared, plotted against every possible count of plus signs so the two promised cases sit on a curve you can see the rest of. Two things to find: a constant function reads $0^{n}$ with certainty, and a balanced one never reads it at all, however $n$ is set.'},
  {t:'lab', id:'K1'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m6-code-dj', module:'M6', nav:'Deutsch\u2013Jozsa in Code', title:'Deutsch\u2013Jozsa in Code',
  objective:'Run Deutsch\u2013Jozsa on several oracles, check the mean of the signs, and see what happens without the promise.',
  keywords:'code qiskit numpy program deutsch jozsa oracles balanced constant mean of signs promise',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 6 · Deutsch and Deutsch\u2013Jozsa'},
  {t:'title', text:'Deutsch\u2013Jozsa in Code'},
  {t:'raw', html:()=>CODEBANK.page('m6-code-dj')}
]},

/* ---------------------------------------------------------------- 6.4.1 -- */
{ id:'m6-qft', module:'M6', nav:'The Quantum Fourier Transform', title:'The Quantum Fourier Transform',
  objective:'Write the quantum Fourier transform, apply it to one basis state, and describe the result.',
  keywords:'quantum fourier transform definition basis state phase ramp winding rate unitary discrete fourier amplitudes equal magnitude',
  src:'L10 · quantum Fourier transform', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · The quantum Fourier transform'},
  {t:'title', text:'The Quantum Fourier Transform'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figQFT(),
      caption:'The eight amplitudes of $F_{8}|3\\rangle$ as arrows in the complex plane, drawn with equal scales. All have one length; the input index sets how fast the phase winds, and nothing else.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'The one input worth memorising', html:'$F_{Q}|0\\rangle$ is the uniform superposition, and on one qubit $F_{2}$ is the Hadamard. The layer of Hadamards that opens every algorithm here does the same to $|0^{n}\\rangle$.'}]}
  ], right:[
    {t:'eq', key:true, label:'The transform', tex:'F_{Q}\\,|x\\rangle = \\frac{1}{\\sqrt{Q}}\\sum_{k=0}^{Q-1} e^{2\\pi i\\,xk/Q}\\,|k\\rangle',
      note:'On $n$ qubits $Q = 2^{n}$. Every output amplitude has modulus $1/\\sqrt{Q}$; the input sets the <b>rate</b> at which the phase turns, $2\\pi x/Q$ a step. It is unitary, a change of basis. On a general input it gives the discrete Fourier transform of the amplitudes, held as amplitudes and not printed.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'F_{8}|3\\rangle: \\quad |a_{k}| = \\tfrac{1}{\\sqrt8} = 0.354, \\qquad \\text{each step turns } 3\\times45^{\\circ} = 135^{\\circ}',
        note:'Measured straight away it gives each $k$ with probability $1/8$, for every input $x$. The transform is useful only when its phase pattern is made to interfere with something.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$Q = 8$ and the input $|4\\rangle$.<div class="nsep"></div>What is the amplitude of $|k\\rangle$ in $F_{8}|4\\rangle$?',
        ask:{key:'m6-qft', choices:['$(-1)^{k}/\\sqrt8$','$1/\\sqrt8$ for every $k$','$e^{i\\pi k/4}/\\sqrt8$'], answer:0,
          why:'Each step turns by $2\\pi\\cdot4/8 = \\pi$, half a turn, so the phase alternates between $+1$ and $-1$. The third choice is the ramp of $|1\\rangle$.'}}]}
  ]}
]},

/* Worked example: the transform of one basis state on two qubits, and an orthogonality check. */
{ id:'m6-qft-ex', module:'M6', nav:'Worked example · the transform on two qubits', title:'Worked Example: The Transform on Two Qubits',
  objective:'Compute the four amplitudes of the Fourier transform of one basis state on two qubits, and check that two outputs are orthogonal.',
  keywords:'worked example quantum fourier transform two qubits amplitudes quarter turn orthogonal inner product conjugate',
  src:'L10 · quantum Fourier transform', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: The Transform on Two Qubits'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figQFT(),
      caption:'The figure draws $F_{8}|3\\rangle$. The example works the smaller case $Q=4$ by hand.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Leaving out the conjugate in the check. Then the sum is $\\sum_{k}i^{k}(-i)^{k}=4$, which would say the two outputs are the same state.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$Q=4$ and the input $|1\\rangle$.<div class="nsep"></div>What are the four amplitudes of $F_{4}|1\\rangle$, for $k=0,1,2,3$?',
      ask:{key:'m6-qft-ex', choices:['$\\tfrac12(1,\\,i,\\,-1,\\,-i)$','$\\tfrac12(1,\\,1,\\,1,\\,1)$','$\\tfrac12(1,\\,-1,\\,1,\\,-1)$'], answer:0,
        why:'Each step turns the phase by a quarter turn, so the amplitudes are $i^{k}/2$. The other two are $F_{4}|0\\rangle$ and $F_{4}|2\\rangle$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The turn per step', tex:'\\frac{2\\pi x}{Q}=\\frac{2\\pi}{4}=\\frac{\\pi}{2},\\qquad e^{i\\pi/2}=i',
        note:'The input $x=1$ sets how far the phase turns from one output index to the next.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The amplitudes', tex:'a_{k}=\\tfrac12\\,i^{k}:\\quad F_{4}|1\\rangle=\\tfrac12\\big(|0\\rangle+i|1\\rangle-|2\\rangle-i|3\\rangle\\big),\\qquad 4\\times\\tfrac14=1',
        note:'$i^{2}=-1$ and $i^{3}=-i$. Every amplitude has modulus $\\tfrac12$, so the state is normalised.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Check against the input 3', tex:'F_{4}|3\\rangle=\\tfrac12\\big(1,-i,-1,i\\big):\\quad\\langle F_{4}1|F_{4}3\\rangle=\\tfrac14\\sum_{k}(-i)^{k}(-i)^{k}=\\tfrac14(1-1+1-1)=0',
        note:'The inner product conjugates the first vector, and $\\overline{i^{k}}=(-i)^{k}$. A unitary maps orthogonal inputs to orthogonal outputs.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.4.2 -- */
{ id:'m6-qftcirc', module:'M6', nav:'The QFT Circuit', title:'The QFT Circuit',
  objective:'Read the QFT circuit, count its gates, and say what an approximate version trades away.',
  keywords:'qft circuit hadamard controlled rotation R_k swaps gate count quadratic n squared approximate qft truncation depth',
  src:'L10 · QFT circuit in Qiskit', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · The quantum Fourier transform'},
  {t:'title', text:'The QFT Circuit'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQFTcirc(),
      caption:'Three qubits: three Hadamards, three controlled rotations and one swap. The rotation angle halves as the control gets further away, which is why dropping the smallest ones is sensible.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'The approximate transform', html:'Rotations below a threshold are dropped. That turns a gate of a third of a degree into a bounded error and cuts the count from $O(n^{2})$ to $O(n\\log n)$.'}]}
  ], right:[
    {t:'eq', key:true, label:'The circuit', tex:'\\begin{aligned} R_{k} &= \\begin{bmatrix} 1 & 0 \\\\ 0 & e^{2\\pi i/2^{k}} \\end{bmatrix} \\\\ n + \\tfrac12 n(n-1) &= \\tfrac12 n(n+1) \\text{ gates} \\end{aligned}',
      note:'The phase $e^{2\\pi i xk/Q}$ splits into one factor per bit of $x$, so the $Q\\times Q$ matrix factors into a short circuit. Each qubit gets a Hadamard and a controlled rotation from every less significant qubit. Add $\\lfloor n/2\\rfloor$ swaps to restore the bit order; the depth is $O(n)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'n = 10: \\quad \\tfrac12\\cdot10\\cdot11 = 55 \\text{ gates} + 5 \\text{ swaps}, \\qquad R_{10}: 0.35^{\\circ}',
        note:'Fifty-five gates and five swaps for a matrix with $1024^{2}\\approx10^{6}$ entries. A classical FFT on $1024$ stored numbers costs about $Q\\log_{2}Q = 10240$ operations, for a different task: it prints all $Q$ numbers.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The transform on $n = 6$ qubits, swaps not counted.<div class="nsep"></div>How many Hadamards and controlled rotations does it take?',
        ask:{key:'m6-qftcirc', choices:['$21$','$36$','$15$'], answer:0,
          why:'$6$ Hadamards and $\\tfrac12\\cdot6\\cdot5 = 15$ rotations, $21$ in all. $36 = n^{2}$ counts every ordered pair of qubits.'}}]}
  ]}
]},

/* Derivation: the product form of the transform and the circuit that follows from it. */
{ id:'m6-qftcirc-b', module:'M6', nav:'The QFT Circuit (Derivation)', title:'The QFT Circuit (Derivation)',
  objective:'Derive the product form of the quantum Fourier transform and count the gates of the circuit it gives.',
  keywords:'derivation qft product form binary expansion tensor product controlled rotation hadamard gate count swap',
  src:'L10 · QFT circuit in Qiskit', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · The quantum Fourier transform'},
  {t:'title', text:'The QFT Circuit (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQFTcirc(),
      caption:'Three qubits: three Hadamards, three controlled rotations and one swap. The steps beside it derive this shape from the transform.'}
  ], right:[
    {t:'eq', label:'Step 1 · Write k in binary', tex:'k=\\sum_{j=0}^{n-1}k_{j}2^{j}\\;\\Longrightarrow\\;e^{2\\pi i\\,xk/2^{n}}=\\prod_{j=0}^{n-1}e^{2\\pi i\\,x\\,k_{j}2^{j}/2^{n}}',
      note:'The exponential of a sum is a product, one factor for each bit of $k$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Sum each bit on its own', tex:'F|x\\rangle=\\bigotimes_{j=n-1}^{0}\\frac{|0\\rangle+e^{2\\pi i\\,x/2^{n-j}}|1\\rangle}{\\sqrt2}\\quad(\\text{factor }j\\text{ on qubit }j)',
        note:'Each $k_{j}$ is $0$ or $1$ on its own, so the sum over $k$ is a product of $n$ two-term sums.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Which input bits enter', tex:'\\frac{x}{2^{n-j}}=\\sum_{m}x_{m}\\,2^{m-(n-j)}:\\quad m=n-1-j\\text{ gives }\\tfrac12,\\ \\ \\text{smaller }m\\text{ gives }\\frac{1}{2^{\\,n-j-m}}',
        note:'Bits with $m\\ge n-j$ add whole turns. The half-turn bit is a Hadamard; each smaller bit is a controlled $R_{k}$, $k=n-j-m$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · Count the gates', tex:'\\sum_{j=0}^{n-1}\\big(1+(n-1-j)\\big)=n+\\tfrac12n(n-1)=\\tfrac12n(n+1);\\qquad n=3:\\ 6',
        note:'One Hadamard and $n-1-j$ rotations per factor. Factor $j$ lands on the wire of input bit $n-1-j$, so swaps restore the order.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.4.3 -- */
{ id:'m6-qftnot', module:'M6', nav:'What the QFT Returns', title:'What the QFT Returns',
  objective:'Say what a run of the quantum Fourier transform actually gives back, and why it is not a spectrum.',
  keywords:'qft limitation not a spectrum amplitudes measurement one sample fft comparison input output model advantage inference',
  src:'L10 · what the QFT does and does not return', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · The quantum Fourier transform'},
  {t:'title', text:'What the QFT Returns'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQFTnot(),
      caption:'Eight numbers exist inside the machine and one index comes out. Recovering the shape would take many runs, and the counting would cost more than the transform saved.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'"Fourier transforms, exponentially faster" is the commonest wrong sentence here', html:'The circuit is exponentially smaller than its matrix, and its output is not what a signal processor wants. Reading $Q$ numbers takes $Q$ readings.'}]}
  ], right:[
    {t:'eq', key:true, label:'What one run returns', tex:'\\text{one } k, \\ \\text{ drawn with probability } |\\tilde{a}_{k}|^{2}',
      note:'Given $\\sum_{x}a_{x}|x\\rangle$, the transform produces $\\sum_{k}\\tilde{a}_{k}|k\\rangle$ and does not print the $Q$ numbers; the readout returns $n$ bits. It helps only where the wanted thing can be inferred from samples: a period, an order, an eigenphase. For the whole spectrum a classical FFT is the right machine.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\tfrac{1}{\\sqrt2}\\big(|1\\rangle+|5\\rangle\\big) \\;\\xrightarrow{\\;F_{8}\\;}\\; P(k) = 0.25 \\text{ on } k = 0,2,4,6',
        note:'One run returns one even index. Every outcome is even, which is already a statement about a period. Estimating one of the probabilities to $\\pm0.01$ takes about $1900$ shots.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The input $\\tfrac12\\big(|0\\rangle+|2\\rangle+|4\\rangle+|6\\rangle\\big)$ on $Q = 8$.<div class="nsep"></div>What can one run of the transform return?',
        ask:{key:'m6-qftnot', choices:['$0$ or $4$, each with probability $\\tfrac12$','any even index, each with $\\tfrac14$','the four amplitudes'], answer:0,
          why:'The input repeats every $2$ steps, so the transform has weight only on multiples of $8/2 = 4$. A shorter period in $x$ means a wider spacing in $k$.'}}]}
  ]}
]},

/* Worked example: the transform of a two-term periodic input. */
{ id:'m6-qftnot-ex', module:'M6', nav:'Worked example · the transform of a periodic input', title:'Worked Example: The Transform of a Periodic Input',
  objective:'Compute the output amplitudes of the Fourier transform for a two-term input and read which outcomes can appear.',
  keywords:'worked example qft periodic input two terms linearity cancellation even outcomes period spacing',
  src:'L10 · what the QFT does and does not return', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: The Transform of a Periodic Input'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQFTnot(),
      caption:'Eight numbers exist inside the machine and one index comes out. The example computes those eight numbers for a two-term input.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Adding the probabilities of the two inputs instead of their amplitudes. That gives $\\tfrac18$ for every $k$ and loses the cancellation the method relies on.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'The input $\\tfrac{1}{\\sqrt2}\\big(|1\\rangle+|5\\rangle\\big)$ on $Q=8$.<div class="nsep"></div>What is the probability of reading $k=3$ after the transform?',
      ask:{key:'m6-qftnot-ex', choices:['$0$','$\\tfrac14$','$\\tfrac18$'], answer:0,
        why:'For odd $k$ the two terms have opposite signs and cancel. $\\tfrac14$ belongs to the even outcomes.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Transform each term', tex:'\\tilde a_{k}=\\frac{1}{\\sqrt2}\\cdot\\frac{1}{\\sqrt8}\\Big(e^{2\\pi i\\,k/8}+e^{2\\pi i\\,5k/8}\\Big)',
        note:'The transform is linear: transform $|1\\rangle$ and $|5\\rangle$ on their own and add the results.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Take out the common phase', tex:'e^{2\\pi i\\,5k/8}=e^{2\\pi i\\,k/8}\\,e^{i\\pi k}\\;\\Longrightarrow\\;\\tilde a_{k}=\\tfrac14\\,e^{2\\pi i\\,k/8}\\big(1+(-1)^{k}\\big)',
        note:'$5k/8=k/8+k/2$, and $e^{i\\pi k}=(-1)^{k}$. Also $\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{1}{\\sqrt8}=\\tfrac14$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Read the outcomes', tex:'k\\text{ even}:\\ |\\tilde a_{k}|=\\tfrac12,\\ P=\\tfrac14;\\qquad k\\text{ odd}:\\ \\tilde a_{k}=0;\\qquad4\\times\\tfrac14=1',
        note:'The two inputs are $4$ apart, so the input repeats with period $4$, and the weight sits on multiples of $8/4=2$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.4.L -- */
{ id:'m6-lab-k2', module:'M6', nav:'Laboratory K2 — The QFT', title:'Laboratory K2 — The QFT',
  objective:'Let the reader turn the register size and the input index and watch the output amplitudes turn on the circle.',
  keywords:'laboratory quantum fourier transform amplitudes circle winding rate roots of unity gcd shared factor',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · The quantum Fourier transform'},
  {t:'title', text:'Laboratory K2 — The QFT'},
  {t:'small', html:'Choose the register size $Q=2^{n}$ and the input index $x$. The left panel is the $Q$ output amplitudes of $F_{Q}|x\\rangle$, drawn as arrows on the unit circle at equal scales; the right panel is the same amplitudes read off as a fraction of a turn against the output index. Two things to find: every arrow has the same length whatever $x$ is, and when $x$ and $Q$ share a factor the arrow revisits only some of the $Q$ points.'},
  {t:'lab', id:'K2'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m6-code-qft', module:'M6', nav:'The Quantum Fourier Transform in Code', title:'The Quantum Fourier Transform in Code',
  objective:'Compare the transform matrix with its circuit, draw a phase ramp, and transform a periodic input.',
  keywords:'code qiskit numpy program quantum fourier transform matrix circuit phase ramp periodic input',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 6 · The quantum Fourier transform'},
  {t:'title', text:'The Quantum Fourier Transform in Code'},
  {t:'raw', html:()=>CODEBANK.page('m6-code-qft')}
]},

/* ---------------------------------------------------------------- 6.5.1 -- */
{ id:'m6-qpe', module:'M6', nav:'Quantum Phase Estimation', title:'Quantum Phase Estimation',
  objective:'Assemble the phase-estimation circuit and say what each of its three parts does.',
  keywords:'quantum phase estimation circuit counting register controlled powers inverse qft eigenphase binary expansion measurement',
  src:'L10 · quantum phase estimation: interface and limitations', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase estimation'},
  {t:'title', text:'Quantum Phase Estimation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQPE(),
      caption:'Three counting qubits, three controlled powers and the inverse transform. The eigenstate on the bottom wire is unchanged from beginning to end.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'A superposition of eigenstates gives a sample', html:'With $\\sum_{k}c_{k}|u_{k}\\rangle$ on the bottom wire, the circuit returns $\\varphi_{k}$ with probability $|c_{k}|^{2}$. Order finding relies on exactly that.'}]}
  ], right:[
    {t:'eq', key:true, label:'The counting register', tex:'\\text{control } j \\text{ applies } U^{2^{j}}: \\qquad \\frac{1}{\\sqrt{2^{t}}}\\sum_{k=0}^{2^{t}-1} e^{2\\pi i k\\varphi}\\,|k\\rangle',
      note:'Control $j$ collects $e^{2\\pi i\\,2^{j}\\varphi}$, so the phase doubles from wire to wire. When $2^{t}\\varphi$ is a whole number, the register is then the state the Fourier transform makes from that number, and the inverse transform collapses the ramp onto that number. Measuring gives $y$, and $y/2^{t}$ estimates $\\varphi$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\varphi = \\tfrac58 = 0.101_{2},\\ t = 3: \\quad \\text{the controls collect } \\tfrac58,\\ \\tfrac14,\\ \\tfrac12 \\text{ of a turn}',
        note:'Doubling shifts the binary point: $2\\varphi = 1.01_{2}$ and $4\\varphi = 10.1_{2}$, and whole turns drop out. The inverse transform reads $y = 5$, the bits $101$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$t = 4$ counting qubits and $\\varphi = 3/16$.<div class="nsep"></div>Which control collects a phase of exactly half a turn?',
        ask:{key:'m6-qpe', choices:['$j = 3$, the one applying $U^{8}$','$j = 0$, the one applying $U$','none of them'], answer:0,
          why:'Control $j$ collects $2^{j}\\cdot\\tfrac{3}{16}$ of a turn: $\\tfrac{3}{16}$, $\\tfrac38$, $\\tfrac34$, then $\\tfrac32$, which is half a turn once the whole turn drops out.'}}]}
  ]}
]},

/* Derivation: the state of the counting register after the controlled powers. */
{ id:'m6-qpe-b', module:'M6', nav:'Quantum Phase Estimation (Derivation)', title:'Quantum Phase Estimation (Derivation)',
  objective:'Derive the state of the counting register after the controlled powers, and show that it is a Fourier state.',
  keywords:'derivation phase estimation counting register controlled powers kickback product state fourier transform binary',
  src:'L10 · quantum phase estimation: interface and limitations', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase estimation'},
  {t:'title', text:'Quantum Phase Estimation (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQPE(),
      caption:'Three counting qubits, three controlled powers and the inverse transform. The steps beside it derive the state of the counting register.'}
  ], right:[
    {t:'eq', label:'Step 1 · One control at a time', tex:'U^{2^{j}}|u\\rangle=e^{2\\pi i\\,2^{j}\\varphi}|u\\rangle\\;\\Longrightarrow\\;\\text{control }j:\\ \\frac{|0\\rangle+e^{2\\pi i\\,2^{j}\\varphi}|1\\rangle}{\\sqrt2}',
      note:'Applying $U$ $2^{j}$ times multiplies the eigenvalue by itself $2^{j}$ times. Kickback puts that phase on control $j$, and $|u\\rangle$ is not changed.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · All t controls together', tex:'\\bigotimes_{j=t-1}^{0}\\frac{|0\\rangle+e^{2\\pi i\\,2^{j}\\varphi}|1\\rangle}{\\sqrt2}=\\frac{1}{2^{t/2}}\\sum_{k=0}^{2^{t}-1}e^{2\\pi i\\,k\\varphi}|k\\rangle',
        note:'Multiply out the product with $k=\\sum_{j}k_{j}2^{j}$. The phases of the chosen terms multiply into $e^{2\\pi i\\varphi\\sum_{j}k_{j}2^{j}}=e^{2\\pi ik\\varphi}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Compare with the transform', tex:'\\varphi=\\frac{m}{2^{t}}:\\quad\\frac{1}{2^{t/2}}\\sum_{k}e^{2\\pi i\\,mk/2^{t}}|k\\rangle=F|m\\rangle\\;\\Longrightarrow\\;F^{-1}\\text{ gives }|m\\rangle',
        note:'The transform of $|m\\rangle$ with $Q=2^{t}$ has the phase $2\\pi mk/2^{t}=2\\pi k\\varphi$, the same state. Undoing the transform returns the number $m$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.5.2 -- */
{ id:'m6-qpeexact', module:'M6', nav:'Exact Phase Estimation', title:'Exact Phase Estimation',
  objective:'Show that a phase of the form y/2^t is returned with probability one, and identify the cancellation that makes it so.',
  keywords:'phase estimation exact case binary fraction certainty geometric sum cancellation all wrong outcomes zero amplitude',
  src:'L10 · quantum phase estimation: interface and limitations', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase estimation'},
  {t:'title', text:'Exact Phase Estimation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQPEexact(),
      caption:'Three counting qubits and $\\varphi = 3/8$. One outcome carries all the probability and the other seven carry none at all.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Exactness is a property of the number, not of the machine', html:'Almost no real phase is a $t$-bit fraction. A circuit designed from the exact case is expected to print the answer and prints a distribution instead.'}]}
  ], right:[
    {t:'eq', key:true, label:'The exact case', tex:'\\begin{aligned} \\varphi = \\frac{m}{2^{t}} &\\;\\Longrightarrow\\; P(y = m) = 1 \\\\ a_{y} &= \\frac{1}{2^{t}}\\sum_{k=0}^{2^{t}-1} e^{2\\pi i k\\left(\\varphi - y/2^{t}\\right)} \\end{aligned}',
      note:'When the phase is a $t$-bit fraction the register holds exactly $F|m\\rangle$, and the inverse transform returns $|m\\rangle$. For every other $y$ the $2^{t}$ terms go evenly round the circle (some directions repeat) and add to zero. The cancellation is complete.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'U = T,\\ \\varphi = \\tfrac18,\\ t = 3: \\quad 2^{t}\\varphi = 1, \\qquad y = 001 \\text{ every shot}',
        note:'$0.125$ is $0.001$ in binary, three bits, so the register was just big enough. With two counting qubits the phase would not fit, and the reading would spread over all four outcomes.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The phase $\\varphi = 5/16$.<div class="nsep"></div>Which register sizes read it with certainty?',
        ask:{key:'m6-qpeexact', choices:['$t \\ge 4$','$t \\ge 3$','none: $5/16$ is not exact'], answer:0,
          why:'$5/16 = 0.0101$ in binary needs four bits. At $t = 3$, $2^{t}\\varphi = 2.5$ sits halfway between two readings, and the better one has probability $0.41$.'}}]}
  ]}
]},

/* Derivation: the amplitude of every reading as a geometric sum. */
{ id:'m6-qpeexact-b', module:'M6', nav:'Exact Phase Estimation (Derivation)', title:'Exact Phase Estimation (Derivation)',
  objective:'Write the amplitude of every reading as a geometric sum and show that an exact phase gives one reading with certainty.',
  keywords:'derivation phase estimation amplitude geometric series inverse transform exact phase cancellation zero',
  src:'L10 · quantum phase estimation: interface and limitations', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase estimation'},
  {t:'title', text:'Exact Phase Estimation (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQPEexact(),
      caption:'Three counting qubits and $\\varphi = 3/8$. The steps beside it show why seven of the readings get exactly zero.'}
  ], right:[
    {t:'eq', label:'Step 1 · The amplitude of a reading', tex:'a_{y}=\\frac{1}{2^{t}}\\sum_{k=0}^{2^{t}-1}e^{2\\pi i\\,k\\varphi}e^{-2\\pi i\\,ky/2^{t}}=\\frac{1}{2^{t}}\\sum_{k=0}^{2^{t}-1}\\omega^{k},\\qquad\\omega=e^{2\\pi i\\delta},\\ \\delta=\\varphi-\\frac{y}{2^{t}}',
      note:'The inverse transform has the conjugate phase $e^{-2\\pi iky/2^{t}}$. Collect the two phases of each term into one power of $\\omega$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Sum the geometric series', tex:'\\sum_{k=0}^{2^{t}-1}\\omega^{k}=\\frac{1-\\omega^{2^{t}}}{1-\\omega}\\qquad(\\omega\\ne1)',
        note:'Multiply the sum by $1-\\omega$: every term cancels except the first and the last.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · An exact phase', tex:'\\begin{aligned} \\varphi=\\tfrac{m}{2^{t}},\\ y=m:&\\quad\\omega=1,\\ a_{m}=\\tfrac{2^{t}}{2^{t}}=1 \\\\ y\\ne m:&\\quad\\omega^{2^{t}}=e^{2\\pi i(m-y)}=1,\\ a_{y}=0 \\end{aligned}',
        note:'For $y\\ne m$, $2^{t}\\delta=m-y$ is a whole number that is not zero. So $\\omega\\ne1$ while $\\omega^{2^{t}}=1$, and the numerator vanishes.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.5.3 -- */
{ id:'m6-qpeprec', module:'M6', nav:'Precision and Success Probability', title:'Precision and Success Probability',
  objective:'Describe the outcome distribution for a general phase and say how many counting qubits a stated accuracy and confidence need.',
  keywords:'phase estimation precision success probability distribution nearest outcome eight over pi squared extra qubits accuracy confidence',
  src:'L10 · quantum phase estimation: interface and limitations', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase estimation'},
  {t:'title', text:'Precision and Success Probability'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQPEprec(),
      caption:'The phase $\\varphi = 0.3$ read with three counting qubits and with six. The peak sharpens onto a finer grid, and at no register size does one outcome take all the probability.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'One run is not an answer', html:'Where the phase feeds something checkable, such as an order, a failed run is repeated. Where there is no check, quote the confidence the register bought.'}]}
  ], right:[
    {t:'eq', key:true, label:'Distribution and register size', tex:'\\begin{aligned} P(y) &= \\frac{1}{2^{2t}}\\left|\\frac{\\sin\\!\\big(\\pi\\,2^{t}\\delta\\big)}{\\sin(\\pi\\delta)}\\right|^{2}, \\qquad \\delta = \\varphi - \\frac{y}{2^{t}} \\\\ t &= n + \\left\\lceil \\log_{2}\\!\\left(2 + \\frac{1}{2\\varepsilon}\\right) \\right\\rceil \\end{aligned}',
      note:'The formula holds for $\\delta\\ne0$; at $\\delta=0$ the reading is certain, $P(y)=1$. A general phase gives a peak at $2^{t}\\varphi$ with tails. The nearest outcome carries at least $4/\\pi^{2}\\approx0.405$, the two nearest at least $8/\\pi^{2}\\approx0.811$. For $n$ correct bits with failure at most $\\varepsilon$, take the $t$ of the second line; halving $\\varepsilon$ costs about one qubit.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\varphi = 0.3,\\ t = 3: \\quad P(2) = 0.578,\\ \\ P(3) = 0.259, \\qquad \\text{together } 0.837',
        note:'$0.837$ is above the guaranteed $0.811$. The other $0.163$ is spread over six outcomes, and a run that lands there returns a wrong phase with no warning.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'Three correct bits are wanted, with failure probability at most $1\\%$.<div class="nsep"></div>How many counting qubits?',
        ask:{key:'m6-qpeprec', choices:['$9$','$4$','$10$'], answer:0,
          why:'$2 + 1/(2\\times0.01) = 52$ and $\\lceil\\log_{2}52\\rceil = 6$, so $t = 3 + 6 = 9$. Four is the three bits with a single qubit of margin.'}}]}
  ]}
]},

/* Derivation: the nearest reading has probability at least 4 over pi squared. */
{ id:'m6-qpeprec-b', module:'M6', nav:'Precision and Success Probability (Derivation)', title:'Precision and Success Probability (Derivation)',
  objective:'Derive the lower bound 4 over pi squared on the probability of the reading nearest the phase.',
  keywords:'derivation phase estimation nearest reading lower bound sine chord tangent four over pi squared',
  src:'L10 · quantum phase estimation: interface and limitations', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase estimation'},
  {t:'title', text:'Precision and Success Probability (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQPEprec(),
      caption:'The phase $\\varphi = 0.3$ read with three and with six counting qubits. The steps beside it derive the lowest value the tallest bar can take.'}
  ], right:[
    {t:'eq', label:'Step 1 · The modulus of the sum', tex:'|a_{y}|=\\frac{1}{2^{t}}\\left|\\frac{1-e^{2\\pi i\\,2^{t}\\delta}}{1-e^{2\\pi i\\delta}}\\right|=\\frac{\\left|\\sin\\!\\big(\\pi\\,2^{t}\\delta\\big)\\right|}{2^{t}\\left|\\sin(\\pi\\delta)\\right|}',
      note:'Use $|1-e^{i\\alpha}|=2|\\sin(\\alpha/2)|$ in the numerator and in the denominator.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The nearest reading', tex:'\\tilde y=\\operatorname{round}\\big(2^{t}\\varphi\\big),\\quad y=\\tilde y\\bmod2^{t},\\quad\\delta=\\varphi-\\frac{\\tilde y}{2^{t}}:\\qquad\\left|2^{t}\\delta\\right|\\le\\tfrac12',
        note:'The readings are whole numbers one step apart, taken around a circle, so $2^{t}$ is the same reading as $0$. A whole turn added to $\\delta$ does not change $|a_{y}|$, so $\\delta$ is measured to the nearest reading on that circle.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Two bounds on the sine', tex:'|\\sin\\pi u|\\ge2|u|\\ \\ \\text{for }|u|\\le\\tfrac12,\\qquad|\\sin\\pi\\delta|\\le\\pi|\\delta|',
        note:'On $[0,\\tfrac12]$ the curve $\\sin\\pi u$ lies above its chord $2u$. For $v\\ge0$, $-v\\le\\sin v\\le v$, and the sine is odd, so $|\\sin v|\\le|v|$ for every $v$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · Combine', tex:'|a_{y}|\\ge\\frac{2\\cdot2^{t}|\\delta|}{2^{t}\\,\\pi|\\delta|}=\\frac{2}{\\pi}\\;\\Longrightarrow\\;P(y)\\ge\\frac{4}{\\pi^{2}}\\approx0.405',
        note:'If $\\delta=0$ the phase is exact and $P(y)=1$. Otherwise use the first bound with $u=2^{t}\\delta$ in the numerator and the second in the denominator. Then $|\\delta|$ and $2^{t}$ cancel, and the bound holds for every $t$.'}]}
  ]}
]},

/* Worked example: the two tallest readings for a phase that is not a three-bit fraction. */
{ id:'m6-qpeprec-ex', module:'M6', nav:'Worked example · a phase between two readings', title:'Worked Example: A Phase Between Two Readings',
  objective:'Compute the probabilities of the two readings nearest a phase that is not a three-bit fraction.',
  keywords:'worked example phase estimation non exact phase nearest reading probability sine ratio three counting qubits',
  src:'L10 · quantum phase estimation: interface and limitations', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: A Phase Between Two Readings'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQPEprec(),
      caption:'The figure draws the same phase with three and with six counting qubits. The example computes the two tallest bars of the three-qubit case.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Rounding $2.4$ to $2$ and treating the reading as certain. A phase that is not a three-bit fraction always spreads, and here about one run in six lands on neither neighbour.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'The phase $\\varphi=0.3$ and $t=3$ counting qubits.<div class="nsep"></div>What is the probability of the reading $y=2$?',
      ask:{key:'m6-qpeprec-ex', choices:['$0.578$','$0.405$','$0.259$'], answer:0,
        why:'$\\tfrac{1}{64}(0.9511/0.1564)^{2}\\approx0.578$. $0.405$ is only the guaranteed floor, and $0.259$ is the reading $y=3$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Where the peak sits', tex:'2^{t}\\varphi=8\\times0.3=2.4:\\qquad\\delta_{2}=0.3-\\tfrac28=0.05,\\qquad\\delta_{3}=0.3-\\tfrac38=-0.075',
        note:'The two nearest readings are $2$ and $3$. Each $\\delta$ is the signed difference between the phase and that reading, in turns.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The reading 2', tex:'P(2)=\\frac{1}{64}\\left(\\frac{\\sin(0.4\\pi)}{\\sin(0.05\\pi)}\\right)^{2}\\approx\\frac{1}{64}\\left(\\frac{0.9511}{0.1564}\\right)^{2}\\approx\\frac{36.96}{64}\\approx0.578',
        note:'Put $2^{t}\\delta=0.4$ and $\\delta=0.05$ into the formula of the derivation, then square.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The reading 3', tex:'P(3)=\\frac{1}{64}\\left(\\frac{\\sin(0.6\\pi)}{\\sin(0.075\\pi)}\\right)^{2}\\approx\\frac{1}{64}\\left(\\frac{0.9511}{0.2334}\\right)^{2}\\approx0.259',
        note:'$\\sin0.6\\pi=\\sin0.4\\pi$, so only the denominator changes. Together the two readings carry about $0.84$, above the guaranteed $8/\\pi^{2}\\approx0.811$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.5.4 -- */
{ id:'m6-qpecost', module:'M6', nav:'The Cost of Phase Estimation', title:'The Cost of Phase Estimation',
  objective:'Compare the cost of the controlled powers with the cost of the inverse transform and say which one a resource estimate must be about.',
  keywords:'phase estimation cost controlled powers 2^t applications inverse qft quadratic dominant term resource estimate coherent evolution',
  src:'L10 · quantum phase estimation: interface and limitations', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase estimation'},
  {t:'title', text:'The Cost of Phase Estimation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figQPEcost(),
      caption:'The two counts against the register size. At ten counting qubits the transform is fifty-five gates and the controlled powers are $1023$ uses of $U$, and the gap only widens.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Semiclassical variants', html:'One qubit, measured and reused $t$ times with feedforward, can replace the counting register. That saves $t-1$ qubits and nothing in the controlled evolution.'}]}
  ], right:[
    {t:'eq', key:true, label:'The two costs', tex:'\\begin{aligned} \\text{controlled powers: } & 1 + 2 + \\cdots + 2^{t-1} = 2^{t}-1 \\text{ uses of } U \\\\ \\text{inverse transform: } & \\tfrac12 t(t+1) \\text{ gates} \\end{aligned}',
      note:'Reading $t$ bits of a phase means evolving for a time proportional to $2^{t}$, however the circuit is arranged. So the method is efficient only when $U^{2^{j}}$ can be built directly, in size polynomial in $j$. Order finding can do that; an arbitrary $U$ cannot.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'t = 10,\\ U \\text{ of } 500 \\text{ gates}: \\quad 1023 \\times 500 \\approx 5.1\\times10^{5}, \\ \\text{ against } 55',
        note:'The transform is about $0.01\\%$ of the circuit. One more counting qubit takes it from $55$ to $66$ gates and doubles the rest.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$t = 12$ counting qubits and a $U$ whose circuit is $200$ gates.<div class="nsep"></div>About how many gates are in the controlled powers?',
        ask:{key:'m6-qpecost', choices:['$8.2\\times10^{5}$','$2400$','$78$'], answer:0,
          why:'$(2^{12}-1)\\times200 = 4095\\times200 = 819\\,000$. $2400 = 12\\times200$ counts each control once, and $78$ is the inverse transform.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.5.5 -- */
{ id:'m6-count', module:'M6', nav:'Quantum Counting', title:'Quantum Counting',
  objective:'Explain quantum counting and use it to close the gap chapter 5 left open about an unknown number of marked items.',
  keywords:'quantum counting grover iterate eigenvalue two theta estimate M number of solutions unknown marked items decide existence',
  src:'L10 · Grover search and amplitude amplification', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase estimation'},
  {t:'title', text:'Quantum Counting'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCount(),
      caption:'The estimator pointed at the search step. The answer to how many arrives before the search is run, and the search then uses the right number of iterations.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Is there an answer at all?', html:'If the estimate of $M$ is zero within its error bar, nothing is marked. A classical machine settles that only by checking all $N$ candidates.'}]}
  ], right:[
    {t:'eq', key:true, label:'Counting', tex:'\\text{eigenvalues } e^{\\pm 2i\\theta} \\;\\Longrightarrow\\; \\text{estimate } \\theta, \\qquad M = N\\sin^{2}\\theta',
      note:'The best Grover count needs $M$, the number of marked candidates, and $M$ is usually what is unknown. The Grover step turns a plane by $2\\theta$, so its eigenphases carry $\\theta$. The uniform start is a superposition of the two eigenvectors, and $\\pm\\theta$ give the same $M$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'N = 1024,\\ \\theta = 3.6^{\\circ}: \\quad M = 1024\\sin^{2}3.6^{\\circ} = 4.04 \\;\\to\\; 4',
        note:'The search then runs $\\tfrac{\\pi}{4}\\sqrt{1024/4}-\\tfrac12 = 12.07$, so twelve iterations. Counting costs about $\\sqrt{N}$ applications, so counting and then searching is still a square-root method.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$N = 4096$, and the estimate comes out at $\\theta = 5.1^{\\circ}$.<div class="nsep"></div>How many candidates are marked?',
        ask:{key:'m6-count', choices:['$32$','$365$','$64$'], answer:0,
          why:'$\\sin^{2}5.1^{\\circ} = 0.00790$, and $4096\\times0.00790 = 32.4$. The $365$ multiplies $N$ by $\\theta$ in radians and forgets the sine squared.'}}]}
  ]}
]},

/* Worked example: from an estimated angle to a count and an iteration number. */
{ id:'m6-count-ex', module:'M6', nav:'Worked example · counting, then searching', title:'Worked Example: Counting, Then Searching',
  objective:'Turn an estimated Grover angle into the number of marked items and then into the number of search iterations.',
  keywords:'worked example quantum counting estimated angle marked items round iterations grover success probability',
  src:'L10 · Grover search and amplitude amplification', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: Counting, Then Searching'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCount(),
      caption:'The estimator pointed at the search step. The example turns one estimated angle into a count and an iteration number.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Using the count for one marked item, $\\tfrac{\\pi}{4}\\sqrt{2048}\\approx36$ iterations. With $32$ marked items that turns the state far past the target.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$N=2048$ candidates, and counting returns the angle $\\theta\\approx7.2^{\\circ}$.<div class="nsep"></div>How many Grover iterations should the search run?',
      ask:{key:'m6-count-ex', choices:['$6$','$5$','$32$'], answer:0,
        why:'$M=32$ and $\\theta\\approx7.18^{\\circ}$, so $r_{*}\\approx5.77$, and the nearest whole number is $6$. $32$ is the number of marked items.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The marked count', tex:'M=N\\sin^{2}\\theta\\approx2048\\times0.01571\\approx32.2\\;\\to\\;M=32',
        note:'$M$ is a whole number, so round the estimate.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The angle of the whole number', tex:'\\theta=\\arcsin\\sqrt{M/N}=\\arcsin\\sqrt{32/2048}=\\arcsin0.125\\approx7.18^{\\circ}',
        note:'Recompute the angle from the rounded $M$. From here on the example assumes that the rounded estimate is the true count.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The iterations', tex:'\\begin{aligned} r_{*}&=\\frac{90^{\\circ}}{2\\theta}-\\tfrac12\\approx\\frac{90^{\\circ}}{14.36^{\\circ}}-\\tfrac12\\approx5.77\\;\\to\\;6 \\\\ P(6)&=\\sin^{2}(13\\theta)\\approx\\sin^{2}93.3^{\\circ}\\approx0.997 \\end{aligned}',
        note:'Use the exact angle, with $\\pi/4$ written as $90^{\\circ}/2$. After $r$ iterations the angle from the unmarked direction is $(2r+1)\\theta$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.L1 --- */
{ id:'m6-lab-k', module:'M6', nav:'Laboratory K \u2014 Phase Estimation', title:'Laboratory K \u2014 Phase Estimation',
  objective:'Let the reader turn the phase and the number of counting qubits and watch the outcome distribution answer.',
  keywords:'laboratory phase estimation counting qubits distribution outcomes precision success probability exact case tails guarantee',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Phase estimation'},
  {t:'title', text:'Laboratory K \u2014 Phase Estimation'},
  {t:'small', html:'Choose a phase and a number of counting qubits. The left panel is the distribution over the $2^{t}$ possible readings; the right panel is how the probability of landing on the nearest reading behaves as the register grows. Three things to find: a phase that is a $t$-bit fraction gives one outcome with probability one and an exact zero at every other reading, the two nearest readings always carry at least $8/\\pi^{2}$ however badly the phase fits, and the worst case is a phase sitting exactly halfway between two readings.'},
  {t:'lab', id:'K'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m6-code-qpe', module:'M6', nav:'Phase Estimation in Code', title:'Phase Estimation in Code',
  objective:'Read an exact phase, a halfway phase against the two bounds, and the register a target error needs.',
  keywords:'code qiskit numpy program phase estimation exact halfway bounds counting qubits success',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 6 · Phase estimation'},
  {t:'title', text:'Phase Estimation in Code'},
  {t:'raw', html:()=>CODEBANK.page('m6-code-qpe')}
]},

/* ---------------------------------------------------------------- 6.6.1 -- */
{ id:'m6-order', module:'M6', nav:'The Order of an Integer', title:'The Order of an Integer',
  objective:'Define the order of a modulo N and the unitary whose eigenphases carry it.',
  keywords:'order finding modular multiplication cycle period coprime permutation unitary reversible work register definition',
  src:'L10 · order-finding workflow', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Order finding'},
  {t:'title', text:'The Order of an Integer'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figOrder(),
      caption:'Powers of two modulo fifteen. The sequence returns to one after four steps and then repeats, so the order is four. Finding this length is the only quantum step in factoring.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Why this is hard classically', html:'Walking the cycle takes $r$ steps, and $r$ can be close to $N$, which is exponential in its bit length. The examples look easy because their numbers are small; the numbers in use have six hundred digits.'}]}
  ], right:[
    {t:'eq', key:true, label:'The order', tex:'\\begin{aligned} a^{r} &\\equiv 1 \\pmod N, \\qquad r \\text{ the smallest such} \\\\ U_{a}\\,|y\\rangle &= |\\,a\\,y \\bmod N\\,\\rangle \\end{aligned}',
      note:'When $a$ and $N$ share no factor, multiplying by $a$ permutes $0,1,\\ldots,N-1$: nothing is lost and nothing collides. A permutation is a unitary, so it is a legal gate. On the unused basis states from $N$ to $2^{m}-1$ it is completed as any permutation, usually the identity.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'N = 21,\\ a = 2: \\quad 1,\\,2,\\,4,\\,8,\\,16,\\,11,\\,1 \\;\\Longrightarrow\\; r = 6',
        note:'$2^{6} = 64 = 3\\times21+1$, and no smaller power reached one. Checking that is what confirms a candidate order.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$N = 35$ and $a = 2$.<div class="nsep"></div>What is the order?',
        ask:{key:'m6-order', choices:['$12$','$6$','$34$'], answer:0,
          why:'The powers run $2,4,8,16,32,29,23,11,22,9,18,1$, so the cycle closes at $k = 12$. At $k = 6$ the value is $29$, not $1$.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.6.2 -- */
{ id:'m6-ordereig', module:'M6', nav:'Eigenphases of Modular Multiplication', title:'Eigenphases of Modular Multiplication',
  objective:'Give the eigenstates and eigenphases of the modular multiplier and explain why the register is started in the state one.',
  keywords:'eigenstates modular multiplier eigenphase s over r superposition state one equal superposition sampling eigenphase preparation trick',
  src:'L10 · order-finding workflow', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Order finding'},
  {t:'title', text:'Eigenphases of Modular Multiplication'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figOrderEig(),
      caption:'The four eigenphases when the order is four, each reached with probability one quarter. Starting the work register in the state one is exactly this equal superposition.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'The step worth understanding twice', html:'The circuit never holds an eigenstate and never learns $s$. It measures a phase whose denominator is $r$, and classical arithmetic recovers that denominator.'}]}
  ], right:[
    {t:'eq', key:true, label:'The eigenphases', tex:'\\begin{aligned} |u_{s}\\rangle &= \\frac{1}{\\sqrt r}\\sum_{k=0}^{r-1} e^{-2\\pi i sk/r}\\,|a^{k} \\bmod N\\rangle \\\\ U_{a}\\,|u_{s}\\rangle &= e^{2\\pi i s/r}\\,|u_{s}\\rangle, \\qquad \\frac{1}{\\sqrt r}\\sum_{s=0}^{r-1}|u_{s}\\rangle = |1\\rangle \\end{aligned}',
      note:'The eigenvectors are the Fourier combinations of the cycle, and their eigenphases are $s/r$: the order sits in the denominators. Preparing one $|u_{s}\\rangle$ would need $r$. Their equal superposition is $|1\\rangle$, one gate, so the circuit samples $s/r$ with $s$ uniform.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'N = 15,\\ a = 2,\\ r = 4: \\quad \\varphi \\in \\{0, \\tfrac14, \\tfrac12, \\tfrac34\\}, \\text{ each with } \\tfrac14',
        note:'$s = 0$ says nothing about $r$; $s = 2$ reduces to $\\tfrac12$, and the candidate $2$ fails $2^{2}\\equiv1$. Only $s = 1$ and $s = 3$ give $r = 4$, so half the runs succeed.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$N = 15$ and $a = 4$, whose order is $r = 2$.<div class="nsep"></div>Which eigenphases does a run sample?',
        ask:{key:'m6-ordereig', choices:['$0$ and $\\tfrac12$, each with probability $\\tfrac12$','$0$, $\\tfrac14$, $\\tfrac12$ and $\\tfrac34$','only $\\tfrac12$'], answer:0,
          why:'With $r = 2$ the eigenphases are $s/2$ for $s = 0, 1$, each drawn with probability $\\tfrac12$. The four quarters belong to $a = 2$, whose order is four.'}}]}
  ]}
]},

/* Derivation: the eigenvalue of modular multiplication and the equal superposition that is the state 1. */
{ id:'m6-ordereig-b', module:'M6', nav:'Eigenphases of Modular Multiplication (Derivation)', title:'Eigenphases of Modular Multiplication (Derivation)',
  objective:'Check that the Fourier combinations of the cycle are eigenvectors of modular multiplication, and that their equal superposition is the state 1.',
  keywords:'derivation modular multiplication eigenvector cycle shift index eigenphase sum of roots of unity state one',
  src:'L10 · order-finding workflow', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Order finding'},
  {t:'title', text:'Eigenphases of Modular Multiplication (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figOrderEig(),
      caption:'The four eigenphases when the order is four. The steps beside it check the eigenvalue and the equal superposition for any order.'}
  ], right:[
    {t:'eq', label:'Step 1 · Apply the multiplication', tex:'U_{a}|u_{s}\\rangle=\\frac{1}{\\sqrt r}\\sum_{k=0}^{r-1}e^{-2\\pi i\\,sk/r}\\,|a^{k+1}\\bmod N\\rangle',
      note:'$U_{a}$ multiplies each state of the cycle by $a$, so it moves every term one place along the cycle.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Shift the index', tex:'k\'=k+1:\\quad\\frac{1}{\\sqrt r}\\sum_{k\'=0}^{r-1}e^{-2\\pi i\\,s(k\'-1)/r}\\,|a^{k\'}\\bmod N\\rangle=e^{2\\pi i\\,s/r}\\,|u_{s}\\rangle',
        note:'The term $k\'=r$ is the same state as $k\'=0$, because $a^{r}\\equiv1$, and its phase agrees since $e^{-2\\pi is}=1$. The factor $e^{2\\pi is/r}$ comes out of every term.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The equal superposition', tex:'\\frac{1}{\\sqrt r}\\sum_{s=0}^{r-1}|u_{s}\\rangle=\\frac1r\\sum_{k=0}^{r-1}\\Big(\\sum_{s=0}^{r-1}e^{-2\\pi i\\,sk/r}\\Big)|a^{k}\\bmod N\\rangle=|1\\rangle',
        note:'Swap the two sums. The inner sum is $r$ when $k=0$ and $0$ otherwise, because $r$ points evenly spaced on a circle add to zero. Only $|a^{0}\\rangle=|1\\rangle$ is left.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.6.3 -- */
{ id:'m6-modexp', module:'M6', nav:'Modular Exponentiation', title:'Modular Exponentiation',
  objective:'Say how the controlled powers of the modular multiplier are built and which term dominates the circuit.',
  keywords:'modular exponentiation repeated squaring controlled multiplication cost cubic L gate count dominant term qft small',
  src:'L10 · order-finding workflow', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Order finding'},
  {t:'title', text:'Modular Exponentiation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figModexp(),
      caption:'The two parts of the circuit against the size of $N$. At the sizes that matter the Fourier transform is the cheap part by three orders of magnitude.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'"Shor\u2019s algorithm is the quantum Fourier transform" is the wrong summary', html:'The transform is the smallest part. The modular exponentiation has to run coherently and reversibly, and chapter 4\u2019s ancillas and uncomputing are where its cost comes from.'}]}
  ], right:[
    {t:'eq', key:true, label:'Squaring, not repeating', tex:'U_{a}^{2^{j}} = U_{a^{2^{j}} \\bmod N}',
      note:'Applying $U_{a}$ $2^{j}$ times would be exponential. The constant $a^{2^{j}}\\bmod N$ is computed classically by squaring $j$ times, so each counting qubit controls one modular multiplication. A reversible multiplier costs about $L^{2}$ gates and there are about $2L$ of them: order $L^{3}$, against $L^{2}$ for the transform.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} L = 2048: \\quad 4096 \\times 4.2\\times10^{6} &\\approx 1.7\\times10^{10} \\text{ gates} \\\\ \\tfrac12\\, t(t+1) &\\approx 8.4\\times10^{6} \\end{aligned}',
        note:'The arithmetic is about $2050$ times the transform, of the order of $L$, as the scaling says. Every published resource estimate for factoring is an estimate of the arithmetic.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$N = 15$ and $a = 7$. Counting qubit $j = 2$ multiplies by the constant $7^{4} \\bmod 15$.<div class="nsep"></div>What is that constant?',
        ask:{key:'m6-modexp', choices:['$1$: that control does nothing','$4$','$13$'], answer:0,
          why:'Squaring twice: $7^{2} = 49 \\equiv 4$ and $4^{2} = 16 \\equiv 1$. The order of $7$ is four, so every control from $j = 2$ on multiplies by one.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.6.L -- */
{ id:'m6-lab-k3', module:'M6', nav:'Laboratory K3 — Order Finding', title:'Laboratory K3 — Order Finding',
  objective:'Let the reader choose N and a and watch the cycle close at the order, with its eigenphases beside it.',
  keywords:'laboratory order finding cycle gcd coprime eigenphases equal superposition continued fractions',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Order finding'},
  {t:'title', text:'Laboratory K3 — Order Finding'},
  {t:'small', html:'Choose the modulus $N$ and the base $a$. The left panel walks $a^{k}\\bmod N$ term by term until it returns to $1$, which is the order $r$; the right panel is the $r$ eigenphases $s/r$, each with weight $1/r$, the equal superposition that starting the work register in $|1\\rangle$ actually gives. Two things to find: a base sharing a factor with $N$ never returns to $1$ at all, and that shared factor is already an answer with no quantum step needed.'},
  {t:'lab', id:'K3'}
]},

/* ---------------------------------------------------------------- 6.6.4 -- */
{ id:'m6-cf', module:'M6', nav:'Continued Fractions', title:'Continued Fractions',
  objective:'Use the continued-fraction expansion to recover r from a measured y over Q, and check the candidate.',
  keywords:'continued fractions convergents denominator recover order classical post processing candidate check modular exponentiation verify',
  src:'L10 · order-finding workflow', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Order finding'},
  {t:'title', text:'Continued Fractions'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCF(),
      caption:'One reading turned into an order. The convergent wanted is the last one whose denominator is below $N$; the next has denominator $253$, far too large to be an order modulo twenty-one.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'The register is twice as long as the number', html:'$Q > N^{2}$ means about $2L$ counting qubits for an $L$-bit $N$, and so twice as many controlled multiplications.'}]}
  ], right:[
    {t:'eq', key:true, label:'Continued fractions', tex:'\\left| \\frac{y}{Q} - \\frac{s}{r} \\right| \\le \\frac{1}{2Q}, \\quad Q > N^{2} \\;\\Longrightarrow\\; \\frac{s}{r} \\text{ is a convergent of } \\frac{y}{Q}',
      note:'The reading $y/Q$ is close to $s/r$ and in general not equal to it, because $r$ is usually not a power of two. Take the whole part, invert the remainder, repeat: the convergents are the best approximations with small denominators. Keep the last denominator below $N$: $s/r$ is the only fraction with a denominator below $N$ that close to $y/Q$, and it is a convergent, so this algorithm finds it. Accept it only if $a^{r}\\equiv1$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'N = 21,\\ Q = 512,\\ y = 85: \\quad [0;6,42,2] \\;\\to\\; \\tfrac01,\\ \\tfrac16,\\ \\tfrac{42}{253} \\;\\to\\; r = 6',
        note:'$2^{6} = 64 \\equiv 1 \\pmod{21}$ confirms it. The reading $0.16602$ was never exactly $1/6 = 0.16667$ and did not need to be.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$N = 21$, $a = 2$, $Q = 512$, and the reading $y = 171$.<div class="nsep"></div>What does the classical step accept?',
        ask:{key:'m6-cf', choices:['nothing: the candidate $3$ fails the check','$r = 6$','$r = 3$'], answer:0,
          why:'$171/512$ has the convergents $0$, $\\tfrac12$, $\\tfrac13$ and then $\\tfrac{171}{512}$. The last denominator below $21$ is $3$, and $2^{3} = 8 \\not\\equiv 1$. The run drew $s/r = 2/6$, which reduced, and it is repeated.'}}]}
  ]}
]},

/* Worked example: continued fractions on a second reading of the same register. */
{ id:'m6-cf-ex', module:'M6', nav:'Worked example · an order from one reading', title:'Worked Example: An Order from One Reading',
  objective:'Expand one reading of the counting register as a continued fraction and recover the order from its convergents.',
  keywords:'worked example continued fraction euclid convergents denominator order check reading register',
  src:'L10 · order-finding workflow', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: An Order from One Reading'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figCF(),
      caption:'The figure works the reading $y=85$. The example runs the same steps on another reading of the same register.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Stopping at the first small denominator. $\\tfrac11$ comes before $\\tfrac56$, and $2^{1}=2\\not\\equiv1$. Keep going while the denominator stays below $N$.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$N=21$, $a=2$, $Q=512$, and the reading $y=427$.<div class="nsep"></div>Which order does the classical step return?',
      ask:{key:'m6-cf-ex', choices:['$6$','$253$','$5$'], answer:0,
        why:'The convergents are $0,1,\\tfrac56,\\tfrac{211}{253},\\tfrac{427}{512}$; the last denominator below $21$ is $6$. $253$ is too large, and $5$ is the numerator.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Expand the fraction', tex:'\\begin{aligned} 512&=1\\cdot427+85,&427&=5\\cdot85+2 \\\\ 85&=42\\cdot2+1,&2&=2\\cdot1 \\end{aligned}\\qquad\\frac{427}{512}=[0;1,5,42,2]',
        note:'Take the whole part, invert the remainder, repeat. These are the division steps of Euclid\u2019s algorithm on $427$ and $512$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The convergents', tex:'\\tfrac01,\\ \\tfrac11,\\ \\tfrac56,\\ \\tfrac{211}{253},\\ \\tfrac{427}{512}\\;\\Longrightarrow\\;r=6\\text{ is the candidate}',
        note:'Each convergent is the fraction cut off after one more term. Keep the last one whose denominator is below $N=21$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Check', tex:'2^{6}=64=3\\cdot21+1\\equiv1,\\qquad2^{1}\\equiv2,\\ 2^{2}\\equiv4,\\ 2^{3}\\equiv8',
        note:'No proper divisor of $6$ gives $1$, so the order is exactly $6$. Also $|\\tfrac{427}{512}-\\tfrac56|\\approx6.5\\times10^{-4}\\le\\tfrac{1}{1024}$, as the convergent test needs.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.6.5 -- */
{ id:'m6-repeat', module:'M6', nav:'Failure Modes and Repetition', title:'Failure Modes and Repetition',
  objective:'List the ways an order-finding run fails, say how each is detected, and describe the repetition strategy.',
  keywords:'failure modes s zero common factor odd order minus one repeat runs detection classical check probability constant expected runs',
  src:'L10 · order-finding workflow', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Order finding'},
  {t:'title', text:'Failure Modes and Repetition'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figRepeat(),
      caption:'The four failures, what each produces, and the repair. The colour is the repair: amber where the circuit is run again, red where the base is discarded. Every row is decided by integer arithmetic.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'A failure that announces itself', html:'Success is checkable: multiply the factors and compare with $N$. In Deutsch\u2013Jozsa or Grover a wrong answer looks exactly like a right one.'}]}
  ], right:[
    {t:'eq', key:true, label:'How often a base works', tex:'P\\big(r \\text{ even and } a^{r/2} \\not\\equiv -1\\big) \\ge \\tfrac12 \\quad \\text{for } N = pq',
      note:'A run fails in four ways. $s = 0$ carries nothing, and an $s$ sharing a factor with $r$ gives a divisor that fails $a^{r}\\equiv1$: run again. An odd $r$, or $a^{r/2}\\equiv-1$, leaves only trivial divisors: choose another base. A constant success probability means a constant expected number of attempts.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'N = 15,\\ a = 2: \\quad s \\in \\{0,1,2,3\\}, \\quad s = 1, 3 \\text{ succeed}, \\quad P = \\tfrac12',
        note:'$s = 2$ gives the candidate $2$, which fails $2^{2} = 4 \\not\\equiv 1$. The expected number of runs is two, and each check is one classical modular exponentiation.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$N = 21$ and the base $a = 20$.<div class="nsep"></div>What should the procedure do?',
        ask:{key:'m6-repeat', choices:['choose another base','run the circuit again','stop: the factors are $3$ and $7$'], answer:0,
          why:'$20^{2} = 400 = 19\\times21+1$, so $r = 2$, and $a^{r/2} = 20 \\equiv -1 \\pmod{21}$. Then $\\gcd(19,21) = 1$ and $\\gcd(21,21) = 21$, both trivial, whatever the circuit returns.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m6-code-order', module:'M6', nav:'Order Finding in Code', title:'Order Finding in Code',
  objective:'Find an order by brute force, simulate the order-finding readings, and turn a reading into an order.',
  keywords:'code qiskit numpy program order finding modular exponentiation continued fractions readings',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 6 · Order finding'},
  {t:'title', text:'Order Finding in Code'},
  {t:'raw', html:()=>CODEBANK.page('m6-code-order')}
]},

/* ---------------------------------------------------------------- 6.7.1 -- */
{ id:'m6-shor', module:'M6', nav:'Shor\u2019s Algorithm', title:'Shor\u2019s Algorithm',
  objective:'Assemble the factoring algorithm from order finding and the classical steps around it, and identify which step is quantum.',
  keywords:'shor factoring algorithm workflow reduction order finding gcd classical steps square root difference of squares assembly',
  src:'L10 · Shor\u2019s factoring algorithm', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Factoring and period finding'},
  {t:'title', text:'Shor\u2019s Algorithm'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figShor(),
      caption:'The five steps, with the quantum one marked. Four of them run on a laptop in microseconds; the whole cost of the algorithm is inside the one that does not.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Why "quantum computers factor numbers" misleads', html:'What is true is narrower: a quantum computer finds the period of a modular exponential in polynomial time, and factoring reduces to that. A problem with no hidden period gets nothing from this.'}]}
  ], right:[
    {t:'eq', key:true, label:'The reduction', tex:'\\begin{aligned} \\big(a^{r/2}-1\\big)\\big(a^{r/2}+1\\big) &\\equiv 0 \\pmod N \\\\ \\gcd\\big(a^{r/2}\\pm1,\\,N\\big) &\\ \\text{ are proper factors} \\end{aligned}',
      note:'If $r$ is even, $a^{r}-1\\equiv0$ factors as a difference of squares. Provided $a^{r/2}\\not\\equiv\\pm1$, $N$ divides the product but neither factor, so its primes are split between the two. Picking $a$, the first gcd, the continued fractions and the check are classical too.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'N = 21,\\ a = 2,\\ r = 6: \\quad 2^{3} = 8, \\qquad \\gcd(7,21) = 7,\\ \\ \\gcd(9,21) = 3',
        note:'$8 \\not\\equiv \\pm1 \\pmod{21}$, so both divisors are proper, and $3\\times7 = 21$. Euclid\u2019s algorithm takes about $\\log N$ steps, the cheapest thing in the procedure.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$N = 33$ and $a = 5$, whose order is $r = 10$.<div class="nsep"></div>What does the procedure return?',
        ask:{key:'m6-shor', choices:['$3$ and $11$','nothing: choose another base','$23$ and $33$'], answer:0,
          why:'$5^{5} = 3125 = 94\\times33+23$, and $23 \\not\\equiv \\pm1$. Then $\\gcd(22,33) = 11$ and $\\gcd(24,33) = 3$.'}}]}
  ]}
]},

/* Derivation: why the two gcds are proper factors. */
{ id:'m6-shor-b', module:'M6', nav:'Shor\u2019s Algorithm (Derivation)', title:'Shor\u2019s Algorithm (Derivation)',
  objective:'Prove that an even order with a half power not equal to minus one gives two proper factors.',
  keywords:'derivation shor reduction difference of squares smallest order gcd proper factor prime divides product',
  src:'L10 · Shor\u2019s factoring algorithm', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Factoring and period finding'},
  {t:'title', text:'Shor\u2019s Algorithm (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figShor(),
      caption:'The five steps, with the quantum one marked. The steps beside it prove that the last classical step gives a factor.'}
  ], right:[
    {t:'eq', label:'Step 1 · A difference of squares', tex:'a^{r}\\equiv1\\;\\Longrightarrow\\;\\big(a^{r/2}-1\\big)\\big(a^{r/2}+1\\big)=a^{r}-1\\equiv0\\pmod N',
      note:'This needs $r$ even, so that $a^{r/2}$ is a whole number. $N$ divides the product.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · N divides neither factor', tex:'\\begin{aligned} a^{r/2}-1\\not\\equiv0:&\\quad r\\text{ is the smallest order} \\\\ a^{r/2}+1\\not\\equiv0:&\\quad\\text{the condition }a^{r/2}\\not\\equiv-1 \\end{aligned}',
        note:'If $a^{r/2}\\equiv1$, the order would be $r/2$ or less. The second line is the case the procedure has to exclude by checking.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The gcd is a proper factor', tex:'1<\\gcd\\big(a^{r/2}-1,\\,N\\big)<N',
        note:'It is less than $N$ because $N$ does not divide $a^{r/2}-1$. If it were $1$, $N$ would share nothing with $a^{r/2}-1$, so $N$ would divide $a^{r/2}+1$, which Step 2 excludes. The same holds for $a^{r/2}+1$.'}]}
  ]}
]},

/* Worked example: the classical steps of Shor's algorithm on 35. */
{ id:'m6-shor-ex', module:'M6', nav:'Worked example · factoring 35', title:'Worked Example: Factoring 35',
  objective:'Run the classical steps of Shor\u2019s algorithm on N = 35 with base 2, from the order to the two factors.',
  keywords:'worked example shor factoring 35 base two order twelve half power gcd euclid check',
  src:'L10 · Shor\u2019s factoring algorithm', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: Factoring 35'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figShor(),
      caption:'The five steps, with the quantum one marked. The example runs the classical steps on $N=35$.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Using the full power $2^{12}$ instead of the half power. $2^{12}-1=4095=117\\times35$, so its gcd with $35$ is $35$ and gives nothing.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$N=35$, $a=2$, and the circuit returns the order $r=12$.<div class="nsep"></div>Which factors does the procedure return?',
      ask:{key:'m6-shor-ex', choices:['$5$ and $7$','$1$ and $35$','$3$ and $11$'], answer:0,
        why:'$2^{6}\\equiv29$, and $\\gcd(28,35)=7$, $\\gcd(30,35)=5$. The second choice is what a base with $a^{r/2}\\equiv-1$ gives.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · First checks', tex:'\\gcd(2,35)=1,\\qquad r=12\\text{ is even}',
        note:'A shared factor would end the work at once. An even order lets the half power be formed.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The half power', tex:'2^{6}=64=1\\cdot35+29\\equiv29,\\qquad29\\not\\equiv\\pm1\\ (-1\\equiv34)',
        note:'Reduce modulo $35$ before the check. Neither $1$ nor $34$, so both gcds will be proper.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Two gcds', tex:'\\begin{aligned} \\gcd(28,35):&\\quad35=1\\cdot28+7,\\ 28=4\\cdot7\\;\\Rightarrow\\;7 \\\\ \\gcd(30,35):&\\quad35=1\\cdot30+5,\\ 30=6\\cdot5\\;\\Rightarrow\\;5 \\end{aligned}',
        note:'Euclid\u2019s algorithm, a few lines each. The check $5\\times7=35$ confirms the answer.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.7.2 -- */
{ id:'m6-shor15', module:'M6', nav:'Factoring 15', title:'Factoring 15',
  objective:'Factor fifteen through order finding, and show a choice of a for which the same procedure fails.',
  keywords:'worked example fifteen factoring order four gcd three five failure case fourteen minus one repeat choose another base',
  src:'L10 · worked order-finding example: N = 15', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Factoring and period finding'},
  {t:'title', text:'Factoring 15'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figShor15(),
      caption:'Every number in the run, in order. The only step a laptop cannot do at scale is the order, and at this size a laptop can do that too.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'What a small demonstration shows', html:'Hardware runs on fifteen almost always simplify the circuit using the known answer. They show that the pieces fit, not what a large number would cost.'}]}
  ], right:[
    {t:'eq', key:true, label:'Fifteen, base two', tex:'\\begin{aligned} 2^{k} \\bmod 15 &: \\ 1,\\,2,\\,4,\\,8,\\,1 \\;\\Longrightarrow\\; r = 4 \\\\ \\gcd(3,15) &= 3, \\qquad \\gcd(5,15) = 5 \\end{aligned}',
      note:'$\\gcd(2,15) = 1$, so no factor falls out early. The order is even and $2^{2} = 4$ is not $-1\\equiv14$, so both divisors are proper, and $3\\times5 = 15$ checks the answer in one line.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'a = 14: \\quad 14^{2} \\equiv 1,\\ r = 2, \\quad 14 \\equiv -1 \\;\\Longrightarrow\\; \\gcd(13,15) = 1,\\ \\gcd(15,15) = 15',
        note:'Both divisors are useless. Of the eight bases coprime to fifteen, two fail: $1$, whose order is the odd number $1$, and $14$. A failed base costs one more run.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$N = 15$ and the base $a = 11$.<div class="nsep"></div>What happens?',
        ask:{key:'m6-shor15', choices:['$r = 2$, and the factors $5$ and $3$','$r = 2$, and both divisors are trivial','$r = 4$, and the factors $3$ and $5$'], answer:0,
          why:'$11^{2} = 121 = 8\\times15+1$, so $r = 2$, and $11 \\not\\equiv -1$. Then $\\gcd(10,15) = 5$ and $\\gcd(12,15) = 3$.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.7.3 -- */
{ id:'m6-rsa', module:'M6', nav:'RSA and Post-Quantum Cryptography', title:'RSA and Post-Quantum Cryptography',
  objective:'Say which cryptographic systems a large fault-tolerant machine would break and why migration cannot wait for one.',
  keywords:'rsa public key discrete logarithm broken symmetric aes hash grover square root post quantum migration harvest now decrypt later',
  src:'L10 · RSA and the scope of the quantum threat', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Factoring and period finding'},
  {t:'title', text:'RSA and Post-Quantum Cryptography'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figRSA(),
      caption:'What each family of schemes faces. The schedule is not set by when the machine arrives, because traffic recorded today can be opened later by whoever kept it.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'What "post-quantum" means', html:'A <b>classical</b> algorithm resting on a problem with no known efficient quantum attack; lattice schemes are the main family. It is not quantum cryptography, which distributes keys over physical channels.'}]}
  ], right:[
    {t:'eq', key:true, label:'When it matters', tex:'\\text{secret lifetime} + \\text{migration time} \\; > \\; \\text{time to a large machine}',
      note:'RSA rests on factoring; Diffie\u2013Hellman and elliptic curves rest on the discrete logarithm, which the same machinery solves. Symmetric ciphers and hashes face only Grover\u2019s square root. A doubled key restores the margin; for a hash, it is the output length that is doubled. None of this was ever a proof of security, and recorded traffic is at risk whenever the inequality holds.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'20 \\text{ years of secrecy, recorded today} \\;\\Longrightarrow\\; \\text{the data sets the deadline}',
        note:'Recording costs almost nothing, and the recording can be opened whenever a machine exists within those twenty years. Data that stops mattering next week is not at risk.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A secret must hold for $10$ years, replacing the key exchange takes $5$ years, and a large machine is assumed $12$ years away.<div class="nsep"></div>Is traffic sent before the migration ends at risk?',
        ask:{key:'m6-rsa', choices:['yes: $10 + 5 = 15 > 12$','no: $10 < 12$','no: migration ends before the machine'], answer:0,
          why:'Traffic sent in year $5$ must stay secret until year $15$, three years after the machine. Comparing the secret lifetime alone with the arrival date forgets the migration.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.7.4 -- */
{ id:'m6-shorclaim', module:'M6', nav:'The Shor Speedup', title:'The Shor Speedup',
  objective:'Write the factoring claim against the five components and say precisely what it does and does not assert.',
  keywords:'shor claim resource five components fault tolerance physical qubits number field sieve baseline no lower bound superpolynomial',
  src:'L10 · Shor\u2019s factoring algorithm', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Factoring and period finding'},
  {t:'title', text:'The Shor Speedup'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figShorClaim(),
      caption:'The claim against the five. The two in the error tone are usually left unstated, and they decide whether any of this happens on a real machine.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'What the result does say', html:'On an ideal fault-tolerant machine factoring takes polynomially many operations, where every known classical method takes subexponentially many. It is a statement about two algorithms, not about the problem.'}]}
  ], right:[
    {t:'eq', key:true, label:'The claim', tex:'\\text{polynomial in } L, \\ \\text{ against } \\ e^{c\\,L^{1/3}(\\log L)^{2/3}} \\text{ for the best known method}',
      note:'Two of the five components carry the weight. The <b>hardware model</b> is fault tolerant: about $L^{3}$ logical gates on logical qubits that are each a code block, and millions of physical qubits for a $2048$-bit modulus. The <b>baseline</b> is the number field sieve, subexponential, and no theorem says factoring is hard.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'1.7\\times10^{10} \\text{ gates} \\times 1\\,\\mu\\text{s} = 1.7\\times10^{4}\\,\\text{s} \\approx 4.8 \\text{ hours}',
        note:'Hours of running, with no parallelism, on millions of physical qubits. The sieve on the same modulus is beyond any assembled effort; which number is finite in practice depends on whether the machine exists.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The same $1.7\\times10^{10}$ logical gates, run at $10\\,\\mu\\text{s}$ each with no parallelism.<div class="nsep"></div>About how long does one run take?',
        ask:{key:'m6-shorclaim', choices:['about two days','about five hours','about half an hour'], answer:0,
          why:'$1.7\\times10^{10}\\times10^{-5}\\,\\text{s} = 1.7\\times10^{5}\\,\\text{s}$, about $47$ hours. The logical clock rate enters the running time directly.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 6.7.5 -- */
{ id:'m6-family', module:'M6', nav:'Period Finding and the Hidden Subgroup Problem', title:'Period Finding and the Hidden Subgroup Problem',
  objective:'Place order finding inside the family of problems the same mechanism solves, and say what is outside it.',
  keywords:'period finding hidden subgroup problem discrete logarithm family abelian structure grover outside quadratic limits of the method',
  src:'L10 · quantum Fourier transform', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 6 · Factoring and period finding'},
  {t:'title', text:'Period Finding and the Hidden Subgroup Problem'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figFamily(),
      caption:'Where factoring sits. The outer box is the general statement about hidden structure in a commutative group; the inner ones are cases with algorithms.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'The honest boundary', html:'Interference against a hidden period is superpolynomial and needs structure; amplitude amplification is quadratic and needs none. A large speedup on a problem with neither is a claim of something new.'}]}
  ], right:[
    {t:'eq', key:true, label:'Period finding', tex:'f(x + r) = f(x) \\ \\text{ for all } x, \\quad f \\text{ distinct within one period}',
      note:'Order finding used only that a function repeats, not that it multiplies. Superpose, evaluate, transform, measure, read the denominator: the same construction returns $r$ whenever $f$ repeats. Order finding is $f(x) = a^{x}\\bmod N$; the discrete logarithm is a case in two variables. Grover is outside, which is why its saving is only a square root.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'Q = 16,\\ r = 4: \\quad y \\in \\{0, 4, 8, 12\\}, \\ \\text{ each with } \\tfrac14',
        note:'When $r$ divides $Q$ the readings are exactly the multiples of $Q/r$, and a reading gives $y/Q = s/r$. For $f(x) = 2^{x}\\bmod 15$ this is the order four again.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A function with period $r = 8$, read on a counting register with $Q = 64$.<div class="nsep"></div>What can one run return?',
        ask:{key:'m6-family', choices:['a multiple of $8$, each of the eight with $\\tfrac18$','only $y = 8$','any $y$, each with $\\tfrac1{64}$'], answer:0,
          why:'$Q/r = 64/8 = 8$, so the readings are $0, 8, \\ldots, 56$, with $s$ uniform on $0,\\ldots,7$. Each gives $y/64 = s/8$.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m6-code-shor', module:'M6', nav:'Shor\u2019s Algorithm in Code', title:'Shor\u2019s Algorithm in Code',
  objective:'Factor fifteen end to end, meet the failure cases, and count the bases that work.',
  keywords:'code qiskit numpy program shor factoring gcd order failure cases bases',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 6 · Factoring and period finding'},
  {t:'title', text:'Shor\u2019s Algorithm in Code'},
  {t:'raw', html:()=>CODEBANK.page('m6-code-shor')}
]},

/* ---------------------------------------------------------------- 6.7.6 -- */
{ id:'m6-quick', module:'M6', nav:'Quick Check', title:'Quick Check',
  objective:'Check the module ideas with twelve short predictions.',
  keywords:'quick check predict query model phase kickback deutsch jozsa qft phase estimation order finding shor',
  budget:'A set of twelve prediction cards; the questions carry no figure.',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Quick check'},
  {t:'title', text:'Quick Check'},
  {t:'grid', cols:4, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Queries', html:'$500{\\times}1000$ vs $2{\\times}10^5{\\times}40$. Less work?',
      ask:{key:'m6-qc0', choices:['quantum','classical','equal'], answer:0,
        why:'$5{\\times}10^5$ vs $8{\\times}10^6$.'}}],
    [{t:'note', kind:'def', head:'Complexity', html:'$2^{L}$ steps, $L$-bit input. Growth?',
      ask:{key:'m6-qc1', choices:['exponential','polynomial','linear'], answer:0,
        why:'Grows in $L$.'}}],
    [{t:'note', kind:'def', head:'Kickback', html:'$|{+}{+}\\rangle$, target $|{-}\\rangle$, $f=x_1$ OR $x_0$. Terms signed?',
      ask:{key:'m6-qc2', choices:['$3$','$1$','$4$'], answer:0,
        why:'$f=1$ on $01,10,11$.'}}],
    [{t:'note', kind:'def', head:'Eigen-kickback', html:'$U=S$, control $|{+}\\rangle$, target $|1\\rangle$. Control $|1\\rangle$ gains?',
      ask:{key:'m6-qc3', choices:['$i$','$-1$','unchanged'], answer:0,
        why:'$S|1\\rangle=i|1\\rangle$.'}}],
    [{t:'note', kind:'def', head:'Cancellation', html:'$n=3$, $f=1$ on $000,010$. Find $p(000)$.',
      ask:{key:'m6-qc4', choices:['$\\tfrac14$','$\\tfrac{1}{16}$','$0$'], answer:0,
        why:'Mean sign $\\tfrac{6-2}{8}=\\tfrac12$, squared.'}}],
    [{t:'note', kind:'def', head:'No kickback', html:'$f(x)=x$, target $|{+}\\rangle$, not $|{-}\\rangle$. Reads:',
      ask:{key:'m6-qc5', choices:['$0$ always','$1$ always','a coin'], answer:0,
        why:'No phase kicked back.'}}],
    [{t:'note', kind:'def', head:'DJ string', html:'$n=3$, $f(x)=x_1$. String printed?',
      ask:{key:'m6-qc6', choices:['$010$','$000$','$100$'], answer:0,
        why:'Only bit $x_1$ matters.'}}],
    [{t:'note', kind:'def', head:'DJ bound', html:'Wrong once in $10^{4}$. Queries needed?',
      ask:{key:'m6-qc7', choices:['$15$','$14$','$10^{4}$'], answer:0,
        why:'$2^{-(k-1)}\\le\\varepsilon$.'}}],
    [{t:'note', kind:'def', head:'The QFT', html:'$Q=8$, input $|2\\rangle$. Modulus at $|3\\rangle$?',
      ask:{key:'m6-qc8', choices:['$\\tfrac{1}{\\sqrt8}$','$\\tfrac12$','$0$'], answer:0,
        why:'Modulus $1/\\sqrt Q$.'}}],
    [{t:'note', kind:'def', head:'QFT circuit', html:'$n=5$, swaps aside. Gates needed?',
      ask:{key:'m6-qc9', choices:['$15$','$10$','$21$'], answer:0,
        why:'$5{+}4{+}3{+}2{+}1$.'}}],
    [{t:'note', kind:'def', head:'QPE', html:'$t=4$, $\\varphi=3/16$. Certain reading?',
      ask:{key:'m6-qc10', choices:['$y=3$','$y=16$','$y=4$'], answer:0,
        why:'$\\varphi\\cdot2^{t}=3$.'}}],
    [{t:'note', kind:'def', head:'Order', html:'$N=21$, $a=4$. Find the order.',
      ask:{key:'m6-qc11', choices:['$3$','$6$','$2$'], answer:0,
        why:'$4^{3}\\equiv1$.'}}]
  ]}
]},

/* ---------------------------------------------------------------- 6.8.1 -- */
{ id:'m6-synth', module:'M6', nav:'Summary', title:'Summary',
  objective:'Collect what this chapter added and the errors it exists to prevent.',
  keywords:'summary module 6 review kickback interference deutsch jozsa fourier transform phase estimation order finding shor resource claim',
  steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Summary'},
  {t:'title', text:'Summary'},
  {t:'fig', frame:true, svg:()=>figLadder(),
    caption:'The chapter as one ladder. Every algorithm in it is these four steps with a different question written into the first one.'},
  {t:'grid', cols:4, gap:'20px', items:[
    [{t:'card', head:'The mechanism', items:[
      {t:'small', html:'$U_{f}|x\\rangle|{-}\\rangle = (-1)^{f(x)}|x\\rangle|{-}\\rangle$. The superposition is free; the interference is the algorithm.'}]}],
    [{t:'card', head:'Deutsch\u2013Jozsa', items:[
      {t:'small', html:'The amplitude of $0^{n}$ is $2^{-n}\\sum_{x}(-1)^{f(x)}$: $\\pm1$ constant, exactly $0$ balanced. One query against $2^{n-1}+1$ exact, or $21$ randomised for an error below $10^{-6}$.'}]}],
    [{t:'card', head:'Transform and estimate', items:[
      {t:'small', html:'$F_{Q}|x\\rangle = Q^{-1/2}\\sum_{k}e^{2\\pi ixk/Q}|k\\rangle$, in $\\tfrac12 n(n+1)$ gates, returning one index. Estimation costs $2^{t}-1$ uses of $U$.'}]}],
    [{t:'card', head:'Order finding', items:[
      {t:'small', html:'$U_{a}|y\\rangle=|ay \\bmod N\\rangle$ has eigenphases $s/r$. Continued fractions give $r$; $\\gcd(a^{r/2}\\pm1,N)$ gives the factors.'}]}]
  ]},
  {t:'reveal', at:1, items:[
    {t:'grid', cols:2, gap:'24px', items:[
      [{t:'note', kind:'ok', head:'Five lines to be able to write without looking', html:'$U_{f}|x\\rangle|{-}\\rangle=(-1)^{f(x)}|x\\rangle|{-}\\rangle$ &nbsp;·&nbsp; $a_{0^{n}}=2^{-n}\\sum_{x}(-1)^{f(x)}$ &nbsp;·&nbsp; $F_{Q}|x\\rangle=Q^{-1/2}\\sum_{k}e^{2\\pi ixk/Q}|k\\rangle$ &nbsp;·&nbsp; $U_{a}|u_{s}\\rangle=e^{2\\pi is/r}|u_{s}\\rangle$ &nbsp;·&nbsp; $\\gcd(a^{r/2}\\pm1,N)$.'}],
      [{t:'note', kind:'warn', head:'Four errors that cost a whole question', html:'Calling a query count a runtime. Quoting the Deutsch\u2013Jozsa separation without the words "exact" and "promised". Saying the Fourier transform returns the spectrum. And treating the classical work around order finding as the expensive part.'}]
    ]}
  ]},
  {t:'reveal', at:2, items:[
    {t:'note', kind:'def', head:'Where this leaves the three sentences of chapter 0', html:'The readout is small, so every algorithm here made everything else cancel first. A relative phase is everything, and kickback is what writes the answer as one. And a resource claim names five things: Deutsch\u2013Jozsa is a promise problem, Grover is quadratic, Shor is a gap against one classical algorithm.'}
  ]}
]},

/* Four optional projects for students who want to try the module on their own
   computer. They carry no grade and no code beyond what the reader writes:
   each card gives an aim, what it practises, a few steps and what to look
   for. The briefs state no numerical answer, so they need no line in
   verify/. Every one of them is doable with NumPy alone; Qiskit is optional
   where a project mentions it. */
{ id:'m6-projects', module:'M6', nav:'Projects to Try', title:'Projects to Try', dark:true,
  objective:'Offer four optional projects that build this chapter\u2019s algorithms in NumPy and run them on real questions.',
  keywords:'projects numpy qiskit deutsch jozsa fourier transform phase estimation order finding rsa factoring',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 \u00b7 Projects'},
  {t:'title', text:'Projects to Try'},
  {t:'raw', html:()=>PROJECTS.deck('m6', [
    {title:'Build Deutsch\u2013Jozsa and break the promise', glyph:G6.signs,
     aim:'Implement the Deutsch\u2013Jozsa circuit as a matrix computation and watch what happens when the input function is neither constant nor balanced.',
     learn:['The oracle as a diagonal sign matrix, built from the truth table of $f$.',
            'The mean of the signs as the amplitude of $0^{n}$.',
            'Why the promise, and not the circuit, is what guarantees a clean answer.'],
     steps:['Write a function that takes a truth table for $f:\\{0,1\\}^{n}\\to\\{0,1\\}$ and returns the diagonal matrix $\\mathrm{diag}((-1)^{f(x)})$.',
            'Apply $H^{\\otimes n}$, then the diagonal, then $H^{\\otimes n}$ again to the state $|0^{n}\\rangle$, and read off the probability of $0^{n}$.',
            'Test every constant and every balanced $f$ on $n=3$, then build a few functions that are neither: for example $f(x)=1$ on three of the eight inputs.',
            'Plot the probability of reading $0^{n}$ against the number of inputs where $f(x)=1$, for $n=3$.'],
     look:'The constant and balanced cases land exactly on $1$ and $0$. Every other count lands strictly between them: the circuit still runs, but the reading no longer proves anything, because the promise is what the proof depends on and not the circuit.'},
    {title:'Read a period out of nothing but samples', glyph:G6.wheel,
     aim:'Build the quantum Fourier transform as a matrix, apply it to a state that repeats, and recover the period from where the amplitude lands.',
     learn:['The QFT matrix $F_{Q}$, entry by entry, from its definition.',
            'How a period in the input becomes a spacing in the output.',
            'The gap between one sample of the output and a full measurement of the state.'],
     steps:['Build $F_{Q}$ for $Q=16$ directly from $F_{jk}=e^{2\\pi ijk/Q}/\\sqrt{Q}$, and check it is unitary: $F_{Q}^{\\dagger}F_{Q}=I$ to machine precision.',
            'Make an input state that is an equal mix of $|x\\rangle$ and $|x+p\\rangle$ for a period $p$ that divides $Q$, apply $F_{Q}$, and print $|amplitude|^2$ at every output index.',
            'Confirm the nonzero outputs sit only on multiples of $Q/p$, for $p=2,4,8$.',
            'Simulate $200$ single-shot measurements of the transformed state and estimate $p$ from the sampled indices alone.'],
     look:'The exact calculation gives a clean comb of nonzero probabilities; the simulated measurements only ever return one index at a time and a period has to be inferred from many of them. That gap is what a real run of phase estimation looks like from the inside.'},
    {title:'Estimate a phase and watch the error shrink', glyph:G6.order,
     aim:'Simulate phase estimation on a phase you choose, and check the two guaranteed floors against a phase that does not fit the register.',
     learn:['The phase-estimation amplitude as a geometric sum, computed term by term.',
            'The two guaranteed floors, $4/\\pi^{2}$ and $8/\\pi^{2}$, checked rather than assumed.',
            'How many extra counting qubits it takes to halve a failure probability.'],
     steps:['Write a function that returns the exact probability $P(y)$ for any phase $\\varphi$ and register size $t$, by summing the $2^{t}$ terms of the amplitude directly (no closed form).',
            'Pick a $\\varphi$ that is not a $t$-bit fraction for any small $t$, for example $\\varphi=1/3$, and plot $P(y)$ for $t=3,\\,4,\\,5,\\,6$.',
            'At each $t$, record the probability of the single nearest outcome and of the two nearest together, and confirm both stay above $4/\\pi^{2}$ and $8/\\pi^{2}$.',
            'Find, by trying values of $t$, the smallest register that reads three correct bits of $1/3$ with failure below $1\\%$, and compare it with the formula in the scene.'],
     look:'The peak sharpens as $t$ grows, but the two floors never move: they hold at every $t$, for every $\\varphi$. Extra qubits buy a finer answer, and the qubits beyond $n$ buy confidence in the $n$-bit answer, but the floor on the single nearest reading never rises \u2014 that distinction is the whole content of this chapter\u2019s "not an answer" warning.'},
    {title:'Factor fifteen with your own arithmetic', glyph:G6.factor,
     aim:'Run Shor\u2019s classical shell around a simulated order-finding step, end to end, on the one number small enough to check by hand.',
     learn:['The order of $a$ modulo $N$, found here classically, standing in for the quantum step.',
            'The two checks that turn an order into a factor: $r$ even, and $a^{r/2}\\not\\equiv-1$.',
            'Why the repetition around a single quantum step is what actually gets programmed.'],
     steps:['Write a classical `order(a, N)` function that returns the smallest $r$ with $a^{r}\\equiv1\\pmod N$, by direct search \u2014 this stands in for the phase-estimation step Laboratory K3 draws.',
            'For $N=15$, loop over every $a$ coprime to $15$, compute $r$, and apply the two checks; record which bases succeed and which do not.',
            'Extract the factors from a successful base with $\\gcd(a^{r/2}-1,\\,N)$ and $\\gcd(a^{r/2}+1,\\,N)$, and confirm both are nontrivial divisors of $15$.',
            'Repeat the whole loop for $N=21$ and for $N=35$, and tabulate the fraction of bases that succeed on the first try for each $N$.'],
     look:'Some bases fail outright (an odd order, or $a^{r/2}\\equiv-1$) and the shell simply tries another; none of that repetition is quantum. Qiskit\u2019s `qiskit.circuit.library` has a `QFT` gate if you want to replace the classical order-finding step with a real phase-estimation circuit on a small $U_a$ and compare.'}
  ])}
]},

/* ---------------------------------------------------------------- 6.8.2 -- */
{ id:'m6-shapes', module:'M6', nav:'Question Types', title:'Question Types',
  objective:'Name the recurring question types of chapter 6 and the method each is answered by.',
  keywords:'question types taxonomy shapes method examination practice kickback interference fourier phase estimation order finding claim',
  steps:1, blocks:[
  {t:'eyebrow', text:'Module 6 · Summary and practice'},
  {t:'title', text:'Question Types'},
  {t:'small', html:'Six shapes keep coming back, and a seventh — a <b>full-length question</b> — puts three to five of them in one statement, usually as one algorithm followed from its circuit to a probability and then to an honest cost. Name the shape before starting; the method for each is fixed.'},
  {t:'grid', cols:3, gap:'22px', items:[
    [{t:'drilltypes', module:'M6', from:0, to:2}],
    [{t:'drilltypes', module:'M6', from:2, to:4}],
    [{t:'drilltypes', module:'M6', from:4, to:6}]
  ]},
  {t:'reveal', at:1, items:[
    {t:'note', kind:'ok', head:'The check that catches most of it', html:'Probabilities add to one, an amplitude of a balanced function averages to exactly zero, a phase-estimation distribution puts at least $8/\\pi^{2}$ on the two nearest outcomes, a candidate order is confirmed by one modular exponentiation, and a query count is never quoted as a time. Five one-line tests, and between them they catch nearly every slip this chapter can produce.'}
  ]}
]},

M6_REAL_FORKS, M6_REAL_GEARS, M6_REAL_DATACENTRE

];

window.SCENES_M6 = SC;
})();
