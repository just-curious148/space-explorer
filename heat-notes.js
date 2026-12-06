/* v16 notes + Read-to-me text for module 15 "🌡️ Heat". Per view: look (what to try), why (the idea), src (sources).
   Eve audio via M3D_EVE.mods.heat (held lines fall back to device voice). Device TEXT.heat used only when Eve heat is absent. */
window.M3DNotes = window.M3DNotes || {};
(function () {
  const go = (g, t) => `<a href="#" class="m3-go" data-go="${g}">${t}</a>`;
  const src = (items) => '<h3>📚 Where the facts come from</h3><ul class="m3-ln">' + items.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('') + '</ul>';
  const myth = (m, f) => `<p class="m3-note">🚫 <b>Myth:</b> ${m}<br>✅ <b>Fact:</b> ${f}</p>`;
  const KIN = ['NASA Glenn Research Center: kinetic theory of gases (molecules in motion)', 'https://www.grc.nasa.gov/www/k-12/airplane/kinth.html'];
  const TMP = ['NASA Glenn: what is temperature?', 'https://www.grc.nasa.gov/www/k-12/airplane/temptr.html'];
  const HEAT = ['NASA Glenn: what is heat? (heat transfer)', 'https://www.grc.nasa.gov/www/k-12/airplane/heat.html'];
  const ZEROTH = ['NASA Glenn: thermodynamic equilibrium (how a thermometer works)', 'https://www.grc.nasa.gov/www/k-12/airplane/thermo0.html'];
  const STATE = ['NASA Glenn: states of matter', 'https://www.grc.nasa.gov/www/k-12/airplane/state.html'];
  const SOUND = ['NASA Glenn Beginner’s Guide: speed of sound (about 767 mph at 68 °F)', 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/speed-of-sound-interactive/'];
  const KEL = ['NIST: the kelvin and the Boltzmann constant (SI redefinition)', 'https://www.nist.gov/si-redefinition/kelvin'];
  const H2O = ['NIST Chemistry WebBook: water (heat capacity, heats of melting and boiling)', 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Mask=4'];
  const N2 = ['NIST Chemistry WebBook: nitrogen (boils at 77.355 K)', 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C7727379&Mask=4'];
  const EVAP = ['USGS Water Science School: evaporation and the water cycle', 'https://www.usgs.gov/water-science-school/science/evaporation-and-water-cycle'];
  const EVAP2 = ['LibreTexts Chemistry: evaporation and condensation (fastest molecules escape)', 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(LibreTexts)/12%3A_Liquids_Solids_and_Intermolecular_Forces/12.04%3A_Evaporation_and_Condensation'];
  const CPSC = ['US Consumer Product Safety Commission: sparklers burn at about 2,000 °F', 'https://www.cpsc.gov/Newsroom/News-Releases/2025/CPSC-Urges-Fireworks-Safety-Ahead-of-July-4th-Holiday'];
  const NFPA = ['NFPA fireworks safety tip sheet: sparklers burn at about 1,200 °F', 'https://www.nfpa.org/-/media/project/storefront/catalog/files/safety-tip-sheets/fireworkssafetytips.pdf'];
  const NOAA_NORMALS = ['NOAA NCEI 1991–2020 U.S. Climate Normals', 'https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals'];
  const FRZ = ['FoodSafety.gov: cold food storage (freezer at 0 °F)', 'https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts'];
  const WMO = ['World Meteorological Organization: weather and climate extremes (Vostok −89.2 °C, 1983)', 'https://wmo.int/files/records-of-weather-and-climate-extremes-table'];
  const NSIDC = ['NSIDC: new study explains Antarctica’s coldest temperatures (about −98 °C from satellites)', 'https://nsidc.org/news-analyses/news-stories/new-study-explains-antarcticas-coldest-temperatures'];
  const AGU = ['Scambos et al. 2018, Geophysical Research Letters: ultralow surface temperatures in East Antarctica', 'https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2018GL078133'];
  const MOON = ['NASA: weather on the Moon (day/night extremes)', 'https://science.nasa.gov/moon/weather-on-the-moon/'];
  const DIVINER = ['UCLA Diviner: Level 4 lunar night temperatures', 'https://www.diviner.ucla.edu/single-post/2018/04/20/new-diviner-level-4-data-products'];
  const CMB = ['NASA LAMBDA: COBE FIRAS measured the Big Bang glow at 2.725 K', 'https://lambda.gsfc.nasa.gov/product/cobe/firas_overview.html'];
  const BOOM = ['NASA Hubble: the Boomerang Nebula, coldest known place (about 1 K)', 'https://science.nasa.gov/missions/hubble/boomerang-nebula/'];
  const BOOM2 = ['NASA JPL: Boomerang Nebula boasts the coolest spot in the universe', 'https://www.jpl.nasa.gov/news/boomerang-nebula-boasts-the-coolest-spot-in-the-universe/'];
  const CAL = ['NASA JPL: the coolest experiment in the universe (Cold Atom Lab)', 'https://www.jpl.nasa.gov/news/the-coolest-experiment-in-the-universe/'];
  const CAL2 = ['NASA JPL Cold Atom Lab: space station ultracold milestone', 'https://coldatomlab.jpl.nasa.gov/news/space-station-ultracold-milestone-19/'];
  const ZPM = ['NIST Monograph 111: zero-point energy in solids (atoms keep moving at 0 K)', 'https://nvlpubs.nist.gov/nistpubs/Legacy/MONO/nbsmonograph111.pdf'];
  const PHET_S = ['Univ. of Colorado PhET: States of Matter (molecules speed up as they warm)', 'https://phet.colorado.edu/en/simulations/states-of-matter'];
  const PHET_E = ['Univ. of Colorado PhET: Energy Forms and Changes (heat flows hot → cold)', 'https://phet.colorado.edu/en/simulations/energy-forms-and-changes'];
  window.M3DNotes.heat = {
    dance: {
      look: `<ul class="m3-try"><li>The ◀ left box is a 0 °F freezer and the right box ▶ is a 500 °F oven. Which molecules zoom faster?</li>
        <li>Turn on <b>👣 Follow one</b> and watch one molecule zig-zag. Each sudden turn is a bump.</li>
        <li>Try ${go('dance:mck', '🌡️ A 36°F morning vs a 96°F afternoon')} (36 °F vs 96 °F). The difference is small: only a few percent faster.</li>
        <li>Tap ${go('dance:same', '🟰 Same')}: same temperature, same dance. Some are still fast and some slow!</li>
        <li>Look at the bottom bar: even freezer air molecules move faster than sound (767 mph).</li></ul>`,
      why: `<p>Everything is made of tiny molecules that never stop moving. In air they fly around and bump into each other. <b>Temperature tells you how fast they move, on average.</b> Hotter means faster.</p>
        <p>It is not twice as fast for twice the degrees. Speed goes with the <b>square root</b> of the temperature in kelvin. A 500 °F oven is about 2 times hotter than a freezer in kelvin, so its molecules are only about 1.4 times faster.</p>
        <p>Inside each box, molecules do <b>not</b> all have the same speed. The corner chart shows the spread: a few slowpokes, lots of medium ones, a few speedsters. When it is hotter, the whole hump slides toward fast.</p>
        ${myth('Cold is a thing that gets into your house.', 'Cold just means slower molecules. There is no “cold stuff”, only less heat.')}
        <p class="small">For grown-ups: the mph numbers are the mean speed of N₂, v̄ = √(8k<sub>B</sub>T/πm), from kinetic theory (e.g. 983 mph at 0 °F, 1,420 mph at 500 °F). The inset is the Maxwell–Boltzmann speed distribution f(v) ∝ v²e<sup>−mv²/2kT</sup>, normalised to the same peak height. k<sub>B</sub> = 1.380649 × 10⁻²³ J/K exactly.</p>`,
      src: src([KIN, TMP, KEL, SOUND, PHET_S, FRZ, NOAA_NORMALS]) },
    thermo: {
      look: `<ul class="m3-try"><li>A sparkler spark is about <b>2,000 °F</b> (sparklers can run about 1,200–2,910 °F). A bathtub of warm water is only 100 °F. Which has more heat? Check the bars in the corner!</li>
        <li>Tap <b>💥 Drop it in</b>: the spark lands in the tub, and the tub barely warms up at all.</li>
        <li>Slide <b>Water</b> from a cup up to a pool. The thermometer stays at 100 °F, but the heat bar keeps growing.</li>
        <li>Switch to ${go('thermo:cup', '🥤 Cup')}: a cup of the same 100 °F water. Drop it in and nothing happens: same temperature, so no heat flows.</li></ul>`,
      why: `<p><b>Temperature</b> is how fast each molecule jiggles on average. <b>Heat</b> is energy that flows from a hotter thing to a colder thing, and how much a thing can give depends on how many molecules it has.</p>
        <p>A spark’s molecules jiggle like crazy, but the spark is a tiny speck, so it holds only about <b>a quarter of a joule</b>. A 40-gallon bathtub at 100 °F holds about <b>10 million joules</b> (counting down to room temperature), tens of millions of times more (about 41 million with our 0.5 mg spark estimate)!</p>
        <p>That is why a sparkler spark on your hand stings for a moment, but a hot bath can warm you all the way through. (Please still never touch sparklers. The wire stays dangerously hot!)</p>
        <p>A <b>thermometer</b> measures temperature, not heat. It sits in the water until it reaches the same jiggle, then shows it. ${go('dance:same', 'See same-temperature molecules')}</p>
        ${myth('A bigger thing at the same temperature is hotter.', 'Same temperature means same jiggle. The bigger thing just holds more heat.')}
        <p class="small">For grown-ups: heat to cool to 72 °F, Q = m·c·ΔT. Spark: 0.5 mg iron (an estimate), c = 450 J/(kg·K), ΔT = 1,071 K → 0.24 J. Tub: 151.4 kg water, c = 4,184 J/(kg·K), ΔT = 15.6 K → 9.9 MJ. Dropping the spark in raises the tub by 0.24 J ÷ (151.4 kg × 4,184) ≈ 0.0000007 °F. Sparkler temperature: reports range about 1,200–2,910 °F; we use about 2,000 °F. The 0.5 mg spark mass is our estimate.</p>`,
      src: src([HEAT, ZEROTH, H2O, CPSC, NFPA, PHET_E]) },
    cool: {
      look: `<ul class="m3-try"><li>The pizza starts at 170 °F: too hot to bite. Watch the air molecules near it turn orange as they pick up heat.</li>
        <li>Tap <b>💨 Blow</b>. Your breath sweeps the hot air away and brings cooler air. Look at the bottom chart: the orange line drops faster than the dashed “no blowing” line.</li>
        <li>See the steam puffs? Those are the <b>fastest water molecules escaping</b>, and blowing helps more of them get away.</li>
        <li>Now try ${go('cool:icecube', '🧊 Blow on an ice cube')}. Does blowing cool it down? Nope: your breath is warmer than ice, so it melts faster!</li></ul>`,
      why: `<p>Heat always flows from <b>hot to cold</b>. The pizza warms the air touching it. That air gets hot and just sits there like a warm blanket. When you blow, you push the warm blanket away and bring in new, cooler air, so heat flows out faster. That is called <b>convection</b>.</p>
        <p>Blowing also speeds up <b>evaporation</b>. The fastest water molecules in the cheese and sauce escape into the air as steam. They take their energy with them, so the molecules left behind are slower: the pizza cools. Sweat cools you the same way!</p>
        <p>The bigger the temperature gap, the faster heat flows. At first the pizza cools quickly, then slower and slower as it gets close to room temperature.</p>
        ${myth('Blowing makes the air colder.', 'Your breath is about 93 °F (about 34 °C exhaled air), warmer than the room! It works on pizza because it is still much cooler than 170 °F, and because it moves the hot, steamy air away.')}
        <p class="small">For grown-ups: the curve follows Newton’s law of cooling, dT/dt = −k(T − T<sub>air</sub>), with k ≈ 1/600 s⁻¹ still and 1/190 s⁻¹ blowing → about 4 minutes still vs about 1½ minutes blowing for 170→140 °F. These rates, the 170 °F start, the 93 °F breath and the 140 °F “bite-ready” line are estimates picked to feel like a real slice, not measured values. The ice cube stays at 32 °F (0 °C) while it melts, and its melting rate is proportional to the temperature gap with the air.</p>`,
      src: src([HEAT, EVAP, EVAP2, KIN, PHET_E]) },
    ice: {
      look: `<ul class="m3-try"><li>This is ice straight from a 0 °F freezer. Tap <b>🔥 Heat</b> and watch the thermometer in the reading.</li>
        <li>At 32 °F it gets <b>stuck</b>! The ice keeps soaking up heat, but its temperature does not change until it has all melted. See the flat step in the bottom chart.</li>
        <li>Watch the dashed lines: those are hydrogen bonds holding the ice together. Melting breaks them, outside first.</li>
        <li>Keep going: it gets stuck again at 212 °F while it boils. ${go('ice:boil', '♨️ Jump to boiling')}</li>
        <li>The corner bars show where the heat went: speeding molecules up, or breaking them free.</li>
        <li>Try <b>❄️ Cool</b> to run it backward, and a bigger <b>Heater</b> to go faster.</li></ul>`,
      why: `<p>When you heat ice, the energy first makes the molecules jiggle faster, so the temperature rises.</p>
        <p>At 32 °F (0 °C), something new happens. The heat goes into <b>breaking the hydrogen bonds</b> that lock the molecules in place, not into jiggling. So the temperature stays at 32 °F until all the ice is melted. That is why a glass of ice water stays ice-cold until the ice is gone!</p>
        <p>Boiling is the same idea, but bigger. Ripping molecules completely free takes almost 7 times more heat than melting. Look how long the boiling step is.</p>
        ${myth('The ice is getting warmer while it melts.', 'Melting ice stays at exactly 32 °F (0 °C). The heat goes into breaking it apart.')}
        <p class="small">For grown-ups: 1 g of ice from a 0 °F freezer (−17.8 °C). Ice c ≈ 2.09 J/(g·K), heat of fusion 333.6 J/g, liquid c ≈ 4.18 J/(g·K), heat of vaporisation 2,257 J/g at 100 °C, steam c ≈ 2.01 J/(g·K). Total to reach 110 °C steam is about 3,066 J, and 74% of it is boiling. Heater power is assumed to go fully into the sample. Values are rounded from NIST data.</p>`,
      src: src([H2O, STATE, PHET_S, ['London South Bank Univ. (M. Chaplin): hydrogen bonds in ice (archived copy)', 'https://web.archive.org/web/20250618194203/https://water.lsbu.ac.uk/water/hexagonal_ice.html']]) },
    zero: {
      look: `<ul class="m3-try"><li>Start on a hot ${go('zero:mck', '☀️ A 96°F summer afternoon')}, about 96 °F. The atoms jiggle hard.</li>
        <li>Tap <b>⬇️ Colder</b> step by step: ${go('zero:freezer', '🍦 freezer')}, ${go('zero:vostok', '🇦🇶 Vostok')}, ${go('zero:sat', '🛰️ the coldest spots seen from space')}, ${go('zero:moon', '🌑 the Moon at night')}.</li>
        <li>Keep going to ${go('zero:space', '🌌 deep space')}, the ${go('zero:boomerang', '🎀 Boomerang Nebula')} and ${go('zero:zero', '0️⃣ absolute zero')}. Watch for the quantum fuzz!</li>
        <li>Look at the to-scale thermometer in the corner. All the space and lab stops squeeze into a tiny sliver at the bottom.</li></ul>`,
      why: `<p>If heat is jiggling, what happens when you take all of it away? You reach <b>absolute zero</b>: −459.67 °F, −273.15 °C, or <b>0 kelvin</b>. Nothing can ever be colder, because you can’t jiggle less than “as little as possible”.</p>
        <p>The kelvin scale starts at absolute zero, so it has no minus numbers. 0 K is the very bottom. A 96°F summer afternoon is about 308 K.</p>
        <p>The coldest air ever measured on Earth was at <b>Vostok, Antarctica: −128.6 °F</b> (−89.2 °C). Satellites have measured snow-surface (“skin”) temperatures even colder, about −144 °F (−98 °C) in small hollows on the East Antarctic Plateau. Space is colder still: the leftover glow from the Big Bang is 2.7 K, and the Boomerang Nebula is about 1 K.</p>
        <p>Even at absolute zero, atoms don’t freeze perfectly still. Quantum physics leaves a tiny <b>zero-point jiggle</b> that can never be taken away.</p>
        ${myth('Space is absolute zero.', 'Deep space is about 2.7 K, warmed by the Big Bang’s leftover glow. Nothing natural is known to be colder than the Boomerang Nebula (about 1 K).')}
        <p class="small">For grown-ups: jiggle speed scales as √T. The on-screen amplitude is 0.3·√(T/T<sub>July</sub> + 0.08²); the 0.08 floor stands for zero-point motion (½ħω per mode) and is exaggerated. Scientists cannot reach exactly 0 K (the third law of thermodynamics). Cold Atom Lab: first runs about 100 nanokelvin; later below 100 picokelvin for a tiny cloud of atoms. Example temperatures used above: 96 °F on a hot afternoon and 36 °F on a cold morning.</p>`,
      src: src([KEL, NOAA_NORMALS, FRZ, WMO, NSIDC, AGU, MOON, DIVINER, N2, CMB, BOOM, BOOM2, CAL, CAL2, ZPM]) }
  };
  if (window.M3DSay && !(window.M3D_EVE && M3D_EVE.mods && M3D_EVE.mods.heat)) Object.assign(window.M3DSay.TEXT, { heat: {
    dance: 'Everything is made of tiny molecules that never stop moving. Temperature tells you how fast they move. Hot molecules zoom faster, and cold molecules move slower. Even in a freezer, air molecules fly faster than the speed of sound! Cold is not a thing. It is just slower molecules.',
    thermo: 'A sparkler spark is about two thousand degrees, but it is a tiny speck. A bathtub of warm water is only one hundred degrees, but it has so many molecules that it holds tens of millions of times more heat. A thermometer measures temperature, how fast the molecules jiggle. It does not measure how much heat there is.',
    cool: 'Heat flows from hot to cold. When you blow on pizza, you push away the hot air sitting on top and bring in cooler air. You also help the fastest water molecules escape as steam, and they carry heat away. But blowing on an ice cube makes it melt faster, because your breath is warmer than the ice!',
    ice: 'When you heat ice, its molecules jiggle faster and it gets warmer. But at thirty two degrees, the thermometer gets stuck! The heat goes into breaking the bonds that hold the ice together. Only when all the ice has melted does the water warm up again. Boiling does the same thing at two hundred twelve degrees.',
    zero: 'Take away heat and molecules slow down. The coldest anything can ever be is absolute zero, minus four hundred fifty nine degrees Fahrenheit. The coldest air ever measured on Earth was in Antarctica, minus one hundred twenty eight degrees. Space is even colder. And even at absolute zero, atoms still have a tiny quantum jiggle.'
  } });
})();
