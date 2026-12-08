/**
 * Adaptive Performance Tier Detector (web.dev Adaptive Loading pattern)
 * Sets `document.documentElement.dataset.perf = "low" | "high"` early so CSS & JS
 * can degrade gracefully on low-end phones, budget laptops, Save-Data, and software GPUs.
 */

let _cachedTier = null;

function detectSoftwareWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
      if (/swiftshader|llvmpipe|software|microsoft basic render|mesa offscreen/i.test(renderer)) {
        return true;
      }
    }
    return false;
  } catch {
    return true;
  }
}

export function getPerfTier() {
  if (_cachedTier) return _cachedTier;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isCoarsePointer =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(pointer: coarse)').matches;

  const conn = typeof navigator !== 'undefined' ? navigator.connection || navigator.mozConnection || navigator.webkitConnection : null;
  const saveData = Boolean(conn && conn.saveData);
  const effectiveType = conn && conn.effectiveType ? String(conn.effectiveType) : '';
  const isSlowNetwork = ['slow-2g', '2g', '3g'].includes(effectiveType);

  const deviceMemory = typeof navigator !== 'undefined' && typeof navigator.deviceMemory === 'number'
    ? navigator.deviceMemory
    : null;
  const hardwareConcurrency = typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number'
    ? navigator.hardwareConcurrency
    : null;

  const isSoftwareGPU = typeof document !== 'undefined' ? detectSoftwareWebGL() : false;

  // Low-end device criteria: Save-Data, 2G/3G, <=2GB RAM, <=2 CPU cores, reduced motion, or software WebGL
  const isLowEnd =
    prefersReducedMotion ||
    saveData ||
    isSlowNetwork ||
    isSoftwareGPU ||
    (deviceMemory !== null && deviceMemory <= 2) ||
    (hardwareConcurrency !== null && hardwareConcurrency <= 2);

  // Mid-tier constrained check (e.g. 4GB RAM / 4-core devices): disable dual-video portal hover, keep smooth playback
  const isMidConstrained =
    isLowEnd ||
    (deviceMemory !== null && deviceMemory <= 4) ||
    (hardwareConcurrency !== null && hardwareConcurrency <= 4);

  // Ultra-constrained (skip video autoplay completely, poster-only facade)
  const isUltraConstrained =
    prefersReducedMotion ||
    saveData ||
    isSlowNetwork;

  _cachedTier = {
    tier: isLowEnd ? 'low' : 'high',
    isLowEnd,
    isMidConstrained,
    isUltraConstrained,
    isCoarsePointer,
    prefersReducedMotion,
    saveData,
    isSlowNetwork,
    isSoftwareGPU,
    deviceMemory,
    hardwareConcurrency,
  };

  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.perf = _cachedTier.tier;
    if (isUltraConstrained) {
      document.documentElement.dataset.perfSave = 'true';
    }
  }

  return _cachedTier;
}

// Run immediately on module import so CSS html[data-perf="low"] applies ASAP
getPerfTier();
