/* v17 module 16 "🌊 Water" (m3d-core.js shell). Views: lake (fish in winter; density max at ~4 °C),
   pipe (water expands ~9% as it freezes and cracks a sealed pipe), curve (ice→water→steam heating
   curve; same latent heats as Heat / M3DHeat.phase), cycle (sun-driven water cycle), and skin
   (surface tension: a paperclip floats until you add soap). Text lives in water-notes.js
   (M3DNotes.water3d + M3DSay.TEXT.water3d / M3D_EVE.mods.water3d). Test hook: window.__wa. */
(function () {
  const SAY = (m, k) => { try { return !!(window.M3DSay && M3DSay.cue && M3DSay.cue(m, k)); } catch (e) { return false; } };
  'use strict';
  const { clamp } = M3D, TAU = Math.PI * 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const MI = '−';
  const num = (x, d = 0) => { const r = Math.round(Math.abs(x) * 10 ** d) / 10 ** d; const s = r.toLocaleString('en-US', { maximumFractionDigits: d }); return (x < 0 && r !== 0 ? MI : '') + s; };
  const F2C = f => (f - 32) / 1.8, C2F = c => c * 1.8 + 32;
  const fmtF = f => num(f, Math.abs(f - Math.round(f)) < 0.05 ? 0 : 1);
  const fmtC = c => num(c, Math.abs(c - Math.round(c)) < 0.05 ? 0 : 1);
  const pair = f => `${fmtF(f)} °F · ${fmtC(F2C(f))} °C`;

  const T4C = 3.98, T4F = C2F(T4C); // 39.164 °F — temperature of max density of air-free fresh water
  const RHO_ICE = 0.917, RHO_W = 1.000, EXPAND = 1 / RHO_ICE - 1; // ~0.0905, "about 9%"
  const L_F = 333.6, L_V = 2257; // J/g, same NIST-style values as the Heat module
  const C_ICE = 2.09, C_LIQ = 4.18, C_STM = 2.01, T0C = -160 / 9;
  const Q1 = C_ICE * -T0C, Q2 = Q1 + L_F, Q3 = Q2 + C_LIQ * 100, Q4 = Q3 + L_V, Q5 = Q4 + C_STM * 10;
  function phase(Q) { if (Q < Q1) return { c: T0C + Q / C_ICE, liq: 0, gas: 0, k: 'ice' }; if (Q < Q2) return { c: 0, liq: (Q - Q1) / L_F, gas: 0, k: 'melt' };
    if (Q < Q3) return { c: (Q - Q2) / C_LIQ, liq: 1, gas: 0, k: 'water' }; if (Q < Q4) return { c: 100, liq: 1, gas: (Q - Q3) / L_V, k: 'boil' }; return { c: 100 + (Q - Q4) / C_STM, liq: 1, gas: 1, k: 'steam' }; }
  const parts = Q => ({ warm: Math.min(Q, Q1) + clamp(Q - Q2, 0, Q3 - Q2) + Math.max(0, Q - Q4), free: clamp(Q - Q1, 0, L_F) + clamp(Q - Q3, 0, L_V) });
  const SIG = 72.8; // mN/m, surface tension of clean water at 20 °C (68 °F)

  function fitD(C, r, fov = 45) { const f = C.free, H = f.h || 600, fw = (f.w - f.right) || 800, fh = (f.h - f.bottom - f.strip) || 600; return r / (Math.tan(fov / 2 * Math.PI / 180) * Math.min(fw, fh) / H) * 1.02; }
  function autoFit(C, v, r) { const f = C.free; if (!f || !f.h) return; const key = [f.w, f.h, f.right, f.bottom, f.strip].map(Math.round).join(); if (v._fk === key) return; v._fk = key; const d = fitD(C, r, (v.cam && v.cam.fov) || 45); v.home.d = d; C.goal.d = d; }
  function light(K, S, sky = 0x8ec8ff) { const T = K.THREE; S.add(new T.HemisphereLight(sky, 0x3a4a30, 0.85)); const d = new T.DirectionalLight(0xfff4d6, 2.1); d.position.set(6, 10, 4); S.add(d); const fill = new T.DirectionalLight(0x88aacc, 0.45); fill.position.set(-6, 2, -4); S.add(fill); }
  const panelBg = (g, w, h) => { g.fillStyle = 'rgba(8,12,40,.92)'; M3D.rr(g, 0, 0, w, h, 12); g.fill(); };
  function setSky(S, T, hex) { S.background = new T.Color(hex); if (S.fog) S.fog.color.set(hex); }

  /* ---------- lake temperature model (a deep freshwater lake; ice thickness is an estimate) ---------- */
  function lakeState(airF) {
    const ice = airF < 32 ? clamp((32 - airF) / 50, 0.08, 1) : 0;
    let surfaceF, bottomF, mixed;
    if (airF <= 32) { surfaceF = 32; bottomF = T4F; mixed = false; }
    else if (airF <= T4F) { surfaceF = airF; bottomF = airF; mixed = true; }
    else { surfaceF = airF; bottomF = T4F + 0.2 * (airF - T4F); mixed = false; }
    return { airF, ice, surfaceF, bottomF, mixed, frozen: ice > 0 };
  }
  function lakeT(st, y01) {
    if (st.frozen) return lerp(st.bottomF, st.surfaceF, y01 * y01);
    if (st.mixed) return st.surfaceF;
    return lerp(st.bottomF, st.surfaceF, sm(clamp((y01 - 0.35) / 0.45, 0, 1)));
  }

  function lake(K, ui, C) {
    const T = K.THREE, S = new T.Scene(); S.fog = new T.Fog(0x7eb7e8, 28, 90); light(K, S); setSky(S, T, 0x7eb7e8);
    const W = 16, D = 9, HW = 5.2, BED = 0.8;
    const ground = new T.Mesh(new T.BoxGeometry(W + 6, 1.2, D + 0.8), new T.MeshStandardMaterial({ color: 0x4a3a28, roughness: 0.95 }));
    ground.position.set(0, -0.6, D / 2 + 0.4); S.add(ground);
    const bankM = new T.MeshStandardMaterial({ color: 0x3d6b34, roughness: 0.9 });
    const back = new T.Mesh(new T.BoxGeometry(W + 2, 4, 1.2), bankM); back.position.set(0, 1.4, D + 0.2); S.add(back);
    const left = new T.Mesh(new T.BoxGeometry(1.4, 3.2, D + 1), bankM); left.position.set(-W / 2 - 0.5, 1, D / 2); S.add(left);
    const right = new T.Mesh(new T.BoxGeometry(1.4, 3.2, D + 1), bankM); right.position.set(W / 2 + 0.5, 1, D / 2); S.add(right);
    const bed = new T.Mesh(new T.BoxGeometry(W - 0.2, BED, D - 0.4), new T.MeshStandardMaterial({ color: 0x6b5340, roughness: 1 }));
    bed.position.set(0, BED / 2, D / 2); S.add(bed);
    const water = new T.Mesh(new T.BoxGeometry(W - 0.4, HW, D - 0.6), new T.MeshStandardMaterial({ color: 0x2a7cbc, roughness: 0.25, metalness: 0.05, transparent: true, opacity: 0.72, depthWrite: false }));
    water.position.set(0, BED + HW / 2, D / 2 + 0.05); S.add(water);
    const ice = new T.Mesh(new T.BoxGeometry(W - 0.3, 1, D - 0.4), new T.MeshStandardMaterial({ color: 0xd8efff, roughness: 0.2, metalness: 0.15, transparent: true, opacity: 0.82 }));
    S.add(ice);
    const stnG = new T.SphereGeometry(1, 10, 8);
    for (let i = 0; i < 8; i++) { const s = new T.Mesh(stnG, new T.MeshStandardMaterial({ color: 0x6a6570, roughness: 0.9 })); const r = 0.15 + (i % 4) * 0.08; s.scale.set(r * 1.4, r * 0.7, r); s.position.set(-6 + i * 1.7, BED + r * 0.4, 1.5 + (i % 3) * 1.8); S.add(s); }
    const fishes = [];
    function makeFish(col, scale, seed) {
      const g = new T.Group();
      const body = new T.Mesh(new T.SphereGeometry(1, 16, 12), new T.MeshStandardMaterial({ color: col, roughness: 0.45 }));
      body.scale.set(1.15, 0.55, 0.4); g.add(body);
      const tail = new T.Mesh(new T.ConeGeometry(0.35, 0.7, 8), new T.MeshStandardMaterial({ color: col, roughness: 0.45 }));
      tail.rotation.z = Math.PI / 2; tail.position.x = -1.05; tail.scale.set(0.7, 1, 0.25); g.add(tail);
      const eye = new T.Mesh(new T.SphereGeometry(0.08, 8, 8), new T.MeshStandardMaterial({ color: 0x111111 }));
      eye.position.set(0.7, 0.15, 0.28); g.add(eye);
      g.scale.setScalar(scale); S.add(g);
      return { g, seed, tail, z: 0.7 + (seed % 5) * 0.45, amp: 0.6 + (seed % 3) * 0.25, spd: 0.55 + (seed % 4) * 0.15 };
    }
    const pal = [0xff8a3d, 0xffd23f, 0x4fc3f7, 0xff6b8a, 0xb8e986];
    for (let i = 0; i < 5; i++) fishes.push(makeFish(pal[i], 0.62 + (i % 3) * 0.1, 11 + i * 17));

    const st = { airF: 28, t: 0 }; let sl = null;
    function setAir(f, k) { if (sl) sl.set(f); else st.airF = f; if (k) SAY('water3d', k); }
    window.__wa = Object.assign(window.__wa || {}, { lake: { st, setAir, state: () => lakeState(st.airF), at: y => lakeT(lakeState(st.airF), y), T4F, T4C, RHO_ICE, EXPAND } });

    const v = { scene: S, home: { th: Math.PI, ph: 0.18, d: 20, tx: 0, ty: 3.0, tz: 2.5 }, lim: { dMin: 8, dMax: 60, phMin: -0.15, phMax: 1.2 }, cam: { fov: 42 },
      hint: 'Slide the air colder · watch ice form on top and the fish stay down below',
      scale: ['This is a cut-through of a deep freshwater lake, not a real place. Shallow ponds can freeze all the way down; deep lakes usually do not.',
        'Ice thickness is an estimate: colder air makes thicker ice. Real ice also depends on time, snow cover and wind.',
        'The bottom stays near 39.2 °F (4 °C) in winter because water is densest there. That number is real.',
        'Fish are not to scale, and they stand in for many kinds of lake life.',
        'Density of ice is about 0.917 g/cm³ versus about 1.000 g/cm³ for liquid water at 4 °C, so ice floats.'],
      tools() { sl = ui.slider('Air', -20, 90, 1, st.airF, val => { st.airF = val; return pair(val); }, 'Air temperature in °F');
        ui.btn('❄️ Cold snap', () => setAir(18, 'winter')); ui.btn('🧊 Just freezing', () => setAir(28, 'ice')); ui.btn('☀️ Summer', () => setAir(86, 'summer')); },
      act(k) { if (k === 'winter') setAir(18, k); if (k === 'ice') setAir(28, k); if (k === 'summer') setAir(86, k); if (k === 'freeze') setAir(-10, k); },
      enter() { setAir(28); },
      update(dt) { autoFit(C, v, 10.5); st.t += dt; const L = lakeState(st.airF), iceH = L.ice * 0.95;
        ice.visible = L.ice > 0;
        if (ice.visible) { ice.scale.set(1, Math.max(0.08, iceH), 1); ice.position.set(0, BED + HW + iceH / 2, D / 2); ice.material.opacity = 0.7 + 0.2 * L.ice; }
        const mid = L.mixed ? L.surfaceF : (L.surfaceF + L.bottomF) / 2, tt = clamp((mid - 32) / 55, 0, 1);
        water.material.color.setRGB(lerp(0.10, 0.15, tt), lerp(0.38, 0.62, tt), lerp(0.72, 0.62, tt));
        setSky(S, T, L.frozen ? (st.airF < 10 ? 0x6a7a98 : 0x8aa0b8) : (st.airF > 70 ? 0x6ec6ff : 0x8eb8d8));
        const yTop = BED + HW - (L.ice > 0 ? iceH + 0.3 : 0.2), yBot = BED + 0.5;
        const yHi = L.frozen ? lerp(yBot, yTop, 0.45) : yTop - 0.3;
        fishes.forEach((f, i) => { const t = st.t * f.spd + f.seed, x = Math.sin(t * 0.35) * 5.5 * f.amp;
          const y = lerp(yBot, yHi, 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.27 + i)));
          f.g.position.set(x, y, f.z + Math.sin(t * 0.2) * 1.2);
          f.g.rotation.y = Math.cos(t * 0.35) >= 0 ? 0 : Math.PI; f.tail.rotation.y = 0.5 * Math.sin(st.t * 8 + i); }); },
      labels() { const L = lakeState(st.airF), out = [
          { pos: new T.Vector3(0, BED + HW + (L.ice > 0 ? L.ice * 0.95 + 0.6 : 1.2), 0.2), dy: 0, txt: `☁️ air ${pair(st.airF)}`, cls: st.airF <= 32 ? 'c' : 'y', msg: `The air above the lake is ${pair(st.airF)}. When it drops below 32 °F, the surface can freeze.` }];
        if (L.ice > 0) out.push({ pos: new T.Vector3(5.2, BED + HW + L.ice * 0.4, 0.2), dy: 8, txt: '🧊 ice floats · 0.917 g/cm³', cls: 'c', msg: 'Ice is about 9% lighter than liquid water, so it floats. That ice is a blanket: it slows the heat leaving the lake.' });
        out.push({ pos: new T.Vector3(-5.5, BED + HW - 0.35, 0.2), dy: 8, txt: `top water ${pair(L.surfaceF)}`, cls: 'c', msg: L.frozen ? 'Just under the ice, water sits at 32 °F (0 °C). It is a little lighter than the 39.2 °F water at the bottom.' : 'The top of the lake tracks the air more closely than the deep water does.' });
        out.push({ pos: new T.Vector3(0, BED + 0.7, 0.2), dy: 16, txt: L.frozen ? `🐟 bottom ${pair(L.bottomF)} · densest` : `bottom ${pair(L.bottomF)}`, cls: L.frozen ? 'y' : 'c', msg: L.frozen ? 'Fresh water is densest at about 39.2 °F (4 °C), so that water sinks and stays at the bottom. The fish swim here in liquid water.' : 'In summer the deep water stays cooler than the sun-warmed surface.' });
        return out; },
      read() { const L = lakeState(st.airF), big = L.frozen ? 'Ice on top, liquid water below' : L.mixed ? 'The lake is mixing' : 'Warm top, cooler bottom';
        return `<div class="m3-mod">🌊 Water · Fish in winter</div><div class="m3-big">${big}</div><div>Air: <b>${pair(st.airF)}</b></div><div>Top of the water: <b>${pair(L.surfaceF)}</b> · bottom: <b>${pair(L.bottomF)}</b></div><div class="m3-dim">${L.frozen ? 'Water is densest at 39.2 °F (4 °C), so the bottom stays liquid. Ice floats and acts like a blanket.' : L.mixed ? 'Between 32 and 39 °F the lake is close to the same temperature from top to bottom.' : 'In summer the sun warms the surface. The deep water stays cooler.'}</div>`; },
      inset: { cap: 'Density peak', draw(g, s) { panelBg(g, s, s);
        const x0 = s * 0.14, x1 = s * 0.92, y0 = s * 0.78, y1 = s * 0.18, cmin = -2, cmax = 30;
        const dens = c => { const d = c - T4C; return 1 - 8e-6 * d * d; };
        const X = c => x0 + (x1 - x0) * (c - cmin) / (cmax - cmin), Y = d => y0 - (y0 - y1) * (d - 0.9978) / (1 - 0.9978);
        g.strokeStyle = '#3a4590'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.stroke();
        g.strokeStyle = '#7fd8ff'; g.lineWidth = 3; g.beginPath();
        for (let i = 0; i <= 40; i++) { const c = cmin + (cmax - cmin) * i / 40, x = X(c), y = Y(dens(c)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(X(T4C), Y(1), 5, 0, TAU); g.fill();
        g.fillStyle = '#fff'; g.font = `700 ${Math.round(s * 0.08)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText('densest', X(T4C), Y(1) - 6);
        g.fillStyle = '#9aa6e8'; g.font = `600 ${Math.round(s * 0.068)}px system-ui`; g.textBaseline = 'top';
        g.fillText('32°F', X(0), y0 + 4); g.fillText('39°F', X(T4C), y0 + 4); g.fillText('86°F', X(30), y0 + 4);
        g.textAlign = 'left'; g.fillStyle = '#9aa6e8'; g.fillText('zoomed in', x0 - 2, 6); } },
      strip: { h: 58, draw(g, w, h) { panelBg(g, w, h); const L = lakeState(st.airF), x0 = 90, x1 = w - 16, y0 = 10, y1 = h - 16;
        const X = f => x0 + (x1 - x0) * clamp((f - 20) / (90 - 20), 0, 1), Y = frac => y0 + (y1 - y0) * (1 - frac);
        g.font = '600 10px system-ui'; g.fillStyle = '#9aa6e8'; g.textAlign = 'right'; g.textBaseline = 'middle';
        g.fillText('surface', x0 - 6, y0 + 4); g.fillText('bottom', x0 - 6, y1);
        g.strokeStyle = '#3a4590'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y1); g.stroke();
        [32, T4F, 86].forEach(f => { const x = X(f); g.strokeStyle = 'rgba(160,170,230,.35)'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); g.setLineDash([]); g.fillStyle = '#9aa6e8'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(fmtF(f) + '°', x, y1 + 1); });
        g.strokeStyle = '#7fd8ff'; g.lineWidth = 3; g.beginPath();
        for (let i = 0; i <= 20; i++) { const fr = i / 20, x = X(lakeT(L, fr)), y = Y(fr); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        if (L.ice > 0) { g.fillStyle = 'rgba(200,230,255,.45)'; g.fillRect(x0, y0, x1 - x0, 8); g.fillStyle = '#dfefff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '700 10px system-ui'; g.fillText('ice', x0 + 6, y0 + 4); } } } };
    return v; }

  /* ---------- 💥 Burst pipe: sealed pipe, ~9% expansion on freezing ---------- */
  function pipe(K, ui, C) {
    const T = K.THREE, S = new T.Scene(); S.fog = new T.Fog(0x1a2040, 20, 70); light(K, S, 0x8899bb); setSky(S, T, 0x1e2548);
    const bench = new T.Mesh(new T.BoxGeometry(12, 0.5, 6), new T.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.8 }));
    bench.position.y = -1.05; S.add(bench);
    const pipeLen = 7, pipeR = 0.85, thick = 0.12;
    const metal = new T.MeshStandardMaterial({ color: 0x8a9098, metalness: 0.75, roughness: 0.35 });
    const metalSee = new T.MeshStandardMaterial({ color: 0x8a9098, metalness: 0.7, roughness: 0.35, transparent: true, opacity: 0.38, depthWrite: false, side: T.DoubleSide });
    const outer = new T.Mesh(new T.CylinderGeometry(pipeR, pipeR, pipeLen, 48, 1, true), metalSee);
    outer.rotation.z = Math.PI / 2; S.add(outer);
    const capG = new T.CircleGeometry(pipeR, 48);
    const cap1 = new T.Mesh(capG, metal); cap1.rotation.y = Math.PI / 2; cap1.position.x = pipeLen / 2; S.add(cap1);
    const cap2 = new T.Mesh(capG, metal); cap2.rotation.y = -Math.PI / 2; cap2.position.x = -pipeLen / 2; S.add(cap2);
    const inner = new T.Mesh(new T.CylinderGeometry(pipeR - thick, pipeR - thick, pipeLen - 0.08, 40), new T.MeshStandardMaterial({ color: 0x3a8fd0, roughness: 0.3, transparent: true, opacity: 0.85 }));
    inner.rotation.z = Math.PI / 2; S.add(inner);
    const crack = new T.Mesh(new T.BoxGeometry(0.12, 2.1, 0.12), new T.MeshStandardMaterial({ color: 0x140a06, emissive: 0xff6a22, emissiveIntensity: 0.6, roughness: 0.8 }));
    crack.position.set(0.8, 0, pipeR + 0.02); crack.visible = false; S.add(crack);
    const drips = [];
    for (let i = 0; i < 8; i++) { const d = new T.Mesh(new T.SphereGeometry(0.07, 8, 8), new T.MeshStandardMaterial({ color: 0x6ec4ff, transparent: true, opacity: 0.85 })); d.visible = false; S.add(d); drips.push(d); }
    const frost = new T.Mesh(new T.CylinderGeometry(pipeR + 0.04, pipeR + 0.04, pipeLen * 0.98, 32, 1, true), new T.MeshStandardMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0, roughness: 0.9 }));
    frost.rotation.z = Math.PI / 2; S.add(frost);

    const st = { T: 50, dir: 0, frac: 0, cracked: false, t: 0 }, CRACK_AT = 0.45; // ~4% volume — an estimate of when a pipe gives way
    let bF = null, bW = null;
    function setDir(d) { st.dir = st.dir === d ? 0 : d; if (bF) { ui.toggle(bF, st.dir < 0); ui.toggle(bW, st.dir > 0); } }
    function reset() { st.T = 50; st.frac = 0; st.cracked = false; st.dir = 0; crack.visible = false; if (bF) { ui.toggle(bF, false); ui.toggle(bW, false); } }
    const vol = () => 1 + EXPAND * st.frac;
    window.__wa = Object.assign(window.__wa || {}, { pipe: { st, setDir, reset, vol, EXPAND, CRACK_AT, RHO_ICE } });

    const v = { scene: S, home: { th: 0.45, ph: 0.28, d: 12, tx: 0, ty: 0.2, tz: 0 }, lim: { dMin: 4, dMax: 40, phMin: -0.2, phMax: 1.3 }, cam: { fov: 45 },
      hint: 'Tap ❄️ Freeze · water grows about 9% and the pipe cracks',
      scale: ['A real metal pipe is much stronger than this demo; it still cannot hold a full 9% squeeze.',
        'The pipe cracks once the ice has grown about 4% in volume (an estimate). Real burst timing depends on the pipe, how full it is, and how fast it freezes.',
        'Water in a closed pipe is under pressure, which can lower the freezing point a little. We skip that here.',
        'The 9% figure compares ice at 0 °C (about 0.917 g/cm³) with liquid water at about 1.000 g/cm³.',
        'The ice inside is drawn a little fatter than 9% so you can see it grow. The number on the readout is the real 9%.'],
      tools() { bF = ui.btn('❄️ Freeze', () => { setDir(-1); SAY('water3d', 'freeze'); }); bW = ui.btn('🔥 Thaw', () => { setDir(1); SAY('water3d', 'thaw'); });
        ui.toggle(bF, st.dir < 0); ui.toggle(bW, st.dir > 0); ui.btn('↺ Reset', reset); },
      act(k) { if (k === 'freeze') setDir(-1); if (k === 'thaw') setDir(1); if (k === 'reset') reset();
        if (k === 'crack') { st.T = 32; st.frac = 0.55; if (!st.cracked) { st.cracked = true; ui.toast('💥 Crack! The ice needs about 9% more room than the water did.'); } } },
      enter() { reset(); },
      update(dt) { autoFit(C, v, 5.5); st.t += dt;
        if (st.dir < 0) { if (st.T > 32) st.T = Math.max(32, st.T - 18 * dt); else if (st.frac < 1) { st.frac = clamp(st.frac + 0.22 * dt, 0, 1); st.T = 32; } else st.T = Math.max(-20, st.T - 12 * dt); }
        else if (st.dir > 0) { if (st.T < 32 && st.frac >= 1) st.T = Math.min(32, st.T + 12 * dt); else if (st.frac > 0) { st.frac = clamp(st.frac - 0.22 * dt, 0, 1); st.T = 32; } else { st.T = Math.min(70, st.T + 18 * dt); if (st.T >= 50) setDir(0); } if (st.frac < CRACK_AT * 0.5) st.cracked = false; }
        if (!st.cracked && st.frac >= CRACK_AT) { st.cracked = true; crack.visible = true; ui.toast('💥 Crack! Ice takes about 9% more space than water, and the pipe has nowhere to go.'); }
        crack.visible = st.cracked; if (st.cracked) crack.material.emissiveIntensity = 0.4 + 0.3 * Math.sin(st.t * 6);
        const swell = 1 + 0.12 * st.frac; inner.scale.set(swell, 1, swell); // visual exaggeration; readout uses the real 9%
        if (st.cracked) outer.scale.set(1.02, 1, 1.04); else outer.scale.set(1, 1, 1);
        inner.material.color.lerpColors(new T.Color(0x2a7cbc), new T.Color(0xcfe9ff), st.frac);
        frost.material.opacity = clamp((32 - st.T) / 40, 0, 0.55) + 0.25 * st.frac;
        drips.forEach((d, i) => { const on = st.cracked && st.frac > 0.2; d.visible = on;
          if (on) { const u = (st.t * 1.4 + i * 0.35) % 1.8; d.position.set(0.8 + (i % 3) * 0.05, -pipeR - u * 1.6, pipeR * 0.2); d.material.opacity = 0.85 * (1 - u / 1.8); } }); },
      labels() { const L = [];
        L.push({ pos: new T.Vector3(0, 1.4, 0), dy: 0, txt: st.frac > 0 && st.frac < 1 ? '🧊 freezing · stuck at 32 °F' : pair(st.T), cls: st.T <= 32 ? 'c' : 'y', msg: st.frac > 0 && st.frac < 1 ? 'While water freezes, the temperature stays at 32 °F. The volume is jumping up.' : `The water in the pipe is at ${pair(st.T)}.` });
        L.push({ pos: new T.Vector3(0, -0.2, 1.1), dy: 20, txt: `volume ${num(vol() * 100, 1)}%`, cls: st.cracked ? 'o' : 'y', msg: `Ice takes about 9% more room than the same water. Right now the ice wants ${num(vol() * 100, 1)}% of the liquid volume.` });
        if (st.cracked) L.push({ pos: new T.Vector3(0.8, 0.9, 0.9), dy: 0, txt: '💥 crack!', cls: 'o', msg: 'The pipe is sealed, so the growing ice has nowhere to go and the pipe splits.' });
        return L; },
      read() { const vpct = num(vol() * 100, 1), mid = st.frac > 0 && st.frac < 1, big = st.cracked ? 'The pipe burst!' : mid ? 'Freezing — volume is climbing' : st.T <= 32 && st.frac >= 1 ? 'Frozen solid' : 'Liquid water in a sealed pipe';
        return `<div class="m3-mod">🌊 Water · Burst pipe</div><div class="m3-big">${big}</div><div>Water: <b>${mid ? '32.0 °F · 0 °C (freezing)' : pair(st.T)}</b>${st.frac > 0 ? ` · ${num(st.frac * 100, 0)}% ice` : ''}</div><div>Volume vs liquid: <b>${vpct}%</b> (ice wants about 109%)</div><div class="m3-dim">Ice is about 0.917 g/cm³; liquid water is about 1.000. That 9% extra space is what bursts pipes.</div>`; },
      inset: { cap: 'Volume', draw(g, s) { panelBg(g, s, s); const x0 = s * 0.14, bw = s * 0.72, y = s * 0.42, bh = s * 0.16;
        g.fillStyle = '#dfe4ff'; g.font = `700 ${Math.round(s * 0.09)}px system-ui`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('space the ice wants', x0, s * 0.12);
        g.fillStyle = 'rgba(255,255,255,.08)'; M3D.rr(g, x0, y, bw, bh, 6); g.fill();
        const pct = vol(); g.fillStyle = st.cracked ? '#ff8a3d' : '#7fd8ff'; M3D.rr(g, x0, y, Math.max(4, bw * clamp((pct - 1) / EXPAND, 0, 1)), bh, 6); g.fill();
        g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + bw, y - 4); g.lineTo(x0 + bw, y + bh + 4); g.stroke();
        g.fillStyle = '#ffd23f'; g.font = `700 ${Math.round(s * 0.08)}px system-ui`; g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText('109%', x0 + bw, y - 6);
        g.fillStyle = '#fff'; g.font = `800 ${Math.round(s * 0.12)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num(pct * 100, 1) + '%', x0 + bw / 2, y + bh / 2);
        g.fillStyle = '#9aa6e8'; g.font = `600 ${Math.round(s * 0.075)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(st.cracked ? 'too tight — crack!' : 'liquid = 100%', s / 2, y + bh + 10); } },
      strip: { h: 52, draw(g, w, h) { panelBg(g, w, h); const x0 = 16, x1 = w - 16, y = 22, X = t => x0 + (x1 - x0) * t;
        g.strokeStyle = '#3a4590'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
        let p; if (st.T > 32) p = (50 - st.T) / 18 * 0.28; else if (st.frac < 1) p = 0.28 + st.frac * 0.5; else p = 0.78 + (32 - st.T) / 52 * 0.22;
        g.fillStyle = '#7fd8ff'; g.beginPath(); g.arc(X(clamp(p, 0, 1)), y, 7, 0, TAU); g.fill();
        g.font = '600 10px system-ui'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = '#9aa6e8'; g.fillText('cool down', X(0.14), y + 10);
        g.fillStyle = '#ffd27a'; g.fillText('freeze · volume jumps', X(0.53), y + 10);
        g.fillStyle = '#9aa6e8'; g.textAlign = 'left'; g.fillText(pair(st.T <= 32 && st.frac < 1 ? 32 : st.T), x0, 4); } } };
    return v; }

  /* ---------- ♨️ Ice → water → steam: same latent heats as Heat, long boiling flat ---------- */
  function curve(K, ui, C) {
    const T = K.THREE, S = new T.Scene(); S.fog = new T.Fog(0x151a38, 20, 80); light(K, S, 0x8899cc); setSky(S, T, 0x171c3a);
    const stove = new T.Mesh(new T.BoxGeometry(5.2, 0.45, 5.2), new T.MeshStandardMaterial({ color: 0x333845, metalness: 0.6, roughness: 0.4 }));
    stove.position.y = -0.15; S.add(stove);
    const beaker = new T.Mesh(new T.CylinderGeometry(1.7, 1.55, 3.4, 48, 1, true), new T.MeshStandardMaterial({ color: 0xa8c8e8, transparent: true, opacity: 0.18, roughness: 0.1, metalness: 0.2, side: T.DoubleSide, depthWrite: false }));
    beaker.position.y = 1.7; S.add(beaker);
    const lip = new T.Mesh(new T.TorusGeometry(1.72, 0.08, 8, 32), new T.MeshStandardMaterial({ color: 0xcfd8e8, metalness: 0.3, roughness: 0.3 }));
    lip.rotation.x = Math.PI / 2; lip.position.y = 3.4; S.add(lip);
    const water = new T.Mesh(new T.CylinderGeometry(1.5, 1.4, 1, 40), new T.MeshStandardMaterial({ color: 0x3a9ee0, transparent: true, opacity: 0.7, roughness: 0.25 }));
    S.add(water);
    const cubes = [];
    for (let i = 0; i < 6; i++) { const c = new T.Mesh(new T.BoxGeometry(0.7, 0.7, 0.7), new T.MeshStandardMaterial({ color: 0xdcefff, transparent: true, opacity: 0.85, roughness: 0.2 })); S.add(c); cubes.push(c); }
    const bubbles = [];
    for (let i = 0; i < 18; i++) { const b = new T.Mesh(new T.SphereGeometry(0.08, 8, 8), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); b.visible = false; S.add(b); bubbles.push({ m: b, p: i * 0.37 }); }
    const steam = [];
    for (let i = 0; i < 12; i++) { const s = K.glow([[0, 'rgba(220,230,255,.7)'], [1, 'rgba(200,220,255,0)']], 1.4, false); s.visible = false; S.add(s); steam.push(s); }
    const heatG = K.glow([[0, 'rgba(255,170,60,.95)'], [0.5, 'rgba(255,90,30,.3)'], [1, 'rgba(255,60,20,0)']], 5);
    heatG.position.y = -0.2; S.add(heatG);
    const thermo = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 3.2, 12), new T.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.3 }));
    thermo.position.set(2.5, 1.8, 0.8); S.add(thermo);
    const bulb = new T.Mesh(new T.SphereGeometry(0.2, 12, 10), new T.MeshStandardMaterial({ color: 0xff3a3a, roughness: 0.4 }));
    bulb.position.set(2.5, 0.2, 0.8); S.add(bulb);
    const merc = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 2.6, 8), new T.MeshStandardMaterial({ color: 0xff3a3a, roughness: 0.4 }));
    merc.position.set(2.5, 1.5, 0.8); S.add(merc);

    const st = { Q: 0, P: 80, dir: 0, t: 0, last: 'ice' }; let bH, bC;
    function setDir(d) { st.dir = st.dir === d ? 0 : d; if (bH) { ui.toggle(bH, st.dir === 1); ui.toggle(bC, st.dir === -1); } }
    function reset() { st.Q = 0; st.last = 'ice'; setDir(0); }
    function jump(Q) { st.Q = clamp(Q, 0, Q5); }
    window.__wa = Object.assign(window.__wa || {}, { curve: { st, phase, parts, Q: [Q1, Q2, Q3, Q4, Q5], L_F, L_V, reset, setDir, jump, ratio: L_V / L_F } });
    const PH = { ice: ['🧊 Ice', 'Warming the ice'], melt: ['🧊💧 Melting', 'Stuck at 32 °F — heat is breaking ice apart'], water: ['💧 Liquid water', 'The water is warming up'], boil: ['♨️ Boiling', 'Stuck at 212 °F — this flat is about 7× longer!'], steam: ['☁️ Steam', 'All gas now'] };

    const v = { scene: S, home: { th: 0.4, ph: 0.28, d: 11, tx: 0, ty: 1.4, tz: 0 }, lim: { dMin: 4, dMax: 40, phMin: -0.15, phMax: 1.3 }, cam: { fov: 45 },
      hint: 'Tap 🔥 Heat · watch the long flat stretch while it boils',
      scale: ['We follow 1 gram of water (about a sugar-cube of ice). A real pot holds hundreds of grams, but the shape of the curve is the same.',
        'The energy numbers are real: 333.6 J to melt 1 g, 2,257 J to boil 1 g (same NIST-style values as the Heat module).',
        'All the heater’s power goes into the water here. A real stove loses lots of heat to the air.',
        'Steam in the room would spread out; here the wisps stay above the pot so you can see them.',
        'The flat stretches are at 32 °F (0 °C) and 212 °F (100 °C) at ordinary sea-level pressure.'],
      tools() { ui.slider('Heater', 20, 200, 10, st.P, w => { st.P = w; return w + ' W'; }, 'Heater power in watts');
        bH = ui.btn('🔥 Heat', () => { setDir(1); SAY('water3d', 'heat'); }); bC = ui.btn('❄️ Cool', () => { setDir(-1); SAY('water3d', 'cool'); });
        ui.toggle(bH, st.dir === 1); ui.toggle(bC, st.dir === -1); ui.btn('↺ Freezer ice', reset); },
      act(k) { if (k === 'heat' && st.dir !== 1) setDir(1); if (k === 'cool' && st.dir !== -1) setDir(-1); if (k === 'reset') reset();
        if (k === 'melt') { jump(Q1 + 0.35 * L_F); if (st.dir !== 1) setDir(1); } if (k === 'boil') { jump(Q3 + 0.2 * L_V); if (st.dir !== 1) setDir(1); } },
      enter() { reset(); },
      update(dt) { autoFit(C, v, 5.2); st.t += dt; st.Q = clamp(st.Q + st.dir * st.P * dt, 0, Q5);
        if (st.Q >= Q5 && st.dir > 0) setDir(0); if (st.Q <= 0 && st.dir < 0) setDir(0);
        const p = phase(st.Q);
        if (p.k !== st.last) { if (p.k === 'melt' && st.last === 'ice') ui.toast('🧊 Melting! Stuck at 32 °F. Heat is breaking the ice apart.'); if (p.k === 'boil' && st.last === 'water') ui.toast('♨️ Boiling! Stuck at 212 °F. This takes about 7 times more heat than melting.'); st.last = p.k; }
        const waterAmt = p.liq * (1 - p.gas); water.visible = waterAmt > 0.02;
        if (water.visible) { const h = 0.4 + 2.4 * waterAmt; water.scale.y = h; water.position.y = h / 2 + 0.02; water.material.color.set(p.c < 50 ? 0x3a8fd0 : p.c < 90 ? 0x4aa0d8 : 0x6ab4e0); }
        cubes.forEach((c, i) => { const still = 1 - p.liq; c.visible = still > 0.04;
          if (c.visible) { const ang = i / 6 * TAU + st.t * 0.15 * p.liq, r = 0.7 * still;
            c.position.set(Math.cos(ang + i) * r, 0.5 + 0.15 * Math.sin(st.t * 2 + i) * p.liq + still * 0.4, Math.sin(ang + i) * r);
            c.scale.setScalar(0.7 + 0.6 * still); c.rotation.set(st.t * 0.2 * p.liq + i, st.t * 0.15 * p.liq, 0); c.material.opacity = 0.4 + 0.5 * still; } });
        bubbles.forEach((b, i) => { const on = p.k === 'boil' || (p.k === 'water' && p.c > 85); b.m.visible = on;
          if (on) { const u = (st.t * (p.k === 'boil' ? 1.6 : 0.7) + b.p) % 1, h = water.visible ? water.position.y + water.scale.y / 2 : 1;
            b.m.position.set(Math.cos(i * 1.7) * 0.9, 0.2 + u * Math.max(0.6, h), Math.sin(i * 1.3) * 0.9); b.m.scale.setScalar(0.6 + 0.8 * u); b.m.material.opacity = (p.k === 'boil' ? 0.55 : 0.25) * (1 - u); } });
        steam.forEach((s, i) => { const on = p.gas > 0.02 || p.k === 'boil'; s.visible = on;
          if (on) { const u = (st.t * 0.45 + i * 0.2) % 1; s.position.set(Math.sin(i * 2) * 0.8 * u, 3.3 + u * 2.5, Math.cos(i * 1.5) * 0.8 * u); s.scale.setScalar((1.2 + u * 2) * (0.4 + p.gas)); s.material.opacity = (1 - u) * (0.3 + 0.5 * (p.k === 'steam' ? 1 : p.gas)); } });
        heatG.visible = st.dir > 0; heatG.scale.setScalar(5 * (0.6 + st.P / 250) * (0.85 + 0.15 * Math.sin(st.t * 6)));
        const f = p.c * 1.8 + 32, mh = 0.4 + 2.2 * clamp((f + 20) / 240, 0, 1);
        merc.scale.y = mh / 2.6; merc.position.y = 0.2 + mh / 2;
        const col = f < 40 ? 0x4a8aff : f < 200 ? 0xff3a3a : 0xff2200; bulb.material.color.set(col); merc.material.color.set(col); },
      labels() { const p = phase(st.Q), f = p.c * 1.8 + 32, L = [];
        L.push({ pos: new T.Vector3(2.5, 3.5, 0.8), dy: 0, txt: pair(f), cls: (p.k === 'melt' || p.k === 'boil') ? 'y' : 'o', msg: (p.k === 'melt' || p.k === 'boil') ? `The thermometer is stuck at ${pair(f)}. The heat is going into the phase change, not into raising the temperature.` : `The water is at ${pair(f)}.` });
        if (p.k === 'boil') L.push({ pos: new T.Vector3(0, 3.6, 0), dy: 0, txt: 'boiling takes ~7× more heat than melting', cls: 'o', msg: 'It takes 2,257 J to boil 1 g of water, but only 333.6 J to melt 1 g of ice — about 7 times more.' });
        return L; },
      read() { const p = phase(st.Q), pr = PH[p.k], extra = p.k === 'melt' ? ` · ${num(p.liq * 100, 0)}% melted` : p.k === 'boil' ? ` · ${num(p.gas * 100, 0)}% boiled off` : '';
        return `<div class="m3-mod">🌊 Water · Ice, water, steam</div><div class="m3-big">${pr[0]}: ${pr[1]}</div><div>🌡️ <b>${pair(p.c * 1.8 + 32)}</b>${extra}</div><div>Heat added to 1 g: <b>${num(st.Q, 0)} J</b> · melt 333.6 J · boil 2,257 J</div><div class="m3-dim">${p.k === 'melt' || p.k === 'boil' ? 'Heat in, but no temperature rise: it goes into changing phase. Boiling needs about 7 times more heat than melting.' : 'Heat in → temperature rises, until a phase change begins.'}</div>`; },
      inset: { cap: 'Where heat went', draw(g, s) { panelBg(g, s, s); const pp = parts(st.Q), f = Math.round(Math.max(11, s * 0.095)), x0 = s * 0.08, bw = s * 0.84, bh = s * 0.13;
        [['🏃 faster', pp.warm, '#ffb347', 'temp goes up'], ['🔓 change phase', pp.free, '#7fd8ff', 'temp stays put']].forEach(([t, e, c, sub], i) => { const y = s * 0.12 + i * s * 0.43;
          g.fillStyle = '#dfe4ff'; g.font = `700 ${f}px system-ui`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(t, x0, y);
          g.fillStyle = 'rgba(255,255,255,.08)'; M3D.rr(g, x0, y + f * 1.4, bw, bh, 5); g.fill();
          g.fillStyle = c; M3D.rr(g, x0, y + f * 1.4, Math.max(3, bw * e / Q5), bh, 5); g.fill();
          g.font = `800 ${f}px system-ui`; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'right'; g.fillText(num(e, 0) + ' J', x0 + bw - 4, y + f * 1.4 + bh / 2);
          g.font = `600 ${Math.round(Math.max(9, s * 0.075))}px system-ui`; g.fillStyle = '#9aa6e8'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(sub, x0, y + f * 1.6 + bh); }); } },
      strip: { h: 78, draw(g, w, h) { panelBg(g, w, h); const x0 = 52, x1 = w - 12, y0 = h - 18, y1 = 14, X_ = Q => x0 + (x1 - x0) * Q / Q5, Y_ = c => y0 - (y0 - y1) * (c - T0C) / (110 - T0C);
        g.font = '600 10px system-ui'; g.textBaseline = 'middle'; g.textAlign = 'right'; g.fillStyle = '#9aa6e8';
        [[0, '32 °F'], [100, '212 °F']].forEach(([c, t]) => { g.fillText(t, x0 - 4, Y_(c)); g.strokeStyle = 'rgba(160,170,230,.35)'; g.setLineDash([3, 4]); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, Y_(c)); g.lineTo(x1, Y_(c)); g.stroke(); g.setLineDash([]); });
        g.strokeStyle = 'rgba(160,170,230,.5)'; g.lineWidth = 2; g.beginPath();
        for (let i = 0; i <= 200; i++) { const Q = i / 200 * Q5, c = phase(Q).c; i ? g.lineTo(X_(Q), Y_(c)) : g.moveTo(X_(Q), Y_(c)); } g.stroke();
        g.strokeStyle = '#ffb347'; g.lineWidth = 3.5; g.beginPath();
        const N = Math.max(2, Math.round(200 * st.Q / Q5));
        for (let i = 0; i <= N; i++) { const Q = i / N * st.Q, c = phase(Q).c; i ? g.lineTo(X_(Q), Y_(c)) : g.moveTo(X_(Q), Y_(c)); } g.stroke();
        const c = phase(st.Q).c; g.fillStyle = '#fff'; g.beginPath(); g.arc(X_(st.Q), Y_(c), 5, 0, TAU); g.fill();
        g.font = '700 11px system-ui'; g.textAlign = 'center'; g.textBaseline = 'bottom';
        g.fillStyle = '#7fd8ff'; g.fillText('melt 333.6 J', (X_(Q1) + X_(Q2)) / 2, Y_(0) - 3);
        g.fillStyle = '#ffd27a'; g.fillText('boil 2,257 J  ·  about 7× longer!', (X_(Q3) + X_(Q4)) / 2, Y_(100) - 3);
        g.textBaseline = 'top'; g.fillStyle = '#9aa6e8'; g.font = '600 10px system-ui'; g.textAlign = 'left'; g.fillText('heat added →', x0, y0 + 3); g.textAlign = 'right'; g.fillText(num(Q5, 0) + ' J', x1, y0 + 3); } } };
    return v; }

  /* ---------- 🌧️ Water cycle ---------- */
  function cycle(K, ui, C) {
    const T = K.THREE, S = new T.Scene(); S.fog = new T.Fog(0x87c6ef, 40, 110); light(K, S); setSky(S, T, 0x87c6ef);
    const ground = new T.Mesh(new T.BoxGeometry(28, 1.2, 16), new T.MeshStandardMaterial({ color: 0x3d7a36, roughness: 0.95 }));
    ground.position.set(4, -0.6, 4); S.add(ground);
    const ocean = new T.Mesh(new T.BoxGeometry(14, 1.4, 16), new T.MeshStandardMaterial({ color: 0x1e6faf, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.9 }));
    ocean.position.set(-9, 0.1, 4); S.add(ocean);
    const beach = new T.Mesh(new T.BoxGeometry(3, 1.15, 16), new T.MeshStandardMaterial({ color: 0xd2c08a, roughness: 1 }));
    beach.position.set(-1.2, -0.35, 4); S.add(beach);
    const hill = new T.Mesh(new T.SphereGeometry(6, 24, 16, 0, TAU, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0x4a8a3c, roughness: 0.95 }));
    hill.position.set(10, 0, 3); hill.scale.set(1.4, 0.85, 1.3); S.add(hill);
    const soil = new T.Mesh(new T.BoxGeometry(28, 3.2, 0.7), new T.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 1 }));
    soil.position.set(4, -2.2, 12.15); S.add(soil);
    const sun = new T.Mesh(new T.SphereGeometry(1.3, 24, 16), new T.MeshStandardMaterial({ color: 0xffe07a, emissive: 0xffc84a, emissiveIntensity: 0.8, roughness: 0.4 }));
    sun.position.set(-8, 10, -4); S.add(sun);
    const sunGlow = K.glow([[0, 'rgba(255,220,80,.9)'], [0.5, 'rgba(255,180,40,.3)'], [1, 'rgba(255,160,0,0)']], 6);
    sunGlow.position.copy(sun.position); S.add(sunGlow);
    const key = new T.DirectionalLight(0xfff4d6, 2); key.position.copy(sun.position); S.add(key);
    const clouds = [];
    function puff(x, y, z, sc) {
      const g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.9 });
      for (let i = 0; i < 5; i++) { const p = new T.Mesh(new T.SphereGeometry(1, 12, 10), m); p.position.set((i - 2) * 0.7, 0.2 * Math.sin(i * 2), (i % 2) * 0.4); p.scale.setScalar(0.7 + (i % 3) * 0.2); g.add(p); }
      g.position.set(x, y, z); g.scale.setScalar(sc); S.add(g); return g;
    }
    clouds.push(puff(-2, 8, 2, 1.2), puff(3, 8.4, 0, 1.4), puff(7, 7.6, 3, 1.1));
    function dots(n, col, r) { const arr = [], mat = new T.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.85, roughness: 0.4 }), geo = new T.SphereGeometry(r, 6, 6);
      for (let i = 0; i < n; i++) { const m = new T.Mesh(geo, mat); m.visible = false; S.add(m); arr.push({ m, u: i / n }); } return arr; }
    const evap = dots(40, 0xa8d8ff, 0.11), rain = dots(50, 0x7ec8ff, 0.08), snow = dots(40, 0xffffff, 0.11), groundW = dots(24, 0x4aa0d0, 0.11);
    const stream = new T.Mesh(new T.BoxGeometry(0.5, 0.12, 7), new T.MeshStandardMaterial({ color: 0x3aa0d8, transparent: true, opacity: 0.0, roughness: 0.3 }));
    stream.position.set(5.5, 1.2, 1); stream.rotation.x = -0.5; stream.rotation.z = -0.4; S.add(stream);

    const st = { sun: 70, t: 0, cloud: 0.25, moist: 0.3, precip: 0 }; let sl = null;
    const airF = () => lerp(10, 90, st.sun / 100);
    const evapRate = () => 0.04 * (0.25 + st.sun / 100) * clamp((airF() + 10) / 80, 0.15, 1.4);
    function setSun(val, k) { if (sl) sl.set(val); else st.sun = val; if (k) SAY('water3d', k); }
    window.__wa = Object.assign(window.__wa || {}, { cycle: { st, setSun, airF, evapRate, snowing: () => airF() <= 32 } });

    const v = { scene: S, home: { th: 0.2, ph: 0.12, d: 26, tx: 0, ty: 2.2, tz: 5 }, lim: { dMin: 10, dMax: 80, phMin: -0.1, phMax: 1.2 }, cam: { fov: 42 },
      hint: 'Slide the sun · watch water rise, make clouds, and fall as rain or snow',
      scale: ['This is one toy landscape, not a real map. The real water cycle spans oceans, whole countries, and years.',
        'Sunlight and air temperature are linked here with a simple estimate: more sun, warmer air. Real weather is much more complicated.',
        'Rain turns to snow at 32 °F in this demo. Real snow can fall when the ground is a little above freezing, and rain can fall through cold air.',
        'Groundwater is shown as slow dots in the soil. Real groundwater can take days to centuries to move.',
        'Clouds form when moist air rises and cools; we show them gathering above the land as the air’s water builds up.'],
      tools() { sl = ui.slider('☀️ Sun', 0, 100, 1, st.sun, val => { st.sun = val; return num(val, 0) + '% · ' + pair(airF()); }, 'Sun intensity');
        ui.btn('☀️ Hot day', () => setSun(90, 'sun')); ui.btn('🌧️ Mild', () => setSun(55, 'rain')); ui.btn('❄️ Snow day', () => setSun(12, 'snow')); },
      act(k) { if (k === 'sun') setSun(90, k); if (k === 'rain') setSun(55, k); if (k === 'snow') setSun(12, k); },
      enter() { setSun(70); st.cloud = 0.25; st.moist = 0.3; st.precip = 0; },
      update(dt) { autoFit(C, v, 14); st.t += dt; const Tair = airF(), ev = evapRate(), cold = Tair <= 32;
        st.moist = clamp(st.moist + ev * dt - st.precip * dt * 0.35, 0, 1);
        st.cloud = clamp(st.cloud + (st.moist - 0.2) * 0.15 * dt - st.precip * 0.25 * dt, 0, 1);
        const want = st.cloud > 0.55 ? clamp((st.cloud - 0.45) * 1.4, 0, 1) : 0;
        st.precip = lerp(st.precip, want, 1 - Math.exp(-dt * 1.2));
        setSky(S, T, cold ? 0x8a9bb0 : (st.sun > 70 ? 0x5eb6ff : 0x87c6ef));
        key.intensity = 0.3 + 1.8 * (st.sun / 100); sun.material.emissiveIntensity = 0.3 + st.sun / 80;
        sunGlow.scale.setScalar(5 + st.sun / 20); sun.position.y = 8 + st.sun / 40; sunGlow.position.copy(sun.position); key.position.copy(sun.position);
        clouds.forEach((c, i) => { c.scale.setScalar((1 + i * 0.1) * (0.4 + st.cloud * 1.3)); c.position.y = 7.6 + i * 0.4 + 0.2 * Math.sin(st.t * 0.4 + i); c.children[0].material.opacity = 0.35 + 0.6 * st.cloud; c.visible = st.cloud > 0.05; });
        evap.forEach((d, i) => { const on = ev > 0.02; d.m.visible = on; if (on) { const u = (st.t * ev * 8 + d.u) % 1; d.m.position.set(-10 + (i % 8) * 1.1, 0.9 + u * 7, 1 + (i % 5) * 1.4); d.m.material.opacity = 0.7 * (1 - u) * clamp(ev * 8, 0.2, 1); } });
        rain.forEach((d, i) => { const on = st.precip > 0.08 && !cold; d.m.visible = on; if (on) { const u = (st.t * 1.8 + d.u) % 1; d.m.position.set(-2 + (i % 10) * 1.3, 7.5 - u * 7.2, (i % 6) * 1.2); d.m.material.opacity = 0.8 * st.precip; } });
        snow.forEach((d, i) => { const on = st.precip > 0.08 && cold; d.m.visible = on; if (on) { const u = (st.t * 0.7 + d.u) % 1; d.m.position.set(-2 + (i % 8) * 1.5 + Math.sin(st.t + i) * 0.3, 7.8 - u * 7.4, (i % 5) * 1.3); d.m.material.opacity = 0.9 * st.precip; } });
        groundW.forEach((d, i) => { const on = st.moist > 0.15; d.m.visible = on; if (on) { const u = (st.t * 0.15 + d.u) % 1; d.m.position.set(12 - u * 16, -1.6 - 0.3 * Math.sin(i), 11.7 + (i % 4) * 0.12); d.m.material.opacity = 0.5 + 0.4 * st.moist; } });
        stream.material.opacity = (st.precip > 0.1 && !cold) ? 0.3 + 0.5 * st.precip : (st.precip > 0.2 && cold ? 0.15 : 0); },
      labels() { const Tair = airF(), cold = Tair <= 32, L = [];
        L.push({ pos: sun.position.clone().add(new T.Vector3(0, 1.6, 0)), dy: 0, txt: `☀️ sun ${num(st.sun, 0)}%`, cls: 'o', msg: 'The sun warms water and air, and that helps evaporation.' });
        L.push({ pos: new T.Vector3(-8, 2.2, 1), dy: 0, txt: '💨 evaporation', cls: 'c', msg: 'The fastest water molecules escape the ocean as invisible vapor and rise.' });
        if (st.cloud > 0.15) L.push({ pos: new T.Vector3(3, 9.4, 0), dy: 0, txt: '☁️ condensation', cls: 'y', msg: 'Up high the air is cooler, so vapor turns back into tiny droplets: a cloud.' });
        if (st.precip > 0.1) L.push({ pos: new T.Vector3(2, 4.5, 1), dy: 0, txt: cold ? '❄️ snow' : '🌧️ rain', cls: 'c', msg: cold ? 'When the air is at or below 32 °F, the falling water is snow in this demo.' : 'Droplets grow heavy and fall as rain. Some runs off the land; some soaks in.' });
        L.push({ pos: new T.Vector3(6, -1.6, 12), dy: 10, txt: 'groundwater', cls: 'c', msg: 'Water that soaks into the ground creeps slowly back toward the ocean.' });
        return L; },
      read() { const Tair = airF(), cold = Tair <= 32, weather = st.precip > 0.15 ? (cold ? 'Snowing' : 'Raining') : st.cloud > 0.5 ? 'Clouds are gathering' : evapRate() > 0.04 ? 'Water is rising off the ocean' : 'A quiet, cool day';
        return `<div class="m3-mod">🌊 Water · Water cycle</div><div class="m3-big">${weather}</div><div>Air: <b>${pair(Tair)}</b> · sun <b>${num(st.sun, 0)}%</b></div><div>Clouds: <b>${num(st.cloud * 100, 0)}%</b>${st.precip > 0.1 ? ` · ${cold ? 'snow' : 'rain'} falling` : ''}</div><div class="m3-dim">Sun warms water → evaporation → clouds (condensation) → rain or snow → runoff and groundwater → back to the ocean.</div>`; },
      inset: { cap: 'The cycle', draw(g, s) { panelBg(g, s, s); const cx = s / 2, cy = s / 2 + 4, r = s * 0.32, emoji = ['☀️', '💨', '☁️', airF() <= 32 ? '❄️' : '🌧️'];
        g.strokeStyle = '#5a67b8'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
        emoji.forEach((e, i) => { const a = -Math.PI / 2 + i * TAU / 4; g.font = `${Math.round(s * 0.14)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, cx + r * Math.cos(a), cy + r * Math.sin(a)); });
        g.fillStyle = '#cfd6ff'; g.font = `700 ${Math.round(s * 0.07)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText('it runs again', cx, s * 0.88); } },
      strip: { h: 50, draw(g, w, h) { panelBg(g, w, h); const Tair = airF();
        g.font = '700 12px system-ui'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText(pair(Tair) + (Tair <= 32 ? '  →  snow can fall' : '  →  rain can fall'), 16, h / 2 - 6);
        g.font = '600 11px system-ui'; g.fillStyle = '#9aa6e8'; g.fillText('evaporation ' + (evapRate() > 0.05 ? 'high' : evapRate() > 0.03 ? 'medium' : 'low') + '  ·  runoff down the hill  ·  groundwater under the soil', 16, h / 2 + 10); } } };
    return v; }

  /* ---------- 📎 Surface tension (cheap extra) ---------- */
  function skin(K, ui, C) {
    const T = K.THREE, S = new T.Scene(); S.fog = new T.Fog(0x243058, 18, 60); light(K, S, 0x99aadd); setSky(S, T, 0x243058);
    const table = new T.Mesh(new T.BoxGeometry(10, 0.4, 8), new T.MeshStandardMaterial({ color: 0x6a4a30, roughness: 0.8 }));
    table.position.y = -1.3; S.add(table);
    const bowl = new T.Mesh(new T.CylinderGeometry(2.8, 2.4, 1.1, 48, 1, true), new T.MeshStandardMaterial({ color: 0xc0c6d0, metalness: 0.6, roughness: 0.3, side: T.DoubleSide }));
    bowl.position.y = -0.55; S.add(bowl);
    const rim = new T.Mesh(new T.TorusGeometry(2.8, 0.1, 8, 48), new T.MeshStandardMaterial({ color: 0xd0d6de, metalness: 0.5, roughness: 0.3 }));
    rim.rotation.x = Math.PI / 2; S.add(rim);
    const water = new T.Mesh(new T.CircleGeometry(2.55, 48), new T.MeshStandardMaterial({ color: 0x3a8fd0, transparent: true, opacity: 0.7, roughness: 0.2, metalness: 0.1 }));
    water.rotation.x = -Math.PI / 2; water.position.y = -0.15; S.add(water);
    const skinRing = new T.Mesh(new T.TorusGeometry(1.05, 0.04, 8, 32), new T.MeshStandardMaterial({ color: 0xdef4ff, transparent: true, opacity: 0.7, emissive: 0x88ccff, emissiveIntensity: 0.2 }));
    skinRing.rotation.x = Math.PI / 2; skinRing.position.y = -0.12; S.add(skinRing);
    const clip = new T.Group(), wire = new T.MeshStandardMaterial({ color: 0xb0b6c0, metalness: 0.85, roughness: 0.25 });
    const loop = new T.Mesh(new T.TorusGeometry(0.55, 0.05, 8, 24), wire); loop.rotation.x = Math.PI / 2; loop.scale.set(1, 1, 0.45); clip.add(loop);
    const loop2 = new T.Mesh(new T.TorusGeometry(0.32, 0.05, 8, 24, Math.PI), wire); loop2.rotation.x = Math.PI / 2; loop2.position.x = 0.1; clip.add(loop2);
    clip.position.set(0, -0.08, 0); S.add(clip);
    const bug = new T.Group();
    const body = new T.Mesh(new T.SphereGeometry(0.14, 10, 8), new T.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6 }));
    body.scale.set(1.6, 0.6, 0.6); bug.add(body);
    for (let i = 0; i < 6; i++) { const leg = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.9, 6), new T.MeshStandardMaterial({ color: 0x222222 })); const side = i < 3 ? 1 : -1, k = i % 3; leg.position.set((k - 1) * 0.15, -0.05, side * 0.4); leg.rotation.x = side * 0.85; leg.rotation.z = (k - 1) * 0.4; bug.add(leg); }
    bug.position.set(1.3, -0.05, 0.6); S.add(bug);
    const dimples = [0, 1, 2].map(i => { const d = new T.Mesh(new T.TorusGeometry(0.12, 0.02, 6, 16), new T.MeshStandardMaterial({ color: 0x9fd0ee, transparent: true, opacity: 0.5 })); d.rotation.x = Math.PI / 2; d.position.set(1.3 + (i - 1) * 0.15, -0.13, 0.85); S.add(d); return d; });

    const st = { soap: false, sunk: false, t: 0, y: -0.08 }; let bS;
    function addSoap() { if (st.soap) return; st.soap = true; SAY('water3d', 'soap'); ui.toast('🧼 Soap weakens the “skin.” The paperclip sinks!'); }
    function reset() { st.soap = false; st.sunk = false; st.y = -0.08; clip.position.set(0, st.y, 0); clip.rotation.set(0, 0, 0); if (bS) ui.toggle(bS, false); }
    window.__wa = Object.assign(window.__wa || {}, { skin: { st, addSoap, reset, SIG } });

    const v = { scene: S, home: { th: 0.5, ph: 0.7, d: 9, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 3, dMax: 30, phMin: 0.05, phMax: 1.45 }, cam: { fov: 45 },
      hint: 'The paperclip floats! Tap 🧼 Add soap to break the “skin”',
      scale: ['The shiny ring around the clip is a stand-in for the dent the clip makes in the water’s surface, not a real solid skin.',
        'Surface tension of clean water is about 72.8 millinewtons per metre at 68 °F (20 °C). Soap lowers that number a lot.',
        'A real paperclip can float if you set it down gently and the water is clean. It sinks if the surface is disturbed or soapy.',
        'The water strider is not to scale. Real ones have tiny hairs that help them stand on the water.',
        'This “skin” is just water molecules pulling on each other. There is no separate film you can peel off.'],
      tools() { bS = ui.btn('🧼 Add soap', () => { addSoap(); ui.toggle(bS, true); }); ui.toggle(bS, st.soap); ui.btn('↺ Fresh water', reset); },
      act(k) { if (k === 'soap') addSoap(); if (k === 'reset') reset(); },
      enter() { reset(); },
      update(dt) { autoFit(C, v, 4.2); st.t += dt;
        if (st.soap && !st.sunk) { st.y -= 1.6 * dt; clip.position.y = st.y; clip.rotation.z += dt * 0.8; clip.rotation.x += dt * 0.3; if (st.y < -1.15) { st.sunk = true; st.y = -1.15; clip.position.y = st.y; } }
        else if (!st.soap) { clip.position.y = -0.08 + 0.015 * Math.sin(st.t * 2); clip.rotation.set(0, st.t * 0.05, 0); }
        skinRing.visible = !st.soap; skinRing.position.x = clip.position.x; skinRing.position.z = clip.position.z;
        bug.visible = !st.soap; dimples.forEach(d => { d.visible = !st.soap; }); if (!st.soap) bug.position.x = 1.3 + 0.15 * Math.sin(st.t * 0.6);
        water.material.color.set(st.soap ? 0x6aa0b8 : 0x3a8fd0); },
      labels() { const L = [];
        if (!st.sunk) L.push({ pos: clip.position.clone(), dy: 22, txt: st.soap ? '…sinking' : '📎 floating on the “skin”', cls: st.soap ? 'o' : 'y', msg: st.soap ? 'Soap gets between water molecules and weakens the pull, so the clip falls through.' : 'Water molecules pull on each other so hard that a light paperclip can sit on the surface.' });
        else L.push({ pos: clip.position.clone(), dy: 16, txt: '📎 sunk', cls: 'o', msg: 'With soap in the water, the surface cannot hold the clip up.' });
        if (!st.soap) L.push({ pos: bug.position.clone(), dy: 18, txt: '💧 water strider', cls: 'c', msg: 'Some insects walk on water using the same surface pull.' });
        return L; },
      read() { const big = st.sunk ? 'Soap broke the “skin”' : st.soap ? 'The clip is sinking…' : 'A paperclip can sit on water!';
        return `<div class="m3-mod">🌊 Water · Surface tension</div><div class="m3-big">${big}</div><div>Clean water’s surface pull: <b>about 72.8 mN/m</b> at 68 °F (20 °C)</div><div class="m3-dim">${st.soap ? 'Soap weakens that pull. The “skin” is not a real film — it is just molecules holding hands.' : 'Water molecules pull on each other. At the surface they hold together tightly enough to support a light paperclip. That is called surface tension.'}</div>`; },
      inset: { cap: 'The pull', draw(g, s) { panelBg(g, s, s); const f = Math.round(s * 0.1), x0 = s * 0.12, bw = s * 0.76, y = s * 0.4, bh = s * 0.16;
        g.fillStyle = '#dfe4ff'; g.font = `700 ${f}px system-ui`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(st.soap ? 'soapy water' : 'clean water', s * 0.1, s * 0.1);
        g.fillStyle = 'rgba(255,255,255,.08)'; M3D.rr(g, x0, y, bw, bh, 6); g.fill();
        g.fillStyle = st.soap ? '#ff9a4a' : '#7fd8ff'; M3D.rr(g, x0, y, bw * (st.soap ? 0.28 : 1), bh, 6); g.fill();
        g.fillStyle = '#fff'; g.font = `800 ${f}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(st.soap ? 'weaker' : '72.8 mN/m', x0 + bw / 2, y + bh / 2);
        g.fillStyle = '#9aa6e8'; g.font = `600 ${Math.round(s * 0.075)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(st.soap ? 'soap gets in the way' : 'strong enough for a clip', s / 2, y + bh + 10); } } };
    return v; }

  const V = { lake: ['🐟 Fish in winter', 'Why fish survive under ice'], pipe: ['💥 Burst pipe', 'Ice expands and cracks a pipe'], curve: ['♨️ Ice → steam', 'Heating curve and latent heat'], cycle: ['🌧️ Water cycle', 'Evaporation, clouds, rain and snow'], skin: ['📎 Surface skin', 'Why a paperclip can float'] };
  const MK = { lake, pipe, curve, cycle, skin };
  window.M3DWater = { T4C, T4F, RHO_ICE, RHO_W, EXPAND, L_F, L_V, Q: [Q1, Q2, Q3, Q4, Q5], SIG, F2C, C2F, pair, fmtF, fmtC, lakeState, lakeT, phase, parts, phaseRatio: L_V / L_F };
  SCENES.water3d = () => M3D.module({ key: 'water3d', title: '🌊 Water', order: Object.keys(V), views: Object.fromEntries(Object.keys(V).map(k => [k, { b: V[k][0], name: V[k][1], make: MK[k] }])) });
})();
