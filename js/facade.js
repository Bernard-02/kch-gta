// 建築外牆貼圖：一張圖集，每一格代表「一個開間 × 一層樓」。
// 牆面是白底，顏色由每個開間自己的頂點色乘上去，所以同一張圖能變出一整排不同顏色的店屋。
import { canvasTexture } from './util.js';

const COLS = 4, ROWS = 4, S = 512, PX = 512;
// 店屋臨街的那一面有自己的立體做法（見 shophouse.js），這張圖集給其他牆面用
export const CELL = {
  SU1: 0, SU2: 1, SU3: 2, SU4: 3, SBK: 4, MG: 5, MF1: 6, MF2: 7,
  MTOP: 8, HG: 9, HU: 10, PF: 11, PLAIN: 12, TW: 13, KW: 14, STOP: 15,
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

// ---------- 真實的店（tools/build_shops.py → data/shops.json）----------
// 使用者 2026-12-27 決定招牌用真店名、外觀六成像就好：名字是真的。沿街抄過的（tools/shops_street.json，2026-12-28）底色和字色照實際的招牌（p.bg、p.fg），其他的照店的類型配；
// 連鎖店也只有字、沒有標誌。真實的店接在上面十六種後面（SHOPS[REAL0 + k]），多兩欄：[5] 店內借用哪一種、[6] 中文名。
export const REAL0 = 16;
const REAL_STYLE = { food: 'kopitiam', cafe: 'kopitiam', bar: 'kopitiam', lodging: 'drawers', mart: 'shelves', gold: 'gold', bakery: 'bakery', hair: 'barber', pharma: 'drawers', hardware: 'hardware', cloth: 'cloth', gift: 'craft', books: 'shelves' };
const REAL_PAL = { // [底色, 字色]，同一類輪著用
  food: [['#b3261e', '#f7d774'], ['#f4efe2', '#b3261e'], ['#1f5d3a', '#f4efe2'], ['#e0a11b', '#17110e'], ['#7a1f1f', '#f4e6c8'], ['#c9682b', '#fff4dc']],
  cafe: [['#3b2a20', '#f1d9b0'], ['#1f5d3a', '#f7d774'], ['#f4efe2', '#3b2a20'], ['#22304d', '#f4efe2'], ['#c9682b', '#fff4dc'], ['#6b4a2b', '#f4e6c8']],
  bar: [['#17110e', '#e0a11b'], ['#22304d', '#f7d774'], ['#5a1820', '#f4e6c8']],
  lodging: [['#22304d', '#f7d774'], ['#f4efe2', '#22304d'], ['#1f5d3a', '#f4efe2'], ['#5a1820', '#f7d774'], ['#3a3f45', '#f4efe2']],
  mart: [['#f4efe2', '#1f7a3a'], ['#1f5d3a', '#f4efe2'], ['#d9792b', '#fff4dc']],
  gold: [['#c1241d', '#f7d774'], ['#17110e', '#e0a11b']],
  bank: [['#f4efe2', '#2a5f9e'], ['#22304d', '#f4efe2'], ['#8a1c1c', '#f4efe2']],
  other: [['#2a5f9e', '#f4efe2'], ['#f4efe2', '#2a5f9e'], ['#3a3f45', '#f4efe2'], ['#6b4a2b', '#f4e6c8'], ['#f4efe2', '#b3261e'], ['#1f7a6a', '#f4efe2']],
};
// 抄回來的招牌顏色是從街景量的，有些底色和字色太接近（反光、褪色）：把字往深或往淺推，看得清楚為止
function readable(bg, fg) {
  const v = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), lum = (c) => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255, b = v(bg), lb = lum(b);
  let f = v(fg || (lb > 0.5 ? '#231f1c' : '#f4efe2'));
  const to = lum(f) >= lb && lb < 0.72 ? 255 : 0;
  for (let k = 0; k < 8 && Math.abs(lum(f) - lb) < 0.34; k++) f = f.map((x) => x + (to - x) * 0.22);
  return [bg, '#' + f.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('')];
}
// 把整理好的清單接到 SHOPS 後面；回傳每一筆在 SHOPS 裡的位置。最多放得下 RCAP 家
export function addRealShops(list) {
  const base = (style) => Math.max(0, SHOPS.findIndex((sh, i) => i < REAL0 && sh[4] === style));
  return list.slice(0, RCAP).map((p, k) => {
    const pal = REAL_PAL[p.t] || REAL_PAL.other, [bg, fg] = p.bg ? readable(p.bg, p.fg) : pal[mix(k * 7919 + p.n.length * 131) % pal.length], style = REAL_STYLE[p.t] || 'shelves';
    SHOPS.push([p.n, p.sub || '', bg, fg, style, base(style), p.z || '']);
    return SHOPS.length - 1;
  });
}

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

// ---------- 店內（後牆）：昏暗的室內，只有日光燈附近亮一點 ----------
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.min(255, (n >> 16) * k) | 0},${Math.min(255, ((n >> 8) & 255) * k) | 0},${Math.min(255, (n & 255) * k) | 0})`; };
// 一件貨品：左亮右暗、底下一道影子、有的貼一張標籤
function good(g, x, y, w, h, col, label) {
  const k = rnd(0.62, 1);
  g.fillStyle = shade(col, k); g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,240,210,0.16)'; g.fillRect(x, y, Math.max(1, w * 0.2), h);
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.fillRect(x + w * 0.72, y, w * 0.28, h);
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x, y + h - 2, w, 2);
  if (label && w > 9 && h > 12) { g.fillStyle = 'rgba(238,228,204,0.75)'; g.fillRect(x + w * 0.16, y + h * 0.36, w * 0.6, h * 0.3); g.fillStyle = 'rgba(60,40,30,0.6)'; g.fillRect(x + w * 0.24, y + h * 0.46, w * 0.42, 2); }
}
const MIX = ['#a8332a', '#b98a2e', '#35608e', '#39764a', '#cfc6b2', '#a8642f', '#6b4a70', '#3a7f80', '#8c8474', '#7a5a3a'];
function interior(g, kind) {
  const cold = kind === 'barber' || kind === 'gold';
  const wall = g.createLinearGradient(0, 0, 0, S);
  wall.addColorStop(0, '#1d1a16'); wall.addColorStop(0.2, cold ? '#59605e' : '#5c5140'); wall.addColorStop(1, '#2c261f');
  g.fillStyle = wall; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(20,14,10,${Math.random() * 0.16})`; g.fillRect(rnd(0, S), rnd(0, S), rnd(4, 50), rnd(2, 40)); }
  const shelf = (x, y, w, rows, rh, pal, bw) => {
    g.fillStyle = '#1c1510'; g.fillRect(x, y, w, rows * rh);
    for (let r = 0; r < rows; r++) {
      const base = y + (r + 1) * rh - 6;
      let px = x + 4;
      while (px < x + w - bw * 0.7) {
        const ww = bw * rnd(0.55, 1.15), hh = (rh - 12) * rnd(0.5, 0.96), col = pal[Math.floor(Math.random() * pal.length)], run = Math.random() < 0.5 ? 1 + Math.floor(rnd(1, 4)) : 1;
        for (let k = 0; k < run && px < x + w - ww; k++) { if (Math.random() > 0.07) good(g, px, base - hh, ww - 1.5, hh, col, Math.random() < 0.6); px += ww; }
      }
      g.fillStyle = '#6a5237'; g.fillRect(x, base, w, 5); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(x, base + 5, w, 6);
    }
    g.fillStyle = '#4a3826'; for (let k = 0; k <= 3; k++) g.fillRect(x + (w - 6) * k / 3, y, 6, rows * rh);
  };
  const counter = (x, y, w, h, col) => { good(g, x, y, w, h, col); g.fillStyle = shade(col, 1.35); g.fillRect(x - 4, y - 6, w + 8, 8); };
  if (kind === 'kopitiam') {
    for (let y = 260; y < 400; y += 20) for (let x = 0; x < S; x += 20) { const v = rnd(150, 184); g.fillStyle = `rgb(${v},${v},${v * 0.92})`; g.fillRect(x + 1, y + 1, 18, 18); }
    shelf(24, 110, 190, 3, 48, ['#a8332a', '#cfc6b2', '#b98a2e', '#39764a'], 16);
    good(g, 250, 96, 92, 124, '#d8cfb8'); g.fillStyle = '#a8332a'; g.fillRect(258, 104, 76, 20); g.fillStyle = '#4a3f30'; for (let i = 0; i < 6; i++) g.fillRect(260, 134 + i * 13, 40 + (i * 17) % 30, 4);
    good(g, 366, 100, 60, 84, '#35608e'); good(g, 436, 110, 50, 66, '#b98a2e');
    counter(40, 300, 210, 130, '#7a5a3a'); for (let i = 0; i < 7; i++) good(g, 50 + i * 28, 262, 20, 34, i % 2 ? '#8c8474' : '#a8332a');
    for (const x of [300, 410]) { g.fillStyle = '#c4bdac'; g.beginPath(); g.ellipse(x + 30, 380, 52, 12, 0, 0, 7); g.fill(); g.fillStyle = '#3a342c'; g.fillRect(x + 26, 384, 8, 70); for (const d of [-44, 84]) good(g, x + d - 10, 400, 26, 56, d < 0 ? '#a8332a' : '#35608e'); }
  } else if (kind === 'drawers') {
    g.fillStyle = '#3a2413'; g.fillRect(14, 90, S - 28, 210);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 15; c++) { good(g, 20 + c * 31.8, 96 + r * 29, 29, 26, '#7a4f2c'); g.fillStyle = 'rgba(226,208,170,0.65)'; g.fillRect(27 + c * 31.8, 101 + r * 29, 15, 6); g.fillStyle = '#b98a2e'; g.fillRect(32 + c * 31.8, 111 + r * 29, 4, 4); }
    counter(24, 350, S - 48, 120, '#6b4226'); for (let i = 0; i < 12; i++) good(g, 40 + i * 37, 306, 24, 38, ['#cfc6b2', '#a8332a', '#8c6a3a'][i % 3], true);
  } else if (kind === 'gold') {
    g.fillStyle = '#561a17'; g.fillRect(0, 60, S, 260);
    for (let r = 0; r < 2; r++) { good(g, 20, 104 + r * 104, S - 40, 84, '#8a2a24'); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${rnd(200, 240) | 0},${rnd(150, 185) | 0},70,0.9)`; g.lineWidth = 2; g.beginPath(); g.arc(34 + (i % 30) * 15.4, 118 + r * 104 + (i / 30 | 0) * 36, 5 + (i % 3) * 2, 0, 7); g.stroke(); } }
    counter(16, 356, S - 32, 120, '#5a2a1c'); g.fillStyle = 'rgba(210,230,235,0.32)'; g.fillRect(20, 330, S - 40, 34); for (let i = 0; i < 40; i++) { g.fillStyle = '#d9b04a'; g.fillRect(30 + i * 11.4, 346, 6, 5); }
  } else if (kind === 'cloth') {
    for (let r = 0; r < 3; r++) for (let i = 0; i < 24; i++) good(g, 14 + i * 20.3, 92 + r * 84 + rnd(0, 6), 18, 74, MIX[(i * 7 + r * 3) % 10]);
    g.fillStyle = '#5a452f'; for (let r = 0; r < 3; r++) g.fillRect(8, 168 + r * 84, S - 16, 6);
    counter(60, 384, S - 120, 100, '#6a5237'); for (let i = 0; i < 9; i++) good(g, 74 + i * 41, 362, 38, 18, MIX[(i * 3 + 1) % 10]);
  } else if (kind === 'barber') {
    good(g, 30, 110, S - 60, 130, '#7f979c'); const gl = g.createLinearGradient(30, 110, 300, 240); gl.addColorStop(0, 'rgba(230,240,240,0.4)'); gl.addColorStop(1, 'rgba(20,30,34,0.5)'); g.fillStyle = gl; g.fillRect(30, 110, S - 60, 130);
    good(g, 24, 250, S - 48, 14, '#cfc6b2'); for (let i = 0; i < 14; i++) good(g, 40 + i * 32, 222, 11, 28, MIX[i % 10]);
    for (const x of [90, 230, 370]) { good(g, x - 6, 300, 84, 84, '#5a231e'); good(g, x + 2, 270, 66, 40, '#6d2a23'); g.fillStyle = '#9a9a94'; g.fillRect(x + 28, 384, 14, 60); }
  } else if (kind === 'craft') {
    const tan = ['#9a7246', '#7a4f2c', '#b99868', '#5a3823', '#a8864e'];
    for (let i = 0; i < 9; i++) { const x = 40 + i * 54, y = 130 + (i % 2) * 26; g.fillStyle = shade(tan[i % 5], 0.8); g.beginPath(); g.ellipse(x, y, 20, 36, 0, 0, 7); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 13, 26, 0, 0, 7); g.stroke(); g.fillStyle = '#1c120b'; g.fillRect(x - 9, y - 8, 6, 5); g.fillRect(x + 3, y - 8, 6, 5); }
    shelf(20, 210, S - 40, 3, 62, tan, 30); for (let i = 0; i < 8; i++) { g.fillStyle = shade(tan[(i + 2) % 5], 0.75); g.beginPath(); g.ellipse(50 + i * 58, 456, 24, 34, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(60 + i * 58, 456, 12, 30, 0, 0, 7); g.fill(); }
  } else if (kind === 'bakery') {
    shelf(20, 100, S - 40, 4, 60, ['#b98444', '#96602f', '#c9a368', '#7a4f2c'], 24); counter(24, 372, S - 48, 110, '#8a6a44'); g.fillStyle = 'rgba(210,225,225,0.3)'; g.fillRect(28, 340, S - 56, 34);
  } else if (kind === 'hardware') {
    shelf(16, 92, S - 32, 4, 56, ['#8c8474', '#a8332a', '#b98a2e', '#35608e', '#4a4e52'], 17);
    for (let i = 0; i < 12; i++) good(g, 30 + i * 16, 330, 7, 150, '#8c8474'); for (let i = 0; i < 5; i++) good(g, 240 + i * 50, 400 - (i % 2) * 40, 46, 80 + (i % 2) * 40, MIX[(i * 3) % 10], true);
  } else {
    shelf(12, 88, S - 24, 5, 54, MIX, 19); for (let i = 0; i < 9; i++) good(g, 18 + i * 53, 390 + (i % 3) * 14, 48, 92 - (i % 3) * 14, ['#8a6f4a', '#9c8258', '#75603f'][i % 3], true);
  }
  // 日光燈和它照亮的範圍，四周暗下去
  const li = g.createRadialGradient(S / 2, 70, 10, S / 2, 120, 330);
  li.addColorStop(0, 'rgba(255,240,205,0.34)'); li.addColorStop(0.5, 'rgba(255,225,170,0.08)'); li.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = li; g.fillRect(0, 0, S, S);
  g.fillStyle = '#fff6df'; g.fillRect(S / 2 - 92, 58, 184, 7);
  const v = g.createLinearGradient(0, 0, S, 0); v.addColorStop(0, 'rgba(0,0,0,0.62)'); v.addColorStop(0.22, 'rgba(0,0,0,0.05)'); v.addColorStop(0.78, 'rgba(0,0,0,0.05)'); v.addColorStop(1, 'rgba(0,0,0,0.62)');
  g.fillStyle = v; g.fillRect(0, 0, S, S);
  const b = g.createLinearGradient(0, S * 0.6, 0, S); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(1, 'rgba(0,0,0,0.5)');
  g.fillStyle = b; g.fillRect(0, 0, S, S);
}

// 十六種店的室內，4×4 格
export const shopUV = (i) => { const x = i % 4, y = i >> 2, p = 0.004; return [(x + p) / 4, 1 - (y + 1 - p) / 4, (x + 1 - p) / 4, 1 - (y + p) / 4]; };
export function makeShopAtlas() {
  const C = 384;
  return canvasTexture(C * 4, C * 4, (g) => SHOPS.slice(0, REAL0).forEach((sh, i) => {
    g.save(); g.translate((i % 4) * C, (i >> 2) * C); g.beginPath(); g.rect(0, 0, C, C); g.clip(); g.scale(C / S, C / S);
    interior(g, sh[4] === 'grille' ? 'shelves' : sh[4]); g.restore();
  }));
}

// 招牌圖集：上半是十六塊橫匾（3 欄 6 列），下半是十六塊直招牌
const SW = 2048, SH = 1024, HW = 682, HH = 104, VW = 128, VH = 392;
export const signUV = (i, vertical) => {
  const x = vertical ? i * VW : (i % 3) * HW, y = vertical ? SH - VH : Math.floor(i / 3) * HH, w = vertical ? VW : HW, h = vertical ? VH : HH;
  return [(x + 1.5) / SW, 1 - (y + h - 1.5) / SH, (x + w - 1.5) / SW, 1 - (y + 1.5) / SH];
};
// 真實店名的招牌圖集：2048×4096，每塊 292×45（跟上面的橫匾差不多的長寬比），7 欄 91 列＝637 家。畫的時候照 DW×DH 的座標畫、再縮進格子
const RS = 2048, RSH = 4096, RW = 292, RH = 45, RCOLS = 7, RCAP = RCOLS * Math.floor(RSH / RH), DW = 341, DH = 52;
export const realSignUV = (k) => { const x = (k % RCOLS) * RW, y = Math.floor(k / RCOLS) * RH; return [(x + 1.5) / RS, 1 - (y + RH - 1.5) / RSH, (x + RW - 1.5) / RS, 1 - (y + 1.5) / RSH]; };
export const realSignRows = () => Math.ceil((SHOPS.length - REAL0) / RCOLS) * RH + 128;   // 用到第幾列（多留一點給縮小版）
export function makeRealSignAtlas() {
  const latin = '"Barlow Condensed", "Arial Narrow", "Roboto Condensed", "Noto Sans TC", "PingFang TC", sans-serif';
  const serif = '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif';
  const cjk = /[\u3400-\u9fff]/;
  return canvasTexture(RS, RSH, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    // 一行字：從 px 開始縮到塞得進 maxW 為止
    const line = (text, y, px, min, maxW, font, weight = 700) => {
      let size = px;
      for (; size > min; size -= 1) { g.font = `${weight} ${size}px ${font}`; if (g.measureText(text).width <= maxW) break; }
      g.font = `${weight} ${size}px ${font}`;
      g.fillText(text, DW / 2, y, maxW);
      return g.measureText(text).width <= maxW + 0.5;
    };
    SHOPS.slice(REAL0).forEach(([name, sub, bg, fg, , , zh], k) => {
      g.save(); g.translate((k % RCOLS) * RW, Math.floor(k / RCOLS) * RH);
      g.beginPath(); g.rect(0, 0, RW, RH); g.clip(); g.scale(RW / DW, RH / DH);
      g.fillStyle = bg; g.fillRect(0, 0, DW, DH);
      const sh = g.createLinearGradient(0, 0, 0, DH); sh.addColorStop(0, 'rgba(255,255,255,0.14)'); sh.addColorStop(1, 'rgba(0,0,0,0.2)'); g.fillStyle = sh; g.fillRect(0, 0, DW, DH);
      g.strokeStyle = fg; g.globalAlpha = 0.5; g.lineWidth = 1.5; g.strokeRect(3.5, 3.5, DW - 7, DH - 7); g.globalAlpha = 1;
      g.fillStyle = fg;
      const big = zh || (cjk.test(name) ? name : name.toUpperCase()), small = zh ? name.toUpperCase() : sub, font = cjk.test(big) ? serif : latin, W = DW - 26;
      const words = big.split(' ');
      if (!cjk.test(big) && big.length > 24 && words.length > 1) {
        // 太長的名字拆成兩行，就不放小字了
        let cut = 1, best = 1e9;
        for (let i = 1; i < words.length; i++) { const d = Math.abs(words.slice(0, i).join(' ').length - big.length / 2); if (d < best) { best = d; cut = i; } }
        line(words.slice(0, cut).join(' '), 16, 20, 11, W, font); line(words.slice(cut).join(' '), 37, 20, 11, W, font);
      } else if (small) {
        line(big, 20, cjk.test(big) ? 25 : 27, 13, W, font);
        g.globalAlpha = 0.9; line(small, 41, 11.5, 8, W, latin, 500); g.globalAlpha = 1;
      } else line(big, DH / 2 + 1, cjk.test(big) ? 28 : 30, 13, W, font);
      // 舊招牌的髒污
      for (let i = 0; i < 5; i++) { const x = rnd(0, DW), l = rnd(0.3, 0.9) * DH, gr = g.createLinearGradient(0, 0, 0, l); gr.addColorStop(0, 'rgba(40,30,20,0.2)'); gr.addColorStop(1, 'rgba(40,30,20,0)'); g.fillStyle = gr; g.fillRect(x, 0, rnd(2, 9), l); }
      g.restore();
    });
  });
}
export function makeSignAtlas() {
  const serif = '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif';
  const worn = (g, w, h) => {
    for (let i = 0; i < 26; i++) { const x = rnd(0, w), l = rnd(0.2, 0.9) * h, gr = g.createLinearGradient(0, 0, 0, l); gr.addColorStop(0, 'rgba(40,30,20,0.26)'); gr.addColorStop(1, 'rgba(40,30,20,0)'); g.fillStyle = gr; g.fillRect(x, 0, rnd(2, 7), l); }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '30,22,16' : '230,220,200'},${rnd(0.04, 0.16)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 9), rnd(1, 4)); }
  };
  return canvasTexture(SW, SH, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    SHOPS.slice(0, REAL0).forEach(([name, sub, bg, fg], i) => {
      for (const vert of [false, true]) {
        const w = vert ? VW : HW, h = vert ? VH : HH;
        g.save(); g.translate(vert ? i * VW : (i % 3) * HW, vert ? SH - VH : Math.floor(i / 3) * HH);
        g.beginPath(); g.rect(0, 0, w, h); g.clip();
        g.fillStyle = bg; g.fillRect(0, 0, w, h);
        const sh = g.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(255,255,255,0.14)'); sh.addColorStop(1, 'rgba(0,0,0,0.2)'); g.fillStyle = sh; g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 6; g.strokeRect(0, 0, w, h);
        g.strokeStyle = fg; g.lineWidth = 3; g.strokeRect(9, 9, w - 18, h - 18);
        if (i % 2) { g.lineWidth = 1.5; g.strokeRect(14, 14, w - 28, h - 28); }
        const ch = name.split('');
        const put = (t, x, y) => { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillText(t, x + 2, y + 3); g.fillStyle = fg; g.fillText(t, x, y); };
        if (vert) {
          const st = (h - 48) / ch.length;
          g.font = `900 ${Math.min(84, st * 0.9) | 0}px ${serif}`;
          ch.forEach((c, k) => put(c, w / 2, 24 + st * (k + 0.5)));
        } else {
          const two = i % 3 === 1 && sub; // 有的招牌中文在左、馬來文在右；有的上下排
          g.font = `900 ${sub && !two ? 56 : 68}px ${i % 4 === 2 ? CJK : serif}`;
          const cx = two ? w * 0.32 : w / 2, cy = sub && !two ? 42 : h / 2 + 2, gap = two ? 74 : 92;
          ch.forEach((c, k) => put(c, cx + (k - (ch.length - 1) / 2) * gap, cy));
          if (sub) { g.font = `700 ${two ? 34 : 20}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; put(sub, two ? w * 0.77 : w / 2, two ? h / 2 + 2 : 84); }
        }
        worn(g, w, h);
        g.restore();
      }
    });
  });
}

// 店屋後面、側面的一樓：鐵門、小窗、電錶
function shopBack(g) {
  plaster(g, 0, 0, S, S);
  g.fillStyle = '#c9c2b2'; g.fillRect(92, 170, 136, S - 170); g.fillStyle = '#5c625f'; g.fillRect(102, 180, 116, S - 180);
  g.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = 188; y < S; y += 12) g.fillRect(102, y, 116, 3); g.fillRect(102, 180, 116, 12);
  g.fillStyle = '#c9c2b2'; g.fillRect(306, 150, 116, 112); g.fillStyle = '#20282b'; g.fillRect(314, 158, 100, 96); g.fillStyle = '#9a988f'; for (let x = 326; x < 414; x += 16) g.fillRect(x, 158, 4, 96);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(300, 262, 128, 7);
  g.fillStyle = 'rgba(70,60,48,0.25)'; g.fillRect(0, S - 70, S, 70);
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
  draw.push((g) => shopUpper(g, 0), (g) => shopUpper(g, 1), (g) => shopUpper(g, 2), (g) => shopUpper(g, 3), shopBack);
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
  tex.anisotropy = 4;
  return tex;
}

// 店屋樓上的牆面：窗洞的位置跟 shophouse.js 的立體窗戶對齊，所以窗台下的水痕、窗邊的髒都對得上。
// win = [左, 右]（佔開間寬度的比例），y0~y1 是離樓板的公尺數（層高 3.4）
export const STYLES = [
  { win: [[0.1, 0.305], [0.3975, 0.6025], [0.695, 0.9]], y0: 0.8, y1: 2.72 },
  { win: [[0.13, 0.43], [0.57, 0.87]], y0: 0.8, y1: 2.3, arch: 0.52 },
  { win: [[0.09, 0.91]], y0: 1.02, y1: 2.6, leaves: 6 },
  { win: [[0.13, 0.87]], y0: 1.0, y1: 2.42, alu: true },
];
export const FH = 3.4;
export const upperUV = (style, alt) => { const x = style, y = alt, p = 0.003; return [(x + p) / 4, 1 - (y + 1 - p) / 2, (x + 1 - p) / 4, 1 - (y + p) / 2]; };
export function makeUpperAtlas(plasterCanvas) {
  const tex = canvasTexture(2048, 1024, (g) => {
    for (let alt = 0; alt < 2; alt++) STYLES.forEach((st, s) => {
      g.save(); g.translate(s * 512, alt * 512); g.beginPath(); g.rect(0, 0, 512, 512); g.clip();
      g.drawImage(plasterCanvas, -rnd(0, 150), -rnd(0, 150), 700, 700);
      const Y = (m) => 512 - (m / FH) * 512;
      const drip = (x, y, w, l, a) => { const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, `rgba(52,44,34,${a})`); gr.addColorStop(0.35, `rgba(62,54,42,${a * 0.55})`); gr.addColorStop(1, 'rgba(62,54,42,0)'); g.fillStyle = gr; g.fillRect(x, y, w, l); };
      // 重新刷過的一塊、剝落露出的磚
      for (let i = 0; i < 2; i++) { g.fillStyle = `rgba(255,252,244,${rnd(0.12, 0.3)})`; g.fillRect(rnd(0, 420), rnd(0, 430), rnd(50, 150), rnd(30, 90)); }
      // 屋簷、腰線下的水痕
      for (let i = 0; i < 26; i++) drip(rnd(0, 512), 0, rnd(2, 9), rnd(40, 200), rnd(0.05, 0.22));
      const top = g.createLinearGradient(0, 0, 0, 60); top.addColorStop(0, 'rgba(40,34,28,0.5)'); top.addColorStop(1, 'rgba(40,34,28,0)'); g.fillStyle = top; g.fillRect(0, 0, 512, 60);
      const bot = g.createLinearGradient(0, 512, 0, 440); bot.addColorStop(0, 'rgba(60,52,40,0.42)'); bot.addColorStop(1, 'rgba(60,52,40,0)'); g.fillStyle = bot; g.fillRect(0, 440, 512, 72);
      for (const [a, b] of st.win) {
        const x0 = a * 512, x1 = b * 512, yb = Y(st.y0), yt = Y(st.y1);
        g.save(); g.shadowColor = 'rgba(40,34,28,0.75)'; g.shadowBlur = 22; g.fillStyle = 'rgba(70,62,52,0.6)'; g.fillRect(x0, yt, x1 - x0, yb - yt); g.restore();
        for (let i = 0; i < (x1 - x0) / 9; i++) drip(rnd(x0 - 8, x1), yb + 6, rnd(2, 7), rnd(30, 120), rnd(0.12, 0.42));
        drip(x0 - 12, yb, 9, 130, 0.5); drip(x1 + 3, yb, 9, 120, 0.45);
      }
      g.restore();
    });
  });
  tex.anisotropy = 4;
  return tex;
}
