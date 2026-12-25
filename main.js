/* =========================================================
   I.E.S. — runtime orchestration
   Infinite scroll · live ticker · counters · hero loop
   Built to run for a long time on an installation machine.
   ========================================================= */

(function(){
  "use strict";

  const feed = document.getElementById("feed");
  const sentinel = document.getElementById("sentinel");

  // ---------------------------------------------------------
  // 1. HERO — perpetual conversion loop animation (canvas)
  // ---------------------------------------------------------
  (function heroLoop(){
    const host = document.getElementById("loop-visual");
    if (!host) return;
    const cv = document.createElement("canvas");
    host.appendChild(cv);
    const ctx = cv.getContext("2d");
    let W, H, dpr;
    function resize(){
      dpr = Math.min(window.devicePixelRatio||1, 2);
      W = host.clientWidth; H = host.clientHeight;
      cv.width = W*dpr; cv.height = H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    resize(); window.addEventListener("resize", resize);

    // infinity/lemniscate path — perpetual particles orbit it
    const N = 42;
    const parts = Array.from({length:N}, (_,i)=>({ t: i/N, s: 0.15+Math.random()*0.5 }));
    const nodes = ["◇","✦","≋","⬢","☼","⚙"]; // energy forms
    function lemniscate(t, cx, cy, a){
      const k = t*Math.PI*2;
      const d = 1 + Math.sin(k)*Math.sin(k);
      return [ cx + a*Math.cos(k)/d, cy + a*Math.sin(k)*Math.cos(k)/d ];
    }
    let phase = 0;
    function draw(){
      ctx.clearRect(0,0,W,H);
      const cx=W/2, cy=H/2, a=Math.min(W,H)*0.34;
      // faint track
      ctx.beginPath();
      for (let t=0;t<=1.001;t+=0.01){ const [x,y]=lemniscate(t,cx,cy,a); t===0?ctx.moveTo(x,y):ctx.lineTo(x,y); }
      ctx.strokeStyle = "rgba(15,81,50,0.16)"; ctx.lineWidth = 1.5; ctx.stroke();
      // moving particles
      parts.forEach(p=>{
        p.t = (p.t + 0.0016*p.s + 0.0006) % 1;
        const [x,y]=lemniscate(p.t,cx,cy,a);
        const g = Math.abs(Math.sin(p.t*Math.PI*2));
        ctx.beginPath(); ctx.arc(x,y,2.2+2.2*g,0,Math.PI*2);
        ctx.fillStyle = `rgba(${15+ g*30},${81+g*30},${50+g*20},${0.5+0.5*g})`;
        ctx.fill();
      });
      // energy-form labels at the two lobes
      phase += 0.01;
      ctx.font = "600 11px Helvetica";
      ctx.fillStyle = "rgba(15,81,50,0.55)";
      ctx.textAlign="center";
      const lx = cx - a*0.62, rx = cx + a*0.62;
      ctx.fillText(nodes[Math.floor(phase)%nodes.length], lx, cy+4);
      ctx.fillText(nodes[(Math.floor(phase)+3)%nodes.length], rx, cy+4);
      requestAnimationFrame(draw);
    }
    draw();
  })();

  // ---------------------------------------------------------
  // 2. IN-PAGE NAV — tabs/headers scroll to landmark sections
  //    on the same page (no new pages / no regeneration).
  // ---------------------------------------------------------
  const NAV = ["Technology","Operations","Sustainability","Research","Newsroom",
               "Investor Relations","Careers","Contact",
               "Explore the Loop","Impact Report"];
  function slug(s){ return "sec-" + s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); }

  function goTo(topic){
    if (!topic) return;
    const target = document.getElementById(slug(topic));
    if (!target){ window.scrollTo({ top: 0, behavior: "smooth" }); return; }

    target.scrollIntoView({ behavior: "smooth", block: "start" });

    // The feed keeps generating sections while we travel, and a DOM change
    // mid-flight cancels a smooth scroll outright — which stranded the
    // reader back at the top. Check that we actually arrived, and snap if
    // the animation was killed on the way.
    let checks = 0, aborted = false;
    const giveUp = () => { aborted = true; };
    ["wheel","touchstart","keydown"].forEach(ev =>
      window.addEventListener(ev, giveUp, { once: true, passive: true }));

    const settle = setInterval(() => {
      if (aborted || Math.abs(target.getBoundingClientRect().top) < 100){
        clearInterval(settle);
      } else if (++checks >= 6){
        // "instant", not "auto" — "auto" defers to the stylesheet, which
        // says smooth, so the rescue would be cancelled the same way.
        target.scrollIntoView({ behavior: "instant", block: "start" });
        clearInterval(settle);
      }
    }, 180);

    setTimeout(() => ["wheel","touchstart","keydown"].forEach(ev =>
      window.removeEventListener(ev, giveUp)), 1400);
  }

  document.addEventListener("click", function(e){
    const routed = e.target.closest("[data-route]");
    if (routed){ e.preventDefault(); goTo(routed.getAttribute("data-route")); return; }
    const a = e.target.closest("a");
    if (a){
      const href = a.getAttribute("href");
      if (href === "#" || href === "" || href === null){
        e.preventDefault();
        goTo(a.textContent.trim());
      }
    }
  });

  // ---------------------------------------------------------
  // 3. CLOCK + status
  // ---------------------------------------------------------
  (function clock(){
    const el = document.getElementById("util-clock");
    const statuses = ["● SYSTEMS NOMINAL","● LOOP STABLE","● YIELD POSITIVE","● AUTONOMY ENGAGED","● ENTROPY CONTAINED"];
    const stEl = document.getElementById("util-status");
    let i=0;
    function tick(){
      const d = new Date();
      if (el) el.textContent = d.toISOString().slice(11,19)+" UTC";
    }
    tick(); setInterval(tick, 1000);
    setInterval(()=>{ if(stEl){ i=(i+1)%statuses.length; stEl.textContent = statuses[i]; } }, 5200);
    const y = document.getElementById("foot-year"); if(y) y.textContent = 2044 + (new Date().getSeconds()%6);
    // hero headline rerolls once for variety on load
    const hh = document.getElementById("hero-headline");
  })();

  // ---------------------------------------------------------
  // 4. LIVE COUNTERS in generated stat cards
  //    Any .stat-val that ends in a plain number keeps ticking up.
  // ---------------------------------------------------------
  const liveCounters = []; // {el, value, rate, suffix}
  function registerCounters(scope){
    scope.querySelectorAll(".stat-val").forEach(el=>{
      const txt = el.textContent.trim();
      // only animate the big abbreviated numbers (contain K/M/B/T)
      if (/^[\d.]+[KMBT]$/.test(txt)){
        const m = txt.match(/^([\d.]+)([KMBT])$/);
        const mult = {K:1e3,M:1e6,B:1e9,T:1e12}[m[2]];
        let val = parseFloat(m[1])*mult;
        liveCounters.push({ el, val, rate: val*0.0002 + Math.random()*50 });
      }
    });
  }
  setInterval(()=>{
    for (const c of liveCounters){
      // only update if roughly on-screen (cheap check)
      const r = c.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight+200) continue;
      c.val += c.rate * (0.6 + Math.random()*0.8);
      c.el.textContent = fmtBig(c.val);
    }
  }, 900);

  // ---------------------------------------------------------
  // 5. INFINITE SCROLL with reveal + memory-safe recycling
  // ---------------------------------------------------------
  const MAX_LIVE_SECTIONS = 60;   // cap DOM growth for long runs
  const liveSections = [];

  const revealObserver = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); revealObserver.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });

  function appendBatch(n){
    const frag = document.createDocumentFragment();
    const added = [];
    for (let i=0;i<n;i++){
      const s = GEN.nextSection();
      frag.appendChild(s);
      added.push(s);
    }
    feed.appendChild(frag);
    added.forEach(s=>{
      revealObserver.observe(s);
      registerCounters(s);
      liveSections.push(s);
    });
    recycle();
  }

  // Replace far-above sections with equal-height placeholders so the
  // DOM (and canvas/svg count) stays bounded without scroll jumps.
  function recycle(){
    while (liveSections.length > MAX_LIVE_SECTIONS){
      const old = liveSections.shift();
      const h = old.offsetHeight;
      const ph = document.createElement("div");
      ph.className = "recycled";
      ph.style.height = h + "px";
      old.replaceWith(ph);
    }
  }

  const loadObserver = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ appendBatch(3); } });
  }, { rootMargin: "1200px 0px 1200px 0px" });
  loadObserver.observe(sentinel);

  // seed landmark anchors (permanent — excluded from recycling) then feed
  function seedLandmarks(){
    const frag = document.createDocumentFragment();
    const els = [];
    NAV.forEach(topic=>{ const el = GEN.landmark(topic, slug(topic)); frag.appendChild(el); els.push(el); });
    feed.appendChild(frag);
    els.forEach(s=>{ revealObserver.observe(s); registerCounters(s); }); // not pushed to liveSections
  }
  seedLandmarks();

  // seed initial generated content
  appendBatch(4);

  // safety: if page is tall enough that sentinel never intersected, top up
  window.addEventListener("load", ()=>{
    let guard = 0;
    const t = setInterval(()=>{
      const r = sentinel.getBoundingClientRect();
      if (r.top < window.innerHeight + 1000 && guard < 4){ appendBatch(2); guard++; }
      else clearInterval(t);
    }, 300);
  });

})();
