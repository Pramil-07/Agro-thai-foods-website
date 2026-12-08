# Scroll Choreography & Kinetic Micro-Interactions

Production-ready motion engines in both **GSAP ScrollTrigger + Lenis** (recommended for React/Next/Vite/Astro) and **Zero-Dependency Vanilla JS** (recommended for lightweight/static builds).

---

## 1. Lenis + GSAP ScrollTrigger Bootstrap

Always synchronize Lenis with GSAP's ticker and disable `lagSmoothing` so scrubbed horizontal tracks and color morphs stay locked at 60/120fps with zero jitter.

```js
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export function initSmoothScroll() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return null;

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
  });

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}
```

---

## 2. Pinned Horizontal Editorial Collage + Continuous Background Color Morph

Scrubs a wide horizontal collage right-to-left while smoothly morphing background RGB from Dark Olive (`#242C1E`) → Mid Sage (`#7C7F73`) → Warm Stone (`#D8DBCF`) → Warm Cream (`#F3F4E8`), and dynamically inverting the fixed header & text color once luminance crosses `0.45`.

### GSAP ScrollTrigger Implementation
```js
export function initHorizontalMorphGallery() {
  const mm = gsap.matchMedia();

  mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
    const section = document.querySelector("[data-horizontal-section]");
    const track = document.querySelector(".collage-track");
    const header = document.querySelector(".site-header");
    if (!section || !track) return;

    const getScrollAmount = () => -(track.scrollWidth - window.innerWidth);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => `+=${Math.abs(getScrollAmount()) * 1.15}`,
        pin: true,
        scrub: 0.9,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const isLight = self.progress >= 0.45;
          section.classList.toggle("is-light-surface", isLight);
          header?.classList.toggle("is-light-surface", isLight);
        },
      },
    });

    // 1. Horizontal track glide
    tl.to(track, { x: getScrollAmount, ease: "none", duration: 1 }, 0);

    // 2. Piecewise continuous background color morph synced to horizontal progress
    tl.to(section, { backgroundColor: "#7C7F73", ease: "none", duration: 0.42 }, 0.08)
      .to(section, { backgroundColor: "#D8DBCF", ease: "none", duration: 0.28 }, 0.50)
      .to(section, { backgroundColor: "#F3F4E8", ease: "none", duration: 0.22 }, 0.78);
  });
}
```

### Zero-Dependency Vanilla JS Equivalent (Sticky Wrapper + `lerp`)
Use a tall outer wrapper (`height: 380vh`) with a `position: sticky; top: 0; height: 100vh; overflow: hidden;` inner viewport.

```js
const STOPS = [
  { p: 0.00, rgb: [36, 44, 30] },   // #242C1E Dark Olive
  { p: 0.45, rgb: [124, 127, 115] }, // #7C7F73 Mid Sage
  { p: 0.75, rgb: [216, 219, 207] }, // #D8DBCF Stone
  { p: 1.00, rgb: [243, 244, 232] }, // #F3F4E8 Warm Cream
];

function sampleColor(p) {
  for (let i = 0; i < STOPS.length - 1; i++) {
    const a = STOPS[i], b = STOPS[i + 1];
    if (p >= a.p && p <= b.p) {
      const t = (p - a.p) / (b.p - a.p);
      const r = Math.round(a.rgb[0] + (b.rgb[0] - a.rgb[0]) * t);
      const g = Math.round(a.rgb[1] + (b.rgb[1] - a.rgb[1]) * t);
      const bl = Math.round(a.rgb[2] + (b.rgb[2] - a.rgb[2]) * t);
      return `rgb(${r}, ${g}, ${bl})`;
    }
  }
  return `rgb(${STOPS.at(-1).rgb.join(",")})`;
}

// Inside a single requestAnimationFrame loop:
function updateHorizontalGallery(wrapper, stickyViewport, track, header) {
  if (window.innerWidth < 768) return;
  const rect = wrapper.getBoundingClientRect();
  const scrollable = wrapper.offsetHeight - window.innerHeight;
  const progress = Math.max(0, Math.min(1, -rect.top / scrollable));

  const maxShift = track.scrollWidth - window.innerWidth;
  track.style.transform = `translate3d(${-progress * maxShift}px, 0, 0)`;
  stickyViewport.style.backgroundColor = sampleColor(progress);

  const isLight = progress >= 0.45;
  stickyViewport.classList.toggle("is-light-surface", isLight);
  header?.classList.toggle("is-light-surface", isLight);
}
```

---

## 3. Scroll-Scrubbed 7-Card Parabolic Fan Deck Unfurling

Cards begin compactly stacked behind the center card and unfurl smoothly into a symmetrical convex arch as the section enters the viewport.

```js
export function initFanDeck() {
  const stage = document.querySelector("[data-fan-deck]");
  if (!stage) return;
  const cards = [...stage.querySelectorAll(".fan-card")];

  // Set deterministic z-index pyramid (center card on top)
  cards.forEach((card) => {
    const idx = Number(card.dataset.fanIndex); // -3 .. +3
    card.style.zIndex = String(10 - Math.abs(idx));
  });

  const spreadX = () => Math.min(window.innerWidth * 0.105, 175);

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: stage,
      start: "top 88%",
      end: "center 48%",
      scrub: 0.8,
      invalidateOnRefresh: true,
    },
  });

  cards.forEach((card) => {
    const idx = Number(card.dataset.fanIndex);
    const abs = Math.abs(idx);

    tl.fromTo(
      card,
      {
        x: idx * 24,
        y: 90 + abs * 22,
        rotation: idx * 1.5,
        scale: 0.88,
        opacity: abs === 0 ? 1 : 0.7,
      },
      {
        x: () => idx * spreadX(),
        y: abs * abs * 18,     // Parabolic arc drop: 0, 18, 72, 162px
        rotation: idx * 7.5,   // -22.5deg .. +22.5deg
        scale: 1,
        opacity: 1,
        ease: "power2.out",
      },
      0
    );
  });
}
```

---

## 4. SVG Stroke-Draw Signature & Kinetic Brush Script

Applies to both the hero handwritten signature and oversized neon-lime brush overlays (`ON`, `Collab`) layered behind headlines.

```js
export function initStrokeDraws() {
  document.querySelectorAll("[data-stroke-draw]").forEach((path) => {
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });

    gsap.to(path, {
      strokeDashoffset: 0,
      duration: 1.35,
      ease: "power3.inOut",
      scrollTrigger: {
        trigger: path.closest("section") || path,
        start: "top 75%",
        once: true,
      },
    });
  });
}
```

---

## 5. Multi-Depth Parallax Layers (`data-speed`)

Lightweight scroll differential for floating product cards and overlapping seam media (`data-speed` range `-0.2` to `+0.35`).

```js
export function initDepthParallax() {
  if (window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)").matches) return;

  document.querySelectorAll("[data-speed]").forEach((el) => {
    const speed = parseFloat(el.dataset.speed || "0");
    gsap.to(el, {
      y: () => speed * -240,
      ease: "none",
      scrollTrigger: {
        trigger: el.closest("section") || el,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });
  });
}
```

---

## 6. Kinetic Slot-Machine Rolling Text Button Micro-Interaction

Replicates the dual-line vertical rolling hover transition seen on acid-lime CTA buttons (`STORE`, `VISIT THE STORE ↱`, `BUSINESS ENQUIRIES ↱`).

```css
.btn-kinetic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 46px;
  padding: 0 22px;
  border-radius: 8px;
  background: var(--accent-lime);
  color: var(--ink-dark);
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-decoration: none;
  overflow: hidden;
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
.btn-kinetic:hover { transform: scale(1.03); }

.btn-roll {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 1.25em;
  line-height: 1.25em;
  overflow: hidden;
}
.btn-roll span {
  display: block;
  transition: transform 0.38s cubic-bezier(0.76, 0, 0.24, 1);
}
.btn-kinetic:hover .btn-roll span {
  transform: translateY(-100%);
}
```

---

## 7. Mobile & Accessibility Degradation Rules

- **Mobile (`< 768px`)**:
  - Replace horizontal ScrollTrigger pinning with native horizontal touch track: `.collage-track { overflow-x: auto; scroll-snap-type: x mandatory; height: auto; padding: 48px 20px; width: 100%; }`.
  - Keep background color static per section instead of scrubbed RGB morphing on narrow screens.
  - Hide outer fan cards (`data-fan-index="-3"` and `3`) on mobile so 5 cards fit cleanly without horizontal overflow.
- **Reduced Motion**: Always guard scrubbed timelines with `prefers-reduced-motion: no-preference` and render final fanned/drawn states statically when reduced motion is enabled.
