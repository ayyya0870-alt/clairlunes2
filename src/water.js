// Crisp fine-pixel-art stylized river shader for クレール川 (Animal Crossing / HD-2D cozy style).
// Renders guaranteed-visible animated pixel ripples, shoreline white foam,
// foam rings & current wakes around all 5 stepping stones, and Day/Sunset/Night reflections!
import * as THREE from 'three';

export const RIVER_CENTER_X = 25.0;
export const RIVER_CENTER_Z = -21.5;
export const RIVER_ANGLE = -0.46; // radians
export const RIVER_HALF_WIDTH = 4.35;
export const RIVER_HALF_LENGTH = 30.0;

export const STEPPING_STONES = [-2, -1, 0, 1, 2].map((i) => ({
  x: 21.5 + i * 0.9,
  z: -23.0 + i * 1.4,
  radius: 0.9
}));

const COS_A = Math.cos(RIVER_ANGLE);
const SIN_A = Math.sin(RIVER_ANGLE);

export function worldToRiverLocal(x, z) {
  const dx = x - RIVER_CENTER_X;
  const dz = z - RIVER_CENTER_Z;
  const u = dx * COS_A - dz * SIN_A;
  const v = dx * SIN_A + dz * COS_A;
  return { u, v };
}

export function isPointInRiver(x, z, margin = 1.2) {
  const { u, v } = worldToRiverLocal(x, z);
  return Math.abs(u) < RIVER_HALF_LENGTH + margin && Math.abs(v) < RIVER_HALF_WIDTH + margin;
}

const RIVER_PALETTES = [
  // Day: DQ7 / Pixel Bonsai vibrant azure-cobalt pixel water with crisp cyan ripples & white foam
  {
    deep: new THREE.Color('#1d56c4'),
    mid: new THREE.Color('#2d7ce0'),
    shallow: new THREE.Color('#5ecdf0'),
    foam: new THREE.Color('#f0feff'),
    sparkle: new THREE.Color('#ffffff')
  },
  // Sunset: nostalgic warm coral-amber reflections over dusk teal
  {
    deep: new THREE.Color('#3b5f8c'),
    mid: new THREE.Color('#7c7e9e'),
    shallow: new THREE.Color('#d99b84'),
    foam: new THREE.Color('#ffe7cc'),
    sparkle: new THREE.Color('#ffcf80')
  },
  // Night: moonlit indigo river with starry pixel glints
  {
    deep: new THREE.Color('#0f2247'),
    mid: new THREE.Color('#1c3c6e'),
    shallow: new THREE.Color('#2d5a8a'),
    foam: new THREE.Color('#9ec4e8'),
    sparkle: new THREE.Color('#ffe9a6')
  }
];

/**
 * Build the guaranteed-visible fine-pixel-art stylized river for クレール川.
 */
export async function createClairluneCozyWater({ scene }) {
  // Warm sandy/pebble riverbank border peeking right around the water edge
  const bankSand = new THREE.Mesh(
    new THREE.PlaneGeometry(RIVER_HALF_LENGTH * 2 + 2, RIVER_HALF_WIDTH * 2 + 1.4),
    new THREE.MeshStandardMaterial({
      color: '#d9c496',
      roughness: 0.95,
      metalness: 0.0
    })
  );
  bankSand.rotation.x = -Math.PI / 2;
  bankSand.rotation.z = RIVER_ANGLE;
  bankSand.position.set(RIVER_CENTER_X, 0.025, RIVER_CENTER_Z);
  bankSand.receiveShadow = true;
  scene.add(bankSand);

  // Convert stepping stone positions into local river (u, v) coordinates for crisp foam rings!
  const stoneUniforms = STEPPING_STONES.map((s) => {
    const { u, v } = worldToRiverLocal(s.x, s.z);
    return new THREE.Vector3(u, v, s.radius);
  });

  const uniforms = {
    uTime: { value: 0 },
    uHalfW: { value: RIVER_HALF_WIDTH },
    uDeep: { value: RIVER_PALETTES[0].deep.clone() },
    uMid: { value: RIVER_PALETTES[0].mid.clone() },
    uShallow: { value: RIVER_PALETTES[0].shallow.clone() },
    uFoam: { value: RIVER_PALETTES[0].foam.clone() },
    uSparkle: { value: RIVER_PALETTES[0].sparkle.clone() },
    uStones: { value: stoneUniforms }
  };

  const riverMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: false,
    depthWrite: true,
    vertexShader: /* glsl */ `
      varying vec2 vLocalUV;
      void main() {
        // PlaneGeometry lies in local XY before rotation; X is along river (u), Y is across river (-v)
        vLocalUV = vec2(position.x, -position.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uHalfW;
      uniform vec3 uDeep;
      uniform vec3 uMid;
      uniform vec3 uShallow;
      uniform vec3 uFoam;
      uniform vec3 uSparkle;
      uniform vec3 uStones[5];
      varying vec2 vLocalUV;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        // Ultra-fine crisp pixel-art grid (0.08m pixels — DQ7 / Pixel Bonsai detail!)
        float px = 0.08;
        vec2 p = floor(vLocalUV / px) * px;
        float u = p.x;
        float v = p.y;

        // Gentle organic bank meander
        float meander = sin(u * 0.18) * 0.28 + cos(u * 0.35) * 0.14;
        float distFromCenter = abs(v - meander);
        float edgeDist = uHalfW - distFromCenter;

        // Layered pixel water color by depth from banks
        vec3 col = uDeep;
        if (edgeDist < 2.2) col = uMid;
        if (edgeDist < 1.05) col = uShallow;

        // Fine pixel wave dashes moving downstream (+u)
        float flowU = u - floor(uTime * 12.0) * 0.08;
        vec2 waveCell = floor(vec2(flowU * 1.35, v * 2.1));
        float cellRand = hash21(waveCell);
        vec2 cellF = fract(vec2(flowU * 1.35, v * 2.1));
        float waveDash = step(0.74, cellRand)
                       * step(0.15, cellF.x) * step(cellF.x, 0.85)
                       * step(0.38, cellF.y) * step(cellF.y, 0.62);
        col = mix(col, mix(uShallow, uFoam, 0.45), waveDash * 0.68);

        // Crisp fine animated white shoreline foam hugging both banks!
        float shoreWave = sin(u * 1.0 - uTime * 2.4) * 0.14 + sin(u * 2.3 + uTime * 1.7) * 0.06;
        float bankFoam = step(edgeDist, 0.36 + shoreWave);
        float laceFoam = step(edgeDist, 0.72 + shoreWave * 1.3) * step(0.64, hash21(floor(vec2(u * 3.4 - uTime * 0.8, v * 3.4))));
        col = mix(col, uFoam, max(bankFoam, laceFoam * 0.72));

        // Crisp fine white foam rings & downstream wakes around all 5 stepping stones!
        for (int i = 0; i < 5; i++) {
          vec3 st = uStones[i];
          vec2 dVec = p - st.xy;
          float d = length(dVec);
          float pulse = fract(uTime * 0.55 + float(i) * 0.23);
          float ringR = st.z + 0.12 + pulse * 0.58;
          float hug = step(d, st.z + 0.2) * step(st.z - 0.12, d);
          float ring = step(abs(d - ringR), 0.08) * (1.0 - pulse);
          float wake = step(0.0, dVec.x) * step(dVec.x, 1.65)
                     * step(abs(dVec.y), st.z * 0.52 * (1.0 - dVec.x / 1.9))
                     * step(0.6, hash21(floor(vec2((u - uTime * 2.0) * 4.0, v * 4.0))));
          if (d < st.z + 0.68) {
            col = mix(col, uShallow, 0.45);
          }
          col = mix(col, uFoam, clamp(max(hug, max(ring * 0.85, wake * 0.7)), 0.0, 1.0));
        }

        // Twinkling ultra-fine pixel sunlit sparkles / moonlight glints
        float glintTick = floor(uTime * 5.0);
        float glintSeed = hash21(floor(p * 2.6) + glintTick * 0.17);
        float glint = step(0.988, glintSeed) * step(0.45, edgeDist);
        col = mix(col, uSparkle, glint);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const riverMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(RIVER_HALF_LENGTH * 2, RIVER_HALF_WIDTH * 2, 1, 1),
    riverMat
  );
  riverMesh.rotation.x = -Math.PI / 2;
  riverMesh.rotation.z = RIVER_ANGLE;
  riverMesh.position.set(RIVER_CENTER_X, 0.055, RIVER_CENTER_Z);
  scene.add(riverMesh);

  function applyTimeOfDay(timeIndex) {
    const pal = RIVER_PALETTES[timeIndex % RIVER_PALETTES.length];
    uniforms.uDeep.value.copy(pal.deep);
    uniforms.uMid.value.copy(pal.mid);
    uniforms.uShallow.value.copy(pal.shallow);
    uniforms.uFoam.value.copy(pal.foam);
    uniforms.uSparkle.value.copy(pal.sparkle);
  }

  return {
    riverMesh,
    update(dt) {
      uniforms.uTime.value += dt;
    },
    applyTimeOfDay,
    onResize() {}
  };
}
