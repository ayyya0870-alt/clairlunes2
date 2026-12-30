import { state, WORLD_W, WORLD_H, INT_W, INT_H, TIME_PRESETS } from './state.js';
import { createTownWorldData, BRICK_TUNNEL } from './worldData.js';
import { createTownRenderer } from './drawTown.js';
import { createInteriorData } from './drawInterior.js';
import { createUI } from './ui.js';
import { playStepSound } from './audio.js';

function isColliding(nx, ny, colliders, r = 11) {
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (nx + r > c.x1 && nx - r < c.x2 && ny + r > c.y1 && ny - r < c.y2) {
      return true;
    }
  }
  return false;
}

function bootstrap() {
  const container = document.getElementById('game-container');
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const worldData = createTownWorldData();
  const townRenderer = createTownRenderer();
  const interior = createInteriorData();

  let ui = null;
  let camX = state.x;
  let camY = state.y;

  function applyTimeOfDay(idx) {
    state.timeIndex = idx % TIME_PRESETS.length;
    const p = TIME_PRESETS[state.timeIndex];
    if (ui) ui.setTimeButtonLabel(p.label);
  }

  ui = createUI(state, {
    landmarks: worldData.landmarks,
    getMapImage: townRenderer.getMapImage,
    onTimeCycle: () => applyTimeOfDay(state.timeIndex + 1),
    onSwitchScene: () => {
      camX = state.x;
      camY = state.y;
    }
  });

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = container.clientWidth || window.innerWidth;
    viewH = container.clientHeight || window.innerHeight;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();
  applyTimeOfDay(0);
  ui.updateAreaLabel();

  function updateNPCs(dt) {
    if (state.mode !== 'town') return;
    worldData.npcs.forEach((n) => {
      const distPlayer = Math.hypot(state.x - n.x, state.y - n.y);
      const shouldPause =
        distPlayer < 56 || (state.dialogueOpen && state.nearbyInteractable === n.interactObj);

      if (shouldPause) {
        n.moving = false;
        const dx = state.x - n.x;
        const dy = state.y - n.y;
        n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
        return;
      }

      const wp = n.waypoints[n.wpIndex];
      const dx = wp.x - n.x;
      const dy = wp.y - n.y;
      const d = Math.hypot(dx, dy);
      if (d < 7) {
        n.wpIndex = (n.wpIndex + 1) % n.waypoints.length;
        n.moving = false;
      } else {
        n.moving = true;
        const step = n.speed * dt;
        n.x += (dx / d) * step;
        n.y += (dy / d) * step;
        n.walkPhase += dt * 9;
        n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
      }
      n.interactObj.x = n.x;
      n.interactObj.y = n.y;
    });
  }

  function updatePlayer(dt) {
    let inX = state.joyX;
    let inY = state.joyY;
    if (state.keys['arrowleft'] || state.keys['a']) inX -= 1;
    if (state.keys['arrowright'] || state.keys['d']) inX += 1;
    if (state.keys['arrowup'] || state.keys['w']) inY -= 1;
    if (state.keys['arrowdown'] || state.keys['s']) inY += 1;

    const mag = Math.hypot(inX, inY);
    const canMove = !state.dialogueOpen && !ui.isMapOpen();

    if (canMove && mag > 0.08) {
      state.moving = true;
      const clamped = Math.min(1, mag);
      const nx = (inX / mag) * clamped;
      const ny = (inY / mag) * clamped;

      const speed = state.mode === 'interior' ? 210 : 175;
      const colliders = state.mode === 'interior' ? interior.colliders : worldData.colliders;
      const radius = state.mode === 'interior' ? 16 : 11;

      const tryX = state.x + nx * speed * dt;
      if (!isColliding(tryX, state.y, colliders, radius)) state.x = tryX;

      const tryY = state.y + ny * speed * dt;
      if (!isColliding(state.x, tryY, colliders, radius)) state.y = tryY;

      state.dir = Math.abs(nx) > Math.abs(ny) ? (nx < 0 ? 'left' : 'right') : ny < 0 ? 'up' : 'down';
      state.walkTimer += dt * 11;
      state.stepSoundTimer += dt;
      if (state.stepSoundTimer > 0.32) {
        state.stepSoundTimer = 0;
        const inTunnel =
          state.mode === 'town' &&
          state.x > BRICK_TUNNEL.passX1 &&
          state.x < BRICK_TUNNEL.passX2 &&
          state.y > BRICK_TUNNEL.passY1 &&
          state.y < BRICK_TUNNEL.passY2;
        playStepSound(inTunnel);
      }
      ui.updateAreaLabel();
    } else {
      state.moving = false;
      state.walkTimer = 0;
    }

    // Proximity interactable check
    const list = state.mode === 'interior' ? interior.interactables : worldData.interactables;
    let closest = null;
    let bestD = Infinity;
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      const d = Math.hypot(state.x - it.x, state.y - it.y);
      if (d < it.radius && d < bestD) {
        closest = it;
        bestD = d;
      }
    }
    state.nearbyInteractable = closest;
    ui.updateInteractHint();
  }

  let lastTime = 0;
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;

    updateNPCs(dt);
    updatePlayer(dt);

    state.zoom += (state.targetZoom - state.zoom) * Math.min(1, dt * 8);
    camX += (state.x - camX) * Math.min(1, dt * 8);
    camY += (state.y - camY) * Math.min(1, dt * 8);

    ctx.save();
    if (state.mode === 'interior') {
      ctx.fillStyle = '#231710';
      ctx.fillRect(0, 0, viewW, viewH);

      // Fit cozy Kissa Rondo interior gracefully on desktop & mobile!
      const fitScale = Math.min((viewW - 20) / INT_W, (viewH - 20) / INT_H);
      const scale = Math.max(fitScale, fitScale * (state.zoom / 1.15));
      const halfVW = viewW / (2 * scale);
      const halfVH = viewH / (2 * scale);

      const icx = INT_W <= halfVW * 2 ? INT_W / 2 : Math.max(halfVW, Math.min(INT_W - halfVW, camX));
      const icy = INT_H <= halfVH * 2 ? INT_H / 2 : Math.max(halfVH, Math.min(INT_H - halfVH, camY));

      ctx.translate(viewW / 2, viewH / 2);
      ctx.scale(scale, scale);
      ctx.translate(-icx, -icy);
      interior.draw(ctx, state, now);
    } else {
      ctx.fillStyle = '#6f874e';
      ctx.fillRect(0, 0, viewW, viewH);

      const minCover = Math.max(viewW / WORLD_W, viewH / WORLD_H);
      const scale = Math.max(minCover, state.zoom * (viewW < 640 ? 0.85 : 1.0));
      const halfVW = viewW / (2 * scale);
      const halfVH = viewH / (2 * scale);

      const clampedX = WORLD_W <= halfVW * 2 ? WORLD_W / 2 : Math.max(halfVW, Math.min(WORLD_W - halfVW, camX));
      const clampedY = WORLD_H <= halfVH * 2 ? WORLD_H / 2 : Math.max(halfVH, Math.min(WORLD_H - halfVH, camY));

      ctx.translate(viewW / 2, viewH / 2);
      ctx.scale(scale, scale);
      ctx.translate(-clampedX, -clampedY);

      townRenderer.draw(ctx, state, worldData, TIME_PRESETS[state.timeIndex], now);
    }
    ctx.restore();
  }

  requestAnimationFrame(animate);
}

bootstrap();
