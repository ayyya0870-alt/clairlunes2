import * as THREE from 'three';

export function createProtagonist3D() {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: '#fde0c6', roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#1f1c24', roughness: 0.55 });
  const dressMat = new THREE.MeshStandardMaterial({ color: '#875334', roughness: 0.82 });
  const beltMat = new THREE.MeshStandardMaterial({ color: '#522e1a', roughness: 0.78 });
  const collarMat = new THREE.MeshStandardMaterial({ color: '#fff7e8', roughness: 0.8 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#472a19', roughness: 0.65 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#1e1615' });
  const whiteMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const blushMat = new THREE.MeshBasicMaterial({ color: '#f29f96' });

  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 20),
    new THREE.MeshBasicMaterial({ color: '#1f2b18', transparent: true, opacity: 0.25 })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.06;
  root.add(shadowDisc);

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  // Legs & shoes
  const legL = new THREE.Group();
  legL.position.set(-0.2, 0.52, 0);
  const legMeshL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.42, 12), collarMat);
  legMeshL.position.y = -0.18;
  const shoeL = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), shoeMat);
  shoeL.scale.set(1, 0.72, 1.3);
  shoeL.position.set(0, -0.4, 0.05);
  legL.add(legMeshL, shoeL);
  bodyPivot.add(legL);

  const legR = new THREE.Group();
  legR.position.set(0.2, 0.52, 0);
  const legMeshR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.42, 12), collarMat);
  legMeshR.position.y = -0.18;
  const shoeR = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), shoeMat);
  shoeR.scale.set(1, 0.72, 1.3);
  shoeR.position.set(0, -0.4, 0.05);
  legR.add(legMeshR, shoeR);
  bodyPivot.add(legR);

  // Brown One-Piece Dress
  const dress = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.56, 1.05, 18), dressMat);
  dress.position.y = 0.96;
  dress.castShadow = true;
  bodyPivot.add(dress);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.39, 0.12, 18), beltMat);
  belt.position.y = 1.08;
  bodyPivot.add(belt);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.075, 10, 18), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.44;
  bodyPivot.add(collar);

  // Arms
  const armL = new THREE.Group();
  armL.position.set(-0.42, 1.32, 0);
  const armMeshL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.46, 12), dressMat);
  armMeshL.position.y = -0.18;
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), skinMat);
  handL.position.y = -0.42;
  armL.add(armMeshL, handL);
  bodyPivot.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.42, 1.32, 0);
  const armMeshR = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.46, 12), dressMat);
  armMeshR.position.y = -0.18;
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), skinMat);
  handR.position.y = -0.42;
  armR.add(armMeshR, handR);
  bodyPivot.add(armR);

  // Cute AC-proportion Head
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.98;
  bodyPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 18), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  [-0.2, 0.2].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), eyeMat);
    eye.scale.set(0.9, 1.2, 0.6);
    eye.position.set(ex, -0.04, 0.5);
    headGroup.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), whiteMat);
    glint.position.set(ex - 0.025, 0.01, 0.54);
    headGroup.add(glint);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), blushMat);
    cheek.scale.set(1.2, 0.7, 0.4);
    cheek.position.set(ex * 1.55, -0.16, 0.46);
    headGroup.add(cheek);
  });

  // Black Hair Crown + Blunt Straight Bangs (ぱっつん前髪) + Long Back Hair
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.60, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCrown.position.y = 0.04;
  hairCrown.castShadow = true;
  headGroup.add(hairCrown);

  const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.24, 0.22), hairMat);
  bangs.position.set(0, 0.16, 0.49);
  headGroup.add(bangs);

  [-0.46, 0.46].forEach((sx) => {
    const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 1.15, 10), hairMat);
    lock.position.set(sx, -0.35, 0.16);
    headGroup.add(lock);
  });

  const backHair = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.64, 1.38, 16, 1, false, Math.PI * 0.55, Math.PI * 0.9),
    hairMat
  );
  backHair.position.set(0, -0.58, -0.08);
  backHair.castShadow = true;
  headGroup.add(backHair);

  const backHairFill = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.3, 0.36), hairMat);
  backHairFill.position.set(0, -0.55, -0.42);
  backHairFill.castShadow = true;
  headGroup.add(backHairFill);

  root.userData = { bodyPivot, legL, legR, armL, armR, backHair: backHairFill };
  return root;
}

export function createChibiNPC3D(hairCol, shirtCol, pantsCol, isCat = false) {
  const g = new THREE.Group();
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 16),
    new THREE.MeshBasicMaterial({ color: '#1f2b18', transparent: true, opacity: 0.22 })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.05;
  g.add(shadowDisc);

  if (isCat) {
    const furMat = new THREE.MeshStandardMaterial({ color: '#e69845', roughness: 0.8 });
    const creamMat = new THREE.MeshStandardMaterial({ color: '#fff0d6', roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), furMat);
    body.scale.set(1, 0.85, 1.25);
    body.position.y = 0.42;
    body.castShadow = true;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), furMat);
    head.position.set(0, 0.82, 0.28);
    head.castShadow = true;
    g.add(head);
    [-0.2, 0.2].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 8), furMat);
      ear.position.set(ex, 1.12, 0.26);
      g.add(ear);
    });
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), creamMat);
    belly.position.set(0, 0.42, 0.34);
    g.add(belly);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.55, 8), furMat);
    tail.position.set(0, 0.65, -0.45);
    tail.rotation.x = -0.6;
    g.add(tail);
    return g;
  }

  const skinMat = new THREE.MeshStandardMaterial({ color: '#fad8bc', roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairCol, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtCol, roughness: 0.8 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsCol, roughness: 0.82 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#1e1918' });

  const bodyPivot = new THREE.Group();
  g.add(bodyPivot);
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.55, 10), pantsMat);
  legL.position.set(-0.18, 0.3, 0);
  bodyPivot.add(legL);
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.55, 10), pantsMat);
  legR.position.set(0.18, 0.3, 0);
  bodyPivot.add(legR);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.9, 14), shirtMat);
  torso.position.y = 0.95;
  torso.castShadow = true;
  bodyPivot.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 16), skinMat);
  head.position.y = 1.82;
  head.castShadow = true;
  bodyPivot.add(head);
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.53, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hair.position.y = 1.86;
  bodyPivot.add(hair);
  [-0.18, 0.18].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), eyeMat);
    eye.position.set(ex, 1.8, 0.46);
    bodyPivot.add(eye);
  });
  g.userData = { bodyPivot, legL, legR };
  return g;
}
