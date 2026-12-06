import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/**
 * Alpha-Preserving Studio Packshot Post-Processing Shader
 * - Contrast-Adaptive Sharpening (CAS) weighted by neighbor alpha (zero silhouette haloing)
 * - Subtle studio micro-contrast, perceptual vibrance & metallic specular sheen lift
 */
const CanCrispPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTexelSize: { value: new THREE.Vector2(1 / 1280, 1 / 720) },
    uSharpness: { value: 0.58 },
    uContrast: { value: 1.055 },
    uVibrance: { value: 0.085 },
    uSpecBoost: { value: 0.065 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uTexelSize;
    uniform float uSharpness;
    uniform float uContrast;
    uniform float uVibrance;
    uniform float uSpecBoost;
    varying vec2 vUv;

    float luma(vec3 c) {
      return dot(c, vec3(0.299, 0.587, 0.114));
    }

    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      if (c.a < 0.002) {
        gl_FragColor = vec4(0.0);
        return;
      }

      vec4 n = texture2D(tDiffuse, vUv + vec2(0.0, uTexelSize.y));
      vec4 s = texture2D(tDiffuse, vUv - vec2(0.0, uTexelSize.y));
      vec4 e = texture2D(tDiffuse, vUv + vec2(uTexelSize.x, 0.0));
      vec4 w = texture2D(tDiffuse, vUv - vec2(uTexelSize.x, 0.0));

      // Only sharpen interior can pixels where all 4 neighbors are opaque (prevents edge halos)
      float edgeMask = min(min(n.a, s.a), min(e.a, w.a)) * smoothstep(0.65, 0.98, c.a);

      // Contrast-Adaptive Sharpening (CAS-style local min/max weighting)
      vec3 minRGB = min(c.rgb, min(min(n.rgb, s.rgb), min(e.rgb, w.rgb)));
      vec3 maxRGB = max(c.rgb, max(max(n.rgb, s.rgb), max(e.rgb, w.rgb)));
      vec3 amp = clamp(min(minRGB, 1.0 - maxRGB) / max(maxRGB, vec3(0.0001)), 0.0, 1.0);
      amp = sqrt(amp);

      float weight = -(0.125 + 0.075 * uSharpness) * edgeMask;
      vec3 w3 = amp * weight;
      vec3 sharp = (c.rgb + (n.rgb + s.rgb + e.rgb + w.rgb) * w3) / max(vec3(1.0) + 4.0 * w3, vec3(0.0001));
      sharp = clamp(sharp, 0.0, 1.0);

      // Subtle commercial-packshot micro-contrast
      vec3 graded = clamp((sharp - 0.5) * uContrast + 0.5, 0.0, 1.0);

      // Perceptual vibrance (lifts muted midtones without oversaturating bright foil)
      float maxC = max(graded.r, max(graded.g, graded.b));
      float minC = min(graded.r, min(graded.g, graded.b));
      float sat = maxC - minC;
      float avg = luma(graded);
      graded = mix(vec3(avg), graded, 1.0 + uVibrance * (1.0 - sat));

      // Crisp aluminum specular sheen lift
      float hi = smoothstep(0.74, 0.99, luma(graded));
      graded = clamp(graded + vec3(hi * uSpecBoost), 0.0, 1.0);

      gl_FragColor = vec4(graded, c.a);
    }
  `,
};

/**
 * Upgrade all textures on a loaded GLB can model to max anisotropic filtering
 * so curved aluminum labels and typography stay razor-sharp at grazing angles.
 */
function sharpenModelTextures(root, renderer) {
  if (!root || !renderer) return;
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy?.() || 8, 16);
  const texSlots = ['map', 'roughnessMap', 'metalnessMap', 'normalMap', 'emissiveMap', 'aoMap'];
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((mat) => {
      texSlots.forEach((slot) => {
        const tex = mat[slot];
        if (tex && tex.isTexture) {
          tex.anisotropy = maxAniso;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.needsUpdate = true;
        }
      });
    });
  });
}

/**
 * Creates a hardware-MSAA, alpha-preserving EffectComposer pipeline for crisp 3D cans.
 * Falls back transparently to direct renderer.render() on software GPUs.
 */
function createCanPostPipeline(renderer, scene, camera, gpu) {
  if (gpu?.isSoftware || !renderer?.capabilities?.isWebGL2) {
    return {
      resize() {},
      render() {
        renderer.render(scene, camera);
      },
    };
  }

  try {
    const rt = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      samples: 4,
    });

    const composer = new EffectComposer(renderer, rt);
    const renderPass = new RenderPass(scene, camera);
    renderPass.clearAlpha = 0;

    const outputPass = new OutputPass();
    const crispPass = new ShaderPass(CanCrispPostShader);

    composer.addPass(renderPass);
    composer.addPass(outputPass);
    composer.addPass(crispPass);

    return {
      composer,
      crispPass,
      resize(width, height, pixelRatio) {
        composer.setPixelRatio(pixelRatio);
        composer.setSize(width, height);
        const bw = Math.max(width * pixelRatio, 1);
        const bh = Math.max(height * pixelRatio, 1);
        crispPass.uniforms.uTexelSize.value.set(1 / bw, 1 / bh);
      },
      render() {
        composer.render();
      },
    };
  } catch {
    return {
      resize() {},
      render() {
        renderer.render(scene, camera);
      },
    };
  }
}

/**
 * Agro Thai Foods — Authentic Xtreme Energy Drink Editions
 * Palette, metallic foil accents, and tasting metadata for procedural 2048x1024 PBR wraps.
 */
export const EDITIONS = {
  classic: {
    id: 'classic',
    name: 'Classic Xtreme',
    shortName: 'Classic',
    subtitle: 'ORIGINAL ENERGY',
    volume: '330 ML',
    caffeine: '105 MG',
    taurine: '1000 MG',
    serveTemp: '4°C',
    notes:
      'Nepal’s iconic Royal Blue original energy edition — crisp ice-cold carbonation with taurine, caffeine, and B-vitamins for instant focus.',
    baseDark: '#091547',
    baseMid: '#132EA3',
    baseGlow: '#1F49E6',
    foilPrimary: '#FF6A00',
    foilSecondary: '#FFA23A',
    accentSlash: '#FFFFFF',
    inkLight: '#F4F8FF',
    lidTint: '#E6EEF8',
    studioGlow: '#2962FF',
    swatch: '#1E2EDE',
  },
  green: {
    id: 'green',
    name: 'Green Maniac',
    shortName: 'Green Maniac',
    subtitle: 'GREEN APPLE',
    volume: '330 ML',
    caffeine: '105 MG',
    taurine: '1000 MG',
    serveTemp: '4°C',
    notes:
      'Crisp orchard green apple infused into high-pressure carbonation for sharp, tangy refreshment and afternoon stamina.',
    baseDark: '#071610',
    baseMid: '#0F2A1E',
    baseGlow: '#17462F',
    foilPrimary: '#8CE04B',
    foilSecondary: '#DCFFBA',
    accentSlash: '#2B9454',
    inkLight: '#F3F8F4',
    lidTint: '#DDE8E0',
    studioGlow: '#52C462',
    swatch: '#8CE04B',
  },
  tropical: {
    id: 'tropical',
    name: 'Tropical Punch',
    shortName: 'Tropical',
    subtitle: 'GRAPEFRUIT & PINEAPPLE',
    volume: '330 ML',
    caffeine: '105 MG',
    taurine: '1000 MG',
    serveTemp: '4°C',
    notes:
      'Bright ruby grapefruit layered over sun-ripened tropical pineapple—a bold tribute to Agro Thai’s beverage mastery.',
    baseDark: '#1A0D07',
    baseMid: '#2F160C',
    baseGlow: '#542711',
    foilPrimary: '#F29F3D',
    foilSecondary: '#FFE3B5',
    accentSlash: '#DD502A',
    inkLight: '#FAF5EE',
    lidTint: '#ECE4D8',
    studioGlow: '#E68432',
    swatch: '#F29F3D',
  },
  shrek: {
    id: 'shrek',
    name: 'Shrek Attack',
    shortName: 'Shrek Attack',
    subtitle: 'MUSCAT GRAPE',
    volume: '330 ML',
    caffeine: '105 MG',
    taurine: '1000 MG',
    serveTemp: '4°C',
    notes:
      'Deep aromatic Muscat grape with lush sweetness and an unmistakable electric finish crafted to stand apart across Nepal.',
    baseDark: '#110A1B',
    baseMid: '#221436',
    baseGlow: '#39205A',
    foilPrimary: '#C59BFF',
    foilSecondary: '#F1E6FF',
    accentSlash: '#884AE3',
    inkLight: '#F6F3FA',
    lidTint: '#E5E1EC',
    studioGlow: '#9A63EB',
    swatch: '#C59BFF',
  },
  rasp: {
    id: 'rasp',
    name: 'Rasp & Furious',
    shortName: 'Rasp & Furious',
    subtitle: 'BOLD RASPBERRY',
    volume: '330 ML',
    caffeine: '105 MG',
    taurine: '1000 MG',
    serveTemp: '4°C',
    notes:
      'Tart, juicy crimson raspberry charged with full taurine and B-vitamin intensity for a fast, fearless flavor rush.',
    baseDark: '#210612',
    baseMid: '#4A0C26',
    baseGlow: '#7D1440',
    foilPrimary: '#FF3D7F',
    foilSecondary: '#FFC2D9',
    accentSlash: '#D91656',
    inkLight: '#FFF2F6',
    lidTint: '#F2E4EA',
    studioGlow: '#FF2A6D',
    swatch: '#E11D62',
  },
  lite: {
    id: 'lite',
    name: 'Xtremely Light',
    shortName: 'Light',
    subtitle: 'LIGHT & CRISP',
    volume: '330 ML',
    caffeine: '95 MG',
    taurine: '1000 MG',
    serveTemp: '3°C',
    notes:
      'Weightless, ultra-clean carbonated energy—full functional focus in a lighter, ice-crisp 330ml pour.',
    baseDark: '#182129',
    baseMid: '#293743',
    baseGlow: '#415667',
    foilPrimary: '#B8E1F5',
    foilSecondary: '#FFFFFF',
    accentSlash: '#3890BF',
    inkLight: '#F7FAFC',
    lidTint: '#EEF3F7',
    studioGlow: '#6BB8DE',
    swatch: '#9AD4F0',
  },
};

export const EDITION_ORDER = ['classic', 'green', 'tropical', 'shrek', 'rasp', 'lite'];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const textureCache = new Map();

function drawTrackedText(ctx, text, x, y, tracking) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const totalWidth = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);
  let curX = x - totalWidth / 2;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  chars.forEach((c, i) => {
    ctx.fillText(c, curX, y);
    curX += widths[i] + tracking;
  });
  ctx.textAlign = prevAlign;
}

function getCanTextures(editionKey) {
  if (textureCache.has(editionKey)) {
    return textureCache.get(editionKey);
  }

  const ed = EDITIONS[editionKey] || EDITIONS.classic;
  // 1024x512 (4x fewer pixels than 2048x1024) — razor sharp on a 300-450px can while
  // cutting CPU draw time & GPU texture upload by ~6x (and dropping bumpMap dFdx/dFdy cost).
  const W = 1024;
  const H = 512;
  const S = 0.5; // Coordinate scale from 2048x1024 design space

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const ctx = colorCanvas.getContext('2d', { alpha: false });
  ctx.scale(S, S);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const rctx = roughCanvas.getContext('2d', { alpha: false });
  rctx.scale(S, S);

  const DW = 2048;
  const DH = 1024;

  // 1. Satin Anodized Aluminum Base
  const bgGrad = ctx.createLinearGradient(0, 0, 0, DH);
  bgGrad.addColorStop(0.0, ed.baseDark);
  bgGrad.addColorStop(0.28, ed.baseMid);
  bgGrad.addColorStop(0.55, ed.baseGlow);
  bgGrad.addColorStop(0.84, ed.baseMid);
  bgGrad.addColorStop(1.0, ed.baseDark);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, DW, DH);

  rctx.fillStyle = '#5E5E5E';
  rctx.fillRect(0, 0, DW, DH);

  // Subtle brushed aluminum grain (reduced draw count, same visual sheen)
  const rand = mulberry32(4207);
  ctx.save();
  ctx.globalAlpha = 0.04;
  for (let i = 0; i < 220; i++) {
    const y = rand() * DH;
    ctx.fillStyle = rand() > 0.5 ? '#ffffff' : '#000000';
    ctx.fillRect(0, y, DW, 1.5 + rand() * 1.6);
  }
  ctx.restore();

  // 2. Himalayan Topographic Contour Lines
  function drawTopography(targetCtx, strokeStyle, lineWidth, alpha) {
    targetCtx.save();
    targetCtx.strokeStyle = strokeStyle;
    targetCtx.lineWidth = lineWidth;
    targetCtx.globalAlpha = alpha;
    for (let ring = 0; ring < 12; ring++) {
      targetCtx.beginPath();
      const baseY = 140 + ring * 66;
      for (let x = 0; x <= DW; x += 32) {
        const t = (x / DW) * Math.PI * 2;
        const ridge =
          Math.sin(t * 2 + ring * 0.45) * 34 +
          Math.cos(t * 5 - ring * 0.28) * 18 +
          Math.sin(t * 9 + ring * 0.9) * 7;
        const y = baseY + ridge;
        if (x === 0) targetCtx.moveTo(x, y);
        else targetCtx.lineTo(x, y);
      }
      targetCtx.stroke();
    }
    targetCtx.restore();
  }
  drawTopography(ctx, ed.foilPrimary, 2.0, 0.14);
  drawTopography(rctx, '#262626', 2.4, 0.55);

  // 3. Sweeping Kinetic Metallic Ribbons
  function drawRibbons(targetCtx, colorA, colorB, alpha) {
    targetCtx.save();
    targetCtx.globalAlpha = alpha;
    targetCtx.beginPath();
    targetCtx.moveTo(420, 790);
    targetCtx.bezierCurveTo(720, 620, 960, 420, 1520, 210);
    targetCtx.lineTo(1560, 260);
    targetCtx.bezierCurveTo(1000, 480, 760, 675, 460, 845);
    targetCtx.closePath();
    targetCtx.fillStyle = colorA;
    targetCtx.fill();

    targetCtx.beginPath();
    targetCtx.moveTo(520, 865);
    targetCtx.bezierCurveTo(850, 670, 1140, 470, 1620, 285);
    targetCtx.lineWidth = 5;
    targetCtx.strokeStyle = colorB;
    targetCtx.stroke();
    targetCtx.restore();
  }
  drawRibbons(ctx, ed.accentSlash, ed.foilPrimary, 0.78);
  drawRibbons(rctx, '#1E1E1E', '#141414', 0.95);

  // 4. Metallic Framing Bands
  const foilGrad = ctx.createLinearGradient(0, 0, DW, 0);
  foilGrad.addColorStop(0.0, ed.foilPrimary);
  foilGrad.addColorStop(0.25, ed.foilSecondary);
  foilGrad.addColorStop(0.5, ed.foilPrimary);
  foilGrad.addColorStop(0.75, ed.foilSecondary);
  foilGrad.addColorStop(1.0, ed.foilPrimary);

  ctx.fillStyle = foilGrad;
  ctx.fillRect(0, 42, DW, 8);
  ctx.fillRect(0, 60, DW, 2);
  ctx.fillRect(0, DH - 54, DW, 2);
  ctx.fillRect(0, DH - 44, DW, 8);

  rctx.fillStyle = '#161616';
  rctx.fillRect(0, 42, DW, 20);
  rctx.fillRect(0, DH - 54, DW, 20);

  // 5. Front Graphic (centered at x = 1024 in design space)
  const cx = DW * 0.5;
  const frontVignette = ctx.createRadialGradient(cx, DH * 0.47, 60, cx, DH * 0.47, 470);
  frontVignette.addColorStop(0, 'rgba(6, 8, 11, 0.62)');
  frontVignette.addColorStop(0.65, 'rgba(6, 8, 11, 0.24)');
  frontVignette.addColorStop(1, 'rgba(6, 8, 11, 0)');
  ctx.fillStyle = frontVignette;
  ctx.fillRect(cx - 520, 80, 1040, 860);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = ed.foilSecondary;
  ctx.font = '600 22px "Poppins", sans-serif';
  drawTrackedText(ctx, 'AGRO THAI FOODS  •  KATHMANDU', cx, 124, 7.5);
  ctx.restore();

  function drawSummitCrest(targetCtx, fillMain, fillShadow, strokeLine) {
    targetCtx.save();
    targetCtx.translate(cx, 224);

    targetCtx.beginPath();
    targetCtx.moveTo(0, -64);
    targetCtx.lineTo(86, 18);
    targetCtx.lineTo(0, 56);
    targetCtx.lineTo(-86, 18);
    targetCtx.closePath();
    targetCtx.strokeStyle = strokeLine;
    targetCtx.lineWidth = 2.5;
    targetCtx.stroke();

    targetCtx.beginPath();
    targetCtx.moveTo(0, -44);
    targetCtx.lineTo(-56, 20);
    targetCtx.lineTo(-10, 20);
    targetCtx.lineTo(0, -8);
    targetCtx.closePath();
    targetCtx.fillStyle = fillMain;
    targetCtx.fill();

    targetCtx.beginPath();
    targetCtx.moveTo(0, -44);
    targetCtx.lineTo(56, 20);
    targetCtx.lineTo(8, 20);
    targetCtx.lineTo(0, -8);
    targetCtx.closePath();
    targetCtx.fillStyle = fillShadow;
    targetCtx.fill();

    targetCtx.beginPath();
    targetCtx.moveTo(-66, 20);
    targetCtx.lineTo(-38, -12);
    targetCtx.lineTo(-18, 20);
    targetCtx.closePath();
    targetCtx.fillStyle = fillMain;
    targetCtx.fill();

    targetCtx.beginPath();
    targetCtx.moveTo(66, 20);
    targetCtx.lineTo(38, -8);
    targetCtx.lineTo(18, 20);
    targetCtx.closePath();
    targetCtx.fillStyle = fillShadow;
    targetCtx.fill();

    targetCtx.restore();
  }
  drawSummitCrest(ctx, ed.foilSecondary, ed.foilPrimary, ed.foilPrimary);
  drawSummitCrest(rctx, '#101010', '#1B1B1B', '#141414');

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = ed.inkLight;
  ctx.globalAlpha = 0.78;
  ctx.font = '500 18px "Poppins", sans-serif';
  drawTrackedText(ctx, '8,848 M  •  HIMALAYAN ENERGY', cx, 314, 6);
  ctx.restore();

  function drawMainWordmark(targetCtx, fillStyle, strokeStyle) {
    targetCtx.save();
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';
    targetCtx.font = 'italic 700 156px "Wild Thunder", "Poppins", sans-serif';
    if (strokeStyle) {
      targetCtx.lineWidth = 4;
      targetCtx.strokeStyle = strokeStyle;
      targetCtx.strokeText('XTREME', cx, 444);
    }
    targetCtx.fillStyle = fillStyle;
    targetCtx.fillText('XTREME', cx, 444);
    targetCtx.fillRect(cx - 210, 520, 420, 3);
    targetCtx.restore();
  }

  const wordGrad = ctx.createLinearGradient(cx - 260, 360, cx + 260, 520);
  wordGrad.addColorStop(0.0, ed.foilPrimary);
  wordGrad.addColorStop(0.35, ed.foilSecondary);
  wordGrad.addColorStop(0.65, '#FFFFFF');
  wordGrad.addColorStop(1.0, ed.foilPrimary);

  drawMainWordmark(ctx, wordGrad, 'rgba(0,0,0,0.45)');
  drawMainWordmark(rctx, '#101010', null);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = ed.foilSecondary;
  ctx.font = '600 28px "Poppins", sans-serif';
  drawTrackedText(ctx, ed.subtitle, cx, 574, 10);

  ctx.fillStyle = ed.inkLight;
  ctx.globalAlpha = 0.85;
  ctx.font = '400 21px "Poppins", sans-serif';
  drawTrackedText(ctx, 'ENERGY DRINK', cx, 622, 11);
  ctx.restore();

  // Spec box
  ctx.save();
  ctx.strokeStyle = ed.foilPrimary;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cx - 260, 710, 520, 96);
  ctx.beginPath();
  ctx.moveTo(cx - 86, 710);
  ctx.lineTo(cx - 86, 806);
  ctx.moveTo(cx + 86, 710);
  ctx.lineTo(cx + 86, 806);
  ctx.stroke();

  ctx.globalAlpha = 0.95;
  ctx.textAlign = 'center';
  [
    { x: cx - 173, val: ed.taurine, lbl: 'TAURINE' },
    { x: cx, val: ed.caffeine, lbl: 'CAFFEINE' },
    { x: cx + 173, val: ed.volume, lbl: 'NET VOL' },
  ].forEach((s) => {
    ctx.fillStyle = ed.foilSecondary;
    ctx.font = '600 25px "Poppins", sans-serif';
    ctx.fillText(s.val, s.x, 754);
    ctx.fillStyle = ed.inkLight;
    ctx.font = '500 14px "Poppins", sans-serif';
    drawTrackedText(ctx, s.lbl, s.x, 784, 3);
  });

  ctx.fillStyle = ed.inkLight;
  ctx.globalAlpha = 0.72;
  ctx.font = '500 17px "Poppins", sans-serif';
  drawTrackedText(ctx, 'TAURINE  •  B-VITAMINS  •  SERVE CHILLED', cx, 878, 4.5);
  ctx.restore();

  // Vertical flanks
  [
    [440, 'FORMULATED WITH THAI PRECISION  •  NEPAL'],
    [1608, 'AGRO THAI FOODS PVT. LTD.  •  SAGARMATHA'],
  ].forEach(([xPos, text]) => {
    ctx.save();
    ctx.translate(xPos, DH * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = ed.foilPrimary;
    ctx.globalAlpha = 0.52;
    ctx.font = '500 20px "Poppins", sans-serif';
    drawTrackedText(ctx, text, 0, 0, 9);
    ctx.restore();
  });

  // Back face nutrition & barcode
  [0, DW].forEach((offsetX) => {
    ctx.save();
    ctx.translate(offsetX, 0);
    ctx.strokeStyle = 'rgba(255,255,255,0.32)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-145, 220, 290, 340);

    ctx.fillStyle = ed.foilSecondary;
    ctx.font = '600 18px "Poppins", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('NUTRITION FACTS', -126, 256);

    ctx.fillStyle = ed.inkLight;
    ctx.globalAlpha = 0.82;
    ctx.font = '400 15px "Poppins", sans-serif';
    [
      ['Serving Size', '330 ml'],
      ['Taurine', ed.taurine],
      ['Caffeine', ed.caffeine],
      ['Niacin (Vit B3)', '18 mg'],
      ['Vitamin B6', '2.0 mg'],
      ['Vitamin B12', '2.0 mcg'],
      ['Inositol', '50 mg'],
    ].forEach(([k, v], idx) => {
      const y = 304 + idx * 36;
      ctx.textAlign = 'left';
      ctx.fillText(k, -126, y);
      ctx.textAlign = 'right';
      ctx.fillText(v, 126, y);
      ctx.beginPath();
      ctx.moveTo(-126, y + 12);
      ctx.lineTo(126, y + 12);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.stroke();
    });

    ctx.textAlign = 'center';
    ctx.globalAlpha = 0.68;
    ctx.font = '500 13px "Poppins", sans-serif';
    ctx.fillText('AGRO THAI FOODS PVT. LTD.', 0, 616);
    ctx.fillText('KAMALADI, KATHMANDU, NEPAL', 0, 638);
    ctx.fillText('HIGH CAFFEINE CONTENT — SERVE CHILLED', 0, 660);

    ctx.globalAlpha = 0.92;
    ctx.fillStyle = '#F5F4F0';
    ctx.fillRect(-90, 706, 180, 108);
    ctx.fillStyle = '#111111';
    const barRand = mulberry32(991);
    let bx = -76;
    while (bx < 74) {
      const bw = 1.5 + Math.floor(barRand() * 4) * 1.4;
      ctx.fillRect(bx, 718, bw, 72);
      bx += bw + 1.5 + Math.floor(barRand() * 3) * 1.5;
    }
    ctx.font = '600 12px "Poppins", sans-serif';
    ctx.fillText('8 906042 330884', 0, 806);
    ctx.restore();
  });

  // Chilled Condensation Micro-Droplets (baked fast with flat fills — zero per-droplet radial gradients!)
  const dropRand = mulberry32(1337);
  ctx.save();
  rctx.fillStyle = '#141414';
  for (let i = 0; i < 160; i++) {
    const dx = dropRand() * DW;
    const dy = 70 + dropRand() * (DH - 140);
    const r = 2.0 + dropRand() * 4.0;

    rctx.beginPath();
    rctx.arc(dx, dy, r, 0, Math.PI * 2);
    rctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.arc(dx - r * 0.25, dy - r * 0.25, r * 0.52, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const gpu = getGPUProfile();
  const aniso = gpu.isSoftware ? 1 : 4;

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.ClampToEdgeWrapping;
  colorTex.anisotropy = aniso;

  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.ClampToEdgeWrapping;
  roughTex.anisotropy = aniso;

  const bundle = { map: colorTex, roughnessMap: roughTex, colorCanvas };
  textureCache.set(editionKey, bundle);
  return bundle;
}

export function prewarmEditionTextures(excludeKey = 'classic') {
  const queue = EDITION_ORDER.filter((k) => k !== excludeKey && !textureCache.has(k));
  if (!queue.length) return;
  const schedule = window.requestIdleCallback || ((cb) => setTimeout(cb, 320));
  const next = () => {
    const key = queue.shift();
    if (!key) return;
    getCanTextures(key);
    if (queue.length) schedule(next, { timeout: 1500 });
  };
  schedule(next, { timeout: 1500 });
}

/**
 * Probes whether the browser can actually create and draw with WebGL,
 * and detects software renderers (SwiftShader / llvmpipe) to auto-tune quality.
 */
let _webglSupportCache = null;
let _gpuProfileCache = { isSoftware: false, renderer: '' };

export function getGPUProfile() {
  if (_webglSupportCache === null) isWebGLAvailable();
  return _gpuProfileCache;
}

export function isWebGLAvailable() {
  if (_webglSupportCache !== null) return _webglSupportCache;
  try {
    const testCanvas = document.createElement('canvas');
    testCanvas.width = 4;
    testCanvas.height = 4;
    const opts = { alpha: true, antialias: false, failIfMajorPerformanceCaveat: false };
    const gl =
      testCanvas.getContext('webgl2', opts) ||
      testCanvas.getContext('webgl', opts) ||
      testCanvas.getContext('experimental-webgl', opts);
    if (!gl || gl.isContextLost()) {
      _webglSupportCache = false;
      return false;
    }
    let rendererStr = '';
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      rendererStr = dbg
        ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
        : String(gl.getParameter(gl.RENDERER) || '');
    } catch {
      rendererStr = '';
    }
    const isSoftware = /swiftshader|llvmpipe|software|basic render|mesa offscreen|lavapipe/i.test(rendererStr);
    _gpuProfileCache = { isSoftware, renderer: rendererStr };

    // Do NOT call gl.readPixels() here — privacy browsers (e.g. Brave Shields) block/zero
    // readPixels for fingerprinting protection even when WebGL 3D rendering works normally.
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    _webglSupportCache = true;
    return true;
  } catch {
    _webglSupportCache = false;
    return false;
  }
}

function createResilientWebGLRenderer(canvas, gpu) {
  try {
    return new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !gpu.isSoftware,
      stencil: false,
      depth: true,
      powerPreference: gpu.isSoftware ? 'default' : 'high-performance',
      failIfMajorPerformanceCaveat: false,
      preserveDrawingBuffer: false,
    });
  } catch {
    return new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      stencil: false,
      depth: true,
      powerPreference: 'default',
      failIfMajorPerformanceCaveat: false,
      preserveDrawingBuffer: false,
    });
  }
}

/**
 * Lightweight 3-light studio rig (Hemisphere + Warm Key + Flavor/Glacial Rim).
 * ~60% less per-fragment PBR lighting math than a 7-light rig while keeping crisp metallic sheen.
 */
function addAlpineStudioLights(scene, mode = 'alpine', _initialEdition = 'classic', renderer = null) {
  const isAlpine = mode === 'alpine';

  if (renderer) {
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      if ('environmentIntensity' in scene) {
        scene.environmentIntensity = isAlpine ? 0.42 : 0.48;
      }
      pmrem.dispose();
    } catch {
      // Fallback gracefully to direct studio lights
    }
  }

  // High-contrast neutral studio lighting: deep dark bounce for rich cylindrical shading,
  // focused key light for crisp highlights, and tight back-rim for edge definition.
  const hemi = new THREE.HemisphereLight(0xf5f8ff, 0x161c26, isAlpine ? 0.30 : 0.24);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, isAlpine ? 1.35 : 1.30);
  keyLight.position.set(-4.5, 6.0, 7.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, isAlpine ? 0.85 : 0.95);
  rimLight.position.set(6.5, 2.5, -5.0);
  scene.add(rimLight);

  return { rimLight };
}

/**
 * Builds the built-in physically accurate 330ml aluminum beverage can.
 */
function buildProceduralCan(editionKey = 'classic') {
  const root = new THREE.Group();
  const ed = EDITIONS[editionKey] || EDITIONS.classic;
  const textures = getCanTextures(editionKey);
  const gpu = getGPUProfile();

  const bodyRadius = 0.94;
  const bodyHeight = 2.98;
  const segments = gpu.isSoftware ? 32 : 56;

  const bodyGeo = new THREE.CylinderGeometry(bodyRadius, bodyRadius, bodyHeight, segments, 1, true);
  const bodyMat = gpu.isSoftware
    ? new THREE.MeshPhongMaterial({
        map: textures.map,
        specular: new THREE.Color(0x8899aa),
        shininess: 68,
      })
    : new THREE.MeshStandardMaterial({
        map: textures.map,
        roughnessMap: textures.roughnessMap,
        metalness: 0.34,
        roughness: 0.42,
      });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.rotation.y = Math.PI;
  root.add(bodyMesh);

  const rawAluminumMat = gpu.isSoftware
    ? new THREE.MeshPhongMaterial({
        color: new THREE.Color(ed.lidTint),
        specular: new THREE.Color(0xdde6f0),
        shininess: 95,
      })
    : new THREE.MeshStandardMaterial({
        color: new THREE.Color(ed.lidTint),
        metalness: 0.62,
        roughness: 0.24,
      });

  const rimChromeMat = gpu.isSoftware
    ? new THREE.MeshPhongMaterial({
        color: 0xf4f6f8,
        specular: new THREE.Color(0xffffff),
        shininess: 120,
      })
    : new THREE.MeshStandardMaterial({
        color: 0xf4f6f8,
        metalness: 0.68,
        roughness: 0.18,
      });

  const topProfile = [
    new THREE.Vector2(bodyRadius, 1.488),
    new THREE.Vector2(bodyRadius - 0.006, 1.54),
    new THREE.Vector2(0.905, 1.63),
    new THREE.Vector2(0.855, 1.72),
    new THREE.Vector2(0.836, 1.78),
    new THREE.Vector2(0.868, 1.825),
    new THREE.Vector2(0.872, 1.862),
    new THREE.Vector2(0.848, 1.888),
    new THREE.Vector2(0.816, 1.878),
    new THREE.Vector2(0.798, 1.778),
    new THREE.Vector2(0.74, 1.762),
    new THREE.Vector2(0.0, 1.76),
  ];
  root.add(new THREE.Mesh(new THREE.LatheGeometry(topProfile, segments), rawAluminumMat));

  const lipRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.848, 0.022, 12, segments),
    rimChromeMat
  );
  lipRing.rotation.x = Math.PI / 2;
  lipRing.position.y = 1.872;
  root.add(lipRing);

  const bottomProfile = [
    new THREE.Vector2(0.0, -1.66),
    new THREE.Vector2(0.42, -1.69),
    new THREE.Vector2(0.68, -1.785),
    new THREE.Vector2(0.735, -1.805),
    new THREE.Vector2(0.785, -1.775),
    new THREE.Vector2(0.88, -1.65),
    new THREE.Vector2(0.93, -1.55),
    new THREE.Vector2(bodyRadius, -1.488),
  ];
  root.add(new THREE.Mesh(new THREE.LatheGeometry(bottomProfile, segments), rawAluminumMat));

  const lidGroup = new THREE.Group();
  lidGroup.position.y = 1.764;

  const scoreRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.008, 8, 32),
    rawAluminumMat
  );
  scoreRing.rotation.x = Math.PI / 2;
  scoreRing.scale.set(0.84, 1.12, 1);
  scoreRing.position.set(0, 0.004, 0.30);
  lidGroup.add(scoreRing);

  const rivet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.072, 0.036, 16),
    rimChromeMat
  );
  rivet.position.set(0, 0.018, 0.02);
  lidGroup.add(rivet);

  const tabShape = new THREE.Shape();
  tabShape.moveTo(-0.14, -0.38);
  tabShape.quadraticCurveTo(-0.20, -0.38, -0.21, -0.26);
  tabShape.lineTo(-0.18, 0.16);
  tabShape.quadraticCurveTo(-0.17, 0.26, 0.0, 0.28);
  tabShape.quadraticCurveTo(0.17, 0.26, 0.18, 0.16);
  tabShape.lineTo(0.21, -0.26);
  tabShape.quadraticCurveTo(0.20, -0.38, 0.14, -0.38);
  tabShape.closePath();

  const fingerHole = new THREE.Path();
  fingerHole.absellipse(0, -0.18, 0.115, 0.125, 0, Math.PI * 2, false, 0);
  tabShape.holes.push(fingerHole);

  const tabGeo = new THREE.ExtrudeGeometry(tabShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.007,
    bevelSegments: 2,
    curveSegments: 14,
  });
  tabGeo.rotateX(Math.PI / 2);

  const pullTab = new THREE.Mesh(tabGeo, rimChromeMat);
  pullTab.position.set(0, 0.038, -0.02);
  pullTab.rotation.x = -0.045;
  lidGroup.add(pullTab);

  root.add(lidGroup);

  root.userData.setCrackAmount = (amt) => {
    const a = Math.max(0, Math.min(1, amt));
    pullTab.rotation.x = -0.045 - a * 1.15;
    pullTab.position.y = 0.038 + a * 0.12;
  };

  function setEdition(nextKey) {
    const nextEd = EDITIONS[nextKey] || EDITIONS.classic;
    const nextTex = getCanTextures(nextKey);
    bodyMat.map = nextTex.map;
    bodyMat.roughnessMap = nextTex.roughnessMap;
    bodyMat.needsUpdate = true;
    rawAluminumMat.color.set(nextEd.lidTint);
  }

  return { root, setEdition };
}

/**
 * Applies clean cylindrical UVs to a can-body mesh so our 2048x1024
 * Agro Thai / Xtreme PBR wrap maps seamlessly with the front logo facing +Z.
 */
function applyCylindricalUVs(geometry) {
  const pos = geometry.attributes.position;
  if (!pos) return;

  let minY = Infinity;
  let maxY = -Infinity;
  let cx = 0;
  let cz = 0;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    cx += x;
    cz += z;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  cx /= Math.max(pos.count, 1);
  cz /= Math.max(pos.count, 1);
  const spanY = Math.max(maxY - minY, 0.0001);

  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) - cx;
    const y = pos.getY(i);
    const z = pos.getZ(i) - cz;
    const angle = Math.atan2(x, z); // 0 at +Z front
    const u = 0.5 + angle / (Math.PI * 2);
    const v = (y - minY) / spanY;
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.attributes.uv.needsUpdate = true;
}

/**
 * Re-skins a loaded glTF can mesh with Agro Thai / Xtreme PBR materials
 * and attaches an `applyEdition(editionKey)` helper so all 5 flavors switch live.
 */
function skinLoadedCanModel(root, initialEdition = 'classic') {
  const bodyMaterials = [];
  const metalMaterials = [];
  const tabMaterials = [];
  const tabMeshes = [];

  root.traverse((child) => {
    if (!child.isMesh) return;
    const name = `${child.name || ''} ${child.parent?.name || ''}`.toLowerCase();
    const matName = (Array.isArray(child.material) ? child.material[0]?.name : child.material?.name || '').toLowerCase();

    // Hide the Sketchfab reference/Monster decal overlay
    if (name.includes('whatsapp') || matName.includes('whatsapp')) {
      child.visible = false;
      return;
    }

    // Main cylindrical body (Material.002 / Object_4)
    if (matName.includes('material.002') || child.name === 'Object_4') {
      child.geometry = child.geometry.clone();
      applyCylindricalUVs(child.geometry);
      const tex = getCanTextures(initialEdition);
      const bodyMat = new THREE.MeshStandardMaterial({
        map: tex.map,
        roughnessMap: tex.roughnessMap,
        metalness: 0.34,
        roughness: 0.42,
        side: THREE.FrontSide,
      });
      child.material = bodyMat;
      bodyMaterials.push(bodyMat);
      return;
    }

    // Pull-tab (Material.001 / Object_7)
    if (matName.includes('material.001') || child.name === 'Object_7') {
      const ed = EDITIONS[initialEdition] || EDITIONS.classic;
      const tabMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(ed.foilPrimary),
        metalness: 0.62,
        roughness: 0.24,
        side: THREE.DoubleSide,
      });
      child.material = tabMat;
      tabMaterials.push(tabMat);
      tabMeshes.push({ mesh: child, baseRotX: child.rotation.x, basePosY: child.position.y });
      return;
    }

    // Aluminum top, bottom, and rivet (upperpart)
    if (matName.includes('upperpart') || child.name === 'Object_5' || child.name === 'Object_9') {
      const ed = EDITIONS[initialEdition] || EDITIONS.classic;
      const metalMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(ed.lidTint),
        metalness: 0.65,
        roughness: 0.22,
        side: THREE.FrontSide,
      });
      child.material = metalMat;
      metalMaterials.push(metalMat);
      return;
    }

    // Generic fallback for any other user-dropped .glb
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    mats.forEach((m) => {
      if (m && 'envMapIntensity' in m) m.envMapIntensity = 1.35;
    });
  });

  root.userData.applyEdition = (nextKey) => {
    const nextEd = EDITIONS[nextKey] || EDITIONS.classic;
    const nextTex = getCanTextures(nextKey);
    bodyMaterials.forEach((m) => {
      m.map = nextTex.map;
      m.roughnessMap = nextTex.roughnessMap;
      m.needsUpdate = true;
    });
    metalMaterials.forEach((m) => m.color.set(nextEd.lidTint));
    tabMaterials.forEach((m) => m.color.set(nextEd.foilPrimary));
  };

  root.userData.setCrackAmount = (amt) => {
    const a = Math.max(0, Math.min(1, amt));
    tabMeshes.forEach(({ mesh, baseRotX, basePosY }) => {
      mesh.rotation.x = baseRotX - a * 1.1;
      mesh.position.y = basePosY + a * 0.25;
    });
  };
}

/**
 * Loads an external .glb/.gltf 3D can model, centers it, and normalizes
 * its vertical height to match our exact 3.69-unit 330ml can scale.
 */
const gltfLoader = new GLTFLoader();

const FLAVOR_MATERIAL_RULES = [
  { key: 'lite', test: /xtremely[_\s-]*light/i },
  { key: 'shrek', test: /shrek[_\s-]*attack/i },
  { key: 'rasp', test: /rasp.*fur/i },
  { key: 'tropical', test: /tropical[_\s-]*punch/i },
  { key: 'green', test: /green[_\s-]*maniac/i },
  { key: 'classic', test: /classic/i },
];

const FLAVOR_GLB_FILES = {
  lite: './assets/3dcan/Xtremely_light.glb',
  green: './assets/3dcan/green_maniac.glb',
  tropical: './assets/3dcan/tropical_punch.glb',
  rasp: './assets/3dcan/rasp_furious.glb',
  classic: './assets/3dcan/Xtreme_classic.glb',
};

const RASP_LABEL_TEXTURE = './assets/3dcan/rasp_furious_label.webp';
const labelTextureLoader = new THREE.TextureLoader();

function cloneCanWithLabelTexture(sourceGroup, texture) {
  const cloned = sourceGroup.clone(true);
  cloned.traverse((child) => {
    if (!child.isMesh || !child.material) return;
    const swapMat = (mat) => {
      if (!mat || /metal/i.test(mat.name || '') || !mat.map) return mat;
      const nextMat = mat.clone();
      const tex = texture.clone();
      tex.flipY = false;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = mat.map.wrapS;
      tex.wrapT = mat.map.wrapT;
      tex.needsUpdate = true;
      nextMat.map = tex;
      nextMat.needsUpdate = true;
      return nextMat;
    };
    child.material = Array.isArray(child.material)
      ? child.material.map(swapMat)
      : swapMat(child.material);
  });
  return cloned;
}

function detectEditionFromObject(obj) {
  let found = null;
  obj.traverse((child) => {
    if (found || !child.isMesh) return;
    const mats = Array.isArray(child.material) ? child.material : [child.material];
    for (const m of mats) {
      const mName = m?.name || '';
      for (const rule of FLAVOR_MATERIAL_RULES) {
        if (rule.test.test(mName)) {
          found = rule.key;
          return;
        }
      }
    }
  });
  return found;
}

function normalizeSingleCanNode(sourceNode, targetHeight = 3.74) {
  const wrapper = new THREE.Group();
  const inner = new THREE.Group();
  const clone = sourceNode.clone(true);

  // Remove Blender scene row-offset translation while keeping upright orientation, scale, and baked materials untouched
  clone.position.set(0, 0, 0);
  inner.add(clone);
  inner.updateMatrixWorld(true);

  const box = new THREE.Box3();
  inner.traverse((child) => {
    if (child.isMesh && child.visible) {
      box.expandByObject(child);
    }
  });
  if (box.isEmpty()) box.setFromObject(inner);

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxH = Math.max(size.y, 0.001);
  const uniformScale = targetHeight / maxH;
  inner.scale.setScalar(uniformScale);
  inner.position.set(
    -center.x * uniformScale,
    -center.y * uniformScale,
    -center.z * uniformScale
  );

  wrapper.add(inner);
  // Align Blender export's ~43° yaw so the front XTREME logo faces directly toward the viewer (+Z)
  wrapper.rotation.y = -0.75;
  return wrapper;
}

/**
 * Loads the baked 3D flavor .glb files from ./assets/can/ completely as-is
 * without modifying any textures, UVs, or material colors.
 * Prioritizes Xtreme_classic.glb FIRST so Classic Xtreme renders immediately on load,
 * then streams any remaining flavors (like Rasp & Furious) in the background via onExtraModel.
 */
export async function loadFlavorCanPack(onExtraModel = null) {
  const modelsByEdition = {};

  const extractFromScene = (scene, isClassicPack = false) => {
    scene.updateMatrixWorld(true);
    const candidates = scene.children.length > 1 ? scene.children : [scene];

    for (let i = 0; i < candidates.length; i++) {
      const node = candidates[i];
      if (isClassicPack) {
        // Inside Xtreme_classic.glb, Node 2 (Material.002A / WhatsApp texture) is Xtreme Classic
        let isClassicNode = false;
        node.traverse((child) => {
          if (isClassicNode || !child.isMesh) return;
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          for (const m of mats) {
            const mName = m?.name || '';
            const texName = m?.map?.name || '';
            if (/classic|material\.002a/i.test(mName) || /classic|whatsapp/i.test(texName)) {
              isClassicNode = true;
              return;
            }
          }
        });
        if (isClassicNode || candidates.length === 1) {
          if (!modelsByEdition.classic) {
            modelsByEdition.classic = normalizeSingleCanNode(node);
          }
          continue;
        }
      }

      const detectedKey = detectEditionFromObject(node);
      if (detectedKey && !modelsByEdition[detectedKey]) {
        modelsByEdition[detectedKey] = normalizeSingleCanNode(node);
      }
    }
  };

  // 1. Load Xtreme_classic.glb FIRST directly (no wasted HEAD round-trip; contains 5 of 6 flavors!)
  try {
    const gltf = await gltfLoader.loadAsync(FLAVOR_GLB_FILES.classic);
    extractFromScene(gltf.scene, true);
  } catch {
    // Fallback to secondary pack below if Xtreme_classic.glb unavailable
  }

  // 2. Load Rasp & Furious via lightweight 156KB WebP label swap on Classic mesh (avoids 2.7MB duplicate GLB!)
  const loadRemaining = async () => {
    const missing = EDITION_ORDER.filter((k) => !modelsByEdition[k] && k !== 'classic');
    if (!missing.length) return;

    if (missing.length === 1 && missing[0] === 'rasp' && modelsByEdition.classic) {
      try {
        const raspTex = await labelTextureLoader.loadAsync(RASP_LABEL_TEXTURE);
        const raspGroup = cloneCanWithLabelTexture(modelsByEdition.classic, raspTex);
        modelsByEdition.rasp = raspGroup;
        if (typeof onExtraModel === 'function') {
          onExtraModel('rasp', raspGroup);
        }
        return;
      } catch {
        // Fall through to full GLB fallback if WebP label unavailable
      }
    }

    const secondaryUrls = [
      FLAVOR_GLB_FILES.rasp,
      FLAVOR_GLB_FILES.green,
      FLAVOR_GLB_FILES.tropical,
      FLAVOR_GLB_FILES.lite,
    ];
    for (const url of secondaryUrls) {
      if (!EDITION_ORDER.some((k) => !modelsByEdition[k] && k !== 'classic')) break;
      try {
        const gltf = await gltfLoader.loadAsync(url);
        const beforeKeys = new Set(Object.keys(modelsByEdition));
        extractFromScene(gltf.scene, false);
        if (typeof onExtraModel === 'function') {
          for (const [k, group] of Object.entries(modelsByEdition)) {
            if (!beforeKeys.has(k)) onExtraModel(k, group);
          }
        }
        break;
      } catch {
        // Try next secondary pack
      }
    }
  };

  if (modelsByEdition.classic) {
    // Non-blocking background load for Rasp & Furious so Classic appears immediately!
    loadRemaining();
  } else {
    await loadRemaining();
  }

  return Object.keys(modelsByEdition).length > 0 ? modelsByEdition : null;
}

export async function loadNormalizedGLB(url) {
  const gltf = await gltfLoader.loadAsync(url);
  const model = gltf.scene;

  // If a user drops a multi-can flavor pack GLB, isolate the first flavor can
  const targetNode = model.children.length > 1 && detectEditionFromObject(model.children[0])
    ? model.children[0]
    : model;

  return normalizeSingleCanNode(targetNode, 3.74);
}

/**
 * Checks for a local downloaded 3D flavor can model (.glb) in ./assets/3dcan/.
 */
export async function probeDefaultGLB() {
  const candidates = [
    './assets/3dcan/green_maniac.glb',
    './assets/3dcan/tropical_punch.glb',
    './assets/3dcan/rasp_furious.glb',
    './assets/3dcan/Xtremely_light.glb',
  ];
  for (const url of candidates) {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (res.ok) return url;
    } catch {
      // Try next candidate
    }
  }
  return null;
}

/**
 * Computes exact Everest summit coordinates on screen relative to the hero canvas.
 * Peak in assets/everest-4k-fg.webp (2560x1440) was measured at x=51.76%, y=33.33%.
 */
export function computeEverestPeakScreenPos(canvasEl, imgEl, objPosX = 0.5, objPosY = 0.2) {
  const canvasRect = canvasEl.getBoundingClientRect();
  const imgRect = imgEl ? imgEl.getBoundingClientRect() : canvasRect;

  const boxW = imgRect.width || canvasRect.width || window.innerWidth;
  const boxH = imgRect.height || canvasRect.height || window.innerHeight;
  const imgRatio = 16 / 9;
  const boxRatio = boxW / Math.max(boxH, 1);

  let rw, rh, ox, oy;
  if (boxRatio > imgRatio) {
    rw = boxW;
    rh = boxW / imgRatio;
    ox = 0;
    oy = (boxH - rh) * objPosY;
  } else {
    rh = boxH;
    rw = boxH * imgRatio;
    ox = (boxW - rw) * objPosX;
    oy = 0;
  }

  return {
    x: imgRect.left - canvasRect.left + ox + 0.5176 * rw,
    y: imgRect.top - canvasRect.top + oy + 0.3333 * rh,
  };
}

/**
 * Hero 3D Everest Emergence Controller
 * Sandwiched at z-index: 3 between 1454737.jpg (z:1) and everest-bgremoved.png (z:4).
 */
export class HeroEverestCan {
  constructor(canvas, initialEdition = 'classic') {
    this.canvas = canvas;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gpu = getGPUProfile();
    this.gpu = gpu;

    this.currentEdition = initialEdition;
    this.renderer = createResilientWebGLRenderer(canvas, gpu);
    this.renderer.setPixelRatio(gpu.isSoftware ? Math.min(window.devicePixelRatio || 1, 1.25) : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;

    this.scene = new THREE.Scene();
    const { rimLight } = addAlpineStudioLights(this.scene, 'alpine', initialEdition, this.renderer);
    this.flavorRimLight = rimLight;
    this.targetRimColor = rimLight.color.clone();

    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    this.camera.position.set(0, 0.15, 11.2);

    this.post = createCanPostPipeline(this.renderer, this.scene, this.camera, gpu);

    this.pivot = new THREE.Group();
    // Instant procedural 3D can while Xtreme_classic.glb streams in over the network
    this.can = buildProceduralCan(initialEdition);
    this.pivot.add(this.can.group);
    this.activeModel = null;
    this.scene.add(this.pivot);

    this.scrollProgress = 0;
    this.smoothScroll = 0;
    this.introProgress = this.reducedMotion ? 1 : 0;
    this.introStart = null;
    this.introDuration = 1950;
    this.pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    this.spinPulse = 0;
    this.stuntJump = 0;
    this.stuntFlip = 0;
    this.crackAmount = 0;
    this.manualCrackBoost = 0;
    // Silky 0.85s Backface Spin-Reveal state (swaps wrap at 180° peak velocity)
    this.flavorAnim = {
      active: false,
      elapsed: 0,
      duration: 0.85,
      dir: 1,
      swapped: true,
      pendingKey: initialEdition,
      rotOffset: 0,
      liftOffset: 0,
      tiltOffset: 0,
    };
    this._nozzleVec = new THREE.Vector3();
    this.peakWorld = { x: 0, y: 0, scale: 0.82 };
    this.isVisible = true;
    this._rafId = 0;
    this.lastTime = performance.now();

    this.resize();
    this._bindEvents();
    this._loop = this._loop.bind(this);
    this._startLoop();
  }

  _startLoop() {
    if (this._rafId || !this.isVisible) return;
    this.lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._loop);
  }

  _stopLoop() {
    if (!this._rafId) return;
    cancelAnimationFrame(this._rafId);
    this._rafId = 0;
  }

  _bindEvents() {
    window.addEventListener('resize', () => this.resize(), { passive: true });
    const parent = this.canvas.parentElement;
    const fgImg = parent?.querySelector('.hero-fg-everest');
    if (fgImg && !fgImg.complete) {
      fgImg.addEventListener('load', () => this.resize(), { once: true });
    }
    if (parent && 'ResizeObserver' in window) {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(parent);
    }
    if (!this.reducedMotion) {
      window.addEventListener(
        'pointermove',
        (e) => {
          if (!this.isVisible) return;
          this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
          this.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
        },
        { passive: true }
      );
    }
  }

  setFlavorModels(modelsByEdition, editionKey = this.currentEdition) {
    if (!modelsByEdition || !Object.keys(modelsByEdition).length) return;
    if (this.can?.group) {
      this.pivot.remove(this.can.group);
      this.can = null;
    }
    if (this.activeModel) this.pivot.remove(this.activeModel);

    const packRoot = new THREE.Group();
    const entries = new Map();
    for (const [key, group] of Object.entries(modelsByEdition)) {
      const cloned = group.clone(true);
      cloned.visible = key === editionKey;
      packRoot.add(cloned);
      entries.set(key, cloned);
    }

    const fallbackModel = entries.get('classic') || entries.values().next().value;
    if (!entries.has(editionKey) && fallbackModel) {
      fallbackModel.visible = true;
    }

    packRoot.userData.entries = entries;
    packRoot.userData.applyEdition = (nextKey) => {
      const target = entries.get(nextKey) || fallbackModel;
      entries.forEach((m) => {
        m.visible = m === target;
      });
    };

    this.activeModel = packRoot;
    sharpenModelTextures(this.activeModel, this.renderer);
    this.pivot.add(this.activeModel);
  }

  addFlavorModel(key, group) {
    if (!group || !this.activeModel?.userData?.entries) return;
    const entries = this.activeModel.userData.entries;
    if (entries.has(key)) return;
    const cloned = group.clone(true);
    sharpenModelTextures(cloned, this.renderer);
    cloned.visible = key === this.currentEdition;
    this.activeModel.add(cloned);
    entries.set(key, cloned);
    if (key === this.currentEdition) {
      this.activeModel.userData.applyEdition?.(key);
    }
  }

  setCustomModel(glbGroup) {
    if (!glbGroup) return;
    if (this.can?.group) {
      this.pivot.remove(this.can.group);
      this.can = null;
    }
    if (this.activeModel) this.pivot.remove(this.activeModel);
    this.activeModel = glbGroup.clone(true);
    sharpenModelTextures(this.activeModel, this.renderer);
    this.pivot.add(this.activeModel);
    this.spinPulse += Math.PI * 2;
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const width = this.canvas.clientWidth || parent.clientWidth || window.innerWidth;
    const height = this.canvas.clientHeight || parent.clientHeight || window.innerHeight;
    const viewportW = parent.clientWidth || window.innerWidth;

    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();
    this.post?.resize(width, height, this.renderer.getPixelRatio());

    const fgImg = parent.querySelector('.hero-fg-everest');
    const peak = computeEverestPeakScreenPos(this.canvas, fgImg, 0.5, 0.2);
    const ndcX = (peak.x / width) * 2 - 1;
    const ndcY = -(peak.y / height) * 2 + 1;

    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const visibleHeight = 2 * Math.tan(vFovRad / 2) * this.camera.position.z;
    const visibleWidth = visibleHeight * this.camera.aspect;

    this.peakWorld.x = ndcX * (visibleWidth / 2);
    this.peakWorld.y = this.camera.position.y + ndcY * (visibleHeight / 2);
    this.peakWorld.scale = viewportW < 640 ? 0.68 : viewportW < 1024 ? 0.76 : 0.82;
  }

  setScrollProgress(p) {
    this.scrollProgress = Math.max(0, Math.min(1, p));
  }

  _applyEditionNow(key) {
    this.currentEdition = key;
    this.can?.setEdition?.(key);
    this.activeModel?.userData?.applyEdition?.(key);
  }

  setEdition(key, dir = 1) {
    if (this.reducedMotion || !this.isVisible) {
      this._applyEditionNow(key);
      this.rotY = 0;
      this.velocityY = 0;
      this.flavorAnim.active = false;
      this.flavorAnim.rotOffset = 0;
      this.flavorAnim.liftOffset = 0;
      this.flavorAnim.tiltOffset = 0;
      return;
    }

    // Smooth 0.85s 360° directional spin-reveal:
    // Left button (dir < 0) rotates from the left (+2π) -> front branding;
    // Right button (dir > 0) rotates from the right (-2π) -> front branding.
    this.flavorAnim.active = true;
    this.flavorAnim.elapsed = 0;
    this.flavorAnim.duration = 0.85;
    this.flavorAnim.dir = dir >= 0 ? -1 : 1;
    this.flavorAnim.swapped = false;
    this.flavorAnim.pendingKey = key;
  }

  triggerStunt(power = 1.25) {
    this.spinPulse += Math.PI * 3 * power;
    this.stuntJump = 0.65 * power;
    this.stuntFlip = Math.PI * 2 * (power > 1.1 ? 1 : 0.35);
    this.manualCrackBoost = 1;
  }

  getNozzleScreenPos() {
    this.pivot.updateMatrixWorld(true);
    this._nozzleVec.set(0, 1.88, 0).applyMatrix4(this.pivot.matrixWorld).project(this.camera);
    const parent = this.canvas.parentElement;
    const cRect = this.canvas.getBoundingClientRect();
    const pRect = parent ? parent.getBoundingClientRect() : cRect;
    const w = cRect.width || window.innerWidth;
    const h = cRect.height || window.innerHeight;
    return {
      x: cRect.left - pRect.left + (this._nozzleVec.x * 0.5 + 0.5) * w,
      y: cRect.top - pRect.top + (-this._nozzleVec.y * 0.5 + 0.5) * h,
    };
  }

  setVisible(visible) {
    this.isVisible = visible;
    if (visible) this._startLoop();
    else this._stopLoop();
  }

  _loop(now) {
    if (!this.isVisible) {
      this._rafId = 0;
      return;
    }
    this._rafId = requestAnimationFrame(this._loop);

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (this.introProgress < 1) {
      if (this.introStart === null) this.introStart = now;
      const t = Math.min(1, (now - this.introStart) / this.introDuration);
      this.introProgress = 1 - Math.pow(1 - t, 5);
    }

    // Frame-rate independent exponential damping for silky motion at 60Hz/120Hz/144Hz
    const dampScroll = this.reducedMotion ? 1 : 1 - Math.exp(-5.8 * dt);
    const dampPtr = 1 - Math.exp(-4.2 * dt);

    this.smoothScroll += (this.scrollProgress - this.smoothScroll) * dampScroll;
    this.pointer.sx += (this.pointer.x - this.pointer.sx) * dampPtr;
    this.pointer.sy += (this.pointer.y - this.pointer.sy) * dampPtr;
    this.spinPulse *= Math.exp(-4.2 * dt);
    this.stuntJump *= Math.exp(-5.0 * dt);
    this.stuntFlip *= Math.exp(-4.4 * dt);
    this.manualCrackBoost *= Math.exp(-1.1 * dt);

    // Smoothly lerp 3D rim light color into the active flavor palette
    if (this.flavorRimLight) {
      this.flavorRimLight.color.lerp(this.targetRimColor, 1 - Math.exp(-5.2 * dt));
    }

    // Advance 0.85s Backface Spin-Reveal choreography
    const fa = this.flavorAnim;
    if (fa.active) {
      fa.elapsed += dt;
      const u = Math.min(1, fa.elapsed / fa.duration);
      // Cubic ease-in-out: silky acceleration to peak velocity at 180°, velvety settle
      const eased = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      if (!fa.swapped && u >= 0.45) {
        fa.swapped = true;
        this._applyEditionNow(fa.pendingKey);
      }
      const arc = Math.sin(u * Math.PI);
      fa.rotOffset = eased * Math.PI * 2 * fa.dir;
      fa.liftOffset = arc * 0.22;
      fa.tiltOffset = arc * 0.08 * fa.dir;
      if (u >= 1) {
        fa.active = false;
        fa.rotOffset = 0;
        fa.liftOffset = 0;
        fa.tiltOffset = 0;
      }
    }

    const intro = this.introProgress;
    const sc = this.smoothScroll;

    const baseScale = this.peakWorld.scale * (0.94 + intro * 0.08 + sc * 0.14);
    this.pivot.scale.setScalar(baseScale);

    // Starts 100% hidden behind Mount Everest -> peeks ONLY the top rim/tip before scroll -> rises fully out on scroll!
    const startY = this.peakWorld.y - 2.35 * baseScale;
    const restY = this.peakWorld.y - 1.24 * baseScale;
    const scrollRise = sc * 1.98 * baseScale;
    const idleFloat = this.reducedMotion ? 0 : Math.sin(now * 0.00145) * 0.045;

    this.pivot.position.x = this.peakWorld.x + Math.sin(sc * Math.PI) * 0.35 + this.pointer.sx * 0.16;
    this.pivot.position.y = THREE.MathUtils.lerp(startY, restY, intro) + scrollRise + idleFloat + this.stuntJump + fa.liftOffset;
    this.pivot.position.z = sc * 0.72 + this.stuntJump * 0.45 + fa.liftOffset * 0.55;

    const introTwist = (1 - intro) * -Math.PI * 1.8;
    const scrollRotY = sc * Math.PI * 2.25;
    const idleYaw = this.reducedMotion ? 0 : Math.sin(now * 0.00075) * 0.18;

    this.pivot.rotation.y = introTwist + scrollRotY + idleYaw + this.pointer.sx * 0.28 + this.spinPulse + fa.rotOffset;
    this.pivot.rotation.x = 0.05 + sc * 0.22 + this.pointer.sy * 0.08 + this.stuntFlip * 0.35;
    this.pivot.rotation.z = -0.05 - Math.sin(sc * Math.PI) * 0.24 - this.pointer.sx * 0.05 + this.stuntFlip * 0.18 - fa.tiltOffset;

    this.post.render();
  }
}

/**
 * Interactive 360° Studio Turntable Can (Minimalist Black Feature Card)
 */
export class StudioTurntableCan {
  constructor(canvas, initialEdition = 'classic') {
    this.canvas = canvas;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gpu = getGPUProfile();
    this.gpu = gpu;

    this.currentEdition = initialEdition;
    this.renderer = createResilientWebGLRenderer(canvas, gpu);
    this.renderer.setPixelRatio(gpu.isSoftware ? Math.min(window.devicePixelRatio || 1, 1.25) : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;

    this.scene = new THREE.Scene();
    const { rimLight } = addAlpineStudioLights(this.scene, 'studio', initialEdition, this.renderer);
    this.accentLight = rimLight;
    this.targetRimColor = rimLight.color.clone();

    this.camera = new THREE.PerspectiveCamera(31, 1, 0.1, 40);
    this.camera.position.set(0, 0.15, 9.2);

    this.post = createCanPostPipeline(this.renderer, this.scene, this.camera, gpu);

    this.pivot = new THREE.Group();
    this.pivot.scale.setScalar(1.0);
    this.can = buildProceduralCan(initialEdition);
    this.pivot.add(this.can.group);
    this.activeModel = null;
    this.scene.add(this.pivot);

    this.isDragging = false;
    this.lastX = 0;
    this.velocityY = 0;
    this.stuntFlip = 0;
    this.stuntJump = 0;
    this.crackBoost = 0;
    this.flavorAnim = {
      active: false,
      elapsed: 0,
      duration: 0.85,
      dir: 1,
      swapped: true,
      pendingKey: initialEdition,
      rotOffset: 0,
      liftOffset: 0,
      tiltOffset: 0,
    };
    this._nozzleVec = new THREE.Vector3();
    this.rotY = 0;
    this.isVisible = false;
    this._rafId = 0;
    this.lastTime = performance.now();

    this.resize();
    this._bindEvents();
    this._loop = this._loop.bind(this);
  }

  precompile() {
    try {
      this.renderer.compile(this.scene, this.camera);
    } catch {
      // Ignore if context lost
    }
  }

  _startLoop() {
    if (this._rafId || !this.isVisible) return;
    this.lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._loop);
  }

  _stopLoop() {
    if (!this._rafId) return;
    cancelAnimationFrame(this._rafId);
    this._rafId = 0;
  }

  _bindEvents() {
    window.addEventListener('resize', () => this.resize(), { passive: true });
    if ('ResizeObserver' in window) {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(this.canvas);
    }
    const dragSurface = this.canvas.parentElement || this.canvas;

    dragSurface.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.lastX = e.clientX;
      try {
        dragSurface.setPointerCapture(e.pointerId);
      } catch {}
      dragSurface.style.cursor = 'grabbing';
    });

    dragSurface.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastX;
      this.lastX = e.clientX;
      this.velocityY = dx * 0.011;
      this.rotY += this.velocityY;
    });

    const endDrag = () => {
      this.isDragging = false;
      dragSurface.style.cursor = 'grab';
    };
    dragSurface.addEventListener('pointerup', endDrag);
    dragSurface.addEventListener('pointercancel', endDrag);
  }

  setFlavorModels(modelsByEdition, editionKey = this.currentEdition) {
    if (!modelsByEdition || !Object.keys(modelsByEdition).length) return;
    if (this.can?.group) {
      this.pivot.remove(this.can.group);
      this.can = null;
    }
    if (this.activeModel) this.pivot.remove(this.activeModel);

    const packRoot = new THREE.Group();
    const entries = new Map();
    for (const [key, group] of Object.entries(modelsByEdition)) {
      const cloned = group.clone(true);
      cloned.visible = key === editionKey;
      packRoot.add(cloned);
      entries.set(key, cloned);
    }

    const fallbackModel = entries.get('classic') || entries.values().next().value;
    if (!entries.has(editionKey) && fallbackModel) {
      fallbackModel.visible = true;
    }

    packRoot.userData.entries = entries;
    packRoot.userData.applyEdition = (nextKey) => {
      const target = entries.get(nextKey) || fallbackModel;
      entries.forEach((m) => {
        m.visible = m === target;
      });
    };

    this.activeModel = packRoot;
    sharpenModelTextures(this.activeModel, this.renderer);
    this.pivot.add(this.activeModel);
    this.precompile();
  }

  addFlavorModel(key, group) {
    if (!group || !this.activeModel?.userData?.entries) return;
    const entries = this.activeModel.userData.entries;
    if (entries.has(key)) return;
    const cloned = group.clone(true);
    sharpenModelTextures(cloned, this.renderer);
    cloned.visible = key === this.currentEdition;
    this.activeModel.add(cloned);
    entries.set(key, cloned);
    if (key === this.currentEdition) {
      this.activeModel.userData.applyEdition?.(key);
    }
    this.precompile();
  }

  setCustomModel(glbGroup) {
    if (!glbGroup) return;
    if (this.can?.group) {
      this.pivot.remove(this.can.group);
      this.can = null;
    }
    if (this.activeModel) this.pivot.remove(this.activeModel);
    this.activeModel = glbGroup.clone(true);
    sharpenModelTextures(this.activeModel, this.renderer);
    this.pivot.add(this.activeModel);
    this.velocityY = 0.18;
    this.precompile();
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const width = this.canvas.clientWidth || Math.min(parent.clientWidth || 720, 560);
    const height = this.canvas.clientHeight || Math.min(parent.clientHeight || 520, 660);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();
    this.post?.resize(width, height, this.renderer.getPixelRatio());
  }

  _applyEditionNow(key) {
    this.currentEdition = key;
    this.can?.setEdition?.(key);
    this.activeModel?.userData?.applyEdition?.(key);
  }

  setEdition(key, dir = 1) {
    if (this.reducedMotion || !this.isVisible) {
      this._applyEditionNow(key);
      this.rotY = 0;
      this.velocityY = 0;
      this.flavorAnim.active = false;
      this.flavorAnim.rotOffset = 0;
      this.flavorAnim.liftOffset = 0;
      this.flavorAnim.tiltOffset = 0;
      return;
    }

    // Smooth 0.85s 360° directional spin-reveal:
    // Left button (dir < 0) rotates from the left (+2π) -> front branding;
    // Right button (dir > 0) rotates from the right (-2π) -> front branding.
    this.flavorAnim.active = true;
    this.flavorAnim.elapsed = 0;
    this.flavorAnim.duration = 0.85;
    this.flavorAnim.dir = dir >= 0 ? -1 : 1;
    this.flavorAnim.swapped = false;
    this.flavorAnim.pendingKey = key;
  }

  triggerStunt(power = 1.0) {
    this.velocityY = 0.42 * power;
    this.stuntFlip = Math.PI * 2;
    this.stuntJump = 0.48 * power;
    this.crackBoost = 1;
  }

  getNozzleScreenPos() {
    this.pivot.updateMatrixWorld(true);
    this._nozzleVec.set(0, 1.88, 0).applyMatrix4(this.pivot.matrixWorld).project(this.camera);
    const parent = this.canvas.parentElement;
    const cRect = this.canvas.getBoundingClientRect();
    const pRect = parent ? parent.getBoundingClientRect() : cRect;
    const w = cRect.width || window.innerWidth;
    const h = cRect.height || window.innerHeight;
    return {
      x: cRect.left - pRect.left + (this._nozzleVec.x * 0.5 + 0.5) * w,
      y: cRect.top - pRect.top + (-this._nozzleVec.y * 0.5 + 0.5) * h,
    };
  }

  setVisible(visible) {
    this.isVisible = visible;
    if (visible) this._startLoop();
    else this._stopLoop();
  }

  _loop(now) {
    if (!this.isVisible) {
      this._rafId = 0;
      return;
    }
    this._rafId = requestAnimationFrame(this._loop);

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (!this.isDragging) {
      this.rotY += this.velocityY;
      this.velocityY *= Math.exp(-4.5 * dt);
    }

    this.stuntFlip *= Math.exp(-4.2 * dt);
    this.stuntJump *= Math.exp(-4.8 * dt);
    this.crackBoost *= Math.exp(-0.85 * dt);
    this.activeModel?.userData?.setCrackAmount?.(this.crackBoost);

    if (this.accentLight) {
      this.accentLight.color.lerp(this.targetRimColor, 1 - Math.exp(-5.2 * dt));
    }

    const fa = this.flavorAnim;
    if (fa.active) {
      fa.elapsed += dt;
      const u = Math.min(1, fa.elapsed / fa.duration);
      const eased = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      if (!fa.swapped && u >= 0.45) {
        fa.swapped = true;
        this.rotY = 0;
        this.velocityY = 0;
        this._applyEditionNow(fa.pendingKey);
      }
      const arc = Math.sin(u * Math.PI);
      fa.rotOffset = eased * Math.PI * 2 * fa.dir;
      fa.liftOffset = arc * 0.24;
      fa.tiltOffset = arc * 0.08 * fa.dir;
      if (u >= 1) {
        fa.active = false;
        fa.rotOffset = 0;
        fa.liftOffset = 0;
        fa.tiltOffset = 0;
      }
    }

    const idleSway = (this.reducedMotion || this.isDragging || fa.active) ? 0 : Math.sin(now * 0.0011) * 0.08;
    this.pivot.rotation.y = this.rotY + idleSway + fa.rotOffset;
    this.pivot.rotation.x = 0.06 + this.stuntFlip * 0.45;
    this.pivot.rotation.z = -0.05 + this.stuntFlip * 0.22 - fa.tiltOffset;
    this.pivot.position.y = 0.12 + (this.reducedMotion ? 0 : Math.sin(now * 0.0014) * 0.06) + this.stuntJump * 0.7 + fa.liftOffset;

    this.post.render();
  }
}

/**
 * ============================================================================
 * 60FPS 2D CANVAS 3D-PROJECTED CYLINDER FALLBACK
 * Activates automatically if a visitor's browser has WebGL completely disabled
 * (e.g. Brave Linux GPU blocklist, Hardware Acceleration off, or Strict Shields).
 * Extracts the design team's actual baked flavor PNG labels directly from the
 * .glb binary (zero WebGL required!) so every browser shows the real new cans.
 * ============================================================================
 */
const baked2DLabelCache = new Map();
let _baked2DLabelsPromise = null;

function matchImageNameToEdition(name = '') {
  for (const rule of FLAVOR_MATERIAL_RULES) {
    if (rule.test.test(name)) return rule.key;
  }
  return null;
}

export function loadBaked2DLabelsFromGLB() {
  if (_baked2DLabelsPromise) return _baked2DLabelsPromise;
  _baked2DLabelsPromise = (async () => {
    const candidates = [
      './assets/3dcan/green_maniac.glb',
      './assets/3dcan/tropical_punch.glb',
      './assets/3dcan/rasp_furious.glb',
      './assets/3dcan/Xtremely_light.glb',
    ];
    let buffer = null;
    for (const url of candidates) {
      try {
        const res = await fetch(url);
        if (res.ok) {
          buffer = await res.arrayBuffer();
          break;
        }
      } catch {
        // Try next candidate
      }
    }
    if (!buffer || buffer.byteLength < 20) return baked2DLabelCache;

    const view = new DataView(buffer);
    const jsonLen = view.getUint32(12, true);
    const jsonText = new TextDecoder('utf-8').decode(new Uint8Array(buffer, 20, jsonLen));
    const gltf = JSON.parse(jsonText);

    const binHeaderOffset = 20 + jsonLen;
    if (binHeaderOffset + 8 > buffer.byteLength) return baked2DLabelCache;
    const binStart = binHeaderOffset + 8;
    const bvs = gltf.bufferViews || [];

    const tasks = (gltf.images || []).map(async (img) => {
      const key = matchImageNameToEdition(img.name || '');
      if (!key || baked2DLabelCache.has(key) || img.bufferView == null) return;
      const bv = bvs[img.bufferView];
      if (!bv) return;
      const byteOffset = binStart + (bv.byteOffset || 0);
      const bytes = new Uint8Array(buffer, byteOffset, bv.byteLength);
      const blob = new Blob([bytes], { type: img.mimeType || 'image/png' });
      const blobUrl = URL.createObjectURL(blob);
      try {
        const el = await new Promise((resolve, reject) => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = reject;
          im.src = blobUrl;
        });
        const targetW = 1024;
        const targetH = Math.max(256, Math.round((el.naturalHeight / Math.max(el.naturalWidth, 1)) * targetW));
        const c = document.createElement('canvas');
        c.width = targetW;
        c.height = targetH;
        c.getContext('2d').drawImage(el, 0, 0, targetW, targetH);
        baked2DLabelCache.set(key, c);
      } finally {
        URL.revokeObjectURL(blobUrl);
      }
    });

    await Promise.all(tasks);

    // Also extract the baked Classic label from Xtreme_classic.glb if present
    if (!baked2DLabelCache.has('classic')) {
      try {
        const cres = await fetch('./assets/3dcan/Xtreme_classic.glb');
        if (cres.ok) {
          const cbuf = await cres.arrayBuffer();
          const cview = new DataView(cbuf);
          const cjlen = cview.getUint32(12, true);
          const cgltf = JSON.parse(new TextDecoder('utf-8').decode(new Uint8Array(cbuf, 20, cjlen)));
          const cbinStart = 20 + cjlen + 8;
          const cbvs = cgltf.bufferViews || [];
          const cimg = (cgltf.images || []).find((im) => /classic|whatsapp/i.test(im.name || ''));
          if (cimg && cimg.bufferView != null && cbvs[cimg.bufferView]) {
            const bv = cbvs[cimg.bufferView];
            const blob = new Blob([new Uint8Array(cbuf, cbinStart + (bv.byteOffset || 0), bv.byteLength)], {
              type: cimg.mimeType || 'image/jpeg',
            });
            const blobUrl = URL.createObjectURL(blob);
            try {
              const el = await new Promise((resolve, reject) => {
                const im = new Image();
                im.onload = () => resolve(im);
                im.onerror = reject;
                im.src = blobUrl;
              });
              const targetW = 1024;
              const targetH = Math.max(256, Math.round((el.naturalHeight / Math.max(el.naturalWidth, 1)) * targetW));
              const c = document.createElement('canvas');
              c.width = targetW;
              c.height = targetH;
              c.getContext('2d').drawImage(el, 0, 0, targetW, targetH);
              baked2DLabelCache.set('classic', c);
            } finally {
              URL.revokeObjectURL(blobUrl);
            }
          }
        }
      } catch {
        // Ignore if Xtreme_classic.glb unavailable
      }
    }

    return baked2DLabelCache;
  })().catch((err) => {
    console.warn('Could not extract 2D fallback labels from GLB:', err);
    return baked2DLabelCache;
  });
  return _baked2DLabelsPromise;
}

function draw3DCan2D(ctx, cx, cy, canW, canH, rotY, tiltZ, editionKey) {
  const labelCanvas =
    baked2DLabelCache.get(editionKey) ||
    baked2DLabelCache.get('green') ||
    baked2DLabelCache.get('lite') ||
    baked2DLabelCache.values().next().value;
  if (!labelCanvas) return;
  const texW = labelCanvas.width;
  const texH = labelCanvas.height;

  const halfW = canW * 0.5;
  const bodyH = canH * 0.805;
  const shoulderH = canH * 0.09;
  const heelH = canH * 0.065;
  const topY = -bodyH * 0.5;
  const botY = bodyH * 0.5;
  const rimW = halfW * 0.88;
  const rimRy = Math.max(4, canW * 0.095);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltZ);

  // Soft contact shadow behind cylinder (fast radial fill — zero CPU shadowBlur!)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.beginPath();
  ctx.roundRect(-halfW + canW * 0.04, topY + canW * 0.06, canW, bodyH, canW * 0.05);
  ctx.fill();

  // 1. Bottom tapered aluminum heel
  const heelGrad = ctx.createLinearGradient(-halfW, 0, halfW, 0);
  heelGrad.addColorStop(0.0, '#4f5760');
  heelGrad.addColorStop(0.22, '#e8edf2');
  heelGrad.addColorStop(0.5, '#9ea8b3');
  heelGrad.addColorStop(0.78, '#d2dce6');
  heelGrad.addColorStop(1.0, '#3a4149');
  ctx.fillStyle = heelGrad;
  ctx.beginPath();
  ctx.moveTo(-halfW, botY - 1);
  ctx.lineTo(-halfW * 0.84, botY + heelH);
  ctx.quadraticCurveTo(0, botY + heelH + rimRy * 0.75, halfW * 0.84, botY + heelH);
  ctx.lineTo(halfW, botY - 1);
  ctx.closePath();
  ctx.fill();

  // 2. Cylindrical body rendered in perspective vertical slices (36 slices = crisp & 2.5x faster!)
  const slices = Math.max(28, Math.min(44, Math.round(canW * 0.22)));
  const normAngle = (((rotY % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-halfW, topY);
  ctx.quadraticCurveTo(0, topY + rimRy * 0.52, halfW, topY);
  ctx.lineTo(halfW, botY);
  ctx.quadraticCurveTo(0, botY + rimRy * 0.55, -halfW, botY);
  ctx.closePath();
  ctx.clip();

  for (let i = 0; i < slices; i++) {
    const a0 = -Math.PI * 0.5 + (i / slices) * Math.PI;
    const a1 = -Math.PI * 0.5 + ((i + 1) / slices) * Math.PI;
    const x0 = Math.sin(a0) * halfW;
    const x1 = Math.sin(a1) * halfW;
    const sliceW = Math.max(1.2, x1 - x0 + 0.6);

    // Map front-facing [-PI/2 .. +PI/2] onto center of 2048px label (u=0.5 is front XTREME)
    const uMid = (0.5 + (a0 + a1) * 0.5 / (Math.PI * 2) - normAngle + 4) % 1;
    const sx = Math.floor(uMid * texW) % texW;
    const sw = Math.max(2, Math.ceil((texW * 0.5) / slices));
    const safeSw = Math.min(sw, texW - sx);

    const curveDrop = Math.cos((a0 + a1) * 0.5) * rimRy * 0.28;
    ctx.drawImage(labelCanvas, sx, 0, safeSw, texH, x0, topY + curveDrop - 2, sliceW, bodyH + 4);
  }

  // Metallic cylindrical shading overlay (sunlit left key + glacial right rim)
  const shadeGrad = ctx.createLinearGradient(-halfW, 0, halfW, 0);
  shadeGrad.addColorStop(0.0, 'rgba(6, 12, 18, 0.52)');
  shadeGrad.addColorStop(0.14, 'rgba(255, 246, 224, 0.22)');
  shadeGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.34)');
  shadeGrad.addColorStop(0.42, 'rgba(255, 255, 255, 0.04)');
  shadeGrad.addColorStop(0.68, 'rgba(8, 16, 24, 0.16)');
  shadeGrad.addColorStop(0.86, 'rgba(136, 212, 242, 0.28)');
  shadeGrad.addColorStop(1.0, 'rgba(6, 12, 18, 0.58)');
  ctx.fillStyle = shadeGrad;
  ctx.fillRect(-halfW, topY - 4, canW, bodyH + rimRy + 8);
  ctx.restore();

  // 3. Tapered brushed aluminum shoulder
  const shGrad = ctx.createLinearGradient(-halfW, 0, halfW, 0);
  shGrad.addColorStop(0.0, '#5a636e');
  shGrad.addColorStop(0.2, '#f5f8fa');
  shGrad.addColorStop(0.38, '#bcc6d0');
  shGrad.addColorStop(0.66, '#7a8490');
  shGrad.addColorStop(0.86, '#dceaf2');
  shGrad.addColorStop(1.0, '#464f59');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.moveTo(-halfW, topY + 1);
  ctx.lineTo(-rimW, topY - shoulderH);
  ctx.quadraticCurveTo(0, topY - shoulderH + rimRy * 0.85, rimW, topY - shoulderH);
  ctx.lineTo(halfW, topY + 1);
  ctx.quadraticCurveTo(0, topY + rimRy * 0.52, -halfW, topY + 1);
  ctx.closePath();
  ctx.fill();

  // 4. Rolled chrome top rim & recessed lid
  const lidY = topY - shoulderH;
  ctx.fillStyle = '#cfd7df';
  ctx.beginPath();
  ctx.ellipse(0, lidY, rimW, rimRy, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.5, canW * 0.014);
  ctx.beginPath();
  ctx.ellipse(0, lidY, rimW * 0.98, rimRy * 0.96, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#8b95a0';
  ctx.beginPath();
  ctx.ellipse(0, lidY + 1, rimW * 0.84, rimRy * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();

  // Brushed metallic aluminum pull-tab on lid
  ctx.fillStyle = '#d4dce4';
  ctx.beginPath();
  ctx.ellipse(Math.sin(rotY) * rimW * 0.16, lidY + 1, rimW * 0.24, rimRy * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function replaceCanvasFor2D(oldCanvas) {
  const fresh = oldCanvas.cloneNode(false);
  oldCanvas.parentNode?.replaceChild(fresh, oldCanvas);
  return fresh;
}

class HeroCan2DFallback {
  constructor(canvas, initialEdition = 'classic') {
    this.canvas = replaceCanvasFor2D(canvas);
    this.ctx = this.canvas.getContext('2d');
    this.isFallback2D = true;
    loadBaked2DLabelsFromGLB();
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.currentEdition = initialEdition;
    this.scrollProgress = 0;
    this.smoothScroll = 0;
    this.introProgress = this.reducedMotion ? 1 : 0;
    this.introStart = null;
    this.introDuration = 2350;
    this.pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    this.spinPulse = 0;
    this.stuntJump = 0;
    this.stuntTilt = 0;
    this.manualCrackBoost = 0;
    this.flavorAnim = {
      active: false,
      elapsed: 0,
      duration: 0.85,
      dir: 1,
      swapped: true,
      pendingKey: initialEdition,
      rotOffset: 0,
      liftOffset: 0,
      tiltOffset: 0,
    };
    this.nozzlePos = { x: window.innerWidth * 0.536, y: window.innerHeight * 0.25 };
    this.peak = { x: window.innerWidth * 0.536, y: window.innerHeight * 0.44 };
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.isVisible = true;
    this.lastTime = performance.now();

    this.resize();
    window.addEventListener('resize', () => this.resize(), { passive: true });
    if ('ResizeObserver' in window) {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(this.canvas);
    }
    const fgImg = this.canvas.parentElement?.querySelector('.hero-fg-everest');
    if (fgImg && !fgImg.complete) fgImg.addEventListener('load', () => this.resize(), { once: true });
    if (!this.reducedMotion) {
      window.addEventListener(
        'pointermove',
        (e) => {
          if (!this.isVisible) return;
          this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
          this.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
        },
        { passive: true }
      );
    }

    this._rafId = 0;
    this._loop = this._loop.bind(this);
    this._startLoop();
  }

  _startLoop() {
    if (this._rafId || !this.isVisible) return;
    this.lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._loop);
  }

  _stopLoop() {
    if (!this._rafId) return;
    cancelAnimationFrame(this._rafId);
    this._rafId = 0;
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    // Match the canvas's actual CSS box 1:1 (prevents horizontal squishing!)
    this.width = this.canvas.clientWidth || parent.clientWidth || window.innerWidth;
    this.height = this.canvas.clientHeight || parent.clientHeight || window.innerHeight;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const fgImg = parent.querySelector('.hero-fg-everest');
    this.peak = computeEverestPeakScreenPos(this.canvas, fgImg, 0.5, 0.2);
  }

  setScrollProgress(p) {
    this.scrollProgress = Math.max(0, Math.min(1, p));
  }

  setEdition(key, dir = 1) {
    if (this.reducedMotion || !this.isVisible) {
      this.currentEdition = key;
      this.rotY = 0;
      this.velocityY = 0;
      this.flavorAnim.active = false;
      this.flavorAnim.rotOffset = 0;
      this.flavorAnim.liftOffset = 0;
      this.flavorAnim.tiltOffset = 0;
      return;
    }
    this.flavorAnim.active = true;
    this.flavorAnim.elapsed = 0;
    this.flavorAnim.duration = 0.85;
    this.flavorAnim.dir = dir >= 0 ? -1 : 1;
    this.flavorAnim.swapped = false;
    this.flavorAnim.pendingKey = key;
  }

  triggerStunt(power = 1.25) {
    this.spinPulse += Math.PI * 3 * power;
    this.stuntJump = 64 * power;
    this.stuntTilt = 0.42 * power;
    this.manualCrackBoost = 1;
  }

  getNozzleScreenPos() {
    return this.nozzlePos;
  }

  setFlavorModels() {}
  addFlavorModel() {}
  setCustomModel() {}

  setVisible(visible) {
    this.isVisible = visible;
    if (visible) this._startLoop();
    else this._stopLoop();
  }

  _loop(now) {
    if (!this.isVisible) {
      this._rafId = 0;
      return;
    }
    this._rafId = requestAnimationFrame(this._loop);

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (this.introProgress < 1) {
      if (this.introStart === null) this.introStart = now;
      const t = Math.min(1, (now - this.introStart) / this.introDuration);
      this.introProgress = 1 - Math.pow(1 - t, 5);
    }

    const dampScroll = this.reducedMotion ? 1 : 1 - Math.exp(-5.8 * dt);
    const dampPtr = 1 - Math.exp(-4.2 * dt);
    this.smoothScroll += (this.scrollProgress - this.smoothScroll) * dampScroll;
    this.pointer.sx += (this.pointer.x - this.pointer.sx) * dampPtr;
    this.pointer.sy += (this.pointer.y - this.pointer.sy) * dampPtr;
    this.spinPulse *= Math.exp(-4.2 * dt);
    this.stuntJump *= Math.exp(-5.0 * dt);
    this.stuntTilt *= Math.exp(-4.4 * dt);
    this.manualCrackBoost *= Math.exp(-1.1 * dt);

    const fa = this.flavorAnim;
    if (fa.active) {
      fa.elapsed += dt;
      const u = Math.min(1, fa.elapsed / fa.duration);
      const eased = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      if (!fa.swapped && u >= 0.45) {
        fa.swapped = true;
        this.currentEdition = fa.pendingKey;
      }
      const arc = Math.sin(u * Math.PI);
      fa.rotOffset = eased * Math.PI * 2 * fa.dir;
      fa.liftOffset = arc * 26;
      fa.tiltOffset = arc * 0.08 * fa.dir;
      if (u >= 1) {
        fa.active = false;
        fa.rotOffset = 0;
        fa.liftOffset = 0;
        fa.tiltOffset = 0;
      }
    }

    const intro = this.introProgress;
    const sc = this.smoothScroll;

    const pressureZone = !this.reducedMotion && sc > 0.2 && sc < 0.44
      ? Math.sin(((sc - 0.2) / 0.24) * Math.PI)
      : 0;
    const vibX = pressureZone * Math.sin(now * 0.065) * 6;
    const vibY = pressureZone * Math.cos(now * 0.082) * 4;

    const baseH = Math.min(this.height * 0.48, this.width * 0.82, 460);
    const scale = 0.94 + intro * 0.08 + sc * 0.14;
    const canH = baseH * scale;
    const canW = canH * 0.52;

    // Before scrolling: tucked behind Everest with ONLY the metallic top rim/tip peeking out; rises fully on scroll!
    const startY = this.peak.y + canH * 0.68;
    const restY = this.peak.y + canH * 0.28;
    const scrollRise = sc * canH * 0.56;
    const idleFloat = this.reducedMotion ? 0 : Math.sin(now * 0.00145) * 5;

    const cx = this.peak.x + Math.sin(sc * Math.PI) * 28 + this.pointer.sx * 18 + vibX;
    const cy = startY + (restY - startY) * intro - scrollRise + idleFloat - this.stuntJump - fa.liftOffset + vibY;

    const rotY = (1 - intro) * -Math.PI * 1.8 + sc * Math.PI * 2.25 + (this.reducedMotion ? 0 : Math.sin(now * 0.00075) * 0.18) + this.pointer.sx * 0.28 + this.spinPulse + fa.rotOffset;
    const tiltZ = 0.04 + Math.sin(sc * Math.PI) * 0.22 + this.pointer.sx * 0.04 + this.stuntTilt + fa.tiltOffset;

    // Track exact top-lip pixel coordinates for the liquid blast engine
    const topOffset = canH * 0.49;
    this.nozzlePos = {
      x: cx + Math.sin(tiltZ) * topOffset,
      y: cy - Math.cos(tiltZ) * topOffset,
    };

    this.ctx.clearRect(0, 0, this.width, this.height);
    draw3DCan2D(this.ctx, cx, cy, canW, canH, rotY, tiltZ, this.currentEdition);
  }
}

class StudioCan2DFallback {
  constructor(canvas, initialEdition = 'classic') {
    this.canvas = replaceCanvasFor2D(canvas);
    this.ctx = this.canvas.getContext('2d');
    this.isFallback2D = true;
    loadBaked2DLabelsFromGLB();
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.currentEdition = initialEdition;
    this.isDragging = false;
    this.lastX = 0;
    this.velocityY = 0;
    this.stuntJump = 0;
    this.flavorAnim = {
      active: false,
      elapsed: 0,
      duration: 0.85,
      dir: 1,
      swapped: true,
      pendingKey: initialEdition,
      rotOffset: 0,
      liftOffset: 0,
      tiltOffset: 0,
    };
    this.nozzlePos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.24 };
    this.rotY = -0.2;
    this.width = 720;
    this.height = 520;
    this.isVisible = false;
    this._rafId = 0;
    this.lastTime = performance.now();

    this.resize();
    window.addEventListener('resize', () => this.resize(), { passive: true });
    if ('ResizeObserver' in window) {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(this.canvas);
    }
    const dragSurface = this.canvas.parentElement || this.canvas;
    dragSurface.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.lastX = e.clientX;
      try {
        dragSurface.setPointerCapture(e.pointerId);
      } catch {}
      dragSurface.style.cursor = 'grabbing';
    });
    dragSurface.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastX;
      this.lastX = e.clientX;
      this.velocityY = dx * 0.011;
      this.rotY += this.velocityY;
    });
    const endDrag = () => {
      this.isDragging = false;
      dragSurface.style.cursor = 'grab';
    };
    dragSurface.addEventListener('pointerup', endDrag);
    dragSurface.addEventListener('pointercancel', endDrag);

    this._loop = this._loop.bind(this);
  }

  _startLoop() {
    if (this._rafId || !this.isVisible) return;
    this.lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._loop);
  }

  _stopLoop() {
    if (!this._rafId) return;
    cancelAnimationFrame(this._rafId);
    this._rafId = 0;
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    // Match the canvas's actual CSS box 1:1 (prevents horizontal squishing!)
    this.width = this.canvas.clientWidth || Math.min(parent.clientWidth || 600, 600);
    this.height = this.canvas.clientHeight || Math.min(parent.clientHeight || 680, 760);
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setEdition(key, dir = 1) {
    if (this.reducedMotion || !this.isVisible) {
      this.currentEdition = key;
      this.rotY = 0;
      this.velocityY = 0;
      this.flavorAnim.active = false;
      this.flavorAnim.rotOffset = 0;
      this.flavorAnim.liftOffset = 0;
      this.flavorAnim.tiltOffset = 0;
      return;
    }
    this.flavorAnim.active = true;
    this.flavorAnim.elapsed = 0;
    this.flavorAnim.duration = 0.85;
    this.flavorAnim.dir = dir >= 0 ? -1 : 1;
    this.flavorAnim.swapped = false;
    this.flavorAnim.pendingKey = key;
  }

  triggerStunt(power = 1.0) {
    this.velocityY = 0.48 * power;
    this.stuntJump = 46 * power;
  }

  getNozzleScreenPos() {
    const parent = this.canvas.parentElement;
    const cRect = this.canvas.getBoundingClientRect();
    const pRect = parent ? parent.getBoundingClientRect() : cRect;
    return {
      x: cRect.left - pRect.left + this.nozzlePos.x,
      y: cRect.top - pRect.top + this.nozzlePos.y,
    };
  }

  setFlavorModels() {}
  addFlavorModel() {}
  setCustomModel() {}

  setVisible(visible) {
    this.isVisible = visible;
    if (visible) this._startLoop();
    else this._stopLoop();
  }

  _loop(now) {
    if (!this.isVisible) {
      this._rafId = 0;
      return;
    }
    this._rafId = requestAnimationFrame(this._loop);

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (!this.isDragging) {
      this.rotY += this.velocityY;
      this.velocityY *= Math.exp(-4.5 * dt);
    }

    this.stuntJump *= Math.exp(-5.0 * dt);

    const fa = this.flavorAnim;
    if (fa.active) {
      fa.elapsed += dt;
      const u = Math.min(1, fa.elapsed / fa.duration);
      const eased = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      if (!fa.swapped && u >= 0.45) {
        fa.swapped = true;
        this.currentEdition = fa.pendingKey;
      }
      const arc = Math.sin(u * Math.PI);
      fa.rotOffset = eased * Math.PI * 2 * fa.dir;
      fa.liftOffset = arc * 28;
      fa.tiltOffset = arc * 0.08 * fa.dir;
      if (u >= 1) {
        fa.active = false;
        fa.rotOffset = 0;
        fa.liftOffset = 0;
        fa.tiltOffset = 0;
      }
    }

    const canH = Math.min(this.height * 0.72, this.width * 0.84, 520);
    const canW = canH * 0.52;
    const floatY = (this.reducedMotion ? 0 : Math.sin(now * 0.0013) * 6) - this.stuntJump - fa.liftOffset;
    const cx = this.width * 0.5;
    const cy = this.height * 0.5 + floatY;
    this.nozzlePos = { x: cx, y: cy - canH * 0.48 };

    this.ctx.clearRect(0, 0, this.width, this.height);
    draw3DCan2D(this.ctx, cx, cy, canW, canH, this.rotY + fa.rotOffset, 0.035 + fa.tiltOffset, this.currentEdition);
  }
}

/**
 * Hardened factories: use real Three.js WebGL when supported, and automatically
 * fall back to the 60fps 2D cylindrical renderer if WebGL is blocked/disabled.
 */
export function createHeroCan(canvas, initialEdition = 'classic') {
  if (isWebGLAvailable()) {
    try {
      return new HeroEverestCan(canvas, initialEdition);
    } catch (err) {
      console.warn('WebGL hero fallback triggered:', err);
    }
  }
  return new HeroCan2DFallback(canvas, initialEdition);
}

export function createStudioCan(canvas, initialEdition = 'classic') {
  if (isWebGLAvailable()) {
    try {
      return new StudioTurntableCan(canvas, initialEdition);
    } catch (err) {
      console.warn('WebGL studio fallback triggered:', err);
    }
  }
  return new StudioCan2DFallback(canvas, initialEdition);
}
