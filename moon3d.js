/* v13 module 11 "🌙 Moon" (SCENES.moon3d): phases (main view), eclipses, tidal locking, how the Moon formed, tides, and the
   Apollo 11 walk (moon-walk.js). Kit: m3d-core.js (M3D). Words: m3d-notes.js. Numbers: NASA Moon and Earth fact sheets. */
(function () {
  const SAY = (m, k) => { try { return !!(window.M3DSay && M3DSay.cue && M3DSay.cue(m, k)); } catch (e) { return false; } };
  'use strict';
  const { D2R } = M3D, TAU = Math.PI * 2, P = 29.530589, YR = 365.25, NODE = 6798.38, INC = 5.145;
  const TX = { moon: 'textures/m3d/moon-lroc-2048.jpg', bump: 'textures/m3d/moon-ldem-1024.jpg', earth: 'textures/m3d/earth-07-2048.jpg' };
  const SUNG = [[0, 'rgba(255,252,235,1)'], [0.12, 'rgba(255,238,180,.95)'], [0.3, 'rgba(255,190,90,.35)'], [1, 'rgba(255,140,30,0)']];
  const wrapA = a => { a %= TAU; if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; return a; };
  const fmtD = d => d < 1 ? Math.round(d * 24) + ' h' : d.toFixed(1) + ' days';
  // phase names: the grown-up word first, the kid word after (other modules say "growing / shrinking")
  const PH = [['🌑', 'New Moon', 'hiding in the Sun’s glare'], ['🌒', 'Waxing crescent', 'growing'], ['🌓', 'First quarter', 'half lit, growing'], ['🌔', 'Waxing gibbous', 'almost full'],
    ['🌕', 'Full Moon', 'the whole face'], ['🌖', 'Waning gibbous', 'shrinking'], ['🌗', 'Last quarter', 'half lit, shrinking'], ['🌘', 'Waning crescent', 'almost gone']];
  const phaseOf = age => { const f = age / P; const i = f < 0.0339 || f > 0.9661 ? 0 : f < 0.2161 ? 1 : f < 0.2839 ? 2 : f < 0.4661 ? 3 : f < 0.5339 ? 4 : f < 0.7161 ? 5 : f < 0.7839 ? 6 : 7; return PH[i]; };
  const SEEN = ['up in the daytime, next to the Sun, so you can’t see it', 'low in the west just after sunset', 'high in the south at sunset', 'evening and most of the night', 'all night: it rises as the Sun sets', 'late at night and in the morning', 'rises about midnight, still up in the morning', 'low in the east just before sunrise'];
  const clock = h => { h = ((h % 24) + 24) % 24; const hh = Math.floor(h), mm = Math.round((h - hh) * 60 / 15) * 15 % 60, H = hh + (mm === 0 && (h - hh) > 0.9 ? 1 : 0); const h12 = ((H + 11) % 12) + 1; return h12 + ':' + String(mm).padStart(2, '0') + (H % 24 < 12 ? ' am' : ' pm'); };

  function moonMat(K, o) { const T = K.THREE; return new T.MeshStandardMaterial(Object.assign({ map: K.tex(TX.moon), bumpMap: K.tex(TX.bump, false), bumpScale: 2.2, roughness: 1, metalness: 0 }, o || {})); }
  function earthMat(K) { return new K.THREE.MeshStandardMaterial({ map: K.tex(TX.earth), roughness: 0.85, metalness: 0 }); }
  function sunLight(K, S, x, amb) { const T = K.THREE, l = new T.DirectionalLight(0xffffff, 3.1); l.position.set(-x, 0, 0); S.add(l); S.add(new T.AmbientLight(0xb8c4ff, amb == null ? 0.05 : amb)); return l; }
  function playBtn(ui, st) { const b = ui.btn('▶️ Play', () => set(!st.play), 'm3-play'); function set(p) { st.play = p; b.textContent = p ? '⏸️ Pause' : '▶️ Play'; ui.toggle(b, p); } st.setPlay = set; set(st.play); return b; }
  function insetCam(K, fov) { const c = new K.THREE.PerspectiveCamera(fov, 1, 0.01, 2000); c.layers.set(0); return c; }

  /* ===== 🌗 Phases ===== */
  function phases(K, ui, C) { const T = K.THREE, S = new T.Scene(), OR = 9, st = { t: 3.7, play: false, speed: 2 };
    S.add(K.stars(1800, 1500, 3)); sunLight(K, S, 100, 0.05); const sun = K.glow(SUNG, 120); sun.position.set(-700, 0, 0); S.add(sun);
    const earth = new T.Mesh(new T.SphereGeometry(1, 64, 48), earthMat(K)); S.add(earth);
    const moon = new T.Mesh(new T.SphereGeometry(0.2727, 64, 48), moonMat(K)); S.add(moon);
    const orbit = K.circle(OR, 0x5d6bc0, 0.75); orbit.layers.set(1); S.add(orbit);
    for (let i = -2; i <= 2; i++) { const y = i * 1.6; const l = K.line([[-24, y * 0.3, y], [-13.5, y * 0.3, y]], 0xffd23f, 0.45, [0.6, 0.5]); l.layers.set(1); S.add(l); const a = new T.ArrowHelper(new T.Vector3(1, 0, 0), new T.Vector3(-13.5, y * 0.3, y), 0.01, 0xffd23f, 0.5, 0.32); a.layers.set(1); S.add(a); }
    const ghosts = PH.map((p, i) => { const a = Math.PI + i * TAU / 8, pos = new T.Vector3((OR + 2.0) * Math.cos(a), 0, -(OR + 2.0) * Math.sin(a)); return { pos, i, a }; });
    const ic = insetCam(K, 2 * Math.atan(0.2727 * 1.35 / OR) / D2R);
    const occ = [{ c: new T.Vector3(), r: 1 }, { c: moon.position, r: 0.2727 }];
    let slide = null;
    const v = { scene: S, home: { th: 0.0, ph: 1.05, d: 31, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 4, dMax: 80, phMin: -1.45, phMax: 1.5 }, cam: { fov: 45, near: 0.05, far: 4000 },
      hint: 'Drag to turn · pinch to zoom · tap a phase name to jump there',
      scale: ['Earth and Moon are true size compared with each other, but the Moon is drawn about 6½ times closer than it really is (real distance: 30 Earths across).', 'The Sun is far off to the left; its light comes in as parallel rays.', 'The Moon’s path is drawn flat here. It is really tipped by about 5°, which is why we don’t get an eclipse every month (see 🌘 Eclipses).', 'Time is sped up. Earth’s daily spin is not shown at real speed.'],
      tools() { playBtn(ui, st); ui.slider('⏩', 0, 100, 1, 40, x => { st.speed = 0.25 * Math.pow(40, x / 100); return st.speed.toFixed(st.speed < 1 ? 2 : 1) + ' d/s'; }, 'Speed in days per second');
        slide = ui.slider('📅 Day', 0, P, 0.05, st.t, x => { st.t = x; return x.toFixed(1); }, 'Moon age in days');
        ui.btn('🌑 New', () => { go(0); SAY('moon3d', 'new'); }, ''); ui.btn('🌕 Full', () => { go(P / 2); SAY('moon3d', 'full'); }, ''); },
      act(k) { if (k.startsWith('ph')) { go(+k.slice(2) * P / 8); if (k === 'ph0') SAY('moon3d', 'new'); if (k === 'ph4') SAY('moon3d', 'full'); } if (k === 'play') st.setPlay(true); },
      update(dt) { if (st.play) { st.t = (st.t + dt * st.speed) % P; if (slide && !C.st.dragging) slide.input.value = st.t; } if (slide) slide.querySelector('output').textContent = st.t.toFixed(1);
        const a = Math.PI + TAU * st.t / P; moon.position.set(OR * Math.cos(a), 0, -OR * Math.sin(a)); moon.rotation.y = a + Math.PI; earth.rotation.y += dt * 0.25; },
      labels() { const L = [{ pos: new T.Vector3(0, -1.25, 0), txt: '🌍 Earth', cls: 'big', occ: [], msg: 'Earth: we are here, looking up at the Moon.' }, { pos: moon.position.clone().add(new T.Vector3(0, -0.45, 0)), txt: 'Moon', cls: 'c big', msg: 'The Moon: the half facing the Sun is always lit.' },
        { pos: new T.Vector3(-17, 0, 3.8), txt: '☀️ Sunlight', cls: 'y', msg: 'Sunlight comes from the left. The Sun is far, far away.' }];
        ghosts.forEach(g => L.push({ pos: g.pos, txt: PH[g.i][0] + ' ' + PH[g.i][1], cls: 'dim' + (phaseOf(st.t) === PH[g.i] ? ' on' : ''), go: 'ph' + g.i, occ })); return L; },
      read() { const ph = phaseOf(st.t), el = 360 * st.t / P, f = (1 - Math.cos(el * D2R)) / 2, i = PH.indexOf(ph);
        return `<div class="m3-mod">🌙 Moon · Phases</div><div class="m3-big">${ph[0]} ${ph[1]}</div><div>${ph[2]} · <b>${Math.round(f * 100)}%</b> of the face lit</div><div>Day <b>${st.t.toFixed(1)}</b> of 29.5 · rises about <b>${clock(6 + st.t * 24 / P)}</b></div><div>When to look: ${SEEN[i]}</div>`; },
      inset: { cap: 'Seen from Earth', render(r) { ic.position.set(0, 0, 0); ic.lookAt(moon.position); ic.up.set(0, 1, 0); r.render(S, ic); } } };
    function go(t) { st.t = t; if (slide) slide.input.value = t; st.setPlay && st.setPlay(false); }
    return v; }

  /* ===== 🌘 Eclipses (v13b): one idea. The Moon's path is tipped, so at most full and new moons it passes above or below.
     Side view (looking along Earth's orbit plane, Sun far to the left): Earth's shadow is a beam to the right; step full moon by full moon. ===== */
  function eclipses(K, ui, C) { const T = K.THREE, S = new T.Scene(), R = 12;
    const st = { t: 2, side: 1, flat: false, big: true, top: false, anim: null, queue: 0, wait: 0, last: null, hist: [], tal: { tilt: { full: 0, lun: 0, nw: 0, sol: 0 }, flat: { full: 0, lun: 0, nw: 0, sol: 0 } } };
    const O0 = -Math.PI / 2; // node line starts side-on to the Sun, so the first full moons are clear misses
    const lamS = t => TAU * t / YR, Dl = t => TAU * t / P, Om = t => O0 - TAU * t / NODE;
    const uOf = t => lamS(t) + Dl(t) - Om(t); // Moon's angle from its up-crossing node
    const beta = t => st.flat ? 0 : Math.asin(Math.sin(INC * D2R) * Math.sin(uOf(t))) / D2R; // real model, degrees above Earth's orbit plane
    const aN = t => wrapA(Om(t) - lamS(t) + Math.PI); // node direction in this Earth-centred picture (Sun at 180°)
    const season = t => { const a = Math.abs(aN(t)); return a < 17 * D2R || a > Math.PI - 17 * D2R; };
    // NASA-style limits on the Moon's latitude at full/new moon (degrees), from the Sun, Earth and Moon sizes
    const classify = (t, full) => { const b = beta(t), a = Math.abs(b), side = b >= 0 ? 'above' : 'below';
      if (full) return a < 0.43 ? { hit: 2, e: '🔴', w: 'Total lunar eclipse: a red Moon!' } : a < 0.95 ? { hit: 1, e: '🌖', w: 'Partial lunar eclipse' } : a < 1.48 ? { hit: 1, faint: true, e: '🌕', w: 'Faint eclipse: it only brushed the pale edge' } : { hit: 0, side, b, e: '🙈', w: 'Missed: passed ' + side + ' the shadow' };
      return a < 0.95 ? { hit: 2, e: '⚫', w: 'Solar eclipse: the Moon covers the Sun!' } : a < 1.48 ? { hit: 1, e: '🌘', w: 'Partial solar eclipse' } : { hit: 0, side, b, e: '🙈', w: 'Missed: passed ' + side + ' the Sun' }; };
    const nextSyz = (t, full) => { const k = t / P, n = full ? Math.floor(k - 0.5 + 1e-6) + 1.5 : Math.floor(k + 1e-6) + 1; return n * P; };
    const nearSyz = t => { const k = t / P, n = Math.round(k), h = Math.round(k - 0.5) + 0.5; return Math.abs(k - n) < Math.abs(k - h) ? { t: n * P, full: false } : { t: h * P, full: true }; };
    // sizes follow the tilt: with the tilt drawn f times steeper, the Moon, Earth and the shadow are drawn f times bigger, so hit or miss in the picture = hit or miss in the sky
    const F = () => st.big ? 5 : 1, sz = () => { const f = F(), s = a => R * Math.sin(f * a * D2R); return { inc: st.flat ? 0 : f * INC, m: s(0.259), u: s(0.69), p: s(1.22), e: s(1.48) - s(0.259) }; };

    S.add(K.stars(1800, 1500, 9)); sunLight(K, S, 100, 0.09); const sun = K.glow(SUNG, 70); sun.position.set(-260, 0, 0); S.add(sun);
    const sheet = new T.Mesh(new T.CircleGeometry(R * 1.45, 96), new T.MeshBasicMaterial({ color: 0x4a5cc0, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false })); sheet.rotation.x = -Math.PI / 2; S.add(sheet);
    const sheetEdge = K.circle(R * 1.45, 0x8a98e8, 0.6); S.add(sheetEdge); const toSun = K.line([[-R * 1.45, 0, 0], [-R * 4, 0, 0]], 0x8a98e8, 0.35, [0.8, 0.6]); S.add(toSun);
    for (let i = -2; i <= 2; i++) { if (!i) continue; const l = K.line([[-R * 2.2, i * 0.9, 0], [-R * 1.2, i * 0.9, 0]], 0xffd23f, 0.5, [0.6, 0.45]); l.layers.set(1); S.add(l); }
    const earth = new T.Mesh(new T.SphereGeometry(1, 64, 48), earthMat(K)); S.add(earth);
    const mm = moonMat(K, { bumpScale: 0.4 }); const moon = new T.Mesh(new T.SphereGeometry(1, 48, 32), mm); S.add(moon);
    const halo = K.glow([[0, 'rgba(255,255,255,0)'], [0.55, 'rgba(255,255,255,0)'], [0.62, 'rgba(200,235,255,.55)'], [0.75, 'rgba(160,220,255,0)'], [1, 'rgba(160,220,255,0)']], 1); halo.layers.set(1); S.add(halo);
    const shM = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide });
    const umb = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 48, 1, true), shM(0x8a1f12, 0.42)), pen = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 48, 1, true), shM(0x3a4490, 0.2)); [pen, umb].forEach(m => { m.rotation.z = -Math.PI / 2; S.add(m); });
    const umbEdge = [K.line([[0, 0, 0], [1, 0, 0]], 0xff6b5b, 0.9), K.line([[0, 0, 0], [1, 0, 0]], 0xff6b5b, 0.9)]; umbEdge.forEach(l => S.add(l));
    const mSh = new T.Mesh(new T.CylinderGeometry(0.85, 1, 1, 32, 1, true), shM(0x111522, 0.7)); mSh.rotation.z = -Math.PI / 2; S.add(mSh);
    const ringU = K.line([[0, 0, 0], [1, 0, 0]], 0x9fe0ff, 1), ringD = K.line([[0, 0, 0], [1, 0, 0]], 0x8f7dff, 0.9, [0.35, 0.25]); S.add(ringU); S.add(ringD);
    const nodeL = K.line([[0, 0, 0], [1, 0, 0]], 0xffd23f, 0.9, [0.4, 0.3]); S.add(nodeL);
    const nodes = [0, 1].map(() => { const m = new T.Mesh(new T.SphereGeometry(0.3, 16, 12), new T.MeshBasicMaterial({ color: 0xffd23f })); S.add(m); return m; });
    const drop = K.line([[0, 0, 0], [0, 1, 0]], 0xffffff, 0.8, [0.15, 0.12]); S.add(drop);

    const ringPt = (u, n, inc, r) => { const c = Math.cos(n), s = Math.sin(n), ci = Math.cos(inc * D2R), si = Math.sin(inc * D2R); // n = node direction, u = angle from the up-crossing node
      return new T.Vector3(r * (Math.cos(u) * c - Math.sin(u) * ci * s), r * Math.sin(u) * si, r * (-Math.cos(u) * s - Math.sin(u) * ci * c)); };
    const fitD = (halfW, halfH) => { const f = C.free || {}, H = Math.max(1, f.h || 700), w = Math.max(1, (f.w || 1000) - (f.right || 0)), h = Math.max(1, H - (f.bottom || 0) - (f.strip || 0) - 30), t = Math.tan(14 * D2R);
      return Math.max(halfH * H / (t * h), halfW * H / (t * w)) * 1.05; }; // visible part of the frustum = free area (core offsets the view)
    const homeFor = () => st.top ? { th: 0, ph: 1.42, d: fitD(R * 1.25, R * 1.25), tx: R * 0.1, ty: 0, tz: 0 }
      : (st.queue > 0 || st.until != null) ? { th: 0, ph: 0.1, d: fitD(R * (st.big ? 1.18 : 1.12), R * 0.5), tx: 0, ty: 0, tz: 0 }
      : st.big ? { th: 0, ph: 0.1, d: fitD(R * 0.64, R * 0.56), tx: st.side * R * 0.56, ty: 0, tz: 0 } : { th: 0, ph: 0.05, d: fitD(R * 0.2, R * 0.12), tx: st.side * R * 0.95, ty: 0, tz: 0 };
    let bFull = null, bNew = null, bYear = null, bFlat = null, bBig = null, bTop = null;
    const v = { scene: S, get home() { return homeFor(); }, lim: { dMin: 1.5, dMax: 220, phMin: -1.45, phMax: 1.5 }, cam: { fov: 28, near: 0.05, far: 3000 },
      hint: 'Tap 🌕 Next full moon. Does the Moon go through Earth’s shadow?',
      get scale() { const f = F(); return [st.big ? 'The Moon’s path is tipped 5 times more than real (5.1° drawn as about 26°), and the Moon, Earth and the shadow are drawn 5 times bigger to match. So a hit or a miss in the picture is the same as in the real sky. Tap 📐 Real tilt to see the true 5.1°.' : 'Real tilt: 5.1°. Earth, the Moon and the shadow are drawn at their real sizes for this distance, so everything looks tiny. The camera zooms in on the shadow.',
        'Side view: we look along Earth’s orbit plane (the blue sheet), so the Sun is far off to the left. The real Sun is about 400 times farther away than the Moon.',
        'The node line (yellow) slowly turns, once every 18.6 years. Seen from the Sun it lines up about every 173 days: that is an eclipse season, about 2 a year.',
        'Simple model: round paths and average speeds, so the months shown are not real eclipse dates (see NASA’s eclipse pages for those).' + (st.flat ? ' The flat orbit is a what-if: the real Moon’s path is tipped.' : '')]; },
      tools() { bFull = ui.btn('🌕 Next full moon', () => step(true), 'm3-full big'); bNew = ui.btn('🌑 Next new moon', () => step(false), 'm3-new big');
        bYear = ui.btn('⏩ A whole year', () => { const on = st.queue === 0; runYear(); st.yr = on; if (on) SAY('moon3d', 'year'); }, 'm3-year'); bFlat = ui.btn('🤔 Flat orbit?', () => { setFlat(!st.flat); SAY('moon3d', st.flat ? 'flat-on' : 'flat-off'); }, 'm3-flat'); bBig = ui.btn('📐 Real tilt', () => { setBig(!st.big); SAY('moon3d', st.big ? 'big' : 'real'); }, 'm3-big');
        bTop = ui.btn('👀 Top view', () => { setTop(!st.top); if (st.top) SAY('moon3d', 'top'); }, 'm3-top'); ui.btn('🧮 Clear', () => clearT(), 'm3-clear'); sync(); },
      act(k) { if (k === 'full') step(true); if (k === 'new') step(false); if (k === 'year') runYear(); if (k === 'flat') setFlat(true); if (k === 'tilt') setFlat(false); if (k === 'real') setBig(false); if (k === 'top') setTop(true); if (k === 'side') setTop(false);
        if (k === 'eclipse' || k === 'miss') { st.queue = 0; let t = st.t; for (let i = 0; i < 40; i++) { t = nextSyz(t + 0.01, true); const h = classify(t, true).hit; if (k === 'eclipse' ? h && !classify(t, true).faint : !h) break; } st.until = t; st.wait = 0; if (!st.top) Object.assign(C.goal, homeFor()); } },
      enter() { sync(); },
      update(dt) { const A = st.anim; if (A) { A.s = Math.min(1, A.s + dt / A.dur); const e = A.s < 0.5 ? 2 * A.s * A.s : 1 - Math.pow(-2 * A.s + 2, 2) / 2; st.t = A.t0 + (A.t1 - A.t0) * e; if (A.s >= 1) { st.anim = null; const til = st.until != null && A.t1 >= st.until - 0.01; record(A.t1, A.full); if (!A.quick) { st.yr = false; eclCue(); } else if (til) eclCue(); else if (st.yr && st.queue === 0 && st.until == null) { st.yr = false; SAY('moon3d', 'year-done'); } } }
        else if (st.queue > 0 || st.until != null) { st.wait -= dt; if (st.wait <= 0) { if (st.until != null) { if (st.t >= st.until - 0.01) st.until = null; else step(true, true); } else { st.queue--; stepAny(); } } }
        const t = st.t, z = sz(), n = aN(t), u = uOf(t), mp = ringPt(u, n, z.inc, R);
        earth.scale.setScalar(z.e); earth.rotation.y += dt * 0.25; moon.position.copy(mp); moon.scale.setScalar(z.m); moon.rotation.y = Math.atan2(-mp.z, mp.x) + Math.PI; halo.position.copy(mp); halo.scale.setScalar(z.m * 5.5);
        const L = R * 1.3, top = r => z.e + (r - z.e) * L / R; setCone(umb, z.e, top(z.u), L); setCone(pen, z.e, top(z.p), L);
        K.setLine(umbEdge[0], [new T.Vector3(0, z.e, 0), new T.Vector3(L, top(z.u), 0)]); K.setLine(umbEdge[1], [new T.Vector3(0, -z.e, 0), new T.Vector3(L, -top(z.u), 0)]);
        const nearNew = mp.x < 0 && Math.abs(mp.z) < R * 0.5; mSh.visible = nearNew; if (nearNew) { const len = Math.max(0.1, -mp.x); mSh.scale.set(z.m, len, z.m); mSh.position.set(mp.x + len / 2, mp.y, mp.z); }
        const pu = [], pd = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI; pu.push(ringPt(a, n, z.inc, R)); pd.push(ringPt(a + Math.PI, n, z.inc, R)); } K.setLine(ringU, pu); K.setLine(ringD, pd);
        const nd = [ringPt(0, n, z.inc, R), ringPt(Math.PI, n, z.inc, R)]; nodes.forEach((m, j) => { m.position.copy(nd[j]); m.scale.setScalar(Math.max(0.35, z.m * 1.6)); m.visible = !st.flat; }); nodeL.visible = !st.flat;
        K.setLine(nodeL, [nd[0].clone().multiplyScalar(1.25), nd[1].clone().multiplyScalar(1.25)]); const sea = season(t) && !st.flat; nodeL.material.color.set(sea ? 0xff9f43 : 0xffd23f); sheetEdge.material.color.set(sea ? 0xff9f43 : 0x8a98e8); 
        K.setLine(drop, [mp, new T.Vector3(mp.x, 0, mp.z)]); drop.visible = Math.abs(mp.y) > z.m * 1.2;
        // the Moon turns coppery red inside the dark shadow
        const off = Math.hypot(mp.y, mp.z), inside = mp.x > 0 ? K.clamp((z.u + z.m - off) / (2 * z.m), 0, 1) : 0, pn = mp.x > 0 ? K.clamp((z.p + z.m - off) / (2 * z.m), 0, 1) : 0;
        mm.color.setRGB(1 - 0.35 * inside - 0.12 * pn, 1 - 0.72 * inside - 0.12 * pn, 1 - 0.85 * inside - 0.1 * pn); mm.emissive.setRGB(0.55 * inside, 0.12 * inside, 0.04 * inside);
 },
      labels() { const t = st.t, z = sz(), mp = moon.position, last = st.last && Math.abs(st.last.t - t) < 0.01 ? st.last : null, n = aN(t), nd = [ringPt(0, n, z.inc, R), ringPt(Math.PI, n, z.inc, R)];
        const L = [{ pos: new T.Vector3(0, -z.e - 0.5, 0), txt: '🌍 Earth', cls: 'big', occ: [] }, { pos: mp.clone().add(new T.Vector3(0, (mp.y < -z.m * 2 ? 1 : -1) * (z.m + 0.25), 0)), dy: mp.y < -z.m * 2 ? -26 : 26, txt: last ? (last.r.hit ? (last.full ? '🔴 In the shadow!' : '⚫ Blocks the Sun!') : (last.r.side === 'above' ? '⬆ Above: miss' : '⬇ Below: miss')) : 'Moon', cls: 'c big' + (last && last.r.hit ? ' on' : ''), msg: 'The Moon. Its path is tipped, so it is usually a bit above or below Earth’s flat sheet.' },
          { pos: new T.Vector3(R * 1.22, -sz().u - 0.6, 0), txt: 'Earth’s shadow', cls: 'r', msg: 'Earth’s shadow points away from the Sun. A lunar eclipse happens only if the full Moon goes into it.' },
          { pos: new T.Vector3(-R * 1.7, 2.4, 0), txt: '☀️ Sunlight', cls: 'y', msg: 'The Sun is far, far to the left.' }];
        if (!st.flat && (st.top || Math.abs(nd[0].x) > R * 0.35)) { L.push({ pos: nd[0], txt: '☊ node', cls: 'y', dy: 18, msg: 'A node: where the Moon’s tipped path crosses Earth’s flat sheet. Eclipses happen only when a full or new moon is right at a node.' }, { pos: nd[1], txt: '☋ node', cls: 'y', dy: 18, msg: 'The other node. The line through both nodes is the node line.' }); }
        if (st.top) L.push({ pos: new T.Vector3(R * 1.3, 0, R * 0.95), txt: 'Earth’s orbit plane', cls: 'dim' }); return L; },
      read() { const tl = st.tal[st.flat ? 'flat' : 'tilt'], o = st.tal[st.flat ? 'tilt' : 'flat'], l = st.last;
        const res = l ? (l.r.hit ? `<div class="m3-big m3-hit">✅ HIT · ${l.r.e} ${l.r.w}</div>` : `<div class="m3-big m3-miss">❌ MISS · ${l.r.side === 'above' ? '⬆' : '⬇'} ${l.r.w.replace('Missed: ', '')}</div>`) : '<div class="m3-big">Tap 🌕 Next full moon</div>';
        return `<div class="m3-mod">🌙 Moon · Eclipses${st.flat ? ' · <b>what if: flat orbit</b>' : ''}</div>${res}`
          + `<div class="m3-tally">🌕 Full moons: <b class="tf">${tl.full}</b> · 🔴 Lunar eclipses: <b class="tl">${tl.lun}</b></div><div class="m3-tally">🌑 New moons: <b class="tn">${tl.nw}</b> · ⚫ Solar eclipses: <b class="ts">${tl.sol}</b></div>`
          + (season(st.t) && !st.flat ? '<div>🟠 <b>Eclipse season</b>: the nodes point at the Sun</div>' : '') + (o.full + o.nw ? `<div class="m3-dim">${st.flat ? 'Real tipped orbit' : 'Flat what-if'}: ${o.lun}/${o.full} full, ${o.sol}/${o.nw} new were eclipses</div>` : ''); },
      inset: { cap: () => { const s = nearSyz(st.t); return s.full ? '👀 From Earth' : '👀 From Earth'; }, draw(g, s) { skyInset(g, s); } },
      strip: { h: 58, draw(g, w, h) { g.fillStyle = 'rgba(8,12,40,.82)'; K.rr(g, 0, 0, w, h, 12); g.fill(); g.font = 'bold 13px sans-serif'; g.fillStyle = '#cfd6ff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(st.hist.length ? 'Your moons:' : 'Each step adds a moon here', 10, h / 2);
        const cs = 30, x0 = 104, nmax = Math.max(1, Math.floor((w - x0 - 8) / cs)), H = st.hist.slice(-nmax);
        H.forEach((e, i) => { const x = x0 + i * cs + cs / 2, y = h / 2 - 4, r = 10; g.beginPath(); g.arc(x, y, r, 0, 7);
          g.fillStyle = e.full ? (e.r.hit ? (e.r.faint ? '#c9a59a' : '#c0391b') : '#e8e6dc') : (e.r.hit ? '#111' : '#3a3f5c'); g.fill(); if (!e.full && e.r.hit) { g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.stroke(); }
          g.fillStyle = e.r.hit ? '#ffd23f' : '#9aa3d8'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.fillText(e.r.hit ? (e.r.faint ? 'faint' : 'HIT') : (e.r.side === 'above' ? '⬆' : '⬇'), x, y + r + 9); }); } } };
    function setCone(m, r0, r1, len) { const g = m.geometry; if (g._k !== r0 + ',' + r1 + ',' + len) { g.dispose(); m.geometry = new T.CylinderGeometry(r1, r0, len, 48, 1, true); m.geometry._k = r0 + ',' + r1 + ',' + len; } m.position.set(len / 2, 0, 0); }
    function skyInset(g, s) { const t = st.t, D = wrapA(Dl(t)), near = Math.abs(D) < Math.PI / 2, b = beta(t), px = s / 4.2, c = s / 2;
      g.fillStyle = near ? '#0b1240' : '#03040e'; K.rr(g, 0, 0, s, s, 14); g.fill(); g.save(); K.rr(g, 0, 0, s, s, 14); g.clip();
      g.strokeStyle = 'rgba(160,175,255,.35)'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(0, c); g.lineTo(s, c); g.stroke(); g.setLineDash([]);
      const dx = (near ? D : wrapA(D - Math.PI)) / D2R, mx = c - dx * px, my = c - b * px, mr = 0.259 * px;
      if (near) { const sr = 0.2666 * px, gr = g.createRadialGradient(c, c, sr * 0.8, c, c, sr * 4); gr.addColorStop(0, 'rgba(255,230,150,.6)'); gr.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = gr; g.beginPath(); g.arc(c, c, sr * 4, 0, 7); g.fill(); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(c, c, sr, 0, 7); g.fill();
        g.fillStyle = '#05060c'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill(); g.strokeStyle = 'rgba(200,200,220,.5)'; g.lineWidth = 1; g.stroke(); }
      else { g.fillStyle = 'rgba(70,80,140,.35)'; g.beginPath(); g.arc(c, c, 1.219 * px, 0, 7); g.fill(); g.fillStyle = 'rgba(90,25,20,.65)'; g.beginPath(); g.arc(c, c, 0.686 * px, 0, 7); g.fill();
        g.fillStyle = '#d9d6cc'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(mx, my, mr, 0, 7); g.clip(); g.fillStyle = 'rgba(60,60,90,.35)'; g.beginPath(); g.arc(c, c, 1.219 * px, 0, 7); g.fill(); g.fillStyle = 'rgba(160,45,15,.92)'; g.beginPath(); g.arc(c, c, 0.686 * px, 0, 7); g.fill(); g.restore(); }
      if (mx < -mr || mx > s + mr) { g.fillStyle = '#cfd6ff'; g.font = 'bold 12px sans-serif'; g.textAlign = mx < 0 ? 'left' : 'right'; g.fillText((mx < 0 ? '◀ Moon ' : 'Moon ▶ ') + Math.abs(dx).toFixed(0) + '°', mx < 0 ? 6 : s - 6, Math.max(14, Math.min(s - 6, my))); }
      g.fillStyle = '#cfd6ff'; g.font = '11px sans-serif'; g.textAlign = 'left'; g.fillText(near ? '☀️ Sun' : 'Earth’s shadow', 6, s - 8); g.restore(); }
    function step(full, quick) { if (st.anim) return; const t1 = nextSyz(st.t + 0.01, full); st.side = full ? 1 : -1; if (!quick) { st.queue = 0; st.until = null; } if (!st.top) Object.assign(C.goal, homeFor()); st.anim = { t0: st.t, t1, s: 0, dur: quick ? 0.55 : 1.5, full, quick: !!quick }; if (!quick) { st.queue = 0; st.until = null; } }
    function stepAny() { const tf = nextSyz(st.t + 0.01, true), tn = nextSyz(st.t + 0.01, false); step(tf < tn, true); }
    function eclCue() { const L = st.last; if (!L) return; const r = L.r; SAY('moon3d', r.hit ? (r.faint ? 'hit-faint' : L.full ? 'hit-full' : 'hit-new') : 'miss-' + (r.side === 'below' ? 'below' : 'above')); }
    function runYear() { if (st.queue > 0) { st.queue = 0; if (!st.top) Object.assign(C.goal, homeFor()); sync(); return; } st.until = null; st.queue = Math.round(2 * YR / P); st.wait = 0; if (!st.top) Object.assign(C.goal, homeFor()); sync(); }
    function record(t, full) { const r = classify(t, full), tl = st.tal[st.flat ? 'flat' : 'tilt']; if (full) { tl.full++; if (r.hit) tl.lun++; } else { tl.nw++; if (r.hit) tl.sol++; }
      st.last = { t, full, r }; st.hist.push(st.last); if (st.hist.length > 60) st.hist.shift(); st.wait = r.hit ? 1.2 : 0.4; if (st.queue === 0) sync(); if (st.queue === 0 && (st.until == null || st.t >= st.until - 0.01) && !st.top) { const q = st.until; st.until = null; Object.assign(C.goal, homeFor()); st.until = q; } }
    function setFlat(on) { st.flat = on; st.hist = []; st.last = null; sync(); ui.notes(); }
    function setBig(on) { st.big = on; Object.assign(C.goal, homeFor()); sync(); }
    function setTop(on) { st.top = on; Object.assign(C.goal, homeFor()); sync(); }
    function clearT() { st.tal = { tilt: { full: 0, lun: 0, nw: 0, sol: 0 }, flat: { full: 0, lun: 0, nw: 0, sol: 0 } }; st.hist = []; st.last = null; st.queue = 0; st.until = null; sync(); }
    function sync() { if (!bFlat) return; ui.toggle(bFlat, st.flat); bFlat.textContent = st.flat ? '🤔 Flat orbit: ON' : '🤔 Flat orbit?'; ui.toggle(bBig, !st.big); bBig.textContent = st.big ? '📐 Real tilt' : '📐 Real tilt: ON'; ui.toggle(bTop, st.top); bTop.textContent = st.top ? '👀 Side view' : '👀 Top view';
      ui.toggle(bYear, st.queue > 0); bYear.textContent = st.queue > 0 ? '⏸️ Stop' : '⏩ A whole year'; const old = ctr.querySelector('.scale-wrap'); if (old) { old.remove(); scaleInfo(v.scale); } }
    window.__m3ecl = { st, classify, beta, season, nextSyz, step, runYear, setFlat, setBig, setTop, clearT, sz };
    return v; }

  /* ===== 🔒 Tidal locking ===== */
  function locking(K, ui, C) { const T = K.THREE, S = new T.Scene(), OR = 7, st = { a: Math.PI * 0.75, spin: 0, mode: 'lock', play: true, w: 1, seen: 0 };
    S.add(K.stars(1500, 1500, 9)); sunLight(K, S, 100, 0.25); const earth = new T.Mesh(new T.SphereGeometry(1.2, 64, 48), earthMat(K)); S.add(earth); const orb = K.circle(OR, 0x5d6bc0, 0.7); orb.layers.set(1); S.add(orb);
    const mg = new T.Group(); S.add(mg); const moon = new T.Mesh(new T.SphereGeometry(0.7, 64, 48), moonMat(K, { bumpScale: 1.2 })); mg.add(moon);
    const pin = new T.Group(); moon.add(pin); const stick = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.45, 8), new T.MeshStandardMaterial({ color: 0xffffff })); stick.rotation.z = -Math.PI / 2; stick.position.x = 0.9; pin.add(stick);
    const flagM = new T.Mesh(new T.SphereGeometry(0.11, 16, 12), new T.MeshStandardMaterial({ color: 0xff3b30, emissive: 0x661008 })); flagM.position.x = 1.14; pin.add(flagM);
    const ring = new T.Mesh(new T.TorusGeometry(0.2, 0.025, 8, 32), new T.MeshBasicMaterial({ color: 0xff3b30 })); ring.rotation.y = Math.PI / 2; ring.position.x = 0.69; pin.add(ring);
    const bulge = new T.Mesh(new T.SphereGeometry(0.7, 48, 32), new T.MeshBasicMaterial({ color: 0xff9f43, transparent: true, opacity: 0.22, depthWrite: false })); bulge.scale.set(1.32, 0.9, 0.9); mg.add(bulge);
    const tug = K.line([[0, 0, 0], [1, 0, 0]], 0xffd23f, 0.9, [0.15, 0.1]); tug.layers.set(1); bulge.layers.set(1); S.add(tug);
    const ic = insetCam(K, 2 * Math.atan(0.7 * 1.5 / OR) / D2R); [stick, flagM, ring].forEach(m => m.layers.set(0));
    const MODES = { lock: '🔒 Locked (real)', none: '🛑 No spin', fast: '🌀 Fast spin', watch: '⏳ Watch it lock' }; let mb = {};
    const v = { scene: S, home: { th: 0.2, ph: 1.05, d: 20, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 4, dMax: 60, phMin: -1.4, phMax: 1.5 }, cam: { fov: 45 },
      hint: 'Pick a spin · watch the red pin · the corner shows what Earth sees',
      scale: ['The Moon is drawn bigger and much closer than real.', 'The orange shell is the Moon’s stretched shape (its tidal bulge), drawn far bigger than real. The real stretch is tiny, but it is enough.', '“Watch it lock” squeezes millions of years into seconds.'],
      tools() { playBtn(ui, st); Object.keys(MODES).forEach(k => { mb[k] = ui.btn(MODES[k], () => setModeU(k), 'm3-lk'); }); setMode(st.mode); },
      act(k) { if (MODES[k]) setModeU(k); },
      update(dt) { const n = TAU / 10; if (st.play) { st.a += n * dt;
          if (st.mode === 'lock') st.w = 1; else if (st.mode === 'none') st.w = 0; else if (st.mode === 'fast') st.w = 4; else st.w = 1 + (st.w - 1) * Math.exp(-dt / 3.2);
          st.spin += st.w * n * dt; earth.rotation.y += dt * 0.6; }
        const a = st.a; mg.position.set(OR * Math.cos(a), 0, -OR * Math.sin(a)); const face = a + Math.PI; moon.rotation.y = st.mode === 'lock' ? face : st.spin;
        const lag = M3D.clamp(0.5 * (st.w - 1) / 3, -0.5, 0.55); bulge.rotation.y = face + (st.mode === 'none' ? -0.35 : lag);
        const tip = new T.Vector3(1.32 * 0.7, 0, 0).applyAxisAngle(new T.Vector3(0, 1, 0), bulge.rotation.y).add(mg.position); K.setLine(tug, [tip, tip.clone().lerp(new T.Vector3(), 0.45)]);
        const fw = new T.Vector3(1, 0, 0).applyAxisAngle(new T.Vector3(0, 1, 0), moon.rotation.y), toE = mg.position.clone().negate().normalize(); st.seen = fw.dot(toE); },
      labels() { return [{ pos: new T.Vector3(0, -1.5, 0), txt: '🌍 Earth', cls: 'big' }, { pos: flagM.getWorldPosition(new T.Vector3()), txt: '📍 marked spot', cls: 'r', dy: -28, msg: 'The red pin marks one spot on the Moon. Watch whether it keeps facing Earth.' }, { pos: mg.position.clone().add(new T.Vector3(0, -1.0, 0)), txt: 'Moon', cls: 'c' }]; },
      read() { const s = st.mode === 'lock' ? 'Spins once each time it goes around: the pin <b>always faces Earth</b>' : st.mode === 'none' ? 'Not spinning at all: the pin points the same way in space, so <b>Earth would see every side</b>' : st.mode === 'fast' ? 'Spinning 4× faster than it orbits: Earth’s pull on the bump <b>drags the spin back</b>' : (st.w > 1.03 ? 'Spin: <b>' + st.w.toFixed(2) + '×</b> the orbit · Earth’s pull is slowing it…' : '<b>Locked!</b> Now it spins exactly once per orbit');
        return `<div class="m3-mod">🌙 Moon · Tidal locking</div><div class="m3-big">${MODES[st.mode]}</div><div>${s}</div><div>Pin seen from Earth: <b>${st.seen > 0.25 ? '✅ yes' : st.seen > -0.25 ? '↔️ on the edge' : '❌ no, it is on the far side'}</b></div>`; },
      inset: { cap: 'The side Earth sees', render(r) { ic.position.set(0, 0, 0); ic.lookAt(mg.position); r.render(S, ic); } } };
    function setModeU(k) { setMode(k); SAY('moon3d', k); }
    function setMode(k) { st.mode = k; if (k === 'watch') { st.w = 5; st.spin = moon.rotation.y; } if (k === 'none' || k === 'fast') st.spin = moon.rotation.y; Object.keys(mb).forEach(j => ui.toggle(mb[j], j === k)); if (!st.play) st.setPlay(true); }
    return v; }

  window.M3DMoon = { phases, eclipses, locking, moonMat, earthMat, sunLight, playBtn, insetCam, TX, SUNG, P, phaseOf, PH, wrapA, fmtD };
})();
