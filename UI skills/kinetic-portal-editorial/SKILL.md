---
name: kinetic-portal-editorial
description: >-
  Implements a full-bleed kinetic editorial design system anchored by achromatic
  monochrome chrome, ultra-light monumental staggered display typography with
  downward waterfall line-mask transitions, a cursor-following organic morphing
  portal-lens media preview that expands radially on click, and a
  polarity-inverting floating header with a full-width Swiss mega-menu drawer.
  Built for React + TypeScript + Tailwind CSS + Framer Motion with CSS fallbacks
  and prefers-reduced-motion / touch accessibility. Use when creating
  media-first brand flagships, creative studios, cultural showcases, interactive
  portfolios, or editorial landing pages where photography or video supplies the
  color palette and UI chrome stays razor-clean.
---

# Kinetic Portal-Lens & Polarity-Inverting Editorial UI System

A high-craft, media-first visual and motion language where **achromatic monochrome chrome (`#FFFFFF` / `#000000` / neutral warm gray)** steps out of the way so full-bleed video or photography supplies 100% of the color atmosphere. Interaction is tactile and kinetic—anchored by an organic morphing cursor portal that peeks into adjacent content, masked waterfall display typography, and an instantaneous dark-over-media ↔ crisp-white surface polarity flip in navigation.

## Reference Modules
- **Design Tokens, Polarity Scales & Fluid Typography**: [references/design-tokens.md](./references/design-tokens.md)
- **Motion Engine & Component Primitives (React + TS + Tailwind + Framer Motion + CSS Fallbacks)**: [references/motion-primitives.md](./references/motion-primitives.md)
- **Domain Adaptation Blueprints & Theme-vs-Source Separation**: [references/adaptation-examples.md](./references/adaptation-examples.md)

---

## 1. Core Aesthetic Philosophy (Theme vs. Source Separation)

Never clone a reference site's layout, copy, or brand structure. Instead, preserve the **underlying UI grammar** and **motion physics**, and adapt the layout cadence and content modules to the target product:

| Preserve (Signature Visual & Motion Grammar) | Transform (Domain-Specific Execution) |
| :--- | :--- |
| **Achromatic monochrome chrome** (`#FFFFFF`, `#000000`, warm neutral gray) so rich media drives mood and color | Brand identity, media subjects (video, 3D renders, architectural photography, editorial artwork) |
| **Ultra-light / light-weight monumental display scale** (`font-weight: 300–400`, tight negative tracking `-0.03em`) | Headline copy, number of lines, alignment grid, and below-the-fold editorial sections |
| **Full-pill (`9999px`) utility button hierarchy** (bare text link → `1px` outlined pill → solid high-contrast inverted pill) | Navigation structure, mega-menu column count, search/CTA actions |
| **Polarity-inverting surfaces**: transparent white-ink chrome over dark/media canvases flipping cleanly to `#FFFFFF` paper / `#000000` ink drawers or sections | Which menus, drawers, modals, or below-the-fold bands trigger light vs. dark polarity |
| **Viewport-locked organic portal-lens preview + radial expansion** on interactive media stages or hover cards | Whether the portal drives a hero scene carousel, case-study switcher, chapter selector, or gallery card peek |
| **Masked downward waterfall slot-roll typography** (`overflow: hidden` line clips, bottom line leading top line) | Where text swaps occur (hero headlines, section numbers, feature tabs, project titles) |

---

## 2. Visual System Summary

### Color & Surface Polarity
- **Chrome Rule**: Zero saturated accent colors in structural UI chrome. All buttons, outlines, dividers, and menus operate on strict monochrome polarity:
  - **Over-Media (Dark Canvas) Polarity**: `#FFFFFF` primary ink, `rgba(255, 255, 255, 0.70)` hairline pill borders (`1px`), translucent `rgba(0, 0, 0, 0.18)` fill on search/utility pills, solid `#FFFFFF` primary CTA with `#000000` ink.
  - **Paper (Light Surface) Polarity** (open mega-menu, light editorial bands): `#FFFFFF` solid surface, `#000000` primary ink, `#000000` solid active nav pill & primary CTA with `#FFFFFF` ink, `1px solid #000000` (or `rgba(0, 0, 0, 0.72)`) outlined pills, and neutral warm-gray secondary links (`#666664` for WCAG AA compliance; `#92928F` decorative/muted reference tone).
- **Scrim & Contrast Guardrail**: Raw daylight video/photography can wash out `#FFFFFF` typography and header links. Always apply a lightweight, non-muddy edge scrim (`linear-gradient` at top `rgba(0,0,0,0.32) -> transparent` over `140px`, and bottom `transparent -> rgba(0,0,0,0.42)` over `32%` height) without adding heavy cards or boxes behind text.
- **No Heavy Shadows or Neon Glows**: Depth comes strictly from **surface polarity contrast**, **scale hierarchy**, and **masked motion layering**—not drop shadows or glowing borders.

### Typography Hierarchy
- **Pairing**: Clean geometric / neo-grotesk sans-serif throughout (e.g., `Inter`, `Plus Jakarta Sans`, `Neue Montreal`, or `Satoshi`). Avoid decorative serifs unless the user explicitly requests a hybrid editorial variant.
- **Scale & Weight Contrast**:
  - **Monumental Display (`H1`)**: `clamp(3.25rem, 10vw, 11rem)`, `font-weight: 300` (Light), `line-height: 0.96`, `letter-spacing: -0.035em`. Large scale + thin stroke creates architectural lightness over dense photography.
  - **Brand Wordmark**: `1.125rem–1.375rem`, `font-weight: 700–800`, uppercase, `letter-spacing: +0.05em`.
  - **Nav Links & Pill Controls**: `0.875rem–0.9375rem` (`14–15px`), `font-weight: 400–500`, `letter-spacing: -0.005em`.
  - **Mega-Menu Column Headers**: `1rem` (`16px`), `font-weight: 500–600`, `#000000`, trailing inline arrow (`→`).
  - **Mega-Menu Sub-Links & Attribution Captions**: `0.875rem` (`14px`), `font-weight: 400`, `line-height: 1.4`.

### Layout & Z-Index Layering
Use a disciplined 4-zone spatial layout on full-bleed stages (`100vw × 100svh`, `padding-inline: clamp(1.25rem, 2.5vw, 2.5rem)`):
1. **Top Floating Bar (`z-40`)**: 3-column balanced grid (`grid-cols-[1fr_auto_1fr]`) keeping the brand dead-center regardless of asymmetric left/right control widths.
2. **Media Canvas (`z-0`) + Portal Preview Layer (`z-10`) + Portal Cursor Indicator (`z-20`)**: The organic blob mask sits **behind** the display typography and floating attribution chrome, creating surreal foreground-over-portal depth.
3. **Foreground Editorial Layer (`z-30`, `pointer-events-none` container with `pointer-events-auto` on interactive widgets)**:
   - Asymmetric staggered 2-line display headline (Line 1 left-aligned, Line 2 right-aligned or deeply indented on desktop; cleanly left-stacked on `< 768px`).
   - Floating attribution / contextual story micro-widget (circular `72px` avatar + 2-line caption + `→`) tucked into the negative space above Line 2.
   - Minimal downward scroll cue (`↓`) pinned bottom-left to counterbalance Line 2.

---

## 3. Motion Choreography Rules & Timings

All motion uses GPU-composited properties (`transform`, `opacity`, `clip-path`) and strictly avoids animating `top`/`left`/`width`/`height` on hot frames.

| Interaction | Motion Behavior | Duration & Stagger | Easing / Spring |
| :--- | :--- | :--- | :--- |
| **Organic Portal Tracking** | Soft 6–8 lobe Fourier-perturbed closed Bezier blob follows pointer while continuously morphing its contour (`~3–4s` organic undulation cycle). Shows live, **viewport-locked** adjacent media inside. | Continuous `rAF` | Framer Motion spring `{ stiffness: 180, damping: 24, mass: 0.6 }` |
| **Split-Zone Directionality** | Pointer in left half (`x < 50%`) displays `<` chevron & previews previous scene; right half (`x >= 50%`) displays `>` chevron & previews next scene. Portal hides cleanly (`scale: 0, opacity: 0`, `180ms`) when hovering navbar or interactive widgets. | `180ms` show/hide | `[0.22, 1, 0.36, 1]` |
| **Click-to-Expand Portal** | Organic mask scales exponentially from exact pointer coordinates until covering `100vw × 100svh` (diagonal radius × `1.15`). Inner media never shifts or scales. | `680ms` (`650–700ms`) | `[0.76, 0, 0.24, 1]` (dramatic ease-in-out) |
| **Portal Re-Emergence** | After scene handoff and text settlement, the new portal blooms softly back at cursor (`scale: 0 → 1`). | Delay `750ms` after click; `320ms` bloom | `[0.22, 1, 0.36, 1]` |
| **Waterfall Headline Exit** | Triggered when portal covers ~`70%` of viewport (`~450ms` post-click). Both lines slide **downward** out of `overflow: hidden` masks (`y: 0% → 110%`). **Line 2 exits BEFORE Line 1.** | `220ms` per line; Line 1 lags Line 2 by `100ms` | `[0.55, 0, 1, 0.45]` (crisp accelerate-out) |
| **Waterfall Headline Enter** | New lines enter in the **same downward direction** (`y: -110% → 0%`) inside their clip masks. **Line 2 leads Line 1** for a cascading waterfall settle. | `500ms` per line; Line 1 lags Line 2 by `150ms` | `[0.22, 1, 0.36, 1]` (silky ease-out) |
| **Attribution Micro-Card Swap** | Synced with the `~70%` portal sweep: quick vertical fade-out (`y: 0 → 10px, opacity: 0`, `180ms`), then crisp fade-in (`y: -10px → 0, opacity: 1`, `320ms`). | `180ms` out / `320ms` in | `[0.22, 1, 0.36, 1]` |
| **Mega-Menu Drawer Open** | Full-width `#FFFFFF` sheet fades and clips/unfolds downward from top while header chrome simultaneously inverts polarity (`white → black`), and active nav item morphs into a solid `#000000` pill. | `240ms` open (`220–260ms`) | `[0.22, 1, 0.36, 1]` |
| **Mega-Menu Drawer Close** | Column links fade out (`120ms`) as the `#FFFFFF` sheet collapses upward (`clip-path` / `scaleY`) and header chrome reverts to over-media white ink. | `220ms` close (`200–250ms`) | `[0.4, 0, 0.2, 1]` |

---

## 4. Accessibility, Touch & Performance Guardrails

1. **`prefers-reduced-motion: reduce`**:
   - Disable continuous organic blob morphing, cursor-portal tracking, and radial blob expansion.
   - Replace click-to-expand and waterfall text rolls with a calm `220ms` opacity crossfade (`useReducedMotion()` in Framer Motion + `@media (prefers-reduced-motion: reduce)` CSS overrides).
   - Expose explicit, keyboard-focusable Prev / Next pill buttons so navigation never depends on hover/pointer discovery.
2. **Touch & Mobile (`(pointer: coarse)` / `< 768px`)**:
   - Do not render a floating cursor blob on touchscreens.
   - Provide subtle translucent Prev/Next pill controls (`44×44px` minimum tap targets) or horizontal swipe support, plus a slide-over `#FFFFFF` mobile navigation sheet maintaining the exact monochrome polarity flip.
3. **Keyboard & Screen Reader Parity**:
   - Navigation triggers use `<button aria-expanded aria-controls>` and dismiss on `Escape` or focus-out.
   - Interactive media carousel exposes `role="region" aria-roledescription="carousel"`, keyboard `ArrowLeft`/`ArrowRight` navigation, and an `aria-live="polite"` announcer for scene changes.
4. **GPU & Frame Budget Hygiene**:
   - Drive pointer coordinates through Framer Motion `MotionValue`s / refs—**never** `useState` on `pointermove`.
   - Pause off-screen or non-adjacent `<video>` elements (only play active + active peeked scene) and use `preload="metadata"` for inactive slides.

---

## 5. Implementation Workflow

1. **Load Tokens & Typography**: Add CSS variables and Tailwind theme extensions from [references/design-tokens.md](./references/design-tokens.md). Verify contrast scrims over any light-toned media.
2. **Build the Polarity-Inverting Shell**: Implement `PolarityHeader` + `SwissMegaMenu` from [references/motion-primitives.md](./references/motion-primitives.md).
3. **Wire the Kinetic Media Stage**: Implement `OrganicPortalStage` (viewport-locked `<clipPath>` blob + click-to-expand) layered beneath `WaterfallHeadline` and `EditorialAttribution`.
4. **Extend to Target Domain**: Use [references/adaptation-examples.md](./references/adaptation-examples.md) to compose below-the-fold sections, project grids, or interactive modules that inherit the same monochrome polarity, pill grammar, and masked typography without copying the source layout.

---

## 6. Pre-Delivery Verification Checklist

- [ ] UI chrome uses strictly monochrome polarity (`#FFFFFF`, `#000000`, warm neutral gray); zero unmotivated saturated accents compete with media.
- [ ] Brand wordmark stays geometrically centered in the header via `1fr auto 1fr` grid; all pill buttons share consistent height (`42–44px`) and `rounded-full` geometry.
- [ ] Opening the mega-menu cleanly flips the header to `#FFFFFF` ground / `#000000` ink, converts the active trigger to a solid `#000000` pill, and hides the portal cursor.
- [ ] Inside the organic portal lens, preview media is **viewport-locked** (zero jumping, scaling, or offset shift when the blob moves or expands to full screen).
- [ ] Display headline sits **above** the portal mask (`z-30 > z-10`), uses light weight (`300`), and animates with Line 2 leading Line 1 in the downward waterfall direction.
- [ ] Pointer tracking causes zero React re-renders (`MotionValue` + `rAF` only).
- [ ] `prefers-reduced-motion: reduce`, keyboard navigation (`Tab`, `Escape`, `ArrowLeft`/`ArrowRight`), and mobile touch (`390px`) all work cleanly with WCAG AA contrast.
