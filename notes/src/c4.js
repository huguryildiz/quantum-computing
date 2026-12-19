/* Course notes — Chapter 4.

   The reading edition of the artifact's chapter 4. It says the same things in
   the same order and is not a transcript: a scene builds in reveal steps and a
   page does not, so an argument that arrives in four steps on screen arrives
   here as one paragraph with the same intermediate lines shown.

   Every figure that carries an angle, a circle or a rotation is drawn in an
   isotropic frame — the same number of pixels to the unit on both axes — and
   the ratio is written in the comment above it. A Bloch sphere drawn as an
   ellipse is a lie about the one object this chapter exists to explain. */
(function(){
const P=PLOT, C=P.COL;
const D2R=Math.PI/180, R2=Math.SQRT1_2;

/* The drawing convention for every sphere below:

       (x, y, z)  ->  (x + 0.42 y,  z + 0.24 y).

   The plane of the page is the x-z plane and is drawn undistorted, so the
   great circle through |0>, |+>, |1> and |-> is a genuine circle and every
   angle read inside that plane is the true angle. The y direction is
   foreshortened and drawn up and to the right, which is what turns the equator
   into an ellipse — correctly, because a circle seen at an angle is one. */
const KY=0.42, KZ=0.24;
const pj=(x,y,z)=>[x+KY*y, z+KZ*y];

/* The shared frame: 440 px over an x span of 5.50 and 216 px over a y span of
   2.70, both 80 px to the unit. Wider than the ball needs, so the names have
   somewhere to go and the figure does not fill the page height. */
const sph=()=>P.Axes({w:492,h:268,xr:[-1.85,3.65],yr:[-1.35,1.35],
  pad:{l:26,r:26,t:26,b:26},xticksOverride:[],yticksOverride:[],
  grid:false,zeroAxes:false,arrows:false});

function rim(a){
  const p=[]; for(let i=0;i<=220;i++){ const s=2*Math.PI*i/220; p.push([Math.cos(s),Math.sin(s)]); }
  a.poly(p,{color:C.grid,width:1.5});
}
function equator(a){
  const p=[]; for(let i=0;i<=220;i++){ const t=2*Math.PI*i/220; p.push(pj(Math.cos(t),Math.sin(t),0)); }
  a.poly(p,{color:C.rule,width:1.0,dash:'4 4'});
}
function axes3(a,r){
  a.poly([[0,-r],[0,r]],{color:C.rule,width:1.1});
  a.poly([[-r,0],[r,0]],{color:C.rule,width:1.1});
  a.poly([[0,0],pj(0,r,0)],{color:C.rule,width:1.1});
}

/* One state on the sphere, with the two angles drawn at their true size. */
function sphere(){
  const a=sph(); rim(a); equator(a); axes3(a,1.22);
  const th=60*D2R, ph=135*D2R;
  const v=[Math.sin(th)*Math.cos(ph),Math.sin(th)*Math.sin(ph),Math.cos(th)];
  const mer=[]; for(let i=0;i<=120;i++){ const s=Math.PI*i/120;
    mer.push(pj(Math.sin(s)*Math.cos(ph),Math.sin(s)*Math.sin(ph),Math.cos(s))); }
  a.poly(mer,{color:C.dec.mid,width:1.3});
  const q=pj(v[0],v[1],v[2]);
  a.poly([[0,0],q],{color:C.in,width:2.4});
  a.point(q[0],q[1],{color:C.in,r:5});
  const arc=[]; for(let i=0;i<=40;i++){ const s=th*i/40;
    arc.push(pj(0.34*Math.sin(s)*Math.cos(ph),0.34*Math.sin(s)*Math.sin(ph),0.34*Math.cos(s))); }
  a.poly(arc,{color:C.h,width:1.7});
  a.note(-0.30,0.62,'\\theta',{fs:13,color:C.h,anchor:'end',tex:true});
  const az=[]; for(let i=0;i<=40;i++){ const t=ph*i/40; az.push(pj(0.46*Math.cos(t),0.46*Math.sin(t),0)); }
  a.poly(az,{color:C.mid,width:1.7});
  a.note(0.32,0.16,'\\varphi',{fs:13,color:C.mid,tex:true});
  a.note(0,1.28,'|0\\rangle',{fs:13,color:C.ink,anchor:'middle',tex:true});
  a.note(0,-1.28,'|1\\rangle',{fs:13,color:C.ink,anchor:'middle',dy:14,tex:true});
  a.note(1.30,0,'x',{fs:12,color:C.muted,dy:20,tex:true});
  /* The vertical axis is named just clear of the rim on the left. Naming it
     out at the far left, level with the centre, would put it on -x instead. */
  a.note(-0.16,1.04,'z',{fs:12,color:C.muted,anchor:'end',tex:true});
  const yq=pj(0,1.32,0);
  a.note(yq[0],yq[1],'y',{fs:12,color:C.muted,dx:8,dy:4,tex:true});
  a.note(q[0],q[1],'|\\psi\\rangle',{fs:13,color:C.in,dx:-10,dy:-10,anchor:'end',tex:true});
  return a.svg();
}

/* The six states that carry most of a first course. */
function cardinal(){
  const a=sph(); rim(a); equator(a); axes3(a,1.22);
  [[[0,0,1],'|0\\rangle',C.in,0,-26,'middle'],
   [[0,0,-1],'|1\\rangle',C.in,0,34,'middle'],
   [[1,0,0],'|{+}\\rangle',C.out,12,20,'start'],
   [[-1,0,0],'|{-}\\rangle',C.out,-12,20,'end'],
   [[0,1,0],'|{+}i\\rangle',C.mid,14,-8,'start'],
   [[0,-1,0],'|{-}i\\rangle',C.mid,-14,12,'end']].forEach(([v,l,col,dx,dy,an])=>{
    const q=pj(v[0],v[1],v[2]);
    a.poly([[0,0],q],{color:col,width:1.7});
    a.point(q[0],q[1],{color:col,r:5});
    a.note(q[0],q[1],l,{fs:13,color:col,dx,dy,anchor:an,tex:true});
  });
  a.note(1.80,0.70,'\\pm\\hat{z}: \\text{ the }Z\\text{ basis}',{fs:12,color:C.in,tex:true});
  a.note(1.80,0.30,'\\pm\\hat{x}: \\text{ the }X\\text{ basis}',{fs:12,color:C.out,tex:true});
  a.note(1.80,-0.10,'\\pm\\hat{y}: \\text{ the }Y\\text{ basis}',{fs:12,color:C.mid,tex:true});
  return a.svg();
}

/* The overlap against the angle on the sphere: the half angle, plotted. */
function half(){
  const a=P.Axes({w:420,h:290,xr:[0,180],yr:[0,1.12],
    xlabel:'\\Theta\\,(\\text{degrees})',ylabel:'|\\langle\\chi|\\psi\\rangle|^{2}',
    pad:{l:64,r:22,t:30,b:44},xtarget:4,ytarget:4});
  a.curve(d=>Math.cos(d*D2R/2)**2,{color:C.in,width:2.2});
  a.hline(0.5,{color:C.rule,width:1.2,dash:'4 4'});
  a.point(90,0.5,{color:C.h,r:5});
  a.note(96,0.66,'\\text{a coin}',{fs:12,color:C.h,tex:true});
  a.point(180,0,{color:C.out,r:5});
  a.note(178,0,'\\text{opposite}',{fs:12,color:C.out,dx:-6,dy:-26,anchor:'end',tex:true});
  return a.svg();
}

/* The double cover: what a rotation about the state's own axis leaves behind. */
function cover(){
  const a=P.Axes({w:420,h:290,xr:[0,4],yr:[-1.25,1.25],
    xlabel:'\\alpha/\\pi',ylabel:'\\operatorname{Re}\\,\\langle0|R_{z}(\\alpha)|0\\rangle',
    pad:{l:76,r:22,t:30,b:44},xtarget:4,ytarget:4});
  a.curve(u=>Math.cos(Math.PI*u/2),{color:C.mid,width:2.2});
  a.point(2,-1,{color:C.h,r:5});
  a.note(2.08,-1,'-I',{fs:12,color:C.h,dy:18,tex:true});
  a.point(4,1,{color:C.out,r:5});
  a.note(3.92,1,'I',{fs:12,color:C.out,dy:-10,anchor:'end',tex:true});
  return a.svg();
}

/* A rotation about a tilted axis, with the circle the vector is carried on. */
function rotation(){
  const a=sph(); rim(a); axes3(a,1.20);
  const b=35*D2R;
  const n=[Math.sin(b),0,Math.cos(b)];
  const e1=[Math.cos(b),0,-Math.sin(b)], e2=[0,1,0];
  const nq=pj(1.32*n[0],1.32*n[1],1.32*n[2]);
  a.poly([[0,0],nq],{color:C.h,width:2.2});
  a.note(nq[0],nq[1],'\\mathbf{n}',{fs:13,color:C.h,dx:6,dy:-6,tex:true});
  const r=[1,0,0];
  const dot=r[0]*n[0]+r[2]*n[2], sin=Math.sqrt(Math.max(0,1-dot*dot));
  const at=s=>[0,1,2].map(k=>dot*n[k]+sin*(Math.cos(s)*e1[k]+Math.sin(s)*e2[k]));
  const orb=[]; for(let i=0;i<=200;i++){ const p=at(2*Math.PI*i/200); orb.push(pj(p[0],p[1],p[2])); }
  /* Drawn in the amber of its own axis: in the fill tone it disappears. */
  a.poly(orb,{color:C.h,width:1.4,dash:'5 4'});
  a.poly([[0,0],[1,0]],{color:C.in,width:2.4}); a.point(1,0,{color:C.in,r:5});
  const rp=at(120*D2R), q2=pj(rp[0],rp[1],rp[2]);
  a.poly([[0,0],q2],{color:C.out,width:2.4}); a.point(q2[0],q2[1],{color:C.out,r:5});
  a.note(1.02,0,'\\mathbf{r}',{fs:13,color:C.in,dx:8,dy:20,tex:true});
  a.note(q2[0],q2[1],'\\mathbf{r}^{\\prime}',{fs:13,color:C.out,dx:8,dy:-6,tex:true});
  a.note(1.75,0.50,'\\text{carried round}',{fs:12,color:C.muted,tex:true});
  a.note(1.75,0.10,'\\text{the axis by } \\alpha',{fs:12,color:C.muted,tex:true});
  return a.svg();
}

/* The Hadamard axis, at a true 45 degrees because the frame is isotropic. */
function hadamard(){
  const a=sph(); rim(a); axes3(a,1.20);
  a.poly([[-1.30*R2,-1.30*R2],[1.30*R2,1.30*R2]],{color:C.h,width:2.2});
  a.note(1.30*R2,1.30*R2,'\\frac{\\hat{x}+\\hat{z}}{\\sqrt2}',{fs:12,color:C.h,dx:6,dy:-4,tex:true});
  a.poly([[0,0],[0,1]],{color:C.in,width:2.4}); a.point(0,1,{color:C.in,r:5});
  a.note(0,1.28,'|0\\rangle',{fs:12,color:C.in,anchor:'middle',tex:true});
  a.poly([[0,0],[1,0]],{color:C.out,width:2.4}); a.point(1,0,{color:C.out,r:5});
  a.note(1,0,'|{+}\\rangle',{fs:12,color:C.out,dx:8,dy:24,tex:true});
  /* the real orbit of z under the half turn: it leaves the page plane */
  const sw=[]; for(let i=0;i<=60;i++){ const t=Math.PI*i/60;
    sw.push(pj((1-Math.cos(t))/2,-Math.sin(t)*R2,(1+Math.cos(t))/2)); }
  a.poly(sw,{color:C.mid,width:1.5,dash:'3 4'});
  a.note(1.80,0.30,'\\text{a half turn about}',{fs:12,color:C.muted,tex:true});
  a.note(1.80,-0.10,'\\text{the diagonal}',{fs:12,color:C.muted,tex:true});
  return a.svg();
}

/* The phase gates, seen from above the north pole. */
function phases(){
  const a=sph();
  const r=[]; for(let i=0;i<=220;i++){ const s=2*Math.PI*i/220; r.push([Math.cos(s),Math.sin(s)]); }
  a.poly(r,{color:C.grid,width:1.5});
  a.poly([[-1.24,0],[1.24,0]],{color:C.rule,width:1.1});
  a.poly([[0,-1.24],[0,1.24]],{color:C.rule,width:1.1});
  const put=(deg,lab,col,dx,dy,an)=>{
    const t=deg*D2R, x=Math.cos(t), y=Math.sin(t);
    a.poly([[0,0],[x,y]],{color:col,width:2.2});
    a.point(x,y,{color:col,r:5});
    a.note(x,y,lab,{fs:12,color:col,dx,dy,anchor:an,tex:true});
  };
  put(0,'|{+}\\rangle',C.in,10,24,'start');
  put(45,'T|{+}\\rangle',C.mid,10,-6,'start');
  put(90,'S|{+}\\rangle',C.out,0,-12,'middle');
  put(180,'Z|{+}\\rangle',C.out,-10,24,'end');
  a.note(1.32,0,'x',{fs:12,color:C.muted,dy:-10,tex:true});
  a.note(1.90,-0.50,'\\text{every phase gate}',{fs:12,color:C.muted,tex:true});
  a.note(1.90,-0.90,'\\text{turns about } z',{fs:12,color:C.muted,tex:true});
  return a.svg();
}

/* How much entanglement one CNOT makes, against the state it is handed. */
function entangling(){
  const h=l=>(l<=0||l>=1)?0:-l*Math.log2(l)-(1-l)*Math.log2(1-l);
  const a=P.Axes({w:420,h:290,xr:[0,180],yr:[0,1.14],
    xlabel:'\\theta\\,(\\text{degrees})',ylabel:'S(\\rho_{A})\\,(\\text{bits})',
    pad:{l:72,r:22,t:30,b:44},xtarget:4,ytarget:4});
  a.curve(d=>h(Math.cos(d*D2R/2)**2),{color:C.in,width:2.2});
  a.point(0,0,{color:C.out,r:5}); a.point(180,0,{color:C.out,r:5});
  a.point(90,1,{color:C.h,r:5});
  a.note(90,1,'\\text{one ebit}',{fs:12,color:C.h,anchor:'middle',dy:-12,tex:true});
  a.note(6,0.56,'\\text{a product}',{fs:12,color:C.out,tex:true});
  return a.svg();
}

window.C4 = [

{t:'page'},

/* ---------------- chapter 4 ---------------- */
{t:'h1', num:'4', text:'The Bloch sphere and quantum gates'},

{t:'p', lead:true, text:'Three chapters of algebra have said what a qubit state is and what may be done to it. This chapter says the same things again as a drawing, and the drawing loses nothing: every pure state of one qubit is a point of a sphere, every mixed state a point inside it, and every gate a rotation of that sphere.'},

{t:'p', text:'The counting is what makes it work, and it is worth doing before anything is drawn. Two complex amplitudes are four real numbers. Normalisation removes one and the fact that a global phase is not physical removes another, so two are left — and two angles are exactly what it takes to name a point on a sphere. The same counting works for the gates: a two-by-two unitary has four real parameters, one of them a phase nobody can see, and the three that remain are exactly the three that name a rotation, being an axis and an angle.'},

{t:'box', kind:'warn', hd:'The picture is for one qubit and stops there', html:'There is no drawing like this for two qubits: a pure state of a pair needs six real parameters and a mixed one fifteen. Everything in the second half of this chapter — the entangling gates — is therefore done in algebra, and the sphere is used only for what each qubit does alone.'},

/* ---- 4.1 ---- */
{t:'h2', num:'4.1', text:'The Bloch sphere'},

{t:'p', text:'Start from any normalised qubit state and use the freedom of chapter 1: multiply by whatever global phase makes the first amplitude real and not negative. What is left is one real number in the first amplitude and one phase in the second, which is two angles.'},

{t:'eqbox', cap:'a pure qubit state, and the point it names', tex:['|\\psi(\\theta,\\varphi)\\rangle = \\cos\\frac{\\theta}{2}\\,|0\\rangle + e^{i\\varphi}\\sin\\frac{\\theta}{2}\\,|1\\rangle, \\qquad 0\\le\\theta\\le\\pi, \\quad 0\\le\\varphi<2\\pi', '\\mathbf{r} = \\left(\\sin\\theta\\cos\\varphi,\\;\\sin\\theta\\sin\\varphi,\\;\\cos\\theta\\right), \\qquad |\\mathbf{r}|=1'],
 after:'The second line is the Bloch vector of chapter 3, now written in the two angles rather than in three traces. A mixed state is the same expression with $|\\mathbf{r}|<1$, so the sphere is the surface of the ball chapter 3 was already computing in. At a pole the azimuth means nothing, because one amplitude is zero and the phase has nothing to be relative to ($\\sin0=0$ at the north pole; at the south pole the first amplitude vanishes and the phase is global): like latitude and longitude, the coordinates are degenerate there, and reporting a phase for a state at the north pole is reporting a number no experiment can contain.'},

{t:'ex', hd:'Derivation 4.1 · the Bloch vector from the two angles', rows:[
 ['Step 1 · The Z mean','Write $\\alpha=\\cos\\frac{\\theta}{2}$ and $\\beta=e^{i\\varphi}\\sin\\frac{\\theta}{2}$ for the two amplitudes. The double-angle rule turns the half angle into the full angle. $$\\langle Z\\rangle=|\\alpha|^{2}-|\\beta|^{2}=\\cos^{2}\\tfrac{\\theta}{2}-\\sin^{2}\\tfrac{\\theta}{2}=\\cos\\theta$$'],
 ['Step 2 · The cross term','$X$ and $Y$ only swap or mix the two amplitudes, so their means come from this one product. Use $2\\sin u\\cos u=\\sin2u$. $$\\alpha^{*}\\beta=e^{i\\varphi}\\cos\\tfrac{\\theta}{2}\\sin\\tfrac{\\theta}{2}=\\tfrac12e^{i\\varphi}\\sin\\theta$$'],
 ['Step 3 · The X and Y means','$\\langle X\\rangle=\\alpha^{*}\\beta+\\beta^{*}\\alpha$ and $\\langle Y\\rangle=-i\\alpha^{*}\\beta+i\\beta^{*}\\alpha$. The three means are the Cartesian components of the point whose spherical coordinates are the polar angle $\\theta$ and the azimuth $\\varphi$. $$\\begin{aligned}\\langle X\\rangle&=2\\operatorname{Re}(\\alpha^{*}\\beta)=\\sin\\theta\\cos\\varphi\\\\\\langle Y\\rangle&=2\\operatorname{Im}(\\alpha^{*}\\beta)=\\sin\\theta\\sin\\varphi\\end{aligned}$$']]},

{t:'p', text:'The half angle is not a typographic accident and not a normalisation trick. Turn $|0\\rangle$ about the $y$ axis by an angle $\\alpha$ that runs from $0$ to $2\\pi$, so that its point goes once round a great circle through the poles. The point comes back, but the amplitudes $\\cos(\\alpha/2)$ and $\\sin(\\alpha/2)$ come back as their negatives. A state and its negative are the same state, so nothing physical is lost: one turn of the point is half a turn of the amplitudes. Halving the angle in the amplitudes is what arranges that, and the double cover later in this section shows the same factor again from the other side.'},

{t:'fig', svg:sphere, cap:'One state on the sphere. The plane of the page is the $x$–$z$ plane and is drawn undistorted, so the outline is a true circle and an angle inside that plane is drawn at its real size. This state has $\\varphi=135^{\\circ}$ and lies off the page plane, so its $\\theta$ arc is foreshortened; the $y$ direction is foreshortened, which is what makes the equator an ellipse.'},

{t:'p', text:'Six states carry most of a first course, and they are the two eigenstates of each Pauli operator. On the sphere they are the six points where the axes meet the surface: $|0\\rangle$ and $|1\\rangle$ at $\\pm\\hat{z}$, $|{+}\\rangle$ and $|{-}\\rangle$ at $\\pm\\hat{x}$, and $|{+}i\\rangle$ and $|{-}i\\rangle$ at $\\pm\\hat{y}$. Each pair is one measurement basis, and each pair sits at the two ends of one axis.'},

{t:'fig', svg:cardinal, cap:'The six states. The frame is isotropic, so the $x$ and $z$ axes really are at right angles on the page. Opposite points always look opposite under the projection, but two points can look opposite without being so; read opposition from the coordinates.'},

{t:'p', text:'One formula turns the picture into probabilities. It comes from the Bloch form of chapter 3, and the derivation after the box works it out.'},

{t:'eqbox', cap:'the overlap of two pure states, from the angle between their vectors', tex:'\\left|\\langle\\chi|\\psi\\rangle\\right|^{2} = \\frac{1+\\mathbf{r}\\cdot\\mathbf{s}}{2} = \\cos^{2}\\frac{\\Theta}{2}',
 after:'Read that once and the half angle stops being strange. Two states are orthogonal — perfectly distinguishable in one measurement — exactly when their points are <b>opposite</b>. Two points at a right angle on the sphere overlap with probability one half, which is a fair coin.'},

{t:'ex', hd:'Derivation 4.1 · the overlap from the angle between two vectors', rows:[
 ['Step 1 · Write the overlap as a trace','A number $\\langle\\chi|M|\\chi\\rangle$ is the trace of $M|\\chi\\rangle\\langle\\chi|$. Write each pure state in its Bloch form from chapter 3. $$\\begin{aligned}\\left|\\langle\\chi|\\psi\\rangle\\right|^{2}&=\\langle\\chi|\\psi\\rangle\\langle\\psi|\\chi\\rangle=\\operatorname{Tr}\\left(\\rho_{\\psi}\\,\\rho_{\\chi}\\right)\\\\\\rho&=\\tfrac12(I+\\mathbf{r}\\cdot\\boldsymbol\\sigma)\\end{aligned}$$'],
 ['Step 2 · Multiply out and take traces','$\\operatorname{Tr}I=2$, every Pauli has trace $0$, and $\\operatorname{Tr}(\\sigma_{i}\\sigma_{j})=2\\delta_{ij}$. Only the matching pairs survive. $$\\begin{aligned}\\operatorname{Tr}\\left(\\rho_{\\psi}\\rho_{\\chi}\\right)&=\\tfrac14\\operatorname{Tr}\\Big(I+\\mathbf{r}\\cdot\\boldsymbol\\sigma+\\mathbf{s}\\cdot\\boldsymbol\\sigma+\\sum_{i,j}r_{i}s_{j}\\sigma_{i}\\sigma_{j}\\Big)\\\\&=\\tfrac14\\left(2+2\\,\\mathbf{r}\\cdot\\mathbf{s}\\right)\\end{aligned}$$'],
 ['Step 3 · Use the angle between the vectors','Both vectors have length one, so $\\mathbf{r}\\cdot\\mathbf{s}=\\cos\\Theta$. At $\\Theta=\\pi$ the overlap is $0$: orthogonal states are opposite points. $$\\left|\\langle\\chi|\\psi\\rangle\\right|^{2}=\\frac{1+\\mathbf{r}\\cdot\\mathbf{s}}{2}=\\frac{1+\\cos\\Theta}{2}=\\cos^{2}\\frac{\\Theta}{2}$$']]},

{t:'box', kind:'err', hd:'Right angles on the sphere are not orthogonality', html:'The word is the same and the meaning is not. The states at $\\pm\\hat{z}$ are orthogonal; the states at $+\\hat{z}$ and $+\\hat{x}$ have squared overlap $\\tfrac12$, so a $Z$ reading of the $+\\hat{x}$ state is a fair coin. Reading the geometry with the wrong meaning of the word is the fastest way to lose a whole question in this chapter.'},

{t:'fig', svg:half, cap:'The overlap against the angle on the sphere. It is one half at a right angle and reaches zero only at the far side, which is exactly what the half angle in the amplitudes is there to produce.'},

{t:'ex', hd:'Example 4.1 · from angles to numbers', rows:[
 ['Given','$\\theta=60^{\\circ}$ and $\\varphi=135^{\\circ}$.'],
 ['Find','The state, its Bloch vector, and $p(0)$.'],
 ['Step 1 · Halve the polar angle','The amplitudes take $\\theta/2=30^{\\circ}$, and the azimuth goes into the phase, $135^{\\circ}=3\\pi/4$. $$\\cos30^{\\circ}=0.8660,\\quad\\sin30^{\\circ}=0.5\\;\\Longrightarrow\\;|\\psi\\rangle=0.8660|0\\rangle+0.5\\,e^{i3\\pi/4}|1\\rangle$$'],
 ['Step 2 · The Bloch vector','The vector takes the full angle: $\\sin60^{\\circ}=0.8660$, $\\cos60^{\\circ}=0.5$, $\\cos135^{\\circ}=-0.7071$ and $\\sin135^{\\circ}=0.7071$. $$\\mathbf{r}=(0.8660\\cdot(-0.7071),\\;0.8660\\cdot0.7071,\\;0.5)\\approx(-0.6124,\\;0.6124,\\;0.5)$$'],
 ['Step 3 · The probability','Square the first amplitude. $$p(0)=\\cos^{2}30^{\\circ}=0.75$$'],
 ['Check','$0.6124^{2}+0.6124^{2}+0.5^{2}\\approx1$, exactly $\\tfrac38+\\tfrac38+\\tfrac14=1$, so the point is on the surface as a pure state must be, and $\\tfrac12(1+r_z)=0.75$ agrees with the amplitude.'],
 ['Common error','Putting the full angle into the amplitudes. Then $\\cos60^{\\circ}=0.5$ gives $p(0)=0.25$, the probability of a state much further south.']]},

{t:'ex', hd:'Example 4.2 · placing a state on the sphere', rows:[
 ['Given','$|\\psi\\rangle=\\tfrac{1}{\\sqrt5}\\left(2|0\\rangle+i|1\\rangle\\right)$.'],
 ['Find','The two angles $\\theta$ and $\\varphi$, and the Bloch vector.'],
 ['Step 1 · Match the two-angle form','The first amplitude is already real and positive, so no global phase has to be removed. $i=e^{i\\pi/2}$ gives the azimuth. $$\\cos\\tfrac{\\theta}{2}=\\tfrac{2}{\\sqrt5},\\qquad e^{i\\varphi}\\sin\\tfrac{\\theta}{2}=\\tfrac{i}{\\sqrt5}\\;\\Longrightarrow\\;\\varphi=\\tfrac{\\pi}{2}$$'],
 ['Step 2 · The full angle','Use the double-angle rules, not the half angle itself. Then $\\theta\\approx53.1^{\\circ}$. $$\\cos\\theta=2\\cos^{2}\\tfrac{\\theta}{2}-1=\\tfrac85-1=\\tfrac35,\\qquad\\sin\\theta=2\\cdot\\tfrac{2}{\\sqrt5}\\cdot\\tfrac{1}{\\sqrt5}=\\tfrac45$$'],
 ['Step 3 · The Bloch vector','Put the two angles into the formula of section 4.1. $$\\mathbf{r}=(\\sin\\theta\\cos\\varphi,\\;\\sin\\theta\\sin\\varphi,\\;\\cos\\theta)=\\left(0,\\;\\tfrac45,\\;\\tfrac35\\right)$$'],
 ['Check','$0+\\tfrac{16}{25}+\\tfrac{9}{25}=1$, so the point is on the surface. And $p(0)=\\tfrac45=\\tfrac12(1+r_{z})$.'],
 ['Common error','Taking $\\cos\\theta=\\tfrac{2}{\\sqrt5}$ instead of $\\cos\\frac{\\theta}{2}$. That gives $\\theta\\approx26.6^{\\circ}$, half the true angle, and a point that is too close to the north pole.']]},

/* ---- 4.1, continued ---- */
{t:'h3', text:'Global phase, relative phase and the double cover'},

{t:'p', text:'The rule stated in chapter 1 and proved in chapter 3 is now a fact about a drawing. Multiplying the whole state by a phase leaves $\\rho$ alone, so it leaves the point alone. Putting a phase between the two amplitudes is a different operation entirely, and it turns the point about the $z$ axis by exactly that angle, at a fixed height. Only a state on the equator moves along the equator.'},

{t:'eqbox', cap:'the two phases, drawn apart', tex:'e^{i\\gamma}|\\psi\\rangle \\longmapsto \\text{the same } \\mathbf{r}, \\qquad \\cos\\tfrac{\\theta}{2}|0\\rangle + e^{i\\varphi}\\sin\\tfrac{\\theta}{2}|1\\rangle \\longmapsto \\varphi',
 after:'The azimuth $\\varphi$ is defined only for $0<\\theta<\\pi$; at the poles it means nothing. The two look alike on paper and are opposite in effect. A global phase is a change of nothing; a relative phase carries the state a definite distance, and at $\\varphi=\\pi$ it has carried $|{+}\\rangle$ all the way to $|{-}\\rangle$, which any $X$ measurement separates from it every single time.'},

{t:'ex', hd:'Derivation 4.1 · what each phase does to the Bloch vector', rows:[
 ['Step 1 · A global phase cancels','The bra carries the conjugate phase. So the density operator, every Pauli mean and the Bloch vector are unchanged. $$\\left(e^{i\\gamma}|\\psi\\rangle\\right)\\left(e^{i\\gamma}|\\psi\\rangle\\right)^{\\dagger}=e^{i\\gamma}e^{-i\\gamma}\\,|\\psi\\rangle\\langle\\psi|=|\\psi\\rangle\\langle\\psi|$$'],
 ['Step 2 · A relative phase multiplies the cross term','Read $r_{x}+ir_{y}$ as a point in the plane. Multiplying it by $e^{i\\chi}$ turns it by $\\chi$, and the moduli in $r_{z}$ do not see the phase. $$\\begin{aligned}\\beta\\to e^{i\\chi}\\beta:\\qquad r_{x}+i\\,r_{y}=2\\,\\alpha^{*}\\beta&\\;\\longrightarrow\\;e^{i\\chi}\\left(r_{x}+i\\,r_{y}\\right)\\\\r_{z}=|\\alpha|^{2}-|\\beta|^{2}&\\;\\text{ unchanged}\\end{aligned}$$'],
 ['Step 3 · Check on the plus state','A half turn about $z$ carries $+\\hat{x}$ to $-\\hat{x}$. $$\\chi=\\pi:\\quad r_{x}+i\\,r_{y}=1\\;\\longrightarrow\\;e^{i\\pi}\\cdot1=-1,\\qquad|{+}\\rangle\\;\\longrightarrow\\;|{-}\\rangle$$']]},

{t:'p', text:'The double cover is what happens when this is pushed. A rotation about an axis $\\mathbf{n}$ by an angle $\\alpha$ — the operator section 4.2 derives — halves the angle inside, so a full turn of the Bloch vector is a half turn in the amplitudes.'},

{t:'eqbox', cap:'a full turn is not the identity', tex:'R_{\\mathbf{n}}(2\\pi) = -I, \\qquad R_{\\mathbf{n}}(4\\pi) = +I',
 after:'The Bloch vector is back where it started after $2\\pi$ — it has to be, it is an ordinary vector being turned in ordinary space. The state vector is not: it has picked up a minus sign, though the physical state is unchanged, and only after a second full turn does the vector return. So two different rotation operators, $U$ and $-U$, produce the same rotation of the sphere, and the map from the rotation operators $R_{\\mathbf{n}}(\\alpha)$, of determinant one, to the rotations is two to one. With an arbitrary global phase allowed, every $e^{i\\gamma}U$ gives the same rotation. That is the precise sense in which a half angle appears, and it is a fact about the geometry rather than a convention anyone chose.'},

{t:'fig', svg:cover, cap:'A turn about the state\'s own axis. For $|0\\rangle$ the overlap is $\\langle0|R_{z}(\\alpha)|0\\rangle=e^{-i\\alpha/2}$, and the curve is its real part. At one full turn the overlap is $-1$: the same state, with a sign. At two full turns the gate is the identity itself.'},

{t:'box', kind:'err', hd:'"A rotation by $2\\pi$ does nothing" is false for a gate', html:'It does nothing to that qubit alone. As a gate inside a larger circuit it is $-I$, and $-I$ applied on one branch of a superposition is a sign that survives into the interference. Put a $2\\pi$ rotation under a control with the control in $|{+}\\rangle$ and the control comes out as $|{-}\\rangle$ — fully observable. The habit of dropping a global phase is right for a state and wrong for a gate.'},

{t:'ex', hd:'Example 4.3 · a controlled full turn', rows:[
 ['Given','A control $c$ in $|{+}\\rangle$ and a target $t$ in $|{+}\\rangle$. $R_{z}(2\\pi)$ acts on $t$ only when $c$ is $|1\\rangle$. Then $c$ is measured in the $X$ basis.'],
 ['Find','The probability $p(-)$ of the reading $-$.'],
 ['Step 1 · The full turn as a matrix','$R_{z}(\\alpha)=\\operatorname{diag}(e^{-i\\alpha/2},e^{i\\alpha/2})$, from section 4.2, and $e^{\\pm i\\pi}=-1$. $$R_{z}(2\\pi)=\\begin{bmatrix}e^{-i\\pi}&0\\\\0&e^{i\\pi}\\end{bmatrix}=-I$$'],
 ['Step 2 · Split by the control','The gate acts only in the branch where the control is $|1\\rangle$, and there it multiplies by $-1$. $$\\tfrac{1}{\\sqrt2}\\left(|0\\rangle_{c}|{+}\\rangle_{t}+|1\\rangle_{c}\\,R_{z}(2\\pi)|{+}\\rangle_{t}\\right)=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle_{c}-|1\\rangle_{c}\\right)|{+}\\rangle_{t}$$'],
 ['Step 3 · Read the control','The sign moved to the control as a relative phase. $$|{-}\\rangle_{c}\\,|{+}\\rangle_{t},\\qquad p(-)=\\left|\\langle -|{-}\\rangle\\right|^{2}=1$$'],
 ['Check','The target is untouched, as a full turn requires: it leaves in $|{+}\\rangle$.'],
 ['Common error','Reasoning that a $2\\pi$ turn "does nothing", so the controlled version does nothing too. The $-1$ lands on one branch only, and the control flips from $|{+}\\rangle$ to $|{-}\\rangle$.']]},

/* ---- 4.2 ---- */
{t:'h2', num:'4.2', text:'Single-qubit gates as rotations'},

{t:'p', text:'Chapter 2 built the operator $\\mathbf{n}\\cdot\\boldsymbol\\sigma$ and showed that its square is the identity. That one fact collapses the exponential: split the series into even and odd terms and each becomes an ordinary trigonometric series, exactly as it did for the generator in chapter 1.'},

{t:'eqbox', cap:'the rotation operator', tex:['R_{\\mathbf{n}}(\\alpha) = e^{-i\\alpha\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma/2} = \\cos\\frac{\\alpha}{2}\\,I - i\\sin\\frac{\\alpha}{2}\\;\\mathbf{n}\\cdot\\boldsymbol\\sigma', '\\begin{aligned} r_{x} &\\mapsto r_{x}\\cos\\alpha - r_{y}\\sin\\alpha \\\\ r_{y} &\\mapsto r_{x}\\sin\\alpha + r_{y}\\cos\\alpha \\\\ r_{z} &\\mapsto r_{z}\\end{aligned}'],
 after:'The second block is the case $\\mathbf{n}=\\hat{z}$ written out, and it is a plain rotation of the Bloch vector by $\\alpha$. For any other unit vector $\\mathbf{n}$ the case is this one in turned coordinates, with $z$ along $\\mathbf{n}$, so the statement holds for every $\\mathbf{n}$. Conversely every two-by-two unitary is $e^{i\\gamma}R_{\\mathbf{n}}(\\alpha)$ for some phase, axis and angle, so <b>rotation</b> is not one family of gates among many: it is all of them.'},

{t:'box', kind:'warn', hd:'The angle in the matrix is half the angle on the sphere', html:'$R_{z}(\\pi)$ contains $\\cos(\\pi/2)=0$ and $\\sin(\\pi/2)=1$, and it turns the vector by a <b>half</b> turn, not a quarter. Reading the number inside the exponential as the angle on the sphere is the most common slip in this chapter, and it is always wrong by a factor of two.'},

{t:'ex', hd:'Example 4.4 · a quarter turn about x', rows:[
 ['Given','$R_{x}(\\pi/2)$ acts on $|0\\rangle$.'],
 ['Find','The state that comes out, and its point on the sphere.'],
 ['Step 1 · Halve the angle','The cosine and sine take $\\alpha/2=\\pi/4$, and both equal $1/\\sqrt2$. $$R_{x}\\!\\left(\\tfrac{\\pi}{2}\\right)=\\cos\\tfrac{\\pi}{4}\\,I-i\\sin\\tfrac{\\pi}{4}\\,X=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&-i\\\\-i&1\\end{bmatrix}$$'],
 ['Step 2 · Act on the ground state','Acting on $|0\\rangle$ picks out the first column. $$R_{x}\\!\\left(\\tfrac{\\pi}{2}\\right)|0\\rangle=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1\\\\-i\\end{bmatrix}=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle-i|1\\rangle\\right)=|{-}i\\rangle$$'],
 ['Step 3 · Check on the sphere','Turning about $+\\hat{x}$ by the right-hand rule carries $+\\hat{z}$ to $-\\hat{y}$, which is the point of $|{-}i\\rangle$. $$(0,0,1)\\;\\xrightarrow{\\;90^{\\circ}\\text{ about }x\\;}\\;(0,-1,0)$$'],
 ['Common error','Putting the full angle in the cosine: $\\cos\\frac{\\pi}{2}I-i\\sin\\frac{\\pi}{2}X=-iX$. That is a half turn, and it sends $|0\\rangle$ to $|1\\rangle$ instead of to the equator.']]},

{t:'fig', svg:rotation, cap:'A rotation about a tilted axis. The vector is carried round the amber circle keeping its angle to the axis, so its length never changes — which is unitarity, drawn. The axis sits at its true angle to $z$ because the frame is isotropic.'},

{t:'p', text:'Putting $\\alpha=\\pi$ into the formula kills the cosine and leaves one Pauli operator with a phase in front of it. So each Pauli gate is a <b>half turn about its own axis</b>, up to a phase no measurement on that qubit can see, and half a turn keeps the component along the axis and reverses the part across it, so only a point at a right angle to the axis goes to its opposite.'},

{t:'eqbox', cap:'the Pauli gates', tex:['R_{x}(\\pi) = -iX, \\qquad R_{y}(\\pi) = -iY, \\qquad R_{z}(\\pi) = -iZ', '\\begin{aligned} X&:\\; |0\\rangle\\leftrightarrow|1\\rangle, \\qquad |{+}\\rangle \\text{ and } |{-}\\rangle \\text{ fixed} \\\\ Z&:\\; |{+}\\rangle\\leftrightarrow|{-}\\rangle, \\qquad |0\\rangle \\text{ and } |1\\rangle \\text{ fixed}\\end{aligned}'],
 after:'"$X$ is a bit flip" is therefore only half the story: it flips a computational-basis state and leaves $|{+}\\rangle$ and $|{-}\\rangle$ exactly where they are, because they lie on its axis. Likewise $Z$ is called a phase flip and does nothing at all to $|0\\rangle$ or $|1\\rangle$. Which gate looks like a flip depends entirely on the basis the state happens to be written in, and the sphere is where that stops being confusing.'},

{t:'p', text:'The Hadamard is the same kind of gate with a different axis, and its own definition says which one: it is the normalised sum $(X+Z)/\\sqrt2$ of two Pauli operators, so it is $\\mathbf{n}\\cdot\\boldsymbol\\sigma$ for the direction halfway between $\\hat{x}$ and $\\hat{z}$.'},

{t:'eqbox', cap:'the Hadamard, and what a half turn about a diagonal does', tex:['H = \\frac{1}{\\sqrt2}\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix} = \\frac{X+Z}{\\sqrt2}, \\qquad H^{2}=I', 'HXH = Z, \\qquad HZH = X, \\qquad HYH = -Y'],
 after:'Half a turn about the diagonal exchanges the two axes it sits between and reverses the third. That is why $H$ is the standard change of measurement basis: measuring $X$ on a state is the same experiment as applying $H$ and then measuring $Z$, and a machine that can only read the computational basis uses this gate to read the $X$ basis; other bases need other gates.'},

{t:'ex', hd:'Derivation 4.2 · how the Hadamard conjugates the Paulis', rows:[
 ['Step 1 · HXH by matrices','$X$ on the right swaps the two columns of $H$. Then multiply row by column. $$\\begin{aligned}HX&=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&1\\\\-1&1\\end{bmatrix}\\\\HXH&=\\tfrac12\\begin{bmatrix}1&1\\\\-1&1\\end{bmatrix}\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix}=\\tfrac12\\begin{bmatrix}2&0\\\\0&-2\\end{bmatrix}=Z\\end{aligned}$$'],
 ['Step 2 · HZH from H squared','Put Step 1 in place of $Z$. A gate that is its own inverse undoes its own conjugation. $$H^{2}=I\\;\\Longrightarrow\\;HZH=H\\left(HXH\\right)H=H^{2}XH^{2}=X$$'],
 ['Step 3 · HYH from the product rule','$Y$ anticommutes with $X$ and with $Z$, so $XYX=-Y$ and $ZYZ=-Y$. Also $XYZ=iI$, and $ZYX$ is its adjoint, $-iI$. $$\\begin{aligned}HYH&=\\tfrac12(X+Z)\\,Y\\,(X+Z)=\\tfrac12\\left(XYX+XYZ+ZYX+ZYZ\\right)\\\\&=\\tfrac12\\left(-Y+iI-iI-Y\\right)=-Y\\end{aligned}$$']]},

{t:'ex', hd:'Example 4.5 · a Hadamard on a Y state', rows:[
 ['Given','$H$ acts on $|{+}i\\rangle=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle+i|1\\rangle\\right)$.'],
 ['Find','The state that comes out, up to a global phase.'],
 ['Step 1 · Multiply','The two factors $1/\\sqrt2$ give $\\tfrac12$. $$H|{+}i\\rangle=\\tfrac12\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix}\\begin{bmatrix}1\\\\i\\end{bmatrix}=\\tfrac12\\begin{bmatrix}1+i\\\\1-i\\end{bmatrix}$$'],
 ['Step 2 · Take out the phase of the first entry','Divide the second entry by the first to see the relative phase; $(1-i)^{2}=-2i$. $$\\begin{aligned}1+i&=\\sqrt2\\,e^{i\\pi/4},\\qquad\\frac{1-i}{1+i}=\\frac{(1-i)^{2}}{2}=-i\\\\H|{+}i\\rangle&=e^{i\\pi/4}\\,\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1\\\\-i\\end{bmatrix}\\end{aligned}$$'],
 ['Step 3 · Name the state','$e^{i\\pi/4}$ is a global phase. $$H|{+}i\\rangle=e^{i\\pi/4}\\,|{-}i\\rangle\\;\\equiv\\;|{-}i\\rangle$$'],
 ['Check','On the sphere $(0,1,0)$ went to $(0,-1,0)$, as the rule $HYH=-Y$ says: the axis of $H$ lies in the $x$–$z$ plane, at a right angle to $y$.'],
 ['Common error','Seeing $\\tfrac12(1+i,\\,1-i)$ and calling it a new state that is not on the list. Take out the phase of the first entry first; what is left is a cardinal state.']]},

{t:'box', kind:'err', hd:'The Hadamard does not create superpositions', html:'It creates one from $|0\\rangle$ and destroys one from $|{+}\\rangle$: $H|{+}\\rangle=|0\\rangle$. What it does to $|0\\rangle,|1\\rangle$ and to $|{+}\\rangle,|{-}\\rangle$ makes it a swap of the two bases, never a machine that makes superposition out of nothing. "Apply $H$ to get a superposition" is a sentence about one particular input.'},

{t:'figrow', n:2, items:[
 {svg:hadamard, cap:'The axis of the Hadamard sits at $45^{\\circ}$ between $x$ and $z$, and the half turn about it carries $|0\\rangle$ to $|{+}\\rangle$. The $45^{\\circ}$ on the page is $45^{\\circ}$ in the data.'},
 {svg:phases, cap:'The equator seen from above, with $|{+}\\rangle$ carried round by $T$, by $S$ and by $Z$. Each is the same gate with a different angle.'}]},

{t:'p', text:'The last family is the diagonal one, which puts a phase on the second amplitude and leaves the first alone. It is a turn about $\\hat{z}$ carrying a phase, and two of its members have names because they are the two a machine usually provides.'},

{t:'eqbox', cap:'the phase gates', tex:['P(\\varphi) = \\begin{bmatrix}1&0\\\\0&e^{i\\varphi}\\end{bmatrix} = e^{i\\varphi/2}\\,R_{z}(\\varphi)', 'S = P\\!\\left(\\tfrac{\\pi}{2}\\right), \\qquad T = P\\!\\left(\\tfrac{\\pi}{4}\\right), \\qquad S^{2}=Z, \\quad T^{2}=S'],
 after:'$S$ is a quarter turn of the equator and $T$ is an eighth of one, so eight applications of $T$ are a full turn and give the identity back. The two are not interchangeable in practice: $S$ is a Clifford gate and cheap to correct for, and $T$ is not, which is the subject of section 4.7.'},

{t:'ex', hd:'Derivation 4.2 · the phase gates as turns about z', rows:[
 ['Step 1 · Factor out a phase','Multiply each diagonal entry by $e^{i\\varphi/2}$. The factor is a global phase, so $P(\\varphi)$ turns the sphere exactly as $R_{z}(\\varphi)$ does. $$e^{i\\varphi/2}R_{z}(\\varphi)=e^{i\\varphi/2}\\begin{bmatrix}e^{-i\\varphi/2}&0\\\\0&e^{i\\varphi/2}\\end{bmatrix}=\\begin{bmatrix}1&0\\\\0&e^{i\\varphi}\\end{bmatrix}=P(\\varphi)$$'],
 ['Step 2 · Two phase gates add their angles','Diagonal matrices multiply entry by entry. $$P(\\varphi_{1})\\,P(\\varphi_{2})=\\begin{bmatrix}1&0\\\\0&e^{i\\varphi_{1}}e^{i\\varphi_{2}}\\end{bmatrix}=P(\\varphi_{1}+\\varphi_{2})$$'],
 ['Step 3 · S and T','$S=P(\\pi/2)$ and $T=P(\\pi/4)$, so by Step 2 their squares double the angle. $$S^{2}=P(\\pi)=\\operatorname{diag}(1,-1)=Z,\\qquad T^{2}=P\\!\\left(\\tfrac{\\pi}{2}\\right)=S$$']]},

{t:'box', kind:'warn', hd:'A phase gate does nothing to a computational-basis state', html:'Both poles sit on the axis of the turn, so $P(\\varphi)$ cannot change any $Z$ probability at all, ever. On a basis state the phase is global and never becomes visible. On a superposition the gate writes a relative phase, which a later gate, in practice a Hadamard, turns into $Z$ probabilities. That two-step pattern, write a phase and then convert it, is the mechanism of every algorithm in chapter 6.'},

/* ---- 4.3 ---- */
{t:'h2', num:'4.3', text:'Composing gates'},

{t:'p', text:'A circuit diagram is a picture of time, and the first gate is drawn on the left. A matrix acts on a ket standing to its right, so the first gate is the one closest to the ket, which is the one written last. This is the transcription error of the chapter, and it is invisible whenever the example happens to be symmetric.'},

{t:'eqbox', cap:'the order a circuit multiplies in', tex:['U_{1} \\text{ first},\\; U_{2} \\text{ next},\\; U_{3} \\text{ last} \\qquad\\Longrightarrow\\qquad U = U_{3}\\,U_{2}\\,U_{1}', '\\left(A\\otimes I\\right)\\left(I\\otimes B\\right) = A\\otimes B = \\left(I\\otimes B\\right)\\left(A\\otimes I\\right)'],
 after:'The second line says gates on different qubits always commute, because they act on different tensor factors. That is why a diagram can show them side by side in any order without ambiguity, and it is what lets a scheduler run them at the same moment. Only gates that share a qubit have an order that has to be respected — and those usually do not commute: $SH|0\\rangle=|{+}i\\rangle$ while $HS|0\\rangle=|{+}\\rangle$, two states at right angles on the sphere.'},

{t:'ex', hd:'Example 4.6 · three gates in a row', rows:[
 ['Given','On $|0\\rangle$ the circuit applies $H$, then $T$, then $H$, and measures in $Z$.'],
 ['Find','The probability $P(0)$, and what it would be without the last Hadamard.'],
 ['Step 1 · The first gate goes on the right','Apply the gates one at a time from the ket outwards. $T$ multiplies only the $|1\\rangle$ amplitude. $$\\begin{aligned}U&=H\\,T\\,H,\\qquad H|0\\rangle=|{+}\\rangle\\\\T|{+}\\rangle&=\\tfrac{1}{\\sqrt2}\\left(|0\\rangle+e^{i\\pi/4}|1\\rangle\\right)\\end{aligned}$$'],
 ['Step 2 · Read before the last gate','$T|{+}\\rangle$ has $\\theta=90^{\\circ}$ and $\\varphi=45^{\\circ}$, so its Bloch vector is $(\\tfrac{1}{\\sqrt2},\\,\\tfrac{1}{\\sqrt2},\\,0)\\approx(0.7071,\\,0.7071,\\,0)$. With $r_{z}=0$ a $Z$ reading at this point is blind to the phase. $$P(0)=\\tfrac12\\left(1+r_{z}\\right)=\\tfrac12$$'],
 ['Step 3 · The last Hadamard','Use $H|0\\rangle=|{+}\\rangle$ and $H|1\\rangle=|{-}\\rangle$, then collect the $|0\\rangle$ and $|1\\rangle$ parts. $$H\\,T|{+}\\rangle=\\tfrac12\\left[\\left(1+e^{i\\pi/4}\\right)|0\\rangle+\\left(1-e^{i\\pi/4}\\right)|1\\rangle\\right]$$'],
 ['Step 4 · The probability','Use $|1+e^{iu}|^{2}=2+2\\cos u$ and $\\tfrac12(1+\\cos u)=\\cos^{2}(u/2)$. The phase of $T$ has become a change in probability. $$P(0)=\\tfrac14\\left|1+e^{i\\pi/4}\\right|^{2}=\\tfrac14\\left(2+2\\cos\\tfrac{\\pi}{4}\\right)=\\cos^{2}\\tfrac{\\pi}{8}\\approx0.854$$'],
 ['Check','On the sphere, $H$ swaps $x$ with $z$ and reverses $y$, so it sends $(\\tfrac{1}{\\sqrt2},\\,\\tfrac{1}{\\sqrt2},\\,0)$ to $(0,\\,-\\tfrac{1}{\\sqrt2},\\,\\tfrac{1}{\\sqrt2})$. Then $P(0)=\\tfrac12(1+0.7071)\\approx0.854$, the same number. Both lengths are one, as two rotations require.'],
 ['Common error','Moving $T$ outside the two Hadamards, as $T\\,H\\,H|0\\rangle$. Then $H^{2}=I$, $T|0\\rangle=|0\\rangle$, and $P(0)=1$: the interference has disappeared. Gates that do not commute cannot change places.']]},

{t:'p', text:'Any rotation of a sphere can be reached by three turns about two fixed axes: spin about $z$, tilt about $y$, spin about $z$ again. The same is true of the gates, with one phase left over, and the parameter count shows that nothing is spare — four real degrees of freedom in a two-by-two unitary against three angles and a phase.'},

{t:'eqbox', cap:'the Euler decomposition, and the same gate as one matrix', tex:['U = e^{i\\alpha}\\,R_{z}(\\phi)\\,R_{y}(\\theta)\\,R_{z}(\\lambda)', 'U(\\theta,\\phi,\\lambda) = \\begin{bmatrix} \\cos\\frac{\\theta}{2} & -e^{i\\lambda}\\sin\\frac{\\theta}{2} \\\\[2pt] e^{i\\phi}\\sin\\frac{\\theta}{2} & e^{i(\\phi+\\lambda)}\\cos\\frac{\\theta}{2}\\end{bmatrix}'],
 after:'The second form is what most software presents, with the global phase fixed by a convention rather than carried as a fourth parameter. Its first column is the state it prepares from $|0\\rangle$, so $\\theta$ and $\\phi$ are the polar and azimuthal angles of that state and, with those two fixed, $\\lambda$ sets the phase of the second column. Every named gate is a setting of the three dials: $H=U(\\tfrac{\\pi}{2},0,\\pi)$, $X=U(\\pi,0,\\pi)$ and $P(\\varphi)=U(0,\\varphi,0)$.'},

{t:'ex', hd:'Derivation 4.3 · the U gate from the ZYZ product', rows:[
 ['Step 1 · The tilt after the first spin','Write $c=\\cos\\frac{\\theta}{2}$ and $s=\\sin\\frac{\\theta}{2}$. A diagonal matrix on the right multiplies the columns. $$\\begin{aligned}R_{y}(\\theta)R_{z}(\\lambda)&=\\begin{bmatrix}c&-s\\\\s&c\\end{bmatrix}\\begin{bmatrix}e^{-i\\lambda/2}&0\\\\0&e^{i\\lambda/2}\\end{bmatrix}\\\\&=\\begin{bmatrix}c\\,e^{-i\\lambda/2}&-s\\,e^{i\\lambda/2}\\\\s\\,e^{-i\\lambda/2}&c\\,e^{i\\lambda/2}\\end{bmatrix}\\end{aligned}$$'],
 ['Step 2 · The second spin','A diagonal matrix on the left multiplies the rows: the first by $e^{-i\\phi/2}$, the second by $e^{i\\phi/2}$. $$R_{z}(\\phi)R_{y}(\\theta)R_{z}(\\lambda)=\\begin{bmatrix}c\\,e^{-i(\\phi+\\lambda)/2}&-s\\,e^{-i(\\phi-\\lambda)/2}\\\\s\\,e^{i(\\phi-\\lambda)/2}&c\\,e^{i(\\phi+\\lambda)/2}\\end{bmatrix}$$'],
 ['Step 3 · Choose the global phase','This phase makes the top-left entry real and not negative, so $|U_{00}|=\\cos\\frac{\\theta}{2}$ fixes $\\theta$. For $0<\\theta<\\pi$ the other phases fix $\\phi$ and $\\lambda$; at $\\theta=0$ or $\\pi$ only a combination of the two is fixed. $$e^{i(\\phi+\\lambda)/2}\\,R_{z}(\\phi)R_{y}(\\theta)R_{z}(\\lambda)=\\begin{bmatrix}c&-e^{i\\lambda}s\\\\e^{i\\phi}s&e^{i(\\phi+\\lambda)}c\\end{bmatrix}=U(\\theta,\\phi,\\lambda)$$']]},

{t:'p', text:'This is what a compiler is doing when it turns a requested gate into hardware instructions. A machine calibrates native rotations about at least two different axes well and reaches everything else through this identity, rather than calibrating every gate a user might ask for. It is the reason a small instruction set is not a limitation.'},

{t:'ex', hd:'Example 4.7 · the Euler form of the Hadamard', rows:[
 ['Given','$H=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&1\\\\1&-1\\end{bmatrix}$.'],
 ['Find','Angles $\\alpha,\\phi,\\theta,\\lambda$ with $H=e^{i\\alpha}R_z(\\phi)R_y(\\theta)R_z(\\lambda)$.'],
 ['Step 1 · The polar parameter','A global phase cannot change a modulus, so the top-left entry fixes $\\theta$ alone. $$|H_{00}|=\\tfrac{1}{\\sqrt2}=\\cos\\tfrac{\\theta}{2}\\;\\Longrightarrow\\;\\theta=\\tfrac{\\pi}{2}$$'],
 ['Step 2 · Match the phases','$H_{00}$ is already real and positive, so $H$ is exactly $U(\\theta,\\phi,\\lambda)$. Its bottom-left entry gives $e^{i\\phi}$ and its top-right entry, minus sign included, gives $e^{i\\lambda}$. $$e^{i\\phi}\\sin\\tfrac{\\pi}{4}=\\tfrac{1}{\\sqrt2}\\;\\Longrightarrow\\;\\phi=0,\\qquad-e^{i\\lambda}\\sin\\tfrac{\\pi}{4}=\\tfrac{1}{\\sqrt2}\\;\\Longrightarrow\\;\\lambda=\\pi$$'],
 ['Step 3 · The global phase','By Derivation 4.3, $U(\\theta,\\phi,\\lambda)=e^{i(\\phi+\\lambda)/2}R_{z}(\\phi)R_{y}(\\theta)R_{z}(\\lambda)$, so $\\alpha=(0+\\pi)/2$. $$H=e^{i\\pi/2}R_y(\\pi/2)R_z(\\pi)$$'],
 ['Check','$R_z(\\pi)=-iZ$ and $R_y(\\pi/2)=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&-1\\\\1&1\\end{bmatrix}$, and the product is $i(-i)\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&-1\\\\1&1\\end{bmatrix}Z=H$. Note that $R_z(\\pi)$ is applied first, because it is written on the right.'],
 ['Common error','Applying $R_y(\\pi/2)$ first. Then $e^{i\\pi/2}R_z(\\pi)R_y(\\pi/2)=\\tfrac{1}{\\sqrt2}\\begin{bmatrix}1&-1\\\\-1&-1\\end{bmatrix}$, which is not $H$.']]},

{t:'ex', hd:'Example 4.8 · the Y gate as a U gate', rows:[
 ['Given','$Y=\\begin{bmatrix}0&-i\\\\i&0\\end{bmatrix}$ is to be written as $e^{i\\alpha}U(\\theta,\\phi,\\lambda)$.'],
 ['Find','The three parameters and the global phase.'],
 ['Step 1 · The polar parameter','A global phase cannot change a modulus, so the top-left entry fixes $\\theta$ alone. $$|Y_{00}|=0=\\cos\\tfrac{\\theta}{2}\\;\\Longrightarrow\\;\\theta=\\pi,\\qquad U(\\pi,\\phi,\\lambda)=\\begin{bmatrix}0&-e^{i\\lambda}\\\\e^{i\\phi}&0\\end{bmatrix}$$'],
 ['Step 2 · Match the two phases','The bottom-left entry gives the first equation and the top-right entry, minus sign included, the second. Only $\\alpha+\\phi$ and $\\alpha+\\lambda$ are fixed, so pick $\\alpha=\\pi/2$. $$e^{i\\alpha}e^{i\\phi}=i,\\qquad e^{i\\alpha}e^{i\\lambda}=i\\;\\Longrightarrow\\;\\alpha=\\tfrac{\\pi}{2},\\;\\phi=\\lambda=0$$'],
 ['Step 3 · Check','Multiply back. On one qubit the factor $i$ is invisible, so $U(\\pi,0,0)$ and $Y$ are the same gate; under a control they are not. $$i\\,U(\\pi,0,0)=i\\begin{bmatrix}0&-1\\\\1&0\\end{bmatrix}=\\begin{bmatrix}0&-i\\\\i&0\\end{bmatrix}=Y$$'],
 ['Common error','Concluding that $Y$ is not a $U$ gate because $U_{10}=e^{i\\phi}$ can never equal $i$ with $\\phi=0$. Allow the global phase first: only the gate up to $e^{i\\alpha}$ has to match.']]},

{t:'box', kind:'err', hd:'The phase is not optional when the gate is controlled', html:'Dropping $e^{i\\alpha}$ gives a gate with the same effect on any single qubit. Put it under a control and the dropped phase becomes a relative phase between two branches, and the circuit is wrong. A controlled version of a decomposed gate has to carry that phase explicitly, usually as an extra phase gate on the control. Three programs can implement the same rotation and print three different matrices, all correct, differing only in $e^{i\\alpha}$ — harmless until one of them is controlled.'},

/* ---- 4.4 ---- */
{t:'h2', num:'4.4', text:'Reversible embeddings'},

{t:'p', text:'An AND gate takes two bits and returns one, so four inputs land on two outputs, the inputs cannot be recovered, and the map is not invertible. A unitary is invertible by definition, so no unitary implements AND as written. The fix is not to change the function but to keep enough of the input alongside the answer.'},

{t:'eqbox', cap:'the reversible embeddings', tex:['(a,\\,b) \\longmapsto (a,\\;a\\oplus b) \\qquad \\text{is exactly CNOT}', '|x\\rangle|y\\rangle \\longmapsto |x\\rangle\\,|y\\oplus f(x)\\rangle \\qquad \\text{for any } f'],
 after:'The first map is its own inverse — apply it twice and $a\\oplus b\\oplus a=b$ comes back — so it is a permutation of the four inputs, which is what a unitary on the computational basis is allowed to be. The second is the general pattern: keep the input, and write the answer into a second register by addition rather than by overwriting. Chapter 6 calls that an oracle and builds every algorithm on it. AND itself needs a third wire, $(a,b,c)\\mapsto(a,b,c\\oplus ab)$, which is the Toffoli gate.'},

{t:'ex', hd:'Example 4.9 · a reversible half adder', rows:[
 ['Given','Two input bits $a,b$, with sum $s=a\\oplus b$ and carry $c=ab$. The wires $(a,b,s,c)$ start as $(1,1,0,0)$. CNOTs from $a$ and from $b$ write into $s$; a Toffoli on $a,b$ writes into $c$.'],
 ['Find','The outputs $(s,c)$, and a check that the circuit can be undone.'],
 ['Step 1 · The two CNOTs write the sum','Each CNOT adds its control into $s$. After both, $s=0\\oplus1\\oplus1=a\\oplus b=0$. $$(1,1,0,0)\\;\\xrightarrow{\\;a\\to s\\;}\\;(1,1,1,0)\\;\\xrightarrow{\\;b\\to s\\;}\\;(1,1,0,0)$$'],
 ['Step 2 · The Toffoli writes the carry','The Toffoli adds $ab=1$ into $c$. The inputs are still there, so the output names the input. One plus one is $10$ in binary. $$(1,1,0,0)\\;\\xrightarrow{\\;ab\\to c\\;}\\;(1,1,0,1)$$'],
 ['Step 3 · Run it backwards','Each of these gates is its own inverse, so the reverse circuit is the same gates in reverse order. All four wires return to the start. $$(1,1,0,1)\\;\\xrightarrow{\\;ab\\to c\\;}\\;(1,1,0,0)\\;\\xrightarrow{\\;b\\to s\\;}\\;(1,1,1,0)\\;\\xrightarrow{\\;a\\to s\\;}\\;(1,1,0,0)$$'],
 ['Check','The same three gates give $(a,b,0,0)\\mapsto(a,b,a\\oplus b,ab)$ for all four inputs. The map is invertible because the inputs were preserved.'],
 ['Common error','Writing the sum onto $b$ itself with a CNOT from $a$. Then $b$ holds $a\\oplus b=0$ when the Toffoli reads it, and the carry comes out $1\\cdot0=0$ instead of $1$.']]},

{t:'box', kind:'def', hd:'Erasing a bit costs energy, and that is not a metaphor', html:'Landauer\u2019s argument ties the erasure of one unknown, equally likely bit to a definite minimum heat, $k_{B}T\\ln 2$, released into the environment. Reversible computation is the way around it, and the reason it matters here is narrower and sharper: a quantum computer cannot erase inside a coherent block at all, because erasure is exactly the operation a unitary is not.'},

{t:'p', text:'Any real computation needs somewhere to put intermediate results. Those extra qubits are <b>ancillas</b>, they start in a known state, and the problem is what they hold at the end. Run a computation on an input in superposition and the ancilla holds a different value in each branch, so the output register is entangled with the workings.'},

{t:'eqbox', cap:'compute, copy out, uncompute', tex:['\\sum_{x} c_{x}\\,|x\\rangle|0\\rangle \\;\\longmapsto\\; \\sum_{x} c_{x}\\,|x\\rangle\\,|g(x)\\rangle \\qquad \\text{(dirty)}', 'V_{f}^{\\dagger}\\;\\left(\\text{copy}\\right)\\;V_{f} \\;:\\; |x\\rangle|0\\rangle|y\\rangle \\;\\longmapsto\\; |x\\rangle|0\\rangle|y\\oplus f(x)\\rangle'],
 after:'The repair is three steps: compute, copy the answer out with a CNOT, then run the computation backwards. The ancilla leaves as it arrived and every branch agrees about it, so it is no longer entangled with anything, and the branches can interfere again. The cost is that the work is done twice.'},

{t:'ex', hd:'Example 4.10 · a dirty ancilla', rows:[
 ['Given','The register is $|{+}\\rangle_{r}$ and the ancilla $|0\\rangle_{a}$. A CNOT from $r$ to $a$ writes $g(x)=x$. Then $H$ acts on $r$, and $r$ is read.'],
 ['Find','$p(0)$ for the register, and $p(0)$ when the ancilla is uncomputed before the Hadamard.'],
 ['Step 1 · Compute','The CNOT flips the ancilla only in the branch $x=1$. $$\\tfrac{1}{\\sqrt2}\\left(|0\\rangle_{r}+|1\\rangle_{r}\\right)|0\\rangle_{a}\\;\\longmapsto\\;\\tfrac{1}{\\sqrt2}\\left(|0\\rangle_{r}|0\\rangle_{a}+|1\\rangle_{r}|1\\rangle_{a}\\right)$$'],
 ['Step 2 · Hadamard with the ancilla dirty','Expand $H|0\\rangle$ and $H|1\\rangle$ and group by the register. The two $|0\\rangle_{r}$ terms sit beside orthogonal ancilla states, so they do not interfere: their probabilities add, $\\tfrac14+\\tfrac14$. $$\\begin{aligned}&\\tfrac12\\left[|0\\rangle_{r}\\left(|0\\rangle_{a}+|1\\rangle_{a}\\right)+|1\\rangle_{r}\\left(|0\\rangle_{a}-|1\\rangle_{a}\\right)\\right]\\\\&p(0)=\\left\\|\\tfrac12\\left(|0\\rangle_{a}+|1\\rangle_{a}\\right)\\right\\|^{2}=\\tfrac12\\end{aligned}$$'],
 ['Step 3 · Restart from Step 1 and uncompute first','Take the state after Step 1, not the one after Step 2. A second CNOT clears the ancilla in both branches, the register is a product with it again, and the interference is back. $$\\tfrac{1}{\\sqrt2}\\left(|00\\rangle+|11\\rangle\\right)\\;\\xrightarrow{\\;\\text{CNOT}\\;}\\;|{+}\\rangle_{r}|0\\rangle_{a}\\;\\xrightarrow{\\;H\\;}\\;|0\\rangle_{r}|0\\rangle_{a},\\qquad p(0)=1$$'],
 ['Check','With the ancilla dirty the register alone is $\\rho_{r}=I/2$, and every reading of $I/2$ in any basis is a fair coin, which is the $\\tfrac12$ of Step 2.'],
 ['Common error','Treating the ancilla as scratch that can be ignored. It is entangled with the register, and ignoring it is the same as tracing it out: the register becomes $I/2$.']]},

{t:'box', kind:'err', hd:'A dirty ancilla destroys an algorithm silently', html:'It raises no error, the state is still normalised, and the circuit still runs. What is lost is the cancellation every algorithm in chapter 6 depends on, and the symptom is a flat output distribution that looks like noise. The smallest example is a one-qubit register left as a Bell pair with its ancilla: the register alone is $I/2$, so a Hadamard followed by a measurement returns a coin where a clean ancilla would have given $0$ with certainty. Counting the ancillas and checking that each returns to $|0\\rangle$ is part of reading a circuit, not an optimisation afterwards.'},

/* ---- 4.5 ---- */
{t:'h2', num:'4.5', text:'Two-qubit gates'},

{t:'p', text:'Chapter 3 fixed the convention for states, and it is repeated here because this is where it starts breaking results rather than merely labels. A pair is written $|q_1q_0\\rangle$ with the higher-numbered qubit on the left, and entry $x$ of the column is the amplitude of the bit string $x$, so $x=2q_1+q_0$. A gate on one qubit alone is then written with the identity in the other slot, and <b>which</b> slot is the whole content of the statement.'},

{t:'eqbox', cap:'a one-qubit gate on a named qubit of a pair', tex:['\\text{on } q_{0}: \\; I\\otimes A, \\qquad \\text{on } q_{1}: \\; A\\otimes I', '\\left(I\\otimes X\\right)|10\\rangle = |11\\rangle, \\qquad \\left(X\\otimes I\\right)|10\\rangle = |00\\rangle'],
 after:'Both are four-by-four unitaries, both are perfectly valid gates, and they do different things. Nothing in the mathematics protects a reader who picks the wrong one: the result is normalised, its probabilities add to one, and it describes a different experiment. Whenever a state or a gate moves between two pieces of software, prepare $|10\\rangle$, apply $X$ to the qubit you mean, and print all four amplitudes. It takes a minute and it is the only reliable test — reading the wire order off a circuit picture is not one, because drawing conventions and index conventions are independent.'},

{t:'p', text:'The controlled-NOT flips one qubit exactly when the other is one. Its action on the computational basis is a permutation, and which qubit is the control changes the matrix, so a CNOT written down without naming its control and its target is not yet a gate. This course draws $q_0$ at the top of a circuit and uses it as the control unless a scene says otherwise.'},

{t:'eqbox', cap:'the two CNOT matrices, in the basis order $|00\\rangle,|01\\rangle,|10\\rangle,|11\\rangle$', tex:['\\mathrm{CNOT}:\\; |c\\rangle|t\\rangle \\longmapsto |c\\rangle|c\\oplus t\\rangle', '\\mathrm{CNOT}_{0\\to 1} = \\begin{bmatrix}1&0&0&0\\\\0&0&0&1\\\\0&0&1&0\\\\0&1&0&0\\end{bmatrix}, \\qquad \\mathrm{CNOT}_{1\\to 0} = \\begin{bmatrix}1&0&0&0\\\\0&1&0&0\\\\0&0&0&1\\\\0&0&1&0\\end{bmatrix}'],
 after:'The subscript reads control to target. The first exchanges the second and fourth basis states and the second exchanges the third and fourth, and they are different gates: handed $\\tfrac{1}{\\sqrt2}(|00\\rangle+|10\\rangle)$, one of them does nothing at all and the other produces a maximally entangled pair.'},

{t:'ex', hd:'Derivation 4.5 · the CNOT in branch form, and phase kickback', rows:[
 ['Step 1 · One term for each control value','The right factor acts on $q_{0}$, the control. When it is $|0\\rangle$ the target gets $I$; when it is $|1\\rangle$ the target gets $X$. $$\\mathrm{CNOT}_{0\\to1}=I\\otimes|0\\rangle\\langle0|+X\\otimes|1\\rangle\\langle1|$$'],
 ['Step 2 · Rebuild the columns','Write $|q_{1}q_{0}\\rangle$. The two strings with $q_{0}=1$ swap: the gate exchanges basis states $1$ and $3$, counting from $0$, which are columns $1$ and $3$ of the identity. $$|00\\rangle\\mapsto|00\\rangle,\\quad|01\\rangle\\mapsto|11\\rangle,\\quad|10\\rangle\\mapsto|10\\rangle,\\quad|11\\rangle\\mapsto|01\\rangle$$'],
 ['Step 3 · Phase kickback','Apply each term of Step 1 to its branch, with the target $q_{1}$ in $|{-}\\rangle$. $X|{-}\\rangle=-|{-}\\rangle$, and the sign is moved onto the $|1\\rangle$ branch of the control. $$\\begin{aligned}\\mathrm{CNOT}_{0\\to1}\\,|{-}\\rangle\\left(\\alpha|0\\rangle+\\beta|1\\rangle\\right)&=\\alpha|{-}\\rangle|0\\rangle+\\beta\\left(X|{-}\\rangle\\right)|1\\rangle\\\\&=|{-}\\rangle\\left(\\alpha|0\\rangle-\\beta|1\\rangle\\right)\\end{aligned}$$']]},

{t:'box', kind:'ok', hd:'The control is not a spectator', html:'Prepare the target in $|{-}\\rangle$ and let the control be $\\alpha|0\\rangle+\\beta|1\\rangle$. The gate does nothing in the $|0\\rangle$ branch, and in the $|1\\rangle$ branch it applies $X$, which gives $X|{-}\\rangle=-|{-}\\rangle$. The target comes out exactly as it went in and the control comes out as $\\alpha|0\\rangle-\\beta|1\\rangle$: it has been hit with $Z$. This is <b>phase kickback</b>, two chapters early, and it is the whole mechanism of chapter 6. Consistently, $\\mathrm{CNOT}_{0\\to1}=(H\\otimes H)\\,\\mathrm{CNOT}_{1\\to0}\\,(H\\otimes H)$: in the $X$ basis the gate runs the other way round.'},

{t:'p', text:'Two more two-qubit gates complete what this course needs. The controlled-$Z$ multiplies one basis state by $-1$ and leaves the other three alone; being diagonal it moves no computational-basis probability at all, and being symmetric under exchanging its qubits it has no unique target. SWAP exchanges the two qubits, sends products to products, and creates no entanglement whatever it is given.'},

{t:'eqbox', cap:'CZ and SWAP, and what each costs', tex:['\\mathrm{CZ} = \\operatorname{diag}(1,1,1,-1) = \\left(H\\otimes I\\right)\\,\\mathrm{CNOT}_{0\\to 1}\\,\\left(H\\otimes I\\right)', '\\mathrm{SWAP} = \\mathrm{CNOT}_{0\\to 1}\\;\\mathrm{CNOT}_{1\\to 0}\\;\\mathrm{CNOT}_{0\\to 1}'],
 after:'A machine that provides one of CZ and CNOT provides both, at the cost of two one-qubit gates; which is native is a hardware question. SWAP is the expensive one: three two-qubit gates to move a state one step across a chip. Hardware does not let every pair of qubits interact, so a compiler moves qubits along the coupling map with SWAPs until the pair it needs is adjacent, and on some circuits those routing gates outnumber the gates the programmer wrote.'},

{t:'ex', hd:'Derivation 4.5 · CZ from a CNOT, and why it has no preferred control', rows:[
 ['Step 1 · Conjugate the branch form','Start from the branch form of $\\mathrm{CNOT}_{0\\to1}$. The Hadamards act on $q_{1}$, the left factor, and pass through the right factor untouched. $$\\begin{aligned}&(H\\otimes I)\\left(I\\otimes|0\\rangle\\langle0|+X\\otimes|1\\rangle\\langle1|\\right)(H\\otimes I)\\\\&\\quad=H^{2}\\otimes|0\\rangle\\langle0|+HXH\\otimes|1\\rangle\\langle1|\\end{aligned}$$'],
 ['Step 2 · Simplify','$H^{2}=I$ and $HXH=Z$. Only $|11\\rangle$ meets a $-1$: $q_{0}=1$ applies $Z$ to $q_{1}=1$. $$=I\\otimes|0\\rangle\\langle0|+Z\\otimes|1\\rangle\\langle1|=\\operatorname{diag}(1,1,1,-1)$$'],
 ['Step 3 · The roles can swap','This form puts the control on $q_{1}$ and gives the same diagonal: the sign appears only when both bits are $1$. So the gate has no preferred control. $$\\mathrm{CZ}=|0\\rangle\\langle0|\\otimes I+|1\\rangle\\langle1|\\otimes Z$$']]},

{t:'ex', hd:'Derivation 4.5 · SWAP from three CNOTs', rows:[
 ['Step 1 · The first CNOT','Write $|q_{1}q_{0}\\rangle=|a\\,b\\rangle$. The control $q_{0}=b$ is added into $q_{1}$. $$|a\\,b\\rangle\\;\\xrightarrow{\\;0\\to1\\;}\\;|a\\oplus b,\\;b\\rangle$$'],
 ['Step 2 · The middle CNOT','Now $q_{1}$ is the control. $b\\oplus b=0$, so $q_{0}$ is left holding $a$. $$|a\\oplus b,\\;b\\rangle\\;\\xrightarrow{\\;1\\to0\\;}\\;|a\\oplus b,\\;b\\oplus a\\oplus b\\rangle=|a\\oplus b,\\;a\\rangle$$'],
 ['Step 3 · The last CNOT','Every basis string is exchanged. The gates are linear, so every superposition of strings is exchanged too. $$|a\\oplus b,\\;a\\rangle\\;\\xrightarrow{\\;0\\to1\\;}\\;|a\\oplus b\\oplus a,\\;a\\rangle=|b\\,a\\rangle$$']]},

{t:'box', kind:'warn', hd:'A diagonal gate is not a harmless gate', html:'CZ changes no outcome probability of any computational-basis measurement made immediately afterwards, which makes it look inert. It is not: handed $|{+}\\rangle\\otimes|{+}\\rangle$ it produces a maximally entangled state. The phase it writes is relative between branches, and one later Hadamard turns it into a change of the joint computational-basis probabilities. Likewise, relabelling two qubits is free and swapping them is not — a SWAP is required only when the two must physically move relative to a fixed coupling map.'},

/* ---- 4.6 ---- */
{t:'h2', num:'4.6', text:'Entanglement from a gate'},

{t:'p', text:'A gate of the form $U_A\\otimes U_B$ acts on each half separately. In the Schmidt decomposition of chapter 3 it rotates the two bases and leaves the coefficients exactly where they were, so the entropy is unchanged and <b>no amount of one-qubit work creates entanglement</b>. A gate that acts on both qubits is required, and it is called entangling when it entangles some product input; SWAP acts on both qubits and entangles nothing.'},

{t:'eqbox', cap:'one CNOT, and how much it makes', tex:['\\left(U_{A}\\otimes U_{B}\\right)\\sum_{k}\\sqrt{\\lambda_{k}}\\,|u_{k}\\rangle|v_{k}\\rangle = \\sum_{k}\\sqrt{\\lambda_{k}}\\,\\left(U_{A}|u_{k}\\rangle\\right)\\left(U_{B}|v_{k}\\rangle\\right)', '|00\\rangle \\xrightarrow{\\;I\\otimes R_{y}(\\theta)\\;} \\cos\\tfrac{\\theta}{2}|00\\rangle + \\sin\\tfrac{\\theta}{2}|01\\rangle \\xrightarrow{\\;\\mathrm{CNOT}_{0\\to 1}\\;} \\cos\\tfrac{\\theta}{2}|00\\rangle + \\sin\\tfrac{\\theta}{2}|11\\rangle'],
 after:'At $\\theta=90^{\\circ}$ the output is $|\\Phi^{+}\\rangle$ and the two halves are maximally entangled; at $\\theta=0$ nothing happened at all and the same gate produced a product state. So a gate is entangling if it entangles <b>some</b> input, not every input.'},

{t:'fig', svg:entangling, cap:'How much entanglement one CNOT produces, against the tilt it is handed. Zero at both ends, where the input is a computational-basis state and the gate is a permutation, and one full bit in the middle.'},

{t:'ex', hd:'Example 4.11 · entanglement from a tilted control', rows:[
 ['Given','$|00\\rangle$, then $R_{y}(60^{\\circ})$ on $q_{0}$, then $\\mathrm{CNOT}_{0\\to1}$.'],
 ['Find','The entanglement entropy of either qubit.'],
 ['Step 1 · Tilt, then entangle','$R_{y}(60^{\\circ})$ uses half the angle. The CNOT flips $q_{1}$ in the branch where $q_{0}=1$. $$|00\\rangle\\;\\to\\;\\cos30^{\\circ}|00\\rangle+\\sin30^{\\circ}|01\\rangle\\;\\to\\;\\tfrac{\\sqrt3}{2}|00\\rangle+\\tfrac12|11\\rangle$$'],
 ['Step 2 · The reduced state','The state is already in Schmidt form, so tracing out one qubit leaves the squared coefficients on the diagonal. $$\\rho=\\operatorname{diag}\\left(\\tfrac34,\\;\\tfrac14\\right)$$'],
 ['Step 3 · The entropy','$-\\tfrac14\\log_{2}\\tfrac14=\\tfrac12$ exactly, and $-\\tfrac34\\log_{2}\\tfrac34\\approx0.311$. $$S=-\\tfrac34\\log_{2}\\tfrac34-\\tfrac14\\log_{2}\\tfrac14\\approx0.311+0.5=0.811\\text{ bits}$$'],
 ['Check','Between zero and one bit: the pair is entangled, but not maximally. A Hadamard on each qubit afterwards is a local gate, so it leaves the Schmidt coefficients and the $0.811$ bits unchanged.'],
 ['Common error','Putting the amplitudes $0.866$ and $0.5$ into the entropy formula. The entropy takes the eigenvalues of $\\rho$, which are their squares.']]},

{t:'box', kind:'err', hd:'A circuit diagram is not a proof of entanglement', html:'The output of a Bell circuit on real hardware is entangled only if the gates were good enough. Establishing it requires measurements in more than one basis, or a witness, with the uncertainty reported. Naming the circuit is not measuring the state, and a noisy Bell circuit produces a separable mixture long before it stops producing something.'},

/* ---- 4.7 ---- */
{t:'h2', num:'4.7', text:'Universality'},

{t:'p', text:'Two universality statements, and they promise different things. The exact one needs a continuum of one-qubit gates; the approximate one, with the set shown here, uses four fixed gates and a budget, and other finite universal sets exist. Both need an entangling gate, and no set of one-qubit gates alone is universal for any number of qubits.'},

{t:'eqbox', cap:'two universal sets', tex:['\\left\\{\\text{every one-qubit gate}\\right\\} \\cup \\left\\{\\mathrm{CNOT}\\right\\} \\;\\Longrightarrow\\; \\text{every unitary, exactly}', '\\left\\{H,\\;S,\\;T,\\;\\mathrm{CNOT}\\right\\} \\;\\Longrightarrow\\; \\text{every unitary, to any } \\varepsilon > 0'],
 after:'Both statements hold up to a global phase. Only approximation is possible in the second case, because a finite set of gates generates a countable set of circuits and the unitaries are not countable. The price of $\\varepsilon$ is length: the Solovay–Kitaev result says a one-qubit gate can be reached with a number of gates growing like a power of $\\log(1/\\varepsilon)$, which is cheap. For example, with a length that grows like $\\log^{2}(1/\\varepsilon)$, dropping $\\varepsilon$ from $10^{-2}$ to $10^{-4}$ multiplies the length by four.'},

{t:'box', kind:'def', hd:'Why $T$ is singled out, and what "universal" does not promise', html:'$H$, $S$ and CNOT generate the Clifford group, which maps Pauli operators to Pauli operators. That structure makes Clifford circuits classically simulable in polynomial time, so a Clifford-only machine offers no advantage at all. $T$ is the gate of $\\{H,S,T,\\mathrm{CNOT}\\}$ that leaves the group, and in a fault-tolerant machine it is the costly one: counting $T$ gates is how the cost of a fault-tolerant circuit is usually reported. Universality itself is a reachability claim and not a performance claim: counting shows there are far more $n$-qubit unitaries than short circuits, so a generic one needs a circuit exponential in $n$. It makes a machine programmable; it is never an argument that a particular task is fast.'},

{t:'ex', hd:'Derivation 4.7 · S keeps X a Pauli and T does not', rows:[
 ['Step 1 · Conjugate X by a phase gate','The left factor multiplies the second row by $e^{i\\varphi}$; the right factor multiplies the second column by $e^{-i\\varphi}$. $$\\begin{aligned}P(\\varphi)\\,X\\,P(\\varphi)^{\\dagger}&=\\begin{bmatrix}1&0\\\\0&e^{i\\varphi}\\end{bmatrix}\\begin{bmatrix}0&1\\\\1&0\\end{bmatrix}\\begin{bmatrix}1&0\\\\0&e^{-i\\varphi}\\end{bmatrix}\\\\&=\\begin{bmatrix}0&e^{-i\\varphi}\\\\e^{i\\varphi}&0\\end{bmatrix}\\end{aligned}$$'],
 ['Step 2 · Write it in Paulis','$\\cos\\varphi X+\\sin\\varphi Y$ has off-diagonal entries $\\cos\\varphi\\mp i\\sin\\varphi$. The axis of $X$ has turned by $\\varphi$ about $z$. $$\\begin{bmatrix}0&e^{-i\\varphi}\\\\e^{i\\varphi}&0\\end{bmatrix}=\\cos\\varphi\\,X+\\sin\\varphi\\,Y$$'],
 ['Step 3 · S and T','$\\varphi=\\pi/2$ lands on a Pauli. $\\varphi=\\pi/4$ lands between two, so $T$ is not a Clifford gate. $$S\\,X\\,S^{\\dagger}=Y,\\qquad T\\,X\\,T^{\\dagger}=\\tfrac{1}{\\sqrt2}\\left(X+Y\\right)$$']]},

{t:'ex', hd:'Example 4.12 · one gate, two directions', rows:[
 ['Given','$\\tfrac{1}{\\sqrt2}(|00\\rangle+|10\\rangle)$, that is $q_1$ in $|{+}\\rangle$ and $q_0$ in $|0\\rangle$, and a CNOT whose direction has not been named.'],
 ['Find','The output for each direction, and its entanglement.'],
 ['Solution','With $q_0$ as control the control is $0$ in both terms, so nothing happens and the state stays a product: $S=0$. With $q_1$ as control, $|10\\rangle\\to|11\\rangle$ and the output is $\\tfrac{1}{\\sqrt2}(|00\\rangle+|11\\rangle)=|\\Phi^{+}\\rangle$, with Schmidt weights $\\tfrac12,\\tfrac12$ and $S=1$ bit.'],
 ['Check','The reduced states agree: after the first, each qubit is pure with purity one; after the second, both are $I/2$ with purity one half. "Apply a CNOT" was never an instruction — one direction produces a maximally entangled pair and the other produces nothing.']]},

/* ---- 4.8 ---- */
{t:'h2', num:'4.8', text:'Summary'},

{t:'ul', items:[
 'A pure qubit state is $\\cos\\frac{\\theta}{2}|0\\rangle+e^{i\\varphi}\\sin\\frac{\\theta}{2}|1\\rangle$ at the point $\\mathbf{r}=(\\sin\\theta\\cos\\varphi,\\sin\\theta\\sin\\varphi,\\cos\\theta)$. Opposite points are orthogonal states, and $|\\langle\\chi|\\psi\\rangle|^{2}=\\cos^{2}(\\Theta/2)$.',
 'A global phase moves nothing and a relative phase moves the azimuth by itself. A $2\\pi$ rotation is $-I$, which is invisible on one qubit and observable under a control.',
 '$R_{\\mathbf{n}}(\\alpha)=\\cos\\frac{\\alpha}{2}I-i\\sin\\frac{\\alpha}{2}\\,\\mathbf{n}\\cdot\\boldsymbol\\sigma$ turns the Bloch vector about $\\mathbf{n}$ by $\\alpha$, and every one-qubit gate is one of these up to a phase. Each Pauli is a half turn, $H$ a half turn about $(\\hat{x}+\\hat{z})/\\sqrt2$, and $P(\\varphi)$ a turn about $z$.',
 'A circuit reads left to right and its matrices multiply right to left. Three turns and a phase reach every one-qubit gate, and $U(\\theta,\\phi,\\lambda)$ is the same statement as one matrix.',
 'An irreversible function is embedded as $|x\\rangle|y\\rangle\\mapsto|x\\rangle|y\\oplus f(x)\\rangle$, and the ancillas it needs have to be uncomputed or the interference is lost.',
 'Two qubits are $|q_1q_0\\rangle$ with $x=2q_1+q_0$; a gate on one is $A\\otimes I$ or $I\\otimes A$; a CNOT is not a gate until its control is named. CZ writes a phase and is symmetric, and SWAP costs three CNOTs.',
 'No local gate changes the Schmidt coefficients, so an entangling gate is needed, and one kind of entangling gate, used as often as needed, is enough. Every one-qubit gate plus CNOT is exactly universal, and $H,S,T$ and CNOT reach any accuracy, paid for in depth.']},

{t:'box', kind:'err', hd:'Four errors that cost a whole question', html:'Reading the angle inside a rotation as the angle on the sphere, which is always wrong by a factor of two. Multiplying a circuit left to right. Dropping a global phase from a gate that is about to be controlled. And applying a one-qubit gate to the other qubit of a pair, which no later check will catch on its own.'},

{t:'box', kind:'ok', hd:'What comes next', html:'Chapter 5 runs these gates: how a circuit is actually executed, what a shot count buys against an exact statevector, and what a compiler does to a circuit before the machine sees it. Then two protocols are worked end to end on it, teleportation and Grover, using nothing beyond the gates written down here.'}

];
})();
