# Infinite Energy Hack — Exhibition Documentation

A documentation site for *Infinite Energy Hack* (Eugene Jung & Ben Shirken, The Malt House,
New York, 16 Oct – 15 Nov 2026), built in the visual language of the I.E.S. corporate parody
site. Static, dependency-free, self-contained — just HTML/CSS/JS plus assets.

## Structure

```
ieh/
├── index.html        Main documentation page (single scroll, anchor nav)
├── doc.css           Styles
├── doc.js            Lemniscate hero · nav/scrollspy · reveal · lightbox · audio console
├── assets/
│   ├── logo.jpg
│   ├── acoustic-track.mp3        50-min field recording (used by BOTH pages)
│   └── photos/ieh-01…15.jpg      Installation documentation (web-optimized ~0.3–1 MB)
└── model/
    ├── index.html    3D acoustic "Operational Console" (reskinned Treble viewer)
    ├── malt_house.obj/.mtl, reflections.json
    └── viewer_lib/   three.js, OBJ/MTL/OrbitControls loaders
```

The main page sections: Statement (the real artist statement, set in serif) · Apparatus ·
Documentation (photo scroll) · Documentation film (YouTube) · Acoustic Output (on-page audio)
· Acoustic Model (link) · Press · Credits.

## Preview locally

```bash
cd ieh
python3 -m http.server 8799
# open http://127.0.0.1:8799/index.html
```

Use a server (not `file://`) so the 3D model's `fetch()` of `reflections.json` works.

## Deploy

It's fully static. Upload the whole `ieh/` folder to any static host (Netlify, GitHub Pages,
an S3 bucket, or a subpath of benshirken.com). All paths are relative, so it works from any
subdirectory. The YouTube film needs internet; everything else is local to the folder.

## Editing notes

- **Photos / captions:** edit the `<figure class="plate">` blocks in `index.html`. Source
  images were resized from the originals with `sips -Z 2200`.
- **Audio:** `assets/acoustic-track.mp3` (re-encoded from the 69 MB original to ~40 MB,
  112 kbps stereo). Both the main-page console and the model page stream this one file.
- **Press quote:** the NYT blockquote in the Press section is a paraphrase of the listing —
  drop in the real quoted line when you have it.
- **Model copy:** the model page was generated from the original Treble acoustic viewer by
  rewriting its material/acoustic copy into the I.E.S. "substrate / conversion-yield" voice.
  The underlying geometry and acoustic data are unchanged.
