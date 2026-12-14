// One fish drawn from its species: a body shape per family, the family's two
// colours, fins, an eye, and the pattern that makes a species readable.
import { FISH_COLORS } from '../config.js';

const SHAPES = {
  parrot: { rx: 40, ry: 22 },
  snapper: { rx: 42, ry: 23 },
  grouper: { rx: 44, ry: 26 },
  wrasse: { rx: 38, ry: 16 },
  puffer: { rx: 32, ry: 29 },
  lion: { rx: 36, ry: 22 },
  eel: { rx: 56, ry: 10 },
  ray: { rx: 48, ry: 15 },
  shark: { rx: 54, ry: 18 },
  tuna: { rx: 47, ry: 20 },
  marlin: { rx: 52, ry: 13 },
  angler: { rx: 34, ry: 27 },
};

function drawTail(ctx, family, rx) {
  ctx.beginPath();
  if (family === 'eel') {
    ctx.ellipse(-rx - 6, 0, 10, 5, 0.2, 0, Math.PI * 2);
  } else if (family === 'ray') {
    ctx.moveTo(-rx + 4, 0);
    ctx.lineTo(-rx - 18, -5);
    ctx.lineTo(-rx - 18, 5);
    ctx.closePath();
  } else if (family === 'marlin' || family === 'tuna' || family === 'shark') {
    ctx.moveTo(-rx + 4, 0);
    ctx.lineTo(-rx - 22, -16);
    ctx.lineTo(-rx - 14, 0);
    ctx.lineTo(-rx - 22, 16);
    ctx.closePath();
  } else {
    ctx.moveTo(-rx + 6, 0);
    ctx.lineTo(-rx - 16, -13);
    ctx.lineTo(-rx - 10, 0);
    ctx.lineTo(-rx - 16, 13);
    ctx.closePath();
  }
  ctx.fill();
}

function drawFins(ctx, family, rx, ry) {
  ctx.beginPath();
  if (family === 'lion') {
    for (let index = 0; index < 7; index += 1) {
      const angle = -1.2 + index * 0.4;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * rx * 1.3, Math.sin(angle) * ry * 1.7);
      ctx.lineTo(Math.cos(angle + 0.12) * rx * 1.1, Math.sin(angle + 0.12) * ry * 1.4);
    }
  } else if (family === 'ray') {
    ctx.moveTo(0, -ry);
    ctx.quadraticCurveTo(rx * 0.2, -ry * 3.2, rx * 0.9, -ry * 0.4);
    ctx.quadraticCurveTo(rx * 0.2, -ry * 0.6, 0, ry * 0.4);
    ctx.moveTo(0, ry);
    ctx.quadraticCurveTo(rx * 0.2, ry * 3.2, rx * 0.9, ry * 0.4);
    ctx.quadraticCurveTo(rx * 0.2, ry * 0.6, 0, -ry * 0.4);
  } else if (family === 'marlin') {
    ctx.moveTo(-rx * 0.2, -ry);
    ctx.quadraticCurveTo(rx * 0.2, -ry * 3.4, rx * 0.65, -ry * 0.8);
    ctx.closePath();
  } else if (family === 'shark') {
    ctx.moveTo(-rx * 0.1, -ry);
    ctx.lineTo(rx * 0.15, -ry * 2.6);
    ctx.lineTo(rx * 0.3, -ry * 0.8);
    ctx.closePath();
  } else {
    ctx.moveTo(-rx * 0.2, -ry + 2);
    ctx.quadraticCurveTo(rx * 0.15, -ry * 2, rx * 0.55, -ry * 0.7);
    ctx.quadraticCurveTo(rx * 0.1, -ry * 0.7, -rx * 0.2, -ry + 2);
    ctx.moveTo(-rx * 0.1, ry - 2);
    ctx.quadraticCurveTo(rx * 0.2, ry * 1.7, rx * 0.5, ry * 0.6);
    ctx.quadraticCurveTo(rx * 0.1, ry * 0.7, -rx * 0.1, ry - 2);
  }
  ctx.fill();
  // pectoral fin
  ctx.beginPath();
  ctx.ellipse(rx * 0.08, ry * 0.42, rx * 0.22, ry * 0.18, 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawPattern(ctx, family, rx, ry, c2) {
  ctx.save();
  ctx.strokeStyle = c2;
  ctx.fillStyle = c2;
  if (family === 'lion' || family === 'eel') {
    ctx.globalAlpha = 0.55;
    for (let x = -rx * 0.6; x <= rx * 0.6; x += rx * 0.26) {
      ctx.beginPath();
      ctx.moveTo(x, -ry * 0.8);
      ctx.lineTo(x + rx * 0.06, ry * 0.8);
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  } else if (family === 'snapper' || family === 'grouper' || family === 'ray') {
    ctx.globalAlpha = 0.5;
    for (let index = 0; index < 9; index += 1) {
      const angle = index * 2.4;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * rx * 0.5, Math.sin(angle) * ry * 0.45, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (family === 'parrot' || family === 'wrasse') {
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.5, -ry * 0.1);
    ctx.quadraticCurveTo(0, ry * 0.25, rx * 0.5, -ry * 0.1);
    ctx.stroke();
  } else if (family === 'tuna' || family === 'marlin') {
    ctx.globalAlpha = 0.45;
    for (let index = 0; index < 5; index += 1) {
      ctx.beginPath();
      ctx.moveTo(-rx * 0.4 + index * rx * 0.2, -ry * 0.7);
      ctx.lineTo(-rx * 0.32 + index * rx * 0.2, ry * 0.7);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  } else if (family === 'puffer') {
    ctx.globalAlpha = 0.5;
    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * rx * 0.55, Math.sin(angle) * ry * 0.55, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (family === 'shark') {
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 2;
    for (let index = 0; index < 3; index += 1) {
      ctx.beginPath();
      ctx.arc(rx * 0.35 + index * 4, 0, ry * 0.5, -0.5, 0.5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Draw `species` at (x, y). facing -1 flips it, scale multiplies its ~100px size,
 * angle tips it, alpha fades it.
 */
export function drawFish(ctx, species, x, y, scale = 1, { facing = 1, alpha = 1, angle = 0 } = {}) {
  const family = species.family;
  const shape = SHAPES[family] ?? SHAPES.parrot;
  const [c1, c2] = FISH_COLORS[family] ?? ['#ff8a5c', '#ffd166'];
  const { rx, ry } = shape;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(facing * scale, scale);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = c1;
  drawTail(ctx, family, rx);
  drawFins(ctx, family, rx, ry);
  // body
  const body = ctx.createLinearGradient(0, -ry, 0, ry);
  body.addColorStop(0, c1);
  body.addColorStop(1, c2);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  drawPattern(ctx, family, rx, ry, c2);
  // bill for a marlin, lure for an angler
  if (family === 'marlin') {
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.moveTo(rx - 2, -3);
    ctx.lineTo(rx + 26, 0);
    ctx.lineTo(rx - 2, 3);
    ctx.closePath();
    ctx.fill();
  }
  if (family === 'angler') {
    const glow = ctx.createRadialGradient(rx * 0.3, -ry * 1.3, 1, rx * 0.3, -ry * 1.3, 10);
    glow.addColorStop(0, '#fff8b8');
    glow.addColorStop(1, 'rgba(255, 248, 184, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(rx * 0.3, -ry * 1.3, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c2;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rx * 0.2, -ry);
    ctx.quadraticCurveTo(rx * 0.4, -ry * 1.6, rx * 0.3, -ry * 1.3);
    ctx.stroke();
  }
  // eye
  ctx.fillStyle = '#04202e';
  ctx.beginPath();
  ctx.arc(rx * 0.62, -ry * 0.18, Math.max(1.6, ry * 0.09), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eaf7f4';
  ctx.beginPath();
  ctx.arc(rx * 0.64, -ry * 0.22, Math.max(0.7, ry * 0.035), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
