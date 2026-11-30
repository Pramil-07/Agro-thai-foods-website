/**
 * Xtreme Energy Drink — 60fps Pressurized Crack-Open & Liquid Blast Engine
 * Renders flavor-colored liquid arcs, carbonation fizz mist, sparkling bubbles,
 * and camera-lens splatter droplets erupting straight from the 3D can's top lip.
 */

const BLAST_PALETTES = {
  classic: {
    primary: '#FF6A00',
    secondary: '#1E5BFF',
    foam: '#EBF4FF',
    glow: 'rgba(30, 91, 255, 0.58)',
  },
  green: {
    primary: '#7CFF00',
    secondary: '#00E676',
    foam: '#ECFFD6',
    glow: 'rgba(124, 255, 0, 0.55)',
  },
  tropical: {
    primary: '#FF7A00',
    secondary: '#FF2A6D',
    foam: '#FFE8CC',
    glow: 'rgba(255, 122, 0, 0.55)',
  },
  shrek: {
    primary: '#B54CFF',
    secondary: '#FF3EA5',
    foam: '#F4E5FF',
    glow: 'rgba(181, 76, 255, 0.55)',
  },
  rasp: {
    primary: '#FF2A6D',
    secondary: '#FF85B3',
    foam: '#FFE6F0',
    glow: 'rgba(255, 42, 109, 0.58)',
  },
  lite: {
    primary: '#00E5FF',
    secondary: '#5B8CFF',
    foam: '#E6FCFF',
    glow: 'rgba(0, 229, 255, 0.55)',
  },
};

export class CanBlastEngine {
  constructor(canvas, initialEdition = 'classic') {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.edition = initialEdition;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.particles = [];
    this.splats = [];
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.lastTime = performance.now();
    this.active = false;
    this._rafId = 0;
    this._spriteCache = new Map();

    this.resize();
    window.addEventListener('resize', () => this.resize(), { passive: true });
    this._loop = this._loop.bind(this);
  }

  _startLoop() {
    if (this._rafId) return;
    this.lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._loop);
  }

  _getGlowSprite(color) {
    let spr = this._spriteCache.get(color);
    if (spr) return spr;
    spr = document.createElement('canvas');
    spr.width = 64;
    spr.height = 64;
    const sctx = spr.getContext('2d');
    const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, color);
    g.addColorStop(0.55, color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 64, 64);
    this._spriteCache.set(color, spr);
    return spr;
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.width = parent.clientWidth || window.innerWidth;
    this.height = parent.clientHeight || window.innerHeight;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setEdition(key) {
    if (BLAST_PALETTES[key]) this.edition = key;
  }

  /**
   * Massive pressurized crack-open eruption from (x, y)
   */
  erupt(x, y, intensity = 1) {
    if (this.reducedMotion) return;
    const pal = BLAST_PALETTES[this.edition] || BLAST_PALETTES.classic;
    this.active = true;

    // 1. High-velocity liquid streaks blasting upward & outward in a fountain
    const streakCount = Math.round(48 * intensity);
    for (let i = 0; i < streakCount; i++) {
      const spread = (Math.random() - 0.5) * Math.PI * 0.92;
      const angle = -Math.PI * 0.5 + spread;
      const speed = (360 + Math.random() * 760) * intensity;
      this.particles.push({
        type: 'streak',
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        size: 2.2 + Math.random() * 4.8,
        life: 0,
        maxLife: 0.72 + Math.random() * 0.65,
        color: Math.random() > 0.34 ? pal.primary : Math.random() > 0.4 ? pal.secondary : pal.foam,
        gravity: 960 + Math.random() * 340,
      });
    }

    // 2. Pressurized chilled fizz mist cone
    const mistCount = Math.round(18 * intensity);
    for (let i = 0; i < mistCount; i++) {
      const spread = (Math.random() - 0.5) * Math.PI * 0.72;
      const angle = -Math.PI * 0.5 + spread;
      const speed = (140 + Math.random() * 340) * intensity;
      this.particles.push({
        type: 'mist',
        x: x + (Math.random() - 0.5) * 16,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 18 + Math.random() * 32,
        grow: 65 + Math.random() * 80,
        life: 0,
        maxLife: 0.6 + Math.random() * 0.5,
        color: i % 3 === 0 ? pal.primary : pal.foam,
      });
    }

    // 3. Sparkling carbonation bubbles
    const bubbleCount = Math.round(30 * intensity);
    for (let i = 0; i < bubbleCount; i++) {
      const spread = (Math.random() - 0.5) * Math.PI * 1.15;
      const angle = -Math.PI * 0.5 + spread;
      const speed = (120 + Math.random() * 420) * intensity;
      this.particles.push({
        type: 'bubble',
        x: x + (Math.random() - 0.5) * 28,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 7.0,
        life: 0,
        maxLife: 0.95 + Math.random() * 0.75,
        color: Math.random() > 0.45 ? pal.foam : pal.primary,
      });
    }

    // 4. Camera-lens liquid splatter drops (briefly cling & drip down the screen!)
    const splatCount = Math.round(7 * intensity);
    for (let i = 0; i < splatCount; i++) {
      const side = Math.random() > 0.5 ? 1 : -1;
      const sx = x + side * (110 + Math.random() * (this.width * 0.36));
      const sy = Math.max(40, Math.min(this.height * 0.72, y - 40 + (Math.random() - 0.45) * this.height * 0.55));
      this.splats.push({
        x: Math.max(24, Math.min(this.width - 24, sx)),
        y: sy,
        r: 7 + Math.random() * 16,
        dripSpeed: 12 + Math.random() * 24,
        life: 0,
        maxLife: 1.5 + Math.random() * 0.9,
        color: Math.random() > 0.35 ? pal.primary : pal.secondary,
        highlight: pal.foam,
      });
    }

    this._startLoop();
  }

  /**
   * Continuous pressurized fizz spray while scrolling past the crack point
   */
  spray(x, y, strength = 1) {
    if (this.reducedMotion) return;
    const pal = BLAST_PALETTES[this.edition] || BLAST_PALETTES.classic;
    this.active = true;

    const count = Math.max(2, Math.round(4 * strength));
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.85;
      const speed = 220 + Math.random() * 440;
      this.particles.push({
        type: Math.random() > 0.35 ? 'streak' : 'bubble',
        x: x + (Math.random() - 0.5) * 14,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 4.2,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.45,
        color: Math.random() > 0.4 ? pal.primary : pal.foam,
        gravity: 880,
      });
    }

    this._startLoop();
  }

  _loop(now) {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (!this.active && this.particles.length === 0 && this.splats.length === 0) {
      this._rafId = 0;
      return;
    }

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.lineCap = 'round';

    // Update & render airborne mist, liquid streaks, and bubbles (zero shadowBlur / zero per-frame gradients!)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      const t = p.life / p.maxLife;
      const alpha = 1 - t * t;

      if (p.type === 'mist') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.size += p.grow * dt;

        const spr = this._getGlowSprite(p.color);
        const d = p.size * 2;
        ctx.globalAlpha = alpha * 0.28;
        ctx.drawImage(spr, p.x - p.size, p.y - p.size, d, d);
      } else if (p.type === 'streak') {
        const prevX = p.x;
        const prevY = p.y;
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const x0 = prevX - p.vx * 0.018;
        const y0 = prevY - p.vy * 0.018;
        const w = p.size * (1 - t * 0.45);

        // Fast outer glow stroke (replaces CPU-killing ctx.shadowBlur)
        ctx.globalAlpha = alpha * 0.28;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = w * 2.4;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        // Crisp liquid core stroke
        ctx.globalAlpha = alpha * 0.95;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      } else {
        // Carbonation bubble
        p.vx *= 0.97;
        p.vy = p.vy * 0.97 - 35 * dt;
        p.x += p.vx * dt + Math.sin(now * 0.008 + i) * 0.4;
        p.y += p.vy * dt;

        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x - p.size * 0.3, p.y - p.size * 0.3, Math.max(1, p.size * 0.25), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Update & render lens-splatter liquid drops using cached glow sprite
    for (let i = this.splats.length - 1; i >= 0; i--) {
      const s = this.splats[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.splats.splice(i, 1);
        continue;
      }
      const t = s.life / s.maxLife;
      const alpha = t < 0.12 ? t / 0.12 : 1 - (t - 0.12) / 0.88;
      s.y += s.dripSpeed * dt * (0.4 + t * 0.9);

      const spr = this._getGlowSprite(s.color);
      const rx = s.r * 0.92;
      const ry = s.r * (1.05 + t * 0.38);
      ctx.globalAlpha = alpha * 0.48;
      ctx.drawImage(spr, s.x - rx, s.y - ry, rx * 2, ry * 2);

      // Specular wet glint
      ctx.globalAlpha = alpha * 0.78;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x - s.r * 0.28, s.y - s.r * 0.28, Math.max(1.5, s.r * 0.18), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;

    if (this.particles.length === 0 && this.splats.length === 0) {
      this.active = false;
      ctx.clearRect(0, 0, this.width, this.height);
      this._rafId = 0;
      return;
    }

    this._rafId = requestAnimationFrame(this._loop);
  }
}
