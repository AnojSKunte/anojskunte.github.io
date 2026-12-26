/* All drawing of things. Every shape here is made in code for this game. */
(function (root) {
'use strict';
var TAU = Math.PI * 2, INK = '#3a2a3f';
var LOOK = [
  { sea: '#3fb3bd', sea2: '#6fd0cf', deep: '#2688a3', g: '#a9d867', g2: '#97cb58', gl: '#c6ea84', edge: '#e0bd7c', cliff: '#a9733f', cliff2: '#7d4f2d', soil: '#a56b41', soil2: '#8b5533', path: '#e6cb8f', bush: '#5fae4c', bush2: '#80cc5e' },
  { sea: '#36a5dc', sea2: '#74cfe6', deep: '#1f7fc0', g: '#cbe07a', g2: '#b9d265', gl: '#e4f0a0', edge: '#f4dea6', cliff: '#d3a868', cliff2: '#a87a45', soil: '#c79a5c', soil2: '#ad8047', path: '#f6e3b0', bush: '#6fb356', bush2: '#95d06e' },
  { sea: '#52b3a0', sea2: '#8ddcc3', deep: '#348f86', g: '#8fd089', g2: '#7cc278', gl: '#b2e5a6', edge: '#d6c68a', cliff: '#90794a', cliff2: '#6a5636', soil: '#8d6a4a', soil2: '#755539', path: '#ded59c', bush: '#4a9a5e', bush2: '#6cbd78' },
  { sea: '#8a9fea', sea2: '#b3c2f7', deep: '#667bd0', g: '#e6d886', g2: '#d8c86f', gl: '#f4ebac', edge: '#d9ab80', cliff: '#a3745c', cliff2: '#7a5245', soil: '#b07f55', soil2: '#966843', path: '#f3e4b4', bush: '#7ba84e', bush2: '#a2c865' },
  { sea: '#1b2358', sea2: '#3b4a92', deep: '#10153c', g: '#4a7590', g2: '#41697f', gl: '#6494a8', edge: '#7b79a8', cliff: '#4a4676', cliff2: '#2f2c54', soil: '#3b4a70', soil2: '#303c5e', path: '#6c8aa3', bush: '#2f6d74', bush2: '#459088' },
  { sea: '#dd8158', sea2: '#f0a878', deep: '#b85a42', g: '#f0c564', g2: '#e4b34f', gl: '#fbdc8c', edge: '#cc9150', cliff: '#8c5733', cliff2: '#643b25', soil: '#9a5c36', soil2: '#7f4829', path: '#f8dda0', bush: '#8a9a3e', bush2: '#b3bd55' }
];
function rr(c, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function el(c, x, y, a, b, f, rot) { c.beginPath(); c.ellipse(x, y, a, b, rot || 0, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } }
function rng(s) { return function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
function hue(d) { return 'hsl(' + (d * 47 + 190) % 360 + ',68%,69%)'; }
function poly(c, p, f) { c.beginPath(); for (var i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } }
function ink(c, w) { c.lineWidth = w || 3; c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round'; c.stroke(); }

/* ---------- scenery: each one stands with its foot at (0,0) ---------- */
function blobs(c, list, dark, light, w) { // a leafy crown: outline first, then colour, then the sunny side
  c.beginPath(); list.forEach(function (b) { c.moveTo(b[0] + b[2], b[1]); c.arc(b[0], b[1], b[2], 0, TAU); }); c.lineWidth = (w || 3) * 2; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.fillStyle = dark; c.fill();
  c.save(); c.clip(); list.forEach(function (b) { el(c, b[0] - b[2] * 0.22, b[1] - b[2] * 0.3, b[2] * 0.8, b[2] * 0.72, light); }); c.restore();
}
var PROP = {
  tree: function (c, L, r, o) { el(c, 0, 2, 34, 9, 'rgba(40,30,60,.2)'); rr(c, -7, -40, 14, 42, 4); c.fillStyle = '#93603a'; c.fill(); ink(c); blobs(c, [[-22, -52, 21], [22, -52, 21], [0, -76, 26], [0, -48, 22]], L.bush, L.bush2); if (o) [[-20, -46], [16, -58], [-4, -82], [26, -42], [-2, -56]].forEach(function (p) { el(c, p[0], p[1], 6, 6, o); ink(c, 2); el(c, p[0] - 2, p[1] - 2, 1.8, 1.8, 'rgba(255,255,255,.8)'); }); },
  pine: function (c, L) { el(c, 0, 2, 28, 8, 'rgba(40,30,60,.2)'); rr(c, -5, -20, 10, 22, 3); c.fillStyle = '#80543a'; c.fill(); ink(c); [[0, 30, 34], [-24, 25, 32], [-48, 19, 34]].forEach(function (q) { var y = -14 + q[0]; c.beginPath(); c.moveTo(0, y - q[2]); c.quadraticCurveTo(q[1] * 0.5, y - 8, q[1], y); c.quadraticCurveTo(0, y + 9, -q[1], y); c.quadraticCurveTo(-q[1] * 0.5, y - 8, 0, y - q[2]); c.fillStyle = L.bush; c.fill(); ink(c); c.beginPath(); c.moveTo(-3, y - q[2] + 9); c.quadraticCurveTo(-q[1] * 0.4, y - 8, -q[1] * 0.72, y - 2); c.quadraticCurveTo(-q[1] * 0.3, y, -4, y - 2); c.fillStyle = L.bush2; c.fill(); }); },
  palm: function (c, L) { el(c, 0, 2, 26, 7, 'rgba(40,30,60,.2)'); c.beginPath(); c.moveTo(-7, 2); c.quadraticCurveTo(-4, -40, 14, -78); c.lineTo(22, -75); c.quadraticCurveTo(8, -36, 8, 2); c.closePath(); c.fillStyle = '#c0905a'; c.fill(); ink(c); c.lineWidth = 2; [-14, -30, -46, -60].forEach(function (y) { c.beginPath(); c.moveTo(-3 - y * 0.12, y); c.lineTo(8 - y * 0.16, y + 2); c.stroke(); }); [[-50, -54, -22, -112], [-34, -94, -2, -126], [70, -92, 40, -128], [88, -52, 60, -110], [60, -34, 54, -80], [-22, -38, -16, -84]].forEach(function (p, i) { c.beginPath(); c.moveTo(18, -84); c.quadraticCurveTo(p[2], p[3], p[0], p[1]); c.quadraticCurveTo(p[2] * 0.7 + 10, p[3] + 40, 18, -66); c.closePath(); c.fillStyle = i % 2 ? L.bush : L.bush2; c.fill(); ink(c); }); el(c, 12, -72, 6, 6, '#8a5a34'); ink(c, 2.5); el(c, 24, -70, 6, 6, '#8a5a34'); ink(c, 2.5); },
  bush: function (c, L, r, o) { el(c, 0, 2, 30, 7, 'rgba(40,30,60,.2)'); blobs(c, [[-16, -9, 12], [16, -9, 12], [0, -16, 16]], L.bush, L.bush2, 2.6); if (o) [[-14, -12], [3, -22], [15, -8], [-2, -7]].forEach(function (p) { el(c, p[0], p[1], 3.6, 3.6, o); }); },
  barn: function (c, L, r, night) { el(c, 0, 3, 74, 10, 'rgba(40,30,60,.2)'); rr(c, -58, -60, 116, 62, 4); c.fillStyle = '#d8503f'; c.fill(); ink(c, 3.5); c.fillStyle = 'rgba(90,20,30,.22)'; for (var k = -46; k < 58; k += 14) c.fillRect(k, -58, 3, 58); poly(c, [-68, -58, -46, -92, 0, -112, 46, -92, 68, -58], '#8a4a55'); ink(c, 3.5); poly(c, [-50, -62, -38, -84, 0, -100, 38, -84, 50, -62], '#d8503f'); ink(c, 3); el(c, 0, -78, 9, 9, night ? '#ffe28a' : '#6d3440'); c.lineWidth = 3; c.strokeStyle = '#fff4dc'; c.stroke(); rr(c, -24, -44, 48, 46, 3); c.fillStyle = '#a93a35'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff4dc'; c.stroke(); c.beginPath(); c.moveTo(-23, -43); c.lineTo(23, 0); c.moveTo(23, -43); c.lineTo(-23, 0); c.stroke(); },
  house: function (c, L, r, night) { el(c, 0, 3, 60, 9, 'rgba(40,30,60,.2)'); rr(c, 22, -108, 14, 34, 2); c.fillStyle = '#a8695a'; c.fill(); ink(c); rr(c, -46, -52, 92, 54, 5); c.fillStyle = night ? '#a9a4c9' : '#fff1d6'; c.fill(); ink(c, 3.5); poly(c, [-60, -48, -34, -90, 34, -90, 60, -48], night ? '#5a5190' : '#4f8fb0'); ink(c, 3.5); c.fillStyle = 'rgba(255,255,255,.18)'; poly(c, [-52, -52, -32, -86, -20, -86, -36, -52], 'rgba(255,255,255,.2)'); rr(c, -10, -34, 22, 36, 8); c.fillStyle = '#a3663b'; c.fill(); ink(c); el(c, 6, -15, 2, 2, '#ffd447'); [-32, 24].forEach(function (x) { rr(c, x, -36, 14, 15, 3); c.fillStyle = night ? '#ffe28a' : '#9fd8e8'; c.fill(); ink(c, 2.5); c.beginPath(); c.moveTo(x + 7, -36); c.lineTo(x + 7, -21); c.stroke(); }); },
  mill: function (c) { el(c, 0, 3, 40, 9, 'rgba(40,30,60,.2)'); poly(c, [-28, 2, -17, -84, 17, -84, 28, 2], '#fff1d6'); ink(c, 3.5); poly(c, [4, 2, 6, -84, 17, -84, 28, 2], 'rgba(120,80,90,.16)'); c.beginPath(); c.moveTo(-23, -82); c.quadraticCurveTo(0, -122, 23, -82); c.closePath(); c.fillStyle = '#e0574a'; c.fill(); ink(c, 3.5); rr(c, -9, -28, 18, 30, 8); c.fillStyle = '#a3663b'; c.fill(); ink(c); rr(c, -6, -58, 12, 13, 5); c.fillStyle = '#9fd8e8'; c.fill(); ink(c, 2.5); },
  hay: function (c) { el(c, 0, 3, 34, 8, 'rgba(40,30,60,.2)'); rr(c, -28, -30, 56, 32, 13); c.fillStyle = '#f0c24e'; c.fill(); ink(c); el(c, -14, -14, 13, 15, '#ffdc7a'); ink(c, 2.5); c.lineWidth = 2; c.strokeStyle = '#c7912c'; c.beginPath(); c.arc(-14, -14, 7, 0.3, 5.4); c.stroke(); c.beginPath(); c.moveTo(6, -22); c.lineTo(22, -22); c.moveTo(4, -13); c.lineTo(24, -13); c.moveTo(7, -5); c.lineTo(20, -5); c.stroke(); },
  crate: function (c, L, r, o) { el(c, 0, 3, 24, 6, 'rgba(40,30,60,.2)'); if (o) { [-10, 0, 10].forEach(function (x, k) { fruit(c, o, x, -27 - (k % 2) * 4, 9); }); } rr(c, -20, -24, 40, 26, 3); c.fillStyle = '#cf9558'; c.fill(); ink(c); c.lineWidth = 2; c.beginPath(); c.moveTo(-20, -15); c.lineTo(20, -15); c.moveTo(-20, -6); c.lineTo(20, -6); c.stroke(); },
  barrel: function (c) { el(c, 0, 3, 20, 6, 'rgba(40,30,60,.2)'); rr(c, -15, -34, 30, 36, 9); c.fillStyle = '#b9784a'; c.fill(); ink(c); c.fillStyle = '#6d6480'; c.fillRect(-14, -27, 28, 4); c.fillRect(-14, -9, 28, 4); el(c, 0, -32, 13, 4, '#8a5530'); ink(c, 2.5); },
  crow: function (c) { el(c, 0, 3, 18, 5, 'rgba(40,30,60,.2)'); c.fillStyle = '#93603a'; rr(c, -3, -46, 6, 48, 2); c.fill(); ink(c, 2.5); rr(c, -30, -50, 60, 6, 3); c.fillStyle = '#93603a'; c.fill(); ink(c, 2.5); rr(c, -14, -54, 28, 32, 6); c.fillStyle = '#5f8fd0'; c.fill(); ink(c); rr(c, -30, -53, 18, 12, 4); c.fill(); ink(c, 2.5); rr(c, 12, -53, 18, 12, 4); c.fill(); ink(c, 2.5); el(c, 0, -66, 14, 13, '#f4dba4'); ink(c); el(c, -5, -67, 2, 2.6, INK); el(c, 5, -67, 2, 2.6, INK); c.beginPath(); c.moveTo(-6, -60); c.lineTo(6, -60); c.lineWidth = 2; c.stroke(); poly(c, [-12, -76, -6, -96, 7, -94, 12, -76], '#b9784a'); ink(c); el(c, 0, -76, 21, 5, '#b9784a'); ink(c); },
  shroom: function (c, L, r, o) { el(c, 0, 2, 26, 7, 'rgba(10,10,40,.35)'); c.beginPath(); c.moveTo(-9, 1); c.quadraticCurveTo(-5, -24, -8, -38); c.lineTo(8, -38); c.quadraticCurveTo(5, -22, 10, 1); c.closePath(); c.fillStyle = '#d8def4'; c.fill(); ink(c); c.beginPath(); c.moveTo(-36, -34); c.bezierCurveTo(-34, -82, 34, -82, 36, -34); c.quadraticCurveTo(0, -24, -36, -34); c.closePath(); c.fillStyle = o || '#a36be0'; c.fill(); ink(c, 3.5); [[-14, -52, 6], [6, -60, 7], [20, -44, 5], [-24, -40, 4]].forEach(function (p) { el(c, p[0], p[1], p[2], p[2] * 0.8, 'rgba(255,255,255,.75)'); }); },
  sign: function (c, L, r, o) { rr(c, -3, -26, 6, 28, 2); c.fillStyle = '#93603a'; c.fill(); ink(c, 2.5); rr(c, -22, -46, 44, 26, 5); c.fillStyle = '#e3b377'; c.fill(); ink(c); fruit(c, o || 'berry', 0, -33, 9); },
  reed: function (c, L) { c.lineCap = 'round'; [[-8, -30], [0, -40], [8, -28]].forEach(function (p) { c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.moveTo(p[0] * 0.5, 0); c.lineTo(p[0], p[1]); c.stroke(); c.lineWidth = 3; c.strokeStyle = L.bush2; c.stroke(); rr(c, p[0] - 4, p[1] - 9, 8, 16, 4); c.fillStyle = '#8a5a34'; c.fill(); ink(c, 2.2); }); },
  shell: function (c) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-13, -4, -10, -13); c.quadraticCurveTo(0, -21, 10, -13); c.quadraticCurveTo(13, -4, 0, 0); c.fillStyle = '#ffc9bd'; c.fill(); ink(c, 2.5); c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -1); c.lineTo(-5, -14); c.moveTo(0, -1); c.lineTo(5, -14); c.stroke(); }
};
// what stands along the edges of each farm: [name, x, y, size, extra]
var SCENE = [
  [['tree', 316, 166, 0.95, '#ef4f6b'], ['bush', 376, 164, 0.9], ['barn', 500, 164, 0.95], ['hay', 592, 164, 0.8], ['tree', 660, 162, 0.8], ['bush', 930, 162, 1, '#fff6e0'], ['tree', 1000, 164, 0.95, '#ef4f6b'], ['house', 1130, 164, 0.95], ['bush', 1212, 164, 0.9, '#ffd0c2'], ['tree', 1290, 166, 0.95], ['crate', 248, 410, 0.9, 'berry'], ['barrel', 244, 460, 0.8], ['bush', 1358, 420, 0.8], ['hay', 1352, 680, 0.8]],
  [['palm', 170, 134, 0.9], ['bush', 250, 132, 0.8], ['house', 466, 134, 0.88], ['palm', 600, 132, 0.75], ['bush', 716, 134, 0.8, '#fff6e0'], ['palm', 1040, 134, 0.75], ['bush', 1200, 132, 0.8], ['palm', 1290, 132, 0.9], ['palm', 1452, 136, 0.7], ['shell', 112, 620, 1], ['shell', 1496, 560, 1], ['barrel', 104, 330, 0.8], ['crate', 762, 330, 0.8, 'pear'], ['shell', 1000, 640, 0.9]],
  [['tree', 190, 124, 0.9, '#8a5bd0'], ['mill', 330, 124, 0.98], ['bush', 420, 122, 1], ['tree', 500, 122, 0.8], ['pine', 760, 124, 1.1], ['pine', 820, 120, 0.85], ['bush', 900, 124, 0.9, '#fff6e0'], ['tree', 1130, 124, 0.95], ['house', 1260, 124, 0.85], ['pine', 1370, 124, 1], ['pine', 1430, 126, 0.8], ['hay', 118, 640, 0.8], ['barrel', 1488, 360, 0.8], ['bush', 1486, 580, 0.8]],
  [['pine', 130, 126, 0.9], ['pine', 350, 122, 1.05], ['pine', 394, 128, 0.75], ['mill', 566, 106, 0.8], ['bush', 640, 102, 0.8], ['pine', 1020, 104, 0.9], ['bush', 1064, 108, 0.7], ['pine', 1212, 124, 0.95], ['mill', 1420, 124, 0.85], ['pine', 1480, 128, 0.7], ['bush', 546, 556, 0.8], ['crate', 1050, 556, 0.8, 'orange'], ['barrel', 1006, 556, 0.75]],
  [['shroom', 190, 128, 1.05, '#a36be0'], ['shroom', 246, 122, 0.65, '#e06ba8'], ['tree', 370, 122, 0.95], ['shroom', 600, 122, 0.85, '#4fb0d8'], ['house', 800, 124, 0.98], ['tree', 930, 122, 0.85], ['shroom', 1010, 124, 0.7, '#a36be0'], ['tree', 1260, 122, 0.95], ['shroom', 1370, 124, 1.05, '#e06ba8'], ['shroom', 1430, 128, 0.6, '#4fb0d8'], ['bush', 122, 640, 0.8], ['bush', 1480, 660, 0.8]],
  [['tree', 160, 118, 0.85], ['hay', 350, 114, 0.95], ['hay', 404, 116, 0.75], ['crow', 480, 114, 0.95], ['tree', 600, 112, 0.9], ['barn', 780, 114, 1], ['crate', 872, 114, 0.9, 'pumpkin'], ['tree', 960, 112, 0.85], ['crow', 1240, 114, 0.9], ['tree', 1460, 118, 0.8], ['hay', 108, 440, 0.8], ['barrel', 1490, 440, 0.8], ['hay', 1484, 560, 0.75]]
];
function patches(f) { // fruit come in rings: find each ring's middle
  var out = [], q, i; f.fruit.forEach(function (k) { var last = q && q.a[q.a.length - 1]; if (!last || Math.hypot(last.x - k.x, last.y - k.y) > 132) out.push(q = { a: [] }); q.a.push(k); });
  out.forEach(function (p) { p.x = p.y = 0; p.a.forEach(function (k) { p.x += k.x / p.a.length; p.y += k.y / p.a.length; }); p.rx = p.ry = 0; p.a.forEach(function (k) { p.rx = Math.max(p.rx, Math.abs(k.x - p.x)); p.ry = Math.max(p.ry, Math.abs(k.y - p.y)); }); }); return out;
}
function plant(c, kind, x, y, L) { // the bush a fruit grows on; it stays when the fruit is picked
  c.save(); c.translate(x, y + 9); el(c, 0, 5, 23, 9, 'rgba(50,30,30,.22)');
  if (kind === 'berry' || kind === 'pumpkin') { [[-20, 0, 0.35], [20, 0, -0.35], [-13, -11, 0.9], [13, -11, -0.9], [0, 5, 0]].forEach(function (p, i) { el(c, p[0], p[1], 12, 7.5, i % 2 ? L.bush2 : L.bush, p[2]); ink(c, 2.4); }); }
  else if (kind === 'glow') { [[-15, 0, 6], [15, 1, 5], [9, 6, 4]].forEach(function (p) { el(c, p[0], p[1], p[2], p[2] * 0.7, '#4fc9b4'); ink(c, 2); }); }
  else blobs(c, [[-15, -4, 11], [15, -4, 11], [0, -10, 15], [0, 0, 13]], L.bush, L.bush2, 2.3);
  c.restore();
}
function shapeOf(l, m, d, r) { return [l[0] - m, l[1] - m, l[2] + m * 2, l[3] + m * 2 + d, r]; }
function ground(c, f, i) { // painted once per farm onto its own picture
  var L = LOOK[i], r = rng(i * 77 + 5), k, q, gr, night = i === 4, P = patches(f);
  function R(l, m, d, rad) { rr(c, l[0] - m, l[1] - m, l[2] + m * 2, l[3] + m * 2 + d, rad); }
  c.globalAlpha = 0.28; f.land.forEach(function (l) { R(l, 40, 60, 86); c.fillStyle = L.sea2; c.fill(); }); c.globalAlpha = 0.5; f.land.forEach(function (l) { R(l, 22, 56, 70); c.fillStyle = L.sea2; c.fill(); }); c.globalAlpha = 1;
  f.land.forEach(function (l) { // the cliff
    var by = l[1] + l[3]; rr(c, l[0] - 9, l[1] + 10, l[2] + 18, l[3] + 40, 56); gr = c.createLinearGradient(0, by, 0, by + 50); gr.addColorStop(0, L.cliff); gr.addColorStop(1, L.cliff2); c.fillStyle = gr; c.fill(); c.save(); c.clip(); c.lineCap = 'round';
    for (k = l[0] + 10; k < l[0] + l[2]; k += 26 + r() * 40) { c.strokeStyle = 'rgba(40,20,30,.22)'; c.lineWidth = 4; c.beginPath(); c.moveTo(k, by + 16); c.lineTo(k + r() * 6 - 3, by + 26 + r() * 18); c.stroke(); el(c, k + 14, by + 24 + r() * 12, 7, 4, 'rgba(255,235,200,.2)'); }
    c.restore(); rr(c, l[0] - 9, l[1] - 9, l[2] + 18, l[3] + 22, 55); c.fillStyle = L.edge; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.35)'; rr(c, l[0] - 6, l[1] - 6, l[2] + 12, l[3] + 14, 52); c.stroke();
  });
  f.land.forEach(function (l) {
    rr(c, l[0] + 4, l[1] + 4, l[2] - 8, l[3] - 8, 46); c.save(); gr = c.createLinearGradient(l[0], l[1], l[0] + l[2] * 0.3, l[1] + l[3]); gr.addColorStop(0, L.gl); gr.addColorStop(0.35, L.g); gr.addColorStop(1, L.g2); c.fillStyle = gr; c.fill(); c.clip();
    c.globalAlpha = 0.32; c.fillStyle = L.g2; for (k = l[0] - l[3]; k < l[0] + l[2]; k += 170) { c.beginPath(); c.moveTo(k, l[1] + l[3]); c.lineTo(k + 85, l[1] + l[3]); c.lineTo(k + 85 + l[3] * 0.5, l[1]); c.lineTo(k + l[3] * 0.5, l[1]); c.fill(); }
    for (k = 0; k < l[2] * l[3] / 52000; k++) el(c, l[0] + r() * l[2], l[1] + r() * l[3], 50 + r() * 70, 26 + r() * 30, r() < 0.5 ? L.gl : L.g2); c.globalAlpha = 1;
    // paths from the cart, or from the bridge, to every patch
    var inside = function (p) { return p.x > l[0] && p.x < l[0] + l[2] && p.y > l[1] && p.y < l[1] + l[3]; }, from = [], cl = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    if (inside(f.home)) from.push({ x: f.home.x, y: f.home.y + 24 }); (f.bridges || []).forEach(function (b) { var x = b.r[0] + b.r[2] / 2, y = b.r[1] + b.r[3] / 2, X = cl(x, l[0], l[0] + l[2]), Y = cl(y, l[1], l[1] + l[3]); if (Math.hypot(X - x, Y - y) < 140) from.push({ x: X, y: Y, br: 1 }); });
    var roads = []; if (from.length) { var hub = from[0]; P.concat(f.giants).forEach(function (p) { if (inside(p)) roads.push([hub, p]); }); for (k = 1; k < from.length; k++) roads.push([hub, from[k]]); }
    [[46, 'rgba(90,60,30,.16)'], [38, L.path]].forEach(function (s) { c.lineWidth = s[0]; c.strokeStyle = s[1]; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = night ? 0.5 : 1; c.beginPath(); roads.forEach(function (z) { var mx = (z[0].x + z[1].x) / 2, my = (z[0].y + z[1].y) / 2, dx = z[1].x - z[0].x, dy = z[1].y - z[0].y; c.moveTo(z[0].x, z[0].y); c.quadraticCurveTo(mx - dy * 0.14, my + dx * 0.1, z[1].x, z[1].y); }); c.stroke(); c.globalAlpha = 1; if (inside(f.home)) el(c, f.home.x, f.home.y + 12, 72 + s[0] * 0.4, 56 + s[0] * 0.4, s[1]); });
    for (k = 0; k < l[2] * l[3] / 7000; k++) { var x = l[0] + 24 + r() * (l[2] - 48), y = l[1] + 26 + r() * (l[3] - 48); q = r(); if (Math.hypot(x - f.home.x, y - f.home.y) < 100) continue;
      if (q < 0.62) { c.strokeStyle = night ? 'rgba(150,215,220,.32)' : L.bush; c.globalAlpha = night ? 1 : 0.55; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 5, y); c.quadraticCurveTo(x - 7, y - 5, x - 10, y - 8); c.moveTo(x, y); c.lineTo(x + 1, y - 13); c.moveTo(x + 5, y); c.quadraticCurveTo(x + 7, y - 5, x + 11, y - 7); c.stroke(); c.globalAlpha = 1; }
      else if (q < 0.7) { el(c, x, y + 2, 8, 4, 'rgba(50,40,50,.18)'); el(c, x, y, 7, 5, night ? '#7f86a8' : '#d8d3c8'); el(c, x - 2, y - 2, 3, 2, 'rgba(255,255,255,.5)'); }
      else { var fc = night ? '#a9bcff' : q < 0.82 ? '#fffaf0' : q < 0.92 ? '#ffc3cf' : '#ffe07a', sz = 3 + r() * 1.6; el(c, x, y + 5, 7, 3, 'rgba(50,60,30,.15)'); for (var p = 0; p < 5; p++) el(c, x + Math.cos(p * TAU / 5) * sz * 1.25, y + Math.sin(p * TAU / 5) * sz * 1.25, sz, sz, fc); el(c, x, y, sz * 0.75, sz * 0.75, '#f0a33a'); } }
    c.restore(); c.save(); rr(c, l[0] + 4, l[1] + 4, l[2] - 8, l[3] - 8, 46); c.lineWidth = 5; c.strokeStyle = night ? 'rgba(140,190,210,.35)' : 'rgba(255,255,255,.28)'; c.stroke(); c.restore();
  });
  // soil under every patch, and a mound under every giant
  P.forEach(function (p) { var a = p.rx + 38, b = p.ry + 32, n; el(c, p.x, p.y + 12, a + 5, b + 4, 'rgba(60,40,20,.18)'); el(c, p.x, p.y + 8, a, b, L.soil2); el(c, p.x, p.y + 4, a - 3, b - 4, L.soil); c.save(); el(c, p.x, p.y + 4, a - 5, b - 6); c.clip(); c.lineWidth = 7; c.strokeStyle = L.soil2; c.globalAlpha = 0.55; for (n = -b; n < b; n += 21) { c.beginPath(); c.moveTo(p.x - a, p.y + n); c.quadraticCurveTo(p.x, p.y + n + 12, p.x + a, p.y + n); c.stroke(); } c.globalAlpha = 1; for (n = 0; n < 4; n++) { var sx = p.x + (n - 1.5) * Math.min(24, p.rx * 0.32), sy = p.y + 6 + (n % 2) * 9; c.lineWidth = 3; c.strokeStyle = L.bush2; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx - 2, sy - 6, sx - 7, sy - 8); c.moveTo(sx, sy); c.quadraticCurveTo(sx + 2, sy - 6, sx + 7, sy - 8); c.stroke(); } c.restore(); p.a.forEach(function (k) { plant(c, f.kind, k.x, k.y, L); }); });
  f.giants.forEach(function (g) { var R0 = 40 + Math.min(18, g.n * 3); el(c, g.x, g.y + R0 * 0.62, R0 * 1.55, R0 * 0.72, 'rgba(60,40,20,.18)'); el(c, g.x, g.y + R0 * 0.56, R0 * 1.45, R0 * 0.64, L.soil2); el(c, g.x, g.y + R0 * 0.5, R0 * 1.4, R0 * 0.58, L.soil); [[-1.12, 0.42, 0.3], [1.12, 0.42, -0.3], [-0.85, 0.75, 0.1], [0.85, 0.75, -0.1]].forEach(function (p, n) { el(c, g.x + p[0] * R0, g.y + p[1] * R0, R0 * 0.38, R0 * 0.2, n % 2 ? L.bush2 : L.bush, p[2]); ink(c, 3); }); });
  (f.rocks || []).forEach(function (k) { var a = k[2]; if (i === 0 || i === 2) { el(c, k[0], k[1] + 8, a + 12, a * 0.92 + 10, 'rgba(40,40,30,.16)'); for (q = 0; q < 14; q++) { var an = q / 14 * TAU; el(c, k[0] + Math.cos(an) * (a + 3), k[1] + Math.sin(an) * (a * 0.88 + 2), 11 + (q % 3) * 2, 8.5, q % 2 ? '#cfc6b8' : '#b7ad9f'); ink(c, 2.4); } gr = c.createRadialGradient(k[0], k[1] + 6, 4, k[0], k[1], a); gr.addColorStop(0, L.deep); gr.addColorStop(1, L.sea2); el(c, k[0], k[1], a - 2, a * 0.84, gr); ink(c, 2.4); el(c, k[0] - a * 0.32, k[1] - a * 0.36, a * 0.34, a * 0.1, 'rgba(255,255,255,.6)', -0.2); [[0.36, 0.2, 10], [0.12, 0.44, 8]].forEach(function (p, n) { c.beginPath(); c.moveTo(k[0] + a * p[0], k[1] + a * p[1]); c.ellipse(k[0] + a * p[0], k[1] + a * p[1], p[2], p[2] * 0.66, 0, 0.5, TAU - 0.1); c.closePath(); c.fillStyle = L.bush2; c.fill(); ink(c, 2); if (!n) { el(c, k[0] + a * p[0], k[1] + a * p[1] - 3, 4, 3.4, '#ffc3cf'); } }); c.save(); c.translate(k[0] - a * 0.9, k[1] + 4); PROP.reed(c, L); c.restore(); }
    else { el(c, k[0], k[1] + 16, a + 7, a * 0.72, 'rgba(40,40,60,.22)'); var S1 = night ? '#6a6a96' : '#a6a1b5', S2 = night ? '#8a8ab5' : '#cbc7d6'; c.beginPath(); c.moveTo(k[0] - a, k[1] + a * 0.42); c.quadraticCurveTo(k[0] - a * 1.05, k[1] - a * 0.5, k[0] - a * 0.3, k[1] - a * 0.88); c.quadraticCurveTo(k[0] + a * 0.7, k[1] - a, k[0] + a, k[1] + a * 0.1); c.quadraticCurveTo(k[0] + a, k[1] + a * 0.7, k[0], k[1] + a * 0.76); c.quadraticCurveTo(k[0] - a * 0.8, k[1] + a * 0.76, k[0] - a, k[1] + a * 0.42); c.closePath(); c.fillStyle = S1; c.fill(); ink(c, 3.5); el(c, k[0] - a * 0.2, k[1] - a * 0.44, a * 0.5, a * 0.26, S2, -0.2); el(c, k[0] + a * 0.42, k[1] + a * 0.2, a * 0.2, a * 0.1, 'rgba(40,30,60,.16)'); el(c, k[0] - a * 0.55, k[1] + a * 0.56, a * 0.3, a * 0.13, L.bush2); } });
  // fences along the front, then everything on the edges
  if (i === 0 || i === 2 || i === 5) f.land.forEach(function (l) { var y = l[1] + l[3] + 8, a = l[0] + 62, b = l[0] + l[2] - 62; [-20, -10].forEach(function (d) { rr(c, a - 8, y + d, b - a + 16, 6, 3); c.fillStyle = i === 5 ? '#b98a58' : '#fff4dc'; c.fill(); ink(c, 2.4); }); for (k = a; k <= b + 1; k += (b - a) / Math.round((b - a) / 74)) { rr(c, k - 5, y - 28, 10, 30, 4); c.fillStyle = i === 5 ? '#cf9f69' : '#fffaf0'; c.fill(); ink(c, 2.6); } });
  SCENE[i].slice().sort(function (a, b) { return a[2] - b[2]; }).forEach(function (s) { c.save(); c.translate(s[1], s[2]); c.scale(s[3], s[3]); PROP[s[0]](c, L, r, s[4] || night); c.restore(); });
}

/* ---------- fruit: painted once each, then stamped ---------- */
function fruitRaw(c, kind, r) {
  c.save(); var k = r / 16, i, gr; c.scale(k, k); c.lineWidth = 2.7; c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round';
  function rad(x, y, a, b, m) { gr = c.createRadialGradient(x, y, 1, x * 0.3, y * 0.3 + 2, 21); gr.addColorStop(0, a); gr.addColorStop(m || 0.5, b[0]); gr.addColorStop(1, b[1]); return gr; }
  function leaf() { c.beginPath(); c.moveTo(0, -13); c.lineTo(1, -18); c.stroke(); c.beginPath(); c.moveTo(1, -14); c.quadraticCurveTo(9, -26, 18, -18); c.quadraticCurveTo(11, -9, 1, -14); c.fillStyle = '#6cc15a'; c.fill(); c.stroke(); c.lineWidth = 1.4; c.beginPath(); c.moveTo(4, -15); c.lineTo(13, -17.5); c.stroke(); c.lineWidth = 2.7; }
  function shine(x, y) { el(c, x || -6, y || -5, 4.6, 3, 'rgba(255,255,255,.85)', -0.7); el(c, (x || -6) - 2.5, (y || -5) + 5.5, 1.5, 1.5, 'rgba(255,255,255,.7)'); }
  if (kind === 'berry') { c.beginPath(); c.moveTo(0, 17); c.bezierCurveTo(-21, 7, -18, -14, 0, -10); c.bezierCurveTo(18, -14, 21, 7, 0, 17); c.fillStyle = rad(-6, -6, '#ff9aa0', ['#f4485f', '#c0244a']); c.fill(); c.stroke(); [[-9, -2], [-3, 3], [4, -1], [10, 0], [-5, 8.5], [3, 9], [0, -5.5]].forEach(function (p) { el(c, p[0], p[1], 1.3, 1.9, '#ffe2a0'); }); c.beginPath(); c.moveTo(0, -8); [[-11, -8], [-8, -14], [-3, -12], [0, -18], [3, -12], [8, -14], [11, -8]].forEach(function (p) { c.lineTo(p[0], p[1]); }); c.closePath(); c.fillStyle = '#6cc15a'; c.fill(); c.lineWidth = 2.3; c.stroke(); shine(-9, -4); }
  else if (kind === 'pear') { c.beginPath(); c.moveTo(0, -15); c.bezierCurveTo(8, -15, 6, -5, 12, 2); c.bezierCurveTo(19, 13, 8, 17, 0, 17); c.bezierCurveTo(-8, 17, -19, 13, -12, 2); c.bezierCurveTo(-6, -5, -8, -15, 0, -15); c.fillStyle = rad(-5, 0, '#fff0a0', ['#f6d548', '#d3a427']); c.fill(); c.stroke(); el(c, 7, 8, 5, 5, 'rgba(240,120,70,.25)'); leaf(); shine(-6, 3); }
  else if (kind === 'plum') { el(c, 0, 1, 15.5, 15.5, rad(-6, -5, '#c39cf4', ['#8d5bd6', '#5b32a0'])); c.stroke(); c.beginPath(); c.arc(-10, 1, 14, -0.9, 0.9); c.strokeStyle = 'rgba(50,20,90,.4)'; c.lineWidth = 2; c.stroke(); c.strokeStyle = INK; c.lineWidth = 2.7; leaf(); shine(-7, -5); }
  else if (kind === 'orange') { el(c, 0, 1, 15.5, 15.5, rad(-6, -5, '#ffd08a', ['#ff9c38', '#e06d18'])); c.stroke(); [[5, 6], [9, 0], [1, 10], [-4, 7]].forEach(function (p) { el(c, p[0], p[1], 0.9, 0.9, 'rgba(160,70,0,.45)'); }); leaf(); shine(-7, -5); }
  else if (kind === 'glow') { c.beginPath(); c.moveTo(-6, 2); c.quadraticCurveTo(-5, 10, -8, 15); c.lineTo(8, 15); c.quadraticCurveTo(5, 10, 6, 2); c.closePath(); c.fillStyle = '#eafcf2'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-18, 3); c.bezierCurveTo(-16, -21, 16, -21, 18, 3); c.quadraticCurveTo(0, 8, -18, 3); c.closePath(); c.fillStyle = rad(-5, -7, '#c9fff0', ['#5fe8c8', '#25a99b']); c.fill(); c.stroke(); el(c, -8, -3, 3, 2.6, '#f2fffa'); el(c, 3, -9, 3.2, 2.7, '#f2fffa'); el(c, 10, -1, 2.4, 2, '#f2fffa'); }
  else if (kind === 'gold') { c.beginPath(); for (i = 0; i < 10; i++) { var a = i * TAU / 10 - TAU / 4, R = i % 2 ? 9 : 18; c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } c.closePath(); c.fillStyle = rad(-4, -5, '#fff6bf', ['#ffd742', '#f0a21c']); c.fill(); c.stroke(); shine(-4, -4); }
  else { c.beginPath(); c.moveTo(-1, -12); c.quadraticCurveTo(-3, -19, 4, -20); c.lineTo(6, -16); c.quadraticCurveTo(3, -16, 3, -12); c.closePath(); c.fillStyle = '#6a9a44'; c.fill(); c.stroke(); el(c, -9.5, 2, 9.5, 13, '#e56d1f'); c.stroke(); el(c, 9.5, 2, 9.5, 13, '#cf5a14'); c.stroke(); el(c, 0, 2, 9.5, 14.5, rad(-3, -5, '#ffc07a', ['#ff9236', '#e8701c'])); c.stroke(); shine(-3.5, -5); el(c, -12, -2, 2, 3.4, 'rgba(255,255,255,.5)', 0.3); }
  c.restore();
}
var STAMP = {}, maker = null;
function fruit(c, kind, x, y, r, sq) {
  if (r <= 0.3) return; c.save(); c.translate(x, y); if (sq) c.scale(1 + sq * 0.25, 1 - sq * 0.25);
  if (!maker) { fruitRaw(c, kind, r); c.restore(); return; }
  var big = r > 34, key = kind + (big ? 'B' : ''), R = big ? 96 : 40, im = STAMP[key]; if (!im) { var S = Math.ceil(R * 3); im = STAMP[key] = maker(S, S); var g = im.getContext('2d'); g.translate(S / 2, S / 2); fruitRaw(g, kind, R); }
  var w = r * 3; c.drawImage(im, -w / 2, -w / 2, w, w); c.restore();
}

/* hats: 0 bucket, then unlocked ones */
var HATS = ['Bucket hat', 'Leaf', 'Captain', 'Four of a kind', 'Goose', 'Gold star', 'Propeller', 'Lantern', 'Crown', 'Pumpkin', 'Sprout halo', 'Calendar'];
function hat(c, h, t) {
  c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round';
  if (h === 0) { c.beginPath(); c.moveTo(-13, -24); c.lineTo(-9, -38); c.lineTo(9, -38); c.lineTo(13, -24); c.closePath(); c.fillStyle = '#fff1d6'; c.fill(); c.stroke(); el(c, 0, -23, 20, 5, '#fff1d6'); c.stroke(); }
  else if (h === 1) { c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(-4, -44, 16, -44); c.quadraticCurveTo(18, -28, 0, -24); c.fillStyle = '#6cc15e'; c.fill(); c.stroke(); }
  else if (h === 2) { rr(c, -15, -40, 30, 14, 6); c.fillStyle = '#fff'; c.fill(); c.stroke(); rr(c, -13, -29, 26, 6, 2); c.fillStyle = '#2f5fa8'; c.fill(); c.stroke(); el(c, 4, -22, 14, 3, '#223a66'); el(c, 0, -34, 3, 3, '#ffd447'); }
  else if (h === 3) { for (var i = 0; i < 4; i++) { el(c, -12 + i * 8, -28 - (i % 2) * 5, 5, 6, hue(i * 2)); c.stroke(); } }
  else if (h === 4) { el(c, 0, -28, 13, 8, '#fff'); c.stroke(); rr(c, 6, -46, 7, 18, 3); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(13, -44); c.lineTo(22, -41); c.lineTo(13, -38); c.fillStyle = '#ff9a3d'; c.fill(); c.stroke(); }
  else if (h === 5) { fruit(c, 'gold', 0, -36, 15); }
  else if (h === 6) { c.beginPath(); c.arc(0, -22, 14, Math.PI, 0); c.closePath(); c.fillStyle = '#4fb3e8'; c.fill(); c.stroke(); var w = Math.cos(t * 18) * 16; c.beginPath(); c.moveTo(0, -36); c.lineTo(0, -42); c.stroke(); el(c, 0, -43, Math.abs(w) + 3, 3, '#ffd447'); c.stroke(); }
  else if (h === 7) { rr(c, -9, -44, 18, 18, 5); c.fillStyle = '#ffe28a'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-11, -44); c.lineTo(0, -52); c.lineTo(11, -44); c.closePath(); c.fillStyle = '#4a4680'; c.fill(); c.stroke(); }
  else if (h === 8) { c.beginPath(); c.moveTo(-14, -23); c.lineTo(-16, -40); c.lineTo(-7, -32); c.lineTo(0, -43); c.lineTo(7, -32); c.lineTo(16, -40); c.lineTo(14, -23); c.closePath(); c.fillStyle = '#ffd447'; c.fill(); c.stroke(); }
  else if (h === 9) { fruit(c, 'pumpkin', 0, -33, 15); }
  else if (h === 10) { c.beginPath(); c.ellipse(0, -36, 16, 5, 0, 0, TAU); c.lineWidth = 7; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#a7f07a'; c.stroke(); }
  else if (h === 11) { rr(c, -13, -46, 26, 22, 3); c.fillStyle = '#fff'; c.fill(); c.stroke(); rr(c, -13, -46, 26, 7, 3); c.fillStyle = '#ef4f6b'; c.fill(); c.stroke(); c.fillStyle = INK; for (var j = 0; j < 6; j++) c.fillRect(-9 + (j % 3) * 7, -35 + (j > 2 ? 5 : 0), 3, 3); }
}

/* the bean: b = {x,y,walk,mv,face,stun,cheer,nap}, col body colour, o.n how many fruit it carries */
function bean(c, b, col, o) {
  o = o || {}; var t = o.t || 0, id = (b.x * 0.013 + (o.hat || 0)) % 6, step = Math.sin(b.walk * 0.09), bob = b.mv ? Math.abs(step) * 5 : Math.sin(t * 3 + id * 5) * 1.2, st = b.stun > 0, hop = b.cheer > 0 ? Math.abs(Math.sin(b.cheer * 10)) * 13 : 0, f = b.face * 4, up = o.n > 0 || b.cheer > 0 || o.strain;
  c.save(); c.translate(b.x + (o.strain ? Math.sin(t * 45) * 1.4 : 0), b.y); if (o.s) c.scale(o.s, o.s);
  el(c, 0, 4, 20 - hop * 0.4, 8 - hop * 0.15, 'rgba(40,30,60,.24)');
  if (o.me) { c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(0, 4, 27, 12, 0, 0, TAU); c.stroke(); }
  c.lineCap = 'round'; c.translate(0, -hop); var s = b.mv ? step * 6 : 0;
  el(c, -7, 2 + (s > 0 ? -s * 0.6 : 0), 6.5, 4.8, INK); el(c, 7, 2 + (s < 0 ? s * 0.6 : 0), 6.5, 4.8, INK);
  c.translate(0, -bob); if (st) c.rotate(Math.sin(t * 30) * 0.18); else if (b.mv) c.rotate(b.face * 0.07); var q = b.mv ? Math.cos(b.walk * 0.18) * 0.035 : Math.sin(t * 3 + id * 5) * 0.015; c.scale(1 + q, 1 - q);
  function arm(k) { var x0 = k * 15, y0 = -15, x1 = up ? k * 20 : k * 21 + (b.mv ? step * 3 : 0), y1 = up ? -36 + Math.sin(t * 14 + k) * (b.cheer > 0 ? 3 : 0.6) : -6 + (b.mv ? step * k * 6 : 0); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(k * 24, (y0 + y1) / 2, x1, y1); c.lineWidth = 10.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5.4; c.strokeStyle = col; c.stroke(); }
  if (!up) { arm(-1); arm(1); }
  rr(c, -17, -38, 34, 40, 17); c.fillStyle = col; c.fill(); c.save(); c.clip(); el(c, 6, 4, 24, 12, 'rgba(70,20,70,.13)'); el(c, 0, 0, 12, 12, 'rgba(255,255,255,.38)'); el(c, -9, -28, 9, 7, 'rgba(255,255,255,.34)', -0.5); c.restore(); rr(c, -17, -38, 34, 40, 17); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  if (up) { arm(-1); arm(1); }
  el(c, f - 11, -14.5, 3.4, 2.2, 'rgba(255,90,110,.45)'); el(c, f + 11, -14.5, 3.4, 2.2, 'rgba(255,90,110,.45)'); c.strokeStyle = INK;
  if (st) { c.lineWidth = 2.5; [-6, 6].forEach(function (x) { c.beginPath(); c.moveTo(x + f - 3, -23); c.lineTo(x + f + 3, -17); c.moveTo(x + f + 3, -23); c.lineTo(x + f - 3, -17); c.stroke(); }); }
  else if (b.nap || (!b.cheer && (t + id) % 3.7 < 0.12)) { c.lineWidth = 2.5; [-6, 6].forEach(function (x) { c.beginPath(); c.moveTo(x + f - 3, -19); c.lineTo(x + f + 3, -19); c.stroke(); }); }
  else if (b.cheer > 0) { c.lineWidth = 2.8; [-6.5, 6.5].forEach(function (x) { c.beginPath(); c.arc(x + f, -18, 3.4, Math.PI, 0); c.stroke(); }); }
  else { el(c, f - 6, -20, 3.4, 4.7, INK); el(c, f + 6, -20, 3.4, 4.7, INK); el(c, f - 5, -21.8, 1.3, 1.7, '#fff'); el(c, f + 7, -21.8, 1.3, 1.7, '#fff'); }
  if (b.cheer > 0) { c.beginPath(); c.arc(f, -14.5, 4.4, 0, Math.PI); c.closePath(); c.fillStyle = '#8a2f45'; c.fill(); c.lineWidth = 2; c.stroke(); } else if (!st && !b.nap) { c.lineWidth = 2; c.beginPath(); c.arc(f, -15.5, 2.6, 0.25, Math.PI - 0.25); c.stroke(); }
  c.save(); c.translate(0, -9); hat(c, o.hat || 0, t); c.restore();
  if (o.strain) for (var d = 0; d < 3; d++) { var dk = (t * 1.6 + d / 3) % 1, dx = (d - 1) * 16 + (d - 1) * dk * 14; c.globalAlpha = 1 - dk; c.beginPath(); c.moveTo(dx, -46 - dk * 20); c.quadraticCurveTo(dx + 5, -36 - dk * 20, dx, -34 - dk * 20); c.quadraticCurveTo(dx - 5, -36 - dk * 20, dx, -46 - dk * 20); c.fillStyle = '#8fdcf5'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); } c.globalAlpha = 1;
  c.restore();
}
function stack(c, b, kind, skip, t) { // fruit carried on the head; skip is how many are still in the air
  var n = b.stack.length - (skip || 0), sway = Math.max(-1, Math.min(1, (b.x - b.px) / 6)), i; b.sw = (b.sw || 0) + (sway - (b.sw || 0)) * 0.15;
  var gap = n > 10 ? 9 : 13; for (i = 0; i < n; i++) fruit(c, kind, b.x - b.sw * i * i * 0.5 + Math.sin(t * 6 + i) * 0.8, b.y - 56 - i * gap, 11.5);
}
function goose(c, x, y, dir, t, vert) {
  c.save(); c.translate(x, y); var w = Math.sin(t * 12); el(c, 0, 6, 26, 9, 'rgba(40,30,60,.24)'); c.rotate(w * 0.05); if (!vert) c.scale(dir, 1);
  c.lineCap = c.lineJoin = 'round'; el(c, -6, 4 + w * 3, 7, 4, '#ff9a3d'); ink(c, 2); el(c, 8, 4 - w * 3, 7, 4, '#ff9a3d'); ink(c, 2);
  poly(c, [-20, -18, -36, -26, -28, -10], '#fff'); ink(c); el(c, 0, -14, 25, 17, '#fff'); ink(c); el(c, 3, -5, 17, 6, 'rgba(120,130,180,.2)');
  c.beginPath(); c.moveTo(12, -22); c.quadraticCurveTo(17, -44, 14, -48); c.lineWidth = 16; c.strokeStyle = INK; c.stroke(); c.lineWidth = 10; c.strokeStyle = '#fff'; c.stroke();
  c.save(); c.translate(-4, -16); c.rotate(-0.15 + w * 0.1); el(c, 0, 0, 15, 9, '#e3e7f3'); ink(c, 2.6); c.restore();
  el(c, 16, -52, 10.5, 9.5, '#fff'); ink(c); el(c, 13, -47, 8, 5, '#fff'); poly(c, [24, -57, 40, -50, 24, -45], '#ff9a3d'); ink(c); el(c, 19, -53, 2.3, 3, INK); el(c, 19.7, -54, 0.8, 1, '#fff'); c.lineWidth = 3.4; c.beginPath(); c.moveTo(12, -62); c.lineTo(23, -57); c.stroke();
  c.restore();
}
function cart(c, h, t, i, pulse, o) { // the stall; it grows with your recipes
  o = o || {}; var lv = o.lv || 0, s, night = i === 4, fr = o.kind || 'berry';
  var fill = o.fill || 0, lift = o.lift || 0, pile = Math.round(Math.min(1, fill) * 30); c.save(); c.translate(h.x, h.y); c.setLineDash([14, 12]); c.lineDashOffset = -t * 14; c.lineWidth = 5; c.strokeStyle = o.near ? '#ffd447' : night ? 'rgba(255,240,190,.6)' : 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(0, 0, 80, 67, 0, 0, TAU); c.stroke(); c.setLineDash([]);
  c.translate(0, -4); el(c, 0, 18, 62 * (1 - lift * 0.5), 15 * (1 - lift * 0.5), 'rgba(40,30,60,.24)'); c.translate(Math.sin(t * 2) * lift * 14, -lift * lift * 1100); if (o.shake) c.rotate(Math.sin(t * 40) * 0.05 * o.shake);
  if (o.balloon > 0) { c.save(); c.translate(0, -100); c.scale(o.balloon, o.balloon); c.lineWidth = 3; c.strokeStyle = INK; [-30, -10, 10, 30].forEach(function (x) { c.beginPath(); c.moveTo(x * 1.2, 24); c.lineTo(x * 1.7, -50); c.stroke(); }); c.beginPath(); c.moveTo(-52, -52); c.bezierCurveTo(-130, -130, -90, -250, 0, -250); c.bezierCurveTo(90, -250, 130, -130, 52, -52); c.closePath(); c.fillStyle = '#ff6f52'; c.fill(); c.save(); c.clip(); c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(-20, -40); c.bezierCurveTo(-66, -120, -46, -230, 0, -252); c.bezierCurveTo(46, -230, 66, -120, 20, -40); c.fill(); c.fillStyle = '#ffd447'; c.fillRect(-120, -132, 240, 20); el(c, -48, -196, 22, 34, 'rgba(255,255,255,.35)', 0.4); c.restore(); c.beginPath(); c.moveTo(-52, -52); c.bezierCurveTo(-130, -130, -90, -250, 0, -250); c.bezierCurveTo(90, -250, 130, -130, 52, -52); c.closePath(); ink(c, 4); c.restore(); }
  var st = o.stamp || function (k, x, y, w, h, z, fn) { fn(c); };
  if (lv > 0) st('crates' + Math.min(2, lv) + fr, -90, -50, 180, 76, 2, function (c) {
  if (lv > 0) { c.save(); c.translate(-62, 14); c.scale(0.86, 0.86); PROP.crate(c, null, null, fr); c.restore(); }
  if (lv > 1) { c.save(); c.translate(64, 14); c.scale(0.86, 0.86); PROP.barrel(c); fruit(c, fr, -5, -38, 9); fruit(c, fr, 6, -39, 9); c.restore(); } });
  var k = 1 + (pulse || 0) * 0.1; c.scale(k * 1.08, (2 - k) * 1.08); c.lineWidth = 3; c.strokeStyle = INK;
  st('cartback', -44, -70, 88, 62, 2.4, function (c) { [-34, 28].forEach(function (x) { rr(c, x, -62, 7, 48, 2); c.fillStyle = '#d9a26b'; c.fill(); c.stroke(); });
  c.fillStyle = 'rgba(60,30,50,.28)'; c.fillRect(-27, -58, 55, 38); }); for (s = 0; s < Math.min(15, pile); s++) fruit(c, fr, (s % 5 - 2) * 11.5 + (Math.floor(s / 5) % 2) * 4 - 2, -24 - Math.floor(s / 5) * 10, 9.5);
  st('cartfront', -60, -92, 120, 128, 2.4, function (c) { rr(c, -43, -20, 86, 36, 6); c.fillStyle = '#c98a52'; c.fill(); ink(c, 3.2); c.fillStyle = '#e3b377'; rr(c, -40, -18, 80, 8, 3); c.fill(); c.strokeStyle = 'rgba(90,45,20,.5)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-41, -1); c.lineTo(41, -1); c.moveTo(-14, -8); c.lineTo(-14, 14); c.moveTo(14, -8); c.lineTo(14, 14); c.stroke();
  [-27, 27].forEach(function (x) { el(c, x, 17, 13, 13, '#8a5530'); ink(c, 3); el(c, x, 17, 8, 8, '#b9784a'); c.lineWidth = 2; c.strokeStyle = INK; c.beginPath(); c.moveTo(x - 8, 17); c.lineTo(x + 8, 17); c.moveTo(x, 9); c.lineTo(x, 25); c.stroke(); el(c, x, 17, 3.4, 3.4, '#ffd9a0'); });
  c.strokeStyle = INK; for (s = 0; s < 7; s++) { var X = -52.5 + s * 15; c.beginPath(); c.moveTo(X + (3 - s) * 1.6 + 1.5, -84); c.lineTo(X + 15 + (2 - s) * 1.6 + 1.5, -84); c.lineTo(X + 15, -60); c.arc(X + 7.5, -60, 7.5, 0, Math.PI); c.closePath(); c.fillStyle = s % 2 ? '#fffaf0' : '#ff6f52'; c.fill(); c.lineWidth = 2.8; c.stroke(); } c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-44, -82, 88, 5); });
  for (s = 15; s < pile; s++) { var pr = s < 21 ? 0 : s < 26 ? 1 : s < 29 ? 2 : 3, pi = s - [15, 21, 26, 29][pr], pn = [6, 5, 3, 1][pr]; fruit(c, fr, (pi - (pn - 1) / 2) * 13.5, -91 - pr * 11, 10.5); }
  if (lv > 2 && pile < 16) { el(c, 0, -92, 15, 15, '#ffd447'); ink(c, 3); el(c, 0, -92, 10, 10, '#ffe98f'); fruit(c, 'gold', 0, -92, 8); }
  if (night) { el(c, 0, -46, 6, 7, '#ffe28a'); ink(c, 2.4); }
  c.restore();
}
function face(c, x, y, r, awake, t) { // giants doze until somebody turns up
  c.save(); c.translate(x, y); c.scale(r / 40, r / 40); c.strokeStyle = INK; c.lineCap = 'round'; if (awake) { [-9, 9].forEach(function (k) { el(c, k, 2, 4.2, 5.4, INK); el(c, k + 1.3, 0, 1.6, 2, '#fff'); }); el(c, 0, 11, 3, 3.6, INK); } else { c.lineWidth = 3; [-9, 9].forEach(function (k) { c.beginPath(); c.arc(k, 1, 4.4, 0.2, Math.PI - 0.2); c.stroke(); }); c.lineWidth = 2.4; c.beginPath(); c.arc(0, 8, 3, 0.2, Math.PI - 0.2); c.stroke(); } el(c, -16, 9, 4, 2.6, 'rgba(255,255,255,.35)'); el(c, 16, 9, 4, 2.6, 'rgba(255,255,255,.35)'); c.restore();
}
function coin(c, x, y, r) { el(c, x, y, r, r, '#ffc72e'); c.lineWidth = Math.max(1.5, r * 0.16); c.strokeStyle = '#a86a12'; c.stroke(); el(c, x, y, r * 0.62, r * 0.62, '#ffe184'); c.fillStyle = '#c98a1c'; rr(c, x - r * 0.13, y - r * 0.4, r * 0.26, r * 0.8, r * 0.1); c.fill(); }

function icon(c, id, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s / 32, s / 32); c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round';
  if (id === 'crew') { bean(c, { x: -8, y: 13, walk: 0, mv: 0, face: 1 }, hue(2), { s: 0.55, hat: 0 }); bean(c, { x: 8, y: 15, walk: 0, mv: 0, face: 1 }, hue(5), { s: 0.62, hat: 0 }); }
  else if (id === 'basket') { c.beginPath(); c.arc(0, -2, 12, Math.PI, 0); c.stroke(); c.beginPath(); c.moveTo(-15, -2); c.lineTo(15, -2); c.lineTo(11, 13); c.lineTo(-11, 13); c.closePath(); c.fillStyle = '#d9a05b'; c.fill(); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(-12, 5); c.lineTo(12, 5); c.moveTo(-4, -2); c.lineTo(-3, 13); c.moveTo(5, -2); c.lineTo(4, 13); c.stroke(); }
  else if (id === 'speed') { c.beginPath(); c.moveTo(-9, -13); c.lineTo(3, -13); c.lineTo(3, 1); c.quadraticCurveTo(15, 2, 14, 12); c.lineTo(-9, 12); c.closePath(); c.fillStyle = '#ff7a59'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-16, -6); c.lineTo(-12, -6); c.moveTo(-17, 2); c.lineTo(-12, 2); c.stroke(); }
  else if (id === 'value') { c.beginPath(); c.moveTo(-13, -4); c.lineTo(-3, -14); c.lineTo(13, -14); c.lineTo(13, 2); c.lineTo(2, 13); c.closePath(); c.fillStyle = '#ffd447'; c.fill(); c.stroke(); el(c, 7, -8, 2.4, 2.4, INK); }
  else if (id === 'day') { el(c, 0, 0, 14, 14, '#fff6e0'); c.stroke(); c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 0); c.lineTo(6, 4); c.stroke(); }
  else if (id === 'reach') { c.beginPath(); c.arc(0, 2, 11, Math.PI, 0); c.lineWidth = 9; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#6fb7ea'; c.stroke(); c.lineWidth = 3; c.strokeStyle = INK; el(c, -11, 7, 5, 6, '#ffd9c2'); c.stroke(); el(c, 11, 7, 5, 6, '#ffd9c2'); c.stroke(); }
  else if (id === 'sound' || id === 'mute') { c.beginPath(); c.moveTo(-13, -5); c.lineTo(-6, -5); c.lineTo(2, -12); c.lineTo(2, 12); c.lineTo(-6, 5); c.lineTo(-13, 5); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.beginPath(); if (id === 'sound') { c.arc(3, 0, 7, -0.9, 0.9); c.moveTo(11, -9); c.arc(3, 0, 12, -0.85, 0.85); } else { c.moveTo(7, -5); c.lineTo(15, 5); c.moveTo(15, -5); c.lineTo(7, 5); } c.stroke(); }
  else if (id === 'menu') { bean(c, { x: 0, y: 16, walk: 0, mv: 0, face: 1 }, '#ff7a59', { s: 0.72, hat: 0 }); }
  else if (id === 'lock') { c.beginPath(); c.arc(0, -4, 7, Math.PI, 0); c.lineTo(7, 0); c.moveTo(-7, -4); c.lineTo(-7, 0); c.stroke(); rr(c, -11, -1, 22, 15, 4); c.fillStyle = '#d8d2de'; c.fill(); c.stroke(); }
  else if (id === 'seed') { c.beginPath(); c.moveTo(0, -14); c.bezierCurveTo(16, -4, 10, 14, 0, 14); c.bezierCurveTo(-10, 14, -16, -4, 0, -14); c.fillStyle = '#a7d76a'; c.fill(); c.stroke(); }
  else if (id === 'x') { c.lineWidth = 5; c.beginPath(); c.moveTo(-8, -8); c.lineTo(8, 8); c.moveTo(8, -8); c.lineTo(-8, 8); c.stroke(); }
  c.restore();
}
root.YA = { LOOK: LOOK, INK: INK, HATS: HATS, rr: rr, el: el, hue: hue, ground: ground, fruit: fruit, hat: hat, bean: bean, stack: stack, face: face, PROP: PROP, SCENE: SCENE, setMaker: function (f) { maker = f; STAMP = {}; }, poly: poly, ink: ink, goose: goose, cart: cart, coin: coin, icon: icon, TAU: TAU };
})(typeof window !== 'undefined' ? window : globalThis);
