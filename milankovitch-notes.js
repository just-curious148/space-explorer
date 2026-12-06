/* Module 9 notes text. Every number is computed from window.MK at the current time and carries its source link (ⓢ). */
(function () {
  'use strict';
  const V = window.MKV, MK = V.MK, { fmtN, when, src, WM2 } = V;
  const now = t => Math.abs(t) < 0.05;
  const head = t => `<h3>📍 ${now(t) ? 'Now' : when(t)} and next</h3>`;
  function card(k, v, s, sk) { return `<div class="lp-card"><div class="k">${k}</div><div class="v">${v}${sk ? src(sk) : ''}</div>${s ? `<div class="s">${s}</div>` : ''}</div>`; }
  function lastNext(list, t, fmtV, labels, sk) {
    const ln = MK.lastNext(list, t), row = (lb, p) => p ? `<li><b>${lb}</b>: ${when(p.t)} (${fmtV(p.v)})${src(sk)}</li>` : '';
    return '<ul class="mk-ln">' + row(labels[0], ln.lastmax) + row(labels[1], ln.lastmin) + row(labels[2], ln.nextmax) + row(labels[3], ln.nextmin) + '</ul>';
  }
  function phaseLine(list, t, val, fmtV) {
    const ph = MK.phase(list, t); if (!ph) return '';
    const mid = (ph.from.v + ph.to.v) / 2, word = k => k === 'max' ? 'high' : 'low';
    return `<p>Right now it is <b class="y">${Math.round(ph.frac * 100)}%</b> of the way from the last ${word(ph.from.kind)} to the next ${word(ph.to.kind)}, ` +
      `<b>${val > mid ? 'above' : 'below'}</b> the midpoint (${fmtV(mid)}), and heading <b>${ph.rising ? 'up ⬆️' : 'down ⬇️'}</b>.</p>`;
  }
  // perihelion on a solstice: list of times -> last/next
  function periRows(F, t) {
    const prev = a => a.filter(x => x <= t).pop(), next = a => a.find(x => x > t), li = (lb, x) => x == null ? '' : `<li><b>${lb}</b>: ${when(x)}${src('la2004')}</li>`;
    return '<ul class="mk-ln">' + li('Last time closest to the Sun in June (strong northern summers)', prev(F.jun)) + li('Last time closest in December (gentle northern summers, like now)', prev(F.dec)) +
      li('Next time closest in June', next(F.jun)) + li('Next time closest in December', next(F.dec)) + '</ul>';
  }

  function prec(sec, t) {
    const F = V.facts(), o = MK.orbit(t), pe = MK.perihelion(t), ps = MK.poleStar(t);
    if (sec === 'len') return `<p class="big">Earth spins like a top. Like a wobbling top, its axis slowly draws a circle in the sky.</p><div class="lp-cards">` +
      card('One full circle of the axis', `${fmtN(Math.round(MK.PERIOD_AXIS))} years`, 'at today’s speed', 'iau') +
      card('Seasons line up with the closest-to-Sun day again every', `${fmtN(Math.round(F.precGap * 10) * 100)} years`, 'average; really about 19,000 to 23,000', 'la2004') +
      card('Pole star ' + (now(t) ? 'now' : when(t)), ps.name, `${ps.dist.toFixed(1)}° from the pole`, 'simbad') +
      card('Closest to the Sun ' + (now(t) ? 'now' : when(t)), pe.label, `northern ${pe.season}`, 'la2004') + '</div>' +
      `<p>Why two lengths? The axis wobbles one way while the oval orbit slowly turns the other way, so the seasons meet the closest point sooner: NASA says about 23,000 years on average${src('nasaMk')}.</p>` +
      `<p class="small">Model: axis speed 50.29″ per year (IAU 2006) scaled with the tilt; the slow tilting of the orbit plane is left out (simplified).</p>`;
    return head(t) + `<p>Closest to the Sun on <b class="y">${pe.label}</b> (northern ${pe.season})${src('la2004')}. Pole star: <b class="y">${ps.name}</b>, ${ps.dist.toFixed(1)}° from the pole${src('simbad')}.</p>` + periRows(F, t) +
      `<p>Thuban was the pole star ${when(F.thuban.t)} (${F.thuban.d.toFixed(1)}° away), about ${fmtN(Math.round(-F.thuban.t * 100) * 10 - 2000)} BC. Vega comes nearest the pole ${when(F.vega.t)}, but only to ${F.vega.d.toFixed(1)}°${src('simbad')}.</p>` +
      phaseLine(F.E.prec, t, o.prec, v => v.toFixed(4)) + `<p class="small">Wobble number e·sin ϖ = ${o.prec.toFixed(4)}; the lowest values mean closest to the Sun in June.</p>`;
  }
  function obl(sec, t) {
    const F = V.facts(), o = MK.orbit(t), pn = MK.pole90June(t), down = MK.orbit(t + 0.5).eps < o.eps;
    if (sec === 'len') return `<p class="big">Earth leans. The lean slowly nods bigger and smaller, about every 41,000 years.</p><div class="lp-cards">` +
      card('Tilt ' + (now(t) ? 'now' : when(t)), `${o.eps.toFixed(2)}°`, down ? 'getting smaller ⬇️' : 'getting bigger ⬆️', 'la2004') +
      card('Range, last million years', `${F.oR[0].toFixed(2)}° to ${F.oR[1].toFixed(2)}°`, 'NASA: 22.1° to 24.5°', 'nasaMk') +
      card('Average time between biggest tilts', `${fmtN(Math.round(F.oblGap * 10) * 100)} years`, 'NASA: about 41,000', 'la2004') +
      card('Arctic Circle', `${(90 - o.eps).toFixed(2)}°N`, '= 90° minus the tilt', 'la2004') + '</div>' +
      `<p>More tilt means hotter summers and colder winters, most of all near the poles. On the June solstice the North Pole gets ${Math.round(pn)} ${WM2} of sunshine, all day and all night${src('la2004')} (last million years: ${Math.round(F.pR[0])} to ${Math.round(F.pR[1])}).</p>` +
      `<p>NASA says bigger tilts favor the melting of ice sheets${src('nasaMk')}.</p>`;
    return head(t) + `<p>Tilt <b class="y">${o.eps.toFixed(2)}°</b>${src('la2004')}.</p>` +
      lastNext(F.E.obl, t, v => v.toFixed(2) + '°', ['Last biggest tilt', 'Last smallest tilt', 'Next biggest tilt', 'Next smallest tilt'], 'la2004') + phaseLine(F.E.obl, t, o.eps, v => v.toFixed(2) + '°');
  }
  function ecc(sec, t) {
    const F = V.facts(), o = MK.orbit(t), d = MK.distances(o.e), rounder = MK.orbit(t + 1).e < o.e;
    if (sec === 'len') return `<p class="big">Earth’s path around the Sun is an oval that is almost a circle. Over time it gets a little more stretched, then rounder again.</p><div class="lp-cards">` +
      card('Stretch (e) ' + (now(t) ? 'now' : when(t)), o.e.toFixed(4), rounder ? 'getting rounder ⬇️' : 'getting more stretched ⬆️', 'la2004') +
      card('Range, last million years', `${F.eR[0].toFixed(4)} to ${F.eR[1].toFixed(4)}`, '0 would be a perfect circle', 'la2004') +
      card('Closest to the Sun', `${(d.peri / 1e6).toFixed(1)} million km`, `${d.periAU.toFixed(3)} AU`, 'la2004') +
      card('Farthest from the Sun', `${(d.aph / 1e6).toFixed(1)} million km`, `${d.aphAU.toFixed(3)} AU`, 'la2004') +
      card('Extra sunlight at closest', `+${(d.sunMore * 100).toFixed(1)}%`, 'NASA today: about 6.8%', 'nasaMk') +
      card('Beats', 'about 100,000 and 405,000 years', `average high to high here: ${fmtN(Math.round(F.eccGap) * 1000)} years`, 'g2g5') + '</div>' +
      `<p>Who stretches it? The pulls of the other planets. NASA names Jupiter and Saturn${src('nasaMk')}. The steady 405,000-year beat comes from a Venus and Jupiter pair (the “g2 − g5” term)${src('g2g5')}. When the two arrows in the corner point the same way, Earth’s orbit is at its stretchiest. The 100,000-year beats mix several planet terms (simplified here).</p>` +
      `<p class="small">Closest-to-farthest difference ${now(t) ? 'today' : when(t)}: ${(d.diff / 1e6).toFixed(2)} million km (NASA rounds today’s to about 5.1 million km).</p>`;
    const pk = F.f405.peakNear(t), lastPk = pk <= t ? pk : pk - F.f405.period;
    return head(t) + `<p>Stretch <b class="y">${o.e.toFixed(4)}</b>${src('la2004')}. Last high of the 405,000-year beat: ${when(lastPk)} by our fit to La2004${src('g2g5')} (Kent et al. 2018 give 216,000 years ago${src('kent')}; the date depends on the method).</p>` +
      lastNext(F.E.ecc, t, v => v.toFixed(4), ['Last most stretched', 'Last roundest', 'Next most stretched', 'Next roundest'], 'la2004') + phaseLine(F.E.ecc, t, o.e, v => v.toFixed(4));
  }
  function all(sec, t) {
    const F = V.facts(), q = MK.summer65(t);
    if (sec === 'len') return `<p class="big">Milankovitch watched one number: summer sunshine far north, at 65°N, where big ice sheets grow${src('nasaPaleo')}.</p><div class="lp-cards">` +
      card('65°N mid-July sunshine ' + (now(t) ? 'now' : when(t)), `${Math.round(q)} ${WM2}`, 'daily average, top of the air', 'la2004') +
      card('Range, last million years', `${Math.round(F.sR[0])} to ${Math.round(F.sR[1])}`, 'W/m²', 'bl91') +
      card('Beats inside it', '19 and 23, 41, 100 and 405 thousand years', 'wobble, tilt, stretch', 'hays') + '</div>' +
      '<p>All three cycles add up in this one curve. The ice sheet in the picture listens only to it.</p>';
    return head(t) + `<p>65°N July sunshine <b class="y">${Math.round(q)}</b> ${WM2}${src('la2004')}.</p>` +
      lastNext(F.E.s65, t, v => Math.round(v) + ' W/m²', ['Last sunniest summer', 'Last dimmest summer', 'Next sunniest summer', 'Next dimmest summer'], 'la2004') + phaseLine(F.E.s65, t, q, v => Math.round(v) + ' W/m²');
  }
  function ice() {
    const c0 = MK.co2(0);
    return `<h3>❄️ How sunshine makes ice ages</h3>
      <p><b>1. Summer has a job.</b> Every summer the Sun has to melt the snow that fell in winter.</p>
      <p><b>2. Weak summers leave snow behind.</b> When the wobble, the tilt and the stretch line up to give weak summers far north (around 65°N: Canada, Scandinavia, Siberia), some snow survives. Year after year it piles up into ice sheets kilometers thick${src('nasaPaleo')}.</p>
      <p><b>3. Ice makes more ice.</b> Ice is white, so it bounces sunlight back to space and Earth cools more${src('nasaMk')}. In cold times the air also held less carbon dioxide (CO₂): about 180 ppm in ice ages and 280 ppm in warm times${src('nasaWhy')}, which cooled Earth even more.</p>
      <p><b>4. Melting is fast.</b> When strong summers come back, the ice melts. It took about 10,000 years to come out of the last ice age${src('nasaPaleo')}, much faster than the ice grew.</p>
      <p><b>Long ago, where the city of Chicago is today:</b> about 20,000 years ago the ice there was about a mile thick${src('isgs')}.</p>
      <p><b>The pacemaker:</b> in 1976 Hays, Imbrie and Shackleton found the 23,000, 42,000 and 100,000-year beats in sea-floor mud. The orbit sets the timing of ice ages, like a pacemaker sets the timing of a heartbeat${src('hays')}.</p>
      <p><b>The 100,000-year puzzle:</b> long ago ice ages came every 41,000 years; for about the last 800,000 years they have come about every 100,000${src('nasaMk')}. But the stretch cycle changes sunshine the least! Ice, oceans and CO₂ must make it louder, and scientists are still working out exactly how. The simple ice model here hears only sunlight, so it misses some of the big ice ages. Compare it with the dashed line of real ice on the timeline.</p>
      <p><b>And today?</b> Without people, NASA says Earth should be very slowly cooling, as it has for about 6,000 years. But burning fuel has pushed CO₂ to 421 ppm (2023), far above the 280 ppm of past warm times, so Earth is warming instead${src('nasaWhy')}.</p>
      <p class="small">In the picture the ice is the Imbrie &amp; Imbrie 1980 model${src('imbrie')} driven only by 65°N July sunshine (no CO₂, no oceans): a drawing, not a forecast. Dashed line: the real LR04 ice record from sea-floor shells${src('lr04')}. CO₂ just before 1950 in the EPICA ice core: ${c0 != null ? Math.round(c0) : '–'} ppm${src('epica')}.</p>
      <h3>💬 Your turn</h3>
      <ol class="mk-ask"><li>If summers got a little cooler but winters stayed the same, would snow pile up or melt away? Why?</li>
      <li>Ice is white like snow. Why would a big white ice sheet make Earth even colder?</li>
      <li>Earth is closest to the Sun in January. So why is January winter for us?</li></ol>`;
  }
  function sources() {
    return '<h3>📚 Where every number comes from</h3><ul class="lp-src">' + Object.keys(MK.SRC).map(k => { const s = MK.SRC[k];
      return `<li><a href="${s.u}" target="_blank" rel="noopener">${V.esc(s.t)}</a>${s.f ? `<br><span class="small">saved copy: ${V.esc(s.f)}</span>` : ''}</li>`; }).join('') + '</ul>' +
      '<p class="small">Made simpler on purpose: the star-map pole uses a steady precession rate; the ice sheet is a one-input model; sizes and distances in the 3D views are squeezed (see ⓘ Scale). Sunlight uses 1361 W/m² for the Sun (NASA) and matches the Berger &amp; Loutre 1991 table to 0.01 W/m².</p>';
  }
  // who the cycles are named after: shown on every "How long" tab, right after the first big sentence
  const INTRO_NAME = { prec: 'This wobble is one of the three <b>Milankovitch cycles</b>.', obl: 'This tilt is one of the three <b>Milankovitch cycles</b>.', ecc: 'This stretch is one of the three <b>Milankovitch cycles</b>.', all: 'Together these are the <b>Milankovitch cycles</b>.' };
  function intro(cyc) { return `<div class="mk-intro"><p><b class="y">Who found them?</b> ${INTRO_NAME[cyc]} Earth has three slow rhythms: the wobble (precession), the tilt (obliquity) and the stretch (eccentricity). Together they are called the <b>Milankovitch cycles</b>, after <b>Milutin Milanković</b>, a scientist from Serbia${src('nasaMilutin')}.</p>` +
    `<p>In the early 1900s, long before computers, he spent years working out with careful math how much sunlight each part of Earth gets as the cycles change. He showed that this could start and end ice ages. His big book came out in 1930${src('nasaPaleo')}.</p></div>`; }
  window.MKNotes = { intro, html(cyc, sec, t) { if (sec === 'ice') return ice(); if (sec === 'src') return sources(); const h = ({ prec, obl, ecc, all })[cyc](sec, t); if (sec !== 'len') return h; const i = h.indexOf('</p>') + 4; return h.slice(0, i) + intro(cyc) + h.slice(i); } };
})();
