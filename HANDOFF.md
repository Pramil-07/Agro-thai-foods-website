# Project Handoff — Agro Thai Foods Editorial Branding Website

## 1. Brand & Design Reference
- **Brand**: **Agro Thai Foods Pvt. Ltd.** (Kamaladi, Kathmandu, Nepal) — flagship product **Xtreme Energy Drink** (*Classic Xtreme*, *Green Maniac*, *Tropical Punch*, *Shrek Attack*, *Xtremely Lite*).
- **Design System**: Follows `editorial_motion_web_skill.md` and matches the exact gallery minimalism, pacing, and animations in `Screencast From 2026-11-29 22-10-44.webm` (`seicento.co.nz` reference):
  - Pure alabaster canvas (`#F8F8F6`), obsidian dark surfaces (`#050505`), *Cormorant Garamond* (italic display serif) + *Plus Jakarta Sans* (tracked uppercase UI & prose).
  - Sticky minimal `68px` header (`OUR DRINKS`, `STORY`, `CONTACT`, `CASE 0`).
  - Right-offset narrow editorial story column + left framed mountain visual with rotating circular brand seal.
  - Centered pure-black `#050505` feature card with interactive 360° 3D studio can and baseline `Our Drinks` + flavor tabs + `Add to Case →`.
  - Wide editorial pull-quote + attribution block.
  - Full-bleed black closing band with the signature **horizontal liquid pill wipe CTA** (`Order Xtreme`) using a sliding `::before` white pill + `mix-blend-mode: difference` for real-time black/white letter inversion on hover/focus.

## 2. 3-Layer Everest Emergence Architecture (Hero)
Inside `.hero-scroll-track` (`225svh`) → `.hero-sticky` (`100svh`):
1. **Back (`z-index: 1`)**: `1454737.jpg` (`1920x1080`, 16:9) — full Himalayan sky & range.
2. **Wordmark (`z-index: 2`)**: Oversized italic `Agro Thai` serif wordmark with gentle downward scroll parallax and vertical top-fade mask.
3. **Middle (`z-index: 3`)**: Transparent Three.js WebGL `<canvas id="hero-can-canvas">` rendering the 3D energy drink can.
   - Measured summit apex in `everest-bgremoved.png` (`666x375`, 16:9): **`x = 53.60%`, `y = 32.80%`**.
   - `computeEverestPeakScreenPos()` in `js/can3d.js` reads `.hero-fg-everest`'s live bounding rect and anchors the 3D can directly behind the peak across all screen ratios.
   - On load: rises smoothly (`easeOutQuint`, `2.35s`) from behind Everest to ~60% emerged.
   - On scroll (`0 → 1`): rises further out of the summit (~92% emerged) while smoothly rotating `225°` with frame-rate-independent exponential damping.
4. **Front (`z-index: 4`)**: `everest-bgremoved.png` — shares the exact `.hero-everest-layer` dimensions, `object-fit: cover; object-position: 50% 20%`, and `--hero-mtn-scale` transform with `1454737.jpg` so the mountain stays 100% pixel-locked with zero ghosting while naturally masking the lower portion of the 3D can.
5. **Micro-CTA (`z-index: 5`)**: Centered rectangular outline button (`Browse Drinks`) + subtle edition swatches.

## 3. Current Workspace Files
- `index.html` — Full editorial page structure, Three.js + `GLTFLoader` ES module importmap, and slide-over Tasting Case / trade inquiry drawer.
- `styles.css` — Adaptive theme tokens, 3-layer Everest lock, dark feature card, horizontal wipe pill CTA, editorial reveals, responsive layout (`375px`–`2560px`), and `prefers-reduced-motion` support.
- `js/can3d.js` — Built-in procedural 330ml sleek aluminum can (lathe shoulder/heel, rolled top rim, recessed lid, rivet, extruded 3D pull-tab, 2048×1024 PBR label/roughness/condensation maps for all 5 editions, custom alpine-sun PMREM environment) **plus** `GLTFLoader` auto-detection (`probeDefaultGLB()`) and bounding-box normalization (`loadNormalizedGLB()`).
- `js/main.js` — Damped rAF scroll loop, offscreen WebGL pausing, synchronized edition switcher, `.glb` file picker / drag-and-drop preview, and Tasting Case drawer state.

## 4. Next Steps (3D Model Integration)
The user has a downloaded Sketchfab glTF energy drink can folder at:
`/home/killua/Downloads/monster_energy_drink_can` (`scene.gltf`, `scene.bin`, `textures/`, `license.txt`).

- **To load it automatically**, copy the folder into the workspace:
  ```bash
  mkdir -p assets && cp -r /home/killua/Downloads/monster_energy_drink_can assets/can
  ```
- `js/can3d.js` already probes `./assets/can/scene.gltf` (as well as `./assets/monster_energy_drink_can/scene.gltf`, `./monster_energy_drink_can/scene.gltf`, and `./assets/can.glb`) and auto-normalizes its height/center in both the Everest hero and the 360° dark studio card.
- **Optional follow-up in IDE**: Inspect `assets/can/scene.gltf` mesh/material names and optionally replace the Monster `baseColor` texture with custom **Agro Thai Foods / Xtreme** artwork while keeping the real 3D mesh.

## 5. Local Preview
Serve over HTTP (required for ES modules & `.gltf` loading):
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000`.
