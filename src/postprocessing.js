import * as THREE from 'three';
import {
  BlendFunction,
  BloomEffect,
  EffectComposer,
  EffectPass,
  NormalPass,
  PixelationEffect,
  RenderPass,
  SSAOEffect,
  ToneMappingEffect,
  ToneMappingMode
} from 'postprocessing';

export function createPostProcessing(renderer, initialScene, camera) {
  const composer = new EffectComposer(renderer, {
    frameBufferType: THREE.HalfFloatType,
    multisampling: 0 // crisp pixel-art edges without MSAA softening
  });

  const renderPass = new RenderPass(initialScene, camera);
  composer.addPass(renderPass);

  const normalPass = new NormalPass(initialScene, camera);
  composer.addPass(normalPass);

  // Soft warm Animal Crossing / Ghibli corner occlusion
  const ssaoEffect = new SSAOEffect(camera, normalPass.texture, {
    blendFunction: BlendFunction.MULTIPLY,
    samples: 12,
    rings: 3,
    distanceThreshold: 0.72,
    distanceFalloff: 0.16,
    rangeThreshold: 0.008,
    rangeFalloff: 0.002,
    luminanceInfluence: 0.62,
    radius: 0.14,
    intensity: 0.95,
    bias: 0.036,
    color: new THREE.Color('#3b2d1f')
  });

  // Fine detailed pixel-art pass (HD-2D / DS-era crisp fine pixels!)
  const pixelationEffect = new PixelationEffect(3);

  // Warm optical bloom for streetlamps, lit shop windows, marquee & police beacon
  const bloomEffect = new BloomEffect({
    mipmapBlur: true,
    luminanceThreshold: 1.08,
    luminanceSmoothing: 0.25,
    intensity: 0.28,
    radius: 0.62
  });

  const toneMappingEffect = new ToneMappingEffect({
    mode: ToneMappingMode.ACES_FILMIC
  });

  const effectPass = new EffectPass(
    camera,
    ssaoEffect,
    pixelationEffect,
    bloomEffect,
    toneMappingEffect
  );
  composer.addPass(effectPass);

  return {
    composer,
    renderPass,
    normalPass,
    bloomEffect,
    ssaoEffect,
    pixelationEffect,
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
      // Keep fine detailed pixel density across both desktop and mobile screens
      pixelationEffect.granularity = w < 640 ? 2 : 3;
    },
    render(dt) {
      composer.render(dt);
    }
  };
}
