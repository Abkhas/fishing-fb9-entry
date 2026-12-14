// The journal: every species as a cell, seen ones inked with their record,
// unseen ones blank, the apex marked, and the spots and book totals below.
import { el, clear } from './dom.js';
import { SPECIES, SPOTS, SPOTS_BY_ID } from '../data/index.js';
import { formatCents } from '../economy/ledger.js';
import { seenSpecies, apexSeen, spotsVisited, recordKg } from '../systems/journal.js';
import { drawReef } from '../scene/reef.js';
import { drawRod } from '../scene/rod.js';

export function createJournalScreen(game) {
  const node = el('div', 'screen journal-screen');
  const panel = el('div', 'panel journal-panel');
  const head = el('div', 'market-head');
  const title = el('h2', '', 'Journal');
  const stats = el('span', 'journal-stats');
  head.append(title, stats);
  const spotsRow = el('div', 'spots-row');
  const grid = el('div', 'species-grid');
  const foot = el('div', 'journal-foot');
  panel.append(head, spotsRow, grid, foot);
  node.append(panel);

  function refresh() {
    const state = game.state;
    const journal = state.journal;
    const seen = seenSpecies(journal);
    const apex = apexSeen(journal);
    const visited = spotsVisited(journal);
    const check = state.ledger.verify();
    clear(stats);
    for (const [value, label] of [
      [`${seen.length}/${SPECIES.length}`, 'species'],
      [`${apex}/14`, 'apex'],
      [`${visited}/${SPOTS.length}`, 'spots'],
    ]) {
      const chip = el('span', 'stat-chip');
      chip.append(el('strong', '', value), el('span', '', label));
      stats.append(chip);
    }
    clear(spotsRow);
    for (const spot of SPOTS) {
      const here = spot.id === state.spotId;
      const chip = el('div', `spot-chip ${here ? 'here' : ''}`);
      chip.append(el('strong', '', spot.name), el('span', '', `${spot.depth} m · x${spot.priceMul.toFixed(2)}`));
      spotsRow.append(chip);
    }
    clear(grid);
    for (const species of SPECIES) {
      const record = journal.records[species.id];
      const cell = el('div', `species-cell ${record ? 'seen' : 'unseen'} ${species.apex ? 'apex' : ''} fam-${species.family}`);
      if (record) {
        cell.append(el('span', 'sp-name', species.name), el('span', 'sp-meta', `${recordKg(journal, species.id)} kg · ${SPOTS_BY_ID.get(record.spotId)?.name ?? record.spotId}`));
      } else {
        cell.append(el('span', 'sp-name', species.apex ? '??? apex' : '???'), el('span', 'sp-meta', species.family));
      }
      grid.append(cell);
    }
    clear(foot);
    const totals = state.ledger.totalsByKind();
    foot.append(
      el('span', '', `Orders ${state.orders.done.length}/36`),
      el('span', '', `Casts ${state.stats.casts} · landed ${state.stats.landed} · released ${state.stats.released}`),
      el('span', '', `Earned ${formatCents(totals.sell ?? 0)} selling · ${formatCents(totals.order ?? 0)} orders`),
      el('span', check.ok ? 'ok' : 'bad', `Book ${formatCents(state.ledger.balanceCents)} ${check.ok ? 'exact' : 'broken'}`),
    );
  }

  return {
    node,
    enter: refresh,
    update() {},
    draw(ctx) {
      drawReef(ctx, game.reef, { spot: SPOTS_BY_ID.get(game.state.spotId), t: game.t, dim: 0.66 });
      drawRod(ctx, { bend: 0.15, tension: 0, target: { x: 1000, y: 520 }, t: game.t });
    },
  };
}
