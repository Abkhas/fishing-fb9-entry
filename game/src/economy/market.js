// The market: what a fish is worth, the sell/hold/release fork, and every
// purchase and order that moves money through the ledger.
import { formatCents } from './ledger.js';

const BP = 10000;
const MIN_FRESH_BP = 6000;

/** A fish's weight in whole grams, lighter fish more likely, from a 0..1 roll. */
export function weighFish(species, roll) {
  const [minKg, maxKg] = species.kg;
  const skew = Math.pow(roll, 1.6);
  return Math.round((minKg + (maxKg - minKg) * skew) * 1000);
}

/** Freshness in basis points: 100% on the day it is caught, then 7% a day, floor 60%. */
export function freshnessBp(daysHeld) {
  return Math.max(MIN_FRESH_BP, BP - daysHeld * 700);
}

/** The day's market drift in basis points, a fixed curve between -8% and +8%. */
export function dayBp(day) {
  return BP + Math.round(800 * Math.sin(day / 2.5));
}

/**
 * Exact price of one fish in whole cents, rounded once per factor:
 * cents per kg x kg, then rarity, spot, freshness and the day's drift.
 * Returns the cents and the breakdown the market screen prints.
 */
export function quoteFish(fish, { spot, day }) {
  const speciesRarityBp = BP + (fish.rarity - 1) * 1500;
  const spotBp = Math.round(spot.priceMul * BP);
  const freshBp = fish.freshBp ?? BP;
  const driftBp = dayBp(day);
  const steps = [];
  let cents = Math.round((fish.centsPerKg * fish.grams) / 1000);
  steps.push({ label: 'weight', cents });
  cents = Math.round((cents * speciesRarityBp) / BP);
  steps.push({ label: 'rarity', cents });
  cents = Math.round((cents * spotBp) / BP);
  steps.push({ label: 'spot', cents });
  cents = Math.round((cents * freshBp) / BP);
  steps.push({ label: 'freshness', cents });
  cents = Math.round((cents * driftBp) / BP);
  steps.push({ label: 'market', cents });
  return { cents, steps, spotBp, freshBp, driftBp };
}

/** Reputation from letting one go: rarer and heavier fish are worth more. */
export function releaseRep(fish) {
  return 4 * fish.rarity + (fish.apex ? 25 : 0) + Math.round(fish.grams / 1000);
}

/**
 * The three prices on one fish: sell now, hold it for a later market, or release it.
 * Hold shows the basis it is booked at and what it projects after `holdDays` more.
 */
export function marketFork(fish, { spot, day, holdDays = 2 }) {
  const now = quoteFish(fish, { spot, day });
  const laterFish = { ...fish, freshBp: freshnessBp(holdDays) };
  const later = quoteFish(laterFish, { spot, day: day + holdDays });
  return {
    fish,
    sell: { cents: now.cents, steps: now.steps, label: `Sell now at ${spot.name}` },
    hold: { basisCents: now.cents, projectedCents: later.cents, days: holdDays, label: `Hold ${holdDays} days, then sell` },
    release: { cents: 0, rep: releaseRep(fish), label: 'Release for reputation' },
  };
}

function syncCoins(state) {
  state.coins = state.ledger.balanceCents;
}

/** Sell, hold or release the fish in hand; the ledger records which, exactly. */
export function applyFork(state, fish, action, { spot, day }) {
  const fork = marketFork(fish, { spot, day });
  if (action === 'sell') {
    const entry = state.ledger.post({
      day,
      kind: 'sell',
      label: `Sold ${fish.name}`,
      deltaCents: fork.sell.cents,
      meta: { speciesId: fish.speciesId, grams: fish.grams, spotId: spot.id },
    });
    state.stats.soldCents += fork.sell.cents;
    syncCoins(state);
    return { entry, fork };
  }
  if (action === 'hold') {
    const held = { ...fish, basisCents: fork.hold.basisCents, heldDay: day, freshBp: BP };
    state.creel.push(held);
    const entry = state.ledger.post({
      day,
      kind: 'hold',
      label: `Held ${fish.name}`,
      deltaCents: 0,
      meta: { speciesId: fish.speciesId, grams: fish.grams, basisCents: fork.hold.basisCents },
    });
    syncCoins(state);
    return { entry, fork, held };
  }
  if (action === 'release') {
    const entry = state.ledger.post({
      day,
      kind: 'release',
      label: `Released ${fish.name}`,
      deltaCents: 0,
      meta: { speciesId: fish.speciesId, grams: fish.grams, rep: fork.release.rep },
    });
    state.rep += fork.release.rep;
    state.stats.released += 1;
    syncCoins(state);
    return { entry, fork };
  }
  throw new Error(`market: unknown fork action ${action}`);
}

/** Sell a fish already in the creel, at today's freshness and market. */
export function sellHeld(state, uid, { spot, day }) {
  const index = state.creel.findIndex((fish) => fish.uid === uid);
  if (index === -1) throw new Error(`market: no held fish ${uid}`);
  const fish = state.creel[index];
  const priced = { ...fish, freshBp: freshnessBp(day - fish.heldDay) };
  const quote = quoteFish(priced, { spot, day });
  const entry = state.ledger.post({
    day,
    kind: 'sell',
    label: `Sold held ${fish.name}`,
    deltaCents: quote.cents,
    meta: { speciesId: fish.speciesId, grams: fish.grams, basisCents: fish.basisCents },
  });
  state.creel.splice(index, 1);
  state.stats.soldCents += quote.cents;
  syncCoins(state);
  return { entry, cents: quote.cents };
}

/** Buy a gear item or a bait once; the ledger books the spend. */
export function buyItem(state, item, { day }) {
  if (state.coins < item.price) return { ok: false, reason: `needs ${formatCents(item.price - state.coins)} more` };
  if (item.price > 0) {
    state.ledger.post({
      day,
      kind: 'buy',
      label: `Bought ${item.name}`,
      deltaCents: -item.price,
      meta: { itemId: item.id },
    });
  }
  syncCoins(state);
  return { ok: true, entry: state.ledger.entries[state.ledger.entries.length - 1] ?? null };
}

/** Deliver a finished order from the creel and book its reward. */
export function deliverOrder(state, order, { day }) {
  const picked = [];
  for (const fish of state.creel) {
    if (picked.length >= order.qty) break;
    if (fish.family === order.family && fish.grams >= order.minKg * 1000) picked.push(fish);
  }
  if (picked.length < order.qty) return { ok: false, reason: `the creel has ${picked.length} of ${order.qty}` };
  const ids = new Set(picked.map((fish) => fish.uid));
  state.creel = state.creel.filter((fish) => !ids.has(fish.uid));
  const entry = state.ledger.post({
    day,
    kind: 'order',
    label: `Order ${order.id} delivered`,
    deltaCents: order.cents,
    meta: { orderId: order.id, family: order.family, qty: order.qty },
  });
  state.orders.done.push(order.id);
  syncCoins(state);
  return { ok: true, entry, cents: order.cents };
}
