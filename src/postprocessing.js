import * as THREE from 'three';
import {
  BlendFunction,
  BloomEffect,
  EffectComposer,
  EffectPass,
  NormalPass,
  RenderPass,
  SSAOEffect,
  ToneMappingEffect,
  ToneMappingMode
} from 'postprocessing';

export function createPostProcessing(renderer, initialScene, camera) {
  const composer = new EffectComposer(renderer, {
    frameBufferType: THREE.HalfFloatType,
    multisampling: 4
  });

  const renderPass = new RenderPass(initialScene, camera);
  composer.addPass(renderPass);

  const normalPass = new NormalPass(initialScene, camera);
  composer.addPass(normalPass);

  // Soft warm Animal Crossing / Ghibli corner occlusion (light & airy, never muddy)
  const ssaoEffect = new SSAOEffect(camera, normalPass.texture, {
    blendFunction: BlendFunction.MULTIPLY,
    samples: 16,
    rings: 4,
    distanceThreshold: 0.72,
    distanceFalloff: 0.16,
    rangeThreshold: 0.008,
    rangeFalloff: 0.002,
    luminanceInfluence: 0.62,
    radius: 0.15,
    intensity: 1.02,
    bias: 0.036,
    color: new THREE.Color('#3b2d1f')
  });

  // Warm optical bloom for streetlamps, lit shop windows, marquee & police beacon
  const bloomEffect = new BloomEffect({
    mipmapBlur: true,
    luminanceThreshold: 1.05,
    luminanceSmoothing: 0.25,
    intensity: 0.35,
    radius: 0.68
  });

  const toneMappingEffect = new ToneMappingEffect({
    mode: ToneMappingMode.ACES_FILMIC
  });

  const effectPass = new EffectPass(camera, ssaoEffect, bloomEffect, toneMappingEffect);
  composer.addPass(effectPass);

  return {
    composer,
    renderPass,
    normalPass,
    bloomEffect,
    ssaoEffect,
    setScene(scene) {
      if (renderPass.mainScene !== scene) {
        renderPass.mainScene = scene;
        normalPass.mainScene = scene;
      }
    },
    setBloom(intensity, threshold) {
      bloomEffect.intensity = intensity;
      bloomEffect.luminanceMaterial.threshold = threshold;
    },
    setSize(w, h) {
      composer.setSize(w, h, false);
    },
    render(dt) {
      composer.render(dt);
    }
  };
}
