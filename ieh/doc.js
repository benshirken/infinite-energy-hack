/* =========================================================
   INFINITE ENERGY HACK — documentation runtime (dark)
   Lemniscate · nav/scrollspy · reveal · lightbox · top audio bar
   ========================================================= */
(function(){
  "use strict";

  /* ---------- 1. Hero lemniscate ---------- */
  (function heroLoop(){
    const host = document.getElementById("loop-visual");
    if (!host) return;
    const cv = document.createElement("canvas");
    host.appendChild(cv);
    const ctx = cv.getContext("2d");
    let W,H,dpr;
    function resize(){
      dpr = Math.min(window.devicePixelRatio||1, 2);
      W = host.clientWidth; H = host.clientHeight;
      cv.width = W*dpr; cv.height = H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    resize(); window.addEventListener("resize", resize);
    const N = 46;
    const parts = Array.from({length:N}, (_,i)=>({ t:i/N, s:0.15+Math.random()*0.5 }));
    const glyphs = ["◇","✦","≋","⬢","☼","⚙"];
    function lem(t,cx,cy,a){ const k=t*Math.PI*2, d=1+Math.sin(k)*Math.sin(k);
      return [cx+a*Math.cos(k)/d, cy+a*Math.sin(k)*Math.cos(k)/d]; }
    let phase=0;
    function draw(){
      ctx.clearRect(0,0,W,H);
      const cx=W/2, cy=H/2, a=Math.min(W,H)*0.34;
      ctx.beginPath();
      for(let t=0;t<=1.001;t+=0.01){ const [x,y]=lem(t,cx,cy,a); t===0?ctx.moveTo(x,y):ctx.lineTo(x,y); }
      ctx.strokeStyle="rgba(15,81,50,0.22)"; ctx.lineWidth=1.5; ctx.stroke();
      parts.forEach(p=>{
        p.t=(p.t+0.0016*p.s+0.0006)%1;
        const [x,y]=lem(p.t,cx,cy,a), g=Math.abs(Math.sin(p.t*Math.PI*2));
        ctx.beginPath(); ctx.arc(x,y,2.2+2.2*g,0,Math.PI*2);
        ctx.fillStyle=`rgba(${15+g*25},${81+g*45},${50+g*30},${0.5+0.5*g})`; ctx.fill();
      });
      phase+=0.01;
      ctx.font="600 11px Helvetica"; ctx.fillStyle="rgba(15,81,50,0.45)"; ctx.textAlign="center";
      ctx.fillText(glyphs[Math.floor(phase)%glyphs.length], cx-a*0.62, cy+4);
      ctx.fillText(glyphs[(Math.floor(phase)+3)%glyphs.length], cx+a*0.62, cy+4);
      requestAnimationFrame(draw);
    }
    draw();
  })();

  /* ---------- 2. Smooth-scroll nav + scrollspy ---------- */
  function scrollToSel(sel){
    const t=document.querySelector(sel); if(!t) return;
    const y=t.getBoundingClientRect().top+window.pageYOffset-92;
    window.scrollTo({ top:Math.max(0,y), behavior:"smooth" });
  }
  document.addEventListener("click", e=>{
    const g=e.target.closest("[data-goto]");
    if(g){ e.preventDefault(); scrollToSel(g.getAttribute("data-goto")); }
  });
  (function scrollspy(){
    const links=Array.from(document.querySelectorAll("#mainnav a[data-goto]"));
    const map=links.map(a=>({a,sec:document.querySelector(a.getAttribute("data-goto"))})).filter(x=>x.sec);
    if(!map.length) return;
    const obs=new IntersectionObserver(entries=>{
      entries.forEach(en=>{ if(en.isIntersecting){
        links.forEach(l=>l.classList.remove("active"));
        const hit=map.find(m=>m.sec===en.target); if(hit) hit.a.classList.add("active");
      }});
    }, { rootMargin:"-45% 0px -50% 0px" });
    map.forEach(m=>obs.observe(m.sec));
  })();

  /* ---------- 3. Reveal ---------- */
  (function reveal(){
    const obs=new IntersectionObserver(entries=>{
      entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add("in"); obs.unobserve(en.target); } });
    }, { rootMargin:"0px 0px -6% 0px" });
    document.querySelectorAll(".reveal").forEach(el=>obs.observe(el));
  })();

  /* ---------- 4. Lightbox ---------- */
  (function lightbox(){
    const lb=document.getElementById("lightbox"), lbImg=document.getElementById("lbImg");
    const close=()=>{ lb.classList.remove("open"); lbImg.src=""; };
    document.querySelectorAll(".plate .frame").forEach(frame=>{
      frame.addEventListener("click", ()=>{
        const img=frame.querySelector("img");
        lbImg.src=img.currentSrc||img.src; lbImg.alt=img.alt; lb.classList.add("open");
      });
    });
    lb.addEventListener("click", close);
    document.getElementById("lbClose").addEventListener("click", close);
    document.addEventListener("keydown", e=>{ if(e.key==="Escape") close(); });
  })();

  /* ---------- 5. Audio bar ---------- */
  /* The top audio bar is now the shared cross-page component (audiobar.js),
     initialized from index.html so playback carries over to the console. */

})();
