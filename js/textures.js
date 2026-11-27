import * as THREE from 'three';

// 建立跑道鋪面與 05L / 23R 精密標線貼圖
export function createRunwayTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1e242b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const v = 26 + Math.floor(Math.random() * 20);
    ctx.fillStyle = `rgb(${v},${v + 3},${v + 6})`;
    ctx.fillRect(x, y, 3, 2);
  }

  // 輪胎降落摩擦黑痕
  ctx.fillStyle = 'rgba(8, 10, 13, 0.42)';
  ctx.fillRect(220, 140, 420, 75);
  ctx.fillRect(220, 295, 420, 75);
  ctx.fillRect(1400, 140, 420, 75);
  ctx.fillRect(1400, 295, 420, 75);

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 18, canvas.width, 10);
  ctx.fillRect(0, canvas.height - 28, canvas.width, 10);

  for (let i = 0; i < 8; i++) {
    const y = 52 + i * 52;
    if (i === 3 || i === 4) continue;
    ctx.fillRect(42, y, 95, 26);
    ctx.fillRect(canvas.width - 137, y, 95, 26);
  }
  ctx.fillRect(42, 62, 95, 26);
  ctx.fillRect(42, canvas.height - 88, 95, 26);
  ctx.fillRect(canvas.width - 137, 62, 95, 26);
  ctx.fillRect(canvas.width - 137, canvas.height - 88, 95, 26);

  for (let x = 280; x < canvas.width - 280; x += 110) {
    ctx.fillRect(x, canvas.height / 2 - 5, 62, 10);
  }

  ctx.fillRect(360, 105, 130, 44);
  ctx.fillRect(360, canvas.height - 149, 130, 44);
  ctx.fillRect(canvas.width - 490, 105, 130, 44);
  ctx.fillRect(canvas.width - 490, canvas.height - 149, 130, 44);

  ctx.save();
  ctx.translate(205, canvas.height / 2);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 58px "Chakra Petch", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('05L', 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(canvas.width - 205, canvas.height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 58px "Chakra Petch", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('23R', 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 建立航廈室內拋光石英地磚貼圖
export function createTerminalFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#cfd8e3';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#b4c1d0';
  ctx.lineWidth = 2;
  const step = 64;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }

  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 248, 512, 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 建立觀景台戶外溫潤柚木地板貼圖
export function createWoodDeckTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#7c4d2b';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? '#8a5632' : '#6f4324';
    ctx.fillRect(0, y, 512, 30);
    ctx.fillStyle = '#3e2412';
    ctx.fillRect(0, y + 30, 512, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 建立民航客機機身塗裝與發光客艙窗貼圖
export function createAircraftWindowsTexture(stripeColor = '#0ea5e9', accentColor = '#f59e0b') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 1024, 256);

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 172, 1024, 84);

  ctx.fillStyle = stripeColor;
  ctx.fillRect(0, 136, 1024, 16);
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 152, 1024, 7);

  for (let x = 90; x < 920; x += 18) {
    if (Math.abs(x - 162) < 16 || Math.abs(x - 504) < 16 || Math.abs(x - 846) < 16) {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 6, 92, 14, 38);
      continue;
    }
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.roundRect(x, 104, 8, 13, 3);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 3D 場景內巨型動態航班資訊顯示板 (FIDS CanvasTexture)
export class FidsBoardDisplay {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024;
    this.canvas.height = 512;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.scrollOffset = 0;
  }

  update(flights, timeStr, elapsed) {
    const ctx = this.ctx;
    ctx.fillStyle = '#070e17';
    ctx.fillRect(0, 0, 1024, 512);

    ctx.fillStyle = '#f5b700';
    ctx.fillRect(0, 0, 1024, 68);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 32px "Noto Sans TC", sans-serif';
    ctx.fillText('✈ 出入境即時航班資訊 DEPARTURES & ARRIVALS', 26, 45);
    ctx.font = 'bold 30px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(timeStr, 996, 45);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 22px "Noto Sans TC", monospace';
    ctx.fillText('航班 FLIGHT', 28, 110);
    ctx.fillText('航點 DESTINATION', 225, 110);
    ctx.fillText('時間 TIME', 540, 110);
    ctx.fillText('登機門 GATE', 700, 110);
    ctx.fillText('狀態 REMARKS', 850, 110);

    ctx.strokeStyle = 'rgba(245, 183, 0, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 124);
    ctx.lineTo(1004, 124);
    ctx.stroke();

    flights.forEach((f, idx) => {
      const y = 172 + idx * 58;
      if (idx % 2 === 0) {
        ctx.fillStyle = 'rgba(30, 41, 59, 0.42)';
        ctx.fillRect(18, y - 36, 988, 50);
      }

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 27px "JetBrains Mono", monospace';
      ctx.fillText(f.code, 28, y);

      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 25px "Noto Sans TC", sans-serif';
      ctx.fillText(f.city, 225, y);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '25px "JetBrains Mono", monospace';
      ctx.fillText(f.time, 540, y);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 26px "JetBrains Mono", monospace';
      ctx.fillText(f.gate, 718, y);

      const blink = Math.sin(elapsed * 5) > -0.2;
      let statusColor = '#34d399';
      if (f.statusType === 'taxi') statusColor = '#f5b700';
      if (f.statusType === 'takeoff') statusColor = '#22d3ee';
      if (f.statusType === 'landing') statusColor = '#fb923c';

      ctx.fillStyle = blink ? statusColor : 'rgba(255,255,255,0.35)';
      ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
      ctx.fillText(f.statusText, 850, y);
    });

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 462, 1024, 50);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '21px "Noto Sans TC", sans-serif';
    this.scrollOffset = (elapsed * 75) % 1560;
    const msg = '2F 寰宇美食廣場、星辰過境旅館與 RF 頂樓賞機觀景台全天候開放 · 1F 西側設有航空主題兒童遊樂區 · 祝您旅途愉快 ';
    ctx.fillText(msg + msg, 1024 - this.scrollOffset, 494);

    this.texture.needsUpdate = true;
  }
}

// 3D 停機坪自動泊位引導顯示器 (VDGS)
export class VdgsDisplay {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 256;
    this.canvas.height = 384;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
  }

  update(phaseText, distMeters, aircraftType = 'A350-900') {
    const ctx = this.ctx;
    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, 0, 256, 384);

    ctx.strokeStyle = '#f5b700';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 244, 372);

    ctx.fillStyle = '#f5b700';
    ctx.font = 'bold 34px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GATE A1', 128, 52);

    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.fillText(aircraftType, 128, 92);

    ctx.fillStyle = distMeters <= 0.5 ? '#ef4444' : '#34d399';
    ctx.fillRect(48, 126, 160, 14);
    ctx.fillRect(120, 140, 16, 140);

    const progress = Math.max(0, Math.min(1, 1 - distMeters / 25));
    ctx.fillStyle = '#f5b700';
    const barH = Math.floor(progress * 130);
    ctx.fillRect(114, 280 - barH, 28, barH);

    ctx.fillStyle = distMeters <= 0.5 ? '#34d399' : '#fde047';
    ctx.font = 'bold 30px "JetBrains Mono", monospace';
    ctx.fillText(phaseText, 128, 326);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '22px "JetBrains Mono", monospace';
    ctx.fillText(`${distMeters.toFixed(1)} M`, 128, 360);

    this.texture.needsUpdate = true;
  }
}

// 3D 安檢機 X 光透視螢幕
export class XrayDisplay {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 256;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
  }

  update(elapsed) {
    const ctx = this.ctx;
    ctx.fillStyle = '#071318';
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
    }
    for (let y = 0; y < 256; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }

    const bagX = 512 - ((elapsed * 65) % 660);
    ctx.strokeStyle = '#fb923c';
    ctx.fillStyle = 'rgba(251, 146, 60, 0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bagX, 55, 150, 115, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(56, 189, 248, 0.65)';
    ctx.fillRect(bagX + 20, 72, 74, 52);
    ctx.fillStyle = 'rgba(52, 211, 153, 0.75)';
    ctx.beginPath();
    ctx.arc(bagX + 116, 118, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(256, 0);
    ctx.lineTo(256, 256);
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.fillText('X-RAY CH-01 : CLEAR [OK]', 16, 30);

    this.texture.needsUpdate = true;
  }
}

// 塔台室內 360 度場面雷達螢幕貼圖
export class TowerRadarScreen {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 256;
    this.canvas.height = 256;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
  }

  update(elapsed) {
    const ctx = this.ctx;
    ctx.fillStyle = '#03120e';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(52, 211, 153, 0.4)';
    ctx.lineWidth = 2;
    [36, 72, 108].forEach(r => {
      ctx.beginPath(); ctx.arc(128, 128, r, 0, Math.PI * 2); ctx.stroke();
    });

    const ang = elapsed * 2.2;
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos(ang) * 112, 128 + Math.sin(ang) * 112);
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.fillRect(88, 96, 7, 7);
    ctx.fillRect(156, 148, 7, 7);

    this.texture.needsUpdate = true;
  }
}

// 新增 1：2F 寰宇美食廣場 3D 數位點餐與即時取餐叫號顯示器
export class FoodCourtDisplay {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 256;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.orderNum = 108;
  }

  bumpOrder() {
    this.orderNum++;
  }

  update(elapsed) {
    const ctx = this.ctx;
    ctx.fillStyle = '#18100c';
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = '#ea580c';
    ctx.fillRect(0, 0, 512, 48);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
    ctx.fillText('🍜 2F 寰宇美食廣場 GOURMET HALL', 16, 33);

    // 三大櫃位菜單與價格
    const items = [
      { name: '台灣紅燒半筋半肉牛肉麵', wait: '3 MIN', tag: '人氣 #1' },
      { name: '極上鮭魚鮪魚迴轉壽司盛合', wait: '即取', tag: '新鮮直送' },
      { name: '拿坡里窯烤瑪格麗特披薩', wait: '5 MIN', tag: '現烤出爐' }
    ];
    items.forEach((it, i) => {
      const y = 84 + i * 42;
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 19px "Noto Sans TC", sans-serif';
      ctx.fillText(it.name, 18, y);
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 18px "JetBrains Mono", monospace';
      ctx.fillText(it.wait, 315, y);
      ctx.fillStyle = '#fb923c';
      ctx.fillText(it.tag, 405, y);
    });

    // 底部閃爍取餐叫號列
    ctx.fillStyle = '#291811';
    ctx.fillRect(0, 200, 512, 56);
    const pulse = Math.sin(elapsed * 6) > 0;
    ctx.fillStyle = pulse ? '#facc15' : '#ffffff';
    ctx.font = 'bold 24px "JetBrains Mono", "Noto Sans TC", sans-serif';
    ctx.fillText(`🔔 請取餐號 #A${this.orderNum} · 機器人派送中`, 20, 236);

    this.texture.needsUpdate = true;
  }
}

// 新增 2：RF 頂樓賞機觀景台 3D 航機即時識別導覽屏 (SkyDeck Spotter Screen)
export class SkyDeckDisplay {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 256;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
  }

  update(jxFlight, brFlight, photoCount) {
    const ctx = this.ctx;
    ctx.fillStyle = '#061423';
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, 512, 48);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 23px "Noto Sans TC", sans-serif';
    ctx.fillText('🔭 SKYDECK 頂樓賞機即時航情導覽', 16, 33);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.fillText(`JX802 [A350-900]  ${Math.round(jxFlight.speedKts)} KT`, 18, 92);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 19px "Noto Sans TC", sans-serif';
    ctx.fillText(`狀態：${jxFlight.statusText} (推薦焦段 200-400mm)`, 18, 122);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.fillText(`BR198 [B787-10]   ${Math.round(brFlight.speedKts)} KT`, 18, 168);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 19px "Noto Sans TC", sans-serif';
    ctx.fillText(`狀態：${brFlight.statusText}`, 18, 198);

    ctx.fillStyle = '#0c233c';
    ctx.fillRect(0, 214, 512, 42);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '18px "Noto Sans TC", monospace';
    ctx.fillText(`📷 今日觀景台航迷快門捕捉累計：${photoCount} 張`, 18, 241);

    this.texture.needsUpdate = true;
  }
}

// 新增 3：2F 星辰過境旅館 3D 智慧太空艙房況與航班喚醒顯示屏
export class TransitHotelDisplay {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 256;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
  }

  update(sleepMode, wakeTimeStr) {
    const ctx = this.ctx;
    ctx.fillStyle = '#090d1f';
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = '#4f46e5';
    ctx.fillRect(0, 0, 512, 48);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 23px "Noto Sans TC", sans-serif';
    ctx.fillText('🛌 星辰過境旅館 STARLIGHT TRANSIT HOTEL', 16, 33);

    ctx.fillStyle = '#a5b4fc';
    ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
    ctx.fillText('太空靜音睡眠艙空位：04 / 12 艙可立即入住', 18, 92);
    ctx.fillText('機坪全景商務套房  ：02 間空房 · 獨立淋浴間就緒', 18, 130);

    ctx.fillStyle = sleepMode ? '#38bdf8' : '#fde047';
    ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
    ctx.fillText(`艙內光療模式：${sleepMode ? '深層舒眠星空藍光 (26 dB 靜音)' : '晨間活力柔暖日光'}`, 18, 174);

    ctx.fillStyle = '#141b38';
    ctx.fillRect(0, 206, 512, 50);
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 20px "JetBrains Mono", "Noto Sans TC", sans-serif';
    ctx.fillText(`⏰ 自動登機喚醒同步：${wakeTimeStr}`, 18, 238);

    this.texture.needsUpdate = true;
  }
}

// 新增 4：陸側高架機場捷運站 3D 列車動態到站顯示器 (Airport Express MRT Display)
export class MrtStationDisplay {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 192;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
  }

  update(phaseText, doorOpen) {
    const ctx = this.ctx;
    ctx.fillStyle = '#0f0720';
    ctx.fillRect(0, 0, 512, 192);

    ctx.fillStyle = '#7e22ce';
    ctx.fillRect(0, 0, 512, 46);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px "Noto Sans TC", sans-serif';
    ctx.fillText('🚆 桃園機場捷運 AIRPORT EXPRESS · A12 航廈站', 14, 31);

    ctx.fillStyle = '#e9d5ff';
    ctx.font = 'bold 21px "Noto Sans TC", sans-serif';
    ctx.fillText('往 台北車站 Taipei Main Sta. (直達車 35分)', 16, 86);

    ctx.fillStyle = doorOpen ? '#34d399' : '#facc15';
    ctx.font = 'bold 24px "Noto Sans TC", monospace';
    ctx.fillText(`列車狀態：${phaseText}`, 16, 128);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '18px "Noto Sans TC", sans-serif';
    ctx.fillText('預辦登機 In-Town Check-in 行李直掛同步運作中', 16, 168);

    this.texture.needsUpdate = true;
  }
}

