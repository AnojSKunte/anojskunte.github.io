/* All drawing of things. Every shape here is made in code for this game. */
(function (root) {
'use strict';
var TAU = Math.PI * 2, INK = '#3a2a3f';
var LOOK = [
  { sea: '#3f9ea6', sea2: '#56b3b8', g: '#aed672', g2: '#a2cc66', edge: '#cfa668', cliff: '#9c7349' },
  { sea: '#2f86b0', sea2: '#479bc2', g: '#c9dd80', g2: '#bdd272', edge: '#e2c58a', cliff: '#ae8a57' },
  { sea: '#5aa595', sea2: '#6fb7a7', g: '#97d08f', g2: '#8ac583', edge: '#c9b27a', cliff: '#8d7a50' },
  { sea: '#8093d6', sea2: '#95a6e2', g: '#e0d489', g2: '#d5c87a', edge: '#caa07a', cliff: '#946c58' },
  { sea: '#1d2350', sea2: '#2a3168', g: '#4c7088', g2: '#45677f', edge: '#6b6a92', cliff: '#3c3a63' },
  { sea: '#c26a45', sea2: '#d07d57', g: '#ecc266', g2: '#e2b657', edge: '#b98146', cliff: '#7f5132' }
];
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function el(c, x, y, a, b, f, rot) { c.beginPath(); c.ellipse(x, y, a, b, rot || 0, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } }
function rng(s) { return function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
function hue(d) { return 'hsl(' + (d * 47 + 190) % 360 + ',62%,68%)'; }

function ground(c, f, i) { // drawn once per farm onto its own picture
  var L = LOOK[i], r = rng(i * 77 + 5), k, q;
  f.land.forEach(function (l) { rr(c, l[0] - 26, l[1] - 26, l[2] + 52, l[3] + 82, 70); c.fillStyle = L.sea2; c.fill(); });
  f.land.forEach(function (l) { rr(c, l[0] - 8, l[1] + 10, l[2] + 16, l[3] + 28, 54); c.fillStyle = L.cliff; c.fill(); });
  f.land.forEach(function (l) { rr(c, l[0] - 8, l[1] - 8, l[2] + 16, l[3] + 20, 54); c.fillStyle = L.edge; c.fill(); });
  f.land.forEach(function (l) {
    rr(c, l[0] + 4, l[1] + 4, l[2] - 8, l[3] - 8, 46); c.fillStyle = L.g; c.fill(); c.save(); c.clip(); c.fillStyle = L.g2;
    for (k = l[0] - l[3]; k < l[0] + l[2]; k += 150) { c.beginPath(); c.moveTo(k, l[1] + l[3]); c.lineTo(k + 75, l[1] + l[3]); c.lineTo(k + 75 + l[3] * 0.5, l[1]); c.lineTo(k + l[3] * 0.5, l[1]); c.fill(); }
    for (k = 0; k < l[2] * l[3] / 9000; k++) { var x = l[0] + 24 + r() * (l[2] - 48), y = l[1] + 24 + r() * (l[3] - 48); q = r();
      if (q < 0.7) { c.strokeStyle = i === 4 ? 'rgba(160,220,220,.25)' : 'rgba(60,110,50,.28)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x - 9, y - 9); c.moveTo(x, y); c.lineTo(x, y - 13); c.moveTo(x + 6, y); c.lineTo(x + 9, y - 8); c.stroke(); }
      else { for (var p = 0; p < 5; p++) el(c, x + Math.cos(p * TAU / 5) * 5, y + Math.sin(p * TAU / 5) * 5, 4, 4, i === 4 ? 'rgba(170,190,255,.55)' : q < 0.85 ? '#fff6e0' : '#ffd0c2'); el(c, x, y, 3, 3, '#e9a83b'); } }
    c.restore();
  });
  (f.rocks || []).forEach(function (k) { el(c, k[0], k[1] + 14, k[2] + 6, k[2] * 0.8, 'rgba(40,40,60,.18)'); if (i === 0 || i === 2) { el(c, k[0], k[1], k[2] + 8, k[2] * 0.92 + 6, L.edge); el(c, k[0], k[1], k[2], k[2] * 0.86, L.sea); el(c, k[0] - k[2] * 0.3, k[1] - k[2] * 0.3, k[2] * 0.35, k[2] * 0.12, 'rgba(255,255,255,.45)'); } else { el(c, k[0], k[1], k[2], k[2] * 0.9, '#8f8aa5'); el(c, k[0] - 6, k[1] - 10, k[2] * 0.72, k[2] * 0.55, '#aaa6bf'); } });
}

function fruit(c, kind, x, y, r, sq) {
  c.save(); c.translate(x, y); if (sq) c.scale(1 + sq * 0.25, 1 - sq * 0.25); var k = r / 16; c.scale(k, k);
  c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round';
  function leaf(col) { c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(10, -25, 17, -17); c.quadraticCurveTo(10, -9, 0, -13); c.fillStyle = col || '#5fae57'; c.fill(); c.stroke(); }
  function shine() { el(c, -6, -5, 4, 3, 'rgba(255,255,255,.65)', -0.6); }
  if (kind === 'berry') { c.beginPath(); c.moveTo(0, 16); c.bezierCurveTo(-20, 6, -17, -14, 0, -10); c.bezierCurveTo(17, -14, 20, 6, 0, 16); c.fillStyle = '#ef4f6b'; c.fill(); c.stroke(); [[-6, 0], [6, 0], [0, 7], [0, -4]].forEach(function (p) { el(c, p[0], p[1], 1.6, 2.2, '#ffd9a0'); }); leaf(); }
  else if (kind === 'pear') { c.beginPath(); c.moveTo(0, -15); c.bezierCurveTo(8, -15, 6, -5, 12, 2); c.bezierCurveTo(19, 13, 8, 17, 0, 17); c.bezierCurveTo(-8, 17, -19, 13, -12, 2); c.bezierCurveTo(-6, -5, -8, -15, 0, -15); c.fillStyle = '#f2d14b'; c.fill(); c.stroke(); leaf(); shine(); }
  else if (kind === 'plum') { el(c, 0, 1, 15, 15, '#8a5bd0'); c.stroke(); c.beginPath(); c.arc(-9, 1, 13, -0.9, 0.9); c.strokeStyle = 'rgba(50,20,90,.4)'; c.stroke(); c.strokeStyle = INK; leaf(); shine(); }
  else if (kind === 'orange') { el(c, 0, 1, 15, 15, '#ff9a3d'); c.stroke(); leaf(); shine(); }
  else if (kind === 'glow') { c.beginPath(); c.moveTo(-6, 2); c.lineTo(-7, 15); c.lineTo(7, 15); c.lineTo(6, 2); c.fillStyle = '#eafcf2'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-17, 3); c.bezierCurveTo(-15, -19, 15, -19, 17, 3); c.closePath(); c.fillStyle = '#5fe3c4'; c.fill(); c.stroke(); el(c, -6, -5, 3, 3, '#eafff5'); el(c, 5, -7, 2.4, 2.4, '#eafff5'); }
  else if (kind === 'gold') { for (var i = 0; i < 5; i++) { c.beginPath(); } c.beginPath(); for (i = 0; i < 10; i++) { var a = i * TAU / 10 - TAU / 4, R = i % 2 ? 8 : 18; c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } c.closePath(); c.fillStyle = '#ffd447'; c.fill(); c.stroke(); shine(); }
  else { el(c, -8, 2, 10, 13, '#ee7b2b'); c.stroke(); el(c, 8, 2, 10, 13, '#ee7b2b'); c.stroke(); el(c, 0, 2, 9, 14, '#ff9140'); c.stroke(); rr(c, -3, -18, 6, 8, 2); c.fillStyle = '#5b8a3c'; c.fill(); c.stroke(); shine(); }
  c.restore();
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

/* the bean: b = {x,y,walk,mv,face,stun,cheer,nap}, col body colour */
function bean(c, b, col, o) {
  o = o || {}; var t = o.t || 0, bob = b.mv ? Math.abs(Math.sin(b.walk * 0.045)) * 5 : Math.sin(t * 3 + b.x) * 1.2, st = b.stun > 0;
  c.save(); c.translate(b.x, b.y); if (o.s) c.scale(o.s, o.s);
  el(c, 0, 4, 20, 8, 'rgba(40,30,60,.22)');
  if (o.me) { c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(0, 4, 27, 12, 0, 0, TAU); c.stroke(); }
  c.lineWidth = 3; c.strokeStyle = INK; var s = b.mv ? Math.sin(b.walk * 0.09) * 6 : 0;
  el(c, -7, 2 + (s > 0 ? -s * 0.6 : 0), 6, 4.5, INK); el(c, 7, 2 + (s < 0 ? s * 0.6 : 0), 6, 4.5, INK);
  c.translate(0, -bob); if (st) c.rotate(Math.sin(t * 30) * 0.18); if (b.cheer > 0) { var q = Math.sin(b.cheer * 16) * 0.08; c.scale(1 - q, 1 + q); }
  rr(c, -17, -38, 34, 40, 17); c.fillStyle = col; c.fill(); c.save(); c.clip(); el(c, 0, 2, 13, 14, 'rgba(255,255,255,.35)'); el(c, -14, -18, 8, 26, 'rgba(255,255,255,.14)'); c.restore(); rr(c, -17, -38, 34, 40, 17); c.stroke();
  var f = b.face * 4; if (st) { c.lineWidth = 2.5; [-6, 6].forEach(function (x) { c.beginPath(); c.moveTo(x + f - 3, -23); c.lineTo(x + f + 3, -17); c.moveTo(x + f + 3, -23); c.lineTo(x + f - 3, -17); c.stroke(); }); }
  else if (b.nap) { c.lineWidth = 2.5; [-6, 6].forEach(function (x) { c.beginPath(); c.moveTo(x + f - 3, -19); c.lineTo(x + f + 3, -19); c.stroke(); }); }
  else { el(c, f - 6, -20, 3, 4.2, INK); el(c, f + 6, -20, 3, 4.2, INK); el(c, f - 5, -21.5, 1, 1.4, '#fff'); el(c, f + 7, -21.5, 1, 1.4, '#fff'); }
  if (b.cheer > 0) { c.beginPath(); c.arc(f, -14, 4, 0, Math.PI); c.fillStyle = INK; c.fill(); }
  c.save(); c.translate(0, -9); hat(c, o.hat || 0, t); c.restore();
  c.restore();
}
function stack(c, b, kind, kindGold, t) { // fruit carried on the head
  var n = b.stack.length, sway = Math.max(-1, Math.min(1, (b.x - b.px) / 6)), i; b.sw = (b.sw || 0) + (sway - (b.sw || 0)) * 0.15;
  var gap = n > 10 ? 9 : 13; for (i = 0; i < n; i++) fruit(c, kind, b.x - b.sw * i * i * 0.5 + Math.sin(t * 6 + i) * 0.8, b.y - 56 - i * gap, 11);
}
function goose(c, x, y, dir, t, vert) {
  c.save(); c.translate(x, y); c.lineWidth = 3; c.strokeStyle = INK; el(c, 0, 6, 26, 9, 'rgba(40,30,60,.22)'); var w = Math.sin(t * 12); c.rotate(w * 0.05); if (!vert) c.scale(dir, 1);
  el(c, -6, 4 + w * 3, 6, 4, '#ff9a3d'); el(c, 8, 4 - w * 3, 6, 4, '#ff9a3d'); el(c, 0, -14, 25, 17, '#fff'); c.stroke(); el(c, -4, -14, 14, 9, '#e6e9f2'); c.beginPath(); c.moveTo(12, -22); c.quadraticCurveTo(16, -44, 14, -48); c.lineWidth = 15; c.lineCap = 'round'; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#fff'; c.stroke();
  c.strokeStyle = INK; c.lineWidth = 3; el(c, 16, -52, 10, 9, '#fff'); c.stroke(); c.beginPath(); c.moveTo(24, -56); c.lineTo(38, -50); c.lineTo(24, -46); c.closePath(); c.fillStyle = '#ff9a3d'; c.fill(); c.stroke(); el(c, 19, -54, 2, 2.6, INK); c.beginPath(); c.moveTo(12, -61); c.lineTo(22, -57); c.stroke();
  c.restore();
}
function cart(c, h, t, i, pulse) {
  c.save(); c.translate(h.x, h.y); c.setLineDash([14, 12]); c.lineDashOffset = -t * 14; c.lineWidth = 5; c.strokeStyle = i === 4 ? 'rgba(255,240,190,.6)' : 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(0, 0, 78, 66, 0, 0, TAU); c.stroke(); c.setLineDash([]);
  c.translate(0, -8); var k = 1 + (pulse || 0) * 0.12; c.scale(k, 2 - k); c.lineWidth = 3.5; c.strokeStyle = INK; el(c, 0, 20, 52, 14, 'rgba(40,30,60,.2)');
  rr(c, -40, -18, 80, 34, 6); c.fillStyle = '#b9784a'; c.fill(); c.stroke(); c.fillStyle = '#a3663b'; c.fillRect(-37, -4, 74, 4); [-24, 24].forEach(function (x) { el(c, x, 18, 12, 12, '#8a5530'); c.stroke(); el(c, x, 18, 4, 4, '#e8c58f'); });
  c.fillStyle = '#d9a26b'; c.fillRect(-36, -56, 6, 40); c.fillRect(30, -56, 6, 40); c.strokeRect(-36, -56, 6, 40); c.strokeRect(30, -56, 6, 40);
  for (var s = 0; s < 6; s++) { c.beginPath(); c.moveTo(-48 + s * 16, -74); c.lineTo(-32 + s * 16, -74); c.lineTo(-32 + s * 16, -56); c.arc(-40 + s * 16, -56, 8, 0, Math.PI); c.closePath(); c.fillStyle = s % 2 ? '#fff4dc' : '#ff7a59'; c.fill(); c.stroke(); }
  c.restore();
}
function coin(c, x, y, r) { el(c, x, y, r, r, '#ffcf3f'); c.lineWidth = Math.max(1.5, r * 0.16); c.strokeStyle = '#a86a12'; c.stroke(); el(c, x, y, r * 0.62, r * 0.62, '#ffe184'); c.fillStyle = '#c98a1c'; rr(c, x - r * 0.13, y - r * 0.4, r * 0.26, r * 0.8, r * 0.1); c.fill(); }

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
root.YA = { LOOK: LOOK, INK: INK, HATS: HATS, rr: rr, el: el, hue: hue, ground: ground, fruit: fruit, hat: hat, bean: bean, stack: stack, goose: goose, cart: cart, coin: coin, icon: icon, TAU: TAU };
})(typeof window !== 'undefined' ? window : globalThis);
