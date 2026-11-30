---
name: editorial-motion-web
description: Designs and implements high-contrast, editorial-style luxury websites featuring oversized display typography layered behind focal hero imagery, generous architectural whitespace, scroll-linked parallax depth, and dramatic hover-inverting pill/banner CTAs. Framework-agnostic (supports Vanilla HTML/CSS/JS, React/Next.js + Framer Motion, Vue, Svelte, etc.) and automatically adapts color palettes, fonts, and imagery to any target brand or industry while preserving pacing and motion choreography.
---

# Editorial Motion Web Design System

Use this skill whenever building brand showcases, boutique e-commerce storefronts, flagship product launches, creative studios, or editorial landing pages that call for tactile luxury, dramatic typographic scale, unhurried scroll rhythm, and crisp interactive state inversions.

---

## 1. Framework & Stack Selection (Framework-Agnostic)

This design system works in **any web framework**. Before generating code:
1. **Check the user's request or workspace** for an existing stack (e.g., Next.js, React, Vue, Svelte, Astro, or plain HTML/CSS).
2. **If the user does not specify a framework or is unsure**, recommend and default to one of two clean paths based on project complexity:
   - **Static / Lightweight Showcase:** Semantic **HTML5 + Modern CSS (Custom Properties, Grid/Flexbox, `clamp()`) + Vanilla JS (`IntersectionObserver` / scroll-driven animations)**. Zero build overhead, ultra-fast load times.
   - **Interactive Web App / E-Commerce:** **React / Next.js + Tailwind CSS + Framer Motion** (`useScroll`, `useTransform`, `motion.*`) for effortless hardware-accelerated scroll parallax and state transitions.
3. Briefly state the chosen stack and ask if they prefer a different framework before or alongside generating the implementation.

---

## 2. Core Visual Architecture & Layout Rhythm

Maintain a calm, gallery-like vertical progression where every visual anchor gets room to breathe.

### A. Sticky Minimal Header
- **Structure:** Full-width persistent top bar (`height: 64px–80px`, `padding: 0 clamp(1.25rem, 4vw, 3.5rem)`), transparent or subtly blended over the canvas (`z-index: 50`).
- **Left Slot:** Compact brand crest, monogram, or circular emblem (`36px–48px`).
- **Center Slot:** 2–4 ultra-clean uppercase micro-links (`font-size: 0.75rem`, `letter-spacing: 0.14em`, `gap: 2.5rem`).
- **Right Slot:** Utility action (`CART (0)`, `MENU`, or `INQUIRE`) with subtle icon + uppercase label.

### B. Layered Editorial Hero (Above the Fold)
- **Composition:** A centered vertical focal product/subject image layered **in front of** (`z-index: 2`) an edge-to-edge oversized display wordmark (`z-index: 1`).
- **Typography Scale:** The background display headline spans `85vw–95vw` using fluid sizing (`font-size: clamp(4.5rem, 16vw, 18rem)`, `line-height: 0.9`, `letter-spacing: -0.03em`).
- **Primary Micro-CTA:** Centered directly beneath the focal product with `2rem–3rem` clearance: a crisp, low-profile rectangular outline button (`padding: 0.75rem 1.75rem`, `border: 1px solid var(--ink-primary)`, `font-size: 0.875rem`).

### C. Asymmetric Narrative & Media Cadence
Alternate narrative beats with generous vertical spacing (`padding-block: clamp(5rem, 12vw, 10rem)`):
1. **Offset Story Block:** Left- or right-aligned narrow editorial column (`max-width: 38ch`) with an understated serif subheading (`clamp(1.25rem, 2vw, 1.75rem)`) and relaxed body copy (`line-height: 1.65`).
2. **Framed Media & Stamp Overlay:** High-resolution atmospheric photography paired with a circular rotating or static crest/seal badge overlapping a corner (`top-right` or `bottom-left`).
3. **High-Contrast Dark Feature Card:** A solid dark surface (`--surface-inverse`) showcasing a secondary product angle or collection preview, accompanied by a clean title (`Our Craft` / `The Collection`) and a subtle `Read More →` text link aligned to the baseline.
4. **Editorial Pull-Quote / Endorsement Block:** Large centered or wide-measure serif statement (`clamp(1.5rem, 3.2vw, 2.75rem)`, `max-width: 28ch`, `line-height: 1.25`) followed by an attribution row (circular avatar, name, role/title, and secondary quote/logo).

### D. Monumental Hover-Inverting Closing CTA & Compact Footer
- **Closing Action Zone:** Full-bleed dark band (`--surface-inverse`) housing a massive, full-width pill/stadium interactive button (`border-radius: 9999px`, `height: clamp(140px, 24vw, 280px)`, `width: min(94vw, 1440px)`).
  - Inside the pill: giant italic or high-contrast display serif text (`clamp(3.5rem, 11vw, 11rem)`).
- **Compact Structured Footer:** Directly beneath the closing CTA on `--surface-inverse`, separated by a hairline border (`1px solid rgba(255,255,255,0.15)`), featuring left-aligned nav links, center/right legal or age/compliance micro-copy (`0.6875rem`, tracked uppercase), and creator attribution.

---

## 3. Adaptive Theme System (Palette & Typography)

Always **adapt the color palette, font pairing, and imagery** to match the user's specific brand, product, and industry—never hardcode wine imagery or fixed colors when building for another domain.

### Suggested Palettes by Industry Mood
Choose or customize a 5-token system (`--bg-canvas`, `--ink-primary`, `--ink-muted`, `--surface-inverse`, `--accent-subtle`):

| Brand Archetype | `--bg-canvas` (Light) | `--ink-primary` | `--ink-muted` | `--surface-inverse` | `--accent-subtle` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Heritage Vineyard / Artisanal Spirits** | `#F5F4F0` (Warm Alabaster) | `#111111` (Obsidian) | `#5C5B57` (Warm Slate) | `#0D0D0D` (Charcoal Black) | `#B86B35` (Terracotta Foil) |
| **Specialty Coffee / Craft Roastery** | `#F3EFEA` (Unbleached Paper) | `#1A1412` (Espresso Roast) | `#6B5E57` (Crema Taupe) | `#140F0D` (Deep Roast) | `#9E5A32` (Copper) |
| **Botanical Skincare / Clean Beauty** | `#F6F5F1` (Oat Milk) | `#18201B` (Deep Forest) | `#5E6962` (Sage Ash) | `#121915` (Botanical Night) | `#8A9A86` (Eucalyptus) |
| **Architectural Studio / Furniture** | `#F2F2F0` (Raw Plaster) | `#141414` (Carbon) | `#666666` (Concrete) | `#0F0F0F` (Matte Black) | `#7A7267` (Bronze) |
| **Haute Horology / Minimalist Tech** | `#F7F7F8` (Cool Titanium) | `#0B0C0E` (Anodized Black) | `#5A6069` (Steel Gray) | `#08090B` (Void Black) | `#3B5998` (Cobalt Glint) |

### Suggested Font Pairings (Editorial Serif + Crisp Utility Sans)
Pair a **high-contrast display serif** (with expressive italics) for headlines and the monumental pill CTA with a **clean geometric/humanist sans-serif** for navigation, buttons, and body prose:
- **Classic Luxury:** *Cormorant Garamond* (Regular & Italic) + *Plus Jakarta Sans* or *Inter*
- **Modern Editorial:** *Playfair Display* or *Instrument Serif* + *DM Sans*
- **Architectural / Avant-Garde:** *Bodoni Moda* or *Newsreader* + *Space Grotesk* or *Archivo*

---

## 4. Motion Choreography & Implementation Patterns

Motion in this design system is **restrained, physical, and tactile**—no bouncy springs, no gratuitous particle effects, and no distracting auto-playing loops. Every movement is tied to either **scroll progress** or **deliberate pointer hover**.

### Pattern 1: Scroll-Linked Parallax Depth (Hero Bottle / Product vs. Typography)
As the user scrolls down from the hero, the central product image moves at a slightly different vertical rate (`y` offset) than the oversized background typography, creating physical foreground/background separation.

#### CSS / Vanilla JS Implementation
```css
.hero-stage {
  position: relative;
  min-height: 100svh;
  display: grid;
  place-items: center;
  overflow: clip;
}

.hero-wordmark {
  position: relative;
  z-index: 1;
  font-family: var(--font-display);
  font-size: clamp(4.5rem, 16.5vw, 18rem);
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 0.9;
  color: var(--ink-primary);
  user-select: none;
  will-change: transform;
  transform: translate3d(0, calc(var(--scroll-y, 0px) * 0.12), 0);
}

.hero-subject {
  position: absolute;
  z-index: 2;
  max-height: 68svh;
  width: auto;
  object-fit: contain;
  pointer-events: none;
  will-change: transform;
  transform: translate3d(0, calc(var(--scroll-y, 0px) * -0.18), 0);
}
```

```javascript
// Lightweight rAF scroll listener (respects prefers-reduced-motion)
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!prefersReduced) {
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--scroll-y', `${window.scrollY}px`);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}
```

#### React + Framer Motion Implementation
```tsx
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export function EditorialHero({ title, imageSrc, imageAlt, ctaLabel }: HeroProps) {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Foreground subject rises slightly faster than background display text
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const subjectY = useTransform(scrollYProgress, [0, 1], ["0%", "-22%"]);

  return (
    <section ref={containerRef} className="relative min-h-svh flex flex-col items-center justify-center overflow-clip px-6">
      <motion.h1
        style={{ y: textY }}
        className="relative z-10 font-serif text-[clamp(4.5rem,16.5vw,18rem)] leading-[0.9] tracking-[-0.03em] text-center select-none"
      >
        {title}
      </motion.h1>

      <motion.img
        src={imageSrc}
        alt={imageAlt}
        style={{ y: subjectY }}
        className="absolute z-20 max-h-[66svh] w-auto object-contain pointer-events-none drop-shadow-2xl"
      />

      <a
        href="#collection"
        className="relative z-30 mt-12 border border-current px-7 py-3 text-sm tracking-wide transition-colors duration-300 hover:bg-neutral-950 hover:text-neutral-50"
      >
        {ctaLabel}
      </a>
    </section>
  );
}
```

---

### Pattern 2: High-Contrast Pill CTA Hover Inversion (`Buy Wine` Signature Interaction)
On the dark closing section (`--surface-inverse`), the monumental pill button rests as a **solid bright light pill (`#FFFFFF` / `--bg-canvas`) with dark ink (`#111111`)**. On pointer hover or keyboard focus-visible, it smoothly inverts into a **transparent/dark pill with a crisp `2px` light border and light/muted display serif text**.

#### CSS Implementation (Works Everywhere)
```css
.closing-cta-zone {
  background-color: var(--surface-inverse, #0a0a0a);
  padding: clamp(4rem, 10vw, 8rem) clamp(1rem, 3vw, 2.5rem);
  display: flex;
  justify-content: center;
  align-items: center;
}

.monumental-pill-cta {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 1480px;
  min-height: clamp(130px, 22vw, 260px);
  padding: 1.5rem 3rem;
  border-radius: 9999px;

  /* Default Resting State: Solid Light Pill on Dark Canvas */
  background-color: var(--bg-canvas, #ffffff);
  color: var(--ink-primary, #111111);
  border: 2px solid var(--bg-canvas, #ffffff);

  font-family: var(--font-display);
  font-style: italic;
  font-size: clamp(3.25rem, 11.5vw, 11.5rem);
  font-weight: 400;
  line-height: 1;
  letter-spacing: -0.02em;
  text-decoration: none;
  cursor: pointer;

  transition:
    background-color 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Hover & Focus State: Dark Hollow Pill with Crisp White Border */
.monumental-pill-cta:hover,
.monumental-pill-cta:focus-visible {
  background-color: transparent;
  color: rgba(255, 255, 255, 0.88);
  border-color: var(--bg-canvas, #ffffff);
  transform: scale(0.992);
}

.monumental-pill-cta:active {
  transform: scale(0.982);
}
```

#### React + Framer Motion Implementation
```tsx
import { motion } from "framer-motion";

export function MonumentalPillCTA({ label, href }: { label: string; href: string }) {
  return (
    <section className="bg-[#0a0a0a] px-4 sm:px-8 py-20 sm:py-32 flex justify-center">
      <motion.a
        href={href}
        initial={false}
        whileHover={{ scale: 0.992 }}
        whileTap={{ scale: 0.982 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="group flex items-center justify-center w-full max-w-[1480px] min-h-[140px] sm:min-h-[240px] rounded-full border-2 border-[#f5f4f0] bg-[#f5f4f0] text-[#111111] hover:bg-transparent hover:text-[#f5f4f0]/90 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] px-8"
      >
        <span className="font-serif italic text-[clamp(3.25rem,11.5vw,11.5rem)] leading-none tracking-[-0.02em]">
          {label}
        </span>
      </motion.a>
    </section>
  );
}
```

---

### Pattern 3: Editorial Content Reveal (Subtle Entrance)
Narrative paragraphs, vineyard/craft photography, and endorsement blocks gently settle into place once as they enter the viewport (`opacity: 0 → 1` and `translateY: 24px → 0`), using a smooth deceleration curve `cubic-bezier(0.22, 1, 0.36, 1)` over `0.7s`.

```css
.editorial-reveal {
  opacity: 0;
  transform: translateY(24px);
  transition:
    opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
}

.editorial-reveal.is-visible {
  opacity: 1;
  transform: translateY(0);
}

@media (prefers-reduced-motion: reduce) {
  .editorial-reveal {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
```

---

## 5. Quality & Accessibility Checklist

Before finalizing any generated page using this skill, verify:
- [ ] **Responsive Scale:** Oversized display text (`clamp()`) never overflows horizontally on mobile (`375px`) or ultra-wide (`2560px`) screens.
- [ ] **Foreground Readability:** The hero product cutout or image has sufficient contrast and clean edges against the background display typography behind it.
- [ ] **Keyboard & Reduced Motion:** Both the hero outline button and the monumental pill CTA have visible `:focus-visible` states, and all scroll parallax / reveal transforms disable cleanly under `@media (prefers-reduced-motion: reduce)`.
- [ ] **Brand Adaptation:** Colors, typography, imagery, and copy authentically reflect the user's specific industry rather than generic placeholder filler.