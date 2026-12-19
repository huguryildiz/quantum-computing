/* Ch. 1 deck figures. Each function fills an <svg data-fig="name"> placeholder. Every curve is drawn
   from the formula the slide states, and the conditioning plot reruns the recursion it reports. */
(function(){
const C = {in:'#14707F', op:'#C08422', out:'#4A7A46', ph:'#6A5A92', err:'#A63B2A',   // figure colour roles
           ink:'#23264A', grid:'#D5D9E6', mute:'#6B7088', paper:'#FFFFFF',
           decOut:'rgba(74,122,70,0.22)', decPh:'rgba(106,90,146,0.22)'};
const FONT = "'Source Sans 3',Arial,sans-serif";                                         // label font
const ns = 'http://www.w3.org/2000/svg';
const f1 = v => (Math.round(v*10)/10).toString();                                         // one decimal
// small SVG builders
const T = (x,y,s,o={}) => `<text x="${f1(x)}" y="${f1(y)}" style="font-family:${FONT}" font-size="${o.fs||20}" fill="${o.c||C.ink}" text-anchor="${o.a||'middle'}"${o.it?' font-style="italic"':''}${o.w?` font-weight="${o.w}"`:''}>${s}</text>`;
const L = (d,o={}) => `<path d="${d}" fill="none" stroke="${o.c||C.ink}" stroke-width="${o.sw||2.5}"${o.dash?` stroke-dasharray="${o.dash}"`:''} stroke-linecap="round"/>`;
const D = (x,y,r,c) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}"/>`;
const it = s => `<tspan font-style="italic">${s}</tspan>`;                               // italic symbol
const sub = s => `<tspan font-size="0.72em" dy="5">${s}</tspan><tspan dy="-5"> </tspan>`; // subscript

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
const piT = [[0,'0'],[PI/2,'π/2'],[PI,'π'],[3*PI/2,'3π/2'],[2*PI,'2π'],[5*PI/2,'5π/2'],[3*PI,'3π'],[7*PI/2,'7π/2'],[4*PI,'4π']];

const FIG = {};

/* |<0|psi(theta)>|^2 = cos^2(theta/2) over one full turn, with the three named marks. */
FIG.overlap = () => {
  const W=1500,H=450,pad={l:150,r:40,t:24,b:80}, xr=[0,2*PI], yr=[0,1.12];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,piT.slice(0,5),[[0,'0'],[0.5,'0.5'],[1,'1']],26);
  s+=L(F.curve(t=>Math.cos(t/2)**2,0,2*PI),{c:C.in,sw:4});
  s+=D(F.X(0),F.Y(1),9,C.out)+D(F.X(PI/2),F.Y(0.5),9,C.ph)+D(F.X(PI),F.Y(0),9,C.ink);
  s+=T(F.X(2*PI)-6,F.Y(0)+62,'θ',{fs:30,a:'end'});
  s+=T(F.X(0.72*PI),F.Y(0.92),`|⟨0|${it('ψ')}(${'θ'})⟩|² = cos²(${'θ'}/2)`,{fs:30,c:C.in,a:'start'});
  return s; };

/* A complex number and its conjugate: a reflection in the real axis. */
FIG.argand = () => {
  const W=400,H=330,pad={l:56,r:18,t:22,b:40}, xr=[-0.9,3.75], yr=[-1.9,1.9];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[[0,'0'],[1,'1'],[2,'2'],[3,'3']],[[-1.5,'−1.5'],[0,'0'],[1.5,'1.5']],15);
  s+=L(`M${f1(F.X(xr[0]))},${f1(F.Y(0))} H${f1(F.X(xr[1]))}`,{c:C.mute,sw:1.5});           // real axis
  s+=L(F.path([[2,0],[2,1.5]]),{c:C.mute,sw:1.2,dash:'3 4'})+L(F.path([[0,1.5],[2,1.5]]),{c:C.mute,sw:1.2,dash:'3 4'});
  s+=L(F.path([[0,0],[2,1.5]]),{c:C.in,sw:3})+D(F.X(2),F.Y(1.5),5.5,C.in);
  s+=L(F.path([[0,0],[2,-1.5]]),{c:C.ph,sw:2.2,dash:'5 4'})+D(F.X(2),F.Y(-1.5),5.5,C.ph);
  s+=T(F.X(2)+12,F.Y(1.5)-8,it('z'),{fs:20,c:C.in,a:'start'});
  s+=T(F.X(2)+12,F.Y(-1.5)+22,it('z')+'*',{fs:20,c:C.ph,a:'start'});
  s+=T(F.X(3.75),F.Y(-1.9)+34,'Re '+it('z'),{fs:16,a:'end'});
  s+=T(F.X(-0.9)+6,F.Y(1.9)-6,'Im '+it('z'),{fs:16,a:'start'});
  return s; };

/* Outcome probabilities after one Hadamard on |+> and on |->. */
FIG.phasebars = () => {
  const W=400,H=330,pad={l:60,r:18,t:24,b:70}, xr=[-0.6,3.8], yr=[0,1.12];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[],[[0,'0'],[0.5,'0.5'],[1,'1']],15);
  const bar=(n,v,fill,line)=>{ if(v>0) s+=`<rect x="${f1(F.X(n-0.24))}" y="${f1(F.Y(v))}" width="${f1(F.X(0.48)-F.X(0))}" height="${f1(F.Y(0)-F.Y(v))}" fill="${fill}"/>`;
    s+=L(`M${f1(F.X(n-0.24))},${f1(F.Y(v))} H${f1(F.X(n+0.24))}`,{c:line,sw:3}); };
  bar(0,1,C.decOut,C.out); bar(1,0,C.decOut,C.out); bar(2,0,C.decOut,C.out); bar(3,1,C.decOut,C.out);
  ['0','1','0','1'].forEach((t,k)=>s+=T(F.X(k),F.Y(0)+22,t,{fs:16,c:C.mute}));
  s+=T(F.X(0.5),F.Y(0)+50,`${it('H')}|+⟩`,{fs:19,c:C.out});
  s+=T(F.X(2.5),F.Y(0)+50,`${it('H')}|−⟩`,{fs:19,c:C.out});
  s+=T(12,F.Y(1.12)-6,'probability',{fs:15,a:'start',c:C.mute});
  return s; };

/* One Gram-Schmidt step in the plane: v1 = (1,1), v2 = (1,0); the part of v2 along e1 is amber. */
FIG.gram = () => {
  const W=400,H=330,pad={l:26,r:22,t:22,b:26}, xr=[-0.6,2.02], yr=[-0.85,1.25];
  const F=frame(W,H,pad,xr,yr); let s='';
  s+=L(`M${f1(F.X(xr[0]))},${f1(F.Y(0))} H${f1(F.X(xr[1]))} M${f1(F.X(0))},${f1(F.Y(yr[0]))} V${f1(F.Y(yr[1]))}`,{c:C.grid,sw:1.5});
  s+=L(F.path([[0,0],[1,1]]),{c:C.in,sw:3})+D(F.X(1),F.Y(1),5.5,C.in);
  s+=L(F.path([[0,0],[1,0]]),{c:C.in,sw:3})+D(F.X(1),F.Y(0),5.5,C.in);
  s+=L(F.path([[0,0],[0.5,0.5]]),{c:C.op,sw:5});
  s+=L(F.path([[0.5,0.5],[1,0]]),{c:C.mute,sw:1.4,dash:'4 4'});
  s+=L(F.path([[0,0],[0.5,-0.5]]),{c:C.out,sw:4})+D(F.X(0.5),F.Y(-0.5),5.5,C.out);
  s+=T(F.X(1)+12,F.Y(1)-8,it('v')+sub('1'),{fs:20,c:C.in,a:'start'});
  s+=T(F.X(1)+12,F.Y(0)-8,it('v')+sub('2'),{fs:20,c:C.in,a:'start'});
  s+=T(F.X(0.5)+12,F.Y(-0.5)+22,it('u')+sub('2'),{fs:20,c:C.out,a:'start'});
  return s; };

/* Digits of orthogonality kept by classical and modified Gram-Schmidt, measured by running both. */
FIG.conditioning = () => {
  const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2], nrm=u=>Math.sqrt(dot(u,u));
  const subv=(u,v)=>[u[0]-v[0],u[1]-v[1],u[2]-v[2]], mul=(u,c)=>[u[0]*c,u[1]*c,u[2]*c];
  const crs=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  // one fixed generic rotation, so that no coordinate is special
  const n=mul([1,2,3],1/nrm([1,2,3])), CA=Math.cos(0.7), SA=Math.sin(0.7);
  const turn=v=>{ const c=crs(n,v), d=dot(n,v); return [0,1,2].map(i=>v[i]*CA + c[i]*SA + n[i]*d*(1-CA)); };
  function gs(V,mod){ const E=[];                                                        // classical (mod=false) or modified
    for(let j=0;j<3;j++){ let u=V[j].slice();
      for(let i=0;i<E.length;i++){ const c=mod?dot(E[i],u):dot(E[i],V[j]); u=subv(u,mul(E[i],c)); }
      const q=nrm(u); E.push(q>0?mul(u,1/q):[0,0,0]); }
    return E; }
  const defect=E=>{ let w=0; for(let i=0;i<3;i++) for(let j=0;j<3;j++) w=Math.max(w,Math.abs(dot(E[i],E[j])-(i===j?1:0))); return w; };
  const sweep=mod=>{ const pts=[];
    for(let k=0;k<=9;k+=0.25){ const th=Math.pow(10,-k), h=1e-6;
      const w=[Math.cos(th/2),Math.sin(th/2),h];
      const V=[[1,0,0],[Math.cos(th),Math.sin(th),0],mul(w,1/nrm(w))].map(turn);
      pts.push([k,-Math.log10(Math.max(defect(gs(V,mod)),1e-17))]); }
    return pts; };
  const W=400,H=330,pad={l:52,r:16,t:44,b:58}, xr=[-0.5,9.5], yr=[0,17.5];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[[0,'0'],[3,'3'],[6,'6'],[9,'9']],[[0,'0'],[5,'5'],[10,'10'],[15,'15']],15);
  s+=L(F.path(sweep(false)),{c:C.err,sw:2.6});
  s+=L(F.path(sweep(true)),{c:C.out,sw:2.4,dash:'6 4'});
  s+=L(`M${f1(F.X(0.2))},20 h22`,{c:C.err,sw:2.6})+T(F.X(0.2)+28,25,'classical',{fs:15,c:C.err,a:'start'});
  s+=L(`M${f1(F.X(4.6))},20 h22`,{c:C.out,sw:2.4,dash:'6 4'})+T(F.X(4.6)+28,25,'modified',{fs:15,c:C.out,a:'start'});
  s+=T(F.X(4.5),H-8,'−log'+sub('10')+'θ',{fs:15});
  s+=T(14,F.Y(17.5)+4,'digits',{fs:14,a:'start',c:C.mute});
  return s; };

/* Each new qubit gives every basis string two continuations: 1, 2, 4, 8 strings. */
FIG.tree = () => {
  const W=700,H=276,pad={l:40,r:40,t:20,b:44}, xr=[-0.2,3.2], yr=[-0.2,8.2];
  const F=frame(W,H,pad,xr,yr); let s='';
  const lv=[[4],[2,6],[1,3,5,7],[0.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5]];
  for(let k=1;k<lv.length;k++) lv[k].forEach((y,i)=>s+=L(F.path([[k-1,lv[k-1][i>>1]],[k,y]]),{c:C.grid,sw:2}));
  const hue=[C.ink,C.ink,C.ink,C.ink];
  lv.forEach((ys,k)=>ys.forEach(y=>s+=D(F.X(k),F.Y(y),k===3?6:8,hue[k])));
  ['1','2','4','8'].forEach((t,k)=>s+=T(F.X(k),H-10,t+(k?' strings':' string'),{fs:20,c:hue[k]}));
  return s; };

/* cos(theta/2) and sin(theta/2) over two full turns; at 2 pi the operator is -I. */
FIG.halfangle = () => {
  const W=1500,H=450,pad={l:120,r:40,t:24,b:80}, xr=[0,4*PI], yr=[-1.45,1.4];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,piT,[[-1,'−1'],[0,'0'],[1,'1']],26);
  s+=L(`M${f1(F.X(0))},${f1(F.Y(0))} H${f1(F.X(4*PI))}`,{c:C.mute,sw:1.5});
  s+=L(F.curve(t=>Math.cos(t/2),0,4*PI),{c:C.in,sw:4});
  s+=L(F.curve(t=>Math.sin(t/2),0,4*PI),{c:C.ph,sw:3.5,dash:'10 8'});
  s+=L(`M${f1(F.X(2*PI))},${f1(F.Y(yr[0]))} V${f1(F.Y(yr[1]))}`,{c:C.mute,sw:2,dash:'6 6'});
  s+=T(F.X(2.4)+40,F.Y(1.12)-6,`cos(${'θ'}/2)`,{fs:28,c:C.in,a:'start'});
  s+=T(F.X(3*PI)+20,F.Y(-1.28)+6,`sin(${'θ'}/2)`,{fs:28,c:C.ph,a:'start'});
  s+=T(F.X(2*PI)+12,F.Y(1.2)+4,`${'θ'} = 2π: −${it('I')}`,{fs:26,c:C.ink,a:'start'});
  s+=T(F.X(4*PI)-6,F.Y(-1.45)+62,'θ',{fs:30,a:'end'});
  return s; };

document.querySelectorAll('svg[data-fig]').forEach(el=>{
  const f = FIG[el.dataset.fig]; if(!f) return;
  el.setAttribute('xmlns',ns); el.innerHTML = f();                                         // draw into the placeholder
});
})();
