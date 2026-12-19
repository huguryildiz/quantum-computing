/* Ch. 3 deck figures. Each function fills an <svg data-fig="name"> placeholder. Every bar and curve is
   computed from the formula the slide states. */
(function(){
const C = {in:'#14707F', op:'#C08422', out:'#4A7A46', ph:'#6A5A92', err:'#A63B2A',   // figure colour roles
           ink:'#23264A', grid:'#D5D9E6', mute:'#6B7088', paper:'#FFFFFF',
           decIn:'rgba(20,112,127,0.22)', decOut:'rgba(74,122,70,0.22)', decPh:'rgba(106,90,146,0.22)'};
const FONT = "'Source Sans 3',Arial,sans-serif";                                         // label font
const ns = 'http://www.w3.org/2000/svg';
const f1 = v => (Math.round(v*10)/10).toString();                                         // one decimal
// small SVG builders
const T = (x,y,s,o={}) => `<text x="${f1(x)}" y="${f1(y)}" style="font-family:${FONT}" font-size="${o.fs||20}" fill="${o.c||C.ink}" text-anchor="${o.a||'middle'}"${o.it?' font-style="italic"':''}${o.w?` font-weight="${o.w}"`:''}>${s}</text>`;
const L = (d,o={}) => `<path d="${d}" fill="none" stroke="${o.c||C.ink}" stroke-width="${o.sw||2.5}"${o.dash?` stroke-dasharray="${o.dash}"`:''} stroke-linecap="round"/>`;
const D = (x,y,r,c) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}"/>`;
const it = s => `<tspan font-style="italic">${s}</tspan>`;                               // italic symbol
const sub = s => `<tspan font-size="0.72em" dy="6">${s}</tspan><tspan dy="-6"> </tspan>`; // subscript
const sup = s => `<tspan font-size="0.68em" dy="-12">${s}</tspan><tspan dy="12"> </tspan>`; // superscript
// filled triangle arrowhead at (x,y) pointing along angle a (radians, SVG y down)
const head = (x,y,a,c,s=16) => { const p=[[x,y],[x-s*Math.cos(a)+s*0.45*Math.sin(a),y-s*Math.sin(a)-s*0.45*Math.cos(a)],[x-s*Math.cos(a)-s*0.45*Math.sin(a),y-s*Math.sin(a)+s*0.45*Math.cos(a)]];
  return `<path d="M${p.map(q=>f1(q[0])+','+f1(q[1])).join(' L')} Z" fill="${c}"/>`; };

/* A plot frame: data ranges mapped to a pixel box. */
function frame(W,H,pad,xr,yr){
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
const PI = Math.PI;
const piT = [[0,'0'],[PI,'π'],[2*PI,'2π'],[3*PI,'3π'],[4*PI,'4π']];

const FIG = {};

const rho = (a,b) => `${it('ρ')}${sub(a+b)}`;                                            // rho_ab label
const num = v => v.toFixed(2).replace(/0+$/,'').replace(/\.$/,'');                       // short tick label

/* Derivation 3.1: the physical region |c|^2 <= p(1-p) of M = [[p,c],[c,1-p]], c real.
   One pixel scale on both axes (360 px to the unit), so the half disc is round. */
FIG.physical = () => {
  const k=360, pad={l:80,r:40,t:40,b:80}, xr=[-0.15,1.25], yr=[0,0.92];
  const W=pad.l+pad.r+k*(xr[1]-xr[0]), H=pad.t+pad.b+k*(yr[1]-yr[0]);
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[0,0.25,0.5,0.75,1].map(v=>[v,num(v)]),[0,0.25,0.5,0.75].map(v=>[v,num(v)]),22);
  const arc=Array.from({length:161},(_,i)=>{const p=i/160; return [p,Math.sqrt(Math.max(0,p*(1-p)))];});
  s+=`<path d="${F.path(arc)} Z" fill="${C.decIn}" stroke="none"/>`;                     // shaded physical region
  s+=L(F.path(arc),{c:C.in,sw:3.5});                                                     // edge: pure matrices
  s+=D(F.X(0.55),F.Y(0.20),9,C.out)+T(F.X(0.55)+16,F.Y(0.20)+8,'a state',{fs:24,c:C.out,a:'start'});
  s+=D(F.X(0.5),F.Y(0.8),9,C.err)+T(F.X(0.5)+16,F.Y(0.8)+8,`not a state: ${it('p')} = 0.5, ${it('c')} = 0.8`,{fs:24,c:C.err,a:'start'});
  s+=T(F.X(0.93),F.Y(0.36),'pure (edge)',{fs:22,c:C.in,a:'start'});
  s+=T(F.X(1.25),F.Y(0)+62,it('p'),{fs:28,a:'end'});
  s+=T(14,pad.t-14,`|${it('c')}|`,{fs:28,a:'start'});
  return s; };

/* The x-z cross-section of the ball of qubit states, isotropic (210 px to the unit). */
FIG.ball = () => {
  const k=210, pad={l:40,r:40,t:40,b:40}, xr=[-1.3,1.3], yr=[-1.25,1.25];
  const W=pad.l+pad.r+k*(xr[1]-xr[0]), H=pad.t+pad.b+k*(yr[1]-yr[0]);
  const F=frame(W,H,pad,xr,yr);
  const arc=(t0,t1)=>Array.from({length:101},(_,i)=>{const t=t0+(t1-t0)*i/100; return [Math.cos(t),Math.sin(t)];});
  let s=L(F.path(arc(0,PI)),{c:C.ink,sw:2.5})+L(F.path(arc(PI,2*PI)),{c:C.ink,sw:2.5});   // rim |r| = 1, two open halves (the converter drops closed paths)
  s+=L(`M${f1(F.X(-1.25))},${f1(F.Y(0))} H${f1(F.X(1.22))}`,{c:C.grid,sw:2})+head(F.X(1.27),F.Y(0),0,C.mute,14);
  s+=L(`M${f1(F.X(0))},${f1(F.Y(-1.2))} V${f1(F.Y(1.17))}`,{c:C.grid,sw:2})+head(F.X(0),F.Y(1.22),-PI/2,C.mute,14);
  const pu=[Math.cos(0.9),Math.sin(0.9)], mx=[0.46*Math.cos(-0.6),0.46*Math.sin(-0.6)];  // a pure and a mixed vector
  s+=L(`M${f1(F.X(0))},${f1(F.Y(0))} L${f1(F.X(pu[0]))},${f1(F.Y(pu[1]))}`,{c:C.in,sw:4})+D(F.X(pu[0]),F.Y(pu[1]),9,C.in);
  s+=T(F.X(pu[0])+18,F.Y(pu[1])-16,'pure, |r| = 1',{fs:24,c:C.in,a:'start'});
  s+=L(`M${f1(F.X(0))},${f1(F.Y(0))} L${f1(F.X(mx[0]))},${f1(F.Y(mx[1]))}`,{c:C.ph,sw:4})+D(F.X(mx[0]),F.Y(mx[1]),9,C.ph);
  s+=T(F.X(mx[0])+4,F.Y(mx[1])+40,'mixed, |r| < 1',{fs:24,c:C.ph,a:'end'});
  s+=D(F.X(0),F.Y(0),9,C.ink)+T(F.X(0)-14,F.Y(0)-14,`${it('I')}/2`,{fs:26,a:'end'});
  s+=T(F.X(1.27),F.Y(0)+34,it('x'),{fs:26,c:C.mute});
  s+=T(F.X(0)+22,F.Y(1.2)+6,it('z'),{fs:26,c:C.mute,a:'start'});
  return s; };

/* |+> under amplitude damping: rho_11 = (1-g)/2 falls linearly, |rho_01| = sqrt(1-g)/2 as a root. */
FIG.damping = () => {
  const W=700,H=470,pad={l:90,r:30,t:40,b:80}, xr=[0,1], yr=[0,0.6];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[0,0.25,0.5,0.75,1].map(v=>[v,num(v)]),[[0,'0'],[0.25,'0.25'],[0.5,'0.5']],22);
  s+=L(F.curve(g=>0.5*(1-g),0,1),{c:C.in,sw:4});
  s+=L(F.curve(g=>0.5*Math.sqrt(1-g),0,1),{c:C.ph,sw:3.5,dash:'10 8'});
  s+=T(F.X(0.2),F.Y(0.4)+30,rho('1','1'),{fs:28,c:C.in});
  s+=T(F.X(0.7),F.Y(0.27)-20,`|${rho('0','1')}|`,{fs:28,c:C.ph,a:'start'});
  s+=T(F.X(1),F.Y(0)+64,`damping ${it('γ')}`,{fs:24,a:'end',c:C.mute});
  return s; };

/* |+> under the phase-flip channel: populations flat at 1/2, |rho_01| = |1-2p|/2. */
FIG.dephasing = () => {
  const W=700,H=470,pad={l:90,r:30,t:40,b:80}, xr=[0,1], yr=[0,0.6];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[0,0.25,0.5,0.75,1].map(v=>[v,num(v)]),[[0,'0'],[0.25,'0.25'],[0.5,'0.5']],22);
  s+=L(F.curve(()=>0.5,0,1),{c:C.in,sw:4});
  s+=L(F.curve(p=>0.5*Math.abs(1-2*p),0,1),{c:C.ph,sw:3.5,dash:'10 8'});
  s+=D(F.X(0.5),F.Y(0),9,C.err)+T(F.X(0.5),F.Y(0.12),'coherence gone',{fs:22,c:C.err});
  s+=T(F.X(0.04),F.Y(0.5)-14,`${rho('0','0')} = ${rho('1','1')}`,{fs:26,c:C.in,a:'start'});
  s+=T(F.X(0.3),F.Y(0.37),`|${rho('0','1')}|`,{fs:28,c:C.ph,a:'start'});
  s+=T(F.X(1),F.Y(0)+64,`flip probability ${it('p')}`,{fs:24,a:'end',c:C.mute});
  return s; };

/* Population and coherence against t/T1, each divided by its value at t = 0, for T2 = 1.5 T1,
   with the ceiling exp(-t/(2 T1)) of T2 = 2 T1 drawn faint. */
FIG.times = () => {
  const W=1100,H=470,pad={l:90,r:30,t:40,b:80}, xr=[0,4], yr=[0,1.1];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[0,1,2,3,4].map(v=>[v,String(v)]),[[0,'0'],[0.5,'0.5'],[1,'1']],26);
  s+=L(F.curve(t=>Math.exp(-t/2),0,4),{c:C.mute,sw:2.5,dash:'3 6'});
  s+=L(F.curve(t=>Math.exp(-t),0,4),{c:C.in,sw:4});
  s+=L(F.curve(t=>Math.exp(-t/1.5),0,4),{c:C.ph,sw:3.5,dash:'10 8'});
  const leg=[[C.in,{},`population ${rho('1','1')}(${it('t')}) / ${rho('1','1')}(0)`],
             [C.ph,{dash:'10 8'},`coherence |${rho('0','1')}(${it('t')}) / ${rho('0','1')}(0)|`],
             [C.mute,{dash:'3 6'},`ceiling ${it('T')}${sub('2')} = 2${it('T')}${sub('1')}`]];   // legend, top right
  leg.forEach(([c,o,txt],i)=>{ const y=F.Y(1.0)+i*44, x=F.X(2.15);
    s+=L(`M${f1(x)},${f1(y)} H${f1(x+60)}`,Object.assign({c,sw:4},o)); s+=T(x+74,y+9,txt,{fs:28,c,a:'start'}); });
  s+=T(F.X(4),F.Y(0)+66,`${it('t')} / ${it('T')}${sub('1')}`,{fs:28,a:'end',c:C.mute});
  return s; };

/* The squared Schmidt coefficients of cos(t)|00> + sin(t)|11>: lambda_1 = cos^2, lambda_2 = sin^2. */
FIG.schmidt = () => {
  const W=700,H=470,pad={l:80,r:30,t:40,b:80}, xr=[0,PI/2], yr=[0,1.1];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[[0,'0'],[PI/8,'π/8'],[PI/4,'π/4'],[3*PI/8,'3π/8'],[PI/2,'π/2']],[[0,'0'],[0.5,'0.5'],[1,'1']],22);
  s+=L(`M${f1(F.X(PI/4))},${f1(F.Y(0))} V${f1(F.Y(1.05))}`,{c:C.mute,sw:2,dash:'4 6'});
  s+=L(F.curve(t=>Math.cos(t)**2,0,PI/2),{c:C.in,sw:4});
  s+=L(F.curve(t=>Math.sin(t)**2,0,PI/2),{c:C.ph,sw:3.5,dash:'10 8'});
  s+=T(F.X(0.3),F.Y(Math.cos(0.3)**2)+42,`${it('λ')}${sub('1')} = cos${sup('2')} θ`,{fs:24,c:C.in,a:'end'});
  s+=T(F.X(1.27),F.Y(Math.sin(1.27)**2)+42,`${it('λ')}${sub('2')} = sin${sup('2')} θ`,{fs:24,c:C.ph,a:'start'});
  s+=T(F.X(PI/4)+10,F.Y(1.02),'equal',{fs:22,c:C.mute,a:'start'});
  s+=T(F.X(PI/2),F.Y(0)+64,'θ',{fs:28,a:'end'});
  return s; };

/* The entropy -l log2 l - (1-l) log2 (1-l) of a two-term Schmidt spectrum, against lambda_1. */
FIG.entropy = () => {
  const h=l=>(l<=0||l>=1)?0:-l*Math.log2(l)-(1-l)*Math.log2(1-l);
  const W=700,H=470,pad={l:80,r:30,t:40,b:80}, xr=[0,1], yr=[0,1.15];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[0,0.25,0.5,0.75,1].map(v=>[v,num(v)]),[[0,'0'],[0.5,'0.5'],[1,'1']],22);
  s+=L(F.curve(h,0,1,600),{c:C.in,sw:4});
  s+=D(F.X(0.5),F.Y(1),9,C.out)+T(F.X(0.5),F.Y(1)-18,'one ebit',{fs:24,c:C.out});
  s+=D(F.X(0.75),F.Y(h(0.75)),8,C.ph)+T(F.X(0.75)+16,F.Y(h(0.75))-14,'0.811',{fs:22,c:C.ph,a:'start'});
  s+=T(F.X(1),F.Y(0)+64,`${it('λ')}${sub('1')}`,{fs:28,a:'end'});
  s+=T(14,pad.t-14,`${it('S')} (bits)`,{fs:24,a:'start',c:C.mute});
  return s; };

/* CHSH value S = 2(cos phi + sin phi) for |Phi+>, A0 = Z, A1 = X, B at +phi and -phi. */
FIG.chsh = () => {
  const d=PI/180, W=1100,H=470,pad={l:90,r:30,t:40,b:80}, xr=[0,90], yr=[0,3.2];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[0,15,30,45,60,75,90].map(v=>[v,v+'°']),[[0,'0'],[1,'1'],[2,'2'],[3,'3']],26);
  s+=L(`M${f1(F.X(0))},${f1(F.Y(2))} H${f1(F.X(90))}`,{c:C.err,sw:3,dash:'10 8'});
  s+=L(`M${f1(F.X(0))},${f1(F.Y(2*Math.SQRT2))} H${f1(F.X(90))}`,{c:C.out,sw:2.5,dash:'3 7'});
  s+=L(F.curve(f=>2*(Math.cos(f*d)+Math.sin(f*d)),0,90),{c:C.in,sw:4});
  s+=D(F.X(45),F.Y(2*Math.SQRT2),9,C.out)+T(F.X(45),F.Y(2*Math.SQRT2)-18,'2√2 ≈ 2.83 at 45°',{fs:28,c:C.out});
  s+=T(F.X(3),F.Y(2)+34,'classical bound 2',{fs:28,c:C.err,a:'start'});
  s+=T(F.X(90),F.Y(0)+64,`φ (degrees)`,{fs:28,a:'end',c:C.mute});
  s+=T(14,pad.t-14,it('S'),{fs:28,a:'start'});
  return s; };

document.querySelectorAll('svg[data-fig]').forEach(el=>{
  const f = FIG[el.dataset.fig]; if(!f) return;
  el.setAttribute('xmlns',ns); el.innerHTML = f();                                         // draw into the placeholder
});
})();
