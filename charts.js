/* =========================================================
   I.E.S. — lightweight SVG chart generators
   All charts return an SVG string. Data is fabricated.
   ========================================================= */

const CHARTS = (() => {
  const GREEN = "#0f5132", GREEN2 = "#2f7d55", GRAY = "#b9c2bd", GRID = "#e8ece9";
  const PALETTE = ["#0f5132","#2f7d55","#7d7d7d","#b8862b","#5aa17a","#c9d2cd"];

  function rnd(a,b){ return a + Math.random()*(b-a); }
  function series(n, base, vol, trend){
    let v = base, out = [];
    for (let i=0;i<n;i++){ v += (Math.random()-0.5)*vol + trend; out.push(Math.max(2, v)); }
    return out;
  }
  function path(pts){ return pts.map((p,i)=> (i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" "); }
  function scaleY(vals, h, pad){
    const mn = Math.min(...vals), mx = Math.max(...vals), r = (mx-mn)||1;
    return v => h - pad - ((v-mn)/r)*(h-pad*2);
  }

  // ---------- LINE / AREA ----------
  function line(opts={}){
    const w=opts.w||520, h=opts.h||220, pad=26;
    const n = opts.n||24;
    const data = opts.data || series(n, rnd(40,80), rnd(6,16), rnd(-0.4,1.2));
    const sy = scaleY(data, h, pad);
    const sx = i => pad + (i/(n-1))*(w-pad*2);
    const pts = data.map((v,i)=>[sx(i), sy(v)]);
    let grid = "";
    for (let g=0; g<=4; g++){ const y=pad+g*(h-pad*2)/4; grid += `<line x1="${pad}" y1="${y}" x2="${w-pad}" y2="${y}" stroke="${GRID}"/>`; }
    const area = path(pts)+` L ${pts[pts.length-1][0].toFixed(1)} ${h-pad} L ${pts[0][0].toFixed(1)} ${h-pad} Z`;
    return svg(w,h,`
      ${grid}
      <path d="${area}" fill="${GREEN}" opacity="0.08"/>
      <path d="${path(pts)}" fill="none" stroke="${GREEN}" stroke-width="2.4" stroke-linejoin="round"/>
      ${pts.filter((_,i)=>i%4===0).map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.6" fill="${GREEN}"/>`).join("")}
    `);
  }

  // ---------- MULTI-LINE ----------
  function multiline(opts={}){
    const w=opts.w||520, h=opts.h||220, pad=26, n=opts.n||24, k=opts.k||3;
    const all=[]; for(let s=0;s<k;s++) all.push(series(n, rnd(30,70), rnd(5,12), rnd(-0.5,1)));
    const flat = all.flat(); const sy = scaleY(flat,h,pad); const sx=i=>pad+(i/(n-1))*(w-pad*2);
    let grid="";
    for(let g=0;g<=4;g++){const y=pad+g*(h-pad*2)/4;grid+=`<line x1="${pad}" y1="${y}" x2="${w-pad}" y2="${y}" stroke="${GRID}"/>`;}
    const lines = all.map((d,si)=> `<path d="${path(d.map((v,i)=>[sx(i),sy(v)]))}" fill="none" stroke="${PALETTE[si%PALETTE.length]}" stroke-width="2.2"/>`).join("");
    return svg(w,h, grid+lines);
  }

  // ---------- BAR ----------
  function bar(opts={}){
    const w=opts.w||520, h=opts.h||220, pad=26, n=opts.n||12;
    const data = opts.data || series(n, rnd(30,70), rnd(10,24), 0).map(v=>Math.abs(v));
    const sy = scaleY([0,...data], h, pad); const bw=(w-pad*2)/n*0.62;
    let grid="";
    for(let g=0;g<=4;g++){const y=pad+g*(h-pad*2)/4;grid+=`<line x1="${pad}" y1="${y}" x2="${w-pad}" y2="${y}" stroke="${GRID}"/>`;}
    const bars = data.map((v,i)=>{
      const x = pad + (i+0.5)*(w-pad*2)/n - bw/2; const y=sy(v); const bh=(h-pad)-y;
      const c = i===data.length-1 ? GREEN : (i%2?GREEN2:GREEN);
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="1.5" fill="${c}" opacity="${0.55+0.4*(i/n)}"/>`;
    }).join("");
    return svg(w,h, grid+bars);
  }

  // ---------- STACKED AREA ----------
  function stacked(opts={}){
    const w=opts.w||520, h=opts.h||220, pad=26, n=opts.n||20, k=opts.k||3;
    const layers=[]; for(let s=0;s<k;s++) layers.push(series(n, rnd(15,30), rnd(3,7), rnd(0,0.6)).map(Math.abs));
    const totals = Array.from({length:n},(_,i)=>layers.reduce((a,l)=>a+l[i],0));
    const sy = scaleY([0,...totals],h,pad); const sx=i=>pad+(i/(n-1))*(w-pad*2);
    let cum = new Array(n).fill(0); let out="";
    layers.forEach((l,si)=>{
      const bottom = cum.map((c,i)=>[sx(i), sy(c)]);
      cum = cum.map((c,i)=>c+l[i]);
      const top = cum.map((c,i)=>[sx(i), sy(c)]);
      const d = path(top)+" "+bottom.reverse().map((p,i)=>`L ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ")+" Z";
      out += `<path d="${d}" fill="${PALETTE[si%PALETTE.length]}" opacity="0.85"/>`;
    });
    return svg(w,h,out);
  }

  // ---------- DONUT ----------
  function donut(opts={}){
    const w=opts.w||220, h=opts.h||220, cx=w/2, cy=h/2, R=Math.min(w,h)/2-16, r=R*0.58;
    const k=opts.k||4; let vals=[]; for(let i=0;i<k;i++) vals.push(rnd(10,40));
    const tot=vals.reduce((a,b)=>a+b,0); let ang=-Math.PI/2; let out="";
    vals.forEach((v,i)=>{
      const a2=ang+v/tot*Math.PI*2;
      const x1=cx+R*Math.cos(ang), y1=cy+R*Math.sin(ang);
      const x2=cx+R*Math.cos(a2), y2=cy+R*Math.sin(a2);
      const xi2=cx+r*Math.cos(a2), yi2=cy+r*Math.sin(a2);
      const xi1=cx+r*Math.cos(ang), yi1=cy+r*Math.sin(ang);
      const large = (a2-ang)>Math.PI?1:0;
      out += `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${R} ${R} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${xi2.toFixed(1)} ${yi2.toFixed(1)} A ${r} ${r} 0 ${large} 0 ${xi1.toFixed(1)} ${yi1.toFixed(1)} Z" fill="${PALETTE[i%PALETTE.length]}"/>`;
      ang=a2;
    });
    out += `<text x="${cx}" y="${cy-2}" text-anchor="middle" font-size="26" font-weight="700" fill="${GREEN}" font-family="Helvetica">${Math.round(rnd(88,99))}%</text>`;
    out += `<text x="${cx}" y="${cy+16}" text-anchor="middle" font-size="9" letter-spacing="1.5" fill="${GRAY}" font-family="Helvetica">RECAPTURED</text>`;
    return svg(w,h,out);
  }

  // ---------- RADIAL GAUGE ----------
  function gauge(opts={}){
    const w=opts.w||150, h=opts.h||150, cx=w/2, cy=h/2, R=w/2-14;
    const pct = opts.pct!=null?opts.pct:rnd(0.6,0.99);
    const a0=-Math.PI*0.75, a1=a0+pct*Math.PI*1.5;
    const arc=(from,to,col,sw)=>{
      const x1=cx+R*Math.cos(from),y1=cy+R*Math.sin(from),x2=cx+R*Math.cos(to),y2=cy+R*Math.sin(to);
      const large=(to-from)>Math.PI?1:0;
      return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${R} ${R} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
    };
    return svg(w,h,`
      ${arc(a0, a0+Math.PI*1.5, GRID, 9)}
      ${arc(a0, a1, GREEN, 9)}
      <text x="${cx}" y="${cy+4}" text-anchor="middle" font-size="24" font-weight="700" fill="${GREEN}" font-family="Helvetica">${Math.round(pct*100)}</text>
      <text x="${cx}" y="${cy+22}" text-anchor="middle" font-size="9" fill="${GRAY}" font-family="Helvetica">%</text>
    `);
  }

  // ---------- CANDLESTICK (commodity) ----------
  function candles(opts={}){
    const w=opts.w||520,h=opts.h||220,pad=26,n=opts.n||26;
    let price=rnd(40,80); const rows=[];
    for(let i=0;i<n;i++){ const o=price; const c=o+(Math.random()-0.48)*8; const hi=Math.max(o,c)+rnd(0,4); const lo=Math.min(o,c)-rnd(0,4); rows.push([o,hi,lo,c]); price=c; }
    const flat=rows.flatMap(r=>[r[1],r[2]]); const sy=scaleY(flat,h,pad); const cw=(w-pad*2)/n;
    let grid=""; for(let g=0;g<=4;g++){const y=pad+g*(h-pad*2)/4;grid+=`<line x1="${pad}" y1="${y}" x2="${w-pad}" y2="${y}" stroke="${GRID}"/>`;}
    const cs=rows.map((r,i)=>{
      const x=pad+(i+0.5)*cw; const up=r[3]>=r[0]; const col=up?GREEN:"#b23a2e";
      const yO=sy(r[0]),yC=sy(r[3]),yH=sy(r[1]),yL=sy(r[2]);
      return `<line x1="${x.toFixed(1)}" y1="${yH.toFixed(1)}" x2="${x.toFixed(1)}" y2="${yL.toFixed(1)}" stroke="${col}" stroke-width="1"/>`+
             `<rect x="${(x-cw*0.3).toFixed(1)}" y="${Math.min(yO,yC).toFixed(1)}" width="${(cw*0.6).toFixed(1)}" height="${(Math.abs(yC-yO)||1).toFixed(1)}" fill="${col}"/>`;
    }).join("");
    return svg(w,h,grid+cs);
  }

  function svg(w,h,inner){
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto">${inner}</svg>`;
  }

  const kinds = ["line","bar","multiline","stacked","candles"];
  function random(opts){ return CHARTS[pick(kinds)](opts); }

  return { line, multiline, bar, stacked, donut, gauge, candles, random, PALETTE };
})();
