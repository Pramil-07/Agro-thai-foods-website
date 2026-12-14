import { getPerfTier } from './perfTier.js';
import {
  EDITIONS,
  EDITION_ORDER,
  createHeroCan,
  createStudioCan,
  isWebGLAvailable,
  loadFlavorCanPack,
  loadFlavorModel,
  loadNormalizedGLB,
  probeDefaultGLB,
} from './can3d.js';
import { CanBlastEngine } from './blast.js';
import { MountainLightningEngine } from './lightning.js';
import { FlavorStageTransition } from './flavorObjects.js';
import { initEditorialMotion } from './editorialMotion.js';

const perfTier = getPerfTier();
const prefersReducedMotion = perfTier.prefersReducedMotion;
const isLowEnd = perfTier.isLowEnd;
const isCoarsePointer = perfTier.isCoarsePointer;

async function waitForEditorialFonts() {
  if (!document.fonts || !document.fonts.ready) return;
  await Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 1200)),
  ]);
}

async function init() {
  // Do not block 3D can init & GLB streaming on font loading over live networks
  const state = {
    activeEdition: 'classic',
    caseItems: new Map(),
  };
  document.body.dataset.edition = state.activeEdition;

  // --- 1. Initialize Hardened 3D Can Renderers (WebGL + Automatic 2D Cylindrical Fallback) ---
  const heroCanvasEl = document.getElementById('hero-can-canvas');
  const heroLightningCanvasEl = document.getElementById('hero-lightning-canvas');
  const studioCanvasEl = document.getElementById('studio-can-canvas');
  const studioBlastCanvasEl = document.getElementById('studio-blast-canvas');
  const studioCard = document.getElementById('studio-card');
  const studioColorWave = document.getElementById('studio-color-wave');
  const studioBgTitle = document.getElementById('studio-bg-title');
  const studioSubtitlePill = document.getElementById('studio-subtitle-pill');
  const flavorShockwave = document.getElementById('flavor-shockwave');
  const heroShockRing = document.getElementById('hero-shock-ring');
  let heroCan = null;
  let heroLightning = null;
  let studioCan = null;
  let studioBlastEngine = null;
  let loadedExternalGLB = null;
  let loadedFlavorPack = null;

  const heroAudioToggleBtn = document.getElementById('hero-audio-toggle');
  const heroAudioIconEl = heroAudioToggleBtn?.querySelector('.hero-audio-icon') || null;
  const heroAudioLabelEl = heroAudioToggleBtn?.querySelector('.hero-audio-label') || null;
  const heroAudioPromptEl = document.getElementById('hero-audio-prompt');
  const heroAudioAllowBtn = document.getElementById('hero-audio-allow');
  const heroAudioDismissBtn = document.getElementById('hero-audio-dismiss');

  function dismissAudioPrompt() {
    if (!heroAudioPromptEl) return;
    heroAudioPromptEl.classList.remove('is-visible');
    heroAudioPromptEl.classList.add('is-dismissed');
  }

  function updateAudioToggleUI(mode) {
    if (!heroAudioToggleBtn) return;
    const isAudible = mode === 'on';
    heroAudioToggleBtn.classList.toggle('is-muted', !isAudible);
    heroAudioToggleBtn.setAttribute('aria-pressed', String(!isAudible));
    if (isAudible) {
      heroAudioToggleBtn.setAttribute('aria-label', 'Mute thunder sound');
      if (heroAudioIconEl) heroAudioIconEl.textContent = '🔊';
      if (heroAudioLabelEl) heroAudioLabelEl.textContent = 'Sound On';
    } else {
      heroAudioToggleBtn.setAttribute('aria-label', 'Enable thunder sound');
      if (heroAudioIconEl) heroAudioIconEl.textContent = '🔇';
      if (heroAudioLabelEl) heroAudioLabelEl.textContent = 'Muted';
    }
  }

  try {
    if (heroCanvasEl) heroCan = createHeroCan(heroCanvasEl, state.activeEdition);
    if (heroLightningCanvasEl) {
      heroLightning = new MountainLightningEngine(
        heroLightningCanvasEl,
        state.activeEdition,
        updateAudioToggleUI
      );
    }
    if (studioBlastCanvasEl && !isLowEnd) {
      studioBlastEngine = new CanBlastEngine(studioBlastCanvasEl, state.activeEdition);
    }
  } catch (err) {
    console.error('Hero 3D initialization error:', err);
  }

  if (heroAudioToggleBtn && heroLightning) {
    heroAudioToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dismissAudioPrompt();
      heroLightning.toggleMute();
    });
  }

  if (heroAudioPromptEl && heroLightning && !prefersReducedMotion) {
    setTimeout(() => {
      if (!heroAudioPromptEl.classList.contains('is-dismissed')) {
        heroAudioPromptEl.classList.add('is-visible');
      }
    }, 650);

    heroAudioAllowBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      dismissAudioPrompt();
      heroLightning.setMuted(false);
    });

    heroAudioDismissBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      dismissAudioPrompt();
      heroLightning.setMuted(true);
    });
  }

  const EDITION_WEBP_IMAGES = {
    classic: './assets/products/xtreme/xtreme-classic.webp',
    green: './assets/products/xtreme/green-maniac.webp',
    tropical: './assets/products/xtreme/tropical-punch.webp',
    shrek: './assets/products/xtreme/shrek-attack.webp',
    rasp: './assets/products/xtreme/rasp-furious.webp',
    lite: './assets/products/xtreme/xtremely-light.webp',
  };

  function createLowEndStudioCan(canvasEl, initialEdition) {
    const wrap = canvasEl.parentElement;
    canvasEl.style.display = 'none';
    const img = document.createElement('img');
    img.className = 'studio-can-2d-fallback';
    img.alt = `${EDITIONS[initialEdition]?.name || 'Xtreme'} 330ml can`;
    img.src = EDITION_WEBP_IMAGES[initialEdition] || EDITION_WEBP_IMAGES.classic;
    img.decoding = 'async';
    img.width = 360;
    img.height = 520;
    wrap?.appendChild(img);

    return {
      isFallback2D: true,
      canvas: null,
      setVisible() {},
      setEdition(key) {
        const nextSrc = EDITION_WEBP_IMAGES[key] || EDITION_WEBP_IMAGES.classic;
        img.classList.add('is-swapping');
        window.setTimeout(() => {
          img.src = nextSrc;
          img.alt = `${EDITIONS[key]?.name || 'Xtreme'} 330ml can`;
          img.classList.remove('is-swapping');
        }, 120);
      },
    };
  }

  function ensureFlavorModelLoaded(key) {
    if (isLowEnd || !isWebGLAvailable() || loadedFlavorPack?.[key]) return;
    loadFlavorModel(key).then((group) => {
      if (!group) return;
      if (!loadedFlavorPack) loadedFlavorPack = {};
      loadedFlavorPack[key] = group;
      if (heroCan) heroCan.addFlavorModel?.(key, group);
      if (studioCan) studioCan.addFlavorModel?.(key, group);
      if (state.activeEdition === key) {
        if (heroCan) heroCan.setEdition(key);
        if (studioCan) studioCan.setEdition(key);
      }
    });
  }

  let glbLoadStarted = false;
  function startLazyGLBPackLoad() {
    if (glbLoadStarted || isLowEnd || !isWebGLAvailable()) return;
    glbLoadStarted = true;
    loadFlavorCanPack((key, group) => {
      if (!loadedFlavorPack) loadedFlavorPack = {};
      loadedFlavorPack[key] = group;
      if (heroCan) heroCan.addFlavorModel?.(key, group);
      if (studioCan) studioCan.addFlavorModel?.(key, group);
    })
      .then((pack) => {
        if (pack && Object.keys(pack).length > 0) {
          loadedFlavorPack = { ...(loadedFlavorPack || {}), ...pack };
          if (heroCan) heroCan.setFlavorModels(loadedFlavorPack, state.activeEdition);
          if (studioCan) studioCan.setFlavorModels(loadedFlavorPack, state.activeEdition);
          return;
        }
        return probeDefaultGLB().then((url) => {
          if (url) applyExternalGLB(url);
        });
      })
      .catch((err) => {
        console.warn('Could not load flavor GLB pack:', err);
      });
  }

  function ensureStudioCan() {
    if (studioCan || !studioCanvasEl) return;
    try {
      if (isLowEnd || !isWebGLAvailable()) {
        studioCan = createLowEndStudioCan(studioCanvasEl, state.activeEdition);
        return;
      }
      studioCan = createStudioCan(studioCanvasEl, state.activeEdition);
      startLazyGLBPackLoad();
      if (loadedExternalGLB) {
        studioCan.setCustomModel(loadedExternalGLB, state.activeEdition);
      } else if (loadedFlavorPack) {
        studioCan.setFlavorModels(loadedFlavorPack, state.activeEdition);
      } else {
        studioCan.precompile?.();
      }
      if (studioCan?.canvas) canvasObserver.observe(studioCan.canvas);
    } catch (err) {
      console.error('Studio 3D initialization error:', err);
      studioCan = createLowEndStudioCan(studioCanvasEl, state.activeEdition);
    }
  }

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
        loadedFlavors: loadedFlavorPack ? Object.keys(loadedFlavorPack) : [],
        glContext: gl ? (gl.isContextLost() ? 'lost' : gl.getParameter(gl.RENDERER)) : 'fallback-2d',
      };
    },
  };

  // Auto-load actual 3D flavor .glb files from ./assets/3dcan/ (only when studio approaches viewport on capable devices)
  async function applyExternalGLB(url) {
    if (isLowEnd || !isWebGLAvailable()) return;
    try {
      const normalized = await loadNormalizedGLB(url);
      loadedExternalGLB = normalized;
      if (heroCan) heroCan.setCustomModel(normalized, state.activeEdition);
      if (studioCan) studioCan.setCustomModel(normalized, state.activeEdition);
    } catch (err) {
      console.warn('Could not load custom GLB model:', err);
    }
  }

  let isHeroInView = true;
  let isStudioInView = false;
  let heroAutoCycleTimer = null;

  function stopHeroAutoCycle() {
    if (heroAutoCycleTimer) {
      clearTimeout(heroAutoCycleTimer);
      heroAutoCycleTimer = null;
    }
  }

  function scheduleHeroAutoCycle() {
    stopHeroAutoCycle();
    if (prefersReducedMotion || document.hidden || !isHeroInView || isStudioInView) return;
    const delay = 4500 + Math.floor(Math.random() * 1500); // 4.5s – 6.0s
    heroAutoCycleTimer = setTimeout(() => {
      heroAutoCycleTimer = null;
      if (document.hidden || !isHeroInView || isStudioInView) return;
      stepEdition(1, false);
      scheduleHeroAutoCycle();
    }, delay);
  }

  // Pause offscreen canvases, lazy-init studio turntable, and run carbonated water bubbles when in view
  const canvasObserver = new IntersectionObserver(
    (entries) => {
      let visibilityChanged = false;
      entries.forEach((entry) => {
        if (heroCan && entry.target === heroCan.canvas) {
          isHeroInView = entry.isIntersecting;
          heroCan.setVisible(entry.isIntersecting);
          heroLightning?.setVisible?.(entry.isIntersecting);
          visibilityChanged = true;
        }
        if (entry.target === studioCard) {
          isStudioInView = entry.isIntersecting;
          if (entry.isIntersecting) {
            ensureStudioCan();
          }
          studioBlastEngine?.setVisible?.(entry.isIntersecting);
          visibilityChanged = true;
        }
        if (studioCan && entry.target === studioCan.canvas) {
          studioCan.setVisible(entry.isIntersecting);
        }
      });
      if (visibilityChanged) {
        if (isHeroInView && !isStudioInView) scheduleHeroAutoCycle();
        else stopHeroAutoCycle();
      }
    },
    { rootMargin: '120px 0px', threshold: 0.2 }
  );
  if (heroCan?.canvas) canvasObserver.observe(heroCan.canvas);
  if (studioCard) canvasObserver.observe(studioCard);

  // Lazy-load and auto-play/pause all below-the-fold videos (events & bike reels) on viewport approach
  const lazyVideos = document.querySelectorAll('video[data-src], .seam-video, .w-editorial-art');
  if (lazyVideos.length && 'IntersectionObserver' in window) {
    const videoObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target;
          if (entry.isIntersecting) {
            if (vid.dataset.src && !vid.getAttribute('src')) {
              vid.src = vid.dataset.src;
              vid.load();
            }
            if (!prefersReducedMotion) {
              vid.play().catch(() => {});
            }
          } else {
            vid.pause();
          }
        });
      },
      { rootMargin: '350px 0px', threshold: 0.05 }
    );
    lazyVideos.forEach((v) => videoObs.observe(v));
  }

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
    const benefitsRect = document.querySelector('.benefits-section')?.getBoundingClientRect();
    const closingRect = closingBand?.getBoundingClientRect();
    const onBlue = Boolean(
      (studioRect && studioRect.top <= 68 && studioRect.bottom >= 68) ||
      (hallRect && hallRect.top <= 68 && hallRect.bottom >= 68) ||
      (benefitsRect && benefitsRect.top <= 68 && benefitsRect.bottom >= 68) ||
      (closingRect && closingRect.top <= 68)
    );

    header?.classList.toggle('is-scrolled', pastHero && !onBlue);
    header?.classList.toggle('is-on-blue', pastHero && onBlue);
    header?.classList.remove('is-on-dark');
  }

  let parallaxRafId = 0;
  function tickParallax(now) {
    parallaxRafId = 0;
    const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;

    if (dampedHeroProgress < 0 || prefersReducedMotion || isLowEnd) {
      dampedHeroProgress = targetHeroProgress;
    } else {
      const alpha = 1 - Math.exp(-9.5 * dt);
      dampedHeroProgress += (targetHeroProgress - dampedHeroProgress) * alpha;
    }

    if (Math.abs(targetHeroProgress - dampedHeroProgress) < 0.0002) {
      dampedHeroProgress = targetHeroProgress;
    }

    if (Math.abs(dampedHeroProgress - lastWrittenHeroProgress) > 0.0001) {
      lastWrittenHeroProgress = dampedHeroProgress;
      document.documentElement.style.setProperty('--hero-progress', dampedHeroProgress.toFixed(4));
      const mtnScale = prefersReducedMotion || isLowEnd ? 1 : 1 + dampedHeroProgress * 0.042;
      document.documentElement.style.setProperty('--hero-mtn-scale', mtnScale.toFixed(4));
    }

    if (Math.abs(targetHeroProgress - dampedHeroProgress) >= 0.0002) {
      parallaxRafId = requestAnimationFrame(tickParallax);
    }
  }

  function onScrollSample() {
    sampleScrollTargets();
    if (!parallaxRafId) {
      lastFrameTime = performance.now();
      parallaxRafId = requestAnimationFrame(tickParallax);
    }
  }

  window.addEventListener('scroll', onScrollSample, { passive: true });
  window.addEventListener('resize', onScrollSample, { passive: true });
  onScrollSample();

  let lenisInstance = null;

  function getTargetByHash(hash) {
    if (!hash || hash === '#') return null;
    const rawId = hash.startsWith('#') ? hash.slice(1) : hash;
    try {
      return document.getElementById(decodeURIComponent(rawId));
    } catch {
      return document.getElementById(rawId);
    }
  }

  function getAnchorOffset(target) {
    if (!target) return 0;
    if (target.id === 'top' || target.id === 'our-story' || target.id === 'contact') return 0;
    return -88;
  }

  function getAnchorScrollTop(target) {
    if (!target || target.id === 'top') return 0;
    const offset = getAnchorOffset(target);
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const rawTop = target.getBoundingClientRect().top + window.scrollY + offset;
    return Math.max(0, Math.min(maxScroll, Math.round(rawTop)));
  }

  function scrollToAnchorTarget(target, { immediate = false, duration = 1.0 } = {}) {
    if (!target) return;
    const top = getAnchorScrollTop(target);
    const instant = immediate || prefersReducedMotion;
    if (instant) {
      window.scrollTo({ top, behavior: 'auto' });
      if (lenisInstance) {
        lenisInstance.resize?.();
        lenisInstance.scrollTo(top, { immediate: true });
      }
      return;
    }
    if (lenisInstance) {
      lenisInstance.resize?.();
      lenisInstance.scrollTo(top, {
        immediate: false,
        duration,
      });
      return;
    }
    window.scrollTo({
      top,
      behavior: 'smooth',
    });
  }

  // Unified anchor scrolling (routes through Lenis when active so links never fight smooth scroll)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = getTargetByHash(id);
      if (!target) return;
      e.preventDefault();
      scrollToAnchorTarget(target);
      if (id !== '#top' && history.replaceState) {
        history.replaceState(null, '', id);
      }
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
  const studioPrevBtn = document.getElementById('studio-prev-btn');
  const studioNextBtn = document.getElementById('studio-next-btn');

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

  // Hero sky curtain transition (no floating fruits on Hero — fruits live in Studio Mode only)
  const heroStageTransition = new FlavorStageTransition({
    curtainBaseEl: document.getElementById('hero-curtain-base'),
    curtainWipeEl: document.getElementById('hero-curtain-wipe'),
    objectsStageEl: null,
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

  const heroPrevFlavorBtn = document.getElementById('hero-prev-flavor');
  const heroNextFlavorBtn = document.getElementById('hero-next-flavor');

  function updateHeroPreviewBoxes(activeKey) {
    const idx = EDITION_ORDER.indexOf(activeKey);
    const prevKey = EDITION_ORDER[(idx - 1 + EDITION_ORDER.length) % EDITION_ORDER.length];
    const nextKey = EDITION_ORDER[(idx + 1) % EDITION_ORDER.length];
    const prevEd = EDITIONS[prevKey];
    const nextEd = EDITIONS[nextKey];

    if (heroPrevFlavorBtn && prevEd) {
      heroPrevFlavorBtn.style.setProperty('--preview-accent', prevEd.swatch);
      heroPrevFlavorBtn.setAttribute('aria-label', `Previous flavor: ${prevEd.name}`);
      const nameEl = heroPrevFlavorBtn.querySelector('.hero-preview-name');
      const thumbEl = heroPrevFlavorBtn.querySelector('.hero-preview-thumb');
      if (nameEl) nameEl.textContent = prevEd.shortName;
      if (thumbEl) thumbEl.src = `./assets/fruits/${prevKey}.png`;
    }
    if (heroNextFlavorBtn && nextEd) {
      heroNextFlavorBtn.style.setProperty('--preview-accent', nextEd.swatch);
      heroNextFlavorBtn.setAttribute('aria-label', `Next flavor: ${nextEd.name}`);
      const nameEl = heroNextFlavorBtn.querySelector('.hero-preview-name');
      const thumbEl = heroNextFlavorBtn.querySelector('.hero-preview-thumb');
      if (nameEl) nameEl.textContent = nextEd.shortName;
      if (thumbEl) thumbEl.src = `./assets/fruits/${nextKey}.png`;
    }
  }
  updateHeroPreviewBoxes(state.activeEdition);

  function selectEdition(key, isManual = true, explicitDir = null) {
    if (!EDITIONS[key] || key === state.activeEdition) return;
    const prevIdx = EDITION_ORDER.indexOf(state.activeEdition);
    const nextIdx = EDITION_ORDER.indexOf(key);
    const dir = explicitDir !== null ? (explicitDir >= 0 ? 1 : -1) : (nextIdx >= prevIdx ? 1 : -1);

    state.activeEdition = key;
    const ed = EDITIONS[key];
    document.body.dataset.edition = key;
    updateHeroPreviewBoxes(key);

    // 1. Unified 0.85s ambient backdrop crossfade + Studio Mode orbital fruit drift
    heroStageTransition.transitionTo(key, dir);
    studioStageTransition.transitionTo(key, dir);

    if (heroFlavorLabelEl) {
      heroFlavorLabelEl.classList.add('is-sliding');
      setTimeout(() => {
        heroFlavorLabelEl.textContent = `${ed.name} · ${ed.subtitle}`;
        heroFlavorLabelEl.classList.remove('is-sliding');
      }, 280);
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

    // 2. Synchronized 180° Backface Spin-Reveal on both Hero & Studio cans
    ensureFlavorModelLoaded(key);
    if (heroCan) heroCan.setEdition(key, dir);
    if (heroLightning) heroLightning.setEdition(key);
    if (studioCan) studioCan.setEdition(key, dir);
    if (studioBlastEngine) studioBlastEngine.setEdition(key);

    if (isManual) {
      scheduleHeroAutoCycle();
    }
  }

  function stepEdition(delta, isManual = true) {
    const idx = EDITION_ORDER.indexOf(state.activeEdition);
    const nextIdx = (idx + delta + EDITION_ORDER.length) % EDITION_ORDER.length;
    selectEdition(EDITION_ORDER[nextIdx], isManual, delta);
  }

  heroDots.forEach((btn) => btn.addEventListener('click', () => selectEdition(btn.dataset.edition, true)));
  editionTabs.forEach((tab) => tab.addEventListener('click', () => selectEdition(tab.dataset.edition, true)));

  heroPrevFlavorBtn?.addEventListener('click', () => stepEdition(-1, true));
  heroNextFlavorBtn?.addEventListener('click', () => stepEdition(1, true));
  studioPrevBtn?.addEventListener('click', () => stepEdition(-1, true));
  studioNextBtn?.addEventListener('click', () => stepEdition(1, true));

  // Keyboard Left / Right flavor switching on Hero landing page or Flavor Lab
  document.addEventListener('keydown', (e) => {
    if (!isHeroInView && !isStudioInView) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight') stepEdition(1, true);
    if (e.key === 'ArrowLeft') stepEdition(-1, true);
  });

  // Pause Hero auto-cycle when tab is hidden; resume when visible again
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopHeroAutoCycle();
    else scheduleHeroAutoCycle();
  });

  // Start Hero-only 4.5s–6.0s flavor auto-cycle on initial load
  scheduleHeroAutoCycle();

  // --- 4B. Lenis Smooth Scroll + GSAP ScrollTrigger + Kinetic Stunts ---
  const scrollProgressBar = document.getElementById('scroll-progress-bar');
  let scrollVelocity = 0;
  let lastScrollY = window.scrollY;

  if (window.ScrollTrigger) {
    window.ScrollTrigger.config({ ignoreMobileResize: true });
  }

  // Single-ticker Lenis + GSAP sync (desktop high-tier only; native OS scroll on mobile/low-end)
  if (!prefersReducedMotion && !isLowEnd && !isCoarsePointer && typeof window.Lenis === 'function') {
    lenisInstance = new window.Lenis({
      lerp: 0.1,
      smoothWheel: true,
      smoothTouch: false,
    });
    lenisInstance.on('scroll', (e) => {
      scrollVelocity = e.velocity || 0;
      onScrollSample();
      ensureKineticLoop();
      if (window.ScrollTrigger) window.ScrollTrigger.update();
    });
    if (window.gsap && window.gsap.ticker) {
      window.gsap.ticker.add((time) => {
        if (!document.hidden) lenisInstance.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const rafLenis = (time) => {
        if (!document.hidden) lenisInstance.raf(time);
        requestAnimationFrame(rafLenis);
      };
      requestAnimationFrame(rafLenis);
    }
  }

  // Cross-page hash alignment is coordinated after editorialMotion init below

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
          if (track) {
            track.visible = entry.isIntersecting;
            if (entry.isIntersecting) ensureKineticLoop();
          }
        });
      },
      { rootMargin: '120px 0px' }
    );
    marqueeTracks.forEach((track) => marqueeObs.observe(track.el.parentElement || track.el));
  }

  let kineticRafId = 0;

  function ensureKineticLoop() {
    if (kineticRafId || document.hidden) return;
    kineticRafId = requestAnimationFrame(tickKineticMotion);
  }

  function tickKineticMotion() {
    kineticRafId = 0;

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
    const skewDeg = isLowEnd ? 0 : Math.max(-7, Math.min(7, scrollVelocity * 0.25));

    let anyMarqueeVisible = false;
    for (let i = 0; i < marqueeTracks.length; i++) {
      const track = marqueeTracks[i];
      if (!track.visible) continue;
      anyMarqueeVisible = true;
      track.offset += (0.85 + speedBoost * 0.22) * track.dir;
      if (track.offset >= track.halfW) track.offset -= track.halfW;
      if (track.offset < 0) track.offset += track.halfW;
      track.el.style.transform = `translate3d(${-track.offset}px, 0, 0) skewX(${skewDeg.toFixed(2)}deg)`;
    }

    if (anyMarqueeVisible || Math.abs(scrollVelocity) > 0.15) {
      kineticRafId = requestAnimationFrame(tickKineticMotion);
    }
  }

  if (!lenisInstance) {
    window.addEventListener('scroll', ensureKineticLoop, { passive: true });
  }
  ensureKineticLoop();

  // Interactive Cursor-Tracking Spotlight Bento Cards (desktop high-tier only)
  if (!isLowEnd && !isCoarsePointer) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  // Magnetic CTA Pull Micro-Interaction (desktop high-tier only)
  if (!prefersReducedMotion && !isLowEnd && !isCoarsePointer) {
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

  let lastDrawerTrigger = null;

  function openDrawer() {
    lastDrawerTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (drawer) drawer.inert = false;
    drawer?.classList.add('is-open');
    backdrop?.classList.add('is-open');
    drawer?.setAttribute('aria-hidden', 'false');
    backdrop?.setAttribute('aria-hidden', 'false');
    closeDrawerBtn?.focus();
  }

  function closeDrawer() {
    if (drawer?.contains(document.activeElement)) {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      const target = lastDrawerTrigger && document.contains(lastDrawerTrigger) ? lastDrawerTrigger : openDrawerBtn;
      target?.focus({ preventScroll: true });
    }
    drawer?.classList.remove('is-open');
    backdrop?.classList.remove('is-open');
    drawer?.setAttribute('aria-hidden', 'true');
    backdrop?.setAttribute('aria-hidden', 'true');
    if (drawer) drawer.inert = true;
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
  document.getElementById('seam-explore-case-btn')?.addEventListener('click', openDrawer);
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

  // --- 5B. Responsive Mobile Navigation Drawer (< 960px) ---
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
  const mobileNavBackdrop = document.getElementById('mobile-nav-backdrop');
  const mobileNavClose = document.getElementById('mobile-nav-close');
  const mobileNavCaseBtn = document.getElementById('mobile-nav-case-btn');

  function openMobileNav() {
    if (!mobileNavDrawer) return;
    mobileNavDrawer.inert = false;
    mobileNavDrawer.classList.add('is-open');
    mobileNavBackdrop?.classList.add('is-open');
    mobileNavDrawer.setAttribute('aria-hidden', 'false');
    mobileNavBackdrop?.setAttribute('aria-hidden', 'false');
    mobileMenuBtn?.classList.add('is-open');
    mobileMenuBtn?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-mobile-nav-open');
    mobileNavClose?.focus();
  }

  function closeMobileNav({ restoreFocus = true } = {}) {
    if (!mobileNavDrawer || !mobileNavDrawer.classList.contains('is-open')) return;
    if (mobileNavDrawer.contains(document.activeElement)) {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      if (restoreFocus) mobileMenuBtn?.focus({ preventScroll: true });
    }
    mobileNavDrawer.classList.remove('is-open');
    mobileNavBackdrop?.classList.remove('is-open');
    mobileNavDrawer.setAttribute('aria-hidden', 'true');
    mobileNavBackdrop?.setAttribute('aria-hidden', 'true');
    mobileNavDrawer.inert = true;
    mobileMenuBtn?.classList.remove('is-open');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-mobile-nav-open');
  }

  mobileMenuBtn?.addEventListener('click', () => {
    if (mobileNavDrawer?.classList.contains('is-open')) closeMobileNav();
    else openMobileNav();
  });
  mobileNavClose?.addEventListener('click', () => closeMobileNav());
  mobileNavBackdrop?.addEventListener('click', () => closeMobileNav());

  mobileNavDrawer?.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      closeMobileNav({ restoreFocus: false });
    });
  });

  mobileNavCaseBtn?.addEventListener('click', () => {
    closeMobileNav({ restoreFocus: false });
    openDrawer();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 960) closeMobileNav();
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (mobileNavDrawer?.classList.contains('is-open')) {
        closeMobileNav();
        mobileMenuBtn?.focus();
      } else if (drawer?.classList.contains('is-open')) {
        closeDrawer();
      }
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

  // --- 5B. Fuel Your Moment — 4-Column Kinetic Accordion & Flavor Jump ---
  const momentsStrip = document.getElementById('moments-strip');
  if (momentsStrip) {
    const momentCards = Array.from(momentsStrip.querySelectorAll('.moment-card'));
    const activateMoment = (targetCard) => {
      momentCards.forEach((card) => {
        card.classList.toggle('is-active', card === targetCard);
      });
    };

    momentCards.forEach((card) => {
      card.addEventListener('mouseenter', () => activateMoment(card));
      card.addEventListener('focus', () => activateMoment(card));
      card.addEventListener('click', (e) => {
        const cta = e.target.closest('[data-moment-edition]');
        if (cta) {
          e.stopPropagation();
          const editionKey = cta.dataset.momentEdition;
          if (editionKey && EDITIONS[editionKey]) {
            selectEdition(editionKey, true);
            addEditionToCase(editionKey, true);
          } else {
            openDrawer();
          }
          return;
        }
        activateMoment(card);
      });
    });
  }

  // --- 6. Unified Editorial Scroll Motion Engine (Sections A, B, C, D) ---
  initEditorialMotion({
    onSelectEdition: selectEdition,
    headerEl: header,
  });

  // --- 7. Deterministic Cross-Page Hash Navigation (/#our-story, /#contact, etc.) ---
  function alignCurrentHash({ immediate = false, duration = 0.55 } = {}) {
    const hash = window.location.hash;
    if (!hash || hash === '#top') return;
    const hashTarget = getTargetByHash(hash);
    if (!hashTarget) return;

    lenisInstance?.resize?.();
    const targetTop = getAnchorScrollTop(hashTarget);
    const diff = Math.abs(window.scrollY - targetTop);

    if (diff > 2) {
      scrollToAnchorTarget(hashTarget, { immediate, duration });
    }
    window.dispatchEvent(new Event('scroll'));
  }

  if (window.location.hash && window.location.hash !== '#top') {
    // Align immediately before paint/view-transition reveal so there is zero Hero flash
    alignCurrentHash({ immediate: true });
    // Re-sync on pagereveal, font load, and full window load in case late media shifts layout
    window.addEventListener('pagereveal', () => alignCurrentHash({ immediate: true }), { once: true });
    waitForEditorialFonts().then(() => alignCurrentHash({ immediate: false, duration: 0.45 }));
    if (document.readyState !== 'complete') {
      window.addEventListener('load', () => alignCurrentHash({ immediate: false, duration: 0.45 }), { once: true });
    }
  }

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash;
    if (!hash || hash === '#top') {
      scrollToAnchorTarget(document.getElementById('top') || document.body, { immediate: false });
      return;
    }
    const target = getTargetByHash(hash);
    if (target) scrollToAnchorTarget(target, { immediate: false });
  });
}

init();
