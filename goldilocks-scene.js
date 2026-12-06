/* Module 10 three.js rooms. GWScene.create(THREE, canvas) builds all five rooms once; render(view, cam, dt, w, h, off) draws view.room
   and returns label anchors projected to the screen. Sizes and distances are drawn "scaled" (the UI shows orange tags saying how). */
(function () {
  'use strict';
  const V = window.GWV, GW = V.GW, T = () => window.Tex;
  function texFrom(THREE, draw, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h || w; draw(c.getContext('2d'), w, h || w); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  const glowTex = (THREE, col) => texFrom(THREE, (g, n) => { const h = n / 2, gr = g.createRadialGradient(h, h, 1, h, h, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, col); gr.addColorStop(0.5, col.replace(/[\d.]+\)$/, '.25)')); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, n, n); }, 128);
  // icy looks (drawn here, not real maps): a frozen planet, Europa's brown cracks, Enceladus's blue tiger stripes
  function iceDraw(kind) { return (g, w, h) => { let s = kind === 'europa' ? 7 : kind === 'enceladus' ? 11 : 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.fillStyle = kind === 'europa' ? '#e9dcc8' : kind === 'enceladus' ? '#f4f8ff' : '#e6f2ff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${kind === 'europa' ? '200,180,150' : '190,215,240'},${0.25 * rnd()})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 2 + rnd() * 14, 0, 7); g.fill(); }
    if (kind === 'europa') { g.lineWidth = 2; for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(150,80,40,${0.35 + 0.4 * rnd()})`; g.beginPath(); let x = rnd() * w, y = rnd() * h, a = rnd() * 6.3; g.moveTo(x, y); for (let k = 0; k < 8; k++) { a += (rnd() - 0.5) * 0.5; x += Math.cos(a) * 30; y += Math.sin(a) * 12; g.lineTo(x, y); } g.stroke(); } }
    if (kind === 'enceladus') { g.lineWidth = 5; g.strokeStyle = 'rgba(80,150,220,.85)'; for (let i = 0; i < 4; i++) { g.beginPath(); const y = h * (0.86 + i * 0.03); g.moveTo(w * 0.3, y); g.bezierCurveTo(w * 0.42, y - 8, w * 0.55, y + 8, w * 0.7, y - 2); g.stroke(); } }
    if (kind === 'planet') { g.fillStyle = 'rgba(120,150,190,.35)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(rnd() * w, h * 0.3 + rnd() * h * 0.4, 6 + rnd() * 30, 0, 7); g.fill(); } } }; }
  const STAR_COL = { G: [0xfff1c8, 'rgba(255,220,140,.9)', 4.2], K: [0xffc27a, 'rgba(255,170,80,.9)', 3.3], M: [0xff7a50, 'rgba(255,100,60,.9)', 2.4] };
  const starKind = s => s.teff > 5300 ? 'G' : s.teff > 3900 ? 'K' : 'M';

  function create(THREE, canvas) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setClearColor(0x050824, 1); renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, 0.3, 3000);
    { const n = 1600, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, q = Math.random() * 2 * Math.PI, s = Math.sqrt(1 - u * u); a[i * 3] = 1400 * s * Math.cos(q); a[i * 3 + 1] = 1400 * u; a[i * 3 + 2] = 1400 * s * Math.sin(q); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0x8890c0, size: 1.3, sizeAttenuation: false }))); }
    const amb = new THREE.AmbientLight(0xffffff, 0.22), sun = new THREE.DirectionalLight(0xffffff, 2.6), pt = new THREE.PointLight(0xffffff, 3, 0, 0); scene.add(amb, sun, pt);
    const line = (pts, mat) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
    const circ = (r, n) => { const a = []; for (let i = 0; i <= n; i++) { const q = i / n * 2 * Math.PI; a.push(new THREE.Vector3(r * Math.cos(q), 0, r * Math.sin(q))); } return a; };
    const texCache = {}, iceT = { planet: texFrom(THREE, iceDraw('planet'), 512, 256), europa: texFrom(THREE, iceDraw('europa'), 512, 256), enceladus: texFrom(THREE, iceDraw('enceladus'), 512, 256) };
    function tex(key) { if (iceT[key]) return iceT[key]; if (!T() || !T().get) return null; const v = T().version ? T().version(key) : 0, c = texCache[key];
      if (c && c.v === v) return c.t; if (c) c.t.dispose(); const t = new THREE.CanvasTexture(T().get(key)); t.colorSpace = THREE.SRGBColorSpace; texCache[key] = { v, t }; return t; }
    const ball = (r, col) => new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshStandardMaterial({ color: col == null ? 0xffffff : col, roughness: 0.9, metalness: 0 }));
    function skin(m, key) { const t = tex(key); if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; } }
    const sprite = (t, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending })); sp.scale.set(s, s, 1); return sp; };
    const G = {};

    // ---- room 1: star + habitable zone ----
    { const g = new THREE.Group(); scene.add(g); const glows = {}; Object.keys(STAR_COL).forEach(k => glows[k] = glowTex(THREE, STAR_COL[k][1]));
      const core = ball(1, 0xffffff); core.material = new THREE.MeshBasicMaterial({ color: 0xfff1c8 }); const halo = sprite(glows.G, 14); g.add(core, halo);
      const mk = (col, op) => new THREE.Mesh(new THREE.RingGeometry(1, 2, 128), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false }));
      const hot = mk(0xff7a3c, 0.12), hz = mk(0x3ee07a, 0.30), cold = mk(0x7fbfff, 0.10); [hot, hz, cold].forEach(m => { m.rotation.x = -Math.PI / 2; g.add(m); });
      const orbit = line(circ(1, 160), new THREE.LineBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.8 })); g.add(orbit);
      const planet = ball(2.1); g.add(planet); const steam = sprite(glowTex(THREE, 'rgba(255,200,120,.6)'), 6); g.add(steam);
      const ghosts = ['Venus', 'Earth', 'Mars'].map(n => { const m = ball(0.5, 0x9aa3d8); m.material.transparent = true; m.material.opacity = 0.55; g.add(m); return m; });
      G.star = { g, core, halo, glows, hot, hz, cold, orbit, planet, steam, ghosts, key: '' }; }
    // ---- room 2: sizes to scale ----
    { const g = new THREE.Group(); scene.add(g); const U = 1.7;
      const refs = [['Moon', 0.2727, 'moon'], ['Mars', 0.532, 'mars'], ['Earth', 1, 'earth'], ['Super-Earth', 1.6, null]].map(([n, r, k]) => { const m = ball(r * U, k ? 0xffffff : 0xc9a27e); m.userData = { n, r, k }; g.add(m); return m; });
      const me = ball(U), puff = ball(U * 1.0, 0x8fd0ff); puff.material.transparent = true; puff.material.opacity = 0.28; puff.material.depthWrite = false; g.add(me, puff);
      const floor = line([new THREE.Vector3(-40, 0, 0), new THREE.Vector3(40, 0, 0)], new THREE.LineBasicMaterial({ color: 0x3a4380 })); g.add(floor);
      G.size = { g, refs, me, puff, floor, U }; }
    // ---- room 3: air molecules ----
    { const g = new THREE.Group(); scene.add(g); const RP = 4, planet = ball(RP), air = ball(RP * 1.32, 0x7fc8ff); air.material.transparent = true; air.material.depthWrite = false; air.material.side = THREE.DoubleSide; g.add(planet, air);
      const N = 24, mols = []; GW.GASES.forEach((gas, gi) => { const mat = new THREE.MeshBasicMaterial({ color: gas.col }); for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(gi < 2 ? 0.11 : 0.16, 10, 8), mat); g.add(m); mols.push({ m, gi, p: new THREE.Vector3(), v: new THREE.Vector3(), out: false }); } });
      G.air = { g, planet, air, mols, RP, top: RP * 1.32 }; G.air.reset = () => mols.forEach(o => spawn(o)); }
    function spawn(o, surf) { const A = G.air, u = Math.random() * 2 - 1, q = Math.random() * 6.283, s = Math.sqrt(1 - u * u), r = A.RP + 0.15 + (surf ? 0 : Math.random() * (A.top - A.RP - 0.3));
      o.p.set(r * s * Math.cos(q), r * u, r * s * Math.sin(q)); o.v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(); o.out = false; o.m.position.copy(o.p); }
    G.air.reset();
    // ---- room 4: solar wind + magnetic field ----
    { const g = new THREE.Group(); scene.add(g); const RP = 3, planet = ball(RP), air = ball(RP * 1.12, 0x7fc8ff); air.material.transparent = true; air.material.opacity = 0.25; air.material.depthWrite = false; g.add(planet, air);
      const sunS = sprite(glowTex(THREE, 'rgba(255,220,140,.9)'), 13); sunS.position.set(-34, -5, 0); g.add(sunS);
      const field = new THREE.Group(); g.add(field); const fm = new THREE.LineBasicMaterial({ color: 0x9f7bff, transparent: true, opacity: 0.75 });
      [5, 8, 12].forEach(Lr => { for (let k = 0; k < 6; k++) { const ph = k / 6 * Math.PI * 2, pts = []; for (let i = 6; i <= 174; i += 3) { const th = i * Math.PI / 180, r = Lr * Math.sin(th) ** 2; if (r < RP) continue; const sq = Math.cos(ph) < 0 ? 0.62 : 1.25; pts.push(new THREE.Vector3(r * Math.sin(th) * Math.cos(ph) * sq, r * Math.cos(th), r * Math.sin(th) * Math.sin(ph))); } if (pts.length > 2) field.add(line(pts, fm)); } });
      const NW = 340, wa = new Float32Array(NW * 3), wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(wa, 3)); for (let i = 0; i < NW; i++) { wa[i * 3] = -32 + Math.random() * 82; wa[i * 3 + 1] = (Math.random() - 0.5) * 30; wa[i * 3 + 2] = (Math.random() - 0.5) * 30; }
      const wind = new THREE.Points(wg, new THREE.PointsMaterial({ color: 0xffa040, size: 1.1, map: glowTex(THREE, 'rgba(255,170,80,1)'), transparent: true, depthWrite: false })); g.add(wind);
      const NS = 160, sa = new Float32Array(NS * 3), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sa, 3)); for (let i = 0; i < NS; i++) sa[i * 3] = 999;
      const strip = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x7fd3ff, size: 0.9, map: glowTex(THREE, 'rgba(140,220,255,1)'), transparent: true, depthWrite: false })); g.add(strip);
      G.shield = { g, planet, air, field, wind, wa, strip, sa, RP, MP: 10 }; }
    // ---- bonus: icy moon cut-away ----
    { const g = new THREE.Group(); scene.add(g); const R = 7, part = (r, col, map) => new THREE.Mesh(new THREE.SphereGeometry(r, 64, 40, Math.PI * 0.15, Math.PI * 1.7), new THREE.MeshStandardMaterial({ color: col, map: map || null, roughness: 0.85, side: THREE.DoubleSide }));
      const shell = part(R, 0xffffff), ocean = part(R * 0.86, 0x2a7fe0), rock = ball(R * 0.6, 0x8a6a4a); ocean.material.emissive = new THREE.Color(0x0a2a60); g.add(shell, ocean, rock);
      const cap = (r0, r1, col) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 64, 1, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: 0.8 })); return m; };
      const faces = new THREE.Group(); [[R * 0.86, R, 0xdff0ff], [R * 0.6, R * 0.86, 0x2f86e8]].forEach(([a, b, c]) => { [Math.PI * 0.15, Math.PI * 1.85].forEach(ph => { const f = cap(a, b, c); f.rotation.y = ph - Math.PI / 2; faces.add(f); }); }); g.add(faces);
      const parent = ball(30, 0xffffff); parent.position.set(-40, 10, -55); parent.scale.setScalar(0.6); g.add(parent);
      const NP = 220, pa = new Float32Array(NP * 3), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pa, 3)); const life = new Float32Array(NP).map(() => Math.random());
      const plume = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xe8f6ff, size: 0.22, transparent: true, opacity: 0.85 })); g.add(plume);
      G.icy = { g, shell, ocean, rock, faces, parent, plume, pa, life, R }; }

    const S = { spin: 0, rays: new THREE.Raycaster(), ndc: new THREE.Vector2(), w: 1, h: 1 };
    const lookOf = (w, e) => { if (e.kind === 'puffy' && w.R >= 2) return 'neptune'; if (!w.custom && w.tex !== 'rock') return w.tex; return { liquid: 'earth', ice: 'planet', steam: 'venus', gone: 'mercury' }[e.badge.k]; };
    function labelsStar(view) { const { w, e } = view, R = G.star, out = [], v3 = (x, y, z) => new THREE.Vector3(x, y, z), mid = V.dMid(w);
      out.push({ key: 'star', txt: (w.star.n || 'Star').replace(/ \(.*\)/, ''), pos: v3(0, 4.5, 0), dy: -26, msg: `${w.star.n}: ${V.fmt(w.star.teff)} K on the outside, ${V.sig(w.star.L)} × the Sun’s light.` });
      const cx = Math.sin(view.cam.th), cz = Math.cos(view.cam.th), at = r => v3(cx * r, 0, cz * r);
      out.push({ key: 'hz', txt: '💧 Goldilocks zone', cls: 'gw-lab-hz', pos: at((V.rOf(e.hz.rg, mid) + V.rOf(e.hz.mg, mid)) / 2), dy: -8, msg: `Goldilocks zone: ${e.hz.rg.toPrecision(2)}–${e.hz.mg.toPrecision(2)} AU from ${w.star.n} (Kopparapu 2014).` });
      out.push({ key: 'hot', txt: '🔥 too hot', cls: 'gw-lab-hot', pos: at((4.6 + V.rOf(e.hz.rg, mid)) / 2), dy: -8, msg: 'Too close: oceans boil away (runaway greenhouse).' });
      out.push({ key: 'cold', txt: '🧊 too cold', cls: 'gw-lab-cold', pos: at(V.rOf(e.hz.mg, mid) + 4), dy: -8, msg: 'Too far: even a thick greenhouse can’t stop water freezing.' });
      out.push({ key: 'pl', txt: w.e + ' ' + w.n, cls: 'gw-lab-me', pos: R.planet.position.clone().add(v3(0, 2.6, 0)), dy: -24, msg: `${w.n}: ${e.d ? '' : ''}${w.d.toPrecision(3)} AU, ${V.BADGE[e.badge.k]}` });
      if (R.ghosts[0].visible) ['Venus', 'Earth', 'Mars'].forEach((n, i) => { if (w.n === n && !w.custom) return; out.push({ key: 'gh' + n, txt: n, cls: 'gw-lab-gh', pos: R.ghosts[i].position.clone().add(v3(0, 0.8, 0)), dy: -20, msg: `Real ${n} is here (${[0.723, 1, 1.524][i]} AU from the Sun).` }); });
      return out; }
    function labelsSize(view) { const R = G.size, out = []; R.refs.forEach(m => out.push({ key: 'r' + m.userData.n, txt: m.userData.n + (m.userData.n === 'Super-Earth' ? ' (example)' : ''), pos: m.position.clone().add(new THREE.Vector3(0, -m.userData.r * R.U - 0.2, 0)), dy: 6, msg: `${m.userData.n}: ${m.userData.r}× Earth’s width` }));
      out.push({ key: 'me', txt: view.w.e + ' ' + view.w.n + ` · ${view.w.R.toFixed(2)}×`, cls: 'gw-lab-me', pos: R.me.position.clone().add(new THREE.Vector3(0, -view.w.R * R.U - 0.2, 0)), dy: 6, msg: `${view.w.n}: ${view.w.R.toFixed(2)}× Earth’s width, ${view.e.M.toPrecision(3)}× its mass` });
      if (R.puff.visible) out.push({ key: 'puff', txt: '🎈 puffy gas?', cls: 'gw-lab-cold', pos: R.me.position.clone().add(new THREE.Vector3(0, view.w.R * R.U * 1.25, 0)), dy: -24, msg: 'Planets this big are usually puffy mini-Neptunes (Fulton 2017).' });
      return out; }
    function labelsAir(view) { const out = [{ key: 'pl', txt: view.w.e + ' ' + view.w.n, cls: 'gw-lab-me', pos: new THREE.Vector3(0, -G.air.top - 0.5, 0), dy: 4, msg: view.w.n }];
      const lostI = view.e.gases.findIndex(g => !g.keep); if (lostI >= 0) { if (!S.follow || !S.follow.out || S.follow.gi !== lostI || S.follow.p.length() > G.air.top + 9) S.follow = G.air.mols.find(o => o.gi === lostI && o.out && o.p.length() > G.air.top + 1 && o.p.length() < G.air.top + 5) || null;
        if (S.follow) { const gs = view.e.gases[lostI]; out.push({ key: 'lost', txt: gs.f + ' flying away ↗', cls: 'gw-lab-lost', pos: S.follow.p.clone(), dy: -22, msg: `${gs.n} (${gs.f}) is light and fast, so it escapes to space.` }); } }
      out.push({ key: 'air', txt: view.e.P > 1 ? '🌬️ air' : '🌬️ almost no air', cls: 'gw-lab-keep', pos: new THREE.Vector3(Math.cos(view.cam.th) * (G.air.top + 0.4), G.air.top * 0.55, -Math.sin(view.cam.th) * (G.air.top + 0.4)), dy: 0, msg: `Air pressure at the ground: ${GW.fmtP(view.e.P)}` });
      return out; }
    function labelsShield(view) { const out = [{ key: 'pl', txt: view.w.e + ' ' + view.w.n, cls: 'gw-lab-me', pos: new THREE.Vector3(0, -G.shield.RP - 0.6, 0), dy: 4, msg: view.w.n }, { key: 'sun', txt: '☀️ Sun (really much farther)', pos: new THREE.Vector3(-34, -10, 0), dy: 6, msg: 'The Sun is really about 11,700 Earth-widths away from Earth.' }, { key: 'wind', txt: '💨 solar wind →', cls: 'gw-lab-hot', pos: new THREE.Vector3(-20, 9, 0), dy: -8, msg: 'Solar wind: charged bits blowing out from the Sun.' }];
      if (view.st.field) out.push({ key: 'fld', txt: '🧲 magnetic bubble', cls: 'gw-lab-fld', pos: new THREE.Vector3(0, 12.5, 0), dy: -16, msg: 'The field bends most of the wind around the planet.' }); else out.push({ key: 'strip', txt: '🌬️ air being stripped', cls: 'gw-lab-cold', pos: new THREE.Vector3(14, 2.5, 0), dy: -16, msg: 'With no field, the wind can drag the top of the air away.' });
      return out; }
    function labelsIcy(view) { const R = G.icy.R, m = GW.ICY[view.st.icy], out = [{ key: 'sh', txt: '❄️ ice shell (drawn thicker)', cls: 'gw-lab-cold', pos: new THREE.Vector3(R * 0.93 * Math.cos(0.2), R * 0.35, R * 0.93 * Math.sin(0.2)), dy: -10, msg: m.n === 'Europa' ? 'Ice shell: about 15–25 km thick (NASA).' : 'Ice: only 1–5 km thick at the south pole (NASA).' },
      { key: 'oc', txt: '💧 salty ocean', cls: 'gw-lab-keep', pos: new THREE.Vector3(R * 0.73, 0, R * 0.12), dy: -8, msg: m.n === 'Europa' ? 'Ocean: about 60–150 km deep, with twice the water of Earth’s oceans.' : 'A global ocean under the ice.' },
      { key: 'rk', txt: '🪨 rocky seafloor', pos: new THREE.Vector3(R * 0.3, -R * 0.2, R * 0.3), dy: 0, msg: 'Rock under the ocean: maybe with warm vents.' },
      { key: 'par', txt: m.parent + ' (drawn closer)', pos: G.icy.parent.position.clone().add(new THREE.Vector3(0, 20, 0)), dy: -10, msg: `${m.n} goes round ${m.parent}, and its squeezing makes heat.` }];
      if (m.n === 'Enceladus') out.push({ key: 'pl', txt: '⛲ jets of water', cls: 'gw-lab-me', pos: new THREE.Vector3(0, -R - 4.5, 0), dy: 0, msg: 'Jets from the tiger stripes at the south pole (Cassini).' });
      return out; }

    S.render = (view, cam, dt, w, h, off) => { const { room, st } = view, wv = view.w, e = view.e; view.cam = cam; S.spin += dt * 0.25; S.w = w; S.h = h;
      Object.keys(G).forEach(k => G[k].g.visible = k === room); pt.intensity = 0; sun.intensity = 2.6; amb.intensity = 0.22;
      if (room === 'star') { const R = G.star, mid = V.dMid(wv), sk = starKind(wv.star), sc = STAR_COL[sk], hz = e.hz, key = [hz.rg, hz.mg, mid, sk].join();
        if (R.key !== key) { R.key = key; const r1 = V.rOf(hz.rg, mid), r2 = V.rOf(hz.mg, mid), rmax = V.rOf(V.dRange(mid)[1], mid) + 2; const set = (m, a, b) => { m.geometry.dispose(); m.geometry = new THREE.RingGeometry(a, b, 160); };
          set(R.hot, 4.6, r1); set(R.hz, r1, r2); set(R.cold, r2, rmax); R.core.material.color.setHex(sc[0]); R.halo.material.map = R.glows[sk]; R.halo.scale.set(sc[2] * 3.4, sc[2] * 3.4, 1); R.core.scale.setScalar(sc[2]); }
        const r = V.rOf(wv.d, mid); R.orbit.scale.set(r, 1, r); st.orbitA = (st.orbitA == null ? 0.6 : st.orbitA) + (st.dragging ? 0 : dt * 0.05); const a = st.orbitA; R.planet.position.set(r * Math.cos(a), 0, r * Math.sin(a)); R.planet.rotation.y = S.spin * 2;
        skin(R.planet, lookOf(wv, e)); R.steam.visible = e.badge.k === 'steam' || e.badge.k === 'gone' && e.sRel > 1.5; R.steam.position.copy(R.planet.position);
        const sunLike = sk === 'G' && Math.abs(wv.star.L - 1) < 0.05; [0.723, 1, 1.524].forEach((d, i) => { const g2 = R.ghosts[i], rr = V.rOf(d, mid), q = a + 2.2 + i * 1.7; g2.visible = sunLike; g2.position.set(rr * Math.cos(q), 0, rr * Math.sin(q)); });
        pt.intensity = 3.4; pt.position.set(0, 0, 0); amb.intensity = 0.55; sun.intensity = 1.3; sun.position.set(camera.position.x, camera.position.y + 10, camera.position.z); }
      else if (room === 'size') { const R = G.size, U = R.U, items = R.refs.concat([R.me]); R.me.scale.setScalar(wv.R); R.me.rotation.y = S.spin; skin(R.me, lookOf(wv, e)); R.refs.forEach(m => { if (m.userData.k) skin(m, m.userData.k); else skin(m, 'mercury'); m.rotation.y = S.spin; });
        R.puff.visible = e.kind !== 'rocky'; R.puff.scale.setScalar(wv.R * 1.22); R.puff.material.opacity = e.kind === 'puffy' ? 0.32 : 0.16;
        let x = 0; const gap = 1.1, rs = items.map(m => (m === R.me ? wv.R : m.userData.r) * U); const total = rs.reduce((s, r) => s + 2 * r, 0) + gap * (items.length - 1) + 1.2; x = -total / 2;
        items.forEach((m, i) => { if (m === R.me) x += 1.2; x += rs[i]; m.position.set(x, rs[i], 0); x += rs[i] + gap; }); R.puff.position.copy(R.me.position); sun.position.set(-30, 25, 40); }
      else if (room === 'air') { const A = G.air, P = Math.max(e.P, 1e-6); skin(A.planet, lookOf(wv, e)); A.planet.rotation.y = S.spin * 0.6; A.air.material.opacity = Math.max(0.02, Math.min(0.45, 0.06 * (Math.log10(P) + 1)));
        const vmax = Math.max(...e.gases.map(g => g.vrms)); A.mols.forEach(o => { const gs = e.gases[o.gi], sp = 2.6 * gs.vrms / vmax + 0.35; o.m.visible = true;
          if (!gs.keep && !o.out && Math.random() < dt * 0.35) { o.out = true; o.v.copy(o.p).normalize().multiplyScalar(1).add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.4)).normalize(); }
          o.p.addScaledVector(o.v, sp * dt * (o.out ? 2.2 : 1)); const r = o.p.length();
          if (o.out) { if (r > A.top + 11) spawn(o, true); }
          else if (r > A.top - 0.1 || r < A.RP + 0.12) { const n = o.p.clone().normalize(), dot = o.v.dot(n); o.v.addScaledVector(n, -2 * dot); o.p.setLength(Math.min(A.top - 0.12, Math.max(A.RP + 0.14, r))); if (Math.random() < 0.3) o.v.add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.6)).normalize(); }
          o.m.position.copy(o.p); }); sun.position.set(-30, 20, 30); }
      else if (room === 'shield') { const R = G.shield, on = !!st.field, MP = R.MP; skin(R.planet, lookOf(wv, e)); R.planet.rotation.y = S.spin; R.field.visible = on; R.air.visible = e.P > 1;
        const a = R.wa, n = a.length / 3; for (let i = 0; i < n; i++) { let x = a[i * 3] + dt * 26, y = a[i * 3 + 1], z = a[i * 3 + 2]; if (x > 50) { x = -32; y = (Math.random() - 0.5) * 30; z = (Math.random() - 0.5) * 30; }
          const rr = Math.hypot(x, y, z), lim = on ? MP * (x < 0 ? 1 : 1.25) : R.RP * 1.15; if (rr < lim) { if (on) { const k = lim / rr; y *= k; z *= k; if (Math.hypot(y, z) < 0.5) { y = 0.6; } } else { x = -32; y = (Math.random() - 0.5) * 30; z = (Math.random() - 0.5) * 30; } }
          a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; } R.wind.geometry.attributes.position.needsUpdate = true;
        const s = R.sa, ns = s.length / 3, rate = on ? 0.12 : 1; for (let i = 0; i < ns; i++) { if (s[i * 3] > 40 || s[i * 3] === 999) { if (Math.random() < dt * rate * 2 && e.P > 1) { const q = Math.random() * 6.283, pole = on; const yy = pole ? (Math.random() < 0.5 ? 1 : -1) * R.RP : Math.cos(q) * R.RP * 1.1; s[i * 3] = pole ? 0 : R.RP * 0.6; s[i * 3 + 1] = yy; s[i * 3 + 2] = pole ? 0 : Math.sin(q) * R.RP * 1.1; } else s[i * 3] = 999; continue; }
          s[i * 3] += dt * (on ? 4 : 9); s[i * 3 + 1] *= 1 + dt * 0.06; s[i * 3 + 2] *= 1 + dt * 0.06; } R.strip.geometry.attributes.position.needsUpdate = true; sun.position.set(-60, 10, 20); }
      else if (room === 'icy') { const I = G.icy, m = GW.ICY[st.icy], enc = m.n === 'Enceladus'; skin(I.shell, enc ? 'enceladus' : 'europa'); skin(I.parent, enc ? 'saturn' : 'jupiter'); I.shell.rotation.y = 0; I.ocean.scale.setScalar(enc ? 0.97 : 1); I.faces.children.forEach((f, k) => { f.scale.setScalar(1); });
        I.plume.visible = enc; if (enc) { const p = I.pa, R = I.R; for (let i = 0; i < I.life.length; i++) { I.life[i] += dt * 0.5; if (I.life[i] > 1) I.life[i] = 0; const t = I.life[i], q = i * 2.399, sp = 0.18 + (i % 7) * 0.02; p[i * 3] = Math.cos(q) * (1.2 + t * 6 * sp * 4); p[i * 3 + 1] = -R - t * 9; p[i * 3 + 2] = Math.sin(q) * (0.6 + t * 6 * sp * 4); } I.plume.geometry.attributes.position.needsUpdate = true; }
        sun.position.set(30, 20, 40); amb.intensity = 0.5; }
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.setViewOffset(w, h, off.x, off.y, w, h); camera.updateProjectionMatrix();
      const dd = cam.d * (innerWidth < innerHeight ? 1.22 : 1); // portrait iPad: the stage is short (notes sit below), so step back a little
      camera.position.set(cam.tx + dd * Math.sin(cam.ph) * Math.sin(cam.th), cam.ty + dd * Math.cos(cam.ph), cam.tz + dd * Math.sin(cam.ph) * Math.cos(cam.th)); camera.lookAt(cam.tx, cam.ty, cam.tz);
      renderer.render(scene, camera);
      const list = { star: labelsStar, size: labelsSize, air: labelsAir, shield: labelsShield, icy: labelsIcy }[room](view), v = new THREE.Vector3();
      if (room === 'star') { v.copy(G.star.planet.position).project(camera); S.planetXY = { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h }; v.set(0, 0, 0).project(camera); S.starXY = { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h }; }
      return list.map(l => { v.copy(l.pos).project(camera); return Object.assign(l, { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, vis: v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 }); }); };
    // where a screen point hits the flat orbit plane (y = 0): used to drag the planet in room 1
    S.onPlane = (x, y) => { S.ndc.set(x / S.w * 2 - 1, -(y / S.h) * 2 + 1); S.rays.setFromCamera(S.ndc, camera); const r = S.rays.ray, t = -r.origin.y / r.direction.y; if (!isFinite(t) || t < 0) return null; return { x: r.origin.x + r.direction.x * t, z: r.origin.z + r.direction.z * t }; };
    S.dispose = () => { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); Object.values(iceT).forEach(t => t.dispose()); Object.values(texCache).forEach(c => c.t.dispose()); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); };
    return S; }
  window.GWScene = { create, starKind };
})();
