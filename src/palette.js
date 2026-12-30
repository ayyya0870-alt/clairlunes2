// Warm muted Old Sacramento storybook ink-illustration palette
// Sampled directly from the user's ideal Clairlune illustration!
export const PAL = {
  ink: '#2d2119',
  inkSoft: '#4a382b',
  shadow: 'rgba(38, 28, 18, 0.22)',

  // Terrain
  grassBase: '#8ba665',
  grassLight: '#9cb574',
  grassDark: '#789454',
  dirtBase: '#d4be96',
  dirtEdge: '#bfa77e',
  cobbleBase: '#b2aaa0',
  cobbleLight: '#c4bdb3',
  cobbleDark: '#999086',
  cobbleLine: '#7a7168',
  boardwalk: '#9e7a56',
  boardwalkLight: '#b38d66',
  boardwalkDark: '#7c5d3e',

  // Water
  riverDeep: '#5b8fb2',
  riverMid: '#6ea2c4',
  riverFoam: '#d9ecf4',

  // Architecture
  brickRed: '#b56e58',
  brickDark: '#8c4e3d',
  brickRondo: '#8d7b68',
  woodWarm: '#a67b52',
  woodDark: '#694a32',
  woodWeathered: '#755c47',
  creamWall: '#dfd2b8',
  creamLight: '#ece3cf',
  roofSlate: '#4f5a64',
  roofTerracotta: '#b8634a',
  roofBrown: '#7d5a3e',
  roofWoodDark: '#594230',

  // Foliage
  leafDark: '#4f7a44',
  leafMid: '#6d9b56',
  leafHi: '#8eb86e',

  // Lights
  windowDay: '#6d8799',
  windowNight: '#ffd678',
  windowGlow: 'rgba(255, 206, 102, 0.42)',
  lampGlow: 'rgba(255, 214, 120, 0.55)'
};

export function hash2(x, y, seed = 1) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function inkRect(ctx, x, y, w, h, fill, lw = 2) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }
  if (lw > 0) {
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = lw;
    ctx.strokeRect(x, y, w, h);
  }
}

export function inkRoundRect(ctx, x, y, w, h, r, fill, lw = 2) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (lw > 0) {
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function drawDropShadow(ctx, x, y, w, h, rx = 8) {
  ctx.fillStyle = PAL.shadow;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, rx);
  else ctx.rect(x, y, w, h);
  ctx.fill();
}

export function drawStripedAwning(ctx, x, y, w, h, colA, colB = '#efe8d8', stripes = 8) {
  const sw = w / stripes;
  ctx.save();
  // Soft shadow under awning
  ctx.fillStyle = 'rgba(32, 22, 14, 0.25)';
  ctx.fillRect(x + 2, y + h, w - 4, 7);

  for (let i = 0; i < stripes; i++) {
    const sx = x + i * sw;
    ctx.fillStyle = i % 2 === 0 ? colA : colB;
    ctx.fillRect(sx, y, sw + 0.5, h);
    // Scalloped hem at bottom
    ctx.beginPath();
    ctx.arc(sx + sw / 2, y + h, sw / 2, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // Top & side border
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

export function drawSignboard(ctx, x, y, w, h, text, bg = '#573c26', fg = '#f7ebd2', fontSize = 13) {
  inkRect(ctx, x, y, w, h, bg, 2);
  ctx.strokeStyle = 'rgba(245, 232, 200, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  ctx.fillStyle = fg;
  ctx.font = `800 ${fontSize}px "M PLUS Rounded 1c", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1, w - 10);
}

export function drawWindow(ctx, x, y, w, h, isNight, arched = false, shutterCol = null) {
  const frameCol = '#5c412a';
  const glassCol = isNight ? PAL.windowNight : PAL.windowDay;

  if (shutterCol) {
    inkRect(ctx, x - 9, y + 2, 9, h - 2, shutterCol, 1.5);
    inkRect(ctx, x + w, y + 2, 9, h - 2, shutterCol, 1.5);
  }

  ctx.save();
  if (arched) {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + w * 0.45);
    ctx.arc(x + w / 2, y + w * 0.45, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fillStyle = glassCol;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
  } else {
    inkRect(ctx, x - 2, y - 2, w + 4, h + 4, frameCol, 1.8);
    inkRect(ctx, x, y, w, h, glassCol, 1.4);
  }

  // Mullions & glint
  ctx.strokeStyle = frameCol;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h * 0.52);
  ctx.lineTo(x + w, y + h * 0.52);
  ctx.stroke();

  if (!isNight) {
    ctx.fillStyle = 'rgba(235, 246, 255, 0.35)';
    ctx.fillRect(x + 3, y + 4, w * 0.32, h * 0.28);
  }
  // Sill
  inkRect(ctx, x - 4, y + h, w + 8, 5, '#d1c4ad', 1.4);
  ctx.restore();
}

export function drawInkTree(ctx, x, y, r = 34, variant = 0, sway = 0) {
  ctx.save();
  // Ground shadow ellipse
  ctx.fillStyle = PAL.shadow;
  ctx.beginPath();
  ctx.ellipse(x + 4, y + 6, r * 0.92, r * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trunk
  inkRect(ctx, x - r * 0.22, y - r * 0.55, r * 0.44, r * 0.65, '#6b4d34', 2);

  // Canopy puffs (gentle wind sway)
  const cx = x + sway;
  const cy = y - r * 0.95;
  const palettes = [
    ['#4f7a44', '#6d9b56', '#8eb86e'],
    ['#456e40', '#5f8c4d', '#7da862'],
    ['#756b38', '#998b47', '#b8a85c']
  ];
  const [dark, mid, hi] = palettes[variant % palettes.length];

  const puffs = [
    [-r * 0.42, r * 0.12, r * 0.62, dark],
    [r * 0.42, r * 0.12, r * 0.6, dark],
    [0, r * 0.22, r * 0.65, dark],
    [-r * 0.34, -r * 0.18, r * 0.62, mid],
    [r * 0.34, -r * 0.16, r * 0.6, mid],
    [0, -r * 0.36, r * 0.64, mid],
    [-r * 0.12, -r * 0.44, r * 0.4, hi],
    [r * 0.2, -r * 0.32, r * 0.32, hi]
  ];

  // Outer ink silhouette first
  ctx.fillStyle = PAL.ink;
  puffs.forEach(([ox, oy, pr]) => {
    ctx.beginPath();
    ctx.arc(cx + ox, cy + oy, pr + 2.2, 0, Math.PI * 2);
    ctx.fill();
  });
  // Layered shaded fills
  puffs.forEach(([ox, oy, pr, col]) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(cx + ox, cy + oy, pr, 0, Math.PI * 2);
    ctx.fill();
  });
  // Subtle internal leaf arcs for storybook charm
  ctx.strokeStyle = 'rgba(45, 33, 25, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx - r * 0.18, cy - r * 0.12, r * 0.34, 0.2, 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + r * 0.22, cy - r * 0.05, r * 0.28, 0.6, 2.2);
  ctx.stroke();

  ctx.restore();
}
