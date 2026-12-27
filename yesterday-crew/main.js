/* Page glue: size, input, saving, the clock. */
(function () {
'use strict';
var cv = document.getElementById('c'), c = cv.getContext('2d'), W = 0, H = 0, D = 1, keys = {}, g, v, au = new YS.Audio(), acc = 0, last = 0, hidden = false, hold = false, live = false, ptr = null, saveT = 0, cap = 2, slow = 0, seen = 0, easy = 0, back = 0;
function mk(w, h) { var x = document.createElement('canvas'); x.width = w; x.height = h; return x; }
function size() { W = Math.max(280, window.innerWidth || 800); H = Math.max(200, window.innerHeight || 450); D = Math.min(cap, window.devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); if (v) v.dpr = D; }
function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function good(s) { return s && s.ver === 1 && Array.isArray(s.crews) && s.crews.length === YC.FARMS.length && isFinite(s.coins) && s.up && s.farm < YC.FARMS.length ? Object.assign(YC.newSave(), s) : null; }
function save() { if (!g) return; g.s.seen = Date.now(); YP.save(g.s); }
function sound() { au.sfx = !!g.s.sfx; au.music = !!g.s.music; au.hush = YP.mute || hidden || hold; au.levels(); }
function state() { var on = !!g && !v.panel && !hold; if (on !== live) { live = on; if (on) YP.start(); else YP.stop(); } }

function begin() {
  var s = good(YP.load()), fresh = !s; g = new YC.Game(s || YC.newSave(), (Date.now() & 0xfffffff) | 1); v = new YV.View(g, mk); v.ads = YP.ads; v.dpr = D; v.dayKey = today(); v.snd = function (e) { au.play(e); }; s = g.s; YP.onMute = function () { v.ads = YP.ads; sound(); };
  var sec = s.seen ? (Date.now() - s.seen) / 1000 : 0, off = sec > 120 ? g.away(sec) : 0, gift = 0, t = today();
  if (!fresh && s.gift !== t) { var y = new Date(Date.now() - 864e5), ys = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate(); s.streak = s.gift === ys ? s.streak + 1 : 1; gift = Math.max(20, g.perSec(true) * 240 * Math.min(7, s.streak)); } s.gift = t;
  if (off + gift >= 1 && !fresh) v.panel = { kind: 'back', title: 'Your yesterdays kept working', line: (sec > 5400 ? Math.round(sec / 3600) + ' hours away' : Math.max(1, Math.round(sec / 60)) + ' minutes away') + (gift ? '  +  day ' + s.streak + ' gift' : ''), v: off + gift };
  sound(); size(); requestAnimationFrame(frame);
}
function dir() {
  var x = 0, y = 0; if (keys.KeyA || keys.ArrowLeft) x--; if (keys.KeyD || keys.ArrowRight) x++; if (keys.KeyW || keys.ArrowUp) y--; if (keys.KeyS || keys.ArrowDown) y++;
  if (x || y) { var l = Math.hypot(x, y); return { x: x / l, y: y / l }; }
  if (ptr && ptr.move) { if (ptr.touch) return { x: v.joy.dx, y: v.joy.dy }; if (v.toScreen) { var p = v.toScreen(g.me.x, g.me.y - 16), dx = ptr.x - p[0], dy = ptr.y - p[1], d = Math.hypot(dx, dy); if (d > 10) return { x: dx / d, y: dy / d }; } }
  return { x: 0, y: 0 };
}
function frame(now) {
  requestAnimationFrame(frame); var dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; if (hidden) return; pace(dt);
  if (!v.panel && !hold) { acc += dt * waiting(dt); while (acc >= YC.DT) { acc -= YC.DT; g.step(dir()); if (g.mode !== 'rewind' && g.n % 15 === 0) g.checkGoal(); } events(); }
  if ((saveT += dt) > 10) { saveT = 0; save(); }
  state(); au.farm = g.fi; au.crew = g.bodies.length - 1; au.rush = g.mode === 'day' && g.dayLen() - g.t < 3; au.tick(); c.setTransform(D, 0, 0, D, 0, 0); v.draw(c, W, H, dt);
}
/* Holding a button until sunset is a plan, not a pastime: stand still on one and the rest of the day hurries by. */
var stillT = 0, ff = 1;
function waiting(dt) {
  var d = dir(), m = g.me, on = g.mode === 'day' && !d.x && !d.y && !m.gone && !m.stack.length && (near(g.btn, 46) || near(g.lamps, 46) || near(g.giants, 90)); stillT = on ? stillT + dt : 0;
  function near(a, r) { return a.some(function (q) { return q.on !== false && Math.hypot(q.x - m.x, q.y - m.y) < r; }); }
  ff += ((stillT > 1.6 ? 3.2 : 1) - ff) * Math.min(1, dt * (on ? 4 : 14)); if (!on && ff < 1.1) ff = 1; v.ff = ff; return ff;
}
function pace(dt) { // on a slow machine, draw fewer pixels so that it stays smooth
  if (dt > 1.5) return; seen++; slow += dt; if (seen < 90 && (slow < 2.2 || seen < 6)) return; var ms = slow / seen * 1000; seen = slow = 0; if (ms > 21 && D > 0.75) { cap = Math.max(0.75, D * (ms > 45 ? 0.6 : 0.8)); easy = 0; size(); } else if (ms < 17.6 && cap < 2 && D < (window.devicePixelRatio || 1) && back < 3) { if (++easy > 5) { easy = 0; back++; cap = Math.min(2, D * 1.25); size(); } } else easy = 0; }
function events() {
  var q = g.ev; g.ev = []; for (var i = 0; i < q.length; i++) { var e = q[i]; v.on(e); au.play(e); if (e.e === 'rewind') { save(); if (g.s.won[0]) rest(); } else if (e.e === 'open' || e.e === 'season') { YP.happy(); save(); } else if (e.e === 'goal' && e.hat) v.newHat = true; else if (e.e === 'win') { YP.happy(); save(); } }
}
function leave(stay) { var d = g.daily; v.panel = null; v.win = null; g.next(stay); if (stay || d) v.enter(); save(); }
function rest() { YP.ad('midgame', pause, resume); } // only ever while the day is rewinding
function pause() { hold = true; sound(); } function resume() { hold = false; sound(); }
function press(x, y) {
  var h = v.find(x, y); if (!h) return false; var s = g.s, id = h.id;
  if (id === 'buy') { if (!g.buy(h.arg)) au.play({ e: 'no' }); }
  else if (id === 'farm') { if (g.mode === 'won') {} else if (h.arg === s.farm) { if (s.won[s.farm] && !g.live()) v.panel = { kind: 'again' }; } else { g.go(h.arg); v.enter(); au.play({ e: 'whoosh' }); } }
  else if (id === 'open') { au.play({ e: 'no' }); v.toast('Feed ' + YC.FARMS[g.s.open - 1].who + ' first'); }
  else if (id === 'next' || id === 'stay') leave(id === 'stay');
  else if (id === 'again') { v.panel = null; v.win = null; g.redo(); v.enter(); au.play({ e: 'whoosh' }); save(); }
  else if (id === 'daily') { v.dayKey = today(); v.panel = { kind: 'daily' }; } else if (id === 'startdaily') { v.panel = null; g.startDaily(v.dayKey); v.enter(); v.big = { a: YC.TWIST[s.dl.tw].t, b: YC.TWIST[s.dl.tw].d, t: 3.4, m: 3.4 }; au.play({ e: 'open' }); save(); }
  else if (id === 'leavedaily') { if (g.mode !== 'won') { g.leaveDaily(); v.enter(); au.play({ e: 'whoosh' }); save(); } }
  else if (id === 'sound') { s.sfx = s.sfx ? 0 : 1; if (!v.panel) s.music = s.sfx; sound(); save(); } else if (id === 'music') { s.music = s.music ? 0 : 1; sound(); save(); }
  else if (id === 'menu') { v.panel = { kind: 'menu' }; v.newHat = false; } else if (id === 'close') { v.panel = null; if (g.mode === 'won') leave(true); } else if (id === 'hat') { s.hat = h.arg; save(); }
  else if (id === 'askseason') v.panel = { kind: 'season' }; else if (id === 'season') { v.panel = null; g.season(); }
  else if (id === 'boost') YP.ad('rewarded', pause, function (ok) { resume(); if (ok) g.boost = 180; else v.toast('No video right now. Try again soon.'); });
  else if (id === 'collect') { var val = v.panel.v, take = function (k) { g.gain(val * k); v.panel = null; au.play({ e: 'gold' }); save(); }; if (h.arg === 2) YP.ad('rewarded', pause, function (ok) { resume(); take(ok ? 2 : 1); }); else take(1); }
  events(); return true;
}
cv.addEventListener('pointerdown', function (e) { if (!g) return; e.preventDefault(); au.wake(); var t = e.pointerType === 'touch'; if (t) v.touch = true; if (press(e.clientX, e.clientY) || ptr) return; ptr = { id: e.pointerId, touch: t, x: e.clientX, y: e.clientY, move: !v.panel }; if (t) v.joy = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; if (cv.setPointerCapture) try { cv.setPointerCapture(e.pointerId); } catch (z) {} });
cv.addEventListener('pointermove', function (e) { if (!ptr || e.pointerId !== ptr.id) { if (g && e.pointerType === 'mouse') cv.style.cursor = v.find(e.clientX, e.clientY) ? 'pointer' : 'default'; return; } ptr.x = e.clientX; ptr.y = e.clientY; if (v.joy) { var j = v.joy, dx = e.clientX - j.x, dy = e.clientY - j.y, d = Math.hypot(dx, dy); if (d > 60) { j.x += dx * (1 - 60 / d); j.y += dy * (1 - 60 / d); } var m = d < 8 ? 0 : Math.min(1, d / 40) / (d || 1); j.dx = dx * m; j.dy = dy * m; } });
function up(e) { au.wake(); if (ptr && e.pointerId === ptr.id) { ptr = null; if (v) v.joy = null; } } cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
window.addEventListener('keydown', function (e) { if (!g || e.ctrlKey || e.metaKey || e.altKey) return; au.wake(); keys[e.code] = true; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.repeat) return; var n = /^(?:Digit|Numpad)([1-6])$/.exec(e.code); if (n && !v.panel) { if (!g.buy(+n[1] - 1)) au.play({ e: 'no' }); } else if (e.code === 'KeyM') { g.s.sfx = g.s.music = g.s.sfx ? 0 : 1; sound(); } else if (e.code === 'Enter' && v.panel) { if (v.panel.kind === 'back') { v.hits.some(function (h) { return h.id === 'collect' && h.arg === 1 && press(h.x + 2, h.y + 2); }); } else if (v.panel.kind === 'won') leave(false); else { v.panel = null; if (g.mode === 'won') leave(true); } } events(); });
window.addEventListener('keyup', function (e) { keys[e.code] = false; }); window.addEventListener('blur', function () { keys = {}; });
window.addEventListener('resize', size); window.addEventListener('contextmenu', function (e) { e.preventDefault(); });
document.addEventListener('visibilitychange', function () { hidden = document.hidden; if (!g) return; keys = {}; if (hidden) save(); sound(); last = performance.now(); }); window.addEventListener('pagehide', save);
window.__yc = function () { return { g: g, v: v, au: au }; };
var n = 2; function go() { if (--n === 0) begin(); }
YP.init(go); var ft = false, f1 = function () { if (!ft) { ft = true; go(); } }; setTimeout(f1, 1500); if (document.fonts && document.fonts.load) document.fonts.load('600 20px Fredoka').then(f1, f1); else f1();
})();
