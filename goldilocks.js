/* Module 10 "💧 Goldilocks Lab: could water stay liquid here?"
   Files: goldilocks-data.js (window.GW: physics + sources) → goldilocks.js (this: rooms, world state, shared helpers, window.GWV)
   → goldilocks-notes.js (kid text, grown-up numbers, the water map + shoreline charts) → goldilocks-scene.js (three.js rooms)
   → goldilocks-ui.js (SCENES.water: toolbar, strip, readout, notes, gestures, 2D fallback, window.__gw test hook). */
(function () {
  'use strict';
  const GW = window.GW, clamp = GW.clamp;
  const ROOMS = {
    star: { b: '☀️ Star', name: 'Room 1 · Star & distance', home: { th: 0.55, ph: 0.92, d: 82, tx: 0, ty: 0, tz: 0 }, lim: [25, 200] },
    size: { b: '📏 Size', name: 'Room 2 · How big is it?', home: { th: 0, ph: 1.4, d: 34, tx: 0, ty: 3.2, tz: 0 }, lim: [8, 90] },
    air: { b: '🌬️ Air', name: 'Room 3 · Can it hold on to air?', home: { th: 0.35, ph: 1.22, d: 38, tx: 0, ty: 2.5, tz: 0 }, lim: [12, 90] },
    shield: { b: '🧲 Shields', name: 'Room 4 · Magnetic shields', home: { th: 0.3, ph: 1.2, d: 66, tx: -10, ty: 0, tz: 0 }, lim: [20, 160] },
    icy: { b: '❄️ Icy moons', name: 'Bonus room · Icy moons', home: { th: -0.55, ph: 1.25, d: 52, tx: -5, ty: 1, tz: 0 }, lim: [12, 110] } };
  const ORDER = ['star', 'size', 'air', 'shield', 'icy'];
  const BADGE = { ice: '❄️ ICE', liquid: '💧 LIQUID', steam: '♨️ STEAM', gone: '♨️ GONE' };
  const BADGE_SAY = { ice: 'Ice', liquid: 'Liquid water', steam: 'Steam', gone: 'Gone: it boils away' };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const src = k => { const s = GW.SRC[k]; return s ? `<sup class="mk-s" aria-hidden="true"><a href="${s.u}" target="_blank" rel="noopener" title="${esc(s.t)}">ⓢ</a></sup>` : ''; };
  const sr = (vis, said) => `<span aria-hidden="true">${vis}</span><span class="mk-sr">${said}</span>`;
  const C = K => Math.round(K - 273.15), F = K => Math.round((K - 273.15) * 9 / 5 + 32);
  const fmt = (x, d) => x.toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  const SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }, pow10 = e => '10' + String(e).split('').map(c => SUP[c] || '').join('');
  const sig = (x, n) => { if (x >= 1e-3 && x < 1e5) return String(+x.toPrecision(n || 3)); const [m, e] = x.toExponential((n || 3) - 1).split('e'); return m + '×' + pow10(+e); };
  const HOW = { m: 'measured', g: 'guessed', c: 'calculated' };

  // the world being looked at: a preset, or a custom world that started from one
  function world(key) { const p = GW.WORLDS[key]; return { key, base: key, custom: false, n: p.n, e: p.e, star: { ...p.star }, starKey: p.star.teff === 5772 ? 'G' : null, d: p.d, R: p.R, M: p.M, A: p.A, frac: p.frac, tx: p.tx, field: p.field, tex: p.tex, how: { ...p.how }, src: p.src.slice(), note: p.note }; }
  function customise(w, what) { if (!w.custom) { w.custom = true; w.n = 'Your world'; w.e = '🪐'; w.note = 'A made-up world: it started as ' + GW.WORLDS[w.base].n + ', then you changed it.'; } w.how[what] = 'c'; }
  // star-room distance squeeze: real AU → scene units (the zone always sits in the middle; drawing is scaled)
  const dMid = w => { const h = GW.hz(w.star.teff, w.star.L, w.M); return Math.sqrt(h.rg * h.mg); };
  const RSQ = 20, PW = 0.6, rOf = (d, mid) => RSQ * Math.pow(d / mid, PW), dOf = (r, mid) => mid * Math.pow(r / RSQ, 1 / PW);
  const dRange = mid => [mid * 0.15, mid * 4.2];
  const R_RANGE = [0.25, 2.5], F_RANGE = [1e-12, 1e-3];
  window.GWV = { GW, clamp, ROOMS, ORDER, BADGE, BADGE_SAY, esc, src, pow10, sr, C, F, fmt, sig, HOW, world, customise, dMid, rOf, dOf, dRange, R_RANGE, F_RANGE };
})();
