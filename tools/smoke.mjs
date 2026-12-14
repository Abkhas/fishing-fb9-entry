// Logic smoke test: cast, fight, land, record and sell across many seeds.
// Development only: not part of the entry. Run: node tools/smoke.mjs
import { newState, loadoutStats, nextUid } from '../game/src/state.js';
import { SPOTS_BY_ID, validateData } from '../game/src/data/index.js';
import { mulberry32 } from '../game/src/random.js';
import { pickSpecies, makeCatch } from '../game/src/systems/cast.js';
import { createBattle, stepBattle } from '../game/src/systems/battle.js';
import { recordCatch } from '../game/src/systems/journal.js';
import { marketFork, applyFork } from '../game/src/economy/market.js';

validateData();
let landed = 0;
let lost = 0;
let soldCents = 0;
for (let seed = 1; seed <= 200; seed += 1) {
  const state = newState(seed);
  const rng = mulberry32(seed * 31);
  const spot = SPOTS_BY_ID.get(state.spotId);
  const species = pickSpecies(state, spot, rng);
  const battle = createBattle({ ...species, fightPower: species.fight.power }, loadoutStats(state), rng);
  let outcome = null;
  for (let frame = 0; frame < 20000 && !outcome; frame += 1) {
    outcome = stepBattle(battle, 1 / 60, frame % 140 < 80);
  }
  if (outcome === 'landed') {
    landed += 1;
    const fish = makeCatch(state, species, spot, rng, nextUid(state));
    recordCatch(state.journal, fish);
    const fork = marketFork(fish, { spot, day: state.day });
    const result = applyFork(state, fish, 'sell', { spot, day: state.day });
    if (result.entry.deltaCents !== fork.sell.cents) throw new Error('sale price drifted from the fork');
    soldCents += fork.sell.cents;
    const check = state.ledger.verify();
    if (!check.ok) throw new Error(`ledger broken: ${check.problem}`);
    if (state.coins !== state.ledger.balanceCents) throw new Error('coins drifted from the ledger');
  } else {
    lost += 1;
  }
}
console.log({ landed, lost, soldCents, ok: true });
