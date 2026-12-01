/**
 * Agro Thai Foods — Realistic Himalayan Mountain Lightning & X-Logo Thunder Engine
 * - Natural forked lightning strikes behind upper Mount Everest peaks every 1.5–2.5s
 * - Real-time procedural crackling high-voltage arcs hugging/leaping across the X logo blades
 * - Synced visual thunder surge (electric brightness flash + subtle micro-vibration on X)
 */

const LIGHTNING_PALETTES = {
  classic: { glow: 'rgba(64, 132, 255, 0.94)', flash: 'rgba(72, 140, 255, 0.24)' },
  green: { glow: 'rgba(116, 240, 88, 0.94)', flash: 'rgba(104, 232, 84, 0.22)' },
  tropical: { glow: 'rgba(255, 168, 48, 0.94)', flash: 'rgba(255, 158, 44, 0.22)' },
  shrek: { glow: 'rgba(128, 234, 212, 0.94)', flash: 'rgba(136, 234, 180, 0.22)' },
  rasp: { glow: 'rgba(244, 92, 168, 0.94)', flash: 'rgba(240, 88, 164, 0.24)' },
  lite: { glow: 'rgba(78, 206, 255, 0.96)', flash: 'rgba(84, 202, 255, 0.24)' },
};

function subdivideBolt(x1, y1, x2, y2, displace, minSeg = 14) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < minSeg || displace < 2.0) {
    return [[x1, y1], [x2, y2]];
  }
  const midX = (x1 + x2) * 0.5 + (Math.random() - 0.5) * displace;
  const midY = (y1 + y2) * 0.5 + (Math.random() - 0.5) * (displace * 0.36);
  const left = subdivideBolt(x1, y1, midX, midY, displace * 0.56, minSeg);
  const right = subdivideBolt(midX, midY, x2, y2, displace * 0.56, minSeg);
  return left.slice(0, -1).concat(right);
}

export class MountainLightningEngine {
  constructor(canvas, initialEdition = 'classic', onAudioStateChange = null) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.edition = initialEdition;
    this.onAudioStateChange = onAudioStateChange;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.isVisible = true;
    this._rafId = 0;
    this._timerId = 0;
    this._xArcTimerId = 0;
    this.strikes = [];
    this.xBursts = [];
    this.lastTime = performance.now();

    // Web Audio API Thunder Synthesizer (starts muted by default; plays only when user allows/unmutes)
    this.audioCtx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
    this.baseVolume = 0.68;
    this.muted = true;
    this._audioUnlocked = false;
    this._notifyAudioState();

    this.xImgEl = document.querySelector('.hero-x-official-img');
    this.xLayerEl = document.querySelector('.hero-x-slash-layer');

    this.resize();
    window.addEventListener('resize', () => this.resize(), { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this._fadeMasterAudio(0.0001, 0.12);
      else if (this.isVisible && !this.muted) this._fadeMasterAudio(this.baseVolume, 0.15);
    });
    if ('ResizeObserver' in window && canvas.parentElement) {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(canvas.parentElement);
    }

    this._loop = this._loop.bind(this);

    if (!this.reducedMotion) {
      this._scheduleNext(500 + Math.random() * 450);
      this._scheduleXArc(900 + Math.random() * 700);
    }
  }

  _notifyAudioState() {
    if (typeof this.onAudioStateChange !== 'function') return;
    if (this.muted) this.onAudioStateChange('muted');
    else this.onAudioStateChange('on');
  }

  _ensureAudio() {
    if (this.audioCtx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      this.audioCtx = new AudioCtx();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = (this.isVisible && !this.muted) ? this.baseVolume : 0.0001;

      const compressor = this.audioCtx.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.knee.value = 18;
      compressor.ratio.value = 5;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.25;

      this.masterGain.connect(compressor);
      compressor.connect(this.audioCtx.destination);

      const sampleRate = this.audioCtx.sampleRate;

      // 1. Pre-generate 3.5s of rich stereo raw white/pink noise for crisp air-rip & rolling thunder
      const noiseLen = Math.floor(sampleRate * 3.5);
      const whiteBuf = this.audioCtx.createBuffer(2, noiseLen, sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = whiteBuf.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < noiseLen; i++) {
          const w = Math.random() * 2 - 1;
          // Paul Kellet's pink noise filter for natural atmospheric spectrum
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.96900 * b2 + w * 0.1538520;
          b3 = 0.86650 * b3 + w * 0.3104856;
          b4 = 0.55000 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.0168980;
          const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.14;
          b6 = w * 0.115926;
          d[i] = Math.max(-1, Math.min(1, pink));
        }
      }
      this.noiseBuffer = whiteBuf;

      // 2. Build a 2.6s stereo Himalayan canyon convolution reverb impulse for huge cinematic echo
      const irLen = Math.floor(sampleRate * 2.6);
      const irBuf = this.audioCtx.createBuffer(2, irLen, sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const ir = irBuf.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < irLen; i++) {
          const t = i / irLen;
          const decay = Math.pow(1 - t, 2.35);
          const raw = (Math.random() * 2 - 1) * decay;
          // Darken tail over time like real mountain rock reflections
          const coeff = 0.22 - t * 0.16;
          lp += (raw - lp) * Math.max(0.03, coeff);
          ir[i] = lp * 1.8;
        }
      }
      this.reverbNode = this.audioCtx.createConvolver();
      this.reverbNode.buffer = irBuf;
      this.reverbGain = this.audioCtx.createGain();
      this.reverbGain.gain.value = 0.72;
      this.reverbNode.connect(this.reverbGain);
      this.reverbGain.connect(this.masterGain);

      // 3. Soft waveshaper curve for realistic jagged high-voltage air-rip crackle
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i * 2) / 256 - 1;
        curve[i] = Math.tanh(x * 3.2);
      }
      this.shaperCurve = curve;

      return true;
    } catch {
      return false;
    }
  }

  _fadeMasterAudio(targetGain, seconds = 0.18) {
    if (!this.audioCtx || !this.masterGain) return;
    const now = this.audioCtx.currentTime;
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, targetGain), now + seconds);
    } catch {
      this.masterGain.gain.value = targetGain;
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) {
      this._fadeMasterAudio(0.0001, 0.12);
      this._notifyAudioState();
    } else {
      this._ensureAudio();
      const onResumed = () => {
        this._audioUnlocked = true;
        if (this.isVisible && !document.hidden) {
          this._fadeMasterAudio(this.baseVolume, 0.15);
          this._spawnStrike();
          this._spawnXThunderBurst(true);
          this._scheduleNext(1500 + Math.random() * 1000);
        }
        this._notifyAudioState();
      };
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().then(onResumed).catch(() => this._notifyAudioState());
      } else {
        onResumed();
      }
    }
    return this.muted;
  }

  toggleMute() {
    // If browser autoplay is still locked, clicking the pill unlocks & enables sound immediately
    if (!this.muted && this.audioCtx && this.audioCtx.state !== 'running') {
      return this.setMuted(false);
    }
    return this.setMuted(!this.muted);
  }

  _playThunderSound(normX = 0.5) {
    if (this.reducedMotion || this.muted || !this.isVisible || document.hidden) return;
    if (!this.audioCtx || this.audioCtx.state !== 'running' || !this.noiseBuffer || !this.masterGain) return;

    const ctx = this.audioCtx;
    const now = ctx.currentTime;

    // Stereo panner matched to bolt position, feeding BOTH dry output and canyon reverb
    const bus = ctx.createGain();
    bus.gain.value = 1.0;

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.7, Math.min(0.7, (normX - 0.5) * 1.3)), now);
      bus.connect(panner);
      panner.connect(this.masterGain);
      if (this.reverbNode) panner.connect(this.reverbNode);
    } else {
      bus.connect(this.masterGain);
      if (this.reverbNode) bus.connect(this.reverbNode);
    }

    // Layer 1: Jagged high-voltage air-rip (3–4 rapid organic micro-cracks, NOT a single drum hit)
    const crackCount = 3 + Math.floor(Math.random() * 2);
    let crackOffset = 0;
    for (let c = 0; c < crackCount; c++) {
      const t0 = now + crackOffset;
      const dur = 0.035 + Math.random() * 0.055;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(900 + Math.random() * 1400, t0);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2200 + Math.random() * 2200, t0);
      bp.Q.setValueAtTime(0.75, t0);

      const shaper = ctx.createWaveShaper();
      shaper.curve = this.shaperCurve;

      const g = ctx.createGain();
      const peak = (c === 0 ? 0.55 : 0.38) * (0.75 + Math.random() * 0.45);
      g.gain.setValueAtTime(0.0005, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0005, t0 + dur);

      src.connect(hp);
      hp.connect(bp);
      bp.connect(shaper);
      shaper.connect(g);
      g.connect(bus);
      src.start(t0, Math.random() * 1.8, dur + 0.02);

      crackOffset += 0.022 + Math.random() * 0.048;
    }

    // Layer 2: Cinematic rolling mountain thunderclap (irregular organic swells, zero sine drum)
    const totalDur = 1.65 + Math.random() * 0.85;
    const rumbleSrc = ctx.createBufferSource();
    rumbleSrc.buffer = this.noiseBuffer;

    const rumbleLP = ctx.createBiquadFilter();
    rumbleLP.type = 'lowpass';
    rumbleLP.frequency.setValueAtTime(420 + Math.random() * 240, now);
    rumbleLP.frequency.exponentialRampToValueAtTime(140 + Math.random() * 60, now + 0.35);
    rumbleLP.frequency.exponentialRampToValueAtTime(52 + Math.random() * 20, now + totalDur);
    rumbleLP.Q.setValueAtTime(0.65, now);

    // Subtle mid-crack warmth filter in parallel for authentic tearing thunder body
    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.0005, now);
    rumbleGain.gain.linearRampToValueAtTime(0.85 + Math.random() * 0.2, now + 0.035);

    // Organic random thunder-roll peaks echoing across the peaks
    const steps = 6;
    for (let s = 1; s < steps; s++) {
      const frac = s / steps;
      const tStep = now + 0.08 + frac * (totalDur - 0.16);
      const decayEnv = Math.pow(1 - frac, 1.35);
      const irregularRoll = (0.38 + Math.random() * 0.62) * decayEnv;
      rumbleGain.gain.linearRampToValueAtTime(Math.max(0.001, irregularRoll), tStep);
    }
    rumbleGain.gain.exponentialRampToValueAtTime(0.0005, now + totalDur);

    rumbleSrc.connect(rumbleLP);
    rumbleLP.connect(rumbleGain);
    rumbleGain.connect(bus);
    rumbleSrc.start(now, Math.random() * 0.9, totalDur + 0.08);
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

  setEdition(key) {
    if (LIGHTNING_PALETTES[key]) this.edition = key;
  }

  setVisible(visible) {
    this.isVisible = Boolean(visible);
    if (!this.isVisible) {
      this._fadeMasterAudio(0.0001, 0.18);
      clearTimeout(this._timerId);
      clearTimeout(this._xArcTimerId);
      this._timerId = 0;
      this._xArcTimerId = 0;
      if (this._rafId) {
        cancelAnimationFrame(this._rafId);
        this._rafId = 0;
      }
      this.strikes = [];
      this.xBursts = [];
      this.ctx.clearRect(0, 0, this.width, this.height);
    } else if (!this.reducedMotion) {
      if (!document.hidden && !this.muted) this._fadeMasterAudio(this.baseVolume, 0.18);
      if (!this._timerId) this._scheduleNext(1500 + Math.random() * 1000);
      if (!this._xArcTimerId) this._scheduleXArc(900 + Math.random() * 900);
    }
  }

  _scheduleNext(delayMs) {
    clearTimeout(this._timerId);
    if (this.reducedMotion || !this.isVisible) return;
    this._timerId = setTimeout(() => {
      this._timerId = 0;
      if (this.isVisible && !document.hidden) {
        this._spawnStrike();
        // Sync a dramatic crackling thunder surge on the X logo with mountain strikes
        this._spawnXThunderBurst(true);
      }
      this._scheduleNext(1500 + Math.random() * 1000);
    }, delayMs);
  }

  _scheduleXArc(delayMs) {
    clearTimeout(this._xArcTimerId);
    if (this.reducedMotion || !this.isVisible) return;
    this._xArcTimerId = setTimeout(() => {
      this._xArcTimerId = 0;
      if (this.isVisible && !document.hidden) {
        this._spawnXThunderBurst(false);
      }
      this._scheduleXArc(900 + Math.random() * 1100);
    }, delayMs);
  }

  _getXBox() {
    if (!this.xImgEl) return null;
    const cRect = this.canvas.getBoundingClientRect();
    const xRect = this.xImgEl.getBoundingClientRect();
    if (!xRect.width || !xRect.height) return null;
    return {
      left: xRect.left - cRect.left,
      top: xRect.top - cRect.top,
      width: xRect.width,
      height: xRect.height,
    };
  }

  _buildXArcs(box, strong) {
    const { left, top, width: w, height: h } = box;
    // Key anchor points along the two crossing diagonal blades of the X logo
    const topRight = [left + w * 0.72, top + h * 0.08];
    const botLeft = [left + w * 0.24, top + h * 0.90];
    const topLeft = [left + w * 0.14, top + h * 0.28];
    const botRight = [left + w * 0.88, top + h * 0.72];
    const center = [left + w * 0.49, top + h * 0.49];

    const arcs = [];
    const disp = Math.max(14, w * 0.085);

    // Primary high-voltage arc hugging blade 1 (top-right -> bottom-left)
    const blade1 = subdivideBolt(
      topRight[0] + (Math.random() - 0.5) * w * 0.08,
      topRight[1] + (Math.random() - 0.5) * h * 0.06,
      botLeft[0] + (Math.random() - 0.5) * w * 0.08,
      botLeft[1] + (Math.random() - 0.5) * h * 0.06,
      disp,
      9
    );
    arcs.push({ pts: blade1, width: strong ? 2.1 : 1.5, alpha: strong ? 1.0 : 0.8 });

    // Secondary high-voltage arc hugging blade 2 (top-left -> bottom-right)
    if (strong || Math.random() > 0.35) {
      const blade2 = subdivideBolt(
        topLeft[0] + (Math.random() - 0.5) * w * 0.08,
        topLeft[1] + (Math.random() - 0.5) * h * 0.06,
        botRight[0] + (Math.random() - 0.5) * w * 0.08,
        botRight[1] + (Math.random() - 0.5) * h * 0.06,
        disp,
        9
      );
      arcs.push({ pts: blade2, width: strong ? 1.8 : 1.3, alpha: strong ? 0.95 : 0.72 });
    }

    // Short crackling branch forks leaping off the X tips & core
    const sparkCount = strong ? 3 : 2;
    const anchors = [topRight, botLeft, topLeft, botRight, center];
    for (let i = 0; i < sparkCount; i++) {
      const a = anchors[Math.floor(Math.random() * anchors.length)];
      const angle = Math.random() * Math.PI * 2;
      const len = w * (0.14 + Math.random() * 0.2);
      const pts = subdivideBolt(
        a[0],
        a[1],
        a[0] + Math.cos(angle) * len,
        a[1] + Math.sin(angle) * len,
        disp * 0.65,
        8
      );
      arcs.push({ pts, width: 1.0 + Math.random() * 0.6, alpha: 0.72 });
    }

    return { arcs, cx: center[0], cy: center[1], r: Math.max(w, h) * 0.72 };
  }

  _triggerXThunderPulse() {
    if (!this.xLayerEl || this.reducedMotion) return;
    this.xLayerEl.classList.remove('is-thundering');
    void this.xLayerEl.getBoundingClientRect();
    this.xLayerEl.classList.add('is-thundering');
  }

  _spawnXThunderBurst(strong = true) {
    const box = this._getXBox();
    if (!box) return;

    const built = this._buildXArcs(box, strong);
    this.xBursts.push({
      arcs: built.arcs,
      cx: built.cx,
      cy: built.cy,
      r: built.r,
      strong,
      elapsed: 0,
      reseedTimer: 0,
      duration: strong ? 0.34 : 0.22,
    });

    if (strong) {
      this._triggerXThunderPulse();
    }

    if (!this._rafId) {
      this.lastTime = performance.now();
      this._rafId = requestAnimationFrame(this._loop);
    }
  }

  _spawnStrike() {
    const w = this.width;
    const h = this.height;

    // Pick a natural sky origin above the mountain ridge
    const startX = w * (0.12 + Math.random() * 0.76);
    const startY = -10;
    const endX = startX + (Math.random() - 0.5) * w * 0.18;
    const endY = h * (0.48 + Math.random() * 0.18);

    // Play stereo-panned thunder & electric crackle synced to this strike (Hero only)
    this._playThunderSound(startX / Math.max(w, 1));

    const mainPts = subdivideBolt(startX, startY, endX, endY, Math.min(w * 0.085, 95), 14);

    // Generate 2–4 organic forked branches off upper/mid segments
    const branches = [];
    const branchCount = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < branchCount; i++) {
      const idx = Math.floor(mainPts.length * (0.2 + Math.random() * 0.52));
      const [bx, by] = mainPts[Math.min(idx, mainPts.length - 1)];
      const dir = Math.random() > 0.5 ? 1 : -1;
      const bLenX = dir * (40 + Math.random() * 110);
      const bLenY = 55 + Math.random() * (h * 0.22);
      const pts = subdivideBolt(bx, by, bx + bLenX, Math.min(endY + 30, by + bLenY), 34, 12);
      branches.push({
        pts,
        width: 0.9 + Math.random() * 0.8,
        alpha: 0.55 + Math.random() * 0.3,
      });
    }

    const duration = 0.34 + Math.random() * 0.14;
    this.strikes.push({
      mainPts,
      branches,
      flashX: (startX + endX) * 0.5,
      flashY: endY * 0.62,
      flashR: Math.max(w * 0.32, 340),
      elapsed: 0,
      duration,
      doublePeak: Math.random() > 0.22,
    });

    if (!this._rafId) {
      this.lastTime = performance.now();
      this._rafId = requestAnimationFrame(this._loop);
    }
  }

  _drawPath(ctx, pts) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
  }

  _loop(now) {
    if (!this.isVisible || (this.strikes.length === 0 && this.xBursts.length === 0)) {
      this._rafId = 0;
      this.ctx.clearRect(0, 0, this.width, this.height);
      return;
    }
    this._rafId = requestAnimationFrame(this._loop);

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    const ctx = this.ctx;
    const pal = LIGHTNING_PALETTES[this.edition] || LIGHTNING_PALETTES.classic;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Render mountain lightning strikes behind the peaks
    for (let i = this.strikes.length - 1; i >= 0; i--) {
      const s = this.strikes[i];
      s.elapsed += dt;
      const u = s.elapsed / s.duration;
      if (u >= 1) {
        this.strikes.splice(i, 1);
        continue;
      }

      let intensity;
      if (s.doublePeak) {
        if (u < 0.14) intensity = u / 0.14;
        else if (u < 0.28) intensity = 0.28 + (1 - (u - 0.14) / 0.14) * 0.55;
        else if (u < 0.42) intensity = 0.3 + ((u - 0.28) / 0.14) * 0.7;
        else intensity = Math.pow(1 - (u - 0.42) / 0.58, 2.2);
      } else {
        intensity = u < 0.16 ? u / 0.16 : Math.pow(1 - (u - 0.16) / 0.84, 2.1);
      }

      if (intensity <= 0.01) continue;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      const flashGrad = ctx.createRadialGradient(
        s.flashX, s.flashY, 10,
        s.flashX, s.flashY, s.flashR
      );
      flashGrad.addColorStop(0, pal.flash);
      flashGrad.addColorStop(0.55, pal.flash.replace(/[\d.]+\)$/, '0.07)'));
      flashGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = intensity;
      ctx.fillStyle = flashGrad;
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.shadowColor = pal.glow;
      ctx.shadowBlur = 22;
      ctx.strokeStyle = pal.glow;
      ctx.globalAlpha = intensity * 0.85;
      ctx.lineWidth = 4.2;
      this._drawPath(ctx, s.mainPts);

      for (const b of s.branches) {
        ctx.globalAlpha = intensity * b.alpha * 0.75;
        ctx.lineWidth = b.width * 2.2;
        this._drawPath(ctx, b.pts);
      }

      ctx.shadowBlur = 8;
      ctx.shadowColor = '#ffffff';
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = intensity;
      ctx.lineWidth = 1.9;
      this._drawPath(ctx, s.mainPts);

      for (const b of s.branches) {
        ctx.globalAlpha = intensity * b.alpha;
        ctx.lineWidth = b.width;
        this._drawPath(ctx, b.pts);
      }

      ctx.restore();
    }

    // 2. Render live crackling high-voltage arcs & electric surge around the X logo
    for (let i = this.xBursts.length - 1; i >= 0; i--) {
      const xb = this.xBursts[i];
      xb.elapsed += dt;
      xb.reseedTimer += dt;
      const u = xb.elapsed / xb.duration;
      if (u >= 1) {
        this.xBursts.splice(i, 1);
        continue;
      }

      // Re-jagged filaments every ~55ms for real live electric crackle
      if (xb.reseedTimer >= 0.055) {
        xb.reseedTimer = 0;
        const box = this._getXBox();
        if (box) {
          const rebuilt = this._buildXArcs(box, xb.strong);
          xb.arcs = rebuilt.arcs;
          xb.cx = rebuilt.cx;
          xb.cy = rebuilt.cy;
          xb.r = rebuilt.r;
        }
      }

      const flicker = u < 0.2 ? u / 0.2 : (u < 0.45 ? 0.55 + Math.random() * 0.45 : Math.pow(1 - (u - 0.45) / 0.55, 1.8));
      if (flicker <= 0.02) continue;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // Electric discharge halo centered behind the X
      const halo = ctx.createRadialGradient(xb.cx, xb.cy, 6, xb.cx, xb.cy, xb.r);
      halo.addColorStop(0, xb.strong ? pal.flash : pal.flash.replace(/[\d.]+\)$/, '0.14)'));
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = flicker * (xb.strong ? 1.15 : 0.7);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(xb.cx, xb.cy, xb.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Flavor-tinted outer corona
      ctx.shadowColor = pal.glow;
      ctx.shadowBlur = 18;
      ctx.strokeStyle = pal.glow;
      for (const a of xb.arcs) {
        ctx.globalAlpha = flicker * a.alpha * 0.85;
        ctx.lineWidth = a.width * 2.4;
        this._drawPath(ctx, a.pts);
      }

      // White-hot plasma core
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 6;
      ctx.strokeStyle = '#ffffff';
      for (const a of xb.arcs) {
        ctx.globalAlpha = flicker * a.alpha;
        ctx.lineWidth = a.width;
        this._drawPath(ctx, a.pts);
      }

      ctx.restore();
    }

    if (this.strikes.length === 0 && this.xBursts.length === 0) {
      this._rafId = 0;
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  }
}
