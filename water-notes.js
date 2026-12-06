/* v17 notes + Read-to-me text for module 16 "🌊 Water". Per view: look (what to try), why (the idea), src (sources).
   Eve clips live in m3d-eve-data.js (M3D_EVE.mods.water3d); device TEXT.water3d is only used if those clips are absent. */
window.M3DNotes = window.M3DNotes || {};
(function () {
  const go = (g, t) => `<a href="#" class="m3-go" data-go="${g}">${t}</a>`;
  const src = (items) => '<h3>📚 Where the facts come from</h3><ul class="m3-ln">' + items.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('') + '</ul>';
  const myth = (m, f) => `<p class="m3-note">🚫 <b>Myth:</b> ${m}<br>✅ <b>Fact:</b> ${f}</p>`;
  const DENS = ['USGS Water Science School: water density (fresh water is densest near 4 °C)', 'https://www.usgs.gov/special-topics/water-science-school/science/water-density'];
  const ICE = ['USGS Water Science School: ice and water (ice is less dense, so it floats)', 'https://www.usgs.gov/special-topics/water-science-school/science/ice-and-water'];
  const H2O = ['NIST Chemistry WebBook: water (heat capacity, heats of melting and boiling)', 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Mask=4'];
  const STATE = ['NASA Glenn: states of matter', 'https://www.grc.nasa.gov/www/k-12/airplane/state.html'];
  const HEAT = ['NASA Glenn: what is heat? (heat transfer)', 'https://www.grc.nasa.gov/www/k-12/airplane/heat.html'];
  const CYCLE = ['USGS Water Science School: the water cycle', 'https://www.usgs.gov/special-topics/water-science-school/science/fundamentals-water-cycle'];
  const EVAP = ['USGS Water Science School: evaporation and the water cycle', 'https://www.usgs.gov/special-topics/water-science-school/science/evaporation-and-water-cycle'];
  const COND = ['USGS Water Science School: condensation and the water cycle', 'https://www.usgs.gov/special-topics/water-science-school/science/condensation-and-water-cycle'];
  const PREC = ['USGS Water Science School: precipitation and the water cycle', 'https://www.usgs.gov/special-topics/water-science-school/science/precipitation-and-water-cycle'];
  const RUN = ['USGS Water Science School: runoff (surface and overland flow)', 'https://www.usgs.gov/special-topics/water-science-school/science/runoff-surface-and-overland-water-runoff'];
  const GW = ['USGS Water Science School: groundwater flow and the water cycle', 'https://www.usgs.gov/special-topics/water-science-school/science/groundwater-flow-and-water-cycle'];
  const SKIN = ['USGS Water Science School: surface tension and water', 'https://www.usgs.gov/special-topics/water-science-school/science/surface-tension-and-water'];
  const PIPES = ['U.S. Department of Energy: prevent frozen pipes (water expands when it freezes)', 'https://www.energy.gov/energysaver/prevent-frozen-pipes'];
  const IAPWS = ['IAPWS / NIST: temperature of maximum density of air-free water is 3.98 °C', 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Mask=2'];
  window.M3DNotes.water3d = {
    lake: {
      look: `<ul class="m3-try"><li>The air starts just below freezing. Find the fish: they are swimming in the <b>liquid water at the bottom</b>, not in the ice.</li>
        <li>Slide <b>Air</b> colder, or tap ${go('lake:winter', '❄️ Cold snap')}. The ice on top gets thicker, but the bottom stays near <b>39.2 °F (4 °C)</b>.</li>
        <li>Tap ${go('lake:summer', '☀️ Summer')}. The ice is gone. The top is warm and the bottom stays cooler.</li>
        <li>Watch the bottom chart: in winter the water is coldest just under the ice and warmest (and densest) at the bottom.</li></ul>`,
      why: `<p>Most things shrink as they get colder, and the solid sinks. Water is weird. <b>Fresh water is densest at about 39.2 °F (4 °C)</b>, not at the freezing point.</p>
        <p>As a lake cools in fall, the surface water sinks and mixes until the whole lake is near 4 °C. If the air gets even colder, the surface water becomes a little lighter, stays on top, and freezes. <b>Ice is about 0.917 g/cm³, liquid water is about 1.000</b>, so the ice floats.</p>
        <p>That floating ice is like a blanket. It slows the heat leaving the lake, so a deep lake usually keeps a layer of liquid water at the bottom all winter — and the fish live there.</p>
        ${myth('The whole lake freezes solid, like an ice cube.', 'Deep freshwater lakes usually freeze only at the top. Shallow ponds can freeze all the way down — this picture is a deep lake.')}
        <p class="small">For grown-ups: the temperature of maximum density of air-free water is 3.98 °C (39.16 °F). Ice Ih at 0 °C is about 0.917 g/cm³. Ice thickness here is an estimate from air temperature only.</p>`,
      src: src([DENS, ICE, IAPWS]) },
    pipe: {
      look: `<ul class="m3-try"><li>Tap <b>❄️ Freeze</b>. Watch the water cool to 32 °F, then stay stuck there while it turns into ice.</li>
        <li>Look at the volume number: it climbs from 100% toward <b>about 109%</b>. When it has grown enough, the pipe <b>cracks</b>.</li>
        <li>Tap <b>🔥 Thaw</b> to melt the ice back into water, or <b>↺ Reset</b> for a fresh pipe.</li></ul>`,
      why: `<p>When water freezes it takes up <b>about 9% more space</b>. That is the same reason ice floats on the lake: ice is lighter, volume for volume, so a frozen pipe is overstuffed.</p>
        <p>The pipe is sealed, so the ice has nowhere to go. The pressure rises and the pipe splits — often at a fitting or a weak spot. That is why people wrap outdoor pipes or let a faucet drip in a hard freeze.</p>
        ${myth('The pipe bursts because the ice is so cold.', 'Cold alone is not the problem. The ice needs more room than the liquid water did.')}
        <p class="small">For grown-ups: 1/0.917 − 1 ≈ 9.05% expansion from a nominal 1.000 g/cm³ liquid. The crack in this demo starts at about 4% expansion (an estimate). Pressure in a closed pipe can also lower the freezing point slightly; we skip that.</p>`,
      src: src([ICE, DENS, PIPES]) },
    curve: {
      look: `<ul class="m3-try"><li>Tap <b>🔥 Heat</b> and watch the thermometer. It rises, then <b>gets stuck at 32 °F</b> while the ice melts.</li>
        <li>Keep heating. After the ice is gone, the water warms up to <b>212 °F</b> and gets stuck again — for a much longer time — while it boils.</li>
        <li>Look at the bottom curve: the boiling flat stretch is <b>about 7 times longer</b> than the melting one, because boiling takes about 7 times more heat.</li>
        <li>Try <b>❄️ Cool</b> to run the story backward.</li></ul>`,
      why: `<p>Heating ice does two different jobs. Sometimes the heat makes molecules jiggle faster, and the temperature rises. At the melting and boiling points, the heat goes into <b>changing phase</b> instead, so the thermometer stands still. That “hidden” heat is called latent heat.</p>
        <p>For 1 gram of water it takes <b>333.6 J to melt</b> and <b>2,257 J to boil</b> — about 7 times more to turn water into steam than to turn ice into water. That is why the boiling flat on the chart is so long, and why a steam burn is so fierce.</p>
        ${myth('If you keep adding heat, the temperature must go up.', 'Not during a phase change. At 32 °F and 212 °F the heat is busy changing ice to water, or water to steam.')}
        <p class="small">For grown-ups: these are the same NIST-style values used in the Heat module (1 g, sea-level pressure). 2,257 / 333.6 ≈ 6.77, rounded to “about 7 times” for kids. The pot is a picture, not a molecular model.</p>`,
      src: src([H2O, STATE, HEAT]) },
    cycle: {
      look: `<ul class="m3-try"><li>Slide <b>☀️ Sun</b>. More sun warms the air and speeds up evaporation: tiny drops rise off the ocean.</li>
        <li>Watch clouds gather (condensation). When they get heavy, water falls as <b>rain</b> — or as <b>snow</b> if the air is at or below 32 °F.</li>
        <li>Tap ${go('cycle:snow', '❄️ Snow day')} and ${go('cycle:sun', '☀️ Hot day')} to jump between the two.</li>
        <li>Look under the hill: <b>groundwater</b> seeps slowly back toward the ocean. Rain also runs off down the slope.</li></ul>`,
      why: `<p>Water is always on the move. The sun warms the ocean and some molecules escape as invisible vapor (<b>evaporation</b>). High up, the air is cooler, so the vapor turns back into tiny droplets (<b>condensation</b>) and makes a cloud. When the droplets grow heavy they fall as <b>rain or snow</b>.</p>
        <p>Some of that water runs downhill into the ocean (<b>runoff</b>). Some soaks in and creeps through the soil (<b>groundwater</b>). Then the sun starts the trip again. That whole loop is the water cycle.</p>
        ${myth('New rain is brand-new water, made in the sky.', 'It is the same water, going around and around — from ocean to air to land and back.')}
        <p class="small">For grown-ups: sun intensity and air temperature are linked here with a simple estimate (0% sun → 10 °F, 100% → 90 °F). Snow vs rain is switched at 32 °F. Real weather, cloud physics and travel times are much richer than this toy landscape.</p>`,
      src: src([CYCLE, EVAP, COND, PREC, RUN, GW]) },
    skin: {
      look: `<ul class="m3-try"><li>A paperclip is sitting on the water! The shiny ring is a stand-in for the little dent it makes in the surface.</li>
        <li>A <b>water strider</b> is using the same trick.</li>
        <li>Tap <b>🧼 Add soap</b>. The “skin” weakens and the clip sinks. Tap <b>↺ Fresh water</b> to try again.</li></ul>`,
      why: `<p>Water molecules pull on each other. At the surface, that pull acts like a tight trampoline. We call it <b>surface tension</b>. It is strong enough to hold up a light paperclip, or a bug, if you set them down gently.</p>
        <p>Soap gets between the water molecules and weakens the pull, so the clip falls through. The “skin” is not a real film you can peel off — it is just molecules holding hands.</p>
        ${myth('Water has a peelable skin, like plastic wrap.', 'There is no separate film. Surface tension is the pull between water molecules at the surface.')}
        <p class="small">For grown-ups: the surface tension of clean water is about 72.8 mN/m at 20 °C (68 °F). Soap can cut that to roughly a third; the inset bar is a qualitative “weaker,” not a measured soapy value.</p>`,
      src: src([SKIN, DENS]) }
  };
  if (window.M3DSay && !(window.M3D_EVE && M3D_EVE.mods && M3D_EVE.mods.water3d)) Object.assign(window.M3DSay.TEXT, { water3d: {
    lake: 'Fresh water is densest at about thirty nine degrees Fahrenheit, which is four degrees Celsius. So in winter the bottom of a deep lake stays near that temperature, and it stays liquid. Ice is lighter than water, so it floats on top and acts like a blanket. The fish swim in the liquid water underneath.',
    pipe: 'When water freezes, it takes up about nine percent more space. In a sealed pipe, that extra ice has nowhere to go, so the pipe cracks. That is the same reason ice floats on a lake: ice is lighter than liquid water.',
    curve: 'Heat ice and the thermometer rises, then gets stuck at thirty two degrees while the ice melts. After that the water warms up, then gets stuck again at two hundred twelve degrees while it boils. Boiling takes about seven times more heat than melting, so that flat stretch on the chart is much longer.',
    cycle: 'The sun warms the ocean and some water escapes as invisible vapor. Up high it cools and turns into clouds. Then it falls as rain, or as snow if the air is at or below freezing. Some water runs downhill, some soaks into the ground, and the trip starts again. That is the water cycle.',
    skin: 'Water molecules pull on each other so hard that a paperclip can sit on the surface. That pull is called surface tension. It is not a real skin you can peel off. Soap gets in the way of the pull, and the paperclip sinks.'
  } });
})();
