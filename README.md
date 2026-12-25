# Infinite Energy Solutions — I.E.S.

A generative, corporate-parody website for **Infinite Energy Hack**, an off-site
installation by **Eugene Jung & Ben Shirken** (The Malt House, New York,
16 Oct – 15 Nov 2026; presented by sangheeut & lower_cavity).

The site has three parts, all static (no backend):

- **`/`** — the I.E.S. live site: an infinite-scroll, procedurally generated
  corporate page.
- **`/ieh/`** — the exhibition documentation: statement, photos, video, and a
  shared acoustic-track player with a clickable "Operational Acoustic Timeline".
- **`/ieh/model/`** — the Operational Console: a 3D model of the installation
  (point cloud + reflection rays) reskinned as plant telemetry.

## Running locally

Audio scrubbing needs a server that honours HTTP Range requests, so use the
bundled dev server (not `python3 -m http.server`):

```
python3 serve.py        # → http://localhost:8800/
```

## Hosting

Fully static — deployable on GitHub Pages or any static host.
