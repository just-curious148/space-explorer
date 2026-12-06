/* v13 Moon module, part 3: 👣 walk at Tranquility Base (Apollo 11), then registers SCENES.moon3d.
   Units are meters. East = +x, north = -z, up = +y. The descent stage sits at the origin. */
(function () {
  const SAY = (m, k) => { try { return !!(window.M3DSay && M3DSay.cue && M3DSay.cue(m, k)); } catch (e) { return false; } };
  'use strict';
  const { D2R, clamp } = M3D, TAU = Math.PI * 2, MM = window.M3DMoon;
  const G = 1.62, GE = 9.81, V0 = Math.sqrt(2 * GE * 0.3048), FT = 3.28084, RM = 1737400;
  const SUN_EL = 13 * D2R, EARTH_EL = 66.5 * D2R, EARTH_AZ = 1.5 * D2R;
  // places (positions are approximate, from the Apollo 11 traverse map)
  const SPOTS = { lm: [0, 0], flag: [-7, 3], lrrr: [-12, 14], psep: [-8, 17], crater: [60, 0] };

  function walk(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.background = new T.Color(0x000000);
    const st = { x: 6, z: 7, y: 0, vy: 0, air: false, jt: 0, g0: 0, best: 0, peak: 0, hang: 0, keys: {}, jx: 0, jy: 0, step: 0, side: 0, face: 0, look: false, era: 1969, seen: {}, lastJ: -9 }; window.__m3walk = st;
    // terrain
    const R = K.rng(1969), cr = [];
    for (let i = 0; i < 140; i++) { const r = 3 + 45 * Math.pow(R(), 2.2), x = (R() * 2 - 1) * 1400, z = (R() * 2 - 1) * 1400; if (Math.hypot(x, z) > r + 45) cr.push([x, z, r, r * (0.12 + 0.08 * R())]); }
    for (let i = 0; i < 420; i++) { const r = 0.4 + 3.2 * Math.pow(R(), 2), x = (R() * 2 - 1) * 260, z = (R() * 2 - 1) * 260; if (Math.hypot(x, z) > r + 14 && Math.hypot(x - 60, z) > r + 22) cr.push([x, z, r, r * (0.12 + 0.08 * R())]); }
    cr.push([60, 0, 16.5, 4]); // Little West crater (about 100 ft across, about 13 ft deep)
    const crater = (dx, dz, r, d) => { const q = Math.hypot(dx, dz) / r; if (q > 1.8) return 0; return q < 1 ? -d * (1 - q * q) + 0.18 * d : 0.18 * d * Math.exp(-(((q - 1) / 0.32) ** 2)); };
    const noise = (x, z) => 0.18 * Math.sin(x * 0.21 + 1.3) * Math.sin(z * 0.17 - 0.4) + 0.07 * Math.sin(x * 0.83 + z * 0.37) + 0.035 * Math.sin(x * 2.1 - z * 1.7) + 1.2 * Math.sin(x * 0.011 + 0.5) * Math.sin(z * 0.013 + 1.1);
    function height(x, z) { let h = noise(x, z) * clamp((Math.hypot(x, z) - 6) / 14, 0.25, 1); for (let i = 0; i < cr.length; i++) { const c = cr[i], dx = x - c[0], dz = z - c[1]; if (Math.abs(dx) < c[2] * 1.8 && Math.abs(dz) < c[2] * 1.8) h += crater(dx, dz, c[2], c[3]); } return h - (x * x + z * z) / (2 * RM); }
    const N = 240, map = u => 140 * u + 1360 * u * u * u, gp = new Float32Array((N + 1) * (N + 1) * 3), guv = new Float32Array((N + 1) * (N + 1) * 2), idx = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = map(i / N * 2 - 1), z = map(j / N * 2 - 1), k = j * (N + 1) + i; gp.set([x, height(x, z), z], k * 3); guv.set([x / 4, z / 4], k * 2); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.BufferAttribute(gp, 3)); tg.setAttribute('uv', new T.BufferAttribute(guv, 2)); tg.setIndex(idx); tg.computeVertexNormals();
    const reg = K.canvasTex(512, 512, (g, w, h) => { const r = K.rng(3), im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = 118 + (r() - 0.5) * 60; im.data.set([v, v * 0.985, v * 0.96, 255], i * 4); } g.putImageData(im, 0, 0);
      for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, rr = 1 + 9 * Math.pow(r(), 3); g.strokeStyle = 'rgba(40,40,40,.35)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, rr, 0, 7); g.stroke(); g.fillStyle = 'rgba(200,200,200,.12)'; g.beginPath(); g.arc(x + 0.5, y + 0.5, rr * 0.8, 0, 7); g.fill(); }
      for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(' + (r() < 0.5 ? '60,60,60' : '190,190,185') + ',.6)'; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); } });
    reg.wrapS = reg.wrapT = T.RepeatWrapping; reg.anisotropy = 8;
    const ground = new T.Mesh(tg, new T.MeshStandardMaterial({ map: reg, color: 0xb9b6b0, roughness: 1, metalness: 0 })); ground.receiveShadow = true; ground.castShadow = true; S.add(ground);
    // light: the Sun is low in the east (local morning; about 13° up, a bit lower than at the 1969 landing)
    const sunDir = new T.Vector3(Math.cos(SUN_EL), Math.sin(SUN_EL), 0.05).normalize();
    const sun = new T.DirectionalLight(0xffffff, 3.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 260 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; S.add(sun); S.add(sun.target);
    S.add(new T.HemisphereLight(0x8890b0, 0x9a968e, 0.45));
    // Earth in the sky (true angular size, about 2°), lit by the same Sun so it shows its phase
    const earthDir = new T.Vector3(-Math.cos(EARTH_EL) * Math.cos(EARTH_AZ), Math.sin(EARTH_EL), Math.cos(EARTH_EL) * Math.sin(EARTH_AZ)).normalize();
    const earth = new T.Mesh(new T.SphereGeometry(14.9, 64, 48), new T.MeshStandardMaterial({ map: K.tex(MM.TX.earth), roughness: 0.8, emissive: 0x05070f })); earth.rotation.y = 2.2; S.add(earth);
    const eh = K.glow([[0, 'rgba(120,170,255,.0)'], [0.62, 'rgba(120,170,255,.0)'], [0.7, 'rgba(120,170,255,.35)'], [1, 'rgba(120,170,255,0)']], 44); S.add(eh);
    // the lander
    const gold = new T.MeshStandardMaterial({ map: K.canvasTex(256, 256, (g, w, h) => { const r = K.rng(9); g.fillStyle = '#c99a2e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 380; i++) { g.fillStyle = 'rgba(' + (r() < 0.5 ? '255,220,120' : '110,70,10') + ',' + (0.15 + 0.3 * r()) + ')'; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 50, y + (r() - 0.5) * 50); g.lineTo(x + (r() - 0.5) * 50, y + (r() - 0.5) * 50); g.fill(); } }), metalness: 0.55, roughness: 0.38 });
    const dark = new T.MeshStandardMaterial({ color: 0x2b2b2e, metalness: 0.5, roughness: 0.6 }), silver = new T.MeshStandardMaterial({ color: 0xc8c8cc, metalness: 0.7, roughness: 0.35 }), white = new T.MeshStandardMaterial({ color: 0xe9e9ea, roughness: 0.7 });
    const lm = new T.Group(); lm.position.set(0, height(0, 0), 0); S.add(lm);
    const shade = o => { o.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); return o; };
    const body = new T.Mesh(new T.CylinderGeometry(2.1, 2.1, 1.55, 8), gold); body.position.y = 1.9; body.rotation.y = Math.PI / 8; lm.add(body);
    const top = new T.Mesh(new T.CylinderGeometry(2.12, 2.12, 0.06, 8), dark); top.position.y = 2.69; top.rotation.y = Math.PI / 8; lm.add(top);
    const bell = new T.Mesh(new T.CylinderGeometry(0.45, 0.8, 0.9, 24, 1, true), dark); bell.position.y = 0.75; lm.add(bell);
    const cyl = (a, b, r, m) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), c = new T.Mesh(new T.CylinderGeometry(r, r, L, 10), m); c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); lm.add(c); return c; };
    [0, 1, 2, 3].forEach(k => { const a = Math.PI + k * Math.PI / 2, cx = Math.cos(a), cz = -Math.sin(a), fx = 4.7 * cx, fz = 4.7 * cz;
      cyl([1.9 * cx, 2.5, 1.9 * cz], [fx, 0.35, fz], 0.08, silver); cyl([2.0 * cx, 1.25, 2.0 * cz], [fx * 0.72, 0.62, fz * 0.72], 0.05, silver);
      cyl([2.0 * cx - 0.9 * cz, 1.3, 2.0 * cz + 0.9 * cx], [fx * 0.72, 0.62, fz * 0.72], 0.04, silver); cyl([2.0 * cx + 0.9 * cz, 1.3, 2.0 * cz - 0.9 * cx], [fx * 0.72, 0.62, fz * 0.72], 0.04, silver);
      const pad = new T.Mesh(new T.CylinderGeometry(0.47, 0.42, 0.12, 20), silver); pad.position.set(fx, 0.12, fz); lm.add(pad);
      if (k === 0) { const pr = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1.7, 6), silver); pr.position.set(fx - 0.1, -0.6, fz); pr.rotation.z = 0.4; lm.add(pr);
        for (let s = 0; s < 9; s++) { const t = s / 9, y = 0.5 + 1.85 * t, rr = 4.7 - 2.75 * t * 0.92; const rung = new T.Mesh(new T.BoxGeometry(0.05, 0.03, 0.6), silver); rung.position.set(-rr - 0.15, y, 0); rung.rotation.z = -0.62; lm.add(rung); }
        const plaque = new T.Mesh(new T.BoxGeometry(0.02, 0.23, 0.3), new T.MeshStandardMaterial({ color: 0xdfe3ea, metalness: 0.9, roughness: 0.2 })); plaque.position.set(-3.68, 1.12, 0.36); plaque.rotation.z = -0.62; lm.add(plaque); } });
    const asc = new T.Group(); asc.position.y = 2.72; lm.add(asc);
    const cab = new T.Mesh(new T.CylinderGeometry(1.25, 1.45, 1.6, 10), white); cab.position.y = 0.9; cab.rotation.z = Math.PI / 2; cab.scale.set(1, 1, 0.9); asc.add(cab);
    const ab = new T.Mesh(new T.BoxGeometry(2.0, 1.1, 2.4), new T.MeshStandardMaterial({ color: 0x8c8f96, metalness: 0.5, roughness: 0.5 })); ab.position.set(0.3, 1.0, 0); asc.add(ab);
    const hatch = new T.Mesh(new T.BoxGeometry(0.1, 0.8, 0.8), dark); hatch.position.set(-1.35, 0.6, 0); asc.add(hatch);
    const ant = new T.Mesh(new T.CircleGeometry(0.42, 24), new T.MeshStandardMaterial({ color: 0xffffff, side: T.DoubleSide, metalness: 0.4, roughness: 0.4 })); ant.position.set(0.8, 2.3, -0.9); ant.rotation.set(-0.6, 0.6, 0); asc.add(ant);
    shade(lm);
    // flag (3 × 5 ft), with the top rod that held it out
    const flag = new T.Group(); flag.position.set(SPOTS.flag[0], height(...SPOTS.flag), SPOTS.flag[1]); S.add(flag);
    const ftex = K.canvasTex(300, 180, (g, w, h) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#fff' : '#b22234'; g.fillRect(0, i * h / 13, w, h / 13 + 1); } g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, w * 0.4, h * 7 / 13); g.fillStyle = '#fff'; for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) { g.beginPath(); g.arc(8 + c * 19.5 + (r % 2 ? 9.7 : 0), 6 + r * 9.8, 2.2, 0, 7); g.fill(); } });
    const fg = new T.PlaneGeometry(1.52, 0.91, 20, 6); { const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, 0.05 * Math.sin(x * 9) * (x + 0.76) / 1.5); } fg.computeVertexNormals(); }
    const cloth = new T.Mesh(fg, new T.MeshStandardMaterial({ map: ftex, side: T.DoubleSide, roughness: 0.9 })); cloth.position.set(0.78, 1.95, 0); flag.add(cloth);
    const pole = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 2.5, 8), silver); pole.position.y = 1.15; flag.add(pole); const rod = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1.56, 6), silver); rod.rotation.z = Math.PI / 2; rod.position.set(0.78, 2.4, 0); flag.add(rod);
    flag.rotation.y = -0.6; shade(flag);
    // experiments
    const lrrr = new T.Group(); lrrr.position.set(SPOTS.lrrr[0], height(...SPOTS.lrrr), SPOTS.lrrr[1]); S.add(lrrr);
    const lp = new T.Mesh(new T.BoxGeometry(0.46, 0.06, 0.46), new T.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.8, roughness: 0.25 })); lp.position.y = 0.32; lp.rotation.x = -0.35; lrrr.add(lp); const ll = new T.Mesh(new T.BoxGeometry(0.06, 0.3, 0.3), dark); ll.position.y = 0.15; lrrr.add(ll); shade(lrrr);
    const psep = new T.Group(); psep.position.set(SPOTS.psep[0], height(...SPOTS.psep), SPOTS.psep[1]); S.add(psep);
    const pb = new T.Mesh(new T.BoxGeometry(0.5, 0.4, 0.5), gold); pb.position.y = 0.25; psep.add(pb); [-1, 1].forEach(s => { const w = new T.Mesh(new T.BoxGeometry(0.02, 0.5, 0.8), new T.MeshStandardMaterial({ color: 0x1d2a6a, metalness: 0.5, roughness: 0.4 })); w.position.set(s * 0.55, 0.35, 0); w.rotation.z = s * 0.25; psep.add(w); }); shade(psep);
    // footprints (they are still there: no wind on the Moon)
    const MAXF = 1500, fpTex = K.canvasTex(64, 128, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(40,38,36,.85)'; K.rr(g, 10, 6, 44, 116, 20); g.fill(); g.strokeStyle = 'rgba(150,145,140,.55)'; g.lineWidth = 3; for (let y = 16; y < 118; y += 9) { g.beginPath(); g.moveTo(14, y); g.lineTo(50, y); g.stroke(); } });
    const fp = new T.InstancedMesh(new T.PlaneGeometry(0.17, 0.33).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: fpTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, roughness: 1 }), MAXF); fp.count = 0; fp.receiveShadow = true; S.add(fp);
    let fpN = 0; const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler();
    const addFoot = (x, z, yaw, side) => { const ox = Math.cos(yaw) * 0.13 * side, oz = -Math.sin(yaw) * 0.13 * side, px = x + ox, pz = z + oz; _e.set(0, yaw, 0); _q.setFromEuler(_e); _m.compose(new T.Vector3(px, height(px, pz) + 0.015, pz), _q, new T.Vector3(1, 1, 1)); fp.setMatrixAt(fpN % MAXF, _m); fpN++; fp.count = Math.min(fpN, MAXF); fp.instanceMatrix.needsUpdate = true; };
    { const path = [[-3.6, 0.4], [-5, 2.5], [-7, 2.2], [-9, 6], [-11, 12], [-8, 16], [-4, 10], [3, 6], [6, 2], [20, 3], [40, 4], [46, 2], [43, -5], [20, -6], [5, -5], [-3, -2], [-4.5, 4]]; let s = 1;
      for (let i = 0; i < path.length - 1; i++) { const [ax, az] = path[i], [bx, bz] = path[i + 1], L = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(-(bx - ax), -(bz - az)); for (let d = 0; d < L; d += 0.75) { const t = d / L; addFoot(ax + (bx - ax) * t, az + (bz - az) * t, yaw, s); s = -s; } } }
    // astronaut (about 6 ft tall in the suit) and a blue "Earth me" ghost for the jump comparison
    function suit(ghost) { const g = new T.Group(), m = ghost ? new T.MeshStandardMaterial({ color: 0x6fb5ff, transparent: true, opacity: 0.45, depthWrite: false }) : white;
      const torso = new T.Mesh(new T.BoxGeometry(0.5, 0.62, 0.32), m); torso.position.y = 1.2; g.add(torso); const pack = new T.Mesh(new T.BoxGeometry(0.46, 0.66, 0.24), m); pack.position.set(0, 1.25, 0.27); g.add(pack);
      const head = new T.Mesh(new T.SphereGeometry(0.19, 24, 16), m); head.position.y = 1.68; g.add(head);
      if (!ghost) { const vis = new T.Mesh(new T.SphereGeometry(0.165, 24, 16, Math.PI * 0.62, Math.PI * 0.76, Math.PI * 0.3, Math.PI * 0.42), new T.MeshStandardMaterial({ color: 0xffb020, metalness: 1, roughness: 0.12 })); vis.position.set(0, 1.68, -0.04); g.add(vis); }
      const legs = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * 0.13, 0.9, 0); const l = new T.Mesh(new T.CylinderGeometry(0.09, 0.08, 0.86, 10), m); l.position.y = -0.43; p.add(l); const b = new T.Mesh(new T.BoxGeometry(0.15, 0.1, 0.3), m); b.position.set(0, -0.86, -0.05); p.add(b); g.add(p); return p; });
      const arms = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * 0.32, 1.45, 0); const a = new T.Mesh(new T.CylinderGeometry(0.07, 0.065, 0.62, 10), m); a.position.y = -0.31; p.add(a); g.add(p); return p; });
      if (!ghost) shade(g); g.userData = { legs, arms }; return g; }
    const me = suit(false), ghost = suit(true); S.add(me); S.add(ghost); ghost.visible = false;
    const ruler = new T.Group(); S.add(ruler); ruler.visible = false; { const bar = new T.Mesh(new T.BoxGeometry(0.05, 7.2 / FT, 0.05), new T.MeshBasicMaterial({ color: 0xffd23f })); bar.position.y = 3.6 / FT; ruler.add(bar); for (let f = 1; f <= 7; f++) { const t = new T.Mesh(new T.BoxGeometry(0.22, 0.02, 0.02), new T.MeshBasicMaterial({ color: 0xffd23f })); t.position.y = f / FT; ruler.add(t); } }
    const keyDir = () => { const k = st.keys; return [(k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0), (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0)]; };
    function jump() { if (st.air || st.look) return; if (!st.saidJ) st.saidJ = SAY('moon3d', 'jump'); st.air = true; st.vy = V0; st.jt = 0; st.g0 = st.y; st.peak = 0; st.lastJ = performance.now();
      const fwd = new T.Vector3(-Math.sin(C.cam.th), 0, -Math.cos(C.cam.th)), rt = new T.Vector3(Math.cos(C.cam.th), 0, -Math.sin(C.cam.th)); ruler.position.set(st.x - rt.x * 0.9, st.y, st.z - rt.z * 0.9); ruler.visible = true;
      ghost.position.set(st.x + rt.x * 1.1, st.y, st.z + rt.z * 1.1); ghost.rotation.y = me.rotation.y; ghost.visible = true; }
    let joy = null, jumpB = null, lookB = null, eraB = null;
    function buildHud() { const hud = C.hud; joy = document.createElement('div'); joy.className = 'm3-joy'; joy.setAttribute('aria-label', 'Walk: drag the knob'); joy.innerHTML = '<i></i>'; hud.appendChild(joy);
      const knob = joy.firstChild; let id = null;
      const mv = e => { const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = (e.clientX - cx) / (r.width / 2 - 20), dy = (e.clientY - cy) / (r.height / 2 - 20); const L = Math.hypot(dx, dy); if (L > 1) { dx /= L; dy /= L; } st.jx = dx; st.jy = dy; knob.style.transform = `translate(${dx * (r.width / 2 - 26)}px,${dy * (r.height / 2 - 26)}px)`; };
      joy.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); id = e.pointerId; joy.setPointerCapture(id); joy.classList.add('on'); mv(e); });
      joy.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); });
      const end = e => { if (e.pointerId !== id) return; id = null; st.jx = st.jy = 0; knob.style.transform = ''; joy.classList.remove('on'); }; joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
      jumpB = document.createElement('button'); jumpB.type = 'button'; jumpB.className = 'm3-jump'; jumpB.textContent = '🦘 Jump'; jumpB.setAttribute('aria-label', 'Jump'); jumpB.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); jump(); }); hud.appendChild(jumpB); }
    const near = (p, r) => Math.hypot(st.x - p[0], st.z - p[1]) < r;
    const v = { scene: S, shadows: true, home: { th: 0.9, ph: 0.28, d: 7.5, tx: st.x, ty: 1.2, tz: st.z }, lim: { dMin: 2.2, dMax: 40, phMin: -1.3, phMax: 1.35 }, cam: { fov: 50, near: 0.05, far: 6000 },
      hint: 'Move with the joystick (or WASD) · 🦘 Jump · drag to look around',
      scale: ['Tranquility Base is drawn from photos and the Apollo 11 map, but object spots, the ground and the small craters are approximate.', 'The Sun is low in the east (morning on the Moon), like when Apollo 11 landed. The sky is black and has no stars, as in the astronauts’ photos: the bright ground drowns them out.', 'Earth is shown at its true size in the sky (about 2°, four times wider than the Moon looks from Earth) and in about the right spot.', 'Jumps use the Moon’s real gravity (1/6 of Earth’s). We assume a jump that would go 1 ft on Earth; a real space suit is heavy and stiff, so astronauts jumped less high than this.'],
      tools() { lookB = ui.btn('🌍 Look up at Earth', () => { setLook(!st.look); if (st.look) SAY('moon3d', 'look'); }, 'm3-look'); eraB = ui.btn('🕰️ 1969', () => setEra(st.era === 1969 ? 'today' : 1969), 'm3-era');
        ui.btn('🚀 Back to lander', () => { st.x = 6; st.z = 7; C.goal.th = 0.9; st.y = height(st.x, st.z); setLook(false); }, ''); ui.btn('🕳️ Go to the crater', () => { st.x = 40; st.z = 3; st.y = height(st.x, st.z); setLook(false); C.goal.th = -1.6; }, ''); buildHud(); },
      act(k) { if (k === 'look') { setLook(true); SAY('moon3d', 'look'); } if (k === 'jump') jump(); if (k === 'today') setEra('today'); },
      key(e, down) { const k = e.key.toLowerCase(); if (k === ' ' || k === 'spacebar') { if (down) jump(); return true; } if ('wasd'.includes(k) || k.startsWith('arrow')) { st.keys[k] = down; return true; } },
      enter() { st.y = height(st.x, st.z); },
      update(dt) { dt = Math.min(dt, 0.1); const [kx, kz] = keyDir(); let ix = st.jx + kx, iz = st.jy + kz; const L = Math.hypot(ix, iz); if (L > 1) { ix /= L; iz /= L; }
        const th = C.cam.th, fwd = [-Math.sin(th), -Math.cos(th)], rt = [Math.cos(th), -Math.sin(th)], sp = 1.5 * (st.air ? 0.9 : 1);
        const mx = (rt[0] * ix - fwd[0] * iz) * sp, mz = (rt[1] * ix - fwd[1] * iz) * sp, moving = !st.look && Math.hypot(mx, mz) > 0.05;
        if (moving) { let nx = clamp(st.x + mx * dt, -250, 250), nz = clamp(st.z + mz * dt, -250, 250); if (Math.hypot(nx, nz) < 3.0) { const a = Math.atan2(nz, nx); nx = 3.0 * Math.cos(a); nz = 3.0 * Math.sin(a); } st.x = nx; st.z = nz; st.face = Math.atan2(-mx, -mz);
          if (!st.air) { st.step += Math.hypot(mx, mz) * dt; if (st.step > 0.72) { st.step = 0; st.side = -st.side || 1; addFoot(st.x, st.z, st.face, st.side); } } }
        const gnd = height(st.x, st.z);
        if (st.air) for (let n = Math.ceil(dt / 0.01), h = dt / n, i = 0; i < n && st.air; i++) { st.jt += h; st.vy -= G * h; st.y += st.vy * h; st.peak = Math.max(st.peak, st.y - st.g0); if (st.y <= gnd && st.vy < 0) { st.y = gnd; st.air = false; st.hang = st.jt; st.best = Math.max(st.best, st.peak); addFoot(st.x, st.z, st.face, 1); addFoot(st.x, st.z, st.face, -1); } }
        else st.y = gnd;
        me.position.set(st.x, st.y, st.z); let dy = st.face - me.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); me.rotation.y += dy * Math.min(1, dt * 8); me.visible = !st.look;
        const sw = moving && !st.air ? Math.sin(performance.now() / 1000 * 7) * 0.5 : 0; me.userData.legs[0].rotation.x = sw; me.userData.legs[1].rotation.x = -sw; me.userData.arms[0].rotation.x = -sw * 0.6; me.userData.arms[1].rotation.x = sw * 0.6;
        if (st.air) { me.userData.legs[0].rotation.x = 0.35; me.userData.legs[1].rotation.x = 0.35; }
        if (ghost.visible) { const t = st.air ? st.jt : (performance.now() - st.lastJ) / 1000, ty = Math.max(0, V0 * t - GE * t * t / 2); ghost.position.y = ruler.position.y + (t < 2 * V0 / GE ? ty : 0); if (!st.air && (performance.now() - st.lastJ) > (st.hang * 1000 + 2500)) { ghost.visible = false; ruler.visible = false; } }
        if (!st.look) { C.goal.tx = st.x; C.goal.ty = st.y + 1.2; C.goal.tz = st.z; } else { C.goal.tx = st.x; C.goal.ty = st.y + 1.68; C.goal.tz = st.z; }
        sun.position.copy(me.position).add(sunDir.clone().multiplyScalar(120)); sun.target.position.copy(me.position);
        [['lm', SPOTS.lm, 7, '🚀 The lander. The bottom half (descent stage) is still here today; the top half flew the astronauts back up.'], ['flag', SPOTS.flag, 2.5, '🇺🇸 The flag. A rod along the top holds it out, since there is no wind. The engine blast at liftoff knocked it over.'], ['lrrr', SPOTS.lrrr, 2.5, '🪞 A laser mirror. Scientists on Earth still bounce lasers off it, and that is how we know the Moon drifts away 1.5 in a year!'], ['psep', SPOTS.psep, 2.5, '📳 A moonquake detector. It listened for moonquakes and meteorite hits.'], ['crater', SPOTS.crater, 22, '🕳️ Little West crater: about 100 ft across and 13 ft deep. Neil Armstrong jogged over here to look in.']].forEach(([k, p, r, msg]) => { if (!st.seen[k] && near(p, r)) { st.seen[k] = 1; ui.toast(msg); } }); },
      preRender(cam) { const g = height(cam.position.x, cam.position.z) + 0.35; if (cam.position.y < g) { cam.position.y = g; cam.lookAt(C.cam.tx, C.cam.ty, C.cam.tz); }
        earth.position.copy(cam.position).addScaledVector(earthDir, 900); eh.position.copy(earth.position); },
      labels() { const L = [{ pos: new T.Vector3(0, 5.6, 0).add(lm.position), txt: st.era === 1969 ? '🚀 Eagle (lander)' : '🚀 Eagle’s bottom half', cls: 'y', msg: st.era === 1969 ? 'Eagle, the Apollo 11 lander. Neil Armstrong and Buzz Aldrin landed here on July 20, 1969.' : 'Only the bottom half (descent stage) is left. It was the launch pad when the top half blasted off.' },
          { pos: new T.Vector3(-3.5, 1.55, 0.4).add(lm.position), txt: '📜 plaque', cls: 'dim', msg: 'The plaque on the ladder leg says: “Here men from the planet Earth first set foot upon the Moon, July 1969 A.D. We came in peace for all mankind.”' },
          { pos: flag.position.clone().add(new T.Vector3(0, 2.75, 0)), txt: '🇺🇸 flag', cls: 'dim', msg: st.era === 1969 ? 'The flag has a rod along the top to hold it out (no wind). It got knocked over when Eagle blasted off.' : 'When Eagle blasted off, the engine blast knocked the flag over, so it is probably lying in the dust now.' },
          { pos: lrrr.position.clone().add(new T.Vector3(0, 0.75, 0)), txt: '🪞 laser mirror', cls: 'dim', msg: 'Laser mirror: scientists still bounce lasers off it. That is how we know the Moon moves 1.5 inches farther away every year.' },
          { pos: new T.Vector3(60, height(60, 0) + 6, 0), txt: '🕳️ Little West crater', cls: 'dim', msg: 'Little West crater: about 100 ft across, 13 ft deep.' }];
        if (st.look) L.push({ pos: earth.position.clone().add(new T.Vector3(0, -22, 0)), txt: '🌍 Earth (true size)', cls: 'c big', msg: 'Earth, home! From the Moon, Earth looks about four times wider than the Moon looks from Earth. It stays in nearly the same spot in the sky all the time.' });
        else L.push({ pos: earth.position.clone(), txt: '🌍', cls: 'c', msg: 'That is Earth! Tap “🌍 Look up at Earth”.', go: 'look' });
        if (ruler.visible) { for (let f = 1; f <= 7; f++) L.push({ pos: ruler.position.clone().add(new T.Vector3(0, f / FT, 0)), txt: f + ' ft', cls: 'y', occ: [] }); if (ghost.visible) L.push({ pos: ghost.position.clone().add(new T.Vector3(0, 2.0, 0)), txt: '🌍 Earth jump: 1 ft', cls: 'c', occ: [] }); }
        return L; },
      read() { const h = st.air ? (st.y - st.g0) * FT : 0, best = st.best * FT;
        return `<div class="m3-mod">🌙 Moon · Walk at Tranquility Base</div><div class="m3-big">${st.air ? '🦘 ' + h.toFixed(1) + ' ft up!' : st.best ? '🦘 Best jump: ' + best.toFixed(1) + ' ft' : '👣 ' + (st.era === 1969 ? 'July 20, 1969' : 'Today: footprints still here')}</div>`
          + `<div>Same jump on Earth: <b>1 ft</b>, about ½ second in the air · here: <b>${(best || 6.06).toFixed(1)} ft</b>, ${(st.hang || 3.0).toFixed(1)} s</div>`
          + `<div>${Math.round(Math.hypot(st.x, st.z) * FT)} ft from the lander</div>`; },
      inset: { cap: 'Map (north is up)', draw(g, s) { const c = s / 2, sc = s / 90; g.fillStyle = 'rgba(30,30,32,.92)'; K.rr(g, 0, 0, s, s, 14); g.fill(); g.save(); K.rr(g, 0, 0, s, s, 14); g.clip();
          const X = x => c + (x - st.x * 0.5) * sc, Y = z => c + (z - st.z * 0.5) * sc;
          g.strokeStyle = 'rgba(200,200,200,.45)'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(60), Y(0), 16.5 * sc, 0, 7); g.stroke(); g.fillStyle = '#cfcfcf'; g.font = '10px sans-serif'; g.textAlign = 'center'; g.fillText('crater', X(60), Y(0) + 3);
          g.fillStyle = '#d6a637'; g.beginPath(); g.arc(X(0), Y(0), 2.4 * sc + 2, 0, 7); g.fill(); g.fillText('🚀', X(0), Y(0) - 8);
          [['🇺🇸', SPOTS.flag], ['🪞', SPOTS.lrrr], ['📳', SPOTS.psep]].forEach(([e, p]) => g.fillText(e, X(p[0]), Y(p[1]) + 4));
          g.save(); g.translate(X(st.x), Y(st.z)); g.rotate(-me.rotation.y); g.fillStyle = '#7fd4ff'; g.beginPath(); g.moveTo(0, -7); g.lineTo(5, 5); g.lineTo(-5, 5); g.closePath(); g.fill(); g.restore();
          g.fillStyle = '#ffd23f'; g.textAlign = 'left'; g.fillText('☀️ east →', s - 52, 14); g.fillStyle = '#cfd6ff'; g.fillText('N ↑', 6, 14); g.restore(); } } };
    function setLook(on) { st.look = on; ui.toggle(lookB, on); if (on) Object.assign(C.goal, { th: Math.PI / 2 - EARTH_AZ, ph: -EARTH_EL, d: 0.06 }); else Object.assign(C.goal, { th: 0.9, ph: 0.28, d: 7.5 }); v.lim.dMin = on ? 0.05 : 2.2; if (on) { C.goal.d = 0.06; } }
    function setEra(e) { st.era = e; asc.visible = e === 1969; flag.rotation.x = e === 1969 ? 0 : 0; flag.rotation.z = e === 1969 ? 0 : 1.48; flag.position.y = height(...SPOTS.flag) + (e === 1969 ? 0 : 0.05); eraB.textContent = e === 1969 ? '🕰️ 1969 → today' : '🕰️ Today → 1969'; ui.toggle(eraB, e !== 1969); }
    return v; }

  MM.walk = walk;
  const V = { basic: ['🌙 Basic', 'The Moon: the basic view'], phases: ['🌗 Phases', 'Moon phases'], eclipse: ['🌘 Eclipses', 'Eclipses'], lock: ['🔒 Same face', 'Why we see one face (tidal locking)'], form: ['💥 How it formed', 'How the Moon formed'], tides: ['🌊 Tides', 'Tides'], walk: ['👣 Moon walk', 'Walk at Tranquility Base'] };
  const MK = { phases: MM.phases, eclipse: MM.eclipses, lock: MM.locking, form: MM.formation, tides: MM.tides, walk };
  SCENES.moon3d = () => M3D.module({ key: 'moon3d', title: '🌙 Moon', order: Object.keys(V), views: Object.fromEntries(Object.keys(V).map(k => [k, k === 'basic' ? { b: V[k][0], name: V[k][1], legacy: 'moon', scale: ['The Moon’s distance and the sizes are not to scale. The real Moon is 30 Earth-widths away.', 'The phases use the real Sun–Earth–Moon angle.'] } : { b: V[k][0], name: V[k][1], make: MK[k] }])) });
})();
