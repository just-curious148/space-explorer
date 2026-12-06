/* v13 Seasons module: 🌍 orbit (tilt, not distance), 🔦 sun angle, 🤔 what if (no tilt / Neptune / Uranus), 🌳 ice & life zones.
   Sun position: low-precision NOAA/Astronomical Almanac formulas (good to about 0.01°). Day 0 = Jan 1. Registers SCENES.seasons3d. */
(function () {
  const SAY = (m, k) => { try { return !!(window.M3DSay && M3DSay.cue && M3DSay.cue(m, k)); } catch (e) { return false; } };
  'use strict';
  const { D2R, clamp } = M3D, TAU = Math.PI * 2, MM = window.M3DMoon, EPS = 23.44, YR = 365.25;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const MONTH_TEX = MON.map((_, i) => `textures/m3d/earth-${String(i + 1).padStart(2, '0')}-1024.jpg`);
  const AU_MI = 92.956; // million miles
  const sun = d => { const g = (357.528 + 0.9856003 * d) * D2R, L = 280.460 + 0.9856474 * d, lam = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * D2R;
    const r = 1.00014 - 0.01671 * Math.cos(g) - 0.00014 * Math.cos(2 * g); return { lam: ((lam % TAU) + TAU) % TAU, r, dec: Math.asin(Math.sin(EPS * D2R) * Math.sin(lam)) / D2R }; };
  const md = d => { d = ((Math.floor(d) % 365) + 365) % 365; let m = 0; while (d >= ML[m]) { d -= ML[m]; m++; } return [m, d + 1]; };
  const dateStr = d => { const [m, day] = md(d); return MON[m] + ' ' + day; };
  const dayOf = (m, day) => ML.slice(0, m).reduce((a, b) => a + b, 0) + day - 1 + 0.5;
  const D = { mar: dayOf(2, 20), jun: dayOf(5, 21), sep: dayOf(8, 22), dec: dayOf(11, 21), peri: dayOf(0, 3), aph: dayOf(6, 4) };
  const seasonN = lam => ['spring', 'summer', 'fall', 'winter'][Math.floor(((lam / D2R) % 360) / 90)];
  const SEM = { spring: '🌸', summer: '☀️', fall: '🍂', winter: '❄️' }, OPP = { spring: 'fall', summer: 'winter', fall: 'spring', winter: 'summer' };
  const dayLen = (lat, dec) => { const p = lat * D2R, q = dec * D2R, c = (Math.sin(-0.833 * D2R) - Math.sin(p) * Math.sin(q)) / (Math.cos(p) * Math.cos(q) || 1e-9); return c <= -1 ? 24 : c >= 1 ? 0 : 2 * Math.acos(c) / D2R / 15; };
  const noonEl = (lat, dec) => 90 - Math.abs(lat - dec);
  const hm = h => { const H = Math.floor(h), m = Math.round((h - H) * 60); return m === 60 ? (H + 1) + ' h' : H + ' h ' + (m ? m + ' min' : ''); };
  const earthTex = (K, d) => K.tex(MONTH_TEX[md(d)[0]]);
  const sunMesh = (K, S, r, glow) => { const T = K.THREE, m = new T.Mesh(new T.SphereGeometry(r, 48, 32), new T.MeshBasicMaterial({ color: 0xffd878 })), g = K.glow(MM.SUNG, glow); m.layers.set(1); g.layers.set(1); S.add(m); S.add(g); return m; };
  function chartBox(g, w, h, title) { g.clearRect(0, 0, w, h); g.font = '600 11px system-ui,sans-serif'; g.fillStyle = '#cdd6ff'; g.fillText(title, 10, 14); return { x0: 46, x1: w - 12, y0: 20, y1: h - 16 }; }
  function monthAxis(g, b, h) { g.fillStyle = '#8f9be0'; g.font = '10px system-ui,sans-serif'; let acc = 0; for (let m = 0; m < 12; m++) { const x = b.x0 + (b.x1 - b.x0) * acc / 365; g.fillRect(x, b.y1, 1, 3); g.fillText(MON[m][0], x + (b.x1 - b.x0) * ML[m] / 365 / 2 - 3, h - 4); acc += ML[m]; } }

  /* ===== 🌍 The orbit: tilt makes seasons, not distance ===== */
  function orbit(K, ui, C) { const T = K.THREE, S = new T.Scene(), R = 30, ER = 2.2, st = { d: dayOf(0, 3), play: false, speed: 12, spin: 0 };
    S.add(K.stars(1800, 1500, 5)); sunMesh(K, S, 3.4, 30); S.add(new T.PointLight(0xffffff, 3.2, 0, 0)); S.add(new T.AmbientLight(0xb8c4ff, 0.06));
    const pts = []; for (let i = 0; i <= 360; i++) { const s = sun(i * YR / 360), a = s.lam + Math.PI; pts.push(new T.Vector3(R * s.r * Math.cos(a), 0, -R * s.r * Math.sin(a))); }
    const ring = K.line(pts, 0x5d6bc0, 0.8); ring.layers.set(1); S.add(ring);
    const tilt = new T.Group(); tilt.rotation.x = -EPS * D2R; S.add(tilt); const mat = new T.MeshStandardMaterial({ map: earthTex(K, st.d), roughness: 0.9 }), earth = new T.Mesh(new T.SphereGeometry(ER, 64, 48), mat); tilt.add(earth);
    const axis = K.line([[0, -ER * 1.6, 0], [0, ER * 1.6, 0]], 0x7fe3ff, 0.95); axis.layers.set(1); tilt.add(axis);
    const ray = K.line([[0, 0, 0], [1, 0, 0]], 0xffd23f, 0.5, [0.6, 0.4]); ray.layers.set(1); S.add(ray);
    const ic = MM.insetCam(K, 10); let slide = null, curM = -1;
    const posOf = d => { const s = sun(d), a = s.lam + Math.PI; return new T.Vector3(R * s.r * Math.cos(a), 0, -R * s.r * Math.sin(a)); };
    const marks = [['peri', '📏 Closest · Jan 3', 'o'], ['aph', '📏 Farthest · Jul 4', 'o'], ['jun', '☀️ June solstice', 'y'], ['dec', '❄️ December solstice', 'c'], ['mar', '🌸 March equinox', 'dim'], ['sep', '🍂 September equinox', 'dim']];
    const MSG = { peri: 'Closest to the Sun: about 91.4 million miles, on about January 3. That is winter in the north! So being close does not make summer.', aph: 'Farthest from the Sun: about 94.5 million miles, on about July 4. That is summer in the north!',
      jun: 'June solstice: the North Pole is tipped toward the Sun. Long, hot days in the north; short days in the south.', dec: 'December solstice: the North Pole is tipped away from the Sun. Winter in the north, summer in Australia and Argentina.',
      mar: 'March equinox: the tilt points sideways, so day and night are about 12 hours each everywhere.', sep: 'September equinox: day and night are about 12 hours each everywhere.' };
    const go = k => { st.d = D[k]; slide && slide.set(st.d); st.setPlay && st.setPlay(false); };
    const v = { scene: S, home: { th: 2.45, ph: 0.5, d: 80, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 8, dMax: 160, phMin: -1.4, phMax: 1.5 }, cam: { fov: 45 },
      hint: 'Drag to turn · pinch to zoom · watch the blue axis: it always leans the same way',
      scale: ['Earth and the Sun are drawn hundreds of times bigger than real so you can see them.', 'The orbit’s shape is true: it is almost a circle (only about 3% closer in January).', 'Earth’s daily spin is slowed down a lot.'],
      tools() { MM.playBtn(ui, st); ui.slider('⏩', 0, 100, 1, 40, x => { st.speed = 2 * Math.pow(30, x / 100); return Math.round(st.speed) + ' d/s'; }, 'Speed in days per second');
        slide = ui.slider('📅', 0, 364.9, 0.5, st.d, x => { st.d = x; return dateStr(x); }, 'Date');
        const g = k => { go(k); SAY('seasons3d', k); }; ui.btn('❄️ Dec', () => g('dec')); ui.btn('🌸 Mar', () => g('mar')); ui.btn('☀️ Jun', () => g('jun')); ui.btn('🍂 Sep', () => g('sep')); ui.btn('📏 Closest (Jan)', () => g('peri')); },
      act(k) { if (D[k] != null) { go(k); SAY('seasons3d', k); } },
      update(dt) { if (st.play) { st.d = (st.d + st.speed * dt) % 365; slide && slide.set(st.d); } st.spin += dt * 0.5; earth.rotation.y = st.spin;
        const p = posOf(st.d); tilt.position.copy(p); K.setLine(ray, [new T.Vector3(), p.clone().multiplyScalar(1 - ER * 1.2 / p.length())]);
        const m = md(st.d)[0]; if (m !== curM) { curM = m; mat.map = earthTex(K, st.d); mat.needsUpdate = true; } },
      labels() { const p = tilt.position, s = sun(st.d), sn = seasonN(s.lam), occ = [{ c: p, r: ER }];
        const L = [{ pos: new T.Vector3(0, -5, 0), txt: '☀️ Sun', cls: 'y big', msg: 'The Sun. Sunlight spreads out from it in every direction.' },
          { pos: p.clone().add(new T.Vector3(0, -ER - 1.4, 0)), txt: '🌍 Earth · north ' + SEM[sn] + ' ' + sn, cls: 'big', msg: 'Earth. Its spin axis (blue line) is tipped 23.4°, and it keeps pointing the same way in space all year.', occ: [] },
          { pos: new T.Vector3(0, ER * 1.75, 0).applyEuler(tilt.rotation).add(p), txt: 'N', cls: 'c', msg: 'The North Pole end of Earth’s axis. It points toward the North Star all year.', occ: [] }];
        marks.forEach(([k, t, c]) => L.push({ pos: posOf(D[k]).multiplyScalar(1.07), txt: t, cls: c, go: k, msg: MSG[k], occ })); return L; },
      read() { const s = sun(st.d), sn = seasonN(s.lam), mi = s.r * AU_MI, tip = Math.abs(s.dec) < 3 ? 'tipped <b>sideways</b> to the Sun' : s.dec > 0 ? 'tipped <b>toward</b> the Sun' : 'tipped <b>away from</b> the Sun';
        const near = st.d < 20 || st.d > 355 ? ' <b class="m3-warn">(closest all year, yet it is winter up north!)</b>' : Math.abs(st.d - D.aph) < 12 ? ' <b>(farthest, yet it is summer up north!)</b>' : '';
        return `<div class="m3-mod">🍂 Seasons · Earth’s orbit</div><div class="m3-big">📅 ${dateStr(st.d)}: ${SEM[sn]} ${sn} in the north</div><div>${SEM[OPP[sn]]} ${OPP[sn]} in the south (Australia, Argentina) · North Pole ${tip}</div><div>Sun is <b>${mi.toFixed(1)} million miles</b> away${near}</div>`; },
      strip: { h: 86, draw(g, w, h) { const b = chartBox(g, w, h, '📏 Distance to Sun (orange)   ·   🏠 33°N noon Sun height (yellow)'), X = d => b.x0 + (b.x1 - b.x0) * d / 365;
        const plot = (f, lo, hi, col) => { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); for (let d = 0; d <= 365; d += 2) { const y = b.y1 - (b.y1 - b.y0) * (f(d) - lo) / (hi - lo); d ? g.lineTo(X(d), y) : g.moveTo(X(d), y); } g.stroke(); };
        plot(d => sun(d).r * AU_MI, 91.2, 94.7, '#ff9f43'); plot(d => noonEl(33.2, sun(d).dec), 30, 82, '#ffd23f'); monthAxis(g, b, h);
        g.fillStyle = '#ff9f43'; g.fillText('closest', X(3) + 2, b.y1 - 2); g.fillStyle = '#ffd23f'; g.fillText('Sun lowest', X(330) - 46, b.y1 - 6);
        g.fillStyle = '#ff3b30'; g.fillRect(X(st.d) - 1, b.y0, 2, b.y1 - b.y0); } },
      inset: { cap: 'From the Sun', render(r) { const p = tilt.position; ic.fov = 2 * Math.atan(ER * 1.35 / p.length()) / D2R; ic.updateProjectionMatrix(); ic.position.set(0, 0, 0); ic.up.set(0, 1, 0); ic.lookAt(p); r.render(S, ic); } } };
    return v; }

  /* ===== 🔦 Sun angle: spread, air path, time of day, summer vs winter, and the "closer to the Sun?" myth ===== */
  const PLACES = { np: ['🧊 North Pole', 90, 0], home: ['🏠 33°N', 33.2, 0], eq: ['🌴 Equator (Ecuador)', 0, -78.5], sp: ['🐧 South Pole', -90, 0] };
  // Sun height at a clock hour (local solar time; 12 = noon), from latitude and the Sun's declination.
  const elAt = (lat, dec, h) => { const p = lat * D2R, q = dec * D2R, H = (h - 12) * 15 * D2R; return Math.asin(Math.sin(p) * Math.sin(q) + Math.cos(p) * Math.cos(q) * Math.cos(H)) / D2R; };
  // Air mass (Kasten & Young 1989): how many "straight-down" thicknesses of air the sunlight crosses. 1 overhead, ~2 at 30°, ~5.6 at 10°, ~38 at the horizon.
  const airMass = el => { if (el <= 0) return 38; const z = 90 - el; return 1 / (Math.cos(z * D2R) + 0.50572 * Math.pow(96.07995 - z, -1.6364)); };
  // Clear-sky share of sunlight that reaches the ground (Meinel & Meinel rule of thumb).
  const airLeft = el => el <= 0 ? 0 : Math.pow(0.7, Math.pow(airMass(el), 0.678));
  // Sun colour after the air scatters blue away (a simple picture model, not a spectrum).
  const sunRGB = el => { const a = airMass(Math.max(0.3, el)) - 1; return [255, Math.round(255 * Math.max(0.28, Math.exp(-0.075 * a))), Math.round(235 * Math.exp(-0.32 * a))]; };
  const rgb = (c, o) => `rgba(${c[0]},${c[1]},${c[2]},${o == null ? 1 : o})`;
  const sunWord = el => el <= 0 ? 'set' : el < 4 ? 'red' : el < 12 ? 'orange' : el < 30 ? 'yellow' : 'white-yellow';
  const clock = h => { const H = Math.floor(h), m = Math.round((h - H) * 60) % 60, hh = ((H + 11) % 12) + 1; return hh + ':' + String(m).padStart(2, '0') + (H < 12 ? ' AM' : ' PM'); };
  const LENS = { spread: '🔦 Spread', air: '🌫️ Air & color', day: '🕐 Time of day', sw: '☀️❄️ Summer vs winter', myth: '🤔 Closer to the Sun?' };
  function txt(g, s, x, y, col, f, al) { g.font = f || '600 12px system-ui,sans-serif'; g.fillStyle = col || '#e8ecff'; g.textAlign = al || 'left'; g.fillText(s, x, y); g.textAlign = 'left'; }
  // One "slice of sky": ground, an air layer, a beam of sunlight at angle el. Draws the patch it lights and the air it crosses.
  function slice(g, x0, y0, w, h, el, o) { o = o || {}; const gy = y0 + h - 16, th = Math.min(h * 0.42, 46), top = gy - th, c = sunRGB(el), lowSky = el > 0 && el < 15;
    const sky = g.createLinearGradient(0, y0, 0, gy); sky.addColorStop(0, el > 0 ? '#16246a' : '#070b26'); sky.addColorStop(1, el <= 0 ? '#0b1033' : lowSky ? '#c2603a' : '#3d6fd0'); g.fillStyle = sky; g.fillRect(x0, y0, w, gy - y0);
    g.fillStyle = 'rgba(120,170,255,.22)'; g.fillRect(x0, top, w, th); g.strokeStyle = 'rgba(160,200,255,.6)'; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x0, top); g.lineTo(x0 + w, top); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#3d4a2a'; g.fillRect(x0, gy, w, y0 + h - gy); if (o.air !== false) txt(g, 'air', x0 + 4, top + 12, '#a8c4ff', '600 10px system-ui,sans-serif');
    if (el <= 0) { txt(g, '🌙 Sun is down', x0 + w / 2, y0 + h * 0.45, '#cdd6ff', '700 12px system-ui,sans-serif', 'center'); return { foot: 0 }; }
    const e = el * D2R, cx = x0 + w * (o.cx || 0.62), bw = o.bw || Math.min(18, w * 0.09), foot = bw / Math.sin(e), dx = Math.cos(e), dy = Math.sin(e), L = 2 * (h + w);
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
    g.fillStyle = rgb(c, 0.3); g.beginPath(); g.moveTo(cx - foot / 2, gy); g.lineTo(cx + foot / 2, gy); g.lineTo(cx + foot / 2 - dx * L, gy - dy * L); g.lineTo(cx - foot / 2 - dx * L, gy - dy * L); g.closePath(); g.fill();
    // the part of the ray inside the air layer, plus scattered blue dots (more air = more blue knocked away)
    const tIn = th / dy, ax = cx - dx * tIn, ay = top; g.strokeStyle = rgb(c, 0.95); g.lineWidth = 3; g.beginPath(); g.moveTo(cx, gy); g.lineTo(ax, ay); g.stroke();
    if (o.dots !== false) { const n = Math.min(46, Math.round(airMass(el) * 5)); g.fillStyle = 'rgba(110,170,255,.95)'; for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, px = cx - dx * tIn * f, py = gy - dy * tIn * f, k = ((i * 37) % 11) / 11 - 0.5; g.beginPath(); g.arc(px + k * 10 * dy, py - k * 10 * dx + (i % 2 ? 5 : -5), 1.8, 0, TAU); g.fill(); } }
    g.fillStyle = rgb(c); g.fillRect(cx - foot / 2, gy - 2, foot, 5);
    const sx = cx - dx * Math.min(L, (gy - y0 - 12) / Math.max(dy, 0.05)), sy = gy - dy * Math.min(L, (gy - y0 - 12) / Math.max(dy, 0.05)), sxc = clamp(sx, x0 + 12, x0 + w - 12), syc = clamp(sy, y0 + 12, gy - 8);
    const glow = g.createRadialGradient(sxc, syc, 2, sxc, syc, 18); glow.addColorStop(0, rgb(c)); glow.addColorStop(1, rgb(c, 0)); g.fillStyle = glow; g.beginPath(); g.arc(sxc, syc, 18, 0, TAU); g.fill(); g.fillStyle = rgb(c); g.beginPath(); g.arc(sxc, syc, 7, 0, TAU); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 1.3; g.beginPath(); g.arc(cx, gy, 20, Math.PI, Math.PI + e, false); g.stroke(); txt(g, Math.round(el) + '°', cx + 6, gy - 6, '#fff', '700 12px system-ui,sans-serif');
    g.restore(); return { foot, bw }; }

  function angle(K, ui, C) { const T = K.THREE, S = new T.Scene(), R = 5, B = 0.85, st = { d: D.jun, lat: 33.2, lon: 0, place: 'home', hr: 12, lens: 'spread' };
    S.add(K.stars(1500, 1500, 11)); MM.sunLight(K, S, 100, 0.1);
    const G = new T.Group(); S.add(G); const mat = new T.MeshStandardMaterial({ map: earthTex(K, st.d), roughness: 0.9 }), earth = new T.Mesh(new T.SphereGeometry(R, 96, 64), mat); G.add(earth);
    const atmo = new T.Mesh(new T.SphereGeometry(R * 1.09, 64, 48), new T.MeshBasicMaterial({ color: 0x6fa8ff, transparent: true, opacity: 0.14, depthWrite: false })); atmo.layers.set(1); S.add(atmo);
    const axis = K.line([[0, -R * 1.3, 0], [0, R * 1.3, 0]], 0x7fe3ff, 0.9); axis.layers.set(1); G.add(axis);
    const pin = new T.Mesh(new T.SphereGeometry(0.12, 16, 12), new T.MeshBasicMaterial({ color: 0xff3b30 })); earth.add(pin);
    const NR = 10, NS = 40, pos = new Float32Array((NR * NS + 1) * 3), idx = []; for (let r = 0; r < NR; r++) for (let s = 0; s < NS; s++) { const a = 1 + r * NS + s, b = 1 + r * NS + (s + 1) % NS; if (r === 0) idx.push(0, a, b); else { const c = a - NS, e = b - NS; idx.push(c, a, b, c, b, e); } }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setIndex(idx);
    const patch = new T.Mesh(pg, new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.75, side: T.DoubleSide, depthWrite: false })); patch.layers.set(1); S.add(patch);
    const beam = new T.Mesh(new T.CylinderGeometry(B, B, 1, 32, 1, true), new T.MeshBasicMaterial({ color: 0xfff2a0, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false })); beam.rotation.z = Math.PI / 2; beam.layers.set(1); S.add(beam);
    const beamEdge = K.line([[0, 0, 0], [1, 0, 0]], 0xffd23f, 0.6); beamEdge.layers.set(1); S.add(beamEdge);
    let slide = null, latS = null, hrS = null, pb = {}, lb = {}, curM = -1; const P = new T.Vector3();
    const info = () => { const s = sun(st.d), el = elAt(st.lat, s.dec, st.hr), nel = noonEl(st.lat, s.dec), dl = dayLen(st.lat, s.dec); return { s, el, nel, dl, spread: el > 0 ? 1 / Math.sin(el * D2R) : Infinity, am: airMass(el), left: airLeft(el) }; };
    const power = el => el > 0 ? Math.sin(el * D2R) * airLeft(el) / airLeft(90) : 0; // warming per patch of ground, compared with an overhead Sun
    function setPlace(k) { const p = PLACES[k]; st.place = k; st.lat = p[1]; st.lon = p[2]; latS && latS.set(st.lat); Object.keys(pb).forEach(j => ui.toggle(pb[j], j === k)); }
    function setLens(k) { st.lens = k; Object.keys(lb).forEach(j => ui.toggle(lb[j], j === k)); if (k === 'sw') { setPlace('home'); setHr(12); } C.layout && C.layout(); }
    function setHr(h) { st.hr = h; hrS && hrS.set(h); }
    function build() { const s = sun(st.d), q = s.dec, i = info(); G.rotation.z = q * D2R; earth.rotation.y = -((st.lon + 180) / 360) * TAU + (st.hr - 12) / 24 * TAU; pin.position.set(...M3D.ll(st.lat, st.lon, R * 1.005));
      P.set(...M3D.ll(st.lat, st.lon, R)).applyEuler(earth.rotation).applyEuler(G.rotation); const y0 = P.y, z0 = P.z;
      const hit = (y, z) => { const rr = y * y + z * z, R2 = R * R * 1.0001; if (rr < R2 * 0.9999) return [-Math.sqrt(R2 - rr) - 0.02, y, z]; const k = Math.sqrt(R2 * 0.9999 / rr); return [-0.02, y * k, z * k]; };
      const ty = Math.round(y0 * 0.6 * 10) / 10; if (st.ty !== ty) { st.ty = ty; if (C.goal) C.goal.ty = ty; v.home.ty = ty; }
      const lit = i.el > 0 && P.x < 0; patch.visible = lit; let w = 0; const h0 = hit(y0, z0); pos.set(h0, 0);
      for (let r = 0; r < NR; r++) for (let sI = 0; sI < NS; sI++) { const a = sI / NS * TAU, rad = B * (r + 1) / NR; pos.set(hit(y0 + rad * Math.cos(a), z0 + rad * Math.sin(a)), 3 * (1 + w++)); }
      pg.attributes.position.needsUpdate = true; pg.computeBoundingSphere();
      const c = sunRGB(i.el); patch.material.color.setRGB(c[0] / 255, c[1] / 255, c[2] / 255); beam.material.color.setRGB(c[0] / 255, c[1] / 255, Math.max(0.3, c[2] / 255));
      const x1 = h0[0], x0 = -60; beam.scale.set(1, x1 - x0, 1); beam.position.set((x0 + x1) / 2, y0, z0); beam.visible = lit;
      K.setLine(beamEdge, [new T.Vector3(x0, y0 + B, z0), new T.Vector3(x1, y0 + B, z0)]); beamEdge.visible = lit; atmo.visible = st.lens === 'air';
      const m = md(st.d)[0]; if (m !== curM) { curM = m; mat.map = earthTex(K, st.d); mat.needsUpdate = true; } }
    // ---- the 2D "why" strip, one drawing per lens ----
    function drawSpread(g, w, h) { const b = chartBox(g, w, h, '☀️ Hours of daylight here, all year'), X = d => b.x0 + (b.x1 - b.x0) * d / 365, Y = v => b.y1 - (b.y1 - b.y0) * v / 24;
      g.strokeStyle = 'rgba(160,175,255,.25)'; g.lineWidth = 1; [0, 12, 24].forEach(v => { g.beginPath(); g.moveTo(b.x0, Y(v)); g.lineTo(b.x1, Y(v)); g.stroke(); g.fillStyle = '#8f9be0'; g.fillText(v + ' h', 8, Y(v) + 4); });
      g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.beginPath(); for (let d = 0; d <= 365; d += 2) { const y = Y(dayLen(st.lat, sun(d).dec)); d ? g.lineTo(X(d), y) : g.moveTo(X(d), y); } g.stroke(); monthAxis(g, b, h);
      g.fillStyle = '#ff3b30'; g.fillRect(X(st.d) - 1, b.y0, 2, b.y1 - b.y0); }
    const fnt = (w, n, b) => `${b ? b + ' ' : ''}${w < 520 ? n - 1.5 : n}px system-ui,sans-serif`;
    function drawAir(g, w, h) { const i = info(), W = Math.min(w * (w < 520 ? 0.44 : 0.5), 560); g.clearRect(0, 0, w, h); slice(g, 0, 0, W, h, i.el); const x = W + 10, f = fnt(w, 13, 700), fs = fnt(w, 12), dy = w < 520 ? 18 : 21;
      if (i.el <= 0) { txt(g, 'Night: no sunlight here now.', x, 26, '#e8ecff', f); return; }
      txt(g, `🌫️ Air path: ${i.am < 10 ? i.am.toFixed(1) : Math.round(i.am)}× longer`, x, 20, '#e8ecff', f);
      txt(g, '🔵 Air bounces blue away', x, 20 + dy, '#a8c4ff', fs); txt(g, '(that is why the sky is blue)', x, 20 + dy * 1.8, '#a8c4ff', fs);
      txt(g, `☀️ Sun looks ${sunWord(i.el)}`, x, 20 + dy * 2.9, rgb(sunRGB(i.el)), f);
      txt(g, `Light that gets through: ${Math.round(i.left * 100)}%`, x, 20 + dy * 3.9, '#e8ecff', fs);
      txt(g, 'Sun up 90°: 1× · 30°: 2×', x, h - 24, '#8f9be0', fnt(w, 11)); txt(g, '10°: 5.6× · horizon: 38×', x, h - 9, '#8f9be0', fnt(w, 11)); }
    function drawDay(g, w, h) { const s = sun(st.d), i = info(), b = { x0: 32, x1: w * (w < 520 ? 0.52 : 0.6), y0: 18, y1: h - 20 }, X = t => b.x0 + (b.x1 - b.x0) * (t - 4) / 16, top = Math.max(30, Math.ceil(i.nel / 10) * 10 + 5), Y = e => b.y1 - (b.y1 - b.y0) * Math.max(0, e) / top;
      g.clearRect(0, 0, w, h); txt(g, '☀️ Sun height today', 10, 13, '#cdd6ff', '600 11px system-ui,sans-serif');
      g.fillStyle = '#3d4a2a'; g.fillRect(b.x0, b.y1, b.x1 - b.x0, 3); [6, 9, 12, 15, 18].forEach(t => txt(g, t === 12 ? 'noon' : clock(t).replace(':00', ''), X(t), h - 6, '#8f9be0', '10px system-ui,sans-serif', 'center'));
      g.lineWidth = 3; for (let t = 4; t < 20; t += 0.1) { const e = elAt(st.lat, s.dec, t), e2 = elAt(st.lat, s.dec, t + 0.1); if (e <= 0 && e2 <= 0) continue; g.strokeStyle = rgb(sunRGB(e)); g.beginPath(); g.moveTo(X(t), Y(e)); g.lineTo(X(t + 0.1), Y(e2)); g.stroke(); }
      [0, Math.round(top / 2)].forEach(e => txt(g, e + '°', 6, Y(e) + 4, '#8f9be0', '10px system-ui,sans-serif'));
      if (i.el > 0) { const c = sunRGB(i.el); g.fillStyle = rgb(c); g.beginPath(); g.arc(X(st.hr), Y(i.el), 8, 0, TAU); g.fill(); }
      const x = b.x1 + 14, sw = w - x - 8, gy = h - 22; txt(g, `🕐 ${clock(st.hr)}: ${i.el > 0 ? Math.round(i.el) + '° up' : 'down'}`, x, 18, '#e8ecff', fnt(w, 13, 700));
      if (i.el > 0) { const sh = Math.min(sw - 20, 34 / Math.tan(i.el * D2R)), sx = x + 12; g.fillStyle = '#3d4a2a'; g.fillRect(x, gy, sw, 4); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(sx, gy - 1, (st.hr < 12 ? 1 : 1) * sh, 5); g.fillStyle = '#ffe0a0'; g.fillRect(sx - 2, gy - 34, 4, 34);
        txt(g, `🧍 shadow: ${sh >= sw - 21 ? 'very long' : (sh / 34).toFixed(1) + '× you'}`, x, 38, '#cdd6ff', fnt(w, 12));
        txt(g, `🔥 warming: ${Math.round(power(i.el) * 100)}%`, x, 56, '#ffd23f', fnt(w, 12, 600));
        txt(g, i.el < 20 ? 'Low Sun: weak' : st.hr > 11 && st.hr < 13 ? 'Noon: strongest' : 'Higher: stronger', x, 74, '#a8c4ff', fnt(w, 12)); }
      else txt(g, 'Night. Drag 🕐', x, 40, '#cdd6ff', fnt(w, 12)); }
    function drawSW(g, w, h) { g.clearRect(0, 0, w, h); const s1 = sun(D.jun).dec, s2 = sun(D.dec).dec, e1 = noonEl(st.lat, s1), e2 = noonEl(st.lat, s2), hw = w / 2 - 6, nm = (PLACES[st.place] && PLACES[st.place][1] === st.lat) ? PLACES[st.place][0].replace(/^\S+ /, '') : Math.abs(st.lat) + '°' + (st.lat >= 0 ? 'N' : 'S');
      [[0, e1, '☀️ Jun 21 noon'], [hw + 12, e2, '❄️ Dec 21 noon']].forEach(([x, e, t]) => { slice(g, x, 30, hw, h - 30, e, { cx: 0.7, dots: true }); txt(g, `${t}: ${Math.max(0, Math.round(e))}° up`, x + 4, 12, '#e8ecff', fnt(w, 12, 700)); txt(g, e > 0 ? `patch ${(1 / Math.sin(e * D2R)).toFixed(1)}× · air ${airMass(e).toFixed(1)}×` : 'Sun down', x + 4, 26, '#cdd6ff', fnt(w, 11)); });
      txt(g, w < 520 ? 'Same Sun. Only the angle changes.' : `${nm}: same Sun, same distance. Only the angle changes.`, w / 2, h - 3, '#ffd23f', fnt(w, 11, 600), 'center'); }
    function drawMyth(g, w, h) { g.clearRect(0, 0, w, h); const cy = h * 0.52, ox = Math.min(w * (w < 520 ? 0.27 : 0.32), 230), rx = Math.min(w * (w < 520 ? 0.2 : 0.27), 200), ry = Math.min(h * 0.3, rx * 0.32), sx = ox - rx * 0.017;
      txt(g, w < 520 ? '🤔 Summer = closer to the Sun? ❌ No!' : '🤔 Is it summer because we are closer to the Sun?  ❌ No!', 10, 15, '#ffd23f', fnt(w, 13, 700));
      const gl = g.createRadialGradient(sx, cy, 3, sx, cy, 26); gl.addColorStop(0, '#fff3c0'); gl.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gl; g.beginPath(); g.arc(sx, cy, 26, 0, TAU); g.fill();
      g.strokeStyle = '#5d6bc0'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(ox, cy, rx, ry, 0, 0, TAU); g.stroke();
      const e1x = ox - rx, e2x = ox + rx; g.fillStyle = '#5aa0ff'; [e1x, e2x].forEach(x => { g.beginPath(); g.arc(x, cy, 6, 0, TAU); g.fill(); });
      if (w < 520) { txt(g, '❄️ Jan: closest', e1x - 8, cy - 12, '#cfe3ff', '600 10px system-ui,sans-serif'); txt(g, '91.4M mi', e1x - 8, cy + 20, '#8f9be0', '10px system-ui,sans-serif');
        txt(g, '☀️ Jul: farthest', e2x + 8, cy - 12, '#cfe3ff', '600 10px system-ui,sans-serif', 'right'); txt(g, '94.5M mi', e2x + 8, cy + 20, '#8f9be0', '10px system-ui,sans-serif', 'right'); } else {
      txt(g, '❄️ Closest: early Jan', e1x, cy - 12, '#cfe3ff', '600 11px system-ui,sans-serif', 'center'); txt(g, '91.4 million mi', e1x, cy + 20, '#8f9be0', '10px system-ui,sans-serif', 'center');
      txt(g, '☀️ Farthest: early Jul', e2x, cy - 12, '#cfe3ff', '600 11px system-ui,sans-serif', 'center'); txt(g, '94.5 million mi', e2x, cy + 20, '#8f9be0', '10px system-ui,sans-serif', 'center'); }
      const x = ox + rx + (w < 520 ? 26 : 54), fs = fnt(w, 12), B6 = fnt(w, 12, 600);
      txt(g, 'Closest in winter (north)!', x, 38, '#e8ecff', B6);
      txt(g, '🌍 Earth: 8,000 mi wide', x, 58, '#cdd6ff', fs); txt(g, '☀️ Sun: 93,000,000 mi away', x, 74, '#cdd6ff', fs);
      txt(g, 'Near side: only 0.01% closer', x, 90, '#cdd6ff', fs); txt(g, '👉 It is the angle!', x, 112, '#ffd23f', fnt(w, 13, 700));
      txt(g, 'Orbit seen at a slant; really almost a circle.', 10, h - 6, '#8f9be0', fnt(w, 10)); }
    const STRIP = { spread: drawSpread, air: drawAir, day: drawDay, sw: drawSW, myth: drawMyth };
    const v = { scene: S, home: { th: -1.05, ph: 0.12, d: 21, tx: -2, ty: 0, tz: 0 }, lim: { dMin: 7, dMax: 70, phMin: -1.4, phMax: 1.4 }, cam: { fov: 45 },
      hint: 'Same flashlight beam everywhere · see how big its patch gets · drag to turn',
      scale: ['Earth is turned to the clock time you pick (🕐, local Sun time: 12 = noon).', 'The flashlight beam is a model: real sunlight covers the whole day side. The patch shows how the same amount of light spreads out.', 'The air layer is drawn far thicker than real (real air is thin like the skin of an apple). Air path numbers use the real Kasten–Young formula; sunlight left uses a clear-sky rule of thumb.', 'Sun colors are a simple picture of blue light being scattered away, not a measured spectrum.', 'Day length uses the standard sunrise rule (Sun’s top edge at the horizon, with air bending the light).'],
      tools() { Object.keys(LENS).forEach(k => { lb[k] = ui.btn(LENS[k], () => { setLens(k); SAY('seasons3d', k); }); });
        hrS = ui.slider('🕐', 5, 19, 0.25, st.hr, x => { st.hr = x; return clock(x); }, 'Time of day');
        Object.keys(PLACES).forEach(k => { pb[k] = ui.btn(PLACES[k][0], () => { setPlace(k); SAY('seasons3d', k); }); });
        latS = ui.slider('🧭', -90, 90, 1, st.lat, x => { if (Math.abs(x - st.lat) >= 0.5) st.lat = x; Object.keys(pb).forEach(j => ui.toggle(pb[j], PLACES[j][1] === st.lat)); return (x === 0 ? '0°' : Math.abs(x) + '°' + (x > 0 ? 'N' : 'S')); }, 'Latitude');
        slide = ui.slider('📅', 0, 364.9, 0.5, st.d, x => { st.d = x; return dateStr(x); }, 'Date');
        ui.btn('☀️ Jun 21', () => { st.d = D.jun; slide.set(st.d); SAY('seasons3d', 'jun'); }); ui.btn('❄️ Dec 21', () => { st.d = D.dec; slide.set(st.d); SAY('seasons3d', 'dec'); }); ui.btn('🌸 Mar 20', () => { st.d = D.mar; slide.set(st.d); SAY('seasons3d', 'mar'); }); setPlace(st.place); setLens(st.lens); },
      act(k) { if (PLACES[k]) setPlace(k); else if (LENS[k]) setLens(k); else if (k === 'morning') setHr(8); else if (k === 'noon') setHr(12); else if (k === 'evening') setHr(18); else if (D[k] != null) { st.d = D[k]; slide && slide.set(st.d); } SAY('seasons3d', k); },
      update() { build(); },
      labels() { const i = info(), occ = [{ c: new T.Vector3(), r: R }];
        const nm = Object.values(PLACES).find(p => p[1] === st.lat && p[2] === st.lon), L = [{ pos: P.clone().multiplyScalar(1.12), txt: '📍 ' + (nm ? nm[0].replace(/^\S+ /, '') : Math.abs(st.lat) + '°' + (st.lat >= 0 ? 'N' : 'S')), cls: 'r', occ }];
        if (i.el > 0 && P.x < 0) L.push({ pos: new T.Vector3(-14, P.y + B + 0.2, P.z), txt: '🔦 same beam of sunlight', cls: 'y', msg: 'This beam always carries the same amount of sunlight. Where it hits straight on, the patch is small and hot. Where it hits at a slant, the same light spreads over more ground, so each spot gets less warm.' });
        if (st.lens === 'air') L.push({ pos: new T.Vector3(0, R * 1.1, 0).applyEuler(new T.Euler(0, 0, 0.9)), txt: '🌫️ air (drawn thick)', cls: 'c', occ, msg: 'Earth’s air. A low Sun’s light crosses much more air, which scatters the blue away and dims it.' });
        L.push({ pos: new T.Vector3(0, R * 1.42, 0).applyEuler(G.rotation), txt: 'N', cls: 'c', occ: [] }); return L; },
      read() { const i = info(), nm = Object.values(PLACES).find(p => p[1] === st.lat && p[2] === st.lon), where = nm ? nm[0] : '📍 ' + (st.lat === 0 ? 'Equator' : Math.abs(st.lat) + '°' + (st.lat > 0 ? 'N' : 'S'));
        const when = st.hr === 12 ? 'noon' : clock(st.hr);
        const el = i.el <= 0 ? `<b class="m3-warn">${i.nel <= 0 ? 'The Sun does not rise today: dark all day' : 'The Sun is down at ' + when}</b>` : `Sun at ${when}: <b>${Math.round(i.el)}°</b> up ${i.el > 70 ? '(high, strong)' : i.el > 40 ? '(medium)' : '(low, weak)'} · light spread over <b>${i.spread > 10 ? 'more than 10×' : i.spread.toFixed(1) + '×'}</b> the ground`;
        const dl = i.dl >= 24 ? '<b>24 hours</b>: the Sun never sets!' : i.dl <= 0 ? '<b>0 hours</b>' : '<b>' + hm(i.dl) + '</b>';
        return `<div class="m3-mod">🍂 Seasons · Sun angle</div><div class="m3-big">${where} · ${dateStr(st.d)}</div><div>${el}</div><div>Daylight: ${dl}${i.el > 0 ? ` · 🔥 warming ${Math.round(power(i.el) * 100)}% of an overhead Sun` : ''}</div>`; },
      strip: { get h() { return st.lens === 'spread' ? 80 : st.lens === 'myth' ? 140 : 150; }, draw(g, w, h) { STRIP[st.lens](g, w, h); } },
      inset: { cap: 'Sun, side view', draw(g, s) { const i = info(); g.clearRect(0, 0, s, s); slice(g, 0, 0, s, s, i.el, { air: false, dots: st.lens === 'air', cx: 0.6, bw: s * 0.16 }); } } };
    window.__m3angle = { st, info, airMass, airLeft, elAt, setLens, setHr, power };
    return v; }

  /* ===== 🤔 What if: no tilt, Neptune, Uranus ===== */
  const PLANETS = { earth: { b: '🌍 Earth', tilt: 23.44, yr: 1, name: 'Earth' }, flat: { b: '🚫 No tilt', tilt: 0, yr: 1, name: 'Earth with no tilt' }, nep: { b: '🔵 Neptune', tilt: 28.32, yr: 164.8, name: 'Neptune' }, ura: { b: '🧊 Uranus', tilt: 97.77, yr: 84.0, name: 'Uranus' } };
  function whatif(K, ui, C) { const T = K.THREE, S = new T.Scene(), R = 30, PR = 2.6, st = { f: 0.25, play: true, tilt: 23.44, pl: 'earth', spin: 0 };
    S.add(K.stars(1800, 1500, 13)); sunMesh(K, S, 3.4, 30); S.add(new T.PointLight(0xffffff, 3.2, 0, 0)); S.add(new T.AmbientLight(0xb8c4ff, 0.06));
    const ring = K.circle(R, 0x5d6bc0, 0.8); ring.layers.set(1); S.add(ring);
    const band = (cols) => K.canvasTex(512, 256, (g, w, h) => { cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, h * i / cols.length, w, h / cols.length + 1); }); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.12)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(255,255,255,.12)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const TEX = { earth: K.tex(MONTH_TEX[6]), flat: K.tex(MONTH_TEX[2]), nep: band(['#3b5fd6', '#4468dd', '#3a5bd0', '#5577e8', '#2e4cc0', '#4a6be0', '#3b5fd6', '#5577e8', '#3a5bd0', '#4468dd']), ura: band(['#9fdde3', '#a6e3e8', '#9ad6dc', '#a9e6ea', '#9fdde3', '#94d2d9']) };
    const tiltG = new T.Group(); S.add(tiltG); const mat = new T.MeshStandardMaterial({ map: TEX.earth, roughness: 0.9 }), pl = new T.Mesh(new T.SphereGeometry(PR, 64, 48), mat); tiltG.add(pl);
    const axis = K.line([[0, -PR * 1.6, 0], [0, PR * 1.6, 0]], 0x7fe3ff, 0.95); axis.layers.set(1); tiltG.add(axis); const ic = MM.insetCam(K, 10);
    let pb = {}, tS = null, fS = null;
    const posOf = f => { const a = f * TAU + Math.PI; return new T.Vector3(R * Math.cos(a), 0, -R * Math.sin(a)); };
    const dec = (f, e) => Math.asin(Math.sin(e * D2R) * Math.sin(f * TAU)) / D2R;
    const seasonOf = f => ['spring', 'summer', 'fall', 'winter'][Math.floor((((f % 1) + 1) % 1) * 4)];
    function setPl(k) { st.pl = k; st.tilt = PLANETS[k].tilt; tS && tS.set(st.tilt); mat.map = TEX[k]; mat.needsUpdate = true; Object.keys(pb).forEach(j => ui.toggle(pb[j], j === k)); }
    const v = { scene: S, home: { th: 2.45, ph: 0.85, d: 80, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 8, dMax: 160, phMin: -1.4, phMax: 1.5 }, cam: { fov: 45 },
      hint: 'Pick a planet or slide the tilt · watch the strip: more tilt = bigger seasons',
      scale: ['Every planet is drawn on the same small circle and at the same size. Really, Neptune is 30 times farther from the Sun than Earth, and Uranus about 19 times.', 'Neptune and Uranus are very cold all year because they are so far away. Their seasons are changes in sunlight, not warm summers.', 'One trip around the Sun takes about 12 seconds here for every planet.'],
      tools() { MM.playBtn(ui, st); Object.keys(PLANETS).forEach(k => { pb[k] = ui.btn(PLANETS[k].b, () => { setPl(k); SAY('seasons3d', k); }); });
        tS = ui.slider('↗️ Tilt', 0, 98, 0.1, st.tilt, x => { st.tilt = x; Object.keys(pb).forEach(j => ui.toggle(pb[j], st.pl === j && Math.abs(PLANETS[j].tilt - x) < 0.3)); return x.toFixed(x % 1 ? 1 : 0) + '°'; }, 'Axis tilt in degrees');
        fS = ui.slider('🗓️', 0, 0.999, 0.002, st.f, x => { st.f = x; return SEM[seasonOf(x)]; }, 'Time of year'); setPl(st.pl); },
      act(k) { if (PLANETS[k]) { setPl(k); SAY('seasons3d', k); } },
      update(dt) { if (st.play) { st.f = (st.f + dt / 12) % 1; fS && fS.set(st.f); } st.spin += dt * 0.6; pl.rotation.y = st.spin; tiltG.rotation.x = -st.tilt * D2R; tiltG.position.copy(posOf(st.f)); },
      labels() { const P = PLANETS[st.pl], p = tiltG.position, s = seasonOf(st.f);
        return [{ pos: new T.Vector3(0, -5, 0), txt: '☀️ Sun', cls: 'y big' }, { pos: p.clone().add(new T.Vector3(0, -PR - 1.4, 0)), txt: (st.tilt < 0.5 ? '🚫 no seasons' : 'north ' + SEM[s] + ' ' + s), cls: 'big', occ: [] },
          { pos: new T.Vector3(0, PR * 1.75, 0).applyEuler(tiltG.rotation).add(p), txt: 'N', cls: 'c', occ: [] }]; },
      read() { const P = PLANETS[st.pl], custom = Math.abs(P.tilt - st.tilt) > 0.3, nm = custom ? 'Earth-like planet with a ' + Math.round(st.tilt) + '° tilt' : P.name, yr = custom ? 1 : P.yr, sl = yr / 4;
        const big = st.tilt < 0.5 ? '<b>No seasons at all!</b> Every day is like March 20: about 12 hours of daylight everywhere, all year. The poles stay cold and the tropics stay hot.' :
          st.tilt > 80 ? '<b>Wild seasons:</b> it is tipped on its side, so each pole gets many years of nonstop sunlight, then many years of darkness.' : st.tilt > 26 ? 'A bit more tilt than Earth, so a bit stronger seasons.' : 'Earth’s tilt: our seasons.';
        const len = yr === 1 ? 'One year = 365 days · each season ≈ 3 months' : `One year = <b>${yr} Earth years</b> · each season ≈ <b>${Math.round(sl)} years</b>`;
        const kid = yr > 2 ? `<div>🎂 If spring started on your 7th birthday, it would end when you are <b>${7 + Math.round(sl)}</b>!</div>` : '';
        return `<div class="m3-mod">🍂 Seasons · What if?</div><div class="m3-big">${nm} · tilt ${st.tilt.toFixed(st.tilt % 1 ? 1 : 0)}°</div><div>${len}</div><div>${big}</div>${kid}`; },
      strip: { h: 80, draw(g, w, h) { const b = chartBox(g, w, h, '☀️ Noon Sun height at a mid-latitude spot (33°N) over one year · dashed = Earth'), X = f => b.x0 + (b.x1 - b.x0) * f, Y = v => b.y1 - (b.y1 - b.y0) * clamp(v, -10, 90) / 100 - (b.y1 - b.y0) * 0.1;
        g.strokeStyle = 'rgba(160,175,255,.25)'; g.lineWidth = 1; [0, 45, 90].forEach(v => { g.beginPath(); g.moveTo(b.x0, Y(v)); g.lineTo(b.x1, Y(v)); g.stroke(); g.fillStyle = '#8f9be0'; g.fillText(v + '°', 14, Y(v) + 4); });
        const plot = (e, col, dash) => { g.setLineDash(dash || []); g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 200; i++) { const f = i / 200, y = Y(noonEl(33.2, dec(f, e))); i ? g.lineTo(X(f), y) : g.moveTo(X(f), y); } g.stroke(); g.setLineDash([]); };
        plot(23.44, 'rgba(255,255,255,.55)', [5, 4]); plot(st.tilt, '#ffd23f'); g.fillStyle = '#8f9be0'; ['spring', 'summer', 'fall', 'winter'].forEach((s, i) => g.fillText(SEM[s] + ' ' + s, X(i / 4) + 6, h - 4));
        g.fillStyle = '#ff3b30'; g.fillRect(X(st.f) - 1, b.y0, 2, b.y1 - b.y0); } },
      inset: { cap: 'From the Sun', render(r) { const p = tiltG.position; ic.fov = 2 * Math.atan(PR * 1.35 / p.length()) / D2R; ic.updateProjectionMatrix(); ic.position.set(0, 0, 0); ic.up.set(0, 1, 0); ic.lookAt(p); r.render(S, ic); } } };
    return v; }

  /* ===== 🌳 Ice, rainforest, desert, tundra ===== */
  const BIOMES = {
    ice: { b: '🧊 Ice sheets', col: [235, 250, 255], key: [255, 0, 0], at: [75, -40], where: 'Greenland and Antarctica, near the poles',
      sun: 'Near the poles the Sun stays low in the sky, and in winter it does not rise for weeks or months. Snow piles up faster than it can melt, and it squeezes into ice.',
      fact: '📏 Antarctica’s ice is about <b>1 mile thick</b> on average, and almost <b>15,700 ft</b> at the thickest spot: taller than 5 Burj Khalifas stacked up!' },
    tundra: { b: '🥶 Tundra', col: [150, 170, 110], key: [255, 255, 0], at: [67, -105], where: 'the far north: Alaska, northern Canada, Siberia',
      sun: 'The summer Sun is low and summer is short, so only the top of the ground thaws. Deeper down it stays frozen all year (permafrost), so trees can’t grow: just moss, grass and small bushes.',
      fact: '📏 In northern Alaska the frozen ground goes down about <b>2,000 ft</b>.' },
    forest: { b: '🌳 Rainforest', col: [20, 150, 60], key: [0, 255, 0], at: [-3, -62], where: 'near the equator: the Amazon, Congo, Southeast Asia',
      sun: 'Near the equator the noon Sun is high all year. Strong sunshine heats the ground, warm wet air rises, cools and rains almost every day.',
      fact: '📏 Rainforest trees grow <b>100–200 ft</b> tall. The tallest tree found in the Amazon is about <b>290 ft</b>.' },
    desert: { b: '🏜️ Deserts', col: [240, 190, 90], key: [0, 0, 255], at: [23, 12], where: 'about 20–30° north and south: the Sahara, Arabia, Australia',
      sun: 'The air that rose over the rainforest comes back down around 20–30° from the equator. Sinking air is dry, so clouds can’t form: clear skies, strong sun, very little rain.',
      fact: '📏 Some Sahara sand dunes are about <b>500 ft</b> tall: taller than a 40-story building.' } };
  function life(K, ui, C) { const T = K.THREE, S = new T.Scene(), R = 4, st = { sel: 'all', play: true, spin: -0.6 };
    S.add(K.stars(1500, 1500, 17)); MM.sunLight(K, S, 100, 0.55);
    const G = new T.Group(); G.rotation.x = 0; S.add(G); const earth = new T.Mesh(new T.SphereGeometry(R, 96, 64), new T.MeshStandardMaterial({ map: K.tex(MONTH_TEX[6]), roughness: 0.9 })); G.add(earth);
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const cg = cv.getContext('2d'); const otex = new T.CanvasTexture(cv); otex.colorSpace = T.SRGBColorSpace; let src = null;
    const over = new T.Mesh(new T.SphereGeometry(R * 1.004, 96, 64), new T.MeshBasicMaterial({ map: otex, transparent: true, depthWrite: false })); earth.add(over);
    const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 1024, 512); src = g.getImageData(0, 0, 1024, 512).data; paint(); }; img.src = 'textures/m3d/biomes-1024.png';
    function paint() { if (!src) return; const out = cg.createImageData(1024, 512), o = out.data;
      for (let i = 0; i < src.length; i += 4) { const r = src[i] > 128, g = src[i + 1] > 128, b = src[i + 2] > 128; const k = r && g ? 'tundra' : r ? 'ice' : g ? 'forest' : b ? 'desert' : null; if (!k) continue;
        const on = st.sel === 'all' || st.sel === k, c = BIOMES[k].col; o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = on ? (st.sel === 'all' ? 190 : 235) : 0; }
      cg.putImageData(out, 0, 0); otex.needsUpdate = true; }
    const latRing = (lat, col, dash) => { const pts = []; for (let i = 0; i <= 128; i++) pts.push(new T.Vector3(...M3D.ll(lat, -180 + 360 * i / 128, R * 1.012))); const l = K.line(pts, col, 0.9, dash); l.layers.set(1); G.add(l); return l; };
    latRing(0, 0xffffff, null); latRing(EPS, 0xff9f43, [0.25, 0.18]); latRing(-EPS, 0xff9f43, [0.25, 0.18]); latRing(90 - EPS, 0x7fe3ff, [0.25, 0.18]); latRing(-(90 - EPS), 0x7fe3ff, [0.25, 0.18]);
    let bb = {};
    function pick(k) { st.sel = k; paint(); Object.keys(bb).forEach(j => ui.toggle(bb[j], j === k)); if (k !== 'all') { const [lat, lon] = BIOMES[k].at; st.play = false; st.setPlay && st.setPlay(false); const p = new T.Vector3(...M3D.ll(lat, lon, 1)).applyEuler(earth.rotation); C.goal.th = Math.atan2(p.x, p.z); C.goal.ph = clamp(Math.asin(p.y) * 0.85, -1.2, 1.2); } }
    const ringLab = (lat, txt, cls, msg) => { const th = C.cam.th + 0.62, c = Math.cos(lat * D2R) * R * 1.03; return { pos: new T.Vector3(c * Math.sin(th), R * 1.03 * Math.sin(lat * D2R), c * Math.cos(th)), txt, cls, msg, occ: [{ c: new T.Vector3(), r: R }] }; };
    const v = { scene: S, home: { th: 0.2, ph: 0.35, d: 15, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 6, dMax: 40, phMin: -1.45, phMax: 1.45 }, cam: { fov: 45 },
      hint: 'Tap a zone below · drag to spin the globe · the dashed lines come from Earth’s tilt',
      scale: ['The colored zones are a rough map made by sorting NASA Blue Marble colors, not an official biome map. Mountains, grasslands and other forests are left out.', 'The dashed lines are real: the tropics (23.4°) and the polar circles (66.6°) are set by Earth’s tilt.'],
      tools() { MM.playBtn(ui, st); bb.all = ui.btn('🌍 All', () => { pick('all'); SAY('seasons3d', 'all'); }); Object.keys(BIOMES).forEach(k => { bb[k] = ui.btn(BIOMES[k].b, () => { pick(k); SAY('seasons3d', k); }); }); pick(st.sel); },
      act(k) { if (BIOMES[k] || k === 'all') { pick(k); SAY('seasons3d', k); } },
      update(dt) { if (st.play && !C.st.dragging) st.spin += dt * 0.12; earth.rotation.y = st.spin; },
      labels() { const L = [ringLab(0, 'Equator', 'dim', 'The equator: the noon Sun is high here all year.'), ringLab(EPS, 'Tropic (23.4°)', 'o', 'The Sun can be straight overhead only between the two orange lines. They sit at 23.4°, the same as Earth’s tilt!'),
          ringLab(-EPS, 'Tropic (23.4°)', 'o', 'The southern tropic line, also at 23.4°.'), ringLab(90 - EPS, 'Arctic Circle', 'c', 'North of this blue line there is at least one day each winter when the Sun never rises, and one summer day when it never sets. It is at 66.6° = 90° − 23.4°.'),
          ringLab(-(90 - EPS), 'Antarctic Circle', 'c', 'The southern polar circle, at 66.6° south.')];
        const occ = [{ c: new T.Vector3(), r: R }]; Object.keys(BIOMES).forEach(k => { if (st.sel !== 'all' && st.sel !== k) return; const [lat, lon] = BIOMES[k].at; L.push({ pos: new T.Vector3(...M3D.ll(lat, lon, R * 1.02)).applyEuler(earth.rotation), txt: BIOMES[k].b, cls: 'big' + (st.sel === k ? ' on' : ''), go: k, occ }); }); return L; },
      read() { if (st.sel === 'all') return `<div class="m3-mod">🍂 Seasons · Ice and life zones</div><div class="m3-big">Sunlight paints the planet</div><div>Strong sun near the equator, weak sun near the poles: that sets where ice, rainforest, desert and tundra are.</div><div>Tap a zone to learn why it is there.</div>`;
        const B = BIOMES[st.sel]; return `<div class="m3-mod">🍂 Seasons · Ice and life zones</div><div class="m3-big">${B.b}</div><div>📍 ${B.where}</div><div>☀️ ${B.sun}</div><div>${B.fact}</div>`; } };
    return v; }

  window.M3DSeasons = { sun, dayLen, noonEl, dateStr, D };
  const V = { basic: ['🍂 Basic', 'Seasons: the basic view'], orbit: ['🌍 Orbit', 'Why we have seasons'], angle: ['🔦 Sun angle', 'Sun angle and daylight'], whatif: ['🤔 What if?', 'What if the tilt were different?'], life: ['🌳 Ice & life', 'Ice, rainforest, desert and tundra'] }, MK = { orbit, angle, whatif, life };
  SCENES.seasons3d = () => M3D.module({ key: 'seasons3d', title: '🍂 Seasons', order: Object.keys(V), views: Object.fromEntries(Object.keys(V).map(k => [k, k === 'basic' ? { b: V[k][0], name: V[k][1], legacy: 'seasons', scale: ['The orbit and Earth are drawn not to scale. The real orbit is almost a circle.', 'Noon Sun height and daylight are worked out for real. Air bending of sunlight is ignored.'] } : { b: V[k][0], name: V[k][1], make: MK[k] }])) });
})();
