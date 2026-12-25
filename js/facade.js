// 建築外牆貼圖：一張圖集，每一格代表「一個開間 × 一層樓」。
// 牆面是白底，顏色由每個開間自己的頂點色乘上去，所以同一張圖能變出一整排不同顏色的店屋。
import { canvasTexture } from './util.js';

const COLS = 8, ROWS = 4, S = 512, PX = 384; // 每格用 512 的座標畫，實際存成 384 像素
export const CELL = {
  G0: 0, // 0~15：十六種店面
  SU1: 16, SU2: 17, SU3: 18, SU4: 19, STOP: 20, MG: 21, MF1: 22, MF2: 23,
  MTOP: 24, HG: 25, HU: 26, PF: 27, PLAIN: 28, TW: 29, KW: 30,
};

// 店面清單：招牌上的字、馬來文小字、招牌底色、字色、店內樣式。店名是虛構的。
export const SHOPS = [
  ['福興茶室', 'KEDAI KOPI', '#b3261e', '#f7d774', 'kopitiam'],
  ['海源咖啡', 'KOPITIAM', '#1f5d3a', '#f4efe2', 'kopitiam'],
  ['永安藥行', 'KEDAI UBAT', '#f4efe2', '#b3261e', 'drawers'],
  ['新光五金', 'HARDWARE', '#22304d', '#f7d774', 'hardware'],
  ['合成布莊', 'TEKSTIL', '#2a5f9e', '#f7d774', 'cloth'],
  ['金龍金舖', 'KEDAI EMAS', '#c1241d', '#f7d774', 'gold'],
  ['大同雜貨', 'KEDAI RUNCIT', '#e0a11b', '#17110e', 'shelves'],
  ['砂州土產', 'KRAFTANGAN', '#6b4a2b', '#f4e6c8', 'craft'],
  ['古今古董', 'ANTIK', '#17110e', '#e0a11b', 'craft'],
  ['美華理髮', 'GUNTING RAMBUT', '#f4efe2', '#2a5f9e', 'barber'],
  ['文華書局', 'ALAT TULIS', '#1f5d3a', '#f7d774', 'shelves'],
  ['明星鐘錶', 'JAM & KACA MATA', '#3a3f45', '#f4efe2', 'shelves'],
  ['香香餅家', 'ROTI & KEK', '#d9792b', '#fff4dc', 'bakery'],
  ['迷你市場', 'MINI MARKET', '#f4efe2', '#1f7a3a', 'shelves'],
  ['榮記', '', '#8a8f94', '#2a2a2a', 'shutter'],
  ['發記', '', '#5a4a3a', '#e8dcc0', 'grille'],
];

// 這個開間開什麼店：同一棟樓的店面照一個打亂的順序輪下去，所以隔壁一定不一樣；約一成多關著門
const mix = (n) => { let h = (n | 0) + 0x9e3779b9; h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };
const STRIDES = [3, 5, 9, 11, 13];
export function shopForBay(seed, bay) {
  const c = mix(seed * 131 + bay * 7 + 1) % 100;
  if (c < 6) return 14;
  if (c < 12) return 15;
  const hs = mix(seed);
  return ((hs % 14) + bay * STRIDES[(hs >>> 8) % 5]) % 14;
}

// 回傳某一格的 UV 範圍 [u0, v0, u1, v1]
export function cellUV(i) {
  const cx = i % COLS, cy = Math.floor(i / COLS), padU = 2 / (COLS * PX), padV = 2 / (ROWS * PX);
  return [cx / COLS + padU, 1 - (cy + 1) / ROWS + padV, (cx + 1) / COLS - padU, 1 - cy / ROWS - padV];
}

const CJK = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Heiti TC", sans-serif';
const rnd = (a, b) => a + Math.random() * (b - a);

function plaster(g, x, y, w, h) {
  g.fillStyle = '#ffffff';
  g.fillRect(x, y, w, h);
  for (let i = 0; i < 200; i++) {
    g.fillStyle = `rgba(90,80,70,${Math.random() * 0.05})`;
    g.fillRect(x + Math.random() * w, y + Math.random() * h, 2 + Math.random() * 30, 1 + Math.random() * 3);
  }
  // 雨水留下的直向水痕
  for (let i = 0; i < 9; i++) {
    const sx = x + Math.random() * w;
    const gr = g.createLinearGradient(0, y, 0, y + h * 0.7);
    gr.addColorStop(0, 'rgba(70,64,58,0.17)'); gr.addColorStop(1, 'rgba(70,64,58,0)');
    g.fillStyle = gr;
    g.fillRect(sx, y, 3 + Math.random() * 6, h * 0.7);
  }
}

function shutterWindow(g, x, y, w, h, arched, open) {
  g.fillStyle = '#e9e4d8';
  g.fillRect(x - 7, y - 7, w + 14, h + 14);
  if (arched) { g.beginPath(); g.ellipse(x + w / 2, y - 4, w / 2 + 7, 26, 0, Math.PI, 0); g.fill(); }
  g.fillStyle = open ? '#1e2422' : '#5d6a66';
  g.fillRect(x, y, w, h);
  if (arched) { g.beginPath(); g.ellipse(x + w / 2, y, w / 2, 20, 0, Math.PI, 0); g.fill(); }
  if (open) {
    // 百葉窗往兩邊打開
    g.fillStyle = '#5d6a66';
    g.fillRect(x - 5, y, w * 0.24, h); g.fillRect(x + w * 0.76 + 5, y, w * 0.24, h);
    g.fillStyle = 'rgba(255,230,170,0.16)';
    g.fillRect(x + w * 0.26, y + h * 0.5, w * 0.48, h * 0.5);
  } else {
    g.fillStyle = 'rgba(20,24,24,0.55)';
    for (let yy = y + 5; yy < y + h - 3; yy += 9) g.fillRect(x + 3, yy, w - 6, 4);
    g.fillStyle = '#3b4441';
    g.fillRect(x + w / 2 - 2, y, 4, h);
  }
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.fillRect(x - 7, y + h + 7, w + 14, 5);
}

// ---------- 店內 ----------
const IN = { x: 84, y: 150, w: S - 168, h: S - 150 };
function interior(g, kind) {
  const { x, y, w, h } = IN;
  const warm = g.createLinearGradient(0, y, 0, y + h);
  warm.addColorStop(0, '#3a2c1f'); warm.addColorStop(1, '#5a452f');
  g.fillStyle = warm;
  g.fillRect(x, y, w, h);
  // 日光燈
  g.fillStyle = 'rgba(255,244,214,0.85)';
  g.fillRect(x + 40, y + 14, w - 80, 8);
  g.fillStyle = 'rgba(255,236,190,0.12)';
  g.fillRect(x, y + 22, w, 90);
  const shelfRows = (cols, palette, y0, y1, step) => {
    for (let yy = y0; yy < y1; yy += step) {
      g.fillStyle = '#2a1e14';
      g.fillRect(x + 8, yy + step - 8, w - 16, 6);
      for (let i = 0; i < cols; i++) {
        g.fillStyle = palette[Math.floor(Math.random() * palette.length)];
        const bw = (w - 24) / cols;
        g.fillRect(x + 12 + i * bw, yy + rnd(4, 14), bw - 3, step - rnd(14, 22));
      }
    }
  };
  if (kind === 'kopitiam') {
    // 地磚、圓桌、塑膠椅、飲料檔
    g.fillStyle = '#b9a98a';
    g.fillRect(x, y + h - 110, w, 110);
    g.strokeStyle = 'rgba(60,45,30,0.35)';
    for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(x + i * 44, y + h - 110); g.lineTo(x + i * 44 - 30, y + h); g.stroke(); }
    g.fillStyle = '#d9d2c2';
    g.fillRect(x + 12, y + 40, 120, 150);
    g.fillStyle = '#7a4a2a';
    g.fillRect(x + 12, y + 150, 120, 40);
    for (let i = 0; i < 5; i++) { g.fillStyle = ['#c1241d', '#e0a11b', '#f4efe2', '#2a5f9e', '#1f5d3a'][i]; g.fillRect(x + 20 + i * 22, y + 124, 14, 26); }
    for (const [tx, ty] of [[210, 250], [290, 300], [170, 320]]) {
      g.fillStyle = '#efe9dc';
      g.beginPath(); g.ellipse(x + tx, y + ty, 44, 12, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#8a8f94';
      g.fillRect(x + tx - 3, y + ty, 6, 46);
      for (const dx of [-52, 52]) { g.fillStyle = dx < 0 ? '#c1241d' : '#2a5f9e'; g.fillRect(x + tx + dx - 12, y + ty + 14, 24, 34); }
    }
  } else if (kind === 'drawers') {
    g.fillStyle = '#6b4226';
    g.fillRect(x + 8, y + 34, w - 16, 190);
    g.fillStyle = '#3d2413';
    for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) g.fillRect(x + 14 + c * 37, y + 40 + r * 30, 32, 25);
    g.fillStyle = '#e0a11b';
    for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) g.fillRect(x + 28 + c * 37, y + 50 + r * 30, 4, 4);
    g.fillStyle = '#8a5a35';
    g.fillRect(x + 8, y + 250, w - 16, 112);
    for (let i = 0; i < 6; i++) { g.fillStyle = ['#f4efe2', '#c1241d', '#e0a11b'][i % 3]; g.fillRect(x + 26 + i * 52, y + 222, 28, 30); }
  } else if (kind === 'hardware') {
    shelfRows(12, ['#8a8f94', '#c1241d', '#e0a11b', '#2a5f9e', '#3a3f45'], y + 34, y + 200, 56);
    g.fillStyle = '#9aa0a4';
    for (let i = 0; i < 7; i++) g.fillRect(x + 20 + i * 46, y + 220, 10, 140);
    for (const [bx, c] of [[40, '#2a5f9e'], [120, '#c1241d'], [200, '#1f7a3a'], [280, '#e0a11b']]) { g.fillStyle = c; g.fillRect(x + bx, y + 300, 54, 60); }
  } else if (kind === 'cloth') {
    const cols = ['#c1241d', '#e0a11b', '#2a5f9e', '#1f7a3a', '#8a3b8a', '#f4efe2', '#d9792b', '#17a2a2', '#b3261e', '#f2c6d0'];
    for (let i = 0; i < 14; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(x + 10 + i * 24, y + 36 + (i % 3) * 8, 20, 190); }
    for (let i = 0; i < 6; i++) { g.fillStyle = cols[(i * 3 + 1) % cols.length]; g.fillRect(x + 14 + i * 56, y + 250, 48, 110); }
  } else if (kind === 'gold') {
    g.fillStyle = '#7a1f1f';
    g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,236,190,0.9)';
    g.fillRect(x + 40, y + 14, w - 80, 8);
    for (let r = 0; r < 2; r++) {
      g.fillStyle = '#f4efe2';
      g.fillRect(x + 14, y + 60 + r * 150, w - 28, 96);
      g.fillStyle = '#e0a11b';
      for (let i = 0; i < 26; i++) g.fillRect(x + 22 + i * 12.5, y + 72 + r * 150 + (i % 4) * 16, 8, 8);
    }
  } else if (kind === 'craft') {
    const tan = ['#b98a55', '#8a5a35', '#d9b88a', '#6b4226', '#c9a16a'];
    for (let i = 0; i < 8; i++) { g.fillStyle = tan[i % 5]; g.beginPath(); g.ellipse(x + 30 + i * 42, y + 70 + (i % 2) * 34, 18, 26, 0, 0, Math.PI * 2); g.fill(); }
    for (let i = 0; i < 5; i++) { g.fillStyle = tan[(i + 2) % 5]; g.fillRect(x + 16 + i * 68, y + 160, 54, 76); g.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 0; k < 5; k++) g.fillRect(x + 16 + i * 68, y + 168 + k * 14, 54, 3); }
    for (let i = 0; i < 6; i++) { g.fillStyle = tan[(i + 1) % 5]; g.beginPath(); g.ellipse(x + 34 + i * 56, y + 320, 24, 34, 0, 0, Math.PI * 2); g.fill(); }
  } else if (kind === 'barber') {
    g.fillStyle = '#d9e2e6';
    g.fillRect(x, y, w, h);
    g.fillStyle = '#9ec3d4';
    g.fillRect(x + 30, y + 50, w - 60, 130);
    g.fillStyle = '#3a3f45';
    for (const cx of [x + 100, x + 240]) { g.fillRect(cx - 34, y + 220, 68, 90); g.fillRect(cx - 6, y + 310, 12, 46); }
    for (let i = 0; i < 9; i++) { g.fillStyle = ['#c1241d', '#f4efe2', '#2a5f9e'][i % 3]; g.fillRect(x + 6, y + 40 + i * 22, 14, 22); }
  } else if (kind === 'bakery') {
    g.fillStyle = '#f4e6c8';
    g.fillRect(x, y, w, h);
    shelfRows(10, ['#d9a14a', '#b9763a', '#e8c27a', '#8a5a35', '#f2d9a0'], y + 40, y + 250, 68);
    g.fillStyle = '#8a5a35';
    g.fillRect(x + 8, y + 262, w - 16, 100);
  } else {
    shelfRows(14, ['#c1241d', '#e0a11b', '#2a5f9e', '#1f7a3a', '#f4efe2', '#d9792b', '#8a3b8a', '#17a2a2'], y + 34, y + 250, 54);
    for (const [bx, c] of [[20, '#d9c9a0'], [110, '#c9b890'], [200, '#e0d2ac']]) { g.fillStyle = c; g.fillRect(x + bx, y + 280, 76, 80); }
  }
  // 門口兩側收起來的摺疊門
  g.fillStyle = '#4a3523';
  g.fillRect(x, y, 16, h);
  g.fillRect(x + w - 16, y, 16, h);
}

function shopGround(g, v) {
  const [name, sub, bg, fg, kind] = SHOPS[v];
  plaster(g, 0, 0, S, S);
  // 五腳基：兩根柱子中間是退進去的走廊
  g.fillStyle = '#1d1a17';
  g.fillRect(52, 112, S - 104, S - 112);
  if (kind === 'shutter') {
    g.fillStyle = '#868c91';
    g.fillRect(IN.x, IN.y, IN.w, IN.h);
    g.fillStyle = 'rgba(0,0,0,0.3)';
    for (let y = IN.y + 6; y < S; y += 14) g.fillRect(IN.x, y, IN.w, 3);
    g.fillStyle = 'rgba(60,40,20,0.25)';
    g.fillRect(IN.x, S - 60, IN.w, 60);
  } else if (kind === 'grille') {
    g.fillStyle = '#17130f';
    g.fillRect(IN.x, IN.y, IN.w, IN.h);
    g.strokeStyle = '#7a7468';
    g.lineWidth = 3;
    for (let x = IN.x; x <= IN.x + IN.w; x += 22) { g.beginPath(); g.moveTo(x, IN.y); g.lineTo(x, S); g.stroke(); }
    g.lineWidth = 2;
    for (let x = IN.x; x < IN.x + IN.w; x += 22) for (let y = IN.y; y < S; y += 44) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22, y + 22); g.lineTo(x, y + 44); g.stroke();
    }
  } else {
    interior(g, kind);
  }
  // 走廊天花板的陰影
  const sh = g.createLinearGradient(0, 112, 0, 190);
  sh.addColorStop(0, 'rgba(0,0,0,0.7)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sh;
  g.fillRect(52, 112, S - 104, 78);
  // 柱子
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 52, S);
  g.fillRect(S - 52, 0, 52, S);
  g.fillStyle = 'rgba(0,0,0,0.14)';
  g.fillRect(44, 112, 8, S - 112);
  g.fillRect(S - 52, 112, 8, S - 112);
  g.fillStyle = 'rgba(60,50,40,0.35)';
  g.fillRect(0, S - 46, 52, 46);
  g.fillRect(S - 52, S - 46, 52, 46);
  // 招牌：中文大字，下面一行馬來文
  g.fillStyle = bg;
  g.fillRect(60, 20, S - 120, 86);
  g.strokeStyle = fg;
  g.lineWidth = 4;
  g.strokeRect(66, 26, S - 132, 74);
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (sub) {
    g.font = `900 ${name.length > 2 ? 44 : 50}px ${CJK}`;
    g.fillText(name.split('').join(' '), S / 2, 54, S - 150);
    g.font = '700 20px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
    g.fillText(sub, S / 2, 86, S - 150);
  } else {
    g.font = `900 56px ${CJK}`;
    g.globalAlpha = 0.75;
    g.fillText(name.split('').join(' '), S / 2, 64);
    g.globalAlpha = 1;
  }
  g.fillStyle = 'rgba(0,0,0,0.3)';
  g.fillRect(0, 106, S, 7);
}

function shopUpper(g, variant) {
  plaster(g, 0, 0, S, S);
  g.fillStyle = 'rgba(0,0,0,0.1)';
  g.fillRect(0, S - 26, S, 26);
  g.fillStyle = '#ffffff';
  g.fillRect(0, S - 40, S, 14);
  g.fillRect(0, 0, 30, S);
  g.fillRect(S - 30, 0, 30, S);
  g.fillStyle = 'rgba(0,0,0,0.1)';
  g.fillRect(30, 0, 5, S);
  g.fillRect(S - 35, 0, 5, S);
  if (variant === 0) {
    for (const x of [70, 208, 346]) shutterWindow(g, x, 110, 96, 290, false, false);
  } else if (variant === 1) {
    for (const x of [96, 296]) shutterWindow(g, x, 130, 120, 270, true, false);
  } else if (variant === 2) {
    shutterWindow(g, 70, 110, 96, 290, false, true);
    shutterWindow(g, 208, 110, 96, 290, false, false);
    shutterWindow(g, 346, 110, 96, 290, false, true);
    // 窗外晾的衣服
    g.strokeStyle = '#6a6a6a'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(60, 418); g.lineTo(S - 60, 418); g.stroke();
    for (let i = 0; i < 6; i++) { g.fillStyle = ['#c1241d', '#f4efe2', '#2a5f9e', '#e0a11b', '#1f7a3a', '#f2c6d0'][i]; g.fillRect(78 + i * 62, 420, 40, 44); }
  } else {
    // 改建過的鋁窗
    g.fillStyle = '#d5d9dc';
    g.fillRect(64, 120, S - 128, 250);
    g.fillStyle = '#24343f';
    g.fillRect(72, 128, S - 144, 234);
    const gl = g.createLinearGradient(72, 128, S - 72, 362);
    gl.addColorStop(0, 'rgba(150,200,225,0.5)'); gl.addColorStop(1, 'rgba(30,50,70,0.1)');
    g.fillStyle = gl;
    g.fillRect(72, 128, S - 144, 234);
    g.fillStyle = '#d5d9dc';
    for (const x of [160, 252, 344]) g.fillRect(x, 128, 6, 234);
    g.fillRect(72, 200, S - 144, 5);
  }
  g.fillStyle = 'rgba(0,0,0,0.16)';
  g.fillRect(0, 0, S, 10);
}

function modernGround(g) {
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, S, S);
  g.fillStyle = '#1a2a34';
  g.fillRect(24, 110, S - 48, S - 110);
  const gl = g.createLinearGradient(0, 110, S, S);
  gl.addColorStop(0, 'rgba(140,190,215,0.5)'); gl.addColorStop(0.5, 'rgba(40,70,90,0.2)'); gl.addColorStop(1, 'rgba(140,190,215,0.35)');
  g.fillStyle = gl;
  g.fillRect(24, 110, S - 48, S - 110);
  g.fillStyle = '#c9ced2';
  for (const x of [24, 142, 260, 378, S - 34]) g.fillRect(x, 110, 10, S - 110);
  g.fillRect(24, 250, S - 48, 8);
  g.fillStyle = '#6a7278';
  g.fillRect(0, 86, S, 26);
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.fillRect(0, 112, S, 12);
}

function modernFloor(g, hotel) {
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, S, S);
  if (hotel) {
    for (const x of [44, 198, 352]) {
      g.fillStyle = '#22323d';
      g.fillRect(x, 96, 116, 300);
      const gl = g.createLinearGradient(x, 96, x + 116, 396);
      gl.addColorStop(0, 'rgba(150,200,225,0.55)'); gl.addColorStop(1, 'rgba(30,50,70,0.1)');
      g.fillStyle = gl;
      g.fillRect(x, 96, 116, 300);
      g.fillStyle = '#d5d9dc';
      g.fillRect(x + 56, 96, 5, 300);
      g.fillStyle = 'rgba(0,0,0,0.22)';
      g.fillRect(x - 6, 396, 128, 10);
    }
    g.fillStyle = 'rgba(0,0,0,0.12)';
    g.fillRect(0, S - 36, S, 36);
  } else {
    g.fillStyle = '#1d2f3b';
    g.fillRect(0, 90, S, 300);
    const gl = g.createLinearGradient(0, 90, S, 390);
    gl.addColorStop(0, 'rgba(160,205,228,0.6)'); gl.addColorStop(0.55, 'rgba(40,70,95,0.15)'); gl.addColorStop(1, 'rgba(150,200,225,0.4)');
    g.fillStyle = gl;
    g.fillRect(0, 90, S, 300);
    g.fillStyle = '#b9c1c7';
    for (let x = 0; x < S; x += 128) g.fillRect(x - 4, 90, 8, 300);
    g.fillStyle = 'rgba(0,0,0,0.14)';
    g.fillRect(0, 390, S, 12);
  }
}

function heritage(g, ground) {
  plaster(g, 0, 0, S, S);
  if (ground) {
    for (const x of [28, 276]) {
      g.fillStyle = '#211c18';
      g.fillRect(x, 190, 208, S - 190);
      g.beginPath(); g.ellipse(x + 104, 190, 104, 96, 0, Math.PI, 0); g.fill();
    }
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 28, S); g.fillRect(236, 0, 40, S); g.fillRect(S - 28, 0, 28, S);
    g.fillStyle = 'rgba(0,0,0,0.12)';
    g.fillRect(0, S - 30, S, 30);
    g.fillRect(0, 40, S, 10);
  } else {
    for (const x of [70, 300]) shutterWindow(g, x, 110, 140, 320, false, false);
    g.fillStyle = 'rgba(0,0,0,0.12)';
    g.fillRect(0, S - 22, S, 22);
    g.fillRect(0, 30, S, 8);
  }
}

function parkingFloor(g) {
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, S, S);
  g.fillStyle = '#17191b';
  g.fillRect(0, 70, S, 250);
  g.fillStyle = 'rgba(255,255,255,0.08)';
  g.fillRect(0, 240, S, 80);
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 26, S); g.fillRect(S - 26, 0, 26, S);
  g.fillStyle = 'rgba(0,0,0,0.16)';
  g.fillRect(0, 320, S, 10);
}

function temple(g) {
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, S, S);
  g.fillStyle = 'rgba(0,0,0,0.12)';
  g.fillRect(0, S - 70, S, 70);
  g.fillStyle = '#f2d06b';
  g.beginPath(); g.arc(S / 2, 250, 120, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#17110e';
  g.beginPath(); g.arc(S / 2, 250, 100, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#f2d06b';
  g.lineWidth = 10;
  for (let i = -2; i <= 2; i++) {
    g.beginPath(); g.moveTo(S / 2 + i * 38, 152); g.lineTo(S / 2 + i * 38, 348); g.stroke();
    g.beginPath(); g.moveTo(S / 2 - 98, 250 + i * 38); g.lineTo(S / 2 + 98, 250 + i * 38); g.stroke();
  }
  g.fillStyle = '#f2d06b';
  g.fillRect(0, 28, S, 22);
}

function kampung(g) {
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, S, S);
  g.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = 0; x < S; x += 36) g.fillRect(x, 0, 3, S - 130);
  g.fillStyle = '#e8e2d2';
  g.fillRect(150, 86, 212, 170);
  g.fillStyle = '#2a3337';
  g.fillRect(162, 98, 188, 146);
  g.fillStyle = '#e8e2d2';
  g.fillRect(252, 98, 8, 146);
  g.fillStyle = 'rgba(160,200,215,0.3)';
  g.fillRect(162, 98, 90, 146);
  g.fillStyle = '#1b1815';
  g.fillRect(0, S - 130, S, 130);
  g.fillStyle = '#6a5a48';
  for (const x of [20, 240, S - 50]) g.fillRect(x, S - 130, 30, 130);
  g.fillStyle = 'rgba(0,0,0,0.3)';
  g.fillRect(0, S - 138, S, 8);
}

export function makeFacadeAtlas() {
  const draw = [];
  for (let v = 0; v < 16; v++) draw.push((g) => shopGround(g, v));
  draw.push((g) => shopUpper(g, 0), (g) => shopUpper(g, 1), (g) => shopUpper(g, 2), (g) => shopUpper(g, 3));
  draw.push((g) => { plaster(g, 0, 0, S, S); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, S - 60, S, 16); });
  draw.push(modernGround, (g) => modernFloor(g, false), (g) => modernFloor(g, true));
  draw.push((g) => { plaster(g, 0, 0, S, S); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(0, S - 40, S, 12); });
  draw.push((g) => heritage(g, true), (g) => heritage(g, false), parkingFloor, (g) => plaster(g, 0, 0, S, S), temple, kampung);
  const tex = canvasTexture(COLS * PX, ROWS * PX, (g) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, COLS * PX, ROWS * PX);
    draw.forEach((fn, i) => {
      g.save();
      g.translate((i % COLS) * PX, Math.floor(i / COLS) * PX);
      g.beginPath(); g.rect(0, 0, PX, PX); g.clip();
      g.scale(PX / S, PX / S);
      fn(g);
      g.restore();
    });
  });
  tex.anisotropy = 8;
  return tex;
}
