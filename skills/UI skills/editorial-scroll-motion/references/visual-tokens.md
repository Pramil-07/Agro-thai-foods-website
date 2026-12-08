# Visual Tokens, Mixed Typography & Brand Swapping System

Exact color, typography, spacing, and surface tokens extracted from the reference design system—structured so any agent can reproduce the exact signature aesthetic OR swap into any brand palette without losing editorial contrast.

---

## 1. Core CSS Custom Properties (Reference Palette)

```css
:root {
  /* Ground & Surface Cadence */
  --bg-hero-olive:   #242C1E; /* Deep forest olive — Hero & Manifesto */
  --bg-morph-mid:    #7C7F73; /* Mid sage-gray — Horizontal scroll midpoint */
  --bg-morph-stone:  #D8DBCF; /* Warm stone — Horizontal scroll exit */
  --bg-cream:        #F3F4E8; /* Warm off-white — Light editorial & Socials */
  --bg-obsidian:     #0E1012; /* Pitch charcoal — Notched wireframe grid */
  --bg-footer-olive: #252C1C; /* Deep olive stage — Monumental footer */

  /* Electric Signature Accent */
  --accent-lime:     #D1FF07; /* Primary CTA, SVG signatures, serif emphasis, footer frame */
  --accent-glow:     #E8FDA4; /* Soft ambient radial glow above footer */

  /* Ink & Wireframe Lines */
  --ink-dark:        #141710; /* Primary text on warm cream & lime buttons */
  --ink-light:       #F3F4E8; /* Primary text on dark olive & obsidian */
  --ink-muted-dark:  rgba(20, 23, 16, 0.62);
  --ink-muted-light: rgba(243, 244, 232, 0.68);
  --wireframe-line:  rgba(255, 255, 255, 0.22);

  /* Mixed Editorial Font Stack */
  --font-sans:  "Plus Jakarta Sans", "Barlow Condensed", "Helvetica Neue", sans-serif;
  --font-serif: "Instrument Serif", "Cormorant Garamond", "Playfair Display", Georgia, serif;

  /* Radii & Spacing */
  --radius-sharp: 2px;   /* Archival editorial collage photos & telemetry badges */
  --radius-btn:   8px;   /* Square-rounded CTAs & menu toggle */
  --radius-card:  12px;  /* Chamfered wireframe tech card corners */
  --radius-fan:   28px;  /* 7-card parabolic social fan deck */
}
```

### Brand Palette Swapping Guide
When adapting this aesthetic to a different brand, preserve **exact luminance relationships** (dark ground `< 18% L`, light warm neutral `> 92% L`, electric high-saturation accent):
- **Motorsports / Performance**: Dark `#242C1E`, Light `#F3F4E8`, Accent `#D1FF07` (Reference)
- **Luxury Fashion / Architecture**: Dark `#1B1917`, Light `#F6F3EE`, Accent `#E55B3C` or `#C9FF2E`
- **AI / Deep-Tech / Hardware**: Dark `#0C1017`, Light `#F2F4F7`, Accent `#00F0FF` or `#B8FF00`
- **Audio / Creative Studio**: Dark `#16121C`, Light `#F5F2F8`, Accent `#FF4D2E`

---

## 2. Mixed-Font Monumental Typography System

The defining visual signature is **mixing Heavy Geometric/Condensed Sans with Razor-Sharp High-Contrast Display Serif inside the exact same headline**, highlighting 1–3 key emotional words in the serif + electric accent.

### Recommended Google Fonts Pairings
- **Primary**: `Barlow Condensed` (700/800) or `Syne` (700/800) + `Instrument Serif` (400) or `Cormorant Garamond` (500/600)
- **Body**: `Plus Jakarta Sans` or `Inter` (400/500/600)

```css
/* Monumental Manifesto (Section 1) */
.manifesto-title {
  font-family: var(--font-sans);
  font-size: clamp(44px, 6.2vw, 108px);
  font-weight: 800;
  line-height: 0.94;
  letter-spacing: -0.03em;
  text-transform: uppercase;
  text-align: center;
  color: var(--ink-light);
}
.manifesto-title em {
  font-family: var(--font-serif);
  font-style: normal;
  font-weight: 400;
  color: var(--accent-lime);
  letter-spacing: -0.02em;
}

/* Section Mixed Display H2 ("HELMETS HALL OF FAME", "WHAT'S UP ON SOCIALS") */
.mixed-h2 {
  font-family: var(--font-sans);
  font-size: clamp(38px, 4.6vw, 76px);
  font-weight: 800;
  line-height: 0.95;
  letter-spacing: -0.03em;
  text-transform: uppercase;
  margin: 0;
}
.mixed-h2 em {
  display: block; /* Or inline for single-line lockups */
  font-family: var(--font-serif);
  font-style: normal;
  font-weight: 400;
  letter-spacing: -0.02em;
}
```

---

## 3. Adaptive Fixed Header Specification

- Height `72px`, `padding: 16px 32px`, `position: fixed; inset: 0 0 auto 0; z-index: 60;`.
- **Top-Left Stacked Wordmark**: Line 1 in Serif (`font-family: var(--font-serif); font-size: 24px; line-height: 0.85`), Line 2 in Heavy Sans (`font-family: var(--font-sans); font-size: 22px; font-weight: 800; line-height: 0.85`). Switches `#F3F4E8` ↔ `#141710` with `.is-light-surface`.
- **Top-Right Controls**: Electric accent `STORE` button (`height: 44px; padding: 0 20px; border-radius: 8px`) + square menu toggle (`44px × 44px; border-radius: 8px; background: #F3F4E8` on dark; `background: transparent; border: 1px solid #141710` on light).

---

## 4. Beveled Accent-Framed Monumental Footer Stage

Wraps the dark olive stage (`#252C1C`) inside an electric lime outer border (`#D1FF07`) with **chamfered bottom-left and bottom-right corner tabs** echoing the notched card geometry.

```html
<footer class="monumental-footer">
  <div class="footer-stage">
    <!-- Subtle topographic contour SVG texture (opacity: 0.05) -->
    <div class="footer-topo" aria-hidden="true"></div>

    <div class="footer-hero-copy">
      <svg class="footer-sig" viewBox="0 0 180 48" aria-hidden="true">
        <path data-stroke-draw d="M10 38 C50 10, 120 4, 170 22" fill="none" stroke="var(--accent-lime)" stroke-width="2.5" />
      </svg>
      <h2 class="manifesto-title">ALWAYS <em>BRINGING</em><br/>THE <em>FIGHT.</em></h2>
    </div>

    <div class="footer-columns">
      <nav class="footer-col">
        <span class="footer-label">PAGES</span>
        <a href="#">Home</a>
        <a href="#">Showcase</a>
        <a href="#">Journal</a>
        <a href="#" class="is-accent">Store</a>
      </nav>

      <div class="footer-center-subject">
        <img src="footer-cutout.png" alt="" />
        <a href="#" class="btn-kinetic footer-cta">
          <span class="btn-roll"><span>BUSINESS ENQUIRIES ↱</span><span>BUSINESS ENQUIRIES ↱</span></span>
        </a>
      </div>

      <nav class="footer-col">
        <span class="footer-label">FOLLOW ON</span>
        <a href="#">Instagram</a>
        <a href="#">YouTube</a>
        <a href="#">TikTok</a>
        <a href="#">X / Twitter</a>
      </nav>
    </div>

    <!-- Bottom chamfered corner tabs -->
    <div class="footer-legal-left">© 2026 Brand. All rights reserved.</div>
    <div class="footer-legal-right">
      <a href="#">PRIVACY POLICY</a>
      <a href="#">TERMS</a>
    </div>
  </div>
</footer>
```

```css
.monumental-footer {
  background: var(--accent-lime);
  padding: 0 20px 0;
}
.footer-stage {
  position: relative;
  background: var(--bg-footer-olive);
  border-radius: 28px 28px 0 0;
  padding: clamp(64px, 7vw, 112px) clamp(24px, 4vw, 64px) 0;
  overflow: hidden;
  color: var(--ink-light);
}
.footer-legal-left,
.footer-legal-right {
  position: absolute;
  bottom: 0;
  background: var(--accent-lime);
  color: var(--ink-dark);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 12px 28px;
}
.footer-legal-left {
  left: 0;
  clip-path: polygon(0 0, calc(100% - 22px) 0, 100% 100%, 0 100%);
  padding-right: 44px;
}
.footer-legal-right {
  right: 0;
  clip-path: polygon(22px 0, 100% 0, 100% 100%, 0 100%);
  padding-left: 44px;
  display: flex;
  gap: 20px;
}
```
