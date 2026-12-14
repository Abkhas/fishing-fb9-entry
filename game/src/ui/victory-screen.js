// Victory: the reef has given up its rarest fish or the board is cleared.
// A working screen for the skeleton; the concept may change with the next brief.
import { el, clear } from './dom.js';
import { SPOTS_BY_ID, APEX_SPECIES, SPECIES } from '../data/index.js';
import { formatCents } from '../economy/ledger.js';
import { apexSeen, seenSpecies } from '../systems/journal.js';
import { drawReef } from '../scene/reef.js';
import { drawRod } from '../scene/rod.js';
import { drawFish } from '../scene/fishart.js';

export function createVictoryScreen(game) {
  const node = el('div', 'screen victory-screen');
  const panel = el('div', 'panel victory-panel');
  const kicker = el('p', 'victory-kicker', 'Working victory screen · the concept is not final');
  const title = el('h1', 'victory-title', 'The Anvil Answers');
  const line = el('p', 'victory-line');
  const stats = el('div', 'victory-stats');
  const book = el('div', 'victory-book');
  const ledgerBox = el('div', 'victory-ledger');
  const buttons = el('div', 'victory-buttons');
  const keep = el('button', 'btn primary', 'Keep fishing');
  keep.addEventListener('click', () => game.setScreen('battle'));
  const journal = el('button', 'btn', 'Open journal');
  journal.addEventListener('click', () => game.setScreen('journal'));
  buttons.append(keep, journal);
  panel.append(kicker, title, line, stats, ledgerBox, book, buttons);
  node.append(panel);

  function refresh() {
    const state = game.state;
    const seen = seenSpecies(state.journal);
    const apex = apexSeen(state.journal);
    const check = state.ledger.verify();
    line.textContent = `Day ${state.day} · ${SPOTS_BY_ID.get(state.spotId).name} · the creel came home full.`;
    clear(stats);
    for (const [value, label] of [
      [`${apex}/14`, 'apex species'],
      [`${seen.length}/${SPECIES.length}`, 'species'],
      [`${state.orders.done.length}/36`, 'orders'],
      [formatCents(state.ledger.balanceCents), 'in the book'],
      [`${state.rep}`, 'reputation'],
    ]) {
      const chip = el('div', 'victory-stat');
      chip.append(el('strong', '', value), el('span', '', label));
      stats.append(chip);
    }
    clear(ledgerBox);
    const table = el('div', 'ledger');
    const headRow = el('div', 'ledger-row head');
    headRow.append(el('span', '', '#'), el('span', '', 'Entry'), el('span', 'num', 'Δ'), el('span', 'num', 'Balance'));
    table.append(headRow);
    for (const entry of state.ledger.entries.slice(-6).reverse()) {
      const rowItem = el('div', `ledger-row ${entry.kind}`);
      rowItem.append(
        el('span', 'seq', String(entry.seq)),
        el('span', 'entry-label', entry.label),
        el('span', `num ${entry.deltaCents < 0 ? 'neg' : ''}`, formatCents(entry.deltaCents)),
        el('span', 'num', formatCents(entry.balanceCents)),
      );
      table.append(rowItem);
    }
    ledgerBox.append(table, el('div', check.ok ? 'ledger-close ok' : 'ledger-close bad', check.ok ? `Every entry chains · ${formatCents(state.ledger.balanceCents)} is the exact sum` : `Broken: ${check.problem}`));
    clear(book);
    book.append(
      el('span', check.ok ? 'ok' : 'bad', check.ok ? `Ledger exact: ${state.ledger.entries.length} entries, ${formatCents(state.ledger.balanceCents)} closes` : `Ledger broken: ${check.problem}`),
      el('span', '', `Apex on the wall: ${APEX_SPECIES.filter((species) => seen.some((s) => s.id === species.id)).map((species) => species.name).join(' · ')}`),
    );
  }

  return {
    node,
    enter: refresh,
    update() {},
    draw(ctx) {
      drawReef(ctx, game.reef, { spot: SPOTS_BY_ID.get(game.state.spotId), t: game.t, dim: 0.7 });
      drawRod(ctx, { bend: 0.1, tension: 0, target: { x: 980, y: 540 }, t: game.t });
      const manta = { id: 'manta-ray', family: 'ray', apex: true };
      drawFish(ctx, manta, 640, 120, 2.4, { facing: 1, alpha: 0.35 });
    },
  };
}
