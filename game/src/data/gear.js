// The 40 pieces of gear: 10 rods, 10 reels, 10 lines, 10 hooks.
// Rods carry power, reels carry reel speed, lines carry line strength, hooks carry luck.
const ROWS = [
  ['bent-bamboo', 'Bent Bamboo', 'rod', 1, 0, 4, 1, 1, 0],
  ['copper-cane', 'Copper Cane', 'rod', 2, 2400, 7, 1, 1, 0],
  ['glass-rod', 'Glass Rod', 'rod', 3, 6800, 11, 1, 1, 1],
  ['reef-pike', 'Reef Pike', 'rod', 4, 14000, 16, 1, 1, 1],
  ['carbon-tide', 'Carbon Tide', 'rod', 5, 26000, 22, 1, 1, 2],
  ['storm-rod', 'Storm Rod', 'rod', 6, 44000, 29, 1, 1, 2],
  ['deepwater-spire', 'Deepwater Spire', 'rod', 7, 70000, 37, 1, 1, 3],
  ['apex-harpoon', 'Apex Harpoon', 'rod', 8, 110000, 46, 1, 1, 4],
  ['lumen-staff', 'Lumen Staff', 'rod', 9, 160000, 56, 1, 1, 5],
  ['abyss-pole', 'Abyss Pole', 'rod', 10, 230000, 68, 1, 1, 6],
  ['tin-spool', 'Tin Spool', 'reel', 1, 0, 1, 4, 1, 0],
  ['brass-spool', 'Brass Spool', 'reel', 2, 2200, 1, 7, 1, 0],
  ['coral-reel', 'Coral Reel', 'reel', 3, 6200, 1, 11, 1, 1],
  ['twin-drag', 'Twin Drag', 'reel', 4, 13000, 1, 15, 1, 1],
  ['kelp-winch', 'Kelp Winch', 'reel', 5, 24000, 1, 20, 1, 2],
  ['storm-reel', 'Storm Reel', 'reel', 6, 41000, 1, 26, 1, 2],
  ['trench-hauler', 'Trench Hauler', 'reel', 7, 66000, 1, 33, 1, 3],
  ['apex-drag', 'Apex Drag', 'reel', 8, 104000, 1, 41, 1, 4],
  ['lumen-reel', 'Lumen Reel', 'reel', 9, 152000, 1, 50, 1, 5],
  ['abyss-capstan', 'Abyss Capstan', 'reel', 10, 220000, 1, 61, 1, 6],
  ['cotton-line', 'Cotton Line', 'line', 1, 0, 1, 1, 5, 0],
  ['waxed-line', 'Waxed Line', 'line', 2, 2000, 1, 1, 9, 0],
  ['coral-braid', 'Coral Braid', 'line', 3, 5800, 1, 1, 14, 1],
  ['fluoro-line', 'Fluoro Line', 'line', 4, 12000, 1, 1, 20, 1],
  ['kelp-weave', 'Kelp Weave', 'line', 5, 22000, 1, 1, 27, 2],
  ['storm-braid', 'Storm Braid', 'line', 6, 38000, 1, 1, 35, 2],
  ['trench-wire', 'Trench Wire', 'line', 7, 62000, 1, 1, 44, 3],
  ['apex-cable', 'Apex Cable', 'line', 8, 98000, 1, 1, 54, 4],
  ['lumen-thread', 'Lumen Thread', 'line', 9, 144000, 1, 1, 65, 5],
  ['abyss-chain', 'Abyss Chain', 'line', 10, 210000, 1, 1, 78, 6],
  ['plain-hook', 'Plain Hook', 'hook', 1, 0, 1, 1, 1, 0],
  ['bronze-hook', 'Bronze Hook', 'hook', 2, 1800, 1, 1, 1, 1],
  ['coral-hook', 'Coral Hook', 'hook', 3, 5200, 1, 1, 1, 2],
  ['circle-hook', 'Circle Hook', 'hook', 4, 11000, 1, 1, 1, 3],
  ['kelp-hook', 'Kelp Hook', 'hook', 5, 20000, 1, 1, 1, 4],
  ['storm-hook', 'Storm Hook', 'hook', 6, 35000, 1, 1, 1, 5],
  ['trench-hook', 'Trench Hook', 'hook', 7, 58000, 1, 1, 1, 6],
  ['apex-hook', 'Apex Hook', 'hook', 8, 92000, 1, 1, 1, 7],
  ['lumen-hook', 'Lumen Hook', 'hook', 9, 136000, 1, 1, 1, 8],
  ['abyss-hook', 'Abyss Hook', 'hook', 10, 200000, 1, 1, 1, 9],
];

/** All 40 gear items as objects; tier 1 is free starter gear. */
export const GEAR = ROWS.map(([id, name, type, tier, price, power, reel, line, luck]) => ({
  id,
  name,
  type,
  tier,
  price,
  power,
  reel,
  line,
  luck,
}));

export const GEAR_BY_ID = new Map(GEAR.map((item) => [item.id, item]));

/** The four slots a loadout fills, each with its tier-1 starter. */
export const STARTER_LOADOUT = { rod: 'bent-bamboo', reel: 'tin-spool', line: 'cotton-line', hook: 'plain-hook' };

export const GEAR_TYPES = ['rod', 'reel', 'line', 'hook'];
