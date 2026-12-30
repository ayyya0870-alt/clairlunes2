// Stylized anime / Animal Crossing river powered by LeanEntropy/cozywater (MIT License).
// Provides animated shoreline foam, stepping-stone foam rings & wakes, river currents,
// sky reflections, and warm evening/night streetlamp glints across クレール川.
import * as THREE from 'three';
import { Water } from 'cozywater';

// Clairlune NE diagonal river geometry constants
export const RIVER_CENTER_X = 25.0;
export const RIVER_CENTER_Z = -21.5;
export const RIVER_ANGLE = -0.46; // radians
export const RIVER_HALF_WIDTH = 4.35;
export const RIVER_HALF_LENGTH = 30.0;

export const STEPPING_STONES = [-2, -1, 0, 1, 2].map((i) => ({
  x: 21.5 + i * 0.9,
  z: -23.0 + i * 1.4,
  radius: 0.86
}));

const COS_A = Math.cos(RIVER_ANGLE);
const SIN_A = Math.sin(RIVER_ANGLE);

/**
 * Transform world (x, z) into local river coordinates:
 * u = along river flow (NW -> SE), v = perpendicular across river width.
 */
export function worldToRiverLocal(x, z) {
  const dx = x - RIVER_CENTER_X;
  const dz = z - RIVER_CENTER_Z;
  const u = dx * COS_A - dz * SIN_A;
  const v = dx * SIN_A + dz * COS_A;
  return { u, v };
}

/**
 * Signed riverbed elevation relative to water level (0.08):
 * Negative = submerged riverbed (up to -1.55m deep in the middle),
 * Positive = dry grassy bank (cozywater cleanly discards dry areas and draws white shore foam!).
 */
export function riverHeightmap(x, z) {
  const { u, v } = worldToRiverLocal(x, z);

  // Subtle organic S-bend meander so shoreline foam feels hand-crafted
  const meander = Math.sin(u * 0.14) * 0.45 + Math.cos(u * 0.27) * 0.22;
  const halfW = RIVER_HALF_WIDTH + Math.sin(u * 0.21) * 0.25;
  const distAcross = Math.abs(v - meander);

  // Outside river length bounds -> dry land
  const endFade = Math.max(0, Math.abs(u) - RIVER_HALF_LENGTH);
  let h = (distAcross - halfW) * 0.46 + endFade * 0.6;

  // Raise shallow shoals right around each stepping stone so white foam rings hug every stone!
  for (let i = 0; i < STEPPING_STONES.length; i++) {
    const s = STEPPING_STONES[i];
    const d = Math.hypot(x - s.x, z - s.z);
    if (d < s.radius * 1.9) {
      const mound = Math.max(0, 1 - d / (s.radius * 1.85));
      h = Math.max(h, -0.55 + mound * 0.92);
    }
  }

  return Math.max(-1.6, Math.min(2.0, h));
}

/**
 * River current flow vector (flows NW -> SE along the diagonal river channel).
 */
export function riverFlow(x, z) {
  const depth = Math.max(0, 0.08 - riverHeightmap(x, z));
  const speed = 1.05 * THREE.MathUtils.smoothstep(depth, 0, 0.75);
  // Local +u in world space is (cosA, -sinA) -> SE direction
  return [COS_A * speed, -SIN_A * speed];
}

export function isPointInRiver(x, z, margin = 1.2) {
  const { u, v } = worldToRiverLocal(x, z);
  return Math.abs(u) < RIVER_HALF_LENGTH + margin && Math.abs(v) < RIVER_HALF_WIDTH + margin;
}

const WATER_TIME_STYLES = [
  // Day: bright Animal Crossing aqua-turquoise & crisp white shoreline/stepping-stone foam!
  {
    shallow: '#7ae8eb',
    deep: '#2f95db',
    sheet: '#e6feff',
    calm: 0.66,
    swell: 0.22,
    flowSpeed: 1.0,
    shoreFoam: 1.0,
    wakeFoam: 1.0,
    scatter: 0.85,
    glitter: 1.15,
    reflection: 0.95,
    wakeGlow: 0.0,
    glowColor: '#9ce6ff'
  },
  // Sunset: warm golden-coral reflections over nostalgic teal river
  {
    shallow: '#9ecbc2',
    deep: '#3b6d96',
    sheet: '#ffe5cc',
    calm: 0.72,
    swell: 0.2,
    flowSpeed: 0.88,
    shoreFoam: 0.9,
    wakeFoam: 0.95,
    scatter: 0.65,
    glitter: 1.35,
    reflection: 1.15,
    wakeGlow: 0.06,
    glowColor: '#ffd48a'
  },
  // Night: dreamy moonlit indigo river with starry sparkles & gentle stepping-stone shimmer
  {
    shallow: '#2a5a7d',
    deep: '#102548',
    sheet: '#6e9ac4',
    calm: 0.78,
    swell: 0.16,
    flowSpeed: 0.75,
    shoreFoam: 0.75,
    wakeFoam: 0.85,
    scatter: 0.25,
    glitter: 1.25,
    reflection: 1.25,
    wakeGlow: 0.22,
    glowColor: '#9ce6ff'
  }
];

/**
 * Build the CozyWater river instance for クレール川.
 */
export async function createClairluneCozyWater({
  renderer,
  scene,
  camera,
  townPointLights = []
}) {
  // Subtle sandy/pebble riverbed backing right underneath the river channel
  const riverBed = new THREE.Mesh(
    new THREE.PlaneGeometry(RIVER_HALF_LENGTH * 2 + 4, RIVER_HALF_WIDTH * 2 + 1.8),
    new THREE.MeshStandardMaterial({
      color: '#c9b896',
      roughness: 0.95,
      metalness: 0.0
    })
  );
  riverBed.rotation.x = -Math.PI / 2;
  riverBed.rotation.z = RIVER_ANGLE;
  riverBed.position.set(RIVER_CENTER_X, 0.015, RIVER_CENTER_Z);
  riverBed.receiveShadow = true;
  scene.add(riverBed);

  // CozyWater river surface (clipped strictly to riverHeightmap < level!)
  const water = new Water({
    renderer,
    scene,
    camera,
    bounds: {
      x0: -2,
      z0: -38,
      sizeX: 54,
      sizeZ: 34
    },
    level: 0.09,
    preset: 'river',
    quality: 'medium',
    shore: {
      source: { heightmap: riverHeightmap },
      flow: riverFlow,
      foam: {
        waterline: 1.0,
        rings: 1.45,
        streaks: 0.85,
        carry: true
      },
      swash: {
        height: 0.08,
        lace: true
      },
      ramp: {
        shallow: WATER_TIME_STYLES[0].shallow,
        deep: WATER_TIME_STYLES[0].deep,
        sheet: WATER_TIME_STYLES[0].sheet,
        shelf: 0.45
      }
    },
    wake: { window: 32, maxSources: 12 },
    optics: {
      fineGlitter: true,
      lamps: townPointLights
    },
    environment: 'auto'
  });

  await water.ready;

  // Add stepping stones as fixed wake obstacles so current ripples & foam wrap around them!
  STEPPING_STONES.forEach((s) => {
    water.addWakeSource({
      pose: () => ({ x: s.x, z: s.z, vx: 0, vz: 0 }),
      radius: s.radius
    });
  });

  water.setPreset({
    calm: WATER_TIME_STYLES[0].calm,
    swell: WATER_TIME_STYLES[0].swell,
    swellDepth: 1.8,
    flowSpeed: WATER_TIME_STYLES[0].flowSpeed,
    shoreFoam: WATER_TIME_STYLES[0].shoreFoam,
    wakeFoam: WATER_TIME_STYLES[0].wakeFoam,
    scatter: WATER_TIME_STYLES[0].scatter,
    glitter: WATER_TIME_STYLES[0].glitter,
    reflection: WATER_TIME_STYLES[0].reflection,
    shallow: WATER_TIME_STYLES[0].shallow,
    deep: WATER_TIME_STYLES[0].deep
  });

  function applyTimeOfDay(timeIndex) {
    const s = WATER_TIME_STYLES[timeIndex % WATER_TIME_STYLES.length];
    water.setPreset(
      {
        calm: s.calm,
        swell: s.swell,
        flowSpeed: s.flowSpeed,
        shallow: s.shallow,
        deep: s.deep,
        shoreFoam: s.shoreFoam,
        wakeFoam: s.wakeFoam,
        scatter: s.scatter,
        glitter: s.glitter,
        reflection: s.reflection,
        wakeGlow: s.wakeGlow,
        glowColor: s.glowColor
      },
      { blend: 0.35 }
    );
    water.setEnvironment('auto');
  }

  async function onResize() {
    try {
      await water.setQuality('medium');
    } catch {
      // ignore if resize fired mid-transition
    }
  }

  return {
    water,
    update(dt) {
      water.update(dt);
    },
    applyTimeOfDay,
    onResize
  };
}
