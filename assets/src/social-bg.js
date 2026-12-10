/* Draw the social preview background: a Bloch sphere with one qubit state on it
   and the circle a rotation about the z axis carries that state along.
   Usage: node social-bg.js   (writes social-bg.png beside this file)
   Nothing in the drawing is random except the grain, which is seeded, so every
   run gives the same image. */
const {chromium} = require(process.env.PLAYWRIGHT || '/home/claude/.npm-global/lib/node_modules/playwright');
const path = require('path');

const W = 2560, H = 1280;   // drawn at twice the 1280x640 card, saved at the card's size

// the drawing runs in the page, on a canvas the size of the image
function draw(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  document.body.appendChild(c);
  const g = c.getContext('2d');
  // seeded generator for the grain: mulberry32
  let s = 20261210;
  const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // sphere centre and radius on the image, and the viewing angles
  const cx = W * .75, cy = H * .48, R = H * .33;
  const az = -38 * Math.PI / 180, el = 18 * Math.PI / 180;
  // a point of the unit sphere -> [screen x, screen y, depth]; depth > 0 faces the viewer
  const proj = (x, y, z) => {
    const x1 = x * Math.cos(az) - y * Math.sin(az), y1 = x * Math.sin(az) + y * Math.cos(az);
    const y2 = y1 * Math.cos(el) - z * Math.sin(el), z2 = y1 * Math.sin(el) + z * Math.cos(el);
    return [cx + R * x1, cy - R * z2, -y2];
  };
  const sph = (th, ph) => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];

  // a curve on the sphere, bright where it faces the viewer and faint behind
  const curve = (f, n, rgb, wFront, aFront, aBack) => {
    let prev = proj(...f(0));
    for (let i = 1; i <= n; i++) {
      const p = proj(...f(i / n)), front = (p[2] + prev[2]) / 2 > 0;
      g.strokeStyle = `rgba(${rgb},${front ? aFront : aBack})`;
      g.lineWidth = front ? wFront : wFront * .7;
      g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(p[0], p[1]); g.stroke();
      prev = p;
    }
  };

  // dark room with a cyan glow behind the sphere
  g.fillStyle = '#04080c'; g.fillRect(0, 0, W, H);
  const haze = g.createRadialGradient(cx, cy, R * .2, cx, cy, R * 2.1);
  haze.addColorStop(0, 'rgba(45,130,150,.30)'); haze.addColorStop(1, 'rgba(4,8,12,0)');
  g.fillStyle = haze; g.fillRect(0, 0, W, H);

  // the sphere itself: a glass ball lit from the upper left
  const ball = g.createRadialGradient(cx - R * .35, cy - R * .4, R * .05, cx, cy, R);
  ball.addColorStop(0, 'rgba(120,200,215,.20)'); ball.addColorStop(.7, 'rgba(30,70,85,.16)');
  ball.addColorStop(1, 'rgba(70,160,180,.30)');
  g.fillStyle = ball; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.fill();
  g.strokeStyle = 'rgba(120,205,220,.75)'; g.lineWidth = 4;
  g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();

  // latitude circles and meridians
  const N = 360;
  [-60, -30, 30, 60].forEach(lat => { const th = (90 - lat) * Math.PI / 180;
    curve(t => sph(th, 2 * Math.PI * t), N, '100,185,200', 2, .30, .10); });
  for (let k = 0; k < 6; k++) { const ph = k * Math.PI / 6;
    curve(t => sph(2 * Math.PI * t, ph), N, '100,185,200', 2, .26, .08); }
  curve(t => sph(Math.PI / 2, 2 * Math.PI * t), N, '130,215,230', 3.5, .75, .22);   // equator

  // the three axes, dashed, through the centre
  g.setLineDash([14, 12]);
  [[1,0,0],[0,1,0],[0,0,1]].forEach(([x,y,z]) => {
    const a = proj(-x*1.18, -y*1.18, -z*1.18), b = proj(x*1.18, y*1.18, z*1.18);
    g.strokeStyle = 'rgba(160,190,200,.45)'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  });
  g.setLineDash([]);

  // the state: polar angle theta, azimuth phi
  const th = 50 * Math.PI / 180, ph = 25 * Math.PI / 180;
  // the circle a rotation about z sweeps the state along, in violet
  curve(t => sph(th, 2 * Math.PI * t), N, '178,160,240', 4, .85, .25);
  // its shadow on the equator and the dotted drop to it
  const S = sph(th, ph), F = [S[0], S[1], 0];
  const o = proj(0, 0, 0), s1 = proj(...S), f1 = proj(...F);
  g.setLineDash([8, 10]); g.strokeStyle = 'rgba(230,190,120,.55)'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(s1[0], s1[1]); g.lineTo(f1[0], f1[1]); g.lineTo(o[0], o[1]); g.stroke();
  g.setLineDash([]);
  // the state arrow, amber, with a soft glow under it
  const ang = Math.atan2(s1[1] - o[1], s1[0] - o[0]), head = 34;
  const tip = [s1[0] - Math.cos(ang) * 6, s1[1] - Math.sin(ang) * 6];
  g.save(); g.shadowColor = 'rgba(240,190,100,.8)'; g.shadowBlur = 30;
  g.strokeStyle = '#f0bf6a'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(tip[0] - Math.cos(ang) * head * .8, tip[1] - Math.sin(ang) * head * .8); g.stroke();
  g.fillStyle = '#f0bf6a'; g.beginPath(); g.moveTo(tip[0], tip[1]);
  g.lineTo(tip[0] - head * Math.cos(ang - .38), tip[1] - head * Math.sin(ang - .38));
  g.lineTo(tip[0] - head * Math.cos(ang + .38), tip[1] - head * Math.sin(ang + .38));
  g.closePath(); g.fill(); g.restore();
  // the centre
  g.fillStyle = 'rgba(220,235,240,.9)'; g.beginPath(); g.arc(o[0], o[1], 7, 0, 2 * Math.PI); g.fill();

  // labels: the two basis states on the poles, the state, and the x, y axes
  // kets upright with lining figures, symbols in italic
  const label = (txt, p, dx, dy, size, col, it) => {
    g.font = `${it ? 'italic ' : ''}${size}px 'Times New Roman', Times, serif`; g.fillStyle = col;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, p[0] + dx, p[1] + dy);
  };
  label('|0⟩', proj(0, 0, 1.18), 0, -36, 58, 'rgba(225,238,242,.92)');
  label('|1⟩', proj(0, 0, -1.18), 0, 40, 58, 'rgba(225,238,242,.92)');
  label('|ψ⟩', s1, 44, -46, 58, 'rgba(240,195,115,.95)');
  label('x', proj(1.18, 0, 0), 34, 22, 46, 'rgba(170,200,210,.8)', true);
  label('y', proj(0, 1.18, 0), -32, 12, 46, 'rgba(170,200,210,.8)', true);

  // grain, so the flat areas read as a photograph rather than a fill
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const k = (rnd() - .5) * 9; d[i] += k; d[i+1] += k; d[i+2] += k; }
  g.putImageData(img, 0, 0);

  // keep the card's size: draw at twice the size, save it scaled down by half
  const out = document.createElement('canvas'); out.width = W / 2; out.height = H / 2; out.id = 'out';
  const q = out.getContext('2d'); q.imageSmoothingQuality = 'high';
  q.drawImage(c, 0, 0, W / 2, H / 2);
  document.body.replaceChildren(out);
}

(async () => {
  const browser = await chromium.launch({headless: true});
  try {
    const page = await browser.newPage({viewport: {width: W, height: H}, deviceScaleFactor: 1});
    await page.setContent('<html><body style="margin:0;background:#000"></body></html>');
    await page.evaluate(`(${draw.toString()})(${W}, ${H})`);
    await page.locator('#out').screenshot({path: path.join(__dirname, 'social-bg.png')});
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
