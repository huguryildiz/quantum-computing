/* Ch. 5 deck figures. Each function fills an <svg data-fig="name"> placeholder.
   Every circuit puts q0 on the top wire. A control is a filled dot, a target an open circle with a
   cross, a classical wire two hairlines. The Grover plane is drawn in an isotropic frame. */
(function(){
const C = {in:'#14707F', op:'#C08422', out:'#4A7A46', ph:'#6A5A92', err:'#A63B2A',   // figure colour roles
           ink:'#23264A', grid:'#D5D9E6', rule:'#9AA0B8', mute:'#6B7088', paper:'#FFFFFF'};
const FONT = "'Source Sans 3',Arial,sans-serif";                                         // label font
const ns = 'http://www.w3.org/2000/svg';
const f1 = v => (Math.round(v*10)/10).toString();                                         // one decimal
const PI = Math.PI, D2R = PI/180;
const FIG = {};
// small SVG builders
const T = (x,y,s,o={}) => `<text x="${f1(x)}" y="${f1(y)}" style="font-family:${FONT}" font-size="${o.fs||24}" fill="${o.c||C.ink}" text-anchor="${o.a||'middle'}"${o.w?` font-weight="${o.w}"`:''}>${s}</text>`;
const L = (d,o={}) => `<path d="${d}" fill="none" stroke="${o.c||C.ink}" stroke-width="${o.sw||2.5}"${o.dash?` stroke-dasharray="${o.dash}"`:''} stroke-linecap="round"/>`;
const D = (x,y,r,c) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}"/>`;
const it = s => `<tspan font-style="italic">${s}</tspan>`;                               // italic symbol
const sub = s => `<tspan font-size="0.72em" dy="6">${s}</tspan><tspan dy="-6"> </tspan>`; // subscript
const sup = s => `<tspan font-size="0.72em" dy="-12">${s}</tspan><tspan dy="12"> </tspan>`; // superscript
const ket = s => `|${s}⟩`;                                                               // ket label
const q = i => `${it('q')}${sub(i)}`;                                                    // wire name q_i
// filled triangle arrowhead at (x,y) pointing along angle a (radians, SVG y down)
const head = (x,y,a,c,s=18) => { const p=[[x,y],[x-s*Math.cos(a)+s*0.45*Math.sin(a),y-s*Math.sin(a)-s*0.45*Math.cos(a)],[x-s*Math.cos(a)-s*0.45*Math.sin(a),y-s*Math.sin(a)+s*0.45*Math.cos(a)]];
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

/* ---------------------------------------------------------------- circuits
   spec: {wires:[left labels], right:[right labels], cols:[[ops]], dx, lw, gap, ox, top}. q0 is wire 0, the top one.
   ops: {g:label, w, bw}         one-qubit gate box
        {cx:[controls], t}       CNOT (open target)
        {m:basis, w}             meter on wire w
        {cc:label, w, from}      gate on wire w switched by the classical bit of wire 'from'
        {big:label, ws:[a,b]}    one box across several wires
   ends:[col or null]            the quantum wire stops at the meter in that column; a classical wire follows
   cend:[col or null]            where that classical wire stops
   rules:[j]                     faint layer boundary before column j
   under:[[col, label]]          a caption line under the wires, centred on a (fractional) column
   above:[[col, label, colour]]  a caption line over the wires */
function circuit(spec){
  const gap=spec.gap||100, top=spec.top||50, lw=spec.lw||190, dx=spec.dx||130, bw=spec.bw||70, bh=66, ox=spec.ox||0;
  const n=spec.wires.length, nc=spec.cols.length;
  const W=ox+lw+dx*(nc+0.5)+(spec.rw||0), Y=i=>top+i*gap, Xc=j=>ox+lw+dx*(j+0.5), xEnd=ox+lw+dx*nc;
  const H=top+(n-1)*gap+(spec.under?gap*0.55+30:56)+20;
  let s='';
  // wires: quantum to its meter, then classical (two hairlines) to its last use
  spec.wires.forEach((l,i)=>{
    const e=spec.ends&&spec.ends[i]!=null?Xc(spec.ends[i]):xEnd;
    s+=L(`M${f1(ox+lw-20)},${Y(i)} H${f1(e)}`,{c:C.ink,sw:2.5});
    if(spec.ends&&spec.ends[i]!=null&&spec.cend[i]!=null){ const ce=Xc(spec.cend[i]);
      s+=L(`M${f1(e+38)},${Y(i)-3} H${f1(ce)} M${f1(e+38)},${Y(i)+3} H${f1(ce)}`,{c:C.out,sw:1.8});
      if(spec.clab&&spec.clab[i]) s+=T((e+38+ce)/2,Y(i)-14,spec.clab[i],{fs:28,c:C.out}); }
    s+=T(ox+lw-34,Y(i)+12,l,{fs:36,c:C.in,a:'end'}); });
  (spec.right||[]).forEach((l,i)=>{ if(l) s+=T(xEnd+14,Y(i)+12,l,{fs:36,c:C.out,a:'start'}); });
  (spec.rules||[]).forEach(j=>{ const x=ox+lw+dx*j; s+=L(`M${f1(x)},${top-34} V${f1(Y(n-1)+34)}`,{c:C.rule,sw:1.4,dash:'6 6'}); });
  const box=(x,y,l,w=bw,c=C.op)=>`<rect x="${f1(x-w/2)}" y="${f1(y-bh/2)}" width="${w}" height="${bh}" rx="3" fill="${C.paper}" stroke="${c}" stroke-width="3"/>`+T(x,y+12,l,{fs:34});
  spec.cols.forEach((col,j)=>{ const x=Xc(j);
    col.forEach(o=>{
      if(o.g!==undefined) s+=box(x,Y(o.w),o.g,o.bw);
      else if(o.cx){ const ys=[...o.cx.map(Y),Y(o.t)], y0=Math.min(...ys), y1=Math.max(...ys);
        s+=L(`M${x},${f1(Math.min(y0,Y(o.t)-22))} V${f1(Math.max(y1,Y(o.t)+22))}`,{c:C.ink,sw:2.5});
        o.cx.forEach(c=>{ s+=D(x,Y(c),10,C.ink); });
        s+=`<circle cx="${x}" cy="${Y(o.t)}" r="22" fill="${C.paper}" stroke="${C.ink}" stroke-width="2.5"/>`+L(`M${x-22},${Y(o.t)} H${x+22} M${x},${Y(o.t)-22} V${Y(o.t)+22}`,{c:C.ink,sw:2.5}); }
      else if(o.m!==undefined){ const y=Y(o.w), w=76;
        s+=`<rect x="${x-w/2}" y="${y-bh/2}" width="${w}" height="${bh}" rx="3" fill="${C.paper}" stroke="${C.out}" stroke-width="3"/>`;
        s+=L(`M${x-24},${y+14} A26,26 0 0 1 ${x+24},${y+14}`,{c:C.out,sw:2.5})+L(`M${x},${y+16} L${x+18},${y-16}`,{c:C.out,sw:2.5});
        if(o.m) s+=T(x,y-bh/2-12,o.m,{fs:28,c:C.out}); }
      else if(o.cc!==undefined){ const yc=Y(o.from), yt=Y(o.w), e=yt>yc?yt-bh/2:yt+bh/2;   // double line from the bit to the box edge
        s+=L(`M${x-3},${yc} V${f1(e)} M${x+3},${yc} V${f1(e)}`,{c:C.out,sw:1.8})+box(x,yt,o.cc,o.bw,C.out); }
      else if(o.big!==undefined){ const ya=Y(o.ws[0])-bh/2, yb=Y(o.ws[1])+bh/2, w=o.bw||110;
        s+=`<rect x="${f1(x-w/2)}" y="${f1(ya)}" width="${w}" height="${f1(yb-ya)}" rx="3" fill="${C.paper}" stroke="${C.op}" stroke-width="3"/>`+T(x,(ya+yb)/2+12,o.big,{fs:34}); }
    }); });
  (spec.under||[]).forEach(([j,l])=>{ s+=T(Xc(j),Y(n-1)+gap*0.55+18,l,{fs:24,c:C.mute}); });
  (spec.above||[]).forEach(([j,l,c])=>{ s+=T(Xc(j),top-44,l,{fs:28,c:c||C.mute}); });
  return {s,W,H};
}
const one = spec => { const r=circuit(spec); DIM=[r.W,r.H]; return r.s; };             // a figure of one circuit

/* Three qubits and four gates, one gate a layer: H on q0, CNOT 0->1, CNOT 1->2, T on q2. */
FIG.circuit = () => one({wires:[q(0),q(1),q(2)], cols:[[{g:it('H'),w:0}],[{cx:[0],t:1}],[{cx:[1],t:2}],[{g:it('T'),w:2}]],
  dx:150, lw:90, gap:96, rules:[1,2,3], under:[[0,'layer 1'],[1,'layer 2'],[2,'layer 3'],[3,'layer 4']]});

/* The same four-qubit GHZ state as a chain and as a tree; the tree's last two CNOTs share one layer. */
FIG.depth = () => {
  const w4=[q(0),q(1),q(2),q(3)], o={dx:118, lw:80, gap:84, top:70};
  const a=circuit({...o, wires:w4, cols:[[{g:it('H'),w:0}],[{cx:[0],t:1}],[{cx:[1],t:2}],[{cx:[2],t:3}]],
     above:[[1.5,'the chain',C.in]], under:[[1.5,'4 gates, depth 4']]});
  const b=circuit({...o, ox:a.W+60, wires:w4, cols:[[{g:it('H'),w:0}],[{cx:[0],t:1}],[{cx:[0],t:2}],[{cx:[1],t:3}]],
     rules:[2,4], above:[[1.5,'the tree',C.out],[2.5,'one layer',C.out]], under:[[1.5,'4 gates, depth 3']]});
  DIM=[b.W,Math.max(a.H,b.H)]; return a.s+b.s; };

/* Teleportation: the pair (H on q1, CNOT 1->2), the Bell-basis rotation (CNOT 0->1, H on q0), two readings,
   then X switched by m1 (from q1) and Z switched by m0 (from q0), X first. */
FIG.tele = () => one({wires:[`${q(0)}: ${ket(it('ψ'))}`,`${q(1)}: ${ket('0')}`,`${q(2)}: ${ket('0')}`], right:['','',ket(it('ψ'))],
  cols:[[{g:it('H'),w:1}],[{cx:[1],t:2}],[{cx:[0],t:1}],[{g:it('H'),w:0}],[{m:'',w:0},{m:'',w:1}],[{cc:it('X'),w:2,from:1}],[{cc:it('Z'),w:2,from:0}]],
  ends:[4,4,null], cend:[6,5,null], dx:132, lw:200, gap:112, rw:70,
  clab:[`${it('m')}${sub('0')}`,`${it('m')}${sub('1')}`],
  under:[[0.5,'one shared pair'],[2.5,'Bell-basis rotation'],[4,'two bits'],[5.5,'the correction they choose']]});

/* Ramsey: H, a phase P(phi), H, then a Z reading. */
FIG.ramsey = () => one({wires:[ket('0')], cols:[[{g:it('H'),w:0}],[{g:`${it('P')}(${it('φ')})`,w:0,bw:120}],[{g:it('H'),w:0}],[{m:'',w:0}]],
  ends:[3], cend:[null], dx:150, lw:90, gap:90});

/* Deferred measurement: measure q0 and switch X on q1, against CNOT 0->1 and then measure q0. */
FIG.defer = () => {
  const o={wires:[q(0),q(1)], dx:130, lw:80, gap:104};
  const a=circuit({...o, cols:[[{m:'',w:0}],[{cc:it('X'),w:1,from:0}]], ends:[0,null], cend:[1,null], clab:[it('m')], under:[[0.5,'measure, then switch']]});
  const b=circuit({...o, ox:a.W+90, cols:[[{cx:[0],t:1}],[{m:'',w:0}]], ends:[1,null], cend:[null,null], under:[[0.5,'control, then measure']]});
  let s=a.s+b.s+T(a.W+45,(50+154)/2+16,'≡',{fs:56});
  DIM=[b.W,Math.max(a.H,b.H)]; return s; };

/* Phase kickback: the oracle on |x>|->. The target |->, the last factor of the ket, is q0 and sits on the top wire. */
FIG.kick = () => one({wires:[ket('−'),ket(it('x'))], right:[ket('−'),`(−1)${sup(`${it('f')}(${it('x')})`)}${ket(it('x'))}`],
  cols:[[{big:`${it('U')}${sub(it('f'))}`,ws:[0,1],bw:120}]], dx:170, lw:90, gap:104, rw:200});

/* ---------------------------------------------------------------- plots */
/* What one exact state vector costs: log10 of 16 * 2^n bytes against n. */
FIG.statecost = () => {
  const W=760, H=470, pad={l:110,r:30,t:40,b:80}, xr=[0,60], yr=[0,20];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[0,10,20,30,40,50,60].map(v=>[v,String(v)]),[0,3,6,9,12,15,18].map(v=>[v,`10${sup(v)}`]),24);
  const by=n=>Math.log10(16)+n*Math.log10(2);
  s+=L(`M${f1(F.X(0))},${f1(F.Y(Math.log10(16e9)))} H${f1(F.X(60))}`,{c:C.rule,sw:1.6,dash:'7 7'});
  s+=T(F.X(1),F.Y(Math.log10(16e9))-12,'16 GB',{fs:24,c:C.mute,a:'start'});
  s+=L(F.curve(by,0,60),{c:C.in,sw:3.5});
  s+=D(F.X(30),F.Y(by(30)),9,C.op)+T(F.X(32),F.Y(by(30))+34,`${it('n')} = 30: 17 GB`,{fs:24,c:C.op,a:'start'});
  s+=D(F.X(50),F.Y(by(50)),9,C.err)+T(F.X(48),F.Y(by(50))-16,`${it('n')} = 50: 18 PB`,{fs:24,c:C.err,a:'end'});
  s+=T(F.X(60),H-14,`${it('n')} (qubits)`,{fs:24,c:C.mute,a:'end'});
  s+=T(12,pad.t-16,'bytes stored',{fs:24,a:'start'});
  return s; };

/* The success probability sin^2((2r+1) theta) for N = 1024, M = 1. */
FIG.iter = () => {
  const W=760, H=470, pad={l:90,r:30,t:30,b:80}, xr=[0,60], yr=[0,1.36];
  const F=frame(W,H,pad,xr,yr), th=Math.asin(Math.sqrt(1/1024)), P=r=>Math.sin((2*r+1)*th)**2;
  let s=axes(F,xr,yr,[0,10,20,30,40,50,60].map(v=>[v,String(v)]),[0,0.25,0.5,0.75,1].map(v=>[v,String(v)]),24);
  s+=L(`M${f1(F.X(25))},${f1(F.Y(0))} V${f1(F.Y(1.05))}`,{c:C.rule,sw:1.6,dash:'6 6'});
  s+=L(F.curve(P,0,60,600),{c:C.in,sw:3.5});
  s+=D(F.X(25),F.Y(P(25)),9,C.out)+T(F.X(25),F.Y(1.13),`${it('r')} = 25: 0.9995`,{fs:24,c:C.out});
  s+=D(F.X(50),F.Y(P(50)),9,C.err)+T(F.X(50),F.Y(0.36),`${it('r')} = 50: 0.0002`,{fs:24,c:C.err});
  s+=T(F.X(1),F.Y(1.27),`${it('N')} = 1024, ${it('M')} = 1`,{fs:24,c:C.mute,a:'start'});
  s+=T(F.X(60),H-14,`${it('r')} (iterations)`,{fs:24,c:C.mute,a:'end'});
  s+=T(12,pad.t-6,`${it('P')}${sub('good')}`,{fs:24,a:'start'});
  return s; };

/* One Grover iteration in the plane of |B> (across) and |G> (up), theta = 22 deg. Isotropic: 340 px to the unit. */
FIG.geom = () => {
  const k=340, pad=24, xr=[-0.12,1.48], yr=[-0.52,1.16];
  const W=2*pad+k*(xr[1]-xr[0]), H=2*pad+k*(yr[1]-yr[0]);
  const F=frame(W,H,{l:pad,r:pad,t:pad,b:pad},xr,yr), th=22*D2R;
  const P=(x,y)=>[F.X(x),F.Y(y)];
  const vecto=(a,c,sw=4)=>{ const [x,y]=P(Math.cos(a),Math.sin(a)), [x0,y0]=P(0,0);
    return L(`M${f1(x0)},${f1(y0)} L${f1(x)},${f1(y)}`,{c,sw})+head(x,y,Math.atan2(y-y0,x-x0),c); };
  const arc=(r,a,b,c,sw=2.5)=>F.path(Array.from({length:41},(_,i)=>{const t=a+(b-a)*i/40; return [r*Math.cos(t),r*Math.sin(t)];}));
  let s=L(F.path([[0,0],[1.12,0]]),{c:C.rule,sw:2})+L(F.path([[0,0],[0,1.08]]),{c:C.rule,sw:2});
  s+=T(F.X(1.14),F.Y(0)+9,ket(it('B')),{fs:30,c:C.mute,a:'start'})+T(F.X(0),F.Y(1.08)-12,ket(it('G')),{fs:30,c:C.mute});
  s+=L(arc(1,0,PI/2),{c:C.grid,sw:1.6,dash:'5 7'});
  s+=vecto(th,C.in)+vecto(-th,C.op,3.2)+vecto(3*th,C.out);
  s+=T(F.X(Math.cos(th))+14,F.Y(Math.sin(th))-8,ket(it('s')),{fs:30,c:C.in,a:'start'});
  s+=T(F.X(Math.cos(th))+14,F.Y(-Math.sin(th))+30,`${it('O')}${sub(it('f'))}${ket(it('s'))}`,{fs:30,c:C.op,a:'start'});
  s+=T(F.X(Math.cos(3*th))+14,F.Y(Math.sin(3*th))-8,`${it('D')}${it('O')}${sub(it('f'))}${ket(it('s'))}`,{fs:30,c:C.out,a:'start'});
  s+=L(arc(0.36,0,th),{c:C.in,sw:2.5})+T(F.X(0.42),F.Y(0.07),it('θ'),{fs:28,c:C.in,a:'start'});
  s+=L(arc(0.6,th,3*th),{c:C.out,sw:2.5})+T(F.X(0.56),F.Y(0.36),`2${it('θ')}`,{fs:28,c:C.out,a:'start'});
  return s; };

/* The five things a resource claim names; the baseline, where most claims fail, in the error tone. */
FIG.claim = () => {
  const rows=[['task','what exactly is to be produced, and from what'],['input model','how the data is reached: a query, a list, a formula'],
    ['accuracy','with what probability, and to what error'],['hardware model','how many qubits, how connected, how noisy'],
    ['baseline','the best classical algorithm for the same task']];
  let s=''; DIM=[1000,5*78+10];
  rows.forEach(([k,v],i)=>{ const y=8+i*78, c=i===4?C.err:C.op;
    s+=`<rect x="4" y="${y}" width="250" height="60" rx="3" fill="${C.paper}" stroke="${c}" stroke-width="3"/>`+T(129,y+40,k,{fs:30,c:i===4?C.err:C.ink});
    s+=T(284,y+40,v,{fs:30,a:'start'}); });
  return s; };

document.querySelectorAll('svg[data-fig]').forEach(el=>{
  const f = FIG[el.dataset.fig]; if(!f) return;
  DIM=null; const body=f();                                                               // draw, and record the frame size
  el.setAttribute('xmlns',ns); el.innerHTML = body;
  if(DIM){ el.setAttribute('viewBox',`0 0 ${f1(DIM[0])} ${f1(DIM[1])}`);                  // the figure's own frame
    const w=+el.getAttribute('width'); el.setAttribute('height',f1(w*DIM[1]/DIM[0])); }     // keep the aspect
});
})();
