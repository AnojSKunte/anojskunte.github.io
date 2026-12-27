/* Every sound is made here with the browser's own synthesiser. No recordings. */
(function (root) {
'use strict';
function Audio() { this.c = null; this.sfx = true; this.music = true; this.hush = false; this.beat = 0; this.next = 0; this.farm = 0; this.crew = 0; this.rush = false; }
var P = Audio.prototype;
P.wake = function () {
  if (!this.c) { var K = root.AudioContext || root.webkitAudioContext; if (!K) return; try { this.c = new K(); } catch (e) { return; }
    this.out = this.c.createGain(); this.comp = this.c.createDynamicsCompressor(); this.out.connect(this.comp); this.comp.connect(this.c.destination);
    this.mg = this.c.createGain(); this.mg.connect(this.out); // the tune also goes through a soft echo
    this.dl = this.c.createDelay(1); this.dl.delayTime.value = 0.33; this.fb = this.c.createGain(); this.fb.gain.value = 0.34; this.lp = this.c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 2200; this.wet = this.c.createGain(); this.wet.gain.value = 0.38; this.mg.connect(this.dl); this.dl.connect(this.lp); this.lp.connect(this.fb); this.fb.connect(this.dl); this.lp.connect(this.wet); this.wet.connect(this.out);
    this.sg = this.c.createGain(); this.sg.connect(this.out); this.levels(); }
  if (this.c.state !== 'running') { var p = this.c.resume(); if (p && p.catch) p.catch(function () {}); }
};
P.levels = function () { if (!this.c) return; this.out.gain.value = this.hush ? 0 : 0.8; this.mg.gain.value = this.music ? 0.24 : 0; this.sg.gain.value = this.sfx ? 0.55 : 0; };
P.tone = function (f, t, d, type, v, to, bus) { var c = this.c; if (!c) return; t = t || c.currentTime; var o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.3, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(bus || this.sg); o.start(t); o.stop(t + d + 0.03); };
P.noise = function (d, f0, f1, v, at, bus) { var c = this.c; if (!c) return; if (!this.nb) { this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate); var a = this.nb.getChannelData(0); for (var i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } var s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = at || c.currentTime; s.buffer = this.nb; s.loop = true; b.type = 'bandpass'; b.Q.value = 1.2; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(g); g.connect(bus || this.sg); s.start(t, Math.random() * 0.5); s.stop(t + d); };
var S = [0, 2, 4, 7, 9]; function note(n, base) { return (base || 261.6) * Math.pow(2, (S[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12); }
P.play = function (e) {
  if (!this.c || !this.sfx || this.hush) return; var t = this.c.currentTime, i, now = t;
  if (!e.me && (e.e === 'pick' || e.e === 'sell' || e.e === 'honk')) { if (now - (this.lastE || 0) < 0.09) return; this.lastE = now; }
  if (e.e === 'pick') { this.tone(note(e.n + 4), t, 0.13, 'triangle', e.me ? 0.35 : 0.05); if (e.me) { this.tone(note(e.n + 9), t + 0.02, 0.09, 'sine', 0.12); this.noise(0.05, 2600, 1200, 0.12); } }
  else if (e.e === 'burp') { var b0 = [92, 80, 210, 74, 130, 62][e.k || 0], c = this.c, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain(), fl = c.createBiquadFilter(); o.type = 'sawtooth'; l.type = 'square'; l.frequency.setValueAtTime(34, t); l.frequency.linearRampToValueAtTime(19, t + 0.8); lg.gain.value = b0 * 0.28; o.frequency.setValueAtTime(b0 * 1.25, t); o.frequency.linearRampToValueAtTime(b0 * 0.8, t + 0.85); fl.type = 'lowpass'; fl.frequency.setValueAtTime(500, t); fl.frequency.linearRampToValueAtTime(1500, t + 0.25); fl.frequency.linearRampToValueAtTime(420, t + 0.85); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.07); g.gain.linearRampToValueAtTime(0.0001, t + 0.9); l.connect(lg); lg.connect(o.frequency); o.connect(fl); fl.connect(g); g.connect(this.sg); o.start(t); l.start(t); o.stop(t + 1); l.stop(t + 1); }
  else if (e.e === 'star') { this.tone(note(9 + e.n * 2), t, 0.5, 'triangle', 0.4); this.tone(note(14 + e.n * 2), t + 0.05, 0.4, 'sine', 0.25); }
  else if (e.e === 'combo') { if (e.n > 2 || e.me) for (i = 0; i < Math.min(6, e.n); i++) this.tone(note(6 + e.n + i), t + 0.05 + i * 0.05, 0.16, 'square', 0.06); }
  else if (e.e === 'ting') { if (t - (this.lastT || 0) < 0.03) return; this.lastT = t; this.tone(1568 + Math.random() * 90, t, 0.12, 'sine', 0.13); this.tone(2349, t + 0.015, 0.1, 'sine', 0.07); }
  else if (e.e === 'tick') { this.tone(e.n === 1 ? 1175 : 880, t, 0.09, 'square', 0.07); this.tone(e.n === 1 ? 587 : 440, t, 0.14, 'triangle', 0.2); }
  else if (e.e === 'whoosh') this.noise(0.4, 500, 2600, 0.22);
  else if (e.e === 'go') this.noise(0.25, 900, 2400, 0.1);
  else if (e.e === 'sell') { if (e.me) for (i = 0; i < Math.min(5, e.n); i++) this.noise(0.05, 700, 300, 0.3, t + 0.24 + i * 0.07); var n = Math.min(e.n, 8); if (!e.me) this.tone(note(9), t, 0.12, 'sine', 0.07); else for (i = 0; i < n; i++) this.tone(note(5 + i), t + i * 0.045, 0.16, 'triangle', 0.3); }
  else if (e.e === 'gold') for (i = 0; i < 6; i++) this.tone(note(10 + i * 2), t + i * 0.05, 0.25, 'sine', 0.22);
  else if (e.e === 'giant') { this.noise(0.5, 400, 2200, 0.2); this.tone(180, t, 0.6, 'triangle', 0.3, 620); }
  else if (e.e === 'land') { this.tone(110, t, 0.4, 'sine', 0.8, 42); this.noise(0.3, 900, 180, 0.4); for (i = 0; i < 6; i++) this.tone(note(5 + i * 2), t + 0.05 + i * 0.055, 0.35, 'triangle', 0.26); }
  else if (e.e === 'splash') { this.noise(0.4, 1400, 300, 0.5); this.tone(500, t, 0.25, 'sine', 0.2, 160); }
  else if (e.e === 'honk') { this.tone(330, t, 0.2, 'sawtooth', e.me ? 0.2 : 0.05, 290); this.tone(415, t, 0.2, 'square', e.me ? 0.08 : 0.02, 360); }
  else if (e.e === 'rewind') { this.noise(0.85, 300, 3200, 0.16); this.tone(180, t, 0.8, 'sine', 0.16, 720); for (i = 0; i < 9; i++) this.tone(note(12 - i), t + i * 0.08, 0.07, 'square', 0.035); if (e.best) [7, 9, 12, 14].forEach(function (k, j) { this.tone(note(k), t + 0.25 + j * 0.08, 0.3, 'triangle', 0.24); }, this); }
  else if (e.e === 'buy') { this.tone(note(7), t, 0.1, 'triangle', 0.3); this.tone(note(11), t + 0.07, 0.18, 'triangle', 0.3); }
  else if (e.e === 'win') { [5, 7, 9, 10, 12, 14, 17].forEach(function (k, j) { this.tone(note(k), t + j * 0.1, 0.5, 'triangle', 0.3); this.tone(note(k - 5), t + j * 0.1, 0.5, 'sine', 0.2); }, this); this.noise(1.6, 300, 1500, 0.16, t + 0.8); }
  else if (e.e === 'goal' || e.e === 'open' || e.e === 'season') [5, 7, 9, 12].forEach(function (k, j) { this.tone(note(k), t + j * 0.09, 0.4, 'triangle', 0.3); }, this);
  else if (e.e === 'click') this.tone(200, t, 0.08, 'square', 0.1, 120); else if (e.e === 'lamp') this.tone(note(8), t, 0.5, 'sine', 0.18); else if (e.e === 'no') this.tone(170, t, 0.12, 'triangle', 0.25, 130); else if (e.e === 'full') this.tone(note(6), t, 0.1, 'sine', 0.2);
};
/* The tune is played by the crew: every few yesterdays on the farm bring in another instrument. */
var SONGS = [ // chords as steps of the scale, key, seconds per step
  { ch: [[0, 2, 4], [-3, 0, 2], [-2, 1, 3], [-4, -1, 1]], key: 1, st: 0.19, me: [4, 5, 7, 5, 4, 2, 4, 0] },
  { ch: [[0, 2, 4], [-2, 1, 3], [-3, 0, 2], [-1, 2, 4]], key: 1.1225, st: 0.2, me: [7, 5, 4, 5, 7, 9, 7, 4] },
  { ch: [[0, 2, 4], [-3, 0, 2], [-4, -1, 1], [-2, 1, 3]], key: 0.8909, st: 0.17, me: [4, 4, 5, 4, 2, 0, 2, 4] },
  { ch: [[-2, 1, 3], [0, 2, 4], [-3, 0, 2], [-4, -1, 1]], key: 1.1892, st: 0.18, me: [5, 7, 9, 7, 5, 4, 5, 2] },
  { ch: [[-3, 0, 2], [-2, 1, 3], [-4, -1, 1], [0, 2, 4]], key: 0.7937, st: 0.25, me: [4, 2, 0, 2, 5, 4, 2, 0] },
  { ch: [[0, 2, 4], [-3, 0, 2], [-2, 1, 3], [0, 2, 4]], key: 1, st: 0.165, me: [5, 7, 9, 10, 9, 7, 5, 7] }
];
P.pad = function (f, t, d, v) { var c = this.c, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 900; o.type = o2.type = 'sawtooth'; o.frequency.value = f; o2.frequency.value = f * 1.006; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.3); g.gain.linearRampToValueAtTime(0.0001, t + d); o.connect(l); o2.connect(l); l.connect(g); g.connect(this.mg); o.start(t); o2.start(t); o.stop(t + d + 0.05); o2.stop(t + d + 0.05); };
P.tick = function () {
  var c = this.c; if (!c || !this.music || this.hush || c.state !== 'running') { this.next = 0; return; } if (!this.next || this.next < c.currentTime - 1) this.next = c.currentTime + 0.1;
  while (this.next < c.currentTime + 0.25) {
    var S0 = SONGS[this.farm] || SONGS[0], n = this.crew, b = this.beat++, bar = Math.floor(b / 16), ch = S0.ch[bar % 4], q = b % 16, t = this.next, K = S0.key, m = this.mg, r = Math.sin(b * 12.9898) * 43758.5453; r -= Math.floor(r); var sw = q % 2 ? S0.st * 0.12 : 0; t += sw;
    if (q % 4 === 2 || r > 0.62) this.tone(note(ch[Math.floor(r * 3)] + (r > 0.8 ? 5 : 0), 523.2 * K), t, 0.34, 'triangle', 0.3, null, m); // you: a plucked tune
    if (q % 8 === 0 || (n > 1 && q === 6) || (n > 5 && q === 14)) this.tone(note(ch[0], 130.8 * K), t, q % 8 ? 0.3 : 0.7, 'sine', 0.8, null, m); // a round bass
    if (n >= 1 && q % 4 === 0) this.noise(0.05, 5200, 3600, q % 8 === 4 ? 0.34 : 0.16, t, m); // shaker
    if (n >= 3 && q % 8 === 0) this.tone(120, t, 0.16, 'sine', 0.9, 48, m); // soft drum
    if (n >= 3 && q % 2 === 0 && q % 4) this.noise(0.03, 7000, 6000, 0.12, t, m);
    if (n >= 4 && q === 0) for (var i = 0; i < 3; i++) this.pad(note(ch[i], 261.6 * K), t, S0.st * 16, 0.075); // warm pad
    if (n >= 6 && q % 4 === 0 && bar % 8 >= 2) { var k = S0.me[(bar % 2) * 4 + q / 4]; this.tone(note(k + 5, 261.6 * K), t, 0.55, 'sine', 0.42, null, m); this.tone(note(k + 10, 261.6 * K), t, 0.3, 'sine', 0.1, null, m); } // a whistled answer
    if (n >= 8 && q % 8 === 4) this.noise(0.09, 1800, 1500, 0.4, t, m); // clap
    if (n >= 10 && q % 2 === 1 && r > 0.35) this.tone(note(ch[(b >> 1) % 3] + 10, 523.2 * K), t, 0.18, 'sine', 0.16, null, m); // bells
    this.next += this.rush ? S0.st * 0.86 : S0.st;
  }
};
root.YS = { Audio: Audio };
})(typeof window !== 'undefined' ? window : globalThis);
