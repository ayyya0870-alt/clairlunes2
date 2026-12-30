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
    multisampling: 0
  });

  const renderPass = new RenderPass(initialScene, camera);
  composer.addPass(renderPass);

  const normalPass = new NormalPass(initialScene, camera);
  composer.addPass(normalPass);

  // Subtle crisp warm contact occlusion (keeps DQ7 / Pixel Bonsai diorama depth clean)
  const ssaoEffect = new SSAOEffect(camera, normalPass.texture, {
    blendFunction: BlendFunction.MULTIPLY,
    samples: 12,
    rings: 3,
    distanceThreshold: 0.72,
    distanceFalloff: 0.16,
    rangeThreshold: 0.008,
    rangeFalloff: 0.002,
    luminanceInfluence: 0.65,
    radius: 0.13,
    intensity: 0.82,
    bias: 0.036,
    color: new THREE.Color('#2f2419')
  });

  // Ultra-fine pixel-art snap (granularity 1.5–2px so intricate brick/roof/cobble/leaf pixels stay razor-sharp!)
  const pixelationEffect = new PixelationEffect(1.5);

  // Warm optical bloom for glowing night windows, streetlamps, marquee & fireflies (like Pixel Bonsai night!)
  const bloomEffect = new BloomEffect({
    mipmapBlur: true,
    luminanceThreshold: 1.08,
    luminanceSmoothing: 0.24,
    intensity: 0.28,
    radius: 0.6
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
      // Ultra-fine pixel snap: crisp 1.5px on desktop, native 1px on small mobile screens
      pixelationEffect.granularity = w < 640 ? 1 : 1.5;
    },
    render(dt) {
      composer.render(dt);
    }
  };
}
