# Abstract Card Archetypes — Production Patterns

Four sculptural card systems extracted directly from high-craft editorial showcases. Combine across sections to break repetitive grid monotony.

---

## Archetype 1: Freeform Archival Collage Cards (Horizontal Track)

Used inside the pinned horizontal editorial canvas. Zero borders, zero drop-shadows, razor-sharp corners (`0–2px`), asymmetric sizes, and curated vertical offsets that read like a museum exhibition wall.

### Visual Rules
- **Micro Top-Left Archive Caption**: `10px–11px` uppercase monospace/grotesk, `letter-spacing: 0.08em`, `opacity: 0.72`, `margin-bottom: 10px` (format: `LOCATION, YEAR` or `PROJECT_01`).
- **Color vs. Archival Monochrome Pairing**: Alternate full-saturation hero frames (`width: 34vw–42vw`) with muted archival prints (`width: 15vw–20vw`, `filter: grayscale(100%) sepia(14%) contrast(0.92); opacity: 0.78`). Hovering an archival card smoothly restores full color (`transition: filter 0.45s ease, opacity 0.45s ease`).
- **Staggered Vertical Lanes**: Assign each cluster an explicit vertical anchor (`align-self: flex-start`, `center`, or `flex-end` with custom `margin-top` offsets) rather than uniform rows.
- **Floating Pull-Quote + Inline Signature**: Interleave 2–3 line serif quotes (`font-size: clamp(22px, 2vw, 32px)`, bold emphasis on 2 key words) with a `100px` wide SVG stroke signature directly between cards.
- **Miniature Telemetry Badge**: Optional crisp hairline badge below select cards (`display: inline-flex; border: 1px solid currentColor; opacity: 0.5; border-radius: 2px;`): `[ 1 | icon ]`.

```html
<div class="collage-track">
  <!-- Column Cluster A: Stacked top + bottom archival pair -->
  <div class="collage-col" style="padding-top: 8vh; gap: 6vh;">
    <figure class="editorial-card editorial-card--sm">
      <figcaption class="editorial-cap">QATAR, 2024</figcaption>
      <img src="card-1.jpg" alt="" />
    </figure>
    <figure class="editorial-card editorial-card--sm editorial-card--archival" style="margin-left: 7vw;">
      <figcaption class="editorial-cap">ARCHIVE GALA, 2024</figcaption>
      <img src="card-2.jpg" alt="" />
    </figure>
  </div>

  <!-- Column Cluster B: Pull-quote above Hero full-color frame -->
  <div class="collage-col" style="padding-top: 6vh; gap: 5vh;">
    <blockquote class="editorial-quote">
      It doesn't matter <strong>where</strong> you start,
      it's <strong>how</strong> you progress from there.
      <svg class="inline-sig" viewBox="0 0 120 32" aria-hidden="true">
        <path d="M4 24 C28 12, 62 4, 114 14" fill="none" stroke="var(--accent-lime)" stroke-width="2" />
      </svg>
    </blockquote>
    <figure class="editorial-card editorial-card--hero">
      <figcaption class="editorial-cap">MIAMI GP, 2024</figcaption>
      <img src="hero-frame.jpg" alt="" />
    </figure>
  </div>

  <!-- Column Cluster C: Top archival + Bottom square with telemetry badge -->
  <div class="collage-col" style="padding-top: 10vh; gap: 10vh;">
    <figure class="editorial-card editorial-card--xs editorial-card--archival">
      <figcaption class="editorial-cap">MONACO, 2023</figcaption>
      <img src="card-3.jpg" alt="" />
    </figure>
    <figure class="editorial-card editorial-card--md" style="margin-left: 6vw;">
      <figcaption class="editorial-cap">BRITAIN, 2025</figcaption>
      <img src="card-4.jpg" alt="" />
      <div class="telemetry-badge"><span>1</span><span>⚑</span></div>
    </figure>
  </div>
</div>
```

```css
.collage-track {
  display: flex;
  align-items: stretch;
  gap: clamp(48px, 6vw, 110px);
  padding: 0 12vw;
  height: 100vh;
  width: max-content;
  will-change: transform;
}
.collage-col {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}
.editorial-card { margin: 0; }
.editorial-card img {
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
  border-radius: 2px;
}
.editorial-card--xs { width: clamp(180px, 13vw, 240px); }
.editorial-card--sm { width: clamp(220px, 16vw, 300px); }
.editorial-card--md { width: clamp(260px, 19vw, 340px); }
.editorial-card--hero { width: clamp(400px, 34vw, 620px); }

.editorial-card--archival img {
  filter: grayscale(100%) sepia(14%) contrast(0.92);
  opacity: 0.78;
  transition: filter 0.45s ease, opacity 0.45s ease;
}
.editorial-card--archival:hover img {
  filter: grayscale(0%) sepia(0%) contrast(1);
  opacity: 1;
}
.editorial-cap {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.7;
  margin-bottom: 10px;
}
.editorial-quote {
  font-family: var(--font-serif);
  font-size: clamp(22px, 1.9vw, 32px);
  line-height: 1.22;
  max-width: 380px;
  margin: 0;
}
.telemetry-badge {
  display: inline-flex;
  margin-top: 14px;
  border: 1px solid currentColor;
  border-radius: 2px;
  opacity: 0.55;
  font-size: 12px;
}
.telemetry-badge span { padding: 6px 14px; }
.telemetry-badge span + span { border-left: 1px solid currentColor; }
```

---

## Archetype 2: Chamfered / Notched Wireframe Tech Cards (Staggered Dark Grid)

Architectural dark-mode showcase cards (`#0E1012`) featuring a crisp `1px` hairline outline with a **45° beveled bottom-right cutout notch** where the product title (white) + year/index (`#D1FF07`) sit cleanly in the recessed exterior space.

### Brick-Staggered 4-Column Grid Layout
- Columns 1 & 3 start at `Y = 0`.
- Columns 2 & 4 drop downward by `clamp(120px, 14vw, 210px)` via `:nth-child(4n + 2), :nth-child(4n + 4)` (or explicit column stacks) to produce an asymmetric sculptural cadence.

### Exact SVG Wireframe Border with Chamfered Notch
Using an overlay `<svg preserveAspectRatio="none">` guarantees a razor-sharp `1px` stroke around the exact beveled notch (pure CSS `clip-path` alone clips borders on the diagonal edge—SVG stroke solves this cleanly).

```html
<div class="notched-grid">
  <article class="notched-card">
    <!-- Crisp 1px SVG perimeter with bottom-right chamfered recess -->
    <svg class="notched-frame" viewBox="0 0 360 390" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M12,1 H348 Q359,1 359,12 V340 Q359,351 348,351 H228 Q218,351 210,359 L188,381 Q180,389 170,389 H12 Q1,389 1,378 V12 Q1,1 12,1 Z"
        fill="rgba(255,255,255,0.015)"
        stroke="rgba(255,255,255,0.22)"
        stroke-width="1"
        vector-effect="non-scaling-stroke"
      />
    </svg>

    <div class="notched-media">
      <img src="object-cutout.png" alt="Season 2025" />
    </div>

    <!-- Exterior label nestled into the bottom-right chamfered recess -->
    <div class="notched-meta">
      <span class="notched-title">Season</span>
      <span class="notched-year">2025</span>
    </div>
  </article>
</div>
```

```css
.notched-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(20px, 2.2vw, 32px);
  max-width: 1680px;
  margin: 0 auto;
  padding: 0 clamp(20px, 3vw, 48px);
}
/* Brick stagger: offset columns 2 & 4 downward on desktop */
@media (min-width: 1024px) {
  .notched-card:nth-child(4n + 2),
  .notched-card:nth-child(4n + 4) {
    transform: translateY(clamp(120px, 13vw, 210px));
  }
}

.notched-card {
  position: relative;
  aspect-ratio: 360 / 390;
  display: grid;
  place-items: center;
  cursor: pointer;
}
.notched-frame {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  transition: opacity 0.35s ease;
}
.notched-frame path {
  transition: stroke 0.35s ease, fill 0.35s ease;
}
.notched-card:hover .notched-frame path {
  stroke: var(--accent-lime);
  fill: rgba(209, 255, 7, 0.03);
}
.notched-media {
  width: 72%;
  height: 72%;
  display: grid;
  place-items: center;
  transform: translateY(-10px);
  transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}
.notched-card:hover .notched-media {
  transform: translateY(-18px) scale(1.06);
}
.notched-media img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.notched-meta {
  position: absolute;
  right: 4px;
  bottom: 4px;
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
}
.notched-title { color: #FFFFFF; }
.notched-year { color: var(--accent-lime); font-variant-numeric: tabular-nums; }

@media (max-width: 1023px) {
  .notched-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 560px) {
  .notched-grid { grid-template-columns: 1fr; }
}
```

---

## Archetype 3: 7-Card Layered Parabolic Arc Fan Deck

A tactile playing-card fan of 7 rounded portrait cards (`border-radius: 28px`) where the center card commands the highest `z-index` and outer cards cascade downward along a parabolic curve while tilting symmetrically outward.

### Exact Geometry Formula (`i ∈ [-3, -2, -1, 0, +1, +2, +3]`)
- **Horizontal Spread**: `x = i * 165px` (or `i * 11vw`, creating ~22% card overlap)
- **Parabolic Vertical Drop**: `y = (i * i) * 18px` (`0px`, `18px`, `72px`, `162px`)
- **Rotation Angle**: `rot = i * 7.5deg` (`-22.5°`, `-15°`, `-7.5°`, `0°`, `+7.5°`, `+15°`, `+22.5°`)
- **Z-Index Pyramid**: `z = 10 - Math.abs(i)` (`7, 8, 9, 10, 9, 8, 7`)

```html
<section class="fan-section">
  <div class="fan-header">
    <div class="fan-icon" aria-hidden="true">◎</div>
    <h2 class="mixed-h2">WHAT'S UP <em>ON SOCIALS</em></h2>
  </div>

  <div class="fan-stage" data-fan-deck>
    <!-- 7 cards indexed -3 to +3 -->
    <a class="fan-card" data-fan-index="-3" href="#"><img src="s1.jpg" alt="" /></a>
    <a class="fan-card" data-fan-index="-2" href="#"><img src="s2.jpg" alt="" /></a>
    <a class="fan-card" data-fan-index="-1" href="#"><img src="s3.jpg" alt="" /></a>
    <a class="fan-card" data-fan-index="0"  href="#"><img src="s4.jpg" alt="" /></a>
    <a class="fan-card" data-fan-index="1"  href="#"><img src="s5.jpg" alt="" /></a>
    <a class="fan-card" data-fan-index="2"  href="#"><img src="s6.jpg" alt="" /></a>
    <a class="fan-card" data-fan-index="3"  href="#"><img src="s7.jpg" alt="" /></a>
  </div>
</section>
```

```css
.fan-section {
  position: relative;
  padding: 120px 24px 160px;
  background: var(--bg-cream);
  overflow-x: clip;
  text-align: center;
}
/* Luminous acid-lime bottom ambient glow bleeding into footer */
.fan-section::after {
  content: "";
  position: absolute;
  left: 0; right: 0; bottom: 0;
  height: 220px;
  background: linear-gradient(to top, rgba(209, 255, 7, 0.42) 0%, rgba(232, 253, 164, 0.14) 55%, transparent 100%);
  pointer-events: none;
}
.fan-stage {
  position: relative;
  height: clamp(420px, 52vw, 620px);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  margin-top: -28px; /* Center card gently overlaps bottom of headline */
}
.fan-card {
  position: absolute;
  width: clamp(210px, 20vw, 340px);
  aspect-ratio: 3 / 4.4;
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 24px 48px rgba(14, 16, 18, 0.16);
  transform-origin: center 85%;
  will-change: transform;
  transition: box-shadow 0.35s ease;
}
.fan-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}
.fan-card:hover {
  z-index: 20 !important;
  box-shadow: 0 32px 64px rgba(14, 16, 18, 0.28);
}
.fan-card:hover img { transform: scale(1.06); }
```

---

## Archetype 4: Curved-Seam Multi-Depth Floating Parallax Collage

Breaks the monotony of horizontal section bands by combining:
1. A full-width **concave SVG arch divider** transitioning from dark (`#0E1012`) to warm cream (`#F3F4E8`).
2. A **hero media frame positioned with negative top margin (`margin-top: -110px`)** so it physically crosses the curved seam.
3. Secondary floating product cards (`data-speed="-0.15"`, `data-speed="0.22"`, `data-speed="0.35"`) gliding vertically at distinct parallax velocities across generous negative space.

```html
<section class="seam-collage">
  <!-- Concave arch cutting upward into the dark section above -->
  <svg class="seam-arch" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0,0 Q720,120 1440,0 L1440,120 L0,120 Z" fill="var(--bg-cream)" />
  </svg>

  <div class="seam-grid">
    <div class="seam-copy">
      <span class="eyebrow">STORE COLLECTION</span>
      <h2 class="mixed-h2">WORLD DRIVERS' <em>CHAMPION</em></h2>
      <p>Celebrate every milestone with tactile archival objects crafted to last.</p>
      <a href="#" class="btn-kinetic">
        <span class="btn-roll"><span>VISIT THE STORE ↱</span><span>VISIT THE STORE ↱</span></span>
      </a>
    </div>

    <div class="seam-visuals">
      <img class="seam-hero" data-speed="-0.08" src="lifestyle-hero.jpg" alt="" />
      <img class="seam-float-right" data-speed="0.22" src="detail-card.jpg" alt="" />
      <img class="seam-float-center" data-speed="0.34" src="product-float.png" alt="" />
    </div>
  </div>
</section>
```
