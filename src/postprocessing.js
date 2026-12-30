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
  // Clean multisampled HD-2D / Pixel Bonsai rendering:
  // Crisp NearestFilter pixel-art textures with ZERO screen-moiré shimmer!
  const composer = new EffectComposer(renderer, {
    frameBufferType: THREE.HalfFloatType,
    multisampling: 4
  });

  const renderPass = new RenderPass(initialScene, camera);
  composer.addPass(renderPass);

  const normalPass = new NormalPass(initialScene, camera);
  composer.addPass(normalPass);

  // Very gentle, clean warm corner contact occlusion
  const ssaoEffect = new SSAOEffect(camera, normalPass.texture, {
    blendFunction: BlendFunction.MULTIPLY,
    samples: 12,
    rings: 3,
    distanceThreshold: 0.7,
    distanceFalloff: 0.16,
    rangeThreshold: 0.008,
    rangeFalloff: 0.002,
    luminanceInfluence: 0.68,
    radius: 0.12,
    intensity: 0.65,
    bias: 0.036,
    color: new THREE.Color('#3b2d1f')
  });

  // Soft warm optical bloom for glowing night windows, streetlamps & fireflies
  const bloomEffect = new BloomEffect({
    mipmapBlur: true,
    luminanceThreshold: 1.1,
    luminanceSmoothing: 0.25,
    intensity: 0.25,
    radius: 0.58
  });

  const toneMappingEffect = new ToneMappingEffect({
    mode: ToneMappingMode.ACES_FILMIC
  });

  const effectPass = new EffectPass(
    camera,
    ssaoEffect,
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
