import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { makeSmoothTexture } from './textures.js';

export const MODEL_MANIFEST = {
  // Suburban houses (Kenney City Kit Suburban)
  'house-a': './models/suburban/house-a.glb',
  'house-b': './models/suburban/house-b.glb',
  'house-c': './models/suburban/house-c.glb',
  'house-d': './models/suburban/house-d.glb',
  'house-e': './models/suburban/house-e.glb',
  'house-g': './models/suburban/house-g.glb',
  'house-j': './models/suburban/house-j.glb',
  'planter': './models/suburban/planter.glb',

  // Commercial shops (Kenney City Kit Commercial)
  'shop-a': './models/commercial/shop-a.glb',
  'shop-b': './models/commercial/shop-b.glb',
  'shop-c': './models/commercial/shop-c.glb',
  'shop-d': './models/commercial/shop-d.glb',
  'shop-e': './models/commercial/shop-e.glb',
  'shop-f': './models/commercial/shop-f.glb',
  'shop-g': './models/commercial/shop-g.glb',
  'shop-h': './models/commercial/shop-h.glb',
  'shop-k': './models/commercial/shop-k.glb',
  'parasol': './models/commercial/parasol.glb',

  // Nature Kit (Kenney Nature Kit)
  'tree-oak': './models/nature/tree-oak.glb',
  'tree-default': './models/nature/tree-default.glb',
  'tree-fall': './models/nature/tree-fall.glb',
  'tree-fat': './models/nature/tree-fat.glb',
  'flower-red': './models/nature/flower-red.glb',
  'flower-yellow': './models/nature/flower-yellow.glb',
  'flower-purple': './models/nature/flower-purple.glb',
  'stepping-stone': './models/nature/stepping-stone.glb',

  // Street props (Kenney City Kit Roads & Retro Urban Kit)
  'streetlamp': './models/roads/streetlamp.glb',
  'bench': './models/retro/bench.glb',

  // Interior furniture (Kenney Furniture Kit)
  'coffee-machine': './models/interior/coffee-machine.glb',
  'table-lamp': './models/interior/table-lamp.glb',
  'potted-plant': './models/interior/potted-plant.glb',
  'bookcase': './models/interior/bookcase.glb',
  'sofa': './models/interior/sofa.glb',
  'chair': './models/interior/chair.glb'
};

const HDRI_MANIFEST = [
  { key: 'day', path: './hdri/day.hdr', fallback: ['#58b4e8', '#c9ecfa', '#78a862', 'rgba(255,250,225,0.95)'] },
  { key: 'sunset', path: './hdri/sunset.hdr', fallback: ['#5c548a', '#f7a568', '#6b4c3b', 'rgba(255,190,110,0.95)'] },
  { key: 'night', path: './hdri/night.hdr', fallback: ['#0d1429', '#253863', '#1c2438', 'rgba(200,220,255,0.75)'] }
];

const modelCache = new Map();

function bakeFallbackEnvMap(pmremGenerator, [topCol, midCol, botCol, sunCol]) {
  const envTex = makeSmoothTexture(256, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, topCol);
    g.addColorStop(0.48, midCol);
    g.addColorStop(0.54, botCol);
    g.addColorStop(1.0, botCol);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const sg = ctx.createRadialGradient(w * 0.72, h * 0.3, 2, w * 0.72, h * 0.3, 40);
    sg.addColorStop(0, sunCol);
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, w, h);
  });
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  const rt = pmremGenerator.fromEquirectangular(envTex);
  envTex.dispose();
  return rt.texture;
}

/**
 * Load Poly Haven .hdr environment maps via RGBELoader + PMREMGenerator.
 * Returns array [dayEnv, sunsetEnv, nightEnv] of { envMap, skyTexture }.
 */
export async function loadHDRIs(renderer, onStatus) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const rgbeLoader = new RGBELoader();

  const results = await Promise.all(
    HDRI_MANIFEST.map(async (entry) => {
      try {
        const hdrTex = await rgbeLoader.loadAsync(entry.path);
        hdrTex.mapping = THREE.EquirectangularReflectionMapping;
        const envRT = pmremGenerator.fromEquirectangular(hdrTex);
        if (onStatus) onStatus(`環境マップ (${entry.key}) を読み込みました`);
        return {
          key: entry.key,
          envMap: envRT.texture,
          skyTexture: hdrTex,
          isRealHDRI: true
        };
      } catch (err) {
        console.warn(`[HDRI] Fallback for ${entry.path}:`, err);
        return {
          key: entry.key,
          envMap: bakeFallbackEnvMap(pmremGenerator, entry.fallback),
          skyTexture: null,
          isRealHDRI: false
        };
      }
    })
  );

  pmremGenerator.dispose();
  return results;
}

/**
 * Preload all Kenney CC0 .glb models into memory via GLTFLoader.
 */
export async function loadModels(onStatus) {
  const loader = new GLTFLoader();
  const entries = Object.entries(MODEL_MANIFEST);
  let loaded = 0;

  await Promise.all(
    entries.map(async ([key, path]) => {
      try {
        const gltf = await loader.loadAsync(path);
        const root = gltf.scene;
        root.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        modelCache.set(key, {
          scene: root,
          box,
          size,
          center
        });
      } catch (err) {
        console.warn(`[GLB] Could not load ${key} (${path}):`, err);
      } finally {
        loaded++;
        if (onStatus) {
          onStatus(`3Dモデルを読み込み中... (${loaded}/${entries.length})`);
        }
      }
    })
  );

  return modelCache;
}

export function hasModel(key) {
  return modelCache.has(key);
}

/**
 * Instantiate a cached Kenney .glb model normalized to a target bounding box or height,
 * centered on X/Z and grounded cleanly at y = 0.
 */
export function instantiateModel(key, opts = {}) {
  const entry = modelCache.get(key);
  if (!entry) return null;

  const {
    targetWidth = null,
    targetDepth = null,
    targetHeight = null,
    uniformScale = null,
    fitFootprint = false,
    rotY = 0,
    castShadow = true,
    receiveShadow = true,
    tint = null,
    envMapIntensity = 0.85,
    roughnessScale = 1.0
  } = opts;

  const wrapper = new THREE.Group();
  const clone = entry.scene.clone(true);

  const sx = entry.size.x || 1;
  const sy = entry.size.y || 1;
  const sz = entry.size.z || 1;

  let scaleX = 1;
  let scaleY = 1;
  let scaleZ = 1;

  if (uniformScale !== null) {
    scaleX = scaleY = scaleZ = uniformScale;
  } else if (fitFootprint && targetWidth && targetDepth) {
    scaleX = targetWidth / sx;
    scaleZ = targetDepth / sz;
    scaleY = targetHeight ? targetHeight / sy : (scaleX + scaleZ) * 0.5;
  } else if (targetHeight && !targetWidth && !targetDepth) {
    const s = targetHeight / sy;
    scaleX = scaleY = scaleZ = s;
  } else if (targetWidth && targetDepth) {
    let s = Math.min(targetWidth / sx, targetDepth / sz);
    if (targetHeight && sy * s > targetHeight * 1.35) {
      s = (targetHeight * 1.35) / sy;
    }
    scaleX = scaleY = scaleZ = s;
    if (targetHeight) {
      scaleY = THREE.MathUtils.clamp(targetHeight / sy, s * 0.82, s * 1.15);
    }
  } else if (targetWidth) {
    const s = targetWidth / sx;
    scaleX = scaleY = scaleZ = s;
  }

  clone.scale.set(scaleX, scaleY, scaleZ);
  clone.position.set(
    -entry.center.x * scaleX,
    -entry.box.min.y * scaleY,
    -entry.center.z * scaleZ
  );

  const tintColor = tint ? new THREE.Color(tint) : null;

  clone.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = castShadow;
    node.receiveShadow = receiveShadow;

    const applyMat = (m) => {
      const mat = m.clone();
      if (mat.map) {
        mat.map.magFilter = THREE.NearestFilter;
        mat.map.minFilter = THREE.LinearMipmapLinearFilter;
        mat.map.generateMipmaps = true;
        mat.map.anisotropy = 4;
        mat.map.needsUpdate = true;
      }
      if (mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial) {
        mat.envMapIntensity = envMapIntensity;
        if (roughnessScale !== 1.0) {
          mat.roughness = THREE.MathUtils.clamp(mat.roughness * roughnessScale, 0.15, 0.98);
        }
        if (tintColor) {
          mat.color.lerp(tintColor, 0.18);
        }
      }
      return mat;
    };

    if (Array.isArray(node.material)) {
      node.material = node.material.map(applyMat);
    } else if (node.material) {
      node.material = applyMat(node.material);
    }
  });

  wrapper.add(clone);
  wrapper.rotation.y = rotY;
  wrapper.userData.fittedSize = new THREE.Vector3(sx * scaleX, sy * scaleY, sz * scaleZ);
  return wrapper;
}
