// The whole run in one object, plus the loadout maths every screen shares.
import { Ledger } from './economy/ledger.js';
import { STARTER_LOADOUT, GEAR_BY_ID, STARTER_BAIT } from './data/index.js';
import { LINE_MAX_BASE } from './config.js';

/** A fresh run: starter gear, starter bait, an empty book and an empty creel. */
export function newState(seed = 1) {
  return {
    version: 1,
    seed,
    day: 1,
    spotId: 'marigold',
    loadout: { ...STARTER_LOADOUT },
    baitId: STARTER_BAIT,
    ownedGear: Object.values(STARTER_LOADOUT),
    ownedBaits: [STARTER_BAIT],
    coins: 0,
    rep: 0,
    ledger: new Ledger(),
    creel: [],
    journal: { seen: {}, records: {} },
    orders: { active: [], done: [] },
    stats: { casts: 0, bites: 0, landed: 0, lost: 0, released: 0, soldCents: 0, bestGrams: 0 },
    hand: null,
    battle: null,
    screen: 'title',
    nextUid: 1,
  };
}

/** Sum the four gear slots into the numbers the cast and the battle use. */
export function loadoutStats(state) {
  const stats = { power: 0, reel: 0, line: 0, luck: 0, lineMax: LINE_MAX_BASE };
  for (const [slot, id] of Object.entries(state.loadout)) {
    const item = GEAR_BY_ID.get(id);
    if (!item || item.type !== slot) continue;
    stats.power += item.power;
    stats.reel += item.reel;
    stats.line += item.line;
    stats.luck += item.luck;
  }
  stats.lineMax = Math.min(100, 46 + stats.line * 0.7);
  return stats;
}

/** Give a run a fresh uid. */
export function nextUid(state) {
  const uid = `f${state.nextUid}`;
  state.nextUid += 1;
  return uid;
}

/** Plain JSON for a save: the ledger and the rest of the run. */
export function serializeState(state) {
  return {
    ...state,
    ledger: state.ledger.toJSON(),
    battle: null,
    hand: state.hand,
  };
}

/** A state from a save, with the ledger rebuilt. */
export function deserializeState(json) {
  return { ...newState(json.seed ?? 1), ...json, ledger: Ledger.fromJSON(json.ledger) };
}
