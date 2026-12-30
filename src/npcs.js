import * as THREE from 'three';
import * as YUKA from 'yuka';
import { createChibiNPC3D } from './characters.js';

export function buildNPCs(townScene, townInteractables) {
  const yukaManager = new YUKA.EntityManager();
  const townNPCs = [];

  const npcDefs = [
    {
      name: '商店街の案内人・マーサ',
      x: -5.5,
      z: 5.5,
      speed: 1.5,
      hair: '#784e30',
      shirt: '#de6f5b',
      pants: '#4d433d',
      waypoints: [[-5.5, 5.5], [-12.5, 5.5], [-12.5, 8.2], [-5.2, 8.2]],
      lines: [
        '「ようこそ、クレールリュヌの街へ。交差点の東側には商店街がずらっと並んでいるのよ。」',
        '「北東のレンガトンネルをくぐると川沿いの土手に出られるし、南西には公園やミニシアターもあるから、のんびり歩いてみてね！」'
      ]
    },
    {
      name: 'レコード屋のお兄さん',
      x: 18.0,
      z: 3.1,
      speed: 1.4,
      hair: '#2a262e',
      shirt: '#4c829e',
      pants: '#323840',
      waypoints: [[6.0, 3.3], [18.5, 3.3], [18.5, 5.5], [6.0, 5.5]],
      lines: [
        '「おっ、ブラウンのワンピースが商店街の雰囲気にぴったりだね！」',
        '「夕暮れどきに交差点から商店街を眺めると、古い映画のワンシーンみたいなんだ。」'
      ]
    },
    {
      name: '花屋のアンナ',
      x: 30.8,
      z: 3.1,
      speed: 1.35,
      hair: '#c77c3c',
      shirt: '#77ad72',
      pants: '#594a3e',
      waypoints: [[25.0, 3.4], [36.5, 3.4], [36.5, 5.6], [25.0, 5.6]],
      lines: [
        '「いらっしゃい！今朝つんだばかりのラベンダーがおすすめなの。」',
        '「向かいの通りには警察署があって、お巡りさんがよくお花を買いに来てくれるのよ。」'
      ]
    },
    {
      name: 'お巡りさん',
      x: 15.5,
      z: 19.6,
      speed: 1.65,
      hair: '#332e2c',
      shirt: '#395a8a',
      pants: '#273b59',
      waypoints: [[15.5, 20.5], [4.5, 20.5], [4.5, 8.8], [21.5, 8.8], [21.5, 20.5]],
      lines: [
        '「異常なし！今日もクレールリュヌはパトロール日和ですよ。」',
        '「北東のレンガトンネルを抜けた川沿いは、夕方の散歩に最高なんです。」'
      ]
    },
    {
      name: '茶トラ猫のムーン',
      x: 12.5,
      z: -15.0,
      speed: 1.25,
      isCat: true,
      waypoints: [[11.0, -15.2], [20.0, -18.5], [27.5, -14.5], [16.0, -14.5]],
      lines: [
        '「にゃあ〜♪（川沿いの土手をのんびりお散歩しているみたいだ）」'
      ]
    }
  ];

  npcDefs.forEach((n) => {
    const mesh = createChibiNPC3D(n.hair, n.shirt, n.pants, n.isCat);
    mesh.position.set(n.x, 0, n.z);
    townScene.add(mesh);

    const interactObj = {
      x: n.x,
      z: n.z,
      radius: 2.5,
      label: `💬 ${n.name}と話す`,
      speaker: n.name,
      lines: n.lines
    };
    townInteractables.push(interactObj);

    const vehicle = new YUKA.Vehicle();
    vehicle.position.set(n.x, 0, n.z);
    vehicle.maxSpeed = n.speed || 1.4;
    vehicle.updateOrientation = true;
    const path = new YUKA.Path();
    path.loop = true;
    n.waypoints.forEach(([wx, wz]) => path.add(new YUKA.Vector3(wx, 0, wz)));
    const followBehavior = new YUKA.FollowPathBehavior(path, 0.9);
    vehicle.steering.add(followBehavior);
    yukaManager.add(vehicle);

    townNPCs.push({
      mesh,
      vehicle,
      baseSpeed: n.speed || 1.4,
      interactObj,
      phase: Math.random() * 6.28,
      isCat: !!n.isCat
    });
  });

  function lerpAngle(a, b, t) {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  function update(dt, now, state) {
    if (state.mode !== 'town') return;

    townNPCs.forEach((n) => {
      if (!n.vehicle) return;
      const dToPlayer = Math.hypot(state.x - n.vehicle.position.x, state.z - n.vehicle.position.z);
      const shouldPause =
        dToPlayer < 2.6 || (state.dialogueOpen && state.nearbyInteractable === n.interactObj);
      n.vehicle.maxSpeed = shouldPause ? 0 : n.baseSpeed;
    });
    yukaManager.update(dt);

    townNPCs.forEach((n) => {
      if (!n.vehicle) return;
      n.mesh.position.x = n.vehicle.position.x;
      n.mesh.position.z = n.vehicle.position.z;
      n.interactObj.x = n.vehicle.position.x;
      n.interactObj.z = n.vehicle.position.z;

      const speedSq = n.vehicle.velocity.squaredLength();
      if (n.vehicle.maxSpeed === 0) {
        const lookYaw = Math.atan2(state.x - n.mesh.position.x, state.z - n.mesh.position.z);
        n.mesh.rotation.y = lerpAngle(n.mesh.rotation.y, lookYaw, Math.min(1, dt * 8));
        if (n.mesh.userData?.legL) {
          n.mesh.userData.legL.rotation.x *= 0.8;
          n.mesh.userData.legR.rotation.x *= 0.8;
        }
      } else if (speedSq > 0.02) {
        const moveYaw = Math.atan2(n.vehicle.velocity.x, n.vehicle.velocity.z);
        n.mesh.rotation.y = lerpAngle(n.mesh.rotation.y, moveYaw, Math.min(1, dt * 7));
        const w = now * 0.008 + n.phase;
        n.mesh.position.y = Math.abs(Math.sin(w)) * 0.09;
        if (n.mesh.userData?.legL) {
          n.mesh.userData.legL.rotation.x = Math.sin(w) * 0.48;
          n.mesh.userData.legR.rotation.x = -Math.sin(w) * 0.48;
        }
      }
    });
  }

  return { townNPCs, update };
}
