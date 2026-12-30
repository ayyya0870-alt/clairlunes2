import { PAL } from './palette.js';

/**
 * Refined storybook ink-outlined Protagonist sprite (scaled to blend naturally into
 * both the 2000x1126 illustrated Old Sacramento map & the 810x1185 Kissa Rondo interior!):
 * Black long straight hair, blunt bangs (ぱっつん前髪), brown one-piece dress with white collar!
 */
export function drawProtagonist2D(ctx, x, y, dir = 'down', walkTimer = 0, moving = false, scale = 0.85) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = moving ? Math.abs(Math.sin(walkTimer)) * 3.0 : Math.sin(performance.now() * 0.004) * 0.7;
  const swing = moving ? Math.sin(walkTimer) * 4.2 : 0;

  // Soft painterly ground shadow
  ctx.fillStyle = 'rgba(32, 22, 14, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 12.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.65;

  // Little brown leather shoes
  const legL = dir === 'left' || dir === 'right' ? swing * 0.7 : swing * 0.55;
  const legR = -legL;
  ctx.fillStyle = '#472a19';
  ctx.beginPath();
  ctx.ellipse(
    -4.2 + (dir === 'left' || dir === 'right' ? legL : 0),
    1 + (dir === 'up' || dir === 'down' ? legL * 0.45 : 0),
    3.8,
    2.6,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(
    4.2 + (dir === 'left' || dir === 'right' ? legR : 0),
    1 + (dir === 'up' || dir === 'down' ? legR * 0.45 : 0),
    3.8,
    2.6,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.stroke();

  // Flowing long black back hair
  if (dir !== 'up') {
    ctx.fillStyle = '#201c24';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-11, -33, 22, 24, 7);
    else ctx.rect(-11, -33, 22, 24);
    ctx.fill();
    ctx.stroke();
  }

  // Brown A-line One-Piece Dress with subtle fold shading
  const dressGrad = ctx.createLinearGradient(-10, -21, 10, -2);
  dressGrad.addColorStop(0, '#945d3c');
  dressGrad.addColorStop(0.55, '#824f31');
  dressGrad.addColorStop(1, '#6b3e24');
  ctx.fillStyle = dressGrad;
  ctx.beginPath();
  ctx.moveTo(-7.5, -21);
  ctx.lineTo(7.5, -21);
  ctx.lineTo(11.5, -2);
  ctx.lineTo(-11.5, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Waist belt & cream Peter Pan collar
  ctx.fillStyle = '#4f2c18';
  ctx.fillRect(-8.8, -13, 17.6, 2.8);
  ctx.fillStyle = '#fbf2e0';
  ctx.beginPath();
  ctx.ellipse(0, -20.2, 6.2, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Arms
  ctx.fillStyle = '#824f31';
  ctx.beginPath();
  ctx.ellipse(-9.5, -14 + swing * 0.35, 3, 5.2, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(9.5, -14 - swing * 0.35, 3, 5.2, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute Chibi Head
  ctx.fillStyle = '#fae0c6';
  ctx.beginPath();
  ctx.arc(0, -30.5, 11.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair & Face
  ctx.fillStyle = '#201c24';
  if (dir === 'up') {
    ctx.beginPath();
    ctx.arc(0, -31, 11.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-11.6, -30.5, 23.2, 23.5, 6);
    else ctx.rect(-11.6, -30.5, 23.2, 23.5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -33.5, 7, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, -32, 11.8, Math.PI, 0);
    ctx.lineTo(11.8, -28.5);
    ctx.lineTo(-11.8, -28.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Signature Straight Blunt Bangs (ぱっつん前髪!)
    ctx.fillRect(-9.8, -35.5, 19.6, 5.8);
    ctx.beginPath();
    ctx.moveTo(-9.8, -29.7);
    ctx.lineTo(9.8, -29.7);
    ctx.stroke();

    // Side framing long locks
    ctx.fillRect(-11.8, -31.5, 3.6, 14.5);
    ctx.strokeRect(-11.8, -31.5, 3.6, 14.5);
    ctx.fillRect(8.2, -31.5, 3.6, 14.5);
    ctx.strokeRect(8.2, -31.5, 3.6, 14.5);

    const faceOffX = dir === 'left' ? -3.0 : dir === 'right' ? 3.0 : 0;
    ctx.fillStyle = '#1f1615';
    ctx.beginPath();
    ctx.ellipse(-3.8 + faceOffX, -26.8, 1.6, 2.1, 0, 0, Math.PI * 2);
    ctx.ellipse(3.8 + faceOffX, -26.8, 1.6, 2.1, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4.6 + faceOffX, -28.1, 1.1, 1.1);
    ctx.fillRect(3.0 + faceOffX, -28.1, 1.1, 1.1);

    ctx.fillStyle = 'rgba(242, 148, 138, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-6.2 + faceOffX, -24.5, 2.1, 1.2, 0, 0, Math.PI * 2);
    ctx.ellipse(6.2 + faceOffX, -24.5, 2.1, 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawNPC2D(ctx, npc, moving = false, scale = 0.82) {
  ctx.save();
  ctx.translate(npc.x, npc.y);
  ctx.scale(scale, scale);

  const bob = moving
    ? Math.abs(Math.sin(npc.walkPhase)) * 2.4
    : Math.sin(performance.now() * 0.003 + npc.x) * 0.5;

  ctx.fillStyle = 'rgba(32, 22, 14, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 3, npc.species ? 10.5 : 11.5, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.6;

  if (npc.species === 'cat') {
    const flip = npc.dir === 'left' ? -1 : 1;
    ctx.scale(flip, 1);

    ctx.fillStyle = '#d98a42';
    ctx.beginPath();
    ctx.ellipse(0, -7, 10, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f7ebd2';
    ctx.beginPath();
    ctx.ellipse(2, -5.5, 5.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    const wag = Math.sin(performance.now() * 0.008) * 0.35;
    ctx.save();
    ctx.translate(-9, -9);
    ctx.rotate(-0.6 + wag);
    ctx.fillStyle = '#d98a42';
    ctx.beginPath();
    ctx.ellipse(0, -4, 2.4, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#d98a42';
    ctx.beginPath();
    ctx.arc(7, -14, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(3, -19);
    ctx.lineTo(5, -24.5);
    ctx.lineTo(8, -19.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, -19);
    ctx.lineTo(12, -23.5);
    ctx.lineTo(13, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1f1615';
    ctx.beginPath();
    ctx.arc(9.2, -14.8, 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  const swing = moving ? Math.sin(npc.walkPhase) * 3.4 : 0;
  ctx.fillStyle = '#3d2a1e';
  ctx.beginPath();
  ctx.ellipse(-3.8, 1 + swing * 0.4, 3.4, 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(3.8, 1 - swing * 0.4, 3.4, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = npc.dress || '#6b7d8c';
  ctx.beginPath();
  ctx.moveTo(-7.8, -20);
  ctx.lineTo(7.8, -20);
  ctx.lineTo(10.2, -2);
  ctx.lineTo(-10.2, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f5ebd8';
  ctx.fillRect(-3.2, -20, 6.4, 5.5);

  ctx.fillStyle = '#fad6b8';
  ctx.beginPath();
  ctx.arc(0, -29.2, 9.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = npc.hair || '#4a3525';
  ctx.beginPath();
  ctx.arc(0, -31.2, 10.2, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.stroke();

  if (npc.hat) {
    ctx.fillStyle = npc.hat;
    ctx.beginPath();
    ctx.ellipse(0, -36.5, 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-7.2, -44.5, 14.4, 8.2, 3);
    else ctx.rect(-7.2, -44.5, 14.4, 8.2);
    ctx.fill();
    ctx.stroke();
  }

  if (npc.dir !== 'up') {
    const ox = npc.dir === 'left' ? -2.6 : npc.dir === 'right' ? 2.6 : 0;
    ctx.fillStyle = '#1f1615';
    ctx.beginPath();
    ctx.arc(-3.4 + ox, -27.2, 1.4, 0, Math.PI * 2);
    ctx.arc(3.4 + ox, -27.2, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
