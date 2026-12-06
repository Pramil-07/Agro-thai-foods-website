# Design Tokens, Polarity Scales & Fluid Typography

This reference defines the exact monochrome polarity tokens, fluid typographic scale, spacing cadence, and z-index architecture extracted from the kinetic editorial design language.

---

## 1. CSS Custom Properties (`tokens.css`)

Include these variables in your global stylesheet (`src/styles/tokens.css`). All colors are intentionally achromatic so full-bleed photography or video dictates the emotional color palette.

```css
:root {
  /* === Core Monochrome Palette === */
  --kpe-paper: #ffffff;
  --kpe-ink: #000000;
  --kpe-ink-soft: #141414;

  /*
   * Muted Neutral Gray Hierarchy:
   * - --kpe-muted-editorial (#92928f) matches the ultra-airy reference sub-link aesthetic
   *   for large/secondary decorative hints (note: ~3.1:1 on #fff).
   * - --kpe-muted-aa (#666664) preserves the warm-neutral tone while meeting WCAG AA (5.7:1 on #fff).
   *   Default to --kpe-muted-aa for interactive navigation sub-links and captions.
   */
  --kpe-muted-aa: #666664;
  --kpe-muted-editorial: #92928f;
  --kpe-muted-hover: #000000;

  /* === Over-Media (Dark Canvas) Polarity === */
  --kpe-media-ink: #ffffff;
  --kpe-media-ink-muted: rgba(255, 255, 255, 0.78);
  --kpe-media-border: rgba(255, 255, 255, 0.68);
  --kpe-media-border-hover: #ffffff;
  --kpe-media-pill-glass: rgba(0, 0, 0, 0.22);
  --kpe-media-cta-bg: #ffffff;
  --kpe-media-cta-ink: #000000;

  /* === Paper (Light Surface / Open Mega-Menu) Polarity === */
  --kpe-paper-ink: #000000;
  --kpe-paper-border: rgba(0, 0, 0, 0.75);
  --kpe-paper-border-subtle: rgba(0, 0, 0, 0.14);
  --kpe-paper-pill-active-bg: #000000;
  --kpe-paper-pill-active-ink: #ffffff;
  --kpe-paper-cta-bg: #000000;
  --kpe-paper-cta-ink: #ffffff;

  /* === Non-Muddy Readability Scrims (Guardrails over bright media) === */
  --kpe-scrim-top: linear-gradient(
    180deg,
    rgba(0, 0, 0, 0.34) 0%,
    rgba(0, 0, 0, 0.12) 55%,
    rgba(0, 0, 0, 0) 100%
  );
  --kpe-scrim-bottom: linear-gradient(
    0deg,
    rgba(0, 0, 0, 0.44) 0%,
    rgba(0, 0, 0, 0.14) 55%,
    rgba(0, 0, 0, 0) 100%
  );

  /* === Fluid Typography Scale === */
  --kpe-font-sans: "Neue Montreal", "Plus Jakarta Sans", "Inter", -apple-system,
    BlinkMacSystemFont, "Segoe UI", sans-serif;

  /* Monumental hero display: ~170-190px at 1920px, ~56px at 390px */
  --kpe-display-size: clamp(3.25rem, 10vw, 11.25rem);
  --kpe-display-leading: 0.96;
  --kpe-display-tracking: -0.035em;
  --kpe-display-weight: 300;

  /* Section editorial display for below-the-fold adaptations */
  --kpe-h2-size: clamp(2.25rem, 5.2vw, 4.75rem);
  --kpe-h2-leading: 1.02;
  --kpe-h2-tracking: -0.03em;

  /* === Spacing & Control Geometry === */
  --kpe-gutter-x: clamp(1.25rem, 2.5vw, 2.5rem); /* 20px -> 40px */
  --kpe-nav-height: 5.25rem; /* 84px */
  --kpe-pill-height: 2.75rem; /* 44px - meets WCAG touch target size */
  --kpe-pill-px: 1.375rem; /* 22px */
  --kpe-radius-pill: 9999px;

  /* === Motion Curves & Durations === */
  --kpe-ease-portal: cubic-bezier(0.76, 0, 0.24, 1);
  --kpe-ease-out-silk: cubic-bezier(0.22, 1, 0.36, 1);
  --kpe-ease-in-crisp: cubic-bezier(0.55, 0, 1, 0.45);
  --kpe-ease-drawer-close: cubic-bezier(0.4, 0, 0.2, 1);

  --kpe-dur-portal-expand: 680ms;
  --kpe-dur-text-exit: 220ms;
  --kpe-dur-text-enter: 500ms;
  --kpe-dur-drawer-open: 240ms;
  --kpe-dur-drawer-close: 220ms;
  --kpe-dur-polarity: 200ms;

  /* === Z-Index Layering Stack === */
  --kpe-z-media-base: 0;
  --kpe-z-media-portal: 10;
  --kpe-z-scrim: 15;
  --kpe-z-portal-chevron: 20;
  --kpe-z-editorial-fg: 30;
  --kpe-z-nav-backdrop: 38;
  --kpe-z-nav: 40;
}
```

---

## 2. Tailwind CSS Configuration (`tailwind.config.ts` / Tailwind v4 `@theme`)

### Tailwind v4 (`@theme` in CSS)
```css
@theme {
  --font-editorial: "Neue Montreal", "Plus Jakarta Sans", "Inter", system-ui, sans-serif;
  --color-kpe-paper: #ffffff;
  --color-kpe-ink: #000000;
  --color-kpe-muted: #666664;
  --color-kpe-muted-soft: #92928f;

  --ease-portal: cubic-bezier(0.76, 0, 0.24, 1);
  --ease-silk: cubic-bezier(0.22, 1, 0.36, 1);
}
```

### Tailwind v3 (`tailwind.config.ts`)
```ts
import type { Config } from "tailwindcss";

const config: Config = {
  theme: {
    extend: {
      fontFamily: {
        editorial: [
          "Neue Montreal",
          "Plus Jakarta Sans",
          "Inter",
          "system-ui",
          "sans-serif",
        ],
      },
      colors: {
        kpe: {
          paper: "#FFFFFF",
          ink: "#000000",
          muted: "#666664",
          "muted-soft": "#92928F",
        },
      },
      transitionTimingFunction: {
        portal: "cubic-bezier(0.76, 0, 0.24, 1)",
        silk: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
};

export default config;
```

---

## 3. Component Polarity Matrix

Keep every interactive control consistent across both visual polarities:

| Control Type | Over-Media (Hero / Dark Canvas) | Paper Surface (Open Drawer / Light Section) |
| :--- | :--- | :--- |
| **Bare Nav Link** | `text-white/95 hover:text-white` | `text-black/85 hover:text-black` |
| **Active Nav Trigger** | `bg-white text-black` (pill) | `bg-black text-white` (`rounded-full px-5 h-11`) |
| **Outlined Utility Pill** | `border border-white/70 text-white bg-black/15 backdrop-blur-[2px] hover:border-white hover:bg-white/10` | `border border-black/75 text-black bg-transparent hover:bg-black/5` |
| **Primary Action Pill** | `bg-white text-black hover:bg-white/90` | `bg-black text-white hover:bg-neutral-800` |
| **Mega-Menu Column Title** | N/A (only rendered on Paper) | `text-black text-base font-medium tracking-[-0.01em]` + inline `→` |
| **Mega-Menu Sub-Link** | N/A | `text-[#666664] hover:text-black transition-colors duration-150 text-sm` |
| **Attribution Micro-Card** | `72px` circular avatar + `text-white text-sm leading-[1.35] font-normal` | `72px` circular avatar + `text-black text-sm leading-[1.35] font-normal` |

---

## 4. Typography & Stagger Spacing Rules

- **Line-Mask Clip Safety**: Because descenders (`g`, `p`, `y`) can clip awkwardly inside `overflow: hidden` line wrappers when `line-height: 0.96`, apply `pb-[0.12em] -mb-[0.12em]` on each `.waterfall-line-mask` wrapper.
- **Stagger Proportions**:
  - Desktop (`>= 1024px`):
    - Line 1 sits left-aligned (`justify-start`), anchored roughly `~55–62%` down the viewport.
    - Line 2 sits right-aligned (`justify-end`), anchored near the bottom edge (`bottom: clamp(1rem, 2.2vh, 2rem)`), leaving the bottom-left corner clear for the minimal `↓` scroll cue.
    - Keep vertical gap between Line 1 and Line 2 generous (`gap: clamp(0.75rem, 3vh, 2.5rem)`) so the right-middle attribution micro-card fits effortlessly in the upper-right negative space above Line 2.
  - Tablet / Mobile (`< 768px`):
    - Collapse asymmetric stagger to clean left-aligned stacking (`items-start`) so Line 2 never clips horizontally on narrow viewports.
    - Move attribution micro-card neatly above the display headline with `52px` avatar.
