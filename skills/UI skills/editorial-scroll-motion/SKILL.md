---
name: editorial-scroll-motion
description: >-
  Implements Awwwards-grade editorial web animations, abstract card architectures,
  and scroll-scrubbed transitions inspired by high-craft kinetic storytelling sites
  (horizontal pinned editorial collages with continuous background color morphing,
  chamfered/notched wireframe showcase cards, scroll-unfurling 7-card parabolic fan
  decks, curved-seam multi-depth parallax, mixed serif/sans monumental typography,
  and SVG stroke-draw reveals). Use when the user asks for industry-standard scroll
  animations, abstract card designs, kinetic editorial websites, luxury/athlete/agency
  portfolios, or interactive motion-driven landing pages in a single go.
---

# Editorial Scroll Motion & Abstract Card Architecture

Build cinema-grade, scroll-choreographed websites with tactile abstract card layouts and seamless dark-to-light narrative transitions in a single implementation pass.

## Quick Stack Selection

Choose the lightest stack matching the target project:

- **React / Next.js / Vite / Astro**: Install `gsap` + `lenis` (smooth scroll synced to `ScrollTrigger.update` via `gsap.ticker`).
- **Zero-Dependency Vanilla HTML/CSS/JS**: Use native `position: sticky` containers + a single `requestAnimationFrame` scroll-progress loop with linear interpolation (`lerp`) — no external runtime required.

Always load reference implementation blueprints as needed:
- **Abstract card archetypes & SVG/CSS shapes**: [references/abstract-cards.md](./references/abstract-cards.md)
- **Scroll-scrubbed engines & micro-interactions**: [references/scroll-choreography.md](./references/scroll-choreography.md)
- **Extracted color morph curves, mixed-font pairing & tokens**: [references/visual-tokens.md](./references/visual-tokens.md)

---

## The 7 Signature Primitives (Page Narrative Blueprint)

Compose full websites by sequencing these distinct visual chapters (use all 7 for flagship showcases, or cherry-pick 3–5 for focused product/agency pages):

### 1. Adaptive Fixed Header + SVG Signature Stroke Hero
- **Fixed Header** (`height: 72px`, `padding: 16px 32px`): Stacked mixed-font wordmark on top-left (Serif top line + Bold Sans bottom line); primary high-contrast neon/accent pill-rect CTA (`border-radius: 8px`) + square `44×44` menu toggle on top-right.
- **Automatic Contrast Inversion**: Toggle `.is-light` on the header whenever the underlying section or scroll-morphed background crosses 45% luminance (`#FFFFFF` wordmark ↔ `#141710` wordmark).
- **Hero Stage**: Full-viewport dark ground (`#242C1E`) with an animated **SVG stroke-draw signature/monogram** (`stroke-dashoffset` draw-in) followed by a **monumental stacked uppercase manifesto** mixing Heavy Condensed Sans with high-contrast Serif accent words colored in electric accent (`#D1FF07`).

### 2. Pinned Horizontal-Scroll Editorial Collage + Continuous Background Morph
- Vertical scrolling pins a `100vh` viewport and smoothly scrubs an asymmetric horizontal canvas (`width: 260vw–340vw`) right-to-left.
- Simultaneously interpolates the page `background-color` continuously across scroll progress `p ∈ [0, 1]` (e.g., Dark Olive `#242C1E` → Mid Sage `#7C7F73` → Warm Stone `#D8DBCF` → Warm Cream `#F3F4E8`), flipping header & text contrast dynamically mid-scroll.
- Populate the horizontal track with **Archetype 1 Abstract Cards** (freeform vertical staggers, sharp `0–2px` corners, micro top-left uppercase captions, archival duotone monochrome cards paired next to vibrant full-color hero frames, floating serif pull-quotes with inline SVG signature, and miniature `[1 | icon]` hairline telemetry badges).

### 3. Edge-Bleeding Dual-Portal Split Reveal
- Light warm ground (`#F3F4E8`) with two oversized cutout subjects bleeding in from the far-left and far-right viewport edges, framing a centered dual-column choice (`ON TRACK` / `OFF TRACK` pattern).
- Layer an animated **hand-drawn SVG brush script word** in vibrant accent directly behind/across mixed Serif + Heavy Sans display titles, paired with compact square-rounded icon buttons (`44×44`, `border-radius: 8px`).
- Transition into the dark showcase via a full-bleed split photographic bridge.

### 4. Staggered Chamfered-Notch Wireframe Showcase Grid
- Deep obsidian ground (`#0E1012`). Split header: Massive Sans + Accent Serif title left, concise narrative copy right.
- **4-Column Brick-Staggered Grid**: Columns 2 & 4 are vertically offset downward (`margin-top: clamp(120px, 14vw, 200px)`), creating sculptural negative space.
- Every item uses **Archetype 2 Abstract Cards**: ultra-thin `1px` wireframe frame (`rgba(255,255,255,0.22)`) with a **45° chamfered bottom-right corner notch**, carving out a flush exterior recess for the item title (white) + year/tag (acid accent).

### 5. Concave Curved-Seam Multi-Depth Floating Parallax Collage
- Transition from obsidian dark back to warm cream (`#F3F4E8`) using a wide **concave SVG arch divider** (not a flat horizontal cut).
- Break the seam intentionally: allow the primary hero visual on the right to **overlap across the dark/light curve**, surrounded by secondary floating product/detail cards moving at differential scroll speeds (`data-speed` `-0.12`, `+0.18`, `+0.32`).
- Follow with an editorial partner strip featuring a **sweeping oversized neon brush-script SVG** layered behind typography and a monochrome logo row.

### 6. Scroll-Scrubbed 7-Card Parabolic Arc Fan Deck
- Centered mixed-font display heading with an animated micro-icon above it.
- **Archetype 3 Abstract Cards**: 7 tall rounded portrait cards (`border-radius: 28px`) layered in a symmetric z-index pyramid (center `z: 4` on top → outer edges `z: 1`).
- As the user scrolls into the section, cards scrub smoothly from a compact stacked origin into a **curved playing-card fan** (`rotate: -24° → +24°`, parabolic `translateY` drop-off). Hovering any card elevates and gently spreads neighbors.
- Anchor the bottom edge of this section with a soft **radial accent ambient glow** (`#E8FDA4` / `#D1FF07` at 30–55% opacity) foreshadowing the footer stage.

### 7. Beveled Accent-Framed Monumental Footer Stage
- Wrap a full-width dark olive stage (`#252C1C`) inside a thick **vibrant accent outer frame (`#D1FF07`, `16px–24px` border)** with **chamfered bottom-left and bottom-right corner tabs** housing legal/copyright links (echoing the notched geometry of Section 4).
- Subtle topographic contour line SVG background (`opacity: 0.05`), centered SVG signature + mixed-font monumental statement, central cutout subject anchored to bottom center, symmetrical left/right nav columns, monochrome partner ticker, and a **kinetic slot-machine rolling-text CTA button** overlapping lower center.

---

## Single-Go Implementation Workflow

1. **Set Design Tokens First**: Copy CSS custom properties from [references/visual-tokens.md](./references/visual-tokens.md) and load the paired Display Serif + Condensed/Geometric Sans web fonts before authoring components. If the user specifies a brand palette, swap ONLY the ground, surface, and electric-accent tokens—keep luminance contrast and dark↔light pacing identical.
2. **Enforce Sticky & Scroll Safety**:
   - NEVER put `overflow: hidden` or `overflow-x: hidden` on `html`, `body`, or any ancestor wrapping sticky/pinned sections—always use `overflow-x: clip`.
   - Animate GPU-composited properties only (`transform`, `opacity`, `clip-path`, `stroke-dashoffset`) and apply `will-change: transform` sparingly to actively scrubbed tracks and fan cards.
3. **Wire Smooth Scroll + Scrubbed Timelines**: Follow [references/scroll-choreography.md](./references/scroll-choreography.md) to bind horizontal pinning, continuous RGB background morphing, fan-deck unfurling, multi-depth `data-speed` parallax, and kinetic rolling buttons.
4. **Build Mobile & Reduced-Motion Fallbacks**:
   - Below `768px`: Disable horizontal scroll-pinning (`ScrollTrigger.matchMedia`) and convert the editorial collage to native touch horizontal scroll (`overflow-x: auto; scroll-snap-type: x mandatory`); reduce the 7-card fan to 5 tighter cards or swipeable carousel; collapse the 4-column notched grid to 1–2 columns with zero vertical brick stagger.
   - Wrap motion timelines in `@media (prefers-reduced-motion: reduce)` / `matchMedia` guards so static final layouts render cleanly without scrub animation.

---

## Pre-Delivery Verification Checklist

Before finishing, verify every item:
- [ ] Horizontal pinned gallery scrolls smoothly with zero horizontal page scrollbar bleed (`overflow-x: clip`).
- [ ] Background color interpolates continuously dark → mid → light AND header contrast flips cleanly without unreadable text.
- [ ] Chamfered/notched wireframe cards show crisp `1px` outlines and aligned exterior bottom-right labels across all breakpoints.
- [ ] 7-card parabolic fan unfurls smoothly on scroll, maintains center-top z-index pyramid, and responds to pointer hover without clipping.
- [ ] Concave arch seam cleanly joins dark and light sections with foreground media breaking across the seam.
- [ ] All CTA buttons include the dual-span vertical rolling-text hover micro-interaction.
- [ ] Mobile (`390px`) and `prefers-reduced-motion` states remain fully legible and navigable.
