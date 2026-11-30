---
name: kinetic-branding-motion
description: Designs and implements high-voltage, colorful, Awwwards-grade branding websites featuring obsidian dark/light contrast, live flavor-reactive color worlds, GSAP ScrollTrigger + Lenis smooth scroll choreography, velocity-reactive kinetic marquees, split-text slams, magnetic CTAs, interactive spotlight bento cards, and hardened Three.js (+ 2D cylindrical fallback) 3D product stunts. Zero build step required (Vanilla HTML5 + CSS + ES Modules via CDN).
---

# Kinetic Branding & 3D Stunt Motion System

Use this skill when building bold consumer brand flagships, energy drinks, sportswear, creative digital agencies (inspired by modern dark-obsidian + electric-accent agencies like WebX Nepal and Awwwards beverage launches), or product drops that demand **high-energy motion, vibrant color worlds, kinetic typography, and interactive 3D stunts**.

---

## 1. Core Stack (Zero-Build Vanilla Web)
- **Layout & Styling**: Semantic HTML5 + Modern CSS Custom Properties (`--brand-accent`, `--brand-accent-2`, `--brand-glow`), CSS Grid bento cards, `clamp()` fluid display typography, and GPU-composited `transform`/`opacity` animations.
- **Smooth Scroll**: **Lenis** (`lenis@1.1.18`) synced directly to `gsap.ticker` and `ScrollTrigger.update` for silky momentum scrolling without jank.
- **Timeline & Scroll Choreography**: **GSAP 3 + `ScrollTrigger`** (`gsap@3.12.5`) for scrubbed 3D stunts, split-character mask reveals, counter roll-ups, and pinned moments.
- **Hardened 3D Engine**: **Three.js** (`0.170.0`) with zero-extension multi-point studio lighting (no `PMREMGenerator` float-texture failures under Brave Shields) + an automatic **60fps 2D Canvas 3D-projected cylinder fallback** if WebGL is disabled/blocklisted.

---

## 2. Dynamic Color-World Architecture
Instead of a single static palette, drive the entire page from reactive CSS tokens on `:root` (`data-edition` attribute) that transition smoothly (`0.65s cubic-bezier(0.22, 1, 0.36, 1)`):
- `--bg-void`: `#06070A` (deep obsidian stage)
- `--bg-surface`: `#0F1117` (elevated bento/card surface with `1px solid rgba(255,255,255,0.1)`)
- `--brand-accent`: Primary electric hue (e.g., `#FFB800` Molten Gold, `#7CFF00` Acid Lime, `#FF6B00` Solar Mango, `#B54CFF` Ultraviolet, `#00E5FF` Glacial Cyan)
- `--brand-accent-2`: Secondary gradient partner (e.g., `#FF2E4C`, `#00E676`, `#FF2A6D`, `#FF4D9D`, `#5CE1E6`)
- `--brand-glow`: Radial spotlight & halo aura behind 3D objects and hovered bento cards

---

## 3. Signature Kinetic Patterns & Stunts

### A. Hero Everest Launch & Shockwave Ring
- **Load Stunt**: The 3D product rockets upward from behind the foreground mountain cutout with elastic deceleration, a `360°` heroic spin, and an expanding radial energy ring (`scale 0.6 → 1.45, opacity 0.8 → 0`).
- **Scroll Stunt**: Scrubbing through the sticky hero track lifts the can higher, tilts it into a dynamic `18°` hero angle, spins it `360°+`, and shifts live 3D rim lights to the active flavor hue.
- **Flavor Burst**: Clicking any flavor triggers a full-viewport color shockwave + a rapid `540°` flip-slam on the 3D can.

### B. Velocity-Reactive Dual Kinetic Marquees
- Two stacked full-bleed ribbons running in opposite directions:
  - Top ribbon: **Solid bold display typography** with glowing accent separators.
  - Bottom ribbon: **Hollow outlined (`-webkit-text-stroke`) typography**.
- Both ribbons dynamically **accelerate and skew (`skewX`)** proportionally to Lenis scroll velocity, then smoothly spring back to neutral when scrolling stops.

### C. Split-Character Kinetic Slams
- Section headlines wrap words/lines in `overflow: hidden` masks and stagger upward (`yPercent: 115 → 0`, `rotate: 3deg → 0`, `stagger: 0.045`) via GSAP `ScrollTrigger`.

### D. Interactive Spotlight Bento Grid (Agency / Spec Showcase)
- Asymmetric bento cards (`12-column` grid) showcasing product power metrics (`1000 MG TAURINE`, `105 MG CAFFEINE`, `8,848 M ALTITUDE`, `5 FLAVORS`) with:
  - Live **tachometer count-up** animations on scroll enter.
  - **Cursor-tracking radial glow** (`--mx`, `--my`) that illuminates card borders and glass surfaces on hover.
  - Crisp badge pills and bold display numerals.

### E. Magnetic CTAs & Monumental Liquid-Wipe Closing Band
- Primary buttons gently pull toward the cursor (`±10px`) with spring-back on mouseleave.
- The closing monumental stadium pill CTA (`Order Xtreme`) retains the signature horizontal liquid-wipe inversion with flavor-reactive neon border glow.

---

## 4. Performance & Accessibility Rules
- Respect `@media (prefers-reduced-motion: reduce)`: disable Lenis smooth-scroll, marquee velocity skew, 3D float/spin loops, and show all text immediately.
- Pause offscreen WebGL/2D canvases via `IntersectionObserver` and lazy-initialize secondary 3D canvases only when scrolled near.
- Never let heavy effects block mobile (`375px`) readability or cause horizontal overflow (`overflow-x: clip`).
