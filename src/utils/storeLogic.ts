import { BATCH_RECORDS, BatchRecord, Product, PRODUCTS } from '../data/ironveilData';

export interface CartItem {
  key: string; // unique productId + flavor + purchaseMode
  productId: string;
  name: string;
  variantLabel: string;
  price: number;
  qty: number;
  img: string;
  purchaseMode: 'once' | 'sub';
}

export const FREE_SHIPPING_THRESHOLD = 75;
export const SUBSCRIBE_DISCOUNT_RATE = 0.15;
export const DEMO_PROMO_CODE = 'IRON15';

export function computeUnitPrice(basePrice: number, mode: 'once' | 'sub'): number {
  if (mode === 'sub') {
    return Number((basePrice * (1 - SUBSCRIBE_DISCOUNT_RATE)).toFixed(2));
  }
  return Number(basePrice.toFixed(2));
}

export function calculateCartSummary(items: CartItem[], promoCode?: string) {
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.qty), 0);
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.price * Math.max(0, item.qty), 0).toFixed(2)
  );
  const normalizedPromo = (promoCode ?? '').trim().toUpperCase();
  const promoApplied = normalizedPromo === DEMO_PROMO_CODE && subtotal > 0;
  const discountAmount = promoApplied ? Number((subtotal * 0.15).toFixed(2)) : 0;
  const total = Number(Math.max(0, subtotal - discountAmount).toFixed(2));
  const freeShippingUnlocked = subtotal >= FREE_SHIPPING_THRESHOLD;
  const remainingForFreeShipping = Number(
    Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)
  );
  const freeShippingPercent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return {
    itemCount,
    subtotal,
    promoApplied,
    discountAmount,
    total,
    freeShippingUnlocked,
    remainingForFreeShipping,
    freeShippingPercent,
  };
}

export function addItemToCart(existing: CartItem[], incoming: CartItem): CartItem[] {
  const safeQty = Math.max(1, Math.min(99, incoming.qty));
  const idx = existing.findIndex((i) => i.key === incoming.key);
  if (idx >= 0) {
    return existing.map((item, i) =>
      i === idx ? { ...item, qty: Math.min(99, item.qty + safeQty) } : item
    );
  }
  return [...existing, { ...incoming, qty: safeQty }];
}

export function updateCartItemQty(existing: CartItem[], key: string, delta: number): CartItem[] {
  return existing
    .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
    .filter((item) => item.qty > 0);
}

export type BatchLookupResult =
  | { status: 'empty'; message: string }
  | { status: 'invalid-format'; message: string }
  | { status: 'not-found'; code: string; message: string }
  | { status: 'verified'; code: string; record: BatchRecord };

export function lookupBatchCode(rawInput: string): BatchLookupResult {
  const clean = rawInput.trim().toUpperCase();
  if (!clean) {
    return {
      status: 'empty',
      message: 'Please enter a batch lot code (e.g. IV-2026-084).',
    };
  }
  if (!/^[A-Z0-9-]{4,24}$/.test(clean)) {
    return {
      status: 'invalid-format',
      message: 'Invalid format. Lot codes use letters, numbers, and hyphens only (e.g. IV-2026-084).',
    };
  }
  const record = BATCH_RECORDS[clean];
  if (!record) {
    return {
      status: 'not-found',
      code: clean,
      message: `Lot #${clean} was not found in our demo ledger. Try IV-2026-084, IV-2026-109, IV-2026-142, or IV-2026-177.`,
    };
  }
  return {
    status: 'verified',
    code: clean,
    record,
  };
}

export function filterProducts(
  catalog: Product[],
  category: string,
  query = ''
): Product[] {
  const q = query.trim().toLowerCase();
  return catalog.filter((p) => {
    const matchesCat = category === 'All' || p.category === category;
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });
}

export interface StackRecommendation {
  title: string;
  subtitle: string;
  productIds: string[];
  bundlePrice: number;
}

export function recommendStack(answers: Record<number, string>): StackRecommendation {
  const goal = answers[1] ?? 'strength';
  const focus = answers[4] ?? 'essentials';

  if (focus === 'mass' || goal === 'muscle') {
    const ids = ['mass-gainer-06', 'creatine-mono-02', 'recovery-electrolytes-04'];
    const total = ids.reduce((s, id) => s + (PRODUCTS.find((p) => p.id === id)?.price ?? 0), 0);
    return {
      title: 'Lean Hypertrophy Stack',
      subtitle: 'Clean Mass Gainer + Creatine Monohydrate + Recovery Electrolytes',
      productIds: ids,
      bundlePrice: Number(total.toFixed(2)),
    };
  }
  if (goal === 'endurance' || goal === 'recovery') {
    const ids = ['recovery-electrolytes-04', 'whey-isolate-01', 'daily-multi-05'];
    const total = ids.reduce((s, id) => s + (PRODUCTS.find((p) => p.id === id)?.price ?? 0), 0);
    return {
      title: 'Endurance & Recovery Stack',
      subtitle: 'Recovery Electrolytes + Whey Isolate 01 + Daily Multivitamin',
      productIds: ids,
      bundlePrice: Number(total.toFixed(2)),
    };
  }
  if (focus === 'energy') {
    const ids = ['pre-ignition-03', 'whey-isolate-01', 'creatine-mono-02'];
    const total = ids.reduce((s, id) => s + (PRODUCTS.find((p) => p.id === id)?.price ?? 0), 0);
    return {
      title: 'Pro Ignition Stack',
      subtitle: 'Pre-Workout Ignition + Whey Isolate 01 + Creatine Monohydrate',
      productIds: ids,
      bundlePrice: Number(total.toFixed(2)),
    };
  }
  return {
    title: 'Recommended Foundation Stack',
    subtitle: 'Whey Isolate 01 + Creatine Monohydrate + Recovery Electrolytes',
    productIds: ['whey-isolate-01', 'creatine-mono-02', 'recovery-electrolytes-04'],
    bundlePrice: 122.0,
  };
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}
