// The strip along the top: where you are, the day, the money in the book,
// reputation and what is on the line.
import { el } from './dom.js';
import { formatCents } from '../economy/ledger.js';
import { SPOTS_BY_ID, BAITS_BY_ID } from '../data/index.js';

export function createHud(root) {
  const node = el('div', 'hud');
  const spot = el('span', 'hud-spot');
  const day = el('span', 'hud-chip');
  const coins = el('span', 'hud-chip hud-money');
  const rep = el('span', 'hud-chip');
  const bait = el('span', 'hud-chip');
  const keys = el('span', 'hud-keys', 'B battle · M market · J journal · V victory');
  node.append(spot, day, coins, rep, bait, keys);
  root.append(node);
  return {
    node,
    update(state) {
      const spotRow = SPOTS_BY_ID.get(state.spotId);
      spot.textContent = `${spotRow.name} · ${spotRow.depth} m`;
      day.textContent = `Day ${state.day}`;
      coins.textContent = formatCents(state.coins);
      rep.textContent = `${state.rep} rep`;
      bait.textContent = BAITS_BY_ID.get(state.baitId)?.name ?? 'No bait';
    },
  };
}
