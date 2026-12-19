/* Ch. 4 deck figures. Each function fills an <svg data-fig="name"> placeholder.
   Every sphere is drawn in an isotropic frame (the same pixels to the unit on both axes) with the
   projection of the notes, (x, y, z) -> (x + 0.42 y, z + 0.24 y): the x-z plane is the page.
   Every circuit puts q0 on the top wire. */
(function(){
const C = {in:'#14707F', op:'#C08422', out:'#4A7A46', ph:'#6A5A92', err:'#A63B2A',   // figure colour roles
           ink:'#23264A', grid:'#D5D9E6', rule:'#9AA0B8', mute:'#6B7088', paper:'#FFFFFF',
           decIn:'rgba(20,112,127,0.22)'};
const FONT = "'Source Sans 3',Arial,sans-serif";                                         // label font
const ns = 'http://www.w3.org/2000/svg';
const f1 = v => (Math.round(v*10)/10).toString();                                         // one decimal
const PI = Math.PI, D2R = PI/180, R2 = Math.SQRT1_2;
// small SVG builders
const T = (x,y,s,o={}) => `<text x="${f1(x)}" y="${f1(y)}" style="font-family:${FONT}" font-size="${o.fs||24}" fill="${o.c||C.ink}" text-anchor="${o.a||'middle'}"${o.it?' font-style="italic"':''}${o.w?` font-weight="${o.w}"`:''}>${s}</text>`;
const L = (d,o={}) => `<path d="${d}" fill="none" stroke="${o.c||C.ink}" stroke-width="${o.sw||2.5}"${o.dash?` stroke-dasharray="${o.dash}"`:''} stroke-linecap="round"/>`;
const D = (x,y,r,c) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}"/>`;
const it = s => `<tspan font-style="italic">${s}</tspan>`;                               // italic symbol
const sub = s => `<tspan font-size="0.72em" dy="6">${s}</tspan><tspan dy="-6"> </tspan>`; // subscript
const ket = s => `|${s}⟩`;                                                               // ket label
// filled triangle arrowhead at (x,y) pointing along angle a (radians, SVG y down)
const head = (x,y,a,c,s=16) => { const p=[[x,y],[x-s*Math.cos(a)+s*0.45*Math.sin(a),y-s*Math.sin(a)-s*0.45*Math.cos(a)],[x-s*Math.cos(a)-s*0.45*Math.sin(a),y-s*Math.sin(a)+s*0.45*Math.cos(a)]];
  return `<path d="M${p.map(q=>f1(q[0])+','+f1(q[1])).join(' L')} Z" fill="${c}"/>`; };

/* A plot frame: data ranges mapped to a pixel box. */
let DIM=null;                                                                             // size of the last drawing
function frame(W,H,pad,xr,yr){
  DIM=[W,H];
  const X = x => pad.l + (x-xr[0])/(xr[1]-xr[0])*(W-pad.l-pad.r);                       // data to pixel, x
  const Y = y => H-pad.b - (y-yr[0])/(yr[1]-yr[0])*(H-pad.t-pad.b);                      // data to pixel, y
  const path = pts => 'M'+pts.map(p=>f1(X(p[0]))+','+f1(Y(p[1]))).join(' L');           // polyline
  const curve = (f,a,b,n=400) => path(Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n; return [x,f(x)];}));
  return {X,Y,path,curve};
}
/* Gridlines, tick labels and the two axes of a plot. xt, yt: [value, label] lists. */
function axes(F,xr,yr,xt,yt,fs){
  let s='';
  xt.forEach(([v,l])=>{ s+=L(`M${f1(F.X(v))},${f1(F.Y(yr[0]))} V${f1(F.Y(yr[1]))}`,{c:C.grid,sw:1.2}); s+=T(F.X(v),F.Y(yr[0])+fs+8,l,{fs}); });
  yt.forEach(([v,l])=>{ s+=L(`M${f1(F.X(xr[0]))},${f1(F.Y(v))} H${f1(F.X(xr[1]))}`,{c:C.grid,sw:1.2}); s+=T(F.X(xr[0])-10,F.Y(v)+fs*0.35,l,{fs,a:'end'}); });
  s+=L(`M${f1(F.X(xr[0]))},${f1(F.Y(yr[0]))} H${f1(F.X(xr[1]))} M${f1(F.X(xr[0]))},${f1(F.Y(yr[0]))} V${f1(F.Y(yr[1]))}`,{c:C.ink,sw:2});
  return s;
}

/* ---------------------------------------------------------------- spheres */
const KY=0.42, KZ=0.24;
const pj = (x,y,z) => [x+KY*y, z+KZ*y];                                                    // the notes' projection
/* An isotropic sphere frame: k px to the unit, page range xr x yr in projected units. */
function sframe(k,xr,yr,pad=20){
  const W=2*pad+k*(xr[1]-xr[0]), H=2*pad+k*(yr[1]-yr[0]);
  const F=frame(W,H,{l:pad,r:pad,t:pad,b:pad},xr,yr);
  const P=(x,y,z)=>{const q=pj(x,y,z); return [F.X(q[0]),F.Y(q[1])];};                   // 3-D point to pixel
  const poly=(pts,o)=>L('M'+pts.map(p=>{const q=P(...p); return f1(q[0])+','+f1(q[1]);}).join(' L'),o);
  return {F,P,poly,W,H};
}
/* Rim (the x-z great circle) and the dashed equator, each as two open halves (the converter drops closed paths). */
function shell(S){
  const half=(a,b,f)=>Array.from({length:111},(_,i)=>f(a+(b-a)*i/110));
  let s=S.poly(half(0,PI,t=>[Math.cos(t),0,Math.sin(t)]),{c:C.grid,sw:2.5})+S.poly(half(PI,2*PI,t=>[Math.cos(t),0,Math.sin(t)]),{c:C.grid,sw:2.5});
  s+=S.poly(half(0,PI,t=>[Math.cos(t),Math.sin(t),0]),{c:C.rule,sw:1.6,dash:'7 7'})+S.poly(half(PI,2*PI,t=>[Math.cos(t),Math.sin(t),0]),{c:C.rule,sw:1.6,dash:'7 7'});
  return s;
}
/* The three axes, each through the centre out to length r. */
function ax3(S,r){
  return S.poly([[0,0,-r],[0,0,r]],{c:C.rule,sw:1.6})+S.poly([[-r,0,0],[r,0,0]],{c:C.rule,sw:1.6})+S.poly([[0,0,0],[0,r,0]],{c:C.rule,sw:1.6});
}
/* A Bloch vector from the centre with a dot at its tip. */
function vec(S,v,c,sw=4){ const q=S.P(...v); return S.poly([[0,0,0],v],{c,sw})+D(q[0],q[1],8,c); }
/* Axis names at the ends of the three axes. */
function names(S,r){ const zx=S.P(0,0,r), xx=S.P(r,0,0), yy=S.P(0,r,0);
  return T(xx[0]+6,xx[1]+30,it('x'),{fs:26,c:C.mute})+T(zx[0]-14,zx[1]+6,it('z'),{fs:26,c:C.mute,a:'end'})+T(yy[0]+12,yy[1]+4,it('y'),{fs:26,c:C.mute,a:'start'}); }

const FIG = {};

/* Example 4.1's state, theta = 60 deg, phi = 135 deg, with both angles at their true size (190 px to the unit). */
FIG.sphere = () => {
  const S=sframe(190,[-1.45,1.85],[-1.3,1.35]);
  const th=60*D2R, ph=135*D2R, v=[Math.sin(th)*Math.cos(ph),Math.sin(th)*Math.sin(ph),Math.cos(th)];
  let s=shell(S)+ax3(S,1.22);
  s+=S.poly(Array.from({length:121},(_,i)=>{const a=PI*i/120; return [Math.sin(a)*Math.cos(ph),Math.sin(a)*Math.sin(ph),Math.cos(a)];}),{c:C.grid,sw:2});  // meridian of the state
  s+=S.poly(Array.from({length:41},(_,i)=>{const a=th*i/40; return [0.34*Math.sin(a)*Math.cos(ph),0.34*Math.sin(a)*Math.sin(ph),0.34*Math.cos(a)];}),{c:C.ink,sw:3}); // theta arc (a coordinate: neutral ink)
  s+=S.poly(Array.from({length:41},(_,i)=>{const a=ph*i/40; return [0.46*Math.cos(a),0.46*Math.sin(a),0];}),{c:C.ph,sw:3});  // phi arc in the equator
  s+=vec(S,v,C.in);
  const q=S.P(...v), tq=S.P(-0.13,0.1,0.42), pq=S.P(0.32,0.38,0);
  s+=T(tq[0]-6,tq[1]-4,it('θ'),{fs:34,c:C.ink,a:'end'})+T(pq[0]+18,pq[1]+48,it('φ'),{fs:34,c:C.ph,a:'start'});   // phi below the x axis
  s+=T(q[0]-12,q[1]-14,ket(it('ψ')),{fs:34,c:C.in,a:'end'});
  const n0=S.P(0,0,1.22), n1=S.P(0,0,-1.22);
  s+=T(n0[0]+14,n0[1]+8,ket('0'),{fs:32,a:'start'})+T(n1[0]+14,n1[1]+10,ket('1'),{fs:32,a:'start'});
  const xx=S.P(1.22,0,0), yy=S.P(0,1.22,0);
  s+=T(xx[0]+6,xx[1]+30,it('x'),{fs:26,c:C.mute})+T(yy[0]+12,yy[1]+4,it('y'),{fs:26,c:C.mute,a:'start'});
  const zz=S.P(-0.16,0,1.04); s+=T(zz[0],zz[1],it('z'),{fs:26,c:C.mute,a:'end'});                // z, just clear of the rim on the left
  return s; };

/* The six cardinal states (190 px to the unit). */
FIG.cardinal = () => {
  const S=sframe(190,[-1.55,1.85],[-1.3,1.35]);
  let s=shell(S)+ax3(S,1.22);
  [[[0,0,1],ket('0'),C.in,16,8,'start'],[[0,0,-1],ket('1'),C.in,16,8,'start'],
   [[1,0,0],ket('+'),C.out,10,34,'start'],[[-1,0,0],ket('−'),C.out,-12,34,'end'],
   [[0,1,0],ket('+'+it('i')),C.ph,14,-10,'start'],[[0,-1,0],ket('−'+it('i')),C.ph,-14,30,'end']].forEach(([v,l,c,dx,dy,a])=>{
     const q=S.P(...v); s+=vec(S,v,c,3.5)+T(q[0]+dx,q[1]+dy,l,{fs:34,c,a}); });
  const xx=S.P(1.22,0,0), zz=S.P(0,0,1.22);                                              // y is named by its two kets
  s+=T(xx[0]+8,xx[1]-10,it('x'),{fs:24,c:C.mute,a:'start'})+T(zz[0]-12,zz[1]+8,it('z'),{fs:24,c:C.mute,a:'end'});
  return s; };

/* The overlap |<chi|psi>|^2 = cos^2(Theta/2) against Theta in degrees. */
FIG.half = () => {
  const W=700, H=440, pad={l:90,r:30,t:30,b:80}, xr=[0,180], yr=[0,1.12];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[0,45,90,135,180].map(v=>[v,`${v}°`]),[0,0.25,0.5,0.75,1].map(v=>[v,String(v)]),22);
  s+=L(`M${f1(F.X(0))},${f1(F.Y(0.5))} H${f1(F.X(180))}`,{c:C.rule,sw:1.6,dash:'7 7'});
  s+=L(F.curve(d=>Math.cos(d*D2R/2)**2,0,180),{c:C.out,sw:3.5});                          // an outcome probability: green
  s+=D(F.X(90),F.Y(0.5),9,C.out)+T(F.X(96),F.Y(0.66),'a coin: right angle',{fs:24,c:C.ink,a:'start'});
  s+=D(F.X(180),F.Y(0),9,C.out)+T(F.X(178),F.Y(0.2),'orthogonal',{fs:24,c:C.out,a:'end'});
  s+=T(F.X(180),H-14,`${it('Θ')} on the sphere`,{fs:24,c:C.mute,a:'end'});
  s+=T(12,pad.t-6,`|⟨${it('χ')}|${it('ψ')}⟩|²`,{fs:24,a:'start'});
  return s; };

/* Re <0|R_z(alpha)|0> = cos(alpha/2): what a turn about its own axis leaves of |0>, alpha from 0 to 4 pi. */
FIG.cover = () => {
  const W=700, H=440, pad={l:90,r:30,t:40,b:80}, xr=[0,4], yr=[-1.2,1.2];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[[0,'0'],[1,'π'],[2,'2π'],[3,'3π'],[4,'4π']],[[-1,'−1'],[-0.5,'−0.5'],[0,'0'],[0.5,'0.5'],[1,'1']],22);
  s+=L(F.curve(u=>Math.cos(PI*u/2),0,4),{c:C.ph,sw:3.5});                                // a phase: violet
  s+=D(F.X(2),F.Y(-1),9,C.op)+T(F.X(2),F.Y(-0.8),`−${it('I')}`,{fs:26,c:C.op});           // the gate there: amber
  s+=D(F.X(4),F.Y(1),9,C.op)+T(F.X(3.88),F.Y(0.72),`+${it('I')}`,{fs:26,c:C.op,a:'end'});
  s+=T(F.X(4),H-14,`turn angle ${it('α')}`,{fs:24,c:C.mute,a:'end'});
  s+=T(12,pad.t-14,`Re ⟨0|${it('R')}${sub(it('z'))}(${it('α')})|0⟩ = cos(${it('α')}/2)`,{fs:24,a:'start'});
  return s; };

/* A rotation about an axis tilted 35 deg from z, carrying r = x-hat round a circle (190 px to the unit). */
FIG.rotation = () => {
  const S=sframe(190,[-1.45,2.0],[-1.3,1.45]);
  const b=35*D2R, n=[Math.sin(b),0,Math.cos(b)], e1=[Math.cos(b),0,-Math.sin(b)], e2=[0,1,0];
  const dt=Math.sin(b), sn=Math.sqrt(1-dt*dt);                                            // r . n and the circle radius
  const at=a=>[0,1,2].map(k=>dt*n[k]+sn*(Math.cos(a)*e1[k]+Math.sin(a)*e2[k]));            // point of the orbit
  let s=S.poly(Array.from({length:111},(_,i)=>{const t=PI*i/110; return [Math.cos(t),0,Math.sin(t)];}),{c:C.grid,sw:2.5})
       +S.poly(Array.from({length:111},(_,i)=>{const t=PI+PI*i/110; return [Math.cos(t),0,Math.sin(t)];}),{c:C.grid,sw:2.5})+ax3(S,1.2);
  s+=S.poly(Array.from({length:101},(_,i)=>at(PI*i/100)),{c:C.op,sw:2.2,dash:'9 7'})+S.poly(Array.from({length:101},(_,i)=>at(PI+PI*i/100)),{c:C.op,sw:2.2,dash:'9 7'});
  const nq=S.P(1.32*n[0],0,1.32*n[2]);
  s+=S.poly([[0,0,0],[1.32*n[0],0,1.32*n[2]]],{c:C.op,sw:3.5})+T(nq[0]+10,nq[1]-6,`<tspan font-weight="700">n</tspan>`,{fs:30,c:C.op,a:'start'});
  const r2=at(120*D2R);
  s+=vec(S,[1,0,0],C.in)+vec(S,r2,C.out);
  const q1=S.P(1,0,0), q2=S.P(...r2);
  s+=T(q1[0]+10,q1[1]+32,`<tspan font-weight="700">r</tspan>`,{fs:30,c:C.in,a:'start'})+T(q2[0]+12,q2[1]-10,`<tspan font-weight="700">r</tspan>′`,{fs:30,c:C.out,a:'start'});
  const zz=S.P(0,0,1.2); s+=T(zz[0]-12,zz[1]+8,it('z'),{fs:24,c:C.mute,a:'end'});
  return s; };

/* The Hadamard axis at 45 deg between x and z; its half turn carries |0> to |+> (190 px to the unit). */
FIG.hadamard = () => {
  const S=sframe(190,[-1.4,1.75],[-1.3,1.4]);
  let s=shell(S)+ax3(S,1.2);
  s+=S.poly([[-1.3*R2,0,-1.3*R2],[1.3*R2,0,1.3*R2]],{c:C.op,sw:3.5});
  const a=S.P(1.3*R2,0,1.3*R2); s+=T(a[0]+8,a[1]-2,`axis (${it('x')} + ${it('z')})/√2`,{fs:24,c:C.op,a:'start'});
  const orb=a=>{const c=Math.cos(a), s_=Math.sin(a); return [R2*R2*(1-c), -R2*s_, c+R2*R2*(1-c)];};   // z turned by a about (x+z)/sqrt2
  s+=S.poly(Array.from({length:61},(_,i)=>orb(PI*i/60)),{c:C.op,sw:2.2,dash:'7 6'});
  s+=vec(S,[0,0,1],C.in)+vec(S,[1,0,0],C.out);
  const p0=S.P(0,0,1), p1=S.P(1,0,0);
  s+=T(p0[0]-14,p0[1]-8,ket('0'),{fs:34,c:C.in,a:'end'})+T(p1[0]+6,p1[1]+40,ket('+'),{fs:34,c:C.out,a:'start'});
  const xx=S.P(1.2,0,0); s+=T(xx[0]+12,xx[1]+8,it('x'),{fs:24,c:C.mute,a:'start'});
  return s; };

/* The equator seen from above the north pole: |+> turned by T, S and Z (190 px to the unit). */
FIG.phases = () => {
  const k=190, W=2*20+k*3.1, H=2*20+k*2.75, F=frame(W,H,{l:20,r:20,t:20,b:20},[-1.45,1.65],[-1.3,1.45]);
  const circ=(a,b)=>F.path(Array.from({length:111},(_,i)=>{const t=a+(b-a)*i/110; return [Math.cos(t),Math.sin(t)];}));
  let s=L(circ(0,PI),{c:C.grid,sw:2.5})+L(circ(PI,2*PI),{c:C.grid,sw:2.5});
  s+=L(`M${f1(F.X(-1.24))},${f1(F.Y(0))} H${f1(F.X(1.24))} M${f1(F.X(0))},${f1(F.Y(-1.24))} V${f1(F.Y(1.24))}`,{c:C.rule,sw:1.6});
  [[0,ket('+'),C.in,10,34,'start'],[45,`${it('T')}${ket('+')}`,C.out,12,-6,'start'],[90,`${it('S')}${ket('+')}`,C.out,12,-12,'start'],[180,`${it('Z')}${ket('+')}`,C.out,-10,34,'end']].forEach(([d,l,c,dx,dy,a])=>{
    const x=Math.cos(d*D2R), y=Math.sin(d*D2R);
    s+=L(`M${f1(F.X(0))},${f1(F.Y(0))} L${f1(F.X(x))},${f1(F.Y(y))}`,{c,sw:4})+D(F.X(x),F.Y(y),8,c)+T(F.X(x)+dx,F.Y(y)+dy,l,{fs:34,c,a}); });
  s+=T(F.X(1.3),F.Y(0)-12,it('x'),{fs:24,c:C.mute,a:'start'})+T(F.X(0)+14,F.Y(1.28),it('y'),{fs:24,c:C.mute,a:'start'});
  return s; };

/* Entanglement entropy of cos(t/2)|00> + sin(t/2)|11> against the tilt t in degrees. */
FIG.entangling = () => {
  const h=l=>(l<=0||l>=1)?0:-l*Math.log2(l)-(1-l)*Math.log2(1-l);                        // binary entropy
  const W=700, H=440, pad={l:90,r:30,t:40,b:80}, xr=[0,180], yr=[0,1.15];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[0,45,90,135,180].map(v=>[v,`${v}°`]),[0,0.25,0.5,0.75,1].map(v=>[v,String(v)]),22);
  s+=L(F.curve(d=>h(Math.cos(d*D2R/2)**2),0,180),{c:C.out,sw:3.5});                       // property of the output state: green
  s+=D(F.X(0),F.Y(0),9,C.out)+D(F.X(180),F.Y(0),9,C.out)+T(F.X(90),F.Y(0.08),'zero at both ends: a product',{fs:24,c:C.ink});
  s+=D(F.X(90),F.Y(1),9,C.out)+T(F.X(90),F.Y(1)-18,'one ebit',{fs:24,c:C.ink});
  s+=D(F.X(60),F.Y(h(0.75)),9,C.out)+T(F.X(60)+14,F.Y(h(0.75))+30,'60°: 0.811 bits',{fs:24,c:C.ink,a:'start'});
  s+=T(F.X(180),H-14,`tilt ${it('θ')}`,{fs:24,c:C.mute,a:'end'});
  s+=T(12,pad.t-14,`${it('S')}(${it('ρ')}${sub(it('A'))}) in bits`,{fs:24,a:'start'});
  return s; };

/* ---------------------------------------------------------------- circuits
   spec: {wires:[left labels], right:[right labels], cols:[[ops]], dx, lw}. q0 is wire 0, the top one.
   ops: {g:label, w}            one-qubit gate box
        {cx:[controls], t}      CNOT or Toffoli (open target)
        {cg:label, c, w}        controlled gate box
        {m:basis, w}            meter on wire w
        {sw:[a,b]}              swap crosses
        {note:text, w}          free text on a wire */
function circuit(spec){
  const gap=spec.gap||100, top=50, lw=spec.lw||190, dx=spec.dx||130, bw=spec.bw||70, bh=66;
  const n=spec.wires.length, nc=spec.cols.length;
  const W=lw+dx*(nc+0.5)+(spec.rw||0), Y=i=>top+i*gap, Xc=j=>lw+dx*(j+0.5);
  DIM=[W, top+(n-1)*gap+(spec.layers?gap*0.7:56)+20];
  let s='';
  const br=spec.brk;                                                                      // a column where the wires stop (an '=' sign)
  spec.wires.forEach((l,i)=>{ s+=br===undefined?L(`M${lw-20},${Y(i)} H${f1(lw+dx*nc)}`,{c:C.ink,sw:2.5})
      :L(`M${lw-20},${Y(i)} H${f1(Xc(br)-dx*0.3)} M${f1(Xc(br)+dx*0.3)},${Y(i)} H${f1(lw+dx*nc)}`,{c:C.ink,sw:2.5}); s+=T(lw-34,Y(i)+12,l,{fs:36,c:C.in,a:'end'}); });
  (spec.right||[]).forEach((l,i)=>{ if(l) s+=T(lw+dx*nc+14,Y(i)+12,l,{fs:36,c:C.out,a:'start'}); });
  const box=(x,y,l,w=bw)=>`<rect x="${f1(x-w/2)}" y="${f1(y-bh/2)}" width="${w}" height="${bh}" rx="3" fill="${C.paper}" stroke="${C.op}" stroke-width="3"/>`+T(x,y+12,l,{fs:34});
  spec.cols.forEach((col,j)=>{ const x=Xc(j);
    col.forEach(o=>{
      if(o.g!==undefined) s+=box(x,Y(o.w),o.g,o.bw);
      else if(o.cx){ const ys=[...o.cx.map(Y),Y(o.t)], y0=Math.min(...ys), y1=Math.max(...ys);
        s+=L(`M${x},${f1(Math.min(y0,Y(o.t)-22))} V${f1(Math.max(y1,Y(o.t)+22))}`,{c:C.ink,sw:2.5});
        o.cx.forEach(c=>{ s+=D(x,Y(c),10,C.ink); });
        s+=`<circle cx="${x}" cy="${Y(o.t)}" r="22" fill="${C.paper}" stroke="${C.ink}" stroke-width="2.5"/>`+L(`M${x-22},${Y(o.t)} H${x+22} M${x},${Y(o.t)-22} V${Y(o.t)+22}`,{c:C.ink,sw:2.5}); }
      else if(o.cg!==undefined){ const yc=Y(o.c), yt=Y(o.w), e=yt>yc?yt-bh/2:yt+bh/2;
        s+=L(`M${x},${yc} V${f1(e)}`,{c:C.ink,sw:2.5})+D(x,yc,10,C.ink)+box(x,yt,o.cg,o.bw); }
      else if(o.m!==undefined){ const y=Y(o.w), w=76;
        s+=`<rect x="${x-w/2}" y="${y-bh/2}" width="${w}" height="${bh}" rx="3" fill="${C.paper}" stroke="${C.out}" stroke-width="3"/>`;
        s+=L(`M${x-24},${y+14} A26,26 0 0 1 ${x+24},${y+14}`,{c:C.out,sw:2.5})+L(`M${x},${y+16} L${x+18},${y-16}`,{c:C.out,sw:2.5});
        if(o.m) s+=T(x,y+bh/2+32,o.m,{fs:28,c:C.out}); }
      else if(o.sw){ o.sw.forEach(w=>{ const y=Y(w); s+=L(`M${x-14},${y-14} L${x+14},${y+14} M${x-14},${y+14} L${x+14},${y-14}`,{c:C.ink,sw:3}); });
        s+=L(`M${x},${Y(o.sw[0])} V${Y(o.sw[1])}`,{c:C.ink,sw:2.5}); }
      else if(o.note) s+=T(x,(Y(0)+Y(1))/2+14,o.note,{fs:44,c:C.ink});
    }); });
  if(spec.layers) spec.layers.forEach(([j,l])=>{ s+=T(Xc(j),Y(n-1)+gap*0.62,l,{fs:22,c:C.mute}); });
  return s;
}
const q = i => `${it('q')}${sub(i)}`;                                                    // wire name q_i

/* Example 4.3: R_z(2 pi) on the target, controlled by c; c read in the X basis. */
FIG.cfull = () => circuit({wires:[`${it('t')}: ${ket('+')}`,`${it('c')}: ${ket('+')}`], right:[ket('+'),''],
  cols:[[{cg:`${it('R')}${sub(it('z'))}(2π)`,c:1,w:0,bw:150}],[{m:`${it('X')} basis`,w:1}]], dx:200, lw:150});

/* Example 4.6: H, then T, then H on |0>, then a Z reading. */
FIG.hth = () => circuit({wires:[ket('0')], cols:[[{g:it('H'),w:0}],[{g:it('T'),w:0}],[{g:it('H'),w:0}],[{m:`${it('Z')} basis`,w:0}]], dx:130, lw:110, gap:90});

/* Example 4.9: the reversible half adder on the wires (a, b, s, c). */
FIG.adder = () => circuit({wires:[`${it('a')} = 1`,`${it('b')} = 1`,`${it('s')} = 0`,`${it('c')} = 0`],
  right:[it('a'),it('b'),`${it('a')} ⊕ ${it('b')}`,`${it('ab')}`],
  cols:[[{cx:[0],t:2}],[{cx:[1],t:2}],[{cx:[0,1],t:3}]], dx:140, lw:130, gap:72, rw:110});

/* Example 4.10: the dirty ancilla (CNOT, H, read) and the clean one (CNOT, CNOT, H, read). */
FIG.dirty = () => circuit({wires:[`${it('a')}: ${ket('0')}`,`${it('r')}: ${ket('+')}`],
  cols:[[{cx:[1],t:0}],[{g:it('H'),w:1}],[{m:'',w:1}]], dx:130, lw:140, gap:86});
FIG.clean = () => circuit({wires:[`${it('a')}: ${ket('0')}`,`${it('r')}: ${ket('+')}`],
  cols:[[{cx:[1],t:0}],[{cx:[1],t:0}],[{g:it('H'),w:1}],[{m:'',w:1}]], dx:130, lw:140, gap:100});

/* Example 4.11: R_y(60 deg) on q0, then CNOT from q0 to q1. */
FIG.tilt = () => circuit({wires:[`${q(0)}: ${ket('0')}`,`${q(1)}: ${ket('0')}`],
  cols:[[{g:`${it('R')}${sub(it('y'))}(60°)`,w:0,bw:150}],[{cx:[0],t:1}]], dx:210, lw:150, gap:110});

/* The two CNOT directions, q0 on top. */
FIG.cnot01 = () => circuit({wires:[q(0),q(1)], cols:[[{cx:[0],t:1}]], dx:120, lw:80, gap:100});
FIG.cnot10 = () => circuit({wires:[q(0),q(1)], cols:[[{cx:[1],t:0}]], dx:120, lw:80, gap:100});

/* SWAP as three CNOTs: 0 to 1, 1 to 0, 0 to 1 (time runs left to right). */
FIG.swap3 = () => circuit({wires:[q(0),q(1)], cols:[[{cx:[0],t:1}],[{cx:[1],t:0}],[{cx:[0],t:1}],[{note:'=',w:0}],[{sw:[0,1]}]], dx:120, lw:80, gap:100, brk:3});

/* CZ as H on q1, CNOT from q0 to q1, H on q1. */
FIG.czh = () => circuit({wires:[q(0),q(1)], cols:[[{g:it('H'),w:1}],[{cx:[0],t:1}],[{g:it('H'),w:1}]], dx:120, lw:80, gap:100});

/* Derivation 4.5: kickback, CNOT 0 to 1 with the target q1 in |->. */
FIG.kick = () => circuit({wires:[`${q(0)}: ${it('α')}${ket('0')} + ${it('β')}${ket('1')}`,`${q(1)}: ${ket('−')}`],
  right:[`${it('α')}${ket('0')} − ${it('β')}${ket('1')}`,ket('−')], cols:[[{cx:[0],t:1}]], dx:150, lw:330, gap:100, rw:260});

document.querySelectorAll('svg[data-fig]').forEach(el=>{
  const f = FIG[el.dataset.fig]; if(!f) return;
  DIM=null; const body=f();                                                               // draw, and record the frame size
  el.setAttribute('xmlns',ns); el.innerHTML = body;
  if(DIM){ el.setAttribute('viewBox',`0 0 ${f1(DIM[0])} ${f1(DIM[1])}`);                  // the figure's own frame
    const w=+el.getAttribute('width'); el.setAttribute('height',f1(w*DIM[1]/DIM[0])); }     // keep the aspect, so a sphere stays round
});
})();
