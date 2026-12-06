/* v14 module 13 "⚛️ Atoms" (m3d-core.js shell). Views: Bohr builder (simplified picture), orbitals (sampled hydrogen clouds),
   elements (periodic-table picker, shells + configuration), molecules and ice (real bond lengths/angles, ice Ih lattice).
   Text lives in atoms-notes.js (M3DNotes.atoms + M3DSay.TEXT.atoms). Test hook: window.__at. */
(function () {
  const SAY = (m, k) => { try { return !!(window.M3DSay && M3DSay.cue && M3DSay.cue(m, k)); } catch (e) { return false; } };
  'use strict';
  const { clamp } = M3D, TAU = Math.PI * 2;
  const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const SUP = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');

  /* ---------- elements: [Z, symbol, name, row, col, category, neutrons of the most common isotope, kid fact] ---------- */
  const EL = [
    [1, 'H', 'Hydrogen', 1, 1, 'nm', 0, 'The lightest atom. Our Sun is mostly hydrogen. Two H + one O make water.'],
    [2, 'He', 'Helium', 1, 18, 'ng', 2, 'Makes party balloons float. The Sun makes helium from hydrogen.'],
    [3, 'Li', 'Lithium', 2, 1, 'alk', 4, 'Inside rechargeable batteries, like the one in an iPad.'],
    [4, 'Be', 'Beryllium', 2, 2, 'ae', 5, 'A light, strong metal. It is part of emerald gems.'],
    [5, 'B', 'Boron', 2, 13, 'mtl', 6, 'Goes into oven glass that does not crack when it gets hot.'],
    [6, 'C', 'Carbon', 2, 14, 'nm', 6, 'In every living thing. Diamond and pencil “lead” are both pure carbon.'],
    [7, 'N', 'Nitrogen', 2, 15, 'nm', 7, 'Most of the air: about 78 out of every 100 air molecules.'],
    [8, 'O', 'Oxygen', 2, 16, 'nm', 8, 'The part of air we breathe in. It is in water and in ice.'],
    [9, 'F', 'Fluorine', 2, 17, 'hal', 10, 'As fluoride, it is in toothpaste to keep teeth strong.'],
    [10, 'Ne', 'Neon', 2, 18, 'ng', 10, 'Glows red-orange in neon signs.'],
    [11, 'Na', 'Sodium', 3, 1, 'alk', 12, 'Half of table salt. The metal itself fizzes in water!'],
    [12, 'Mg', 'Magnesium', 3, 2, 'ae', 12, 'Burns with a super bright white light in fireworks.'],
    [13, 'Al', 'Aluminum', 3, 13, 'pm', 14, 'Soda cans and kitchen foil.'],
    [14, 'Si', 'Silicon', 3, 14, 'mtl', 14, 'Sand is mostly silicon and oxygen. Computer chips are made of silicon.'],
    [15, 'P', 'Phosphorus', 3, 15, 'nm', 16, 'In your bones and teeth, and on the side of a match box.'],
    [16, 'S', 'Sulfur', 3, 16, 'nm', 16, 'Yellow. Volcanoes puff it out; some of its gases smell like rotten eggs.'],
    [17, 'Cl', 'Chlorine', 3, 17, 'hal', 18, 'The other half of table salt. It keeps swimming pools clean.'],
    [18, 'Ar', 'Argon', 3, 18, 'ng', 22, 'About 1 out of every 100 air molecules. Fills some light bulbs.'],
    [19, 'K', 'Potassium', 4, 1, 'alk', 20, 'In bananas! Your nerves and muscles need it.'],
    [20, 'Ca', 'Calcium', 4, 2, 'ae', 20, 'Builds bones, teeth and seashells.'],
    [21, 'Sc', 'Scandium', 4, 3, 'tm', 24, 'A rare metal mixed into some bike frames and baseball bats.'],
    [22, 'Ti', 'Titanium', 4, 4, 'tm', 26, 'Strong and light: airplanes and some new hip bones.'],
    [23, 'V', 'Vanadium', 4, 5, 'tm', 28, 'Makes steel tools extra tough.'],
    [24, 'Cr', 'Chromium', 4, 6, 'tm', 28, 'Shiny chrome, and the “stainless” in stainless steel.'],
    [25, 'Mn', 'Manganese', 4, 7, 'tm', 30, 'Helps make steel strong.'],
    [26, 'Fe', 'Iron', 4, 8, 'tm', 30, 'Steel, magnets and the red in your blood. Earth’s core is mostly iron.'],
    [27, 'Co', 'Cobalt', 4, 9, 'tm', 32, 'Makes a deep blue color in glass and paint.'],
    [28, 'Ni', 'Nickel', 4, 10, 'tm', 30, 'In coins, and in Earth’s core along with iron.'],
    [29, 'Cu', 'Copper', 4, 11, 'tm', 34, 'Electric wires. The Statue of Liberty is copper that turned green.'],
    [30, 'Zn', 'Zinc', 4, 12, 'tm', 34, 'Coats steel so it does not rust, and is in some sunscreen.'],
    [31, 'Ga', 'Gallium', 4, 13, 'pm', 38, 'A metal that melts in your hand!'],
    [32, 'Ge', 'Germanium', 4, 14, 'mtl', 42, 'Used in early computer parts and in night-vision camera lenses.'],
    [33, 'As', 'Arsenic', 4, 15, 'mtl', 42, 'Poisonous! People once used it to kill rats.'],
    [34, 'Se', 'Selenium', 4, 16, 'nm', 46, 'Your body needs a tiny bit. Brazil nuts have lots.'],
    [35, 'Br', 'Bromine', 4, 17, 'hal', 44, 'One of only two elements that are liquid at room temperature (mercury is the other).'],
    [36, 'Kr', 'Krypton', 4, 18, 'ng', 48, 'Superman’s kryptonite is made up, but krypton is a real gas used in some camera flashes.'],
    [47, 'Ag', 'Silver', 5, 11, 'tm', 60, 'Shiny jewelry. It carries electricity better than any other metal.'],
    [79, 'Au', 'Gold', 6, 11, 'tm', 118, 'Gold never rusts. Scientists think much of it was made when dead stars crashed together.']
  ].map(([Z, s, n, row, col, cat, N, fact]) => ({ Z, s, n, row, col, cat, N, fact }));
  const BYZ = {}; EL.forEach(e => BYZ[e.Z] = e);
  const CAT = { alk: ['#ff8a65', 'soft metal that fizzes in water'], ae: ['#ffc857', 'metal'], tm: ['#8fb8ff', 'metal'], pm: ['#9ad0c2', 'metal'], mtl: ['#c3a6ff', 'half metal'], nm: ['#7ee081', 'not a metal'], hal: ['#5fe0e0', 'grabby non-metal'], ng: ['#ff9ad5', 'lazy gas (does not join others)'] };
  // stable isotopes (neutron counts) for Z 1..20, for the builder's "stable / radioactive" line (K-40 and C-14 are radioactive)
  const STABLE = { 1: [0, 1], 2: [1, 2], 3: [3, 4], 4: [5], 5: [5, 6], 6: [6, 7], 7: [7, 8], 8: [8, 9, 10], 9: [10], 10: [10, 11, 12], 11: [12], 12: [12, 13, 14], 13: [14], 14: [14, 15, 16], 15: [16], 16: [16, 17, 18, 20], 17: [18, 20], 18: [18, 20, 22], 19: [20, 22], 20: [20, 22, 23, 24, 26, 28] };

  /* ---------- electron configuration (Aufbau order plus the 4 real exceptions we show) ---------- */
  const ORDER = [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [3, 2], [4, 1], [5, 0], [4, 2], [5, 1], [6, 0], [4, 3], [5, 2], [6, 1]], LL = 'spdf';
  function config(Z) { let left = Z; const occ = [];
    for (const [n, l] of ORDER) { if (!left) break; const k = Math.min(2 * (2 * l + 1), left); occ.push([n, l, k]); left -= k; }
    const fix = { 24: [[3, 2, 5], [4, 0, 1]], 29: [[3, 2, 10], [4, 0, 1]], 47: [[4, 2, 10], [5, 0, 1]], 79: [[5, 2, 10], [6, 0, 1]] };
    (fix[Z] || []).forEach(([n, l, k]) => { const o = occ.find(o => o[0] === n && o[1] === l); if (o) o[2] = k; else occ.push([n, l, k]); });
    return occ.filter(o => o[2] > 0).sort((a, b) => a[0] - b[0] || a[1] - b[1]); }
  const shellsOf = Z => { const s = []; config(Z).forEach(([n, , k]) => { s[n - 1] = (s[n - 1] || 0) + k; }); for (let i = 0; i < s.length; i++) s[i] = s[i] || 0; return s; };
  const cfgStr = occ => occ.map(([n, l, k]) => n + LL[l] + SUP(k)).join(' ');
  function cfgShort(Z) { const cores = [[54, 'Xe'], [36, 'Kr'], [18, 'Ar'], [10, 'Ne'], [2, 'He']].filter(c => c[0] < Z); if (!cores.length) return cfgStr(config(Z));
    const [cz, cs] = cores[0], core = config(cz), rest = config(Z).map(([n, l, k]) => { const c = core.find(o => o[0] === n && o[1] === l); return [n, l, k - (c ? c[2] : 0)]; }).filter(o => o[2] > 0);
    return '[' + cs + '] ' + cfgStr(rest); }
  const builderShells = E => { const cap = [2, 8, 8, 8], s = []; let left = E; for (let i = 0; i < cap.length && left > 0; i++) { s.push(Math.min(cap[i], left)); left -= cap[i]; } return s; };

  // camera distance that fits a sphere of radius r into the free part of the stage (portrait is narrow)
  function fitD(C, r, fov = 45) { const f = C.free, fw = (f.w - f.right) || 800, fh = (f.h - f.bottom - f.strip) || 600, asp = fw / fh; return r / (Math.tan(fov / 2 * Math.PI / 180) * Math.min(1, asp)) * 1.12; }
  function light(K, S) { const T = K.THREE; S.add(new T.AmbientLight(0xb8c4ff, 0.55)); const d = new T.DirectionalLight(0xffffff, 2.4); d.position.set(4, 8, 6); S.add(d); const d2 = new T.DirectionalLight(0x88aaff, 0.8); d2.position.set(-6, -3, -4); S.add(d2); }

  /* ---------- a Bohr-style atom: nucleon clump + flat circular shells ---------- */
  function makeAtom(K, S) { const T = K.THREE, g = new T.Group(); S.add(g);
    const MAXN = 300, MAXE = 90, nucR = 0.16;
    const nuc = new T.InstancedMesh(new T.SphereGeometry(nucR, 20, 14), new T.MeshStandardMaterial({ roughness: 0.42, metalness: 0.05 }), MAXN); nuc.count = 0; g.add(nuc);
    const ele = new T.InstancedMesh(new T.SphereGeometry(0.11, 16, 12), new T.MeshBasicMaterial({ color: 0xffffff }), MAXE); ele.count = 0; g.add(ele);
    const gp = new Float32Array(MAXE * 3), gc = new Float32Array(MAXE * 3), gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(gp, 3)); gg.setAttribute('color', new T.BufferAttribute(gc, 3));
    const glow = new T.Points(gg, new T.PointsMaterial({ size: 0.75, map: K.dot, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); glow.frustumCulled = false; g.add(glow);
    const rings = []; for (let n = 0; n < 7; n++) { const r = K.circle(1, 0x7383e0, 0.55, 200); r.visible = false; g.add(r); rings.push(r); }
    const PC = new T.Color(0xff5a4e), NC = new T.Color(0xc9d1e8), EC = new T.Color(0x7fe3ff), OC = new T.Color(0xffd23f), m4 = new T.Matrix4(), v3 = new T.Vector3(), q = new T.Quaternion(), one = new T.Vector3(1, 1, 1);
    const st = { types: [], nb: [], shells: [], eb: [], hiOuter: false, t: 0, nPos: [], ePos: [], R: 0.3, speed: 1 };
    const ga = Math.PI * (3 - Math.sqrt(5)), nucPos = i => { if (i === 0) return new T.Vector3(); const y = 1 - 2 * ((i * 0.618034) % 1), r = Math.sqrt(1 - y * y), a = i * ga, R = 0.186 * Math.cbrt(i + 0.3); return new T.Vector3(Math.cos(a) * r * R, y * R, Math.sin(a) * r * R); };
    const ringR = s => st.R + 0.75 + 0.8 * (s + 1);
    function interleave(Z, N) { const t = [], A = Z + N; let p = 0; for (let i = 0; i < A; i++) { if ((p + 0.5) / Z <= (i + 1) / A && p < Z) { t.push('p'); p++; } else t.push('n'); } return t; }
    function setAll(Z, N, shells, opt) { opt = opt || {}; const now = st.t; st.types = interleave(Z, N); st.nb = st.types.map((_, i) => opt.anim ? now + i * 0.012 : now - 5);
      st.shells = shells.slice(); st.eb = shells.map((c, s) => Array.from({ length: c }, (_, j) => opt.anim ? now + 0.25 + (s * 4 + j) * 0.03 : now - 5)); st.hiOuter = !!opt.hiOuter; refresh(); }
    function addN(type) { if (st.types.length >= MAXN) return; st.types.push(type); st.nb.push(st.t); refresh(); }
    function remN(type) { const i = st.types.lastIndexOf(type); if (i < 0) return; st.types.splice(i, 1); st.nb.splice(i, 1); refresh(); }
    function setShells(sh) { const old = st.shells; st.eb = sh.map((c, s) => { const b = (st.eb[s] || []).slice(0, c); while (b.length < c) b.push(st.t); return b; }); st.shells = sh.slice(); refresh(); void old; }
    function refresh() { const A = st.types.length; st.R = A ? 0.186 * Math.cbrt(A) + nucR : 0.2; nuc.count = A; st.nPos = [];
      for (let i = 0; i < A; i++) { st.nPos.push(nucPos(i)); nuc.setColorAt(i, st.types[i] === 'p' ? PC : NC); } if (nuc.instanceColor) nuc.instanceColor.needsUpdate = true;
      rings.forEach((r, s) => { r.visible = s < st.shells.length && st.shells[s] > 0; const R = ringR(s); r.scale.set(R, 1, R); }); }
    function update(dt) { st.t += dt; const t = st.t;
      for (let i = 0; i < st.types.length; i++) { const age = t - st.nb[i], e = sm(age / 0.55), p = st.nPos[i]; if (age < 0) { m4.makeScale(0, 0, 0); } else { v3.copy(p).multiplyScalar(1 + 9 * (1 - e)); if (!p.lengthSq()) v3.set(0, 6 * (1 - e), 0); m4.compose(v3, q, one); } nuc.setMatrixAt(i, m4); }
      nuc.instanceMatrix.needsUpdate = true;
      let k = 0; st.ePos = []; const outer = st.shells.length - 1;
      st.shells.forEach((c, s) => { const R = ringR(s), w = st.speed * 1.25 / Math.pow(s + 1, 1.5), ph = s * 1.3;
        for (let j = 0; j < c; j++) { const age = t - st.eb[s][j], e = sm(age / 0.6), a = ph + w * t + j / c * TAU, rr = R * (1 + 2.2 * (1 - e));
          v3.set(Math.cos(a) * rr, 0, -Math.sin(a) * rr); if (age < 0) m4.makeScale(0, 0, 0); else m4.compose(v3, q, one); ele.setMatrixAt(k, m4);
          const col = st.hiOuter && s === outer ? OC : EC; ele.setColorAt(k, col); gp[k * 3] = v3.x; gp[k * 3 + 1] = v3.y; gp[k * 3 + 2] = v3.z; const gl = age < 0 ? 0 : 0.55; gc[k * 3] = col.r * gl; gc[k * 3 + 1] = col.g * gl; gc[k * 3 + 2] = col.b * gl; st.ePos.push(v3.clone()); k++; } });
      ele.count = k; ele.instanceMatrix.needsUpdate = true; if (ele.instanceColor) ele.instanceColor.needsUpdate = true; gg.setDrawRange(0, k); gg.attributes.position.needsUpdate = true; gg.attributes.color.needsUpdate = true; }
    return { g, st, setAll, addN, remN, setShells, update, ringR, count: t => st.types.filter(x => x === t).length };
  }

  /* ---------- tile drawing for insets and the table ---------- */
  function tile(g, x, y, w, h, e, opt) { opt = opt || {}; const col = CAT[e.cat][0]; g.fillStyle = opt.on ? col : 'rgba(20,28,80,.9)'; M3D.rr(g, x, y, w, h, Math.min(8, w * 0.12)); g.fill(); g.lineWidth = opt.on ? 3 : 1.5; g.strokeStyle = col; g.stroke();
    g.fillStyle = opt.on ? '#111' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${Math.round(h * (opt.big ? 0.36 : 0.5))}px system-ui,sans-serif`; g.fillText(e.s, x + w / 2, y + h * (opt.big ? 0.47 : 0.55));
    if (opt.big) { g.font = `700 ${Math.round(h * 0.13)}px system-ui,sans-serif`; g.fillText(e.n, x + w / 2, y + h * 0.78); g.textAlign = 'left'; g.font = `700 ${Math.round(h * 0.13)}px system-ui,sans-serif`; g.fillText(String(e.Z), x + h * 0.08, y + h * 0.13); if (opt.mass) { g.textAlign = 'right'; g.fillText(opt.mass, x + w - h * 0.08, y + h * 0.13); } }
    else if (w > 30) { g.font = `600 ${Math.round(h * 0.24)}px system-ui,sans-serif`; g.textAlign = 'left'; g.fillText(String(e.Z), x + 3, y + h * 0.2); } }

  /* ===== ⚛️ Bohr model builder ===== */
  function bohr(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(900, 300, 31)); light(K, S); const A = makeAtom(K, S);
    const st = { Z: 6, N: 6, E: 6 }; A.setAll(6, 6, builderShells(6), { anim: true });
    let steppers = {};
    function sync(anim) { A.setShells(builderShells(st.E)); paint(); }
    function paint() { Object.keys(steppers).forEach(k => steppers[k].out.textContent = st[k]); }
    const chg = () => Math.sign(st.Z - st.E), chgCue = () => { const q = chg(); return q > 0 ? 'ion-plus' : q < 0 ? 'ion-minus' : 'neutral'; };
    function stepU(k, d) { const q0 = chg(), v0 = st[k]; step(k, d); if (st[k] === v0) return; const S = st.said || (st.said = {});
      if (k === 'Z' && !S['p' + d]) { if (SAY('atoms', d > 0 ? 'p-up' : 'p-down')) S['p' + d] = 1; return; }
      if (k === 'N') { if (!S.n && SAY('atoms', 'n')) S.n = 1; return; }
      if (chg() !== q0) SAY('atoms', chgCue()); }
    function step(k, d) { const max = { Z: 20, N: 30, E: 22 }[k]; const nv = clamp(st[k] + d, 0, max); if (nv === st[k]) { ui.toast(d > 0 ? 'That’s the most this builder holds.' : 'None left to take away.'); return; }
      if (k === 'Z') { d > 0 ? A.addN('p') : A.remN('p'); } if (k === 'N') { d > 0 ? A.addN('n') : A.remN('n'); } st[k] = nv; if (k === 'E') sync(); paint(); }
    function preset(Z, N) { st.Z = Z; st.N = N; st.E = Z; A.setAll(Z, N, builderShells(Z), { anim: true }); paint(); C.goal.d = clamp(fitD(C, A.ringR(builderShells(Z).length - 1) + 0.5), 6, 40); }
    function stepper(label, k, aria) { const b0 = ui.btn('−', () => stepU(k, -1), 'm3-stp'); const bar = b0.parentNode, w = document.createElement('span'); w.className = 'm3-step'; w.innerHTML = `<span class="m3-step-l">${label}</span>`; bar.insertBefore(w, b0); w.appendChild(b0); b0.setAttribute('aria-label', 'One less ' + aria);
      const out = document.createElement('b'); out.className = 'm3-step-n'; w.appendChild(out); const b1 = ui.btn('+', () => stepU(k, 1), 'm3-stp'); b1.setAttribute('aria-label', 'One more ' + aria); w.appendChild(b1); steppers[k] = { out }; }
    function info() { const e = BYZ[st.Z], q = st.Z - st.E, A_ = st.Z + st.N; return { e, q, A: A_, stable: e && STABLE[st.Z] ? STABLE[st.Z].includes(st.N) : null }; }
    window.__at = Object.assign(window.__at || {}, { bohr: { st, A, step, preset, info } });
    const v = { scene: S, home: { th: 0.35, ph: 0.62, d: 11, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 2.5, dMax: 40, phMin: -1.45, phMax: 1.5 }, cam: { fov: 45 },
      hint: 'Tap + and − to build an atom · drag to turn · pinch to zoom',
      scale: ['This is Niels Bohr’s 1913 picture: a <b>simplified model</b>. Real electrons do not run on tracks (see ☁️ Orbitals).', 'Way out of scale: if the nucleus were a blueberry, the whole atom would be about as wide as a football stadium. Here the nucleus is drawn thousands of times too big.', 'Shells are drawn flat and evenly spaced. Their speeds are slowed down a lot: in hydrogen, Bohr’s electron would go around about 6.6 million billion times a second.', 'Protons and neutrons are drawn as little balls packed together; really they are fuzzy and made of even smaller quarks.', 'This builder fills shells 2, 8, 8 (the simple rule that works up to calcium, element 20).'],
      tools() { steppers = {}; stepper('🔴 Protons', 'Z', 'proton'); stepper('⚪ Neutrons', 'N', 'neutron'); stepper('🔵 Electrons', 'E', 'electron');
        st.said = {}; [['H', 1, 0], ['He', 2, 2], ['C', 6, 6], ['O', 8, 8], ['Na', 11, 12]].forEach(([s, z, n]) => ui.btn(s, () => { preset(z, n); SAY('atoms', s.toLowerCase()); }, 'm3-el')); paint(); C.goal.d = clamp(fitD(C, A.ringR(Math.max(0, A.st.shells.length - 1)) + 0.5), 6, 40); },
      act(k) { if (k === 'h') preset(1, 0); if (k === 'c') preset(6, 6); if (k === 'c14') preset(6, 8); if (k === 'ion') { if (st.E > 0) step('E', -1); } if (k === 'he') preset(2, 2); SAY('atoms', k === 'ion' ? chgCue() : k); },
      update(dt) { A.update(dt); },
      labels() { const L = [], s = A.st; const pi = s.types.indexOf('p'), ni = s.types.indexOf('n');
        if (s.types.length) L.push({ pos: new T.Vector3(0, -s.R - 0.35, 0), txt: 'nucleus', cls: 'o', msg: 'The nucleus: protons and neutrons packed in the middle. Almost all of the atom’s weight is here, in a tiny spot.' });
        if (pi >= 0) L.push({ pos: s.nPos[pi].clone().add(new T.Vector3(0, s.R + 0.1, 0)), txt: '🔴 proton +', cls: 'r', dy: -26, msg: 'Protons have a plus (+) charge. The number of protons decides which element it is: 6 protons is always carbon.' });
        if (ni >= 0) L.push({ pos: s.nPos[ni].clone().add(new T.Vector3(s.R * 0.6, s.R + 0.1, 0)), txt: '⚪ neutron', cls: '', dy: -26, msg: 'Neutrons have no charge. They help glue the nucleus together. Different neutron numbers make different isotopes, like carbon-12 and carbon-14.' });
        if (s.ePos.length) L.push({ pos: s.ePos[s.ePos.length - 1], txt: '🔵 electron −', cls: 'c', msg: 'Electrons have a minus (−) charge and are about 1,800 times lighter than a proton. Pluses and minuses pull on each other, so electrons stay near the nucleus.' });
        if (s.shells.length) L.push({ pos: new T.Vector3(A.ringR(0), 0, 0), txt: 'shell 1', cls: 'dim', dy: 4, msg: 'Shell 1 holds up to 2 electrons. The next shells hold 8 (in this simple picture).' });
        return L; },
      read() { const I = info(), e = I.e; if (!st.Z) return `<div class="m3-mod">⚛️ Atoms · Bohr model (simplified)</div><div class="m3-big">No protons yet</div><div>${st.N ? 'Just neutrons is not an atom. ' : ''}Add a 🔴 proton to make an atom!</div>`;
        const ch = I.q === 0 ? 'neutral ✅ (pluses = minuses)' : (I.q > 0 ? '<b>+' + I.q + '</b>' : '<b>−' + (-I.q) + '</b>') + ' ion (' + (I.q > 0 ? 'fewer' : 'more') + ' electrons than protons)';
        const iso = I.stable == null ? '' : I.stable ? '🟢 stable' : '🟠 radioactive: it breaks apart over time';
        return `<div class="m3-mod">⚛️ Atoms · Bohr model (simplified)</div><div class="m3-big">${e.n} (${e.s})</div><div>🔴 <b>${st.Z}</b> protons · ⚪ <b>${st.N}</b> neutrons · 🔵 <b>${st.E}</b> electrons</div><div>Charge: ${ch}</div><div>${e.n}-${I.A} · ${iso}</div>`; },
      inset: { cap: 'Its name tag', draw(g, s) { const I = info(); g.fillStyle = 'rgba(8,12,40,.9)'; M3D.rr(g, 0, 0, s, s, 14); g.fill(); if (!I.e) { g.fillStyle = '#cfd6ff'; g.font = '700 16px system-ui'; g.textAlign = 'center'; g.fillText('?', s / 2, s / 2); return; } tile(g, s * 0.1, s * 0.1, s * 0.8, s * 0.8, I.e, { big: true, on: true, mass: String(I.A) }); } } };
    return v; }

  /* ===== ☁️ Orbitals: hydrogen clouds from |ψ|² ===== */
  const R_ = { '1,0': r => Math.exp(-r), '2,0': r => (2 - r) * Math.exp(-r / 2), '2,1': r => r * Math.exp(-r / 2), '3,0': r => (27 - 18 * r + 2 * r * r) * Math.exp(-r / 3), '3,1': r => r * (6 - r) * Math.exp(-r / 3), '3,2': r => r * r * Math.exp(-r / 3) };
  const Y_ = { s: () => 1, pz: (x, y, z) => z, dz2: (x, y, z) => (3 * z * z - 1) / 2, dxy: (x, y, z) => 2 * x * y }; // on the unit sphere; max |Y| = 1
  const ORB = { '1s': { n: 1, l: 0, y: 's', b: '1s', shape: 'a ball', hold: 'Holds 2 electrons. Hydrogen’s one electron lives here.' }, '2s': { n: 2, l: 0, y: 's', b: '2s', shape: 'a ball with a ball inside', hold: 'Holds 2 electrons. There is an empty gap (a node) between the inner and outer part.' },
    '2p': { n: 2, l: 1, y: 'pz', b: '2p', shape: 'a dumbbell: two blobs', hold: 'Each p orbital holds 2. There are three of them (x, y, z), so 6 in all.' }, '3p': { n: 3, l: 1, y: 'pz', b: '3p', shape: 'a dumbbell with extra rings', hold: 'Three 3p orbitals: 6 electrons in all.' },
    '3dz': { n: 3, l: 2, y: 'dz2', b: '3d', shape: 'a dumbbell with a donut', hold: 'Five d orbitals hold 10 electrons in all. Iron’s and gold’s colors come from d electrons.' }, '3dxy': { n: 3, l: 2, y: 'dxy', b: '3d 🍀', shape: 'a four-leaf clover', hold: 'Another of the five d orbitals: four leaves.' } };
  function radialTable(n, l) { const f = R_[n + ',' + l], M = 1400, rmax = 8 * n * n + 10, pr = new Float64Array(M), cdf = new Float64Array(M); let s = 0;
    for (let i = 0; i < M; i++) { const r = (i + 0.5) / M * rmax, R = f(r); pr[i] = r * r * R * R; s += pr[i]; cdf[i] = s; } for (let i = 0; i < M; i++) { cdf[i] /= s; pr[i] /= s; }
    let r99 = rmax; for (let i = 0; i < M; i++) if (cdf[i] > 0.985) { r99 = (i + 0.5) / M * rmax; break; } let pk = 0, pi = 0; for (let i = 0; i < M; i++) if (pr[i] > pk) { pk = pr[i]; pi = i; }
    return { f, M, rmax, pr, cdf, r99, peak: (pi + 0.5) / M * rmax, pmax: pk }; }
  function sampler(key, R) { const o = ORB[key], tb = radialTable(o.n, o.l), Y = Y_[o.y];
    return { tb, o, next(out) { const u = R(); let lo = 0, hi = tb.M - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (tb.cdf[m] < u) lo = m + 1; else hi = m; } const r = (lo + R()) / tb.M * tb.rmax;
      let x, y, z, yy; for (let k = 0; k < 200; k++) { z = R() * 2 - 1; const a = R() * TAU, s = Math.sqrt(1 - z * z); x = s * Math.cos(a); y = s * Math.sin(a); yy = Y(x, y, z); if (R() < yy * yy) break; }
      out.x = x * r; out.y = z * r; out.z = -y * r; out.sign = Math.sign(tb.f(r) * yy) || 1; return out; } }; }
  function orbitals(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(900, 300, 41));
    const MAX = 6000, pos = new Float32Array(MAX * 3), col = new Float32Array(MAX * 3), born = new Float32Array(MAX), sgn = new Int8Array(MAX), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
    const pts = new T.Points(g, new T.PointsMaterial({ size: 0.075, map: K.dot, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); pts.frustumCulled = false; S.add(pts);
    const eSpr = K.glow([[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(160,240,255,.95)'], [1, 'rgba(60,180,255,0)']], 0.9); S.add(eSpr);
    const nucS = K.glow([[0, 'rgba(255,240,220,1)'], [0.3, 'rgba(255,110,80,.9)'], [1, 'rgba(255,60,40,0)']], 0.32); S.add(nucS);
    const ring = K.circle(1, 0xffd23f, 0.95, 200, [0.12, 0.08]); S.add(ring); const axes = K.line([[0, -4, 0], [0, 4, 0]], 0x5560a8, 0.5, [0.15, 0.12]); S.add(axes);
    const R = K.rng(77), A = new T.Color(0x7fd8ff), B = new T.Color(0xff9f5a), tmp = {};
    const st = { key: '1s', rate: 'fast', head: 0, n: 0, t: 0, acc: 0, bohr: false, sp: null, sc: 1 }; const rb = {}, ob = {};
    function setOrb(k) { st.key = k; st.sp = sampler(k, R); st.sc = 3.4 / st.sp.tb.r99; st.n = 0; st.head = 0; st.acc = 0; Object.keys(ob).forEach(j => ui.toggle(ob[j], j === k)); if (st.rate === 'cloud') fill(); ring.scale.setScalar(ORB[k].n * ORB[k].n * st.sc); }
    function add() { st.sp.next(tmp); const i = st.head; pos[i * 3] = tmp.x * st.sc; pos[i * 3 + 1] = tmp.y * st.sc; pos[i * 3 + 2] = tmp.z * st.sc; born[i] = st.t; sgn[i] = tmp.sign; st.head = (st.head + 1) % MAX; st.n = Math.min(MAX, st.n + 1); eSpr.position.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); }
    function fill() { for (let i = 0; i < MAX; i++) add(); for (let i = 0; i < MAX; i++) born[i] = st.t - 3; }
    function setRate(k) { st.rate = k; Object.keys(rb).forEach(j => ui.toggle(rb[j], j === k)); if (k === 'cloud') fill(); if (k === 'slow') { st.n = 0; st.head = 0; } }
    setOrb('1s');
    window.__at = Object.assign(window.__at || {}, { orb: { st, setOrb, setRate, radialTable, sampler, ORB } });
    const v = { scene: S, home: { th: 0.5, ph: 0.35, d: 11, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 2, dMax: 40, phMin: -1.5, phMax: 1.5 }, cam: { fov: 45 },
      hint: 'Pick an orbital · drag to turn · pinch to zoom',
      scale: ['These are the real shapes for hydrogen’s one electron (the math of the Schrödinger equation). Bigger atoms have similar shapes, squeezed and shifted.', 'Each dot is one place the electron would be found <b>if you looked</b>. Between looks it does not follow a path we can draw; the jumping dot is a way to picture that, not a real trip.', 'The dots are shown about 60 at a time per second when fast. A real electron would be “in” its cloud all the time.', 'Orange and blue mark the two signs of the electron’s wave (its phase), not two electrons.', 'Each orbital is zoomed to fit the screen; 3d is really about 9 times wider than 1s. The nucleus dot is drawn huge.'],
      tools() { Object.keys(ORB).forEach(k => ob[k] = ui.btn(ORB[k].b, () => { setOrb(k); SAY('atoms', k); }, 'm3-el')); const sr = k => { setRate(k); SAY('atoms', k); }; rb.slow = ui.btn('🐢 One at a time', () => sr('slow')); rb.fast = ui.btn('⚡ Fast', () => sr('fast')); rb.cloud = ui.btn('☁️ Cloud', () => sr('cloud'));
        const bb = ui.btn('⭕ Bohr’s ring', () => { st.bohr = !st.bohr; ui.toggle(bb, st.bohr); if (st.bohr) SAY('atoms', 'bohr'); }); ui.toggle(bb, st.bohr); setOrb(st.key); setRate(st.rate); C.goal.d = fitD(C, 3.7); },
      act(k) { if (ORB[k]) setOrb(k); if (k === 'bohr') { st.bohr = true; setOrb('1s'); setRate('fast'); } if (k === 'cloud' || k === 'fast' || k === 'slow') setRate(k); SAY('atoms', k); },
      update(dt) { st.t += dt; const per = st.rate === 'slow' ? 1 / 3 : 1 / 260; if (st.rate !== 'cloud') { st.acc += dt; let k = 0; while (st.acc >= per && k < 40) { st.acc -= per; add(); k++; } }
        const life = st.rate === 'slow' ? 9 : 26; ring.visible = st.bohr; eSpr.visible = st.rate !== 'cloud'; eSpr.scale.setScalar(st.rate === 'slow' ? 0.9 : 0.55);
        for (let i = 0; i < st.n; i++) { const age = st.t - born[i], f = st.rate === 'cloud' ? 0.55 : Math.max(0, 1 - age / life) * (st.rate === 'slow' ? 1 : 0.8) + (st.rate === 'slow' ? 0 : 0.12), c = sgn[i] > 0 || ORB[st.key].l === 0 && ORB[st.key].n === 1 ? A : B; col[i * 3] = c.r * f; col[i * 3 + 1] = c.g * f; col[i * 3 + 2] = c.b * f; }
        pts.material.size = st.rate === 'slow' ? 0.16 : 0.075; g.setDrawRange(0, st.n); g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; },
      labels() { const L = [{ pos: new T.Vector3(0, -0.3, 0), txt: 'nucleus', cls: 'o dim', msg: 'The nucleus sits in the middle. In real life it is about 100,000 times smaller than the cloud.' }];
        if (st.rate !== 'cloud') L.push({ pos: eSpr.position.clone(), txt: 'electron found here', cls: 'c', dy: -28, msg: 'If we looked right now, the electron might be found here. Look again and it could be somewhere else. Where the dots pile up is where it is most likely.' });
        if (st.bohr) L.push({ pos: new T.Vector3(ORB[st.key].n * ORB[st.key].n * st.sc, 0, 0), txt: '⭕ Bohr’s ring', cls: 'y', msg: 'Bohr said the electron runs on this ring. The cloud agrees about the distance, but the electron is not on a track.' });
        return L; },
      read() { const o = ORB[st.key]; return `<div class="m3-mod">⚛️ Atoms · Orbitals (electron clouds)</div><div class="m3-big">${o.b.replace(' 🍀', '')} orbital: ${o.shape}</div><div>${o.hold}</div><div>📍 Places found so far: <b>${st.n.toLocaleString()}</b>${st.rate === 'slow' ? ' (one every ⅓ s)' : ''}</div>${st.bohr ? '<div>⭕ Bohr’s ring sits where the electron is <b>most likely</b> to be found</div>' : ''}`; },
      strip: { h: 86, draw(g, w, h) { const tb = st.sp.tb, x0 = 46, x1 = w - 12, y0 = h - 20, y1 = 12, X = r => x0 + (x1 - x0) * r / tb.r99;
        g.fillStyle = '#cfd6ff'; g.font = '600 12px system-ui'; g.textAlign = 'left'; g.fillText('how likely', 6, 22); g.fillText('at each', 6, 36); g.fillText('distance', 6, 50);
        g.strokeStyle = '#3b4690'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.stroke(); g.beginPath(); g.moveTo(x0, y0);
        for (let i = 0; i < tb.M; i++) { const r = (i + 0.5) / tb.M * tb.rmax; if (r > tb.r99) break; g.lineTo(X(r), y0 - (y0 - y1) * tb.pr[i] / tb.pmax); } g.lineTo(X(tb.r99), y0); g.closePath(); g.fillStyle = 'rgba(127,216,255,.35)'; g.fill(); g.strokeStyle = '#7fd8ff'; g.lineWidth = 2; g.stroke(); g.lineWidth = 1;
        const nb = ORB[st.key].n ** 2; g.strokeStyle = '#ffd23f'; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(X(nb), y0); g.lineTo(X(nb), y1); g.stroke(); g.setLineDash([]); g.fillStyle = '#ffd23f'; g.textAlign = 'center'; g.fillText('Bohr’s ring', clamp(X(nb), x0 + 34, x1 - 34), y1 + 2);
        g.fillStyle = '#9aa4e0'; g.textAlign = 'left'; g.fillText('nucleus', x0, h - 5); g.textAlign = 'right'; g.fillText('farther out →', x1, h - 5); } } };
    return v; }

  /* ===== 🧱 Elements: periodic-table picker ===== */
  function elements(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(900, 300, 51)); light(K, S); const A = makeAtom(K, S);
    const st = { Z: 8, active: false, cells: [] };
    function pick(Z, anim = true) { if (!BYZ[Z]) return; if (anim) SAY('atoms', 'z' + Z); st.Z = Z; const e = BYZ[Z]; A.st.speed = 1; A.setAll(Z, e.N, shellsOf(Z), { anim, hiOuter: true }); const sh = shellsOf(Z); C.goal.d = clamp(fitD(C, A.ringR(sh.length - 1) + 0.4), 8, 60); }
    pick(8, false);
    const nav = d => { const zs = EL.map(e => e.Z), i = zs.indexOf(st.Z); pick(zs[clamp(i + d, 0, zs.length - 1)]); };
    window.__at = Object.assign(window.__at || {}, { el: { st, pick, config, shellsOf, cfgShort, EL } });
    C.stripC.addEventListener('pointerdown', e => { if (!st.active) return; const r = C.stripC.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const c = st.cells.find(c => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h); if (c) pick(c.Z); });
    const v = { scene: S, home: { th: 0.3, ph: 0.75, d: 12, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 3, dMax: 60, phMin: -1.45, phMax: 1.5 }, cam: { fov: 45 },
      hint: 'Tap an element below · drag to turn · pinch to zoom',
      scale: ['Atoms are drawn as Bohr shells to count electrons by shell: a simplified picture. Real electrons are clouds (☁️ Orbitals).', 'The <b>gold</b> electrons are the outer shell: they decide how an atom joins others.', 'Each atom is zoomed to fit. A gold atom is only about 3 times wider than a hydrogen atom, not 6.', 'Neutrons shown are for the most common kind (isotope) of each element.', 'The table shows rows 1 to 4 (elements 1 to 36). Silver (47) and gold (79) are further down; use their buttons.'],
      enter() { st.active = true; }, exit() { st.active = false; },
      tools() { ui.btn('◀', () => nav(-1), 'm3-el'); ui.btn('▶', () => nav(1), 'm3-el'); ui.btn('🥈 Silver', () => pick(47)); ui.btn('🥇 Gold', () => pick(79)); C.goal.d = clamp(fitD(C, A.ringR(shellsOf(st.Z).length - 1) + 0.4), 8, 60); },
      act(k) { const m = { h: 1, he: 2, li: 3, c: 6, o: 8, na: 11, k: 19, fe: 26, au: 79, ne: 10 }; if (m[k]) pick(m[k]); },
      update(dt) { A.update(dt); },
      labels() { const L = [], sh = shellsOf(st.Z), e = BYZ[st.Z]; L.push({ pos: new T.Vector3(0, -A.st.R - 0.4, 0), txt: `${st.Z} protons`, cls: 'o', msg: `${e.n} always has ${st.Z} protons. That number is what makes it ${e.n}.` });
        L.push({ pos: new T.Vector3(0, 0, A.ringR(sh.length - 1)), txt: `outer shell: ${sh[sh.length - 1]}`, cls: 'y', dy: 6, msg: 'The outer electrons (gold) are the ones that touch other atoms. Elements in the same column have the same number of outer electrons, so they act alike.' }); return L; },
      read() { const e = BYZ[st.Z], sh = shellsOf(st.Z), out = sh[sh.length - 1];
        const why = e.cat === 'ng' ? 'Its outer shell is full, so it hardly ever joins other atoms.' : out <= 2 && e.cat !== 'nm' ? `It gives away its ${out} outer electron${out > 1 ? 's' : ''} easily.` : e.Z === 1 ? 'It shares its 1 electron to join others.' : out >= 5 && out < 8 ? `It wants ${8 - out} more electron${8 - out > 1 ? 's' : ''} to fill its outer shell.` : 'It shares outer electrons with its neighbors.';
        return `<div class="m3-mod">⚛️ Atoms · Elements</div><div class="m3-big">${e.n} (${e.s}) · element ${e.Z}</div><div>Shells: <b>${sh.join(' · ')}</b> electrons</div><div>${why}</div><div class="m3-dim">${e.fact}</div>`; },
      strip: { get h() { return C.free.w < 600 ? 150 : 170; }, draw(g, w, h) { const pad = 6, cw = (w - pad * 2) / 18, ch = (h - pad * 2) / 4; st.cells = [];
          const sel = BYZ[st.Z];
          EL.forEach(e => { if (e.row > 4) return; const x = pad + (e.col - 1) * cw, y = pad + (e.row - 1) * ch; st.cells.push({ x, y, w: cw - 2, h: ch - 2, Z: e.Z }); tile(g, x, y, cw - 2, ch - 2, e, { on: e.Z === st.Z }); if (sel.col === e.col && e.Z !== st.Z) { g.strokeStyle = 'rgba(255,210,63,.75)'; g.lineWidth = 2; M3D.rr(g, x + 1, y + 1, cw - 4, ch - 4, 5); g.stroke(); } });
          // the empty space above the middle columns: details of the chosen element
          const bx = pad + 2 * cw + 6, by = pad + 2, bw = 10 * cw - 12, bh = 3 * ch - 8; g.fillStyle = 'rgba(30,40,110,.55)'; M3D.rr(g, bx, by, bw, bh, 10); g.fill();
          g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; const f1 = Math.round(clamp(bh * 0.2, 13, 22)), f2 = Math.round(clamp(bh * 0.13, 11, 15));
          g.font = `800 ${f1}px system-ui`; g.fillText(`${sel.s} · ${sel.n}`, bx + 10, by + f1 + 6);
          g.font = `600 ${f2}px system-ui`; g.fillStyle = CAT[sel.cat][0]; g.fillText(CAT[sel.cat][1], bx + 10, by + f1 + f2 + 12);
          g.fillStyle = '#ffd23f'; g.fillText('Shells: ' + shellsOf(sel.Z).join(' · '), bx + 10, by + f1 + f2 * 2 + 18);
          g.fillStyle = '#b8c0ee'; let cs = cfgShort(sel.Z); g.font = `500 ${f2}px system-ui`; while (g.measureText(cs).width > bw - 20 && cs.length > 8) cs = cs.slice(0, -2); g.fillText(cs, bx + 10, by + f1 + f2 * 3 + 24);
          if (sel.row > 4) { g.fillStyle = '#ffd23f'; g.fillText('(row ' + sel.row + ', further down the table)', bx + 10, by + bh - 8); } } } };
    return v; }

  /* ===== 🔗 Molecules & ❄️ ice ===== */
  const ATOM = { H: { c: 0xf4f6ff, r: 0.27, vdw: 1.2 }, O: { c: 0xff3b30, r: 0.42, vdw: 1.52 }, C: { c: 0x50565e, r: 0.42, vdw: 1.7 }, N: { c: 0x3b6cff, r: 0.42, vdw: 1.55 } };
  function geo(k) { const D = Math.PI / 180, P = [];
    if (k === 'h2o') { const a = 104.5 * D / 2, d = 0.958; P.push(['O', 0, 0, 0], ['H', d * Math.sin(a), -d * Math.cos(a), 0], ['H', -d * Math.sin(a), -d * Math.cos(a), 0]); return { P, B: [[0, 1, 1], [0, 2, 1]] }; }
    if (k === 'co2') { const d = 1.16; P.push(['C', 0, 0, 0], ['O', d, 0, 0], ['O', -d, 0, 0]); return { P, B: [[0, 1, 2], [0, 2, 2]] }; }
    if (k === 'o2') { P.push(['O', 0.604, 0, 0], ['O', -0.604, 0, 0]); return { P, B: [[0, 1, 2]] }; }
    if (k === 'n2') { P.push(['N', 0.549, 0, 0], ['N', -0.549, 0, 0]); return { P, B: [[0, 1, 3]] }; }
    if (k === 'h2') { P.push(['H', 0.37, 0, 0], ['H', -0.37, 0, 0]); return { P, B: [[0, 1, 1]] }; }
    if (k === 'ch4') { const d = 1.087 / Math.sqrt(3); P.push(['C', 0, 0, 0], ['H', d, d, d], ['H', d, -d, -d], ['H', -d, d, -d], ['H', -d, -d, d]); return { P, B: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] }; }
    if (k === 'nh3') { const d = 1.012, h = d * Math.cos(Math.asin(Math.sqrt((1 - Math.cos(106.7 * D)) * 2 / 3))), rr = Math.sqrt(d * d - h * h); P.push(['N', 0, 0.12, 0]); for (let i = 0; i < 3; i++) P.push(['H', rr * Math.cos(i * TAU / 3), 0.12 - h, rr * Math.sin(i * TAU / 3)]); return { P, B: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] }; } }
  const MOLS = { h2o: ['💧 H₂O', 'Water', '2 hydrogen + 1 oxygen. Bent like a V, at 104.5°. You drink it; frozen, it is ice.'], co2: ['CO₂', 'Carbon dioxide', '1 carbon + 2 oxygen in a straight line. You breathe it out; plants breathe it in.'],
    o2: ['O₂', 'Oxygen gas', '2 oxygen atoms sharing 2 pairs of electrons (a double bond). The part of air you need.'], n2: ['N₂', 'Nitrogen gas', '2 nitrogen atoms holding on with a triple bond. Most of the air.'],
    h2: ['H₂', 'Hydrogen gas', 'The simplest molecule: 2 hydrogen atoms sharing their 2 electrons.'], ch4: ['CH₄', 'Methane', '1 carbon + 4 hydrogen, pointing to the corners of a pyramid. Natural gas for stoves.'], nh3: ['NH₃', 'Ammonia', '1 nitrogen + 3 hydrogen, like a little tripod. Smelly cleaner.'] };
  // ice Ih oxygens (wurtzite-type: a = 4.52 Å, c = 7.36 Å, u = 3/8 → O–O 2.76 Å) and hydrogens placed by the ice rules (2 H near each O, 1 H on each O···O link)
  function iceLattice(nx, ny, nz) { const a = 4.52, c = 7.36, X = [], B = [[1 / 3, 2 / 3, 0], [2 / 3, 1 / 3, 0.5], [1 / 3, 2 / 3, 0.375], [2 / 3, 1 / 3, 0.875]];
    for (let i = -1; i <= nx; i++) for (let j = -1; j <= ny; j++) for (let k = -1; k <= nz; k++) B.forEach(([u, v, w]) => { const fx = i + u, fy = j + v, fz = k + w; X.push({ p: [a * (fx - fy / 2), c * fz, a * fy * Math.sqrt(3) / 2], in: i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz }); });
    const inside = X.filter(x => x.in), O = inside.map(x => x.p), cen = [0, 1, 2].map(k => O.reduce((s, p) => s + p[k], 0) / O.length);
    const nbr = p => X.filter(x => { const d = Math.hypot(x.p[0] - p[0], x.p[1] - p[1], x.p[2] - p[2]); return d > 0.1 && d < 3.0; });
    const missing = O.map(p => nbr(p).filter(x => !x.in).map(x => { const d = [x.p[0] - p[0], x.p[1] - p[1], x.p[2] - p[2]], L = Math.hypot(...d); return d.map(v => v / L); }));
    const E = []; for (let i = 0; i < O.length; i++) for (let j = i + 1; j < O.length; j++) { const d = Math.hypot(O[i][0] - O[j][0], O[i][1] - O[j][1], O[i][2] - O[j][2]); if (d < 3.0) E.push([i, j]); }
    // Euler-tour orientation (odd vertices joined to one extra vertex) → every O donates at most 2 H along real links, inner ones exactly 2
    const n = O.length, adj = Array.from({ length: n + 1 }, () => []), edges = E.map(e => e.slice()); const deg = new Array(n).fill(0); E.forEach(([i, j]) => { deg[i]++; deg[j]++; });
    for (let i = 0; i < n; i++) if (deg[i] % 2) edges.push([i, n]); edges.forEach(([i, j], id) => { adj[i].push(id); adj[j].push(id); });
    const used = new Array(edges.length).fill(false), dir = new Array(edges.length), ptr = new Array(n + 1).fill(0);
    for (let s = 0; s <= n; s++) { const stack = [s]; while (stack.length) { const u = stack[stack.length - 1]; while (ptr[u] < adj[u].length && used[adj[u][ptr[u]]]) ptr[u]++; if (ptr[u] === adj[u].length) { stack.pop(); continue; } const id = adj[u][ptr[u]]; used[id] = true; const [i, j] = edges[id], w = i === u ? j : i; dir[id] = [u, w]; stack.push(w); } }
    const H = [], cnt = new Array(n).fill(0), OH = 0.98;
    E.forEach((_, id) => { const [d, acc] = dir[id]; const p = O[d], q = O[acc], L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), f = OH / L; H.push({ o: d, p: [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f], acc }); cnt[d]++; });
    // surface molecules: the missing H points along a missing tetrahedral link (a "dangling" hydrogen), so every molecule is a proper H₂O
    for (let i = 0; i < n; i++) { let m = 0; while (cnt[i] < 2 && m < missing[i].length) { const d = missing[i][m++], p = O[i]; H.push({ o: i, p: [p[0] + d[0] * OH, p[1] + d[1] * OH, p[2] + d[2] * OH], acc: -1 }); cnt[i]++; } }
    O.forEach(p => { p[0] -= cen[0]; p[1] -= cen[1]; p[2] -= cen[2]; }); H.forEach(h => { h.p[0] -= cen[0]; h.p[1] -= cen[1]; h.p[2] -= cen[2]; });
    return { O, H, E, cnt }; }
  function molecules(K, ui, C) { const T = K.THREE, S = new T.Scene(); S.add(K.stars(900, 400, 61)); light(K, S);
    const st = { k: 'h2o', fill: false, mode: 'mol', melt: 0, target: 0, t: 0 }; const mb = {};
    const sph = new T.SphereGeometry(1, 28, 20), cyl = new T.CylinderGeometry(1, 1, 1, 14), mats = {}; Object.keys(ATOM).forEach(s => mats[s] = new T.MeshStandardMaterial({ color: ATOM[s].c, roughness: 0.35, metalness: 0.05 })); const bondM = new T.MeshStandardMaterial({ color: 0xcfd6ff, roughness: 0.5 });
    const one = new T.Group(); S.add(one); let oneAtoms = [];
    function buildOne(k) { while (one.children.length) one.remove(one.children[0]); const { P, B } = geo(k); oneAtoms = P.map(([s, x, y, z]) => { const m = new T.Mesh(sph, mats[s]); m.position.set(x, y, z); m.userData.s = s; one.add(m); return m; });
      B.forEach(([i, j, order]) => { const a = oneAtoms[i].position, b = oneAtoms[j].position, d = new T.Vector3().subVectors(b, a), L = d.length(), mid = a.clone().add(b).multiplyScalar(0.5), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); const perp = new T.Vector3(0, 0, 1).cross(d).normalize(); if (!perp.lengthSq()) perp.set(1, 0, 0);
        for (let o = 0; o < order; o++) { const c = new T.Mesh(cyl, bondM), off = (o - (order - 1) / 2) * 0.17; c.position.copy(mid).addScaledVector(perp, off); c.quaternion.copy(q); c.scale.set(order > 1 ? 0.05 : 0.08, L, order > 1 ? 0.05 : 0.08); c.userData.bond = 1; one.add(c); } }); sizeOne(); }
    function sizeOne() { one.children.forEach(m => { if (m.userData.s) m.scale.setScalar(st.fill ? ATOM[m.userData.s].vdw * 0.8 : ATOM[m.userData.s].r); else m.visible = !st.fill; }); }
    // ice / water: 3 × 3 × 2 cells = 72 molecules
    const ice = iceLattice(3, 3, 2), NM = ice.O.length, NH = ice.H.length, many = new T.Group(); S.add(many);
    const oI = new T.InstancedMesh(sph, mats.O, NM), hI = new T.InstancedMesh(sph, mats.H, NH), bI = new T.InstancedMesh(cyl, bondM, NH); many.add(oI, hI, bI);
    const hbPos = new Float32Array(NH * 6), hbG = new T.BufferGeometry(); hbG.setAttribute('position', new T.BufferAttribute(hbPos, 3)); const hbL = new T.LineSegments(hbG, new T.LineDashedMaterial({ color: 0x9fe0ff, dashSize: 0.18, gapSize: 0.14, transparent: true, opacity: 0.85 })); hbL.frustumCulled = false; many.add(hbL);
    // liquid: same molecules, jumbled into a box about 9% smaller (water is denser than ice)
    const R = K.rng(91), box = (() => { let mx = [0, 0, 0]; ice.O.forEach(p => p.forEach((v, i) => mx[i] = Math.max(mx[i], Math.abs(v)))); return mx.map(v => v * Math.cbrt(0.917)); })();
    const liq = []; for (let i = 0; i < NM; i++) { let p; for (let k = 0; k < 400; k++) { p = box.map(b => (R() * 2 - 1) * b); if (liq.every(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 2.62)) break; } liq.push(p); }
    const hOf = i => ice.H.map((h, j) => j).filter(j => ice.H[j].o === i);
    const liqH = []; for (let i = 0; i < NM; i++) { const u = new T.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), w = new T.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).cross(u).normalize(), a = 52.25 * Math.PI / 180; hOf(i).forEach((j, n) => { liqH[j] = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, (n ? -1 : 1) * Math.sin(a)).multiplyScalar(0.958); }); }
    const iceH = ice.H.map(h => new T.Vector3(h.p[0] - ice.O[h.o][0], h.p[1] - ice.O[h.o][1], h.p[2] - ice.O[h.o][2])); const phase = Array.from({ length: NM }, () => [R() * TAU, R() * TAU, R() * TAU, 0.6 + R() * 0.8]);
    const m4 = new T.Matrix4(), qq = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3(), sc = new T.Vector3(), up = new T.Vector3(0, 1, 0), Ow = Array.from({ length: NM }, () => new T.Vector3()), Hw = Array.from({ length: NH }, () => new T.Vector3());
    function setMode(k) { if (k === 'ice' || k === 'water') { st.mode = 'many'; st.target = k === 'water' ? 1 : 0; } else { st.mode = 'mol'; st.k = k; buildOne(k); } one.visible = st.mode === 'mol'; many.visible = st.mode === 'many'; Object.keys(mb).forEach(j => ui.toggle(mb[j], st.mode === 'mol' ? j === k : (j === 'water' ? st.target === 1 : j === 'ice' ? st.target === 0 : false)));
      Object.assign(C.goal, st.mode === 'many' ? { d: fitD(C, 14), ph: 0.45 } : { d: fitD(C, 2.4), ph: 0.3 }); }
    buildOne('h2o'); many.visible = false;
    let hbN = 0;
    function updMany(dt) { st.melt += clamp(st.target - st.melt, -dt / 2.2, dt / 2.2); const m = sm(st.melt), t = st.t, amp = 0.06 + 0.32 * m;
      for (let i = 0; i < NM; i++) { const a = ice.O[i], b = liq[i], ph = phase[i]; Ow[i].set(a[0] + (b[0] - a[0]) * m + amp * Math.sin(t * 3.1 * ph[3] + ph[0]), a[1] + (b[1] - a[1]) * m + amp * Math.sin(t * 2.7 * ph[3] + ph[1]), a[2] + (b[2] - a[2]) * m + amp * Math.sin(t * 3.3 * ph[3] + ph[2]));
        m4.compose(Ow[i], qq, sc.setScalar(st.fill ? 1.25 : ATOM.O.r)); oI.setMatrixAt(i, m4); }
      for (let j = 0; j < NH; j++) { const i = ice.H[j].o, spin = m * t * 0.9 * phase[i][3]; v1.copy(iceH[j]).lerp(liqH[j], m); if (m > 0) v1.applyAxisAngle(up, spin); v1.setLength(0.958); Hw[j].copy(Ow[i]).add(v1);
        m4.compose(Hw[j], qq, sc.setScalar(st.fill ? 0.95 : ATOM.H.r)); hI.setMatrixAt(j, m4);
        v2.copy(Ow[i]).add(Hw[j]).multiplyScalar(0.5); const qb = new T.Quaternion().setFromUnitVectors(up, v1.clone().normalize()); m4.compose(v2, qb, sc.set(st.fill ? 0.001 : 0.07, 0.958, st.fill ? 0.001 : 0.07)); bI.setMatrixAt(j, m4); }
      oI.instanceMatrix.needsUpdate = hI.instanceMatrix.needsUpdate = bI.instanceMatrix.needsUpdate = true;
      hbN = 0; for (let j = 0; j < NH; j++) { const own = ice.H[j].o; let best = -1, bd = 2.25; for (let i = 0; i < NM; i++) { if (i === own) continue; const d = Hw[j].distanceTo(Ow[i]); if (d < bd) { bd = d; best = i; } }
        if (best >= 0 && (m < 0.5 ? ice.H[j].acc === best : true)) { hbPos.set([Hw[j].x, Hw[j].y, Hw[j].z, Ow[best].x, Ow[best].y, Ow[best].z], hbN * 6); hbN++; } }
      hbG.setDrawRange(0, hbN * 2); hbG.attributes.position.needsUpdate = true; hbL.computeLineDistances(); hbG.computeBoundingSphere(); }
    window.__at = Object.assign(window.__at || {}, { mol: { st, setMode, ice, geo, hb: () => hbN, NM, liq } });
    const v = { scene: S, home: { th: 0.4, ph: 0.3, d: 7.5, tx: 0, ty: 0, tz: 0 }, lim: { dMin: 2.5, dMax: 90, phMin: -1.5, phMax: 1.55 }, cam: { fov: 45 },
      hint: 'Pick a molecule or ❄️ Ice · drag to turn · pinch to zoom',
      scale: ['Bond lengths and angles are real (measured values; water’s O–H is 0.96 Å and its angle 104.5°). 1 Å (ångström) is one ten-billionth of a meter.', 'Ball-and-stick shrinks the atoms so you can see the bonds; 🫧 Fill shows their real sizes (they overlap).', 'Ice: the real six-sided arrangement (ice Ih). Hydrogens follow the ice rules (two near each oxygen, one on each link), placed in one allowed pattern; in real ice the pattern is random.', 'Liquid water is a quick jumble packed about 9% tighter than the ice; real water molecules tumble about a trillion times faster.', 'Dashed lines are hydrogen bonds: weak pulls between a hydrogen of one molecule and the oxygen of another.'],
      tools() { const sm = k => { setMode(k); SAY('atoms', k); }; Object.keys(MOLS).forEach(k => mb[k] = ui.btn(MOLS[k][0], () => sm(k), 'm3-el')); mb.ice = ui.btn('❄️ Ice', () => sm('ice')); mb.water = ui.btn('💧 Melt it', () => sm('water'));
        const fb = ui.btn('🫧 Fill', () => { st.fill = !st.fill; ui.toggle(fb, st.fill); sizeOne(); if (st.fill) SAY('atoms', 'fill'); }); ui.toggle(fb, st.fill); ui.btn('⬡ Look down', () => { Object.assign(C.goal, { ph: 1.5, th: 0 }); if (st.mode !== 'many') setMode('ice'); SAY('atoms', 'hex'); }); setMode(st.mode === 'many' ? (st.target ? 'water' : 'ice') : st.k); },
      act(k) { if (MOLS[k] || k === 'ice' || k === 'water') setMode(k); if (k === 'hex') { setMode('ice'); Object.assign(C.goal, { ph: 1.5, th: 0 }); } SAY('atoms', k); },
      update(dt) { st.t += dt; if (st.mode === 'mol') { one.rotation.y += dt * 0.35; } else updMany(dt); },
      labels() { if (st.mode === 'mol') { const seen = {}; return oneAtoms.filter(a => !seen[a.userData.s] && (seen[a.userData.s] = 1)).map(a => ({ pos: a.getWorldPosition(new T.Vector3()), dy: st.fill ? 0 : (a.userData.s === 'H' ? 30 : 42), txt: { H: 'hydrogen', O: 'oxygen', C: 'carbon', N: 'nitrogen' }[a.userData.s], cls: { H: '', O: 'r', C: 'dim', N: 'c' }[a.userData.s] })); }
        const L = [{ pos: Ow[0].clone().add(new T.Vector3(0, -1.2, 0)), txt: 'one water molecule', cls: 'c', msg: 'Every red-and-white trio is one H₂O.' }];
        if (st.melt < 0.3) L.push({ pos: new T.Vector3(0, -box[1] / Math.cbrt(0.917) - 1.6, box[2]), txt: '⬡ six-sided rings', cls: 'y', go: 'hex', msg: 'Look from the top: the molecules make six-sided rings. That is why snowflakes have six sides!' }); return L; },
      read() { if (st.mode === 'mol') { const M = MOLS[st.k]; return `<div class="m3-mod">⚛️ Atoms · Molecules</div><div class="m3-big">${M[0].replace('💧 ', '')} · ${M[1]}</div><div>${M[2]}</div>`; }
        const m = st.melt; return m < 0.5 ? `<div class="m3-mod">⚛️ Atoms · ❄️ Ice</div><div class="m3-big">Ice: water molecules holding hands</div><div>Each one links to 4 neighbors (dashed lines) in <b>six-sided rings</b> with empty space inside.</div><div>That space makes ice <b>lighter than water</b>, so ice floats. 💧 Melt it to see!</div>`
          : `<div class="m3-mod">⚛️ Atoms · 💧 Liquid water</div><div class="m3-big">Water: the rings break</div><div>Molecules tumble and slip past each other and <b>pack closer</b>.</div><div>The same water takes about <b>9% less room</b> than as ice.</div>`; },
      inset: { cap: () => st.mode === 'many' ? 'Ice needs more room' : 'Shared electrons', draw(g, s) { g.fillStyle = 'rgba(8,12,40,.92)'; M3D.rr(g, 0, 0, s, s, 14); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle';
        if (st.mode === 'many') { const hI_ = s * 0.42, hW = hI_ / 1.09, base = s * 0.86; [[s * 0.3, hI_, '#cfefff', 'ice'], [s * 0.7, hW, '#4aa8ff', 'water']].forEach(([x, hh, c, t]) => { g.fillStyle = c; M3D.rr(g, x - s * 0.14, base - hh, s * 0.28, hh, 6); g.fill(); g.fillStyle = '#fff'; g.font = `700 ${Math.round(s * 0.085)}px system-ui`; g.fillText(t, x, base + s * 0.07); });
          g.fillStyle = '#ffd23f'; g.font = `700 ${Math.round(s * 0.08)}px system-ui`; g.font = `700 ${Math.round(s * 0.075)}px system-ui`; g.fillText('same water:', s / 2, s * 0.12); g.fillText('ice is ~9% bigger', s / 2, s * 0.22); return; }
        const { P, B } = geo(st.k); const ext = Math.max(0.8, ...P.map(p => Math.hypot(p[1], p[2])));
        const X = p => s / 2 + p[1] / ext * s * 0.33, Y = p => s / 2 - p[2] / ext * s * 0.33; g.lineWidth = 3; g.strokeStyle = '#8f9ad8';
        B.forEach(([i, j, o]) => { const a = P[i], b = P[j]; g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); const mx = (X(a) + X(b)) / 2, my = (Y(a) + Y(b)) / 2, dx = X(b) - X(a), dy = Y(b) - Y(a), L = Math.hypot(dx, dy) || 1; for (let k = 0; k < o; k++) { const off = (k - (o - 1) / 2) * 9; [-1, 1].forEach(sg => { g.fillStyle = '#7fe3ff'; g.beginPath(); g.arc(mx - dy / L * (6 * sg) + dx / L * off, my + dx / L * (6 * sg) + dy / L * off, 3, 0, TAU); g.fill(); }); } });
        P.forEach(p => { g.fillStyle = '#' + ATOM[p[0]].c.toString(16).padStart(6, '0'); g.beginPath(); g.arc(X(p), Y(p), p[0] === 'H' ? s * 0.06 : s * 0.085, 0, TAU); g.fill(); g.fillStyle = p[0] === 'H' ? '#111' : '#fff'; g.font = `800 ${Math.round(s * 0.07)}px system-ui`; g.fillText(p[0], X(p), Y(p)); });
        g.fillStyle = '#cfd6ff'; g.font = `600 ${Math.round(s * 0.065)}px system-ui`; g.fillText('🔵🔵 = 2 shared electrons', s / 2, s * 0.92); } } };
    return v; }

  const V = { bohr: ['⚛️ Bohr model', 'Bohr model: build an atom'], cloud: ['☁️ Orbitals', 'Orbitals: where electrons are'], elements: ['🧱 Elements', 'Elements: the building blocks'], mol: ['🔗 Molecules & ❄️', 'Molecules and ice'] }, MK = { bohr, cloud: orbitals, elements, mol: molecules };
  window.M3DAtoms = { EL, BYZ, config, shellsOf, cfgShort, builderShells, radialTable, sampler, iceLattice, geo, ORB, STABLE };
  SCENES.atoms = () => M3D.module({ key: 'atoms', title: '⚛️ Atoms', order: Object.keys(V), views: Object.fromEntries(Object.keys(V).map(k => [k, { b: V[k][0], name: V[k][1], make: MK[k] }])) });
})();
