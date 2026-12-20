/* Ch. 0 deck figures. Each function fills an <svg data-fig="name"> placeholder; curves are drawn
   from the same formulas the slides state, so a figure cannot disagree with the algebra beside it. */
(function(){
const C = {in:'#14707F', op:'#C08422', out:'#4A7A46', ph:'#6A5A92', err:'#A63B2A',   // figure colour roles
           ink:'#23264A', navy:'#1C2A5E', grid:'#D5D9E6', mute:'#6B7088', paper:'#FFFFFF'};
const FONT = "'Source Sans 3',Arial,sans-serif";                                         // label font
const ns = 'http://www.w3.org/2000/svg';
const f1 = v => (Math.round(v*10)/10).toString();                                         // one decimal
// small SVG builders
const T = (x,y,s,o={}) => `<text x="${f1(x)}" y="${f1(y)}" style="font-family:${FONT}" font-size="${o.fs||28}" fill="${o.c||C.ink}" text-anchor="${o.a||'middle'}"${o.it?' font-style="italic"':''}${o.w?` font-weight="${o.w}"`:''}>${s}</text>`;
const R = (x,y,w,h,o={}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx??3}" fill="${o.fill||C.paper}" stroke="${o.c||C.navy}" stroke-width="${o.sw||3}"/>`;
const L = (d,o={}) => `<path d="${d}" fill="none" stroke="${o.c||C.ink}" stroke-width="${o.sw||3}"${o.dash?` stroke-dasharray="${o.dash}"`:''}/>`;
const D = (x,y,r,c) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}"/>`;
const ARROW = '';                                                                        // no SVG markers: the converter drops them
// an arrowhead drawn as a filled triangle with its tip at (x,y), pointing right ('r') or down ('d')
const AH = (x,y,d) => d==='d' ? `<path d="M${x-9},${y-18} L${x+9},${y-18} L${x},${y} z" fill="${C.ink}"/>` : `<path d="M${x-18},${y-9} L${x-18},${y+9} L${x},${y} z" fill="${C.ink}"/>`;
const ket = s => `|${s}⟩`;                                                                // a ket in plain text
const it = s => `<tspan font-style="italic">${s}</tspan>`;                               // italic symbol

/* A plot frame: data ranges mapped to a pixel box, with ticks along both axes. */
function frame(W,H,pad,xr,yr){
  const X = x => pad.l + (x-xr[0])/(xr[1]-xr[0])*(W-pad.l-pad.r);                       // data to pixel, x
  const Y = y => H-pad.b - (y-yr[0])/(yr[1]-yr[0])*(H-pad.t-pad.b);                      // data to pixel, y
  const path = pts => 'M'+pts.map(p=>f1(X(p[0]))+','+f1(Y(p[1]))).join(' L');           // polyline
  return {X,Y,path};
}

const FIG = {};

/* Where the machine sits: classical computer, quantum processor, counts, and the loop back. */
FIG.coproc = () => `${ARROW}
 ${R(20,90,330,130)}${T(185,165,'Classical computer',{fs:34})}
 ${L('M350,140 H506')}${AH(522,140)}${T(435,122,'a circuit',{fs:26,it:1,c:C.mute})}
 ${R(525,60,360,190,{c:C.op})}${T(705,165,'Quantum processor',{fs:34})}
 ${L('M885,215 H1036')}${AH(1052,215)}
 ${R(1055,170,210,90,{c:C.out})}${T(1160,226,'counts',{fs:34})}
 ${L('M1160,170 V24 H185 V72')}${AH(185,88,'d')}
 ${T(20,268,'writes the circuit, reads the statistics',{fs:24,c:C.mute,a:'start'})}
 ${T(705,292,'prepares, transforms, measures',{fs:24,c:C.mute})}
 ${T(1160,300,'one bit string a shot',{fs:24,c:C.mute})}`;

/* Four landmarks, from device scaling to the noisy-hardware regime. */
FIG.regimes = () => { let s = ARROW;
  const box = [['device scaling','1965 — scaling'],['quantum models','1982–85 — model'],
               ['algorithms','1994–96 — algorithms'],['NISQ','2018 — regime']];
  box.forEach((b,i)=>{ const x = 10+i*415;
    s += R(x,20,330,96) + T(x+165,80,b[0],{fs:34}) + T(x+165,168,b[1],{fs:26,c:C.mute});
    if(i<3) s += L(`M${x+330},68 H${x+398}`) + AH(x+414,68); });
  return s; };

/* Memory of a dense state vector, log10(16 * 2^n), with a laptop and a petabyte machine marked. */
FIG.memory = () => {
  const W=820,H=520,pad={l:96,r:24,t:24,b:80};
  const F = frame(W,H,pad,[0,60],[0,20]); let s='';
  for(let x=0;x<=60;x+=10){ s+=L(`M${f1(F.X(x))},${F.Y(0)} V${F.Y(20)}`,{c:C.grid,sw:1.5}); s+=T(F.X(x),F.Y(0)+38,x,{fs:26}); }
  for(let y=0;y<=20;y+=5){ s+=L(`M${F.X(0)},${f1(F.Y(y))} H${F.X(60)}`,{c:C.grid,sw:1.5}); s+=T(F.X(0)-14,F.Y(y)+9,y,{fs:26,a:'end'}); }
  s+=L(`M${F.X(0)},${F.Y(0)} H${F.X(60)} M${F.X(0)},${F.Y(0)} V${F.Y(20)}`,{c:C.ink,sw:2.5});   // axes
  const yl=Math.log10(16*2**30), yp=15;                                                    // 16 GiB and 1 PB
  s+=L(`M${F.X(0)},${f1(F.Y(yl))} H${F.X(60)}`,{c:C.mute,sw:2,dash:'8 8'});
  s+=L(`M${F.X(0)},${f1(F.Y(yp))} H${F.X(60)}`,{c:C.mute,sw:2,dash:'8 8'});
  s+=T(F.X(1.5),F.Y(yl)-12,'16 GiB — a laptop',{fs:24,c:C.mute,a:'start'});
  s+=T(F.X(1.5),F.Y(yp)-12,'1 PB — a large machine',{fs:24,c:C.mute,a:'start'});
  const m = n => Math.log10(16)+n*Math.log10(2);                                           // the curve
  const pts=[]; for(let n=0;n<=60;n+=0.5) pts.push([n,m(n)]);
  s+=L(F.path(pts),{c:C.navy,sw:4});
  [30,46].forEach(n=>{ s+=D(F.X(n),F.Y(m(n)),9,'#C8102E'); s+=T(F.X(n)+16,F.Y(m(n))+36,it('n')+' = '+n,{fs:26,c:'#C8102E',a:'start'}); });
  s+=T((pad.l+W-pad.r)/2,H-14,it('n')+' (qubits)',{fs:28});
  s+=`<text transform="translate(26,${(pad.t+H-pad.b)/2}) rotate(-90)" style="font-family:${FONT}" font-size="28" fill="${C.ink}" text-anchor="middle">log<tspan dy="8" font-size="20">10</tspan><tspan dy="-8"> (bytes)</tspan></text>`;
  return s; };

/* The three-gate interferometer: |0>, H, Rz(phi), H, measure. */
FIG.interf = () => { let s='';
  s+=L('M90,90 H170 M250,90 H380 M560,90 H690 M770,90 H850',{c:C.ink,sw:3});           // the wire, broken at gates
  s+=T(45,100,ket('0'),{fs:34,c:C.in});
  s+=R(170,50,80,80,{c:C.op})+T(210,103,it('H'),{fs:36});
  s+=T(315,62,ket('+'),{fs:30,c:C.ph});
  s+=R(380,50,180,80,{c:C.op})+T(470,103,`${it('R')}<tspan dy="8" font-size="22" font-style="italic">z</tspan><tspan dy="-8">(${it('φ')})</tspan>`,{fs:34});
  s+=R(690,50,80,80,{c:C.op})+T(730,103,it('H'),{fs:36});
  s+=R(850,50,96,80,{c:C.out});                                                            // the meter
  s+=`<path d="M868,112 A30,30 0 0 1 928,112" fill="none" stroke="${C.out}" stroke-width="3"/>`+L('M898,112 L922,70',{c:C.out,sw:3});
  s+=T(898,166,'measure',{fs:24,c:C.mute});
  return s; };

/* The fringe P(0) = cos^2(phi/2) over two periods. */
FIG.fringe = () => {
  const W=820,H=460,pad={l:96,r:28,t:28,b:80};
  const F = frame(W,H,pad,[0,4*Math.PI],[0,1.1]); let s='';
  const lab=['0','π','2π','3π','4π'];
  for(let k=0;k<=4;k++){ const x=F.X(k*Math.PI); s+=L(`M${f1(x)},${F.Y(0)} V${F.Y(1.1)}`,{c:C.grid,sw:1.5}); s+=T(x,F.Y(0)+38,lab[k],{fs:26}); }
  [0,0.25,0.5,0.75,1].forEach(y=>{ s+=L(`M${F.X(0)},${f1(F.Y(y))} H${F.X(4*Math.PI)}`,{c:C.grid,sw:1.5}); s+=T(F.X(0)-14,F.Y(y)+9,y,{fs:26,a:'end'}); });
  s+=L(`M${F.X(0)},${F.Y(0)} H${F.X(4*Math.PI)} M${F.X(0)},${F.Y(0)} V${F.Y(1.1)}`,{c:C.ink,sw:2.5});
  const pts=[]; for(let i=0;i<=400;i++){ const v=4*Math.PI*i/400; pts.push([v,Math.cos(v/2)**2]); }
  s+=L(F.path(pts),{c:C.out,sw:4});
  s+=T((pad.l+W-pad.r)/2,H-14,it('φ'),{fs:30});
  s+=`<text transform="translate(28,${(pad.t+H-pad.b)/2}) rotate(-90)" style="font-family:${FONT}" font-size="28" fill="${C.ink}" text-anchor="middle"><tspan font-style="italic">P</tspan>(0)</text>`;
  return s; };

/* The six modules on a ring around the one question they answer. */
FIG.ring = () => {
  const cx=420,cy=330,Rr=190; let s='';
  const items=[['1','The mathematics of states'],['2','Measurement and dynamics'],
    ['3','Mixed states, entanglement'],['4','The Bloch sphere and gates'],
    ['5','Circuits and protocols'],['6','Quantum algorithms']];
  items.forEach((m,i)=>{ const th=Math.PI/2-i*Math.PI/3, x=cx+Rr*Math.cos(th), y=cy-Rr*Math.sin(th);
    s+=L(`M${f1(cx+0.38*Rr*Math.cos(th))},${f1(cy-0.38*Rr*Math.sin(th))} L${f1(cx+0.78*Rr*Math.cos(th))},${f1(cy-0.78*Rr*Math.sin(th))}`,{c:C.grid,sw:2.5});   // spokes start clear of the centre label
    s+=D(x,y,36,C.navy)+T(x,y+12,m[0],{fs:34,c:'#FFFFFF',w:700});
    const ly = y<cy-1 ? y-54 : y+80;                                                       // title above the top half, below the bottom half
    s+=T(cx+1.30*Rr*Math.cos(th),ly,m[1],{fs:26,c:C.mute}); });
  s+=D(cx,cy,10,C.ink)+T(cx,cy+42,'one question',{fs:26,c:C.mute});
  return s; };

/* Small pictograms for the how-to-use cards. */
FIG.icosteps = () => D(40,30,14,C.ink)+L('M60,30 H100',{c:C.grid,sw:4})+D(120,30,14,C.ink)+L('M140,30 H180',{c:C.grid,sw:4})+D(200,30,14,C.grid);
FIG.icolab = () => L('M20,16 H220',{c:C.grid,sw:5})+D(150,16,13,C.navy)+L('M20,48 H220',{c:C.grid,sw:5})+D(80,48,13,C.navy);
FIG.icomodes = () => ['#E4E8F2','#D5D9E6','#E4E8F2','#D5D9E6'].map((c,i)=>`<rect x="${10+i*56}" y="8" width="44" height="48" rx="3" fill="${c}"/>`).join('');
FIG.icobloch = () => `<circle cx="120" cy="32" r="28" fill="none" stroke="${C.grid}" stroke-width="3"/><ellipse cx="120" cy="32" rx="28" ry="9" fill="none" stroke="${C.grid}" stroke-width="2"/>`+L('M120,32 L138,12',{c:C.navy,sw:4})+D(138,12,6,C.navy);

document.querySelectorAll('svg[data-fig]').forEach(el=>{
  const f = FIG[el.dataset.fig]; if(!f) return;
  el.setAttribute('xmlns',ns); el.innerHTML = f();                                         // draw into the placeholder
});
})();
