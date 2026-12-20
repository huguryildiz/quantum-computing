/* ==========================================================================
   Module 4 — The Bloch sphere and quantum gates.

   One qubit, drawn, and every operation on it as a motion of that drawing.
   Chapters 1 to 3 built the algebra; this chapter gives it a picture, and the
   picture is exact rather than a mnemonic: a pure state of one qubit is a
   point of a sphere, a mixed state is a point inside it, and every gate that
   can act on one qubit is a rotation of that sphere and nothing else.

   Four things in here are the ones students get wrong, and each has a scene.
   The half angle is not a normalisation trick: two states at right angles on
   the sphere overlap, and two states that are opposite on the sphere are the
   ones that are orthogonal. A global phase moves nothing and a relative phase
   moves everything, and the two look identical in a formula until the picture
   is drawn. A circuit is read from left to right and its matrices multiply
   from right to left, so the gate written last in a product is applied first.
   And the qubit ordering, fixed in chapter 3, is where a two-qubit gate goes
   silently wrong: the wrong ordering does not make a result approximately
   wrong, it names a different state.

   Every figure that carries an angle, a circle or a rotation is drawn in an
   isotropic frame — the same number of pixels to the unit on both axes — and
   the ratio is written in the comment above the figure. A right angle drawn in
   an anisotropic frame is a lie, and a Bloch sphere drawn as an ellipse is a
   lie about the one object this chapter exists to explain.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const R2 = Math.SQRT1_2;
const D2R = Math.PI/180;
/* A name set a few pixels off a point keeps its clearance in the lecture view,
   where it is drawn 1.36 times larger, only if the offset grows with it. */
const LS = () => P.labelScale();

/* ---- the drawing convention every sphere in this chapter uses -------------
   A point of the ball is drawn at

       (x, y, z)  ->  (x + 0.42 y,  z + 0.24 y).

   So the plane of the page is the x-z plane and it is drawn undistorted:
   every angle read inside that plane is the true angle, and the great circle
   through |0>, |+>, |1> and |-> is a genuine circle rather than an ellipse.
   The y direction is foreshortened to about half its length and drawn up and
   to the right, which is what turns the equator into an ellipse — correctly,
   because a circle seen at an angle is an ellipse. Every frame below is
   isotropic, so the circle is round on the page as well as in the data. */
const KY = 0.42, KZ = 0.24;
const pj = (x,y,z) => [x + KY*y, z + KZ*y];

/* The outline: the great circle in the plane of the page. */
function rim(a, col, w){
  const p=[]; for(let i=0;i<=220;i++){ const s=2*Math.PI*i/220; p.push([Math.cos(s),Math.sin(s)]); }
  a.poly(p,{color:col||C.grid,width:w||1.6});
}
/* The equator, drawn where the convention puts it. */
function equator(a, col){
  const p=[]; for(let i=0;i<=220;i++){ const t=2*Math.PI*i/220;
    p.push(pj(Math.cos(t),Math.sin(t),0)); }
  a.poly(p,{color:col||C.rule,width:1.1,dash:'4 4'});
}
/* The three axes of the ball, out to the radius given. */
function axes3(a, r){
  a.poly([[0,-r],[0,r]],{color:C.rule,width:1.1});
  a.poly([[-r,0],[r,0]],{color:C.rule,width:1.1});
  a.poly([[0,0],pj(0,r,0)],{color:C.rule,width:1.1});
}
/* An arm from the centre to a Bloch vector, with a dot on the end. */
function arm(a, v, col, w){
  const q = pj(v[0],v[1],v[2]);
  a.poly([[0,0],q],{color:col,width:w||2.6});
  a.point(q[0],q[1],{color:col,r:6});
  return q;
}

/* ---------------------------------------------------------------- figures --
   Each is a function, so the palette is the one in force when it is drawn. */

/* ---- the navy opening ----------------------------------------------------
   The page under this figure is navy, so the axes take that page's ink and
   the traces the dark-page tints. One qubit turned by R_y(alpha) from |0>:
   the |0> amplitude cos(alpha/2) needs two full turns to come back, while the
   point on the sphere, r_z = cos(alpha), is back after one. */
const NAVY = {axis:'rgba(239,231,216,.34)', tick:'#9EACB9', name:'#E6E2D9'};
function figOpening(){
  const a = P.Axes({w:520, h:330, xr:[0,4*Math.PI], yr:[-1.25,1.25], grid:false, chrome:NAVY,
    xlabel:'\\alpha', xpi:Math.PI, yticksOverride:[-1,0,1], pad:{l:40,r:26,t:24,b:40}});
  // the point on the sphere: back after one full turn
  a.curve(t=>Math.cos(t), {color:'#82C27B', width:2.2, n:900, anim:{delay:.4}});
  // the |0> amplitude: back only after two full turns
  a.curve(t=>Math.cos(t/2), {color:'#4FBECE', width:2.4, n:900, anim:{delay:0, sweep:'#D9F3F7'}});
  a.note(2*Math.PI, -1.15, '\\langle 0|\\psi\\rangle=\\cos\\tfrac{\\alpha}{2}', {fs:15, color:'#4FBECE', anchor:'middle', tex:true});
  a.note(2*Math.PI, 1.12, 'r_{z}=\\cos\\alpha', {fs:15, color:'#82C27B', anchor:'middle', tex:true});
  return a.svg();
}

/* ---- the frame every sphere and every disc in this chapter is drawn in ----
   440 px over an x span of 5.50 and 216 px over a y span of 2.70: both exactly
   80 px to the unit, so the great circle in the plane of the page is a genuine
   circle and every angle read inside that plane is the true angle.

   The frame is far wider than the ball needs, and that is deliberate. A square
   figure fills its whole column and squeezes the text beside it; three scenes
   of chapter 3 fell below the layout floor for exactly that reason. The ball
   sits at the left of the frame and the space to its right is empty. */
/* In the lecture view every name is 1.36 times larger, and the margin notes
   to the right of the ball would run past the frame, so the frame gains 0.8
   of a unit on the right, at the same 80 px to the unit. */
const sph = () => { const xw = P.labelScale()>1 ? 0.8 : 0;
  return P.Axes({w:492+80*xw,h:268,xr:[-1.85,3.65+xw],yr:[-1.35,1.35],
  pad:{l:26,r:26,t:26,b:26}, xticksOverride:[], yticksOverride:[],
  grid:false, zeroAxes:false, arrows:false}); };

/* A flat disc for a view down the z axis, in the same frame and at the same
   80 px to the unit, so the circle is round there as well. */
function disc(a){
  const r=[]; for(let i=0;i<=220;i++){ const s=2*Math.PI*i/220;
    r.push([Math.cos(s),Math.sin(s)]); }
  a.poly(r,{color:C.grid,width:1.6});
  a.poly([[-1.24,0],[1.24,0]],{color:C.rule,width:1.1});
  a.poly([[0,-1.24],[0,1.24]],{color:C.rule,width:1.1});
  return a;
}

/* The sphere, the two angles, and one state on it. */
function figSphere(){
  const a = sph();
  rim(a); equator(a); axes3(a,1.22);
  const th = 60*D2R, ph = 135*D2R;
  const v = [Math.sin(th)*Math.cos(ph), Math.sin(th)*Math.sin(ph), Math.cos(th)];
  /* the meridian the state sits on, from the north pole down through it */
  const mer=[]; for(let i=0;i<=120;i++){ const s=Math.PI*i/120;
    mer.push(pj(Math.sin(s)*Math.cos(ph), Math.sin(s)*Math.sin(ph), Math.cos(s))); }
  a.poly(mer,{color:C.dec.mid,width:1.4});
  const q = arm(a, v, C.in);
  /* the polar angle, drawn as an arc from the axis to the arm */
  const arc=[]; for(let i=0;i<=40;i++){ const s=th*i/40;
    arc.push(pj(0.34*Math.sin(s)*Math.cos(ph), 0.34*Math.sin(s)*Math.sin(ph), 0.34*Math.cos(s))); }
  a.poly(arc,{color:C.h,width:1.8});
  a.note(0.12,0.44,'\\theta',{fs:14,color:C.h,tex:true});
  /* the azimuth, drawn in the equatorial plane */
  const az=[]; for(let i=0;i<=40;i++){ const t=ph*i/40; az.push(pj(0.46*Math.cos(t),0.46*Math.sin(t),0)); }
  a.poly(az,{color:C.mid,width:1.8});
  a.note(0.32,0.16,'\\varphi',{fs:14,color:C.mid,tex:true});
  /* Every name sits outside the rim except the two angles, which are the only
     things drawn near the centre. */
  a.note(0,1.28,'|0\\rangle',{fs:13.5,color:C.ink,anchor:'middle',tex:true});
  a.note(0,-1.28,'|1\\rangle',{fs:13.5,color:C.ink,anchor:'middle',dy:14,tex:true});
  a.note(1.30,0,'x',{fs:13,color:C.muted,dy:20,tex:true});
  /* The vertical axis is named just clear of the rim on the left, where the
     meridian and the state arm never reach. Naming it out at the far left,
     level with the centre, would put it on the -x arm instead. */
  a.note(-0.16,1.04,'z',{fs:13,color:C.muted,anchor:'end',tex:true});
  const yq = pj(0,1.32,0);
  a.note(yq[0],yq[1],'y',{fs:13,color:C.muted,dx:8,dy:4,tex:true});
  a.note(q[0],q[1],'|\\psi(\\theta,\\varphi)\\rangle',{fs:13.5,color:C.in,dx:-10,dy:-10,anchor:'end',tex:true});
  return a.svg();
}

/* The six states a first course keeps returning to, on one sphere. */
function figCardinal(){
  const a = sph();
  rim(a); equator(a); axes3(a,1.22);
  const six = [
    [[0,0,1],  '|0\\rangle',    C.in,   0,-26,'middle'],
    [[0,0,-1], '|1\\rangle',    C.in,   0, 34,'middle'],
    [[1,0,0],  '|{+}\\rangle',  C.out, 12, 20,'start'],
    [[-1,0,0], '|{-}\\rangle',  C.out,-12, 20,'end'],
    [[0,1,0],  '|{+}i\\rangle', C.mid, 14,-8,'start'],
    [[0,-1,0], '|{-}i\\rangle', C.mid,-14, 12,'end']
  ];
  six.forEach(([v,l,col,dx,dy,an])=>{
    const q = pj(v[0],v[1],v[2]);
    a.poly([[0,0],q],{color:col,width:1.8});
    a.point(q[0],q[1],{color:col,r:6});
    a.note(q[0],q[1],l,{fs:13.5,color:col,dx,dy:dy>0?dy*LS():dy,anchor:an,tex:true});
  });
  a.note(1.80,0.70,'\\pm\\hat{z}: \\text{ the }Z\\text{ basis}',{fs:12.5,color:C.in,tex:true});
  a.note(1.80,0.30,'\\pm\\hat{x}: \\text{ the }X\\text{ basis}',{fs:12.5,color:C.out,tex:true});
  a.note(1.80,-0.10,'\\pm\\hat{y}: \\text{ the }Y\\text{ basis}',{fs:12.5,color:C.mid,tex:true});
  return a.svg();
}

/* Two states at an angle on the sphere, and the probability of telling them
   apart. The half angle is the whole content: the overlap is one at zero, one
   half at a right angle, and zero only at the far side. */
function figHalf(){
  const a = P.Axes({w:560,h:250,xr:[0,180],yr:[0,1.12],
    xlabel:'\\Theta\\,(\\text{degrees})', ylabel:'|\\langle\\chi|\\psi\\rangle|^{2}',
    pad:{l:66,r:24,t:30,b:46}, xtarget:4, ytarget:4});
  a.curve(d => Math.cos(d*D2R/2)**2, {color:C.in, width:2.4});
  a.hline(0.5,{color:C.rule,width:1.2,dash:'4 4'});
  a.point(90,0.5,{color:C.h,r:6});
  /* Past 100 degrees the curve is below 0.42, so the upper-right corner is
     empty and both names go there. */
  a.note(100,0.62,'\\text{a right angle: a coin}',{fs:12,color:C.h,tex:true});
  a.point(180,0,{color:C.out,r:6});
  a.note(178,0,'\\text{opposite}',{fs:12.5,color:C.out,dx:-6,dy:-26,anchor:'end',tex:true});
  return a.svg();
}

/* Global against relative phase, seen from above the north pole. The global
   phase leaves the point where it was; the relative phase turns it. */
function figGlobal(){
  const a = disc(sph());
  a.poly([[0,0],[1,0]],{color:C.in,width:2.6});
  a.point(1,0,{color:C.in,r:7});
  const f = 70*D2R;
  a.poly([[0,0],[Math.cos(f),Math.sin(f)]],{color:C.out,width:2.6});
  a.point(Math.cos(f),Math.sin(f),{color:C.out,r:7});
  const arc=[]; for(let i=0;i<=40;i++){ const t=f*i/40; arc.push([0.42*Math.cos(t),0.42*Math.sin(t)]); }
  a.poly(arc,{color:C.h,width:1.8});
  a.note(0.52,0.16,'\\varphi',{fs:14,color:C.h,tex:true});
  a.note(1.32,0,'x',{fs:13,color:C.muted,dy:20,tex:true});
  a.note(0,1.30,'y',{fs:13,color:C.muted,anchor:'middle',tex:true});
  a.note(1.55,0.86,'|\\psi\\rangle \\text{ and } e^{i\\gamma}|\\psi\\rangle',{fs:13,color:C.in,tex:true});
  a.note(1.55,0.46,'\\text{one point, every } \\gamma',{fs:12.5,color:C.in,tex:true});
  a.note(1.55,-0.06,'\\text{turned by } \\varphi',{fs:13,color:C.out,tex:true});
  a.note(1.55,-0.46,'\\text{a different state}',{fs:12.5,color:C.out,tex:true});
  return a.svg();
}

/* The double cover: the amplitude a rotation about z leaves behind, against
   the turn. It reaches minus one at a full turn of the vector and only returns
   at two of them. */
function figCover(){
  const a = P.Axes({w:560,h:250,xr:[0,4],yr:[-1.25,1.25],
    xlabel:'\\alpha/\\pi', ylabel:'\\operatorname{Re}\\,\\langle0|R_{z}(\\alpha)|0\\rangle',
    pad:{l:78,r:24,t:30,b:46}, xtarget:4, ytarget:4});
  a.curve(u => Math.cos(Math.PI*u/2), {color:C.mid, width:2.4});
  a.point(2,-1,{color:C.h,r:6});
  a.note(2,-1,'\\text{a full turn gives } -I',{fs:12.5,color:C.h,dx:10*LS(),dy:18*LS(),tex:true});
  a.point(4,1,{color:C.out,r:6});
  a.note(3.92,1,'\\text{two turns give } I',{fs:12.5,color:C.out,dy:-10,anchor:'end',tex:true});
  return a.svg();
}

/* A rotation about a tilted axis: the axis, the vector, and the circle the
   vector is carried around. */
function figRot(){
  const a = sph();
  rim(a); axes3(a,1.20);
  const b = 35*D2R;
  const n = [Math.sin(b),0,Math.cos(b)];
  const e1 = [Math.cos(b),0,-Math.sin(b)], e2 = [0,1,0];
  const nq = pj(1.32*n[0],1.32*n[1],1.32*n[2]);
  a.poly([[0,0],nq],{color:C.h,width:2.4});
  a.note(nq[0],nq[1],'\\mathbf{n}',{fs:14,color:C.h,dx:6,dy:-6,tex:true});
  const r = [1,0,0];
  const dot = r[0]*n[0]+r[1]*n[1]+r[2]*n[2];
  const sin = Math.sqrt(Math.max(0,1-dot*dot));
  const at = s => [0,1,2].map(k => dot*n[k] + sin*(Math.cos(s)*e1[k] + Math.sin(s)*e2[k]));
  const orb=[]; for(let i=0;i<=200;i++){ const s=2*Math.PI*i/200;
    const p=at(s); orb.push(pj(p[0],p[1],p[2])); }
  /* The orbit is the claim of the figure, so it is drawn in the amber of
     its own axis rather than in the low-opacity fill tone. */
  a.poly(orb,{color:C.h,width:1.5,dash:'5 4'});
  arm(a, r, C.in);
  const rp = at(120*D2R);
  const q2 = pj(rp[0],rp[1],rp[2]);
  arm(a, rp, C.out);
  a.note(1.02,0,'\\mathbf{r}',{fs:14,color:C.in,dx:8,dy:20,tex:true});
  a.note(q2[0],q2[1],'\\mathbf{r}^{\\prime}',{fs:14,color:C.out,dx:8,dy:-6,tex:true});
  a.note(1.75,0.60,'\\text{the vector is carried}',{fs:12.5,color:C.muted,tex:true});
  a.note(1.75,0.20,'\\text{round the axis by } \\alpha',{fs:12.5,color:C.muted,tex:true});
  a.note(1.75,-0.26,'\\text{its length cannot change}',{fs:12.5,color:C.muted,tex:true});
  return a.svg();
}

/* What the three Pauli gates do, as half turns about the three axes. */
function figPauli(){
  const a = sph();
  rim(a); equator(a); axes3(a,1.22);
  /* Z is the half turn about z: it fixes the poles and swaps |+> and |->. */
  a.poly([[0,0],[1,0]],{color:C.out,width:2.4});
  a.point(1,0,{color:C.out,r:6});
  a.poly([[0,0],[-1,0]],{color:C.out,width:2.4,dash:'5 4'});
  a.point(-1,0,{color:C.out,r:6});
  a.note(1,0,'|{+}\\rangle',{fs:13,color:C.out,dx:8*LS(),dy:22*LS(),tex:true});
  a.note(-1,0,'|{-}\\rangle',{fs:13,color:C.out,dx:-8*LS(),dy:22*LS(),anchor:'end',tex:true});
  /* X is the half turn about x: it fixes |+> and |-> and swaps the poles. */
  a.poly([[0,0],[0,1]],{color:C.in,width:2.4});
  a.point(0,1,{color:C.in,r:6});
  a.poly([[0,0],[0,-1]],{color:C.in,width:2.4,dash:'5 4'});
  a.point(0,-1,{color:C.in,r:6});
  a.note(0,1.28,'|0\\rangle',{fs:13,color:C.in,anchor:'middle',tex:true});
  a.note(0,-1.28,'|1\\rangle',{fs:13,color:C.in,anchor:'middle',dy:14,tex:true});
  /* Each line is in the colour of the pair it names, not of the axis, because
     the colour on the page marks the two states that move. */
  a.note(1.75,0.66,'X\\text{ turns about }x\\text{: it swaps}',{fs:12.5,color:C.in,tex:true});
  a.note(1.75,0.26,'|0\\rangle \\leftrightarrow |1\\rangle',{fs:12.5,color:C.in,tex:true});
  a.note(1.75,-0.22,'Z\\text{ turns about }z\\text{: it swaps}',{fs:12.5,color:C.out,tex:true});
  a.note(1.75,-0.62,'|{+}\\rangle \\leftrightarrow |{-}\\rangle',{fs:12.5,color:C.out,tex:true});
  return a.svg();
}

/* The Hadamard as a half turn about the diagonal axis. The axis really is at
   45 degrees, which is only true because the frame is isotropic. */
function figHad(){
  const a = sph();
  rim(a); axes3(a,1.20);
  a.poly([[-1.30*R2,-1.30*R2],[1.30*R2,1.30*R2]],{color:C.h,width:2.4});
  a.note(1.30*R2,1.30*R2,'\\frac{\\hat{x}+\\hat{z}}{\\sqrt2}',{fs:13,color:C.h,dx:6,dy:-4,tex:true});
  a.poly([[0,0],[0,1]],{color:C.in,width:2.6});
  a.point(0,1,{color:C.in,r:6});
  a.note(0,1.28,'|0\\rangle',{fs:13,color:C.in,anchor:'middle',tex:true});
  a.poly([[0,0],[1,0]],{color:C.out,width:2.6});
  a.point(1,0,{color:C.out,r:6});
  a.note(1,0,'|{+}\\rangle',{fs:13,color:C.out,dx:8*LS(),dy:24*LS(),tex:true});
  /* the real orbit of z under the half turn, through (1/2, -1/sqrt2, 1/2):
     it leaves the page plane */
  const sw=[]; for(let i=0;i<=60;i++){ const t=Math.PI*i/60;
    sw.push(pj((1-Math.cos(t))/2,-Math.sin(t)*R2,(1+Math.cos(t))/2)); }
  a.poly(sw,{color:C.mid,width:1.6,dash:'3 4'});
  a.note(1.80,0.44,'\\text{a half turn about}',{fs:12.5,color:C.muted,tex:true});
  a.note(1.80,0.04,'\\text{the diagonal exchanges}',{fs:12.5,color:C.muted,tex:true});
  a.note(1.80,-0.36,'x \\text{ and } z',{fs:12.5,color:C.muted,tex:true});
  return a.svg();
}

/* The phase gates, seen from above: each is a turn about z by its own angle. */
function figPhaseGate(){
  const a = disc(sph());
  const put = (deg, lab, col, dx, dy, an) => {
    const t = deg*D2R, x = Math.cos(t), y = Math.sin(t);
    a.poly([[0,0],[x,y]],{color:col,width:2.4});
    a.point(x,y,{color:col,r:6});
    a.note(x,y,lab,{fs:13,color:col,dx,dy:dy*LS(),anchor:an,tex:true});
  };
  put(0,   '|{+}\\rangle',    C.in,  10, 24,'start');
  put(45,  'T|{+}\\rangle',   C.mid, 10, -6,'start');
  put(90,  'S|{+}\\rangle',   C.out,  0,-12,'middle');
  put(180, 'Z|{+}\\rangle',   C.out,-10, 24,'end');
  a.note(1.32,0,'x',{fs:13,color:C.muted,dy:-10,tex:true});
  a.note(1.90,-0.50,'\\text{every phase gate is a}',{fs:12.5,color:C.muted,tex:true});
  a.note(1.90,-0.90,'\\text{turn about } z',{fs:12.5,color:C.muted,tex:true});
  return a.svg();
}

/* A box diagram has no axes to stretch, so when a slide grows its figure into
   the spare height of the column, the diagram keeps its size and is centred in
   the taller frame. Chapter 3's helper, extended for circuits: a wire here is
   drawn with absolute commands (`M60,50 H250`, `M180,52 V120`), so every
   absolute y in a path moves by the same amount, and not only the first point.
   The lowercase commands are relative and need nothing. */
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

/* A circuit runs left to right and its matrices multiply right to left. The
   whole figure exists to put those two orders side by side. Drawn 560 px wide,
   because a 760 px box diagram prints its labels too small in the narrow
   column of a slide. */
function figTime(){
  return growBlocks({w:560,h:196,items:[
    {t:'line',d:'M40,74 H520',color:C.rule},
    {t:'box',x:110,y:50,w:70,h:48,label:'U_{1}',tex:true,fs:16,color:C.in},
    {t:'box',x:245,y:50,w:70,h:48,label:'U_{2}',tex:true,fs:16,color:C.h},
    {t:'box',x:380,y:50,w:70,h:48,label:'U_{3}',tex:true,fs:16,color:C.out},
    {t:'text',x:40,y:30,anchor:'start',label:'time runs this way',fs:13},
    {t:'arrow',x1:200,y1:26,x2:320,y2:26},
    {t:'text',x:280,y:144,label:'|\\psi_{\\text{out}}\\rangle = U_{3}\\,U_{2}\\,U_{1}\\,|\\psi_{\\text{in}}\\rangle',tex:true,fs:19},
    {t:'text',x:280,y:182,label:'the gate written last is applied first',fs:13}
  ]});
}

/* Any one-qubit gate as three turns: spin, tilt, spin. */
function figEuler(){
  return growBlocks({w:580,h:176,items:[
    {t:'box',x:10,y:40,w:110,h:54,label:'R_{z}(\\lambda)',tex:true,fs:16,color:C.in},
    {t:'arrow',x1:120,y1:67,x2:150,y2:67},
    {t:'box',x:150,y:40,w:110,h:54,label:'R_{y}(\\theta)',tex:true,fs:16,color:C.h},
    {t:'arrow',x1:260,y1:67,x2:290,y2:67},
    {t:'box',x:290,y:40,w:110,h:54,label:'R_{z}(\\phi)',tex:true,fs:16,color:C.in},
    {t:'arrow',x1:400,y1:67,x2:430,y2:67},
    {t:'box',x:430,y:40,w:140,h:54,label:'e^{i\\alpha}',tex:true,fs:16,color:C.mid},
    {t:'text',x:65,y:122,label:'spin',fs:13},
    {t:'text',x:205,y:122,label:'tilt',fs:13},
    {t:'text',x:345,y:122,label:'spin again',fs:13},
    {t:'text',x:500,y:122,label:'unobservable',fs:13},
    {t:'text',x:290,y:162,label:'three angles fix the rotation; the fourth number is a phase',fs:12.5}
  ]});
}

/* The one-qubit gate a compiler actually calibrates, with each entry named. */
function figU(){
  return growBlocks({w:560,h:232,items:[
    {t:'box',x:110,y:44,w:170,h:66,label:'\\cos\\frac{\\theta}{2}',tex:true,fs:17,color:C.in},
    {t:'box',x:280,y:44,w:170,h:66,label:'-e^{i\\lambda}\\sin\\frac{\\theta}{2}',tex:true,fs:17,color:C.mid},
    {t:'box',x:110,y:110,w:170,h:66,label:'e^{i\\phi}\\sin\\frac{\\theta}{2}',tex:true,fs:17,color:C.mid},
    {t:'box',x:280,y:110,w:170,h:66,label:'e^{i(\\phi+\\lambda)}\\cos\\frac{\\theta}{2}',tex:true,fs:17,color:C.in},
    {t:'text',x:195,y:34,label:'|0\\rangle',tex:true,fs:14},
    {t:'text',x:365,y:34,label:'|1\\rangle',tex:true,fs:14},
    {t:'text',x:100,y:82,anchor:'end',label:'\\langle 0|',tex:true,fs:14},
    {t:'text',x:100,y:148,anchor:'end',label:'\\langle 1|',tex:true,fs:14},
    {t:'text',x:280,y:212,label:'one tilt angle and two phases fill the four entries',fs:13}
  ]});
}

/* Why a classical gate cannot be run backwards, and what fixes it. */
function figRev(){
  return growBlocks({w:560,h:180,items:[
    {t:'box',x:50,y:40,w:120,h:64,label:'\\mathrm{AND}',tex:true,fs:16,color:C.err},
    {t:'text',x:40,y:62,anchor:'end',label:'a',tex:true,fs:15},
    {t:'text',x:40,y:94,anchor:'end',label:'b',tex:true,fs:15},
    {t:'arrow',x1:170,y1:72,x2:214,y2:72},
    {t:'text',x:224,y:77,anchor:'start',label:'ab',tex:true,fs:15},
    {t:'text',x:110,y:136,label:'four inputs, two outputs',fs:13},
    {t:'text',x:110,y:162,label:'two inputs are erased',fs:13,color:C.err},
    {t:'box',x:340,y:40,w:120,h:64,label:'\\mathrm{CNOT}',tex:true,fs:16,color:C.out},
    {t:'text',x:330,y:62,anchor:'end',label:'a',tex:true,fs:15},
    {t:'text',x:330,y:94,anchor:'end',label:'b',tex:true,fs:15},
    {t:'arrow',x1:460,y1:58,x2:494,y2:58},
    {t:'arrow',x1:460,y1:88,x2:494,y2:88},
    {t:'text',x:502,y:63,anchor:'start',label:'a',tex:true,fs:15},
    {t:'text',x:502,y:93,anchor:'start',label:'a\\oplus b',tex:true,fs:15},
    {t:'text',x:400,y:136,label:'four inputs, four outputs',fs:13},
    {t:'text',x:400,y:162,label:'a relabelling, so it undoes itself',fs:13,color:C.out}
  ]});
}

/* Computing into an ancilla, copying the answer out, and running the work
   backwards so nothing is left entangled. */
function figUncompute(){
  return growBlocks({w:560,h:196,items:[
    {t:'line',d:'M40,46 H540',color:C.rule},
    {t:'line',d:'M40,92 H540',color:C.rule},
    {t:'line',d:'M40,138 H540',color:C.rule},
    {t:'text',x:30,y:51,anchor:'end',label:'x',tex:true,fs:15},
    {t:'text',x:30,y:97,anchor:'end',label:'0',tex:true,fs:15},
    {t:'text',x:30,y:143,anchor:'end',label:'y',tex:true,fs:15},
    {t:'box',x:80,y:28,w:100,h:82,label:'V_{f}',tex:true,fs:16,color:C.h},
    {t:'box',x:240,y:74,w:100,h:82,label:'\\mathrm{copy}',tex:true,fs:15,color:C.mid},
    {t:'box',x:400,y:28,w:100,h:82,label:'V_{f}^{\\dagger}',tex:true,fs:16,color:C.h},
    {t:'text',x:130,y:184,label:'compute',fs:13},
    {t:'text',x:290,y:184,label:'copy out',fs:13},
    {t:'text',x:450,y:184,label:'uncompute',fs:13}
  ]});
}

/* Two qubits: which entry belongs to which pair of bits, and what a gate on
   one of them alone looks like. */
function figOrder(){
  const rows = [['|00\\rangle','c_{0}'],['|01\\rangle','c_{1}'],
                ['|10\\rangle','c_{2}'],['|11\\rangle','c_{3}']];
  /* In the lecture view the names are 1.36 times larger, so the boxes, the
     gap above them and the rows on the right open out with them. */
  const k = P.labelScale(), bh = 38 + 30*(k-1), pitch = bh + 6, top = 30 + 24*(k-1);
  const mid = top + (3*pitch + bh)/2, ry = y => mid + (y - 109)*k;
  const items = [];
  rows.forEach(([lab,c],i)=>{
    const y = top + i*pitch;
    items.push({t:'text',x:90,y:y+bh/2+9,anchor:'end',label:lab,tex:true,fs:15});
    items.push({t:'box',x:104,y:y,w:86,h:bh,label:c,tex:true,fs:15,
      color:i===2?C.out:C.mid});
  });
  const bot = top + 3*pitch + bh;
  items.push({t:'text',x:147,y:top-10,label:'x = 2q_{1}+q_{0}',tex:true,fs:14});
  items.push({t:'text',x:390,y:ry(52),label:'\\left(I\\otimes X\\right)|10\\rangle = |11\\rangle',tex:true,fs:16});
  items.push({t:'text',x:390,y:ry(82),label:'acts on the right qubit',fs:13});
  items.push({t:'text',x:390,y:ry(136),label:'\\left(X\\otimes I\\right)|10\\rangle = |00\\rangle',tex:true,fs:16});
  items.push({t:'text',x:390,y:ry(166),label:'acts on the left qubit',fs:13});
  items.push({t:'text',x:280,y:bot+28*k,label:'same gate, two different states',fs:13,color:C.err});
  return growBlocks({w:560,h:Math.round(bot+44*k),items});
}

/* The controlled-NOT: the circuit symbol, and the permutation it performs. */
function figCnot(){
  const items = [
    {t:'line',d:'M50,56 H230',color:C.rule},
    {t:'line',d:'M50,124 H230',color:C.rule},
    {t:'line',d:'M140,56 V124',color:C.h},
    {t:'text',x:40,y:61,anchor:'end',label:'q_{0}',tex:true,fs:15},
    {t:'text',x:40,y:129,anchor:'end',label:'q_{1}',tex:true,fs:15},
    {t:'text',x:140,y:176,label:'the filled dot is the control',fs:13}
  ];
  const maps = [['|00\\rangle','|00\\rangle'],['|01\\rangle','|11\\rangle'],
                ['|10\\rangle','|10\\rangle'],['|11\\rangle','|01\\rangle']];
  maps.forEach(([a,b],i)=>{
    const y = 44 + i*42;
    items.push({t:'text',x:380,y,anchor:'end',label:a,tex:true,fs:15});
    items.push({t:'arrow',x1:392,y1:y-5,x2:446,y2:y-5});
    items.push({t:'text',x:458,y,anchor:'start',label:b,tex:true,fs:15});
  });
  items.push({t:'text',x:280,y:218,label:'the left digit flips exactly when the right one is one',fs:13});
  return growBlocks({w:560,h:234,items:items.concat([
    {t:'dot',x:140,y:56,r:7,color:C.h},
    {t:'line',d:'M126,124 a14,14 0 1,0 28,0 a14,14 0 1,0 -28,0',color:C.h},
    {t:'line',d:'M140,110 V138',color:C.h},
    {t:'line',d:'M126,124 H154',color:C.h}
  ])});
}

/* The controlled-Z, and the one identity that turns it into a CNOT. */
function figCz(){
  return growBlocks({w:560,h:200,items:[
    {t:'line',d:'M40,50 H200',color:C.rule},
    {t:'line',d:'M40,112 H200',color:C.rule},
    {t:'line',d:'M120,50 V112',color:C.h},
    {t:'dot',x:120,y:50,r:7,color:C.h},
    {t:'dot',x:120,y:112,r:7,color:C.h},
    {t:'text',x:120,y:152,label:'two dots, no target',fs:13},
    {t:'text',x:385,y:58,label:'\\mathrm{CZ} = \\operatorname{diag}(1,1,1,-1)',tex:true,fs:16},
    {t:'text',x:385,y:112,label:'= (H\\otimes I)\\,\\mathrm{CNOT}_{0\\to 1}\\,(H\\otimes I)',tex:true,fs:15},
    {t:'text',x:385,y:152,label:'a Hadamard on each side of the target',fs:13},
    {t:'text',x:280,y:188,label:'exchanging the two wires changes nothing',fs:13}
  ]});
}

/* SWAP out of three CNOTs, with the alternating control. */
function figSwap(){
  const wire = y => ({t:'line',d:`M50,${y} H500`,color:C.rule});
  const dot = (x,y) => ({t:'dot',x,y,r:7,color:C.h});
  const targ = (x,y) => ([{t:'line',d:`M${x-14},${y} a14,14 0 1,0 28,0 a14,14 0 1,0 -28,0`,color:C.h},
                          {t:'line',d:`M${x},${y-14} V${y+14}`,color:C.h},
                          {t:'line',d:`M${x-14},${y} H${x+14}`,color:C.h}]);
  const link = (x) => ({t:'line',d:`M${x},50 V120`,color:C.h});
  return growBlocks({w:560,h:180,items:[wire(50),wire(120),
    link(150),dot(150,50),...targ(150,120),
    link(275),dot(275,120),...targ(275,50),
    link(400),dot(400,50),...targ(400,120),
    {t:'text',x:40,y:55,anchor:'end',label:'q_{0}',tex:true,fs:15},
    {t:'text',x:40,y:125,anchor:'end',label:'q_{1}',tex:true,fs:15},
    {t:'text',x:512,y:55,anchor:'start',label:'q_{1}',tex:true,fs:15},
    {t:'text',x:512,y:125,anchor:'start',label:'q_{0}',tex:true,fs:15},
    {t:'text',x:275,y:166,label:'the middle one runs the other way',fs:13}
  ]});
}

/* How much entanglement one CNOT makes, against the state it is handed. */
function figEntangle(){
  const h = l => (l<=0||l>=1) ? 0 : -l*Math.log2(l) - (1-l)*Math.log2(1-l);
  const a = P.Axes({w:560,h:250,xr:[0,180],yr:[0,1.14],
    xlabel:'\\theta\\,(\\text{degrees})', ylabel:'S(\\rho_{A})\\,(\\text{bits})',
    pad:{l:74,r:24,t:30,b:46}, xtarget:4, ytarget:4});
  a.curve(d => h(Math.cos(d*D2R/2)**2), {color:C.in, width:2.4});
  a.point(0,0,{color:C.out,r:6});
  a.point(180,0,{color:C.out,r:6});
  a.point(90,1,{color:C.h,r:6});
  a.note(90,1,'\\text{one ebit}',{fs:12.5,color:C.h,anchor:'middle',dy:-12*LS(),tex:true});
  /* The curve is below 0.36 for every angle under 30 degrees, so the strip
     the name sits in is empty. */
  a.note(6,0.56,'\\text{a product}',{fs:12,color:C.out,tex:true});
  return a.svg();
}

/* What a universal set is, and what the word does not promise. Two rows, one
   claim each, so every arrow points right. */
function figUniv(){
  return growBlocks({w:560,h:210,items:[
    {t:'box',x:20,y:30,w:250,h:58,label:'\\text{one-qubit gates} + \\mathrm{CNOT}',tex:true,fs:15,color:C.in},
    {t:'arrow',x1:270,y1:59,x2:320,y2:59},
    {t:'box',x:320,y:30,w:220,h:58,label:'\\text{every unitary, exactly}',tex:true,fs:15,color:C.out},
    {t:'box',x:20,y:116,w:250,h:58,label:'H,\\;S,\\;T,\\;\\mathrm{CNOT}',tex:true,fs:15,color:C.mid},
    {t:'arrow',x1:270,y1:145,x2:320,y2:145},
    {t:'box',x:320,y:116,w:220,h:58,label:'\\text{every unitary, to }\\varepsilon',tex:true,fs:15,color:C.out},
    {t:'text',x:280,y:200,label:'a finite set buys accuracy with length',fs:13}
  ]});
}

/* The chapter as one ladder: a point, a rotation, a sequence, a pair. */
function figLadder(){
  return P.blocks({w:760,h:190,items:[
    {t:'box',x:20,y:44,w:150,h:60,label:'\\text{a point}',tex:true,fs:14,color:C.in},
    {t:'arrow',x1:170,y1:74,x2:216,y2:74},
    {t:'box',x:216,y:44,w:150,h:60,label:'\\text{a rotation}',tex:true,fs:14,color:C.h},
    {t:'arrow',x1:366,y1:74,x2:412,y2:74},
    {t:'box',x:412,y:44,w:150,h:60,label:'\\text{a sequence}',tex:true,fs:14,color:C.mid},
    {t:'arrow',x1:562,y1:74,x2:608,y2:74},
    {t:'box',x:608,y:44,w:132,h:60,label:'\\text{a pair}',tex:true,fs:14,color:C.out},
    {t:'text',x:95,y:130,label:'one qubit, drawn',fs:12},
    {t:'text',x:291,y:130,label:'one gate, as a motion',fs:12},
    {t:'text',x:487,y:130,label:'many gates, in order',fs:12},
    {t:'text',x:674,y:130,label:'and the entangling gate',fs:12},
    {t:'text',x:380,y:168,label:'each step is the one before it, applied to one more thing',fs:12}
  ]});
}

/* Small sketches for the projects cards. The projects page is always navy
   (dark:true), so they are drawn in the dark-page signal tints, the same
   fixed hex values the reference course's summary glyphs use rather than the
   light-theme CSS custom properties, which this inline SVG cannot read. */
const PG = (() => {
  const sv = b => `<svg viewBox="0 0 92 44">${b}</svg>`;
  const ln = (d,c,w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w||2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const AX='rgba(239,231,216,.30)', CY='#4FBECE', GR='#82C27B', RD='#E8785F', VI='#AC99DC', AM='#E5B255';
  return {
    /* a dashed path curling on a small circle rim: the Bloch path */
    path: sv(`<circle cx="46" cy="22" r="18" fill="none" stroke="${AX}" stroke-width="1.4"/>`
             +ln('M46 22 L34 10',CY,1.6)+`<circle cx="34" cy="10" r="2.6" fill="${CY}"/>`
             +ln('M34 10 Q26 22 40 34',AM,1.6)+`<circle cx="40" cy="34" r="2.6" fill="${AM}"/>`
             +ln('M40 34 L58 30',GR,1.6)+`<circle cx="58" cy="30" r="2.8" fill="${GR}"/>`),
    /* two dots joined by an arc, rising and falling: entanglement against tilt */
    ent: sv(ln('M2 34 H90',AX,1)+ln('M2 32 Q24 6 46 6 T90 32',GR,1.8)
           +`<circle cx="46" cy="6" r="3" fill="${AM}"/>`+ln('M46 6 V34',AM,1.2)),
    /* two boxes, one gate applied to each, landing on different results */
    order: sv(ln('M4 10 H28 V22 H4 Z',CY,1.6)+ln('M4 26 H28 V38 H4 Z',CY,1.6)
             +ln('M32 16 H46',AX,1.4)+ln('M32 32 H46',AX,1.4)
             +ln('M50 10 H74 V22 H50 Z',GR,1.6)+ln('M50 26 H74 V38 H50 Z',RD,1.6)),
    /* a short and a long word, with the long one closer to a target ring */
    univ: sv(`<circle cx="70" cy="22" r="6" fill="none" stroke="${AM}" stroke-width="1.6"/>`
             +ln('M4 34 L20 34',VI,2)+`<circle cx="20" cy="34" r="2.4" fill="${VI}"/>`
             +ln('M4 12 Q30 6 50 14 T70 22',CY,1.8)+`<circle cx="70" cy="22" r="2.6" fill="${CY}"/>`)
  };
})();

/* ---- "Around Us" galleries, one per photographed section. Adapted from the
   reference course's realGallery (signals-and-systems/build/src/82_scenes_m1.js):
   a c-8-4 slide, a grid of framed schematic figures on the left, the photo on
   the right, then one or two notes revealed step by step. Every figure below
   computes its curve or bars from the physics definition, never from a drawn
   mnemonic, and every number it or a note states is checked in
   verify/around_m4.py. */
function realGallery(cfg){
  return { id:cfg.id, module:'M4', nav:cfg.nav, title:cfg.title,
    objective:cfg.objective, keywords:cfg.keywords,
    budget:cfg.budget||'A gallery of two or three real-world figures and one photo.',
    slide:true, steps:cfg.notes.length-1, blocks:[
    {t:'eyebrow', text:cfg.eyebrow},
    {t:'title', text:cfg.title},
    {t:'cols', ratio:'c-8-4', fill:true, left:[
      {t:'grid', cols:2, gap:'18px 22px', items:cfg.figs.map(([svg,cap])=>
        [{t:'fig', frame:true, svg, caption:cap}])}
    ], right:[{t:'grid', cols:1, gap:'12px 14px', items:[
        [{t:'fig', svg:()=>`<img class="photo" src="${IMG[cfg.photo[0]]}" alt="${cfg.photo[1]}">`, caption:cfg.photo[2]}]
      ]}]
      .concat(cfg.notes.map((n,i)=>i ? {t:'reveal', at:i, items:[n]} : n))}
  ]};
}

/* 4.1 · a proton's spin precesses about the field at the Larmor frequency
   f = (gamma/2 pi) B; gamma/2 pi = 42.577 MHz/T is the accepted proton
   gyromagnetic ratio. Both figures are the one relation, read two ways: the
   frequency the field sets, and the period that frequency implies. */
function figLarmor(){
  const GAMMA = 42.577; // MHz/T, proton gyromagnetic ratio over 2 pi
  const a = P.Axes({w:270,h:230,xr:[0,8],yr:[0,350],pad:{l:46,r:14,t:16,b:38},
    xlabel:'B\\;(\\text{T})',ylabel:'f\\;(\\text{MHz})',xstep:2,ytarget:4});
  a.curve(B=>GAMMA*B,{color:C.in});
  [1.5,3.0,7.0].forEach(B=>{ a.point(B,GAMMA*B,{color:C.h}); });
  a.note(0.3,328,'3\\,\\text{T}\\to 128\\,\\text{MHz}',{tex:true,color:C.h,fs:12,anchor:'start'});
  return a.svg();
}
function figLarmorSignal(){
  const GAMMA = 42.577, B = 3.0, f = GAMMA*B; // MHz, so the period is in ns
  /* In the lecture view the name over the span is taller, so the frame
     reaches lower and the span with it, keeping the name off the troughs. */
  const yb = P.labelScale()>1 ? -2.0 : -1.7;
  const a = P.Axes({w:270,h:230,xr:[0,30],yr:[yb,1.25],pad:{l:38,r:14,t:16,b:38},
    xlabel:'t\\;(\\text{ns})',ylabel:'\\langle X\\rangle(t)',xstep:10,ytarget:3});
  a.curve(t=>Math.cos(2*Math.PI*f*t/1000),{color:C.in,n:900});
  /* the lecture view marks the third period, so the larger name stays clear of the y numbers */
  const s0 = P.labelScale()>1 ? 2*1000/f : 0;
  a.span(s0,s0+1000/f,yb+0.15,'T=7.83\\,\\text{ns}',{tex:true,fs:12});
  return a.svg();
}

/* 4.2 · a two-level ion driven by a resonant laser undergoes Rabi flopping,
   P(1) = sin^2(Omega t / 2). The pulse length sets the rotation angle: a pi
   pulse is an X gate, a pi/2 pulse is the 50/50 split Laboratory H2 studies.
   The second figure is the same drive read as a rotation angle theta = Omega t
   on the Bloch sphere, which is the fact the section is about. */
function figRabi(){
  const OMEGA = 2*Math.PI*0.1; // rad/us, a 100 kHz Rabi frequency
  const a = P.Axes({w:270,h:230,xr:[0,10],yr:[0,1.08],pad:{l:38,r:14,t:16,b:38},
    xlabel:'t\\;(\\mu\\text{s})',ylabel:'P(1)',xstep:2,ytarget:4});
  a.curve(t=>Math.sin(OMEGA*t/2)**2,{color:C.in,n:900});
  a.vline(2.5,{color:C.mid}); a.vline(5.0,{color:C.h});
  a.note(2.5,1.0,'\\pi/2',{tex:true,color:C.mid,fs:12});
  a.note(5.0,1.0,'\\pi',{tex:true,color:C.h,fs:12});
  return a.svg();
}
function figRabiAngle(){
  const OMEGA = 2*Math.PI*0.1; // rad/us
  const a = P.Axes({w:270,h:230,xr:[0,10],yr:[0,190],pad:{l:42,r:14,t:16,b:38},
    xlabel:'t\\;(\\mu\\text{s})',ylabel:'\\theta\\;(^{\\circ})',xstep:2,ytarget:4});
  a.curve(t=>(OMEGA*t)*180/Math.PI,{color:C.mid});
  a.hline(90,{color:C.mid,dash:'3 4'}); a.hline(180,{color:C.h,dash:'3 4'});
  a.note(7.6,90,'90^{\\circ}',{tex:true,color:C.mid,fs:12,dy:17*LS()});
  a.note(7.6,180,'180^{\\circ}',{tex:true,color:C.h,fs:12,dy:17*LS()});
  return a.svg();
}

/* 4.5 · a CNOT applied after a Hadamard turns |00> into a Bell state, and a
   chip's readout reports the two outcomes it keeps: 00 and 11, each half the
   shots, and never 01 or 10. The second bar chart is the same qubits with the
   Hadamard alone, before the entangling gate runs: every outcome is then
   equally likely, which is what shows the CNOT is what ties the two readouts
   together. Bars, not a curve, because the claim is about four discrete
   outcomes. */
function figChipBell(){
  const probs = [0.5,0,0,0.5]; // |00>,|01>,|10>,|11>, from H(q0) then CNOT(0->1)
  const a = P.Axes({w:270,h:230,xr:[-0.5,3.5],yr:[0,0.62],pad:{l:38,r:14,t:16,b:44},
    xlabel:'\\text{outcome}',ylabel:'\\text{probability}',ystep:0.2,
    xticksOverride:[0,1,2,3], xtickfmt:v=>['00','01','10','11'][v]||''});
  a.stem(probs.map((p,i)=>[i,p]),{color:C.out,r:0,width:15});
  return a.svg();
}
function figChipNoGate(){
  const probs = [0.5,0.5,0,0]; // |00>,|01>,|10>,|11>, from H(q0) alone
  const a = P.Axes({w:270,h:230,xr:[-0.5,3.5],yr:[0,0.62],pad:{l:38,r:14,t:16,b:44},
    xlabel:'\\text{outcome}',ylabel:'\\text{probability}',ystep:0.2,
    xticksOverride:[0,1,2,3], xtickfmt:v=>['00','01','10','11'][v]||''});
  a.stem(probs.map((p,i)=>[i,p]),{color:C.h,r:0,width:15});
  return a.svg();
}

const REAL_NMR = realGallery({ id:'m4-real-nmr', nav:'Spin Precession Around Us',
  title:'Spin Precession Around Us', eyebrow:'Module 4 · The Bloch sphere',
  objective:'Connect the Bloch-sphere picture to a spin precessing in a magnet.',
  keywords:'examples nmr mri magnet larmor precession frequency proton gyromagnetic bloch sphere',
  photo:['m4_nmr','A tall NMR spectrometer magnet in a chemistry laboratory','A proton inside this magnet precesses about its field, the way a Bloch vector turns about the axis a gate rotates it around.'],
  figs:[
    [()=>figLarmor(), '$f=(\\gamma/2\\pi)B$, with $\\gamma/2\\pi=42.577\\,\\text{MHz/T}$. A 3 T scanner drives protons near 128 MHz.'],
    [()=>figLarmorSignal(), 'At 3 T the precession period is $7.83\\,\\text{ns}$ — the sphere’s rotation, timed on a real spin.']
  ],
  notes:[
    {t:'note', kind:'def', head:'One rotation, one axis', html:'The magnet fixes the axis; the field strength fixes the rate. An NMR or MRI scanner reads the angle a real spin has turned through.'},
    {t:'note', kind:'warn', head:'The picture is for one spin', html:'A sample holds many spins together; a scanner reads their combined signal. This sphere is one qubit — a large ensemble is chapter 3’s density operator.'}
  ]});

const REAL_IONTRAP = realGallery({ id:'m4-real-iontrap', nav:'Laser-Driven Rotations Around Us',
  title:'Laser-Driven Rotations Around Us', eyebrow:'Module 4 · Single-qubit gates as rotations',
  objective:'Show a laser pulse implementing a rotation gate on a trapped-ion qubit.',
  keywords:'examples ion trap laser rabi oscillation pulse rotation angle gate x gate hadamard',
  photo:['m4_iontrap','A vacuum chamber with viewports and laser beams crossing at its centre','A trapped ion sits where the beams cross. A pulse of the right length turns its state exactly as a gate turns a point on the sphere.'],
  figs:[
    [()=>figRabi(), 'Rabi flopping: $P(1)=\\sin^{2}(\\Omega t/2)$ at $\\Omega/2\\pi=100\\,\\text{kHz}$. A $5\\,\\mu\\text{s}$ pulse is a full flip, an $X$ gate.'],
    [()=>figRabiAngle(), 'The same drive as a rotation angle $\\theta=\\Omega t$: a $2.5\\,\\mu\\text{s}$ pulse turns the state $90^{\\circ}$.']
  ],
  notes:[
    {t:'note', kind:'def', head:'A pulse is a rotation', html:'The laser sets the rotation axis; the pulse length sets the angle. Choosing a duration is choosing a point on $R_{\\mathbf n}(\\alpha)$.'},
    {t:'note', kind:'warn', head:'Halfway twice is not once', html:'A $\\pi/2$ pulse gives $P(1)=0.5$, a coin toss — but two of them in a row make one $\\pi$ pulse, $P(1)=1$, because amplitudes add before anything is read.'}
  ]});

const REAL_CHIP = realGallery({ id:'m4-real-chip', nav:'Entangling Gates Around Us',
  title:'Entangling Gates Around Us', eyebrow:'Module 4 · Two-qubit gates',
  objective:'Show a two-qubit gate on real hardware producing the correlated readout a CNOT predicts.',
  keywords:'examples superconducting chip qubit cnot bell state entanglement readout wire bonds',
  photo:['m4_chip','A superconducting chip in a gold sample holder with wire bonds','Each square is a qubit; the wires carry the pulses that drive one-qubit rotations and the two-qubit gate between neighbours.'],
  figs:[
    [()=>figChipBell(), 'A Hadamard, then a CNOT: the readout keeps only $00$ and $11$, half the shots each — a chip running the two gates that make a Bell pair.'],
    [()=>figChipNoGate(), 'The Hadamard alone, before the CNOT: $00$ and $01$ are equally likely, and $q_{1}$ is untouched at $0$. The entangling gate is what ties the two readouts together.']
  ],
  notes:[
    {t:'note', kind:'def', head:'A gate, not a wire', html:'The two qubits carry no signal between them at reading time. The correlation is set once, by the gate, before either is read.'},
    {t:'note', kind:'err', head:'Correlated is not communicating', html:'Reading $00$ or $11$ every time looks like the qubits are talking. Chapter 3’s no-signalling result says they are not: either qubit’s own readout statistics never change.'}
  ]});

const SC = [

/* ---------------------------------------------------------------- 4.0.1 -- */
{ id:'m4-open', module:'M4', nav:'Module 4 opening', title:'The Bloch Sphere and Quantum Gates',
  objective:'Say what the chapter turns into a picture, and what that picture is exact about.',
  keywords:'bloch sphere overview module 4 rotation gate picture geometry one qubit introduction',
  src:'L7 · pure qubit states and the Bloch sphere', dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · The Bloch sphere and quantum gates'},
  {t:'title', level:1, text:'The Bloch Sphere and Quantum Gates'},
  {t:'lede', text:'Three chapters of algebra have said what a qubit state is and what may be done to it. This chapter says the same things again as a drawing, and the drawing loses nothing: every pure state of one qubit is a point of a sphere, every mixed state a point inside it, and every gate a rotation.'},
  {t:'cols', ratio:'c-6-6', left:[
    {t:'raw', html:`<div style="margin-top:16px">
      <div style="font-family:var(--mono);font-size:12.5px;letter-spacing:.14em;color:var(--slate);margin-bottom:10px">THE ENTIRE MODULE, IN TWO LINES</div></div>`},
    {t:'eq', tex:'|\\psi\\rangle = \\cos\\tfrac{\\theta}{2}\\,|0\\rangle + e^{i\\varphi}\\sin\\tfrac{\\theta}{2}\\,|1\\rangle', label:'A state is a point'},
    {t:'eq', tex:'R_{\\mathbf{n}}(\\alpha) = e^{-i\\alpha\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma/2}', label:'A gate is a rotation'},
    {t:'note', kind:'ok', head:'Purpose of the picture', html:'<span style="color:var(--graphite)">Chapter 5 chooses gate sequences and chapter 6 makes amplitudes cancel. Both are easier when a gate is a motion you can see. The sphere is for one qubit only: two qubits need six real numbers for a pure state, and no drawing carries that.</span>'}
  ], right:[
    {t:'fig', svg:()=>figOpening()}
  ]}
]},

/* ---------------------------------------------------------------- 4.1.1 -- */
{ id:'m4-sphere', module:'M4', nav:'The Bloch Sphere', title:'The Bloch Sphere',
  objective:'Write a pure qubit state in its two angles and give the Bloch vector it names.',
  keywords:'bloch sphere polar azimuthal angle theta phi half angle parameterisation pure state north south pole',
  src:'L7 · pure qubit states and the Bloch sphere', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · The Bloch sphere'},
  {t:'title', text:'The Bloch Sphere'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figSphere(),
      caption:'One state on the sphere. The page is the $x$&#8211;$z$ plane, drawn undistorted, so an angle inside that plane is drawn at its real size. This state lies off it, so its $\\theta$ arc is foreshortened. The north pole is $|0\\rangle$ and the south pole is $|1\\rangle$.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'At a pole the azimuth means nothing', html:'At $\\theta=0$ the state is $|0\\rangle$ for every $\\varphi$, because $\\sin 0=0$ leaves nothing for the phase to multiply. At $\\theta=\\pi$ the state is $|1\\rangle$ up to a global phase, because $\\cos\\tfrac{\\theta}{2}=0$ removes the other amplitude. At either pole one amplitude is zero, so $\\varphi$ is defined only for $0<\\theta<\\pi$, like longitude at the North Pole.'}]},
  ], right:[
    {t:'eq', key:true, label:'Two angles', tex:'\\begin{aligned} |\\psi\\rangle &= \\cos\\tfrac{\\theta}{2}\\,|0\\rangle + e^{i\\varphi}\\sin\\tfrac{\\theta}{2}\\,|1\\rangle \\\\ \\mathbf{r} &= \\left(\\sin\\theta\\cos\\varphi,\\;\\sin\\theta\\sin\\varphi,\\;\\cos\\theta\\right) \\end{aligned}',
      note:'A global phase makes the first amplitude real, so two real numbers are left: $0\\le\\theta\\le\\pi$ and $0\\le\\varphi<2\\pi$. The vector $\\mathbf{r}$ holds the three Pauli means and has length one. The angle is halved because $|\\psi\\rangle$ and $-|\\psi\\rangle$ are the same state.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\theta = 60^{\\circ},\\ \\varphi = 135^{\\circ}: \\quad |\\psi\\rangle &= 0.8660\\,|0\\rangle + 0.5\\,e^{i3\\pi/4}|1\\rangle \\\\ \\mathbf{r} &\\approx (-0.6124,\\ 0.6124,\\ 0.5) \\end{aligned}',
        note:'$0.6124^{2}+0.6124^{2}+0.5^{2}\\approx1$, exactly $\\tfrac38+\\tfrac38+\\tfrac14=1$, so the point is on the surface. And $p(0)=\\cos^{2}30^{\\circ}=0.75$, which is $\\tfrac12(1+r_{z})$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=\\tfrac12|0\\rangle+\\tfrac{\\sqrt3}{2}|1\\rangle$.<div class="nsep"></div>What is $r_{z}$?',
        ask:{key:'m4-sphere', choices:['$-0.5$','$0.5$','$0.866$'], answer:0,
          why:'$r_{z}=|c_{0}|^{2}-|c_{1}|^{2}=0.25-0.75=-0.5$. The state is below the equator, at $\\theta=120^{\\circ}$.'}}]}
  ]}
]},

/* Derivation: the three Pauli means of the two-angle state give the Bloch vector. */
{ id:'m4-sphere-b', module:'M4', nav:'The Bloch Sphere (Derivation)', title:'The Bloch Sphere (Derivation)',
  objective:'Derive the Bloch vector of a pure state from its two angles by computing the three Pauli means.',
  keywords:'derivation bloch vector pauli means half angle double angle identity polar azimuthal',
  src:'L7 · pure qubit states and the Bloch sphere', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · The Bloch sphere'},
  {t:'title', text:'The Bloch Sphere (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figSphere(),
      caption:'One state on the sphere. The steps beside it show why the point sits at the full angle $\\theta$ although the amplitudes use $\\theta/2$.'}
  ], right:[
    {t:'eq', label:'Step 1 · The Z mean', tex:'\\langle Z\\rangle=|\\alpha|^{2}-|\\beta|^{2}=\\cos^{2}\\tfrac{\\theta}{2}-\\sin^{2}\\tfrac{\\theta}{2}=\\cos\\theta',
      note:'Here $\\alpha=\\cos\\frac{\\theta}{2}$ and $\\beta=e^{i\\varphi}\\sin\\frac{\\theta}{2}$. The double-angle rule turns the half angle into the full angle.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The cross term', tex:'\\alpha^{*}\\beta=e^{i\\varphi}\\cos\\tfrac{\\theta}{2}\\sin\\tfrac{\\theta}{2}=\\tfrac12e^{i\\varphi}\\sin\\theta',
        note:'$X$ and $Y$ only swap or mix the two amplitudes, so their means come from this one product. $2\\sin u\\cos u=\\sin2u$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The X and Y means', tex:'\\langle X\\rangle=2\\operatorname{Re}(\\alpha^{*}\\beta)=\\sin\\theta\\cos\\varphi,\\qquad\\langle Y\\rangle=2\\operatorname{Im}(\\alpha^{*}\\beta)=\\sin\\theta\\sin\\varphi',
        note:'$\\langle X\\rangle=\\alpha^{*}\\beta+\\beta^{*}\\alpha$ and $\\langle Y\\rangle=-i\\alpha^{*}\\beta+i\\beta^{*}\\alpha$. The three means are the Cartesian components of the point whose spherical coordinates are the polar angle $\\theta$ and the azimuth $\\varphi$.'}]}
  ]}
]},

/* Worked example: the two angles and the Bloch vector of a state with a complex amplitude. */
{ id:'m4-sphere-ex', module:'M4', nav:'Worked example · placing a state on the sphere', title:'Worked Example: Placing a State on the Sphere',
  objective:'Read the two Bloch angles off a state with a complex amplitude and compute its Bloch vector.',
  keywords:'worked example bloch angles polar azimuthal half angle complex amplitude bloch vector y z plane',
  src:'L7 · pure qubit states and the Bloch sphere', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Placing a State on the Sphere'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figSphere(),
      caption:'The figure draws the state at $\\theta=60^{\\circ}$, $\\varphi=135^{\\circ}$. The state of the example has $\\varphi=90^{\\circ}$, and its polar angle is read the same way, from the north pole.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Taking $\\cos\\theta=\\tfrac{2}{\\sqrt5}$ instead of $\\cos\\frac{\\theta}{2}$. That gives $\\theta\\approx26.6^{\\circ}$, half the true angle, and a point that is too close to the north pole.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$|\\psi\\rangle=\\tfrac{1}{\\sqrt5}\\left(2|0\\rangle+i|1\\rangle\\right)$.<div class="nsep"></div>What is $r_{y}$?',
      ask:{key:'m4-sphere-ex', choices:['$0.8$','$0.6$','$0.4$'], answer:0,
        why:'$\\varphi=90^{\\circ}$, so $r_{y}=\\sin\\theta=2\\cdot\\tfrac{2}{\\sqrt5}\\cdot\\tfrac{1}{\\sqrt5}=0.8$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Match the two-angle form', tex:'\\cos\\tfrac{\\theta}{2}=\\tfrac{2}{\\sqrt5},\\qquad e^{i\\varphi}\\sin\\tfrac{\\theta}{2}=\\tfrac{i}{\\sqrt5}\\;\\Longrightarrow\\;\\varphi=\\tfrac{\\pi}{2}',
        note:'The first amplitude is already real and positive, so no global phase has to be removed. $i=e^{i\\pi/2}$ gives the azimuth.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The full angle', tex:'\\cos\\theta=2\\cos^{2}\\tfrac{\\theta}{2}-1=\\tfrac85-1=\\tfrac35,\\qquad\\sin\\theta=2\\cdot\\tfrac{2}{\\sqrt5}\\cdot\\tfrac{1}{\\sqrt5}=\\tfrac45',
        note:'Use the double-angle rules, not the half angle itself. $\\theta\\approx53.1^{\\circ}$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The Bloch vector', tex:'\\mathbf{r}=(\\sin\\theta\\cos\\varphi,\\;\\sin\\theta\\sin\\varphi,\\;\\cos\\theta)=\\left(0,\\;\\tfrac45,\\;\\tfrac35\\right)',
        note:'Check: $0+\\tfrac{16}{25}+\\tfrac{9}{25}=1$, so the point is on the surface. And $p(0)=\\tfrac45=\\tfrac12(1+r_{z})$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.1.2 -- */
{ id:'m4-cardinal', module:'M4', nav:'The Six States', title:'The Six States',
  objective:'Place the six eigenstates of the Pauli operators on the sphere and read a Bloch vector back into a state.',
  keywords:'cardinal states eigenstates pauli plus minus plus i basis axes positions poles equator six points',
  src:'L7 · computational, X and Y basis states', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · The Bloch sphere'},
  {t:'title', text:'The Six States'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figCardinal(),
      caption:'The six states. The frame is isotropic, so the $x$ and $z$ axes really are at right angles on the page. Read whether two points are opposite from their coordinates, not from the drawing.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Superposition depends on the basis', html:'$|{+}\\rangle$ is a superposition in the $Z$ basis and an eigenstate in the $X$ basis. "The qubit is in a superposition" says nothing until the basis is named.'}]},
  ], right:[
    {t:'eq', key:true, label:'Six states', tex:'\\begin{aligned}|0\\rangle,\\;|1\\rangle \\;&\\longleftrightarrow\\; \\pm\\hat{z} \\\\ |{+}\\rangle,\\;|{-}\\rangle \\;&\\longleftrightarrow\\; \\pm\\hat{x} \\\\ |{+}i\\rangle,\\;|{-}i\\rangle \\;&\\longleftrightarrow\\; \\pm\\hat{y}\\end{aligned}',
      note:'The two eigenstates of each Pauli operator sit at the two ends of one axis. Each pair is one measurement basis. The two states of a pair are orthogonal, and the next slide shows that orthogonal states are opposite points.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\mathbf{r} = (0,-1,0): \\quad \\theta &= 90^{\\circ},\\ \\varphi = 270^{\\circ} \\\\ |\\psi\\rangle &= \\tfrac{1}{\\sqrt2}\\left(|0\\rangle - i|1\\rangle\\right) = |{-}i\\rangle \\end{aligned}',
        note:'Length one, so the state is pure. $\\langle Y\\rangle=-1$ and $\\langle X\\rangle=\\langle Z\\rangle=0$: a $Y$ reading is certain and the other two are fair coins.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A qubit is reported at $\\mathbf{r}=(-1,\\,0,\\,0)$.<div class="nsep"></div>Which state is it?',
        ask:{key:'m4-cardinal', choices:['$|{-}\\rangle$','$|1\\rangle$','$|{-}i\\rangle$'], answer:0,
          why:'$-\\hat{x}$ is $\\theta=90^{\\circ}$, $\\varphi=180^{\\circ}$, so the state is $\\tfrac{1}{\\sqrt2}(|0\\rangle-|1\\rangle)=|{-}\\rangle$. $|1\\rangle$ is at $-\\hat{z}$.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.1.3 -- */
{ id:'m4-overlap', module:'M4', nav:'Angles and Overlaps on the Sphere', title:'Angles and Overlaps on the Sphere',
  objective:'Use the overlap formula to turn an angle on the sphere into a probability.',
  keywords:'overlap fidelity angle between bloch vectors antipodal orthogonal half angle distinguishability coin',
  src:'L7 · pure qubit states and the Bloch sphere', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · The Bloch sphere'},
  {t:'title', text:'Angles and Overlaps on the Sphere'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figHalf(),
      caption:'The overlap against the angle on the sphere. It is one half at a right angle and zero only at the far side.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'A right angle is not orthogonality', html:'Two states are orthogonal, and can be told apart in one reading, exactly when their points are <b>opposite</b>. Two points at a right angle have squared overlap $\\tfrac12$: a reading in the basis of one is a fair coin on the other.'}]},
  ], right:[
    {t:'eq', key:true, label:'Overlap', tex:'\\left|\\langle\\chi|\\psi\\rangle\\right|^{2} = \\frac{1+\\mathbf{r}\\cdot\\mathbf{s}}{2} = \\cos^{2}\\frac{\\Theta}{2}',
      note:'For two pure states with Bloch vectors $\\mathbf{r}$ and $\\mathbf{s}$ at an angle $\\Theta$. It comes from chapter 3: the overlap is $\\operatorname{Tr}(\\rho_{\\psi}\\rho_{\\chi})$, and multiplying out $\\tfrac12(I+\\mathbf{r}\\cdot\\boldsymbol\\sigma)$ and $\\tfrac12(I+\\mathbf{s}\\cdot\\boldsymbol\\sigma)$ leaves the dot product.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} |0\\rangle \\text{ and } |{+}\\rangle: \\quad \\mathbf{r}\\cdot\\mathbf{s} &= 0 \\\\ \\left|\\langle {+}|0\\rangle\\right|^{2} &= \\tfrac12(1+0) = 0.5 \\end{aligned}',
        note:'Directly, $\\langle {+}|0\\rangle=1/\\sqrt2$, and its square is $0.5$. For $|0\\rangle$ and $|1\\rangle$, at $\\Theta=180^{\\circ}$, the formula gives $\\tfrac12(1-1)=0$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'Two pure states have $\\mathbf{r}=(0,\\,0,\\,1)$ and $\\mathbf{s}=(0.6,\\,0,\\,0.8)$.<div class="nsep"></div>What is $|\\langle\\chi|\\psi\\rangle|^{2}$?',
        ask:{key:'m4-overlap', choices:['$0.9$','$0.8$','$0.64$'], answer:0,
          why:'$\\mathbf{r}\\cdot\\mathbf{s}=0.8$, so the overlap is $\\tfrac12(1+0.8)=0.9$. $0.8$ is $\\cos\\Theta$, not the overlap.'}}]}
  ]}
]},

/* Derivation: the overlap of two pure states from the trace of their two density operators. */
{ id:'m4-overlap-b', module:'M4', nav:'Angles and Overlaps on the Sphere (Derivation)', title:'Angles and Overlaps on the Sphere (Derivation)',
  objective:'Derive the overlap of two pure states from the trace of their density operators, and turn it into a half angle.',
  keywords:'derivation overlap trace density operator pauli trace orthogonality dot product half angle',
  src:'L7 · pure qubit states and the Bloch sphere', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · The Bloch sphere'},
  {t:'title', text:'Angles and Overlaps on the Sphere (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figHalf(),
      caption:'The overlap against the angle on the sphere. Step 3 is where the half angle in this curve comes from.'}
  ], right:[
    {t:'eq', label:'Step 1 · Write the overlap as a trace', tex:'\\left|\\langle\\chi|\\psi\\rangle\\right|^{2}=\\langle\\chi|\\psi\\rangle\\langle\\psi|\\chi\\rangle=\\operatorname{Tr}\\left(\\rho_{\\psi}\\,\\rho_{\\chi}\\right),\\qquad\\rho=\\tfrac12(I+\\mathbf{r}\\cdot\\boldsymbol\\sigma)',
      note:'A number $\\langle\\chi|M|\\chi\\rangle$ is the trace of $M|\\chi\\rangle\\langle\\chi|$. Each pure state is written in its Bloch form from Chapter 3.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Multiply out and take traces', tex:'\\operatorname{Tr}\\left(\\rho_{\\psi}\\rho_{\\chi}\\right)=\\tfrac14\\operatorname{Tr}\\Big(I+\\mathbf{r}\\cdot\\boldsymbol\\sigma+\\mathbf{s}\\cdot\\boldsymbol\\sigma+\\sum_{i,j}r_{i}s_{j}\\sigma_{i}\\sigma_{j}\\Big)=\\tfrac14\\left(2+2\\,\\mathbf{r}\\cdot\\mathbf{s}\\right)',
        note:'$\\operatorname{Tr}I=2$, every Pauli has trace $0$, and $\\operatorname{Tr}(\\sigma_{i}\\sigma_{j})=2\\delta_{ij}$. Only the matching pairs survive.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Use the angle between the vectors', tex:'\\left|\\langle\\chi|\\psi\\rangle\\right|^{2}=\\frac{1+\\mathbf{r}\\cdot\\mathbf{s}}{2}=\\frac{1+\\cos\\Theta}{2}=\\cos^{2}\\frac{\\Theta}{2}',
        note:'Both vectors have length one, so $\\mathbf{r}\\cdot\\mathbf{s}=\\cos\\Theta$. At $\\Theta=\\pi$ the overlap is $0$: orthogonal states are opposite points.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.1.4 -- */
{ id:'m4-glob', module:'M4', nav:'Global and Relative Phase on the Sphere', title:'Global and Relative Phase on the Sphere',
  objective:'Say which phase changes the Bloch vector and demonstrate it on a pair of states.',
  keywords:'global phase relative phase azimuth unobservable interference distinguishable density operator picture',
  src:'L7 · global phase, relative phase and the double cover', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · The Bloch sphere'},
  {t:'title', text:'Global and Relative Phase on the Sphere'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figGlobal(),
      caption:'The equator, seen from above the north pole. A global phase leaves the teal point where it is. A relative phase $\\varphi$ carries it round by exactly $\\varphi$.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'A control makes a global phase relative', html:'Apply the phase only in the branch where a control qubit is $|1\\rangle$. Now it sits <b>between two branches</b>, and the control can see it. Every algorithm in chapter 6 uses this move.'}]},
  ], right:[
    {t:'eq', key:true, label:'Two phases', tex:'\\begin{aligned} e^{i\\gamma}|\\psi\\rangle \\;&\\longmapsto\\; \\text{the same } \\mathbf{r} \\\\ \\cos\\tfrac{\\theta}{2}|0\\rangle + e^{i\\varphi}\\sin\\tfrac{\\theta}{2}|1\\rangle \\;&\\longmapsto\\; \\text{turned by } \\varphi \\text{ about } z \\end{aligned}',
      note:'A global phase leaves $\\rho$ unchanged, so it leaves the point unchanged. A phase between the two amplitudes turns the point about the $z$ axis by that angle, at a fixed height. At $\\varphi=\\pi$ it has carried $|{+}\\rangle$ all the way to $|{-}\\rangle$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} |{+}\\rangle,\\ i|{+}\\rangle \\;&\\longmapsto\\; \\mathbf{r} = (1,0,0) \\\\ |{-}\\rangle \\;&\\longmapsto\\; \\mathbf{r} = (-1,0,0) \\end{aligned}',
        note:'$i|{+}\\rangle$ multiplies both amplitudes by $i$; $|{-}\\rangle$ multiplies only the second by $-1$. An $X$ reading tells $|{+}\\rangle$ from $|{-}\\rangle$ every time, and never tells $|{+}\\rangle$ from $i|{+}\\rangle$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$|{+}i\\rangle=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle+i|1\\rangle\\right)$.<div class="nsep"></div>Which state is the same state as $|{+}i\\rangle$?',
        ask:{key:'m4-glob', choices:['$\\tfrac{1}{\\sqrt2}\\left(i|0\\rangle-|1\\rangle\\right)$','$\\tfrac{1}{\\sqrt2}\\left(|0\\rangle-i|1\\rangle\\right)$','$\\tfrac{1}{\\sqrt2}\\left(i|0\\rangle+|1\\rangle\\right)$'], answer:0,
          why:'Take out $i$: $i|0\\rangle-|1\\rangle=i\\left(|0\\rangle+i|1\\rangle\\right)$, a global phase. The third is $i\\left(|0\\rangle-i|1\\rangle\\right)$, which is $|{-}i\\rangle$.'}}]}
  ]}
]},

/* Derivation: a global phase cancels in the density operator; a relative phase turns the point about z. */
{ id:'m4-glob-b', module:'M4', nav:'Global and Relative Phase on the Sphere (Derivation)', title:'Global and Relative Phase on the Sphere (Derivation)',
  objective:'Derive that a global phase leaves the density operator unchanged and that a relative phase turns the Bloch vector about z.',
  keywords:'derivation global phase density operator cancel relative phase cross term rotation about z azimuth',
  src:'L7 · global phase, relative phase and the double cover', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · The Bloch sphere'},
  {t:'title', text:'Global and Relative Phase on the Sphere (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figGlobal(),
      caption:'The equator seen from above. Step 1 is why the global phase leaves the point fixed; Step 2 is why the relative phase carries it round.'}
  ], right:[
    {t:'eq', label:'Step 1 · A global phase cancels', tex:'\\left(e^{i\\gamma}|\\psi\\rangle\\right)\\left(e^{i\\gamma}|\\psi\\rangle\\right)^{\\dagger}=e^{i\\gamma}e^{-i\\gamma}\\,|\\psi\\rangle\\langle\\psi|=|\\psi\\rangle\\langle\\psi|',
      note:'The bra carries the conjugate phase. The density operator, and so every Pauli mean and the Bloch vector, is unchanged.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · A relative phase multiplies the cross term', tex:'\\beta\\to e^{i\\chi}\\beta:\\qquad r_{x}+i\\,r_{y}=2\\,\\alpha^{*}\\beta\\;\\longrightarrow\\;e^{i\\chi}\\left(r_{x}+i\\,r_{y}\\right),\\qquad r_{z}=|\\alpha|^{2}-|\\beta|^{2}\\text{ unchanged}',
        note:'Read $r_{x}+ir_{y}$ as a point in the plane. Multiplying it by $e^{i\\chi}$ turns it by $\\chi$, and the moduli in $r_{z}$ do not see the phase.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Check on the plus state', tex:'\\chi=\\pi:\\quad r_{x}+i\\,r_{y}=1\\;\\longrightarrow\\;e^{i\\pi}\\cdot1=-1,\\qquad|{+}\\rangle\\;\\longrightarrow\\;|{-}\\rangle',
        note:'A half turn about $z$ carries $+\\hat{x}$ to $-\\hat{x}$. The figure shows a smaller turn of the same kind.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.1.5 -- */
{ id:'m4-cover', module:'M4', nav:'The Double Cover', title:'The Double Cover',
  objective:'Show that a full rotation returns minus the identity and say when that sign is observable.',
  keywords:'double cover su2 so3 spinor two pi rotation minus identity four pi controlled phase observable',
  src:'L7 · global phase, relative phase and the double cover', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · The Bloch sphere'},
  {t:'title', text:'The Double Cover'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCover(),
      caption:'A turn about the state\'s own axis. For $|0\\rangle$ the overlap is $\\langle0|R_{z}(\\alpha)|0\\rangle=e^{-i\\alpha/2}$; the curve is its real part. After one full turn the state carries the sign $-1$ and is still the same state. After two full turns the gate is the identity.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'A $2\\pi$ turn is not nothing for a gate', html:'It changes nothing for <b>that qubit alone</b>. Inside a larger circuit it is $-I$, and $-I$ on one branch of a superposition is a sign that survives into the interference.'}]},
  ], right:[
    {t:'eq', key:true, label:'A full turn', tex:'\\begin{aligned} R_{\\mathbf{n}}(\\alpha) &= \\cos\\tfrac{\\alpha}{2}\\,I - i\\sin\\tfrac{\\alpha}{2}\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma \\\\ R_{\\mathbf{n}}(2\\pi) &= -I, \\qquad R_{\\mathbf{n}}(4\\pi) = +I \\end{aligned}',
      note:'The angle is halved inside, so a turn of $2\\pi$ on the sphere is a turn of $\\pi$ in the amplitudes. The Bloch vector is back after $2\\pi$; the state vector has a minus sign, the physical state is unchanged, and the vector returns only after $4\\pi$. $U$ and $-U$ turn the sphere the same way: the map from the rotation operators $R_{\\mathbf{n}}(\\alpha)$ to rotations is two to one.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} R_{z}(2\\pi)\\,|{+}\\rangle &= -|{+}\\rangle \\\\ \\text{controlled:} \\quad |{+}\\rangle_{t}\\,|{+}\\rangle_{c} &\\longmapsto |{+}\\rangle_{t}\\,|{-}\\rangle_{c} \\end{aligned}',
        note:'Alone, nothing measurable changes: $-|{+}\\rangle$ has the same $\\rho$. Apply the same gate to a target $t$ only in the $|1\\rangle$ branch of a control $c$ in $|{+}\\rangle$, and the control turns into $|{-}\\rangle$, which an $X$ reading sees.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The gate $R_{x}(6\\pi)$.<div class="nsep"></div>What is it?',
        ask:{key:'m4-cover', choices:['$-I$','$I$','$-iX$'], answer:0,
          why:'$\\cos 3\\pi=-1$ and $\\sin 3\\pi=0$. Three full turns are an odd number of turns, so the sign is $-1$.'}}]}
  ]}
]},

/* Worked example: a controlled full turn writes a minus sign onto the control. */
{ id:'m4-cover-ex', module:'M4', nav:'Worked example · a controlled full turn', title:'Worked Example: A Controlled Full Turn',
  objective:'Follow a full turn about z applied only in one branch of a control, and show that the control changes.',
  keywords:'worked example controlled rotation full turn minus identity double cover relative phase control kickback',
  src:'L7 · global phase, relative phase and the double cover', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Controlled Full Turn'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCover(),
      caption:'After one full turn the state carries the sign $-1$. Alone that sign is a global phase; in one branch of a control it is not.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Reasoning that a $2\\pi$ turn "does nothing", so the controlled version does nothing too. The $-1$ lands on one branch only, and the control flips from $|{+}\\rangle$ to $|{-}\\rangle$.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A control $c$ in $|{+}\\rangle$ and a target $t$ in $|{+}\\rangle$. $R_{z}(2\\pi)$ acts on $t$ only when $c$ is $|1\\rangle$. Then $c$ is measured in the $X$ basis.<div class="nsep"></div>What is $p(-)$?',
      ask:{key:'m4-cover-ex', choices:['$1$','$\\tfrac12$','$0$'], answer:0,
        why:'The control ends in $|{-}\\rangle$, so the $X$ reading is $-$ every time.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The full turn as a matrix', tex:'R_{z}(2\\pi)=\\begin{bmatrix}e^{-i\\pi}&0\\\\0&e^{i\\pi}\\end{bmatrix}=-I',
        note:'$R_{z}(\\alpha)=\\operatorname{diag}(e^{-i\\alpha/2},e^{i\\alpha/2})$, and $e^{\\pm i\\pi}=-1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Split by the control', tex:'\\tfrac{1}{\\sqrt2}\\left(|0\\rangle_{c}|{+}\\rangle_{t}+|1\\rangle_{c}\\,R_{z}(2\\pi)|{+}\\rangle_{t}\\right)=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle_{c}-|1\\rangle_{c}\\right)|{+}\\rangle_{t}',
        note:'The gate acts only in the branch where the control is $|1\\rangle$, and there it multiplies by $-1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Read the control', tex:'|{-}\\rangle_{c}\\,|{+}\\rangle_{t},\\qquad p(-)=\\left|\\langle -|{-}\\rangle\\right|^{2}=1',
        note:'The sign moved to the control as a relative phase. The target is untouched, as a full turn requires.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.1.6 -- */
REAL_NMR,

/* ---------------------------------------------------------------- 4.L1 --- */
{ id:'m4-lab-h1', module:'M4', nav:'Laboratory H1 — The Point and the Angles', title:'Laboratory H1 — The Point and the Angles',
  objective:'Let the reader set both sphere angles directly and read the overlap with a chosen state off the two column vectors.',
  keywords:'laboratory bloch angles theta phi overlap half angle right angle antipodal orthogonal coin',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · The Bloch sphere'},
  {t:'title', text:'Laboratory H1 — The Point and the Angles'},
  {t:'small', html:'Move $\\theta$ and $\\varphi$ and watch $|\\psi(\\theta,\\varphi)\\rangle$ move on the sphere. The right panel plots $|\\langle\\chi|\\psi\\rangle|^2$ against the angle between the two points, computed from the two amplitude columns rather than from the formula this chapter states. Find the setting where the two points are opposite, and check that the overlap there is exactly zero, not merely small.'},
  {t:'lab', id:'H1'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m4-code-sphere', module:'M4', nav:'The Bloch Sphere in Code', title:'The Bloch Sphere in Code',
  objective:'Turn a state into its Bloch vector and back, compute an overlap from two vectors, and compare a global with a relative phase.',
  keywords:'code qiskit numpy program bloch vector angles overlap global phase relative phase run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 4 · The Bloch sphere'},
  {t:'title', text:'The Bloch Sphere in Code'},
  {t:'raw', html:()=>CODEBANK.page('m4-code-sphere')}
]},

/* ---------------------------------------------------------------- 4.2.1 -- */
{ id:'m4-rot', module:'M4', nav:'Single-Qubit Gates as Rotations', title:'Single-Qubit Gates as Rotations',
  objective:'Write a one-qubit unitary as a rotation and read its axis and angle.',
  keywords:'rotation operator exponential pauli axis angle generator half angle unitary one qubit gate geometry',
  src:'L7 · single-qubit gates as rotations', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Single-qubit gates as rotations'},
  {t:'title', text:'Single-Qubit Gates as Rotations'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figRot(),
      caption:'A rotation about a tilted axis. The vector goes round the amber circle and keeps its angle to the axis, so its length never changes. That is unitarity, drawn.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'The angle in the matrix is half the turn', html:'$R_{z}(\\pi)$ contains $\\cos(\\pi/2)$ and $\\sin(\\pi/2)$, and it turns the vector by a <b>half</b> turn. Reading the number inside the cosine as the angle on the sphere is wrong by a factor of two.'}]},
  ], right:[
    {t:'eq', key:true, label:'Rotation operator', tex:'\\begin{aligned} R_{\\mathbf{n}}(\\alpha) &= e^{-i\\alpha\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma/2} \\\\ &= \\cos\\tfrac{\\alpha}{2}\\,I - i\\sin\\tfrac{\\alpha}{2}\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma \\end{aligned}',
      note:'Because $(\\mathbf{n}\\cdot\\boldsymbol\\sigma)^{2}=I$, the even terms of the series give the cosine and the odd terms give the sine. The gate turns $\\mathbf{r}$ about $\\mathbf{n}$ by $\\alpha$. Every two-by-two unitary is $e^{i\\gamma}R_{\\mathbf{n}}(\\alpha)$ for some phase, axis and angle.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} R_{z}(90^{\\circ}): \\quad (1,0,0) &\\longmapsto (0,1,0) \\\\ R_{z}(\\tfrac{\\pi}{2})\\,|{+}\\rangle &= e^{-i\\pi/4}\\,\\tfrac{1}{\\sqrt2}\\left(|0\\rangle+i|1\\rangle\\right) \\end{aligned}',
        note:'A quarter turn about $z$ carries $|{+}\\rangle$ to the $+\\hat{y}$ point. By matrices, $R_{z}(\\pi/2)=\\operatorname{diag}(e^{-i\\pi/4},e^{i\\pi/4})$, and the result is $|{+}i\\rangle$ up to a global phase.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$R_{z}(90^{\\circ})$ is applied to $|{+}i\\rangle$.<div class="nsep"></div>Which state comes out?',
        ask:{key:'m4-rot', choices:['$|{-}\\rangle$','$|{-}i\\rangle$','$|{+}\\rangle$'], answer:0,
          why:'A quarter turn about $z$ carries $+\\hat{y}$ to $-\\hat{x}$, which is $|{-}\\rangle$.'}}]}
  ]}
]},

/* Worked example: a quarter turn about x on the ground state, by matrix and on the sphere. */
{ id:'m4-rot-ex', module:'M4', nav:'Worked example · a quarter turn about x', title:'Worked Example: A Quarter Turn About X',
  objective:'Apply a quarter turn about x to the ground state by its matrix, and check the result on the sphere.',
  keywords:'worked example rotation about x quarter turn half angle matrix bloch vector minus i state',
  src:'L7 · single-qubit gates as rotations', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Quarter Turn About X'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figRot(),
      caption:'A rotation keeps the angle between the vector and the axis. In the example the axis is $x$ and the vector starts at the north pole, a right angle away.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Putting the full angle in the cosine: $\\cos\\frac{\\pi}{2}I-i\\sin\\frac{\\pi}{2}X=-iX$. That is a half turn, and it sends $|0\\rangle$ to $|1\\rangle$ instead of to the equator.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$R_{x}(\\pi/2)$ acts on $|0\\rangle$.<div class="nsep"></div>Which state comes out?',
      ask:{key:'m4-rot-ex', choices:['$|{-}i\\rangle$','$|{+}i\\rangle$','$|1\\rangle$'], answer:0,
        why:'$R_{x}(\\pi/2)|0\\rangle=\\tfrac{1}{\\sqrt2}(|0\\rangle-i|1\\rangle)$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Halve the angle', tex:'R_{x}\\!\\left(\\tfrac{\\pi}{2}\\right)=\\cos\\tfrac{\\pi}{4}\\,I-i\\sin\\tfrac{\\pi}{4}\\,X=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&-i\\\\-i&1\\end{bmatrix}',
        note:'The cosine and sine take $\\alpha/2=\\pi/4$, and both equal $1/\\sqrt2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Act on the ground state', tex:'R_{x}\\!\\left(\\tfrac{\\pi}{2}\\right)|0\\rangle=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1\\\\-i\\end{bmatrix}=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle-i|1\\rangle\\right)=|{-}i\\rangle',
        note:'Acting on $|0\\rangle$ picks out the first column.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Check on the sphere', tex:'(0,0,1)\\;\\xrightarrow{\\;90^{\\circ}\\text{ about }x\\;}\\;(0,-1,0)',
        note:'Turning about $+\\hat{x}$ by the right-hand rule carries $+\\hat{z}$ to $-\\hat{y}$, which is the point of $|{-}i\\rangle$.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.2.2 -- */
{ id:'m4-pauli', module:'M4', nav:'The Pauli Gates', title:'The Pauli Gates',
  objective:'Give the axis and angle of each Pauli gate and its action on the six states.',
  keywords:'pauli gates X Y Z bit flip phase flip half turn axis fixed points eigenstates action',
  src:'L7 · the X, Y and Z gates', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Single-qubit gates as rotations'},
  {t:'title', text:'The Pauli Gates'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figPauli(),
      caption:'Two half turns. $X$ turns about the horizontal axis and exchanges the poles. $Z$ turns about the vertical axis and exchanges $|{+}\\rangle$ and $|{-}\\rangle$.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'"$X$ is a bit flip" is half the story', html:'$X$ flips $|0\\rangle$ and $|1\\rangle$ and leaves $|{+}\\rangle$ and $|{-}\\rangle$ where they are. $Z$ does nothing to $|0\\rangle$ or $|1\\rangle$. Which gate looks like a flip depends on the basis.'}]},
  ], right:[
    {t:'eq', key:true, label:'Half turns', tex:'R_{x}(\\pi) = -iX, \\qquad R_{y}(\\pi) = -iY, \\qquad R_{z}(\\pi) = -iZ',
      note:'At $\\alpha=\\pi$ the cosine vanishes. So each Pauli gate is a <b>half turn about its own axis</b>, up to a phase nobody can see. A half turn keeps the component along its axis and reverses the part across it; only a point at a right angle to the axis goes to its opposite.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'X|{-}\\rangle = X\\,\\tfrac{1}{\\sqrt2}\\left(|0\\rangle-|1\\rangle\\right) = \\tfrac{1}{\\sqrt2}\\left(-|0\\rangle+|1\\rangle\\right) = -|{-}\\rangle',
        note:'$|{-}\\rangle$ is at $-\\hat{x}$, on the axis of the turn, so it cannot move. The minus sign is a global phase, as the picture says.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$Z$ is applied to $|{+}i\\rangle$.<div class="nsep"></div>Which state comes out?',
        ask:{key:'m4-pauli', choices:['$|{-}i\\rangle$','$|{+}i\\rangle$','$|{-}\\rangle$'], answer:0,
          why:'A half turn about $z$ sends $+\\hat{y}$ to $-\\hat{y}$. By matrices, $Z\\tfrac{1}{\\sqrt2}(|0\\rangle+i|1\\rangle)=\\tfrac{1}{\\sqrt2}(|0\\rangle-i|1\\rangle)$.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.2.3 -- */
{ id:'m4-had', module:'M4', nav:'The Hadamard Gate', title:'The Hadamard Gate',
  objective:'Give the Hadamard as a rotation and use it to exchange the two bases.',
  keywords:'hadamard gate superposition basis change diagonal axis half turn self inverse HXH HZH conjugation',
  src:'L7 · the Hadamard gate', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Single-qubit gates as rotations'},
  {t:'title', text:'The Hadamard Gate'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figHad(),
      caption:'The axis of the Hadamard sits at $45^{\\circ}$ between $x$ and $z$. The half turn about it carries $|0\\rangle$ to $|{+}\\rangle$.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'$H$ does not create superpositions', html:'It makes one from $|0\\rangle$ and removes one from $|{+}\\rangle$: $H|{+}\\rangle=|0\\rangle$. What it does to $|0\\rangle,|1\\rangle$ and $|{+}\\rangle,|{-}\\rangle$ makes it a swap of the two bases.'}]},
  ], right:[
    {t:'eq', key:true, label:'Hadamard', tex:'\\begin{aligned} H &= \\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix} = \\frac{X+Z}{\\sqrt2} \\\\ HXH &= Z, \\qquad HZH = X, \\qquad HYH = -Y \\end{aligned}',
      note:'A gate of the form $\\mathbf{n}\\cdot\\boldsymbol\\sigma$ is a half turn about $\\mathbf{n}$, so $H$ is a half turn about $(\\hat{x}+\\hat{z})/\\sqrt2$. It swaps $x$ with $z$ and reverses $y$. So measuring $X$ is the same as applying $H$ and then measuring $Z$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} H: \\quad (0,1,0) &\\longmapsto (0,-1,0) \\\\ H|{+}i\\rangle &= e^{i\\pi/4}\\,\\tfrac{1}{\\sqrt2}\\left(|0\\rangle - i|1\\rangle\\right) \\end{aligned}',
        note:'$|{+}i\\rangle$ is on the $y$ axis, which the turn reverses. By matrices, $H|{+}i\\rangle=\\tfrac12\\left[(1+i)|0\\rangle+(1-i)|1\\rangle\\right]$, which is $|{-}i\\rangle$ up to a global phase.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A state has $\\mathbf{r}=(0.6,\\,0,\\,0.8)$, and $H$ is applied.<div class="nsep"></div>What is the new Bloch vector?',
        ask:{key:'m4-had', choices:['$(0.8,\\,0,\\,0.6)$','$(0.6,\\,0,\\,-0.8)$','$(-0.6,\\,0,\\,0.8)$'], answer:0,
          why:'$H$ swaps the $x$ and $z$ components and reverses $y$, so $(0.6,0,0.8)$ becomes $(0.8,0,0.6)$.'}}]}
  ]}
]},

/* Derivation: HXH = Z by matrices, HZH = X from H squared, HYH = -Y from the product rule. */
{ id:'m4-had-b', module:'M4', nav:'The Hadamard Gate (Derivation)', title:'The Hadamard Gate (Derivation)',
  objective:'Derive how the Hadamard exchanges X and Z and reverses Y, from matrices and from the Pauli product rule.',
  keywords:'derivation hadamard conjugation HXH HZH HYH product rule self inverse basis change',
  src:'L7 · the Hadamard gate', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Single-qubit gates as rotations'},
  {t:'title', text:'The Hadamard Gate (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figHad(),
      caption:'A half turn about the axis halfway between $x$ and $z$. It swaps those two axes and reverses the third, as the steps beside it show by algebra.'}
  ], right:[
    {t:'eq', label:'Step 1 · HXH by matrices', tex:'HX=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&1\\\\-1&1\\end{bmatrix},\\qquad HXH=\\tfrac12\\begin{bmatrix}1&1\\\\-1&1\\end{bmatrix}\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix}=\\tfrac12\\begin{bmatrix}2&0\\\\0&-2\\end{bmatrix}=Z',
      note:'$X$ on the right swaps the two columns of $H$. Then multiply row by column.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · HZH from H squared', tex:'H^{2}=I\\;\\Longrightarrow\\;HZH=H\\left(HXH\\right)H=H^{2}XH^{2}=X',
        note:'Put Step 1 in place of $Z$. A gate that is its own inverse undoes its own conjugation.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · HYH from the product rule', tex:'\\begin{aligned}HYH&=\\tfrac12(X+Z)\\,Y\\,(X+Z)=\\tfrac12\\left(XYX+XYZ+ZYX+ZYZ\\right)\\\\&=\\tfrac12\\left(-Y+iI-iI-Y\\right)=-Y\\end{aligned}',
        note:'$Y$ anticommutes with $X$ and with $Z$, so $XYX=-Y$ and $ZYZ=-Y$. $XYZ=iI$ and $ZYX$ is its adjoint, $-iI$.'}]}
  ]}
]},

/* Worked example: the Hadamard on the plus-i state, by matrices, with the global phase taken out. */
{ id:'m4-had-ex', module:'M4', nav:'Worked example · a Hadamard on a Y state', title:'Worked Example: A Hadamard on a Y State',
  objective:'Apply the Hadamard to the plus-i state by matrices and recognise the result up to a global phase.',
  keywords:'worked example hadamard plus i state global phase factor minus i state bloch y axis reversed',
  src:'L7 · the Hadamard gate', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Hadamard on a Y State'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figHad(),
      caption:'The axis of the Hadamard lies in the $x$&#8211;$z$ plane, at a right angle to $y$. A half turn about it sends $+\\hat{y}$ to $-\\hat{y}$.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Seeing $\\tfrac12(1+i,\\,1-i)$ and calling it a new state that is not on the list. Take out the phase of the first entry first; what is left is one of the six states.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$H$ acts on $|{+}i\\rangle=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle+i|1\\rangle\\right)$.<div class="nsep"></div>Which state comes out, up to a global phase?',
      ask:{key:'m4-had-ex', choices:['$|{-}i\\rangle$','$|{+}i\\rangle$','$|{+}\\rangle$'], answer:0,
        why:'$H|{+}i\\rangle=e^{i\\pi/4}\\tfrac{1}{\\sqrt2}(|0\\rangle-i|1\\rangle)$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Multiply', tex:'H|{+}i\\rangle=\\tfrac12\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix}\\begin{bmatrix}1\\\\i\\end{bmatrix}=\\tfrac12\\begin{bmatrix}1+i\\\\1-i\\end{bmatrix}',
        note:'The two factors $1/\\sqrt2$ give $\\tfrac12$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Take out the phase of the first entry', tex:'1+i=\\sqrt2\\,e^{i\\pi/4},\\qquad\\frac{1-i}{1+i}=\\frac{(1-i)^{2}}{2}=-i\\;\\Longrightarrow\\;H|{+}i\\rangle=e^{i\\pi/4}\\,\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1\\\\-i\\end{bmatrix}',
        note:'Divide the second entry by the first to see the relative phase. $(1-i)^{2}=-2i$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Name the state', tex:'H|{+}i\\rangle=e^{i\\pi/4}\\,|{-}i\\rangle\\;\\equiv\\;|{-}i\\rangle',
        note:'$e^{i\\pi/4}$ is a global phase. On the sphere, $(0,1,0)$ went to $(0,-1,0)$, as the rule $y\\to-y$ says.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.2.4 -- */
{ id:'m4-phase', module:'M4', nav:'Phase Gates', title:'Phase Gates',
  objective:'Write the phase gate family and place S and T inside it.',
  keywords:'phase gate P S T gate quarter turn eighth turn clifford non clifford diagonal z rotation equator',
  src:'L7 · the phase, S and T gates', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Single-qubit gates as rotations'},
  {t:'title', text:'Phase Gates'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figPhaseGate(),
      caption:'The equator seen from above, with $|{+}\\rangle$ carried round by $T$, by $S$ and by $Z$. The angles on the page are the angles in the data.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'No effect on $|0\\rangle$ or $|1\\rangle$', html:'Both poles sit on the axis of the turn, so a phase gate never changes a $Z$ probability. On a basis state its phase is global and never shows. On a superposition it writes a relative phase, which a later gate, usually a Hadamard, turns into $Z$ probabilities.'}]},
  ], right:[
    {t:'eq', key:true, label:'Phase gates', tex:'\\begin{aligned} P(\\varphi) &= \\begin{bmatrix}1&0\\\\0&e^{i\\varphi}\\end{bmatrix} = e^{i\\varphi/2}\\,R_{z}(\\varphi) \\\\ S &= P\\!\\left(\\tfrac{\\pi}{2}\\right), \\quad T = P\\!\\left(\\tfrac{\\pi}{4}\\right), \\quad S^{2}=Z, \\quad T^{2}=S \\end{aligned}',
      note:'A phase gate is a turn about $z$ by $\\varphi$, with a global phase nobody can see. $S$ is a quarter turn and $T$ an eighth. $S$ is a Clifford gate and cheap to correct; $T$ is not, which is why the last section of the chapter singles it out.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} T|{+}\\rangle &= \\tfrac{1}{\\sqrt2}\\left(|0\\rangle + e^{i\\pi/4}|1\\rangle\\right) \\\\ \\mathbf{r} &= (\\tfrac{1}{\\sqrt2},\\ \\tfrac{1}{\\sqrt2},\\ 0)\\approx(0.7071,\\ 0.7071,\\ 0) \\end{aligned}',
        note:'Here $\\theta=90^{\\circ}$ and $\\varphi=45^{\\circ}$. The length is still one, and $r_{z}=0$, so a $Z$ reading is still a fair coin, as a turn about $z$ requires.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$S$ is applied three times to $|{+}\\rangle$.<div class="nsep"></div>Which state comes out?',
        ask:{key:'m4-phase', choices:['$|{-}i\\rangle$','$|{+}i\\rangle$','$|{-}\\rangle$'], answer:0,
          why:'Three quarter turns are $270^{\\circ}$, which carries $+\\hat{x}$ to $-\\hat{y}$. By matrices, $S^{3}=\\operatorname{diag}(1,-i)$.'}}]}
  ]}
]},

/* Derivation: the phase gate is a z rotation up to a phase, and S and T square to Z and S. */
{ id:'m4-phase-b', module:'M4', nav:'Phase Gates (Derivation)', title:'Phase Gates (Derivation)',
  objective:'Derive that a phase gate is a z rotation times a global phase, and that S squares to Z and T squares to S.',
  keywords:'derivation phase gate rz global phase factor S squared Z T squared S diagonal',
  src:'L7 · the phase, S and T gates', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Single-qubit gates as rotations'},
  {t:'title', text:'Phase Gates (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figPhaseGate(),
      caption:'$T$, $S$ and $Z$ carry $|{+}\\rangle$ round the equator by an eighth, a quarter and a half turn. Step 3 shows why two eighths make a quarter.'}
  ], right:[
    {t:'eq', label:'Step 1 · Factor out a phase', tex:'e^{i\\varphi/2}R_{z}(\\varphi)=e^{i\\varphi/2}\\begin{bmatrix}e^{-i\\varphi/2}&0\\\\0&e^{i\\varphi/2}\\end{bmatrix}=\\begin{bmatrix}1&0\\\\0&e^{i\\varphi}\\end{bmatrix}=P(\\varphi)',
      note:'Multiply each diagonal entry by $e^{i\\varphi/2}$. The factor is a global phase, so $P(\\varphi)$ turns the sphere exactly as $R_{z}(\\varphi)$ does.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Two phase gates add their angles', tex:'P(\\varphi_{1})\\,P(\\varphi_{2})=\\begin{bmatrix}1&0\\\\0&e^{i\\varphi_{1}}e^{i\\varphi_{2}}\\end{bmatrix}=P(\\varphi_{1}+\\varphi_{2})',
        note:'Diagonal matrices multiply entry by entry.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · S and T', tex:'S^{2}=P(\\pi)=\\operatorname{diag}(1,-1)=Z,\\qquad T^{2}=P\\!\\left(\\tfrac{\\pi}{2}\\right)=S',
        note:'$S=P(\\pi/2)$ and $T=P(\\pi/4)$, so by Step 2 their squares double the angle.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.2.5 -- */
REAL_IONTRAP,

/* ---------------------------------------------------------------- 4.L2 --- */
{ id:'m4-lab-h2', module:'M4', nav:'Laboratory H2 — One Gate, One Turn', title:'Laboratory H2 — One Gate, One Turn',
  objective:'Let the reader apply one gate to a state they set and read the axis and angle of that gate off its own matrix.',
  keywords:'laboratory single gate rotation axis angle pauli hadamard phase gate half turn length preserved',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Single-qubit gates as rotations'},
  {t:'title', text:'Laboratory H2 — One Gate, One Turn'},
  {t:'small', html:'Set the input state by its own $\\theta$ and $\\varphi$, pick one gate, and watch the vector move. The readout names the axis and the turn of that gate alone, read off its matrix at interaction time. Check that every Pauli reports a turn of exactly $180^{\\circ}$, whatever the $i$ in its matrix suggests, and that no gate ever changes the length of the vector.'},
  {t:'lab', id:'H2'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m4-code-rotations', module:'M4', nav:'Gates as Rotations in Code', title:'Gates as Rotations in Code',
  objective:'Build a rotation from its exponential, check the Pauli gates as half turns, and follow the phase gates as turns about z.',
  keywords:'code qiskit numpy program rotation exponential eigh pauli half turn hadamard phase gate S T run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 4 · Single-qubit gates as rotations'},
  {t:'title', text:'Gates as Rotations in Code'},
  {t:'raw', html:()=>CODEBANK.page('m4-code-rotations')}
]},

/* ---------------------------------------------------------------- 4.3.1 -- */
{ id:'m4-time', module:'M4', nav:'Gate Order and Matrix Order', title:'Gate Order and Matrix Order',
  objective:'Convert a drawn gate sequence into the correct matrix product.',
  keywords:'circuit order matrix multiplication right to left composition time order non commuting gates sequence',
  src:'L7 · the quantum circuit model', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Composing gates'},
  {t:'title', text:'Gate Order and Matrix Order'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figTime(),
      caption:'The same three gates in the two orders they are written in. A ket is acted on from the left, so the product is read backwards.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Test the rule on gates that do not commute', html:'$HZH=X$ reads the same in both directions, so it cannot catch a wrong order. Test with $S$ and $H$, which do not commute.'}]},
  ], right:[
    {t:'eq', key:true, label:'Order', tex:'U_{1} \\text{ first},\\; U_{2} \\text{ next},\\; U_{3} \\text{ last} \\quad\\Longrightarrow\\quad U = U_{3}\\,U_{2}\\,U_{1}',
      note:'A matrix acts on the ket to its right, so the first gate stands next to the ket and is written <b>last</b>. Gates on different qubits commute, $(A\\otimes I)(I\\otimes B)=(I\\otimes B)(A\\otimes I)$; only gates that share a qubit have an order to respect.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} H \\text{ then } S: \\quad SH|0\\rangle &= S|{+}\\rangle = |{+}i\\rangle \\\\ S \\text{ then } H: \\quad HS|0\\rangle &= H|0\\rangle = |{+}\\rangle \\end{aligned}',
        note:'The same two gates in two orders give $\\mathbf{r}=(0,1,0)$ and $\\mathbf{r}=(1,0,0)$: two different states, at a right angle on the sphere.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$X$ is applied to $|0\\rangle$, and then $H$.<div class="nsep"></div>Which product, and which state?',
        ask:{key:'m4-time', choices:['$HX|0\\rangle=|{-}\\rangle$','$XH|0\\rangle=|{+}\\rangle$','$HX|0\\rangle=|{+}\\rangle$'], answer:0,
          why:'$X$ runs first, so it stands next to the ket: $HX$. $X|0\\rangle=|1\\rangle$ and $H|1\\rangle=|{-}\\rangle$.'}}]}
  ]}
]},

/* Worked example: H, then T, then H on the ground state, written as a product and run in order. */
{ id:'m4-time-ex', module:'M4', nav:'Worked example · three gates in a row', title:'Worked Example: Three Gates in a Row',
  objective:'Write three drawn gates as one matrix product in the right order and follow the state through them.',
  keywords:'worked example gate order matrix product hadamard T gate interference probability right to left',
  src:'L7 · the quantum circuit model', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Three Gates in a Row'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figTime(),
      caption:'The order on the wire and the order in the product are opposite. Step 1 writes the example in product order.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Moving $T$ outside the two Hadamards, as $T\\,H\\,H|0\\rangle$. Then $H^{2}=I$, $T|0\\rangle=|0\\rangle$, and $P(0)=1$: the interference has disappeared. Gates that do not commute cannot change places.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'On $|0\\rangle$ the circuit applies $H$, then $T$, then $H$, and measures in $Z$.<div class="nsep"></div>What is $P(0)$?',
      ask:{key:'m4-time-ex', choices:['$\\cos^{2}\\tfrac{\\pi}{8}\\approx0.854$','$1$','$\\tfrac12$'], answer:0,
        why:'$P(0)=\\tfrac14\\left|1+e^{i\\pi/4}\\right|^{2}=\\cos^{2}(\\pi/8)$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The first gate goes on the right', tex:'U=H\\,T\\,H,\\qquad H|0\\rangle=|{+}\\rangle,\\qquad T|{+}\\rangle=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle+e^{i\\pi/4}|1\\rangle\\right)',
        note:'Apply the gates one at a time from the ket outwards. $T$ multiplies only the $|1\\rangle$ amplitude.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The last Hadamard', tex:'H\\,T|{+}\\rangle=\\tfrac12\\left[\\left(1+e^{i\\pi/4}\\right)|0\\rangle+\\left(1-e^{i\\pi/4}\\right)|1\\rangle\\right]',
        note:'$H|0\\rangle=|{+}\\rangle$ and $H|1\\rangle=|{-}\\rangle$. Collect the $|0\\rangle$ and $|1\\rangle$ parts.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The probability', tex:'P(0)=\\tfrac14\\left|1+e^{i\\pi/4}\\right|^{2}=\\tfrac14\\left(2+2\\cos\\tfrac{\\pi}{4}\\right)=\\cos^{2}\\tfrac{\\pi}{8}\\approx0.854',
        note:'$|1+e^{iu}|^{2}=2+2\\cos u$, and $\\tfrac12(1+\\cos u)=\\cos^{2}(u/2)$. The phase of $T$ became a change in probability.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.3.2 -- */
{ id:'m4-euler', module:'M4', nav:'The Euler Decomposition', title:'The Euler Decomposition',
  objective:'Decompose a one-qubit unitary into two z rotations and one y rotation.',
  keywords:'euler decomposition zyz rotation three angles universal one qubit synthesis native gate set compiler',
  src:'L7 · arbitrary single-qubit gates and Euler angles', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Composing gates'},
  {t:'title', text:'The Euler Decomposition'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figEuler(),
      caption:'The three turns and the phase, in the order they run. The matrix product has $R_{z}(\\lambda)$ on the right, because it is applied first.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Keep the phase if the gate is controlled', html:'Without $e^{i\\alpha}$ the gate acts the same on one qubit. Under a control the dropped phase becomes relative between two branches, and the circuit is wrong.'}]},
  ], right:[
    {t:'eq', key:true, label:'ZYZ form', tex:'U = e^{i\\alpha}\\,R_{z}(\\phi)\\,R_{y}(\\theta)\\,R_{z}(\\lambda)',
      note:'Spin about $z$, tilt about $y$, spin about $z$ again, and one phase. A two-by-two unitary has four real parameters and the form has four numbers, so none is spare. A compiler uses this identity to reach any gate from native rotations about at least two different axes.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} H &= e^{i\\pi/2}\\,R_{y}(\\tfrac{\\pi}{2})\\,R_{z}(\\pi) \\\\ &= i\\cdot\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&-1\\\\1&1\\end{bmatrix}(-iZ) = \\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix} \\end{aligned}',
        note:'$|H_{00}|=1/\\sqrt2=\\cos(\\theta/2)$ gives $\\theta=\\pi/2$. Matching the phases of the first column and the sign in the first row gives $\\lambda=\\pi$, $\\phi=0$ and $\\alpha=\\pi/2$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The gate $X$ is written in the ZYZ form.<div class="nsep"></div>What is $\\theta$?',
        ask:{key:'m4-euler', choices:['$\\pi$','$\\pi/2$','$0$'], answer:0,
          why:'$|X_{00}|=0=\\cos(\\theta/2)$, so $\\theta=\\pi$. Indeed $X=e^{i\\pi/2}R_{y}(\\pi)R_{z}(\\pi)$.'}}]}
  ]}
]},

/* Derivation: multiplying out the ZYZ product gives the three-parameter gate up to a phase. */
{ id:'m4-euler-b', module:'M4', nav:'The Euler Decomposition (Derivation)', title:'The Euler Decomposition (Derivation)',
  objective:'Multiply out the ZYZ product and show that it equals the three-parameter gate matrix up to a global phase.',
  keywords:'derivation euler zyz product rotation matrices row phases global phase three parameter gate',
  src:'L7 · arbitrary single-qubit gates and Euler angles', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Composing gates'},
  {t:'title', text:'The Euler Decomposition (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figEuler(),
      caption:'The three turns in the order they run. The steps beside it multiply them out, right to left.'}
  ], right:[
    {t:'eq', label:'Step 1 · The tilt after the first spin', tex:'R_{y}(\\theta)R_{z}(\\lambda)=\\begin{bmatrix}c&-s\\\\s&c\\end{bmatrix}\\begin{bmatrix}e^{-i\\lambda/2}&0\\\\0&e^{i\\lambda/2}\\end{bmatrix}=\\begin{bmatrix}c\\,e^{-i\\lambda/2}&-s\\,e^{i\\lambda/2}\\\\s\\,e^{-i\\lambda/2}&c\\,e^{i\\lambda/2}\\end{bmatrix}',
      note:'Here $c=\\cos\\frac{\\theta}{2}$ and $s=\\sin\\frac{\\theta}{2}$. A diagonal matrix on the right multiplies the columns.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The second spin', tex:'R_{z}(\\phi)R_{y}(\\theta)R_{z}(\\lambda)=\\begin{bmatrix}c\\,e^{-i(\\phi+\\lambda)/2}&-s\\,e^{-i(\\phi-\\lambda)/2}\\\\s\\,e^{i(\\phi-\\lambda)/2}&c\\,e^{i(\\phi+\\lambda)/2}\\end{bmatrix}',
        note:'A diagonal matrix on the left multiplies the rows: the first by $e^{-i\\phi/2}$, the second by $e^{i\\phi/2}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Choose the global phase', tex:'e^{i(\\phi+\\lambda)/2}\\,R_{z}(\\phi)R_{y}(\\theta)R_{z}(\\lambda)=\\begin{bmatrix}c&-e^{i\\lambda}s\\\\e^{i\\phi}s&e^{i(\\phi+\\lambda)}c\\end{bmatrix}=U(\\theta,\\phi,\\lambda)',
        note:'This phase makes the top-left entry real and not negative, so $|U_{00}|=\\cos\\frac{\\theta}{2}$ fixes $\\theta$. For $0<\\theta<\\pi$ the other phases fix $\\phi$ and $\\lambda$; at $\\theta=0$ or $\\pi$ only a combination of the two is fixed.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.3.3 -- */
{ id:'m4-ugate', module:'M4', nav:'The U Gate', title:'The U Gate',
  objective:'Read the standard three-parameter gate matrix and recover the named gates from it.',
  keywords:'u gate three parameters theta phi lambda instruction set native gate qiskit parameterised unitary',
  src:'L7 · arbitrary single-qubit gates and Euler angles', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Composing gates'},
  {t:'title', text:'The U Gate'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figU(),
      caption:'The four entries. The first column is the state the gate prepares from $|0\\rangle$; the second is what it does to $|1\\rangle$.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Libraries fix the phase differently', html:'Two programs can print two matrices for one rotation, differing by $e^{i\\alpha}$. When copying a gate, compare what it does to $|0\\rangle$ and to $|1\\rangle$, not the entries.'}]},
  ], right:[
    {t:'eq', key:true, label:'Three-parameter gate', tex:'U(\\theta,\\phi,\\lambda) = \\begin{bmatrix} \\cos\\frac{\\theta}{2} & -e^{i\\lambda}\\sin\\frac{\\theta}{2} \\\\[2pt] e^{i\\phi}\\sin\\frac{\\theta}{2} & e^{i(\\phi+\\lambda)}\\cos\\frac{\\theta}{2}\\end{bmatrix}',
      note:'The ZYZ form written as one matrix, with the global phase fixed by a convention. Applied to $|0\\rangle$ it gives $\\cos\\frac{\\theta}{2}|0\\rangle+e^{i\\phi}\\sin\\frac{\\theta}{2}|1\\rangle$, so $\\theta$ and $\\phi$ are the Bloch angles of the state it prepares.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} U\\!\\left(\\tfrac{\\pi}{2},0,\\pi\\right) &= \\tfrac{1}{\\sqrt2}\\begin{bmatrix}1 & -e^{i\\pi}\\\\ e^{i0} & e^{i\\pi}\\end{bmatrix} = \\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix} = H \\\\ X &= U(\\pi,0,\\pi), \\qquad P(\\varphi) = U(0,\\varphi,0) \\end{aligned}',
        note:'Every named gate of the chapter is a setting of the three dials. The columns are orthonormal for every setting, so every setting is a valid gate.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$U(\\pi/2,\\,\\pi/2,\\,0)$ is applied to $|0\\rangle$.<div class="nsep"></div>Which state comes out?',
        ask:{key:'m4-ugate', choices:['$|{+}i\\rangle$','$|{+}\\rangle$','$|{-}i\\rangle$'], answer:0,
          why:'The first column is $\\cos\\frac{\\pi}{4}|0\\rangle+e^{i\\pi/2}\\sin\\frac{\\pi}{4}|1\\rangle=\\tfrac{1}{\\sqrt2}(|0\\rangle+i|1\\rangle)$.'}}]}
  ]}
]},

/* Worked example: finding the three parameters and the global phase of the Y gate. */
{ id:'m4-ugate-ex', module:'M4', nav:'Worked example · the Y gate as a U gate', title:'Worked Example: The Y Gate as a U Gate',
  objective:'Find the three parameters and the global phase that write the Y gate as a three-parameter gate.',
  keywords:'worked example u gate parameters Y gate global phase matching entries theta phi lambda',
  src:'L7 · arbitrary single-qubit gates and Euler angles', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: The Y Gate as a U Gate'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figU(),
      caption:'The four entries of the three-parameter gate. The example matches them to the entries of $Y$, one at a time.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Concluding that $Y$ is not a $U$ gate because $U_{10}=e^{i\\phi}$ can never equal $i$ with $\\phi=0$. Allow the global phase first: only the gate up to $e^{i\\alpha}$ has to match.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$Y=\\begin{bmatrix}0&-i\\\\i&0\\end{bmatrix}$ is to be written as $e^{i\\alpha}U(\\theta,\\phi,\\lambda)$.<div class="nsep"></div>What is $\\theta$?',
      ask:{key:'m4-ugate-ex', choices:['$\\pi$','$\\pi/2$','$0$'], answer:0,
        why:'$|Y_{00}|=0=\\cos(\\theta/2)$, so $\\theta=\\pi$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The polar parameter', tex:'|Y_{00}|=0=\\cos\\tfrac{\\theta}{2}\\;\\Longrightarrow\\;\\theta=\\pi,\\qquad U(\\pi,\\phi,\\lambda)=\\begin{bmatrix}0&-e^{i\\lambda}\\\\e^{i\\phi}&0\\end{bmatrix}',
        note:'A global phase cannot change a modulus, so the top-left entry fixes $\\theta$ alone.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Match the two phases', tex:'e^{i\\alpha}e^{i\\phi}=i,\\qquad e^{i\\alpha}e^{i\\lambda}=i\\;\\Longrightarrow\\;\\alpha=\\tfrac{\\pi}{2},\\;\\phi=\\lambda=0',
        note:'The bottom-left entry gives the first equation and the top-right entry, minus sign included, the second. Only $\\alpha+\\phi$ and $\\alpha+\\lambda$ are fixed, so pick $\\alpha=\\pi/2$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Check', tex:'i\\,U(\\pi,0,0)=i\\begin{bmatrix}0&-1\\\\1&0\\end{bmatrix}=\\begin{bmatrix}0&-i\\\\i&0\\end{bmatrix}=Y',
        note:'On one qubit the factor $i$ is invisible, so $U(\\pi,0,0)$ and $Y$ are the same gate. Under a control they are not.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.L1 --- */
{ id:'m4-lab-g', module:'M4', nav:'Laboratory G \u2014 A Gate Sequence on the Sphere', title:'Laboratory G \u2014 A Gate Sequence on the Sphere',
  objective:'Let the reader build a single-qubit sequence and follow the Bloch vector through it.',
  keywords:'laboratory gate sequence bloch vector path intermediate states net rotation axis angle composition order',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Composing gates'},
  {t:'title', text:'Laboratory G \u2014 A Gate Sequence on the Sphere'},
  {t:'small', html:'Build a sequence by pressing gates and watch where the Bloch vector goes. The left panel is the sphere with the path on it; the right panel is the three components against the step number, so every intermediate state can be read exactly. Find a pair of gates whose order changes the answer, and a sequence of four or more whose net effect is still one rotation.'},
  {t:'lab', id:'G'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m4-code-compose', module:'M4', nav:'Composing Gates in Code', title:'Composing Gates in Code',
  objective:'Multiply gates in the order they run, recover the Euler angles of a gate, and build the named gates from the three-parameter gate.',
  keywords:'code qiskit numpy program circuit order matrix product euler zyz angles u gate run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 4 · Composing gates'},
  {t:'title', text:'Composing Gates in Code'},
  {t:'raw', html:()=>CODEBANK.page('m4-code-compose')}
]},

/* ---------------------------------------------------------------- 4.4.1 -- */
{ id:'m4-rev', module:'M4', nav:'Reversible Computation', title:'Reversible Computation',
  objective:'Embed an irreversible Boolean function and a half adder in reversible gates, and state the extra wires they require.',
  keywords:'reversible computation irreversible AND XOR half adder sum carry landauer erasure bijection cnot toffoli embedding classical logic',
  src:'L7 · classical logic, information loss and reversible embeddings', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Reversible embeddings'},
  {t:'title', text:'Reversible Computation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figRev(),
      caption:'Two kinds of classical gate. AND erases two of its four inputs; CNOT only relabels them. A quantum gate has to be of the second kind.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Erasing a bit costs energy', html:'Landauer\u2019s argument ties the erasure of one unknown, equally likely bit to a minimum heat of $k_{B}T\\ln 2$. Inside a quantum circuit erasure is not allowed at all, because a unitary cannot erase.'}]},
  ], right:[
    {t:'eq', key:true, label:'Reversible embedding', tex:'\\begin{aligned} (a,\\,b) \\;&\\longmapsto\\; (a,\\;a\\oplus b) \\\\ |x\\rangle|y\\rangle \\;&\\longmapsto\\; |x\\rangle\\,|y\\oplus f(x)\\rangle \\end{aligned}',
      note:'AND sends four inputs to two outputs, so it cannot be undone and no unitary does it. The fix keeps the input beside the answer. The first line is its own inverse: it is the CNOT. The second works for any $f$, and chapter 6 calls it an oracle.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\text{half adder:} \\quad (a,b,0,0) \\;&\\longmapsto\\; (a,\\,b,\\,a\\oplus b,\\,ab) \\\\ \\text{two CNOTs write } a\\oplus b, &\\quad \\text{one Toffoli writes } ab \\end{aligned}',
        note:'Both inputs are kept, so every output names its input. Run the gates backwards: the Toffoli clears $ab$, the CNOTs clear $a\\oplus b$, and all four wires return to $(a,b,0,0)$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The Toffoli $|a\\,b\\,c\\rangle\\mapsto|a\\,b,\\;c\\oplus ab\\rangle$ acts on $|1\\,1\\,1\\rangle$.<div class="nsep"></div>What comes out?',
        ask:{key:'m4-rev', choices:['$|1\\,1\\,0\\rangle$','$|1\\,1\\,1\\rangle$','$|0\\,0\\,1\\rangle$'], answer:0,
          why:'$ab=1$, so the third bit is $1\\oplus 1=0$. A target that is not cleared first gets the answer added, not written.'}}]}
  ]}
]},

/* Worked example: the reversible half adder on the input 1, 1, and its undoing. */
{ id:'m4-rev-ex', module:'M4', nav:'Worked example · a reversible half adder', title:'Worked Example: A Reversible Half Adder',
  objective:'Run a reversible half adder gate by gate on one input and then run it backwards to clear the outputs.',
  keywords:'worked example half adder CNOT Toffoli sum carry reversible run backwards XOR AND',
  src:'L7 · classical logic, information loss and reversible embeddings', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Reversible Half Adder'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figRev(),
      caption:'AND loses information and CNOT does not. The adder keeps both inputs, so each gate in it is reversible.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing the sum onto $b$ itself with a CNOT from $a$. Then $b$ holds $a\\oplus b=0$ when the Toffoli reads it, and the carry comes out $1\\cdot0=0$ instead of $1$.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'The wires $(a,b,s,c)$ start as $(1,1,0,0)$. CNOTs from $a$ and from $b$ write into $s$; a Toffoli on $a,b$ writes into $c$.<div class="nsep"></div>What are $(s,c)$ at the end?',
      ask:{key:'m4-rev-ex', choices:['$(0,1)$','$(1,1)$','$(0,0)$'], answer:0,
        why:'$s=1\\oplus1=0$ and $c=1\\cdot1=1$: one plus one is $10$ in binary.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The two CNOTs write the sum', tex:'(1,1,0,0)\\;\\xrightarrow{\\;a\\to s\\;}\\;(1,1,1,0)\\;\\xrightarrow{\\;b\\to s\\;}\\;(1,1,0,0)',
        note:'Each CNOT adds its control into $s$. After both, $s=0\\oplus1\\oplus1=a\\oplus b=0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The Toffoli writes the carry', tex:'(1,1,0,0)\\;\\xrightarrow{\\;ab\\to c\\;}\\;(1,1,0,1)',
        note:'The Toffoli adds $ab=1$ into $c$. The inputs are still there, so the output names the input.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Run it backwards', tex:'(1,1,0,1)\\;\\xrightarrow{\\;ab\\to c\\;}\\;(1,1,0,0)\\;\\xrightarrow{\\;b\\to s\\;}\\;(1,1,1,0)\\;\\xrightarrow{\\;a\\to s\\;}\\;(1,1,0,0)',
        note:'Each of these gates is its own inverse, so the reverse circuit is the same gates in reverse order. All four wires return to the start.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.4.2 -- */
{ id:'m4-toffoli', module:'M4', nav:'The Toffoli Gate, Ancillas and Uncomputing', title:'The Toffoli Gate, Ancillas and Uncomputing',
  objective:'Explain uncomputation and say what goes wrong when a workspace is left dirty.',
  keywords:'toffoli ancilla uncompute garbage entangled workspace interference reversible circuit clean up bennett',
  src:'L7 · classical logic, information loss and reversible embeddings', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Reversible embeddings'},
  {t:'title', text:'The Toffoli Gate, Ancillas and Uncomputing'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figUncompute(),
      caption:'Compute, copy out, uncompute. The work is done twice, and the middle wire is clean at the end. Every oracle in chapter 6 is assumed to be built this way.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'A dirty ancilla fails silently', html:'No error, the state is normalised, and the circuit runs. What is lost is the cancellation every algorithm in chapter 6 needs, and the output looks like noise.'}]},
  ], right:[
    {t:'eq', key:true, label:'Uncompute', tex:'\\begin{aligned} V_{f}:\\quad \\sum_{x} c_{x}\\,|x\\rangle|0\\rangle \\;&\\longmapsto\\; \\sum_{x} c_{x}\\,|x\\rangle\\,|g(x)\\rangle \\\\ V_{f}^{\\dagger}\\,(\\text{copy})\\,V_{f}:\\quad |x\\rangle|0\\rangle|y\\rangle \\;&\\longmapsto\\; |x\\rangle|0\\rangle|y\\oplus f(x)\\rangle \\end{aligned}',
      note:'Extra qubits for the workings are <b>ancillas</b>, and they start in $|0\\rangle$. After $V_{f}$ each branch leaves a different value $g(x)$ there, so the register is entangled with the workings. Copying the answer out and running $V_{f}$ backwards returns the ancilla to $|0\\rangle$ in every branch.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\tfrac{1}{\\sqrt2}\\left(|0\\rangle+|1\\rangle\\right)|0\\rangle \\;&\\longmapsto\\; \\tfrac{1}{\\sqrt2}\\left(|0\\rangle|0\\rangle + |1\\rangle|1\\rangle\\right) \\\\ \\rho_{\\text{register}} &= I/2 \\end{aligned}',
        note:'The ancilla holds $g(x)=x$. Apply $H$ to the register and read it: with a clean ancilla the answer is $0$ every time; with this one it is a fair coin. Nothing was measured, and the interference is gone.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The register is $\\tfrac{1}{\\sqrt2}(|0\\rangle+|1\\rangle)$ and the ancilla holds $g(x)=0$ for both $x$. Then $H$ is applied to the register.<div class="nsep"></div>What is $p(0)$?',
        ask:{key:'m4-toffoli', choices:['$1$','$0.5$','$0$'], answer:0,
          why:'The ancilla is $|0\\rangle$ in both branches, so the two are not entangled. The register is still $|{+}\\rangle$, and $H|{+}\\rangle=|0\\rangle$.'}}]}
  ]}
]},

/* Worked example: a dirty ancilla ruins the interference, and uncomputing restores it. */
{ id:'m4-toffoli-ex', module:'M4', nav:'Worked example · a dirty ancilla', title:'Worked Example: A Dirty Ancilla',
  objective:'Follow a register with a dirty ancilla through a Hadamard, then uncompute first and compare the two readings.',
  keywords:'worked example ancilla uncompute entanglement interference hadamard probability register clean dirty',
  src:'L7 · classical logic, information loss and reversible embeddings', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Dirty Ancilla'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figUncompute(),
      caption:'The full pattern: compute, copy out, uncompute. The example has no copy wire, and Step 2 leaves out the uncompute stage to show what goes wrong.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Treating the ancilla as scratch that can be ignored. It is entangled with the register, and ignoring it is the same as tracing it out: the register becomes $I/2$.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'The register is $|{+}\\rangle_{r}$ and the ancilla $|0\\rangle_{a}$. A CNOT from $r$ to $a$ writes $g(x)=x$. Then $H$ acts on $r$, and $r$ is read.<div class="nsep"></div>What is $p(0)$?',
      ask:{key:'m4-toffoli-ex', choices:['$\\tfrac12$','$1$','$0$'], answer:0,
        why:'The two branches carry different ancilla values, so they no longer interfere.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Compute', tex:'\\tfrac{1}{\\sqrt2}\\left(|0\\rangle_{r}+|1\\rangle_{r}\\right)|0\\rangle_{a}\\;\\longmapsto\\;\\tfrac{1}{\\sqrt2}\\left(|0\\rangle_{r}|0\\rangle_{a}+|1\\rangle_{r}|1\\rangle_{a}\\right)',
        note:'The CNOT flips the ancilla only in the branch $x=1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Hadamard with the ancilla dirty', tex:'\\tfrac12\\left[|0\\rangle_{r}\\left(|0\\rangle_{a}+|1\\rangle_{a}\\right)+|1\\rangle_{r}\\left(|0\\rangle_{a}-|1\\rangle_{a}\\right)\\right],\\qquad p(0)=\\left\\|\\tfrac12\\left(|0\\rangle_{a}+|1\\rangle_{a}\\right)\\right\\|^{2}=\\tfrac12',
        note:'Expand $H|0\\rangle$ and $H|1\\rangle$ and group by the register. The two $|0\\rangle_{r}$ terms sit beside orthogonal ancilla states, so they do not interfere: their probabilities add, $\\tfrac14+\\tfrac14$.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Restart from Step 1 and uncompute first', tex:'\\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|11\\rangle\\right)\\;\\xrightarrow{\\;\\text{CNOT}\\;}\\;|{+}\\rangle_{r}|0\\rangle_{a}\\;\\xrightarrow{\\;H\\;}\\;|0\\rangle_{r}|0\\rangle_{a},\\qquad p(0)=1',
        note:'Take the state after Step 1, not the one after Step 2. The second CNOT clears the ancilla in both branches. The register is a product with it again, and the interference is back.'}]}
  ]}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m4-code-reversible', module:'M4', nav:'Reversible Embeddings in Code', title:'Reversible Embeddings in Code',
  objective:'Count what AND erases, build a half adder from CNOTs and a Toffoli, and compare a dirty ancilla with a clean one.',
  keywords:'code qiskit numpy program reversible and cnot toffoli half adder ancilla uncompute run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 4 · Reversible embeddings'},
  {t:'title', text:'Reversible Embeddings in Code'},
  {t:'raw', html:()=>CODEBANK.page('m4-code-reversible')}
]},

/* ---------------------------------------------------------------- 4.5.1 -- */
{ id:'m4-order', module:'M4', nav:'Qubit Ordering in Two-Qubit Gates', title:'Qubit Ordering in Two-Qubit Gates',
  objective:'Apply a one-qubit gate to a named qubit of a pair without ambiguity.',
  keywords:'qubit order convention tensor product significant bit index kron identity gate wrong qubit silent error',
  src:'L7 · qubit and bit-order conventions', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Two-qubit gates'},
  {t:'title', text:'Qubit Ordering in Two-Qubit Gates'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figOrder(),
      caption:'The four entries and their bit strings, and one gate applied to each qubit of $|10\\rangle$. One answer is $|11\\rangle$ and the other is $|00\\rangle$.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Test the order when a state moves', html:'Whenever a state or a gate moves between programs, prepare $|10\\rangle$, apply $X$ to the qubit you mean, and print the four amplitudes. It is the only reliable test.'}]},
  ], right:[
    {t:'eq', key:true, label:'Placement', tex:'\\begin{aligned} &|q_{1}q_{0}\\rangle, \\qquad x = 2q_{1}+q_{0} \\\\ &\\text{on } q_{0}: \\; I\\otimes A, \\qquad \\text{on } q_{1}: \\; A\\otimes I \\end{aligned}',
      note:'Chapter 3 fixed the order: the higher-numbered qubit is on the left, and entry $x$ of the column is the amplitude of the string $x$. Both placements are valid four-by-four gates and they do different things. A wrong choice gives a normalised state for a different experiment.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} (I\\otimes X)\\,|10\\rangle &= |11\\rangle \\\\ (X\\otimes I)\\,|10\\rangle &= |00\\rangle \\end{aligned}',
        note:'$|10\\rangle$ is the column $(0,0,1,0)$. $I\\otimes X$ flips $q_{0}$ and gives entry $3$; $X\\otimes I$ flips $q_{1}$ and gives entry $0$. The untouched qubit keeps its value, and that names which qubit moved.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$H$ is applied to $q_{1}$ of $|01\\rangle$.<div class="nsep"></div>Which entries of the column are non-zero?',
        ask:{key:'m4-order', choices:['$c_{1}$ and $c_{3}$','$c_{0}$ and $c_{1}$','$c_{2}$ and $c_{3}$'], answer:0,
          why:'$H\\otimes I$ turns the left bit into $0$ or $1$ and keeps $q_{0}=1$: the strings are $01$ and $11$, entries $1$ and $3$.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.5.2 -- */
{ id:'m4-cnot', module:'M4', nav:'The Controlled-NOT Gate', title:'The Controlled-NOT Gate',
  objective:'Write the CNOT matrix for a stated control and target and use it in both bases.',
  keywords:'cnot controlled not gate control target matrix permutation phase kickback X basis conjugation entangling',
  src:'L7 · the CNOT gate', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Two-qubit gates'},
  {t:'title', text:'The Controlled-NOT Gate'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCnot(),
      caption:'The circuit symbol and the permutation it performs. $q_{0}$ is drawn at the top, so this is $\\mathrm{CNOT}_{0\\to 1}$: the filled dot is the control and the crossed circle the target.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Phase kickback, two chapters early', html:'The target was prepared in an eigenstate of $X$, so the gate wrote a phase onto the control instead. Chapter 6 uses exactly this, on a larger register.'}]},
  ], right:[
    {t:'eq', key:true, label:'CNOT', tex:'\\begin{aligned} &|c\\rangle|t\\rangle \\;\\longmapsto\\; |c\\rangle\\,|c\\oplus t\\rangle \\\\ &\\mathrm{CNOT}_{0\\to 1} = \\begin{bmatrix}1&0&0&0\\\\0&0&0&1\\\\0&0&1&0\\\\0&1&0&0\\end{bmatrix}, \\quad \\mathrm{CNOT}_{1\\to 0} = \\begin{bmatrix}1&0&0&0\\\\0&1&0&0\\\\0&0&0&1\\\\0&0&1&0\\end{bmatrix} \\end{aligned}',
      note:'The subscript reads control to target, in the basis order $|00\\rangle,|01\\rangle,|10\\rangle,|11\\rangle$. The first exchanges the second and fourth basis states, the second exchanges the third and fourth. A CNOT matrix without a named control and target is not yet a gate.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\mathrm{CNOT}_{0\\to 1}:\\quad |{-}\\rangle\\otimes\\left(\\alpha|0\\rangle+\\beta|1\\rangle\\right) \\;\\longmapsto\\; |{-}\\rangle\\otimes\\left(\\alpha|0\\rangle-\\beta|1\\rangle\\right)',
        note:'The target $q_{1}$ is in $|{-}\\rangle$. In the $|1\\rangle$ branch of the control the gate applies $X$, and $X|{-}\\rangle=-|{-}\\rangle$. The target comes out unchanged and the <b>control</b> has been hit with $Z$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$\\mathrm{CNOT}_{1\\to 0}$ acts on $|1\\rangle\\otimes|{+}\\rangle$, with $q_{1}=|1\\rangle$ the control.<div class="nsep"></div>What comes out?',
        ask:{key:'m4-cnot', choices:['$|1\\rangle\\otimes|{+}\\rangle$, unchanged','$|1\\rangle\\otimes|{-}\\rangle$','$\\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|11\\rangle\\right)$'], answer:0,
          why:'The control is $1$, so $X$ acts on $q_{0}$, and $X|{+}\\rangle=|{+}\\rangle$. Flipping the target changes nothing.'}}]}
  ]}
]},

/* Derivation: the CNOT as a sum of two branches, its columns, and phase kickback. */
{ id:'m4-cnot-b', module:'M4', nav:'The Controlled-NOT Gate (Derivation)', title:'The Controlled-NOT Gate (Derivation)',
  objective:'Write the CNOT as a sum over the two control branches, rebuild its matrix from that form, and derive phase kickback.',
  keywords:'derivation CNOT projector form branches columns matrix phase kickback minus state control target',
  src:'L7 · the CNOT gate', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Two-qubit gates'},
  {t:'title', text:'The Controlled-NOT Gate (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCnot(),
      caption:'Control $q_{0}$ at the top, target $q_{1}$ below. Step 1 writes this picture as two branches, one for each value of the control.'}
  ], right:[
    {t:'eq', label:'Step 1 · One term for each control value', tex:'\\mathrm{CNOT}_{0\\to1}=I\\otimes|0\\rangle\\langle0|+X\\otimes|1\\rangle\\langle1|',
      note:'The right factor acts on $q_{0}$, the control. When it is $|0\\rangle$ the target gets $I$; when it is $|1\\rangle$ the target gets $X$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Rebuild the columns', tex:'|00\\rangle\\mapsto|00\\rangle,\\quad|01\\rangle\\mapsto|11\\rangle,\\quad|10\\rangle\\mapsto|10\\rangle,\\quad|11\\rangle\\mapsto|01\\rangle',
        note:'Write $|q_{1}q_{0}\\rangle$. The two strings with $q_{0}=1$ swap: the gate exchanges basis states $1$ and $3$, counting from $0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Phase kickback', tex:'\\mathrm{CNOT}_{0\\to1}\\,|{-}\\rangle\\left(\\alpha|0\\rangle+\\beta|1\\rangle\\right)=\\alpha|{-}\\rangle|0\\rangle+\\beta\\left(X|{-}\\rangle\\right)|1\\rangle=|{-}\\rangle\\left(\\alpha|0\\rangle-\\beta|1\\rangle\\right)',
        note:'Apply each term of Step 1 to its branch. $X|{-}\\rangle=-|{-}\\rangle$, and the sign is moved onto the $|1\\rangle$ branch of the control.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.5.3 -- */
{ id:'m4-cz', module:'M4', nav:'The Controlled-Z Gate', title:'The Controlled-Z Gate',
  objective:'Write CZ and convert between it and CNOT with one Hadamard.',
  keywords:'controlled z gate cz symmetric diagonal locally equivalent hadamard conjugation native gate hardware',
  src:'L7 · the controlled-Z gate', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Two-qubit gates'},
  {t:'title', text:'The Controlled-Z Gate'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCz(),
      caption:'Two dots and no target, which is how the symmetry is drawn. Exchanging the two wires leaves the picture and the matrix unchanged; that is not true of the CNOT.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'A diagonal gate is not harmless', html:'It changes no $Z$ probability, so it looks inert. But its phase is relative between branches, and one later Hadamard turns it into a difference in probability.'}]},
  ], right:[
    {t:'eq', key:true, label:'Controlled-Z', tex:'\\begin{aligned} \\mathrm{CZ} &= \\operatorname{diag}(1,\\,1,\\,1,\\,-1) \\\\ &= \\left(H\\otimes I\\right)\\,\\mathrm{CNOT}_{0\\to 1}\\,\\left(H\\otimes I\\right) \\end{aligned}',
      note:'It multiplies $|11\\rangle$ by $-1$ and moves no computational-basis probability. It is symmetric in its two qubits, so "the control" is a habit, not a fact. $HXH=Z$ turns the flip on the target $q_{1}$ into a sign, so a machine with one of the two gates has both.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} \\mathrm{CZ}\\,|{+}\\rangle|{+}\\rangle &= \\tfrac12\\left(|00\\rangle+|01\\rangle+|10\\rangle-|11\\rangle\\right) \\\\ c_{0}c_{3}-c_{1}c_{2} &= -\\tfrac14-\\tfrac14 = -\\tfrac12 \\ne 0 \\end{aligned}',
        note:'Only the last term changes sign. The product test of chapter 3 fails, so the state is entangled: a gate that moves no computational-basis probability has entangled two qubits.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$\\mathrm{CZ}$ acts on $|1\\rangle\\otimes|{+}\\rangle$.<div class="nsep"></div>What comes out?',
        ask:{key:'m4-cz', choices:['$|1\\rangle\\otimes|{-}\\rangle$','$|1\\rangle\\otimes|{+}\\rangle$','an entangled state'], answer:0,
          why:'$q_{1}=1$, so $Z$ acts on $q_{0}$ and turns $|{+}\\rangle$ into $|{-}\\rangle$. With a definite control the output is still a product.'}}]}
  ]}
]},

/* Derivation: conjugating the target of a CNOT by Hadamards gives CZ, which is symmetric. */
{ id:'m4-cz-b', module:'M4', nav:'The Controlled-Z Gate (Derivation)', title:'The Controlled-Z Gate (Derivation)',
  objective:'Derive the controlled-Z from a CNOT and two Hadamards, and show that it does not depend on which qubit is the control.',
  keywords:'derivation controlled Z CNOT hadamard conjugation projector form symmetric diagonal',
  src:'L7 · the controlled-Z gate', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Two-qubit gates'},
  {t:'title', text:'The Controlled-Z Gate (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCz(),
      caption:'Two dots and no target. Step 3 is the algebra behind drawing it that way.'}
  ], right:[
    {t:'eq', label:'Step 1 · Conjugate the branch form', tex:'(H\\otimes I)\\left(I\\otimes|0\\rangle\\langle0|+X\\otimes|1\\rangle\\langle1|\\right)(H\\otimes I)=H^{2}\\otimes|0\\rangle\\langle0|+HXH\\otimes|1\\rangle\\langle1|',
      note:'The Hadamards act on $q_{1}$, the left factor, and pass through the right factor untouched.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Simplify', tex:'=I\\otimes|0\\rangle\\langle0|+Z\\otimes|1\\rangle\\langle1|=\\operatorname{diag}(1,1,1,-1)',
        note:'$H^{2}=I$ and $HXH=Z$. Only $|11\\rangle$ meets a $-1$: $q_{0}=1$ applies $Z$ to $q_{1}=1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The roles can swap', tex:'\\mathrm{CZ}=|0\\rangle\\langle0|\\otimes I+|1\\rangle\\langle1|\\otimes Z',
        note:'This form puts the control on $q_{1}$. It gives the same diagonal: the sign appears only when both bits are $1$. So the gate has no preferred control.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.5.4 -- */
{ id:'m4-swap', module:'M4', nav:'The SWAP Gate', title:'The SWAP Gate',
  objective:'Write the SWAP gate and build it from three CNOTs.',
  keywords:'swap gate exchange qubits three cnots connectivity routing transpilation coupling map cost depth',
  src:'L7 · the SWAP gate', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Two-qubit gates'},
  {t:'title', text:'The SWAP Gate'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSwap(),
      caption:'The three gates, with the middle one running the other way. The alternation makes the product an exchange rather than a repeated flip.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Why SWAP costs real gates', html:'On a chip, only neighbours can interact. A compiler moves a qubit along the chip with SWAPs, and each is three CNOTs with real error. If only the names need exchanging, renumber instead: that is free.'}]},
  ], right:[
    {t:'eq', key:true, label:'SWAP', tex:'\\begin{aligned} \\mathrm{SWAP}\\,|q_{1}q_{0}\\rangle &= |q_{0}q_{1}\\rangle, \\qquad \\mathrm{SWAP} = \\begin{bmatrix}1&0&0&0\\\\0&0&1&0\\\\0&1&0&0\\\\0&0&0&1\\end{bmatrix} \\\\ \\mathrm{SWAP} &= \\mathrm{CNOT}_{0\\to 1}\\;\\mathrm{CNOT}_{1\\to 0}\\;\\mathrm{CNOT}_{0\\to 1} \\end{aligned}',
      note:'SWAP exchanges the middle two entries. It sends products to products, so it creates no entanglement. When CNOT is the native two-qubit gate, one SWAP costs three of them.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'|10\\rangle \\;\\xrightarrow{\\;0\\to 1\\;}\\; |10\\rangle \\;\\xrightarrow{\\;1\\to 0\\;}\\; |11\\rangle \\;\\xrightarrow{\\;0\\to 1\\;}\\; |01\\rangle',
        note:'In the order the gates run. The first has its control on $q_{0}=0$ and does nothing. The second flips $q_{0}$. The third flips $q_{1}$. The pair has been exchanged.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'SWAP acts on $|{+}\\rangle\\otimes|0\\rangle$, with $q_{1}$ in $|{+}\\rangle$.<div class="nsep"></div>What comes out?',
        ask:{key:'m4-swap', choices:['$\\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|01\\rangle\\right)$','$\\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|10\\rangle\\right)$','$\\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|11\\rangle\\right)$'], answer:0,
          why:'The two qubits change places: $|0\\rangle\\otimes|{+}\\rangle$, which has $q_{1}=0$ in both terms. The input was $\\tfrac{1}{\\sqrt2}(|00\\rangle+|10\\rangle)$.'}}]}
  ]}
]},

/* Derivation: three CNOTs exchange two bits, shown with XOR algebra. */
{ id:'m4-swap-b', module:'M4', nav:'The SWAP Gate (Derivation)', title:'The SWAP Gate (Derivation)',
  objective:'Derive that three alternating CNOTs exchange two qubits, using the algebra of XOR on the basis strings.',
  keywords:'derivation swap three CNOTs XOR algebra exchange bits linear superposition',
  src:'L7 · the SWAP gate', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Two-qubit gates'},
  {t:'title', text:'The SWAP Gate (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSwap(),
      caption:'Three CNOTs with the middle one reversed. The steps beside it follow two general bits through them.'}
  ], right:[
    {t:'eq', label:'Step 1 · The first CNOT', tex:'|a\\,b\\rangle\\;\\xrightarrow{\\;0\\to1\\;}\\;|a\\oplus b,\\;b\\rangle',
      note:'Write $|q_{1}q_{0}\\rangle=|a\\,b\\rangle$. The control $q_{0}=b$ is added into $q_{1}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The middle CNOT', tex:'|a\\oplus b,\\;b\\rangle\\;\\xrightarrow{\\;1\\to0\\;}\\;|a\\oplus b,\\;b\\oplus a\\oplus b\\rangle=|a\\oplus b,\\;a\\rangle',
        note:'Now $q_{1}$ is the control. $b\\oplus b=0$, so $q_{0}$ is left holding $a$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The last CNOT', tex:'|a\\oplus b,\\;a\\rangle\\;\\xrightarrow{\\;0\\to1\\;}\\;|a\\oplus b\\oplus a,\\;a\\rangle=|b\\,a\\rangle',
        note:'Every basis string is exchanged. The gates are linear, so every superposition of strings is exchanged too.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.5.5 -- */
REAL_CHIP,

/* ---------------------------------------------------------------- 4.L3 --- */
{ id:'m4-lab-h3', module:'M4', nav:'Laboratory H3 — A Two-Qubit Gate on a Chosen Qubit', title:'Laboratory H3 — A Two-Qubit Gate on a Chosen Qubit',
  objective:'Let the reader run CNOT, CZ and SWAP on a chosen input and see which entry moved, for a chosen control and target.',
  keywords:'laboratory cnot cz swap control target qubit order chosen input which entry moved sign',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Two-qubit gates'},
  {t:'title', text:'Laboratory H3 — A Two-Qubit Gate on a Chosen Qubit'},
  {t:'small', html:'Pick a gate, an input bit for each qubit, and — for CNOT — which qubit is the control. Both panels are the four amplitudes, input on the left and output on the right, built from the gate’s own four-by-four matrix. Run $\\mathrm{CNOT}_{0\\to1}$ and $\\mathrm{CNOT}_{1\\to0}$ on the same input and compare which entry moved; that is the whole ordering trap of this section.'},
  {t:'lab', id:'H3'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m4-code-twoqubit', module:'M4', nav:'Two-Qubit Gates in Code', title:'Two-Qubit Gates in Code',
  objective:'Place a one-qubit gate on a named qubit, print the two CNOT matrices, and build CZ and SWAP from CNOTs.',
  keywords:'code qiskit numpy program qubit order kron cnot matrix control target cz swap run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 4 · Two-qubit gates'},
  {t:'title', text:'Two-Qubit Gates in Code'},
  {t:'raw', html:()=>CODEBANK.page('m4-code-twoqubit')}
]},

/* ---------------------------------------------------------------- 4.6.1 -- */
{ id:'m4-entangle', module:'M4', nav:'Entangling Gates', title:'Entangling Gates',
  objective:'Say why local gates cannot entangle and how much entanglement one CNOT makes.',
  keywords:'entangling gate local unitary schmidt coefficients invariant bell state preparation ebit cnot hadamard',
  src:'L7 · local gates, entangling gates and universality', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Entanglement from a gate'},
  {t:'title', text:'Entangling Gates'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figEntangle(),
      caption:'How much entanglement one CNOT makes, against the tilt $\\theta$ of the control. Zero at both ends, where the input is a basis state, and one bit in the middle.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'A circuit is not proof of entanglement', html:'On real hardware the output is entangled only if the gates were good enough. Showing it needs readings in more than one basis, with the uncertainty reported.'}]},
  ], right:[
    {t:'eq', key:true, label:'Local gates', tex:'\\left(U_{A}\\otimes U_{B}\\right)\\sum_{k}\\sqrt{\\lambda_{k}}\\,|u_{k}\\rangle|v_{k}\\rangle = \\sum_{k}\\sqrt{\\lambda_{k}}\\,\\left(U_{A}|u_{k}\\rangle\\right)\\left(U_{B}|v_{k}\\rangle\\right)',
      note:'A local gate turns the two Schmidt bases of chapter 3 and leaves the $\\lambda_{k}$ alone, so the entropy cannot change. <b>No one-qubit work creates entanglement.</b> A two-qubit gate that entangles some product input is needed (SWAP acts on both qubits and entangles nothing), and one CNOT is enough.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} |00\\rangle \\;\\xrightarrow{\\;I\\otimes R_{y}(\\theta)\\;}\\; &\\cos\\tfrac{\\theta}{2}|00\\rangle + \\sin\\tfrac{\\theta}{2}|01\\rangle \\\\ \\xrightarrow{\\;\\mathrm{CNOT}_{0\\to 1}\\;}\\; &\\cos\\tfrac{\\theta}{2}|00\\rangle + \\sin\\tfrac{\\theta}{2}|11\\rangle \\end{aligned}',
        note:'At $\\theta=90^{\\circ}$ this is $|\\Phi^{+}\\rangle$ and $S=1$ bit. At $\\theta=60^{\\circ}$, $\\lambda=0.75$ and $0.25$, so $S=0.8113$ bits. At $\\theta=0$ the same gate makes a product: a gate is entangling if it entangles <b>some</b> input.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'At $\\theta=60^{\\circ}$, a Hadamard is added on each qubit after the CNOT.<div class="nsep"></div>What is $S(\\rho_{A})$ now?',
        ask:{key:'m4-entangle', choices:['$0.8113$ bits, unchanged','$1$ bit','$0$ bits'], answer:0,
          why:'$H\\otimes H$ is a local gate, so the Schmidt coefficients $0.75$ and $0.25$ do not change, and neither does $S$.'}}]}
  ]}
]},

/* Worked example: the entanglement made by one CNOT on a tilted control. */
{ id:'m4-entangle-ex', module:'M4', nav:'Worked example · entanglement from a tilted control', title:'Worked Example: Entanglement From a Tilted Control',
  objective:'Follow a tilt and a CNOT on two qubits, find the reduced state, and compute its entropy.',
  keywords:'worked example entangling gate CNOT tilt Ry reduced state schmidt coefficients entropy bits',
  src:'L7 · local gates, entangling gates and universality', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Entanglement From a Tilted Control'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figEntangle(),
      caption:'Entanglement made by one CNOT against the tilt. The example is the point $\\theta=60^{\\circ}$.'},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Putting the amplitudes $0.866$ and $0.5$ into the entropy formula. The entropy takes the eigenvalues of $\\rho$, which are their squares.'}]}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$|00\\rangle$, then $R_{y}(60^{\\circ})$ on $q_{0}$, then $\\mathrm{CNOT}_{0\\to1}$.<div class="nsep"></div>What is the entropy of either qubit?',
      ask:{key:'m4-entangle-ex', choices:['$\\approx0.811$ bits','$1$ bit','$0$ bits'], answer:0,
        why:'The reduced state is $\\operatorname{diag}(0.75,0.25)$, whose entropy is about $0.811$ bits.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Tilt, then entangle', tex:'|00\\rangle\\;\\to\\;\\cos30^{\\circ}|00\\rangle+\\sin30^{\\circ}|01\\rangle\\;\\to\\;\\tfrac{\\sqrt3}{2}|00\\rangle+\\tfrac12|11\\rangle',
        note:'$R_{y}(60^{\\circ})$ uses half the angle. The CNOT flips $q_{1}$ in the branch where $q_{0}=1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The reduced state', tex:'\\rho=\\operatorname{diag}\\left(\\tfrac34,\\;\\tfrac14\\right)',
        note:'The state is already in Schmidt form, so tracing out one qubit leaves the squared coefficients on the diagonal.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The entropy', tex:'S=-\\tfrac34\\log_{2}\\tfrac34-\\tfrac14\\log_{2}\\tfrac14\\approx0.311+0.5=0.811\\text{ bits}',
        note:'$-\\tfrac14\\log_{2}\\tfrac14=\\tfrac12$ exactly, and $-\\tfrac34\\log_{2}\\tfrac34\\approx0.311$. Between zero and one bit: the pair is entangled, but not maximally.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.L2 --- */
{ id:'m4-lab-h', module:'M4', nav:'Laboratory H \u2014 The Bell Circuit', title:'Laboratory H \u2014 The Bell Circuit',
  objective:'Let the reader run the Bell circuit and watch the joint state and both reduced states.',
  keywords:'laboratory bell circuit hadamard cnot joint state reduced states entropy four bell states input bits',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Entanglement from a gate'},
  {t:'title', text:'Laboratory H \u2014 The Bell Circuit'},
  {t:'small', html:'Two input bits, one tilt and one phase, and the circuit of the last scene. The left panel is the joint state at the chosen stage, drawn as the four amplitudes; the right panel is the entanglement against the tilt. The readout carries both reduced states. Three things to find: the four input bit patterns give the four Bell states, the phase control moves the joint state without changing the entanglement at all, and there is exactly one tilt at which the output is a product.'},
  {t:'lab', id:'H'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m4-code-entangle', module:'M4', nav:'Entanglement from a Gate in Code', title:'Entanglement from a Gate in Code',
  objective:'Measure the entanglement one CNOT makes against the tilt it is handed, and check that a local gate cannot change it.',
  keywords:'code qiskit numpy program cnot entanglement entropy schmidt local gate bell states run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 4 · Entanglement from a gate'},
  {t:'title', text:'Entanglement from a Gate in Code'},
  {t:'raw', html:()=>CODEBANK.page('m4-code-entangle')}
]},

/* ---------------------------------------------------------------- 4.7.1 -- */
{ id:'m4-univ', module:'M4', nav:'Universal Gate Sets', title:'Universal Gate Sets',
  objective:'State a universal gate set and say what universality costs in circuit length.',
  keywords:'universal gate set clifford T solovay kitaev approximation exact synthesis discrete continuous cost',
  src:'L7 · local gates, entangling gates and universality', steps:3, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Universality'},
  {t:'title', text:'Universal Gate Sets'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figUniv(),
      caption:'The two claims. Both hold up to a global phase. The exact one needs every one-qubit gate; the approximate one uses four fixed gates and a length budget, and other finite sets also work. Both need an entangling gate.'},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Universal does not mean fast', html:'Every unitary can be approximated, but almost none by a <b>short</b> circuit: a generic $n$-qubit unitary needs a circuit exponential in $n$. Universality makes a machine programmable, not fast.'}]},
  ], right:[
    {t:'eq', key:true, label:'Two statements', tex:'\\begin{aligned} \\left\\{\\text{one-qubit gates}\\right\\} \\cup \\left\\{\\mathrm{CNOT}\\right\\} \\;&\\Longrightarrow\\; \\text{every unitary, exactly} \\\\ \\left\\{H,\\;S,\\;T,\\;\\mathrm{CNOT}\\right\\} \\;&\\Longrightarrow\\; \\text{every unitary, to any } \\varepsilon > 0 \\\\ &\\qquad\\text{(both up to a global phase)} \\end{aligned}',
      note:'Four fixed gates make only countably many circuits, and the unitaries are not countable, so the second claim can only be approximate. Both claims hold up to a global phase, which no measurement can see. The Solovay&#8211;Kitaev result says the length grows like a power of $\\log(1/\\varepsilon)$: accuracy is bought with depth.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example', tex:'\\begin{aligned} S\\,X\\,S^{\\dagger} &= Y \\\\ T\\,X\\,T^{\\dagger} &= \\tfrac{1}{\\sqrt2}\\left(X+Y\\right) \\end{aligned}',
        note:'$H$, $S$ and CNOT send Pauli operators to Pauli operators. They form the Clifford group, and Clifford circuits can be simulated classically. $T$ sends $X$ to a linear combination of two Paulis: it is the gate of the set that leaves the group, and in a fault-tolerant machine the costly one.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A machine offers only $H$, $S$ and CNOT.<div class="nsep"></div>Is its gate set universal?',
        ask:{key:'m4-univ', choices:['No: every circuit is a Clifford circuit','Yes, exactly','Yes, to any accuracy'], answer:0,
          why:'Every product of these gates sends Paulis to Paulis, so no circuit can come close to $T$. Adding $T$ is what makes the set universal.'}}]}
  ]}
]},

/* Derivation: conjugating X by a phase gate turns it about z; S keeps it a Pauli, T does not. */
{ id:'m4-univ-b', module:'M4', nav:'Universal Gate Sets (Derivation)', title:'Universal Gate Sets (Derivation)',
  objective:'Derive what a phase gate does to X under conjugation, and show that S keeps it a Pauli while T does not.',
  keywords:'derivation clifford conjugation phase gate S T X Y rotation about z non clifford universality',
  src:'L7 · local gates, entangling gates and universality', steps:2, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Universality'},
  {t:'title', text:'Universal Gate Sets (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figUniv(),
      caption:'Exact and approximate universality. Step 3 shows the one property that puts $T$ outside the Clifford gates.'}
  ], right:[
    {t:'eq', label:'Step 1 · Conjugate X by a phase gate', tex:'P(\\varphi)\\,X\\,P(\\varphi)^{\\dagger}=\\begin{bmatrix}1&0\\\\0&e^{i\\varphi}\\end{bmatrix}\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix}\\begin{bmatrix}1&0\\\\0&e^{-i\\varphi}\\end{bmatrix}=\\begin{bmatrix}0&e^{-i\\varphi}\\\\e^{i\\varphi}&0\\end{bmatrix}',
      note:'The left factor multiplies the second row by $e^{i\\varphi}$; the right factor multiplies the second column by $e^{-i\\varphi}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Write it in Paulis', tex:'\\begin{bmatrix}0&e^{-i\\varphi}\\\\e^{i\\varphi}&0\\end{bmatrix}=\\cos\\varphi\\,X+\\sin\\varphi\\,Y',
        note:'$\\cos\\varphi X+\\sin\\varphi Y$ has off-diagonal entries $\\cos\\varphi\\mp i\\sin\\varphi$. The axis of $X$ has turned by $\\varphi$ about $z$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · S and T', tex:'S\\,X\\,S^{\\dagger}=Y,\\qquad T\\,X\\,T^{\\dagger}=\\tfrac{1}{\\sqrt2}\\left(X+Y\\right)',
        note:'$\\varphi=\\pi/2$ lands on a Pauli. $\\varphi=\\pi/4$ lands between two, so $T$ is not a Clifford gate.'}]}
  ]}
]},

/* ---------------------------------------------------------------- 4.L4 --- */
{ id:'m4-lab-h4', module:'M4', nav:'Laboratory H4 — Reaching a Target with H and T', title:'Laboratory H4 — Reaching a Target with H and T',
  objective:'Let the reader grow a word in H and T and watch its distance from a chosen target rotation, and see the floor a Clifford-only word cannot pass.',
  keywords:'laboratory universality solovay kitaev clifford H T word length distance target approximation floor',
  steps:0, slide:true, blocks:[
  {t:'eyebrow', text:'Module 4 · Universality'},
  {t:'title', text:'Laboratory H4 — Reaching a Target with H and T'},
  {t:'small', html:'Build a word of up to eight letters and watch its net gate’s distance from a chosen target, computed fresh from the matrix product at every length. Switch the alphabet to H and S only, with the off-Clifford target selected: the distance stops falling however long the word grows, because no product of Cliffords can leave the Clifford group. Put T back and the same target is reached exactly, in one letter.'},
  {t:'lab', id:'H4'}
]},

/* ---------------------------------------------------------------- code --- */
{ id:'m4-code-univ', module:'M4', nav:'Universality in Code', title:'Universality in Code',
  objective:'Approximate a rotation with a word in H and T, watch the error fall as the word grows, and see T leave the Clifford group.',
  keywords:'code qiskit numpy program clifford T approximation error solovay kitaev universality run',
  slide:true, steps:0, budget:'a code page: the programs print their own results', blocks:[
  {t:'eyebrow', text:'Module 4 · Universality'},
  {t:'title', text:'Universality in Code'},
  {t:'raw', html:()=>CODEBANK.page('m4-code-univ')}
]},

/* ---------------------------------------------------------------- 4.7.1 -- */
{ id:'m4-quick', module:'M4', nav:'Quick Check', title:'Quick Check',
  objective:'Check the module ideas with twelve short predictions.',
  keywords:'quick check predict bloch sphere cardinal states overlap phase double cover hadamard gate order euler cnot',
  budget:'A set of twelve prediction cards; the questions carry no figure.',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Quick check'},
  {t:'title', text:'Quick Check'},
  {t:'grid', cols:4, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Bloch vector', html:'$|\\psi\\rangle=\\tfrac{\\sqrt3}{2}|0\\rangle+\\tfrac12|1\\rangle$. Find $r_{z}$.',
      ask:{key:'m4-qc0', choices:['$0.5$','$-0.5$','$0.866$'], answer:0,
        why:'$0.75-0.25$.'}}],
    [{t:'note', kind:'def', head:'The six states', html:'$\\mathbf{r}=(0,1,0)$. Which state?',
      ask:{key:'m4-qc1', choices:['$|{+}i\\rangle$','$|{-}i\\rangle$','$|{+}\\rangle$'], answer:0,
        why:'$+\\hat{y}$ is $Y$\'s $+1$ eigenstate.'}}],
    [{t:'note', kind:'def', head:'Overlap on the sphere', html:'$\\mathbf{r}=(0,0,1)$, $\\mathbf{s}=(0,0.6,0.8)$. Find the overlap.',
      ask:{key:'m4-qc2', choices:['$0.9$','$0.8$','$0.36$'], answer:0,
        why:'$\\tfrac12(1+0.8)$.'}}],
    [{t:'note', kind:'def', head:'Global phase', html:'Which state is $-|0\\rangle$?',
      ask:{key:'m4-qc3', choices:['$|0\\rangle$','$|1\\rangle$','Not $|0\\rangle$'], answer:0,
        why:'A global phase is the same state.'}}],
    [{t:'note', kind:'def', head:'Double cover', html:'Find the gate $R_{y}(8\\pi)$.',
      ask:{key:'m4-qc4', choices:['$I$','$-I$','$-iY$'], answer:0,
        why:'Four full turns: even.'}}],
    [{t:'note', kind:'def', head:'Hadamard on the sphere', html:'$\\mathbf{r}=(0.6,0,-0.8)$, apply $H$. New $r_x$?',
      ask:{key:'m4-qc5', choices:['$-0.8$','$0.6$','$0.8$'], answer:0,
        why:'$H$ swaps $x$ and $z$.'}}],
    [{t:'note', kind:'def', head:'Phase gates', html:'$T$ applied twice to $|{+}\\rangle$. Which state?',
      ask:{key:'m4-qc6', choices:['$|{+}i\\rangle$','$|{-}i\\rangle$','$|{-}\\rangle$'], answer:0,
        why:'$T^{2}=S$ carries $x$ to $y$.'}}],
    [{t:'note', kind:'def', head:'Gate order', html:'$H$ then $Z$ on $|0\\rangle$. Result?',
      ask:{key:'m4-qc7', choices:['$|{-}\\rangle$','$|{+}\\rangle$','$|1\\rangle$'], answer:0,
        why:'$Z$ acts last: $ZH|0\\rangle$.'}}],
    [{t:'note', kind:'def', head:'Euler angles', html:'$Z$ in ZYZ form. Find $\\theta$.',
      ask:{key:'m4-qc8', choices:['$0$','$\\pi$','$\\pi/2$'], answer:0,
        why:'$Z$ is diagonal already.'}}],
    [{t:'note', kind:'def', head:'The U gate', html:'$U(\\pi,0,0)$ on $|0\\rangle$. Which state?',
      ask:{key:'m4-qc9', choices:['$|1\\rangle$','$|0\\rangle$','$i|1\\rangle$'], answer:0,
        why:'This setting is $X$.'}}],
    [{t:'note', kind:'def', head:'Two-qubit ordering', html:'$X$ on $q_{0}$ of $|10\\rangle$. Which state?',
      ask:{key:'m4-qc10', choices:['$|11\\rangle$','$|00\\rangle$','$|01\\rangle$'], answer:0,
        why:'$I\\otimes X$ flips $q_{0}$.'}}],
    [{t:'note', kind:'def', head:'CNOT and entanglement', html:'$\\mathrm{CNOT}_{0\\to1}$ on $|0\\rangle{\\otimes}|{+}\\rangle$, $q_{0}$ control. Result?',
      ask:{key:'m4-qc11', choices:['$\\Phi^{+}$','unchanged','$\\Psi^{+}$'], answer:0,
        why:'A superposed control entangles.'}}]
  ]}
]},

/* ---------------------------------------------------------------- 4.8.1 -- */
{ id:'m4-synth', module:'M4', nav:'Summary', title:'Summary',
  objective:'Collect the objects this chapter added and the four errors it exists to prevent.',
  keywords:'summary module 4 review bloch sphere rotation gates euler cnot cz swap order universality clifford',
  steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Summary'},
  {t:'title', text:'Summary'},
  {t:'fig', frame:true, svg:()=>figLadder(),
    caption:'The chapter as one ladder. A qubit becomes a point, a gate becomes a motion of that point, a circuit becomes a sequence of motions, and a pair needs one gate that no sequence of single motions can imitate.'},
  {t:'grid', cols:4, gap:'20px', items:[
    [{t:'card', head:'The picture', items:[
      {t:'small', html:'$\\cos\\frac{\\theta}{2}|0\\rangle+e^{i\\varphi}\\sin\\frac{\\theta}{2}|1\\rangle$ sits at $\\mathbf{r}=(\\sin\\theta\\cos\\varphi,\\sin\\theta\\sin\\varphi,\\cos\\theta)$. Opposite points are orthogonal states: $|\\langle\\chi|\\psi\\rangle|^{2}=\\cos^{2}(\\Theta/2)$.'}]}],
    [{t:'card', head:'One-qubit gates', items:[
      {t:'small', html:'$R_{\\mathbf{n}}(\\alpha)$ turns $\\mathbf{r}$ about $\\mathbf{n}$ by $\\alpha$. Each Pauli is a half turn, $H$ a half turn about $(\\hat{x}+\\hat{z})/\\sqrt2$, $P(\\varphi)$ a turn about $z$. Three turns and a phase reach every gate.'}]}],
    [{t:'card', head:'Two qubits', items:[
      {t:'small', html:'$|q_{1}q_{0}\\rangle$ with $x=2q_{1}+q_{0}$; a gate on one qubit is $A\\otimes I$ or $I\\otimes A$. CNOT permutes, CZ writes a phase, SWAP costs three CNOTs, and a circuit reads left to right while its matrices multiply right to left.'}]}],
    [{t:'card', head:'What is enough', items:[
      {t:'small', html:'No local gate changes the Schmidt coefficients, so an entangling gate is needed, and one kind is enough. Every one-qubit gate plus CNOT is exactly universal; $H,S,T$ and CNOT reach any accuracy, paid for in depth.'}]}]
  ]},
  {t:'reveal', at:1, items:[
    {t:'grid', cols:2, gap:'24px', items:[
      [{t:'note', kind:'ok', head:'Six lines to be able to write without looking', html:'$\\mathbf{r}=(\\sin\\theta\\cos\\varphi,\\sin\\theta\\sin\\varphi,\\cos\\theta)$ &nbsp;·&nbsp; $R_{\\mathbf{n}}(\\alpha)=e^{-i\\alpha\\mathbf{n}\\cdot\\boldsymbol\\sigma/2}$ &nbsp;·&nbsp; $H=(X+Z)/\\sqrt2$ &nbsp;·&nbsp; $U=e^{i\\alpha}R_{z}(\\phi)R_{y}(\\theta)R_{z}(\\lambda)$ &nbsp;·&nbsp; $|c\\rangle|t\\rangle\\mapsto|c\\rangle|c\\oplus t\\rangle$ &nbsp;·&nbsp; $\\mathrm{CZ}=(H\\otimes I)\\,\\mathrm{CNOT}_{0\\to 1}\\,(H\\otimes I)$.'}],
      [{t:'note', kind:'warn', head:'Four errors that cost a whole question', html:'Reading the angle inside a rotation as the angle on the sphere, always wrong by two. Multiplying a circuit left to right. Dropping a global phase from a gate about to be controlled. And applying a one-qubit gate to the other qubit of a pair.'}]
    ]}
  ]},
  {t:'reveal', at:2, items:[
    {t:'note', kind:'def', head:'What comes next', html:'Chapter 5 runs these gates: how a circuit is executed, what a shot count buys against an exact statevector, and what a compiler does before the machine sees it. Then two protocols end to end, teleportation and Grover, using nothing beyond the gates written down here.'}
  ]}
]},

/* Four optional projects for students who want to try the module on their own
   computer. They carry no grade: each card gives an aim, what it practises, a
   few steps and what to look for. The briefs state no numerical answer, so
   they need no line in verify/. */
{ id:'m4-projects', module:'M4', nav:'Projects to Try', title:'Projects to Try',
  dark:true, objective:'Offer four optional projects that use this chapter\u2019s gates and Bloch-sphere picture in NumPy.',
  keywords:'projects numpy qiskit bloch sphere rotation composition entanglement universality clifford',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Projects'},
  {t:'title', text:'Projects to Try'},
  {t:'raw', html:()=>PROJECTS.deck('m4', [
    {title:'Draw the path a sequence really takes', glyph:PG.path,
     aim:'Build a Bloch-vector plotter from the gate matrices and trace a sequence step by step.',
     learn:['A one-qubit gate as a $2\\times2$ complex matrix, applied by hand.',
            'The Bloch vector of a state, from $r_a=\\langle\\psi|\\sigma_a|\\psi\\rangle$.',
            'That a product of one-qubit gates is one rotation, whatever the sequence.'],
     steps:['Write X, Y, Z, H, S and T as NumPy arrays and a function that multiplies a chosen sequence in the right order.',
            'Write a second function that takes a state vector and returns $(r_x,r_y,r_z)$ from the Pauli matrices.',
            'Run a sequence of six or more gates on $|0\\rangle$, print the Bloch vector after every step, and plot the path in 3D with Matplotlib.',
            'Diagonalise the net matrix and recover its rotation axis and angle from the eigenvector of eigenvalue $e^{i\\alpha/2}$.'],
     look:'The vector never leaves the unit sphere at any step, to machine precision. Two sequences that are permutations of each other usually land at different points — order matters exactly where laboratory G says it does.'},
    {title:'Measure how much one gate entangles', glyph:PG.ent,
     aim:'Reproduce the entanglement-against-tilt curve of this chapter from a two-qubit state vector, with no shortcut formula.',
     learn:['Building a two-qubit gate as a $4\\times4$ matrix from smaller pieces.',
            'The partial trace of a two-qubit density matrix.',
            'The von Neumann entropy of a $2\\times2$ reduced state.'],
     steps:['Build $R_y(\\theta)\\otimes I$ and $\\mathrm{CNOT}_{0\\to1}$ as $4\\times4$ NumPy arrays with `np.kron`.',
            'Apply both to $|00\\rangle$ for fifty values of $\\theta$ from $0$ to $\\pi$, and for each output form $\\rho=|\\psi\\rangle\\langle\\psi|$.',
            'Trace out one qubit by summing the two $2\\times2$ blocks the course defines, and get its eigenvalues.',
            'Plot $S=-\\sum_k\\lambda_k\\log_2\\lambda_k$ against $\\theta$ and compare the curve with Entangling Gates.'],
     look:'The curve is zero at $\\theta=0$ and $\\theta=\\pi$ and peaks at exactly one bit at $\\theta=\\pi/2$. Multiply the state by a random global phase before computing $\\rho$: the curve does not move, because a global phase cancels in $|\\psi\\rangle\\langle\\psi|$.'},
    {title:'Break the qubit order on purpose', glyph:PG.order,
     aim:'Apply a gate to the wrong qubit of a pair and see that the result is a different, equally valid state rather than an error.',
     learn:['`np.kron` order and this course\u2019s convention that the higher-numbered qubit sits on the left.',
            'That $I\\otimes X$ and $X\\otimes I$ are both unitary, so nothing catches a swap by construction.',
            'A test that tells the two apart: prepare $|10\\rangle$, apply the gate, print all four amplitudes.'],
     steps:['Build `IX = np.kron(I, X)` and `XI = np.kron(X, I)` and confirm both are unitary.',
            'Apply each to the four computational basis states and print which single entry moved every time.',
            'Take a Bell-state preparation circuit written for one qubit order and run it in the other order. Compare the two output states with `np.vdot`.',
            'Time yourself finding the swapped qubit in a ten-line circuit with no comments, using only the amplitude test.'],
     look:'Both gates are valid, normalised, reversible — nothing about the numbers alone says which one is wrong for a given circuit. Only comparing against the intended state catches it, which is why the scene\u2019s advice is to test with $|10\\rangle$ rather than to read the code.'},
    {title:'Find the length no short circuit can beat', glyph:PG.univ,
     aim:'Search for the shortest word in H and T that comes within a stated distance of a fixed target rotation, and watch the cost of accuracy grow.',
     learn:['A search over short words in a fixed gate alphabet.',
            'A distance between two one-qubit unitaries that ignores global phase.',
            'Why the search gets slower long before it gets impossible.'],
     steps:['Write `dist(U, V) = 1 - abs(np.trace(U.conj().T @ V)) / 2` for two-by-two unitaries.',
            'Fix a target such as $R_z(\\pi/5)$, which no short word of H and T reaches exactly.',
            'Enumerate every word of H and T up to length $L$ for $L=1,\\dots,10$, keep the best distance found at each $L$, and plot best distance against $L$.',
            'Repeat with an alphabet of H and S only, against the same target.'],
     look:'With H and T the best distance keeps falling, roughly by a constant factor for every few extra letters — a numerical look at the Solovay\u2013Kitaev bound. With H and S only, the curve goes flat: the target is off the Clifford group and no word of Cliffords can approach it.'}
  ])}
]},

/* ---------------------------------------------------------------- 4.8.2 -- */
{ id:'m4-shapes', module:'M4', nav:'Question Types', title:'Question Types',
  objective:'Name the recurring question types of chapter 4 and the method each is answered by.',
  keywords:'question types taxonomy shapes method examination practice bloch rotation sequence decomposition two qubit',
  steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · Summary and practice'},
  {t:'title', text:'Question Types'},
  {t:'small', html:'Six shapes keep coming back, and a seventh — a <b>full-length question</b> — puts three to five of them in one statement, usually as one circuit followed from its input to a reported probability. Name the shape before starting; the method for each is fixed.'},
  {t:'grid', cols:3, gap:'22px', items:[
    [{t:'drilltypes', module:'M4', from:0, to:2}],
    [{t:'drilltypes', module:'M4', from:2, to:4}],
    [{t:'drilltypes', module:'M4', from:4, to:6}]
  ]},
  {t:'reveal', at:1, items:[
    {t:'note', kind:'ok', head:'The check that catches most of it', html:'A Bloch vector of a pure state has length one, a gate matrix has orthonormal columns, a rotation never changes the length of anything, probabilities add to one, and a local gate never changes an entanglement entropy. Five one-line tests, and between them they catch nearly every slip this chapter can produce.'}
  ]}
]}

];

window.SCENES_M4 = SC;
})();
