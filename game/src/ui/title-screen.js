// The boat: the reef behind the working title, one button to cast, and quiet
// ways into the journal and the market.
import { el } from './dom.js';
import { SPOTS_BY_ID } from '../data/index.js';
import { drawReef } from '../scene/reef.js';
import { drawRod } from '../scene/rod.js';

export function createTitleScreen(game) {
  const node = el('div', 'screen title-screen');
  const wrap = el('div', 'title-wrap');
  const kicker = el('p', 'title-kicker', 'A bright reef fishing game · working title, not final');
  const word = el('h1', 'title-word', 'REEFCAST');
  const tag = el('p', 'title-tag', 'Cast into the reef. Read the fish. Keep the book exact.');
  const cast = el('button', 'btn primary big', 'Cast the line (Enter)');
  cast.addEventListener('click', () => game.cast());
  const links = el('div', 'title-links');
  const journal = el('button', 'btn ghost', 'Journal');
  journal.addEventListener('click', () => game.setScreen('journal'));
  const market = el('button', 'btn ghost', 'Market');
  market.addEventListener('click', () => game.setScreen('market'));
  links.append(journal, market);
  const controls = el('p', 'title-controls', 'Hold Space or the mouse to reel · B battle · M market · J journal · V victory');
  wrap.append(kicker, word, tag, cast, links, controls);
  node.append(wrap);

  return {
    node,
    enter() {},
    update() {},
    draw(ctx) {
      drawReef(ctx, game.reef, { spot: SPOTS_BY_ID.get(game.state.spotId), t: game.t, dim: 0.18 });
      drawRod(ctx, { bend: 0.22, tension: 0.1, target: { x: 560, y: 500 }, t: game.t });
    },
  };
}
