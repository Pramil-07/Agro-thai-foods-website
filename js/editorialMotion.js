/**
 * Agro Thai Foods — Unified Editorial Scroll Motion Engine (Zero-Dependency ES Module)
 * Single hardware-accelerated requestAnimationFrame loop with frame-rate-independent
 * exponential damping (lerp), passive scroll listeners, and prefers-reduced-motion support.
 *
 * Drives:
 *  - Section A (#our-story): Pinned horizontal editorial collage + continuous RGB color morph
 *                            + scroll-drawn organic looping SVG ribbon (gold -> graphite gray)
 *                            + minimalist angled SVG pencil nib riding the drawing tip
 *                            + hand-drawn graphite/chalk pencil sketches placed beside the line
 *                            + active card spotlight + 3D hover tilt + click-to-expand lightbox
 *                            + mobile swipe progress bar + SVG stroke-draw signature reveal
 *  - Section B (#hall-of-flavors): Chamfered-notch wireframe edition cards -> flavor switcher
 *  - Section C (#altitude-culture): Multi-depth data-speed floating parallax across curved seam
 *  - Section D (#in-the-wild): Scroll-scrubbed 7-card parabolic playing-card arc fan deck
 */

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

// ============================================================================
// Minimalist Angled Pencil Nib (tip anchored at 3,31 in 32x32 viewBox)
// ============================================================================
const PENCIL_NIB_SVG = `<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
  <path d="M3 29 L9.5 26.5 L27.5 8.5 C28.6 7.4 28.6 5.6 27.5 4.5 C26.4 3.4 24.6 3.4 23.5 4.5 L5.5 22.5 L3 29 Z"
    stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" fill="rgba(20,22,18,0.35)"/>
  <path d="M5.5 22.5 L9.5 26.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M21.2 6.8 L25.2 10.8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M9.5 21.8 L22.5 8.8" stroke="currentColor" stroke-width="0.85" opacity="0.55"/>
  <path d="M3 29 L6.1 27.8 L4.2 25.9 Z" fill="currentColor"/>
</svg>`;

// ============================================================================
// Hand-Drawn Graphite/Chalk Pencil Sketch Illustrations (with subtle cross-hatching)
// ============================================================================
const PENCIL_SKETCHES = {
  bolt: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M56 12 L28 50 L47 50 L38 84 L68 43 L49 43 Z" stroke-width="1.9"/>
    <path d="M53 16 L31 48 L48 48 L41 79" stroke-width="0.9" opacity="0.55"/>
    <path d="M40 46 L46 39 M44 48 L52 39 M48 53 L56 45 M45 60 L54 51 M43 66 L50 59" stroke-width="0.9" opacity="0.55"/>
    <path d="M22 24 L26 28 M26 24 L22 28 M72 64 L76 68 M76 64 L72 68 M72 22 L75 18 M19 64 L24 62" stroke-width="1.2" opacity="0.65"/>
  </svg>`,

  trophy: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M28 20 H68 V36 C68 50 59 58 48 58 C37 58 28 50 28 36 Z" stroke-width="1.8"/>
    <path d="M28 26 C18 26 16 36 22 42 C25 45 28 45 30 44" stroke-width="1.6"/>
    <path d="M68 26 C78 26 80 36 74 42 C71 45 68 45 66 44" stroke-width="1.6"/>
    <path d="M48 58 V72 M36 72 H60 M32 78 H64 L61 72 H35 Z" stroke-width="1.8"/>
    <path d="M34 26 L38 22 M33 34 L41 26 M34 42 L44 32 M38 48 L46 40 M54 50 L63 41" stroke-width="0.9" opacity="0.5"/>
    <path d="M48 10 V14 M36 12 L38 15 M60 12 L58 15" stroke-width="1.2" opacity="0.6"/>
  </svg>`,

  flame: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="48" cy="54" r="24" stroke-width="1.9"/>
    <circle cx="48" cy="54" r="17" stroke-width="1.1" stroke-dasharray="5 3" opacity="0.7"/>
    <circle cx="48" cy="54" r="5" stroke-width="1.6"/>
    <path d="M48 37 V49 M48 59 V71 M31 54 H43 M53 54 H65 M36 42 L44 50 M52 58 L60 66 M60 42 L52 50 M44 58 L36 66" stroke-width="1.1" opacity="0.7"/>
    <path d="M12 44 H22 M8 54 H20 M14 64 H23" stroke-width="1.3" opacity="0.6"/>
    <path d="M44 26 C46 18 53 16 58 22 C54 22 52 25 53 28" stroke-width="1.3" opacity="0.75"/>
  </svg>`,

  gamepad: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M26 36 H70 C77 36 82 43 81 52 L78 68 C77 73 71 75 67 71 L58 61 H38 L29 71 C25 75 19 73 18 68 L15 52 C14 43 19 36 26 36 Z" stroke-width="1.8"/>
    <path d="M32 44 V54 M27 49 H37" stroke-width="1.8"/>
    <circle cx="64" cy="45" r="2.2" stroke-width="1.5"/>
    <circle cx="70" cy="50" r="2.2" stroke-width="1.5"/>
    <circle cx="64" cy="55" r="2.2" stroke-width="1.5"/>
    <circle cx="58" cy="50" r="2.2" stroke-width="1.5"/>
    <path d="M48 36 C48 25 56 24 58 17 C59 13 54 11 50 13" stroke-width="1.3" opacity="0.7"/>
    <path d="M20 58 L27 51 M22 64 L31 55 M66 64 L74 56 M70 68 L76 62" stroke-width="0.85" opacity="0.48"/>
  </svg>`,

  star: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M24 72 L56 40 L64 48 L32 80 Z" stroke-width="1.8"/>
    <path d="M58 38 L70 26 L74 30 L62 42" stroke-width="1.7"/>
    <path d="M30 68 L36 74 M35 63 L41 69 M40 58 L46 64 M45 53 L51 59" stroke-width="0.9" opacity="0.52"/>
    <circle cx="68" cy="64" r="10" stroke-width="1.7"/>
    <path d="M62 57 C66 61 68 65 70 72 M64 55 C68 59 71 63 73 70" stroke-width="1" stroke-dasharray="2 2.5" opacity="0.75"/>
    <path d="M20 28 V42 M26 26 V42 M32 28 V42 M19 28 H33" stroke-width="1.3" opacity="0.65"/>
  </svg>`,

  crown: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M18 62 L24 32 L40 46 L48 24 L56 46 L72 32 L78 62 Z" stroke-width="1.8"/>
    <path d="M18 68 H78" stroke-width="1.8"/>
    <circle cx="24" cy="28" r="2.2" stroke-width="1.4"/>
    <circle cx="48" cy="20" r="2.5" stroke-width="1.4"/>
    <circle cx="72" cy="28" r="2.2" stroke-width="1.4"/>
    <path d="M24 58 L32 48 M30 60 L40 49 M40 60 L51 47 M50 60 L61 48 M60 60 L71 48" stroke-width="0.9" opacity="0.48"/>
    <path d="M14 22 L17 25 M80 20 L83 23 M48 10 V14" stroke-width="1.2" opacity="0.6"/>
  </svg>`,

  ghost: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M58 18 C40 20 28 34 30 52 C32 68 46 78 64 74 C52 72 44 62 44 48 C44 34 50 24 58 18 Z" stroke-width="1.8"/>
    <path d="M35 44 L42 37 M34 52 L42 44 M36 59 L44 51 M41 65 L48 58 M48 70 L54 64" stroke-width="0.9" opacity="0.5"/>
    <path d="M62 34 C65 30 70 30 73 34 C76 30 81 30 84 34 C79 34 76 36 73 39 C70 36 67 34 62 34 Z" stroke-width="1.4"/>
    <path d="M16 28 C18 25 22 25 24 28 C26 25 30 25 32 28" stroke-width="1.2" opacity="0.7"/>
    <path d="M70 54 L73 57 M73 54 L70 57 M22 68 L25 71 M25 68 L22 71" stroke-width="1.1" opacity="0.6"/>
  </svg>`,

  music: `<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M36 66 V24 L72 16 V58" stroke-width="1.9"/>
    <path d="M36 33 L72 25" stroke-width="1.5"/>
    <ellipse cx="28" cy="68" rx="9" ry="6.5" transform="rotate(-16 28 68)" stroke-width="1.8"/>
    <ellipse cx="64" cy="60" rx="9" ry="6.5" transform="rotate(-16 64 60)" stroke-width="1.8"/>
    <path d="M23 68 L31 64 M25 72 L34 67 M59 60 L67 56 M61 64 L70 59" stroke-width="0.9" opacity="0.55"/>
    <path d="M18 38 C14 44 14 50 18 55 M12 34 C7 42 7 52 12 60 M80 28 C84 34 84 40 80 45" stroke-width="1.2" opacity="0.6"/>
  </svg>`,
};

function getOffsetRelativeTo(el, ancestor) {
  let x = 0;
  let y = 0;
  let cur = el;
  while (cur && cur !== ancestor) {
    x += cur.offsetLeft;
    y += cur.offsetTop;
    cur = cur.offsetParent;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function sampleColorStops(stops, p) {
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (p >= a.p && p <= b.p) {
      const t = (p - a.p) / Math.max(b.p - a.p, 0.0001);
      const r = Math.round(a.rgb[0] + (b.rgb[0] - a.rgb[0]) * t);
      const g = Math.round(a.rgb[1] + (b.rgb[1] - a.rgb[1]) * t);
      const bl = Math.round(a.rgb[2] + (b.rgb[2] - a.rgb[2]) * t);
      return `rgb(${r}, ${g}, ${bl})`;
    }
  }
  const last = stops[stops.length - 1].rgb;
  return `rgb(${last[0]}, ${last[1]}, ${last[2]})`;
}

export function initEditorialMotion({ onSelectEdition, headerEl } = {}) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- A. Section A: Pinned Horizontal Collage + Continuous RGB Color Morph ---
  const worldSection = document.getElementById('our-story');
  const worldPinTrack = document.getElementById('world-pin-track');
  const worldSticky = document.getElementById('world-sticky');
  const worldHCanvas = document.getElementById('world-h-canvas');

  // Ribbon & Pencil Sketch DOM elements
  const ribbonSvg = document.getElementById('world-ribbon-svg');
  const ribbonGhost = document.getElementById('world-ribbon-ghost');
  const ribbonGlow = document.getElementById('world-ribbon-glow');
  const ribbonPath = document.getElementById('world-ribbon-path');
  const pixelLayer = document.getElementById('world-pixel-layer');

  // Mobile swipe progress bar elements
  const mobileFill = document.getElementById('world-mobile-fill');
  const mobileRunner = document.getElementById('world-mobile-runner');
  const mobileCounter = document.getElementById('world-mobile-counter');
  if (mobileRunner) {
    mobileRunner.innerHTML = PENCIL_NIB_SVG;
  }

  // Ordered event cards inside Section A
  const eventCards = worldHCanvas
    ? Array.from(worldHCanvas.querySelectorAll('.w-card[data-event-index]')).sort(
        (a, b) => parseInt(a.dataset.eventIndex, 10) - parseInt(b.dataset.eventIndex, 10)
      )
    : [];

  // Inject mobile-only editorial card footer (index, title, meta) from data attributes
  eventCards.forEach((card, idx) => {
    if (card.querySelector('.w-mobile-card-body')) return;
    const title = card.dataset.eventTitle || '';
    const meta = card.dataset.eventMeta || '';
    if (!title && !meta) return;
    const body = document.createElement('div');
    body.className = 'w-mobile-card-body';
    body.setAttribute('aria-hidden', 'true');
    const idxStr = String(idx + 1).padStart(2, '0');
    body.innerHTML =
      `<div class="w-mobile-card-top">` +
      `<span class="w-mobile-card-idx">${idxStr}</span>` +
      `<span class="w-mobile-card-meta"></span>` +
      `</div>` +
      `<h3 class="w-mobile-card-title"></h3>`;
    body.querySelector('.w-mobile-card-meta').textContent = meta;
    body.querySelector('.w-mobile-card-title').textContent = title;
    card.appendChild(body);
  });

  const ribbonState = {
    totalLength: 0,
    cardMilestones: [],
    cardCentersX: [],
    sketches: [],
    nibEl: null,
    lastActiveIdx: -1,
  };

  /**
   * Checks if a candidate (x, y) point overlaps any card frame (with margin padding)
   */
  function hitsAnyCard(x, y, boxes, pad = 42) {
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (x >= b.left - pad && x <= b.right + pad && y >= b.top - pad && y <= b.bottom + pad) {
        return true;
      }
    }
    return false;
  }

  /**
   * Dynamically builds the organic looping SVG path connecting all 12 event cards
   * based on their actual rendered geometry, and places hand-drawn pencil sketches
   * cleanly OFF TO THE SIDE of the path (never on top of the line or cards).
   */
  function buildEventRibbon() {
    if (!worldHCanvas || !ribbonSvg || !ribbonPath || !pixelLayer || !eventCards.length) return;
    if ((window.innerWidth || 1440) < 768) return;

    const canvasW = worldHCanvas.scrollWidth;
    const canvasH = worldHCanvas.offsetHeight || window.innerHeight || 900;
    ribbonSvg.setAttribute('viewBox', `0 0 ${canvasW} ${canvasH}`);

    const boxes = eventCards.map((card) => {
      const frame = card.querySelector('.w-frame') || card;
      const r = getOffsetRelativeTo(frame, worldHCanvas);
      return {
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h,
        cx: r.x + r.w * 0.5,
        cy: r.y + r.h * 0.5,
        top: r.y,
        bottom: r.y + r.h,
        left: r.x,
        right: r.x + r.w,
      };
    });

    const measurePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const getLen = (dStr) => {
      measurePath.setAttribute('d', dStr);
      try {
        return measurePath.getTotalLength();
      } catch {
        return 0;
      }
    };

    const cardMilestones = [];
    const sketchSpecs = [];

    // Lead-in from offscreen left into Card 0 bottom-center
    const b0 = boxes[0];
    let d = `M ${Math.max(12, b0.left - 90).toFixed(1)} ${(b0.cy + 40).toFixed(1)} ` +
      `C ${(b0.left - 35).toFixed(1)} ${(b0.bottom + 30).toFixed(1)}, ` +
      `${(b0.cx - 25).toFixed(1)} ${(b0.bottom + 20).toFixed(1)}, ` +
      `${b0.cx.toFixed(1)} ${b0.bottom.toFixed(1)}`;
    cardMilestones.push(getLen(d));

    // Connect each card i -> i+1 with expressive organic arches and playful curlicue loops
    for (let i = 0; i < boxes.length - 1; i++) {
      const a = boxes[i];
      const b = boxes[i + 1];
      const goingDown = b.cy > a.cy + 40;
      const goingUp = b.cy < a.cy - 40;
      const gapX = Math.max(b.left - a.right, 60);
      const midX = (a.right + b.left) * 0.5;
      const segStartLen = getLen(d);

      if (i === 0) {
        const dipY = Math.min(canvasH - 36, a.bottom + 115);
        const peakX = a.right + gapX * 0.48;
        const peakY = Math.max(48, a.top - 10);
        d +=
          ` C ${(a.cx + 8).toFixed(1)} ${dipY.toFixed(1)}, ` +
          `${(a.right + 12).toFixed(1)} ${(dipY - 12).toFixed(1)}, ` +
          `${(a.right + gapX * 0.25).toFixed(1)} ${((a.bottom + peakY) * 0.5).toFixed(1)}` +
          ` C ${(a.right + gapX * 0.32).toFixed(1)} ${(peakY - 25).toFixed(1)}, ` +
          `${(peakX + 55).toFixed(1)} ${(peakY + 10).toFixed(1)}, ` +
          `${(b.cx - 10).toFixed(1)} ${b.top.toFixed(1)}`;
      } else if (i === 2 || i === 5 || i === 8 || i === 10) {
        const startX = a.right;
        const startY = a.cy + (goingUp ? -10 : 25);
        const endX = b.left;
        const endY = b.cy;
        const loopCx = midX + (gapX > 160 ? 15 : 0);
        const loopCy = Math.min(Math.max((startY + endY) * 0.5 + 30, 140), canvasH - 150);
        const r = Math.min(Math.max(gapX * 0.28, 42), 68);

        d +=
          ` C ${(startX + gapX * 0.35).toFixed(1)} ${(startY - 35).toFixed(1)}, ` +
          `${(loopCx + r * 1.45).toFixed(1)} ${(loopCy - r * 0.95).toFixed(1)}, ` +
          `${(loopCx + r).toFixed(1)} ${(loopCy + r * 0.35).toFixed(1)}` +
          ` C ${(loopCx + r * 0.55).toFixed(1)} ${(loopCy + r * 1.45).toFixed(1)}, ` +
          `${(loopCx - r * 1.15).toFixed(1)} ${(loopCy + r * 1.25).toFixed(1)}, ` +
          `${(loopCx - r * 0.9).toFixed(1)} ${(loopCy - r * 0.25).toFixed(1)}` +
          ` C ${(loopCx - r * 0.65).toFixed(1)} ${(loopCy - r * 1.55).toFixed(1)}, ` +
          `${(endX - gapX * 0.28).toFixed(1)} ${(endY - 45).toFixed(1)}, ` +
          `${endX.toFixed(1)} ${endY.toFixed(1)}`;
      } else if (goingDown) {
        const exitX = a.right;
        const archY = Math.max(55, a.top - 35);
        d +=
          ` C ${(exitX + gapX * 0.55).toFixed(1)} ${archY.toFixed(1)}, ` +
          `${(b.cx + 35).toFixed(1)} ${(b.top - 85).toFixed(1)}, ` +
          `${b.cx.toFixed(1)} ${b.top.toFixed(1)}`;
      } else if (goingUp) {
        const dipY = Math.min(canvasH - 34, a.bottom + 78);
        d +=
          ` C ${(a.cx + 28).toFixed(1)} ${dipY.toFixed(1)}, ` +
          `${(b.left - gapX * 0.35).toFixed(1)} ${(dipY - 12).toFixed(1)}, ` +
          `${b.left.toFixed(1)} ${(b.cy + 15).toFixed(1)}`;
      } else {
        const waveY = (a.cy + b.cy) * 0.5 + (i % 2 === 0 ? -95 : 95);
        d +=
          ` C ${(a.right + gapX * 0.35).toFixed(1)} ${waveY.toFixed(1)}, ` +
          `${(b.left - gapX * 0.35).toFixed(1)} ${waveY.toFixed(1)}, ` +
          `${b.left.toFixed(1)} ${b.cy.toFixed(1)}`;
      }

      const segEndLen = getLen(d);
      cardMilestones.push(segEndLen);

      // Schedule a pencil-sketch doodle beside this segment
      const sketchLen = segStartLen + (segEndLen - segStartLen) * 0.48;
      const iconKey = eventCards[i + 1].dataset.pixelIcon || 'bolt';
      sketchSpecs.push({ len: sketchLen, iconKey, side: i % 2 === 0 ? -1 : 1, rot: (i % 2 === 0 ? -7 : 7) });
    }

    // Flourish tail exiting the final card
    const bLast = boxes[boxes.length - 1];
    d +=
      ` C ${(bLast.right + 40).toFixed(1)} ${(bLast.cy - 40).toFixed(1)}, ` +
      `${(bLast.right + 90).toFixed(1)} ${(bLast.cy + 55).toFixed(1)}, ` +
      `${(bLast.right + 135).toFixed(1)} ${(bLast.cy + 10).toFixed(1)}`;

    ribbonGhost.setAttribute('d', d);
    ribbonGlow.setAttribute('d', d);
    ribbonPath.setAttribute('d', d);

    const totalLen = ribbonPath.getTotalLength();
    ribbonState.totalLength = totalLen;
    ribbonState.cardMilestones = cardMilestones;
    ribbonState.cardCentersX = boxes.map((b) => b.cx);

    const dashVal = `${totalLen}`;
    ribbonGlow.style.strokeDasharray = dashVal;
    ribbonPath.style.strokeDasharray = dashVal;

    // Rebuild margin pencil-sketch layer + angled pencil nib
    pixelLayer.innerHTML = '';
    ribbonState.sketches = [];

    sketchSpecs.forEach(({ len, iconKey, side, rot }) => {
      try {
        const safeLen = Math.min(Math.max(len, 10), totalLen - 10);
        const pt = ribbonPath.getPointAtLength(safeLen);
        const prev = ribbonPath.getPointAtLength(Math.max(0, safeLen - 8));
        const next = ribbonPath.getPointAtLength(Math.min(totalLen, safeLen + 8));

        // Unit normal perpendicular to the path so the sketch sits cleanly BESIDE the line
        let dx = next.x - prev.x;
        let dy = next.y - prev.y;
        const mag = Math.hypot(dx, dy) || 1;
        dx /= mag;
        dy /= mag;
        const nx = -dy;
        const ny = dx;

        const offsetDist = 78;
        let sx = pt.x + nx * offsetDist * side;
        let sy = pt.y + ny * offsetDist * side;

        // If preferred side hits a card or leaves vertical bounds, flip to opposite side
        const outOfBounds = sy < 64 || sy > canvasH - 64;
        if (outOfBounds || hitsAnyCard(sx, sy, boxes, 40)) {
          const altX = pt.x - nx * offsetDist * side;
          const altY = pt.y - ny * offsetDist * side;
          if (altY >= 64 && altY <= canvasH - 64 && !hitsAnyCard(altX, altY, boxes, 34)) {
            sx = altX;
            sy = altY;
          }
        }

        // Clamp cleanly inside canvas vertical margins
        sy = Math.max(58, Math.min(canvasH - 58, sy));

        const el = document.createElement('div');
        el.className = 'world-sketch-doodle';
        el.style.left = `${sx.toFixed(1)}px`;
        el.style.top = `${sy.toFixed(1)}px`;
        el.style.setProperty('--sketch-rot', `${rot}deg`);
        el.innerHTML = PENCIL_SKETCHES[iconKey] || PENCIL_SKETCHES.bolt;
        if (prefersReduced) el.classList.add('is-revealed');
        pixelLayer.appendChild(el);
        ribbonState.sketches.push({ el, len: safeLen });
      } catch {
        // Ignore measurement edge cases
      }
    });

    // Minimalist angled SVG pencil nib riding the leading tip of the drawn line
    const nib = document.createElement('div');
    nib.className = 'world-pencil-nib';
    nib.innerHTML = PENCIL_NIB_SVG;
    pixelLayer.appendChild(nib);
    ribbonState.nibEl = nib;

    ribbonState.lastActiveIdx = -1;
  }

  /**
   * Maps horizontal scroll progress (0..1) smoothly to SVG path draw length
   * so the pencil nib glides right through the viewport's focal zone.
   */
  function mapScrollToDrawLength(progress) {
    const { totalLength, cardMilestones, cardCentersX } = ribbonState;
    if (!totalLength || !cardMilestones.length) return 0;
    if (prefersReduced) return totalLength;

    const firstX = cardCentersX[0];
    const lastX = cardCentersX[cardCentersX.length - 1];
    const focalX = firstX + (lastX - firstX) * clamp01(progress);

    if (focalX <= firstX) return cardMilestones[0];
    if (focalX >= lastX) {
      const tailT = clamp01((progress - 0.96) / 0.04);
      const lastM = cardMilestones[cardMilestones.length - 1];
      return lastM + (totalLength - lastM) * tailT;
    }

    for (let i = 0; i < cardCentersX.length - 1; i++) {
      const x0 = cardCentersX[i];
      const x1 = cardCentersX[i + 1];
      if (focalX >= x0 && focalX <= x1) {
        const segT = (focalX - x0) / Math.max(x1 - x0, 1);
        const l0 = cardMilestones[i];
        const l1 = cardMilestones[i + 1];
        return l0 + (l1 - l0) * segT;
      }
    }
    return totalLength;
  }

  function updateEventRibbon(progress) {
    const { totalLength, cardMilestones, sketches, nibEl } = ribbonState;
    if (!totalLength || !ribbonPath) return;

    const drawLen = mapScrollToDrawLength(progress);
    const offset = Math.max(0, totalLength - drawLen);

    ribbonPath.style.strokeDashoffset = `${offset.toFixed(1)}`;
    ribbonGlow.style.strokeDashoffset = `${offset.toFixed(1)}`;

    // Position & naturally angle the minimalist pencil nib along the drawing tangent
    if (nibEl) {
      try {
        const pt = ribbonPath.getPointAtLength(Math.min(drawLen, totalLength));
        const ahead = ribbonPath.getPointAtLength(Math.min(drawLen + 6, totalLength));
        const angleRad = Math.atan2(ahead.y - pt.y, ahead.x - pt.x);
        const deg = Math.max(-22, Math.min(26, ((angleRad * 180) / Math.PI) * 0.35));
        nibEl.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) rotate(${deg.toFixed(1)}deg)`;
      } catch {
        // Ignore
      }
    }

    // Softly fade & float in pencil-sketch doodles beside the line as it passes
    for (let i = 0; i < sketches.length; i++) {
      const s = sketches[i];
      const revealed = prefersReduced || drawLen >= s.len - 24;
      s.el.classList.toggle('is-revealed', revealed);
    }

    // Activate cards as the drawn line reaches them
    let activeIdx = 0;
    for (let i = 0; i < cardMilestones.length; i++) {
      const reached = prefersReduced || drawLen >= cardMilestones[i] - 32;
      eventCards[i].classList.toggle('is-reached', reached);
      if (reached) activeIdx = i;
    }

    if (activeIdx !== ribbonState.lastActiveIdx) {
      ribbonState.lastActiveIdx = activeIdx;
      for (let i = 0; i < eventCards.length; i++) {
        eventCards[i].classList.toggle('is-active', i === activeIdx);
      }
    }
  }

  // --- Subtle 3D Hover Tilt on Desktop Event Cards ---
  if (!prefersReduced) {
    eventCards.forEach((card) => {
      const frame = card.querySelector('.w-frame');
      if (!frame) return;
      card.addEventListener('pointermove', (e) => {
        if ((window.innerWidth || 1440) < 768) return;
        const rect = frame.getBoundingClientRect();
        const rx = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * -7;
        const ry = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 7;
        frame.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        frame.style.transform = '';
      });
    });
  }

  // --- Mobile (< 768px) Horizontal Swipe Progress Bar & Prev/Next Controls ---
  const mobilePrevBtn = document.getElementById('world-mobile-prev');
  const mobileNextBtn = document.getElementById('world-mobile-next');
  let mobileActiveIdx = 0;

  if (worldSticky && mobileFill && mobileRunner) {
    const syncMobileSwipe = () => {
      if ((window.innerWidth || 1440) >= 768) return;
      const maxScroll = Math.max(worldSticky.scrollWidth - worldSticky.clientWidth, 1);
      const p = clamp01(worldSticky.scrollLeft / maxScroll);
      const pct = (6 + p * 94).toFixed(1);
      mobileFill.style.width = `${pct}%`;
      mobileRunner.style.left = `${pct}%`;

      const idx = Math.min(eventCards.length - 1, Math.round(p * (eventCards.length - 1)));
      mobileActiveIdx = idx;
      if (mobileCounter) {
        const curStr = String(idx + 1).padStart(2, '0');
        const totStr = String(eventCards.length).padStart(2, '0');
        mobileCounter.textContent = `${curStr} / ${totStr}`;
      }
      if (mobilePrevBtn) mobilePrevBtn.disabled = idx <= 0;
      if (mobileNextBtn) mobileNextBtn.disabled = idx >= eventCards.length - 1;
      eventCards.forEach((c, i) => c.classList.toggle('is-active', i === idx));
    };

    const scrollToMobileCard = (targetIdx) => {
      const clamped = Math.max(0, Math.min(eventCards.length - 1, targetIdx));
      const card = eventCards[clamped];
      if (!card) return;
      const containerRect = worldSticky.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const targetLeft =
        worldSticky.scrollLeft + (cardRect.left - containerRect.left) - (containerRect.width - cardRect.width) * 0.5;
      worldSticky.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    };

    mobilePrevBtn?.addEventListener('click', () => scrollToMobileCard(mobileActiveIdx - 1));
    mobileNextBtn?.addEventListener('click', () => scrollToMobileCard(mobileActiveIdx + 1));
    worldSticky.addEventListener('scroll', syncMobileSwipe, { passive: true });
    window.addEventListener('resize', syncMobileSwipe, { passive: true });
    syncMobileSwipe();
  }

  // --- Interactive Event Lightbox Modal ---
  const lightbox = document.getElementById('event-lightbox');
  const lbMedia = document.getElementById('event-lb-media');
  const lbPixel = document.getElementById('event-lb-pixel');
  const lbMeta = document.getElementById('event-lb-meta');
  const lbCount = document.getElementById('event-lb-count');
  const lbTitle = document.getElementById('event-lb-title');
  const lbDesc = document.getElementById('event-lb-desc');
  const lbCloseBtn = document.getElementById('event-lb-close');
  const lbPrevBtn = document.getElementById('event-lb-prev');
  const lbNextBtn = document.getElementById('event-lb-next');

  let lbCurrentIdx = -1;

  function renderLightbox(idx) {
    if (!lightbox || !eventCards.length) return;
    const safeIdx = (idx + eventCards.length) % eventCards.length;
    lbCurrentIdx = safeIdx;
    const card = eventCards[safeIdx];

    const prevVid = lbMedia?.querySelector('video');
    if (prevVid) prevVid.pause();

    const srcVideo = card.querySelector('video');
    const srcImg = card.querySelector('img');

    if (lbMedia) {
      lbMedia.innerHTML = '';
      if (srcVideo) {
        const vid = document.createElement('video');
        vid.src = srcVideo.getAttribute('src') || srcVideo.dataset.src || '';
        vid.controls = true;
        vid.autoplay = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.muted = false;
        lbMedia.appendChild(vid);
        vid.play().catch(() => {
          vid.muted = true;
          vid.play().catch(() => {});
        });
      } else if (srcImg) {
        const img = document.createElement('img');
        img.src = srcImg.getAttribute('src') || '';
        img.alt = srcImg.getAttribute('alt') || card.dataset.eventTitle || '';
        lbMedia.appendChild(img);
      }
    }

    const iconKey = card.dataset.pixelIcon || 'bolt';
    if (lbPixel) lbPixel.innerHTML = PENCIL_SKETCHES[iconKey] || PENCIL_SKETCHES.bolt;
    if (lbMeta) lbMeta.textContent = card.dataset.eventMeta || '';
    if (lbCount) {
      lbCount.textContent = `${String(safeIdx + 1).padStart(2, '0')} / ${String(eventCards.length).padStart(2, '0')}`;
    }
    if (lbTitle) lbTitle.textContent = card.dataset.eventTitle || '';
    if (lbDesc) lbDesc.textContent = card.dataset.eventDesc || '';
  }

  function openLightbox(idx) {
    if (!lightbox) return;
    renderLightbox(idx);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lbCloseBtn?.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    const vid = lbMedia?.querySelector('video');
    if (vid) vid.pause();
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  eventCards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  if (lightbox) {
    lbCloseBtn?.addEventListener('click', closeLightbox);
    lightbox.querySelector('[data-lb-close]')?.addEventListener('click', closeLightbox);
    lbPrevBtn?.addEventListener('click', () => renderLightbox(lbCurrentIdx - 1));
    lbNextBtn?.addEventListener('click', () => renderLightbox(lbCurrentIdx + 1));

    window.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') renderLightbox(lbCurrentIdx - 1);
      else if (e.key === 'ArrowRight') renderLightbox(lbCurrentIdx + 1);
    });
  }

  // Continuous RGB Color Stops for Background, Ribbon Line (Gold -> Graphite Gray), and Pencil Sketches
  const bgColorStops = [
    { p: 0.0, rgb: [20, 22, 18] },     // #141612 Deep Charcoal-Obsidian
    { p: 0.45, rgb: [114, 112, 104] }, // #727068 Warm Slate Midtone
    { p: 0.78, rgb: [221, 220, 212] }, // #DDDCD4 Warm Stone
    { p: 1.0, rgb: [248, 248, 246] },  // #F8F8F6 Gallery Alabaster
  ];

  const lineColorStops = [
    { p: 0.0, rgb: [255, 219, 88] },   // #ffdb58 Xtreme Yellow on Dark
    { p: 0.40, rgb: [214, 198, 128] }, // Warm Muted Gold-Stone
    { p: 0.70, rgb: [126, 128, 122] }, // Medium Graphite Gray
    { p: 1.0, rgb: [104, 106, 102] },  // #686a66 Refined Graphite Gray on White
  ];

  const sketchColorStops = [
    { p: 0.0, rgb: [240, 234, 206] },  // Soft Chalk-Pencil Cream on Dark
    { p: 0.45, rgb: [164, 162, 154] }, // Warm Slate Graphite
    { p: 1.0, rgb: [96, 98, 94] },     // Crisp Pencil Graphite on White
  ];

  // Animated SVG Stroke-Draw Signatures inside Section A
  const sigPaths = document.querySelectorAll('.w-signature path');
  sigPaths.forEach((path) => {
    try {
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = prefersReduced ? '0' : `${len}`;
    } catch {
      // Ignore if SVG not laid out yet
    }
  });

  if (!prefersReduced && sigPaths.length && 'IntersectionObserver' in window) {
    const sigObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll('path').forEach((p, idx) => {
              p.style.transition = `stroke-dashoffset 1.35s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 0.18}s`;
              p.style.strokeDashoffset = '0';
            });
            sigObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    document.querySelectorAll('.w-signature').forEach((svg) => sigObs.observe(svg));
  }

  // --- B. Section B: Chamfered Wireframe Hall of Flavors Click Sync ---
  document.querySelectorAll('.notched-card[data-hall-edition]').forEach((card) => {
    card.addEventListener('click', () => {
      const ed = card.dataset.hallEdition;
      if (ed && typeof onSelectEdition === 'function') {
        onSelectEdition(ed, true, true);
        const drinksSec = document.getElementById('our-drinks');
        drinksSec?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  // --- C. Section C: Concave Curved-Seam Multi-Depth Floating Parallax ---
  const seamSection = document.getElementById('altitude-culture');
  const depthEls = seamSection
    ? Array.from(seamSection.querySelectorAll('[data-speed]')).map((el) => ({
        el,
        speed: parseFloat(el.dataset.speed || '0'),
        smoothY: 0,
      }))
    : [];

  // --- Nav Scroll-Spy (Active Section Highlight in Desktop & Mobile Navbars) ---
  const navLinks = Array.from(document.querySelectorAll('.header-nav a[href^="#"], .mobile-nav-links a[href^="#"]'))
    .map((a) => ({
      link: a,
      href: a.getAttribute('href'),
      target: document.getElementById(a.getAttribute('href').slice(1)),
    }))
    .filter((item) => item.target);

  function updateNavScrollSpy() {
    if (!navLinks.length) return;
    const triggerY = (window.innerHeight || 900) * 0.34;
    let activeHref = null;
    for (let i = 0; i < navLinks.length; i++) {
      const rect = navLinks[i].target.getBoundingClientRect();
      if (rect.top <= triggerY) {
        activeHref = navLinks[i].href;
      }
    }
    const docEl = document.documentElement;
    if (window.scrollY + (window.innerHeight || 900) >= docEl.scrollHeight - 24) {
      const contactLink = navLinks.find((item) => item.href === '#contact');
      if (contactLink) activeHref = '#contact';
    }
    for (let i = 0; i < navLinks.length; i++) {
      navLinks[i].link.classList.toggle('is-active', navLinks[i].href === activeHref);
    }
  }

  // --- D. Section D: Scroll-Scrubbed 7-Card Parabolic Arc Fan Deck ---
  const fanSection = document.getElementById('in-the-wild');
  const fanCards = fanSection
    ? Array.from(fanSection.querySelectorAll('.fan-card')).map((el) => ({
        el,
        index: parseInt(el.dataset.fanIndex || '0', 10),
      }))
    : [];

  // Pre-warm and pre-decode all 7 creator images before the user scrolls into the fan deck
  if (fanSection && fanCards.length) {
    let fanWarmed = false;
    const warmFanImages = () => {
      if (fanWarmed) return;
      fanWarmed = true;
      fanCards.forEach(({ el }) => {
        const img = el.querySelector('img');
        if (!img) return;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
      });
    };

    if ('IntersectionObserver' in window) {
      const fanObs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            warmFanImages();
            fanObs.disconnect();
          }
        },
        { rootMargin: '1200px 0px' }
      );
      fanObs.observe(fanSection);
    }

    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(warmFanImages, { timeout: 2500 });
    } else {
      window.setTimeout(warmFanImages, 1200);
    }
  }

  // Unified damped scroll state (with cached layout metrics & dirty checks to avoid idle DOM thrashing)
  const state = {
    worldTarget: 0,
    worldSmooth: -1,
    worldInView: false,
    worldMaxShift: 0,
    worldLastIsLight: null,
    fanTarget: prefersReduced ? 1 : 0,
    fanSmooth: -1,
    seamOffsetTarget: 0,
    seamActive: false,
    vw: window.innerWidth || 1440,
  };

  function measureCachedWidths() {
    state.vw = window.innerWidth || 1440;
    if (worldHCanvas) {
      state.worldMaxShift = Math.max(worldHCanvas.scrollWidth - state.vw, 0);
    }
    buildEventRibbon();
    if (state.worldSmooth >= 0) {
      updateEventRibbon(state.worldSmooth);
    }
  }

  function sampleScrollProgress() {
    const vh = window.innerHeight || 900;
    const isMobile = state.vw < 768;

    // 1. Section A horizontal collage progress
    if (worldPinTrack && !isMobile) {
      const rect = worldPinTrack.getBoundingClientRect();
      const scrollable = Math.max(worldPinTrack.offsetHeight - vh, 1);
      state.worldTarget = clamp01(-rect.top / scrollable);
      state.worldInView = rect.top <= 68 && rect.bottom >= 68;
    } else {
      state.worldInView = false;
    }

    // 2. Section C multi-depth parallax offset relative to viewport center
    if (seamSection) {
      const rect = seamSection.getBoundingClientRect();
      state.seamActive = rect.bottom > -200 && rect.top < vh + 200;
      if (state.seamActive) {
        state.seamOffsetTarget = rect.top + rect.height * 0.5 - vh * 0.5;
      }
    }

    // 3. Section D 7-card parabolic fan deck progress (top 92% -> 16%)
    if (fanSection && !isMobile) {
      const rect = fanSection.getBoundingClientRect();
      const startY = vh * 0.92;
      const endY = vh * 0.16;
      state.fanTarget = prefersReduced ? 1 : clamp01((startY - rect.top) / Math.max(startY - endY, 1));
    }

    // 4. Primary Navbar Scroll-Spy
    updateNavScrollSpy();
    ensureTick();
  }

  let lastTime = performance.now();
  let rafId = 0;

  function ensureTick() {
    if (rafId || document.hidden) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function tick(now) {
    rafId = 0;
    if (document.hidden) return;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    const isMobile = state.vw < 768;
    const damp = prefersReduced ? 1 : 1 - Math.exp(-8.5 * dt);
    let needsNextFrame = false;

    // 1. Update Section A Pinned Horizontal Collage + Color Morph + Scroll-Drawn Pencil Ribbon
    if (worldSection && worldPinTrack && worldHCanvas && !isMobile) {
      const initial = state.worldSmooth < 0;
      if (initial) state.worldSmooth = state.worldTarget;
      const diff = state.worldTarget - state.worldSmooth;
      if (initial || Math.abs(diff) > 0.00015 || state.worldLastIsLight === null) {
        const snapped = Math.abs(diff) < 0.00015;
        state.worldSmooth = snapped ? state.worldTarget : state.worldSmooth + diff * damp;
        if (!snapped) needsNextFrame = true;
        worldHCanvas.style.transform = `translate3d(${(-state.worldSmooth * state.worldMaxShift).toFixed(1)}px, 0, 0)`;

        updateEventRibbon(state.worldSmooth);

        const bg = sampleColorStops(bgColorStops, state.worldSmooth);
        const lineCol = sampleColorStops(lineColorStops, state.worldSmooth);
        const sketchCol = sampleColorStops(sketchColorStops, state.worldSmooth);
        worldSection.style.setProperty('--world-bg', bg);
        worldSection.style.setProperty('--world-line', lineCol);
        worldSection.style.setProperty('--world-sketch', sketchCol);

        const isLight = state.worldSmooth >= 0.45;
        if (isLight !== state.worldLastIsLight) {
          state.worldLastIsLight = isLight;
          worldSection.classList.toggle('is-light-surface', isLight);
          worldSection.style.setProperty('--world-ink', isLight ? '#111111' : '#f8f8f6');
          worldSection.style.setProperty('--world-muted', isLight ? '#666662' : 'rgba(248, 248, 246, 0.65)');
          worldSection.style.setProperty('--world-border', isLight ? 'rgba(17, 17, 17, 0.22)' : 'rgba(248, 248, 246, 0.24)');
          worldSection.style.setProperty('--world-sig', isLight ? '#686a66' : '#ffdb58');
        }
      }

      if (headerEl && state.worldInView) {
        const isLight = state.worldSmooth >= 0.45;
        headerEl.classList.toggle('is-scrolled', isLight);
        headerEl.classList.toggle('is-on-dark', !isLight);
        headerEl.classList.remove('is-on-blue');
      }
    }

    // 2. Update Section C Multi-Depth Floating Parallax (only when near viewport & moving!)
    if (!prefersReduced && !isMobile && depthEls.length && state.seamActive) {
      for (let i = 0; i < depthEls.length; i++) {
        const item = depthEls[i];
        const targetY = state.seamOffsetTarget * item.speed;
        const diff = targetY - item.smoothY;
        if (Math.abs(diff) > 0.05) {
          item.smoothY += diff * damp;
          item.el.style.transform = `translate3d(0, ${item.smoothY.toFixed(1)}px, 0)`;
          needsNextFrame = true;
        }
      }
    }

    // 3. Update Section D 7-Card Parabolic Arc Fan Deck (only when value actually changes!)
    if (fanCards.length && !isMobile) {
      const initial = state.fanSmooth < 0;
      if (initial) state.fanSmooth = state.fanTarget;
      const diff = state.fanTarget - state.fanSmooth;
      if (initial || Math.abs(diff) > 0.0002) {
        const snapped = Math.abs(diff) < 0.0002;
        state.fanSmooth = snapped ? state.fanTarget : state.fanSmooth + diff * damp;
        if (!snapped) needsNextFrame = true;
        const p = state.fanSmooth;
        const spreadStep = Math.min(state.vw * 0.128, 255);
        const archDepth = Math.min(state.vw * 0.022, 34);

        for (let i = 0; i < fanCards.length; i++) {
          const { el, index } = fanCards[i];
          const absI = Math.abs(index);

          const startX = index * 28;
          const endX = index * spreadStep;
          const x = startX + (endX - startX) * p;

          const startY = 96 + absI * 24;
          const endY = absI * absI * archDepth;
          const y = startY + (endY - startY) * p;

          const startRot = index * 2.0;
          const endRot = index * 10.5;
          const rot = startRot + (endRot - startRot) * p;

          const scale = 0.88 + 0.12 * p;

          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        }
      }
    }

    if (needsNextFrame) {
      rafId = requestAnimationFrame(tick);
    }
  }

  let scrollSampleRaf = 0;
  function scheduleScrollSample() {
    if (scrollSampleRaf) return;
    scrollSampleRaf = requestAnimationFrame(() => {
      scrollSampleRaf = 0;
      sampleScrollProgress();
    });
  }

  let resizeTimer = null;
  window.addEventListener('scroll', scheduleScrollSample, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) scheduleScrollSample();
  });
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      measureCachedWidths();
      sampleScrollProgress();
    }, 80);
  }, { passive: true });

  window.addEventListener('load', () => {
    measureCachedWidths();
    sampleScrollProgress();
  }, { once: true });

  measureCachedWidths();
  sampleScrollProgress();
  ensureTick();
}
