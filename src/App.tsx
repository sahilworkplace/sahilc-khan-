import { useEffect, useState } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { JOURNAL_ARTICLES, Product, PRODUCTS } from './data/ironveilData';
import {
  addItemToCart,
  calculateCartSummary,
  CartItem,
  computeUnitPrice,
  updateCartItemQty,
} from './utils/storeLogic';
import { playCinematicWhoosh, playMetallicClick, playScanConfirm } from './utils/sound';
import { AppRoute, Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { BatchVerificationPage } from './components/BatchVerificationPage';
import {
  ArticleModal,
  CartDrawer,
  FilmModal,
  Footer,
  MobileMenuDrawer,
  SearchModal,
} from './components/Overlays';

const CART_STORAGE_KEY = 'ironveil_cart_v1';

function parseHashRoute(): AppRoute {
  if (typeof window === 'undefined') return { view: 'home' };
  const h = window.location.hash.replace(/^#/, '');
  if (h.startsWith('/product/')) {
    const id = h.replace('/product/', '').trim();
    if (id) return { view: 'product', productId: id };
  }
  if (h.startsWith('/verify')) {
    const lot = h.split('?lot=')[1];
    return { view: 'verify', lotCode: lot ? decodeURIComponent(lot) : undefined };
  }
  return { view: 'home' };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());
  const [scrolled, setScrolled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [filmOpen, setFilmOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portalPulseKey, setPortalPulseKey] = useState(0);
  const [activeArticle, setActiveArticle] = useState<(typeof JOURNAL_ARTICLES)[number] | null>(
    null
  );

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (route.view === 'product' || route.view === 'verify') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [route]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setFilmOpen(false);
        setCartOpen(false);
        setMobileMenuOpen(false);
        setActiveArticle(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = (next: AppRoute, sectionId?: string) => {
    playMetallicClick(soundEnabled);
    setPortalPulseKey((k) => k + 1);
    setRoute(next);

    if (next.view === 'home') {
      window.location.hash = '';
      window.setTimeout(() => {
        if (sectionId) {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 60);
    } else if (next.view === 'product') {
      window.location.hash = `/product/${next.productId}`;
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    } else {
      window.location.hash = next.lotCode
        ? `/verify?lot=${encodeURIComponent(next.lotCode)}`
        : '/verify';
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const handleAddToCart = ({
    product,
    flavorName,
    purchaseMode,
    qty,
  }: {
    product: Product;
    flavorName: string;
    purchaseMode: 'once' | 'sub';
    qty: number;
  }) => {
    const price = computeUnitPrice(product.price, purchaseMode);
    const key = `${product.id}-${flavorName}-${purchaseMode}`;
    setCart((prev) =>
      addItemToCart(prev, {
        key,
        productId: product.id,
        name: `${product.name}${product.editorialSuffix ? ` ${product.editorialSuffix}` : ''}`,
        variantLabel: flavorName,
        price,
        qty,
        img: product.heroImg,
        purchaseMode,
      })
    );
    playCinematicWhoosh(soundEnabled);
    setCartOpen(true);
  };

  const handleQuickAdd = (product: Product, flavorName?: string) => {
    handleAddToCart({
      product,
      flavorName: flavorName || product.flavors[0].name,
      purchaseMode: 'once',
      qty: 1,
    });
  };

  const handleAddBundle = (productIds: string[]) => {
    setCart((prev) => {
      let next = prev;
      productIds.forEach((id) => {
        const prod = PRODUCTS.find((p) => p.id === id);
        if (!prod) return;
        const flavor = prod.flavors[0].name;
        next = addItemToCart(next, {
          key: `${prod.id}-${flavor}-once`,
          productId: prod.id,
          name: `${prod.name}${prod.editorialSuffix ? ` ${prod.editorialSuffix}` : ''}`,
          variantLabel: flavor,
          price: prod.price,
          qty: 1,
          img: prod.heroImg,
          purchaseMode: 'once',
        });
      });
      return next;
    });
    playCinematicWhoosh(soundEnabled);
    setCartOpen(true);
  };

  const cartSummary = calculateCartSummary(cart);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-obsidian text-bone font-sans flex flex-col">
        {/* Global subtle film grain overlay */}
        <div className="fixed inset-0 z-30 film-grain" aria-hidden="true" />

        {/* Non-blocking cinematic portal sweep transition between realms */}
        {portalPulseKey > 0 && (
          <div
            key={portalPulseKey}
            aria-hidden="true"
            className="portal-sweep fixed top-0 inset-x-0 h-[3px] z-50 bg-gradient-to-r from-ember via-lime to-ember shadow-[0_0_18px_#FF5A1F] pointer-events-none"
          />
        )}

        <Navbar
          route={route}
          cartCount={cartSummary.itemCount}
          soundEnabled={soundEnabled}
          scrolled={scrolled}
          onNavigate={navigate}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCart={() => setCartOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {route.view === 'home' && (
              <motion.div
                key="view-home"
                initial={{ opacity: 0.92 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <HomePage
                  onNavigate={navigate}
                  onQuickAdd={handleQuickAdd}
                  onAddBundle={handleAddBundle}
                  onWatchFilm={() => setFilmOpen(true)}
                  onOpenArticle={(art) => setActiveArticle(art)}
                  soundClick={() => playMetallicClick(soundEnabled)}
                  soundEnabled={soundEnabled}
                  onToggleSound={() => setSoundEnabled((s) => !s)}
                  onSceneChangeSound={() => playCinematicWhoosh(soundEnabled)}
                />
              </motion.div>
            )}

            {route.view === 'product' && (
              <motion.div
                key={`view-product-${route.productId}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.26 }}
              >
                <ProductDetailPage
                  productId={route.productId}
                  onNavigate={navigate}
                  onAddToCart={handleAddToCart}
                  onAddBundle={handleAddBundle}
                  soundClick={() => playMetallicClick(soundEnabled)}
                />
              </motion.div>
            )}

            {route.view === 'verify' && (
              <motion.div
                key="view-verify"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.26 }}
              >
                <BatchVerificationPage
                  initialLotCode={route.lotCode}
                  onNavigate={navigate}
                  soundClick={() => playMetallicClick(soundEnabled)}
                  soundConfirm={() => playScanConfirm(soundEnabled)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <Footer onNavigate={navigate} />

        {/* Interactive Overlays */}
        <CartDrawer
          open={cartOpen}
          items={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQty={(key, delta) => setCart((prev) => updateCartItemQty(prev, key, delta))}
          onClearCart={() => setCart([])}
          onNavigate={navigate}
        />

        <SearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelectProduct={(productId) => navigate({ view: 'product', productId })}
          onQuickAdd={(product) => handleQuickAdd(product)}
        />

        <FilmModal
          open={filmOpen}
          onClose={() => setFilmOpen(false)}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onSceneChangeSound={() => playCinematicWhoosh(soundEnabled)}
        />

        <ArticleModal article={activeArticle} onClose={() => setActiveArticle(null)} />

        <MobileMenuDrawer
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          onNavigate={navigate}
        />
      </div>
    </MotionConfig>
  );
}
