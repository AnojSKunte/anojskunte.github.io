/* The only file that knows which site the game is on. Off CrazyGames it does nothing but save locally. */
(function (root) {
'use strict';
var KEY = 'yesterday-crew-1', sdk = null, env = 'none', lastAd = 0, ready = false;
function onCrazy() { var h = ''; try { h = location.hostname; } catch (e) {} var r = ''; try { r = document.referrer; } catch (e) {} return /(^|\.)crazygames\.[a-z.]+$/.test(h) || /^https?:\/\/([^/]+\.)?crazygames\.[a-z.]+\//.test(r) || /[?&]useLocalSdk=true/.test(location.search); }
function safe(f) { try { return f(); } catch (e) { return undefined; } }
var PF = {
  ads: false, mute: false, onMute: null,
  init: function (done) {
    var fin = false; function end() { if (!fin) { fin = true; ready = true; done(); } }
    if (!onCrazy()) return end();
    setTimeout(end, 4000); // never keep a player waiting for the site's script
    var s = document.createElement('script'); s.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js'; s.onerror = end;
    s.onload = function () { Promise.resolve().then(function () { return root.CrazyGames.SDK.init(); }).then(function () {
      env = root.CrazyGames.SDK.environment; if (env === 'crazygames' || env === 'local') { sdk = root.CrazyGames.SDK; safe(function () { PF.mute = !!sdk.game.settings.muteAudio; sdk.game.addSettingsChangeListener(function (n) { PF.mute = !!n.muteAudio; if (PF.onMute) PF.onMute(); }); }); PF.ads = root.YC_ADS === true; }
      if (PF.onMute) PF.onMute(); end(); }).catch(end); };
    document.head.appendChild(s);
  },
  load: function () { var t = sdk ? safe(function () { return sdk.data.getItem(KEY); }) : null; if (!t) t = safe(function () { return localStorage.getItem(KEY); }); return t ? safe(function () { return JSON.parse(t); }) : null; },
  save: function (o) { var t = JSON.stringify(o); if (sdk) safe(function () { sdk.data.setItem(KEY, t); }); safe(function () { localStorage.setItem(KEY, t); }); },
  start: function () { if (sdk) safe(function () { sdk.game.gameplayStart(); }); }, stop: function () { if (sdk) safe(function () { sdk.game.gameplayStop(); }); }, happy: function () { if (sdk) safe(function () { sdk.game.happytime(); }); },
  /* kind: 'midgame' or 'rewarded'. hold() pauses the game, done(ok) always runs once. */
  ad: function (kind, hold, done) {
    if (!sdk || !PF.ads) return done(false); if (kind === 'midgame' && Date.now() - lastAd < 185000) return done(false);
    var over = false; function end(ok) { if (over) return; over = true; if (ok) lastAd = Date.now(); done(ok); }
    if (safe(function () { sdk.ad.requestAd(kind, { adStarted: hold, adFinished: function () { end(true); }, adError: function () { end(false); } }); return 1; }) !== 1) end(false);
  }
};
lastAd = Date.now(); root.YP = PF;
})(window);
