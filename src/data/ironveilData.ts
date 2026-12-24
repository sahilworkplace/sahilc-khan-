export type ProductCategory = 'Protein' | 'Creatine' | 'Pre-Workout' | 'Recovery' | 'Vitamins';

export interface ProductFlavor {
  key: string;
  name: string;
  swatchHex: string;
  accentHex: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  sugar: string;
  ingredients: string;
}

export interface ProductReview {
  id: string;
  author: string;
  date: string;
  stars: 4 | 5;
  title: string;
  body: string;
}

export interface Product {
  id: string;
  name: string;
  editorialSuffix?: string;
  category: ProductCategory;
  tag: string;
  price: number;
  servings: number;
  servingLabel: string;
  rating: number;
  reviewCount: number;
  stock: number;
  lotCode: string;
  summary: string;
  description: string;
  heroImg: string;
  gallery: { src: string; label: string; alt: string }[];
  highlights: { value: string; label: string }[];
  benefits: { title: string; detail: string }[];
  aminoOrActives: { name: string; amount: string }[];
  flavors: ProductFlavor[];
  protocolSteps: { step: string; title: string; body: string }[];
  reviews: ProductReview[];
}

export interface BatchAssayRow {
  parameter: string;
  method: string;
  specification: string;
  result: string;
  status: 'PASS';
}

export interface BatchRecord {
  lotCode: string;
  productId: string;
  category: ProductCategory;
  productName: string;
  flavorSummary: string;
  img: string;
  mfgDate: string;
  expDate: string;
  labName: string;
  potencyBadge: string;
  heavyMetalsSummary: string;
  microbialSummary: string;
  assays: BatchAssayRow[];
  isDemoData: true;
}

export interface AthleteProfile {
  id: string;
  name: string;
  discipline: string;
  filterGroup: 'Strength' | 'Speed' | 'Olympic';
  credential: string;
  quote: string;
  stackLabel: string;
  recommendedProductId: string;
  img: string;
  alt: string;
}

export interface HotspotItem {
  id: number;
  name: string;
  dose: string;
  range: string;
  pct: number;
  summary: string;
  source: string;
  top: string;
  left: string;
}

// Supplied local assets from /public/assets/aistudio/
export const ASSETS = {
  wheyTub: '/assets/aistudio/image_1_27ceb70f.png',
  scoopSlate: '/assets/aistudio/image_2_a5fecb54.png',
  shakerBurst: '/assets/aistudio/image_3_47590c82.png',
  creatineTub: '/assets/aistudio/image_4_43252325.png',
  electrolytesTub: '/assets/aistudio/image_5_90b6fdb6.png',
  preworkoutTub: '/assets/aistudio/image_6_3680cba9.png',
  athleteMarcus: '/assets/aistudio/image_4_fb623384.png',
  athleteElena: '/assets/aistudio/image_5_9e38c783.png',
  athleteDevon: '/assets/aistudio/image_6_97ce6d81.png',
  barbellGrip: '/assets/aistudio/image_7_d4029dd3.png',
} as const;

export const PRODUCTS: Product[] = [
  {
    id: 'whey-isolate-01',
    name: 'Whey Isolate',
    editorialSuffix: '01',
    category: 'Protein',
    tag: 'Bestseller',
    price: 54.0,
    servings: 30,
    servingLabel: '1 Scoop (31g)',
    rating: 4.9,
    reviewCount: 412,
    stock: 38,
    lotCode: 'IV-2026-084',
    summary: '25g grass-fed whey isolate, 5.5g BCAAs, zero proprietary blends.',
    description:
      'Cold-filtered whey protein isolate engineered for rapid digestion and clean amino delivery. Every gram is printed on the front — zero gums, zero amino spiking, zero hidden matrices.',
    heroImg: ASSETS.wheyTub,
    gallery: [
      { src: ASSETS.wheyTub, label: 'Studio Front — Whey Isolate 01', alt: 'Matte black whey protein tub with metallic orange band' },
      { src: ASSETS.scoopSlate, label: 'Micro-Filtered Powder & Scoop', alt: 'Stainless steel scoop holding fine white whey powder on dark slate' },
      { src: ASSETS.shakerBurst, label: 'Instant Mixability Test', alt: 'Black shaker bottle bursting with fine white protein powder cloud' },
    ],
    highlights: [
      { value: '25g', label: 'Whey Protein' },
      { value: '5.5g', label: 'Natural BCAAs' },
      { value: '0', label: 'Hidden Blends' },
    ],
    benefits: [
      { title: 'Rapid Muscle Protein Synthesis', detail: '2,750 mg naturally occurring L-Leucine per serving triggers post-session recovery pathways.' },
      { title: 'Ultra-Clean Digestion', detail: 'Cross-flow micro-filtration removes excess lactose and milk fat without harsh heat denaturation.' },
      { title: 'Open-Label Verification', detail: 'Every production lot is independently mapped to a demo batch assay you can inspect on the portal.' },
    ],
    aminoOrActives: [
      { name: 'L-Leucine (BCAA)', amount: '2,750 mg' },
      { name: 'L-Isoleucine (BCAA)', amount: '1,420 mg' },
      { name: 'L-Valine (BCAA)', amount: '1,330 mg' },
      { name: 'Sodium', amount: '110 mg' },
      { name: 'Potassium', amount: '190 mg' },
    ],
    flavors: [
      {
        key: 'obsidian-cocoa',
        name: 'Obsidian Cocoa',
        swatchHex: '#18181B',
        accentHex: '#FF5A1F',
        calories: '120 kcal',
        protein: '25g',
        carbs: '2g',
        fat: '1g',
        sugar: '0g',
        ingredients: 'Cold-Filtered Grass-Fed Whey Protein Isolate, Dutch-Process Organic Cocoa, Sunflower Lecithin, Sea Salt, Monk Fruit Extract.',
      },
      {
        key: 'cold-brew',
        name: 'Cold Brew Espresso',
        swatchHex: '#3C2A21',
        accentHex: '#E07A3D',
        calories: '115 kcal',
        protein: '25g',
        carbs: '1.5g',
        fat: '0.5g',
        sugar: '0g',
        ingredients: 'Cold-Filtered Grass-Fed Whey Protein Isolate, Freeze-Dried Arabica Coffee Extract (45mg natural caffeine), Sunflower Lecithin, Sea Salt, Monk Fruit Extract.',
      },
      {
        key: 'vanilla-bean',
        name: 'Vanilla Bean',
        swatchHex: '#F4F1EA',
        accentHex: '#D4FF3A',
        calories: '110 kcal',
        protein: '25g',
        carbs: '1g',
        fat: '0.5g',
        sugar: '0g',
        ingredients: 'Cold-Filtered Grass-Fed Whey Protein Isolate, Madagascar Vanilla Bean Powder, Sunflower Lecithin, Sea Salt, Monk Fruit Extract.',
      },
    ],
    protocolSteps: [
      { step: '01', title: 'Measure 1 Level Scoop', body: '31g delivers 25g complete whey isolate and 5.5g naturally occurring BCAAs.' },
      { step: '02', title: 'Shake 15 Seconds', body: 'Mix with 8–10 oz cold water or milk. Cold-filtered isolate dissolves without clumping.' },
      { step: '03', title: 'Post-Training or Daily', body: 'Consume within 30 minutes after your final working set or anytime to hit daily protein targets.' },
    ],
    reviews: [
      { id: 'r1', author: 'Marcus T.', date: 'Dec 2026', stars: 5, title: 'Mixes clean in cold water', body: 'Obsidian Cocoa tastes like dark cacao without artificial sweetener aftertaste. Zero bloating before morning squats.' },
      { id: 'r2', author: 'Hannah L.', date: 'Nov 2026', stars: 5, title: 'Lot check sold me', body: 'Looked up lot #IV-2026-084 right on the site. Worth paying for transparency when you take two scoops every day.' },
      { id: 'r3', author: 'Devon R.', date: 'Nov 2026', stars: 4, title: 'Cold Brew flavor is sharp', body: 'Great in oats and post-session shakes. Would love a 5lb bag option for heavy training blocks.' },
    ],
  },
  {
    id: 'creatine-mono-02',
    name: 'Creatine Monohydrate',
    category: 'Creatine',
    tag: 'Bestseller',
    price: 32.0,
    servings: 60,
    servingLabel: '1 Scoop (5g)',
    rating: 4.9,
    reviewCount: 589,
    stock: 64,
    lotCode: 'IV-2026-109',
    summary: '5g pure micronized creatine monohydrate per scoop. Zero fillers.',
    description:
      'Pure, unflavored, 200-mesh micronized creatine monohydrate. One ingredient, backed by decades of sports science for repeat sprint power and strength output.',
    heroImg: ASSETS.creatineTub,
    gallery: [
      { src: ASSETS.creatineTub, label: 'Studio Front — Micronized Creatine', alt: 'Matte black creatine monohydrate tub next to pure white powder pile' },
      { src: ASSETS.scoopSlate, label: '200-Mesh Micro-Texture', alt: 'Stainless scoop with fine unflavored micronized powder' },
    ],
    highlights: [
      { value: '5g', label: 'Pure Creatine' },
      { value: '200', label: 'Mesh Grade' },
      { value: '60', label: 'Servings' },
    ],
    benefits: [
      { title: 'ATP Power Output', detail: 'Supports phosphocreatine stores for heavier triples, doubles, and explosive track efforts.' },
      { title: 'Effortless Suspension', detail: 'Ultra-fine 200-mesh milling disperses smoothly into cold water or post-workout shakes.' },
      { title: 'Single Ingredient Purity', detail: 'No artificial dyes, anti-caking fillers, or proprietary blend padding.' },
    ],
    aminoOrActives: [
      { name: 'Micronized Creatine Monohydrate', amount: '5,000 mg' },
      { name: 'Dicyandiamide (DCD)', amount: 'Not Detected (Demo)' },
    ],
    flavors: [
      {
        key: 'unflavored',
        name: 'Unflavored',
        swatchHex: '#F4F1EA',
        accentHex: '#FF5A1F',
        calories: '0 kcal',
        protein: '0g',
        carbs: '0g',
        fat: '0g',
        sugar: '0g',
        ingredients: 'Micronized Creatine Monohydrate (100% Pure).',
      },
    ],
    protocolSteps: [
      { step: '01', title: 'Measure 5g Daily', body: 'One level scoop provides the clinically studied daily saturation dose.' },
      { step: '02', title: 'Mix With Anything', body: 'Stir into water, electrolytes, or your Whey Isolate 01 shake.' },
      { step: '03', title: 'Stay Consistent', body: 'Take every day — training or rest days — to maintain full muscle saturation.' },
    ],
    reviews: [
      { id: 'c1', author: 'Lucas B.', date: 'Dec 2026', stars: 5, title: 'Zero grit at the bottom', body: 'Finally a creatine that actually dissolves cleanly in cold water.' },
      { id: 'c2', author: 'Priya S.', date: 'Oct 2026', stars: 5, title: 'Simple and effective', body: 'Sixty servings, no flavors, stacks effortlessly with my morning coffee or electrolytes.' },
      { id: 'c3', author: 'Owen K.', date: 'Oct 2026', stars: 4, title: 'Solid value', body: 'Noticeably better bar speed on week 4 of my volume block.' },
    ],
  },
  {
    id: 'pre-ignition-03',
    name: 'Pre-Workout Ignition',
    category: 'Pre-Workout',
    tag: '18+ · 250mg',
    price: 46.0,
    servings: 25,
    servingLabel: '1 Scoop (16g)',
    rating: 4.8,
    reviewCount: 276,
    stock: 19,
    lotCode: 'IV-2026-142',
    summary: '6g L-citrulline, 3.2g beta-alanine, 250mg natural caffeine.',
    description:
      'Built for relentless output without the violent crash. Full research-range nitric oxide, buffering, and focus dosing paired with L-theanine for razor-sharp tunnel vision.',
    heroImg: ASSETS.preworkoutTub,
    gallery: [
      { src: ASSETS.preworkoutTub, label: 'Studio Front — Ignition', alt: 'Matte black Ignite pre-workout tub with orange diagonal stripe' },
      { src: ASSETS.shakerBurst, label: 'High-Output Mix', alt: 'Black shaker bottle exploding with powder mist' },
      { src: ASSETS.barbellGrip, label: 'Platform Ready', alt: 'Chalked hand gripping knurled steel barbell under dramatic beam' },
    ],
    highlights: [
      { value: '6g', label: 'L-Citrulline' },
      { value: '3.2g', label: 'Beta-Alanine' },
      { value: '250mg', label: 'Natural Caffeine' },
    ],
    benefits: [
      { title: 'Clean Nitric Oxide Pump', detail: '6,000 mg pure fermented L-citrulline — zero cheap malate padding.' },
      { title: 'High-Volume Work Capacity', detail: '3,200 mg beta-alanine buffers acid accumulation during brutal metabolic sets.' },
      { title: 'Dialed Calm Focus', detail: '250 mg natural caffeine paired with 100 mg L-theanine eliminates jitters and crash.' },
    ],
    aminoOrActives: [
      { name: 'L-Citrulline (Fermented)', amount: '6,000 mg' },
      { name: 'Beta-Alanine', amount: '3,200 mg' },
      { name: 'Natural Caffeine (Green Coffee)', amount: '250 mg' },
      { name: 'L-Theanine', amount: '100 mg' },
      { name: 'Betaine Anhydrous', amount: '2,500 mg' },
    ],
    flavors: [
      {
        key: 'blood-orange',
        name: 'Blood Orange',
        swatchHex: '#FF5A1F',
        accentHex: '#FF5A1F',
        calories: '10 kcal',
        protein: '0g',
        carbs: '2g',
        fat: '0g',
        sugar: '0g',
        ingredients: 'L-Citrulline, Beta-Alanine, Betaine Anhydrous, Natural Flavors, Citric Acid, Green Coffee Caffeine, L-Theanine, Monk Fruit.',
      },
      {
        key: 'arctic-citrus',
        name: 'Arctic Citrus',
        swatchHex: '#D4FF3A',
        accentHex: '#D4FF3A',
        calories: '10 kcal',
        protein: '0g',
        carbs: '2g',
        fat: '0g',
        sugar: '0g',
        ingredients: 'L-Citrulline, Beta-Alanine, Betaine Anhydrous, Natural Citrus Extract, Malic Acid, Green Coffee Caffeine, L-Theanine, Monk Fruit.',
      },
    ],
    protocolSteps: [
      { step: '01', title: 'Start With ½–1 Scoop', body: 'Assess tolerance on your first session before stepping up to the full clinical scoop.' },
      { step: '02', title: 'Shake 20–30 Min Prior', body: 'Dissolve in 10–12 oz ice-cold water before warming up on the platform.' },
      { step: '03', title: 'Lock In', body: 'Avoid combining with additional caffeine sources within 6 hours.' },
    ],
    reviews: [
      { id: 'p1', author: 'Trevor D.', date: 'Dec 2026', stars: 5, title: 'No crash after heavy pulls', body: 'Focus hits smooth in about 20 minutes and wears off cleanly without ruining dinner or sleep.' },
      { id: 'p2', author: 'Nina W.', date: 'Nov 2026', stars: 5, title: 'Blood Orange tastes unreal', body: 'Sharp citrus without syrupy sweetness. Pump on upper volume days is unmatched.' },
    ],
  },
  {
    id: 'recovery-electrolytes-04',
    name: 'Recovery Electrolytes',
    category: 'Recovery',
    tag: 'New',
    price: 36.0,
    servings: 30,
    servingLabel: '1 Scoop (7.5g)',
    rating: 4.8,
    reviewCount: 148,
    stock: 42,
    lotCode: 'IV-2026-177',
    summary: '1000mg sodium, 400mg potassium, 120mg magnesium malate.',
    description:
      'High-output hydration ratio built for heavy sweaters, two-a-days, and sauna protocols. Replenishes essential minerals without sugar dumps or synthetic neon dyes.',
    heroImg: ASSETS.electrolytesTub,
    gallery: [
      { src: ASSETS.electrolytesTub, label: 'Studio Front — Electrolytes +', alt: 'Matte black hydration formula tub covered in crisp water droplets' },
      { src: ASSETS.athleteElena, label: 'Field Tested — Track Sessions', alt: 'Female sprinter walking in stadium tunnel after high-heat training' },
    ],
    highlights: [
      { value: '1,000mg', label: 'Sodium' },
      { value: '400mg', label: 'Potassium' },
      { value: '120mg', label: 'Magnesium' },
    ],
    benefits: [
      { title: 'Cramp Resistance', detail: 'Precision 2.5:1 sodium-to-potassium balance supports neuromuscular firing under heat.' },
      { title: 'Zero Sugar Spike', detail: 'Clean mineral hydration suitable for fasted morning training and endurance sessions.' },
      { title: 'Chelated Magnesium Malate', detail: 'Bioavailable form paired with cellular energy production rather than cheap oxide.' },
    ],
    aminoOrActives: [
      { name: 'Sodium (Pink Sea Salt)', amount: '1,000 mg' },
      { name: 'Potassium Chloride', amount: '400 mg' },
      { name: 'Magnesium Malate', amount: '120 mg' },
    ],
    flavors: [
      {
        key: 'salted-citrus',
        name: 'Salted Citrus',
        swatchHex: '#A3E635',
        accentHex: '#D4FF3A',
        calories: '5 kcal',
        protein: '0g',
        carbs: '1g',
        fat: '0g',
        sugar: '0g',
        ingredients: 'Sea Salt, Potassium Chloride, Magnesium Malate, Citric Acid, Natural Citrus Flavor, Monk Fruit Extract.',
      },
      {
        key: 'unflavored-mineral',
        name: 'Raw Mineral',
        swatchHex: '#7A7F87',
        accentHex: '#A8ADB5',
        calories: '0 kcal',
        protein: '0g',
        carbs: '0g',
        fat: '0g',
        sugar: '0g',
        ingredients: 'Sea Salt, Potassium Chloride, Magnesium Malate.',
      },
    ],
    protocolSteps: [
      { step: '01', title: '1 Scoop in 20–24 oz Water', body: 'Adjust water volume to taste — crisper with more ice.' },
      { step: '02', title: 'Sip Intra-Session', body: 'Drink steadily across intense lifting, running, or heat training.' },
      { step: '03', title: 'Morning Hydration Anchor', body: 'Start high-output days hydrated before your first espresso.' },
    ],
    reviews: [
      { id: 'e1', author: 'Elena R.', date: 'Dec 2026', stars: 5, title: 'Zero August cramps', body: 'Two-a-day track sessions destroyed my hydration before switching to this ratio.' },
      { id: 'e2', author: 'Caleb M.', date: 'Nov 2026', stars: 5, title: 'Crisp salted citrus', body: 'Not overly sweet, actually refreshing when you are gasping between sets.' },
    ],
  },
  {
    id: 'daily-multi-05',
    name: 'Daily Multivitamin',
    category: 'Vitamins',
    tag: 'Tested',
    price: 28.0,
    servings: 30,
    servingLabel: '2 Capsules',
    rating: 4.7,
    reviewCount: 193,
    stock: 51,
    lotCode: 'IV-2026-084',
    summary: 'Chelated minerals and methylated B-complex for daily training.',
    description:
      'Micronutrient foundation engineered for athletes under sustained training stress. Methylated B-vitamins, chelated zinc and selenium, and vitamin D3 + K2 without megadose fluff.',
    heroImg: ASSETS.scoopSlate,
    gallery: [
      { src: ASSETS.scoopSlate, label: 'Pure Micronutrient Standard', alt: 'Stainless steel scoop on slate rock representing precision dosing' },
      { src: ASSETS.creatineTub, label: 'Obsidian Packaging Family', alt: 'Matte black minimalist supplement canister' },
    ],
    highlights: [
      { value: '22', label: 'Bio-Active Nutrients' },
      { value: '2,000IU', label: 'Vitamin D3 + K2' },
      { value: '30', label: 'Day Supply' },
    ],
    benefits: [
      { title: 'Methylated B-Complex', detail: 'Active L-methylfolate and methylcobalamin for energy metabolism.' },
      { title: 'Chelated Trace Minerals', detail: 'Bisglycinate zinc, copper, and selenium selected for high absorption.' },
      { title: 'Daily Hormone & Immune Support', detail: 'Calibrated D3 + K2 (MK-7) ratio for indoor training seasons.' },
    ],
    aminoOrActives: [
      { name: 'Vitamin D3 (Cholecalciferol)', amount: '50 mcg (2,000 IU)' },
      { name: 'Vitamin K2 (MK-7)', amount: '90 mcg' },
      { name: 'Zinc (Bisglycinate)', amount: '15 mg' },
      { name: 'Vitamin B12 (Methylcobalamin)', amount: '24 mcg' },
    ],
    flavors: [
      {
        key: 'capsules',
        name: 'Veggie Capsules',
        swatchHex: '#2C2C32',
        accentHex: '#FF5A1F',
        calories: '0 kcal',
        protein: '0g',
        carbs: '0g',
        fat: '0g',
        sugar: '0g',
        ingredients: 'Full-spectrum methylated vitamin complex, chelated mineral bisglycinates, hypromellose capsule, organic rice concentrate.',
      },
    ],
    protocolSteps: [
      { step: '01', title: 'Take 2 Capsules', body: 'Pair with your first whole-food meal containing healthy fats.' },
      { step: '02', title: 'Stay Consistent', body: 'Build daily micronutrient reserves across heavy training cycles.' },
      { step: '03', title: 'Stack Cleanly', body: 'Designed to complement Whey Isolate 01 and Recovery Electrolytes.' },
    ],
    reviews: [
      { id: 'm1', author: 'Samira H.', date: 'Nov 2026', stars: 5, title: 'Gentle on an empty morning', body: 'No metallic aftertaste or stomach upset compared to big-box multivitamins.' },
    ],
  },
  {
    id: 'mass-gainer-06',
    name: 'Clean Mass Gainer',
    category: 'Protein',
    tag: 'High Cal',
    price: 68.0,
    servings: 16,
    servingLabel: '2 Scoops (185g)',
    rating: 4.8,
    reviewCount: 114,
    stock: 14,
    lotCode: 'IV-2026-084',
    summary: '50g whey & oat complex carbs, 720 kcal. No maltodextrin.',
    description:
      'Whole-food inspired mass nutrition built for hard-gainers and high-volume lifters. Cold-filtered whey isolate paired with organic milled oats, sweet potato flour, and MCTs.',
    heroImg: ASSETS.wheyTub,
    gallery: [
      { src: ASSETS.wheyTub, label: 'Protein System Family', alt: 'Matte black protein tub under dramatic orange studio rim light' },
      { src: ASSETS.scoopSlate, label: 'Whole-Food Carb Texture', alt: 'Precision stainless scoop with fine powder on slate' },
      { src: ASSETS.shakerBurst, label: 'High-Calorie Mixability', alt: 'Shaker bursting with clean powder plume' },
    ],
    highlights: [
      { value: '50g', label: 'Protein' },
      { value: '720', label: 'Clean Calories' },
      { value: '0g', label: 'Maltodextrin' },
    ],
    benefits: [
      { title: 'Sustained Glycogen Reload', detail: 'Complex oat and sweet potato carbohydrates prevent violent post-shake crashes.' },
      { title: 'Dense Clean Protein', detail: '50g complete dairy protein supports aggressive caloric surplus phases.' },
      { title: 'Easy on Digestion', detail: 'Zero cheap sugar fillers or synthetic thickener gums.' },
    ],
    aminoOrActives: [
      { name: 'Grass-Fed Whey Protein', amount: '50 g' },
      { name: 'Organic Oat & Sweet Potato Carbs', amount: '104 g' },
      { name: 'MCT Coconut Lipids', amount: '9 g' },
    ],
    flavors: [
      {
        key: 'dark-cacao-oat',
        name: 'Dark Cacao Oat',
        swatchHex: '#1F1B18',
        accentHex: '#FF5A1F',
        calories: '720 kcal',
        protein: '50g',
        carbs: '104g',
        fat: '11g',
        sugar: '4g',
        ingredients: 'Organic Milled Oats, Cold-Filtered Whey Protein Isolate, Sweet Potato Powder, Organic Cocoa, MCT Oil Powder, Sea Salt, Monk Fruit.',
      },
    ],
    protocolSteps: [
      { step: '01', title: 'Blend 2 Scoops', body: 'Use 16–20 oz cold water or milk for a rich, smooth texture.' },
      { step: '02', title: 'Split or Full Serve', body: 'Take 1 scoop post-workout and 1 before bed, or 2 full scoops in one shake.' },
      { step: '03', title: 'Track Weekly Scale Trend', body: 'Pair with progressive overload blocks to maximize lean tissue gain.' },
    ],
    reviews: [
      { id: 'mg1', author: 'Andre P.', date: 'Dec 2026', stars: 5, title: 'Tastes like real oats and cocoa', body: 'Not sugar sludge. Actually feels like real food calories after heavy deadlifts.' },
    ],
  },
];

export const BATCH_RECORDS: Record<string, BatchRecord> = {
  'IV-2026-084': {
    lotCode: 'IV-2026-084',
    productId: 'whey-isolate-01',
    category: 'Protein',
    productName: 'Whey Isolate 01',
    flavorSummary: 'Obsidian Cocoa • 30 Servings',
    img: ASSETS.wheyTub,
    mfgDate: '2026-09-14',
    expDate: '2028-09-14',
    labName: 'Sample Analytical Lab (DEMO DATA — Fictional Record)',
    potencyBadge: '101.2% Label Claim',
    heavyMetalsSummary: 'Pass (<0.05 ppm)',
    microbialSummary: 'Negative',
    isDemoData: true,
    assays: [
      { parameter: 'Protein Content', method: 'AOAC 991.20 (Demo)', specification: '>= 25.0 g / scoop', result: '25.3 g (101.2%)', status: 'PASS' },
      { parameter: 'Lead (Pb)', method: 'ICP-MS (Demo)', specification: '< 0.50 ppm', result: '< 0.05 ppm', status: 'PASS' },
      { parameter: 'Arsenic (As)', method: 'ICP-MS (Demo)', specification: '< 1.50 ppm', result: '< 0.02 ppm', status: 'PASS' },
      { parameter: 'Mercury / Cadmium', method: 'ICP-MS (Demo)', specification: '< 0.30 ppm', result: '< 0.01 ppm', status: 'PASS' },
      { parameter: 'Total Plate Count', method: 'USP <2021> (Demo)', specification: '< 1,000 CFU/g', result: '< 10 CFU/g', status: 'PASS' },
      { parameter: 'E. coli / Salmonella', method: 'USP <2022> (Demo)', specification: 'Absent / 10g', result: 'Negative', status: 'PASS' },
    ],
  },
  'IV-2026-109': {
    lotCode: 'IV-2026-109',
    productId: 'creatine-mono-02',
    category: 'Creatine',
    productName: 'Creatine Monohydrate',
    flavorSummary: 'Unflavored • 60 Servings',
    img: ASSETS.creatineTub,
    mfgDate: '2026-10-02',
    expDate: '2029-10-02',
    labName: 'Sample Analytical Lab (DEMO DATA — Fictional Record)',
    potencyBadge: '99.8% Purity (HPLC)',
    heavyMetalsSummary: 'Pass (<0.02 ppm)',
    microbialSummary: 'Negative',
    isDemoData: true,
    assays: [
      { parameter: 'Creatine Monohydrate', method: 'HPLC (Demo)', specification: '>= 99.5%', result: '99.8% (5.01 g)', status: 'PASS' },
      { parameter: 'Lead (Pb)', method: 'ICP-MS (Demo)', specification: '< 0.50 ppm', result: '< 0.02 ppm', status: 'PASS' },
      { parameter: 'Dicyandiamide (DCD)', method: 'HPLC (Demo)', specification: '< 50 ppm', result: 'Not Detected', status: 'PASS' },
      { parameter: 'Microbial Screen', method: 'USP <2021> (Demo)', specification: '< 1,000 CFU/g', result: '< 10 CFU/g', status: 'PASS' },
    ],
  },
  'IV-2026-142': {
    lotCode: 'IV-2026-142',
    productId: 'pre-ignition-03',
    category: 'Pre-Workout',
    productName: 'Pre-Workout Ignition',
    flavorSummary: 'Blood Orange • 25 Servings',
    img: ASSETS.preworkoutTub,
    mfgDate: '2026-10-18',
    expDate: '2028-10-18',
    labName: 'Sample Analytical Lab (DEMO DATA — Fictional Record)',
    potencyBadge: '100.4% Active Assay',
    heavyMetalsSummary: 'Pass (<0.04 ppm)',
    microbialSummary: 'Negative',
    isDemoData: true,
    assays: [
      { parameter: 'L-Citrulline', method: 'HPLC (Demo)', specification: '6,000 mg', result: '6,024 mg (100.4%)', status: 'PASS' },
      { parameter: 'Beta-Alanine', method: 'HPLC (Demo)', specification: '3,200 mg', result: '3,210 mg (100.3%)', status: 'PASS' },
      { parameter: 'Natural Caffeine', method: 'HPLC (Demo)', specification: '250 mg', result: '251 mg (100.4%)', status: 'PASS' },
      { parameter: 'Heavy Metals (Pb, As, Hg, Cd)', method: 'ICP-MS (Demo)', specification: 'USP <232>', result: '< 0.04 ppm', status: 'PASS' },
      { parameter: 'Microbial Screen', method: 'USP <2022> (Demo)', specification: 'Absent', result: 'Negative', status: 'PASS' },
    ],
  },
  'IV-2026-177': {
    lotCode: 'IV-2026-177',
    productId: 'recovery-electrolytes-04',
    category: 'Recovery',
    productName: 'Recovery Electrolytes',
    flavorSummary: 'Salted Citrus • 30 Servings',
    img: ASSETS.electrolytesTub,
    mfgDate: '2026-11-05',
    expDate: '2028-11-05',
    labName: 'Sample Analytical Lab (DEMO DATA — Fictional Record)',
    potencyBadge: '100.9% Mineral Assay',
    heavyMetalsSummary: 'Pass (<0.03 ppm)',
    microbialSummary: 'Negative',
    isDemoData: true,
    assays: [
      { parameter: 'Sodium (Sea Salt)', method: 'ICP-OES (Demo)', specification: '1,000 mg', result: '1,009 mg (100.9%)', status: 'PASS' },
      { parameter: 'Potassium', method: 'ICP-OES (Demo)', specification: '400 mg', result: '404 mg (101.0%)', status: 'PASS' },
      { parameter: 'Magnesium Malate', method: 'ICP-OES (Demo)', specification: '120 mg', result: '121 mg (100.8%)', status: 'PASS' },
      { parameter: 'Heavy Metals', method: 'ICP-MS (Demo)', specification: 'USP <232>', result: '< 0.03 ppm', status: 'PASS' },
    ],
  },
};

export const SAMPLE_LOT_CODES = Object.keys(BATCH_RECORDS);

export const HOTSPOTS: HotspotItem[] = [
  {
    id: 0,
    name: 'L-Citrulline (Pure)',
    dose: '6,000 mg',
    range: '3,000 – 6,000 mg',
    pct: 100,
    summary: 'Research suggests L-citrulline supports nitric oxide production and blood flow during high-volume resistance sets.',
    source: 'Source: Journal of Strength & Conditioning Research (2020)',
    top: '28%',
    left: '34%',
  },
  {
    id: 1,
    name: 'Beta-Alanine',
    dose: '3,200 mg',
    range: '3,200 – 6,400 mg',
    pct: 84,
    summary: 'Research suggests beta-alanine supports muscle carnosine levels, helping buffer fatigue in sets lasting 60–240 seconds.',
    source: 'Source: ISSN Position Stand on Beta-Alanine',
    top: '48%',
    left: '68%',
  },
  {
    id: 2,
    name: 'Natural Caffeine + L-Theanine',
    dose: '250 mg / 100 mg',
    range: '150 – 300 mg',
    pct: 92,
    summary: 'Research suggests pairing caffeine with L-theanine supports focus and alertness with fewer jitters.',
    source: 'Source: Nutritional Neuroscience',
    top: '72%',
    left: '44%',
  },
];

export const ATHLETES: AthleteProfile[] = [
  {
    id: 'marcus-vance',
    name: 'Marcus Vance',
    discipline: 'Powerlifting • 105kg',
    filterGroup: 'Strength',
    credential: '715 lb Deadlift • 4x National Qualifier',
    quote: 'Consistent 5g Creatine + Whey Isolate 01 across a 12-week peaking block. Zero stomach heaviness before heavy singles.',
    stackLabel: 'Creatine Monohydrate + Whey Isolate 01',
    recommendedProductId: 'creatine-mono-02',
    img: ASSETS.athleteMarcus,
    alt: 'Marcus Vance powerlifter chalking hands over loaded barbell',
  },
  {
    id: 'elena-rostova',
    name: 'Elena Rostova',
    discipline: '100m / 200m Sprint',
    filterGroup: 'Speed',
    credential: '11.18s 100m PB • Recovery Focus',
    quote: 'Recovery Electrolytes kept cramping out of two-a-day track sessions in August heat.',
    stackLabel: 'Recovery Electrolytes + Daily Multi',
    recommendedProductId: 'recovery-electrolytes-04',
    img: ASSETS.athleteElena,
    alt: 'Elena Rostova track sprinter walking out of stadium tunnel',
  },
  {
    id: 'devon-brooks',
    name: 'Devon Brooks',
    discipline: 'Olympic Weightlifting',
    filterGroup: 'Olympic',
    credential: '185 kg Clean & Jerk',
    quote: 'No erratic heart-rate spikes. Pre-Workout Ignition lets me lock in on heavy technical complexes.',
    stackLabel: 'Pre-Workout Ignition + Whey Isolate 01',
    recommendedProductId: 'pre-ignition-03',
    img: ASSETS.athleteDevon,
    alt: 'Devon Brooks Olympic weightlifter gripping heavily loaded barbell',
  },
];

export const QUIZ_STEPS = [
  {
    step: 1,
    question: 'Step 1 of 4: What is your primary training goal?',
    options: [
      { label: 'Strength & Power', value: 'strength' },
      { label: 'Lean Muscle', value: 'muscle' },
      { label: 'Endurance & Output', value: 'endurance' },
      { label: 'Daily Recovery', value: 'recovery' },
    ],
  },
  {
    step: 2,
    question: 'Step 2 of 4: How many days per week do you train?',
    options: [
      { label: '2–3 Days / Week', value: '2-3' },
      { label: '4–5 Days / Week', value: '4-5' },
      { label: '6+ High-Volume Days', value: '6+' },
      { label: 'Two-a-Days / Competitive', value: 'pro' },
    ],
  },
  {
    step: 3,
    question: 'Step 3 of 4: What is your training experience level?',
    options: [
      { label: 'Foundation (0–1 yr)', value: 'foundation' },
      { label: 'Intermediate (1–3 yrs)', value: 'intermediate' },
      { label: 'Advanced (3+ yrs)', value: 'advanced' },
      { label: 'Competing Athlete', value: 'athlete' },
    ],
  },
  {
    step: 4,
    question: 'Step 4 of 4: What matters most in your daily stack?',
    options: [
      { label: 'Stim-Free Clarity', value: 'stim-free' },
      { label: 'Full Pre-Session Energy', value: 'energy' },
      { label: 'Clean Calories & Size', value: 'mass' },
      { label: 'Zero-Fluff Essentials', value: 'essentials' },
    ],
  },
];

export const TESTIMONIALS = [
  {
    quote: 'Zero chalky aftertaste, mixes in three shakes, and I can actually pull up the batch report on my phone.',
    author: 'Jordan K.',
    role: 'Strength Coach • Verified Buyer',
  },
  {
    quote: 'Switching off proprietary pre-workouts cut my afternoon crashes completely. Six grams of pure citrulline hits different.',
    author: 'Darius M.',
    role: 'Hybrid Athlete • Verified Buyer',
  },
  {
    quote: 'The only protein I trust before 5:30 a.m. squat blocks. Heavy discipline deserves honest labels.',
    author: 'Sienna P.',
    role: 'Powerlifter • Verified Buyer',
  },
];

export const FAQS = [
  {
    q: "How do I verify my tub's lab test?",
    a: 'Locate the lot code stamped on the base of your container and enter it in our Batch Check portal to view demo potency, heavy metal, and microbial screening records. All records shown in this preview are clearly labeled DEMO DATA.',
  },
  {
    q: 'When does free shipping apply?',
    a: 'All orders over $75 qualify for free priority shipping, as well as every Pro Stack and Elite subscription tier.',
  },
  {
    q: 'Can beginners use Creatine Monohydrate?',
    a: 'Yes. Creatine monohydrate is one of the most widely researched sports supplements. Take 5g daily with water or your post-training shake.',
  },
  {
    q: 'Can I pause or cancel a Subscribe & Save routine?',
    a: 'Yes. Subscriptions save 15% on every shipment and can be adjusted, paused, or cancelled prior to your next billing cycle.',
  },
];

export const JOURNAL_ARTICLES = [
  {
    id: 'j1',
    category: 'Training',
    readTime: '5 min read',
    title: 'Progressive Overload Without Burnout',
    excerpt: 'Structuring undulating intensity blocks so your nervous system peaks when the weight actually matters.',
    img: ASSETS.barbellGrip,
    alt: 'Knurled steel barbell in dark gym under dramatic orange sunbeam',
  },
  {
    id: 'j2',
    category: 'Nutrition',
    readTime: '4 min read',
    title: 'Why We Ban Proprietary Blends',
    excerpt: 'A single-line breakdown of label-masking tactics in sports nutrition and why exact milligrams protect athletes.',
    img: ASSETS.scoopSlate,
    alt: 'Precision stainless steel scoop and micro-filtered powder on slate',
  },
  {
    id: 'j3',
    category: 'Recovery',
    readTime: '6 min read',
    title: 'Sodium, Potassium, and Output',
    excerpt: 'How electrolyte ratios regulate force output, hydration retention, and neuromuscular clarity during heat training.',
    img: ASSETS.athleteElena,
    alt: 'Sprinter walking through dark stadium tunnel before evening session',
  },
];
