/* Ch. 6 deck figures. Each function fills an <svg data-fig="name"> placeholder.
   Every circuit puts q0, the last factor of the ket, on the top wire: in U_f|x>|y> the target |y> is on top.
   Phase estimation keeps the counting register on q0..q2 from the top and the eigenstate |u> on the bottom wire. A control is a filled dot, a target box
   is reached by a control line that stops at the box edge, a swap is two crosses joined by a line.
   The circle of the eight Fourier amplitudes is drawn in an isotropic frame. */
(function(){
const C = {in:'#14707F', op:'#C08422', out:'#4A7A46', ph:'#6A5A92', err:'#A63B2A',   // figure colour roles
           ink:'#23264A', grid:'#D5D9E6', rule:'#9AA0B8', mute:'#6B7088', paper:'#FFFFFF'};
const FONT = "'Source Sans 3',Arial,sans-serif";                                         // label font
const ns = 'http://www.w3.org/2000/svg';
const f1 = v => (Math.round(v*10)/10).toString();                                         // one decimal
const PI = Math.PI;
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
   spec: {wires:[left labels], right:[right labels], cols:[[ops]], dx, lw, gap, ox, top, rw}. Wire 0 is the top one.
   ops: {g:label, w, bw}           one-qubit gate box
        {cg:label, c, w, bw}       gate box on wire w with a control on wire c; the line stops at the box edge
        {sw:[a,b]}                 swap of wires a and b
        {m:'', w}                  meter on wire w
        {big:label, ws:[a,b], bw}  one box across several wires
   ends:[col or null]              the wire stops at the meter in that column
   under:[[col, label]]            a caption line under the wires */
function circuit(spec){
  const gap=spec.gap||100, top=spec.top||50, lw=spec.lw||190, dx=spec.dx||130, bw=spec.bw||70, bh=66, ox=spec.ox||0;
  const n=spec.wires.length, nc=spec.cols.length;
  const W=ox+lw+dx*(nc+0.5)+(spec.rw||0), Y=i=>top+i*gap, Xc=j=>ox+lw+dx*(j+0.5), xEnd=ox+lw+dx*nc;
  const H=top+(n-1)*gap+(spec.under?gap*0.55+30:56)+20;
  let s='';
  spec.wires.forEach((l,i)=>{                                                             // wires and their names
    const e=spec.ends&&spec.ends[i]!=null?Xc(spec.ends[i]):xEnd;
    s+=L(`M${f1(ox+lw-20)},${Y(i)} H${f1(e)}`,{c:C.ink,sw:2.5});
    s+=T(ox+lw-34,Y(i)+12,l,{fs:36,c:C.in,a:'end'}); });
  (spec.right||[]).forEach((l,i)=>{ if(l) s+=T(xEnd+14,Y(i)+12,l,{fs:spec.rfs||36,c:C.out,a:'start'}); });
  const box=(x,y,l,w=bw,c=C.op)=>`<rect x="${f1(x-w/2)}" y="${f1(y-bh/2)}" width="${w}" height="${bh}" rx="3" fill="${C.paper}" stroke="${c}" stroke-width="3"/>`+T(x,y+12,l,{fs:34});
  spec.cols.forEach((col,j)=>{ const x=Xc(j);
    col.forEach(o=>{
      if(o.g!==undefined) s+=box(x,Y(o.w),o.g,o.bw);
      else if(o.cg!==undefined){ const yc=Y(o.c), yt=Y(o.w), e=yt>yc?yt-bh/2:yt+bh/2;   // control line to the box edge
        s+=L(`M${x},${yc} V${f1(e)}`,{c:C.ink,sw:2.5})+D(x,yc,10,C.ink)+box(x,yt,o.cg,o.bw); }
      else if(o.sw){ const ya=Y(o.sw[0]), yb=Y(o.sw[1]), r=14;                             // swap mark
        s+=L(`M${x},${ya} V${yb}`,{c:C.ink,sw:2.5});
        [ya,yb].forEach(y=>{ s+=L(`M${x-r},${y-r} L${x+r},${y+r} M${x-r},${y+r} L${x+r},${y-r}`,{c:C.ink,sw:3}); }); }
      else if(o.m!==undefined){ const y=Y(o.w), w=76;
        s+=`<rect x="${x-w/2}" y="${y-bh/2}" width="${w}" height="${bh}" rx="3" fill="${C.paper}" stroke="${C.out}" stroke-width="3"/>`;
        s+=L(`M${x-24},${y+14} A26,26 0 0 1 ${x+24},${y+14}`,{c:C.out,sw:2.5})+L(`M${x},${y+16} L${x+18},${y-16}`,{c:C.out,sw:2.5}); }
      else if(o.big!==undefined){ const ya=Y(o.ws[0])-bh/2, yb=Y(o.ws[1])+bh/2, w=o.bw||110;
        s+=`<rect x="${f1(x-w/2)}" y="${f1(ya)}" width="${w}" height="${f1(yb-ya)}" rx="3" fill="${C.paper}" stroke="${o.c||C.op}" stroke-width="3"/>`+T(x,(ya+yb)/2+12,o.big,{fs:34}); }
    }); });
  (spec.under||[]).forEach(([j,l])=>{ s+=T(Xc(j),Y(n-1)+gap*0.55+18,l,{fs:26,c:C.mute}); });
  return {s,W,H};
}
const one = spec => { const r=circuit(spec); DIM=[r.W,r.H]; return r.s; };             // a figure of one circuit

/* Phase kickback: the oracle on |x>|->, the target |-> on top. The target wire comes out as it went in. */
FIG.kick = () => one({wires:[ket('−'),ket(it('x'))], right:[ket('−'),`(−1)${sup(`${it('f')}(${it('x')})`)}${ket(it('x'))}`],
  cols:[[{big:`${it('U')}${sub(it('f'))}`,ws:[0,1],bw:130}]], dx:190, lw:90, gap:110, rw:240, under:[[0,'one query']]});

/* Kickback from an eigenstate: a controlled U on |+>|u>, the target |u> on top and the control below. */
FIG.eigen = () => one({wires:[ket(it('u')),ket('+')], right:[ket(it('u')),`(${ket('0')} + ${it('e')}${sup(`2π${it('i')}${it('φ')}`)}${ket('1')}) / √2`],
  cols:[[{cg:it('U'),c:1,w:0}]], dx:170, lw:90, gap:110, rw:360, rfs:32, under:[[0,'one controlled gate']]});

/* Deutsch's circuit on |0>|1>: the target |1> on top, the query qubit below. H on both, one query, H on the query qubit, one reading. */
FIG.deutsch = () => one({wires:[ket('1'),ket('0')], cols:[[{g:it('H'),w:0},{g:it('H'),w:1}],[{big:`${it('U')}${sub(it('f'))}`,ws:[0,1],bw:120}],[{g:it('H'),w:1}],[{m:'',w:1}]],
  ends:[1.6,3], dx:150, lw:90, gap:110, right:['',''], under:[[0,'prepare'],[1,'one query'],[2.5,'read']]});

/* The transform on three qubits, q0 on top: H on q2, R2 from q1, R3 from q0, H on q1, R2 from q0, H on q0, swap q0 and q2. */
FIG.qftcirc = () => one({wires:[q(0),q(1),q(2)],
  cols:[[{g:it('H'),w:2}],[{cg:`${it('R')}${sub('2')}`,c:1,w:2,bw:80}],[{cg:`${it('R')}${sub('3')}`,c:0,w:2,bw:80}],
        [{g:it('H'),w:1}],[{cg:`${it('R')}${sub('2')}`,c:0,w:1,bw:80}],[{g:it('H'),w:0}],[{sw:[0,2]}]],
  dx:118, lw:80, gap:100, under:[[6,'swap']]});

/* Phase estimation on |u>|y>: counting qubit j = q_j from the top applies U^(2^j), the eigenstate |u> on the bottom wire.
   Then the inverse transform and three readings, y = q2 q1 q0. */
FIG.qpecirc = () => one({wires:[ket('0'),ket('0'),ket('0'),ket(it('u'))], right:['','','',ket(it('u'))],
  cols:[[{g:it('H'),w:0},{g:it('H'),w:1},{g:it('H'),w:2}],[{cg:it('U'),c:0,w:3,bw:80}],[{cg:`${it('U')}${sup('2')}`,c:1,w:3,bw:80}],
        [{cg:`${it('U')}${sup('4')}`,c:2,w:3,bw:80}],[{big:`${it('F')}${sup('†')}`,ws:[0,2],bw:100}],[{m:'',w:0},{m:'',w:1},{m:'',w:2}]],
  ends:[5,5,5,null], dx:128, lw:96, gap:92, rw:70});

/* ---------------------------------------------------------------- plots */
/* The eight amplitudes of F_8|3>, isotropic: k px to the unit on both axes. */
FIG.fourier = () => {
  const k=190, pad=46, xr=[-1.3,1.3], yr=[-1.3,1.3];
  const W=2*pad+k*(xr[1]-xr[0]), H=2*pad+k*(yr[1]-yr[0]);
  const F=frame(W,H,{l:pad,r:pad,t:pad,b:pad},xr,yr);
  let s=L(F.path(Array.from({length:201},(_,i)=>[Math.cos(2*PI*i/200),Math.sin(2*PI*i/200)])),{c:C.grid,sw:2,dash:'5 7'});
  s+=L(F.path([[-1.06,0],[1.06,0]]),{c:C.rule,sw:1.6})+L(F.path([[0,-1.06],[0,1.06]]),{c:C.rule,sw:1.6});
  for(let j=0;j<8;j++){ const a=2*PI*3*j/8, c=j===0?C.out:C.in;
    s+=L(F.path([[0,0],[Math.cos(a),Math.sin(a)]]),{c,sw:j===0?4:3});
    s+=D(F.X(Math.cos(a)),F.Y(Math.sin(a)),j===0?10:8,c);
    const ca=Math.cos(a), an=ca>0.3?'start':ca<-0.3?'end':'middle';                       // label beside its point, off the axes
    s+=T(F.X(1.12*ca),F.Y(1.14*Math.sin(a))+9,`${it('k')}=${j}`,{fs:24,c:C.mute,a:an}); }
  return s; };

/* Phase-estimation readings for phi = 0.3 with t = 3 and t = 6 counting qubits. */
FIG.qpedist = () => {
  const W=780, H=470, pad={l:90,r:30,t:30,b:80}, xr=[-0.02,1.02], yr=[0,1.3];
  const F=frame(W,H,pad,xr,yr);
  const P=(phi,t,y)=>{ const Q=2**t, d=phi-y/Q; if(Math.abs(d-Math.round(d))<1e-12) return 1;
    return Math.sin(PI*Q*d)**2/(Q*Q*Math.sin(PI*d)**2); };
  let s=axes(F,xr,yr,[0,0.25,0.5,0.75,1].map(v=>[v,String(v)]),[0,0.25,0.5,0.75,1].map(v=>[v,String(v)]),24);
  s+=L(`M${f1(F.X(0.3))},${f1(F.Y(0))} V${f1(F.Y(1.06))}`,{c:C.err,sw:2,dash:'6 6'});
  s+=T(F.X(0.31),F.Y(1.1),`${it('φ')} = 0.3`,{fs:24,c:C.err,a:'start'});
  const stems=(t,c,r)=>{ let o=''; for(let y=0;y<2**t;y++){ const x=y/2**t, p=P(0.3,t,y);
      o+=L(`M${f1(F.X(x))},${f1(F.Y(0))} V${f1(F.Y(p))}`,{c,sw:2.2})+D(F.X(x),F.Y(p),r,c); } return o; };
  s+=stems(3,C.in,8)+stems(6,C.out,5);
  s+=D(F.X(0.62),F.Y(1.2),8,C.in)+T(F.X(0.64),F.Y(1.2)+8,`${it('t')} = 3 (eight readings)`,{fs:24,c:C.in,a:'start'});
  s+=D(F.X(0.62),F.Y(1.08),5,C.out)+T(F.X(0.64),F.Y(1.08)+8,`${it('t')} = 6 (64 readings)`,{fs:24,c:C.out,a:'start'});
  s+=T(F.X(1.02),H-14,`${it('y')} / 2${sup(it('t'))}`,{fs:24,c:C.mute,a:'end'});
  s+=T(12,pad.t-6,it('P'),{fs:26,a:'start'});
  return s; };

/* Powers of two modulo fifteen for k = 0 .. 12; the returns to one marked. */
FIG.orderfig = () => {
  const W=780, H=440, pad={l:90,r:30,t:40,b:80}, xr=[-0.3,12.3], yr=[0,16.5];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[0,2,4,6,8,10,12].map(v=>[v,String(v)]),[0,4,8,12].map(v=>[v,String(v)]),24);
  let x=1;
  for(let k=0;k<=12;k++){ const back=k%4===0, c=back?C.out:C.in;
    s+=L(`M${f1(F.X(k))},${f1(F.Y(0))} V${f1(F.Y(x))}`,{c:C.in,sw:2.6})+D(F.X(k),F.Y(x),back?11:8,c);
    x=(x*2)%15; }
  s+=L(`M${f1(F.X(0))},${f1(F.Y(13))} H${f1(F.X(4))}`,{c:C.out,sw:2.5})+L(`M${f1(F.X(0))},${f1(F.Y(12.4))} V${f1(F.Y(13.6))} M${f1(F.X(4))},${f1(F.Y(12.4))} V${f1(F.Y(13.6))}`,{c:C.out,sw:2.5});
  s+=T(F.X(2),F.Y(13)-12,`${it('r')} = 4`,{fs:26,c:C.out});
  s+=T(F.X(5),F.Y(13)+9,'the period is the order',{fs:24,c:C.mute,a:'start'});
  s+=T(F.X(12.3),H-14,it('k'),{fs:26,c:C.mute,a:'end'});
  s+=T(12,pad.t-12,`2${sup(it('k'))} mod 15`,{fs:24,a:'start'});
  return s; };

/* Gate counts against the bit length L: modular exponentiation 4 L^3 against the transform (2L)^2, log scale. */
FIG.costfig = () => {
  const W=780, H=470, pad={l:100,r:30,t:40,b:80}, xr=[0,2600], yr=[2,12.6];
  const F=frame(W,H,pad,xr,yr);
  let s=axes(F,xr,yr,[0,500,1000,1500,2000,2500].map(v=>[v,String(v)]),[2,4,6,8,10,12].map(v=>[v,`10${sup(v)}`]),24);
  s+=L(F.curve(l=>3*Math.log10(l)+Math.log10(4),20,2600),{c:C.err,sw:3.5});
  s+=L(F.curve(l=>2*Math.log10(2*l),20,2600),{c:C.out,sw:3.5});
  s+=L(`M${f1(F.X(2048))},${f1(F.Y(2))} V${f1(F.Y(12.6))}`,{c:C.rule,sw:1.6,dash:'6 6'});
  s+=T(F.X(2048)-10,F.Y(2.6),`${it('L')} = 2048`,{fs:24,c:C.mute,a:'end'});
  s+=T(F.X(150),F.Y(11.9),`modular exponentiation: order ${it('L')}${sup('3')}`,{fs:24,c:C.err,a:'start'});
  s+=T(F.X(1000),F.Y(5.0),`the transform: order ${it('L')}${sup('2')}`,{fs:24,c:C.out,a:'start'});
  s+=T(F.X(2600),H-14,`${it('L')} (bits of ${it('N')})`,{fs:24,c:C.mute,a:'end'});
  s+=T(12,pad.t-14,'gates',{fs:24,a:'start'});
  return s; };

/* ---------------------------------------------------------------- box diagrams */
/* The five steps of factoring; the one quantum step in the operator tone. */
FIG.workflow = () => {
  const st=[['choose a base, and take one greatest common divisor',0],['find the order of that base',1],
    ['read the order off by continued fractions',0],['confirm the candidate order',0],['take two more greatest common divisors',0]];
  let s=''; DIM=[900,5*84];
  st.forEach(([t,qn],i)=>{ const y=8+i*84, c=qn?C.op:C.rule;
    s+=`<rect x="4" y="${y}" width="720" height="60" rx="3" fill="${C.paper}" stroke="${c}" stroke-width="${qn?4:2.5}"/>`+T(364,y+40,t,{fs:28});
    s+=T(752,y+40,qn?'quantum':'classical',{fs:28,c:qn?C.op:C.mute,a:'start',w:qn?700:400});
    if(i<4) s+=L(`M364,${y+60} V${y+84}`,{c:C.rule,sw:2}); });
  return s; };

/* Shor's claim against the five components; hardware model and baseline in the error tone. */
FIG.claim = () => {
  const rows=[['task','factor a number of a given bit length'],['input model','the number itself, with nothing to load'],
    ['accuracy','a constant chance per attempt, checked classically'],['hardware model','fault tolerant, millions of physical qubits'],
    ['baseline','the number field sieve, which is subexponential']];
  let s=''; DIM=[1000,5*78+10];
  rows.forEach(([k,v],i)=>{ const y=8+i*78, e=i>=3, c=e?C.err:C.op;
    s+=`<rect x="4" y="${y}" width="250" height="60" rx="3" fill="${C.paper}" stroke="${c}" stroke-width="3"/>`+T(129,y+40,k,{fs:30,c:e?C.err:C.ink});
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
