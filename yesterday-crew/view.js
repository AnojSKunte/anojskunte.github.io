/* Draws the farm and everything on top of it. No page access: gets a 2D context and a size in CSS pixels. */
(function (root) {
'use strict';
var A = root.YA, C = root.YC, TAU = A.TAU, INK = A.INK, el = A.el, rr = A.rr;
var SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'];
function fmt(n) { if (n < 1000) return n < 10 && n % 1 > 0.05 ? n.toFixed(1) : String(Math.floor(n)); var i = Math.min(SUF.length - 1, Math.floor(Math.log10(n) / 3)), v = n / Math.pow(1000, i); if (v >= 999.5 && i < SUF.length - 1) { v /= 1000; i++; } return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : Math.round(v)) + SUF[i]; }
function F(c, px, col, al, w) { c.font = (w || 600) + ' ' + px + 'px Fredoka, "Trebuchet MS", sans-serif'; if (col) c.fillStyle = col; c.textAlign = al || 'left'; c.textBaseline = 'middle'; }
function otext(c, s, x, y, px, col, al, lw) { F(c, px, col, al); c.lineJoin = 'round'; c.lineWidth = lw || Math.max(3, px * 0.22); c.strokeStyle = INK; c.strokeText(s, x, y); c.fillText(s, x, y); }

function View(g, mk) { // mk(w,h) makes an off-screen picture
  this.g = g; this.mk = mk; this.t = 0; this.parts = []; this.pops = []; this.ground = {}; this.cam = null; this.hits = []; this.panel = null; this.shake = 0; this.toasts = []; this.big = null; this.pulse = 0; this.disp = 0; this.ads = false; this.touch = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches; this.flash = {}; this.joy = null;
}
var V = View.prototype;
V.toast = function (s, col) { this.toasts = this.toasts.slice(-1); this.toasts.push({ s: s, t: 3.2, col: col }); };
V.burst = function (x, y, n, col, sp) { for (var i = 0; i < n && this.parts.length < 260; i++) { var a = Math.random() * TAU, v = (0.4 + Math.random()) * (sp || 160); this.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: 0.5 + Math.random() * 0.4, r: 3 + Math.random() * 5, c: col }); } };
V.pop = function (x, y, s, px, col) { if (this.pops.length > 24) this.pops.shift(); this.pops.push({ x: x, y: y, s: s, t: 1.1, px: px || 26, c: col || '#fff' }); };
V.on = function (e) { // game events become things you see
  var s = this.g.s;
  if (e.e === 'pick') this.burst(e.x, e.y, e.me ? 5 : 2, '#fff', 90);
  else if (e.e === 'full') this.pop(e.x, e.y - 150, 'Full!', 24, '#ffd447');
  else if (e.e === 'sell') { this.pulse = 1; this.pop(e.x + (Math.random() * 60 - 30), e.y - 100, '+' + fmt(e.v), e.me ? 34 : 22, e.me ? '#ffe184' : '#fff'); this.burst(e.x, e.y - 40, Math.min(12, e.n * 2), '#ffcf3f', 170); }
  else if (e.e === 'gold') { this.pop(e.x, e.y - 90, '+' + fmt(e.v), 40, '#ffd447'); this.burst(e.x, e.y - 20, 22, '#ffd447', 260); }
  else if (e.e === 'giant') { this.shake = 0.35; this.pop(e.x, e.y - 90, '+' + fmt(e.v), 48, '#ffe184'); this.burst(e.x, e.y - 20, 34, '#ffcf3f', 330); this.burst(e.x, e.y - 20, 14, '#fff', 260); }
  else if (e.e === 'splash') { this.burst(e.x, e.y, 18, '#bfeaf2', 200); if (e.me) this.pop(e.x, e.y - 40, 'Splash!', 30); }
  else if (e.e === 'honk') { if (e.me || e.n) this.pop(e.x, e.y - 80, 'HONK!', e.me ? 36 : 22); this.burst(e.x, e.y - 40, e.n * 2 + 4, '#fff', 200); if (e.me) this.shake = 0.2; }
  else if (e.e === 'rewind') {
    if (e.day === 1) this.big = { a: 'The day starts over.', b: 'You don\'t.', t: 2.6 };
    else if (e.hired && e.out) this.toast('Day ' + e.hired + ' is hired. Day ' + e.out + ' retires.');
    else if (e.res === 'join' && e.day < 12) this.toast('Yesterday-you joined the crew!');
  }
  else if (e.e === 'goal') { this.toast('Done: ' + e.t + '  +' + fmt(e.v) + (e.hat ? '  New hat!' : ''), '#ffe184'); this.flash.goal = 1; }
  else if (e.e === 'open') { this.cam = null; this.big = { a: C.FARMS[e.f].name, b: C.FARMS[e.f].tip, t: 4 }; }
  else if (e.e === 'buy') this.flash['u' + e.i] = 1;
  else if (e.e === 'season') { this.cam = null; this.big = { a: 'Season ' + (s.seasons + 1), b: '+' + Math.round(s.seeds * 25) + '% on everything, for good', t: 3.4 }; }
};
V.hit = function (x, y, w, h, id, arg) { this.hits.push({ x: x, y: y, w: w, h: h, id: id, arg: arg }); };
V.find = function (x, y) { for (var i = this.hits.length - 1; i >= 0; i--) { var q = this.hits[i]; if (x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) return q; } return null; };

V.layout = function (w, h) {
  var port = h > w * 1.05, u = Math.max(0.8, Math.min(1.35, port ? w / 420 : Math.min(w / 1180, h / 620))), L = { port: port, u: u, w: w, h: h };
  if (port) { L.up = 62 * u; L.bot = L.up * 2 + 18 * u; L.top = 112 * u; L.right = 0; } else { L.up = 58 * u; L.bot = L.up + 12 * u; L.top = 50 * u; L.right = 64 * u; }
  L.rx = 0; L.ry = L.top; L.rw = w - L.right; L.rh = h - L.top - L.bot; L.s = Math.max(Math.min(L.rw / C.W, L.rh / C.H), port ? Math.min(0.62, L.rh / C.H) : 0.5); return L;
};

V.draw = function (c, w, h, dt) {
  var g = this.g, s = g.s, f = g.f, i, self = this, L = this.L = this.layout(w, h), look = A.LOOK[s.farm], t = this.t += dt; this.hits = [];
  c.save(); c.fillStyle = look.sea; c.fillRect(0, 0, w, h);
  // camera
  var sc = L.s, me = g.me, vw = L.rw / sc, vh = L.rh / sc, cx = vw >= C.W ? C.W / 2 : Math.max(vw / 2 - 30, Math.min(C.W - vw / 2 + 30, me.x)), cy = vh >= C.H ? C.H / 2 : Math.max(vh / 2 - 30, Math.min(C.H - vh / 2 + 30, me.y - 20));
  if (!this.cam) this.cam = { x: cx, y: cy }; var k = Math.min(1, dt * 7); this.cam.x += (cx - this.cam.x) * k; this.cam.y += (cy - this.cam.y) * k;
  var sh = this.shake > 0 ? this.shake * 14 : 0; this.shake = Math.max(0, this.shake - dt);
  var ox = L.rx + L.rw / 2 - this.cam.x * sc + Math.sin(t * 71) * sh, oy = L.ry + L.rh / 2 - this.cam.y * sc + Math.cos(t * 83) * sh;
  this.toScreen = function (x, y) { return [ox + x * sc, oy + y * sc]; };
  c.save(); c.translate(ox, oy); c.scale(sc, sc);
  // slow sea lines
  c.strokeStyle = look.sea2; c.lineWidth = 6; c.lineCap = 'round'; for (i = 0; i < 34; i++) { var wx = (i * 397 + t * 14) % 2400 - 400, wy = (i * 229) % 1400 - 250; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 22, wy - 9, wx + 44, wy); c.stroke(); }
  var gk = s.farm; if (!this.ground[gk]) { var im = this.mk(C.W + 80, C.H + 80), gc = im.getContext('2d'); gc.translate(40, 40); A.ground(gc, f, gk); this.ground = {}; this.ground[gk] = im; }
  c.drawImage(this.ground[gk], -40, -40);
  this.scene(c, dt); c.restore();
  this.hud(c, L, dt); c.restore();
};

V.scene = function (c, dt) {
  var g = this.g, s = g.s, f = g.f, t = this.t, i, self = this, rew = g.mode === 'rewind', rk = rew ? g.rw / g.rwT : 1, list = [];
  rk = rk * rk * (3 - 2 * rk); var T = rew ? g.t * rk : g.t;
  (f.wind || []).forEach(function (w) { c.save(); rr(c, w.r[0], w.r[1], w.r[2], w.r[3], 20); c.clip(); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.lineCap = 'round'; for (var q = 0; q < 12; q++) { var y = w.r[1] + ((q * 71 + t * w.y * 1.6) % (w.r[3] + 60)) - 40, x = w.r[0] + 20 + (q * 137) % (w.r[2] - 40); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 34); c.stroke(); } c.restore(); });
  g.bridges.forEach(function (b) { // planks slide out from both sides
    var r = b.r, hz = r[2] > r[3], n = 8, q, a = rew ? 0 : b.a; c.lineWidth = 3; c.strokeStyle = INK;
    for (q = 0; q < n; q++) { var side = q < n / 2 ? q : n - 1 - q, on = Math.max(0, Math.min(1, a * (n / 2 + 1) - side)); if (on <= 0) continue; c.globalAlpha = on; c.fillStyle = q % 2 ? '#d9a26b' : '#c98f58'; if (hz) rr(c, r[0] + r[2] / n * q, r[1] + 6 + (1 - on) * 20, r[2] / n - 1, r[3] - 12, 5); else rr(c, r[0] + 6, r[1] + r[3] / n * q + (1 - on) * 20, r[2] - 12, r[3] / n - 1, 5); c.fill(); c.stroke(); } c.globalAlpha = 1;
    if (a < 0.1) { c.setLineDash([12, 14]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; rr(c, r[0] + 8, r[1] + 8, r[2] - 16, r[3] - 16, 14); c.stroke(); c.setLineDash([]); }
  });
  g.btn.forEach(function (b) { el(c, b.x, b.y + 6, 44, 30, 'rgba(40,30,60,.25)'); el(c, b.x, b.y + 3, 42, 28, '#a34632'); var d = b.down && !rew ? 0 : -9; el(c, b.x, b.y + d, 40, 26, b.down ? '#ffb03d' : '#ff7a59'); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); el(c, b.x, b.y + d, 24, 15, 'rgba(255,255,255,.35)'); if (!b.down) { c.strokeStyle = 'rgba(255,255,255,' + (0.3 + 0.3 * Math.sin(t * 4)) + ')'; c.lineWidth = 5; c.beginPath(); c.ellipse(b.x, b.y, 56, 40, 0, 0, TAU); c.stroke(); } });
  g.giants.forEach(function (q) { if (!q.on && !rew) return; c.lineWidth = 6; c.setLineDash([18, 12]); c.lineDashOffset = -t * 20; c.strokeStyle = q.have ? '#fff' : 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(q.x, q.y, 100, 84, 0, 0, TAU); c.stroke(); c.setLineDash([]); if (q.hold > 0) { c.strokeStyle = '#ffd447'; c.lineWidth = 9; c.beginPath(); c.ellipse(q.x, q.y, 100, 84, 0, -TAU / 4, -TAU / 4 + TAU * Math.min(1, q.hold / 0.35)); c.stroke(); } });
  // things sorted by how far down the screen they stand
  g.fruit.forEach(function (q, n) { if (!q.on && !rew) return; var lit = q.lamp === undefined || g.lamps[q.lamp].a > 0.5; list.push([q.y, function () { if (!lit) { el(c, q.x, q.y + 4, 8, 6, 'rgba(120,200,190,.45)'); return; } el(c, q.x, q.y + 13, 12, 5, 'rgba(40,30,60,.2)'); A.fruit(c, f.kind, q.x, q.y + Math.sin(t * 2.4 + n) * 2, (q.m >= 5 ? 25 : q.m >= 3 ? 22.5 : q.m >= 2 ? 20.5 : 18) * (q.pop > 0 ? 1 - q.pop : 1)); if (q.m >= 3) el(c, q.x + 9 + Math.sin(t * 3 + n) * 3, q.y - 16, 2.5, 2.5, '#fff'); }]); });
  if (g.gold.on && !rew) list.push([g.gold.y, function () { el(c, g.gold.x, g.gold.y + 20, 14, 5, 'rgba(40,30,60,.2)'); el(c, g.gold.x, g.gold.y, 34 + Math.sin(t * 5) * 4, 34 + Math.sin(t * 5) * 4, 'rgba(255,225,110,.35)'); A.fruit(c, 'gold', g.gold.x, g.gold.y - Math.abs(Math.sin(t * 4)) * 8, 20); }]);
  g.giants.forEach(function (q) { if (!q.on && !rew) return; list.push([q.y + 20, function () {
    var R = 40 + Math.min(18, q.n * 3), wob = q.have ? Math.sin(t * 26) * 0.05 * q.have / q.n : 0; el(c, q.x, q.y + R * 0.75, R, R * 0.35, 'rgba(40,30,60,.24)'); c.save(); c.translate(q.x, q.y); c.rotate(wob); A.fruit(c, f.kind, 0, -6, R); c.restore();
    var n = q.n, have = rew ? 0 : Math.min(q.have, n), W0 = n * 20 + 16, y = q.y - R * 1.55 - 14; rr(c, q.x - W0 / 2, y - 18, W0, 34, 15); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    for (var k = 0; k < n; k++) { var X = q.x - W0 / 2 + 18 + k * 20; rr(c, X - 7, y - 10, 14, 19, 7); c.fillStyle = k < have ? '#ff7a59' : '#ddd3df'; c.fill(); c.lineWidth = 2; c.stroke(); el(c, X - 2.5, y - 2, 1.4, 2, INK); el(c, X + 2.5, y - 2, 1.4, 2, INK); }
  }]); });
  g.lamps.forEach(function (l) { list.push([l.y - 16, function () { c.strokeStyle = 'rgba(255,240,180,' + (0.4 + 0.25 * Math.sin(t * 4)) + ')'; c.lineWidth = 5; c.beginPath(); c.ellipse(l.x, l.y, 50, 38, 0, 0, TAU); c.stroke(); c.lineWidth = 3; c.strokeStyle = INK; rr(c, l.x - 5, l.y - 92, 10, 80, 4); c.fillStyle = '#5a5488'; c.fill(); c.stroke(); el(c, l.x, l.y - 108, 20, 22, l.a > 0.5 ? '#ffe28a' : '#7f7aa8'); c.stroke(); c.beginPath(); c.moveTo(l.x - 22, l.y - 122); c.lineTo(l.x, l.y - 142); c.lineTo(l.x + 22, l.y - 122); c.closePath(); c.fillStyle = '#3c3868'; c.fill(); c.stroke(); }]); });
  (f.geese || []).forEach(function (q) { var p = g.goosePos(q, T); list.push([p.y, function () { A.goose(c, p.x, p.y, p.dir * (q.b[0] >= q.a[0] ? 1 : -1), t, false); }]); });
  list.push([f.home.y, function () { A.cart(c, f.home, t, s.farm, self.pulse); }]); this.pulse = Math.max(0, this.pulse - dt * 5);
  var meR = null; g.bodies.forEach(function (b, n) {
    var pos = b; if (rew) { var p = b.me ? [g.pts[2 * Math.min(g.pts.length / 2 - 1, Math.floor(T * 15))], g.pts[2 * Math.min(g.pts.length / 2 - 1, Math.floor(T * 15)) + 1]] : g.recPos(b.rec, T); pos = { x: p[0], y: p[1], px: p[0], walk: T * 280, mv: 1, face: -b.face, stun: 0, cheer: 0, stack: [] }; } else if (b.gone) return;
    if (b.me) meR = pos;
    list.push([pos.y + (b.me ? 0.5 : 0), function () { c.globalAlpha = b.me ? 1 : 0.86; c.save(); c.translate(pos.x, pos.y); c.scale(1.32, 1.32); c.translate(-pos.x, -pos.y); A.bean(c, pos, b.me ? '#ff6b4a' : A.hue(b.rec.d), { me: b.me, hat: b.me ? s.hat : b.rec.hat, t: t }); A.stack(c, pos, f.kind, 0, t); c.restore(); c.globalAlpha = 1;
      if (!b.me && (g.t < 1.6 || b.trial) && !rew) otext(c, b.trial ? 'Yesterday' : 'Day ' + b.rec.d, pos.x, pos.y - 86 - b.stack.length * 15, 22, '#fff', 'center');
      if (b.nap && !rew) otext(c, 'z', pos.x + 24, pos.y - 66 - (t * 12 + n * 5) % 14, 20, '#fff', 'center'); }]);
  });
  list.sort(function (a, b) { return a[0] - b[0]; }); for (i = 0; i < list.length; i++) list[i][1]();
  if (f.dark) this.dark(c, meR);
  // sparks and numbers
  for (i = this.parts.length - 1; i >= 0; i--) { var q = this.parts[i]; q.t -= dt; if (q.t <= 0) { this.parts.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 420 * dt; c.globalAlpha = Math.min(1, q.t * 3); el(c, q.x, q.y, q.r, q.r, q.c); } c.globalAlpha = 1;
  for (i = this.pops.length - 1; i >= 0; i--) { q = this.pops[i]; q.t -= dt; if (q.t <= 0) { this.pops.splice(i, 1); continue; } q.y -= 46 * dt; c.globalAlpha = Math.min(1, q.t * 2.5); var z = 1 + Math.max(0, q.t - 0.95) * 3; otext(c, q.s, q.x, q.y, q.px * z, q.c, 'center'); } c.globalAlpha = 1;
  // evening light, then the rewind
  var left = g.dayLen() - g.t; if (g.mode === 'day' && left < 3 && !f.dark) { c.fillStyle = 'rgba(255,120,60,' + (3 - left) * 0.06 + ')'; c.fillRect(-800, -600, 3200, 2200); }
  if (rew) { c.fillStyle = 'rgba(120,90,220,.20)'; c.fillRect(-800, -600, 3200, 2200); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 5; for (i = 0; i < 9; i++) { var yy = (i * 113 - t * 900) % 1000; if (yy < 0) yy += 1000; c.beginPath(); c.moveTo(-400, yy); c.lineTo(2000, yy); c.stroke(); } }
  if (!rew && !this.big) this.guide(c, dt);
};

V.dark = function (c, me) {
  var g = this.g, k = 0.25; if (!this.dk) { this.dk = this.mk(800, 550); } var d = this.dk.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, 800, 550); d.fillStyle = 'rgba(16,14,52,.62)'; d.fillRect(0, 0, 800, 550); d.scale(k, k); d.translate(800, 650); d.globalCompositeOperation = 'destination-out';
  function hole(x, y, r, a) { var gr = d.createRadialGradient(x, y, r * 0.2, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,' + a + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = gr; d.fillRect(x - r, y - r, r * 2, r * 2); }
  hole(g.f.home.x, g.f.home.y, 260, 0.9); g.bodies.forEach(function (b) { if (!b.gone) hole(b.x, b.y - 20, b.me ? 210 : 130, b.me ? 0.95 : 0.7); });
  g.lamps.forEach(function (l) { hole(l.x, l.y - 80, 110 + 320 * l.a, 0.6 + 0.35 * l.a); }); if (g.gold.on) hole(g.gold.x, g.gold.y, 90, 0.9);
  c.drawImage(this.dk, -800, -650, 3200, 2200);
};

/* the few words a newcomer needs, one at a time */
V.guide = function (c) {
  var g = this.g, s = g.s, m = g.me, t = this.t, q, h = g.f.home, msg = null, at = m, arrow = null, b = Math.sin(t * 6) * 6;
  function near(k) { return Math.hypot(k.x - m.x, k.y - m.y) < 104; }
  if (g.mode === 'wait') msg = s.day === 1 ? (this.touch ? 'Drag to walk' : 'WASD, arrows, or hold the mouse') : 'Walk to start the day';
  else if (s.day === 1 && m.stack.length === 0 && !(s.stat.deliver)) { q = g.fruit[2]; if (q.on) arrow = q; }
  else if (s.day <= 2 && m.stack.length >= 3 && !s.stat.deliver) { arrow = { x: h.x, y: h.y - 74 }; msg = 'Now to the cart'; }
  else if (s.day === 2 && g.t < 6 && g.bodies.length > 1) { at = g.bodies[0]; msg = 'That\'s yesterday-you!'; }
  else if (s.goal <= 3 && s.day >= 2 && g.giants[0].on && s.farm === 0) { if (near(g.giants[0])) msg = 'Wait here. Tomorrow there\'ll be 2 of you.'; else arrow = { x: g.giants[0].x, y: g.giants[0].y - 100 }; }
  else if (g.btn.length && !s.stat.bridge && s.farm === 1 && g.mode === 'day') { var bt = g.btn[0]; if (Math.hypot(bt.x - m.x, bt.y - m.y) < 60) msg = 'Stay till sunset. Cross tomorrow.'; else if (!bt.down && !g.btn[1].down) arrow = { x: bt.x, y: bt.y - 40 }; else if (m.x < 760) arrow = { x: 880, y: 440 }; }
  if (arrow) { c.save(); c.translate(arrow.x, arrow.y - 46 + b); c.beginPath(); c.moveTo(0, 26); c.lineTo(-24, -4); c.lineTo(-9, -4); c.lineTo(-9, -28); c.lineTo(9, -28); c.lineTo(9, -4); c.lineTo(24, -4); c.closePath(); c.fillStyle = '#ffd447'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.restore(); }
  if (msg) { var px = Math.max(26, 15 / this.L.s); var o0 = this.toScreen(0, 0), S = this.L.s, x0 = (8 - o0[0]) / S, x1 = (this.L.rw - 8 - o0[0]) / S, y0 = (this.L.ry + 4 - o0[1]) / S, y1 = (this.L.ry + this.L.rh - 4 - o0[1]) / S; // the part of the farm on screen
    F(c, px, INK, 'center'); var w = c.measureText(msg).width + px * 1.3; if (w > x1 - x0) { px *= (x1 - x0) / w; w = x1 - x0; }
    var y = at.y - 118 - (at.stack ? at.stack.length * 15 : 0), x = Math.max(x0 + w / 2, Math.min(x1 - w / 2, at.x)); if (y < 60 || y - px < y0) y = at.y + 60; y = Math.max(y0 + px, Math.min(y1 - px, y)); this.bubble = { l: o0[0] + (x - w / 2) * S, r: o0[0] + (x + w / 2) * S, t: o0[1] + (y - px * 0.85) * S, b: o0[1] + (y + px * 0.85) * S, s: msg, px: px * S }; rr(c, x - w / 2, y - px * 0.85, w, px * 1.7, px * 0.7); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); F(c, px, INK, 'center'); c.fillText(msg, x, y + 1); }
};

function chip(c, x, y, w, h, col, r) { rr(c, x, y + 3, w, h, r || h / 2); c.fillStyle = INK; c.fill(); rr(c, x, y, w, h, r || h / 2); c.fillStyle = col || '#fffaf0'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); }
function fit(c, s, x, y, px, max, col, al) { F(c, px, col, al); var w = c.measureText(s).width; if (w > max) F(c, Math.max(10, px * max / w), col, al); c.fillText(s, x, y); }

V.hud = function (c, L, dt) {
  var g = this.g, s = g.s, u = L.u, w = L.w, h = L.h, i, self = this, t = this.t; for (var fk in this.flash) this.flash[fk] = Math.max(0, this.flash[fk] - dt * 3);
  this.disp += (s.coins - this.disp) * Math.min(1, dt * 10); if (Math.abs(s.coins - this.disp) < 0.6) this.disp = s.coins;
  // money
  var m = 8 * u, ps = g.perSec(true), cs = fmt(this.disp); F(c, 24 * u); var cw = Math.max(96 * u, c.measureText(cs).width + 52 * u); chip(c, m, m, cw, 36 * u); A.coin(c, m + 19 * u, m + 18 * u, 12 * u); F(c, 24 * u, INK); c.fillText(cs, m + 36 * u, m + 19 * u);
  if (ps > 0) { otext(c, fmt(ps) + '/s', m + cw + 6 * u, m + 19 * u, 13 * u, '#fff', 'left', 3 * u); }
  // sun clock
  var T = g.dayLen(), k = g.mode === 'rewind' ? g.t / T * (g.rw / g.rwT) : g.t / T, bw = L.port ? w - 16 * u : Math.min(260 * u, w * 0.3), bx = L.port ? 8 * u : (w - L.right) / 2 - bw / 2 + 20 * u, by = L.port ? 52 * u : 14 * u;
  chip(c, bx, by, bw, 22 * u, '#5d4b78'); c.save(); rr(c, bx + 2, by + 2, bw - 4, 22 * u - 4, 10 * u); c.clip(); var gr = c.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, '#ffe184'); gr.addColorStop(0.6, '#ffb24d'); gr.addColorStop(1, '#ef5f5f'); c.fillStyle = gr; c.fillRect(bx, by, bw * k, 22 * u); c.restore(); el(c, bx + 11 * u + (bw - 22 * u) * k, by + 11 * u, 12 * u, 12 * u, '#ffd447'); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
  otext(c, 'Day ' + s.day, bx + bw / 2, by + 11.5 * u, 14 * u, '#fff', 'center', 3.5 * u);
  // corner buttons
  var bs = 36 * u, X = w - m - bs; chip(c, X, m, bs, bs, '#ffd9a8', 11 * u); A.icon(c, 'menu', X + bs / 2, m + bs / 2, 25 * u); this.hit(X - 4, 0, bs + 12, bs + 14, 'menu'); if (this.newHat) { el(c, X + bs - 3, m + 4, 6 * u, 6 * u, '#ef4f6b'); c.lineWidth = 2; c.stroke(); }
  X -= bs + 6 * u; chip(c, X, m, bs, bs, '#fffaf0', 11 * u); A.icon(c, s.sfx ? 'sound' : 'mute', X + bs / 2, m + bs / 2, 21 * u); this.hit(X - 3, 0, bs + 6, bs + 14, 'sound');
  if (this.ads && !this.panel) { var bon = g.boost > 0; X -= 104 * u; chip(c, X, m, 98 * u, bs, bon ? '#ffd447' : '#c9f0a4', 11 * u); fit(c, bon ? 'x2  ' + Math.ceil(g.boost) + 's' : '▶ x2 coins', X + 49 * u, m + bs / 2, 14 * u, 88 * u, INK, 'center'); if (!bon) this.hit(X, 0, 98 * u, bs + 12, 'boost'); }
  // goal
  var G = C.GOALS[s.goal], gx = m, gy = L.port ? 82 * u : m + 45 * u; if (G) { var val = Math.min(G.n, g.goalVal(G.k)), txt = G.t + (G.n > 1 && G.k !== 'farms' ? '  ' + fmt(val) + '/' + fmt(G.n) : ''); F(c, 13.5 * u); var gw = c.measureText(txt).width + 38 * u; var ex = (this.flash.goal || 0) * 4; chip(c, gx, gy - ex, gw, 26 * u, ex ? '#ffe184' : '#fffaf0'); el(c, gx + 15 * u, gy + 13 * u - ex, 7 * u, 7 * u, '#ff7a59'); el(c, gx + 15 * u, gy + 13 * u - ex, 3 * u, 3 * u, '#fffaf0'); F(c, 13.5 * u, INK); c.fillText(txt, gx + 28 * u, gy + 13.5 * u - ex); }
  // farms
  var n = Math.min(C.FARMS.length, s.open + 1), ts = L.port ? 34 * u : Math.min(46 * u, (L.rh - 10) / n - 6 * u), next = C.FARMS[s.open];
  for (i = 0; i < n; i++) { var fx = L.port ? w - m - (n - i) * (ts + 5 * u) : w - m - ts, fy = L.port ? 82 * u - 4 * u : L.top + 10 * u + i * (ts + 7 * u), lock = i >= s.open, can = lock && s.coins >= next.cost, cur = i === s.farm; if (can) fy += Math.sin(t * 6) * 3;
    chip(c, fx, fy, ts, ts, lock ? (can ? '#ffd447' : '#b9b0c4') : A.LOOK[i].g, 11 * u); if (cur) { c.lineWidth = 4 * u; c.strokeStyle = '#fff'; rr(c, fx - 1, fy - 1, ts + 2, ts + 2, 12 * u); c.stroke(); }
    if (lock && !can) c.globalAlpha = 0.45; A.fruit(c, C.FARMS[i].kind, fx + ts / 2, fy + ts * 0.46, ts * 0.27); c.globalAlpha = 1;
    if (lock) otext(c, fmt(next.cost), fx + ts / 2, fy + ts - 3 * u, 12 * u, can ? '#fff' : '#efe8f4', 'center', 3 * u); this.hit(fx - 3, fy - 3, ts + 6, ts + 7, lock ? 'open' : 'farm', i); }
  // upgrades
  var N = C.UPS.length, per = L.port ? 3 : 6, gap = 6 * u, uw = L.port ? (w - 16 * u - gap * 2) / 3 : Math.min(150 * u, (w - 16 * u - gap * 5) / 6), tw = uw * per + gap * (per - 1), ux = (w - tw) / 2;
  for (i = 0; i < N; i++) { var U = C.UPS[i], lv = s.up[U.id], cost = g.cost(i), ok = s.coins >= cost, mx = cost === Infinity, x = ux + (i % per) * (uw + gap), y = h - L.bot + 4 * u + Math.floor(i / per) * (L.up + gap) - (this.flash['u' + i] || 0) * 5;
    chip(c, x, y, uw, L.up - 6 * u, mx ? '#d9d2df' : ok ? '#c9f0a4' : '#efe7dc', 13 * u); if (this.flash['u' + i]) { c.globalAlpha = this.flash['u' + i] * 0.7; rr(c, x, y, uw, L.up - 6 * u, 13 * u); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1; }
    if (!ok) c.globalAlpha = 0.72; A.icon(c, U.id, x + 20 * u, y + (L.up - 6 * u) / 2, 27 * u); var tx = x + 39 * u, mw = uw - 45 * u; fit(c, U.name, tx, y + 12 * u, 14 * u, mw, INK); fit(c, mx ? U.desc(lv) : U.desc(lv + 1), tx, y + 26 * u, 11.5 * u, mw, '#6b5872'); if (mx) fit(c, 'Max', tx, y + 40.5 * u, 13 * u, mw, INK); else { A.coin(c, tx + 5.5 * u, y + 40.5 * u, 5.5 * u); fit(c, fmt(cost), tx + 14 * u, y + 41 * u, 13.5 * u, mw - 14 * u, ok ? '#2f7a2a' : '#8a5a5a'); } c.globalAlpha = 1;
    this.hit(x, y - 2, uw, L.up, 'buy', i); }
  // short messages
  for (i = this.toasts.length - 1; i >= 0; i--) { var o = this.toasts[i]; o.t -= dt; if (o.t <= 0) { this.toasts.splice(i, 1); continue; } }
  for (i = 0; i < this.toasts.length; i++) { o = this.toasts[i]; c.globalAlpha = Math.min(1, o.t * 2); F(c, 15 * u); var W2 = Math.min(w - 16, c.measureText(o.s).width + 28 * u), ty = h - L.bot - 36 * u - (this.toasts.length - 1 - i) * 34 * u; chip(c, w / 2 - W2 / 2, ty, W2, 28 * u, o.col || '#fffaf0'); fit(c, o.s, w / 2, ty + 14.5 * u, 15 * u, W2 - 20 * u, INK, 'center'); c.globalAlpha = 1; }
  if (this.big) { var B = this.big; B.t -= dt; if (B.t <= 0) this.big = null; else { c.globalAlpha = Math.min(1, B.t * 2); var bY = L.ry + L.rh * 0.3, p1 = Math.min(46 * u, w / 11); otext(c, B.a, (w - L.right) / 2, bY, p1, '#fff', 'center'); F(c, p1 * 0.55); var fw = c.measureText(B.b).width, p2 = Math.min(p1 * 0.55, p1 * 0.55 * (w - 24) / fw); otext(c, B.b, (w - L.right) / 2, bY + p1 * 0.95, p2, '#ffe184', 'center'); c.globalAlpha = 1; } }
  if (this.joy) { c.globalAlpha = 0.35; el(c, this.joy.x, this.joy.y, 46, 46, '#fff'); c.globalAlpha = 0.7; el(c, this.joy.x + this.joy.dx * 34, this.joy.y + this.joy.dy * 34, 20, 20, '#fff'); c.globalAlpha = 1; }
  if (this.panel) this.drawPanel(c, L);
};

function btn(v, c, x, y, w, h, s, col, id, arg, px) { chip(c, x, y, w, h, col, Math.min(14, h / 3)); fit(c, s, x + w / 2, y + h / 2 + 1, px || h * 0.42, w - 14, INK, 'center'); v.hit(x, y, w, h + 3, id, arg); }
V.drawPanel = function (c, L) {
  var g = this.g, s = g.s, u = L.u, w = L.w, h = L.h, P = this.panel, i; this.hits = []; c.fillStyle = 'rgba(40,25,60,.55)'; c.fillRect(0, 0, w, h); this.hit(0, 0, w, h, P.kind === 'back' ? 'none' : 'close');
  var pw = Math.min(w - 20, 460 * u), ph = P.kind === 'menu' ? Math.min(h - 16, 372 * u) : 218 * u, x = (w - pw) / 2, y = (h - ph) / 2; chip(c, x, y, pw, ph, '#fffaf0', 20 * u); this.hit(x, y, pw, ph, 'none');
  if (P.kind === 'back') {
    fit(c, P.title, w / 2, y + 32 * u, 24 * u, pw - 30, INK, 'center'); fit(c, P.line, w / 2, y + 62 * u, 15 * u, pw - 30, '#6b5872', 'center'); A.coin(c, w / 2 - 54 * u, y + 104 * u, 17 * u); F(c, 36 * u, INK); c.fillText(fmt(P.v), w / 2 - 28 * u, y + 106 * u);
    if (this.ads) { btn(this, c, x + 18 * u, y + ph - 64 * u, pw / 2 - 26 * u, 44 * u, 'Take it', '#c9f0a4', 'collect', 1); btn(this, c, x + pw / 2 + 8 * u, y + ph - 64 * u, pw / 2 - 26 * u, 44 * u, '▶ Take double', '#ffd447', 'collect', 2); } else btn(this, c, w / 2 - 90 * u, y + ph - 64 * u, 180 * u, 44 * u, 'Take it', '#c9f0a4', 'collect', 1);
  } else if (P.kind === 'season') {
    fit(c, 'Start a new season?', w / 2, y + 32 * u, 24 * u, pw - 30, INK, 'center'); fit(c, 'Farms, coins and crew start again. Hats and goals stay.', w / 2, y + 64 * u, 14.5 * u, pw - 30, '#6b5872', 'center'); fit(c, 'You keep ' + g.seedsNow() + ' new seeds: +' + g.seedsNow() * 25 + '% on everything, for good.', w / 2, y + 92 * u, 14.5 * u, pw - 30, INK, 'center');
    btn(this, c, x + 18 * u, y + ph - 64 * u, pw / 2 - 26 * u, 44 * u, 'Not yet', '#efe7dc', 'close'); btn(this, c, x + pw / 2 + 8 * u, y + ph - 64 * u, pw / 2 - 26 * u, 44 * u, 'New season', '#ffd447', 'season');
  } else {
    F(c, 24 * u, INK); c.fillText('Yesterday Crew', x + 20 * u, y + 30 * u); chip(c, x + pw - 46 * u, y + 12 * u, 34 * u, 34 * u, '#ffc9bd', 10 * u); A.icon(c, 'x', x + pw - 29 * u, y + 29 * u, 22 * u); this.hit(x + pw - 52 * u, y + 6 * u, 48 * u, 46 * u, 'close');
    F(c, 14 * u, '#6b5872'); c.fillText('Hats  ' + s.hats.length + '/' + A.HATS.length + '. Finish goals to find more.', x + 20 * u, y + 62 * u);
    var per = 6, cs = Math.min((pw - 40 * u - 5 * 8 * u) / per, 60 * u), gx = x + (pw - per * cs - 5 * 8 * u) / 2; for (i = 0; i < A.HATS.length; i++) { var have = s.hats.indexOf(i) >= 0, X = gx + (i % per) * (cs + 8 * u), Y = y + 78 * u + Math.floor(i / per) * (cs + 9 * u); chip(c, X, Y, cs, cs, s.hat === i ? '#ffd447' : have ? '#e7f5d2' : '#e2dbe6', 12 * u); if (have) { A.bean(c, { x: X + cs / 2, y: Y + cs * 0.86, walk: 0, mv: 0, face: 1 }, '#ff6b4a', { s: cs / 74, hat: i, t: this.t }); this.hit(X, Y, cs, cs, 'hat', i); } else A.icon(c, 'lock', X + cs / 2, Y + cs / 2, cs * 0.5); }
    var by = y + 78 * u + 2 * (cs + 9 * u) + 10 * u, hw = (pw - 48 * u) / 2; btn(this, c, x + 20 * u, by, hw, 38 * u, 'Sound: ' + (s.sfx ? 'on' : 'off'), '#efe7dc', 'sound'); btn(this, c, x + 28 * u + hw, by, hw, 38 * u, 'Music: ' + (s.music ? 'on' : 'off'), '#efe7dc', 'music');
    var sn = g.seedsNow(), open = s.open >= 5 || s.seasons > 0; if (open && sn > 0) btn(this, c, x + 20 * u, by + 48 * u, pw - 40 * u, 42 * u, 'New season: +' + sn + ' seeds', '#ffd447', 'askseason'); else { chip(c, x + 20 * u, by + 48 * u, pw - 40 * u, 42 * u, '#e2dbe6', 14 * u); fit(c, open ? 'New season opens as you earn more' : 'Something opens after Night Grove', x + pw / 2, by + 69.5 * u, 15 * u, pw - 70 * u, '#6b5872', 'center'); }
    fit(c, s.seeds ? 'Seeds: ' + s.seeds + '  (+' + s.seeds * 25 + '% on everything)' : 'Your crew keeps working for 8 hours after you close the game.', x + pw / 2, by + 108 * u, 13 * u, pw - 30, '#6b5872', 'center');
  }
};
root.YV = { View: View, fmt: fmt };
})(typeof window !== 'undefined' ? window : globalThis);
