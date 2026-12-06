# Motion Primitives & Component Blueprints

Production-ready React + TypeScript + Tailwind CSS + Framer Motion implementations (plus pure CSS fallbacks and `prefers-reduced-motion` handling) for the four signature primitives of this design system.

---

## 1. Organic Morphing Portal-Lens & Click-to-Expand Stage

### Architectural Key: Viewport-Locked SVG `<clipPath>`
To achieve the exact seamless "peek through to live adjacent media" effect—where expanding the blob never causes the preview video or image to scale, jump, or shift—render the adjacent scene at full `inset-0 w-full h-full object-cover` and mask it with an SVG `<clipPath clipPathUnits="userSpaceOnUse">`.

- **Zero React re-renders on mouse move**: Pointer tracking runs inside `useMotionValue` + `useSpring` and updates the SVG `<path>` `d` attribute directly in a `requestAnimationFrame` loop.
- **Organic Contour Math**: 8 points around a circle perturbed by three incommensurate sine harmonics, converted into a smooth closed cubic Bezier loop via Catmull-Rom tension (`1/6`).

```tsx
// src/components/kpe/OrganicPortalStage.tsx
import React, { useEffect, useId, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

export interface EditorialScene {
  id: string;
  headlineTop: string;
  headlineBottom: string;
  mediaType: "video" | "image";
  mediaSrc: string;
  posterSrc?: string;
  attribution: {
    avatarSrc: string;
    caption: string;
    href: string;
  };
}

/** Generates a smooth closed organic blob SVG path centered at (cx, cy). */
function buildOrganicBlobPath(
  cx: number,
  cy: number,
  radius: number,
  timeSec: number,
  points = 8
): string {
  const coords: Array<[number, number]> = [];
  for (let i = 0; i < points; i++) {
    const theta = (i / points) * Math.PI * 2;
    const wobble =
      1 +
      0.085 * Math.sin(theta * 3 + timeSec * 1.45) +
      0.055 * Math.cos(theta * 4 - timeSec * 1.85) +
      0.035 * Math.sin(theta * 2 + timeSec * 0.9);
    const r = radius * wobble;
    coords.push([cx + Math.cos(theta) * r, cy + Math.sin(theta) * r]);
  }

  // Convert closed point ring to smooth Catmull-Rom -> Cubic Bezier
  const n = coords.length;
  let d = `M ${coords[0][0].toFixed(1)} ${coords[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = coords[(i - 1 + n) % n];
    const p1 = coords[i];
    const p2 = coords[(i + 1) % n];
    const p3 = coords[(i + 2) % n];

    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + " Z";
}

interface OrganicPortalStageProps {
  scenes: EditorialScene[];
  suppressPortal?: boolean; // Set true when mega-menu or modal is open
  children?: (state: {
    activeScene: EditorialScene;
    displayScene: EditorialScene; // Updates at ~70% portal sweep for synced text roll
    goPrev: () => void;
    goNext: () => void;
  }) => React.ReactNode;
}

export const OrganicPortalStage: React.FC<OrganicPortalStageProps> = ({
  scenes,
  suppressPortal = false,
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const clipId = useId().replace(/:/g, "");
  const stageRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [direction, setDirection] = useState<"prev" | "next">("next");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPointerInside, setIsPointerInside] = useState(false);
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 180, damping: 24, mass: 0.6 });
  const smoothY = useSpring(rawY, { stiffness: 180, damping: 24, mass: 0.6 });
  const portalRadius = useMotionValue(0);

  const BASE_RADIUS = 155; // ~310px diameter resting organic lens

  useEffect(() => {
    setIsCoarsePointer(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  const targetIndex =
    direction === "next"
      ? (activeIndex + 1) % scenes.length
      : (activeIndex - 1 + scenes.length) % scenes.length;

  // Show/hide resting portal lens cleanly
  useEffect(() => {
    if (prefersReducedMotion || isCoarsePointer || isTransitioning) return;
    const visible = isPointerInside && !suppressPortal;
    animate(portalRadius, visible ? BASE_RADIUS : 0, {
      duration: visible ? 0.32 : 0.18,
      ease: [0.22, 1, 0.36, 1],
    });
  }, [
    isPointerInside,
    suppressPortal,
    isTransitioning,
    prefersReducedMotion,
    isCoarsePointer,
    portalRadius,
  ]);

  // Continuous 60fps organic wobble loop (zero React state updates)
  useEffect(() => {
    if (prefersReducedMotion || isCoarsePointer) return;
    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const r = portalRadius.get();
      if (pathRef.current) {
        if (r <= 1) {
          pathRef.current.setAttribute("d", "");
        } else {
          const t = (now - start) / 1000;
          pathRef.current.setAttribute(
            "d",
            buildOrganicBlobPath(smoothX.get(), smoothY.get(), r, t)
          );
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [prefersReducedMotion, isCoarsePointer, portalRadius, smoothX, smoothY]);

  const triggerTransition = (dir: "prev" | "next") => {
    if (isTransitioning || scenes.length < 2) return;
    const nextIdx =
      dir === "next"
        ? (activeIndex + 1) % scenes.length
        : (activeIndex - 1 + scenes.length) % scenes.length;

    setDirection(dir);

    if (prefersReducedMotion || isCoarsePointer) {
      setActiveIndex(nextIdx);
      setDisplayIndex(nextIdx);
      return;
    }

    setIsTransitioning(true);
    const rect = stageRef.current?.getBoundingClientRect();
    const maxRadius = rect
      ? Math.hypot(rect.width, rect.height) * 1.18
      : 2200;

    // Sync headline waterfall trigger at ~66% of portal expansion (~450ms)
    const textSyncTimer = window.setTimeout(() => {
      setDisplayIndex(nextIdx);
    }, 450);

    animate(portalRadius, maxRadius, {
      duration: 0.68,
      ease: [0.76, 0, 0.24, 1],
      onComplete: () => {
        setActiveIndex(nextIdx);
        portalRadius.set(0);

        // Cooldown before new portal lens blooms softly back at cursor
        window.setTimeout(() => {
          setIsTransitioning(false);
        }, 120);
      },
    });

    return () => window.clearTimeout(textSyncTimer);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || isCoarsePointer || isTransitioning) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    rawX.set(x);
    rawY.set(y);
    setDirection(x < rect.width / 2 ? "prev" : "next");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") triggerTransition("next");
    if (e.key === "ArrowLeft") triggerTransition("prev");
  };

  const renderMedia = (scene: EditorialScene, active: boolean) =>
    scene.mediaType === "video" ? (
      <video
        key={scene.id}
        src={scene.mediaSrc}
        poster={scene.posterSrc}
        autoPlay={active}
        muted
        loop
        playsInline
        preload={active ? "auto" : "metadata"}
        className="h-full w-full object-cover"
      />
    ) : (
      <img
        key={scene.id}
        src={scene.mediaSrc}
        alt=""
        className="h-full w-full object-cover"
      />
    );

  const activeScene = scenes[activeIndex];
  const peekScene = scenes[targetIndex];
  const displayScene = scenes[displayIndex];

  return (
    <section
      ref={stageRef}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured editorial showcase"
      onPointerEnter={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        rawX.jump(e.clientX - rect.left);
        rawY.jump(e.clientY - rect.top);
        setIsPointerInside(true);
      }}
      onPointerLeave={() => setIsPointerInside(false)}
      onPointerMove={handlePointerMove}
      onKeyDown={handleKeyDown}
      onClick={(e) => {
        // Ignore clicks originating from buttons, links, or header chrome
        if ((e.target as HTMLElement).closest("a, button, nav, [data-no-portal]")) {
          return;
        }
        triggerTransition(direction);
      }}
      className="relative h-[100svh] w-full overflow-hidden bg-black select-none focus:outline-none"
    >
      {/* Hidden SVG ClipPath definition */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <path ref={pathRef} d="" />
          </clipPath>
        </defs>
      </svg>

      {/* z-0: Base Active Media Layer */}
      <motion.div
        key={activeScene.id}
        initial={prefersReducedMotion ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="absolute inset-0 z-0"
      >
        {renderMedia(activeScene, true)}
      </motion.div>

      {/* z-10: Viewport-Locked Organic Portal Peek Layer */}
      {!prefersReducedMotion && !isCoarsePointer && (
        <div
          className="pointer-events-none absolute inset-0 z-10 will-change-[clip-path]"
          style={{ clipPath: `url(#${clipId})` }}
          aria-hidden="true"
        >
          {renderMedia(peekScene, isPointerInside || isTransitioning)}
        </div>
      )}

      {/* z-15: Subtle Top & Bottom Readability Scrims */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-[15] h-36"
        style={{ background: "var(--kpe-scrim-top)" }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-[36%]"
        style={{ background: "var(--kpe-scrim-bottom)" }}
        aria-hidden="true"
      />

      {/* z-20: Minimal Directional Chevron centered inside Portal Blob */}
      {!prefersReducedMotion && !isCoarsePointer && !suppressPortal && (
        <motion.div
          aria-hidden="true"
          style={{ x: smoothX, y: smoothY }}
          animate={{
            opacity: isPointerInside && !isTransitioning ? 0.95 : 0,
            scale: isPointerInside && !isTransitioning ? 1 : 0.6,
          }}
          transition={{ duration: 0.18 }}
          className="pointer-events-none absolute left-0 top-0 z-20 -ml-3 -mt-3 flex h-6 w-6 items-center justify-center text-white drop-shadow-sm"
        >
          <span className="text-sm font-light">
            {direction === "prev" ? "‹" : "›"}
          </span>
        </motion.div>
      )}

      {/* z-30+: Foreground Typography, Attribution, & Controls */}
      {children?.({
        activeScene,
        displayScene,
        goPrev: () => triggerTransition("prev"),
        goNext: () => triggerTransition("next"),
      })}

      {/* Touch & Reduced-Motion Explicit Controls */}
      {(isCoarsePointer || prefersReducedMotion) && (
        <div
          data-no-portal
          className="absolute bottom-6 right-5 z-30 flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => triggerTransition("prev")}
            aria-label="Previous featured story"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-black/25 text-white backdrop-blur-sm transition hover:bg-white hover:text-black"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => triggerTransition("next")}
            aria-label="Next featured story"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-black/25 text-white backdrop-blur-sm transition hover:bg-white hover:text-black"
          >
            ›
          </button>
        </div>
      )}

      {/* Screen reader scene change announcer */}
      <div className="sr-only" aria-live="polite">
        {displayScene.headlineTop} {displayScene.headlineBottom}
      </div>
    </section>
  );
};
```

---

## 2. Masked Downward Waterfall Slot Typography (`WaterfallHeadline`)

Signature choreography verified frame-by-frame:
- Both exit and entrance travel **downward** (`y: 0% → 110%` out, `y: -110% → 0%` in).
- **Line 2 leads Line 1** on both exit (`100ms` lead) and entrance (`150ms` lead), creating a liquid curtain cascade.

```tsx
// src/components/kpe/WaterfallHeadline.tsx
import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface WaterfallHeadlineProps {
  sceneKey: string;
  topLine: string;
  bottomLine: string;
}

export const WaterfallHeadline: React.FC<WaterfallHeadlineProps> = ({
  sceneKey,
  topLine,
  bottomLine,
}) => {
  const reduced = useReducedMotion();

  const lineVariants = (isBottomLine: boolean) =>
    reduced
      ? {
          initial: { opacity: 0 },
          animate: { opacity: 1, transition: { duration: 0.24 } },
          exit: { opacity: 0, transition: { duration: 0.18 } },
        }
      : {
          initial: { y: "-112%" },
          animate: {
            y: "0%",
            transition: {
              duration: 0.5,
              delay: isBottomLine ? 0.04 : 0.19, // Bottom line leads top line
              ease: [0.22, 1, 0.36, 1] as const,
            },
          },
          exit: {
            y: "112%",
            transition: {
              duration: 0.22,
              delay: isBottomLine ? 0 : 0.1, // Bottom line exits first
              ease: [0.55, 0, 1, 0.45] as const,
            },
          },
        };

  return (
    <h1
      className="pointer-events-none flex w-full flex-col gap-2 md:gap-6 font-editorial font-light text-white"
      style={{
        fontSize: "var(--kpe-display-size)",
        lineHeight: "var(--kpe-display-leading)",
        letterSpacing: "var(--kpe-display-tracking)",
      }}
    >
      {/* Line 1: Left-aligned */}
      <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={`top-${sceneKey}`}
            variants={lineVariants(false)}
            initial="initial"
            animate="animate"
            exit="exit"
            className="block text-left will-change-transform"
          >
            {topLine}
          </motion.span>
        </AnimatePresence>
      </span>

      {/* Line 2: Right-aligned on desktop, left-aligned on mobile */}
      <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={`bottom-${sceneKey}`}
            variants={lineVariants(true)}
            initial="initial"
            animate="animate"
            exit="exit"
            className="block text-left md:text-right will-change-transform"
          >
            {bottomLine}
          </motion.span>
        </AnimatePresence>
      </span>
    </h1>
  );
};
```

---

## 3. Polarity-Inverting Floating Nav & Full-Width Swiss Mega-Menu

When any dropdown nav trigger activates, the transparent white-ink header instantaneously flips polarity to solid `#FFFFFF` paper + `#000000` ink, turns the active trigger into a solid `#000000` pill, and unfolds a clean multi-column typographic sheet with zero visual clutter.

```tsx
// src/components/kpe/PolarityHeader.tsx
import React, { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export interface MegaMenuColumn {
  title: string;
  href: string;
  links: Array<{ label: string; href: string }>;
}

export interface NavItem {
  id: string;
  label: string;
  outlined?: boolean;
  href?: string;
  columns?: MegaMenuColumn[];
}

interface PolarityHeaderProps {
  brandName: string;
  items: NavItem[];
  activeMenuId: string | null;
  onActiveMenuChange: (id: string | null) => void;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  searchPlaceholder?: string;
  /** Force paper polarity (e.g., when scrolled into a white editorial section) */
  forceLightPolarity?: boolean;
}

export const PolarityHeader: React.FC<PolarityHeaderProps> = ({
  brandName,
  items,
  activeMenuId,
  onActiveMenuChange,
  primaryCtaLabel,
  secondaryCtaLabel,
  searchPlaceholder = "Search",
  forceLightPolarity = false,
}) => {
  const reduced = useReducedMotion();
  const activeItem = items.find((i) => i.id === activeMenuId && i.columns);
  const isLight = Boolean(activeItem) || forceLightPolarity;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onActiveMenuChange(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onActiveMenuChange]);

  return (
    <header
      data-no-portal
      onMouseLeave={() => onActiveMenuChange(null)}
      className="fixed inset-x-0 top-0 z-40"
    >
      {/* Top Bar */}
      <nav
        aria-label="Primary navigation"
        className={`relative z-20 grid h-[84px] grid-cols-[1fr_auto_1fr] items-center px-[var(--kpe-gutter-x)] transition-colors duration-200 ${
          isLight ? "bg-white text-black" : "bg-transparent text-white"
        }`}
      >
        {/* Left Navigation Group */}
        <div className="hidden items-center gap-6 lg:flex">
          {items.map((item) => {
            const isActive = item.id === activeMenuId;
            const pillClass = isActive
              ? "bg-black text-white px-5 h-11 rounded-full"
              : item.outlined
                ? isLight
                  ? "border border-black/75 text-black px-5 h-11 rounded-full hover:bg-black/5"
                  : "border border-white/70 text-white px-5 h-11 rounded-full hover:border-white hover:bg-white/10"
                : isLight
                  ? "text-black/85 hover:text-black px-1"
                  : "text-white/95 hover:text-white px-1";

            return item.columns ? (
              <button
                key={item.id}
                type="button"
                aria-expanded={isActive}
                onMouseEnter={() => onActiveMenuChange(item.id)}
                onClick={() =>
                  onActiveMenuChange(isActive ? null : item.id)
                }
                className={`inline-flex items-center text-[15px] font-normal transition-all duration-200 ${pillClass}`}
              >
                {item.label}
              </button>
            ) : (
              <a
                key={item.id}
                href={item.href ?? "#"}
                onMouseEnter={() => onActiveMenuChange(null)}
                className={`inline-flex items-center text-[15px] font-normal transition-all duration-200 ${pillClass}`}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        {/* Center Brand Wordmark (Always dead-center via 1fr auto 1fr) */}
        <a
          href="/"
          className="justify-self-center text-lg font-extrabold uppercase tracking-[0.06em] transition-colors duration-200"
        >
          {brandName}
        </a>

        {/* Right Utility Pill Cluster */}
        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            className={`hidden h-11 items-center gap-2 rounded-full border px-5 text-sm transition-colors duration-200 md:inline-flex ${
              isLight
                ? "border-black/75 bg-transparent text-black hover:bg-black/5"
                : "border-white/70 bg-black/20 text-white backdrop-blur-[2px] hover:border-white"
            }`}
          >
            <span aria-hidden="true">⌕</span>
            <span>{searchPlaceholder}</span>
          </button>

          <a
            href="#login"
            className={`hidden h-11 items-center rounded-full border px-5 text-sm transition-colors duration-200 sm:inline-flex ${
              isLight
                ? "border-black/75 text-black hover:bg-black/5"
                : "border-white/70 text-white hover:border-white hover:bg-white/10"
            }`}
          >
            {secondaryCtaLabel}
          </a>

          <a
            href="#start"
            className={`inline-flex h-11 items-center rounded-full px-6 text-sm font-medium transition-colors duration-200 ${
              isLight
                ? "bg-black text-white hover:bg-neutral-800"
                : "bg-white text-black hover:bg-white/90"
            }`}
          >
            {primaryCtaLabel}
          </a>
        </div>
      </nav>

      {/* Full-Width Swiss Mega-Menu Drawer */}
      <AnimatePresence>
        {activeItem?.columns && (
          <motion.div
            key={activeItem.id}
            initial={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, clipPath: "inset(0 0 100% 0)" }
            }
            animate={
              reduced
                ? { opacity: 1 }
                : { opacity: 1, clipPath: "inset(0 0 0% 0)" }
            }
            exit={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, clipPath: "inset(0 0 100% 0)" }
            }
            transition={{
              duration: 0.24,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 w-full bg-white px-[var(--kpe-gutter-x)] pb-16 pt-8 text-black"
          >
            <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-5">
              {activeItem.columns.map((col) => (
                <div key={col.title} className="space-y-4">
                  <a
                    href={col.href}
                    className="group inline-flex items-center gap-1.5 text-base font-medium tracking-[-0.01em] text-black"
                  >
                    <span>{col.title}</span>
                    <span className="inline-block transition-transform duration-150 group-hover:translate-x-1">
                      →
                    </span>
                  </a>
                  <ul className="space-y-3">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          className="text-sm text-[#666664] transition-colors duration-150 hover:text-black"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
```

---

## 4. Floating Attribution Micro-Card (`EditorialAttribution`)

```tsx
// src/components/kpe/EditorialAttribution.tsx
import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface EditorialAttributionProps {
  sceneKey: string;
  avatarSrc: string;
  caption: string;
  href: string;
}

export const EditorialAttribution: React.FC<EditorialAttributionProps> = ({
  sceneKey,
  avatarSrc,
  caption,
  href,
}) => {
  const reduced = useReducedMotion();

  return (
    <AnimatePresence mode="wait">
      <motion.a
        key={sceneKey}
        href={href}
        data-no-portal
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="group pointer-events-auto inline-flex max-w-[330px] items-center gap-4 text-white"
      >
        <img
          src={avatarSrc}
          alt=""
          className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-white/25 transition-transform duration-300 group-hover:scale-105 md:h-[72px] md:w-[72px]"
        />
        <span className="text-sm font-normal leading-[1.35] text-white/95 group-hover:text-white">
          {caption}{" "}
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 group-hover:translate-x-1"
          >
            →
          </span>
        </span>
      </motion.a>
    </AnimatePresence>
  );
};
```

---

## 5. Pure CSS Fallback Snippets (Zero Framer Motion Required)

When adapting this design language to plain React/Astro/CSS projects without Framer Motion:

```css
/* Waterfall masked line-roll (swap class .is-entering / .is-exiting on slide change) */
.kpe-line-mask {
  overflow: hidden;
  padding-bottom: 0.12em;
  margin-bottom: -0.12em;
}

.kpe-line-enter {
  animation: kpeWaterfallIn 500ms var(--kpe-ease-out-silk) both;
}

.kpe-line-enter--top {
  animation-delay: 150ms; /* Bottom line leads top line */
}

.kpe-line-exit {
  animation: kpeWaterfallOut 220ms var(--kpe-ease-in-crisp) both;
}

.kpe-line-exit--top {
  animation-delay: 100ms;
}

@keyframes kpeWaterfallIn {
  from {
    transform: translateY(-112%);
  }
  to {
    transform: translateY(0%);
  }
}

@keyframes kpeWaterfallOut {
  from {
    transform: translateY(0%);
  }
  to {
    transform: translateY(112%);
  }
}

/* Mega-menu drawer reveal */
.kpe-drawer {
  clip-path: inset(0 0 100% 0);
  opacity: 0;
  pointer-events: none;
  transition:
    clip-path var(--kpe-dur-drawer-close) var(--kpe-ease-drawer-close),
    opacity var(--kpe-dur-drawer-close) var(--kpe-ease-drawer-close);
}

.kpe-drawer[data-open="true"] {
  clip-path: inset(0 0 0% 0);
  opacity: 1;
  pointer-events: auto;
  transition:
    clip-path var(--kpe-dur-drawer-open) var(--kpe-ease-out-silk),
    opacity var(--kpe-dur-drawer-open) var(--kpe-ease-out-silk);
}

/* Reduced-motion guardrail */
@media (prefers-reduced-motion: reduce) {
  .kpe-line-enter,
  .kpe-line-exit {
    animation: kpeFadeIn 220ms ease both;
    animation-delay: 0ms;
  }

  .kpe-drawer {
    clip-path: none;
    transition: opacity 180ms ease;
  }

  @keyframes kpeFadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
}
```
