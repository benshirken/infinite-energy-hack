/* =========================================================
   I.E.S. — shared cross-page audio bar
   One acoustic track across the live site, the documentation, and
   the operational console. Rendered as an in-flow top bar (same spot
   on every page). Playback position + play state persist in
   sessionStorage so the track continues from where it left off when
   you move between pages in a tab.

   Scrubbing a far position needs an HTTP server that honours Range
   requests — use serve.py locally (python3 -m http.server does not).

   Usage:
     IEHAudioBar({
       mount:   "#selector" | element,     // required
       src:     "path/to/track.mp3",       // required unless `audio` given
       audio:   <HTMLAudioElement>,        // reuse an existing element (console)
       autoplay:"force" | "resume" | "manual",
       label:   "Operational acoustical footprint",
       onFirstPlay: fn                      // called once, on first successful play
     })
   ========================================================= */
(function () {
  "use strict";

  var KEY_T = "iehAudioTime";      // shared across all pages (same origin + tab)
  var KEY_P = "iehAudioPlaying";
  var styled = false;

  function injectStyle() {
    if (styled) return; styled = true;
    var mono = "'SFMono-Regular',Menlo,Consolas,monospace";
    var sans = "'Helvetica Neue',Helvetica,Arial,sans-serif";
    var css =
      ".iehbar{display:flex;align-items:center;gap:18px;width:100%}" +
      ".iehbar .ab-head{flex:none;white-space:nowrap;line-height:1.1}" +
      ".iehbar .ab-head .t1{display:block;font-family:" + sans + ";font-size:14px;font-weight:700;letter-spacing:.005em;color:#0f5132}" +
      ".iehbar .ab-head .t2{display:block;font-family:" + mono + ";font-size:7.5px;letter-spacing:.17em;text-transform:uppercase;color:#9aa29c;margin-top:3px}" +
      ".iehbar .ab-btn{width:28px;height:28px;flex:none;border-radius:50%;border:1px solid #0f5132;background:#0f5132;color:#fff;font-size:9px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s;padding:0;line-height:1}" +
      ".iehbar .ab-btn:hover{background:#14663d}" +
      ".iehbar .ab-wave{position:relative;flex:1;height:28px;display:flex;align-items:center;gap:1px;min-width:80px;cursor:pointer;touch-action:none}" +
      ".iehbar .ab-wave i{flex:1;background:#d2d8d4;border-radius:.5px;min-height:2px;pointer-events:none;transition:height .08s linear}" +
      ".iehbar .ab-wave i.lit{background:#2f7d55}" +
      ".iehbar .ab-time{flex:none;font-family:" + mono + ";font-size:10px;color:#9aa29c;letter-spacing:.04em;white-space:nowrap}" +
      /* clickable cue markers below the bar */
      ".ieh-cues{display:flex;flex-wrap:nowrap;align-items:center;gap:0;margin-top:10px;font-family:" + mono + ";font-size:9px;letter-spacing:.04em;overflow:hidden}" +
      ".ieh-cues .cues-label{color:#0f5132;font-weight:600;letter-spacing:.14em;text-transform:uppercase;margin-right:16px;white-space:nowrap;flex:none}" +
      ".ieh-cues .cue-track{flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between}" +
      ".ieh-cues .cue{display:inline-flex;align-items:center;gap:3px;background:none;border:0;padding:2px 2px;margin:0;cursor:pointer;font:inherit;letter-spacing:inherit;flex:none;white-space:nowrap}" +
      ".ieh-cues .cue .sym{color:#b4bcb6;font-size:9px;transition:color .12s}" +
      ".ieh-cues .cue .code{color:#7d857f;font-weight:600;transition:color .12s}" +
      ".ieh-cues .cue .t{color:#c0c6c1;font-size:7.5px;font-variant-numeric:tabular-nums;transition:color .12s}" +
      ".ieh-cues .cue:hover .sym,.ieh-cues .cue.on .sym{color:#2f7d55}" +
      ".ieh-cues .cue:hover .code,.ieh-cues .cue.on .code{color:#0f5132}" +
      ".ieh-cues .cue:hover .t,.ieh-cues .cue.on .t{color:#2f7d55}" +
      /* custom hover tooltip (native title is slow/unreliable) */
      ".ieh-tip{position:fixed;display:none;z-index:200;background:#0f5132;color:#fff;font-family:" + mono + ";font-size:8.5px;letter-spacing:.12em;text-transform:uppercase;padding:4px 8px;border-radius:2px;white-space:nowrap;pointer-events:none;box-shadow:0 4px 14px rgba(15,81,50,.28)}" +
      "@media (max-width:1180px){.ieh-cues{flex-wrap:wrap;overflow:visible}.ieh-cues .cue-track{flex-wrap:wrap;justify-content:flex-start;gap:4px 12px}}" +
      "@media (max-width:860px){.iehbar .ab-head .t2{display:none}}" +
      "@media (max-width:560px){.iehbar .ab-time{display:none}}";
    var s = document.createElement("style");
    s.textContent = css;
    document.head.appendChild(s);
  }

  function fmt(s) {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  window.IEHAudioBar = function (opts) {
    opts = opts || {};
    injectStyle();

    var mount = typeof opts.mount === "string" ? document.querySelector(opts.mount) : opts.mount;
    if (!mount) return null;

    var audio = opts.audio || new Audio(opts.src);
    if (!opts.audio) { audio.preload = "auto"; audio.loop = true; }

    /* ---------- UI (single in-flow row: label · play · wave · time) ---------- */
    var bar = document.createElement("div"); bar.className = "iehbar";
    var btn = document.createElement("button");
    btn.className = "ab-btn"; btn.type = "button"; btn.setAttribute("aria-label", "Play"); btn.textContent = "▶";
    var wave = document.createElement("div"); wave.className = "ab-wave"; wave.setAttribute("aria-hidden", "true");
    var tEl = document.createElement("span"); tEl.className = "ab-time"; tEl.textContent = "0:00 / 50:00";
    if (opts.label) {
      var head = document.createElement("div"); head.className = "ab-head";
      var t1 = document.createElement("span"); t1.className = "t1"; t1.textContent = opts.label;
      head.appendChild(t1);
      bar.appendChild(head);
    }
    bar.appendChild(btn); bar.appendChild(wave); bar.appendChild(tEl);
    mount.appendChild(bar);

    var BARS = 120, bars = [];           // many thin bars → finer, more reactive read
    for (var i = 0; i < BARS; i++) {
      var b = document.createElement("i");
      // an even envelope (barely-there arch) — all bars move together by volume
      var base = 0.74 + 0.08 * Math.sin(Math.PI * i / (BARS - 1));
      b.dataset.h = base.toFixed(3);
      b.style.height = (22 + base * 40) + "%";
      wave.appendChild(b); bars.push(b);
    }

    var dur = function () { return isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 3000; };

    /* ---------- score cues (clickable moments in the soundscape) ---------- */
    var cues = (opts.cues === true) ? IEHAudioBar.CUES : (Array.isArray(opts.cues) ? opts.cues : null);
    var cueEls = [];
    if (cues && cues.length) {
      // shared custom tooltip (native title is slow / sometimes doesn't show)
      var tip = document.createElement("div"); tip.className = "ieh-tip"; document.body.appendChild(tip);
      function showTip(el, text) {
        tip.textContent = text; tip.style.display = "block";
        var r = el.getBoundingClientRect(), tr = tip.getBoundingClientRect();
        var left = r.left + r.width / 2 - tr.width / 2;
        left = Math.max(6, Math.min(left, window.innerWidth - tr.width - 6));
        tip.style.left = left + "px";
        tip.style.top = (r.top - tr.height - 6) + "px";
      }
      function hideTip() { tip.style.display = "none"; }
      // clickable marker strip below the bar, led by the footprint label
      var key = document.createElement("div"); key.className = "ieh-cues";
      if (opts.sublabel) {
        var klab = document.createElement("span"); klab.className = "cues-label"; klab.textContent = opts.sublabel;
        key.appendChild(klab);
      }
      var track = document.createElement("div"); track.className = "cue-track";   // evenly-spaced timeline
      for (var c2 = 0; c2 < cues.length; c2++) {
        (function (cue) {
          var btnc = document.createElement("button");
          btnc.className = "cue"; btnc.type = "button";
          btnc.setAttribute("aria-label", (cue.code || "") + " " + (cue.name || ""));
          // symbol + 3-letter code + small timecode on the line; full code · name on hover
          btnc.innerHTML = (cue.sym ? '<span class="sym">' + cue.sym + '</span>' : '') +
                           '<span class="code">' + (cue.abbr || cue.code) + '</span>' +
                           '<span class="t">' + fmt(cue.t) + '</span>';
          var tipText = cue.name || cue.code || "";   // full description only
          btnc.addEventListener("mouseenter", function () { showTip(btnc, tipText); });
          btnc.addEventListener("mouseleave", hideTip);
          btnc.addEventListener("focus", function () { showTip(btnc, tipText); });
          btnc.addEventListener("blur", hideTip);
          btnc.addEventListener("click", function () {
            hideTip();
            if (isFinite(audio.duration) && audio.duration > 0) {
              audio.currentTime = Math.min(cue.t, audio.duration - 0.3);
            } else { audio.currentTime = cue.t; }
            if (audio.paused) doPlay().catch(function () {});
            paintLit();
          });
          track.appendChild(btnc); cueEls.push(btnc);
        })(cues[c2]);
      }
      key.appendChild(track);
      mount.appendChild(key);
      // optional (console): end the timeline where the waveform ends, not under
      // the time readout. Default is a full-width stretch (doc + live site).
      if (opts.cuesEndAtWave) {
        var alignTimelineEnd = function () {
          var kr = key.getBoundingClientRect(), wr = wave.getBoundingClientRect();
          if (wr.width) key.style.paddingRight = Math.max(0, Math.round(kr.right - wr.right)) + "px";
        };
        requestAnimationFrame(alignTimelineEnd);
        window.addEventListener("resize", alignTimelineEnd);
        window.addEventListener("load", alignTimelineEnd);
      }
    }
    function paintCues() {
      if (!cues) return;
      var ct = audio.currentTime, active = -1;
      for (var i = 0; i < cues.length; i++) if (ct + 0.25 >= cues[i].t) active = i;
      for (var j = 0; j < cueEls.length; j++) cueEls[j].classList.toggle("on", j === active);
    }

    /* ---------- real-time spectrum (WebAudio analyser) ---------- */
    var analyser = null, freqData = null, actx = null, analyserTried = false;
    function initAnalyser() {
      if (analyserTried) return; analyserTried = true;
      if (opts.audio) return;                 // a shared element (console) owns its own graph
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        actx = new AC();
        var srcNode = actx.createMediaElementSource(audio);
        analyser = actx.createAnalyser();
        analyser.fftSize = 256; analyser.smoothingTimeConstant = 0.78;
        srcNode.connect(analyser); analyser.connect(actx.destination);
        freqData = new Uint8Array(analyser.frequencyBinCount);
      } catch (e) { analyser = null; }
    }
    // the console exposes its own analyser so this bar can react there too
    function liveAnalyser() {
      if (analyser && freqData) return { an: analyser, fd: freqData };
      if (window.__iehAnalyser && window.__iehFreqData) return { an: window.__iehAnalyser, fd: window.__iehFreqData };
      return null;
    }

    function paintLit() {
      var lit = Math.round((audio.currentTime / dur()) * BARS);
      for (var i = 0; i < bars.length; i++) bars[i].classList.toggle("lit", i < lit);
      tEl.textContent = fmt(audio.currentTime) + " / " + fmt(dur());
      paintCues();
    }
    var raf = 0, ph = 0, lvlSmooth = 0;
    function animate() {
      var lit = Math.round((audio.currentTime / dur()) * BARS);
      var a = liveAnalyser();
      if (a) {
        if (actx && actx.state === "suspended") actx.resume();
        a.an.getByteFrequencyData(a.fd);
        // overall loudness (average of the lower/mid bins) → one even level
        var n = a.fd.length, m = Math.floor(n * 0.6), sum = 0;
        for (var q = 0; q < m; q++) sum += a.fd[q];
        var level = Math.min(1, Math.max(0, (sum / (m * 255) - 0.015) * 3.4));
        lvlSmooth += (level - lvlSmooth) * 0.35;            // a touch of extra smoothing
        for (var i = 0; i < bars.length; i++) {
          var env = parseFloat(bars[i].dataset.h);          // smooth even arch
          bars[i].style.height = (16 + env * (10 + lvlSmooth * 72)) + "%";
          bars[i].classList.toggle("lit", i < lit);
        }
      } else {
        ph += 0.03;                                         // gentle idle breath (no analyser yet)
        var breath = 0.5 + 0.5 * Math.sin(ph);
        for (var k = 0; k < bars.length; k++) {
          var e2 = parseFloat(bars[k].dataset.h);
          bars[k].style.height = (18 + e2 * (18 + breath * 14)) + "%";
          bars[k].classList.toggle("lit", k < lit);
        }
      }
      tEl.textContent = fmt(audio.currentTime) + " / " + fmt(dur());
      paintCues();
      raf = requestAnimationFrame(animate);
    }
    function stopAnim() {
      cancelAnimationFrame(raf); raf = 0;
      for (var i = 0; i < bars.length; i++) bars[i].style.height = (20 + parseFloat(bars[i].dataset.h) * 24) + "%";
      paintLit();
    }

    // 2-second ease-in ramp (used once, on the first play of the session)
    var fadeRaf = 0;
    function fadeIn(ms) {
      cancelAnimationFrame(fadeRaf);
      var start = null;
      audio.volume = 0;
      function step(now) {
        if (start === null) start = now;
        var t = Math.min(1, (now - start) / ms);
        audio.volume = t * t;               // ease-in
        if (t < 1 && !audio.paused) fadeRaf = requestAnimationFrame(step);
        else if (audio.paused) audio.volume = 1;   // restore if interrupted mid-fade
      }
      fadeRaf = requestAnimationFrame(step);
    }

    // fade in only on the very first play of the session (not on page-to-page nav)
    function hasFaded() { try { return sessionStorage.getItem("iehAudioFaded") === "1"; } catch (e) { return false; } }
    function markFaded() { try { sessionStorage.setItem("iehAudioFaded", "1"); } catch (e) {} }

    var firstPlayDone = false;
    function doPlay() {
      var willFade = !hasFaded();
      audio.volume = willFade ? 0 : 1;       // zero only when we're about to ramp (avoids a pop)
      return audio.play().then(function () {
        if (willFade) { fadeIn(2000); markFaded(); }
        if (!firstPlayDone) { firstPlayDone = true; if (opts.onFirstPlay) { try { opts.onFirstPlay(); } catch (e) {} } }
        initAnalyser();
      }).catch(function (err) {
        audio.volume = 1;                    // play blocked — leave volume usable for the next attempt
        throw err;
      });
    }

    btn.addEventListener("click", function () { audio.paused ? doPlay().catch(function () {}) : audio.pause(); });
    audio.addEventListener("play", function () { btn.textContent = "❚❚"; if (!raf) animate(); saveState(); });
    audio.addEventListener("pause", function () { btn.textContent = "▶"; stopAnim(); saveState(); });
    audio.addEventListener("loadedmetadata", paintLit);
    audio.addEventListener("timeupdate", function () { if (!raf) paintLit(); saveState(); });

    /* ---------- scrub (click + drag) ---------- */
    function seekFromX(clientX) {
      var r = wave.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      if (isFinite(audio.duration) && audio.duration > 0) audio.currentTime = p * audio.duration;
      paintLit(); saveState();
    }
    var dragging = false;
    wave.addEventListener("pointerdown", function (e) {
      dragging = true;
      if (wave.setPointerCapture) { try { wave.setPointerCapture(e.pointerId); } catch (x) {} }
      seekFromX(e.clientX);
    });
    wave.addEventListener("pointermove", function (e) { if (dragging) seekFromX(e.clientX); });
    wave.addEventListener("pointerup", function () { dragging = false; });
    wave.addEventListener("pointercancel", function () { dragging = false; });

    /* ---------- persistence ---------- */
    function saveState() {
      try {
        sessionStorage.setItem(KEY_T, String(audio.currentTime || 0));
        sessionStorage.setItem(KEY_P, audio.paused ? "0" : "1");
      } catch (e) {}
    }
    window.addEventListener("pagehide", saveState);
    window.addEventListener("beforeunload", saveState);

    /* ---------- startup: restore position FIRST, then apply autoplay ----------
       Deferring both to loadedmetadata means we seek to the saved spot before
       pressing play, so the track continues rather than restarting at 0. */
    function startup() {
      try {
        var t = parseFloat(sessionStorage.getItem(KEY_T));
        if (isFinite(t) && t > 0 && isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = Math.min(t, audio.duration - 0.3);
        }
      } catch (e) {}
      paintLit();

      var wasPlaying = false;
      try { wasPlaying = sessionStorage.getItem(KEY_P) === "1"; } catch (e) {}
      var policy = opts.autoplay || "manual";
      if (policy === "force" || (policy === "resume" && wasPlaying)) {
        doPlay().catch(function () {
          var evs = ["pointerdown", "keydown", "scroll", "touchstart"];
          var kick = function () { doPlay().then(cleanup).catch(function () {}); };
          var cleanup = function () { evs.forEach(function (ev) { window.removeEventListener(ev, kick); }); };
          evs.forEach(function (ev) { window.addEventListener(ev, kick, { passive: true }); });
        });
      }
    }
    paintCues();
    if (audio.readyState >= 1) startup();
    else audio.addEventListener("loadedmetadata", startup, { once: true });

    return { audio: audio, play: doPlay, el: bar };
  };

  // Default "score" — moments where distinct machinic operations occur in the
  // soundscape (times in seconds). Pass `cues: true` to render these.
  // PLC / PackML-style shorthand (code), full operating term on hover (name),
  // with a varied Greek accent (sym) for flavour.
  window.IEHAudioBar.CUES = [
    { t: 0,    sym: "Φ", abbr: "I01", name: "Initialize · Boot-Up" },
    { t: 437,  sym: "Δ", abbr: "S02", name: "Starting · Ramp-Up" },
    { t: 733,  sym: "λ", abbr: "M03", name: "Motor Inrush" },
    { t: 896,  sym: "τ", abbr: "R04", name: "Resonance · Critical Speed" },   // 14:56
    { t: 1002, sym: "Σ", abbr: "E05", name: "Excitation" },
    { t: 1205, sym: "Ψ", abbr: "F06", name: "Feed · Engagement" },
    { t: 1490, sym: "θ", abbr: "X07", name: "Execute · Steady-State" },
    { t: 1573, sym: "μ", abbr: "P08", name: "Cavitation · Purge" },
    { t: 1886, sym: "ρ", abbr: "N09", name: "Index · Transfer" },
    { t: 2082, sym: "ξ", abbr: "B10", name: "Backlash · Take-Up" },
    { t: 2514, sym: "ν", abbr: "D11", name: "Stopping · Ramp-Down" },
    { t: 2690, sym: "Ω", abbr: "C12", name: "End of Cycle" }
  ];
})();
