import * as THREE from 'three';
import {
  texGrass,
  texCobble,
  texCobbleNormal,
  texBoardwalk,
  texBoardwalkNormal,
  texSand,
  texBrickRed,
  texBrickNormal,
  texRoofTerracotta,
  texRoofSlate,
  texRoofWood,
  texRoofNormal,
  texWater,
  texWaterNormal,
  texArchSign,
  texGlowHalo,
  texRondoBrick,
  texRondoBrickNormal,
  texRondoStucco,
  texRondoAwning,
  texRondoSignbox,
  texRondoStainedGlass,
  texRondoMenuBoard,
  makeSignTexture,
  makeAwningTexture,
  makeSmoothBuildingFacade
} from './textures.js';
import { instantiateModel } from './assets.js';
import {
  patchGhibli,
  stylizeTreeGhibli,
  stylizeBuildingCozy,
  buildGhibliMeadowGrass
} from './ghibli.js';
import { STEPPING_STONES, RIVER_ANGLE, isPointInRiver } from './water.js';

export function buildTown(townScene) {
  const townColliders = [];
  const townInteractables = [];
  const landmarks = [];
  const swayTrees = [];
  const lampGlobes = [];
  const lampHalos = [];
  const townPointLights = [];
  const chimneySmokePuffs = [];
  const skyClouds = [];
  const shopGlowMaterials = [];
  let policeBeaconMat = null;
  let tunnelRoofGroup = null;
  let ambientParticles = null;
  let ambientParticleMat = null;
  let fountainRippleRing = null;

  function addCollider(minX, maxX, minZ, maxZ) {
    townColliders.push({ minX, maxX, minZ, maxZ });
  }

  // Ground (Animal Crossing sunny meadow turf with soft Ghibli warm shadow fill)
  const groundMat = new THREE.MeshStandardMaterial({
    map: texGrass,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.4
  });
  patchGhibli(groundMat, {
    toon: true,
    fill: true,
    uniforms: { uToonMix: { value: 0.35 } }
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 130), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  townScene.add(ground);

  function addRoad(x, z, w, d, isWood = false, rotY = 0) {
    const repX = Math.max(1, Math.round(w / 3.2));
    const repY = Math.max(1, Math.round(d / 3.2));
    const tex = (isWood ? texBoardwalk : texCobble).clone();
    tex.needsUpdate = true;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);

    const norm = (isWood ? texBoardwalkNormal : texCobbleNormal).clone();
    norm.needsUpdate = true;
    norm.wrapS = THREE.RepeatWrapping;
    norm.wrapT = THREE.RepeatWrapping;
    norm.repeat.set(repX, repY);

    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({
        map: tex,
        normalMap: norm,
        normalScale: new THREE.Vector2(isWood ? 0.65 : 0.9, isWood ? 0.65 : 0.9),
        roughness: isWood ? 0.78 : 0.82,
        metalness: 0.04,
        envMapIntensity: 0.55
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = rotY;
    mesh.position.set(x, isWood ? 0.04 : 0.025, z);
    mesh.receiveShadow = true;
    townScene.add(mesh);
    return mesh;
  }

  // Road Skeleton (exact original Clairlune layout)
  addRoad(-2, -1, 5.8, 58, false);
  addRoad(3, 7, 82, 5.8, false);
  addRoad(-20, -10.5, 36, 4.4, false);
  addRoad(-18.5, -1.8, 3.2, 16, false);
  addRoad(21.8, 3.0, 40.5, 2.4, true);
  addRoad(9, 20.8, 44, 3.2, false);
  addRoad(22.2, 14.5, 3.6, 15, false);

  // Crosswalks at Central Intersection (-2, 7)
  {
    const stripeMat = new THREE.MeshStandardMaterial({ color: '#faf3e6', roughness: 0.85 });
    [3.3, 10.7].forEach((cz) => {
      for (let sx = -4.2; sx <= 0.2; sx += 1.1) {
        const st = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.5), stripeMat);
        st.rotation.x = -Math.PI / 2;
        st.position.set(sx, 0.05, cz);
        st.receiveShadow = true;
        townScene.add(st);
      }
    });
    [-5.7, 1.7].forEach((cx) => {
      for (let sz = 4.8; sz <= 9.2; sz += 1.1) {
        const st = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.55), stripeMat);
        st.rotation.x = -Math.PI / 2;
        st.position.set(cx, 0.05, sz);
        st.receiveShadow = true;
        townScene.add(st);
      }
    });
  }

  // Rounded Vintage Shopping Street Arch ("CLAIRLUNE")
  {
    const pillarMat = new THREE.MeshStandardMaterial({ color: '#784c2c', roughness: 0.72 });
    [-4.6, 0.6].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.6, 12), pillarMat);
      p.position.set(px, 2.3, 3.1);
      p.castShadow = true;
      townScene.add(p);
    });
    const archMat = new THREE.MeshStandardMaterial({
      map: texArchSign,
      emissive: new THREE.Color('#ffcf7a'),
      emissiveMap: texArchSign,
      emissiveIntensity: 0.0,
      roughness: 0.65
    });
    shopGlowMaterials.push({ mat: archMat, sunsetInt: 0.55, nightInt: 1.15 });
    const banner = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.35, 0.36), archMat);
    banner.position.set(-2.0, 4.35, 3.1);
    banner.castShadow = true;
    townScene.add(banner);
  }

  // Helper: Procedural Bespoke Building (used for iconic 喫茶ロンド or fallback)
  function addProceduralBuilding(group, cfg) {
    const { w, d, h, roofType = 'terracotta', facadeOpts = {}, isKissaten = false } = cfg;

    const frontMat = makeSmoothBuildingFacade(facadeOpts);
    const sideMatParams = { color: facadeOpts.wallColor || '#e6cfb1', roughness: 0.82 };
    if (facadeOpts.brick) {
      sideMatParams.map = texBrickRed;
      sideMatParams.normalMap = texBrickNormal;
      sideMatParams.normalScale = new THREE.Vector2(0.85, 0.85);
    }
    const sideMat = new THREE.MeshStandardMaterial(sideMatParams);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
    );
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const roofTex =
      roofType === 'slate' ? texRoofSlate : roofType === 'wood' ? texRoofWood : texRoofTerracotta;
    const roofMat = new THREE.MeshStandardMaterial({
      map: roofTex,
      normalMap: texRoofNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.72,
      metalness: 0.06
    });
    const roofH = Math.min(2.7, h * 0.56);
    const roofGeo = new THREE.ConeGeometry(1 / Math.SQRT2, roofH, 4);
    roofGeo.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.scale.set(w + 0.55, 1, d + 0.55);
    roof.position.y = h + roofH / 2 - 0.08;
    roof.castShadow = true;
    group.add(roof);

    const chim = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 1.5, 0.75),
      new THREE.MeshStandardMaterial({ map: texBrickRed, roughness: 0.85 })
    );
    chim.position.set(w * 0.25, h + roofH * 0.55, -d * 0.15);
    chim.castShadow = true;
    group.add(chim);

    if (facadeOpts.awningColor) {
      const awTex = makeAwningTexture(facadeOpts.awningColor);
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.86, 0.14, 1.05),
        new THREE.MeshStandardMaterial({ map: awTex, roughness: 0.75 })
      );
      const ay = isKissaten ? h * 0.44 : h * 0.62;
      awning.position.set(0, ay, d / 2 + 0.45);
      awning.rotation.x = 0.28;
      awning.castShadow = true;
      group.add(awning);
    }

    const porch = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.35, 0.24, 1.1),
      new THREE.MeshStandardMaterial({ map: texBoardwalk, roughness: 0.85 })
    );
    porch.position.set(0, 0.12, d / 2 + 0.42);
    porch.receiveShadow = true;
    group.add(porch);

    if (isKissaten) {
      const balcFloor = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.65, 0.24, 1.35),
        new THREE.MeshStandardMaterial({ map: texBoardwalk, roughness: 0.82 })
      );
      balcFloor.position.set(0, h * 0.52, d / 2 + 0.62);
      balcFloor.castShadow = true;
      group.add(balcFloor);

      const postMat = new THREE.MeshStandardMaterial({ color: '#5c3821', roughness: 0.8 });
      [-w / 2, w / 2].forEach((px) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, h * 0.52, 10), postMat);
        post.position.set(px, h * 0.26, d / 2 + 1.12);
        post.castShadow = true;
        group.add(post);
      });
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.55, 0.16, 0.16), postMat);
      rail.position.set(0, h * 0.52 + 0.68, d / 2 + 1.16);
      group.add(rail);
      for (let rx = -w / 2 + 0.4; rx <= w / 2 - 0.4; rx += 0.85) {
        const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.62, 6), postMat);
        sp.position.set(rx, h * 0.52 + 0.36, d / 2 + 1.16);
        group.add(sp);
      }

      // Warm hanging porch lantern under 喫茶ロンド balcony
      const lanMat = new THREE.MeshStandardMaterial({
        color: '#fff6d4',
        emissive: '#ffbd54',
        emissiveIntensity: 0.35,
        roughness: 0.2
      });
      shopGlowMaterials.push({ mat: lanMat, sunsetInt: 2.2, nightInt: 3.8 });
      [-2.4, 2.4].forEach((lx) => {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), lanMat);
        orb.position.set(lx, h * 0.47, d / 2 + 1.05);
        group.add(orb);
      });
    }
  }

  // Unified Building Builder: uses Kenney GLB when modelKey is specified, accented with signs/awnings/night-glow
  function addBuilding(cfg) {
    const {
      name,
      x,
      z,
      w,
      d,
      h,
      modelKey = null,
      modelRotY = 0,
      modelTint = null,
      facadeOpts = {},
      dialogue = [],
      icon = '🏠',
      isKissaten = false
    } = cfg;

    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const glb = modelKey
      ? instantiateModel(modelKey, {
          targetWidth: w,
          targetDepth: d,
          targetHeight: h * 1.18,
          fitFootprint: false,
          rotY: modelRotY,
          tint: modelTint,
          envMapIntensity: 0.9
        })
      : null;

    if (glb) {
      stylizeBuildingCozy(glb, 0.46);
      group.add(glb);
      const fitted = glb.userData.fittedSize || new THREE.Vector3(w, h, d);
      const frontZ = fitted.z / 2;

      // Wooden boardwalk porch step in front of shops
      if (facadeOpts.signText || facadeOpts.awningColor) {
        const porch = new THREE.Mesh(
          new THREE.BoxGeometry(Math.max(w * 0.96, fitted.x + 0.3), 0.2, 1.05),
          new THREE.MeshStandardMaterial({ map: texBoardwalk, roughness: 0.84 })
        );
        porch.position.set(0, 0.1, frontZ + 0.42);
        porch.receiveShadow = true;
        group.add(porch);
      }

      // Cozy 3D striped awning on storefront
      if (facadeOpts.awningColor) {
        const awTex = makeAwningTexture(facadeOpts.awningColor);
        const awning = new THREE.Mesh(
          new THREE.BoxGeometry(Math.min(w * 0.88, fitted.x * 0.92), 0.14, 1.05),
          new THREE.MeshStandardMaterial({ map: awTex, roughness: 0.75 })
        );
        awning.position.set(0, Math.min(2.6, fitted.y * 0.48), frontZ + 0.46);
        awning.rotation.x = 0.28;
        awning.castShadow = true;
        group.add(awning);
      }

      // Readable 3D vintage shop signboard (with warm subtle glow at dusk/night)
      if (facadeOpts.signText) {
        const signTex = makeSignTexture(
          facadeOpts.signText,
          facadeOpts.signBg || '#3d2819',
          facadeOpts.signFg || '#ffe7a8',
          facadeOpts.trimColor || '#6b472b',
          !!facadeOpts.cinema
        );
        const signMat = new THREE.MeshStandardMaterial({
          map: signTex,
          emissive: new THREE.Color(facadeOpts.cinema ? '#ffe085' : '#ffcf78'),
          emissiveMap: signTex,
          emissiveIntensity: 0.0,
          roughness: 0.6
        });
        shopGlowMaterials.push({
          mat: signMat,
          sunsetInt: facadeOpts.cinema ? 1.15 : 0.45,
          nightInt: facadeOpts.cinema ? 2.1 : 0.95
        });
        const signW = Math.min(w * 0.78, fitted.x * 0.85, 4.4);
        const signBoard = new THREE.Mesh(new THREE.BoxGeometry(signW, 0.92, 0.22), signMat);
        signBoard.position.set(0, Math.min(3.45, fitted.y * 0.68), frontZ + 0.16);
        signBoard.castShadow = true;
        group.add(signBoard);
      }

      // Warm night-time glowing storefront/window light strip (for cozy Bloom!)
      const winGlowMat = new THREE.MeshStandardMaterial({
        color: '#ffe3a3',
        emissive: '#ffbc57',
        emissiveIntensity: 0.0,
        roughness: 0.25,
        transparent: true,
        opacity: 0.0
      });
      shopGlowMaterials.push({
        mat: winGlowMat,
        sunsetInt: 1.4,
        nightInt: 2.6,
        toggleOpacity: true
      });
      const winOffset = Math.min(w * 0.26, fitted.x * 0.26);
      [-winOffset, winOffset].forEach((wx) => {
        const glowPane = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), winGlowMat);
        glowPane.position.set(wx, 1.45, frontZ + 0.04);
        group.add(glowPane);
      });
    } else {
      addProceduralBuilding(group, cfg);
    }

    townScene.add(group);
    addCollider(x - w / 2 - 0.3, x + w / 2 + 0.3, z - d / 2 - 0.3, z + d / 2 + 0.72);

    townInteractables.push({
      x,
      z: z + d / 2 + 1.35,
      radius: 2.5,
      label: isKissaten ? `☕ ${name}に入る` : `${icon} ${name}`,
      speaker: name,
      lines: dialogue,
      actionType: isKissaten ? 'enter_kissaten' : null
    });

    landmarks.push({
      name,
      icon,
      x,
      z: z + d / 2 + 2.2,
      color: facadeOpts.awningColor || facadeOpts.wallColor || '#d9a45b'
    });
  }

  // ZONE 1: 喫茶ロンド (NW Corner — Bespoke Showa-Retro Kissaten matching reference photo!)
  function buildKissatenRondoExterior() {
    const x = -11.2;
    const z = -1.6;
    const w = 8.6;
    const d = 6.8;
    const h1 = 3.55; // 1F brick height
    const h2 = 2.65; // 2F cream stucco height
    const totalH = h1 + h2;

    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // 1F Weathered antique brown-gray brick volume
    const brick1FMat = new THREE.MeshStandardMaterial({
      map: texRondoBrick,
      normalMap: texRondoBrickNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughness: 0.86,
      metalness: 0.04
    });
    const floor1 = new THREE.Mesh(new THREE.BoxGeometry(w, h1, d), brick1FMat);
    floor1.position.y = h1 / 2;
    floor1.castShadow = true;
    floor1.receiveShadow = true;
    group.add(floor1);

    // 2F Weathered off-white stucco volume + concrete ledge divider
    const stucco2FMat = new THREE.MeshStandardMaterial({
      map: texRondoStucco,
      roughness: 0.9,
      metalness: 0.02
    });
    const floor2 = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, h2, d - 0.08), stucco2FMat);
    floor2.position.y = h1 + h2 / 2;
    floor2.castShadow = true;
    floor2.receiveShadow = true;
    group.add(floor2);

    const concreteBand = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.16, 0.22, d + 0.16),
      new THREE.MeshStandardMaterial({ color: '#9e9588', roughness: 0.9 })
    );
    concreteBand.position.y = h1;
    concreteBand.castShadow = true;
    group.add(concreteBand);

    // Flat retro rooftop parapet + weathered brick chimney
    const roofCap = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.3, 0.32, d + 0.3),
      new THREE.MeshStandardMaterial({ color: '#61564b', roughness: 0.85 })
    );
    roofCap.position.y = totalH + 0.12;
    roofCap.castShadow = true;
    group.add(roofCap);

    const chim = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 1.35, 0.75),
      brick1FMat
    );
    chim.position.set(w * 0.25, totalH + 0.75, -d * 0.15);
    chim.castShadow = true;
    group.add(chim);

    // 2F Aluminum-framed sliding windows (matching upper edge of photo)
    const alumMat = new THREE.MeshStandardMaterial({ color: '#a8aeb0', roughness: 0.45, metalness: 0.55 });
    const win2FGlassMat = new THREE.MeshStandardMaterial({
      color: '#5a6e7a',
      emissive: '#ffcf7d',
      emissiveIntensity: 0.0,
      roughness: 0.22,
      metalness: 0.25
    });
    shopGlowMaterials.push({ mat: win2FGlassMat, sunsetInt: 0.45, nightInt: 0.95 });

    [-2.4, 0.2, 2.6].forEach((wx) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.35, 0.14), alumMat);
      frame.position.set(wx, h1 + 1.38, d / 2 - 0.02);
      group.add(frame);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.15), win2FGlassMat);
      pane.position.set(wx, h1 + 1.38, d / 2 + 0.06);
      group.add(pane);
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.2, 0.06), alumMat);
      mullion.position.set(wx, h1 + 1.38, d / 2 + 0.07);
      group.add(mullion);
    });

    // Green & White Striped Slanted Vintage Awning (spanning entrance & showcase)
    const awningGroup = new THREE.Group();
    const awningMat = new THREE.MeshStandardMaterial({
      map: texRondoAwning,
      roughness: 0.85,
      side: THREE.DoubleSide
    });
    const awningSlope = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.1, 1.65), awningMat);
    awningSlope.position.set(0, h1 - 0.02, d / 2 + 0.72);
    awningSlope.rotation.x = 0.42;
    awningSlope.castShadow = true;
    awningGroup.add(awningSlope);

    // Scalloped front awning valance
    const valance = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.34, 0.06), awningMat);
    valance.position.set(0, h1 - 0.48, d / 2 + 1.46);
    valance.castShadow = true;
    awningGroup.add(valance);
    group.add(awningGroup);

    // Wooden Double Entrance Door + Curved Brass Handles + Amber/Olive Stained-Glass Transom
    const doorCenterX = -0.75;
    const doorWoodMat = new THREE.MeshStandardMaterial({ color: '#6b4528', roughness: 0.76 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: '#3b2415', roughness: 0.82 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d4af5a', roughness: 0.32, metalness: 0.78 });

    // Outer recessed door casing
    const casing = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.95, 0.22), darkTrimMat);
    casing.position.set(doorCenterX, 1.48, d / 2 + 0.02);
    group.add(casing);

    // Warm glowing interior behind glass door panes
    const doorGlassMat = new THREE.MeshStandardMaterial({
      color: '#4f3a26',
      emissive: '#ffbe61',
      emissiveIntensity: 0.25,
      roughness: 0.18,
      metalness: 0.15
    });
    shopGlowMaterials.push({ mat: doorGlassMat, sunsetInt: 1.25, nightInt: 2.2 });

    // Left & Right wooden door leaves
    [-0.56, 0.56].forEach((dx, idx) => {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.24, 0.14), doorWoodMat);
      leaf.position.set(doorCenterX + dx, 1.12, d / 2 + 0.08);
      group.add(leaf);

      // Door glass pane
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.25), doorGlassMat);
      glass.position.set(doorCenterX + dx, 1.42, d / 2 + 0.16);
      group.add(glass);

      // Curved Brass Door Handle (matching the distinctive S-curve handles in Image 2!)
      const handleX = doorCenterX + (idx === 0 ? -0.14 : 0.14);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 12, Math.PI), brassMat);
      handle.position.set(handleX, 1.05, d / 2 + 0.2);
      handle.rotation.z = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(handle);
    });

    // Amber & Olive Geometric Stained-Glass Transom right above door!
    const stainedMat = new THREE.MeshStandardMaterial({
      map: texRondoStainedGlass,
      emissive: new THREE.Color('#ffbe52'),
      emissiveMap: texRondoStainedGlass,
      emissiveIntensity: 0.35,
      roughness: 0.25
    });
    shopGlowMaterials.push({ mat: stainedMat, sunsetInt: 1.45, nightInt: 2.55 });
    const transom = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.56, 0.12), stainedMat);
    transom.position.set(doorCenterX, 2.56, d / 2 + 0.1);
    group.add(transom);

    // Protruding 3D Illuminated Signbox: 「珈琲 / 喫茶 ロンド」 (Right side, sticks out cleanly!)
    const signFrameMat = new THREE.MeshStandardMaterial({ color: '#d8d2c5', roughness: 0.65, metalness: 0.2 });
    const signFaceMat = new THREE.MeshStandardMaterial({
      map: texRondoSignbox,
      emissive: new THREE.Color('#ffd88a'),
      emissiveMap: texRondoSignbox,
      emissiveIntensity: 0.18,
      roughness: 0.35
    });
    shopGlowMaterials.push({ mat: signFaceMat, sunsetInt: 1.2, nightInt: 2.15 });

    const signBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 1.38, 0.42),
      [signFrameMat, signFrameMat, signFrameMat, signFrameMat, signFaceMat, signFaceMat]
    );
    signBox.position.set(2.35, 2.55, d / 2 + 0.34);
    signBox.castShadow = true;
    group.add(signBox);

    // Inset Wooden Glass Food Sample Display Case right below the signbox!
    const caseX = 2.15;
    const caseY = 1.28;
    const caseFrame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.18, 0.34), darkTrimMat);
    caseFrame.position.set(caseX, caseY, d / 2 + 0.14);
    caseFrame.castShadow = true;
    group.add(caseFrame);

    const caseBackMat = new THREE.MeshStandardMaterial({
      color: '#ede3ce',
      emissive: '#ffdf9e',
      emissiveIntensity: 0.2,
      roughness: 0.7
    });
    shopGlowMaterials.push({ mat: caseBackMat, sunsetInt: 0.85, nightInt: 1.45 });
    const caseBack = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 1.0), caseBackMat);
    caseBack.position.set(caseX, caseY, d / 2 + 0.24);
    group.add(caseBack);

    // Glass shelf inside display case
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.04, 0.24),
      new THREE.MeshStandardMaterial({ color: '#d6e8eb', transparent: true, opacity: 0.65, roughness: 0.1 })
    );
    shelf.position.set(caseX, caseY, d / 2 + 0.28);
    group.add(shelf);

    // Mini 3D Showa Food Samples inside the showcase (Napolitan, Curry, Parfait, Coffee Cup!)
    const plateMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 });
    // Top-left: Napolitan spaghetti
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.05, 12), plateMat);
    p1.position.set(caseX - 0.4, caseY + 0.06, d / 2 + 0.3);
    group.add(p1);
    const napolitan = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#e05328', roughness: 0.65 })
    );
    napolitan.scale.set(1.1, 0.55, 1.0);
    napolitan.position.set(caseX - 0.4, caseY + 0.12, d / 2 + 0.3);
    group.add(napolitan);

    // Top-right: Curry rice
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.05, 12), plateMat);
    p2.position.set(caseX + 0.35, caseY + 0.06, d / 2 + 0.3);
    group.add(p2);
    const curry = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#7d441b', roughness: 0.5 })
    );
    curry.scale.set(1.1, 0.5, 1.0);
    curry.position.set(caseX + 0.35, caseY + 0.11, d / 2 + 0.3);
    group.add(curry);

    // Bottom-left: Pasta plate
    const p3 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.05, 12), plateMat);
    p3.position.set(caseX - 0.42, caseY - 0.42, d / 2 + 0.3);
    group.add(p3);
    const pasta = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#f0b143', roughness: 0.6 })
    );
    pasta.scale.set(1.1, 0.5, 1.0);
    pasta.position.set(caseX - 0.42, caseY - 0.36, d / 2 + 0.3);
    group.add(pasta);

    // Bottom-right: Pudding Parfait!
    const parfaitGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.06, 0.28, 10),
      new THREE.MeshStandardMaterial({ color: '#f5b841', roughness: 0.35 })
    );
    parfaitGlass.position.set(caseX + 0.28, caseY - 0.32, d / 2 + 0.3);
    group.add(parfaitGlass);
    const cream = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.2, 10),
      new THREE.MeshStandardMaterial({ color: '#fff9eb', roughness: 0.7 })
    );
    cream.position.set(caseX + 0.28, caseY - 0.1, d / 2 + 0.3);
    group.add(cream);

    // Clear front showcase glass pane
    const caseGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.56, 1.04),
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.22,
        roughness: 0.08,
        metalness: 0.1,
        reflectivity: 0.9
      })
    );
    caseGlass.position.set(caseX, caseY, d / 2 + 0.36);
    group.add(caseGlass);

    // Wooden A-Frame Chalkboard Menu Stand on the left of the door (Image 2)
    const menuGroup = new THREE.Group();
    menuGroup.position.set(-2.95, 0, d / 2 + 0.65);
    menuGroup.rotation.y = 0.22;
    const frameWood = new THREE.MeshStandardMaterial({ color: '#9c6b3e', roughness: 0.82 });
    const boardFront = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.24, 0.08), frameWood);
    boardFront.position.set(0, 0.62, 0.14);
    boardFront.rotation.x = -0.16;
    boardFront.castShadow = true;
    menuGroup.add(boardFront);
    const chalkFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 1.08),
      new THREE.MeshStandardMaterial({ map: texRondoMenuBoard, roughness: 0.9 })
    );
    chalkFace.position.set(0, 0.63, 0.185);
    chalkFace.rotation.x = -0.16;
    menuGroup.add(chalkFace);
    const boardBack = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.24, 0.06), frameWood);
    boardBack.position.set(0, 0.62, -0.14);
    boardBack.rotation.x = 0.16;
    menuGroup.add(boardBack);
    group.add(menuGroup);

    // Vintage Wrought-Iron Wall Sconce Lantern to the left of the door!
    const ironMat = new THREE.MeshStandardMaterial({ color: '#2b2d30', roughness: 0.5, metalness: 0.6 });
    const sconceArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.32), ironMat);
    sconceArm.position.set(-2.55, 2.25, d / 2 + 0.15);
    group.add(sconceArm);
    const sconceBulbMat = new THREE.MeshStandardMaterial({
      color: '#fff6d6',
      emissive: '#ffbd54',
      emissiveIntensity: 0.35,
      roughness: 0.2
    });
    shopGlowMaterials.push({ mat: sconceBulbMat, sunsetInt: 2.2, nightInt: 4.0 });
    const sconceBulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), sconceBulbMat);
    sconceBulb.position.set(-2.55, 2.1, d / 2 + 0.28);
    group.add(sconceBulb);
    const sconceCap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 8), ironMat);
    sconceCap.position.set(-2.55, 2.28, d / 2 + 0.28);
    group.add(sconceCap);

    // Subtle stone entrance step
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.2, 0.16, 0.95),
      new THREE.MeshStandardMaterial({ map: texCobble, roughness: 0.88 })
    );
    step.position.set(0, 0.08, d / 2 + 0.42);
    step.receiveShadow = true;
    group.add(step);

    townScene.add(group);
    addCollider(x - w / 2 - 0.3, x + w / 2 + 0.3, z - d / 2 - 0.3, z + d / 2 + 0.72);

    townInteractables.push({
      x: x - 0.5,
      z: z + d / 2 + 1.35,
      radius: 2.6,
      label: '☕ 喫茶ロンドに入る',
      speaker: '喫茶ロンド',
      lines: [
        '深緑と白のストライプ日よけに、飴色のステンドグラスと食品サンプルが並ぶ純喫茶『喫茶ロンド』。',
        '焙煎したての深煎りコーヒーの香りが漂っている。木の扉を開けて中に入りますか？'
      ],
      actionType: 'enter_kissaten'
    });

    landmarks.push({
      name: '喫茶ロンド',
      icon: '☕',
      x,
      z: z + d / 2 + 2.2,
      color: '#2f5e4e'
    });
  }
  buildKissatenRondoExterior();

  // ZONE 2: Shopping Street (East Row — Kenney Commercial Kit GLB buildings!)
  addBuilding({
    name: '古書店「クレール文庫」',
    icon: '📚',
    x: 5.2,
    z: -1.6,
    w: 5.8,
    d: 5.6,
    h: 4.5,
    modelKey: 'shop-a',
    modelTint: '#c49870',
    facadeOpts: {
      wallColor: '#c49870',
      trimColor: '#593a24',
      signText: 'BOOKS',
      signBg: '#3d2819',
      signFg: '#fce3a6',
      awningColor: '#3f8c58'
    },
    dialogue: [
      '緑のストライプ日よけが目印の本屋さん。',
      '軒先の木箱に古い洋書や写真集がぎっしり並んでいる。'
    ]
  });

  addBuilding({
    name: 'お洒落なカフェ「Café Lune」',
    icon: '🥐',
    x: 11.6,
    z: -1.6,
    w: 5.8,
    d: 5.6,
    h: 4.3,
    modelKey: 'shop-b',
    modelTint: '#f5ecd9',
    facadeOpts: {
      wallColor: '#f5ecd9',
      trimColor: '#697a63',
      signText: 'CAFE LUNE',
      signBg: '#465c44',
      signFg: '#fff9eb',
      awningColor: '#6c9677'
    },
    dialogue: [
      'テラス席のあるお洒落なカフェ。',
      '黒板メニューには「季節のタルト」と「ハニーラテ」と書かれている。'
    ]
  });

  addBuilding({
    name: '中古レコード屋「Vinyl & Echo」',
    icon: '💿',
    x: 18.0,
    z: -1.6,
    w: 5.8,
    d: 5.6,
    h: 4.4,
    modelKey: 'shop-c',
    modelTint: '#647b8c',
    facadeOpts: {
      wallColor: '#647b8c',
      trimColor: '#303f4d',
      signText: 'RECORDS',
      signBg: '#232e38',
      signFg: '#fad27d',
      awningColor: '#e07b38'
    },
    dialogue: [
      'オレンジの日よけとレコード看板の中古レコード屋さん。',
      'ドアの隙間から、温かなジャズのレコード音が流れてくる。'
    ]
  });

  addBuilding({
    name: '酒屋「オールドリバー酒店」',
    icon: '🍷',
    x: 24.4,
    z: -1.6,
    w: 5.8,
    d: 5.6,
    h: 4.6,
    modelKey: 'shop-d',
    modelTint: '#b56a52',
    facadeOpts: {
      wallColor: '#b56a52',
      trimColor: '#593022',
      signText: 'LIQUOR',
      signBg: '#3b1e16',
      signFg: '#fad891',
      awningColor: '#415f87'
    },
    dialogue: [
      '青い瓦屋根と木の樽が渋い酒屋さん。',
      'カリフォルニアワインや地ビールがずらりと並んでいる。'
    ]
  });

  addBuilding({
    name: '花屋「フルーリスト・クレール」',
    icon: '💐',
    x: 30.8,
    z: -1.6,
    w: 5.8,
    d: 5.6,
    h: 4.2,
    modelKey: 'shop-e',
    modelTint: '#f7e9d2',
    facadeOpts: {
      wallColor: '#f7e9d2',
      trimColor: '#7a5c3f',
      signText: 'FLOWERS',
      signBg: '#5e462d',
      signFg: '#ffeaad',
      awningColor: '#db5c5c'
    },
    dialogue: [
      '赤白ストライプの日よけの下、季節の花が軒先まであふれる花屋さん。',
      'ラベンダーとユーカリの爽やかな香りが風に乗って届く。'
    ]
  });

  addBuilding({
    name: 'コインランドリー「サンシャイン」',
    icon: '🫧',
    x: 37.2,
    z: -1.6,
    w: 5.8,
    d: 5.6,
    h: 4.1,
    modelKey: 'shop-f',
    modelTint: '#e4f0ec',
    facadeOpts: {
      wallColor: '#e4f0ec',
      trimColor: '#48768c',
      signText: 'LAUNDRY',
      signBg: '#2f658c',
      signFg: '#ffffff',
      awningColor: '#4a8ec2',
      laundry: true
    },
    dialogue: [
      '商店街の一番東にあるレトロなコインランドリー。',
      '丸い洗濯機がコトコト回る音と石けんの匂いが心地いい。'
    ]
  });

  // ZONE 3: SW Park & Mini Theater CINEMA
  addBuilding({
    name: 'ミニシアター「CINEMA」',
    icon: '🎬',
    x: -10.5,
    z: 15.2,
    w: 8.2,
    d: 6.4,
    h: 5.2,
    modelKey: 'shop-k',
    modelTint: '#91433a',
    facadeOpts: {
      wallColor: '#91433a',
      trimColor: '#3d251d',
      signText: 'CINEMA',
      signBg: '#2b1b16',
      signFg: '#ffeb9e',
      awningColor: '#b3342e',
      cinema: true
    },
    dialogue: [
      '公園のすぐ隣に建つレトロなミニシアター『CINEMA』。',
      '今週は懐かしのモノクロ名画を上映中。バターポップコーンのいい香りがする。'
    ]
  });

  // Southwest Park (sandbox, fountain, Kenney benches)
  {
    const px = -26.5;
    const pz = 17.5;
    const sandFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 12),
      new THREE.MeshStandardMaterial({ map: texSand, roughness: 0.92 })
    );
    sandFloor.rotation.x = -Math.PI / 2;
    sandFloor.position.set(px, 0.02, pz);
    sandFloor.receiveShadow = true;
    townScene.add(sandFloor);

    // Sandbox
    const sbFrame = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.3, 3.6),
      new THREE.MeshStandardMaterial({ color: '#a37245', roughness: 0.85 })
    );
    sbFrame.position.set(px - 4.2, 0.15, pz + 0.6);
    sbFrame.castShadow = true;
    townScene.add(sbFrame);
    const sbSand = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 3.0),
      new THREE.MeshStandardMaterial({ color: '#f2e0b6', roughness: 0.95 })
    );
    sbSand.rotation.x = -Math.PI / 2;
    sbSand.position.set(px - 4.2, 0.31, pz + 0.6);
    townScene.add(sbSand);

    // Rounded Stone Fountain with HDRI reflective water
    const wellBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.48, 1.0, 20),
      new THREE.MeshStandardMaterial({ map: texCobble, normalMap: texCobbleNormal, roughness: 0.82 })
    );
    wellBase.position.set(px + 3.2, 0.5, pz + 0.4);
    wellBase.castShadow = true;
    townScene.add(wellBase);

    const wellWater = new THREE.Mesh(
      new THREE.CylinderGeometry(1.06, 1.06, 0.16, 20),
      new THREE.MeshStandardMaterial({
        color: '#6ce0f2',
        emissive: '#2272a8',
        emissiveIntensity: 0.32,
        roughness: 0.08,
        metalness: 0.28,
        envMapIntensity: 1.4
      })
    );
    wellWater.position.set(px + 3.2, 0.96, pz + 0.4);
    townScene.add(wellWater);

    // Animated cozy white foam ripple ring on the park fountain surface!
    fountainRippleRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.44, 24),
      new THREE.MeshBasicMaterial({
        color: '#f2feff',
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide
      })
    );
    fountainRippleRing.rotation.x = -Math.PI / 2;
    fountainRippleRing.position.set(px + 3.2, 1.055, pz + 0.4);
    townScene.add(fountainRippleRing);
    addCollider(px + 1.8, px + 4.6, pz - 1.0, pz + 1.8);

    // Park Benches (Kenney Retro Urban bench.glb with fallback)
    const benchMat = new THREE.MeshStandardMaterial({ color: '#94623b', roughness: 0.82 });
    [{ x: px - 4.0, z: pz - 3.6 }, { x: px + 3.0, z: pz - 3.6 }].forEach((b) => {
      const kBench = instantiateModel('bench', { targetWidth: 2.35, rotY: 0 });
      if (kBench) {
        kBench.position.set(b.x, 0, b.z);
        townScene.add(kBench);
      } else {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.2, 0.72), benchMat);
        seat.position.set(b.x, 0.55, b.z);
        seat.castShadow = true;
        townScene.add(seat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 0.15), benchMat);
        back.position.set(b.x, 0.88, b.z - 0.3);
        back.castShadow = true;
        townScene.add(back);
      }
      addCollider(b.x - 1.1, b.x + 1.1, b.z - 0.5, b.z + 0.5);
    });

    townInteractables.push({
      x: px + 3.2,
      z: pz + 2.2,
      radius: 2.4,
      label: '⛲ 公園の噴水を見る',
      speaker: 'クレールリュヌ公園',
      lines: [
        '砂場と小さな噴水がある、街のみんなの憩いの公園。',
        '木漏れ日のベンチに座ると、ミニシアターの音楽がかすかに聞こえてくる。'
      ]
    });
    landmarks.push({ name: 'クレールリュヌ公園', icon: '🌳', x: px, z: pz - 2.0, color: '#68b357' });
  }

  // ZONE 4: NW Residential Houses (5 houses — Kenney Suburban Kit GLB!)
  const nwHouses = [
    { name: '青い屋根の家', x: -31.5, z: -17.0, model: 'house-a', wall: '#ebe0cc' },
    { name: 'レンガ垣根の家', x: -22.5, z: -17.0, model: 'house-b', wall: '#decbb3' },
    { name: 'オレンジ屋根の家', x: -12.5, z: -17.0, model: 'house-c', wall: '#f5ead6' },
    { name: '西通りの角の家', x: -31.5, z: -1.6, model: 'house-d', wall: '#e8d7bd' },
    { name: 'ロンド隣の家', x: -23.5, z: -1.6, model: 'house-e', wall: '#d9b18c' }
  ];
  nwHouses.forEach((hs) => {
    addBuilding({
      name: hs.name,
      icon: '🏡',
      x: hs.x,
      z: hs.z,
      w: 6.2,
      d: 5.4,
      h: 4.2,
      modelKey: hs.model,
      modelTint: hs.wall,
      facadeOpts: {
        wallColor: hs.wall,
        trimColor: '#694932'
      },
      dialogue: [
        `落ち着いた住宅地にたたずむ${hs.name}。`,
        '庭先には季節の草花と、小さな郵便受けが並んでいる。'
      ]
    });
  });

  // ZONE 5: SE Police Station & Houses (Kenney Suburban & Commercial GLBs)
  addBuilding({
    name: '南大通りのレンガ家',
    icon: '🏡',
    x: 6.2,
    z: 15.2,
    w: 5.8,
    d: 5.2,
    h: 4.1,
    modelKey: 'house-g',
    modelTint: '#edd7bc',
    facadeOpts: {
      wallColor: '#edd7bc',
      trimColor: '#694932'
    },
    dialogue: [
      '商店街の向かい側にある温かな佇まいの家。',
      '軒先に置かれた木の樽に小さな花が飾られている。'
    ]
  });

  addBuilding({
    name: 'クレールリュヌ警察署',
    icon: '🚓',
    x: 15.5,
    z: 15.2,
    w: 7.4,
    d: 5.8,
    h: 4.8,
    modelKey: 'shop-g',
    modelTint: '#b5afa6',
    facadeOpts: {
      wallColor: '#b5afa6',
      trimColor: '#3a4c63',
      signText: 'POLICE',
      signBg: '#273d5c',
      signFg: '#fce38a',
      police: true
    },
    dialogue: [
      '赤いランプが灯るクレールリュヌの警察署。',
      '掲示板には『今月の忘れ物：赤い傘、ジャズのレコード袋』と貼られている。'
    ]
  });

  addBuilding({
    name: '東通りのアパート',
    icon: '🏢',
    x: 28.5,
    z: 15.2,
    w: 6.6,
    d: 5.6,
    h: 5.0,
    modelKey: 'shop-h',
    modelTint: '#dec0a0',
    facadeOpts: {
      wallColor: '#dec0a0',
      trimColor: '#5e3f2b',
      awningColor: '#b35240'
    },
    dialogue: [
      '商店街の常連さんたちが暮らすレトロなレンガ造りのアパート。',
      '二階の窓から心地よい夕方の風が揺らすカーテンが見える。'
    ]
  });

  // ZONE 6: NE Diagonal River (powered by LeanEntropy/cozywater!), Stepping Stones & Brick Arch Tunnel
  {
    const riverAngle = RIVER_ANGLE;

    // Stepping Stones (Kenney Nature Kit flat stones — aligned 1:1 with CozyWater foam rings & wakes!)
    const stoneFallbackMat = new THREE.MeshStandardMaterial({ color: '#d4ccc0', roughness: 0.85 });
    STEPPING_STONES.forEach((s, i) => {
      const kStone = instantiateModel('stepping-stone', {
        targetWidth: 1.65,
        rotY: i * 1.1,
        envMapIntensity: 0.6
      });
      if (kStone) {
        stylizeBuildingCozy(kStone, 0.4);
        kStone.position.set(s.x, 0.06, s.z);
        townScene.add(kStone);
      } else {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.88, 0.28, 14), stoneFallbackMat);
        st.position.set(s.x, 0.16, s.z);
        st.castShadow = true;
        townScene.add(st);
      }
    });

    // Promenade & approach road
    addRoad(20.5, -15.5, 44, 3.0, true, riverAngle);
    addRoad(5.5, -14.2, 16.5, 4.2, false, 0.28);

    // Soft grassy embankments (Animal Crossing / Ghibli toon grass)
    const embMat = groundMat;
    const moundNW = new THREE.Mesh(new THREE.BoxGeometry(9.5, 3.1, 5.2), embMat);
    moundNW.position.set(4.0, 1.55, -20.5);
    moundNW.rotation.y = riverAngle;
    moundNW.castShadow = true;
    moundNW.receiveShadow = true;
    townScene.add(moundNW);
    addCollider(0.8, 7.6, -23.5, -17.8);

    const moundSE = new THREE.Mesh(new THREE.BoxGeometry(26, 2.9, 4.8), embMat);
    moundSE.position.set(21.5, 1.45, -10.5);
    moundSE.rotation.y = riverAngle;
    moundSE.castShadow = true;
    moundSE.receiveShadow = true;
    townScene.add(moundSE);
    addCollider(9.5, 34, -12.5, -7.8);

    // Curved Brick Arch Tunnel
    const tunGroup = new THREE.Group();
    tunGroup.position.set(6.2, 0, -14.4);
    tunGroup.rotation.y = 0.28;

    const brickMat = new THREE.MeshStandardMaterial({
      map: texBrickRed,
      normalMap: texBrickNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughness: 0.82
    });
    const wallL = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.4, 0.72), brickMat);
    wallL.position.set(0, 1.2, -2.35);
    wallL.castShadow = true;
    tunGroup.add(wallL);

    const wallR = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.4, 0.72), brickMat);
    wallR.position.set(0, 1.2, 2.35);
    wallR.castShadow = true;
    tunGroup.add(wallR);

    tunnelRoofGroup = new THREE.Group();
    const archMat = new THREE.MeshStandardMaterial({
      map: texBrickRed,
      normalMap: texBrickNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughness: 0.82,
      transparent: true,
      opacity: 1.0,
      side: THREE.DoubleSide
    });
    const archVault = new THREE.Mesh(
      new THREE.CylinderGeometry(2.55, 2.55, 6.4, 18, 1, true, 0, Math.PI),
      archMat
    );
    archVault.rotation.z = Math.PI / 2;
    archVault.position.set(0, 2.2, 0);
    tunnelRoofGroup.add(archVault);

    const grassCap = new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 0.48, 5.4),
      new THREE.MeshStandardMaterial({ map: texGrass, roughness: 0.92, transparent: true, opacity: 1.0 })
    );
    grassCap.position.set(0, 4.55, 0);
    tunnelRoofGroup.add(grassCap);

    tunGroup.add(tunnelRoofGroup);
    townScene.add(tunGroup);

    const tunLight = new THREE.PointLight('#ffbb66', 4.5, 13, 1.5);
    tunLight.position.set(6.2, 2.6, -14.4);
    townScene.add(tunLight);

    // Far bank bench (Kenney bench.glb)
    const farBench = instantiateModel('bench', { targetWidth: 2.3, rotY: riverAngle });
    if (farBench) {
      farBench.position.set(27, 0, -27.5);
      townScene.add(farBench);
    }

    // World Boundaries & river collider
    addCollider(-42, -37.5, -34, 30);
    addCollider(42, 46, -34, 30);
    addCollider(-42, 46, -32, -28.5);
    addCollider(-42, 46, 25.5, 30);
    addCollider(11, 20, -29, -23.2);
    addCollider(19, 28, -26, -19.8);
    addCollider(27, 36, -22, -16.2);
    addCollider(35, 44, -18, -12.2);

    townInteractables.push({
      x: 2.2,
      z: -13.0,
      radius: 2.3,
      label: '🧱 レンガトンネルを見る',
      speaker: 'レンガ造りの短いトンネル',
      lines: [
        '土手の下を斜めにくぐる、丸いアーチの赤レンガトンネル。',
        'そのまま通り抜けると、飛び石のあるクレール川沿いの土手に出られます。'
      ]
    });

    townInteractables.push({
      x: 16.5,
      z: -17.0,
      radius: 2.6,
      label: '🌊 川沿いの土手を眺める',
      speaker: 'クレール川・川沿いの土手',
      lines: [
        '街の北東を斜めに流れるクレール川と、涼やかな緑の土手。',
        '水面に並んだ飛び石と、対岸のベンチがどこか懐かしい景色を作っている。'
      ]
    });

    landmarks.push({ name: 'レンガトンネル', icon: '🧱', x: 1.5, z: -12.8, color: '#bf624b' });
    landmarks.push({ name: '川沿いの土手', icon: '🌊', x: 16.0, z: -16.5, color: '#4fa9db' });
  }

  // Trees (Kenney Nature Kit GLBs!)
  const treeKeys = ['tree-oak', 'tree-default', 'tree-fall', 'tree-fat'];
  const treeCoords = [
    [-35, 12.5, 0], [-35, 22, 1], [-18.5, 12.5, 3], [-18.5, 22.5, 2], [-27, 23.8, 1],
    [-36, -15, 0], [-27, -15, 3], [-17, -15, 2], [-36, -5, 1],
    [17, -28.5, 0], [23, -29, 1], [31, -26.5, 3], [36, -24, 2], [40, -21, 1],
    [11.2, 16, 0], [35, 16, 2], [39, 11.5, 3]
  ];
  treeCoords.forEach(([tx, tz, v], idx) => {
    const key = treeKeys[v % treeKeys.length];
    const targetH = 4.6 + (idx % 3) * 0.45;
    const kTree = instantiateModel(key, {
      targetHeight: targetH,
      rotY: (idx * 1.37) % (Math.PI * 2),
      envMapIntensity: 0.7
    });
    if (kTree) {
      stylizeTreeGhibli(kTree);
      kTree.position.set(tx, 0, tz);
      townScene.add(kTree);
      swayTrees.push({ group: kTree, phase: tx * 0.3 + tz * 0.2 });
    }
    addCollider(tx - 0.65, tx + 0.65, tz - 0.65, tz + 0.65);
  });

  // Flowers (Kenney Nature Kit GLB clusters!)
  const flowerKeys = ['flower-red', 'flower-yellow', 'flower-purple'];
  const flowerCoords = [
    [-15.5, 2.5], [-7.2, 2.5], [29, 2.0], [32.5, 2.0],
    [-22, 13.2], [-31, 13.2], [9.5, 18.2], [19.5, 18.2],
    [11.5, -14.8], [22, -13.5]
  ];
  flowerCoords.forEach(([fx, fz], idx) => {
    const cluster = new THREE.Group();
    cluster.position.set(fx, 0, fz);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + idx * 0.5;
      const r = i === 0 ? 0 : 0.48;
      const kFlower = instantiateModel(flowerKeys[(idx + i) % flowerKeys.length], {
        targetHeight: 0.65,
        rotY: a,
        castShadow: false,
        envMapIntensity: 0.75
      });
      if (kFlower) {
        kFlower.traverse((node) => {
          if (node.isMesh && node.material?.isMeshStandardMaterial) {
            patchGhibli(node.material, {
              toon: true,
              sss: true,
              wind: 'clamp(position.y, 0., 1.) * 0.2'
            });
          }
        });
        kFlower.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        cluster.add(kFlower);
      }
    }
    townScene.add(cluster);
  });

  // Streetlamps (Kenney Roads Kit light-curved.glb + emissive Bloom lantern globe & PointLight!)
  function addKenneyLamp(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const kLamp = instantiateModel('streetlamp', {
      targetHeight: 3.9,
      rotY: Math.PI,
      envMapIntensity: 0.9
    });

    let globeY = 3.55;
    let globeX = 0;
    let globeZ = 0;

    if (kLamp) {
      g.add(kLamp);
      // Kenney light-curved.glb overhangs toward -Z; rotated by PI, the lantern head hangs at +Z
      globeY = 3.62;
      globeX = 0;
      globeZ = 0.52;
    } else {
      const ironMat = new THREE.MeshStandardMaterial({ color: '#383d45', roughness: 0.5, metalness: 0.4 });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 10), ironMat);
      pole.position.y = 1.6;
      pole.castShadow = true;
      g.add(pole);
      globeY = 3.35;
    }

    const globeMat = new THREE.MeshStandardMaterial({
      color: '#fff9e6',
      emissive: new THREE.Color('#ffbd54'),
      emissiveIntensity: 0.25,
      roughness: 0.15
    });
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), globeMat);
    globe.position.set(globeX, globeY, globeZ);
    g.add(globe);
    lampGlobes.push(globeMat);

    const haloMat = new THREE.SpriteMaterial({
      map: texGlowHalo,
      color: '#ffd27a',
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(globeX, globeY, globeZ);
    halo.scale.set(2.8, 2.8, 1);
    g.add(halo);
    lampHalos.push(haloMat);

    townScene.add(g);

    const pl = new THREE.PointLight('#ffbe63', 0, 14, 1.6);
    pl.position.set(x, globeY - 0.15, z);
    townScene.add(pl);
    return pl;
  }

  const lampCoords = [
    [-15, 3.8, 0], [-5.2, 3.8, 0], [2.2, 3.8, 0], [14.8, 3.8, 0], [27.6, 3.8, 0], [39.5, 3.8, 0],
    [-15.5, 10.6, Math.PI], [1.8, 10.6, Math.PI], [15.5, 10.6, Math.PI], [28.5, 10.6, Math.PI],
    [-5.2, -10.5, 0], [14.5, -14.5, -0.46]
  ];
  lampCoords.forEach(([lx, lz, rotY]) => {
    townPointLights.push(addKenneyLamp(lx, lz, rotY));
  });

  // Cozy Street Props & Living Atmosphere (Kenney parasol, planters + barrels, crates, mailboxes, beacon, smoke, clouds, fireflies)
  {
    const woodMat = new THREE.MeshStandardMaterial({ color: '#8f5e36', roughness: 0.78 });
    const creamMat = new THREE.MeshStandardMaterial({ color: '#fff6e3', roughness: 0.8 });

    // 1. Café Lune outdoor terrace table & Kenney Parasol
    const tblTop = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.1, 16), creamMat);
    tblTop.position.set(13.2, 0.72, 2.7);
    tblTop.castShadow = true;
    townScene.add(tblTop);

    const kParasol = instantiateModel('parasol', { targetHeight: 2.7, tint: '#6c9677' });
    if (kParasol) {
      kParasol.position.set(13.2, 0, 2.7);
      townScene.add(kParasol);
    }

    // Kenney Suburban planters outside 喫茶ロンド & Flower Shop
    [[-14.4, 2.3], [-8.0, 2.3], [28.8, 2.2], [32.6, 2.2]].forEach(([px, pz]) => {
      const kPlanter = instantiateModel('planter', { targetHeight: 0.75 });
      if (kPlanter) {
        kPlanter.position.set(px, 0, pz);
        townScene.add(kPlanter);
      }
    });

    // 2. Old River Liquor wooden oak barrels
    const barrelMat = new THREE.MeshStandardMaterial({ color: '#7a4a28', roughness: 0.85 });
    const hoopMat = new THREE.MeshStandardMaterial({ color: '#3b3d42', roughness: 0.5, metalness: 0.4 });
    [[22.2, 2.2], [23.1, 2.3]].forEach(([bx, bz]) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.88, 12), barrelMat);
      b.position.set(bx, 0.44, bz);
      b.castShadow = true;
      townScene.add(b);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.03, 6, 14), hoopMat);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.set(bx, 0.6, bz);
      townScene.add(hoop);
    });

    // 3. Police Station glowing red rooftop beacon (blooms gently!)
    policeBeaconMat = new THREE.MeshStandardMaterial({
      color: '#ff473d',
      emissive: '#ff2b1f',
      emissiveIntensity: 1.8,
      roughness: 0.2
    });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), policeBeaconMat);
    beacon.position.set(17.4, 4.9, 17.6);
    townScene.add(beacon);

    // 4. Cute red mailboxes in residential area
    const mailMat = new THREE.MeshStandardMaterial({ color: '#d4493b', roughness: 0.55 });
    [[-28.5, -13.5], [-19.5, -13.5], [-9.5, -13.5]].forEach(([mx, mz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8), woodMat);
      post.position.set(mx, 0.45, mz);
      townScene.add(post);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.48), mailMat);
      box.position.set(mx, 0.95, mz);
      box.castShadow = true;
      townScene.add(box);
    });

    // 5. Gentle rising chimney smoke puffs from 喫茶ロンド
    const smokeMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.55,
      roughness: 1.0
    });
    for (let i = 0; i < 4; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), smokeMat.clone());
      puff.position.set(-9.05, 7.2 + i * 1.0, -2.6);
      puff.userData = { offset: i * 0.25 };
      townScene.add(puff);
      chimneySmokePuffs.push(puff);
    }

    // 6. Soft floating pastel clouds
    const cloudMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.85,
      roughness: 1.0
    });
    [[-26, 22, -32], [8, 24, -36], [32, 21, -28]].forEach(([cx, cy, cz], ci) => {
      const cg = new THREE.Group();
      cg.position.set(cx, cy, cz);
      [[0, 0, 0, 2.2], [-1.8, -0.3, 0.2, 1.5], [1.9, -0.2, -0.1, 1.6]].forEach(([px, py, pz, r]) => {
        const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
        p.scale.set(1.2, 0.65, 0.9);
        p.position.set(px, py, pz);
        cg.add(p);
      });
      cg.userData = { speed: 0.45 + ci * 0.15 };
      townScene.add(cg);
      skyClouds.push(cg);
    });

    // 7. Atmospheric petals (day/sunset) & twinkling fireflies (night)
    const pCount = 48;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 76;
      pPos[i * 3 + 1] = 1.2 + Math.random() * 6.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 52;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    ambientParticleMat = new THREE.PointsMaterial({
      map: texGlowHalo,
      color: '#fff6d6',
      size: 0.95,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    ambientParticles = new THREE.Points(pGeo, ambientParticleMat);
    townScene.add(ambientParticles);
  }

  // Instanced Wind-Swaying Ghibli / Animal Crossing Meadow Grass across green spaces!
  const isGrassExcluded = (gx, gz) => {
    // Main cobblestone & boardwalk roads
    if (gx > -5.5 && gx < 1.5 && gz > -30 && gz < 28) return true;
    if (gx > -38 && gx < 44 && gz > 3.6 && gz < 10.4) return true;
    if (gx > -38 && gx < -1.5 && gz > -13.2 && gz < -7.8) return true;
    if (gx > -20.5 && gx < -16.5 && gz > -10.5 && gz < 7.5) return true;
    if (gx > 1.2 && gx < 42.5 && gz > 1.4 && gz < 4.5) return true;
    if (gx > -13.5 && gx < 31.5 && gz > 18.8 && gz < 22.8) return true;
    if (gx > 20.0 && gx < 24.4 && gz > 6.5 && gz < 22.5) return true;
    // Park sand zone
    if (gx > -35 && gx < -18 && gz > 11 && gz < 24) return true;
    // River channel & tunnel approach road
    if (isPointInRiver(gx, gz, 2.2)) return true;
    if (gx > -2.5 && gx < 14 && gz > -17.5 && gz < -11.5) return true;
    // Any building / embankment / tree collider with small margin
    for (let i = 0; i < townColliders.length; i++) {
      const c = townColliders[i];
      if (gx > c.minX - 0.5 && gx < c.maxX + 0.5 && gz > c.minZ - 0.5 && gz < c.maxZ + 0.5) {
        return true;
      }
    }
    return false;
  };
  buildGhibliMeadowGrass(townScene, isGrassExcluded);

  function applyTownLightingState(timeIndex, preset) {
    const haloOp = timeIndex === 0 ? 0.0 : timeIndex === 1 ? 0.48 : 0.82;
    townPointLights.forEach((pl) => {
      pl.intensity = preset.lampInt;
    });
    lampGlobes.forEach((gm) => {
      gm.emissiveIntensity = preset.globeEmissive;
    });
    lampHalos.forEach((hm) => {
      hm.opacity = haloOp;
    });
    shopGlowMaterials.forEach((item) => {
      const val = timeIndex === 0 ? 0.0 : timeIndex === 1 ? item.sunsetInt : item.nightInt;
      item.mat.emissiveIntensity = val;
      if (item.toggleOpacity) {
        item.mat.opacity = timeIndex === 0 ? 0.0 : timeIndex === 1 ? 0.55 : 0.85;
      }
    });

    if (ambientParticleMat) {
      if (timeIndex === 0) {
        ambientParticleMat.color.set('#fff5e6');
        ambientParticleMat.size = 0.85;
        ambientParticleMat.opacity = 0.42;
      } else if (timeIndex === 1) {
        ambientParticleMat.color.set('#ffd28a');
        ambientParticleMat.size = 1.05;
        ambientParticleMat.opacity = 0.62;
      } else {
        ambientParticleMat.color.set('#ffe97a');
        ambientParticleMat.size = 1.35;
        ambientParticleMat.opacity = 0.88;
      }
    }
  }

  function update(dt, now, state) {
    // Animate fountain cozy foam ripple ring
    if (fountainRippleRing) {
      const pulse = (now * 0.00075) % 1;
      const sc = 0.55 + pulse * 1.45;
      fountainRippleRing.scale.set(sc, sc, 1);
      fountainRippleRing.material.opacity = (1 - pulse) * 0.78;
    }

    for (let i = 0; i < swayTrees.length; i++) {
      const t = swayTrees[i];
      t.group.rotation.z = Math.sin(now * 0.0014 + t.phase) * 0.012;
    }

    if (ambientParticles && state.mode === 'town') {
      const pos = ambientParticles.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += dt * (state.timeIndex === 2 ? Math.sin(now * 0.002 + i) * 0.35 : 0.55);
        pos[i + 1] += Math.sin(now * 0.0025 + i) * dt * 0.35;
        if (pos[i] > 38) pos[i] = -38;
      }
      ambientParticles.geometry.attributes.position.needsUpdate = true;
    }

    chimneySmokePuffs.forEach((puff) => {
      const t = (now * 0.00028 + puff.userData.offset) % 1;
      puff.position.y = 7.2 + t * 4.2;
      puff.position.x = -9.05 + Math.sin(t * 5.0) * 0.45;
      const sc = 0.6 + t * 1.45;
      puff.scale.set(sc, sc * 0.85, sc);
      puff.material.opacity = (1 - t) * 0.52;
    });

    skyClouds.forEach((c) => {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 55) c.position.x = -55;
    });

    if (policeBeaconMat) {
      policeBeaconMat.emissiveIntensity = 1.4 + Math.sin(now * 0.007) * 1.1;
    }

    if (tunnelRoofGroup && state.mode === 'town') {
      const inTunnel = state.x > 2.5 && state.x < 10.2 && state.z < -11.2 && state.z > -17.8;
      const targetOp = inTunnel ? 0.28 : 1.0;
      tunnelRoofGroup.children.forEach((child) => {
        child.material.opacity += (targetOp - child.material.opacity) * Math.min(1, dt * 8);
      });
    }
  }

  return {
    townColliders,
    townInteractables,
    landmarks,
    townPointLights,
    applyTownLightingState,
    update
  };
}
