// The 8 places the boat can anchor, from the sunny shallows to the anvil drop.
// palette colours the drawn scene; priceMul and biteRate tilt each spot's economy.
export const SPOTS = [
  {
    id: 'marigold',
    name: 'Marigold Shallows',
    depth: 3,
    priceMul: 0.9,
    biteRate: 1.2,
    unlockRep: 0,
    palette: { sky: '#ffe3b0', sun: '#fff3c4', water: '#57e0d4', deep: '#0e8390', sand: '#f3d9a4', coral: ['#ff8a5c', '#ff5d8f', '#ffd166'], accent: '#ff8a5c' },
  },
  {
    id: 'choir',
    name: 'Coral Choir',
    depth: 8,
    priceMul: 1,
    biteRate: 1.1,
    unlockRep: 0,
    palette: { sky: '#ffdca8', sun: '#fff0bd', water: '#45d8cf', deep: '#0b7789', sand: '#efd39b', coral: ['#ff6f91', '#ff9671', '#ffc75f'], accent: '#ff6f91' },
  },
  {
    id: 'kelp',
    name: 'Kelp Ladder',
    depth: 14,
    priceMul: 1.08,
    biteRate: 1,
    unlockRep: 30,
    palette: { sky: '#e8f2b8', sun: '#f7f7c8', water: '#43cdb4', deep: '#086a72', sand: '#d9c68f', coral: ['#7bbf6a', '#c3d96b', '#3f9c78'], accent: '#7bbf6a' },
  },
  {
    id: 'manta',
    name: 'Manta Shelf',
    depth: 22,
    priceMul: 1.16,
    biteRate: 0.95,
    unlockRep: 80,
    palette: { sky: '#cfe8f2', sun: '#e9f8ff', water: '#3fc3d2', deep: '#075b78', sand: '#d8c79c', coral: ['#5cc6c9', '#8fd3d3', '#4a9fc3'], accent: '#5cc6c9' },
  },
  {
    id: 'wreck',
    name: 'Wreck Orchard',
    depth: 30,
    priceMul: 1.24,
    biteRate: 0.9,
    unlockRep: 150,
    palette: { sky: '#d8c9a8', sun: '#f0e3c0', water: '#3faeaa', deep: '#0a5060', sand: '#c9b184', coral: ['#b57a5c', '#d9a066', '#7c9a77'], accent: '#d9a066' },
  },
  {
    id: 'trench',
    name: 'Blue Trench',
    depth: 40,
    priceMul: 1.34,
    biteRate: 0.85,
    unlockRep: 260,
    palette: { sky: '#b9d4e8', sun: '#dcefff', water: '#2f9fc0', deep: '#073a68', sand: '#b6b0a0', coral: ['#4f86c6', '#6fa8d8', '#2f5f95'], accent: '#4f86c6' },
  },
  {
    id: 'lantern',
    name: 'Lantern Drop',
    depth: 65,
    priceMul: 1.46,
    biteRate: 0.8,
    unlockRep: 420,
    palette: { sky: '#8fb0c9', sun: '#bfe6ff', water: '#2a7fa8', deep: '#04294f', sand: '#9aa0a0', coral: ['#7f6fc9', '#a58ce0', '#4d3f8f'], accent: '#a58ce0' },
  },
  {
    id: 'anvil',
    name: 'The Anvil',
    depth: 90,
    priceMul: 1.6,
    biteRate: 0.72,
    unlockRep: 640,
    palette: { sky: '#6f8ba6', sun: '#a8d8ff', water: '#1f6d95', deep: '#021c3a', sand: '#7d8488', coral: ['#5d5f8f', '#8f6fb0', '#2f4f70'], accent: '#8f6fb0' },
  },
];

/** Spot by id, for a save that only kept the id. */
export const SPOTS_BY_ID = new Map(SPOTS.map((spot) => [spot.id, spot]));
