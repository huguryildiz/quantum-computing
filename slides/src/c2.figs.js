/* Ch. 2 deck figures. Each function fills an <svg data-fig="name"> placeholder. Every bar and curve is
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

/* Example 2.2: (sqrt3|0> + |1>)/2 read in the Z, X and Y bases. Bars are Born probabilities. */
FIG.threebases = () => {
  const W=1040,H=560,pad={l:100,r:24,t:40,b:130}, xr=[-0.7,7.7], yr=[0,1.12];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[],[[0,'0'],[0.5,'0.5'],[1,'1']],24);
  const a=Math.sqrt(3)/2, b=0.5;                                                         // amplitudes
  const pz=[a*a,b*b], px=[(a+b)**2/2,(a-b)**2/2], py=[(a*a+b*b)/2,(a*a+b*b)/2];          // Born probabilities
  const grp=[[pz,C.in,C.decIn,['0','1'],'Z',0],[px,C.ph,C.decPh,['+','−'],'X',3],[py,C.out,C.decOut,['+i','−i'],'Y',6]];
  grp.forEach(([pp,c,d,lab,name,x0])=>{
    pp.forEach((v,k)=>{ const n=x0+k;
      s+=`<rect x="${f1(F.X(n-0.34))}" y="${f1(F.Y(v))}" width="${f1(F.X(0.68)-F.X(0))}" height="${f1(F.Y(0)-F.Y(v))}" fill="${d}"/>`;
      s+=L(`M${f1(F.X(n-0.34))},${f1(F.Y(v))} H${f1(F.X(n+0.34))}`,{c,sw:4});
      s+=T(F.X(n),F.Y(v)-12,v.toFixed(3).replace(/0+$/,'').replace(/\.$/,''),{fs:24,c});    // value above the bar
      s+=T(F.X(n),F.Y(0)+34,lab[k],{fs:26,c:C.mute}); });
    s+=T(F.X(x0+0.5),F.Y(0)+84,`${it(name)} basis`,{fs:30,c,w:600}); });
  s+=T(14,F.Y(1.12)-14,'probability',{fs:22,a:'start',c:C.mute});
  return s; };

/* A +-1 observable with p(+1) = 0.7: two stems, and the mean 2(0.7)-1 = 0.4 as a dashed line. */
FIG.expectation = () => {
  const W=720,H=500,pad={l:90,r:30,t:50,b:90}, xr=[-1.6,1.6], yr=[0,0.95];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[[-1,'−1'],[0,'0'],[1,'+1']],[[0,'0'],[0.3,'0.3'],[0.7,'0.7']],24);
  [[-1,0.3],[1,0.7]].forEach(([x,v])=>{ s+=L(`M${f1(F.X(x))},${f1(F.Y(0))} V${f1(F.Y(v))}`,{c:C.out,sw:5}); s+=D(F.X(x),F.Y(v),10,C.out); });
  const m=2*0.7-1;                                                                      // the mean
  s+=L(`M${f1(F.X(m))},${f1(F.Y(0))} V${f1(F.Y(0.9))}`,{c:C.err,sw:3,dash:'10 8'});
  s+=T(F.X(m)+12,F.Y(0.86),`⟨${it('A')}⟩ = 0.4`,{fs:26,c:C.err,a:'start'});
  s+=T(F.X(1.6),F.Y(0)+68,'outcome',{fs:24,a:'end',c:C.mute});
  s+=T(14,F.Y(0.95)-18,'probability',{fs:22,a:'start',c:C.mute});
  return s; };

/* Mean <Z> = cos(theta) and spread Delta Z = |sin(theta)| over cos(theta/2)|0> + sin(theta/2)|1>. */
FIG.variance = () => {
  const W=720,H=500,pad={l:90,r:30,t:50,b:90}, xr=[0,PI], yr=[-1.15,1.15];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[[0,'0'],[PI/2,'π/2'],[PI,'π']],[[-1,'−1'],[0,'0'],[1,'1']],24);
  s+=L(`M${f1(F.X(0))},${f1(F.Y(0))} H${f1(F.X(PI))}`,{c:C.mute,sw:1.5});
  s+=L(F.curve(t=>Math.cos(t),0,PI),{c:C.in,sw:4});
  s+=L(F.curve(t=>Math.abs(Math.sin(t)),0,PI),{c:C.err,sw:3.5,dash:'10 8'});
  s+=T(F.X(2.62),F.Y(-0.5),`⟨${it('Z')}⟩`,{fs:28,c:C.in,a:'start'});        // label beside the cos curve
  s+=T(F.X(PI/2),F.Y(1.0)-14,`Δ${it('Z')}`,{fs:28,c:C.err});
  s+=T(F.X(PI),F.Y(-1.15)+68,'θ',{fs:30,a:'end'});
  return s; };

/* |+> under H = (omega/2) Z: P(+) = cos^2(omega t/2) in the X basis; P(0) = 1/2 in the Z basis. */
FIG.beat = () => {
  const W=1500,H=420,pad={l:120,r:40,t:30,b:80}, xr=[0,4*PI], yr=[0,1.12];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,piT,[[0,'0'],[0.5,'0.5'],[1,'1']],26);
  s+=L(`M${f1(F.X(0))},${f1(F.Y(0.5))} H${f1(F.X(4*PI))}`,{c:C.mute,sw:2.5,dash:'8 8'});
  s+=L(F.curve(t=>Math.cos(t/2)**2,0,4*PI),{c:C.in,sw:4});
  s+=T(F.X(0.12*PI),F.Y(1.04)+4,`${it('P')}(+), ${it('X')} basis`,{fs:26,c:C.in,a:'start'});
  s+=T(F.X(1.06*PI),F.Y(0.5)-14,`${it('P')}(0), ${it('Z')} basis`,{fs:26,c:C.mute,a:'start'});
  s+=T(F.X(4*PI)-6,F.Y(0)+64,`ω${it('t')}`,{fs:28,a:'end'});
  return s; };

/* The rotation axis n = (Omega_x, 0, Delta)/Omega in the x-z plane, for Delta/Omega_x = 0, 1/2, 1, 4.
   One pixel scale on both axes, so the angles are true. */
FIG.driveaxis = () => {
  const W=760,H=620,pl=60,pr=40,pt=50,pb=60;
  const k=(W-pl-pr)/1.55;                                                               // pixels per unit, both axes
  const X=x=>pl+(x+0.2)*k, Y=z=>H-pb-(z+0.15)*k;
  let s='';
  s+=L(`M${f1(X(-0.2))},${f1(Y(0))} H${f1(X(1.32))}`,{c:C.ink,sw:2})+head(X(1.35),Y(0),0,C.ink);
  s+=L(`M${f1(X(0))},${f1(Y(-0.15))} V${f1(Y(1.07))}`,{c:C.ink,sw:2})+head(X(0),Y(1.10),-PI/2,C.ink);
  s+=T(X(1.35),Y(0)-16,`${it('x')} (${'Ω'}${sub(it('x'))})`,{fs:26,a:'end'});
  s+=T(X(0)+16,Y(1.10)+10,`${it('z')} (Δ)`,{fs:26,a:'start'});
  const cases=[[0,C.out,'Δ = 0, on resonance'],[0.5,C.in,'Δ = Ω/2'],[1,C.ph,'Δ = Ω'],[4,C.err,'Δ = 4Ω, far detuned']];
  cases.forEach(([r,c,lab],i)=>{
    const ang=Math.atan(r), len=1.0, ex=Math.cos(ang)*len, ez=Math.sin(ang)*len;      // axis at atan(Delta/Omega_x)
    s+=L(`M${f1(X(0))},${f1(Y(0))} L${f1(X(ex))},${f1(Y(ez))}`,{c,sw:4})+D(X(ex),Y(ez),7,c);
    const pm=1/(1+r*r);                                                                 // ceiling (Omega_x/Omega)^2
    const txt=lab.replace(/Ω/g,'Ω'+sub(it('x')));
    const lx=i==0?X(0.12):X(ex)+14, ly=i==0?Y(0)+36:Y(ez)+8;                          // on-resonance label sits below its line
    s+=T(lx,ly,txt,{fs:22,c,a:'start'});
    s+=T(lx,ly+26,`max ${it('P')}(1) = ${pm.toFixed(3).replace(/0+$/,'').replace(/\.$/,'')}`,{fs:20,c:C.mute,a:'start'});
  });
  return s; };

/* Standard error sqrt(p(1-p)/N) against N on decade axes, for p = 1/2 and p = 0.1. */
FIG.shots = () => {
  const W=760,H=520,pad={l:110,r:30,t:40,b:90}, xr=[1,7], yr=[-4,-0.5];
  const F=frame(W,H,pad,xr,yr);
  const dec=k=>`10${sup(k<0?'−'+(-k):String(k))}`;                                    // decade label 10^k
  let s=axes(F,xr,yr,[1,2,3,4,5,6,7].map(k=>[k,dec(k)]),[-4,-3,-2,-1].map(k=>[k,dec(k)]),24);
  s+=L(F.curve(k=>Math.log10(0.5)-k/2,1,7),{c:C.err,sw:4});
  s+=L(F.curve(k=>Math.log10(Math.sqrt(0.09))-k/2,1,6.95),{c:C.in,sw:3.5,dash:'10 8'});
  s+=T(F.X(2.6),F.Y(Math.log10(0.5)-1.3)-16,`${it('p')} = 1/2`,{fs:26,c:C.err,a:'start'});
  s+=T(F.X(4.2),F.Y(Math.log10(0.3)-2.1)+40,`${it('p')} = 0.1`,{fs:26,c:C.in,a:'end'});
  s+=T(F.X(7),F.Y(-4)+68,`shots ${it('N')}`,{fs:24,a:'end',c:C.mute});
  s+=T(14,F.Y(-0.5)-16,'standard error',{fs:22,a:'start',c:C.mute});
  return s; };

document.querySelectorAll('svg[data-fig]').forEach(el=>{
  const f = FIG[el.dataset.fig]; if(!f) return;
  el.setAttribute('xmlns',ns); el.innerHTML = f();                                         // draw into the placeholder
});
})();
