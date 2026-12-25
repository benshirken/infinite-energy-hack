/* =========================================================
   I.E.S. — synthetic photography
   The company generates its own disclosures. It generates
   its own documentation of them too.

   Produces keyword-themed duotone "photographs" as inline SVG
   data URIs. No network, no asset files, no API key.
   ========================================================= */

const IMAGERY = (() => {

  const INK  = "#1b2320";
  const GRN  = "#0f5132";
  const LITE = "#2f7d55";

  /* deterministic PRNG so a given slot always renders the same frame */
  function rng(seed){
    let s = (seed >>> 0) || 1;
    return function(){
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5;  s >>>= 0;
      return s / 4294967296;
    };
  }

  /* ---- scene routing: keyword -> composition ---- */
  const ROUTE = [
    [/solar/,                        "solar"],
    [/wind|turbine/,                 "turbines"],
    [/transmission|grid|electric/,   "pylons"],
    [/server|data,?centre|data,?center|laboratory/, "interior"],
    [/forest|mountain|hydro|dam/,    "ridge"],
    [/pipeline|storage|tank/,        "tanks"],
    [/rig|mining|excavator|drone/,   "rig"],
    [/warehouse|machinery|robot/,    "interior"],
    [/steel|power,?plant/,           "tanks"],
  ];
  function sceneFor(k){
    const key = String(k || "").toLowerCase();
    for (const [re, name] of ROUTE) if (re.test(key)) return name;
    return "stacks";                       // factory, refinery, smokestack, default
  }

  /* ---- shared frame pieces ---- */

  function sky(w, h, r){
    const warm = 0.04 + r() * 0.05;
    return `
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0"   stop-color="#f4f7f5"/>
          <stop offset="0.6" stop-color="#e9efeb"/>
          <stop offset="1"   stop-color="#dfe7e2"/>
        </linearGradient>
        <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${GRN}" stop-opacity="0"/>
          <stop offset="1" stop-color="${GRN}" stop-opacity="${warm.toFixed(3)}"/>
        </linearGradient>
        <radialGradient id="vig" cx="0.5" cy="0.45" r="0.78">
          <stop offset="0.55" stop-color="${INK}" stop-opacity="0"/>
          <stop offset="1"    stop-color="${INK}" stop-opacity="0.20"/>
        </radialGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#sky)"/>
      <rect width="${w}" height="${h}" fill="url(#haze)"/>`;
  }

  function sun(w, h, r){
    const cx = w * (0.18 + r() * 0.64), cy = h * (0.16 + r() * 0.2);
    const rad = Math.min(w, h) * (0.05 + r() * 0.04);
    return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}"
              fill="#ffffff" opacity="0.55"/>`;
  }

  /* a ragged distant ridge line */
  function ridgeBand(w, h, baseY, amp, fill, op, r){
    let d = `M 0 ${h} L 0 ${baseY.toFixed(1)}`;
    const steps = 9;
    for (let i = 1; i <= steps; i++){
      const x = (w / steps) * i;
      const y = baseY + (r() - 0.5) * amp;
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    d += ` L ${w} ${h} Z`;
    return `<path d="${d}" fill="${fill}" opacity="${op}"/>`;
  }

  function grain(w, h, r){
    let g = "";
    for (let i = 0; i < 16; i++){
      const y = r() * h;
      g += `<rect x="0" y="${y.toFixed(1)}" width="${w}" height="1"
               fill="${INK}" opacity="${(0.02 + r() * 0.03).toFixed(3)}"/>`;
    }
    return g;
  }

  /* ---- scenes ---- */

  function stacks(w, h, r){
    const groundY = h * 0.74;
    let s = ridgeBand(w, h, h * 0.66, h * 0.05, GRN, 0.14, r);
    /* plumes first so stacks overlap them */
    let plume = "", body = "";
    const n = 3 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++){
      const x  = w * (0.12 + (0.76 / n) * i + r() * 0.06);
      const bw = w * (0.028 + r() * 0.03);
      const top = groundY - h * (0.22 + r() * 0.3);
      body += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}"
                 width="${bw.toFixed(1)}" height="${(groundY - top).toFixed(1)}"
                 fill="${INK}" opacity="0.82"/>`;
      /* banding on the stack */
      body += `<rect x="${x.toFixed(1)}" y="${(top + 10).toFixed(1)}"
                 width="${bw.toFixed(1)}" height="4" fill="#ffffff" opacity="0.25"/>`;
      for (let p = 0; p < 4; p++){
        const py = top - p * h * 0.05 - h * 0.02;
        const pr = bw * (1.1 + p * 0.65);
        plume += `<ellipse cx="${(x + bw / 2 + (r() - 0.5) * 20).toFixed(1)}"
                    cy="${py.toFixed(1)}" rx="${pr.toFixed(1)}" ry="${(pr * 0.62).toFixed(1)}"
                    fill="#c3cfc8" opacity="${(0.62 - p * 0.13).toFixed(3)}"/>`;
      }
    }
    s += plume + body;
    /* low shed roofline */
    s += `<rect x="0" y="${groundY.toFixed(1)}" width="${w}" height="${(h - groundY).toFixed(1)}"
            fill="${INK}" opacity="0.9"/>`;
    for (let i = 0; i < 7; i++){
      const x = w * (0.04 + i * 0.135);
      s += `<rect x="${x.toFixed(1)}" y="${(groundY - h * 0.055).toFixed(1)}"
              width="${(w * 0.085).toFixed(1)}" height="${(h * 0.055).toFixed(1)}"
              fill="${INK}" opacity="0.86"/>`;
    }
    return s;
  }

  function turbines(w, h, r){
    const groundY = h * 0.8;
    let s = ridgeBand(w, h, h * 0.62, h * 0.07, GRN, 0.12, r);
    s += ridgeBand(w, h, h * 0.71, h * 0.05, GRN, 0.2, r);
    const n = 3 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++){
      const x  = w * (0.16 + (0.7 / n) * i + r() * 0.05);
      const hh = h * (0.3 + r() * 0.26);
      const hy = groundY - hh;
      s += `<rect x="${(x - 2).toFixed(1)}" y="${hy.toFixed(1)}" width="4"
              height="${hh.toFixed(1)}" fill="${INK}" opacity="0.8"/>`;
      const a0 = r() * Math.PI * 2;
      const bl = Math.min(w, h) * (0.12 + r() * 0.05);
      for (let b = 0; b < 3; b++){
        const a = a0 + (b * Math.PI * 2) / 3;
        s += `<line x1="${x.toFixed(1)}" y1="${hy.toFixed(1)}"
                x2="${(x + Math.cos(a) * bl).toFixed(1)}"
                y2="${(hy + Math.sin(a) * bl).toFixed(1)}"
                stroke="${INK}" stroke-width="3" opacity="0.8" stroke-linecap="round"/>`;
      }
      s += `<circle cx="${x.toFixed(1)}" cy="${hy.toFixed(1)}" r="3.5" fill="${INK}" opacity="0.9"/>`;
    }
    s += `<rect x="0" y="${groundY.toFixed(1)}" width="${w}" height="${(h - groundY).toFixed(1)}"
            fill="${GRN}" opacity="0.5"/>`;
    return s;
  }

  function solar(w, h, r){
    const horizon = h * 0.46;
    let s = ridgeBand(w, h, h * 0.42, h * 0.03, GRN, 0.12, r);
    s += `<rect x="0" y="${horizon.toFixed(1)}" width="${w}" height="${(h - horizon).toFixed(1)}"
            fill="${GRN}" opacity="0.16"/>`;
    /* rows receding toward the horizon */
    const rows = 6;
    for (let i = 0; i < rows; i++){
      const t   = i / (rows - 1);
      const y   = horizon + Math.pow(t, 1.7) * (h - horizon) * 0.92;
      const ph  = h * (0.035 + t * 0.1);
      const gap = w * (0.015 + t * 0.03);
      const pw  = w * (0.1 + t * 0.1);
      const op  = 0.35 + t * 0.5;
      for (let x = -gap; x < w; x += pw + gap){
        s += `<path d="M ${x.toFixed(1)} ${(y + ph).toFixed(1)}
                 L ${(x + pw * 0.22).toFixed(1)} ${y.toFixed(1)}
                 L ${(x + pw).toFixed(1)} ${y.toFixed(1)}
                 L ${(x + pw * 0.78).toFixed(1)} ${(y + ph).toFixed(1)} Z"
                 fill="${INK}" opacity="${op.toFixed(2)}"/>`;
      }
    }
    return s;
  }

  function pylons(w, h, r){
    const groundY = h * 0.82;
    let s = ridgeBand(w, h, h * 0.68, h * 0.04, GRN, 0.14, r);
    const n = 3;
    const xs = [];
    for (let i = 0; i < n; i++) xs.push(w * (0.2 + i * 0.3));
    /* catenary wires between towers */
    for (let i = 0; i < n - 1; i++){
      for (let k = 0; k < 3; k++){
        const y0 = groundY - h * (0.46 - k * 0.07);
        const sag = h * 0.05;
        s += `<path d="M ${xs[i].toFixed(1)} ${y0.toFixed(1)}
                 Q ${((xs[i] + xs[i + 1]) / 2).toFixed(1)} ${(y0 + sag).toFixed(1)}
                   ${xs[i + 1].toFixed(1)} ${y0.toFixed(1)}"
                 stroke="${INK}" stroke-width="1.6" fill="none" opacity="0.5"/>`;
      }
    }
    xs.forEach(x => {
      const top = groundY - h * 0.52, bw = w * 0.055;
      s += `<path d="M ${(x - bw).toFixed(1)} ${groundY.toFixed(1)}
               L ${(x - bw * 0.2).toFixed(1)} ${top.toFixed(1)}
               L ${(x + bw * 0.2).toFixed(1)} ${top.toFixed(1)}
               L ${(x + bw).toFixed(1)} ${groundY.toFixed(1)} Z"
               fill="none" stroke="${INK}" stroke-width="2.4" opacity="0.78"/>`;
      for (let k = 0; k < 3; k++){
        const y  = groundY - h * (0.46 - k * 0.07);
        const aw = bw * (1.5 - k * 0.22);
        s += `<line x1="${(x - aw).toFixed(1)}" y1="${y.toFixed(1)}"
                x2="${(x + aw).toFixed(1)}" y2="${y.toFixed(1)}"
                stroke="${INK}" stroke-width="2.2" opacity="0.78"/>`;
      }
      /* lattice cross-bracing */
      for (let k = 0; k < 5; k++){
        const y1 = groundY - (h * 0.52 / 5) * k, y2 = groundY - (h * 0.52 / 5) * (k + 1);
        const f1 = bw * (1 - k / 5 * 0.8), f2 = bw * (1 - (k + 1) / 5 * 0.8);
        s += `<line x1="${(x - f1).toFixed(1)}" y1="${y1.toFixed(1)}"
                x2="${(x + f2).toFixed(1)}" y2="${y2.toFixed(1)}"
                stroke="${INK}" stroke-width="1" opacity="0.45"/>`;
      }
    });
    s += `<rect x="0" y="${groundY.toFixed(1)}" width="${w}" height="${(h - groundY).toFixed(1)}"
            fill="${GRN}" opacity="0.42"/>`;
    return s;
  }

  function tanks(w, h, r){
    const groundY = h * 0.78;
    let s = ridgeBand(w, h, h * 0.64, h * 0.03, GRN, 0.12, r);
    const n = 3 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++){
      const tw = w * (0.14 + r() * 0.1);
      const x  = w * 0.06 + i * (w * 0.88 / n) + r() * 10;
      const th = h * (0.16 + r() * 0.14);
      const y  = groundY - th;
      s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${tw.toFixed(1)}"
              height="${th.toFixed(1)}" fill="${INK}" opacity="0.8"/>`;
      s += `<ellipse cx="${(x + tw / 2).toFixed(1)}" cy="${y.toFixed(1)}"
              rx="${(tw / 2).toFixed(1)}" ry="${(tw * 0.11).toFixed(1)}"
              fill="${INK}" opacity="0.92"/>`;
      s += `<rect x="${x.toFixed(1)}" y="${(y + th * 0.45).toFixed(1)}"
              width="${tw.toFixed(1)}" height="2" fill="#ffffff" opacity="0.22"/>`;
    }
    /* pipe run across the foreground */
    const py = groundY + (h - groundY) * 0.42;
    s += `<rect x="0" y="${groundY.toFixed(1)}" width="${w}"
            height="${(h - groundY).toFixed(1)}" fill="${INK}" opacity="0.88"/>`;
    s += `<rect x="0" y="${py.toFixed(1)}" width="${w}" height="${(h * 0.035).toFixed(1)}"
            fill="${LITE}" opacity="0.5"/>`;
    for (let x = w * 0.08; x < w; x += w * 0.17){
      s += `<rect x="${x.toFixed(1)}" y="${(py - h * 0.02).toFixed(1)}"
              width="${(w * 0.012).toFixed(1)}" height="${(h * 0.075).toFixed(1)}"
              fill="${INK}" opacity="0.95"/>`;
    }
    return s;
  }

  function ridge(w, h, r){
    let s = "";
    const layers = [
      [h * 0.44, h * 0.09, 0.12],
      [h * 0.56, h * 0.08, 0.2],
      [h * 0.68, h * 0.07, 0.34],
      [h * 0.8,  h * 0.05, 0.55]
    ];
    layers.forEach(([y, amp, op]) => { s += ridgeBand(w, h, y, amp, GRN, op, r); });
    /* a pale band of water at the base */
    s += `<rect x="0" y="${(h * 0.9).toFixed(1)}" width="${w}" height="${(h * 0.1).toFixed(1)}"
            fill="${LITE}" opacity="0.3"/>`;
    return s;
  }

  function interior(w, h, r){
    /* one-point perspective corridor of racks */
    const vx = w * 0.5, vy = h * 0.46;
    let s = `<rect width="${w}" height="${h}" fill="${INK}" opacity="0.06"/>`;
    s += `<rect x="${(vx - w * 0.07).toFixed(1)}" y="${(vy - h * 0.1).toFixed(1)}"
            width="${(w * 0.14).toFixed(1)}" height="${(h * 0.2).toFixed(1)}"
            fill="#ffffff" opacity="0.5"/>`;
    for (const side of [-1, 1]){
      for (let i = 0; i < 5; i++){
        const t  = i / 5;
        const xo = vx + side * (w * 0.1 + Math.pow(t, 1.5) * w * 0.52);
        const xi = vx + side * (w * 0.1 + Math.pow((i + 1) / 5, 1.5) * w * 0.52);
        const hh = h * (0.14 + Math.pow(t, 1.4) * 0.44);
        s += `<path d="M ${xo.toFixed(1)} ${(vy - hh).toFixed(1)}
                 L ${xi.toFixed(1)} ${(vy - hh * 1.3).toFixed(1)}
                 L ${xi.toFixed(1)} ${(vy + hh * 1.3).toFixed(1)}
                 L ${xo.toFixed(1)} ${(vy + hh).toFixed(1)} Z"
                 fill="${INK}" opacity="${(0.45 + t * 0.4).toFixed(2)}"/>`;
        /* status LEDs */
        for (let k = 0; k < 4; k++){
          s += `<rect x="${(xo + side * 4).toFixed(1)}"
                  y="${(vy - hh + hh * 0.4 * k + 6).toFixed(1)}"
                  width="3" height="3" fill="${LITE}"
                  opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
        }
      }
    }
    /* floor */
    s += `<path d="M 0 ${h} L ${(vx - w * 0.1).toFixed(1)} ${(vy + h * 0.1).toFixed(1)}
             L ${(vx + w * 0.1).toFixed(1)} ${(vy + h * 0.1).toFixed(1)} L ${w} ${h} Z"
             fill="${INK}" opacity="0.3"/>`;
    return s;
  }

  function rig(w, h, r){
    const groundY = h * 0.76;
    let s = ridgeBand(w, h, h * 0.7, h * 0.03, GRN, 0.12, r);
    const x = w * (0.3 + r() * 0.3), dw = w * 0.17, top = groundY - h * 0.56;
    /* derrick */
    s += `<path d="M ${(x - dw).toFixed(1)} ${groundY.toFixed(1)}
             L ${(x - dw * 0.22).toFixed(1)} ${top.toFixed(1)}
             L ${(x + dw * 0.22).toFixed(1)} ${top.toFixed(1)}
             L ${(x + dw).toFixed(1)} ${groundY.toFixed(1)} Z"
             fill="none" stroke="${INK}" stroke-width="3" opacity="0.82"/>`;
    for (let k = 0; k < 7; k++){
      const t1 = k / 7, t2 = (k + 1) / 7;
      const y1 = groundY - (groundY - top) * t1, y2 = groundY - (groundY - top) * t2;
      const f1 = dw * (1 - t1 * 0.78), f2 = dw * (1 - t2 * 0.78);
      s += `<line x1="${(x - f1).toFixed(1)}" y1="${y1.toFixed(1)}"
              x2="${(x + f2).toFixed(1)}" y2="${y2.toFixed(1)}"
              stroke="${INK}" stroke-width="1.2" opacity="0.5"/>`;
      s += `<line x1="${(x + f1).toFixed(1)}" y1="${y1.toFixed(1)}"
              x2="${(x - f2).toFixed(1)}" y2="${y2.toFixed(1)}"
              stroke="${INK}" stroke-width="1.2" opacity="0.5"/>`;
    }
    /* platform + legs */
    s += `<rect x="${(x - w * 0.3).toFixed(1)}" y="${groundY.toFixed(1)}"
            width="${(w * 0.6).toFixed(1)}" height="${(h * 0.07).toFixed(1)}"
            fill="${INK}" opacity="0.88"/>`;
    for (let k = 0; k < 4; k++){
      const lx = x - w * 0.26 + k * w * 0.17;
      s += `<rect x="${lx.toFixed(1)}" y="${(groundY + h * 0.07).toFixed(1)}"
              width="${(w * 0.018).toFixed(1)}" height="${(h - groundY - h * 0.07).toFixed(1)}"
              fill="${INK}" opacity="0.7"/>`;
    }
    s += `<rect x="0" y="${(h * 0.93).toFixed(1)}" width="${w}" height="${(h * 0.07).toFixed(1)}"
            fill="${LITE}" opacity="0.35"/>`;
    return s;
  }

  const SCENES = { stacks, turbines, solar, pylons, tanks, ridge, interior, rig };

  /* ---- public: a synthetic photograph as a data URI ---- */
  function photo(keywords, w, h, seed){
    w = w || 960; h = h || 540;
    const r = rng(seed || 1);
    const draw = SCENES[sceneFor(keywords)] || stacks;
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
      + sky(w, h, r)
      + sun(w, h, r)
      + draw(w, h, r)
      + grain(w, h, r)
      + `<rect width="${w}" height="${h}" fill="url(#vig)"/>`
      + `</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  return { photo, sceneFor };
})();
