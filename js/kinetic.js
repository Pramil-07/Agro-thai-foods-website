/**
 * Kinetic Portal-Lens & Polarity-Inverting Editorial Hero Engine
 * Upgrades enabled: 1 (Can Card), 2 (Mixed-Weight + Velocity Skew),
 * 3 (Daylight Vignette & Film Grade), 5 (5% Flavor-Accent Voltage), 6 (Impulse CTA + Specs)
 */

import { getPerfTier } from "./perfTier.js";

const perfTier = getPerfTier();
const prefersReducedMotion = perfTier.prefersReducedMotion;
const isCoarsePointer = perfTier.isCoarsePointer;
const isLowEnd = perfTier.isLowEnd;
const isUltraConstrained = perfTier.isUltraConstrained;
const usePortal = !prefersReducedMotion && !isCoarsePointer && !isLowEnd;

function buildOrganicBlobPath(cx, cy, radius, timeSec, points = 8) {
  const coords = [];
  for (let i = 0; i < points; i++) {
    const theta = (i / points) * Math.PI * 2;
    const wobble =
      1 +
      0.085 * Math.sin(theta * 3 + timeSec * 1.45) +
      0.055 * Math.cos(theta * 4 - timeSec * 1.85) +
      0.035 * Math.sin(theta * 2 + timeSec * 0.9);
    const r = radius * wobble;
    coords.push([cx + Math.cos(theta) * r, cy + Math.sin(theta) * r]);
  }

  const n = coords.length;
  let d = `M ${coords[0][0].toFixed(1)} ${coords[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = coords[(i - 1 + n) % n];
    const p1 = coords[i];
    const p2 = coords[(i + 1) % n];
    const p3 = coords[(i + 2) % n];

    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return `${d} Z`;
}

function makeCubicBezier(p1x, p1y, p2x, p2y) {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t) => ((ay * t + by) * t + cy) * t;
  const sampleDerivX = (t) => (3 * ax * t + 2 * bx) * t + cx;

  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-4) break;
      const d = sampleDerivX(t);
      if (Math.abs(d) < 1e-5) break;
      t -= err / d;
    }
    return sampleY(Math.max(0, Math.min(1, t)));
  };
}

const easePortal = makeCubicBezier(0.76, 0, 0.24, 1);
const easeOutSilk = makeCubicBezier(0.22, 1, 0.36, 1);

const HERO_SCENES = [
  {
    id: "ads-velocity",
    editionKey: "classic",
    num: "01",
    headlineTop: "ALTITUDE",
    headlineBottom: "MEETS VELOCITY",
    videoSrc: "./assets/LandingPageVideos/ads_edits.mp4",
    canImg: "./assets/products/xtreme/xtreme-classic.webp",
    canName: "XTREME CLASSIC",
    canNote: "Classic Citrus · 330ml",
    profile: "HIGH VOLT",
    desc: "Original Himalayan high-caffeine surge with crisp citrus bite, taurine, and B-vitamins. Engineered for 4°C serve.",
    accent: "#FFE119",
    href: "#our-drinks",
  },
  {
    id: "flavour-surge",
    editionKey: "green",
    num: "02",
    headlineTop: "FIVE VOLTS",
    headlineBottom: "PURE FLAVOR",
    videoSrc: "./assets/LandingPageVideos/flavour_edits.mp4",
    canImg: "./assets/products/xtreme/green-maniac.webp",
    canName: "GREEN MANIAC",
    canNote: "Tart Green Apple · 330ml",
    profile: "SHARP BITE",
    desc: "Crisp tart green apple surge and bold fruit editions engineered for maximum refreshment at 4°C.",
    accent: "#5CFF5C",
    href: "#our-drinks",
  },
  {
    id: "mountain-stunt",
    editionKey: "lite",
    num: "03",
    headlineTop: "BUILT FOR",
    headlineBottom: "THE SUMMIT",
    videoSrc: "./assets/LandingPageVideos/mountain_stunt_edits.mp4",
    canImg: "./assets/products/xtreme/xtremely-light.webp",
    canName: "XTREMELY LIGHT",
    canNote: "Zero Sugar Clarity · 330ml",
    profile: "ZERO SUGAR",
    desc: "High-altitude stunts and alpine endurance powered by clean Himalayan focus without the crash.",
    accent: "#5CE1FF",
    href: "#our-drinks",
  },
  {
    id: "npl-arena",
    editionKey: "tropical",
    num: "04",
    headlineTop: "CHARGE",
    headlineBottom: "EVERY ARENA",
    videoSrc: "./assets/LandingPageVideos/npl_edits.mp4",
    canImg: "./assets/products/xtreme/tropical-punch.webp",
    canName: "TROPICAL PUNCH",
    canNote: "Mango & Citrus · 330ml",
    profile: "SOLAR SURGE",
    desc: "Floodlit cricket stadiums and roar-of-the-crowd energy across Nepal Premier League match nights.",
    accent: "#FF8A1E",
    href: "#our-drinks",
  },
  {
    id: "supercar-fest",
    editionKey: "rasp",
    num: "05",
    headlineTop: "FULL THROTTLE",
    headlineBottom: "NO LIMITS",
    videoSrc: "./assets/LandingPageVideos/supercar_fest_edits.mp4",
    canImg: "./assets/products/xtreme/rasp-furious.webp",
    canName: "RASP FURIOUS",
    canNote: "Wild Raspberry · 330ml",
    profile: "WILD BERRY",
    desc: "High-octane horsepower and wild red raspberry voltage built for full-speed motorsport culture.",
    accent: "#FF3B6B",
    href: "#our-drinks",
  },
  {
    id: "street-stunt",
    editionKey: "classic",
    num: "06",
    headlineTop: "PUSH PAST",
    headlineBottom: "THE EDGE",
    videoSrc: "./assets/LandingPageVideos/stunt_edits.mp4",
    canImg: "./assets/products/xtreme/xtreme-classic.webp",
    canName: "XTREME CLASSIC",
    canNote: "Classic Citrus · 330ml",
    profile: "HIGH VOLT",
    desc: "Raw street-circuit control and fearless stunt precision fueled by 1,000mg taurine and 105mg caffeine.",
    accent: "#FFE119",
    href: "#our-drinks",
  },
  {
    id: "vten-sound",
    editionKey: "rasp",
    num: "07",
    headlineTop: "SOUND AT",
    headlineBottom: "FULL VOLT",
    videoSrc: "./assets/LandingPageVideos/vten_edits.mp4",
    canImg: "./assets/products/xtreme/rasp-furious.webp",
    canName: "RASP FURIOUS",
    canNote: "Wild Raspberry · 330ml",
    profile: "WILD BERRY",
    desc: "Nepal's boldest hip-hop energy and live stage ignition—unfiltered sound powered by Xtreme.",
    accent: "#B66DFF",
    href: "#our-drinks",
  },
  {
    id: "horse-riding",
    editionKey: "tropical",
    num: "08",
    headlineTop: "UNTAMED",
    headlineBottom: "HIMALAYAN GRIT",
    videoSrc: "./assets/LandingPageVideos/horseRiding_edits.mp4",
    canImg: "./assets/products/xtreme/tropical-punch.webp",
    canName: "TROPICAL PUNCH",
    canNote: "Mango & Citrus · 330ml",
    profile: "SOLAR SURGE",
    desc: "Open mountain trails and relentless endurance crafted for Himalayan terrain.",
    accent: "#FF8A1E",
    href: "#our-drinks",
  },
  {
    id: "anna-creator",
    editionKey: "lite",
    num: "09",
    headlineTop: "ZERO",
    headlineBottom: "HESITATION",
    videoSrc: "./assets/LandingPageVideos/anna_edit.mp4",
    canImg: "./assets/products/xtreme/xtremely-light.webp",
    canName: "XTREMELY LIGHT",
    canNote: "Zero Sugar Clarity · 330ml",
    profile: "ZERO SUGAR",
    desc: "Zero-sugar alpine clarity delivering clean focus and full Xtreme stamina for every creative session.",
    accent: "#5CE1FF",
    href: "#our-drinks",
  },
  {
    id: "xtreme-moto-1",
    editionKey: "classic",
    num: "10",
    headlineTop: "DIRT &",
    headlineBottom: "ADRENALINE",
    videoSrc: "./assets/LandingPageVideos/Xtreme_1.mp4",
    canImg: "./assets/products/xtreme/xtreme-classic.webp",
    canName: "XTREME CLASSIC",
    canNote: "Classic Citrus · 330ml",
    profile: "HIGH VOLT",
    desc: "Full-throttle motocross grit and #GoXtreme race discipline fueled by 1,000mg taurine and crisp citrus voltage.",
    accent: "#FFE119",
    href: "#our-drinks",
  },
  {
    id: "xtreme-moto-2",
    editionKey: "tropical",
    num: "11",
    headlineTop: "LOCKED IN",
    headlineBottom: "TO RACE",
    videoSrc: "./assets/LandingPageVideos/Xtreme_2.mp4",
    canImg: "./assets/products/xtreme/tropical-punch.webp",
    canName: "TROPICAL PUNCH",
    canNote: "Mango & Citrus · 330ml",
    profile: "SOLAR SURGE",
    desc: "Hands on the throttle, eyes on the line—relentless off-road stamina crafted for Nepal's toughest trails.",
    accent: "#FF8A1E",
    href: "#our-drinks",
  },
  {
    id: "xtreme-moto-3",
    editionKey: "green",
    num: "12",
    headlineTop: "BUILT TO",
    headlineBottom: "GO XTREME",
    videoSrc: "./assets/LandingPageVideos/Xtreme_3.mp4",
    canImg: "./assets/products/xtreme/green-maniac.webp",
    canName: "GREEN MANIAC",
    canNote: "Tart Green Apple · 330ml",
    profile: "SHARP BITE",
    desc: "Ready-to-race machine precision paired with the crisp, sharp green apple bite of Green Maniac.",
    accent: "#5CFF5C",
    href: "#our-drinks",
  },
  {
    id: "xtreme-moto-4",
    editionKey: "rasp",
    num: "13",
    headlineTop: "OWN EVERY",
    headlineBottom: "HORIZON",
    videoSrc: "./assets/LandingPageVideos/Xtreme_4.mp4",
    canImg: "./assets/products/xtreme/rasp-furious.webp",
    canName: "RASP FURIOUS",
    canNote: "Wild Raspberry · 330ml",
    profile: "WILD BERRY",
    desc: "Sun-lit ridge lines and fearless race energy powered by wild red raspberry intensity.",
    accent: "#FF3B6B",
    href: "#our-drinks",
  },
];

/* Standalone Header Polarity & Swiss Mega-Menu (kinetic-landing.html only) */
const header = document.getElementById("kpe-header");
const megaDrawer = document.getElementById("kpe-mega-drawer");
const megaBackdrop = document.getElementById("kpe-mega-backdrop");
const megaTriggers = Array.from(document.querySelectorAll("[data-mega-trigger]"));
const megaPanels = Array.from(document.querySelectorAll("[data-mega-panel]"));

const mobileMenuBtn = document.getElementById("kpe-mobile-trigger");
const mobileSheet = document.getElementById("kpe-mobile-sheet");
const mobileSheetClose = document.getElementById("kpe-mobile-close");

let activeMegaId = null;
let isAnyOverlayOpen = false;

function syncOverlayState() {
  isAnyOverlayOpen = Boolean(activeMegaId) || Boolean(mobileSheet?.classList.contains("is-open"));
  header?.setAttribute("data-polarity", activeMegaId ? "paper" : "media");
  document.getElementById("kpe-hero")?.classList.toggle("is-suppress-portal", isAnyOverlayOpen);
}

function openMegaMenu(id) {
  if (!megaDrawer || !megaBackdrop) return;
  if (activeMegaId === id) {
    closeMegaMenu();
    return;
  }
  activeMegaId = id;
  megaTriggers.forEach((btn) => btn.setAttribute("aria-expanded", String(btn.dataset.megaTrigger === id)));
  megaPanels.forEach((panel) => panel.classList.toggle("is-active", panel.dataset.megaPanel === id));
  megaDrawer.classList.add("is-open");
  megaDrawer.setAttribute("aria-hidden", "false");
  megaBackdrop.classList.add("is-open");
  syncOverlayState();
}

function closeMegaMenu() {
  if (!activeMegaId || !megaDrawer || !megaBackdrop) return;
  activeMegaId = null;
  megaTriggers.forEach((btn) => btn.setAttribute("aria-expanded", "false"));
  megaDrawer.classList.remove("is-open");
  megaDrawer.setAttribute("aria-hidden", "true");
  megaBackdrop.classList.remove("is-open");
  syncOverlayState();
}

megaTriggers.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    openMegaMenu(btn.dataset.megaTrigger);
  });
});

megaBackdrop?.addEventListener("click", closeMegaMenu);

function setMobileSheet(open) {
  if (!mobileSheet || !mobileMenuBtn) return;
  mobileSheet.classList.toggle("is-open", open);
  mobileSheet.setAttribute("aria-hidden", String(!open));
  mobileMenuBtn.setAttribute("aria-expanded", String(open));
  syncOverlayState();
}

mobileMenuBtn?.addEventListener("click", () => setMobileSheet(true));
mobileSheetClose?.addEventListener("click", () => setMobileSheet(false));

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeMegaMenu();
    setMobileSheet(false);
  }
});

/* Organic Portal-Lens Hero Stage */
function initHeroPortalStage() {
  const stage = document.getElementById("kpe-hero");
  if (!stage) return;

  const clipPathEl = document.getElementById("kpe-hero-clip-path");
  const baseLayer = document.getElementById("kpe-hero-base-layer");
  const portalLayer = document.getElementById("kpe-hero-portal-layer");
  const voltageEl = document.getElementById("kpe-hero-voltage");
  const chevronEl = document.getElementById("kpe-portal-chevron");
  const chevronLeftPath = chevronEl.querySelector("[data-chevron-left]");
  const chevronRightPath = chevronEl.querySelector("[data-chevron-right]");

  const headlineWrapEl = document.getElementById("kpe-waterfall");
  const lineTopEl = document.getElementById("kpe-headline-top");
  const lineBottomEl = document.getElementById("kpe-headline-bottom");
  const sceneNumEl = document.getElementById("kpe-scene-num");
  const sceneTotalEl = document.getElementById("kpe-scene-total");

  const liveAnnouncer = document.getElementById("kpe-live-announcer");

  const prevBtn = document.getElementById("kpe-hero-prev");
  const nextBtn = document.getElementById("kpe-hero-next");

  if (sceneTotalEl) {
    sceneTotalEl.textContent = String(HERO_SCENES.length).padStart(2, "0");
  }

  let activeIndex = 0;
  let direction = "next";
  let isTransitioning = false;
  let isCrossfading = false;
  let crossfadeTimer = null;
  let isPointerInside = false;
  let isOverInteractive = false;
  let isHeroVisible = true;
  let textTimers = [];
  let portalRafId = 0;

  const CROSSFADE_DURATION_MS = 680;
  const CROSSFADE_LEAD_SEC = 0.72;

  // Attach matching WebP poster to every hero scene automatically
  HERO_SCENES.forEach((scene) => {
    if (!scene.posterSrc && scene.videoSrc) {
      const m = scene.videoSrc.match(/\/([^/]+)\.mp4$/i);
      if (m) scene.posterSrc = `./assets/LandingPageVideos/posters/${m[1]}.webp`;
    }
  });

  stage.style.setProperty("--kpe-scene-accent", HERO_SCENES[0].accent);

  function createVideoSlot(loop = false) {
    const v = document.createElement("video");
    v.className = "kpe-hero__video";
    v.muted = true;
    v.loop = loop;
    v.playsInline = true;
    v.preload = isUltraConstrained ? "none" : "metadata";
    v.dataset.sceneIdx = "-1";
    return v;
  }

  // 2-slot recycled base video pool (replaces 13+ upfront <video> DOM nodes)
  const baseSlots = [createVideoSlot(false), createVideoSlot(false)];
  baseSlots.forEach((v) => baseLayer.appendChild(v));
  let activeSlot = 0;

  const COLLAPSED_BLOB_PATH = "M 0 0 Z";
  function hidePortalClip() {
    if (clipPathEl.getAttribute("d") !== COLLAPSED_BLOB_PATH) {
      clipPathEl.setAttribute("d", COLLAPSED_BLOB_PATH);
    }
    if (portalLayer.style.visibility !== "hidden") {
      portalLayer.style.visibility = "hidden";
    }
  }
  hidePortalClip();

  // Single recycled portal video (desktop high-tier only)
  const portalVideo = usePortal ? createVideoSlot(true) : null;
  if (portalVideo) {
    portalVideo.classList.add("is-visible");
    portalLayer.appendChild(portalVideo);
  }

  function assignSceneToVideo(videoEl, sceneIdx, { preload = "auto" } = {}) {
    if (!videoEl) return;
    const scene = HERO_SCENES[sceneIdx];
    if (!scene) return;
    if (Number(videoEl.dataset.sceneIdx) === sceneIdx) {
      if (!isUltraConstrained && videoEl.preload !== preload) {
        videoEl.preload = preload;
      }
      return;
    }

    videoEl.dataset.sceneIdx = String(sceneIdx);
    if (scene.posterSrc) videoEl.poster = scene.posterSrc;
    if (isUltraConstrained) {
      videoEl.preload = "none";
      if (videoEl.getAttribute("src")) {
        videoEl.removeAttribute("src");
        videoEl.load();
      }
      return;
    }
    videoEl.preload = preload;
    videoEl.src = scene.videoSrc;
    videoEl.load();
  }

  function safePlay(videoEl) {
    if (!videoEl || isUltraConstrained || !isHeroVisible || document.hidden) return;
    const p = videoEl.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {});
    }
  }

  function getTargetIndex(dir = direction) {
    return dir === "next"
      ? (activeIndex + 1) % HERO_SCENES.length
      : (activeIndex - 1 + HERO_SCENES.length) % HERO_SCENES.length;
  }

  function syncPortalPlayback() {
    if (!portalVideo) return;
    const peekIdx = getTargetIndex(direction);
    if (isHeroVisible && (isPointerInside || isTransitioning)) {
      assignSceneToVideo(portalVideo, peekIdx, { preload: "auto" });
      portalVideo.classList.add("is-visible");
      safePlay(portalVideo);
    } else {
      portalVideo.pause();
    }
  }

  function syncVideoPlayback() {
    const activeVid = baseSlots[activeSlot];
    const standbyVid = baseSlots[1 - activeSlot];

    assignSceneToVideo(activeVid, activeIndex, { preload: "auto" });
    activeVid.classList.remove("is-crossfade-in");
    activeVid.classList.add("is-visible");
    safePlay(activeVid);

    standbyVid.classList.remove("is-visible", "is-crossfade-in");
    standbyVid.pause();

    syncPortalPlayback();
  }

  function cancelAutoCrossfade() {
    if (!isCrossfading) return;
    if (crossfadeTimer) {
      window.clearTimeout(crossfadeTimer);
      crossfadeTimer = null;
    }
    const currVid = baseSlots[activeSlot];
    const prevVid = baseSlots[1 - activeSlot];
    prevVid.classList.remove("is-visible", "is-crossfade-in");
    prevVid.pause();
    currVid.classList.remove("is-crossfade-in");
    currVid.classList.add("is-visible");
    isCrossfading = false;
  }

  function triggerAutoAdvance() {
    if (isTransitioning || isCrossfading || HERO_SCENES.length < 2 || !isHeroVisible || isUltraConstrained) return;
    const nextIdx = (activeIndex + 1) % HERO_SCENES.length;
    const outgoingSlot = activeSlot;
    const incomingSlot = 1 - activeSlot;
    const outgoingVid = baseSlots[outgoingSlot];
    const incomingVid = baseSlots[incomingSlot];

    assignSceneToVideo(incomingVid, nextIdx, { preload: "auto" });

    const commitAdvance = () => {
      if (isTransitioning || isCrossfading || !isHeroVisible) return;
      activeIndex = nextIdx;
      activeSlot = incomingSlot;
      syncPortalPlayback();
      swapEditorialText(HERO_SCENES[nextIdx]);

      if (prefersReducedMotion || isLowEnd) {
        outgoingVid.classList.remove("is-visible", "is-crossfade-in");
        outgoingVid.pause();
        if (incomingVid.readyState >= 1) {
          try { incomingVid.currentTime = 0; } catch (_) {}
        }
        incomingVid.classList.add("is-visible");
        safePlay(incomingVid);
        // Prime the following scene in the now-standby slot
        assignSceneToVideo(outgoingVid, (nextIdx + 1) % HERO_SCENES.length, { preload: "auto" });
        return;
      }

      isCrossfading = true;
      incomingVid.classList.remove("is-visible", "is-crossfade-in");
      if (incomingVid.readyState >= 1) {
        try { incomingVid.currentTime = 0; } catch (_) {}
      }
      safePlay(incomingVid);

      void incomingVid.offsetWidth;
      incomingVid.classList.add("is-crossfade-in");

      crossfadeTimer = window.setTimeout(() => {
        incomingVid.classList.remove("is-crossfade-in");
        incomingVid.classList.add("is-visible");
        outgoingVid.classList.remove("is-visible", "is-crossfade-in");
        outgoingVid.pause();
        crossfadeTimer = null;
        isCrossfading = false;
      }, CROSSFADE_DURATION_MS + 40);
    };

    // Wait briefly for incoming slot to buffer so we never crossfade into a paused/blank video
    if (incomingVid.readyState >= 2) {
      commitAdvance();
    } else {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        incomingVid.removeEventListener("canplay", done);
        incomingVid.removeEventListener("loadeddata", done);
        commitAdvance();
      };
      incomingVid.addEventListener("canplay", done, { once: true });
      incomingVid.addEventListener("loadeddata", done, { once: true });
      window.setTimeout(done, 1800);
    }
  }

  baseSlots.forEach((v, slotIdx) => {
    let stallTimer = null;
    const clearStallTimer = () => {
      if (stallTimer) {
        window.clearTimeout(stallTimer);
        stallTimer = null;
      }
    };

    const resumeIfActive = () => {
      clearStallTimer();
      if (slotIdx === activeSlot && v.paused && !v.ended && isHeroVisible && !isUltraConstrained && !document.hidden) {
        safePlay(v);
      }
    };

    // Auto-resume active slot whenever frames become ready or a seek finishes
    v.addEventListener("loadeddata", resumeIfActive);
    v.addEventListener("canplay", resumeIfActive);
    v.addEventListener("canplaythrough", resumeIfActive);
    v.addEventListener("seeked", resumeIfActive);
    v.addEventListener("playing", clearStallTimer);

    // Recover if a Range request stalls mid-stream over the network
    v.addEventListener("stalled", () => {
      if (slotIdx !== activeSlot || !isHeroVisible || isUltraConstrained || document.hidden) return;
      clearStallTimer();
      stallTimer = window.setTimeout(() => {
        stallTimer = null;
        if (slotIdx === activeSlot && isHeroVisible && !document.hidden && (v.paused || v.readyState < 3)) {
          const resumeAt = Number.isFinite(v.currentTime) && v.currentTime > 0.2 ? v.currentTime : 0;
          v.load();
          if (resumeAt > 0) {
            v.addEventListener("loadedmetadata", () => {
              try { v.currentTime = resumeAt; } catch (_) {}
              safePlay(v);
            }, { once: true });
          } else {
            safePlay(v);
          }
        }
      }, 3000);
    });

    v.addEventListener("timeupdate", () => {
      clearStallTimer();
      if (slotIdx !== activeSlot || isTransitioning || isCrossfading || !isHeroVisible) return;
      if (Number.isFinite(v.duration) && v.duration > 1.5) {
        const remaining = v.duration - v.currentTime;
        // Pre-buffer standby only right before auto-crossfade (avoids competing Range requests)
        if (remaining <= 2.5 && !isUltraConstrained) {
          assignSceneToVideo(baseSlots[1 - activeSlot], getTargetIndex("next"), { preload: "auto" });
        }
        if (remaining <= CROSSFADE_LEAD_SEC) {
          triggerAutoAdvance();
        }
      }
    });

    v.addEventListener("ended", () => {
      clearStallTimer();
      if (slotIdx !== activeSlot || isTransitioning || isCrossfading || !isHeroVisible) return;
      triggerAutoAdvance();
    });

    v.addEventListener("error", () => {
      clearStallTimer();
      if (slotIdx !== activeSlot || isTransitioning || isCrossfading || !isHeroVisible || isUltraConstrained) return;
      triggerAutoAdvance();
    });
  });

  // Initial scene mount (only 1 video loaded at startup!)
  syncVideoPlayback();

  // Pause hero & portal videos when scrolled offscreen or tab hidden
  if ("IntersectionObserver" in window) {
    const heroVisObs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isHeroVisible = entry.isIntersecting;
        if (isHeroVisible) {
          safePlay(baseSlots[activeSlot]);
          syncPortalPlayback();
          if (isPointerInside || radiusAnim.active) {
            ensurePortalLoop();
          }
        } else {
          baseSlots.forEach((v) => v.pause());
          if (portalVideo) portalVideo.pause();
          if (portalRafId) {
            cancelAnimationFrame(portalRafId);
            portalRafId = 0;
          }
          if (isTransitioning) {
            radiusAnim.active = false;
            const cb = radiusAnim.onComplete;
            radiusAnim.onComplete = null;
            if (cb) {
              cb();
            } else {
              isTransitioning = false;
              radiusAnim.current = 0;
              radiusAnim.to = 0;
              hidePortalClip();
            }
          }
        }
      },
      { threshold: 0.04 }
    );
    heroVisObs.observe(stage);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      baseSlots.forEach((v) => v.pause());
      if (portalVideo) portalVideo.pause();
    } else if (isHeroVisible) {
      safePlay(baseSlots[activeSlot]);
      syncPortalPlayback();
    }
  });

  function triggerVoltageFlash(accent) {
    stage.style.setProperty("--kpe-scene-accent", accent);
    document.documentElement.style.setProperty("--kpe-scene-accent", accent);
    if (!voltageEl || prefersReducedMotion) return;
    voltageEl.classList.remove("is-flashing");
    void voltageEl.offsetWidth;
    voltageEl.classList.add("is-flashing");
  }

  function swapEditorialText(scene) {
    textTimers.forEach((id) => window.clearTimeout(id));
    textTimers = [];

    triggerVoltageFlash(scene.accent);

    if (prefersReducedMotion) {
      lineTopEl.textContent = scene.headlineTop;
      lineBottomEl.textContent = scene.headlineBottom;
      sceneNumEl.textContent = scene.num;
      if (liveAnnouncer) liveAnnouncer.textContent = `Scene ${scene.num}: ${scene.headlineTop} ${scene.headlineBottom}`;
      return;
    }

    lineBottomEl.classList.remove("is-enter", "is-prep-enter");
    lineBottomEl.classList.add("is-exit");

    textTimers.push(
      window.setTimeout(() => {
        lineTopEl.classList.remove("is-enter", "is-prep-enter");
        lineTopEl.classList.add("is-exit");
      }, 100)
    );

    textTimers.push(
      window.setTimeout(() => {
        lineBottomEl.classList.remove("is-exit");
        lineBottomEl.classList.add("is-prep-enter");
        lineBottomEl.textContent = scene.headlineBottom;
        void lineBottomEl.offsetWidth;
        lineBottomEl.classList.remove("is-prep-enter");
        lineBottomEl.classList.add("is-enter");

        sceneNumEl.textContent = scene.num;
        if (liveAnnouncer) {
          liveAnnouncer.textContent = `Scene ${scene.num}: ${scene.headlineTop} ${scene.headlineBottom}`;
        }
      }, 220)
    );

    textTimers.push(
      window.setTimeout(() => {
        lineTopEl.classList.remove("is-exit");
        lineTopEl.classList.add("is-prep-enter");
        lineTopEl.textContent = scene.headlineTop;
        void lineTopEl.offsetWidth;
        lineTopEl.classList.remove("is-prep-enter");
        lineTopEl.classList.add("is-enter");
      }, 370)
    );
  }

  const BASE_RADIUS = 155;
  const SPRING = { stiffness: 180, damping: 24, mass: 0.6 };

  const pointer = {
    rawX: window.innerWidth * 0.65,
    rawY: window.innerHeight * 0.45,
    x: window.innerWidth * 0.65,
    y: window.innerHeight * 0.45,
    lastRawX: window.innerWidth * 0.65,
    vx: 0,
    vy: 0,
    skew: 0,
  };

  const radiusAnim = {
    current: 0,
    from: 0,
    to: 0,
    startTime: 0,
    duration: 0,
    ease: easeOutSilk,
    active: false,
    onComplete: null,
  };

  function animateRadius(to, durationMs, easeFn, onComplete = null) {
    radiusAnim.from = radiusAnim.current;
    radiusAnim.to = to;
    radiusAnim.startTime = performance.now();
    radiusAnim.duration = durationMs;
    radiusAnim.ease = easeFn;
    radiusAnim.active = true;
    radiusAnim.onComplete = onComplete;
  }

  function ensurePortalLoop() {
    if (!usePortal || !isHeroVisible || portalRafId) return;
    lastTime = performance.now();
    portalRafId = requestAnimationFrame(tick);
  }

  function updateChevronVisibility() {
    if (!usePortal) return;
    const show = isPointerInside && !isOverInteractive && !isAnyOverlayOpen && !isTransitioning;
    chevronEl.classList.toggle("is-visible", show);
    chevronLeftPath.style.display = direction === "prev" ? "block" : "none";
    chevronRightPath.style.display = direction === "next" ? "block" : "none";

    if (!isTransitioning) {
      const targetR = show ? BASE_RADIUS : 0;
      if (radiusAnim.to !== targetR) {
        animateRadius(targetR, show ? 320 : 180, easeOutSilk);
        ensurePortalLoop();
      }
    }
  }

  function triggerTransition(dir) {
    if (isTransitioning || HERO_SCENES.length < 2) return;
    cancelAutoCrossfade();
    direction = dir;
    const nextIdx = getTargetIndex(dir);

    if (!usePortal) {
      activeIndex = nextIdx;
      activeSlot = 1 - activeSlot;
      syncVideoPlayback();
      swapEditorialText(HERO_SCENES[nextIdx]);
      return;
    }

    isTransitioning = true;
    syncPortalPlayback();
    chevronEl.classList.remove("is-visible");

    const rect = stage.getBoundingClientRect();
    const maxRadius = Math.hypot(rect.width, rect.height) * 1.18;

    window.setTimeout(() => {
      swapEditorialText(HERO_SCENES[nextIdx]);
    }, 450);

    ensurePortalLoop();
    animateRadius(maxRadius, 680, easePortal, () => {
      const incomingSlot = 1 - activeSlot;
      const nextBaseVid = baseSlots[incomingSlot];
      assignSceneToVideo(nextBaseVid, nextIdx, { preload: "auto" });

      if (
        portalVideo &&
        nextBaseVid.readyState >= 2 &&
        Number.isFinite(portalVideo.currentTime) &&
        portalVideo.currentTime > 0 &&
        (!Number.isFinite(nextBaseVid.duration) || portalVideo.currentTime < nextBaseVid.duration - 1.2)
      ) {
        try {
          nextBaseVid.currentTime = portalVideo.currentTime;
        } catch (_) {}
      }

      activeIndex = nextIdx;
      activeSlot = incomingSlot;
      radiusAnim.current = 0;
      radiusAnim.to = 0;
      hidePortalClip();
      syncVideoPlayback();

      window.setTimeout(() => {
        isTransitioning = false;
        syncVideoPlayback();
        updateChevronVisibility();
      }, 120);
    });
  }

  let lastTime = performance.now();
  const startEpoch = lastTime;

  function tick(now) {
    portalRafId = 0;
    if (!usePortal || !isHeroVisible) return;

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    const ax = (SPRING.stiffness * (pointer.rawX - pointer.x) - SPRING.damping * pointer.vx) / SPRING.mass;
    const ay = (SPRING.stiffness * (pointer.rawY - pointer.y) - SPRING.damping * pointer.vy) / SPRING.mass;
    pointer.vx += ax * dt;
    pointer.vy += ay * dt;
    pointer.x += pointer.vx * dt;
    pointer.y += pointer.vy * dt;

    const deltaX = pointer.rawX - pointer.lastRawX;
    pointer.lastRawX = pointer.rawX;
    const targetSkew = isPointerInside && !isOverInteractive ? Math.max(-4, Math.min(4, deltaX * 0.14)) : 0;
    pointer.skew += (targetSkew - pointer.skew) * 0.14;
    if (headlineWrapEl && Math.abs(pointer.skew) > 0.01) {
      headlineWrapEl.style.transform = `skewX(${pointer.skew.toFixed(2)}deg)`;
    } else if (headlineWrapEl && headlineWrapEl.style.transform) {
      headlineWrapEl.style.transform = "";
    }

    if (radiusAnim.active) {
      const elapsed = now - radiusAnim.startTime;
      const p = radiusAnim.duration > 0 ? Math.min(1, elapsed / radiusAnim.duration) : 1;
      radiusAnim.current = radiusAnim.from + (radiusAnim.to - radiusAnim.from) * radiusAnim.ease(p);
      if (p >= 1) {
        radiusAnim.active = false;
        const cb = radiusAnim.onComplete;
        radiusAnim.onComplete = null;
        if (cb) cb();
      }
    }

    if (radiusAnim.current <= 1) {
      hidePortalClip();
    } else {
      if (portalLayer.style.visibility !== "visible") {
        portalLayer.style.visibility = "visible";
      }
      const t = (now - startEpoch) / 1000;
      clipPathEl.setAttribute("d", buildOrganicBlobPath(pointer.x, pointer.y, radiusAnim.current, t, 8));
    }

    if (chevronEl.classList.contains("is-visible")) {
      chevronEl.style.transform = `translate3d(${pointer.x.toFixed(1)}px, ${pointer.y.toFixed(1)}px, 0) scale(1)`;
    }

    // Idle-stop: halt rAF completely when pointer leaves and spring/blob settle
    const isMoving =
      isPointerInside ||
      isTransitioning ||
      radiusAnim.active ||
      radiusAnim.current > 1 ||
      Math.abs(pointer.skew) > 0.02 ||
      Math.hypot(pointer.vx, pointer.vy) > 0.8;

    if (isMoving) {
      portalRafId = requestAnimationFrame(tick);
    }
  }

  stage.addEventListener("pointerenter", (e) => {
    if (!usePortal || e.pointerType === "touch") return;
    const rect = stage.getBoundingClientRect();
    pointer.rawX = pointer.x = pointer.lastRawX = e.clientX - rect.left;
    pointer.rawY = pointer.y = e.clientY - rect.top;
    pointer.vx = pointer.vy = 0;
    isPointerInside = true;
    direction = pointer.rawX < rect.width / 2 ? "prev" : "next";
    syncPortalPlayback();
    updateChevronVisibility();
    ensurePortalLoop();
  });

  stage.addEventListener("pointerleave", () => {
    if (!usePortal) return;
    isPointerInside = false;
    syncPortalPlayback();
    updateChevronVisibility();
  });

  stage.addEventListener("pointermove", (e) => {
    if (!usePortal || isTransitioning || e.pointerType === "touch") return;
    const rect = stage.getBoundingClientRect();
    pointer.rawX = e.clientX - rect.left;
    pointer.rawY = e.clientY - rect.top;
    isOverInteractive = Boolean(e.target.closest("a, button, nav, [data-no-portal]"));

    const nextDir = pointer.rawX < rect.width / 2 ? "prev" : "next";
    if (!isPointerInside) {
      pointer.x = pointer.lastRawX = pointer.rawX;
      pointer.y = pointer.rawY;
      pointer.vx = pointer.vy = 0;
      isPointerInside = true;
      direction = nextDir;
      syncPortalPlayback();
    } else if (nextDir !== direction) {
      direction = nextDir;
      syncPortalPlayback();
    }
    updateChevronVisibility();
    ensurePortalLoop();
  });

  stage.addEventListener("click", (e) => {
    if (isAnyOverlayOpen) return;
    if (e.target.closest("a, button, nav, [data-no-portal]")) return;
    triggerTransition(direction);
  });

  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") triggerTransition("next");
    if (e.key === "ArrowLeft") triggerTransition("prev");
  });

  prevBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    triggerTransition("prev");
  });

  nextBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    triggerTransition("next");
  });
}

initHeroPortalStage();

/* ==========================================================================
   ADAPTIVE SECTION-COLOR OBSERVER FOR #site-header.kpe-visor-header
   Matches original site-header behavior across light & blue sections
   ========================================================================== */
function initAdaptiveVisorHeader() {
  const siteHeader = document.getElementById("site-header");
  const heroEl = document.getElementById("kpe-hero");
  if (!siteHeader || !siteHeader.classList.contains("kpe-visor-header") || !heroEl) return;

  const blueSectionIds = ["our-drinks", "hall-of-flavors", "benefits", "contact"];
  const blueSections = blueSectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  const worldPinTrack = document.getElementById("world-pin-track");

  function syncVisorTheme() {
    const heroRect = heroEl.getBoundingClientRect();
    const pastHero = heroRect.bottom <= 68;

    const worldRect = worldPinTrack?.getBoundingClientRect();
    if (worldRect && worldRect.top <= 68 && worldRect.bottom >= 68) {
      return;
    }

    let onBlue = false;
    if (pastHero) {
      for (const sec of blueSections) {
        const r = sec.getBoundingClientRect();
        if (r.top <= 68 && r.bottom >= 68) {
          onBlue = true;
          break;
        }
      }
    }

    siteHeader.classList.toggle("is-scrolled", pastHero && !onBlue);
    siteHeader.classList.toggle("is-on-blue", pastHero && onBlue);
    siteHeader.classList.remove("is-on-dark");
  }

  let visorRaf = 0;
  function scheduleVisorSync() {
    if (visorRaf) return;
    visorRaf = requestAnimationFrame(() => {
      visorRaf = 0;
      syncVisorTheme();
    });
  }

  window.addEventListener("scroll", scheduleVisorSync, { passive: true });
  window.addEventListener("resize", scheduleVisorSync, { passive: true });
  syncVisorTheme();
}

initAdaptiveVisorHeader();
