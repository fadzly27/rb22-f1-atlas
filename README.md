# Oracle Red Bull Racing RB22 — 3D F1 Car Atlas (2026 Spec)

Interactive 3D Formula 1 car anatomy explorer built with **Vite + Three.js**, featuring **36 complete systems** (exterior + sculpted internal hardware), smooth `0–100%` exploded disassembly, **2026 Active Aero (`Z-Mode` / `X-Mode`)**, ghosted part isolation, and HD real-life workshop photos with numbered `1 · 2 · 3` component breakdowns.

## Features
- **36 Complete F1 Systems** across 5 layers: *Aerodynamics*, *Power Unit & ERS*, *Chassis & Safety*, *Mechanical & Grip*, and *Electronics & Sensors*.
- **Continuous 0–100% Exploded View** with non-overlapping 3D labels, sculpted internal assemblies (8-speed cutaway gearbox with toothed steel gears, reclined carbon bucket seat + HANS, dry-sump oil tank, Kevlar fuel cell, CNC pedal box, fire extinguisher + 4-LED HV pod, FIA ADR black box, and more).
- **2026 Regulation Accuracy:** Active Aero front & rear wings (`Z-Mode` / `X-Mode`), 350 kW MGU-K Overtake Mode, 100% sustainable fuel, and 768 kg minimum weight.
- **Optimized Performance:** Meshopt-compressed `.glb` (`3.66 MB`), lightweight 2× Retina sidebar thumbnails, zero-idle render-on-demand WebGL loop, and mobile-responsive layout.

## Local Development
```bash
npm install
npm run dev
```

## Deploy to GitHub Pages
1. Push this folder to a GitHub repository (e.g. `fadzly27/f1-car-atlas`) on branch `main`.
2. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` automatically builds and publishes to `https://<username>.github.io/<repo>/`.
