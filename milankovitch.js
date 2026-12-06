/* Module 9 "❄️ Ice Age Clock": the Milankovitch cycles in 3D (three.js, same camera + gestures as Spacetime).
   Files: milankovitch-data.js (window.MK: real data + sources) → milankovitch.js (this: cycle settings + shared helpers, window.MKV)
   → milankovitch-notes.js (notes text) → milankovitch-scene.js (three.js views) → milankovitch-ui.js (SCENES.ice: controls, timeline, panel, gestures).
   Time t is in thousands of years (kyr) from the year 2000. */
(function () {
  'use strict';
  const MK = window.MK, R = Math.PI / 180;
  const TMIN = -1000, TMAX = 200; // one million years back, 200,000 years ahead
  const CYC = {
    prec: { b: '🌀 Wobble', name: 'The wobble (precession)', mk: 'Milankovitch cycle 1 of 3', sp: [10, 2000], sp0: 400, win: 40, lim: [12, 170], home: { th: 2.1, ph: 2.3, d: 110, tx: 0, ty: 13, tz: 0 } },
    obl: { b: '📐 Tilt', name: 'The tilt (obliquity)', mk: 'Milankovitch cycle 2 of 3', sp: [50, 5000], sp0: 800, win: 100, lim: [12, 130], home: { th: 0.42, ph: 1.36, d: 48, tx: 0, ty: 0, tz: 0 } },
    ecc: { b: '🥚 Stretch', name: 'The stretch (eccentricity)', mk: 'Milankovitch cycle 3 of 3', sp: [200, 20000], sp0: 4000, win: 450, lim: [25, 230], home: { th: 1.85, ph: 0.55, d: 175, tx: 0, ty: 0, tz: 0 } },
    all: { b: '❄️ All 3', name: 'All three Milankovitch cycles: sunshine and ice', mk: 'all 3 Milankovitch cycles', sp: [50, 20000], sp0: 1500, win: 160, lim: [12, 130], home: { th: 0.6, ph: 0.62, d: 32, tx: 0, ty: 0, tz: 0 } } };
  const ORDER = ['prec', 'obl', 'ecc', 'all'];
  const fmtN = (x, d) => x.toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  const yrsRound = y => Math.abs(y) < 10000 ? Math.round(y / 10) * 10 : Math.round(y / 100) * 100;
  function when(t) { if (Math.abs(t) < 0.05) return 'today'; const y = yrsRound(Math.abs(t) * 1000); return t < 0 ? fmtN(y) + ' years ago' : 'in ' + fmtN(y) + ' years'; }
  function bigWhen(t) { if (Math.abs(t) < 0.05) return '📍 Today (year 2000 in the data)'; const y = yrsRound(Math.abs(t) * 1000); return t < 0 ? '⏪ ' + fmtN(y) + ' years ago' : '⏩ ' + fmtN(y) + ' years from now'; }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  // source link: visible ⓢ, hidden from 🔊 Read to me
  const src = k => { const s = MK.SRC[k]; return s ? `<sup class="mk-s" aria-hidden="true"><a href="${s.u}" target="_blank" rel="noopener" title="${esc(s.t)}">ⓢ</a></sup>` : ''; };
  // what the eye sees vs what 🔊 reads aloud
  const sr = (vis, said) => `<span aria-hidden="true">${vis}</span><span class="mk-sr">${said}</span>`;
  const WM2 = sr('W/m²', ' watts per square meter');
  const MONTHS = ['late March', 'April', 'May', 'June', 'July', 'August', 'late September', 'October', 'November', 'December', 'January', 'February'];
  const month = lam => MONTHS[Math.floor(MK.mod(lam, 360) / 30)];
  // facts derived from the data once
  let FACTS = null;
  function facts() {
    if (FACTS) return FACTS;
    const E = MK.ext(), meanGap = a => { let s = 0; for (let i = 1; i < a.length; i++) s += a[i] - a[i - 1]; return s / (a.length - 1); };
    const gapOf = (list, k) => meanGap(list.filter(p => p.kind === k).map(p => p.t));
    const jun = MK.periCross(90, TMIN, 250), dec = MK.periCross(270, TMIN, 250);
    const nearest = (name, a, b) => { let best = { t: a, d: 99 }; for (let t = a; t <= b; t += 0.05) { const d = MK.starDist(name, t); if (d < best.d) best = { t, d }; } return best; };
    const rng = f => { let a = Infinity, b = -Infinity; for (let t = TMIN; t <= 0; t += 0.5) { const v = f(t); a = Math.min(a, v); b = Math.max(b, v); } return [a, b]; };
    FACTS = { E, oblGap: gapOf(E.obl, 'max'), eccGap: gapOf(E.ecc, 'max'), precGap: meanGap(jun), jun, dec,
      vega: nearest('Vega', 0, 30), thuban: nearest('Thuban', -10, 0),
      eR: rng(t => MK.orbit(t).e), oR: rng(t => MK.orbit(t).eps), sR: rng(MK.summer65), pR: rng(MK.pole90June), f405: MK.fit405() };
    return FACTS;
  }
  window.MKV = { MK, R, TMIN, TMAX, CYC, ORDER, fmtN, when, bigWhen, src, sr, WM2, month, facts, esc };
})();
