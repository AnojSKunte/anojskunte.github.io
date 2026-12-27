/* Core rules: no drawing, no sound, no page access. Fixed 60 steps a second. */
(function (root) {
'use strict';
var DT = 1 / 60, W = 1600, H = 900, REC = 4; // REC: one position saved every 4 steps

/* ---------- farms ---------- */
function cluster(cx, cy, n, r, m) {
  var a = [], i, k;
  for (i = 0; i < n; i++) { k = i / n * Math.PI * 2 + cx * 0.01; a.push({ x: Math.round(cx + Math.cos(k) * r), y: Math.round(cy + Math.sin(k) * r * 0.8), m: m || 1 }); }
  return a;
}
function row(x, y, n, dx, dy, m) { var a = []; for (var i = 0; i < n; i++) a.push({ x: x + dx * i, y: y + dy * i, m: m || 1 }); return a; }
function cat() { return Array.prototype.concat.apply([], arguments); }

var FARMS = [
  { id: 'berry', who: 'Bruno', line: "He could eat a whole field.", par: [3, 5], dn: 140, name: 'Berry Patch', need: 50, v: 1, kind: 'berry', home: { x: 800, y: 450 }, view: [200, 50, 1200, 770],
    land: [[230, 150, 1140, 600]], rocks: [[985, 640, 40]],
    fruit: cat(cluster(500, 285, 5, 56), cluster(1090, 290, 5, 56), cluster(790, 655, 5, 56), cluster(1235, 565, 6, 62)),
    giants: [{ x: 540, y: 530, n: 2, v: 12 }, { x: 1010, y: 465, n: 3, v: 20 }], tip: 'Some fruit is too big for one of you.' },
  { id: 'isles', who: 'Walter', line: "He won't share the bridge.", par: [5, 8], dn: 240, name: 'Twin Isles', need: 180, v: 6, kind: 'pear', home: { x: 420, y: 490 },
    land: [[90, 120, 690, 690], [980, 120, 530, 690]], rocks: [[250, 640, 44]],
    bridges: [{ id: 0, r: [760, 420, 240, 110] }], buttons: [{ x: 640, y: 230, id: 0 }, { x: 1100, y: 220, id: 0 }],
    fruit: cat(cluster(250, 300, 6, 70), cluster(560, 690, 5, 60), row(330, 200, 4, 60, 0), cluster(1180, 480, 7, 80, 3), cluster(1390, 260, 6, 66, 3), cluster(1350, 680, 7, 78, 3)),
    giants: [{ x: 1100, y: 690, n: 2, v: 60 }, { x: 200, y: 480, n: 3, v: 48 }], tip: 'Stand on the button and the bridge stays out. Then let tomorrow-you cross.' },
  { id: 'goose', who: 'Her Honkness', line: "She sent the geese.", par: [6, 9], dn: 360, name: 'Goose Meadow', need: 600, v: 40, kind: 'plum', home: { x: 240, y: 460 },
    land: [[100, 110, 1400, 700]], rocks: [[620, 460, 50], [1010, 240, 46], [1010, 690, 46]],
    geese: [{ a: [480, 180], b: [480, 740], s: 0, p: 5 }, { a: [820, 740], b: [820, 180], s: 0, p: 4 }, { a: [1180, 180], b: [1180, 740], s: 0.4, p: 3.4 }],
    fruit: cat(cluster(340, 230, 5, 60), cluster(340, 700, 5, 60), cluster(650, 260, 6, 66, 2), cluster(650, 660, 6, 66, 2), cluster(1000, 460, 7, 76, 3), cluster(1370, 260, 7, 72, 5), cluster(1370, 680, 7, 72, 5)),
    giants: [{ x: 1370, y: 460, n: 3, v: 190 }, { x: 640, y: 160, n: 5, v: 260 }], tip: 'Geese are rude. Time your walk between them.' },
  { id: 'windy', who: 'Shaggy', line: "He hasn't seen his feet in years.", par: [8, 12], dn: 220, name: 'Windy Ridge', need: 750, v: 420, kind: 'orange', home: { x: 800, y: 680 },
    land: [[520, 540, 560, 280], [90, 110, 330, 700], [1180, 110, 330, 700], [520, 90, 560, 250]],
    bridges: [{ id: 0, r: [410, 620, 120, 100] }, { id: 1, r: [1070, 620, 120, 100] }, { id: 2, r: [750, 330, 100, 220] }],
    buttons: [{ x: 620, y: 740, id: 0 }, { x: 980, y: 740, id: 1 }, { x: 250, y: 200, id: 2 }, { x: 1350, y: 200, id: 2 }],
    wind: [{ r: [90, 330, 330, 210], x: 0, y: 150 }, { r: [1180, 330, 330, 210], x: 0, y: 150 }],
    fruit: cat(cluster(650, 610, 5, 50, 2), cluster(950, 610, 5, 50, 2), cluster(250, 670, 7, 76, 4), cluster(1350, 670, 7, 76, 4), cluster(330, 200, 4, 48, 4), cluster(1270, 200, 4, 48, 4), cluster(660, 210, 7, 70, 7), cluster(940, 210, 7, 70, 7)),
    giants: [{ x: 160, y: 440, n: 3, v: 240 }, { x: 1440, y: 440, n: 3, v: 240 }, { x: 800, y: 160, n: 4, v: 600 }], tip: 'Two bridges, then a third. You will need a whole week of you.' },
  { id: 'night', who: 'Hoot', line: "He only eats after dark.", par: [6, 9], dn: 280, name: 'Night Grove', need: 700, v: 3200, kind: 'glow', dark: true, home: { x: 800, y: 460 },
    land: [[110, 110, 1380, 700]], rocks: [[800, 270, 44], [560, 460, 40], [1040, 460, 40]],
    lamps: [{ x: 480, y: 230, id: 0 }, { x: 1120, y: 230, id: 1 }, { x: 800, y: 730, id: 2 }],
    fruit: cat(cluster(680, 600, 4, 46), cluster(920, 600, 4, 46),
      cluster(270, 300, 8, 90, 4).map(lit(0)), cluster(1330, 300, 8, 90, 4).map(lit(1)), cluster(400, 690, 7, 70, 4).map(lit(2)), cluster(1200, 690, 7, 70, 4).map(lit(2))),
    giants: [{ x: 230, y: 540, n: 4, v: 160 }, { x: 1380, y: 540, n: 5, v: 260 }], tip: 'Glowcaps only open while someone stands at their lamp.' },
  { id: 'big', who: 'Ember', line: "Feed her before she cooks something.", par: [10, 15], dn: 460, name: 'Big Harvest', need: 2500, v: 30000, kind: 'pumpkin', home: { x: 800, y: 460 },
    land: [[90, 100, 1420, 720]], rocks: [],
    geese: [{ a: [250, 460], b: [600, 460], s: 0, p: 4 }, { a: [1350, 460], b: [1000, 460], s: 0, p: 4 }],
    fruit: cat(cluster(800, 260, 6, 60), cluster(800, 680, 6, 60), cluster(500, 330, 5, 54, 2), cluster(1100, 600, 5, 54, 2)),
    giants: [{ x: 230, y: 230, n: 3, v: 160 }, { x: 1370, y: 230, n: 4, v: 300 }, { x: 230, y: 690, n: 5, v: 520 }, { x: 1370, y: 690, n: 6, v: 800 }, { x: 1100, y: 200, n: 8, v: 1500 }], tip: 'The last farm. Bring everyone you have ever been.' }
];
function lit(id) { return function (f) { f.lamp = id; return f; }; }

/* ---------- upgrades ---------- */
var UPS = [
  { id: 'crew', name: 'Crew', max: 10, base: 15, g: 3.3, k: 1.22, desc: function (l) { return (7 + l) + ' past yous'; } },
  { id: 'basket', name: 'Basket', max: 16, base: 10, g: 2.5, k: 1.05, desc: function (l) { return 'carry ' + (4 + l); } },
  { id: 'speed', name: 'Boots', max: 12, base: 14, g: 2.9, k: 1.12, desc: function (l) { return '+' + l * 8 + '% speed'; } },
  { id: 'value', name: 'Recipe', max: 999, base: 25, g: 2.05, k: 1, desc: function (l) { return 'x' + (1 + l * 0.3).toFixed(1) + ' price'; } },
  { id: 'day', name: 'Clock', max: 8, base: 80, g: 5, k: 1.25, desc: function (l) { return (12 + l) + 's day'; } },
  { id: 'reach', name: 'Arms', max: 6, base: 40, g: 5, k: 1.9, desc: function (l) { return '+' + l * 20 + '% reach'; } }
];

/* ---------- goals: the tutorial, then things to aim at ---------- */
var GOALS = [
  { t: 'Pick 3 fruit', k: 'pick', n: 3 }, { t: 'Feed them to Bruno', k: 'deliver', n: 3 },
  { t: 'Finish your first day', k: 'days', n: 1 }, { t: 'Lift a giant with yesterday-you', k: 'giant', n: 1, hat: 1 },
  { t: 'Buy any upgrade', k: 'buy', n: 1 }, { t: 'Have 3 past yous working', k: 'crew', n: 3 },
  { t: 'Earn 100 in one day', k: 'best', n: 100 }, { t: 'Reach Twin Isles', k: 'farms', n: 2, hat: 2 },
  { t: 'Deliver 10 fruit from over a bridge', k: 'bridge', n: 10 }, { t: 'Lift something that needs 4 of you', k: 'g4', n: 1, hat: 3 },
  { t: 'Have 6 past yous on one farm', k: 'crew', n: 6 }, { t: 'Reach Goose Meadow', k: 'farms', n: 3, hat: 4 },
  { t: 'Deliver 200 fruit yourself', k: 'deliver', n: 200 }, { t: 'Catch 5 golden fruit', k: 'gold', n: 5, hat: 5 },
  { t: 'Lift something that needs 5 of you', k: 'g5', n: 1 }, { t: 'Reach Windy Ridge', k: 'farms', n: 4, hat: 6 },
  { t: 'Have 9 past yous on one farm', k: 'crew', n: 9 }, { t: 'Work 100 days', k: 'days', n: 100 },
  { t: 'Reach Night Grove', k: 'farms', n: 5, hat: 7 }, { t: 'Lift 60 giants', k: 'giant', n: 60 },
  { t: 'Catch 25 golden fruit', k: 'gold', n: 25, hat: 8 }, { t: 'Reach Big Harvest', k: 'farms', n: 6 },
  { t: 'Lift something that needs 8 of you', k: 'g8', n: 1, hat: 9 }, { t: 'Start a new season', k: 'season', n: 1, hat: 10 },
  { t: 'Work 365 days', k: 'days', n: 365, hat: 11 }
];

function newSave() {
  return { ver: 1, coins: 0, run: 0, total: 0, day: 1, farm: 0, open: 1, up: { crew: 0, basket: 0, speed: 0, value: 0, day: 0, reach: 0 },
    crews: FARMS.map(function () { return []; }), trial: FARMS.map(function () { return null; }), per: FARMS.map(function () { return 0; }), stat: {}, goal: 0, hats: [0], hat: 0, seeds: 0, seasons: 0,
    won: FARMS.map(function () { return 0; }), bestDay: FARMS.map(function () { return 0; }), seen: 0, streak: 0, gift: '', sfx: 1, music: 1, tips: {} };
}

function Game(save, seed) {
  this.s = save || newSave(); this.old(); this.ev = []; this.rng = seed || 12345; this.boost = 0; this.load();
}
var P = Game.prototype;
P.rand = function () { this.rng = (this.rng * 1664525 + 1013904223) >>> 0; return this.rng / 4294967296; };
P.emit = function (e, o) { o = o || {}; o.e = e; this.ev.push(o); };
P.up = function () { return this.daily ? DAILYUP : this.s.up; };
P.dayLen = function () { return 12 + this.up().day; };
P.crewCap = function () { return 7 + this.up().crew; };
P.cap = function () { return 4 + this.up().basket; };
P.speed = function () { return 285 * (1 + 0.08 * this.up().speed) * (this.f && this.f.fast || 1); };
P.reach = function () { return 36 * (1 + 0.2 * this.up().reach); };
P.mult = function () { return (1 + 0.3 * this.s.up.value) * (1 + 0.25 * this.s.seeds) * (this.boost > 0 ? 2 : 1); };
P.cost = function (i) { var u = UPS[i], l = this.s.up[u.id]; return l >= u.max ? Infinity : Math.ceil(u.base * Math.pow(u.g, l) * Math.pow(u.k, l * (l - 1) / 2)); };
P.perSec = function (all) { // what the farms you are not on earn by themselves
  var t = 0, d = 13 + this.s.up.day;
  for (var i = 0; i < this.s.open; i++) if (all || this.daily || i !== this.s.farm) t += this.s.per[i] / d;
  return t;
};
P.seedsNow = function () { return Math.floor(Math.pow(this.s.run / 2e7, 0.4)); };

P.old = function () { // saves from before carts had to be filled: farms already passed count as won, and the redrawn first farm starts a new crew
  var s = this.s, i; if (s.won) { if (s.v2) return; } s.won = s.won || []; s.bestDay = s.bestDay || []; for (i = 0; i < FARMS.length; i++) { s.won[i] = s.won[i] || (i < s.open - 1 ? 1 : 0); s.bestDay[i] = s.bestDay[i] || 0; }
  if (s.day > 1) { s.crews[0] = []; s.trial[0] = null; s.per[0] = 0; } s.v2 = 1;
};
/* A farm is live while its beast is hungry: the first time, when you start it over for more stars, and once a day on the daily feast. */
P.live = function () { var s = this.s; return this.daily ? !s.dl.done : !s.won[s.farm] || !!(s.redo && s.redo[s.farm]); };
P.tried = function () { return this.daily ? this.s.dl.tries : (this.s.tries || [])[this.s.farm] || 0; };
P.need = function () { return Math.round(this.f.need * Math.max(0.6, 1 - 0.04 * Math.max(0, this.tried() - this.f.par[1]))); }; // a long try gets a little easier
P.crew = function () { return this.daily ? this.s.dl.crew : this.s.crews[this.s.farm]; };
P.starsFor = function (days) { return days <= this.f.par[0] ? 3 : days <= this.f.par[1] ? 2 : 1; };
P.starSum = function () { return (this.s.stars || []).reduce(function (a, b) { return a + (b || 0); }, 0); };
P.load = function () { // set up the current farm and start a day
  this.fi = this.daily ? this.s.dl.base : this.s.farm; this.f = this.daily ? dailyFarm(this.s.dl) : FARMS[this.s.farm]; this.startDay(true);
};
P.redo = function () { var s = this.s, i = s.farm; s.redo = s.redo || []; s.redo[i] = 1; s.crews[i] = []; s.trial[i] = null; s.tries = s.tries || []; s.tries[i] = 0; this.load(); };
/* The daily feast: one farm, one twist, the same for everybody that day, and the same tools for everybody too. */
var DAILYUP = { crew: 3, basket: 4, speed: 3, value: 0, day: 0, reach: 2 };
var TWIST = [
  { id: 'gold', t: 'Golden day', d: 'Every fruit counts double.' }, { id: 'night', t: 'Lights out', d: 'You only see what the crew sees.' },
  { id: 'fast', t: 'Coffee morning', d: 'Everyone runs half again as fast.' }, { id: 'giant', t: 'Giants only', d: 'Giant fruit counts triple. Small fruit barely helps.' },
  { id: 'geese', t: 'Goose parade', d: 'Mind the geese.' }, { id: 'wind', t: 'Windy day', d: 'It blows you off your feet.' }
];
function dayNo(key) { var p = key.split('-'); return Math.floor(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5); }
function dailyPick(key, open) { var n = dayNo(key), h = (n * 2654435761 >>> 0) / 4294967296, w = Math.max(1, Math.min(FARMS.length, open)); return { base: Math.floor(h * w), tw: n % TWIST.length }; }
function dailyFarm(d) {
  var b = FARMS[d.base], tw = TWIST[d.tw].id, f = {}, k; for (k in b) f[k] = b[k]; if ((tw === 'geese' || tw === 'wind') && b.land.length > 1) tw = 'fast'; f.tw = tw; f.need = b.dn; f.par = [5, 8]; f.v = b.v; f.name = 'Daily feast'; var L = b.land[0], x = b.home.x;
  if (tw === 'gold') { f.fruit = b.fruit.map(function (q) { return { x: q.x, y: q.y, m: q.m * 2, lamp: q.lamp }; }); f.need = Math.round(b.dn * 1.7); }
  if (tw === 'giant') { f.giants = b.giants.map(function (q) { return { x: q.x, y: q.y, n: q.n, v: q.v * 3 }; }); f.need = Math.round(b.dn * 1.6); }
  if (tw === 'night') f.dark = true; if (tw === 'fast') { f.fast = 1.5; f.need = Math.round(b.dn * 1.3); }
  if (tw === 'geese') { var a = L[1] + 70, z = L[1] + L[3] - 70, g = []; [-260, 260].forEach(function (o, i) { if (x + o > L[0] + 60 && x + o < L[0] + L[2] - 60) g.push({ a: [x + o, i ? z : a], b: [x + o, i ? a : z], s: 0, p: 4 }); }); f.geese = g; f.need = Math.round(b.dn * 0.85); }
  if (tw === 'wind') { f.wind = [{ r: L, x: 95, y: 0 }]; f.need = Math.round(b.dn * 0.85); }
  return f;
}
P.startDaily = function (key) { var s = this.s, d = s.dl; if (!d || d.key !== key) { var p = dailyPick(key, s.open); d = s.dl = { key: key, base: p.base, tw: p.tw, crew: [], trial: null, tries: 0, done: 0, best: 0 }; } this.daily = true; this.load(); };
P.leaveDaily = function () { this.daily = false; this.load(); };
P.startDay = function (wait) {
  var f = this.f, i, self = this, h = f.home;
  h = { x: h.x, y: h.y + 50 }; this.t = 0; this.n = 0; this.today = 0; this.picks = []; this.fed = []; this.mode = wait ? 'wait' : 'day'; this.pts = [];
  this.fruit = f.fruit.map(function (q) { return { x: q.x, y: q.y, m: q.m, lamp: q.lamp, on: true, back: 0, pop: 0 }; });
  this.giants = f.giants.map(function (q) { return { x: q.x, y: q.y, n: q.n, v: q.v, on: true, hold: 0, have: 0, pop: 0 }; });
  this.bridges = (f.bridges || []).map(function (b) { return { id: b.id, r: b.r, a: 0, off: 9, by: null }; });
  this.lamps = (f.lamps || []).map(function (l) { return { id: l.id, x: l.x, y: l.y, a: 0, off: 9, by: null }; });
  this.btn = (f.buttons || []).map(function (b) { return { x: b.x, y: b.y, id: b.id, down: false }; });
  this.bodies = this.crew().map(function (r) { return self.body(r, h); });
  var tr0 = this.daily ? this.s.dl.trial : this.s.trial[this.s.farm]; if (tr0) { var tb = this.body(tr0, h); tb.trial = true; this.bodies.push(tb); }
  this.me = this.body(null, h); this.bodies.push(this.me);
  // one golden fruit a day, for the real you only
  var spots = f.fruit.filter(function (q) { return q.lamp === undefined; }), g = spots[Math.floor(this.rand() * spots.length)];
  this.gold = { x: g.x + 40, y: g.y - 30, on: this.s.day > 2 };
};
P.body = function (rec, h) { return { rec: rec, me: !rec, x: h.x, y: h.y, px: h.x, py: h.y, vx: 0, vy: 0, stack: [], stun: 0, gone: 0, earn: 0, help: 0, units: 0, face: 1, walk: 0, cheer: 0 }; };

function inR(r, x, y, p) { p = p || 0; return x >= r[0] - p && x <= r[0] + r[2] + p && y >= r[1] - p && y <= r[1] + r[3] + p; }
P.bridgeAt = function (x, y) {
  var i, b; for (i = 0; i < this.f.land.length; i++) if (inR(this.f.land[i], x, y, 4)) return null;
  for (i = 0; i < this.bridges.length; i++) { b = this.bridges[i]; if (inR(b.r, x, y, 4)) return b; }
  return null;
};
P.walkable = function (x, y) {
  var i; for (i = 0; i < this.f.land.length; i++) if (inR(this.f.land[i], x, y, -18)) return true;
  for (i = 0; i < this.bridges.length; i++) if (this.bridges[i].a > 0.6) { var r = this.bridges[i].r; if (inR([r[0] - 24, r[1] - 24, r[2] + 48, r[3] + 48], x, y, 0) && (r[2] > r[3] ? inR(r, x, y, 0) || (y > r[1] + 12 && y < r[1] + r[3] - 12) : inR(r, x, y, 0) || (x > r[0] + 12 && x < r[0] + r[2] - 12))) return true; }
  return false;
};
P.goosePos = function (g, t) {
  var u = ((t / g.p + g.s) % 1 + 1) % 1, k = u < 0.5 ? u * 2 : 2 - u * 2; k = k * k * (3 - 2 * k);
  return { x: g.a[0] + (g.b[0] - g.a[0]) * k, y: g.a[1] + (g.b[1] - g.a[1]) * k, dir: u < 0.5 ? 1 : -1 };
};
P.recPos = function (rec, t) {
  var p = rec.p, k = t * 60 / REC, i = Math.floor(k), n = p.length / 2; if (i >= n - 1) return [p[2 * n - 2], p[2 * n - 1], true];
  k -= i; return [p[2 * i] + (p[2 * i + 2] - p[2 * i]) * k, p[2 * i + 1] + (p[2 * i + 3] - p[2 * i + 1]) * k, false];
};

/* one step. input: {x,y} direction, length up to 1 */
P.step = function (inp) {
  var s = this.s, self = this, i, j, b;
  if (this.boost > 0) this.boost -= DT;
  var side = this.perSec(false) * DT; if (side) this.gain(side);
  if (this.mode === 'wait') { if (Math.abs(inp.x) + Math.abs(inp.y) > 0.1) { this.mode = 'day'; this.emit('go'); } else return; }
  if (this.mode === 'won') return;
  if (this.mode === 'rewind') { this.rw -= DT; if (this.rw <= 0) this.startDay(false); return; }
  var lf = this.dayLen() - this.t; this.t += DT; this.n++; if (lf <= 3.001 && Math.ceil(lf) !== Math.ceil(lf + DT) && lf > 0.5) this.emit('tick', { n: Math.ceil(lf) });
  // echoes follow their recording
  for (i = 0; i < this.bodies.length; i++) {
    b = this.bodies[i]; b.px = b.x; b.py = b.y; if (b.stun > 0) b.stun -= DT; if (b.cheer > 0) b.cheer -= DT;
    if (!b.me) { var p = this.recPos(b.rec, this.t); b.x = p[0]; b.y = p[1]; b.nap = p[2]; }
  }
  // buttons, bridges, lamps
  function pressed(o) { for (var q = 0; q < self.bodies.length; q++) { var c = self.bodies[q]; if (!c.gone && Math.hypot(c.x - o.x, c.y - o.y) < 48) return c; } return null; }
  for (i = 0; i < this.btn.length; i++) { var was = this.btn[i].down, w = pressed(this.btn[i]); this.btn[i].down = !!w; this.btn[i].by = w; if (w && !was) this.emit('click', { x: this.btn[i].x, y: this.btn[i].y }); }
  this.bridges.forEach(function (br) {
    var by = null; self.btn.forEach(function (q) { if (q.id === br.id && q.by) by = q.by; });
    if (by) { br.off = 0; br.by = by; } else br.off += DT;
    br.a = br.off < 0.4 ? Math.min(1, br.a + DT * 5) : Math.max(0, br.a - DT * 4);
  });
  this.lamps.forEach(function (l) { var by = pressed(l); if (by) { if (l.off > 0.5) self.emit('lamp', { x: l.x, y: l.y }); l.off = 0; l.by = by; } else l.off += DT; l.a = l.off < 0.4 ? Math.min(1, l.a + DT * 4) : Math.max(0, l.a - DT * 3); });
  // the real you
  this.move(inp);
  if (this.n % REC === 1) this.pts.push(Math.round(this.me.x), Math.round(this.me.y));
  // everyone touches things
  for (i = 0; i < this.bodies.length; i++) this.touch(this.bodies[i]);
  for (i = 0; i < this.fruit.length; i++) { var q = this.fruit[i]; if (!q.on) { q.back -= DT; if (q.back <= 0) { q.on = true; q.pop = 0.3; } } else if (q.pop > 0) q.pop -= DT; }
  this.lift();
  if (this.live() && this.today >= this.need()) this.win(); else if (this.t >= this.dayLen()) this.endDay();
};
P.move = function (inp) {
  var m = this.me, l = Math.hypot(inp.x, inp.y), sp = this.speed(), i;
  if (m.gone) { m.gone -= DT; if (m.gone <= 0) { m.gone = 0; m.x = this.f.home.x; m.y = this.f.home.y + 50; } return; }
  var tx = 0, ty = 0; if (l > 0.05 && m.stun <= 0) { var k = Math.min(1, l) / l; tx = inp.x * k * sp; ty = inp.y * k * sp; }
  m.vx += (tx - m.vx) * 0.28; m.vy += (ty - m.vy) * 0.28;
  var wx = 0, wy = 0; (this.f.wind || []).forEach(function (w) { if (inR(w.r, m.x, m.y, 0)) { wx += w.x; wy += w.y; } });
  var nx = m.x + (m.vx + wx) * DT, ny = m.y + (m.vy + wy) * DT;
  var bA = this.bridgeAt(m.x, m.y); // already on a bridge: let physics keep you there until it goes
  if (this.walkable(nx, m.y) || (bA && inR(bA.r, nx, m.y, 0))) m.x = nx; else m.vx = 0;
  if (this.walkable(m.x, ny) || (bA && inR(bA.r, m.x, ny, 0))) m.y = ny; else m.vy = 0;
  for (i = 0; i < (this.f.rocks || []).length; i++) { var r = this.f.rocks[i], dx = m.x - r[0], dy = m.y - r[1], d = Math.hypot(dx, dy) || 1, R = r[2] + 20; if (d < R) { m.x = r[0] + dx / d * R; m.y = r[1] + dy / d * R; } }
};
P.touch = function (b) {
  if (b.gone) return;
  var s = this.s, i, q, R = this.reach(), R2 = R * R, sp = Math.hypot(b.x - b.px, b.y - b.py), h = this.f.home, m = this.mult(), v = this.f.v;
  if (sp > 0.3) { b.walk += sp; if (Math.abs(b.x - b.px) > 0.2) b.face = b.x > b.px ? 1 : -1; b.mv = 1; } else b.mv = 0;
  var br = this.bridgeAt(b.x, b.y);
  if (br) { if (br.a < 0.45) { this.splash(b); return; } if (br.by && br.by !== b) b.via = br.by; b.crossed = true; }
  if (b.stun <= 0) for (i = 0; i < (this.f.geese || []).length; i++) { var g = this.goosePos(this.f.geese[i], this.t); if (Math.hypot(g.x - b.x, g.y - b.y) < 46) { b.stun = 0.8; this.emit('honk', { x: b.x, y: b.y, me: b.me, n: b.stack.length }); b.stack = []; break; } }
  if (b.rec && b.rec.k) { // a past you takes exactly what they took that day, so every day adds to the last
    var K = b.rec.k; b.ki = b.ki || 0; while (b.ki < K.length && K[b.ki] <= this.n) { q = this.fruit[K[b.ki + 1]]; b.ki += 2; if (!q || b.stun > 0 || (q.lamp !== undefined && this.lamps[q.lamp].a < 0.3)) continue; if (q.on && q.pop <= 0) q.pop = 0.3; var vi = q.lamp !== undefined ? this.lamps[q.lamp].by : (b.crossed ? b.via : null); b.stack.push({ m: q.m, v: v * q.m, via: vi === b ? null : vi, far: !!b.crossed }); this.emit('pick', { x: q.x, y: q.y, me: false, n: b.stack.length, b: b }); }
  } else if (b.stack.length < this.cap() && b.stun <= 0) for (i = 0; i < this.fruit.length; i++) {
    q = this.fruit[i]; if (!q.on) continue; if (q.lamp !== undefined && this.lamps[q.lamp].a < 0.5) continue;
    var dx = q.x - b.x, dy = q.y - b.y; if (dx * dx + dy * dy < R2) {
      q.on = false; q.back = 2.6; if (b.me) this.picks.push(this.n, i); var via = q.lamp !== undefined ? this.lamps[q.lamp].by : (b.crossed ? b.via : null);
      b.stack.push({ m: q.m, v: v * q.m, via: via === b ? null : via, far: !!b.crossed }); this.emit('pick', { x: q.x, y: q.y, me: b.me, n: b.stack.length, b: b }); if (b.me) { this.count('pick', 1); if (q.lamp !== undefined) this.count('lampfruit', 1); }
      if (b.stack.length >= this.cap()) { if (b.me) this.emit('full', { x: b.x, y: b.y }); break; }
    }
  }
  if (b.me && this.gold.on && Math.hypot(this.gold.x - b.x, this.gold.y - b.y) < R + 12) {
    this.gold.on = false; var gv = Math.max(v * m * 12, s.per[s.farm] * 0.25); this.gain(gv); this.count('gold', 1); this.emit('gold', { x: b.x, y: b.y, v: gv });
  }
  if (b.stack.length && Math.hypot(h.x - b.x, h.y - b.y) < 78) {
    var sum = 0, n = b.stack.length, far = 0, un = 0; for (i = 0; i < n; i++) { q = b.stack[i]; un += q.m; sum += q.v * m; if (q.via) q.via.help += q.v * m; if (q.far) far++; }
    var self = this, t = this.t, chain = 1; this.fed = this.fed.filter(function (q) { return t - q.t < 1.1; }); this.fed.forEach(function (q) { if (q.b !== b) chain++; }); this.fed = this.fed.filter(function (q) { return q.b !== b; }); this.fed.push({ b: b, t: t }); // several of you serving together: the beast gets a feast, not a snack
    var extra = chain > 1 ? Math.ceil(un * 0.2 * Math.min(5, chain - 1)) : 0; un += extra; if (chain > 1) this.emit('combo', { n: chain, x: h.x, y: h.y, extra: extra, me: b.me }); this.s.stat.combo = Math.max(this.s.stat.combo || 0, chain);
    b.stack = []; b.crossed = false; b.units += un; this.today += un; b.earn += sum; b.cheer = 0.35; this.gain(sum); this.emit('sell', { x: h.x, y: h.y, v: sum, un: un, n: n, me: b.me, b: b }); if (b.me) { this.count('deliver', n); if (far) this.count('bridge', far); }
  }
};
P.splash = function (b) { b.stack = []; b.gone = b.me ? 1.1 : 99; this.emit('splash', { x: b.x, y: b.y, me: b.me }); if (b.me) { b.vx = b.vy = 0; } };
P.lift = function () {
  for (var i = 0; i < this.giants.length; i++) {
    var g = this.giants[i]; if (!g.on) { if (g.pop > 0) g.pop -= DT; continue; }
    var who = this.bodies.filter(function (b) { return !b.gone && b.stun <= 0 && Math.hypot(b.x - g.x, b.y - g.y) < 104; }); g.have = who.length;
    if (who.length >= g.n) { g.hold += DT; if (g.hold > 0.35) {
      g.on = false; g.pop = 0.5; var v = g.v * this.f.v * this.mult(), self = this; this.gain(v); this.today += g.v; who.forEach(function (b) { b.units += g.v / who.length; b.earn += v / who.length; b.help += v * (g.n - 1) / g.n; b.cheer = 0.9; });
      this.count('giant', 1); if (g.n >= 4) this.count('g4', 1); if (g.n >= 5) this.count('g5', 1); if (g.n >= 8) this.count('g8', 1);
      this.emit('giant', { x: g.x, y: g.y, v: v, un: g.v, n: g.n });
    } } else g.hold = Math.max(0, g.hold - DT);
  }
};
P.note = function () { // a day spent waiting is not a wasted day: say what it built
  var m = this.me, g = this.giants.filter(function (q) { return q.on && Math.hypot(m.x - q.x, m.y - q.y) < 104; })[0]; if (g) return { k: 'giant', have: Math.min(g.n, g.have), n: g.n };
  if (this.today < this.need() * 0.8) { if (this.btn.some(function (q) { return Math.hypot(m.x - q.x, m.y - q.y) < 50; })) return { k: 'btn' }; if (this.lamps.some(function (q) { return Math.hypot(m.x - q.x, m.y - q.y) < 56; })) return { k: 'lamp' }; } return null;
};
P.gain = function (v) { var s = this.s; s.coins += v; s.run += v; s.total += v; };
P.count = function (k, n) { var a = this.s.stat; a[k] = (a[k] || 0) + n; };
P.goalVal = function (k) {
  var s = this.s; if (k === 'farms') return s.open; if (k === 'season') return s.seasons; if (k === 'crew') return Math.max.apply(null, s.crews.map(function (c) { return c.length; }));
  return s.stat[k] || 0;
};
P.checkGoal = function () {
  var s = this.s, g = GOALS[s.goal]; if (!g || this.goalVal(g.k) < g.n) return null;
  var r = Math.max(5 * (s.goal + 1), this.s.per[s.farm] * 2); this.gain(r); s.goal++; if (g.hat && s.hats.indexOf(g.hat) < 0) s.hats.push(g.hat);
  this.emit('goal', { t: g.t, v: r, hat: g.hat }); return g;
};
P.win = function () { // the beast is full before sunset
  var s = this.s, i = s.farm, who = this.bodies.map(function (b) { return { n: b.me ? 0 : b.rec.n || b.rec.d, d: b.me ? s.day : b.rec.d, hat: b.me ? s.hat : b.rec.hat, me: b.me, u: b.units }; }), left = this.dayLen() - this.t, day = s.day, days = this.tried() + 1, st = this.starsFor(days), old = 0, hats = [], self = this;
  this.count('wins', 1); this.count('fed', 1); this.endDay();
  if (this.daily) { var d = s.dl; d.done = 1; d.days = days; d.stars = st; s.feasts = (s.feasts || 0) + 1; s.run7 = s.lastFeast && dayNo(d.key) - dayNo(s.lastFeast) === 1 ? (s.run7 || 0) + 1 : 1; s.lastFeast = d.key; }
  else { s.stars = s.stars || []; old = s.stars[i] || 0; s.stars[i] = Math.max(old, st); s.won[i] = 1; if (s.redo) s.redo[i] = 0; s.open = Math.max(s.open, Math.min(FARMS.length, i + 2)); }
  var sum = this.starSum(); STARHATS.forEach(function (q) { if ((q[1] === 'stars' ? sum : s.feasts || 0) >= q[2] && s.hats.indexOf(q[0]) < 0) { s.hats.push(q[0]); hats.push(q[0]); } });
  this.mode = 'won'; this.bodies.forEach(function (b) { b.cheer = 9; b.stun = 0; b.mv = 0; b.stack = []; });
  var v = Math.max(40, (this.daily ? this.perSec(true) * 300 : s.per[i] * 6) * st); this.gain(v); this.emit('win', { f: this.daily ? -1 : i, v: v, who: who, left: left, day: day, days: days, stars: st, old: old, hats: hats, today: this.today, streak: s.run7 });
};
var STARHATS = [[12, 'stars', 6], [13, 'feasts', 1], [14, 'stars', 12], [15, 'feasts', 3], [16, 'stars', 18], [17, 'feasts', 7]];
P.next = function (stay) { if (this.mode !== 'won') return; if (this.daily) { this.leaveDaily(); return; } if (stay || this.s.farm + 1 >= FARMS.length) this.startDay(true); else { this.go(this.s.farm + 1); this.emit('open', { f: this.s.farm }); } };
P.endDay = function () {
  /* Every yesterday joins while there is room. After that yesterday-you gets one trial day,
     and is kept only if they did more good than the weakest of the crew. */
  var day1 = this.tried() + 1, s = this.s, fi = s.farm, D = this.daily ? s.dl : null, c = this.crew(), me = this.me, i, tot = 0, per = 0, self = this, res = 'idle', out = null, hired = null;
  this.giants.forEach(function (g) { if (g.on) self.bodies.forEach(function (b) { if (!b.gone && Math.hypot(b.x - g.x, b.y - g.y) < 104) b.help += g.v * self.f.v * self.mult() / g.n * 0.6; }); });
  for (i = 0; i < this.bodies.length; i++) { var b = this.bodies[i]; tot += b.earn; if (!b.me) { b.rec.e = b.earn; b.rec.h = b.help; } }
  if (D) D.best = Math.max(D.best, Math.floor(this.today)); else s.bestDay[fi] = Math.max(s.bestDay[fi] || 0, Math.floor(this.today)); var top = s.stat.best || 0; s.stat.best = Math.max(top, tot); this.count('days', 1);
  var tr = D ? D.trial : s.trial[fi]; if (D) D.trial = null; else s.trial[fi] = null;
  if (tr) {
    if (c.length < this.crewCap()) { c.push(tr); hired = tr.d; }
    else { var w = 0; for (i = 1; i < c.length; i++) if (c[i].e + c[i].h < c[w].e + c[w].h) w = i; if (tr.e + tr.h > (c[w].e + c[w].h) * 1.02) { out = c[w].d; c.splice(w, 1); c.push(tr); hired = tr.d; } }
  }
  for (i = 0; i < c.length; i++) per += c[i].e;
  if (me.walk > 60) {
    var rec = { d: s.day, p: this.pts.concat([Math.round(me.x), Math.round(me.y)]), e: me.earn, h: me.help, hat: s.hat, k: this.picks, n: day1 };
    if (c.length < this.crewCap()) { c.push(rec); res = 'join'; per += me.earn; } else { if (D) D.trial = rec; else s.trial[fi] = rec; res = 'trial'; }
  }
  if (!D) s.per[fi] = per; this.last = { res: res, hired: hired, out: out, trial: tr && !hired ? tr.d : null, day: s.day, tot: tot, mine: me.earn, best: s.day > 3 && tot > top * 1.1, today: this.today, need: this.need(), won: !this.live(), note: this.note() }; s.tries = s.tries || []; if (this.live()) { if (D) D.tries++; else s.tries[fi] = (s.tries[fi] || 0) + 1; }
  s.day++; this.mode = 'rewind'; this.rw = this.rwT = s.day === 2 ? 2 : 1; this.emit('rewind', this.last);
};
P.buy = function (i) { var c = this.cost(i), s = this.s; if (s.coins < c) return false; s.coins -= c; s.up[UPS[i].id]++; this.count('buy', 1); this.emit('buy', { i: i }); return true; };
P.go = function (i) { if (i >= this.s.open) return; this.daily = false; this.s.farm = i; this.load(); };
P.season = function () {
  var g = this.seedsNow(), s = this.s; if (g < 1) return false; s.seeds += g; s.seasons++; s.coins = 0; s.run = 0; s.open = 1; s.farm = 0; s.won = FARMS.map(function () { return 0; }); s.tries = []; s.redo = []; this.daily = false;
  for (var k in s.up) s.up[k] = 0; s.crews = FARMS.map(function () { return []; }); s.trial = FARMS.map(function () { return null; }); s.per = FARMS.map(function () { return 0; }); this.load(); this.emit('season', { n: g }); return true;
};
P.away = function (sec) { return this.perSec(true) * Math.min(sec, 8 * 3600) * 0.5; };

root.YC = { Game: Game, FARMS: FARMS, UPS: UPS, GOALS: GOALS, newSave: newSave, W: W, H: H, DT: DT, inR: inR, TWIST: TWIST, dailyPick: dailyPick, STARHATS: STARHATS };
})(typeof window !== 'undefined' ? window : globalThis);
