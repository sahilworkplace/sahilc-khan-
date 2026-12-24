import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addItemToCart,
  calculateCartSummary,
  computeUnitPrice,
  filterProducts,
  isValidEmail,
  lookupBatchCode,
  recommendStack,
  updateCartItemQty,
} from './storeLogic';
import { PRODUCTS } from '../data/ironveilData';

test('computeUnitPrice applies 15% subscription discount accurately', () => {
  assert.equal(computeUnitPrice(54.0, 'once'), 54.0);
  assert.equal(computeUnitPrice(54.0, 'sub'), 45.9);
  assert.equal(computeUnitPrice(32.0, 'sub'), 27.2);
});

test('cart add, quantity increment, decrement, and removal work deterministically', () => {
  const item = {
    key: 'whey-obsidian-once',
    productId: 'whey-isolate-01',
    name: 'Whey Isolate 01',
    variantLabel: 'Obsidian Cocoa',
    price: 54.0,
    qty: 1,
    img: '/assets/aistudio/image_1_27ceb70f.png',
    purchaseMode: 'once' as const,
  };

  let cart = addItemToCart([], item);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].qty, 1);

  cart = addItemToCart(cart, { ...item, qty: 2 });
  assert.equal(cart[0].qty, 3);

  cart = updateCartItemQty(cart, item.key, -1);
  assert.equal(cart[0].qty, 2);

  cart = updateCartItemQty(cart, item.key, -2);
  assert.equal(cart.length, 0);
});

test('calculateCartSummary handles free shipping threshold and IRON15 promo code', () => {
  const single = [
    {
      key: 'a',
      productId: 'creatine-mono-02',
      name: 'Creatine',
      variantLabel: 'Unflavored',
      price: 32,
      qty: 1,
      img: '',
      purchaseMode: 'once' as const,
    },
  ];
  const s1 = calculateCartSummary(single);
  assert.equal(s1.subtotal, 32);
  assert.equal(s1.freeShippingUnlocked, false);
  assert.equal(s1.remainingForFreeShipping, 43);
  assert.equal(s1.promoApplied, false);

  const unlocked = calculateCartSummary([...single, { ...single[0], key: 'b', price: 54 }], 'iron15');
  assert.equal(unlocked.subtotal, 86);
  assert.equal(unlocked.freeShippingUnlocked, true);
  assert.equal(unlocked.remainingForFreeShipping, 0);
  assert.equal(unlocked.promoApplied, true);
  assert.equal(unlocked.discountAmount, 12.9);
  assert.equal(unlocked.total, 73.1);
});

test('lookupBatchCode validates empty, malformed, unknown, and verified demo lots', () => {
  assert.equal(lookupBatchCode('   ').status, 'empty');
  assert.equal(lookupBatchCode('$$$').status, 'invalid-format');
  assert.equal(lookupBatchCode('INVALID-999').status, 'not-found');
  const verified = lookupBatchCode('iv-2026-084');
  assert.equal(verified.status, 'verified');
  if (verified.status === 'verified') {
    assert.equal(verified.record.productName, 'Whey Isolate 01');
    assert.equal(verified.record.isDemoData, true);
  }
});

test('filterProducts filters by category and search query', () => {
  const protein = filterProducts(PRODUCTS, 'Protein');
  assert.equal(protein.length, 2);
  const queryHit = filterProducts(PRODUCTS, 'All', 'creatine');
  assert.equal(queryHit.length, 1);
  assert.equal(queryHit[0].id, 'creatine-mono-02');
});

test('recommendStack maps quiz choices to distinct valid product stacks', () => {
  const strength = recommendStack({ 1: 'strength', 4: 'essentials' });
  assert.equal(strength.bundlePrice, 122);
  const energy = recommendStack({ 1: 'strength', 4: 'energy' });
  assert.ok(energy.productIds.includes('pre-ignition-03'));
  const mass = recommendStack({ 1: 'muscle', 4: 'mass' });
  assert.ok(mass.productIds.includes('mass-gainer-06'));
});

test('isValidEmail validates basic email formats', () => {
  assert.equal(isValidEmail('athlete@ironveil.io'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail(''), false);
});
