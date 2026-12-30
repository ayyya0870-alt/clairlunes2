// High-resolution hand-illustrated storybook character sprite loader & renderer
// Matches the exact Old Sacramento ink-illustration style of town-map.jpg & rondo-interior.jpg!

const SPRITE_PATHS = {
  'protagonist-down': './sprites/protagonist-down.png',
  'protagonist-up': './sprites/protagonist-up.png',
  'protagonist-left': './sprites/protagonist-left.png',
  'protagonist-right': './sprites/protagonist-right.png',
  'npc-martha': './sprites/npc-martha.png',
  'npc-records': './sprites/npc-records.png',
  'npc-arthur': './sprites/npc-arthur.png',
  'npc-sheriff': './sprites/npc-sheriff.png',
  'npc-master': './sprites/npc-master.png',
  'npc-cat': './sprites/npc-cat.png'
};

const spriteCache = new Map();

// Preload all transparent PNG character sprites immediately
Object.entries(SPRITE_PATHS).forEach(([key, src]) => {
  const img = new Image();
  const entry = { img, ready: false };
  img.onload = () => {
    entry.ready = true;
  };
  img.src = src;
  spriteCache.set(key, entry);
});

function drawIllustratedSprite(ctx, key, x, y, drawH, { flipX = false, bob = 0, tilt = 0, squash = 0, shadowRx = 14 } = {}) {
  const entry = spriteCache.get(key);
  ctx.save();
  ctx.translate(x, y);

  // Soft warm ground drop shadow under feet
  ctx.fillStyle = 'rgba(34, 24, 16, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, shadowRx, shadowRx * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!entry || !entry.ready) {
    ctx.restore();
    return;
  }

  const img = entry.img;
  const drawW = (img.naturalWidth / img.naturalHeight) * drawH;

  ctx.translate(0, -bob);
  if (tilt !== 0) ctx.rotate(tilt);

  const sx = (flipX ? -1 : 1) * (1 + squash * 0.045);
  const sy = 1 - squash * 0.04;
  ctx.scale(sx, sy);

  // Bottom-center anchor so character's feet rest precisely at (x, y)
  ctx.drawImage(img, -drawW / 2, -drawH + 3, drawW, drawH);
  ctx.restore();
}

/**
 * Draw Protagonist (4-direction illustrated sprite with lively storybook walk bounce & gentle sway!)
 */
export function drawProtagonist2D(ctx, x, y, dir = 'down', walkTimer = 0, moving = false, targetHeight = 48) {
  const key = `protagonist-${dir}`;
  const bob = moving ? Math.abs(Math.sin(walkTimer)) * 4.2 : Math.sin(performance.now() * 0.0036) * 0.8;
  const tilt = moving ? Math.sin(walkTimer) * 0.055 : 0;
  const squash = moving ? Math.cos(walkTimer * 2) * 0.5 : 0;

  drawIllustratedSprite(ctx, key, x, y, targetHeight, {
    flipX: false,
    bob,
    tilt,
    squash,
    shadowRx: targetHeight * 0.26
  });
}

/**
 * Draw NPC / Cat (illustrated storybook sprite with automatic facing flip & cozy walking hop!)
 */
export function drawNPC2D(ctx, npc, moving = false, targetHeight = 46) {
  const isCat = npc.species === 'cat' || npc.spriteKey === 'npc-cat';
  const key = npc.spriteKey || (isCat ? 'npc-cat' : 'npc-martha');
  const h = isCat ? targetHeight * 0.62 : targetHeight;

  const bob = moving
    ? Math.abs(Math.sin(npc.walkPhase)) * (isCat ? 3.8 : 3.2)
    : Math.sin(performance.now() * 0.003 + npc.x * 0.1) * 0.6;
  const tilt = moving ? Math.sin(npc.walkPhase) * 0.045 : 0;
  const flipX = npc.dir === 'left';

  drawIllustratedSprite(ctx, key, npc.x, npc.y, h, {
    flipX,
    bob,
    tilt,
    shadowRx: h * (isCat ? 0.38 : 0.25)
  });
}
