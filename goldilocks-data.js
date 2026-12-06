/* Module 10 "💧 Goldilocks Lab": the physics and the data (UMD, so node tests can require() it). window.GW.
   Every number here has a source key (SRC) pointing to a copy saved in _sources/. Simplifications are listed in SIMPLE. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.GW = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const SIGMA = 5.670374419e-8, S0 = 1361, KB = 1.380649e-23, AMU = 1.66053907e-27; // W/m²/K⁴, W/m² (NASA Earth sheet), J/K, kg
  const ME = 5.9722e24, RE = 6.3710e6, GE = 9.820, VE = 11.186; // NASA Earth fact sheet: mass kg, mean radius m, g m/s², v_esc km/s
  const TP = 273.16, PT = 611.657, TC = 647.096, PC = 22.064e6; // IAPWS triple point and critical point
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- 1. Habitable zone: Kopparapu et al. 2014 (ApJL 787 L29) Table 1, as used by the VPL calculator (hz.py) ----------
  // Seff = S0 + a T + b T² + c T³ + d T⁴ with T = Teff − 5780 K; distance d = sqrt(L / Seff) AU. Valid 2600–7200 K.
  const K14 = {
    rv: [1.776, 2.136e-4, 2.533e-8, -1.332e-11, -3.097e-15], // recent Venus (optimistic inner edge)
    rg1: [1.107, 1.332e-4, 1.580e-8, -8.308e-12, -1.931e-15], // runaway greenhouse, 1 Earth mass (inner edge)
    rg5: [1.188, 1.433e-4, 1.707e-8, -8.968e-12, -2.084e-15], // runaway greenhouse, 5 Earth masses
    rg01: [0.99, 1.209e-4, 1.404e-8, -7.418e-12, -1.713e-15], // runaway greenhouse, 0.1 Earth mass
    mg: [0.356, 6.171e-5, 1.698e-9, -3.198e-12, -5.575e-16], // maximum greenhouse (outer edge)
    em: [0.320, 5.547e-5, 1.526e-9, -2.874e-12, -5.011e-16] }; // early Mars (optimistic outer edge)
  // the 2013 paper with its 2013 erratum (ApJ 770 82, Table 3), kept for the notes and the test (it gives 0.99 / 1.67 AU for the Sun)
  const K13 = { rv: [1.7763, 1.4335e-4, 3.3954e-9, -7.6364e-12, -1.1950e-15], rg: [1.0385, 1.2456e-4, 1.4612e-8, -7.6345e-12, -1.7511e-15],
    moist: [1.0146, 8.1884e-5, 1.9394e-9, -4.3618e-12, -6.8260e-16], mg: [0.3507, 5.9578e-5, 1.6707e-9, -3.0058e-12, -5.1925e-16], em: [0.3207, 5.4471e-5, 1.5275e-9, -2.1709e-12, -3.8282e-16] };
  const seffOf = (c, teff) => { const t = clamp(teff, 2600, 7200) - 5780; return c[0] + c[1] * t + c[2] * t * t + c[3] * t ** 3 + c[4] * t ** 4; };
  function runawaySeff(teff, mp) { // planet mass in Earth masses; straight line in log(mass) between the 0.1, 1 and 5 Earth-mass rows (simplification)
    const lm = Math.log10(clamp(mp || 1, 0.1, 5)), a = seffOf(K14.rg01, teff), b = seffOf(K14.rg1, teff), c = seffOf(K14.rg5, teff);
    return lm < 0 ? b + (b - a) * lm : b + (c - b) * lm / Math.log10(5); }
  function hz(teff, L, mp) { const s = { rv: seffOf(K14.rv, teff), rg: runawaySeff(teff, mp), mg: seffOf(K14.mg, teff), em: seffOf(K14.em, teff) }, d = k => Math.sqrt(L / s[k]);
    return { seff: s, rv: d('rv'), rg: d('rg'), mg: d('mg'), em: d('em'), clamped: teff < 2600 || teff > 7200 }; }
  const hz13 = (teff, L) => { const o = {}; Object.keys(K13).forEach(k => o[k] = Math.sqrt(L / seffOf(K13[k], teff))); return o; };

  // ---------- 2. Temperature ----------
  // equilibrium (no air) temperature, sunlight spread over the whole ball (fast spin, f = 1/4): T = [S (1 − A) / (4σ)]^(1/4)
  const teq = (sRel, A) => Math.pow(sRel * S0 * (1 - A) / (4 * SIGMA), 0.25);
  // TOY greenhouse: ΔT = ΔT⊕ (P / P⊕)^n, a power law fitted through only two planets (NASA sheets: Earth 288 K at 1.014 bar, Venus 737 K at 92 bar)
  const GH = (() => { const dE = 288 - teq(1, 0.294), dV = 737 - teq(2601.3 / 1361, 0.77), n = Math.log(dV / dE) / Math.log(92 / 1.014); return { dE, dV, n, P0: 1.014e5 }; })();
  const greenhouse = P => P <= 0 ? 0 : GH.dE * Math.pow(P / GH.P0, GH.n);

  // ---------- 3. Water: IAPWS-IF97 saturation line (boiling) and IAPWS R14-08 sublimation line ----------
  const N = [0.11670521452767e4, -0.72421316703206e6, -0.17073846940092e2, 0.12020824702470e5, -0.32325550322333e7, 0.14915108613530e2, -0.48232657361591e4, 0.40511340542057e6, -0.23855557567849, 0.65017534844798e3];
  function psat(T) { // Pa, valid 273.15 K .. 647.096 K (IF97 Eq. 30)
    T = clamp(T, 273.15, TC); const th = T + N[8] / (T - N[9]), A = th * th + N[0] * th + N[1], B = N[2] * th * th + N[3] * th + N[4], C = N[5] * th * th + N[6] * th + N[7];
    return 1e6 * Math.pow(2 * C / (-B + Math.sqrt(B * B - 4 * A * C)), 4); }
  function psub(T) { // Pa, valid 50 K .. 273.16 K (R14-08 Eq. 6)
    const th = T / TP, a = [-21.2144006, 27.3203819, -6.10598130], b = [0.00333333333, 1.20666667, 1.70333333];
    let s = 0; for (let i = 0; i < 3; i++) s += a[i] * Math.pow(th, b[i]); return PT * Math.exp(s / th); }
  function invert(f, P, lo, hi) { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) < P) lo = m; else hi = m; } return (lo + hi) / 2; }
  const tBoil = P => P <= PT ? TP : P >= PC ? TC : invert(psat, P, 273.15, TC);
  const tSub = P => P >= PT ? TP : P < 1e-30 ? 0 : invert(psub, P, 20, TP);
  function phase(T, P) { // 'ice' | 'liquid' | 'gas' | 'super' (melting line drawn as straight up at 273.16 K: simplification)
    if (T >= TC && P >= PC) return 'super';
    if (P < PT) return T < tSub(P) ? 'ice' : 'gas';
    if (T < TP) return 'ice';
    return P >= psat(T) ? 'liquid' : 'gas'; }

  // ---------- 4. Size: Zeng et al. 2016 (ApJ 819 127) rocky mass–radius, Earth-like core mass fraction 0.325 ----------
  const CMF = 0.325, ZK = 1.07 - 0.21 * CMF; // R = (1.07 − 0.21 CMF) M^(1/3.7), fitted for 1–8 Earth masses
  const massFromR = R => Math.pow(R / ZK, 3.7), rFromMass = M => ZK * Math.pow(M, 1 / 3.7);
  const gOf = (M, R) => GE * M / (R * R), vescOf = (M, R) => VE * Math.sqrt(M / R); // m/s², km/s (Earth units in, NASA Earth values)
  // Jump: exactly 1 ft (0.3048 m) on Earth (house rule). Same take-off speed everywhere, so height = 1 ft × g⊕ / g (simplification: same push, no air)
  const FT = 0.3048, JUMP_EARTH_FT = 1, TAKEOFF = Math.sqrt(2 * GE * JUMP_EARTH_FT * FT); // ≈ 2.447 m/s
  const jump = g => { const h = JUMP_EARTH_FT * FT * GE / g; return { h, ft: h / FT, t: 2 * TAKEOFF / g }; };
  const fmtFt = ft => (Math.abs(ft - 1) < 0.005 ? '1' : ft < 0.1 ? ft.toFixed(2) : ft.toFixed(1)) + ' ft'; // same text as Planet Lab: Earth reads '1 ft'
  const sizeKind = R => R < 1.5 ? 'rocky' : R < 2.0 ? 'gap' : 'puffy'; // Fulton et al. 2017 radius gap at 1.5–2.0 Earth radii

  // ---------- 5. Air: Jeans-escape rule of thumb, air amount and surface pressure ----------
  const GASES = [{ k: 'H2', n: 'Hydrogen', f: 'H₂', mu: 2.016, col: '#ff8fb1' }, { k: 'He', n: 'Helium', f: 'He', mu: 4.003, col: '#ffd23f' },
    { k: 'H2O', n: 'Water vapor', f: 'H₂O', mu: 18.015, col: '#7fd3ff' }, { k: 'N2', n: 'Nitrogen', f: 'N₂', mu: 28.014, col: '#b6f7a0' }, { k: 'CO2', n: 'Carbon dioxide', f: 'CO₂', mu: 44.01, col: '#ffb070' }];
  const vrms = (T, mu) => Math.sqrt(3 * KB * T / (mu * AMU)) / 1000; // km/s
  const KEEP = 6; // a gas stays for billions of years if escape speed > about 6 × its typical (rms) speed at the top of the air
  const keeps = (vesc, T, mu) => vesc > KEEP * vrms(T, mu);
  const pressure = (frac, M, R) => frac * M * ME * gOf(M, R) / (4 * Math.PI * (R * RE) ** 2); // Pa: P = M_atm g / (4π R²)

  // ---------- 6. Cosmic shoreline: Zahnle & Catling 2017, I ∝ v_esc⁴ (their line is "drawn by eye"; ours goes through Mars) ----------
  const SHORE_V0 = 5.03 / Math.pow(586.2 / 1361, 0.25); // km/s where the line crosses I = 1 (Earth's sunlight)
  const shoreI = v => Math.pow(v / SHORE_V0, 4);
  const SHORE = [ // v_esc km/s (NASA sheets or sqrt(2GM/R) from JPL SSD), insolation vs Earth (1/a², a from NASA sheets), air?
    { n: 'Mercury', v: 4.25, I: 1 / 0.387 ** 2, air: false }, { n: 'Venus', v: 10.36, I: 2601.3 / 1361, air: true }, { n: 'Earth', v: 11.19, I: 1, air: true },
    { n: 'Moon', v: 2.38, I: 1, air: false }, { n: 'Mars', v: 5.03, I: 586.2 / 1361, air: true },
    { n: 'Io', v: Math.sqrt(2 * 5959.915 / 1821.49), I: 1 / 5.204 ** 2, air: false }, { n: 'Europa', v: Math.sqrt(2 * 3202.712 / 1560.8), I: 1 / 5.204 ** 2, air: false },
    { n: 'Ganymede', v: Math.sqrt(2 * 9887.833 / 2631.2), I: 1 / 5.204 ** 2, air: false }, { n: 'Callisto', v: Math.sqrt(2 * 7179.283 / 2410.3), I: 1 / 5.204 ** 2, air: false },
    { n: 'Titan', v: Math.sqrt(2 * 8978.137 / 2574.76), I: 1 / 9.572 ** 2, air: true }, { n: 'Enceladus', v: Math.sqrt(2 * 7.21037 / 252.1), I: 1 / 9.572 ** 2, air: false },
    { n: 'Triton', v: Math.sqrt(2 * 1428.495 / 1352.6), I: 1 / 30.18 ** 2, air: true }, { n: 'Pluto', v: 1.21, I: 1 / 39.48 ** 2, air: true }];

  // ---------- 7. Stars and worlds ----------
  const STARS = { // G: the Sun (Teff IAU 2015 nominal 5772 K, L = 1). K and M: typical K5V and M5V dwarfs from Mamajek's table (v2022.04.16)
    G: { k: 'G', n: 'G star (like our Sun)', teff: 5772, L: 1, R: 1, M: 1, col: '#fff1c4', src: 'mamajek' },
    K: { k: 'K', n: 'K star (orange dwarf, K5V)', teff: 4440, L: Math.pow(10, -0.76), R: 0.701, M: 0.70, col: '#ffc27a', src: 'mamajek' },
    M: { k: 'M', n: 'M star (red dwarf, M5V)', teff: 3060, L: Math.pow(10, -2.52), R: 0.196, M: 0.162, col: '#ff7a52', src: 'mamajek' } };
  // m = measured, g = guessed, c = calculated here. Air "frac" = air mass ÷ planet mass. Exoplanet air is ALWAYS a what-if.
  const fr = (atm, mass) => atm / mass;
  const WORLDS = {
    earth: { n: 'Earth', e: '🌍', star: { teff: 5772, L: 1, col: '#fff1c4', n: 'the Sun' }, d: 1.0, R: 6371.0 / 6371, M: 1, A: 0.294, frac: fr(5.1e18, 5.9722e24), tx: 1000, field: true, tex: 'earth',
      how: { d: 'm', R: 'm', M: 'm', A: 'm', frac: 'm', tx: 'm' }, src: ['nasaEarth', 'saturnaxis'], note: 'Measured by NASA. The only world we know with liquid water on top.' },
    mars: { n: 'Mars', e: '🔴', star: { teff: 5772, L: 1, col: '#fff1c4', n: 'the Sun' }, d: 1.52366, R: 3389.5 / 6371, M: 0.64169 / 5.9722, A: 0.25, frac: fr(2.5e16, 0.64169e24), tx: 175, field: false, tex: 'mars',
      how: { d: 'm', R: 'm', M: 'm', A: 'm', frac: 'm', tx: 'm' }, src: ['nasaMars', 'marsExobase', 'maven'], note: 'Measured by NASA. Air so thin that its pressure sits right at water’s triple point.' },
    venus: { n: 'Venus', e: '🟡', star: { teff: 5772, L: 1, col: '#fff1c4', n: 'the Sun' }, d: 0.72333, R: 6051.8 / 6371, M: 4.8673 / 5.9722, A: 0.77, frac: fr(4.8e20, 4.8673e24), tx: 300, field: false, tex: 'venus',
      how: { d: 'm', R: 'm', M: 'm', A: 'm', frac: 'm', tx: 'm' }, src: ['nasaVenus', 'venusExo'], note: 'Measured by NASA. Thick carbon dioxide air and a runaway greenhouse.' },
    moon: { n: 'The Moon', e: '🌕', g: 1.62, /* NSSDCA Moon sheet, same g as Planet Lab (GM/R² gives 1.624) */ star: { teff: 5772, L: 1, col: '#fff1c4', n: 'the Sun' }, d: 1.0, R: 1737.4 / 6371, M: 0.07346 / 5.9722, A: 0.11, frac: fr(2.5e4, 0.07346e24), tx: 400, field: false, tex: 'moon',
      how: { d: 'm', R: 'm', M: 'm', A: 'm', frac: 'm', tx: 'm' }, src: ['nasaMoon', 'nasaMoonFacts'], note: 'Measured by NASA. Almost no air at all (about 25 tonnes for the whole Moon).' },
    t1e: { n: 'TRAPPIST-1e', e: '🔴', star: { teff: 2566, L: Math.pow(10, -3.257), col: '#ff6a45', n: 'TRAPPIST-1 (red dwarf)' }, d: 0.02925, S: 0.646, R: 0.920, M: 0.692, A: 0.3, frac: fr(5.1e18, 5.9722e24), tx: 1000, field: null, tex: 'rock',
      how: { d: 'm', R: 'm', M: 'm', A: 'g', frac: 'g', tx: 'g' }, src: ['exoarchive', 'nasaT1e', 'nasaT1lineup'], note: 'Size and mass measured (transits and timing). Air, its amount and its colour are guesses: Earth-like air is a “what if”. The star is a bit cooler than the HZ formula was made for (2566 K vs 2600 K).' },
    proxb: { n: 'Proxima b', e: '🔴', star: { teff: 2900, L: Math.pow(10, -2.821), col: '#ff7a52', n: 'Proxima Centauri (red dwarf)' }, d: 0.04848, S: 0.641, R: 1.02, M: 1.055, A: 0.3, frac: fr(5.1e18, 5.9722e24), tx: 1000, field: null, tex: 'rock',
      how: { d: 'm', R: 'g', M: 'm', A: 'g', frac: 'g', tx: 'g' }, src: ['exoarchive', 'nasaProxb'], note: 'Only a MINIMUM mass is measured (the star’s wobble). Nobody has measured its size: the radius is a guess from the mass. Air is a “what if”.' },
    k452b: { n: 'Kepler-452b', e: '🟠', star: { teff: 5757, L: Math.pow(10, 0.0845), col: '#fff1c4', n: 'Kepler-452 (Sun-like G star)' }, d: 1.046, S: 1.10, R: 1.63, M: 3.29, A: 0.3, frac: fr(5.1e18, 5.9722e24), tx: 1000, field: null, tex: 'rock',
      how: { d: 'm', R: 'm', M: 'g', A: 'g', frac: 'g', tx: 'g' }, src: ['exoarchive', 'nasaK452b', 'mullally'], note: 'Size measured (transits). Mass is a guess from a size–mass rule. It sits in the 1.5–2 size “gap”, so it may be rocky or a puffy mini-Neptune. Some scientists say it is not even confirmed (Mullally 2018).' } };
  const PRESET_ORDER = ['earth', 'mars', 'venus', 'moon', 't1e', 'proxb', 'k452b'];
  const ICY = { // Europa and Enceladus (NASA pages + JPL SSD sizes). Shell thickness: NASA facts 15–25 km; Juno MWR 2025: ~29 km cold outer layer
    europa: { n: 'Europa', parent: 'Jupiter', R: 1560.8, shell: [15, 25], ocean: [60, 150], src: ['jplSats', 'nasaEuropa', 'juno', 'clipper'] },
    enceladus: { n: 'Enceladus', parent: 'Saturn', R: 252.1, shell: [1, 5], shellNote: 'at the south pole', src: ['jplSats', 'nasaEnceladus'] } };

  // ---------- 8. A world → its numbers and the water badge ----------
  function evaluate(w) {
    const star = w.star, sRel = w.S != null && w.useS ? w.S : star.L / (w.d * w.d), M = w.M, R = w.R, g = w.g != null ? w.g : gOf(M, R), vesc = vescOf(M, R);
    const H = hz(star.teff, star.L, M), T0 = teq(sRel, w.A), P = pressure(w.frac, M, R), dT = greenhouse(P), T = T0 + dT, ph = phase(T, P);
    const out = { sRel, M, R, g, vesc, hz: H, T0, P, dT, T, ph, jump: jump(g), weight: g / GE, kind: sizeKind(R), tboil: tBoil(P), tsub: tSub(P) };
    out.gases = GASES.map(q => ({ ...q, vrms: vrms(w.tx, q.mu), keep: keeps(vesc, w.tx, q.mu) }));
    let k, why, whyG;
    if (P < PT) { k = T < out.tsub ? 'ice' : 'gone';
      why = k === 'ice' ? 'So little air that water can only be ice: if it warms up it skips water and turns straight into gas.' : 'Too little air: any water would boil away into gas.';
      whyG = `P = ${fmtP(P)} is below the triple point (611.657 Pa), so liquid is impossible; T = ${T.toFixed(0)} K vs frost point ${out.tsub.toFixed(0)} K.`; }
    else if (sRel > H.seff.rg) { k = 'steam'; why = 'Too close to the star: oceans would boil into a runaway greenhouse, like Venus.';
      whyG = `Sunlight ${sRel.toFixed(2)}× Earth is above the runaway-greenhouse limit ${H.seff.rg.toFixed(2)}× (Kopparapu 2014).`; }
    else if (sRel < H.seff.mg) { k = 'ice'; why = 'Too far from the star: even thick CO₂ air can’t keep it warm, so it’s a snowball.';
      whyG = `Sunlight ${sRel.toFixed(3)}× Earth is below the maximum-greenhouse limit ${H.seff.mg.toFixed(3)}× (Kopparapu 2014).`; }
    else if (ph === 'ice') { k = 'ice'; why = 'In the zone, but too cold: it needs more air (more greenhouse warming) to melt.';
      whyG = `T ≈ ${T.toFixed(0)} K (${T0.toFixed(0)} K + ${dT.toFixed(0)} K toy greenhouse) is below 273 K.`; }
    else if (ph === 'liquid') { k = 'liquid'; why = 'Just right: warm enough to melt and enough air pressure to keep water from boiling.';
      whyG = `T ≈ ${T.toFixed(0)} K lies between freezing (273 K) and boiling at ${fmtP(P)} (${out.tboil.toFixed(0)} K).`; }
    else { k = 'steam'; why = 'Too hot for this much air: water would boil.'; whyG = `T ≈ ${T.toFixed(0)} K is above the boiling point ${out.tboil.toFixed(0)} K at ${fmtP(P)}.`; }
    out.badge = { k, why, whyG }; return out; }
  function fmtP(P) { return P >= 1e5 * 0.95 ? (P / 1e5).toPrecision(3) + ' bar' : P >= 1000 ? (P / 1000).toPrecision(3) + ' kPa' : P >= 0.01 ? P.toPrecision(3) + ' Pa' : P.toExponential(1) + ' Pa'; }

  // ---------- 9. Sources (u = original page, f = saved copy in _sources/) ----------
  const SRC = {
    k14: { t: 'Kopparapu et al. 2014, ApJL 787 L29: habitable zones around main-sequence stars, dependence on planet mass', u: 'https://arxiv.org/abs/1404.5292', f: 'kopparapu2014-arxiv.pdf' },
    k13: { t: 'Kopparapu et al. 2013, ApJ 765 131, and its 2013 erratum (ApJ 770 82)', u: 'https://arxiv.org/abs/1301.6674', f: 'kopparapu2013-erratum-iop.pdf' },
    hzpy: { t: 'VPL habitable-zone calculator coefficients (hz.py)', u: 'https://github.com/rodrigonemmen/hzcalc', f: 'hz.py' },
    zeng: { t: 'Zeng, Sasselov & Jacobsen 2016, ApJ 819 127: mass–radius relation for rocky planets', u: 'https://arxiv.org/abs/1512.08827', f: 'zeng2016-arxiv.pdf' },
    fulton: { t: 'Fulton et al. 2017, AJ 154 109: the California-Kepler Survey radius gap (1.5–2.0 Earth radii)', u: 'https://arxiv.org/abs/1703.10375', f: 'fulton2017-arxiv-abs.html' },
    zc17: { t: 'Zahnle & Catling 2017, ApJ 843 122: the cosmic shoreline', u: 'https://arxiv.org/abs/1702.03386', f: 'zahnle-catling2017-arxiv.pdf' },
    if97: { t: 'IAPWS R7-97(2012) industrial formulation IF97: saturation (boiling) line, Eq. 30', u: 'https://iapws.org/technical-guidance/release/IF97-Rev', f: 'iapws-if97.pdf' },
    r14: { t: 'IAPWS R14-08(2011): melting and sublimation curves of water', u: 'https://iapws.org/technical-guidance/release/MeltSub', f: 'iapws-r14-melt-sub.pdf' },
    mamajek: { t: 'Pecaut & Mamajek 2013 / Mamajek dwarf-star table v2022.04.16 (K5V, M5V rows)', u: 'https://www.pas.rochester.edu/~emamajek/EEM_dwarf_UBVIJHK_colors_Teff.txt', f: 'mamajek-dwarf-table.txt' },
    nasaEarth: { t: 'NASA NSSDCA Earth fact sheet', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html', f: 'earth.html' },
    nasaMars: { t: 'NASA NSSDCA Mars fact sheet', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html', f: 'mars.html' },
    nasaVenus: { t: 'NASA NSSDCA Venus fact sheet', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html', f: 'venus.html' },
    nasaMoon: { t: 'NASA NSSDCA Moon fact sheet', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html', f: 'moon.html' },
    nasaMoonFacts: { t: 'NASA Science: Moon facts (127 °C in full Sun)', u: 'https://science.nasa.gov/moon/facts/', f: 'nasa-moon-facts.html' },
    nasaAll: { t: 'NASA NSSDCA planetary fact sheet (all planets)', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', f: 'planetary_factsheet_.html' },
    nasaMercury: { t: 'NASA NSSDCA Mercury fact sheet', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html', f: 'mercury.html' },
    nasaPluto: { t: 'NASA NSSDCA Pluto fact sheet', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/plutofact.html', f: 'pluto.html' },
    jplSats: { t: 'JPL Solar System Dynamics: planetary satellite physical parameters (GM, mean radius)', u: 'https://ssd.jpl.nasa.gov/sats/phys_par/', f: 'jpl-ssd-sat-phys-par.html' },
    saturnaxis: { t: 'Terrestrial atmospheres: escape needs mean speed below ~1/6 of escape speed; Earth exosphere 700–1400 K', u: 'https://saturnaxis.github.io/ASTP-720/lectures/terrestrial-atmospheres.html', f: 'saturnaxis-terrestrial-atmospheres.html' },
    spangler: { t: 'Spangler (U. Iowa): retention of planetary atmospheres, escape speed vs rms speed ×5–6, exosphere temperature', u: 'http://homepage.physics.uiowa.edu/~spangler/Spring2010/', f: 'spangler-atmosphere-retention.pdf' },
    marsExobase: { t: 'MAVEN-based Martian exobase temperatures: median 174 K for CO₂', u: 'https://doi.org/10.1029/2021JE007065', f: 'mars-exobase-maven-sjdz.html' },
    venusExo: { t: 'Schubert et al. 1980 (NASA NTRS): Venus dayside exospheric temperature about 300 K', u: 'https://ntrs.nasa.gov/citations/19810042406', f: 'ntrs-schubert1980-venus-atmosphere.html' },
    maven: { t: 'NASA 2015: MAVEN reveals the solar wind strips about 100 g of gas per second from Mars', u: 'https://www.nasa.gov/news-release/nasa-mission-reveals-speed-of-solar-wind-stripping-martian-atmosphere/', f: 'nasa-maven-solar-wind-stripping.html' },
    gunell: { t: 'Gunell et al. 2018, A&A 614 L3: why an intrinsic magnetic field does not protect a planet against atmospheric escape', u: 'https://doi.org/10.1051/0004-6361/201832934', f: '' },
    magneto: { t: 'NASA: Earth’s magnetosphere, protecting our planet from harmful space energy', u: 'https://science.nasa.gov/science-research/earth-science/earths-magnetosphere-protecting-our-planet-from-harmful-space-energy/', f: 'nasa-earth-magnetosphere.html' },
    venusFacts: { t: 'NASA Science: Venus facts (no internal magnetic field; induced field)', u: 'https://science.nasa.gov/venus/venus-facts/', f: 'nasa-venus-no-magnetic-field.html' },
    marsFacts: { t: 'NASA Science: Mars facts (no global magnetic field today)', u: 'https://science.nasa.gov/mars/facts/', f: 'nasa-mars-facts.html' },
    exoarchive: { t: 'NASA Exoplanet Archive, composite parameters table (radius, mass, insolation, star)', u: 'https://exoplanetarchive.ipac.caltech.edu/', f: 'exoarchive-pscomppars.csv' },
    nasaT1e: { t: 'NASA: TRAPPIST-1 e', u: 'https://science.nasa.gov/exoplanet-catalog/trappist-1-e/', f: 'nasa-trappist-1e.html' },
    nasaT1lineup: { t: 'NASA: TRAPPIST-1 planet lineup (likely tidally locked)', u: 'https://science.nasa.gov/photojournal/trappist-1-planet-lineup/', f: 'nasa-trappist-1-lineup.html' },
    nasaProxb: { t: 'NASA: Proxima Centauri b', u: 'https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/', f: 'nasa-proxima-b.html' },
    nasaK452b: { t: 'NASA: Kepler-452 b', u: 'https://science.nasa.gov/exoplanet-catalog/kepler-452-b/', f: 'nasa-kepler-452b.html' },
    mullally: { t: 'Mullally et al. 2018: Kepler-452b cannot be confirmed by statistics alone', u: 'https://arxiv.org/abs/1803.11307', f: 'mullally2018-arxiv-abs.html' },
    nasaHZ: { t: 'NASA: the habitable zone (G, K, M stars; red-dwarf flares, X-ray and UV)', u: 'https://science.nasa.gov/exoplanets/habitable-zone/', f: 'nasa-habitable-zone.html' },
    nasaEuropa: { t: 'NASA Science: Europa facts (ice shell 15–25 km, ocean 60–150 km)', u: 'https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts/', f: 'nasa-europa-facts.html' },
    juno: { t: 'NASA: Juno measures the thickness of Europa’s ice shell (~29 km cold outer layer)', u: 'https://www.nasa.gov/missions/juno/nasas-juno-measures-thickness-of-europas-ice-shell/', f: 'nasa-juno-europa-ice-shell.html' },
    clipper: { t: 'NASA Europa Clipper: ingredients for life (twice Earth’s ocean water, tidal flexing)', u: 'https://europa.nasa.gov/why-europa/ingredients-for-life/', f: 'nasa-europa-clipper-ocean.html' },
    nasaEnceladus: { t: 'NASA Science: Enceladus (jets, global ocean, ice 1–5 km at the south pole)', u: 'https://science.nasa.gov/saturn/moons/enceladus/', f: 'moon-enceladus.html' } };
  const SIMPLE = [
    'Jumps: you jump exactly 1 ft on Earth, and push off just as hard everywhere, so the height is 1 ft × (Earth’s gravity ÷ this world’s gravity). Air is ignored.',
    'Temperature: one number for the whole planet (sunlight spread evenly over the ball). Real planets have hot days, cold nights and poles.',
    'Greenhouse warming is a TOY rule fitted through just two planets (Earth and Venus). Mars comes out about 211 K; NASA’s fact sheet average is about 214 K (−59 °C).',
    'The habitable-zone edges use Kopparapu 2014 for 0.1, 1 and 5 Earth masses; in between we draw a straight line (in log mass).',
    'The rocky size–mass rule (Zeng 2016) was fitted for 1–8 Earth masses. Below 1 Earth mass we stretch it (labelled “extended”).',
    'Air keeping uses the “escape speed > about 6 × typical speed” rule with one top-of-air temperature. Real escape also depends on the star’s X-rays, the solar wind and impacts.',
    'The air amount on exoplanets is a what-if. Nobody has measured air on TRAPPIST-1e, Proxima b or Kepler-452b.',
    'The water map draws the ice–liquid line straight up at 273.16 K (it really leans a tiny bit).',
    'The cosmic shoreline line is drawn by eye in the paper; ours is the same I ∝ v⁴ line placed through Mars.' ];
  return { SIGMA, S0, KB, AMU, ME, RE, GE, VE, TP, PT, TC, PC, K14, K13, seffOf, runawaySeff, hz, hz13, teq, GH, greenhouse, psat, psub, tBoil, tSub, phase,
    CMF, ZK, massFromR, rFromMass, gOf, vescOf, FT, JUMP_EARTH_FT, TAKEOFF, jump, fmtFt, sizeKind, GASES, vrms, KEEP, keeps, pressure, SHORE_V0, shoreI, SHORE, STARS, WORLDS, PRESET_ORDER, ICY,
    evaluate, fmtP, SRC, SIMPLE, clamp };
});
