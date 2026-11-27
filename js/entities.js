import * as THREE from 'three';
import { createAircraftWindowsTexture } from './textures.js';

// 建立流線型廣體民航客機 3D 幾何模型
function createAirlinerMesh({ stripeColor, accentColor, tailColor }) {
  const root = new THREE.Group();
  const bodyTex = createAircraftWindowsTexture(stripeColor, accentColor);

  const fuselageMat = new THREE.MeshStandardMaterial({ map: bodyTex, roughness: 0.26, metalness: 0.22 });
  const whiteWingMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.3, metalness: 0.28 });
  const tailMat = new THREE.MeshStandardMaterial({ color: tailColor, roughness: 0.28, metalness: 0.3 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.7 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.15, metalness: 0.9 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 22, 24), fuselageMat);
  body.rotation.z = -Math.PI / 2;
  body.position.y = 3.6;
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(1.95, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    whiteWingMat
  );
  nose.rotation.z = -Math.PI / 2;
  nose.scale.set(1, 2.05, 1);
  nose.position.set(11.0, 3.6, 0);
  nose.castShadow = true;
  root.add(nose);

  const cockpitVisor = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.58, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x090f1a, roughness: 0.1, metalness: 0.8 })
  );
  cockpitVisor.position.set(12.2, 4.35, 0);
  cockpitVisor.rotation.z = -0.22;
  root.add(cockpitVisor);

  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(1.95, 6.2, 24), whiteWingMat);
  tailCone.rotation.z = Math.PI / 2;
  tailCone.position.set(-14.1, 3.85, 0);
  tailCone.castShadow = true;
  root.add(tailCone);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(3.2, 0);
  wingShape.lineTo(-2.6, 0);
  wingShape.lineTo(-6.2, 14.8);
  wingShape.lineTo(-4.3, 14.8);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.28, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06 });
  const rightWing = new THREE.Mesh(wingGeo, whiteWingMat);
  rightWing.rotation.x = Math.PI / 2;
  rightWing.position.set(0.5, 3.25, 1.4);
  rightWing.castShadow = true;

  const leftWing = rightWing.clone();
  leftWing.scale.y = -1;
  leftWing.position.set(0.5, 3.0, -1.4);
  root.add(rightWing, leftWing);

  [-16.1, 16.1].forEach(wz => {
    const winglet = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.9, 0.16), tailMat);
    winglet.position.set(-4.7, 4.0, wz);
    winglet.rotation.z = 0.28;
    root.add(winglet);
  });

  const vTailShape = new THREE.Shape();
  vTailShape.moveTo(0, 0);
  vTailShape.lineTo(-4.6, 0);
  vTailShape.lineTo(-7.2, 6.4);
  vTailShape.lineTo(-4.8, 6.4);
  vTailShape.closePath();
  const vTail = new THREE.Mesh(
    new THREE.ExtrudeGeometry(vTailShape, { depth: 0.26, bevelEnabled: false }),
    tailMat
  );
  vTail.position.set(-10.2, 4.9, -0.13);
  vTail.castShadow = true;
  root.add(vTail);

  const hTail = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 10.6), whiteWingMat);
  hTail.position.set(-14.2, 4.3, 0);
  root.add(hTail);

  const fanRotors = [];
  [-6.2, 6.2].forEach(ez => {
    const engGroup = new THREE.Group();
    engGroup.position.set(1.2, 2.05, ez);

    const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 0.96, 3.4, 20, 1, false), tailMat);
    nacelle.rotation.z = Math.PI / 2;
    nacelle.castShadow = true;

    const intakeRing = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.1, 12, 24), chromeMat);
    intakeRing.rotation.y = Math.PI / 2;
    intakeRing.position.x = 1.7;

    const spinner = new THREE.Group();
    spinner.position.x = 1.45;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 12), darkMetal);
    cone.rotation.z = -Math.PI / 2;
    spinner.add(cone);

    for (let b = 0; b < 8; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.82, 0.22), chromeMat);
      blade.rotation.x = (b / 8) * Math.PI;
      spinner.add(blade);
    }

    engGroup.add(nacelle, intakeRing, spinner);
    root.add(engGroup);
    fanRotors.push(spinner);
  });

  const gearGroup = new THREE.Group();
  const makeGearStrut = (x, z) => {
    const g = new THREE.Group();
    g.position.set(x, 1.85, z);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.8, 8), chromeMat);
    const tireL = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.28, 14), darkMetal);
    tireL.rotation.x = Math.PI / 2;
    tireL.position.set(0, -1.4, -0.25);
    const tireR = tireL.clone();
    tireR.position.z = 0.25;
    g.add(strut, tireL, tireR);
    return g;
  };
  gearGroup.add(makeGearStrut(9.5, 0), makeGearStrut(-0.8, -3.1), makeGearStrut(-0.8, 3.1));
  root.add(gearGroup);

  const navRed = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2a2a }));
  navRed.position.set(-4.6, 3.2, -16.2);
  const navGreen = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  navGreen.position.set(-4.6, 3.2, 16.2);

  const strobeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const topBeaconMat = new THREE.MeshBasicMaterial({ color: 0xff3333 });
  const strobeL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), strobeMat);
  strobeL.position.set(-5.2, 4.9, -16.2);
  const strobeR = strobeL.clone();
  strobeR.position.z = 16.2;
  const topBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), topBeaconMat);
  topBeacon.position.set(2.0, 5.65, 0);

  root.add(navRed, navGreen, strobeL, strobeR, topBeacon);

  return { root, body, fanRotors, gearGroup, strobeMat, topBeaconMat };
}

// 建立雙引擎 VIP 商務／救援直升機 3D 模型 (VIP Helicopter)
function createHelicopterMesh() {
  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.22, metalness: 0.45 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: 0.3, metalness: 0.7 });
  const glassVisorMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, roughness: 0.1 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.7 });

  // 流線座艙機身 (+Z 為機鼻方向)
  const cabin = new THREE.Mesh(new THREE.SphereGeometry(1.45, 20, 16), bodyMat);
  cabin.scale.set(0.95, 0.92, 1.85);
  cabin.position.set(0, 1.85, 0.3);
  cabin.castShadow = true;

  const goldBand = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.22, 3.8), goldTrimMat);
  goldBand.position.set(0, 1.78, 0.2);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.22, 16, 12), glassVisorMat);
  canopy.scale.set(0.92, 0.78, 1.35);
  canopy.position.set(0, 2.05, 1.25);

  // 尾桁與垂直尾翼
  const tailBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.52, 5.2, 12), bodyMat);
  tailBoom.rotation.x = Math.PI / 2;
  tailBoom.position.set(0, 2.05, -3.6);
  const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.65, 0.95), goldTrimMat);
  vFin.position.set(0, 2.55, -5.9);
  vFin.rotation.x = -0.25;

  // 雙側滑橇起落架 (Landing Skids)
  [-1.05, 1.05].forEach(sx => {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 8), rotorMat);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(sx, 0.12, 0.3);
    const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 8), rotorMat);
    legF.position.set(sx * 0.85, 0.65, 1.2);
    const legB = legF.clone();
    legB.position.z = -0.8;
    root.add(skid, legF, legB);
  });

  // 4 葉片主旋翼與尾旋翼
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 3.32, 0.1);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.55, 10), rotorMat);
  mast.position.y = -0.2;
  mainRotor.add(mast);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.05, 0.34), rotorMat);
    blade.rotation.y = (b / 2) * (Math.PI / 2);
    mainRotor.add(blade);
  }

  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.22, 2.75, -6.05);
  const tBlade1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.45, 0.16), goldTrimMat);
  const tBlade2 = tBlade1.clone();
  tBlade2.rotation.x = Math.PI / 2;
  tailRotor.add(tBlade1, tBlade2);

  // 機鼻探照燈
  const searchLightBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
  );
  searchLightBulb.position.set(0, 1.18, 2.75);

  root.add(cabin, goldBand, canopy, tailBoom, vFin, mainRotor, tailRotor, searchLightBulb);
  return { root, hitTarget: cabin, mainRotor, tailRotor };
}

// 建立可愛 3D 米格魯海關檢疫犬「護國神犬豆豆」(Animated K9 Beagle Dog)
function createBeagleDogMesh() {
  const dog = new THREE.Group();
  const whiteFur = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 });
  const brownFur = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 });
  const blackFur = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const k9VestMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });

  // 身軀與紅色「K9 檢疫」背心
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.62), whiteFur);
  body.position.y = 0.42;
  body.castShadow = true;
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.16, 0.36), blackFur);
  saddle.position.set(0, 0.5, -0.02);
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.24, 0.3), k9VestMat);
  vest.position.set(0, 0.46, 0.08);

  // 頭部、口吻黑鼻頭與招牌棕色長垂耳
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.28), brownFur);
  head.position.set(0, 0.64, 0.36);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.18), whiteFur);
  snout.position.set(0, 0.59, 0.54);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), blackFur);
  nose.position.set(0, 0.63, 0.64);

  [-0.17, 0.17].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.14), brownFur);
    ear.position.set(ex, 0.56, 0.34);
    ear.rotation.z = ex < 0 ? 0.18 : -0.18;
    dog.add(ear);
  });

  // 高高翹起可搖擺的白尖小尾巴
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.54, -0.3);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.28, 8), whiteFur);
  tail.position.set(0, 0.12, -0.05);
  tail.rotation.x = -0.45;
  tailPivot.add(tail);

  // 四條小短腿
  const legs = [];
  [[-0.1, 0.22], [0.1, 0.22], [-0.1, -0.22], [0.1, -0.22]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.09), whiteFur);
    leg.position.set(lx, 0.15, lz);
    dog.add(leg);
    legs.push(leg);
  });

  dog.add(body, saddle, vest, head, snout, nose, tailPivot);
  return { root: dog, tailPivot, legs };
}

// 建立伸縮式登機空橋
function createJetBridge(scene, rootX) {
  const group = new THREE.Group();
  group.position.set(rootX, 0, -15.6);
  scene.add(group);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.4, metalness: 0.35 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.4, roughness: 0.1 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

  const rotunda = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 5.2, 16), wallMat);
  rotunda.position.set(0, 3.4, 0);
  group.add(rotunda);

  const fixedTunnel = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.7, 7.2), wallMat);
  fixedTunnel.position.set(0, 4.1, 3.6);
  fixedTunnel.castShadow = true;
  group.add(fixedTunnel);

  const movableGroup = new THREE.Group();
  movableGroup.position.set(0, 4.05, 6.8);

  const extTunnel = new THREE.Mesh(new THREE.BoxGeometry(2.25, 2.48, 7.0), wallMat);
  extTunnel.position.z = 3.1;
  extTunnel.castShadow = true;

  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.1, 5.2), glassMat);
  sideWin.position.set(0, 0.2, 3.1);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.7, 0.85), darkMat);
  canopy.position.z = 6.6;

  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.9, 10), darkMat);
  leg.position.set(0, -2.0, 5.2);
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.5, 12), darkMat);
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(0, -3.75, 5.2);

  movableGroup.add(extTunnel, sideWin, canopy, leg, wheel);
  group.add(movableGroup);

  return {
    group,
    movableGroup,
    targetConnected: true,
    extension: 1.0,
    update(dt) {
      const target = this.targetConnected ? 1.0 : 0.0;
      this.extension += (target - this.extension) * Math.min(1, dt * 2.2);
      this.movableGroup.position.z = 1.8 + this.extension * 5.0;
    }
  };
}

// 建立具關節動畫的擬真比例 3D 人物
function createCharacterMesh({
  shirtColor = 0x1e3a8a,
  pantsColor = 0x0f172a,
  skinColor = 0xf6cfb2,
  hairColor = 0x1f2937,
  hatColor = null,
  chefHat = false,
  vestColor = null,
  hasWands = false,
  hasCamera = false,
  suitcaseColor = null,
  backpackColor = null,
  scale = 1.0
}) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.55 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.8 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.26), shirtMat);
  torso.position.y = 1.08;
  torso.castShadow = true;
  root.add(torso);

  if (vestColor !== null) {
    const vest = new THREE.Mesh(
      new THREE.BoxGeometry(0.49, 0.56, 0.29),
      new THREE.MeshStandardMaterial({ color: vestColor, roughness: 0.35 })
    );
    vest.position.y = 1.09;
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.08, 0.3),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
    );
    stripe.position.y = 1.02;
    root.add(vest, stripe);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), skinMat);
  head.position.y = 1.58;
  head.castShadow = true;
  root.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hair.position.y = 1.6;
  root.add(hair);

  if (hatColor !== null) {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.2, 0.11, 14),
      new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.4 })
    );
    cap.position.y = 1.74;
    const goldTrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.205, 0.205, 0.03, 14),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    goldTrim.position.y = 1.7;
    root.add(cap, goldTrim);
  }

  if (chefHat) {
    const toque = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.19, 0.36, 14),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
    );
    toque.position.y = 1.88;
    root.add(toque);
  }

  let cameraFlashMat = null;
  const makeArm = (x, isRight) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.34, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.14), shirtMat);
    arm.position.y = -0.22;
    arm.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), skinMat);
    hand.position.y = -0.5;
    pivot.add(arm, hand);

    if (hasWands) {
      const wand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.48, 8),
        new THREE.MeshBasicMaterial({ color: 0xff5500 })
      );
      wand.position.set(0, -0.72, 0.08);
      wand.rotation.x = 0.35;
      pivot.add(wand);
    }

    if (hasCamera && isRight) {
      const camBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.18, 0.16),
        new THREE.MeshStandardMaterial({ color: 0x111827 })
      );
      camBody.position.set(-0.18, -0.48, 0.16);
      const teleLens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.08, 0.45, 12),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.3 })
      );
      teleLens.rotation.x = Math.PI / 2;
      teleLens.position.set(-0.18, -0.48, 0.42);
      cameraFlashMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
      const flashRing = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), cameraFlashMat);
      flashRing.position.set(-0.18, -0.48, 0.65);
      pivot.add(camBody, teleLens, flashRing);
    }

    root.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-0.32, false);
  const rightArm = makeArm(0.32, true);

  const makeLeg = (x) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.76, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.72, 0.18), pantsMat);
    leg.position.y = -0.36;
    leg.castShadow = true;
    pivot.add(leg);
    root.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-0.13);
  const rightLeg = makeLeg(0.13);

  if (backpackColor !== null) {
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.42, 0.18),
      new THREE.MeshStandardMaterial({ color: backpackColor, roughness: 0.5 })
    );
    pack.position.set(0, 1.12, -0.2);
    root.add(pack);
  }

  if (suitcaseColor !== null) {
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.52, 0.24),
      new THREE.MeshStandardMaterial({ color: suitcaseColor, roughness: 0.3, metalness: 0.4 })
    );
    bag.position.set(0.45, 0.28, -0.22);
    bag.castShadow = true;
    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.42, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 })
    );
    handle.position.set(0.45, 0.68, -0.22);
    root.add(bag, handle);
  }

  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 2.2, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.y = 1.05;
  root.add(hitBox);

  return { root, hitBox, leftArm, rightArm, leftLeg, rightLeg, torso, cameraFlashMat };
}

export function buildDynamicEntities(scene, displays, interactables, worldApi, audio, notifyTicker) {
  const radarBlips = [];
  const floatingLabels = [];

  // 1. 登機門伸縮空橋
  const bridgeA1 = createJetBridge(scene, -22);
  const bridgeA2 = createJetBridge(scene, 24);

  // 2. 1號主力廣體客機 JX802 (A350-900)
  const plane1Mesh = createAirlinerMesh({
    stripeColor: '#d97706',
    accentColor: '#0f172a',
    tailColor: '#1e293b'
  });
  plane1Mesh.root.position.set(-22, 0, 9.5);
  plane1Mesh.root.rotation.y = Math.PI / 2;
  scene.add(plane1Mesh.root);

  const flightJX802 = {
    code: 'JX802',
    city: '東京成田 NRT',
    time: '19:05',
    gate: 'A1',
    statusText: '登機作業中',
    statusType: 'boarding',
    phase: 'PARKED',
    phaseTimer: 0,
    speedKts: 0,
    altitudeFt: 0,
    throttle: 0.08,
    mesh: plane1Mesh
  };

  const triggerJX802Departure = () => {
    if (flightJX802.phase !== 'PARKED') {
      notifyTicker(`航管提示：${flightJX802.code} 目前正處於【${flightJX802.statusText}】階段，請稍候完成航線循環。`);
      return false;
    }
    bridgeA1.targetConnected = false;
    flightJX802.phase = 'PUSHBACK';
    flightJX802.phaseTimer = 0;
    flightJX802.statusText = '後推滑行中';
    flightJX802.statusType = 'taxi';
    audio.playAtcRadio();
    audio.playGroundSignal('beep');
    notifyTicker('台北地面管制 121.9：JX802 核准自 Gate A1 後推，預計使用 05L 跑道起飛！');
    return true;
  };

  interactables.push({
    id: 'aircraft-jx802',
    category: '廣體民航客機',
    name: 'JX802 空中巴士 A350-900 (Gate A1)',
    mesh: plane1Mesh.body,
    trackTarget: plane1Mesh.root,
    camOffset: new THREE.Vector3(24, 11, 24),
    getDetails: () => ({
      dialogue: flightJX802.phase === 'PARKED'
        ? '「座艙門即將關閉，空橋供電 400Hz 正常，隨時可請求地面管制後推並前往 05L 跑道起飛！」'
        : `「${flightJX802.code} 飛航遙測連線中 — 當前階段：${flightJX802.statusText}。」`,
      metrics: [
        { k: '指示空速 IAS', v: `${Math.round(flightJX802.speedKts)} KT` },
        { k: '氣壓高度 ALT', v: `${Math.round(flightJX802.altitudeFt)} FT` },
        { k: '渦輪轉速 N1', v: `${(22 + flightJX802.throttle * 76).toFixed(1)} %` },
        { k: '飛航階段', v: flightJX802.statusText }
      ],
      actionLabel: flightJX802.phase === 'PARKED' ? '授權後推並起飛' : '呼叫機組無線電'
    }),
    onInteract: () => {
      if (!triggerJX802Departure()) audio.playAtcRadio();
    }
  });

  floatingLabels.push({ id: 'aircraft-jx802', title: '✈ JX802 (A350)', isPerson: false, target: plane1Mesh.root, yOffset: 7.2 });
  radarBlips.push({ type: 'aircraft', label: 'JX802', obj: plane1Mesh.root });

  // 3. 2號廣體客機 BR198 (B787-10)
  const plane2Mesh = createAirlinerMesh({
    stripeColor: '#10b981',
    accentColor: '#f59e0b',
    tailColor: '#065f46'
  });
  scene.add(plane2Mesh.root);

  const flightBR198 = {
    code: 'BR198',
    city: '東京羽田 HND',
    time: '18:55',
    gate: 'A2',
    statusText: '進場降落中',
    statusType: 'landing',
    cycleTime: 0,
    speedKts: 142,
    altitudeFt: 320,
    mesh: plane2Mesh
  };

  interactables.push({
    id: 'aircraft-br198',
    category: '廣體民航客機',
    name: 'BR198 波音 B787-10 夢幻客機',
    mesh: plane2Mesh.body,
    trackTarget: plane2Mesh.root,
    camOffset: new THREE.Vector3(24, 10, 24),
    getDetails: () => ({
      dialogue: `「BR198 自動飛航管理系統運作中 — 目前狀態：${flightBR198.statusText}。」`,
      metrics: [
        { k: '地速 / 空速', v: `${Math.round(flightBR198.speedKts)} KT` },
        { k: '離地高度', v: `${Math.round(flightBR198.altitudeFt)} FT` },
        { k: '指派停機門', v: 'GATE A2' },
        { k: '航班狀態', v: flightBR198.statusText }
      ],
      actionLabel: '收聽塔台進場許可'
    }),
    onInteract: () => {
      audio.playAtcRadio();
      notifyTicker('台北塔台 118.7：BR198 地面風 050 度 12 節，05L 跑道核准起降作業。');
    }
  });

  floatingLabels.push({ id: 'aircraft-br198', title: '✈ BR198 (B787)', isPerson: false, target: plane2Mesh.root, yOffset: 7.2 });
  radarBlips.push({ type: 'aircraft', label: 'BR198', obj: plane2Mesh.root });

  // =========================================================================
  // 3B.【全新動態航空器】VIP 商務／空中救援直升機 (B-95999)
  // 停駐西側 H 字停機坪 (-90, 0, 18)，可互動垂直起飛環繞觀景台與航廈巡航！
  // =========================================================================
  const heliMesh = createHelicopterMesh();
  heliMesh.root.position.set(-90, 0.08, 18);
  scene.add(heliMesh.root);

  const vipHeli = {
    state: 'STANDBY', // STANDBY -> TAKEOFF -> TOUR -> LANDING
    timer: 0,
    altFt: 0,
    speedKts: 0
  };

  const triggerHeliFlight = () => {
    if (vipHeli.state !== 'STANDBY') {
      notifyTicker('航管提示：VIP 直升機 B-95999 正在執行空中環場飛行任務中！');
      return false;
    }
    vipHeli.state = 'TAKEOFF';
    vipHeli.timer = 0;
    audio.playHelicopterTakeoff();
    notifyTicker('🚁 塔台直升機席：核准 VIP 專機 B-95999 自 H1 停機坪垂直升空，執行航廈空中巡禮！');
    return true;
  };

  floatingLabels.push({ id: 'aircraft-heli', title: '🚁 VIP 直升機 (B-95999)', isPerson: false, target: heliMesh.root, yOffset: 4.3 });
  radarBlips.push({ type: 'aircraft', label: 'B95999', obj: heliMesh.root });

  interactables.push({
    id: 'aircraft-heli',
    category: '垂直起降航空器',
    name: 'B-95999 雙渦輪 VIP 商務與醫療專機',
    mesh: heliMesh.hitTarget,
    trackTarget: heliMesh.root,
    camOffset: new THREE.Vector3(14, 7.5, 16),
    getDetails: () => ({
      dialogue: vipHeli.state === 'STANDBY'
        ? '「主旋翼與雙渦輪軸發動機暖機待命！點擊下方可立即自西側 H 停機坪垂直起飛，環繞航廈觀景台巡航！」'
        : '「B-95999 正在空中巡航俯瞰整座國際機場與跑道動態！」',
      metrics: [
        { k: '飛行狀態', v: vipHeli.state === 'STANDBY' ? 'H1 停機坪待命' : '空中環場巡航' },
        { k: '旋翼轉速 NR', v: vipHeli.state === 'STANDBY' ? '62% IDLE' : '102% FLIGHT' },
        { k: '離地高度', v: `${Math.round(vipHeli.altFt)} FT AGL` },
        { k: '巡航地速', v: `${Math.round(vipHeli.speedKts)} KT` }
      ],
      actionLabel: vipHeli.state === 'STANDBY' ? '授權直升機垂直升空巡航' : '收聽直升機駕駛艙通話'
    }),
    onInteract: () => {
      if (!triggerHeliFlight()) audio.playAtcRadio();
    }
  });

  // 4. 地面勤務車隊 + 航廈室內無人自動駕駛愛心接駁車
  const baggageTrain = new THREE.Group();
  const tugBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.3, 1.5),
    new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: 0.4 })
  );
  tugBody.position.y = 0.85;
  tugBody.castShadow = true;
  baggageTrain.add(tugBody);

  const cartColors = [0xef4444, 0x3b82f6, 0x10b981];
  for (let c = 1; c <= 3; c++) {
    const cart = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.35, 1.35),
      new THREE.MeshStandardMaterial({ color: 0x475569 })
    );
    cart.position.set(-c * 2.65, 0.45, 0);
    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.85, 1.15),
      new THREE.MeshStandardMaterial({ color: cartColors[c - 1], roughness: 0.4 })
    );
    cargo.position.set(-c * 2.65, 1.02, 0);
    cargo.castShadow = true;
    baggageTrain.add(cart, cargo);
  }
  scene.add(baggageTrain);
  radarBlips.push({ type: 'gse', label: 'BAG-1', obj: baggageTrain });

  const followMeCar = new THREE.Group();
  const fmBody = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 1.25, 1.65),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })
  );
  fmBody.position.y = 0.78;
  fmBody.castShadow = true;
  const fmRoofSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.55, 1.45),
    new THREE.MeshBasicMaterial({ color: 0x111827 })
  );
  fmRoofSign.position.set(-0.6, 1.68, 0);
  const fmBeaconMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const fmBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 1.1), fmBeaconMat);
  fmBeacon.position.set(0.3, 1.52, 0);
  followMeCar.add(fmBody, fmRoofSign, fmBeacon);
  scene.add(followMeCar);
  radarBlips.push({ type: 'gse', label: 'FLW-01', obj: followMeCar });

  let followMeBoostTimer = 0;
  interactables.push({
    id: 'gse-followme',
    category: '場面勤務車輛',
    name: 'FOLLOW-ME 機坪引導車 (FLW-01)',
    mesh: fmBody,
    trackTarget: followMeCar,
    camOffset: new THREE.Vector3(9, 4.5, 9),
    getDetails: () => ({
      dialogue: '「引導車 FLW-01 正在平行滑行道 Alpha 執行道面異物 (FOD) 巡檢與航機引導任務。」',
      metrics: [
        { k: '巡航車速', v: followMeBoostTimer > 0 ? '48 KM/H 緊急引導' : '25 KM/H 巡場' },
        { k: '車頂警示排燈', v: 'LED 雙頻閃爍' },
        { k: '場面異物偵測', v: '0 件 FOD 異常' },
        { k: '無線電頻道', v: 'GND 121.9 MHz' }
      ],
      actionLabel: '加速巡場並鳴響警示音'
    }),
    onInteract: () => {
      followMeBoostTimer = 8.0;
      audio.playGroundSignal('beep');
      notifyTicker('機坪管制：Follow-Me 引導車 FLW-01 已啟動高速引導巡場模式！');
    }
  });

  // 航廈 1F 室內自動駕駛電動愛心接駁車 (Autonomous Terminal Buggy)
  const indoorBuggy = new THREE.Group();
  const buggyBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 0.65, 1.25),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
  );
  buggyBase.position.y = 0.5;
  const buggyRoof = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.12, 1.3),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc })
  );
  buggyRoof.position.y = 1.95;
  const lidarDome = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.22, 10),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee })
  );
  lidarDome.position.set(0.95, 2.1, 0);
  [[-1.0, -0.55], [-1.0, 0.55], [1.0, -0.55], [1.0, 0.55]].forEach(([px, pz]) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 }));
    strut.position.set(px, 1.35, pz);
    indoorBuggy.add(strut);
  });
  indoorBuggy.add(buggyBase, buggyRoof, lidarDome);
  indoorBuggy.position.set(0, 0.5, -18.2);
  scene.add(indoorBuggy);

  let buggyBoostTimer = 0;
  interactables.push({
    id: 'gse-buggy',
    category: '航廈無障礙接駁',
    name: '1F 自動駕駛光達愛心接駁車 (BUGGY-01)',
    mesh: buggyBase,
    trackTarget: indoorBuggy,
    camOffset: new THREE.Vector3(0, 3.2, 6.5),
    getDetails: () => ({
      dialogue: '「搭載 360° 光達避障感測器，免費接送行動不便、長者與轉機趕時間旅客往返各登機門！」',
      metrics: [
        { k: '行駛路線', v: 'GATE A1 ⇄ GATE A4 長廊' },
        { k: '避障感測系統', v: '3D LiDAR + 超音波' },
        { k: '當前巡航速度', v: buggyBoostTimer > 0 ? '12 KM/H 急件接駁' : '6 KM/H 禮讓行人' },
        { k: '今日服務人次', v: '312 人次' }
      ],
      actionLabel: '招手鳴鈴並加速接駁'
    }),
    onInteract: () => {
      buggyBoostTimer = 7.0;
      audio.playFoodOrderBell();
      notifyTicker('1F 登機長廊：無人愛心接駁車 BUGGY-01 已鳴鈴回應並啟動快速接駁模式！');
    }
  });

  const pushbackTug = new THREE.Group();
  const pbMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 1.15, 2.2),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
  );
  pbMesh.position.y = 0.65;
  pbMesh.castShadow = true;
  const pbStripe = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.25, 2.24), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
  pbStripe.position.y = 0.65;
  pushbackTug.add(pbMesh, pbStripe);
  pushbackTug.position.set(-26.5, 0, -4.5);
  scene.add(pushbackTug);

  const cateringTruck = new THREE.Group();
  cateringTruck.position.set(-16.5, 0, 12.5);
  const catChassis = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.1, 2.3), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
  catChassis.position.y = 0.65;
  const catCab = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.6, 2.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
  catCab.position.set(-2.0, 1.6, 0);
  const catBox = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 2.1, 2.25),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  catBox.position.set(0.8, 2.3, 0);
  cateringTruck.add(catChassis, catCab, catBox);
  scene.add(cateringTruck);
  radarBlips.push({ type: 'gse', label: 'CAT-02', obj: cateringTruck });

  const loaderGroup = new THREE.Group();
  loaderGroup.position.set(54, 0, -6);
  const loaderBase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.8, 2.6), new THREE.MeshStandardMaterial({ color: 0x334155 }));
  loaderBase.position.y = 0.45;
  const scissorPlatform = new THREE.Group();
  const platBed = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.25, 2.4), new THREE.MeshStandardMaterial({ color: 0xf5b700 }));
  const uldContainer = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.65, 2.1),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.6, roughness: 0.3 })
  );
  uldContainer.position.y = 0.95;
  scissorPlatform.add(platBed, uldContainer);
  loaderGroup.add(loaderBase, scissorPlatform);
  scene.add(loaderGroup);

  const shuttleBus = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 2.6, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 })
  );
  shuttleBus.position.set(-80, 2.2, -56.2);
  shuttleBus.castShadow = true;
  const airportTaxi = new THREE.Mesh(
    new THREE.BoxGeometry(4.0, 1.35, 1.75),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
  );
  airportTaxi.position.set(70, 1.6, -61.8);
  scene.add(shuttleBus, airportTaxi);

  // =========================================================================
  // 5. 全場 10 組可互動人物與檢疫神犬群
  // =========================================================================
  const people = [];

  // 人物 1：林機長
  const captChar = createCharacterMesh({ shirtColor: 0x0f172a, pantsColor: 0x090f1a, hatColor: 0x0f172a });
  captChar.root.position.set(-16.2, 0, 2.5);
  scene.add(captChar.root);

  const captainEntity = {
    id: 'person-captain',
    char: captChar,
    waveTimer: 0,
    update(dt, elapsed) {
      if (this.waveTimer > 0) {
        this.waveTimer -= dt;
        this.char.rightArm.rotation.x = -2.4 + Math.sin(elapsed * 12) * 0.45;
        this.char.leftArm.rotation.x = 0;
      } else {
        const walk = Math.sin(elapsed * 0.9);
        this.char.root.position.x = -15.8 + walk * 2.2;
        this.char.root.rotation.y = Math.cos(elapsed * 0.9) > 0 ? Math.PI / 2 : -Math.PI / 2;
        const swing = Math.sin(elapsed * 4.5) * 0.42;
        this.char.leftLeg.rotation.x = swing;
        this.char.rightLeg.rotation.x = -swing;
        this.char.leftArm.rotation.x = -swing * 0.7;
        this.char.rightArm.rotation.x = swing * 0.7;
      }
    }
  };
  people.push(captainEntity);
  radarBlips.push({ type: 'person', label: 'CAPT', obj: captChar.root });

  floatingLabels.push({ id: 'person-captain', title: '👨‍✈️ 林機長 (JX802)', isPerson: true, target: captChar.root, yOffset: 2.15 });
  interactables.push({
    id: 'person-captain',
    category: '飛航機組員',
    name: '林機長 Captain Lin (A350 正機師)',
    mesh: captChar.hitBox,
    trackTarget: captChar.root,
    camOffset: new THREE.Vector3(4.2, 2.4, 5.2),
    getDetails: () => ({
      dialogue: '「您好！我是 JX802 正機師林機長，外部渦輪葉片與起落架檢查完畢，油量 42.6 噸，隨時可啟動後推程序！」',
      metrics: [
        { k: '執飛航班', v: 'JX802 往東京成田' },
        { k: '總飛行時數', v: '11,420 小時' },
        { k: '載客與貨重', v: '294 人 / ZFW 正常' },
        { k: '檢查單進度', v: 'BEFORE START 100%' }
      ],
      actionLabel: flightJX802.phase === 'PARKED' ? '請機長立即後推起飛' : '向機長揮手致意'
    }),
    onInteract: (popBubble) => {
      captainEntity.waveTimer = 3.2;
      if (flightJX802.phase === 'PARKED') {
        triggerJX802Departure();
        popBubble('person-captain', '收到！艙門關閉，JX802 開始後推前往 05L 跑道！');
      } else {
        audio.playUiClick(820);
        popBubble('person-captain', '塔台與副駕駛正監控航機動態，祝您賞機愉快！');
      }
    }
  });

  // 人物 2：陳機坪引導員
  const marshallerChar = createCharacterMesh({
    shirtColor: 0x1e293b,
    pantsColor: 0x0f172a,
    vestColor: 0xa3e635,
    hasWands: true
  });
  marshallerChar.root.position.set(-22, 0, -4.6);
  scene.add(marshallerChar.root);

  const marshallerModes = ['直線對準導引', '減速慢行手勢', '交叉雙棒停止'];
  const marshallerEntity = {
    id: 'person-marshaller',
    char: marshallerChar,
    modeIdx: 0,
    update(dt, elapsed) {
      if (this.modeIdx === 0) {
        const w = Math.sin(elapsed * 6.5) * 0.55;
        this.char.leftArm.rotation.x = -2.35 + w;
        this.char.rightArm.rotation.x = -2.35 + w;
        this.char.leftArm.rotation.z = -0.25;
        this.char.rightArm.rotation.z = 0.25;
      } else if (this.modeIdx === 1) {
        const w = Math.sin(elapsed * 5.0) * 0.45;
        this.char.leftArm.rotation.x = -0.2;
        this.char.rightArm.rotation.x = -0.2;
        this.char.leftArm.rotation.z = -1.35 + w;
        this.char.rightArm.rotation.z = 1.35 - w;
      } else {
        this.char.leftArm.rotation.x = -2.75;
        this.char.rightArm.rotation.x = -2.75;
        this.char.leftArm.rotation.z = 0.48;
        this.char.rightArm.rotation.z = -0.48;
      }
    }
  };
  people.push(marshallerEntity);
  radarBlips.push({ type: 'person', label: 'MSHL', obj: marshallerChar.root });

  floatingLabels.push({ id: 'person-marshaller', title: '🦺 陳機坪引導員', isPerson: true, target: marshallerChar.root, yOffset: 2.15 });
  interactables.push({
    id: 'person-marshaller',
    category: '機坪航務人員',
    name: '陳引導員 Marshaller Chen (停機坪信號官)',
    mesh: marshallerChar.hitBox,
    trackTarget: marshallerChar.root,
    camOffset: new THREE.Vector3(3.5, 2.2, 4.8),
    getDetails: () => ({
      dialogue: `「機坪噪音達 110 分貝！目前我正使用發光指揮棒執行【${marshallerModes[marshallerEntity.modeIdx]}】手勢。」`,
      metrics: [
        { k: '當前指揮手勢', v: marshallerModes[marshallerEntity.modeIdx] },
        { k: '泊位導引系統', v: 'VDGS + 人工雙重確認' },
        { k: '輪擋與三角錐', v: '待命就緒' },
        { k: '防護裝備', v: '3M 抗噪耳罩 + 反光衣' }
      ],
      actionLabel: '切換指揮棒引導手勢'
    }),
    onInteract: (popBubble) => {
      marshallerEntity.modeIdx = (marshallerEntity.modeIdx + 1) % marshallerModes.length;
      audio.playGroundSignal('whistle');
      popBubble('person-marshaller', `已切換為【${marshallerModes[marshallerEntity.modeIdx]}】標準機坪信號！`);
    }
  });

  // 人物 3：許座艙長
  const purserChar = createCharacterMesh({ shirtColor: 0x9f1239, pantsColor: 0x1e1b4b, suitcaseColor: 0x1e293b });
  purserChar.root.position.set(-20.5, 0.5, -19.5);
  purserChar.root.rotation.y = Math.PI;
  scene.add(purserChar.root);

  const purserEntity = {
    id: 'person-purser',
    char: purserChar,
    greetTimer: 0,
    update(dt, elapsed) {
      if (this.greetTimer > 0) {
        this.greetTimer -= dt;
        this.char.rightArm.rotation.x = -2.3 + Math.sin(elapsed * 10) * 0.4;
      } else {
        this.char.rightArm.rotation.x = Math.sin(elapsed * 2) * 0.1;
      }
    }
  };
  people.push(purserEntity);

  floatingLabels.push({ id: 'person-purser', title: '👩‍✈️ 許座艙長 (登機廣播)', isPerson: true, target: purserChar.root, yOffset: 2.15 });
  interactables.push({
    id: 'person-purser',
    category: '客艙服務組員',
    name: '許座艙長 Purser Hsu (A1 登機門迎賓)',
    mesh: purserChar.hitBox,
    trackTarget: purserChar.root,
    camOffset: new THREE.Vector3(3.8, 2.3, -5.2),
    getDetails: () => ({
      dialogue: '「歡迎蒞臨亞太樞紐國際機場！商務艙與高卡旅客可優先自 A1 登機門登機，點擊下方可播放全航廈登機鐘聲。」',
      metrics: [
        { k: '值勤登機門', v: 'GATE A1' },
        { k: '已登機人數', v: '268 / 294 位旅客' },
        { k: '客艙溫度', v: '22.5 °C 恆溫舒適' },
        { k: '機上餐點裝載', v: '空廚上餐完畢' }
      ],
      actionLabel: '播放登機廣播四音鐘聲'
    }),
    onInteract: (popBubble) => {
      purserEntity.greetTimer = 3.5;
      audio.playAirportChime();
      popBubble('person-purser', '叮－咚－噹－咚♪ 各位貴賓，前往東京的班機即將起飛，請儘速登機！');
      notifyTicker('航廈廣播 PA：搭乘 JX802 班機前往東京成田的旅客，請由 A1 登機門登機。');
    }
  });

  // 人物 4：商務旅客張先生
  const pax1Char = createCharacterMesh({ shirtColor: 0x0284c7, pantsColor: 0x334155, suitcaseColor: 0xcbd5e1 });
  scene.add(pax1Char.root);

  const pax1Entity = {
    id: 'person-pax1',
    char: pax1Char,
    progress: 0.15,
    hurryMultiplier: 1.0,
    hurryTimer: 0,
    lastGateSide: -1,
    update(dt, elapsed) {
      if (this.hurryTimer > 0) this.hurryTimer -= dt;
      else this.hurryMultiplier = 1.0;

      this.progress = (this.progress + dt * 0.085 * this.hurryMultiplier) % 1;
      const pingPong = this.progress < 0.5 ? this.progress * 2 : (1 - this.progress) * 2;
      const zPos = -37 + pingPong * 16.5;
      this.char.root.position.set(-2.0, 0.5, zPos);
      this.char.root.rotation.y = this.progress < 0.5 ? 0 : Math.PI;

      const side = zPos >= -29 ? 1 : -1;
      if (side !== this.lastGateSide) {
        this.lastGateSide = side;
        worldApi.triggerSecurityPass();
        audio.playSecurityBeep(true);
      }

      const swing = Math.sin(elapsed * 7 * this.hurryMultiplier) * 0.5;
      this.char.leftLeg.rotation.x = swing;
      this.char.rightLeg.rotation.x = -swing;
      this.char.leftArm.rotation.x = -swing * 0.8;
      this.char.rightArm.rotation.x = 0.25;
    }
  };
  people.push(pax1Entity);

  floatingLabels.push({ id: 'person-pax1', title: '🧳 商務旅客張先生', isPerson: true, target: pax1Char.root, yOffset: 2.15 });
  interactables.push({
    id: 'person-pax1',
    category: '出境過境旅客',
    name: '張先生 (持電子登機證通過安檢門)',
    mesh: pax1Char.hitBox,
    trackTarget: pax1Char.root,
    camOffset: new THREE.Vector3(-4.5, 2.8, 5.5),
    getDetails: () => ({
      dialogue: '「這座機場的 e-Gate 自動通關與 X 光安檢真快！等一下還要上 2 樓寰宇美食廣場吃碗牛肉麵再登機。」',
      metrics: [
        { k: '電子登機證', v: 'JX802 · 座位 05K' },
        { k: '艙等與會員', v: '商務艙 Emerald' },
        { k: '安檢狀態', v: 'SECURITY CLEARED' },
        { k: '步行狀態', v: pax1Entity.hurryTimer > 0 ? '快步趕往登機門' : '從容步行中' }
      ],
      actionLabel: '提醒登機時間（加快腳步）'
    }),
    onInteract: (popBubble) => {
      pax1Entity.hurryMultiplier = 2.1;
      pax1Entity.hurryTimer = 7.0;
      audio.playUiClick(780);
      popBubble('person-pax1', '啊！快到登機時間了，我馬上加快腳步去 A1 登機門！');
    }
  });

  // 人物 5：背包旅客蘇小姐
  const pax2Char = createCharacterMesh({ shirtColor: 0x0d9488, pantsColor: 0x1e293b, backpackColor: 0xf97316 });
  scene.add(pax2Char.root);

  const pax2Entity = {
    id: 'person-pax2',
    char: pax2Char,
    waveTimer: 0,
    update(dt, elapsed) {
      const a = elapsed * 0.42;
      this.char.root.position.set(34 + Math.cos(a) * 9.8, 0.5, -30.5 + Math.sin(a) * 4.8);
      this.char.root.rotation.y = -a;
      if (this.waveTimer > 0) {
        this.waveTimer -= dt;
        this.char.rightArm.rotation.x = -2.4 + Math.sin(elapsed * 11) * 0.45;
      } else {
        const swing = Math.sin(elapsed * 5.2) * 0.36;
        this.char.leftLeg.rotation.x = swing;
        this.char.rightLeg.rotation.x = -swing;
        this.char.leftArm.rotation.x = -swing * 0.6;
        this.char.rightArm.rotation.x = swing * 0.6;
      }
    }
  };
  people.push(pax2Entity);

  floatingLabels.push({ id: 'person-pax2', title: '🎒 旅客蘇小姐 (領取行李)', isPerson: true, target: pax2Char.root, yOffset: 2.15 });
  interactables.push({
    id: 'person-pax2',
    category: '入境抵達旅客',
    name: '蘇小姐 (3號行李轉盤等候託運行李)',
    mesh: pax2Char.hitBox,
    trackTarget: pax2Char.root,
    camOffset: new THREE.Vector3(0, 3.2, 6.5),
    getDetails: () => ({
      dialogue: '「剛搭 BR198 從東京回來！旁邊的檢疫米格魯小狗豆豆超可愛又盡責，領完行李就能搭機場捷運回台北！」',
      metrics: [
        { k: '搭乘航班', v: 'BR198 東京羽田抵台' },
        { k: '行李條碼 TAG', v: '0695-384920 (1件)' },
        { k: '海關申報', v: '綠色免申報通道' },
        { k: '轉乘計畫', v: 'A12 機場捷運直達車' }
      ],
      actionLabel: '打招呼並加速行李轉盤'
    }),
    onInteract: (popBubble) => {
      pax2Entity.waveTimer = 3.2;
      worldApi.dynamicParts.carouselSpeed = 2.2;
      audio.playUiClick(880);
      popBubble('person-pax2', '嗨！看到我的紫色行李箱轉過來囉，準備去搭機捷！');
    }
  });

  // 人物 6：2F 美食廣場主廚阿發師
  const chefChar = createCharacterMesh({ shirtColor: 0xf8fafc, pantsColor: 0x1e293b, chefHat: true });
  chefChar.root.position.set(-46, 6.42, -46.8);
  scene.add(chefChar.root);

  const chefEntity = {
    id: 'person-chef',
    char: chefChar,
    cookTimer: 0,
    update(dt, elapsed) {
      const spd = this.cookTimer > 0 ? 14 : 5.5;
      if (this.cookTimer > 0) this.cookTimer -= dt;
      this.char.rightArm.rotation.x = -1.2 + Math.sin(elapsed * spd) * 0.45;
      this.char.leftArm.rotation.x = -0.8 - Math.sin(elapsed * spd) * 0.3;
    }
  };
  people.push(chefEntity);

  floatingLabels.push({ id: 'person-chef', title: '👨‍🍳 主廚阿發師 (2F美食區)', isPerson: true, target: chefChar.root, yOffset: 2.35 });
  interactables.push({
    id: 'person-chef',
    category: '美食廣場職人',
    name: '阿發師 Chef Lin (台灣冠軍牛肉麵主廚)',
    mesh: chefChar.hitBox,
    trackTarget: chefChar.root,
    camOffset: new THREE.Vector3(3.5, 2.5, 6.5),
    getDetails: () => ({
      dialogue: '「慢火熬煮 18 小時的牛大骨濃郁高湯，搭配現蒸絲瓜小籠包！點餐後送餐機器人馬上為您送到座位！」',
      metrics: [
        { k: '招牌人氣餐點', v: '紅燒半筋半肉牛肉麵' },
        { k: '高湯溫度', v: '96 °C 慢火沸騰' },
        { k: '今日已售出', v: `${displays.foodCourt.orderNum} 碗` },
        { k: '出餐速度', v: '180 秒極速出餐' }
      ],
      actionLabel: '現點一碗招牌牛肉麵'
    }),
    onInteract: (popBubble) => {
      chefEntity.cookTimer = 4.0;
      displays.foodCourt.bumpOrder();
      worldApi.dynamicParts.foodRobotBoost = 6.0;
      audio.playFoodOrderBell();
      popBubble('person-chef', `好咧！#A${displays.foodCourt.orderNum} 號紅燒牛肉麵熱騰騰出爐，機器人出發送餐！`);
      notifyTicker(`2F 寰宇美食廣場：取餐號 #A${displays.foodCourt.orderNum} 台灣牛肉麵已完成，送餐機器人正前往派送！`);
    }
  });

  // 人物 7：1F 兒童遊樂區小朋友樂樂
  const kidChar = createCharacterMesh({
    shirtColor: 0xfacc15,
    pantsColor: 0x2563eb,
    backpackColor: 0xef4444,
    scale: 0.72
  });
  kidChar.root.position.set(-41.5, 0.58, -22.2);
  scene.add(kidChar.root);

  const kidEntity = {
    id: 'person-kid',
    char: kidChar,
    jumpTimer: 1.5,
    update(dt, elapsed) {
      const excited = this.jumpTimer > 0 || worldApi.dynamicParts.kidsBoostTimer > 0;
      if (this.jumpTimer > 0) this.jumpTimer -= dt;
      const bounce = excited ? Math.abs(Math.sin(elapsed * 9.5)) * 0.42 : Math.abs(Math.sin(elapsed * 3.5)) * 0.08;
      this.char.root.position.y = 0.58 + bounce;
      this.char.leftArm.rotation.z = excited ? -2.4 + Math.sin(elapsed * 12) * 0.4 : -0.2;
      this.char.rightArm.rotation.z = excited ? 2.4 - Math.sin(elapsed * 12) * 0.4 : 0.2;
    }
  };
  people.push(kidEntity);

  floatingLabels.push({ id: 'person-kid', title: '🧒 小朋友樂樂 (遊樂區)', isPerson: true, target: kidChar.root, yOffset: 1.75 });
  interactables.push({
    id: 'person-kid',
    category: '小小飛行迷旅客',
    name: '小朋友樂樂 (航空兒童遊樂區)',
    mesh: kidChar.hitBox,
    trackTarget: kidChar.root,
    camOffset: new THREE.Vector3(2.8, 2.0, 5.2),
    getDetails: () => ({
      dialogue: '「你看窗外那架 A350 大飛機跟直升機好酷喔！我最喜歡坐這個會飛高高的小飛機旋轉木馬了！」',
      metrics: [
        { k: '小小飛行護照', v: '已集滿 5 枚印章' },
        { k: '最愛遊樂設施', v: '螺旋槳飛機旋轉木馬' },
        { k: '同行家人', v: '爸媽於旁側賞機座休息' },
        { k: '快樂指數', v: '100% 滿分活力' }
      ],
      actionLabel: '陪樂樂啟動小飛機音樂盒'
    }),
    onInteract: (popBubble) => {
      kidEntity.jumpTimer = 5.0;
      worldApi.dynamicParts.kidsBoostTimer = 6.5;
      audio.playKidsMelody();
      popBubble('person-kid', '耶！音樂盒響起來了，我長大也要當機長開大飛機飛上天！');
      notifyTicker('1F 兒童遊樂區：小小飛行員旋轉木馬已啟動歡樂八音盒模式！');
    }
  });

  // 人物 8：RF 頂樓觀景台航迷攝影師阿凱
  const spotterChar = createCharacterMesh({
    shirtColor: 0x059669,
    pantsColor: 0x1e293b,
    hatColor: 0x334155,
    hasCamera: true
  });
  spotterChar.root.position.set(2.2, 14.42, -15.6);
  scene.add(spotterChar.root);

  const spotterEntity = {
    id: 'person-spotter',
    char: spotterChar,
    flashTimer: 0,
    update(dt) {
      this.char.rightArm.rotation.x = -1.48;
      this.char.leftArm.rotation.x = -1.42;
      this.char.leftArm.rotation.y = 0.35;
      const targetObj = vipHeli.state !== 'STANDBY' ? heliMesh.root : plane1Mesh.root;
      const dx = targetObj.position.x - this.char.root.position.x;
      const dz = targetObj.position.z - this.char.root.position.z;
      this.char.root.rotation.y = Math.atan2(dx, dz);

      if (this.flashTimer > 0) {
        this.flashTimer -= dt;
        const on = Math.floor(this.flashTimer * 22) % 2 === 0;
        if (this.char.cameraFlashMat) this.char.cameraFlashMat.color.setHex(on ? 0xffffff : 0x38bdf8);
      } else if (this.char.cameraFlashMat) {
        this.char.cameraFlashMat.color.setHex(0x1e293b);
      }
    }
  };
  people.push(spotterEntity);

  floatingLabels.push({ id: 'person-spotter', title: '📸 航迷阿凱 (頂樓觀景台)', isPerson: true, target: spotterChar.root, yOffset: 2.2 });
  interactables.push({
    id: 'person-spotter',
    category: '頂樓觀景台航迷',
    name: '航空攝影師阿凱 (手持 400mm 長焦大砲)',
    mesh: spotterChar.hitBox,
    trackTarget: spotterChar.root,
    camOffset: new THREE.Vector3(-3.5, 2.2, -5.8),
    getDetails: () => ({
      dialogue: '「頂樓觀景台完全沒有玻璃反光遮擋！用 400mm f/2.8 鏡頭拍飛機起降、VIP 直升機與消防水門超震撼！」',
      metrics: [
        { k: '機身與鏡頭', v: '全片幅 + 400mm GM' },
        { k: '快門設定', v: '1/1600s 追焦連拍' },
        { k: '自動追蹤目標', v: vipHeli.state !== 'STANDBY' ? '鎖定 VIP 直升機' : `鎖定 ${flightJX802.code}` },
        { k: '記憶卡已拍張數', v: `${worldApi.dynamicParts.photoCount} RAW 檔` }
      ],
      actionLabel: '按下高速三連拍快門！'
    }),
    onInteract: (popBubble) => {
      spotterEntity.flashTimer = 0.9;
      worldApi.dynamicParts.photoCount += 3;
      audio.playCameraShutter();
      popBubble('person-spotter', `咔嚓咔嚓咔嚓！成功捕捉超清晰航空特寫（第 ${worldApi.dynamicParts.photoCount} 張）！`);
      notifyTicker(`RF 頂樓觀景台：航迷阿凱已完成高速三連拍，累計捕捉 ${worldApi.dynamicParts.photoCount} 張精彩航空攝影！`);
    }
  });

  // 人物 9：2F 過境旅館轉機旅客艾蜜莉
  const hotelGuestChar = createCharacterMesh({
    shirtColor: 0x818cf8,
    pantsColor: 0x312e81,
    hairColor: 0xd97706,
    suitcaseColor: 0xf472b6
  });
  hotelGuestChar.root.position.set(22.5, 6.42, -41.5);
  scene.add(hotelGuestChar.root);

  const guestEntity = {
    id: 'person-hotelguest',
    char: hotelGuestChar,
    stretchTimer: 0,
    update(dt, elapsed) {
      if (this.stretchTimer > 0) {
        this.stretchTimer -= dt;
        this.char.leftArm.rotation.x = -2.6;
        this.char.rightArm.rotation.x = -2.6;
      } else {
        const w = Math.sin(elapsed * 0.7);
        this.char.root.position.x = 23.0 + w * 2.5;
        this.char.root.rotation.y = Math.cos(elapsed * 0.7) > 0 ? Math.PI / 2 : -Math.PI / 2;
        const swing = Math.sin(elapsed * 3.8) * 0.32;
        this.char.leftLeg.rotation.x = swing;
        this.char.rightLeg.rotation.x = -swing;
        this.char.leftArm.rotation.x = -swing * 0.6;
        this.char.rightArm.rotation.x = 0.2;
      }
    }
  };
  people.push(guestEntity);

  floatingLabels.push({ id: 'person-hotelguest', title: '🛌 轉機旅客艾蜜莉 (過境旅館)', isPerson: true, target: hotelGuestChar.root, yOffset: 2.15 });
  interactables.push({
    id: 'person-hotelguest',
    category: '長程轉機住客',
    name: '艾蜜莉 Emily (2F 星辰過境旅館住客)',
    mesh: hotelGuestChar.hitBox,
    trackTarget: hotelGuestChar.root,
    camOffset: new THREE.Vector3(-4.0, 2.4, 5.8),
    getDetails: () => ({
      dialogue: '「從倫敦飛過來轉機等 6 小時，還好航廈 2 樓就有靜音太空睡眠艙與熱水淋浴間，睡飽精神百倍！」',
      metrics: [
        { k: '入住艙位', v: '太空睡眠艙 POD-03' },
        { k: '銜接航班', v: 'SQ879 往新加坡' },
        { k: '光療鬧鐘同步', v: '19:40 柔光自動喚醒' },
        { k: '身心恢復度', v: '95% 深度放鬆' }
      ],
      actionLabel: '切換睡眠艙光療與舒眠音樂'
    }),
    onInteract: (popBubble) => {
      guestEntity.stretchTimer = 3.2;
      const isSleep = worldApi.toggleHotelSleepMode();
      audio.playHotelLullaby();
      popBubble(
        'person-hotelguest',
        isSleep ? '哇～星空藍光跟豎琴音樂好療癒，我要進太空艙小睡片刻囉！' : '早安！晨間暖光亮起，伸個懶腰準備精神奕奕去登機！'
      );
      notifyTicker(`2F 星辰過境旅館：已切換為【${isSleep ? '深層舒眠星空藍光' : '晨間活力柔暖日光'}】艙內光療模式。`);
    }
  });

  // -------------------------------------------------------------------------
  // 【全新互動組合 10】1F 海關領犬員與米格魯檢疫神犬「豆豆」(K9 Officer & Beagle)
  // -------------------------------------------------------------------------
  const k9TeamGroup = new THREE.Group();
  k9TeamGroup.position.set(23.5, 0.5, -26.5);
  const k9Handler = createCharacterMesh({
    shirtColor: 0x1e3a8a,
    pantsColor: 0x0f172a,
    hatColor: 0x1e3a8a,
    vestColor: 0xf59e0b
  });
  const beagleDog = createBeagleDogMesh();
  beagleDog.root.position.set(0.85, 0, 0.35);
  k9TeamGroup.add(k9Handler.root, beagleDog.root);
  scene.add(k9TeamGroup);

  const k9Entity = {
    id: 'person-k9',
    group: k9TeamGroup,
    handler: k9Handler,
    dog: beagleDog,
    happyTimer: 0,
    update(dt, elapsed) {
      const patrol = Math.sin(elapsed * 0.65);
      this.group.position.x = 23.5 + patrol * 3.8;
      this.group.rotation.y = Math.cos(elapsed * 0.65) > 0 ? Math.PI / 2 : -Math.PI / 2;

      const legSwing = Math.sin(elapsed * 5.0) * 0.35;
      this.handler.leftLeg.rotation.x = legSwing;
      this.handler.rightLeg.rotation.x = -legSwing;

      // 檢疫犬豆豆搖尾巴與小短腿快步動畫
      const wagSpd = this.happyTimer > 0 ? 22 : 11;
      if (this.happyTimer > 0) {
        this.happyTimer -= dt;
        this.dog.root.position.y = Math.abs(Math.sin(elapsed * 12)) * 0.32;
      } else {
        this.dog.root.position.y = 0;
      }
      this.dog.tailPivot.rotation.z = Math.sin(elapsed * wagSpd) * 0.55;
      this.dog.legs.forEach((l, idx) => {
        l.rotation.x = Math.sin(elapsed * 9 + idx * Math.PI * 0.5) * 0.4;
      });
    }
  };
  people.push(k9Entity);

  floatingLabels.push({ id: 'person-k9', title: '🐕 檢疫犬豆豆與領犬員', isPerson: true, target: k9TeamGroup, yOffset: 2.15 });
  interactables.push({
    id: 'person-k9',
    category: '防檢署護國神犬',
    name: '米格魯檢疫犬「豆豆」與海關領犬員',
    mesh: k9Handler.hitBox,
    trackTarget: k9TeamGroup,
    camOffset: new THREE.Vector3(0, 2.4, 5.2),
    getDetails: () => ({
      dialogue: '「汪汪！我是防檢署米格魯檢疫犬豆豆，正在入境行李轉盤旁嗅聞檢查，守護非洲豬瘟與外來病蟲害零入侵！」',
      metrics: [
        { k: '執勤犬種級別', v: '米格魯 · 績優檢疫犬' },
        { k: '嗅覺靈敏倍率', v: '人類 10,000 倍以上' },
        { k: '今日查獲違禁', v: '0 件異常 (全數合格)' },
        { k: '獎勵小肉乾', v: '隨時待命領取！' }
      ],
      actionLabel: '獎勵豆豆並聽牠汪汪回報！'
    }),
    onInteract: (popBubble) => {
      k9Entity.happyTimer = 4.2;
      audio.playK9Bark();
      popBubble('person-k9', '汪汪！謝謝獎勵！所有入境託運行李嗅聞檢查安全過關！🐾');
      notifyTicker('防檢署海關通報：米格魯檢疫犬「豆豆」完成 BR198 航班入境行李巡檢，安全無違禁品！');
    }
  });

  // 遠端貨機
  const cargoJet = createAirlinerMesh({
    stripeColor: '#2563eb',
    accentColor: '#38bdf8',
    tailColor: '#1d4ed8'
  });
  cargoJet.root.position.set(60, 0, 8);
  cargoJet.root.rotation.y = Math.PI / 2;
  cargoJet.root.scale.setScalar(0.85);
  scene.add(cargoJet.root);
  radarBlips.push({ type: 'aircraft', label: 'CI5108', obj: cargoJet.root });

  const flightsList = [
    flightJX802,
    flightBR198,
    { code: 'CI5108', city: '法蘭克福 FRA', time: '19:20', gate: 'C3', statusText: '貨艙裝卸中', statusType: 'taxi' },
    { code: 'CX473', city: '香港 HKG', time: '19:40', gate: 'A3', statusText: '準時 ON TIME', statusType: 'boarding' },
    { code: 'SQ879', city: '新加坡 SIN', time: '20:10', gate: 'A4', statusText: '過境旅館喚醒中', statusType: 'boarding' }
  ];

  // VIP 直升機動態升空環場巡航更新
  function updateHelicopter(dt) {
    const hRoot = heliMesh.root;
    const rotorSpd = vipHeli.state === 'STANDBY' ? 7.5 : 28.0;
    heliMesh.mainRotor.rotation.y += dt * rotorSpd;
    heliMesh.tailRotor.rotation.x += dt * rotorSpd * 1.4;

    if (vipHeli.state === 'STANDBY') {
      hRoot.position.set(-90, 0.08, 18);
      hRoot.rotation.set(0, 0, 0);
      vipHeli.altFt = 0;
      vipHeli.speedKts = 0;
      return;
    }

    vipHeli.timer += dt;
    const t = vipHeli.timer;
    if (vipHeli.state === 'TAKEOFF') {
      const p = Math.min(1, t / 4.2);
      const ease = p * p * (3 - 2 * p);
      hRoot.position.set(-90, 0.08 + ease * 27, 18);
      hRoot.rotation.set(0.08 * ease, 0.4 * ease, 0);
      vipHeli.altFt = hRoot.position.y * 12;
      vipHeli.speedKts = ease * 35;
      if (p >= 1) {
        vipHeli.state = 'TOUR';
        vipHeli.timer = 0;
      }
    } else if (vipHeli.state === 'TOUR') {
      // 繞行航廈頂樓觀景台前方與停機坪高空一圈 (14 秒)
      const p = Math.min(1, t / 14.0);
      const ang = Math.PI + p * Math.PI * 2;
      const rx = Math.cos(ang) * 90;
      const rz = 18 + Math.sin(ang) * 28;
      const dx = -Math.sin(ang) * 90;
      const dz = Math.cos(ang) * 28;
      hRoot.position.set(rx, 27.08 + Math.sin(p * Math.PI * 2) * 3.5, rz);
      hRoot.rotation.set(0.14, Math.atan2(dx, dz), -0.12);
      vipHeli.altFt = hRoot.position.y * 12;
      vipHeli.speedKts = 92;
      if (p >= 1) {
        vipHeli.state = 'LANDING';
        vipHeli.timer = 0;
      }
    } else if (vipHeli.state === 'LANDING') {
      const p = Math.min(1, t / 4.5);
      const ease = 1 - p * p * (3 - 2 * p);
      hRoot.position.set(-90, 0.08 + ease * 27, 18);
      hRoot.rotation.set(0.06 * ease, 0, 0);
      vipHeli.altFt = hRoot.position.y * 12;
      vipHeli.speedKts = ease * 20;
      if (p >= 1) {
        vipHeli.state = 'STANDBY';
        vipHeli.timer = 0;
        notifyTicker('🚁 VIP 專機回報：B-95999 已完成航廈空中巡禮，安全降落於西側 H1 停機坪！');
      }
    }
  }

  function updateJX802(dt) {
    flightJX802.phaseTimer += dt;
    const t = flightJX802.phaseTimer;
    const root = plane1Mesh.root;

    if (flightJX802.phase === 'PARKED') {
      root.position.set(-22, 0, 9.5);
      root.rotation.set(0, Math.PI / 2, 0);
      flightJX802.speedKts = 0;
      flightJX802.altitudeFt = 0;
      flightJX802.throttle = 0.08;
      plane1Mesh.gearGroup.visible = true;
      pushbackTug.position.set(-26.5, 0, -4.5);
      pushbackTug.rotation.y = 0;
      displays.vdgs.update(bridgeA1.extension > 0.9 ? 'DOCKED OK' : 'STAND BY', (1 - bridgeA1.extension) * 5.0);
    } else if (flightJX802.phase === 'PUSHBACK') {
      const p = Math.min(1, t / 7.0);
      const ease = p * p * (3 - 2 * p);
      root.position.z = 9.5 + ease * 23.5;
      root.position.x = -22 - Math.sin(ease * Math.PI * 0.5) * 8;
      root.rotation.y = Math.PI / 2 + ease * (Math.PI / 2);
      flightJX802.speedKts = 5;
      flightJX802.throttle = 0.16;

      pushbackTug.position.set(
        root.position.x + Math.cos(-root.rotation.y) * 12.8,
        0,
        root.position.z + Math.sin(-root.rotation.y) * 12.8
      );
      pushbackTug.rotation.y = root.rotation.y;
      displays.vdgs.update('PUSHBACK', ease * 23.5);

      if (p >= 1) {
        flightJX802.phase = 'TAXI_OUT';
        flightJX802.phaseTimer = 0;
        flightJX802.statusText = '滑往 05L 跑道';
        pushbackTug.position.set(-26.5, 0, -4.5);
      }
    } else if (flightJX802.phase === 'TAXI_OUT') {
      const p = Math.min(1, t / 9.5);
      flightJX802.speedKts = 22;
      flightJX802.throttle = 0.28;
      if (p < 0.72) {
        const sub = p / 0.72;
        root.position.set(-30 - sub * 128, 0, 33);
        root.rotation.set(0, Math.PI, 0);
      } else {
        const sub = (p - 0.72) / 0.28;
        root.position.set(-158, 0, 33 + sub * 29);
        root.rotation.set(0, Math.PI - sub * Math.PI, 0);
      }
      if (p >= 1) {
        flightJX802.phase = 'TAKEOFF';
        flightJX802.phaseTimer = 0;
        flightJX802.statusText = '05L 滾行起飛';
        flightJX802.statusType = 'takeoff';
        audio.playAtcRadio();
        notifyTicker('台北塔台 118.7：JX802 風向 050 度 12 節，05L 跑道核准起飛！');
      }
    } else if (flightJX802.phase === 'TAKEOFF') {
      const p = Math.min(1, t / 8.5);
      const accel = p * p;
      root.position.x = -158 + accel * 370;
      root.position.z = 62;
      flightJX802.throttle = 1.0;
      flightJX802.speedKts = 25 + p * 155;

      if (p > 0.46) {
        const climb = (p - 0.46) / 0.54;
        root.position.y = climb * climb * 44;
        root.rotation.set(0, 0, 0.22);
        flightJX802.altitudeFt = root.position.y * 28;
        if (climb > 0.35) plane1Mesh.gearGroup.visible = false;
      }
      if (p >= 1) {
        flightJX802.phase = 'CIRCUIT';
        flightJX802.phaseTimer = 0;
        flightJX802.statusText = '空中巡航返場';
      }
    } else if (flightJX802.phase === 'CIRCUIT') {
      const p = Math.min(1, t / 9.5);
      const theta = p * Math.PI;
      const nx = Math.cos(theta) * 216;
      const nz = 62 - Math.sin(theta) * 140;
      const dx = -Math.sin(theta) * 216;
      const dz = -Math.cos(theta) * 140;
      root.position.set(nx, 44 - p * 12, nz);
      const heading = Math.atan2(-dz, dx);
      root.rotation.set(-0.22 * Math.sin(theta), heading, 0.02);
      flightJX802.throttle = 0.65;
      flightJX802.speedKts = 195 - p * 45;
      flightJX802.altitudeFt = root.position.y * 28;

      if (p >= 1) {
        flightJX802.phase = 'APPROACH';
        flightJX802.phaseTimer = 0;
        flightJX802.statusText = '五邊進場降落';
        flightJX802.statusType = 'landing';
        plane1Mesh.gearGroup.visible = true;
      }
    } else if (flightJX802.phase === 'APPROACH') {
      const p = Math.min(1, t / 8.5);
      root.position.x = -230 + p * 288;
      root.position.z = 62;
      if (p < 0.42) {
        const air = 1 - p / 0.42;
        root.position.y = air * 32;
        root.rotation.set(0, 0, 0.09);
        flightJX802.speedKts = 145;
        flightJX802.throttle = 0.42;
      } else {
        const roll = (p - 0.42) / 0.58;
        root.position.y = 0;
        root.rotation.set(0, 0, (1 - roll) * 0.05);
        flightJX802.speedKts = 140 * (1 - roll * 0.82);
        flightJX802.throttle = roll < 0.5 ? 0.72 : 0.2;
      }
      flightJX802.altitudeFt = root.position.y * 28;

      if (p >= 1) {
        flightJX802.phase = 'TAXI_IN';
        flightJX802.phaseTimer = 0;
        flightJX802.statusText = '滑回 Gate A1';
        flightJX802.statusType = 'taxi';
      }
    } else if (flightJX802.phase === 'TAXI_IN') {
      const p = Math.min(1, t / 10.0);
      flightJX802.speedKts = 16 * (1 - p * 0.5);
      flightJX802.throttle = 0.2;
      if (p < 0.28) {
        const sub = p / 0.28;
        root.position.set(58, 0, 62 - sub * 29);
        root.rotation.set(0, sub * Math.PI, 0);
        displays.vdgs.update('APPROACH', 25.0);
      } else if (p < 0.68) {
        const sub = (p - 0.28) / 0.4;
        root.position.set(58 - sub * 80, 0, 33);
        root.rotation.set(0, Math.PI, 0);
        displays.vdgs.update('ALIGN T-LINE', 18.0 * (1 - sub * 0.3));
      } else {
        const sub = (p - 0.68) / 0.32;
        const dist = (1 - sub) * 23.5;
        root.position.set(-22, 0, 9.5 + dist);
        root.rotation.set(0, Math.PI - sub * (Math.PI / 2), 0);
        displays.vdgs.update(dist < 0.6 ? 'STOP!' : 'SLOW DOWN', dist);
      }

      if (p >= 1) {
        flightJX802.phase = 'PARKED';
        flightJX802.phaseTimer = 0;
        flightJX802.statusText = '登機作業中';
        flightJX802.statusType = 'boarding';
        bridgeA1.targetConnected = true;
        notifyTicker('機坪回報：JX802 已精準停妥於 Gate A1，空橋自動伸出對接！');
      }
    }

    const spinSpeed = 5 + flightJX802.throttle * 34;
    plane1Mesh.fanRotors.forEach(r => { r.rotation.x += dt * spinSpeed; });
  }

  function updateBR198(dt) {
    flightBR198.cycleTime = (flightBR198.cycleTime + dt) % 58;
    const ct = flightBR198.cycleTime;
    const root = plane2Mesh.root;
    let throttle = 0.15;

    if (ct < 12) {
      const p = ct / 12;
      plane2Mesh.gearGroup.visible = true;
      bridgeA2.targetConnected = false;
      root.position.x = -215 + p * 373;
      root.position.z = 62;
      if (p < 0.4) {
        root.position.y = (1 - p / 0.4) * 28;
        root.rotation.set(0, 0, 0.08);
        flightBR198.speedKts = 142;
      } else {
        root.position.y = 0;
        root.rotation.set(0, 0, 0);
        flightBR198.speedKts = 130 * (1 - (p - 0.4) / 0.6) + 18;
      }
      flightBR198.altitudeFt = root.position.y * 28;
      flightBR198.statusText = '進場降落中';
      flightBR198.statusType = 'landing';
      throttle = 0.5;
    } else if (ct < 24) {
      const p = (ct - 12) / 12;
      flightBR198.altitudeFt = 0;
      flightBR198.speedKts = 18;
      flightBR198.statusText = '滑入 Gate A2';
      flightBR198.statusType = 'taxi';
      if (p < 0.3) {
        const s = p / 0.3;
        root.position.set(158, 0, 62 - s * 29);
        root.rotation.set(0, s * Math.PI, 0);
      } else if (p < 0.72) {
        const s = (p - 0.3) / 0.42;
        root.position.set(158 - s * 134, 0, 33);
        root.rotation.set(0, Math.PI, 0);
      } else {
        const s = (p - 0.72) / 0.28;
        root.position.set(24, 0, 33 - s * 22.5);
        root.rotation.set(0, Math.PI - s * (Math.PI / 2), 0);
      }
    } else if (ct < 38) {
      bridgeA2.targetConnected = true;
      root.position.set(24, 0, 10.5);
      root.rotation.set(0, Math.PI / 2, 0);
      flightBR198.speedKts = 0;
      flightBR198.altitudeFt = 0;
      flightBR198.statusText = 'Gate A2 整備中';
      flightBR198.statusType = 'boarding';
      throttle = 0.08;
    } else if (ct < 47) {
      bridgeA2.targetConnected = false;
      const p = (ct - 38) / 9;
      flightBR198.statusText = '後推滑行離場';
      flightBR198.statusType = 'taxi';
      flightBR198.speedKts = 16;
      if (p < 0.35) {
        const s = p / 0.35;
        root.position.set(24, 0, 10.5 + s * 22.5);
        root.rotation.set(0, Math.PI / 2 + s * (Math.PI / 2), 0);
      } else {
        const s = (p - 0.35) / 0.65;
        root.position.set(24 - s * 182, 0, 33 + Math.max(0, (s - 0.7) / 0.3) * 29);
        root.rotation.set(0, Math.PI - Math.max(0, (s - 0.7) / 0.3) * Math.PI, 0);
      }
      throttle = 0.3;
    } else {
      const p = (ct - 47) / 11;
      root.position.x = -158 + p * p * 380;
      root.position.z = 62;
      root.position.y = p > 0.4 ? Math.pow((p - 0.4) / 0.6, 2) * 42 : 0;
      root.rotation.set(0, 0, p > 0.38 ? 0.21 : 0);
      if (p > 0.6) plane2Mesh.gearGroup.visible = false;
      flightBR198.speedKts = 30 + p * 155;
      flightBR198.altitudeFt = root.position.y * 28;
      flightBR198.statusText = '起飛離場爬升';
      flightBR198.statusType = 'takeoff';
      throttle = 0.95;
    }

    plane2Mesh.fanRotors.forEach(r => { r.rotation.x += dt * (5 + throttle * 30); });
  }

  return {
    flightsList,
    flightJX802,
    flightBR198,
    bridgeA1,
    bridgeA2,
    radarBlips,
    floatingLabels,
    triggerJX802Departure,
    triggerHeliFlight,
    toggleBridgeA1() {
      if (flightJX802.phase !== 'PARKED') {
        notifyTicker('空橋安全聯鎖：JX802 已離開停機坪，空橋保持安全收回位置。');
        return;
      }
      bridgeA1.targetConnected = !bridgeA1.targetConnected;
      audio.playGroundSignal('beep');
      notifyTicker(bridgeA1.targetConnected ? 'Gate A1 空橋正在伸出對接艙門…' : 'Gate A1 空橋正在撤離退回安全線…');
    },
    triggerFollowMe() {
      followMeBoostTimer = 8.0;
      audio.playGroundSignal('beep');
      notifyTicker('機坪管制：已派遣 Follow-Me 引導車 FLW-01 加速巡視滑行道！');
    },
    update(dt, elapsed, cameraPos) {
      bridgeA1.update(dt);
      bridgeA2.update(dt);

      updateJX802(dt);
      updateBR198(dt);
      updateHelicopter(dt);

      const strobeFlash = (elapsed * 4.2) % 1 < 0.09;
      const beaconFlash = Math.sin(elapsed * 6.5) > 0.55;
      [plane1Mesh, plane2Mesh, cargoJet].forEach(pm => {
        pm.strobeMat.color.setHex(strobeFlash ? 0xffffff : 0x334155);
        pm.topBeaconMat.color.setHex(beaconFlash ? 0xff2222 : 0x450a0a);
      });

      const distToCam = cameraPos.distanceTo(plane1Mesh.root.position);
      audio.updateJetEngine(flightJX802.throttle, distToCam);

      const jbLabel = document.getElementById('val-jetbridge');
      const jbBar = document.getElementById('bar-jetbridge');
      if (jbLabel && jbBar) {
        jbBar.style.width = `${Math.round(bridgeA1.extension * 100)}%`;
        jbLabel.textContent = bridgeA1.extension > 0.92
          ? '對接就緒 400Hz'
          : bridgeA1.extension < 0.08 ? '已撤離待命' : '液壓伸縮運作中';
      }

      if (flightJX802.phase === 'PARKED') {
        catBox.position.y = 2.25 + (Math.sin(elapsed * 1.1) * 0.5 + 0.5) * 1.75;
        cateringTruck.position.set(-17.8, 0, 12.0);
      } else {
        catBox.position.y = 2.15;
        cateringTruck.position.set(-9.5, 0, -9.0);
      }

      // 航廈 1F 無人愛心接駁車長廊往返巡航
      if (buggyBoostTimer > 0) buggyBoostTimer -= dt;
      const buggySpd = buggyBoostTimer > 0 ? 1.8 : 0.75;
      indoorBuggy.userData.t = (indoorBuggy.userData.t ?? 0) + dt * buggySpd * 0.35;
      const bt = indoorBuggy.userData.t;
      indoorBuggy.position.x = Math.sin(bt) * 32;
      indoorBuggy.rotation.y = Math.cos(bt) > 0 ? 0 : Math.PI;
      lidarDome.rotation.y += dt * 12;

      const bagAngle = elapsed * 0.34;
      baggageTrain.position.set(Math.cos(bagAngle) * 34, 0, 2.0 + Math.sin(bagAngle) * 9.5);
      baggageTrain.rotation.y = -bagAngle - Math.PI / 2;

      if (followMeBoostTimer > 0) followMeBoostTimer -= dt;
      const fmSpeed = followMeBoostTimer > 0 ? 22 : 9.5;
      followMeCar.userData.x = ((followMeCar.userData.x ?? -110) + dt * fmSpeed);
      if (followMeCar.userData.x > 135) followMeCar.userData.x = -135;
      followMeCar.position.set(followMeCar.userData.x, 0, 26.8);
      fmBeaconMat.color.setHex(Math.sin(elapsed * 16) > 0 ? 0xfacc15 : 0xd97706);

      scissorPlatform.position.y = 0.8 + (Math.sin(elapsed * 1.4) * 0.5 + 0.5) * 2.5;

      shuttleBus.position.x += dt * 11;
      if (shuttleBus.position.x > 110) shuttleBus.position.x = -110;
      airportTaxi.position.x -= dt * 15;
      if (airportTaxi.position.x < -110) airportTaxi.position.x = 110;

      people.forEach(p => p.update(dt, elapsed));
    }
  };
}
