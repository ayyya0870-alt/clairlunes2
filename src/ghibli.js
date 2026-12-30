// Ghibli / Animal Crossing-inspired painterly toon shading, swaying meadow grass,
// painterly sky dome, and twinkling night starfield.
// Adapted from nicksonthc/ghibli-threejs (MIT License).
import * as THREE from 'three';

export const GHIBLI_U = {
  uTime: { value: 0 },
  uWind: { value: 1.0 },
  uSunLum: { value: 2.0 },
  uPuff: { value: 0.65 },
  uBands: { value: 3.0 },
  uSoft: { value: 0.16 },
  uToonMix: { value: 0.72 },
  uSss: { value: 0.48 },
  uSssColor: { value: new THREE.Color(0xd8ff72) },
  uRim: { value: 0.28 },
  uRimColor: { value: new THREE.Color(0xc8ff98) },
  uFleck: { value: 0.42 },
  uFleckScale: { value: 2.6 },
  uSway: { value: 0.85 },
  uFlutter: { value: 0.032 },
  uBarkWarm: { value: new THREE.Color(0x96633d) },
  uBarkWarmMix: { value: 0.32 },
  uBarkGrain: { value: 0.38 },
  uBarkRootAO: { value: 0.35 },
  uBarkCanopyAO: { value: 0.22 },
  uShadowFill: { value: new THREE.Color(0xffcfa0) },
  uShadowFillK: { value: 0.18 }
};

const PARS = /* glsl */ `
  uniform float uPuff, uBands, uSoft, uToonMix, uSss, uRim, uFleck, uFleckScale, uBarkWarmMix, uBarkGrain, uBarkRootAO, uBarkCanopyAO, uShadowFillK, uSunLum;
  uniform vec3 uSssColor, uRimColor, uBarkWarm, uShadowFill;
`;

const GLSL_NOISE = /* glsl */ `
  float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1,0)),u.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x), u.y); }
  float fbm2(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+vec2(17.1,9.7); a*=.5; } return s/.9375; }
  float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
  float vn3(vec3 p){ vec3 i=floor(p), f=fract(p); vec3 u=f*f*(3.-2.*f);
    return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),u.x), mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),u.x), u.y),
               mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),u.x), mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),u.x), u.y), u.z); }
  float fbm3(vec3 p){ float s=0., a=.5; for(int i=0;i<3;i++){ s+=a*vn3(p); p=p*2.07+vec3(11.3,7.1,5.9); a*=.5; } return s/.875; }
`;

const GLSL_WIND = /* glsl */ `
  vec3 windOffset(vec3 wp, float w, float fw){
    float t = uTime;
    float gust = .55 + .45*sin(t*.38 + wp.x*.05)*sin(t*.25 + wp.z*.07);
    float sway = sin(t*1.7 + wp.x*.55 + wp.z*.35) + .35*sin(t*3.7 + wp.x*1.9 - wp.z*1.3);
    vec3 o = vec3(.55, 0., .35)*sway*gust*w*uSway;
    float fl = sin(t*6.3 + wp.x*7.1 + wp.y*4.3 + wp.z*5.7)*(.55 + .45*sin(t*2.9 + wp.z*3.1 + wp.x*1.7));
    o += vec3(.5, .8, .5)*fl*fw*uFlutter*(.4 + .6*gust);
    return o*uWind;
  }
`;

const GLSL_LIT = /* glsl */ `
  float toonRamp(float x){
    float n = max(uBands, 1.);
    float s = pow(x, .85)*n;
    float f = floor(s);
    float t = smoothstep(.5-uSoft, .5+uSoft, fract(s));
    return mix(x, clamp((f+t)/n, 0., 1.), uToonMix);
  }
  float gLit = 0.;
  void RE_Direct_Toon(const in IncidentLight dl, const in vec3 gp, const in vec3 gn, const in vec3 gv, const in vec3 gcn, const in PhysicalMaterial m, inout ReflectedLight rl){
    float ndl = saturate(dot(gn, dl.direction));
    gLit = max(gLit, ndl*saturate(dot(dl.color, vec3(.2126,.7152,.0722))/max(uSunLum, 1e-3)));
    IncidentLight tl = dl;
    #ifdef G_TOON
      tl.color *= clamp(toonRamp(ndl)/max(ndl, 1e-3), 0., 3.5);
    #endif
    RE_Direct_Physical(tl, gp, gn, gv, gcn, m, rl);
    #ifdef G_SSS
      float back = pow(saturate(dot(-gv, dl.direction)), 3.)*uSss;
      rl.directDiffuse += back*dl.color*uSssColor*m.diffuseColor;
    #endif
  }
`;

/**
 * Patch any MeshStandardMaterial / MeshPhysicalMaterial with Ghibli + Animal Crossing
 * banded cel shading, warm shadow fill, subsurface leaf glow, rim highlight, and breeze sway.
 */
export function patchGhibli(mat, o = {}) {
  if (!mat || !(mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial)) return mat;
  const key = 'ghibli_' + JSON.stringify(o, (_k, v) => (typeof v === 'function' ? String(v) : v));
  mat.customProgramCacheKey = () => key;
  const fill = o.fill !== false;

  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, GHIBLI_U, o.uniforms || {});

    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime, uWind, uSway, uFlutter;
        varying vec3 vWPos;
        varying vec3 vLocal;
        ${GLSL_NOISE}
        ${GLSL_WIND}
        ${o.vertexPars || ''}`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vLocal = position;
        ${o.vertexBegin || ''}`
      )
      .replace(
        '#include <project_vertex>',
        `
        vec4 mvPosition = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        vec4 wPos = modelMatrix * mvPosition;
        ${o.wind || o.flutter ? `wPos.xyz += windOffset(wPos.xyz, ${o.wind || '0.'}, ${o.flutter || '0.'});` : ''}
        vWPos = wPos.xyz;
        mvPosition = viewMatrix * wPos;
        gl_Position = projectionMatrix * mvPosition;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `
        #if defined( USE_SHADOWMAP ) || defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
          vec4 worldPosition = wPos;
        #endif`
      );

    if (!sh.fragmentShader.includes('#include <common>')) return;

    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <common>',
      `#include <common>
      ${o.toon ? '#define G_TOON' : ''}
      ${o.sss ? '#define G_SSS' : ''}
      uniform float uTime;
      varying vec3 vWPos;
      varying vec3 vLocal;
      ${PARS}
      ${GLSL_NOISE}
      ${o.fragmentPars || ''}`
    );

    if (!sh.fragmentShader.includes('lights_physical_pars_fragment')) return;

    if (o.toon || o.sss || fill) {
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <lights_physical_pars_fragment>',
          `#include <lights_physical_pars_fragment>
          ${GLSL_LIT}`
        )
        .replace(
          '#include <lights_fragment_begin>',
          THREE.ShaderChunk.lights_fragment_begin.replaceAll(
            'RE_Direct( directLight,',
            'RE_Direct_Toon( directLight,'
          )
        )
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
          {
            ${fill ? 'reflectedLight.indirectDiffuse += BRDF_Lambert(diffuseColor.rgb) * uShadowFill * uShadowFillK * (1. - gLit) * PI;' : ''}
            ${
              o.rim
                ? `#if NUM_DIR_LIGHTS > 0
              float rimF = pow(1. - saturate(dot(normal, geometryViewDir)), 3.) * uRim * (.35 + .65 * saturate(dot(normal, directionalLights[0].direction) + .35));
              reflectedLight.indirectDiffuse += uRimColor * rimF * (.35 + diffuseColor.rgb);
            #endif`
                : ''
            }
          }`
        );
    }

    if (o.color || o.flecks || o.bark) {
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        ${
          o.flecks
            ? `{ vec3 fp = vLocal * uFleckScale;
              float f1 = vn3(fp * 2.3), f2 = fbm3(fp * .55 + 7.3);
              diffuseColor.rgb *= 1. - .28 * uFleck * smoothstep(.35, .65, f2);
              diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.42, 1.38, .72) + vec3(.05, .07, 0.), uFleck * smoothstep(.64, .84, f1)); }`
            : ''
        }
        ${
          o.bark
            ? `{ float hh = ${o.bark};
              float g1 = vn(vec2((vLocal.x + vLocal.z) * 7., vLocal.y * .9));
              float g2 = fbm2(vec2((vLocal.x - vLocal.z) * 3.5, vLocal.y * .45));
              diffuseColor.rgb = mix(diffuseColor.rgb, uBarkWarm, uBarkWarmMix);
              diffuseColor.rgb *= 1. + (g2 - .5) * uBarkGrain * 1.4 + (g1 - .5) * uBarkGrain * .6;
              diffuseColor.rgb *= mix(1. - uBarkRootAO, 1., smoothstep(0., 0.5, hh)); }`
            : ''
        }
        ${o.color || ''}`
      );
    }

    if (o.normal) {
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        ${o.normal}`
      );
    }
  };

  mat.needsUpdate = true;
  return mat;
}

/**
 * Apply cozy Ghibli / Animal Crossing toon foliage & bark shaders to a Kenney Nature tree group.
 */
export function stylizeTreeGhibli(treeGroup) {
  treeGroup.traverse((node) => {
    if (!node.isMesh || !node.material) return;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    mats.forEach((m) => {
      if (!m.isMeshStandardMaterial) return;
      const name = (m.name || '').toLowerCase();
      const isBark = name.includes('wood') || name.includes('bark') || name.includes('trunk');
      if (isBark) {
        patchGhibli(m, {
          toon: true,
          bark: 'vLocal.y',
          wind: 'clamp(position.y * 0.14, 0., 0.35)'
        });
      } else {
        // Lush sunlit Animal Crossing / Ghibli canopy!
        m.roughness = 0.86;
        m.metalness = 0.0;
        patchGhibli(m, {
          toon: true,
          sss: true,
          rim: true,
          flecks: true,
          wind: 'clamp(position.y * 0.32, 0.04, 0.65)',
          flutter: '0.42'
        });
      }
    });
  });
}

/**
 * Apply soft cozy Animal Crossing toon shading to a Kenney building/house or prop group.
 */
export function stylizeBuildingCozy(group, toonMix = 0.48) {
  group.traverse((node) => {
    if (!node.isMesh || !node.material) return;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    mats.forEach((m) => {
      if (!m.isMeshStandardMaterial) return;
      m.roughness = Math.max(m.roughness, 0.72);
      patchGhibli(m, {
        toon: true,
        rim: true,
        fill: true,
        uniforms: {
          uToonMix: { value: toonMix },
          uRim: { value: 0.14 },
          uRimColor: { value: new THREE.Color(0xfff4d4) }
        }
      });
    });
  });
}

// ============================================================
// INSTANCED SWAYING MEADOW GRASS (nicksonthc/ghibli-threejs meadow-grass.js)
// ============================================================
function createBladeGeometry() {
  const rows = [0, 0.3, 0.58, 0.82];
  const pos = [];
  const col = [];
  const idx = [];
  const base = new THREE.Color(0x478c36);
  const mid = new THREE.Color(0x6ec44b);
  const tip = new THREE.Color(0xa6e36b);
  const c = new THREE.Color();

  for (const t of rows) {
    const w = 0.068 * (1 - t * 0.72) * (t < 0.12 ? 0.85 + t * 1.4 : 1);
    const bend = t * t * 0.24;
    const fold = w * 0.45;
    pos.push(-w, t, bend, 0, t, bend + fold, w, t, bend);
    c.copy(base).lerp(mid, Math.min(1, t / 0.55));
    if (t > 0.55) c.copy(mid).lerp(tip, (t - 0.55) / 0.45);
    for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
  }
  pos.push(0, 1.0, 0.252);
  col.push(tip.r, tip.g, tip.b);

  for (let i = 0; i < rows.length - 1; i++) {
    const a = i * 3;
    const b = a + 3;
    idx.push(a, a + 1, b + 1, a, b + 1, b, a + 1, a + 2, b + 2, a + 1, b + 2, b + 1);
  }
  const T = rows.length * 3;
  const L = (rows.length - 1) * 3;
  idx.push(L, L + 1, T, L + 1, L + 2, T);

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Scatter wind-swaying Animal Crossing / Ghibli grass tussocks across green zones of Clairlune.
 */
export function buildGhibliMeadowGrass(townScene, isExcluded) {
  const rng = mulberry32(20261230);
  const bladeGeo = createBladeGeometry();
  const bladeMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.85,
    metalness: 0.0,
    side: THREE.DoubleSide
  });

  patchGhibli(bladeMat, {
    wind: 'position.y * position.y * 0.24',
    sss: true,
    fill: true,
    uniforms: {
      uSss: { value: 0.35 },
      uSssColor: { value: new THREE.Color(0xdcf786) }
    },
    vertexPars: 'varying float vBladeSeed;',
    fragmentPars: 'varying float vBladeSeed;',
    vertexBegin: `
      #ifdef USE_INSTANCING
        vBladeSeed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
      #else
        vBladeSeed = .5;
      #endif
      transformed.z += position.y * position.y * vBladeSeed * 0.18;
      transformed.y -= position.y * position.y * vBladeSeed * 0.05;
    `,
    color: `
      float gt = clamp(vLocal.y, 0., 1.);
      diffuseColor.rgb *= mix(.58, 1.06, smoothstep(0., .45, gt));
    `
  });

  const positions = [];
  // Keep meadow grass tidy & restful (calm accent tufts instead of visual clutter!)
  const TUSSOCK_ATTEMPTS = 140;
  for (let i = 0; i < TUSSOCK_ATTEMPTS; i++) {
    const cx = -37 + rng() * 78;
    const cz = -29 + rng() * 54;
    if (isExcluded(cx, cz)) continue;
    const bladesInTussock = 3 + Math.floor(rng() * 3);
    for (let b = 0; b < bladesInTussock; b++) {
      const a = rng() * Math.PI * 2;
      const r = rng() * 0.32;
      const bx = cx + Math.cos(a) * r;
      const bz = cz + Math.sin(a) * r;
      if (isExcluded(bx, bz)) continue;
      positions.push({
        x: bx,
        z: bz,
        rotY: rng() * Math.PI * 2,
        scaleY: 0.24 + rng() * 0.22,
        scaleXZ: 0.72 + rng() * 0.32
      });
    }
  }

  const inst = new THREE.InstancedMesh(bladeGeo, bladeMat, positions.length);
  inst.receiveShadow = true;
  inst.castShadow = false;
  const dummy = new THREE.Object3D();
  positions.forEach((p, idx) => {
    dummy.position.set(p.x, 0.01, p.z);
    dummy.rotation.set(0, p.rotY, 0);
    dummy.scale.set(p.scaleXZ, p.scaleY, p.scaleXZ);
    dummy.updateMatrix();
    inst.setMatrixAt(idx, dummy.matrix);
  });
  inst.instanceMatrix.needsUpdate = true;
  townScene.add(inst);
  return inst;
}

// ============================================================
// PAINTERLY GHIBLI SKY DOME & TWINKLING STARS (sky-dome.glsl + stars.js)
// ============================================================
const SKY_PALETTES = [
  // Day (bright Animal Crossing / Ghibli sunlit sky)
  {
    top: new THREE.Color('#3b98e8'),
    mid: new THREE.Color('#8cd7f7'),
    horizon: new THREE.Color('#fff2d6'),
    low: new THREE.Color('#cbeff8'),
    sunColor: new THREE.Color('#fff6d6'),
    haloStr: 0.85,
    nightFactor: 0.0
  },
  // Sunset (golden-peach Ghibli dusk)
  {
    top: new THREE.Color('#3d5491'),
    mid: new THREE.Color('#e89268'),
    horizon: new THREE.Color('#ffc478'),
    low: new THREE.Color('#eba072'),
    sunColor: new THREE.Color('#ffaa5c'),
    haloStr: 1.05,
    nightFactor: 0.25
  },
  // Night (dreamy indigo starry night)
  {
    top: new THREE.Color('#091229'),
    mid: new THREE.Color('#182a54'),
    horizon: new THREE.Color('#273e6e'),
    low: new THREE.Color('#162340'),
    sunColor: new THREE.Color('#bfd6ff'),
    haloStr: 0.45,
    nightFactor: 1.0
  }
];

export function buildGhibliSkyAndStars(townScene, renderer) {
  const skyUniforms = {
    top: { value: SKY_PALETTES[0].top.clone() },
    mid: { value: SKY_PALETTES[0].mid.clone() },
    horizon: { value: SKY_PALETTES[0].horizon.clone() },
    low: { value: SKY_PALETTES[0].low.clone() },
    uSunDir: { value: new THREE.Vector3(30, 44, 24).normalize() },
    uSunColor: { value: SKY_PALETTES[0].sunColor.clone() },
    uHazeH: { value: 0.16 },
    uHazePow: { value: 2.0 },
    uHaloSize: { value: 1.1 },
    uHaloStr: { value: 0.85 },
    uNight: { value: 0.0 }
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: skyUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vP;
      void main() {
        vP = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position.z = gl_Position.w;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 top, mid, horizon, low, uSunDir, uSunColor;
      uniform float uHazeH, uHazePow, uHaloSize, uHaloStr, uNight;
      varying vec3 vP;
      float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
      void main() {
        vec3 d = normalize(vP);
        float y = d.y;
        float t = clamp(y, 0.0, 1.0);
        vec3 c = mix(horizon, mid, smoothstep(0.0, uHazeH * 1.6, t));
        c = mix(c, top, smoothstep(uHazeH, 0.85, pow(t, 0.8)));
        float haze = pow(1.0 - smoothstep(-0.06, uHazeH * 0.6, y), uHazePow);
        c = mix(c, low, haze);

        vec2 sxz = normalize(uSunDir.xz + 1e-4);
        vec2 dxz = normalize(d.xz + 1e-4);
        float toward = pow(max(dot(sxz, dxz), 0.0), 3.0) * (1.0 - smoothstep(0.0, 0.38, y));
        c = mix(c, horizon * vec3(1.06, 0.96, 0.86), toward * 0.42 * (1.0 - uNight * 0.7));

        float cosA = dot(d, uSunDir);
        float halo = exp(-(1.0 - cosA) * 90.0 / uHaloSize) * 0.75
                   + exp(-(1.0 - cosA) * 11.0 / uHaloSize) * 0.28
                   + exp(-(1.0 - cosA) * 2.2 / uHaloSize) * 0.08;
        vec3 sunTint = uSunColor / max(max(uSunColor.r, uSunColor.g), max(uSunColor.b, 1e-3));
        c += sunTint * halo * uHaloStr * smoothstep(-0.08, 0.04, y + 0.06);
        c += (h21(gl_FragCoord.xy) - 0.5) / 255.0;
        gl_FragColor = vec4(c, 1.0);
      }
    `
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 48, 24), skyMat);
  skyDome.renderOrder = -10;
  skyDome.frustumCulled = false;
  townScene.add(skyDome);

  // Twinkling Starfield + Four-Point Sparkle Hero Stars (stars.js)
  const rng = mulberry32(99117);
  const R = 240;
  const N = 1100;
  const pos = new Float32Array(N * 3);
  const star = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const fg = i >= 750;
    const y = 0.06 + Math.pow(rng(), 0.78) * 0.94;
    const a = rng() * Math.PI * 2;
    const rr = Math.sqrt(1 - y * y);
    pos.set([Math.cos(a) * rr * R, y * R, Math.sin(a) * rr * R], i * 3);
    star.set(
      [
        fg ? 2.8 + rng() * 2.4 : 1.5 + rng() * 1.2,
        fg ? 0.55 + rng() * 0.35 : 0.25 + rng() * 0.28,
        fg ? 0.5 + rng() * 6.0 : 0
      ],
      i * 3
    );
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sGeo.setAttribute('aStar', new THREE.BufferAttribute(star, 3));

  const starUniforms = {
    uTime: GHIBLI_U.uTime,
    uNight: { value: 0.0 },
    uPR: { value: renderer.getPixelRatio() }
  };

  const stars = new THREE.Points(
    sGeo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      uniforms: starUniforms,
      vertexShader: /* glsl */ `
        attribute vec3 aStar;
        uniform float uTime, uNight, uPR;
        varying float vA;
        varying float vWarm;
        void main() {
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          float tw = aStar.z > 0.0 ? 0.55 + 0.45 * sin(uTime * 1.8 + aStar.z + dot(position, vec3(0.031, 0.017, 0.023))) : 1.0;
          vA = aStar.y * tw * uNight * smoothstep(0.04, 0.18, position.y / 240.0);
          vWarm = fract(aStar.z * 7.31);
          gl_PointSize = max(aStar.x, 2.2) * uPR;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vA;
        varying float vWarm;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          float a = smoothstep(1.0, 0.15, d);
          a *= a;
          vec3 tint = mix(vec3(0.84, 0.91, 1.0), vec3(1.0, 0.93, 0.8), step(0.75, vWarm));
          gl_FragColor = vec4(tint * a * vA, 1.0);
        }
      `
    })
  );
  stars.frustumCulled = false;
  stars.renderOrder = -9;
  townScene.add(stars);

  function applySkyTime(timeIndex, sunPos) {
    const pal = SKY_PALETTES[timeIndex % SKY_PALETTES.length];
    skyUniforms.top.value.copy(pal.top);
    skyUniforms.mid.value.copy(pal.mid);
    skyUniforms.horizon.value.copy(pal.horizon);
    skyUniforms.low.value.copy(pal.low);
    skyUniforms.uSunColor.value.copy(pal.sunColor);
    skyUniforms.uHaloStr.value = pal.haloStr;
    skyUniforms.uNight.value = pal.nightFactor;
    skyUniforms.uSunDir.value.set(sunPos[0], sunPos[1], sunPos[2]).normalize();
    starUniforms.uNight.value = pal.nightFactor;

    // Update Ghibli warm shadow fill & foliage rim for time of day!
    if (timeIndex === 0) {
      GHIBLI_U.uShadowFill.value.set('#ffcf9e');
      GHIBLI_U.uShadowFillK.value = 0.2;
      GHIBLI_U.uRimColor.value.set('#d2ffa3');
      GHIBLI_U.uSssColor.value.set('#dcff75');
      GHIBLI_U.uSunLum.value = 2.2;
    } else if (timeIndex === 1) {
      GHIBLI_U.uShadowFill.value.set('#c9778b');
      GHIBLI_U.uShadowFillK.value = 0.24;
      GHIBLI_U.uRimColor.value.set('#ffbe78');
      GHIBLI_U.uSssColor.value.set('#ffb35c');
      GHIBLI_U.uSunLum.value = 2.0;
    } else {
      GHIBLI_U.uShadowFill.value.set('#36528f');
      GHIBLI_U.uShadowFillK.value = 0.26;
      GHIBLI_U.uRimColor.value.set('#8ab4ff');
      GHIBLI_U.uSssColor.value.set('#6e99e8');
      GHIBLI_U.uSunLum.value = 0.7;
    }
  }

  return { skyDome, stars, applySkyTime };
}
