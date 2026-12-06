/* Module 10 notes: kid text first, grown-up numbers (.gw-g-only, shown by 🔢) under it; and the two charts (water map, cosmic shoreline). */
(function () {
  'use strict';
  const V = window.GWV, GW = V.GW, { esc, src, sr, C, F, fmt, sig, HOW } = V;
  const tagHow = h => `<span class="gw-how gw-${h}">${HOW[h]}</span>`;
  const g = s => V.grown ? `<div class="gw-g-only gw-gbox">🔢 ${s}</div>` : '';
  const ask = list => `<h3>🗣️ Talk about it</h3><ol class="mk-ask">${list.map(q => `<li>${q}</li>`).join('')}</ol>`;
  const RED = `<div class="gw-red"><h3>🔴 Red-dwarf troubles</h3><p>Red dwarfs are small, cool stars, so their “just right” zone is very close in.${src('nasaHZ')} Up close, planets can get stuck with one side always facing the star (tidal locking): one side day forever, the other side night forever.${src('nasaT1lineup')}</p>
    <p>Young red dwarfs also throw big flares, with X-rays and UV light up to hundreds of thousands of times what Earth gets. That can strip away air and water.${src('nasaHZ')} Orange K stars may be the “sweet spot”: calmer, and they live a very long time.${src('nasaHZ')}</p></div>`;

  function now(room, w, e) {
    const b = e.badge, star = w.star, out = room === 'icy' ? [] : [`<div class="gw-intro"><p class="big"><b>${V.BADGE[b.k]}</b> · ${esc(b.why)}${room !== 'star' ? ` <span class="small">(${esc(w.n)})</span>` : ''}</p>${g(esc(b.whyG))}</div>`];
    if (room === 'star') {
      out.push(`<p class="big">Water needs a place that is not too hot and not too cold: the <b class="y">Goldilocks zone</b> (scientists say “habitable zone”). Drag the planet (or the strip) closer to the star or farther away.</p>
      <ul class="mk-ln"><li>🔥 <b>Too close:</b> oceans boil, the steam traps heat, and it gets hotter and hotter: a <b>runaway greenhouse</b>, like Venus.${src('k14')}</li>
      <li>🧊 <b>Too far:</b> water freezes. Ice is white and bounces sunlight away, so it gets even colder: a <b>snowball</b>.</li>
      <li>💧 <b>Just right:</b> the green ring.</li></ul>
      <p>Bigger, hotter stars have their ring far away. Small red stars have it close in. Try ☀️ G, 🟠 K and 🔴 M.</p>`);
      out.push(g(`Habitable zone (Kopparapu 2014${src('k14')}): sunlight S<sub>eff</sub> = S₀ + aT + bT² + cT³ + dT⁴ with T = T<sub>star</sub> − 5780 K, then d = √(L/S<sub>eff</sub>). For ${esc(star.n)} (${fmt(star.teff)} K${e.hz.clamped ? ', <b>outside the 2600–7200 K range: clamped</b>' : ''}): runaway greenhouse ${e.hz.rg.toPrecision(3)} AU, maximum greenhouse ${e.hz.mg.toPrecision(3)} AU (optimistic: recent Venus ${e.hz.rv.toPrecision(3)} – early Mars ${e.hz.em.toPrecision(3)} AU). The inner edge moves a little with planet mass (0.1, 1, 5 M⊕ rows, straight line in log mass between them).<br>
      Temperature with no air: T<sub>eq</sub> = [S (1 − A) / 4σ]<sup>¼</sup> = ${e.T0.toFixed(0)} K, with sunlight S = ${sig(e.sRel)} × 1361 W/m² and albedo A = ${w.A} (${HOW[w.how.A]}). Toy greenhouse: +${e.dT.toFixed(0)} K = ${GW.GH.dE.toFixed(1)} K × (P / 1.014 bar)<sup>${GW.GH.n.toFixed(2)}</sup>, fitted through Earth and Venus only. Surface ≈ ${e.T.toFixed(0)} K.`));
      if (star.teff < 4000) out.push(RED);
      out.push(ask(['Why do you think Venus got so hot, even though it is not the closest planet to the Sun?', 'Where would you put a planet around the red star? Is that close or far?', 'Can you find a spot where the badge flips from 💧 to ❄️?']));
    } else if (room === 'size') {
      out.push(`<p class="big">Bigger rocky planets pull harder. Slide the size and watch gravity, your jump, and how heavy you feel.</p>
      <div class="lp-cards"><div class="lp-card"><div class="k">🦘 Jump</div><div class="v">${GW.fmtFt(e.jump.ft)}</div><div class="s">same push as a 1 ft jump on Earth</div></div>
      <div class="lp-card"><div class="k">⚖️ You weigh</div><div class="v">${(e.weight).toFixed(2)} ×</div><div class="s">what you weigh on Earth</div></div>
      <div class="lp-card"><div class="k">🚀 Escape speed</div><div class="v">${e.vesc.toFixed(1)} km/s</div><div class="s">how fast you’d have to throw a ball so it never comes back</div></div></div>
      <p>${e.kind === 'rocky' ? '🪨 This size is almost surely <b>rocky</b>, like Earth.' : e.kind === 'gap' ? '🤔 This size is in the “gap”: it could be rocky, or a puffy mini-Neptune.' : '🎈 Bigger than 2 Earths: <b>probably a puffy mini-Neptune</b> (a small gas world), not a rocky planet.'}${src('fulton')}</p>`);
      out.push(g(`Mass from size: Zeng 2016${src('zeng')} rocky planets with an Earth-like iron core (core mass fraction 0.325): R = (1.07 − 0.21·CMF)·M<sup>1/3.7</sup>, so M = ${e.M.toPrecision(3)} M⊕ (${HOW[w.how.M]}${w.how.M === 'c' && (e.M < 1 || e.M > 8) ? '; formula fitted for 1–8 M⊕, <b>extended</b> here' : ''}). g = 9.820 m/s² × M/R² = ${e.g.toFixed(2)} m/s²; v<sub>esc</sub> = 11.19 km/s × √(M/R) = ${e.vesc.toFixed(2)} km/s (NASA Earth values${src('nasaEarth')}).<br>
      Jump: exactly 1 ft (0.305 m) on Earth, same push everywhere, so h = 1 ft × g⊕/g = ${e.jump.ft.toFixed(2)} ft (${e.jump.h.toFixed(2)} m); take-off speed v = √(2 g⊕ · 0.3048 m) = ${GW.TAKEOFF.toFixed(2)} m/s, time in the air t = 2v/g = ${e.jump.t.toFixed(2)} s. Air ignored. Radius gap at 1.5–2.0 R⊕ (Fulton 2017).`));
      out.push(ask(['On which world would you jump the highest? Why?', 'If a planet is twice as wide as Earth, is it twice as heavy? (Look at the mass number!)', 'Why might a giant planet be puffy instead of rocky?']));
    } else if (room === 'air') {
      const kept = e.gases.filter(q => q.keep).map(q => q.n.toLowerCase()), lost = e.gases.filter(q => !q.keep).map(q => q.n.toLowerCase());
      out.push(`<p class="big">Air is made of tiny bits (molecules) zooming around. Light ones zoom fastest. If they are fast enough, they fly off into space!</p>
      <p>Here this world ${kept.length ? 'keeps <b class="y">' + kept.join(', ') + '</b>' : 'can’t keep any of these'}${lost.length ? ' and loses <b>' + lost.join(', ') + '</b>' : ''}.${src('saturnaxis')}</p>
      <p>The amount of air is a <b>“what if”</b> knob${w.how.frac === 'm' ? ' (this world’s real amount is measured by NASA)' : ' (nobody has measured air on this world)'}. More air pushes down harder (more pressure). Without enough pressure, water can’t stay liquid: it boils even when it’s cold! Mars sits right at that edge.${src('nasaMars')}</p>`);
      out.push(g(`Rule of thumb: a gas stays for billions of years if escape speed > about 6 × its typical speed v<sub>rms</sub> = √(3kT/m)${src('saturnaxis')}${src('spangler')}, at the top-of-air temperature T = ${w.tx} K (${HOW[w.how.tx]}${w.base === 'earth' ? '; Earth 700–1400 K' : w.base === 'mars' ? '; MAVEN median 174 K for CO₂' : w.base === 'venus' ? '; dayside ~300 K' : ''}). v<sub>esc</sub> = ${e.vesc.toFixed(2)} km/s; 6 × v<sub>rms</sub>: ${e.gases.map(q => `${q.f} ${(6 * q.vrms).toFixed(1)}`).join(', ')} km/s.<br>
      Air amount = air mass ÷ planet mass = ${sig(w.frac)} (${HOW[w.how.frac]}; NASA: Earth 5.1×10¹⁸ kg ÷ 5.97×10²⁴ kg = 8.5×10⁻⁷, Venus 4.8×10²⁰ ÷ 4.87×10²⁴ = 9.9×10⁻⁵, Mars 2.5×10¹⁶ ÷ 6.42×10²³ = 3.9×10⁻⁸${src('nasaEarth')}${src('nasaVenus')}${src('nasaMars')}). Pressure P = M<sub>air</sub> g / (4πR²) = ${GW.fmtP(e.P)}. (Earth comes out 0.98 bar vs 1.014 measured; Mars 646 Pa vs 636 Pa average, 400–870 Pa through the year.)`));
      out.push(ask(['Why does hydrogen escape but carbon dioxide stays?', 'What happens to the badge if you take almost all the air away?', 'Could Mars have had rivers long ago, when its air was thicker?']));
    } else if (room === 'shield') {
      out.push(`<p class="big">The Sun blows a wind of tiny charged bits into space: the <b>solar wind</b>. Earth’s magnetic field bends most of it around us like a bubble.${src('magneto')}</p>
      <p>Mars has no global magnetic field today (only patches of old magnetic rock).${src('marsFacts')} NASA’s MAVEN found the solar wind strips about <b>100 grams of air every second</b> from Mars.${src('maven')}</p>
      <p>🤔 <b>But scientists still argue!</b> Venus has no magnetic field either, yet it kept a huge amount of air.${src('venusFacts')} One study worked out that Earth, Venus and Mars all leak about the same: a magnetic field may not be a perfect shield.${src('gunell')}</p>`);
      out.push(g(`MAVEN: ~100 g/s of ions, ~75% down the tail, ~25% from the polar plume${src('maven')}. Gunell et al. 2018 (A&A 614 L3${src('gunell')}): modelled present-day escape ≈ 0.5 kg/s Venus, 1.4 kg/s Earth, 0.7–2.1 kg/s Mars; a field closes some loss routes but opens others (polar cusps). The drawing is a cartoon: particles, the bubble and their speeds are not to scale.`));
      out.push(ask(['How is a magnetic field like an umbrella? How is it not?', 'Venus has no shield but lots of air. How could that be?']));
    } else {
      const m = GW.ICY[w.icy || 'europa'];
      out.push(m.n === 'Europa' ? `<p class="big">Europa is far from the Sun and ice-cold on top: <b>❄️ ICE</b>. But under the ice is a salty <b>💧 ocean</b> with about twice as much water as all of Earth’s oceans!${src('clipper')}</p>
        <p>What keeps it liquid? Jupiter squeezes and stretches Europa as it goes round (tidal flexing), and that makes heat, like bending a paper clip back and forth.${src('clipper')} The ocean sits on a rocky seafloor.</p>
        <p>The ice shell is about 15–25 km thick and the ocean 60–150 km deep.${src('nasaEuropa')} Juno found the cold top layer of ice is about 29 km thick where it looked.${src('juno')}</p>` :
        `<p class="big">Enceladus is a small, bright, icy moon of Saturn. At its south pole, cracks called “tiger stripes” shoot <b>jets</b> of water vapor and ice into space!${src('nasaEnceladus')}</p>
        <p>The jets come from a <b>global ocean</b> under the ice. Near the south pole the ice may be only 1–5 km thick. Saturn’s squeezing (helped by the moon Dione) keeps it warm inside, and there may be hot vents on the seafloor.${src('nasaEnceladus')}</p>`);
      out.push(`<p>🌡️ So the Goldilocks zone isn’t the only way to have liquid water! Far from the Sun, water can hide <b>under ice</b>, warmed from inside.</p>`);
      out.push(g(`Sizes: ${m.n} mean radius ${fmt(m.R, 1)} km (JPL SSD${src('jplSats')}). The cut-away layers are drawn thicker than real so you can see them (the shell is about 1% of Europa’s radius). Enceladus ocean depth is not given on the saved NASA page, so it is drawn as a sketch.`));
      out.push(ask(['How can there be liquid water so far from the Sun?', 'If you could fly through an Enceladus jet, what would you look for?']));
    }
    return out.join('');
  }
  function worlds(w) {
    const row = k => { const p = GW.WORLDS[k], e = GW.evaluate(p), on = w.base === k && !w.custom;
      return `<div class="lp-card gw-wcard${on ? ' on' : ''}"><button type="button" class="btn gw-pre" data-p="${k}" aria-pressed="${on}">${p.e} ${esc(p.n)}</button>
        <div class="s"><b>${V.BADGE[e.badge.k]}</b> · ${esc(p.note)}${p.src.map(src).join('')}</div>
        <div class="gw-tags">size ${p.R.toFixed(2)} R⊕ ${tagHow(p.how.R)} · mass ${p.M.toPrecision(3)} M⊕ ${tagHow(p.how.M)} · sunlight ${e.sRel.toFixed(2)}× ${tagHow(p.how.d)} · albedo ${p.A} ${tagHow(p.how.A)} · air ${tagHow(p.how.frac)}</div></div>`; };
    return `<p class="big">Tap a world to load it. Every number says if it was <span class="gw-how gw-m">measured</span>, <span class="gw-how gw-g">guessed</span> or <span class="gw-how gw-c">calculated</span>.</p>
      <div class="gw-wlist">${GW.PRESET_ORDER.map(row).join('')}</div>
      <p class="small">Proxima b: only a minimum mass (1.055 ± 0.055 M⊕, Suárez Mascareño 2025 in the NASA archive; NASA’s page says 1.07).${src('exoarchive')}${src('nasaProxb')} Kepler-452b: the archive’s mass is a guess from a size–mass rule (Zeng’s rocky rule would say about 6 M⊕).${src('mullally')}</p>${RED}`;
  }
  function sources() {
    return `<p>Every number comes from one of these pages. A copy of each is saved with the app (folder <code>_sources/</code>).</p><ul class="lp-src">${Object.keys(GW.SRC).map(k => { const s = GW.SRC[k]; return `<li><a href="${s.u}" target="_blank" rel="noopener">${esc(s.t)}</a>${s.f ? '' : ' <span class="small">(page blocked our download; link only)</span>'}</li>`; }).join('')}</ul>
      <h3>✂️ What we simplified</h3><ul class="mk-ln">${GW.SIMPLE.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`;
  }
  function html(room, sec, w, e) {
    if (sec === 'now') return now(room, w, e);
    if (sec === 'map') return `<p class="big">💧 The water map: is water ice, liquid or gas? It depends on how warm it is (across) and how hard the air pushes (up).</p><canvas class="gw-chart" data-chart="phase" aria-hidden="true"></canvas>
      <p>Below the <b>triple point</b> (611.657 Pa, 0.01 °C) there is no blue at all: ice turns straight into gas. Mars is right at that corner!${src('r14')}${src('nasaMars')}</p>
      ${g(`Boiling line: IAPWS-IF97 saturation equation${src('if97')}; frost line: IAPWS R14-08 sublimation equation${src('r14')}. The melting line is drawn straight up at 273.16 K (it really leans very slightly). This world: ${e.T.toFixed(0)} K, ${GW.fmtP(e.P)}; boils at ${e.tboil.toFixed(1)} K.`)}`;
    if (sec === 'shore') return `<p class="big">🏖️ The cosmic shoreline: worlds with strong gravity (fast escape speed) and gentle sunlight keep their air. Weak gravity and strong sunlight lose it.${src('zc17')}</p><canvas class="gw-chart" data-chart="shore" aria-hidden="true"></canvas>
      <p>Filled dots have air; open dots don’t. Ganymede sits right on the line. ★ is the world you are looking at.</p>
      ${g(`Zahnle & Catling 2017: the line I ∝ v<sub>esc</sub>⁴ is “drawn by eye”; ours goes through Mars (5.03 km/s, 0.43 × Earth’s sunlight). Escape speeds from NASA sheets or √(2GM/R) with JPL SSD GM and radius${src('jplSats')}; sunlight = 1/a² from NASA distances${src('nasaAll')}.`)}`;
    if (sec === 'worlds') return worlds(w);
    return sources();
  }

  // ---------- charts (2D canvas): the water map (phase diagram) and the cosmic shoreline ----------
  const TLO = 150, THI = 800, PLO = -3, PHI = 8; // K; log10 Pa
  const PHC = { ice: [200, 232, 255], liquid: [40, 120, 230], gas: [60, 40, 90], super: [120, 60, 140] };
  function phase(g2, w, h, pts, small) {
    const L = small ? 8 : 44, B = small ? 8 : 30, T_ = small ? 18 : 8, Rr = small ? 8 : 10, pw = w - L - Rr, ph = h - T_ - B, X = T => L + pw * (T - TLO) / (THI - TLO), Y = P => T_ + ph * (1 - (Math.log10(P) - PLO) / (PHI - PLO));
    const step = small ? 3 : 4, im = g2.createImageData(Math.ceil(pw / step), Math.ceil(ph / step));
    for (let j = 0; j < im.height; j++) for (let i = 0; i < im.width; i++) { const T = TLO + (THI - TLO) * (i + 0.5) * step / pw, P = Math.pow(10, PHI - (PHI - PLO) * (j + 0.5) * step / ph), c = PHC[GW.phase(T, P)], k = (j * im.width + i) * 4; im.data[k] = c[0]; im.data[k + 1] = c[1]; im.data[k + 2] = c[2]; im.data[k + 3] = 255; }
    const tmp = document.createElement('canvas'); tmp.width = im.width; tmp.height = im.height; tmp.getContext('2d').putImageData(im, 0, 0); g2.imageSmoothingEnabled = true; g2.drawImage(tmp, L, T_, pw, ph);
    g2.strokeStyle = '#fff'; g2.lineWidth = small ? 1.2 : 2; g2.beginPath(); for (let T = 273.16; T <= GW.TC; T += 2) { const y = Y(GW.psat(T)); T === 273.16 ? g2.moveTo(X(T), y) : g2.lineTo(X(T), y); } g2.stroke();
    g2.beginPath(); for (let T = TLO; T <= 273.16; T += 1) { const y = Y(GW.psub(T)); T === TLO ? g2.moveTo(X(T), y) : g2.lineTo(X(T), y); } g2.stroke();
    g2.beginPath(); g2.moveTo(X(273.16), Y(GW.PT)); g2.lineTo(X(273.16), T_); g2.stroke();
    const f = (z, c, a) => { g2.font = `bold ${z}px Trebuchet MS, sans-serif`; g2.fillStyle = c; g2.textAlign = a || 'center'; };
    if (!small) { f(15, '#123'); g2.fillText('❄️ ICE', X(205), Y(1e5)); f(15, '#fff'); g2.fillText('💧 LIQUID', X(420), Y(3e6)); g2.fillText('♨️ GAS (steam)', X(560), Y(30)); 
      f(11, '#dfe4ff', 'left'); g2.fillText('triple point', X(280), Y(GW.PT) + 14);
      f(11, '#cfd6ff'); [200, 273, 373, 500, 647, 800].forEach(T => g2.fillText(T === 273 ? '0 °C' : T === 373 ? '100 °C' : T + ' K', X(T), h - 12)); f(11, '#cfd6ff', 'right');
      [[1e-2, '0.01 Pa'], [1, '1 Pa'], [611.657, '612 Pa'], [1e5, '1 bar'], [1e7, '100 bar']].forEach(([P, s]) => g2.fillText(s, L - 4, Y(P) + 4)); f(11, '#9aa3d8'); g2.fillText('warmer →', L + pw / 2, h - 1); }
    else { f(10, '#fff'); g2.fillText('💧 water map', w / 2, 13); }
    pts.forEach(p => { if (!(p.P > 0)) return; const x = Math.max(L + 2, Math.min(L + pw - 2, X(p.T))), y = Math.max(T_ + 2, Math.min(T_ + ph - 2, Y(p.P))), big = p.me;
      g2.fillStyle = big ? '#ffd23f' : '#fff'; g2.strokeStyle = '#000'; g2.lineWidth = 1.5; g2.beginPath(); g2.arc(x, y, big ? (small ? 5 : 7) : (small ? 3 : 5), 0, 7); g2.fill(); g2.stroke();
      if (!small || big) { f(small ? 10 : 13, big ? '#ffd23f' : '#fff', x > L + pw * 0.7 ? 'right' : 'left'); g2.strokeStyle = 'rgba(0,0,0,.8)'; g2.lineWidth = 3; const tx = x + (x > L + pw * 0.7 ? -9 : 9); g2.strokeText(p.n, tx, y - 6); g2.fillText(p.n, tx, y - 6); } });
  }
  function shore(g2, w, h, me) {
    const L = 46, B = 34, T_ = 10, Rr = 12, pw = w - L - Rr, ph = h - T_ - B, vx = v => L + pw * (Math.log10(v) - (-0.8)) / (2 - (-0.8)), iy = I => T_ + ph * (1 - (Math.log10(I) - (-4)) / (2 - (-4)));
    g2.fillStyle = '#0b1140'; g2.fillRect(L, T_, pw, ph);
    g2.fillStyle = 'rgba(127,211,255,.14)'; g2.beginPath(); g2.moveTo(L + pw, T_ + ph); for (let lv = -0.8; lv <= 2.001; lv += 0.05) { const v = Math.pow(10, lv); g2.lineTo(vx(v), Math.min(T_ + ph, Math.max(T_, iy(GW.shoreI(v))))); } g2.lineTo(L + pw, T_ + ph); g2.closePath(); g2.fill();
    g2.strokeStyle = '#ffd23f'; g2.lineWidth = 2; g2.setLineDash([6, 4]); g2.beginPath(); let first = true; for (let lv = -0.8; lv <= 2.001; lv += 0.05) { const v = Math.pow(10, lv), y = iy(GW.shoreI(v)); if (y < T_ || y > T_ + ph) { first = true; continue; } first ? g2.moveTo(vx(v), y) : g2.lineTo(vx(v), y); first = false; } g2.stroke(); g2.setLineDash([]);
    const f = (z, c, a) => { g2.font = `bold ${z}px Trebuchet MS, sans-serif`; g2.fillStyle = c; g2.textAlign = a || 'center'; };
    f(12, '#bfe6ff', 'left'); g2.fillText('🌬️ keeps air', vx(20), iy(3e-3)); f(12, '#c9b8a8', 'left'); g2.fillText('🪨 no air', vx(0.25), iy(8)); f(11, '#ffd23f', 'left'); g2.fillText('shoreline', vx(9), iy(GW.shoreI(9)) - 6);
    GW.SHORE.forEach(b => { const x = vx(b.v), y = iy(b.I), gan = b.n === 'Ganymede'; g2.lineWidth = 2; g2.strokeStyle = b.air ? '#7fd3ff' : '#c9b8a8'; g2.fillStyle = b.air ? '#7fd3ff' : '#0b1140'; g2.beginPath(); g2.arc(x, y, 5, 0, 7); g2.fill(); g2.stroke();
      f(11, '#dfe4ff', 'left'); const dy = { Io: -8, Europa: 13, Callisto: 13, Ganymede: -8, Titan: -8, Enceladus: 13, Moon: 13, Earth: -8, Venus: 13 }[b.n] || -8, dx = { Callisto: -50, Europa: -48 }[b.n] || 7; g2.fillText(b.n + (gan ? ' (on the line)' : ''), x + dx, y + dy); });
    if (me) { const x = Math.max(L + 6, Math.min(L + pw - 6, vx(me.v))), y = Math.max(T_ + 6, Math.min(T_ + ph - 6, iy(me.I))); f(20, '#ffd23f'); g2.strokeStyle = '#000'; g2.lineWidth = 3; g2.strokeText('★', x, y + 7); g2.fillText('★', x, y + 7); }
    f(11, '#cfd6ff'); [0.2, 1, 5, 10, 50].forEach(v => g2.fillText(v + ' km/s', vx(v), h - 18)); f(11, '#9aa3d8'); g2.fillText('escape speed (stronger gravity →)', L + pw / 2, h - 3);
    f(11, '#cfd6ff', 'right'); [[1e-4, '1/10,000'], [1e-2, '1/100'], [1, 'Earth'], [100, '100×']].forEach(([I, s]) => g2.fillText(s, L - 4, iy(I) + 4));
    g2.save(); g2.translate(11, T_ + ph / 2); g2.rotate(-Math.PI / 2); f(11, '#9aa3d8'); g2.fillText('sunlight vs Earth', 0, 0); g2.restore();
  }
  window.GWNotes = { html, phase, shore, RED };
})();
