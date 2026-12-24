import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Box,
  Check,
  ChevronDown,
  Image as ImageIcon,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  ZoomIn,
} from 'lucide-react';
import { Product, PRODUCTS } from '../data/ironveilData';
import { computeUnitPrice } from '../utils/storeLogic';
import { KineticButton, SafeImage, TiltPedestal } from './ui/MotionPrimitives';
import { IronveilProduct3D } from './IronveilProduct3D';
import { AppRoute } from './Navbar';

interface ProductDetailPageProps {
  productId: string;
  onNavigate: (next: AppRoute, sectionId?: string) => void;
  onAddToCart: (payload: {
    product: Product;
    flavorName: string;
    purchaseMode: 'once' | 'sub';
    qty: number;
  }) => void;
  onAddBundle: (productIds: string[]) => void;
  soundClick: () => void;
}

type InfoTab = 'description' | 'ingredients' | 'benefits' | 'lab';

export function ProductDetailPage({
  productId,
  onNavigate,
  onAddToCart,
  onAddBundle,
  soundClick,
}: ProductDetailPageProps) {
  const product = PRODUCTS.find((p) => p.id === productId) ?? PRODUCTS[0];

  const [galleryIdx, setGalleryIdx] = useState(0);
  const [viewerMode, setViewerMode] = useState<'studio' | '3d'>('studio');
  const [flavorIdx, setFlavorIdx] = useState(0);
  const [purchaseMode, setPurchaseMode] = useState<'once' | 'sub'>('sub');
  const [qty, setQty] = useState(1);
  const [nfOpen, setNfOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<InfoTab>('description');
  const [reviewFilter, setReviewFilter] = useState<'all' | '5' | '4'>('all');
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Reset per-product local state on route switch
  useEffect(() => {
    setGalleryIdx(0);
    setViewerMode('studio');
    setFlavorIdx(0);
    setQty(1);
    setNfOpen(false);
    setActiveTab('description');
    setReviewFilter('all');
  }, [productId]);

  const activeGallery = product.gallery[galleryIdx] ?? product.gallery[0];
  const activeFlavor = product.flavors[flavorIdx] ?? product.flavors[0];
  const unitPrice = computeUnitPrice(product.price, purchaseMode);
  const subPrice = computeUnitPrice(product.price, 'sub');
  const lineTotal = (unitPrice * qty).toFixed(2);

  const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);
  const bundlePrice = (
    product.price +
    related.slice(0, 2).reduce((sum, p) => sum + p.price, 0)
  ).toFixed(2);

  const filteredReviews = product.reviews.filter((r) =>
    reviewFilter === 'all' ? true : String(r.stars) === reviewFilter
  );

  const handleAddClick = () => {
    onAddToCart({
      product,
      flavorName: activeFlavor.name,
      purchaseMode,
      qty,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  const tabs: { id: InfoTab; label: string }[] = [
    { id: 'description', label: 'Overview' },
    { id: 'ingredients', label: 'Ingredients' },
    { id: 'benefits', label: 'Benefits' },
    { id: 'lab', label: 'Lab Info (Demo)' },
  ];

  return (
    <div className="bg-obsidian">
      {/* BREADCRUMB & PRODUCT HERO */}
      <section className="py-8 lg:py-12 px-4 lg:px-8 border-b border-hairline">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-steel"
            >
              <button
                type="button"
                onClick={() => onNavigate({ view: 'home' })}
                className="hover:text-bone cursor-pointer"
              >
                Home
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'home' }, 'shop')}
                className="hover:text-bone cursor-pointer"
              >
                {product.category}
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-ember">
                {product.name} {product.editorialSuffix ?? ''}
              </span>
            </nav>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' }, 'shop')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-steel hover:text-bone cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back to Arsenal
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left: Interactive Gallery & 3D Product Realm */}
            <div className="lg:col-span-6 flex flex-col gap-4 lg:sticky lg:top-24">
              {/* Mode Switcher */}
              <div className="flex items-center justify-between gap-3">
                <div
                  className="inline-flex items-center gap-1 p-1 rounded bg-graphite border border-hairline"
                  role="group"
                  aria-label="Product showcase view mode"
                >
                  <button
                    type="button"
                    aria-pressed={viewerMode === 'studio'}
                    onClick={() => {
                      setViewerMode('studio');
                      soundClick();
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors ${
                      viewerMode === 'studio'
                        ? 'bg-ember text-obsidian font-semibold'
                        : 'text-steel hover:text-bone'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    Studio View
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewerMode === '3d'}
                    onClick={() => {
                      setViewerMode('3d');
                      soundClick();
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors ${
                      viewerMode === '3d'
                        ? 'bg-ember text-obsidian font-semibold'
                        : 'text-steel hover:text-bone'
                    }`}
                  >
                    <Box className="w-3.5 h-3.5" aria-hidden="true" />
                    3D Realm 360°
                  </button>
                </div>

                <span className="hidden sm:inline text-[11px] font-mono uppercase tracking-widest text-steel-dim">
                  {activeFlavor.name} Lighting
                </span>
              </div>

              {viewerMode === '3d' ? (
                <div className="relative rounded-xl bg-obsidian border border-ember/40 overflow-hidden aspect-[4/4.05] max-h-[600px] w-full shadow-[0_0_50px_rgba(255,90,31,0.08)]">
                  <IronveilProduct3D
                    imageSrc={activeGallery.src}
                    productName={`${product.name} ${product.editorialSuffix ?? ''}`}
                    accentHex={activeFlavor.accentHex}
                  />
                </div>
              ) : (
                <TiltPedestal maxTilt={3} className="group">
                  <div className="relative rounded-xl bg-graphite border border-hairline overflow-hidden aspect-[4/4.6] flex items-center justify-center">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeGallery.src}
                        initial={{ opacity: 0.25, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0.25 }}
                        transition={{ duration: 0.28 }}
                        className="w-full h-full"
                      >
                        <SafeImage
                          src={activeGallery.src}
                          alt={activeGallery.alt}
                          fallbackTitle={product.name}
                          className="w-full h-full object-cover teal-orange-grade transition-transform duration-700 group-hover:scale-110"
                        />
                      </motion.div>
                    </AnimatePresence>

                    <div className="absolute top-4 left-4 px-3 py-1.5 rounded bg-obsidian/90 border border-hairline">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-lime">
                        {activeGallery.label}
                      </span>
                    </div>
                    <div className="hidden sm:flex absolute bottom-4 right-4 px-2.5 py-1.5 rounded bg-obsidian/85 border border-hairline items-center gap-1.5 text-steel">
                      <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="text-[10px] font-mono uppercase tracking-wider">Hover to Zoom</span>
                    </div>
                  </div>
                </TiltPedestal>
              )}

              <div className="grid grid-cols-3 gap-3">
                {product.gallery.map((g, idx) => (
                  <button
                    key={`${g.src}-${idx}`}
                    type="button"
                    onClick={() => {
                      setGalleryIdx(idx);
                      soundClick();
                    }}
                    aria-label={`Select gallery image ${idx + 1}: ${g.label}`}
                    className={`rounded-md overflow-hidden h-24 bg-graphite cursor-pointer border-2 transition-colors ${
                      idx === galleryIdx ? 'border-ember' : 'border-hairline hover:border-bone'
                    }`}
                  >
                    <SafeImage
                      src={g.src}
                      alt={g.alt}
                      fallbackTitle={g.label}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Contiguous Purchase Module */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="uppercase tracking-[0.16em] text-ember">
                    {product.category} · {product.servings} Servings
                  </span>
                  <a
                    href="#pdp-reviews"
                    className="inline-flex items-center gap-1 text-steel hover:text-bone tabular-nums"
                  >
                    <Star className="w-3.5 h-3.5 fill-ember text-ember" aria-hidden="true" />
                    {product.rating} ({product.reviewCount} Reviews)
                  </a>
                </div>

                <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase text-bone leading-[0.94]">
                  {product.name}{' '}
                  {product.editorialSuffix ? (
                    <span className="font-editorial italic lowercase font-normal text-ember">
                      {product.editorialSuffix}
                    </span>
                  ) : null}
                </h1>
                <p className="text-base sm:text-lg text-steel leading-relaxed">{product.description}</p>
              </div>

              {/* Flavor Swatches */}
              <div className="flex flex-col gap-3 p-4 rounded-lg bg-graphite border border-hairline">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono uppercase tracking-widest text-steel">Variant</span>
                  <span className="font-semibold text-bone">{activeFlavor.name}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.flavors.map((flv, idx) => {
                    const active = idx === flavorIdx;
                    return (
                      <button
                        key={flv.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setFlavorIdx(idx);
                          soundClick();
                        }}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer border transition-colors ${
                          active
                            ? 'bg-ember text-obsidian border-ember'
                            : 'bg-charcoal text-bone border-hairline hover:border-bone'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-white/30"
                          style={{ backgroundColor: flv.swatchHex }}
                          aria-hidden="true"
                        />
                        {flv.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Purchase Mode Selector */}
              <div className="flex flex-col gap-2.5">
                <label
                  className={`flex items-center justify-between p-4 rounded-lg bg-graphite cursor-pointer border-2 transition-colors ${
                    purchaseMode === 'sub' ? 'border-ember' : 'border-hairline hover:border-steel'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="purchase-mode"
                      checked={purchaseMode === 'sub'}
                      onChange={() => setPurchaseMode('sub')}
                      className="accent-ember w-4 h-4"
                    />
                    <div>
                      <span className="block text-sm sm:text-base font-semibold text-bone">
                        Subscribe & Save 15%
                      </span>
                      <span className="block text-xs text-steel">
                        Deliver every 30 days · Cancel anytime
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-lg font-semibold text-lime tabular-nums">
                    ${subPrice.toFixed(2)}
                  </span>
                </label>

                <label
                  className={`flex items-center justify-between p-4 rounded-lg bg-graphite cursor-pointer border-2 transition-colors ${
                    purchaseMode === 'once' ? 'border-ember' : 'border-hairline hover:border-steel'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="purchase-mode"
                      checked={purchaseMode === 'once'}
                      onChange={() => setPurchaseMode('once')}
                      className="accent-ember w-4 h-4"
                    />
                    <div>
                      <span className="block text-sm sm:text-base font-semibold text-bone">
                        One-Time Purchase
                      </span>
                      <span className="block text-xs text-steel tabular-nums">
                        In stock ({product.stock} tubs ready)
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-lg font-semibold text-bone tabular-nums">
                    ${product.price.toFixed(2)}
                  </span>
                </label>
              </div>

              {/* Quantity Stepper + Add to Cart */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="inline-flex items-center justify-between rounded bg-graphite border border-hairline px-2 h-14 sm:w-36 shrink-0">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => {
                      setQty((q) => Math.max(1, q - 1));
                      soundClick();
                    }}
                    className="w-9 h-9 rounded flex items-center justify-center text-bone hover:bg-graphite-high cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="font-mono text-base font-semibold text-bone tabular-nums" data-testid="pdp-qty">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => {
                      setQty((q) => Math.min(20, q + 1));
                      soundClick();
                    }}
                    className="w-9 h-9 rounded flex items-center justify-center text-bone hover:bg-graphite-high cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <KineticButton
                  variant="primary"
                  size="lg"
                  onClick={handleAddClick}
                  className="flex-1 h-14"
                  icon={
                    addedFeedback ? (
                      <Check className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    )
                  }
                >
                  {addedFeedback ? 'Added to Stack' : `Add to Cart — $${lineTotal}`}
                </KineticButton>
              </div>

              {/* Dynamic Nutrition Facts Panel */}
              <div className="rounded-lg bg-graphite border border-hairline p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-hairline pb-3">
                  <div>
                    <h2 className="font-display text-3xl uppercase text-bone">Nutrition Facts</h2>
                    <span className="text-xs font-mono text-steel tabular-nums">
                      Serving Size: {product.servingLabel} · {product.servings} Servings
                    </span>
                  </div>
                  <span className="font-display text-4xl text-ember tabular-nums">
                    {activeFlavor.calories}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-3 text-center py-2 border-b border-hairline">
                  <div>
                    <span className="block font-mono text-xl font-semibold text-bone tabular-nums">
                      {activeFlavor.protein}
                    </span>
                    <span className="text-[11px] uppercase tracking-wider text-steel">Protein</span>
                  </div>
                  <div>
                    <span className="block font-mono text-xl font-semibold text-bone tabular-nums">
                      {activeFlavor.carbs}
                    </span>
                    <span className="text-[11px] uppercase tracking-wider text-steel">Carbs</span>
                  </div>
                  <div>
                    <span className="block font-mono text-xl font-semibold text-bone tabular-nums">
                      {activeFlavor.fat}
                    </span>
                    <span className="text-[11px] uppercase tracking-wider text-steel">Fat</span>
                  </div>
                  <div>
                    <span className="block font-mono text-xl font-semibold text-lime tabular-nums">
                      {activeFlavor.sugar}
                    </span>
                    <span className="text-[11px] uppercase tracking-wider text-steel">Added Sugar</span>
                  </div>
                </div>

                <button
                  type="button"
                  aria-expanded={nfOpen}
                  onClick={() => {
                    setNfOpen((o) => !o);
                    soundClick();
                  }}
                  className="flex items-center justify-between w-full text-xs font-mono uppercase tracking-wider text-ember hover:underline cursor-pointer"
                >
                  <span>
                    {nfOpen ? 'Collapse Full Amino & Active Panel' : 'Expand Full Amino & Active Panel'}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${nfOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {nfOpen && (
                  <div className="flex flex-col gap-2 pt-3 border-t border-hairline text-sm text-steel">
                    {product.aminoOrActives.map((row) => (
                      <div key={row.name} className="flex justify-between tabular-nums">
                        <span>{row.name}</span>
                        <span className="font-mono text-bone">{row.amount}</span>
                      </div>
                    ))}
                    <p className="pt-3 text-xs text-steel-dim leading-relaxed">
                      <strong className="text-steel">Ingredients:</strong> {activeFlavor.ingredients}
                    </p>
                  </div>
                )}
              </div>

              {/* Interactive Product Info Tabs */}
              <div className="rounded-lg bg-graphite border border-hairline overflow-hidden">
                <div
                  role="tablist"
                  aria-label="Product information tabs"
                  className="flex overflow-x-auto border-b border-hairline bg-charcoal"
                >
                  {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        type="button"
                        aria-selected={isActive}
                        onClick={() => {
                          setActiveTab(tab.id);
                          soundClick();
                        }}
                        className={`relative px-4 py-3 text-xs font-semibold uppercase tracking-wider whitespace-nowrap cursor-pointer transition-colors ${
                          isActive ? 'text-ember bg-graphite' : 'text-steel hover:text-bone'
                        }`}
                      >
                        {tab.label}
                        {isActive && (
                          <span className="absolute inset-x-0 bottom-0 h-[2px] bg-ember" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="p-6 text-sm text-steel leading-relaxed">
                  {activeTab === 'description' && (
                    <p>{product.description} Manufactured in small runs with zero proprietary blend concealment.</p>
                  )}
                  {activeTab === 'ingredients' && (
                    <div className="flex flex-col gap-2">
                      <p className="text-bone font-medium">Exact Active Formula ({activeFlavor.name}):</p>
                      <p>{activeFlavor.ingredients}</p>
                    </div>
                  )}
                  {activeTab === 'benefits' && (
                    <ul className="flex flex-col gap-3">
                      {product.benefits.map((b) => (
                        <li key={b.title} className="flex flex-col">
                          <span className="text-bone font-semibold">{b.title}</span>
                          <span>{b.detail}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {activeTab === 'lab' && (
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-2 text-lime font-mono text-xs uppercase tracking-wider">
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        DEMO DATA · Sample Lot #{product.lotCode}
                      </div>
                      <p>
                        Batch records in this preview are fictional sample records illustrating how lot transparency works.
                      </p>
                      <KineticButton
                        variant="outline"
                        size="sm"
                        className="self-start"
                        onClick={() => onNavigate({ view: 'verify', lotCode: product.lotCode })}
                      >
                        Inspect Sample Lot #{product.lotCode}
                      </KineticButton>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW TO USE */}
      <section className="bg-charcoal py-20 px-4 lg:px-8 border-b border-hairline">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">Daily Protocol</span>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl uppercase text-bone">How to use.</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {product.protocolSteps.map((s) => (
              <div key={s.step} className="rounded-lg bg-graphite border border-hairline p-7 flex flex-col gap-2">
                <span className="font-display text-5xl text-ember tabular-nums leading-none">{s.step}</span>
                <h3 className="mt-2 text-xl font-semibold text-bone">{s.title}</h3>
                <p className="text-sm text-steel leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      <section id="pdp-reviews" className="bg-obsidian py-20 px-4 lg:px-8 border-b border-hairline">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
                {product.reviewCount} Verified Reviews
              </span>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl uppercase text-bone">Lifter Reviews.</h2>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter reviews by rating">
              {[
                { key: 'all', label: `All (${product.reviewCount})` },
                { key: '5', label: '5 Stars' },
                { key: '4', label: '4 Stars' },
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={reviewFilter === f.key}
                  onClick={() => setReviewFilter(f.key as 'all' | '5' | '4')}
                  className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider border cursor-pointer ${
                    reviewFilter === f.key
                      ? 'bg-ember text-obsidian border-ember'
                      : 'bg-graphite text-bone border-hairline hover:border-bone'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredReviews.map((r) => (
              <article
                key={r.id}
                className="rounded-lg bg-graphite border border-hairline p-6 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-0.5 text-ember">
                      {Array.from({ length: r.stars }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-ember" aria-hidden="true" />
                      ))}
                    </span>
                    <span className="text-lime font-mono uppercase">Verified Buyer</span>
                  </div>
                  <h3 className="text-lg font-semibold text-bone">{r.title}</h3>
                  <p className="text-sm text-steel leading-relaxed">"{r.body}"</p>
                </div>
                <span className="text-xs text-steel-dim">
                  {r.author} · {r.date}
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FREQUENTLY BOUGHT TOGETHER / RELATED */}
      <section className="bg-charcoal py-20 px-4 lg:px-8 border-b border-hairline">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
                Complete the Stack
              </span>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl uppercase text-bone">
                Frequently bought together.
              </h2>
            </div>

            <KineticButton
              variant="primary"
              onClick={() => onAddBundle([product.id, ...related.slice(0, 2).map((r) => r.id)])}
            >
              Add Stack to Cart — ${bundlePrice}
            </KineticButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((rel) => (
              <article
                key={rel.id}
                className="rounded-lg bg-graphite border border-hairline p-5 flex items-center gap-4"
              >
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'product', productId: rel.id })}
                  className="w-20 h-24 rounded overflow-hidden shrink-0 cursor-pointer bg-charcoal"
                  aria-label={`Open ${rel.name}`}
                >
                  <SafeImage
                    src={rel.heroImg}
                    alt={rel.name}
                    fallbackTitle={rel.name}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => onNavigate({ view: 'product', productId: rel.id })}
                    className="text-left cursor-pointer"
                  >
                    <h3 className="text-base font-semibold text-bone truncate hover:text-ember transition-colors">
                      {rel.name} {rel.editorialSuffix ?? ''}
                    </h3>
                  </button>
                  <span className="text-xs font-mono text-steel tabular-nums">
                    ${rel.price.toFixed(2)} · {rel.servings} servings
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onAddToCart({
                        product: rel,
                        flavorName: rel.flavors[0].name,
                        purchaseMode: 'once',
                        qty: 1,
                      })
                    }
                    className="self-start mt-1 text-xs font-mono uppercase tracking-wider text-ember hover:underline cursor-pointer"
                  >
                    + Quick Add
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
