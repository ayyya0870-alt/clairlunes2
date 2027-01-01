import { WORLD_W, WORLD_H } from './state.js';
import { hash2 } from './palette.js';
import { BRICK_TUNNEL, LIGHT_SOURCES, OCCLUSION_SLICES } from './worldData.js';
import { drawProtagonist2D, drawNPC2D } from './sprites.js';

export function createTownRenderer() {
  const mapImg = new Image();
  let mapReady = false;
  mapImg.onload = () => {
    mapReady = true;
  };
  mapImg.src = './maps/town-map.jpg';

  function drawAnimatedSmoke(ctx, x, y, now, count, spreadX, height, speed, baseR) {
    for (let i = 0; i < count; i++) {
      const t = (now * speed + i / count) % 1;
      const sx = x + t * spreadX + Math.sin(t * 5.2 + i) * 3.5;
      const sy = y - t * height;
      const r = baseR + t * (baseR * 1.45);
      ctx.save();
      ctx.globalAlpha = Math.sin(t * Math.PI) * 0.52;
      ctx.fillStyle = '#f5f1e6';
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawWaterSparkles(ctx, now, timeIndex) {
    ctx.save();
    // Subtle drifting shimmer dashes along the illustrated river
    const col = timeIndex === 2 ? 'rgba(200, 226, 255, 0.32)' : 'rgba(240, 252, 255, 0.48)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    const drift = (now * 0.022) % 90;
    const riverPoints = [
      [1265, 58], [1335, 92], [1395, 118], [1560, 205],
      [1650, 255], [1740, 278], [1845, 286], [1925, 290]
    ];
    riverPoints.forEach(([bx, by], i) => {
      const off = ((drift + i * 29) % 90) - 45;
      const rx = bx + off * 0.7;
      const ry = by + off * 0.28;
      const a = 0.25 + 0.75 * Math.abs(Math.sin(now * 0.002 + i * 1.4));
      ctx.globalAlpha = a * 0.6;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 15, ry + 5);
      ctx.stroke();
    });
    ctx.restore();
  }

  function draw(ctx, state, worldData, timePreset, now) {
    if (!mapReady) {
      ctx.fillStyle = '#8ba665';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      return;
    }

    // 1. Full 2000x1126 Hand-Illustrated Old Sacramento Clairlune Artwork!
    ctx.drawImage(mapImg, 0, 0, WORLD_W, WORLD_H);

    // 2. Subtle animated water glints on river & fountain
    drawWaterSparkles(ctx, now, state.timeIndex);

    // 3. Y-depth-sorted Characters & Foreground Roof/Tree Occlusion Slices!
    const drawables = [];

    worldData.npcs.forEach((n) => {
      drawables.push({
        sortY: n.y,
        fn: () => drawNPC2D(ctx, n, n.moving, 48)
      });
    });

    drawables.push({
      sortY: state.y,
      fn: () => drawProtagonist2D(ctx, state.x, state.y, state.dir, state.walkTimer, state.moving, 50)
    });

    // Foreground occlusion slices copied seamlessly from town-map.jpg with polygon/ellipse clipping
    // so protagonist & NPCs tuck cleanly BEHIND roofs, tree canopies, gazebo & tall carriages!
    OCCLUSION_SLICES.forEach((sl) => {
      const checkBehind = (cx, cy) =>
        cx > sl.x - 24 && cx < sl.x + sl.w + 24 && cy > sl.y - 12 && cy < sl.sortY;

      let anyoneBehind = checkBehind(state.x, state.y);
      if (!anyoneBehind) {
        for (let i = 0; i < worldData.npcs.length; i++) {
          if (checkBehind(worldData.npcs[i].x, worldData.npcs[i].y)) {
            anyoneBehind = true;
            break;
          }
        }
      }

      if (anyoneBehind) {
        drawables.push({
          sortY: sl.sortY,
          fn: () => {
            ctx.save();
            if (sl.clipPoly) {
              ctx.beginPath();
              for (let i = 0; i < sl.clipPoly.length; i++) {
                const [px, py] = sl.clipPoly[i];
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.clip();
            } else if (sl.clipEllipse) {
              const { cx, cy, rx, ry } = sl.clipEllipse;
              ctx.beginPath();
              ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
              ctx.clip();
            }
            ctx.drawImage(mapImg, sl.x, sl.y, sl.w, sl.h, sl.x, sl.y, sl.w, sl.h);
            ctx.restore();
          }
        });
      }
    });

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (let i = 0; i < drawables.length; i++) {
      drawables[i].fn();
    }

    // 4. Brick Arch Tunnel Overhead Occlusion (when player walks under the tunnel arch!)
    const t = BRICK_TUNNEL;
    const inTunnel =
      state.x > t.passX1 - 24 &&
      state.x < t.passX2 + 24 &&
      state.y > t.passY1 - 24 &&
      state.y < t.passY2 + 12;
    if (inTunnel) {
      ctx.save();
      ctx.globalAlpha = 0.52;
      ctx.drawImage(mapImg, t.sliceX, t.sliceY, t.sliceW, t.sliceH, t.sliceX, t.sliceY, t.sliceW, t.sliceH);
      ctx.restore();
    }

    // 5. Gentle living chimney smoke from 喫茶ロンド (802, 412) & Steam Locomotive smokestack (1415, 215)!
    drawAnimatedSmoke(ctx, 804, 410, now, 3, 28, 36, 0.00038, 5);
    drawAnimatedSmoke(ctx, 1412, 206, now, 4, -42, 44, 0.00065, 6);

    // 6. Sunset / Night Atmospheric Lighting + Glowing Gas Lamps, Shop Windows & Fireflies!
    if (timePreset.multiply) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = timePreset.multiply;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.restore();
    }
    if (timePreset.wash) {
      ctx.save();
      ctx.fillStyle = timePreset.wash;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.restore();
    }

    if (timePreset.isNight) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glowK = timePreset.lampGlow;
      LIGHT_SOURCES.forEach((ls) => {
        const flicker = 0.94 + 0.06 * Math.sin(now * 0.005 + ls.x * 0.1);
        const alpha = (ls.kind === 'marquee' ? 0.55 : ls.kind === 'lamp' ? 0.48 : 0.36) * glowK * flicker;
        const g = ctx.createRadialGradient(ls.x, ls.y, 3, ls.x, ls.y, ls.r);
        g.addColorStop(0, `rgba(255, 224, 138, ${alpha})`);
        g.addColorStop(0.45, `rgba(255, 184, 82, ${alpha * 0.42})`);
        g.addColorStop(1, 'rgba(255, 150, 50, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ls.x, ls.y, ls.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Gentle drifting golden fireflies at night!
      if (state.timeIndex === 2) {
        for (let i = 0; i < 32; i++) {
          const fx = (hash2(i, 1, 99) * WORLD_W + now * 0.012 * (i % 2 === 0 ? 1 : -1) + WORLD_W) % WORLD_W;
          const fy = hash2(i, 2, 99) * WORLD_H + Math.sin(now * 0.002 + i) * 14;
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(now * 0.003 + i * 1.7));
          ctx.fillStyle = `rgba(255, 238, 146, ${tw * 0.85})`;
          ctx.beginPath();
          ctx.arc(fx, fy, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  return {
    draw,
    getMapImage: () => (mapReady ? mapImg : null)
  };
}
