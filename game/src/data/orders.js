// The 36 orders the market board posts: spot, family asked for, how many,
// the lightest allowed, the reward in cents, and the day it opens.
const ROWS = [
  ['marigold', 'parrot', 3, 0.5, 1800, 1],
  ['marigold', 'wrasse', 2, 0.3, 1200, 1],
  ['choir', 'snapper', 2, 1.0, 2400, 2],
  ['choir', 'lion', 2, 0.5, 2200, 2],
  ['marigold', 'ray', 1, 3.0, 1600, 2],
  ['kelp', 'grouper', 2, 2.0, 3200, 3],
  ['kelp', 'wrasse', 3, 0.8, 2600, 3],
  ['choir', 'puffer', 2, 1.0, 2500, 3],
  ['manta', 'tuna', 2, 3.0, 4200, 4],
  ['manta', 'ray', 2, 4.0, 4800, 4],
  ['wreck', 'shark', 1, 6.0, 5200, 4],
  ['wreck', 'eel', 2, 2.0, 3800, 5],
  ['kelp', 'snapper', 2, 1.5, 3000, 5],
  ['manta', 'marlin', 1, 10.0, 6500, 5],
  ['trench', 'tuna', 2, 6.0, 5600, 6],
  ['trench', 'angler', 2, 2.0, 4400, 6],
  ['trench', 'shark', 1, 15.0, 7200, 6],
  ['trench', 'eel', 2, 4.0, 5000, 7],
  ['wreck', 'grouper', 2, 4.0, 4600, 7],
  ['lantern', 'angler', 2, 3.0, 5800, 7],
  ['lantern', 'eel', 1, 5.0, 5400, 8],
  ['lantern', 'marlin', 1, 20.0, 8600, 8],
  ['anvil', 'shark', 1, 30.0, 9800, 9],
  ['anvil', 'marlin', 1, 40.0, 10400, 9],
  ['anvil', 'tuna', 1, 20.0, 8200, 9],
  ['anvil', 'angler', 1, 6.0, 7600, 10],
  ['choir', 'parrot', 4, 0.8, 3400, 10],
  ['marigold', 'puffer', 2, 0.6, 2000, 10],
  ['manta', 'grouper', 2, 3.0, 4000, 11],
  ['wreck', 'ray', 2, 5.0, 4400, 11],
  ['kelp', 'puffer', 2, 1.2, 2800, 11],
  ['choir', 'eel', 2, 1.0, 3200, 12],
  ['trench', 'lion', 2, 1.0, 4600, 12],
  ['manta', 'snapper', 2, 2.0, 3800, 12],
  ['lantern', 'shark', 1, 10.0, 7000, 13],
  ['anvil', 'grouper', 1, 20.0, 9000, 13],
];

const FAMILY_LABEL = {
  parrot: 'Parrotfish',
  snapper: 'Snapper',
  grouper: 'Grouper',
  wrasse: 'Wrasse',
  puffer: 'Puffer',
  lion: 'Lionfish',
  eel: 'Eel',
  ray: 'Ray',
  shark: 'Shark',
  tuna: 'Tuna',
  marlin: 'Marlin',
  angler: 'Angler',
};

/** All 36 orders, numbered in table order. */
export const ORDERS = ROWS.map(([spotId, family, qty, minKg, cents, day], index) => ({
  id: `order-${String(index + 1).padStart(2, '0')}`,
  spotId,
  family,
  qty,
  minKg,
  cents,
  day,
  label: `${qty} x ${FAMILY_LABEL[family] ?? family}`,
}));

export const ORDERS_BY_ID = new Map(ORDERS.map((order) => [order.id, order]));

/** Orders open on `day` at `spotId`, up to `limit`. */
export function openOrders(day, spotId, limit = 3) {
  return ORDERS.filter((order) => order.day <= day && order.spotId === spotId).slice(0, limit);
}
