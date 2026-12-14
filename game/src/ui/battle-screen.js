// The fight screen: the reef, the hooked fish, the bent rod, and the two bars
// that say when to reel and when to let the line breathe.
import { el, bar } from './dom.js';
import { WIDTH, HEIGHT } from '../config.js';
import { SPOTS_BY_ID } from '../data/index.js';
import { stepBattle, battleBars } from '../systems/battle.js';
import { drawReef } from '../scene/reef.js';
import { drawFish } from '../scene/fishart.js';
import { drawRod } from '../scene/rod.js';
import { fmtKg } from './dom.js';

export function createBattleScreen(game) {
  const node = el('div', 'screen battle-screen');
  const tag = el('div', 'battle-hud');
  const name = el('div', 'battle-name');
  const sub = el('div', 'battle-sub');
  const tension = bar('LINE');
  const stamina = bar('FISH');
  const hint = el('div', 'battle-hint');
  tag.append(name, sub, tension.node, stamina.node, hint);
  const bite = el('div', 'bite-mark hidden', '!');
  node.append(tag, bite);

  return {
    node,
    enter() {
      bite.classList.add('hidden');
    },
    update(dt) {
      if (game.frozen || !game.battle) return;
      const fight = game.battle;
      fight.time += dt;
      if (fight.phase === 'waiting') {
        fight.wait -= dt;
        if (fight.wait <= 0) {
          fight.phase = 'fight';
          game.state.stats.bites += 1;
        }
        return;
      }
      if (fight.phase === 'fight') {
        const outcome = stepBattle(fight.battle, dt, game.input.isReeling());
        if (outcome === 'landed') {
          fight.phase = 'landed';
          fight.hold = 0.9;
        } else if (outcome === 'lost') {
          fight.phase = 'lost';
          fight.hold = 1.1;
        }
        return;
      }
      fight.hold -= dt;
      if (fight.hold <= 0) {
        if (fight.phase === 'landed') game.landFish();
        else {
          game.state.stats.lost += 1;
          game.toast('The line snapped. The reef keeps that one.');
          game.setScreen('title');
        }
      }
    },
    draw(ctx) {
      const state = game.state;
      const spot = SPOTS_BY_ID.get(state.spotId);
      drawReef(ctx, game.reef, { spot, t: game.t, dim: 0 });
      const fight = game.battle;
      if (!fight) {
        drawRod(ctx, { bend: 0.2, tension: 0, target: { x: 620, y: 470 }, t: game.t });
        return;
      }
      const species = fight.species;
      const scale = fight.scale;
      let fishX = 470;
      let fishY = 420;
      let bend = 0.28;
      let tension01 = 0.2;
      let target = { x: 620, y: 470 };
      if (fight.phase === 'waiting') {
        target = { x: 610 + Math.sin(game.t * 1.4) * 8, y: 470 + Math.sin(game.t * 2.1) * 4 };
        bite.classList.toggle('hidden', fight.wait > 0.35);
      } else {
        const battle = fight.battle;
        tension01 = battle.outcome === 'lost' ? 0.2 : battle.tension / battle.lineMax;
        bend = 0.3 + tension01 * 0.65;
        fishX = 520 - tension01 * 90 + Math.sin(fight.time * 1.7) * 26;
        fishY = 430 + Math.cos(fight.time * 1.25) * 22;
        if (fight.phase === 'landed') {
          fishY = 380 - Math.abs(Math.sin(fight.time * 6)) * 60;
          fishX = 720;
        }
        if (fight.phase === 'lost') {
          fishX += (fight.time - 10) * 8;
        }
        target = { x: fishX + 58 * scale, y: fishY };
      }
      const alpha = fight.phase === 'lost' ? Math.max(0.1, 0.8 - fight.time * 0.2) : 1;
      drawFish(ctx, species, fishX, fishY, scale, { facing: 1, alpha, angle: Math.sin(fight.time * 2) * 0.06 });
      drawRod(ctx, { bend, tension: tension01, target, cast: fight.phase === 'waiting' ? 0 : 1, t: game.t });

      if (fight.phase === 'fight') {
        const bars = battleBars(fight.battle);
        name.textContent = species.name;
        sub.textContent = `${species.apex ? 'APEX · ' : ''}${fmtKg(fight.grams)} · ${spot.name}`;
        tension.set(bars.tension, bars.tension > 86 ? 'danger' : bars.tension > 62 ? 'warn' : '');
        stamina.set(bars.stamina, 'fish');
        hint.textContent = `${bars.hint} · HOLD SPACE OR THE MOUSE TO REEL`;
      } else if (fight.phase === 'waiting') {
        name.textContent = spot.name;
        sub.textContent = 'Something is looking at the bait...';
        tension.set(0);
        stamina.set(100, 'fish');
        hint.textContent = 'WAIT FOR THE BITE';
      } else if (fight.phase === 'landed') {
        name.textContent = `${species.name} landed`;
        sub.textContent = `${fmtKg(fight.grams)} · the market is open`;
        hint.textContent = 'ON THE DECK';
      } else {
        name.textContent = 'Line snapped';
        sub.textContent = species.name;
        hint.textContent = 'BACK TO THE BOAT';
      }
    },
  };
}
