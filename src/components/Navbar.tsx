import { useEffect, useState } from 'react';
import { Search, ShieldCheck, ShoppingBag, Store, Volume2, VolumeX, Menu } from 'lucide-react';

export type AppRoute =
  | { view: 'home' }
  | { view: 'product'; productId: string }
  | { view: 'verify'; lotCode?: string };

interface NavbarProps {
  route: AppRoute;
  cartCount: number;
  soundEnabled: boolean;
  scrolled: boolean;
  onNavigate: (next: AppRoute, sectionId?: string) => void;
  onToggleSound: () => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu: () => void;
}

export function Navbar({
  route,
  cartCount,
  soundEnabled,
  scrolled,
  onNavigate,
  onToggleSound,
  onOpenSearch,
  onOpenCart,
  onOpenMobileMenu,
}: NavbarProps) {
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollPct(Math.max(0, Math.min(100, (window.scrollY / max) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [route]);

  const navItems: { label: string; section?: string; targetView?: AppRoute }[] = [
    { label: 'Shop', section: 'shop' },
    { label: 'Science', section: 'formula' },
    { label: 'Results', section: 'results' },
    { label: 'Athletes', section: 'athletes' },
    { label: 'Batch Portal', targetView: { view: 'verify' } },
  ];

  return (
    <>
      {/* Slim Top Announcement Bar */}
      <div className="relative z-40 bg-charcoal border-b border-hairline px-4 py-1.5 text-center">
        <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.14em] text-steel whitespace-nowrap">
          Free shipping over $75 · Lab-tested every batch
          <span className="hidden sm:inline"> · Zero proprietary blends</span>
        </p>
      </div>

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-40 transition-colors duration-300 border-b ${
          scrolled || route.view !== 'home'
            ? 'bg-obsidian/92 border-hairline'
            : 'bg-obsidian/70 border-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home' }, 'hero')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime rounded"
            aria-label="IRONVEIL Home"
          >
            <span className="inline-flex w-7 h-7 items-center justify-center rounded-sm bg-ember text-obsidian font-display text-lg leading-none">
              IV
            </span>
            <span className="font-display text-2xl uppercase tracking-wider text-bone leading-none">
              IRONVEIL
            </span>
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
            {navItems.map((item) => {
              const isActive = item.targetView?.view === 'verify' && route.view === 'verify';
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    if (item.targetView) {
                      onNavigate(item.targetView);
                    } else {
                      onNavigate({ view: 'home' }, item.section);
                    }
                  }}
                  className={`relative text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap shrink-0 cursor-pointer transition-colors py-1 focus-visible:outline-2 focus-visible:outline-lime rounded ${
                    isActive ? 'text-ember' : 'text-steel hover:text-bone'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-ember rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Utility Actions (Desktop) & Menu (Mobile) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              aria-pressed={soundEnabled}
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded border border-hairline bg-graphite text-steel hover:text-bone hover:border-steel transition-colors cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-ember" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search supplements (Ctrl+K)"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded border border-hairline bg-graphite text-steel hover:text-bone hover:border-steel transition-colors cursor-pointer whitespace-nowrap"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span className="hidden md:inline text-xs font-medium uppercase tracking-wider">Search</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping cart with ${cartCount} items`}
              className="btn-metallic inline-flex items-center gap-1.5 px-3.5 h-9 rounded bg-ember text-obsidian font-semibold text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span className="font-mono tabular-nums" data-testid="cart-badge">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-hairline bg-graphite text-bone cursor-pointer"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Ember Scroll Progress Bar */}
        {route.view === 'home' && (
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-transparent pointer-events-none" aria-hidden="true">
            <div
              className="h-full bg-ember shadow-[0_0_10px_#FF5A1F] transition-[width] duration-75"
              style={{ width: `${scrollPct}%` }}
            />
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar (Adapted from mobile reference, well under 15% viewport height) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-charcoal/95 border-t border-hairline px-2 py-2 grid grid-cols-4 gap-1"
      >
        <button
          type="button"
          onClick={() => onNavigate({ view: 'home' }, 'shop')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded cursor-pointer ${
            route.view === 'home' ? 'text-ember' : 'text-steel'
          }`}
        >
          <Store className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] font-medium uppercase tracking-wider">Shop</span>
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded text-steel hover:text-bone cursor-pointer"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] font-medium uppercase tracking-wider">Search</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded text-steel hover:text-bone cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] font-medium uppercase tracking-wider tabular-nums">
            Cart ({cartCount})
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'verify' })}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded cursor-pointer ${
            route.view === 'verify' ? 'text-ember' : 'text-steel'
          }`}
        >
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] font-medium uppercase tracking-wider">Batch</span>
        </button>
      </nav>
    </>
  );
}
