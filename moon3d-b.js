/* v13 Moon module, part 2: how the Moon formed (giant impact, leading hypothesis) and tides. */
(function () {
  const SAY = (m, k) => { try { return !!(window.M3DSay && M3DSay.cue && M3DSay.cue(m, k)); } catch (e) { return false; } };
  'use strict';
  const { D2R, clamp } = M3D, TAU = Math.PI * 2, MM = window.M3DMoon, P = MM.P;
  const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

  /* ===== 💥 Formation ===== */
  const STAGES = [[0, '☄️ Theia heads for young Earth', 'about 4.5 billion years ago'], [0.13, '💥 A glancing crash', 'the crash itself takes hours'], [0.22, '🌀 A ring of hot rock', 'spun out around Earth'],
    [0.45, '🌑 Rock clumps into the Moon', 'maybe months to about 100 years'], [0.7, '↗️ The Moon drifts away', 'billions of years, still going today'], [0.9, '🧭 Earth’s tilt', 'the Moon keeps it steady']];
  function formation(K, ui, C) { const T = K.THREE, S = new T.Scene(), st = { p: 0, play: true, dur: 24 };
    S.add(K.stars(1800, 1500, 11)); const sl = MM.sunLight(K, S, 100, 0.18);
    const lava = K.canvasTex(512, 256, (g, w, h) => { const R = K.rng(5); g.fillStyle = '#3a0d05'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = R() * w, y = R() * h, r = 2 + R() * 14; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, R() < 0.5 ? 'rgba(255,200,80,.9)' : 'rgba(255,90,20,.8)'); gr.addColorStop(1, 'rgba(120,20,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } });
    const proto = new T.Mesh(new T.SphereGeometry(1, 64, 48), new T.MeshStandardMaterial({ map: lava, emissive: 0xff5a1a, emissiveMap: lava, emissiveIntensity: 0.9, roughness: 1 })); S.add(proto);
    const now = new T.Mesh(new T.SphereGeometry(1.004, 64, 48), new T.MeshStandardMaterial({ map: K.tex(MM.TX.earth), transparent: true, opacity: 0, roughness: 0.85 })); S.add(now);
    const theia = new T.Mesh(new T.SphereGeometry(0.53, 48, 32), new T.MeshStandardMaterial({ color: 0x9b8f86, roughness: 1, emissive: 0x220800 })); S.add(theia);
    const flash = K.glow([[0, 'rgba(255,255,240,1)'], [0.2, 'rgba(255,220,140,.9)'], [1, 'rgba(255,120,30,0)']], 1); S.add(flash);
    const N = 3000, R = K.rng(21), pp = new Float32Array(N * 3), pc = new Float32Array(N * 3), par = [];
    for (let i = 0; i < N; i++) { const rf = 1.25 + 4.2 * Math.pow(R(), 0.8); par.push({ rf, th: R() * TAU, z: (R() - 0.5) * 0.35 * (1 + rf * 0.15), out: rf > 2.9, j: R(), col: R() < 0.6 ? [1, 0.55 + 0.35 * R(), 0.2] : [0.75, 0.7, 0.66] }); }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('color', new T.BufferAttribute(pc, 3));
    const pts = new T.Points(pg, new T.PointsMaterial({ size: 0.09, vertexColors: true, map: K.dot, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); S.add(pts);
    const moon = new T.Mesh(new T.SphereGeometry(0.2727, 48, 32), MM.moonMat(K, { bumpScale: 0.8 })); S.add(moon);
    const axis = K.line([[0, -1.7, 0], [0, 1.7, 0]], 0x9fe0ff, 0.95); S.add(axis); const up = K.line([[0, -1.9, 0], [0, 1.9, 0]], 0xffffff, 0.35, [0.12, 0.1]); S.add(up);
    const hit = new T.Vector3(-0.78, 0.0, 0.62).normalize().multiplyScalar(1.0);
    let slide = null;
    const v = { scene: S, home: { th: 0.35, ph: 0.75, d: 14, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 3, dMax: 60, phMin: -1.4, phMax: 1.5 }, cam: { fov: 45 },
      hint: 'Slide or play the story · drag to turn · pinch to zoom',
      scale: ['This is the giant-impact idea, the leading explanation, not a proven fact. Scientists still argue about the details (how big Theia was, how it hit).', 'Sizes are about right (Theia about Mars-size, roughly half as wide as Earth). The Moon’s final distance is drawn far closer than real.', 'Time is squeezed: the crash takes hours, the Moon forms in maybe months to 100 years, drifting out takes billions of years.', 'How much of the ring falls back to Earth and how the tilt changed are simplified.'],
      tools() { MM.playBtn(ui, st); slide = ui.slider('🎞️', 0, 1, 0.002, st.p, x => { st.p = x; return stage()[0].slice(0, 2); }, 'Story position');
        ui.btn('⏮ Start', () => { st.p = 0; slide.input.value = 0; st.setPlay(true); }, ''); ui.btn('💥 Crash', () => { setP(0.13); SAY('moon3d', 'crash'); }, ''); ui.btn('🌑 Moon', () => { setP(0.62); SAY('moon3d', 'moon'); }, ''); ui.btn('🧭 Tilt', () => { setP(0.96); SAY('moon3d', 'tilt'); }, ''); },
      act(k) { if (k === 'crash') setP(0.13); if (k === 'tilt') setP(0.96); SAY('moon3d', k); },
      update(dt) { if (st.play) { st.p += dt / st.dur; if (st.p >= 1) { st.p = 1; st.setPlay(false); } if (slide && !C.st.dragging) slide.input.value = st.p; } if (slide) slide.querySelector('output').textContent = stage()[0].slice(0, 2);
        const p = st.p, imp = 0.13, a = sm(p / imp);
        // Theia: glancing path from the upper left, hits the left-front edge
        const start = new T.Vector3(-9, 0.6, 4.5), end = hit.clone().multiplyScalar(1.53);
        if (p < imp) { theia.visible = true; theia.position.lerpVectors(start, end, a * a); theia.scale.setScalar(1); } else { const m = sm((p - imp) / 0.06); theia.visible = m < 1; theia.position.copy(end).multiplyScalar(1 - 0.35 * m); theia.scale.setScalar(1 - m); }
        const fl = p < imp ? 0 : Math.min(1, (p - imp) / 0.006) * Math.max(0, 1 - (p - imp) / 0.06); flash.visible = fl > 0; flash.position.copy(hit.clone().multiplyScalar(1.15)); flash.scale.setScalar(0.5 + 7 * fl); flash.material.opacity = fl;
        proto.scale.setScalar(1 + 0.04 * Math.max(0, 1 - Math.abs(p - imp - 0.03) / 0.06)); proto.rotation.y += dt * (p > imp ? 0.9 : 0.25); now.rotation.y = proto.rotation.y;
        const cool = sm((p - 0.68) / 0.22); proto.material.emissiveIntensity = 0.9 * (1 - cool); now.material.opacity = cool; now.visible = cool > 0.01;
        const s = sm((p - imp) / 0.2), c = sm((p - 0.45) / 0.22), drift = sm((p - 0.7) / 0.2), mr = 3.8 + 7.2 * drift, ma = p * 26;
        const mp = new T.Vector3(mr * Math.cos(ma), 0, -mr * Math.sin(ma));
        pts.visible = p > imp; for (let i = 0; i < N; i++) { const q = par[i], w = 1.1 / Math.pow(q.rf, 1.5), th = q.th + w * (p - imp) * 40;
          const d = new T.Vector3(q.rf * Math.cos(th), q.z, -q.rf * Math.sin(th)), from = hit.clone().multiplyScalar(1.05 + 0.25 * q.j);
          let x = from.clone().lerp(d, s), f = s > 0 ? 1 : 0;
          if (q.out) { x.lerp(mp.clone().add(new T.Vector3((q.j - 0.5) * 0.3, (q.rf % 0.1 - 0.05) * 3, (q.th % 0.3 - 0.15))), c); f *= 1 - sm((p - 0.6) / 0.08); }
          else { x.setLength(x.length() * (1 - c) + 1.02 * c); f *= 1 - c; }
          pp[i * 3] = x.x; pp[i * 3 + 1] = x.y; pp[i * 3 + 2] = x.z; const hot = 1 - 0.5 * c; pc[i * 3] = q.col[0] * f * hot; pc[i * 3 + 1] = q.col[1] * f * hot; pc[i * 3 + 2] = q.col[2] * f; }
        pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true;
        const mv = sm((p - 0.5) / 0.12); moon.visible = mv > 0.01; moon.scale.setScalar(Math.max(0.01, mv)); moon.position.copy(mp); moon.rotation.y = ma + Math.PI;
        const tilt = 23.44 * D2R * (0.35 * sm((p - imp) / 0.08) + 0.65 * sm((p - 0.88) / 0.1)); axis.rotation.z = -tilt; proto.rotation.z = now.rotation.z = -tilt; },
      labels() { const L = [{ pos: new T.Vector3(0, -1.35, 0), txt: st.p < 0.7 ? '🌋 young Earth' : '🌍 Earth', cls: 'big' }];
        if (theia.visible && st.p < 0.13) L.push({ pos: theia.position.clone().add(new T.Vector3(0, -0.8, 0)), txt: '☄️ Theia', cls: 'o big', msg: 'Theia: a planet about the size of Mars. The name comes from a Greek goddess, the mother of the Moon goddess Selene.' });
        if (moon.visible) L.push({ pos: moon.position.clone().add(new T.Vector3(0, -0.6, 0)), txt: 'Moon', cls: 'c' });
        if (st.p > 0.88) L.push({ pos: new T.Vector3(Math.sin(23.44 * D2R) * 1.9, Math.cos(23.44 * D2R) * 1.9, 0), txt: '🧭 tilt 23.4°', cls: 'c', msg: 'Earth’s spin axis is tipped 23.4°. A big crash may have helped tip it, and the Moon’s pull now keeps the tilt from wobbling a lot. That keeps our seasons steady.' });
        if (st.p > 0.22 && st.p < 0.6) L.push({ pos: new T.Vector3(4.2, 0.4, 0), txt: '🔥 ring of hot rock', cls: 'o', msg: 'A ring of melted and vapor rock, mostly from Earth’s and Theia’s outer layers. The outer part clumped into the Moon; the inner part fell back to Earth.' });
        return L; },
      read() { const [nm, when] = stage(); return `<div class="m3-mod">🌙 Moon · How it formed (leading idea)</div><div class="m3-big">${nm}</div><div>${when}</div>`; } };
    function stage() { let s = STAGES[0]; STAGES.forEach(x => { if (st.p >= x[0]) s = x; }); return [s[1], s[2]]; }
    function setP(x) { st.p = x; if (slide) slide.input.value = x; st.setPlay(false); }
    return v; }

  /* ===== 🌊 Tides ===== */
  function tides(K, ui, C) { const T = K.THREE, S = new T.Scene(), MD = 6, AM = 0.10, AS = 0.046, PIN = [30.29, -81.39], st = { t: 0.18, play: true, speed: 0.25 };
    S.add(K.stars(1500, 1500, 13)); MM.sunLight(K, S, 100, 0.22); const sun = K.glow(MM.SUNG, 90); sun.position.set(-600, 0, 0); S.add(sun);
    const earth = new T.Mesh(new T.SphereGeometry(1, 96, 64), MM.earthMat(K)); S.add(earth);
    const pin = new T.Mesh(new T.SphereGeometry(0.035, 12, 8), new T.MeshBasicMaterial({ color: 0xff3b30 })); pin.position.set(...M3D.ll(PIN[0], PIN[1], 1.01)); earth.add(pin);
    const pinStick = K.line([M3D.ll(PIN[0], PIN[1], 1.0), M3D.ll(PIN[0], PIN[1], 1.18)], 0xff3b30, 1); earth.add(pinStick);
    const wg = new T.SphereGeometry(1, 96, 64), base = wg.attributes.position.array.slice(), wpos = wg.attributes.position;
    const water = new T.Mesh(wg, new T.MeshStandardMaterial({ color: 0x3fa0ff, transparent: true, opacity: 0.5, roughness: 0.3, metalness: 0, depthWrite: false })); S.add(water);
    const moon = new T.Mesh(new T.SphereGeometry(0.2727 * 1.4, 48, 32), MM.moonMat(K, { bumpScale: 0.6 })); S.add(moon); const orb = K.circle(MD, 0x5d6bc0, 0.5); S.add(orb);
    const mline = K.line([[0, 0, 0], [1, 0, 0]], 0x9fe0ff, 0.6, [0.2, 0.15]); S.add(mline);
    const P2 = x => (3 * x * x - 1) / 2, mdir = new T.Vector3(), sdir = new T.Vector3(-1, 0, 0);
    const D = t => TAU * t / P, rot = t => TAU * t + 0.2;
    // tide at the pin (relative units) for day t
    const pinDir = (t, out) => { const v3 = new T.Vector3(...M3D.ll(PIN[0], PIN[1], 1)); return v3.applyAxisAngle(new T.Vector3(0, 1, 0), rot(t)); };
    const mAt = t => { const a = Math.PI + D(t); return new T.Vector3(Math.cos(a), 0, -Math.sin(a)); };
    const hAt = t => { const n = pinDir(t); return AM * P2(n.dot(mAt(t))) + AS * P2(n.dot(sdir)); };
    const FT = 5.4 / ((AM + AS) * 1.5 * Math.cos(PIN[0] * D2R) ** 2 * 1.0 || 1); // spring range at the pin ≈ 5.4 ft (NOAA Mayport, FL)
    const ft = h => h * FT;
    let slide = null;
    const v = { scene: S, home: { th: 0.0, ph: 1.15, d: 12, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 2.5, dMax: 70, phMin: -1.45, phMax: 1.5 }, cam: { fov: 45 },
      hint: 'Watch the red pin ride under the two bulges · drag to turn · pinch to zoom',
      strip: { h: 92, draw(g, w, h) { chart(g, w, h); } },
      scale: ['The water bulges are drawn thousands of times taller than real. In the open ocean the real bulge is only about 2 feet.', 'This is the simple “two bulges” picture. Real tides are bent by coasts, ocean basins and the sea floor, so real high tide times and heights vary from place to place.', 'The chart uses this simple model scaled so a spring tide at Jacksonville Beach is about 5½ ft from low to high (close to NOAA’s numbers there); exact times will differ from real tide tables.', 'The Moon is drawn much closer and bigger than real.'],
      tools() { MM.playBtn(ui, st); ui.slider('⏩', 0, 100, 1, 30, x => { st.speed = 0.05 * Math.pow(40, x / 100); const hps = st.speed * 24; return (hps < 10 ? hps.toFixed(1) : Math.round(hps)) + ' h/s'; }, 'Speed in hours per second');
        slide = ui.slider('📅 Day', 0, P, 0.02, st.t, x => { st.t = x; return x.toFixed(1); }, 'Day of the Moon month');
        ui.btn('🌕🌑 Spring tide', () => { setT(P / 2 + 0.18); SAY('moon3d', 'spring'); }, 'm3-spring'); ui.btn('🌓 Neap tide', () => { setT(P / 4 + 0.18); SAY('moon3d', 'neap'); }, 'm3-neap'); },
      act(k) { if (k === 'spring') setT(P / 2 + 0.18); if (k === 'neap') setT(P / 4 + 0.18); SAY('moon3d', k); },
      update(dt) { if (st.play) { st.t = (st.t + dt * st.speed) % P; if (slide && !C.st.dragging) slide.input.value = st.t; } if (slide) slide.querySelector('output').textContent = st.t.toFixed(1);
        earth.rotation.y = rot(st.t); const m = mAt(st.t); mdir.copy(m); moon.position.copy(m).multiplyScalar(MD); moon.rotation.y = Math.PI + D(st.t) + Math.PI;
        K.setLine(mline, [new T.Vector3(), moon.position.clone()]);
        for (let i = 0; i < wpos.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], cm = x * m.x + z * m.z, cs = -x; const r = 1.012 + AM * P2(cm) + AS * P2(cs); wpos.setXYZ(i, x * r, y * r, z * r); }
        wpos.needsUpdate = true; wg.computeVertexNormals(); },
      labels() { const m = mdir; return [{ pos: moon.position.clone().add(new T.Vector3(0, -0.6, 0)), txt: '🌙 Moon', cls: 'c big' }, { pos: new T.Vector3(-4.4, 0, 0), txt: '☀️ to the Sun', cls: 'y' },
        { pos: m.clone().multiplyScalar(1.45), txt: '🌊 high tide', cls: 'c', msg: 'A bulge of water on the side facing the Moon: the Moon pulls this water a bit harder than it pulls Earth.' }, { pos: m.clone().multiplyScalar(-1.45), txt: '🌊 high tide', cls: 'c', msg: 'A bulge on the far side too! Here the Moon pulls the water a bit LESS than it pulls Earth, so the water gets left behind.' },
        { pos: pin.getWorldPosition(new T.Vector3()).multiplyScalar(1.2), txt: '📍 Jacksonville Beach', cls: 'r', dy: -24, msg: 'Jacksonville Beach, Florida: about 2 high tides and 2 low tides each day, because Earth spins under both bulges.' }]; },
      read() { const h = hAt(st.t), r = Math.cos(2 * D(st.t)), kind = r > 0.6 ? '🌕🌑 Spring tide: extra high highs and extra low lows' : r < -0.6 ? '🌓 Neap tide: small tides' : 'In between spring and neap';
        let nt = st.t, best = null; for (let i = 1; i < 60; i++) { const a = st.t + i * 0.0125, h0 = hAt(a - 0.0125), h1 = hAt(a), h2 = hAt(a + 0.0125); if (h1 >= h0 && h1 >= h2) { best = a; break; } }
        const hrs = best != null ? (best - st.t) * 24 : null, rising = hAt(st.t + 0.01) > h;
        return `<div class="m3-mod">🌙 Moon · Tides</div><div class="m3-big">📍 ${ft(h) >= 0 ? '+' : ''}${ft(h).toFixed(1)} ft ${rising ? '⬆️ rising' : '⬇️ falling'}</div><div>${kind}</div><div>Next high tide in about <b>${hrs != null ? (hrs < 1 ? Math.round(hrs * 60) + ' min' : hrs.toFixed(1) + ' h') : '…'}</b></div>`; } };
    function chart(g, w, h) { g.fillStyle = 'rgba(8,12,40,.82)'; K.rr(g, 0, 0, w, h, 12); g.fill(); const x0 = 64, x1 = w - 10, y0 = 14, y1 = h - 18, mid = (y0 + y1) / 2, span = 2, a = st.t - 0.5;
      const sx = t => x0 + (t - a) / span * (x1 - x0), FTMAX = 4, sy = f => mid - f / FTMAX * (y1 - y0) / 2;
      g.font = '11px sans-serif'; g.fillStyle = '#cfd6ff'; g.textAlign = 'left'; g.fillText('📍 tide (ft)', 6, 16); g.fillText('48 hours', 6, h - 6);
      g.strokeStyle = 'rgba(160,175,255,.25)'; g.lineWidth = 1; [-2, 0, 2].forEach(f => { g.beginPath(); g.moveTo(x0, sy(f)); g.lineTo(x1, sy(f)); g.stroke(); g.textAlign = 'right'; g.fillText((f > 0 ? '+' : '') + f, x0 - 4, sy(f) + 4); });
      for (let d = Math.ceil(a); d < a + span; d++) { g.strokeStyle = 'rgba(255,210,63,.25)'; g.beginPath(); g.moveTo(sx(d), y0); g.lineTo(sx(d), y1); g.stroke(); }
      g.strokeStyle = '#3fa0ff'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= 240; i++) { const t = a + i / 240 * span, y = sy(ft(hAt(t))); i ? g.lineTo(sx(t), y) : g.moveTo(sx(t), y); } g.stroke();
      const nx = sx(st.t); g.strokeStyle = '#ff3b30'; g.lineWidth = 2; g.beginPath(); g.moveTo(nx, y0 - 4); g.lineTo(nx, y1 + 4); g.stroke(); g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(nx, sy(ft(hAt(st.t))), 5, 0, 7); g.fill(); g.textAlign = 'center'; g.fillText('now', nx, h - 4); }
    function setT(t) { st.t = t; if (slide) slide.input.value = t; }
    return v; }

  Object.assign(MM, { formation, tides });
})();
