/* ==========================================================================
   web/fig.js — Figure 1 on the cover page, drawn from the scroll position.

   The teleportation circuit of section 5.5, q0 at the top:

       q0 |psi> ----------------- * --[H]--[M]== m0 ==============.
       q1 |0>   --[H]-- * ------ (+) ------[M]== m1 ====.          |
       q2 |0>   ------- (+) --------------------------- [X] ----- [Z] -- |psi>

   It is told in three steps. First, a Hadamard and a CNOT make the shared
   pair on q1 and q2; Bob's qubit alone then reads 0 or 1 with probability
   one half, whatever |psi> is. Second, Alice applies CNOT(0->1) and H on q0
   and reads both qubits. One run is shown, with m1 m0 = 11, so Bob holds
   X Z |psi>. Third, the two bits travel down the classical wires; Bob
   applies X^m1 and then Z^m0, and holds |psi>. The bars under the circuit
   are Bob's two outcome probabilities, and the marks on them are |alpha|^2
   and |beta|^2 of the input state, so the bars land on the marks when the
   state has arrived.

   The drawing is a pure function of how far the reader has scrolled through
   #track, so it never runs on its own and needs no reduced-motion branch.
   index.html styles the canvas with CSS custom properties (--cyan, --amber,
   --violet, --green, --ink, --fig-axis, --fig-text) and receives the state
   through window.onFig(state) to update the caption and the readout.
   ========================================================================== */
(function () {
  var cv = document.getElementById('plot'), ctx = cv.getContext('2d');
  var track = document.getElementById('track'), fig = document.getElementById('fig');
  var W = 0, H = 0, dpr = 1, C = {};
  var GLOW = cv.hasAttribute('data-glow');

  /* the input state |psi> = alpha|0> + beta|1>, and the one run shown */
  var A = 0.6, B = 0.8;                 // real amplitudes, alpha^2 + beta^2 = 1
  var M1 = 1, M0 = 1;                   // Alice's two readings, m1 m0 = 11

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function css(n) { return getComputedStyle(cv).getPropertyValue(n).trim(); }
  function mix(a, b, t) { return a + (b - a) * t; }

  /* a state a|0> + b|1> written out, signs kept, one decimal */
  function ket(a, b) {
    var s = (a < 0 ? '−' : '') + Math.abs(a).toFixed(1) + '|0⟩';
    return s + (b < 0 ? ' − ' : ' + ') + Math.abs(b).toFixed(1) + '|1⟩';
  }

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    C = { cyan: css('--cyan'), amber: css('--amber'), violet: css('--violet'), green: css('--green'),
          ink: css('--ink'), bg: css('--bg-2'), axis: css('--fig-axis'), text: css('--fig-text') };
  }
  function progress() {
    var r = track.getBoundingClientRect();
    var st = parseFloat(getComputedStyle(fig).top) || 0;
    var span = r.height - fig.offsetHeight;
    return span > 0 ? clamp((st - r.top) / span) : 0;
  }

  /* ---------------------------------------------------------- drawing kit */
  var SERIF = '"Iowan Old Style", Palatino, Georgia, serif';
  var SANS = 'Inter, -apple-system, sans-serif';
  var G = {};                                       // geometry, set in layout()

  function layout() {
    var BARS = 74, LAB = 26;                        // bar block and stage-label row
    G.x0 = 52; G.x1 = W - 40;                       // wires run between these
    G.w = G.x1 - G.x0;
    var hc = H - BARS - LAB - 8;                    // height for the three wires
    G.gap = Math.min(100, hc / 3);
    G.y = [0, 1, 2].map(function (i) { return 8 + G.gap * (i + .5); });
    G.bs = Math.max(22, Math.min(42, G.w * .075, G.gap * .5)); // gate box size
    G.lab = G.y[2] + G.gap * .5 + 16;               // stage labels
    G.bar = H - BARS + 16;                          // top of the bar block
    G.fs = G.bs > 36 ? 20 : G.bs > 28 ? 17 : 14;    // gate letter size
  }
  function X(f) { return G.x0 + f * G.w; }
  /* columns of the circuit, as fractions of the wire length */
  var COL = { h1: .07, cx12: .19, cx01: .33, h0: .45, meter: .58, x: .80, z: .92 };

  function text(t, x, y, o) {
    ctx.save(); ctx.globalAlpha = o.a == null ? 1 : o.a; ctx.fillStyle = o.c || C.text;
    ctx.font = o.font || ('italic ' + (o.fs || 15) + 'px ' + SERIF);
    ctx.textAlign = o.align || 'left'; ctx.fillText(t, x, y); ctx.restore();
  }
  function glow(c) { if (GLOW) { ctx.shadowColor = c; ctx.shadowBlur = 8; } }

  function box(x, y, t, c, a) {
    var s = G.bs;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = C.bg; ctx.fillRect(x - s / 2, y - s / 2, s, s);
    ctx.strokeStyle = c; ctx.lineWidth = 1.4; if (a > .9) glow(c);
    ctx.strokeRect(x - s / 2, y - s / 2, s, s); ctx.restore();
    text(t, x, y + G.fs * .36, { c: C.ink, a: a, fs: G.fs, align: 'center' });
  }
  /* a CNOT: a solid control dot and an open target with a cross in it */
  function cnot(x, yc, yt, c, a) {
    var r = G.bs * .36;
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1.4;
    if (a > .9) glow(c);
    ctx.beginPath(); ctx.moveTo(x, yc); ctx.lineTo(x, yt + (yt > yc ? r : -r)); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, yc, 4, 0, 7); ctx.fill();
    ctx.fillStyle = C.bg; ctx.beginPath(); ctx.arc(x, yt, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - r, yt); ctx.lineTo(x + r, yt); ctx.moveTo(x, yt - r); ctx.lineTo(x, yt + r); ctx.stroke();
    ctx.restore();
  }
  function meter(x, y, c, a) {
    var s = G.bs;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = C.bg; ctx.fillRect(x - s / 2, y - s / 2, s, s);
    ctx.strokeStyle = c; ctx.lineWidth = 1.4; if (a > .9) glow(c);
    ctx.strokeRect(x - s / 2, y - s / 2, s, s);
    ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(x, y + s * .22, s * .3, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();   // dial
    ctx.beginPath(); ctx.moveTo(x, y + s * .22); ctx.lineTo(x + s * .2, y - s * .2); ctx.stroke();  // needle
    ctx.restore();
  }
  /* a classical wire: a double line along a polyline, drawn up to fraction f */
  function cwire(pts, f, c, a) {
    var len = 0, seg = [];
    for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); len += d; }
    var left = f * len;
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = 1.1;
    [-1.8, 1.8].forEach(function (o) {
      var rem = left; ctx.beginPath(); ctx.moveTo(pts[0][0] + o, pts[0][1] + o);
      for (var i = 1; i < pts.length && rem > 0; i++) {       // the whole line shifted by (o, o)
        var t = Math.min(1, rem / seg[i - 1]); rem -= seg[i - 1];
        ctx.lineTo(mix(pts[i - 1][0], pts[i][0], t) + o, mix(pts[i - 1][1], pts[i][1], t) + o);
      }
      ctx.stroke();
    });
    ctx.restore();
  }

  /* Bob's two outcome probabilities, with the input's |alpha|^2, |beta|^2 marked */
  function bars(p0, c) {
    var w = G.x1 - G.x0, rowH = 14, gap = 9;
    [[p0, A * A, '|0⟩'], [1 - p0, B * B, '|1⟩']].forEach(function (r, i) {
      var y = G.bar + i * (rowH + gap);
      ctx.save();
      ctx.fillStyle = 'rgba(230,226,217,.06)'; ctx.fillRect(G.x0, y, w, rowH);
      ctx.globalAlpha = .35; ctx.fillStyle = c; ctx.fillRect(G.x0, y, Math.max(1.5, r[0] * w), rowH);
      ctx.globalAlpha = 1; ctx.fillRect(G.x0, y, Math.max(1.5, r[0] * w), 2);
      ctx.strokeStyle = C.cyan; ctx.lineWidth = 1.6;                 // the input's probability
      ctx.beginPath(); ctx.moveTo(G.x0 + r[1] * w, y - 3); ctx.lineTo(G.x0 + r[1] * w, y + rowH + 3); ctx.stroke();
      ctx.restore();
      text(r[2], G.x0 - 8, y + rowH - 2, { c: C.text, fs: 14, align: 'right' });
    });
  }

  /* ------------------------------------------------------------- render */
  function render() {
    if (!W) size();
    layout();
    var p = progress();
    var sa = clamp(p / .34), sb = clamp((p - .36) / .28), sc = clamp((p - .68) / .3);
    var s = p < .35 ? 0 : p < .67 ? 1 : 2;
    var prog = [s > 0 ? 1 : sa, s > 1 ? 1 : s < 1 ? 0 : sb, s < 2 ? 0 : sc];

    /* a gate of stage k that appears at fraction t of its stage: faint before,
       amber while its stage runs, ink once the stage is done */
    function look(k, t) {
      if (k < s) return [C.ink, .85];
      if (k > s) return [C.ink, .18];
      var e = ease((prog[k] - t) / .25);
      return [C.amber, .18 + .82 * e];
    }
    var y0 = G.y[0], y1 = G.y[1], y2 = G.y[2];

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);

    /* Alice above the dashed line, Bob below it */
    var yd = (y1 + y2) / 2;
    ctx.save(); ctx.strokeStyle = C.axis; ctx.setLineDash([2, 5]); ctx.beginPath();
    ctx.moveTo(4, yd); ctx.lineTo(G.x1 + 30, yd); ctx.stroke(); ctx.restore();
    text('ALICE', 4, yd - 8, { font: '500 9.5px ' + SANS, c: C.text });
    text('BOB', 4, yd + 16, { font: '500 9.5px ' + SANS, c: C.text });

    /* the stage rules and names */
    ctx.save(); ctx.strokeStyle = C.axis; ctx.setLineDash([2, 5]); ctx.beginPath();
    [.26, .69].forEach(function (f) { ctx.moveTo(X(f), y0 - G.gap * .45); ctx.lineTo(X(f), y2 + G.gap * .45); });
    ctx.stroke(); ctx.restore();
    [['PAIR', .13], ['ROTATE · READ', .455], ['CORRECT', .86]].forEach(function (l, k) {
      text(l[0], X(l[1]), G.lab, { font: '500 10px ' + SANS, c: k === s ? C.ink : C.text, a: k === s ? 1 : .7, align: 'center' });
    });

    /* the input labels and the three quantum wires */
    text('|ψ⟩', G.x0 - 8, y0 + 5, { c: C.cyan, align: 'right' });
    text('|0⟩', G.x0 - 8, y1 + 5, { c: C.ink, align: 'right' });
    text('|0⟩', G.x0 - 8, y2 + 5, { c: C.ink, align: 'right' });
    ctx.save(); ctx.strokeStyle = C.axis; ctx.lineWidth = 1.2; ctx.beginPath();
    ctx.moveTo(G.x0, y0); ctx.lineTo(X(COL.meter), y0);
    ctx.moveTo(G.x0, y1); ctx.lineTo(X(COL.meter), y1);
    ctx.moveTo(G.x0, y2); ctx.lineTo(G.x1, y2); ctx.stroke(); ctx.restore();

    /* stage 2 first, so its double lines run under the boxes they reach:
       m1 from q1 switches the X, m0 from q0 switches the Z, X first */
    var mx = X(COL.meter) + G.bs / 2, xx = X(COL.x), xz = X(COL.z), top = y2 - G.bs / 2;
    var wf1 = s < 2 ? 1 : ease(sc / .45), wf0 = s < 2 ? 1 : ease((sc - .1) / .5);
    var wc = s < 2 ? C.ink : C.green, wa = s < 2 ? .18 : 1;
    cwire([[mx, y1], [xx, y1], [xx, top]], wf1, wc, wa);
    cwire([[mx, y0], [xz, y0], [xz, top]], wf0, wc, wa);
    var lx = look(2, .35), lz = look(2, .6);
    box(xx, y2, 'X', lx[0], lx[1]);
    box(xz, y2, 'Z', lz[0], lz[1]);

    /* stage 0: the shared pair on q1 and q2 */
    var a = look(0, 0), b = look(0, .4);
    box(X(COL.h1), y1, 'H', a[0], a[1]);
    cnot(X(COL.cx12), y1, y2, b[0], b[1]);

    /* stage 1: the Bell-basis rotation on q0 and q1, then the two readings */
    var c0 = look(1, 0), c1 = look(1, .25), c2 = look(1, .5);
    cnot(X(COL.cx01), y0, y1, c0[0], c0[1]);
    box(X(COL.h0), y0, 'H', c1[0], c1[1]);
    meter(X(COL.meter), y0, c2[0], c2[1]);
    meter(X(COL.meter), y1, c2[0], c2[1]);

    /* the two bits, once read */
    var ra = s > 1 ? 1 : s < 1 ? 0 : ease((sb - .6) / .25);
    if (ra > 0) {
      text('m₀ = ' + M0, mx + 8, y0 - 9, { c: C.green, a: ra, fs: 13 });
      text('m₁ = ' + M1, mx + 8, y1 - 9, { c: C.green, a: ra, fs: 13 });
    }

    /* the state arriving on Bob's wire */
    var oa = s < 2 ? 0 : ease((sc - .8) / .15);
    if (oa > 0) text('|ψ⟩', G.x1 + 6, y2 + 5, { c: C.green, a: oa });

    /* Bob's probabilities: 1 before the pair, 1/2 inside it, |beta|^2 once
       Alice has read 11 (he holds XZ|psi>), |alpha|^2 after the X (Z does not
       change a probability) */
    var bob, bc;
    if (s === 0) { bob = 1 - .5 * ease((sa - .45) / .4); bc = C.ink; }
    else if (s === 1) { bob = mix(.5, B * B, ease((sb - .6) / .3)); bc = C.violet; }
    else { bob = mix(B * B, A * A, ease((sc - .5) / .2)); bc = C.green; }
    bars(bob, bc);

    /* the readout: the exact state at the gate the drawing has reached,
       switched where the bars pass the middle of their move */
    var tag;
    if (s === 0) tag = sa < .65
      ? ['Shared pair', 'Before the CNOT, Bob holds |0⟩ · p(0) = 1.000']
      : ['Shared pair', 'Bob alone: p(0) = 0.500, whatever |ψ⟩ is'];
    else if (s === 1) tag = sb < .75
      ? ['Alice rotates and reads', 'Bob alone: p(0) = 0.500, whatever |ψ⟩ is']
      : ['Alice reads m₁m₀ = ' + M1 + M0, 'Bob holds XZ|ψ⟩ = ' + ket(-B, A) + ' · p(0) = ' + (B * B).toFixed(3)];
    else tag = sc < .6
      ? ['Two bits sent', 'Bob holds XZ|ψ⟩ = ' + ket(-B, A) + ' · p(0) = ' + (B * B).toFixed(3)]
      : sc < .8
      ? ['X applied', 'Bob holds Z|ψ⟩ = ' + ket(A, -B) + ' · p(0) = ' + (A * A).toFixed(3)]
      : ['X, then Z', 'Bob holds |ψ⟩ = ' + ket(A, B) + ' · p(0) = ' + (A * A).toFixed(3)];
    if (window.onFig) window.onFig({ p: p, s: s, sa: sa, sb: sb, sc: sc, bob: bob, title: tag[0], sub: tag[1] });
  }

  var queued = false;
  function queue() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; render(); }); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', function () { size(); queue(); });
  size(); render();
})();
