import * as THREE from 'three';

export function makeSmoothTexture(w, h, drawFn, repeatX = 1, repeatY = 1, isColor = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function makeNormalMapFromTexture(srcTex, strength = 2.2) {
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
      const l  = lum(x - 1, y),                        r  = lum(x + 1, y);
      const bl = lum(x - 1, y + 1), b = lum(x, y + 1), br = lum(x + 1, y + 1);
      const dx = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dy = (bl + 2 * b + br) - (tl + 2 * t + tr);
      let nx = -dx * strength;
      let ny = -dy * strength;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;
      const idx = (y * w + x) * 4;
      dst[idx]     = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);
  const nTex = new THREE.CanvasTexture(out);
  nTex.colorSpace = THREE.NoColorSpace;
  nTex.magFilter = THREE.LinearFilter;
  nTex.minFilter = THREE.LinearMipmapLinearFilter;
  nTex.generateMipmaps = true;
  nTex.wrapS = srcTex.wrapS;
  nTex.wrapT = srcTex.wrapT;
  nTex.repeat.copy(srcTex.repeat);
  nTex.needsUpdate = true;
  return nTex;
}

export const texGlowHalo = makeSmoothTexture(128, 128, (ctx, w, h) => {
  const grad = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
  grad.addColorStop(0, 'rgba(255, 240, 185, 0.95)');
  grad.addColorStop(0.35, 'rgba(255, 198, 102, 0.45)');
  grad.addColorStop(0.7, 'rgba(255, 165, 68, 0.12)');
  grad.addColorStop(1, 'rgba(255, 150, 50, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
});

export const texGrass = makeSmoothTexture(256, 256, (ctx, w, h) => {
  // Cheerful Animal Crossing spring meadow turf
  ctx.fillStyle = '#7ec95b';
  ctx.fillRect(0, 0, w, h);
  // Signature soft rounded triangular Animal Crossing grass pattern
  ctx.fillStyle = '#6fbc4e';
  const step = 64;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const ox = ((y / step) % 2) * (step / 2);
      ctx.beginPath();
      ctx.moveTo(x + ox + 16, y + 10);
      ctx.lineTo(x + ox + 30, y + 34);
      ctx.lineTo(x + ox + 2, y + 34);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Soft sunlit clover highlights & tiny meadow daisies
  ctx.fillStyle = '#9ce075';
  [[40, 50], [180, 90], [95, 200], [210, 220], [140, 30]].forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(255, 252, 232, 0.72)';
  [[62, 128], [198, 44], [24, 212]].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });
}, 22, 18);

export const texCobble = makeSmoothTexture(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#b9ad9c';
  ctx.fillRect(0, 0, w, h);
  const stones = ['#dfd5c5', '#d5c9b6', '#e6ded0', '#cec1ad'];
  const rows = 6;
  const cols = 4;
  const rh = h / rows;
  const cw = w / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw / 2);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off + 4;
      const y = r * rh + 4;
      const rw = cw - 8;
      const rhh = rh - 8;
      ctx.fillStyle = stones[(r * 3 + c + 10) % stones.length];
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, rw, rhh, 10) : ctx.rect(x, y, rw, rhh);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,252,245,0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}, 1, 1);

export const texBoardwalk = makeSmoothTexture(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#9c6e44';
  ctx.fillRect(0, 0, w, h);
  const planks = ['#c79563', '#bd8a59', '#cfa06e', '#b58252'];
  for (let i = 0; i < 8; i++) {
    const y = i * 32;
    ctx.fillStyle = planks[i % planks.length];
    ctx.fillRect(0, y + 1, w, 29);
    ctx.fillStyle = 'rgba(92, 58, 28, 0.35)';
    ctx.fillRect(0, y + 30, w, 2);
    ctx.fillStyle = 'rgba(255, 240, 215, 0.25)';
    ctx.fillRect(0, y + 1, w, 2);
  }
}, 1, 1);

export const texSand = makeSmoothTexture(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#ead6aa';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const x = (i * 73) % w;
    const y = (i * 137) % h;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,248,230,0.45)' : 'rgba(204,176,122,0.32)';
    ctx.beginPath();
    ctx.arc(x, y, 4 + (i % 6), 0, Math.PI * 2);
    ctx.fill();
  }
}, 3, 3);

export const texBrickRed = makeSmoothTexture(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#e6d8c5';
  ctx.fillRect(0, 0, w, h);
  const reds = ['#bf624b', '#b35640', '#cc6f58', '#a84f3b'];
  for (let r = 0; r < 8; r++) {
    const off = (r % 2) * 32;
    for (let c = -1; c < 5; c++) {
      ctx.fillStyle = reds[(r * 5 + c + 8) % reds.length];
      const x = c * 64 + off + 3;
      const y = r * 32 + 3;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, 58, 26, 4) : ctx.rect(x, y, 58, 26);
      ctx.fill();
    }
  }
}, 1, 1);

function makeRoofTexture(base, light, dark) {
  return makeSmoothTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) {
      const off = (r % 2) * 16;
      for (let c = -1; c < 9; c++) {
        const x = c * 32 + off;
        const y = r * 32;
        ctx.fillStyle = (r + c) % 2 === 0 ? base : light;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(x + 2, y + 2, 28, 28, 8) : ctx.rect(x + 2, y + 2, 28, 28);
        ctx.fill();
      }
    }
  }, 2, 2);
}

export const texRoofTerracotta = makeRoofTexture('#cf6a4c', '#db795a', '#994730');
export const texRoofSlate = makeRoofTexture('#536d8a', '#627e9e', '#3a4e66');
export const texRoofWood = makeRoofTexture('#8a5b3b', '#9c6a47', '#633f27');

export const texWater = makeSmoothTexture(256, 256, (ctx, w, h) => {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#50aed9');
  grad.addColorStop(0.5, '#3e99cc');
  grad.addColorStop(1, '#50aed9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  for (let r = 0; r < 6; r++) {
    const y = 22 + r * 42;
    const x = (r * 55) % 180;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 28, y - 8, x + 56, y);
    ctx.stroke();
  }
}, 10, 2);

export const texWoodFloor = makeSmoothTexture(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#754b2c';
  ctx.fillRect(0, 0, w, h);
  const shades = ['#96643e', '#8a5a36', '#a16e47', '#825432'];
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = shades[i % shades.length];
    ctx.fillRect(0, i * 32 + 1, w, 30);
  }
}, 5, 5);

export const texCobbleNormal = makeNormalMapFromTexture(texCobble, 2.8);
export const texBoardwalkNormal = makeNormalMapFromTexture(texBoardwalk, 2.2);
export const texBrickNormal = makeNormalMapFromTexture(texBrickRed, 3.0);
export const texRoofNormal = makeNormalMapFromTexture(texRoofTerracotta, 2.6);
export const texWaterNormal = makeNormalMapFromTexture(texWater, 2.2);

export const texArchSign = makeSmoothTexture(256, 80, (ctx, w, h) => {
  ctx.fillStyle = '#6e4527';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff5e0';
  ctx.fillRect(8, 8, w - 16, h - 16);
  ctx.fillStyle = '#a34433';
  ctx.fillRect(14, 14, w - 28, h - 28);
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
    ctx.fillRect(7, 7, w - 14, h - 14);
    if (isCinema) {
      ctx.fillStyle = '#ffec99';
      for (let bx = 18; bx < w - 12; bx += 20) {
        ctx.beginPath();
        ctx.arc(bx, 11, 3.2, 0, Math.PI * 2);
        ctx.arc(bx, h - 11, 3.2, 0, Math.PI * 2);
        ctx.fill();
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
  });
}

export const nightWindowMaterials = [];

export function makeSmoothBuildingFacade(opts) {
  const {
    wallColor = '#e6cfb1',
    trimColor = '#734d30',
    brick = false,
    floors = 1,
    signText = '',
    signBg = '#422a1b',
    signFg = '#ffe7a8',
    doorColor = '#784829',
    winColor = '#7cb3cf',
    laundry = false,
    cinema = false,
    police = false
  } = opts;

  const W = 256;
  const H = floors === 2 ? 288 : 176;

  function paint(ctx, isNight) {
    ctx.fillStyle = wallColor;
    ctx.fillRect(0, 0, W, H);

    if (brick) {
      for (let r = 0; r < H / 16; r++) {
        const off = (r % 2) * 16;
        ctx.fillStyle = 'rgba(255,245,230,0.22)';
        ctx.fillRect(0, r * 16, W, 2);
        for (let c = -1; c < 9; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)';
          ctx.fillRect(c * 32 + off + 2, r * 16 + 2, 28, 12);
        }
      }
    } else {
      for (let y = 0; y < H; y += 16) {
        ctx.fillStyle = 'rgba(90,60,30,0.08)';
        ctx.fillRect(0, y + 14, W, 2);
      }
    }

    ctx.fillStyle = trimColor;
    ctx.fillRect(0, 0, 12, H);
    ctx.fillRect(W - 12, 0, 12, H);
    ctx.fillRect(0, 0, W, 10);
    ctx.fillStyle = '#85776b';
    ctx.fillRect(0, H - 14, W, 14);

    const wLit = isNight ? '#ffd275' : winColor;
    const wShine = isNight ? '#fff5cc' : '#c7e8fa';

    function drawWindow(wx, wy, ww, wh) {
      ctx.fillStyle = trimColor;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(wx - 4, wy - 4, ww + 8, wh + 8, 8) : ctx.rect(wx - 4, wy - 4, ww + 8, wh + 8);
      ctx.fill();
      ctx.fillStyle = wLit;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(wx, wy, ww, wh, 5) : ctx.rect(wx, wy, ww, wh);
      ctx.fill();
      if (laundry) {
        ctx.fillStyle = '#eef7f7';
        ctx.beginPath();
        ctx.arc(wx + ww / 2, wy + wh / 2, ww * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5fa4c7';
        ctx.beginPath();
        ctx.arc(wx + ww / 2, wy + wh / 2, ww * 0.22, 0, Math.PI * 2);
        ctx.fill();
      } else if (cinema) {
        ctx.fillStyle = '#c43b31';
        ctx.fillRect(wx + 5, wy + 5, ww - 10, wh - 10);
        ctx.fillStyle = '#fce095';
        ctx.fillRect(wx + 12, wy + 12, ww - 24, wh * 0.4);
      } else {
        ctx.fillStyle = wShine;
        ctx.fillRect(wx + 6, wy + 6, ww * 0.32, wh * 0.32);
        ctx.fillStyle = trimColor;
        ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
        ctx.fillRect(wx, wy + wh / 2 - 2, ww, 4);
      }
    }

    if (floors === 2) {
      ctx.fillStyle = trimColor;
      ctx.fillRect(0, 124, W, 14);
      [36, 104, 172].forEach((wx) => drawWindow(wx, 34, 48, 62));
    }

    const baseY = floors === 2 ? 148 : 24;

    if (signText) {
      ctx.fillStyle = trimColor;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(28, baseY, W - 56, 36, 10) : ctx.rect(28, baseY, W - 56, 36);
      ctx.fill();
      ctx.fillStyle = signBg;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(33, baseY + 5, W - 66, 26, 7) : ctx.rect(33, baseY + 5, W - 66, 26);
      ctx.fill();
      if (cinema) {
        ctx.fillStyle = isNight ? '#fff099' : '#fad87a';
        for (let bx = 42; bx < W - 42; bx += 16) {
          ctx.beginPath();
          ctx.arc(bx, baseY + 6, 2.5, 0, Math.PI * 2);
          ctx.arc(bx, baseY + 30, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = signFg;
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(signText, W / 2, baseY + 19);
    }

    const doorX = 100;
    const doorY = H - 80;
    ctx.fillStyle = trimColor;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(doorX - 4, doorY - 4, 64, 72, 14) : ctx.rect(doorX - 4, doorY - 4, 64, 72);
    ctx.fill();
    ctx.fillStyle = doorColor;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(doorX, doorY, 56, 68, 11) : ctx.rect(doorX, doorY, 56, 68);
    ctx.fill();
    ctx.fillStyle = wLit;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(doorX + 12, doorY + 10, 32, 24, 6) : ctx.rect(doorX + 12, doorY + 10, 32, 24);
    ctx.fill();
    ctx.fillStyle = '#f5d27a';
    ctx.beginPath();
    ctx.arc(doorX + 45, doorY + 42, 4, 0, Math.PI * 2);
    ctx.fill();

    drawWindow(28, H - 74, 52, 46);
    drawWindow(176, H - 74, 52, 46);

    if (police) {
      ctx.fillStyle = '#e0483e';
      ctx.beginPath();
      ctx.arc(W - 48, baseY + 18, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f7d86b';
      ctx.beginPath();
      ctx.arc(W / 2, baseY + 48, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Paint an emissive mask that ONLY illuminates the warm windows & marquee bulbs (so brick walls stay dark at night!)
  function paintEmissiveMask(ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);
    const drawMaskRect = (wx, wy, ww, wh) => {
      ctx.fillStyle = '#ffcf78';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(wx, wy, ww, wh, 5) : ctx.rect(wx, wy, ww, wh);
      ctx.fill();
    };
    if (floors === 2) {
      [36, 104, 172].forEach((wx) => drawMaskRect(wx, 34, 48, 62));
    }
    drawMaskRect(112, H - 70, 32, 24);
    drawMaskRect(28, H - 74, 52, 46);
    drawMaskRect(176, H - 74, 52, 46);
  }

  const dayTex = makeSmoothTexture(W, H, (ctx) => paint(ctx, false));
  const nightTex = makeSmoothTexture(W, H, (ctx) => paint(ctx, true));
  const emissiveTex = makeSmoothTexture(W, H, (ctx) => paintEmissiveMask(ctx));
  const normTex = makeNormalMapFromTexture(dayTex, brick ? 2.4 : 1.5);

  const mat = new THREE.MeshStandardMaterial({
    map: dayTex,
    normalMap: normTex,
    normalScale: new THREE.Vector2(0.75, 0.75),
    emissive: new THREE.Color('#ffbe5c'),
    emissiveMap: emissiveTex,
    emissiveIntensity: 0.0,
    roughness: 0.78,
    metalness: 0.06
  });
  nightWindowMaterials.push({ mat, dayTex, nightTex });
  return mat;
}

// ============================================================
// BESPOKE TEXTURES FOR 喫茶ロンド (EXTERIOR & INTERIOR)
// ============================================================

// Weathered antique brown-gray narrow brick tiles (Image 2 exterior 1F)
export const texRondoBrick = makeSmoothTexture(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#4e463e';
  ctx.fillRect(0, 0, w, h);
  const shades = ['#7d6d5d', '#6e5f51', '#8a7a68', '#63564a', '#756656', '#918374'];
  const rows = 14;
  const cols = 4;
  const rh = h / rows;
  const cw = w / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const idx = Math.abs(r * 7 + c * 3 + r * c) % shades.length;
      ctx.fillStyle = shades[idx];
      ctx.fillRect(c * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      // Subtle weathered highlight/stain
      ctx.fillStyle = (r + c) % 3 === 0 ? 'rgba(255,248,235,0.08)' : 'rgba(28,22,16,0.12)';
      ctx.fillRect(c * cw + off + 1.5, r * rh + 1.5, cw - 3, 3);
    }
  }
}, 2, 2);

export const texRondoBrickNormal = makeNormalMapFromTexture(texRondoBrick, 2.8);

// Weathered off-white / cream stucco for 喫茶ロンド 2F
export const texRondoStucco = makeSmoothTexture(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#ddd6c7';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) {
    const x = (i * 89) % w;
    const y = (i * 131) % h;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130,118,100,0.09)' : 'rgba(255,252,244,0.12)';
    ctx.beginPath();
    ctx.arc(x, y, 8 + (i % 14), 0, Math.PI * 2);
    ctx.fill();
  }
  // Subtle rain weathering near bottom
  const grad = ctx.createLinearGradient(0, h * 0.65, 0, h);
  grad.addColorStop(0, 'rgba(95,84,70,0)');
  grad.addColorStop(1, 'rgba(95,84,70,0.18)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, h * 0.65, w, h * 0.35);
}, 2, 1);

// Green & off-white striped vintage awning (Image 2)
export const texRondoAwning = makeSmoothTexture(256, 64, (ctx, w, h) => {
  const stripes = 12;
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f5e4e' : '#e6e2d5';
    ctx.fillRect(i * sw, 0, sw + 1, h);
  }
  // Soft vintage weathering gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(60,55,40,0.14)');
  grad.addColorStop(0.5, 'rgba(255,255,245,0.04)');
  grad.addColorStop(1, 'rgba(40,45,35,0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
});

// Protruding illuminated signbox: 「珈琲 / 喫茶 ロンド」 (Image 2)
export const texRondoSignbox = makeSmoothTexture(256, 256, (ctx, w, h) => {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#f4e6bf');
  grad.addColorStop(0.6, '#f6eed2');
  grad.addColorStop(1, '#e6d7ae');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle aged edge patina
  ctx.strokeStyle = 'rgba(138, 102, 54, 0.35)';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);

  // Bold retro brown Japanese typography
  ctx.fillStyle = '#5c3824';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 90px "M PLUS Rounded 1c", "Yu Gothic", sans-serif';
  ctx.fillText('珈琲', w / 2, h * 0.40);

  ctx.font = '800 38px "M PLUS Rounded 1c", "Yu Gothic", sans-serif';
  ctx.fillText('喫茶 ロンド', w / 2, h * 0.77);
});

// Geometric amber / olive-green stained glass transom (Image 2 & 3)
export const texRondoStainedGlass = makeSmoothTexture(256, 96, (ctx, w, h) => {
  ctx.fillStyle = '#2d2116';
  ctx.fillRect(0, 0, w, h);
  const cols = ['#c78d36', '#7b8c42', '#d9ad48', '#8d6428', '#6b823f', '#e0b95a'];
  const cellW = 42;
  for (let i = 0; i < 6; i++) {
    const cx = 22 + i * cellW;
    const cy = h / 2;
    // Upper & lower triangles
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.moveTo(cx, 6);
    ctx.lineTo(cx + 18, cy);
    ctx.lineTo(cx, h - 6);
    ctx.lineTo(cx - 18, cy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#332417';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Side panes
    ctx.fillStyle = cols[(i + 2) % cols.length];
    ctx.fillRect(cx + 18, 6, 6, h - 12);
    ctx.strokeRect(cx + 18, 6, 6, h - 12);
  }
  // Soft inner glass sheen
  const sheen = ctx.createLinearGradient(0, 0, 0, h);
  sheen.addColorStop(0, 'rgba(255,248,210,0.22)');
  sheen.addColorStop(1, 'rgba(255,210,120,0.06)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
});

// Chalkboard A-Frame Menu (Image 2)
export const texRondoMenuBoard = makeSmoothTexture(192, 256, (ctx, w, h) => {
  ctx.fillStyle = '#24292b';
  ctx.fillRect(0, 0, w, h);
  // Subtle chalk smudge
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fillRect(10, 10, w - 20, h - 20);

  ctx.fillStyle = '#f2efe6';
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('メニュー', w / 2, 34);
  ctx.strokeStyle = 'rgba(242,239,230,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(26, 48);
  ctx.lineTo(w - 26, 48);
  ctx.stroke();

  const items = [
    ['ブレンド珈琲', '450'],
    ['ウインナー珈琲', '500'],
    ['クリームソーダ', '550'],
    ['ナポリタン', '750'],
    ['自家製カレー', '800'],
    ['プリンパフェ', '650'],
    ['厚切りトースト', '400']
  ];
  ctx.font = 'bold 14px sans-serif';
  items.forEach(([name, price], i) => {
    const y = 76 + i * 24;
    ctx.textAlign = 'left';
    ctx.fillText(name, 16, y);
    ctx.textAlign = 'right';
    ctx.fillText(price, w - 16, y);
  });
});

// Interior warm ochre/mustard textured wallpaper (Image 1)
export const texRondoWallpaper = makeSmoothTexture(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#c8aa66';
  ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(130,95,42,0.12)' : 'rgba(255,244,205,0.09)';
    ctx.fillRect(x, 0, 2, h);
  }
  for (let i = 0; i < 140; i++) {
    const x = (i * 53) % w;
    const y = (i * 97) % h;
    ctx.fillStyle = 'rgba(110,78,34,0.07)';
    ctx.fillRect(x, y, 2, 18);
  }
}, 4, 2);

// Interior rich dark walnut floorboards (Images 1 & 3)
export const texRondoFloorDark = makeSmoothTexture(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#3b2414';
  ctx.fillRect(0, 0, w, h);
  const planks = ['#5e3c23', '#52331d', '#684429', '#4a2d19', '#613e24'];
  const cols = 8;
  const cw = w / cols;
  for (let c = 0; c < cols; c++) {
    ctx.fillStyle = planks[c % planks.length];
    ctx.fillRect(c * cw + 1, 0, cw - 2, h);
    // Plank joints
    const jointY = ((c * 73) % 180) + 30;
    ctx.fillStyle = 'rgba(24,12,5,0.55)';
    ctx.fillRect(c * cw, jointY, cw, 2);
    // Subtle warm patina sheen
    ctx.fillStyle = 'rgba(255,220,170,0.05)';
    ctx.fillRect(c * cw + 3, 0, 4, h);
  }
}, 4, 6);

export const texRondoFloorNormal = makeNormalMapFromTexture(texRondoFloorDark, 1.8);

// Vintage wooden TOILET door (Image 1)
export const texToiletDoor = makeSmoothTexture(192, 320, (ctx, w, h) => {
  ctx.fillStyle = '#5c3922';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#3b2213';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);
  // Inset panels
  ctx.fillStyle = '#6b4429';
  ctx.fillRect(26, 28, w - 52, 124);
  ctx.fillRect(26, 174, w - 52, 118);
  ctx.strokeStyle = '#3e2414';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 28, w - 52, 124);
  ctx.strokeRect(26, 174, w - 52, 118);
  // White "TOILET" plaque
  ctx.fillStyle = '#f5eedf';
  ctx.fillRect(w / 2 - 36, 72, 72, 24);
  ctx.strokeStyle = '#5c3922';
  ctx.lineWidth = 2;
  ctx.strokeRect(w / 2 - 36, 72, 72, 24);
  ctx.fillStyle = '#3b2416';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TOILET', w / 2, 85);
  // Brass handle
  ctx.fillStyle = '#d9b566';
  ctx.fillRect(20, 162, 18, 6);
});

// Vintage pendulum wall clock face (Image 1)
export const texClockFace = makeSmoothTexture(128, 128, (ctx, w, h) => {
  ctx.fillStyle = '#f2e8cf';
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a321e';
  ctx.lineWidth = 5;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = '#2e2014';
    ctx.beginPath();
    ctx.arc(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44, i % 3 === 0 ? 4 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#1f160e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(64 - 16, 64 - 22);
  ctx.moveTo(64, 64);
  ctx.lineTo(64 + 28, 64 - 10);
  ctx.stroke();
});

// Nostalgic oil painting canvas generator (Image 1)
export function makePaintingTexture(variant = 0) {
  return makeSmoothTexture(160, 128, (ctx, w, h) => {
    const skies = ['#a8c2bd', '#d4b587', '#9ab0b8'];
    const hills = ['#4c6947', '#5f5236', '#3d594c'];
    const grounds = ['#736342', '#8a6d46', '#5e6b47'];
    ctx.fillStyle = skies[variant % 3];
    ctx.fillRect(0, 0, w, h * 0.52);
    ctx.fillStyle = hills[variant % 3];
    ctx.beginPath();
    ctx.moveTo(0, h * 0.55);
    ctx.quadraticCurveTo(w * 0.35, h * 0.25, w * 0.7, h * 0.48);
    ctx.lineTo(w, h * 0.38);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = grounds[variant % 3];
    ctx.fillRect(0, h * 0.65, w, h * 0.35);
    // Warm cottage or river highlight
    ctx.fillStyle = '#e8d7b0';
    ctx.fillRect(w * 0.56, h * 0.46, 22, 18);
    ctx.fillStyle = '#8c4433';
    ctx.beginPath();
    ctx.moveTo(w * 0.53, h * 0.46);
    ctx.lineTo(w * 0.63, h * 0.36);
    ctx.lineTo(w * 0.73, h * 0.46);
    ctx.closePath();
    ctx.fill();
  });
}

// Densely packed LP vinyl record spines texture (Image 1 & 3)
export const texVinylSpines = makeSmoothTexture(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#241810';
  ctx.fillRect(0, 0, w, h);
  const cols = ['#d9cfb8', '#8c4234', '#466178', '#c9a65b', '#e6dfd1', '#546e52', '#a87d4f', '#3c3936'];
  for (let row = 0; row < 3; row++) {
    const ry = row * 84 + 6;
    let x = 6;
    let idx = row * 17;
    while (x < w - 10) {
      const sw = 5 + (idx % 5);
      ctx.fillStyle = cols[idx % cols.length];
      ctx.fillRect(x, ry + (idx % 6), sw - 1, 74 - (idx % 6));
      x += sw;
      idx++;
    }
    ctx.fillStyle = '#3b2415';
    ctx.fillRect(0, ry + 75, w, 9);
  }
});

