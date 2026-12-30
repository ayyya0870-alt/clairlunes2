import { WORLD_W, WORLD_H } from './state.js';
import {
  PAL,
  hash2,
  inkRect,
  inkRoundRect,
  drawDropShadow,
  drawStripedAwning,
  drawSignboard,
  drawWindow,
  drawInkTree
} from './palette.js';
import {
  BUILDINGS,
  TRACK_POINTS,
  samplePolyline,
  PARK_GAZEBO,
  PARK_FOUNTAIN,
  BRICK_TUNNEL,
  TREES,
  STREETLAMPS,
  UTILITY_POLES,
  WIRE_LINKS,
  PARKED_PROPS
} from './worldData.js';
import { drawProtagonist2D, drawNPC2D, drawParkedProp } from './sprites.js';

export function createTownRenderer() {
  // Pre-render static ground, cobblestone streets, boardwalks, dirt paths & railroad bed for blazing 60 FPS!
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = WORLD_W;
  bgCanvas.height = WORLD_H;
  const bg = bgCanvas.getContext('2d');

  // 1. Muted warm sage-olive storybook meadow grass
  bg.fillStyle = PAL.grassBase;
  bg.fillRect(0, 0, WORLD_W, WORLD_H);

  // Soft painterly dappled grass patches (calm, zero noise!)
  for (let i = 0; i < 240; i++) {
    const gx = hash2(i, 1, 7) * WORLD_W;
    const gy = hash2(i, 2, 7) * WORLD_H;
    const gr = 28 + hash2(i, 3, 7) * 58;
    bg.fillStyle = i % 2 === 0 ? 'rgba(158, 184, 114, 0.35)' : 'rgba(116, 144, 80, 0.25)';
    bg.beginPath();
    bg.ellipse(gx, gy, gr, gr * 0.68, 0, 0, Math.PI * 2);
    bg.fill();
  }
  // Tiny scattered ink grass tufts & delicate wildflowers
  for (let i = 0; i < 220; i++) {
    const gx = hash2(i, 4, 13) * WORLD_W;
    const gy = hash2(i, 5, 13) * WORLD_H;
    bg.strokeStyle = 'rgba(65, 92, 46, 0.5)';
    bg.lineWidth = 1.4;
    bg.beginPath();
    bg.moveTo(gx - 4, gy);
    bg.lineTo(gx - 6, gy - 5);
    bg.moveTo(gx, gy);
    bg.lineTo(gx, gy - 6);
    bg.moveTo(gx + 4, gy);
    bg.lineTo(gx + 6, gy - 4);
    bg.stroke();
    if (i % 5 === 0) {
      bg.fillStyle = i % 10 === 0 ? '#f5e8a6' : '#f7f4e8';
      bg.beginPath();
      bg.arc(gx + 2, gy - 6, 2.2, 0, Math.PI * 2);
      bg.fill();
    }
  }

  // 2. Warm sandy dirt yards (NW residential yards, SE yards, SW park paths)
  function drawDirtPatch(x, y, w, h, r = 18) {
    bg.fillStyle = PAL.dirtBase;
    bg.beginPath();
    if (bg.roundRect) bg.roundRect(x, y, w, h, r);
    else bg.rect(x, y, w, h);
    bg.fill();
    bg.strokeStyle = PAL.dirtEdge;
    bg.lineWidth = 2;
    bg.stroke();
  }
  drawDirtPatch(0, 0, 1055, 420, 0);
  // Park curving warm dirt footpaths
  bg.strokeStyle = PAL.dirtBase;
  bg.lineWidth = 52;
  bg.lineCap = 'round';
  bg.lineJoin = 'round';
  bg.beginPath();
  bg.moveTo(385, 975);
  bg.lineTo(385, 1440);
  bg.moveTo(110, 1255);
  bg.lineTo(740, 1255);
  bg.stroke();
  // Park Gazebo plaza circle
  bg.fillStyle = PAL.dirtBase;
  bg.beginPath();
  bg.arc(PARK_GAZEBO.x, PARK_GAZEBO.y, 112, 0, Math.PI * 2);
  bg.fill();

  // Tunnel dirt approach path (connecting N-S road through tunnel to NE riverfront!)
  bg.strokeStyle = PAL.dirtBase;
  bg.lineWidth = 74;
  bg.beginPath();
  bg.moveTo(1180, 445);
  bg.quadraticCurveTo(1380, 445, 1465, 360);
  bg.quadraticCurveTo(1560, 260, 1740, 225);
  bg.stroke();

  // 3. Cobblestone Streets helper
  function drawCobbleRoad(x, y, w, h) {
    bg.fillStyle = PAL.cobbleBase;
    bg.fillRect(x, y, w, h);

    // Subtle stone courses (calm, low-contrast Old Sacramento stone paving!)
    const rowH = 14;
    const colW = 24;
    bg.strokeStyle = 'rgba(105, 96, 86, 0.42)';
    bg.lineWidth = 1;
    for (let r = 0; r < h / rowH; r++) {
      const ry = y + r * rowH;
      const off = (r % 2) * (colW / 2);
      for (let c = -1; c <= w / colW + 1; c++) {
        const rx = x + c * colW + off;
        if (rx + colW < x || rx > x + w) continue;
        const v = hash2(c + 50, r + 50, 77);
        bg.fillStyle = v > 0.66 ? PAL.cobbleLight : v < 0.33 ? PAL.cobbleDark : PAL.cobbleBase;
        const cx = Math.max(x, rx + 1);
        const cw = Math.min(x + w, rx + colW - 1) - cx;
        if (cw > 2) {
          bg.fillRect(cx, ry + 1, cw, Math.min(rowH - 2, y + h - ry - 1));
          bg.strokeRect(cx, ry + 1, cw, Math.min(rowH - 2, y + h - ry - 1));
        }
      }
    }
    // Crisp dark curb edge lines
    bg.strokeStyle = PAL.inkSoft;
    bg.lineWidth = 2.2;
    bg.strokeRect(x, y, w, h);
  }

  // Main N-S Avenue, Main E-W Avenue, Upper-West Street, SE Cross Street
  drawCobbleRoad(0, 415, 1065, 92);
  drawCobbleRoad(0, 865, WORLD_W, 110);
  drawCobbleRoad(1055, 0, 130, WORLD_H);
  drawCobbleRoad(1185, 1265, 815, 76);

  // Clean intersection overlap patch (so curb lines don't cut across the intersection!)
  bg.fillStyle = PAL.cobbleBase;
  bg.fillRect(1058, 868, 124, 104);
  bg.fillRect(1052, 418, 16, 86);

  // 4. Raised Wooden Plank Boardwalks (Signature Old Sacramento streetscape!)
  function drawBoardwalk(x, y, w, h, vertical = false) {
    bg.fillStyle = PAL.boardwalk;
    bg.fillRect(x, y, w, h);
    bg.strokeStyle = PAL.boardwalkDark;
    bg.lineWidth = 1.2;
    if (!vertical) {
      for (let py = y + 9; py < y + h; py += 9) {
        bg.beginPath();
        bg.moveTo(x, py);
        bg.lineTo(x + w, py);
        bg.stroke();
      }
      for (let px = x + 48; px < x + w; px += 48) {
        const shift = ((px / 48) % 2) * 9;
        for (let py = y + shift; py < y + h; py += 18) {
          bg.beginPath();
          bg.moveTo(px, py);
          bg.lineTo(px, Math.min(y + h, py + 9));
          bg.stroke();
        }
      }
    } else {
      for (let px = x + 9; px < x + w; px += 9) {
        bg.beginPath();
        bg.moveTo(px, y);
        bg.lineTo(px, y + h);
        bg.stroke();
      }
    }
    // Raised boardwalk curb edge shadow
    bg.fillStyle = PAL.boardwalkDark;
    bg.fillRect(x, y + h - 5, w, 5);
    bg.strokeStyle = PAL.ink;
    bg.lineWidth = 2;
    bg.strokeRect(x, y, w, h);
  }

  // West boardwalk (under West houses & 喫茶ロンド)
  drawBoardwalk(0, 800, 1052, 65);
  // East Shopping Street continuous boardwalk (under all 6 shops including ODDITIES & ANTIQUES!)
  drawBoardwalk(1188, 800, WORLD_W - 1188, 65);
  // Side wooden boardwalk along N-S avenue beside shops
  drawBoardwalk(1188, 550, 56, 255, true);

  // 5. NE Railroad Embankment & Curved Wooden Railroad Tracks (for Steam Locomotive!)
  bg.save();
  // Gravel ballast bed
  bg.strokeStyle = '#9e9280';
  bg.lineWidth = 42;
  bg.lineCap = 'round';
  bg.lineJoin = 'round';
  bg.beginPath();
  TRACK_POINTS.forEach((p, idx) => (idx === 0 ? bg.moveTo(p.x, p.y) : bg.lineTo(p.x, p.y)));
  bg.stroke();

  // Wooden railroad ties (sleepers)
  for (let i = 0; i <= 95; i++) {
    const pt = samplePolyline(TRACK_POINTS, i / 95);
    bg.save();
    bg.translate(pt.x, pt.y);
    bg.rotate(pt.angle);
    inkRect(bg, -3, -17, 6, 34, '#6e4e34', 1.2);
    bg.restore();
  }
  // Twin steel rails
  [-10, 10].forEach((offset) => {
    bg.strokeStyle = '#525861';
    bg.lineWidth = 3.2;
    bg.beginPath();
    for (let i = 0; i <= 95; i++) {
      const pt = samplePolyline(TRACK_POINTS, i / 95);
      const nx = -Math.sin(pt.angle) * offset;
      const ny = Math.cos(pt.angle) * offset;
      if (i === 0) bg.moveTo(pt.x + nx, pt.y + ny);
      else bg.lineTo(pt.x + nx, pt.y + ny);
    }
    bg.stroke();
    bg.strokeStyle = '#c9cfd6';
    bg.lineWidth = 1;
    bg.stroke();
  });
  bg.restore();

  // 6. NW Residential Yard Fences (white picket & warm wood fences from the reference image!)
  BUILDINGS.forEach((b) => {
    if (!b.fence) return;
    const f = b.fence;
    const postCol = f.style === 'white' ? '#ece6d8' : '#a88158';
    bg.strokeStyle = PAL.ink;
    bg.lineWidth = 1.6;
    // Left, right, bottom fence strips (leaving gate opening at front door)
    const gateX = b.x + b.w / 2;
    const drawFenceSeg = (x1, y1, x2, y2) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.max(2, Math.floor(len / 11));
      for (let i = 0; i <= steps; i++) {
        const px = x1 + ((x2 - x1) * i) / steps;
        const py = y1 + ((y2 - y1) * i) / steps;
        inkRect(bg, px - 3, py - 14, 6, 16, postCol, 1.3);
      }
      bg.fillStyle = postCol;
      bg.fillRect(Math.min(x1, x2), Math.min(y1, y2) - 8, Math.abs(x2 - x1) || 4, Math.abs(y2 - y1) || 4);
    };
    drawFenceSeg(f.x, f.y, f.x, f.y + f.h);
    drawFenceSeg(f.x + f.w, f.y, f.x + f.w, f.y + f.h);
    drawFenceSeg(f.x, f.y + f.h, gateX - 24, f.y + f.h);
    drawFenceSeg(gateX + 24, f.y + f.h, f.x + f.w, f.y + f.h);
  });

  // 7. Park Benches (static ink-outlined benches in SW Park & far river bank)
  const parkBenches = [
    { x: 255, y: 1125 },
    { x: 545, y: 1125 },
    { x: 240, y: 1385 },
    { x: 545, y: 1385 },
    { x: 1515, y: 525 },
    { x: 1965, y: 78 }
  ];
  parkBenches.forEach(({ x, y }) => {
    drawDropShadow(bg, x - 34, y + 4, 68, 14, 6);
    inkRect(bg, x - 32, y - 10, 64, 12, '#996d45', 1.8);
    inkRect(bg, x - 32, y - 20, 64, 9, '#b08256', 1.8);
    inkRect(bg, x - 26, y + 2, 6, 7, '#4a3525', 1.4);
    inkRect(bg, x + 20, y + 2, 6, 7, '#4a3525', 1.4);
  });

  // Small rustic wooden shed behind shopping street (NE hill)
  drawDropShadow(bg, 1595, 510, 125, 42, 8);
  inkRect(bg, 1600, 480, 115, 68, '#7a593d', 2);
  bg.fillStyle = '#5c412a';
  bg.beginPath();
  bg.moveTo(1592, 485);
  bg.lineTo(1655, 445);
  bg.lineTo(1725, 485);
  bg.closePath();
  bg.fill();
  bg.strokeStyle = PAL.ink;
  bg.lineWidth = 2;
  bg.stroke();

  // ============================================================
  // ANIMATED RIVER + WOODEN FOOTBRIDGE + RIVERFRONT BOARDWALK
  // ============================================================
  function drawRiverAndBridge(ctx, now, timeIndex) {
    ctx.save();
    // River channel polygon (diagonal NW -> SE across upper right!)
    ctx.beginPath();
    ctx.moveTo(1430, -20);
    ctx.quadraticCurveTo(1680, 150, 1980, 275);
    ctx.quadraticCurveTo(2220, 365, 2440, 365);
    ctx.lineTo(2440, 225);
    ctx.quadraticCurveTo(2220, 225, 1990, 130);
    ctx.quadraticCurveTo(1740, 25, 1615, -20);
    ctx.closePath();

    // Sandy bank outline
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#c4b08b';
    ctx.stroke();

    // Water fill tuned by time of day
    const waterFill = timeIndex === 2 ? '#29486b' : timeIndex === 1 ? '#5c7c96' : PAL.riverDeep;
    ctx.fillStyle = waterFill;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();

    // Clip animated ripples & stepping rocks inside river
    ctx.clip();

    // Soft animated ripple dashes moving downstream
    const rippleCol = timeIndex === 2 ? 'rgba(180, 212, 245, 0.4)' : 'rgba(222, 244, 252, 0.58)';
    ctx.strokeStyle = rippleCol;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    const drift = (now * 0.03) % 70;
    for (let i = 0; i < 24; i++) {
      const rx = 1480 + ((i * 55 + drift) % 980);
      const ry = 20 + (rx - 1480) * 0.34 + Math.sin(i * 2.3) * 42;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 22, ry + 7);
      ctx.stroke();
    }

    // Smooth rounded river rocks with delicate white foam rings!
    const riverRocks = [
      { x: 1625, y: 82, r: 13 },
      { x: 1665, y: 118, r: 10 },
      { x: 2015, y: 245, r: 14 },
      { x: 2060, y: 268, r: 11 },
      { x: 2210, y: 295, r: 12 }
    ];
    riverRocks.forEach((rk, i) => {
      const pulse = (now * 0.0007 + i * 0.25) % 1;
      ctx.strokeStyle = `rgba(235, 250, 255, ${(1 - pulse) * 0.7})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(rk.x, rk.y, rk.r + 3 + pulse * 10, rk.r * 0.65 + 2 + pulse * 6, 0.3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#9ca0a6';
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(rk.x, rk.y, rk.r, rk.r * 0.68, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();

    // Far-bank Wooden Riverfront Promenade & Walkable Wooden Footbridge (matching image!)
    ctx.save();
    // Wooden footbridge crossing diagonally over the river at (1770, 200) -> (1890, 95)
    ctx.translate(1825, 165);
    ctx.rotate(-0.62);
    drawDropShadow(ctx, -95, -24, 190, 56, 6);
    inkRect(ctx, -95, -28, 190, 56, PAL.boardwalk, 2.2);
    for (let px = -84; px <= 84; px += 12) {
      ctx.strokeStyle = PAL.boardwalkDark;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(px, -27);
      ctx.lineTo(px, 27);
      ctx.stroke();
    }
    // Bridge wooden railings & posts
    inkRect(ctx, -95, -34, 190, 8, PAL.boardwalkLight, 1.8);
    inkRect(ctx, -95, 26, 190, 8, PAL.boardwalkLight, 1.8);
    for (let px = -88; px <= 88; px += 44) {
      inkRect(ctx, px - 4, -37, 8, 13, PAL.woodDark, 1.6);
      inkRect(ctx, px - 4, 24, 8, 13, PAL.woodDark, 1.6);
    }
    ctx.restore();

    // Far-bank wooden boardwalk running SE along the trees
    ctx.save();
    ctx.translate(2155, 200);
    ctx.rotate(0.32);
    inkRect(ctx, -185, -20, 390, 38, PAL.boardwalk, 2);
    for (let px = -175; px <= 195; px += 14) {
      ctx.strokeStyle = PAL.boardwalkDark;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px, -19);
      ctx.lineTo(px, 17);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ============================================================
  // BUILDING ILLUSTRATORS (Old Sacramento Storybook Ink Style!)
  // ============================================================
  function drawPitchedRoof(ctx, x, y, w, roofH, fill, ridgeCol) {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + roofH);
    ctx.lineTo(x + 16, y);
    ctx.lineTo(x + w - 16, y);
    ctx.lineTo(x + w + 10, y + roofH);
    ctx.closePath();
    ctx.fill();

    // Subtle shingle rows
    ctx.strokeStyle = 'rgba(35, 24, 16, 0.28)';
    ctx.lineWidth = 1.3;
    for (let ry = y + 12; ry < y + roofH; ry += 12) {
      ctx.beginPath();
      ctx.moveTo(x - 4, ry);
      ctx.lineTo(x + w + 4, ry);
      ctx.stroke();
    }
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + roofH);
    ctx.lineTo(x + 16, y);
    ctx.lineTo(x + w - 16, y);
    ctx.lineTo(x + w + 10, y + roofH);
    ctx.closePath();
    ctx.stroke();

    // Ridge beam
    inkRect(ctx, x + 14, y - 3, w - 28, 6, ridgeCol || fill, 1.8);
    ctx.restore();
  }

  function drawGableRoof(ctx, x, y, w, roofH, fill) {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + roofH);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w + 10, y + roofH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(35, 24, 16, 0.28)';
    ctx.lineWidth = 1.3;
    for (let ry = y + 14; ry < y + roofH; ry += 12) {
      const f = (ry - y) / roofH;
      const half = (w / 2 + 6) * f;
      ctx.beginPath();
      ctx.moveTo(x + w / 2 - half, ry);
      ctx.lineTo(x + w / 2 + half, ry);
      ctx.stroke();
    }
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + roofH);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w + 10, y + roofH);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  function drawBuilding(ctx, b, isNight, now, glowList) {
    const x = b.x;
    const bottomY = b.y;
    const w = b.w;
    const h = b.h;
    const topY = bottomY - h;

    // Ground drop shadow
    drawDropShadow(ctx, x - 6, bottomY - 12, w + 16, 20, 8);

    if (b.type === 'rondo') {
      // ---- 喫茶ロンド (Exact photo + illustration details, same width as other shops!) ----
      const roofH = 92;
      const wallY = topY + roofH;
      const wallH = bottomY - wallY;

      // Brick/stone body
      inkRect(ctx, x, wallY, w, wallH, PAL.brickRondo, 2.2);
      // Subtle antique brick lines
      ctx.strokeStyle = 'rgba(45, 33, 25, 0.22)';
      ctx.lineWidth = 1;
      for (let by = wallY + 10; by < bottomY; by += 10) {
        ctx.beginPath();
        ctx.moveTo(x + 2, by);
        ctx.lineTo(x + w - 2, by);
        ctx.stroke();
      }
      // Dark charcoal slate pitched roof
      drawPitchedRoof(ctx, x, topY, w, roofH, '#485059', '#383f47');
      // Brick chimney on right + gentle rising smoke!
      inkRect(ctx, x + w - 42, topY + 12, 22, 34, PAL.brickRed, 2);
      for (let i = 0; i < 3; i++) {
        const t = (now * 0.00045 + i * 0.33) % 1;
        ctx.fillStyle = `rgba(242, 238, 228, ${(1 - t) * 0.55})`;
        ctx.beginPath();
        ctx.arc(x + w - 28 + t * 26 + Math.sin(t * 5) * 4, topY + 6 - t * 44, 6 + t * 10, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2F twin windows under eaves
      drawWindow(ctx, x + 28, wallY + 8, 36, 28, isNight);
      drawWindow(ctx, x + w - 64, wallY + 8, 36, 28, isNight);

      // 「喫茶 ロンド」 fascia sign
      drawSignboard(ctx, x + 28, wallY + 42, w - 56, 24, '喫茶 ロンド', '#4a3220', '#f7ebd2', 13);

      // Green & white striped scalloped awning!
      drawStripedAwning(ctx, x + 4, wallY + 70, w - 8, 22, '#2f5e4e', '#eee7d6', 10);

      // Wooden double entrance door with amber/olive stained glass transom!
      const doorX = x + 64;
      const doorY = bottomY - 58;
      inkRect(ctx, doorX - 2, doorY - 12, 64, 70, '#4f331e', 2);
      // Stained glass transom
      const stCols = ['#c78d36', '#7b8c42', '#d9ad48', '#6b823f'];
      for (let s = 0; s < 4; s++) {
        inkRect(ctx, doorX + s * 15, doorY - 10, 15, 10, isNight ? '#ffd573' : stCols[s], 1.2);
      }
      inkRect(ctx, doorX, doorY, 30, 56, '#754d2d', 1.8);
      inkRect(ctx, doorX + 30, doorY, 30, 56, '#754d2d', 1.8);
      inkRect(ctx, doorX + 5, doorY + 6, 20, 26, isNight ? '#ffd878' : '#63523c', 1.4);
      inkRect(ctx, doorX + 35, doorY + 6, 20, 26, isNight ? '#ffd878' : '#63523c', 1.4);
      // Brass handles
      ctx.fillStyle = '#e0bc63';
      ctx.fillRect(doorX + 24, doorY + 26, 4, 10);
      ctx.fillRect(doorX + 32, doorY + 26, 4, 10);

      // Chalkboard A-frame menu on the left!
      inkRect(ctx, x + 18, bottomY - 40, 28, 36, '#8f6239', 1.8);
      inkRect(ctx, x + 22, bottomY - 36, 20, 26, '#282d30', 1.2);
      ctx.fillStyle = '#f2ede2';
      ctx.fillRect(x + 25, bottomY - 31, 14, 2);
      ctx.fillRect(x + 25, bottomY - 25, 11, 2);
      ctx.fillRect(x + 25, bottomY - 19, 13, 2);

      // Glass food sample showcase on the right!
      inkRect(ctx, x + w - 58, bottomY - 48, 44, 38, '#5c3c24', 1.8);
      inkRect(ctx, x + w - 54, bottomY - 44, 36, 30, isNight ? '#ffe9b0' : '#e6dcc5', 1.2);
      // Mini food plates (Napolitan, curry, parfait)
      ctx.fillStyle = '#d95830';
      ctx.beginPath();
      ctx.arc(x + w - 45, bottomY - 35, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a451d';
      ctx.beginPath();
      ctx.arc(x + w - 28, bottomY - 35, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f0b848';
      ctx.beginPath();
      ctx.arc(x + w - 44, bottomY - 21, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5d6';
      ctx.fillRect(x + w - 31, bottomY - 27, 6, 10);

      // Protruding illuminated signbox 「珈琲 喫茶ロンド」 on the right wall!
      const sx = x + w - 4;
      const sy = wallY + 72;
      inkRect(ctx, sx, sy, 42, 46, isNight ? '#ffebb0' : '#f2e6c7', 2);
      ctx.fillStyle = '#573620';
      ctx.font = '800 15px "M PLUS Rounded 1c", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('珈琲', sx + 21, sy + 20);
      ctx.font = '800 8px "M PLUS Rounded 1c", sans-serif';
      ctx.fillText('喫茶ロンド', sx + 21, sy + 36);

      if (isNight) {
        glowList.push({ x: doorX + 30, y: doorY + 12, r: 95 });
        glowList.push({ x: sx + 21, y: sy + 23, r: 65 });
      }
      return;
    }

    if (b.type === 'shop-parapet') {
      // Old Sacramento flat-roof false-front brick/stucco parapet shop!
      const parapetH = 54;
      // Flat rooftop recess
      inkRect(ctx, x, topY, w, parapetH, b.parapetCol, 2.2);
      inkRect(ctx, x + 8, topY + 8, w - 16, parapetH - 14, '#cfc3ab', 1.4);
      // Decorative cornice trim
      inkRect(ctx, x - 4, topY + parapetH - 6, w + 8, 10, '#e6dcc6', 2);

      // Main 2-story storefront wall
      const wallY = topY + parapetH + 4;
      const wallH = bottomY - wallY;
      inkRect(ctx, x, wallY, w, wallH, b.wallCol, 2.2);

      // Arched 2nd-story windows
      drawWindow(ctx, x + 22, wallY + 14, 34, 42, isNight, true);
      drawWindow(ctx, x + w / 2 - 17, wallY + 14, 34, 42, isNight, true);
      drawWindow(ctx, x + w - 56, wallY + 14, 34, 42, isNight, true);

      // Vintage fascia signboard
      drawSignboard(ctx, x + 12, wallY + 64, w - 24, 24, b.signText, '#3b291c', '#f7ebd2', 11);

      // Striped awning
      drawStripedAwning(ctx, x + 6, wallY + 92, w - 12, 22, b.awningCol, '#f0e9d8', 9);

      // Storefront display windows & wooden door
      inkRect(ctx, x + 14, bottomY - 56, 48, 42, isNight ? '#ffd573' : '#738d9c', 1.8);
      inkRect(ctx, x + w - 62, bottomY - 56, 48, 42, isNight ? '#ffd573' : '#738d9c', 1.8);
      inkRect(ctx, x + w / 2 - 18, bottomY - 56, 36, 56, '#6e492c', 2);
      inkRect(ctx, x + w / 2 - 12, bottomY - 50, 24, 24, isNight ? '#ffd573' : '#65808f', 1.4);

      // Shop-specific sidewalk details!
      if (b.extra === 'books') {
        inkRect(ctx, x + 16, bottomY - 12, 42, 16, '#8f653e', 1.6);
        ['#b55245', '#4c7a96', '#d6b35c', '#5e8c58'].forEach((c, i) => {
          inkRect(ctx, x + 20 + i * 9, bottomY - 16, 7, 10, c, 1);
        });
      } else if (b.extra === 'cafe') {
        // Bistro round table & 2 chairs on boardwalk
        inkRoundRect(ctx, x + w - 58, bottomY + 14, 28, 22, 11, '#b0865c', 1.8);
        inkRoundRect(ctx, x + w - 74, bottomY + 18, 12, 14, 4, '#7d5939', 1.5);
        inkRoundRect(ctx, x + w - 26, bottomY + 18, 12, 14, 4, '#7d5939', 1.5);
      } else if (b.extra === 'records') {
        inkRect(ctx, x + 14, bottomY - 12, 46, 15, '#785233', 1.6);
        ctx.fillStyle = '#232024';
        ctx.beginPath();
        ctx.arc(x + 28, bottomY - 26, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d96b38';
        ctx.beginPath();
        ctx.arc(x + 28, bottomY - 26, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isNight) glowList.push({ x: x + w / 2, y: bottomY - 25, r: 90 });
      return;
    }

    if (b.type === 'shop-gable-wood' || b.type === 'shop-gable-flower' || b.type === 'shop-antiques') {
      // Old Sacramento Gable-Roof Wooden / Brick / Antique Shops (including ODDITIES & ANTIQUES!)
      const roofH = 92;
      const wallY = topY + roofH;
      const wallH = bottomY - wallY;

      inkRect(ctx, x, wallY, w, wallH, b.wallCol, 2.2);
      // Clapboard or weathered timber horizontal planks
      ctx.strokeStyle = 'rgba(38, 26, 16, 0.25)';
      ctx.lineWidth = 1.1;
      for (let py = wallY + 10; py < bottomY; py += 10) {
        ctx.beginPath();
        ctx.moveTo(x + 2, py);
        ctx.lineTo(x + w - 2, py);
        ctx.stroke();
      }

      drawGableRoof(ctx, x, topY, w, roofH, b.roofCol);

      // Upper gable window
      drawWindow(ctx, x + w / 2 - 18, topY + roofH - 36, 36, 30, isNight);

      if (b.type === 'shop-gable-flower') {
        drawSignboard(ctx, x + 22, wallY + 14, w - 44, 22, b.signText, '#593b25', '#fff0c7', 11);
        drawStripedAwning(ctx, x + 6, wallY + 42, w - 12, 22, b.awningCol, '#f2ead8', 8);
        inkRect(ctx, x + w / 2 - 18, bottomY - 56, 36, 56, '#754d2d', 1.8);
        drawWindow(ctx, x + 16, bottomY - 54, 40, 34, isNight);
        drawWindow(ctx, x + w - 56, bottomY - 54, 40, 34, isNight);
        // Overflowing colorful flower pots along boardwalk!
        const flCols = ['#d95c6a', '#f2cf5c', '#c978d9', '#f28c4b', '#f7f4e8'];
        for (let i = 0; i < 6; i++) {
          const fx = x + 14 + i * 26;
          inkRect(ctx, fx, bottomY - 4, 18, 12, '#a35d3d', 1.4);
          ctx.fillStyle = '#4e8544';
          ctx.beginPath();
          ctx.arc(fx + 9, bottomY - 8, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = PAL.ink;
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = flCols[i % flCols.length];
          ctx.beginPath();
          ctx.arc(fx + 6, bottomY - 11, 4, 0, Math.PI * 2);
          ctx.arc(fx + 13, bottomY - 9, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (b.type === 'shop-antiques') {
        // ---- 古い骨董品店「ODDITIES & ANTIQUES」 (far east end of shopping street!) ----
        // Rustic weathered timber beams & distressed plank siding
        inkRect(ctx, x + 8, wallY, 8, wallH, '#4a3626', 1.5);
        inkRect(ctx, x + w - 16, wallY, 8, wallH, '#4a3626', 1.5);
        drawWindow(ctx, x + 22, wallY + 12, 34, 30, isNight);
        drawWindow(ctx, x + w - 56, wallY + 12, 34, 30, isNight);

        // Ornate antique espresso & gold signboard
        drawSignboard(ctx, x + 10, wallY + 50, w - 20, 26, 'ODDITIES & ANTIQUES', '#2e2016', '#f2d899', 10);

        // Dark weathered wooden porch overhang
        inkRect(ctx, x + 4, wallY + 80, w - 8, 16, '#4f3a29', 2);

        // Arched wooden antique door + dusty warm showcase windows
        inkRect(ctx, x + w / 2 - 20, bottomY - 56, 40, 56, '#422d1e', 2);
        inkRect(ctx, x + w / 2 - 12, bottomY - 48, 24, 22, isNight ? '#ffd06b' : '#5e503f', 1.4);
        inkRect(ctx, x + 16, bottomY - 50, 40, 34, isNight ? '#ffd06b' : '#5e503f', 1.6);
        inkRect(ctx, x + w - 56, bottomY - 50, 40, 34, isNight ? '#ffd06b' : '#5e503f', 1.6);

        // Antique curiosities out front: wooden barrels, vintage chest, brass lamp, old globe/clock!
        [x + 14, x + 36, x + w - 34].forEach((bx) => {
          inkRoundRect(ctx, bx, bottomY - 12, 18, 22, 6, '#7a5436', 1.6);
          ctx.strokeStyle = '#3b3734';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(bx + 1, bottomY - 5);
          ctx.lineTo(bx + 17, bottomY - 5);
          ctx.moveTo(bx + 1, bottomY + 3);
          ctx.lineTo(bx + 17, bottomY + 3);
          ctx.stroke();
        });
        // Vintage leather trunk & golden lantern
        inkRect(ctx, x + w - 62, bottomY - 6, 24, 16, '#593722', 1.6);
        ctx.fillStyle = '#e0b858';
        ctx.fillRect(x + w - 52, bottomY - 1, 5, 5);
        // Hanging brass lantern by door
        ctx.fillStyle = isNight ? '#ffdf85' : '#cfa34e';
        ctx.beginPath();
        ctx.arc(x + w / 2 - 26, bottomY - 42, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = PAL.ink;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else {
        // Old River Liquor wooden gable shop
        drawSignboard(ctx, x + 12, wallY + 46, w - 24, 24, b.signText, '#4d301e', '#f5dfa6', 10);
        inkRect(ctx, x + 6, wallY + 76, w - 12, 14, '#6e4e35', 1.8);
        inkRect(ctx, x + w / 2 - 18, bottomY - 56, 36, 56, '#593a24', 2);
        drawWindow(ctx, x + 16, bottomY - 52, 38, 34, isNight);
        drawWindow(ctx, x + w - 54, bottomY - 52, 38, 34, isNight);
        // Oak whiskey barrels
        [x + 18, x + 40, x + w - 42].forEach((bx) => {
          inkRoundRect(ctx, bx, bottomY - 10, 18, 22, 6, '#875c38', 1.6);
        });
      }

      if (isNight) glowList.push({ x: x + w / 2, y: bottomY - 25, r: 90 });
      return;
    }

    if (b.type === 'cinema') {
      // ---- OPERA HOUSE / CINEMA (Ornate Old Sacramento Gold-Rush Theater!) ----
      const roofH = 60;
      inkRect(ctx, x, topY, w, roofH, '#d4c9b2', 2.2);
      inkRect(ctx, x + 10, topY + 10, w - 20, roofH - 18, '#bfb39b', 1.4);

      const wallY = topY + roofH;
      const wallH = bottomY - wallY;
      inkRect(ctx, x, wallY, w, wallH, '#e3d7be', 2.2);
      // Burgundy decorative upper trim & gold crest arch!
      inkRect(ctx, x - 4, wallY - 6, w + 8, 12, '#9c3e35', 2);
      ctx.fillStyle = '#e0c78e';
      ctx.beginPath();
      ctx.arc(x + w / 2, wallY + 4, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Ornate glowing marquee!
      inkRect(ctx, x + 10, wallY + 34, w - 20, 34, '#8f342d', 2.2);
      inkRect(ctx, x + 16, wallY + 40, w - 32, 22, isNight ? '#fff0bd' : '#f7edd5', 1.6);
      ctx.fillStyle = '#47251d';
      ctx.font = '800 12px "M PLUS Rounded 1c", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('OPERA HOUSE / CINEMA', x + w / 2, wallY + 52);

      // Marquee bulbs
      ctx.fillStyle = isNight ? '#fff3a8' : '#f0d07a';
      for (let bx = x + 18; bx <= x + w - 18; bx += 16) {
        ctx.beginPath();
        ctx.arc(bx, wallY + 37, 2.2, 0, Math.PI * 2);
        ctx.arc(bx, wallY + 65, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Twin glass theater doors + framed movie posters!
      inkRect(ctx, x + w / 2 - 34, bottomY - 68, 68, 68, '#422c24', 2);
      inkRect(ctx, x + w / 2 - 26, bottomY - 60, 22, 48, isNight ? '#ffd980' : '#586e80', 1.4);
      inkRect(ctx, x + w / 2 + 4, bottomY - 60, 22, 48, isNight ? '#ffd980' : '#586e80', 1.4);

      // Left & right movie poster cases
      [x + 22, x + w - 62].forEach((px) => {
        inkRect(ctx, px, bottomY - 64, 40, 48, '#543528', 1.8);
        inkRect(ctx, px + 5, bottomY - 59, 30, 38, '#c75946', 1.2);
        ctx.fillStyle = '#f7e1a8';
        ctx.fillRect(px + 9, bottomY - 53, 22, 16);
      });

      if (isNight) glowList.push({ x: x + w / 2, y: wallY + 55, r: 145 });
      return;
    }

    if (b.type === 'sheriff') {
      // ---- Old West Wooden Sheriff / Police Office with Golden Star Badge! ----
      const paraH = 62;
      const wallY = topY + paraH;
      const wallH = bottomY - wallY;

      // Stepped wooden false-front parapet
      inkRect(ctx, x + 26, topY, w - 52, paraH, '#8c6845', 2.2);
      inkRect(ctx, x + 4, topY + 26, w - 8, paraH - 26, '#9c754f', 2.2);
      inkRect(ctx, x, wallY, w, wallH, '#a67f58', 2.2);

      // Golden 6-point Sheriff Star on the false front!
      ctx.save();
      ctx.translate(x + w / 2, topY + 36);
      ctx.fillStyle = '#f0cc62';
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const rad = i % 2 === 0 ? 18 : 8.5;
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Porch overhang & wooden posts
      inkRect(ctx, x - 6, wallY + 38, w + 12, 18, '#7a5838', 2);
      [x + 8, x + 84, x + w - 92, x + w - 16].forEach((px) => {
        inkRect(ctx, px, wallY + 56, 8, bottomY - (wallY + 56), '#6b4a2e', 1.6);
      });

      // Door, barred sheriff window & bulletin board
      inkRect(ctx, x + w / 2 - 20, bottomY - 62, 40, 62, '#634329', 2);
      drawWindow(ctx, x + 28, bottomY - 56, 44, 34, isNight);
      drawWindow(ctx, x + w - 72, bottomY - 56, 44, 34, isNight);
      // Red police lamp glowing softly on right post
      ctx.fillStyle = isNight ? '#ff594d' : '#cc4137';
      ctx.beginPath();
      ctx.arc(x + w - 12, wallY + 46, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      if (isNight) glowList.push({ x: x + w / 2, y: bottomY - 30, r: 95 });
      return;
    }

    // ---- Residential Cottages, Half-Timber House & Brick Corner Building ----
    const roofH = 88;
    const wallY = topY + roofH;
    const wallH = bottomY - wallY;

    const styles = {
      'victorian-white': { wall: '#e6dfd0', roof: '#5b636b', ridge: '#454c54', gable: true },
      'cottage-peach': { wall: '#e3c8a1', roof: '#b56149', ridge: '#8c4432', gable: false },
      'cottage-corner': { wall: '#dfd0b4', roof: '#b8634a', ridge: '#8c4632', gable: true },
      'west-cream': { wall: '#dfd4be', roof: '#7d5c3e', ridge: '#5c412a', gable: true },
      'west-timber': { wall: '#8f6b47', roof: '#694d34', ridge: '#4d3724', gable: false },
      'half-timber': { wall: '#dfd2b8', roof: '#6e523a', ridge: '#4f3a28', gable: true, timber: true },
      'cottage-se': { wall: '#e3d5bc', roof: '#b86148', ridge: '#8c4432', gable: false },
      'brick-corner': { wall: '#b86e58', roof: '#545f69', ridge: '#3e4750', gable: false, awning: '#4c7a96' }
    };
    const st = styles[b.type] || styles['cottage-peach'];

    inkRect(ctx, x, wallY, w, wallH, st.wall, 2.2);

    // Horizontal siding or half-timber crossbeams
    if (st.timber) {
      ctx.strokeStyle = '#5c3f28';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 4, wallY + 4, w - 8, wallH - 8);
      ctx.beginPath();
      ctx.moveTo(x + 4, wallY + wallH * 0.45);
      ctx.lineTo(x + w - 4, wallY + wallH * 0.45);
      ctx.moveTo(x + w * 0.35, wallY + 4);
      ctx.lineTo(x + w * 0.35, bottomY - 4);
      ctx.moveTo(x + w * 0.65, wallY + 4);
      ctx.lineTo(x + w * 0.65, bottomY - 4);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(55, 40, 26, 0.16)';
      ctx.lineWidth = 1.1;
      for (let py = wallY + 12; py < bottomY; py += 12) {
        ctx.beginPath();
        ctx.moveTo(x + 2, py);
        ctx.lineTo(x + w - 2, py);
        ctx.stroke();
      }
    }

    if (st.gable) drawGableRoof(ctx, x, topY, w, roofH, st.roof);
    else drawPitchedRoof(ctx, x, topY, w, roofH, st.roof, st.ridge);

    // Chimney
    inkRect(ctx, x + w - 40, topY + 14, 18, 28, PAL.brickRed, 1.8);

    // Windows & door
    drawWindow(ctx, x + 22, wallY + 18, 36, 36, isNight, false, '#6e7f68');
    drawWindow(ctx, x + w - 58, wallY + 18, 36, 36, isNight, false, '#6e7f68');
    inkRect(ctx, x + w / 2 - 18, bottomY - 56, 36, 56, '#704a2d', 2);
    inkRect(ctx, x + w / 2 - 10, bottomY - 48, 20, 20, isNight ? '#ffd573' : '#65808f', 1.4);

    if (st.awning) {
      drawStripedAwning(ctx, x + 8, wallY + 56, w - 16, 18, st.awning, '#efe8d8', 8);
    }

    if (isNight) glowList.push({ x: x + w / 2, y: wallY + 45, r: 85 });
  }

  // ============================================================
  // SW PARK HEXAGONAL GAZEBO & STONE FOUNTAIN
  // ============================================================
  function drawParkGazebo(ctx) {
    const { x, y, r } = PARK_GAZEBO;
    ctx.save();
    drawDropShadow(ctx, x - r * 0.9, y - r * 0.2, r * 1.8, r * 0.85, 28);

    // Wooden octagonal deck & steps
    inkRoundRect(ctx, x - r * 0.78, y - 16, r * 1.56, 42, 14, PAL.boardwalk, 2);
    inkRect(ctx, x - 20, y + 20, 40, 14, PAL.boardwalkLight, 1.8);

    // Wooden posts & railings
    [-50, -18, 18, 50].forEach((px) => {
      inkRect(ctx, x + px - 4, y - 56, 8, 56, '#785436', 1.8);
    });
    inkRect(ctx, x - 52, y - 18, 32, 12, '#99704a', 1.5);
    inkRect(ctx, x + 20, y - 18, 32, 12, '#99704a', 1.5);

    // Tiered Hexagonal Gazebo Roof!
    ctx.fillStyle = '#9e744e';
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.95, y - 50);
    ctx.lineTo(x - r * 0.48, y - 92);
    ctx.lineTo(x + r * 0.48, y - 92);
    ctx.lineTo(x + r * 0.95, y - 50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Top cupola peak
    ctx.fillStyle = '#87603e';
    ctx.beginPath();
    ctx.moveTo(x - 36, y - 90);
    ctx.lineTo(x, y - 122);
    ctx.lineTo(x + 36, y - 90);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawParkFountain(ctx, now) {
    const { x, y, r } = PARK_FOUNTAIN;
    ctx.save();
    drawDropShadow(ctx, x - r - 4, y - r * 0.35, r * 2 + 8, r * 1.1, 20);

    // Outer octagonal stone basin
    ctx.fillStyle = '#b8b2a8';
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shimmering calm blue water inside basin
    ctx.fillStyle = '#6da6c9';
    ctx.beginPath();
    ctx.ellipse(x, y - 2, r * 0.78, r * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gentle expanding ripple ring
    const p = (now * 0.0008) % 1;
    ctx.strokeStyle = `rgba(235, 250, 255, ${(1 - p) * 0.8})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(x, y - 2, 8 + p * 18, 5 + p * 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Center stone pedestal & water spout
    inkRect(ctx, x - 7, y - 26, 14, 24, '#c4beb4', 1.8);
    ctx.fillStyle = '#d9f2fc';
    ctx.beginPath();
    ctx.arc(x, y - 29, 5 + Math.sin(now * 0.008) * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ============================================================
  // BRICK ARCH TUNNEL (drawn OVER player when walking through!)
  // ============================================================
  function drawBrickTunnelRoof(ctx, playerX, playerY) {
    const t = BRICK_TUNNEL;
    const inTunnel =
      playerX > t.passX1 - 30 &&
      playerX < t.passX2 + 30 &&
      playerY > t.passY1 - 20 &&
      playerY < t.passY2 + 15;

    ctx.save();
    if (inTunnel) ctx.globalAlpha = 0.42;

    // Grassy embankment mound covering tunnel
    ctx.fillStyle = PAL.grassBase;
    ctx.beginPath();
    ctx.moveTo(t.x - 18, t.y + 88);
    ctx.lineTo(t.x + 88, t.y - 24);
    ctx.lineTo(t.x + t.w + 35, t.y + 85);
    ctx.lineTo(t.x + t.w - 40, t.y + t.h - 25);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PAL.inkSoft;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Red Brick Arch Portal facing SW
    ctx.save();
    ctx.translate(t.x + 125, t.y + 110);
    ctx.rotate(0.56);
    // Brick wall face
    ctx.fillStyle = PAL.brickRed;
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.rect(-105, -52, 210, 96);
    ctx.fill();
    ctx.stroke();

    // Dark tunnel arch cavity cutout
    ctx.fillStyle = '#3b302a';
    ctx.beginPath();
    ctx.moveTo(-46, 44);
    ctx.lineTo(-46, 2);
    ctx.arc(0, 2, 46, Math.PI, 0);
    ctx.lineTo(46, 44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brick arch voussoir keystone rim
    ctx.strokeStyle = '#d9bfa2';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 2, 49, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 2, 52, Math.PI, 0);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // ============================================================
  // ANIMATED RETRO STEAM LOCOMOTIVE (蒸気機関車!)
  // ============================================================
  function drawSteamTrain(ctx, now, isNight, glowList) {
    // Smoothly chug back and forth along the curved NE railroad tracks!
    const cycle = (now * 0.000045) % 1;
    const tLoco = 0.08 + cycle * 0.86;
    const tTender = Math.max(0.01, tLoco - 0.085);

    const loco = samplePolyline(TRACK_POINTS, tLoco);
    const tender = samplePolyline(TRACK_POINTS, tTender);

    // Coal tender car behind locomotive
    ctx.save();
    ctx.translate(tender.x, tender.y);
    ctx.rotate(tender.angle);
    drawDropShadow(ctx, -38, -14, 76, 36, 6);
    inkRect(ctx, -36, -18, 72, 34, '#6e4c32', 2);
    inkRect(ctx, -30, -13, 60, 22, '#3b332e', 1.6);
    ctx.restore();

    // Steam Locomotive engine + red cab + smokestack!
    ctx.save();
    ctx.translate(loco.x, loco.y);
    ctx.rotate(loco.angle);
    drawDropShadow(ctx, -44, -14, 92, 38, 6);
    // Boiler barrel
    inkRoundRect(ctx, -10, -15, 58, 30, 8, '#3f454d', 2.2);
    // Brass boiler bands
    ctx.fillStyle = '#d9b562';
    ctx.fillRect(10, -14, 4, 28);
    ctx.fillRect(28, -14, 4, 28);
    // Red wooden engineer cab
    inkRect(ctx, -40, -19, 34, 38, '#9c4338', 2.2);
    inkRect(ctx, -34, -13, 22, 26, '#5e2b24', 1.5);
    // Smokestack & cowcatcher
    ctx.fillStyle = '#2d3138';
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(36, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cowcatcher nose
    ctx.fillStyle = '#525861';
    ctx.beginPath();
    ctx.moveTo(48, -12);
    ctx.lineTo(59, 0);
    ctx.lineTo(48, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Warm headlight
    ctx.fillStyle = isNight ? '#fff5b0' : '#f5d982';
    ctx.beginPath();
    ctx.arc(48, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Animated ink-outlined steam puffs rising from smokestack!
    const stackX = loco.x + Math.cos(loco.angle) * 36;
    const stackY = loco.y + Math.sin(loco.angle) * 36;
    for (let i = 0; i < 4; i++) {
      const p = (now * 0.0009 + i * 0.25) % 1;
      const sx = stackX - Math.cos(loco.angle) * (p * 55) + Math.sin(p * 6) * 4;
      const sy = stackY - Math.sin(loco.angle) * (p * 35) - p * 38;
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.72;
      ctx.fillStyle = '#f2efe6';
      ctx.strokeStyle = PAL.inkSoft;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(sx, sy, 6 + p * 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (isNight) {
      glowList.push({
        x: loco.x + Math.cos(loco.angle) * 58,
        y: loco.y + Math.sin(loco.angle) * 58,
        r: 95
      });
    }
  }

  // ============================================================
  // VICTORIAN GAS LAMPS & UTILITY POLES / WIRES
  // ============================================================
  function drawGasLamp(ctx, x, y, isNight, glowList) {
    ctx.save();
    ctx.fillStyle = PAL.shadow;
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 7, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    inkRect(ctx, x - 3, y - 42, 6, 42, '#3a3e45', 1.6);
    inkRoundRect(ctx, x - 7, y - 54, 14, 14, 4, isNight ? '#ffe391' : '#dce8ed', 1.8);
    // Cap
    ctx.fillStyle = '#2d3138';
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 54);
    ctx.lineTo(x, y - 62);
    ctx.lineTo(x + 10, y - 54);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    if (isNight) glowList.push({ x, y: y - 47, r: 90 });
  }

  function drawUtilityPolesAndWires(ctx) {
    // Sagging overhead telephone wires
    ctx.save();
    ctx.strokeStyle = 'rgba(45, 33, 25, 0.55)';
    ctx.lineWidth = 1.4;
    WIRE_LINKS.forEach(([ia, ib]) => {
      const a = UTILITY_POLES[ia];
      const b = UTILITY_POLES[ib];
      [-8, 8].forEach((off) => {
        ctx.beginPath();
        ctx.moveTo(a.x + off, a.y - 98);
        ctx.quadraticCurveTo((a.x + b.x) / 2 + off, (a.y + b.y) / 2 - 74, b.x + off, b.y - 98);
        ctx.stroke();
      });
    });
    // Wooden poles + crossbars
    UTILITY_POLES.forEach((p) => {
      inkRect(ctx, p.x - 4, p.y - 108, 8, 108, '#73553a', 1.8);
      inkRect(ctx, p.x - 18, p.y - 100, 36, 5, '#5c422c', 1.5);
    });
    ctx.restore();
  }

  // ============================================================
  // MAIN TOWN FRAME DRAW
  // ============================================================
  function draw(ctx, state, worldData, timePreset, now) {
    const isNight = timePreset.isNight;
    const glowList = [];

    // 1. Pre-rendered static terrain, cobblestone roads, boardwalks, tracks & fences
    ctx.drawImage(bgCanvas, 0, 0);

    // 2. Animated River & Wooden Footbridge
    drawRiverAndBridge(ctx, now, state.timeIndex);

    // 3. Collect Y-depth-sorted renderables (buildings, trees, gazebo, fountain, lamps, wagons, NPCs, player)
    const drawables = [];

    BUILDINGS.forEach((b) => {
      drawables.push({
        sortY: b.y,
        fn: () => drawBuilding(ctx, b, isNight, now, glowList)
      });
    });

    drawables.push({ sortY: PARK_GAZEBO.y + 18, fn: () => drawParkGazebo(ctx) });
    drawables.push({ sortY: PARK_FOUNTAIN.y + 16, fn: () => drawParkFountain(ctx, now) });

    TREES.forEach((t, idx) => {
      const sway = Math.sin(now * 0.0018 + idx * 1.1) * 1.8;
      drawables.push({
        sortY: t.y,
        fn: () => drawInkTree(ctx, t.x, t.y, t.r, t.v, sway)
      });
    });

    STREETLAMPS.forEach((l) => {
      drawables.push({
        sortY: l.y,
        fn: () => drawGasLamp(ctx, l.x, l.y, isNight, glowList)
      });
    });

    PARKED_PROPS.forEach((p) => {
      drawables.push({
        sortY: p.y + 6,
        fn: () => drawParkedProp(ctx, p, now)
      });
    });

    worldData.npcs.forEach((n) => {
      drawables.push({
        sortY: n.y,
        fn: () => drawNPC2D(ctx, n, n.moving)
      });
    });

    drawables.push({
      sortY: state.y,
      fn: () => drawProtagonist2D(ctx, state.x, state.y, state.dir, state.walkTimer, state.moving)
    });

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (let i = 0; i < drawables.length; i++) {
      drawables[i].fn();
    }

    // 4. Overhead elements: Brick Arch Tunnel roof (fades when player walks underneath!), Steam Train & Wires!
    drawBrickTunnelRoof(ctx, state.x, state.y);
    drawSteamTrain(ctx, now, isNight, glowList);
    drawUtilityPolesAndWires(ctx);

    // 5. Sunset / Night Atmospheric Wash + Warm Glowing Windows, Gas Lamps & Fireflies!
    if (timePreset.tint) {
      ctx.save();
      ctx.fillStyle = timePreset.tint;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);

      // Additive warm amber light pools around every lamp, shop window, cinema marquee & train headlight
      ctx.globalCompositeOperation = 'lighter';
      const glowAlpha = timePreset.lampGlow * 0.42;
      glowList.forEach(({ x, y, r }) => {
        const g = ctx.createRadialGradient(x, y, 4, x, y, r);
        g.addColorStop(0, `rgba(255, 214, 118, ${glowAlpha})`);
        g.addColorStop(0.55, `rgba(255, 178, 74, ${glowAlpha * 0.38})`);
        g.addColorStop(1, 'rgba(255, 150, 50, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Gentle drifting golden fireflies at night!
      if (state.timeIndex === 2) {
        for (let i = 0; i < 34; i++) {
          const fx = (hash2(i, 1, 99) * WORLD_W + now * 0.015 * (i % 2 === 0 ? 1 : -1) + WORLD_W) % WORLD_W;
          const fy = hash2(i, 2, 99) * WORLD_H + Math.sin(now * 0.002 + i) * 18;
          const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(now * 0.003 + i * 1.7));
          ctx.fillStyle = `rgba(255, 236, 138, ${twinkle * 0.85})`;
          ctx.beginPath();
          ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  return { draw };
}
