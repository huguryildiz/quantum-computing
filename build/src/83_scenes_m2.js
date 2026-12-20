/* ==========================================================================
   Module 2 — States, measurement and dynamics.

   Chapter 1 built the language. This chapter says what the objects in it are
   for: which operator a laboratory instrument corresponds to, how an amplitude
   becomes a probability, what the state is after a reading has been taken, and
   why the evolution of a closed system is the exponential of -it times a
   Hermitian operator.

   Four things in here are the ones students get wrong, and each has a scene of
   its own. An expectation value is an average over repetitions and is very
   often not a value the instrument can return at all. Choosing a measurement
   basis is choosing a different experiment, not a change of coordinates. Two
   observables that do not commute share no eigenbasis, so not every state can be
   sharp for both, and that
   is a statement about the state rather than about the clumsiness of the
   apparatus. And a histogram of counts is an estimate with an error bar on it,
   never the distribution itself.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const R2 = Math.SQRT1_2;

/* ---------------------------------------------------------------- figures --
   Each is a function, so the palette is the one in force when it is drawn. */

/* A box diagram has no axes to stretch, so when a slide grows its figure into
   the spare height of the column, the diagram keeps its size and is centred in
   the taller frame. Chapter 1's helper, plus one case: a `line` is a path
   that starts with an absolute move and continues in relative steps, so
   shifting that first point shifts the whole wire. */
function growBlocks(spec){
  const h1 = P.hOverride;
  if(!h1 || h1 <= spec.h) return P.blocks(spec);
  const dy = (h1 - spec.h) / 2;
  const items = spec.items.map(it => {
    const o = Object.assign({}, it);
    ['y','y1','y2'].forEach(k => { if(o[k] != null) o[k] += dy; });
    if(o.t === 'line' && o.d) o.d = o.d.replace(/^M\s*([-\d.]+),([-\d.]+)/, (m,x,y) => `M${x},${+y + dy}`);
    return o;
  });
  return P.blocks({w:spec.w, h:h1, items:items});
}

/* ---- the navy opening ----------------------------------------------------
   The page under this figure is navy, so the axes take that page's ink and
   the traces the dark-page tints. A qubit driven on resonance from |0>,
   H = (Omega/2) X: evolution moves the probabilities smoothly, and each one
   is what a reading at that moment would return. */
const NAVY = {axis:'rgba(239,231,216,.34)', tick:'#9EACB9', name:'#E6E2D9'};
function figOpening(){
  const a = P.Axes({w:520, h:330, xr:[0,4*Math.PI], yr:[0,1.22], grid:false, chrome:NAVY,
    xlabel:'\\Omega t', xpi:Math.PI, yticksOverride:[0,0.5,1], pad:{l:44,r:26,t:24,b:40}});
  // the |0> population: what a reading returns as 0
  a.curve(t=>Math.cos(t/2)**2, {color:'#4FBECE', width:2.4, n:900, anim:{delay:0, sweep:'#D9F3F7'}});
  // the |1> population: what a reading returns as 1
  a.curve(t=>Math.sin(t/2)**2, {color:'#82C27B', width:2.2, n:900, anim:{delay:.4, sweep:'#E4F4E1'}});
  a.note(2*Math.PI, 1.1, 'p(0)', {fs:15, color:'#4FBECE', anchor:'middle', tex:true});
  a.note(Math.PI, 1.1, 'p(1)', {fs:15, color:'#82C27B', anchor:'middle', tex:true});
  return a.svg();
}

/* What one shot is. The circuit returns one string, and the amplitudes decide
   only how often each string comes back. */
function figShot(){
  const big = P.labelScale()>1;
  return growBlocks({w:700,h:206,items:[
    {t:'box',x:30,y:52,w:150,h:60,label:'|\\psi\\rangle',tex:true,fs:17},
    {t:'arrow',x1:180,y1:82,x2:280,y2:82},
    {t:'box',x:280,y:52,w:150,h:60,label:'measure',fs:14},
    {t:'arrow',x1:430,y1:60,x2:530,y2:36},
    {t:'arrow',x1:430,y1:104,x2:530,y2:128},
    {t:'box',x:530,y:12,w:130,h:48,label:'0',fs:16,color:C.out},
    {t:'box',x:530,y:104,w:130,h:48,label:'1',fs:16,color:C.err},
    {t:'text',x:595,y:big?88:82,label:'p=|\\langle 0|\\psi\\rangle|^{2}',tex:true,fs:13},
    {t:'text',x:595,y:big?186:180,label:'p=|\\langle 1|\\psi\\rangle|^{2}',tex:true,fs:13},
    {t:'text',x:230,y:192,label:'one shot returns one of them, and nothing else',fs:12}
  ]});
}

/* One state, three measurements. The bars are computed from the state, so the
   figure cannot disagree with the arithmetic beside it. */
function figThreeBases(){
  const th = Math.PI/3, ph = 0;
  const c = Math.cos(th/2), s = Math.sin(th/2);
  const rx = Math.sin(th)*Math.cos(ph), ry = Math.sin(th)*Math.sin(ph), rz = Math.cos(th);
  const a = P.Axes({w:560,h:250,xr:[0,6.5],yr:[0,1.12],
    ylabel:'\\text{probability}', pad:{l:60,r:24,t:26,b:56},
    xticksOverride:[], ytarget:4});
  /* The bars start at 0.7 so the vertical axis sits clear of the first one. */
  const bar=(k,v,f,l)=>{ const n = k + 0.7; a.rect(n-0.26,0,n+0.26,v,{fill:f});
    a.poly([[n-0.26,v],[n+0.26,v]],{color:l,width:2.4}); };
  bar(0,(1+rz)/2,C.dec.in,C.in);   bar(1,(1-rz)/2,C.dec.in,C.in);
  bar(2,(1+rx)/2,C.dec.mid,C.mid); bar(3,(1-rx)/2,C.dec.mid,C.mid);
  bar(4,(1+ry)/2,C.dec.out,C.out); bar(5,(1-ry)/2,C.dec.out,C.out);
  [['0',0],['1',1]].forEach(([t,k])=>a.note(k+0.7,0,t,{fs:12.5,color:C.muted,anchor:'middle',dy:26}));
  [['+',2],['-',3]].forEach(([t,k])=>a.note(k+0.7,0,t,{fs:12.5,color:C.muted,anchor:'middle',dy:26}));
  a.note(4.7,0,'+i',{fs:12.5,color:C.muted,anchor:'middle',dy:26});
  a.note(5.7,0,'-i',{fs:12.5,color:C.muted,anchor:'middle',dy:26});
  a.note(1.2,0,'Z',{fs:14,color:C.in,anchor:'middle',dy:48,tex:true});
  a.note(3.2,0,'X',{fs:14,color:C.mid,anchor:'middle',dy:48,tex:true});
  a.note(5.2,0,'Y',{fs:14,color:C.out,anchor:'middle',dy:48,tex:true});
  return a.svg();
}

/* Two states at an angle, and the one measurement direction that separates
   them best. Isotropic, because the angle between them is the whole quantity. */
function figDistinguish(){
  /* 372 px over an x span of 2.60 and 216 px over a y span of 1.51: both
     143 px to the unit, so the drawn angle is the angle. */
  const a = P.Axes({w:430,h:274,xr:[-1.30,1.30],yr:[-0.31,1.20],
    pad:{l:32,r:26,t:26,b:32}, xticksOverride:[], yticksOverride:[],
    grid:false, zeroAxes:true, arrows:false});
  const ring=[]; for(let i=0;i<=120;i++){ const t=Math.PI*i/120; ring.push([Math.cos(t),Math.sin(t)]); }
  a.poly(ring,{color:C.grid,width:1.2});
  const A = 0.35, B = 1.15;
  a.poly([[0,0],[Math.cos(A),Math.sin(A)]],{color:C.in,width:2.6});
  a.point(Math.cos(A),Math.sin(A),{color:C.in,r:6});
  a.note(Math.cos(A),Math.sin(A),'|a\\rangle',{fs:14,color:C.in,dx:12,dy:-8,tex:true});
  a.poly([[0,0],[Math.cos(B),Math.sin(B)]],{color:C.mid,width:2.6});
  a.point(Math.cos(B),Math.sin(B),{color:C.mid,r:6});
  a.note(Math.cos(B),Math.sin(B),'|b\\rangle',{fs:14,color:C.mid,dx:10,dy:-8,tex:true});
  const arc=[]; for(let i=0;i<=40;i++){ const t=A+(B-A)*i/40; arc.push([0.34*Math.cos(t),0.34*Math.sin(t)]); }
  a.poly(arc,{color:C.h,width:1.8});
  a.note(0.36,0.24,'\\theta',{fs:14,color:C.h,tex:true});
  return a.svg();
}

/* An observable, taken apart into the numbers it can return and the projectors
   that decide how often. */
function figObservable(){
  return growBlocks({w:700,h:170,items:[
    {t:'box',x:30,y:50,w:120,h:56,label:'A',tex:true,fs:17},
    {t:'arrow',x1:150,y1:78,x2:250,y2:78},
    {t:'box',x:250,y:16,w:180,h:50,label:'\\lambda_{1},\\,P_{1}',tex:true,fs:15},
    {t:'box',x:250,y:90,w:180,h:50,label:'\\lambda_{2},\\,P_{2}',tex:true,fs:15},
    {t:'arrow',x1:430,y1:41,x2:520,y2:41},
    {t:'arrow',x1:430,y1:115,x2:520,y2:115},
    {t:'text',x:530,y:46,anchor:'start',label:'p_{1}=\\langle\\psi|P_{1}|\\psi\\rangle',tex:true,fs:13},
    {t:'text',x:530,y:120,anchor:'start',label:'p_{2}=\\langle\\psi|P_{2}|\\psi\\rangle',tex:true,fs:13},
    {t:'text',x:200,y:34,label:'diagonalise',fs:12}
  ]});
}

/* The outcomes of an observable as a distribution on the real line, with the
   mean marked. The mean sits between the two outcomes and is not one of them,
   which is the point. */
function figExpectation(){
  const p0 = 0.7;
  const a = P.Axes({w:540,h:250,xr:[-1.6,1.6],yr:[0,0.95],
    xlabel:'\\text{outcome}', ylabel:'\\text{probability}',
    pad:{l:62,r:24,t:26,b:46}, xtarget:4, ytarget:4});
  a.stem([[-1,1-p0],[1,p0]],{color:C.in,r:6});
  const mean = p0 - (1-p0);
  a.vline(mean,{color:C.err,width:1.8,dash:'4 4'});
  a.note(mean,0.86,'\\langle A\\rangle',{fs:14,color:C.err,dx:8,tex:true});
  return a.svg();
}

/* The mean and the spread of Z over a family of states. Where the state is an
   eigenstate the spread is zero and the mean is the eigenvalue; between them
   the mean is a number no instrument ever returns. */
function figVariance(){
  const big = P.labelScale()>1;
  const a = P.Axes({w:560,h:250,xr:[0,Math.PI],yr:[-1.15,1.15],
    xlabel:'\\theta', ylabel:'\\text{value}', xnameRight:big?24:8,
    pad:{l:60,r:big?40:24,t:26,b:46}, xtarget:4, ytarget:5});
  a.curve(t => Math.cos(t), {color:C.in, width:2.4});
  a.curve(t => Math.abs(Math.sin(t)), {color:C.err, width:2.2, dash:'5 4'});
  a.note(0.30,-0.72,'\\langle Z\\rangle',{fs:13.5,color:C.in,tex:true});
  a.note(1.20,1.02,'\\Delta Z',{fs:13.5,color:C.err,tex:true});
  return a.svg();
}

/* Three measurements in a row, on a qubit that starts in a definite Z state.
   The third disagrees with the first, and no noise was added anywhere. */
function figSequence(){
  return growBlocks({w:740,h:200,items:[
    /* The wire stops at each box, so it never runs through a label. */
    {t:'line',d:'M30,80 h80'}, {t:'line',d:'M186,80 h134'},
    {t:'line',d:'M396,80 h134'}, {t:'line',d:'M606,80 h84'},
    {t:'box',x:110,y:52,w:76,h:56,label:'Z',tex:true,fs:16},
    {t:'box',x:320,y:52,w:76,h:56,label:'X',tex:true,fs:16},
    {t:'box',x:530,y:52,w:76,h:56,label:'Z',tex:true,fs:16},
    {t:'text',x:60,y:64,label:'|0\\rangle',tex:true,fs:15},
    {t:'text',x:148,y:140,label:'0 always',fs:12},
    {t:'text',x:358,y:140,label:'each half the time',fs:12},
    {t:'text',x:568,y:140,label:'each half the time',fs:12},
    {t:'text',x:370,y:180,label:'the first reading has been destroyed by the second measurement',fs:12}
  ]});
}

/* The Robertson bound and the product it bounds, over a family of states. The
   two touch where the bound is tight and nowhere else. */
function figUncertainty(){
  const ph = Math.PI/4, cp = Math.cos(ph), sp = Math.sin(ph);
  const a = P.Axes({w:560,h:250,xr:[0,Math.PI],yr:[0,1.15],
    xlabel:'\\theta', ylabel:'\\text{value}',
    pad:{l:60,r:24,t:26,b:46}, xtarget:4, ytarget:4});
  a.curve(t => Math.sqrt(1 - (Math.sin(t)*cp)**2) * Math.abs(Math.sin(t)),
    {color:C.in, width:2.4});
  a.curve(t => Math.abs(Math.sin(t)*sp), {color:C.err, width:2.2, dash:'5 4'});
  a.note(0.34,0.74,'\\Delta X\\,\\Delta Z',{fs:13,color:C.in,tex:true});
  a.note(1.95,0.26,'\\tfrac12|\\langle[X,Z]\\rangle|',{fs:13,color:C.err,dy:28*(P.labelScale()-1),tex:true});
  return a.svg();
}

/* The three measurement directions of one qubit, drawn as three axes. It is
   not the Bloch sphere yet — that is chapter 4 — but it is where the picture
   comes from. */
function figAxes(){
  /* 340 px over an x span of 2.72 and 200 px over a y span of 1.60: both
     125 px to the unit, so the circle is round. */
  const a = P.Axes({w:400,h:260,xr:[-1.36,1.36],yr:[-0.80,0.80],
    pad:{l:30,r:30,t:30,b:30}, xticksOverride:[], yticksOverride:[],
    grid:false, zeroAxes:false, arrows:false});
  const eq=[]; for(let i=0;i<=160;i++){ const t=2*Math.PI*i/160; eq.push([Math.cos(t),0.36*Math.sin(t)]); }
  a.poly(eq,{color:C.grid,width:1.3});
  const AX = [[[1,0],'X',C.mid],[[-0.56,-0.30],'Y',C.out],[[0,0.72],'Z',C.in]];
  AX.forEach(([v,t,col])=>{
    a.poly([[0,0],v],{color:col,width:2.4});
    a.point(v[0],v[1],{color:col,r:5});
    a.note(v[0],v[1],t,{fs:14,color:col,dx:v[0]>=0?10:-24,dy:v[1]>0?-8:20,tex:true});
  });
  a.point(0,0,{color:C.ink,r:4});
  return a.svg();
}

/* The cyclic product rule, drawn as the cycle it is. */
function figCycle(){
  /* 460 px over an x span of 4.98 and 240 px over a y span of 2.60: both
     92.3 px to the unit, so the triangle is equilateral on the page. The frame
     is wider than the triangle needs, and the rule goes in the space. */
  const a = P.Axes({w:520,h:300,xr:[-2.49,2.49],yr:[-1.30,1.30],
    pad:{l:30,r:30,t:30,b:30}, xticksOverride:[], yticksOverride:[],
    grid:false, zeroAxes:false, arrows:false});
  const N = [[0,0.95,'X',C.mid],[0.82,-0.48,'Y',C.out],[-0.82,-0.48,'Z',C.in]];
  for(let k=0;k<3;k++){
    const p = N[k], q = N[(k+1)%3];
    const dx = q[0]-p[0], dy = q[1]-p[1], L = Math.hypot(dx,dy);
    const ux = dx/L, uy = dy/L;
    a.poly([[p[0]+0.26*ux, p[1]+0.26*uy],[q[0]-0.30*ux, q[1]-0.30*uy]],
      {color:C.h, width:2.0});
    a.point(q[0]-0.30*ux, q[1]-0.30*uy, {color:C.h, r:4});
  }
  N.forEach(([x,y,t,col])=>{ a.point(x,y,{color:col,r:16});
    /* A plain italic letter with a hairline halo (`haloW:0` falls back to the default): a TeX label's halo is drawn in the
       page colour, which is the colour of the letter here, and blurs it. */
    a.note(x,y,t,{fs:15,color:C.plate,anchor:'middle',dy:5,italic:true,haloW:0.01}); });
  a.note(-2.40,0.34,'\\sigma_{i}\\sigma_{j}=+i\\sigma_{k}',{fs:14,color:C.h,tex:true});
  a.note(-2.40,0.02,'with the arrow',{fs:12,color:C.muted});
  a.note(1.16,0.34,'\\sigma_{j}\\sigma_{i}=-i\\sigma_{k}',{fs:14,color:C.h,tex:true});
  a.note(1.16,0.02,'against it',{fs:12,color:C.muted});
  return a.svg();
}

/* The probability of the plus outcome, against the angle between the direction
   the instrument is aimed along and the state's own vector. Drawn from
   (1 + cos alpha)/2 and nothing else. */
function figNdotR(){
  const a = P.Axes({w:560,h:250,xr:[0,Math.PI],yr:[0,1.12],
    xlabel:'\\alpha', ylabel:'p(+)',
    pad:{l:60,r:24,t:26,b:46}, xtarget:4, ytarget:4});
  a.curve(t => (1+Math.cos(t))/2, {color:C.in, width:2.4});
  a.point(0,1,{color:C.out,r:6});
  a.point(Math.PI/2,0.5,{color:C.h,r:6});
  a.point(Math.PI,0,{color:C.err,r:6});
  return a.svg();
}

/* A superposition of two energy eigenstates, watched in the computational
   basis. Every component is stationary and the sum is not. */
function figBeat(){
  const a = P.Axes({w:560,h:250,xr:[0,4*Math.PI],yr:[0,1.12],
    xlabel:'\\omega t', ylabel:'P(+)',
    pad:{l:60,r:24,t:26,b:46}, xtarget:5, ytarget:4});
  a.curve(t => Math.cos(t/2)**2, {color:C.in, width:2.4});
  a.hline(0.5,{color:C.muted, width:1.2, dash:'4 4'});
  return a.svg();
}

/* The axis a drive turns the qubit about, as the detuning is changed. On
   resonance it lies in the equator; far off it lies along z and the drive does
   almost nothing. */
function figDrive(){
  /* 340 px over an x span of 2.72 and 200 px over a y span of 1.60. */
  const a = P.Axes({w:400,h:260,xr:[-0.35,2.37],yr:[-0.30,1.30],
    pad:{l:30,r:30,t:30,b:30}, xticksOverride:[], yticksOverride:[],
    grid:false, zeroAxes:true, arrows:true});
  [[1,0,'\\Omega_{x}',C.mid],[0,1,'\\Delta',C.in]].forEach(([x,y,t,col])=>{
    a.poly([[0,0],[x,y]],{color:C.grid,width:1.4,dash:'4 4'});
    a.note(x,y,t,{fs:13,color:col,dx:x>0?8:10,dy:y>0?-6:22,tex:true});
  });
  [4,1,0.5,0].forEach((d,i)=>{
    const ang = Math.atan(d);
    const col = [C.err,C.h,C.out,C.mid][i];
    a.poly([[0,0],[Math.cos(ang)*1.05, Math.sin(ang)*1.05]],{color:col,width:2.4});
    a.point(Math.cos(ang)*1.05, Math.sin(ang)*1.05,{color:col,r:5});
  });
  a.note(1.12,0.10,'\\text{on resonance}',{fs:12,color:C.mid,tex:true});
  a.note(0.34,1.16,'\\text{far detuned}',{fs:12,color:C.err,tex:true});
  return a.svg();
}

/* The standard error of a probability estimate, against the number of shots.
   Both axes are decades, because the interesting range is four of them. */
function figShots(){
  const a = P.Axes({w:560,h:250,xr:[1,7],yr:[-4,-0.5],
    xlabel:'\\log_{10} N', ylabel:'\\log_{10}\\mathrm{SE}',
    pad:{l:64,r:24,t:26,b:46}, xtarget:5, ytarget:4});
  a.curve(k => Math.log10(0.5) - k/2, {color:C.err, width:2.4});
  a.curve(k => Math.log10(Math.sqrt(0.1*0.9)) - k/2, {color:C.in, width:2.2, dash:'5 4'});
  a.note(2.6, Math.log10(0.5)-1.3, 'p=\\tfrac12',{fs:13,color:C.err,dy:-12,tex:true});
  a.note(4.6, Math.log10(Math.sqrt(0.09))-2.3, 'p=0.1',{fs:13,color:C.in,dy:40,tex:true});
  return a.svg();
}

/* What the chapter licenses, in the order a run uses it. */
function figLoop(){
  const big = P.labelScale()>1;
  return P.blocks({w:740,h:150,items:[
    {t:'box',x:24,y:44,w:150,h:60,label:'prepare',fs:14},
    {t:'arrow',x1:174,y1:74,x2:222,y2:74},
    {t:'box',x:222,y:44,w:150,h:60,label:'evolve',fs:14},
    {t:'arrow',x1:372,y1:74,x2:420,y2:74},
    {t:'box',x:420,y:44,w:150,h:60,label:'measure',fs:14},
    {t:'arrow',x1:570,y1:74,x2:618,y2:74},
    {t:'box',x:618,y:44,w:100,h:60,label:'count',fs:14},
    {t:'text',x:99,y:128,label:'a normalised vector',fs:12},
    {t:'text',x:297,y:big?134:128,label:'e^{-iHt}',tex:true,fs:13},
    {t:'text',x:495,y:big?134:128,label:'\\langle\\psi|P_{a}|\\psi\\rangle',tex:true,fs:13},
    {t:'text',x:668,y:128,label:'N shots',fs:12}
  ]});
}

/* A normalisable packet beside the oscillation that supplies its local wave
   number. The envelope is what makes the squared norm finite. */
function figWavePacket(){
  const a=P.Axes({w:560,h:270,xr:[-6,6],yr:[-1.15,1.15],
    xlabel:'x',ylabel:'\\operatorname{Re}\\psi(x)',pad:{l:58,r:22,t:24,b:42},xtarget:6,ytarget:5});
  a.curve(x=>Math.exp(-x*x/8)*Math.cos(3*x),{color:C.in,width:2.3});
  a.curve(x=>Math.exp(-x*x/8),{color:C.muted,width:1.2,dash:'4 4'});
  a.curve(x=>-Math.exp(-x*x/8),{color:C.muted,width:1.2,dash:'4 4'});
  return a.svg();
}

/* The first three well eigenfunctions, shifted to their energy levels. */
function figWell(){
  const a=P.Axes({w:560,h:300,xr:[-0.15,1.15],yr:[0,10.2],
    xlabel:'x/a',ylabel:'E/E_1',pad:{l:58,r:22,t:24,b:42},xtarget:5,ytarget:5});
  a.vline(0,{color:C.err,width:2}); a.vline(1,{color:C.err,width:2});
  [1,2,3].forEach((n,i)=>{
    const col=[C.in,C.out,C.h][i];
    a.hline(n*n,{color:C.grid,width:1,dash:'3 4'});
    a.curve(x=>n*n+0.55*Math.sin(n*Math.PI*x),{color:col,width:2.1,from:0,to:1});
  });
  return a.svg();
}

/* The same state before and after a reading. Before, the bars are the Born
   probabilities; after the reading 1, the state is |1> and a repeat is
   certain. */
function figCollapse(){
  const a = P.Axes({w:540,h:250,xr:[0,4.4],yr:[0,1.15],
    ylabel:'\\text{probability}', pad:{l:62,r:24,t:26,b:56},
    xticksOverride:[], ytarget:4});
  const bar=(n,v,f,l)=>{ a.rect(n-0.28,0,n+0.28,v,{fill:f});
    a.poly([[n-0.28,v],[n+0.28,v]],{color:l,width:2.4}); };
  const X = [0.6,1.6,2.8,3.8];
  bar(X[0],0.2,C.dec.in,C.in);  bar(X[1],0.8,C.dec.in,C.in);
  bar(X[2],0,C.dec.out,C.out);  bar(X[3],1,C.dec.out,C.out);
  ['0','1','0','1'].forEach((t,k)=>a.note(X[k],0,t,{fs:12.5,color:C.muted,anchor:'middle',dy:26}));
  a.note(1.1,0,'before',{fs:13,color:C.in,anchor:'middle',dy:48});
  a.note(3.3,0,'after the reading 1',{fs:13,color:C.out,anchor:'middle',dy:48});
  return a.svg();
}

/* The reported probability of 0 against the true one, for three symmetric
   error rates. All three lines pass through (1/2, 1/2); the slope is 1-2 eps. */
function figReadout(){
  const a = P.Axes({w:540,h:P.labelScale()>1?320:260,xr:[0,1],yr:[0,1.08],
    xlabel:'q', ylabel:'p_{\\text{rep}}(0)',
    pad:{l:66,r:24,t:26,b:46}, xtarget:5, ytarget:4});
  a.curve(q => q, {color:C.in, width:2.4});
  a.curve(q => 0.1 + 0.8*q, {color:C.err, width:2.2});
  a.curve(q => 0.5, {color:C.muted, width:1.8, dash:'5 4'});
  a.note(0.95,0.95,'\\epsilon=0',{fs:13,color:C.in,anchor:'end',dx:-14,dy:-4,tex:true});
  a.note(0.97,0.876,'\\epsilon=0.1',{fs:13,color:C.err,anchor:'end',dy:36+50*(P.labelScale()-1),tex:true});
  a.note(0.03,0.5,'\\epsilon=\\tfrac12',{fs:13,color:C.muted,dy:-12,tex:true});
  return a.svg();
}

/* The |1> amplitude of |+> under H = (omega/2) Z, taken relative to the |0>
   amplitude, at four times. Its length never changes; only its angle does. */
function figPhaseCircle(){
  /* 340 px over an x span of 2.72 and 200 px over a y span of 1.60: both
     125 px to the unit, so the circle is round and the quarter turns are
     right angles. */
  const a = P.Axes({w:400,h:260,xr:[-1.36,1.36],yr:[-0.80,0.80],
    pad:{l:30,r:30,t:30,b:30}, xticksOverride:[], yticksOverride:[],
    grid:false, zeroAxes:true, arrows:false});
  const ring=[]; for(let i=0;i<=160;i++){ const t=2*Math.PI*i/160; ring.push([R2*Math.cos(t),R2*Math.sin(t)]); }
  a.poly(ring,{color:C.grid,width:1.3});
  a.poly([[0,0],[R2,0]],{color:C.mid,width:2.6});
  [[0,'\\omega t=0',10,-8,'start'],[Math.PI/2,'\\pi/2',12,5,'start'],
   [Math.PI,'\\pi',-10,-8,'end'],[3*Math.PI/2,'3\\pi/2',12,5,'start']].forEach(([t,l,dx,dy,an])=>{
    const x = R2*Math.cos(t), y = R2*Math.sin(t);
    a.point(x,y,{color:C.mid,r:6});
    a.note(x,y,l,{fs:13.5,color:C.mid,dx:dx,dy:dy,anchor:an,tex:true});
  });
  return a.svg();
}

/* ---- "Around Us" galleries, one per section, adapted from the reference
   course's realGallery (signals-and-systems/build/src/82_scenes_m1.js). Two
   framed figures on the left, one photo on the right, then one or two notes
   revealed step by step. Every figure computes its curve or bars from the
   physics definition rather than drawing a picture of one. */
function realGallery(cfg){
  return { id:cfg.id, module:'M2', nav:cfg.nav, title:cfg.title,
    objective:cfg.objective, keywords:cfg.keywords,
    budget:cfg.budget||'A gallery of two everyday examples; each figure is one of them.',
    slide:true, steps:cfg.notes.length-1, blocks:[
    {t:'eyebrow', text:cfg.eyebrow},
    {t:'title', text:cfg.title},
    {t:'cols', ratio:'c-8-4', fill:true, left:[
      {t:'grid', cols:2, gap:'18px 22px', items:cfg.figs.map(([svg,cap])=>
        [{t:'fig', frame:true, svg, caption:cap}])}
    ], right:[{t:'fig', svg:()=>`<img class="photo" src="${IMG[cfg.photo.k]}" alt="${cfg.photo.alt}">`,
        caption:cfg.photo.cap}]
      .concat(cfg.notes.map((n,i)=>i ? {t:'reveal', at:i, items:[n]} : n))}
  ]};
}

/* Section 2.1: two photon-counter clicks at a time, so the Born rule's
   probability is a frequency over many runs, not a value one run returns. */
function figMalus(){
  const a = P.Axes({w:520,h:250,xr:[0,180],yr:[0,1.12],
    xlabel:'\\theta\\;(^\\circ)', ylabel:'P(\\text{click})',
    pad:{l:56,r:20,t:24,b:44}, xtarget:5, ytarget:4, xstep:45});
  a.curve(deg => Math.cos(deg*Math.PI/180)**2, {color:C.in, width:2.4, n:400});
  a.vline(45,{color:C.muted,width:1,dash:'4 4'});
  a.note(45,1.0,'\\tfrac12',{tex:true,fs:13,color:C.muted,dx:12,dy:-6});
  return a.svg();
}
function figClicks(){
  /* One fixed angle (45 degrees, p=1/2) and a run of individual detector
     clicks. Each stem is one shot: 0 or 1, nothing in between. The dashed
     line is the Born-rule prediction the clicks average toward. */
  const outcomes = [1,0,1,1,0,0,1,0,1,0,0,1,1,0,1,0,1,0,0,1];
  const a = P.Axes({w:520,h:250,xr:[0,21],yr:[-0.15,1.25],
    xlabel:'\\text{shot }k', ylabel:'\\text{outcome}',
    pad:{l:50,r:20,t:24,b:44}, xtarget:5, ytarget:3, xstep:5, yticksOverride:[0,1]});
  a.stem(outcomes.map((v,i)=>[i+1,v]),{color:C.mid});
  a.hline(0.5,{color:C.in,width:1.6,dash:'5 4'});
  return a.svg();
}

/* Section 2.6: the proton Larmor frequency is proportional to the field
   strength, and MRI reads that line out directly. */
const GYRO_MHZ_PER_T = 42.577; /* proton gyromagnetic ratio, accepted value */
function figLarmor(){
  const a = P.Axes({w:520,h:250,xr:[0,3.2],yr:[0,145],
    xlabel:'B\\;(\\text{T})', ylabel:'f\\;(\\text{MHz})',
    pad:{l:56,r:20,t:24,b:44}, xtarget:5, ytarget:4});
  a.curve(B => GYRO_MHZ_PER_T*B, {color:C.in, width:2.4});
  [0.5,1.5,3.0].forEach(B=>{ a.point(B,GYRO_MHZ_PER_T*B,{color:C.h,r:4});
    a.note(B,GYRO_MHZ_PER_T*B,`${(GYRO_MHZ_PER_T*B).toFixed(0)}`,{fs:12,color:C.h,dx:6,dy:-8}); });
  return a.svg();
}
function figPrecess(){
  /* The Bloch vector precessing about B, a fixed circle at polar angle
     theta=50 deg, in the equal-pixel-per-unit frame the isotropy trap needs. */
  const a = P.Axes({w:400,h:260,xr:[-1.3,1.3],yr:[-1.3,1.3],
    pad:{l:30,r:30,t:30,b:30}, xticksOverride:[], yticksOverride:[],
    grid:false, zeroAxes:false, arrows:false});
  const th = 50*Math.PI/180, r = Math.sin(th);
  const ring=[]; for(let i=0;i<=160;i++){ const ph=2*Math.PI*i/160;
    ring.push([r*Math.cos(ph), r*Math.sin(ph)*0.34]); }
  a.poly(ring,{color:C.grid,width:1.3});
  a.poly([[0,-1.2],[0,1.2]],{color:C.muted,width:1.4,dash:'3 3'});
  a.note(0,1.2,'B',{tex:true,fs:13,color:C.muted,dy:-8});
  const ph0 = Math.PI/5;
  a.point(r*Math.cos(ph0), r*Math.sin(ph0)*0.34, {color:C.in,r:5});
  a.poly([[0,0],[r*Math.cos(ph0), r*Math.sin(ph0)*0.34]],{color:C.in,width:2.2});
  const arc=[]; for(let i=0;i<=30;i++){ const ph=ph0-0.02+ (Math.PI/6)*i/30;
    arc.push([0.35*r*Math.cos(ph),0.35*r*Math.sin(ph)*0.34]); }
  a.poly(arc,{color:C.h,width:1.6});
  return a.svg();
}

/* Section 2.7: the standard error of a shot-counted probability, and the
   count total of a random decay process settling into that same square-root
   law. Both are the binomial standard error, seen from two instruments. */
function figShotSE(){
  const a = P.Axes({w:520,h:250,xr:[0,4.3],yr:[-3.4,-0.3],
    xlabel:'\\log_{10}N', ylabel:'\\log_{10}\\mathrm{SE}',
    pad:{l:60,r:20,t:24,b:44}, xtarget:4, ytarget:4});
  a.curve(k => Math.log10(0.5) - k/2, {color:C.in, width:2.4});
  [1,2,3,4].forEach(k=>{ const se=0.5*Math.pow(10,-k/2);
    a.point(k, Math.log10(se), {color:C.h, r:4}); });
  return a.svg();
}
function figGeigerCounts(){
  /* A simulated Geiger counter: cumulative counts over a fixed live time,
     mean rate lambda = 4 counts/s, with the +-sqrt(N) band drawn about the
     expected count. Poisson counting noise is the same square-root law as
     the binomial standard error above, applied to a count instead of a
     fraction. */
  const lam = 4;
  const a = P.Axes({w:520,h:250,xr:[0,10],yr:[0,55],
    xlabel:'t\\;(\\text{s})', ylabel:'\\text{counts}',
    pad:{l:52,r:20,t:24,b:44}, xtarget:5, ytarget:4});
  a.curve(t => lam*t, {color:C.muted, width:1.6, dash:'5 4'});
  a.curve(t => lam*t + Math.sqrt(lam*t), {color:C.h, width:1.3});
  a.curve(t => Math.max(0, lam*t - Math.sqrt(lam*t)), {color:C.h, width:1.3});
  /* One fixed count trace, chosen to stay inside the band so the band reads
     clearly; the caption says a real trace leaves it about a third of the time
     (verify/around_m2.py checks both). */
  const steps = [0,4,5,10,10,15,16,22,22,27,27,33,33,39,39];
  a.stem(steps.map((v,i)=>[i*10/14, v]),{color:C.in});
  return a.svg();
}

/* Small glyphs for the project cards, drawn as flat SVG in the dark-page
   tints this scene uses. Sized and styled the way the reference course's
   summary-card sketches are, and defined here rather than in 90_app.js. */
const GM2 = (()=>{
  const sv = b => `<svg viewBox="0 0 92 44">${b}</svg>`;
  const ln = (d,c,w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w||2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const AX='rgba(239,231,216,.30)', TE='#4FBECE', AM='#E5B255', ER='#E8785F', VI='#AC99DC';
  return {
    coin: sv(ln('M2 24 H90',AX,1)+[10,26,42,58,74].map((x,i)=>{ const h=[30,12,26,16,22][i];
        return ln(`M${x} 24 V${24-h}`,TE,2)+`<circle cx="${x}" cy="${24-h}" r="2.4" fill="${TE}"/>`; }).join('')),
    seq:  sv(ln('M2 22 H24',AX,1)+`<rect x="24" y="10" width="16" height="24" rx="2" fill="none" stroke="${AM}" stroke-width="1.6"/>`
          +ln('M40 22 H58',AX,1)+`<rect x="58" y="10" width="16" height="24" rx="2" fill="none" stroke="${ER}" stroke-width="1.6"/>`
          +ln('M74 22 H90',AX,1)),
    rabi: sv(ln('M2 38 H90',AX,1)+ln('M2 22 Q12 4 22 22 T42 22 T62 22 T82 22',TE,2.2)
          +ln('M2 30 H90',AX,1)),
    beat: sv(ln('M2 22 H90',AX,1)+ln('M2 22 Q10 6 18 22 T34 22 T50 22 T66 22 T82 22',VI,1.6)
          +ln('M2 22 Q22 30 42 22 T82 22',AM,1.4))
  };
})();

const SC = [

/* ---------------------------------------------------------------- 2.0.1 -- */
{ id:'m2-open', module:'M2', nav:'Module 2 opening', title:'States, Measurement and Dynamics',
  objective:'Name the four postulates and say which parts of the course each one licenses.',
  keywords:'postulates state evolution measurement composition overview module 2 quantum mechanics',
  src:'L4 · quantum-mechanical state and measurement principles', dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · States, measurement and dynamics'},
  {t:'title', level:1, text:'States, Measurement and Dynamics'},
  {t:'lede', text:'Chapter 1 was mathematics and nothing else could have been argued with. This chapter adds the four statements that connect that mathematics to a laboratory. They are postulates: they are not derived from anything, they are what experiment has found to hold, and everything else in the course follows from them.'},
  {t:'cols', ratio:'c-6-6', left:[
    {t:'raw', html:`<div style="margin-top:16px">
      <div style="font-family:var(--mono);font-size:12.5px;letter-spacing:.14em;color:var(--slate);margin-bottom:10px">THE ENTIRE MODULE, IN TWO LINES</div></div>`},
    {t:'eq', tex:'|\\psi(t)\\rangle = e^{-iHt}\\,|\\psi(0)\\rangle', label:'Evolution'},
    {t:'eq', tex:'p(n) = \\left|\\langle n|\\psi\\rangle\\right|^{2}', label:'Measurement'},
    {t:'note', kind:'ok', head:'Purpose of the postulates', html:'<span style="color:var(--graphite)">A closed system evolves by a unitary operator. A measurement returns one outcome, with a probability given by the state, and it can leave the state changed. Everything in this chapter is one of those two statements.</span>'}
  ], right:[
    {t:'fig', svg:()=>figOpening()}
  ]}
]},

/* ---------------------------------------------------------------- 2.1.1 -- */
{ id:'m2-born', module:'M2', nav:'The Born Rule', title:'The Born Rule',
  objective:'State the Born rule and check that the probabilities it gives add to one.',
  keywords:'born rule probability amplitude squared modulus outcome basis completeness shot',
  src:'L4 · Born rule', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · The Born rule'},
  {t:'title', text:'The Born Rule'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figShot(),
      caption:'One shot returns one outcome and nothing else. The amplitudes decide only how often each outcome comes back over many shots.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Square the modulus', html:'$p(n)$ is $|c_{n}|^{2}$, never $c_{n}^{2}$. For $c_{1}=4i/5$ the square is $-16/25$, and a probability cannot be negative.'}]},
  ], right:[
    {t:'eq', key:true, label:'Born rule', tex:'p(n) = \\left|\\langle n|\\psi\\rangle\\right|^{2}',
      note:'Measure in an orthonormal basis $\\{|n\\rangle\\}$. The coefficients $c_{n}=\\langle n|\\psi\\rangle$ are called <b>probability amplitudes</b>. The probabilities add to one because the state is normalised.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} c_{0} &= \\tfrac35, \\quad c_{1} = \\tfrac{4i}{5} \\\\ p(0) &= \\tfrac{9}{25}, \\quad p(1) = \\tfrac{16}{25} \\end{aligned}',
        note:'For $|\\psi\\rangle=\\tfrac15\\left(3|0\\rangle+4i|1\\rangle\\right)$. The two add to one, and the $i$ changes nothing: this basis cannot see a phase on one amplitude.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=\\tfrac12\\left(\\sqrt3\\,|0\\rangle+i|1\\rangle\\right)$, measured in the computational basis.<div class="nsep"></div>What is $p(1)$?',
        ask:{key:'m2-born', choices:['$\\tfrac14$','$-\\tfrac14$','$\\tfrac12$'], answer:0,
          why:'$c_{1}=i/2$ and $|i/2|^{2}=\\tfrac14$. The modulus removes the $i$.'}}]}
  ]}
]},

/* Derivation: Born probabilities are never negative and add to one; a phase on one amplitude drops out. */
{ id:'m2-born-b', module:'M2', nav:'The Born Rule (Derivation)', title:'The Born Rule (Derivation)',
  objective:'Derive that Born probabilities are not negative and add to one, and that a phase on one amplitude does not change them.',
  keywords:'derivation born rule probabilities add to one resolution of identity normalised phase modulus',
  src:'L4 · Born rule', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · The Born rule'},
  {t:'title', text:'The Born Rule (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figShot(),
      caption:'Each shot gives one outcome. The steps beside it show why the long-run fractions of all the outcomes always add to one.'}
  ], right:[
    {t:'eq', label:'Step 1 · Each probability is a squared modulus', tex:'p(n)=\\left|\\langle n|\\psi\\rangle\\right|^{2}=\\langle n|\\psi\\rangle^{*}\\langle n|\\psi\\rangle\\ge0',
      note:'A squared modulus is real and never negative, so the rule always gives a number a probability can be.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Add them up', tex:'\\sum_{n}p(n)=\\sum_{n}\\langle\\psi|n\\rangle\\langle n|\\psi\\rangle=\\langle\\psi|\\Big(\\sum_{n}|n\\rangle\\langle n|\\Big)|\\psi\\rangle=\\langle\\psi|\\psi\\rangle=1',
        note:'Write $\\langle n|\\psi\\rangle^{*}$ as $\\langle\\psi|n\\rangle$. The sum in the bracket is the resolution of the identity from Chapter 1, and the state is normalised.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · A phase on one amplitude', tex:'\\left|e^{i\\varphi}c_{n}\\right|^{2}=\\left(e^{-i\\varphi}c_{n}^{*}\\right)\\left(e^{i\\varphi}c_{n}\\right)=|c_{n}|^{2}',
        note:'The two phase factors cancel. So $3|0\\rangle+4i|1\\rangle$ and $3|0\\rangle+4|1\\rangle$, each over $5$, give the same $\\tfrac{9}{25}$ and $\\tfrac{16}{25}$ in this basis.'}]}
  ]}
]},

/* Worked example: Born probabilities for a state with a complex amplitude, checked to add to one. */
{ id:'m2-born-ex', module:'M2', nav:'Worked example · Born probabilities', title:'Worked Example: Born Probabilities',
  objective:'Compute the outcome probabilities of a state with a complex amplitude and check that they add to one.',
  keywords:'worked example born rule complex amplitude squared modulus normalisation probability check',
  src:'L4 · Born rule', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: Born Probabilities'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figShot(),
      caption:'One shot gives one outcome. The probabilities computed here are the long-run fractions of each outcome.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Squaring the amplitude instead of its modulus: $(1+2i)^{2}=-3+4i$, which is not even a real number. Always use $|c|^{2}=c^{*}c$.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=\\tfrac{1}{\\sqrt6}\\left(|0\\rangle+(1+2i)|1\\rangle\\right)$, measured in the computational basis.<div class="nsep"></div>What is $p(1)$?',
      ask:{key:'m2-born-ex', choices:['$\\tfrac56$','$\\tfrac16$','$\\tfrac{5}{\\sqrt6}$'], answer:0,
        why:'$|1+2i|^{2}=1+4=5$, divided by $6$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Read off the amplitudes', tex:'c_{0}=\\langle 0|\\psi\\rangle=\\tfrac{1}{\\sqrt6},\\qquad c_{1}=\\langle 1|\\psi\\rangle=\\tfrac{1+2i}{\\sqrt6}',
        note:'In the computational basis the amplitudes are the entries of the column.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Square the moduli', tex:'\\begin{aligned}p(0)&=\\tfrac16\\\\p(1)&=\\tfrac{(1-2i)(1+2i)}{6}=\\tfrac{1+4}{6}=\\tfrac56\\end{aligned}',
        note:'Multiply each amplitude by its conjugate. The cross terms $\\pm2i$ cancel.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Check the sum', tex:'p(0)+p(1)=\\tfrac16+\\tfrac56=1',
        note:'The sum is one because the state was normalised: $1+5=6$ under the root.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.1.2 -- */
{ id:'m2-bases', module:'M2', nav:'Measurement Bases', title:'Measurement Bases',
  objective:'Separate a passive change of coordinates from the choice of what to measure.',
  keywords:'measurement basis Z X Y eigenbasis passive change of coordinates different experiment pauli',
  src:'L4 · three standard qubit bases', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · The Born rule'},
  {t:'title', text:'Measurement Bases'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figThreeBases(),
      caption:'One state, read by three instruments. The bars are computed from the state. The state is the same in all three groups; the experiment is not.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Not a change of coordinates', html:'Rewriting a state in another basis changes no prediction. Choosing what to measure picks different projectors, and the probabilities change. Only the second is a new experiment.'}]},
  ], right:[
    {t:'eq', key:true, label:'Three standard bases', tex:'\\{|0\\rangle,|1\\rangle\\}, \\qquad \\{|+\\rangle,|-\\rangle\\}, \\qquad \\{|{+}i\\rangle,|{-}i\\rangle\\}',
      note:'They are the eigenbases of $Z$, $X$ and $Y$, so the three measurements are named after those operators. Hardware measures $X$ by applying a gate first, and that gate has its own error.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} Z:&\\quad \\left|\\langle 0|+\\rangle\\right|^{2} = \\tfrac12 \\\\ X:&\\quad \\left|\\langle +|+\\rangle\\right|^{2} = 1 \\end{aligned}',
        note:'The state $|+\\rangle$ in two experiments. Measured in $Z$ it is a coin; measured in $X$ the answer is certain.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The state $|0\\rangle$ is measured in the $X$ basis.<div class="nsep"></div>What is $p(+)$?',
        ask:{key:'m2-bases', choices:['$1$','$\\tfrac12$','$0$'], answer:1,
          why:'$\\langle +|0\\rangle=1/\\sqrt2$, so $p(+)=\\tfrac12$. A certain $Z$ state is a coin in $X$.'}}]}
  ]}
]},

/* Worked example: one state measured in the Z, X and Y bases. */
{ id:'m2-bases-ex', module:'M2', nav:'Worked example · one state, three bases', title:'Worked Example: One State, Three Bases',
  objective:'Compute the outcome probabilities of one state in the Z, X and Y bases and see that they differ.',
  keywords:'worked example measurement basis Z X Y probability interference inner product conjugate',
  src:'L4 · three standard qubit bases', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: One State, Three Bases'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figThreeBases(),
      caption:'The state of the example read by three instruments. The steps beside it compute these bars.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Mixing probabilities instead of amplitudes: $\\tfrac34\\cdot\\tfrac12+\\tfrac14\\cdot\\tfrac12=\\tfrac12$ for $p(+)$. That drops the cross term. Add the amplitudes first, then square.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=\\tfrac12\\left(\\sqrt3\\,|0\\rangle+|1\\rangle\\right)$, measured in $Z$, in $X$ and in $Y$.<div class="nsep"></div>Which measurement gives the most certain answer?',
      ask:{key:'m2-bases-ex', choices:['$X$','$Z$','$Y$'], answer:0,
        why:'$p(+)\\approx0.933$ in $X$, against $0.75$ in $Z$ and $0.5$ in $Y$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The Z basis', tex:'p(0)=\\left|\\tfrac{\\sqrt3}{2}\\right|^{2}=\\tfrac34,\\qquad p(1)=\\left|\\tfrac12\\right|^{2}=\\tfrac14',
        note:'In $Z$ the amplitudes are the entries of the column.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The X basis', tex:'\\langle +|\\psi\\rangle=\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{\\sqrt3+1}{2},\\qquad p(+)=\\tfrac{(\\sqrt3+1)^{2}}{8}=\\tfrac{4+2\\sqrt3}{8}=\\tfrac{2+\\sqrt3}{4}\\approx0.933',
        note:'Take the inner product with $|+\\rangle=(|0\\rangle+|1\\rangle)/\\sqrt2$, then square. $p(-)=\\tfrac{2-\\sqrt3}{4}\\approx0.067$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The Y basis', tex:'\\langle {+}i|\\psi\\rangle=\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{\\sqrt3-i}{2},\\qquad p({+}i)=\\tfrac{3+1}{8}=\\tfrac12',
        note:'The bra of $|{+}i\\rangle=(|0\\rangle+i|1\\rangle)/\\sqrt2$ carries $-i$. The state has no imaginary part, so in $Y$ it is a coin.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.1.3 -- */
{ id:'m2-distinguish', module:'M2', nav:'Distinguishing Quantum States', title:'Distinguishing Quantum States',
  objective:'Show that one measurement separates two states with certainty exactly when they are orthogonal.',
  keywords:'distinguishing states orthogonal certainty overlap single shot no cloning discrimination',
  src:'L4 · projectors and measurement geometry', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · The Born rule'},
  {t:'title', text:'Distinguishing Quantum States'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figDistinguish(),
      caption:'Two states at an angle $\\theta$, with $|\\langle a|b\\rangle|=\\cos\\theta$. One measurement separates them with certainty only when $\\theta$ is a right angle.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Name the resource', html:'With <b>one copy</b> the error of a guess cannot reach zero. With <b>many copies</b> it can, because repeated shots estimate the probabilities.'}]},
  ], right:[
    {t:'eq', key:true, label:'Certain in one shot', tex:'\\text{certain in one shot} \\iff \\langle a|b\\rangle = 0',
      note:'Measure with $P_{a}=|a\\rangle\\langle a|$ and $I-P_{a}$. On $|a\\rangle$ the first outcome is certain. On an orthogonal $|b\\rangle$ it never happens.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Best single guess', tex:'p_{\\text{correct}} = \\tfrac12\\left(1+\\sin\\theta\\right)',
        note:'For two equally likely states and the best measurement. It is $\\tfrac12$ when the states coincide and $1$ when they are orthogonal.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The states $|0\\rangle$ and $|+\\rangle$, each sent half the time, one copy.<div class="nsep"></div>What is the best chance of naming the state correctly?',
        ask:{key:'m2-distinguish', choices:['$0.5$','$0.854$','$1$'], answer:1,
          why:'$|\\langle 0|+\\rangle|=1/\\sqrt2$, so $\\theta=\\pi/4$ and $\\tfrac12\\left(1+\\sin\\tfrac{\\pi}{4}\\right)\\approx 0.854$.'}}]}
  ]}
]},

/* Derivation: the best single-shot guess between two states from a basis placed symmetrically around them. */
{ id:'m2-distinguish-b', module:'M2', nav:'Distinguishing Quantum States (Derivation)', title:'Distinguishing Quantum States (Derivation)',
  objective:'Derive the best chance of naming one of two equally likely states from a measurement basis placed symmetrically around them.',
  keywords:'derivation state discrimination best guess symmetric basis angle double angle sine helstrom',
  src:'L4 · projectors and measurement geometry', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · The Born rule'},
  {t:'title', text:'Distinguishing Quantum States (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figDistinguish(),
      caption:'Two real states at an angle $\\theta$. The best measurement, not drawn here, uses two orthogonal directions placed symmetrically, one on the far side of each state.'}
  ], right:[
    {t:'eq', label:'Step 1 · Place the basis symmetrically', tex:'|m_{a}\\rangle\\perp|m_{b}\\rangle,\\qquad\\angle(a,m_{a})=\\angle(b,m_{b})=\\tfrac12\\left(\\tfrac{\\pi}{2}-\\theta\\right)',
      note:'The two basis vectors are $\\pi/2$ apart and the two states are $\\theta$ apart. Share the leftover angle $\\tfrac{\\pi}{2}-\\theta$ equally between the two sides. Read $m_{a}$ as "guess $a$".'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The chance of a right guess', tex:'p_{\\text{correct}}=\\tfrac12\\left|\\langle m_{a}|a\\rangle\\right|^{2}+\\tfrac12\\left|\\langle m_{b}|b\\rangle\\right|^{2}=\\cos^{2}\\!\\left(\\tfrac{\\pi}{4}-\\tfrac{\\theta}{2}\\right)',
        note:'Each state is sent half the time. For real unit vectors the overlap is the cosine of the angle between them, and both terms are equal.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Use the double-angle rule', tex:'\\cos^{2}u=\\tfrac12(1+\\cos2u)\\;\\Longrightarrow\\;p_{\\text{correct}}=\\tfrac12\\left(1+\\cos\\left(\\tfrac{\\pi}{2}-\\theta\\right)\\right)=\\tfrac12(1+\\sin\\theta)',
        note:'$\\cos(\\pi/2-\\theta)=\\sin\\theta$. At $\\theta=\\pi/4$ this is $\\tfrac12\\left(1+\\tfrac{\\sqrt2}{2}\\right)\\approx0.854$; at $\\theta=\\pi/2$ it is $1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'ok', head:'Why the symmetric choice is best', html:'Put the basis at angle $u$ beyond $|a\\rangle$ and $c-u$ beyond $|b\\rangle$, with $c=\\tfrac{\\pi}{2}-\\theta$. Then $p_{\\text{correct}}=\\tfrac12+\\tfrac12\\cos c\\,\\cos(2u-c)$, which is largest at $u=c/2$. At $\\theta=0$ the formula gives $\\tfrac12$: a blind guess.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.1.4b - */
realGallery({ id:'m2-real-detector', nav:'The Born Rule Around Us',
  title:'The Born Rule Around Us', eyebrow:'Module 2 · The Born rule',
  objective:'Show the Born rule as the rule a photon-counting instrument actually obeys.',
  keywords:'examples single photon detector polarizer malus law click probability born rule shot',
  photo:{ k:'m2_detector', alt:'A fibre-coupled single-photon detector module on an optical table',
    cap:'A single-photon detector returns one click or none. Only many runs trace out a probability.' },
  figs:[
    [figMalus, 'The chance a photon passes a second polariser at angle $\\theta$ to the first is $\\cos^{2}\\theta$: the same $|\\langle n|\\psi\\rangle|^{2}$ shape as the Born rule.'],
    [figClicks, 'Twenty simulated single shots at $\\theta=45^{\\circ}$, each a click or nothing. No single shot reads $\\tfrac12$; only the average of many approaches it (dashed line).']
  ],
  notes:[
    {t:'note', kind:'def', head:'A probability is a long-run frequency', html:'The Born rule predicts a probability. An instrument reports outcomes one at a time; the probability is what the fraction of clicks approaches after many shots, not a number any single shot can return.'},
    {t:'note', kind:'warn', head:'One click is not evidence of anything', html:'A student who sees three clicks in three tries has not measured $p=1$. The instrument is doing exactly what the Born rule says a small sample does: wandering.'}
  ]}),

/* ---------------------------------------------------------------- 2.L1 --- */
{ id:'m2-lab-c', module:'M2', nav:'Laboratory C \u2014 Exact Probability and Finite Samples', title:'Laboratory C \u2014 Exact Probability and Finite Samples',
  objective:'Let the reader set a state, a measurement basis and a shot count, and read the exact answer beside the sampled one.',
  keywords:'laboratory measurement basis shots histogram exact probability sampling error wilson interval',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · The Born rule'},
  {t:'title', text:'Laboratory C \u2014 Exact Probability and Finite Samples'},
  {t:'small', html:'The state is $\\cos(\\theta/2)|0\\rangle+e^{i\\varphi}\\sin(\\theta/2)|1\\rangle$ and the instrument measures along $Z$, $X$ or $Y$. The left panel puts the exact Born probabilities beside the frequencies of a simulated run; the right one follows the estimate as the shots accumulate, inside the band the sampling error allows. Nothing here is noisy hardware: the device is perfect and the spread is the counting alone.'},
  {t:'lab', id:'C'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m2-code-born', module:'M2', nav:'The Born Rule in Code', title:'The Born Rule in Code',
  objective:'Turn amplitudes into probabilities, read one state in three bases, and compute the best guess between two states.',
  keywords:'code qiskit numpy program born rule probability basis measurement distinguish run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 2 · The Born rule'},
  {t:'title', text:'The Born Rule in Code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-born')}
]},

/* ---------------------------------------------------------------- 2.2.1 -- */
{ id:'m2-proj', module:'M2', nav:'Projective Measurement', title:'Projective Measurement',
  objective:'Write a measurement as a set of orthogonal projectors and compute an outcome probability from them.',
  keywords:'projective measurement projectors orthogonal complete degenerate eigenspace born probability rank',
  src:'L5 · projective measurement', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Projective measurement'},
  {t:'title', text:'Projective Measurement'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figObservable(),
      caption:'An observable, taken apart. The eigenvalues are the numbers the instrument reports. The projectors decide how often each one comes back.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'The outcome is a number', html:'An instrument reports an eigenvalue, not a vector. "The outcome was $|+\\rangle$" means: the reading was $+1$ of $X$, and the state afterwards is $|+\\rangle$.'}]},
  ], right:[
    {t:'eq', key:true, label:'Projective measurement', tex:'p(a) = \\langle\\psi|P_{a}|\\psi\\rangle, \\qquad P_{j}P_{k}=\\delta_{jk}P_{k}, \\qquad \\sum_{a}P_{a}=I',
      note:'Orthogonal projectors make the outcomes exclusive. Adding to $I$ makes the probabilities add to one. With rank-one projectors this is the Born rule again.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} P_{+1} &= |0\\rangle\\langle 0| + |1\\rangle\\langle 1| \\\\ p(+1) &= \\tfrac13 + \\tfrac13 = \\tfrac23 \\end{aligned}',
        note:'For $A=\\operatorname{diag}(1,1,-1)$ on the three-level state $\\tfrac{1}{\\sqrt3}\\left(|0\\rangle+|1\\rangle+|2\\rangle\\right)$. The eigenvalue $+1$ is repeated, so its projector has rank two: a <b>degenerate</b> outcome.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$Z$ is measured on $|\\psi\\rangle=\\tfrac{1}{\\sqrt{10}}\\left(3|0\\rangle+|1\\rangle\\right)$.<div class="nsep"></div>What is the probability of the reading $-1$?',
        ask:{key:'m2-proj', choices:['$\\tfrac{1}{10}$','$\\tfrac{9}{10}$','$\\tfrac{1}{\\sqrt{10}}$'], answer:0,
          why:'The reading $-1$ belongs to $|1\\rangle$, so $p(-1)=\\langle\\psi|1\\rangle\\langle 1|\\psi\\rangle=\\tfrac{1}{10}$.'}}]}
  ]}
]},

/* Derivation: projector probabilities are not negative, add to one, and reduce to the Born rule for rank one. */
{ id:'m2-proj-b', module:'M2', nav:'Projective Measurement (Derivation)', title:'Projective Measurement (Derivation)',
  objective:'Derive that projector probabilities are not negative and add to one, and that rank-one projectors give the Born rule.',
  keywords:'derivation projective measurement projector probability squared length completeness rank one born degenerate',
  src:'L5 · projective measurement', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Projective measurement'},
  {t:'title', text:'Projective Measurement (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figObservable(),
      caption:'An observable taken apart into eigenvalues and projectors. The steps beside it use only two facts about the projectors: $P^{2}=P=P^{\\dagger}$ and $\\sum_{a}P_{a}=I$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Each probability is a squared length', tex:'p(a)=\\langle\\psi|P_{a}|\\psi\\rangle=\\langle\\psi|P_{a}^{\\dagger}P_{a}|\\psi\\rangle=\\left\\|P_{a}|\\psi\\rangle\\right\\|^{2}\\ge0',
      note:'A projector is Hermitian and squares to itself, so $P_{a}=P_{a}^{\\dagger}P_{a}$. A squared length is never negative.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The probabilities add to one', tex:'\\sum_{a}p(a)=\\langle\\psi|\\Big(\\sum_{a}P_{a}\\Big)|\\psi\\rangle=\\langle\\psi|I|\\psi\\rangle=1',
        note:'Move the sum inside the sandwich, then use completeness.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Rank one gives the Born rule', tex:'P_{n}=|n\\rangle\\langle n|\\;\\Longrightarrow\\;p(n)=\\langle\\psi|n\\rangle\\langle n|\\psi\\rangle=\\left|\\langle n|\\psi\\rangle\\right|^{2}',
        note:'Check on the degenerate example: $p(+1)=\\tfrac23$ from the rank-two projector, $p(-1)=\\left|\\tfrac{1}{\\sqrt3}\\right|^{2}=\\tfrac13$, and the two add to one.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.2.2 -- */
{ id:'m2-collapse', module:'M2', nav:'The Post-Measurement State', title:'The Post-Measurement State',
  objective:'Apply the projection update rule and show that an immediate repeat gives the same answer.',
  keywords:'state update luders rule collapse conditioning renormalise repeatable measurement disturbance',
  src:'L5 · projective measurement', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Projective measurement'},
  {t:'title', text:'The Post-Measurement State'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCollapse(),
      caption:'The state $\\tfrac{1}{\\sqrt5}\\left(|0\\rangle+2|1\\rangle\\right)$ before a $Z$ measurement, and after the reading $1$. Afterwards the state is $|1\\rangle$, so a repeat gives $1$ with certainty.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Divide by the length', html:'$P_{a}|\\psi\\rangle$ alone has length $\\sqrt{p(a)}$, not $1$. Forget the division and every later probability comes out too small.'}]},
  ], right:[
    {t:'eq', key:true, label:'State after the reading', tex:'|\\psi_{a}\\rangle = \\frac{P_{a}|\\psi\\rangle}{\\sqrt{p(a)}}',
      note:'Project, then put the state back to length one. The squared length the projector removes is the probability of the other outcomes.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} P_{1}|\\psi\\rangle &= \\tfrac{2}{\\sqrt5}\\,|1\\rangle, \\quad p(1) = \\tfrac45 \\\\ |\\psi_{1}\\rangle &= \\tfrac{2}{\\sqrt5}\\,|1\\rangle \\Big/ \\tfrac{2}{\\sqrt5} = |1\\rangle \\end{aligned}',
        note:'For the state in the figure and the reading $1$. A repeat gives $\\langle\\psi_{1}|P_{1}|\\psi_{1}\\rangle=1$: that is what <b>projective</b> means.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$|+\\rangle$ is measured in $Z$ and gives $0$. It is measured in $Z$ again at once.<div class="nsep"></div>What is $p(0)$ on the second measurement?',
        ask:{key:'m2-collapse', choices:['$\\tfrac12$','$1$','$\\tfrac14$'], answer:1,
          why:'The first reading left the state $|0\\rangle$, so the repeat gives $0$ with certainty.'}}]}
  ]}
]},

/* Worked example: the state after a degenerate reading keeps its superposition inside the eigenspace. */
{ id:'m2-collapse-ex', module:'M2', nav:'Worked example · a degenerate reading', title:'Worked Example: A Degenerate Reading',
  objective:'Apply the projection update rule to a reading whose eigenvalue is repeated, and check that a repeat is certain.',
  keywords:'worked example post measurement state degenerate eigenvalue luders rule renormalise repeat certain',
  src:'L5 · projective measurement', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: A Degenerate Reading'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCollapse(),
      caption:'The figure shows a qubit reading, where the eigenspace is one line. In the example the reading belongs to a plane, and the state keeps a superposition inside it.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Collapsing to one eigenvector, say $|0\\rangle$. The reading $+1$ does not tell $|0\\rangle$ from $|1\\rangle$, so the projector keeps both, with their relative phase.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$A=\\operatorname{diag}(1,1,-1)$ is measured on $\\tfrac{1}{\\sqrt3}\\left(|0\\rangle+|1\\rangle+|2\\rangle\\right)$, and the reading is $+1$.<div class="nsep"></div>What is the state afterwards?',
      ask:{key:'m2-collapse-ex', choices:['$\\tfrac{1}{\\sqrt2}\\left(|0\\rangle+|1\\rangle\\right)$','$|0\\rangle$','$\\tfrac{1}{\\sqrt3}\\left(|0\\rangle+|1\\rangle\\right)$'], answer:0,
        why:'Project onto the plane of $|0\\rangle$ and $|1\\rangle$, then divide by $\\sqrt{2/3}$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Project', tex:'P_{+1}|\\psi\\rangle=\\left(|0\\rangle\\langle 0|+|1\\rangle\\langle 1|\\right)|\\psi\\rangle=\\tfrac{1}{\\sqrt3}\\left(|0\\rangle+|1\\rangle\\right)',
        note:'The projector keeps the parts along $|0\\rangle$ and $|1\\rangle$ and removes the part along $|2\\rangle$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Renormalise', tex:'p(+1)=\\left\\|P_{+1}|\\psi\\rangle\\right\\|^{2}=\\tfrac23,\\qquad|\\psi_{+1}\\rangle=\\frac{\\tfrac{1}{\\sqrt3}\\left(|0\\rangle+|1\\rangle\\right)}{\\sqrt{2/3}}=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle+|1\\rangle\\right)',
        note:'Divide by the square root of the probability. $\\tfrac{1}{\\sqrt3}\\big/\\sqrt{\\tfrac23}=\\tfrac{1}{\\sqrt2}$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Check with a repeat', tex:'\\langle\\psi_{+1}|P_{+1}|\\psi_{+1}\\rangle=\\tfrac12+\\tfrac12=1',
        note:'The new state lies inside the eigenspace, so a second reading gives $+1$ with certainty.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.2.3 -- */
{ id:'m2-povm', module:'M2', nav:'Generalized Measurements and Readout Error', title:'Generalized Measurements and Readout Error',
  objective:'Use effects for outcome probabilities, an instrument for the conditional state, and a POVM to model imperfect readout.',
  keywords:'povm effects positive operators readout error assignment fidelity calibration matrix instrument',
  src:'L5 · general measurements: POVMs and instruments', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Projective measurement'},
  {t:'title', text:'Generalized Measurements and Readout Error'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figReadout(),
      caption:'The reported $p(0)$ against the true $q$ for three error rates. At $\\epsilon=\\tfrac12$ the line is flat, and the readout says nothing about the state.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Correcting costs precision', html:'Inverting the line recovers $q$ from the reported frequency. Dividing by $1-2\\epsilon$ also multiplies the sampling error by $1/(1-2\\epsilon)$, so report the wider error bar with the corrected number.'}]},
  ], right:[
    {t:'eq', key:true, label:'Effects', tex:'E_{m}\\succeq 0, \\qquad \\sum_{m} E_{m} = I, \\qquad p(m) = \\operatorname{Tr}(\\rho E_{m})',
      note:'Positive operators that add to the identity: a <b>POVM</b>. The trace form holds for every state; for a pure state $\\rho=|\\psi\\rangle\\langle\\psi|$ it reduces to the bracket (the density operator $\\rho$ comes in Chapter 3). Projectors are the special case. Effects fix only the probabilities: the state afterwards needs the instrument, operators $M_{m\\alpha}$ with $E_{m}=\\sum_{\\alpha}M_{m\\alpha}^{\\dagger}M_{m\\alpha}$, and two devices with the same effects can disturb it differently.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} E_{0} &= (1-\\epsilon)\\,|0\\rangle\\langle 0| + \\epsilon\\,|1\\rangle\\langle 1| \\\\ p_{\\text{rep}}(0) &= (1-\\epsilon)\\,q + \\epsilon\\,(1-q) = \\epsilon + (1-2\\epsilon)\\,q \\end{aligned}',
        note:'A readout that flips the bit with probability $\\epsilon$, on a state with true $p(0)=q$. $E_{0}^{2}\\ne E_{0}$, so $E_{0}$ is not a projector.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The error rate is $\\epsilon=0.1$ and the state is $|0\\rangle$, so $q=1$.<div class="nsep"></div>What is the reported $p(0)$?',
        ask:{key:'m2-povm', choices:['$1$','$0.9$','$0.8$'], answer:1,
          why:'$\\epsilon+(1-2\\epsilon)q=0.1+0.8=0.9$. One shot in ten is flipped.'}}]}
  ]}
]},

/* Derivation: the reported probability under a bit-flip readout, then its inversion with a worked number. */
{ id:'m2-povm-b', module:'M2', nav:'Generalized Measurements and Readout Error (Derivation)', title:'Generalized Measurements and Readout Error (Derivation)',
  objective:'Derive the reported probability under a bit-flip readout from its effect, invert it, and correct a measured frequency.',
  keywords:'derivation readout error effect povm reported probability inversion correction error bar positive',
  src:'L5 · general measurements: POVMs and instruments', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Projective measurement'},
  {t:'title', text:'Generalized Measurements and Readout Error (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figReadout(),
      caption:'The reported $p(0)$ against the true $q$ is a straight line. Step 3 reads a point off such a line backwards.'}
  ], right:[
    {t:'eq', label:'Step 1 · Sandwich the effect', tex:'p_{\\text{rep}}(0)=\\langle\\psi|E_{0}|\\psi\\rangle=(1-\\epsilon)\\left|\\langle 0|\\psi\\rangle\\right|^{2}+\\epsilon\\left|\\langle 1|\\psi\\rangle\\right|^{2}=(1-\\epsilon)q+\\epsilon(1-q)',
      note:'$E_{0}$ is a weighted sum of the two projectors, so the sandwich is the same weighted sum of the two Born probabilities $q$ and $1-q$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Solve for the true value', tex:'p_{\\text{rep}}=\\epsilon+(1-2\\epsilon)q\\;\\Longrightarrow\\;q=\\frac{p_{\\text{rep}}-\\epsilon}{1-2\\epsilon}',
        note:'Collect the terms in $q$, then divide. This needs $\\epsilon\\ne\\tfrac12$: at $\\tfrac12$ the readout carries no information.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Correct a measured number', tex:'\\epsilon=0.05,\\;p_{\\text{rep}}=0.77:\\qquad q=\\frac{0.77-0.05}{0.9}=0.8',
        note:'The sampling error bar on $0.77$ is also divided by $0.9$, so it grows by about $11\\%$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'ok', head:'Check', html:'$E_{0}=\\operatorname{diag}(1-\\epsilon,\\epsilon)$ and $E_{1}=\\operatorname{diag}(\\epsilon,1-\\epsilon)$ have no negative eigenvalue and add to $I$, so they form a POVM. Neither squares to itself unless $\\epsilon$ is $0$ or $1$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.L3 --- */
{ id:'m2-lab-d1', module:'M2', nav:'Laboratory D1 — Two Measurements in a Row', title:'Laboratory D1 — Two Measurements in a Row',
  objective:'Let the reader choose a state and two measurement bases, and watch the first reading decide the second one.',
  keywords:'laboratory sequential measurement collapse post-measurement state eigenbasis compatible bases',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Projective measurement'},
  {t:'title', text:'Laboratory D1 — Two Measurements in a Row'},
  {t:'small', html:'The state is $\\cos(\\theta/2)|0\\rangle+e^{i\\varphi}\\sin(\\theta/2)|1\\rangle$. A first measurement, along $Z$, $X$ or $Y$, returns the reading you keep and collapses the state onto that axis; a second measurement then reads its own probability from what is left, never from the state you started with. Choose the same axis twice and the second reading is forced; choose a different one and it is not.'},
  {t:'lab', id:'D1'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m2-code-measure', module:'M2', nav:'Projective Measurement in Code', title:'Projective Measurement in Code',
  objective:'Apply the update rule, follow three measurements in a row, and model a readout error with effects.',
  keywords:'code qiskit numpy program projective measurement update rule collapse readout error povm run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 2 · Projective measurement'},
  {t:'title', text:'Projective Measurement in Code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-measure')}
]},

/* ---------------------------------------------------------------- 2.3.1 -- */
{ id:'m2-obs', module:'M2', nav:'Expectation Values', title:'Expectation Values',
  objective:'Compute an expectation value two ways and say what it is an average over.',
  keywords:'observable expectation value ensemble average hermitian eigenvalue mean not an outcome',
  src:'L5 · expectation values and variance', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Observables'},
  {t:'title', text:'Expectation Values'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExpectation(),
      caption:'Outcomes $-1$ and $+1$, and the mean of many readings. The instrument returns one of the two stems and never the dashed line.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'A mean is not a reading', html:'The instrument returns $+1$ or $-1$, never $0.6$. $\\langle Z\\rangle=0.6$ describes a long run of identical preparations, and it needs a shot count and an error bar.'}]},
  ], right:[
    {t:'eq', key:true, label:'Expectation value', tex:'\\langle A\\rangle = \\langle\\psi|A|\\psi\\rangle = \\sum_{a} a\\,p(a)',
      note:'Expand $A$ in its eigenvalues and projectors: the sandwich is the average of the eigenvalues, weighted by their probabilities. It is real because $A$ is Hermitian.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} p(+1) &= \\tfrac45, \\quad p(-1) = \\tfrac15 \\\\ \\langle Z\\rangle &= \\tfrac45 - \\tfrac15 = \\tfrac35 \\end{aligned}',
        note:'For $|\\psi\\rangle=\\tfrac{1}{\\sqrt5}\\left(2|0\\rangle+|1\\rangle\\right)$. The matrix route gives $\\tfrac15(4-1)=\\tfrac35$ as well.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The observable $X$ and the state $|0\\rangle$.<div class="nsep"></div>What is $\\langle X\\rangle$?',
        ask:{key:'m2-obs', choices:['$0$','$1$','$\\tfrac12$'], answer:0,
          why:'$X|0\\rangle=|1\\rangle$ and $\\langle 0|1\\rangle=0$. The readings $+1$ and $-1$ come equally often.'}}]}
  ]}
]},

/* Derivation: the sandwich is the probability-weighted mean of the eigenvalues, and it is real. */
{ id:'m2-obs-b', module:'M2', nav:'Expectation Values (Derivation)', title:'Expectation Values (Derivation)',
  objective:'Derive that the sandwich of an observable is the probability-weighted mean of its eigenvalues, show it is real, and check both routes on a state.',
  keywords:'derivation expectation value spectral form projectors weighted mean real hermitian two routes',
  src:'L5 · expectation values and variance', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Observables'},
  {t:'title', text:'Expectation Values (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExpectation(),
      caption:'Two outcomes, their probabilities and the long-run mean, for a state of its own. The steps beside it show that the sandwich computes this kind of mean.'}
  ], right:[
    {t:'eq', label:'Step 1 · Insert the spectral form', tex:'\\langle\\psi|A|\\psi\\rangle=\\langle\\psi|\\Big(\\sum_{a}a\\,P_{a}\\Big)|\\psi\\rangle=\\sum_{a}a\\,\\langle\\psi|P_{a}|\\psi\\rangle=\\sum_{a}a\\,p(a)',
      note:'Write $A$ as eigenvalues times projectors, then pull the numbers $a$ out of the sandwich. What is left is the probability of each reading.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · It is real', tex:'\\langle\\psi|A|\\psi\\rangle^{*}=\\langle\\psi|A^{\\dagger}|\\psi\\rangle=\\langle\\psi|A|\\psi\\rangle',
        note:'Conjugating a sandwich takes the adjoint of the middle. For a Hermitian $A$ that changes nothing, so the number equals its own conjugate.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Check both routes', tex:'\\begin{aligned}\\text{matrix: }\\langle X\\rangle&=\\tfrac15\\begin{bmatrix}2&1\\end{bmatrix}\\begin{bmatrix}1\\\\2\\end{bmatrix}=\\tfrac45\\\\\\text{probabilities: }\\langle X\\rangle&=\\tfrac{9}{10}-\\tfrac{1}{10}=\\tfrac45\\end{aligned}',
        note:'For $|\\psi\\rangle=\\tfrac{1}{\\sqrt5}(2|0\\rangle+|1\\rangle)$: $X|\\psi\\rangle=\\tfrac{1}{\\sqrt5}(1,2)$, and $p(\\pm)=\\tfrac{(2\\pm1)^{2}}{10}$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.3.2 -- */
{ id:'m2-var', module:'M2', nav:'Variance and Sharp Observables', title:'Variance and Sharp Observables',
  objective:'Compute a variance and identify the states for which it vanishes.',
  keywords:'variance standard deviation spread sharp eigenstate certainty delta A observable',
  src:'L5 · expectation values and variance', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Observables'},
  {t:'title', text:'Variance and Sharp Observables'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figVariance(),
      caption:'The mean and the spread of $Z$ on $\\cos(\\theta/2)|0\\rangle+\\sin(\\theta/2)|1\\rangle$. At both ends the state is an eigenstate and the spread is zero.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Square before, or after?', html:'$\\langle A^{2}\\rangle$ squares the matrix before the sandwich. $\\langle A\\rangle^{2}$ squares the number after it. Using $\\langle A\\rangle^{2}$ for both gives zero spread on every state.'}]},
  ], right:[
    {t:'eq', key:true, label:'Variance', tex:'\\operatorname{Var}(A) = \\langle A^{2}\\rangle - \\langle A\\rangle^{2}, \\qquad \\Delta A = \\sqrt{\\operatorname{Var}(A)}',
      note:'The spread is zero exactly when $|\\psi\\rangle$ is an eigenstate of $A$. Then every reading gives the same number, and the reading is <b>sharp</b>.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\langle Z\\rangle &= 0, \\quad \\langle Z^{2}\\rangle = \\langle I\\rangle = 1 \\\\ \\operatorname{Var}(Z) &= 1 - 0 = 1 \\end{aligned}',
        note:'On $|+\\rangle$. Every Pauli squares to $I$, so for a Pauli $\\operatorname{Var}(A)=1-\\langle A\\rangle^{2}$ on any state.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The observable $Z$ and the state $\\tfrac12\\left(|0\\rangle+\\sqrt3\\,|1\\rangle\\right)$.<div class="nsep"></div>What is $\\operatorname{Var}(Z)$?',
        ask:{key:'m2-var', choices:['$\\tfrac34$','$\\tfrac14$','$1$'], answer:0,
          why:'$\\langle Z\\rangle=\\tfrac14-\\tfrac34=-\\tfrac12$, so $\\operatorname{Var}(Z)=1-\\tfrac14=\\tfrac34$.'}}]}
  ]}
]},

/* Worked example: the spread of X on a real state, by the formula and by the distribution. */
{ id:'m2-var-ex', module:'M2', nav:'Worked example · a spread computed two ways', title:'Worked Example: A Spread Computed Two Ways',
  objective:'Compute the variance of X on a state from the formula and again from the outcome distribution.',
  keywords:'worked example variance standard deviation X observable two routes distribution mean squared',
  src:'L5 · expectation values and variance', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: A Spread Computed Two Ways'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figVariance(),
      caption:'The figure shows the mean and spread of $Z$ on a family of states. The example computes the spread of $X$ on one state in the same way.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing $\\langle X^{2}\\rangle=\\langle X\\rangle^{2}=\\tfrac{16}{25}$. Then the variance is zero, which would mean every reading is the same. Square the matrix first: $X^{2}=I$.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=\\tfrac{1}{\\sqrt5}\\left(2|0\\rangle+|1\\rangle\\right)$, on which $\\langle X\\rangle=\\tfrac45$.<div class="nsep"></div>What is $\\Delta X$?',
      ask:{key:'m2-var-ex', choices:['$\\tfrac35$','$\\tfrac{9}{25}$','$0$'], answer:0,
        why:'$\\operatorname{Var}(X)=1-\\tfrac{16}{25}=\\tfrac{9}{25}$, and its square root is $\\tfrac35$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The two averages', tex:'\\langle X^{2}\\rangle=\\langle I\\rangle=1,\\qquad\\langle X\\rangle^{2}=\\left(\\tfrac45\\right)^{2}=\\tfrac{16}{25}',
        note:'$X^{2}=I$, and the sandwich of $I$ is the squared length of the state.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Subtract and take the root', tex:'\\operatorname{Var}(X)=1-\\tfrac{16}{25}=\\tfrac{9}{25},\\qquad\\Delta X=\\tfrac35',
        note:'The standard deviation has the same units as the readings.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Check from the distribution', tex:'\\begin{aligned}\\operatorname{Var}(X)&=\\left(1-\\tfrac45\\right)^{2}\\cdot\\tfrac{9}{10}+\\left(-1-\\tfrac45\\right)^{2}\\cdot\\tfrac{1}{10}\\\\&=\\tfrac{9}{250}+\\tfrac{81}{250}=\\tfrac{9}{25}\\end{aligned}',
        note:'The mean squared distance of each reading from the mean, weighted by $p(+)=\\tfrac{9}{10}$ and $p(-)=\\tfrac{1}{10}$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m2-code-obs', module:'M2', nav:'Observables in Code', title:'Observables in Code',
  objective:'Compute an expectation value by two routes, a variance, and a mean from the eigenvalues.',
  keywords:'code qiskit numpy program expectation value variance observable eigenvalues run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 2 · Observables'},
  {t:'title', text:'Observables in Code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-obs')}
]},

/* ---------------------------------------------------------------- 2.4.1 -- */
{ id:'m2-comm', module:'M2', nav:'Commutators and Compatibility', title:'Commutators and Compatibility',
  objective:'Compute a commutator and connect it to whether two observables share an eigenbasis.',
  keywords:'commutator compatible observables shared eigenbasis simultaneous sharp sequential measurement disturbance',
  src:'L5 · compatibility, commutators and uncertainty', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Compatibility and uncertainty'},
  {t:'title', text:'Commutators and Compatibility'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSequence(),
      caption:'Three measurements on $|0\\rangle$. The first is certain. The $X$ measurement leaves an $X$ eigenstate, so the last $Z$ is a coin.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Not a clumsy apparatus', html:'The reason is not that a measurement kicks the system. No state is an eigenvector of both $X$ and $Z$, so no preparation makes both readings certain.'}]},
  ], right:[
    {t:'eq', key:true, label:'Commutator', tex:'[A,B] = AB - BA',
      note:'Two observables are both sharp on one state when that state is an eigenvector of both. For Hermitian operators they share a whole eigenbasis exactly when $[A,B]=0$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} [X,Z] &= \\begin{bmatrix}0&-1\\\\1&0\\end{bmatrix} - \\begin{bmatrix}0&1\\\\-1&0\\end{bmatrix} \\\\ &= \\begin{bmatrix}0&-2\\\\2&0\\end{bmatrix} = -2iY \\end{aligned}',
        note:'The first matrix is $XZ$ and the second is $ZX$. The result is not zero, so no state has a sharp $X$ and a sharp $Z$ together.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$YZ=iX$.<div class="nsep"></div>What is $[Y,Z]$?',
        ask:{key:'m2-comm', choices:['$0$','$2iX$','$-2iX$'], answer:1,
          why:'$ZY=(YZ)^{\\dagger}=-iX$, so $[Y,Z]=iX-(-iX)=2iX$.'}}]}
  ]}
]},

/* Derivation: a shared eigenbasis forces a zero commutator, so a non-zero commutator rules one out. */
{ id:'m2-comm-b', module:'M2', nav:'Commutators and Compatibility (Derivation)', title:'Commutators and Compatibility (Derivation)',
  objective:'Derive that two observables with a shared eigenbasis commute, and use the converse direction on X and Z.',
  keywords:'derivation commutator shared eigenbasis diagonal matrices commute compatible contrapositive',
  src:'L5 · compatibility, commutators and uncertainty', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Compatibility and uncertainty'},
  {t:'title', text:'Commutators and Compatibility (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSequence(),
      caption:'Three measurements on $|0\\rangle$. Step 3 explains why the $X$ reading spoils the certainty of $Z$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Write both in the shared basis', tex:'A=\\sum_{k}a_{k}|k\\rangle\\langle k|,\\qquad B=\\sum_{k}b_{k}|k\\rangle\\langle k|',
      note:'If every $|k\\rangle$ is an eigenvector of both, both operators are diagonal in that basis.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Multiply in both orders', tex:'AB=\\sum_{j,k}a_{j}b_{k}|j\\rangle\\langle j|k\\rangle\\langle k|=\\sum_{k}a_{k}b_{k}|k\\rangle\\langle k|=BA',
        note:'$\\langle j|k\\rangle=\\delta_{jk}$ keeps only $j=k$. The numbers $a_{k}b_{k}$ do not care about order, so $[A,B]=0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Apply it to X and Z', tex:'[X,Z]=-2iY\\ne0\\;\\Longrightarrow\\;\\text{no common eigenvector}',
        note:'If $|\\psi\\rangle$ were an eigenvector of both, $[X,Z]|\\psi\\rangle$ would be zero. But it equals $-2iY|\\psi\\rangle$, and $Y^{2}=I$ means $Y|\\psi\\rangle\\ne0$. So no state gives both readings with certainty.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.4.2 -- */
{ id:'m2-uncert', module:'M2', nav:'The Uncertainty Relation', title:'The Uncertainty Relation',
  objective:'State the Robertson relation, check it on a family of states, and say what it does not claim.',
  keywords:'uncertainty relation robertson bound commutator spread product cauchy schwarz saturated',
  src:'L5 · Robertson uncertainty relation', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Compatibility and uncertainty'},
  {t:'title', text:'The Uncertainty Relation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figUncertainty(),
      caption:'The product $\\Delta X\\,\\Delta Z$ and the bound on $\\cos(\\theta/2)|0\\rangle+e^{i\\pi/4}\\sin(\\theta/2)|1\\rangle$. The product stays above the bound and touches it at three states: the two poles and the point on the equator.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'It is not about disturbance', html:'$\\Delta A$ and $\\Delta B$ come from two separate sets of runs on the same preparation. The relation is about two distributions, not about one apparatus spoiling another.'}]},
  ], right:[
    {t:'eq', key:true, label:'Robertson relation', tex:'\\Delta A \\,\\Delta B \\;\\ge\\; \\tfrac12\\left|\\langle [A,B]\\rangle\\right|',
      note:'It holds on every state. The proof is Cauchy-Schwarz from Chapter 1, applied to $A-\\langle A\\rangle I$ and $B-\\langle B\\rangle I$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} [X,Z] &= -2iY \\\\ \\Delta X\\,\\Delta Z &\\ge \\tfrac12\\left|\\langle -2iY\\rangle\\right| = \\left|\\langle Y\\rangle\\right| \\end{aligned}',
        note:'On $|0\\rangle$, $\\langle Y\\rangle=0$ and the bound says nothing, correctly: $Z$ is sharp there. The bound has content only where $\\langle Y\\rangle\\ne 0$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The state $|{+}i\\rangle$, on which $\\langle Y\\rangle=1$.<div class="nsep"></div>What lower bound does the relation give for $\\Delta X\\,\\Delta Z$?',
        ask:{key:'m2-uncert', choices:['$0$','$\\tfrac12$','$1$'], answer:2,
          why:'The bound is $|\\langle Y\\rangle|=1$. Here $\\Delta X=\\Delta Z=1$, so the state meets it exactly.'}}]}
  ]}
]},

/* Derivation: the Robertson relation from Cauchy-Schwarz on the two shifted states. */
{ id:'m2-uncert-b', module:'M2', nav:'The Uncertainty Relation (Derivation)', title:'The Uncertainty Relation (Derivation)',
  objective:'Derive the Robertson relation from the Cauchy-Schwarz inequality applied to the two shifted vectors.',
  keywords:'derivation robertson uncertainty relation cauchy schwarz shifted state variance imaginary part commutator',
  src:'L5 · Robertson uncertainty relation', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Compatibility and uncertainty'},
  {t:'title', text:'The Uncertainty Relation (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figUncertainty(),
      caption:'The product of the two spreads never falls below the bound. The steps beside it prove this for every state.'}
  ], right:[
    {t:'eq', label:'Step 1 · Two shifted vectors', tex:'|f\\rangle=(A-\\langle A\\rangle)|\\psi\\rangle,\\quad|g\\rangle=(B-\\langle B\\rangle)|\\psi\\rangle,\\qquad\\langle f|f\\rangle=\\operatorname{Var}(A),\\quad\\langle g|g\\rangle=\\operatorname{Var}(B)',
      note:'$A-\\langle A\\rangle$ is Hermitian, so $\\langle f|f\\rangle=\\langle(A-\\langle A\\rangle)^{2}\\rangle=\\langle A^{2}\\rangle-\\langle A\\rangle^{2}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Cauchy-Schwarz, then keep the imaginary part', tex:'\\operatorname{Var}(A)\\operatorname{Var}(B)\\ge\\left|\\langle f|g\\rangle\\right|^{2}\\ge\\left(\\operatorname{Im}\\langle f|g\\rangle\\right)^{2}=\\tfrac14\\left|\\langle f|g\\rangle-\\langle g|f\\rangle\\right|^{2}',
        note:'For any complex number, $|z|^{2}=(\\operatorname{Re}z)^{2}+(\\operatorname{Im}z)^{2}\\ge(\\operatorname{Im}z)^{2}$. $\\langle g|f\\rangle$ is the conjugate of $\\langle f|g\\rangle$, so their difference is $2i\\operatorname{Im}\\langle f|g\\rangle$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The difference is the commutator', tex:'\\langle f|g\\rangle-\\langle g|f\\rangle=\\langle\\psi|(A-\\langle A\\rangle)(B-\\langle B\\rangle)-(B-\\langle B\\rangle)(A-\\langle A\\rangle)|\\psi\\rangle=\\langle[A,B]\\rangle',
        note:'Multiply out both products. Every term that contains a number $\\langle A\\rangle$ or $\\langle B\\rangle$ appears in both and cancels.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · Take the square root', tex:'\\Delta A\\,\\Delta B\\ge\\tfrac12\\left|\\langle[A,B]\\rangle\\right|',
        note:'Both sides of Step 2 are not negative, so the square root keeps the inequality.'}]}
  ]}
]},

/* Worked example: the Robertson relation for X and Z on one state, which does not reach the bound. */
{ id:'m2-uncert-ex', module:'M2', nav:'Worked example · checking the bound', title:'Worked Example: Checking the Bound',
  objective:'Compute the means and spreads of X and Z on one state and compare their product with the Robertson bound.',
  keywords:'worked example robertson bound X Z spread product mean Y expectation complex phase check',
  src:'L5 · Robertson uncertainty relation', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: Checking the Bound'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figUncertainty(),
      caption:'The state of the example is the point $\\theta=\\pi/3$ of this family. There the product stays above the bound.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Dropping the $\\tfrac12$: the bound then reads $|\\langle -2iY\\rangle|=2|\\langle Y\\rangle|\\approx1.22$, which is larger than the product, and the relation seems to fail.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=\\tfrac12\\left(\\sqrt3\\,|0\\rangle+e^{i\\pi/4}|1\\rangle\\right)$ and the pair $X$, $Z$, with $[X,Z]=-2iY$.<div class="nsep"></div>What is the bound $\\tfrac12|\\langle[X,Z]\\rangle|$?',
      ask:{key:'m2-uncert-ex', choices:['$\\tfrac{\\sqrt6}{4}$','$\\tfrac{\\sqrt6}{2}$','$0$'], answer:0,
        why:'$\\tfrac12|\\langle -2iY\\rangle|=|\\langle Y\\rangle|=\\tfrac{\\sqrt6}{4}\\approx0.612$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The three means', tex:'\\begin{aligned}\\alpha^{*}\\beta&=\\tfrac{\\sqrt3}{4}e^{i\\pi/4}=\\tfrac{\\sqrt6}{8}(1+i)\\\\\\langle X\\rangle&=2\\operatorname{Re}(\\alpha^{*}\\beta)=\\tfrac{\\sqrt6}{4},\\quad\\langle Y\\rangle=2\\operatorname{Im}(\\alpha^{*}\\beta)=\\tfrac{\\sqrt6}{4},\\quad\\langle Z\\rangle=\\tfrac34-\\tfrac14=\\tfrac12\\end{aligned}',
        note:'For $\\alpha|0\\rangle+\\beta|1\\rangle$ the sandwiches of $X$ and $Y$ come from the cross term $\\alpha^{*}\\beta$. $e^{i\\pi/4}=(1+i)/\\sqrt2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The two spreads', tex:'\\Delta X=\\sqrt{1-\\tfrac{6}{16}}=\\tfrac{\\sqrt{10}}{4},\\qquad\\Delta Z=\\sqrt{1-\\tfrac14}=\\tfrac{\\sqrt3}{2}',
        note:'Every Pauli squares to $I$, so $\\operatorname{Var}=1-\\langle\\cdot\\rangle^{2}$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Compare', tex:'\\Delta X\\,\\Delta Z=\\tfrac{\\sqrt{30}}{8}\\approx0.685\\;\\ge\\;|\\langle Y\\rangle|=\\tfrac{\\sqrt6}{4}\\approx0.612',
        note:'The relation holds with room to spare. For a pure qubit state the squared product exceeds the squared bound by exactly $\\langle X\\rangle^{2}\\langle Z\\rangle^{2}$, which is not zero here.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.L4 --- */
{ id:'m2-lab-d2', module:'M2', nav:'Laboratory D2 — How Tight Is the Uncertainty Bound?', title:'Laboratory D2 — How Tight Is the Uncertainty Bound?',
  objective:'Let the reader set a state and two equatorial measurement directions, and compare the spread product with the Robertson bound.',
  keywords:'laboratory uncertainty relation robertson bound commutator spread product saturation equatorial directions',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Compatibility and uncertainty'},
  {t:'title', text:'Laboratory D2 — How Tight Is the Uncertainty Bound?'},
  {t:'small', html:'The state has Bloch vector $\\mathbf{r}(\\theta,\\varphi)$, and the two observables measured are $\\mathbf{n}\\cdot\\boldsymbol\\sigma$ and $\\mathbf{m}\\cdot\\boldsymbol\\sigma$, both directions set in the equatorial plane. The left panel is the Bloch picture; the right one is $\\Delta N\\,\\Delta M$ beside the Robertson bound as the angle between $\\mathbf{n}$ and $\\mathbf{m}$ sweeps from parallel to opposite. Find a state and an angle where the two curves touch, then move $\\theta$ and watch them separate again.'},
  {t:'lab', id:'D2'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m2-code-comm', module:'M2', nav:'Compatibility and Uncertainty in Code', title:'Compatibility and Uncertainty in Code',
  objective:'Compute a commutator, check the Robertson bound on one state, and see the order of two measurements matter.',
  keywords:'code qiskit numpy program commutator uncertainty robertson sequential measurement run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 2 · Compatibility and uncertainty'},
  {t:'title', text:'Compatibility and Uncertainty in Code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-comm')}
]},

/* ---------------------------------------------------------------- 2.5.1 -- */
{ id:'m2-pauli', module:'M2', nav:'The Pauli Operators', title:'The Pauli Operators',
  objective:'List the three Pauli operators with their eigenvalues and eigenstates, and say why each is both an observable and a gate.',
  keywords:'pauli matrices X Y Z hermitian unitary traceless square identity eigenstates spin stern gerlach',
  src:'L5 · spin-1/2 observables and Pauli matrices', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · The Pauli algebra'},
  {t:'title', text:'The Pauli Operators'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figAxes(),
      caption:'The three measurement directions of one qubit, one axis for each Pauli operator. Chapter 4 turns this picture into the Bloch sphere.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Where they come from', html:'They are the components of spin: $S_{a}=\\tfrac{\\hbar}{2}\\sigma_{a}$. A Stern-Gerlach magnet, which sorts atoms into two beams, measures one of them.'}]},
  ], right:[
    {t:'eq', key:true, label:'Pauli operators', tex:'X=\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix}, \\quad Y=\\begin{bmatrix}0&-i\\\\i&0\\end{bmatrix}, \\quad Z=\\begin{bmatrix}1&0\\\\0&-1\\end{bmatrix}',
      note:'Each is Hermitian, so it is an observable, and unitary, so it is also a gate. Each squares to $I$ and has trace $0$, so its eigenvalues are $+1$ and $-1$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Eigenstates', tex:'\\begin{aligned} X|\\pm\\rangle &= \\pm|\\pm\\rangle \\\\ Y|{\\pm}i\\rangle &= \\pm|{\\pm}i\\rangle \\\\ Z|0\\rangle &= |0\\rangle, \\quad Z|1\\rangle = -|1\\rangle \\end{aligned}',
        note:'Here $|\\pm\\rangle=(|0\\rangle\\pm|1\\rangle)/\\sqrt2$ and $|{\\pm}i\\rangle=(|0\\rangle\\pm i|1\\rangle)/\\sqrt2$: the three bases of Section 2.1.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The gate $Y$ acts on $|0\\rangle$.<div class="nsep"></div>What comes out?',
        ask:{key:'m2-pauli', choices:['$|1\\rangle$','$i|1\\rangle$','$-i|1\\rangle$'], answer:1,
          why:'$Y|0\\rangle$ is the first column of $Y$, which is $(0,i)$.'}}]}
  ]}
]},

/* Derivation: eigenvalues of a Pauli matrix from squaring to the identity and a zero trace. */
{ id:'m2-pauli-b', module:'M2', nav:'The Pauli Operators (Derivation)', title:'The Pauli Operators (Derivation)',
  objective:'Derive the eigenvalues of every Pauli matrix from two facts, and check an eigenvector of Y.',
  keywords:'derivation pauli eigenvalues square identity trace zero plus minus one eigenvector Y check',
  src:'L5 · spin-1/2 observables and Pauli matrices', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · The Pauli algebra'},
  {t:'title', text:'The Pauli Operators (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figAxes(),
      caption:'One axis for each Pauli operator. Along every axis the instrument reads $+1$ or $-1$, and the steps beside it show why.'}
  ], right:[
    {t:'eq', label:'Step 1 · Square the eigenvalue equation', tex:'\\sigma|v\\rangle=\\lambda|v\\rangle\\;\\Longrightarrow\\;|v\\rangle=\\sigma^{2}|v\\rangle=\\lambda^{2}|v\\rangle\\;\\Longrightarrow\\;\\lambda=\\pm1',
      note:'Apply $\\sigma$ twice. Since $\\sigma^{2}=I$ and $|v\\rangle\\ne0$, $\\lambda^{2}=1$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The trace picks one of each', tex:'\\lambda_{1}+\\lambda_{2}=\\operatorname{tr}\\sigma=0\\;\\Longrightarrow\\;\\{\\lambda_{1},\\lambda_{2}\\}=\\{+1,-1\\}',
        note:'The trace is the sum of the eigenvalues. Two values from $\\pm1$ that add to zero must be one $+1$ and one $-1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Check an eigenvector of Y', tex:'Y\\begin{bmatrix}1\\\\i\\end{bmatrix}=\\begin{bmatrix}0&-i\\\\i&0\\end{bmatrix}\\begin{bmatrix}1\\\\i\\end{bmatrix}=\\begin{bmatrix}-i\\cdot i\\\\i\\end{bmatrix}=\\begin{bmatrix}1\\\\i\\end{bmatrix}',
        note:'So $|{+}i\\rangle=(|0\\rangle+i|1\\rangle)/\\sqrt2$ has eigenvalue $+1$. The same product for $(1,-i)$ gives $(-1,i)$, which is $-1$ times it.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.5.2 -- */
{ id:'m2-paulialg', module:'M2', nav:'The Pauli Algebra', title:'The Pauli Algebra',
  objective:'Use the Pauli product rule to get any commutator or anticommutator without multiplying matrices.',
  keywords:'pauli algebra product rule commutator anticommutator cyclic levi civita identity operator basis',
  src:'L5 · Pauli algebra', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · The Pauli algebra'},
  {t:'title', text:'The Pauli Algebra'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figCycle(),
      caption:'The cyclic order $X\\to Y\\to Z\\to X$. With an arrow, the product of two is $i$ times the third; against it, $-i$ times the third.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Why it pays to know this', html:'Every one-qubit gate in Chapter 4 is $\\cos(\\theta/2)I-i\\sin(\\theta/2)\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma$. Composing two gates is then a Pauli product, done in your head.'}]},
  ], right:[
    {t:'eq', key:true, label:'Product rule', tex:'\\sigma_{i}\\sigma_{j} = \\delta_{ij}\\,I \\;+\\; i\\sum_{k}\\varepsilon_{ijk}\\,\\sigma_{k}',
      note:'Same index: the identity. Different indices: $i$ times the third, with $+$ in the cyclic order and $-$ against it.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} XY &= iZ, \\quad YX = -iZ \\\\ [X,Y] &= 2iZ, \\quad \\{X,Y\\} = XY+YX = 0 \\end{aligned}',
        note:'Two different Pauli operators <b>anticommute</b>: $\\sigma_{i}\\sigma_{j}=-\\sigma_{j}\\sigma_{i}$. By matrices, $XY=\\operatorname{diag}(i,-i)=iZ$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The product $ZX$.<div class="nsep"></div>What is it?',
        ask:{key:'m2-paulialg', choices:['$iY$','$-iY$','$Y$'], answer:0,
          why:'$Z\\to X$ follows the cycle, so the sign is $+i$ and $ZX=iY$.'}}]}
  ]}
]},

/* Worked example: a triple product and the square of a sum, both by the product rule. */
{ id:'m2-paulialg-ex', module:'M2', nav:'Worked example · products without matrices', title:'Worked Example: Products Without Matrices',
  objective:'Simplify a product of three Pauli operators and the square of a sum with the product rule alone.',
  keywords:'worked example pauli product rule triple product anticommute hadamard square cyclic order sign',
  src:'L5 · Pauli algebra', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: Products Without Matrices'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figCycle(),
      caption:'The cyclic order $X\\to Y\\to Z\\to X$. Every sign in the steps beside it is read off this picture.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing $XZ=iY$. The step $X\\to Z$ goes against the cycle, so $XZ=-iY$ and $ZX=+iY$. With the wrong sign the two do not cancel in Step 3.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'The product $XYZ$, and $H=\\tfrac{1}{\\sqrt2}(X+Z)$.<div class="nsep"></div>What is $XYZ$?',
      ask:{key:'m2-paulialg-ex', choices:['$iI$','$I$','$-iI$'], answer:0,
        why:'$YZ=iX$, so $XYZ=X(iX)=iX^{2}=iI$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The last two first', tex:'YZ=iX',
        note:'$Y\\to Z$ follows the cycle, so the sign is $+i$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Finish the triple product', tex:'XYZ=X(iX)=i\\,X^{2}=i\\,I',
        note:'A number moves freely past an operator, and every Pauli squares to $I$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The square of a sum', tex:'\\begin{aligned}H^{2}&=\\tfrac12\\left(X^{2}+XZ+ZX+Z^{2}\\right)\\\\&=\\tfrac12\\left(I-iY+iY+I\\right)=I\\end{aligned}',
        note:'Expand without changing the order of any product. $X$ and $Z$ anticommute: $XZ=-iY$ and $ZX=+iY$, so the two cross terms cancel and the Hadamard gate is its own inverse.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.5.3 -- */
{ id:'m2-ndotsigma', module:'M2', nav:'Spin Along an Arbitrary Direction', title:'Spin Along an Arbitrary Direction',
  objective:'Build the projectors for a measurement along an arbitrary axis and read off the outcome probability.',
  keywords:'n dot sigma arbitrary direction projector half identity plus axis bloch vector cos squared',
  src:'L5 · Stern-Gerlach experiment', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · The Pauli algebra'},
  {t:'title', text:'Spin Along an Arbitrary Direction'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figNdotR(),
      caption:'The probability of $+1$ against the angle $\\alpha$ between the instrument direction $\\mathbf{n}$ and the vector $\\mathbf{r}$ of the state. Aligned: certain. At a right angle: a coin.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Twice the angle', html:'Two orthogonal states sit at $\\alpha=\\pi$ in this picture, not at a right angle. The angle between the vectors is twice the angle between the states.'}]},
  ], right:[
    {t:'eq', key:true, label:'Projectors along a direction', tex:'P_{\\pm} = \\tfrac12\\left(I \\pm \\mathbf{n}\\cdot\\boldsymbol\\sigma\\right), \\qquad \\mathbf{n}\\cdot\\boldsymbol\\sigma = n_{x}X+n_{y}Y+n_{z}Z',
      note:'For a unit vector $\\mathbf{n}$, $(\\mathbf{n}\\cdot\\boldsymbol\\sigma)^{2}=I$, so the readings are again $\\pm1$ and $P_{\\pm}^{2}=P_{\\pm}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', key:true, label:'Probability', tex:'p(\\pm) = \\tfrac12\\left(1 \\pm \\mathbf{n}\\cdot\\mathbf{r}\\right), \\qquad r_{a} = \\langle\\sigma_{a}\\rangle',
        note:'Three measurable means answer every one-qubit projective measurement. For $|0\\rangle$, $\\mathbf{r}=(0,0,1)$, and an instrument $60^{\\circ}$ from $z$ gives $p(+)=\\tfrac12(1+\\tfrac12)=\\tfrac34$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The instrument points along $x$, $\\mathbf{n}=(1,0,0)$, and the state is $|0\\rangle$.<div class="nsep"></div>What is $p(+)$?',
        ask:{key:'m2-ndotsigma', choices:['$1$','$\\tfrac12$','$0$'], answer:1,
          why:'$\\mathbf{r}=(0,0,1)$, so $\\mathbf{n}\\cdot\\mathbf{r}=0$ and $p(+)=\\tfrac12$.'}}]}
  ]}
]},

/* Derivation: n.sigma squares to I, so P+ is a projector, and its sandwich is linear in the Bloch vector. */
{ id:'m2-ndotsigma-b', module:'M2', nav:'Spin Along an Arbitrary Direction (Derivation)', title:'Spin Along an Arbitrary Direction (Derivation)',
  objective:'Derive that the spin along a unit vector squares to the identity, that its half-sum with I is a projector, and the probability formula.',
  keywords:'derivation n dot sigma square identity product rule projector bloch vector probability linear',
  src:'L5 · Stern-Gerlach experiment', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · The Pauli algebra'},
  {t:'title', text:'Spin Along an Arbitrary Direction (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figNdotR(),
      caption:'The probability of $+1$ depends only on the angle between $\\mathbf{n}$ and $\\mathbf{r}$. Step 3 shows why: the formula contains only $\\mathbf{n}\\cdot\\mathbf{r}$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Square with the product rule', tex:'(\\mathbf{n}\\cdot\\boldsymbol\\sigma)^{2}=\\sum_{i,j}n_{i}n_{j}\\,\\sigma_{i}\\sigma_{j}=\\sum_{i,j}n_{i}n_{j}\\left(\\delta_{ij}I+i\\sum_{k}\\varepsilon_{ijk}\\sigma_{k}\\right)=|\\mathbf{n}|^{2}I=I',
      note:'$n_{i}n_{j}$ does not change when $i$ and $j$ swap, and $\\varepsilon_{ijk}$ changes sign, so every cross term cancels with its partner.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The half-sum is a projector', tex:'P_{+}^{2}=\\tfrac14\\left(I+2\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma+(\\mathbf{n}\\cdot\\boldsymbol\\sigma)^{2}\\right)=\\tfrac14\\left(2I+2\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma\\right)=P_{+}',
        note:'Use Step 1 for the last term. The same working gives $P_{-}^{2}=P_{-}$, and $P_{+}+P_{-}=I$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Sandwich it', tex:'p(+)=\\langle\\psi|P_{+}|\\psi\\rangle=\\tfrac12\\Big(1+\\sum_{a}n_{a}\\langle\\sigma_{a}\\rangle\\Big)=\\tfrac12\\left(1+\\mathbf{n}\\cdot\\mathbf{r}\\right)',
        note:'The sandwich is linear, $\\langle I\\rangle=1$, and $r_{a}=\\langle\\sigma_{a}\\rangle$ by definition.'}]}
  ]}
]},

/* Worked example: a tilted instrument on the plus state, by the dot product and by the eigenvector. */
{ id:'m2-ndotsigma-ex', module:'M2', nav:'Worked example · a tilted instrument', title:'Worked Example: A Tilted Instrument',
  objective:'Compute the outcome probability of a tilted measurement from the dot product, and check it with the eigenvector.',
  keywords:'worked example tilted measurement n dot sigma bloch vector plus state eigenvector half angle check',
  src:'L5 · Stern-Gerlach experiment', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: A Tilted Instrument'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figNdotR(),
      caption:'The example sits at $\\alpha=\\pi/6$ on this curve, where $p(+)=\\tfrac12(1+\\cos\\alpha)$.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Taking $\\cos^{2}$ of the angle between the vectors: $\\cos^{2}30^{\\circ}=\\tfrac34$. The state angle is half the vector angle, so the right value is $\\cos^{2}15^{\\circ}\\approx0.933$.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'The state $|+\\rangle$ and an instrument along $\\mathbf{n}=\\left(\\tfrac{\\sqrt3}{2},0,\\tfrac12\\right)$, which is $60^{\\circ}$ from $z$.<div class="nsep"></div>What is $p(+)$?',
      ask:{key:'m2-ndotsigma-ex', choices:['$\\tfrac{2+\\sqrt3}{4}$','$\\tfrac34$','$\\tfrac12$'], answer:0,
        why:'$\\mathbf{r}=(1,0,0)$, so $\\mathbf{n}\\cdot\\mathbf{r}=\\tfrac{\\sqrt3}{2}$ and $p(+)=\\tfrac12\\left(1+\\tfrac{\\sqrt3}{2}\\right)$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The Bloch vector of the state', tex:'\\mathbf{r}=\\left(\\langle X\\rangle,\\langle Y\\rangle,\\langle Z\\rangle\\right)=(1,0,0)',
        note:'$|+\\rangle$ is the $+1$ eigenstate of $X$, so $\\langle X\\rangle=1$ and the other two means are zero.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Use the formula', tex:'p(+)=\\tfrac12\\left(1+\\tfrac{\\sqrt3}{2}\\right)=\\tfrac{2+\\sqrt3}{4}\\approx0.933',
        note:'The angle between $\\mathbf{n}$ and $\\mathbf{r}$ is $30^{\\circ}$, and $\\cos30^{\\circ}=\\sqrt3/2$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Check with the eigenvector', tex:'\\begin{aligned}\\mathbf{n}\\cdot\\boldsymbol\\sigma&=\\begin{bmatrix}\\tfrac12&\\tfrac{\\sqrt3}{2}\\\\\\tfrac{\\sqrt3}{2}&-\\tfrac12\\end{bmatrix},\\quad|n_{+}\\rangle=\\begin{bmatrix}\\tfrac{\\sqrt3}{2}\\\\\\tfrac12\\end{bmatrix}\\\\\\left|\\langle n_{+}|+\\rangle\\right|^{2}&=\\tfrac{(\\sqrt3+1)^{2}}{8}=\\tfrac{2+\\sqrt3}{4}\\end{aligned}',
        note:'The $+1$ eigenvector is $(\\cos30^{\\circ},\\sin30^{\\circ})$, half the $60^{\\circ}$ tilt. The Born rule gives the same number.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.L5 --- */
{ id:'m2-lab-d3', module:'M2', nav:'Laboratory D3 — Measuring Along a Tilted Axis', title:'Laboratory D3 — Measuring Along a Tilted Axis',
  objective:'Let the reader set a state and an instrument direction independently, and read the outcome probability off the angle between them.',
  keywords:'laboratory n dot sigma tilted axis bloch vector instrument direction angle probability projector',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · The Pauli algebra'},
  {t:'title', text:'Laboratory D3 — Measuring Along a Tilted Axis'},
  {t:'small', html:'The state\'s Bloch vector $\\mathbf{r}$ and the instrument direction $\\mathbf{n}$ each have their own polar and azimuthal angle. The left panel is the Bloch picture; the right one is $p(+)=\\tfrac12(1+\\mathbf{n}\\cdot\\mathbf{r})$ against the angle between the two vectors, which the lab recovers from the dot product rather than from either slider alone. Line the two vectors up, then send them to a right angle and watch the reading become a coin.'},
  {t:'lab', id:'D3'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m2-code-pauli', module:'M2', nav:'The Pauli Algebra in Code', title:'The Pauli Algebra in Code',
  objective:'Check the Pauli properties, the product rule, and a measurement along a tilted direction.',
  keywords:'code qiskit numpy program pauli product rule anticommute direction projector run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 2 · The Pauli algebra'},
  {t:'title', text:'The Pauli Algebra in Code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-pauli')}
]},

/* ---------------------------------------------------------------- 2.6.1 -- */
{ id:'m2-position', module:'M2', nav:'Position and Momentum Operators', title:'Position and Momentum Operators',
  objective:'Write the position, momentum and free-particle Hamiltonian in the coordinate representation and distinguish a plane wave from a physical packet.',
  keywords:'coordinate representation position momentum operator wavefunction plane wave wave packet free particle Hamiltonian continuous spectrum hbar',
  src:'L5 · coordinate representation and the free particle', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Dynamics'},
  {t:'title', text:'Position and Momentum Operators'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figWavePacket(),
      caption:'An oscillation inside a decaying envelope. The oscillation gives the wave number; the envelope makes the squared norm finite, so the state can be normalised.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'A plane wave is not a state', html:'$e^{ikx}$ fills all of space, so its squared norm is infinite. A physical free particle is a <b>wave packet</b>: a continuous superposition of plane waves.'}]},
  ], right:[
    {t:'eq', key:true, label:'Position and momentum', tex:'(\\hat{x}\\psi)(x)=x\\psi(x), \\qquad (\\hat{p}\\psi)(x)=-i\\hbar\\frac{\\mathrm d\\psi}{\\mathrm dx}',
      note:'Position multiplies the function; momentum differentiates it. A free particle has only kinetic energy, $\\hat{H}_{0}=\\hat{p}^{2}/2m$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\hat{p}\\,e^{ikx} &= -i\\hbar\\,(ik)\\,e^{ikx} = \\hbar k\\,e^{ikx} \\\\ \\hat{H}_{0}\\,e^{ikx} &= \\frac{\\hbar^{2}k^{2}}{2m}\\,e^{ikx} \\end{aligned}',
        note:'The plane wave is an eigenfunction of momentum, with $p=\\hbar k$, and of the free-particle energy. The derivative turns a wavelength into a momentum.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$\\psi(x)=e^{3ix}$, in units with $\\hbar=1$.<div class="nsep"></div>What momentum does $\\hat{p}$ return?',
        ask:{key:'m2-position', choices:['$3$','$-3$','$3i$'], answer:0,
          why:'$-i\\,\\tfrac{\\mathrm d}{\\mathrm dx}e^{3ix}=-i(3i)\\,e^{3ix}=3\\,e^{3ix}$.'}}]}
  ]}
]},

/* Derivation: the commutator of position and momentum from the product rule. */
{ id:'m2-position-b', module:'M2', nav:'Position and Momentum Operators (Derivation)', title:'Position and Momentum Operators (Derivation)',
  objective:'Derive the commutator of position and momentum with the product rule, and check it on one function.',
  keywords:'derivation canonical commutator position momentum product rule derivative i hbar uncertainty',
  src:'L5 · coordinate representation and the free particle', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Dynamics'},
  {t:'title', text:'Position and Momentum Operators (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figWavePacket(),
      caption:'A wave packet has some spread in position and some in wave number. Step 3 is the reason neither spread can shrink to zero together with the other.'}
  ], right:[
    {t:'eq', label:'Step 1 · Apply the two orders to a function', tex:'\\hat{x}\\hat{p}\\,\\psi=x\\left(-i\\hbar\\,\\psi^{\\prime}\\right),\\qquad\\hat{p}\\hat{x}\\,\\psi=-i\\hbar\\,\\frac{\\mathrm d}{\\mathrm dx}\\left(x\\psi\\right)=-i\\hbar\\left(\\psi+x\\psi^{\\prime}\\right)',
      note:'In $\\hat{p}\\hat{x}$ the derivative acts on the product $x\\psi$, so the product rule gives two terms.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Subtract', tex:'[\\hat{x},\\hat{p}]\\,\\psi=-i\\hbar x\\psi^{\\prime}+i\\hbar\\psi+i\\hbar x\\psi^{\\prime}=i\\hbar\\,\\psi',
        note:'The terms with $\\psi^{\\prime}$ cancel. What is left holds for every $\\psi$, so $[\\hat{x},\\hat{p}]=i\\hbar$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Check on one function and conclude', tex:'\\begin{aligned}\\psi=x:\\quad\\hat{x}\\hat{p}\\,x-\\hat{p}\\hat{x}\\,x&=-i\\hbar x-(-2i\\hbar x)=i\\hbar x\\\\\\Delta x\\,\\Delta p&\\ge\\tfrac12\\left|\\langle i\\hbar\\rangle\\right|=\\tfrac{\\hbar}{2}\\end{aligned}',
        note:'$\\frac{\\mathrm d}{\\mathrm dx}x^{2}=2x$. Put the commutator into the Robertson relation of Section 2.4: the bound is the same for every state.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.6.2 -- */
{ id:'m2-schrod', module:'M2', nav:'The Schrödinger Equation', title:'The Schrödinger Equation',
  objective:'Go from the Schrodinger equation to the evolution operator and check that it is unitary.',
  keywords:'schrodinger equation hamiltonian evolution operator unitary exponential closed system energy',
  src:'L5 · closed-system time evolution', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Dynamics'},
  {t:'title', text:'The Schrödinger Equation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figPhaseCircle(),
      caption:'The $|1\\rangle$ amplitude of $|+\\rangle$ under $H=\\tfrac{\\omega}{2}Z$, measured against the $|0\\rangle$ amplitude, at four times. Its length stays $1/\\sqrt2$; only its angle turns, at rate $\\omega$.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Only energy differences matter', html:'Replacing $H$ by $H+cI$ multiplies $U(t)$ by $e^{-ict}$, which is a global phase. So a Hamiltonian may be shifted to any zero of energy.'}]},
  ], right:[
    {t:'eq', key:true, label:'Evolution', tex:'\\begin{aligned} i\\,\\frac{\\mathrm{d}}{\\mathrm{d}t}|\\psi(t)\\rangle &= H\\,|\\psi(t)\\rangle \\\\ |\\psi(t)\\rangle &= e^{-iHt}\\,|\\psi(0)\\rangle \\end{aligned}',
      note:'A closed system, with $\\hbar=1$ and $H$ fixed in time. $H$ is Hermitian, so $U(t)=e^{-iHt}$ is unitary and the state stays normalised.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} U(t) &= \\operatorname{diag}\\left(e^{-i\\omega t/2},\\,e^{i\\omega t/2}\\right) \\\\ U(t)|+\\rangle &\\equiv \\tfrac{1}{\\sqrt2}\\left(|0\\rangle+e^{i\\omega t}|1\\rangle\\right) \\end{aligned}',
        note:'For $H=\\tfrac{\\omega}{2}Z$, up to a global phase. $P(0)=\\tfrac12$ at every time: only the relative phase moves, and an $X$ measurement would see it.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The Hamiltonian $H$ is replaced by $H+5I$.<div class="nsep"></div>What happens to $P(0)$ at time $t$?',
        ask:{key:'m2-schrod', choices:['It does not change','It gains a factor $e^{-5it}$','It oscillates at rate $5$'], answer:0,
          why:'The shift multiplies the state by $e^{-5it}$, a global phase, and no probability changes.'}}]}
  ]}
]},

/* Derivation: the exponential solves the equation, and it is unitary because H is Hermitian. */
{ id:'m2-schrod-b', module:'M2', nav:'The Schrödinger Equation (Derivation)', title:'The Schrödinger Equation (Derivation)',
  objective:'Derive that the exponential of the Hamiltonian solves the Schrodinger equation and that it keeps the state normalised.',
  keywords:'derivation schrodinger equation exponential series derivative unitary hermitian adjoint norm conserved',
  src:'L5 · closed-system time evolution', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Dynamics'},
  {t:'title', text:'The Schrödinger Equation (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figPhaseCircle(),
      caption:'Under $H=\\tfrac{\\omega}{2}Z$ the amplitude turns but keeps its length, because $H$ is diagonal in this basis. Step 3 shows the general fact: the whole state keeps its length.'}
  ], right:[
    {t:'eq', label:'Step 1 · Differentiate the exponential', tex:'\\frac{\\mathrm d}{\\mathrm dt}e^{-iHt}=\\frac{\\mathrm d}{\\mathrm dt}\\sum_{n}\\frac{(-iHt)^{n}}{n!}=-iH\\sum_{n\\ge1}\\frac{(-iHt)^{n-1}}{(n-1)!}=-iH\\,e^{-iHt}',
      note:'Differentiate the power series term by term. Multiply by $i$: then $i\\frac{\\mathrm d}{\\mathrm dt}|\\psi(t)\\rangle=H|\\psi(t)\\rangle$, the Schrödinger equation.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The adjoint undoes it', tex:'U^{\\dagger}=\\left(e^{-iHt}\\right)^{\\dagger}=e^{iH^{\\dagger}t}=e^{iHt},\\qquad U^{\\dagger}U=e^{iHt}e^{-iHt}=I',
        note:'The adjoint conjugates $-i$ and takes $H^{\\dagger}=H$. Both exponents are multiples of the same $H$, so they add like numbers.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The length is kept', tex:'\\langle\\psi(t)|\\psi(t)\\rangle=\\langle\\psi(0)|U^{\\dagger}U|\\psi(0)\\rangle=\\langle\\psi(0)|\\psi(0)\\rangle=1',
        note:'For $H=\\tfrac{\\omega}{2}Z$, $U=\\operatorname{diag}(e^{-i\\omega t/2},e^{i\\omega t/2})$, and each diagonal entry has modulus one.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.6.3 -- */
{ id:'m2-stationary', module:'M2', nav:'Stationary States and Beats', title:'Stationary States and Beats',
  objective:'Show that an energy eigenstate is stationary and that a superposition of two oscillates at their difference.',
  keywords:'stationary state energy eigenstate superposition beat frequency difference relative phase oscillation',
  src:'L5 · stationary states and superpositions', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Dynamics'},
  {t:'title', text:'Stationary States and Beats'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figBeat(),
      caption:'Start in $|+\\rangle$ under $H=\\tfrac{\\omega}{2}Z$ and measure in the $X$ basis. $P(+)$ falls to zero at $\\omega t=\\pi$ and returns to one at $\\omega t=2\\pi$.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Watch in the right basis', html:'In the computational basis this state has $P(0)=\\tfrac12$ at every time, and the qubit looks dead. Only an $X$ or a $Y$ measurement sees the relative phase turn.'}]},
  ], right:[
    {t:'eq', label:'Stationary state', tex:'|E_{n}(t)\\rangle = e^{-iE_{n}t}\\,|E_{n}\\rangle',
      note:'An energy eigenstate only gains a global phase, so no probability of anything ever changes.'},
    {t:'reveal', at:1, items:[
      {t:'eq', key:true, label:'Two energies beat', tex:'\\begin{aligned} |\\psi(t)\\rangle &= c_{1}e^{-iE_{1}t}|E_{1}\\rangle + c_{2}e^{-iE_{2}t}|E_{2}\\rangle \\\\ &\\equiv c_{1}|E_{1}\\rangle + c_{2}\\,e^{-i(E_{2}-E_{1})t}|E_{2}\\rangle \\end{aligned}',
        note:'Pull out the first phase as a global one. What is left is a relative phase that turns at the energy <b>difference</b>.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'Two levels with $E_{1}=2$ and $E_{2}=5$, in units with $\\hbar=1$.<div class="nsep"></div>At what angular frequency does the relative phase turn?',
        ask:{key:'m2-stationary', choices:['$3$','$7$','$5$'], answer:0,
          why:'Only the difference $E_{2}-E_{1}=3$ is observable.'}}]}
  ]}
]},

/* Worked example: an X measurement on a two-level superposition oscillates at the energy difference. */
{ id:'m2-stationary-ex', module:'M2', nav:'Worked example · a beat in the X basis', title:'Worked Example: A Beat in the X Basis',
  objective:'Evolve an equal superposition of two energy levels and compute the probability of an X reading as a function of time.',
  keywords:'worked example beat energy difference relative phase X measurement probability cosine squared time',
  src:'L5 · stationary states and superpositions', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: A Beat in the X Basis'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figBeat(),
      caption:'This is the example with $\\omega=E_{2}-E_{1}=2$: $P(+)$ reaches zero at $\\omega t=\\pi$, which is $t=\\pi/2$.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Using the sum $E_{1}+E_{2}=4$ as the frequency. The phase $e^{-iE_{1}t}$ is global and drops out, so only the difference $2$ can appear.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$H=\\operatorname{diag}(E_{1},E_{2})$ with $E_{1}=1$, $E_{2}=3$, in units with $\\hbar=1$. The state starts as $|+\\rangle$ and is measured in the $X$ basis.<div class="nsep"></div>What is $P(+)$ at $t=\\pi/2$?',
      ask:{key:'m2-stationary-ex', choices:['$0$','$1$','$\\tfrac12$'], answer:0,
        why:'$P(+)=\\cos^{2}t$, and $\\cos(\\pi/2)=0$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Evolve and pull out a global phase', tex:'|\\psi(t)\\rangle=\\tfrac{1}{\\sqrt2}\\left(e^{-it}|0\\rangle+e^{-3it}|1\\rangle\\right)\\equiv\\tfrac{1}{\\sqrt2}\\left(|0\\rangle+e^{-2it}|1\\rangle\\right)',
        note:'Each energy eigenstate gains its own phase $e^{-iE_{n}t}$. Taking $e^{-it}$ outside leaves the relative phase $e^{-2it}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Project onto the plus state', tex:'\\langle +|\\psi(t)\\rangle=\\tfrac12\\left(1+e^{-2it}\\right),\\qquad P(+)=\\tfrac14\\left|1+e^{-2it}\\right|^{2}=\\tfrac14(2+2\\cos2t)=\\cos^{2}t',
        note:'$|1+e^{-iu}|^{2}=2+2\\cos u$, and $\\tfrac12(1+\\cos2t)=\\cos^{2}t$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Read off two times', tex:'t=\\tfrac{\\pi}{4}:\\;P(+)=\\tfrac12,\\qquad t=\\tfrac{\\pi}{2}:\\;P(+)=0',
        note:'At $t=\\pi/2$ the relative phase is $e^{-i\\pi}=-1$, so the state is $|-\\rangle$. In the $Z$ basis $P(0)=\\tfrac12$ at every time.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.6.4 -- */
{ id:'m2-well', module:'M2', nav:'The Infinite Square Well', title:'The Infinite Square Well',
  objective:'Derive the allowed states and energies of an infinite square well and distinguish an energy eigenstate from a superposition.',
  keywords:'infinite square well particle in a box boundary conditions quantisation eigenfunction energy discrete stationary superposition',
  src:'L5 · infinite square well', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Dynamics'},
  {t:'title', text:'The Infinite Square Well'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figWell(),
      caption:'The first three standing waves, each drawn at its energy level. The levels rise as $n^{2}$, not in equal steps.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'There is no $n=0$ state', html:'The sine with $n=0$ is the zero function, which cannot be normalised. The ground state is $n=1$, and its energy is not zero.'}]},
  ], right:[
    {t:'eq', key:true, label:'Standing waves', tex:'\\phi_{n}(x)=\\sqrt{\\frac{2}{a}}\\sin\\!\\left(\\frac{n\\pi x}{a}\\right), \\qquad n=1,2,\\ldots',
      note:'Inside $0<x<a$ the free equation holds, and the wavefunction must vanish at both walls. Only $k_{n}=n\\pi/a$ fits.'},
    {t:'eq', tex:'E_{n}=\\frac{\\hbar^{2}\\pi^{2}n^{2}}{2ma^{2}}'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} E_{2}/E_{1} &= 2^{2}/1^{2} = 4 \\\\ E_{2}-E_{1} &= 3E_{1} \\end{aligned}',
        note:'An equal mix of $\\phi_{1}$ and $\\phi_{2}$ beats with period $2\\pi\\hbar/(3E_{1})$. Either state alone has a density that never moves.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The same well.<div class="nsep"></div>What is $E_{3}/E_{1}$?',
        ask:{key:'m2-well', choices:['$3$','$9$','$6$'], answer:1,
          why:'The energies grow as $n^{2}$, and $3^{2}=9$.'}}]}
  ]}
]},

/* Derivation: boundary conditions give the allowed wave numbers, energies and normalisation. */
{ id:'m2-well-b', module:'M2', nav:'The Infinite Square Well (Derivation)', title:'The Infinite Square Well (Derivation)',
  objective:'Derive the allowed wave numbers, energies and normalisation of the infinite square well from its boundary conditions.',
  keywords:'derivation infinite square well boundary condition sine cosine wave number quantisation energy normalisation',
  src:'L5 · infinite square well', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Dynamics'},
  {t:'title', text:'The Infinite Square Well (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figWell(),
      caption:'Each standing wave fits a whole number of half wavelengths between the walls. Step 2 is where that whole number comes from.'}
  ], right:[
    {t:'eq', label:'Step 1 · Solve inside the well', tex:'-\\frac{\\hbar^{2}}{2m}\\phi^{\\prime\\prime}=E\\phi\\;\\Longrightarrow\\;\\phi(x)=A\\sin kx+B\\cos kx,\\qquad k=\\frac{\\sqrt{2mE}}{\\hbar}',
      note:'Inside $0<x<a$ there is no potential, so the equation is the free one. Its solutions are sines and cosines.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Make it vanish at both walls', tex:'\\phi(0)=B=0,\\qquad\\phi(a)=A\\sin ka=0\\;\\Longrightarrow\\;k_{n}=\\frac{n\\pi}{a},\\;n=1,2,\\ldots',
        note:'The first wall removes the cosine. The second needs a zero of the sine at $x=a$; $A=0$ would leave no particle at all.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Energy from the wave number', tex:'E_{n}=\\frac{\\hbar^{2}k_{n}^{2}}{2m}=\\frac{\\hbar^{2}\\pi^{2}n^{2}}{2ma^{2}}',
        note:'Invert $k=\\sqrt{2mE}/\\hbar$. Only the allowed $k_{n}$ are possible, so only these energies are.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 4 · Normalise', tex:'\\int_{0}^{a}A^{2}\\sin^{2}\\!\\frac{n\\pi x}{a}\\,\\mathrm dx=A^{2}\\cdot\\frac{a}{2}=1\\;\\Longrightarrow\\;A=\\sqrt{\\frac{2}{a}}',
        note:'$\\sin^{2}u=\\tfrac12(1-\\cos2u)$ with $u=n\\pi x/a$. The cosine runs over whole periods and integrates to zero.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.6.5 -- */
{ id:'m2-gate', module:'M2', nav:'Gates as Hamiltonian Evolution', title:'Gates as Hamiltonian Evolution',
  objective:'Read a driven-qubit Hamiltonian as a rotation axis and an angle, and identify what each control sets.',
  keywords:'driven qubit rabi drive strength detuning rotation axis pulse area gate calibration resonance',
  src:'L5 · driven qubit: Hamiltonians become gates', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Dynamics'},
  {t:'title', text:'Gates as Hamiltonian Evolution'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figDrive(),
      caption:'The rotation axis for four detunings at fixed drive strength. On resonance it lies in the equator; far detuned it points almost along $z$ and the drive barely moves the state.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Where a gate error comes from', html:'A pulse a few per cent too long turns a few per cent too far, the same way every time. This coherent error adds up over a circuit instead of averaging away.'}]},
  ], right:[
    {t:'eq', key:true, label:'Driven qubit', tex:'H = \\tfrac12\\left(\\Omega_{x}X + \\Omega_{y}Y + \\Delta Z\\right) = \\tfrac{\\Omega}{2}\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma',
      note:'Here $\\Omega=\\sqrt{\\Omega_{x}^{2}+\\Omega_{y}^{2}+\\Delta^{2}}$ and $\\mathbf{n}$ is the unit vector along $(\\Omega_{x},\\Omega_{y},\\Delta)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', key:true, label:'The gate', tex:'U(t) = \\cos\\!\\left(\\tfrac{\\Omega t}{2}\\right) I \\;-\\; i\\sin\\!\\left(\\tfrac{\\Omega t}{2}\\right)\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma',
        note:'The closed form of Chapter 1. The <b>pulse area</b> $\\Omega t$ sets the angle, the drive phase picks $X$ or $Y$, and the <b>detuning</b> $\\Delta$ tilts the axis toward $z$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A resonant pulse ($\\Delta=0$, $\\Omega_{y}=0$) with pulse area $\\Omega t=\\pi/2$ acts on $|0\\rangle$.<div class="nsep"></div>What is $P(1)$ afterwards?',
        ask:{key:'m2-gate', choices:['$\\tfrac12$','$1$','$\\tfrac14$'], answer:0,
          why:'$U=\\cos(\\pi/4)I-i\\sin(\\pi/4)X$, so $P(1)=\\sin^{2}(\\pi/4)=\\tfrac12$.'}}]}
  ]}
]},

/* Worked example: a detuned pulse with the drive equal to the detuning acts as a Hadamard and cannot flip the qubit. */
{ id:'m2-gate-ex', module:'M2', nav:'Worked example · a detuned pulse', title:'Worked Example: A Detuned Pulse',
  objective:'Compute the gate made by a detuned pulse, its effect on the ground state, and the largest population it can transfer.',
  keywords:'worked example detuning rabi drive rotation axis hadamard pulse area population detuned pulse',
  src:'L5 · driven qubit: Hamiltonians become gates', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: A Detuned Pulse'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figDrive(),
      caption:'The more the detuning, the more the axis tilts toward $z$. In the example the axis lies halfway between $x$ and $z$.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Timing the pulse from the drive alone, $\\Omega_{x}t=\\pi$, as if on resonance. With detuning the rate is $\\Omega$, not $\\Omega_{x}$, and the axis is tilted, so no pulse length gives $P(1)$ above $\\tfrac12$.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A drive with $\\Omega_{y}=0$ and $\\Delta=\\Omega_{x}>0$, and a pulse with $\\Omega t=\\pi$, acting on $|0\\rangle$.<div class="nsep"></div>What is $P(1)$ afterwards?',
      ask:{key:'m2-gate-ex', choices:['$\\tfrac12$','$1$','$0$'], answer:0,
        why:'The gate is $-iH$, and $H|0\\rangle=|+\\rangle$, so $P(1)=\\tfrac12$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The rate and the axis', tex:'\\Omega=\\sqrt{\\Omega_{x}^{2}+\\Delta^{2}}=\\sqrt2\\,\\Omega_{x},\\qquad\\mathbf{n}=\\tfrac{1}{\\sqrt2}(1,0,1),\\qquad\\mathbf{n}\\cdot\\boldsymbol\\sigma=\\tfrac{1}{\\sqrt2}(X+Z)=H',
        note:'Divide $(\\Omega_{x},0,\\Delta)$ by its length. The resulting operator is the Hadamard matrix.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The gate for this pulse', tex:'U=\\cos\\tfrac{\\pi}{2}\\,I-i\\sin\\tfrac{\\pi}{2}\\,H=-iH,\\qquad U|0\\rangle=-i|+\\rangle',
        note:'$\\Omega t=\\pi$ makes the cosine zero. The factor $-i$ is a global phase.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The population and its ceiling', tex:'P(1)=\\left|\\tfrac{1}{\\sqrt2}\\right|^{2}=\\tfrac12,\\qquad P(1)\\le n_{x}^{2}+n_{y}^{2}=\\frac{\\Omega_{x}^{2}}{\\Omega^{2}}=\\tfrac12',
        note:'In general $P(1)=(n_{x}^{2}+n_{y}^{2})\\sin^{2}(\\Omega t/2)$. Here the pulse already reaches the largest value this drive allows.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.6.6 -- */
realGallery({ id:'m2-real-mri', nav:'Dynamics Around Us',
  title:'Dynamics Around Us', eyebrow:'Module 2 \u00b7 Dynamics',
  objective:'Connect Hamiltonian evolution and the Larmor precession that an MRI scanner reads out.',
  keywords:'examples MRI magnetic resonance imaging larmor precession gyromagnetic ratio field strength unitary evolution',
  photo:{ k:'m2_mri', alt:'The scanner room of a hospital MRI machine, with the patient table beside the bore',
    cap:'An MRI scanner drives protons with a strong magnetic field and reads the frequency at which they precess.' },
  figs:[
    [figLarmor, 'The proton precession frequency $f=\\gamma B$ grows in step with the field strength; clinical scanners run at 0.5, 1.5 or 3 tesla.'],
    [figPrecess, 'A spin\u2019s Bloch vector precessing about the field direction $B$: the same $U(t)=e^{-iHt}$ that turns a Hamiltonian into a gate.']
  ],
  notes:[
    {t:'note', kind:'def', head:'A frequency, not a picture', html:'What an MRI scanner reads is a precession frequency $f=\\gamma B$, exactly the closed-form evolution of this section applied to a spin instead of a qubit gate.'},
    {t:'note', kind:'warn', head:'The field, not the tissue, sets the frequency', html:'Two different field strengths give two different precession frequencies on the very same tissue. The image comes from small, deliberate variations in $B$ across the body, not from the frequency being a property of what is imaged.'}
  ]}),

/* ---------------------------------------------------------------- 2.L2 --- */
{ id:'m2-lab-d', module:'M2', nav:'Laboratory D \u2014 Driving a Qubit', title:'Laboratory D \u2014 Driving a Qubit',
  objective:'Let the reader move the drive strength and the detuning and watch the population follow.',
  keywords:'laboratory rabi oscillation drive strength detuning population resonance pulse area pi pulse',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Dynamics'},
  {t:'title', text:'Laboratory D \u2014 Driving a Qubit'},
  {t:'small', html:'The qubit starts in $|0\\rangle$ under $H=\\tfrac12(\\Omega_{x}X+\\Delta Z)$. The left panel is the population of $|1\\rangle$ against time, with the elapsed time marked; the right one is the largest population the drive can ever reach, against the detuning. The transport runs the clock forward. Find the pulse length that flips the qubit, then detune and watch that pulse stop working.'},
  {t:'lab', id:'D'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m2-code-dynamics', module:'M2', nav:'Dynamics in Code', title:'Dynamics in Code',
  objective:'Evolve a state under a Hamiltonian, shift the energy by a constant, and drive a qubit with a pulse.',
  keywords:'code qiskit numpy program evolution hamiltonian unitary exponential rabi pulse detuning run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 2 · Dynamics'},
  {t:'title', text:'Dynamics in Code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-dynamics')}
]},

/* ---------------------------------------------------------------- 2.7.1 -- */
{ id:'m2-shots', module:'M2', nav:'Finite Shots and Estimation', title:'Finite Shots and Estimation',
  objective:'Give the standard error of a probability estimated from N shots and say what it is not.',
  keywords:'shots binomial standard error sampling noise estimate histogram confidence square root scaling',
  src:'L5 · finite-shot estimation', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Finite shots'},
  {t:'title', text:'Finite Shots and Estimation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figShots(),
      caption:'The standard error against the shot count, on decade axes. Both lines drop half a decade for every decade of shots: that is the square root.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Sampling is not noise', html:'Sampling error shrinks as $1/\\sqrt{N}$, even on a perfect device. Gate and readout errors are <b>systematic</b>: more shots make a wrong number more precise, not more right.'}]},
  ], right:[
    {t:'eq', key:true, label:'Standard error', tex:'K \\sim \\mathrm{Binomial}(N,p), \\qquad \\mathrm{SE}\\!\\left(\\tfrac{K}{N}\\right) = \\sqrt{\\frac{p(1-p)}{N}}',
      note:'Run $N$ shots and count $K$. The worst case is $p=\\tfrac12$, where $\\mathrm{SE}=1/(2\\sqrt{N})$: one more decimal place costs a hundred times the shots.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\mathrm{SE} = \\sqrt{0.25/1000} = 0.0158',
        note:'For $p$ near $\\tfrac12$ and $N=1000$. Two runs that differ by $0.02$ have not disagreed about anything.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$N=10\\,000$ shots of a circuit with $p=\\tfrac12$.<div class="nsep"></div>What is the standard error of $K/N$?',
        ask:{key:'m2-shots', choices:['$0.005$','$0.05$','$0.0005$'], answer:0,
          why:'$\\sqrt{0.25/10\\,000}=0.5/100=0.005$.'}}]}
  ]}
]},

/* Derivation: the standard error of a shot fraction from the variance of a sum of independent coins. */
{ id:'m2-shots-b', module:'M2', nav:'Finite Shots and Estimation (Derivation)', title:'Finite Shots and Estimation (Derivation)',
  objective:'Derive the standard error of an estimated probability from the variance of one shot and the independence of the shots.',
  keywords:'derivation standard error bernoulli variance independent shots sum binomial square root scaling',
  src:'L5 · finite-shot estimation', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Finite shots'},
  {t:'title', text:'Finite Shots and Estimation (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figShots(),
      caption:'The standard error against the shot count. Step 3 is where the square root in these lines comes from.'}
  ], right:[
    {t:'eq', label:'Step 1 · One shot is a coin', tex:'X_{i}\\in\\{0,1\\},\\quad\\Pr(X_{i}=1)=p:\\qquad\\mathbb{E}X_{i}=p,\\quad\\operatorname{Var}X_{i}=\\mathbb{E}X_{i}^{2}-p^{2}=p-p^{2}=p(1-p)',
      note:'Write $1$ for the outcome being counted. Since $X_{i}^{2}=X_{i}$, $\\mathbb{E}X_{i}^{2}=p$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Add independent shots', tex:'K=\\sum_{i=1}^{N}X_{i},\\qquad\\operatorname{Var}K=\\sum_{i=1}^{N}\\operatorname{Var}X_{i}=N\\,p(1-p)',
        note:'For independent shots the variances add. Each shot starts from a fresh preparation, so the shots are independent.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Divide by the shot count', tex:'\\operatorname{Var}\\!\\left(\\tfrac{K}{N}\\right)=\\frac{N\\,p(1-p)}{N^{2}}=\\frac{p(1-p)}{N},\\qquad\\mathrm{SE}=\\sqrt{\\frac{p(1-p)}{N}}',
        note:'Scaling a quantity by $1/N$ scales its variance by $1/N^{2}$. Check: $p=\\tfrac12$, $N=1000$ gives $\\sqrt{0.25/1000}\\approx0.0158$.'}]}
  ]}
]},

/* Worked example: how many shots a target standard error needs, for a known p and for the worst case. */
{ id:'m2-shots-ex', module:'M2', nav:'Worked example · planning the shot count', title:'Worked Example: Planning the Shot Count',
  objective:'Solve the standard-error formula for the shot count, for a known probability and for the worst case.',
  keywords:'worked example shot count planning standard error target precision worst case quadruple',
  src:'L5 · finite-shot estimation', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: Planning the Shot Count'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figShots(),
      caption:'Reading a line of this figure backwards gives the shot count for a target error. The steps beside it do the same with the formula.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Doubling the shots to halve the error. The error falls as $1/\\sqrt{N}$, so halving it takes four times the shots.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'An outcome with $p=0.2$ is to be estimated with a standard error of $0.01$.<div class="nsep"></div>How many shots does that take?',
      ask:{key:'m2-shots-ex', choices:['$1600$','$400$','$16\\,000$'], answer:0,
        why:'$N=p(1-p)/\\mathrm{SE}^{2}=0.16/0.0001=1600$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Solve the formula for the shot count', tex:'\\mathrm{SE}=\\sqrt{\\frac{p(1-p)}{N}}\\;\\Longrightarrow\\;N=\\frac{p(1-p)}{\\mathrm{SE}^{2}}',
        note:'Square both sides, then multiply across.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Put in the numbers', tex:'N=\\frac{0.2\\cdot0.8}{0.01^{2}}=\\frac{0.16}{0.0001}=1600',
        note:'If $p$ is not known in advance, use the worst case $p=\\tfrac12$: $N=0.25/0.0001=2500$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Halve the error', tex:'\\mathrm{SE}=0.005:\\qquad N=\\frac{0.16}{0.005^{2}}=6400=4\\times1600',
        note:'The target appears squared in the denominator. Each extra decimal place of precision costs a hundred times the shots.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.7.2 -- */
realGallery({ id:'m2-real-geiger', nav:'Finite Shots Around Us',
  title:'Finite Shots Around Us', eyebrow:'Module 2 · Finite shots',
  objective:'Show the standard-error square-root law on a counting instrument the reader has met outside a laboratory.',
  keywords:'examples geiger counter radioactive decay poisson counting statistics standard error square root',
  photo:{ k:'m2_geiger', alt:'A handheld Geiger counter held near a rock sample',
    cap:'A Geiger counter counts decays one click at a time; the count total has the same $\\sqrt{N}$ spread as a shot count.' },
  figs:[
    [figShotSE, 'The standard error of a $p=\\tfrac12$ shot fraction against the shot count, on log axes: half a decade of drop for every decade of shots.'],
    [figGeigerCounts, 'Counts at 4 counts/s scatter about the mean $\\lambda t$; the band is one standard deviation, $\\pm\\sqrt{\\lambda t}$, and a real trace leaves it about a third of the time.']
  ],
  notes:[
    {t:'note', kind:'def', head:'One counting law, two instruments', html:'A qubit measured $N$ times and a detector counting decays for a time $t$ are both binomial-style counting: the spread of the total grows like $\\sqrt{N}$ (or $\\sqrt{\\lambda t}$), not like $N$ itself.'},
    {t:'note', kind:'warn', head:'A click is not noise in the bad sense', html:'The clicks arrive at random even from a perfectly working counter. A wider spread than $\\sqrt{N}$ predicts would point to a real problem; the $\\sqrt{N}$ spread itself is just what counting is.'}
  ]}),

/* ---------------------------------------------------------------- code --- */
{ id:'m2-code-shots', module:'M2', nav:'Finite Shots in Code', title:'Finite Shots in Code',
  objective:'Compute a standard error, the shots a precision needs, and the exact chance that an estimate lands near the truth.',
  keywords:'code qiskit numpy program shots standard error binomial precision estimate run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 2 · Finite shots'},
  {t:'title', text:'Finite Shots in Code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-shots')}
]},

/* ---------------------------------------------------------------- 2.7.1 -- */
{ id:'m2-quick', module:'M2', nav:'Quick Check', title:'Quick Check',
  objective:'Check the module ideas with twelve short predictions.',
  keywords:'quick check predict born rule measurement collapse expectation variance commutator pauli algebra shots',
  budget:'A set of twelve prediction cards; the questions carry no figure.',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Quick check'},
  {t:'title', text:'Quick Check'},
  {t:'grid', cols:4, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Born rule', html:'$|\\psi\\rangle=\\tfrac{1}{\\sqrt5}(|0\\rangle+2i|1\\rangle)$. Find $p(1)$.',
      ask:{key:'m2-qc0', choices:['$\\tfrac15$','$\\tfrac45$','$-\\tfrac45$'], answer:1,
        why:'$|2i/\\sqrt5|^{2}=4/5$.'}}],
    [{t:'note', kind:'def', head:'Measurement basis', html:'$|1\\rangle$ measured in $X$. Find $p(-)$.',
      ask:{key:'m2-qc1', choices:['$0$','$\\tfrac12$','$1$'], answer:1,
        why:'$\\langle -|1\\rangle=-1/\\sqrt2$.'}}],
    [{t:'note', kind:'def', head:'Repeated measurement', html:'$Z$ on $|+\\rangle$ gives $-1$, then $Z$ again. Find $p(-1)$.',
      ask:{key:'m2-qc2', choices:['$\\tfrac12$','$1$','$0$'], answer:1,
        why:'Collapse to $|1\\rangle$.'}}],
    [{t:'note', kind:'def', head:'Expectation value', html:'$Z$ on $|1\\rangle$. Find $\\langle Z\\rangle$.',
      ask:{key:'m2-qc3', choices:['$1$','$0$','$-1$'], answer:2,
        why:'$|1\\rangle$ has eigenvalue $-1$.'}}],
    [{t:'note', kind:'def', head:'Sharp observable', html:'$Z$ on the eigenstate $|0\\rangle$. Find $\\operatorname{Var}(Z)$.',
      ask:{key:'m2-qc4', choices:['$0$','$\\tfrac12$','$1$'], answer:0,
        why:'Zero spread on an eigenstate.'}}],
    [{t:'note', kind:'def', head:'Commutator', html:'$XY=iZ$, $YX=-iZ$. Find $[X,Y]$.',
      ask:{key:'m2-qc5', choices:['$0$','$2iZ$','$iZ$'], answer:1,
        why:'$iZ-(-iZ)=2iZ$.'}}],
    [{t:'note', kind:'def', head:'Pauli algebra', html:'Find the product $YZ$.',
      ask:{key:'m2-qc6', choices:['$iX$','$-iX$','$X$'], answer:0,
        why:'Cyclic order $Y\\to Z\\to X$.'}}],
    [{t:'note', kind:'def', head:'Spin along z', html:'$\\mathbf{n}=(0,0,1)$, state $|+\\rangle$. Find $p(+)$.',
      ask:{key:'m2-qc7', choices:['$1$','$\\tfrac12$','$0$'], answer:1,
        why:'$\\mathbf{n}\\cdot\\mathbf{r}=0$.'}}],
    [{t:'note', kind:'def', head:'Beat frequency', html:'$E_{1}=1$, $E_{2}=6$, $\\hbar=1$. Find the beat rate.',
      ask:{key:'m2-qc8', choices:['$5$','$6$','$7$'], answer:0,
        why:'Only $E_{2}-E_{1}$ shows.'}}],
    [{t:'note', kind:'def', head:'Infinite well', html:'The square well. Find $E_{4}/E_{1}$.',
      ask:{key:'m2-qc9', choices:['$4$','$8$','$16$'], answer:2,
        why:'Energies grow as $n^{2}$.'}}],
    [{t:'note', kind:'def', head:'Shot noise', html:'$N=2500$, $p=\\tfrac12$. Find the standard error.',
      ask:{key:'m2-qc10', choices:['$0.01$','$0.1$','$0.001$'], answer:0,
        why:'$\\sqrt{0.25/2500}$.'}}],
    [{t:'note', kind:'def', head:'Resonant pulse', html:'Pulse area $\\Omega t=\\pi$ on $|0\\rangle$. Find $P(1)$.',
      ask:{key:'m2-qc11', choices:['$0$','$\\tfrac12$','$1$'], answer:2,
        why:'A full $\\pi$ pulse flips it.'}}]
  ]}
]},

/* ---------------------------------------------------------------- 2.8.1 -- */
{ id:'m2-synth', module:'M2', nav:'Summary', title:'Summary',
  objective:'Collect the two postulates this chapter added and the four errors it exists to prevent.',
  keywords:'summary module 2 review born rule projective measurement expectation commutator evolution shots',
  steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Summary'},
  {t:'title', text:'Summary'},
  {t:'fig', frame:true, svg:()=>figLoop(),
    caption:'One run of a quantum computer, and where each part of this chapter sits in it. Everything in chapters 4, 5 and 6 is a way of choosing the middle two boxes so that the last one returns something useful.'},
  {t:'grid', cols:4, gap:'20px', items:[
    [{t:'card', head:'Reading out', items:[
      {t:'small', html:'$p(a)=\\langle\\psi|P_{a}|\\psi\\rangle$, with orthogonal projectors that add to the identity. The outcomes are the eigenvalues. Afterwards the state is $P_{a}|\\psi\\rangle$, put back to length one.'}]}],
    [{t:'card', head:'Averages', items:[
      {t:'small', html:'$\\langle A\\rangle=\\langle\\psi|A|\\psi\\rangle$ is a mean over repetitions, usually not a possible reading. $\\operatorname{Var}(A)=\\langle A^{2}\\rangle-\\langle A\\rangle^{2}$, and it vanishes exactly on the eigenstates.'}]}],
    [{t:'card', head:'Compatibility', items:[
      {t:'small', html:'$[A,B]=0$ exactly when the two share an eigenbasis, on every state of which both are sharp. Otherwise $\\Delta A\\,\\Delta B\\ge\\tfrac12|\\langle[A,B]\\rangle|$ — a statement about two distributions, not about a clumsy instrument.'}]}],
    [{t:'card', head:'Evolution', items:[
      {t:'small', html:'$U(t)=e^{-iHt}$, unitary because $H$ is Hermitian. An energy eigenstate is stationary; two of them beat at their difference. A gate is a Hamiltonian run for a chosen time.'}]}]
  ]},
  {t:'reveal', at:1, items:[
    {t:'grid', cols:2, gap:'24px', items:[
      [{t:'note', kind:'ok', head:'Six lines to be able to write without looking', html:'$p(n)=|\\langle n|\\psi\\rangle|^{2}$ &nbsp;·&nbsp; $|\\psi_{a}\\rangle=P_{a}|\\psi\\rangle/\\sqrt{p(a)}$ &nbsp;·&nbsp; $\\langle A\\rangle=\\langle\\psi|A|\\psi\\rangle$ &nbsp;·&nbsp; $\\sigma_{i}\\sigma_{j}=\\delta_{ij}I+i\\varepsilon_{ijk}\\sigma_{k}$ &nbsp;·&nbsp; $U(t)=e^{-iHt}$ &nbsp;·&nbsp; $\\mathrm{SE}=\\sqrt{p(1-p)/N}$.'}],
      [{t:'note', kind:'warn', head:'Four errors that cost a whole question', html:'Squaring an amplitude instead of its modulus. Reporting an expectation value as though an instrument could return it. Reading the uncertainty relation as a statement about disturbing the system. And treating a histogram of counts as the distribution rather than as an estimate of it.'}]
    ]}
  ]},
  {t:'reveal', at:2, items:[
    {t:'note', kind:'def', head:'What comes next', html:'Everything here assumed the system is alone and its state is a single vector. Chapter 3 drops both: a system that is one half of a larger, entangled one has no vector of its own, and describing it needs the density operator. That is also where a measurement whose result was thrown away finally gets a proper description.'}
  ]}
]},

/* ---------------------------------------------------------------- 2.8.1b - */
{ id:'m2-projects', module:'M2', nav:'Projects to Try', title:'Projects to Try',
  dark:true, objective:'Offer four optional projects that use the module’s postulates on a simulated qubit.',
  keywords:'projects numpy qiskit born rule sequential measurement rabi calibration beats energy levels',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Projects'},
  {t:'title', text:'Projects to Try'},
  {t:'raw', html:()=>PROJECTS.deck('m2', [
    {title:'How many shots does a digit cost?', glyph:GM2.coin,
     aim:'Turn the standard-error formula into a shot budget, and see the counted frequency wander around the exact Born probability.',
     learn:['Sampling a Born probability with a simulated random number generator.',
            'The standard error $\\sqrt{p(1-p)/N}$ as a function of the shot count.',
            'Why the same code run twice gives two different answers.'],
     steps:['Pick a state, for example $|\\psi\\rangle=\\cos(\\theta/2)|0\\rangle+e^{i\\varphi}\\sin(\\theta/2)|1\\rangle$, and compute the exact $p(0)=\\cos^2(\\theta/2)$ by hand from the amplitudes.',
            'Draw $N$ samples with `np.random.random(N) < p`, for $N=10,\\,100,\\,1000,\\,10\\,000$, and record the counted frequency each time.',
            'Plot $|\\text{frequency}-p|$ against $N$ on log-log axes and compare its slope with $-\\tfrac12$.',
            'Repeat the whole run with a fixed seed, then repeat it again without one, and compare the two frequencies at the smallest $N$.'],
     look:'The error shrinks like $1/\\sqrt{N}$ on average but not on every run: a single small-$N$ trial can land closer to the truth than a larger one, and only the seeded pair reproduces the same number twice. Ask how many shots one more correct decimal place costs.'},
    {title:'Does the order of two measurements matter?', glyph:GM2.seq,
     aim:'Simulate two measurements in a row on the same qubit and find out when the second one is affected by the first.',
     learn:['Collapsing a state vector onto a projector and renormalising it.',
            'Reading a probability from the collapsed state, not from the original one.',
            'The link between a nonzero commutator and a disturbed second reading.'],
     steps:['Write a function that measures a state vector in a chosen Pauli basis, returns a sampled outcome, and returns the post-measurement state.',
            'Start in $|0\\rangle$, measure in $X$, then measure the result in $Z$. Repeat 2000 times and record the fraction of $Z=0$ outcomes.',
            'Repeat the whole experiment measuring $Z$ then $Z$ again instead, and compare the fraction of second-reading agreements.',
            'Compute $[X,Z]$ once, by matrix multiplication, and connect its size to what the simulation showed.'],
     look:'Measuring $Z$ twice in a row agrees every time; measuring $X$ then $Z$ is a coin flip on the second reading regardless of how the qubit started. The disagreement traces back to $[X,Z]\\neq0$, not to any imperfection added to the simulation.'},
    {title:'Calibrate a $\\pi$ pulse by search', glyph:GM2.rabi,
     aim:'Find the pulse length that flips a driven qubit by scanning the closed-form population instead of quoting the formula for it.',
     learn:['The closed form $P(1)=(\\Omega_x/\\Omega)^2\\sin^2(\\Omega t/2)$ for a driven qubit.',
            'A one-dimensional search for the time that maximises a function.',
            'What a wrong Hamiltonian looks like on the same plot.'],
     steps:['Fix $\\Omega_x=1$ and $\\Delta=0$ and evaluate $P(1)$ on a fine grid of $t$ from $0$ to $10$.',
            'Find the grid point where $P(1)$ is largest, and compare that time with $\\pi/\\Omega$ computed directly.',
            'Repeat the search at $\\Delta=0.5$ and $\\Delta=1.5$, keeping $\\Omega_x=1$, and record the largest $P(1)$ reached at each.',
            'Build the full $2\\times2$ unitary $U(t)=\\cos(\\Omega t/2)I-i\\sin(\\Omega t/2)\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma$ with NumPy and confirm it reproduces the same $P(1)$ by applying it to $|0\\rangle$ directly.'],
     look:'The searched time matches $\\pi/\\Omega$ to the grid resolution, and the ceiling drops fast as $\\Delta$ grows: at $\\Delta=1.5$ with $\\Omega_x=1$ the qubit can no longer be flipped by any pulse length at all. A calibration done once on resonance is wrong at every other detuning.'},
    {title:'Watch two energy levels beat', glyph:GM2.beat,
     aim:'Build a two-level Hamiltonian, evolve a superposition of its eigenstates, and read the beat frequency off the result.',
     learn:['Diagonalising a $2\\times2$ Hermitian matrix with NumPy.',
            'Evolving a state with the matrix exponential of $-iHt$.',
            'The claim that only energy differences are observable.'],
     steps:['Build a Hermitian $H$ with eigenvalues $E_1=1$ and $E_2=4$ in some basis that is not $Z$, for example $H=2I+1.5X+0.5Z$, and check its eigenvalues with `np.linalg.eigh`.',
            'Prepare the equal superposition of its two eigenvectors and evolve it with `scipy.linalg.expm(-1j*H*t)` over a range of $t$.',
            'Measure $\\langle Z\\rangle(t)$ along the way and find the period of its oscillation.',
            'Shift $H$ by $H+10I$ and rerun the whole evolution; compare $\\langle Z\\rangle(t)$ before and after the shift.'],
     look:'The oscillation period matches $2\\pi/(E_2-E_1)$ and not $2\\pi/E_2$ or $2\\pi/E_1$ alone. Shifting $H$ by a multiple of the identity changes neither the period nor a single value of $\\langle Z\\rangle(t)$, because a global phase carries no observable consequence.'}
  ])}
]},

/* ---------------------------------------------------------------- 2.8.2 -- */
{ id:'m2-shapes', module:'M2', nav:'Question Types', title:'Question Types',
  objective:'Name the recurring question types of chapter 2 and the method each is answered by.',
  keywords:'question types taxonomy shapes method examination practice born projective expectation commutator evolution shots',
  steps:1, blocks:[
  {t:'eyebrow', text:'Module 2 · Summary and practice'},
  {t:'title', text:'Question Types'},
  {t:'small', html:'Six shapes keep coming back, and a seventh — a <b>full-length question</b> — puts three to five of them in one statement, usually as one experiment worked from preparation to reported number. Name the shape before starting; the method for each is fixed.'},
  {t:'grid', cols:3, gap:'22px', items:[
    [{t:'drilltypes', module:'M2', from:0, to:2}],
    [{t:'drilltypes', module:'M2', from:2, to:4}],
    [{t:'drilltypes', module:'M2', from:4, to:6}]
  ]},
  {t:'reveal', at:1, items:[
    {t:'note', kind:'ok', head:'The check that catches most of it', html:'Probabilities add to one, a variance is never negative, an expectation value of a $\\pm1$ observable lies in $[-1,1]$, and a Hermitian operator has real eigenvalues. Four one-line tests, and between them they catch nearly every arithmetic slip this chapter can produce.'}
  ]}
]}

];

window.SCENES_M2 = SC;
})();
