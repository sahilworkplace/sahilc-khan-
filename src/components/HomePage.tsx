import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  GripVertical,
  PlayCircle,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  ASSETS,
  ATHLETES,
  FAQS,
  HOTSPOTS,
  JOURNAL_ARTICLES,
  Product,
  PRODUCTS,
  QUIZ_STEPS,
  SAMPLE_LOT_CODES,
  TESTIMONIALS,
} from '../data/ironveilData';
import {
  filterProducts,
  isValidEmail,
  lookupBatchCode,
  recommendStack,
} from '../utils/storeLogic';
import { InteractiveTub3D } from './InteractiveTub3D';
import { IronveilScrollTunnel } from './IronveilScrollTunnel';
import {
  ChapterProgressRail,
  CinematicDivider,
  KineticButton,
  SafeImage,
  TiltPedestal,
} from './ui/MotionPrimitives';
import { AppRoute } from './Navbar';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  onNavigate: (next: AppRoute, sectionId?: string) => void;
  onQuickAdd: (product: Product, flavorName?: string) => void;
  onAddBundle: (productIds: string[]) => void;
  onWatchFilm: () => void;
  onOpenArticle: (article: (typeof JOURNAL_ARTICLES)[number]) => void;
  soundClick: () => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onSceneChangeSound?: () => void;
}

const CATEGORIES = ['All', 'Protein', 'Pre-Workout', 'Creatine', 'Recovery', 'Vitamins'] as const;

const CHAPTER_NAV = [
  { id: 'hero', code: '00', label: 'Portal' },
  { id: 'chapter-01', code: '01', label: 'Manifesto' },
  { id: 'signature-scene', code: '02', label: 'Signature' },
  { id: 'shop', code: '03', label: 'Arsenal' },
  { id: 'formula', code: '04', label: 'Dosing' },
  { id: 'batch-check', code: '05', label: 'Lab Check' },
  { id: 'results', code: '06', label: 'Results' },
  { id: 'athletes', code: '07', label: 'Roster' },
  { id: 'quiz', code: '08', label: 'Protocol' },
  { id: 'pricing', code: '09', label: 'Routine' },
];

export function HomePage({
  onNavigate,
  onQuickAdd,
  onAddBundle,
  onWatchFilm,
  onOpenArticle,
  soundClick,
}: HomePageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [activeChapterId, setActiveChapterId] = useState('hero');
  const [zDepth, setZDepth] = useState(0);
  const signatureProduct = PRODUCTS[0];

  // Signature product interactive flavor state
  const [sigFlavorIdx, setSigFlavorIdx] = useState(0);
  const activeSigFlavor = signatureProduct.flavors[sigFlavorIdx];

  // Shop grid filter state
  const [shopFilter, setShopFilter] = useState<string>('All');
  const filteredProducts = filterProducts(PRODUCTS, shopFilter);

  // Hotspot state
  const [activeHotspotIdx, setActiveHotspotIdx] = useState(0);
  const activeHotspot = HOTSPOTS[activeHotspotIdx];

  // Mini Batch Verification state (DEMO DATA)
  const [miniLotInput, setMiniLotInput] = useState('IV-2026-084');
  const [miniScanning, setMiniScanning] = useState(false);
  const [miniBatchResult, setMiniBatchResult] = useState(() => lookupBatchCode('IV-2026-084'));

  // Draggable Before/After slider
  const baContainerRef = useRef<HTMLDivElement | null>(null);
  const [baPercent, setBaPercent] = useState(50);
  const [draggingBA, setDraggingBA] = useState(false);

  // Live Z-depth readout tracking
  useEffect(() => {
    const onScrollZ = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setZDepth(ratio * 90);
    };
    window.addEventListener('scroll', onScrollZ, { passive: true });
    onScrollZ();
    return () => window.removeEventListener('scroll', onScrollZ);
  }, []);

  // Quiz state
  const [quizStep, setQuizStep] = useState(1);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const quizComplete = quizStep > QUIZ_STEPS.length;
  const recommended = recommendStack(quizAnswers);

  // Pricing billing toggle
  const [billingSub, setBillingSub] = useState(true);

  // Testimonials carousel
  const [quoteIdx, setQuoteIdx] = useState(0);

  // FAQ search
  const [faqQuery, setFaqQuery] = useState('');
  const visibleFaqs = FAQS.filter(
    (item) =>
      !faqQuery.trim() ||
      item.q.toLowerCase().includes(faqQuery.toLowerCase()) ||
      item.a.toLowerCase().includes(faqQuery.toLowerCase())
  );

  // Inner circle 3D flip card
  const [circleEmail, setCircleEmail] = useState('');
  const [circleError, setCircleError] = useState('');
  const [circleFlipped, setCircleFlipped] = useState(false);

  // GSAP ScrollTrigger timelines
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // Manifesto kinetic illumination on scroll
      const words = gsap.utils.toArray<HTMLElement>('.manifesto-word');
      if (words.length) {
        gsap.fromTo(
          words,
          { opacity: 0.25 },
          {
            opacity: 1,
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: {
              trigger: '#chapter-01',
              start: 'top 78%',
              end: 'center 42%',
              scrub: 0.5,
            },
          }
        );
      }

      // Parallax depth on subtle section elements
      gsap.utils.toArray<HTMLElement>('.scroll-reveal').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Track active chapter for floating ChapterProgressRail
  useEffect(() => {
    const els = CHAPTER_NAV.map((ch) => document.getElementById(ch.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!els.length || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) {
          setActiveChapterId(visible.target.id);
        }
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Before/After pointer dragging
  useEffect(() => {
    if (!draggingBA) return;
    const handleMove = (e: PointerEvent) => {
      const container = baContainerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const pct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
      setBaPercent(pct);
    };
    const handleUp = () => setDraggingBA(false);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [draggingBA]);

  const runMiniBatchCheck = (codeOverride?: string) => {
    const target = codeOverride ?? miniLotInput;
    if (codeOverride) setMiniLotInput(codeOverride);
    soundClick();
    setMiniScanning(true);
    window.setTimeout(() => {
      setMiniBatchResult(lookupBatchCode(target));
      setMiniScanning(false);
    }, 520);
  };

  const handleCircleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(circleEmail)) {
      setCircleError('Please enter a valid email address.');
      return;
    }
    setCircleError('');
    setCircleFlipped(true);
    soundClick();
    try {
      localStorage.setItem('ironveil_inner_circle', circleEmail.trim());
    } catch {
      // ignore storage errors
    }
  };

  const currentQuote = TESTIMONIALS[quoteIdx];
  const manifestoWords = [
    'Nobody',
    'sees',
    'the',
    '5',
    'a.m.',
    'alarm.',
    'Nobody',
    'sees',
    'the',
    '400th',
    'rep.',
  ];

  return (
    <div ref={rootRef} className="relative">
      {/* Persistent Fixed 3D Hexagonal Scroll Tunnel */}
      <IronveilScrollTunnel />

      <ChapterProgressRail
        chapters={CHAPTER_NAV}
        activeId={activeChapterId}
        zDepth={zDepth}
        onJump={(id) => {
          soundClick();
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* 1. EXACT TARGET HERO — Full-bleed Shaker Burst + Interactive 3D Tub Render */}
      <section
        id="hero"
        className="relative z-10 min-h-[calc(100svh-94px)] lg:h-[calc(100svh-94px)] lg:min-h-[680px] lg:max-h-[820px] flex items-center overflow-hidden bg-obsidian border-b border-hairline"
      >
        {/* Full-bleed dark shaker burst background */}
        <div className="absolute inset-0">
          <SafeImage
            src={ASSETS.shakerBurst}
            alt="Matte black IRONVEIL shaker bottle with suspended white protein powder cloud"
            fallbackTitle="IRONVEIL Hero"
            className="w-full h-full object-cover object-[56%_center] teal-orange-grade opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/75 via-[44%] to-obsidian/35" />
          <div className="absolute inset-0 vignette-overlay" />
        </div>

        <div className="relative z-20 max-w-[1440px] mx-auto w-full px-4 lg:px-10 xl:pr-24 py-14 lg:py-0 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Hero Copy & CTAs */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-lime">
              Feature Presentation · Lot #IV-2026
            </span>
            <h1 className="font-display text-[56px] sm:text-[78px] lg:text-[106px] leading-[0.92] uppercase tracking-[-0.02em] text-bone">
              FORGED FOR
              <br />
              THE{' '}
              <span className="font-editorial italic lowercase font-normal text-ember inline-block pr-4">
                heavy
              </span>{' '}
              SETS.
            </h1>
            <p className="text-base sm:text-lg text-steel max-w-md leading-relaxed">
              Lab-tested supplements with every dose shown. Nothing hidden behind proprietary blends.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <KineticButton
                variant="primary"
                size="lg"
                onClick={() => {
                  soundClick();
                  document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                }}
                icon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
              >
                Shop the Stack
              </KineticButton>
              <KineticButton
                variant="secondary"
                size="lg"
                onClick={onWatchFilm}
                icon={<PlayCircle className="w-4 h-4 text-ember" aria-hidden="true" />}
              >
                Watch the Film
              </KineticButton>
            </div>
          </div>

          {/* Right Interactive 3D Tub Showcase */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-[540px] h-[380px] sm:h-[440px] lg:h-[490px] shadow-[0_32px_90px_rgba(0,0,0,0.75)] rounded-xl">
              <InteractiveTub3D
                flavorName={activeSigFlavor.name}
                accentHex={activeSigFlavor.accentHex}
                showControlsDefault={false}
                compact
              />
            </div>
          </div>
        </div>

        {/* Bottom Centered Scroll Cue */}
        <button
          type="button"
          onClick={() => {
            soundClick();
            document.getElementById('chapter-01')?.scrollIntoView({ behavior: 'smooth' });
          }}
          aria-label="Scroll to Chapter 01"
          className="hidden sm:flex absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex-col items-center gap-1 text-steel hover:text-bone transition-colors cursor-pointer"
        >
          <span className="text-[10px] font-mono uppercase tracking-[0.22em]">Scroll</span>
          <ChevronDown className="w-4 h-4 animate-bounce text-steel" aria-hidden="true" />
        </button>
      </section>

      {/* 2. STANDARDS MARQUEE TICKER */}
      <section aria-label="Brand standards ticker" className="relative z-10 bg-charcoal/95 border-b border-hairline py-4 overflow-hidden">
        <div className="marquee-track flex items-center gap-10 whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10">
              <span className="font-display text-2xl lg:text-3xl uppercase tracking-wider text-bone">LAB TESTED</span>
              <span className="text-ember font-display text-2xl" aria-hidden="true">•</span>
              <span className="font-display text-2xl lg:text-3xl uppercase tracking-wider text-steel">NO PROPRIETARY BLENDS</span>
              <span className="text-ember font-display text-2xl" aria-hidden="true">•</span>
              <span className="font-display text-2xl lg:text-3xl uppercase tracking-wider text-bone">BUILT FOR LIFTERS</span>
              <span className="text-ember font-display text-2xl" aria-hidden="true">•</span>
              <span className="font-display text-2xl lg:text-3xl uppercase tracking-wider text-bone">EVERY BATCH VERIFIED</span>
              <span className="text-ember font-display text-2xl" aria-hidden="true">•</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. CHAPTER 01: MANIFESTO */}
      <section id="chapter-01" className="relative z-10 bg-obsidian/68 py-24 lg:py-32 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-5xl mx-auto flex flex-col gap-6">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
            Chapter 01: The Manifesto
          </span>
          <p className="font-display text-4xl sm:text-5xl lg:text-7xl uppercase leading-[1.03] tracking-tight text-bone">
            {manifestoWords.map((word, idx) => (
              <span key={idx} className="manifesto-word inline-block mr-3">
                {word}
              </span>
            ))}
            <span className="manifesto-word inline-block font-editorial italic lowercase font-normal text-ember">
              we build the fuel for both.
            </span>
          </p>
        </div>
      </section>

      <CinematicDivider label="Manifesto to Signature transition" />

      {/* 4. CHAPTER 02: SIGNATURE PRODUCT SCENE WITH FULL 3D CONTROLS */}
      <section id="signature-scene" className="relative z-10 bg-obsidian/62 py-20 lg:py-28 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 scroll-reveal">
            <div className="w-full h-[460px] sm:h-[520px] shadow-[0_32px_80px_rgba(0,0,0,0.72)] rounded-xl">
              <InteractiveTub3D
                flavorName={activeSigFlavor.name}
                accentHex={activeSigFlavor.accentHex}
                showControlsDefault={true}
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-6 scroll-reveal">
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
              Chapter 02 · Signature Formula
            </span>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase text-bone leading-[0.95]">
              Whey Isolate{' '}
              <span className="font-editorial italic lowercase font-normal text-ember">01</span>
            </h2>
            <p className="text-base sm:text-lg text-steel max-w-prose leading-relaxed">
              {signatureProduct.description}
            </p>

            {/* Flavor Switcher */}
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-mono uppercase tracking-widest text-steel">Select Flavor</span>
              <div className="flex flex-wrap gap-2">
                {signatureProduct.flavors.map((flv, idx) => {
                  const active = idx === sigFlavorIdx;
                  return (
                    <button
                      key={flv.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSigFlavorIdx(idx);
                        soundClick();
                      }}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap border ${
                        active
                          ? 'bg-ember text-obsidian border-ember'
                          : 'bg-graphite text-bone border-hairline hover:border-bone'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/30"
                        style={{ backgroundColor: flv.swatchHex }}
                        aria-hidden="true"
                      />
                      {flv.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Verified Macro Strip */}
            <div className="grid grid-cols-3 gap-4 py-6 border-y border-hairline">
              {signatureProduct.highlights.map((h, i) => (
                <div key={h.label}>
                  <span
                    className={`block font-display text-4xl sm:text-5xl tabular-nums leading-none ${
                      i === 2 ? 'text-lime' : 'text-bone'
                    }`}
                  >
                    {h.value}
                  </span>
                  <span className="mt-1.5 block text-[11px] uppercase tracking-wider text-steel">
                    {h.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <KineticButton
                variant="primary"
                size="lg"
                onClick={() => onQuickAdd(signatureProduct, activeSigFlavor.name)}
              >
                Add to Cart — ${signatureProduct.price.toFixed(2)}
              </KineticButton>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'product', productId: signatureProduct.id })}
                className="text-xs font-semibold uppercase tracking-[0.14em] text-steel hover:text-bone underline underline-offset-4 cursor-pointer py-2"
              >
                Inspect Label
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CHAPTER 03: SHOP ARSENAL */}
      <section id="shop" className="relative z-10 bg-obsidian/58 py-20 lg:py-28 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
                Chapter 03: The Arsenal
              </span>
              <h2 className="mt-2 font-display text-5xl sm:text-6xl uppercase text-bone">
                Pick your fuel.
              </h2>
            </div>

            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter products by category"
            >
              {CATEGORIES.map((cat) => {
                const active = shopFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setShopFilter(cat);
                      soundClick();
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors border whitespace-nowrap ${
                      active
                        ? 'bg-ember text-obsidian border-ember'
                        : 'bg-graphite text-bone border-hairline hover:border-bone'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredProducts.map((p) => (
              <TiltPedestal key={p.id} maxTilt={4} className="group h-full">
                <article className="h-full rounded-lg bg-graphite border border-hairline p-5 flex flex-col justify-between gap-5 transition-colors hover:border-steel/60">
                  <div className="flex flex-col gap-4">
                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'product', productId: p.id })}
                      className="relative block w-full aspect-[4/3] rounded-md overflow-hidden bg-charcoal cursor-pointer text-left"
                      aria-label={`View ${p.name} ${p.editorialSuffix ?? ''} details`}
                    >
                      {p.id === 'daily-multi-05' ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#1d201a,rgba(10,10,11,0.98))] border border-hairline/60 p-4 text-center">
                          <span className="font-mono text-[10px] tracking-[0.28em] text-steel uppercase">IRONVEIL</span>
                          <span className="mt-1 font-display text-4xl uppercase text-bone leading-none">DAILY</span>
                          <span className="font-editorial italic text-2xl text-lime leading-none">complex</span>
                          <span className="mt-2 font-mono text-[10px] text-steel">60 Caps · 30 Srv</span>
                          <span className="mt-3 px-2.5 py-0.5 border border-lime/40 text-[10px] font-mono uppercase tracking-widest text-lime">
                            D3 · K2 · ZINC
                          </span>
                        </div>
                      ) : p.id === 'mass-gainer-06' ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#241611,rgba(10,10,11,0.98))] border border-hairline/60 p-4 text-center">
                          <span className="font-mono text-[10px] tracking-[0.28em] text-steel uppercase">IRONVEIL</span>
                          <span className="mt-1 font-display text-4xl uppercase text-bone leading-none">CLEAN MASS</span>
                          <span className="font-editorial italic text-2xl text-ember leading-none">oat & whey</span>
                          <div className="mt-3 flex items-center gap-3 font-mono text-[10px] text-bone/90 border-t border-hairline pt-2">
                            <span>720 Kcal</span>
                            <span className="text-ember">50g Pro</span>
                            <span>6.1 lb</span>
                          </div>
                        </div>
                      ) : (
                        <SafeImage
                          src={p.heroImg}
                          alt={`${p.name} ${p.editorialSuffix ?? ''}`}
                          fallbackTitle={p.name}
                          className="w-full h-full object-cover teal-orange-grade transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                    </button>

                    <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-steel">
                      <span>
                        {p.category} · {p.tag}
                      </span>
                      <span className="inline-flex items-center gap-1 text-bone tabular-nums">
                        <Star className="w-3 h-3 fill-ember text-ember" aria-hidden="true" />
                        {p.rating} ({p.reviewCount})
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate({ view: 'product', productId: p.id })}
                      className="text-left cursor-pointer"
                    >
                      <h3 className="text-xl font-semibold text-bone group-hover:text-ember transition-colors">
                        {p.name} {p.editorialSuffix ? <span className="font-editorial italic font-normal text-ember">{p.editorialSuffix}</span> : null}
                      </h3>
                    </button>
                    <p className="text-sm text-steel leading-relaxed">{p.summary}</p>
                  </div>

                  <footer className="flex items-center justify-between pt-4 border-t border-hairline">
                    <span className="font-mono text-lg font-semibold text-bone tabular-nums">
                      ${p.price.toFixed(2)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate({ view: 'product', productId: p.id })}
                        className="px-3 py-2 rounded border border-hairline text-[11px] font-semibold uppercase tracking-wider text-steel hover:text-bone hover:border-bone transition-colors cursor-pointer"
                      >
                        Details
                      </button>
                      <KineticButton
                        variant="primary"
                        size="sm"
                        magnetic={false}
                        onClick={() => onQuickAdd(p)}
                      >
                        Quick Add
                      </KineticButton>
                    </div>
                  </footer>
                </article>
              </TiltPedestal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CHAPTER 04: INSIDE THE FORMULA */}
      <section id="formula" className="relative z-10 bg-charcoal/70 py-20 lg:py-28 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6 scroll-reveal">
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
              Chapter 04 · Transparent Dosing
            </span>
            <h2 className="font-display text-5xl sm:text-6xl uppercase text-bone leading-[0.96]">
              Every gram on the label.
            </h2>
            <p className="text-base text-steel max-w-prose leading-relaxed">
              Select any numbered hotspot on Pre-Workout Ignition to inspect the clinical dose, what research suggests it supports, and how it compares to peer-reviewed dosing ranges.
            </p>

            {/* Hotspot selector buttons for keyboard accessibility */}
            <div className="flex flex-wrap gap-2">
              {HOTSPOTS.map((hs, idx) => (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => {
                    setActiveHotspotIdx(idx);
                    soundClick();
                  }}
                  className={`px-3.5 py-2 rounded text-xs font-mono uppercase tracking-wider border cursor-pointer transition-colors ${
                    activeHotspotIdx === idx
                      ? 'bg-ember text-obsidian border-ember font-semibold'
                      : 'bg-graphite text-steel border-hairline hover:text-bone'
                  }`}
                >
                  0{idx + 1}. {hs.name.split(' ')[0]}
                </button>
              ))}
            </div>

            <div className="rounded-lg bg-graphite border border-hairline p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xl font-semibold text-bone">{activeHotspot.name}</span>
                <span className="font-mono text-base font-semibold text-lime tabular-nums whitespace-nowrap">
                  {activeHotspot.dose}
                </span>
              </div>
              <p className="text-sm sm:text-base text-steel leading-relaxed">{activeHotspot.summary}</p>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs text-steel">
                  <span>
                    Typical Research Range: <strong className="text-bone font-mono">{activeHotspot.range}</strong>
                  </span>
                  <span className="text-lime font-medium">Full Clinical Dose</span>
                </div>
                <div className="w-full h-2 rounded-full bg-charcoal overflow-hidden">
                  <div
                    className="h-full bg-ember rounded-full transition-all duration-500"
                    style={{ width: `${activeHotspot.pct}%` }}
                  />
                </div>
              </div>
              <span className="text-xs text-steel-dim">{activeHotspot.source}</span>
            </div>
          </div>

          <div className="lg:col-span-6 scroll-reveal">
            <div className="relative rounded-xl bg-graphite border border-hairline p-6 sm:p-10 flex items-center justify-center overflow-hidden">
              <SafeImage
                src={ASSETS.preworkoutTub}
                alt="Pre-Workout Ignition formula breakdown"
                fallbackTitle="Pre-Workout Ignition"
                className="w-full max-w-md rounded-lg object-cover teal-orange-grade"
              />
              {HOTSPOTS.map((hs, idx) => {
                const isSelected = activeHotspotIdx === idx;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    aria-label={`Inspect ${hs.name} ${hs.dose}`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setActiveHotspotIdx(idx);
                      soundClick();
                    }}
                    style={{ top: hs.top, left: hs.left }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full font-mono text-xs font-bold flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                      isSelected
                        ? 'bg-ember text-obsidian shadow-[0_0_20px_rgba(255,90,31,0.75)]'
                        : 'bg-obsidian/90 text-bone border border-bone/70'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute inset-0 rounded-full bg-ember hotspot-ring" aria-hidden="true" />
                    )}
                    <span className="relative z-10">{idx + 1}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <CinematicDivider accent="lime" label="Formula to Lab Verification transition" />

      {/* 7. CHAPTER 05: LAB VERIFICATION PREVIEW (DEMO DATA) */}
      <section id="batch-check" className="relative z-10 bg-obsidian/55 py-20 lg:py-28 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5 scroll-reveal">
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
              Chapter 05 · Lab Verification (Demo Data)
            </span>
            <h2 className="font-display text-5xl sm:text-6xl uppercase text-bone leading-[0.96]">
              Don't trust us. Check the{' '}
              <span className="font-editorial italic lowercase font-normal text-ember">batch.</span>
            </h2>
            <p className="text-base text-steel max-w-prose leading-relaxed">
              Preview our lot verification experience below. All batch records in this preview are clearly marked{' '}
              <strong className="text-bone">DEMO DATA</strong> — fictional sample records demonstrating the verification interface.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runMiniBatchCheck();
              }}
              className="flex flex-col sm:flex-row gap-3 pt-1"
            >
              <label htmlFor="mini-batch-input" className="sr-only">
                Batch lot code
              </label>
              <input
                id="mini-batch-input"
                type="text"
                value={miniLotInput}
                onChange={(e) => setMiniLotInput(e.target.value)}
                placeholder="Enter lot code (e.g. IV-2026-084)"
                className="flex-1 rounded bg-graphite border border-hairline px-4 py-3 text-bone font-mono text-sm uppercase tracking-wider focus:outline-none focus:border-ember"
              />
              <KineticButton type="submit" variant="primary" loading={miniScanning}>
                Verify Lot
              </KineticButton>
            </form>

            <div className="flex flex-wrap items-center gap-3 text-xs text-steel">
              <span>Demo lots:</span>
              {SAMPLE_LOT_CODES.slice(0, 3).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => runMiniBatchCheck(code)}
                  className="font-mono text-ember hover:underline cursor-pointer"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 scroll-reveal">
            <div className="relative rounded-xl bg-[#101012]/90 coa-blueprint-grid border border-hairline p-6 sm:p-8 overflow-hidden flex flex-col gap-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
              {/* Top-left lime calibration corner bracket */}
              <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-lime/80 rounded-tl-xl" />
              {miniScanning && (
                <div
                  aria-hidden="true"
                  className="scan-beam absolute inset-x-0 top-0 h-1 bg-lime shadow-[0_0_24px_#D4FF3A] pointer-events-none z-20"
                />
              )}

              <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-widest text-lime">
                    DEMO DATA · Sample Verification Record
                  </span>
                  <h3 className="mt-1 text-xl font-semibold text-bone tabular-nums">
                    {miniBatchResult.status === 'verified'
                      ? `Lot #${miniBatchResult.code} — ${miniBatchResult.record.productName}`
                      : 'Verification Check Required'}
                  </h3>
                </div>
                {miniBatchResult.status === 'verified' ? (
                  <ShieldCheck className="w-7 h-7 text-lime shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="w-7 h-7 text-danger shrink-0" aria-hidden="true" />
                )}
              </div>

              {miniBatchResult.status === 'verified' ? (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="rounded bg-charcoal border border-hairline p-3">
                      <span className="text-steel block uppercase tracking-wider">Potency (Demo)</span>
                      <span className="mt-1 inline-flex items-center gap-1.5 text-lime font-mono font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {miniBatchResult.record.potencyBadge}
                      </span>
                    </div>
                    <div className="rounded bg-charcoal border border-hairline p-3">
                      <span className="text-steel block uppercase tracking-wider">Heavy Metals (Demo)</span>
                      <span className="mt-1 inline-flex items-center gap-1.5 text-lime font-mono font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {miniBatchResult.record.heavyMetalsSummary}
                      </span>
                    </div>
                    <div className="rounded bg-charcoal border border-hairline p-3">
                      <span className="text-steel block uppercase tracking-wider">Microbial (Demo)</span>
                      <span className="mt-1 inline-flex items-center gap-1.5 text-lime font-mono font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {miniBatchResult.record.microbialSummary}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-steel leading-relaxed">
                    Fictional sample output displayed for interactive preview only. Not a real laboratory certificate.
                  </p>
                </div>
              ) : (
                <p className="text-sm text-danger">{miniBatchResult.message}</p>
              )}

              <div>
                <KineticButton
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onNavigate({
                      view: 'verify',
                      lotCode: miniBatchResult.status === 'verified' ? miniBatchResult.code : undefined,
                    })
                  }
                  icon={<ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
                >
                  Open Full Verification Portal
                </KineticButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CHAPTER 06: PROOF IN THE IRON (RESULTS) */}
      <section id="results" className="relative z-10 bg-charcoal/70 py-20 lg:py-28 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
                Chapter 06 · Proof in the Iron
              </span>
              <h2 className="mt-2 font-display text-5xl sm:text-6xl uppercase text-bone">
                Real lifters. Unedited results.
              </h2>
            </div>
            <span className="text-xs uppercase tracking-widest text-steel">Individual results vary.</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Draggable Before/After Comparison Slider */}
            <div className="lg:col-span-6 scroll-reveal">
              <div
                ref={baContainerRef}
                className="relative h-[380px] sm:h-[420px] rounded-xl overflow-hidden border border-hairline select-none bg-obsidian"
                onPointerDown={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setBaPercent(Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100)));
                  setDraggingBA(true);
                }}
              >
                <SafeImage
                  src={ASSETS.athleteMarcus}
                  alt="Week 12 peak strength session"
                  fallbackTitle="Week 12"
                  className="absolute inset-0 w-full h-full object-cover object-top teal-orange-grade pointer-events-none"
                />
                <div
                  className="absolute inset-0 overflow-hidden pointer-events-none"
                  style={{ clipPath: `inset(0 ${100 - baPercent}% 0 0)` }}
                >
                  <SafeImage
                    src={ASSETS.athleteMarcus}
                    alt="Week 01 baseline training photo"
                    fallbackTitle="Week 01"
                    className="w-full h-full object-cover object-top grayscale contrast-125 brightness-75"
                  />
                </div>

                {/* Handle */}
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label="Before and after comparison slider"
                  aria-valuemin={5}
                  aria-valuemax={95}
                  aria-valuenow={Math.round(baPercent)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowLeft') setBaPercent((p) => Math.max(5, p - 5));
                    if (e.key === 'ArrowRight') setBaPercent((p) => Math.min(95, p + 5));
                  }}
                  style={{ left: `${baPercent}%` }}
                  className="absolute top-0 bottom-0 -ml-[1px] w-[2px] bg-ember cursor-ew-resize flex items-center justify-center focus-visible:outline-2 focus-visible:outline-lime"
                >
                  <div className="w-10 h-10 rounded-full bg-ember text-obsidian flex items-center justify-center shadow-[0_0_24px_rgba(255,90,31,0.55)]">
                    <GripVertical className="w-5 h-5" aria-hidden="true" />
                  </div>
                </div>

                <span className="absolute top-4 left-4 px-3 py-1 rounded bg-obsidian/85 text-[11px] font-mono uppercase tracking-wider text-bone pointer-events-none">
                  Week 01
                </span>
                <span className="absolute top-4 right-4 px-3 py-1 rounded bg-obsidian/90 border border-ember/50 text-[11px] font-mono uppercase tracking-wider text-ember pointer-events-none">
                  Week 12
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-5 scroll-reveal">
              <div className="rounded-lg bg-graphite border border-hairline p-6 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-lg font-semibold text-bone">Marcus V. — Powerlifting</span>
                  <span className="font-mono text-xs uppercase tracking-wider text-lime">+35 lb Squat</span>
                </div>
                <p className="text-sm sm:text-base text-steel leading-relaxed">
                  "Consistent 5g Creatine + Whey Isolate 01 across a 12-week peaking block. Zero stomach heaviness before heavy singles."
                </p>
              </div>
              <div className="rounded-lg bg-graphite border border-hairline p-6 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-lg font-semibold text-bone">Elena R. — Track & Sprints</span>
                  <span className="font-mono text-xs uppercase tracking-wider text-lime">94% Session Completion</span>
                </div>
                <p className="text-sm sm:text-base text-steel leading-relaxed">
                  "Recovery Electrolytes kept cramping out of two-a-day track sessions in August heat."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CinematicDivider label="Results to Athlete Roster transition" />

      {/* 9. CHAPTER 07: THE ROSTER — EXACT TARGET LAYOUT */}
      <section id="athletes" className="relative z-10 bg-obsidian/55 py-20 lg:py-28 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
              Chapter 07: The Roster
            </span>
            <h2 className="mt-2 font-display text-5xl sm:text-6xl uppercase text-bone">
              Built with the athletes who test it.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ATHLETES.map((ath, idx) => {
              const recProd = PRODUCTS.find((p) => p.id === ath.recommendedProductId) ?? PRODUCTS[0];
              const isElena = idx === 1;
              const isDevon = idx === 2;
              return (
                <article
                  key={ath.id}
                  className="group rounded-xl bg-[#101012]/92 border border-hairline overflow-hidden flex flex-col justify-between transition-colors hover:border-ember/60 shadow-[0_18px_48px_rgba(0,0,0,0.55)]"
                >
                  <div>
                    {isElena ? (
                      <div className="relative h-64 bg-gradient-to-b from-[#171913] to-[#101012] p-7 flex flex-col justify-between border-b border-hairline/70">
                        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-lime">
                          Track Record · 02
                        </span>
                        <div>
                          <div className="font-display text-6xl sm:text-7xl leading-none text-bone tabular-nums">
                            11.18<span className="text-lime text-4xl sm:text-5xl">s</span>
                          </div>
                          <span className="mt-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-steel">
                            100m Personal Best
                          </span>
                        </div>
                        <div className="h-[1px] w-full bg-lime/65" />
                      </div>
                    ) : isDevon ? (
                      <div className="relative h-64 bg-gradient-to-b from-[#1b1411] to-[#101012] p-7 flex flex-col justify-between border-b border-hairline/70">
                        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ember">
                          Platform Record · 03
                        </span>
                        <div>
                          <div className="font-display text-6xl sm:text-7xl leading-none text-bone tabular-nums">
                            185<span className="text-ember text-4xl sm:text-5xl">kg</span>
                          </div>
                          <span className="mt-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-steel">
                            Competition Clean & Jerk
                          </span>
                        </div>
                        <div className="h-[1px] w-full bg-ember/65" />
                      </div>
                    ) : (
                      <div className="relative h-64 overflow-hidden bg-charcoal border-b border-hairline/70">
                        <SafeImage
                          src={ath.img}
                          alt={ath.alt}
                          fallbackTitle={ath.name}
                          className="w-full h-full object-cover object-top grayscale contrast-125 transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#101012] via-transparent to-transparent" />
                      </div>
                    )}

                    <div className="p-6 flex flex-col gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-ember">
                        {ath.discipline}
                      </span>
                      <h3 className="text-2xl font-semibold text-bone">{ath.name}</h3>
                      <p className="text-sm font-mono text-steel tabular-nums">{ath.credential}</p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2">
                    <button
                      type="button"
                      onClick={() => onQuickAdd(recProd)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-bone hover:text-ember transition-colors cursor-pointer"
                    >
                      Shop Their Stack
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. CHAPTER 08: BUILD YOUR STACK QUIZ */}
      <section id="quiz" className="relative z-10 bg-charcoal/70 py-20 lg:py-28 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-3xl mx-auto rounded-xl bg-graphite border border-hairline p-6 sm:p-10 flex flex-col gap-6 scroll-reveal">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
              Chapter 08 · Custom Protocol
            </span>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl uppercase text-bone">
              Find your stack in 60 seconds.
            </h2>
          </div>

          <div className="w-full h-1.5 rounded-full bg-charcoal overflow-hidden">
            <div
              className="h-full bg-ember transition-all duration-300"
              style={{ width: `${quizComplete ? 100 : (quizStep / QUIZ_STEPS.length) * 100}%` }}
            />
          </div>

          {!quizComplete ? (
            <div className="flex flex-col gap-4">
              <p className="text-lg font-semibold text-bone">{QUIZ_STEPS[quizStep - 1].question}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {QUIZ_STEPS[quizStep - 1].options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      soundClick();
                      setQuizAnswers((prev) => ({ ...prev, [quizStep]: opt.value }));
                      setQuizStep((s) => s + 1);
                    }}
                    className="btn-metallic p-4 rounded-lg border border-hairline bg-charcoal hover:border-ember text-left text-sm sm:text-base font-medium text-bone cursor-pointer transition-colors"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 pt-2 border-t border-hairline">
              <span className="text-xs font-mono uppercase tracking-widest text-lime">
                {recommended.title}
              </span>
              <p className="text-lg text-bone font-medium">{recommended.subtitle}</p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <KineticButton
                  variant="primary"
                  size="md"
                  onClick={() => onAddBundle(recommended.productIds)}
                >
                  Add All to Cart — ${recommended.bundlePrice.toFixed(2)}
                </KineticButton>
                <button
                  type="button"
                  onClick={() => {
                    setQuizStep(1);
                    setQuizAnswers({});
                  }}
                  className="text-xs font-semibold uppercase tracking-wider text-steel hover:text-bone underline cursor-pointer"
                >
                  Retake Quiz
                </button>
              </div>
            </div>
          )}

          <p className="text-xs text-steel-dim">Product suggestion only, not medical advice.</p>
        </div>
      </section>

      {/* 11. CHAPTER 09: PRICING & SUBSCRIPTION */}
      <section id="pricing" className="relative z-10 bg-obsidian/62 py-20 lg:py-28 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
                Chapter 09 · Routine
              </span>
              <h2 className="mt-2 font-display text-5xl sm:text-6xl uppercase text-bone leading-[0.96]">
                Show up every day. Save on the routine.
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-graphite border border-hairline self-start">
              <button
                type="button"
                aria-pressed={!billingSub}
                onClick={() => {
                  setBillingSub(false);
                  soundClick();
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                  !billingSub ? 'bg-ember text-obsidian' : 'text-steel hover:text-bone'
                }`}
              >
                One-Time
              </button>
              <button
                type="button"
                aria-pressed={billingSub}
                onClick={() => {
                  setBillingSub(true);
                  soundClick();
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                  billingSub ? 'bg-ember text-obsidian' : 'text-steel hover:text-bone'
                }`}
              >
                Subscribe & Save 15%
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {[
              {
                name: 'Starter',
                once: 78,
                sub: 66,
                featured: false,
                perks: ['Whey Isolate 01 (30 servings)', 'Creatine Monohydrate (60 servings)'],
                ids: ['whey-isolate-01', 'creatine-mono-02'],
                cta: 'Select Starter',
              },
              {
                name: 'Pro Stack',
                once: 124,
                sub: 105,
                featured: true,
                perks: ['Whey Isolate 01 + Creatine', 'Pre-Workout Ignition', 'Free Priority Shipping'],
                ids: ['whey-isolate-01', 'creatine-mono-02', 'pre-ignition-03'],
                cta: 'Select Pro Stack',
              },
              {
                name: 'Elite',
                once: 172,
                sub: 146,
                featured: false,
                perks: ['Full 5-Product Daily System', 'Recovery Electrolytes + Multi', 'Priority Lot Alerts'],
                ids: ['whey-isolate-01', 'creatine-mono-02', 'pre-ignition-03', 'recovery-electrolytes-04', 'daily-multi-05'],
                cta: 'Select Elite',
              },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`rounded-xl bg-graphite p-8 flex flex-col justify-between gap-8 border ${
                  tier.featured ? 'border-2 border-ember shadow-[0_14px_40px_rgba(255,90,31,0.12)]' : 'border-hairline'
                }`}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-mono uppercase tracking-widest ${tier.featured ? 'text-ember' : 'text-steel'}`}>
                      {tier.name}
                    </span>
                    {tier.featured && (
                      <span className="text-[11px] font-mono uppercase tracking-wider text-lime">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <div className="font-display text-6xl text-bone tabular-nums leading-none">
                    ${billingSub ? tier.sub : tier.once}
                  </div>
                  <ul className="flex flex-col gap-2.5 text-sm text-steel pt-2">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-lime shrink-0" aria-hidden="true" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <KineticButton
                  variant={tier.featured ? 'primary' : 'outline'}
                  className="w-full"
                  onClick={() => onAddBundle(tier.ids)}
                >
                  {tier.cta}
                </KineticButton>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. CHAPTER 10: COMPARISON TABLE */}
      <section id="comparison" className="relative z-10 bg-charcoal/74 py-20 lg:py-28 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-5xl mx-auto flex flex-col gap-8">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
              Chapter 10 · The Standard
            </span>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl uppercase text-bone">
              Open-label accountability.
            </h2>
          </div>

          <div className="overflow-x-auto rounded-lg border border-hairline bg-graphite">
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-hairline text-xs font-mono uppercase tracking-wider text-steel">
                  <th className="p-4">Standard</th>
                  <th className="p-4 bg-ember/12 text-ember border-x border-ember/30">IRONVEIL</th>
                  <th className="p-4">Industry Average</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-hairline">
                {[
                  ['Label Transparency', '100% Exact Milligram Disclosure', 'Proprietary Blends'],
                  ['Batch Verification', 'Lot-by-Lot Portal (Demo Preview)', 'Occasional Internal Checks'],
                  ['Active Dosing', 'Research-Range Dosages', 'Under-dosed Fillers'],
                  ['Price Per Serving', '$1.53 – $1.80', '$2.10 – $2.85'],
                ].map(([label, ours, avg]) => (
                  <tr key={label} className="hover:bg-graphite-high transition-colors">
                    <td className="p-4 text-bone">{label}</td>
                    <td className="p-4 bg-ember/8 text-bone border-x border-ember/30 font-semibold tabular-nums">
                      {ours}
                    </td>
                    <td className="p-4 text-steel tabular-nums">{avg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 13. TESTIMONIALS */}
      <section className="relative z-10 bg-obsidian/70 py-20 lg:py-24 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-6">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-lime">
            Verified Buyer Reviews
          </span>
          <blockquote className="font-editorial italic text-3xl sm:text-4xl lg:text-5xl text-bone leading-tight text-balance">
            "{currentQuote.quote}"
          </blockquote>
          <div className="text-xs uppercase tracking-widest text-steel">
            <span className="text-bone font-semibold">{currentQuote.author}</span> · {currentQuote.role}
          </div>
          <div className="flex items-center gap-2 pt-2">
            {TESTIMONIALS.map((t, i) => (
              <button
                key={t.author}
                type="button"
                aria-label={`Show review by ${t.author}`}
                onClick={() => {
                  setQuoteIdx(i);
                  soundClick();
                }}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === quoteIdx ? 'w-8 bg-ember' : 'w-3 bg-hairline hover:bg-steel'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 14. FAQ WITH LIVE SEARCH */}
      <section id="faq" className="relative z-10 bg-charcoal/78 py-20 lg:py-24 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-4xl mx-auto flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">Support</span>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl uppercase text-bone">
                Questions, answered directly.
              </h2>
            </div>
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-steel absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search FAQ"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder="Search questions..."
                className="w-full rounded bg-graphite border border-hairline pl-9 pr-3 py-2.5 text-sm text-bone focus:outline-none focus:border-ember"
              />
            </div>
          </div>

          <div className="divide-y divide-hairline border-y border-hairline">
            {visibleFaqs.length ? (
              visibleFaqs.map((item) => (
                <details key={item.q} className="group py-4">
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none text-lg font-medium text-bone hover:text-ember transition-colors">
                    <span>{item.q}</span>
                    <Plus className="w-5 h-5 text-ember shrink-0 transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
                  </summary>
                  <p className="pt-3 text-sm sm:text-base text-steel leading-relaxed max-w-3xl">
                    {item.a}
                  </p>
                </details>
              ))
            ) : (
              <p className="py-6 text-sm text-steel">No matching questions found.</p>
            )}
          </div>
        </div>
      </section>

      {/* 15. CHAPTER 11: JOURNAL */}
      <section id="journal" className="relative z-10 bg-obsidian/74 py-20 lg:py-28 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
              Chapter 11 · The Journal
            </span>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl uppercase text-bone">
              Field notes from the lab & platform.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {JOURNAL_ARTICLES.map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => onOpenArticle(art)}
                className="group rounded-lg bg-graphite border border-hairline overflow-hidden flex flex-col text-left cursor-pointer hover:border-ember/70 transition-colors"
              >
                <div className="h-52 w-full overflow-hidden bg-charcoal">
                  <SafeImage
                    src={art.img}
                    alt={art.alt}
                    fallbackTitle={art.title}
                    className="w-full h-full object-cover teal-orange-grade transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6 flex flex-col gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-steel">
                    {art.category} · {art.readTime}
                  </span>
                  <h3 className="text-xl font-semibold text-bone group-hover:text-ember transition-colors">
                    {art.title}
                  </h3>
                  <p className="text-sm text-steel leading-relaxed">{art.excerpt}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 16. INNER CIRCLE 3D FLIP CARD */}
      <section id="inner-circle" className="relative z-10 bg-charcoal/80 py-20 lg:py-28 px-4 lg:px-8 xl:pr-24 border-b border-hairline/70">
        <div className="max-w-xl mx-auto flip-scene">
          <div className={`flip-card-inner relative rounded-xl border border-hairline bg-graphite min-h-[260px] ${circleFlipped ? 'is-flipped' : ''}`}>
            {/* Front Face */}
            <div className="flip-face p-8 sm:p-10 flex flex-col gap-4 text-center">
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
                First Order Offer
              </span>
              <h2 className="font-display text-4xl sm:text-5xl uppercase text-bone">
                Join the Inner Circle.
              </h2>
              <p className="text-sm text-steel">
                Early access to small-batch flavor drops and 15% off your first stack (demo code).
              </p>
              <form onSubmit={handleCircleSubmit} className="flex flex-col sm:flex-row gap-3 pt-2" noValidate>
                <label htmlFor="circle-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="circle-email"
                  type="email"
                  value={circleEmail}
                  onChange={(e) => {
                    setCircleEmail(e.target.value);
                    if (circleError) setCircleError('');
                  }}
                  placeholder="you@domain.com"
                  className="flex-1 rounded bg-charcoal border border-hairline px-4 py-3 text-bone text-sm focus:outline-none focus:border-ember"
                />
                <KineticButton type="submit" variant="primary">
                  Unlock 15% Off
                </KineticButton>
              </form>
              {circleError && <p className="text-xs text-danger">{circleError}</p>}
            </div>

            {/* Back Face */}
            <div className="flip-face flip-back absolute inset-0 p-8 sm:p-10 flex flex-col items-center justify-center gap-3 text-center">
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-lime">
                Welcome to IRONVEIL
              </span>
              <p className="font-display text-6xl uppercase text-bone tracking-wider">IRON15</p>
              <p className="text-sm text-steel">
                Enter <strong className="text-bone font-mono">IRON15</strong> inside your shopping cart for a 15% demo discount.
              </p>
              <button
                type="button"
                onClick={() => setCircleFlipped(false)}
                className="mt-2 text-xs uppercase tracking-wider text-steel hover:text-bone underline cursor-pointer"
              >
                Use a different email
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
