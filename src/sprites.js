import { PAL } from './palette.js';

/**
 * Cute 2D top-down storybook ink-outlined Protagonist:
 * Black long straight hair, blunt bangs (ぱっつん前髪), brown one-piece dress with white collar!
 */
export function drawProtagonist2D(ctx, x, y, dir = 'down', walkTimer = 0, moving = false) {
  ctx.save();
  ctx.translate(x, y);

  const bob = moving ? Math.abs(Math.sin(walkTimer)) * 3.2 : Math.sin(performance.now() * 0.004) * 0.8;
  const swing = moving ? Math.sin(walkTimer) * 4.5 : 0;

  // Soft ground shadow
  ctx.fillStyle = PAL.shadow;
  ctx.beginPath();
  ctx.ellipse(0, 3, 13, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);

  // Legs & little brown shoes
  const legL = dir === 'left' || dir === 'right' ? swing * 0.7 : swing * 0.55;
  const legR = -legL;
  ctx.fillStyle = '#4f301e';
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.6;

  // Left shoe
  ctx.beginPath();
  ctx.ellipse(-4.5 + (dir === 'left' || dir === 'right' ? legL : 0), 1 + (dir === 'up' || dir === 'down' ? legL * 0.45 : 0), 4, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Right shoe
  ctx.beginPath();
  ctx.ellipse(4.5 + (dir === 'left' || dir === 'right' ? legR : 0), 1 + (dir === 'up' || dir === 'down' ? legR * 0.45 : 0), 4, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Long black back hair (visible behind dress when facing down/side)
  if (dir !== 'up') {
    ctx.fillStyle = '#211d26';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-11.5, -34, 23, 25, 8) : ctx.rect(-11.5, -34, 23, 25);
    ctx.fill();
    ctx.stroke();
  }

  // Brown A-line One-Piece Dress
  ctx.fillStyle = '#875334';
  ctx.beginPath();
  ctx.moveTo(-8, -21);
  ctx.lineTo(8, -21);
  ctx.lineTo(12, -2);
  ctx.lineTo(-12, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dress waist belt & cream collar
  ctx.fillStyle = '#522e1a';
  ctx.fillRect(-9.2, -13, 18.4, 3);
  ctx.fillStyle = '#fff6e6';
  ctx.beginPath();
  ctx.ellipse(0, -20.5, 6.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Arms
  ctx.fillStyle = '#875334';
  ctx.beginPath();
  ctx.ellipse(-10, -14 + swing * 0.35, 3.2, 5.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(10, -14 - swing * 0.35, 3.2, 5.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute Chibi Head
  ctx.fillStyle = '#fde0c6';
  ctx.beginPath();
  ctx.arc(0, -31, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair & Face depending on direction
  ctx.fillStyle = '#211d26';
  if (dir === 'up') {
    // Full flowing long black hair from behind!
    ctx.beginPath();
    ctx.arc(0, -31.5, 12.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-12, -31, 24, 24, 6) : ctx.rect(-12, -31, 24, 24);
    ctx.fill();
    ctx.stroke();
    // Subtle hair shine
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -34, 7.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    // Hair crown
    ctx.beginPath();
    ctx.arc(0, -32.5, 12, Math.PI, 0);
    ctx.lineTo(12, -29);
    ctx.lineTo(-12, -29);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Signature Straight Blunt Bangs (ぱっつん前髪!)
    ctx.fillRect(-10, -36, 20, 6);
    ctx.beginPath();
    ctx.moveTo(-10, -30);
    ctx.lineTo(10, -30);
    ctx.stroke();

    // Side framing long locks
    ctx.fillRect(-12, -32, 3.8, 15);
    ctx.strokeRect(-12, -32, 3.8, 15);
    ctx.fillRect(8.2, -32, 3.8, 15);
    ctx.strokeRect(8.2, -32, 3.8, 15);

    // Eyes & rosy cheeks
    const faceOffX = dir === 'left' ? -3.2 : dir === 'right' ? 3.2 : 0;
    ctx.fillStyle = '#1f1615';
    ctx.beginPath();
    ctx.ellipse(-4 + faceOffX, -27.2, 1.7, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(4 + faceOffX, -27.2, 1.7, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye glints
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4.8 + faceOffX, -28.6, 1.2, 1.2);
    ctx.fillRect(3.2 + faceOffX, -28.6, 1.2, 1.2);

    // Cheeks
    ctx.fillStyle = 'rgba(242, 150, 140, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-6.5 + faceOffX, -24.8, 2.2, 1.3, 0, 0, Math.PI * 2);
    ctx.ellipse(6.5 + faceOffX, -24.8, 2.2, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Cute 2D top-down storybook NPC / Cat / Shiba Dog sprite!
 */
export function drawNPC2D(ctx, npc, moving = false) {
  ctx.save();
  ctx.translate(npc.x, npc.y);

  const bob = moving ? Math.abs(Math.sin(npc.walkPhase)) * 2.5 : Math.sin(performance.now() * 0.003 + npc.x) * 0.6;

  // Soft shadow
  ctx.fillStyle = PAL.shadow;
  ctx.beginPath();
  ctx.ellipse(0, 3, npc.species ? 11 : 12, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.6;

  if (npc.species === 'cat' || npc.species === 'dog') {
    const isDog = npc.species === 'dog';
    const flip = npc.dir === 'left' ? -1 : 1;
    ctx.scale(flip, 1);

    // Body
    ctx.fillStyle = isDog ? '#d69952' : '#d98a42';
    ctx.beginPath();
    ctx.ellipse(0, -7, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly cream
    ctx.fillStyle = '#f7ebd2';
    ctx.beginPath();
    ctx.ellipse(2, -5.5, 5.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wagging tail
    const wag = Math.sin(performance.now() * 0.01) * 0.35;
    ctx.save();
    ctx.translate(-9, -9);
    ctx.rotate(-0.6 + wag);
    ctx.fillStyle = isDog ? '#d69952' : '#d98a42';
    ctx.beginPath();
    ctx.ellipse(0, -4, 2.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Head
    ctx.fillStyle = isDog ? '#d69952' : '#d98a42';
    ctx.beginPath();
    ctx.arc(7, -14, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ears
    ctx.beginPath();
    ctx.moveTo(3, -19);
    ctx.lineTo(5, -25);
    ctx.lineTo(8, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, -19);
    ctx.lineTo(12, -24);
    ctx.lineTo(13, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Snout & eye
    ctx.fillStyle = '#f7ebd2';
    ctx.beginPath();
    ctx.arc(10.5, -12.5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f1615';
    ctx.beginPath();
    ctx.arc(9.2, -15, 1.3, 0, Math.PI * 2);
    ctx.arc(12.2, -13, 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // Human Victorian / Old Sacramento NPC
  const swing = moving ? Math.sin(npc.walkPhase) * 3.5 : 0;

  // Shoes
  ctx.fillStyle = '#3d2a1e';
  ctx.beginPath();
  ctx.ellipse(-4, 1 + swing * 0.4, 3.6, 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(4, 1 - swing * 0.4, 3.6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Outfit body
  ctx.fillStyle = npc.dress || '#6b7d8c';
  ctx.beginPath();
  ctx.moveTo(-8, -20);
  ctx.lineTo(8, -20);
  ctx.lineTo(10.5, -2);
  ctx.lineTo(-10.5, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White shirt collar / apron accent
  ctx.fillStyle = '#f5ebd8';
  ctx.fillRect(-3.5, -20, 7, 6);

  // Head
  ctx.fillStyle = '#fad6b8';
  ctx.beginPath();
  ctx.arc(0, -29.5, 10.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair
  ctx.fillStyle = npc.hair || '#4a3525';
  ctx.beginPath();
  ctx.arc(0, -31.5, 10.6, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.stroke();

  // Optional Victorian Hat / Sheriff Hat!
  if (npc.hat) {
    ctx.fillStyle = npc.hat;
    ctx.beginPath();
    ctx.ellipse(0, -37, 13.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-7.5, -45, 15, 8.5, 3) : ctx.rect(-7.5, -45, 15, 8.5);
    ctx.fill();
    ctx.stroke();
  }

  // Eyes (if not facing straight up)
  if (npc.dir !== 'up') {
    const ox = npc.dir === 'left' ? -2.8 : npc.dir === 'right' ? 2.8 : 0;
    ctx.fillStyle = '#1f1615';
    ctx.beginPath();
    ctx.arc(-3.5 + ox, -27.5, 1.5, 0, Math.PI * 2);
    ctx.arc(3.5 + ox, -27.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draw Old Sacramento parked horse-drawn wagons, stagecoach, and tied horses!
 */
export function drawParkedProp(ctx, p, now) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.facing || 1, 1);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.8;

  const nod = Math.sin(now * 0.002 + p.x) * 1.4;

  const drawHorse = (hx, hy, col = '#7c5338') => {
    ctx.fillStyle = PAL.shadow;
    ctx.beginPath();
    ctx.ellipse(hx, hy + 8, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = col;
    [[-12, -2], [-6, -2], [8, -2], [14, -2]].forEach(([lx, ly]) => {
      ctx.fillRect(hx + lx, hy + ly, 4, 11);
      ctx.strokeRect(hx + lx, hy + ly, 4, 11);
    });
    // Body
    ctx.beginPath();
    ctx.ellipse(hx, hy - 7, 19, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Tail
    ctx.fillStyle = '#3b291d';
    ctx.beginPath();
    ctx.ellipse(hx - 20, hy - 4, 3.5, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Neck & Head
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(hx + 16, hy - 17 + nod * 0.5, 7, 11, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(hx + 22, hy - 22 + nod, 8.5, 5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  const drawWheel = (wx, wy, wr = 11) => {
    ctx.fillStyle = '#704b2d';
    ctx.beginPath();
    ctx.arc(wx, wy, wr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b2aaa0';
    ctx.beginPath();
    ctx.arc(wx, wy, wr - 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let a = 0; a < 4; a++) {
      const ang = (a / 4) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(wx + Math.cos(ang) * (wr - 2), wy + Math.sin(ang) * (wr - 2));
      ctx.lineTo(wx - Math.cos(ang) * (wr - 2), wy - Math.sin(ang) * (wr - 2));
      ctx.stroke();
    }
  };

  if (p.kind === 'tied-horse') {
    drawHorse(0, 0, p.col || '#7c5338');
  } else if (p.kind === 'stagecoach') {
    // Classic red Old Sacramento stagecoach!
    ctx.fillStyle = PAL.shadow;
    ctx.beginPath();
    ctx.ellipse(0, 10, 48, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9e4738';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-36, -34, 72, 36, 8) : ctx.rect(-36, -34, 72, 36);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5c3c24';
    ctx.fillRect(-38, -38, 76, 7);
    ctx.strokeRect(-38, -38, 76, 7);
    // Windows
    ctx.fillStyle = '#6d8799';
    ctx.fillRect(-26, -26, 18, 14);
    ctx.strokeRect(-26, -26, 18, 14);
    ctx.fillRect(8, -26, 18, 14);
    ctx.strokeRect(8, -26, 18, 14);
    drawWheel(-24, 4, 13);
    drawWheel(24, 4, 13);
  } else if (p.kind === 'covered-wagon') {
    drawHorse(44, 0, '#7a5236');
    ctx.fillStyle = '#875f3c';
    ctx.fillRect(-44, -14, 58, 16);
    ctx.strokeRect(-44, -14, 58, 16);
    // Canvas cover
    ctx.fillStyle = '#e8dec9';
    ctx.beginPath();
    ctx.arc(-15, -14, 29, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawWheel(-32, 4, 12);
    drawWheel(4, 4, 12);
  } else if (p.kind === 'cart-horse' || p.kind === 'white-wagon') {
    drawHorse(42, 0, p.kind === 'white-wagon' ? '#e6dfd3' : '#7a5236');
    ctx.fillStyle = '#8c6642';
    ctx.fillRect(-40, -16, 54, 18);
    ctx.strokeRect(-40, -16, 54, 18);
    drawWheel(-28, 4, 11);
    drawWheel(4, 4, 11);
  }

  ctx.restore();
}
