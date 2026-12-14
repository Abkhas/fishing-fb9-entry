// REEFCAST: boot, the screen stack, the cast, and the one loop that draws the
// reef while the active screen does its own work.
import { WIDTH, HEIGHT } from './config.js';
import { mulberry32 } from './random.js';
import { validateData, SPOTS_BY_ID } from './data/index.js';
import { newState, loadoutStats, nextUid } from './state.js';
import { saveGame, loadGame } from './save.js';
import { createInput } from './input.js';
import { createReef } from './scene/reef.js';
import { createBattle } from './systems/battle.js';
import { pickSpecies, makeCatch } from './systems/cast.js';
import { recordCatch } from './systems/journal.js';
import { el } from './ui/dom.js';
import { createHud } from './ui/hud.js';
import { createTitleScreen } from './ui/title-screen.js';
import { createBattleScreen } from './ui/battle-screen.js';
import { createMarketScreen } from './ui/market-screen.js';
import { createJournalScreen } from './ui/journal-screen.js';
import { createVictoryScreen } from './ui/victory-screen.js';
import { shotName, stageShot } from './shots.js';

validateData();

const shot = shotName();
const canvas = document.querySelector('#game');
canvas.width = WIDTH;
canvas.height = HEIGHT;
const ctx = canvas.getContext('2d');
const uiRoot = document.querySelector('#ui');

const state = shot ? newState(11) : (loadGame() ?? newState(7));
const input = createInput(canvas);
const game = {
  state,
  input,
  canvas,
  ctx,
  rng: mulberry32((state.seed ?? 7) * 7919 + state.day * 31),
  reef: createReef(state.seed ?? 7),
  t: 0,
  frozen: false,
  battle: null,
  screen: null,
  screens: {},
  toastTimer: 0,
};

const hud = createHud(uiRoot);
const toastNode = el('div', 'toast hidden');
uiRoot.append(toastNode);

function toast(text) {
  toastNode.textContent = text;
  toastNode.classList.remove('hidden');
  game.toastTimer = 2.6;
}

function save() {
  if (!shot) saveGame(state);
}

function refreshHud() {
  hud.update(state);
}

function setScreen(name) {
  if (!game.screens[name]) return;
  game.screens[game.screen]?.leave?.();
  for (const [key, screen] of Object.entries(game.screens)) {
    screen.node.classList.toggle('hidden', key !== name);
  }
  game.screen = name;
  state.screen = name;
  game.screens[name].enter?.();
  refreshHud();
  save();
}

function cast() {
  if (state.hand) {
    setScreen('market');
    toast('Settle the fish in hand first.');
    return;
  }
  const spot = SPOTS_BY_ID.get(state.spotId);
  const species = pickSpecies(state, spot, game.rng);
  const battle = createBattle({ ...species, fightPower: species.fight.power }, loadoutStats(state), game.rng);
  const catchFish = makeCatch(state, species, spot, game.rng, nextUid(state));
  state.stats.casts += 1;
  game.battle = {
    species,
    grams: catchFish.grams,
    scale: 1.3 + Math.min(1.9, Math.sqrt(catchFish.grams / 1000) / 5),
    battle,
    catchFish,
    phase: 'waiting',
    wait: 1.1 + game.rng() * 1.0,
    time: 0,
    hold: 0,
  };
  setScreen('battle');
}

function landFish() {
  const fight = game.battle;
  if (!fight) return;
  const fish = fight.catchFish;
  state.stats.landed += 1;
  state.stats.bestGrams = Math.max(state.stats.bestGrams, fish.grams);
  const first = recordCatch(state.journal, fish);
  state.hand = fish;
  if (first) toast(`New species: ${fish.name}`);
  setScreen('market');
}

game.toast = toast;
game.setScreen = setScreen;
game.cast = cast;
game.landFish = landFish;
game.refreshHud = refreshHud;
game.save = save;

game.screens = {
  title: createTitleScreen(game),
  battle: createBattleScreen(game),
  market: createMarketScreen(game),
  journal: createJournalScreen(game),
  victory: createVictoryScreen(game),
};
for (const screen of Object.values(game.screens)) uiRoot.append(screen.node);

function handleKeys() {
  if (input.wasPressed('Enter')) {
    if (game.screen === 'title') cast();
    else if (game.screen === 'market' && !state.hand) cast();
  }
  if (input.wasPressed('KeyB')) {
    if (game.battle) setScreen('battle');
    else cast();
  }
  if (input.wasPressed('KeyM')) setScreen('market');
  if (input.wasPressed('KeyJ')) setScreen('journal');
  if (input.wasPressed('KeyV')) setScreen('victory');
  if (input.wasPressed('Escape')) setScreen('title');
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.t += dt;
  if (!game.frozen) {
    handleKeys();
    game.screens[game.screen]?.update?.(dt);
    if (game.toastTimer > 0) {
      game.toastTimer -= dt;
      if (game.toastTimer <= 0) toastNode.classList.add('hidden');
    }
    hud.update(state);
  }
  game.screens[game.screen]?.draw?.(ctx);
  input.endFrame();
  requestAnimationFrame(frame);
}

if (shot) {
  game.t = 4.2;
  stageShot(game, shot);
} else {
  setScreen('title');
}
requestAnimationFrame(frame);
