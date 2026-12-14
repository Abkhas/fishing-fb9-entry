// One cast: which fish takes the bait, and the catch it becomes when landed.
import { SPECIES, BAITS_BY_ID } from '../data/index.js';
import { weighted } from '../random.js';
import { weighFish } from '../economy/market.js';

/**
 * Pick the fish that bites: only species of this spot, weighted by rarity,
 * the bait's tag and family, and an apex penalty so legends stay rare.
 */
export function pickSpecies(state, spot, rng) {
  const bait = BAITS_BY_ID.get(state.baitId);
  const pool = SPECIES.filter((species) => species.spots.includes(spot.id));
  const entries = pool.map((species) => {
    const tagMatch = bait && species.baits.includes(bait.tag) ? bait.power : 0.6;
    const familyMatch = bait && bait.family === species.family ? bait.power : 1;
    const rarity = 6 - species.rarity;
    const apex = species.apex ? 0.22 : 1;
    return [species, rarity * tagMatch * familyMatch * apex];
  });
  return weighted(rng, entries);
}

/** The fish in hand once landed: everything the market, journal and ledger need. */
export function makeCatch(state, species, spot, rng, uid) {
  const grams = weighFish(species, rng());
  return {
    uid,
    speciesId: species.id,
    name: species.name,
    family: species.family,
    rarity: species.rarity,
    apex: species.apex,
    grams,
    centsPerKg: species.centsPerKg,
    fightPower: species.fight.power,
    spotId: spot.id,
    baitId: state.baitId,
    day: state.day,
    freshBp: 10000,
  };
}
