/* Draws the farm and everything on top of it. No page access: gets a 2D context and a size in CSS pixels. */
(function (root) {
'use strict';
var A = root.YA, C = root.YC, TAU = A.TAU, INK = A.INK, el = A.el, rr = A.rr;
var SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'];
function fmt(n) { if (n < 1000) return n < 10 && n % 1 > 0.05 ? n.toFixed(1) : String(Math.floor(n)); var i = Math.min(SUF.length - 1, Math.floor(Math.log10(n) / 3)), v = n / Math.pow(1000, i); if (v >= 999.5 && i < SUF.length - 1) { v /= 1000; i++; } return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : Math.round(v)) + SUF[i]; }
function F(c, px, col, al, w) { c.font = (w || 600) + ' ' + px + 'px Fredoka, "Trebuchet MS", sans-serif'; if (col) c.fillStyle = col; c.textAlign = al || 'left'; c.textBaseline = 'middle'; }
function otext(c, s, x, y, px, col, al, lw) { F(c, px, col, al); c.lineJoin = 'round'; c.lineWidth = lw || Math.max(3, px * 0.22); c.strokeStyle = INK; c.strokeText(s, x, y); c.fillText(s, x, y); }
function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
function back(k) { k = Math.max(0, Math.min(1, k)) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; } // a little overshoot
function hash(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
var CONF = ['#ff6f52', '#ffd447', '#6fd0cf', '#c39cf4', '#a9d867', '#fff'];

function View(g, mk) { // mk(w,h) makes an off-screen picture
  this.g = g; this.mk = mk; A.setMaker(mk); this.t = 0; this.parts = []; this.pops = []; this.flies = []; this.ground = {}; this.cam = null; this.hits = []; this.panel = null; this.shake = 0; this.toasts = []; this.big = null; this.pulse = 0; this.disp = g.s.coins; this.ads = false; this.dpr = 1; this.snd = null;
  this.touch = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches; this.flash = {}; this.joy = null;
  this.title = 1; this.hudIn = 0; this.barIn = 0; this.tabIn = 0; this.iris = null; this.coinP = 0; this.punch = 0; this.day = null; this.step = 0;
}
var V = View.prototype;
V.toast = function (s, col) { this.toasts = this.toasts.slice(-1); this.toasts.push({ s: s, t: 3.2, a: 0, col: col }); };
V.part = function (o) { if (this.parts.length < 320) this.parts.push(o); };
V.burst = function (x, y, n, col, sp, k) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = (0.4 + Math.random()) * (sp || 160); this.part({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: 0.5 + Math.random() * 0.4, r: 3 + Math.random() * 5, c: col, k: k, a: a }); } };
V.confetti = function (x, y, n, sp) { for (var i = 0; i < n; i++) { var a = -TAU / 4 + (Math.random() - 0.5) * 2.4, v = (0.5 + Math.random()) * (sp || 320); this.part({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 1 + Math.random() * 0.7, r: 5 + Math.random() * 4, c: CONF[i % 6], k: 'f', a: a }); } };
V.dust = function (x, y, n, r) { for (var i = 0; i < n; i++) this.part({ x: x + (Math.random() - 0.5) * 16, y: y + 2, vx: (Math.random() - 0.5) * 50, vy: -14 - Math.random() * 20, t: 0.42, r: r || 6, c: '#fff8e6', k: 'd' }); };
V.pop = function (x, y, s, px, col) { if (this.pops.length > 24) this.pops.shift(); this.pops.push({ x: x, y: y, s: s, t: 1.1, px: px || 26, c: col || '#fff' }); };
V.fly = function (o) { if (this.flies.length < 90) { o.t = -(o.w || 0); this.flies.push(o); } };
V.on = function (e) { // game events become things you see
  var s = this.g.s, h = this.g.f.home, i, n, b = e.b, self = this;
  if (e.e === 'go') { if (this.title) { this.title = 0; this.puff = 1; } }
  else if (e.e === 'pick') { if (b) this.fly({ k: 'up', b: b, x: e.x, y: e.y, d: 0.2 }); this.burst(e.x, e.y + 4, e.me ? 5 : 2, A.LOOK[s.farm].bush2, 100); }
  else if (e.e === 'full') this.pop(e.x, e.y - 150, 'Full!', 26, '#ffd447');
  else if (e.e === 'sell') {
    n = Math.min(e.n, e.me ? 12 : 3); for (i = 0; i < n; i++) this.fly({ k: 'in', x: b ? b.x : e.x, y: (b ? b.y : e.y) - 56 - i * 13, x1: h.x + (Math.random() - 0.5) * 40, y1: h.y - 26, d: 0.26, w: i * 0.035, last: i === n - 1, me: e.me });
    this.pop(e.x + (Math.random() * 60 - 30), e.y - 112, '+' + fmt(e.v), e.me ? 38 : 22, e.me ? '#ffe184' : '#fff'); if (e.me) this.coins(Math.min(9, 2 + e.n), h.x, h.y - 40, 0.16); }
  else if (e.e === 'gold') { this.pop(e.x, e.y - 90, '+' + fmt(e.v), 42, '#ffd447'); this.burst(e.x, e.y - 20, 18, '#ffd447', 280, 's'); this.burst(e.x, e.y - 20, 10, '#fff', 200); this.coins(8, e.x, e.y - 30, 0); this.punch = 0.5; }
  else if (e.e === 'giant') { this.punch = 1; this.shake = 0.18; this.dust(e.x, e.y + 30, 12, 12); this.fly({ k: 'giant', x: e.x, y: e.y - 6, x1: h.x, y1: h.y - 60, d: 0.72, r: 40 + Math.min(18, e.n * 3), v: e.v, n: e.n, kind: this.g.f.kind }); }
  else if (e.e === 'splash') { this.burst(e.x, e.y, 18, '#d8f6fa', 220); if (e.me) this.pop(e.x, e.y - 40, 'Splash!', 30); }
  else if (e.e === 'honk') { if (e.me || e.n) this.pop(e.x, e.y - 80, 'HONK!', e.me ? 38 : 22); this.burst(e.x, e.y - 40, e.n * 2 + 5, '#fff', 200); if (e.me) this.shake = 0.25; }
  else if (e.e === 'click') this.burst(e.x, e.y, 6, '#ffd447', 120, 's');
  else if (e.e === 'lamp') this.burst(e.x, e.y - 100, 10, '#ffe28a', 170, 's');
  else if (e.e === 'tick') this.tickT = 1;
  else if (e.e === 'rewind') {
    this.day = { d: e.day, tot: e.tot, best: e.best }; this.flies = [];
    if (e.day === 1) this.big = { a: 'The day starts over.', b: 'You don\'t.', t: 2.6, m: 2.6 };
    else if (e.hired && e.out) this.toast('Day ' + e.hired + ' is hired. Day ' + e.out + ' retires.');
    else if (e.res === 'join' && e.day < 12) this.toast('Yesterday-you joined the crew!');
  }
  else if (e.e === 'goal') { this.toast('Done: ' + e.t + '  +' + fmt(e.v) + (e.hat ? '  New hat!' : ''), '#ffe184'); this.flash.goal = 1; this.goalN = (this.goalN || 0) + 1; var m = this.g.me; this.confetti(m.x, m.y - 60, 26); }
  else if (e.e === 'open') { this.enter(); this.big = { a: C.FARMS[e.f].name, b: C.FARMS[e.f].tip, t: 4.4, m: 4.4 }; self.confetti(h.x, h.y - 40, 60, 460); }
  else if (e.e === 'buy') { this.flash['u' + e.i] = 1; this.burst(this.g.me.x, this.g.me.y - 30, 12, '#a7f07a', 190, 's'); }
  else if (e.e === 'season') { this.enter(); this.big = { a: 'Season ' + (s.seasons + 1), b: '+' + Math.round(s.seeds * 25) + '% on everything, for good', t: 3.4, m: 3.4 }; }
};
V.coins = function (n, wx, wy, w) { if (!this.toScreen) return; var p = this.toScreen(wx, wy), u = this.L.u; for (var i = 0; i < n; i++) this.fly({ k: 'coin', x: p[0] + (Math.random() - 0.5) * 30, y: p[1] + (Math.random() - 0.5) * 20, cx: p[0] + (Math.random() - 0.5) * 220, cy: p[1] - 60 - Math.random() * 90, x1: 27 * u, y1: 27 * u, d: 0.55 + Math.random() * 0.12, w: w + i * 0.04 }); };
V.enter = function () { this.cam = null; this.parts = []; this.pops = []; this.flies = []; this.iris = { t: 0 }; };
V.hit = function (x, y, w, h, id, arg) { this.hits.push({ x: x, y: y, w: w, h: h, id: id, arg: arg }); };
V.find = function (x, y) { for (var i = this.hits.length - 1; i >= 0; i--) { var q = this.hits[i]; if (x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) return q; } return null; };

V.layout = function (w, h) {
  var port = h > w * 1.05, u = Math.max(0.8, Math.min(1.35, port ? w / 420 : Math.min(w / 1180, h / 620))), L = { port: port, u: u, w: w, h: h };
  if (port) { L.up = 72 * u; L.bot = L.up * 2 + 18 * u; L.top = 116 * u; L.right = 0; } else { L.up = (h < 460 ? 56 : 68) * u; L.bot = L.up + 12 * u; L.top = 46 * u; L.right = 64 * u; }
  L.rx = 0; L.ry = L.top; L.rw = w - L.right; L.rh = h - L.top - L.bot; L.s = Math.max(Math.min(L.rw / C.W, L.rh / C.H), port ? Math.min(0.62, L.rh / C.H) : 0.5); return L;
};

V.draw = function (c, w, h, dt) {
  var g = this.g, s = g.s, f = g.f, self = this, L = this.L = this.layout(w, h), look = A.LOOK[s.farm], t = this.t += dt, k, up = function (v, on, sp) { return on ? Math.min(1, v + dt * sp) : Math.max(0, v - dt * sp); }; this.hits = [];
  if (this.title && g.mode !== 'wait') this.title = 0; this.titleA = this.titleA === undefined ? 1 : up(this.titleA, this.title, 3.2); this.hudIn = up(this.hudIn, !this.title, 2.4); this.barIn = up(this.barIn, !this.title && (s.day > 1 || s.stat.deliver || s.stat.buy), 2); this.tabIn = up(this.tabIn, !this.title && (s.open > 1 || s.day > 2 || s.coins >= 100), 2);
  this.coinP = Math.max(0, this.coinP - dt * 6); this.punch = Math.max(0, this.punch - dt * 2.4); this.tickT = Math.max(0, (this.tickT || 0) - dt * 2.2);
  c.save(); k = c.createLinearGradient(0, 0, 0, h); k.addColorStop(0, look.deep); k.addColorStop(0.45, look.sea); k.addColorStop(1, look.deep); c.fillStyle = k; c.fillRect(0, 0, w, h);
  // camera
  var sc = L.s * (1 + this.punch * this.punch * 0.03 + ease(this.titleA) * 0.04), me = g.me, vw = L.rw / sc, vh = L.rh / sc, cx = vw >= C.W ? C.W / 2 : Math.max(vw / 2 - 30, Math.min(C.W - vw / 2 + 30, me.x)), cy = vh >= C.H ? C.H / 2 : Math.max(vh / 2 - 30, Math.min(C.H - vh / 2 + 30, me.y - 20));
  if (!this.cam) this.cam = { x: cx, y: cy }; k = Math.min(1, dt * 7); this.cam.x += (cx - this.cam.x) * k; this.cam.y += (cy - this.cam.y) * k;
  var sh = this.shake > 0 ? this.shake * 16 : 0; this.shake = Math.max(0, this.shake - dt);
  var ox = L.rx + L.rw / 2 - this.cam.x * sc + Math.sin(t * 71) * sh, oy = L.ry + L.rh / 2 - this.cam.y * sc + Math.cos(t * 83) * sh;
  this.toScreen = function (x, y) { return [ox + x * sc, oy + y * sc]; };
  c.save(); c.translate(ox, oy); c.scale(sc, sc); this.sea(c, look, f, s.farm);
  var ks = Math.max(1, Math.min(2, Math.ceil(L.s * this.dpr * 4) / 4)), gk = s.farm + ':' + ks, M = 64; if (!this.ground[gk]) { var im = this.mk(Math.round((C.W + M * 2) * ks), Math.round((C.H + M * 2) * ks)), gc = im.getContext('2d'); gc.scale(ks, ks); gc.translate(M, M); A.ground(gc, f, s.farm); this.ground = {}; this.ground[gk] = im; }
  c.drawImage(this.ground[gk], -M, -M, C.W + M * 2, C.H + M * 2); this.moving(c, s.farm);
  this.scene(c, dt); c.restore();
  k = c.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.45, w / 2, h * 0.5, Math.max(w, h) * 0.72); k.addColorStop(0, 'rgba(30,14,50,0)'); k.addColorStop(1, 'rgba(30,14,50,' + (f.dark ? 0.4 : 0.16) + ')'); c.fillStyle = k; c.fillRect(0, 0, w, h);
  if (g.mode === 'rewind') this.rewindClock(c, L); if (this.titleA > 0 && !this.panel) this.drawTitle(c, L, dt);
  this.hud(c, L, dt); this.coinFlies(c, L, dt);
  if (this.iris) { this.iris.t += dt; k = this.iris.t / 0.6; if (k >= 1) this.iris = null; else { var p = this.toScreen(me.x, me.y - 30), R = ease(k) * Math.hypot(w, h); c.beginPath(); c.rect(0, 0, w, h); c.arc(p[0], p[1], R, 0, TAU, true); c.fillStyle = '#2a1c38'; c.fill('evenodd'); c.lineWidth = 10; c.strokeStyle = '#ffd447'; c.beginPath(); c.arc(p[0], p[1], R + 4, 0, TAU); c.stroke(); } }
  if (this.panel) this.drawPanel(c, L, dt); c.restore();
};

/* ---------- the water, and what moves around the farm ---------- */
V.sea = function (c, look, f, fi) {
  var t = this.t, i, night = fi === 4, x, y, k; c.lineCap = 'round';
  for (i = 0; i < 46; i++) { k = (t * 0.16 + hash(i)) % 1; x = hash(i + 50) * 2500 - 450 + k * 40; y = hash(i + 90) * 1700 - 380; c.globalAlpha = Math.sin(k * Math.PI) * 0.5; c.strokeStyle = look.sea2; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 9, x + 24, y); c.quadraticCurveTo(x + 36, y - 9, x + 48, y); c.stroke(); }
  for (i = 0; i < 26; i++) { k = (t * 0.5 + hash(i + 7) * 3) % 3; if (k > 1) continue; x = hash(i + 130) * 2400 - 400; y = hash(i + 170) * 1700 - 380; c.globalAlpha = Math.sin(k * Math.PI); star(c, x, y, 9 * Math.sin(k * Math.PI), '#fff'); }
  // foam breathing along the shore
  c.strokeStyle = '#fff'; for (i = 0; i < 2; i++) { k = (t * 0.22 + i * 0.5) % 1; c.globalAlpha = Math.sin(k * Math.PI) * (night ? 0.22 : 0.55); c.lineWidth = 5 - k * 3; f.land.forEach(function (l) { var m = 12 + k * 26; rr(c, l[0] - m, l[1] - m + 6, l[2] + m * 2, l[3] + m * 2 + 38, 58 + m); c.stroke(); }); } c.globalAlpha = 1;
  var self = this; function at(x, y, fn) { c.save(); c.translate(x, y + Math.sin(t * 1.4 + x) * 3); c.rotate(Math.sin(t * 1.1 + y) * 0.03); fn(); c.restore(); }
  var bx = fi === 1 ? 880 : -58, by = fi === 1 ? 690 : 330; at(bx, by, function () { el(c, 0, 14, 48, 9, 'rgba(255,255,255,.35)'); c.beginPath(); c.moveTo(-40, -6); c.lineTo(40, -6); c.quadraticCurveTo(32, 16, 16, 16); c.lineTo(-20, 16); c.quadraticCurveTo(-34, 14, -40, -6); c.closePath(); c.fillStyle = '#e0674f'; c.fill(); A.ink(c, 3); c.fillStyle = '#fff4dc'; c.fillRect(-35, -3, 69, 4); rr(c, -3, -72, 5, 68, 2); c.fillStyle = '#93603a'; c.fill(); A.ink(c, 2.4); c.beginPath(); c.moveTo(5, -70); c.quadraticCurveTo(40, -40, 34, -14); c.lineTo(5, -14); c.closePath(); c.fillStyle = '#fffaf0'; c.fill(); A.ink(c, 3); c.beginPath(); c.moveTo(-6, -60); c.quadraticCurveTo(-28, -34, -28, -14); c.lineTo(-6, -14); c.closePath(); c.fillStyle = '#ffd447'; c.fill(); A.ink(c, 3); });
  c.save(); c.translate(1662, 640); el(c, 0, 10, 62, 22, look.sea2); el(c, 0, 4, 46, 16, look.cliff); el(c, 0, 0, 46, 15, look.edge); el(c, 0, -2, 38, 11, look.g); c.scale(0.72, 0.72); A.PROP[fi === 1 ? 'palm' : fi === 4 ? 'shroom' : fi === 3 ? 'pine' : 'tree'](c, look, null, fi === 4 ? '#4fb0d8' : null); c.restore();
  for (i = 0; i < 3; i++) { x = -78 + i * 26 + Math.sin(t * 0.3) * 14; y = 640 + i * 17; at(x, y, function () { var z = i ? 0.62 : 0.9; c.scale(z, z); el(c, 0, 6, 20, 5, 'rgba(255,255,255,.4)'); el(c, 0, 0, 16, 9, '#ffe07a'); A.ink(c, 3); el(c, 11, -11, 8, 7.5, '#ffe07a'); A.ink(c, 3); el(c, 13, -12, 1.6, 2, INK); A.poly(c, [18, -13, 26, -10, 18, -7], '#ff9a3d'); A.ink(c, 2); }); }
};
function star(c, x, y, r, col) { c.beginPath(); for (var i = 0; i < 8; i++) { var a = i * TAU / 8, q = i % 2 ? r * 0.28 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); }
V.moving = function (c, fi) { // mill sails and chimney smoke
  var t = this.t; A.SCENE[fi].forEach(function (p) {
    if (p[0] === 'mill') { c.save(); c.translate(p[1], p[2] - 84 * p[3]); c.scale(p[3], p[3]); c.rotate(t * (fi === 3 ? 2.4 : 0.8)); for (var k = 0; k < 4; k++) { c.rotate(TAU / 4); rr(c, -2.5, -58, 5, 58, 2); c.fillStyle = '#93603a'; c.fill(); A.ink(c, 2.2); rr(c, 2, -57, 15, 40, 3); c.fillStyle = '#fffaf0'; c.fill(); A.ink(c, 2.4); c.lineWidth = 1.5; c.beginPath(); c.moveTo(3, -44); c.lineTo(16, -44); c.moveTo(3, -31); c.lineTo(16, -31); c.stroke(); } el(c, 0, 0, 6, 6, '#ffd447'); A.ink(c, 2.6); c.restore(); }
    if (p[0] === 'house') for (var i = 0; i < 4; i++) { var q = (t * 0.28 + i / 4) % 1; c.globalAlpha = (1 - q) * 0.6; el(c, p[1] + 29 * p[3] + Math.sin(q * 5 + i) * 8 * q, p[2] - 112 * p[3] - q * 62, 5 + q * 11, 5 + q * 10, '#fff'); } c.globalAlpha = 1;
  });
};
V.air = function (c, fi) { // cloud shadows, butterflies, falling leaves
  var t = this.t, i, x, y, k; if (fi !== 4) for (i = 0; i < 3; i++) { x = (t * 26 + i * 900) % 2700 - 500; y = 180 + i * 260; c.globalAlpha = 0.075; c.fillStyle = '#2a1c48'; c.beginPath(); c.ellipse(x, y, 190, 70, 0, 0, TAU); c.ellipse(x + 120, y - 34, 120, 62, 0, 0, TAU); c.ellipse(x - 110, y + 24, 130, 52, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
  if (fi < 3) for (i = 0; i < 5; i++) { x = 800 + Math.sin(t * 0.21 + i * 2.1) * 620 + Math.sin(t * 1.3 + i) * 40; y = 440 + Math.cos(t * 0.17 + i * 1.7) * 300 + Math.sin(t * 2.3 + i) * 22; k = 0.25 + 0.75 * Math.abs(Math.sin(t * 13 + i * 2)); c.save(); c.translate(x, y); c.rotate(Math.sin(t + i) * 0.5); el(c, 0, 26, 5, 2, 'rgba(40,30,60,.16)'); [-1, 1].forEach(function (q) { el(c, q * 6 * k, -3, 6 * k + 0.6, 6, ['#fff', '#ffd447', '#ffb0c4', '#9fd8ff', '#fff'][i]); A.ink(c, 1.8); el(c, q * 5 * k, 4, 4.4 * k + 0.5, 4, ['#fff', '#ffd447', '#ffb0c4', '#9fd8ff', '#fff'][i]); A.ink(c, 1.8); }); c.lineWidth = 3; c.beginPath(); c.moveTo(0, -6); c.lineTo(0, 7); c.stroke(); c.restore(); }
  else if (fi !== 4) for (i = 0; i < 16; i++) { k = (t * (0.09 + hash(i) * 0.05) + hash(i + 9)) % 1; x = hash(i + 33) * 1900 - 300 + k * 420 + Math.sin(t * 1.6 + i) * 26; y = -40 + k * 960; c.save(); c.translate(x, y); c.rotate(t * 1.6 + i); c.globalAlpha = Math.min(1, Math.sin(k * Math.PI) * 3) * 0.95; el(c, 0, 0, 8, 4.4, fi === 5 ? ['#e2602c', '#f7d06a', '#c9452f'][i % 3] : ['#fff', '#ffd9ec', '#e9f7c4'][i % 3]); if (fi === 5) A.ink(c, 1.8); c.restore(); } c.globalAlpha = 1;
};

V.scene = function (c, dt) {
  var g = this.g, s = g.s, f = g.f, t = this.t, i, self = this, rew = g.mode === 'rewind', rk = rew ? g.rw / g.rwT : 1, list = [], q, LK = A.LOOK[s.farm];
  rk = rk * rk * (3 - 2 * rk); var T = rew ? g.t * rk : g.t;
  (f.wind || []).forEach(function (w) { c.save(); rr(c, w.r[0], w.r[1], w.r[2], w.r[3], 30); c.clip(); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round'; for (var q = 0; q < 14; q++) { var y = w.r[1] + ((q * 71 + t * w.y * 2) % (w.r[3] + 90)) - 60, x = w.r[0] + 20 + (q * 137) % (w.r[2] - 40); c.lineWidth = 3 + q % 3; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 8, y + 16, x - 8, y + 30, x, y + 48); c.stroke(); } c.restore(); });
  g.bridges.forEach(function (b) { // planks slide out from both sides
    var r = b.r, hz = r[2] > r[3], n = hz && r[2] > 160 ? 12 : 8, q, a = rew ? 0 : b.a;
    if (a < 0.1) { c.setLineDash([12, 14]); c.lineDashOffset = -t * 10; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; rr(c, r[0] + 8, r[1] + 8, r[2] - 16, r[3] - 16, 14); c.stroke(); c.setLineDash([]); }
    if (a > 0) { c.globalAlpha = a * 0.25; c.fillStyle = '#10203c'; c.fillRect(r[0] + 6, r[1] + 22, r[2] - 12, r[3] - 10); c.globalAlpha = 1; } c.lineWidth = 3; c.strokeStyle = INK;
    for (q = 0; q < n; q++) { var side = q < n / 2 ? q : n - 1 - q, on = Math.max(0, Math.min(1, a * (n / 2 + 1) - side)); if (on <= 0) continue; c.globalAlpha = on; c.fillStyle = q % 2 ? '#e3b377' : '#d29a60'; if (hz) rr(c, r[0] + r[2] / n * q, r[1] + 6 + (1 - on) * 24, r[2] / n - 1, r[3] - 12, 5); else rr(c, r[0] + 6, r[1] + r[3] / n * q + (1 - on) * 24, r[2] - 12, r[3] / n - 1, 5); c.fill(); c.stroke(); }
    if (a > 0.6) { c.globalAlpha = (a - 0.6) * 2.5; c.lineWidth = 5; c.strokeStyle = '#fff4dc'; c.beginPath(); if (hz) { c.moveTo(r[0], r[1] + 13); c.quadraticCurveTo(r[0] + r[2] / 2, r[1] + 21, r[0] + r[2], r[1] + 13); c.moveTo(r[0], r[1] + r[3] - 13); c.quadraticCurveTo(r[0] + r[2] / 2, r[1] + r[3] - 5, r[0] + r[2], r[1] + r[3] - 13); } else { c.moveTo(r[0] + 14, r[1]); c.lineTo(r[0] + 14, r[1] + r[3]); c.moveTo(r[0] + r[2] - 14, r[1]); c.lineTo(r[0] + r[2] - 14, r[1] + r[3]); } c.stroke(); } c.globalAlpha = 1;
  });
  g.btn.forEach(function (b) { el(c, b.x, b.y + 9, 50, 34, 'rgba(40,30,60,.22)'); el(c, b.x, b.y + 5, 48, 32, '#cfc6b8'); A.ink(c, 3); el(c, b.x, b.y + 3, 40, 26, '#a34632'); var d = b.down && !rew ? 0 : -9; el(c, b.x, b.y + d, 38, 24, b.down ? '#ffc23d' : '#ff6f52'); A.ink(c, 3); el(c, b.x - 5, b.y + d - 5, 22, 10, 'rgba(255,255,255,.4)'); if (!b.down) { var k = (t * 0.8) % 1; c.globalAlpha = 1 - k; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.ellipse(b.x, b.y, 50 + k * 22, 34 + k * 16, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; } });
  g.giants.forEach(function (q) { if (!q.on && !rew) return; c.lineWidth = 6; c.setLineDash([18, 12]); c.lineDashOffset = -t * 20; c.strokeStyle = q.have ? '#fff' : 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(q.x, q.y, 100, 84, 0, 0, TAU); c.stroke(); c.setLineDash([]); if (q.hold > 0) { c.strokeStyle = '#ffd447'; c.lineWidth = 9; c.beginPath(); c.ellipse(q.x, q.y, 100, 84, 0, -TAU / 4, -TAU / 4 + TAU * Math.min(1, q.hold / 0.35)); c.stroke(); } });
  if (rew) this.trails(c, T);
  // things sorted by how far down the screen they stand
  g.fruit.forEach(function (q, n) { if (!q.on && !rew) return; var lit = q.lamp === undefined || g.lamps[q.lamp].a > 0.5; list.push([q.y, function () { if (!lit) { el(c, q.x, q.y + 2, 9, 7, 'rgba(140,220,210,.55)'); A.ink(c, 2.4); return; } var z = q.pop > 0 ? back(1 - q.pop / 0.3) : 1, wv = Math.sin(t * 2.4 + n); A.fruit(c, f.kind, q.x, q.y - 3 + wv * 2, (q.m >= 5 ? 26 : q.m >= 3 ? 23.5 : q.m >= 2 ? 21.5 : 19) * z, wv * 0.12); if (q.m >= 3 && (t * 0.6 + n * 0.37) % 2 < 0.5) { var k = ((t * 0.6 + n * 0.37) % 2) * 2; star(c, q.x + 9, q.y - 15, 9 * Math.sin(k * Math.PI), '#fff'); } }]); });
  if (g.gold.on && !rew) list.push([g.gold.y, function () { var y = g.gold.y - Math.abs(Math.sin(t * 4)) * 10; el(c, g.gold.x, g.gold.y + 20, 14, 5, 'rgba(40,30,60,.2)'); c.save(); c.translate(g.gold.x, y); c.rotate(t * 0.6); c.fillStyle = 'rgba(255,232,130,.4)'; for (var k = 0; k < 8; k++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(0, 0); c.lineTo(-8, -44); c.lineTo(8, -44); c.fill(); } c.restore(); A.fruit(c, 'gold', g.gold.x, y, 22, Math.sin(t * 8) * 0.3); }]);
  g.giants.forEach(function (q) { if (!q.on && !rew) return; list.push([q.y + 20, function () {
    var R = 40 + Math.min(18, q.n * 3), wob = q.have && !rew ? Math.sin(t * 26) * 0.05 * q.have / q.n : 0, br = Math.sin(t * 2 + q.x) * 0.06, lift = Math.min(1, q.hold / 0.35) * 16; el(c, q.x, q.y + R * 0.7, R, R * 0.3, 'rgba(40,30,60,.26)'); c.save(); c.translate(q.x, q.y - lift); c.rotate(wob); A.fruit(c, f.kind, 0, -6, R, br); A.face(c, 0, f.kind === 'glow' ? R * 0.42 : f.kind === 'pear' ? R * 0.34 : R * 0.12, R * 0.92, q.have && !rew, t); c.restore();
    if (!q.have && !rew) { var zk = (t * 0.5 + q.x) % 1; c.globalAlpha = Math.sin(zk * Math.PI); otext(c, 'z', q.x + R * 0.75 + zk * 12, q.y - R * 0.7 - zk * 26, 16 + zk * 10, '#fff', 'center'); c.globalAlpha = 1; }
    var n = q.n, have = rew ? 0 : Math.min(q.have, n), W0 = n * 21 + 18, y = q.y - R * 1.55 - 16 + (have ? Math.sin(t * 9) * 2 : 0); rr(c, q.x - W0 / 2, y - 15, W0, 36, 16); c.fillStyle = INK; c.fill(); rr(c, q.x - W0 / 2, y - 19, W0, 36, 16); c.fillStyle = have ? '#fff3c4' : '#fffaf0'; c.fill(); A.ink(c, 3);
    for (var k = 0; k < n; k++) { var X = q.x - W0 / 2 + 19.5 + k * 21; rr(c, X - 7.5, y - 11, 15, 20, 7.5); c.fillStyle = k < have ? '#ff6f52' : '#ddd3df'; c.fill(); A.ink(c, 2); el(c, X - 2.6, y - 2, 1.5, 2.2, INK); el(c, X + 2.6, y - 2, 1.5, 2.2, INK); }
  }]); });
  g.lamps.forEach(function (l) { list.push([l.y - 16, function () { c.strokeStyle = 'rgba(255,240,180,' + (0.5 + 0.25 * Math.sin(t * 4)) + ')'; c.lineWidth = 5; c.beginPath(); c.ellipse(l.x, l.y, 50, 38, 0, 0, TAU); c.stroke(); el(c, l.x, l.y - 12, 17, 8, '#4a4676'); A.ink(c, 3); rr(c, l.x - 5, l.y - 92, 10, 80, 4); c.fillStyle = '#6d67a0'; c.fill(); A.ink(c, 3); el(c, l.x, l.y - 108, 20, 22, l.a > 0.5 ? '#ffe28a' : '#8f8ab8'); A.ink(c, 3); el(c, l.x - 6, l.y - 114, 5, 7, 'rgba(255,255,255,.6)'); c.beginPath(); c.moveTo(l.x - 24, l.y - 122); c.lineTo(l.x, l.y - 144); c.lineTo(l.x + 24, l.y - 122); c.closePath(); c.fillStyle = '#45417a'; c.fill(); A.ink(c, 3); }]); });
  (f.geese || []).forEach(function (q) { var p = g.goosePos(q, T); list.push([p.y, function () { A.goose(c, p.x, p.y, p.dir * (q.b[0] >= q.a[0] ? 1 : -1), t, false); }]); });
  var near = !rew && g.me.stack.length > 0 && Math.sin(t * 8) > 0; list.push([f.home.y, function () { A.cart(c, f.home, t, s.farm, self.pulse, { lv: Math.min(3, Math.ceil(s.up.value / 3)), kind: f.kind, near: near }); }]); this.pulse = Math.max(0, this.pulse - dt * 5);
  var meR = null, air = {}; this.flies.forEach(function (o) { if (o.k === 'up') { var id = g.bodies.indexOf(o.b); air[id] = (air[id] || 0) + 1; o.i = air[id]; } });
  if (this.titleA > 0 && s.day === 1) this.parade(c, list);
  g.bodies.forEach(function (b, n) {
    var pos = b; if (rew) { var m = g.pts.length / 2, j = 2 * Math.min(m - 1, Math.floor(T * 15)), p = b.me ? [g.pts[j], g.pts[j + 1]] : g.recPos(b.rec, T); pos = { x: p[0], y: p[1], px: p[0], walk: T * 280, mv: 1, face: -b.face, stun: 0, cheer: 0, stack: [] }; } else if (b.gone) return;
    if (b.me) meR = pos;
    list.push([pos.y + (b.me ? 0.5 : 0), function () { c.save(); c.translate(pos.x, pos.y); c.scale(1.36, 1.36); c.translate(-pos.x, -pos.y); c.globalAlpha = b.me ? 1 : 0.9; A.bean(c, pos, b.me ? '#ff6b4a' : A.hue(b.rec.d), { me: b.me, hat: b.me ? s.hat : b.rec.hat, t: t, n: pos.stack.length }); A.stack(c, pos, f.kind, Math.min(pos.stack.length, air[n] || 0), t); c.restore(); c.globalAlpha = 1;
      if (!b.me && (g.t < 1.6 || b.trial) && !rew && !self.title) otext(c, b.trial ? 'Yesterday' : 'Day ' + b.rec.d, pos.x, pos.y - 90 - b.stack.length * 15, 22, '#fff', 'center');
      if (b.nap && !rew) { var zk = (t * 0.6 + n * 0.3) % 1; c.globalAlpha = Math.sin(zk * Math.PI); otext(c, 'z', pos.x + 24 + zk * 8, pos.y - 60 - zk * 22, 20, '#fff', 'center'); c.globalAlpha = 1; } }]);
  });
  this.step += dt; if (this.step > 0.13) { this.step = 0; if (!rew) g.bodies.forEach(function (b) { if (b.mv && !b.gone && (b.me || Math.random() < 0.3)) self.dust(b.x - b.face * 8, b.y, 1, b.me ? 7 : 5); }); }
  list.sort(function (a, b) { return a[0] - b[0]; }); for (i = 0; i < list.length; i++) list[i][1]();
  this.worldFlies(c, dt); this.air(c, s.farm); if (f.dark) this.dark(c, meR);
  // sparks and numbers
  for (i = this.parts.length - 1; i >= 0; i--) { q = this.parts[i]; q.t -= dt; if (q.t <= 0) { this.parts.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt;
    if (q.k === 'd') { q.r += dt * 16; c.globalAlpha = q.t * 1.3; el(c, q.x, q.y, q.r, q.r * 0.8, q.c); } else if (q.k === 's') { q.vx *= 0.96; q.vy *= 0.96; c.globalAlpha = Math.min(1, q.t * 3); star(c, q.x, q.y, q.r * 2, q.c); } else if (q.k === 'f') { q.vy += 420 * dt; q.vx *= 0.985; if (q.vy > 150) q.vy = 150; q.a += dt * 7; c.globalAlpha = Math.min(1, q.t * 3); c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.scale(1, Math.cos(q.a * 1.7)); c.fillStyle = q.c; c.fillRect(-q.r, -q.r * 0.6, q.r * 2, q.r * 1.2); c.restore(); } else { q.vy += 420 * dt; c.globalAlpha = Math.min(1, q.t * 3); el(c, q.x, q.y, q.r, q.r, q.c); } } c.globalAlpha = 1;
  for (i = this.pops.length - 1; i >= 0; i--) { q = this.pops[i]; q.t -= dt; if (q.t <= 0) { this.pops.splice(i, 1); continue; } q.y -= 46 * dt; c.globalAlpha = Math.min(1, q.t * 2.5); otext(c, q.s, q.x, q.y, Math.max(4, q.px * back((1.1 - q.t) / 0.2)), q.c, 'center'); } c.globalAlpha = 1;
  // morning light, evening light, then the rewind
  var left = g.dayLen() - g.t; if (g.mode === 'day' && !f.dark) { if (g.t < 1.2 && s.day > 1) { c.fillStyle = 'rgba(255,190,150,' + (1.2 - g.t) * 0.2 + ')'; c.fillRect(-900, -900, 3400, 2800); } if (left < 3) { c.fillStyle = 'rgba(255,104,50,' + (3 - left) * 0.075 + ')'; c.fillRect(-900, -900, 3400, 2800); } }
  if (g.mode === 'day' && left < 3 && left > 0 && meR && !g.me.gone) { var kk = Math.ceil(left), fr = kk - left; c.globalAlpha = 1 - fr * 0.7; otext(c, String(kk), meR.x, meR.y - 96 - g.me.stack.length * 18, 44 * (1.35 - fr * 0.4), '#ffd447', 'center'); c.globalAlpha = 1; }
  if (rew) { c.fillStyle = 'rgba(96,70,200,.26)'; c.fillRect(-900, -900, 3400, 2800); c.strokeStyle = 'rgba(255,255,255,.3)'; for (i = 0; i < 12; i++) { var yy = (i * 113 - t * 1100) % 1400; if (yy < 0) yy += 1400; yy -= 250; c.lineWidth = 3 + i % 3 * 3; c.beginPath(); c.moveTo(-900, yy); c.lineTo(2500, yy); c.stroke(); } }
  if (!rew && !this.big && !this.title) this.guide(c, dt);
};

V.trails = function (c, T) { // while the day rewinds, everyone's path unwinds with them
  var g = this.g; c.lineCap = c.lineJoin = 'round'; g.bodies.forEach(function (b) { var p = b.me ? g.pts : b.rec.p, n = Math.min(p.length / 2 - 1, Math.floor(T * 15)), i, a = Math.max(0, n - (b.me ? 400 : 26)); if (n < 1) return; c.beginPath(); for (i = a; i <= n; i += 2) c.lineTo(p[2 * i], p[2 * i + 1]); c.lineWidth = b.me ? 13 : 8; c.globalAlpha = b.me ? 0.9 : 0.5; c.strokeStyle = b.me ? '#fff' : A.hue(b.rec.d); c.stroke(); if (b.me) { c.lineWidth = 6; c.strokeStyle = '#ff6b4a'; c.stroke(); } }); c.globalAlpha = 1;
};
V.parade = function (c, list) { // behind the title: one of you, then all the yous who came before
  var t = this.t, a = this.titleA, g = this.g, h = g.f.home, self = this, k; function at(u) { u = u * 0.5; return [h.x + Math.sin(u) * 440, h.y + 95 + Math.sin(u * 2) * 130]; }
  for (var i = 1; i <= 7; i++) (function (i) { var u = t * 0.9 - i * 0.42 + 9, p = at(u), q = at(u - 0.05), b = { x: p[0], y: p[1], px: q[0], py: q[1], walk: t * 260 + i * 30, mv: 1, face: p[0] > q[0] ? 1 : -1, stun: 0, cheer: 0, stack: [1, 1, 1].slice(0, i % 4), sw: 0 };
    if (self.puff) self.dust(p[0], p[1] - 20, 4, 10);
    if (!self.title) return; list.push([p[1], function () { c.save(); c.translate(b.x, b.y); c.scale(1.36, 1.36); c.translate(-b.x, -b.y); A.bean(c, b, A.hue(i + 1), { hat: [0, 1, 2, 6, 5, 3, 8, 9][i], t: t, n: b.stack.length }); A.stack(c, b, g.f.kind, 0, t); c.restore(); }]); })(i); this.puff = 0;
};
V.worldFlies = function (c, dt) {
  var g = this.g, i, o, k, x, y, f = g.f, h = f.home, self = this; if (g.mode === 'rewind') return;
  for (i = this.flies.length - 1; i >= 0; i--) { o = this.flies[i]; if (o.k === 'coin') continue; o.t += dt; if (o.t < 0) continue; k = o.t / o.d;
    if (o.k === 'up') { if (k >= 1 || !o.b.stack.length || o.b.gone) { this.flies.splice(i, 1); continue; } var n = o.b.stack.length - (o.i || 1), ty = o.b.y - (56 + n * (o.b.stack.length > 10 ? 9 : 13)) * 1.36; x = o.x + (o.b.x - o.x) * k; y = o.y + (ty - o.y) * k - Math.sin(k * Math.PI) * 26; A.fruit(c, f.kind, x, y, 19 - 4 * k); }
    else if (o.k === 'in') { if (k >= 1) { this.flies.splice(i, 1); this.pulse = 1; if (o.last) this.burst(o.x1, o.y1, o.me ? 12 : 4, '#ffcf3f', 190); continue; } x = o.x + (o.x1 - o.x) * k; y = o.y + (o.y1 - o.y) * k - Math.sin(k * Math.PI) * 60; A.fruit(c, f.kind, x, y, 15.5 - 4 * k); }
    else if (o.k === 'giant') { if (k >= 1) { this.flies.splice(i, 1); this.pulse = 1; this.shake = 0.38; this.pop(o.x1, o.y1 - 60, '+' + fmt(o.v), 54, '#ffe184'); this.burst(o.x1, o.y1 + 20, 30, '#ffcf3f', 340); this.burst(o.x1, o.y1 + 20, 12, '#fff', 260, 's'); this.confetti(o.x1, o.y1, 22 + o.n * 5, 420); this.coins(12, o.x1, o.y1, 0); if (this.snd) this.snd({ e: 'land' }); continue; } var e = k * k * (3 - 2 * k); x = o.x + (o.x1 - o.x) * e; y = o.y + (o.y1 - o.y) * e - Math.sin(k * Math.PI) * 170; el(c, x, o.y + (h.y - o.y) * e + 20, o.r * 0.8, o.r * 0.25, 'rgba(40,30,60,.2)'); c.save(); c.translate(x, y); c.rotate(k * TAU * (o.x1 > o.x ? 1 : -1)); A.fruit(c, o.kind, 0, 0, o.r * (1 - k * 0.45)); A.face(c, 0, o.r * 0.08, o.r * (1 - k * 0.45) * 0.92, true, this.t); c.restore(); }
  }
};
V.coinFlies = function (c, L, dt) { for (var i = this.flies.length - 1; i >= 0; i--) { var o = this.flies[i]; if (o.k !== 'coin') continue; o.t += dt; if (o.t < 0) continue; var k = o.t / o.d; if (k >= 1) { this.flies.splice(i, 1); this.coinP = 1; if (this.snd) this.snd({ e: 'ting' }); continue; } var e = k * k, m = 1 - e, x = m * m * o.x + 2 * m * e * o.cx + e * e * o.x1, y = m * m * o.y + 2 * m * e * o.cy + e * e * o.y1; c.save(); c.translate(x, y); c.scale(Math.abs(Math.cos(o.t * 14)) * 0.75 + 0.25, 1); A.coin(c, 0, 0, 11 * L.u); c.restore(); } };

V.rewindClock = function (c, L) {
  var g = this.g, k = 1 - g.rw / g.rwT, a = Math.min(1, k * 6, (1 - k) * 6), u = L.u, x = L.rw / 2, y = L.ry + L.rh * 0.46, R = 50 * u * (0.7 + 0.3 * back(k * 4)), i, d = this.day; c.save(); c.globalAlpha = a; c.translate(x, y);
  el(c, 0, 4 * u, R, R, INK); el(c, 0, 0, R, R, '#fffaf0'); A.ink(c, 5 * u); el(c, 0, 0, R * 0.84, R * 0.84, '#ffe7b0'); for (i = 0; i < 12; i++) { c.save(); c.rotate(i * TAU / 12); rr(c, -1.5 * u, -R * 0.78, 3 * u, R * 0.14, 1.5 * u); c.fillStyle = INK; c.fill(); c.restore(); }
  c.lineCap = 'round'; c.strokeStyle = INK; c.save(); c.rotate(-ease(k) * TAU * 3); c.lineWidth = 5 * u; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R * 0.62); c.stroke(); c.restore(); c.save(); c.rotate(-ease(k) * TAU + 1); c.lineWidth = 7 * u; c.strokeStyle = '#ff6f52'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R * 0.42); c.stroke(); c.restore(); el(c, 0, 0, 5 * u, 5 * u, INK);
  if (d && d.d > 1 && d.tot > 0) { var tx = (d.best ? 'Best day yet!  ' : 'Day ' + d.d + '  ') + '+' + fmt(d.tot); F(c, 22 * u); var w = c.measureText(tx).width + 34 * u; chip(c, -w / 2, R + 14 * u, w, 36 * u, d.best ? '#ffd447' : '#fffaf0'); F(c, 22 * u, INK, 'center'); c.fillText(tx, 0, R + 33 * u); } c.restore();
};
V.drawTitle = function (c, L, dt) {
  var a = ease(this.titleA), u = L.u, w = L.w, h = L.h, t = this.t, i, self = this, big = Math.min(L.port ? 92 * u : 96 * u, h * (h < 460 ? 0.15 : 0.175)), cy = L.port ? h * 0.2 : h * 0.12; c.save(); c.globalAlpha = a; c.translate(0, (a - 1) * 60);
  var g = c.createLinearGradient(0, 0, 0, h * 0.5); g.addColorStop(0, 'rgba(35,16,62,.62)'); g.addColorStop(1, 'rgba(35,16,62,0)'); c.fillStyle = g; c.fillRect(0, -80, w, h * 0.5 + 80);
  function word(s, y, px, c1, c2, c3) { F(c, px); var W = 0, x, ws = s.split('').map(function (q) { var k = c.measureText(q).width; W += k + px * 0.015; return k; }), max = w - 34 * u; if (W > max) { word(s, y, px * max / W * 0.98, c1, c2, c3); return; } x = w / 2 - W / 2;
    var pos = ws.map(function (k, n) { var p = { x: x + k / 2, y: y + Math.sin(t * 2.2 + n * 0.55) * px * 0.035 + Math.pow((n - (s.length - 1) / 2) / s.length, 2) * px * 0.55, r: (n - (s.length - 1) / 2) * 0.018 + Math.sin(t * 1.7 + n) * 0.012 }; x += k + px * 0.015; return p; });
    [0, 1, 2].forEach(function (pass) { pos.forEach(function (p, n) { c.save(); c.translate(p.x, p.y); c.rotate(p.r); var z = back(Math.min(1, t * 2.4 - n * 0.08)); if (z <= 0) { c.restore(); return; } c.scale(z, z); F(c, px, null, 'center'); c.lineJoin = 'round'; if (pass === 0) { c.strokeStyle = INK; c.lineWidth = px * 0.3; c.strokeText(s[n], 0, px * 0.09); c.strokeText(s[n], 0, 0); } else if (pass === 1) { c.strokeStyle = c3; c.fillStyle = c3; c.lineWidth = px * 0.05; c.strokeText(s[n], 0, px * 0.05); c.fillText(s[n], 0, px * 0.05); } else { var q = c.createLinearGradient(0, -px * 0.4, 0, px * 0.4); q.addColorStop(0, c1); q.addColorStop(0.55, c2); c.fillStyle = q; c.fillText(s[n], 0, 0); } c.restore(); }); }); }
  word('Yesterday', cy, big, '#fffdf2', '#ffe9b8', '#d99a4a'); word('Crew', cy + big * 0.98, big * 1.12, '#ffb58c', '#ff6f52', '#b53c34');
  var sub = 'Every day starts over. Every yesterday-you comes back to help.', sy = cy + big * 1.86; F(c, 18 * u); var sw = c.measureText(sub).width; if (sw > w - 24 * u && L.port) { otext(c, 'Every day starts over.', w / 2, sy, 19 * u, '#fff', 'center', 5 * u); otext(c, 'Every yesterday-you comes back to help.', w / 2, sy + 25 * u, 19 * u * Math.min(1, (w - 24 * u) / (sw * 0.68)), '#fff', 'center', 5 * u); } else { var sz = Math.min(20 * u, 20 * u * (w - 60 * u) / (sw * 1.12)); F(c, sz); sw = c.measureText(sub).width; rr(c, w / 2 - sw / 2 - 18 * u, sy - sz * 0.95, sw + 36 * u, sz * 1.9, sz); c.fillStyle = 'rgba(42,22,70,.78)'; c.fill(); F(c, sz, '#fff', 'center'); c.fillText(sub, w / 2, sy + 1); }
  // how to begin, as pictures of the keys
  var py = h - (L.port ? 92 : h < 460 ? 40 : 66) * u, b = Math.sin(t * 4) * 3 * u; c.translate(0, b); if (this.touch) { var W2 = 210 * u; chip(c, w / 2 - W2 / 2, py - 26 * u, W2, 52 * u, '#fffaf0', 26 * u); var hx = w / 2 - W2 / 2 + 34 * u + Math.sin(t * 3) * 9 * u; c.lineWidth = 4 * u; c.strokeStyle = '#d9cfdd'; c.lineCap = 'round'; c.beginPath(); c.moveTo(w / 2 - W2 / 2 + 22 * u, py); c.lineTo(w / 2 - W2 / 2 + 48 * u, py); c.stroke(); el(c, hx, py, 11 * u, 11 * u, '#ff6f52'); A.ink(c, 3 * u); F(c, 23 * u, INK, 'left'); c.fillText('Drag to walk', w / 2 - W2 / 2 + 62 * u, py + 1); }
  else { var ks = 30 * u, W3 = 420 * u, x0 = w / 2 - W3 / 2; chip(c, x0, py - 30 * u, W3, 60 * u, '#fffaf0', 24 * u); ['W', 'A', 'S', 'D'].forEach(function (k, i) { var on = Math.floor(t * 2.5) % 4 === i, X = x0 + 18 * u + i * (ks + 5 * u); chip(c, X, py - ks / 2 + (on ? 2 : 0), ks, ks, on ? '#ffd447' : '#fff', 8 * u); F(c, 17 * u, INK, 'center'); c.fillText(k, X + ks / 2, py + 1 + (on ? 2 : 0)); }); F(c, 19 * u, INK, 'left'); c.fillText('arrows, or hold the mouse', x0 + 172 * u, py + 1); }
  c.restore();
};

V.dark = function (c, me) {
  var g = this.g, k = 0.25, t = this.t, i; if (!this.dk) { this.dk = this.mk(850, 600); } var d = this.dk.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, 850, 600); d.fillStyle = 'rgba(18,16,66,.55)'; d.fillRect(0, 0, 850, 600); d.scale(k, k); d.translate(900, 750); d.globalCompositeOperation = 'destination-out';
  function hole(x, y, r, a) { var gr = d.createRadialGradient(x, y, r * 0.2, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,' + a + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = gr; d.fillRect(x - r, y - r, r * 2, r * 2); }
  hole(g.f.home.x, g.f.home.y, 280, 0.95); g.bodies.forEach(function (b) { if (!b.gone) hole(b.x, b.y - 20, b.me ? 220 : 140, b.me ? 0.95 : 0.75); });
  g.lamps.forEach(function (l) { hole(l.x, l.y - 80, 120 + 330 * l.a, 0.7 + 0.3 * l.a); }); g.giants.forEach(function (q) { if (q.on) hole(q.x, q.y, 130, 0.6); }); if (g.gold.on) hole(g.gold.x, g.gold.y, 90, 0.9);
  c.drawImage(this.dk, -900, -750, 3400, 2400);
  c.save(); c.globalCompositeOperation = 'lighter'; function glow(x, y, r, col, a) { var gr = c.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, 'rgba(' + col + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
  glow(g.f.home.x, g.f.home.y - 40, 210, '255,190,90', 0.3); g.lamps.forEach(function (l) { glow(l.x, l.y - 108, 70 + 230 * l.a, '255,205,110', 0.22 + 0.28 * l.a); }); glow(800, 95, 90, '255,200,110', 0.35); g.giants.forEach(function (q) { if (q.on) glow(q.x, q.y - 14, 110, '80,230,200', 0.24); });
  g.fruit.forEach(function (q) { if (q.on && (q.lamp === undefined || g.lamps[q.lamp].a > 0.5)) glow(q.x, q.y - 4, 40, '80,230,200', 0.3); });
  for (i = 0; i < 22; i++) { var x = 800 + Math.sin(t * 0.23 + i * 1.9) * 700, y = 450 + Math.cos(t * 0.19 + i * 2.7) * 350, b = Math.max(0, Math.sin(t * 1.7 + i * 1.3)); glow(x, y, 17, '225,255,140', b * 0.9); } c.restore();
};

/* the few words a newcomer needs, one at a time */
V.guide = function (c) {
  var g = this.g, s = g.s, m = g.me, t = this.t, q, h = g.f.home, msg = null, at = m, arrow = null, b = Math.sin(t * 6) * 6, n;
  function near(k) { return Math.hypot(k.x - m.x, k.y - m.y) < 104; }
  if (g.mode === 'wait') msg = s.day === 1 ? (this.touch ? 'Drag to walk' : 'WASD, arrows, or hold the mouse') : 'Walk to start the day';
  else if (s.day === 1 && m.stack.length === 0 && !(s.stat.deliver)) { q = g.fruit[2]; if (q.on) arrow = q; }
  else if (s.day <= 2 && m.stack.length >= 3 && !s.stat.deliver) { arrow = { x: h.x, y: h.y - 74 }; msg = 'Now to the cart'; }
  else if (s.day === 2 && g.t < 6 && g.bodies.length > 1) { at = g.bodies[0]; msg = 'That\'s yesterday-you!'; }
  else if (s.goal <= 3 && s.day >= 2 && g.giants[0].on && s.farm === 0) { if (near(g.giants[0])) { n = g.giants[0].have; msg = n > 1 ? 'Lift!' : 'Wait here. Tomorrow there\'ll be 2 of you.'; } else arrow = { x: g.giants[0].x, y: g.giants[0].y - 100 }; }
  else if (g.btn.length && !s.stat.bridge && s.farm === 1 && g.mode === 'day') { var bt = g.btn[0]; if (Math.hypot(bt.x - m.x, bt.y - m.y) < 60) msg = 'Stay till sunset. Cross tomorrow.'; else if (!bt.down && !g.btn[1].down) arrow = { x: bt.x, y: bt.y - 40 }; else if (m.x < 760) arrow = { x: 880, y: 440 }; }
  else if (s.farm === 4 && !s.stat.lampfruit && g.mode === 'day') { var l0 = g.lamps[0]; if (Math.hypot(l0.x - m.x, l0.y - m.y) < 60) msg = 'Hold the light. Pick here tomorrow.'; else if (!l0.off < 1 && l0.a < 0.5) arrow = { x: l0.x, y: l0.y - 130 }; else if (l0.a >= 0.5) arrow = { x: 270, y: 220 }; }
  if (arrow) { c.save(); c.translate(arrow.x, arrow.y - 48 + b); c.beginPath(); c.moveTo(0, 28); c.lineTo(-26, -3); c.lineTo(-10, -3); c.lineTo(-10, -32); c.lineTo(10, -32); c.lineTo(10, -3); c.lineTo(26, -3); c.closePath(); c.fillStyle = INK; c.save(); c.translate(0, 5); c.fill(); A.ink(c, 5); c.restore(); c.fillStyle = '#ffd447'; c.fill(); A.ink(c, 4); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-6, -28, 4, 22); c.restore(); }
  if (msg) { var px = Math.max(28, 16 / this.L.s); var o0 = this.toScreen(0, 0), o1 = this.toScreen(1, 0), S = o1[0] - o0[0], x0 = (8 - o0[0]) / S, x1 = (this.L.rw - 8 - o0[0]) / S, y0 = (this.L.ry + 4 - o0[1]) / S, y1 = (this.L.ry + this.L.rh - 4 - o0[1]) / S; // the part of the farm on screen
    F(c, px, INK, 'center'); var w = c.measureText(msg).width + px * 1.3; if (w > x1 - x0) { px *= (x1 - x0) / w; w = x1 - x0; }
    var y = at.y - 126 - (at.stack ? at.stack.length * 18 : 0), x = Math.max(x0 + w / 2, Math.min(x1 - w / 2, at.x)); if (y < 60 || y - px < y0) y = at.y + 60; y = Math.max(y0 + px, Math.min(y1 - px, y)); this.bubble = { l: o0[0] + (x - w / 2) * S, r: o0[0] + (x + w / 2) * S, t: o0[1] + (y - px * 0.85) * S, b: o0[1] + (y + px * 0.85) * S, s: msg, px: px * S }; rr(c, x - w / 2, y - px * 0.85 + 5, w, px * 1.7, px * 0.7); c.fillStyle = INK; c.fill(); rr(c, x - w / 2, y - px * 0.85, w, px * 1.7, px * 0.7); c.fillStyle = '#fffaf0'; c.fill(); A.ink(c, 3.5); F(c, px, INK, 'center'); c.fillText(msg, x, y + 1); }
};

function chip(c, x, y, w, h, col, r) { r = r || h / 2; rr(c, x, y + Math.max(3, Math.min(5, h * 0.09)), w, h, r); c.fillStyle = INK; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); rr(c, x, y, w, h, r); c.fillStyle = col || '#fffaf0'; c.fill(); c.stroke(); if (h > 24) { rr(c, x + 3, y + 2.5, w - 6, h * 0.34, Math.min(r - 2, h * 0.17)); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); } }
function fit(c, s, x, y, px, max, col, al) { F(c, px, col, al); var w = c.measureText(s).width; if (w > max) F(c, Math.max(9, px * max / w), col, al); c.fillText(s, x, y); }
var TILE = { crew: '#e4d6fb', basket: '#ffdfae', speed: '#ffc9bd', value: '#fff0a8', day: '#cfeaff', reach: '#d3f3e4' };

V.hud = function (c, L, dt) {
  var g = this.g, s = g.s, u = L.u, w = L.w, h = L.h, i, self = this, t = this.t, slide = -(1 - back(this.hudIn)) * 130 * u, live = this.hudIn > 0.6; for (var fk in this.flash) this.flash[fk] = Math.max(0, this.flash[fk] - dt * 2.6);
  this.disp += (s.coins - this.disp) * Math.min(1, dt * 8); if (Math.abs(s.coins - this.disp) < 0.6) this.disp = s.coins; var m = 8 * u;
  // corner buttons stay, even on the title
  var bs = 38 * u, X = w - m - bs; chip(c, X, m, bs, bs, '#ffd9a8', 12 * u); A.icon(c, 'menu', X + bs / 2, m + bs / 2, 26 * u); this.hit(X - 4, 0, bs + 12, bs + 14, 'menu'); if (this.newHat) { var np = 1 + Math.sin(t * 6) * 0.15; el(c, X + bs - 3, m + 4, 7 * u * np, 7 * u * np, '#ef4f6b'); A.ink(c, 2.4); }
  X -= bs + 7 * u; chip(c, X, m, bs, bs, '#fffaf0', 12 * u); A.icon(c, s.sfx ? 'sound' : 'mute', X + bs / 2, m + bs / 2, 22 * u); this.hit(X - 3, 0, bs + 6, bs + 14, 'sound');
  if (this.ads && !this.panel && live) { var bon = g.boost > 0; X -= 104 * u; chip(c, X, m, 98 * u, bs, bon ? '#ffd447' : '#c9f0a4', 11 * u); fit(c, bon ? 'x2  ' + Math.ceil(g.boost) + 's' : '▶ x2 coins', X + 49 * u, m + bs / 2, 14 * u, 88 * u, INK, 'center'); if (!bon) this.hit(X, 0, 98 * u, bs + 12, 'boost'); }
  c.save(); c.translate(0, slide);
  // money
  var ps = g.perSec(true), cs = fmt(this.disp); F(c, 25 * u); var cw = Math.max(98 * u, c.measureText(cs).width + 56 * u), cp = this.coinP; chip(c, m, m, cw, 38 * u, cp > 0.3 ? '#fff3c4' : '#fffaf0'); A.coin(c, m + 20 * u, m + 19 * u, (13 + cp * 4) * u); F(c, (25 + cp * 2) * u, INK); c.fillText(cs, m + 39 * u, m + 20 * u);
  if (ps > 0) otext(c, '+' + fmt(ps) + '/s', m + cw + 7 * u, m + 20 * u, 15 * u, '#fff', 'left', 3.6 * u);
  // the day, as a sun crossing the bar
  var T = g.dayLen(), k = g.mode === 'rewind' ? g.t / T * (g.rw / g.rwT) : g.t / T, bw = L.port ? w - 16 * u : Math.min(300 * u, w * 0.3), bx = L.port ? 8 * u : (w - L.right) / 2 - bw / 2 + 20 * u, by = L.port ? 54 * u : 13 * u, bh = 24 * u, late = g.mode === 'day' && T - g.t < 3, jig = late ? Math.sin(t * 40) * this.tickT * 3 : 0;
  c.save(); c.translate(jig, 0); chip(c, bx, by, bw, bh, '#4a3a72'); c.save(); rr(c, bx + 2, by + 2, bw - 4, bh - 4, bh / 2); c.clip(); var gr = c.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, '#9fe0f0'); gr.addColorStop(0.45, '#ffe184'); gr.addColorStop(0.8, '#ff9d4d'); gr.addColorStop(1, '#e8506a'); c.fillStyle = gr; c.fillRect(bx, by, bw * k, bh); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(bx, by, bw * k, bh * 0.4); for (i = 0; i < 8; i++) el(c, bx + bw * (0.12 + i * 0.12), by + bh * (0.3 + 0.4 * hash(i)), 1.4 * u, 1.4 * u, 'rgba(255,255,255,' + (k > 0.12 + i * 0.12 ? 0 : 0.6) + ')'); c.restore();
  var sx = bx + 12 * u + (bw - 24 * u) * k, sy = by + bh / 2, sr = 12.5 * u * (1 + this.tickT * 0.25); c.save(); c.translate(sx, sy); c.rotate(t * 0.8); c.beginPath(); for (i = 0; i < 20; i++) { var ra = i * TAU / 20, rq = i % 2 ? sr * 1.02 : sr * 1.42; c.lineTo(Math.cos(ra) * rq, Math.sin(ra) * rq); } c.closePath(); c.fillStyle = late ? '#ff7a4a' : '#ffb02e'; c.fill(); A.ink(c, 2.4); el(c, 0, 0, sr * 0.86, sr * 0.86, '#ffe064'); c.restore();
  otext(c, 'Day ' + s.day, bx + bw / 2, by + bh / 2 + 0.5, 16 * u, '#fff', 'center', 4 * u); c.restore();
  // goal
  var G = C.GOALS[s.goal], gx = m, gy = L.port ? 86 * u : m + 48 * u; if (G) { var val = Math.min(G.n, g.goalVal(G.k)), part = G.n > 1 && G.k !== 'farms', txt = G.t + (part ? '  ' + fmt(val) + '/' + fmt(G.n) : ''), gm = (L.port ? w - 16 * u - (Math.min(C.FARMS.length, s.open + 1) * 39 * u) : w * 0.42) - (G.hat ? 74 : 50) * u, gp = 15 * u; F(c, gp); var tw0 = c.measureText(txt).width; if (tw0 > gm) { gp = Math.max(9, gp * gm / tw0); F(c, gp); tw0 = c.measureText(txt).width; } var gw = tw0 + (G.hat ? 62 : 42) * u, ex = (this.flash.goal || 0), gh = 29 * u; c.save(); c.translate(0, -Math.sin(ex * Math.PI) * 8); chip(c, gx, gy, gw, gh, ex > 0.2 ? '#ffe184' : '#fffaf0'); if (part) { c.save(); rr(c, gx + 1.5, gy + 1.5, gw - 3, gh - 3, gh / 2); c.clip(); c.fillStyle = 'rgba(150,210,90,.5)'; c.fillRect(gx, gy, gw * val / G.n, gh); c.restore(); }
    el(c, gx + 16 * u, gy + gh / 2, 8 * u, 8 * u, '#ff6f52'); A.ink(c, 2); el(c, gx + 16 * u, gy + gh / 2, 3.4 * u, 3.4 * u, '#fffaf0'); F(c, gp, INK); c.fillText(txt, gx + 30 * u, gy + gh / 2 + 1); if (G.hat) { c.save(); c.translate(gx + gw - 17 * u, gy + gh / 2 + 23 * u); c.scale(0.7 * u, 0.7 * u); A.hat(c, G.hat, t); c.restore(); } c.restore(); }
  c.restore();
  // farms
  var n = Math.min(C.FARMS.length, s.open + 1), ts = L.port ? 34 * u : Math.min(48 * u, (L.rh - 10) / n - 7 * u), next = C.FARMS[s.open], ti = back(this.tabIn);
  if (this.tabIn > 0) for (i = 0; i < n; i++) { var fx = (L.port ? w - m - (n - i) * (ts + 5 * u) : w - m - ts) + (1 - ti) * 90 * u, fy = L.port ? 84 * u : L.top + 12 * u + i * (ts + 8 * u), lock = i >= s.open, can = lock && s.coins >= next.cost, cur = i === s.farm; if (can) { fy += Math.sin(t * 6) * 3; c.save(); c.translate(fx + ts / 2, fy + ts / 2); c.rotate(t); c.fillStyle = 'rgba(255,226,120,.75)'; for (var y = 0; y < 8; y++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(0, 0); c.lineTo(-6 * u, -ts * 0.95); c.lineTo(6 * u, -ts * 0.95); c.fill(); } c.restore(); }
    chip(c, fx, fy, ts, ts, lock ? (can ? '#ffd447' : '#a9a0b8') : A.LOOK[i].g, 12 * u); if (lock && !can) { c.save(); rr(c, fx + 1.5, fy + 1.5, ts - 3, ts - 3, 11 * u); c.clip(); var pr = Math.min(1, s.coins / next.cost); c.fillStyle = 'rgba(255,212,71,.8)'; c.fillRect(fx, fy + ts * (1 - pr), ts, ts * pr); c.restore(); }
    if (cur) { c.lineWidth = 4 * u; c.strokeStyle = '#fff'; rr(c, fx - 2, fy - 2, ts + 4, ts + 4, 13 * u); c.stroke(); }
    if (lock && !can) c.globalAlpha = 0.6; A.fruit(c, C.FARMS[i].kind, fx + ts / 2, fy + ts * 0.46, ts * 0.29); c.globalAlpha = 1;
    if (lock) otext(c, fmt(next.cost), fx + ts / 2, fy + ts - 3 * u, 13 * u, can ? '#fff' : '#f4eef8', 'center', 3.4 * u); if (this.tabIn > 0.6) this.hit(fx - 3, fy - 3, ts + 6, ts + 7, lock ? 'open' : 'farm', i); }
  // upgrades
  var N = C.UPS.length, per = L.port ? 3 : 6, gap = 7 * u, uw = L.port ? (w - 16 * u - gap * 2) / 3 : Math.min(176 * u, (w - 16 * u - gap * 5) / 6), tw = uw * per + gap * (per - 1), ux = (w - tw) / 2, uh = L.up - 8 * u, slim = uh < 52 * u;
  if (this.barIn > 0) for (i = 0; i < N; i++) { var U = C.UPS[i], lv = s.up[U.id], cost = g.cost(i), ok = s.coins >= cost, mx = cost === Infinity, fl = this.flash['u' + i] || 0, x = ux + (i % per) * (uw + gap), yy = h - L.bot + 4 * u + Math.floor(i / per) * (L.up + gap * 0.6) + (1 - back(Math.min(1, this.barIn * 1.7 - (i % per) * 0.1))) * 180 * u - Math.sin(fl * Math.PI) * 9 * u, il = Math.min(uh - 14 * u, L.port ? 34 * u : 44 * u);
    chip(c, x, yy, uw, uh, mx ? '#e6e0ec' : ok ? '#d6f5b0' : '#f3ece2', 14 * u); if (!ok && !mx) { c.save(); rr(c, x + 1.5, yy + 1.5, uw - 3, uh - 3, 13 * u); c.clip(); c.fillStyle = '#ffe7a6'; c.fillRect(x, yy + uh - 5 * u, uw * Math.min(1, s.coins / cost), 5 * u); c.restore(); }
    if (ok && !mx) { var sk = (t * 0.45 + i * 0.16) % 1.6; if (sk < 0.5) { c.save(); rr(c, x + 1.5, yy + 1.5, uw - 3, uh - 3, 13 * u); c.clip(); c.fillStyle = 'rgba(255,255,255,.45)'; var qx = x - 30 * u + (uw + 60 * u) * sk * 2; A.poly(c, [qx, yy + uh, qx + 18 * u, yy + uh, qx + 38 * u, yy, qx + 20 * u, yy], 'rgba(255,255,255,.45)'); c.restore(); } }
    rr(c, x + 7 * u, yy + (uh - il) / 2, il, il, 10 * u); c.fillStyle = TILE[U.id]; c.fill(); A.ink(c, 2.2); c.globalAlpha = ok || mx ? 1 : 0.75; A.icon(c, U.id, x + 7 * u + il / 2, yy + uh / 2, il * (0.72 + fl * 0.25)); c.globalAlpha = 1;
    var tx = x + il + 13 * u, mw = uw - il - 19 * u; fit(c, U.name, tx, yy + uh * 0.22, (slim ? 14 : 16) * u, mw, INK); fit(c, mx ? U.desc(lv) : U.desc(lv + 1), tx, yy + uh * 0.49, (slim ? 11.5 : 13) * u, mw, '#6b5872');
    if (mx) fit(c, 'Max', tx, yy + uh * 0.77, 14 * u, mw, INK); else { var ph = (slim ? 13.5 : 17) * u, cst = fmt(cost); F(c, (slim ? 12.5 : 14.5) * u); var pw0 = Math.min(mw, c.measureText(cst).width + 27 * u), pyy = yy + uh * 0.77 - ph / 2; rr(c, tx - 2 * u, pyy, pw0, ph, ph / 2); c.fillStyle = ok ? '#4e9f3d' : '#cbbfc9'; c.fill(); A.coin(c, tx + 7 * u, pyy + ph / 2, ph * 0.36); fit(c, cst, tx + 16 * u, pyy + ph / 2 + 0.5, (slim ? 12.5 : 14.5) * u, pw0 - 22 * u, ok ? '#fff' : '#5d4b60'); }
    if (lv > 0 && !slim && !mx && !L.port) { F(c, 11 * u, '#8a7690', 'right'); c.fillText('Lv ' + lv, x + uw - 8 * u, yy + uh * 0.78); }
    if (fl) { c.globalAlpha = fl * 0.8; rr(c, x, yy, uw, uh, 14 * u); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1; } if (this.barIn > 0.5) this.hit(x, yy - 2, uw, uh + 4, 'buy', i); }
  // short messages
  for (i = this.toasts.length - 1; i >= 0; i--) { var o = this.toasts[i]; o.t -= dt; o.a += dt; if (o.t <= 0) { this.toasts.splice(i, 1); continue; } }
  for (i = 0; i < this.toasts.length; i++) { o = this.toasts[i]; c.globalAlpha = Math.min(1, o.t * 2); F(c, 17 * u); var W2 = Math.min(w - 16, c.measureText(o.s).width + 34 * u), ty = h - L.bot - 40 * u - (this.toasts.length - 1 - i) * 38 * u, z = back(o.a * 4); c.save(); c.translate(w / 2, ty + 16 * u); c.scale(z, z); chip(c, -W2 / 2, -16 * u, W2, 32 * u, o.col || '#fffaf0'); fit(c, o.s, 0, 1, 17 * u, W2 - 24 * u, INK, 'center'); c.restore(); c.globalAlpha = 1; }
  if (this.big) { var B = this.big; B.t -= dt; if (B.t <= 0) this.big = null; else { var bz = back((B.m - B.t) * 3); c.globalAlpha = Math.min(1, B.t * 2); var bY = L.ry + L.rh * 0.2, p1 = Math.min(54 * u, w / 10.5); c.fillStyle = 'rgba(42,22,70,.5)'; c.fillRect(0, bY - p1 * 0.78, w, p1 * 2.35 * Math.min(1, bz)); c.save(); c.translate((w - L.right) / 2, bY); c.scale(bz, bz); otext(c, B.a, 0, 0, p1, '#fff', 'center'); F(c, p1 * 0.48); var fw = c.measureText(B.b).width, p2 = Math.min(p1 * 0.48, p1 * 0.48 * (w - 24) / fw); otext(c, B.b, 0, p1 * 0.95, p2, '#ffe184', 'center'); c.restore(); c.globalAlpha = 1; } }
  if (this.joy) { c.globalAlpha = 0.3; el(c, this.joy.x, this.joy.y, 48, 48, '#fff'); c.globalAlpha = 0.6; c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.globalAlpha = 0.85; el(c, this.joy.x + this.joy.dx * 34, this.joy.y + this.joy.dy * 34, 21, 21, '#fff'); c.stroke(); c.globalAlpha = 1; }
};

function btn(v, c, x, y, w, h, s, col, id, arg, px) { chip(c, x, y, w, h, col, Math.min(15, h / 3)); fit(c, s, x + w / 2, y + h / 2 + 1, px || h * 0.42, w - 14, INK, 'center'); v.hit(x, y, w, h + 3, id, arg); }
V.finale = function (c, L, dt) { // the harvest festival: every one of you, dancing
  var g = this.g, s = g.s, u = L.u, w = L.w, h = L.h, P = this.panel, t = P.t = (P.t || 0) + dt, i, k, gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b1550'); gr.addColorStop(0.6, '#6a3a8e'); gr.addColorStop(1, '#f08a5c'); c.globalAlpha = Math.min(1, t * 2); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.globalAlpha = 1; this.hits = []; this.hit(0, 0, w, h, 'none');
  for (i = 0; i < 40; i++) { c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i)); el(c, hash(i) * w, hash(i + 60) * h * 0.6, 1.5, 1.5, '#fff'); } c.globalAlpha = 1;
  for (i = 0; i < 7; i++) { k = t * 0.55 + i * 0.37; var n = Math.floor(k), q = k - n, fx = w * (0.1 + 0.8 * hash(n * 7 + i)), fy = h * (0.12 + 0.3 * hash(n * 5 + i * 3)), col = CONF[(n + i) % 6]; if (t < 0.5) continue; if (q < 0.25) { c.globalAlpha = 0.8; el(c, fx, h - (h - fy) * q * 4, 2.5 * u, 6 * u, '#ffe184'); } else { var e = (q - 0.25) / 0.75; c.globalAlpha = 1 - e; for (var j = 0; j < 22; j++) { var a = j * TAU / 22, R = (j % 2 ? 0.7 : 1) * 105 * u * (1 - Math.pow(1 - e, 3)); el(c, fx + Math.cos(a) * R, fy + Math.sin(a) * R + e * e * 34 * u, 4 * u * (1 - e) + 1, 4 * u * (1 - e) + 1, j % 3 ? col : '#fff'); } } } c.globalAlpha = 1;
  var gy = h * (L.port ? 0.7 : 0.72); el(c, w / 2, gy + h * 0.6, Math.max(w * 0.9, h * 0.9), h * 0.64, '#3d6b4a'); el(c, w / 2, gy + h * 0.612, Math.max(w * 0.9, h * 0.9), h * 0.64, '#4f8656');
  var N = L.port ? 7 : 13, crew = s.crews[s.farm], bz = Math.min(1.9 * u, w / N / 46); for (i = 0; i < N; i++) { var mid = i === (N - 1) / 2, x = w / 2 + (i - (N - 1) / 2) * w / (N + 0.6), y = gy + Math.pow((i - (N - 1) / 2) / N, 2) * h * 0.13; c.save(); c.translate(x, y); c.scale(bz, bz); A.bean(c, { x: 0, y: 0, walk: 0, mv: 0, face: Math.sin(t * 3 + i) > 0 ? 1 : -1, stun: 0, cheer: (t * 0.9 + i * 0.13) % 0.62 + 0.01 }, mid ? '#ff6b4a' : A.hue(crew[i] ? crew[i].d : i), { hat: mid ? s.hat : s.hats[i % s.hats.length], me: mid, t: t }); c.restore(); }
  var p = Math.min(58 * u, w / 9.5), z = back(t * 1.8 - 0.4), ty = h * (L.port ? 0.13 : 0.14); if (z > 0) { c.save(); c.translate(w / 2, ty); c.scale(z, z); otext(c, 'Harvest festival!', 0, 0, p, '#ffe184', 'center'); c.restore(); } otext(c, 'You did it, all by yourselves.', w / 2, ty + p * 1.02, p * 0.42, '#fff', 'center');
  var St = [['Days worked', s.stat.days || 0], ['Giants lifted', s.stat.giant || 0], ['Fruit you carried', s.stat.deliver || 0], ['Coins earned', s.total]], cw = Math.min(170 * u, (w - 40 * u) / (L.port ? 2 : 4)), cols = L.port ? 2 : 4, ch = 54 * u; St.forEach(function (q, n) { var k = back(t * 2 - 1.2 - n * 0.3); if (k <= 0) return; var X = w / 2 + (n % cols - (cols - 1) / 2) * (cw + 8 * u), Y = ty + p * 1.75 + Math.floor(n / cols) * (ch + 10 * u) + ch / 2; c.save(); c.translate(X, Y); c.scale(k, k); chip(c, -cw / 2, -ch / 2, cw, ch, '#fffaf0', 14 * u); fit(c, fmt(q[1] * Math.min(1, Math.max(0, t - 0.8 - n * 0.15))), 0, -7 * u, 24 * u, cw - 12, INK, 'center'); fit(c, q[0], 0, 15 * u, 13 * u, cw - 12, '#6b5872', 'center'); c.restore(); });
  if (t > 1.6) { var sn = g.seedsNow(), bw = Math.min(230 * u, w / 2 - 16 * u), by = h - 62 * u; if (sn > 0) { btn(this, c, w / 2 - bw - 5 * u, by, bw, 46 * u, 'Keep farming', '#fffaf0', 'close', 0, 19 * u); btn(this, c, w / 2 + 5 * u, by, bw, 46 * u, 'New season', '#ffd447', 'askseason', 0, 19 * u); } else btn(this, c, w / 2 - bw / 2, by, bw, 46 * u, 'Keep farming', '#ffd447', 'close', 0, 19 * u); }
};
V.drawPanel = function (c, L, dt) {
  var g = this.g, s = g.s, u = L.u, w = L.w, h = L.h, P = this.panel, i; if (P.kind === 'fin') return this.finale(c, L, dt); P.a = Math.min(1, (P.a || 0) + dt * 5); this.hits = []; c.fillStyle = 'rgba(40,20,66,' + 0.6 * P.a + ')'; c.fillRect(0, 0, w, h); this.hit(0, 0, w, h, P.kind === 'back' ? 'none' : 'close'); var z = 0.86 + 0.14 * back(P.a); c.save(); c.translate(w / 2, h / 2); c.scale(z, z); c.translate(-w / 2, -h / 2);
  var pw = Math.min(w - 20, 480 * u), ph = P.kind === 'menu' ? Math.min(h - 16, 384 * u) : 230 * u, x = (w - pw) / 2, y = (h - ph) / 2; rr(c, x, y + 6, pw, ph, 24 * u); c.fillStyle = INK; c.fill(); rr(c, x, y, pw, ph, 24 * u); c.fillStyle = '#fffaf0'; c.fill(); A.ink(c, 3.5); this.hit(x, y, pw, ph, 'none'); function head(H) { c.save(); rr(c, x + 1.8, y + 1.8, pw - 3.6, ph - 3.6, 22 * u); c.clip(); c.fillStyle = '#ffd98a'; c.fillRect(x, y, pw, H); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, pw, H * 0.4); c.restore(); }
  if (P.kind === 'back') {
    head(48 * u); fit(c, P.title, w / 2, y + 26 * u, 24 * u, pw - 30, INK, 'center'); for (i = 0; i < 5; i++) A.bean(c, { x: w / 2 + (i - 2) * 46 * u, y: y + 100 * u, walk: 0, mv: 0, face: 1, cheer: 0 }, A.hue(i + 3), { s: 0.82 * u, hat: s.hats[i % s.hats.length], t: this.t }); fit(c, P.line, w / 2, y + 120 * u, 15 * u, pw - 30, '#6b5872', 'center'); F(c, 34 * u); var vw = c.measureText(fmt(P.v)).width; A.coin(c, w / 2 - vw / 2 - 6 * u, y + 148 * u, 15 * u); F(c, 34 * u, INK); c.fillText(fmt(P.v), w / 2 - vw / 2 + 16 * u, y + 149 * u);
    if (this.ads) { btn(this, c, x + 18 * u, y + ph - 58 * u, pw / 2 - 26 * u, 44 * u, 'Take it', '#c9f0a4', 'collect', 1); btn(this, c, x + pw / 2 + 8 * u, y + ph - 58 * u, pw / 2 - 26 * u, 44 * u, '▶ Take double', '#ffd447', 'collect', 2); } else btn(this, c, w / 2 - 90 * u, y + ph - 58 * u, 180 * u, 44 * u, 'Take it', '#c9f0a4', 'collect', 1);
  } else if (P.kind === 'season') {
    head(52 * u); fit(c, 'Start a new season?', w / 2, y + 28 * u, 25 * u, pw - 30, INK, 'center'); fit(c, 'Farms, coins and crew start again. Hats and goals stay.', w / 2, y + 80 * u, 16 * u, pw - 30, '#6b5872', 'center'); fit(c, 'You keep ' + g.seedsNow() + ' new seeds: +' + g.seedsNow() * 25 + '% on everything, for good.', w / 2, y + 110 * u, 16 * u, pw - 30, INK, 'center'); A.icon(c, 'seed', w / 2, y + 142 * u, 28 * u);
    btn(this, c, x + 18 * u, y + ph - 60 * u, pw / 2 - 26 * u, 44 * u, 'Not yet', '#efe7dc', 'close'); btn(this, c, x + pw / 2 + 8 * u, y + ph - 60 * u, pw / 2 - 26 * u, 44 * u, 'New season', '#ffd447', 'season');
  } else {
    head(54 * u); F(c, 26 * u, INK); c.fillText('Yesterday Crew', x + 20 * u, y + 29 * u); chip(c, x + pw - 47 * u, y + 10 * u, 34 * u, 34 * u, '#ff9a86', 10 * u); A.icon(c, 'x', x + pw - 30 * u, y + 27 * u, 22 * u); this.hit(x + pw - 52 * u, y + 6 * u, 48 * u, 46 * u, 'close');
    fit(c, 'Hats  ' + s.hats.length + '/' + A.HATS.length + '.  Finish goals to find more.', x + 20 * u, y + 72 * u, 15 * u, pw - 40 * u, '#6b5872');
    var per = 6, cs = Math.min((pw - 40 * u - 5 * 8 * u) / per, 60 * u), gx = x + (pw - per * cs - 5 * 8 * u) / 2; for (i = 0; i < A.HATS.length; i++) { var have = s.hats.indexOf(i) >= 0, X = gx + (i % per) * (cs + 8 * u), Y = y + 88 * u + Math.floor(i / per) * (cs + 9 * u); chip(c, X, Y, cs, cs, s.hat === i ? '#ffd447' : have ? '#e2f5cc' : '#e2dbe6', 12 * u); if (have) { A.bean(c, { x: X + cs / 2, y: Y + cs * 0.86, walk: 0, mv: 0, face: 1 }, '#ff6b4a', { s: cs / 76, hat: i, t: this.t }); this.hit(X, Y, cs, cs, 'hat', i); } else A.icon(c, 'lock', X + cs / 2, Y + cs / 2, cs * 0.5); }
    var by = y + 88 * u + 2 * (cs + 9 * u) + 10 * u, hw = (pw - 48 * u) / 2; btn(this, c, x + 20 * u, by, hw, 38 * u, 'Sound: ' + (s.sfx ? 'on' : 'off'), s.sfx ? '#d6f5b0' : '#efe7dc', 'sound'); btn(this, c, x + 28 * u + hw, by, hw, 38 * u, 'Music: ' + (s.music ? 'on' : 'off'), s.music ? '#d6f5b0' : '#efe7dc', 'music');
    var sn = g.seedsNow(), open = s.open >= 5 || s.seasons > 0; if (open && sn > 0) btn(this, c, x + 20 * u, by + 50 * u, pw - 40 * u, 42 * u, 'New season: +' + sn + ' seeds', '#ffd447', 'askseason'); else { rr(c, x + 20 * u, by + 50 * u, pw - 40 * u, 40 * u, 14 * u); c.fillStyle = '#ece5ee'; c.fill(); fit(c, open ? 'New season opens as you earn more' : 'Something opens after Night Grove', x + pw / 2, by + 70.5 * u, 15.5 * u, pw - 70 * u, '#6b5872', 'center'); }
    fit(c, s.seeds ? 'Seeds: ' + s.seeds + '  (+' + s.seeds * 25 + '% on everything)' : 'Your crew keeps working for 8 hours after you close the game.', x + pw / 2, by + 108 * u, 14 * u, pw - 30, '#6b5872', 'center');
  } c.restore();
};
root.YV = { View: View, fmt: fmt };
})(typeof window !== 'undefined' ? window : globalThis);
