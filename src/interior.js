import * as THREE from 'three';
import { createChibiNPC3D } from './characters.js';
import {
  texRondoFloorDark,
  texRondoFloorNormal,
  texRondoWallpaper,
  texRondoStainedGlass,
  texToiletDoor,
  texClockFace,
  texVinylSpines,
  makePaintingTexture
} from './textures.js';
import { instantiateModel } from './assets.js';

export function buildKissatenInterior(interiorScene) {
  const interiorColliders = [];
  const interiorInteractables = [];

  // Room dimensions matching reference floorplan (vertical cozy Showa kissaten: 11.4m wide x 15.4m deep)
  const W = 11.4;
  const D = 15.4;
  const H = 4.6;
  const halfW = W / 2; // 5.7
  const halfD = D / 2; // 7.7

  // Warm nostalgic kissaten lighting (soft amber pools from counter soffit & ceiling downlights)
  const intAmbient = new THREE.AmbientLight('#ffe0b5', 0.78);
  interiorScene.add(intAmbient);

  const intHemi = new THREE.HemisphereLight('#ffebd1', '#3b2213', 0.5);
  interiorScene.add(intHemi);

  // Recessed warm downlights along the counter soffit & ceiling
  const downlightPositions = [
    [1.6, 3.85, -3.5],
    [1.6, 3.85, 0.2],
    [1.6, 3.85, 3.6],
    [-2.4, 4.1, -1.8],
    [-2.4, 4.1, 3.0]
  ];
  downlightPositions.forEach(([lx, ly, lz], i) => {
    const pl = new THREE.PointLight('#ffc470', i < 3 ? 6.8 : 5.4, 15, 1.5);
    pl.position.set(lx, ly, lz);
    interiorScene.add(pl);
  });

  // Materials
  const floorMat = new THREE.MeshStandardMaterial({
    map: texRondoFloorDark,
    normalMap: texRondoFloorNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.64,
    metalness: 0.06
  });
  const wallpaperMat = new THREE.MeshStandardMaterial({
    map: texRondoWallpaper,
    roughness: 0.9
  });
  const walnutMat = new THREE.MeshStandardMaterial({ color: '#4c2c18', roughness: 0.68 });
  const polishedWoodMat = new THREE.MeshStandardMaterial({ color: '#6b4123', roughness: 0.36, metalness: 0.06 });
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: '#331d10', roughness: 0.78 });
  const crimsonVelvetMat = new THREE.MeshStandardMaterial({ color: '#8f1d22', roughness: 0.88 });
  const crimsonShadowMat = new THREE.MeshStandardMaterial({ color: '#6e1418', roughness: 0.92 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d4ab55', roughness: 0.3, metalness: 0.75 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#b8bec2', roughness: 0.35, metalness: 0.65 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.36,
    roughness: 0.08,
    metalness: 0.05
  });
  const porcelainMat = new THREE.MeshStandardMaterial({ color: '#faf6ec', roughness: 0.25 });
  const downlightBulbMat = new THREE.MeshStandardMaterial({
    color: '#fff6da',
    emissive: '#ffcf78',
    emissiveIntensity: 2.6,
    roughness: 0.15
  });

  // 1. Dark-amber wooden floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  interiorScene.add(floor);

  // 2. Walls (West, North, East) with lower walnut wainscoting + upper ochre vintage wallpaper
  function buildWallSegment(x, z, len, rotY) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    // Upper ochre wallpaper
    const upper = new THREE.Mesh(new THREE.BoxGeometry(len, H - 1.15, 0.28), wallpaperMat);
    upper.position.y = 1.15 + (H - 1.15) / 2;
    g.add(upper);

    // Lower dark walnut wainscoting (腰壁)
    const lower = new THREE.Mesh(new THREE.BoxGeometry(len, 1.15, 0.34), walnutMat);
    lower.position.y = 1.15 / 2;
    g.add(lower);

    // Chair rail & top crown molding
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.4), darkTrimMat);
    rail.position.y = 1.18;
    g.add(rail);

    const crown = new THREE.Mesh(new THREE.BoxGeometry(len, 0.14, 0.38), darkTrimMat);
    crown.position.y = H - 0.07;
    g.add(crown);

    interiorScene.add(g);
  }

  buildWallSegment(-halfW, 0, D + 0.3, Math.PI / 2); // West wall (-X)
  buildWallSegment(halfW, 0, D + 0.3, Math.PI / 2);  // East wall (+X)
  buildWallSegment(0, -halfD, W + 0.3, 0);           // North back wall (-Z)

  // Overhead counter wooden soffit beam with glowing recessed downlights (Image 1!)
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 11.4), walnutMat);
  soffit.position.set(2.15, H - 0.32, -0.4);
  interiorScene.add(soffit);
  [-3.8, -0.2, 3.2].forEach((lz) => {
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 14), downlightBulbMat);
    bulb.position.set(1.75, H - 0.66, lz);
    interiorScene.add(bulb);
  });

  // ============================================================
  // SOUTH ENTRANCE (Cutaway low sill with Stained Glass & Potted Plants — Image 3)
  // ============================================================
  const stainedGlowMat = new THREE.MeshStandardMaterial({
    map: texRondoStainedGlass,
    emissive: new THREE.Color('#ffcf78'),
    emissiveMap: texRondoStainedGlass,
    emissiveIntensity: 0.75,
    roughness: 0.3
  });

  // Left & Right low wooden window ledges with stained-glass strips & plants
  [
    { x: -3.55, w: 3.9 },
    { x: 3.15, w: 4.7 }
  ].forEach(({ x, w }) => {
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(w, 0.58, 0.9), walnutMat);
    ledge.position.set(x, 0.29, halfD - 0.45);
    interiorScene.add(ledge);

    const glassStrip = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.42, 0.12), stainedGlowMat);
    glassStrip.position.set(x, 0.78, halfD - 0.08);
    interiorScene.add(glassStrip);
  });

  // Entrance doormat & low threshold frame at center-left (x = -0.4, z = halfD)
  const doorThreshold = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.32), darkTrimMat);
  doorThreshold.position.set(-0.4, 0.07, halfD - 0.1);
  interiorScene.add(doorThreshold);

  const doormat = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.15),
    new THREE.MeshStandardMaterial({ color: '#8f2e28', roughness: 0.92 })
  );
  doormat.rotation.x = -Math.PI / 2;
  doormat.position.set(-0.4, 0.02, halfD - 0.95);
  interiorScene.add(doormat);

  // Potted green plants along front window sill & SE corner (Image 3)
  [[-4.2, 0.58, halfD - 0.48, 0.85], [-2.9, 0.58, halfD - 0.48, 0.72], [2.2, 0.58, halfD - 0.48, 0.78], [3.4, 0.58, halfD - 0.48, 0.88], [4.55, 0, halfD - 1.35, 1.35]].forEach(
    ([px, py, pz, ph]) => {
      const plant = instantiateModel('potted-plant', { targetHeight: ph });
      if (plant) {
        plant.position.set(px, py, pz);
        interiorScene.add(plant);
      }
    }
  );

  // ============================================================
  // LEFT SIDE (-X): CRIMSON VELVET BOOTHS, TABLES, CLOCK, PAINTINGS & RECORD CORNER
  // ============================================================
  function addCrimsonSofa(x, z, facingDir = 1) {
    // facingDir: +1 faces South (+Z), -1 faces North (-Z)
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    if (facingDir < 0) g.rotation.y = Math.PI;

    // Dark wooden plinth
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.24, 1.15), darkTrimMat);
    base.position.y = 0.12;
    g.add(base);

    // Plush deep crimson seat cushions (2 tufted halves like Image 1 & 3)
    [-0.68, 0.68].forEach((cx) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.34, 1.05), crimsonVelvetMat);
      seat.position.set(cx, 0.4, 0.04);
      g.add(seat);

      const back = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.96, 0.32), crimsonVelvetMat);
      back.position.set(cx, 0.86, -0.4);
      g.add(back);

      // Subtle tufted crease shadow
      const tuft = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.06, 0.05), crimsonShadowMat);
      tuft.position.set(cx, 0.94, -0.23);
      g.add(tuft);
    });

    interiorScene.add(g);
  }

  function addBoothTable(x, z, hasCoffee = true) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const top = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.12, 1.2), polishedWoodMat);
    top.position.y = 0.78;
    g.add(top);

    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.74, 0.78), darkTrimMat);
    ped.position.y = 0.37;
    g.add(ped);

    // Napkin holder & sugar pot near the wall
    const napkin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.08), steelMat);
    napkin.position.set(-0.95, 0.95, 0.08);
    g.add(napkin);
    const sugar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.14, 8), porcelainMat);
    sugar.position.set(-0.95, 0.91, -0.14);
    g.add(sugar);

    // Water glass & coffee cup on saucer
    const waterGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.16, 10), glassMat);
    waterGlass.position.set(-0.2, 0.92, -0.18);
    g.add(waterGlass);

    if (hasCoffee) {
      const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.03, 12), porcelainMat);
      saucer.position.set(0.45, 0.86, 0.16);
      g.add(saucer);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.11, 10), porcelainMat);
      cup.position.set(0.45, 0.92, 0.16);
      g.add(cup);
      const menuCard = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.02, 0.38),
        new THREE.MeshStandardMaterial({ color: '#efe2c2', roughness: 0.85 })
      );
      menuCard.position.set(0.02, 0.85, 0.22);
      menuCard.rotation.y = 0.18;
      g.add(menuCard);
    }

    interiorScene.add(g);
  }

  // Exact booth arrangement from Image 3 (top-down floor plan):
  // South booth (front crimson sofa facing North + table + back-to-back sofa facing South)
  const boothX = -3.9;
  addCrimsonSofa(boothX, 5.45, -1); // South sofa facing North
  addBoothTable(boothX, 3.85, true);
  addCrimsonSofa(boothX, 2.25, 1);  // Middle-south sofa facing South
  // Back-to-back middle divider
  addCrimsonSofa(boothX, 1.05, -1); // Middle-north sofa facing North
  addBoothTable(boothX, -0.55, false);
  addCrimsonSofa(boothX, -2.15, 1); // North sofa facing South

  // Collider covering the crimson velvet booth zone on the left
  interiorColliders.push({ minX: -halfW, maxX: -2.25, minZ: -2.9, maxZ: 6.2 });

  // Gold-framed landscape oil paintings & Antique Pendulum Clock on West Wall (Image 1!)
  function addFramedPainting(x, y, z, pw, ph, rotY, variant) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.18, ph + 0.18, 0.09), brassMat);
    g.add(frame);
    const canvas = new THREE.Mesh(
      new THREE.PlaneGeometry(pw, ph),
      new THREE.MeshStandardMaterial({ map: makePaintingTexture(variant), roughness: 0.78 })
    );
    canvas.position.z = 0.055;
    g.add(canvas);
    interiorScene.add(g);
  }

  addFramedPainting(-halfW + 0.18, 2.55, 3.6, 1.35, 1.05, Math.PI / 2, 0);
  addFramedPainting(-halfW + 0.18, 2.5, -0.2, 1.1, 0.88, Math.PI / 2, 1);
  addFramedPainting(-halfW + 0.18, 2.75, -2.1, 0.65, 0.55, Math.PI / 2, 2);

  // Antique Wooden Pendulum Wall Clock (between the paintings on the left wall!)
  {
    const clockGroup = new THREE.Group();
    clockGroup.position.set(-halfW + 0.24, 2.75, 1.75);
    clockGroup.rotation.y = Math.PI / 2;

    const clockBody = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.38, 0.24), darkTrimMat);
    clockGroup.add(clockBody);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.26, 4), darkTrimMat);
    crown.rotation.y = Math.PI / 4;
    crown.position.y = 0.82;
    clockGroup.add(crown);
    const face = new THREE.Mesh(
      new THREE.CircleGeometry(0.22, 18),
      new THREE.MeshStandardMaterial({ map: texClockFace, roughness: 0.6 })
    );
    face.position.set(0, 0.26, 0.13);
    clockGroup.add(face);
    const pendGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.54), glassMat);
    pendGlass.position.set(0, -0.28, 0.13);
    clockGroup.add(pendGlass);
    const pendDisc = new THREE.Mesh(new THREE.CircleGeometry(0.08, 12), brassMat);
    pendDisc.position.set(0, -0.4, 0.125);
    clockGroup.add(pendDisc);

    interiorScene.add(clockGroup);
  }

  // NW Corner: Vintage Console Record Player (LP Turntable) + L-shaped Vinyl/Book Shelf + Speaker!
  let spinningVinyl = null;
  {
    // Record player cabinet (x = -4.55, z = -3.85)
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.15, 1.35), walnutMat);
    cab.position.set(-4.55, 0.575, -3.85);
    interiorScene.add(cab);

    // Open wooden turntable dust cover lid
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.06, 1.25), walnutMat);
    lid.position.set(-4.55, 1.62, -4.35);
    lid.rotation.x = 0.85;
    interiorScene.add(lid);

    // Platter + Spinning Vinyl LP with red center label!
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 1.05), darkTrimMat);
    deck.position.set(-4.55, 1.18, -3.85);
    interiorScene.add(deck);

    spinningVinyl = new THREE.Group();
    spinningVinyl.position.set(-4.55, 1.23, -3.85);
    const lpDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.02, 24),
      new THREE.MeshStandardMaterial({ color: '#161618', roughness: 0.22, metalness: 0.35 })
    );
    const lpLabel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.025, 16),
      new THREE.MeshStandardMaterial({ color: '#c43e31', roughness: 0.6 })
    );
    // Tiny silver groove marker so spinning is visibly charming
    const grooveDot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.25), steelMat);
    grooveDot.position.set(0.24, 0.01, 0);
    spinningVinyl.add(lpDisc, lpLabel, grooveDot);
    interiorScene.add(spinningVinyl);

    // Tonearm
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 6), steelMat);
    arm.rotation.z = Math.PI / 2;
    arm.rotation.y = 0.45;
    arm.position.set(-4.2, 1.29, -3.55);
    interiorScene.add(arm);

    // L-Shaped Tall Vinyl Record Shelf & Bookcase in NW Corner (Image 1 & 3)
    const shelfMat = new THREE.MeshStandardMaterial({ map: texVinylSpines, roughness: 0.78 });
    const shelfBack = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 3.1, 0.85),
      [walnutMat, walnutMat, walnutMat, walnutMat, shelfMat, walnutMat]
    );
    shelfBack.position.set(-3.8, 1.55, -halfD + 0.58);
    interiorScene.add(shelfBack);

    const shelfSide = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 3.1, 2.3),
      [shelfMat, walnutMat, walnutMat, walnutMat, walnutMat, walnutMat]
    );
    shelfSide.position.set(-halfW + 0.56, 1.55, -5.85);
    interiorScene.add(shelfSide);

    // Vintage wooden box speaker perched atop the corner shelf
    const speakerBox = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.95, 0.65), darkTrimMat);
    speakerBox.position.set(-5.0, 3.55, -5.65);
    interiorScene.add(speakerBox);

    interiorColliders.push({ minX: -halfW, maxX: -2.4, minZ: -halfD, maxZ: -3.0 });
  }

  // ============================================================
  // RIGHT SIDE (+X): LONG WOOD COUNTER, 5 CRIMSON STOOLS, SIPHONS, REGISTER & CUP SHELVES
  // ============================================================
  // Long gleaming dark-wood bar counter (x = 1.65, z from -5.2 to +4.6)
  {
    const counterBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 9.8), walnutMat);
    counterBase.position.set(1.75, 0.525, -0.3);
    interiorScene.add(counterBase);

    // Thick polished overhanging countertop
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 10.0), polishedWoodMat);
    counterTop.position.set(1.7, 1.1, -0.3);
    interiorScene.add(counterTop);

    // Short L-return at South end holding the retro cash register (Image 3!)
    const regBase = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.05, 1.25), walnutMat);
    regBase.position.set(2.55, 0.525, 4.05);
    interiorScene.add(regBase);
    const regTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.38), polishedWoodMat);
    regTop.position.set(2.55, 1.1, 4.05);
    interiorScene.add(regTop);

    // Retro beige mechanical Cash Register (レジスター) on South counter return
    const regBodyMat = new THREE.MeshStandardMaterial({ color: '#d8cca8', roughness: 0.55 });
    const regDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.2, 0.68), regBodyMat);
    regDrawer.position.set(2.55, 1.27, 4.05);
    interiorScene.add(regDrawer);
    const regUpper = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.42), regBodyMat);
    regUpper.position.set(2.55, 1.48, 3.92);
    interiorScene.add(regUpper);
    const regKeys = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.08, 0.28),
      new THREE.MeshStandardMaterial({ color: '#4d463c', roughness: 0.7 })
    );
    regKeys.position.set(2.55, 1.42, 4.18);
    regKeys.rotation.x = 0.4;
    interiorScene.add(regKeys);

    // Stainless steel work counter & sink behind the main counter
    const backWork = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.96, 8.2), steelMat);
    backWork.position.set(2.65, 0.48, -0.8);
    interiorScene.add(backWork);

    // 3 Glass Coffee Siphons lined up on the countertop (Signature detail in Image 1 & 3!)
    [0.35, 1.3, 2.25].forEach((sz) => {
      const burner = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.44), darkTrimMat);
      burner.position.set(1.75, 1.24, sz);
      interiorScene.add(burner);

      // Warm amber burner glow
      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 8, 8),
        new THREE.MeshStandardMaterial({
          color: '#ffdf85',
          emissive: '#ff8a24',
          emissiveIntensity: 3.2
        })
      );
      flame.position.set(1.75, 1.35, sz);
      interiorScene.add(flame);

      // Lower glass bulb + coffee brew
      const lowerBulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), glassMat);
      lowerBulb.position.set(1.75, 1.54, sz);
      interiorScene.add(lowerBulb);
      const coffeeLiquid = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 10, 8),
        new THREE.MeshStandardMaterial({ color: '#33170a', roughness: 0.2 })
      );
      coffeeLiquid.scale.set(1, 0.65, 1);
      coffeeLiquid.position.set(1.75, 1.49, sz);
      interiorScene.add(coffeeLiquid);

      // Brass neck collar & upper glass chamber
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 10), brassMat);
      collar.position.set(1.75, 1.72, sz);
      interiorScene.add(collar);
      const upperChamber = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.34, 12), glassMat);
      upperChamber.position.set(1.75, 1.94, sz);
      interiorScene.add(upperChamber);
    });

    // Burlap coffee bean sacks & copper kettles on the counter (Image 1 & 3)
    const burlapMat = new THREE.MeshStandardMaterial({ color: '#bfa177', roughness: 0.95 });
    const copperMat = new THREE.MeshStandardMaterial({ color: '#b8683c', roughness: 0.32, metalness: 0.72 });
    [[-1.3, 1.72], [-0.85, 1.85], [-0.45, 1.66]].forEach(([bz, bx]) => {
      const sack = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.34, 10), burlapMat);
      sack.position.set(bx, 1.34, bz);
      interiorScene.add(sack);
    });
    [-1.9, -2.4].forEach((kz) => {
      const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.28, 12), copperMat);
      kettle.position.set(2.1, 1.31, kz);
      interiorScene.add(kettle);
    });

    // 5 Wooden Counter Chairs with Crimson Velvet Seat Cushions (Images 1 & 3!)
    const stoolZs = [-3.2, -1.55, 0.1, 1.75, 3.4];
    stoolZs.forEach((sz) => {
      const sg = new THREE.Group();
      sg.position.set(0.65, 0, sz);

      // Seat cushion
      const cush = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.14, 14), crimsonVelvetMat);
      cush.position.y = 0.72;
      sg.add(cush);

      // Low wooden backrest on the aisle side (-X) like Image 1
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.56), walnutMat);
      back.position.set(-0.3, 0.96, 0);
      sg.add(back);

      // 4 legs
      [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.68, 6), walnutMat);
        leg.position.set(lx, 0.34, lz);
        sg.add(leg);
      });

      interiorScene.add(sg);
    });

    // Collider covering counter + stools + behind-counter area
    interiorColliders.push({ minX: 0.25, maxX: halfW, minZ: -5.5, maxZ: 4.85 });
  }

  // East Wall Back-Bar Cupboards with rows of Porcelain Coffee Cups & Glasses (Image 1 & 3!)
  {
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.85, 8.8), walnutMat);
    cabinet.position.set(halfW - 0.58, 1.925, -0.6);
    interiorScene.add(cabinet);

    // Recessed darker shelf backing + horizontal wooden shelves + rows of tiny cups & glasses
    const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.75, 8.2), darkTrimMat);
    shelfBack.position.set(halfW - 1.04, 2.25, -0.6);
    interiorScene.add(shelfBack);

    const shelfYs = [1.35, 1.95, 2.55, 3.15];
    shelfYs.forEach((sy, rowIdx) => {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 8.3), polishedWoodMat);
      plank.position.set(halfW - 1.05, sy, -0.6);
      interiorScene.add(plank);

      // Populate shelf with sparkling glass tumblers (top/bottom) and white porcelain cups (middle)
      for (let cz = -4.2; cz <= 3.1; cz += 0.48) {
        if (rowIdx === 0 || rowIdx === 3) {
          const tumbler = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.2, 8), glassMat);
          tumbler.position.set(halfW - 1.08, sy + 0.13, cz);
          interiorScene.add(tumbler);
        } else {
          const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.025, 8), porcelainMat);
          saucer.position.set(halfW - 1.08, sy + 0.04, cz);
          interiorScene.add(saucer);
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.11, 8), porcelainMat);
          cup.position.set(halfW - 1.08, sy + 0.1, cz);
          interiorScene.add(cup);
        }
      }
    });

    // Kenney Coffee Machine at the South end of the East back counter (Image 3)
    const coffeeMachine = instantiateModel('coffee-machine', { targetHeight: 0.95, rotY: -Math.PI / 2 });
    if (coffeeMachine) {
      coffeeMachine.position.set(halfW - 0.95, 0.95, 3.45);
      interiorScene.add(coffeeMachine);
    }

    // Small fridge / appliance block at the North end behind counter (Image 3)
    const fridge = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.6, 1.25),
      new THREE.MeshStandardMaterial({ color: '#e6e3da', roughness: 0.45 })
    );
    fridge.position.set(halfW - 0.85, 0.8, -5.6);
    interiorScene.add(fridge);
  }

  // Master NPC standing warmly behind the counter facing the customers!
  const masterMesh = createChibiNPC3D('#e6e2da', '#fff8eb', '#332d2b', false);
  masterMesh.position.set(3.45, 0, -0.4);
  masterMesh.rotation.y = -Math.PI / 2;
  interiorScene.add(masterMesh);

  // ============================================================
  // BACK WALL (-Z): TOILET DOOR, SMALL PAINTING & BLOCKED 2F STAIRCASE!
  // ============================================================
  // 1. Wooden TOILET Door (center-left of North wall, matching Image 1 & 3)
  const toiletDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 2.75, 0.14),
    new THREE.MeshStandardMaterial({ map: texToiletDoor, roughness: 0.72 })
  );
  toiletDoor.position.set(-1.3, 1.375, -halfD + 0.18);
  interiorScene.add(toiletDoor);

  // 2. Small framed oil painting between TOILET door and 2F door (Image 1!)
  addFramedPainting(0.55, 2.35, -halfD + 0.2, 1.05, 0.82, 0, 2);

  // 3. Back-Right 2F Staircase & Closed Wooden Door (BLOCKED — cannot go upstairs for now!)
  {
    const stairX = 2.65;
    // Closed wooden door frame / stairwell entrance
    const stairFrame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.85, 0.22), darkTrimMat);
    stairFrame.position.set(stairX, 1.425, -halfD + 0.22);
    interiorScene.add(stairFrame);

    // Suggestive wooden steps rising behind the doorway (visible peeking from top-down like Image 3)
    for (let s = 0; s < 5; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.34, 0.4), walnutMat);
      step.position.set(stairX, 0.17 + s * 0.34, -halfD + 1.05 - s * 0.26);
      interiorScene.add(step);
    }

    // Closed retro wooden barrier / velvet rope stanchions + "2F 準備中" wooden sign!
    const barrierPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.95, 8), brassMat);
    barrierPostL.position.set(stairX - 0.78, 0.475, -halfD + 1.65);
    const barrierPostR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.95, 8), brassMat);
    barrierPostR.position.set(stairX + 0.78, 0.475, -halfD + 1.65);
    const rope = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 1.56, 8),
      crimsonVelvetMat
    );
    rope.rotation.z = Math.PI / 2;
    rope.position.set(stairX, 0.82, -halfD + 1.65);
    interiorScene.add(barrierPostL, barrierPostR, rope);

    // Small wooden "2F 準備中" plaque hanging on the rope
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 160;
    signCanvas.height = 64;
    const sctx = signCanvas.getContext('2d');
    sctx.fillStyle = '#4f301b';
    sctx.fillRect(0, 0, 160, 64);
    sctx.strokeStyle = '#d9b566';
    sctx.lineWidth = 4;
    sctx.strokeRect(4, 4, 152, 56);
    sctx.fillStyle = '#fff5dc';
    sctx.font = 'bold 24px sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('2F 準備中', 80, 34);
    const signTex = new THREE.CanvasTexture(signCanvas);
    signTex.colorSpace = THREE.SRGBColorSpace;

    const closedPlaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.3, 0.05),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.7 })
    );
    closedPlaque.position.set(stairX, 0.76, -halfD + 1.7);
    interiorScene.add(closedPlaque);

    // Solid collider so the player CANNOT walk up the 2F stairs!
    interiorColliders.push({ minX: stairX - 1.05, maxX: halfW, minZ: -halfD, maxZ: -halfD + 2.05 });
  }

  // Outer Room Boundary Colliders
  interiorColliders.push({ minX: -halfW - 1.5, maxX: -halfW + 0.35, minZ: -halfD - 1, maxZ: halfD + 1 });
  interiorColliders.push({ minX: halfW - 0.35, maxX: halfW + 1.5, minZ: -halfD - 1, maxZ: halfD + 1 });
  interiorColliders.push({ minX: -halfW - 1, maxX: halfW + 1, minZ: -halfD - 1.5, maxZ: -halfD + 0.65 });
  interiorColliders.push({ minX: -halfW - 1, maxX: halfW + 1, minZ: halfD - 0.95, maxZ: halfD + 1.5 });

  // ============================================================
  // INTERIOR INTERACTABLES
  // ============================================================
  interiorInteractables.push({
    x: -0.1,
    z: -0.4,
    radius: 2.3,
    label: '☕ マスターと話す',
    speaker: '喫茶ロンド マスター',
    lines: [
      '「いらっしゃい。『喫茶ロンド』へようこそ。」',
      '「今日もブラジル産の深煎り豆をサイフォンでじっくり淹れてありますよ。赤いソファでもカウンターでも、ゆっくりしていってくださいね。」'
    ]
  });

  interiorInteractables.push({
    x: -2.0,
    z: -3.5,
    radius: 2.1,
    label: '💿 レコードプレーヤーを見る',
    speaker: '喫茶ロンドのレコード',
    lines: [
      'コーナーの棚いっぱいに並んだLPレコードと、静かに回るターンテーブル。',
      'パチパチと温かな針の音にのせて、懐かしいジャズピアノが店内に流れている。'
    ]
  });

  interiorInteractables.push({
    x: -1.3,
    z: -6.1,
    radius: 1.7,
    label: '🚪 お手洗いの扉',
    speaker: 'TOILET',
    lines: ['年季の入った木の扉に「TOILET」のプレート。奥からほんのり石けんの香りがする。']
  });

  interiorInteractables.push({
    x: 1.4,
    z: -5.4,
    radius: 1.85,
    label: '🪜 2階への階段を見る',
    speaker: '2階への階段',
    lines: [
      '奥の隅に2階へと続く木の階段がある。',
      '今は『2F 準備中』の札とロープが掛かっていて、まだ上には上がれないようだ。'
    ]
  });

  interiorInteractables.push({
    x: -0.4,
    z: 6.2,
    radius: 1.9,
    label: '🚪 外（Clairlune）へ出る',
    speaker: '喫茶ロンド',
    lines: ['カランコロン、とドアベルが鳴った。街へ戻りますか？'],
    actionType: 'exit_kissaten'
  });

  function update(dt) {
    if (spinningVinyl) {
      spinningVinyl.rotation.y -= dt * 1.15;
    }
  }

  return { interiorColliders, interiorInteractables, update };
}
