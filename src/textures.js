import * as THREE from 'three';

function hash2(x, y, seed = 1) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function makeSmoothTexture(w, h, drawFn, repeatX = 1, repeatY = 1, isColor = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function makeNormalMapFromTexture(srcTex, strength = 1.8) {
  const img = srcTex.image;
  const w = img.width;
  const h = img.height;
  const srcCtx = img.getContext('2d');
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const outCtx = out.getContext('2d');
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const lum = (x, y) => {
    const cx = (x + w) % w;
    const cy = (y + h) % h;
    const i = (cy * w + cx) * 4;
    return (srcData[i] * 0.299 + srcData[i + 1] * 0.587 + srcData[i + 2] * 0.114) / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = lum(x - 1, y - 1), t = lum(x, y - 1), tr = lum(x + 1, y - 1);
      const l = lum(x - 1, y), r = lum(x + 1, y);
      const bl = lum(x - 1, y + 1), b = lum(x, y + 1), br = lum(x + 1, y + 1);
      const dx = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dy = (bl + 2 * b + br) - (tl + 2 * t + tr);
      let nx = -dx * strength;
      let ny = -dy * strength;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);
  const nTex = new THREE.CanvasTexture(out);
  nTex.colorSpace = THREE.NoColorSpace;
  nTex.magFilter = THREE.NearestFilter;
  nTex.minFilter = THREE.NearestFilter;
  nTex.generateMipmaps = false;
  nTex.wrapS = srcTex.wrapS;
  nTex.wrapT = srcTex.wrapT;
  nTex.repeat.copy(srcTex.repeat);
  nTex.needsUpdate = true;
  return nTex;
}

export const texGlowHalo = makeSmoothTexture(64, 64, (ctx, w, h) => {
  const grad = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
  grad.addColorStop(0, 'rgba(255, 240, 185, 0.95)');
  grad.addColorStop(0.35, 'rgba(255, 198, 102, 0.45)');
  grad.addColorStop(0.7, 'rgba(255, 165, 68, 0.12)');
  grad.addColorStop(1, 'rgba(255, 150, 50, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
});

// ============================================================
// DQ7 × PIXEL BONSAI FINE PIXEL-ART TERRAIN & ARCHITECTURE TEXTURES
// ============================================================

// Rich mottled pixel-art meadow grass (DQ7 / Pixel Bonsai style: 5 vibrant greens + pixel tufts & daisies)
export const texGrass = makeSmoothTexture(128, 128, (ctx, w, h) => {
  const greens = ['#2f7d2c', '#3d9435', '#4fa93e', '#66bf47', '#82d656'];
  // Coarse mottled organic patches (2px pixel blocks)
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const wave =
        Math.sin(x * 0.098) * 0.35 +
        Math.cos(y * 0.098) * 0.35 +
        Math.sin((x + y) * 0.049) * 0.3;
      const r = hash2(x >> 1, y >> 1, 11);
      const val = (wave * 0.5 + 0.5) * 0.65 + r * 0.35;
      const idx = Math.min(greens.length - 1, Math.max(0, Math.floor(val * greens.length)));
      ctx.fillStyle = greens[idx];
      ctx.fillRect(x, y, 2, 2);
    }
  }
  // Crisp tiny 2px grass tuft chevrons & sunlit blades
  for (let i = 0; i < 85; i++) {
    const gx = Math.floor(hash2(i, 1, 22) * (w - 6));
    const gy = Math.floor(hash2(i, 2, 22) * (h - 6));
    ctx.fillStyle = '#256623';
    ctx.fillRect(gx, gy + 2, 4, 2);
    ctx.fillStyle = i % 3 === 0 ? '#9be864' : '#73cf4e';
    ctx.fillRect(gx - 1, gy, 2, 2);
    ctx.fillRect(gx + 3, gy, 2, 2);
  }
  // Tiny scattered meadow pixel blossoms (white & warm yellow)
  for (let i = 0; i < 14; i++) {
    const fx = Math.floor(hash2(i, 5, 33) * (w - 4));
    const fy = Math.floor(hash2(i, 6, 33) * (h - 4));
    ctx.fillStyle = i % 3 === 0 ? '#ffe45e' : '#fffdf0';
    ctx.fillRect(fx, fy, 2, 2);
  }
}, 24, 20);

// Detailed irregular pixel-art cobblestone flagstones (Pixel Bonsai / DQ7 style!)
export const texCobble = makeSmoothTexture(128, 128, (ctx, w, h) => {
  // Deep crisp mortar background
  ctx.fillStyle = '#484d59';
  ctx.fillRect(0, 0, w, h);

  const stoneBase = ['#9399a6', '#a4aab8', '#838a99', '#b2b6c2', '#8f96a1', '#9c9fa8'];
  const stoneHi = ['#c7cbd6', '#d2d6e0', '#b5bac7', '#dce0e8', '#c0c5cf', '#c9ccd4'];
  const stoneLo = ['#676d7a', '#747a87', '#5d6370', '#818794', '#646a75', '#6e7380'];

  const rows = 8;
  const rh = h / rows; // 16px per row
  for (let r = 0; r < rows; r++) {
    const y0 = r * rh;
    let x = ((r % 2) * -10);
    let colIdx = 0;
    while (x < w) {
      const seed = r * 31 + colIdx * 17;
      const sw = 14 + Math.floor(hash2(colIdx, r, 41) * 10); // varied natural widths 14..23px
      const sh = rh - 2;
      const pal = Math.floor(hash2(colIdx, r, 42) * stoneBase.length);

      // Draw crisp chamfered pixel stone block
      const sx = x + 1;
      const sy = y0 + 1;
      const bw = sw - 2;
      const bh = sh;

      // Base body
      ctx.fillStyle = stoneBase[pal];
      ctx.fillRect(sx + 1, sy, bw - 2, bh);
      ctx.fillRect(sx, sy + 1, bw, bh - 2);

      // Top & left crisp sunlit bevel highlight
      ctx.fillStyle = stoneHi[pal];
      ctx.fillRect(sx + 2, sy + 1, bw - 4, 2);
      ctx.fillRect(sx + 1, sy + 2, 2, bh - 5);

      // Bottom & right shaded bevel
      ctx.fillStyle = stoneLo[pal];
      ctx.fillRect(sx + 2, sy + bh - 3, bw - 3, 2);
      ctx.fillRect(sx + bw - 3, sy + 2, 2, bh - 4);

      // Fine speckled stone texture pixels
      for (let k = 0; k < 4; k++) {
        const px = sx + 3 + Math.floor(hash2(seed, k, 43) * Math.max(1, bw - 6));
        const py = sy + 3 + Math.floor(hash2(seed, k, 44) * Math.max(1, bh - 6));
        ctx.fillStyle = k % 2 === 0 ? stoneLo[pal] : stoneHi[pal];
        ctx.fillRect(px, py, 2, 2);
      }

      x += sw;
      colIdx++;
    }
  }
}, 1, 1);

// Crisp fine-pixel stone curb border (DQ7 roadside trim)
export const texStoneCurb = makeSmoothTexture(64, 32, (ctx, w, h) => {
  ctx.fillStyle = '#474c57';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) {
    const x = i * 16 + 1;
    ctx.fillStyle = i % 2 === 0 ? '#aeb4bf' : '#9ea4b0';
    ctx.fillRect(x, 2, 14, h - 4);
    ctx.fillStyle = '#d4d8e2';
    ctx.fillRect(x + 1, 2, 12, 3);
    ctx.fillStyle = '#737985';
    ctx.fillRect(x + 1, h - 5, 12, 3);
  }
}, 1, 1);

// Detailed weathered pixel cedar boardwalk planks
export const texBoardwalk = makeSmoothTexture(128, 128, (ctx, w, h) => {
  ctx.fillStyle = '#5c3b1e';
  ctx.fillRect(0, 0, w, h);
  const planks = ['#ba8452', '#ad7847', '#c48f5c', '#a36e3e'];
  for (let i = 0; i < 8; i++) {
    const y = i * 16;
    ctx.fillStyle = planks[i % planks.length];
    ctx.fillRect(0, y + 1, w, 14);
    ctx.fillStyle = '#d6a472';
    ctx.fillRect(0, y + 1, w, 2);
    ctx.fillStyle = '#7a4f28';
    ctx.fillRect(0, y + 13, w, 2);
    // Fine pixel grain & nails
    for (let g = 0; g < 10; g++) {
      const gx = Math.floor(hash2(i, g, 51) * (w - 10));
      const gy = y + 4 + Math.floor(hash2(i, g, 52) * 8);
      ctx.fillStyle = g % 2 === 0 ? '#966336' : '#cf9b68';
      ctx.fillRect(gx, gy, 6, 1);
    }
    const joint = ((i * 37) % 96) + 16;
    ctx.fillStyle = '#5c3b1e';
    ctx.fillRect(joint, y, 2, 16);
    ctx.fillStyle = '#3d2817';
    ctx.fillRect(joint - 4, y + 4, 2, 2);
    ctx.fillRect(joint - 4, y + 10, 2, 2);
    ctx.fillRect(joint + 4, y + 4, 2, 2);
    ctx.fillRect(joint + 4, y + 10, 2, 2);
  }
}, 1, 1);

// Pixel-art park sand
export const texSand = makeSmoothTexture(128, 128, (ctx, w, h) => {
  const sands = ['#e3ca96', '#ebd4a4', '#d9be89', '#f2deb3'];
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const idx = Math.floor(hash2(x, y, 61) * sands.length);
      ctx.fillStyle = sands[idx];
      ctx.fillRect(x, y, 2, 2);
    }
  }
}, 3, 3);

// Detailed Pixel Bonsai weathered stone/red brick masonry
export const texBrickRed = makeSmoothTexture(128, 128, (ctx, w, h) => {
  ctx.fillStyle = '#5c4335';
  ctx.fillRect(0, 0, w, h);
  const reds = ['#ba5e45', '#a84f39', '#c76d52', '#994632', '#b56347'];
  const hi = ['#d9866a', '#c9755b', '#e39678', '#b8664d', '#d48768'];
  for (let r = 0; r < 8; r++) {
    const off = (r % 2) * 16;
    for (let c = -1; c < 5; c++) {
      const idx = Math.abs(r * 7 + c * 3) % reds.length;
      const x = c * 32 + off + 1;
      const y = r * 16 + 1;
      ctx.fillStyle = reds[idx];
      ctx.fillRect(x, y, 30, 14);
      ctx.fillStyle = hi[idx];
      ctx.fillRect(x + 1, y + 1, 28, 2);
      ctx.fillStyle = '#733424';
      ctx.fillRect(x + 1, y + 12, 28, 2);
    }
  }
}, 1, 1);

// Pixel Bonsai warm stone cottage masonry wall
export const texStoneWall = makeSmoothTexture(128, 128, (ctx, w, h) => {
  ctx.fillStyle = '#5e5042';
  ctx.fillRect(0, 0, w, h);
  const stones = ['#b89f7d', '#c7b08e', '#a68d6c', '#d1bc9b', '#9c8364'];
  for (let r = 0; r < 8; r++) {
    let x = (r % 2) * -10;
    let c = 0;
    while (x < w) {
      const sw = 16 + Math.floor(hash2(c, r, 71) * 12);
      const pal = Math.floor(hash2(c, r, 72) * stones.length);
      ctx.fillStyle = stones[pal];
      ctx.fillRect(x + 1, r * 16 + 1, sw - 2, 14);
      ctx.fillStyle = '#e0cca9';
      ctx.fillRect(x + 2, r * 16 + 2, sw - 4, 2);
      ctx.fillStyle = '#7a664e';
      ctx.fillRect(x + 2, r * 16 + 13, sw - 4, 2);
      x += sw;
      c++;
    }
  }
}, 1, 1);

// Pixel Bonsai rich scalloped clay/slate/wood roof tiles!
function makeRoofTexture(palettes, hiCol, darkCol) {
  return makeSmoothTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = darkCol;
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const cols = 8;
    const rh = h / rows; // 16px
    const cw = w / cols; // 16px
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw / 2);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * rh;
        const idx = Math.floor(hash2(c + 10, r, 81) * palettes.length);
        // Main tile body
        ctx.fillStyle = palettes[idx];
        ctx.fillRect(x + 1, y + 1, cw - 2, rh - 3);
        // Sunlit top pixel highlight
        ctx.fillStyle = hiCol;
        ctx.fillRect(x + 2, y + 1, cw - 4, 3);
        ctx.fillRect(x + 2, y + 4, 3, rh - 8);
        // Deep crisp overlap shadow under each tile
        ctx.fillStyle = darkCol;
        ctx.fillRect(x + 1, y + rh - 3, cw - 2, 3);
      }
    }
  }, 2, 2);
}

export const texRoofTerracotta = makeRoofTexture(
  ['#cc603b', '#db7148', '#b8502e', '#d6683f', '#c25834'],
  '#f29668',
  '#632717'
);
export const texRoofSlate = makeRoofTexture(
  ['#4e6a8a', '#5d7b9e', '#415a78', '#6785a8', '#496382'],
  '#8aa9cc',
  '#233347'
);
export const texRoofWood = makeRoofTexture(
  ['#875838', '#996643', '#754a2e', '#a36f4b', '#805233'],
  '#bd8962',
  '#452a18'
);

// Lush DQ7 / Pixel Bonsai pixel-art leaf-cluster foliage texture (3 palettes: spring, emerald, autumn!)
function makeLeafClusterTexture(dark, mid, bright, hi) {
  return makeSmoothTexture(64, 64, (ctx, w, h) => {
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, w, h);
    // Layered pixel leaf clusters
    for (let i = 0; i < 68; i++) {
      const lx = Math.floor(hash2(i, 1, 91) * w);
      const ly = Math.floor(hash2(i, 2, 91) * h);
      ctx.fillStyle = mid;
      ctx.fillRect(lx - 4, ly - 2, 8, 6);
      ctx.fillRect(lx - 2, ly - 4, 6, 8);
    }
    for (let i = 0; i < 56; i++) {
      const lx = Math.floor(hash2(i, 3, 92) * w);
      const ly = Math.floor(hash2(i, 4, 92) * h);
      ctx.fillStyle = bright;
      ctx.fillRect(lx - 3, ly - 2, 6, 4);
      ctx.fillRect(lx - 2, ly - 3, 4, 6);
    }
    for (let i = 0; i < 38; i++) {
      const lx = Math.floor(hash2(i, 5, 93) * w);
      const ly = Math.floor(hash2(i, 6, 93) * h);
      ctx.fillStyle = hi;
      ctx.fillRect(lx - 1, ly - 1, 4, 2);
      ctx.fillRect(lx, ly - 2, 2, 2);
    }
    // Crisp tiny dark shadow pockets between leaf clusters
    for (let i = 0; i < 28; i++) {
      const lx = Math.floor(hash2(i, 7, 94) * w);
      const ly = Math.floor(hash2(i, 8, 94) * h);
      ctx.fillStyle = dark;
      ctx.fillRect(lx, ly, 2, 2);
    }
  }, 2, 2);
}

export const texLeafSpring = makeLeafClusterTexture('#1c5422', '#2f822d', '#58b839', '#9be858');
export const texLeafEmerald = makeLeafClusterTexture('#174a2b', '#26753b', '#44a84c', '#82db65');
export const texLeafAutumn = makeLeafClusterTexture('#6e2c18', '#a84d22', '#db7a2c', '#f7b448');

// Crisp pixel-art tree bark
export const texTreeBark = makeSmoothTexture(64, 64, (ctx, w, h) => {
  ctx.fillStyle = '#5c3b22';
  ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? '#70492b' : '#4a2e1a';
    ctx.fillRect(x, 0, 2, h);
    for (let y = 0; y < h; y += 8) {
      if (hash2(x, y, 99) > 0.45) {
        ctx.fillStyle = '#855a37';
        ctx.fillRect(x + 1, y, 2, 6);
      }
    }
  }
}, 2, 2);

export const texWater = makeSmoothTexture(128, 128, (ctx, w, h) => {
  ctx.fillStyle = '#266cd9';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#57b4f7';
  for (let r = 0; r < 6; r++) {
    const y = 12 + r * 20;
    const x = (r * 31) % 90;
    ctx.fillRect(x, y, 24, 3);
  }
}, 10, 2);

export const texWoodFloor = makeSmoothTexture(128, 128, (ctx, w, h) => {
  ctx.fillStyle = '#633d21';
  ctx.fillRect(0, 0, w, h);
  const shades = ['#8c5b36', '#7d502e', '#99663f', '#754a29'];
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = shades[i % shades.length];
    ctx.fillRect(0, i * 16 + 1, w, 14);
  }
}, 5, 5);

export const texCobbleNormal = makeNormalMapFromTexture(texCobble, 2.2);
export const texBoardwalkNormal = makeNormalMapFromTexture(texBoardwalk, 1.8);
export const texBrickNormal = makeNormalMapFromTexture(texBrickRed, 2.2);
export const texStoneWallNormal = makeNormalMapFromTexture(texStoneWall, 2.2);
export const texRoofNormal = makeNormalMapFromTexture(texRoofTerracotta, 2.2);
export const texWaterNormal = makeNormalMapFromTexture(texWater, 1.6);

export const texArchSign = makeSmoothTexture(256, 80, (ctx, w, h) => {
  ctx.fillStyle = '#5c371e';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff5e0';
  ctx.fillRect(6, 6, w - 12, h - 12);
  ctx.fillStyle = '#a34433';
  ctx.fillRect(12, 12, w - 24, h - 24);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CLAIRLUNE', w / 2, h / 2 + 1);
});

export function makeSignTexture(text, bg = '#422a1b', fg = '#ffe7a8', border = '#734d30', isCinema = false) {
  return makeSmoothTexture(256, 72, (ctx, w, h) => {
    ctx.fillStyle = border;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = bg;
    ctx.fillRect(6, 6, w - 12, h - 12);
    if (isCinema) {
      ctx.fillStyle = '#ffec99';
      for (let bx = 18; bx < w - 12; bx += 20) {
        ctx.fillRect(bx - 3, 8, 6, 6);
        ctx.fillRect(bx - 3, h - 14, 6, 6);
      }
    }
    ctx.fillStyle = fg;
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 1);
  });
}

export function makeAwningTexture(stripeColor) {
  return makeSmoothTexture(128, 32, (ctx, aw, ah) => {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? stripeColor : '#fff7e8';
      ctx.fillRect(i * 16, 0, 16, ah);
    }
    ctx.fillStyle = 'rgba(40,25,15,0.22)';
    ctx.fillRect(0, ah - 4, aw, 4);
  });
}

export const nightWindowMaterials = [];

// High-detail Pixel Bonsai / DQ7 pixel-art building facade (weathered stone/brick/wood + mullioned glowing windows!)
export function makeSmoothBuildingFacade(opts) {
  const {
    wallColor = '#d9be98',
    trimColor = '#5e3c24',
    brick = false,
    stone = false,
    floors = 1,
    signText = '',
    signBg = '#422a1b',
    signFg = '#ffe7a8',
    doorColor = '#784829',
    winColor = '#6fa9c9',
    laundry = false,
    cinema = false,
    police = false
  } = opts;

  const W = 256;
  const H = floors === 2 ? 256 : 176;

  function paint(ctx, isNight) {
    ctx.fillStyle = wallColor;
    ctx.fillRect(0, 0, W, H);

    if (brick) {
      for (let r = 0; r < H / 12; r++) {
        const off = (r % 2) * 14;
        ctx.fillStyle = 'rgba(55,32,20,0.26)';
        ctx.fillRect(0, r * 12, W, 2);
        for (let c = -1; c < 10; c++) {
          const v = hash2(c + 10, r, 101);
          ctx.fillStyle = v > 0.55 ? 'rgba(255,240,215,0.12)' : 'rgba(45,25,15,0.12)';
          ctx.fillRect(c * 28 + off + 2, r * 12 + 2, 24, 8);
          ctx.fillStyle = 'rgba(55,32,20,0.22)';
          ctx.fillRect(c * 28 + off, r * 12, 2, 12);
        }
      }
    } else if (stone) {
      for (let r = 0; r < H / 16; r++) {
        let x = (r % 2) * -12;
        let c = 0;
        while (x < W) {
          const sw = 20 + Math.floor(hash2(c, r, 105) * 14);
          const shade = hash2(c, r, 106);
          ctx.fillStyle = shade > 0.5 ? 'rgba(255,248,230,0.16)' : 'rgba(58,42,26,0.14)';
          ctx.fillRect(x + 2, r * 16 + 2, sw - 4, 12);
          ctx.fillStyle = 'rgba(65,48,32,0.32)';
          ctx.fillRect(x, r * 16, sw, 2);
          ctx.fillRect(x, r * 16, 2, 16);
          x += sw;
          c++;
        }
      }
    } else {
      // Crisp horizontal pixel clapboard siding
      for (let y = 0; y < H; y += 12) {
        ctx.fillStyle = 'rgba(255,250,235,0.15)';
        ctx.fillRect(0, y, W, 2);
        ctx.fillStyle = 'rgba(72,48,24,0.16)';
        ctx.fillRect(0, y + 10, W, 2);
      }
    }

    // Timber corner posts & stone foundation course (Pixel Bonsai signature!)
    ctx.fillStyle = trimColor;
    ctx.fillRect(0, 0, 12, H);
    ctx.fillRect(W - 12, 0, 12, H);
    ctx.fillRect(0, 0, W, 10);
    ctx.fillStyle = '#6e6a64';
    ctx.fillRect(0, H - 16, W, 16);
    for (let sx = 0; sx < W; sx += 24) {
      ctx.fillStyle = sx % 48 === 0 ? '#8a857e' : '#7a756f';
      ctx.fillRect(sx + 2, H - 14, 20, 12);
    }

    const wLit = isNight ? '#ffd26a' : winColor;
    const wShine = isNight ? '#fff8d4' : '#c7ecff';

    function drawWindow(wx, wy, ww, wh) {
      // Outer pixel shadow & timber frame
      ctx.fillStyle = '#332013';
      ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 10);
      ctx.fillStyle = trimColor;
      ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 6);
      // Window sill
      ctx.fillStyle = '#a89a88';
      ctx.fillRect(wx - 6, wy + wh + 2, ww + 12, 5);
      // Glass
      ctx.fillStyle = wLit;
      ctx.fillRect(wx, wy, ww, wh);
      if (laundry) {
        ctx.fillStyle = '#eef7f7';
        ctx.fillRect(wx + 6, wy + 6, ww - 12, wh - 12);
        ctx.fillStyle = '#4e99c2';
        ctx.fillRect(wx + 12, wy + 12, ww - 24, wh - 24);
      } else if (cinema) {
        ctx.fillStyle = '#b83228';
        ctx.fillRect(wx + 4, wy + 4, ww - 8, wh - 8);
        ctx.fillStyle = '#fce095';
        ctx.fillRect(wx + 10, wy + 10, ww - 20, wh * 0.42);
      } else {
        ctx.fillStyle = wShine;
        ctx.fillRect(wx + 4, wy + 4, Math.floor(ww * 0.35), Math.floor(wh * 0.35));
        // Mullion crossbars
        ctx.fillStyle = trimColor;
        ctx.fillRect(wx + Math.floor(ww / 2) - 2, wy, 4, wh);
        ctx.fillRect(wx, wy + Math.floor(wh / 2) - 2, ww, 4);
      }
    }

    if (floors === 2) {
      ctx.fillStyle = trimColor;
      ctx.fillRect(0, 114, W, 12);
      [34, 104, 174].forEach((wx) => drawWindow(wx, 30, 48, 56));
    }

    const baseY = floors === 2 ? 136 : 20;

    if (signText) {
      ctx.fillStyle = '#332013';
      ctx.fillRect(26, baseY + 2, W - 52, 36);
      ctx.fillStyle = trimColor;
      ctx.fillRect(26, baseY, W - 52, 34);
      ctx.fillStyle = signBg;
      ctx.fillRect(32, baseY + 4, W - 64, 26);
      if (cinema) {
        ctx.fillStyle = isNight ? '#fff099' : '#fad87a';
        for (let bx = 40; bx < W - 40; bx += 16) {
          ctx.fillRect(bx - 2, baseY + 4, 4, 4);
          ctx.fillRect(bx - 2, baseY + 26, 4, 4);
        }
      }
      ctx.fillStyle = signFg;
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(signText, W / 2, baseY + 18);
    }

    // Crisp pixel arched timber door with iron hinges
    const doorX = 100;
    const doorY = H - 82;
    ctx.fillStyle = '#332013';
    ctx.fillRect(doorX - 4, doorY - 4, 64, 70);
    ctx.fillStyle = doorColor;
    ctx.fillRect(doorX, doorY, 56, 66);
    // Plank lines on door
    ctx.fillStyle = 'rgba(38,20,10,0.35)';
    for (let dx = doorX + 14; dx < doorX + 52; dx += 14) {
      ctx.fillRect(dx, doorY, 2, 66);
    }
    ctx.fillStyle = wLit;
    ctx.fillRect(doorX + 12, doorY + 10, 32, 22);
    ctx.fillStyle = trimColor;
    ctx.fillRect(doorX + 27, doorY + 10, 2, 22);
    ctx.fillStyle = '#f5d27a';
    ctx.fillRect(doorX + 44, doorY + 40, 6, 6);

    drawWindow(28, H - 76, 52, 46);
    drawWindow(176, H - 76, 52, 46);

    if (police) {
      ctx.fillStyle = '#e0483e';
      ctx.fillRect(W - 54, baseY + 10, 14, 14);
      ctx.fillStyle = '#f7d86b';
      ctx.fillRect(W / 2 - 8, baseY + 40, 16, 16);
    }
  }

  function paintEmissiveMask(ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffcf6b';
    if (floors === 2) {
      [34, 104, 174].forEach((wx) => ctx.fillRect(wx, 30, 48, 56));
    }
    ctx.fillRect(112, H - 72, 32, 22);
    ctx.fillRect(28, H - 76, 52, 46);
    ctx.fillRect(176, H - 76, 52, 46);
  }

  const dayTex = makeSmoothTexture(W, H, (ctx) => paint(ctx, false));
  const nightTex = makeSmoothTexture(W, H, (ctx) => paint(ctx, true));
  const emissiveTex = makeSmoothTexture(W, H, (ctx) => paintEmissiveMask(ctx));
  const normTex = makeNormalMapFromTexture(dayTex, brick || stone ? 2.0 : 1.3);

  const mat = new THREE.MeshStandardMaterial({
    map: dayTex,
    normalMap: normTex,
    normalScale: new THREE.Vector2(0.65, 0.65),
    emissive: new THREE.Color('#ffbd52'),
    emissiveMap: emissiveTex,
    emissiveIntensity: 0.0,
    roughness: 0.82,
    metalness: 0.04
  });
  nightWindowMaterials.push({ mat, dayTex, nightTex });
  return mat;
}

// ============================================================
// BESPOKE TEXTURES FOR 喫茶ロンド (EXTERIOR & INTERIOR — FINE PIXEL ART)
// ============================================================

export const texRondoBrick = makeSmoothTexture(128, 128, (ctx, w, h) => {
  ctx.fillStyle = '#474038';
  ctx.fillRect(0, 0, w, h);
  const shades = ['#7d6d5d', '#6e5f51', '#8a7a68', '#63564a', '#756656', '#918374'];
  const rows = 16;
  const cols = 4;
  const rh = h / rows;
  const cw = w / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const idx = Math.abs(r * 7 + c * 3 + r * c) % shades.length;
      ctx.fillStyle = shades[idx];
      ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
      ctx.fillStyle = (r + c) % 3 === 0 ? 'rgba(255,248,235,0.1)' : 'rgba(28,22,16,0.14)';
      ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, 2);
    }
  }
}, 2, 2);

export const texRondoBrickNormal = makeNormalMapFromTexture(texRondoBrick, 2.4);

export const texRondoStucco = makeSmoothTexture(128, 128, (ctx, w, h) => {
  const tones = ['#ddd6c7', '#d4ccbc', '#e3ddd0', '#ccc3b2'];
  for (let y = 0; y < h; y += 4) {
    for (let x = 0; x < w; x += 4) {
      const idx = Math.floor(hash2(x, y, 121) * tones.length);
      ctx.fillStyle = tones[idx];
      ctx.fillRect(x, y, 4, 4);
    }
  }
  ctx.fillStyle = 'rgba(90,78,64,0.16)';
  ctx.fillRect(0, h - 18, w, 18);
}, 2, 1);

export const texRondoAwning = makeSmoothTexture(128, 32, (ctx, w, h) => {
  const stripes = 12;
  const sw = Math.ceil(w / stripes);
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f5e4e' : '#e6e2d5';
    ctx.fillRect(i * sw, 0, sw, h);
  }
  ctx.fillStyle = 'rgba(30,38,30,0.22)';
  ctx.fillRect(0, h - 4, w, 4);
});

export const texRondoSignbox = makeSmoothTexture(192, 192, (ctx, w, h) => {
  ctx.fillStyle = '#f2e6c4';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#9e7c4c';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.fillStyle = '#5c3824';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 68px "M PLUS Rounded 1c", "Yu Gothic", sans-serif';
  ctx.fillText('珈琲', w / 2, h * 0.40);
  ctx.font = '800 28px "M PLUS Rounded 1c", "Yu Gothic", sans-serif';
  ctx.fillText('喫茶 ロンド', w / 2, h * 0.77);
});

export const texRondoStainedGlass = makeSmoothTexture(128, 48, (ctx, w, h) => {
  ctx.fillStyle = '#2d2116';
  ctx.fillRect(0, 0, w, h);
  const cols = ['#c78d36', '#7b8c42', '#d9ad48', '#8d6428', '#6b823f', '#e0b95a'];
  for (let i = 0; i < 6; i++) {
    const cx = 11 + i * 21;
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(cx - 8, 6, 16, h - 12);
    ctx.fillStyle = cols[(i + 2) % cols.length];
    ctx.fillRect(cx - 4, 12, 8, h - 24);
    ctx.strokeStyle = '#2b1e12';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 8, 6, 16, h - 12);
  }
});

export const texRondoMenuBoard = makeSmoothTexture(160, 220, (ctx, w, h) => {
  ctx.fillStyle = '#24292b';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#f2efe6';
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('メニュー', w / 2, 28);
  ctx.fillRect(22, 40, w - 44, 2);
  const items = [
    ['ブレンド珈琲', '450'],
    ['ウインナー珈琲', '500'],
    ['クリームソーダ', '550'],
    ['ナポリタン', '750'],
    ['自家製カレー', '800'],
    ['プリンパフェ', '650'],
    ['厚切りトースト', '400']
  ];
  ctx.font = 'bold 12px sans-serif';
  items.forEach(([name, price], i) => {
    const y = 64 + i * 21;
    ctx.textAlign = 'left';
    ctx.fillText(name, 12, y);
    ctx.textAlign = 'right';
    ctx.fillText(price, w - 12, y);
  });
});

export const texRondoWallpaper = makeSmoothTexture(128, 128, (ctx, w, h) => {
  ctx.fillStyle = '#c8aa66';
  ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(130,95,42,0.16)' : 'rgba(255,244,205,0.1)';
    ctx.fillRect(x, 0, 2, h);
  }
}, 4, 2);

export const texRondoFloorDark = makeSmoothTexture(128, 128, (ctx, w, h) => {
  ctx.fillStyle = '#3b2414';
  ctx.fillRect(0, 0, w, h);
  const planks = ['#5e3c23', '#52331d', '#684429', '#4a2d19', '#613e24'];
  const cols = 8;
  const cw = w / cols;
  for (let c = 0; c < cols; c++) {
    ctx.fillStyle = planks[c % planks.length];
    ctx.fillRect(c * cw + 1, 0, cw - 2, h);
    const jointY = ((c * 37) % 90) + 15;
    ctx.fillStyle = '#241208';
    ctx.fillRect(c * cw, jointY, cw, 2);
  }
}, 4, 6);

export const texRondoFloorNormal = makeNormalMapFromTexture(texRondoFloorDark, 1.8);

export const texToiletDoor = makeSmoothTexture(128, 224, (ctx, w, h) => {
  ctx.fillStyle = '#5c3922';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#3b2213';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.fillStyle = '#6b4429';
  ctx.fillRect(18, 20, w - 36, 86);
  ctx.fillRect(18, 120, w - 36, 84);
  ctx.fillStyle = '#f5eedf';
  ctx.fillRect(w / 2 - 28, 50, 56, 20);
  ctx.fillStyle = '#3b2416';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TOILET', w / 2, 61);
  ctx.fillStyle = '#d9b566';
  ctx.fillRect(14, 112, 14, 5);
});

export const texClockFace = makeSmoothTexture(64, 64, (ctx, w, h) => {
  ctx.fillStyle = '#f2e8cf';
  ctx.beginPath();
  ctx.arc(32, 32, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a321e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#1f160e';
  ctx.fillRect(30, 14, 3, 18);
  ctx.fillRect(32, 30, 14, 3);
});

export function makePaintingTexture(variant = 0) {
  return makeSmoothTexture(96, 72, (ctx, w, h) => {
    const skies = ['#a8c2bd', '#d4b587', '#9ab0b8'];
    const hills = ['#4c6947', '#5f5236', '#3d594c'];
    const grounds = ['#736342', '#8a6d46', '#5e6b47'];
    ctx.fillStyle = skies[variant % 3];
    ctx.fillRect(0, 0, w, h * 0.52);
    ctx.fillStyle = hills[variant % 3];
    ctx.fillRect(0, h * 0.44, w, h * 0.25);
    ctx.fillStyle = grounds[variant % 3];
    ctx.fillRect(0, h * 0.65, w, h * 0.35);
    ctx.fillStyle = '#e8d7b0';
    ctx.fillRect(w * 0.54, h * 0.44, 16, 12);
    ctx.fillStyle = '#8c4433';
    ctx.fillRect(w * 0.52, h * 0.38, 20, 6);
  });
}

export const texVinylSpines = makeSmoothTexture(128, 128, (ctx, w, h) => {
  ctx.fillStyle = '#241810';
  ctx.fillRect(0, 0, w, h);
  const cols = ['#d9cfb8', '#8c4234', '#466178', '#c9a65b', '#e6dfd1', '#546e52', '#a87d4f', '#3c3936'];
  for (let row = 0; row < 3; row++) {
    const ry = row * 42 + 3;
    let x = 3;
    let idx = row * 17;
    while (x < w - 5) {
      const sw = 3 + (idx % 3);
      ctx.fillStyle = cols[idx % cols.length];
      ctx.fillRect(x, ry + (idx % 3), sw - 1, 36 - (idx % 3));
      x += sw;
      idx++;
    }
    ctx.fillStyle = '#3b2415';
    ctx.fillRect(0, ry + 37, w, 5);
  }
});
