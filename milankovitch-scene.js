/* Module 9 three.js views. MKScene.create(THREE, canvas) builds all four cycle views once; render(view) draws the one in view.cyc.
   Ecliptic coordinates (x, y, z = ecliptic north) map to three.js as (x, z, -y), so "up" on screen is ecliptic north. */
(function () {
  'use strict';
  const V = window.MKV, MK = V.MK, R = V.R, T = () => window.Tex;
  function texFrom(THREE, draw, n) { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  const glow = (THREE, inner) => texFrom(THREE, (g, n) => { const h = n / 2, gr = g.createRadialGradient(h, h, 2, h, h, h); gr.addColorStop(0, inner); gr.addColorStop(0.3, 'rgba(255,190,90,.45)'); gr.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, n, n); }, 128);
  const starTex = THREE => texFrom(THREE, (g, n) => { const h = n / 2, gr = g.createRadialGradient(h, h, 1, h, h, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,255,255,.9)'); gr.addColorStop(0.45, 'rgba(170,200,255,.25)'); gr.addColorStop(1, 'rgba(150,180,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, n, n); }, 64);

  // Ice drawing: land (read from the Earth texture) north of an edge latitude turns white. The edge reaches farther south over
  // North America than Europe, and least over Siberia, like the last ice age. It is a drawing driven by MK.iceEdge(t).
  let landMask = null;
  function makeMask() { if (landMask || !T().has('earth')) return; try { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.drawImage(T().get('earth'), 0, 0, 512, 256);
    const d = g.getImageData(0, 0, 512, 256).data; landMask = new Uint8Array(512 * 256); for (let i = 0; i < landMask.length; i++) { const r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2]; landMask[i] = (b > r * 1.12 && b > gg * 0.98) ? 0 : 1; } } catch (e) { landMask = new Uint8Array(0); } }
  function paintIce(c, edge) { const g = c.getContext('2d'), im = g.createImageData(512, 256), d = im.data, grow = MK.clamp((MK.ICE_EDGE_NONE - edge) / (MK.ICE_EDGE_NONE - MK.ICE_EDGE_MAX), 0, 1);
    for (let y = 0; y < 128; y++) { const lat = 90 - (y + 0.5) * 180 / 256;
      for (let x = 0; x < 512; x++) { const lon = (x + 0.5) * 360 / 512 - 180, i = y * 512 + x, region = lon > -170 && lon < -50 ? 0 : lon >= -50 && lon < 70 ? 8 : 20;
        const e = Math.min(80, edge + region * grow + 2.2 * Math.sin(lon * R * 5) + 1.3 * Math.sin(lon * R * 11 + 1)), land = landMask && landMask.length ? landMask[i] : 1;
        let a = 0; if (land && lat > e) a = 0.95; else if (land && lat > e - 1.5) a = 0.95 * (lat - e + 1.5) / 1.5; else if (!land && lat > e + 7) a = 0.7;
        if (a) { d[i * 4] = 236; d[i * 4 + 1] = 246; d[i * 4 + 2] = 255; d[i * 4 + 3] = Math.round(a * 255); } } }
    g.putImageData(im, 0, 0); }

  function create(THREE, canvas) {
    const v3e = e => new THREE.Vector3(e[0], e[2], -e[1]);
    const line = (pts, mat) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
    const ring = (r, n, y) => { const a = []; for (let i = 0; i <= n; i++) { const q = i / n * 2 * Math.PI; a.push(new THREE.Vector3(r * Math.cos(q), y || 0, r * Math.sin(q))); } return a; };
    const dashed = (pts, col, ds, gs) => { const l = line(pts, new THREE.LineDashedMaterial({ color: col, dashSize: ds, gapSize: gs })); l.computeLineDistances(); return l; };
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setClearColor(0x050824, 1); renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, 0.5, 3000);
    const amb = new THREE.AmbientLight(0xffffff, 0.42), sun = new THREE.DirectionalLight(0xffffff, 2.8), sunPt = new THREE.PointLight(0xffffff, 0, 0, 0);
    scene.add(amb, sun, sun.target, sunPt);
    { const n = 1500, a = new Float32Array(n * 3); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < n; i++) { const u = rnd() * 2 - 1, q = rnd() * 6.283, r = 1400, k = Math.sqrt(1 - u * u); a.set([r * k * Math.cos(q), r * u, r * k * Math.sin(q)], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0x8890c0, size: 1.3, sizeAttenuation: false }))); }
    const sTex = starTex(THREE), sunGlow = glow(THREE, 'rgba(255,230,160,1)');
    const iceC = document.createElement('canvas'); iceC.width = 512; iceC.height = 256; const iceTex = new THREE.CanvasTexture(iceC); iceTex.colorSpace = THREE.SRGBColorSpace;
    const earthMats = [];
    function earth(r) { const holder = new THREE.Group(), spin = new THREE.Group(); holder.add(spin); const mat = new THREE.MeshStandardMaterial({ color: 0x3a70c0, roughness: 0.95 }); earthMats.push(mat);
      spin.add(new THREE.Mesh(new THREE.SphereGeometry(r, 64, 40), mat), new THREE.Mesh(new THREE.SphereGeometry(r * 1.006, 64, 40), new THREE.MeshStandardMaterial({ map: iceTex, transparent: true, depthWrite: false, roughness: 0.6 })));
      return { holder, spin, r }; }
    function sunBall(r, glowSize) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), new THREE.MeshBasicMaterial({ color: 0xffd27a })); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunGlow, color: 0xffb040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(glowSize, glowSize, 1); m.add(s); return m; }
    const G = {};

    // 🌀 precession: Earth, its axis and cone, and a star "ceiling": every real star where its direction crosses the plane y = HC
    { const g = new THREE.Group(), HC = 30, RC = HC * Math.tan(42 * R), E = earth(4); g.add(E.holder);
      const ceil = new THREE.Mesh(new THREE.CircleGeometry(RC, 96), new THREE.MeshBasicMaterial({ color: 0x0b1550, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); ceil.rotation.x = Math.PI / 2; ceil.position.y = HC;
      g.add(ceil, line(ring(RC, 128, HC), new THREE.LineBasicMaterial({ color: 0x3a4380 })), dashed([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, HC, 0)], 0x7f88c4, 0.8, 0.6));
      g.add(line(ring(9, 96, 0), new THREE.LineBasicMaterial({ color: 0x4d5aa8 })));
      const stars = MK.STARS.map(s => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sTex, transparent: true, depthWrite: false })); const k = Math.max(0.7, 2.6 - 0.45 * s.v); sp.scale.set(k, k, 1); g.add(sp); return { s, sp }; });
      const axis = line([new THREE.Vector3(), new THREE.Vector3(0, 1, 0)], new THREE.LineBasicMaterial({ color: 0xffd23f })), axisS = line([new THREE.Vector3(), new THREE.Vector3(0, -1, 0)], new THREE.LineBasicMaterial({ color: 0xff7a7a }));
      const pathG = new THREE.BufferGeometry(); pathG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(241 * 3), 3)); pathG.setAttribute('color', new THREE.BufferAttribute(new Float32Array(241 * 3), 3));
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 96, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false }));
      const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(THREE, 'rgba(255,240,120,1)'), color: 0xffe066, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); mark.scale.set(4, 4, 1);
      const dotT = glow(THREE, 'rgba(255,255,255,1)'), dots = Array.from({ length: 81 }, () => { const d = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotT, transparent: true, depthWrite: false })); d.scale.set(0.9, 0.9, 1); g.add(d); return d; });
      g.add(axis, axisS, new THREE.Line(pathG, new THREE.LineBasicMaterial({ vertexColors: true })), cone, mark); scene.add(g);
      G.prec = { g, E, HC, RC, stars, axis, axisS, pathG, pathT: null, cone, mark, dots }; }
    // 📐 obliquity: big Earth tipped by the tilt, latitude rings that follow the tilt, the Sun going round once a "year"
    { const g = new THREE.Group(), E = earth(7), tilt = new THREE.Group(); g.add(tilt); tilt.add(E.holder);
      const mk = (col, op) => { const l = line(ring(1, 160, 0), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op })); tilt.add(l); return l; };
      const rings = { eq: mk(0xffffff, 0.75), tc: mk(0xffb070, 1), tcap: mk(0xffb070, 0.6), ac: mk(0x7fd3ff, 1), aac: mk(0x7fd3ff, 0.6) };
      tilt.add(line([new THREE.Vector3(0, -11, 0), new THREE.Vector3(0, 11, 0)], new THREE.LineBasicMaterial({ color: 0xffd23f })));
      g.add(dashed([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 12, 0)], 0xaab3e8, 0.6, 0.45), line(ring(46, 128, 0), new THREE.LineBasicMaterial({ color: 0x3a4380 })));
      const arcG = new THREE.BufferGeometry(); arcG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(33 * 3), 3)); g.add(new THREE.Line(arcG, new THREE.LineBasicMaterial({ color: 0xffd23f })));
      const sunM = sunBall(2.4, 16); g.add(sunM); scene.add(g); G.obl = { g, E, tilt, rings, sunM, arcG }; }
    // 🥚 eccentricity: Sun at a focus, Earth's oval (with Kepler motion), Venus (true orbit size), Jupiter (squeezed), tug arrows
    { const g = new THREE.Group(), A = 22, AV = A * 0.723, AJ = 46, sunM = sunBall(2.6, 18); g.add(sunM);
      const oG = new THREE.BufferGeometry(); oG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(257 * 3), 3)); g.add(new THREE.Line(oG, new THREE.LineBasicMaterial({ color: 0x7fd3ff })));
      g.add(dashed(ring(A, 128, 0), 0x55608f, 1, 1)); const axisL = line([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)], new THREE.LineDashedMaterial({ color: 0x7f88c4, dashSize: 0.8, gapSize: 0.6 })); g.add(axisL);
      const E = earth(1.5); g.add(E.holder);
      const ball = (r, col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })); g.add(m); return m; };
      const ven = ball(1.3, 0xe0c088), jup = ball(3.2, 0xd8b890); g.add(line(ring(AV, 128, 0), new THREE.LineBasicMaterial({ color: 0x8a7a50 })), line(ring(AJ, 160, 0), new THREE.LineBasicMaterial({ color: 0x8a6a40 })));
      const dot = col => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 10), new THREE.MeshBasicMaterial({ color: col })); g.add(m); return m; }, peri = dot(0xffd23f), aph = dot(0x7fd3ff);
      const tug = col => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 })), h = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 12), new THREE.MeshBasicMaterial({ color: col })); g.add(m, h); return { m, h }; };
      const tv = tug(0xffe08a), tj = tug(0xff9f43); scene.add(g); G.ecc = { g, A, AV, AJ, oG, E, ven, jup, peri, aph, axisL, tv, tj }; }
    // ❄️ all three: Earth seen from above the North Pole, with the 65°N ring and the model ice sheet
    { const g = new THREE.Group(), E = earth(8), tilt = new THREE.Group(); tilt.add(E.holder); g.add(tilt);
      tilt.add(line([new THREE.Vector3(0, -11, 0), new THREE.Vector3(0, 12, 0)], new THREE.LineBasicMaterial({ color: 0xffd23f })), line(ring(8.06 * Math.cos(65 * R), 160, 8.06 * Math.sin(65 * R)), new THREE.LineBasicMaterial({ color: 0xffd23f })));
      scene.add(g); G.all = { g, E, tilt }; }

    const S = { THREE, renderer, scene, camera, G, iceEdge: null, texV: -1, w: 0, h: 0, spin: 0, pulls: null };
    T().warm(['earth', 'venus', 'jupiter']);
    function textures() {
      if (T().has('earth') && S.texV !== T().version('earth')) { S.texV = T().version('earth'); const tx = new THREE.CanvasTexture(T().get('earth')); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
        earthMats.forEach(m => { if (m.map) m.map.dispose(); m.map = tx; m.color.setHex(0xffffff); m.needsUpdate = true; }); landMask = null; S.iceEdge = null; }
      [['venus', G.ecc.ven.material], ['jupiter', G.ecc.jup.material]].forEach(([k, m]) => { if (T().has(k) && m._v !== T().version(k)) { m._v = T().version(k); const tx = new THREE.CanvasTexture(T().get(k)); tx.colorSpace = THREE.SRGBColorSpace; if (m.map) m.map.dispose(); m.map = tx; m.color.setHex(0xffffff); m.needsUpdate = true; } });
    }
    function update(view, dt) {
      const { cyc, st } = view, t = st.t, o = MK.orbit(t); S.spin += dt * 0.35; textures(); makeMask();
      const edge = MK.iceEdge(t); if (S.iceEdge == null || Math.abs(edge - S.iceEdge) > 0.25) { S.iceEdge = edge; paintIce(iceC, edge); iceTex.needsUpdate = true; }
      V.ORDER.forEach(k => G[k].g.visible = k === cyc); sunPt.intensity = 0; sun.intensity = 2.8; amb.intensity = 0.4;
      if (cyc === 'prec') { const P = G.prec, ax = v3e(MK.poleVec(t)).normalize(); P.E.holder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax); P.E.spin.rotation.y = S.spin * 4;
        const hit = ax.clone().multiplyScalar(P.HC / ax.y); P.axis.geometry.setFromPoints([new THREE.Vector3(), hit]); P.axisS.geometry.setFromPoints([new THREE.Vector3(), ax.clone().multiplyScalar(-8)]); P.mark.position.copy(hit);
        const er = P.HC * Math.tan(o.eps * R); P.cone.scale.set(er, P.HC, er); P.cone.position.set(0, P.HC / 2, 0); P.cone.rotation.set(Math.PI, 0, 0);
        if (P.pathT == null || Math.abs(P.pathT - t) > 0.2) { P.pathT = t; const pa = P.pathG.attributes.position.array, ca = P.pathG.attributes.color.array, half = MK.PERIOD_AXIS / 2000;
          for (let i = 0; i <= 240; i++) { const tt = t - half + 2 * half * i / 240, q = v3e(MK.poleVec(MK.clamp(tt, MK.T0, MK.T1))).normalize(), s = P.HC / q.y; pa.set([q.x * s, P.HC + 0.05, q.z * s], i * 3); ca.set(tt > t ? [1, 0.85, 0.3] : [0.45, 0.5, 0.75], i * 3); }
          P.dots.forEach((d, j) => { const i = j * 3; d.position.set(pa[i * 3], P.HC + 0.08, pa[i * 3 + 2]); d.material.color.setRGB(ca[i * 3], ca[i * 3 + 1], ca[i * 3 + 2]); });
          P.pathG.attributes.position.needsUpdate = true; P.pathG.attributes.color.needsUpdate = true; P.pathG.computeBoundingSphere(); }
        const ps = MK.poleStar(t); P.stars.forEach(({ s, sp }) => { const d = v3e(MK.starVec(s, t)); sp.visible = d.y > Math.cos(42 * R); if (!sp.visible) return; sp.position.copy(d.multiplyScalar(P.HC / d.y)).setY(P.HC - 0.1); sp.material.color.setHex(s.name === ps.name ? 0xffe066 : 0xffffff); });
        sun.position.set(-40, 20, 30); }
      else if (cyc === 'obl') { const O = G.obl, epsV = st.oblX ? 23.3 + (o.eps - 23.3) * 5 : o.eps; O.tilt.rotation.set(0, 0, -epsV * R); O.E.spin.rotation.y = S.spin * 4;
        const rs = (l, lat) => { l.scale.setScalar(7.05 * Math.cos(lat * R)); l.position.y = 7.05 * Math.sin(lat * R); }; rs(O.rings.eq, 0); rs(O.rings.tc, epsV); rs(O.rings.tcap, -epsV); rs(O.rings.ac, 90 - epsV); rs(O.rings.aac, epsV - 90);
        // year 0 = March equinox. The axis tips toward +x, so the Sun is at +x on the June solstice (st.year = 0.25)
        const lam = st.year * 360, sx = Math.cos((lam - 90) * R), sz = -Math.sin((lam - 90) * R); O.sunM.position.set(46 * sx, 0, 46 * sz); sun.position.set(80 * sx, 0, 80 * sz); amb.intensity = 0.16;
        const pa = O.arcG.attributes.position.array; for (let i = 0; i <= 32; i++) { const q = epsV * R * i / 32; pa.set([10 * Math.sin(q), 10 * Math.cos(q), 0], i * 3); } O.arcG.attributes.position.needsUpdate = true; }
      else if (cyc === 'ecc') { const C = G.ecc, eV = st.exag ? Math.min(0.35, o.e * 5) : o.e, Lp = MK.mod(o.w, 360) * R, A = C.A, H = a => new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), pa = C.oG.attributes.position.array;
        for (let i = 0; i <= 256; i++) { const nu = i / 256 * 2 * Math.PI, r = A * (1 - eV * eV) / (1 + eV * Math.cos(nu)), p = H(Lp + nu).multiplyScalar(r); pa.set([p.x, p.y, p.z], i * 3); } C.oG.attributes.position.needsUpdate = true; C.oG.computeBoundingSphere();
        C.peri.position.copy(H(Lp).multiplyScalar(A * (1 - eV))); C.aph.position.copy(H(Lp + Math.PI).multiplyScalar(A * (1 + eV))); C.axisL.geometry.setFromPoints([C.peri.position, C.aph.position]); C.axisL.computeLineDistances();
        // Earth moves by Kepler's law: year fraction 0 = closest to the Sun
        const M = st.year * 2 * Math.PI; let E = M; for (let k = 0; k < 6; k++) E -= (E - eV * Math.sin(E) - M) / (1 - eV * Math.cos(E));
        const nu = 2 * Math.atan2(Math.sqrt(1 + eV) * Math.sin(E / 2), Math.sqrt(1 - eV) * Math.cos(E / 2)), ePos = H(Lp + nu).multiplyScalar(A * (1 - eV * Math.cos(E))); C.E.holder.position.copy(ePos); C.E.spin.rotation.y = S.spin * 4;
        const yrs = t * 1000 + st.year, vA = 2 * Math.PI * (yrs / 0.61520 + 0.2) /* made-up start places; Jupiter's (0.3) keeps it clear of the top-left readout at the default camera */, jA = 2 * Math.PI * (yrs / 11.862 + 0.3); C.ven.position.copy(H(vA).multiplyScalar(C.AV)); C.jup.position.copy(H(jA).multiplyScalar(C.AJ));
        // real pulls on Earth: mass (Sun = 1) / distance² in AU, with true orbit sizes and true stretch (Venus 0.723 AU, Jupiter 5.203 AU)
        let E2 = M; for (let k = 0; k < 6; k++) E2 -= (E2 - o.e * Math.sin(E2) - M) / (1 - o.e * Math.cos(E2));
        const eR = H(Lp + nu).multiplyScalar(1 - o.e * Math.cos(E2)), fV = 2.448e-6 / eR.distanceToSquared(H(vA).multiplyScalar(0.723)), fJ = 9.548e-4 / eR.distanceToSquared(H(jA).multiplyScalar(5.203)); S.pulls = { venus: fV, jupiter: fJ };
        const setTug = (tg, to, f) => { const dir = to.clone().sub(ePos).normalize(), k = Math.min(1.6, f / 5e-5), len = 2 + 9 * k, w = 0.12 + 0.3 * k; tg.m.scale.set(w, len, w); tg.m.position.copy(ePos).addScaledVector(dir, 1.8 + len / 2); tg.m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); tg.h.scale.set(w * 3, 1.4, w * 3); tg.h.position.copy(ePos).addScaledVector(dir, 2.5 + len); tg.h.quaternion.copy(tg.m.quaternion); };
        setTug(C.tv, C.ven.position, fV); setTug(C.tj, C.jup.position, fJ); sun.intensity = 0; sunPt.intensity = 3.2; sunPt.position.set(0, 0, 0); amb.intensity = 0.25; }
      else { const A4 = G.all; A4.tilt.rotation.set(0, 0, -o.eps * R); A4.E.spin.rotation.y = S.spin * 0.8; sun.position.set(60, 0, 20); amb.intensity = 0.45; }
    }
    // labels to draw as DOM text: [{key, txt, pos (3D), cls, dy, msg}]
    function labelList(view) { const { cyc, st } = view, t = st.t, o = MK.orbit(t), out = [], add = (key, txt, pos, cls, dy, msg) => out.push({ key, txt, pos, cls, dy, msg });
      if (cyc === 'prec') { const P = G.prec, ps = MK.poleStar(t), F = V.facts(), want = new Set(['Polaris', 'Vega', 'Thuban', 'Deneb', 'Kochab', ps.name]);
        P.stars.forEach(({ s, sp }) => { if (!sp.visible || !want.has(s.name)) return; const isP = s.name === ps.name;
          add('s:' + s.name, (isP ? '⭐ ' : '') + s.name + (isP ? ' (pole star)' : ''), sp.position, isP ? 'mk-pole' : 'mk-star', 8,
            s.name === 'Vega' ? `Vega is nearest the pole ${V.when(F.vega.t)} (${F.vega.d.toFixed(1)}° away)` : s.name === 'Thuban' ? `Thuban was the pole star ${V.when(F.thuban.t)}` : s.name === 'Polaris' ? `Polaris is ${MK.starDist('Polaris', t).toFixed(1)}° from the pole ${V.when(t)}` : s.name); });
        add('axis', 'Earth’s axis points here', P.mark.position, 'mk-axis', -30); add('earth', 'Earth', new THREE.Vector3(0, -4.8, 0), '', 6); }
      else if (cyc === 'obl') { const O = G.obl; O.g.updateMatrixWorld(true); const at = (l, txt, cls) => add('r:' + txt.split(' ')[0], txt, new THREE.Vector3(1.15, 0, 0).applyMatrix4(l.matrixWorld), cls, -8);
        at(O.rings.ac, `Arctic Circle ${(90 - o.eps).toFixed(1)}°N`, 'mk-cyan'); at(O.rings.tc, `Tropic ${o.eps.toFixed(1)}°N`, 'mk-orange'); at(O.rings.eq, 'Equator', '');
        add('np', 'North Pole', new THREE.Vector3(0, 11.6, 0).applyMatrix4(O.tilt.matrixWorld), 'mk-axis', -8); add('tilt', `${o.eps.toFixed(2)}° tilt`, new THREE.Vector3(2.5, 12.5, 0), 'mk-pole', -8);
        add('sun', '☀️ Sun · ' + V.month(st.year * 360), O.sunM.position, '', 28, 'The Sun goes round once a year here, in about 8 seconds');
        { const dec = Math.asin(Math.sin(o.eps * R) * Math.sin(st.year * 2 * Math.PI)) / R; add('polar', dec > 0.5 ? '☀️ Polar day: the Sun never sets at the North Pole' : dec < -0.5 ? '🌙 Polar night: no sunrise at the North Pole' : '🌅 Sunrise or sunset at the North Pole', new THREE.Vector3(0, 13.5, 0).applyMatrix4(O.tilt.matrixWorld), dec > 0.5 ? 'mk-pole' : 'mk-cyan', -34, `The Sun is ${Math.abs(dec).toFixed(1)}° ${dec >= 0 ? 'north' : 'south'} of the equator today. Inside the Arctic Circle (${(90 - o.eps).toFixed(1)}°N) there is at least one day with no sunset.`); } }
      else if (cyc === 'ecc') { const C = G.ecc, d = MK.distances(o.e), p = S.pulls || { venus: 1, jupiter: 1 }, tot = p.venus + p.jupiter;
        add('sun', 'Sun', new THREE.Vector3(0, -3, 0), '', 8); add('earth', 'Earth', C.E.holder.position, '', 14);
        add('ven', `Venus · ${Math.round(p.venus / tot * 100)}% of the pull`, C.ven.position, 'mk-ven', 14, 'Venus is small but comes close to Earth');
        add('jup', `Jupiter (squeezed in) · ${Math.round(p.jupiter / tot * 100)}%`, C.jup.position, 'mk-jup', 20, 'Jupiter is really 5.2 times farther from the Sun than Earth');
        add('peri', `Closest ${(d.peri / 1e6).toFixed(1)} million km · ${d.periAU.toFixed(3)} AU`, C.peri.position, 'mk-pole', 10); add('aph', `Farthest ${(d.aph / 1e6).toFixed(1)} million km · ${d.aphAU.toFixed(3)} AU`, C.aph.position, 'mk-cyan', 10); }
      else { const A4 = G.all; A4.g.updateMatrixWorld(true); add('np', 'North Pole', new THREE.Vector3(0, 12.4, 0).applyMatrix4(A4.tilt.matrixWorld), 'mk-axis', -8);
        add('65', '65°N', new THREE.Vector3(8.1 * Math.cos(65 * R), 8.1 * Math.sin(65 * R), 0).applyMatrix4(A4.tilt.matrixWorld), 'mk-pole', -6); }
      return out; }
    S.render = (view, cam, dt, w, h, off) => { if (w !== S.w || h !== S.h) { renderer.setSize(w, h, false); S.w = w; S.h = h; }
      camera.aspect = w / h; camera.setViewOffset(w, h, off.x, off.y, w, h); camera.updateProjectionMatrix();
      camera.position.set(cam.tx + cam.d * Math.sin(cam.ph) * Math.sin(cam.th), cam.ty + cam.d * Math.cos(cam.ph), cam.tz + cam.d * Math.sin(cam.ph) * Math.cos(cam.th)); camera.lookAt(cam.tx, cam.ty, cam.tz);
      update(view, dt); renderer.render(scene, camera);
      const v = new THREE.Vector3(); return labelList(view).map(l => { v.copy(l.pos).project(camera); return Object.assign(l, { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, vis: v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 }); }); };
    S.dispose = () => { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); iceTex.dispose(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); };
    return S;
  }
  window.MKScene = { create };
})();
