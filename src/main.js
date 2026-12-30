import * as THREE from 'three';
import { state, TIME_PRESETS } from './state.js';
import { loadHDRIs, loadModels } from './assets.js';
import { nightWindowMaterials } from './textures.js';
import { buildTown } from './town.js';
import { buildKissatenInterior } from './interior.js';
import { buildNPCs } from './npcs.js';
import { createPlayerController } from './player.js';
import { createPostProcessing } from './postprocessing.js';
import { createUI } from './ui.js';
import { GHIBLI_U, buildGhibliSkyAndStars } from './ghibli.js';
import { createClairluneCozyWater } from './water.js';

async function bootstrap() {
  const container = document.getElementById('game-container');
  const canvas = document.getElementById('webgl-canvas');
  const loadingOverlay = document.getElementById('loading-overlay');
  const loadingStatus = document.getElementById('loading-status');

  const setStatus = (msg) => {
    if (loadingStatus) loadingStatus.textContent = msg;
  };

  // WebGLRenderer (postprocessing handles ACES Filmic tone mapping & MSAA)
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: 'high-performance',
    stencil: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 340);

  const townScene = new THREE.Scene();
  townScene.background = new THREE.Color('#8cd7f7');
  townScene.fog = new THREE.Fog('#c9eef8', 115, 250);

  const interiorScene = new THREE.Scene();
  interiorScene.background = new THREE.Color('#2b1c12');

  // Lights for Town
  const hemiLight = new THREE.HemisphereLight('#fffef5', '#6ea854', 0.72);
  townScene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#fff5d4', 2.35);
  sunLight.position.set(30, 44, 24);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.left = -56;
  sunLight.shadow.camera.right = 56;
  sunLight.shadow.camera.top = 50;
  sunLight.shadow.camera.bottom = -50;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 135;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.03;
  townScene.add(sunLight);

  // Load Poly Haven HDRIs & Kenney CC0 GLB Models in parallel!
  setStatus('Poly Haven 環境マップと Kenney 3Dモデルを読み込み中...');
  const [hdriEnvs] = await Promise.all([
    loadHDRIs(renderer, setStatus),
    loadModels(setStatus)
  ]);

  setStatus('Clairlune の街と川を組み立てています...');

  // Build Painterly Ghibli Sky Dome & Twinkling Night Stars
  const ghibliSky = buildGhibliSkyAndStars(townScene, renderer);

  // Build Town, Interior, NPCs & Player
  const town = buildTown(townScene);
  const interior = buildKissatenInterior(interiorScene);
  const npcs = buildNPCs(townScene, town.townInteractables);
  const player = createPlayerController(townScene, interiorScene);

  // Initialize CozyWater stylized river (shoreline foam, stepping-stone wakes & sky reflections!)
  let cozyWater = null;
  try {
    cozyWater = await createClairluneCozyWater({
      renderer,
      scene: townScene,
      camera,
      townPointLights: town.townPointLights
    });
  } catch (err) {
    console.warn('[CozyWater] Fallback warning:', err);
  }

  // Postprocessing (Bloom + warm soft SSAO + ACES Filmic Tone Mapping)
  const post = createPostProcessing(renderer, townScene, camera);

  // Use Sunset HDRI subtly as warm ambient env for interior too
  if (hdriEnvs[1]?.envMap) {
    interiorScene.environment = hdriEnvs[1].envMap;
    interiorScene.environmentIntensity = 0.35;
  }

  let ui = null;

  function applyTimeOfDay(idx) {
    state.timeIndex = idx % TIME_PRESETS.length;
    const p = TIME_PRESETS[state.timeIndex];
    const hdri = hdriEnvs[state.timeIndex];

    // Poly Haven HDRI powers rich PBR environment bounce & reflections,
    // while Ghibli Sky Dome + Stars render the vibrant Animal Crossing / Ghibli sky!
    if (hdri?.envMap) {
      townScene.environment = hdri.envMap;
      townScene.environmentIntensity = p.envIntensity;
    }
    townScene.background = new THREE.Color(p.sky);
    townScene.fog.color.set(p.fog);

    hemiLight.color.set(p.hemiSky);
    hemiLight.groundColor.set(p.hemiGround);
    hemiLight.intensity = p.hemiInt;
    sunLight.color.set(p.sunCol);
    sunLight.intensity = p.sunInt;
    sunLight.position.set(p.sunPos[0], p.sunPos[1], p.sunPos[2]);

    ghibliSky.applySkyTime(state.timeIndex, p.sunPos);

    const winEmit = state.timeIndex === 0 ? 0.0 : state.timeIndex === 1 ? 1.1 : 2.1;
    nightWindowMaterials.forEach((item) => {
      item.mat.map = p.isNight ? item.nightTex : item.dayTex;
      item.mat.emissiveIntensity = winEmit;
      item.mat.needsUpdate = true;
    });

    town.applyTownLightingState(state.timeIndex, p);
    if (cozyWater) {
      cozyWater.applyTimeOfDay(state.timeIndex);
    }
    if (state.mode === 'town') {
      post.setBloom(p.bloomIntensity, p.bloomThreshold);
    }

    if (ui) ui.setTimeButtonLabel(p.label);
  }

  ui = createUI(state, {
    landmarks: town.landmarks,
    onTimeCycle: () => applyTimeOfDay(state.timeIndex + 1),
    onSwitchScene: (targetMode) => {
      const targetScene = targetMode === 'interior' ? interiorScene : townScene;
      post.setScene(targetScene);
      if (targetMode === 'interior') {
        post.setBloom(0.58, 0.95);
      } else {
        const p = TIME_PRESETS[state.timeIndex];
        post.setBloom(p.bloomIntensity, p.bloomThreshold);
      }
    }
  });

  function resize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    post.setSize(w, h);
    if (cozyWater) cozyWater.onResize();
  }

  window.addEventListener('resize', resize);
  resize();
  applyTimeOfDay(0);
  ui.updateAreaLabel();

  // Hide loading overlay smoothly
  if (loadingOverlay) {
    loadingOverlay.classList.add('hidden');
  }

  let lastTime = 0;
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;

    // Drive Ghibli wind sway, leaf flutter & star twinkle
    GHIBLI_U.uTime.value = now * 0.001;

    town.update(dt, now, state);
    if (state.mode === 'interior') interior.update(dt);
    npcs.update(dt, now, state);
    player.update(dt, now, state, {
      townColliders: town.townColliders,
      interiorColliders: interior.interiorColliders,
      townInteractables: town.townInteractables,
      interiorInteractables: interior.interiorInteractables,
      isMapOpen: ui.isMapOpen,
      onAreaChange: ui.updateAreaLabel
    });

    ui.updateInteractHint();

    const dist = state.mode === 'interior' ? 18.2 : 50.0;
    const height = state.mode === 'interior' ? 14.2 : 41.0;
    const camX = state.x + Math.sin(state.camYaw) * dist;
    const camZ = state.z + Math.cos(state.camYaw) * dist;
    camera.position.set(camX, height, camZ);
    camera.lookAt(state.x, 1.0, state.z - 0.8);

    // Update CozyWater offscreen reflections & waves before rendering town
    if (cozyWater && state.mode === 'town') {
      cozyWater.update(dt);
    }

    post.setScene(state.mode === 'interior' ? interiorScene : townScene);
    post.render(dt);
  }

  requestAnimationFrame(animate);
}

bootstrap().catch((err) => {
  console.error('[Clairlune] Bootstrap failed:', err);
});
