/* v16 module 15 "🌡️ Heat" (m3d-core.js shell). Views: dance (two boxes of air molecules, speed ∝ √T), thermo (temperature vs heat:
   spark vs water), cool (blowing on pizza: convection + evaporation; ice-cube twist), ice (heating curve of 1 g of ice with real
   latent heats) and zero (the cold ladder down to absolute zero with zero-point jiggle). Text lives in heat-notes.js
   (M3DNotes.heat + M3DSay.TEXT.heat; Eve when M3D_EVE.mods.heat is present). Test hook: window.__ht. */
(function () {
  const SAY = (m, k) => { try { return !!(window.M3DSay && M3DSay.cue && M3DSay.cue(m, k)); } catch (e) { return false; } };
  'use strict';
  const { clamp } = M3D, TAU = Math.PI * 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

  /* ---------- units and physics (SI; NIST k_B exact) ---------- */
  const KB = 1.380649e-23, AMU = 1.66053907e-27, MN2 = 28.0134 * AMU, MPH = 2.2369363;
  const K2C = k => k - 273.15, K2F = k => (k - 273.15) * 1.8 + 32, F2K = f => (f - 32) / 1.8 + 273.15, C2K = c => c + 273.15;
  const vMean = (T, m = MN2) => Math.sqrt(8 * KB * T / (Math.PI * m)); // mean speed of a Maxwell–Boltzmann gas, m/s
  const MI = '−';
  const num = (x, d = 0) => { const r = Math.round(Math.abs(x) * 10 ** d) / 10 ** d; const s = r.toLocaleString('en-US', { maximumFractionDigits: d }); return (x < 0 && r !== 0 ? MI : '') + s; };
  const fmtF = f => num(f, Math.abs(f) >= 270 ? 2 : 1), fmtC = c => num(c, Math.abs(c) >= 270 ? 2 : 1);
  const fmtK = k => k === 0 ? '0' : k < 0.001 ? k.toFixed(10).replace(/0+$/, '') : k < 1 ? num(k, 3) : k < 10 ? num(k, k === Math.round(k) ? 0 : 3) : num(k, Math.abs(k - Math.round(k)) < 1e-9 ? 0 : 2);
  const tri = k => `${fmtF(K2F(k))} °F · ${fmtC(K2C(k))} °C · ${fmtK(k)} K`;
  const mph = T => num(vMean(T) * MPH, 0);
  const tiny = x => { if (x === 0) return '0'; const e = Math.floor(Math.log10(x)); return e >= 0 ? num(x, 1) : Number(x.toPrecision(1)).toFixed(-e); };
  const joules = e => e < 1 ? num(e, 2) + ' J' : e < 1e3 ? num(e, 0) + ' J' : e < 1e6 ? num(e / 1e3, e < 1e4 ? 1 : 0) + ' thousand J' : e < 1e9 ? num(e / 1e6, e < 1e7 ? 1 : 0) + ' million J' : num(e / 1e9, 1) + ' billion J';
  const times = r => r < 1e3 ? num(r, 0) : r < 1e6 ? num(r / 1e3, 0) + ' thousand' : r < 1e9 ? num(r / 1e6, 0) + ' million' : num(r / 1e9, 1) + ' billion';

  // one colour scale for "how hot": 0 = deep blue (still), 0.5 ≈ room temperature (pale), 1 = orange-red (very hot)
  const CS = [[0, [0.18, 0.36, 1]], [0.32, [0.36, 0.72, 1]], [0.5, [0.86, 0.94, 1]], [0.7, [1, 0.8, 0.35]], [1, [1, 0.32, 0.14]]];
  function heatRGB(t) { t = clamp(t, 0, 1); for (let i = 1; i < CS.length; i++) if (t <= CS[i][0]) { const [a, ca] = CS[i - 1], [b, cb] = CS[i], f = (t - a) / (b - a); return [0, 1, 2].map(k => lerp(ca[k], cb[k], f)); } return CS[CS.length - 1][1]; }
  const heatCol = (t, c) => { const r = heatRGB(t); return c.setRGB(r[0], r[1], r[2]); };
  const heatCss = t => { const r = heatRGB(t); return `rgb(${r.map(v => Math.round(v * 255)).join(',')})`; };
  const tOfK = k => 0.5 * Math.sqrt(Math.max(0, k) / 300); // jiggle speed ratio vs room temperature, halved onto the scale

  function fitD(C, r, fov = 45) { /* the camera's fov spans the whole canvas height; only the free rectangle (minus notes panel + strip) is open */ const f = C.free, H = f.h || 600, fw = (f.w - f.right) || 800, fh = (f.h - f.bottom - f.strip) || 600; return r / (Math.tan(fov / 2 * Math.PI / 180) * Math.min(fw, fh) / H) * 1.02; }
  function autoFit(C, v, r) { const f = C.free; if (!f || !f.h) return; const key = [f.w, f.h, f.right, f.bottom, f.strip].map(Math.round).join(); if (v._fk === key) return; v._fk = key; const d = fitD(C, r, (v.cam && v.cam.fov) || 45); v.home.d = d; C.goal.d = d; }
  function light(K, S) { const T = K.THREE; S.add(new T.AmbientLight(0xb8c4ff, 0.6)); const d = new T.DirectionalLight(0xffffff, 2.3); d.position.set(4, 8, 6); S.add(d); const d2 = new T.DirectionalLight(0x88aaff, 0.8); d2.position.set(-6, -3, -4); S.add(d2); }
  const panelBg = (g, w, h) => { g.fillStyle = 'rgba(8,12,40,.92)'; M3D.rr(g, 0, 0, w, h, 12); g.fill(); };
  const gauss = R => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(TAU * R());
  const MOLR = 0.17;

  /* ---------- 🕺 Molecule dance: two boxes of air, each with its own temperature ---------- */
  const SC = 1.7; // on-screen speed of one velocity component at 300 K (scene units / s); real molecules are ~10^11 × faster per scene unit
  function gasBox(K, S, cx, half, n, seed, edge) { const T = K.THREE, R = K.rng(seed), g = new T.Group(); g.position.x = cx; S.add(g);
    const cube = new T.BoxGeometry(half * 2, half * 2, half * 2);
    g.add(new T.LineSegments(new T.EdgesGeometry(cube), new T.LineBasicMaterial({ color: edge, transparent: true, opacity: 0.75 })));
    g.add(new T.Mesh(cube, new T.MeshBasicMaterial({ color: edge, transparent: true, opacity: 0.07, side: T.BackSide, depthWrite: false })));
    const im = new T.InstancedMesh(new T.SphereGeometry(MOLR, 16, 12), new T.MeshStandardMaterial({ roughness: 0.32, metalness: 0.05 }), n); g.add(im);
    const p = new Float32Array(n * 3), u = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { p[i] = (R() * 2 - 1) * (half - MOLR); u[i] = gauss(R); }
    const m4 = new T.Matrix4(), col = new T.Color(), TR = 80, tp = Array.from({ length: TR }, () => new T.Vector3(p[0], p[1], p[2])), trail = K.line(tp, 0xffe066, 0.75); g.add(trail);
    const hi = K.glow([[0, 'rgba(255,240,150,1)'], [0.35, 'rgba(255,210,80,.45)'], [1, 'rgba(255,200,60,0)']], 1.1); g.add(hi);
    function step(dt, Tk, showTrail) { const s = SC * Math.sqrt(Tk / 300), lim = half - MOLR, r = Math.sqrt(Tk / 300);
      for (let i = 0; i < n; i++) { const j = i * 3; if (R() < dt * 1.3) { u[j] = gauss(R); u[j + 1] = gauss(R); u[j + 2] = gauss(R); }
        for (let k = 0; k < 3; k++) { p[j + k] += u[j + k] * s * dt; if (p[j + k] > lim) { p[j + k] = 2 * lim - p[j + k]; u[j + k] = -Math.abs(u[j + k]); } else if (p[j + k] < -lim) { p[j + k] = -2 * lim - p[j + k]; u[j + k] = Math.abs(u[j + k]); } }
        m4.makeTranslation(p[j], p[j + 1], p[j + 2]); im.setMatrixAt(i, m4);
        if (i === 0 && showTrail) col.setRGB(1, 0.88, 0.3); else heatCol(Math.hypot(u[j], u[j + 1], u[j + 2]) / 1.596 * r * 0.5, col); im.setColorAt(i, col); }
      im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
      hi.position.set(p[0], p[1], p[2]); hi.visible = trail.visible = showTrail; const last = tp.pop(); last.set(p[0], p[1], p[2]); tp.unshift(last); K.setLine(trail, tp); }
    return { g, step, p, first: () => new T.Vector3(p[0] + cx, p[1], p[2]) }; }

  function dance(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(800, 400, 151)); light(K, S);
    const st = { f: [0, 500], trail: true }, HALF = 2.5, X = [-3.05, 3.05];
    const bx = X.map((x, b) => gasBox(K, S, x, HALF, 64, 31 + b * 7, b ? 0xffb37a : 0x8fd0ff)); let sl = [];
    const kOf = b => F2K(st.f[b]);
    function pre(a, b, k) { if (sl[0]) { sl[0].set(a); sl[1].set(b); } else st.f = [a, b]; SAY('heat', k); }
    window.__ht = Object.assign(window.__ht || {}, { dance: { st, kOf, bx, pre } });
    const v = { scene: S, home: { th: 0, ph: 0.22, d: 16, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 4, dMax: 60, phMin: -1.4, phMax: 1.45 }, cam: { fov: 45 },
      hint: 'Slide a box hotter or colder · drag to turn · pinch to zoom',
      scale: ['Each ball is one air molecule. Real air is mostly N₂ and O₂: pairs of atoms, shown here as single balls.', 'Motion is slowed way down so you can follow it. The mph numbers are real: the typical (average) speed of a nitrogen molecule at that temperature.', 'Real air is far more crowded: a molecule bumps a neighbor billions of times a second. Here a few bumps show up as sudden changes of direction.', 'Colors show each molecule’s own speed: blue = slow, pale = room-temperature speed, orange = fast. Every box has some fast and some slow ones.', 'The sliders stop at −320 °F: just below that, air turns into a liquid.'],
      tools() { sl = [0, 1].map(b => ui.slider(b ? 'Right ▶' : '◀ Left', -320, 1000, 1, st.f[b], val => { st.f[b] = val; return fmtF(val) + ' °F'; }, b ? 'Right box temperature in °F' : 'Left box temperature in °F'));
        ui.btn('🧊 Freezer vs 🍕 oven', () => pre(0, 500, 'oven')); ui.btn('🌡️ A 36°F morning vs a 96°F afternoon', () => pre(36, 96, 'mck')); ui.btn('🟰 Same', () => pre(st.f[0], st.f[0], 'same'));
        const tb = ui.btn('👣 Follow one', () => { st.trail = !st.trail; ui.toggle(tb, st.trail); }); ui.toggle(tb, st.trail); },
      act(k) { if (k === 'oven') pre(0, 500, k); if (k === 'mck') pre(36, 96, k); if (k === 'same') pre(st.f[0], st.f[0], k); if (k === 'extreme') pre(-320, 1000, k); },
      update(dt) { autoFit(C, v, 7.4); bx.forEach((b, i) => b.step(dt, kOf(i), st.trail && i === 0)); },
      labels() { const L = [0, 1].map(b => { const o = st.f[b], q = st.f[1 - b], cmp = o > q ? 'faster 🔥' : o < q ? 'slower ❄️' : 'same speed';
          return { pos: new T.Vector3(X[b], -HALF - 0.1, 0), dy: 26, txt: `${fmtF(o)} °F: ${cmp}`, cls: o > q ? 'o' : o < q ? 'c' : 'y', msg: `${fmtF(o)} °F: a typical air molecule here zooms at about ${mph(kOf(b))} miles per hour. We slowed them way down so you can see.` }; });
        if (st.trail) L.push({ pos: bx[0].first(), dy: 14, txt: 'follow me', cls: 'y', msg: 'This glowing one is a single air molecule. Watch it zoom, bonk the walls, and get knocked in a new direction.' });
        return L; },
      read() { const a = kOf(0), b = kOf(1), d = Math.abs(vMean(b) / vMean(a) - 1);
        return `<div class="m3-mod">🌡️ Heat · Molecule dance</div><div class="m3-big">${a === b ? 'Same temperature = same dance' : 'Hotter = faster jiggling'}</div><div>◀ ${tri(a)} → about <b>${mph(a)} mph</b></div><div>▶ ${tri(b)} → about <b>${mph(b)} mph</b></div><div class="m3-dim">typical speed of one air molecule${a !== b ? ` · ${num(d * 100, 0)}% ${b > a ? 'faster' : 'slower'} on the right` : ''}</div>`; },
      inset: { cap: 'Speed spread', draw(g, s) { panelBg(g, s, s); const x0 = s * 0.08, x1 = s * 0.94, y0 = s * 0.78, top = s * 0.12, VM = 2400;
        const A = [0, 1].map(b => MN2 / (2 * KB * kOf(b))), peak = Math.max(...A.map(a => Math.sqrt(a) / Math.E));
        g.strokeStyle = '#3a4590'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.stroke();
        [0, 1].forEach(b => { const a = A[b]; g.strokeStyle = b ? '#ffb37a' : '#8fd0ff'; g.lineWidth = 3; g.beginPath();
          for (let i = 0; i <= 80; i++) { const m = i / 80 * VM, vv = m / MPH, f = Math.pow(a, 1.5) * vv * vv * Math.exp(-a * vv * vv) / peak; const x = x0 + (x1 - x0) * i / 80, y = y0 - (y0 - top) * f; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
        g.fillStyle = '#cfd6ff'; g.font = `700 ${Math.round(s * 0.1)}px system-ui`; g.textBaseline = 'top'; g.textAlign = 'left'; g.fillText('slow', x0, y0 + 4); g.textAlign = 'right'; g.fillText('fast', x1, y0 + 4);
        g.textAlign = 'center'; g.fillStyle = '#8fd0ff'; g.fillText('◀', s * 0.42, y0 + 4); g.fillStyle = '#ffb37a'; g.fillText('▶', s * 0.58, y0 + 4); } },
      strip: { h: 54, draw(g, w, h) { panelBg(g, w, h); const x0 = 18, x1 = w - 18, MX = 2000, X_ = m => x0 + (x1 - x0) * clamp(m / MX, 0, 1), y = 30;
        g.strokeStyle = '#3a4590'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.font = '600 11px system-ui'; g.textBaseline = 'top'; g.fillStyle = '#9aa6e8';
        [0, 500, 1000, 1500, 2000].forEach(m => { const x = X_(m); g.fillRect(x - 1, y - 4, 2, 8); g.textAlign = m === 0 ? 'left' : m === MX ? 'right' : 'center'; g.fillText(m === MX ? '2,000 mph' : num(m, 0), x, y + 7); });
        const snd = X_(767); g.fillStyle = '#b6ffcf'; g.fillRect(snd - 1.5, y - 9, 3, 18); g.textAlign = 'center'; g.fillText('🔊 sound', snd, y + 7);
        const M = [0, 1].map(b => ({ x: X_(vMean(kOf(b)) * MPH), c: b ? '#ffb37a' : '#8fd0ff', t: (b ? '▶ ' : '◀ ') + mph(kOf(b)) }));
        g.textBaseline = 'bottom'; g.font = '800 12px system-ui'; const close = Math.abs(M[0].x - M[1].x) < 70, lo = M[0].x <= M[1].x ? 0 : 1;
        M.forEach((m, i) => { g.fillStyle = m.c; g.beginPath(); g.arc(m.x, y, 6, 0, TAU); g.fill(); const al = close ? (i === lo ? 'right' : 'left') : 'center'; g.textAlign = al; g.fillText(m.t, m.x + (al === 'right' ? -4 : al === 'left' ? 4 : 0), y - 8); }); } } };
    return v; }

  /* ---------- 🛁 Temperature vs heat: a spark (or a cup) next to a container of 100 °F water ---------- */
  const WAT = [['☕', 'A cup', '8 fl oz', 0.237], ['🍲', 'A pot', '1 gallon', 3.785], ['🪣', 'A bucket', '5 gallons', 18.93], ['🛁', 'A bathtub', '40 gallons', 151.4], ['🏊', 'A backyard pool', '20,000 gallons', 75708]];
  const SIDE = [1.2, 1.8, 2.4, 3.2, 4.3], NPW = [40, 90, 160, 260, 420], WF = 100, ROOM = 72, SPARK_F = 2000, SPARK_KG = 0.5e-6, C_FE = 450, C_W = 4184;
  const heatOf = (kg, c, f) => kg * c * (F2K(f) - F2K(ROOM)); // J it gives off cooling to a 72 °F room
  function thermo(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(700, 400, 152)); light(K, S);
    const st = { left: 'spark', w: 3, t: 0, drop: -1, res: '' }, LX = -3.4, RX = 2.0, FLOOR = -1.7, R = K.rng(77);
    const floor = new T.Mesh(new T.CylinderGeometry(8.5, 8.5, 0.12, 64), new T.MeshStandardMaterial({ color: 0x1b2250, roughness: 0.9 })); floor.position.y = FLOOR - 0.06; S.add(floor);
    const sph = new T.SphereGeometry(1, 14, 10), mol = new T.MeshStandardMaterial({ roughness: 0.3 }), m4 = new T.Matrix4(), col = new T.Color(), v3 = new T.Vector3(), q0 = new T.Quaternion(), sc = new T.Vector3();
    const wg = new T.Group(); wg.position.x = RX; S.add(wg); const unit = new T.BoxGeometry(1, 1, 1);
    const glass = new T.Mesh(unit, new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide })), edges = new T.LineSegments(new T.EdgesGeometry(unit), new T.LineBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.8 }));
    const wat = new T.Mesh(unit, new T.MeshBasicMaterial({ color: 0x2a7bd8, transparent: true, opacity: 0.16, depthWrite: false })); wg.add(glass, edges, wat);
    const WMAX = NPW[NPW.length - 1], wI = new T.InstancedMesh(sph, mol, WMAX); wg.add(wI); const wA = Array.from({ length: WMAX }, () => [R() - 0.5, R() * 0.86, R() - 0.5, R() * TAU, R() * TAU, R() * TAU, 0.75 + R() * 0.5]);
    const lg = new T.Group(); S.add(lg); const sp = new T.Group(); lg.add(sp); const NS = 9, sI = new T.InstancedMesh(sph, mol, NS); sp.add(sI); const sA = Array.from({ length: NS }, () => [gauss(R) * 0.13, gauss(R) * 0.13, gauss(R) * 0.13, R() * TAU, R() * TAU, R() * TAU]);
    const sGlow = K.glow([[0, 'rgba(255,255,230,1)'], [0.2, 'rgba(255,220,120,.85)'], [0.5, 'rgba(255,140,40,.3)'], [1, 'rgba(255,90,20,0)']], 2.4); sp.add(sGlow);
    const rays = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.2, l = K.line([[0, 0, 0], [Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0]], 0xffd27a, 0.55); rays.push(l); sp.add(l); }
    const cup = new T.Group(); lg.add(cup); const cH = 1.1, cR = 0.55; const cg = new T.Mesh(new T.CylinderGeometry(cR, cR * 0.85, cH, 32, 1, true), new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.14, side: T.DoubleSide, depthWrite: false })); cg.position.y = cH / 2; cup.add(cg);
    const NC = 32, cI = new T.InstancedMesh(sph, mol, NC); cup.add(cI); const cA = Array.from({ length: NC }, () => { const a = R() * TAU, r = Math.sqrt(R()) * (cR - 0.12); return [Math.cos(a) * r, 0.1 + R() * (cH * 0.82), Math.sin(a) * r, R() * TAU, R() * TAU, R() * TAU]; });
    const splash = K.glow([[0, 'rgba(255,240,180,1)'], [0.4, 'rgba(255,190,90,.5)'], [1, 'rgba(255,150,60,0)']], 1.6); S.add(splash); splash.visible = false;
    function thermometer() { const g = new T.Group(); const tube = new T.Mesh(new T.CylinderGeometry(0.085, 0.085, 2.6, 18), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false })); tube.position.y = 1.5; g.add(tube);
      const red = new T.MeshStandardMaterial({ color: 0xff3a3a, emissive: 0x551010, roughness: 0.3 }), bulb = new T.Mesh(new T.SphereGeometry(0.19, 18, 14), red); bulb.position.y = 0.12; g.add(bulb);
      const colm = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1, 12), red); colm.geometry.translate(0, 0.5, 0); colm.position.y = 0.22; g.add(colm); S.add(g); return { g, set: f => { colm.scale.y = Math.max(0.02, f) * 2.5; } }; }
    const th = [thermometer(), thermometer()];
    const maxF = () => st.left === 'spark' ? 2200 : 220, leftF = () => st.left === 'spark' ? SPARK_F : WF;
    const eLeft = () => st.left === 'spark' ? heatOf(SPARK_KG, C_FE, SPARK_F) : heatOf(WAT[0][3], C_W, WF), eWater = () => heatOf(WAT[st.w][3], C_W, WF);
    const side = () => SIDE[st.w];
    function layoutW() { const s = side(); wg.position.y = FLOOR; [glass, edges].forEach(m => { m.scale.set(s, s, s); m.position.y = s / 2; }); wat.scale.set(s * 0.98, s * 0.86, s * 0.98); wat.position.y = s * 0.43; wI.count = NPW[st.w];
      th[1].g.position.set(RX + s / 2 + 0.55, FLOOR, 0.3); th[0].g.position.set(LX + 1.25, FLOOR, 0.3); }
    const lb = {}; let wsl = null;
    function setLeft(k) { st.left = k; sp.visible = k === 'spark'; cup.visible = k === 'cup'; st.res = ''; st.drop = -1; if (lb.spark) { ui.toggle(lb.spark, k === 'spark'); ui.toggle(lb.cup, k === 'cup'); } }
    const homeL = () => st.left === 'spark' ? new T.Vector3(LX, 0.6, 0) : new T.Vector3(LX, FLOOR, 0);
    function drop() { if (st.drop >= 0) return; st.drop = 0; st.res = ''; SAY('heat', 'drop'); }
    function result() { const m = WAT[st.w][3], dF = st.left === 'spark' ? eLeft() / (m * C_W) * 1.8 : 0;
      st.res = st.left === 'spark' ? `💥 ${WAT[st.w][1].replace(/^A /, 'The ')} warmed by only about ${tiny(dF)} °F!` : '💧 Same temperature, so no heat flows: still 100 °F.'; ui.toast(st.res); }
    window.__ht = Object.assign(window.__ht || {}, { thermo: { st, eLeft, eWater, setLeft, drop, setW: i => { if (wsl) wsl.set(i); else { st.w = i; layoutW(); } } } });
    setLeft('spark'); layoutW();
    const v = { scene: S, home: { th: 0.25, ph: 0.28, d: 16, tx: 0, ty: 0.2, tz: 0 }, lim: { dMin: 4, dMax: 60, phMin: -0.3, phMax: 1.45 }, cam: { fov: 45 },
      hint: 'Pick ✨ or 🥤, change the water, then 💥 drop it in',
      scale: ['Each dot stands for a huge crowd of molecules: billions of billions in the spark, and vastly more in the tub.', 'Sizes are not to scale: a real spark is a speck smaller than a sesame seed, and a real pool would not fit on the screen.', 'The spark is about half a milligram of hot iron (an estimate). Sparklers are reported around 1,200–2,910 °F; we use about 2,000 °F.', '“Heat it holds” means the energy it would give off cooling down to a 72 °F room (mass × specific heat × temperature drop).', 'The left thermometer reads up to 2,200 °F for the spark and up to 220 °F for the cup.'],
      tools() { lb.spark = ui.btn('✨ Spark', () => { setLeft('spark'); SAY('heat', 'spark'); }); lb.cup = ui.btn('🥤 Cup', () => { setLeft('cup'); SAY('heat', 'cup'); }); setLeft(st.left);
        wsl = ui.slider('Water', 0, 4, 1, st.w, i => { st.w = i; st.res = ''; layoutW(); return WAT[i][0] + ' ' + WAT[i][2]; }, 'How much 100 °F water');
        ui.btn('💥 Drop it in', drop); },
      act(k) { if (k === 'spark' || k === 'cup') setLeft(k); if (k === 'drop') drop(); if (k === 'pool' && wsl) wsl.set(4); if (k === 'tub' && wsl) wsl.set(3); SAY('heat', k); },
      update(dt) { autoFit(C, v, 6.4); st.t += dt; const t = st.t, n = NPW[st.w], s = side(), wr = Math.sqrt(F2K(WF) / 300);
        for (let i = 0; i < n; i++) { const a = wA[i], amp = 0.05; v3.set(a[0] * s * 0.9 + amp * Math.sin(t * 7 * a[6] + a[3]), a[1] * s + 0.08 + amp * Math.sin(t * 6.3 * a[6] + a[4]), a[2] * s * 0.9 + amp * Math.sin(t * 7.7 * a[6] + a[5]));
          m4.compose(v3, q0, sc.setScalar(0.11)); wI.setMatrixAt(i, m4); wI.setColorAt(i, heatCol(0.5 * wr * a[6], col)); }
        wI.instanceMatrix.needsUpdate = true; if (wI.instanceColor) wI.instanceColor.needsUpdate = true;
        const sr = Math.sqrt(F2K(SPARK_F) / 300); for (let i = 0; i < NS; i++) { const a = sA[i], amp = 0.13; v3.set(a[0] + amp * Math.sin(t * 19 + a[3]), a[1] + amp * Math.sin(t * 17 + a[4]), a[2] + amp * Math.sin(t * 21 + a[5])); m4.compose(v3, q0, sc.setScalar(0.1)); sI.setMatrixAt(i, m4); sI.setColorAt(i, heatCol(0.5 * sr, col)); }
        sI.instanceMatrix.needsUpdate = true; sI.instanceColor.needsUpdate = true; sGlow.scale.setScalar(2.2 + 0.25 * Math.sin(t * 23)); rays.forEach((l, i) => { l.material.opacity = 0.25 + 0.35 * Math.abs(Math.sin(t * 9 + i * 1.7)); });
        for (let i = 0; i < NC; i++) { const a = cA[i], amp = 0.035; v3.set(a[0] + amp * Math.sin(t * 7 + a[3]), a[1] + amp * Math.sin(t * 6.4 + a[4]), a[2] + amp * Math.sin(t * 7.6 + a[5])); m4.compose(v3, q0, sc.setScalar(0.09)); cI.setMatrixAt(i, m4); cI.setColorAt(i, heatCol(0.5 * wr, col)); }
        cI.instanceMatrix.needsUpdate = true; cI.instanceColor.needsUpdate = true;
        const h0 = homeL(), tgt = new T.Vector3(RX, FLOOR + s * 0.75, 0); splash.visible = false;
        if (st.drop < 0) { lg.position.copy(h0); lg.visible = true; lg.scale.setScalar(1); }
        else { st.drop += dt; const u = clamp(st.drop / 1.3, 0, 1), e = sm(u); lg.position.lerpVectors(h0, tgt, e); lg.position.y += Math.sin(Math.PI * e) * 2.2; lg.scale.setScalar(1 - 0.6 * e); lg.visible = u < 1;
          if (u >= 1 && !st.res) result(); if (u >= 1 && st.drop < 2.0 && st.left === 'spark') { splash.visible = true; splash.position.copy(tgt); splash.material.opacity = 1 - (st.drop - 1.3) / 0.7; }
          if (st.drop > 4.5) st.drop = -1; }
        th[0].set(leftF() / maxF()); th[1].set(WF / maxF()); },
      labels() { const s = side(), L = [], tmsg = 'A thermometer measures temperature: how fast the molecules jiggle on average. It does not care how many molecules there are.';
        if (st.drop < 0) L.push(st.left === 'spark' ? { pos: new T.Vector3(LX, 1.5, 0), dy: -30, txt: '✨ one spark: super hot, super tiny', cls: 'o', msg: 'A sparkler spark is a tiny speck of burning metal. Its molecules jiggle like crazy (about 2,000 °F), but there are very few of them.' }
          : { pos: new T.Vector3(LX, FLOOR + 1.3, 0), dy: -30, txt: '🥤 a cup of the same 100 °F water', cls: 'c', msg: 'Same water, same temperature, just much less of it.' });
        L.push({ pos: new T.Vector3(RX, FLOOR + s + 0.1, 0), dy: -30, txt: `${WAT[st.w][0]} ${WAT[st.w][1].toLowerCase()} of 100 °F water`, cls: 'c', msg: `${WAT[st.w][1]} (${WAT[st.w][2]}) of warm 100 °F water. Each molecule jiggles gently, but there are SO many of them.` });
        L.push({ pos: th[0].g.position.clone().add(new T.Vector3(0, 2.85, 0)), dy: -24, txt: `🌡️ ${num(leftF(), 0)} °F`, cls: 'y', msg: tmsg });
        L.push({ pos: th[1].g.position.clone().add(new T.Vector3(0, 2.85, 0)), dy: -24, txt: `🌡️ ${WF} °F`, cls: 'y', msg: tmsg });
        return L; },
      read() { const el = eLeft(), ew = eWater(), w = WAT[st.w], ic = st.left === 'spark' ? '✨ Spark' : '🥤 Cup', r = ew / el;
        return `<div class="m3-mod">🌡️ Heat · Temperature vs heat</div><div class="m3-big">${st.left === 'spark' ? 'Spark: hotter. Water: more heat!' : st.w === 0 ? 'Same water, same temperature' : 'Same temperature, more heat'}</div>`
          + `<div>${ic}: <b>${num(leftF(), 0)} °F</b>${st.left === 'spark' ? ' but tiny' : ''} → holds about <b>${joules(el)}</b></div><div>${w[0]} ${w[1]} (${w[2]}): <b>${WF} °F</b> → holds about <b>${joules(ew)}</b></div>`
          + `<div class="m3-dim">${st.res || (r > 1.5 ? `The water holds about ${times(r)} times more heat (estimate).` : 'Same amount of water: same heat.')}</div>`; },
      inset: { cap: 'Temp vs heat', draw(g, s) { panelBg(g, s, s); const f = Math.round(Math.max(11, s * 0.095)), x0 = s * 0.2, bw = s * 0.74, bh = s * 0.11, lc = st.left === 'spark' ? '#ffb347' : '#7fd8ff', em = Math.max(eLeft(), eWater());
        g.font = `700 ${f}px system-ui`; g.textBaseline = 'middle'; g.textAlign = 'left';
        const rows = [['🌡️ Temp', [[leftF() / maxF(), lc, num(leftF(), 0) + ' °F'], [WF / maxF(), '#4aa8ff', WF + ' °F']], s * 0.1], ['🔋 Heat', [[eLeft() / em, lc, joules(eLeft())], [eWater() / em, '#4aa8ff', joules(eWater())]], s * 0.55]];
        rows.forEach(([title, bars, y]) => { g.fillStyle = '#dfe4ff'; g.font = `700 ${f}px system-ui`; g.textAlign = 'left'; g.fillText(title, s * 0.06, y);
          bars.forEach(([fr, c, txt], i) => { const yy = y + s * 0.15 + i * s * 0.15, fx = x0 + bw * clamp(fr, 0, 1); g.fillStyle = 'rgba(255,255,255,.08)'; M3D.rr(g, x0, yy - bh / 2, bw, bh, 4); g.fill(); g.fillStyle = c; M3D.rr(g, x0, yy - bh / 2, Math.max(3, fx - x0), bh, 4); g.fill();
            g.font = `700 ${f}px system-ui`; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(i ? WAT[st.w][0] : st.left === 'spark' ? '✨' : '🥤', s * 0.05, yy);
            g.font = `800 ${Math.round(Math.max(9, s * 0.07))}px system-ui`; const tw = g.measureText(txt).width; if (tw > bw * 0.8) return; if (fx + tw + 8 < x0 + bw) { g.textAlign = 'left'; g.fillText(txt, fx + 5, yy); } else { g.textAlign = 'right'; g.fillStyle = '#0b1030'; g.fillText(txt, x0 + bw - 5, yy); } }); }); } } };
    return v; }

  /* ---------- 🍕 Cooling: blow on hot pizza (convection + evaporation); 🧊 twist: blow on an ice cube ---------- */
  const PZ0 = 170, BREATH = 93, BITE = 140, K_STILL = 1 / 600, K_BLOW = 1 / 190, TX = 10, TMAX = 480;
  function cool(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(600, 400, 153)); light(K, S); const R = K.rng(91);
    const st = { t: 0, Ts: PZ0, blow: false, ice: false, melt: 0, hist: [], bit: false };
    const PR = 2.4, BX = 4.2, TOP = 4.2, ZB = 2.8;
    const plate = new T.Mesh(new T.CylinderGeometry(3.0, 2.7, 0.14, 64), new T.MeshStandardMaterial({ color: 0xe8ecff, roughness: 0.5 })); plate.position.y = -0.2; S.add(plate);
    const pz = new T.Group(); S.add(pz);
    const crust = new T.Mesh(new T.CylinderGeometry(PR, PR, 0.16, 64), new T.MeshStandardMaterial({ color: 0xd99a4e, roughness: 0.8 })); pz.add(crust);
    const rim = new T.Mesh(new T.TorusGeometry(PR, 0.14, 12, 64), new T.MeshStandardMaterial({ color: 0xb8742f, roughness: 0.8 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.08; pz.add(rim);
    const cheese = new T.Mesh(new T.CylinderGeometry(PR - 0.12, PR - 0.12, 0.04, 64), new T.MeshStandardMaterial({ color: 0xffd36b, roughness: 0.6 })); cheese.position.y = 0.1; pz.add(cheese);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + R(), r = 0.5 + R() * 1.4, p = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.05, 24), new T.MeshStandardMaterial({ color: 0xb83a2a, roughness: 0.6 })); p.position.set(Math.cos(a) * r, 0.14, Math.sin(a) * r); pz.add(p); }
    const NA = 18 * 9, sph = new T.SphereGeometry(1, 10, 8), sI = new T.InstancedMesh(sph, new T.MeshStandardMaterial({ roughness: 0.35, transparent: true, opacity: 0.9 }), NA); pz.add(sI);
    const sA = []; for (let a = 0; a < 18; a++) for (let r = 0; r < 9; r++) { const ang = a / 18 * TAU + r * 0.21, rad = (r + 0.6) / 9.4 * (PR - 0.2); sA.push([Math.cos(ang) * rad, Math.sin(ang) * rad, R() * TAU, 0.75 + R() * 0.5]); }
    const ice = new T.Mesh(new T.BoxGeometry(1.6, 1.6, 1.6), new T.MeshPhysicalMaterial({ color: 0xcfefff, roughness: 0.15, transmission: 0.4, transparent: true, opacity: 0.85, thickness: 1 })); S.add(ice);
    const puddle = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshStandardMaterial({ color: 0x7fc6ff, transparent: true, opacity: 0.55, roughness: 0.1 })); puddle.rotation.x = -Math.PI / 2; puddle.position.y = -0.12; S.add(puddle);
    const NAIR = 150, aI = new T.InstancedMesh(sph, new T.MeshStandardMaterial({ roughness: 0.3 }), NAIR); S.add(aI); const air = [];
    function spawnAir() { air.length = 0; for (let i = 0; i < NAIR; i++) air.push({ p: new T.Vector3((R() * 2 - 1) * BX, 0.3 + R() * (TOP - 0.3), (R() * 2 - 1) * ZB), u: new T.Vector3(gauss(R), gauss(R), gauss(R)), f: ROOM }); }
    const NSTM = 60, mI = new T.InstancedMesh(sph, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false }), NSTM); S.add(mI); const stm = Array.from({ length: NSTM }, () => ({ on: false, p: new T.Vector3(), a: 0 }));
    const NW = 7, streaks = Array.from({ length: NW }, (_, i) => { const l = K.line([[0, 0, 0], [1.4, 0, 0]], 0xbfe6ff, 0.5); l.userData = { x: -BX + R() * 2 * BX, y: 0.7 + R() * 2.5, z: (R() * 2 - 1) * 2 }; S.add(l); return l; });
    const mouth = K.glow([[0, 'rgba(200,235,255,.9)'], [0.5, 'rgba(160,210,255,.25)'], [1, 'rgba(120,180,255,0)']], 2.2); mouth.position.set(-BX - 0.6, 1.4, 0); S.add(mouth);
    const m4 = new T.Matrix4(), q0 = new T.Quaternion(), sc = new T.Vector3(), v3 = new T.Vector3(), col = new T.Color(); let bBlow = null, bNew = null, bIce = null;
    const tAir = () => st.blow ? BREATH : ROOM, kNow = () => st.blow ? K_BLOW : K_STILL;
    const surfF = () => st.ice ? 32 : st.Ts;
    const noBlow = t => ROOM + (PZ0 - ROOM) * Math.exp(-t * K_STILL);
    const tBite = (Ts, k, Ta) => Ts <= BITE ? 0 : Ta >= BITE ? Infinity : Math.log((Ts - Ta) / (BITE - Ta)) / k;
    function reset() { st.t = 0; st.Ts = PZ0; st.melt = 0; st.hist = [[0, st.ice ? 0 : PZ0]]; st.bit = false; spawnAir(); stm.forEach(s => s.on = false); }
    function setBlow(on) { st.blow = on; if (bBlow) ui.toggle(bBlow, on); if (on) SAY('heat', st.ice ? 'blowice' : 'blow'); }
    function setIce(on) { st.ice = on; pz.visible = !on; ice.visible = puddle.visible = on; if (bIce) ui.toggle(bIce, on); if (bNew) bNew.textContent = on ? '↺ New ice cube' : '↺ New slice'; reset(); }
    window.__ht = Object.assign(window.__ht || {}, { cool: { st, setBlow, setIce, reset, tBite } });
    setIce(false);
    const v = { scene: S, home: { th: 0.35, ph: 0.42, d: 14, tx: 0, ty: 0.9, tz: 0 }, lim: { dMin: 4, dMax: 60, phMin: -0.2, phMax: 1.45 }, cam: { fov: 45 },
      hint: 'Tap 💨 Blow · watch the heat move · then try 🧊 Ice cube',
      scale: ['Time runs 10× fast so you do not have to wait.', 'Each air ball stands for a huge crowd of real air molecules; real ones are far smaller and faster.', 'The pizza starts at 170 °F, breath is about 93 °F (about 34 °C exhaled air), and “bite-ready” is 140 °F. These are rough estimates, not lab measurements.', 'Still air: about 4 minutes from 170→140 °F; blowing: about 1½ minutes (both estimates). The rule behind them is real: the bigger the temperature gap, the faster heat flows.', 'Steam puffs show the fastest water molecules escaping; real steam is invisible until it cools into tiny droplets.'],
      tools() { bBlow = ui.btn('💨 Blow', () => setBlow(!st.blow)); ui.toggle(bBlow, st.blow); bNew = ui.btn(st.ice ? '↺ New ice cube' : '↺ New slice', () => reset());
        bIce = ui.btn('🧊 Ice cube', () => { setIce(!st.ice); SAY('heat', st.ice ? 'icecube' : 'pizza'); }); ui.toggle(bIce, st.ice); },
      act(k) { if (k === 'blow') setBlow(true); if (k === 'still') setBlow(false); if (k === 'icecube') { setIce(true); setBlow(true); } if (k === 'pizza') setIce(false); if (k === 'reset') reset(); },
      enter() { setIce(false); setBlow(false); },
      update(dt) { autoFit(C, v, 5.6); const dS = dt * TX; st.t += dS; const Ta = tAir();
        if (st.ice) { st.melt = clamp(st.melt + kNow() * (Ta - 32) / 120 * dS, 0, 1); } else st.Ts = Ta + (st.Ts - Ta) * Math.exp(-kNow() * dS);
        const lh = st.hist[st.hist.length - 1]; if (st.t - lh[0] >= 3 && st.t <= TMAX + 5) st.hist.push([st.t, st.ice ? st.melt : st.Ts]);
        if (!st.ice && !st.bit && st.Ts <= BITE) { st.bit = true; ui.toast(`😋 Bite-ready after about ${num(st.t / 60, 1)} min${st.blow ? ' of blowing' : ''}!`); SAY('heat', 'bite'); }
        const Sf = surfF(), tm = performance.now() / 1000;
        if (!st.ice) { for (let i = 0; i < NA; i++) { const a = sA[i], j = 0.025 * Math.sqrt(F2K(Sf) / 300); v3.set(a[0] + j * Math.sin(tm * 9 * a[3] + a[2]), 0.17 + j * Math.sin(tm * 11 * a[3] + a[2] * 1.3), a[1] + j * Math.cos(tm * 8 * a[3] + a[2])); m4.compose(v3, q0, sc.setScalar(0.07)); sI.setMatrixAt(i, m4); sI.setColorAt(i, heatCol(clamp(0.5 + (Sf - ROOM) / 200, 0, 1) * a[3], col)); }
          sI.instanceMatrix.needsUpdate = true; sI.instanceColor.needsUpdate = true; }
        else { const s = Math.cbrt(1 - st.melt * 0.97); ice.scale.setScalar(s); ice.position.y = -0.13 + 0.8 * s; puddle.scale.setScalar(0.3 + 1.9 * Math.sqrt(st.melt)); }
        const wind = st.blow ? 3.4 : 0, sp = 1.1;
        air.forEach((m, i) => { const r = Math.sqrt(F2K(m.f) / 300); m.p.addScaledVector(m.u, sp * r * dt); m.p.x += wind * dt;
          if (R() < dt * 1.5) m.u.set(gauss(R), gauss(R), gauss(R));
          if (m.p.y < 0.25) { m.p.y = 0.5 - m.p.y; m.u.y = Math.abs(m.u.y); if (st.ice ? Math.abs(m.p.x) < 1 && Math.abs(m.p.z) < 1 : m.p.x * m.p.x + m.p.z * m.p.z < PR * PR) m.f = lerp(m.f, Sf, 0.55); }
          if (m.p.y > TOP) { m.p.y = 2 * TOP - m.p.y; m.u.y = -Math.abs(m.u.y); m.f = lerp(m.f, Ta, 0.5); }
          if (Math.abs(m.p.z) > ZB) { m.p.z = Math.sign(m.p.z) * (2 * ZB - Math.abs(m.p.z)); m.u.z *= -1; m.f = lerp(m.f, Ta, 0.3); }
          if (m.p.x > BX) { if (st.blow) { m.p.x -= 2 * BX; m.f = Ta; } else { m.p.x = 2 * BX - m.p.x; m.u.x = -Math.abs(m.u.x); m.f = lerp(m.f, Ta, 0.3); } }
          if (m.p.x < -BX) { m.p.x = -2 * BX - m.p.x; m.u.x = Math.abs(m.u.x); m.f = lerp(m.f, Ta, 0.3); }
          m.f = lerp(m.f, Ta, dt * 0.08); m4.compose(m.p, q0, sc.setScalar(0.085)); aI.setMatrixAt(i, m4); aI.setColorAt(i, heatCol(clamp(0.5 + (m.f - ROOM) / 200, 0, 1), col)); });
        aI.instanceMatrix.needsUpdate = true; aI.instanceColor.needsUpdate = true;
        const rate = st.ice ? 0 : clamp((st.Ts - 95) / 75, 0, 1) * 9 * (st.blow ? 2 : 1);
        stm.forEach(s => { if (!s.on && R() < rate * dt / 3) { const a = R() * TAU, r = Math.sqrt(R()) * (PR - 0.3); s.on = true; s.a = 0; s.p.set(Math.cos(a) * r, 0.25, Math.sin(a) * r); }
          if (s.on) { s.a += dt; s.p.y += dt * 1.6; s.p.x += dt * (wind * 0.9 + 0.3 * Math.sin(s.a * 3)); if (s.a > 2.4 || s.p.x > BX + 1) s.on = false; }
          m4.compose(s.p, q0, sc.setScalar(s.on ? 0.06 + s.a * 0.035 : 0)); mI.setMatrixAt(stm.indexOf(s), m4); });
        mI.instanceMatrix.needsUpdate = true; mI.material.opacity = 0.35;
        streaks.forEach(l => { l.visible = st.blow; if (!st.blow) return; const u = l.userData; u.x += dt * 6; if (u.x > BX) { u.x = -BX - 1.4; u.y = 0.7 + R() * 2.5; u.z = (R() * 2 - 1) * 2; } K.setLine(l, [v3.set(u.x, u.y, u.z).clone(), new T.Vector3(u.x + 1.4, u.y, u.z)]); });
        mouth.visible = st.blow; mouth.scale.setScalar(2 + 0.3 * Math.sin(tm * 8)); },
      labels() { const L = [], Sf = surfF();
        L.push(st.ice ? { pos: new T.Vector3(0, -0.2, 2.2), dy: 30, txt: `🧊 32 °F while it melts · ${num(st.melt * 100, 0)}% melted`, cls: 'c', msg: 'Melting ice stays at 32 °F (0 °C). The heat it soaks up goes into breaking ice apart, not into warming it.' }
          : { pos: new T.Vector3(0, 0.35, PR * 0.6), dy: 26, txt: `🍕 ${num(Sf, 0)} °F`, cls: Sf > BITE ? 'o' : 'y', msg: Sf > BITE ? 'Still too hot to bite! The cheese molecules are jiggling hard.' : 'Bite-ready! Cool enough to eat.' });
        if (st.blow) L.push({ pos: new T.Vector3(-BX, 1.4, 0), dy: -30, txt: `💨 breath ${BREATH} °F`, cls: 'c', msg: st.ice ? 'Your breath is about 93 °F, warmer than ice. Blowing brings in warm air, so the ice melts FASTER.' : 'Your breath (about 93 °F) is cooler than the pizza. Blowing sweeps the hot air away and brings in cooler air.' });
        if (!st.ice && st.Ts > 110) L.push({ pos: new T.Vector3(0.6, 2.2, -0.4), dy: 0, txt: '♨️ fastest molecules escape', cls: 'dim', msg: 'Evaporation: the fastest water molecules break free as steam and carry their energy away. The ones left behind are slower, so the pizza cools.' });
        return L; },
      read() { if (st.ice) return `<div class="m3-mod">🌡️ Heat · Cooling</div><div class="m3-big">${st.blow ? 'Blowing melts ice FASTER' : 'Ice in a 72 °F room'}</div><div>Ice: <b>${tri(C2K(0))}</b> the whole time it melts</div><div>Air: <b>${tAir()} °F</b> · melted: <b>${num(st.melt * 100, 0)}%</b></div><div class="m3-dim">Heat flows from warmer air into the ice. Blowing (93 °F) adds even more.</div>`;
        const Ta = tAir(), left = tBite(st.Ts, kNow(), Ta), lefts = tBite(st.Ts, K_STILL, ROOM);
        return `<div class="m3-mod">🌡️ Heat · Cooling</div><div class="m3-big">${st.Ts <= BITE ? '😋 Bite-ready!' : st.blow ? '💨 Blowing: cooling fast' : 'Cooling on its own'}</div><div>Pizza: <b>${tri(F2K(st.Ts))}</b></div><div>Air around it: <b>${Ta} °F</b>${st.blow ? ' (your breath)' : ' (room)'}</div>`
          + `<div class="m3-dim">${st.Ts <= BITE ? `Took about ${num((st.hist.find(h => h[1] <= BITE) || [st.t])[0] / 60, 1)} min.` : `Bite-ready in about ${num(left / 60, 1)} min${st.blow ? ` (vs ${num(lefts / 60, 1)} min without blowing)` : ''}.`}</div>`; },
      inset: { cap: 'Hot → cold', draw(g, s) { panelBg(g, s, s); const a = st.ice ? tAir() : surfF(), b = st.ice ? 32 : tAir(), la = st.ice ? (st.blow ? '💨 breath' : '🏠 air') : '🍕 pizza', lb = st.ice ? '🧊 ice' : st.blow ? '💨 breath' : '🏠 air';
        const f = Math.round(s * 0.085), y = s * 0.42, r = s * 0.17; [[s * 0.22, a, la], [s * 0.78, b, lb]].forEach(([x, F, t]) => { g.fillStyle = heatCss(clamp(0.5 + (F - ROOM) / 200, 0, 1)); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
          g.fillStyle = '#0b1030'; g.font = `800 ${f}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num(F, 0) + '°', x, y); g.fillStyle = '#dfe4ff'; g.font = `700 ${f}px system-ui`; g.fillText(t, x, y + r + f * 0.9); });
        const gap = a - b, w = clamp(Math.abs(gap) / 100, 0.08, 1) * s * 0.06 + 2; g.strokeStyle = '#ffd27a'; g.fillStyle = '#ffd27a'; g.lineWidth = w; g.beginPath(); g.moveTo(s * 0.41, y); g.lineTo(s * 0.55, y); g.stroke(); g.beginPath(); g.moveTo(s * 0.6, y); g.lineTo(s * 0.53, y - w - 4); g.lineTo(s * 0.53, y + w + 4); g.fill();
        g.font = `600 ${Math.round(s * 0.068)}px system-ui`; g.fillStyle = '#9aa6e8'; g.textAlign = 'center'; g.fillText(`gap ${num(gap, 0)} °F → ${gap > 60 ? 'fast' : gap > 25 ? 'medium' : 'slow'}`, s / 2, s * 0.9); } },
      strip: { h: 66, draw(g, w, h) { panelBg(g, w, h); const x0 = 44, x1 = w - 14, y0 = h - 16, y1 = 8, ice_ = st.ice, X_ = t => x0 + (x1 - x0) * clamp(t / TMAX, 0, 1), Y_ = ice_ ? q => y0 - (y0 - y1) * q : F => y0 - (y0 - y1) * clamp((F - ROOM) / (PZ0 - ROOM + 5), 0, 1);
        g.font = '600 10px system-ui'; g.fillStyle = '#9aa6e8'; g.textBaseline = 'middle'; g.textAlign = 'right'; g.fillText(ice_ ? '100%' : PZ0 + '°F', x0 - 4, Y_(ice_ ? 1 : PZ0)); g.fillText(ice_ ? 'melted' : '72°F', x0 - 4, y0);
        g.textBaseline = 'top'; g.textAlign = 'center'; [0, 2, 4, 6, 8].forEach(m => g.fillText(m + ' min', clamp(X_(m * 60), x0 + 14, x1 - 16), y0 + 3));
        if (!ice_) { g.strokeStyle = 'rgba(255,230,120,.7)'; g.setLineDash([3, 4]); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, Y_(BITE)); g.lineTo(x1, Y_(BITE)); g.stroke(); g.setLineDash([]); g.fillStyle = '#ffe680'; g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText('😋 bite-ready 140 °F', x1, Y_(BITE) - 1);
          g.strokeStyle = 'rgba(160,170,230,.6)'; g.setLineDash([5, 4]); g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60 * TMAX; i ? g.lineTo(X_(t), Y_(noBlow(t))) : g.moveTo(X_(t), Y_(noBlow(t))); } g.stroke(); g.setLineDash([]); }
        g.strokeStyle = ice_ ? '#7fd8ff' : '#ff9a4a'; g.lineWidth = 3; g.beginPath(); st.hist.forEach((p, i) => i ? g.lineTo(X_(p[0]), Y_(p[1])) : g.moveTo(X_(p[0]), Y_(p[1]))); g.stroke();
        g.fillStyle = '#9aa6e8'; g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText(ice_ ? 'how much melted' : '- - - without blowing', x1, y0 - 2); } } };
    return v; }

  /* ---------- 🧊 Melting: 1 g of freezer ice heated to steam (NIST-style constants, J/g) ---------- */
  const C_ICE = 2.09, L_F = 333.6, C_LIQ = 4.18, L_V = 2257, C_STM = 2.01, T0C = -160 / 9; // start at a 0 °F freezer (−17.8 °C)
  const Q1 = C_ICE * -T0C, Q2 = Q1 + L_F, Q3 = Q2 + C_LIQ * 100, Q4 = Q3 + L_V, Q5 = Q4 + C_STM * 10;
  function phase(Q) { if (Q < Q1) return { c: T0C + Q / C_ICE, liq: 0, gas: 0, k: 'ice' }; if (Q < Q2) return { c: 0, liq: (Q - Q1) / L_F, gas: 0, k: 'melt' };
    if (Q < Q3) return { c: (Q - Q2) / C_LIQ, liq: 1, gas: 0, k: 'water' }; if (Q < Q4) return { c: 100, liq: 1, gas: (Q - Q3) / L_V, k: 'boil' }; return { c: 100 + (Q - Q4) / C_STM, liq: 1, gas: 1, k: 'steam' }; }
  const parts = Q => ({ warm: Math.min(Q, Q1) + clamp(Q - Q2, 0, Q3 - Q2) + Math.max(0, Q - Q4), free: clamp(Q - Q1, 0, L_F) + clamp(Q - Q3, 0, L_V) });
  const PH = { ice: ['🧊 Solid ice', 'Warming the ice'], melt: ['🧊💧 Melting', 'Stuck at 32 °F while it melts!'], water: ['💧 Liquid water', 'Warming the water'], boil: ['♨️ Boiling', 'Stuck at 212 °F while it boils!'], steam: ['☁️ Steam', 'All gas now'] };
  function melt(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(700, 400, 154)); light(K, S); const R = K.rng(123);
    const IL = window.M3DAtoms && M3DAtoms.iceLattice ? M3DAtoms.iceLattice(3, 3, 2) : { O: [[0, 0, 0]], H: [], E: [] }, O = IL.O, NM = O.length, NH = IL.H.length;
    const minY = Math.min(...O.map(p => p[1])), lift = -minY + 0.8; O.forEach(p => p[1] += lift); IL.H.forEach(h => h.p[1] += lift);
    const st = { Q: 0, P: 60, dir: 0, t: 0, last: 'ice' };
    const cen = new T.Vector3(0, O.reduce((s, p) => s + p[1], 0) / NM, 0), rank = new Array(NM);
    O.map((p, i) => [Math.hypot(p[0], (p[1] - cen.y) * 0.8, p[2]) + R() * 0.6, i]).sort((a, b) => b[0] - a[0]).forEach(([, i], r) => rank[i] = r);
    const pud = O.map(() => { const a = R() * TAU, r = Math.sqrt(R()) * 9; return new T.Vector3(Math.cos(a) * r, 0.45 + R() * 0.9, Math.sin(a) * r); });
    const off = IL.H.map(h => new T.Vector3(h.p[0] - O[h.o][0], h.p[1] - O[h.o][1], h.p[2] - O[h.o][2]));
    const tum = O.map(() => new T.Vector3(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1).normalize()), ph = O.map(() => R() * TAU), b = new Float32Array(NM), gb = new Float32Array(NM);
    const sph = new T.SphereGeometry(1, 20, 14), oI = new T.InstancedMesh(sph, new T.MeshStandardMaterial({ color: 0xff4a4a, roughness: 0.35, transparent: true }), NM), hI = new T.InstancedMesh(sph, new T.MeshStandardMaterial({ color: 0xf4f6ff, roughness: 0.35 }), Math.max(1, NH)); S.add(oI, hI);
    const plate = new T.Mesh(new T.CylinderGeometry(11, 11, 0.5, 64), new T.MeshStandardMaterial({ color: 0x3a4170, roughness: 0.6, metalness: 0.3 })); plate.position.y = -0.25; S.add(plate);
    const heatG = K.glow([[0, 'rgba(255,170,60,.95)'], [0.45, 'rgba(255,90,30,.35)'], [1, 'rgba(255,60,20,0)']], 26), chillG = K.glow([[0, 'rgba(140,210,255,.9)'], [0.45, 'rgba(80,150,255,.3)'], [1, 'rgba(60,120,255,0)']], 26); heatG.position.y = chillG.position.y = -1.2; S.add(heatG, chillG);
    const bp = new Float32Array(IL.E.length * 6), bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bp, 3)); const bonds = new T.LineSegments(bg, new T.LineDashedMaterial({ color: 0x9fe0ff, dashSize: 0.25, gapSize: 0.2, transparent: true, opacity: 0.7 })); S.add(bonds);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), qI = new T.Quaternion(), sc = new T.Vector3(), P = O.map(() => new T.Vector3()), hp = new T.Vector3(); let nb = 0, bH = null, bC = null, psl = null;
    function setDir(d) { st.dir = st.dir === d ? 0 : d; if (bH) { ui.toggle(bH, st.dir === 1); ui.toggle(bC, st.dir === -1); } }
    function reset() { st.Q = 0; st.last = 'ice'; setDir(0); b.fill(0); gb.fill(0); }
    function jump(Q) { st.Q = Q; }
    window.__ht = Object.assign(window.__ht || {}, { ice: { st, phase, parts, Q: [Q1, Q2, Q3, Q4, Q5], reset, setDir, jump, bonds: () => nb } });
    const v = { scene: S, home: { th: 0.5, ph: 0.3, d: 40, tx: 0, ty: 6, tz: 0 }, lim: { dMin: 8, dMax: 120, phMin: -0.2, phMax: 1.45 }, cam: { fov: 45 },
      hint: 'Tap 🔥 Heat · watch the thermometer get stuck while it melts',
      scale: ['We follow 1 gram of ice (about a sugar cube). It really holds about 33 billion trillion molecules; we show 72.', 'All the heater’s power goes into the ice here. A real stove loses lots of heat to the air.', 'Red = oxygen, white = hydrogen. Dashed lines are hydrogen bonds, the weak “hands” that hold ice together.', 'Boiled molecules fly off and fade out; real steam spreads through the whole room.', 'The energy numbers are real (for 1 g of water): 333.6 J to melt, 2,257 J to boil.'],
      tools() { psl = ui.slider('Heater', 10, 200, 10, st.P, w => { st.P = w; return w + ' W'; }, 'Heater power in watts');
        bH = ui.btn('🔥 Heat', () => { setDir(1); SAY('heat', 'heat'); }); bC = ui.btn('❄️ Cool', () => { setDir(-1); SAY('heat', 'cool'); }); ui.toggle(bH, st.dir === 1); ui.toggle(bC, st.dir === -1); ui.btn('↺ Freezer ice', reset); },
      act(k) { if (k === 'heat' && st.dir !== 1) setDir(1); if (k === 'cool' && st.dir !== -1) setDir(-1); if (k === 'reset') reset(); if (k === 'melt') { jump(Q1 + 0.3 * L_F); if (st.dir !== 1) setDir(1); } if (k === 'boil') { jump(Q3 + 0.15 * L_V); if (st.dir !== 1) setDir(1); } },
      enter() { reset(); },
      update(dt) { autoFit(C, v, 15); st.t += dt; const t = st.t; st.Q = clamp(st.Q + st.dir * st.P * dt, 0, Q5); if (st.Q >= Q5 && st.dir > 0) setDir(0); if (st.Q <= 0 && st.dir < 0) setDir(0);
        const p = phase(st.Q); if (p.k !== st.last) { if (p.k === 'melt' && st.last === 'ice') ui.toast('🧊 Melting! The thermometer is stuck at 32 °F. The heat is breaking bonds now.'); if (p.k === 'boil' && st.last === 'water') ui.toast('♨️ Boiling! Stuck at 212 °F. The heat sends molecules flying off as steam.'); if (p.k === 'ice' && st.last === 'melt') ui.toast('❄️ Frozen solid again.'); st.last = p.k; }
        const amp = 0.12 * Math.sqrt(C2K(p.c) / 273.15), col = new T.Color(); heatCol(tOfK(C2K(p.c)), col);
        for (let i = 0; i < NM; i++) { const tl = clamp(p.liq * NM - rank[i], 0, 1), tg = clamp(p.gas * NM - rank[i], 0, 1); b[i] += clamp(tl - b[i], -dt * 1.5, dt * 1.5); gb[i] += clamp(tg - gb[i], -dt * 1.2, dt * 1.2);
          const e = sm(b[i]), w = 0.35 * e + amp, ph_ = ph[i], o = O[i]; P[i].set(lerp(o[0], pud[i].x, e), lerp(o[1], pud[i].y, e), lerp(o[2], pud[i].z, e));
          P[i].x += w * Math.sin(t * 5.3 + ph_) + e * 0.8 * Math.sin(t * 0.7 + ph_); P[i].y += w * Math.sin(t * 6.1 + ph_ * 1.3); P[i].z += w * Math.sin(t * 5.7 + ph_ * 1.7) + e * 0.8 * Math.cos(t * 0.6 + ph_);
          const g = sm(gb[i]); P[i].y += g * 22; P[i].x += g * 4 * Math.sin(ph_); const s = 1 - g;
          m4.compose(P[i], qI, sc.setScalar(0.62 * Math.max(0.001, s))); oI.setMatrixAt(i, m4); }
        oI.instanceMatrix.needsUpdate = true;
        IL.H.forEach((h, k) => { const i = h.o; q.setFromAxisAngle(tum[i], sm(b[i]) * (t * 2 + ph[i])); hp.copy(off[k]).applyQuaternion(q).add(P[i]); m4.compose(hp, qI, sc.setScalar(0.4 * Math.max(0.001, 1 - sm(gb[i])))); hI.setMatrixAt(k, m4); }); hI.instanceMatrix.needsUpdate = true;
        nb = 0; IL.E.forEach(([i, j], k) => { const on = b[i] < 0.5 && b[j] < 0.5; if (on) nb++; const A = P[i], B = on ? P[j] : P[i]; bp.set([A.x, A.y, A.z, B.x, B.y, B.z], k * 6); }); bg.attributes.position.needsUpdate = true; bonds.computeLineDistances();
        heatG.visible = st.dir > 0; chillG.visible = st.dir < 0; const pl = 0.85 + 0.15 * Math.sin(t * 6); heatG.scale.setScalar(26 * (0.5 + st.P / 400) * pl); chillG.scale.setScalar(24 * pl); },
      labels() { const p = phase(st.Q), L = [], top = new T.Vector3(Math.max(...O.map(o => o[0])) + 1.2, Math.max(...O.map(o => o[1])) * 0.7, 0); /* beside the block, so it never sits under the readout */
        if (p.liq < 1) L.push({ pos: top, dy: -26, txt: `${p.k === 'ice' ? '🧊 solid ice' : '🧊 melting'} · ${fmtF(p.c * 1.8 + 32)} °F`, cls: 'c', msg: p.k === 'melt' ? 'While ice melts, its temperature stays at 32 °F (0 °C). The heat goes into breaking the hydrogen bonds.' : 'In ice, molecules are locked in a pattern by hydrogen bonds. They can only jiggle in place.' });
        if (p.liq > 0.05 && p.gas < 0.98) L.push({ pos: new T.Vector3(6, 1.2, 6), dy: 22, txt: `💧 water · ${fmtF(p.c * 1.8 + 32)} °F`, cls: 'c', msg: 'In liquid water, molecules tumble and slide past each other. They still stick together, just loosely.' });
        if (p.gas > 0.02) L.push({ pos: new T.Vector3(0, 22, 0), dy: 0, txt: '☁️ steam: molecules fly free', cls: 'dim', msg: 'Boiling: molecules get enough energy to break away completely and fly off as a gas (steam).' });
        if (st.dir) L.push({ pos: new T.Vector3(-9, -0.5, 4), dy: 22, txt: st.dir > 0 ? `🔥 ${st.P} W heater` : '❄️ cooling', cls: st.dir > 0 ? 'o' : 'c', msg: st.dir > 0 ? `${st.P} watts means ${st.P} joules of energy every second.` : 'Cooling takes heat out. Water gives back the same 333.6 J per gram when it freezes.' });
        return L; },
      read() { const p = phase(st.Q), k = C2K(p.c), pr = PH[p.k], extra = p.k === 'melt' ? ` · ${num(p.liq * 100, 0)}% melted` : p.k === 'boil' ? ` · ${num(p.gas * 100, 0)}% boiled off` : '';
        return `<div class="m3-mod">🌡️ Heat · Melting ice</div><div class="m3-big">${pr[0]}: ${pr[1]}</div><div>🌡️ <b>${tri(k)}</b>${extra}</div><div>Heat added to 1 g: <b>${num(st.Q, 0)} J</b></div><div class="m3-dim">${p.k === 'melt' || p.k === 'boil' ? 'Heat in, but no temperature rise: it goes into breaking molecules apart.' : 'Heat in → molecules jiggle faster → temperature rises.'}</div>`; },
      inset: { cap: 'Where heat went', draw(g, s) { panelBg(g, s, s); const pp = parts(st.Q), f = Math.round(Math.max(11, s * 0.095)), x0 = s * 0.08, bw = s * 0.84, bh = s * 0.13;
        [['🏃 faster', pp.warm, '#ffb347', 'temp goes up'], ['🔓 break free', pp.free, '#7fd8ff', 'temp stays put']].forEach(([t, e, c, sub], i) => { const y = s * 0.12 + i * s * 0.43;
          g.fillStyle = '#dfe4ff'; g.font = `700 ${f}px system-ui`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(t, x0, y); g.fillStyle = 'rgba(255,255,255,.08)'; M3D.rr(g, x0, y + f * 1.4, bw, bh, 5); g.fill();
          g.fillStyle = c; M3D.rr(g, x0, y + f * 1.4, Math.max(3, bw * e / Q5), bh, 5); g.fill(); g.font = `800 ${f}px system-ui`; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'right'; g.fillText(num(e, 0) + ' J', x0 + bw - 4, y + f * 1.4 + bh / 2);
          g.font = `600 ${Math.round(Math.max(9, s * 0.075))}px system-ui`; g.fillStyle = '#9aa6e8'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(sub, x0, y + f * 1.6 + bh); }); } },
      strip: { h: 74, draw(g, w, h) { panelBg(g, w, h); const x0 = 46, x1 = w - 12, y0 = h - 16, y1 = 10, X_ = Q => x0 + (x1 - x0) * Q / Q5, Y_ = c => y0 - (y0 - y1) * (c - T0C) / (110 - T0C);
        g.font = '600 10px system-ui'; g.textBaseline = 'middle'; g.textAlign = 'right'; g.fillStyle = '#9aa6e8'; [[0, '32 °F'], [100, '212 °F']].forEach(([c, t]) => { g.fillText(t, x0 - 4, Y_(c)); g.strokeStyle = 'rgba(160,170,230,.35)'; g.setLineDash([3, 4]); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, Y_(c)); g.lineTo(x1, Y_(c)); g.stroke(); g.setLineDash([]); });
        g.strokeStyle = 'rgba(160,170,230,.5)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 200; i++) { const Q = i / 200 * Q5, c = phase(Q).c; i ? g.lineTo(X_(Q), Y_(c)) : g.moveTo(X_(Q), Y_(c)); } g.stroke();
        g.strokeStyle = '#ffb347'; g.lineWidth = 3.5; g.beginPath(); const N = Math.max(2, Math.round(200 * st.Q / Q5)); for (let i = 0; i <= N; i++) { const Q = i / N * st.Q, c = phase(Q).c; i ? g.lineTo(X_(Q), Y_(c)) : g.moveTo(X_(Q), Y_(c)); } g.stroke();
        const c = phase(st.Q).c; g.fillStyle = '#fff'; g.beginPath(); g.arc(X_(st.Q), Y_(c), 5, 0, TAU); g.fill();
        g.font = '700 11px system-ui'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillStyle = '#7fd8ff'; g.fillText('melting', (X_(Q1) + X_(Q2)) / 2, Y_(0) - 3); g.fillStyle = '#ffd27a'; g.fillText('boiling (takes the most heat!)', (X_(Q3) + X_(Q4)) / 2, Y_(100) - 3);
        g.textBaseline = 'top'; g.fillStyle = '#9aa6e8'; g.font = '600 10px system-ui'; g.textAlign = 'left'; g.fillText('heat added →', x0, y0 + 3); g.textAlign = 'right'; g.fillText(num(Q5, 0) + ' J', x1, y0 + 3); } } };
    reset(); return v; }

  /* ---------- 🥶 Coldest cold: a ladder from a 96°F summer afternoon to absolute zero ---------- */
  const STOPS = [
    ['☀️', 'A 96°F summer afternoon', F2K(95.6), 'A hot mid-latitude summer afternoon, about 96 °F.'],
    ['🧥', 'A 36°F winter morning', F2K(36.1), 'A cold mid-latitude winter morning, about 36 °F.'],
    ['🧊', 'Ice melts', 273.15, 'Ice melts at 32 °F = 0 °C = 273.15 K.'],
    ['🍦', 'Home freezer', F2K(0), 'Food-safety experts say a freezer should be at 0 °F.'],
    ['🇦🇶', 'Vostok, Antarctica', C2K(-89.2), 'Coldest air ever measured by a thermometer on Earth: −89.2 °C (−128.6 °F), July 21, 1983.'],
    ['🛰️', 'Antarctic ice seen from space', C2K(-98), 'Satellite-measured snow-surface (“skin”) temperature, about −98 °C (−144 °F), in small hollows on the East Antarctic Plateau (2004–2016).'],
    ['🌑', 'The Moon at night', 140, 'About −208 °F (140 K) on a typical night near the equator, dropping to about −290 °F (95 K) just before sunrise; dark polar craters get below −410 °F (25 K).'],
    ['🧪', 'Liquid nitrogen boils', 77.355, 'Nitrogen, the main gas in air, turns liquid below 77 K (−321 °F).'],
    ['🌌', 'Deep space glow (CMB)', 2.725, 'The leftover glow of the Big Bang fills space at 2.725 K.'],
    ['🎀', 'Boomerang Nebula', 1, 'The coldest known natural place: about 1 K, colder than the Big Bang glow around it.'],
    ['🔬', 'NASA Cold Atom Lab', 1e-10, 'On the space station: first runs about 100 nanokelvin; later below 100 picokelvin for a tiny cloud of atoms.'],
    ['0️⃣', 'Absolute zero', 0, 'The coldest anything can ever be: 0 K = −459.67 °F. Even here, atoms keep a tiny quantum jiggle.']];
  const TJ = STOPS[0][2], Z0 = 0.08;
  function zero(K, ui, C) { const T = K.THREE, S = new T.Scene(), stars = K.stars(1400, 400, 155); S.add(stars); light(K, S); const R = K.rng(199);
    const st = { i: 0, k: TJ }, N = 5, SP = 1.45, NN = N * N * N, base = [];
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) base.push(new T.Vector3((x - 2) * SP, (y - 2) * SP, (z - 2) * SP));
    const ph = base.map(() => [R() * TAU, R() * TAU, R() * TAU, 0.8 + R() * 0.4]);
    const aI = new T.InstancedMesh(new T.SphereGeometry(0.34, 22, 16), new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.1 }), NN); S.add(aI);
    const lat = []; base.forEach((p, i) => { const x = Math.floor(i / 25), y = Math.floor(i / 5) % 5, z = i % 5; if (x < 4) lat.push([i, i + 25]); if (y < 4) lat.push([i, i + 5]); if (z < 4) lat.push([i, i + 1]); });
    const lp = new Float32Array(lat.length * 6), lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lp, 3)); const lines = new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x8fa6ff, transparent: true, opacity: 0.3 })); S.add(lines);
    const NF = NN * 14, fp = new Float32Array(NF * 3), fo = new Float32Array(NF * 3); for (let i = 0; i < NF; i++) { fo[i * 3] = gauss(R) * 0.16; fo[i * 3 + 1] = gauss(R) * 0.16; fo[i * 3 + 2] = gauss(R) * 0.16; }
    const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); const fuzz = new T.Points(fg, new T.PointsMaterial({ color: 0xb8e8ff, size: 0.09, map: K.dot ? K.dot : null, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); S.add(fuzz);
    const back = K.glow([[0, 'rgba(255,255,255,.55)'], [0.5, 'rgba(255,255,255,.15)'], [1, 'rgba(255,255,255,0)']], 26); back.position.z = -8; S.add(back);
    const m4 = new T.Matrix4(), qI = new T.Quaternion(), sc = new T.Vector3(1, 1, 1), P = base.map(p => p.clone()), col = new T.Color(); let sl = null;
    const kT = () => STOPS[st.i][2];
    function go(i, say) { i = clamp(Math.round(i), 0, STOPS.length - 1); st.i = i; if (sl && +sl.input.value !== i) sl.set(i); if (say !== false) SAY('heat', 'z' + i); }
    const AK = { mck: 0, jan: 1, melt: 2, freezer: 3, vostok: 4, sat: 5, moon: 6, ln2: 7, space: 8, boomerang: 9, lab: 10, zero: 11 };
    const amp = k => 0.3 * Math.sqrt(k / TJ + Z0 * Z0);
    window.__ht = Object.assign(window.__ht || {}, { zero: { st, STOPS, go, amp, kT } });
    const v = { scene: S, home: { th: 0.6, ph: 0.35, d: 18, tx: 0, ty: 0.9, tz: 0 }, lim: { dMin: 4, dMax: 60, phMin: -1.4, phMax: 1.45 }, cam: { fov: 45 },
      hint: 'Tap ⬇️ Colder to climb down to absolute zero',
      scale: ['The balls are atoms in a solid, held in a grid. Real atoms are about a millionth the width of a hair.', 'Jiggle size is exaggerated so you can see it; jiggle speed really scales with √temperature.', 'Below 5 K the glowing fuzz stands for quantum zero-point motion. Its size here is exaggerated, but it is real: atoms can never sit perfectly still.', 'The bottom ladder is evenly spaced, NOT to scale. The thermometer in the corner IS to scale: see how the last five stops squeeze into the bottom sliver.', 'Lab temperatures like the Cold Atom Lab are for tiny clouds of atoms, not a whole room.'],
      tools() { ui.btn('⬆️ Warmer', () => go(st.i - 1)); ui.btn('⬇️ Colder', () => go(st.i + 1));
        sl = ui.slider('Stop', 0, STOPS.length - 1, 1, st.i, i => { st.i = i; return STOPS[i][0] + ' ' + STOPS[i][1]; }, 'Pick a cold place');
        ui.btn('0️⃣ Absolute zero', () => go(11)); ui.btn('☀️ 96°F day', () => go(0)); },
      act(k) { if (k in AK) go(AK[k]); },
      enter() { st.k = TJ; go(0, false); },
      update(dt) { autoFit(C, v, 8.2); const tg = kT(), lk = Math.log(st.k + 1e-3), lt = Math.log(tg + 1e-3); st.k = Math.max(0, Math.exp(lerp(lk, lt, clamp(dt * 3, 0, 1))) - 1e-3); if (Math.abs(st.k - tg) < 1e-12 || Math.abs(lt - lk) < 1e-3) st.k = tg;
        const k = st.k, a = amp(k), t = performance.now() / 1000, spd = 3 + 9 * Math.sqrt(k / TJ); heatCol(tOfK(k), col);
        for (let i = 0; i < NN; i++) { const q = ph[i]; P[i].set(base[i].x + a * Math.sin(t * spd * q[3] + q[0]), base[i].y + a * Math.sin(t * spd * 1.1 * q[3] + q[1]), base[i].z + a * Math.sin(t * spd * 0.9 * q[3] + q[2])); m4.compose(P[i], qI, sc); aI.setMatrixAt(i, m4); aI.setColorAt(i, col); }
        aI.instanceMatrix.needsUpdate = true; aI.instanceColor.needsUpdate = true;
        lat.forEach(([i, j], n) => lp.set([P[i].x, P[i].y, P[i].z, P[j].x, P[j].y, P[j].z], n * 6)); lg.attributes.position.needsUpdate = true;
        const fz = clamp((5 - k) / 4, 0, 1); fuzz.material.opacity = fz * 0.75; fuzz.visible = fz > 0;
        if (fuzz.visible) for (let i = 0; i < NF; i++) { const b = P[(i / 14) | 0], w = 1 + 0.25 * Math.sin(t * 2 + i); fp[i * 3] = b.x + fo[i * 3] * w; fp[i * 3 + 1] = b.y + fo[i * 3 + 1] * w; fp[i * 3 + 2] = b.z + fo[i * 3 + 2] * w; } fg.attributes.position.needsUpdate = true;
        back.material.color.copy(col); back.material.opacity = 0.18 + 0.5 * clamp(tOfK(k) * 2, 0, 1); stars.traverse(o => { if (o.material) { o.material.transparent = true; o.material.opacity = 0.45 + 0.55 * (1 - clamp(k / TJ, 0, 1)); } }); },
      labels() { const k = kT(), L = [{ pos: new T.Vector3(0, 2 * SP + 0.6, 0), dy: -26, txt: `${STOPS[st.i][0]} ${STOPS[st.i][1]}`, cls: k > 250 ? 'y' : 'c', msg: STOPS[st.i][3] }];
        if (k < 5) L.push({ pos: new T.Vector3(2 * SP + 0.4, 0, 2 * SP), dy: 0, txt: '✨ quantum jiggle never stops', cls: 'dim', msg: 'Even at absolute zero, quantum physics says an atom can’t sit perfectly still in one exact spot. This leftover “zero-point motion” can never be removed.' });
        return L; },
      read() { const s = STOPS[st.i], k = s[2], j = Math.sqrt(k / TJ) * 100;
        return `<div class="m3-mod">🌡️ Heat · Coldest cold</div><div class="m3-big">${s[0]} ${s[1]}</div><div>🌡️ <b>${tri(k)}</b></div><div>Jiggle speed: <b>${j >= 1 ? num(j, 0) : j > 0 ? 'under 1' : '0'}%</b> of a 96°F summer afternoon${k === 0 ? ' (plus the quantum jiggle)' : ''}</div><div class="m3-dim">${s[3]}</div>`; },
      inset: { cap: 'Kelvin, to scale', draw(g, s) { panelBg(g, s, s); const x = s * 0.3, y0 = s * 0.92, y1 = s * 0.08, Y_ = k => y0 - (y0 - y1) * k / 320, k = kT();
        g.fillStyle = 'rgba(255,255,255,.1)'; M3D.rr(g, x - 7, y1, 14, y0 - y1, 7); g.fill(); g.fillStyle = heatCss(tOfK(k)); M3D.rr(g, x - 5, Y_(k) - 1, 10, Math.max(3, y0 - Y_(k) + 1), 5); g.fill();
        g.font = `700 ${Math.round(Math.max(9, s * 0.075))}px system-ui`; g.textBaseline = 'middle';
        [0, 100, 200, 300].forEach(t => { g.fillStyle = '#9aa6e8'; g.textAlign = 'right'; g.fillText(t + ' K', x - 11, Y_(t)); });
        g.font = `${Math.round(Math.max(11, s * 0.1))}px system-ui`; const shown = [0, 3, 4, 6, 7, 8]; let lastY = -99; STOPS.forEach((st_, i) => { const yy = Y_(st_[2]); g.fillStyle = i === st.i ? '#fff' : 'rgba(200,210,255,.55)'; g.fillRect(x + 8, yy - 0.75, i === st.i ? 18 : 10, 1.5); });
        shown.forEach(i => { const yy = Y_(STOPS[i][2]); if (Math.abs(yy - lastY) < s * 0.07 && i !== 8) return; lastY = yy; g.fillStyle = i === st.i ? '#fff' : '#cfd6ff'; g.textAlign = 'left'; g.fillText(STOPS[i][0] + (i === 8 ? ' +3' : ''), x + 30, i === 8 ? yy - s * 0.04 : yy); }); } },
      strip: { h: 62, draw(g, w, h) { panelBg(g, w, h); const n = STOPS.length, x0 = 22, x1 = w - 22, X_ = i => x0 + (x1 - x0) * i / (n - 1), y = 24;
        g.strokeStyle = '#3a4590'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.textAlign = 'center';
        STOPS.forEach((s, i) => { const x = X_(i), on = i === st.i; g.fillStyle = on ? heatCss(tOfK(s[2])) : '#5a67b8'; g.beginPath(); g.arc(x, y, on ? 9 : 5, 0, TAU); g.fill(); g.font = `${on ? 18 : 13}px system-ui`; g.textBaseline = 'middle'; g.fillText(s[0], x, y + (on ? 0 : 0)); });
        g.font = '700 11px system-ui'; g.textBaseline = 'top'; g.fillStyle = '#fff'; const s = STOPS[st.i], tx = clamp(X_(st.i), x0 + 80, x1 - 80); g.fillText(`${s[1]}: ${fmtK(s[2])} K`, tx, y + 14);
        g.fillStyle = '#9aa6e8'; g.font = '600 10px system-ui'; g.textAlign = 'left'; g.fillText('warmer', x0 - 12, 2); g.textAlign = 'right'; g.fillText('colder · evenly spaced, not to scale', x1 + 12, 2); } } };
    return v; }

  const V = { dance: ['🕺 Hot & cold', 'Hot vs cold molecules'], thermo: ['🛁 Heat vs temp', 'Temperature vs heat'], cool: ['🍕 Cooling', 'Why blowing cools pizza'], ice: ['🧊 Melting', 'Melting and boiling ice'], zero: ['🥶 Coldest cold', 'Down to absolute zero'] }, MK = { dance, thermo, cool, ice: melt, zero };
  window.M3DHeat = { KB, MN2, MPH, K2C, K2F, F2K, C2K, vMean, tri, fmtK, heatOf, phase, parts, STOPS, Q: [Q1, Q2, Q3, Q4, Q5], WAT, SPARK_KG, SPARK_F };
  SCENES.heat = () => M3D.module({ key: 'heat', title: '🌡️ Heat', order: Object.keys(V), views: Object.fromEntries(Object.keys(V).map(k => [k, { b: V[k][0], name: V[k][1], make: MK[k] }])) });
})();
