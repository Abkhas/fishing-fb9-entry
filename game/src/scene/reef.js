// The bright drawn reef: water, sun rays, a giant fish drifting far off, a
// school, sand, kelp, corals and rising bubbles. Everything is shapes, seeded
// once so a reef looks the same each run.
import { WIDTH, HEIGHT } from '../config.js';
import { mulberry32, between, intBetween, pick } from '../random.js';

const CORAL_KINDS = ['branch', 'fan', 'tube', 'brain'];

/** Pre-roll a reef's layout from a seed. */
export function createReef(seed) {
  const rng = mulberry32(seed);
  const corals = Array.from({ length: 18 }, () => ({
    x: between(rng, -30, WIDTH + 30),
    y: between(rng, HEIGHT - 150, HEIGHT - 20),
    size: between(rng, 26, 96),
    kind: pick(rng, CORAL_KINDS),
    color: intBetween(rng, 0, 2),
    lean: between(rng, -0.4, 0.4),
  }));
  const kelp = Array.from({ length: 9 }, () => ({
    x: between(rng, 0, WIDTH),
    y: between(rng, HEIGHT - 170, HEIGHT - 40),
    height: between(rng, 90, 260),
    width: between(rng, 4, 9),
    phase: between(rng, 0, Math.PI * 2),
  }));
  const bubbles = Array.from({ length: 26 }, () => ({
    x: between(rng, 0, WIDTH),
    y: between(rng, 0, HEIGHT),
    r: between(rng, 1.5, 5),
    speed: between(rng, 8, 26),
    wobble: between(rng, 0, Math.PI * 2),
  }));
  const rays = Array.from({ length: 6 }, (_, index) => ({
    x: WIDTH * 0.16 + index * 150 + between(rng, -30, 30),
    width: between(rng, 40, 110),
    lean: between(rng, -0.25, 0.25),
    alpha: between(rng, 0.03, 0.08),
  }));
  const school = Array.from({ length: 14 }, () => ({
    x: between(rng, 120, 560),
    y: between(rng, 110, 330),
    size: between(rng, 5, 11),
    phase: between(rng, 0, Math.PI * 2),
    speed: between(rng, 0.4, 0.9),
  }));
  const giant = { x: WIDTH * 0.68, y: HEIGHT * 0.27, scale: between(rng, 1.75, 2.1), phase: between(rng, 0, 6) };
  return { corals, kelp, bubbles, rays, school, giant };
}

function drawWater(ctx, palette) {
  const water = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  water.addColorStop(0, palette.water);
  water.addColorStop(0.42, palette.water);
  water.addColorStop(1, palette.deep);
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const sun = ctx.createRadialGradient(WIDTH * 0.3, -60, 20, WIDTH * 0.3, -60, 620);
  sun.addColorStop(0, palette.sun);
  sun.addColorStop(0.35, `${palette.sky}66`);
  sun.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Dusk: a warm band rising from the sand while the top stays bright.
  const dusk = ctx.createLinearGradient(0, HEIGHT * 0.4, 0, HEIGHT);
  dusk.addColorStop(0, 'rgba(255, 150, 96, 0)');
  dusk.addColorStop(0.65, 'rgba(255, 128, 100, 0.10)');
  dusk.addColorStop(1, 'rgba(255, 92, 120, 0.18)');
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function drawRays(ctx, rays, t) {
  for (const ray of rays) {
    const sway = Math.sin(t * 0.18 + ray.x) * 14;
    ctx.save();
    ctx.globalAlpha = ray.alpha;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(ray.x + sway, -20);
    ctx.lineTo(ray.x + ray.width + sway, -20);
    ctx.lineTo(ray.x + ray.width * 2.6 + ray.lean * 200 + sway, HEIGHT);
    ctx.lineTo(ray.x + ray.width * 1.2 + ray.lean * 200 + sway, HEIGHT);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawGiantFish(ctx, giant, t) {
  const x = giant.x + Math.sin(t * 0.05 + giant.phase) * 34;
  const y = giant.y + Math.cos(t * 0.07 + giant.phase) * 10;
  ctx.save();
  ctx.translate(x, y);
  // A slow leap: the giant tilts up and settles, like it is rising off the reef.
  ctx.rotate(Math.sin(t * 0.28 + giant.phase) * 0.14 - 0.08);
  ctx.scale(giant.scale, giant.scale);
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#03222f';
  // body
  ctx.beginPath();
  ctx.ellipse(0, 0, 150, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  // tail
  ctx.beginPath();
  ctx.moveTo(140, 0);
  ctx.lineTo(215, -46);
  ctx.lineTo(196, 0);
  ctx.lineTo(215, 44);
  ctx.closePath();
  ctx.fill();
  // dorsal and pectoral fins
  ctx.beginPath();
  ctx.moveTo(-40, -44);
  ctx.quadraticCurveTo(10, -86, 70, -46);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-30, 26);
  ctx.quadraticCurveTo(20, 70, 64, 30);
  ctx.closePath();
  ctx.fill();
  // eye
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#eaf7f4';
  ctx.beginPath();
  ctx.arc(-104, -10, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSchool(ctx, school, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(3, 34, 47, 0.28)';
  for (const fish of school) {
    const x = fish.x + Math.sin(t * fish.speed + fish.phase) * 22;
    const y = fish.y + Math.cos(t * fish.speed * 0.7 + fish.phase) * 9;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(fish.size / 10, fish.size / 10);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(14, -4);
    ctx.lineTo(14, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawSand(ctx, palette) {
  ctx.save();
  ctx.fillStyle = palette.sand;
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT - 120);
  ctx.bezierCurveTo(WIDTH * 0.22, HEIGHT - 162, WIDTH * 0.4, HEIGHT - 96, WIDTH * 0.62, HEIGHT - 128);
  ctx.bezierCurveTo(WIDTH * 0.82, HEIGHT - 156, WIDTH * 0.92, HEIGHT - 104, WIDTH, HEIGHT - 132);
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.lineTo(0, HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = palette.deep;
  ctx.beginPath();
  ctx.moveTo(0, HEIGHT - 96);
  ctx.bezierCurveTo(WIDTH * 0.3, HEIGHT - 130, WIDTH * 0.55, HEIGHT - 70, WIDTH, HEIGHT - 108);
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.lineTo(0, HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawKelp(ctx, kelp, t) {
  for (const strand of kelp) {
    ctx.save();
    ctx.strokeStyle = 'rgba(58, 132, 96, 0.55)';
    ctx.lineWidth = strand.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(strand.x, strand.y);
    for (let step = 1; step <= 5; step += 1) {
      const sway = Math.sin(t * 0.6 + strand.phase + step * 0.7) * 12;
      ctx.lineTo(strand.x + sway, strand.y - (strand.height * step) / 5);
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawCoral(ctx, coral, palette) {
  const color = palette.coral[coral.color % palette.coral.length];
  ctx.save();
  ctx.translate(coral.x, coral.y);
  ctx.rotate(coral.lean);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  if (coral.kind === 'branch') {
    ctx.lineWidth = Math.max(3, coral.size * 0.09);
    ctx.lineCap = 'round';
    const branches = 4;
    for (let index = 0; index < branches; index += 1) {
      const angle = -Math.PI / 2 + (index - (branches - 1) / 2) * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(Math.cos(angle) * coral.size * 0.4, -coral.size * 0.5, Math.cos(angle) * coral.size * 0.85, Math.sin(angle) * coral.size);
      ctx.stroke();
    }
  } else if (coral.kind === 'fan') {
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 2;
    for (let index = 0; index < 9; index += 1) {
      const angle = -Math.PI / 2 + (index - 4) * 0.18;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(Math.cos(angle) * coral.size * 0.4, Math.sin(angle) * coral.size * 0.5, Math.cos(angle) * coral.size * 0.9, Math.sin(angle) * coral.size);
      ctx.stroke();
    }
  } else if (coral.kind === 'tube') {
    for (let index = 0; index < 3; index += 1) {
      const x = (index - 1) * coral.size * 0.24;
      ctx.beginPath();
      ctx.roundRect(x - coral.size * 0.09, -coral.size * (0.55 + index * 0.18), coral.size * 0.18, coral.size * (0.55 + index * 0.18), 6);
      ctx.fill();
    }
  } else {
    ctx.beginPath();
    ctx.ellipse(0, -coral.size * 0.18, coral.size * 0.5, coral.size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = palette.deep;
    ctx.lineWidth = 1.5;
    for (let index = -2; index <= 2; index += 1) {
      ctx.beginPath();
      ctx.arc(0, -coral.size * 0.18, coral.size * (0.16 + Math.abs(index) * 0.08), 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBubbles(ctx, bubbles, t) {
  ctx.save();
  for (const bubble of bubbles) {
    const y = ((bubble.y - t * bubble.speed) % HEIGHT + HEIGHT) % HEIGHT;
    const x = bubble.x + Math.sin(t * 0.8 + bubble.wobble) * 8;
    ctx.strokeStyle = 'rgba(234, 247, 244, 0.34)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, y, bubble.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw the reef for a spot. `t` is seconds, `dim` darkens it behind a panel.
 */
export function drawReef(ctx, reef, { spot, t = 0, dim = 0 }) {
  const palette = spot.palette;
  drawWater(ctx, palette);
  drawRays(ctx, reef.rays, t);
  drawGiantFish(ctx, reef.giant, t);
  drawSchool(ctx, reef.school, t);
  drawSand(ctx, palette);
  drawKelp(ctx, reef.kelp, t);
  for (const coral of reef.corals) drawCoral(ctx, coral, palette);
  drawBubbles(ctx, reef.bubbles, t);
  if (dim > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(3, 18, 26, ${Math.min(0.82, dim)})`;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.restore();
  }
}
