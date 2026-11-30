import {
  EDITIONS,
  EDITION_ORDER,
  createHeroCan,
  createStudioCan,
  isWebGLAvailable,
  loadNormalizedGLB,
  prewarmEditionTextures,
  probeDefaultGLB,
} from './can3d.js?v=31';
import { CanBlastEngine } from './blast.js?v=20';
import { FlavorStageTransition } from './flavorObjects.js?v=24';
import { initEditorialMotion } from './editorialMotion.js?v=20';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

async function waitForEditorialFonts() {
  if (!document.fonts || !document.fonts.ready) return;
  await Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 1200)),
  ]);
}

async function init() {
  await waitForEditorialFonts();

  const state = {
    activeEdition: 'classic',
    caseItems: new Map(),
  };

  // --- 1. Initialize Hardened 3D Can Renderers (WebGL + Automatic 2D Cylindrical Fallback) ---
  const heroCanvasEl = document.getElementById('hero-can-canvas');
  const studioCanvasEl = document.getElementById('studio-can-canvas');
  const studioBlastCanvasEl = document.getElementById('studio-blast-canvas');
  const studioCard = document.getElementById('studio-card');
  const studioColorWave = document.getElementById('studio-color-wave');
  const studioBgTitle = document.getElementById('studio-bg-title');
  const studioSubtitlePill = document.getElementById('studio-subtitle-pill');
  const blastStampEl = document.getElementById('blast-stamp');
  const flavorShockwave = document.getElementById('flavor-shockwave');
  const heroShockRing = document.getElementById('hero-shock-ring');
  let heroCan = null;
  let studioCan = null;
  let studioBlastEngine = null;
  let loadedExternalGLB = null;

  try {
    if (heroCanvasEl) heroCan = createHeroCan(heroCanvasEl, state.activeEdition);
    if (studioBlastCanvasEl) studioBlastEngine = new CanBlastEngine(studioBlastCanvasEl, state.activeEdition);
  } catch (err) {
    console.error('Hero 3D initialization error:', err);
  }

  function ensureStudioCan() {
    if (studioCan || !studioCanvasEl) return;
    try {
      studioCan = createStudioCan(studioCanvasEl, state.activeEdition);
      if (loadedExternalGLB) {
        studioCan.setCustomModel(loadedExternalGLB, state.activeEdition);
      } else {
        studioCan.precompile?.();
      }
      if (studioCan?.canvas) canvasObserver.observe(studioCan.canvas);
    } catch (err) {
      console.error('Studio 3D initialization error:', err);
    }
  }

  // Pre-warm flavor wrap textures & pre-compile studio shaders shortly after load
  // so scrolling to the 3D Lab or switching flavors has ZERO main-thread freeze.
  setTimeout(() => {
    ensureStudioCan();
    prewarmEditionTextures(state.activeEdition);
  }, 800);

  window.__agroDebug = {
    getState: () => {
      const gl = heroCan?.renderer?.getContext?.();
      return {
        mode: heroCan?.isFallback2D ? '2D-cylinder-fallback' : 'three-webgl',
        webglAvailable: isWebGLAvailable(),
        hasHeroCan: Boolean(heroCan),
        hasStudioCan: Boolean(studioCan),
        heroVisible: heroCan?.isVisible,
        heroIntro: heroCan?.introProgress,
        heroCanvasSize: heroCan?.canvas ? [heroCan.canvas.width, heroCan.canvas.height] : null,
        glContext: gl ? (gl.isContextLost() ? 'lost' : gl.getParameter(gl.RENDERER)) : 'fallback-2d',
      };
    },
  };

  // Auto-load ./assets/can/scene.gltf (or .glb) on hardware GPUs (software renderers keep the fast 1.2k-tri procedural can)
  async function applyExternalGLB(url) {
    if (!isWebGLAvailable()) return;
    try {
      const normalized = await loadNormalizedGLB(url);
      loadedExternalGLB = normalized;
      if (heroCan) heroCan.setCustomModel(normalized, state.activeEdition);
      if (studioCan) studioCan.setCustomModel(normalized, state.activeEdition);
    } catch (err) {
      console.warn('Could not load custom GLB model:', err);
    }
  }

  probeDefaultGLB().then((url) => {
    if (url && !heroCan?.gpu?.isSoftware) applyExternalGLB(url);
  });

  // Optional 1-click .GLB preview button + drag-and-drop on dark studio card
  const loadGlbBtn = document.getElementById('load-glb-btn');
  const glbFileInput = document.getElementById('glb-file-input');

  loadGlbBtn?.addEventListener('click', () => glbFileInput?.click());
  glbFileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    ensureStudioCan();
    const blobUrl = URL.createObjectURL(file);
    applyExternalGLB(blobUrl).finally(() => {
      if (loadGlbBtn) loadGlbBtn.textContent = 'GLB Loaded ✓';
    });
  });

  if (studioCard) {
    studioCard.addEventListener('dragover', (e) => {
      e.preventDefault();
    });
    studioCard.addEventListener('drop', (e) => {
      e.preventDefault();
      const file = e.dataTransfer?.files?.[0];
      if (!file || !/\.(glb|gltf)$/i.test(file.name)) return;
      ensureStudioCan();
      const blobUrl = URL.createObjectURL(file);
      applyExternalGLB(blobUrl).finally(() => {
        if (loadGlbBtn) loadGlbBtn.textContent = 'GLB Loaded ✓';
      });
    });
  }

  let hasStudioBlastedOnScroll = false;
  let isStudioInView = false;

  function triggerStudioCrackBlast(intensity = 1.15, showStamp = true) {
    ensureStudioCan();
    const nozzle = studioCan?.getNozzleScreenPos?.() || {
      x: (studioCard?.clientWidth || window.innerWidth) * 0.5,
      y: (studioCard?.clientHeight || window.innerHeight) * 0.28,
    };
    studioBlastEngine?.erupt(nozzle.x, nozzle.y, intensity);
    studioCan?.triggerStunt?.(intensity);

    if (!prefersReducedMotion) {
      if (studioCard) {
        studioCard.classList.remove('is-blasting');
        void studioCard.offsetWidth;
        studioCard.classList.add('is-blasting');
      }
      if (showStamp && blastStampEl) {
        blastStampEl.classList.remove('is-flashing');
        void blastStampEl.offsetWidth;
        blastStampEl.classList.add('is-flashing');
      }
    }
  }

  function sweepStudioColorWave() {
    if (prefersReducedMotion || !studioColorWave) return;
    studioColorWave.classList.remove('is-sweeping');
    void studioColorWave.offsetWidth;
    studioColorWave.classList.add('is-sweeping');
  }

  // Pause offscreen canvases, lazy-init studio turntable, and auto-blast on scroll entry
  const canvasObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (heroCan && entry.target === heroCan.canvas) {
          heroCan.setVisible(entry.isIntersecting);
        }
        if (entry.target === studioCard) {
          isStudioInView = entry.isIntersecting;
          if (entry.isIntersecting) {
            ensureStudioCan();
            if (!hasStudioBlastedOnScroll) {
              hasStudioBlastedOnScroll = true;
              setTimeout(() => triggerStudioCrackBlast(1.15, true), 260);
            }
          } else {
            hasStudioBlastedOnScroll = false;
          }
        }
        if (studioCan && entry.target === studioCan.canvas) {
          studioCan.setVisible(entry.isIntersecting);
        }
      });
    },
    { rootMargin: '120px 0px', threshold: 0.25 }
  );
  if (heroCan?.canvas) canvasObserver.observe(heroCan.canvas);
  if (studioCard) canvasObserver.observe(studioCard);

  // Double-click the 3D studio can to crack open & blast!
  studioCard?.addEventListener('dblclick', () => triggerStudioCrackBlast(1.3, true));

  // --- 2. Damped Smooth Scroll Choreography (Zero Wheel Hijack, Pure rAF Fluidity) ---
  const heroTrack = document.getElementById('hero-track');
  const header = document.getElementById('site-header');
  const closingBand = document.getElementById('contact');

  let targetHeroProgress = 0;
  let dampedHeroProgress = -1;
  let lastWrittenHeroProgress = -1;
  let lastFrameTime = performance.now();

  function sampleScrollTargets() {
    if (!heroTrack) return;
    const trackRect = heroTrack.getBoundingClientRect();
    const scrollable = Math.max(heroTrack.offsetHeight - window.innerHeight, 1);
    targetHeroProgress = Math.max(0, Math.min(1, -trackRect.top / scrollable));

    if (heroCan) {
      heroCan.setScrollProgress(targetHeroProgress);
    }

    // Header state transition: Transparent over Everest -> White Light Bar -> Royal Blue / Obsidian Dark
    const pastHero = trackRect.bottom <= 76;
    const studioRect = studioCard?.getBoundingClientRect();
    const hallRect = document.getElementById('hall-of-flavors')?.getBoundingClientRect();
    const closingRect = closingBand?.getBoundingClientRect();
    const onBlue = Boolean(
      (studioRect && studioRect.top <= 68 && studioRect.bottom >= 68) ||
      (closingRect && closingRect.top <= 68)
    );
    const onDarkHall = Boolean(hallRect && hallRect.top <= 68 && hallRect.bottom >= 68);

    header?.classList.toggle('is-scrolled', pastHero && !onBlue && !onDarkHall);
    header?.classList.toggle('is-on-blue', pastHero && onBlue);
    header?.classList.toggle('is-on-dark', pastHero && onDarkHall);
  }

  function tickParallax(now) {
    requestAnimationFrame(tickParallax);
    const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;

    if (dampedHeroProgress < 0) {
      dampedHeroProgress = targetHeroProgress;
    } else if (prefersReducedMotion) {
      dampedHeroProgress = targetHeroProgress;
    } else {
      const alpha = 1 - Math.exp(-9.5 * dt);
      dampedHeroProgress += (targetHeroProgress - dampedHeroProgress) * alpha;
    }

    if (Math.abs(targetHeroProgress - dampedHeroProgress) < 0.0002) {
      dampedHeroProgress = targetHeroProgress;
    }

    // Only touch CSS custom properties when value actually changed (avoids per-frame :root style recalc!)
    if (Math.abs(dampedHeroProgress - lastWrittenHeroProgress) > 0.0001) {
      lastWrittenHeroProgress = dampedHeroProgress;
      document.documentElement.style.setProperty('--hero-progress', dampedHeroProgress.toFixed(4));
      const mtnScale = prefersReducedMotion ? 1 : 1 + dampedHeroProgress * 0.042;
      document.documentElement.style.setProperty('--hero-mtn-scale', mtnScale.toFixed(4));
    }
  }

  window.addEventListener('scroll', sampleScrollTargets, { passive: true });
  window.addEventListener('resize', sampleScrollTargets, { passive: true });
  sampleScrollTargets();
  requestAnimationFrame(tickParallax);

  // Smooth anchor scrolling (editorial easing, zero jump)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  });

  // --- 3. Editorial Content Reveal (Pattern 3) ---
  const revealEls = document.querySelectorAll('.editorial-reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -36px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // --- 4. Synchronized Edition Switcher (Hero Dots + Dark Feature Card Tabs) ---
  const heroDots = document.querySelectorAll('.edition-dot');
  const editionTabs = document.querySelectorAll('.edition-tab');
  const activeEditionNameEl = document.getElementById('active-edition-name');
  const editionNotesEl = document.getElementById('edition-notes');
  const editionSpecsEl = document.getElementById('edition-specs');
  const studioStuntBtn = document.getElementById('studio-stunt-btn');
  const studioPrevBtn = document.getElementById('studio-prev-btn');
  const studioNextBtn = document.getElementById('studio-next-btn');
  const studioRouletteBtn = document.getElementById('studio-roulette-btn');

  function fireShockwave() {
    if (prefersReducedMotion) return;
    if (flavorShockwave) {
      flavorShockwave.classList.remove('is-firing');
      void flavorShockwave.offsetWidth;
      flavorShockwave.classList.add('is-firing');
    }
    if (heroShockRing) {
      heroShockRing.classList.remove('is-pulsing');
      void heroShockRing.offsetWidth;
      heroShockRing.classList.add('is-pulsing');
    }
  }

  // Trigger initial summit launch ring shortly after load
  if (!prefersReducedMotion) {
    setTimeout(() => {
      heroShockRing?.classList.add('is-pulsing');
    }, 320);
  }

  const heroFlavorLabelEl = document.getElementById('hero-flavor-label');

  // Dialed-style smooth curtain wipe + depth-layered floating flavor objects (Hero & Flavor Lab)
  const heroStageTransition = new FlavorStageTransition({
    curtainBaseEl: document.getElementById('hero-curtain-base'),
    curtainWipeEl: document.getElementById('hero-curtain-wipe'),
    objectsStageEl: document.getElementById('hero-flavor-objects'),
    mode: 'hero',
    initialEdition: state.activeEdition,
  });

  const studioStageTransition = new FlavorStageTransition({
    curtainBaseEl: document.getElementById('studio-curtain-base'),
    curtainWipeEl: document.getElementById('studio-curtain-wipe'),
    objectsStageEl: document.getElementById('studio-flavor-objects'),
    mode: 'studio',
    initialEdition: state.activeEdition,
  });

  function selectEdition(key, withBurst = false, burstStudio = false) {
    if (!EDITIONS[key] || key === state.activeEdition) return;
    const prevIdx = EDITION_ORDER.indexOf(state.activeEdition);
    const nextIdx = EDITION_ORDER.indexOf(key);
    const dir = nextIdx >= prevIdx ? 1 : -1;

    state.activeEdition = key;
    const ed = EDITIONS[key];
    document.body.dataset.edition = key;

    // 1. Unified 0.85s ambient backdrop crossfade + pooled orbital fruit drift
    heroStageTransition.transitionTo(key, dir);
    studioStageTransition.transitionTo(key, dir);

    if (heroFlavorLabelEl) {
      heroFlavorLabelEl.classList.add('is-sliding');
      setTimeout(() => {
        heroFlavorLabelEl.textContent = `${ed.name} · ${ed.subtitle}`;
        heroFlavorLabelEl.classList.remove('is-sliding');
      }, 280);
    }

    if (withBurst) {
      sweepStudioColorWave();
    }

    heroDots.forEach((btn) => {
      const active = btn.dataset.edition === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    editionTabs.forEach((tab) => {
      const active = tab.dataset.edition === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (activeEditionNameEl) activeEditionNameEl.textContent = ed.name;
    if (editionNotesEl) editionNotesEl.textContent = ed.notes;
    if (editionSpecsEl) {
      editionSpecsEl.textContent = `${ed.volume}  ·  ${ed.taurine} TAURINE  ·  ${ed.caffeine} CAFFEINE  ·  SERVE ${ed.serveTemp}`;
    }
    if (studioSubtitlePill) studioSubtitlePill.textContent = ed.subtitle;
    if (studioBgTitle) {
      studioBgTitle.classList.add('is-switching');
      setTimeout(() => {
        studioBgTitle.textContent = ed.name.toUpperCase();
        studioBgTitle.classList.remove('is-switching');
      }, 280);
    }

    // 2. Synchronized 180° Backface Spin-Reveal + lerped rim light on both Hero & Studio cans
    if (heroCan) heroCan.setEdition(key, dir);
    if (studioCan) studioCan.setEdition(key, dir);
    if (studioBlastEngine) studioBlastEngine.setEdition(key);
    if (burstStudio) triggerStudioCrackBlast(1.05, false);
  }

  function stepEdition(delta) {
    const idx = EDITION_ORDER.indexOf(state.activeEdition);
    const nextIdx = (idx + delta + EDITION_ORDER.length) % EDITION_ORDER.length;
    selectEdition(EDITION_ORDER[nextIdx], false, false);
  }

  heroDots.forEach((btn) => btn.addEventListener('click', () => selectEdition(btn.dataset.edition, false, false)));
  editionTabs.forEach((tab) => tab.addEventListener('click', () => selectEdition(tab.dataset.edition, false, false)));

  studioPrevBtn?.addEventListener('click', () => stepEdition(-1));
  studioNextBtn?.addEventListener('click', () => stepEdition(1));

  studioStuntBtn?.addEventListener('click', () => {
    triggerStudioCrackBlast(1.3, true);
  });

  // Flavor Roulette: rapidly spins through flavors & blasts into a surprise pick!
  let rouletteTimer = null;
  studioRouletteBtn?.addEventListener('click', () => {
    if (rouletteTimer) return;
    ensureStudioCan();
    const others = EDITION_ORDER.filter((k) => k !== state.activeEdition);
    const finalKey = others[Math.floor(Math.random() * others.length)];
    let step = 0;
    const totalSteps = 6;
    const tick = () => {
      step++;
      if (step < totalSteps) {
        const pick = EDITION_ORDER[(EDITION_ORDER.indexOf(state.activeEdition) + 1) % EDITION_ORDER.length];
        selectEdition(pick, false, false);
        studioCan?.triggerStunt?.(0.65);
        rouletteTimer = setTimeout(tick, 95 + step * 35);
      } else {
        rouletteTimer = null;
        selectEdition(finalKey, true, false);
        triggerStudioCrackBlast(1.35, true);
      }
    };
    tick();
  });

  // Keyboard Left / Right flavor switching when viewing the Flavor Lab
  document.addEventListener('keydown', (e) => {
    if (!isStudioInView) return;
    if (e.key === 'ArrowRight') stepEdition(1);
    if (e.key === 'ArrowLeft') stepEdition(-1);
  });

  // --- 4B. Lenis Smooth Scroll + GSAP ScrollTrigger + Kinetic Stunts ---
  const scrollProgressBar = document.getElementById('scroll-progress-bar');
  let scrollVelocity = 0;
  let lastScrollY = window.scrollY;

  if (!prefersReducedMotion && typeof window.Lenis === 'function') {
    const lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.on('scroll', (e) => {
      scrollVelocity = e.velocity || 0;
      sampleScrollTargets();
      if (window.ScrollTrigger) window.ScrollTrigger.update();
    });
    const rafLenis = (time) => {
      lenis.raf(time);
      requestAnimationFrame(rafLenis);
    };
    requestAnimationFrame(rafLenis);
  }

  // Velocity-Reactive Dual Kinetic Marquees + Top Progress Bar (cached geometry, zero layout thrashing!)
  const marqueeTracks = Array.from(document.querySelectorAll('.marquee-track')).map((el) => ({
    el,
    dir: Number(el.dataset.direction || 1),
    offset: 0,
    halfW: 1200,
    visible: false,
  }));

  let cachedMaxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  let lastProgressPct = -1;

  function measureKineticMetrics() {
    cachedMaxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    marqueeTracks.forEach((track) => {
      track.halfW = track.el.scrollWidth * 0.5 || 1200;
    });
  }
  measureKineticMetrics();
  window.addEventListener('resize', measureKineticMetrics, { passive: true });

  if ('IntersectionObserver' in window && marqueeTracks.length) {
    const marqueeObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const track = marqueeTracks.find((t) => t.el === entry.target || t.el.parentElement === entry.target);
          if (track) track.visible = entry.isIntersecting;
        });
      },
      { rootMargin: '120px 0px' }
    );
    marqueeTracks.forEach((track) => marqueeObs.observe(track.el.parentElement || track.el));
  }

  function tickKineticMotion() {
    requestAnimationFrame(tickKineticMotion);

    const scrollY = window.scrollY;
    const totalPct = Math.max(0, Math.min(1, scrollY / cachedMaxScroll));
    if (scrollProgressBar && Math.abs(totalPct - lastProgressPct) > 0.0005) {
      lastProgressPct = totalPct;
      scrollProgressBar.style.transform = `scaleX(${totalPct.toFixed(4)})`;
    }

    if (prefersReducedMotion) return;

    const nativeVel = (scrollY - lastScrollY) * 0.45;
    lastScrollY = scrollY;
    scrollVelocity = scrollVelocity * 0.88 + nativeVel * 0.12;
    const speedBoost = Math.min(Math.abs(scrollVelocity), 32);
    const skewDeg = Math.max(-7, Math.min(7, scrollVelocity * 0.25));

    for (let i = 0; i < marqueeTracks.length; i++) {
      const track = marqueeTracks[i];
      if (!track.visible) continue;
      track.offset += (0.85 + speedBoost * 0.22) * track.dir;
      if (track.offset >= track.halfW) track.offset -= track.halfW;
      if (track.offset < 0) track.offset += track.halfW;
      track.el.style.transform = `translate3d(${-track.offset}px, 0, 0) skewX(${skewDeg.toFixed(2)}deg)`;
    }
  }
  requestAnimationFrame(tickKineticMotion);

  // Interactive Cursor-Tracking Spotlight Bento Cards
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // Magnetic CTA Pull Micro-Interaction
  if (!prefersReducedMotion) {
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width * 0.5)) * 0.24;
        const dy = (e.clientY - (r.top + r.height * 0.5)) * 0.24;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  // Live Tachometer Count-Up Spec Numerals
  const countEls = document.querySelectorAll('.count-up');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const countObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.target || 0);
          const start = performance.now();
          const dur = 1200;
          const step = (now) => {
            const p = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - p, 4);
            const val = Math.round(target * eased);
            el.textContent = target >= 1000 ? val.toLocaleString() : String(val);
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          obs.unobserve(el);
        });
      },
      { threshold: 0.35 }
    );
    countEls.forEach((el) => countObs.observe(el));
  }

  // GSAP ScrollTrigger Staggered Metric Cells
  if (!prefersReducedMotion && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    if (document.querySelector('.metric-cell')) {
      window.gsap.from('.metric-cell', {
        y: 32,
        opacity: 0,
        duration: 0.75,
        stagger: 0.09,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.metrics-strip-inner',
          start: 'top 84%',
          once: true,
        },
      });
    }

    if (document.querySelector('.benefit-item')) {
      window.gsap.from('.benefit-item', {
        y: 40,
        opacity: 0,
        scale: 0.92,
        duration: 0.75,
        stagger: 0.1,
        ease: 'back.out(1.4)',
        scrollTrigger: {
          trigger: '.benefits-grid',
          start: 'top 82%',
          once: true,
        },
      });
    }

    if (document.querySelector('.st-char')) {
      window.gsap.from('.st-char', {
        y: 68,
        opacity: 0,
        rotation: -12,
        duration: 0.75,
        stagger: 0.04,
        ease: 'back.out(1.7)',
        scrollTrigger: {
          trigger: '.sweet-hero-cta-wrap',
          start: 'top 82%',
          once: true,
        },
      });
    }
  }

  // --- 5. Tasting Case & Trade Drawer ---
  const drawer = document.getElementById('case-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const openDrawerBtn = document.getElementById('open-drawer-btn');
  const closeDrawerBtn = document.getElementById('close-drawer-btn');
  const monumentalCtaBtn = document.getElementById('monumental-cta-btn');
  const studioAddBtn = document.getElementById('studio-add-btn');
  const footerContactBtn = document.getElementById('footer-contact-btn');
  const footerFindBtn = document.getElementById('footer-find-btn');
  const inlineInquireLink = document.getElementById('inline-inquire-link');
  const caseCountEl = document.getElementById('case-count');
  const caseItemsEl = document.getElementById('case-items');
  const inquiryForm = document.getElementById('inquiry-form');
  const inquiryFeedback = document.getElementById('inquiry-feedback');

  function openDrawer() {
    drawer?.classList.add('is-open');
    backdrop?.classList.add('is-open');
    drawer?.setAttribute('aria-hidden', 'false');
    backdrop?.setAttribute('aria-hidden', 'false');
    closeDrawerBtn?.focus();
  }

  function closeDrawer() {
    drawer?.classList.remove('is-open');
    backdrop?.classList.remove('is-open');
    drawer?.setAttribute('aria-hidden', 'true');
    backdrop?.setAttribute('aria-hidden', 'true');
  }

  function renderCase() {
    let total = 0;
    state.caseItems.forEach((q) => (total += q));
    if (caseCountEl) caseCountEl.textContent = String(total);
    if (!caseItemsEl) return;

    if (total === 0) {
      caseItemsEl.innerHTML =
        '<p class="case-empty">Your tasting case is empty. Add any Xtreme edition from the studio above to begin a tasting or distribution request.</p>';
      return;
    }

    caseItemsEl.innerHTML = '';
    state.caseItems.forEach((qty, key) => {
      const ed = EDITIONS[key];
      const item = document.createElement('div');
      item.className = 'case-item';
      item.innerHTML = `
        <div class="case-item-left">
          <span class="case-swatch" style="background-color: ${ed.swatch};"></span>
          <div>
            <div class="case-item-name">${ed.name}</div>
            <div class="case-item-sub">${ed.subtitle} · 330 ML</div>
          </div>
        </div>
        <div class="case-qty-controls">
          <button type="button" data-dec="${key}" aria-label="Decrease ${ed.name}">−</button>
          <span>${qty}</span>
          <button type="button" data-inc="${key}" aria-label="Increase ${ed.name}">+</button>
        </div>
      `;
      caseItemsEl.appendChild(item);
    });

    caseItemsEl.querySelectorAll('[data-inc]').forEach((b) => {
      b.addEventListener('click', () => addCanToCase(b.dataset.inc, 1, false));
    });
    caseItemsEl.querySelectorAll('[data-dec]').forEach((b) => {
      b.addEventListener('click', () => addCanToCase(b.dataset.dec, -1, false));
    });
  }

  function addCanToCase(key, delta = 1, shouldOpen = true) {
    const next = (state.caseItems.get(key) || 0) + delta;
    if (next <= 0) state.caseItems.delete(key);
    else state.caseItems.set(key, next);
    renderCase();
    if (shouldOpen) openDrawer();
  }

  openDrawerBtn?.addEventListener('click', openDrawer);
  closeDrawerBtn?.addEventListener('click', closeDrawer);
  backdrop?.addEventListener('click', closeDrawer);
  footerContactBtn?.addEventListener('click', openDrawer);
  footerFindBtn?.addEventListener('click', openDrawer);
  inlineInquireLink?.addEventListener('click', (e) => {
    e.preventDefault();
    openDrawer();
  });

  studioAddBtn?.addEventListener('click', () => addCanToCase(state.activeEdition, 1, true));
  monumentalCtaBtn?.addEventListener('click', () => {
    if (state.caseItems.size === 0) addCanToCase(state.activeEdition, 6, true);
    else openDrawer();
  });

  const pullMeTab = document.getElementById('pull-me-tab');
  pullMeTab?.addEventListener('click', () => {
    pullMeTab.classList.add('is-pulled');
    setTimeout(() => {
      pullMeTab.classList.remove('is-pulled');
      if (state.caseItems.size === 0) addCanToCase(state.activeEdition, 6, true);
      else openDrawer();
    }, 220);
  });

  document.querySelectorAll('[data-product-inquire]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const product = btn.getAttribute('data-product-inquire') || 'Agro Thai Portfolio';
      openDrawer();
      if (inquiryFeedback) {
        inquiryFeedback.textContent = `Selected portfolio line: ${product}. Fill your details below for samples or distribution pricing.`;
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer?.classList.contains('is-open')) {
      closeDrawer();
    }
  });

  inquiryForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(inquiryForm);
    const name = String(formData.get('name') || '').trim();
    if (inquiryFeedback) {
      inquiryFeedback.textContent = `Thank you, ${name || 'Partner'}. Your request has been logged for our Kathmandu desk.`;
    }
    inquiryForm.reset();
  });

  // --- 6. Unified Editorial Scroll Motion Engine (Sections A, B, C, D) ---
  initEditorialMotion({
    onSelectEdition: selectEdition,
    headerEl: header,
  });
}

init();
