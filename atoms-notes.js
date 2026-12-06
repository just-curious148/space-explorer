/* v14 notes + device-voice Read-to-me text for module 13 "⚛️ Atoms". Per view: look (what to try), why (the idea), src (sources).
   Content-first preview: content-first preview. No Eve audio. */
window.M3DNotes = window.M3DNotes || {};
(function () {
  const go = (g, t) => `<a href="#" class="m3-go" data-go="${g}">${t}</a>`;
  const src = (items) => '<h3>📚 Where the facts come from</h3><ul class="m3-ln">' + items.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('') + '</ul>';
  const NIST_PT = ['NIST periodic table of the elements (ground-state configurations)', 'https://www.nist.gov/pml/periodic-table-elements'];
  const NIST_IE = ['NIST Atomic Spectra Database: ground states and ionization energies', 'https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html'];
  const BOHR = ['Niels Bohr, Nobel lecture 1922: “The structure of the atom”', 'https://www.nobelprize.org/prizes/physics/1922/bohr/lecture/'];
  const HYP = ['HyperPhysics (Georgia State Univ.): hydrogen wavefunctions and probability', 'http://hyperphysics.phy-astr.gsu.edu/hbase/quantum/hydwf.html'];
  const NUC = ['Jefferson Lab Science Education: “It’s elemental”: protons, neutrons, electrons', 'https://education.jlab.org/itselemental/'];
  const ISO = ['IAEA Live Chart of Nuclides (which isotopes are stable)', 'https://www-nds.iaea.org/relnsd/vcharthtml/VChartHTML.html'];
  const CCC = ['NIST CCCBDB: experimental bond lengths and angles', 'https://cccbdb.nist.gov/expgeom1x.asp'];
  const ICE = ['USGS Water Science School: ice and water density', 'https://www.usgs.gov/special-topics/water-science-school/science/water-density'];
  const LSB = ['London South Bank Univ. (M. Chaplin): hexagonal ice (ice Ih) structure', 'https://water.lsbu.ac.uk/water/hexagonal_ice.html'];
  window.M3DNotes.atoms = {
    bohr: {
      look: `<ul class="m3-try"><li>Tap <b>🔴 Protons +</b> and watch a new proton fly into the middle. Count protons: that number <b>names</b> the atom.</li>
        <li>Make the electrons match the protons: now the atom is <b>neutral</b> (pluses = minuses).</li>
        <li>Take one electron away: it becomes an <b>ion</b>. ${go('bohr:ion', '➖ Take an electron')}</li>
        <li>Carbon with 8 neutrons is carbon-14: it is <b>radioactive</b>. ${go('bohr:c14', 'Make carbon-14')}</li>
        <li>Tap a label (proton, neutron, electron) to learn about it.</li></ul>`,
      why: `<p>Everything is made of atoms. Each atom has a tiny, heavy <b>nucleus</b> in the middle, made of 🔴 <b>protons</b> (plus charge) and ⚪ <b>neutrons</b> (no charge). Light 🔵 <b>electrons</b> (minus charge) are around the outside.</p>
        <p>Pluses and minuses pull on each other, so the electrons stay close to the nucleus.</p>
        <p><b>The number of protons decides the element.</b> 1 proton is always hydrogen, 6 is carbon, 8 is oxygen. Changing neutrons makes a different <b>isotope</b> of the same element; changing electrons makes an <b>ion</b>.</p>
        <p class="m3-note">✂️ <b>This is a simplified picture.</b> Niels Bohr drew electrons on round tracks in 1913. It explained hydrogen’s light colors, but electrons do not really run on tracks. ${go('cloud:bohr', '☁️ See the real cloud')}</p>
        <p class="small">For grown-ups: Bohr’s model quantised the angular momentum (L = nħ), giving hydrogen’s energy levels −13.6 eV/n² and ring radii n²·a₀ (a₀ = 0.053 nm). It fails for atoms with more than one electron and for the fine details of spectra; Schrödinger’s wave mechanics (1926) replaced it. The 2-8-8 shell filling here is the school rule; real shells beyond argon fill in the order of the orbitals (🧱 Elements shows the real configurations).</p>`,
      src: src([BOHR, NUC, ISO, ['NIST CODATA: electron/proton mass ratio (1836)', 'https://physics.nist.gov/cgi-bin/cuu/Value?mpsme']]) },
    cloud: {
      look: `<ul class="m3-try"><li>Start with <b>🐢 One at a time</b>. Each glowing dot is a place the electron would be <b>found if you looked</b>. Where is the next one? Nobody can say!</li>
        <li>Tap <b>⚡ Fast</b>: the dots pile up into a cloud. Thick cloud = most likely places.</li>
        <li>Try <b>2p</b> (a dumbbell) and <b>3d 🍀</b> (a four-leaf clover).</li>
        <li>Turn on <b>⭕ Bohr’s ring</b> with 1s: Bohr got the most likely <b>distance</b> right, but not the track.</li></ul>`,
      why: `<p>An electron is not a tiny ball on a track. It acts like a <b>wave</b> spread around the nucleus. The wave tells us <b>how likely</b> we are to find the electron at each spot.</p>
        <p>The shape of that “maybe” cloud is called an <b>orbital</b>. Each orbital holds up to 2 electrons.</p>
        <p>The dots jump around fast and without a pattern because each look gives a new, random place. We can only know the odds.</p>
        <p class="small">For grown-ups: these are exact hydrogen eigenstates, sampled from |ψ<sub>nlm</sub>|² (radial r²R<sub>nl</sub>² by inverse CDF, angular |Y|² by rejection; real orbitals p<sub>z</sub>, d<sub>z²</sub>, d<sub>xy</sub>). Colors are the sign of ψ. The strip chart is the radial probability r²R²: for 1s it peaks exactly at the Bohr radius a₀, for 2p at 4a₀ and 3d at 9a₀ (n²a₀), which is why Bohr’s ring lands on the cloud. The s orbitals with n ≥ 2 have radial nodes (empty shells). The “jumping electron” is a visual device for repeated position measurements, not a trajectory.</p>`,
      src: src([HYP, ['Univ. of Colorado PhET: Models of the Hydrogen Atom (Bohr vs Schrödinger)', 'https://phet.colorado.edu/en/simulations/models-of-the-hydrogen-atom'], ['NIST CODATA: Bohr radius 0.0529 nm', 'https://physics.nist.gov/cgi-bin/cuu/Value?bohrrada0']]) },
    elements: {
      look: `<ul class="m3-try"><li>Tap any box in the table at the bottom. The atom above changes: 1 more proton and 1 more electron each step.</li>
        <li>The <b>gold</b> electrons are the outside shell. Tap ${go('elements:li', 'Li')} ${go('elements:na', 'Na')} ${go('elements:k', 'K')}: one column, <b>1 gold electron each</b>, and all three fizz in water.</li>
        <li>Try ${go('elements:ne', 'Ne')}: its outer shell is full, so it never joins anyone.</li>
        <li>Big ones: ${go('elements:fe', 'Iron')} and ${go('elements:au', 'Gold')} (79 electrons!).</li></ul>`,
      why: `<p>There are about 100 kinds of atoms, called <b>elements</b>. They are all built the same way. Only the number of protons (and so electrons) changes.</p>
        <p>The table puts them in rows by how many shells they have, and in <b>columns by their outer electrons</b>. Elements in the same column act alike, because the outside electrons are the ones that touch other atoms.</p>
        <p>Then atoms join up to make everything: ${go('mol:h2o', '💧 water')}, ${go('mol:co2', 'CO₂')}, and ${go('mol:ice', '❄️ ice')}.</p>
        <p class="small">For grown-ups: shell counts and the configuration line come from Aufbau order with the real exceptions shown here (Cr 3d⁵4s¹, Cu 3d¹⁰4s¹, Ag 4d¹⁰5s¹, Au 4f¹⁴5d¹⁰6s¹), matching NIST ground states. The “outer shell” is the highest n; for transition metals the chemistry also uses the d electrons. Neutrons shown are for the most abundant isotope.</p>`,
      src: src([NIST_PT, NIST_IE, ['Royal Society of Chemistry periodic table (element facts)', 'https://www.rsc.org/periodic-table'], ['NASA: where gold comes from (neutron star collisions)', 'https://www.nasa.gov/image-article/neutron-stars-create-gold-platinum-their-wake/']]) },
    mol: {
      look: `<ul class="m3-try"><li>Start with <b>💧 H₂O</b>: 2 hydrogens + 1 oxygen, bent like a V. Turn it with your finger.</li>
        <li>The corner picture shows the <b>shared electrons</b> (🔵🔵) that hold atoms together.</li>
        <li>Tap <b>❄️ Ice</b>, then <b>⬡ Look down</b>: six-sided rings, just like a snowflake!</li>
        <li>Now <b>💧 Melt it</b>: the rings break and the molecules squeeze closer.</li>
        <li><b>🫧 Fill</b> shows how big the atoms really are.</li></ul>`,
      why: `<p>Atoms join by <b>sharing electrons</b>. A group of joined atoms is a <b>molecule</b>. Water is H₂O; the air has O₂ and N₂; you breathe out CO₂.</p>
        <p><b>Why does ice float?</b> In ice, each water molecule holds on to 4 neighbors with weak “hydrogen bonds” (dashed lines). They lock into <b>six-sided rings</b> with empty space in the middle. Liquid water molecules tumble closer together. So ice takes about <b>9% more room</b> than the same water, and floats. It is also why pipes can burst in a freeze, and why snowflakes have six sides.</p>
        <p class="small">For grown-ups: geometries are experimental (H₂O r(OH) 0.958 Å, ∠HOH 104.5°; CO₂ 1.160 Å; CH₄ 1.087 Å tetrahedral; NH₃ 1.012 Å, ∠HNH 106.7°; O₂ 1.208 Å; N₂ 1.098 Å; H₂ 0.741 Å). Ice Ih: oxygens on a wurtzite-type lattice (a = 4.52 Å, c = 7.36 Å, O···O 2.76 Å); hydrogens obey the Bernal–Fowler ice rules, placed by an Euler-tour orientation (one valid proton arrangement; real ice is proton-disordered). Density 0.917 g/cm³ for ice at 0 °C vs 1.000 for water. The liquid is a random packing at water density, not a simulation.</p>`,
      src: src([CCC, LSB, ICE]) }
  };
  if (window.M3DSay && !(window.M3D_EVE && M3D_EVE.mods && M3D_EVE.mods.atoms)) Object.assign(window.M3DSay.TEXT, { atoms: {
    bohr: 'Everything is made of tiny atoms. In the middle is the nucleus, with protons and neutrons. Electrons zoom around the outside. The number of protons tells you what kind of atom it is. Six protons is always carbon. This picture with round tracks is a simple drawing. Real electrons are more like a cloud.',
    cloud: 'An electron is not a little ball on a track. If you look for it, you find it in one spot. Look again, and it is somewhere else! Where the dots pile up is where the electron is most likely to be. That cloud shape is called an orbital.',
    elements: 'Every element is built the same way. Each step in the table adds one more proton and one more electron. The gold electrons are on the outside. They decide how an atom joins others. Elements in the same column act alike.',
    mol: 'Atoms hold hands by sharing electrons. That makes molecules, like water. In ice, water molecules hold on to each other in six sided rings, with empty space inside. That is why ice floats, and why snowflakes have six sides!'
  } });
})();
