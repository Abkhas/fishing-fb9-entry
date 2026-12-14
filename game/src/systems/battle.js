// The fight: hold to reel, let go to let the line breathe. The fish runs and
// tires in turns; reeling while it runs strains the line, reeling while it
// tires drains its stamina. The line snaps at its limit and the fish is lost.
export const TENSION_START = 18;
export const TENSION_MAX = 100;
export const STAMINA_MAX = 100;

/** A fight for one fish, using the loadout's line, reel and power. */
export function createBattle(fish, stats, rng) {
  return {
    fish,
    rng,
    tension: TENSION_START,
    stamina: STAMINA_MAX,
    lineMax: stats.lineMax,
    reelSpeed: 7 + stats.reel * 0.9,
    power: fish.fightPower,
    phase: 'run',
    phaseLeft: 1.4,
    struggle: 1.35,
    outcome: null,
    ticks: 0,
    peakTension: TENSION_START,
  };
}

/** One fixed step. `reeling` is whether the player holds the reel. */
export function stepBattle(battle, dt, reeling) {
  if (battle.outcome) return battle.outcome;
  battle.ticks += 1;
  battle.phaseLeft -= dt;
  if (battle.phaseLeft <= 0) {
    if (battle.phase === 'run') {
      battle.phase = 'tire';
      battle.phaseLeft = 0.5 + battle.rng() * 0.7;
      battle.struggle = 0.45;
    } else {
      battle.phase = 'run';
      battle.phaseLeft = 0.9 + battle.rng() * 1.0;
      battle.struggle = 1.15 + battle.rng() * 0.5;
    }
  }
  const pull = (2.0 + battle.power * 0.11) * battle.struggle;
  if (reeling) {
    battle.tension += pull * dt;
    battle.stamina -= battle.reelSpeed * dt * (battle.struggle > 1 ? 0.55 : 1.3);
  } else {
    battle.tension -= 11 * dt;
    battle.stamina += 0.35 * dt;
  }
  battle.tension = Math.max(0, battle.tension);
  battle.stamina = Math.max(0, Math.min(STAMINA_MAX, battle.stamina));
  battle.peakTension = Math.max(battle.peakTension, battle.tension);
  if (battle.tension >= battle.lineMax) {
    battle.outcome = 'lost';
    battle.tension = battle.lineMax;
  } else if (battle.stamina <= 0) {
    battle.outcome = 'landed';
  }
  return battle.outcome;
}

/** A short word for how the line feels, for the HUD. */
export function battleHint(battle) {
  if (battle.outcome === 'landed') return 'LANDED';
  if (battle.outcome === 'lost') return 'SNAP';
  const share = battle.tension / battle.lineMax;
  if (share > 0.86) return 'SNAP RISK';
  if (share > 0.62) return 'STRAINING';
  if (battle.phase === 'tire' && share < 0.4) return 'REEL HARD';
  if (share < 0.2) return 'SLACK';
  return 'STEADY';
}

/** Stamina and tension as whole percents for the bars. */
export function battleBars(battle) {
  return {
    tension: Math.round((battle.tension / battle.lineMax) * 100),
    stamina: Math.round((battle.stamina / STAMINA_MAX) * 100),
    hint: battleHint(battle),
  };
}
