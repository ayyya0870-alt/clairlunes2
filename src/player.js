import { createProtagonist3D } from './characters.js';
import { playStepSound } from './audio.js';

function isColliding(nx, nz, colliders) {
  const r = 0.45;
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) {
      return true;
    }
  }
  return false;
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export function createPlayerController(townScene, interiorScene) {
  const playerTown = createProtagonist3D();
  playerTown.scale.setScalar(0.9);
  playerTown.position.set(-2.0, 0, 6.2);
  townScene.add(playerTown);

  const playerInt = createProtagonist3D();
  playerInt.scale.setScalar(0.9);
  playerInt.position.set(-0.9, 0, 5.2);
  playerInt.rotation.y = Math.PI;
  interiorScene.add(playerInt);

  function update(dt, now, state, {
    townColliders,
    interiorColliders,
    townInteractables,
    interiorInteractables,
    isMapOpen,
    onAreaChange
  }) {
    state.camYaw += (state.targetCamYaw - state.camYaw) * Math.min(1, dt * 8);

    let inX = state.joyX;
    let inY = state.joyY;
    if (state.keys['arrowleft'] || state.keys['a']) inX -= 1;
    if (state.keys['arrowright'] || state.keys['d']) inX += 1;
    if (state.keys['arrowup'] || state.keys['w']) inY -= 1;
    if (state.keys['arrowdown'] || state.keys['s']) inY += 1;

    const mag = Math.hypot(inX, inY);
    const canMove = !state.dialogueOpen && !isMapOpen();

    let moving = false;
    if (canMove && mag > 0.08) {
      moving = true;
      const clampedMag = Math.min(1, mag);
      const nxInput = (inX / mag) * clampedMag;
      const nyInput = (inY / mag) * clampedMag;

      const cosY = Math.cos(state.camYaw);
      const sinY = Math.sin(state.camYaw);
      const worldDX = nxInput * cosY + nyInput * sinY;
      const worldDZ = -nxInput * sinY + nyInput * cosY;

      const speed = state.mode === 'interior' ? 4.8 : 6.6;
      const colliders = state.mode === 'interior' ? interiorColliders : townColliders;

      const tryX = state.x + worldDX * speed * dt;
      if (!isColliding(tryX, state.z, colliders)) state.x = tryX;

      const tryZ = state.z + worldDZ * speed * dt;
      if (!isColliding(state.x, tryZ, colliders)) state.z = tryZ;

      state.targetFacingYaw = Math.atan2(worldDX, worldDZ);
      state.walkTimer += dt * 10.5;
      state.stepSoundTimer += dt;
      if (state.stepSoundTimer > 0.34) {
        state.stepSoundTimer = 0;
        const inTunnel =
          state.mode === 'town' &&
          state.x > 2.8 &&
          state.x < 9.6 &&
          state.z < -11.5 &&
          state.z > -17.5;
        playStepSound(inTunnel);
      }
      if (onAreaChange) onAreaChange();
    } else {
      state.walkTimer = 0;
    }

    state.facingYaw = lerpAngle(state.facingYaw, state.targetFacingYaw, Math.min(1, dt * 14));

    const activePlayer = state.mode === 'interior' ? playerInt : playerTown;
    activePlayer.position.set(state.x, 0, state.z);
    activePlayer.rotation.y = state.facingYaw;

    const ud = activePlayer.userData;
    if (moving) {
      const s = Math.sin(state.walkTimer);
      ud.legL.rotation.x = s * 0.55;
      ud.legR.rotation.x = -s * 0.55;
      ud.armL.rotation.x = -s * 0.45;
      ud.armR.rotation.x = s * 0.45;
      ud.bodyPivot.position.y = Math.abs(Math.cos(state.walkTimer)) * 0.12;
      ud.backHair.rotation.x = 0.08 + Math.abs(s) * 0.08;
    } else {
      ud.legL.rotation.x *= 0.82;
      ud.legR.rotation.x *= 0.82;
      ud.armL.rotation.x *= 0.82;
      ud.armR.rotation.x *= 0.82;
      ud.bodyPivot.position.y = Math.sin(now * 0.003) * 0.03;
      ud.backHair.rotation.x *= 0.85;
    }

    const list = state.mode === 'interior' ? interiorInteractables : townInteractables;
    let closest = null;
    let closestDist = Infinity;
    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      const d = Math.hypot(state.x - it.x, state.z - it.z);
      if (d < it.radius && d < closestDist) {
        closest = it;
        closestDist = d;
      }
    }
    state.nearbyInteractable = closest;
  }

  return { playerTown, playerInt, update };
}
