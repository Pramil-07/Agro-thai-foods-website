/**
 * Agro Thai Foods — Unified Editorial Scroll Motion Engine (Zero-Dependency ES Module)
 * Single hardware-accelerated requestAnimationFrame loop with frame-rate-independent
 * exponential damping (lerp), passive scroll listeners, and prefers-reduced-motion support.
 *
 * Drives:
 *  - Section A (#our-story): Pinned horizontal editorial collage + continuous RGB color morph
 *                            + header contrast flip + SVG stroke-draw signature reveal
 *  - Section B (#hall-of-flavors): Chamfered-notch wireframe edition cards -> flavor switcher
 *  - Section C (#altitude-culture): Multi-depth data-speed floating parallax across curved seam
 *  - Section D (#in-the-wild): Scroll-scrubbed 7-card parabolic playing-card arc fan deck
 */

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export function initEditorialMotion({ onSelectEdition, headerEl } = {}) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- A. Section A: Pinned Horizontal Collage + Continuous RGB Color Morph ---
  const worldSection = document.getElementById('our-story');
  const worldPinTrack = document.getElementById('world-pin-track');
  const worldHCanvas = document.getElementById('world-h-canvas');

  const colorStops = [
    { p: 0.0, rgb: [20, 22, 18] },     // #141612 Deep Charcoal-Obsidian
    { p: 0.45, rgb: [114, 112, 104] }, // #727068 Warm Slate Midtone
    { p: 0.78, rgb: [221, 220, 212] }, // #DDDCD4 Warm Stone
    { p: 1.0, rgb: [248, 248, 246] },  // #F8F8F6 Gallery Alabaster
  ];

  function sampleMorphRGB(p) {
    for (let i = 0; i < colorStops.length - 1; i++) {
      const a = colorStops[i];
      const b = colorStops[i + 1];
      if (p >= a.p && p <= b.p) {
        const t = (p - a.p) / Math.max(b.p - a.p, 0.0001);
        const r = Math.round(a.rgb[0] + (b.rgb[0] - a.rgb[0]) * t);
        const g = Math.round(a.rgb[1] + (b.rgb[1] - a.rgb[1]) * t);
        const bl = Math.round(a.rgb[2] + (b.rgb[2] - a.rgb[2]) * t);
        return `rgb(${r}, ${g}, ${bl})`;
      }
    }
    return 'rgb(248, 248, 246)';
  }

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

  // --- D. Section D: Scroll-Scrubbed 7-Card Parabolic Arc Fan Deck ---
  const fanSection = document.getElementById('in-the-wild');
  const fanCards = fanSection
    ? Array.from(fanSection.querySelectorAll('.fan-card')).map((el) => ({
        el,
        index: parseInt(el.dataset.fanIndex || '0', 10),
      }))
    : [];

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
  }

  let lastTime = performance.now();

  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    const isMobile = state.vw < 768;
    const damp = prefersReduced ? 1 : 1 - Math.exp(-8.5 * dt);

    // 1. Update Section A Pinned Horizontal Collage + Color Morph (only when value actually changes!)
    if (worldSection && worldPinTrack && worldHCanvas && !isMobile) {
      if (state.worldSmooth < 0) state.worldSmooth = state.worldTarget;
      const diff = state.worldTarget - state.worldSmooth;
      if (Math.abs(diff) > 0.00015 || state.worldLastIsLight === null) {
        state.worldSmooth = Math.abs(diff) < 0.00015 ? state.worldTarget : state.worldSmooth + diff * damp;
        worldHCanvas.style.transform = `translate3d(${(-state.worldSmooth * state.worldMaxShift).toFixed(1)}px, 0, 0)`;

        const bg = sampleMorphRGB(state.worldSmooth);
        worldSection.style.setProperty('--world-bg', bg);

        const isLight = state.worldSmooth >= 0.45;
        if (isLight !== state.worldLastIsLight) {
          state.worldLastIsLight = isLight;
          worldSection.classList.toggle('is-light-surface', isLight);
          worldSection.style.setProperty('--world-ink', isLight ? '#111111' : '#f8f8f6');
          worldSection.style.setProperty('--world-muted', isLight ? '#666662' : 'rgba(248, 248, 246, 0.65)');
          worldSection.style.setProperty('--world-border', isLight ? 'rgba(17, 17, 17, 0.22)' : 'rgba(248, 248, 246, 0.24)');
          worldSection.style.setProperty('--world-sig', isLight ? '#1e2ede' : '#ffdb58');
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
        }
      }
    }

    // 3. Update Section D 7-Card Parabolic Arc Fan Deck (only when value actually changes!)
    if (fanCards.length && !isMobile) {
      const initial = state.fanSmooth < 0;
      if (initial) state.fanSmooth = state.fanTarget;
      const diff = state.fanTarget - state.fanSmooth;
      if (initial || Math.abs(diff) > 0.0002) {
        state.fanSmooth = Math.abs(diff) < 0.0002 ? state.fanTarget : state.fanSmooth + diff * damp;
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
  }

  window.addEventListener('scroll', sampleScrollProgress, { passive: true });
  window.addEventListener('resize', () => {
    measureCachedWidths();
    sampleScrollProgress();
  }, { passive: true });
  measureCachedWidths();
  sampleScrollProgress();
  requestAnimationFrame(tick);
}
