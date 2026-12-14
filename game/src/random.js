// Small seeded random helpers: one seed gives the same reef, bite and fish every run.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A float in [min, max). */
export function between(rng, min, max) {
  return min + (max - min) * rng();
}

/** An integer in [min, max]. */
export function intBetween(rng, min, max) {
  return Math.floor(between(rng, min, max + 1));
}

/** One item of an array. */
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

/** Weighted pick: entries are [value, weight]. */
export function weighted(rng, entries) {
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = rng() * total;
  for (const [value, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return value;
  }
  return entries[entries.length - 1][0];
}
