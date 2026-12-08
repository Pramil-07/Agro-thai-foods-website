/**
 * Dialed Coffee-Inspired 60fps 3-Layer Photorealistic Fruit Choreography Engine
 * - Uses 6 studio-lit transparent RGBA fruit PNGs in ./assets/fruits/
 * - 14–16 fruits distributed across 3 depth planes:
 *     far  (soft background blur, slow drift)
 *     mid  (razor-sharp studio cutouts orbiting around the 3D can)
 *     near (oversized foreground bokeh framing viewport edges with deep parallax)
 * - GSAP orbital-arc exit/enter transitions synced with the horizontal curtain wipe
 * - Continuous 60fps frame-rate-independent lerped mouse parallax & organic floating
 */

export const STAGE_BACKDROPS = {
  classic: {
    // Deep midnight royal blue matched to Classic Xtreme royal blue + gold
    studioBg:
      'radial-gradient(ellipse 56% 52% at 50% 46%, rgba(56, 108, 255, 0.28) 0%, #0d1a66 48%, #060b2e 100%)',
    heroTint:
      'linear-gradient(180deg, #050a2c 0%, #0e1e7a 46%, #1832b8 82%, rgba(14, 30, 122, 0.72) 100%)',
  },
  green: {
    // Deep forest-emerald matched to Green Maniac (#48a848 emerald + #d8d830 lime)
    studioBg:
      'radial-gradient(ellipse 56% 52% at 50% 46%, rgba(112, 218, 72, 0.24) 0%, #0b3a18 48%, #041809 100%)',
    heroTint:
      'linear-gradient(180deg, #031408 0%, #0a3617 48%, #155c27 82%, rgba(10, 54, 23, 0.72) 100%)',
  },
  tropical: {
    // Deep burnt-amber matched to Tropical Punch (#f09018 orange + #f0a800 gold)
    studioBg:
      'radial-gradient(ellipse 56% 52% at 50% 46%, rgba(248, 160, 28, 0.26) 0%, #4d2206 48%, #1d0b02 100%)',
    heroTint:
      'linear-gradient(180deg, #1b0a02 0%, #4f2206 48%, #8f3f0c 82%, rgba(79, 34, 6, 0.72) 100%)',
  },
  shrek: {
    // Vibrant aqua-cyan + electric acid-lime matched to Shrek Attack can (#65cfe0 + #d4e424)
    studioBg:
      'radial-gradient(ellipse 62% 56% at 50% 46%, rgba(212, 232, 42, 0.34) 0%, #1c7e96 46%, #0c3e4d 100%)',
    heroTint:
      'linear-gradient(180deg, #0b3a47 0%, #19748a 48%, #2da2b8 82%, rgba(25, 116, 138, 0.72) 100%)',
  },
  rasp: {
    // Cohesive icy-aqua + hot-raspberry studio duo-tone matched to Rasp & Furious can (#6cd4e4 + #ef529b)
    studioBg: [
      'linear-gradient(180deg, rgba(8, 28, 38, 0.18) 0%, transparent 24%, transparent 68%, rgba(28, 5, 20, 0.54) 100%)',
      'radial-gradient(ellipse 48% 50% at 50% 45%, rgba(108, 212, 228, 0.36) 0%, rgba(239, 82, 155, 0.24) 46%, transparent 76%)',
      'radial-gradient(ellipse 58% 54% at 22% 24%, rgba(108, 212, 228, 0.28) 0%, transparent 68%)',
      'radial-gradient(ellipse 62% 58% at 80% 74%, rgba(239, 82, 155, 0.34) 0%, transparent 70%)',
      'linear-gradient(135deg, #0d4657 0%, #17697d 28%, #7a2166 54%, #b5246a 78%, #420a29 100%)',
    ].join(', '),
    heroTint:
      'linear-gradient(135deg, #0c4152 0%, #196b80 28%, #8f1e62 66%, #d93884 100%)',
  },
  lite: {
    // Deep royal cobalt & ice blue matched to Xtremely Light (#3048a8 + #3090d8)
    studioBg:
      'radial-gradient(ellipse 56% 52% at 50% 46%, rgba(68, 176, 244, 0.28) 0%, #102a66 48%, #071333 100%)',
    heroTint:
      'linear-gradient(180deg, #061230 0%, #102d6e 48%, #1b4ea8 82%, rgba(16, 45, 110, 0.72) 100%)',
  },
};

const CLASSIC_ENERGY_PROPS = [
  './assets/fruits/drinks/ice-cube-a.webp',
  './assets/fruits/drinks/amber-drop.webp',
  './assets/fruits/drinks/crushed-ice.webp',
  './assets/fruits/drinks/ice-cube-b.webp',
];

const LIGHT_ENERGY_PROPS = [
  './assets/fruits/drinks/ice-cube-a.webp',
  './assets/fruits/drinks/macro-bubble.webp',
  './assets/fruits/drinks/glacier-ice.webp',
  './assets/fruits/drinks/crushed-ice.webp',
  './assets/fruits/drinks/ice-cube-b.webp',
];

const FRUIT_ASSETS = {
  // Non-fruity original/light energy editions use photorealistic ice, amber droplets, bubbles & glacier ice
  classic: CLASSIC_ENERGY_PROPS,
  green: './assets/fruits/green.png',
  tropical: './assets/fruits/tropical.png',
  shrek: './assets/fruits/shrek.png',
  rasp: './assets/fruits/rasp.png',
  lite: LIGHT_ENERGY_PROPS,
};

function getPropSrc(editionKey, slotIndex) {
  const entry = FRUIT_ASSETS[editionKey] || FRUIT_ASSETS.classic;
  if (Array.isArray(entry)) {
    return entry[slotIndex % entry.length];
  }
  return entry;
}

// Preload all studio prop assets (fruits, crystal ice cubes & water splashes) for instant transitions
Object.values(FRUIT_ASSETS).flat().forEach((src) => {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
});

// 16 carefully art-directed 3-depth-plane slots framing the central 3D can
const FRUIT_SLOTS = [
  // Midground Hero (Razor-sharp studio cutouts orbiting the can)
  { x: 16, y: 26, size: 108, plane: 'mid', depth: 1.0, blur: 0, rot: -18, flip: 1, ampX: 12, ampY: 16, freq: 0.65, phase: 0.2 },
  { x: 83, y: 24, size: 118, plane: 'mid', depth: 1.1, blur: 0, rot: 22, flip: -1, ampX: 14, ampY: 15, freq: 0.58, phase: 1.4 },
  { x: 24, y: 60, size: 96, plane: 'mid', depth: 0.95, blur: 0, rot: 14, flip: 1, ampX: 10, ampY: 14, freq: 0.72, phase: 2.6 },
  { x: 76, y: 58, size: 106, plane: 'mid', depth: 1.05, blur: 0, rot: -26, flip: -1, ampX: 12, ampY: 17, freq: 0.62, phase: 3.8 },
  { x: 32, y: 20, size: 84, plane: 'mid', depth: 0.85, blur: 0, rot: -32, flip: -1, ampX: 9, ampY: 13, freq: 0.76, phase: 4.9 },
  { x: 69, y: 20, size: 88, plane: 'mid', depth: 0.9, blur: 0, rot: 28, flip: 1, ampX: 11, ampY: 12, freq: 0.7, phase: 5.5 },

  // Foreground Bokeh (Oversized, softly blurred close-up fruits framing outer corners)
  { x: 7, y: 72, size: 162, plane: 'near', depth: 1.85, blur: 4.2, rot: 26, flip: 1, ampX: 18, ampY: 22, freq: 0.48, phase: 0.9 },
  { x: 92, y: 70, size: 154, plane: 'near', depth: 1.75, blur: 3.8, rot: -20, flip: -1, ampX: 16, ampY: 20, freq: 0.52, phase: 2.2 },
  { x: 93, y: 12, size: 138, plane: 'near', depth: 1.65, blur: 3.4, rot: 34, flip: 1, ampX: 15, ampY: 18, freq: 0.5, phase: 4.1 },

  // Far Background (Softly blurred smaller fruits adding rich studio depth)
  { x: 11, y: 44, size: 66, plane: 'far', depth: 0.45, blur: 2.4, rot: 42, flip: -1, ampX: 7, ampY: 10, freq: 0.54, phase: 1.7 },
  { x: 88, y: 44, size: 70, plane: 'far', depth: 0.5, blur: 2.6, rot: -38, flip: 1, ampX: 8, ampY: 11, freq: 0.49, phase: 3.1 },
  { x: 36, y: 74, size: 68, plane: 'far', depth: 0.48, blur: 2.2, rot: -15, flip: 1, ampX: 7, ampY: 9, freq: 0.6, phase: 4.4 },
  { x: 64, y: 74, size: 64, plane: 'far', depth: 0.46, blur: 2.4, rot: 20, flip: -1, ampX: 6, ampY: 10, freq: 0.56, phase: 5.8 },
  { x: 22, y: 12, size: 58, plane: 'far', depth: 0.4, blur: 2.8, rot: 12, flip: 1, ampX: 6, ampY: 8, freq: 0.51, phase: 0.5 },
  { x: 78, y: 10, size: 60, plane: 'far', depth: 0.42, blur: 2.8, rot: -24, flip: -1, ampX: 6, ampY: 9, freq: 0.47, phase: 2.9 },
  { x: 50, y: 14, size: 54, plane: 'far', depth: 0.38, blur: 3.0, rot: 16, flip: 1, ampX: 5, ampY: 8, freq: 0.53, phase: 3.7 },
];

export class FlavorStageTransition {
  constructor({ curtainBaseEl, curtainWipeEl, objectsStageEl, mode = 'studio', initialEdition = 'classic' }) {
    this.curtainBaseEl = curtainBaseEl;
    this.curtainWipeEl = curtainWipeEl;
    this.objectsStageEl = objectsStageEl;
    this.mode = mode; // 'hero' | 'studio'
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.activeEdition = initialEdition;
    this.wipeTimer = null;
    this.activeItems = [];
    this.pointer = { tx: 0, ty: 0, sx: 0, sy: 0 };
    this.isVisible = mode === 'hero';
    this._rafId = 0;
    this.lastTime = performance.now();
    this.transitionDir = 1;
    this.pendingBg = null;
    this._swapTimers = [];

    this._applyStaticBackdrop(initialEdition);
    if (this.mode === 'studio' && this.objectsStageEl) {
      this._initFruitPool(initialEdition);
    }
    this._tick = this._tick.bind(this);
    this._bindEvents();

    if (!this.reducedMotion && this.isVisible && this.objectsStageEl) {
      this._startLoop();
    }
  }

  _startLoop() {
    if (this._rafId || this.reducedMotion || !this.isVisible || !this.objectsStageEl) return;
    this.lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._tick);
  }

  _stopLoop() {
    if (!this._rafId) return;
    cancelAnimationFrame(this._rafId);
    this._rafId = 0;
  }

  _getBg(editionKey) {
    const pal = STAGE_BACKDROPS[editionKey] || STAGE_BACKDROPS.classic;
    return this.mode === 'hero' ? pal.heroTint : pal.studioBg;
  }

  _applyStaticBackdrop(editionKey) {
    if (this.curtainBaseEl) {
      this.curtainBaseEl.style.background = this._getBg(editionKey);
    }
  }

  _bindEvents() {
    if (this.reducedMotion || !this.objectsStageEl) return;

    window.addEventListener(
      'pointermove',
      (e) => {
        if (!this.isVisible) return;
        this.pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
        this.pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.target === this.objectsStageEl) {
              this.isVisible = entry.isIntersecting;
              if (this.isVisible) this._startLoop();
              else this._stopLoop();
            }
          });
        },
        { rootMargin: '140px 0px' }
      );
      obs.observe(this.objectsStageEl);
    }
  }

  _initFruitPool(editionKey) {
    if (!this.objectsStageEl) return;
    const count = this.mode === 'hero' ? 9 : 12;
    const frag = document.createDocumentFragment();
    this.activeItems = [];

    for (let i = 0; i < count; i++) {
      const slot = FRUIT_SLOTS[i];
      const el = document.createElement('div');
      el.className = `flavor-obj-item flavor-plane--${slot.plane}`;
      el.style.left = `${slot.x}%`;
      el.style.top = `${slot.y}%`;
      el.style.width = `${slot.size}px`;
      el.style.height = `${slot.size}px`;
      el.style.marginLeft = `${-slot.size * 0.5}px`;
      el.style.marginTop = `${-slot.size * 0.5}px`;

      const inner = document.createElement('div');
      inner.className = 'flavor-obj-inner';

      const img = document.createElement('img');
      img.src = getPropSrc(editionKey, i);
      img.alt = '';
      img.draggable = false;
      img.decoding = 'async';
      img.className = 'flavor-fruit-img';
      if (slot.flip < 0) img.style.transform = 'scaleX(-1)';

      inner.appendChild(img);
      el.appendChild(inner);
      frag.appendChild(el);

      const targetOpacity = slot.plane === 'far' ? 0.58 : slot.plane === 'near' ? 0.82 : 1;
      inner.style.opacity = String(targetOpacity);
      inner.style.transform = `rotate(${slot.rot}deg)`;

      this.activeItems.push({ el, inner, img, slot, targetOpacity });
    }

    this.objectsStageEl.innerHTML = '';
    this.objectsStageEl.appendChild(frag);
  }

  _clearSwapTimers() {
    this._swapTimers.forEach((t) => clearTimeout(t));
    this._swapTimers = [];
  }

  _animateFruitPool(editionKey, animate = true) {
    if (!this.activeItems.length) return;
    const gsap = window.gsap;
    const dir = this.transitionDir;
    const shouldAnimate = animate && this.isVisible && Boolean(gsap);

    this._clearSwapTimers();
    if (gsap) {
      gsap.killTweensOf(this.activeItems.map((it) => it.inner));
    }

    if (!shouldAnimate) {
      this.activeItems.forEach((item, idx) => {
        item.img.src = getPropSrc(editionKey, idx);
        item.inner.style.opacity = String(item.targetOpacity);
        item.inner.style.transform = `rotate(${item.slot.rot}deg)`;
      });
      return;
    }

    // Synchronized 0.85s Orbital Drift (pooled DOM nodes — zero create/remove jitter!)
    // Phase 1 (0.00s -> 0.34s): Drift out gently in the spin direction as the can turns to 180°
    // Phase 2 (0.34s -> 0.85s): Swap preloaded prop & float smoothly into place as new can locks forward
    this.activeItems.forEach((item, idx) => {
      const { inner, img, slot, targetOpacity } = item;
      const outDelay = idx * 0.01;
      const inDelay = 0.02 + idx * 0.016;

      gsap.to(inner, {
        x: dir * (68 + slot.depth * 42),
        y: -24 - (idx % 3) * 6,
        rotation: slot.rot + dir * 24,
        scale: 0.72,
        opacity: 0,
        duration: 0.32,
        delay: outDelay,
        ease: 'power2.in',
        onComplete: () => {
          img.src = getPropSrc(editionKey, idx);
          gsap.fromTo(
            inner,
            {
              x: -dir * (74 + slot.depth * 46),
              y: 30 + (idx % 3) * 8,
              rotation: slot.rot - dir * 22,
              scale: 0.72,
              opacity: 0,
            },
            {
              x: 0,
              y: 0,
              rotation: slot.rot,
              scale: 1,
              opacity: targetOpacity,
              duration: 0.52,
              delay: inDelay,
              ease: 'power3.out',
            }
          );
        },
      });
    });
  }

  _tick(now) {
    if (!this.isVisible || this.activeItems.length === 0) {
      this._rafId = 0;
      return;
    }
    this._rafId = requestAnimationFrame(this._tick);

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    const t = now * 0.001;

    // Frame-rate-independent silky exponential pointer damping
    const damp = 1 - Math.exp(-4.6 * dt);
    this.pointer.sx += (this.pointer.tx - this.pointer.sx) * damp;
    this.pointer.sy += (this.pointer.ty - this.pointer.sy) * damp;

    const px = this.pointer.sx * 28;
    const py = this.pointer.sy * 20;

    for (let i = 0; i < this.activeItems.length; i++) {
      const { el, slot } = this.activeItems[i];
      const fx = Math.sin(t * slot.freq + slot.phase) * slot.ampX;
      const fy = Math.cos(t * slot.freq * 0.85 + slot.phase * 1.3) * slot.ampY;
      const tumble = Math.sin(t * slot.freq * 0.6 + slot.phase) * 7.5;

      const tx = px * slot.depth + fx;
      const ty = py * slot.depth + fy;

      el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${tumble.toFixed(2)}deg)`;
    }
  }

  transitionTo(editionKey, direction = 1) {
    if (!STAGE_BACKDROPS[editionKey]) return;
    this.activeEdition = editionKey;
    this.transitionDir = direction || 1;
    const nextBg = this._getBg(editionKey);

    // 1. Silky 0.85s Ambient Opacity Crossfade (pure GPU compositor opacity, rapid-click safe)
    if (this.curtainWipeEl && !this.reducedMotion && this.isVisible) {
      if (this.wipeTimer) {
        clearTimeout(this.wipeTimer);
        if (this.pendingBg && this.curtainBaseEl) {
          this.curtainBaseEl.style.background = this.pendingBg;
        }
      }
      this.pendingBg = nextBg;
      this.curtainWipeEl.classList.remove('is-wiping');
      this.curtainWipeEl.style.background = nextBg;
      void this.curtainWipeEl.offsetWidth;
      this.curtainWipeEl.classList.add('is-wiping');

      this.wipeTimer = setTimeout(() => {
        if (this.curtainBaseEl) this.curtainBaseEl.style.background = nextBg;
        this.curtainWipeEl.classList.remove('is-wiping');
        this.pendingBg = null;
        this.wipeTimer = null;
      }, 860);
    } else {
      this._applyStaticBackdrop(editionKey);
    }

    // 2. Synchronized pooled orbital fruit drift
    this._animateFruitPool(editionKey, !this.reducedMotion);
  }
}
