/* Tab 8 "Spacetime": the planets orbit (same physics.js N-body sim) on a stretchy 3D grid. Heavier things make deeper dips.
   It is a picture to help kids think about gravity: a visual analogy, NOT real curvature, NOT to scale.
   Dip depth (grid units) = 16 × (m / M_sun)^(1/4)   (monotonic: more mass -> deeper dip)
   Dip shape: z(r) = −depth × w / √(r² + w²),  w = 2 + 5 × (m / M_sun)^(1/4); all dips add up.
   Distances use a √ squeeze like Planet Lab (planets placed exactly as in v2). v3: Pluto (dwarf planet) rides its real orbit, tilted 17° out of
   the sheet: angle above/below the sheet is true, distance squeezed like everything else. three.js r170 is vendored in vendor/ and only loaded when this tab opens. */
(function () {
  'use strict';
  const D = window.PlanetData, T = window.Tex, L = () => window.SpaceLab;
  const DEPTH_K = 16, WIDTH_A = 2, WIDTH_B = 5, EXT = 44, N = 156, INNER = 3.2, SPAN = 30;
  const q = m => Math.pow(m, 0.25);
  const depthOf = m => DEPTH_K * q(m), widthOf = m => WIDTH_A + WIDTH_B * q(m);
  const radiusOf = (p) => p.key === 'sun' ? 1.7 : 0.36 * Math.pow(p.rMean / 6371, 0.45);
  const placeR = r => INNER + SPAN * Math.sqrt(r / 30.5);
  let threeP = null; const loadThree = () => threeP || (threeP = import('./vendor/three.module.min.js'));
  function webgl() { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
  if (typeof window !== 'undefined') window.SpacetimeMath = { depthOf, widthOf, DEPTH_K };

  SCENES.spacetime = () => {
    hint('Drag to turn · pinch to zoom · two fingers to slide or tilt · tap a ball!');
    const wrap = document.getElementById('stageWrap'), Panel = L().Panel;
    const sys = P.init(P.makeSolarSystem(1)), bs = sys.bodies, info = bs.map(b => D.byName(b.name));
    // Pluto: a test particle on its real Kepler orbit (mass too small to matter for the planets). It gets a (tiny) dip like everyone else.
    const PLU = D.byName('Pluto'), PI_ = info.length, pluM = PLU.mass / D.SUN.mass; info.push(PLU);
    const pluXYZ = () => D.keplerPos(PLU.orbit, sys.t, PLU.orbitDays);
    const squeeze = (q) => { const r = Math.hypot(q[0], q[1], q[2]), s = placeR(r) / r; return [q[0] * s, -q[1] * s, q[2] * s]; }; // [x, z(screen), up]: angle from the Sun kept, distance squeezed
    let dps = 10, paused = false, hidden = document.hidden, last = performance.now();
    const cam = { th: -0.6, ph: 1.14, d: 72, tx: 0, tz: 0 }, goal = { ...cam }, HOME = { th: -0.6, ph: 1.14, d: 72, tx: 0, tz: 0 };
    const preset = (o) => Object.assign(goal, o);
    slider('⏩ Speed', 1, 200, 1, 10, v => { dps = v; return v + ' days/s'; });
    const pb = btn('⏸️ Pause', () => { paused = !paused; pb.textContent = paused ? '▶️ Play' : '⏸️ Pause'; });
    btn('⬇️ Top', () => preset({ ph: 0.06, d: 94 })); btn('➡️ Side', () => preset({ ph: 1.42, d: 80 })); btn('↘️ Tilted', () => preset({ ph: 1.14, d: 70 })); btn('↺ Reset', () => preset({ ...HOME }));
    scaleInfo(['A picture idea (analogy), not real curved space.', 'Not to scale: distances squeezed (√), balls drawn much bigger.', 'Dip depth = 16 × (mass ÷ Sun\'s mass)^¼, so even small worlds make a dent.', 'Pluto: its true 17° tilt, distance squeezed (√).', 'Faint rings (Jupiter, Uranus, Neptune) are drawn brighter.']);
    const onVis = () => { hidden = document.hidden; last = performance.now(); }; document.addEventListener('visibilitychange', onVis);
    const step = (dt) => { if (paused || hidden) return; const adv = dps * dt, n = Math.ceil(adv / 0.25); for (let i = 0; i < n; i++) P.verletStep(sys, adv / n); };
    const pos = () => { const a = bs.map((b, i) => { if (i === 0) return [0, 0]; const x = b.x - bs[0].x, y = b.y - bs[0].y, r = Math.hypot(x, y), s = placeR(r) / r; return [x * s, -y * s]; }); const q = squeeze(pluXYZ()); a.push([q[0], q[1], q[2]]); return a; };
    const height = (x, z, P2) => { let h = 0; for (let i = 0; i < P2.length; i++) { const dx = x - P2[i][0], dz = z - P2[i][1], w = WD[i]; h -= DD[i] * w / Math.sqrt(dx * dx + dz * dz + w * w); } return h; };
    const DD = bs.map(b => depthOf(b.m)).concat(depthOf(pluM)), WD = bs.map(b => widthOf(b.m)).concat(widthOf(pluM));
    const sunH = (x, z) => -DD[0] * WD[0] / Math.sqrt(x * x + z * z + WD[0] * WD[0]);
    const openP = n => Panel.open(n, { mode: 'spacetime', onClose: () => {}, onOpen: nm => L().tapCount(nm, 'spacetime') });

    // ---- 2D fallback (no WebGL): same grid and dips, drawn with lines on the normal canvas ----
    if (!webgl()) return fallback();
    const st = { ready: false, err: null };
    const canvas = document.createElement('canvas'); canvas.id = 'stCanvas'; wrap.insertBefore(canvas, wrap.children[1]);
    const labels = info.map(p => { const d = document.createElement('div'); d.className = 'st-label' + (p.dwarf ? ' dwarf' : ''); d.textContent = p.dwarf ? p.name + ' (dwarf planet)' : p.name; wrap.appendChild(d); return d; });
    loadThree().then(THREE => { if (st.dead) return; try { build(THREE); } catch (e) { st.err = e; console.warn(e); } }).catch(e => { st.err = e; console.warn('three.js failed to load', e); });

    let R3 = null;
    function build(THREE) {
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setClearColor(0x050824, 1); renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, 0.5, 900);
      scene.add(new THREE.AmbientLight(0xffffff, 0.28)); const sunLight = new THREE.PointLight(0xffffff, 2.6, 0, 0); scene.add(sunLight);
      // stars
      { const g = new THREE.BufferGeometry(), a = new Float32Array(1800 * 3); for (let i = 0; i < 1800; i++) { const u = Math.random() * 2 - 1, t = Math.random() * 6.283, r = 400; a[i * 3] = r * Math.sqrt(1 - u * u) * Math.cos(t); a[i * 3 + 1] = r * u; a[i * 3 + 2] = r * Math.sqrt(1 - u * u) * Math.sin(t); }
        g.setAttribute('position', new THREE.BufferAttribute(a, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false }))); }
      // grid (vertex heights + colours updated every frame)
      const V = (N + 1) * (N + 1), gp = new Float32Array(V * 3), gc = new Float32Array(V * 3), idx = [];
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const k = j * (N + 1) + i; gp[k * 3] = -EXT + 2 * EXT * i / N; gp[k * 3 + 2] = -EXT + 2 * EXT * j / N; }
      const every = 2; // draw every 2nd row/column as a line, with full resolution along it
      for (let j = 0; j <= N; j += every) for (let i = 0; i < N; i++) idx.push(j * (N + 1) + i, j * (N + 1) + i + 1);
      for (let i = 0; i <= N; i += every) for (let j = 0; j < N; j++) idx.push(j * (N + 1) + i, (j + 1) * (N + 1) + i);
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3)); gg.setAttribute('color', new THREE.BufferAttribute(gc, 3)); gg.setIndex(idx);
      const grid = new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 })); scene.add(grid);
      // bodies
      const FLAT = { sun: 0xffb030, mercury: 0x9a948c, venus: 0xe0c088, earth: 0x3a70c0, mars: 0xc0643a, jupiter: 0xd8b890, saturn: 0xe0c890, uranus: 0xa8dce4, neptune: 0x3c64c8, pluto: 0xd2b49a };
      const meshes = info.map(p => { const r = radiusOf(p), geo = new THREE.SphereGeometry(r, 48, 32);
        const mat = p.key === 'sun' ? new THREE.MeshBasicMaterial({ color: 0xffffff }) : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
        mat.color.setHex(FLAT[p.key]); const holder = new THREE.Group(), m = new THREE.Mesh(geo, mat); holder.rotation.z = (p.tilt || 0) * Math.PI / 180; holder.add(m); scene.add(holder);
        const RP = T.RING_KEYS && T.RING_KEYS.includes(p.key) ? T.ringProfile(p.key) : null; // v5: rings on all four giants (faint ones drawn brighter, see ⓘ Scale)
        if (RP) { const rg = new THREE.RingGeometry(r * RP.inn, r * RP.out, 96, 1), uv = rg.attributes.uv, ps = rg.attributes.position;
          for (let i = 0; i < uv.count; i++) { const d = Math.hypot(ps.getX(i), ps.getY(i)); uv.setXY(i, (d - r * RP.inn) / (r * (RP.out - RP.inn)), 0.5); }
          const rt = new THREE.CanvasTexture(T.ring(p.key)); rt.colorSpace = THREE.SRGBColorSpace; const ring = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: rt, transparent: true, opacity: p.key === 'saturn' ? 1 : 0.9, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.name = 'rings-' + p.key; holder.add(ring); }
        if (p.key === 'sun') { const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(THREE), color: 0xffb040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.set(r * 6, r * 6, 1); holder.add(glow); }
        return { holder, m, mat, r, key: p.key, texV: -1, rot: 0 }; });
      // Pluto's whole orbit (bright above the sheet, dim below), a dropline from Pluto to the sheet, and Neptune's orbit drawn on the sheet so you can see Pluto cut inside it
      const NO = 360, op = new Float32Array((NO + 1) * 3), oc = new Float32Array((NO + 1) * 3), pathUp = [];
      for (let i = 0; i <= NO; i++) { const q = squeeze(D.keplerPos(PLU.orbit, i / NO * PLU.orbitDays, PLU.orbitDays)); pathUp.push(q); const up = q[2] >= 0; op[i * 3] = q[0]; op[i * 3 + 2] = q[1]; oc.set(up ? [1, 0.72, 0.95] : [0.5, 0.36, 0.62], i * 3); }
      const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.BufferAttribute(op, 3)); og.setAttribute('color', new THREE.BufferAttribute(oc, 3)); scene.add(new THREE.Line(og, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95 })));
      const nep = P.PLANETS.find(q => q.name === 'Neptune'), np = new Float32Array((NO + 1) * 3);
      for (let i = 0; i <= NO; i++) { const th = i / NO * 2 * Math.PI, rr = nep.a * (1 - nep.e * nep.e) / (1 + nep.e * Math.cos(th)), w = nep.w * P.DEG, x = rr * Math.cos(th + w), y = rr * Math.sin(th + w), s = placeR(rr) / rr; np[i * 3] = x * s; np[i * 3 + 2] = -y * s; }
      const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(np, 3)); scene.add(new THREE.Line(ng, new THREE.LineBasicMaterial({ color: 0x7f9bff, transparent: true, opacity: 0.55 })));
      const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)); const drop = new THREE.Line(dg, new THREE.LineDashedMaterial({ color: 0xe9c8ff, dashSize: 0.35, gapSize: 0.3, transparent: true, opacity: 0.8 })); scene.add(drop);
      R3 = { THREE, renderer, scene, camera, grid, gg, gp, gc, meshes, sunLight, w: 0, h: 0, ox: 0, oy: 0, og, ng, dg, drop, pathUp, NO };
      st.ready = true; T.warm(info.map(p => p.key));
    }
    function glowTex(THREE) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, 'rgba(255,220,140,1)'); gr.addColorStop(0.3, 'rgba(255,170,60,.45)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

    function render3(dt) {
      const { THREE, renderer, camera, gp, gc, gg, meshes } = R3, rect = wrap.getBoundingClientRect(), w = Math.round(rect.width), h = Math.round(rect.height);
      // keep the picture centred in the part the panel leaves free
      let ox = 0, oy = 0; if (Panel.isOpen()) { if (Panel.el.classList.contains('land')) ox = (Panel.el.offsetWidth + 16) / 2; else oy = (Panel.el.offsetHeight + 16) / 2; }
      R3.ox += (ox - R3.ox) * Math.min(1, dt * 6); R3.oy += (oy - R3.oy) * Math.min(1, dt * 6);
      if (w !== R3.w || h !== R3.h) { renderer.setSize(w, h, false); R3.w = w; R3.h = h; }
      camera.aspect = w / h; camera.setViewOffset(w, h, R3.ox, R3.oy, w, h); camera.updateProjectionMatrix();
      const k = Math.min(1, dt * 5); ['th', 'ph', 'd', 'tx', 'tz'].forEach(c => cam[c] += (goal[c] - cam[c]) * k);
      camera.position.set(cam.tx + cam.d * Math.sin(cam.ph) * Math.sin(cam.th), cam.d * Math.cos(cam.ph), cam.tz + cam.d * Math.sin(cam.ph) * Math.cos(cam.th)); camera.lookAt(cam.tx, -5, cam.tz);
      const P2 = pos(), sunD = DD[0];
      for (let v = 0, n = gp.length / 3; v < n; v++) { const x = gp[v * 3], z = gp[v * 3 + 2], y = height(x, z, P2); gp[v * 3 + 1] = y; const t = Math.min(1, -y / sunD), e = Math.max(0, 1 - Math.hypot(x, z) / (EXT * 1.02));
        gc[v * 3] = (0.2 + 0.8 * t) * (0.35 + 0.65 * e); gc[v * 3 + 1] = (0.3 + 0.35 * t) * (0.35 + 0.65 * e); gc[v * 3 + 2] = (0.85 - 0.55 * t) * (0.35 + 0.65 * e); }
      gg.attributes.position.needsUpdate = true; gg.attributes.color.needsUpdate = true;
      { const op = R3.og.attributes.position.array, np = R3.ng.attributes.position.array; for (let i = 0; i <= R3.NO; i++) { const q = R3.pathUp[i]; op[i * 3 + 1] = sunH(q[0], q[1]) + q[2]; np[i * 3 + 1] = sunH(np[i * 3], np[i * 3 + 2]) + 0.05; }
        R3.og.attributes.position.needsUpdate = true; R3.ng.attributes.position.needsUpdate = true; }
      meshes.forEach((o, i) => { const [x, z] = P2[i], base = height(x, z, P2), y = i === PI_ ? base + P2[i][2] : base + o.r * 0.9; o.holder.position.set(x, y, z); if (i === 0) R3.sunLight.position.set(x, y, z);
        if (i === PI_) { const a = R3.dg.attributes.position.array; a.set([x, y, z, x, base, z]); R3.dg.attributes.position.needsUpdate = true; R3.drop.computeLineDistances(); }
        o.rot += (paused ? 0 : dt) * Math.abs(L().spinRate(info[i])); o.m.rotation.y = o.rot;
        if (T.has(o.key) && o.texV !== T.version(o.key)) { o.texV = T.version(o.key); if (o.mat.map) o.mat.map.dispose(); const tx = new THREE.CanvasTexture(T.get(o.key)); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; o.mat.map = tx; o.mat.color.setHex(0xffffff); o.mat.needsUpdate = true; } });
      renderer.render(R3.scene, camera);
      // labels + tap targets
      const v3 = new THREE.Vector3(); st.hits = []; const placed = [];
      meshes.forEach((o, i) => { v3.copy(o.holder.position); const cdist = v3.distanceTo(camera.position); v3.project(camera); const sx = (v3.x + 1) / 2 * w, sy = (1 - v3.y) / 2 * h, vis = v3.z < 1;
        const pr = o.r / (cdist * Math.tan(camera.fov * Math.PI / 360)) * h / 2; const lab = labels[i];
        let ly = sy + pr + 4; const lw = labels[i].textContent.length * 8.5 + 6; if (vis) { for (let k = 0; k < 4 && placed.some(b => Math.abs(b.x - sx) < (b.w + lw) / 2 && Math.abs(b.y - ly) < 17); k++) ly += 17; placed.push({ x: sx, y: ly, w: lw }); }
        lab.style.display = vis ? '' : 'none'; lab.style.left = sx + 'px'; lab.style.top = ly + 'px'; lab.style.color = Panel.current() === info[i].name ? '#ffd23f' : '#fff';
        if (vis) st.hits.push({ name: info[i].name, x: sx, y: sy, r: Math.max(22, pr + 10), z: v3.z }); }); window.__stHits = st.hits;
      // names win over the top hint: fade the hint while any name sits under it
      L().fadeHint(labels.filter(l => l.style.display !== 'none').map(l => { const r = l.getBoundingClientRect(), wr = wrap.getBoundingClientRect(); return { x0: r.left - wr.left, x1: r.right - wr.left, y0: r.top - wr.top, y1: r.bottom - wr.top }; }));
    }

    // ---- touch / mouse controls on the WebGL canvas ----
    const ptrs = new Map(); let g2 = null, g1 = null;
    const P_ = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, P_(e));
      if (ptrs.size === 1) g1 = { ...P_(e), t: performance.now(), moved: false, btn: e.button, shift: e.shiftKey };
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; g2 = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, mode: null, spreadX: Math.abs(a.x - b.x) > Math.abs(a.y - b.y), d0: goal.d }; if (g1) g1.moved = true; } });
    canvas.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; const prev = ptrs.get(e.pointerId), p = P_(e); ptrs.set(e.pointerId, p);
      if (ptrs.size >= 2 && g2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = mx - g2.mx, dy = my - g2.my;
        goal.d = Math.max(14, Math.min(150, g2.d0 * g2.d / Math.max(d, 1)));
        if (!g2.mode && Math.hypot(dx, dy) > 10) g2.mode = (g2.spreadX && Math.abs(dy) > Math.abs(dx) * 1.5) ? 'tilt' : 'pan';
        if (g2.mode === 'tilt') goal.ph = Math.max(0.05, Math.min(1.48, goal.ph - dy * 0.006));
        if (g2.mode === 'pan') pan(dx, dy);
        g2.mx = mx; g2.my = my; return; }
      if (!g1) return; const dx = p.x - prev.x, dy = p.y - prev.y; if (Math.hypot(p.x - g1.x, p.y - g1.y) > 8) g1.moved = true;
      if (g1.btn === 2 || g1.shift) pan(dx, dy); else { goal.th -= dx * 0.008; goal.ph = Math.max(0.05, Math.min(1.48, goal.ph - dy * 0.006)); } });
    const end = e => { if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId);
      if (ptrs.size < 2) g2 = null;
      if (ptrs.size === 0 && g1) { if (!g1.moved && performance.now() - g1.t < 400 && e.type === 'pointerup') pick(P_(e)); g1 = null; } };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', e => { e.preventDefault(); goal.d = Math.max(14, Math.min(150, goal.d * Math.exp(e.deltaY * 0.0012))); }, { passive: false });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    function pan(dx, dy) { const s = goal.d * 0.0016, c = Math.cos(cam.th), sn = Math.sin(cam.th); goal.tx -= (dx * c + dy * sn * 1) * s; goal.tz -= (-dx * sn + dy * c) * s; goal.tx = Math.max(-40, Math.min(40, goal.tx)); goal.tz = Math.max(-40, Math.min(40, goal.tz)); }
    function pick(p) { let best = null, bd = 1e9; (st.hits || []).forEach(h => { const d = Math.hypot(p.x - h.x, p.y - h.y); if (d < h.r && d < bd) { bd = d; best = h; } }); if (best) openP(best.name); }

    const S = { draw() { const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; step(dt);
        if (st.err) { if (!S.fb) { S.fb = fallback(true); } S.fb.draw(); return; }
        if (!st.ready) { starfield(0.5); text('Loading the 3D view…', W / 2, H / 2, 20, '#cfd6ff'); return; }
        render3(dt); },
      leave() { st.dead = true; document.getElementById('hint').style.opacity = ''; document.removeEventListener('visibilitychange', onVis); Panel.close(true); canvas.remove(); labels.forEach(l => l.remove());
        if (R3) { R3.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); R3.renderer.dispose(); R3.renderer.forceContextLoss && R3.renderer.forceContextLoss(); R3 = null; } } };
    return S;

    // 2D fallback: oblique view of the same grid, drawn on the main 2D canvas
    function fallback(inner) {
      if (!inner) toast('No 3D on this device: showing a flat drawing instead');
      const F = { hits: [], draw() { if (!inner) { const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; step(dt); }
        starfield(0.5); const P2 = pos(), s = Math.min(W, H * 1.6) / (2 * EXT) * 0.95, cx = W / 2, cy = H * 0.45, pr = (x, z, y) => [cx + (x - z) * s * 0.7, cy + (x + z) * s * 0.36 - y * s * 1.4];
        ctx.lineWidth = 1; for (let pass = 0; pass < 2; pass++) for (let a = -EXT; a <= EXT; a += 2) { ctx.beginPath(); for (let b = -EXT; b <= EXT; b += 0.75) { const [x, z] = pass ? [a, b] : [b, a], [X, Y] = pr(x, z, height(x, z, P2)); b === -EXT ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); } ctx.strokeStyle = 'rgba(110,140,255,.45)'; ctx.stroke(); }
        F.hits = []; P2.forEach((q2, i) => { const p = info[i], y = height(q2[0], q2[1], P2) + (q2[2] || 0), [X, Y] = pr(q2[0], q2[1], y), r = Math.max(4, radiusOf(p) * s * 1.1);
          T.drawSphere(ctx, p.key, X, Y - r, r, { dpr: Math.min(DPR, 2), light: p.key === 'sun' ? null : Math.atan2(pr(0, 0, 0)[1] - Y, pr(0, 0, 0)[0] - X) }); L().label(ctx, p.dwarf ? p.name + ' (dwarf planet)' : p.name, X, Y + 14, 13, p.dwarf ? '#e9d3ff' : '#fff'); F.hits.push({ name: p.name, x: X, y: Y - r, r: Math.max(22, r + 8) }); }); },
        down(p) { let best = null, bd = 1e9; F.hits.forEach(h => { const d = Math.hypot(p.x - h.x, p.y - h.y); if (d < h.r && d < bd) { bd = d; best = h; } }); if (best) openP(best.name); },
        leave() { document.getElementById('hint').style.opacity = ''; document.removeEventListener('visibilitychange', onVis); Panel.close(true); } };
      if (!inner) hint('Tap a ball to learn about it! (flat drawing, no 3D here)');
      return F;
    }
  };
})();
