# Agro Thai Foods — Xtreme Energy Website

Official editorial & interactive 3D brand website for **Agro Thai Foods Pvt. Ltd.** (Kamaladi, Kathmandu, Nepal), showcasing its flagship **Xtreme Energy Drink** alongside its broader beverage portfolio (**Max Tiger Energy Drink**, **Costa Brava BAM BAM!**, and **Juice Jelly + Nata De Coco**).

The site is built as a **zero-build-step** static web application using native ES Modules, Three.js WebGL 3D rendering, GSAP + ScrollTrigger, Lenis smooth scroll, and custom 60fps canvas/scroll motion engines.

---

## Quick Start

> **Important:** Do **not** open `index.html` directly via `file://`. Native ES modules and `.glb` 3D model `fetch()` calls require an HTTP server.

### Option 1: Local Development (Python)

```bash
python3 -m http.server 8000
```

Then open:
- Main site: [http://localhost:8000](http://localhost:8000)
- Beverage portfolio showcase: [http://localhost:8000/drinks.html](http://localhost:8000/drinks.html)

### Option 2: Local Development (Node / npx)

```bash
npx serve -l 8000
```

### Option 3: Docker / Docker Compose (Nginx)

```bash
docker compose up --build
```

By default this serves the site on **[http://localhost:8085](http://localhost:8085)** (configurable via `PORT=3000 docker compose up --build`).

---

## Tech Stack

- **Core:** Semantic HTML5, modern CSS3 (custom properties, sticky curtain stacks, responsive layouts), Vanilla JavaScript (ES Modules) — **no bundler or npm install required**.
- **3D & Post-Processing:** [Three.js `0.170.0`](https://threejs.org/) (`GLTFLoader`, `RoomEnvironment`, `EffectComposer`, custom Contrast-Adaptive Sharpening shader) loaded via `<script type="importmap">` from jsDelivr CDN.
- **Motion & Smooth Scroll:** [GSAP `3.12.5`](https://gsap.com/) + `ScrollTrigger`, [Lenis `1.1.18`](https://lenis.darkroom.engineering/) (CDN), plus a custom zero-dependency `requestAnimationFrame` scroll engine.
- **Deployment:** `nginx:alpine` with gzip compression, `sendfile`, and 30-day immutable caching for `/assets/` (`Dockerfile`, `docker-compose.yml`, `nginx.conf`).

---

## Project Structure

```text
.
├── index.html                  # Main Xtreme Energy editorial landing page
├── styles.css                  # Main stylesheet (theme tokens, hero lock, sections, responsive)
├── drinks.html                 # Interactive vertical split-column flavor studio (sibling brands)
├── drinks.css                  # Stylesheet for drinks.html showcase
├── js/
│   ├── main.js                 # App entry point: scroll loop, edition sync, WebGL lifecycle, Case drawer
│   ├── can3d.js                # Three.js Hero & 360° Studio 3D cans, .glb loader/normalizer, CAS shader
│   ├── editorialMotion.js      # Pinned horizontal collage, SVG ribbon/pencil draw, parallax & 7-card fan deck
│   ├── flavorObjects.js        # 3-layer photorealistic fruit choreography & backdrop curtain transitions
│   ├── blast.js                # 60fps carbonated micro-bubbles canvas engine (Studio Mode)
│   ├── lightning.js            # Procedural Himalayan mountain lightning & X-logo thunder arcs
│   └── drinksShowcase.js       # Interactive flavor switcher, FLIP deck transitions & parallax for drinks.html
├── assets/
│   ├── 3dcan/                  # Real 3D .glb can models for Xtreme editions
│   ├── creators/               # Creator/ambassador portraits & optimized /web/*.webp images
│   ├── events/                 # Event photography & MP4 video clips
│   ├── fonts/                  # Local font assets (e.g. Capture It)
│   ├── fruits/                 # Transparent RGBA fruit cutouts & drinks/ ice/splash assets
│   ├── logo/                   # Brand & product logos + favicon
│   ├── npl/                    # Nepal Premier League (NPL) team assets & stadium SVG
│   ├── products/               # Product packshots & flavors/*.webp
│   └── everest-*.svg           # Layered Himalayan hero & card SVGs
├── Dockerfile                  # Nginx container build
├── docker-compose.yml          # Local/production container orchestration (port 8085)
├── nginx.conf                  # Static serving, gzip, and /assets/ cache headers
├── HANDOFF.md                  # Earlier design/architecture handoff notes
├── editorial_motion_web_skill.md
└── kinetic_branding_motion_skill.md
```

---

## Key Pages & Architecture

### 1. Main Landing Page (`index.html` + `styles.css`)
- **Layered Everest Hero (`#hero-track`):** Scroll-tracked sticky hero combining distant Himalayan sky SVG, flavor-reactive sky curtain & lightning canvas (`lightning.js`), monumental `[X]TREME` SVG lockup, real-time Three.js 3D energy can (`can3d.js`) emerging from behind Mount Everest, and pixel-locked foreground mountain mask.
- **Sticky Curtain Product Stack (`#other-products`):** Portfolio preview linking into `drinks.html` for **Max Tiger**, **BAM BAM!**, and **Juice Jelly**.
- **Events & Inside World (`#our-story`):** Pinned horizontal editorial collage with continuous RGB background color morphing, scroll-drawn SVG ribbon + animated pencil nib, card spotlight/tilt, and click-to-expand lightbox (`editorialMotion.js`).
- **Flavor Lab / 360° Studio (`#our-drinks`):** Interactive 3D studio can with drag-to-spin, flavor switching, carbonated micro-bubbles (`blast.js`), and 3-layer floating fruit choreography (`flavorObjects.js`).
- **NPL Editions (`#hall-of-flavors`):** Chamfered wireframe Nepal Premier League cards wired to the flavor switcher.
- **Altitude Culture (`#altitude-culture`), Benefits (`#benefits`), & Creators (`#in-the-wild`):** Multi-depth parallax seam and scroll-scrubbed 7-card parabolic fan deck.
- **Tasting Case / Trade Inquiry Drawer:** Slide-over case drawer for building sample cases and submitting trade inquiries.

### 2. Beverage Portfolio Studio (`drinks.html` + `drinks.css` + `js/drinksShowcase.js`)
- Dedicated full-bleed vertical split-column showcase for **Juice Jelly + Nata De Coco**, **Costa Brava BAM BAM!**, and **Max Tiger Energy Drink**.
- Clicking any flavor column smoothly transitions the layout into a detail stage with floating fruit/ice parallax, glossy studio floor reflections, and a right-side stacked card deck.

### 3. Xtreme 3D Editions (`js/can3d.js`)
Six editions are defined in `EDITION_ORDER`:

| Key | Edition | 3D Model Path |
| --- | --- | --- |
| `classic` | Classic Xtreme | `assets/3dcan/Xtreme_classic.glb` |
| `green` | Green Maniac | `assets/3dcan/green_maniac.glb` |
| `tropical` | Tropical Punch | `assets/3dcan/tropical_punch.glb` |
| `shrek` | Shrek Attack | `assets/3dcan/shrek_attack.glb` *(falls back to procedural 3D can if missing)* |
| `rasp` | Rasp Furious | `assets/3dcan/rasp_furious.glb` |
| `lite` | Xtremely Lite | `assets/3dcan/Xtremely_light.glb` |

If a `.glb` file is unavailable, `can3d.js` automatically falls back to its built-in procedural 330ml aluminum can with 2048×1024 PBR label/condensation maps.

---

## Important Details & Maintenance Notes

- **Cache-Busting Query Strings:** Stylesheets and JS module imports use manual version query strings (e.g., `styles.css?v=58`, `js/main.js?v=53`, `js/can3d.js?v=39`, `drinks.css?v=12`). Bump the corresponding `?v=` parameter when deploying CSS/JS changes so browsers fetch the latest version.
- **Docker Deployment Note:** Currently, `Dockerfile` only copies `index.html`, `styles.css`, `js/`, and `assets/`. Before deploying `drinks.html` via Docker, add `drinks.html` and `drinks.css` to the `COPY` instruction in `Dockerfile`:
  ```dockerfile
  COPY index.html styles.css drinks.html drinks.css /usr/share/nginx/html/
  ```
- **Performance & Accessibility:**
  - Offscreen WebGL canvases automatically pause when scrolled out of view.
  - `prefers-reduced-motion: reduce` is respected across CSS and JS animation loops, and WebGL availability is checked gracefully via `isWebGLAvailable()`.
- **CDN Dependency:** Three.js, GSAP, Lenis, and Google Fonts (`Montserrat`, `Poppins`) are loaded from external CDNs, so an internet connection is required unless vendored locally.
- **File Encoding:** Keep text files UTF-8 encoded (avoid ISO-8859-1 files such as third-party font licenses) to prevent tooling and Git diff/commit-message encoding errors.
