/**
 * Xtreme Energy Drink — 60fps Carbonated Water Micro-Bubbles Engine (Studio Mode)
 * Renders crisp, delicate carbonated bubbles rising continuously from the bottom
 * to the top of the Studio Mode card with subtle sinusoidal drift and glass highlights.
 */

const BUBBLE_PALETTES = {
  classic: { tint: 'rgba(120, 175, 255, 0.34)', core: 'rgba(255, 255, 255, 0.72)' },
  green: { tint: 'rgba(138, 240, 96, 0.34)', core: 'rgba(242, 255, 232, 0.72)' },
  tropical: { tint: 'rgba(255, 184, 72, 0.36)', core: 'rgba(255, 248, 232, 0.72)' },
  shrek: { tint: 'rgba(148, 232, 212, 0.36)', core: 'rgba(240, 255, 248, 0.74)' },
  rasp: { tint: 'rgba(248, 128, 192, 0.34)', core: 'rgba(242, 252, 255, 0.72)' },
  lite: { tint: 'rgba(116, 214, 255, 0.36)', core: 'rgba(240, 252, 255, 0.76)' },
};

export class CanBlastEngine {
  constructor(canvas, initialEdition = 'classic') {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.edition = initialEdition;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.bubbles = [];
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.lastTime = performance.now();
    this.isVisible = false;
    this._rafId = 0;

    this.resize();
    this._seedBubbles();
    window.addEventListener('resize', () => this.resize(), { passive: true });
    if ('ResizeObserver' in window && canvas.parentElement) {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(canvas.parentElement);
    }

    this._loop = this._loop.bind(this);
  }

  resize() {
    const parent = this.canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.width = parent?.clientWidth || this.canvas.clientWidth || window.innerWidth;
    this.height = parent?.clientHeight || this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  _createBubble(randomY = false) {
    // Three subtle depth tiers: tiny fizz mist, mid crisp bubbles, occasional larger bubble
    const tier = Math.random();
    const radius =
      tier < 0.58
        ? 1.2 + Math.random() * 1.6
        : tier < 0.9
          ? 2.8 + Math.random() * 2.4
          : 5.2 + Math.random() * 2.4;

    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : this.height + radius + Math.random() * 48,
      r: radius,
      speedY: 22 + radius * 11 + Math.random() * 26,
      wobbleAmp: 6 + Math.random() * 16,
      wobbleFreq: 0.9 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      alpha: tier < 0.58 ? 0.22 + Math.random() * 0.22 : 0.30 + Math.random() * 0.26,
    };
  }

  _seedBubbles() {
    const count = this.reducedMotion ? 0 : 72;
    this.bubbles = [];
    for (let i = 0; i < count; i++) {
      this.bubbles.push(this._createBubble(true));
    }
  }

  setEdition(key) {
    if (BUBBLE_PALETTES[key]) this.edition = key;
  }

  // No-op kept for backwards compatibility
  erupt() {}

  setVisible(visible) {
    this.isVisible = Boolean(visible);
    if (this.isVisible && !this.reducedMotion) {
      if (!this._rafId) {
        this.lastTime = performance.now();
        this._rafId = requestAnimationFrame(this._loop);
      }
    } else if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = 0;
    }
  }

  _loop(now) {
    if (!this.isVisible || this.reducedMotion) {
      this._rafId = 0;
      return;
    }
    this._rafId = requestAnimationFrame(this._loop);

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const pal = BUBBLE_PALETTES[this.edition] || BUBBLE_PALETTES.classic;
    const t = now * 0.001;

    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < this.bubbles.length; i++) {
      const b = this.bubbles[i];
      b.y -= b.speedY * dt;

      if (b.y < -b.r * 2) {
        const fresh = this._createBubble(false);
        b.x = fresh.x;
        b.y = fresh.y;
        b.r = fresh.r;
        b.speedY = fresh.speedY;
        b.wobbleAmp = fresh.wobbleAmp;
        b.wobbleFreq = fresh.wobbleFreq;
        b.phase = fresh.phase;
        b.alpha = fresh.alpha;
      }

      // Smooth fade-in near bottom edge and fade-out near top edge
      const bottomFade = Math.min(1, Math.max(0, (h - b.y) / (h * 0.14)));
      const topFade = Math.min(1, Math.max(0, b.y / (h * 0.16)));
      const a = b.alpha * bottomFade * topFade;
      if (a <= 0.01) continue;

      const drawX = b.x + Math.sin(t * b.wobbleFreq + b.phase) * b.wobbleAmp;

      ctx.save();
      ctx.globalAlpha = a;

      // Subtle translucent bubble body
      ctx.fillStyle = pal.tint;
      ctx.beginPath();
      ctx.arc(drawX, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();

      // Crisp glassy rim
      ctx.strokeStyle = pal.core;
      ctx.lineWidth = b.r > 3.5 ? 0.95 : 0.65;
      ctx.stroke();

      // Tiny crisp top-left specular catchlight
      if (b.r >= 2.2) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(drawX - b.r * 0.32, b.y - b.r * 0.32, Math.max(0.65, b.r * 0.24), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }
}
