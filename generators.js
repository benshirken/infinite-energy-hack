/* =========================================================
   I.E.S. — section generators
   Each generator returns inner HTML for one <section>.
   The feed stitches these together forever.
   ========================================================= */

const GEN = (() => {

  let sectionCounter = 0;
  const idx = () => String(++sectionCounter).padStart(3, "0");

  function head(title, kicker, lead){
    const k = kicker || DATA.kicker();
    return `<div class="section-head">
      <div>
        <div class="kicker"><span class="label" data-route="${k}">${k}</span></div>
        <h2><span class="h2link" data-route="${k}">${title}</span></h2>
        ${lead ? `<p class="section-lead">${lead}</p>` : ""}
      </div>
      <span class="section-index">§ ${idx()}</span>
    </div>`;
  }

  // ---- real imagery (synthesized locally, keyword-themed, no network) ----
  const IMG_WORDS = ["factory","warehouse","industrial","oil,refinery","solar,panel","wind,turbine",
    "power,plant","pipeline","machinery","forest","mountains,landscape","server,room","robot,industrial",
    "mining","steel,mill","oil,rig","electrical,grid","smokestack","turbine","hydro,dam","solar,farm",
    "laboratory","data,center","excavator","storage,tank","transmission,tower","refinery,night","drone"];
  let imgLock = 4100;
  function imageUrl(keywords, w, h){
    const lock = ++imgLock;
    // offline by design: synthesized locally, never fetched (see imagery.js)
    return IMAGERY.photo(keywords, w, h, lock);
  }
  function media(keywords, ratio, caption){
    const [w,h] = ratio==="ratio-tall" ? [600,800] : ratio==="ratio-4x3" ? [800,600] : [960,540];
    return `<div class="media ${ratio||'ratio-wide'}">
      <img src="${imageUrl(keywords,w,h)}" loading="lazy" alt="${keywords.replace(/,/g,' ')}"
           onerror="this.classList.add('img-failed')" />
      ${caption ? `<div class="media-cap">${caption}</div>` : ""}
    </div>`;
  }
  const imgWord = () => pick(IMG_WORDS);

  function chartCard(){
    const [t, sub] = DATA.chartTitle();
    return `<div class="chart-card">
      <div class="chart-title">${t}</div>
      <div class="chart-sub">${sub}</div>
      ${CHARTS.random()}
    </div>`;
  }

  // ---- STAT GRID ----
  function statGrid(){
    const labels = ["Megajoules Converted","Conversion Efficiency","Autonomous Uptime","Feedstock Recaptured",
      "Net Entropy Δ","Grid Interchange","Carbon Reconciled","Perpetual Yield","Active Loops","Photon Density"];
    const cells = Array.from({length:4}, () => {
      const up = Math.random() > 0.28;
      const val = Math.random()<0.5 ? fmtBig(rint(1e6, 9e11)) : rfloat(72, 99.98, 2)+"%";
      return `<div class="stat">
        <div class="stat-val">${val}</div>
        <div class="stat-lab">${pick(labels)}</div>
        <div class="stat-delta ${up?'up':'dn'}">${up?'▲':'▼'} ${rfloat(0.2,18,1)}% vs. prior cycle</div>
      </div>`;
    }).join("");
    return head(DATA.headline(), "Performance", DATA.lead())
      + `<div class="grid g4">${cells}</div>`;
  }

  // ---- CHART SPLIT ----
  function chartSplit(){
    return head(DATA.headline(), "Conversion Science", DATA.lead())
      + `<div class="split split-1-2">
          <div class="prose"><p>${DATA.paragraph(3,5)}</p><p>${DATA.paragraph(2,3)}</p></div>
          ${chartCard()}
        </div>`;
  }

  // ---- CHART TRIO ----
  function chartTrio(){
    return head(DATA.headline(), "Analytics")
      + `<div class="grid g3">${chartCard()}${chartCard()}${chartCard()}</div>`;
  }

  // ---- FLOW / PROCESS DIAGRAM ----
  function flow(){
    const n = rint(4,6);
    const stages = [];
    const used = new Set();
    while (stages.length < n){ const s = pick(DATA.flowStages); if(!used.has(s[1])||used.size>=DATA.flowStages.length){ used.add(s[1]); stages.push(s);} }
    let nodes = "";
    stages.forEach((s,i)=>{
      nodes += `<div class="flow-node"><div class="fn-icon">${s[0]}</div><div class="fn-label">${s[1]}</div><div class="fn-meta">${s[2]}</div></div>`;
      if (i < stages.length-1) nodes += `<div class="flow-arrow">→</div>`;
    });
    // close the loop back to start
    nodes += `<div class="flow-arrow">↺</div>`;
    return head("The conversion loop, illustrated.", "Process", "Every output re-enters as an input. The cycle has no terminal state.")
      + `<div class="flow">${nodes}</div>`
      + `<p class="figure-caption">Fig. ${rint(1,9)}.${rint(1,9)} — Closed-loop conversion architecture. Directionality shown is illustrative; the loop is agnostic to it.</p>`;
  }

  // ---- QUOTE ----
  function quote(){
    const [name, title] = DATA.quotePerson();
    return `<div class="quote">
        <blockquote>“${DATA.quote()}”</blockquote>
        <div class="quote-by"><b>${name}</b> &nbsp;<span>${title}, I.E.S.</span></div>
      </div>`;
  }

  // ---- CAPABILITY CARDS ----
  function capabilities(){
    const n = rint(3,3);
    let cards = "";
    for (let i=0;i<n;i++){ const [t,body]=DATA.capability(); cards += `<div class="card"><span class="card-tag">Capability</span><h3>${t}</h3><p>${body}</p></div>`; }
    return head(DATA.headline(), "Capabilities", DATA.lead()) + `<div class="grid g3">${cards}</div>`;
  }

  // ---- NEWS / PRESS FEED ----
  function news(){
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    let items = "";
    for (let i=0;i<rint(4,6);i++){
      const d = `${pick(months)} ${rint(1,28)}, 20${rint(44,49)}`;
      items += `<div class="news-item">
        <span class="news-date">${d}</span>
        <a class="news-title" data-route="Newsroom">${DATA.cap(DATA.news())}</a>
        <span class="news-cat">${pick(DATA.newsCats)}</span>
      </div>`;
    }
    return head("Newsroom", "Newsroom", "Continuous disclosures from across the loop.") + `<div>${items}</div>`;
  }

  // ---- DATA TABLE ----
  function table(){
    const cols = ["Division","Feedstock","Throughput (MJ)","Efficiency","Recapture","Δ Cycle"];
    let rows = "";
    for (let i=0;i<rint(6,9);i++){
      const up = Math.random()>0.35;
      rows += `<tr>
        <td>${pick(DATA.divisions)}</td>
        <td>${DATA.cap(pick(DATA.substrate))}</td>
        <td class="num">${fmtNum(rint(120000, 99000000))}</td>
        <td class="num">${rfloat(74,99.9,1)}%</td>
        <td class="num">${rfloat(80,100,1)}%</td>
        <td class="num ${up?'pos':'neg'}">${up?'+':'−'}${rfloat(0.1,12,1)}%</td>
      </tr>`;
    }
    return head("Operational ledger", "Disclosure", "Consolidated conversion figures across all active divisions, normalized to the loop and rounded in our favor.")
      + `<div class="chart-card" style="padding:8px 4px"><table class="datatable"><thead><tr>${cols.map((c,i)=>`<th class="${i>1?'num':''}">${c}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  // ---- METRIC BARS ----
  function bars(){
    const labels = ["Propane → Photon","Crude → Current","Wind → Work","Solar → Storage","Heat → Hydrogen","Motion → Megajoule","Carbon → Capital"];
    const used=[]; let rows="";
    for (let i=0;i<rint(4,6);i++){
      let l; do { l=pick(labels); } while(used.includes(l)); used.push(l);
      const p = rint(46,99);
      rows += `<div class="bar-row"><div class="bar-top"><span>${l}</span><b>${p}.${rint(0,9)}%</b></div><div class="bar-track"><div class="bar-fill" style="width:${p}%"></div></div></div>`;
    }
    return head("Conversion pathways", "Efficiency", DATA.lead())
      + `<div class="split"><div class="bars">${rows}</div><div class="prose"><p>${DATA.paragraph(3,4)}</p></div></div>`;
  }

  // ---- GAUGES ROW ----
  function gauges(){
    const labs = ["Loop Integrity","Autonomy Index","Thermo Margin","Yield Confidence","Grid Sync","Recapture"];
    const used=[]; let cells="";
    for (let i=0;i<4;i++){
      let l; do{l=pick(labs);}while(used.includes(l)); used.push(l);
      cells += `<div class="gauge">${CHARTS.gauge({pct: 0.6+Math.random()*0.39})}<div class="g-lab">${l}</div></div>`;
    }
    return head("System health, in real time.", "Telemetry", "All gauges are self-reported by the autonomous fleet.")
      + `<div class="gauges">${cells}</div>`;
  }

  // ---- DONUT + LEGEND ----
  function donutSplit(){
    const parts = ["Propane","Photovoltaic","Crude","Wind","Kinetic","Hydrogen"];
    const used=[]; let legend="";
    for (let i=0;i<4;i++){ let p; do{p=pick(parts);}while(used.includes(p)); used.push(p);
      legend += `<span><i style="background:${CHARTS.PALETTE[i]}"></i>${p} · ${rint(8,42)}%</span>`; }
    return head(DATA.headline(), "Feedstock Blend", DATA.lead())
      + `<div class="split"><div class="chart-card"><div class="chart-title">Feedstock Blend Ratio</div><div class="chart-sub">By source · % of loop</div>${CHARTS.donut()}<div class="chart-legend">${legend}</div></div><div class="prose"><p>${DATA.paragraph(3,5)}</p><p>${DATA.paragraph(2,3)}</p></div></div>`;
  }

  // ---- BANNER / CTA ----
  function banner(){
    return `<div class="banner">
      <div><h3>${DATA.headline()}</h3><p>${DATA.lead()}</p></div>
      <a class="btn btn-primary">${pick(["Request the Whitepaper","Join the Loop","Partner With Us","See the Data"])} →</a>
    </div>`;
  }

  // ---- CERTS / BADGES ----
  function certs(){
    let b = "";
    const used=[];
    for (let i=0;i<rint(4,6);i++){ let c; do{c=pick(DATA.certs);}while(used.includes(c[1])); used.push(c[1]);
      b += `<div class="badge"><div class="b-ring">${c[0]}</div><div class="b-txt"><b>${c[1]}</b><span>Verified · Cycle ${rint(2044,2049)}</span></div></div>`; }
    return head("Certifications & assurances", "Governance", "Verified against international standards for energy management, safety, and operational continuity.")
      + `<div class="badges">${b}</div>`;
  }

  // ---- WHITEPAPER / LONG PROSE ----
  function whitepaper(){
    return head(DATA.headline(), "Whitepaper", DATA.lead())
      + `<div class="grid g2">
          <div class="prose"><p>${DATA.paragraph(4,6)}</p><p>${DATA.paragraph(3,4)}</p></div>
          <div class="prose"><p>${DATA.paragraph(3,5)}</p><p>${DATA.paragraph(4,5)}</p>
            <div class="tagrow" style="margin-top:20px">${Array.from({length:rint(4,7)},()=>`<span class="tag">${DATA.cap(pick(DATA.buzz))}</span>`).join("")}</div>
          </div>
        </div>
        <p class="disclaimer">${DATA.paragraph(2,3)} This document contains forward-looking statements regarding projected yield, conversion efficiency, and system continuity. Past performance of the loop is indicative of future performance of the loop. Actual results may vary; the loop, by design, does not. I.E.S. undertakes no obligation to update any forward-looking statement, or to disclose the original source of any energy referenced herein, except as required by applicable regulation.</p>`;
  }

  // ---- IMAGE FEATURE (photo + prose) ----
  function imageFeature(){
    const flip = Math.random() > 0.5;
    const kw = imgWord();
    const cap = `${DATA.cap(pick(DATA.divisions))} · Facility ${rint(1,48)}`;
    return head(DATA.headline(), null, DATA.lead())
      + `<div class="image-feature ${flip?'flip':''}">
          ${media(kw, "ratio-4x3", cap)}
          <div class="prose"><p>${DATA.paragraph(3,5)}</p><p>${DATA.paragraph(2,3)}</p></div>
        </div>`;
  }

  // ---- IMAGE TRIO (three themed photos) ----
  function imageTrio(){
    const used = new Set(); const cells = [];
    const caps = ["Extraction","Conversion","Storage","Distribution","Reclamation","Autonomy"];
    while (cells.length < 3){ const kw = imgWord(); if(used.has(kw)) continue; used.add(kw);
      cells.push(media(kw, "ratio-4x3", `${pick(caps)} · ${DATA.cap(pick(DATA.substrate)).slice(0,22)}`)); }
    return head(DATA.headline(), "Field Operations", DATA.lead())
      + `<div class="media-grid">${cells.join("")}</div>`;
  }

  // ---- IMAGE BANNER (full-bleed photo, overlaid headline) ----
  function imageBanner(){
    const kw = pick(["power,plant","refinery,night","solar,farm","wind,turbine","industrial","data,center","hydro,dam","factory"]);
    return `<div class="image-banner">
        <img src="${imageUrl(kw, 1600, 700)}" loading="lazy" alt="${kw.replace(/,/g,' ')}" onerror="this.classList.add('img-failed')" />
        <div class="ib-scrim"></div>
        <div class="ib-copy">
          <span class="label">${DATA.kicker()}</span>
          <h2>${DATA.headline()}</h2>
          <p>${DATA.lead()}</p>
        </div>
      </div>`;
  }

  // ---- BIG STAT (full-width hero number) ----
  function bigStat(){
    const val = Math.random()<0.5 ? fmtBig(rint(1e9, 9e12)) : rfloat(90,99.99,2)+"%";
    const cap = pick(["megajoules converted, this second","of global demand met by the loop",
      "autonomous uptime, trailing year","of all energy returned to origin","conversion efficiency, blended",
      "of inputs recaptured and reissued","active conversion loops worldwide","seconds since last measurable loss"]);
    return `<div class="bigstat">
      <div class="bigstat-num">${val}</div>
      <div class="bigstat-cap">${DATA.cap(cap)}</div>
      <p class="bigstat-sub">${DATA.paragraph(2,2)}</p>
    </div>`;
  }

  // ---- TIMELINE ----
  function timeline(){
    let y = rint(2029, 2035); let items = "";
    for (let i=0;i<rint(4,6);i++){ y += rint(1,3);
      items += `<div class="tl-item"><div class="tl-year">${y}</div><div class="tl-body"><b>${DATA.cap(DATA.news())}</b><p>${DATA.sentence()}</p></div></div>`; }
    return head("Our trajectory", "Milestones", "A brief history of the loop — and its immediate future.")
      + `<div class="timeline">${items}</div>`;
  }

  // ---- GLOBAL SITES ----
  function sites(){
    const used=new Set(); let rows="";
    for (let i=0;i<rint(6,10);i++){ let f=pick(DATA.facilities); if(used.has(f))continue; used.add(f);
      const st=pick(["ONLINE","CONVERTING","NOMINAL","SURPLUS","SYNCING","RECAPTURING"]);
      rows += `<div class="site"><span class="site-dot"></span>
        <div class="site-name">${f}<span>${pick(DATA.facilityTypes)}</span></div>
        <div class="site-coord">${rfloat(-64,71,4)}°, ${rfloat(-179,179,4)}°</div>
        <div class="site-status s-${st.toLowerCase()}">${st}</div>
        <div class="site-out">${fmtBig(rint(1e5,9e8))} MJ/h</div></div>`; }
    return head("Global operations", "Network", "Every node is both a source and a sink. Directionality is assigned dynamically.")
      + `<div class="sites">${rows}</div>`;
  }

  // ---- AGENTIC / AUTONOMY ----
  function agentic(){
    const cells = Array.from({length:4}, ()=>`<div class="stat"><div class="stat-val">${rfloat(94,99.99,2)}%</div><div class="stat-lab">${pick(["Agent Consensus","Fleet Autonomy","Self-Heal Rate","Policy Alignment","Inference Uptime","Reflex Latency"])}</div></div>`).join("");
    return head(DATA.agenticHeadline(), "Autonomy", DATA.agenticLead())
      + `<div class="split split-1-2">
          <div class="prose"><p>${DATA.agenticPara()}</p></div>
          <div class="grid g2" style="gap:16px">${cells}</div>
        </div>`;
  }

  // ---- COMPARISON (legacy vs loop) ----
  function comparison(){
    const dims=["Source dependency","Marginal cost","Downtime","Entropy exposure","Carbon posture","Scalability","Termination risk","Operator headcount"];
    const bad=["High","Linear","Frequent","Unbounded","Legacy","Capped","Present","Thousands"];
    const good=["None","Zero","∞ uptime","Contained","Reconciled","Planet-scale","Not applicable","Zero"];
    const used=new Set(); let rows="";
    for (let i=0;i<rint(5,7);i++){ let d; do{d=rint(0,dims.length-1);}while(used.has(d)); used.add(d);
      rows += `<tr><td>${dims[d]}</td><td class="neg">${bad[d]}</td><td class="pos">${good[d]}</td></tr>`; }
    return head("The loop vs. the grid you know", "Comparison", "A side-by-side of legacy energy and continuous conversion.")
      + `<div class="chart-card" style="padding:8px 4px"><table class="datatable"><thead><tr><th>Dimension</th><th>Legacy Grid</th><th>I.E.S. Loop</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  // ---- KPI STRIP (dark, full-bleed) ----
  function kpiStrip(){
    const cells = Array.from({length:4}, ()=>`<div class="kpi"><div class="kpi-num">${Math.random()<0.5?fmtBig(rint(1e6,9e11)):rfloat(90,99.9,1)+'%'}</div><div class="kpi-lab">${pick(["MJ Converted","Uptime","Recapture","Active Loops","Nodes Online","Net Surplus","Autonomy"])}</div></div>`).join("");
    return `<div class="kpi-strip">
      <div class="kpi-strip-head"><span class="label">Live Metrics</span><h2>${DATA.headline()}</h2></div>
      <div class="kpi-grid">${cells}</div>
    </div>`;
  }

  // ---- LEADERSHIP ----
  function leadership(){
    const used=new Set(); let cards="";
    for (let i=0;i<rint(3,4);i++){ let p=pick(DATA.people); if(used.has(p[0]))continue; used.add(p[0]);
      const initials = p[0].replace(/^Dr\.?\s*/,'').split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase();
      cards += `<div class="exec"><div class="exec-av">${initials}</div><div class="exec-name">${p[0]}</div><div class="exec-title">${p[1]}</div><p>${DATA.sentence()}</p></div>`; }
    return head("Leadership", "Governance", "The stewards of the continuous middle.")
      + `<div class="grid g3 execs">${cards}</div>`;
  }

  // ---- FAQ ----
  function faq(){
    const used=new Set(); let items="";
    for (let i=0;i<rint(3,5);i++){ let q; do{q=DATA.faqQ();}while(used.has(q)&&used.size<DATA.faqQs.length); used.add(q);
      items += `<details class="faq-item"${i===0?' open':''}><summary>${q}</summary><p>${DATA.paragraph(2,3)}</p></details>`; }
    return head("Frequently reconciled questions", "Disclosure", "")
      + `<div class="faq">${items}</div>`;
  }

  // ---- GLOSSARY ----
  function glossary(){
    const used=new Set(); let items="";
    for (let i=0;i<rint(4,6);i++){ let t=DATA.cap(pick(DATA.substrate)); if(used.has(t))continue; used.add(t);
      items += `<div class="gloss"><dt>${t}</dt><dd>${DATA.sentence()}</dd></div>`; }
    return head("Glossary of the loop", "Reference", "")
      + `<dl class="glossary">${items}</dl>`;
  }

  // ---- SPEC SHEET ----
  function specSheet(){
    const unit = `IES-${pick(["CX","PV","TQ","HX","AX","RN"])}-${rint(100,990)}`;
    const specs = [["Rated throughput", fmtBig(rint(1e5,9e7))+" MJ/h"],["Conversion efficiency", rfloat(94,99.9,2)+"%"],
      ["Input agnosticism","Total"],["Primary feedstock", DATA.cap(pick(DATA.substrate))],["Autonomy class", pick(["L4","L5","L5+"])],
      ["Entropy budget","Self-balancing"],["Footprint", rint(2,40)+" ha"],["Termination","Not supported"]];
    let rows = specs.map(s=>`<tr><td>${s[0]}</td><td class="num">${s[1]}</td></tr>`).join("");
    return head(`Specification — ${unit}`, "Spec Sheet", "Representative configuration. Every unit is a loop unto itself.")
      + `<div class="split"><div class="chart-card" style="padding:8px 4px"><table class="datatable"><tbody>${rows}</tbody></table></div>${media(imgWord(),"ratio-4x3",unit)}</div>`;
  }

  // ---- PATENTS ----
  function patents(){
    let rows="";
    for (let i=0;i<rint(4,6);i++){ const no=`US ${rint(11,19)},${rint(100,999)},${rint(100,999)} B2`;
      rows += `<div class="patent"><div class="pat-no">${no}</div><div class="pat-title">${DATA.cap(DATA.headline()).replace(/\.$/,'')}</div><div class="pat-status">${pick(["GRANTED","PENDING","FILED","LICENSED"])}</div></div>`; }
    return head("Intellectual property", "Patents", "Selected filings covering closed-loop conversion methods.")
      + `<div class="patents">${rows}</div>`;
  }

  // ---- ROADMAP ----
  function roadmap(){
    const phases=["Now","Next","Horizon","Perpetual"]; let cols="";
    phases.forEach(ph=>{ cols += `<div class="road-col"><div class="road-ph">${ph}</div>${Array.from({length:rint(2,3)},()=>`<div class="road-card">${DATA.cap(DATA.sentence())}</div>`).join("")}</div>`; });
    return head("Roadmap", "Strategy", "From present operations to perpetual return.")
      + `<div class="roadmap">${cols}</div>`;
  }

  // registry: {fn, fam} — fam drives aesthetic variation (no two same-family in a row)
  const registry = [
    {fn:statGrid, fam:"stat"}, {fn:statGrid, fam:"stat"},
    {fn:bigStat, fam:"bigstat"}, {fn:bigStat, fam:"bigstat"},
    {fn:chartSplit, fam:"chart"}, {fn:chartTrio, fam:"chart"},
    {fn:gauges, fam:"chart"}, {fn:donutSplit, fam:"chart"},
    {fn:flow, fam:"flow"},
    {fn:quote, fam:"quote"},
    {fn:capabilities, fam:"cards"}, {fn:leadership, fam:"cards"},
    {fn:news, fam:"list"}, {fn:sites, fam:"list"}, {fn:glossary, fam:"list"}, {fn:patents, fam:"list"},
    {fn:table, fam:"table"}, {fn:comparison, fam:"table"}, {fn:specSheet, fam:"table"},
    {fn:bars, fam:"bars"},
    {fn:banner, fam:"banner"},
    {fn:certs, fam:"badges"},
    {fn:whitepaper, fam:"text"}, {fn:agentic, fam:"text"},
    {fn:imageFeature, fam:"image"}, {fn:imageFeature, fam:"image"},
    {fn:imageTrio, fam:"image"}, {fn:imageBanner, fam:"image"},
    {fn:timeline, fam:"timeline"}, {fn:roadmap, fam:"timeline"},
    {fn:kpiStrip, fam:"dark"},
    {fn:faq, fam:"faq"}
  ];

  // avoid repeating the same fn OR the same visual family back-to-back
  let lastFam=null, lastFn=null;
  function build(fn){
    const el = document.createElement("section");
    el.className = "section";
    el.innerHTML = `<div class="wrap">${fn()}</div>`;
    return el;
  }
  function nextSection(){
    let e, tries=0;
    do { e = pick(registry); tries++; } while (tries<14 && (e.fam===lastFam || e.fn===lastFn));
    lastFam = e.fam; lastFn = e.fn;
    return build(e.fn);
  }

  // landmark sections for in-page nav anchors
  // Destination for the hero's "2047 Impact Report" button. Reads like
  // the opening spread of an annual report that reports nothing.
  function impactReport(){
    const year = 2047;
    let badges = "";
    const used = [];
    for (let i = 0; i < 4; i++){
      let c; do { c = pick(DATA.certs); } while (used.includes(c[1]));
      used.push(c[1]);
      badges += `<div class="badge"><div class="b-ring">${c[0]}</div>
        <div class="b-txt"><b>${c[1]}</b><span>Assured &middot; Cycle ${year}</span></div></div>`;
    }
    // each metric gets the kind of number its label actually implies
    const metrics = [
      ["Megajoules Returned",   () => fmtBig(rint(1e9, 9e12))],
      ["Conversion Efficiency", () => rfloat(94, 99.99, 2) + "%"],
      ["Autonomous Uptime",     () => rfloat(99, 99.999, 3) + "%"],
      ["Net Entropy \u0394",     () => "0.00"]
    ];
    const cells = metrics
      .map(([lab, gen]) => {
        const val = gen();
        return `<div class="stat">
          <div class="stat-val">${val}</div>
          <div class="stat-lab">${lab}</div>
          <div class="stat-delta up">${lab.indexOf("Entropy") >= 0
            ? "\u2014 unchanged, as designed"
            : "\u25B2 " + rfloat(0.2, 14, 1) + "% vs. prior cycle"}</div>
        </div>`;
      }).join("");

    return head(`The ${year} Impact Report.`, "Impact Report",
                "A full accounting of a year in the loop. Figures are assured, "
                + "continuous, and indistinguishable from the year before.")
      + `<div class="grid g4" style="margin-bottom:34px">${cells}</div>`
      + bigStat()
      + `<div class="badges" style="margin-top:34px">${badges}</div>`
      + `<p class="disclaimer">This report covers the period from the beginning of
         the loop to the end of the loop, and is therefore ongoing. Prepared in
         accordance with standards I.E.S. maintains a seat on. Past perpetuity is
         not a guarantee of future perpetuity. No energy was created in the
         production of this document, and none was destroyed.</p>`;
  }

  const landmarkGen = {
    "Technology": capabilities, "Operations": flow, "Sustainability": gauges,
    "Research": whitepaper, "Newsroom": news, "Investor Relations": statGrid,
    "Careers": leadership, "Contact": sites,
    "Explore the Loop": flow, "Impact Report": impactReport
  };
  function landmark(topic, id){
    const g = landmarkGen[topic] || chartSplit;
    const el = document.createElement("section");
    el.className = "section landmark";
    el.id = id;
    el.innerHTML = `<div class="wrap">${g()}</div>`;
    return el;
  }

  return { nextSection, landmark };
})();
