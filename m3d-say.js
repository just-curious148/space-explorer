/* m3d-say.js (v16): "Read to me" for the new 3D cards.
   Moon (moon3d), Seasons (seasons3d), Atoms (atoms), Quantum (quantum), Heat (heat) and Water (water3d) are read by Eve: pre-made clips listed in m3d-eve-data.js (window.M3D_EVE), one clip per sentence,
   played through ONE reused <audio> element (unlocked by the Read-to-me tap, so iPad Safari lets later cue clips play).
   After Eve finishes reading, the card stays "listening": tapping buttons in the scene (Full Moon, Spring tide, Air lens...) plays a short Eve line.
   Voice off (or changing card / closing notes / leaving) turns that off. If a clip fails to load, that one sentence is read by the device voice instead.
   Any card without Eve clips (and any single clip that fails) uses the device's own voice (Web Speech speechSynthesis), as in v13:
   voice choice en-US "Premium" > "Enhanced" > a known good name (Ava, Zoe, Evan, Samantha) > any local en-US > any en-US > any English.
   Spoken one sentence at a time, so Pause / Continue restart at the sentence that was being read (same UX as voice.js). */
(function () {
  const TEXT = {
    moon3d: {
      basic: 'The Sun lights up half of the Moon, all the time. As the Moon goes around Earth, we see more or less of that lit half. That is why the Moon seems to change shape. One full trip takes about a month.',
      phases: 'The Sun shines from one side. Half of the Moon is always bright. When the bright half faces us, we see a full Moon. When it faces away, we see a new Moon, and the Moon looks dark.',
      eclipse: 'The Moon’s path is tipped a little bit. So at most full moons, the Moon passes just above or just below Earth’s shadow. That is a miss. Only when the full Moon is right on Earth’s flat path does it go into the shadow and turn red. That is a lunar eclipse! It happens only a few times a year.',
      lock: 'The Moon spins around one time for each trip around Earth. So the same side always faces us. We never see the back of the Moon from Earth.',
      form: 'Long ago, a big space rock crashed into the young Earth. Pieces flew out into space. They stuck together and made the Moon. The Moon is still moving away from us, very slowly.',
      tides: 'The Moon pulls on Earth’s oceans. The water makes two bumps. As Earth spins, the beach goes through the bumps. So the water comes up and goes down two times a day.',
      walk: 'You are walking on the Moon! The Moon’s pull is much weaker than Earth’s. So you can jump about six times higher. Look for the flag and the footprints.'
    },
    seasons3d: {
      basic: 'Earth goes around the Sun once a year. Earth is tipped a little. When our part of Earth leans toward the Sun, the Sun climbs high and days are long. That is summer. When we lean away, it is winter.',
      orbit: 'Earth is tipped, and it always leans the same way as it goes around the Sun. In June, the top of Earth leans toward the Sun, so it is summer up north. Fun fact: we are closest to the Sun in January, in winter!',
      angle: 'Seasons are not about being closer to the Sun. It is the angle! When the Sun is high, its light lands on a small spot and makes it hot. When the Sun is low, the same light spreads out, and it also goes through more air. So morning, evening, and winter feel cooler.',
      whatif: 'What if Earth was not tipped? Then there would be no seasons. Every day would be the same all year. Try other planets. Some are tipped a lot, and their seasons are very strange!',
      life: 'The Sun’s angle makes some places hot and some places cold. Near the middle of Earth, it is warm, and rainforests grow. Near the top and bottom, it is icy. Plants and animals live where the sunlight suits them.'
    }
  };
  const EVE = (window.M3D_EVE && window.M3D_EVE.mods) || {};
  Object.keys(EVE).forEach(m => { TEXT[m] = TEXT[m] || {}; Object.keys(EVE[m]).forEach(v => { TEXT[m][v] = EVE[m][v].read.map(c => c.text).join(' '); }); });
  const eveFor = key => { const [m, v] = key.split(':'); return EVE[m] && EVE[m][v] && EVE[m][v].read.length ? EVE[m][v] : null; };
  const ok = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  const syn = ok ? window.speechSynthesis : null;
  const ODD = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley|junior|ralph|kathy|fred/i;
  let voice = null, quality = 'none', tried = false;
  function rank(v) { const n = (v.name || '') + ' ' + (v.voiceURI || ''), lang = (v.lang || '').replace('_', '-').toLowerCase();
    if (!lang.startsWith('en')) return -1; if (ODD.test(v.name || '')) return 0;
    let s = lang === 'en-us' ? 50 : 10;
    if (/premium/i.test(n)) s += 400; else if (/enhanced/i.test(n)) s += 300; else if (/natural|neural/i.test(n)) s += 200;
    if (/\b(ava|zoe|evan|samantha|allison|susan|nathan|tom)\b/i.test(n)) s += 30; if (/google us english/i.test(n)) s += 20;
    if (v.localService) s += 5; return s; }
  function pick() { if (!ok) return null; const vs = syn.getVoices() || []; if (!vs.length) return voice; tried = true;
    let best = null, b = -1; vs.forEach(v => { const r = rank(v); if (r > b) { b = r; best = v; } }); voice = b > 0 ? best : null;
    const n = voice ? voice.name + ' ' + voice.voiceURI : ''; quality = !voice ? 'none' : /premium/i.test(n) ? 'premium' : /enhanced/i.test(n) ? 'enhanced' : /natural|neural/i.test(n) ? 'natural' : 'basic';
    listeners.forEach(f => f()); return voice; }
  const listeners = [];
  if (ok) { pick(); syn.addEventListener ? syn.addEventListener('voiceschanged', pick) : (syn.onvoiceschanged = pick); }

  // one reader shared by every card: idle -> speaking -> paused -> speaking ... -> idle
  // Eve cards add 'listening' (read finished, cue lines still on). A cue that arrives while paused waits and plays on Continue.
  let S = { state: 'idle', key: '', parts: [], clips: null, i: 0, tok: 0, cue: null, pend: null, src: '', fb: 0, cues: 0 }, ui = null, A = null;
  const split = t => (t.match(/[^.!?]+[.!?]+["”’']?\s*/g) || [t]).map(s => s.trim()).filter(Boolean);
  function audio() { if (A) return A; A = new Audio(); A.preload = 'auto'; A.setAttribute('playsinline', ''); return A; }
  function nativeOne(text, my, done) { // fallback for one Eve clip that could not load
    if (!ok) { setTimeout(() => { if (my === S.tok) done(); }, 50); return; } S.fb++;
    const u = new SpeechSynthesisUtterance(text); if (!voice) pick(); if (voice) try { u.voice = voice; } catch (e) {} u.lang = voice ? voice.lang : 'en-US'; u.rate = 0.95;
    u.onend = () => { if (my === S.tok) done(); }; u.onerror = e => { if (my !== S.tok) return; if (e && (e.error === 'interrupted' || e.error === 'canceled')) return; done(); };
    try { syn.cancel(); } catch (e) {} syn.speak(u); }
  function playClip(c, my, done, resume) { if (c && c.held) { S.native = true; S.src = ''; nativeOne(c.text, my, done); return; } const el = audio(); S.native = false;
    let fin = false; const end = ok2 => { if (fin || my !== S.tok) return; fin = true; el.onended = el.onerror = null; ok2 ? done() : (S.native = true, nativeOne(c.text, my, done)); };
    el.onended = () => end(true); el.onerror = () => end(false);
    const full = new URL(c.src, document.baseURI).href;
    if (!resume || el.src !== full) { el.src = c.src; S.src = c.src; }
    const p = el.play(); if (p && p.catch) p.catch(e => { if (my !== S.tok || fin) return; if (e && e.name === 'AbortError') return; end(false); }); }
  function eveFrom(i, resume) { const my = ++S.tok; S.i = i; S.state = 'speaking'; S.cue = null; paint();
    const next = r => { if (my !== S.tok) return; if (S.i >= S.clips.length) { S.state = 'listening'; S.i = 0; paint(); return; }
      playClip(S.clips[S.i], my, () => { S.i++; next(false); }, r); };
    next(resume); }
  function speakFrom(i, resume) { if (S.clips) return eveFrom(i, resume); if (!ok) return; const my = ++S.tok; S.i = i; S.state = 'speaking'; paint();
    const next = () => { if (my !== S.tok) return; if (S.i >= S.parts.length) { S.state = 'idle'; S.i = 0; paint(); return; }
      const u = new SpeechSynthesisUtterance(S.parts[S.i]); if (!voice) pick(); if (voice) try { u.voice = voice; } catch (e) {} u.lang = voice ? voice.lang : 'en-US'; u.rate = 0.95; u.pitch = 1;
      u.onend = () => { if (my !== S.tok) return; S.i++; next(); }; u.onerror = e => { if (my !== S.tok) return; if (e && (e.error === 'interrupted' || e.error === 'canceled')) return; S.i++; next(); };
      syn.speak(u); };
    try { syn.cancel(); } catch (e) {} next(); }
  function playCue(c, resume) { const my = ++S.tok; S.state = 'speaking'; S.cue = c; S.cues++; paint();
    playClip(c, my, () => { S.cue = null; S.state = 'listening'; paint(); }, resume); }
  function halt() { S.tok++; if (A) try { A.pause(); } catch (e) {} if (ok) try { syn.cancel(); } catch (e) {} }
  function stop() { halt(); S.state = 'idle'; S.i = 0; S.cue = null; S.pend = null; paint(); }
  function pause() { if (S.state !== 'speaking') return; halt(); S.state = 'paused'; paint(); }
  function resume() { if (S.pend) { const c = S.pend; S.pend = null; S.i = 0; return playCue(c); } // a newer tap wins over the rest of the reading
    if (S.cue) return playCue(S.cue, !S.native); speakFrom(S.i, !S.native); }
  function toggle() { if (S.state === 'speaking') pause(); else if (S.state === 'paused') resume(); else { S.pend = null; speakFrom(0); } }
  // cue(mod, id): a scene button was tapped. Plays only when Eve is on for this card (reading, paused, or listening).
  function cue(mod, id) { if (!ui || S.state === 'idle' || !S.clips) return false; const [m, v] = S.key.split(':'); if (m !== mod) return false;
    const c = EVE[m] && EVE[m][v] && EVE[m][v].cues && EVE[m][v].cues[id]; if (!c) return false;
    if (S.state === 'paused') { S.pend = c; return true; } halt(); S.i = 0; playCue(c); return true; }
  function paint() { if (!ui) return; const { main, again, off } = ui;
    main.textContent = S.state === 'speaking' ? '⏸ Pause' : S.state === 'paused' ? '▶ Continue' : S.state === 'listening' ? '🔊 Read again' : '🔊 Read to me';
    main.setAttribute('aria-pressed', S.state === 'speaking' ? 'true' : 'false'); again.hidden = S.state === 'idle' || S.state === 'listening';
    off.hidden = !S.clips || S.state === 'idle'; main.parentNode && main.parentNode.setAttribute('data-state', S.state); note(); }
  function note() { if (!ui) return; const v = voice;
    if (eveFor(ui.key || '')) { ui.vn.textContent = S.state === 'listening' ? '🎙️ Eve · tap a button to hear more' : '🎙️ Eve'; ui.hint.hidden = true; return; }
    ui.vn.textContent = !ok ? '🔇 This browser has no voice' : '🎙️ iPad voice' + (v ? ': ' + v.name.replace(/\s*\(.*\)\s*$/, '') + (quality === 'premium' ? ' (Premium)' : quality === 'enhanced' ? ' (Enhanced)' : '') : '');
    ui.hint.hidden = !(ok && tried && (quality === 'basic' || quality === 'none'));
  }
  listeners.push(note);
  // mount(el, mod, view): build or refresh the Read-to-me row in a notes card; hides itself for cards that have no kid text
  function mount(host, mod, view) { const t = TEXT[mod] && TEXT[mod][view]; let row = host.querySelector('.m3-say');
    if (!t) { if (row) row.hidden = true; return; }
    if (!row) { row = document.createElement('div'); row.className = 'm3-say';
      row.innerHTML = '<button type="button" class="m3-say-main"></button><button type="button" class="m3-say-again" hidden>↺ Start over</button><button type="button" class="m3-say-off" hidden>✖ Voice off</button><span class="m3-say-v"></span><div class="m3-say-hint" hidden>For a nicer voice: Settings &gt; Accessibility &gt; Spoken Content &gt; Voices &gt; download Ava (Premium)</div>';
      host.appendChild(row); ui = { main: row.querySelector('.m3-say-main'), again: row.querySelector('.m3-say-again'), off: row.querySelector('.m3-say-off'), vn: row.querySelector('.m3-say-v'), hint: row.querySelector('.m3-say-hint') };
      const load = () => { const e = eveFor(ui.key); S.key = ui.key; S.clips = e ? e.read : null; S.parts = e ? e.read.map(c => c.text) : split(ui.text); };
      ui.main.onclick = () => { if (!ok && !eveFor(ui.key)) return; if (S.key !== ui.key) { load(); S.state = 'idle'; } if (S.clips) audio(); toggle(); };
      ui.again.onclick = () => { if (!ok && !eveFor(ui.key)) return; load(); S.pend = null; halt(); speakFrom(0); };
      ui.off.onclick = () => stop(); }
    ui.main.disabled = !ok && !eveFor(mod + ':' + view);
    row.hidden = false; const key = mod + ':' + view; if (ui.key !== key) { if (S.state !== 'idle') stop(); ui.key = key; ui.text = t; const e = eveFor(key); S.key = key; S.clips = e ? e.read : null; S.parts = e ? e.read.map(c => c.text) : split(t); }
    if (!tried) pick(); note(); paint(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', () => stop());
  window.M3DSay = { TEXT, EVE, _audio: () => A, mount, stop, pause, toggle, cue, pick, rank, has: (m, v) => !!(TEXT[m] && TEXT[m][v]), eve: (m, v) => !!eveFor(m + ':' + v),
    state: () => ({ state: S.state, i: S.i, n: S.parts.length, key: S.key, ok, eve: !!S.clips, src: S.src, cue: S.cue && S.cue.src, pend: S.pend && S.pend.src, fallbacks: S.fb, cues: S.cues, t: A ? A.currentTime : 0, paused: A ? A.paused : true, voice: voice && voice.name, quality }) };
})();
