import * as THREE from 'three';
import {
  createRunwayTexture,
  createTerminalFloorTexture,
  createWoodDeckTexture
} from './textures.js';

export function buildAirportWorld(scene, displays, interactables) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const dynamicParts = {
    towerRadarDish: null,
    towerBeaconMat: null,
    windsockPivot: null,
    rabbitLights: [],
    apronSpotlights: [],
    carouselBags: [],
    carouselSpeed: 1.0,
    xrayBag: null,
    securityGateLightMat: null,
    securityFlashTimer: 0,
    pavementMats: [],
    // 美食區、兒童遊樂區、觀景台、過境旅館、電梯、消防水門
    sushiPlates: [],
    steamPuffs: [],
    foodRobot: null,
    foodRobotBoost: 0,
    kidsCarouselHub: null,
    kidsPlanes: [],
    kidsBoostTimer: 0,
    springRockers: [],
    glassElevatorCar: null,
    escalatorStepsMat: null,
    deckBinoculars: [],
    photoCount: 42,
    hotelSleepMode: true,
    hotelPodDoors: [],
    hotelMoodLight: null,
    hotelGlowMats: [],
    fireTruckBeaconMat: null,
    waterSaluteParticles: null,
    waterSaluteVel: [],
    waterSaluteTimer: 0,
    // 第二波擴充：機場捷運電聯車、中央免稅水舞噴泉、自動通關 e-Gate、綠能風機與太陽能超充
    mrtTrainGroup: null,
    mrtDoorsLeft: [],
    mrtDoorsRight: [],
    mrtCycleTime: 8.5, // 預設進站中
    mrtPhaseText: '即將進站 ARRIVING',
    mrtDoorOpen: false,
    fountainGlobe: null,
    fountainJets: [],
    fountainLight: null,
    fountainShowTimer: 0,
    eGateWings: [],
    eGateBoostTimer: 0,
    windTurbineRotors: [],
    windBoostTimer: 0
  };

  // 共用材質庫
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x203528, roughness: 0.95 });
  const tarmacMat = new THREE.MeshStandardMaterial({ color: 0x2c343f, roughness: 0.78, metalness: 0.08 });
  const taxiwayMat = new THREE.MeshStandardMaterial({ color: 0x252c35, roughness: 0.75, metalness: 0.1 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.72 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.65 });
  const whiteConcreteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65, metalness: 0.1 });
  const warmWoodMat = new THREE.MeshStandardMaterial({ color: 0x925c38, roughness: 0.65, metalness: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.85 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.15,
    depthWrite: false
  });
  const towerGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.42,
    roughness: 0.1,
    metalness: 0.2,
    depthWrite: false
  });

  dynamicParts.pavementMats.push(tarmacMat, taxiwayMat);

  // =========================================================================
  // 1. 廣域地面、停機坪、滑行道與 05L/23R 主起降跑道
  // =========================================================================
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(680, 520), grassMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  ground.receiveShadow = true;
  worldGroup.add(ground);

  const apron = new THREE.Mesh(new THREE.PlaneGeometry(230, 62), tarmacMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(0, 0.01, 10);
  apron.receiveShadow = true;
  worldGroup.add(apron);

  const yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const redSafetyMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

  [-22, 24].forEach(gx => {
    const leadLine = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 34), yellowLineMat);
    leadLine.rotation.x = -Math.PI / 2;
    leadLine.position.set(gx, 0.03, 13);
    worldGroup.add(leadLine);

    const stopBar = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.45), yellowLineMat);
    stopBar.rotation.x = -Math.PI / 2;
    stopBar.position.set(gx, 0.03, -2.5);
    worldGroup.add(stopBar);

    const safetyBox = new THREE.Mesh(new THREE.RingGeometry(15, 15.35, 4), redSafetyMat);
    safetyBox.rotation.x = -Math.PI / 2;
    safetyBox.rotation.z = Math.PI / 4;
    safetyBox.position.set(gx, 0.025, 9.5);
    worldGroup.add(safetyBox);
  });

  const parallelTaxiway = new THREE.Mesh(new THREE.PlaneGeometry(360, 14), taxiwayMat);
  parallelTaxiway.rotation.x = -Math.PI / 2;
  parallelTaxiway.position.set(0, 0.015, 33);
  parallelTaxiway.receiveShadow = true;
  worldGroup.add(parallelTaxiway);

  const taxiCenterLine = new THREE.Mesh(new THREE.PlaneGeometry(350, 0.38), yellowLineMat);
  taxiCenterLine.rotation.x = -Math.PI / 2;
  taxiCenterLine.position.set(0, 0.03, 33);
  worldGroup.add(taxiCenterLine);

  [-158, -60, 58, 158].forEach(cx => {
    const connector = new THREE.Mesh(new THREE.PlaneGeometry(14, 30), taxiwayMat);
    connector.rotation.x = -Math.PI / 2;
    connector.position.set(cx, 0.016, 47.5);
    connector.receiveShadow = true;
    worldGroup.add(connector);

    const connLine = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 29), yellowLineMat);
    connLine.rotation.x = -Math.PI / 2;
    connLine.position.set(cx, 0.032, 47.5);
    worldGroup.add(connLine);
  });

  const runwayTex = createRunwayTexture();
  const runwayMat = new THREE.MeshStandardMaterial({
    map: runwayTex,
    roughness: 0.72,
    metalness: 0.12
  });
  dynamicParts.pavementMats.push(runwayMat);

  const runway = new THREE.Mesh(new THREE.PlaneGeometry(390, 30), runwayMat);
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(0, 0.02, 62);
  runway.receiveShadow = true;
  worldGroup.add(runway);

  // =========================================================================
  // 2. 跑道與滑行道助航燈光系統 + ILS 盲降航向台天線陣列與氣象雷達球
  // =========================================================================
  const edgeLightGeo = new THREE.SphereGeometry(0.28, 8, 8);
  const whiteLightMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  const blueTaxiLightMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
  const greenThreshMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const redEndMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

  for (let x = -190; x <= 190; x += 15) {
    [-15.4, 15.4].forEach(dz => {
      const m = new THREE.Mesh(edgeLightGeo, whiteLightMat);
      m.position.set(x, 0.28, 62 + dz);
      worldGroup.add(m);
    });
  }
  for (let z = 48; z <= 76; z += 3.5) {
    const gL = new THREE.Mesh(edgeLightGeo, greenThreshMat);
    gL.position.set(-194, 0.28, z);
    const rR = new THREE.Mesh(edgeLightGeo, redEndMat);
    rR.position.set(194, 0.28, z);
    worldGroup.add(gL, rR);
  }
  for (let x = -170; x <= 170; x += 20) {
    const b1 = new THREE.Mesh(edgeLightGeo, blueTaxiLightMat);
    b1.position.set(x, 0.24, 25.5);
    const b2 = new THREE.Mesh(edgeLightGeo, blueTaxiLightMat);
    b2.position.set(x, 0.24, 40.5);
    worldGroup.add(b1, b2);
  }

  for (let i = 0; i < 8; i++) {
    const x = -256 + i * 8;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.2, 6), darkMetalMat);
    post.position.set(x, 0.6, 62);
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 4.5), darkMetalMat);
    crossBar.position.set(x, 1.2, 62);
    const flashMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), flashMat);
    bulb.position.set(x, 1.38, 62);
    worldGroup.add(post, crossBar, bulb);
    dynamicParts.rabbitLights.push(flashMat);
  }

  // 跑道東端 ILS CAT-III 儀器降落系統航向台紅白偶極天線陣列 (ILS Localizer Array)
  const ilsGroup = new THREE.Group();
  ilsGroup.position.set(206, 0, 62);
  const ilsShelter = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 2.4, 4.2),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
  );
  ilsShelter.position.set(5, 1.2, -12);
  ilsGroup.add(ilsShelter);
  for (let z = -12; z <= 12; z += 2.4) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 6), redEndMat);
    mast.position.set(0, 1.1, z);
    const ant = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.9), whiteConcreteMat);
    ant.position.set(-0.4, 2.15, z);
    ilsGroup.add(mast, ant);
  }
  worldGroup.add(ilsGroup);

  // 都卜勒雙偏振氣象雷達球 (Doppler Weather Radar Radome)
  const radomeGroup = new THREE.Group();
  radomeGroup.position.set(-108, 0, -28);
  const radTower = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.6, 12, 8), whiteConcreteMat);
  radTower.position.y = 6;
  const radSphere = new THREE.Mesh(new THREE.SphereGeometry(4.4, 20, 16), whiteConcreteMat);
  radSphere.position.y = 15.2;
  radSphere.castShadow = true;
  radomeGroup.add(radTower, radSphere);
  worldGroup.add(radomeGroup);

  const papiGroup = new THREE.Group();
  papiGroup.position.set(-142, 0, 44.5);
  for (let i = 0; i < 4; i++) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.9), darkMetalMat);
    box.position.set(0, 0.4, -i * 1.6);
    const lensMat = new THREE.MeshBasicMaterial({ color: i < 2 ? 0xffffff : 0xff2a2a });
    const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.35), lensMat);
    lens.rotation.y = -Math.PI / 2;
    lens.position.set(-0.56, 0.42, -i * 1.6);
    papiGroup.add(box, lens);
  }
  worldGroup.add(papiGroup);

  const wsPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 6.5, 8), steelMat);
  wsPole.position.set(-112, 3.25, 44);
  worldGroup.add(wsPole);

  const windsockPivot = new THREE.Group();
  windsockPivot.position.set(-112, 6.3, 44);
  [0xf97316, 0xf8fafc, 0xf97316, 0xf8fafc, 0xf97316].forEach((col, idx) => {
    const r1 = 0.45 - idx * 0.06;
    const r2 = 0.45 - (idx + 1) * 0.06;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(r2, r1, 0.55, 12, 1, true),
      new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: 0.6 })
    );
    seg.rotation.z = Math.PI / 2;
    seg.position.x = 0.35 + idx * 0.52;
    windsockPivot.add(seg);
  });
  worldGroup.add(windsockPivot);
  dynamicParts.windsockPivot = windsockPivot;

  // =========================================================================
  // 2B.【全新區域 5】西側 VIP 綠光 H 字直升機停機坪 (VIP Helipad)
  // 世界座標 (-90, 0.03, 18)
  // =========================================================================
  const helipadGroup = new THREE.Group();
  helipadGroup.position.set(-90, 0.03, 18);
  const padCircle = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.8, 0.14, 32), darkMetalMat);
  const padRing = new THREE.Mesh(
    new THREE.RingGeometry(7.6, 8.3, 32),
    new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide })
  );
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.y = 0.09;
  // 巨型白色 H 字標記
  const hMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const hLeft = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 6.8), hMat);
  hLeft.position.set(-2.3, 0.09, 0);
  const hRight = hLeft.clone();
  hRight.position.x = 2.3;
  const hMid = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.05, 1.1), hMat);
  hMid.position.set(0, 0.09, 0);
  helipadGroup.add(padCircle, padRing, hLeft, hRight, hMid);

  // 12 顆綠色嵌入式停機坪助航燈
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const hBulb = new THREE.Mesh(edgeLightGeo, greenThreshMat);
    hBulb.position.set(Math.cos(a) * 9.0, 0.18, Math.sin(a) * 9.0);
    helipadGroup.add(hBulb);
  }
  worldGroup.add(helipadGroup);

  // =========================================================================
  // 3. 主航廈大樓（1F 出入境/遊樂區/免稅水舞/e-Gate + 2F 美食/旅館 + RF 觀景台）
  // =========================================================================
  const terminalGroup = new THREE.Group();
  terminalGroup.position.set(0, 0, -34);
  worldGroup.add(terminalGroup);

  const floorTex = createTerminalFloorTexture();
  const termFloor = new THREE.Mesh(
    new THREE.BoxGeometry(120, 0.5, 38),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.32, metalness: 0.15 })
  );
  termFloor.position.set(0, 0.25, 0);
  termFloor.receiveShadow = true;
  terminalGroup.add(termFloor);

  const mezzWest = new THREE.Mesh(new THREE.BoxGeometry(46, 0.45, 16), whiteConcreteMat);
  mezzWest.position.set(-33, 6.2, -10);
  mezzWest.receiveShadow = true;
  const mezzEast = new THREE.Mesh(new THREE.BoxGeometry(46, 0.45, 16), whiteConcreteMat);
  mezzEast.position.set(33, 6.2, -10);
  mezzEast.receiveShadow = true;
  const mezzBridge = new THREE.Mesh(new THREE.BoxGeometry(22, 0.42, 6), whiteConcreteMat);
  mezzBridge.position.set(0, 6.2, -14);
  terminalGroup.add(mezzWest, mezzEast, mezzBridge);

  const railWest = new THREE.Mesh(new THREE.BoxGeometry(45, 1.1, 0.12), glassMat);
  railWest.position.set(-33, 6.95, -2.1);
  const railEast = new THREE.Mesh(new THREE.BoxGeometry(45, 1.1, 0.12), glassMat);
  railEast.position.set(33, 6.95, -2.1);
  terminalGroup.add(railWest, railEast);

  const escalatorGlowMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  dynamicParts.escalatorStepsMat = escalatorGlowMat;
  [-11, 11].forEach(ex => {
    const escRamp = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.5, 9.2), steelMat);
    escRamp.position.set(ex, 3.35, 1.2);
    escRamp.rotation.x = -0.68;
    const escRail = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.18, 9.2), escalatorGlowMat);
    escRail.position.set(ex, 3.85, 1.2);
    escRail.rotation.x = -0.68;
    terminalGroup.add(escRamp, escRail);
  });

  for (let x = -54; x <= 54; x += 13.5) {
    [-17.2, 17.2].forEach(z => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 13.2, 12), steelMat);
      col.position.set(x, 6.6, z);
      col.castShadow = true;
      terminalGroup.add(col);
    });
  }

  const roofGroup = new THREE.Group();
  for (let i = -58; i <= 58; i += 4) {
    const archHeight = 13.0 + Math.cos((i / 58) * Math.PI) * 1.6;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.52, 42), whiteConcreteMat);
    rib.position.set(i, archHeight, 0);
    rib.castShadow = true;
    rib.receiveShadow = true;
    roofGroup.add(rib);

    if (Math.abs(i) % 12 === 0 && Math.abs(i) > 20) {
      const skylight = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.58, 26),
        new THREE.MeshBasicMaterial({ color: 0xbae6fd })
      );
      skylight.position.set(i, archHeight + 0.05, 0);
      roofGroup.add(skylight);
    }
  }
  const fasciaTrim = new THREE.Mesh(
    new THREE.BoxGeometry(122, 0.65, 0.8),
    new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: 0.3, metalness: 0.5 })
  );
  fasciaTrim.position.set(0, 13.4, 21.0);
  roofGroup.add(fasciaTrim);
  terminalGroup.add(roofGroup);

  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(120, 13.0), glassMat);
  frontGlass.position.set(0, 6.6, 18.6);
  const backGlass = new THREE.Mesh(new THREE.PlaneGeometry(120, 13.0), glassMat);
  backGlass.rotation.y = Math.PI;
  backGlass.position.set(0, 6.6, -18.6);
  terminalGroup.add(frontGlass, backGlass);

  [-40, -14, 14, 40].forEach(x => {
    const pLight = new THREE.PointLight(0xfff7ed, 22, 40, 1.4);
    pLight.position.set(x, 11.2, 0);
    terminalGroup.add(pLight);
  });

  // 透明全景玻璃升降電梯
  const elevShaft = new THREE.Mesh(new THREE.BoxGeometry(3.1, 15.6, 3.1), glassMat);
  elevShaft.position.set(0, 7.8, 13.6);
  const elevFrame = new THREE.Mesh(new THREE.BoxGeometry(3.25, 15.8, 0.2), steelMat);
  elevFrame.position.set(0, 7.9, 12.05);
  const elevatorCar = new THREE.Group();
  const carFloor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 2.6), darkMetalMat);
  const carRoof = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.22, 2.6),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  carRoof.position.y = 2.4;
  const carGlass = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.2, 2.5), towerGlassMat);
  carGlass.position.y = 1.2;
  elevatorCar.add(carFloor, carRoof, carGlass);
  elevatorCar.position.set(0, 1.0, 13.6);
  dynamicParts.glassElevatorCar = elevatorCar;
  terminalGroup.add(elevShaft, elevFrame, elevatorCar);

  // 3A. 大廳懸吊巨型 3D 航班顯示板 (FIDS) + 報到櫃檯 + 安檢門 + 行李轉盤
  const fidsGroup = new THREE.Group();
  fidsGroup.position.set(0, 9.5, -1.5);
  const fidsFrame = new THREE.Mesh(new THREE.BoxGeometry(15.6, 7.6, 0.7), darkMetalMat);
  const fidsScreenMat = new THREE.MeshBasicMaterial({ map: displays.fids.texture });
  const fidsFront = new THREE.Mesh(new THREE.PlaneGeometry(15.0, 7.0), fidsScreenMat);
  fidsFront.position.z = 0.37;
  const fidsBack = new THREE.Mesh(new THREE.PlaneGeometry(15.0, 7.0), fidsScreenMat);
  fidsBack.rotation.y = Math.PI;
  fidsBack.position.z = -0.37;
  fidsGroup.add(fidsFrame, fidsFront, fidsBack);
  terminalGroup.add(fidsGroup);

  interactables.push({
    id: 'facility-fids',
    category: '航電顯示器',
    name: '大廳巨型航班資訊顯示系統 (FIDS)',
    mesh: fidsFrame,
    focusPos: new THREE.Vector3(0, 8.8, -35.5),
    camOffset: new THREE.Vector3(0, 1.5, 16),
    getDetails: () => ({
      dialogue: '「即時串聯塔台飛航計畫與登機門狀態，跑馬燈同步導引 2F 美食區、過境旅館與頂樓觀景台！」',
      metrics: [
        { k: '顯示解析度', v: 'LED P2.5 雙面陣列' },
        { k: '連線狀態', v: 'AODB 即時同步' },
        { k: '值勤跑道', v: 'RWY 05L / 23R' },
        { k: '準點率指標', v: '98.4% ON-TIME' }
      ],
      actionLabel: '播放登機廣播鐘聲'
    }),
    onInteract: null
  });

  const checkinGroup = new THREE.Group();
  checkinGroup.position.set(-22, 0.5, -4);
  const counterDesk = new THREE.Mesh(
    new THREE.BoxGeometry(14, 1.15, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
  );
  counterDesk.position.y = 0.58;
  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(14.2, 0.15, 2.4),
    new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: 0.3 })
  );
  counterTop.position.y = 1.2;
  checkinGroup.add(counterDesk, counterTop);

  const kioskScreenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (let i = -5; i <= 5; i += 3.3) {
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 0.08), kioskScreenMat);
    mon.position.set(i, 1.58, 0.35);
    const kioskBody = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.4, 0.5), whiteConcreteMat);
    kioskBody.position.set(i, 0.7, 4.2);
    const kioskLcd = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.55), kioskScreenMat);
    kioskLcd.rotation.x = -0.25;
    kioskLcd.position.set(i, 1.22, 4.48);
    checkinGroup.add(mon, kioskBody, kioskLcd);
  }
  terminalGroup.add(checkinGroup);

  const secGroup = new THREE.Group();
  secGroup.position.set(-2, 0.5, 5);
  terminalGroup.add(secGroup);

  const archLeft = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.5, 0.8), steelMat);
  archLeft.position.set(-0.85, 1.25, 0);
  const archRight = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.5, 0.8), steelMat);
  archRight.position.set(0.85, 1.25, 0);
  const archTop = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.32, 0.85), darkMetalMat);
  archTop.position.set(0, 2.55, 0);

  const secLightMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  dynamicParts.securityGateLightMat = secLightMat;
  const secLedBar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 0.9), secLightMat);
  secLedBar.position.set(0, 2.55, 0);
  secGroup.add(archLeft, archRight, archTop, secLedBar);

  const beltBed = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.75, 5.6), darkMetalMat);
  beltBed.position.set(2.4, 0.38, 0);
  const xrayTunnel = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.35, 2.1),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
  );
  xrayTunnel.position.set(2.4, 1.35, 0);

  const xrayMonFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 0.14), darkMetalMat);
  xrayMonFrame.position.set(2.4, 2.65, 0);
  const xrayScreenMat = new THREE.MeshBasicMaterial({ map: displays.xray.texture, side: THREE.DoubleSide });
  const xrayScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 1.0), xrayScreenMat);
  xrayScreen.position.set(2.4, 2.65, 0.08);
  const xrayScreenBack = xrayScreen.clone();
  xrayScreenBack.rotation.y = Math.PI;
  xrayScreenBack.position.z = -0.08;

  const xrayBag = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.36, 0.78),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
  );
  xrayBag.position.set(2.4, 0.95, -2.0);
  dynamicParts.xrayBag = xrayBag;
  secGroup.add(beltBed, xrayTunnel, xrayMonFrame, xrayScreen, xrayScreenBack, xrayBag);

  interactables.push({
    id: 'facility-security',
    category: '安檢運轉設備',
    name: '智慧雙能 X 光安檢儀與金屬探測門',
    mesh: xrayTunnel,
    focusPos: new THREE.Vector3(-0.2, 2.2, -29),
    camOffset: new THREE.Vector3(-4, 2.8, 8.5),
    getDetails: () => ({
      dialogue: '「雙能偽彩色 X 光即時透視手提行李內部筆電與液體容器，旅客穿過拱門時自動觸發感應音。」',
      metrics: [
        { k: 'X 光管電壓', v: '160 kV 正常' },
        { k: '輸送帶速度', v: '0.24 m/s 恆速' },
        { k: '探測靈敏度', v: 'LEVEL-3 國際標準' },
        { k: '危險品攔截', v: '0 件異常 (CLEAR)' }
      ],
      actionLabel: '手動執行安檢門測試音'
    }),
    onInteract: null
  });

  // =========================================================================
  // 3A-2.【全新互動設施】1F 智慧臉部辨識自動查驗通關閘門群 (Automated e-Gates)
  // 局部位置 X: +10, Y: 0.5, Z: 6.5 (世界 10, 0.5, -27.5)
  // =========================================================================
  const eGateGroup = new THREE.Group();
  eGateGroup.position.set(10, 0.5, 6.5);
  terminalGroup.add(eGateGroup);

  const eGateGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.55,
    roughness: 0.1
  });

  let eGateHitTarget = null;
  for (let g = 0; g < 4; g++) {
    const gx = g * 1.85;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.12, 1.75), steelMat);
    ped.position.set(gx, 0.56, 0);
    if (g === 1) eGateHitTarget = ped;

    // 臉部辨識鏡頭塔與狀態綠燈
    const camPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.65, 10), darkMetalMat);
    camPillar.position.set(gx, 1.42, -0.55);
    const scanScreen = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.08), kioskScreenMat);
    scanScreen.position.set(gx, 1.65, -0.52);
    eGateGroup.add(ped, camPillar, scanScreen);

    if (g < 3) {
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.9, 0.06), eGateGlassMat);
      wingL.position.set(gx + 0.52, 0.52, 0.3);
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.9, 0.06), eGateGlassMat);
      wingR.position.set(gx + 1.32, 0.52, 0.3);
      eGateGroup.add(wingL, wingR);
      dynamicParts.eGateWings.push({ wingL, wingR, baseXL: gx + 0.52, baseXR: gx + 1.32, idx: g });
    }
  }

  interactables.push({
    id: 'facility-egate',
    category: '智慧邊境查驗',
    name: 'e-Gate 第四代生物辨識自動查驗通關系統',
    mesh: eGateHitTarget,
    focusPos: new THREE.Vector3(12.5, 1.8, -27.5),
    camOffset: new THREE.Vector3(0, 2.6, 7.5),
    getDetails: () => ({
      dialogue: '「整合虹膜、臉部 3D 特徵與晶片護照感應，10 秒內即可完成無接觸秒速出入境查驗！」',
      metrics: [
        { k: '平均通關秒數', v: '8.4 秒 / 人' },
        { k: '生物辨識準確率', v: '99.98% 雙模態' },
        { k: '閘門狀態', v: dynamicParts.eGateBoostTimer > 0 ? '全通道迎賓敞開' : '自動感應運轉中' },
        { k: '移民署連線', v: '加密專線正常' }
      ],
      actionLabel: '體驗臉部辨識全閘門敞開'
    }),
    onInteract: null
  });

  // =========================================================================
  // 3A-3.【全新地標】1F 中央奢華免稅環形廣場與水舞光雕航線地球儀噴泉
  // 局部位置 X: +14.5, Y: 0.5, Z: -4.5 (世界 14.5, 0.5, -38.5)
  // =========================================================================
  const plazaGroup = new THREE.Group();
  plazaGroup.position.set(14.5, 0.5, -4.5);
  terminalGroup.add(plazaGroup);

  const poolRim = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.58, 28), whiteConcreteMat);
  poolRim.position.y = 0.29;
  const waterSurface = new THREE.Mesh(
    new THREE.CylinderGeometry(3.95, 3.95, 0.45, 28),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.1, metalness: 0.4 })
  );
  waterSurface.position.y = 0.34;
  plazaGroup.add(poolRim, waterSurface);

  // 中央金色自轉經緯地球儀航線雕塑
  const globePivot = new THREE.Group();
  globePivot.position.y = 2.25;
  const globeCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 18, 16),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.6 })
  );
  const goldRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.07, 10, 32), goldMat);
  goldRing1.rotation.x = 0.65;
  const goldRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.06, 10, 32), goldMat);
  goldRing2.rotation.y = 0.85;
  globePivot.add(globeCore, goldRing1, goldRing2);
  plazaGroup.add(globePivot);
  dynamicParts.fountainGlobe = globePivot;

  const fountainPed = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, 1.5, 14), goldMat);
  fountainPed.position.y = 0.85;
  plazaGroup.add(fountainPed);

  // 16 道環形動態水舞水柱
  const waterJetMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.82 });
  for (let j = 0; j < 16; j++) {
    const a = (j / 16) * Math.PI * 2;
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.4, 8), waterJetMat);
    jet.position.set(Math.cos(a) * 2.65, 1.1, Math.sin(a) * 2.65);
    plazaGroup.add(jet);
    dynamicParts.fountainJets.push({ mesh: jet, phase: j * 0.45 });
  }

  const fountainLight = new THREE.PointLight(0x38bdf8, 18, 16);
  fountainLight.position.set(0, 1.8, 0);
  plazaGroup.add(fountainLight);
  dynamicParts.fountainLight = fountainLight;

  // 旁側金色圓弧奢華免稅精品旗艦專櫃
  const luxuryCanopy = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 0.38, 20, 1, false, Math.PI * 0.8, Math.PI * 0.85), goldMat);
  luxuryCanopy.position.set(0, 3.3, -4.8);
  const luxuryCounter = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.05, 1.5), whiteConcreteMat);
  luxuryCounter.position.set(0, 0.52, -6.2);
  plazaGroup.add(luxuryCanopy, luxuryCounter);

  interactables.push({
    id: 'facility-fountain',
    category: '免稅精品地標',
    name: '1F 寰宇免稅精品廣場與黃金航線水舞噴泉',
    mesh: poolRim,
    focusPos: new THREE.Vector3(14.5, 2.4, -38.5),
    camOffset: new THREE.Vector3(0, 3.8, 11.0),
    getDetails: () => ({
      dialogue: '「以金色經緯航線地球儀為中心，16 道環形水柱隨音樂高低律動！點擊可觸發皇家迎賓高噴水舞光雕秀！」',
      metrics: [
        { k: '水舞噴泉模式', v: dynamicParts.fountainShowTimer > 0 ? '皇家高噴光雕秀' : '優雅恆流韻律' },
        { k: '免稅精品專櫃', v: '名錶 · 香氛 · 台灣茗茶' },
        { k: '水質循環過濾', v: 'RO 逆滲透活水' },
        { k: '免稅提貨服務', v: '登機門專人直送' }
      ],
      actionLabel: '啟動皇家高噴水舞光雕秀'
    }),
    onInteract: null
  });

  // 1F 東側旋轉行李轉盤
  const carouselGroup = new THREE.Group();
  carouselGroup.position.set(34, 0.5, 3.5);
  terminalGroup.add(carouselGroup);

  const trackShape = new THREE.Shape();
  trackShape.absellipse(0, 0, 8.8, 3.8, 0, Math.PI * 2, false, 0);
  const carouselBase = new THREE.Mesh(
    new THREE.ExtrudeGeometry(trackShape, { depth: 0.48, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08 }),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.6 })
  );
  carouselBase.rotation.x = Math.PI / 2;
  carouselBase.position.y = 0.56;
  carouselGroup.add(carouselBase);

  const islandPillar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.1, 1.2), darkMetalMat);
  islandPillar.position.y = 1.4;
  const bagSignGlow = new THREE.Mesh(
    new THREE.BoxGeometry(4.9, 0.65, 1.26),
    new THREE.MeshBasicMaterial({ color: 0xf5b700 })
  );
  bagSignGlow.position.y = 2.0;
  carouselGroup.add(islandPillar, bagSignGlow);

  const bagPalette = [0xef4444, 0x3b82f6, 0xeab308, 0x10b981, 0xa855f7, 0xf97316, 0xe2e8f0];
  for (let i = 0; i < 9; i++) {
    const suit = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.55, 0.6),
      new THREE.MeshStandardMaterial({ color: bagPalette[i % bagPalette.length], roughness: 0.32, metalness: 0.25 })
    );
    body.castShadow = true;
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.57, 0.62), darkMetalMat);
    suit.add(body, strap);
    carouselGroup.add(suit);
    dynamicParts.carouselBags.push({ mesh: suit, angle: (i / 9) * Math.PI * 2 });
  }

  interactables.push({
    id: 'facility-carousel',
    category: '航廈運轉機械',
    name: '3號國際入境旋轉行李轉盤',
    mesh: islandPillar,
    focusPos: new THREE.Vector3(34, 1.8, -30.5),
    camOffset: new THREE.Vector3(0, 4.8, 12),
    getDetails: () => ({
      dialogue: `「目前正輸送 BR198 東京羽田抵台班機託運行李，履帶運轉倍率：${dynamicParts.carouselSpeed.toFixed(1)}x。」`,
      metrics: [
        { k: '指派航班', v: 'BR198 東京 HND' },
        { k: '轉盤速率', v: `${(1.4 * dynamicParts.carouselSpeed).toFixed(1)} m/s` },
        { k: '檢疫犬巡檢', v: '米格魯豆豆執勤中' },
        { k: '驅動馬達', v: '變頻運轉正常' }
      ],
      actionLabel: '切換轉盤加速/標準模式'
    }),
    onInteract: () => {
      dynamicParts.carouselSpeed = dynamicParts.carouselSpeed > 1.2 ? 1.0 : 2.2;
      const labelEl = document.getElementById('val-baggage');
      if (labelEl) {
        labelEl.textContent = `${(1.4 * dynamicParts.carouselSpeed).toFixed(1)} m/s ${dynamicParts.carouselSpeed > 1.2 ? '高速分揀' : '運轉中'}`;
      }
    }
  });

  // Gate A1 候機室座椅排與 VDGS
  for (let row = 0; row < 2; row++) {
    for (let sx = -26; sx <= -11; sx += 5) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.45, 0.65), darkMetalMat);
      bench.position.set(sx, 0.72, 12.2 + row * 2.3);
      const back = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.55, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x0284c7 })
      );
      back.position.set(sx, 1.1, 11.95 + row * 2.3);
      terminalGroup.add(bench, back);
    }
  }

  const vdgsBox = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.3, 0.45), darkMetalMat);
  vdgsBox.position.set(-22, 8.6, 18.7);
  const vdgsScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.05, 3.05),
    new THREE.MeshBasicMaterial({ map: displays.vdgs.texture })
  );
  vdgsScreen.position.set(-22, 8.6, 18.95);
  terminalGroup.add(vdgsBox, vdgsScreen);

  // 3B. 2F 寰宇美食廣場 (Food Court)
  const foodCourtGroup = new THREE.Group();
  foodCourtGroup.position.set(-33, 6.42, -10);
  terminalGroup.add(foodCourtGroup);

  const foodWarmLight = new THREE.PointLight(0xffedd5, 18, 26, 1.3);
  foodWarmLight.position.set(0, 4.2, 0);
  foodCourtGroup.add(foodWarmLight);

  const foodScreenFrame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 0.28), darkMetalMat);
  foodScreenFrame.position.set(0, 3.35, -6.2);
  const foodScreenFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.3, 2.55),
    new THREE.MeshBasicMaterial({ map: displays.foodCourt.texture })
  );
  foodScreenFace.position.set(0, 3.35, -6.04);
  foodCourtGroup.add(foodScreenFrame, foodScreenFace);

  const noodleStall = new THREE.Group();
  noodleStall.position.set(-13, 0, -4.2);
  const noodleCounter = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.15, 2.0),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 })
  );
  noodleCounter.position.y = 0.58;
  const noodleRoof = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.45, 2.5),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
  );
  noodleRoof.position.y = 2.85;
  for (let s = 0; s < 3; s++) {
    const steamer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.24, 14),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 })
    );
    steamer.position.set(-1.4, 1.3 + s * 0.25, 0.2);
    noodleStall.add(steamer);
  }
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
  for (let p = 0; p < 6; p++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), steamMat);
    puff.position.set(-1.4 + (Math.random() - 0.5) * 0.4, 2.0 + p * 0.3, 0.2);
    noodleStall.add(puff);
    dynamicParts.steamPuffs.push({ mesh: puff, offset: p / 6 });
  }
  noodleStall.add(noodleCounter, noodleRoof);
  foodCourtGroup.add(noodleStall);

  const sushiIsland = new THREE.Group();
  sushiIsland.position.set(0, 0, -2.6);
  const sushiBase = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.6, 1.05, 24), warmWoodMat);
  sushiBase.scale.set(1.25, 1, 0.65);
  sushiBase.position.y = 0.52;
  const beltRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.28, 8, 32),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 })
  );
  beltRing.rotation.x = Math.PI / 2;
  beltRing.scale.set(1.25, 0.65, 1);
  beltRing.position.y = 1.08;
  sushiIsland.add(sushiBase, beltRing);

  const toppingColors = [0xf97316, 0xef4444, 0xfacc15, 0xf472b6, 0xfb923c];
  for (let sp = 0; sp < 10; sp++) {
    const plateGroup = new THREE.Group();
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.22, 0.06, 12),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc })
    );
    const nigiri = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.12, 0.14),
      new THREE.MeshStandardMaterial({ color: toppingColors[sp % toppingColors.length] })
    );
    nigiri.position.y = 0.08;
    plateGroup.add(plate, nigiri);
    sushiIsland.add(plateGroup);
    dynamicParts.sushiPlates.push({ mesh: plateGroup, angle: (sp / 10) * Math.PI * 2 });
  }
  foodCourtGroup.add(sushiIsland);

  const pizzaStall = new THREE.Group();
  pizzaStall.position.set(13, 0, -4.2);
  const cafeBar = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.15, 2.0), warmWoodMat);
  cafeBar.position.y = 0.58;
  const brickOven = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 })
  );
  brickOven.position.set(1.2, 1.12, -0.1);
  const ovenFire = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xff6b00 })
  );
  ovenFire.position.set(1.2, 1.35, 0.85);
  const espressoMac = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.65), steelMat);
  espressoMac.position.set(-1.6, 1.48, 0.1);
  pizzaStall.add(cafeBar, brickOven, ovenFire, espressoMac);
  foodCourtGroup.add(pizzaStall);

  for (let tx = -15; tx <= 15; tx += 6) {
    const tblGroup = new THREE.Group();
    tblGroup.position.set(tx, 0, 4.4);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.35, 0.85, 10), steelMat);
    ped.position.y = 0.42;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.08, 18), whiteConcreteMat);
    top.position.y = 0.86;
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.08, 0.24, 8),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    cup.position.set(0.32, 1.02, 0.15);
    tblGroup.add(ped, top, cup);

    [0, 2.1, 4.2].forEach((ang, ci) => {
      const seat = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.3, 0.48, 12),
        new THREE.MeshStandardMaterial({ color: ci === 0 ? 0xf59e0b : 0x0ea5e9 })
      );
      seat.position.set(Math.cos(ang) * 1.55, 0.24, Math.sin(ang) * 1.55);
      tblGroup.add(seat);
    });
    foodCourtGroup.add(tblGroup);
  }

  const foodRobot = new THREE.Group();
  const botBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 1.18, 16), whiteConcreteMat);
  botBase.position.y = 0.62;
  const botFace = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.36, 0.52),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee })
  );
  botFace.position.set(0, 1.32, 0);
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 14), darkMetalMat);
  tray.position.set(0, 0.96, 0.28);
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.16, 0.18, 12),
    new THREE.MeshStandardMaterial({ color: 0xef4444 })
  );
  bowl.position.set(0, 1.07, 0.28);
  foodRobot.add(botBase, botFace, tray, bowl);
  foodRobot.position.set(-8, 0, 1.6);
  foodCourtGroup.add(foodRobot);
  dynamicParts.foodRobot = foodRobot;

  interactables.push({
    id: 'facility-foodcourt',
    category: '航廈餐飲體驗',
    name: '2F 寰宇美食廣場與智慧送餐機器人',
    mesh: foodScreenFrame,
    focusPos: new THREE.Vector3(-33, 8.0, -44),
    camOffset: new THREE.Vector3(6, 4.5, 18.5),
    getDetails: () => ({
      dialogue: '「匯聚台灣紅燒牛肉麵、極上迴轉壽司與義式窯烤披薩！貓耳送餐機器人正自動穿梭桌邊送餐。」',
      metrics: [
        { k: '當前取餐叫號', v: `#A${displays.foodCourt.orderNum}` },
        { k: '迴轉壽司鮮度', v: 'RFID 控溫 4°C' },
        { k: '送餐機器人狀態', v: dynamicParts.foodRobotBoost > 0 ? '高速直送中 96%' : '巡航派送 電量 96%' },
        { k: '座位使用率', v: '78% 熱鬧舒適' }
      ],
      actionLabel: '線上點餐跳號並呼叫機器人'
    }),
    onInteract: null
  });

  // 3C. 1F 航空主題兒童遊樂區 (Kids Aviation Play Zone)
  const kidsZoneGroup = new THREE.Group();
  kidsZoneGroup.position.set(-43, 0.52, 9.5);
  terminalGroup.add(kidsZoneGroup);

  const matColors = [0xfef08a, 0xbae6fd, 0xfbcfe8, 0xbbf7d0];
  [[-4.2, -2.5], [4.2, -2.5], [-4.2, 2.5], [4.2, 2.5]].forEach(([mx, mz], idx) => {
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 0.08, 4.8),
      new THREE.MeshStandardMaterial({ color: matColors[idx], roughness: 0.85 })
    );
    pad.position.set(mx, 0.04, mz);
    pad.receiveShadow = true;
    kidsZoneGroup.add(pad);
  });

  const fenceColors = [0xef4444, 0xf59e0b, 0x10b981, 0x3b82f6];
  for (let fx = -8; fx <= 8; fx += 2) {
    [-5.0, 5.0].forEach((fz, side) => {
      if (side === 1 && Math.abs(fx) < 2.2) return;
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 0.72, 0.18),
        new THREE.MeshStandardMaterial({ color: fenceColors[Math.abs(fx) % fenceColors.length], roughness: 0.4 })
      );
      post.position.set(fx, 0.4, fz);
      kidsZoneGroup.add(post);
    });
  }

  const planeCarousel = new THREE.Group();
  planeCarousel.position.set(-3.6, 0.08, 0);
  const carouselPlat = new THREE.Mesh(
    new THREE.CylinderGeometry(3.1, 3.3, 0.25, 24),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
  );
  carouselPlat.position.y = 0.12;
  const centerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 3.4, 14), whiteConcreteMat);
  centerPole.position.y = 1.8;
  const canopyCone = new THREE.Mesh(
    new THREE.ConeGeometry(3.4, 1.2, 16),
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.45 })
  );
  canopyCone.position.y = 3.85;
  planeCarousel.add(carouselPlat, centerPole, canopyCone);

  const rotatingHub = new THREE.Group();
  rotatingHub.position.y = 1.65;
  const miniColors = [0xef4444, 0x0ea5e9, 0x10b981, 0xa855f7];
  for (let k = 0; k < 4; k++) {
    const ang = (k / 4) * Math.PI * 2;
    const armGroup = new THREE.Group();
    armGroup.rotation.y = ang;

    const supportBar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), steelMat);
    supportBar.rotation.z = Math.PI / 2;
    supportBar.position.x = 1.1;

    const miniPlane = new THREE.Group();
    miniPlane.position.set(2.15, 0, 0);
    const mpBody = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.28, 0.72, 8, 12),
      new THREE.MeshStandardMaterial({ color: miniColors[k], roughness: 0.3 })
    );
    mpBody.rotation.x = Math.PI / 2;
    const mpWing = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.07, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xfef08a })
    );
    const prop = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.04), darkMetalMat);
    prop.position.z = 0.68;
    miniPlane.add(mpBody, mpWing, prop);

    armGroup.add(supportBar, miniPlane);
    rotatingHub.add(armGroup);
    dynamicParts.kidsPlanes.push({ plane: miniPlane, prop, phase: k * 1.57 });
  }
  planeCarousel.add(rotatingHub);
  kidsZoneGroup.add(planeCarousel);
  dynamicParts.kidsCarouselHub = rotatingHub;

  const slideTower = new THREE.Group();
  slideTower.position.set(3.8, 0.08, -0.8);
  const miniTowerShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.25, 2.2, 12),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 })
  );
  miniTowerShaft.position.y = 1.1;
  const miniTowerRoof = new THREE.Mesh(
    new THREE.ConeGeometry(1.45, 0.95, 12),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
  );
  miniTowerRoof.position.y = 2.68;
  const slideChute = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.14, 2.9),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.22 })
  );
  slideChute.position.set(0, 0.92, 1.85);
  slideChute.rotation.x = 0.56;
  slideTower.add(miniTowerShaft, miniTowerRoof, slideChute);

  const pitRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.65, 0.24, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 })
  );
  pitRim.rotation.x = Math.PI / 2;
  pitRim.position.set(0, 0.24, 3.2);
  slideTower.add(pitRim);

  const ballGeo = new THREE.SphereGeometry(0.16, 8, 8);
  for (let b = 0; b < 30; b++) {
    const r = Math.random() * 1.3;
    const th = Math.random() * Math.PI * 2;
    const ball = new THREE.Mesh(
      ballGeo,
      new THREE.MeshStandardMaterial({ color: miniColors[b % miniColors.length], roughness: 0.3 })
    );
    ball.position.set(Math.cos(th) * r, 0.18 + (b % 2) * 0.12, 3.2 + Math.sin(th) * r);
    slideTower.add(ball);
  }
  kidsZoneGroup.add(slideTower);

  [-0.2, 1.4].forEach((rx, idx) => {
    const rocker = new THREE.Group();
    rocker.position.set(rx, 0.45, 3.2);
    const spring = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.4, 8), darkMetalMat);
    spring.position.y = -0.2;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.36, 0.95),
      new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xef4444 : 0x3b82f6 })
    );
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.3), yellowLineMat);
    rocker.add(spring, body, wing);
    kidsZoneGroup.add(rocker);
    dynamicParts.springRockers.push({ mesh: rocker, offset: idx * 2.1 });
  });

  interactables.push({
    id: 'facility-kidszone',
    category: '親子互動空間',
    name: '1F 小小飛行員兒童遊樂區與飛機旋轉木馬',
    mesh: canopyCone,
    focusPos: new THREE.Vector3(-43, 2.2, -24.5),
    camOffset: new THREE.Vector3(6.5, 4.2, 11.5),
    getDetails: () => ({
      dialogue: '「專為親子旅客打造的航空主題樂園！設有旋轉小飛機木馬、小塔台溜滑梯球池與落地窗賞機視野。」',
      metrics: [
        { k: '安全地墊等級', v: 'EVA 無毒防撞認證' },
        { k: '旋轉飛機狀態', v: dynamicParts.kidsBoostTimer > 0 ? '歡樂音樂加速中' : '溫和恆速旋轉' },
        { k: '球池清潔消毒', v: 'UV 紫外線每日殺菌' },
        { k: '適用年齡層', v: '2 - 10 歲兒童免費' }
      ],
      actionLabel: '啟動八音盒旋律與歡樂旋轉'
    }),
    onInteract: null
  });

  // 3D. RF 頂樓戶外賞機觀景台 (SkyDeck Observation Terrace)
  const skyDeckGroup = new THREE.Group();
  skyDeckGroup.position.set(0, 14.2, 13.5);
  terminalGroup.add(skyDeckGroup);

  const woodDeckTex = createWoodDeckTexture();
  const deckFloor = new THREE.Mesh(
    new THREE.BoxGeometry(44, 0.42, 12.5),
    new THREE.MeshStandardMaterial({ map: woodDeckTex, roughness: 0.65 })
  );
  deckFloor.receiveShadow = true;
  skyDeckGroup.add(deckFloor);

  const deckFrontGlass = new THREE.Mesh(new THREE.BoxGeometry(43.6, 1.35, 0.14), towerGlassMat);
  deckFrontGlass.position.set(0, 0.88, 6.1);
  const deckTopHandrail = new THREE.Mesh(new THREE.BoxGeometry(43.8, 0.1, 0.22), steelMat);
  deckTopHandrail.position.set(0, 1.58, 6.1);
  skyDeckGroup.add(deckFrontGlass, deckTopHandrail);

  [-13.5, 0, 13.5].forEach(sx => {
    const mastL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 3.6, 8), steelMat);
    mastL.position.set(sx - 3.6, 1.8, -3.2);
    const mastR = mastL.clone();
    mastR.position.set(sx + 3.6, 1.8, -3.2);
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 0.14, 5.8),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
    );
    canopy.position.set(sx, 3.55, -1.6);
    canopy.rotation.x = 0.12;
    canopy.castShadow = true;
    skyDeckGroup.add(mastL, mastR, canopy);

    if (sx !== 0) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.48, 0.85), warmWoodMat);
      bench.position.set(sx, 0.45, -1.2);
      const planter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.75, 1.4), whiteConcreteMat);
      planter.position.set(sx + 4.8, 0.58, 2.2);
      const shrub = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.95),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 })
      );
      shrub.position.set(sx + 4.8, 1.45, 2.2);
      skyDeckGroup.add(bench, planter, shrub);
    }
  });

  const skyScreenFrame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.65, 0.32), darkMetalMat);
  skyScreenFrame.position.set(-7.2, 1.95, -4.2);
  const skyScreenFace = new THREE.Mesh(
    new THREE.PlaneGeometry(4.9, 2.4),
    new THREE.MeshBasicMaterial({ map: displays.skyDeck.texture })
  );
  skyScreenFace.position.set(-7.2, 1.95, -4.02);
  skyDeckGroup.add(skyScreenFrame, skyScreenFace);

  [-15, -5, 6, 15].forEach((bx, idx) => {
    const binoGroup = new THREE.Group();
    binoGroup.position.set(bx, 0.22, 4.9);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 1.32, 10), steelMat);
    stand.position.y = 0.66;

    const headPivot = new THREE.Group();
    headPivot.position.y = 1.38;
    const tubeL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.62, 12), steelMat);
    tubeL.rotation.x = Math.PI / 2;
    tubeL.position.x = -0.13;
    const tubeR = tubeL.clone();
    tubeR.position.x = 0.13;
    const coinBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.28, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xf5b700 })
    );
    coinBox.position.y = -0.22;
    headPivot.add(tubeL, tubeR, coinBox);

    binoGroup.add(stand, headPivot);
    skyDeckGroup.add(binoGroup);
    dynamicParts.deckBinoculars.push({ pivot: headPivot, offset: idx * 1.1 });
  });

  interactables.push({
    id: 'facility-skydeck',
    category: '戶外賞機設施',
    name: 'RF 頂樓戶外賞機觀景台與高倍雙筒望遠鏡',
    mesh: skyScreenFrame,
    focusPos: new THREE.Vector3(0, 15.6, -18.5),
    camOffset: new THREE.Vector3(10, 4.5, -15.5),
    getDetails: () => ({
      dialogue: '「海拔 15 公尺無死角俯瞰停機坪空橋作業與 05L 跑道飛機起降！點擊互動可透過高倍望遠鏡進行賞機連拍。」',
      metrics: [
        { k: '望遠鏡倍率', v: '25x80 光學防手震' },
        { k: '全景升降電梯', v: '1F ⇄ 2F ⇄ RF 直達' },
        { k: '今日快門捕捉', v: `${dynamicParts.photoCount} 張精選航拍` },
        { k: '戶外風速體感', v: '微風舒適 23°C' }
      ],
      actionLabel: '切換賞機第一視角並連拍快門'
    }),
    onInteract: null
  });

  // 3E. 2F 星辰過境膠囊與精品旅館 (Starlight Transit Hotel)
  const hotelGroup = new THREE.Group();
  hotelGroup.position.set(33, 6.42, -10);
  terminalGroup.add(hotelGroup);

  const hotelMoodLight = new THREE.PointLight(0x6366f1, 20, 28, 1.3);
  hotelMoodLight.position.set(2, 4.0, 0);
  hotelGroup.add(hotelMoodLight);
  dynamicParts.hotelMoodLight = hotelMoodLight;

  const hotelDesk = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.12, 1.6), warmWoodMat);
  hotelDesk.position.set(-14.5, 0.56, 1.8);
  const hotelDeskGlow = new THREE.Mesh(
    new THREE.BoxGeometry(5.3, 0.16, 1.68),
    new THREE.MeshBasicMaterial({ color: 0x818cf8 })
  );
  hotelDeskGlow.position.set(-14.5, 1.15, 1.8);
  dynamicParts.hotelGlowMats.push(hotelDeskGlow.material);

  const hotelScreenFrame = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.75, 0.28), darkMetalMat);
  hotelScreenFrame.position.set(-14.5, 3.25, -5.8);
  const hotelScreenFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.1, 2.5),
    new THREE.MeshBasicMaterial({ map: displays.hotel.texture })
  );
  hotelScreenFace.position.set(-14.5, 3.25, -5.64);
  hotelGroup.add(hotelDesk, hotelDeskGlow, hotelScreenFrame, hotelScreenFace);

  const podGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  dynamicParts.hotelGlowMats.push(podGlowMat);

  for (let col = 0; col < 3; col++) {
    for (let tier = 0; tier < 2; tier++) {
      const pod = new THREE.Group();
      pod.position.set(-4.5 + col * 3.8, 0.85 + tier * 1.75, -4.4);

      const shell = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.55, 2.6), whiteConcreteMat);
      const interior = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 1.25, 2.4),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
      );
      interior.position.z = 0.12;

      const mattress = new THREE.Mesh(
        new THREE.BoxGeometry(2.85, 0.22, 2.2),
        new THREE.MeshStandardMaterial({ color: 0xe0e7ff, roughness: 0.7 })
      );
      mattress.position.set(0, -0.45, 0.12);
      const pillow = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.18, 0.5),
        new THREE.MeshStandardMaterial({ color: 0xffffff })
      );
      pillow.position.set(-0.85, -0.28, -0.55);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 0.12), podGlowMat);
      trim.position.set(0, 0.68, 1.32);

      const privacyBlind = new THREE.Mesh(
        new THREE.PlaneGeometry(2.95, 1.2),
        new THREE.MeshStandardMaterial({ color: 0x312e81, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
      );
      privacyBlind.position.set(0, 0.05, 1.28);

      pod.add(shell, interior, mattress, pillow, trim, privacyBlind);
      hotelGroup.add(pod);
      dynamicParts.hotelPodDoors.push(privacyBlind);
    }
  }

  [9.5, 16.5].forEach(rx => {
    const room = new THREE.Group();
    room.position.set(rx, 0, 1.2);

    const partition = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.2, 7.5), warmWoodMat);
    partition.position.set(-3.3, 1.6, 0);

    const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 3.4), warmWoodMat);
    bedBase.position.set(0, 0.24, -1.2);
    const duvet = new THREE.Mesh(
      new THREE.BoxGeometry(2.65, 0.28, 2.5),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 })
    );
    duvet.position.set(0, 0.55, -0.8);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.3, 0.2), warmWoodMat);
    headboard.position.set(0, 0.75, -2.85);

    const lampStand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.1, 8), steelMat);
    lampStand.position.set(1.8, 0.55, -2.4);
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.35, 12), podGlowMat);
    lampShade.position.set(1.8, 1.15, -2.4);

    room.add(partition, bedBase, duvet, headboard, lampStand, lampShade);
    hotelGroup.add(room);
  });

  interactables.push({
    id: 'facility-hotel',
    category: '過境旅宿休憩',
    name: '2F 星辰過境旅館與科技靜音太空睡眠艙',
    mesh: hotelScreenFrame,
    focusPos: new THREE.Vector3(33, 8.2, -44),
    camOffset: new THREE.Vector3(-6, 4.2, 16.0),
    getDetails: () => ({
      dialogue: `「提供紅眼班機與長程轉機旅客計時休憩！目前艙內處於【${dynamicParts.hotelSleepMode ? '深層舒眠星空藍光' : '晨間活力柔暖日光'}】模式。」`,
      metrics: [
        { k: '太空睡眠艙空位', v: '04 / 12 艙可入住' },
        { k: '隔音降噪表現', v: '26 dB 圖書館級靜音' },
        { k: '光療與隱私門', v: dynamicParts.hotelSleepMode ? '舒眠閉合模式' : '晨間喚醒開啟' },
        { k: '自動登機叫醒', v: '已綁定 FIDS 航班表' }
      ],
      actionLabel: '切換舒眠星空光療 / 晨間喚醒模式'
    }),
    onInteract: null
  });

  // =========================================================================
  // 3F.【全新交通樞紐】陸側高架機場捷運站與 4 節動態進出站直達電聯車 (Airport MRT)
  // 世界位置 Z = -76, Y = 5.4m
  // =========================================================================
  const viaduct = new THREE.Mesh(new THREE.BoxGeometry(220, 0.9, 13), taxiwayMat);
  viaduct.position.set(0, 0.45, -59);
  viaduct.receiveShadow = true;
  worldGroup.add(viaduct);

  const mrtStationGroup = new THREE.Group();
  mrtStationGroup.position.set(0, 0, -76);
  worldGroup.add(mrtStationGroup);

  // 高架軌道橋樑與混凝土橋墩
  const mrtBridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(320, 0.9, 7.2), whiteConcreteMat);
  mrtBridgeDeck.position.y = 5.2;
  mrtStationGroup.add(mrtBridgeDeck);

  for (let px = -140; px <= 140; px += 28) {
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.1, 5.0, 10), whiteConcreteMat);
    pier.position.set(px, 2.5, 0);
    mrtStationGroup.add(pier);
  }

  // 現代弧形玻璃月台站體與空橋連通道
  const platformFloor = new THREE.Mesh(new THREE.BoxGeometry(58, 0.5, 9.6), darkMetalMat);
  platformFloor.position.set(0, 5.75, 0);
  const mrtCanopy = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.6, 58, 16, 1, false, 0, Math.PI),
    new THREE.MeshPhysicalMaterial({ color: 0xa855f7, transparent: true, opacity: 0.34, side: THREE.DoubleSide })
  );
  mrtCanopy.rotation.z = Math.PI / 2;
  mrtCanopy.position.set(0, 8.2, 0);

  // 連接航廈 2F 與機場捷運月台的透明行人空橋
  const skywalk = new THREE.Mesh(new THREE.BoxGeometry(6.5, 3.2, 23), glassMat);
  skywalk.position.set(0, 7.3, 11.5);
  const skywalkFloor = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.35, 23), whiteConcreteMat);
  skywalkFloor.position.set(0, 5.8, 11.5);

  // 月台 3D LED 列車動態顯示屏
  const mrtSignBox = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.35, 0.35), darkMetalMat);
  mrtSignBox.position.set(0, 9.6, 4.8);
  const mrtSignScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(5.9, 2.1),
    new THREE.MeshBasicMaterial({ map: displays.mrt.texture })
  );
  mrtSignScreen.position.set(0, 9.6, 5.0);
  mrtStationGroup.add(platformFloor, mrtCanopy, skywalk, skywalkFloor, mrtSignBox, mrtSignScreen);

  // 4 節紫白塗裝機場直達電聯車（含可自動左右滑開的雙開電動車門！）
  const mrtTrain = new THREE.Group();
  mrtTrain.position.set(-90, 6.1, 0);
  const carBodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.3 });
  const purpleStripeMat = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.3 });
  const winGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, roughness: 0.2, metalness: 0.5 });

  for (let c = 0; c < 4; c++) {
    const cx = (c - 1.5) * 11.4;
    const coach = new THREE.Group();
    coach.position.x = cx;

    const shell = new THREE.Mesh(new THREE.BoxGeometry(10.8, 2.85, 2.9), carBodyMat);
    shell.position.y = 1.45;
    shell.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(10.86, 0.52, 2.94), purpleStripeMat);
    stripe.position.y = 1.15;
    const windows = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.78, 2.96), winGlowMat);
    windows.position.y = 1.92;
    coach.add(shell, stripe, windows);

    // 雙開滑動電動車門（朝向航廈側 +Z）
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.1, 0.08), doorMat);
    doorL.position.set(-0.44, 1.25, 1.48);
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.1, 0.08), doorMat);
    doorR.position.set(0.44, 1.25, 1.48);
    coach.add(doorL, doorR);
    dynamicParts.mrtDoorsLeft.push(doorL);
    dynamicParts.mrtDoorsRight.push(doorR);

    // 首尾流線車頭燈
    if (c === 3 || c === 0) {
      const sign = c === 3 ? 1 : -1;
      const nose = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.45, 2.8, 14), purpleStripeMat);
      nose.position.set(sign * 5.4, 1.42, 0);
      const headLight = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), whiteLightMat);
      headLight.position.set(sign * 6.75, 1.0, 0.8);
      const headLight2 = headLight.clone();
      headLight2.position.z = -0.8;
      coach.add(nose, headLight, headLight2);
    }

    mrtTrain.add(coach);
  }
  mrtStationGroup.add(mrtTrain);
  dynamicParts.mrtTrainGroup = mrtTrain;

  interactables.push({
    id: 'facility-mrt',
    category: '陸側軌道運輸',
    name: '桃園機場捷運 A12 航廈站與直達電聯車',
    mesh: mrtSignBox,
    focusPos: new THREE.Vector3(0, 7.8, -76),
    camOffset: new THREE.Vector3(16, 6.5, 22),
    getDetails: () => ({
      dialogue: `「每 15 分鐘一班直達台北車站並支援市區預辦登機行李直掛！目前狀態：${dynamicParts.mrtPhaseText}。」`,
      metrics: [
        { k: '列車編組', v: '4 節直達紫線電聯車' },
        { k: '當前月台狀態', v: dynamicParts.mrtPhaseText },
        { k: '台北車站車程', v: '35 分鐘準點直達' },
        { k: '月台車門聯鎖', v: dynamicParts.mrtDoorOpen ? '雙向開啟上下客' : '閉鎖安全運轉' }
      ],
      actionLabel: '呼叫直達列車立即進站開門'
    }),
    onInteract: null
  });

  // =========================================================================
  // 4. 飛航管制塔台 + 機場消防分隊與噴水消防車
  // =========================================================================
  const towerGroup = new THREE.Group();
  towerGroup.position.set(-68, 0, -24);
  worldGroup.add(towerGroup);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 4.8, 28, 8), whiteConcreteMat);
  shaft.position.y = 14;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  towerGroup.add(shaft);

  const subCab = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 3.4, 3.6, 8), darkMetalMat);
  subCab.position.y = 29.5;
  towerGroup.add(subCab);

  const cabGlass = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 6.2, 4.2, 12), towerGlassMat);
  cabGlass.position.y = 33.4;
  towerGroup.add(cabGlass);

  const radarDeskMat = new THREE.MeshBasicMaterial({ map: displays.towerRadar.texture, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), radarDeskMat);
    scr.position.set(Math.cos(a) * 4.6, 32.8, Math.sin(a) * 4.6);
    scr.lookAt(-68, 33.2, -24);
    towerGroup.add(scr);
  }

  const cabLight = new THREE.PointLight(0x34d399, 14, 18);
  cabLight.position.y = 33.5;
  towerGroup.add(cabLight);

  const cabRoof = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 7.5, 1.4, 12), whiteConcreteMat);
  cabRoof.position.y = 36.2;
  towerGroup.add(cabRoof);

  const radarPivot = new THREE.Group();
  radarPivot.position.y = 38.2;
  const radarPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 1.6, 8), steelMat);
  radarPedestal.position.y = -0.6;
  const radarWing = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.75, 0.55),
    new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: 0.3 })
  );
  radarPivot.add(radarPedestal, radarWing);
  towerGroup.add(radarPivot);
  dynamicParts.towerRadarDish = radarPivot;

  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
  const beaconSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.2, 6), steelMat);
  beaconSpire.position.y = 39.8;
  const beaconBulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), beaconMat);
  beaconBulb.position.y = 41.5;
  towerGroup.add(beaconSpire, beaconBulb);
  dynamicParts.towerBeaconMat = beaconMat;

  interactables.push({
    id: 'facility-tower',
    category: '飛航管制中樞',
    name: 'TPE 飛航管制塔台與場面雷達站',
    mesh: shaft,
    focusPos: new THREE.Vector3(-68, 32.5, -24),
    camOffset: new THREE.Vector3(18, 6, 22),
    getDetails: () => ({
      dialogue: '「台北塔台 118.7 MHz：05L 跑道與西側 VIP 直升機坪淨空，場面監視雷達運作正常。」',
      metrics: [
        { k: '塔台標高', v: '41.5 M AGL' },
        { k: '管制席位頻率', v: 'TWR 118.7 / GND 121.9' },
        { k: '雷達轉速', v: '40 RPM 雙波段' },
        { k: '盲降輔助等級', v: 'ILS CAT-IIIB' }
      ],
      actionLabel: '發送塔台 VHF 航管通訊'
    }),
    onInteract: null
  });

  // 機場消防搶救站與 Panther 主力噴水消防車
  const fireStation = new THREE.Group();
  fireStation.position.set(-88, 0, -6);
  const fsBuilding = new THREE.Mesh(new THREE.BoxGeometry(16, 6.5, 12), whiteConcreteMat);
  fsBuilding.position.y = 3.25;
  const fsRedStripe = new THREE.Mesh(
    new THREE.BoxGeometry(16.2, 1.1, 12.2),
    new THREE.MeshStandardMaterial({ color: 0xdc2626 })
  );
  fsRedStripe.position.y = 5.6;
  fireStation.add(fsBuilding, fsRedStripe);
  worldGroup.add(fireStation);

  const fireTruck = new THREE.Group();
  fireTruck.position.set(-76, 0, 44);
  const ftBody = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 2.4, 2.8),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.25 })
  );
  ftBody.position.y = 1.45;
  ftBody.castShadow = true;
  const ftStripe = new THREE.Mesh(new THREE.BoxGeometry(7.25, 0.38, 2.84), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  ftStripe.position.y = 1.25;
  const ftMonitor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.5, 10), steelMat);
  ftMonitor.position.set(1.8, 3.0, 0.3);
  ftMonitor.rotation.x = 0.55;
  const ftBeaconMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
  const ftBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.28, 1.8), ftBeaconMat);
  ftBeacon.position.set(2.4, 2.8, 0);
  fireTruck.add(ftBody, ftStripe, ftMonitor, ftBeacon);
  worldGroup.add(fireTruck);
  dynamicParts.fireTruckBeaconMat = ftBeaconMat;

  const waterCount = 360;
  const waterPos = new Float32Array(waterCount * 3);
  for (let i = 0; i < waterCount; i++) {
    dynamicParts.waterSaluteVel.push({
      progress: i / waterCount,
      spreadX: (Math.random() - 0.5) * 2.8,
      spreadY: (Math.random() - 0.5) * 1.8
    });
  }
  const waterGeo = new THREE.BufferGeometry();
  waterGeo.setAttribute('position', new THREE.BufferAttribute(waterPos, 3));
  const waterPoints = new THREE.Points(
    waterGeo,
    new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.68, transparent: true, opacity: 0.82 })
  );
  waterPoints.visible = false;
  worldGroup.add(waterPoints);
  dynamicParts.waterSaluteParticles = waterPoints;

  interactables.push({
    id: 'facility-firetruck',
    category: '機場消防救援',
    name: 'ARFF 美洲豹主力消防車（水門禮敬待命）',
    mesh: ftBody,
    focusPos: new THREE.Vector3(-76, 4.5, 52),
    camOffset: new THREE.Vector3(-18, 9, -18),
    getDetails: () => ({
      dialogue: '「配備 12,500 公升儲水艙與車頂高壓遙控水砲！點擊下方按鈕可向跑道航機噴灑壯觀的航空水門禮敬！」',
      metrics: [
        { k: '水砲射程流量', v: '9,000 L/min · 85 公尺' },
        { k: '戰備反應等級', v: 'ICAO CAT-10 最高級' },
        { k: '高壓水門狀態', v: dynamicParts.waterSaluteTimer > 0 ? '高空水拱門噴射中' : '加壓待命 READY' },
        { k: '值勤頻道', v: 'CRASH NET 121.6' }
      ],
      actionLabel: '啟動消防車高空水門禮敬'
    }),
    onInteract: null
  });

  // =========================================================================
  // 5. 東側維修機庫、儲油槽 + 綠能太陽能 EV 超充停車場與 3 座巨型風力發電機組
  // =========================================================================
  const hangarGroup = new THREE.Group();
  hangarGroup.position.set(76, 0, -24);
  const hangarBox = new THREE.Mesh(new THREE.BoxGeometry(28, 11, 24), whiteConcreteMat);
  hangarBox.position.y = 5.5;
  hangarBox.castShadow = true;
  hangarBox.receiveShadow = true;
  const hangarDoor = new THREE.Mesh(new THREE.PlaneGeometry(22, 8.5), darkMetalMat);
  hangarDoor.position.set(0, 4.25, 12.05);
  hangarGroup.add(hangarBox, hangarDoor);

  [18, 28].forEach(dx => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 7.5, 20), whiteConcreteMat);
    tank.position.set(dx, 3.75, -4);
    tank.castShadow = true;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(4.26, 4.26, 0.9, 20),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
    );
    band.position.set(dx, 5.2, -4);
    hangarGroup.add(tank, band);
  });
  worldGroup.add(hangarGroup);

  // 太陽能光電停車棚與 EV 電動車超充站 (Solar EV Supercharger Lot)
  const solarPark = new THREE.Group();
  solarPark.position.set(72, 0, -58);
  const solarPanelMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.2, metalness: 0.7 });
  const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(26, 0.28, 9.5), solarPanelMat);
  canopyRoof.position.set(0, 4.2, 0);
  canopyRoof.rotation.x = 0.18;
  solarPark.add(canopyRoof);

  const carPalette = [0xef4444, 0xf8fafc, 0x0ea5e9, 0x10b981, 0x64748b];
  for (let i = 0; i < 5; i++) {
    const cx = -9.5 + i * 4.8;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.1, 8), steelMat);
    pillar.position.set(cx, 2.05, -2.8);
    // 發光綠色超充樁
    const evCharger = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.45, 0.35), whiteConcreteMat);
    evCharger.position.set(cx + 1.4, 0.75, -3.2);
    const evLed = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.4, 0.38), greenThreshMat);
    evLed.position.set(cx + 1.4, 1.15, -3.2);
    // 停放充電中的電動房車
    const parkedCar = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 1.25, 4.1),
      new THREE.MeshStandardMaterial({ color: carPalette[i], roughness: 0.28, metalness: 0.35 })
    );
    parkedCar.position.set(cx, 0.72, 0.4);
    parkedCar.castShadow = true;
    solarPark.add(pillar, evCharger, evLed, parkedCar);
  }
  worldGroup.add(solarPark);

  // 東北側綠能園區：3 座高聳純白旋轉風力發電機 (Green Airport Wind Turbines)
  let firstTurbineTower = null;
  [[118, -54], [138, -42], [156, -56]].forEach(([wx, wz], idx) => {
    const wtGroup = new THREE.Group();
    wtGroup.position.set(wx, 0, wz);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.35, 30, 14), whiteConcreteMat);
    tower.position.y = 15;
    tower.castShadow = true;
    if (idx === 0) firstTurbineTower = tower;

    const nacelle = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 3.8), whiteConcreteMat);
    nacelle.position.y = 30.4;

    const rotorHub = new THREE.Group();
    rotorHub.position.set(0, 30.4, 2.0);
    const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.6, 12), whiteConcreteMat);
    noseCone.rotation.x = Math.PI / 2;
    rotorHub.add(noseCone);

    for (let b = 0; b < 3; b++) {
      const bladeWrap = new THREE.Group();
      bladeWrap.rotation.z = (b / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 11.2, 0.16), whiteConcreteMat);
      blade.position.y = 5.6;
      bladeWrap.add(blade);
      rotorHub.add(bladeWrap);
    }

    wtGroup.add(tower, nacelle, rotorHub);
    worldGroup.add(wtGroup);
    dynamicParts.windTurbineRotors.push({ hub: rotorHub, speedOffset: 1 + idx * 0.12 });
  });

  interactables.push({
    id: 'facility-greenenergy',
    category: '綠能永續微電網',
    name: 'RE100 機場風力發電群與太陽能 EV 超充站',
    mesh: firstTurbineTower,
    focusPos: new THREE.Vector3(128, 22, -50),
    camOffset: new THREE.Vector3(-36, 10, 38),
    getDetails: () => ({
      dialogue: '「3 座 2MW 風力發電機組與太陽能充電車棚，直接供應航廈空調、空橋 400Hz 地面電源與電動勤務車隊！」',
      metrics: [
        { k: '即時綠電輸出', v: dynamicParts.windBoostTimer > 0 ? '6.2 MW 強風滿載' : '4.8 MW 穩定併網' },
        { k: '減碳效益累計', v: '18,450 公噸 CO2e' },
        { k: 'EV 超充樁使用', v: '5 / 5 槍快充中' },
        { k: '儲能電池電量', v: '94% BESS 正常' }
      ],
      actionLabel: '模擬海風增強滿載發電'
    }),
    onInteract: null
  });

  [-48, 0, 48].forEach(lx => {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 18, 8), steelMat);
    mast.position.set(lx, 9, -14.2);
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.7, 1.0),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
    );
    head.position.set(lx, 18.1, -13.7);
    worldGroup.add(mast, head);

    const spot = new THREE.SpotLight(0xfffbeb, 65, 85, Math.PI / 3.2, 0.55, 1.1);
    spot.position.set(lx, 18, -13.7);
    spot.target.position.set(lx, 0, 8);
    worldGroup.add(spot, spot.target);
    dynamicParts.apronSpotlights.push(spot);
  });

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2d5a3c, roughness: 0.8 });
  for (let tx = -95; tx <= 50; tx += 19) {
    if (Math.abs(tx) < 15) continue;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 2.4, 7), trunkMat);
    trunk.position.set(tx, 1.2, -66);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1), leafMat);
    crown.position.set(tx, 3.4, -66);
    crown.castShadow = true;
    worldGroup.add(trunk, crown);
  }

  return {
    worldGroup,
    dynamicParts,
    triggerSecurityPass() {
      dynamicParts.securityFlashTimer = 0.65;
    },
    triggerWaterSalute() {
      dynamicParts.waterSaluteTimer = 10.0;
      dynamicParts.waterSaluteParticles.visible = true;
    },
    triggerMrtArrival() {
      // 直接跳至即將進站停靠階段，讓使用者立刻看到列車滑入月台並打開車門！
      dynamicParts.mrtCycleTime = 7.2;
    },
    triggerFountainShow() {
      dynamicParts.fountainShowTimer = 9.0;
    },
    toggleHotelSleepMode() {
      dynamicParts.hotelSleepMode = !dynamicParts.hotelSleepMode;
      const isSleep = dynamicParts.hotelSleepMode;
      dynamicParts.hotelMoodLight.color.setHex(isSleep ? 0x6366f1 : 0xfde68a);
      dynamicParts.hotelGlowMats.forEach(m => m.color.setHex(isSleep ? 0x38bdf8 : 0xf59e0b));
      return isSleep;
    },
    update(dt, elapsed) {
      if (dynamicParts.towerRadarDish) dynamicParts.towerRadarDish.rotation.y += dt * 2.1;
      if (dynamicParts.towerBeaconMat) {
        dynamicParts.towerBeaconMat.color.setHex(Math.sin(elapsed * 5.5) > 0.1 ? 0xff2222 : 0x450a0a);
      }
      if (dynamicParts.windsockPivot) {
        dynamicParts.windsockPivot.rotation.y = 0.35 + Math.sin(elapsed * 2.3) * 0.14;
        dynamicParts.windsockPivot.rotation.z = Math.sin(elapsed * 4.1) * 0.06;
      }

      const activeIdx = Math.floor((elapsed * 14) % (dynamicParts.rabbitLights.length + 3));
      dynamicParts.rabbitLights.forEach((mat, idx) => {
        mat.color.setHex(idx === activeIdx ? 0xffffff : 0x334155);
      });

      dynamicParts.carouselBags.forEach(b => {
        b.angle = (b.angle + dt * 0.48 * dynamicParts.carouselSpeed) % (Math.PI * 2);
        b.mesh.position.set(Math.cos(b.angle) * 7.4, 0.88, Math.sin(b.angle) * 2.7);
        b.mesh.rotation.y = -b.angle + Math.PI / 2;
      });

      if (dynamicParts.xrayBag) {
        dynamicParts.xrayBag.position.z += dt * 0.95;
        if (dynamicParts.xrayBag.position.z > 2.4) dynamicParts.xrayBag.position.z = -2.4;
      }

      if (dynamicParts.securityFlashTimer > 0) {
        dynamicParts.securityFlashTimer -= dt;
        dynamicParts.securityGateLightMat.color.setHex(0x38bdf8);
      } else if (dynamicParts.securityGateLightMat) {
        dynamicParts.securityGateLightMat.color.setHex(0x22c55e);
      }

      // e-Gate 自動查驗閘門葉片動態開闔
      if (dynamicParts.eGateBoostTimer > 0) dynamicParts.eGateBoostTimer -= dt;
      dynamicParts.eGateWings.forEach(gw => {
        const autoOpen = dynamicParts.eGateBoostTimer > 0 || Math.sin(elapsed * 1.6 + gw.idx * 2.1) > 0.45;
        const offset = autoOpen ? 0.34 : 0.02;
        gw.wingL.position.x += ((gw.baseXL - offset) - gw.wingL.position.x) * Math.min(1, dt * 6);
        gw.wingR.position.x += ((gw.baseXR + offset) - gw.wingR.position.x) * Math.min(1, dt * 6);
      });

      // 1F 中央免稅廣場地球儀自轉與 16 道水舞噴泉高低變化
      if (dynamicParts.fountainShowTimer > 0) dynamicParts.fountainShowTimer -= dt;
      if (dynamicParts.fountainGlobe) {
        dynamicParts.fountainGlobe.rotation.y += dt * (dynamicParts.fountainShowTimer > 0 ? 2.2 : 0.7);
      }
      const jetScaleMult = dynamicParts.fountainShowTimer > 0 ? 2.35 : 1.0;
      dynamicParts.fountainJets.forEach(fj => {
        const hScale = (0.55 + (Math.sin(elapsed * 5.2 + fj.phase) + 1) * 0.42) * jetScaleMult;
        fj.mesh.scale.y = hScale;
        fj.mesh.position.y = 0.42 + hScale * 0.65;
      });
      if (dynamicParts.fountainLight) {
        if (dynamicParts.fountainShowTimer > 0) {
          const hue = (elapsed * 0.4) % 1;
          dynamicParts.fountainLight.color.setHSL(hue, 0.85, 0.6);
        } else {
          dynamicParts.fountainLight.color.setHex(0x38bdf8);
        }
      }

      // 全景透明玻璃電梯升降
      if (dynamicParts.glassElevatorCar) {
        const elevWave = (Math.sin(elapsed * 0.55) + 1) * 0.5;
        dynamicParts.glassElevatorCar.position.y = 0.6 + elevWave * 13.6;
      }

      // 2F 美食廣場
      dynamicParts.sushiPlates.forEach(sp => {
        sp.angle = (sp.angle + dt * 0.72) % (Math.PI * 2);
        sp.mesh.position.set(Math.cos(sp.angle) * 4.0, 1.15, Math.sin(sp.angle) * 2.08);
      });

      dynamicParts.steamPuffs.forEach(st => {
        const cyc = (elapsed * 0.65 + st.offset) % 1;
        st.mesh.position.y = 1.95 + cyc * 1.35;
        st.mesh.scale.setScalar(0.6 + cyc * 1.1);
      });

      if (dynamicParts.foodRobot) {
        if (dynamicParts.foodRobotBoost > 0) dynamicParts.foodRobotBoost -= dt;
        const botSpd = dynamicParts.foodRobotBoost > 0 ? 2.6 : 1.05;
        dynamicParts.foodRobot.userData.t = (dynamicParts.foodRobot.userData.t ?? 0) + dt * botSpd * 0.25;
        const bt = dynamicParts.foodRobot.userData.t;
        dynamicParts.foodRobot.position.x = Math.sin(bt) * 14.5;
        dynamicParts.foodRobot.position.z = 1.6 + Math.cos(bt * 2) * 0.8;
        dynamicParts.foodRobot.rotation.y = Math.cos(bt) > 0 ? Math.PI / 2 : -Math.PI / 2;
      }

      // 1F 兒童遊樂區
      if (dynamicParts.kidsCarouselHub) {
        if (dynamicParts.kidsBoostTimer > 0) dynamicParts.kidsBoostTimer -= dt;
        const rotSpd = dynamicParts.kidsBoostTimer > 0 ? 2.4 : 0.85;
        dynamicParts.kidsCarouselHub.rotation.y += dt * rotSpd;
        dynamicParts.kidsPlanes.forEach(kp => {
          kp.plane.position.y = Math.sin(elapsed * 3.2 + kp.phase) * 0.35;
          kp.plane.rotation.z = Math.cos(elapsed * 3.2 + kp.phase) * 0.16;
          kp.prop.rotation.z += dt * 18;
        });
      }
      dynamicParts.springRockers.forEach(sr => {
        sr.mesh.rotation.x = Math.sin(elapsed * 4.2 + sr.offset) * 0.2;
      });

      // RF 頂樓觀景台望遠鏡
      dynamicParts.deckBinoculars.forEach(bn => {
        bn.pivot.rotation.y = Math.sin(elapsed * 0.6 + bn.offset) * 0.45;
      });

      // 2F 過境旅館隱私門
      const targetScaleY = dynamicParts.hotelSleepMode ? 1.0 : 0.12;
      dynamicParts.hotelPodDoors.forEach(door => {
        door.scale.y += (targetScaleY - door.scale.y) * Math.min(1, dt * 3.5);
        door.position.y = 0.65 - door.scale.y * 0.6;
      });

      // 陸側高架機場捷運直達車 24 秒完整進站 -> 停靠開門 -> 關門加速離站循環
      if (dynamicParts.mrtTrainGroup) {
        dynamicParts.mrtCycleTime = (dynamicParts.mrtCycleTime + dt) % 24;
        const mt = dynamicParts.mrtCycleTime;
        let doorSlide = 0;

        if (mt < 9) {
          // 從西側 -155 平滑減速滑入月台中央 0
          const p = mt / 9;
          const easeOut = 1 - Math.pow(1 - p, 2.5);
          dynamicParts.mrtTrainGroup.position.x = -155 + easeOut * 155;
          dynamicParts.mrtPhaseText = p > 0.7 ? '減速進站 ARRIVING' : '直達車接近中';
          dynamicParts.mrtDoorOpen = false;
        } else if (mt < 15.5) {
          // 停靠月台上下客，雙向滑開車門！
          dynamicParts.mrtTrainGroup.position.x = 0;
          const stay = mt - 9;
          dynamicParts.mrtDoorOpen = stay > 0.5 && stay < 5.8;
          doorSlide = dynamicParts.mrtDoorOpen ? 0.72 : 0;
          dynamicParts.mrtPhaseText = dynamicParts.mrtDoorOpen ? '車門開啟 BOARDING' : '準備關門發車';
        } else {
          // 關門平滑加速往東側台北方向 +165 駛離
          const p = (mt - 15.5) / 8.5;
          const easeIn = p * p;
          dynamicParts.mrtTrainGroup.position.x = easeIn * 165;
          dynamicParts.mrtPhaseText = '往台北車站發車 DEPARTED';
          dynamicParts.mrtDoorOpen = false;
        }

        dynamicParts.mrtDoorsLeft.forEach(d => {
          d.position.x += ((-0.44 - doorSlide) - d.position.x) * Math.min(1, dt * 7);
        });
        dynamicParts.mrtDoorsRight.forEach(d => {
          d.position.x += ((0.44 + doorSlide) - d.position.x) * Math.min(1, dt * 7);
        });
      }

      // 綠能風力發電機葉片轉動
      if (dynamicParts.windBoostTimer > 0) dynamicParts.windBoostTimer -= dt;
      const windMult = dynamicParts.windBoostTimer > 0 ? 2.8 : 1.0;
      dynamicParts.windTurbineRotors.forEach(wt => {
        wt.hub.rotation.z -= dt * 1.15 * wt.speedOffset * windMult;
      });

      // 消防車與高壓水門粒子
      if (dynamicParts.fireTruckBeaconMat) {
        dynamicParts.fireTruckBeaconMat.color.setHex(Math.sin(elapsed * 18) > 0 ? 0x3b82f6 : 0xef4444);
      }
      if (dynamicParts.waterSaluteTimer > 0) {
        dynamicParts.waterSaluteTimer -= dt;
        const posArr = dynamicParts.waterSaluteParticles.geometry.attributes.position.array;
        dynamicParts.waterSaluteVel.forEach((p, idx) => {
          p.progress = (p.progress + dt * 0.72) % 1;
          const u = p.progress;
          posArr[idx * 3] = -74 + u * 22 + p.spreadX * u;
          posArr[idx * 3 + 1] = 3.4 + Math.sin(u * Math.PI) * 22 + p.spreadY * u;
          posArr[idx * 3 + 2] = 44.5 + u * 24;
        });
        dynamicParts.waterSaluteParticles.geometry.attributes.position.needsUpdate = true;
        if (dynamicParts.waterSaluteTimer <= 0) {
          dynamicParts.waterSaluteParticles.visible = false;
        }
      }
    }
  };
}
