// tts-global.js
// Global floating TTS player for The Arcane Archives.
// Injected by portal-shell.js on every page so audio controls
// stay available while browsing the whole portal.
//
// Browser SpeechSynthesis cannot survive a full page unload.
// We work around this by:
//   1. Splitting the module into sentence chunks
//   2. Saving progress (chunk index) to localStorage
//   3. On every page load, if "playing" was true, auto-resume
//      from the next chunk so listening continues across navigation

(function () {
  if (window.__arcaneTTS) return; // already loaded
  window.__arcaneTTS = true;

  const STORAGE_KEY = "arcane_tts_state";

  // ── State ──
  let state = loadState();
  let availableVoices = [];
  let currentUtter = null;
  let isSpeaking = false;
  let isPaused = false;
  let chunks = [];

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || null;
    } catch (_) {
      return null;
    }
  }

  function saveState() {
    if (!state) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function clearState() {
    state = null;
    chunks = [];
    saveState();
  }

  // ── Split text into speakable chunks ──
  function splitIntoChunks(text) {
    // Prefer sentence boundaries, keep chunks reasonable length
    const raw = text
      .replace(/\s+/g, " ")
      .trim();
    if (!raw) return [];

    const parts = raw.match(/[^.!?]+[.!?]+[\])'"]*|[^.!?]+$/g) || [raw];
    const out = [];
    let buf = "";

    for (const p of parts) {
      const s = p.trim();
      if (!s) continue;
      if ((buf + " " + s).length > 280) {
        if (buf) out.push(buf.trim());
        buf = s;
      } else {
        buf = buf ? buf + " " + s : s;
      }
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  }

  // ── Voices (UK Male + US English only) ──
  function loadVoices() {
    if (!window.speechSynthesis) return;
    const all = window.speechSynthesis.getVoices();
    if (!all.length) return;

    const ukMale =
      all.find(v =>
        /uk\s*male|google uk english male|en-gb.*male|daniel|arthur/i.test(v.name) ||
        (v.lang === "en-GB" && /male/i.test(v.name))
      ) || all.find(v => v.lang === "en-GB");

    const usEnglish =
      all.find(v =>
        (/us english|google us english/i.test(v.name) && !/male/i.test(v.name)) ||
        v.lang === "en-US"
      ) || all.find(v => (v.lang || "").startsWith("en"));

    availableVoices = [];
    if (ukMale) availableVoices.push(ukMale);
    if (usEnglish && usEnglish !== ukMale) availableVoices.push(usEnglish);
    if (!availableVoices.length) {
      availableVoices = all.filter(v => (v.lang || "").startsWith("en")).slice(0, 2);
    }
    updateVoiceSelect();
  }

  function getVoice() {
    const idx = state && state.voiceIndex != null ? state.voiceIndex : 0;
    return availableVoices[idx] || availableVoices[0] || null;
  }

  // ── Playback engine ──
  function speakChunk(index) {
    if (!state || !chunks.length) return;
    if (index >= chunks.length) {
      // Finished whole module
      isSpeaking = false;
      isPaused = false;
      state.playing = false;
      state.chunkIndex = 0;
      saveState();
      render();
      setStatus("Finished");
      return;
    }

    if (!window.speechSynthesis) {
      setStatus("Speech not supported");
      return;
    }

    window.speechSynthesis.cancel();

    const u = new SpeechSynthesisUtterance(chunks[index]);
    u.rate = state.rate || 1;
    u.pitch = 1;
    u.volume = 1;
    const voice = getVoice();
    if (voice) u.voice = voice;

    u.onend = () => {
      if (!state || !state.playing) return;
      state.chunkIndex = index + 1;
      saveState();
      speakChunk(index + 1);
    };
    u.onerror = (ev) => {
      // Navigation / cancel fires "interrupted" — keep progress, don't reset
      const errType = (ev && ev.error) || "";
      if (errType === "interrupted" || errType === "canceled") {
        isSpeaking = false;
        // keep state.playing and chunkIndex so next page can resume
        saveState();
        return;
      }
      isSpeaking = false;
      isPaused = false;
      if (state) state.playing = false;
      saveState();
      setStatus("Voice error");
      render();
    };

    currentUtter = u;
    isSpeaking = true;
    isPaused = false;
    state.playing = true;
    state.chunkIndex = index;
    saveState();
    window.speechSynthesis.speak(u);

    const vname = voice
      ? voice.name.replace("Microsoft ", "").replace("Google ", "").split(" ")[0]
      : "system";
    setStatus(`Playing · ${vname}`);
    render();
  }

  function play() {
    if (!state || !state.text) return;
    chunks = splitIntoChunks(state.text);
    if (!chunks.length) return;

    const start = Math.min(state.chunkIndex || 0, chunks.length - 1);
    state.playing = true;
    saveState();
    speakChunk(start);
  }

  function pause() {
    if (!window.speechSynthesis || !isSpeaking) return;
    window.speechSynthesis.pause();
    isPaused = true;
    isSpeaking = false;
    if (state) state.playing = false;
    saveState();
    setStatus("Paused");
    render();
  }

  function resume() {
    if (!window.speechSynthesis) return;
    if (isPaused && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      isPaused = false;
      isSpeaking = true;
      if (state) state.playing = true;
      saveState();
      setStatus("Playing");
      render();
    } else {
      play();
    }
  }

  function stop() {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    currentUtter = null;
    isSpeaking = false;
    isPaused = false;
    if (state) {
      state.playing = false;
      state.chunkIndex = 0;
    }
    saveState();
    setStatus("Stopped");
    render();
  }

  function closePlayer() {
    stop();
    clearState();
    hideUI();
  }

  // ── Public API (called from read.html) ──
  window.ArcaneTTS = {
    /** Start listening to a module from the reader page */
    start({ title, course, text, rate, voiceIndex }) {
      if (!text || text.trim().length < 8) return;

      // Cancel anything currently speaking
      if (window.speechSynthesis) window.speechSynthesis.cancel();

      state = {
        title: title || "Module",
        course: course || "",
        text: text.trim(),
        rate: rate || 1,
        voiceIndex: voiceIndex != null ? voiceIndex : 0,
        chunkIndex: 0,
        playing: true,
      };
      chunks = splitIntoChunks(state.text);
      saveState();
      showUI();
      render();
      // small delay so voices are ready
      setTimeout(() => speakChunk(0), 200);
    },

    stop,
    pause,
    resume,
    isActive() {
      return !!(state && state.text);
    },
  };

  // ── UI ──
  function ensureUI() {
    if (document.getElementById("arcane-tts-player")) return;

    const css = document.createElement("style");
    css.id = "arcane-tts-styles";
    css.textContent = `
      #arcane-tts-player {
        position: fixed; z-index: 99990;
        right: 20px; bottom: 20px;
        width: 320px; max-width: calc(100vw - 32px);
        background: #141218;
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 16px;
        box-shadow: 0 12px 40px rgba(0,0,0,0.55);
        font-family: 'Inter', system-ui, sans-serif;
        color: #fff;
        overflow: hidden;
        transition: width 0.2s, height 0.2s;
      }
      #arcane-tts-player.minimized {
        width: auto; min-width: 0;
      }
      #arcane-tts-player.minimized .tts-body { display: none; }
      #arcane-tts-player .tts-head {
        display: flex; align-items: center; gap: 10px;
        padding: 10px 12px; cursor: default;
        border-bottom: 1px solid rgba(255,255,255,0.06);
      }
      #arcane-tts-player.minimized .tts-head { border-bottom: none; }
      #arcane-tts-player .tts-dot {
        width: 8px; height: 8px; border-radius: 50%;
        background: #9B7BF7; flex-shrink: 0;
        box-shadow: 0 0 8px rgba(155,123,247,0.6);
      }
      #arcane-tts-player .tts-dot.idle { background: #9D97AE; box-shadow: none; }
      #arcane-tts-player .tts-title {
        flex: 1; min-width: 0;
        font-size: 13px; font-weight: 700;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      #arcane-tts-player .tts-course {
        font-size: 11px; color: #9D97AE; margin-left: 4px;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        max-width: 100px;
      }
      #arcane-tts-player .tts-toggle {
        width: 26px; height: 26px; border-radius: 50%;
        border: 1px solid rgba(255,255,255,0.12);
        background: #1A1724; color: #C9C4D6;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; font-size: 14px; line-height: 1; flex-shrink: 0;
      }
      #arcane-tts-player .tts-toggle:hover { color: #fff; border-color: rgba(255,255,255,0.25); }
      #arcane-tts-player .tts-body { padding: 14px 14px 12px; }
      #arcane-tts-player .tts-wave {
        display: flex; justify-content: center; gap: 3px;
        height: 18px; align-items: center; margin-bottom: 12px;
        opacity: 0.35;
      }
      #arcane-tts-player .tts-wave.active { opacity: 1; }
      #arcane-tts-player .tts-wave span {
        width: 3px; border-radius: 2px; background: #9B7BF7;
        animation: none; height: 6px;
      }
      #arcane-tts-player .tts-wave.active span {
        animation: tts-bar 0.8s ease-in-out infinite alternate;
      }
      #arcane-tts-player .tts-wave span:nth-child(1) { animation-delay: 0s; }
      #arcane-tts-player .tts-wave span:nth-child(2) { animation-delay: 0.1s; }
      #arcane-tts-player .tts-wave span:nth-child(3) { animation-delay: 0.2s; }
      #arcane-tts-player .tts-wave span:nth-child(4) { animation-delay: 0.15s; }
      #arcane-tts-player .tts-wave span:nth-child(5) { animation-delay: 0.05s; }
      @keyframes tts-bar {
        from { height: 5px; } to { height: 16px; }
      }
      #arcane-tts-player .tts-controls {
        display: flex; align-items: center; justify-content: center; gap: 10px;
        margin-bottom: 12px;
      }
      #arcane-tts-player .tts-btn {
        width: 42px; height: 42px; border-radius: 50%;
        border: 1px solid rgba(255,255,255,0.12);
        background: #1A1724; color: #fff;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; transition: all 0.15s;
      }
      #arcane-tts-player .tts-btn:hover { border-color: rgba(155,123,247,0.5); color: #C9B8FF; }
      #arcane-tts-player .tts-btn.primary {
        width: 48px; height: 48px;
        background: linear-gradient(135deg, rgba(155,123,247,0.45), rgba(155,123,247,0.2));
        border-color: rgba(155,123,247,0.55);
      }
      #arcane-tts-player .tts-btn svg { width: 16px; height: 16px; }
      #arcane-tts-player .tts-btn.primary svg { width: 18px; height: 18px; }
      #arcane-tts-player .tts-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        margin-bottom: 8px;
      }
      #arcane-tts-player .tts-select {
        height: 30px; padding: 0 8px; border-radius: 8px;
        background: #1A1724; border: 1px solid rgba(255,255,255,0.1);
        color: #C9C4D6; font-size: 11px; font-family: 'JetBrains Mono', monospace;
        cursor: pointer; max-width: 140px;
      }
      #arcane-tts-player .tts-select:focus { outline: none; border-color: rgba(155,123,247,0.45); }
      #arcane-tts-player .tts-status {
        text-align: center; font-size: 11px; color: #9D97AE;
        font-family: 'JetBrains Mono', monospace; letter-spacing: 0.02em;
        min-height: 16px;
      }
      #arcane-tts-player .tts-status.busy { color: #C9B8FF; }
      @media (max-width: 640px) {
        #arcane-tts-player { right: 12px; bottom: 12px; }
      }
    `;
    document.head.appendChild(css);

    const el = document.createElement("div");
    el.id = "arcane-tts-player";
    el.hidden = true;
    el.innerHTML = `
      <div class="tts-head">
        <div class="tts-dot idle" id="tts-dot"></div>
        <div class="tts-title" id="tts-float-title">Module</div>
        <div class="tts-course" id="tts-float-course"></div>
        <button class="tts-toggle" id="tts-min" title="Minimize">−</button>
        <button class="tts-toggle" id="tts-close" title="Close" style="margin-left:2px">×</button>
      </div>
      <div class="tts-body">
        <div class="tts-wave" id="tts-wave">
          <span></span><span></span><span></span><span></span><span></span>
        </div>
        <div class="tts-controls">
          <button class="tts-btn primary" id="tts-float-play" title="Play">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          </button>
          <button class="tts-btn" id="tts-float-pause" title="Pause">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>
          </button>
          <button class="tts-btn" id="tts-float-stop" title="Stop">
            <svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>
          </button>
        </div>
        <div class="tts-row">
          <select class="tts-select" id="tts-float-voice" title="Voice">
            <option value="0">UK Male (en-GB)</option>
            <option value="1">US English (en-US)</option>
          </select>
          <select class="tts-select" id="tts-float-rate" title="Speed">
            <option value="0.75">0.75×</option>
            <option value="1" selected>1×</option>
            <option value="1.25">1.25×</option>
            <option value="1.5">1.5×</option>
            <option value="1.75">1.75×</option>
          </select>
        </div>
        <div class="tts-status" id="tts-float-status">Ready</div>
      </div>
    `;
    document.body.appendChild(el);

    // Wire controls
    document.getElementById("tts-float-play").addEventListener("click", () => {
      if (isPaused) resume();
      else play();
    });
    document.getElementById("tts-float-pause").addEventListener("click", pause);
    document.getElementById("tts-float-stop").addEventListener("click", stop);
    document.getElementById("tts-close").addEventListener("click", closePlayer);
    document.getElementById("tts-min").addEventListener("click", () => {
      el.classList.toggle("minimized");
      document.getElementById("tts-min").textContent = el.classList.contains("minimized") ? "+" : "−";
    });

    document.getElementById("tts-float-voice").addEventListener("change", (e) => {
      if (!state) return;
      state.voiceIndex = parseInt(e.target.value, 10) || 0;
      saveState();
      // Continue from current chunk with new voice (doesn't jump to start of module)
      if (isSpeaking || isPaused) {
        const idx = state.chunkIndex || 0;
        speakChunk(idx);
      }
    });

    document.getElementById("tts-float-rate").addEventListener("change", (e) => {
      if (!state) return;
      state.rate = parseFloat(e.target.value) || 1;
      saveState();
      // Continue from current chunk with new speed (doesn't jump to start of module)
      if (isSpeaking || isPaused) {
        const idx = state.chunkIndex || 0;
        speakChunk(idx);
      }
    });
  }

  function updateVoiceSelect() {
    const sel = document.getElementById("tts-float-voice");
    if (!sel || !availableVoices.length) return;
    // Keep the two fixed labels; mapping is by index
  }

  function setStatus(msg) {
    const el = document.getElementById("tts-float-status");
    if (!el) return;
    el.textContent = msg || "";
    el.classList.toggle("busy", !!(msg && /playing/i.test(msg)));
  }

  function render() {
    ensureUI();
    const root = document.getElementById("arcane-tts-player");
    if (!root) return;

    if (!state || !state.text) {
      root.hidden = true;
      return;
    }
    root.hidden = false;

    document.getElementById("tts-float-title").textContent = state.title || "Module";
    document.getElementById("tts-float-course").textContent = state.course || "";

    const dot = document.getElementById("tts-dot");
    const wave = document.getElementById("tts-wave");
    if (isSpeaking) {
      dot.classList.remove("idle");
      wave.classList.add("active");
    } else {
      dot.classList.add("idle");
      wave.classList.remove("active");
    }

    const rateSel = document.getElementById("tts-float-rate");
    if (rateSel && state.rate) rateSel.value = String(state.rate);

    const voiceSel = document.getElementById("tts-float-voice");
    if (voiceSel && state.voiceIndex != null) voiceSel.value = String(state.voiceIndex);
  }

  function showUI() {
    ensureUI();
    render();
  }

  function hideUI() {
    const root = document.getElementById("arcane-tts-player");
    if (root) root.hidden = true;
  }

  // ── Survive page navigation ──
  // Save exact progress when the user leaves this page so the next page resumes
  function persistForNavigation() {
    if (!state || !state.text) return;
    // If we were mid-speech, keep playing=true and current chunkIndex
    if (isSpeaking || isPaused || state.playing) {
      state.playing = true;
      // chunkIndex already updated as chunks complete; if mid-chunk, stay on same chunk
      saveState();
    }
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (_) {}
  }
  window.addEventListener("pagehide", persistForNavigation);
  window.addEventListener("beforeunload", persistForNavigation);

  // ── Boot ──
  function boot() {
    ensureUI();
    if (window.speechSynthesis) {
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Restore player if a session exists
    if (state && state.text) {
      chunks = splitIntoChunks(state.text);
      // Clamp index in case content length changed
      if (state.chunkIndex == null || state.chunkIndex < 0) state.chunkIndex = 0;
      if (state.chunkIndex >= chunks.length) state.chunkIndex = Math.max(0, chunks.length - 1);
      showUI();
      render();
      // If it was playing when user navigated, auto-resume from saved chunk
      if (state.playing) {
        setStatus("Resuming…");
        setTimeout(() => {
          if (!state || !state.playing) return;
          if (window.speechSynthesis && window.speechSynthesis.speaking) return;
          speakChunk(state.chunkIndex || 0);
        }, 500);
      } else {
        setStatus(state.chunkIndex > 0 ? "Paused" : "Ready");
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
