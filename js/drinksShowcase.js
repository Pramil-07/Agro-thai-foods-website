/**
 * Agro Thai Foods — Luxury Vertical Split-Column Flavor Studio (drinks.html)
 * Real photorealistic fruit & crystal ice cutouts, flush glossy studio floor
 * reflections, click-to-stack right-side vertical card deck with FLIP silk
 * transitions, staggered editorial reveals, and damped cursor parallax.
 */

const ICE_A = './assets/fruits/drinks/ice-cube-a.webp';
const ICE_B = './assets/fruits/drinks/ice-cube-b.webp';
const WATER_SPLASH = './assets/fruits/drinks/water-splash.webp';

const BRAND_STORY_META = {
  'juice-jelly': {
    cream: '#fff7e8',
    band: '#0c7a62',
    pastel: '#9ee2c8',
    cta: '#fde047',
    visualGrad: 'linear-gradient(155deg, #f5b982 0%, #e73257 100%)',
    trioIndices: [0, 1, 3],
    subtitle: '25% real tropical fruit juice paired with tender, chewy Nata De Coco cubes — crafted for chilled, playful refreshment.',
    cardTitle: 'Real Fruit Juice + Chewy Nata De Coco',
    cardSub: 'A playful Thai-crafted fruit drink built for instant shelf appeal, chilled cafe pours, and all-age refreshment across Nepal.',
    col1: [
      { icon: './assets/fruits/drinks/cut-pink-guava.webp', text: '25% real tropical fruit juice' },
      { icon: './assets/fruits/drinks/cut-litchi.webp', text: 'Tender Nata De Coco jelly cubes' },
      { icon: ICE_A, text: 'Smooth, non-carbonated chill' },
    ],
    col2: [
      { icon: './assets/fruits/drinks/cut-mango.webp', text: '24 × 250ml wide-mouth PET case' },
      { icon: ICE_B, text: 'Best served chilled at 4°C' },
      { icon: './assets/fruits/drinks/cut-grapes.webp', text: '77-district cold-store reach' },
    ],
    badge: 'Serve Ice-Cold · 4°C',
    accordion: [
      { icon: './assets/fruits/drinks/cut-pink-guava.webp', title: '25% Real Fruit Juice', body: 'Blended with aromatic tropical fruit concentrates for vibrant natural flavor in every chilled pour.' },
      { icon: './assets/fruits/drinks/cut-litchi.webp', title: 'Chewy Nata De Coco Cubes', body: 'Bouncy, tender coconut jelly bites suspended throughout the bottle for a signature playful texture.' },
      { icon: './assets/fruits/drinks/cut-mango.webp', title: 'Retail Case Pack & Mixed Orders', body: '24 × 250ml bottles per tray. Mixed-flavor tasting cases available for cafes, marts, and distributors.' },
      { icon: ICE_A, title: '77-District Cold-Store Reach', body: 'Direct dispatch from Agro Thai Foods cold-store hubs across Nepal with fast restock turnaround.' },
    ],
  },
  bambam: {
    cream: '#eef8ff',
    band: '#075985',
    pastel: '#7dd3fc',
    cta: '#fde047',
    visualGrad: 'linear-gradient(155deg, #38bdf8 0%, #0284c7 100%)',
    trioIndices: [0, 2, 1],
    subtitle: 'Rapid-replenishment 500ml electrolyte hydration in four bold fruit flavors — engineered for heat, trails, and nonstop motion.',
    cardTitle: 'Fast Electrolytes, Zero Heavy Aftertaste',
    cardSub: 'Light, crisp hydration in an ergonomic 500ml bottle designed for athletes, summer heat, and high-turnover retail chillers.',
    col1: [
      { icon: './assets/fruits/drinks/cut-blue-raspberry.webp', text: 'Balanced rapid-hydration electrolytes' },
      { icon: './assets/fruits/drinks/cut-strawberry.webp', text: 'Crisp fruit-forward refreshment' },
      { icon: ICE_A, text: 'Clean, light crushable finish' },
    ],
    col2: [
      { icon: './assets/fruits/drinks/cut-citrus.webp', text: '12 × 500ml ergonomic PET case' },
      { icon: ICE_B, text: 'Serve ice-cold at 3–5°C' },
      { icon: './assets/fruits/drinks/cut-grapes.webp', text: '77-district gym & retail reach' },
    ],
    badge: '500ml Electrolytes · 3–5°C',
    accordion: [
      { icon: './assets/fruits/drinks/cut-blue-raspberry.webp', title: 'Rapid Electrolyte Blend', body: 'Formulated to replenish hydration quickly during workouts, treks, and hot afternoons.' },
      { icon: './assets/fruits/drinks/cut-citrus.webp', title: 'Ergonomic 500ml Grip Bottle', body: 'Generous half-liter pour built for gyms, trails, and grab-and-go retail coolers.' },
      { icon: './assets/fruits/drinks/cut-strawberry.webp', title: 'Wholesale Case & Tasting Packs', body: '12 × 500ml retail cases with mixed-flavor tasting packs available for new trade partners.' },
      { icon: ICE_A, title: 'Nationwide Cold-Store Dispatch', body: 'Reliable stock coverage across all 77 districts of Nepal through Agro Thai Foods.' },
    ],
  },
  'max-tiger': {
    cream: '#fffbeb',
    band: '#1e293b',
    pastel: '#fde68a',
    cta: '#facc15',
    visualGrad: 'linear-gradient(155deg, #f4c414 0%, #d97706 100%)',
    trioIndices: [1, 0, 2],
    subtitle: 'Thai-precision taurine and B-vitamin energy in our signature 330ml Big Can (+80ml extra) for relentless endurance.',
    cardTitle: '330ml Big Can · +80ml Extra Charge',
    cardSub: 'Crafted with 1,000mg taurine and B-group vitamins to keep drivers, builders, and night owls sharp past the final mile.',
    col1: [
      { icon: './assets/fruits/drinks/cut-citrus.webp', text: '1,000mg pure taurine per can' },
      { icon: './assets/fruits/drinks/cut-tropical.webp', text: 'Vitamin B3, B5, B6 & B12 complex' },
      { icon: ICE_A, text: 'Sharp, lasting alpine carbonation' },
    ],
    col2: [
      { icon: './assets/fruits/classic.png', text: '24 × 330ml Big Can / 250ml trays' },
      { icon: ICE_B, text: 'Best served chilled at 4°C' },
      { icon: './assets/fruits/lite.png', text: 'High-velocity 77-district reach' },
    ],
    badge: '330ml Big Can · +80ml Extra',
    accordion: [
      { icon: './assets/fruits/drinks/cut-citrus.webp', title: '1,000mg Taurine + B-Vitamins', body: 'Balanced functional energy engineered with Thai formulation precision for clean endurance.' },
      { icon: './assets/fruits/classic.png', title: '330ml Big Can Value (+80ml Bonus)', body: '32% more volume than standard 250ml cans — delivering standout consumer value on shelves.' },
      { icon: './assets/fruits/drinks/cut-tropical.webp', title: 'Trade Trays & Distributor Pricing', body: '24-can aluminum trays engineered for high-velocity highway, retail, and hospitality channels.' },
      { icon: ICE_A, title: '77-District Cold-Store Reach', body: 'Backed by Agro Thai Foods logistics for uninterrupted nationwide stock availability.' },
    ],
  },
  xtreme: {
    cream: '#eff6ff',
    band: '#0f2366',
    pastel: '#93c5fd',
    cta: '#fde047',
    visualGrad: 'linear-gradient(155deg, #2554e8 0%, #091547 100%)',
    trioIndices: [1, 0, 4],
    subtitle: 'Nepal’s flagship 330ml carbonated energy lineup — 105mg caffeine, 1,000mg taurine, and six electric fruit editions.',
    cardTitle: 'Six Electric Editions, One Iconic Charge',
    cardSub: 'From Royal Blue Classic Citrus to Green Maniac, Shrek Attack, and Rasp & Furious — built for gaming, concerts, sports, and everyday clarity.',
    col1: [
      { icon: './assets/fruits/drinks/cut-citrus.webp', text: '105mg caffeine + 1,000mg taurine' },
      { icon: './assets/fruits/drinks/cut-green-apple.webp', text: 'Essential B-group vitamin blend' },
      { icon: './assets/fruits/drinks/cut-tropical.webp', text: '6 distinct high-impact fruit editions' },
    ],
    col2: [
      { icon: './assets/fruits/drinks/cut-strawberry.webp', text: '24 × 330ml sleek aluminum trays' },
      { icon: ICE_B, text: 'Best served ice-cold at 4°C' },
      { icon: ICE_A, text: 'Flagship visibility across 77 districts' },
    ],
    badge: '105mg Caffeine · 330ml Can',
    accordion: [
      { icon: './assets/fruits/drinks/cut-citrus.webp', title: '105mg Caffeine & 1,000mg Taurine', body: 'Instant mental focus and sustained physical drive backed by Thai beverage formulation.' },
      { icon: './assets/fruits/drinks/cut-green-apple.webp', title: 'Six Flagship Flavor Worlds', body: 'Classic Xtreme, Green Maniac, Tropical Punch, Shrek Attack, Rasp & Furious, and Xtremely Light.' },
      { icon: './assets/fruits/drinks/cut-tropical.webp', title: 'Event, Retail & Mixed Case Supply', body: '24 × 330ml trays with mixed-edition tasting cases for retailers, esports venues, and events.' },
      { icon: ICE_A, title: '77-District Cold-Store Network', body: 'Nationwide cold-chain readiness across Nepal from Agro Thai Foods.' },
    ],
  },
};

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
        image: './assets/products/juice%20jelly/pink-guava.webp',
        imgScale: 1.03,
        imgOffsetY: 3.4,
        colTop: '#e73257',
        colMid: '#f26a86',
        colSoft: '#fde9ee',
        fruitPrimary: './assets/fruits/drinks/pink-guava.webp',
        fruitCut: './assets/fruits/drinks/cut-pink-guava.webp',
        fruitSecondary: './assets/fruits/drinks/cut-pink-guava.webp',
      },
      {
        id: 'mango',
        name: 'GOLDEN MANGO',
        tagline: '25% REAL FRUIT JUICE · NATA DE COCO · GOLDEN NECTAR',
        desc: 'Rich, sun-ripened golden mango nectar packed with plump Nata De Coco jelly cubes — an instant tropical crowd favorite for all ages.',
        specValue: '25% Real Fruit Juice · Nata De Coco',
        image: './assets/products/juice%20jelly/mango.webp',
        imgScale: 1.03,
        imgOffsetY: 3.4,
        colTop: '#f5cd19',
        colMid: '#f8de57',
        colSoft: '#fef9de',
        fruitPrimary: './assets/fruits/drinks/mango.webp',
        fruitCut: './assets/fruits/drinks/cut-mango.webp',
        fruitSecondary: './assets/fruits/drinks/cut-mango.webp',
      },
      {
        id: 'litchi',
        name: 'FLORAL LITCHI',
        tagline: '25% REAL FRUIT JUICE · NATA DE COCO · FLORAL COOL',
        desc: 'Aromatic, delicately sweet summer litchi nectar paired with cool, bouncy Nata De Coco cubes — light, fragrant, and endlessly sippable.',
        specValue: '25% Real Fruit Juice · Nata De Coco',
        image: './assets/products/juice%20jelly/litchi.webp',
        imgScale: 1.03,
        imgOffsetY: 3.4,
        colTop: '#f5b982',
        colMid: '#f9cfa6',
        colSoft: '#fef4ea',
        fruitPrimary: './assets/fruits/drinks/litchi.webp',
        fruitCut: './assets/fruits/drinks/cut-litchi.webp',
        fruitSecondary: './assets/fruits/drinks/cut-litchi.webp',
      },
      {
        id: 'grapes',
        name: 'SWEET GRAPES',
        tagline: '25% REAL FRUIT JUICE · NATA DE COCO · VINEYARD SWEET',
        desc: 'Juicy purple grape refreshment bursting with real fruit character and springy Nata De Coco jelly bites in every satisfying sip.',
        specValue: '25% Real Fruit Juice · Nata De Coco',
        image: './assets/products/juice%20jelly/grapes.webp',
        imgScale: 1.03,
        imgOffsetY: 3.4,
        colTop: '#7f3ea3',
        colMid: '#a46cc5',
        colSoft: '#f2e8f9',
        fruitPrimary: './assets/fruits/shrek.png',
        fruitCut: './assets/fruits/drinks/cut-grapes.webp',
        fruitSecondary: './assets/fruits/drinks/cut-grapes.webp',
      },
      {
        id: 'blackcurrant',
        name: 'BLACKCURRANT',
        tagline: '25% REAL FRUIT JUICE · NATA DE COCO · ELECTRIC BERRY',
        desc: 'Bold, electric-blue blackcurrant fruit juice balanced with juicy Nata De Coco bites — deep berry flavor with a crisp, memorable finish.',
        specValue: '25% Real Fruit Juice · Nata De Coco',
        image: './assets/products/juice%20jelly/blackcurrant.webp',
        imgScale: 1.03,
        imgOffsetY: 2.4,
        colTop: '#2563eb',
        colMid: '#5b90f5',
        colSoft: '#e8f0fe',
        fruitPrimary: './assets/fruits/drinks/blackcurrant.webp',
        fruitCut: './assets/fruits/drinks/cut-grapes.webp',
        fruitSecondary: './assets/fruits/drinks/cut-grapes.webp',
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
        image: './assets/products/bambam/strawberry-watermelon.webp',
        imgScale: 0.99,
        imgOffsetY: 2.0,
        colTop: '#e73257',
        colMid: '#f36d89',
        colSoft: '#fde8ed',
        fruitPrimary: './assets/fruits/drinks/watermelon.webp',
        fruitCut: './assets/fruits/drinks/cut-strawberry.webp',
        fruitSecondary: './assets/fruits/drinks/strawberry.webp',
      },
      {
        id: 'lemon-lime',
        name: 'LEMON LIME',
        tagline: 'ZESTY CITRUS SNAP · BEAT THE HEAT · 500ML PET',
        desc: 'Bright orchard lemon and sharp lime acidity engineered to cut straight through heat and fatigue with maximum thirst-quenching crispness.',
        specValue: '500 ml PET · Electrolytes',
        image: './assets/products/bambam/lemon-lime.webp',
        imgScale: 1.01,
        imgOffsetY: 3.9,
        colTop: '#78b81e',
        colMid: '#a4d952',
        colSoft: '#f0fae0',
        fruitPrimary: './assets/fruits/drinks/lime.webp',
        fruitCut: './assets/fruits/drinks/cut-citrus.webp',
        fruitSecondary: './assets/fruits/lite.png',
      },
      {
        id: 'blue-raspberry',
        name: 'BLUE RASPBERRY',
        tagline: '500ML ELECTROLYTES · INSTANT COOL · STAY READY',
        desc: 'Electric tangy raspberry meets rapid-replenishment electrolytes — crafted for athletes, trails, and sun-drenched days across Nepal.',
        specValue: '500 ml PET · Electrolytes',
        image: './assets/products/bambam/bambam.webp',
        imgScale: 1.0,
        imgOffsetY: 0.4,
        colTop: '#0284c7',
        colMid: '#38bdf8',
        colSoft: '#e4f6fe',
        fruitPrimary: './assets/fruits/drinks/blue-raspberry.webp',
        fruitCut: './assets/fruits/drinks/cut-blue-raspberry.webp',
        fruitSecondary: './assets/fruits/drinks/cut-blue-raspberry.webp',
      },
      {
        id: 'grape-berry-candy',
        name: 'GRAPE BERRY',
        tagline: 'CONCORD GRAPE · WILD BERRY POP · 500ML PET',
        desc: 'Deep purple grape richness layered with playful wild-berry candy sweetness — an unapologetically fun electrolyte hit built to stand out.',
        specValue: '500 ml PET · Electrolytes',
        image: './assets/products/bambam/grape-berry.webp',
        imgScale: 1.0,
        imgOffsetY: 3.0,
        colTop: '#7f3ea3',
        colMid: '#a870c7',
        colSoft: '#f3e9fa',
        fruitPrimary: './assets/fruits/shrek.png',
        fruitCut: './assets/fruits/drinks/cut-grapes.webp',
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
        name: 'BIG CAN 330ML',
        tagline: '330ML BIG CAN · +80ML EXTRA · THAI PRECISION',
        desc: 'An unapologetic golden citrus taurine surge engineered in our signature 330ml Big Can (+80ml extra) for long drives, late nights, and relentless endurance.',
        specValue: '330 ml Big Can · +80 ml Extra',
        image: './assets/products/maxTiger/max-tiger-big-330.webp',
        imgScale: 0.94,
        imgOffsetY: 0,
        colTop: '#f4c414',
        colMid: '#f8da5e',
        colSoft: '#fef9e0',
        fruitPrimary: './assets/fruits/classic.png',
        fruitCut: './assets/fruits/drinks/cut-citrus.webp',
        fruitSecondary: './assets/fruits/lite.png',
      },
      {
        id: 'big-can-extra',
        name: 'CLASSIC 330ML',
        tagline: 'ROYAL BLUE EDITION · STAY CHARGED · GO FURTHER',
        desc: 'Our sleek Royal Blue 330ml Max Tiger Classic can — locking in sharp alpine carbonation and sustained taurine focus well past the final whistle.',
        specValue: '330 ml Classic · 1,000mg Taurine',
        image: './assets/products/maxTiger/max-tiger-classic-330.webp',
        imgScale: 1.0,
        imgOffsetY: 2.2,
        colTop: '#1d4ed8',
        colMid: '#5282f2',
        colSoft: '#e8f0fe',
        fruitPrimary: './assets/fruits/drinks/lime.webp',
        fruitCut: './assets/fruits/drinks/cut-citrus.webp',
        fruitSecondary: './assets/fruits/lite.png',
      },
      {
        id: 'taurine-vitamins',
        name: 'CLASSIC 250ML',
        tagline: 'TAURINE + B3 · B5 · B6 · B12 · 77 DISTRICTS',
        desc: 'Balanced with essential B-group vitamins and pure taurine to vitalize body and mind — crisp, clean focus in our iconic 250ml chilled can.',
        specValue: '250 ml Classic · B-Vitamins',
        image: './assets/products/maxTiger/max-tiger-250-chilled.webp',
        imgScale: 0.78,
        imgOffsetY: 0,
        colTop: '#dc2626',
        colMid: '#ef5b5b',
        colSoft: '#fde9e9',
        fruitPrimary: './assets/fruits/tropical.png',
        fruitCut: './assets/fruits/drinks/cut-tropical.webp',
        fruitSecondary: './assets/fruits/drinks/cut-strawberry.webp',
      },
    ],
  },

  xtreme: {
    id: 'xtreme',
    name: 'Xtreme Energy Drink',
    shortName: 'XTREME',
    flavors: [
      {
        id: 'classic-xtreme',
        name: 'CLASSIC XTREME',
        tagline: '330ML CAN · 105MG CAFFEINE · 1,000MG TAURINE',
        desc: 'Nepal’s iconic Royal Blue Classic Citrus edition — sweet, crisp carbonated citrus with taurine, caffeine, and B-vitamins for instant focus.',
        specValue: '330 ml Can · Classic Citrus',
        image: './assets/products/xtreme/xtreme-classic.webp',
        imgScale: 1.245,
        imgOffsetY: 11.6,
        colTop: '#132ea3',
        colMid: '#2554e8',
        colSoft: '#e8effe',
        fruitPrimary: './assets/fruits/classic.png',
        fruitCut: './assets/fruits/drinks/cut-citrus.webp',
        fruitSecondary: './assets/fruits/lite.png',
      },
      {
        id: 'green-maniac',
        name: 'GREEN MANIAC',
        tagline: '330ML CAN · GREEN APPLE · 1,000MG TAURINE',
        desc: 'Crisp orchard green apple infused into high-pressure carbonation for sharp, tangy refreshment and relentless afternoon stamina.',
        specValue: '330 ml Can · Green Apple',
        image: './assets/products/xtreme/green-maniac.webp',
        imgScale: 1.089,
        imgOffsetY: 4.1,
        colTop: '#1f8a3d',
        colMid: '#52c462',
        colSoft: '#eafae9',
        fruitPrimary: './assets/fruits/green.png',
        fruitCut: './assets/fruits/drinks/cut-green-apple.webp',
        fruitSecondary: './assets/fruits/drinks/cut-green-apple.webp',
      },
      {
        id: 'tropical-punch',
        name: 'TROPICAL PUNCH',
        tagline: '330ML CAN · GRAPEFRUIT & PINEAPPLE · THAI PRECISION',
        desc: 'Bright ruby grapefruit layered over sun-ripened tropical pineapple — a bold tribute to Agro Thai’s beverage mastery.',
        specValue: '330 ml Can · Grapefruit & Pineapple',
        image: './assets/products/xtreme/tropical-punch.webp',
        imgScale: 1.111,
        imgOffsetY: 1.9,
        colTop: '#dd502a',
        colMid: '#f29f3d',
        colSoft: '#fef3e5',
        fruitPrimary: './assets/fruits/tropical.png',
        fruitCut: './assets/fruits/drinks/cut-tropical.webp',
        fruitSecondary: './assets/fruits/drinks/cut-mango.webp',
      },
      {
        id: 'shrek-attack',
        name: 'SHREK ATTACK',
        tagline: '330ML CAN · MUSCAT GRAPE · 1,000MG TAURINE',
        desc: 'Deep aromatic Muscat grape with lush sweetness and an unmistakable electric finish crafted to stand apart across Nepal.',
        specValue: '330 ml Can · Muscat Grape',
        image: './assets/products/xtreme/shrek-attack.webp',
        imgScale: 1.127,
        imgOffsetY: 3.2,
        colTop: '#6d28d9',
        colMid: '#9f67f0',
        colSoft: '#f2ebfe',
        fruitPrimary: './assets/fruits/shrek.png',
        fruitCut: './assets/fruits/drinks/cut-grapes.webp',
        fruitSecondary: './assets/fruits/drinks/cut-grapes.webp',
      },
      {
        id: 'rasp-furious',
        name: 'RASP & FURIOUS',
        tagline: '330ML CAN · BOLD RASPBERRY · 1,000MG TAURINE',
        desc: 'Tart, juicy crimson raspberry charged with full taurine and B-vitamin intensity for a fast, fearless flavor rush.',
        specValue: '330 ml Can · Bold Raspberry',
        image: './assets/products/xtreme/rasp-furious.webp',
        imgScale: 1.163,
        imgOffsetY: 6.7,
        colTop: '#c81450',
        colMid: '#f24b82',
        colSoft: '#fde9f0',
        fruitPrimary: './assets/fruits/rasp.png',
        fruitCut: './assets/fruits/drinks/cut-strawberry.webp',
        fruitSecondary: './assets/fruits/drinks/strawberry.webp',
      },
      {
        id: 'xtremely-light',
        name: 'XTREMELY LIGHT',
        tagline: '330ML CAN · CRISP LIGHT CITRUS · 95MG CAFFEINE',
        desc: 'Weightless, ultra-clean citrus refreshment — full functional focus in a lighter, ultra-crisp 330ml pour.',
        specValue: '330 ml Can · Crisp Light Citrus',
        image: './assets/products/xtreme/xtremely-light.webp',
        imgScale: 0.997,
        imgOffsetY: 0.1,
        colTop: '#2678a8',
        colMid: '#6bb8de',
        colSoft: '#eaf6fc',
        fruitPrimary: './assets/fruits/lite.png',
        fruitCut: './assets/fruits/drinks/cut-citrus.webp',
        fruitSecondary: './assets/fruits/drinks/lime.webp',
      },
    ],
  },
};

function initVerticalSplitShowcase() {
  const stageEl = document.getElementById('vs-stage');
  const columnsEl = document.getElementById('vs-columns');
  const crestBrandEl = document.getElementById('vs-crest-brand');
  const brandButtons = Array.from(document.querySelectorAll('[data-brand-switch]'));

  // Editorial Detail Stage & Hero Product Elements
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
  const heroFruitCut = document.getElementById('vs-hero-fruit-cut');
  const heroFruitSecondary = document.getElementById('vs-hero-fruit-secondary');
  const parallaxNodes = Array.from(detailHero?.querySelectorAll('[data-parallax]') || []);

  // Brand-Adaptive 3-Band Storytelling Elements
  const brandStoryEl = document.getElementById('vs-brand-story');
  const trioTitleEl = document.getElementById('vs-trio-title');
  const trioSubEl = document.getElementById('vs-trio-sub');
  const trioImgLeft = document.getElementById('vs-trio-img-left');
  const trioImgCenter = document.getElementById('vs-trio-img-center');
  const trioImgRight = document.getElementById('vs-trio-img-right');
  const trioFruitLeft = document.getElementById('vs-trio-fruit-left');
  const trioFruitRight = document.getElementById('vs-trio-fruit-right');

  const cardTitleEl = document.getElementById('vs-card-title');
  const cardSubEl = document.getElementById('vs-card-sub');
  const frameCol1El = document.getElementById('vs-frame-col1');
  const frameCol2El = document.getElementById('vs-frame-col2');
  const frameFlavorsEl = document.getElementById('vs-frame-flavors');
  const tradeCtaEl = document.getElementById('vs-trade-cta');

  const accBottleEl = document.getElementById('vs-acc-bottle');
  const accFruitTlEl = document.getElementById('vs-acc-fruit-tl');
  const accFruitBrEl = document.getElementById('vs-acc-fruit-br');
  const accBadgeEl = document.getElementById('vs-acc-badge');
  const accListEl = document.getElementById('vs-acc-list');

  function applyProductScaleVars(el, flavor) {
    if (!el || !flavor) return;
    el.style.setProperty('--img-scale', String(flavor.imgScale ?? 1));
    el.style.setProperty('--img-offset-y', `${flavor.imgOffsetY ?? 0}%`);
  }

  function renderBrandStory(brand) {
    const meta = BRAND_STORY_META[brand.id] || BRAND_STORY_META['juice-jelly'];
    if (brandStoryEl) {
      brandStoryEl.style.setProperty('--story-cream', meta.cream);
      brandStoryEl.style.setProperty('--story-band', meta.band);
      brandStoryEl.style.setProperty('--story-pastel', meta.pastel);
      brandStoryEl.style.setProperty('--story-cta', meta.cta);
      brandStoryEl.style.setProperty('--story-visual-grad', meta.visualGrad);
    }

    const [iL, iC, iR] = meta.trioIndices;
    const fLeft = brand.flavors[iL] || brand.flavors[0];
    const fCenter = brand.flavors[iC] || brand.flavors[0];
    const fRight = brand.flavors[iR] || brand.flavors[brand.flavors.length - 1];

    if (trioTitleEl) trioTitleEl.textContent = `What's in ${brand.shortName}?`;
    if (trioSubEl) trioSubEl.textContent = meta.subtitle;

    if (trioImgLeft) {
      trioImgLeft.src = fLeft.image;
      trioImgLeft.alt = `${brand.name} — ${fLeft.name}`;
      applyProductScaleVars(trioImgLeft, fLeft);
    }
    if (trioImgCenter) {
      trioImgCenter.src = fCenter.image;
      trioImgCenter.alt = `${brand.name} — ${fCenter.name}`;
      applyProductScaleVars(trioImgCenter, fCenter);
    }
    if (trioImgRight) {
      trioImgRight.src = fRight.image;
      trioImgRight.alt = `${brand.name} — ${fRight.name}`;
      applyProductScaleVars(trioImgRight, fRight);
    }
    if (trioFruitLeft) trioFruitLeft.src = fLeft.fruitCut || fLeft.fruitPrimary;
    if (trioFruitRight) trioFruitRight.src = fRight.fruitCut || fRight.fruitPrimary;

    if (cardTitleEl) cardTitleEl.textContent = meta.cardTitle;
    if (cardSubEl) cardSubEl.textContent = meta.cardSub;

    const renderList = (items) =>
      items
        .map(
          (row) => `
            <li>
              <span class="vs-frame-icon"><img src="${row.icon}" alt="" decoding="async" /></span>
              <span>${row.text}</span>
            </li>
          `
        )
        .join('');

    if (frameCol1El) frameCol1El.innerHTML = renderList(meta.col1);
    if (frameCol2El) frameCol2El.innerHTML = renderList(meta.col2);

    if (frameFlavorsEl) {
      frameFlavorsEl.innerHTML = brand.flavors
        .map(
          (fl, idx) => `
            <button type="button" class="vs-flavor-chip" data-story-flavor="${idx}">
              <span class="vs-flavor-chip-img">
                <img src="${fl.fruitCut || fl.fruitPrimary}" alt="" decoding="async" />
              </span>
              <span>${fl.name}</span>
            </button>
          `
        )
        .join('');

      frameFlavorsEl.querySelectorAll('[data-story-flavor]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const idx = Number(chip.dataset.storyFlavor);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          openDetail(idx);
        });
      });
    }

    if (accBottleEl) {
      accBottleEl.src = fCenter.image;
      accBottleEl.alt = `${brand.name} — ${fCenter.name}`;
      applyProductScaleVars(accBottleEl, fCenter);
    }
    if (accFruitTlEl) accFruitTlEl.src = fCenter.fruitPrimary;
    if (accFruitBrEl) accFruitBrEl.src = fCenter.fruitCut || fCenter.fruitSecondary || fCenter.fruitPrimary;
    if (accBadgeEl) accBadgeEl.textContent = meta.badge;

    if (accListEl) {
      accListEl.innerHTML = meta.accordion
        .map(
          (item, idx) => `
            <div class="vs-acc-item ${idx === 0 ? 'is-open' : ''}">
              <button type="button" class="vs-acc-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                <span class="vs-acc-trigger-left">
                  <span class="vs-acc-icon"><img src="${item.icon}" alt="" decoding="async" /></span>
                  <span class="vs-acc-item-title">${item.title}</span>
                </span>
                <span class="vs-acc-chevron" aria-hidden="true">▾</span>
              </button>
              <div class="vs-acc-body">
                <div class="vs-acc-body-inner">
                  <p>${item.body}</p>
                </div>
              </div>
            </div>
          `
        )
        .join('');

      const accItems = Array.from(accListEl.querySelectorAll('.vs-acc-item'));
      accItems.forEach((item) => {
        const trigger = item.querySelector('.vs-acc-trigger');
        trigger?.addEventListener('click', () => {
          const wasOpen = item.classList.contains('is-open');
          accItems.forEach((other) => {
            other.classList.remove('is-open');
            other.querySelector('.vs-acc-trigger')?.setAttribute('aria-expanded', 'false');
          });
          if (!wasOpen) {
            item.classList.add('is-open');
            trigger.setAttribute('aria-expanded', 'true');
          }
        });
      });
    }
  }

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
  let switchTimer = null;
  let settleTimer = null;

  const STACK_ROTATIONS = [0, -1.0, -1.9, -2.7, -3.4, -4.0];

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

  function isDesktopStack() {
    return window.innerWidth > 1080;
  }

  function clearMotionTimers() {
    if (switchTimer) {
      clearTimeout(switchTimer);
      switchTimer = null;
    }
    if (settleTimer) {
      clearTimeout(settleTimer);
      settleTimer = null;
    }
  }

  function getCols() {
    return Array.from(columnsEl?.querySelectorAll('.vs-col') || []);
  }

  function getStackMetrics(count) {
    const stageW = columnsEl?.clientWidth || window.innerWidth;
    const cardW = stageW / Math.max(count, 1);
    const topScale = count <= 3 ? 0.72 : count === 4 ? 0.78 : 0.81;
    const rightMargin = Math.max(28, Math.min(52, stageW * 0.032));
    const anchorTx = stageW - rightMargin - cardW * (0.5 + 0.5 * topScale);
    const stepX = Math.max(22, Math.min(30, stageW * 0.019));
    const baseY = 18;
    const stepY = 5;
    const scaleStep = 0.018;
    return { stageW, cardW, topScale, anchorTx, stepX, baseY, stepY, scaleStep };
  }

  function buildStackOrder(selectedIdx, count) {
    const order = [selectedIdx];
    for (let offset = 1; offset < count; offset += 1) {
      order.push((selectedIdx + offset) % count);
    }
    return order;
  }

  function setCardVars(col, { tx, ty, rot, scale, dur, delay, zIndex }) {
    col.style.setProperty('--tx', `${tx.toFixed(1)}px`);
    col.style.setProperty('--ty', `${ty.toFixed(1)}px`);
    col.style.setProperty('--rot', `${rot.toFixed(2)}deg`);
    col.style.setProperty('--scale', `${scale.toFixed(4)}`);
    if (dur !== undefined) col.style.setProperty('--move-dur', dur);
    if (delay !== undefined) col.style.setProperty('--move-delay', delay);
    if (zIndex !== undefined) col.style.zIndex = String(zIndex);
  }

  function resetHoverResponsiveness(cols, waitMs) {
    if (settleTimer) clearTimeout(settleTimer);
    settleTimer = window.setTimeout(() => {
      cols.forEach((col) => {
        col.style.setProperty('--move-delay', '0ms');
        col.style.setProperty('--move-dur', '0.36s');
      });
      settleTimer = null;
    }, waitMs);
  }

  function applyLineupTransforms({ immediate = false, stagger = false } = {}) {
    const cols = getCols();
    if (!cols.length || !isDesktopStack()) return;

    const { cardW } = getStackMetrics(cols.length);

    if (immediate || reducedMotion) {
      cols.forEach((col) => col.classList.add('is-no-transition'));
    }

    cols.forEach((col, i) => {
      setCardVars(col, {
        tx: i * cardW,
        ty: 0,
        rot: 0,
        scale: 1,
        dur: '0.68s',
        delay: stagger && !reducedMotion ? `${i * 36}ms` : '0ms',
        zIndex: 1,
      });
    });

    if (immediate || reducedMotion) {
      columnsEl?.getBoundingClientRect();
      cols.forEach((col) => col.classList.remove('is-no-transition'));
    } else if (stagger) {
      resetHoverResponsiveness(cols, 760 + cols.length * 40);
    }
  }

  function applyStackTransforms(selectedIdx, { immediate = false, stagger = false, dur = '0.72s' } = {}) {
    const cols = getCols();
    if (!cols.length || !isDesktopStack()) return;

    const count = cols.length;
    const { topScale, anchorTx, stepX, baseY, stepY, scaleStep } = getStackMetrics(count);
    const order = buildStackOrder(selectedIdx, count);

    if (immediate || reducedMotion) {
      cols.forEach((col) => col.classList.add('is-no-transition'));
    }

    order.forEach((colIdx, rank) => {
      const col = cols[colIdx];
      const rot = STACK_ROTATIONS[Math.min(rank, STACK_ROTATIONS.length - 1)];
      // Deeper sheets start gliding first so the selected flavor lands smoothly on top
      const delayMs = stagger && !reducedMotion ? (count - 1 - rank) * 40 : 0;
      setCardVars(col, {
        tx: anchorTx - rank * stepX,
        ty: baseY + rank * stepY,
        rot,
        scale: topScale - rank * scaleStep,
        dur,
        delay: `${delayMs}ms`,
        zIndex: 30 - rank,
      });
    });

    if (immediate || reducedMotion) {
      columnsEl?.getBoundingClientRect();
      cols.forEach((col) => col.classList.remove('is-no-transition'));
    } else {
      resetHoverResponsiveness(cols, 820 + count * 42);
    }
  }

  function animateStackSwitch(newIndex) {
    const cols = getCols();
    if (!cols.length || !isDesktopStack() || reducedMotion) {
      applyStackTransforms(newIndex, { immediate: reducedMotion, dur: '0.45s' });
      return;
    }

    const count = cols.length;
    const { topScale, anchorTx, stepX, baseY, stepY, scaleStep } = getStackMetrics(count);
    const nextOrder = buildStackOrder(newIndex, count);
    const targetCol = cols[newIndex];

    // Phase 1: Pull the newly selected sheet smoothly out to the left while others tuck into their new slots
    const currentTx = parseFloat(targetCol.style.getPropertyValue('--tx')) || anchorTx - stepX;
    const currentTy = parseFloat(targetCol.style.getPropertyValue('--ty')) || baseY + stepY;

    nextOrder.forEach((colIdx, rank) => {
      const col = cols[colIdx];
      if (colIdx === newIndex) {
        setCardVars(col, {
          tx: currentTx - 96,
          ty: currentTy - 10,
          rot: -3.8,
          scale: topScale + 0.01,
          dur: '0.22s',
          delay: '0ms',
        });
      } else {
        const rot = STACK_ROTATIONS[Math.min(rank, STACK_ROTATIONS.length - 1)];
        setCardVars(col, {
          tx: anchorTx - rank * stepX,
          ty: baseY + rank * stepY,
          rot,
          scale: topScale - rank * scaleStep,
          dur: '0.48s',
          delay: '0ms',
          zIndex: 30 - rank,
        });
      }
    });

    // Phase 2: Raise the pulled sheet to the top of the stack and settle it straight (0deg)
    switchTimer = window.setTimeout(() => {
      setCardVars(targetCol, {
        tx: anchorTx,
        ty: baseY,
        rot: 0,
        scale: topScale,
        dur: '0.44s',
        delay: '0ms',
        zIndex: 30,
      });
      switchTimer = null;
      resetHoverResponsiveness(cols, 480);
    }, 215);
  }

  function populateHero(flavor, brand, index) {
    if (!stageEl) return;

    stageEl.style.setProperty('--active-top', flavor.colTop);
    stageEl.style.setProperty('--active-mid', flavor.colMid);
    stageEl.style.setProperty('--active-soft', flavor.colSoft);
    brandStoryEl?.style.setProperty('--brand-accent', flavor.colTop);

    // Reset staggered editorial & hero visual reveal classes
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
      applyProductScaleVars(heroImg, flavor);
    }
    if (heroReflectionImg) {
      heroReflectionImg.src = flavor.image;
      applyProductScaleVars(heroReflectionImg, flavor);
    }
    if (heroFruitPrimary) {
      heroFruitPrimary.src = flavor.fruitPrimary;
      heroFruitPrimary.classList.toggle('vs-fruit-blue-tint', Boolean(flavor.fruitTintClass));
    }
    if (heroFruitCut) {
      heroFruitCut.src = flavor.fruitCut || flavor.fruitSecondary || flavor.fruitPrimary;
      heroFruitCut.classList.toggle('vs-fruit-blue-tint', Boolean(flavor.fruitTintClass));
    }
    if (heroFruitSecondary) {
      heroFruitSecondary.src = flavor.fruitSecondary || flavor.fruitCut || flavor.fruitPrimary;
      heroFruitSecondary.classList.toggle('vs-fruit-blue-tint', Boolean(flavor.fruitTintClass));
    }

    // Trigger smooth editorial & hero bottle entrance on next frame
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
    if (isDetailOpen && index === activeFlavorIndex) return;

    clearMotionTimers();

    const flavor = brand.flavors[index];
    const wasOpen = isDetailOpen;
    activeFlavorIndex = index;
    isDetailOpen = true;

    stageEl?.classList.add('is-detail-open');
    detailHero?.setAttribute('aria-hidden', 'false');

    getCols().forEach((col, i) => {
      col.classList.toggle('is-selected', i === index);
      col.setAttribute('aria-pressed', i === index ? 'true' : 'false');
    });

    if (!wasOpen) {
      applyStackTransforms(index, { stagger: true, dur: '0.72s' });
    } else {
      animateStackSwitch(index);
    }

    populateHero(flavor, brand, index);

    if (!parallaxRaf && !reducedMotion) {
      parallaxRaf = requestAnimationFrame(runParallaxLoop);
    }
  }

  function closeDetail() {
    if (!isDetailOpen) return;
    clearMotionTimers();

    isDetailOpen = false;
    activeFlavorIndex = -1;
    targetX = 0;
    targetY = 0;

    detailCopy?.classList.remove('is-revealed');
    detailVisual?.classList.remove('is-revealed');
    stageEl?.classList.remove('is-detail-open');
    detailHero?.setAttribute('aria-hidden', 'true');

    getCols().forEach((col) => {
      col.classList.remove('is-selected');
      col.setAttribute('aria-pressed', 'false');
    });

    applyLineupTransforms({ stagger: true });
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
    clearMotionTimers();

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

    if (columnsEl) {
      columnsEl.innerHTML = '';
      columnsEl.style.setProperty('--col-count', String(brand.flavors.length));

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
        applyProductScaleVars(col, flavor);

        const tintCls = flavor.fruitTintClass ? ` ${flavor.fruitTintClass}` : '';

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
          <img src="${flavor.fruitCut || flavor.fruitSecondary || flavor.fruitPrimary}" alt="" class="vs-fruit-base${tintCls}" aria-hidden="true" decoding="async" />
          <img src="${ICE_B}" alt="" class="vs-ice vs-ice--base-l" aria-hidden="true" decoding="async" />
          <img src="${ICE_A}" alt="" class="vs-ice vs-ice--base-r" aria-hidden="true" decoding="async" />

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

      applyLineupTransforms({ immediate: true });
    }

    renderBrandStory(brand);

    const nextUrl = `${window.location.pathname}?brand=${brand.id}`;
    window.history.replaceState(null, '', nextUrl);
    document.title = `${brand.name} — Agro Thai Foods`;
  }

  tradeCtaEl?.addEventListener('click', () => {
    const brand = BRAND_CATALOG[currentBrandId];
    openDrawer(brand ? `${brand.name} — Mixed Flavor Tasting Case` : 'Mixed Flavor Tasting Case');
  });

  window.addEventListener('resize', () => {
    if (!isDesktopStack()) return;
    if (isDetailOpen && activeFlavorIndex >= 0) {
      applyStackTransforms(activeFlavorIndex, { immediate: true });
    } else {
      applyLineupTransforms({ immediate: true });
    }
  });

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

  const vsHeader = document.getElementById('vs-header');
  const syncHeaderScroll = () => {
    vsHeader?.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  window.addEventListener('scroll', syncHeaderScroll, { passive: true });
  syncHeaderScroll();

  loadBrand(currentBrandId);

  // Warm-cache all other brand WebP bottle cutouts during browser idle time for 0ms tab switches
  const warmCacheOtherBrands = () => {
    Object.values(BRAND_CATALOG).forEach((brand) => {
      if (brand.id === currentBrandId) return;
      brand.flavors.forEach((f) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = f.image;
      });
    });
  };
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(warmCacheOtherBrands, { timeout: 2200 });
  } else {
    window.setTimeout(warmCacheOtherBrands, 900);
  }
}

document.addEventListener('DOMContentLoaded', initVerticalSplitShowcase);
