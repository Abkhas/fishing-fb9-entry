// The market: the fish in hand with its three exact prices, the creel, the
// order board, and the ledger that must close.
import { el, clear, fmtKg } from './dom.js';
import { SPOTS_BY_ID, ORDERS } from '../data/index.js';
import { formatCents } from '../economy/ledger.js';
import { marketFork, applyFork, sellHeld, deliverOrder, quoteFish, freshnessBp } from '../economy/market.js';
import { drawFish } from '../scene/fishart.js';
import { drawReef } from '../scene/reef.js';
import { drawRod } from '../scene/rod.js';

export function createMarketScreen(game) {
  const node = el('div', 'screen market-screen');
  const panel = el('div', 'panel market-panel');
  const head = el('div', 'market-head');
  const title = el('h2', '', 'Market');
  const where = el('span', 'market-where');
  const balance = el('span', 'market-balance');
  head.append(title, where, balance);
  const cols = el('div', 'market-cols');
  const foot = el('div', 'market-foot');
  const handCol = el('section', 'market-col hand-col');
  const creelCol = el('section', 'market-col creel-col');
  const bookCol = el('section', 'market-col book-col');
  cols.append(handCol, creelCol, bookCol);
  panel.append(head, cols, foot);
  node.append(panel);

  const card = el('canvas', 'fish-card');
  card.width = 320;
  card.height = 150;

  function heldQuote(fish) {
    const spot = SPOTS_BY_ID.get(game.state.spotId);
    const priced = { ...fish, freshBp: freshnessBp(game.state.day - fish.heldDay) };
    return quoteFish(priced, { spot, day: game.state.day });
  }

  function drawCard(fish) {
    const ctx = card.getContext('2d');
    ctx.clearRect(0, 0, card.width, card.height);
    const glow = ctx.createRadialGradient(160, 80, 8, 160, 80, 150);
    glow.addColorStop(0, 'rgba(67, 216, 201, 0.28)');
    glow.addColorStop(1, 'rgba(67, 216, 201, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, card.width, card.height);
    if (!fish) return;
    const species = { id: fish.speciesId, family: fish.family, apex: fish.apex };
    drawFish(ctx, species, 160, 78, 2.1, { facing: 1 });
  }

  function renderHand() {
    clear(handCol);
    handCol.append(el('h3', '', 'In hand'));
    const fish = game.state.hand;
    if (!fish) {
      handCol.append(el('p', 'empty', 'Nothing on the deck. Cast again from the boat.'));
      const cast = el('button', 'btn primary', 'Cast again (Enter)');
      cast.addEventListener('click', () => game.cast());
      handCol.append(cast);
      drawCard(null);
      return;
    }
    handCol.append(card);
    const name = el('div', 'hand-name', fish.name);
    const tags = el('div', 'hand-tags', `${fish.apex ? 'APEX · ' : ''}${fmtKg(fish.grams)} · rarity ${fish.rarity} · ${SPOTS_BY_ID.get(fish.spotId).name}`);
    handCol.append(name, tags);
    const fork = marketFork(fish, { spot: SPOTS_BY_ID.get(fish.spotId), day: game.state.day });
    const headline = el('div', 'fork-headline');
    for (const [label, value, tone] of [
      ['SELL', formatCents(fork.sell.cents), 'sell'],
      ['HOLD', `${formatCents(fork.hold.projectedCents)} in ${fork.hold.days}d`, 'hold'],
      ['RELEASE', `+${fork.release.rep} rep`, 'release'],
    ]) {
      const cell = el('div', `headline-cell ${tone}`);
      cell.append(el('span', '', label), el('strong', '', value));
      headline.append(cell);
    }
    handCol.append(headline);
    const row = el('div', 'fork-row');
    const sell = el('button', 'fork-btn sell', `SELL ${formatCents(fork.sell.cents)}`);
    const hold = el('button', 'fork-btn hold', `HOLD · ${formatCents(fork.hold.basisCents)} basis`);
    const release = el('button', 'fork-btn release', `RELEASE · +${fork.release.rep} rep`);
    sell.addEventListener('click', () => choose('sell'));
    hold.addEventListener('click', () => choose('hold'));
    release.addEventListener('click', () => choose('release'));
    row.append(sell, hold, release);
    handCol.append(row);
    const steps = el('div', 'price-steps', fork.sell.steps.map((step) => `${step.label} ${formatCents(step.cents)}`).join('  →  '));
    handCol.append(steps);
    drawCard(fish);
  }

  function choose(action) {
    const state = game.state;
    const spot = SPOTS_BY_ID.get(state.spotId);
    const fish = state.hand;
    if (!fish) return;
    applyFork(state, fish, action, { spot, day: state.day });
    state.hand = null;
    game.refreshHud();
    game.toast(action === 'sell' ? 'Sold. The book has it.' : action === 'hold' ? 'Held in the creel.' : 'Released. Reputation kept.');
    refresh();
  }

  function renderCreel() {
    clear(creelCol);
    creelCol.append(el('h3', '', `Creel (${game.state.creel.length})`));
    if (game.state.creel.length === 0) creelCol.append(el('p', 'empty', 'The ice box is empty.'));
    for (const fish of game.state.creel) {
      const quote = heldQuote(fish);
      const rowItem = el('div', 'list-row');
      const text = el('div', 'list-text');
      text.append(el('strong', '', fish.name), el('span', 'sub', `${fmtKg(fish.grams)} · basis ${formatCents(fish.basisCents)} · today ${formatCents(quote.cents)}`));
      const button = el('button', 'btn small', 'Sell');
      button.addEventListener('click', () => {
        sellHeld(game.state, fish.uid, { spot: SPOTS_BY_ID.get(game.state.spotId), day: game.state.day });
        game.refreshHud();
        refresh();
      });
      rowItem.append(text, button);
      creelCol.append(rowItem);
    }
    creelCol.append(el('h3', '', 'Order board'));
    const open = ORDERS.filter((order) => order.day <= game.state.day && order.spotId === game.state.spotId && !game.state.orders.done.includes(order.id)).slice(0, 3);
    if (open.length === 0) creelCol.append(el('p', 'empty', 'No orders open here today.'));
    for (const order of open) {
      const have = game.state.creel.filter((fish) => fish.family === order.family && fish.grams >= order.minKg * 1000).length;
      const rowItem = el('div', 'list-row');
      const text = el('div', 'list-text');
      text.append(el('strong', '', `${order.label} · ${order.spotId}`), el('span', 'sub', `${formatCents(order.cents)} · ${have}/${order.qty} in creel`));
      const button = el('button', 'btn small', 'Deliver');
      button.disabled = have < order.qty;
      button.addEventListener('click', () => {
        const result = deliverOrder(game.state, order, { day: game.state.day });
        if (result.ok) {
          game.refreshHud();
          game.toast(`Order paid ${formatCents(result.cents)}.`);
          refresh();
        }
      });
      rowItem.append(text, button);
      creelCol.append(rowItem);
    }
  }

  function renderBook() {
    clear(bookCol);
    bookCol.append(el('h3', '', 'Ledger'));
    const table = el('div', 'ledger');
    const entries = game.state.ledger.entries.slice(-10).reverse();
    const headRow = el('div', 'ledger-row head');
    headRow.append(el('span', '', '#'), el('span', '', 'Entry'), el('span', 'num', 'Δ'), el('span', 'num', 'Balance'));
    table.append(headRow);
    if (entries.length === 0) table.append(el('p', 'empty', 'No entries yet.'));
    for (const entry of entries) {
      const rowItem = el('div', `ledger-row ${entry.kind}`);
      rowItem.append(
        el('span', 'seq', String(entry.seq)),
        el('span', 'entry-label', entry.label),
        el('span', `num ${entry.deltaCents < 0 ? 'neg' : ''}`, formatCents(entry.deltaCents)),
        el('span', 'num', formatCents(entry.balanceCents)),
      );
      table.append(rowItem);
    }
    bookCol.append(table);
    const check = game.state.ledger.verify();
    const foot = el('div', `ledger-foot ${check.ok ? 'ok' : 'bad'}`);
    foot.append(el('strong', '', formatCents(game.state.ledger.balanceCents)), el('span', '', check.ok ? 'exact · the book closes' : `broken: ${check.problem}`));
    bookCol.append(foot);
  }

  function refresh() {
    const state = game.state;
    where.textContent = `${SPOTS_BY_ID.get(state.spotId).name} · day ${state.day}`;
    balance.textContent = formatCents(state.ledger.balanceCents);
    foot.textContent = '72 species · 14 apex · 8 spots · 40 gear · 28 baits · 36 orders · every cent exact';
    renderHand();
    renderCreel();
    renderBook();
  }

  return {
    node,
    enter() {
      refresh();
    },
    update() {},
    draw(ctx) {
      const spot = SPOTS_BY_ID.get(game.state.spotId);
      drawReef(ctx, game.reef, { spot, t: game.t, dim: 0.62 });
      drawRod(ctx, { bend: 0.18, tension: 0, target: { x: 900, y: 500 }, t: game.t });
    },
  };
}
