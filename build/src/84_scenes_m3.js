/* ==========================================================================
   Module 3 — Mixed states and entanglement.

   Chapters 1 and 2 assumed the system is alone and its state is one vector.
   Both assumptions fail as soon as a qubit sits next to anything else, and
   this chapter replaces the vector with an operator that survives.

   Four things in here are the ones students get wrong, and each has a scene of
   its own. A density operator does not remember which preparation produced it,
   so two different stories about the same matrix are the same physics. A part
   of a pure whole is genuinely mixed, and that mixedness is not noise and not
   ignorance about a classical fact. A channel is not a mistake in the theory;
   it is what a unitary looks like when part of the world is ignored. And a
   Bell correlation is not a signal: the reduced state of one qubit does not
   move when the other is measured, and no message crosses.

   The chapter is written so that it can be read after chapter 4 as well as
   before it, which is what the course map promises. Nothing in it needs the
   Bloch sphere; where a picture of the ball helps, it is drawn as a
   cross-section and derived from the three Pauli means chapter 2 already has.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const R2 = Math.SQRT1_2;

/* ---------------------------------------------------------------- figures --
   Each is a function, so the palette is the one in force when it is drawn. */

/* A box diagram has no axes to stretch, so when a slide grows its figure into
   the spare height of the column, the diagram keeps its size and is centred in
   the taller frame. Chapter 2's helper: a `line` is a path that starts with an
   absolute move, so shifting that first point shifts the whole wire. */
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
   the traces the dark-page tints. Along cos(theta)|00> + sin(theta)|11> the
   pair stays pure while the purity of one qubit falls to one half at the
   maximally entangled point. */
const NAVY = {axis:'rgba(239,231,216,.34)', tick:'#9EACB9', name:'#E6E2D9'};
function figOpening(){
  const a = P.Axes({w:520, h:330, xr:[0,Math.PI/2], yr:[0,1.25], grid:false, chrome:NAVY,
    xlabel:'\\theta', xpi:Math.PI/4, yticksOverride:[0,0.5,1], pad:{l:44,r:26,t:24,b:40}});
  // the pair: one pure state all the way along
  a.curve(()=>1, {color:'#4FBECE', width:2.4, n:300, anim:{delay:0, sweep:'#D9F3F7'}});
  // one qubit of it: mixed everywhere except at the ends
  a.curve(t=>Math.cos(t)**4+Math.sin(t)**4, {color:'#82C27B', width:2.2, n:600, anim:{delay:.4, sweep:'#E4F4E1'}});
  a.note(Math.PI/4, 1.12, '\\operatorname{Tr}\\rho_{AB}^{2}', {fs:15, color:'#4FBECE', anchor:'middle', tex:true});
  a.note(Math.PI/4, 0.36, '\\operatorname{Tr}\\rho_{A}^{2}', {fs:15, color:'#82C27B', anchor:'middle', tex:true});
  return a.svg();
}

/* The one-qubit density matrix, with its four entries named. The diagonal is
   what a computational-basis reading returns; the off-diagonal is what an X or
   a Y reading sees, and it is the only place a relative phase survives. */
function figRho(){
  return growBlocks({w:740,h:250,items:[
    {t:'box',x:200,y:46,w:150,h:70,label:'p_{0}',tex:true,fs:18,color:C.in},
    {t:'box',x:350,y:46,w:150,h:70,label:'c',tex:true,fs:18,color:C.mid},
    {t:'box',x:200,y:116,w:150,h:70,label:'c^{*}',tex:true,fs:18,color:C.mid},
    {t:'box',x:350,y:116,w:150,h:70,label:'p_{1}',tex:true,fs:18,color:C.in},
    {t:'text',x:275,y:36,label:'|0\\rangle',tex:true,fs:13},
    {t:'text',x:425,y:36,label:'|1\\rangle',tex:true,fs:13},
    {t:'text',x:190,y:88,anchor:'end',label:'\\langle 0|',tex:true,fs:13},
    {t:'text',x:190,y:158,anchor:'end',label:'\\langle 1|',tex:true,fs:13},
    {t:'text',x:275,y:222,label:'populations',fs:12,color:C.in},
    {t:'text',x:425,y:222,label:'coherences',fs:12,color:C.mid},
    {t:'text',x:520,y:80,anchor:'start',label:'what a Z reading returns',fs:12},
    {t:'text',x:520,y:158,anchor:'start',label:'what an X or Y reading sees',fs:12}
  ]});
}

/* Which qubit matrices are states. With a real coherence the condition is one
   inequality, and the region it cuts out is a half disc. Isotropic, because
   the shape of that region is the claim. */
function figPhysical(){
  /* 400 px over an x span of 1.60 and 240 px over a y span of 0.96: both
     250 px to the unit, so the boundary is a genuine half circle. */
  const a = P.Axes({w:480,h:314,xr:[-0.30,1.30],yr:[-0.05,0.91],
    pad:{l:56,r:24,t:30,b:44},
    xticksOverride:[0,0.25,0.5,0.75,1], yticksOverride:[0,0.25,0.5,0.75],
    grid:false, zeroAxes:true, arrows:false});
  a.area(p => Math.sqrt(Math.max(0,p*(1-p))), 0, 1, {color:C.dec.in});
  const arc=[]; for(let i=0;i<=160;i++){ const p=i/160; arc.push([p, Math.sqrt(Math.max(0,p*(1-p)))]); }
  a.poly(arc,{color:C.in,width:2.4});
  a.point(0.55,0.20,{color:C.out,r:6});
  a.note(0.55,0.20,'\\text{a state}',{fs:12.5,color:C.out,dx:12,dy:26,tex:true});
  a.point(0.5,0.8,{color:C.err,r:6});
  a.note(0.5,0.8,'\\text{not a state}',{fs:12.5,color:C.err,dx:12,dy:5,tex:true});
  a.note(1.26,0,'p',{fs:13,color:C.ink,anchor:'end',dy:34,tex:true});
  a.note(-0.28,0.30,'|c|',{fs:13,color:C.ink,dy:0,tex:true});
  return a.svg();
}

/* Purity against the mixing of two orthogonal states. One at the ends, one
   half in the middle, and never below it for a qubit. */
function figPurity(){
  const a = P.Axes({w:560,h:P.labelScale()>1?290:250,xr:[0,1],yr:[0.35,1.08],
    xlabel:'p', ylabel:'\\operatorname{Tr}\\rho^{2}',
    pad:{l:64,r:24,t:26,b:46}, xtarget:4, ytarget:4});
  a.curve(p => (1-p)*(1-p) + p*p, {color:C.in, width:2.4});
  a.hline(0.5,{color:C.err, width:1.4, dash:'4 4'});
  a.point(0.5,0.5,{color:C.err,r:6});
  a.note(0.5,0.5,'\\text{maximally mixed}',{fs:12.5,color:C.err,anchor:'middle',dy:26+8*(P.labelScale()-1),tex:true});
  a.point(0,1,{color:C.out,r:6});
  a.point(1,1,{color:C.out,r:6});
  return a.svg();
}

/* A cross-section of the set of qubit states: the disc of Bloch vectors, with
   a pure state on the rim, a mixed one inside and the maximally mixed state at
   the centre. Isotropic, because the rim is a circle and the length of the
   vector is the whole quantity. */
function figBall(){
  /* 400 px over an x span of 5.52 and 174 px over a y span of 2.40: both
     72.5 px to the unit, so the rim is round. The frame is far wider than the
     ball needs, and the three labels go in the space beside it. */
  const a = P.Axes({w:452,h:226,xr:[-2.76,2.76],yr:[-1.20,1.20],
    pad:{l:26,r:26,t:26,b:26}, xticksOverride:[], yticksOverride:[],
    grid:false, zeroAxes:false, arrows:false});
  const ring=[]; for(let i=0;i<=200;i++){ const t=2*Math.PI*i/200; ring.push([Math.cos(t),Math.sin(t)]); }
  a.poly(ring,{color:C.grid,width:1.6});
  a.poly([[-1.18,0],[1.18,0]],{color:C.rule,width:1.1});
  a.poly([[0,-1.18],[0,1.18]],{color:C.rule,width:1.1});
  const pu=[Math.cos(0.9),Math.sin(0.9)];
  a.poly([[0,0],pu],{color:C.in,width:2.6});
  a.point(pu[0],pu[1],{color:C.in,r:6});
  a.note(pu[0],pu[1],'\\text{pure}',{fs:13,color:C.in,dx:10,dy:-6,tex:true});
  const mx=[0.46*Math.cos(-0.6),0.46*Math.sin(-0.6)];
  a.poly([[0,0],mx],{color:C.mid,width:2.6});
  a.point(mx[0],mx[1],{color:C.mid,r:6});
  a.note(mx[0],mx[1],'\\text{mixed}',{fs:13,color:C.mid,dx:10,dy:16,tex:true});
  a.point(0,0,{color:C.ink,r:6});
  a.note(0,0,'I/2',{fs:13,color:C.ink,dx:-10,dy:-12,tex:true,anchor:'end'});
  a.note(1.22,0,'x',{fs:13,color:C.muted,dx:6,dy:18,tex:true});
  a.note(0,1.10,'z',{fs:13,color:C.muted,dx:8,tex:true});
  return a.svg();
}

/* A channel, drawn as what it is: a unitary on the system together with
   whatever it touches, and then the rest ignored. */
function figKraus(){
  return growBlocks({w:740,h:220,items:[
    {t:'box',x:20,y:40,w:110,h:56,label:'\\rho',tex:true,fs:18,color:C.in},
    {t:'box',x:20,y:120,w:110,h:56,label:'environment',fs:12},
    {t:'arrow',x1:130,y1:68,x2:190,y2:68},
    {t:'arrow',x1:130,y1:148,x2:190,y2:148},
    {t:'box',x:190,y:40,w:150,h:136,label:'one unitary',fs:14,color:C.h},
    {t:'arrow',x1:340,y1:108,x2:400,y2:108},
    {t:'box',x:400,y:80,w:140,h:56,label:'\\operatorname{Tr}_{E}',tex:true,fs:16},
    {t:'arrow',x1:540,y1:108,x2:600,y2:108},
    {t:'box',x:600,y:80,w:120,h:56,label:'\\mathcal{E}(\\rho)',tex:true,fs:16,color:C.out},
    {t:'text',x:370,y:206,label:'nothing is broken here: a channel is a unitary with part of the world ignored',fs:12}
  ]});
}

/* Amplitude damping: the population flows one way and the coherence follows a
   square root, so a half-damped qubit keeps more coherence than population. */
function figDamp(){
  const a = P.Axes({w:560,h:250,xr:[0,1],yr:[0,0.78],
    xlabel:'\\gamma', ylabel:'\\text{value}',
    pad:{l:64,r:24,t:30,b:46}, xtarget:4, ytarget:4});
  a.curve(g => 0.5*(1-g), {color:C.in, width:2.4});
  a.curve(g => 0.5*Math.sqrt(1-g), {color:C.mid, width:2.2, dash:'5 4'});
  /* The names go in the strip above both curves, which nothing reaches. */
  a.note(0.30,0.70,'\\rho_{11}',{fs:13,color:C.in,tex:true});
  a.note(0.62,0.70,'|\\rho_{01}|',{fs:13,color:C.mid,tex:true});
  return a.svg();
}

/* Phase damping: the populations do not move at all and the coherence is
   multiplied by 1 - 2p, which vanishes at one half. */
function figDephase(){
  const a = P.Axes({w:560,h:250,xr:[0,1],yr:[0,0.78],
    xlabel:'p', ylabel:'\\text{value}',
    pad:{l:64,r:24,t:30,b:46}, xtarget:4, ytarget:4});
  a.curve(() => 0.5, {color:C.in, width:2.4});
  a.curve(p => 0.5*Math.abs(1-2*p), {color:C.mid, width:2.2, dash:'5 4'});
  a.point(0.5,0,{color:C.err,r:6});
  a.note(0.5,0.20,'\\text{coherence gone}',{fs:12.5,color:C.err,anchor:'middle',tex:true});
  a.note(0.05,0.70,'\\rho_{00},\\rho_{11}',{fs:13,color:C.in,tex:true});
  a.note(0.80,0.70,'|\\rho_{01}|',{fs:13,color:C.mid,tex:true});
  return a.svg();
}

/* Relaxation and dephasing in time, with the ceiling the model imposes on the
   coherence drawn beside the coherence itself. */
function figT1T2(){
  const T2 = 1.5;
  const a = P.Axes({w:560,h:250,xr:[0,4],yr:[0,1.35],
    xlabel:'t/T_{1}', ylabel:'\\text{relative to }t=0',
    pad:{l:64,r:24,t:30,b:46}, xtarget:4, ytarget:4});
  a.curve(t => Math.exp(-t), {color:C.in, width:2.4});
  a.curve(t => Math.exp(-t/T2), {color:C.mid, width:2.2, dash:'5 4'});
  a.curve(t => Math.exp(-t/2), {color:C.grid, width:1.6});
  /* Three names in one row above everything drawn; all three curves are below
     0.45 past t = 1.2, so the strip is empty. */
  a.note(0.85,1.22,'\\rho_{11}(t)/\\rho_{11}(0)',{fs:13,color:C.in,tex:true});
  a.note(2.05,1.22,'|\\rho_{01}(t)/\\rho_{01}(0)|',{fs:13,color:C.mid,tex:true});
  a.note(3.3,1.22,'T_{2}=2T_{1}',{fs:12.5,color:C.muted,tex:true});
  return a.svg();
}

/* Two qubits: which entry of the column belongs to which pair of bits, under
   the ordering this course fixes. */
function figOrder(){
  const rows = [['|00\\rangle','c_{0}','q_{1}=0,\\,q_{0}=0'],
                ['|01\\rangle','c_{1}','q_{1}=0,\\,q_{0}=1'],
                ['|10\\rangle','c_{2}','q_{1}=1,\\,q_{0}=0'],
                ['|11\\rangle','c_{3}','q_{1}=1,\\,q_{0}=1']];
  const items = [], big = P.labelScale()>1, bh = big ? 48 : 40, gap = bh + 6, dy = (bh - 40)/2;
  rows.forEach(([k,c,d],i)=>{
    const y = 24 + i*gap;
    items.push({t:'text',x:150,y:y+30+dy,anchor:'end',label:k,tex:true,fs:15});
    items.push({t:'box',x:168,y:y,w:110,h:bh,label:c,tex:true,fs:15,
      color:i===0?C.in:i===3?C.out:C.mid});
    items.push({t:'text',x:300,y:y+28+dy,anchor:'start',label:d,tex:true,fs:13});
  });
  items.push({t:'text',x:280,y:236+3*(gap-46)+(bh-40),label:'the left qubit is the most significant, so the index is two q1 plus q0',fs:12});
  return growBlocks({w:560,h:252+4*(gap-46),items});
}

/* The partial trace on two qubits, read off the block structure of the joint
   matrix. Two different reductions, two different operations on the blocks. */
function figPtrace(){
  /* The blocks on the left and the two rules beside them, in a frame narrow
     enough for the matrix of traces to be read at slide size. */
  const B=[['M_{00}',20,40],['M_{01}',140,40],['M_{10}',20,140],['M_{11}',140,140]];
  const items = B.map(([l,x,y])=>({t:'box',x,y,w:120,h:100,label:l,tex:true,fs:18,
    color:(l==='M_{00}'||l==='M_{11}')?C.in:C.mid}));
  items.push({t:'text',x:140,y:24,label:'the joint matrix, in blocks',fs:13});
  items.push({t:'text',x:300,y:92,anchor:'start',
    label:'\\rho_{A}=\\begin{bmatrix}\\mathrm{Tr}\\,M_{00}&\\mathrm{Tr}\\,M_{01}\\\\ \\mathrm{Tr}\\,M_{10}&\\mathrm{Tr}\\,M_{11}\\end{bmatrix}',tex:true,fs:16});
  items.push({t:'text',x:300,y:136,anchor:'start',label:'the trace of each block',fs:13});
  items.push({t:'text',x:300,y:200,anchor:'start',label:'\\rho_{B}=M_{00}+M_{11}',tex:true,fs:17});
  items.push({t:'text',x:300,y:230,anchor:'start',label:'the sum of the diagonal blocks',fs:13});
  return growBlocks({w:580,h:256,items});
}

/* A pure pair whose halves are mixed, beside a product pair whose halves are
   not. Purity is the quantity, and it is computed from the states. */
function figLocal(){
  const a = P.Axes({w:560,h:250,xr:[0,4.4],yr:[0,1.14],
    ylabel:'\\operatorname{Tr}\\rho^{2}', pad:{l:64,r:24,t:30,b:62},
    xticksOverride:[], ytarget:4});
  /* The bars start at 0.7 so the vertical axis sits clear of the first one. */
  const bar=(k,v,f,l)=>{ const n = k + 0.7; a.rect(n-0.28,0,n+0.28,v,{fill:f});
    a.poly([[n-0.28,v],[n+0.28,v]],{color:l,width:2.6}); };
  bar(0,1,C.dec.in,C.in);   bar(1,0.5,C.dec.err,C.err);
  bar(2,1,C.dec.in,C.in);   bar(3,1,C.dec.out,C.out);
  [['pair',0],['half',1],['pair',2],['half',3]].forEach(([t,k])=>
    a.note(k+0.7,0,t,{fs:12,color:C.muted,anchor:'middle',dy:24}));
  a.note(1.2,0,'|\\Phi^{+}\\rangle',{fs:14,color:C.in,anchor:'middle',dy:48,tex:true});
  a.note(3.2,0,'|{+}\\rangle\\otimes|0\\rangle',{fs:14,color:C.out,anchor:'middle',dy:48,tex:true});
  return a.svg();
}

/* The two Schmidt coefficients of cos(t)|00> + sin(t)|11>, against t. They
   cross where the state is maximally entangled and one of them vanishes where
   it is a product. */
function figSchmidt(){
  const a = P.Axes({w:560,h:250,xr:[0,Math.PI/2],yr:[0,1.10],
    xlabel:'\\theta', ylabel:'\\lambda',
    pad:{l:60,r:24,t:30,b:46}, xtarget:4, ytarget:4});
  a.curve(t => Math.cos(t)**2, {color:C.in, width:2.4});
  a.curve(t => Math.sin(t)**2, {color:C.mid, width:2.2, dash:'5 4'});
  a.vline(Math.PI/4,{color:C.err,width:1.6,dash:'3 4'});
  a.note(Math.PI/4+0.06,1.02,'\\text{maximally entangled}',{fs:12,color:C.err,tex:true});
  /* Each name sits in the band between the two curves on its own side, where
     one of them is above 0.77 and the other below 0.24. */
  a.note(0.25,0.45,'\\lambda_{1}',{fs:13,color:C.in,tex:true});
  a.note(1.10,0.45,'\\lambda_{2}',{fs:13,color:C.mid,tex:true});
  return a.svg();
}

/* How the Schmidt coefficients are actually computed: reshape, then one
   singular value decomposition. */
function figSVD(){
  const big = P.labelScale()>1, by = big ? 46 : 56, bh = big ? 90 : 70;
  return growBlocks({w:740,h:220,items:[
    {t:'box',x:20,y:by,w:150,h:bh,label:'c_{0},c_{1},c_{2},c_{3}',tex:true,fs:14,color:C.in},
    {t:'arrow',x1:170,y1:91,x2:250,y2:91},
    {t:'text',x:210,y:big?76:81,label:'reshape',fs:15,italic:true},
    {t:'box',x:250,y:by,w:170,h:bh,label:'C=\\begin{bmatrix}c_{0}&c_{1}\\\\c_{2}&c_{3}\\end{bmatrix}',tex:true,fs:14,color:C.h},
    {t:'arrow',x1:420,y1:91,x2:500,y2:91,label:'SVD'},
    {t:'box',x:500,y:by,w:210,h:bh,label:'s_{1}\\ge s_{2}\\ge 0',tex:true,fs:15,color:C.out},
    {t:'text',x:95,y:160,label:'the amplitudes',fs:12},
    {t:'text',x:335,y:160,label:'rows are qubit 1, columns qubit 0',fs:12},
    {t:'text',x:605,y:160,label:'the Schmidt coefficients',fs:12},
    {t:'text',x:370,y:200,label:'the number of non-zero singular values is the Schmidt rank',fs:12}
  ]});
}

/* The entropy of a two-term Schmidt spectrum. Zero at the ends, where the
   state is a product, and one bit in the middle. */
function figEntropy(){
  const h = l => (l<=0||l>=1) ? 0 : -l*Math.log2(l) - (1-l)*Math.log2(1-l);
  const a = P.Axes({w:560,h:250,xr:[0,1],yr:[0,1.12],
    xlabel:'\\lambda_{1}', ylabel:'S\\,(\\text{bits})',
    pad:{l:64,r:24,t:30,b:46}, xtarget:4, ytarget:4});
  a.curve(h, {color:C.in, width:2.4});
  a.point(0.5,1,{color:C.out,r:6});
  a.note(0.5,1,'\\text{one ebit}',{fs:12.5,color:C.out,anchor:'middle',dy:-12*P.labelScale(),tex:true});
  a.point(0,0,{color:C.err,r:5});
  a.point(1,0,{color:C.err,r:5});
  a.note(0.86,0,'\\text{product}',{fs:12.5,color:C.err,anchor:'middle',dy:-12,tex:true});
  return a.svg();
}

/* The three Pauli correlations of the Bell state, beside those of the
   classical mixture that has the same reduced states. */
function figBell(){
  const a = P.Axes({w:560,h:260,xr:[0,6.4],yr:[-1.30,1.62],
    ylabel:'\\langle \\sigma\\otimes\\sigma\\rangle', pad:{l:64,r:24,t:30,b:62},
    xticksOverride:[], yticksOverride:[-1,-0.5,0.5,1]});
  /* The bars start at 0.7 so the vertical axis sits clear of the first one. */
  const bar=(k,v,f,l)=>{ const n = k + 0.7; a.rect(n-0.26,0,n+0.26,v,{fill:f});
    a.poly([[n-0.26,v],[n+0.26,v]],{color:l,width:2.6}); };
  bar(0,1,C.dec.in,C.in);   bar(1,-1,C.dec.in,C.in);   bar(2,1,C.dec.in,C.in);
  bar(3,0,C.dec.err,C.err); bar(4,0,C.dec.err,C.err);  bar(5,1,C.dec.err,C.err);
  [['XX',0],['YY',1],['ZZ',2],['XX',3],['YY',4],['ZZ',5]].forEach(([t,k])=>
    a.note(k+0.7,0,t,{fs:12,color:C.muted,anchor:'middle',dy:k<3?(k===1?-16:24):24}));
  /* Both group names go in the strip above the tallest bar, so neither can
     land on the geometry it is naming. */
  a.note(1.7,1.40,'|\\Phi^{+}\\rangle',{fs:14,color:C.in,anchor:'middle',tex:true});
  a.note(4.7,1.40,'\\text{classical mixture}',{fs:13,color:C.err,anchor:'middle',tex:true});
  return a.svg();
}

/* The assumption a Bell inequality tests: that the four answers exist together
   before anyone chooses which two to ask for. */
function figChshBox(){
  const rows = [['a_{0}=\\pm1',10],['a_{1}=\\pm1',66],['b_{0}=\\pm1',122],['b_{1}=\\pm1',178]];
  const items = [
    {t:'box',x:30,y:80,w:120,h:58,label:'\\lambda',tex:true,fs:18,color:C.mid},
    {t:'text',x:90,y:60,label:'whatever fixed the run',fs:12}
  ];
  rows.forEach(([l,y],i)=>{
    items.push({t:'arrow',x1:150,y1:109,x2:250,y2:y+22});
    items.push({t:'box',x:250,y:y,w:130,h:44,label:l,tex:true,fs:14,color:C.in});
  });
  items.push({t:'text',x:400,y:100,anchor:'start',
    label:'a_{0}(b_{0}+b_{1}) + a_{1}(b_{0}-b_{1}) = \\pm 2',tex:true,fs:15});
  items.push({t:'text',x:400,y:132,anchor:'start',label:'one bracket is zero, the other is two',fs:12});
  items.push({t:'text',x:370,y:248,label:'no assignment of four values escapes the range, so no average does either',fs:12});
  return growBlocks({w:760,h:262,items});
}

/* The CHSH combination for one family of measurement angles, against the
   classical bound and the largest value quantum mechanics allows. */
function figCHSH(){
  const a = P.Axes({w:560,h:260,xr:[0,90],yr:[0,3.2],
    xlabel:'\\varphi\\,(\\text{degrees})', ylabel:'S',
    pad:{l:60,r:24,t:30,b:46}, xtarget:4, ytarget:4});
  const d = Math.PI/180;
  a.curve(f => 2*(Math.cos(f*d)+Math.sin(f*d)), {color:C.in, width:2.4});
  a.hline(2,{color:C.err, width:1.8, dash:'5 4'});
  a.hline(2*Math.SQRT2,{color:C.out, width:1.4, dash:'2 4'});
  a.point(45,2*Math.SQRT2,{color:C.out,r:6});
  a.note(45,2*Math.SQRT2,'2\\sqrt2',{fs:13,color:C.out,anchor:'middle',dy:-12*P.labelScale(),tex:true});
  a.note(8,1.28,'\\text{classical bound}',{fs:12.5,color:C.err,tex:true});
  return a.svg();
}

/* What one party sees, for three settings of the other. Nothing moves, which
   is the whole content of no signalling. */
function figNoSig(){
  const a = P.Axes({w:560,h:P.labelScale()>1?290:250,xr:[0,6.4],yr:[0,1.12],
    ylabel:'\\text{probability for A}', pad:{l:64,r:24,t:30,b:62*P.labelScale()},
    xticksOverride:[], ytarget:4});
  /* The bars start at 0.7 so the vertical axis sits clear of the first one. */
  const bar=(k,f,l)=>{ const n = k + 0.7; a.rect(n-0.26,0,n+0.26,0.5,{fill:f});
    a.poly([[n-0.26,0.5],[n+0.26,0.5]],{color:l,width:2.6}); };
  [0,1].forEach(k=>bar(k,C.dec.in,C.in));
  [2,3].forEach(k=>bar(k,C.dec.mid,C.mid));
  [4,5].forEach(k=>bar(k,C.dec.out,C.out));
  [['+1',0],['-1',1],['+1',2],['-1',3],['+1',4],['-1',5]].forEach(([t,k])=>
    a.note(k+0.7,0,t,{fs:12,color:C.muted,anchor:'middle',dy:24*P.labelScale()}));
  a.note(1.2,0,'B\\text{ measures }Z',{fs:12.5,color:C.in,anchor:'middle',dy:48*P.labelScale(),tex:true});
  a.note(3.2,0,'B\\text{ measures }X',{fs:12.5,color:C.mid,anchor:'middle',dy:48*P.labelScale(),tex:true});
  a.note(5.2,0,'B\\text{ does nothing}',{fs:12.5,color:C.out,anchor:'middle',dy:48*P.labelScale(),tex:true});
  return a.svg();
}

/* The chapter as one ladder: each step drops an assumption the step before it
   was resting on. */
function figLadder(){
  return P.blocks({w:740,h:180,items:[
    {t:'box',x:20,y:44,w:150,h:60,label:'|\\psi\\rangle',tex:true,fs:17,color:C.in},
    {t:'arrow',x1:170,y1:74,x2:222,y2:74},
    {t:'box',x:222,y:44,w:150,h:60,label:'\\rho',tex:true,fs:17,color:C.mid},
    {t:'arrow',x1:372,y1:74,x2:424,y2:74},
    {t:'box',x:424,y:44,w:150,h:60,label:'\\mathcal{E}(\\rho)',tex:true,fs:16,color:C.h},
    {t:'arrow',x1:574,y1:74,x2:626,y2:74},
    {t:'box',x:626,y:44,w:100,h:60,label:'\\operatorname{Tr}_{B}',tex:true,fs:16,color:C.out},
    {t:'text',x:95,y:132,label:'alone and known',fs:12},
    {t:'text',x:297,y:132,label:'unknown, or a part',fs:12},
    {t:'text',x:499,y:132,label:'no longer closed',fs:12},
    {t:'text',x:676,y:132,label:'no longer whole',fs:12},
    {t:'text',x:370,y:166,label:'each step drops an assumption the one before it was resting on',fs:12}
  ]});
}

/* Two routes to one expectation value, for the mixture of |0> and |+> in equal
   parts. In each group the first two bars are the mean inside each branch and
   the third is Tr(rho A); the third is the average of the first two. */
function figExpect(){
  const a = P.Axes({w:560,h:P.labelScale()>1?290:250,xr:[0,7.4],yr:[0,1.15],
    ylabel:'\\text{mean}', pad:{l:62,r:24,t:26,b:56*P.labelScale()},
    xticksOverride:[], ytarget:4});
  /* The bars start at 0.7 so the vertical axis sits clear of the first one. */
  const bar=(n,v,f,l)=>{ a.rect(n-0.28,0,n+0.28,v,{fill:f});
    a.poly([[n-0.28,v],[n+0.28,v]],{color:l,width:2.4}); };
  const X = [0.7,1.7,2.7,4.7,5.7,6.7];
  bar(X[0],1,C.dec.in,C.in);    bar(X[1],0,C.dec.in,C.in);    bar(X[2],0.5,C.dec.out,C.out);
  bar(X[3],0,C.dec.in,C.in);    bar(X[4],1,C.dec.in,C.in);    bar(X[5],0.5,C.dec.out,C.out);
  ['|0\\rangle','|{+}\\rangle','\\operatorname{Tr}','|0\\rangle','|{+}\\rangle','\\operatorname{Tr}'].forEach((t,k)=>
    a.note(X[k],0,t,{fs:12.5,color:C.muted,anchor:'middle',dy:24*P.labelScale(),tex:true}));
  a.note(1.7,0,'\\langle Z\\rangle',{fs:14,color:C.in,anchor:'middle',dy:48*P.labelScale(),tex:true});
  a.note(5.7,0,'\\langle X\\rangle',{fs:14,color:C.in,anchor:'middle',dy:48*P.labelScale(),tex:true});
  return a.svg();
}

/* Two preparations of I/2 in the cross-section of the ball: the pair |0>, |1>
   and the pair |+>, |->. Each pair averages to the centre, which is the whole
   claim. Isotropic, with figBall's geometry, because the rim is a circle. */
function figEnsemble(){
  /* 400 px over an x span of 5.52 and 174 px over a y span of 2.40: both
     72.5 px to the unit, so the rim is round. */
  const a = P.Axes({w:452,h:226,xr:[-2.76,2.76],yr:[-1.20,1.20],
    pad:{l:26,r:26,t:26,b:26}, xticksOverride:[], yticksOverride:[],
    grid:false, zeroAxes:false, arrows:false});
  const ring=[]; for(let i=0;i<=200;i++){ const t=2*Math.PI*i/200; ring.push([Math.cos(t),Math.sin(t)]); }
  a.poly(ring,{color:C.grid,width:1.6});
  a.poly([[0,-1],[0,1]],{color:C.in,width:2.2});
  a.poly([[-1,0],[1,0]],{color:C.mid,width:2.2,dash:'5 4'});
  [[0,1,'|0\\rangle',10,-4,'start'],[0,-1,'|1\\rangle',10,16,'start']].forEach(([x,y,t,dx,dy,an])=>{
    a.point(x,y,{color:C.in,r:6});
    a.note(x,y,t,{fs:13,color:C.in,dx:dx,dy:dy,anchor:an,tex:true}); });
  [[1,0,'|{+}\\rangle',12,5,'start'],[-1,0,'|{-}\\rangle',-12,5,'end']].forEach(([x,y,t,dx,dy,an])=>{
    a.point(x,y,{color:C.mid,r:6});
    a.note(x,y,t,{fs:13,color:C.mid,dx:dx,dy:dy,anchor:an,tex:true}); });
  a.point(0,0,{color:C.out,r:6});
  a.note(0,0,'I/2',{fs:13,color:C.out,dx:10,dy:-10,tex:true});
  return a.svg();
}

/* The four amplitudes of a two-qubit state as a two-by-two array, rows for the
   left qubit and columns for the right one. The determinant of the array is
   the product test: zero for a product, non-zero for an entangled state. */
function figSep(){
  const cell = (x,y,l,on,col) => ({t:'box',x,y,w:100,h:70,label:l,tex:true,fs:18,color:on?col:C.muted});
  const r = '\\tfrac{1}{\\sqrt2}';
  const items = [
    cell(40,52,'0',false),   cell(140,52,r,true,C.in),
    cell(40,122,'0',false),  cell(140,122,r,true,C.in),
    cell(320,52,r,true,C.mid),  cell(420,52,'0',false),
    cell(320,122,'0',false),    cell(420,122,r,true,C.mid),
    {t:'text',x:140,y:34,label:'|{+}\\rangle\\otimes|1\\rangle',tex:true,fs:17},
    {t:'text',x:420,y:34,label:'|\\Phi^{+}\\rangle',tex:true,fs:17},
    {t:'text',x:140,y:226,label:'c_{0}c_{3}-c_{1}c_{2}=0',tex:true,fs:16},
    {t:'text',x:420,y:226,label:'c_{0}c_{3}-c_{1}c_{2}=\\tfrac12',tex:true,fs:16},
    {t:'text',x:140,y:258,label:'a product',fs:14},
    {t:'text',x:420,y:258,label:'entangled',fs:14}
  ];
  return growBlocks({w:560,h:276,items});
}

/* ---- everyday examples, one gallery slide at the end of three sections. The
       photo shows the physical thing; the figures are schematic but each is
       computed from the section's own definition, not drawn by hand. */
function realGallery(cfg){
  return { id:cfg.id, module:'M3', nav:cfg.nav, title:cfg.title,
    objective:cfg.objective, keywords:cfg.keywords,
    budget:cfg.budget||'A gallery of real-world examples; each figure is one worked case.',
    slide:true, steps:cfg.notes.length-1, blocks:[
    {t:'eyebrow', text:cfg.eyebrow},
    {t:'title', text:cfg.title},
    {t:'cols', ratio:'c-8-4', fill:true, left:[
      {t:'grid', cols:2, gap:'18px 22px', items:cfg.figs.map(([svg,cap])=>
        [{t:'fig', frame:true, svg, caption:cap}])}
    ], right:[{t:'grid', cols:1, gap:'12px 14px', items:[
        [{t:'fig', svg:()=>`<img class="photo" src="${IMG[cfg.photo[0]]}" alt="${cfg.photo[1]}">`, caption:cfg.photo[2]}]]}]
      .concat(cfg.notes.map((n,i)=>i ? {t:'reveal', at:i, items:[n]} : n))}
  ]};
}

/* A qubit's population and coherence against time, at the ceiling T2 = 2T1: no
   pure-dephasing term at all, the best a real device can do. */
function figRealT1T2(){
  const a = P.Axes({w:560,h:250,xr:[0,3],yr:[0,1.35],
    xlabel:'t/T_{1}', ylabel:'\\text{value}',
    pad:{l:64,r:24,t:26,b:46}, xtarget:4, ytarget:4});
  a.curve(t => Math.exp(-t), {color:C.in, width:2.4});
  a.curve(t => Math.exp(-t/2), {color:C.mid, width:2.2, dash:'5 4'});
  /* Both curves are below 0.55 past t/T1 = 1.2, so the strip above that is
     empty and both names sit in it, well clear of either line. */
  a.note(1.2,1.22,'\\rho_{11}(t)',{fs:13,color:C.in,tex:true});
  a.note(2.1,1.22,'|\\rho_{01}(t)|',{fs:13,color:C.mid,tex:true});
  return a.svg();
}

/* How many one-qubit gates fit inside T1 before the excited population has
   fallen to 1/e, at three gate durations. A shorter gate buys more gates for
   the same T1, and that ratio is exactly what a hardware roadmap reports. */
function figGateBudget(){
  const a = P.Axes({w:560,h:250,xr:[0,4.4],yr:[0,2300],
    ylabel:'\\text{gates before } 1/e', pad:{l:70,r:24,t:26,b:56}, xticksOverride:[], ytarget:4});
  const T1 = 100e-6;
  const bar=(k,gate,f,l)=>{ const n=k+0.7, v=T1/gate; a.rect(n-0.28,0,n+0.28,v,{fill:f});
    a.poly([[n-0.28,v],[n+0.28,v]],{color:l,width:2.6});
    a.note(n,v,String(Math.round(v)),{fs:12,color:l,anchor:'middle',dy:-10}); };
  bar(0,500e-9,C.dec.err,C.err); bar(1,100e-9,C.dec.mid,C.mid); bar(2,50e-9,C.dec.in,C.in);
  [['500\\,\\text{ns}',0],['100\\,\\text{ns}',1],['50\\,\\text{ns}',2]].forEach(([t,k])=>
    a.note(k+0.7,0,t,{fs:12,color:C.muted,anchor:'middle',dy:24,tex:true}));
  return a.svg();
}

/* The amplitude array of the down-converted pair, beside the array of a
   product pair with the same marginal on each side: same figSep test, a
   different worked case. */
function figRealSep(){
  const cell = (x,y,l,on,col) => ({t:'box',x,y,w:100,h:70,label:l,tex:true,fs:17,color:on?col:C.muted});
  const r = '\\tfrac{1}{\\sqrt2}';
  const items = [
    cell(40,52,r,true,C.mid),   cell(140,52,'0',false),
    cell(40,122,'0',false),     cell(140,122,r,true,C.mid),
    cell(320,52,'\\tfrac12',true,C.in),  cell(420,52,'\\tfrac12',true,C.in),
    cell(320,122,'\\tfrac12',true,C.in), cell(420,122,'\\tfrac12',true,C.in),
    {t:'text',x:140,y:34,label:'\\tfrac{1}{\\sqrt2}(|HV\\rangle+|VH\\rangle)',tex:true,fs:15},
    {t:'text',x:420,y:34,label:'|{+}\\rangle\\otimes|{+}\\rangle',tex:true,fs:16},
    {t:'text',x:140,y:226,label:'c_{0}c_{3}-c_{1}c_{2}=\\tfrac12',tex:true,fs:15},
    {t:'text',x:420,y:226,label:'c_{0}c_{3}-c_{1}c_{2}=0',tex:true,fs:15},
    {t:'text',x:140,y:258,label:'entangled',fs:13},
    {t:'text',x:420,y:258,label:'a product',fs:13}
  ];
  return growBlocks({w:560,h:276,items});
}

/* The Schmidt spectrum of the same pair: two equal coefficients, the
   maximally-entangled case, against a product state's single term. */
function figRealSchmidtBar(){
  const a = P.Axes({w:560,h:250,xr:[0,4.4],yr:[0,1.14],
    ylabel:'\\lambda', pad:{l:64,r:24,t:26,b:56}, xticksOverride:[], ytarget:4});
  const bar=(k,v,f,l)=>{ const n = k + 0.7; a.rect(n-0.28,0,n+0.28,v,{fill:f});
    a.poly([[n-0.28,v],[n+0.28,v]],{color:l,width:2.6}); };
  bar(0,0.5,C.dec.mid,C.mid); bar(1,0.5,C.dec.mid,C.mid);
  bar(2,1,C.dec.in,C.in);     bar(3,0,C.dec.in,C.in);
  [['\\lambda_{1}',0],['\\lambda_{2}',1],['\\lambda_{1}',2],['\\lambda_{2}',3]].forEach(([t,k])=>
    a.note(k+0.7,0,t,{fs:12,color:C.muted,anchor:'middle',dy:24,tex:true}));
  a.note(1.2,0,'\\text{down-converted pair}',{fs:12.5,color:C.mid,anchor:'middle',dy:48,tex:true});
  a.note(3.2,0,'\\text{a product pair}',{fs:12.5,color:C.in,anchor:'middle',dy:48,tex:true});
  return a.svg();
}

/* CHSH against the analyser-angle family this course's chapter already uses,
   redrawn to carry the two ground-station telescopes' own numbers. */
function figRealCHSH(){
  const a = P.Axes({w:560,h:260,xr:[0,90],yr:[0,3.2],
    xlabel:'\\varphi\\,(\\text{degrees})', ylabel:'S',
    pad:{l:60,r:24,t:30,b:46}, xtarget:4, ytarget:4});
  const d = Math.PI/180;
  a.curve(f => 2*(Math.cos(f*d)+Math.sin(f*d)), {color:C.in, width:2.4});
  a.hline(2,{color:C.err, width:1.8, dash:'5 4'});
  a.hline(2*Math.SQRT2,{color:C.out, width:1.4, dash:'2 4'});
  a.point(45,2*Math.SQRT2,{color:C.out,r:6});
  a.note(45,2*Math.SQRT2,'2\\sqrt2',{fs:13,color:C.out,anchor:'middle',dy:-12*P.labelScale(),tex:true});
  a.note(8,1.28,'\\text{classical bound}',{fs:12.5,color:C.err,tex:true});
  return a.svg();
}

/* The four correlations that make up S at the optimal angle, beside what the
   largest classical model can offer at any angle at all: one of the four has
   to flip sign for a model with fixed answers to reach 2, and no choice of
   angle lets it reach 2 root 2. */
function figRealCHSHBars(){
  const a = P.Axes({w:560,h:250,xr:[0,5.4],yr:[-1.05,1.30],
    ylabel:'\\text{corr.}', pad:{l:56,r:24,t:26,b:56}, xticksOverride:[], yticksOverride:[-1,-0.5,0,0.5,1]});
  const r = Math.SQRT1_2;
  const bar=(k,v,f,l)=>{ const n=k+0.7; a.rect(n-0.28,0,n+0.28,v,{fill:f});
    a.poly([[n-0.28,v],[n+0.28,v]],{color:l,width:2.6}); };
  bar(0,r,C.dec.in,C.in); bar(1,r,C.dec.in,C.in); bar(2,r,C.dec.in,C.in); bar(3,-r,C.dec.in,C.in);
  ['E(a_0,b_0)','E(a_0,b_1)','E(a_1,b_0)','E(a_1,b_1)'].forEach((t,k)=>
    a.note(k+0.7,0,t,{fs:11.5,color:C.muted,anchor:'middle',dy:24,tex:true}));
  a.note(2.4,1.16,'S=2\\sqrt2',{fs:14,color:C.out,anchor:'middle',tex:true});
  return a.svg();
}

/* Small sketches for the projects deck, in the dark-page signal tints, styled
   like the summary glyphs of the reference course's m1-projects. */
const G = (()=>{
  const sv = b => `<svg viewBox="0 0 92 44">${b}</svg>`;
  const ln = (d,c,w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w||2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const AX='rgba(239,231,216,.30)', CY='#4FBECE', GR='#82C27B', RD='#E8785F', VI='#AC99DC';
  return {
    matrix: sv(ln('M8 6 V38 M84 6 V38',AX,1.4)
               +ln('M18 14 H36 M18 22 H36 M18 30 H36',CY,1.6)
               +ln('M56 14 H74 M56 22 H74 M56 30 H74',VI,1.6)),
    ball:   sv(`<circle cx="46" cy="22" r="17" fill="none" stroke="${AX}" stroke-width="1.4"/>`
               +ln('M46 22 L60 12',CY)+`<circle cx="60" cy="12" r="3" fill="${CY}"/>`
               +ln('M46 22 L38 30',VI)+`<circle cx="38" cy="30" r="3" fill="${VI}"/>`
               +`<circle cx="46" cy="22" r="2.4" fill="${GR}"/>`),
    bars:   sv(ln('M4 38 H90',AX,1)
               +`<rect x="14" y="10" width="12" height="28" fill="${CY}"/>`
               +`<rect x="40" y="22" width="12" height="16" fill="${VI}"/>`
               +`<rect x="66" y="4" width="12" height="34" fill="${GR}"/>`),
    dial:   sv(`<circle cx="46" cy="24" r="18" fill="none" stroke="${AX}" stroke-width="1.4"/>`
               +ln('M46 24 L60 15',RD)+`<circle cx="46" cy="24" r="2.4" fill="${CY}"/>`
               +ln('M20 8 A18 18 0 0 1 30 4',GR,1.6))
  };
})();

const SC = [

/* ---------------------------------------------------------------- 3.0.1 -- */
{ id:'m3-open', module:'M3', nav:'Module 3 opening', title:'Mixed States and Entanglement',
  objective:'Name the two situations in which a pure state vector cannot be written, and say what replaces it.',
  keywords:'mixed state density operator open system subsystem ignorance entanglement module 3 overview',
  src:'L6 · density operators: pure states, mixtures, and reduced states', dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Mixed states and entanglement'},
  {t:'title', level:1, text:'Mixed States and Entanglement'},
  {t:'lede', text:'Every state so far has been one normalised vector. That is enough only while the system is alone and the preparation is known exactly. Two ordinary situations break it, and both are the normal case rather than the exception.'},
  {t:'cols', ratio:'c-6-6', left:[
    {t:'raw', html:`<div style="margin-top:16px">
      <div style="font-family:var(--mono);font-size:12.5px;letter-spacing:.14em;color:var(--slate);margin-bottom:10px">THE ENTIRE MODULE, IN TWO LINES</div></div>`},
    {t:'eq', tex:'\\rho = \\sum_{i} p_{i}\\,|\\psi_{i}\\rangle\\langle\\psi_{i}|', label:'An unknown preparation'},
    {t:'eq', tex:'\\rho_{A} = \\operatorname{Tr}_{B}\\,\\rho_{AB}', label:'One part of a pair'},
    {t:'note', kind:'ok', head:'Purpose of the density operator', html:'<span style="color:var(--graphite)">Both situations give one matrix, the density operator $\\rho$, and it covers the pure case as well. A pair can be in a pure state while neither qubit has a vector of its own. What can be predicted about a part is exactly what its matrix carries.</span>'}
  ], right:[
    {t:'fig', svg:()=>figOpening()}
  ]}
]},

/* ---------------------------------------------------------------- 3.1.1 -- */
{ id:'m3-rho', module:'M3', nav:'The Density Operator', title:'The Density Operator',
  objective:'Write the density operator of a pure state and of a mixture, and name the meaning of each entry.',
  keywords:'density operator density matrix outer product ensemble populations coherences mixture pure state',
  src:'L6 · density operators: pure states, mixtures, and reduced states', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · The density operator'},
  {t:'title', text:'The Density Operator'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figRho(),
      caption:'The four entries of a one-qubit density matrix. The diagonal holds what a $Z$ reading returns. The off-diagonal holds the coherence, the only place a relative phase survives.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'The global phase drops out', html:'Replace $|\\psi\\rangle$ by $e^{i\\gamma}|\\psi\\rangle$ and $\\rho$ does not change, because the two phases cancel. The relative phase stays, in the off-diagonal entry.'}]},
  ], right:[
    {t:'eq', key:true, label:'Density operator', tex:'\\rho_{\\psi} = |\\psi\\rangle\\langle\\psi|, \\qquad \\rho = \\sum_{i} p_{i}\\,|\\psi_{i}\\rangle\\langle\\psi_{i}|',
      note:'A pure state is one outer product. A device that makes $|\\psi_{i}\\rangle$ with probability $p_{i}$ gives the weighted sum. The weights are added, not superposed: a mixture is not a vector at all.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} |\\psi\\rangle &= \\tfrac{1}{\\sqrt2}\\left(|0\\rangle+i|1\\rangle\\right) \\\\ \\rho &= \\tfrac12\\begin{bmatrix}1&-i\\\\i&1\\end{bmatrix} \\end{aligned}',
        note:'The top-right entry is $c_{0}c_{1}^{*}=-i/2$. The trace is one and $\\rho^{2}=\\rho$, which every pure state satisfies.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A device emits $|0\\rangle$ with probability $\\tfrac14$ and $|1\\rangle$ with probability $\\tfrac34$, and nobody records which.<div class="nsep"></div>What is $\\rho_{01}$?',
        ask:{key:'m3-rho', choices:['$0$','$\\tfrac{\\sqrt3}{4}$','$\\tfrac14$'], answer:0,
          why:'Each branch is diagonal, so the weighted sum is diagonal. $\\tfrac{\\sqrt3}{4}$ belongs to the superposition $\\tfrac12|0\\rangle+\\tfrac{\\sqrt3}{2}|1\\rangle$, which is a different state.'}}]}
  ]}
]},

/* Derivation: the matrix of a pure state, entry by entry, then checked. */
{ id:'m3-rho-b', module:'M3', nav:'The Density Operator (Derivation)', title:'The Density Operator (Derivation)',
  objective:'Build the density matrix of a pure qubit state from the outer product, entry by entry, and check that it is a pure state.',
  keywords:'derivation density matrix outer product column times row entries coherence check trace rho squared',
  src:'L6 · density operators: pure states, mixtures, and reduced states', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · The density operator'},
  {t:'title', text:'The Density Operator (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figRho(),
      caption:'Where each product lands. Entry $jk$ of $|\\psi\\rangle\\langle\\psi|$ is $c_{j}c_{k}^{*}$: the diagonal holds $|c_{j}|^{2}$, and the off-diagonal holds the coherence.'}
  ], right:[
    {t:'eq', label:'Step 1 · Multiply the column by the row', tex:'\\begin{aligned}|\\psi\\rangle\\langle\\psi|&=\\begin{bmatrix}c_{0}\\\\c_{1}\\end{bmatrix}\\begin{bmatrix}c_{0}^{*}&c_{1}^{*}\\end{bmatrix}\\\\&=\\begin{bmatrix}|c_{0}|^{2}&c_{0}c_{1}^{*}\\\\c_{1}c_{0}^{*}&|c_{1}|^{2}\\end{bmatrix}\\end{aligned}',
      note:'The bra is the conjugate transpose of the ket. A column times a row is a matrix, and entry $jk$ is $c_{j}c_{k}^{*}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Put in the numbers', tex:'\\begin{aligned}c_{0}&=\\tfrac{1}{\\sqrt2},\\quad c_{1}=\\tfrac{i}{\\sqrt2},\\quad c_{0}c_{1}^{*}=\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{-i}{\\sqrt2}=-\\tfrac{i}{2}\\\\\\rho&=\\tfrac12\\begin{bmatrix}1&-i\\\\i&1\\end{bmatrix}\\end{aligned}',
        note:'For $|\\psi\\rangle=\\tfrac{1}{\\sqrt2}(|0\\rangle+i|1\\rangle)$. Conjugating $c_{1}=i/\\sqrt2$ gives $-i/\\sqrt2$. The relative phase is $+\\pi/2$; the minus sign comes from the conjugation, so the upper-right entry holds the conjugate phase factor.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Check that it is pure', tex:'\\begin{aligned}\\rho^{2}&=\\tfrac14\\begin{bmatrix}1+(-i)(i)&-i-i\\\\i+i&(i)(-i)+1\\end{bmatrix}\\\\&=\\tfrac14\\begin{bmatrix}2&-2i\\\\2i&2\\end{bmatrix}=\\rho\\end{aligned}',
        note:'Square the matrix row by column. The result is $\\rho$ again, and $\\operatorname{Tr}\\rho=\\tfrac12+\\tfrac12=1$. Both hold for every pure state, because $\\langle\\psi|\\psi\\rangle=1$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.1.2 -- */
{ id:'m3-physical', module:'M3', nav:'Physical Density Matrices', title:'Physical Density Matrices',
  objective:'Test a candidate matrix against the three conditions and say which one a given matrix fails.',
  keywords:'hermitian positive semidefinite trace one physical density matrix eigenvalues test coherence bound',
  src:'L6 · which matrices are physical states?', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · The density operator'},
  {t:'title', text:'Physical Density Matrices'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figPhysical(),
      caption:'One-qubit matrices with a real coherence. The shaded half disc is the set of states, and its edge is where they are pure. The red point is Hermitian with trace one, and is still not a state.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Two tests are not three', html:'Hermitian with unit trace is easy to arrange. Positivity is the real restriction, and it is the test that gets skipped. A matrix fitted to noisy data often fails it by a little.'}]},
  ], right:[
    {t:'eq', key:true, label:'Three conditions', tex:'\\rho = \\rho^{\\dagger}, \\qquad \\rho \\succeq 0, \\qquad \\operatorname{Tr}\\rho = 1',
      note:'Hermitian makes every mean real. Positive, $\\langle v|\\rho|v\\rangle\\ge 0$, makes every probability non-negative. Unit trace makes them add to one. Together they say the eigenvalues are a probability distribution.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} M &= \\begin{bmatrix}0.5&0.8\\\\0.8&0.5\\end{bmatrix} \\\\ \\lambda &= 0.5 \\pm 0.8 = 1.3, \\ -0.3 \\end{aligned}',
        note:'Hermitian with trace one, and one eigenvalue is negative, so not a state. For a qubit, positivity is $|\\rho_{01}|^{2}\\le\\rho_{00}\\rho_{11}=p_{0}(1-p_{0})$: here $|\\rho_{01}|$ may be at most $0.5$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$M=\\begin{bmatrix}0.9&0.4\\\\0.4&0.1\\end{bmatrix}$.<div class="nsep"></div>Is $M$ a state?',
        ask:{key:'m3-physical', choices:['Yes','No: it is not positive','No: its trace is not one'], answer:1,
          why:'$\\rho_{00}\\rho_{11}=p_{0}(1-p_{0})=0.09$, so $|\\rho_{01}|$ may be at most $0.3$, and $0.4$ is larger. One eigenvalue is negative.'}}]}
  ]}
]},

/* Derivation: the qubit positivity condition from the two eigenvalues. */
{ id:'m3-physical-b', module:'M3', nav:'Physical Density Matrices (Derivation)', title:'Physical Density Matrices (Derivation)',
  objective:'Derive the positivity condition for a qubit matrix from its eigenvalues, and apply it to a matrix that fails.',
  keywords:'derivation positivity eigenvalues characteristic polynomial determinant coherence bound qubit physical state',
  src:'L6 · which matrices are physical states?', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · The density operator'},
  {t:'title', text:'Physical Density Matrices (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figPhysical(),
      caption:'The half disc is $|c|^{2}\\le p(1-p)$, the condition derived here. The red point has $p=0.5$ and $c=0.8$, outside it.'}
  ], right:[
    {t:'eq', label:'Step 1 · Write a Hermitian matrix of trace one', tex:'M=\\begin{bmatrix}p&c\\\\c^{*}&1-p\\end{bmatrix},\\qquad \\det M=p(1-p)-|c|^{2}',
      note:'Hermitian puts $c^{*}$ below the diagonal. Trace one fixes the second diagonal entry. Positivity is the only test left.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Find the two eigenvalues', tex:'\\begin{aligned}\\lambda^{2}-\\lambda+\\det M&=0\\\\\\lambda&=\\tfrac12\\pm\\sqrt{\\tfrac14-\\det M}\\end{aligned}',
        note:'For a two-by-two matrix the characteristic polynomial is $\\lambda^{2}-(\\operatorname{Tr}M)\\lambda+\\det M$, and here $\\operatorname{Tr}M=1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Ask for the smaller one to be non-negative', tex:'\\begin{aligned}\\lambda_{-}\\ge0&\\iff\\sqrt{\\tfrac14-\\det M}\\le\\tfrac12\\\\&\\iff\\det M\\ge0\\iff|c|^{2}\\le p(1-p)\\end{aligned}',
        note:'For $p=0.5$, $c=0.8$: $\\det M=0.25-0.64=-0.39$, so $\\lambda=0.5\\pm\\sqrt{0.64}=1.3$ and $-0.3$. The negative one is the failure.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.1.3 -- */
{ id:'m3-expect', module:'M3', nav:'Expectation Values from the Trace', title:'Expectation Values from the Trace',
  objective:'Compute an outcome probability and an expectation value from a density operator.',
  keywords:'trace rho A expectation probability povm effects cyclicity born rule mixed state prediction',
  src:'L6 · expectation values and measurement probabilities', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · The density operator'},
  {t:'title', text:'Expectation Values from the Trace'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExpect(),
      caption:'$\\langle Z\\rangle$ and $\\langle X\\rangle$ for $\\tfrac12|0\\rangle\\langle 0|+\\tfrac12|{+}\\rangle\\langle{+}|$. The first two bars are the mean in each branch; the green bar is $\\operatorname{Tr}(\\rho A)$, their average.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Two averages, one formula', html:'Term by term, $\\operatorname{Tr}(\\rho A)=\\sum_{i}p_{i}\\langle\\psi_{i}|A|\\psi_{i}\\rangle$: the quantum mean in each branch, then the classical mean over branches. The formula never says which is which.'}]},
  ], right:[
    {t:'eq', key:true, label:'Predictions', tex:'\\langle A\\rangle = \\operatorname{Tr}\\left(\\rho A\\right), \\qquad p(m) = \\operatorname{Tr}\\left(\\rho E_{m}\\right)',
      note:'One formula for pure and mixed states. For $\\rho=|\\psi\\rangle\\langle\\psi|$, rotating the product inside the trace gives back $\\langle\\psi|A|\\psi\\rangle$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\rho &= \\begin{bmatrix}0.75&0.25\\\\0.25&0.25\\end{bmatrix} \\\\ \\langle Z\\rangle &= 0.75-0.25 = 0.5, \\quad \\langle X\\rangle = 2(0.25) = 0.5 \\end{aligned}',
        note:'The mixture in the figure. By branches, $\\langle Z\\rangle=\\tfrac12(1)+\\tfrac12(0)=0.5$: the same number, and no matrix was multiplied.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$\\rho=\\tfrac12|1\\rangle\\langle 1|+\\tfrac12|{+}\\rangle\\langle{+}|$.<div class="nsep"></div>What is $\\langle Z\\rangle$?',
        ask:{key:'m3-expect', choices:['$-\\tfrac12$','$0$','$\\tfrac12$'], answer:0,
          why:'By branches, $\\tfrac12(-1)+\\tfrac12(0)=-\\tfrac12$. The trace of $\\rho Z$ gives the same.'}}]}
  ]}
]},

/* Derivation: why Tr(rho A) is the mean, then the running example by matrices. */
{ id:'m3-expect-b', module:'M3', nav:'Expectation Values from the Trace (Derivation)', title:'Expectation Values from the Trace (Derivation)',
  objective:'Derive the trace formula for a mean from the pure-state mean, and compute the running example by matrix products.',
  keywords:'derivation trace of outer product completeness linearity expectation value mixture matrix product example',
  src:'L6 · expectation values and measurement probabilities', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · The density operator'},
  {t:'title', text:'Expectation Values from the Trace (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExpect(),
      caption:'The running example, $\\rho=\\tfrac12|0\\rangle\\langle 0|+\\tfrac12|{+}\\rangle\\langle{+}|$. Step 3 gets the green bars from two matrix products.'}
  ], right:[
    {t:'eq', label:'Step 1 · The trace of an outer product', tex:'\\operatorname{Tr}\\left(|u\\rangle\\langle v|\\right)=\\sum_{k}\\langle k|u\\rangle\\langle v|k\\rangle=\\langle v|\\Big(\\sum_{k}|k\\rangle\\langle k|\\Big)|u\\rangle=\\langle v|u\\rangle',
      note:'Write the trace in a basis. The two factors are numbers, so swap them. Then use completeness, $\\sum_{k}|k\\rangle\\langle k|=I$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Apply it to a mixture', tex:'\\begin{aligned}\\operatorname{Tr}\\left(|\\psi\\rangle\\langle\\psi|A\\right)&=\\langle\\psi|A|\\psi\\rangle\\\\\\operatorname{Tr}(\\rho A)&=\\sum_{i}p_{i}\\operatorname{Tr}\\left(|\\psi_{i}\\rangle\\langle\\psi_{i}|A\\right)=\\sum_{i}p_{i}\\langle\\psi_{i}|A|\\psi_{i}\\rangle\\end{aligned}',
        note:'In Step 1 take $|u\\rangle=|\\psi\\rangle$ and $\\langle v|=\\langle\\psi|A$. The trace is linear, so the weights $p_{i}$ come outside.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The running example by matrices', tex:'\\begin{aligned}\\rho Z&=\\begin{bmatrix}0.75&-0.25\\\\0.25&-0.25\\end{bmatrix},\\quad\\langle Z\\rangle=0.75-0.25=0.5\\\\\\rho X&=\\begin{bmatrix}0.25&0.75\\\\0.25&0.25\\end{bmatrix},\\quad\\langle X\\rangle=0.25+0.25=0.5\\end{aligned}',
        note:'$Z$ on the right changes the sign of the second column. $X$ on the right swaps the two columns. Add the diagonal of each product.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.1.4 -- */
{ id:'m3-ensemble', module:'M3', nav:'Non-Uniqueness of Ensembles', title:'Non-Uniqueness of Ensembles',
  objective:'Show two different ensembles with the same density operator and say what follows.',
  keywords:'ensemble decomposition not unique maximally mixed identity over two operationally identical preparation',
  src:'L6 · density operators: pure states, mixtures, and reduced states', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · The density operator'},
  {t:'title', text:'Non-Uniqueness of Ensembles'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figEnsemble(),
      caption:'Two preparations drawn in a cross-section of the qubit states. The pair $|0\\rangle$, $|1\\rangle$ and the pair $|{+}\\rangle$, $|{-}\\rangle$ each average to the centre, $I/2$.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'A story, not a fact', html:'"The qubit really was $|0\\rangle$ or $|1\\rangle$" is one story. The second device fits the same matrix, and no experiment picks one story over the other.'}]},
  ], right:[
    {t:'eq', key:true, label:'Two ensembles, one matrix', tex:'\\frac{I}{2} = \\tfrac12\\left(|0\\rangle\\langle 0| + |1\\rangle\\langle 1|\\right) = \\tfrac12\\left(|{+}\\rangle\\langle {+}| + |{-}\\rangle\\langle {-}|\\right)',
      note:'One device emits $|0\\rangle$ or $|1\\rangle$ on a fair coin; the other emits $|{+}\\rangle$ or $|{-}\\rangle$. The matrices are equal, so every prediction is equal too.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\langle Z\\rangle &= \\tfrac12(1-1) = \\tfrac12(0+0) = 0 \\\\ \\langle X\\rangle &= \\tfrac12(0+0) = \\tfrac12(1-1) = 0 \\end{aligned}',
        note:'The first device, then the second, computed by branches. In each basis both give a fair coin, which is what $I/2$ says.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A third device emits $|{+}i\\rangle$ or $|{-}i\\rangle$ on a fair coin.<div class="nsep"></div>Can any measurement tell it from the first two?',
        ask:{key:'m3-ensemble', choices:['No: its matrix is also $I/2$','Yes: measure $Y$','Yes, with enough copies'], answer:0,
          why:'$\\tfrac12\\left(|{+}i\\rangle\\langle{+}i|+|{-}i\\rangle\\langle{-}i|\\right)=I/2$. The same matrix gives the same statistics for every measurement.'}}]}
  ]}
]},

/* Derivation: the three fair-coin ensembles, each summed entry by entry. */
{ id:'m3-ensemble-b', module:'M3', nav:'Non-Uniqueness of Ensembles (Derivation)', title:'Non-Uniqueness of Ensembles (Derivation)',
  objective:'Add the outer products of two different ensembles entry by entry and show that both give the identity over two.',
  keywords:'derivation ensemble outer products plus minus circular states off diagonal cancel maximally mixed',
  src:'L6 · density operators: pure states, mixtures, and reduced states', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · The density operator'},
  {t:'title', text:'Non-Uniqueness of Ensembles (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figEnsemble(),
      caption:'Each pair of opposite points averages to the centre. Beside it, the same fact as matrices: the off-diagonal entries of each pair have opposite signs.'}
  ], right:[
    {t:'eq', label:'Step 1 · Write each outer product', tex:'|{\\pm}\\rangle\\langle{\\pm}|=\\tfrac12\\begin{bmatrix}1&\\pm1\\\\\\pm1&1\\end{bmatrix},\\qquad|{\\pm}i\\rangle\\langle{\\pm}i|=\\tfrac12\\begin{bmatrix}1&\\mp i\\\\\\pm i&1\\end{bmatrix}',
      note:'Use entry $jk=c_{j}c_{k}^{*}$. For $|{+}i\\rangle=\\tfrac{1}{\\sqrt2}(1,\\,i)$ the top-right entry is $\\tfrac{1}{\\sqrt2}\\cdot\\tfrac{-i}{\\sqrt2}=-\\tfrac{i}{2}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Average the X-basis pair', tex:'\\tfrac12\\left(|{+}\\rangle\\langle{+}|+|{-}\\rangle\\langle{-}|\\right)=\\tfrac14\\begin{bmatrix}1+1&1-1\\\\1-1&1+1\\end{bmatrix}=\\tfrac12 I',
        note:'Each weight is $\\tfrac12$ and each matrix carries another $\\tfrac12$. Inside that factor $\\tfrac12$ the off-diagonal entries are $+1$ and $-1$, and they cancel.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Average the Y-basis pair', tex:'\\tfrac12\\left(|{+}i\\rangle\\langle{+}i|+|{-}i\\rangle\\langle{-}i|\\right)=\\tfrac14\\begin{bmatrix}2&-i+i\\\\i-i&2\\end{bmatrix}=\\tfrac12 I',
        note:'The same cancellation, with $\\pm i$ in place of $\\pm1$. Three preparations, one matrix, so no measurement can tell them apart.'}]}
  ]}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m3-code-rho', module:'M3', nav:'The Density Operator in Code', title:'The Density Operator in Code',
  objective:'Build a density matrix, test a candidate against the three conditions, and compare two preparations of one state.',
  keywords:'code qiskit numpy program density matrix outer product positivity eigenvalues ensemble run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 3 · The density operator'},
  {t:'title', text:'The Density Operator in Code'},
  {t:'raw', html:()=>CODEBANK.page('m3-code-rho')}
]},

/* ---------------------------------------------------------------- 3.2.1 -- */
{ id:'m3-purity', module:'M3', nav:'Purity', title:'Purity',
  objective:'Compute the purity of a state and place it between its two bounds.',
  keywords:'purity trace rho squared bounds maximally mixed pure state rank one idempotent dimension',
  src:'L6 · which matrices are physical states?', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Purity and the ball of states'},
  {t:'title', text:'Purity'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figPurity(),
      caption:'The purity of $(1-p)|0\\rangle\\langle 0| + p|1\\rangle\\langle 1|$. It is one at both ends and one half in the middle, where the coin is fair. For a qubit it never goes below one half.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'How mixed, not which state', html:'Purity is one number and a qubit state needs three. A whole family of states shares each value of the purity.'}]},
  ], right:[
    {t:'eq', key:true, label:'Purity', tex:'\\gamma = \\operatorname{Tr}\\left(\\rho^{2}\\right) = \\sum_{k}\\lambda_{k}^{2}, \\qquad \\frac{1}{d} \\le \\gamma \\le 1',
      note:'It is one exactly for pure states, where $\\rho^{2}=\\rho$, and $1/d$ exactly for $I/d$. No diagonalising is needed: $\\operatorname{Tr}\\rho^{2}$ is the sum of $|\\rho_{jk}|^{2}$ over all entries.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\gamma &= 0.75^{2}+0.25^{2}+2(0.25)^{2} \\\\ &= 0.5625+0.0625+0.125 = 0.75 \\end{aligned}',
        note:'For $\\rho=\\begin{bmatrix}0.75&0.25\\\\0.25&0.25\\end{bmatrix}$. Its eigenvalues are about $0.854$ and $0.146$, and $0.854^{2}+0.146^{2}=0.75$ as well.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$\\rho=\\begin{bmatrix}0.8&0\\\\0&0.2\\end{bmatrix}$.<div class="nsep"></div>What is its purity?',
        ask:{key:'m3-purity', choices:['$0.68$','$0.8$','$1$'], answer:0,
          why:'$0.8^{2}+0.2^{2}=0.64+0.04=0.68$, between $\\tfrac12$ and $1$.'}}]}
  ]}
]},

/* Derivation: the entry formula for the purity, then its two bounds. */
{ id:'m3-purity-b', module:'M3', nav:'Purity (Derivation)', title:'Purity (Derivation)',
  objective:'Derive the entry formula for the purity and its two bounds from the eigenvalues.',
  keywords:'derivation purity sum of squared entries eigenvalues bounds one over d cauchy schwarz pure maximally mixed',
  src:'L6 · which matrices are physical states?', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Purity and the ball of states'},
  {t:'title', text:'Purity (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figPurity(),
      caption:'The curve stays between the two bounds derived here: $1$ at the ends, where one eigenvalue is $1$, and $\\tfrac12=1/d$ in the middle, where both are $\\tfrac12$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Write the trace of the square', tex:'\\operatorname{Tr}\\left(\\rho^{2}\\right)=\\sum_{j}\\sum_{k}\\rho_{jk}\\,\\rho_{kj}=\\sum_{j,k}|\\rho_{jk}|^{2}',
      note:'Entry $jj$ of $\\rho^{2}$ is $\\sum_{k}\\rho_{jk}\\rho_{kj}$. Since $\\rho$ is Hermitian, $\\rho_{kj}=\\rho_{jk}^{*}$, and each product is a squared modulus.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The upper bound', tex:'0\\le\\lambda_{k}\\le1\\;\\Longrightarrow\\;\\gamma=\\sum_{k}\\lambda_{k}^{2}\\le\\sum_{k}\\lambda_{k}=1',
        note:'In the eigenbasis $\\rho^{2}$ has entries $\\lambda_{k}^{2}$. Each $\\lambda_{k}$ is a probability, so $\\lambda_{k}^{2}\\le\\lambda_{k}$. Equality needs every $\\lambda_{k}$ to be $0$ or $1$: a pure state.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The lower bound', tex:'1=\\Big(\\sum_{k=1}^{d}1\\cdot\\lambda_{k}\\Big)^{2}\\le d\\sum_{k}\\lambda_{k}^{2}\\;\\Longrightarrow\\;\\gamma\\ge\\frac1d',
        note:'This is Cauchy-Schwarz for the vector of ones and the vector of eigenvalues. Equality needs the two vectors parallel: every $\\lambda_{k}=1/d$, which is $I/d$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.2.2 -- */
{ id:'m3-ball', module:'M3', nav:'The Bloch Ball', title:'The Bloch Ball',
  objective:'Write a qubit density operator in the Pauli basis and read purity off the length of its vector.',
  keywords:'bloch vector ball pauli expansion length purity eigenvalues mixed inside sphere surface qubit',
  src:'L6 · example: a pure qubit', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Purity and the ball of states'},
  {t:'title', text:'The Bloch Ball'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figBall(),
      caption:'A flat cross-section of the ball. A pure state reaches the rim, a mixed one falls short, and $I/2$ sits at the centre. Chapter 4 draws the whole sphere.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'The centre is not a superposition', html:'$\\left(|0\\rangle+|1\\rangle\\right)/\\sqrt2$ is $|{+}\\rangle$, a pure state on the rim. The centre is the mixture of $|0\\rangle$ and $|1\\rangle$. Adding vectors is not adding matrices.'}]},
  ], right:[
    {t:'eq', key:true, label:'Pauli form', tex:'\\rho = \\tfrac12\\left(I + \\mathbf{r}\\cdot\\boldsymbol\\sigma\\right), \\qquad \\operatorname{Tr}\\rho^{2} = \\tfrac12\\left(1 + |\\mathbf{r}|^{2}\\right)',
      note:'Here $r_{a}=\\operatorname{Tr}(\\rho\\,\\sigma_{a})$, the three Pauli means. The eigenvalues are $\\tfrac12(1\\pm|\\mathbf{r}|)$, so positivity is $|\\mathbf{r}|\\le 1$: pure states on the surface, mixed ones inside.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} r_{z} &= 0.75-0.25 = 0.5, \\quad r_{x} = 2(0.25) = 0.5 \\\\ |\\mathbf{r}|^{2} &= 0.5, \\quad \\tfrac12\\left(1+0.5\\right) = 0.75 \\end{aligned}',
        note:'For $\\rho=\\begin{bmatrix}0.75&0.25\\\\0.25&0.25\\end{bmatrix}$, with $r_{y}=0$. The purity is $0.75$, as on the last slide.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A qubit state has $\\mathbf{r}=(0.6,\\,0,\\,0)$.<div class="nsep"></div>What are the eigenvalues of $\\rho$?',
        ask:{key:'m3-ball', choices:['$0.8$ and $0.2$','$0.6$ and $0.4$','$0.68$ and $0.32$'], answer:0,
          why:'$\\tfrac12(1\\pm 0.6)$ gives $0.8$ and $0.2$.'}}]}
  ]}
]},

/* Derivation: purity and eigenvalues from the Pauli form. */
{ id:'m3-ball-b', module:'M3', nav:'The Bloch Ball (Derivation)', title:'The Bloch Ball (Derivation)',
  objective:'Write the Pauli form of a qubit state as a matrix and derive its purity and eigenvalues from the Bloch vector.',
  keywords:'derivation bloch vector pauli form matrix entries purity determinant eigenvalues length ball',
  src:'L6 · example: a pure qubit', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Purity and the ball of states'},
  {t:'title', text:'The Bloch Ball (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figBall(),
      caption:'Step 3 shows why the rim is the edge: at $|\\mathbf{r}|=1$ the smaller eigenvalue reaches $0$, and outside the ball it would be negative.'}
  ], right:[
    {t:'eq', label:'Step 1 · Write the Pauli form as a matrix', tex:'\\rho=\\tfrac12\\left(I+r_{x}X+r_{y}Y+r_{z}Z\\right)=\\tfrac12\\begin{bmatrix}1+r_{z}&r_{x}-ir_{y}\\\\r_{x}+ir_{y}&1-r_{z}\\end{bmatrix}',
      note:'Add the four matrices entry by entry. $X$ fills the off-diagonal with $r_{x}$, $Y$ with $\\mp ir_{y}$, and $Z$ the diagonal with $\\pm r_{z}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The purity', tex:'\\begin{aligned}\\operatorname{Tr}\\rho^{2}&=\\tfrac14\\left[(1+r_{z})^{2}+(1-r_{z})^{2}+2(r_{x}^{2}+r_{y}^{2})\\right]\\\\&=\\tfrac14\\left[2+2|\\mathbf{r}|^{2}\\right]=\\tfrac12\\left(1+|\\mathbf{r}|^{2}\\right)\\end{aligned}',
        note:'Use the purity as the sum of $|\\rho_{jk}|^{2}$. The off-diagonal entries are $(r_{x}\\mp ir_{y})/2$; inside the factor $\\tfrac12$, which the purity line carries as $\\tfrac14$, each has $|r_{x}\\mp ir_{y}|^{2}=r_{x}^{2}+r_{y}^{2}$, and the cross terms $\\pm2r_{z}$ cancel.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The eigenvalues', tex:'\\det\\rho=\\tfrac14\\left(1-|\\mathbf{r}|^{2}\\right)\\;\\Longrightarrow\\;\\lambda=\\tfrac12\\pm\\sqrt{\\tfrac14-\\det\\rho}=\\tfrac12\\left(1\\pm|\\mathbf{r}|\\right)',
        note:'The determinant is $\\tfrac14\\left[(1-r_{z}^{2})-(r_{x}^{2}+r_{y}^{2})\\right]$. The eigenvalue formula is the one from the derivation of physical matrices.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.L1a -- */
{ id:'m3-lab-f1', module:'M3', nav:'Laboratory F1 — A Point in the Bloch Ball', title:'Laboratory F1 — A Point in the Bloch Ball',
  objective:'Let the reader set a direction and a radius and read the eigenvalues and purity of the state that gives.',
  keywords:'laboratory bloch ball point radius direction eigenvalues purity pauli vector rank one pure mixed',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Purity and the ball of states'},
  {t:'title', text:'Laboratory F1 — A Point in the Bloch Ball'},
  {t:'small', html:'The left panel is the flat cross-section at the chosen azimuth, with the point the three sliders place. The right panel follows the purity as only the radius moves, with the direction held fixed. Move the polar angle and the azimuth without touching the radius, and watch the purity readout not move at all: purity is a property of the length alone.'},
  {t:'lab', id:'F1'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m3-code-purity', module:'M3', nav:'Purity and the Bloch Ball in Code', title:'Purity and the Bloch Ball in Code',
  objective:'Compute a purity by two routes, read the Bloch vector of a mixed state, and follow the purity of a mixture.',
  keywords:'code qiskit numpy program purity bloch vector pauli expansion mixture eigenvalues run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 3 · Purity and the ball of states'},
  {t:'title', text:'Purity and the Bloch Ball in Code'},
  {t:'raw', html:()=>CODEBANK.page('m3-code-purity')}
]},

/* ---------------------------------------------------------------- 3.3.1 -- */
{ id:'m3-kraus', module:'M3', nav:'Quantum Channels and Kraus Operators', title:'Quantum Channels and Kraus Operators',
  objective:'State the Kraus form of a channel and check that it preserves the trace.',
  keywords:'quantum channel kraus operators cptp completely positive trace preserving operator sum environment',
  src:'L6 · quantum channels and Kraus operators', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Quantum channels'},
  {t:'title', text:'Quantum Channels and Kraus Operators'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figKraus(),
      caption:'A channel is one unitary on the system and its environment, with the environment then ignored. The whole is still closed; the map on $\\rho$ is not unitary only because part of the result is never read.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'The operators are not the channel', html:'Two different sets of Kraus operators can give the same map. Only $\\rho\\mapsto\\mathcal{E}(\\rho)$ is physical, not the individual $K_{k}$.'}]},
  ], right:[
    {t:'eq', key:true, label:'Kraus form', tex:'\\mathcal{E}(\\rho) = \\sum_{k} K_{k}\\,\\rho\\,K_{k}^{\\dagger}, \\qquad \\sum_{k} K_{k}^{\\dagger}K_{k} = I',
      note:'The second condition keeps the trace, because $\\operatorname{Tr}\\left(K\\rho K^{\\dagger}\\right)=\\operatorname{Tr}\\left(K^{\\dagger}K\\rho\\right)$. A unitary is the one-term case, $K_{0}=U$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} K_{0} &= \\sqrt{1-p}\\,I, \\quad K_{1} = \\sqrt{p}\\,X \\\\ K_{0}^{\\dagger}K_{0} + K_{1}^{\\dagger}K_{1} &= (1-p)\\,I + p\\,I = I \\end{aligned}',
        note:'The <b>bit-flip</b> channel: $X$ with probability $p$, nothing otherwise. $X^{\\dagger}X=I$, so the two terms add to the identity and the trace is kept.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The bit-flip channel with $p=\\tfrac14$ acts on $|0\\rangle$.<div class="nsep"></div>What is $\\rho_{11}$ afterwards?',
        ask:{key:'m3-kraus', choices:['$\\tfrac14$','$\\tfrac12$','$0$'], answer:0,
          why:'With probability $\\tfrac34$ nothing happens and with $\\tfrac14$ the state becomes $X|0\\rangle=|1\\rangle$. So $\\rho=\\operatorname{diag}(\\tfrac34,\\tfrac14)$.'}}]}
  ]}
]},

/* Derivation: why the completeness condition keeps the trace, then the bit
   flip worked term by term. */
{ id:'m3-kraus-b', module:'M3', nav:'Quantum Channels and Kraus Operators (Derivation)', title:'Quantum Channels and Kraus Operators (Derivation)',
  objective:'Derive trace preservation from the Kraus condition, and apply the bit-flip channel to a state term by term.',
  keywords:'derivation kraus trace preserving cyclic trace completeness bit flip term by term output state',
  src:'L6 · quantum channels and Kraus operators', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Quantum channels'},
  {t:'title', text:'Quantum Channels and Kraus Operators (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figKraus(),
      caption:'Each Kraus operator is one way the environment can end up. The terms $K_{k}\\rho K_{k}^{\\dagger}$ are the branches, and their traces are the branch probabilities.'}
  ], right:[
    {t:'eq', label:'Step 1 · The trace is kept', tex:'\\begin{aligned}\\operatorname{Tr}\\mathcal{E}(\\rho)&=\\sum_{k}\\operatorname{Tr}\\left(K_{k}\\rho K_{k}^{\\dagger}\\right)=\\sum_{k}\\operatorname{Tr}\\left(K_{k}^{\\dagger}K_{k}\\rho\\right)\\\\&=\\operatorname{Tr}\\Big(\\big(\\textstyle\\sum_{k}K_{k}^{\\dagger}K_{k}\\big)\\rho\\Big)=\\operatorname{Tr}\\rho=1\\end{aligned}',
      note:'The trace is linear, and a product inside a trace may be rotated: $\\operatorname{Tr}(ABC)=\\operatorname{Tr}(CAB)$. The completeness condition then turns the sum into $I$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Bit flip on the ground state, term by term', tex:'\\begin{aligned}K_{0}\\rho K_{0}^{\\dagger}&=\\tfrac34\\,|0\\rangle\\langle 0|\\\\K_{1}\\rho K_{1}^{\\dagger}&=\\tfrac14\\,X|0\\rangle\\langle 0|X=\\tfrac14\\,|1\\rangle\\langle 1|\\end{aligned}',
        note:'For $\\rho=|0\\rangle\\langle 0|$ and $p=\\tfrac14$: $K_{0}=\\sqrt{3/4}\\,I$ and $K_{1}=\\sqrt{1/4}\\,X$. Each square root appears twice, once on each side, so it gives the weight itself.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Add the branches', tex:'\\mathcal{E}(\\rho)=\\begin{bmatrix}\\tfrac34&0\\\\0&\\tfrac14\\end{bmatrix},\\qquad\\operatorname{Tr}\\mathcal{E}(\\rho)=\\tfrac34+\\tfrac14=1',
        note:'A pure input has become a mixture. The trace is one, as Step 1 promised.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.3.2 -- */
{ id:'m3-damp', module:'M3', nav:'Amplitude Damping', title:'Amplitude Damping',
  objective:'Apply the amplitude-damping Kraus operators and say what happens to each entry.',
  keywords:'amplitude damping relaxation energy loss spontaneous emission kraus population coherence square root',
  src:'L6 · quantum channels and Kraus operators', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Quantum channels'},
  {t:'title', text:'Amplitude Damping'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDamp(),
      caption:'The upper population and the coherence of $|{+}\\rangle$ under damping. The population falls linearly in $\\gamma$ and the coherence as its square root, so more coherence is left than population.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'A fixed point', html:'At $\\gamma=1$ every state becomes $|0\\rangle$. Damping drives the qubit to one state; dephasing, next, destroys as much and drives it nowhere.'}]},
  ], right:[
    {t:'eq', key:true, label:'Amplitude damping', tex:'K_{0}=\\begin{bmatrix}1&0\\\\0&\\sqrt{1-\\gamma}\\end{bmatrix}, \\qquad K_{1}=\\begin{bmatrix}0&\\sqrt{\\gamma}\\\\0&0\\end{bmatrix}',
      note:'$\\gamma$ is the probability that the upper level emits. Multiplied out: $\\rho_{11}\\mapsto(1-\\gamma)\\,\\rho_{11}$ and $\\rho_{01}\\mapsto\\sqrt{1-\\gamma}\\,\\rho_{01}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\rho_{11} &\\to \\tfrac12\\left(1-\\tfrac12\\right) = 0.25, \\quad \\rho_{00} \\to 0.75 \\\\ \\rho_{01} &\\to \\tfrac12\\sqrt{0.5} \\approx 0.354, \\quad \\operatorname{Tr}\\rho^{2} = 0.875 \\end{aligned}',
        note:'For $|{+}\\rangle$ with $\\gamma=\\tfrac12$. The state moves inside the ball and towards $|0\\rangle$, where all the population ends up.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$|1\\rangle$ goes through amplitude damping with $\\gamma=0.3$.<div class="nsep"></div>What is $\\rho_{11}$ afterwards?',
        ask:{key:'m3-damp', choices:['$0.7$','$0.3$','$\\sqrt{0.7}$'], answer:0,
          why:'$\\rho_{11}\\mapsto(1-\\gamma)\\,\\rho_{11}=0.7$. The square root belongs to the coherence, not to the population.'}}]}
  ]}
]},

/* Derivation: the two Kraus terms of amplitude damping multiplied out. */
{ id:'m3-damp-b', module:'M3', nav:'Amplitude Damping (Derivation)', title:'Amplitude Damping (Derivation)',
  objective:'Multiply out the two amplitude-damping terms and derive the map on each entry of the density matrix.',
  keywords:'derivation amplitude damping kraus terms entries population moves coherence square root trace kept',
  src:'L6 · quantum channels and Kraus operators', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Quantum channels'},
  {t:'title', text:'Amplitude Damping (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDamp(),
      caption:'The two rules derived here. The population falls as $1-\\gamma$ and the coherence as $\\sqrt{1-\\gamma}$.'}
  ], right:[
    {t:'eq', label:'Step 1 · The term that keeps the qubit', tex:'K_{0}\\rho K_{0}^{\\dagger}=\\begin{bmatrix}\\rho_{00}&\\sqrt{1-\\gamma}\\,\\rho_{01}\\\\\\sqrt{1-\\gamma}\\,\\rho_{10}&(1-\\gamma)\\,\\rho_{11}\\end{bmatrix}',
      note:'$K_{0}=\\operatorname{diag}(1,\\sqrt{1-\\gamma})$ is diagonal, so entry $jk$ is multiplied by $d_{j}d_{k}$. The upper level appears twice in $\\rho_{11}$ and once in $\\rho_{01}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The term that emits', tex:'K_{1}\\rho K_{1}^{\\dagger}=\\gamma\\,|0\\rangle\\langle 1|\\rho|1\\rangle\\langle 0|=\\gamma\\,\\rho_{11}\\,|0\\rangle\\langle 0|',
        note:'$K_{1}=\\sqrt{\\gamma}\\,|0\\rangle\\langle 1|$ takes the upper level to the lower one. $\\langle 1|\\rho|1\\rangle=\\rho_{11}$ is a number.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Add the two terms', tex:'\\mathcal{E}(\\rho)=\\begin{bmatrix}\\rho_{00}+\\gamma\\rho_{11}&\\sqrt{1-\\gamma}\\,\\rho_{01}\\\\\\sqrt{1-\\gamma}\\,\\rho_{10}&(1-\\gamma)\\,\\rho_{11}\\end{bmatrix}',
        note:'The population $\\gamma\\rho_{11}$ leaves the upper level and arrives in the lower one, so the trace is kept. The coherence only shrinks.'}]}
  ]}
]},

/* Worked example: damping applied to |+>, to the final purity. */
{ id:'m3-damp-ex', module:'M3', nav:'Worked example · damping a superposition', title:'Worked example: damping a superposition',
  objective:'Apply amplitude damping to a superposition entry by entry and compute the purity of the result.',
  keywords:'worked example amplitude damping plus state gamma one half entries purity square root error',
  src:'L6 · quantum channels and Kraus operators', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: Damping a Superposition'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDamp(),
      caption:'Read the two curves at $\\gamma=0.5$: the population is $0.25$ and the coherence about $0.354$.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Multiplying the coherence by $1-\\gamma$, like the population. That gives $\\rho_{01}=0.25$ and a purity of $0.75$. The coherence carries one factor of the amplitude, so it takes the square root.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$|{+}\\rangle$ goes through amplitude damping with $\\gamma=\\tfrac12$.<div class="nsep"></div>What is the purity of the output?',
      ask:{key:'m3-damp-ex', choices:['$0.875$','$0.75$','$1$'], answer:0,
        why:'$0.75^{2}+0.25^{2}+2\\left(\\tfrac{\\sqrt2}{4}\\right)^{2}=0.5625+0.0625+0.25=0.875$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Write the input and the map', tex:'\\rho=\\tfrac12\\begin{bmatrix}1&1\\\\1&1\\end{bmatrix},\\qquad\\rho_{00}\\to\\rho_{00}+\\gamma\\rho_{11},\\;\\;\\rho_{11}\\to(1-\\gamma)\\rho_{11},\\;\\;\\rho_{01}\\to\\sqrt{1-\\gamma}\\,\\rho_{01}',
        note:'Every entry of $|{+}\\rangle\\langle{+}|$ is $\\tfrac12$. The map is the one derived on the previous slide.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Put in the numbers', tex:'\\rho_{00}=\\tfrac12+\\tfrac12\\cdot\\tfrac12=0.75,\\quad\\rho_{11}=\\tfrac12\\cdot\\tfrac12=0.25,\\quad\\rho_{01}=\\sqrt{0.5}\\cdot\\tfrac12\\approx0.354',
        note:'The trace is $0.75+0.25=1$, so no probability was lost.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The purity', tex:'\\begin{aligned}\\operatorname{Tr}\\rho_{\\mathrm{out}}^{2}&=0.75^{2}+0.25^{2}+2\\left(\\tfrac{\\sqrt2}{4}\\right)^{2}\\\\&=0.5625+0.0625+0.25=0.875\\end{aligned}',
        note:'The purity is the sum of $|\\rho_{jk}|^{2}$ over all four entries, and the coherence appears twice. Below one, so the output is mixed.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.3.3 -- */
{ id:'m3-dephase', module:'M3', nav:'Dephasing', title:'Dephasing',
  objective:'Apply the phase-flip channel and identify what it does and does not change.',
  keywords:'dephasing phase flip channel decoherence coherence populations unchanged measured and ignored basis',
  src:'L6 · quantum channels and Kraus operators', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Quantum channels'},
  {t:'title', text:'Dephasing'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDephase(),
      caption:'The populations and the coherence of $|{+}\\rangle$ under the phase-flip channel. The populations stay at one half. Only the coherence moves, and it carries every interference effect.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Decoherence needs a basis', html:'This channel destroys coherence in the $Z$ basis only. A qubit in $|0\\rangle$ is untouched by any amount of it.'}]},
  ], right:[
    {t:'eq', key:true, label:'Phase flip', tex:'\\mathcal{E}_{Z}(\\rho) = (1-p)\\,\\rho + p\\,Z\\rho Z',
      note:'$Z$ keeps the diagonal and flips the sign of the off-diagonal. So the populations never move, and $\\rho_{01}\\mapsto(1-2p)\\,\\rho_{01}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} p = \\tfrac12:&\\quad \\rho \\mapsto |0\\rangle\\langle 0|\\rho|0\\rangle\\langle 0| + |1\\rangle\\langle 1|\\rho|1\\rangle\\langle 1| \\\\ p = 1:&\\quad \\rho \\mapsto Z\\rho Z \\end{aligned}',
        note:'At one half the coherence is gone: this is a $Z$ measurement with the result thrown away, as in chapter 2. At $p=1$ the channel is the gate $Z$, and the coherence is back with a sign change.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$|{+}\\rangle$ goes through the phase-flip channel with $p=0.1$.<div class="nsep"></div>What is $|\\rho_{01}|$ afterwards?',
        ask:{key:'m3-dephase', choices:['$0.4$','$0.45$','$0.5$'], answer:0,
          why:'$\\rho_{01}=\\tfrac12$ for $|{+}\\rangle$, times $1-2p=0.8$, gives $0.4$.'}}]}
  ]}
]},

/* Derivation: Z rho Z entry by entry, then the mixture and its two special values. */
{ id:'m3-dephase-b', module:'M3', nav:'Dephasing (Derivation)', title:'Dephasing (Derivation)',
  objective:'Derive the effect of the phase-flip channel on each entry, and show that at one half it is a measurement with the result ignored.',
  keywords:'derivation phase flip Z rho Z sign of coherence one minus two p measurement result ignored projectors',
  src:'L6 · quantum channels and Kraus operators', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Quantum channels'},
  {t:'title', text:'Dephasing (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figDephase(),
      caption:'The figure plots the size of the coherence of $|{+}\\rangle$, $\\tfrac12|1-2p|$, from Step 2. It is zero at $p=\\tfrac12$ and back to $\\tfrac12$ at $p=1$, where only the sign has changed.'}
  ], right:[
    {t:'eq', label:'Step 1 · What Z does on both sides', tex:'Z\\rho Z=\\begin{bmatrix}\\rho_{00}&-\\rho_{01}\\\\-\\rho_{10}&\\rho_{11}\\end{bmatrix}',
      note:'$Z=\\operatorname{diag}(1,-1)$, so entry $jk$ is multiplied by $z_{j}z_{k}$. On the diagonal that is $(\\pm1)^{2}=1$; off it, $(1)(-1)=-1$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Mix the two branches', tex:'(1-p)\\rho+pZ\\rho Z=\\begin{bmatrix}\\rho_{00}&(1-2p)\\,\\rho_{01}\\\\(1-2p)\\,\\rho_{10}&\\rho_{11}\\end{bmatrix}',
        note:'The diagonal gets $(1-p)+p=1$. The off-diagonal gets $(1-p)-p=1-2p$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · At one half', tex:'p=\\tfrac12:\\quad\\begin{bmatrix}\\rho_{00}&0\\\\0&\\rho_{11}\\end{bmatrix}=|0\\rangle\\langle 0|\\rho|0\\rangle\\langle 0|+|1\\rangle\\langle 1|\\rho|1\\rangle\\langle 1|',
        note:'$|0\\rangle\\langle 0|\\rho|0\\rangle\\langle 0|=\\rho_{00}|0\\rangle\\langle 0|$, and the same for $1$. This is a $Z$ measurement whose result nobody reads.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.L1 --- */
{ id:'m3-lab-e', module:'M3', nav:'Laboratory E \u2014 A Channel on the Bloch Ball', title:'Laboratory E \u2014 A Channel on the Bloch Ball',
  objective:'Let the reader choose a state and a channel and watch the ball of states deform.',
  keywords:'laboratory channel bloch ball depolarising amplitude damping dephasing purity contraction fixed point',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Quantum channels'},
  {t:'title', text:'Laboratory E \u2014 A Channel on the Bloch Ball'},
  {t:'small', html:'The left panel is the flat cross-section of the ball again, with the chosen input state and where the channel sends it, and with the whole rim carried along so the deformation of the set is visible. The right panel follows the purity as the strength is turned up. Find the state each channel leaves alone, and notice that two of the three channels have one and the third has a whole line of them.'},
  {t:'lab', id:'E'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m3-code-channels', module:'M3', nav:'Quantum Channels in Code', title:'Quantum Channels in Code',
  objective:'Check that a set of Kraus operators keeps the trace, and apply amplitude damping and dephasing to a state.',
  keywords:'code qiskit numpy program kraus channel amplitude damping dephasing bit flip coherence run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 3 · Quantum channels'},
  {t:'title', text:'Quantum Channels in Code'},
  {t:'raw', html:()=>CODEBANK.page('m3-code-channels')}
]},

/* ---------------------------------------------------------------- 3.4.1 -- */
{ id:'m3-t1t2', module:'M3', nav:'Relaxation and Dephasing Times', title:'Relaxation and Dephasing Times',
  objective:'Write the two exponential decays and derive the inequality between their times.',
  keywords:'T1 T2 relaxation dephasing lindblad master equation exponential decay coherence time inequality echo',
  src:'L6 · Markovian relaxation and dephasing', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Relaxation and dephasing'},
  {t:'title', text:'Relaxation and Dephasing Times'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figT1T2(),
      caption:'Population and coherence against time, each divided by its value at $t=0$, for $T_{2}=1.5\\,T_{1}$. The faint curve is the ceiling $T_{2}=2T_{1}$: no coherence decays more slowly than that.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'$T_{2}$ and $T_{2}^{*}$ differ', html:'$T_{2}^{*}$ comes from a plain interference run and includes drift of the qubit frequency. A spin echo cancels a frequency offset that stays constant during each run, and the $T_{2}$ it gives can be longer. Say which one was measured.'}]},
  ], right:[
    {t:'eq', key:true, label:'Two decays', tex:'\\begin{aligned} \\rho_{11}(t) &= \\rho_{11}^{\\mathrm{eq}} + \\left[\\rho_{11}(0)-\\rho_{11}^{\\mathrm{eq}}\\right]e^{-t/T_{1}} \\\\ \\rho_{01}(t) &= e^{-t/T_{2}}\\,\\rho_{01}(0) \\end{aligned}',
      note:'$T_{1}$ is how long a population lasts, $T_{2}$ how long a relative phase lasts. Losing population also costs coherence: damping took $\\rho_{01}$ as $\\sqrt{1-\\gamma}$, which is half the rate.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'The bound on T2', tex:'\\frac{1}{T_{2}} = \\frac{1}{2T_{1}} + \\frac{1}{T_{\\phi}} \\qquad\\Longrightarrow\\qquad T_{2} \\le 2T_{1}',
        note:'$1/T_{\\phi}$ is a separate pure-dephasing rate. With none, $T_{2}=2T_{1}$, the best a qubit can do. The figure has $T_{\\phi}=6\\,T_{1}$, which gives $T_{2}=1.5\\,T_{1}$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A qubit has $T_{1}=100\\,\\mu\\text{s}$ and $T_{\\phi}=200\\,\\mu\\text{s}$.<div class="nsep"></div>What is $T_{2}$?',
        ask:{key:'m3-t1t2', choices:['$100\\,\\mu\\text{s}$','$200\\,\\mu\\text{s}$','$67\\,\\mu\\text{s}$'], answer:0,
          why:'$1/T_{2}=1/200+1/200=1/100$, so $T_{2}=100\\,\\mu\\text{s}$: half the ceiling $2T_{1}=200\\,\\mu\\text{s}$.'}}]}
  ]}
]},

/* Derivation: the coherence decay rate from damping plus pure dephasing. */
{ id:'m3-t1t2-b', module:'M3', nav:'Relaxation and Dephasing Times (Derivation)', title:'Relaxation and Dephasing Times (Derivation)',
  objective:'Derive the rate formula for T2 from amplitude damping over time and a separate dephasing, and the bound T2 at most 2 T1.',
  keywords:'derivation T1 T2 rate damping over time square root half rate pure dephasing multiply bound',
  src:'L6 · Markovian relaxation and dephasing', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Relaxation and dephasing'},
  {t:'title', text:'Relaxation and Dephasing Times (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figT1T2(),
      caption:'The faint ceiling is the case $1/T_{\\phi}=0$ in Step 3. Any pure dephasing pulls the coherence below it.'}
  ], right:[
    {t:'eq', label:'Step 1 · Damping over a time interval', tex:'1-\\gamma(t)=e^{-t/T_{1}}\\;\\Longrightarrow\\;\\rho_{11}(t)=e^{-t/T_{1}}\\,\\rho_{11}(0)',
      note:'Take the qubit cold enough that $\\rho_{11}^{\\mathrm{eq}}=0$. Then the population rule $(1-\\gamma)\\rho_{11}$ of amplitude damping is the $T_{1}$ decay.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · What damping does to the coherence', tex:'\\sqrt{1-\\gamma(t)}=\\sqrt{e^{-t/T_{1}}}=e^{-t/(2T_{1})}',
        note:'The coherence takes the square root of the same factor, so it decays at half the rate. Damping alone gives $T_{2}=2T_{1}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Add pure dephasing', tex:'\\begin{aligned}\\rho_{01}(t)&=e^{-t/(2T_{1})}\\,e^{-t/T_{\\phi}}\\,\\rho_{01}(0)=e^{-t/T_{2}}\\,\\rho_{01}(0)\\\\\\frac{1}{T_{2}}&=\\frac{1}{2T_{1}}+\\frac{1}{T_{\\phi}}\\ge\\frac{1}{2T_{1}}\\;\\Longrightarrow\\;T_{2}\\le2T_{1}\\end{aligned}',
        note:'Dephasing multiplies the coherence by its own factor and leaves the populations alone. Exponentials multiply, so the rates add. For $T_{1}=100$ and $T_{\\phi}=200\\,\\mu\\text{s}$: $1/T_{2}=1/200+1/200$, so $T_{2}=100\\,\\mu\\text{s}$.'}]}
  ]}
]},

/* ------------------------------------------------------------ 3.4 real --- */
realGallery({ id:'m3-real-cryostat', nav:'Relaxation and Dephasing Around Us',
  title:'Relaxation and Dephasing Around Us', eyebrow:'Module 3 · Relaxation and dephasing',
  objective:'See T1 and T2 as properties of a real, cooled qubit, and see why the gate time and the coherence time are compared, not just T1 alone.',
  keywords:'examples dilution refrigerator cryostat superconducting qubit T1 T2 coherence time gate count real world',
  photo:['m3_cryostat','An open dilution refrigerator with gold-plated stages and coaxial cables running down to the coldest plate',
    'A superconducting qubit sits on the coldest stage, near absolute zero, at the bottom of the wiring shown here.'],
  figs:[
    [()=>figRealT1T2(), 'Population and coherence at the best case $T_{2}=2T_{1}$.'],
    [()=>figGateBudget(), 'Gates before $1/e$, at $T_{1}=100\\,\\mu\\text{s}$, for three gate times.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Why the cold', html:'Below about $20\\,\\text{mK}$, stray thermal photons cannot flip the qubit on their own.'},
    {t:'note', kind:'warn', head:'A gate count, not a runtime', html:'A long $T_{1}$ wasted on slow gates buys nothing: compare the gate time against $T_{1}$, not $T_1$ alone.'}
  ]}),

/* ---------------------------------------------------------------- code --- */
{ id:'m3-code-t1t2', module:'M3', nav:'Relaxation and Dephasing in Code', title:'Relaxation and Dephasing in Code',
  objective:'Compute T2 from two rates, print the two decays, and build the continuous decay out of many small channels.',
  keywords:'code qiskit numpy program T1 T2 relaxation dephasing decay exponential kraus steps run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 3 · Relaxation and dephasing'},
  {t:'title', text:'Relaxation and Dephasing in Code'},
  {t:'raw', html:()=>CODEBANK.page('m3-code-t1t2')}
]},

/* ---------------------------------------------------------------- 3.5.1 -- */
{ id:'m3-order', module:'M3', nav:'Two-Qubit States and Qubit Ordering', title:'Two-Qubit States and Qubit Ordering',
  objective:'Write a two-qubit state in the fixed ordering and locate each amplitude.',
  keywords:'two qubits tensor product basis ordering convention kronecker significant bit index product state',
  src:'L6 · composite systems and tensor products', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Composite systems and the partial trace'},
  {t:'title', text:'Two-Qubit States and Qubit Ordering'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figOrder(),
      caption:'Which entry belongs to which pair of bits, in this course\u2019s ordering $|q_{1}q_{0}\\rangle$. Circuit drawings put $q_{0}$ at the top; that is a drawing convention, not a second ordering.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'This one fails silently', html:'The other ordering builds $(ac,\\,bc,\\,ad,\\,bd)$ from the same two states. No error, norm one, and a different state. Print the four amplitudes whenever a state moves between programs.'}]},
  ], right:[
    {t:'eq', key:true, label:'Two qubits', tex:'|\\psi\\rangle = c_{0}|00\\rangle + c_{1}|01\\rangle + c_{2}|10\\rangle + c_{3}|11\\rangle',
      note:'Entry $x$ of the column is the amplitude of the bit string $x$, read as $|q_{1}q_{0}\\rangle$. The left qubit is the more significant bit.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{bmatrix}a\\\\b\\end{bmatrix}\\otimes\\begin{bmatrix}c\\\\d\\end{bmatrix} = \\begin{bmatrix}ac\\\\ad\\\\bc\\\\bd\\end{bmatrix}',
        note:'A product of two qubit states. The left factor changes every two entries, the right factor every entry.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The state $\\tfrac{1}{\\sqrt2}\\left(|0\\rangle+|1\\rangle\\right)\\otimes|1\\rangle$.<div class="nsep"></div>Which entries of the column are non-zero?',
        ask:{key:'m3-order', choices:['$c_{1}$ and $c_{3}$','$c_{2}$ and $c_{3}$','$c_{0}$ and $c_{1}$'], answer:0,
          why:'The right qubit is $1$ in both terms, so the strings are $01$ and $11$: entries $1$ and $3$.'}}]}
  ]}
]},

/* Derivation: the product of two qubit states, expanded and read off in order. */
{ id:'m3-order-b', module:'M3', nav:'Two-Qubit States and Qubit Ordering (Derivation)', title:'Two-Qubit States and Qubit Ordering (Derivation)',
  objective:'Expand the tensor product of two qubit states term by term and place each amplitude in the fixed ordering.',
  keywords:'derivation tensor product distribute bit strings ordering q1 q0 kronecker entries example plus one',
  src:'L6 · composite systems and tensor products', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Composite systems and the partial trace'},
  {t:'title', text:'Two-Qubit States and Qubit Ordering (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figOrder(),
      caption:'The left factor is $q_{1}$, the more significant bit. So its letter changes every two entries, and the right factor\u2019s letter changes every entry.'}
  ], right:[
    {t:'eq', label:'Step 1 · Distribute the product', tex:'\\left(a|0\\rangle+b|1\\rangle\\right)\\otimes\\left(c|0\\rangle+d|1\\rangle\\right)=ac\\,|00\\rangle+ad\\,|01\\rangle+bc\\,|10\\rangle+bd\\,|11\\rangle',
      note:'The tensor product is linear in each factor, like an ordinary product. Each pair of kets joins into one bit string, left bit first: $|x\\rangle\\otimes|y\\rangle=|xy\\rangle$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Read the entries in order', tex:'\\left(c_{0},c_{1},c_{2},c_{3}\\right)=\\left(ac,\\;ad,\\;bc,\\;bd\\right)',
        note:'Entry $x$ is the amplitude of the bit string $x$ written in binary: $00,01,10,11$ are entries $0,1,2,3$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · An example', tex:'|{+}\\rangle\\otimes|1\\rangle:\\quad a=b=\\tfrac{1}{\\sqrt2},\\;c=0,\\;d=1\\;\\Longrightarrow\\;\\left(0,\\;\\tfrac{1}{\\sqrt2},\\;0,\\;\\tfrac{1}{\\sqrt2}\\right)',
        note:'Only $ad$ and $bd$ survive, entries $1$ and $3$. Both strings end in $1$, the value of the right qubit.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.5.2 -- */
{ id:'m3-ptrace', module:'M3', nav:'The Partial Trace', title:'The Partial Trace',
  objective:'Compute a partial trace by the block rule and say what characterises it.',
  keywords:'partial trace reduced density operator subsystem block matrix trace out marginal characterisation',
  src:'L6 · partial trace: the state of a subsystem', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Composite systems and the partial trace'},
  {t:'title', text:'The Partial Trace'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figPtrace(),
      caption:'The rule for two qubits. Cut the four-by-four matrix into two-by-two blocks: their traces give $\\rho_{A}$, and the sum of the diagonal blocks gives $\\rho_{B}$. Swapping the two is the usual slip.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'It cannot be undone', html:'The Bell pair and the classical mixture of $|00\\rangle$ and $|11\\rangle$ both give $I/2$ on each side. Their difference lives in the correlations the partial trace threw away.'}]},
  ], right:[
    {t:'eq', key:true, label:'Partial trace', tex:'\\rho_{A} = \\operatorname{Tr}_{B}\\rho_{AB} = \\sum_{j}\\left(I_{A}\\otimes\\langle j|\\right)\\rho_{AB}\\left(I_{A}\\otimes|j\\rangle\\right)',
      note:'$\\rho_{A}$ is the one operator that reproduces every measurement on $A$ alone: $\\operatorname{Tr}(\\rho_{A}A)=\\operatorname{Tr}\\left[\\rho_{AB}(A\\otimes I_{B})\\right]$ for every $A$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\rho_{AB} &= \\tfrac12\\left(|00\\rangle\\langle 00| + |00\\rangle\\langle 11| + |11\\rangle\\langle 00| + |11\\rangle\\langle 11|\\right) \\\\ \\rho_{A} &= \\tfrac12\\left(|0\\rangle\\langle 0| + |1\\rangle\\langle 1|\\right) = I/2 \\end{aligned}',
        note:'For $|\\Phi^{+}\\rangle$. The cross terms carry $\\langle 1|0\\rangle=0$ from $B$ and drop out. Every measurement on one qubit of a Bell pair is a fair coin.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=\\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|01\\rangle\\right)$.<div class="nsep"></div>What is $\\rho_{A}$, the state of the left qubit?',
        ask:{key:'m3-ptrace', choices:['$|0\\rangle\\langle 0|$','$I/2$','$|{+}\\rangle\\langle{+}|$'], answer:0,
          why:'The state is $|0\\rangle\\otimes|{+}\\rangle$, and the left qubit is $0$ in both terms. $|{+}\\rangle\\langle{+}|$ is $\\rho_{B}$.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.5.3 -- */
/* Worked example, part 1: the joint operator of a Bell pair, written so the
   partial trace can act on B's factor alone. */
{ id:'m3-ptrace-ex', module:'M3', nav:'Worked example · one qubit of a Bell pair (1/3)', title:'Worked example: one qubit of a Bell pair (1/3)',
  objective:'Write the density operator of a Bell pair and split each of its terms into a factor for A and a factor for B.',
  keywords:'worked example partial trace bell pair density operator outer product tensor factor set up',
  src:'L6 · partial trace: the state of a subsystem', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: One Qubit of a Bell Pair (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'note', kind:'def', head:'Given', html:'Two qubits in the Bell state $|\\Phi^{+}\\rangle=\\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|11\\rangle\\right)$.<div class="nsep"></div>Find $\\rho_{A}=\\operatorname{Tr}_{B}\\,|\\Phi^{+}\\rangle\\langle\\Phi^{+}|$. What is its off-diagonal entry $\\langle 0|\\rho_{A}|1\\rangle$?',
      ask:{key:'m3-ptrace-ex', choices:['$\\tfrac12$','$0$','$\\tfrac14$'], answer:1,
        why:'The term $|00\\rangle\\langle 11|$ would give it, but its $B$ factor $|0\\rangle\\langle 1|$ has trace $\\langle 1|0\\rangle=0$.'}},
    {t:'note', kind:'ok', head:'The plan', html:'Form $\\rho_{AB}$. Split every term into an $A$ factor and a $B$ factor. Then take the trace of the $B$ factor only, term by term.'}
  ], right:[
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Form the joint density operator', tex:'\\begin{aligned}\\rho_{AB}&=|\\Phi^{+}\\rangle\\langle\\Phi^{+}|=\\tfrac12\\left(|00\\rangle+|11\\rangle\\right)\\left(\\langle 00|+\\langle 11|\\right)\\\\&=\\tfrac12\\left(|00\\rangle\\langle 00|+|00\\rangle\\langle 11|+|11\\rangle\\langle 00|+|11\\rangle\\langle 11|\\right)\\end{aligned}',
        note:'A pure state gives $\\rho=|\\psi\\rangle\\langle\\psi|$. Multiply out the two brackets: two terms times two terms gives four, and the two factors of $\\tfrac{1}{\\sqrt2}$ give $\\tfrac12$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Split each term into A and B', tex:'\\begin{aligned}|ab\\rangle\\langle cd|&=|a\\rangle\\langle c|\\otimes|b\\rangle\\langle d|\\\\\\rho_{AB}&=\\tfrac12\\big(|0\\rangle\\langle 0|\\otimes|0\\rangle\\langle 0|+|0\\rangle\\langle 1|\\otimes|0\\rangle\\langle 1|\\\\&\\qquad+|1\\rangle\\langle 0|\\otimes|1\\rangle\\langle 0|+|1\\rangle\\langle 1|\\otimes|1\\rangle\\langle 1|\\big)\\end{aligned}',
        note:'The first letter of each string belongs to $A$, the second to $B$. So $|00\\rangle\\langle 11|$ becomes $|0\\rangle\\langle 1|\\otimes|0\\rangle\\langle 1|$. The partial trace will act on the right-hand factor only.'}]}
  ]}
]},

/* Worked example, part 2: the partial trace of one product term, then of all
   four. */
{ id:'m3-ptrace-ex-b', module:'M3', nav:'Worked example · one qubit of a Bell pair (2/3)', title:'Worked example: one qubit of a Bell pair (2/3)',
  objective:'Take the partial trace of one product term from the definition, then apply it to the four terms of the Bell pair.',
  keywords:'worked example partial trace product term completeness trace of outer product cross terms vanish maximally mixed',
  src:'L6 · partial trace: the state of a subsystem', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: One Qubit of a Bell Pair (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'note', kind:'def', head:'Where we are', html:'From part 1, $\\rho_{AB}$ is a sum of four terms of the form $|a\\rangle\\langle c|\\otimes|b\\rangle\\langle d|$. The definition is $\\operatorname{Tr}_{B}\\,X=\\sum_{j}\\left(I\\otimes\\langle j|\\right)X\\left(I\\otimes|j\\rangle\\right)$.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Taking the trace of the left factor, $\\langle c|a\\rangle$, instead of the right one. That traces out $A$ and gives $\\rho_{B}$. For $|\\Phi^{+}\\rangle$ the two are equal, so the slip stays hidden until the state is not symmetric.'}]}
  ], right:[
    {t:'eq', label:'Step 3 · The partial trace of one term', tex:'\\begin{aligned}\\operatorname{Tr}_{B}\\left(|a\\rangle\\langle c|\\otimes|b\\rangle\\langle d|\\right)&=\\sum_{j}|a\\rangle\\langle c|\\,\\langle j|b\\rangle\\langle d|j\\rangle\\\\&=|a\\rangle\\langle c|\\,\\langle d|\\Big(\\sum_{j}|j\\rangle\\langle j|\\Big)|b\\rangle=|a\\rangle\\langle c|\\,\\langle d|b\\rangle\\end{aligned}',
      note:'The bra $\\langle j|$ and the ket $|j\\rangle$ reach only the $B$ factor, and leave two numbers. Reorder them, then use completeness, $\\sum_{j}|j\\rangle\\langle j|=I$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Apply it to the four terms', tex:'\\begin{aligned}\\rho_{A}&=\\tfrac12\\left(|0\\rangle\\langle 0|\\,\\langle 0|0\\rangle+|0\\rangle\\langle 1|\\,\\langle 1|0\\rangle+|1\\rangle\\langle 0|\\,\\langle 0|1\\rangle+|1\\rangle\\langle 1|\\,\\langle 1|1\\rangle\\right)\\\\&=\\tfrac12\\left(|0\\rangle\\langle 0|+|1\\rangle\\langle 1|\\right)=\\tfrac12 I\\end{aligned}',
        note:'Each term keeps its $A$ factor and is weighted by $\\langle d|b\\rangle$ from its $B$ factor. The two cross terms get $\\langle 1|0\\rangle=\\langle 0|1\\rangle=0$ and drop out.'}]}
  ]}
]},

/* Worked example, part 3: the same answer by the block rule, and what the
   answer does not tell you. */
{ id:'m3-ptrace-ex-c', module:'M3', nav:'Worked example · one qubit of a Bell pair (3/3)', title:'Worked example: one qubit of a Bell pair (3/3)',
  objective:'Check the reduced state of a Bell pair by the block rule and by its trace, and see what the partial trace has thrown away.',
  keywords:'worked example check block rule four by four matrix trace one classical mixture same reduced state correlations lost',
  src:'L6 · partial trace: the state of a subsystem', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: One Qubit of a Bell Pair (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figPtrace(),
      caption:'The block rule. In the basis $|00\\rangle,|01\\rangle,|10\\rangle,|11\\rangle$, cut $\\rho_{AB}$ into two-by-two blocks. The trace of each block is one entry of $\\rho_{A}$.'}
  ], right:[
    {t:'eq', label:'Step 5 · Check by the block rule', tex:'\\begin{aligned}\\rho_{AB}&=\\tfrac12\\begin{bmatrix}1&0&0&1\\\\0&0&0&0\\\\0&0&0&0\\\\1&0&0&1\\end{bmatrix}\\\\\\rho_{A}&=\\begin{bmatrix}\\operatorname{Tr}M_{00}&\\operatorname{Tr}M_{01}\\\\\\operatorname{Tr}M_{10}&\\operatorname{Tr}M_{11}\\end{bmatrix}=\\begin{bmatrix}\\tfrac12&0\\\\0&\\tfrac12\\end{bmatrix}\\end{aligned}',
      note:'The $1$s sit at rows and columns $00$ and $11$. So $M_{00}=\\tfrac12\\operatorname{diag}(1,0)$, $M_{11}=\\tfrac12\\operatorname{diag}(0,1)$, and $M_{01}$, $M_{10}$ each hold their $\\tfrac12$ off the diagonal, so their trace is $0$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Check', html:'The two routes agree. Also $\\operatorname{Tr}\\rho_{A}=\\tfrac12+\\tfrac12=1$, as every density operator needs.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'What the answer does not say', html:'The classical mixture $\\tfrac12\\left(|00\\rangle\\langle 00|+|11\\rangle\\langle 11|\\right)$ gives the same $\\rho_{A}=\\tfrac12 I$. It lacks only the two cross terms, and Step 4 sent exactly those to zero.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.5.6 -- */
{ id:'m3-local', module:'M3', nav:'Reduced States of a Pure Pair', title:'Reduced States of a Pure Pair',
  objective:'Show that a maximally entangled pair has maximally mixed parts and say what that rules out.',
  keywords:'entanglement local mixedness reduced state maximally mixed pure joint state purity contrast product',
  src:'L6 · partial trace: the state of a subsystem', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Composite systems and the partial trace'},
  {t:'title', text:'Reduced States of a Pure Pair'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figLocal(),
      caption:'Purity of the pair and of one half. The product pair is pure and so is its half. The entangled pair is just as pure, and its half is at the bottom of the range.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Where a mixed state comes from', html:'Either a coin chose the preparation, or the qubit is entangled with something nobody looks at. On hardware it is usually the second, and the something is the environment.'}]},
  ], right:[
    {t:'eq', key:true, label:'Pure whole, mixed parts', tex:'\\operatorname{Tr}\\rho_{AB}^{2} = 1, \\qquad \\operatorname{Tr}\\rho_{A}^{2} = \\tfrac12',
      note:'For $|\\Phi^{+}\\rangle$ the pair is one known vector, and each half is $I/2$, the most mixed a qubit can be. For classical systems a certain whole always has certain parts.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Definition', tex:'\\text{a pure } |\\psi\\rangle_{AB} \\text{ is entangled} \\iff \\rho_{A} \\text{ is mixed}',
        note:'Complete knowledge of the whole with incomplete knowledge of the parts is not a paradox; it is what <b>entangled</b> means. The next section turns it into a number.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=\\tfrac{1}{\\sqrt2}\\left(|01\\rangle-|10\\rangle\\right)$.<div class="nsep"></div>What is the purity of the left qubit?',
        ask:{key:'m3-local', choices:['$\\tfrac12$','$1$','$0$'], answer:0,
          why:'The two terms differ in $B$, so the cross terms drop out and $\\rho_{A}=I/2$. Its purity is $\\tfrac14+\\tfrac14=\\tfrac12$.'}}]}
  ]}
]},

/* Derivation: the purity of a pure pair, of a product half, and of a singlet half. */
{ id:'m3-local-b', module:'M3', nav:'Reduced States of a Pure Pair (Derivation)', title:'Reduced States of a Pure Pair (Derivation)',
  objective:'Derive the purity of a pure pair, of one half of a product pair and of one half of a singlet.',
  keywords:'derivation purity pure pair product half singlet partial trace one term rule maximally mixed',
  src:'L6 · partial trace: the state of a subsystem', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Composite systems and the partial trace'},
  {t:'title', text:'Reduced States of a Pure Pair (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figLocal(),
      caption:'The four bars, each one of the steps here: both pairs are pure (Step 1), the product half is pure (Step 2), the entangled half has purity one half (Step 3).'}
  ], right:[
    {t:'eq', label:'Step 1 · A pure pair has purity one', tex:'\\rho_{AB}^{2}=|\\psi\\rangle\\langle\\psi|\\psi\\rangle\\langle\\psi|=\\rho_{AB}\\;\\Longrightarrow\\;\\operatorname{Tr}\\rho_{AB}^{2}=\\operatorname{Tr}\\rho_{AB}=1',
      note:'The middle factor $\\langle\\psi|\\psi\\rangle$ is $1$. This holds for every pure state, entangled or not.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · A product pair has a pure half', tex:'\\operatorname{Tr}_{B}\\left(|a\\rangle\\langle a|\\otimes|b\\rangle\\langle b|\\right)=|a\\rangle\\langle a|\\,\\langle b|b\\rangle=|a\\rangle\\langle a|',
        note:'Use the one-term rule of the worked example: keep the $A$ factor and multiply by the trace of the $B$ factor.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · A singlet has a mixed half', tex:'\\begin{aligned}\\rho_{A}&=\\tfrac12\\left(|0\\rangle\\langle 0|\\langle 1|1\\rangle-|0\\rangle\\langle 1|\\langle 0|1\\rangle-|1\\rangle\\langle 0|\\langle 1|0\\rangle+|1\\rangle\\langle 1|\\langle 0|0\\rangle\\right)\\\\&=\\tfrac12 I,\\qquad\\operatorname{Tr}\\rho_{A}^{2}=\\tfrac14+\\tfrac14=\\tfrac12\\end{aligned}',
        note:'For $\\tfrac{1}{\\sqrt2}(|01\\rangle-|10\\rangle)$, $\\rho_{AB}$ has four terms. In the cross terms the $B$ factors are $|1\\rangle\\langle 0|$ and $|0\\rangle\\langle 1|$, whose traces are $0$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.L1b -- */
{ id:'m3-lab-f2', module:'M3', nav:'Laboratory F2 — The Partial Trace, Live', title:'Laboratory F2 — The Partial Trace, Live',
  objective:'Let the reader steer a two-qubit state and watch both reduced states computed by the block rule.',
  keywords:'laboratory partial trace reduced state schmidt family relative phase no signalling block rule live',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Composite systems and the partial trace'},
  {t:'title', text:'Laboratory F2 — The Partial Trace, Live'},
  {t:'small', html:'The state is $\\cos\\theta\\,|00\\rangle+\\sin\\theta\\,e^{i\\varphi}|11\\rangle$. The left panel follows the purity of the left qubit as $\\theta$ moves; the right panel is both reduced states, read off the block rule at the current setting. Hold $\\theta$ fixed and sweep $\\varphi$ alone: the joint state changes and both bars stay exactly still.'},
  {t:'lab', id:'F2'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m3-code-ptrace', module:'M3', nav:'Two Systems in Code', title:'Two Systems in Code',
  objective:'Build a two-qubit state in the fixed ordering, take both partial traces, and compare the purity of a pair with its halves.',
  keywords:'code qiskit numpy program tensor product ordering partial trace reduced state purity bell run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 3 · Composite systems and the partial trace'},
  {t:'title', text:'Two Systems in Code'},
  {t:'raw', html:()=>CODEBANK.page('m3-code-ptrace')}
]},

/* ---------------------------------------------------------------- 3.6.1 -- */
{ id:'m3-sep', module:'M3', nav:'Separable and Entangled States', title:'Separable and Entangled States',
  objective:'Decide whether a two-qubit pure state factors, and factor it when it does.',
  keywords:'separable product state entangled test determinant factor amplitudes bipartite pure mixed convex',
  src:'L6 · separability and the Schmidt decomposition', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Separability and the Schmidt decomposition'},
  {t:'title', text:'Separable and Entangled States'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSep(),
      caption:'The four amplitudes as a two-by-two array: rows for the left qubit, columns for the right. The determinant is zero for the product and one half for the Bell state.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Mixed states are harder', html:'A mixed $\\rho_{AB}$ is separable when it is a mixture of products, $\\sum_{i}p_{i}\\,\\rho_{A}^{(i)}\\otimes\\rho_{B}^{(i)}$. The determinant test does not apply to it: it is a test for pure states only.'}]},
  ], right:[
    {t:'eq', key:true, label:'Product test', tex:'|\\psi\\rangle \\text{ is a product} \\iff c_{0}c_{3} - c_{1}c_{2} = 0',
      note:'A product has amplitudes $ac,\\,ad,\\,bc,\\,bd$, and exactly then the determinant of the array is zero. A state that is not a product is <b>entangled</b>.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} c &= \\tfrac12\\left(1,\\,1,\\,1,\\,1\\right) \\\\ c_{0}c_{3} - c_{1}c_{2} &= \\tfrac14 - \\tfrac14 = 0 \\end{aligned}',
        note:'So the state is a product: $|{+}\\rangle\\otimes|{+}\\rangle$. Its reduced state $|{+}\\rangle\\langle{+}|$ is pure, which is a second route to the same answer.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=\\tfrac12\\left(|00\\rangle+|01\\rangle+|10\\rangle-|11\\rangle\\right)$.<div class="nsep"></div>Is it a product or entangled?',
        ask:{key:'m3-sep', choices:['Entangled','A product','The amplitudes cannot tell'], answer:0,
          why:'$c_{0}c_{3}-c_{1}c_{2}=-\\tfrac14-\\tfrac14=-\\tfrac12$, which is not zero. One minus sign is enough.'}}]}
  ]}
]},

/* Derivation: the determinant test in both directions, then a factoring. */
{ id:'m3-sep-b', module:'M3', nav:'Separable and Entangled States (Derivation)', title:'Separable and Entangled States (Derivation)',
  objective:'Derive the determinant test for a product state in both directions and factor a state that passes it.',
  keywords:'derivation product test determinant rank one rows proportional factor plus plus converse',
  src:'L6 · separability and the Schmidt decomposition', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Separability and the Schmidt decomposition'},
  {t:'title', text:'Separable and Entangled States (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSep(),
      caption:'The amplitude array, rows for $q_{1}$ and columns for $q_{0}$. A product makes the two rows multiples of one row.'}
  ], right:[
    {t:'eq', label:'Step 1 · A product has determinant zero', tex:'\\begin{bmatrix}c_{0}&c_{1}\\\\c_{2}&c_{3}\\end{bmatrix}=\\begin{bmatrix}ac&ad\\\\bc&bd\\end{bmatrix},\\qquad(ac)(bd)-(ad)(bc)=0',
      note:'The amplitudes of a product come from the ordering derivation. The two products in the determinant are the same four numbers.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Determinant zero gives a product', tex:'\\begin{aligned}c_{0}c_{3}=c_{1}c_{2}&\\;\\Longrightarrow\\;(c_{0},c_{1})=a\\,(c,d),\\;\\;(c_{2},c_{3})=b\\,(c,d)\\\\&\\;\\Longrightarrow\\;|\\psi\\rangle=\\left(a|0\\rangle+b|1\\rangle\\right)\\otimes\\left(c|0\\rangle+d|1\\rangle\\right)\\end{aligned}',
        note:'A non-zero two-by-two matrix with determinant zero has rank one; this one is not zero, because the state is normalised. So both rows are multiples of one row $(c,d)$, taken as a unit row. Those multiples are the left qubit\u2019s amplitudes.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Factor the example', tex:'\\tfrac12\\begin{bmatrix}1&1\\\\1&1\\end{bmatrix}:\\quad(c,d)=\\tfrac{1}{\\sqrt2}(1,1),\\;\\;a=b=\\tfrac{1}{\\sqrt2}\\;\\Longrightarrow\\;|{+}\\rangle\\otimes|{+}\\rangle',
        note:'Both rows are $\\tfrac{1}{\\sqrt2}$ times the unit row $\\tfrac{1}{\\sqrt2}(1,1)$. Check: $ac=\\tfrac12$, as in the array.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.6.2 -- */
{ id:'m3-schmidt', module:'M3', nav:'The Schmidt Decomposition', title:'The Schmidt Decomposition',
  objective:'State the Schmidt decomposition and read the entanglement off its rank.',
  keywords:'schmidt decomposition coefficients rank orthonormal bases bipartite pure state reduced eigenvalues',
  src:'L6 · separability and the Schmidt decomposition', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Separability and the Schmidt decomposition'},
  {t:'title', text:'The Schmidt Decomposition'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSchmidt(),
      caption:'The squared Schmidt coefficients $\\lambda_{1}=\\cos^{2}\\theta$ and $\\lambda_{2}=\\sin^{2}\\theta$ of $\\cos\\theta\\,|00\\rangle+\\sin\\theta\\,|11\\rangle$. At the ends one is zero and the state is a product. Where they are equal the state is maximally entangled.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Both sides agree', html:'$\\rho_{A}$ and $\\rho_{B}$ have the same non-zero eigenvalues. So one qubit entangled with a thousand others still has at most two Schmidt terms.'}]},
  ], right:[
    {t:'eq', key:true, label:'Schmidt decomposition', tex:'|\\psi\\rangle_{AB} = \\sum_{k=1}^{r} \\sqrt{\\lambda_{k}}\\;|u_{k}\\rangle_{A}\\,|v_{k}\\rangle_{B}, \\qquad \\sum_{k}\\lambda_{k}=1',
      note:'The two sets are orthonormal and chosen for the state, and $\\rho_{A}=\\sum_{k}\\lambda_{k}|u_{k}\\rangle\\langle u_{k}|$. The number of terms $r$ is the <b>Schmidt rank</b>: entangled exactly when $r>1$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} |\\psi\\rangle &= \\tfrac{\\sqrt3}{2}\\,|00\\rangle + \\tfrac12\\,|11\\rangle \\\\ \\lambda &= \\tfrac34, \\ \\tfrac14, \\quad r = 2 \\end{aligned}',
        note:'Already in Schmidt form. Rank two, so entangled but not maximally: $\\rho_{A}=\\operatorname{diag}(0.75,0.25)$ has purity $0.625$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=\\tfrac{1}{\\sqrt5}\\left(2|00\\rangle+|11\\rangle\\right)$.<div class="nsep"></div>What are the squared Schmidt coefficients $\\lambda_{k}$, the eigenvalues of its reduced state?',
        ask:{key:'m3-schmidt', choices:['$\\tfrac45$ and $\\tfrac15$','$\\tfrac{2}{\\sqrt5}$ and $\\tfrac{1}{\\sqrt5}$','$\\tfrac12$ and $\\tfrac12$'], answer:0,
          why:'The amplitudes are $\\sqrt{\\lambda_{k}}$, so square them: $\\tfrac45$ and $\\tfrac15$.'}}]}
  ]}
]},

/* Derivation: the reduced states from the Schmidt form. */
{ id:'m3-schmidt-b', module:'M3', nav:'The Schmidt Decomposition (Derivation)', title:'The Schmidt Decomposition (Derivation)',
  objective:'Derive both reduced states from the Schmidt form and show that they share their non-zero eigenvalues.',
  keywords:'derivation schmidt form reduced states orthonormal one term rule eigenvalues shared purity example',
  src:'L6 · separability and the Schmidt decomposition', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Separability and the Schmidt decomposition'},
  {t:'title', text:'The Schmidt Decomposition (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSchmidt(),
      caption:'The two curves are $\\lambda_{1}=\\cos^{2}\\theta$ and $\\lambda_{2}=\\sin^{2}\\theta$, the eigenvalues of both $\\rho_{A}$ and $\\rho_{B}$ by Step 2.'}
  ], right:[
    {t:'eq', label:'Step 1 · Form the joint operator', tex:'\\rho_{AB}=\\sum_{k,l}\\sqrt{\\lambda_{k}\\lambda_{l}}\\;|u_{k}\\rangle\\langle u_{l}|\\otimes|v_{k}\\rangle\\langle v_{l}|',
      note:'Multiply the Schmidt sum by its own bra. Each term of the double sum is already split into an $A$ factor and a $B$ factor.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Trace out each side', tex:'\\begin{aligned}\\rho_{A}&=\\sum_{k,l}\\sqrt{\\lambda_{k}\\lambda_{l}}\\,|u_{k}\\rangle\\langle u_{l}|\\,\\langle v_{l}|v_{k}\\rangle=\\sum_{k}\\lambda_{k}|u_{k}\\rangle\\langle u_{k}|\\\\\\rho_{B}&=\\sum_{k}\\lambda_{k}|v_{k}\\rangle\\langle v_{k}|\\end{aligned}',
        note:'By the one-term rule. The $v_{k}$ are orthonormal, so $\\langle v_{l}|v_{k}\\rangle$ is $1$ when $l=k$ and $0$ otherwise. The same with the $u_{k}$ gives $\\rho_{B}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The example', tex:'\\tfrac{\\sqrt3}{2}|00\\rangle+\\tfrac12|11\\rangle:\\quad\\rho_{A}=\\begin{bmatrix}\\tfrac34&0\\\\0&\\tfrac14\\end{bmatrix},\\quad\\operatorname{Tr}\\rho_{A}^{2}=\\tfrac{9}{16}+\\tfrac{1}{16}=0.625',
        note:'Here $\\sqrt{\\lambda_{1}}=\\tfrac{\\sqrt3}{2}$ and $\\sqrt{\\lambda_{2}}=\\tfrac12$. Two terms, so the state is entangled, and the purity is above one half, so not maximally.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.6.3 -- */
{ id:'m3-svd', module:'M3', nav:'Computing the Schmidt Decomposition', title:'Computing the Schmidt Decomposition',
  objective:'Reshape a state vector into a coefficient matrix and get the Schmidt data from its singular values.',
  keywords:'singular value decomposition svd reshape coefficient matrix numerical rank tolerance schmidt computation',
  src:'L6 · computing Schmidt decompositions with an SVD', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Separability and the Schmidt decomposition'},
  {t:'title', text:'Computing the Schmidt Decomposition'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSVD(),
      caption:'The recipe: reshape the four amplitudes into a two-by-two matrix, take its singular values, and square them. For $n$ qubits split into two groups the matrix is rectangular and nothing else changes.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Two things to state first', html:'The qubit ordering, and which qubits go in the rows. And the rank counts singular values above a stated tolerance: $10^{-16}$ is a zero, not a third term.'}]},
  ], right:[
    {t:'eq', key:true, label:'Reshape, then SVD', tex:'|\\psi\\rangle = \\sum_{i,j} C_{ij}\\,|i\\rangle_{A}|j\\rangle_{B}, \\qquad C = U\\Sigma V^{\\dagger}',
      note:'Rows are the first system and columns the second. The singular values are the square roots $\\sqrt{\\lambda_{k}}$. The Schmidt basis of the first system is the columns of $U$, and that of the second is the columns of $V^{*}$, the complex conjugate of $V$. For a real $C$ the SVD can be chosen real, and then $V^{*}=V$. Also $\\rho_{A}=CC^{\\dagger}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} c &= \\left(\\tfrac{\\sqrt3}{2},\\,0,\\,0,\\,\\tfrac12\\right) \\\\ C &= \\begin{bmatrix}\\sqrt3/2&0\\\\0&1/2\\end{bmatrix}, \\quad \\lambda = \\tfrac34, \\ \\tfrac14 \\end{aligned}',
        note:'$C$ is already diagonal, so its singular values are $\\sqrt3/2$ and $1/2$. $CC^{\\dagger}=\\operatorname{diag}(0.75,0.25)$ is $\\rho_{A}$ by the block rule too.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$c=\\tfrac12\\left(1,\\,-1,\\,1,\\,-1\\right)$.<div class="nsep"></div>How many non-zero singular values does $C$ have?',
        ask:{key:'m3-svd', choices:['$1$','$2$','$4$'], answer:0,
          why:'Both rows of $C$ are $\\left(\\tfrac12,-\\tfrac12\\right)$, so $C$ has rank one. One Schmidt term: the product $|{+}\\rangle\\otimes|{-}\\rangle$.'}}]}
  ]}
]},

/* Worked example, part 1: reshape a state with three amplitudes and form rho_A. */
{ id:'m3-svd-ex', module:'M3', nav:'Worked example · a Schmidt decomposition by hand (1/2)', title:'Worked example: a Schmidt decomposition by hand (1/2)',
  objective:'Reshape a two-qubit state into its coefficient matrix and form the reduced state of the first qubit.',
  keywords:'worked example schmidt decomposition reshape coefficient matrix C C dagger reduced state three amplitudes',
  src:'L6 · computing Schmidt decompositions with an SVD', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: A Schmidt Decomposition by Hand (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSVD(),
      caption:'The recipe: reshape, then find the singular values of $C$. By hand, the squares of the singular values are the eigenvalues of $CC^{\\dagger}$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=\\tfrac{1}{\\sqrt3}\\left(|00\\rangle+|01\\rangle+|11\\rangle\\right)$.<div class="nsep"></div>Find the eigenvalues of its reduced state. What is the larger eigenvalue $\\lambda$ of $\\rho_{A}$?',
      ask:{key:'m3-svd-ex', choices:['about $0.873$','$\\tfrac23$','$\\tfrac12$'], answer:0,
        why:'$\\lambda=\\tfrac12\\pm\\tfrac{\\sqrt5}{6}$, from the eigenvalues of $CC^{\\dagger}$. $\\tfrac23$ is $|c_{0}|^{2}+|c_{1}|^{2}$, the probability that $q_{1}$ reads $0$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Reshape the amplitudes', tex:'c=\\tfrac{1}{\\sqrt3}\\left(1,\\,1,\\,0,\\,1\\right)\\;\\Longrightarrow\\;C=\\tfrac{1}{\\sqrt3}\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}',
        note:'Rows are the values of $q_{1}$, columns the values of $q_{0}$: entry $C_{ij}$ is the amplitude of $|ij\\rangle$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Form the reduced state', tex:'\\rho_{A}=CC^{\\dagger}=\\tfrac13\\begin{bmatrix}1&1\\\\0&1\\end{bmatrix}\\begin{bmatrix}1&0\\\\1&1\\end{bmatrix}=\\tfrac13\\begin{bmatrix}2&1\\\\1&1\\end{bmatrix}',
        note:'$C^{\\dagger}$ is the conjugate transpose; the entries are real, so it is the transpose. The trace is $\\tfrac23+\\tfrac13=1$, as a state needs.'}]}
  ]}
]},

/* Worked example, part 2: the eigenvalues, the Schmidt coefficients, and checks. */
{ id:'m3-svd-ex-b', module:'M3', nav:'Worked example · a Schmidt decomposition by hand (2/2)', title:'Worked example: a Schmidt decomposition by hand (2/2)',
  objective:'Find the eigenvalues of the reduced state, read off the Schmidt coefficients and check them two ways.',
  keywords:'worked example eigenvalues determinant schmidt coefficients singular values check product of singular values ordering error',
  src:'L6 · computing Schmidt decompositions with an SVD', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: A Schmidt Decomposition by Hand (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSVD(),
      caption:'The last box of the recipe: the singular values of $C$ are $\\sqrt{\\lambda_{k}}$, here about $0.934$ and $0.357$.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Putting $q_{0}$ in the rows. That gives $C^{\\mathsf T}$. The singular values do not change, but the two Schmidt bases swap sides, and every later step names the wrong qubit.'}]}
  ], right:[
    {t:'eq', label:'Step 3 · The eigenvalues', tex:'\\begin{aligned}\\det\\rho_{A}&=\\tfrac19(2\\cdot1-1\\cdot1)=\\tfrac19\\\\\\lambda&=\\tfrac12\\pm\\sqrt{\\tfrac14-\\tfrac19}=\\tfrac12\\pm\\tfrac{\\sqrt5}{6}\\approx0.873,\\;0.127\\end{aligned}',
      note:'Use the two-by-two rule from the derivation of physical matrices, $\\lambda=\\tfrac12\\pm\\sqrt{\\tfrac14-\\det}$. And $\\tfrac14-\\tfrac19=\\tfrac{5}{36}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The Schmidt coefficients', tex:'\\sqrt{\\lambda_{1}}\\approx0.934,\\qquad\\sqrt{\\lambda_{2}}\\approx0.357,\\qquad r=2',
        note:'Two non-zero terms, so the state is entangled, though far from maximally: the larger squared coefficient, $\\lambda_{1}$, carries $87\\%$ of the weight.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'The two $\\lambda$ add to $1$. The singular values multiply to $|\\det C|=\\tfrac13$: $0.934\\times0.357\\approx0.333$. And $\\det C\\neq0$, so the product test also says entangled.'}]}
  ]}
]},

/* ------------------------------------------------------------ 3.6 real --- */
realGallery({ id:'m3-real-crystal', nav:'Separability Around Us',
  title:'Separability Around Us', eyebrow:'Module 3 · Separability and the Schmidt decomposition',
  objective:'Apply the product test to the pair of photons a down-conversion crystal produces, and see it fail exactly where the two photons are entangled.',
  keywords:'examples spontaneous parametric down conversion crystal entangled photon pair product test schmidt determinant real world',
  photo:['m3_crystal','A blue laser beam pumping a nonlinear crystal, producing two dimmer output beams',
    'A crystal splits one pump photon into two lower-energy photons; their polarisations come out entangled.'],
  figs:[
    [()=>figRealSep(), 'The amplitude array of the down-converted pair beside a product pair. The determinant is nonzero only for the entangled pair.'],
    [()=>figRealSchmidtBar(), 'The Schmidt spectrum of each pair: two equal terms for the entangled pair, one term for the product pair.']
  ],
  notes:[
    {t:'note', kind:'def', head:'One photon in, two out', html:'Each photon’s own polarisation is undetermined, but the pair’s joint polarisation is fixed: the pattern of $|\\Phi^{+}\\rangle$.'},
    {t:'note', kind:'warn', head:'Correlated is not entangled', html:'A random fixed polarisation, chosen pair by pair, is correlated too. Only the entangled pair fails the product test in every basis.'}
  ]}),

/* ---------------------------------------------------------------- 3.L1c -- */
{ id:'m3-lab-f3', module:'M3', nav:'Laboratory F3 — The Product Test on a General State', title:'Laboratory F3 — The Product Test on a General State',
  objective:'Let the reader steer all four amplitudes of a two-qubit state and watch the determinant and the Schmidt coefficients together.',
  keywords:'laboratory product test determinant schmidt coefficients svd two qubit general state rank live',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Separability and the Schmidt decomposition'},
  {t:'title', text:'Laboratory F3 — The Product Test on a General State'},
  {t:'small', html:'Three sliders set the size of $c_{1}$, $c_{2}$ and $c_{3}$ relative to $c_{0}$, and one sets the phase of $c_{3}$; the state is renormalised after every move. The left panel draws the four amplitudes as an array, each point sized by its own size. The right panel is the two squared Schmidt coefficients $\\lambda_{k}$ from an explicit $2\\times2$ eigenproblem. Find a setting where the determinant is exactly zero and watch one bar go with it.'},
  {t:'lab', id:'F3'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m3-code-schmidt', module:'M3', nav:'The Schmidt Decomposition in Code', title:'The Schmidt Decomposition in Code',
  objective:'Apply the product test, compute Schmidt coefficients with an SVD, and count a rank with a stated tolerance.',
  keywords:'code qiskit numpy program separable product test schmidt svd singular values rank tolerance run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 3 · Separability and the Schmidt decomposition'},
  {t:'title', text:'The Schmidt Decomposition in Code'},
  {t:'raw', html:()=>CODEBANK.page('m3-code-schmidt')}
]},

/* ---------------------------------------------------------------- 3.7.1 -- */
{ id:'m3-entropy', module:'M3', nav:'Entanglement Entropy', title:'Entanglement Entropy',
  objective:'Compute the von Neumann entropy of a reduced state and interpret it as an amount of entanglement.',
  keywords:'von neumann entropy entanglement entropy ebit bits log base two reduced state pure zero maximal',
  src:'L6 · separability and the Schmidt decomposition', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Entropy'},
  {t:'title', text:'Entanglement Entropy'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figEntropy(),
      caption:'The entropy of a two-term Schmidt spectrum, against $\\lambda_{1}$, with $\\lambda_{2}=1-\\lambda_{1}$. Zero at both ends, where the state is a product, and one bit in the middle.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Only for pure pairs', html:'For a mixed $\\rho_{AB}$, $S(\\rho_{A})$ mixes entanglement with classical noise. A separable noisy state can have a large $S(\\rho_{A})$ and no entanglement at all.'}]},
  ], right:[
    {t:'eq', key:true, label:'Von Neumann entropy', tex:'S(\\rho) = -\\operatorname{Tr}\\left(\\rho\\log_{2}\\rho\\right) = -\\sum_{k}\\lambda_{k}\\log_{2}\\lambda_{k}',
      note:'Zero for a pure state, $\\log_{2}d$ for $I/d$. For a pure pair, $S(\\rho_{A})=S(\\rho_{B})$ is the entanglement in bits. A Bell pair carries one bit, called one <b>ebit</b>.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} S &= -0.75\\log_{2}0.75 - 0.25\\log_{2}0.25 \\\\ &\\approx 0.75(0.415) + 0.25(2) \\approx 0.811 \\end{aligned}',
        note:'For $\\lambda=\\tfrac34,\\tfrac14$: entangled, and worth about four fifths of an ebit.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'Two Bell pairs are shared so that one qubit of each pair is on each side.<div class="nsep"></div>What is $S(\\rho_{A})$?',
        ask:{key:'m3-entropy', choices:['$2$ bits','$1$ bit','$4$ bits'], answer:0,
          why:'$\\rho_{A}=\\tfrac{I}{2}\\otimes\\tfrac{I}{2}=\\tfrac{I}{4}$, so $S=\\log_{2}4=2$. Entropy adds over independent pairs.'}}]}
  ]}
]},

/* Derivation: the two end values of the entropy, then the example to the last digit. */
{ id:'m3-entropy-b', module:'M3', nav:'Entanglement Entropy (Derivation)', title:'Entanglement Entropy (Derivation)',
  objective:'Derive the entropy of a pure state and of the maximally mixed state, and compute the example entropy step by step.',
  keywords:'derivation von neumann entropy pure zero log d maximally mixed zero log zero example logarithm base two',
  src:'L6 · separability and the Schmidt decomposition', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Entropy'},
  {t:'title', text:'Entanglement Entropy (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figEntropy(),
      caption:'The ends of the curve are Step 1 and the top is Step 2. Step 3 reads the curve at $\\lambda_{1}=0.75$.'}
  ], right:[
    {t:'eq', label:'Step 1 · A pure state', tex:'\\lambda=(1,0,\\ldots,0):\\quad S=-1\\log_{2}1-0\\log_{2}0=0',
      note:'$\\log_{2}1=0$. The term $0\\log_{2}0$ is taken as $0$, its limit, because $x\\log_{2}x\\to0$ as $x\\to0$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The maximally mixed state', tex:'\\lambda_{k}=\\tfrac1d:\\quad S=-\\sum_{k=1}^{d}\\tfrac1d\\log_{2}\\tfrac1d=-\\log_{2}\\tfrac1d=\\log_{2}d',
        note:'All $d$ terms are equal, so the sum is $d$ times one term. For a qubit, $d=2$ gives one bit.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The example', tex:'\\begin{aligned}\\log_{2}0.75&=\\log_{2}3-2\\approx-0.415,\\qquad\\log_{2}0.25=-2\\\\S&\\approx0.75(0.415)+0.25(2)\\approx0.311+0.5\\approx0.811\\end{aligned}',
        note:'Write $0.75=3/4$, so $\\log_{2}0.75=\\log_{2}3-\\log_{2}4$, with $\\log_{2}3\\approx1.585$. The minus signs in $S$ make both terms positive.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.L1d -- */
{ id:'m3-lab-f4', module:'M3', nav:'Laboratory F4 — Entanglement Entropy Along a Family', title:'Laboratory F4 — Entanglement Entropy Along a Family',
  objective:'Let the reader sweep the Schmidt angle and follow the entropy, the two Schmidt weights and the purity together.',
  keywords:'laboratory entanglement entropy schmidt coefficients purity ebit family sweep von neumann live',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Entropy'},
  {t:'title', text:'Laboratory F4 — Entanglement Entropy Along a Family'},
  {t:'small', html:'One slider drives $\\theta$ in $\\cos\\theta\\,|00\\rangle+\\sin\\theta\\,|11\\rangle$. The left panel is the entropy against $\\theta$, with a marker; the right panel is both Schmidt weights and the purity of one half, on the same axis. Find the one setting where the entropy is largest and read off what the purity is doing there.'},
  {t:'lab', id:'F4'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m3-code-entropy', module:'M3', nav:'Entropy in Code', title:'Entropy in Code',
  objective:'Compute the entanglement entropy of three pairs, follow it along a family of states, and see where it stops measuring entanglement.',
  keywords:'code qiskit numpy program von neumann entropy ebit schmidt reduced state mixture run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 3 · Entropy'},
  {t:'title', text:'Entropy in Code'},
  {t:'raw', html:()=>CODEBANK.page('m3-code-entropy')}
]},

/* ---------------------------------------------------------------- 3.8.1 -- */
{ id:'m3-bell', module:'M3', nav:'The Bell States', title:'The Bell States',
  objective:'List the Bell states and compute the three Pauli correlations of one of them.',
  keywords:'bell states phi psi plus minus basis maximally entangled correlations XX YY ZZ classical mixture',
  src:'L6 · Bell states, correlations, and no signaling', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Bell correlations'},
  {t:'title', text:'The Bell States'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figBell(),
      caption:'The three correlations of $|\\Phi^{+}\\rangle$, beside those of the classical mixture $\\tfrac12|00\\rangle\\langle 00|+\\tfrac12|11\\rangle\\langle 11|$. They agree in $Z$ and nowhere else.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'What the contrast buys', html:'The classical mixture gets the $Z$ bar right and the $X$ and $Y$ bars wrong. That does not yet rule out a cleverer model; the next slide does.'}]},
  ], right:[
    {t:'eq', key:true, label:'Bell states', tex:'|\\Phi^{\\pm}\\rangle = \\frac{|00\\rangle \\pm |11\\rangle}{\\sqrt2}, \\qquad |\\Psi^{\\pm}\\rangle = \\frac{|01\\rangle \\pm |10\\rangle}{\\sqrt2}',
      note:'An orthonormal basis of two qubits. Every one has $\\rho_{A}=\\rho_{B}=I/2$, so only the joint correlations tell them apart.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} Y\\otimes Y\\,|00\\rangle &= (i)(i)\\,|11\\rangle = -|11\\rangle \\\\ \\langle Y\\otimes Y\\rangle &= -1, \\quad \\langle X\\otimes X\\rangle = \\langle Z\\otimes Z\\rangle = 1 \\end{aligned}',
        note:'On $|\\Phi^{+}\\rangle$. Likewise $Y\\otimes Y|11\\rangle=-|00\\rangle$, so the state is an eigenvector with eigenvalue $-1$. Each correlation is certain, though each answer alone is a fair coin.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The state $|\\Psi^{-}\\rangle$.<div class="nsep"></div>What is $\\langle Z\\otimes Z\\rangle$?',
        ask:{key:'m3-bell', choices:['$-1$','$1$','$0$'], answer:0,
          why:'Both terms, $|01\\rangle$ and $|10\\rangle$, have opposite bits, so every $ZZ$ reading is $-1$.'}}]}
  ]}
]},

/* Derivation: the three Pauli correlations of a Bell state, and the classical mixture. */
{ id:'m3-bell-b', module:'M3', nav:'The Bell States (Derivation)', title:'The Bell States (Derivation)',
  objective:'Derive the three Pauli correlations of a Bell state by acting on its two terms, and compare a classical mixture.',
  keywords:'derivation bell state correlations XX YY ZZ eigenvector pauli action classical mixture comparison',
  src:'L6 · Bell states, correlations, and no signaling', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Bell correlations'},
  {t:'title', text:'The Bell States (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figBell(),
      caption:'The bars of the Bell state are Steps 1 to 3. The bars of the mixture are the last line of Step 3.'}
  ], right:[
    {t:'eq', label:'Step 1 · X on both qubits', tex:'X\\otimes X\\,|00\\rangle=|11\\rangle,\\quad X\\otimes X\\,|11\\rangle=|00\\rangle\\;\\Longrightarrow\\;X\\otimes X\\,|\\Phi^{+}\\rangle=|\\Phi^{+}\\rangle,\\;\\;\\langle X\\otimes X\\rangle=1',
      note:'$X$ flips a bit. The two terms swap, and a sum does not change when its terms swap. An eigenvector with eigenvalue $1$ has mean $1$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Y on both qubits', tex:'\\begin{aligned}Y\\otimes Y\\,|00\\rangle&=(i)(i)\\,|11\\rangle=-|11\\rangle,\\quad Y\\otimes Y\\,|11\\rangle=(-i)(-i)\\,|00\\rangle=-|00\\rangle\\\\&\\Longrightarrow\\;\\langle Y\\otimes Y\\rangle=-1\\end{aligned}',
        note:'$Y|0\\rangle=i|1\\rangle$ and $Y|1\\rangle=-i|0\\rangle$, from the columns of $Y$. Both terms pick up $-1$, so the state is an eigenvector with eigenvalue $-1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Z on both, and the mixture', tex:'\\begin{aligned}Z\\otimes Z\\,|00\\rangle&=|00\\rangle,\\quad Z\\otimes Z\\,|11\\rangle=(-1)^{2}|11\\rangle\\;\\Longrightarrow\\;\\langle Z\\otimes Z\\rangle=1\\\\\\text{mixture: }\\langle X\\otimes X\\rangle&=\\tfrac12\\langle 00|11\\rangle+\\tfrac12\\langle 11|00\\rangle=0\\end{aligned}',
        note:'The mixture agrees on $Z\\otimes Z$, since each branch has equal bits. On $X\\otimes X$ each branch is sent to the other, which is orthogonal to it, so the mean is $0$. The mean of $Y\\otimes Y$ is $0$ the same way.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.8.2 -- */
{ id:'m3-chsh', module:'M3', nav:'The CHSH Inequality', title:'The CHSH Inequality',
  objective:'Assemble the CHSH combination and derive the bound a model with pre-existing values obeys.',
  keywords:'chsh bell inequality local hidden variable classical bound two pre-existing values correlations',
  src:'L6 · Bell states, correlations, and no signaling', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Bell correlations'},
  {t:'title', text:'The CHSH Inequality'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figChshBox(),
      caption:'The assumption being tested. Whatever fixes a run also fixes all four answers, including the two nobody asked for. That alone traps the combination between $-2$ and $+2$.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'No quantum mechanics used', html:'Only that the four values exist together, that one party\u2019s answer does not depend on the other party\u2019s setting, and that the settings are chosen independently of the values.'}]},
  ], right:[
    {t:'eq', key:true, label:'CHSH combination', tex:'S = \\langle A_{0}B_{0}\\rangle + \\langle A_{0}B_{1}\\rangle + \\langle A_{1}B_{0}\\rangle - \\langle A_{1}B_{1}\\rangle',
      note:'Each party has two settings, and every reading is $\\pm1$. The minus sign on the last term is what makes the bound bite: with four plus signs both theories would reach four.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'The classical bound', tex:'\\begin{aligned} a_{0}\\left(b_{0}+b_{1}\\right) + a_{1}\\left(b_{0}-b_{1}\\right) &= \\pm 2 \\\\ \\Longrightarrow \\quad \\left|S\\right| &\\le 2 \\end{aligned}',
        note:'Suppose every run carries all four values $\\pm1$ before the settings are chosen. One bracket is $\\pm2$ and the other is $0$, so each run gives $\\pm2$, and an average stays in $[-2,2]$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'On one run a model has $a_{0}=a_{1}=b_{0}=+1$ and $b_{1}=-1$.<div class="nsep"></div>What is $a_{0}b_{0}+a_{0}b_{1}+a_{1}b_{0}-a_{1}b_{1}$?',
        ask:{key:'m3-chsh', choices:['$2$','$0$','$4$'], answer:0,
          why:'$1-1+1+1=2$. Grouped, $a_{0}(b_{0}+b_{1})=0$ and $a_{1}(b_{0}-b_{1})=2$.'}}]}
  ]}
]},

/* Derivation: the classical bound, run by run and then on average. */
{ id:'m3-chsh-b', module:'M3', nav:'The CHSH Inequality (Derivation)', title:'The CHSH Inequality (Derivation)',
  objective:'Derive the classical CHSH bound by grouping one run, checking both cases, and averaging over runs.',
  keywords:'derivation chsh classical bound group terms two cases plus minus two average pre-existing values',
  src:'L6 · Bell states, correlations, and no signaling', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Bell correlations'},
  {t:'title', text:'The CHSH Inequality (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figChshBox(),
      caption:'The assumption in symbols: each run fixes $a_{0},a_{1},b_{0},b_{1}$, all $\\pm1$, before either party chooses a setting.'}
  ], right:[
    {t:'eq', label:'Step 1 · Group one run', tex:'s=a_{0}b_{0}+a_{0}b_{1}+a_{1}b_{0}-a_{1}b_{1}=a_{0}\\left(b_{0}+b_{1}\\right)+a_{1}\\left(b_{0}-b_{1}\\right)',
      note:'Take out $a_{0}$ from the first two terms and $a_{1}$ from the last two. This needs all four values in the same run, which is the assumption.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Check the two cases', tex:'\\begin{aligned}b_{0}=b_{1}:&\\quad s=a_{0}(\\pm2)+a_{1}(0)=\\pm2\\\\b_{0}=-b_{1}:&\\quad s=a_{0}(0)+a_{1}(\\pm2)=\\pm2\\end{aligned}',
        note:'$b_{0}$ and $b_{1}$ are each $\\pm1$, so they are either equal or opposite. In each case one bracket is $0$ and the other is $\\pm2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Average over runs', tex:'S=\\langle A_{0}B_{0}\\rangle+\\langle A_{0}B_{1}\\rangle+\\langle A_{1}B_{0}\\rangle-\\langle A_{1}B_{1}\\rangle=\\overline{s}\\;\\Longrightarrow\\;|S|\\le2',
        note:'Each correlation is an average of a product, and each pair of settings is measured on different runs. If the settings are chosen independently of the values, the four averages are over the same population of runs, so $S$ is the average of $s$, and an average of numbers $\\pm2$ stays in $[-2,2]$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.8.3 -- */
{ id:'m3-violate', module:'M3', nav:'The Quantum Violation of CHSH', title:'The Quantum Violation of CHSH',
  objective:'Evaluate the CHSH combination on a Bell state and say precisely which assumption fails.',
  keywords:'chsh violation tsirelson 2 root 2 bell state measurement angles refutation realism error bar shots',
  src:'L6 · Bell states, correlations, and no signaling', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Bell correlations'},
  {t:'title', text:'The Quantum Violation of CHSH'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCHSH(),
      caption:'The combination with the second party\u2019s two settings at $\\pm\\varphi$ from $z$. The dashed line is the classical bound, and the curve is above it over a wide range of angles.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'What is refuted', html:'Not "the qubits communicate". What fails is that all four outcomes exist before the settings are chosen. A measured $S$ also needs a shot count and an error bar.'}]},
  ], right:[
    {t:'eq', key:true, label:'Correlation on the Bell state', tex:'\\langle \\left(\\mathbf{n}\\cdot\\boldsymbol\\sigma\\right)\\otimes\\left(\\mathbf{m}\\cdot\\boldsymbol\\sigma\\right)\\rangle = n_{x}m_{x} - n_{y}m_{y} + n_{z}m_{z}',
      note:'On $|\\Phi^{+}\\rangle$. For directions in the $z$–$x$ plane at angles $\\alpha$ and $\\beta$ from $z$, this is $\\cos(\\alpha-\\beta)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} A_{0} &= Z, \\quad A_{1} = X, \\quad B_{0,1} = \\left(Z \\pm X\\right)/\\sqrt2 \\\\ S &= \\tfrac{1}{\\sqrt2} + \\tfrac{1}{\\sqrt2} + \\tfrac{1}{\\sqrt2} + \\tfrac{1}{\\sqrt2} = 2\\sqrt2 \\approx 2.828 \\end{aligned}',
        note:'The fourth correlation is $-1/\\sqrt2$, and the minus sign in $S$ turns it positive. No quantum state and no settings go above $2\\sqrt2$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'On $|\\Phi^{+}\\rangle$ all four settings are $Z$.<div class="nsep"></div>What is $S$?',
        ask:{key:'m3-violate', choices:['$2$','$2\\sqrt2$','$0$'], answer:0,
          why:'Every correlation is $\\langle Z\\otimes Z\\rangle=1$, so $S=1+1+1-1=2$: on the bound, not above it. A violation needs different settings.'}}]}
  ]}
]},

/* Derivation: the Bell-state correlation for any two measurement directions. */
{ id:'m3-violate-b', module:'M3', nav:'The Quantum Violation of CHSH (Derivation)', title:'The Quantum Violation of CHSH (Derivation)',
  objective:'Derive the correlation of two spin measurements on a Bell state from the nine Pauli correlations.',
  keywords:'derivation correlation bell state spin directions pauli expansion nine terms unequal paulis zero cosine',
  src:'L6 · Bell states, correlations, and no signaling', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Bell correlations'},
  {t:'title', text:'The Quantum Violation of CHSH (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCHSH(),
      caption:'Every point of the curve is a sum of four of the $\\cos(\\alpha-\\beta)$ correlations derived here.'}
  ], right:[
    {t:'eq', label:'Step 1 · Expand both directions', tex:'\\langle(\\mathbf{n}\\cdot\\boldsymbol\\sigma)\\otimes(\\mathbf{m}\\cdot\\boldsymbol\\sigma)\\rangle=\\sum_{a,b\\in\\{x,y,z\\}}n_{a}m_{b}\\,\\langle\\sigma_{a}\\otimes\\sigma_{b}\\rangle',
      note:'$\\mathbf{n}\\cdot\\boldsymbol\\sigma=n_{x}X+n_{y}Y+n_{z}Z$. The tensor product and the mean are both linear, so nine terms appear.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Find the nine Pauli correlations', tex:'\\begin{aligned}\\langle X\\otimes X\\rangle&=1,\\quad\\langle Y\\otimes Y\\rangle=-1,\\quad\\langle Z\\otimes Z\\rangle=1\\\\X\\otimes Z\\,|\\Phi^{+}\\rangle&=\\tfrac{1}{\\sqrt2}\\left(|10\\rangle-|01\\rangle\\right)\\perp|\\Phi^{+}\\rangle\\;\\Longrightarrow\\;\\langle X\\otimes Z\\rangle=0\\end{aligned}',
        note:'The three equal pairs come from the Bell-state derivation. Every unequal pair sends $|\\Phi^{+}\\rangle$ to another Bell state, as $X\\otimes Z$ does here, and the Bell states are orthogonal.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Sum, then use angles', tex:'\\begin{aligned}\\langle\\cdots\\rangle&=n_{x}m_{x}-n_{y}m_{y}+n_{z}m_{z}\\\\\\mathbf{n}=(\\sin\\alpha,0,\\cos\\alpha),\\;\\mathbf{m}=(\\sin\\beta,0,\\cos\\beta):&\\quad\\sin\\alpha\\sin\\beta+\\cos\\alpha\\cos\\beta=\\cos(\\alpha-\\beta)\\end{aligned}',
        note:'Only the three equal pairs survive. In the $z$\u2013$x$ plane $n_{y}=m_{y}=0$, and the angle-difference formula finishes it.'}]}
  ]}
]},

/* Worked example: the four correlations at the best settings, and S. */
{ id:'m3-violate-ex', module:'M3', nav:'Worked example · reaching 2\u221a2', title:'Worked example: reaching 2\u221a2',
  objective:'Compute the four CHSH correlations on a Bell state at the standard settings and add them to the quantum value.',
  keywords:'worked example chsh settings angles four correlations cosine two root two minus sign error',
  src:'L6 · Bell states, correlations, and no signaling', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: Reaching 2\u221a2'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCHSH(),
      caption:'The settings here put the second party at $\\pm45^{\\circ}$, the peak of the curve.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Losing one of the two minus signs, the one in $S$ or the one in $\\cos135^{\\circ}$, gives $S=\\sqrt2$. Both are needed: together they make the last term $+\\tfrac{1}{\\sqrt2}$.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'On $|\\Phi^{+}\\rangle$: $A_{0}=Z$, $A_{1}=X$, $B_{0}=(Z+X)/\\sqrt2$, $B_{1}=(Z-X)/\\sqrt2$.<div class="nsep"></div>What is $\\langle A_{1}B_{1}\\rangle$?',
      ask:{key:'m3-violate-ex', choices:['$-\\tfrac{1}{\\sqrt2}$','$\\tfrac{1}{\\sqrt2}$','$0$'], answer:0,
        why:'$A_{1}$ is at $90^{\\circ}$ and $B_{1}$ at $-45^{\\circ}$, so the correlation is $\\cos135^{\\circ}=-\\tfrac{1}{\\sqrt2}$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Turn each setting into an angle', tex:'A_{0}:\\;\\alpha=0^{\\circ},\\quad A_{1}:\\;\\alpha=90^{\\circ},\\quad B_{0}:\\;\\beta=45^{\\circ},\\quad B_{1}:\\;\\beta=-45^{\\circ}',
        note:'$(Z-X)/\\sqrt2$ is $\\mathbf{m}\\cdot\\boldsymbol\\sigma$ with $\\mathbf{m}=(-\\tfrac{1}{\\sqrt2},0,\\tfrac{1}{\\sqrt2})$, so $\\sin\\beta<0$ and $\\beta=-45^{\\circ}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The four correlations', tex:'\\cos(-45^{\\circ})=\\cos45^{\\circ}=\\cos45^{\\circ}=\\tfrac{1}{\\sqrt2},\\qquad\\cos135^{\\circ}=-\\tfrac{1}{\\sqrt2}',
        note:'In the order $A_{0}B_{0}$, $A_{0}B_{1}$, $A_{1}B_{0}$, $A_{1}B_{1}$, with $\\cos(\\alpha-\\beta)$ from the derivation.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Add them with the CHSH signs', tex:'S=\\tfrac{1}{\\sqrt2}+\\tfrac{1}{\\sqrt2}+\\tfrac{1}{\\sqrt2}-\\left(-\\tfrac{1}{\\sqrt2}\\right)=\\tfrac{4}{\\sqrt2}=2\\sqrt2\\approx2.828>2',
        note:'Above the classical bound of the CHSH derivation by about $41\\%$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 3.L2 --- */
{ id:'m3-lab-f', module:'M3', nav:'Laboratory F \u2014 The CHSH Game', title:'Laboratory F \u2014 The CHSH Game',
  objective:'Let the reader set the four measurement directions and read the CHSH value against the classical bound.',
  keywords:'laboratory chsh bell inequality four angles classical bound tsirelson correlations violation sweep',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Bell correlations'},
  {t:'title', text:'Laboratory F \u2014 The CHSH Game'},
  {t:'small', html:'Both parties measure $|\\Phi^{+}\\rangle$ along a direction in the $z$–$x$ plane, and each of the four directions is a slider. The left panel is the four correlations; the right one sweeps the first of the other party\u2019s two settings with the rest held where they are, against the classical bound and the largest value quantum mechanics permits. Find a setting that violates the bound, then find one that does not, and notice how much of the circle each occupies.'},
  {t:'lab', id:'F'}
]},

/* ---------------------------------------------------------------- 3.8.4 -- */
{ id:'m3-nosig', module:'M3', nav:'The No-Signalling Theorem', title:'The No-Signalling Theorem',
  objective:'Show that one party\u2019s outcome distribution does not depend on the other party\u2019s choice.',
  keywords:'no signalling faster than light communication reduced state unchanged partial trace correlation classical channel',
  src:'L6 · Bell states, correlations, and no signaling', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Bell correlations'},
  {t:'title', text:'The No-Signalling Theorem'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figNoSig(),
      caption:'What one party sees, for three things the other party does. Every bar is one half, and no setting moves them, so there is nothing here to carry a message.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Where the correlation appears', html:'Only when the two records are compared, over an ordinary classical channel. Every protocol in chapter 5 that uses a Bell pair also sends classical bits.'}]},
  ], right:[
    {t:'eq', key:true, label:'No signalling', tex:'\\sum_{m} p(m)\\,\\rho_{A\\mid m} = \\rho_{A} \\qquad \\text{for every set } \\{E_{m}\\}',
      note:'The second party measures with effects $E_{m}$ and tells no one. Averaged over those outcomes, the first party\u2019s state is the one it was before.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Why', tex:'\\begin{aligned} \\operatorname{Tr}\\left[\\rho_{AB}\\left(A\\otimes \\textstyle\\sum_{m}E_{m}\\right)\\right] &= \\operatorname{Tr}\\left[\\rho_{AB}\\left(A\\otimes I\\right)\\right] \\\\ &= \\operatorname{Tr}\\left(\\rho_{A}A\\right) \\end{aligned}',
        note:'The effects add to $I$, so the second party\u2019s choice is gone before any number is computed.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The second party measures $Z$ on their half of $|\\Phi^{+}\\rangle$ and tells no one.<div class="nsep"></div>What does the first party now predict for $p(0)$ in $Z$?',
        ask:{key:'m3-nosig', choices:['$\\tfrac12$','$1$','$0$'], answer:0,
          why:'Each outcome has probability $\\tfrac12$ and leaves $|0\\rangle$ or $|1\\rangle$, so the average is $\\tfrac12(1)+\\tfrac12(0)=\\tfrac12$, as before.'}}]}
  ]}
]},

/* Worked example: a measurement on one half of a Bell pair, seen from the other half. */
{ id:'m3-nosig-ex', module:'M3', nav:'Worked example · a measurement nobody hears about', title:'Worked example: a measurement nobody hears about',
  objective:'Compute the first party\u2019s state after each outcome of a measurement on the other half of a Bell pair, and average over the outcomes.',
  keywords:'worked example no signalling bell pair measure Z measure X conditional states average maximally mixed',
  src:'L6 · Bell states, correlations, and no signaling', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: A Measurement Nobody Hears About'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figNoSig(),
      caption:'The first two cases in the figure are Steps 1 to 3 here. Each bar is one half.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Saying the first qubit "becomes $|0\\rangle$" once the second reads $0$. That is true only for someone who knows the reading. Without it, the first party must average over the readings.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'The second party measures their half of $|\\Phi^{+}\\rangle$ in the $X$ basis and reads $+$.<div class="nsep"></div>What state does the first qubit then have?',
      ask:{key:'m3-nosig-ex', choices:['$|{+}\\rangle$','$|0\\rangle$','$I/2$'], answer:0,
        why:'$|\\Phi^{+}\\rangle=\\tfrac{1}{\\sqrt2}(|{+}{+}\\rangle+|{-}{-}\\rangle)$, so the reading $+$ leaves $|{+}\\rangle$. $I/2$ is the state for someone who does not know the reading.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Each outcome of a Z measurement', tex:'\\left(I\\otimes\\langle 0|\\right)|\\Phi^{+}\\rangle=\\tfrac{1}{\\sqrt2}|0\\rangle,\\qquad\\left(I\\otimes\\langle 1|\\right)|\\Phi^{+}\\rangle=\\tfrac{1}{\\sqrt2}|1\\rangle',
        note:'Apply the bra to the second qubit only. The squared length of what is left is the probability, $\\tfrac12$ each, and its direction is the first qubit\u2019s state, $|0\\rangle$ or $|1\\rangle$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Average over the outcomes', tex:'\\tfrac12|0\\rangle\\langle 0|+\\tfrac12|1\\rangle\\langle 1|=\\tfrac12 I=\\rho_{A}',
        note:'Nobody told the first party the outcome, so they hold the weighted mixture. It is $\\rho_{A}$ from the partial-trace worked example: nothing changed.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Measure X instead', tex:'|\\Phi^{+}\\rangle=\\tfrac{1}{\\sqrt2}\\left(|{+}{+}\\rangle+|{-}{-}\\rangle\\right)\\;\\Longrightarrow\\;\\tfrac12|{+}\\rangle\\langle{+}|+\\tfrac12|{-}\\rangle\\langle{-}|=\\tfrac12 I',
        note:'Expand $|{+}{+}\\rangle$ and $|{-}{-}\\rangle$: the $|01\\rangle$ and $|10\\rangle$ terms cancel. A different measurement gives a different ensemble, and the same matrix.'}]}
  ]}
]},

/* ------------------------------------------------------------ 3.8 real --- */
realGallery({ id:'m3-real-telescopes', nav:'Bell Correlations Around Us',
  title:'Bell Correlations Around Us', eyebrow:'Module 3 · Bell correlations',
  objective:'See the CHSH test as something two distant, timed stations actually run, and see why the timing of the choice is what rules out an ordinary signal.',
  keywords:'examples telescope ground station free space link CHSH bell test analyser angle distant real world',
  photo:['m3_telescopes','Two optical ground-station telescopes on distant mountain ridges at dusk',
    'Each station points a telescope at the other and at a shared source, and each picks its own analyser setting independently.'],
  figs:[
    [()=>figRealCHSH(), 'The CHSH value for one family of analyser angles, peaking at $2\\sqrt2$ near $\\varphi=45^{\\circ}$.'],
    [()=>figRealCHSHBars(), 'The four correlations at the optimal angle: three agree and one changes sign.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Why the distance and timing matter', html:'Each station picks its setting too close to its own measurement for a light-speed signal to carry the other station’s choice across the gap.'},
    {t:'note', kind:'warn', head:'A violation is not a message', html:'No setting moves what the other station sees on its own; the correlation shows up only once the two records are compared.'}
  ]}),

/* ---------------------------------------------------------------- code --- */
{ id:'m3-code-bell', module:'M3', nav:'Bell Correlations in Code', title:'Bell Correlations in Code',
  objective:'Compute the Pauli correlations of Bell states, the CHSH value over a range of angles, and the reduced state after a distant measurement.',
  keywords:'code qiskit numpy program bell states correlations chsh violation no signalling reduced state run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 3 · Bell correlations'},
  {t:'title', text:'Bell Correlations in Code'},
  {t:'raw', html:()=>CODEBANK.page('m3-code-bell')}
]},

/* ---------------------------------------------------------------- 3.8.4 -- */
{ id:'m3-quick', module:'M3', nav:'Quick Check', title:'Quick Check',
  objective:'Check the module ideas with twelve short predictions.',
  keywords:'quick check predict density operator purity bloch ball partial trace schmidt entropy bell chsh',
  budget:'A set of twelve prediction cards; the questions carry no figure.',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Quick check'},
  {t:'title', text:'Quick Check'},
  {t:'grid', cols:4, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Mixture', html:'A coin gives $|{+}\\rangle$ or $|{-}\\rangle$, unrecorded. Find $\\rho_{01}$.',
      ask:{key:'m3-qc0', choices:['$0$','$\\tfrac12$','$-\\tfrac12$'], answer:0,
        why:'Opposite off-diagonals cancel.'}}],
    [{t:'note', kind:'def', head:'Physical states', html:'$M=\\begin{bmatrix}0.6&0.5\\\\0.5&0.4\\end{bmatrix}$. A state?',
      ask:{key:'m3-qc1', choices:['Yes','No','Wrong trace'], answer:1,
        why:'$\\sqrt{0.24}<0.5$.'}}],
    [{t:'note', kind:'def', head:'Trace rule', html:'$\\rho=\\tfrac12|0\\rangle\\langle 0|+\\tfrac12|{-}\\rangle\\langle{-}|$. Find $\\langle X\\rangle$.',
      ask:{key:'m3-qc2', choices:['$\\tfrac12$','$-\\tfrac12$','$0$'], answer:1,
        why:'$\\tfrac12(0)+\\tfrac12(-1)$.'}}],
    [{t:'note', kind:'def', head:'Purity', html:'$\\rho=\\begin{bmatrix}0.6&0\\\\0&0.4\\end{bmatrix}$. Find its purity.',
      ask:{key:'m3-qc3', choices:['$0.24$','$0.52$','$1$'], answer:1,
        why:'$0.36+0.16$.'}}],
    [{t:'note', kind:'def', head:'Bloch ball', html:'$\\mathbf{r}=(0,0.8,0)$. Find the eigenvalues of $\\rho$.',
      ask:{key:'m3-qc4', choices:['$0.9,0.1$','$0.8,0.2$','$0.64,0.36$'], answer:0,
        why:'$\\tfrac12(1\\pm0.8)$.'}}],
    [{t:'note', kind:'def', head:'T2 bound', html:'$T_{1}=50\\mu s$, $T_{\\phi}=100\\mu s$. Find $T_{2}$.',
      ask:{key:'m3-qc5', choices:['$50\\mu s$','$100\\mu s$','$150\\mu s$'], answer:0,
        why:'$1/100+1/100=1/50$.'}}],
    [{t:'note', kind:'def', head:'Ordering', html:'$|1\\rangle\\otimes|{+}\\rangle$: which entries are non-zero?',
      ask:{key:'m3-qc6', choices:['$c_{0},c_{1}$','$c_{2},c_{3}$','$c_{1},c_{3}$'], answer:1,
        why:'Strings $10$ and $11$.'}}],
    [{t:'note', kind:'def', head:'Partial trace', html:'$\\tfrac{1}{\\sqrt2}(|10\\rangle+|11\\rangle)$. Find $\\rho_{A}$.',
      ask:{key:'m3-qc7', choices:['$|1\\rangle\\langle 1|$','$I/2$','$|{+}\\rangle\\langle{+}|$'], answer:0,
        why:'Left qubit is $1$ in both.'}}],
    [{t:'note', kind:'def', head:'Product test', html:'$|\\Phi^{+}\\rangle$: product or entangled?',
      ask:{key:'m3-qc8', choices:['Entangled','Product','Unclear'], answer:0,
        why:'$c_{0}c_{3}-c_{1}c_{2}=\\tfrac12$.'}}],
    [{t:'note', kind:'def', head:'Entropy', html:'Four Bell pairs, one qubit each side. Find $S(\\rho_{A})$.',
      ask:{key:'m3-qc9', choices:['$1$ bit','$2$ bits','$4$ bits'], answer:2,
        why:'$\\log_{2}16=4$.'}}],
    [{t:'note', kind:'def', head:'Bell correlation', html:'$|\\Phi^{-}\\rangle$. Find $\\langle X{\\otimes}X\\rangle$.',
      ask:{key:'m3-qc10', choices:['$1$','$-1$','$0$'], answer:1,
        why:'An eigenvalue $-1$.'}}],
    [{t:'note', kind:'def', head:'CHSH value', html:'$a_{0}=-1$, $a_{1}=b_{0}=b_{1}=1$. Find the CHSH sum.',
      ask:{key:'m3-qc11', choices:['$-2$','$2$','$0$'], answer:0,
        why:'$-1-1+1-1$.'}}]
  ]}
]},

/* ---------------------------------------------------------------- 3.9.1 -- */
{ id:'m3-synth', module:'M3', nav:'Summary', title:'Summary',
  objective:'Collect the objects this chapter added and the four errors it exists to prevent.',
  keywords:'summary module 3 review density operator purity channel partial trace schmidt entropy bell chsh',
  steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Summary'},
  {t:'title', text:'Summary'},
  {t:'fig', frame:true, svg:()=>figLadder(),
    caption:'The chapter as one ladder. Each step drops an assumption the step before it was resting on, and each time the object that survives is a matrix rather than a vector. Nothing was added to the postulates to make any of this work.'},
  {t:'grid', cols:4, gap:'20px', items:[
    [{t:'card', head:'The object', items:[
      {t:'small', html:'$\\rho=\\rho^{\\dagger}\\succeq 0$ with $\\operatorname{Tr}\\rho=1$. Predictions are $\\operatorname{Tr}(\\rho A)$. Purity $\\operatorname{Tr}\\rho^{2}$ runs from $1/d$ to $1$. For a qubit, $\\rho=\\tfrac12(I+\\mathbf{r}\\cdot\\boldsymbol\\sigma)$ with $|\\mathbf{r}|\\le 1$.'}]}],
    [{t:'card', head:'Open evolution', items:[
      {t:'small', html:'$\\mathcal{E}(\\rho)=\\sum_{k}K_{k}\\rho K_{k}^{\\dagger}$ with $\\sum_{k}K_{k}^{\\dagger}K_{k}=I$: a unitary on a larger system with the rest ignored. Damping moves populations, dephasing moves only coherences, and $T_{2}\\le 2T_{1}$.'}]}],
    [{t:'card', head:'Parts of a whole', items:[
      {t:'small', html:'$\\rho_{A}=\\operatorname{Tr}_{B}\\rho_{AB}$, defined by reproducing every measurement on $A$. A pure pair with mixed parts is entangled; the Schmidt rank counts and $S(\\rho_{A})$ weighs, in bits.'}]}],
    [{t:'card', head:'Correlations', items:[
      {t:'small', html:'The Bell states share one reduced state and differ in their pattern of joint correlations. $|S|\\le 2$ for any model with pre-existing values; quantum mechanics reaches $2\\sqrt2$. No choice of setting moves the other party\u2019s distribution.'}]}]
  ]},
  {t:'reveal', at:1, items:[
    {t:'grid', cols:2, gap:'24px', items:[
      [{t:'note', kind:'ok', head:'Six lines to be able to write without looking', html:'$\\rho=\\sum_{i}p_{i}|\\psi_{i}\\rangle\\langle\\psi_{i}|$ &nbsp;·&nbsp; $\\langle A\\rangle=\\operatorname{Tr}(\\rho A)$ &nbsp;·&nbsp; $\\operatorname{Tr}\\rho^{2}=\\tfrac12(1+|\\mathbf{r}|^{2})$ &nbsp;·&nbsp; $\\mathcal{E}(\\rho)=\\sum_{k}K_{k}\\rho K_{k}^{\\dagger}$ &nbsp;·&nbsp; $S=-\\sum_{k}\\lambda_{k}\\log_{2}\\lambda_{k}$ &nbsp;·&nbsp; $|S_{\\text{CHSH}}|\\le 2$.'}],
      [{t:'note', kind:'warn', head:'Four errors that cost a whole question', html:'Treating a mixture as a superposition. Checking Hermiticity and trace and calling the result a state. Swapping the two partial traces, so $\\rho_{A}$ is computed where $\\rho_{B}$ was asked for. And reading a Bell violation as communication.'}]
    ]}
  ]},
  {t:'reveal', at:2, items:[
    {t:'note', kind:'def', head:'What comes next', html:'Chapter 4 draws the ball this chapter has been computing in, gives the two angles of a pure state their names, and turns every single-qubit gate into a rotation of it. It also builds the two-qubit gate that makes a Bell state out of a product one, so the pairs used here stop being assumed and start being constructed.'}
  ]}
]},

/* Four optional projects for students who want to try the module on their own
   computer. They carry no grade and no code: each card gives an aim, what it
   practises, a few steps and what to look for. The briefs state no numerical
   answer, so they need no line in verify/. */
{ id:'m3-projects', module:'M3', nav:'Projects to Try', title:'Projects to Try',
  dark:true, objective:'Offer four optional projects that use the module’s tools on states built or measured by the reader.',
  keywords:'projects numpy qiskit density matrix purity channel bloch ball partial trace entanglement chsh',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Projects'},
  {t:'title', text:'Projects to Try'},
  {t:'raw', html:()=>PROJECTS.deck('m3', [
    {title:'Watch a channel erase a photograph of a qubit', glyph:G.ball,
     aim:'Build the three elementary channels from their Kraus operators and follow purity as the strength grows.',
     learn:['Writing Kraus operators as NumPy matrices and checking $\\sum_{k}K_{k}^{\\dagger}K_{k}=I$.',
            'Applying a channel as $\\rho\\mapsto\\sum_{k}K_{k}\\rho K_{k}^{\\dagger}$, not as a shortcut formula.',
            'Reading purity and the Bloch vector off the result at each strength.'],
     steps:['Write the Kraus operators for depolarising, amplitude damping and dephasing, each with a strength parameter.',
            'Start from ten states spread evenly around a great circle of the Bloch ball. Apply one channel to all ten at strengths $0, 0.2, \\dots, 1$.',
            'Plot the ten points at each strength and watch the circle deform. Plot purity against strength for one of the ten.',
            'Repeat for the other two channels and compare where each one leaves a state untouched.'],
     look:'One channel shrinks the circle towards its centre, one drags it toward a pole, and one squashes it onto an axis. The laboratory of this section shows one input at a time; this project shows the whole circle moving, which is the more complete picture and cannot be read from any single vector.'},
    {title:'Recover a hidden qubit from a two-qubit state', glyph:G.matrix,
     aim:'Given a two-qubit density matrix with the ordering unstated, work out which convention it uses by testing both partial traces.',
     learn:['The block rule for the partial trace, written directly from $4\\times4$ blocks.',
            'That the two orderings give different-looking matrices from the same sixteen numbers.',
            'Using a known marginal to decide between two conventions.'],
     steps:['Build $|\\Phi^{+}\\rangle$ in this course’s ordering and compute its $4\\times4$ density matrix.',
            'Write a partial-trace function from the block rule, taking the qubit ordering as an argument.',
            'Trace out qubit 0 under one ordering and qubit 1 under the other. Compare the two results against the known answer, $I/2$.',
            'Repeat with a product state, $|0\\rangle\\otimes|{+}\\rangle$, where the two reduced states differ and a wrong ordering is easy to spot.'],
     look:'On the Bell pair both orderings quietly give $I/2$, because the state is symmetric under swapping its two halves — the mistake is invisible there. On the product state the two orderings swap which qubit gets which answer, and only there does picking the wrong one cost something a reader would notice.'},
    {title:'Measure how much entanglement survives a channel', glyph:G.bars,
     aim:'Send one half of a Bell pair through amplitude damping and follow the entanglement entropy of the surviving state.',
     learn:['Building a two-qubit density matrix from a Kraus map applied to one qubit only.',
            'Computing eigenvalues of a mixed reduced state, not only of a pure one.',
            'That entropy of $\\rho_{A}$ is no longer a clean measure of entanglement once the pair is mixed.'],
     steps:['Build $\\rho_{AB}=|\\Phi^{+}\\rangle\\langle\\Phi^{+}|$ as a $4\\times4$ NumPy array.',
            'Apply amplitude damping to qubit $B$ only: $\\rho_{AB}\\mapsto\\sum_{k}(I\\otimes K_{k})\\rho_{AB}(I\\otimes K_{k})^{\\dagger}$.',
            'At each damping strength, compute $\\rho_{A}=\\operatorname{Tr}_{B}\\rho_{AB}$ and its eigenvalues, and also $\\operatorname{Tr}\\rho_{AB}^{2}$.',
            'Plot both against the damping strength on the same axes.'],
     look:'At zero damping $\\rho_{A}=I/2$ and the pair is pure. As damping grows, $\\rho_{AB}$ itself stops being pure, so a bare eigenvalue count on $\\rho_{A}$ no longer isolates entanglement from the noise the channel added — the two curves separate, and that separation is the fact the section’s warning about mixed pairs is asking to be checked.'},
    {title:'Find your own CHSH-violating angles', glyph:G.dial,
     aim:'Search over the two free measurement angles for the setting that gets closest to $2\\sqrt2$, without assuming the textbook angles.',
     learn:['Assembling the CHSH combination from four Pauli correlations computed directly from the Bell state.',
            'A small numerical search over two angles rather than one.',
            'Distinguishing the found maximum from the one constant, $2\\sqrt2$, that no search can beat.'],
     steps:['Fix $A_{0}=0^{\\circ}$ and $A_{1}=90^{\\circ}$ from $z$. Write a function $S(B_{0},B_{1})$ from $\\langle(\\mathbf{n}\\cdot\\boldsymbol\\sigma)\\otimes(\\mathbf{m}\\cdot\\boldsymbol\\sigma)\\rangle=\\cos(\\alpha-\\beta)$.',
            'Evaluate $S$ on a grid of $B_{0}, B_{1}$ each from $-180^{\\circ}$ to $180^{\\circ}$ in steps of $1^{\\circ}$, and find the grid point with the largest $|S|$.',
            'Refine near that point with a finer grid, or a one-line optimiser, and report how close the result comes to $2\\sqrt2\\approx 2.8284$.',
            'Repeat with $A_{0}$ and $A_{1}$ also free, over all four angles.'],
     look:'The two-angle search lands within a fraction of a degree of $45^{\\circ}$ from each of $A_{0}$ and $A_{1}$, the angles the worked example uses. No search over any four angles gets past $2\\sqrt2$: the laboratory of this section only sweeps $B_{0}$ with the rest fixed, so this project is the first place the whole four-dimensional bound is checked at once rather than assumed.'}
  ])}
]},

/* ---------------------------------------------------------------- 3.9.2 -- */
{ id:'m3-shapes', module:'M3', nav:'Question Types', title:'Question Types',
  objective:'Name the recurring question types of chapter 3 and the method each is answered by.',
  keywords:'question types taxonomy shapes method examination practice density purity channel partial trace schmidt chsh',
  steps:1, blocks:[
  {t:'eyebrow', text:'Module 3 · Summary and practice'},
  {t:'title', text:'Question Types'},
  {t:'small', html:'Six shapes keep coming back, and a seventh — a <b>full-length question</b> — puts three to five of them in one statement, usually as one pair of qubits followed from its preparation to a reported correlation. Name the shape before starting; the method for each is fixed.'},
  {t:'grid', cols:3, gap:'22px', items:[
    [{t:'drilltypes', module:'M3', from:0, to:2}],
    [{t:'drilltypes', module:'M3', from:2, to:4}],
    [{t:'drilltypes', module:'M3', from:4, to:6}]
  ]},
  {t:'reveal', at:1, items:[
    {t:'note', kind:'ok', head:'The check that catches most of it', html:'A trace is one, every eigenvalue is between zero and one, a purity lies between $1/d$ and one, an entropy is never negative, and a correlation of two $\\pm1$ observables lies in $[-1,1]$. Five one-line tests, and between them they catch nearly every arithmetic slip this chapter can produce.'}
  ]}
]}

];

window.SCENES_M3 = SC;
})();
