/* v9: interactive Eve narration (Planet Lab, Mars only). Short pre-made MP3 lines (voice-data.js, voice/mars/*.mp3) are
   started by on-screen moments: opening a tab, a guess, a Jump tap, the weight slider. One clip at a time, one shared <audio>.
   The first clip always starts inside a tap, so iPad Safari allows sound; later lines reuse the same unlocked element.
   If a clip cannot play (offline, error, autoplay refusal) the same kid line is read by speechSynthesis instead.
   lab.js owns the panel; it calls SpaceVoice.create(hooks) and then on(), off(), onRender(), emit(). */
(function () {
  'use strict';
  function create(H) { // H: { now: el, button: el, body: () => el, planet: () => name, tab: () => key, mode: () => mode, act: (name) => void, say: (text, onWord, onEnd) => cancelFn, setBtn: on => void }
    const DATA = window.VOICE_DATA || {};
    let on = false, planet = null, tab = null, cur = null, token = 0, raf = 0, cancelSay = null, glowEl = null, audio = null;
    // v10: paused = narration on but held; pending = a cued line that arrived while paused; say = fallback speech state { L, my, single, from, word }
    let paused = false, pending = null, say = null, sayTimer = 0;
    const lines = () => (DATA[planet] || { lines: [] }).lines, byId = id => lines().find(l => l.id === id);
    // B2: Spacetime narration lives under 'st:<name>' keys (same panel, own lines); Planet Lab keeps the plain name
    const key = (n, m) => (m === 'lab' ? n : m === 'spacetime' ? 'st:' + n : null);
    const has = (n, m) => !!key(n, m) && !!DATA[key(n, m)];
    function aud() { if (!audio) { audio = new Audio(); audio.preload = 'auto'; audio.setAttribute('playsinline', ''); } return audio; }
    // glow `sel`; keep it (and the line's optional `view` element, e.g. the jump canvas) in view, scrolling only inside the panel body
    function glow(sel, view) { if (glowEl) glowEl.classList.remove('vo-glow'); glowEl = null; if (!sel) return; const b = H.body(); const e = b && b.querySelector(sel); if (!e) return;
      glowEl = e; e.classList.add('vo-glow'); const v = view && b.querySelector(view), er = e.getBoundingClientRect(), vr = v ? v.getBoundingClientRect() : er, br = b.getBoundingClientRect();
      const top = Math.min(er.top, vr.top), bot = Math.max(er.bottom, vr.bottom), h = bot - top;
      if (top < br.top || bot > br.bottom) b.scrollTo({ top: Math.max(0, b.scrollTop + top - br.top - (h < br.height ? (br.height - h) / 2 : 8)), behavior: 'smooth' }); }
    function show(L, wi) { const n = H.now; if (!L) { n.hidden = true; n.textContent = ''; return; } n.hidden = false;
      if (n.dataset.id !== L.id) { n.dataset.id = L.id; n.innerHTML = '<span class="vo-ic" aria-hidden="true">🔊</span> ' + L.text.split(/\s+/).map((w, i) => `<span data-w="${i}">${w.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>`).join(' '); }
      n.querySelectorAll('[data-w]').forEach(s => s.classList.toggle('w-on', +s.dataset.w === wi)); }
    function wordAt(L, t) { const W = L.w || []; let k = -1; for (let i = 0; i < W.length; i++) if (W[i][1] <= t + 0.05) k = i; else break; return k; }
    function stopClip() { token++; cancelAnimationFrame(raf); raf = 0; if (audio) { audio.onended = audio.onerror = null; try { audio.pause(); } catch (e) {} }
      clearTimeout(sayTimer); say = null; if (cancelSay) { const c = cancelSay; cancelSay = null; c(); } }
    function finish(L, my, single) { if (my !== token) return; cancelAnimationFrame(raf); raf = 0; show(L, -1);
      if (!single && L.next && byId(L.next)) play(byId(L.next)); else { cur = null; glow(null); document.dispatchEvent(new CustomEvent('voice:idle', { detail: L.id })); } }
    // fallback speech, from word `from` on (v10: Continue after a pause restarts at the start of the sentence that was being read)
    function fallback(L, my, single, from) { if (my !== token) return; if (audio) audio.onended = audio.onerror = null; from = from || 0;
      const words = L.text.split(/\s+/), S = say = { L, my, single, from, word: from };
      cancelSay = H.say(words.slice(from).join(' '), wi => { if (my === token && say === S) { S.word = from + wi; show(L, S.word); } }, () => { cancelSay = null; if (say === S) say = null; finish(L, my, single); });
      if (!cancelSay) sayTimer = setTimeout(() => { if (say === S) say = null; finish(L, my, single); }, (L.dur || 3) * 1000 * (words.length - from) / words.length); }
    function sentenceStart(L, w) { const words = L.text.split(/\s+/); let k = 0; for (let i = 0; i < w && i < words.length; i++) if (/[.!?]["”']?$/.test(words[i])) k = i + 1; return k; }
    function play(L, single) { stopClip(); paused = false; pending = null; const my = token; cur = L; show(L, -1); glow(L.el, L.view); document.dispatchEvent(new CustomEvent('voice:line', { detail: L.id }));
      if (L.act) { H.act(L.act); document.dispatchEvent(new CustomEvent('voice:act', { detail: L.act })); }
      const a = aud(); let failed = false; const fail = () => { if (failed || my !== token || paused) return; /* v10: a pause right after the line starts aborts play(); Continue re-plays (and falls back then if the clip really failed) */ failed = true; fallback(L, my, single); };
      a.onended = () => finish(L, my, single); a.onerror = fail; a.src = L.src;
      try { const pr = a.play(); if (pr && pr.catch) pr.catch(fail); } catch (e) { fail(); }
      const loop = () => { if (my !== token) return; if (!a.paused && !say && !failed) show(L, wordAt(L, a.currentTime)); /* v10: not while the speech fallback drives the highlight */ raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); }
    function emit(ev) { if (!on) return false; const L = lines().find(l => l.tab === tab && l.cue === ev); if (!L) return false; if (paused) { pending = L; return true; } play(L); return true; }
    // v10: ⏸ Pause keeps the line, its highlight and the clip position; ▶ Continue picks up there (or plays a line cued while paused)
    function pause() { if (!on || paused) return false; paused = true;
      if (say && cancelSay) { const S = say; S.from = sentenceStart(S.L, S.word); const c = cancelSay; cancelSay = null; c(); } // speech: remember the sentence, cancel
      else if (sayTimer && say) { clearTimeout(sayTimer); sayTimer = 0; say.from = 0; }
      else if (audio && cur) { try { audio.pause(); } catch (e) {} }
      H.setBtn('pause'); document.dispatchEvent(new CustomEvent('voice:pause', { detail: cur && cur.id })); return true; }
    function resume() { if (!on || !paused) return false; paused = false; H.setBtn('play'); document.dispatchEvent(new CustomEvent('voice:resume', { detail: cur && cur.id }));
      if (pending) { const L = pending; pending = null; play(L); return true; }
      if (!cur) return true; // between lines: wait for the next on-screen cue, as before
      if (say) { const S = say; fallback(S.L, S.my, S.single, S.from); return true; }
      const L = cur, my = token, a = aud(); try { const pr = a.play(); if (pr && pr.catch) pr.catch(() => { if (my === token && !paused) fallback(L, my, false, sentenceStart(L, wordAt(L, a.currentTime))); }); } catch (e) { fallback(L, my, false, 0); }
      return true; }
    function pauseToggle() { return paused ? resume() : pause(); }
    // v10: ⏮ Start over = this tab's narration again from its first line (same entry line as opening the tab)
    function restart() { if (!on) return false; stopClip(); paused = false; pending = null; cur = null; show(null); glow(null); H.setBtn('play'); emit(tab === 'jump' && H.guessed() ? 'tab-guessed' : 'tab'); return true; }
    function start() { planet = key(H.planet(), H.mode()); tab = H.tab(); on = true; H.setBtn(true); bindTaps(); emit(tab === 'jump' && H.guessed() ? 'tab-guessed' : 'tab') || show(null); }
    function off() { const was = on; on = false; paused = false; pending = null; stopClip(); cur = null; show(null); glow(null); H.setBtn(false); if (was) document.dispatchEvent(new CustomEvent('voice:off')); }
    function bindTaps() { const b = H.body(); if (!b) return; b.classList.toggle('vo-on', on);
      lines().filter(l => l.tab === tab && l.tap && l.el).forEach(l => { const e = b.querySelector(l.el); if (e && !e.dataset.voTap) { e.dataset.voTap = l.id; e.classList.add('vo-tap');
        e.addEventListener('click', ev => { if (!on || ev.target.closest('a,button,input')) return; play(byId(e.dataset.voTap), true); }); } }); }
    // called by Panel.render(): new tab = stop the clip and start that tab's first line (we are inside the tab tap); same tab (resize) = keep going
    function onRender() { if (!on) return; if (key(H.planet(), H.mode()) !== planet || !has(H.planet(), H.mode())) { off(); return; }
      const t = H.tab(); if (t !== tab) { if (paused) { off(); return; } /* v10: switching tab while paused resets */ tab = t; stopClip(); cur = null; show(null); glow(null); bindTaps(); emit(t === 'jump' && H.guessed() ? 'tab-guessed' : 'tab'); }
      else { bindTaps(); if (cur) glow(cur.el, cur.view); } }
    document.addEventListener('visibilitychange', () => { if (document.hidden && on) pause(); }); // v10: hiding the page pauses (▶ Continue picks up)
    window.addEventListener('pagehide', () => { if (on) pause(); });
    return { has, start, off, pause, resume, pauseToggle, restart, isPaused: () => paused, pending: () => pending && pending.id, toggle: () => (on ? off() : start()), emit, onRender, bindTaps, isOn: () => on, current: () => cur && cur.id, audio: () => audio, play: id => on && byId(id) && play(byId(id)) };
  }
  window.SpaceVoice = { create };
})();
