/* =========================================================
   I.E.S. — kiosk exit hint
   Only runs when opened with ?kiosk=1 (the fullscreen
   launcher adds it). Keeps the way out discoverable without
   putting browser chrome back on screen.
   ========================================================= */

(function(){
  // ?kiosk=1 comes from the .command launcher;
  // __IES_KIOSK__ is injected by the native app wrapper.
  if (!/[?&]kiosk=1\b/.test(location.search) && !window.__IES_KIOSK__) return;

  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const quit = mac ? "⌘Q" : "Alt+F4";

  const hint = document.createElement("div");
  hint.className = "kiosk-hint";
  hint.innerHTML = `<b>${quit}</b> to exit`;
  document.body.appendChild(hint);

  let timer;
  function show(){
    hint.classList.add("on");
    clearTimeout(timer);
    timer = setTimeout(() => hint.classList.remove("on"), 2600);
  }

  /* visible on arrival, then again whenever someone reaches for the machine */
  show();
  ["mousemove", "keydown", "touchstart"].forEach(ev =>
    window.addEventListener(ev, show, { passive: true })
  );
})();
