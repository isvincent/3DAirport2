import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { AirportAudioEngine } from './audio.js';
import {
  FidsBoardDisplay,
  VdgsDisplay,
  XrayDisplay,
  TowerRadarScreen,
  FoodCourtDisplay,
  SkyDeckDisplay,
  TransitHotelDisplay,
  MrtStationDisplay
} from './textures.js';
import { buildAirportWorld } from './world.js';
import { buildDynamicEntities } from './entities.js';

// ============================================================================
// 0. 註冊 PWA Service Worker 與安裝提示事件 (Progressive Web App)
// ============================================================================
let deferredInstallPrompt = null;
const btnInstallPwa = document.getElementById('btn-install-pwa');

if ('serviceWorker' in navigator) {
  const registerSw = () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Service Worker 註冊略過:', err);
    });
  };
  if (document.readyState === 'complete') {
    registerSw();
  } else {
    window.addEventListener('load', registerSw);
  }
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  if (btnInstallPwa) btnInstallPwa.classList.remove('hidden');
});

if (btnInstallPwa) {
  btnInstallPwa.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    btnInstallPwa.classList.add('hidden');
  });
}

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  if (btnInstallPwa) btnInstallPwa.classList.add('hidden');
});

// ============================================================================
// 1. 初始化核心渲染器、RWD 自適應 FOV 鏡頭與跨裝置 OrbitControls
// ============================================================================
const container = document.getElementById('canvas-container');
const labelsLayer = document.getElementById('labels-layer');
const loaderBar = document.getElementById('loader-bar');
const loadingOverlay = document.getElementById('loading-overlay');

if (loaderBar) loaderBar.style.width = '45%';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x132238);
scene.fog = new THREE.FogExp2(0x16263d, 0.002);

// 根據螢幕長寬比動態調整最佳垂直視野角度（手機直拿時自動擴展 FOV 確保全景不裁切）
function computeResponsiveFov() {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  if (aspect < 0.65) return 62;
  if (aspect < 0.95) return 55;
  return 46;
}

const camera = new THREE.PerspectiveCamera(
  computeResponsiveFov(),
  window.innerWidth / window.innerHeight,
  0.5,
  950
);

const PANORAMA_VIEW = {
  pos: new THREE.Vector3(-58, 58, 134),
  target: new THREE.Vector3(-2, 5, 0)
};

const CAM_PRESETS = {
  panorama: PANORAMA_VIEW,
  apron: {
    pos: new THREE.Vector3(-4, 15, 34),
    target: new THREE.Vector3(-18, 4.2, 2)
  },
  plaza: {
    pos: new THREE.Vector3(16, 7.2, -16.5),
    target: new THREE.Vector3(16, 2.2, -35.5)
  },
  foodcourt: {
    pos: new THREE.Vector3(-26, 11.8, -24.5),
    target: new THREE.Vector3(-35, 7.6, -45.5)
  },
  kidszone: {
    pos: new THREE.Vector3(-34.5, 5.2, -12.5),
    target: new THREE.Vector3(-43, 1.8, -24.5)
  },
  skydeck: {
    pos: new THREE.Vector3(8, 19.2, -31.5),
    target: new THREE.Vector3(-4, 12.0, 14)
  },
  hotel: {
    pos: new THREE.Vector3(25, 11.2, -25.5),
    target: new THREE.Vector3(34, 7.6, -44.5)
  },
  mrt: {
    pos: new THREE.Vector3(-26, 15.5, -52),
    target: new THREE.Vector3(0, 7.5, -76)
  },
  helipad: {
    pos: new THREE.Vector3(-68, 12.5, 38),
    target: new THREE.Vector3(-90, 2.5, 18)
  },
  runway: {
    pos: new THREE.Vector3(-118, 14.5, 24),
    target: new THREE.Vector3(-68, 5, 58)
  },
  green: {
    pos: new THREE.Vector3(86, 22, -22),
    target: new THREE.Vector3(128, 16, -50)
  }
};

camera.position.copy(PANORAMA_VIEW.pos);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(PANORAMA_VIEW.target);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.rotateSpeed = 0.78;
controls.zoomSpeed = 0.95;
controls.panSpeed = 0.85;
controls.minDistance = 4.0;
controls.maxDistance = 310;
controls.maxPolarAngle = Math.PI * 0.488;

controls.mouseButtons = {
  LEFT: THREE.MOUSE.ROTATE,
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.PAN
};
controls.touches = {
  ONE: THREE.TOUCH.ROTATE,
  TWO: THREE.TOUCH.DOLLY_PAN
};

// RWD 行動端初始狀態：小螢幕預設隱藏大型抽屜以保留全螢幕觸控視野
function isMobileViewport() {
  return window.innerWidth <= 820 && window.innerHeight > 520;
}

if (isMobileViewport()) {
  document.body.classList.add('mobile-hide-left', 'mobile-hide-right');
}

// ============================================================================
// 2. 光影環境系統（白晝 / 黃金暮色 / 夜間燈海 + 降雨粒子模擬）
// ============================================================================
const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.85);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffb36b, 2.2);
sunLight.position.set(-110, 78, 65);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -150;
sunLight.shadow.camera.right = 150;
sunLight.shadow.camera.top = 120;
sunLight.shadow.camera.bottom = -120;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 340;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const skyOrbMat = new THREE.MeshBasicMaterial({ color: 0xfdba74 });
const skyOrb = new THREE.Mesh(new THREE.SphereGeometry(9, 20, 20), skyOrbMat);
skyOrb.position.set(-240, 88, -120);
scene.add(skyOrb);

const rainCount = 2200;
const rainPositions = new Float32Array(rainCount * 3);
for (let i = 0; i < rainCount; i++) {
  rainPositions[i * 3] = (Math.random() - 0.5) * 320;
  rainPositions[i * 3 + 1] = Math.random() * 95;
  rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 240;
}
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
const rainMat = new THREE.PointsMaterial({
  color: 0xbae6fd,
  size: 0.35,
  transparent: true,
  opacity: 0.58
});
const rainSystem = new THREE.Points(rainGeo, rainMat);
rainSystem.visible = false;
scene.add(rainSystem);

// ============================================================================
// 3. 建立音訊引擎、8 組 3D 場景內動態貼圖顯示器、機場建築與飛機人物實體
// ============================================================================
const audio = new AirportAudioEngine();

const displays = {
  fids: new FidsBoardDisplay(),
  vdgs: new VdgsDisplay(),
  xray: new XrayDisplay(),
  towerRadar: new TowerRadarScreen(),
  foodCourt: new FoodCourtDisplay(),
  skyDeck: new SkyDeckDisplay(),
  hotel: new TransitHotelDisplay(),
  mrt: new MrtStationDisplay()
};

const interactables = [];
const tickerEl = document.getElementById('atc-ticker');

function notifyTicker(msg) {
  if (tickerEl) tickerEl.textContent = msg;
}

const world = buildAirportWorld(scene, displays, interactables);
const entities = buildDynamicEntities(scene, displays, interactables, world, audio, notifyTicker);

if (loaderBar) loaderBar.style.width = '88%';

// 綁定所有世界建築與新互動設施的專屬動作與音效
interactables.forEach(item => {
  if (item.id === 'facility-fids') {
    item.onInteract = () => {
      audio.playAirportChime();
      notifyTicker('大廳 FIDS 廣播系統：叮－咚－噹－咚♪ 所有出入境航班、機捷直達車與 2F/RF 體驗設施準點開放中！');
    };
  } else if (item.id === 'facility-security') {
    item.onInteract = () => {
      world.triggerSecurityPass();
      audio.playSecurityBeep(true);
      notifyTicker('安檢通道 CH-01 自檢完成：金屬探測門與 X 光雙能掃描儀狀態正常！');
    };
  } else if (item.id === 'facility-egate') {
    item.onInteract = () => {
      world.dynamicParts.eGateBoostTimer = 6.5;
      audio.playSecurityBeep(true);
      notifyTicker('🛂 e-Gate 自動查驗通關：生物特徵辨識成功，全數透明閘門同步敞開迎賓！');
    };
  } else if (item.id === 'facility-fountain') {
    item.onInteract = () => {
      world.triggerFountainShow();
      audio.playFountainArpeggio();
      notifyTicker('⛲ 1F 寰宇免稅精品廣場：黃金航線地球儀已啟動「皇家高噴水舞七彩光雕秀」！');
    };
  } else if (item.id === 'facility-mrt') {
    item.onInteract = () => {
      world.triggerMrtArrival();
      audio.playTrainArrivalMelody();
      notifyTicker('🚆 桃園機場捷運 A12 航廈站：往台北車站直達電聯車即將滑入月台並開啟雙向車門！');
    };
  } else if (item.id === 'facility-greenenergy') {
    item.onInteract = () => {
      world.dynamicParts.windBoostTimer = 8.0;
      audio.playUiClick(840);
      const qnhEl = document.getElementById('ui-qnh');
      if (qnhEl) qnhEl.textContent = '6.2 MW 滿載';
      notifyTicker('☀️ 機場綠能微電網：海風增強，3 座風力發電機組與太陽能超充站進入 6.2 MW 滿載供電！');
    };
  } else if (item.id === 'facility-tower') {
    item.onInteract = () => {
      audio.playAtcRadio();
      notifyTicker('台北塔台 118.7 MHz：場面雷達鎖定正常，05L 跑道與 H1 直升機坪持續開放！');
    };
  } else if (item.id === 'facility-foodcourt') {
    item.onInteract = () => {
      displays.foodCourt.bumpOrder();
      world.dynamicParts.foodRobotBoost = 7.0;
      audio.playFoodOrderBell();
      notifyTicker(`2F 寰宇美食廣場：取餐號 #A${displays.foodCourt.orderNum} 餐點已完成，貓耳送餐機器人正高速派送至餐桌！`);
    };
  } else if (item.id === 'facility-kidszone') {
    item.onInteract = () => {
      world.dynamicParts.kidsBoostTimer = 7.5;
      audio.playKidsMelody();
      notifyTicker('1F 兒童遊樂區：小小飛行員旋轉木馬已奏響八音盒旋律並加速起伏飛翔！');
    };
  } else if (item.id === 'facility-skydeck') {
    item.onInteract = () => {
      world.dynamicParts.photoCount += 3;
      audio.playCameraShutter();
      flyCameraTo(CAM_PRESETS.skydeck.pos, CAM_PRESETS.skydeck.target, 1.05);
      notifyTicker(`RF 頂樓賞機觀景台：已切換至 25x 高倍賞機視野並完成高速連拍（累計 ${world.dynamicParts.photoCount} 張）！`);
    };
  } else if (item.id === 'facility-hotel') {
    item.onInteract = () => {
      const isSleep = world.toggleHotelSleepMode();
      audio.playHotelLullaby();
      notifyTicker(`2F 星辰過境旅館：太空睡眠艙已切換為【${isSleep ? '深層舒眠星空藍光' : '晨間活力柔暖日光'}】光療模式。`);
    };
  } else if (item.id === 'facility-firetruck') {
    item.onInteract = () => {
      world.triggerWaterSalute();
      audio.playFireTruckWaterSalute();
      notifyTicker('🚒 機場消防分隊：美洲豹主力消防車已啟動高壓水砲，在 05L 跑道噴灑壯觀水門禮敬！');
    };
  }
});

let currentTimeMode = 'dusk';
let isRaining = false;

function applyEnvironment(mode) {
  currentTimeMode = mode;
  if (mode === 'day') {
    scene.background.setHex(0x6ea8dc);
    scene.fog.color.setHex(0x8ab8e6);
    scene.fog.density = isRaining ? 0.0038 : 0.0014;
    hemiLight.color.setHex(0xe0f2fe);
    hemiLight.groundColor.setHex(0x334155);
    hemiLight.intensity = 1.15;
    sunLight.color.setHex(0xfffbeb);
    sunLight.intensity = isRaining ? 1.2 : 2.5;
    sunLight.position.set(-70, 130, 85);
    skyOrbMat.color.setHex(0xfef08a);
    skyOrb.position.set(-180, 145, -110);
    renderer.toneMappingExposure = 1.08;
    world.dynamicParts.apronSpotlights.forEach(s => { s.intensity = 8; });
  } else if (mode === 'dusk') {
    scene.background.setHex(0x16263d);
    scene.fog.color.setHex(0x1d2e47);
    scene.fog.density = isRaining ? 0.0038 : 0.002;
    hemiLight.color.setHex(0x93c5fd);
    hemiLight.groundColor.setHex(0x1e293b);
    hemiLight.intensity = 0.85;
    sunLight.color.setHex(0xff9e5e);
    sunLight.intensity = isRaining ? 1.1 : 2.1;
    sunLight.position.set(-140, 52, 60);
    skyOrbMat.color.setHex(0xfb923c);
    skyOrb.position.set(-250, 52, -95);
    renderer.toneMappingExposure = 1.15;
    world.dynamicParts.apronSpotlights.forEach(s => { s.intensity = 55; });
  } else {
    scene.background.setHex(0x050b14);
    scene.fog.color.setHex(0x070f1c);
    scene.fog.density = isRaining ? 0.0042 : 0.0024;
    hemiLight.color.setHex(0x38bdf8);
    hemiLight.groundColor.setHex(0x090d16);
    hemiLight.intensity = 0.42;
    sunLight.color.setHex(0x64748b);
    sunLight.intensity = 0.45;
    sunLight.position.set(80, 110, -60);
    skyOrbMat.color.setHex(0xe2e8f0);
    skyOrb.position.set(190, 125, -140);
    renderer.toneMappingExposure = 1.24;
    world.dynamicParts.apronSpotlights.forEach(s => { s.intensity = 95; });
  }

  world.dynamicParts.pavementMats.forEach(mat => {
    mat.roughness = isRaining ? 0.22 : 0.75;
    mat.metalness = isRaining ? 0.35 : 0.1;
  });

  const visEl = document.getElementById('ui-vis');
  const windEl = document.getElementById('ui-wind');
  if (visEl) visEl.textContent = isRaining ? '4.2 KM RA' : '10.0 KM';
  if (windEl) windEl.textContent = isRaining ? '060° / 19 KT' : '050° / 12 KT';
}

applyEnvironment('dusk');

// ============================================================================
// 4. 建立 3D 浮動指標標籤與人物對話泡泡 DOM
// ============================================================================
const labelDomMap = new Map();

entities.floatingLabels.forEach(lbl => {
  const el = document.createElement('div');
  el.className = `world-label ${lbl.isPerson ? 'person-tag' : ''}`;
  el.innerHTML = `<span class="tag-dot"></span><span class="lbl-txt">${lbl.title}</span>`;
  el.addEventListener('click', async (e) => {
    e.stopPropagation();
    await audio.ensureOn();
    syncAudioButtonUI();
    const found = interactables.find(it => it.id === lbl.id);
    if (found) selectInteractable(found, true);
  });
  labelsLayer.appendChild(el);
  labelDomMap.set(lbl.id, { el, cfg: lbl, bubbleEl: null, bubbleTimer: 0 });
});

function showSpeechBubble(id, text) {
  const rec = labelDomMap.get(id);
  if (!rec) return;
  if (rec.bubbleEl) rec.bubbleEl.remove();
  const b = document.createElement('div');
  b.className = 'speech-pop';
  b.textContent = text;
  rec.el.appendChild(b);
  rec.bubbleEl = b;
  rec.bubbleTimer = 4.8;
}

const projVec = new THREE.Vector3();
function updateFloatingLabels(dt) {
  const halfW = window.innerWidth / 2;
  const halfH = window.innerHeight / 2;

  labelDomMap.forEach((rec) => {
    if (rec.bubbleTimer > 0) {
      rec.bubbleTimer -= dt;
      if (rec.bubbleTimer <= 0 && rec.bubbleEl) {
        rec.bubbleEl.remove();
        rec.bubbleEl = null;
      }
    }

    rec.cfg.target.getWorldPosition(projVec);
    projVec.y += rec.cfg.yOffset;
    const dist = camera.position.distanceTo(projVec);
    projVec.project(camera);

    if (projVec.z > 1 || dist > 245) {
      rec.el.style.display = 'none';
      return;
    }
    rec.el.style.display = 'inline-flex';
    const sx = projVec.x * halfW + halfW;
    const sy = -projVec.y * halfH + halfH;
    rec.el.style.left = `${sx}px`;
    rec.el.style.top = `${sy}px`;
  });
}

// ============================================================================
// 5. 平滑鏡頭飛行、回到全景與 10 大分區導覽
// ============================================================================
let camTween = null;
let trackedObject = null;

function flyCameraTo(destPos, destTarget, duration = 1.1) {
  trackedObject = null;
  camTween = {
    startPos: camera.position.clone(),
    startTarget: controls.target.clone(),
    endPos: destPos.clone(),
    endTarget: destTarget.clone(),
    elapsed: 0,
    duration
  };
}

controls.addEventListener('start', () => {
  camTween = null;
});

document.getElementById('btn-reset-panorama').addEventListener('click', () => {
  trackedObject = null;
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
  flyCameraTo(PANORAMA_VIEW.pos, PANORAMA_VIEW.target, 1.2);
  audio.playUiClick(620);
  notifyTicker('視角已平滑復位至國際機場 3D 全景鳥瞰模式。');
});

const PRESET_TO_FACILITY = {
  plaza: 'facility-fountain',
  foodcourt: 'facility-foodcourt',
  kidszone: 'facility-kidszone',
  skydeck: 'facility-skydeck',
  hotel: 'facility-hotel',
  mrt: 'facility-mrt',
  helipad: 'aircraft-heli',
  runway: 'facility-firetruck',
  green: 'facility-greenenergy'
};

document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const key = btn.dataset.cam;
    const preset = CAM_PRESETS[key];
    if (preset) {
      flyCameraTo(preset.pos, preset.target, 1.1);
      audio.playUiClick(700);
      const facId = PRESET_TO_FACILITY[key];
      if (facId) {
        const facItem = interactables.find(i => i.id === facId);
        // 桌機自動在側欄顯示該區儀表；手機保持乾淨視野不強行彈出遮擋
        if (facItem && !isMobileViewport()) {
          selectInteractable(facItem, false);
        } else if (facItem) {
          selectedItem = facItem;
          refreshInspectorUI();
        }
      }
    }
  });
});

// ============================================================================
// 6. Raycaster 3D 點擊互動與 RWD 目標遙測檢視面板
// ============================================================================
let selectedItem = null;
const raycaster = new THREE.Raycaster();
const pointerDownPos = new THREE.Vector2();
const pointerNDC = new THREE.Vector2();

const inspEmpty = document.getElementById('inspector-empty');
const inspContent = document.getElementById('inspector-content');
const inspCat = document.getElementById('insp-category');
const inspName = document.getElementById('insp-name');
const inspQuote = document.getElementById('insp-dialogue');
const inspMetrics = document.getElementById('insp-metrics');
const btnInspInteract = document.getElementById('btn-insp-interact');
const btnInspFocus = document.getElementById('btn-insp-focus');

function refreshInspectorUI() {
  if (!selectedItem) {
    inspEmpty.classList.remove('hidden');
    inspContent.classList.add('hidden');
    return;
  }
  inspEmpty.classList.add('hidden');
  inspContent.classList.remove('hidden');

  const details = selectedItem.getDetails();
  inspCat.textContent = selectedItem.category;
  inspName.textContent = selectedItem.name;
  inspQuote.textContent = details.dialogue;
  btnInspInteract.textContent = details.actionLabel || '執行互動';

  inspMetrics.innerHTML = details.metrics
    .map(m => `<div class="insp-kv"><span class="k">${m.k}</span><span class="v">${m.v}</span></div>`)
    .join('');
}

function selectInteractable(item, alsoTriggerAction = false) {
  selectedItem = item;
  labelDomMap.forEach((rec, id) => {
    rec.el.classList.toggle('selected', id === item.id);
  });

  if (isMobileViewport()) {
    document.body.classList.add('mobile-hide-left');
    document.body.classList.remove('mobile-hide-right');
  } else {
    document.body.classList.remove('hud-collapsed');
  }

  audio.playUiClick(760);

  if (alsoTriggerAction && item.onInteract) {
    item.onInteract(showSpeechBubble);
  }
  refreshInspectorUI();
}

btnInspInteract.addEventListener('click', async () => {
  if (!selectedItem) return;
  await audio.ensureOn();
  syncAudioButtonUI();
  if (selectedItem.onInteract) {
    selectedItem.onInteract(showSpeechBubble);
  }
  refreshInspectorUI();
});

btnInspFocus.addEventListener('click', () => {
  if (!selectedItem) return;
  audio.playUiClick(680);
  if (isMobileViewport()) {
    document.body.classList.add('mobile-hide-right');
  }
  if (selectedItem.trackTarget) {
    const targetWorld = new THREE.Vector3();
    selectedItem.trackTarget.getWorldPosition(targetWorld);
    targetWorld.y += 1.5;
    const desiredPos = targetWorld.clone().add(selectedItem.camOffset);
    flyCameraTo(desiredPos, targetWorld, 0.95);
    setTimeout(() => {
      trackedObject = selectedItem.trackTarget;
    }, 980);
  } else if (selectedItem.focusPos) {
    const desiredPos = selectedItem.focusPos.clone().add(selectedItem.camOffset);
    flyCameraTo(desiredPos, selectedItem.focusPos, 1.0);
  }
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos.set(e.clientX, e.clientY);
});

renderer.domElement.addEventListener('pointerup', async (e) => {
  const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (moveDist > 6) return;

  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);

  const meshes = interactables.map(it => it.mesh);
  const hits = raycaster.intersectObjects(meshes, true);
  if (hits.length > 0) {
    const hitObj = hits[0].object;
    const matched = interactables.find(it => it.mesh === hitObj || it.mesh.children.includes(hitObj));
    if (matched) {
      await audio.ensureOn();
      syncAudioButtonUI();
      selectInteractable(matched, true);
    }
  }
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (e.buttons !== 0) return;
  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const meshes = interactables.map(it => it.mesh);
  const hits = raycaster.intersectObjects(meshes, false);
  renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
});

// ============================================================================
// 7. 頂部 RWD 抽屜控制與左側 8 大全場域一鍵調度按鈕事件綁定
// ============================================================================
const btnAudio = document.getElementById('btn-audio');
const audioBtnText = document.getElementById('audio-btn-text');

function syncAudioButtonUI() {
  if (audio.enabled) {
    btnAudio.classList.remove('audio-off');
    btnAudio.classList.add('audio-on');
    audioBtnText.textContent = '音訊開啟';
  } else {
    btnAudio.classList.remove('audio-on');
    btnAudio.classList.add('audio-off');
    audioBtnText.textContent = '啟動音訊';
  }
}

btnAudio.addEventListener('click', async () => {
  await audio.toggle();
  syncAudioButtonUI();
});

document.getElementById('btn-mobile-fids').addEventListener('click', () => {
  document.body.classList.add('mobile-hide-right');
  document.body.classList.toggle('mobile-hide-left');
  audio.playUiClick(600);
});

document.getElementById('btn-toggle-hud').addEventListener('click', () => {
  if (isMobileViewport()) {
    document.body.classList.add('mobile-hide-left');
    document.body.classList.toggle('mobile-hide-right');
  } else {
    document.body.classList.toggle('hud-collapsed');
  }
  audio.playUiClick(580);
});

document.querySelectorAll('.panel-close-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.dataset.close === 'left') {
      document.body.classList.add('mobile-hide-left');
    } else {
      document.body.classList.add('mobile-hide-right');
    }
    audio.playUiClick(540);
  });
});

function closeMobileLeftDrawerAfterDispatch() {
  if (isMobileViewport()) {
    document.body.classList.add('mobile-hide-left');
  }
}

document.getElementById('btn-dispatch-flight').addEventListener('click', async () => {
  await audio.ensureOn();
  syncAudioButtonUI();
  closeMobileLeftDrawerAfterDispatch();
  entities.triggerJX802Departure();
  const jxItem = interactables.find(i => i.id === 'aircraft-jx802');
  if (jxItem && !isMobileViewport()) selectInteractable(jxItem, false);
});

document.getElementById('btn-heli-tour').addEventListener('click', async () => {
  await audio.ensureOn();
  syncAudioButtonUI();
  closeMobileLeftDrawerAfterDispatch();
  const heliItem = interactables.find(i => i.id === 'aircraft-heli');
  if (heliItem) {
    if (!isMobileViewport()) selectInteractable(heliItem, true);
    else heliItem.onInteract(showSpeechBubble);
  }
  flyCameraTo(CAM_PRESETS.helipad.pos, CAM_PRESETS.helipad.target, 0.95);
});

document.getElementById('btn-mrt-arrive').addEventListener('click', async () => {
  await audio.ensureOn();
  syncAudioButtonUI();
  closeMobileLeftDrawerAfterDispatch();
  const mrtItem = interactables.find(i => i.id === 'facility-mrt');
  if (mrtItem) {
    if (!isMobileViewport()) selectInteractable(mrtItem, true);
    else mrtItem.onInteract(showSpeechBubble);
  }
  flyCameraTo(CAM_PRESETS.mrt.pos, CAM_PRESETS.mrt.target, 1.05);
});

document.getElementById('btn-water-salute').addEventListener('click', async () => {
  await audio.ensureOn();
  syncAudioButtonUI();
  closeMobileLeftDrawerAfterDispatch();
  const ftItem = interactables.find(i => i.id === 'facility-firetruck');
  if (ftItem) {
    if (!isMobileViewport()) selectInteractable(ftItem, true);
    else ftItem.onInteract(showSpeechBubble);
  }
  flyCameraTo(CAM_PRESETS.runway.pos, CAM_PRESETS.runway.target, 1.05);
});

document.getElementById('btn-fountain-show').addEventListener('click', async () => {
  await audio.ensureOn();
  syncAudioButtonUI();
  closeMobileLeftDrawerAfterDispatch();
  const fntItem = interactables.find(i => i.id === 'facility-fountain');
  if (fntItem) {
    if (!isMobileViewport()) selectInteractable(fntItem, true);
    else fntItem.onInteract(showSpeechBubble);
  }
  flyCameraTo(CAM_PRESETS.plaza.pos, CAM_PRESETS.plaza.target, 1.05);
});

document.getElementById('btn-food-order').addEventListener('click', async () => {
  await audio.ensureOn();
  syncAudioButtonUI();
  closeMobileLeftDrawerAfterDispatch();
  const foodItem = interactables.find(i => i.id === 'facility-foodcourt');
  if (foodItem) {
    if (!isMobileViewport()) selectInteractable(foodItem, true);
    else foodItem.onInteract(showSpeechBubble);
  }
  flyCameraTo(CAM_PRESETS.foodcourt.pos, CAM_PRESETS.foodcourt.target, 1.05);
});

document.getElementById('btn-toggle-bridge').addEventListener('click', async () => {
  await audio.ensureOn();
  syncAudioButtonUI();
  closeMobileLeftDrawerAfterDispatch();
  entities.toggleBridgeA1();
});

document.getElementById('btn-pa-chime').addEventListener('click', async () => {
  await audio.ensureOn();
  syncAudioButtonUI();
  closeMobileLeftDrawerAfterDispatch();
  audio.playAirportChime();
  notifyTicker('航廈廣播 PA：叮－咚－噹－咚♪ 歡迎光臨免稅水舞廣場、2F 美食區、過境旅館、頂樓觀景台與機場捷運站！');
});

document.querySelectorAll('.env-btn[data-time]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.env-btn[data-time]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyEnvironment(btn.dataset.time);
    audio.playUiClick(640);
  });
});

const btnRain = document.getElementById('btn-rain');
btnRain.addEventListener('click', () => {
  isRaining = !isRaining;
  rainSystem.visible = isRaining;
  btnRain.classList.toggle('active', isRaining);
  applyEnvironment(currentTimeMode);
  audio.playUiClick(520);
  notifyTicker(isRaining ? '氣象觀測 METAR：機場開始降雨，跑道濕滑自動開啟高強度助航燈光。' : '氣象觀測 METAR：鋒面通過降雨停止，跑道恢復乾燥高能見度。');
});

// ============================================================================
// 8. 左側 UI FIDS 航班面板與右側 ASDE-X 場面監視雷達即時繪製
// ============================================================================
const fidsTbody = document.getElementById('fids-tbody');
const radarCanvas = document.getElementById('radar-canvas');
const radarCtx = radarCanvas.getContext('2d');
const uiClockEl = document.getElementById('ui-clock');

function renderUiFidsTable() {
  if (!fidsTbody) return;
  fidsTbody.innerHTML = entities.flightsList.map(f => {
    const cls = `status-${f.statusType}`;
    const clickable = (f.code === 'JX802' || f.code === 'BR198') ? 'clickable-row' : '';
    return `<tr class="${clickable}" data-flight="${f.code}">
      <td>${f.code}</td>
      <td>${f.city}</td>
      <td>${f.gate}</td>
      <td class="${cls}">${f.statusText}</td>
    </tr>`;
  }).join('');

  fidsTbody.querySelectorAll('tr.clickable-row').forEach(row => {
    row.addEventListener('click', () => {
      const code = row.dataset.flight.toLowerCase();
      const target = interactables.find(it => it.id === `aircraft-${code}`);
      if (target) {
        selectInteractable(target, false);
        btnInspFocus.click();
      }
    });
  });
}

function drawSurfaceRadar(elapsed) {
  const w = radarCanvas.width;
  const h = radarCanvas.height;
  const cx = w / 2;
  const cy = h / 2 - 4;

  radarCtx.fillStyle = '#04100c';
  radarCtx.fillRect(0, 0, w, h);

  radarCtx.strokeStyle = 'rgba(52, 211, 153, 0.22)';
  radarCtx.lineWidth = 1;
  [26, 54, 82].forEach(r => {
    radarCtx.beginPath();
    radarCtx.arc(cx, cy, r, 0, Math.PI * 2);
    radarCtx.stroke();
  });

  const mapX = x => cx + (x / 215) * (w * 0.46);
  const mapZ = z => cy + ((z - 10) / 110) * (h * 0.45);

  radarCtx.fillStyle = 'rgba(56, 189, 248, 0.25)';
  radarCtx.fillRect(mapX(-60), mapZ(-52), mapX(60) - mapX(-60), mapZ(-15) - mapZ(-52));

  radarCtx.strokeStyle = '#22c55e';
  radarCtx.lineWidth = 1;
  radarCtx.beginPath();
  radarCtx.arc(mapX(-90), mapZ(18), 4, 0, Math.PI * 2);
  radarCtx.stroke();

  radarCtx.strokeStyle = 'rgba(245, 183, 0, 0.45)';
  radarCtx.lineWidth = 1.5;
  radarCtx.beginPath();
  radarCtx.moveTo(mapX(-175), mapZ(33));
  radarCtx.lineTo(mapX(175), mapZ(33));
  radarCtx.stroke();

  radarCtx.strokeStyle = 'rgba(226, 232, 240, 0.75)';
  radarCtx.lineWidth = 4;
  radarCtx.beginPath();
  radarCtx.moveTo(mapX(-195), mapZ(62));
  radarCtx.lineTo(mapX(195), mapZ(62));
  radarCtx.stroke();

  const sweep = (elapsed * 1.9) % (Math.PI * 2);
  const grad = radarCtx.createRadialGradient(cx, cy, 2, cx, cy, 108);
  grad.addColorStop(0, 'rgba(52, 211, 153, 0.36)');
  grad.addColorStop(1, 'rgba(52, 211, 153, 0.0)');
  radarCtx.fillStyle = grad;
  radarCtx.beginPath();
  radarCtx.moveTo(cx, cy);
  radarCtx.arc(cx, cy, 108, sweep - 0.48, sweep);
  radarCtx.closePath();
  radarCtx.fill();

  radarCtx.strokeStyle = '#34d399';
  radarCtx.lineWidth = 1.5;
  radarCtx.beginPath();
  radarCtx.moveTo(cx, cy);
  radarCtx.lineTo(cx + Math.cos(sweep) * 108, cy + Math.sin(sweep) * 108);
  radarCtx.stroke();

  const wp = new THREE.Vector3();
  entities.radarBlips.forEach(b => {
    b.obj.getWorldPosition(wp);
    const rx = mapX(wp.x);
    const ry = mapZ(wp.z);
    if (rx < 4 || rx > w - 4 || ry < 4 || ry > h - 4) return;

    if (b.type === 'aircraft') {
      radarCtx.fillStyle = '#34d399';
      radarCtx.fillRect(rx - 3, ry - 3, 6, 6);
      radarCtx.font = 'bold 9px "JetBrains Mono", monospace';
      radarCtx.fillText(b.label, rx + 5, ry + 3);
    } else if (b.type === 'gse') {
      radarCtx.fillStyle = '#f5b700';
      radarCtx.beginPath();
      radarCtx.arc(rx, ry, 2.6, 0, Math.PI * 2);
      radarCtx.fill();
    } else {
      radarCtx.fillStyle = '#22d3ee';
      radarCtx.fillRect(rx - 1.5, ry - 1.5, 3, 3);
    }
  });
}

// ============================================================================
// 9. RWD 視窗尺寸與動態 FOV 自適應、主動畫迴圈
// ============================================================================
let wasMobileViewport = isMobileViewport();

window.addEventListener('resize', () => {
  const nowMobile = isMobileViewport();
  if (nowMobile && !wasMobileViewport) {
    document.body.classList.add('mobile-hide-left', 'mobile-hide-right');
  }
  wasMobileViewport = nowMobile;

  camera.fov = computeResponsiveFov();
  camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
let uiSyncAccum = 0;

function formatNowTime() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

renderUiFidsTable();
displays.fids.update(entities.flightsList, formatNowTime(), 0);
displays.vdgs.update('DOCKED OK', 0.0);
displays.foodCourt.update(0);
displays.skyDeck.update(entities.flightJX802, entities.flightBR198, world.dynamicParts.photoCount);
displays.hotel.update(world.dynamicParts.hotelSleepMode, 'SQ879 (19:40 GATE A4)');
displays.mrt.update(world.dynamicParts.mrtPhaseText, world.dynamicParts.mrtDoorOpen);

if (loaderBar) loaderBar.style.width = '100%';
setTimeout(() => {
  if (loadingOverlay) loadingOverlay.classList.add('fade-out');
}, 320);

const trackPosTmp = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  world.update(dt, elapsed);
  entities.update(dt, elapsed, camera.position);

  if (isRaining) {
    const arr = rainGeo.attributes.position.array;
    for (let i = 0; i < rainCount; i++) {
      arr[i * 3 + 1] -= dt * 52;
      arr[i * 3] += dt * 6;
      if (arr[i * 3 + 1] < 0) {
        arr[i * 3 + 1] = 92;
        arr[i * 3] = (Math.random() - 0.5) * 320;
      }
    }
    rainGeo.attributes.position.needsUpdate = true;
  }

  if (camTween) {
    camTween.elapsed += dt;
    const t = Math.min(1, camTween.elapsed / camTween.duration);
    const ease = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(camTween.startPos, camTween.endPos, ease);
    controls.target.lerpVectors(camTween.startTarget, camTween.endTarget, ease);
    if (t >= 1) camTween = null;
  } else if (trackedObject) {
    trackedObject.getWorldPosition(trackPosTmp);
    trackPosTmp.y += 1.6;
    controls.target.lerp(trackPosTmp, 0.12);
  }

  controls.update();

  displays.xray.update(elapsed);
  displays.towerRadar.update(elapsed);
  drawSurfaceRadar(elapsed);
  updateFloatingLabels(dt);

  uiSyncAccum += dt;
  if (uiSyncAccum >= 0.25) {
    uiSyncAccum = 0;
    const nowStr = formatNowTime();
    if (uiClockEl) uiClockEl.textContent = nowStr;
    displays.fids.update(entities.flightsList, nowStr, elapsed);
    displays.foodCourt.update(elapsed);
    displays.skyDeck.update(entities.flightJX802, entities.flightBR198, world.dynamicParts.photoCount);
    displays.hotel.update(world.dynamicParts.hotelSleepMode, 'SQ879 (19:40 GATE A4)');
    displays.mrt.update(world.dynamicParts.mrtPhaseText, world.dynamicParts.mrtDoorOpen);
    renderUiFidsTable();
    if (selectedItem) refreshInspectorUI();
  }

  renderer.render(scene, camera);
}

animate();
