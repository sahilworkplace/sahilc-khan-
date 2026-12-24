import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ASSETS, JOURNAL_ARTICLES, Product, PRODUCTS } from '../data/ironveilData';
import { calculateCartSummary, CartItem, filterProducts } from '../utils/storeLogic';
import { KineticButton, SafeImage } from './ui/MotionPrimitives';
import { IronveilBrandFilm } from './IronveilBrandFilm';
import { AppRoute } from './Navbar';

/* ---------- FOOTER ---------- */
export function Footer({ onNavigate }: { onNavigate: (next: AppRoute, sectionId?: string) => void }) {
  return (
    <footer className="relative z-10 bg-obsidian/92 pt-20 pb-24 lg:pb-12 px-4 lg:px-8 border-t border-hairline">
      <div className="max-w-[1440px] mx-auto flex flex-col gap-12">
        <div className="text-center flex flex-col items-center gap-3 py-10 border-b border-hairline">
          <span className="text-xs font-mono uppercase tracking-[0.22em] text-ember">The End.</span>
          <p className="font-editorial italic text-4xl sm:text-5xl text-bone">
            Your next set starts now.
          </p>
          <div className="mt-2 font-display text-[68px] sm:text-[116px] lg:text-[152px] leading-[0.86] uppercase tracking-tight text-chrome select-none">
            IRONVEIL
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-6 text-xs font-mono uppercase tracking-wider text-steel">
          <div className="flex flex-wrap gap-6">
            <button type="button" onClick={() => onNavigate({ view: 'home' }, 'shop')} className="hover:text-bone cursor-pointer">
              Shop
            </button>
            <button type="button" onClick={() => onNavigate({ view: 'verify' })} className="hover:text-bone cursor-pointer">
              Batch Portal
            </button>
            <button type="button" onClick={() => onNavigate({ view: 'product', productId: 'whey-isolate-01' })} className="hover:text-bone cursor-pointer">
              Whey Isolate 01
            </button>
            <button type="button" onClick={() => onNavigate({ view: 'home' }, 'faq')} className="hover:text-bone cursor-pointer">
              Support
            </button>
            <button type="button" onClick={() => onNavigate({ view: 'home' }, 'athletes')} className="hover:text-bone cursor-pointer">
              Athletes
            </button>
          </div>
          <span>© 2026 IRONVEIL Performance Labs</span>
        </div>

        <p className="text-xs text-steel-dim max-w-4xl leading-relaxed">
          These statements have not been evaluated by a health authority. Products are not intended to diagnose, treat, cure, or prevent any disease. Consult a physician before use, especially if you are pregnant, nursing, under 18, or taking medication. Demo batch records shown in this interactive storefront are clearly labeled placeholder data.
        </p>
      </div>
    </footer>
  );
}

/* ---------- CART DRAWER ---------- */
interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onClearCart: () => void;
  onNavigate: (next: AppRoute, sectionId?: string) => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onClearCart,
  onNavigate,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoError, setPromoError] = useState('');
  const [checkoutDone, setCheckoutDone] = useState(false);

  const summary = calculateCartSummary(items, appliedPromo);

  useEffect(() => {
    if (!open) {
      setCheckoutDone(false);
    }
  }, [open]);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = promoInput.trim().toUpperCase();
    if (clean === 'IRON15') {
      setAppliedPromo('IRON15');
      setPromoError('');
    } else {
      setAppliedPromo('');
      setPromoError('Invalid code. Try IRON15 for the 15% demo offer.');
    }
  };

  const handleCheckout = () => {
    if (items.length === 0) return;
    setCheckoutDone(true);
    onClearCart();
    setAppliedPromo('');
    setPromoInput('');
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-obsidian/75"
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Cart"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="relative z-10 w-full max-w-md bg-graphite border-l border-hairline p-6 flex flex-col justify-between h-full shadow-2xl"
          >
            <div className="flex flex-col gap-5 overflow-y-auto pr-1 flex-1">
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <h2 className="font-display text-3xl uppercase text-bone">Your Stack</h2>
                <button
                  type="button"
                  aria-label="Close shopping cart"
                  onClick={onClose}
                  className="w-9 h-9 rounded border border-hairline flex items-center justify-center text-bone hover:border-ember cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {!checkoutDone && (
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-xs font-mono text-steel">
                    <span>
                      {summary.freeShippingUnlocked
                        ? 'Unlocked: Free Priority Shipping'
                        : `Add $${summary.remainingForFreeShipping.toFixed(2)} for free shipping`}
                    </span>
                    <span className="tabular-nums">{summary.freeShippingPercent}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-charcoal overflow-hidden">
                    <div
                      className="h-full bg-lime transition-all duration-300"
                      style={{ width: `${summary.freeShippingPercent}%` }}
                    />
                  </div>
                </div>
              )}

              {checkoutDone ? (
                <div className="py-14 text-center flex flex-col items-center gap-3">
                  <CheckCircle2 className="w-12 h-12 text-lime" aria-hidden="true" />
                  <h3 className="font-display text-3xl uppercase text-bone">Demo Order Confirmed</h3>
                  <p className="text-sm text-steel max-w-xs leading-relaxed">
                    Order #IV-DEMO-1042 simulated locally. No real payment was processed.
                  </p>
                  <KineticButton variant="primary" size="sm" onClick={onClose} className="mt-2">
                    Continue Exploring
                  </KineticButton>
                </div>
              ) : items.length === 0 ? (
                <div className="py-16 text-center flex flex-col items-center gap-4">
                  <p className="text-sm text-steel">Your stack is empty. Pick your fuel to begin.</p>
                  <KineticButton
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onClose();
                      onNavigate({ view: 'home' }, 'shop');
                    }}
                  >
                    Browse Products
                  </KineticButton>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center gap-3.5 p-3 rounded-lg bg-charcoal border border-hairline"
                    >
                      <SafeImage
                        src={item.img}
                        alt={item.name}
                        fallbackTitle={item.name}
                        className="w-14 h-16 object-cover rounded shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-bone truncate">{item.name}</p>
                        <p className="text-[11px] text-steel truncate">
                          {item.variantLabel} · {item.purchaseMode === 'sub' ? 'Subscribe (-15%)' : 'One-Time'}
                        </p>
                        <p className="mt-1 font-mono text-xs text-ember tabular-nums">
                          ${item.price.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => onUpdateQty(item.key, -1)}
                          className="w-7 h-7 rounded border border-hairline flex items-center justify-center text-bone hover:border-ember cursor-pointer"
                        >
                          {item.qty === 1 ? <Trash2 className="w-3 h-3 text-danger" /> : <Minus className="w-3 h-3" />}
                        </button>
                        <span className="w-6 text-center font-mono text-xs tabular-nums text-bone">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => onUpdateQty(item.key, 1)}
                          className="w-7 h-7 rounded border border-hairline flex items-center justify-center text-bone hover:border-ember cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!checkoutDone && items.length > 0 && (
              <div className="border-t border-hairline pt-4 flex flex-col gap-3">
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <label htmlFor="cart-promo" className="sr-only">
                    Promo code
                  </label>
                  <input
                    id="cart-promo"
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      if (promoError) setPromoError('');
                    }}
                    placeholder="Promo code (IRON15)"
                    className="flex-1 rounded bg-charcoal border border-hairline px-3 py-2 text-xs font-mono uppercase text-bone focus:outline-none focus:border-ember"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded border border-hairline text-xs font-semibold uppercase tracking-wider text-bone hover:border-ember cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
                {promoError && <p className="text-[11px] text-danger">{promoError}</p>}
                {summary.promoApplied && (
                  <p className="text-[11px] font-mono text-lime">
                    IRON15 applied (-${summary.discountAmount.toFixed(2)})
                  </p>
                )}

                <div className="flex items-center justify-between text-xs text-steel">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">${summary.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-semibold uppercase tracking-wider text-bone">Total</span>
                  <span className="font-mono text-xl font-semibold text-bone tabular-nums" data-testid="cart-total">
                    ${summary.total.toFixed(2)}
                  </span>
                </div>
                <KineticButton
                  variant="primary"
                  size="lg"
                  className="w-full"
                  onClick={handleCheckout}
                >
                  Complete Demo Checkout
                </KineticButton>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ---------- SEARCH MODAL ---------- */
interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function SearchModal({ open, onClose, onSelectProduct, onQuickAdd }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const hits = filterProducts(PRODUCTS, 'All', query);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search supplements"
      className="fixed inset-0 z-50 bg-obsidian/88 p-4 sm:p-10 flex items-start justify-center pt-20"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-xl bg-graphite border border-hairline p-5 sm:p-6 flex flex-col gap-4 shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-hairline pb-3">
          <Search className="w-5 h-5 text-ember shrink-0" aria-hidden="true" />
          <input
            type="text"
            autoFocus
            aria-label="Search supplements by name or category"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search whey, creatine, pre-workout, hydration..."
            className="w-full bg-transparent text-bone text-base focus:outline-none"
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="w-8 h-8 rounded flex items-center justify-center text-steel hover:text-bone cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-1.5 max-h-80 overflow-y-auto">
          {hits.length ? (
            hits.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 p-2.5 rounded-lg hover:bg-graphite-high transition-colors"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectProduct(p.id);
                    onClose();
                  }}
                  className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                >
                  <SafeImage
                    src={p.heroImg}
                    alt={p.name}
                    fallbackTitle={p.name}
                    className="w-11 h-11 rounded object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-bone truncate">
                      {p.name} {p.editorialSuffix ?? ''}
                    </p>
                    <p className="text-xs text-steel truncate">{p.category}</p>
                  </div>
                </button>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs text-ember tabular-nums">
                    ${p.price.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickAdd(p);
                      onClose();
                    }}
                    className="px-2.5 py-1 rounded bg-ember text-obsidian text-[11px] font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="py-6 text-center text-sm text-steel">No matching supplements found.</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- FILM MODAL ---------- */
export function FilmModal({
  open,
  onClose,
  soundEnabled = false,
  onToggleSound = () => {},
  onSceneChangeSound,
}: {
  open: boolean;
  onClose: () => void;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onSceneChangeSound?: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="IRONVEIL 20-Second Brand Film"
      className="fixed inset-0 z-50 bg-obsidian/92 p-3 sm:p-8 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-xl bg-graphite border border-hairline overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-hairline">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
            IRONVEIL — Official 20s Director's Cut
          </span>
          <button
            type="button"
            aria-label="Close brand film"
            onClick={onClose}
            className="w-8 h-8 rounded flex items-center justify-center text-steel hover:text-bone cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <div className="p-2 sm:p-3 bg-obsidian">
          <IronveilBrandFilm
            mode="modal"
            soundEnabled={soundEnabled}
            onToggleSound={onToggleSound}
            onSceneChangeSound={onSceneChangeSound}
          />
        </div>
      </div>
    </div>
  );
}

/* ---------- JOURNAL ARTICLE MODAL ---------- */
export function ArticleModal({
  article,
  onClose,
}: {
  article: (typeof JOURNAL_ARTICLES)[number] | null;
  onClose: () => void;
}) {
  if (!article) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
      className="fixed inset-0 z-50 bg-obsidian/90 p-4 sm:p-10 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-xl bg-graphite border border-hairline overflow-hidden shadow-2xl"
      >
        <div className="relative h-56 overflow-hidden bg-charcoal">
          <SafeImage
            src={article.img}
            alt={article.alt}
            fallbackTitle={article.title}
            className="w-full h-full object-cover teal-orange-grade"
          />
          <button
            type="button"
            aria-label="Close article"
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded bg-obsidian/85 border border-hairline flex items-center justify-center text-bone hover:border-ember cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <div className="p-6 sm:p-8 flex flex-col gap-4">
          <span className="text-xs font-mono uppercase tracking-wider text-ember">
            {article.category} · {article.readTime}
          </span>
          <h3 className="font-display text-4xl uppercase text-bone leading-none">
            {article.title}
          </h3>
          <p className="text-sm sm:text-base text-steel leading-relaxed">{article.excerpt}</p>
          <p className="text-sm text-steel leading-relaxed">
            Every IRONVEIL formula starts with published sports-science dosage benchmarks rather than marketing fluff. Consistency across training blocks, honest micronutrient and electrolyte support, and sleep recovery drive measurable progress over time.
          </p>
          <div className="pt-2 flex justify-end">
            <KineticButton variant="primary" size="sm" onClick={onClose}>
              Close Field Note
            </KineticButton>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- STAGGERED FULL-SCREEN MOBILE MENU ---------- */
export function MobileMenuDrawer({
  open,
  onClose,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (next: AppRoute, sectionId?: string) => void;
}) {
  if (!open) return null;

  const links: { label: string; route: AppRoute; section?: string; accent?: boolean }[] = [
    { label: 'Shop All', route: { view: 'home' }, section: 'shop' },
    { label: 'Whey Isolate 01', route: { view: 'product', productId: 'whey-isolate-01' } },
    { label: 'The Roster', route: { view: 'home' }, section: 'athletes' },
    { label: 'Batch Portal', route: { view: 'verify' }, accent: true },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation"
      className="fixed inset-0 z-50 bg-obsidian p-6 flex flex-col justify-between"
    >
      <div className="flex items-center justify-between border-b border-hairline pb-4">
        <span className="font-display text-3xl uppercase tracking-wider text-bone">IRONVEIL</span>
        <button
          type="button"
          aria-label="Close mobile menu"
          onClick={onClose}
          className="w-10 h-10 rounded border border-hairline flex items-center justify-center text-bone cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex flex-col gap-5">
        {links.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              onNavigate(item.route, item.section);
              onClose();
            }}
            className={`flex items-center justify-between font-display text-5xl uppercase text-left cursor-pointer ${
              item.accent ? 'text-ember' : 'text-bone'
            }`}
          >
            <span>{item.label}</span>
            <ArrowRight className="w-6 h-6" aria-hidden="true" />
          </button>
        ))}
      </nav>

      <span className="text-xs font-mono uppercase tracking-widest text-steel">
        Forged for the heavy sets.
      </span>
    </div>
  );
}
