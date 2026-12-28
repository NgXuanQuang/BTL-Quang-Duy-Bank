import * as THREE from 'three';

const textureCache = new Map();

export function createSignTexture(
  mainText,
  subText = '',
  {
    width = 1024,
    height = 256,
    bg = '#071228',
    border = '#d4af37',
    mainColor = '#f8fafc',
    subColor = '#38bdf8',
    fontSize = 68,
    subFontSize = 30,
  } = {}
) {
  const key = `sign|${mainText}|${subText}|${width}|${height}|${bg}|${border}|${mainColor}|${fontSize}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Sleek modern glass-navy metallic plaque
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#0a1933');
  grad.addColorStop(0.5, '#122952');
  grad.addColorStop(1, '#0a1933');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle modern architectural top highlight bar
  ctx.fillStyle = border;
  ctx.fillRect(0, 0, width, Math.max(6, height * 0.05));
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(0, 0, width, height * 0.46);

  ctx.strokeStyle = 'rgba(245, 208, 97, 0.55)';
  ctx.lineWidth = Math.max(3, height * 0.022);
  ctx.strokeRect(4, 4, width - 8, height - 8);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = mainColor;
  ctx.font = `800 ${fontSize}px "Be Vietnam Pro", "Segoe UI", sans-serif`;
  ctx.fillText(mainText, width / 2, subText ? height * 0.41 : height * 0.52, width - 56);

  if (subText) {
    ctx.shadowBlur = 4;
    ctx.fillStyle = subColor;
    ctx.font = `600 ${subFontSize}px "Be Vietnam Pro", "Segoe UI", sans-serif`;
    ctx.fillText(subText, width / 2, height * 0.74, width - 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

// Bright Luminous Italian Statuario Pearl-White Marble Floor
export function createMarbleFloorTexture(tint = '#f8fafd') {
  const key = `statuario|${tint}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 512, 512);

  // Soft pearlescent sheen clouds
  for (let i = 0; i < 20; i++) {
    const gx = (i * 97) % 512;
    const gy = (i * 131) % 512;
    const rad = 55 + (i % 4) * 35;
    const g = ctx.createRadialGradient(gx, gy, 5, gx, gy, rad);
    g.addColorStop(0, 'rgba(186, 206, 232, 0.11)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Delicate silver-blue & warm champagne Statuario veining
  for (let v = 0; v < 12; v++) {
    ctx.beginPath();
    ctx.strokeStyle = v % 3 === 0 ? 'rgba(212, 175, 55, 0.19)' : 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = v % 4 === 0 ? 2.0 : 1.0;
    const sy = (v * 43) % 512;
    ctx.moveTo(0, sy);
    ctx.bezierCurveTo(150, sy + ((v % 2 ? 1 : -1) * 44), 320, sy + ((v % 3 ? -1 : 1) * 48), 512, (sy + 32) % 512);
    ctx.stroke();
  }

  // Crisp ultra-thin modern rectified marble joints
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

// Modern Warm Honey-Oak Architectural Wood Parquet
export function createWoodFloorTexture(base = '#8d6644') {
  const key = `modernwood|${base}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 32;
  for (let row = 0; row < 16; row++) {
    const shade = (row * 17) % 5;
    const tones = ['#8f6946', '#9a734f', '#825d3c', '#a37b56', '#8a6441'];
    ctx.fillStyle = tones[shade];
    ctx.fillRect(0, row * plankH, 512, plankH - 1);

    ctx.strokeStyle = 'rgba(60, 38, 18, 0.14)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 3; g++) {
      ctx.beginPath();
      ctx.moveTo(0, row * plankH + g * 9 + 4);
      ctx.bezierCurveTo(170, row * plankH + g * 9 + 7, 340, row * plankH + g * 9 + 2, 512, row * plankH + g * 9 + 5);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(55, 34, 16, 0.32)';
    ctx.fillRect(0, (row + 1) * plankH - 1, 512, 1.2);
    const jointX = ((row * 173) % 380) + 60;
    ctx.fillRect(jointX, row * plankH, 1.2, plankH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

// Refined Corporate Woven Carpet Texture (for Finance, HR, Legal, Admin rooms)
export function createCarpetFloorTexture(base = '#cfd8e3', accent = '#b8c5d6') {
  const key = `carpet|${base}|${accent}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle woven fabric crosshatch
  ctx.fillStyle = accent;
  for (let y = 0; y < 256; y += 4) {
    for (let x = (y % 8 === 0 ? 0 : 2); x < 256; x += 6) {
      ctx.fillRect(x, y, 3, 2);
    }
  }

  // Carpet tile grid lines
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(1, 1, 126, 126);
  ctx.strokeRect(129, 1, 126, 126);
  ctx.strokeRect(1, 129, 126, 126);
  ctx.strokeRect(129, 129, 126, 126);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

// Realistic Financial Dashboard / Chart Monitor Texture (for Office Monitors, Boardroom 8K Wall & Emergency Room!)
export function createDashboardScreenTexture(mode = 'finance') {
  const key = `screen|${mode}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const isEmergency = mode === 'emergency';
  const isGold = mode === 'executive' || mode === 'payroll';

  ctx.fillStyle = isEmergency ? '#1c090c' : '#08142b';
  ctx.fillRect(0, 0, 512, 256);

  // Top Header Bar
  ctx.fillStyle = isEmergency ? '#7f1d1d' : '#102447';
  ctx.fillRect(0, 0, 512, 34);
  ctx.fillStyle = isGold ? '#f5d061' : isEmergency ? '#fca5a5' : '#38bdf8';
  ctx.font = '700 15px "Be Vietnam Pro", sans-serif';
  ctx.fillText(
    isEmergency
      ? 'DUY QUANG BANK • TRUNG TÂM ỨNG PHÓ KHẨN CẤP'
      : mode === 'payroll'
      ? 'DUY QUANG BANK • HỆ THỐNG TÍNH LƯƠNG C&B 32 NHÂN SỰ'
      : 'DUY QUANG BANK • CORE AI ANALYTICS LIVE',
    16,
    22
  );

  // KPI Mini Cards
  const kpis = isEmergency
    ? ['MỨC ĐỘ: CẢNH BÁO', 'AN NINH: 100%', 'CORE BANK: ỔN ĐỊNH']
    : ['DOANH THU: +18.4%', 'KPI TB: 96.2%', 'THANH KHOẢN: AN TOÀN'];
  kpis.forEach((lbl, idx) => {
    const x = 16 + idx * 162;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, 46, 150, 40);
    ctx.strokeStyle = isEmergency ? '#ef4444' : isGold ? '#d4af37' : '#0ea5e9';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, 46, 150, 40);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 12px "Be Vietnam Pro", sans-serif';
    ctx.fillText(lbl, x + 10, 71);
  });

  // Live Bar Chart (Left)
  const bars = [48, 72, 60, 92, 84, 110, 96, 122];
  bars.forEach((bh, i) => {
    ctx.fillStyle = isEmergency ? '#ef4444' : i % 2 === 0 ? '#0ea5e9' : '#d4af37';
    ctx.fillRect(22 + i * 26, 232 - bh, 18, bh);
  });

  // Live Line Graph (Right)
  ctx.strokeStyle = isEmergency ? '#fca5a5' : '#4ade80';
  ctx.lineWidth = 3;
  ctx.beginPath();
  [205, 185, 192, 160, 148, 155, 126, 118].forEach((py, i) => {
    const px = 260 + i * 32;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

// Realistic Travertine Stone Plaza Pavers
export function createPlazaTexture() {
  const key = 'travertine-plaza';
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ddd6c7';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      const n = ((x * 7 + y * 13) % 16) - 8;
      ctx.fillStyle = `rgb(${216 + n}, ${208 + n}, ${194 + n})`;
      ctx.fillRect(x + 1, y + 1, 62, 62);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function createBuildingWindowTexture(variant = 'blue', isNight = false) {
  const key = `win|${variant}|${isNight ? 'n' : 'd'}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const palettes = {
    blue: { base: isNight ? '#0a192f' : '#1b3d6b', lit: isNight ? '#93c5fd' : '#bae6fd', warm: '#fef3c7' },
    gold: { base: isNight ? '#1f180c' : '#4a3a1e', lit: isNight ? '#fde68a' : '#fef3c7', warm: '#fffbeb' },
    teal: { base: isNight ? '#082029' : '#154454', lit: isNight ? '#67e8f9' : '#a5f3fc', warm: '#fef9c3' },
    silver: { base: isNight ? '#131d31' : '#364861', lit: isNight ? '#e2e8f0' : '#dbeafe', warm: '#fef3c7' },
  };
  const pal = palettes[variant] || palettes.blue;

  ctx.fillStyle = pal.base;
  ctx.fillRect(0, 0, 256, 512);

  const rows = 24;
  const cols = 8;
  const cellW = 256 / cols;
  const cellH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const seed = (r * 37 + c * 17 + variant.length * 13) % 19;
      const litChance = isNight ? seed < 11 : seed < 15;
      if (litChance) {
        ctx.fillStyle = seed % 3 === 0 ? pal.warm : pal.lit;
        ctx.globalAlpha = isNight ? (0.45 + (seed % 5) * 0.11) : (0.35 + (seed % 4) * 0.12);
        ctx.fillRect(c * cellW + 4, r * cellH + 4, cellW - 8, cellH - 8);
      } else {
        ctx.fillStyle = '#030712';
        ctx.globalAlpha = 0.45;
        ctx.fillRect(c * cellW + 4, r * cellH + 4, cellW - 8, cellH - 8);
      }
    }
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = variant === 'gold' ? '#d4af37' : '#7dd3fc';
  ctx.globalAlpha = isNight ? 0.5 : 0.22;
  ctx.fillRect(0, 0, 4, 512);
  ctx.fillRect(252, 0, 4, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function createRoadTexture() {
  const key = 'road-asphalt';
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#242b38';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let i = 0; i < 400; i++) {
    ctx.fillRect((i * 53) % 256, (i * 97) % 256, 2, 2);
  }

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(10, 0, 5, 256);
  ctx.fillRect(241, 0, 5, 256);

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(123, 0, 3, 256);
  ctx.fillRect(130, 0, 3, 256);

  ctx.fillStyle = '#cbd5e1';
  for (let y = 10; y < 256; y += 44) {
    ctx.fillRect(66, y, 4, 22);
    ctx.fillRect(186, y, 4, 22);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

// Live Electronic Banking Exchange Rate & Interest Rate LED Board Texture
export function createExchangeRateBoardTexture() {
  const key = 'exchange-rate-board';
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#071329';
  ctx.fillRect(0, 0, 768, 384);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 760, 376);

  ctx.fillStyle = '#0e2245';
  ctx.fillRect(8, 8, 752, 58);
  ctx.fillStyle = '#f5d061';
  ctx.font = '800 26px "Be Vietnam Pro", sans-serif';
  ctx.fillText('DUY QUANG BANK • BẢNG TỶ GIÁ & LÃI SUẤT ĐIỆN TỬ', 26, 46);

  const rows = [
    ['USD / VND', '25.280', '25.450', 'Tiết kiệm 6 tháng', '5.8% / năm'],
    ['EUR / VND', '27.410', '27.820', 'Tiết kiệm 12 tháng', '6.8% / năm'],
    ['AED / VND', '6.850', '6.980', 'Tiết kiệm 24 tháng', '7.2% / năm'],
    ['GBP / VND', '31.920', '32.450', 'Gói VIP Diamond', '7.6% / năm'],
    ['JPY / VND', '164.5', '169.8', 'Vay Doanh nghiệp AI', '6.2% / năm'],
  ];

  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 18px "Be Vietnam Pro", sans-serif';
  ctx.fillText('NGOẠI TỆ', 28, 98);
  ctx.fillText('MUA VÀO', 180, 98);
  ctx.fillText('BÁN RA', 290, 98);
  ctx.fillText('SẢN PHẨM LÃI SUẤT', 410, 98);
  ctx.fillText('LÃI SUẤT', 630, 98);

  rows.forEach((r, idx) => {
    const y = 142 + idx * 46;
    ctx.fillStyle = idx % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(56,189,248,0.06)';
    ctx.fillRect(16, y - 26, 736, 38);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 19px "Be Vietnam Pro", sans-serif';
    ctx.fillText(r[0], 28, y);
    ctx.fillStyle = '#4ade80';
    ctx.fillText(r[1], 180, y);
    ctx.fillStyle = '#fde68a';
    ctx.fillText(r[2], 290, y);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(r[3], 410, y);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(r[4], 630, y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

// Corridor Architectural Wayfinding Totem Texture
export function createWayfindingTexture() {
  const key = 'corridor-wayfinding';
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#09162e';
  ctx.fillRect(0, 0, 512, 768);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 752);

  ctx.fillStyle = '#f5d061';
  ctx.font = '800 36px "Be Vietnam Pro", sans-serif';
  ctx.fillText('CHỈ DẪN KHU VỰC', 72, 86);

  const items = [
    ['↓  SẢNH LỄ TÂN & QUẦY GD', '#38bdf8'],
    ['←  PHÒNG KHÁCH VIP', '#f5d061'],
    ['→  QUẦY TƯ VẤN & ATM', '#38bdf8'],
    ['↑  KHU NGHIỆP VỤ (7 PHÒNG)', '#4ade80'],
    ['↑  KHU QUẢN TRỊ & AI (8 PHÒNG)', '#c084fc'],
    ['↑  BAN LÃNH ĐẠO & PHÒNG HỌP', '#fde68a'],
  ];
  items.forEach(([txt, col], idx) => {
    const y = 185 + idx * 92;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(28, y - 42, 456, 66);
    ctx.fillStyle = col;
    ctx.font = '700 24px "Be Vietnam Pro", sans-serif';
    ctx.fillText(txt, 46, y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

// Framed Luxury Abstract Gold-Navy Dubai Artwork Texture (Tranh treo tường)
export function createArtworkTexture(variant = 0) {
  const key = `art|${variant}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 384, 256);
  if (variant % 3 === 0) {
    g.addColorStop(0, '#0a1936');
    g.addColorStop(0.6, '#1c3b6b');
    g.addColorStop(1, '#d4af37');
  } else if (variant % 3 === 1) {
    g.addColorStop(0, '#1e293b');
    g.addColorStop(0.5, '#0c4a6e');
    g.addColorStop(1, '#38bdf8');
  } else {
    g.addColorStop(0, '#27190e');
    g.addColorStop(0.5, '#784c1c');
    g.addColorStop(1, '#f5d061');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 384, 256);

  // Stylized Dubai skyline silhouette & golden sun reflection
  ctx.fillStyle = 'rgba(245, 208, 97, 0.35)';
  ctx.beginPath();
  ctx.arc(285, 72, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(10, 18, 36, 0.72)';
  [24, 62, 108, 152, 198, 248, 304].forEach((bx, idx) => {
    const bh = 70 + ((idx * 37 + variant * 23) % 90);
    ctx.fillRect(bx, 256 - bh, 32, bh);
  });

  // Subtle gold brushwork streaks
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 210);
  ctx.bezierCurveTo(120, 185, 240, 230, 384, 195);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

// Luxury Flagship Bank Curtain-Wall Facade Texture (Deep Sapphire Glass + Champagne Mullions + Warm Office Interiors)
export function createBankFacadeTexture(isNight = false) {
  const key = `bank-facade|${isNight ? 'night' : 'day'}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Architectural dark sapphire-steel base
  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, isNight ? '#071226' : '#0f274a');
  bg.addColorStop(0.5, isNight ? '#0b1c38' : '#1b4172');
  bg.addColorStop(1, isNight ? '#08142a' : '#102b52');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 8;
  const cw = 512 / cols;
  const rh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    // Solid architectural stone/aluminum floor slab spandrel band
    ctx.fillStyle = isNight ? '#1e293b' : '#e2e8f0';
    ctx.fillRect(0, r * rh, 512, 11);
    ctx.fillStyle = '#c9a23f';
    ctx.fillRect(0, r * rh + 11, 512, 2.5);

    for (let c = 0; c < cols; c++) {
      const seed = (r * 17 + c * 31) % 11;
      const x = c * cw + 5;
      const y = r * rh + 16;
      const w = cw - 10;
      const h = rh - 20;

      // Sky-reflective glass pane gradient
      const paneGrad = ctx.createLinearGradient(x, y, x + w, y + h);
      if (isNight) {
        if (seed < 5) {
          paneGrad.addColorStop(0, '#fef08a');
          paneGrad.addColorStop(0.55, '#eab308');
          paneGrad.addColorStop(1, '#78350f');
        } else if (seed < 8) {
          paneGrad.addColorStop(0, '#7dd3fc');
          paneGrad.addColorStop(1, '#0c4a6e');
        } else {
          paneGrad.addColorStop(0, '#132a4f');
          paneGrad.addColorStop(1, '#09152b');
        }
      } else {
        if (seed < 3) {
          paneGrad.addColorStop(0, '#bae6fd');
          paneGrad.addColorStop(0.45, '#38bdf8');
          paneGrad.addColorStop(1, '#1e3a8a');
        } else if (seed < 7) {
          paneGrad.addColorStop(0, '#93c5fd');
          paneGrad.addColorStop(0.5, '#2563eb');
          paneGrad.addColorStop(1, '#0f274a');
        } else {
          paneGrad.addColorStop(0, '#e0f2fe');
          paneGrad.addColorStop(0.55, '#60a5fa');
          paneGrad.addColorStop(1, '#172554');
        }
      }
      ctx.fillStyle = paneGrad;
      ctx.fillRect(x, y, w, h);

      // Crisp diagonal sky reflection sheen
      ctx.fillStyle = isNight ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w * 0.65, y);
      ctx.lineTo(x, y + h * 0.72);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Vertical metallic champagne mullions
  ctx.fillStyle = isNight ? '#334155' : '#cbd5e1';
  for (let c = 0; c <= cols; c++) {
    ctx.fillRect(c * cw - 2, 0, 4, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

// Rooftop VIP Helipad Texture for Solid Bank Roof Deck
export function createHelipadTexture() {
  const key = 'helipad-dq';
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 512);

  // Outer safety ring
  ctx.strokeStyle = '#f5d061';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(256, 256, 214, 0, Math.PI * 2);
  ctx.stroke();

  // Inner subtle ring
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 256, 178, 0, Math.PI * 2);
  ctx.stroke();

  // Bold "H" emblem
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(172, 138, 38, 236);
  ctx.fillRect(302, 138, 38, 236);
  ctx.fillRect(172, 236, 168, 38);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

// Architectural Fluted Vertical Warm Oak Wood-Slat Panel Texture (Vách nan gỗ sồi cao cấp!)
export function createWoodSlatTexture() {
  const key = 'wood-slat-oak-fluted';
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep acoustic felt backing behind slats
  ctx.fillStyle = '#1f1610';
  ctx.fillRect(0, 0, 512, 512);

  const slatCount = 24;
  const pitch = 512 / slatCount;
  for (let i = 0; i < slatCount; i++) {
    const x = i * pitch + 2.5;
    const w = pitch - 6.5;
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    const toneShift = (i * 19) % 3;
    if (toneShift === 0) {
      g.addColorStop(0, '#7c5636');
      g.addColorStop(0.35, '#a87d56');
      g.addColorStop(0.8, '#8f6743');
      g.addColorStop(1, '#5e3f25');
    } else if (toneShift === 1) {
      g.addColorStop(0, '#745032');
      g.addColorStop(0.35, '#9f754f');
      g.addColorStop(0.8, '#87603e');
      g.addColorStop(1, '#583b22');
    } else {
      g.addColorStop(0, '#825b3a');
      g.addColorStop(0.35, '#b0845d');
      g.addColorStop(0.8, '#946b46');
      g.addColorStop(1, '#634227');
    }
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, w, 512);

    // Fine natural vertical oak wood grain streaks
    ctx.strokeStyle = 'rgba(55, 34, 16, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.4, 0);
    ctx.bezierCurveTo(x + w * 0.65, 170, x + w * 0.25, 340, x + w * 0.5, 512);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

// Shimmering Caustic Water Ripple Texture for Reflecting Pools & Indoor Water Island
export function createWaterRippleTexture() {
  const key = 'water-ripple-caustics';
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 512, 512);
  bg.addColorStop(0, '#0284c7');
  bg.addColorStop(0.5, '#0ea5e9');
  bg.addColorStop(1, '#0369a1');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Overlapping soft turquoise-white caustic rings & wave bands
  for (let i = 0; i < 42; i++) {
    const cx = (i * 113) % 512;
    const cy = (i * 179) % 512;
    const r = 24 + (i % 5) * 14;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(186, 230, 253, 0.28)' : 'rgba(224, 242, 254, 0.18)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 1.45, r * 0.65, (i % 4) * 0.35, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}
