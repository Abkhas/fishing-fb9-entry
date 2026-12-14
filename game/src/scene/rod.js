// The rod in the corner: a tapered curve that bends harder as the line strains,
// a reel with a handle, and the line out to the float or the fish.

function rodPoint(base, control, tip, t) {
  const u = 1 - t;
  return {
    x: u * u * base.x + 2 * u * t * control.x + t * t * tip.x,
    y: u * u * base.y + 2 * u * t * control.y + t * t * tip.y,
  };
}

/**
 * Draw the rod and line. bend 0..1 curves the rod, tension 0..1 straightens the
 * line, target is where the line ends, cast 0..1 lifts the float off the water.
 */
export function drawRod(ctx, { bend = 0.3, tension = 0, target = { x: 520, y: 470 }, cast = 0, t = 0 }) {
  const base = { x: 1198, y: 706 };
  const control = { x: 1080 - bend * 190, y: 520 - bend * 30 };
  const tip = { x: 930 - bend * 250, y: 250 + bend * 80 };

  // line first, so the rod sits over it
  const sag = (1 - tension) * (70 + 40 * Math.sin(t * 0.7));
  const mid = { x: (tip.x + target.x) / 2, y: (tip.y + target.y) / 2 + sag };
  ctx.save();
  ctx.strokeStyle = `rgba(234, 247, 244, ${0.55 + tension * 0.4})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(mid.x, mid.y, target.x, target.y);
  ctx.stroke();

  // float
  if (cast < 0.6) {
    const bob = Math.sin(t * 2.2) * 3;
    ctx.fillStyle = '#ff5d6c';
    ctx.beginPath();
    ctx.arc(target.x, target.y + bob, 7, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#eaf7f4';
    ctx.beginPath();
    ctx.arc(target.x, target.y + bob, 7, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = 'rgba(234, 247, 244, 0.4)';
    ctx.beginPath();
    ctx.arc(target.x, target.y + bob + 10 + Math.sin(t * 2.6) * 2, 12, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // rod, as short tapered segments along the curve
  const segments = 22;
  for (let index = segments; index > 0; index -= 1) {
    const a = rodPoint(base, control, tip, (index - 1) / segments);
    const b = rodPoint(base, control, tip, index / segments);
    ctx.strokeStyle = index > 16 ? '#8a5a3b' : index > 8 ? '#a8703f' : '#c98f52';
    ctx.lineWidth = 3 + (index / segments) * 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  // grip wraps
  const grip = rodPoint(base, control, tip, 0.06);
  ctx.strokeStyle = '#3c2a20';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(base.x, base.y);
  ctx.lineTo(grip.x, grip.y);
  ctx.stroke();

  // reel
  const reelAt = rodPoint(base, control, tip, 0.22);
  ctx.save();
  ctx.translate(reelAt.x, reelAt.y);
  ctx.fillStyle = '#20303a';
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8b25e';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#20303a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(16, -6, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
