/**
 * Agro Thai Foods — Luxury Vertical Split-Column Flavor Studio (drinks.html)
 * Real photorealistic fruit & crystal ice cutouts, flush glossy studio floor
 * reflections, click-to-stack right-side vertical card deck with FLIP silk
 * transitions, staggered editorial reveals, and damped cursor parallax.
 */

const ICE_A = './assets/fruits/drinks/ice-cube-a.webp';
const ICE_B = './assets/fruits/drinks/ice-cube-b.webp';
const WATER_SPLASH = './assets/fruits/drinks/water-splash.webp';

const BRAND_CATALOG = {
  'juice-jelly': {
    id: 'juice-jelly',
    name: 'Juice Jelly + Nata De Coco',
    shortName: 'JUICE JELLY',
    flavors: [
      {
        id: 'pink-guava',
        name: 'PINK GUAVA',
        tagline: '25% REAL FRUIT JUICE · NATA DE COCO · TROPICAL VELVET',
        desc: 'Fragrant, velvety pink guava juice packed with tender, chewy Nata De Coco jelly cubes — a playful tropical treat loved across hospitality and retail.',
        specValue: '25% Real Fruit Juice · Nata De Coco',
        image: './assets/products/flavors/jj-pink-guava.webp',
        colTop: '#e73257',
        colMid: '#f26a86',
        colSoft: '#fde9ee',
        fruitPrimary: './assets/fruits/drinks/pink-guava.webp',
        fruitSecondary: './assets/fruits/green.png',
      },
      {
        id: 'mango',
        name: 'GOLDEN MANGO',
        tagline: '25% REAL FRUIT JUICE · NATA DE COCO · GOLDEN NECTAR',
        desc: 'Rich, sun-ripened golden mango nectar packed with plump Nata De Coco jelly cubes — an instant tropical crowd favorite for all ages.',
        specValue: '25% Real Fruit Juice · Nata De Coco',
        image: './assets/products/flavors/jj-mango.webp',
        colTop: '#f5cd19',
        colMid: '#f8de57',
        colSoft: '#fef9de',
        fruitPrimary: './assets/fruits/drinks/mango.webp',
        fruitSecondary: './assets/fruits/classic.png',
      },
      {
        id: 'litchi',
        name: 'FLORAL LITCHI',
        tagline: '25% REAL FRUIT JUICE · NATA DE COCO · FLORAL COOL',
        desc: 'Aromatic, delicately sweet summer litchi nectar paired with cool, bouncy Nata De Coco cubes — light, fragrant, and endlessly sippable.',
        specValue: '25% Real Fruit Juice · Nata De Coco',
        image: './assets/products/flavors/jj-litchi.webp',
        colTop: '#f5b982',
        colMid: '#f9cfa6',
        colSoft: '#fef4ea',
        fruitPrimary: './assets/fruits/drinks/litchi.webp',
        fruitSecondary: './assets/fruits/drinks/litchi.webp',
      },
      {
        id: 'grapes',
        name: 'SWEET GRAPES',
        tagline: '25% REAL FRUIT JUICE · NATA DE COCO · VINEYARD SWEET',
        desc: 'Juicy purple grape refreshment bursting with real fruit character and springy Nata De Coco jelly bites in every satisfying sip.',
        specValue: '25% Real Fruit Juice · Nata De Coco',
        image: './assets/products/flavors/jj-grapes.webp',
        colTop: '#7f3ea3',
        colMid: '#a46cc5',
        colSoft: '#f2e8f9',
        fruitPrimary: './assets/fruits/shrek.png',
        fruitSecondary: './assets/fruits/shrek.png',
      },
      {
        id: 'blackcurrant',
        name: 'BLACKCURRANT',
        tagline: '25% REAL FRUIT JUICE · NATA DE COCO · ELECTRIC BERRY',
        desc: 'Bold, electric-blue blackcurrant fruit juice balanced with juicy Nata De Coco bites — deep berry flavor with a crisp, memorable finish.',
        specValue: '25% Real Fruit Juice · Nata De Coco',
        image: './assets/products/flavors/jj-blackcurrant.webp',
        colTop: '#2563eb',
        colMid: '#5b90f5',
        colSoft: '#e8f0fe',
        fruitPrimary: './assets/fruits/drinks/blackcurrant.webp',
        fruitSecondary: './assets/fruits/shrek.png',
      },
    ],
  },

  bambam: {
    id: 'bambam',
    name: 'Costa Brava BAM BAM!',
    shortName: 'BAM BAM!',
    flavors: [
      {
        id: 'strawberry-watermelon',
        name: 'STRAW MELON',
        tagline: 'JUICY STRAWBERRY · CRISP WATERMELON · 500ML PET',
        desc: 'Sun-ripened red strawberry sweetness balanced by an ultra-crisp chilled watermelon finish — smooth, light, and effortlessly crushable.',
        specValue: '500 ml PET · Electrolytes',
        image: './assets/products/flavors/bambam-strawberry.webp',
        colTop: '#e73257',
        colMid: '#f36d89',
        colSoft: '#fde8ed',
        fruitPrimary: './assets/fruits/drinks/watermelon.webp',
        fruitSecondary: './assets/fruits/drinks/strawberry.webp',
      },
      {
        id: 'lemon-lime',
        name: 'LEMON LIME',
        tagline: 'ZESTY CITRUS SNAP · BEAT THE HEAT · 500ML PET',
        desc: 'Bright orchard lemon and sharp lime acidity engineered to cut straight through heat and fatigue with maximum thirst-quenching crispness.',
        specValue: '500 ml PET · Electrolytes',
        image: './assets/products/flavors/bambam-lemon-lime.webp',
        colTop: '#78b81e',
        colMid: '#a4d952',
        colSoft: '#f0fae0',
        fruitPrimary: './assets/fruits/drinks/lime.webp',
        fruitSecondary: './assets/fruits/lite.png',
      },
      {
        id: 'blue-raspberry',
        name: 'BLUE RASPBERRY',
        tagline: '500ML ELECTROLYTES · INSTANT COOL · STAY READY',
        desc: 'Electric tangy raspberry meets rapid-replenishment electrolytes — crafted for athletes, trails, and sun-drenched days across Nepal.',
        specValue: '500 ml PET · Electrolytes',
        image: './assets/products/bambam.webp',
        colTop: '#0284c7',
        colMid: '#38bdf8',
        colSoft: '#e4f6fe',
        fruitPrimary: './assets/fruits/rasp.png',
        fruitSecondary: './assets/fruits/rasp.png',
        fruitTintClass: 'vs-fruit-blue-tint',
      },
      {
        id: 'grape-berry-candy',
        name: 'GRAPE BERRY',
        tagline: 'CONCORD GRAPE · WILD BERRY POP · 500ML PET',
        desc: 'Deep purple grape richness layered with playful wild-berry candy sweetness — an unapologetically fun electrolyte hit built to stand out.',
        specValue: '500 ml PET · Electrolytes',
        image: './assets/products/flavors/bambam-grape-berry.webp',
        colTop: '#7f3ea3',
        colMid: '#a870c7',
        colSoft: '#f3e9fa',
        fruitPrimary: './assets/fruits/shrek.png',
        fruitSecondary: './assets/fruits/rasp.png',
      },
    ],
  },

  'max-tiger': {
    id: 'max-tiger',
    name: 'Max Tiger Energy Drink',
    shortName: 'MAX TIGER',
    flavors: [
      {
        id: 'classic-surge',
        name: 'CLASSIC SURGE',
        tagline: '330ML BIG CAN · +80ML EXTRA · THAI PRECISION',
        desc: 'An unapologetic golden citrus taurine surge engineered in our signature 330ml Big Can for long drives, late nights, and relentless endurance.',
        specValue: '330 ml Big Can · 1,000mg Taurine',
        image: './assets/products/max-tiger.webp',
        colTop: '#f4c414',
        colMid: '#f8da5e',
        colSoft: '#fef9e0',
        fruitPrimary: './assets/fruits/classic.png',
        fruitSecondary: './assets/fruits/lite.png',
      },
      {
        id: 'big-can-extra',
        name: 'CHILLED SURGE',
        tagline: '32% MORE VOLUME · STAY CHARGED · GO FURTHER',
        desc: 'Built for maximum value and stamina — our taller 330ml aluminum Big Can locks in sharp alpine carbonation well past the final whistle.',
        specValue: '330 ml Big Can · +80 ml Bonus',
        image: './assets/products/flavors/max-tiger-splash.webp',
        colTop: '#1d4ed8',
        colMid: '#5282f2',
        colSoft: '#e8f0fe',
        fruitPrimary: './assets/fruits/drinks/lime.webp',
        fruitSecondary: './assets/fruits/lite.png',
      },
      {
        id: 'taurine-vitamins',
        name: 'CLASSIC 250ML',
        tagline: 'TAURINE + B3 · B5 · B6 · B12 · 77 DISTRICTS',
        desc: 'Balanced with essential B-group vitamins and pure taurine to vitalize body and mind — crisp, clean focus in a classic 250ml can.',
        specValue: '250 ml Classic · B-Vitamins',
        image: './assets/products/flavors/max-tiger-250.webp',
        colTop: '#dc2626',
        colMid: '#ef5b5b',
        colSoft: '#fde9e9',
        fruitPrimary: './assets/fruits/tropical.png',
        fruitSecondary: './assets/fruits/drinks/strawberry.webp',
      },
    ],
  },
};

function initVerticalSplitShowcase() {
  const stageEl = document.getElementById('vs-stage');
  const columnsEl = document.getElementById('vs-columns');
  const crestBrandEl = document.getElementById('vs-crest-brand');
  const stackKickerEl = document.getElementById('vs-stack-kicker');
  const brandButtons = Array.from(document.querySelectorAll('[data-brand-switch]'));

  // Luxury Detail Hero Elements
  const detailHero = document.getElementById('vs-detail-hero');
  const detailCopy = document.getElementById('vs-detail-copy');
  const detailVisual = document.getElementById('vs-detail-visual');
  const detailBrand = document.getElementById('vs-detail-brand');
  const detailTitle = document.getElementById('vs-detail-title');
  const detailSpec = document.getElementById('vs-detail-spec');
  const detailDesc = document.getElementById('vs-detail-desc');
  const detailPills = document.getElementById('vs-detail-pills');
  const detailCounter = document.getElementById('vs-detail-counter');
  const detailCta = document.getElementById('vs-detail-cta');
  const detailNext = document.getElementById('vs-detail-next');
  const backBtn = document.getElementById('vs-back-btn');

  const heroImg = document.getElementById('vs-hero-img');
  const heroReflectionImg = document.getElementById('vs-hero-reflection-img');
  const heroFruitPrimary = document.getElementById('vs-hero-fruit-primary');
  const heroFruitSecondary = document.getElementById('vs-hero-fruit-secondary');
  const parallaxNodes = Array.from(detailHero?.querySelectorAll('[data-parallax]') || []);

  // Trade Drawer
  const drawer = document.getElementById('dk-drawer');
  const drawerProductInput = document.getElementById('dk-inq-product');
  const drawerForm = document.getElementById('dk-drawer-form');
  const drawerStatus = document.getElementById('dk-form-status');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(window.location.search);
  let currentBrandId = BRAND_CATALOG[params.get('brand')] ? params.get('brand') : 'juice-jelly';
  let activeFlavorIndex = -1;
  let isDetailOpen = false;
  let flipCleanupTimer = null;

  // Damped 3D Cursor Parallax State for Hero Floating Fruit & Crystal Ice
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let parallaxRaf = null;

  function runParallaxLoop() {
    if (!isDetailOpen || reducedMotion) {
      parallaxRaf = null;
      return;
    }
    currentX += (targetX - currentX) * 0.085;
    currentY += (targetY - currentY) * 0.085;
    const t = performance.now() * 0.0014;

    parallaxNodes.forEach((el, idx) => {
      const depth = parseFloat(el.dataset.parallax || '14');
      const driftY = Math.sin(t + idx * 1.35) * 6;
      const driftRot = Math.cos(t * 0.8 + idx) * 2.5;
      const px = currentX * depth;
      const py = currentY * depth + driftY;

      if (el.classList.contains('vs-hero-splash')) {
        el.style.transform = `translate3d(calc(-50% + ${px.toFixed(1)}px), ${py.toFixed(1)}px, 0)`;
      } else {
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${driftRot.toFixed(2)}deg)`;
      }
    });

    parallaxRaf = requestAnimationFrame(runParallaxLoop);
  }

  detailHero?.addEventListener('pointermove', (e) => {
    if (!isDetailOpen || reducedMotion) return;
    const rect = detailHero.getBoundingClientRect();
    targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  });

  detailHero?.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
  });

  // FLIP Animation Helper: Smoothly glides every .vs-col between full columns and right card deck
  function animateColsWithFlip(mutateDomFn) {
    const cols = Array.from(columnsEl?.querySelectorAll('.vs-col') || []);
    if (reducedMotion || cols.length === 0 || window.innerWidth <= 1080) {
      mutateDomFn();
      return;
    }

    if (flipCleanupTimer) {
      clearTimeout(flipCleanupTimer);
      cols.forEach((c) => {
        c.style.transition = '';
        c.style.transform = '';
      });
    }

    const firstRects = cols.map((el) => el.getBoundingClientRect());
    mutateDomFn();
    const lastRects = cols.map((el) => el.getBoundingClientRect());

    cols.forEach((el, idx) => {
      const first = firstRects[idx];
      const last = lastRects[idx];
      if (!last.width || !last.height) return;

      const dx = first.left - last.left;
      const dy = first.top - last.top;
      const sx = first.width / last.width;
      const sy = first.height / last.height;

      el.style.transition = 'none';
      el.style.transformOrigin = 'top left';
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
    });

    // Force single synchronous layout commit before launching GPU transition
    columnsEl.getBoundingClientRect();

    cols.forEach((el, idx) => {
      const delay = idx * 34;
      el.style.transition = `transform 0.78s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`;
      el.style.transform = '';
    });

    flipCleanupTimer = window.setTimeout(() => {
      cols.forEach((el) => {
        el.style.transition = '';
        el.style.transformOrigin = '';
        el.style.transform = '';
      });
      flipCleanupTimer = null;
    }, 860 + cols.length * 36);
  }

  function populateHero(flavor, brand, index) {
    if (!stageEl) return;

    stageEl.style.setProperty('--active-top', flavor.colTop);
    stageEl.style.setProperty('--active-mid', flavor.colMid);
    stageEl.style.setProperty('--active-soft', flavor.colSoft);

    // Reset staggered reveal classes to replay silky entrance
    detailCopy?.classList.remove('is-revealed');
    detailVisual?.classList.remove('is-revealed');

    if (detailBrand) detailBrand.textContent = brand.name;
    if (detailTitle) detailTitle.textContent = flavor.name;
    if (detailSpec) detailSpec.textContent = flavor.specValue;
    if (detailDesc) detailDesc.textContent = flavor.desc;
    if (detailCounter) {
      const curr = String(index + 1).padStart(2, '0');
      const total = String(brand.flavors.length).padStart(2, '0');
      detailCounter.textContent = `${curr} / ${total}`;
    }

    if (detailPills) {
      const chips = flavor.tagline.split('·').map((s) => s.trim()).filter(Boolean);
      detailPills.innerHTML = chips.map((c) => `<span class="vs-detail-pill">${c}</span>`).join('');
    }

    if (heroImg) {
      heroImg.src = flavor.image;
      heroImg.alt = `${brand.name} — ${flavor.name}`;
    }
    if (heroReflectionImg) {
      heroReflectionImg.src = flavor.image;
    }

    if (heroFruitPrimary) {
      heroFruitPrimary.src = flavor.fruitPrimary;
      heroFruitPrimary.classList.toggle('vs-fruit-blue-tint', Boolean(flavor.fruitTintClass));
    }
    if (heroFruitSecondary) {
      heroFruitSecondary.src = flavor.fruitSecondary || flavor.fruitPrimary;
      heroFruitSecondary.classList.toggle('vs-fruit-blue-tint', Boolean(flavor.fruitTintClass));
    }

    // Trigger silk reveal on next frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        detailCopy?.classList.add('is-revealed');
        detailVisual?.classList.add('is-revealed');
      });
    });
  }

  function openDetail(index) {
    const brand = BRAND_CATALOG[currentBrandId];
    if (!brand || !brand.flavors[index]) return;

    const flavor = brand.flavors[index];
    const wasOpen = isDetailOpen;
    activeFlavorIndex = index;
    isDetailOpen = true;

    const applyState = () => {
      stageEl?.classList.add('is-detail-open');
      detailHero?.setAttribute('aria-hidden', 'false');
      Array.from(columnsEl?.querySelectorAll('.vs-col') || []).forEach((col, i) => {
        col.classList.toggle('is-selected', i === index);
        col.setAttribute('aria-pressed', i === index ? 'true' : 'false');
      });
    };

    if (!wasOpen) {
      animateColsWithFlip(applyState);
    } else {
      applyState();
    }

    populateHero(flavor, brand, index);

    if (!parallaxRaf && !reducedMotion) {
      parallaxRaf = requestAnimationFrame(runParallaxLoop);
    }
  }

  function closeDetail() {
    if (!isDetailOpen) return;
    isDetailOpen = false;
    activeFlavorIndex = -1;
    targetX = 0;
    targetY = 0;

    detailCopy?.classList.remove('is-revealed');
    detailVisual?.classList.remove('is-revealed');

    animateColsWithFlip(() => {
      stageEl?.classList.remove('is-detail-open');
      detailHero?.setAttribute('aria-hidden', 'true');
      Array.from(columnsEl?.querySelectorAll('.vs-col') || []).forEach((col) => {
        col.classList.remove('is-selected');
        col.setAttribute('aria-pressed', 'false');
      });
    });
  }

  function openDrawer(prefillText) {
    if (!drawer) return;
    const brand = BRAND_CATALOG[currentBrandId];
    if (drawerProductInput) {
      drawerProductInput.value = prefillText || `${brand.name} — Full Lineup`;
    }
    if (drawerStatus) drawerStatus.textContent = '';
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function loadBrand(brandId) {
    const brand = BRAND_CATALOG[brandId] || BRAND_CATALOG['juice-jelly'];
    currentBrandId = brand.id;

    // Reset detail mode cleanly when switching brands
    if (isDetailOpen) {
      isDetailOpen = false;
      activeFlavorIndex = -1;
      stageEl?.classList.remove('is-detail-open');
      detailHero?.setAttribute('aria-hidden', 'true');
      detailCopy?.classList.remove('is-revealed');
      detailVisual?.classList.remove('is-revealed');
    }

    brandButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.brandSwitch === brand.id);
    });

    if (crestBrandEl) crestBrandEl.textContent = brand.name;
    if (stackKickerEl) stackKickerEl.textContent = `${brand.shortName} LINEUP`;

    if (columnsEl) {
      columnsEl.innerHTML = '';

      brand.flavors.forEach((flavor, idx) => {
        const col = document.createElement('article');
        col.className = 'vs-col';
        col.tabIndex = 0;
        col.setAttribute('role', 'button');
        col.setAttribute('aria-pressed', 'false');
        col.setAttribute('aria-label', `${brand.name} — ${flavor.name}. Click to explore.`);
        col.style.setProperty('--col-top', flavor.colTop);
        col.style.setProperty('--col-mid', flavor.colMid);
        col.style.setProperty('--col-soft', flavor.colSoft);

        const tintCls = flavor.fruitTintClass ? ` ${flavor.fruitTintClass}` : '';
        const numLabel = String(idx + 1).padStart(2, '0');

        col.innerHTML = `
          <div class="vs-top-art" aria-hidden="true">
            <img src="${flavor.fruitPrimary}" alt="" class="vs-fruit-primary${tintCls}" decoding="async" />
          </div>

          <img src="${ICE_A}" alt="" class="vs-ice vs-ice--upper" aria-hidden="true" decoding="async" />
          <img src="${ICE_B}" alt="" class="vs-ice vs-ice--mid" aria-hidden="true" decoding="async" />

          <div class="vs-vertical-text" aria-hidden="true">
            <span class="vs-brand-vert">${brand.shortName}</span>
            <span class="vs-flavor-vert">${flavor.name}</span>
          </div>

          <img src="${WATER_SPLASH}" alt="" class="vs-col-splash" aria-hidden="true" decoding="async" />
          <img src="${flavor.fruitSecondary || flavor.fruitPrimary}" alt="" class="vs-fruit-base${tintCls}" aria-hidden="true" decoding="async" />
          <img src="${ICE_B}" alt="" class="vs-ice vs-ice--base-l" aria-hidden="true" decoding="async" />
          <img src="${ICE_A}" alt="" class="vs-ice vs-ice--base-r" aria-hidden="true" decoding="async" />

          <!-- Compact Stacked-Card Metadata (Shown when cards stack on right) -->
          <div class="vs-card-meta">
            <div class="vs-card-top-row">
              <span class="vs-card-num">${numLabel}</span>
              <span class="vs-card-viewing">Viewing</span>
            </div>
            <span class="vs-card-title">${flavor.name}</span>
            <span class="vs-card-spec">${flavor.specValue}</span>
          </div>

          <div class="vs-product-zone">
            <div class="vs-product-standing">
              <img src="${flavor.image}" alt="${brand.name} — ${flavor.name}" class="vs-product-img" decoding="async" />
            </div>
            <div class="vs-contact-shadow" aria-hidden="true"></div>
            <div class="vs-reflection-wrap" aria-hidden="true">
              <img src="${flavor.image}" alt="" class="vs-reflection-img" decoding="async" />
            </div>
          </div>

          <button type="button" class="vs-col-cta">Explore Flavor</button>
        `;

        col.querySelector('.vs-col-cta')?.addEventListener('click', (e) => {
          e.stopPropagation();
          openDetail(idx);
        });

        col.addEventListener('click', () => openDetail(idx));
        col.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openDetail(idx);
          }
        });

        columnsEl.appendChild(col);
      });
    }

    const nextUrl = `${window.location.pathname}?brand=${brand.id}`;
    window.history.replaceState(null, '', nextUrl);
    document.title = `${brand.name} — Agro Thai Foods`;
  }

  backBtn?.addEventListener('click', closeDetail);

  detailNext?.addEventListener('click', () => {
    const brand = BRAND_CATALOG[currentBrandId];
    if (!brand) return;
    const nextIdx = (activeFlavorIndex + 1) % brand.flavors.length;
    openDetail(nextIdx);
  });

  detailCta?.addEventListener('click', () => {
    const brand = BRAND_CATALOG[currentBrandId];
    const flavor = brand?.flavors[activeFlavorIndex];
    const label = flavor ? `${brand.name} — ${flavor.name}` : brand?.name;
    openDrawer(label);
  });

  brandButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.brandSwitch;
      if (target && target !== currentBrandId) {
        loadBrand(target);
      } else if (isDetailOpen) {
        closeDetail();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (drawer?.classList.contains('is-open')) {
        closeDrawer();
      } else if (isDetailOpen) {
        closeDetail();
      }
    } else if (isDetailOpen && !drawer?.classList.contains('is-open')) {
      const brand = BRAND_CATALOG[currentBrandId];
      if (!brand) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        openDetail((activeFlavorIndex + 1) % brand.flavors.length);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        openDetail((activeFlavorIndex - 1 + brand.flavors.length) % brand.flavors.length);
      }
    }
  });

  document.querySelectorAll('[data-open-drawer]').forEach((el) => el.addEventListener('click', () => openDrawer()));
  document.querySelectorAll('[data-close-drawer]').forEach((el) => el.addEventListener('click', closeDrawer));

  drawerForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (drawerStatus) {
      drawerStatus.textContent =
        'Thank you! Your inquiry has been recorded — our Agro Thai Foods trade desk will reach out shortly.';
    }
    const savedProduct = drawerProductInput?.value || '';
    drawerForm.reset();
    if (drawerProductInput) drawerProductInput.value = savedProduct;
  });

  loadBrand(currentBrandId);
}

document.addEventListener('DOMContentLoaded', initVerticalSplitShowcase);
