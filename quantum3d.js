/* v14 module 14 "🌀 Quantum" (m3d-core.js shell). Views: waves (ripple-tank double slit), photons (one photon at a time,
   which-way detector, fungible "ghost" instances), mz (Mach–Zehnder interferometer), many (Deutsch's multiverse account on
   the same interferometer: fungibility, interference, decoherence, entanglement) and qc (Grover search on N boxes).
   Text lives in quantum-notes.js (M3DNotes.quantum + M3DSay.TEXT.quantum). Test hook: window.__qm. */
(function () {
  const SAY = (m, k) => { try { return !!(window.M3DSay && M3DSay.cue && M3DSay.cue(m, k)); } catch (e) { return false; } };
  'use strict';
  const { clamp } = M3D, TAU = Math.PI * 2;
  const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, t) => a + (b - a) * t;
  function light(K, S) { const T = K.THREE; S.add(new T.HemisphereLight(0xcfd8ff, 0x1a1840, 1.1)); const d = new T.DirectionalLight(0xffffff, 1.6); d.position.set(4, 9, 6); S.add(d); }

  /* ---------- double-slit physics (scene units; barrier at BX, screen at SX, screen spans z = ±ZS) ---------- */
  /* camera fit: the projection spans the whole canvas height, and the open notes panel / strip cover part of it, so back off until the scene fits the free rectangle. Re-fits only when that rectangle changes. */
  function autoFit(C, v) { const f = C.free; if (!f || !f.h) return; const d0 = v.d0 || (v.d0 = v.home.d), fw = f.w - f.right, fh = f.h - f.bottom - f.strip, frac = Math.max(0.3, Math.min(fh, fw) / f.h);
    if (v._frac && Math.abs(frac - v._frac) < 0.03) return; v._frac = frac; const d = clamp(d0 * 0.85 / frac, d0 * 0.9, d0 * 2.2); v.home.d = d; C.goal.d = d; }
  const BX = -2, SX = 7, SRCX = -9.5, ZS = 6;
  function slitPts(o) { const cs = o.n === 2 ? [-o.d / 2, o.d / 2] : [0], M = 4, out = []; cs.forEach((c, si) => { for (let j = 0; j < M; j++) out.push({ z: c + (j + 0.5 - M / 2) / M * o.w, s: si }); }); return out; }
  function ampAt(o, z, onlySlit) { let re = 0, im = 0; const k = TAU / o.lam; slitPts(o).forEach(p => { if (onlySlit != null && p.s !== onlySlit) return; const r = Math.hypot(SX - BX, z - p.z), a = 1 / Math.sqrt(r); re += a * Math.cos(k * r); im += a * Math.sin(k * r); }); return [re, im]; }
  function intensity(o, z) { if (o.which && o.n === 2) { const a = ampAt(o, z, 0), b = ampAt(o, z, 1); return a[0] ** 2 + a[1] ** 2 + b[0] ** 2 + b[1] ** 2; } const a = ampAt(o, z); return a[0] ** 2 + a[1] ** 2; }
  function pattern(o, M = 600) { const I = new Float32Array(M); let mx = 0; for (let i = 0; i < M; i++) { I[i] = intensity(o, -ZS + (i + 0.5) / M * 2 * ZS); mx = Math.max(mx, I[i]); } const cdf = new Float32Array(M); let s = 0; for (let i = 0; i < M; i++) { I[i] /= mx; s += I[i]; cdf[i] = s; } for (let i = 0; i < M; i++) cdf[i] /= s; return { I, cdf, M, mx }; }
  function sampleZ(P, R) { const u = R(); let lo = 0, hi = P.M - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (P.cdf[m] < u) lo = m + 1; else hi = m; } return -ZS + (lo + R()) / P.M * 2 * ZS; }
  function firstDark(P) { const h = P.M >> 1; for (let i = h + 1; i < P.M - 1; i++) if (P.I[i] < P.I[i - 1] && P.I[i] <= P.I[i + 1]) return -ZS + (i + 0.5) / P.M * 2 * ZS; return null; }
  const zOf = (P, i) => -ZS + (i + 0.5) / P.M * 2 * ZS;

  const VERT = `uniform float t, k, om, water; uniform vec2 src[8]; uniform int ns; varying vec2 vW; varying float vH;
    float field(vec2 p) { if (p.x < ${BX.toFixed(1)}) return p.x < ${SRCX.toFixed(1)} ? 0.0 : cos(k * (p.x - ${BX.toFixed(1)}) - om * t);
      float s = 0.0; for (int i = 0; i < 8; i++) { if (i >= ns) break; vec2 d = p - src[i]; float r = length(d); s += cos(k * r - om * t) / sqrt(r + 0.35); } return s * 1.6 / float(ns) * (ns > 4 ? 1.4 : 1.0); }
    void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xz; float h = field(wp.xz); vH = h; wp.y += water * 0.16 * h; gl_Position = projectionMatrix * viewMatrix * wp; }`;
  const FRAG = `uniform float t, k, om, water, dim; uniform vec2 src[8]; uniform int ns; uniform vec3 lc; varying vec2 vW; varying float vH;
    void main() { float h = vH; float sl = length(vec2(dFdx(h), dFdy(h)));
      vec3 c; if (water > 0.5) { c = mix(vec3(0.02, 0.12, 0.32), vec3(0.35, 0.75, 1.0), clamp(0.5 + 0.45 * h, 0.0, 1.0)) + vec3(0.6) * pow(clamp(h, 0.0, 1.2), 3.0) * 0.35; }
      else { float b = clamp(h, 0.0, 1.5); c = lc * (0.04 + 0.9 * b * b) ; }
      float edge = smoothstep(0.0, 0.6, ${SX.toFixed(1)} - vW.x) * smoothstep(0.0, 1.0, vW.x - ${SRCX.toFixed(1)} + 0.5);
      gl_FragColor = vec4(c * edge * dim, 1.0); }`;

  // the slit table shared by 🌊 Waves and 📸 Photons
  function makeTank(K, S, o, opt) { const T = K.THREE, g = new T.Group(); S.add(g);
    const U = { t: { value: 0 }, k: { value: TAU / o.lam }, om: { value: 3.2 }, water: { value: 1 }, dim: { value: 1 }, ns: { value: 8 }, lc: { value: new T.Color(0x6dff9a) }, src: { value: Array.from({ length: 8 }, () => new T.Vector2()) } };
    const geo = new T.PlaneGeometry(SX - SRCX + 1, 2 * ZS, 220, 140); geo.rotateX(-Math.PI / 2); geo.translate((SX + SRCX - 1) / 2 + 0.5, 0, 0);
    const mat = new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG }); const water = new T.Mesh(geo, mat); g.add(water);
    const wallM = new T.MeshStandardMaterial({ color: 0x8c93b8, roughness: 0.7, metalness: 0.1 }); const walls = new T.Group(); g.add(walls);
    const scrTexC = document.createElement('canvas'); scrTexC.width = 1024; scrTexC.height = 128; const scrTex = new T.CanvasTexture(scrTexC); scrTex.colorSpace = T.SRGBColorSpace;
    const scr = new T.Mesh(new T.PlaneGeometry(2 * ZS, 2.2), new T.MeshBasicMaterial({ map: scrTex, side: T.DoubleSide })); scr.rotation.y = -Math.PI / 2; scr.position.set(SX + 0.05, 1.1, 0); g.add(scr);
    const frame = new T.Mesh(new T.BoxGeometry(0.2, 2.4, 2 * ZS + 0.4), new T.MeshStandardMaterial({ color: 0x2a2f55 })); frame.position.set(SX + 0.2, 1.1, 0); g.add(frame);
    const src = new T.Mesh(new T.BoxGeometry(0.9, 0.7, 1.2), new T.MeshStandardMaterial({ color: 0x40476e, metalness: 0.3, roughness: 0.4 })); src.position.set(SRCX - 0.45, 0.35, 0); g.add(src);
    function build() { while (walls.children.length) { const c = walls.children.pop(); c.geometry.dispose(); }
      const cs = o.n === 2 ? [-o.d / 2, o.d / 2] : [0], gaps = cs.map(c => [c - o.w / 2, c + o.w / 2]); let z0 = -ZS - 0.3; const segs = [];
      gaps.forEach(([a, b]) => { segs.push([z0, a]); z0 = b; }); segs.push([z0, ZS + 0.3]);
      segs.forEach(([a, b]) => { if (b - a < 0.01) return; const m = new T.Mesh(new T.BoxGeometry(0.3, 0.9, b - a), wallM); m.position.set(BX, 0.3, (a + b) / 2); walls.add(m); });
      const P = slitPts(o); U.ns.value = P.length; P.forEach((p, i) => U.src.value[i].set(BX, p.z)); U.k.value = TAU / o.lam; }
    build();
    return { g, U, build, scr, scrC: scrTexC, scrTex, water, dispose() { geo.dispose(); mat.dispose(); scrTex.dispose(); } }; }

  function drawPatternScreen(c, P, light) { const g = c.getContext('2d'), w = c.width, h = c.height; g.fillStyle = '#0b0d1c'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x++) { const v = P.I[Math.floor(x / w * P.M)], col = light ? `rgba(110,255,150,${v})` : `rgba(140,210,255,${v})`; g.fillStyle = col; g.fillRect(w - 1 - x, 0, 1, h); } }
  // canvas x runs opposite to world z on the screen plane (seen from the source side)
  const scrX = (c, z) => c.width * (1 - (z + ZS) / (2 * ZS));

  function curve(g, w, h, P, opt) { opt = opt || {}; const x0 = 14, x1 = w - 14, y0 = h - 18, y1 = 10; g.fillStyle = 'rgba(8,12,40,.92)'; M3D.rr(g, 0, 0, w, h, 12); g.fill();
    if (opt.hist) { const H = opt.hist, mx = Math.max(1, ...H), bw = (x1 - x0) / H.length; g.fillStyle = '#7fd8ff'; H.forEach((v, i) => { const bh = v / mx * (y0 - y1); g.fillRect(x0 + i * bw + 1, y0 - bh, bw - 2, bh); }); }
    g.strokeStyle = opt.hist ? '#ffd23f' : (opt.color || '#6dff9a'); g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < P.M; i += 2) { const x = x0 + (x1 - x0) * i / P.M, y = y0 - P.I[i] * (y0 - y1) * (opt.hist ? opt.scale || 1 : 1); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.fillStyle = '#cfd6ff'; g.font = '600 12px system-ui,sans-serif'; g.textAlign = 'left'; g.fillText(opt.left || '', x0, h - 4); g.textAlign = 'right'; g.fillText(opt.right || '', x1, h - 4); }

  /* ===== 🌊 Waves: ripple-tank double slit ===== */
  function waves(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(700, 300, 71)); light(K, S);
    const o = { n: 2, lam: 0.9, d: 2.4, w: 0.35, which: false }, st = { mode: 'water' }; const tank = makeTank(K, S, o); let P = pattern(o), dark = firstDark(P);
    function rebuild() { tank.build(); P = pattern(o); dark = firstDark(P); drawPatternScreen(tank.scrC, P, st.mode === 'light'); tank.scrTex.needsUpdate = true; }
    function setMode(m) { st.mode = m; tank.U.water.value = m === 'water' ? 1 : 0; ui.toggle(bW, m === 'water'); ui.toggle(bL, m === 'light'); rebuild(); }
    function setN(n) { o.n = n; ui.toggle(b1, n === 1); ui.toggle(b2, n === 2); rebuild(); }
    let bW, bL, b1, b2; rebuild();
    window.__qm = Object.assign(window.__qm || {}, { waves: { o, st, P: () => P, setN, setMode, rebuild, intensity, pattern, firstDark } });
    const v = { scene: S, home: { th: -0.9, ph: 0.78, d: 22, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 6, dMax: 45, phMin: 0.15, phMax: 1.52 }, cam: { fov: 45 },
      hint: 'Change the slits and the wave size · drag to turn · pinch to zoom',
      scale: ['A ripple tank seen from above. The waves are slowed way down.', 'Real light waves are tiny: green light is about 0.0005 mm from crest to crest, so real slits are hair-thin. Here everything is blown up so you can see it.', 'Each slit is drawn as a few tiny wave sources side by side (Huygens’ trick). The far edge of the tank simply fades out.'],
      tools() { b1 = ui.btn('▮ 1 slit', () => { setN(1); SAY('quantum', 'one'); }); b2 = ui.btn('▮▮ 2 slits', () => { setN(2); SAY('quantum', 'two'); }); ui.toggle(b1, o.n === 1); ui.toggle(b2, o.n === 2);
        bW = ui.btn('💧 Water', () => { setMode('water'); SAY('quantum', 'water'); }); bL = ui.btn('💡 Light', () => { setMode('light'); SAY('quantum', 'light'); }); ui.toggle(bW, st.mode === 'water'); ui.toggle(bL, st.mode === 'light');
        ui.slider('〰️ Wave size', 0.5, 1.6, 0.05, o.lam, x => { o.lam = x; rebuild(); return x < 0.75 ? 'short' : x > 1.25 ? 'long' : 'medium'; }, 'Wavelength');
        ui.slider('↔️ Slit gap', 1.2, 4, 0.1, o.d, x => { o.d = x; rebuild(); return x < 2 ? 'close' : x > 3.2 ? 'far' : 'middle'; }, 'Gap between the slits'); },
      act(k) { if (k === 'one') setN(1); if (k === 'two') setN(2); if (k === 'light') setMode('light'); if (k === 'water') setMode('water'); SAY('quantum', k); },
      update(dt) { autoFit(C, v); tank.U.t.value += dt; },
      labels() { const L = [{ pos: new T.Vector3(BX, 1, o.n === 2 ? -o.d / 2 - 1.3 : -1.4), txt: o.n === 2 ? 'two slits' : 'one slit', cls: 'o', msg: 'A wall with narrow gaps. Each gap acts like a new little wave maker.' },
        { pos: new T.Vector3(SRCX - 0.4, 3.2, 0), txt: st.mode === 'water' ? 'wave maker' : 'light', cls: 'dim', msg: 'Straight waves start here and roll toward the wall.' },
        { pos: new T.Vector3(SX, 0.4, 0), dy: 14, txt: o.n === 2 ? 'bright: waves add up' : 'one wide bright patch', cls: 'g', msg: o.n === 2 ? 'Here a crest from one slit meets a crest from the other. They add up to a big wave: a bright stripe.' : 'With one slit, the waves just spread out. No stripes in the middle.' }];
        if (o.n === 2 && dark != null) L.push({ pos: new T.Vector3(SX, 2.5, dark), txt: 'dark: they cancel', cls: 'r', dy: 34, msg: 'Here a crest from one slit meets a trough from the other. Up + down = flat. Dark stripe!' });
        return L; },
      read() { return `<div class="m3-mod">🌀 Quantum · Waves and two slits</div><div class="m3-big">${o.n === 2 ? 'Two slits: stripes!' : 'One slit: no stripes'}</div><div>${o.n === 2 ? 'Waves from the two slits <b>add up</b> in some places and <b>cancel</b> in others.' : 'Waves from one slit just spread out.'}</div><div>${st.mode === 'water' ? '💧 Water waves' : '💡 Light does the same thing'}${o.n === 2 ? ' · bigger waves or closer slits → wider stripes' : ''}</div>`; },
      inset: { cap: () => 'Adding waves', draw(g, s) { g.fillStyle = 'rgba(8,12,40,.9)'; M3D.rr(g, 0, 0, s, s, 14); g.fill(); const rows = [[0, 'up + up = BIG', '#6dff9a'], [Math.PI, 'up + down = flat', '#ff8a8a']];
        rows.forEach(([ph, t, c], r) => { const y0 = s * (0.27 + r * 0.46), A = s * 0.06; [[0, '#7fd8ff', -A * 1.2], [ph, '#ffc857', -A * 1.2 + 0], [null, c, A * 1.6]].forEach(([p, col, off], j) => { g.strokeStyle = col; g.lineWidth = j === 2 ? 3 : 2; g.beginPath();
          for (let x = 0; x <= s * 0.84; x += 2) { const a = x / (s * 0.84) * TAU * 2, yv = p == null ? Math.sin(a) + Math.sin(a + ph) : Math.sin(a + p); const y = y0 + (j === 2 ? A * 1.5 : -A * 0.9) - yv * A * 0.6 * (j === 2 ? 1 : 1); x ? g.lineTo(s * 0.08 + x, y) : g.moveTo(s * 0.08 + x, y); } g.stroke(); });
          g.fillStyle = c; g.font = `700 ${Math.round(s * 0.075)}px system-ui`; g.textAlign = 'center'; g.fillText(t, s / 2, y0 + A * 3.6); }); } },
      strip: { h: 70, draw(g, w, h) { curve(g, w, h, P, { left: 'How bright the screen is, side to side', right: o.n === 2 ? 'stripes' : 'one patch', color: st.mode === 'light' ? '#6dff9a' : '#7fd8ff' }); } },
      dispose() { tank.dispose(); } };
    return v; }

  /* ===== 📸 Photons one at a time ===== */
  function photons(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(700, 300, 81)); light(K, S);
    const o = { n: 2, lam: 0.6, d: 2.6, w: 0.5, which: false }, tank = makeTank(K, S, o); tank.U.water.value = 0; tank.U.dim.value = 0.22; tank.U.lc.value.set(0x6dff9a);
    const R = K.rng(1234), st = { n: 0, auto: false, fast: false, ghosts: false, hist: new Array(60).fill(0), acc: 0, fly: null, which: false, wave: true, last: null };
    let P = pattern(o); const PC = pattern(Object.assign({}, o, { which: false })), PW = pattern(Object.assign({}, o, { which: true }));
    const gC = tank.scrC.getContext('2d'); function clearScreen() { gC.fillStyle = '#05060f'; gC.fillRect(0, 0, tank.scrC.width, tank.scrC.height); tank.scrTex.needsUpdate = true; st.n = 0; st.hist.fill(0); st.last = null; }
    function mark(z, big) { const x = scrX(tank.scrC, z), y = 10 + R() * (tank.scrC.height - 20); gC.fillStyle = big ? '#fff' : 'rgba(160,255,190,.95)'; gC.beginPath(); gC.arc(x, y, big ? 4.5 : 2.2, 0, TAU); gC.fill(); tank.scrTex.needsUpdate = true;
      st.n++; st.hist[clamp(Math.floor((z + ZS) / (2 * ZS) * st.hist.length), 0, st.hist.length - 1)]++; st.last = z; }
    // flight visuals: a wave pulse ring, the slit lamps, ghost instances
    const ring = K.circle(1, 0x9dffb8, 0.9, 120); S.add(ring); ring.visible = false; const rA = K.circle(1, 0x9dffb8, 0.9, 120), rB = K.circle(1, 0x9dffb8, 0.9, 120); [rA, rB].forEach(r => { r.visible = false; S.add(r); });
    const flash = K.glow([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(150,255,190,.8)'], [1, 'rgba(0,255,100,0)']], 1.4); flash.visible = false; S.add(flash);
    const lamp = [0, 1].map(i => { const m = new T.Mesh(new T.SphereGeometry(0.22, 16, 12), new T.MeshBasicMaterial({ color: 0x553311 })); m.position.set(BX - 0.4, 1.0, (i ? 1 : -1) * o.d / 2); m.visible = false; S.add(m); return m; });
    const gTex = K.glowTex([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,255,255,.7)'], [1, 'rgba(255,255,255,0)']]);
    const NG = 14, ghosts = []; for (let i = 0; i < NG * 2; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: gTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0x9dffd0 })); sp.scale.setScalar(0.45); sp.visible = false; S.add(sp); ghosts.push(sp); }
    const sparks = []; for (let i = 0; i < NG; i++) { const sp = K.glow([[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,120,200,.8)'], [1, 'rgba(255,0,120,0)']], 0.9); sp.visible = false; S.add(sp); sparks.push(sp); }
    const ours = K.glow([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,230,120,.9)'], [1, 'rgba(255,200,0,0)']], 1.1); ours.visible = false; S.add(ours);
    function setWhich(on) { st.which = on; o.which = on; P = on ? PW : PC; lamp.forEach(l => l.visible = on); ui.toggle(bWh, on); clearScreen(); }
    function setGhosts(on) { st.ghosts = on; ui.toggle(bG, on); if (on && st.auto && st.fast) setAuto(false); }
    function setAuto(on, fast) { st.auto = on; if (fast != null) st.fast = fast; ui.toggle(bA, on && !st.fast); ui.toggle(bF, on && st.fast); }
    function fire(animate) { const z = sampleZ(P, R), slit = R() < 0.5 ? 0 : 1; if (!animate) { mark(z); if (st.which) { lamp[slit].material.color.set(0xffb347); st.lampT = 0.12; } return z; }
      const tg = []; for (let i = 0; i < NG; i++) { const tz = -ZS + 0.5 + (i + R() * 0.8 + 0.1) / NG * (2 * ZS - 1); tg.push({ z: tz, b: intensity(o, tz) / P.mx }); }
      st.fly = { t: 0, z, slit, tg }; return z; }
    function burst(n) { for (let i = 0; i < n; i++) fire(false); }
    let bA, bF, bWh, bG; clearScreen();
    window.__qm = Object.assign(window.__qm || {}, { photons: { st, o, P: () => P, PC, PW, fire, burst, clearScreen, setWhich, setGhosts, setAuto } });
    const SPD = 11; // scene units per second for the pulse
    const v = { scene: S, home: { th: -0.95, ph: 0.72, d: 22, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 6, dMax: 45, phMin: 0.15, phMax: 1.52 }, cam: { fov: 45 },
      hint: 'Send photons one at a time · drag to turn · pinch to zoom',
      scale: ['Each photon lands as <b>one dot</b>. The faint green ripples are the wave that tells us <i>where dots are likely</i>; nobody can see that wave directly.', 'Real experiments use light so dim that only one photon is in the machine at a time. Here the photons are slowed down so you can watch.', 'The 👻 ghost dots are a picture of David Deutsch’s explanation (many universes). Each ghost is the same photon in another universe.', 'Ghosts are drawn for 14 sample spots on the screen; the real theory has a smooth continuum of them.'],
      tools() { ui.btn('📸 1 photon', () => { fire(true); if (!st.said1) st.said1 = SAY('quantum', 'one'); }); bA = ui.btn('▶ Slow', () => { setAuto(!(st.auto && !st.fast), false); if (st.auto) SAY('quantum', 'slow'); }); bF = ui.btn('⏩ Fast', () => { setAuto(!(st.auto && st.fast), true); if (st.auto) { setGhosts(false); SAY('quantum', 'fast'); } }); ui.btn('💥 +500', () => { burst(500); SAY('quantum', 'burst'); }); ui.btn('🧹 Clear', clearScreen);
        bWh = ui.btn('👁️ Which slit?', () => { setWhich(!st.which); SAY('quantum', st.which ? 'which-on' : 'which-off'); }); bG = ui.btn('👻 Ghosts', () => { setGhosts(!st.ghosts); SAY('quantum', st.ghosts ? 'ghosts-on' : 'ghosts-off'); }); ui.toggle(bWh, st.which); ui.toggle(bG, st.ghosts); setAuto(st.auto); },
      act(k) { if (k === 'ghosts') { setGhosts(true); fire(true); } if (k === 'which') setWhich(true); if (k === 'nowhich') setWhich(false); if (k === 'burst') burst(500); if (k === 'one') fire(true); SAY('quantum', { ghosts: 'ghosts-on', which: 'which-on', nowhich: 'which-off' }[k] || k); },
      enter() { tank.U.t.value = 0; },
      update(dt) { autoFit(C, v); tank.U.t.value += dt; if (st.lampT != null) { st.lampT -= dt; if (st.lampT < 0) { lamp.forEach(l => l.material.color.set(0x553311)); st.lampT = null; } }
        if (st.auto) { if (st.fast) { st.acc += dt * 60; while (st.acc >= 1) { st.acc--; fire(false); } } else if (!st.fly) fire(true); }
        const F = st.fly; ring.visible = rA.visible = rB.visible = flash.visible = ours.visible = false; ghosts.forEach(g => g.visible = false); sparks.forEach(g => g.visible = false); if (!F) return;
        F.t += dt; const t1 = (BX - SRCX) / SPD, t2 = t1 + (SX - BX) / SPD, tEnd = t2 + (st.ghosts ? 1.6 : 0.5);
        if (!st.ghosts) { if (F.t < t1) { ring.visible = true; const r = (F.t) * SPD; ring.scale.setScalar(0.01); ring.position.set(SRCX + r, 0.05, 0); ring.scale.set(0.25, 1, ZS * 0.9); }
          else if (F.t < t2) { const r = (F.t - t1) * SPD; const sl = o.n === 2 ? [-o.d / 2, o.d / 2] : [0]; [rA, rB].forEach((rr, i) => { if (i >= sl.length) return; rr.visible = true; rr.position.set(BX, 0.05, sl[i]); rr.scale.set(r, 1, r); }); if (st.which && F.t - t1 < 0.15) { lamp[F.slit].material.color.set(0xffb347); st.lampT = 0.25; } }
          else { if (!F.done) { mark(F.z, true); F.done = true; } flash.visible = true; flash.position.set(SX - 0.1, 1.1, F.z); flash.material.opacity = 1 - (F.t - t2) / 0.5; } }
        else { // ghosts: every target spot gets one instance through each slit; at the screen the pair adds (bright) or cancels (sparkle)
          const sl = [-o.d / 2, o.d / 2]; F.tg.forEach((tg, i) => { [0, 1].forEach(s => { const gsp = ghosts[i * 2 + s]; const u = F.t / t2; let p;
            if (u < 0.5) { const f = u / 0.5; p = new T.Vector3(lerp(SRCX, BX, f), 0.4, lerp(0, sl[s], f)); } else { const f = Math.min(1, (u - 0.5) / 0.5); p = new T.Vector3(lerp(BX, SX - 0.2, f), 0.4 + f * 0.7, lerp(sl[s], tg.z, f)); }
            gsp.visible = true; gsp.position.copy(p); gsp.material.color.set(st.which ? (s ? 0x7fb2ff : 0xffb347) : 0x9dffd0);
            if (u >= 1) { const k = clamp((F.t - t2) / 0.6, 0, 1), b = st.which ? 0.5 : tg.b; gsp.material.opacity = st.which ? 0.8 * (1 - k * 0.5) : (b < 0.2 ? 1 - k : 0.6 + 0.4 * b); gsp.scale.setScalar(0.45 + (st.which ? 0 : b * 0.5 * k));
              if (!st.which && b < 0.2 && s === 0) { const sp = sparks[i]; sp.visible = k < 1; sp.position.copy(p); sp.material.opacity = 1 - k; sp.scale.setScalar(0.4 + k * 1.2); } }
            else gsp.material.opacity = 0.85; }); });
          if (F.t >= t2 + 0.6) { if (!F.done) { mark(F.z, true); F.done = true; } ours.visible = true; ours.position.set(SX - 0.25, 1.1, F.z); } }
        if (F.t > tEnd) st.fly = null; },
      labels() { const L = [{ pos: new T.Vector3(SX, 2.5, -ZS + 1.2), txt: 'screen', cls: 'dim', msg: 'Every photon makes one tiny dot here, in one spot.' }];
        if (st.which) L.push({ pos: lamp[0].position.clone().add(new T.Vector3(0, 0.5, -0.6)), txt: '👁️ which-slit lamps', cls: 'o', msg: 'These lamps light up to show which slit the photon went through. Watching like this wipes out the stripes!' });
        if (st.fly && st.ghosts && st.fly.t > (SX - SRCX) / SPD + 0.4) L.push({ pos: new T.Vector3(SX, 2.7, st.fly.z), txt: '👤 our photon', cls: 'g', msg: 'In our universe, the photon landed here. The ghost photons in other universes landed in other bright spots.' });
        if (st.ghosts && st.fly && !st.which) L.push({ pos: new T.Vector3(BX, 1.4, 0), txt: '👻 one photon in many universes', cls: 'c', dy: -10, msg: 'David Deutsch’s idea: the photon we see has copies in other universes. They go through both slits and bump into each other. Where they cancel, no photon lands, in any universe.' });
        return L; },
      read() { const pat = st.n < 40 ? 'Too few dots yet: they look random' : st.which ? 'No stripes: just a big blob' : 'Stripes are appearing!';
        return `<div class="m3-mod">🌀 Quantum · One photon at a time</div><div class="m3-big">📸 ${st.n.toLocaleString()} photon${st.n === 1 ? '' : 's'}</div><div>${pat}</div><div>${st.which ? '👁️ We check which slit: <b>no interference</b>' : 'Nobody checks which slit: <b>interference</b>'}${st.ghosts ? ' · 👻 ghosts on' : ''}</div>`; },
      inset: { cap: () => st.which ? 'Watching: no stripes' : 'Not watching: stripes', draw(g, s) { g.fillStyle = 'rgba(8,12,40,.9)'; M3D.rr(g, 0, 0, s, s, 14); g.fill(); const Pp = st.which ? PW : PC; g.strokeStyle = st.which ? '#ffb347' : '#6dff9a'; g.lineWidth = 3; g.beginPath();
        for (let i = 0; i < Pp.M; i += 3) { const x = s * 0.08 + s * 0.84 * i / Pp.M, y = s * 0.85 - Pp.I[i] * s * 0.62; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#cfd6ff'; g.font = `600 ${Math.round(s * 0.075)}px system-ui`; g.textAlign = 'center'; g.fillText('where dots will pile up', s / 2, s * 0.95); } },
      strip: { h: 70, draw(g, w, h) { const tot = st.hist.reduce((a, b) => a + b, 0), mx = Math.max(1, ...st.hist); let sc = 1; if (tot > 0) { let ex = 0; for (let i = 0; i < P.M; i++) ex += P.I[i]; const perBin = tot / ex * (P.M / st.hist.length); sc = perBin / mx; }
        curve(g, w, h, P, { hist: st.hist, scale: tot ? Math.min(1, sc) : 1, left: 'Dots counted, side to side', right: 'yellow = what the math predicts' }); } },
      exit() { setAuto(false); st.fly = null; },
      dispose() { tank.dispose(); } };
    return v; }

  /* ---------- Mach–Zehnder table (shared by 🔀 Interferometer and 🌌 Many worlds) ---------- */
  const L_ = 6, BY = 0.6, PT = { src: [-3.6, BY, 0], bs1: [0, BY, 0], ma: [L_, BY, 0], mb: [0, BY, L_], bs2: [L_, BY, L_], d0: [L_ + 2.8, BY, L_], d1: [L_, BY, L_ + 2.8] };
  function mzProb(phi, blockB, decohered) { if (blockB) return { p0: 0.25, p1: 0.25, abs: 0.5 }; if (decohered) return { p0: 0.5, p1: 0.5, abs: 0 }; const c = Math.cos(phi / 2) ** 2; return { p0: c, p1: 1 - c, abs: 0 }; }
  function walk(pts, f) { const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = pts[i].distanceTo(pts[i - 1]); seg.push(l); tot += l; } let d = clamp(f, 0, 1) * tot; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) return pts[i].clone().lerp(pts[i + 1], seg[i] ? clamp(d / seg[i], 0, 1) : 0); d -= seg[i]; } return pts[pts.length - 1].clone(); }
  function makeMZ(K, S, opt) { const T = K.THREE, V = k => new T.Vector3(...PT[k]), g = new T.Group(); S.add(g);
    const table = new T.Mesh(new T.BoxGeometry(L_ + 9.5, 0.2, L_ + 7.5), new T.MeshStandardMaterial({ color: 0x1b1f3d, roughness: 0.9 })); table.position.set(L_ / 2 + 0.2, -0.1, L_ / 2 + 0.6); g.add(table);
    const grid = new T.GridHelper(16, 16, 0x2c3466, 0x232a55); grid.position.set(L_ / 2 + 0.2, 0.01, L_ / 2 + 0.6); g.add(grid);
    const glass = new T.MeshStandardMaterial({ color: 0x8fe8ff, transparent: true, opacity: 0.45, roughness: 0.1, metalness: 0.1 }), silver = new T.MeshStandardMaterial({ color: 0xdde3f0, roughness: 0.15, metalness: 0.9 });
    const mk = (geo, mat, p, ry) => { const m = new T.Mesh(geo, mat); m.position.copy(p); if (ry) m.rotation.y = ry; g.add(m); return m; };
    const bs1 = mk(new T.BoxGeometry(0.1, 1.1, 1.3), glass, V('bs1'), Math.PI / 4), bs2 = mk(new T.BoxGeometry(0.1, 1.1, 1.3), glass, V('bs2'), Math.PI / 4);
    mk(new T.BoxGeometry(0.12, 1.1, 1.3), silver, V('ma'), Math.PI / 4); mk(new T.BoxGeometry(0.12, 1.1, 1.3), silver, V('mb'), Math.PI / 4);
    const laser = mk(new T.BoxGeometry(1.6, 0.6, 0.6), new T.MeshStandardMaterial({ color: 0x40476e, metalness: 0.4, roughness: 0.4 }), V('src').add(new T.Vector3(-0.8, 0, 0)));
    const det = ['d0', 'd1'].map((k, i) => { const m = mk(new T.CylinderGeometry(0.45, 0.45, 0.8, 20), new T.MeshStandardMaterial({ color: 0x30365e, metalness: 0.4 }), V(k)); m.rotation[i ? 'x' : 'z'] = Math.PI / 2;
      const bulb = mk(new T.SphereGeometry(0.3, 18, 12), new T.MeshBasicMaterial({ color: 0x3a2a20 }), V(k).add(new T.Vector3(0, 0.75, 0))); return { m, bulb, t: 0 }; });
    const plate = mk(new T.BoxGeometry(0.16, 0.9, 0.9), new T.MeshStandardMaterial({ color: 0xffb347, transparent: true, opacity: 0.5 }), new T.Vector3(L_ / 2, BY, 0), 0);
    const block = mk(new T.BoxGeometry(0.9, 1.0, 0.35), new T.MeshStandardMaterial({ color: 0x5a3b2e, roughness: 0.9 }), new T.Vector3(0, BY, L_ / 2)); block.visible = false;
    const beamM = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false });
    function tube(a, b) { const d = new T.Vector3().subVectors(b, a), m = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, d.length(), 10, 1, true), beamM(0x5cff8a)); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); g.add(m); return m; }
    const half = new T.Vector3(0, BY, L_ / 2);
    const beams = { s0: tube(V('src'), V('bs1')), a1: tube(V('bs1'), V('ma')), a2: tube(V('ma'), V('bs2')), b1: tube(V('bs1'), half), b1b: tube(half, V('mb')), b2: tube(V('mb'), V('bs2')), o0: tube(V('bs2'), V('d0')), o1: tube(V('bs2'), V('d1')) };
    const paths = Object.values(beams).map(m => m); paths.forEach(m => { const l = K.line([[0, -0.5, 0], [0, 0.5, 0]], 0x5cff8a, 0.25, [0.12, 0.1]); l.scale.y = m.geometry.parameters.height; m.add(l); });
    function setBeams(I) { Object.keys(beams).forEach(k => { const v = I[k] || 0; beams[k].material.opacity = 0.9 * v; beams[k].scale.set(0.5 + v, 1, 0.5 + v); }); }
    function update(dt) { det.forEach(d => { d.t = Math.max(0, d.t - dt); d.bulb.material.color.setRGB(0.23 + d.t * 0.77 / 0.6 * 1.3, 0.16 + d.t * 1.4, 0.12 + d.t * 0.4); d.bulb.scale.setScalar(1 + d.t * 0.8); }); }
    const route = { A: [V('bs1'), V('ma'), V('bs2')], B: [V('bs1'), V('mb'), V('bs2')], in: [V('src'), V('bs1')], o0: [V('bs2'), V('d0')], o1: [V('bs2'), V('d1')] };
    return { g, V, beams, setBeams, det, plate, block, bs1, bs2, update, route, half }; }

  /* ===== 🔀 Mach–Zehnder interferometer ===== */
  function mz(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(700, 300, 91)); light(K, S); const M = makeMZ(K, S);
    const R = K.rng(4242), st = { phi: 0, block: false, mode: 'beam', n: [0, 0, 0], fly: null, auto: false };
    const tex = K.glowTex([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(160,255,190,.85)'], [1, 'rgba(0,255,100,0)']]);
    const pk = {}; ['in', 'A', 'B', 'o0', 'o1'].forEach(k => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.scale.setScalar(0.9); s.visible = false; S.add(s); pk[k] = s; });
    const boom = K.glow([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,140,80,.8)'], [1, 'rgba(255,60,0,0)']], 1.4); boom.visible = false; S.add(boom);
    function beams() { const p = mzProb(st.phi, st.block); if (st.mode !== 'beam') { M.setBeams({}); return; } M.setBeams({ s0: 1, a1: 0.5, a2: 0.5, b1: 0.5, b1b: st.block ? 0 : 0.5, b2: st.block ? 0 : 0.5, o0: p.p0, o1: p.p1 }); }
    function setPhi(x) { st.phi = x; M.plate.material.opacity = 0.15 + 0.6 * x / TAU; beams(); }
    function setBlock(on) { st.block = on; M.block.visible = on; ui.toggle(bB, on); reset(); beams(); }
    function setMode(m) { st.mode = m; ui.toggle(bBeam, m === 'beam'); ui.toggle(bOne, m === 'one'); beams(); if (m === 'beam') { st.auto = false; st.fly = null; } }
    function reset() { st.n = [0, 0, 0]; }
    function send() { if (st.mode !== 'one') setMode('one'); const p = mzProb(st.phi, st.block), u = R(); const out = st.block && u < p.abs ? 2 : (u < p.abs + p.p0 ? 0 : 1); st.fly = { t: 0, out }; return out; }
    function many(n) { for (let i = 0; i < n; i++) { const p = mzProb(st.phi, st.block), u = R(); st.n[st.block && u < p.abs ? 2 : (u < p.abs + p.p0 ? 0 : 1)]++; } }
    let bBeam, bOne, bB, bAuto; setPhi(0);
    window.__qm = Object.assign(window.__qm || {}, { mz: { st, send, many, setPhi, setBlock, setMode, reset, mzProb } });
    const v = { scene: S, home: { th: -0.65, ph: 0.95, d: 19, tx: L_ / 2 + 0.5, ty: 0, tz: L_ / 2 + 0.6 }, lim: { dMin: 5, dMax: 40, phMin: 0.1, phMax: 1.52 }, cam: { fov: 45 },
      hint: 'Send light or single photons · drag to turn · pinch to zoom',
      scale: ['Real interferometers are on a lab table like this, but the beams are invisible and the parts are much smaller.', 'We pick the setup so that with no delay, every photon goes to detector 0. A real machine is tuned to do this.', 'A single photon is drawn as a glowing blob that splits into two dimmer halves. That is one picture of the math, not something you can see: if you looked, you would only ever find a whole photon on one path.'],
      tools() { bBeam = ui.btn('🔦 Beam', () => { setMode('beam'); SAY('quantum', 'beam'); }); bOne = ui.btn('📸 1 photon', () => { send(); if (!st.said1) st.said1 = SAY('quantum', 'one'); }); bAuto = ui.btn('▶ Keep sending', () => { st.auto = !st.auto; if (st.auto) setMode('one'); ui.toggle(bAuto, st.auto); if (st.auto) SAY('quantum', 'keep'); }); ui.btn('💥 +100', () => { many(100); SAY('quantum', 'more'); });
        bB = ui.btn('🧱 Block path B', () => { setBlock(!st.block); SAY('quantum', st.block ? 'block-on' : 'block-off'); }); ui.toggle(bB, st.block);
        ui.slider('⏱️ Delay on path A', 0, TAU, 0.05, st.phi, x => { setPhi(x); return Math.round(x / TAU * 100) + '%'; }, 'Extra delay on path A'); ui.btn('🧹 Clear', reset); setMode(st.mode); ui.toggle(bAuto, st.auto); },
      act(k) { if (k === 'block') setBlock(true); if (k === 'open') setBlock(false); if (k === 'one') send(); if (k === 'half') setPhi(Math.PI); SAY('quantum', { block: 'block-on', open: 'block-off' }[k] || k); },
      update(dt) { autoFit(C, v); M.update(dt); Object.values(pk).forEach(s => s.visible = false); boom.visible = false; const F = st.fly;
        if (!F) { if (st.auto && st.mode === 'one') send(); return; } F.t += dt * 1.25; const t = F.t, p = mzProb(st.phi, st.block);
        if (t < 1) { pk.in.visible = true; pk.in.position.copy(walk(M.route.in, t)); pk.in.material.opacity = 1; }
        else if (t < 3) { const f = (t - 1) / 2; pk.A.visible = true; pk.A.position.copy(walk(M.route.A, f)); pk.B.visible = true; pk.B.position.copy(walk(M.route.B, st.block ? Math.min(f, 0.24) : f));
          const op = st.block && f > 0.25 ? (F.out === 2 ? 0 : 1) : 0.55; pk.A.material.opacity = F.out === 2 && f > 0.25 ? 0 : op; pk.B.material.opacity = st.block && f > 0.25 ? 0 : 0.55; pk.A.scale.setScalar(op > 0.9 ? 0.9 : 0.7); pk.B.scale.setScalar(0.7);
          if (st.block && f > 0.25 && f < 0.45 && F.out === 2) { boom.visible = true; boom.position.copy(M.block.position); boom.material.opacity = 1 - (f - 0.25) / 0.2; } }
        else if (t < 4.2 && F.out !== 2) { const f = (t - 3) / 1.2, e = st.block ? [0.5, 0.5] : [p.p0, p.p1]; [['o0', 0], ['o1', 1]].forEach(([k, i]) => { pk[k].visible = e[i] > 0.01; pk[k].position.copy(walk(M.route[k], f)); pk[k].material.opacity = Math.sqrt(e[i]) * 0.9; }); }
        else { if (!F.done) { F.done = true; st.n[F.out]++; if (F.out < 2) M.det[F.out].t = 0.6; } if (t > 4.6) st.fly = null; } },
      labels() { const V = M.V, p = mzProb(st.phi, st.block), pc = x => Math.round(x * 100) + '%';
        return [{ pos: V('bs1').add(new T.Vector3(-0.4, 1, -0.6)), txt: 'half mirror 1', cls: 'c', msg: 'A half-silvered mirror: half the light goes straight through, half bounces off.' },
          { pos: V('bs2').add(new T.Vector3(0.6, 1, -0.6)), txt: 'half mirror 2', cls: 'c', msg: 'The two paths meet again here. This is where they can add up or cancel.' },
          { pos: V('ma').add(new T.Vector3(0.6, 0.9, 0)), txt: 'mirror', cls: 'dim' }, { pos: V('mb').add(new T.Vector3(-0.7, 0.9, 0)), txt: 'mirror', cls: 'dim' },
          { pos: new T.Vector3(L_ / 2, 1.5, -0.4), txt: 'path A', cls: 'o', msg: 'Path A goes through the orange delay glass. Slide ⏱️ to make it a bit slower.' }, { pos: new T.Vector3(-0.6, 1.5, L_ * 0.7), txt: 'path B', cls: 'o', msg: st.block ? 'Path B is blocked! Now only path A can reach the detectors.' : 'Path B. Try 🧱 blocking it.' },
          { pos: V('d0').add(new T.Vector3(0, 1.5, 0)), txt: `detector 0 · ${pc(p.p0)}`, cls: 'g', msg: 'Detector 0 clicks when a photon arrives. The % is the chance for each photon.' },
          { pos: V('d1').add(new T.Vector3(0, 1.5, 0)), txt: `detector 1 · ${pc(p.p1)}`, cls: p.p1 < 0.01 ? 'r' : 'g', msg: p.p1 < 0.01 ? 'Nothing ever arrives here: the two paths cancel each other at this exit.' : 'Detector 1. Photons can arrive here now.' }]; },
      read() { const p = mzProb(st.phi, st.block), tot = st.n[0] + st.n[1] + st.n[2], pc = x => Math.round(x * 100) + '%';
        const big = st.block ? 'Blocked: no more cancelling' : p.p1 < 0.01 ? 'Every photon goes to detector 0' : p.p0 < 0.01 ? 'Every photon goes to detector 1' : 'Photons are split between the detectors';
        return `<div class="m3-mod">🌀 Quantum · Mach–Zehnder interferometer</div><div class="m3-big">${big}</div><div>Chance: 🟢 D0 <b>${pc(p.p0)}</b> · D1 <b>${pc(p.p1)}</b>${st.block ? ' · 🧱 absorbed <b>50%</b>' : ''}</div><div>${tot ? `Counted: D0 <b>${st.n[0]}</b> · D1 <b>${st.n[1]}</b>${st.block ? ' · absorbed <b>' + st.n[2] + '</b>' : ''}` : 'Send some photons to count them.'}</div>`; },
      inset: { cap: () => 'Counts so far', draw(g, s) { g.fillStyle = 'rgba(8,12,40,.9)'; M3D.rr(g, 0, 0, s, s, 14); g.fill(); const n = st.n, mx = Math.max(1, ...n), lab = ['D0', 'D1', '🧱'], col = ['#6dff9a', '#7fd8ff', '#c08a6a'], k = st.block ? 3 : 2;
        for (let i = 0; i < k; i++) { const x = s * (k === 3 ? 0.2 + i * 0.3 : 0.3 + i * 0.4), hh = n[i] / mx * s * 0.6; g.fillStyle = col[i]; M3D.rr(g, x - s * 0.1, s * 0.78 - hh, s * 0.2, Math.max(2, hh), 5); g.fill(); g.fillStyle = '#fff'; g.font = `700 ${Math.round(s * 0.08)}px system-ui`; g.textAlign = 'center'; g.fillText(lab[i], x, s * 0.9); g.fillText(String(n[i]), x, s * 0.74 - hh); } } },
      exit() { st.auto = false; st.fly = null; } };
    return v; }

  /* ===== 🌌 Many worlds (Deutsch): fungible instances on the interferometer ===== */
  function many(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(900, 300, 101)); light(K, S); const M = makeMZ(K, S); M.setBeams({}); M.plate.visible = true;
    const N = 32, R = K.rng(777), st = { phi: 0, rec: false, t: -1, slow: false, tally: [0, 0], last: null, us: 0 };
    const tex = K.glowTex([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']]);
    const inst = []; for (let i = 0; i < N; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xb8ffd8 })); s.scale.setScalar(0.32); s.visible = false; S.add(s);
      const a = i * 2.39996, r = 0.12 + 0.3 * Math.sqrt((i + 0.5) / N); inst.push({ s, off: new T.Vector3(r * Math.cos(a), 0.25 * Math.sin(i * 1.7), r * Math.sin(a)), arm: i % 2 ? 'B' : 'A', np: 0, fp: 0 }); }
    const sparks = [0, 1].map(() => { const s = K.glow([[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,120,220,.85)'], [1, 'rgba(255,0,150,0)']], 1.2); s.visible = false; S.add(s); return s; });
    const lampPos = new T.Vector3(-1.1, BY + 0.5, L_ / 2), lamp = new T.Mesh(new T.SphereGeometry(0.3, 18, 12), new T.MeshBasicMaterial({ color: 0x3a2a20 })); lamp.position.copy(lampPos); lamp.visible = false; S.add(lamp);
    const lampBase = new T.Mesh(new T.CylinderGeometry(0.2, 0.3, 0.5, 14), new T.MeshStandardMaterial({ color: 0x30365e })); lampBase.position.set(lampPos.x, 0.25, lampPos.z); lampBase.visible = false; S.add(lampBase);
    const NA = 60, air = []; for (let i = 0; i < NA; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffb347 })); s.scale.setScalar(0.16); s.visible = false; S.add(s); air.push({ s, v: new T.Vector3(R() - 0.5, R() * 0.6, R() - 0.5).normalize().multiplyScalar(1.2 + R() * 1.8), p: lampPos.clone() }); }
    const ring = K.circle(0.32, 0xffd23f, 1, 48); ring.visible = false; S.add(ring);
    const youTex = K.canvasTex(128, 128, (g, w) => { g.font = '100px system-ui,"Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🧑', w / 2, w / 2 + 6); });
    const YO = new T.Vector3(L_ + 3.3, 0.45, L_ + 3.3), YG = [new T.Vector3(L_ + 3.4, 0.45, L_ - 2.6), new T.Vector3(L_ - 2.6, 0.45, L_ + 3.4)], CY = [new T.Color(0x9dffb8), new T.Color(0x9fdcff)], CW = new T.Color(0xffffff);
    const yous = inst.map((o, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: youTex, transparent: true, depthWrite: false })); s.scale.setScalar(0.62); s.position.copy(YO); S.add(s); return { s, j: new T.Vector3(0.05 * Math.cos(i * 2.4), 0.02 * Math.sin(i), 0.05 * Math.sin(i * 2.4)) }; });
    const pads = [0, 1].map(k => { const d = K.circle(1.25, k ? 0x7fd8ff : 0x6dff9a, 0.9, 64); d.position.copy(YG[k]).setY(0.04); d.visible = false; S.add(d); return d; });
    const T_SPLIT = 5.1; // the yous split once the detector click reaches them
    function youPos(i, t) { const o = inst[i], y = yous[i], home = YO.clone().add(y.j); if (t < T_SPLIT) return home; const k = o.gk || 0, tgt = YG[o.fp].clone().add(new T.Vector3((k % 6 - 2.5) * 0.42, 0, (Math.floor(k / 6) - 2) * 0.42)); return home.lerp(tgt, sm(clamp((t - T_SPLIT) / 1.2, 0, 1))); }
    function youState() { const t = st.t, split = t >= T_SPLIT; return { split, fungible: !split || inst.every(o => o.fp === inst[0].fp), groups: [0, 1].map(k => split ? inst.filter(o => o.fp === k).length : 0), ours: split ? inst[st.us].fp : null, sawMatchesClick: split ? inst.every((o, i) => o.fp === (yous[i].s.position.distanceTo(YG[0]) < yous[i].s.position.distanceTo(YG[1]) ? 0 : 1)) : null }; }
    const C0 = new T.Color(0xb8ffd8), CA = new T.Color(0x7fb2ff), CB = new T.Color(0xffb347);
    function setRec(on) { st.rec = on; lamp.visible = lampBase.visible = on; ui.toggle(bR, on); st.t = -1; }
    function setPhi(x) { st.phi = x; M.plate.material.opacity = 0.15 + 0.6 * x / TAU; }
    function send() { const p = mzProb(st.phi, false, st.rec), n0 = Math.round(N * p.p0); // naive split: half of each arm to each port; then interference moves instances to their final port
      const A = inst.filter(o => o.arm === 'A'), B = inst.filter(o => o.arm === 'B'); [A, B].forEach(g => g.forEach((o, j) => o.np = j % 2));
      if (st.rec) inst.forEach(o => o.fp = o.np); else { const order = [...inst].sort((a, b) => a.np - b.np); order.forEach((o, j) => o.fp = j < n0 ? 0 : 1); }
      [0, 1].forEach(k => inst.filter(o => o.fp === k).forEach((o, j) => o.gk = j)); st.us = Math.floor(R() * N); st.last = inst[st.us].fp; st.t = 0; st.counted = false; air.forEach(a => { a.p.copy(lampPos); a.s.visible = false; }); return st.last; }
    // timeline (s): 0–1 bundle travels in · 1–3 two arms · 3–3.6 meet at half mirror 2 · 3.6–4.8 exits · 4.8+ detectors click, "us" ring
    const TL = { in: 1, arms: 3, meet: 3.6, out: 4.8, end: 7 };
    function phase() { const t = st.t; if (t < 0) return 'ready'; if (t < TL.in) return 'fungible'; if (t < TL.arms) return 'split'; if (t < TL.out) return 'meet'; return 'done'; }
    let bR, bSlow;
    window.__qm = Object.assign(window.__qm || {}, { many: { st, inst, send, setRec, setPhi, phase, mzProb, you: youState, jump: t => { st.t = t; } } });
    const v = { scene: S, home: { th: -0.65, ph: 0.95, d: 19, tx: L_ / 2 + 0.5, ty: 0, tz: L_ / 2 + 0.6 }, lim: { dMin: 5, dMax: 40, phMin: 0.1, phMax: 1.52 }, cam: { fov: 45 },
      hint: 'Send one photon and watch its copies · drag to turn · pinch to zoom',
      scale: ['This is <b>David Deutsch’s explanation</b> (the many-worlds, or Everett, view). It explains each click as happening in many universes at once.', 'One photon is drawn as 32 dots: 32 of its instances in 32 universes. The real theory has a continuous infinity of them, and the dots stand for <i>shares</i> of that.', 'Universes are not little bubbles sitting side by side; the dots are drawn in one room so you can compare them.', 'The air puffs from the lamp stand for the record spreading out (light, heat, air molecules).', 'The little 🧑 yous are a cartoon: a real person is trillions of particles, and all of them take part in the split.'],
      tools() { ui.btn('📸 Send a photon', () => { send(); if (!st.said1) st.said1 = SAY('quantum', 'send'); }); bR = ui.btn('📝 Record path B', () => { setRec(!st.rec); SAY('quantum', st.rec ? 'rec-on' : 'rec-off'); }); ui.toggle(bR, st.rec); bSlow = ui.btn('🐢 Slow', () => { st.slow = !st.slow; ui.toggle(bSlow, st.slow); if (st.slow) SAY('quantum', 'slow'); }); ui.toggle(bSlow, st.slow);
        ui.slider('⏱️ Delay on path A', 0, TAU, 0.05, st.phi, x => { setPhi(x); return Math.round(x / TAU * 100) + '%'; }, 'Extra delay on path A'); },
      act(k) { if (k === 'send') send(); if (k === 'rec') { setRec(true); send(); } if (k === 'norec') { setRec(false); send(); } if (k === 'rec' || k === 'norec') SAY('quantum', k === 'rec' ? 'rec-on' : 'rec-off'); },
      update(dt) { autoFit(C, v); M.update(dt); yous.forEach((y, i) => { const sp = st.t >= T_SPLIT; y.s.position.copy(youPos(i, Math.max(0, st.t))); y.s.material.color.copy(CW); y.s.scale.setScalar(sp && i === st.us ? 1.0 : 0.72); }); pads.forEach((d, k) => { d.visible = st.t >= T_SPLIT && inst.some(o => o.fp === k); });
        if (st.t < 0) { inst.forEach(o => o.s.visible = false); sparks.forEach(s => s.visible = false); ring.visible = false; return; }
        st.t += dt * (st.slow ? 0.45 : 0.9); const t = st.t, V = M.V; let lampOn = false;
        inst.forEach((o, i) => { let p; const tagged = st.rec && t > TL.in + 0.5 * (TL.arms - TL.in) && o.arm === 'B';
          if (t < TL.in) p = walk(M.route.in, t / TL.in); else if (t < TL.arms) p = walk(M.route[o.arm], (t - TL.in) / (TL.arms - TL.in));
          else if (t < TL.meet) { const f = (t - TL.arms) / (TL.meet - TL.arms); p = V('bs2').add(new T.Vector3(o.np ? 0 : 0.9 * f, 0, o.np ? 0.9 * f : 0)); }
          else { const f = clamp((t - TL.meet) / (TL.out - TL.meet), 0, 1), from = V('bs2').add(new T.Vector3(o.np ? 0 : 0.9, 0, o.np ? 0.9 : 0)), to = V(o.fp ? 'd1' : 'd0'); p = from.lerp(to, sm(f)); }
          const spread = t < TL.in ? 0.6 : 1; o.s.position.copy(p).addScaledVector(o.off, spread); o.s.visible = true;
          const col = st.rec && t > TL.in + 0.5 * (TL.arms - TL.in) ? (o.arm === 'B' ? CB : CA) : C0; o.s.material.color.copy(col); if (tagged) lampOn = true;
          o.s.scale.setScalar(t > TL.out && i === st.us ? 0.42 : 0.32); });
        // interference sparkle where instances leave the port they would have taken without interference
        const moved = inst.filter(o => o.np !== o.fp).length; [0, 1].forEach(k => { const s = sparks[k], on = !st.rec && moved > 0 && t > TL.meet - 0.2 && t < TL.meet + 0.8 && inst.some(o => o.np === k && o.fp !== k); s.visible = on; if (on) { s.position.copy(V('bs2')).add(new T.Vector3(k ? 0 : 1.0, 0.1, k ? 1.0 : 0)); const f = (t - TL.meet + 0.2) / 1.0; s.material.opacity = 1 - f; s.scale.setScalar(0.6 + f * 1.6); } });
        if (st.rec) { lamp.material.color.set(lampOn ? 0xffb347 : 0x3a2a20); if (lampOn) air.forEach(a => { a.s.visible = true; a.p.addScaledVector(a.v, dt * (st.slow ? 0.45 : 0.9)); a.s.position.copy(a.p); a.s.material.opacity = clamp(1 - a.p.distanceTo(lampPos) / 6, 0, 1) * 0.8; }); else air.forEach(a => a.s.visible = a.s.visible && t < TL.end); }
        if (t > TL.out && !st.counted) { st.counted = true; st.tally[st.last]++; SAY('quantum', inst.every(o => o.fp === inst[0].fp) ? 'same' : 'split'); M.det[0].t = inst.some(o => o.fp === 0) ? 0.6 : 0; M.det[1].t = inst.some(o => o.fp === 1) ? 0.6 : 0; }
        ring.visible = t > T_SPLIT; if (ring.visible) { ring.position.copy(yous[st.us].s.position); ring.position.y = 0.06; ring.scale.setScalar(1.3); }
        if (t > TL.end) { st.t = TL.end; } },
      labels() { const ph = phase(), V = M.V, L = []; const cnt = k => inst.filter(o => o.fp === k).length;
        if (ph === 'fungible') L.push({ pos: V('src').add(new T.Vector3(1.5, 1.4, 0)), txt: '32 identical copies = fungible', cls: 'c', msg: 'Fungible means: exactly alike, no way at all to tell them apart, like two identical coins in your bank account.' });
        if (ph === 'split') { L.push({ pos: new T.Vector3(L_ / 2, 1.6, -0.4), txt: 'half the universes: path A', cls: 'o' }); L.push({ pos: new T.Vector3(-0.6, 1.6, L_ * 0.72), txt: 'other half: path B', cls: 'o' }); }
        if (st.rec && ph !== 'ready' && ph !== 'fungible') L.push({ pos: lampPos.clone().add(new T.Vector3(0, 0.7, 0)), txt: '📝 lamp: ON only where the photon took B', cls: 'o', dy: -8, msg: 'The lamp records the path. In the universes where the photon went by B, the lamp is ON; in the others it stays OFF. Lamp and photon are now entangled.' });
        if (ph === 'meet') L.push({ pos: V('bs2').add(new T.Vector3(0.8, 1.5, 0.8)), txt: st.rec ? 'not alike any more: no cancelling' : (cnt(1) === 0 ? 'paths to D1 cancel out ✨' : 'paths meet and interfere ✨'), cls: st.rec ? 'r' : 'g', msg: st.rec ? 'The two groups now differ (lamp ON vs OFF), so they cannot cancel. Each splits half and half.' : 'The two groups become identical again. Their paths to one exit cancel, so every instance goes the other way.' });
        if (st.t < T_SPLIT) L.push({ pos: YO.clone().add(new T.Vector3(0, 0.8, 0)), txt: ph === 'ready' ? '🧑 you, watching' : '🧑 32 identical yous (fungible)', cls: 'c', msg: 'You are made of particles too, so you have instances in all 32 universes. Until a result reaches you, they are exactly alike: fungible.' });
        if (st.t >= T_SPLIT) { [0, 1].forEach(k => { const n = cnt(k); if (n) L.push({ pos: YG[k].clone().add(new T.Vector3(0, 1.7, 0)), dy: -14, txt: n === 32 ? `all 32 yous saw D${k}: still alike` : `${n} yous saw D${k} click`, cls: 'g', msg: n === 32 ? 'Every universe got the same click, so all your copies saw the same thing. They are still fungible.' : `In ${n} universes the click was at D${k}. Those copies of you saw D${k}. They are different from the others now.` }); });
          L.push({ pos: yous[st.us].s.position.clone(), txt: '👤 this you is us', cls: 'o', dy: 30, msg: 'We only see one outcome. The other copies of you, in the other universes, saw theirs.' }); }
        return L; },
      read() { const ph = phase(), cnt = k => inst.filter(o => o.fp === k).length, mod = '<div class="m3-mod">🌀 Quantum · Many universes (David Deutsch’s view)</div>';
        const T_ = { ready: ['One photon, many universes', 'Tap 📸 to send one photon. Each dot is the <b>same</b> photon in a different universe.'],
          fungible: ['1 · Fungible', 'All 32 copies are exactly alike: <b>fungible</b>. Right now it is really one history.'],
          split: ['2 · Split', st.rec ? 'Half go each way, and the 📝 lamp <b>records</b> path B: <b>entangled</b>.' : 'Half the universes send the photon along A, half along B. Nothing records which.'],
          meet: [st.rec ? '3 · Decoherence: no interference' : '3 · Interference', st.rec ? 'The record spreads into the air. The groups are different now, so they cannot cancel.' : 'The groups become fungible again and <b>interfere</b>: some ways out cancel.'],
          done: [st.t >= T_SPLIT && cnt(0) && cnt(1) ? '4 · Measured: you split too' : '4 · Measured', `D0 in <b>${cnt(0)}</b> universes, D1 in <b>${cnt(1)}</b>. ${cnt(0) && cnt(1) ? `<b>${cnt(0)}</b> yous saw D0, <b>${cnt(1)}</b> saw D1. Ours saw <b>D${st.last}</b>.` : `All 32 yous saw <b>D${st.last}</b>, so they stay alike.`}`] }[ph];
        return `${mod}<div class="m3-big">${T_[0]}</div><div>${T_[1]}</div>${st.tally[0] + st.tally[1] ? `<div>Our results so far: D0 <b>${st.tally[0]}</b> · D1 <b>${st.tally[1]}</b></div>` : ''}`; },
      inset: { cap: () => st.rec ? 'Recorded: 50 / 50' : 'Not recorded', draw(g, s) { g.fillStyle = 'rgba(8,12,40,.9)'; M3D.rr(g, 0, 0, s, s, 14); g.fill(); const p = mzProb(st.phi, false, st.rec), col = ['#6dff9a', '#7fd8ff'];
        [p.p0, p.p1].forEach((v, i) => { const x = s * (0.3 + i * 0.4), hh = v * s * 0.6; g.fillStyle = col[i]; M3D.rr(g, x - s * 0.11, s * 0.78 - hh, s * 0.22, Math.max(2, hh), 5); g.fill(); g.fillStyle = '#fff'; g.font = `700 ${Math.round(s * 0.08)}px system-ui`; g.textAlign = 'center'; g.fillText('D' + i, x, s * 0.9); g.fillText(Math.round(v * 32) + '/32', x, s * 0.74 - hh); }); } },
      exit() { st.t = -1; } };
    return v; }

  /* ===== 💻 Quantum computer: Grover search ===== */
  function grover(N, marked, steps, noise, R) { let re = new Array(N).fill(1 / Math.sqrt(N)), im = new Array(N).fill(0); // spread
    for (let s = 0; s < steps; s++) { re[marked] *= -1; im[marked] *= -1; if (noise) dephase(re, im, noise, R); const mr = re.reduce((a, b) => a + b, 0) / N, mi = im.reduce((a, b) => a + b, 0) / N; re = re.map(x => 2 * mr - x); im = im.map(x => 2 * mi - x); }
    return re.map((x, i) => x * x + im[i] * im[i]); }
  function dephase(re, im, k, R) { for (let i = 0; i < re.length; i++) { const th = (R() - 0.5) * 2 * k, c = Math.cos(th), s = Math.sin(th), a = re[i], b = im[i]; re[i] = a * c - b * s; im[i] = a * s + b * c; } }
  const bestSteps = N => Math.round(Math.PI / 4 * Math.sqrt(N) - 0.5);
  function qc(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(900, 300, 111)); light(K, S);
    const R = K.rng(2026), st = { N: 8, star: 5, stage: 'start', steps: 0, noise: false, re: [], im: [], disp: [], look: null, queue: [], qT: 0, lidT: 0 };
    const root = new T.Group(); S.add(root); let boxes = [], bars = [], lids = [];
    const Y0 = 2.6, BAR = 3.0, gold = new T.Color(0xffc857), purp = new T.Color(0xb57bff);
    const zero = K.line([[-8, Y0, 0], [8, Y0, 0]], 0x8f9ad8, 0.6, [0.2, 0.15]); S.add(zero); const mean = K.line([[-8, Y0, 0], [8, Y0, 0]], 0xff6fb5, 0.95, [0.3, 0.15]); mean.visible = false; S.add(mean);
    const starTex = K.canvasTex(128, 128, (g, w) => { g.font = '100px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⭐', w / 2, w / 2 + 6); });
    const star = new T.Sprite(new T.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false })); star.scale.setScalar(0.7); S.add(star);
    const pick = K.glow([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,220,120,.9)'], [1, 'rgba(255,200,0,0)']], 2.2); pick.visible = false; S.add(pick);
    const sp = () => Math.min(1.5, 13.5 / st.N), xOf = i => (i - (st.N - 1) / 2) * sp();
    function build() { while (root.children.length) { const c = root.children.pop(); c.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } boxes = []; bars = []; lids = [];
      const w = sp() * 0.72; for (let i = 0; i < st.N; i++) { const b = new T.Mesh(new T.BoxGeometry(w, 0.7, w), new T.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.8 })); b.position.set(xOf(i), 0.35, 0); b.userData.i = i; root.add(b); boxes.push(b);
        const lid = new T.Mesh(new T.BoxGeometry(w * 1.04, 0.1, w * 1.04), new T.MeshStandardMaterial({ color: 0xa8743f, roughness: 0.7 })); lid.geometry.translate(0, 0, w * 0.52); lid.position.set(xOf(i), 0.75, -w * 0.52); root.add(lid); lids.push(lid);
        const bar = new T.Mesh(new T.BoxGeometry(w * 0.55, 1, w * 0.55), new T.MeshStandardMaterial({ color: 0xffc857, emissive: 0x332200, roughness: 0.4 })); bar.position.set(xOf(i), Y0, 0); root.add(bar); bars.push(bar); }
      const half = st.N * sp() / 2 + 0.3; K.setLine(zero, [new T.Vector3(-half, Y0, 0), new T.Vector3(half, Y0, 0)]); placeStar(); }
    function placeStar() { star.position.set(xOf(st.star), 0.35, sp() * 0.5 + 0.05); }
    function reset(N) { if (N) st.N = N; if (st.star >= st.N) st.star = Math.floor(R() * st.N); st.stage = 'start'; st.steps = 0; st.re = new Array(st.N).fill(0); st.im = new Array(st.N).fill(0); st.re[0] = 1; st.disp = st.re.slice(); st.look = null; st.queue = []; mean.visible = false; pick.visible = false; build(); paint(); }
    function prob(i) { return st.re[i] ** 2 + st.im[i] ** 2; }
    function signed(i) { const a = Math.sqrt(prob(i)); return Math.atan2(st.im[i], st.re[i]) > Math.PI / 2 || Math.atan2(st.im[i], st.re[i]) < -Math.PI / 2 ? -a : a; }
    function paint() { (NB || []).forEach(([n, b]) => ui.toggle(b, n === st.N)); if (bNoise) ui.toggle(bNoise, st.noise); }
    function spread() { if (st.stage !== 'start') { ui.toast('Already spread. Press 🔄 to start over.'); return false; } st.re = new Array(st.N).fill(1 / Math.sqrt(st.N)); st.im = new Array(st.N).fill(0); st.stage = 'spread'; return true; }
    function markIt() { if (st.stage === 'start') { ui.toast('First ① Spread.'); return false; } if (st.stage === 'looked') { ui.toast('Press 🔄 to start a new search.'); return false; } if (st.stage === 'marked') { ui.toast('Now ③ Interfere.'); return false; }
      st.re[st.star] *= -1; st.im[st.star] *= -1; if (st.noise) dephase(st.re, st.im, 0.9, R); st.stage = 'marked'; return true; }
    function interfere() { if (st.stage !== 'marked') { ui.toast(st.stage === 'start' ? 'First ① Spread.' : st.stage === 'looked' ? 'Press 🔄 to start a new search.' : 'First ② Mark the star.'); return false; }
      const N = st.N, mr = st.re.reduce((a, b) => a + b, 0) / N, mi = st.im.reduce((a, b) => a + b, 0) / N; st.meanV = Math.sign(mr || 1) * Math.hypot(mr, mi); st.re = st.re.map(x => 2 * mr - x); st.im = st.im.map(x => 2 * mi - x); if (st.noise) dephase(st.re, st.im, 0.9, R); st.stage = 'spread'; st.steps++; st.meanT = 1.4; return true; }
    function look() { if (st.stage === 'start') { ui.toast('First ① Spread.'); return; } if (st.stage === 'looked') { ui.toast('Press 🔄 to start a new search.'); return; } let u = R(), i = 0; for (; i < st.N - 1; i++) { u -= prob(i); if (u <= 0) break; }
      st.look = { i, found: i === st.star, p: prob(st.star) }; st.re = new Array(st.N).fill(0); st.im = new Array(st.N).fill(0); st.re[i] = 1; st.stage = 'looked'; st.lidT = 0; return st.look; }
    function auto() { reset(); const k = bestSteps(st.N); st.queue = [spread]; for (let s = 0; s < k; s++) st.queue.push(markIt, interfere); st.qT = 0.3; }
    let NB = [], bNoise;
    window.__qm = Object.assign(window.__qm || {}, { qc: { st, reset, spread, markIt, interfere, look, auto, prob, grover, bestSteps, hide: i => { st.star = i; placeStar(); reset(); } } });
    reset();
    const v = { scene: S, home: { th: 0, ph: 0.32, d: 17, tx: 0, ty: 2.2, tz: 0 }, lim: { dMin: 5, dMax: 40, phMin: -0.2, phMax: 1.45 }, cam: { fov: 45 },
      hint: 'Tap a box to hide the star · then ① ② ③ … ④ Look',
      scale: ['A real quantum computer does this with qubits, not boxes. 8 boxes need just 3 qubits.', 'The bars are <b>amplitudes</b>: the quantum wave for each box. Up and down both count: the chance of finding a box is the bar’s height squared.', 'The “universes” follow David Deutsch’s explanation of why this works.', '💨 Noise is a simple stand-in for real errors: it gives each bar a random nudge.'],
      tools() { const QB = (f, id) => () => { const r = f(); if (r) SAY('quantum', typeof id === 'function' ? id(r) : id); }; NB = [4, 8, 16].map(n => [n, ui.btn(n + ' boxes', () => { reset(n); SAY('quantum', 'n' + n); })]); ui.btn('① Spread', QB(spread, 'spread')); ui.btn('② Mark ⭐', QB(markIt, 'mark')); ui.btn('③ Interfere', QB(interfere, 'interfere')); ui.btn('④ Look 👀', QB(look, r => r.found ? 'look-found' : 'look-miss')); ui.btn('⏩ Best way', () => { auto(); SAY('quantum', 'auto'); }); ui.btn('🔄 Start over', () => reset()); ui.btn('🎲 Hide star', () => { st.star = Math.floor(R() * st.N); placeStar(); reset(); SAY('quantum', 'hide'); }); bNoise = ui.btn('💨 Noise', () => { st.noise = !st.noise; paint(); SAY('quantum', st.noise ? 'noise-on' : 'noise-off'); }); paint(); },
      act(k) { if (k === 'auto') auto(); if (k === 'n4') reset(4); if (k === 'n16') reset(16); if (k === 'noise') { st.noise = true; paint(); auto(); } SAY('quantum', k === 'n4' || k === 'n16' ? k : 'auto'); },
      onTap(rc) { const hit = rc.intersectObjects(boxes.concat(lids), false)[0]; if (!hit) return; const i = boxes.indexOf(hit.object) >= 0 ? boxes.indexOf(hit.object) : lids.indexOf(hit.object); if (i < 0) return; st.star = i; placeStar(); reset(); ui.toast('Star hidden in box ' + (i + 1) + '. The computer does not know which!'); SAY('quantum', 'hide'); },
      update(dt) { autoFit(C, v); if (st.queue.length) { st.qT -= dt; if (st.qT <= 0) { const f = st.queue.shift(); f(); st.qT = 1.1; if (!st.queue.length && st.stage === 'spread' && st.steps) SAY('quantum', 'auto-done'); } }
        for (let i = 0; i < st.N; i++) { const tgt = st.stage === 'start' ? 0 : signed(i); st.disp[i] = lerp(st.disp[i] || 0, tgt, 1 - Math.exp(-dt * 6)); const h = st.disp[i] * BAR, b = bars[i]; b.visible = Math.abs(h) > 0.01; b.scale.y = Math.max(0.001, Math.abs(h)); b.position.y = Y0 + h / 2;
          const neg = st.disp[i] < 0; b.material.color.copy(neg ? purp : gold); b.material.emissive.setHex(i === st.star && st.stage !== 'start' ? 0x553300 : 0x110800); }
        if (st.meanT > 0) { st.meanT -= dt; mean.visible = true; const half = st.N * sp() / 2 + 0.3, y = Y0 + st.meanV * BAR; K.setLine(mean, [new T.Vector3(-half, y, 0.01), new T.Vector3(half, y, 0.01)]); } else mean.visible = false;
        lids.forEach((l, i) => { const open = st.look && st.look.i === i; l.rotation.x = lerp(l.rotation.x, open ? -1.9 : 0, 1 - Math.exp(-dt * 5)); });
        pick.visible = !!(st.look && st.look.found); if (pick.visible) { st.lidT += dt; pick.position.set(xOf(st.star), 1.0 + Math.min(1.2, st.lidT), 0); star.position.set(xOf(st.star), 1.0 + Math.min(1.2, st.lidT), 0); } else placeStar(); },
      labels() { const L = [{ pos: new T.Vector3(xOf(st.star), 0.2, sp() * 0.5), txt: 'you hid ⭐ here', cls: 'o', dy: 30, msg: 'You know where the star is. The computer does not: it has to search.' }];
        if (st.stage !== 'start' && st.stage !== 'looked') { L.push({ pos: new T.Vector3(xOf(st.star), Y0 + st.disp[st.star] * BAR + (st.disp[st.star] < 0 ? -0.3 : 0.4), 0), txt: Math.round(prob(st.star) * 100) + '%', cls: 'g', dy: st.disp[st.star] < 0 ? 22 : -10, msg: 'Chance of finding the star if you look now. In Deutsch’s words: the share of universes where the computer would show the star.' }); }
        if (st.stage === 'spread' && st.steps === 0) L.push({ pos: new T.Vector3(0, Y0 + BAR / Math.sqrt(st.N) + 0.7, 0), txt: `${st.N} groups of universes: each checks one box`, cls: 'c', msg: 'After ① Spread, the computer is in a different state in different universes: in each group it is looking in a different box.' });
        if (st.meanT > 0) L.push({ pos: new T.Vector3(st.N * sp() / 2 + 0.2, Y0 + st.meanV * BAR, 0), txt: 'average', cls: 'r', msg: 'Interfere flips every bar around this average line. The upside-down star bar jumps way up; the others shrink.' });
        return L; },
      read() { const P = prob(st.star), b = bestSteps(st.N), mod = '<div class="m3-mod">🌀 Quantum · How a quantum computer searches</div>';
        if (st.stage === 'looked') return `${mod}<div class="m3-big">${st.look.found ? '⭐ Found it!' : '😕 Wrong box (' + (st.look.i + 1) + ')'}</div><div>The chance was <b>${Math.round(st.look.p * 100)}%</b> after <b>${st.steps}</b> round${st.steps === 1 ? '' : 's'}.</div><div>A normal computer needs about <b>${st.N / 2}</b> peeks on average.</div>`;
        const big = st.stage === 'start' ? `${st.N} boxes, one hidden ⭐` : st.stage === 'marked' ? '② Marked: star bar flipped down' : st.steps === 0 ? '① Spread over all boxes' : `③ After ${st.steps} round${st.steps === 1 ? '' : 's'}`;
        return `${mod}<div class="m3-big">${big}</div><div>Chance to find ⭐ now: <b>${Math.round(P * 100)}%</b>${st.stage !== 'start' ? '' : ' (nothing spread yet)'}</div><div>Best: <b>${b}</b> round${b === 1 ? '' : 's'} of ②③, then ④ Look${st.noise ? ' · 💨 noise on' : ''}</div>`; },
      inset: { cap: () => 'Peeks needed', draw(g, s) { g.fillStyle = 'rgba(8,12,40,.9)'; M3D.rr(g, 0, 0, s, s, 14); g.fill(); const rows = [4, 16, 100, 10000].map(n => [n, n / 2, bestSteps(n)]), fmt = n => n.toLocaleString('en-US');
        g.textAlign = 'left'; g.font = `700 ${Math.round(s * 0.062)}px system-ui`; g.fillStyle = '#cfd6ff'; g.fillText('boxes', s * 0.05, s * 0.12); g.fillStyle = '#ffb347'; g.fillText('normal', s * 0.38, s * 0.12); g.fillStyle = '#6dff9a'; g.fillText('quantum', s * 0.64, s * 0.12);
        rows.forEach(([n, c, q], r) => { const y = s * (0.31 + r * 0.19); g.font = `700 ${Math.round(s * 0.078)}px system-ui`; g.fillStyle = '#fff'; g.fillText(fmt(n), s * 0.06, y); g.fillStyle = '#ffb347'; g.fillText(fmt(c), s * 0.38, y); g.fillStyle = '#6dff9a'; g.fillText(fmt(q), s * 0.7, y); }); } },
      strip: { h: 64, draw(g, w, h) { g.fillStyle = 'rgba(8,12,40,.92)'; M3D.rr(g, 0, 0, w, h, 12); g.fill(); const x0 = 14, x1 = w - 14, bw = (x1 - x0) / st.N, y0 = h - 18;
        for (let i = 0; i < st.N; i++) { const p = st.stage === 'start' ? 0 : prob(i), bh = p * (h - 30); g.fillStyle = i === st.star ? '#ffc857' : '#7fd8ff'; g.fillRect(x0 + i * bw + 2, y0 - bh, bw - 4, Math.max(1, bh)); }
        g.fillStyle = '#cfd6ff'; g.font = '600 12px system-ui,sans-serif'; g.textAlign = 'left'; g.fillText('Chance of each box (share of universes)', x0, h - 4); g.textAlign = 'right'; g.fillText('⭐ box in yellow', x1, h - 4); } },
      exit() { st.queue = []; } };
    return v; }

  /* ===== 🔢 Quantum factoring (Shor-style period finding, tiny numbers) ===== */
  const modpow = (a, e, N) => { let r = 1 % N; for (let i = 0; i < e; i++) r = r * a % N; return r; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  function periodOf(a, N) { let v = a % N, r = 1; while (v !== 1) { v = v * a % N; r++; if (r > N) return null; } return r; }
  // Probability of reading y from the counter after the quantum Fourier transform: P(y) = Σ_c |(1/Q) Σ_{x: f(x)=c} e^{2πixy/Q}|²
  function shorProbs(a, N, Q) { const f = [...Array(Q)].map((_, x) => modpow(a, x, N)), vals = [...new Set(f)], P = new Array(Q).fill(0);
    for (let y = 0; y < Q; y++) vals.forEach(c => { let re = 0, im = 0; for (let x = 0; x < Q; x++) if (f[x] === c) { const th = TAU * x * y / Q; re += Math.cos(th); im += Math.sin(th); } P[y] += (re * re + im * im) / (Q * Q); });
    return { f, P }; }
  function contFrac(y, Q, N) { let h1 = 1, h2 = 0, k1 = 0, k2 = 1, num = y, den = Q, best = { p: 0, q: 1 };
    while (den) { const t = Math.floor(num / den), h = t * h1 + h2, k = t * k1 + k2; if (k >= N) break; best = { p: h, q: k }; h2 = h1; h1 = h; k2 = k1; k1 = k; [num, den] = [den, num - t * den]; } return best; }
  function shorPost(a, N, y, Q) { if (y === 0) return { ok: false, why: 'zero' }; const cf = contFrac(y, Q, N), tried = [cf.q]; let r = cf.q;
    while (modpow(a, r, N) !== 1 && r + cf.q < N) { r += cf.q; tried.push(r); }
    if (modpow(a, r, N) !== 1) return { ok: false, why: 'noperiod', cf, tried };
    if (r % 2) return { ok: false, why: 'odd', r, cf, tried }; const h = modpow(a, r / 2, N); if (h === N - 1) return { ok: false, why: 'minus1', r, h, cf, tried };
    const p = gcd(h - 1, N), q = gcd(h + 1, N); const ok = p > 1 && p < N && q > 1 && q < N; return { ok, why: ok ? 'ok' : 'trivial', r, h, p, q, cf, tried }; }
  const AS = { 15: [7, 2, 4, 8, 11, 13, 14], 21: [2, 4, 5, 8, 10, 11, 13, 16, 17, 19, 20] }, QS = { 15: 16, 21: 64 }, PAL = ['#ffc857', '#6dff9a', '#7fd8ff', '#ff8ad8', '#b57bff', '#ff9f5a'];
  function shor(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(700, 300, 131)); light(K, S); const R = K.rng(2026);
    const st = { N: 15, a: 7, Q: 16, r: 4, stage: 'start', f: [], P: [], disp: [], y: null, res: null, runs: 0, queue: [], qT: 0, tries: 0 };
    const floor = new T.Mesh(new T.BoxGeometry(16, 0.2, 3.2), new T.MeshStandardMaterial({ color: 0x1b1f3d, roughness: 0.9 })); floor.position.set(0, -0.1, 0); S.add(floor);
    const g = new T.Group(); S.add(g); let slots = [], bars = [], tiles = []; const texC = {};
    const tileTex = (t, col) => texC[t + col] || (texC[t + col] = K.canvasTex(96, 96, (c, w) => { c.fillStyle = col; c.font = `800 ${t.length > 2 ? 44 : 58}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, w / 2, w / 2 + 3); }));
    const sp = () => Math.min(0.9, 14 / st.Q), xOf = i => (i - (st.Q - 1) / 2) * sp(), HS = () => st.Q === 16 ? 0.45 : 0.33, Y0 = 0.55;
    function build() { g.clear(); slots = []; bars = []; tiles = []; const w = sp() * 0.78;
      for (let i = 0; i < st.Q; i++) { const b = new T.Mesh(new T.BoxGeometry(w, 0.45, 0.9), new T.MeshStandardMaterial({ color: 0x3a3f66, roughness: 0.6 })); b.position.set(xOf(i), 0.22, 0); g.add(b); slots.push(b);
        const bar = new T.Mesh(new T.BoxGeometry(w * 0.8, 1, w * 0.8), new T.MeshStandardMaterial({ color: 0xffc857, emissive: 0x221100, roughness: 0.4 })); bar.position.set(xOf(i), Y0, 0); g.add(bar); bars.push(bar);
        if (st.Q <= 16) { const t = new T.Sprite(new T.SpriteMaterial({ map: tileTex('?', '#fff'), transparent: true, depthWrite: false })); t.scale.setScalar(0.62); t.position.set(xOf(i), 0.25, 0.75); g.add(t); tiles.push(t); } }
      st.disp = new Array(st.Q).fill(0); }
    const colOf = x => PAL[x % st.r % PAL.length];
    function target(i) { if (st.stage === 'start') return i === 0 ? 1 : 0; if (st.stage === 'spread' || st.stage === 'computed') return 1 / st.Q; return st.P[i]; }
    function reset(N) { if (N) { st.N = N; st.a = AS[N][0]; } st.Q = QS[st.N]; st.r = periodOf(st.a, st.N); const pr = shorProbs(st.a, st.N, st.Q); st.f = pr.f; st.P = pr.P; st.stage = 'start'; st.y = null; st.res = null; st.queue = []; st.tries = 0; build(); paint(); }
    function newA() { const L = AS[st.N]; st.a = L[(L.indexOf(st.a) + 1) % L.length]; reset(); ui.toast(`Now a = ${st.a}. Same steps, new pattern.`); }
    const need = (ok, msg) => { if (!ok) ui.toast(msg); return ok; };
    function spread() { if (!need(st.stage === 'start', 'Already spread. Tap 🔄 to start over.')) return; st.stage = 'spread'; }
    function compute() { if (!need(st.stage === 'spread', st.stage === 'start' ? 'First ① Spread.' : 'Already computed.')) return; st.stage = 'computed'; }
    function interfere() { if (!need(st.stage === 'computed', st.stage === 'start' || st.stage === 'spread' ? 'First ① Spread, then ② Compute.' : 'Already interfered.')) return; st.stage = 'interfered'; }
    function look() { if (!need(['interfered', 'looked', 'done'].includes(st.stage), 'First ① ② ③, then ④ Look.')) return; let u = R(), y = 0; for (; y < st.Q - 1; y++) { u -= st.P[y]; if (u <= 0) break; } st.y = y; st.res = null; st.runs++; st.stage = 'looked'; return y; }
    function factor() { if (!need(st.stage === 'looked', st.stage === 'done' ? 'Done! ④ Look again for a new run.' : 'First ④ Look.')) return; st.res = shorPost(st.a, st.N, st.y, st.Q); st.stage = 'done'; return st.res; }
    function auto() { reset(); st.queue = [spread, compute, interfere, look, factor, () => { if (!st.res.ok && st.res.why !== 'odd' && st.res.why !== 'minus1' && ++st.tries < 4) st.queue.push(look, factor); }]; st.qT = 0.4; }
    let NB = [];
    function paint() { NB.forEach(([n, b]) => ui.toggle(b, n === st.N)); }
    window.__qm = Object.assign(window.__qm || {}, { shor: { st, reset, newA, setA: a => { st.a = a; reset(); }, spread, compute, interfere, look, factor, auto, probs: shorProbs, post: shorPost, period: periodOf, contFrac, gcd, modpow } });
    const v = { scene: S, home: { th: 0, ph: 0.3, d: 17, tx: 0, ty: 2.0, tz: 0 }, lim: { dMin: 5, dMax: 40, phMin: -0.2, phMax: 1.45 }, cam: { fov: 45 },
      hint: 'Tap ① ② ③ ④ ⑤ in order, or ⏩ All steps',
      scale: ['Tiny numbers on purpose: 15 and 21 are the biggest numbers factored this way on real quantum machines so far. Breaking real codes needs numbers with hundreds of digits.', 'The counter here has 16 slots for 15 (4 qubits) and 64 slots for 21 (6 qubits). The full method uses more slots (at least N², so 256 and 512); for 15 the answer comes out the same, for 21 the peaks are a bit blurrier.', 'Each bar is a <b>share of universes</b> with that counter number (Deutsch’s explanation). The bars’ heights are chances.', 'This page works out the quantum math on an ordinary computer. That is easy for 16 slots, and hopeless for big numbers.'],
      tools() { const SB = (f, id) => () => { const s0 = st.stage, r = f(); if (st.stage !== s0 || r != null) SAY('quantum', typeof id === 'function' ? id(r) : id); }; NB = [15, 21].map(n => [n, ui.btn('🔢 ' + n, () => { reset(n); SAY('quantum', 'n' + n); })]); ui.btn('🎲 Other a', () => { newA(); SAY('quantum', 'other-a'); }); ui.btn('① Spread', SB(spread, 'spread')); ui.btn('② Compute aˣ', SB(compute, 'compute')); ui.btn('③ Interfere', SB(interfere, 'interfere')); ui.btn('④ Look 👀', SB(look, y => y === 0 ? 'look-zero' : 'look')); ui.btn('⑤ Factors', SB(factor, r => 'f-' + r.why)); ui.btn('⏩ All steps', () => { auto(); st.autoSay = true; SAY('quantum', 'auto'); }); ui.btn('🔄 Start over', () => reset()); paint(); },
      act(k) { if (k === 'auto') auto(); if (k === 'n21') { reset(21); auto(); } if (k === 'n15') { reset(15); auto(); } st.autoSay = true; SAY('quantum', 'auto'); },
      enter() { if (!slots.length) reset(); },
      update(dt) { autoFit(C, v); if (st.queue.length) { st.qT -= dt; if (st.qT <= 0) { const f = st.queue.shift(); f(); st.qT = 1.2; if (!st.queue.length && st.autoSay) { st.autoSay = false; if (st.res) SAY('quantum', 'f-' + st.res.why); } } }
        const comp = st.stage === 'computed', after = ['interfered', 'looked', 'done'].includes(st.stage);
        for (let i = 0; i < st.Q; i++) { st.disp[i] = lerp(st.disp[i] || 0, Math.min(3.6, target(i) * st.Q * HS()), 1 - Math.exp(-dt * 5)); const h = st.disp[i], b = bars[i]; b.visible = h > 0.01; b.scale.y = Math.max(0.001, h); b.position.y = Y0 + h / 2;
          const chosen = st.y === i && (st.stage === 'looked' || st.stage === 'done'); b.material.color.set(comp ? colOf(i) : chosen ? '#ffffff' : '#ffc857'); b.material.emissive.setHex(chosen ? 0x446644 : 0x221100);
          b.material.opacity = 1; slots[i].material.color.set(comp ? colOf(i) : after && !chosen ? '#2c3156' : chosen ? '#6dff9a' : '#3a3f66');
          if (tiles[i]) tiles[i].material.map = st.stage === 'start' ? tileTex(i ? '' : '0', '#fff') : st.stage === 'spread' ? tileTex(String(i), '#fff') : comp ? tileTex(String(st.f[i]), '#10132b') : tileTex(String(i), chosen ? '#10132b' : '#9aa3d8'); } },
      labels() { const L = [], top = i => Y0 + st.disp[i] + 0.5;
        if (st.stage === 'start') L.push({ pos: new T.Vector3(xOf(0), top(0), 0), txt: 'every universe: counter = 0', cls: 'c', msg: 'The counter starts at 0 in every universe. They are all alike (fungible).' });
        if (st.stage === 'spread') L.push({ pos: new T.Vector3(0, top(0) + 0.3, 0), txt: `${st.Q} groups of universes: each has its own x`, cls: 'c', msg: 'After ① Spread, the counter holds a different number x in each group of universes: 0, 1, 2, … all at once.' });
        if (st.stage === 'computed') L.push({ pos: new T.Vector3(xOf(Math.min(st.Q - 1, st.r * 2) - 0.5), top(0) + 0.3, 0), txt: `answers repeat every ${st.r}…`, cls: 'g', msg: `Each universe worked out ${st.a}ˣ on a ${st.N}-hour clock, once. The colours repeat every ${st.r}. But no single universe can see the pattern: each only knows its own answer.` });
        if (st.stage === 'interfered') { const pk = st.P.indexOf(Math.max(...st.P.slice(1))); L.push({ pos: new T.Vector3(xOf(pk), top(pk) + 0.2, 0), txt: st.Q % st.r ? `peaks about every ${st.Q}/${st.r} ≈ ${(st.Q / st.r).toFixed(1)}` : `peaks every ${st.Q}/${st.r} = ${st.Q / st.r}`, cls: 'g', msg: 'The universes are brought together. Numbers that do not fit the rhythm cancel out; numbers that fit it add up.' }); }
        if ((st.stage === 'looked' || st.stage === 'done') && st.y != null) L.push({ pos: new T.Vector3(xOf(st.y), top(st.y) + 0.2, 0), txt: `we saw ${st.y}`, cls: 'o', msg: 'Looking gives just one number. Ours is shown here.' });
        return L; },
      read() { const mod = '<div class="m3-mod">🌀 Quantum · How a quantum computer factors</div>', a = st.a, N = st.N, Q = st.Q, R_ = st.res;
        const rows = { start: [`Factor ${N}`, `Which two numbers multiply to make <b>${N}</b>? We look for a repeating pattern in <b>${a}ˣ</b> on a ${N}-hour clock.`],
          spread: ['① Spread', `The counter holds every number from 0 to ${Q - 1} at once, one in each group of universes.`],
          computed: [`② Compute ${a}ˣ`, `Each universe works out its own ${a}ˣ on the ${N}-clock: ${st.f.slice(0, Math.min(8, Q)).join(', ')}, … It repeats!`],
          interfered: ['③ Interfere', `The universes come back together. Only numbers that fit the rhythm survive: <b>peaks</b>.`],
          looked: [`④ We saw ${st.y}`, `Each look is one run of the machine and gives one number. Now tap ⑤.`] };
        if (st.stage !== 'done') { const r = rows[st.stage]; return `${mod}<div class="m3-big">${r[0]}</div><div>${r[1]}</div>${st.stage === 'start' ? '' : `<div>a = ${a} · ${Q} slots${st.runs ? ` · runs: ${st.runs}` : ''}</div>`}`; }
        if (R_.why === 'zero') return `${mod}<div class="m3-big">😕 We saw 0</div><div>0 tells us nothing about the pattern. ④ Look again.</div>`;
        const cfTxt = `${st.y}/${Q} ≈ ${R_.cf.p}/${R_.cf.q}` + (R_.tried && R_.tried.length > 1 ? ` (${R_.tried.slice(0, -1).join(', ')} didn't fit, try ${R_.r})` : '');
        if (R_.why === 'noperiod' || R_.why === 'trivial') return `${mod}<div class="m3-big">😕 No pattern found</div><div>${cfTxt}. Unlucky number: ④ Look again.</div>`;
        if (R_.why === 'odd') return `${mod}<div class="m3-big">Repeats every ${R_.r} (odd)</div><div>${cfTxt}. An odd rhythm does not help. 🎲 Pick another a.</div>`;
        if (R_.why === 'minus1') return `${mod}<div class="m3-big">Repeats every ${R_.r}, but unlucky a</div><div>${a}<sup>${R_.r / 2}</sup> on the ${N}-clock is ${R_.h}, just 1 short of ${N}. 🎲 Pick another a.</div>`;
        return `${mod}<div class="m3-big">⑤ ${N} = ${Math.min(R_.p, R_.q)} × ${Math.max(R_.p, R_.q)} ✓</div><div>${cfTxt}: repeats every <b>${R_.r}</b>. ${a}<sup>${R_.r / 2}</sup> on the ${N}-clock = <b>${R_.h}</b>.</div><div>${R_.h - 1} shares <b>${R_.p}</b> with ${N}; ${R_.h + 1} shares <b>${R_.q}</b>.</div>`; },
      inset: { cap: () => `${st.a}ˣ on a ${st.N}-hour clock`, draw(c, s) { c.fillStyle = 'rgba(8,12,40,.9)'; M3D.rr(c, 0, 0, s, s, 14); c.fill(); const cx = s / 2, cy = s * 0.45, rad = s * 0.3, P = k => [cx + rad * Math.sin(k / st.N * TAU), cy - rad * Math.cos(k / st.N * TAU)];
        c.strokeStyle = '#3a4377'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, rad, 0, TAU); c.stroke(); const cyc = [...Array(st.r)].map((_, i) => modpow(st.a, i, st.N)), shown = st.stage === 'start' || st.stage === 'spread' ? 1 : st.r;
        for (let i = 0; i < shown; i++) { const [x0, y0] = P(cyc[i]), [x1, y1] = P(cyc[(i + 1) % st.r]); if (shown > 1) { c.strokeStyle = PAL[i % PAL.length]; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } }
        for (let k = 0; k < st.N; k++) { const [x, y] = P(k), on = cyc.slice(0, shown).indexOf(k); c.fillStyle = on >= 0 ? PAL[on % PAL.length] : '#59608f'; c.beginPath(); c.arc(x, y, on >= 0 ? s * 0.03 : s * 0.012, 0, TAU); c.fill(); if (on >= 0) { c.fillStyle = '#fff'; c.font = `700 ${Math.round(s * 0.07)}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; const [lx, ly] = [cx + (rad + s * 0.085) * Math.sin(k / st.N * TAU), cy - (rad + s * 0.085) * Math.cos(k / st.N * TAU)]; c.fillText(String(k), lx, ly); } }
        c.fillStyle = '#cfd6ff'; c.font = `700 ${Math.round(s * 0.068)}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(shown > 1 ? `×${st.a} each step, back to 1` : `start at 1`, cx, s * 0.92); } },
      strip: { h: 64, draw(c, w, h) { c.fillStyle = 'rgba(8,12,40,.92)'; M3D.rr(c, 0, 0, w, h, 12); c.fill(); const x0 = 14, x1 = w - 14, bw = (x1 - x0) / st.Q, y0 = h - 18, mx = Math.max(...st.P, 1 / st.Q, 0.25);
        for (let i = 0; i < st.Q; i++) { const p = target(i), bh = Math.min(1, p / mx) * (h - 30); c.fillStyle = st.stage === 'computed' ? colOf(i) : st.y === i && st.stage !== 'interfered' ? '#6dff9a' : '#ffc857'; c.fillRect(x0 + i * bw + (bw > 6 ? 1 : 0), y0 - bh, Math.max(1, bw - (bw > 6 ? 2 : 0)), Math.max(1, bh)); }
        c.fillStyle = '#cfd6ff'; c.font = '600 12px system-ui,sans-serif'; c.textAlign = 'left'; c.fillText('Chance of each counter number (share of universes)', x0, h - 4); c.textAlign = 'right'; c.fillText(`0 … ${st.Q - 1}`, x1, h - 4); } },
      exit() { st.queue = []; } };
    reset(); return v; }

  const V = { waves: ['🌊 Waves', 'Waves through two slits'], photons: ['📸 Photons', 'One photon at a time'], mz: ['🔀 Interferometer', 'Mach–Zehnder interferometer'], many: ['🌌 Many worlds', 'Many universes: David Deutsch’s explanation'], qc: ['💻 Quantum search', 'How a quantum computer searches'], shor: ['🔢 Quantum factoring', 'How a quantum computer factors'] }, MK = { waves, photons, mz, many, qc, shor };
  window.M3DQuantum = { intensity, pattern, firstDark, sampleZ, mzProb, grover, bestSteps, slitPts, shorProbs, shorPost, periodOf };
  SCENES.quantum = () => M3D.module({ key: 'quantum', title: '🌀 Quantum', order: Object.keys(V), views: Object.fromEntries(Object.keys(V).map(k => [k, { b: V[k][0], name: V[k][1], make: MK[k] }])) });
})();
