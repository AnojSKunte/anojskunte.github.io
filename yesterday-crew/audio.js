/* Every sound is made here with the browser's own synthesiser. No recordings. */
(function (root) {
'use strict';
function Audio() { this.c = null; this.sfx = true; this.music = true; this.hush = false; this.beat = 0; this.next = 0; }
var P = Audio.prototype;
P.wake = function () {
  if (!this.c) { var K = root.AudioContext || root.webkitAudioContext; if (!K) return; try { this.c = new K(); } catch (e) { return; }
    this.out = this.c.createGain(); this.comp = this.c.createDynamicsCompressor(); this.out.connect(this.comp); this.comp.connect(this.c.destination);
    this.mg = this.c.createGain(); this.mg.connect(this.out); this.sg = this.c.createGain(); this.sg.connect(this.out); this.levels(); }
  if (this.c.state !== 'running') { var p = this.c.resume(); if (p && p.catch) p.catch(function () {}); }
};
P.levels = function () { if (!this.c) return; this.out.gain.value = this.hush ? 0 : 0.8; this.mg.gain.value = this.music ? 0.16 : 0; this.sg.gain.value = this.sfx ? 0.55 : 0; };
P.tone = function (f, t, d, type, v, to, bus) { var c = this.c; if (!c) return; t = t || c.currentTime; var o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.3, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(bus || this.sg); o.start(t); o.stop(t + d + 0.03); };
P.noise = function (d, f0, f1, v) { var c = this.c; if (!c) return; if (!this.nb) { this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate); var a = this.nb.getChannelData(0); for (var i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } var s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = this.nb; s.loop = true; b.type = 'bandpass'; b.Q.value = 1.2; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(g); g.connect(this.sg); s.start(t); s.stop(t + d); };
var S = [0, 2, 4, 7, 9]; function note(n, base) { return (base || 261.6) * Math.pow(2, (S[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12); }
P.play = function (e) {
  if (!this.c || !this.sfx || this.hush) return; var t = this.c.currentTime, i, now = t;
  if (!e.me && (e.e === 'pick' || e.e === 'sell' || e.e === 'honk')) { if (now - (this.lastE || 0) < 0.09) return; this.lastE = now; }
  if (e.e === 'pick') this.tone(note(e.n + 4), t, 0.13, 'triangle', e.me ? 0.35 : 0.06);
  else if (e.e === 'sell') { var n = Math.min(e.n, 8); if (!e.me) this.tone(note(9), t, 0.12, 'sine', 0.07); else for (i = 0; i < n; i++) this.tone(note(5 + i), t + i * 0.045, 0.16, 'triangle', 0.3); }
  else if (e.e === 'gold') for (i = 0; i < 6; i++) this.tone(note(10 + i * 2), t + i * 0.05, 0.25, 'sine', 0.22);
  else if (e.e === 'giant') { this.tone(90, t, 0.35, 'sine', 0.7, 45); this.noise(0.3, 900, 200, 0.3); for (i = 0; i < 5; i++) this.tone(note(5 + i * 2), t + 0.08 + i * 0.06, 0.3, 'triangle', 0.28); }
  else if (e.e === 'splash') { this.noise(0.4, 1400, 300, 0.5); this.tone(500, t, 0.25, 'sine', 0.2, 160); }
  else if (e.e === 'honk') { this.tone(330, t, 0.2, 'sawtooth', e.me ? 0.2 : 0.05, 290); this.tone(415, t, 0.2, 'square', e.me ? 0.08 : 0.02, 360); }
  else if (e.e === 'rewind') { this.noise(0.85, 300, 3200, 0.16); this.tone(180, t, 0.8, 'sine', 0.16, 720); }
  else if (e.e === 'buy') { this.tone(note(7), t, 0.1, 'triangle', 0.3); this.tone(note(11), t + 0.07, 0.18, 'triangle', 0.3); }
  else if (e.e === 'goal' || e.e === 'open' || e.e === 'season') [5, 7, 9, 12].forEach(function (k, j) { this.tone(note(k), t + j * 0.09, 0.4, 'triangle', 0.3); }, this);
  else if (e.e === 'click') this.tone(200, t, 0.08, 'square', 0.1, 120); else if (e.e === 'lamp') this.tone(note(8), t, 0.5, 'sine', 0.18); else if (e.e === 'no') this.tone(170, t, 0.12, 'triangle', 0.25, 130); else if (e.e === 'full') this.tone(note(6), t, 0.1, 'sine', 0.2);
};
/* a small wandering tune: four chords, a soft plucked voice, a round bass */
var CH = [[0, 2, 4], [-3, 0, 2], [-2, 1, 3], [-4, -1, 1]];
P.tick = function () {
  var c = this.c; if (!c || !this.music || this.hush || c.state !== 'running') { this.next = 0; return; } if (!this.next || this.next < c.currentTime - 1) this.next = c.currentTime + 0.1;
  while (this.next < c.currentTime + 0.25) { var b = this.beat++, ch = CH[Math.floor(b / 16) % 4], q = b % 16, r = Math.sin(b * 12.9898) * 43758.5453; r -= Math.floor(r); if (q % 8 === 0) this.tone(note(ch[0], 130.8), this.next, 0.9, 'sine', 0.8, null, this.mg); if (q % 4 === 2 || r > 0.62) this.tone(note(ch[Math.floor(r * 3)] + (r > 0.8 ? 5 : 0), 523.2), this.next, 0.34, 'triangle', 0.34, null, this.mg); this.next += 0.2; }
};
root.YS = { Audio: Audio };
})(typeof window !== 'undefined' ? window : globalThis);
