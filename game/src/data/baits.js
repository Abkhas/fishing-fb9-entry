// The 28 baits: id, name, tier, price, the species bait tag it matches, the family
// it charms most, and how strongly it does it.
const ROWS = [
  ['glass-shrimp', 'Glass Shrimp', 1, 0, 'shrimp', 'wrasse', 1.1],
  ['reef-worm', 'Reef Worm', 1, 0, 'worm', 'grouper', 1.1],
  ['sand-flea', 'Sand Flea', 1, 300, 'worm', 'ray', 1.15],
  ['green-crab', 'Green Crab', 2, 900, 'crab', 'grouper', 1.25],
  ['silver-minnow', 'Silver Minnow', 2, 800, 'minnow', 'tuna', 1.25],
  ['coral-squid', 'Coral Squid', 2, 1000, 'squid', 'snapper', 1.25],
  ['kelp-fly', 'Kelp Fly', 2, 700, 'fly', 'parrot', 1.2],
  ['lantern-krill', 'Lantern Krill', 3, 1600, 'krill', 'angler', 1.35],
  ['moon-sardine', 'Moon Sardine', 3, 1500, 'sardine', 'marlin', 1.35],
  ['tiger-prawn', 'Tiger Prawn', 3, 1700, 'prawn', 'shark', 1.35],
  ['ghost-shrimp', 'Ghost Shrimp', 2, 1100, 'shrimp', 'eel', 1.25],
  ['ember-clam', 'Ember Clam', 2, 950, 'clam', 'ray', 1.2],
  ['tide-worm', 'Tide Worm', 2, 850, 'worm', 'puffer', 1.2],
  ['spike-urchin', 'Spike Urchin', 3, 1800, 'urchin', 'puffer', 1.35],
  ['feather-squid', 'Feather Squid', 2, 1200, 'squid', 'lion', 1.25],
  ['dusk-eel', 'Dusk Eel', 3, 1900, 'eel', 'eel', 1.35],
  ['frost-krill', 'Frost Krill', 3, 1750, 'krill', 'shark', 1.3],
  ['iron-mussel', 'Iron Mussel', 2, 1000, 'clam', 'grouper', 1.2],
  ['pearl-oyster', 'Pearl Oyster', 4, 3200, 'clam', 'ray', 1.5],
  ['storm-ray', 'Storm Ray', 4, 3000, 'minnow', 'marlin', 1.45],
  ['trench-lamp', 'Trench Lamp', 4, 3600, 'lamp', 'angler', 1.55],
  ['apex-fang', 'Apex Fang', 5, 7200, 'fang', 'shark', 1.8],
  ['lumen-glow', 'Lumen Glow', 5, 6800, 'glow', 'angler', 1.75],
  ['abyss-eye', 'Abyss Eye', 5, 9000, 'glow', 'eel', 1.9],
  ['golden-fly', 'Golden Fly', 4, 2800, 'fly', 'parrot', 1.45],
  ['mantis-shrimp', 'Mantis Shrimp', 4, 3400, 'prawn', 'wrasse', 1.5],
  ['cuttlefish', 'Cuttlefish', 3, 1600, 'squid', 'tuna', 1.3],
  ['bloodworm', 'Bloodworm', 2, 750, 'worm', 'snapper', 1.2],
];

/** All 28 baits as objects. */
export const BAITS = ROWS.map(([id, name, tier, price, tag, family, power]) => ({
  id,
  name,
  tier,
  price,
  tag,
  family,
  power,
}));

export const BAITS_BY_ID = new Map(BAITS.map((bait) => [bait.id, bait]));

export const STARTER_BAIT = 'glass-shrimp';
