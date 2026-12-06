# Domain Adaptation Blueprints & Theme-vs-Source Separation

This guide demonstrates how to apply the **Kinetic Portal-Lens & Polarity-Inverting Editorial** language to entirely new domains, page structures, and interactive features—keeping the unmistakable look and kinetic feel cohesive **without** cloning a creator-platform homepage.

---

## 1. Adaptation Rules: How to Stretch the System Without Breaking It

1. **Preserve the Polarity Contract**: Any full-bleed photographic/video band uses white ink + `1px` white-outlined pills + solid white primary CTA. Any clean reading, catalog, or drawer surface flips strictly to `#FFFFFF` paper + `#000000` ink + solid `#000000` primary CTA.
2. **Reuse the Two Signature Motions Across New Components**:
   - **Organic Portal Lens** does not only belong on a hero carousel—you can attach it to a **project index table** (hovering a row reveals a floating organic-masked preview of that project), a **material/product finish switcher**, or a **multi-chapter story switcher**.
   - **Downward Waterfall Line-Mask** works anywhere high-impact display text swaps: tab titles, big editorial KPIs/years (`2026`), or chapter headings triggered by scroll (`whileInView`).
3. **Keep Below-the-Fold Rhythm Swiss & Uncluttered**:
   - Alternate full-bleed dark/media moments with wide `#FFFFFF` paper bands separated by crisp `1px solid rgba(0,0,0,0.12)` hairlines.
   - Maintain the exact pill button radius (`rounded-full`, `h-11`) across filters, category tags, and CTAs so every section feels authored by the same design system.

---

## 2. Adaptation Example A: Spatial Architecture & Interior Studio ("MONOLITH STUDIO")

### What Changes vs. Source
- **New Domain**: Architectural portfolio showcasing physical spaces (brutalist concrete museum, timber mountain pavilion, desert courtyard house).
- **New Layout Cadence**: Full-bleed portal hero → `#FFFFFF` paper studio manifesto band (header auto-flips to Paper Polarity via `IntersectionObserver`) → Interactive Swiss project index list where hovering any project row spawns the **floating organic morphing portal preview** of that building!

### Concrete Implementation Sketch

```tsx
// src/pages/ArchitectureStudioPage.tsx
import React, { useEffect, useRef, useState } from "react";
import { PolarityHeader, type NavItem } from "../components/kpe/PolarityHeader";
import {
  OrganicPortalStage,
  type EditorialScene,
} from "../components/kpe/OrganicPortalStage";
import { WaterfallHeadline } from "../components/kpe/WaterfallHeadline";
import { EditorialAttribution } from "../components/kpe/EditorialAttribution";

const STUDIO_NAV: NavItem[] = [
  {
    id: "practice",
    label: "Practice",
    columns: [
      {
        title: "Selected Works",
        href: "#works",
        links: [
          { label: "Cultural & Museums", href: "#cultural" },
          { label: "Private Residences", href: "#residences" },
          { label: "Adaptive Reuse", href: "#reuse" },
        ],
      },
      {
        title: "Material Research",
        href: "#research",
        links: [
          { label: "Rammed Earth Systems", href: "#earth" },
          { label: "Acoustic Timber", href: "#timber" },
          { label: "Daylight Modeling", href: "#daylight" },
        ],
      },
      {
        title: "Studios",
        href: "#studios",
        links: [
          { label: "Zurich", href: "#zurich" },
          { label: "Kyoto", href: "#kyoto" },
          { label: "Mexico City", href: "#cdmx" },
        ],
      },
    ],
  },
  { id: "projects", label: "Index", href: "#index" },
  { id: "monographs", label: "Monographs", href: "#monographs" },
  { id: "journal", label: "Exhibitions", outlined: true, href: "#exhibitions" },
];

const ARCHITECTURE_SCENES: EditorialScene[] = [
  {
    id: "kyoto-pavilion",
    headlineTop: "Light",
    headlineBottom: "carves silence",
    mediaType: "video",
    mediaSrc: "/media/kyoto-timber-pavilion.mp4",
    attribution: {
      avatarSrc: "/media/kyoto-plan-thumb.jpg",
      caption: "Kamo River Timber Pavilion — Kyoto, 2026",
      href: "/projects/kamo-pavilion",
    },
  },
  {
    id: "oaxaca-courtyard",
    headlineTop: "Form",
    headlineBottom: "meets climate",
    mediaType: "video",
    mediaSrc: "/media/oaxaca-courtyard.mp4",
    attribution: {
      avatarSrc: "/media/oaxaca-thumb.jpg",
      caption: "Casa Piedra Rammed-Earth Courtyard — Oaxaca",
      href: "/projects/casa-piedra",
    },
  },
];

export const ArchitectureStudioPage: React.FC = () => {
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [inLightSection, setInLightSection] = useState(false);
  const manifestoRef = useRef<HTMLElement>(null);

  // Automatic Header Polarity Flip when scrolling from Media Hero -> Paper Band
  useEffect(() => {
    const el = manifestoRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInLightSection(entry.isIntersecting),
      { rootMargin: "-84px 0px -85% 0px", threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-white text-black font-editorial">
      <PolarityHeader
        brandName="MONOLITH"
        items={STUDIO_NAV}
        activeMenuId={activeMenuId}
        onActiveMenuChange={setActiveMenuId}
        searchPlaceholder="Search Archive"
        secondaryCtaLabel="Press"
        primaryCtaLabel="Inquire"
        forceLightPolarity={inLightSection}
      />

      {/* Full-Bleed Kinetic Portal Hero */}
      <OrganicPortalStage
        scenes={ARCHITECTURE_SCENES}
        suppressPortal={Boolean(activeMenuId)}
      >
        {({ displayScene }) => (
          <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-end px-[var(--kpe-gutter-x)] pb-6">
            {/* Attribution tucked into right negative space above Line 2 */}
            <div className="mb-6 flex justify-start md:justify-end">
              <EditorialAttribution
                sceneKey={displayScene.id}
                avatarSrc={displayScene.attribution.avatarSrc}
                caption={displayScene.attribution.caption}
                href={displayScene.attribution.href}
              />
            </div>

            {/* Bottom Row: Scroll Cue + Staggered Monumental Headline */}
            <div className="relative">
              <a
                href="#manifesto"
                data-no-portal
                aria-label="Scroll to studio manifesto"
                className="pointer-events-auto absolute bottom-2 left-0 hidden text-4xl font-extralight text-white transition-transform duration-200 hover:translate-y-1.5 md:inline-block"
              >
                ↓
              </a>
              <WaterfallHeadline
                sceneKey={displayScene.id}
                topLine={displayScene.headlineTop}
                bottomLine={displayScene.headlineBottom}
              />
            </div>
          </div>
        )}
      </OrganicPortalStage>

      {/* Below-the-Fold Paper Band (Header auto-flips to white/black polarity) */}
      <section
        id="manifesto"
        ref={manifestoRef}
        className="mx-auto max-w-[1440px] bg-white px-[var(--kpe-gutter-x)] py-28 text-black"
      >
        <div className="grid grid-cols-1 gap-12 border-t border-black/15 pt-10 md:grid-cols-12">
          <p className="text-sm uppercase tracking-[0.06em] text-[#666664] md:col-span-3">
            01 / Practice
          </p>
          <div className="space-y-8 md:col-span-9">
            <h2
              className="font-light tracking-[-0.03em]"
              style={{
                fontSize: "var(--kpe-h2-size)",
                lineHeight: "var(--kpe-h2-leading)",
              }}
            >
              Architecture measured in shadow, material longevity, and quiet human scale.
            </h2>
            <div className="flex flex-wrap gap-3">
              <a
                href="#index"
                className="inline-flex h-11 items-center rounded-full bg-black px-6 text-sm font-medium text-white transition hover:bg-neutral-800"
              >
                Explore 42 Works →
              </a>
              <a
                href="#monographs"
                className="inline-flex h-11 items-center rounded-full border border-black/75 px-6 text-sm text-black transition hover:bg-black/5"
              >
                Download Monograph
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
```

---

## 3. Adaptation Example B: Multi-Chapter Cultural / Film Festival ("SOLSTICE FILM")

Shows how the same aesthetic adapts to a **non-carousel grid + interactive drawer** layout:
- **Hero**: Single looping cinema reel (no click-carousel), retaining the light-weight staggered 2-line display type (`Cinema / after dark`), floating `PolarityHeader`, and bottom-left `↓` scroll cue.
- **Lineup Schedule Grid (Paper Surface)**: Clean 4-column typographic schedule on `#FFFFFF` with pill category filters (`All Films` solid `#000000` pill; `Premieres`, `Shorts`, `Talks` as `1px` `#000000` outlined pills).
- **Organic Portal Re-Purposed as Film Still Preview**: Hovering any film row in the typographic list activates a small `220px` organic morphing cursor-portal showing that film's 3-second looping clip right under the pointer—preserving the signature tactile surprise in a completely fresh layout!
- **Waterfall Typography Re-Purposed on Category Filter Switch**: Switching festival days (`Day 01` → `Day 02`) rolls the oversized day heading (`Day 02 / Midnight Reels`) with the exact downward waterfall slot transition (`Line 2` leading `Line 1`).
