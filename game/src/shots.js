// Screenshot staging: ?shot=battle|market|journal|victory freezes the game on a
// deterministic, believable moment for the four screenshot slots. Not part of a
// normal run; the shots tool loads these pages and saves the canvas.
import { SPECIES, SPOTS, SPECIES_BY_ID, BAITS } from './data/index.js';
import { Ledger } from './economy/ledger.js';
import { createBattle } from './systems/battle.js';
import { recordCatch } from './systems/journal.js';
import { makeCatch } from './systems/cast.js';
import { loadoutStats, nextUid } from './state.js';
import { mulberry32 } from './random.js';

export function shotName() {
  return new URLSearchParams(location.search).get('shot');
}

const LABELS = [
  'Sold Moon Snapper',
  'Bought Carbon Reel',
  'Held Tiger Snapper',
  'Order: 2 x Grouper',
  'Sold Coral Grouper',
  'Released Manta Ray',
  'Sold Bluefin Tuna',
  'Order: 1 x Shark',
  'Bought Glow Krill',
  'Sold Giant Grouper',
];

/** A ledger with a believable history; the deltas are whole cents. */
function stageLedger(deltas, startDay = 6) {
  const ledger = new Ledger();
  const kinds = ['sell', 'buy', 'hold', 'order', 'sell', 'release', 'sell', 'order', 'buy', 'sell'];
  deltas.forEach((delta, index) => {
    ledger.post({
      day: startDay + Math.floor(index / 3),
      kind: kinds[index % kinds.length],
      label: LABELS[index % LABELS.length],
      deltaCents: delta,
    });
  });
  return ledger;
}

function addSeen(state, speciesList, rng) {
  for (const species of speciesList) {
    const [minKg, maxKg] = species.kg;
    const grams = Math.round((minKg + (maxKg - minKg) * (0.35 + rng() * 0.55)) * 1000);
    recordCatch(state.journal, {
      speciesId: species.id,
      grams,
      spotId: species.spots[0],
      day: 1 + Math.floor(rng() * 18),
    });
  }
}

export function stageShot(game, name) {
  game.frozen = true;
  const state = game.state;
  const rng = mulberry32(20261214);

  if (name === 'battle') {
    state.spotId = 'trench';
    state.day = 9;
    state.baitId = BAITS[3].id;
    const spot = SPOTS.find((row) => row.id === state.spotId);
    const species = SPECIES_BY_ID.get('black-marlin');
    const grams = 84200;
    const stats = loadoutStats(state);
    const battle = createBattle({ ...species, fightPower: species.fight.power }, stats, rng);
    battle.tension = battle.lineMax * 0.63;
    battle.stamina = 38;
    battle.phase = 'run';
    battle.phaseLeft = 0.8;
    battle.struggle = 1.35;
    game.battle = {
      species,
      grams,
      scale: 1.3 + Math.min(1.9, Math.sqrt(grams / 1000) / 5),
      battle,
      phase: 'fight',
      time: 3.2,
      wait: 0,
      hold: 0,
      catchFish: makeCatch(state, species, spot, rng, nextUid(state)),
    };
    game.setScreen('battle');
    return;
  }

  if (name === 'market') {
    state.spotId = 'wreck';
    state.day = 12;
    state.rep = 186;
    state.baitId = BAITS[5].id;
    const spot = SPOTS.find((row) => row.id === state.spotId);
    state.hand = { ...makeCatch(state, SPECIES_BY_ID.get('giant-grouper'), spot, rng, nextUid(state)), grams: 41200 };
    const shark = { ...makeCatch(state, SPECIES.filter((s) => s.family === 'shark')[1], spot, rng, nextUid(state)), grams: 82400, heldDay: 10, basisCents: 156400 };
    const eels = [0, 1].map((index) => ({
      ...makeCatch(state, SPECIES.filter((s) => s.family === 'eel')[index], spot, rng, nextUid(state)),
      grams: 3400 + index * 900,
      heldDay: 11,
      basisCents: 42000 + index * 9000,
    }));
    state.creel = [shark, ...eels];
    state.ledger = stageLedger([12450, -4800, 0, 8600, 15200, 0, 22400, 9400, -3200, 38600]);
    state.coins = state.ledger.balanceCents;
    state.orders.done = ['order-01', 'order-02', 'order-03'];
    addSeen(state, SPECIES.slice(0, 26), rng);
    game.setScreen('market');
    return;
  }

  if (name === 'journal') {
    state.spotId = 'lantern';
    state.day = 18;
    state.rep = 512;
    state.orders.done = Array.from({ length: 14 }, (_, index) => `order-${String(index + 1).padStart(2, '0')}`);
    addSeen(state, SPECIES.filter((_, index) => index % 2 === 0 || index < 20), rng);
    state.ledger = stageLedger([12450, -4800, 0, 8600, 15200, 0, 22400, 9400, -3200, 38600]);
    state.coins = state.ledger.balanceCents;
    state.stats.casts = 96;
    state.stats.landed = 74;
    state.stats.released = 12;
    game.setScreen('journal');
    return;
  }

  if (name === 'victory') {
    state.spotId = 'anvil';
    state.day = 24;
    state.rep = 999;
    addSeen(state, SPECIES, rng);
    state.orders.done = Array.from({ length: 36 }, (_, index) => `order-${String(index + 1).padStart(2, '0')}`);
    state.ledger = stageLedger([12450, -4800, 0, 8600, 15200, 0, 22400, 9400, -3200, 38600, 52000, -12000, 74000, 31000], 8);
    state.coins = state.ledger.balanceCents;
    game.setScreen('victory');
  }
}

