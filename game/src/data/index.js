// One door to the data tables, and the checks that keep their promised counts.
import { SPECIES, APEX_SPECIES, SPECIES_BY_ID } from './species.js';
import { SPOTS, SPOTS_BY_ID } from './spots.js';
import { GEAR, GEAR_BY_ID, GEAR_TYPES, STARTER_LOADOUT } from './gear.js';
import { BAITS, BAITS_BY_ID, STARTER_BAIT } from './baits.js';
import { ORDERS } from './orders.js';

/** The promised size of each table; validateData throws when a table drifts from it. */
export const TABLE_SIZES = {
  species: 72,
  apex: 14,
  spots: 8,
  gear: 40,
  baits: 28,
  orders: 36,
};

function uniqueIds(name, rows) {
  const seen = new Set();
  for (const row of rows) {
    if (seen.has(row.id)) throw new Error(`data: ${name} repeats the id ${row.id}`);
    seen.add(row.id);
  }
}

/** Check the tables against TABLE_SIZES and each other. Returns TABLE_SIZES. */
export function validateData() {
  const actual = {
    species: SPECIES.length,
    apex: APEX_SPECIES.length,
    spots: SPOTS.length,
    gear: GEAR.length,
    baits: BAITS.length,
    orders: ORDERS.length,
  };
  for (const [key, want] of Object.entries(TABLE_SIZES)) {
    if (actual[key] !== want) throw new Error(`data: ${key} has ${actual[key]} rows, expected ${want}`);
  }
  uniqueIds('species', SPECIES);
  uniqueIds('spots', SPOTS);
  uniqueIds('gear', GEAR);
  uniqueIds('baits', BAITS);
  uniqueIds('orders', ORDERS);
  const spotIds = new Set(SPOTS.map((spot) => spot.id));
  const baitTags = new Set(BAITS.map((bait) => bait.tag));
  for (const species of SPECIES) {
    for (const spotId of species.spots) {
      if (!spotIds.has(spotId)) throw new Error(`data: ${species.id} names the unknown spot ${spotId}`);
    }
    for (const tag of species.baits) {
      if (!baitTags.has(tag)) throw new Error(`data: ${species.id} names the unknown bait tag ${tag}`);
    }
  }
  for (const order of ORDERS) {
    if (!spotIds.has(order.spotId)) throw new Error(`data: ${order.id} names the unknown spot ${order.spotId}`);
  }
  for (const [slot, id] of Object.entries(STARTER_LOADOUT)) {
    const item = GEAR_BY_ID.get(id);
    if (!item || item.type !== slot) throw new Error(`data: starter ${slot} ${id} is missing or mistyped`);
  }
  if (!BAITS_BY_ID.has(STARTER_BAIT)) throw new Error(`data: starter bait ${STARTER_BAIT} is missing`);
  if (!SPECIES_BY_ID.has('great-white')) throw new Error('data: the apex table is missing great-white');
  return TABLE_SIZES;
}

export { SPECIES, APEX_SPECIES, SPECIES_BY_ID, SPOTS, SPOTS_BY_ID, GEAR, GEAR_BY_ID, GEAR_TYPES, STARTER_LOADOUT, BAITS, BAITS_BY_ID, STARTER_BAIT, ORDERS };
