// 擴充範圍裡還沒有照街景一棟一棟做的房子（第 53 版；使用者 2027-01-01：「把整個地圖大致先有建築…這可能要好幾次版本堆疊」）。
// 以前是白色方塊。現在依種類（tools/city_kinds.py）畫：店屋有走得進去的騎樓、住家有斜屋頂和車棚、北岸的木屋墊高、組屋有走廊和陽台、廠房是鐵皮…
// 牆面：一間（UNIT 公尺）一層樓一片，貼圖集裡的一格；顏色用頂點色染。招牌只寫行業（KEDAI KOPI、MINI MARKET…），不是真的店名。
//   drawCity(O, TR, bat, wall, circles, occ)：工人那邊算形狀；cityTex()／roofTex(k)：畫面這邊畫貼圖
import { canvasTexture } from './util.js';
import { homeFront } from './homes.js';
const THREE = window.THREE;
const col = (h) => new THREE.Color(h), un = (f) => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; };
const NX = 16, NY = 8, PAD = 0.012;
const rng = (s) => { s = (s * 48271) % 2147483647 || 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

// ============================================================ 貼圖集：一格一種牆
// 每一格的座標 0～1（x 往右、y 往下）。R 畫方塊、W 畫窗（框、玻璃、格子）
const INKS = { glass: '#3c484e', frame: '#e9e7e0', dark: '#26292b', wood: '#6d4f38', steel: '#9aa0a2' };
const CELLS = {}; let NC = 0; const cell = (name, draw) => { CELLS[name] = { i: NC++, draw }; };
const grille = (k, x, y, w, h, c = '#d5d8d6') => { for (let i = 0; i <= 6; i++) k.R(x + w * i / 6 - 0.003, y, 0.006, h, c); for (let j = 1; j < 4; j++) k.R(x, y + h * j / 4, w, 0.006, c); };
const acu = (k, x, y) => { k.R(x, y, 0.15, 0.1, '#dfe0dc'); k.R(x, y + 0.1, 0.15, 0.012, 'rgba(0,0,0,.35)'); k.O(x + 0.055, y + 0.05, 0.038, '#55595b'); k.R(x + 0.11, y + 0.02, 0.03, 0.06, '#b9bbb6'); };
const shutter = (k, x, y, w, h, c) => { k.R(x, y, w, h, c); for (let j = 0; j < h / 0.026; j++) k.R(x, y + j * 0.026, w, 0.007, 'rgba(0,0,0,.22)'); k.R(x + w * 0.485, y, w * 0.03, h, 'rgba(0,0,0,.5)'); };
// 樓上
cell('louver', (k) => { for (const x of [0.1, 0.56]) { k.R(x - 0.02, 0.2, 0.38, 0.56, '#e2ded2'); shutter(k, x, 0.22, 0.34, 0.5, '#5f7468'); k.R(x - 0.03, 0.75, 0.4, 0.03, '#d2cdbf'); } });
cell('louverW', (k) => { for (const x of [0.07, 0.39, 0.71]) { shutter(k, x, 0.2, 0.22, 0.54, '#7a5a42'); k.R(x - 0.01, 0.74, 0.24, 0.025, '#d2cdbf'); } });
cell('sash', (k) => { for (const x of [0.1, 0.55]) { k.W(x, 0.24, 0.35, 0.46, 3, 1); k.R(x, 0.24, 0.35, 0.1, '#55646a'); k.R(x, 0.335, 0.35, 0.014, INKS.frame); k.R(x - 0.02, 0.7, 0.39, 0.025, '#cfcabd'); } });
cell('slide', (k) => { k.W(0.08, 0.26, 0.84, 0.42, 6, 1, '#39454b', '#c9ccca'); k.R(0.05, 0.16, 0.9, 0.05, '#d9d4c8'); k.R(0.05, 0.21, 0.9, 0.03, 'rgba(0,0,0,.25)'); });
cell('pairAC', (k) => { k.W(0.08, 0.26, 0.4, 0.42, 3, 1); k.W(0.6, 0.26, 0.3, 0.42, 2, 1); acu(k, 0.3, 0.8); acu(k, 0.7, 0.8); k.S(0.3, 0.9, 0.18); });
cell('grilleW', (k) => { k.W(0.1, 0.24, 0.35, 0.44, 2, 1); grille(k, 0.1, 0.24, 0.35, 0.44); k.W(0.56, 0.24, 0.35, 0.44, 2, 1); grille(k, 0.56, 0.24, 0.35, 0.44); k.S(0.12, 0.7, 0.3); });
cell('fins', (k) => { k.R(0, 0.24, 1, 0.48, '#30383c'); for (let i = 0; i < 8; i++) { k.R(i / 8, 0.22, 0.035, 0.52, '#ece8de'); k.R(i / 8 + 0.035, 0.22, 0.012, 0.52, 'rgba(0,0,0,.35)'); } });
cell('blank', (k) => { k.S(0.2, 0.1, 0.4); k.S(0.6, 0.3, 0.3); });
cell('vents', (k) => { for (const x of [0.12, 0.62]) { k.W(x, 0.3, 0.16, 0.16, 1, 3); k.S(x, 0.46, 0.14); } k.R(0.45, 0, 0.025, 1, '#b9b6ae'); k.R(0.475, 0, 0.008, 1, 'rgba(0,0,0,.25)'); acu(k, 0.76, 0.62); });
cell('balcony', (k) => { k.R(0.06, 0.08, 0.88, 0.84, '#4a4d4c'); k.R(0.06, 0.08, 0.88, 0.1, 'rgba(0,0,0,.45)'); k.W(0.14, 0.22, 0.34, 0.6, 2, 1, '#2f393e'); k.R(0.56, 0.2, 0.2, 0.62, '#8a6a4e'); k.R(0.06, 0.62, 0.88, 0.3, '#eeeae0'); k.R(0.06, 0.6, 0.88, 0.025, '#d2cdc0'); for (let i = 0; i < 4; i++) k.R(0.18 + i * 0.1, 0.34, 0.07, 0.2, ['#c8d4dc', '#d9a08a', '#e6dfb8', '#8fa8b8'][i]); });
cell('corr', (k) => { k.R(0, 0.06, 1, 0.56, '#43474a'); k.R(0, 0.06, 1, 0.1, 'rgba(0,0,0,.4)'); k.R(0.12, 0.18, 0.18, 0.44, '#7f9aa4'); k.R(0.38, 0.22, 0.22, 0.24, '#9fb0b4'); k.R(0.7, 0.18, 0.18, 0.44, '#8a6a4e'); k.R(0, 0.6, 1, 0.025, '#d2cdc0'); k.R(0, 0.95, 1, 0.05, 'rgba(0,0,0,.2)'); });
cell('ribbon', (k) => { k.W(0, 0.22, 1, 0.5, 5, 1, '#2f3a42', '#8d9496'); k.R(0, 0.72, 1, 0.03, 'rgba(0,0,0,.2)'); });
cell('curtB', (k) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { k.R(i / 4, j / 2, 0.25, 0.5, ['#4c6a80', '#547488', '#456276', '#5b7c90'][(i * 3 + j) % 4]); } for (let i = 0; i < 4; i++) k.R(i / 4, 0, 0.014, 1, '#9fb0ba'); for (const y of [0, 0.5]) k.R(0, y, 1, 0.016, '#9fb0ba'); });
cell('curtG', (k) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { k.R(i / 4, j / 2, 0.25, 0.5, ['#4f7a72', '#58857a', '#476e66', '#608c82'][(i * 3 + j) % 4]); } for (let i = 0; i < 4; i++) k.R(i / 4, 0, 0.014, 1, '#a9bab4'); for (const y of [0, 0.5]) k.R(0, y, 1, 0.016, '#a9bab4'); });
cell('hotel', (k) => { k.W(0.14, 0.2, 0.3, 0.5, 2, 1, '#33414a'); k.W(0.58, 0.2, 0.3, 0.5, 2, 1, '#33414a'); k.R(0.1, 0.72, 0.38, 0.1, '#d5d1c6'); k.R(0.54, 0.72, 0.38, 0.1, '#d5d1c6'); for (const x of [0.12, 0.56]) for (let j = 0; j < 4; j++) k.R(x, 0.735 + j * 0.02, 0.34, 0.006, 'rgba(0,0,0,.3)'); });
cell('plank', (k) => { planks(k); }); cell('plankW', (k) => { planks(k); for (const x of [0.16, 0.6]) { k.R(x - 0.02, 0.2, 0.28, 0.52, '#efece2'); for (let i = 0; i < 2; i++) shutter(k, x + i * 0.122, 0.22, 0.118, 0.48, '#4f6a72'); } });
cell('plankD', (k) => { planks(k); k.R(0.34, 0.12, 0.32, 0.88, '#efece2'); k.R(0.37, 0.15, 0.125, 0.85, '#6d4f38'); k.R(0.505, 0.15, 0.125, 0.85, '#6d4f38'); k.R(0.06, 0.25, 0.2, 0.42, '#efece2'); shutter(k, 0.075, 0.27, 0.17, 0.38, '#4f6a72'); k.R(0.74, 0.25, 0.2, 0.42, '#efece2'); shutter(k, 0.755, 0.27, 0.17, 0.38, '#4f6a72'); });
cell('school', (k) => { k.R(0, 0.14, 1, 0.5, '#3a4448'); for (let i = 0; i < 4; i++) { const x = i / 4 + 0.02; for (let j = 0; j < 11; j++) k.R(x, 0.16 + j * 0.043, 0.21, 0.022, '#a9b8ba'); k.R(x - 0.02, 0.14, 0.02, 0.5, '#e6e4dc'); } k.R(0, 0.64, 1, 0.03, '#cfcabd'); });
cell('home', (k) => { k.W(0.12, 0.24, 0.32, 0.46, 2, 1); grille(k, 0.12, 0.24, 0.32, 0.46, '#f0efe9'); k.W(0.58, 0.24, 0.3, 0.46, 2, 1); k.R(0.08, 0.16, 0.84, 0.045, '#d9d4c8'); k.R(0.08, 0.205, 0.84, 0.02, 'rgba(0,0,0,.22)'); });
cell('sheet', (k) => { for (let i = 0; i < 24; i++) k.R(i / 24, 0, 0.012, 1, 'rgba(0,0,0,.14)'); k.S(0.3, 0, 0.7); });
cell('sheetW', (k) => { for (let i = 0; i < 24; i++) k.R(i / 24, 0, 0.012, 1, 'rgba(0,0,0,.14)'); k.R(0.08, 0.24, 0.84, 0.3, '#5f6a6e'); for (let j = 0; j < 7; j++) k.R(0.08, 0.25 + j * 0.042, 0.84, 0.02, '#aab2b2'); });
cell('deck', (k) => { k.R(0, 0, 1, 0.6, '#26292b'); k.R(0, 0, 1, 0.1, '#17191a'); k.R(0.47, 0, 0.06, 0.6, '#9a988f'); k.R(0.1, 0.38, 0.26, 0.2, '#4d5a66'); k.R(0.62, 0.38, 0.28, 0.2, '#6a4040'); k.R(0, 0.6, 1, 0.03, '#d5d1c6'); k.S(0.3, 0.64, 0.3); });
cell('arch', (k) => { for (const x of [0.12, 0.58]) { k.A(x - 0.02, 0.16, 0.34, 0.66, '#d9d3c2'); k.A(x, 0.19, 0.3, 0.6, '#39484c'); k.R(x + 0.145, 0.2, 0.012, 0.58, '#d9d3c2'); k.R(x, 0.5, 0.3, 0.012, '#d9d3c2'); } });
function planks(k) { for (let j = 0; j < 14; j++) { k.R(0, j / 14, 1, 1 / 14, `rgba(0,0,0,${0.02 + 0.06 * k.r()})`); k.R(0, j / 14, 1, 0.008, 'rgba(0,0,0,.3)'); } }
// 一樓
const shopBase = (k, c = '#3a3632') => { k.R(0, 0, 1, 1, '#d9d4c8'); k.R(0.06, 0.1, 0.88, 0.9, c); k.R(0.06, 0.1, 0.88, 0.06, 'rgba(0,0,0,.5)'); };
const shelf = (k, cs) => { for (let j = 0; j < 4; j++) { for (let i = 0; i < 13; i++) k.R(0.09 + i * 0.064, 0.24 + j * 0.17 - 0.02, 0.05, 0.1 + 0.04 * k.r(), cs[Math.floor(k.r() * cs.length)]); k.R(0.08, 0.36 + j * 0.17, 0.84, 0.014, '#a9a49a'); } };
for (const [i, c] of ['#a9aca8', '#7f98ac', '#8aa890', '#b9ab8e', '#8f8a84'].entries()) cell('roll' + i, (k) => { k.R(0, 0, 1, 1, '#d9d4c8'); k.R(0.05, 0.08, 0.9, 0.92, '#4a4a48'); for (const x of [0.07, 0.51]) shutter(k, x, 0.1, 0.42, 0.88, c); k.S(0.2, 0.3, 0.6); });
cell('kopi0', (k) => { shopBase(k, '#57493c'); k.R(0.06, 0.16, 0.88, 0.5, '#8d9a8a'); k.R(0.1, 0.22, 0.3, 0.2, '#d8d2bc'); k.R(0.46, 0.2, 0.14, 0.24, '#b5302c'); k.R(0.66, 0.22, 0.22, 0.2, '#e4c25a'); k.R(0.08, 0.5, 0.36, 0.24, '#b9bfc0'); for (const x of [0.5, 0.72]) { k.R(x, 0.72, 0.2, 0.025, '#e9e6dc'); k.R(x + 0.09, 0.74, 0.02, 0.2, '#6a6a68'); k.R(x - 0.03, 0.78, 0.07, 0.17, '#b5302c'); k.R(x + 0.16, 0.78, 0.07, 0.17, '#b5302c'); } });
cell('kopi1', (k) => { shopBase(k, '#4a4f4a'); k.R(0.06, 0.16, 0.88, 0.45, '#b9c4b4'); k.R(0.12, 0.2, 0.5, 0.14, '#f0e6c8'); k.R(0.68, 0.24, 0.2, 0.5, '#8a3a34'); for (const x of [0.1, 0.36]) { k.R(x, 0.7, 0.2, 0.025, '#3f7a6a'); k.R(x + 0.09, 0.72, 0.02, 0.22, '#4a4a48'); k.R(x - 0.02, 0.76, 0.06, 0.18, '#3a78b0'); k.R(x + 0.16, 0.76, 0.06, 0.18, '#3a78b0'); } });
cell('mart', (k) => { shopBase(k, '#6a6a60'); shelf(k, ['#c8402c', '#e4b83a', '#3a78b0', '#4a9a5a', '#e9e6dc', '#d87a2c']); k.R(0.4, 0.16, 0.2, 0.84, '#3a3e40'); });
cell('tools', (k) => { shopBase(k, '#4d4a44'); shelf(k, ['#8a8f90', '#b5692c', '#4a5a6a', '#c9c4b4', '#a83430']); k.R(0.1, 0.84, 0.3, 0.15, '#c8402c'); k.R(0.66, 0.8, 0.22, 0.2, '#3a78b0'); });
cell('glassD', (k) => { shopBase(k, '#33403f'); k.W(0.06, 0.12, 0.88, 0.88, 4, 1, '#3c4c50', '#c5c9c8'); k.R(0.1, 0.5, 0.2, 0.2, '#e9e6dc'); k.R(0.74, 0.28, 0.16, 0.3, '#d9a83a'); k.R(0.46, 0.55, 0.012, 0.16, '#d5d8d6'); k.R(0.54, 0.55, 0.012, 0.16, '#d5d8d6'); });
cell('glassW', (k) => { shopBase(k, '#dfe3e2'); k.W(0.08, 0.14, 0.84, 0.86, 3, 1, '#8aa4ac', '#f2f2ee'); k.R(0.1, 0.44, 0.24, 0.1, '#3a8a7a'); k.R(0.66, 0.44, 0.24, 0.1, '#3a8a7a'); });
cell('fold', (k) => { shopBase(k, '#3a3634'); for (let i = 0; i <= 16; i++) { k.R(0.07 + i * 0.054, 0.12, 0.007, 0.88, '#9aa2a0'); k.L(0.07 + i * 0.054, 0.12, 0.05, 0.88); } });
cell('tyre', (k) => { shopBase(k, '#3e3e3c'); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { k.O(0.17 + i * 0.1, 0.3 + j * 0.17, 0.05, '#17181a'); k.O(0.17 + i * 0.1, 0.3 + j * 0.17, 0.022, '#7f8486'); } k.R(0.6, 0.55, 0.3, 0.45, '#b03a30'); });
cell('homeD', (k) => { k.W(0.1, 0.2, 0.5, 0.8, 4, 1, '#3a4448', '#e9e7e0'); grille(k, 0.1, 0.2, 0.5, 0.8, '#d9d9d2'); k.W(0.7, 0.3, 0.22, 0.38, 2, 1); k.R(0.05, 0.12, 0.9, 0.04, '#d9d4c8'); });
// 排屋樓上、樓下的幾種樣子（第 65 版）
cell('upA', (k) => { k.W(0.05, 0.22, 0.24, 0.42, 2, 1); k.R(0.36, 0.16, 0.13, 0.84, '#8a7058'); k.R(0.54, 0.16, 0.13, 0.84, '#8a7058'); k.R(0.37, 0.18, 0.11, 0.35, 'rgba(0,0,0,.12)'); k.R(0.55, 0.18, 0.11, 0.35, 'rgba(0,0,0,.12)'); k.W(0.72, 0.22, 0.24, 0.42, 2, 1); });
cell('upB', (k) => { k.W(0.06, 0.2, 0.56, 0.46, 4, 1, '#39454b', '#c9ccca'); k.R(0.7, 0.14, 0.2, 0.86, '#6a5444'); k.R(0.72, 0.17, 0.16, 0.5, '#4a5a60'); k.R(0.04, 0.1, 0.92, 0.04, 'rgba(0,0,0,.16)'); });
cell('upC', (k) => { k.R(0.04, 0.12, 0.92, 0.88, '#4a4c4c'); for (const x of [0.06, 0.37, 0.68]) { k.A(x, 0.16, 0.26, 0.84, '#2f3638'); } k.R(0.33, 0.1, 0.03, 0.9, '#d9d4c8'); k.R(0.64, 0.1, 0.03, 0.9, '#d9d4c8'); });
cell('gdA', (k) => { k.R(0.06, 0.14, 0.42, 0.86, '#2f3436'); grille(k, 0.06, 0.14, 0.42, 0.86, '#a9adaa'); k.W(0.58, 0.28, 0.36, 0.42, 3, 1); grille(k, 0.58, 0.28, 0.36, 0.42, '#d9d9d2'); });
cell('gdB', (k) => { k.W(0.06, 0.28, 0.4, 0.4, 3, 1); grille(k, 0.06, 0.28, 0.4, 0.4, '#d9d9d2'); k.R(0.56, 0.16, 0.16, 0.84, '#5a4638'); k.R(0.78, 0.2, 0.16, 0.5, '#b9a58a'); k.S(0.3, 0.7, 0.3); });
cell('gdC', (k) => { k.A(0.06, 0.14, 0.34, 0.86, '#3a3836'); k.A(0.48, 0.14, 0.46, 0.86, '#3a3836'); grille(k, 0.1, 0.4, 0.26, 0.6, '#8a8f8c'); k.W(0.56, 0.42, 0.3, 0.3, 2, 1); });
cell('mesh', (k) => { k.R(0, 0, 1, 1, '#4a4a46'); for (let i = 0; i < 20; i++) { k.R(i / 20, 0, 0.008, 1, '#8a8c86'); k.R(0, i / 20, 1, 0.008, '#8a8c86'); } });
cell('homeW', (k) => { k.W(0.14, 0.28, 0.3, 0.42, 2, 1); grille(k, 0.14, 0.28, 0.3, 0.42, '#f0efe9'); k.W(0.6, 0.28, 0.26, 0.42, 2, 1); k.S(0.3, 0.7, 0.25); k.R(0, 0.94, 1, 0.06, 'rgba(60,50,40,.25)'); });
cell('lobby', (k) => { k.R(0, 0, 1, 1, '#c9c7c0'); k.W(0.04, 0.08, 0.92, 0.92, 4, 2, '#3a4a50', '#aeb4b4'); k.R(0.3, 0.34, 0.4, 0.66, '#55686e'); k.R(0.495, 0.34, 0.01, 0.66, '#c9ccca'); });
cell('bigroll', (k) => { for (let i = 0; i < 24; i++) k.R(i / 24, 0, 0.012, 1, 'rgba(0,0,0,.14)'); shutter(k, 0.12, 0.12, 0.76, 0.88, '#8f9aa0'); k.R(0.1, 0.1, 0.8, 0.02, '#55595b'); });
cell('bigopen', (k) => { for (let i = 0; i < 24; i++) k.R(i / 24, 0, 0.012, 1, 'rgba(0,0,0,.14)'); k.R(0.1, 0.12, 0.8, 0.88, '#2c2d2c'); k.R(0.16, 0.55, 0.24, 0.45, '#8a6a44'); k.R(0.42, 0.66, 0.2, 0.34, '#a88a5a'); k.R(0.68, 0.5, 0.18, 0.5, '#4d6a7a'); });
cell('stilt', (k) => { k.R(0, 0, 1, 1, '#2a2622'); for (const x of [0.02, 0.46, 0.92]) k.R(x, 0, 0.06, 1, '#8a8478'); k.R(0, 0, 1, 0.1, '#5a4a3a'); });
cell('gate', (k) => { k.R(0.1, 0.1, 0.8, 0.9, '#22252a'); k.R(0.1, 0.1, 0.8, 0.08, 'rgba(0,0,0,.5)'); k.R(0.14, 0.62, 0.3, 0.3, '#8f9aa4'); k.R(0.54, 0.6, 0.32, 0.32, '#a84a3c'); });
cell('plainG', (k) => { k.R(0, 0.9, 1, 0.1, 'rgba(60,50,40,.28)'); k.S(0.2, 0.2, 0.6); k.S(0.7, 0.4, 0.5); });
cell('backD', (k) => { k.R(0.14, 0.3, 0.2, 0.7, '#6a7478'); k.W(0.55, 0.3, 0.26, 0.22, 2, 1); acu(k, 0.56, 0.6); k.R(0.9, 0, 0.03, 1, '#b5b2a8'); k.R(0, 0.92, 1, 0.08, 'rgba(60,50,40,.3)'); });
cell('ceil', (k) => { k.R(0, 0, 1, 1, '#d5d1c6'); k.R(0.47, 0.44, 0.06, 0.12, '#fbfaf0'); });
cell('tiles', (k) => { for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const v = 150 + 40 * k.r() | 0; k.R(i / 12 + 0.004, j / 12 + 0.004, 0.077, 0.077, `rgb(${v + 14},${v - 6},${v - 18})`); } });
// 招牌：一格四條（寬 1、高 1/4）
const SIGNS = [['KEDAI KOPI 茶室', '#f2e9cf', '#b5302c'], ['RESTORAN', '#1f6a4a', '#f6e9b0'], ['MINI MARKET', '#c8302a', '#ffffff'], ['KEDAI RUNCIT', '#f0c63a', '#26282a'], ['HARDWARE 五金', '#1f4a8a', '#ffffff'], ['KLINIK', '#e9f2f0', '#1f7a6a'], ['FARMASI 藥房', '#2a8a5a', '#ffffff'], ['DOBI', '#3a9ac0', '#ffffff'], ['SALON', '#3a2a44', '#f0c8d8'], ['TAYAR & BATERI', '#26282a', '#f0c63a'], ['BAKERY', '#8a5a34', '#f8ecd0'], ['KEDAI BUKU', '#e9e6dc', '#2a4a8a'], ['ELEKTRIK', '#f2f0ea', '#c8302a'], ['TUISYEN', '#d8641e', '#ffffff'], ['KEDAI JAHIT', '#a84a6a', '#ffffff'], ['PERABOT 家具', '#6a2a24', '#f0d9a0'], ['CAFE', '#2c3a34', '#e9e2c8'], ['MOTOR', '#c8302a', '#f0e6c8'], ['BAKERY & CAKE', '#f0d2d8', '#8a2a4a'], ['PRINTING 印務', '#e9e6dc', '#26282a'], ['OPTIK 眼鏡', '#1f3a6a', '#ffffff'], ['KEDAI EMAS 金舖', '#8a1f24', '#f0c63a'], ['NASI AYAM', '#f0b83a', '#8a2a1f'], ['', '#b9bcb8', '#ffffff']];
for (let n = 0; n < SIGNS.length / 4; n++) cell('sign' + n, (k) => { for (let j = 0; j < 4; j++) { const [s, bg, fg] = SIGNS[n * 4 + j]; k.R(0, j / 4, 1, 0.25, bg); k.R(0, j / 4, 1, 0.012, 'rgba(255,255,255,.4)'); k.R(0, j / 4 + 0.236, 1, 0.014, 'rgba(0,0,0,.35)'); k.T(s, 0.5, j / 4 + 0.128, 0.15, fg, 0.88); } });
// 平的屋頂、牆的素色：整格白
cell('white', () => {});

export function cityTex(half) {
  const S = half ? 128 : 256, t = canvasTexture(NX * S, NY * S, (g) => {
    g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, NX * S, NY * S);
    for (const [name, c] of Object.entries(CELLS)) {
      const X = c.i % NX * S, Y = Math.floor(c.i / NX) * S, r = rng(c.i * 91 + 17); g.save(); g.beginPath(); g.rect(X, Y, S, S); g.clip(); g.translate(X, Y); g.scale(S, S);
      const k = { r, R: (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); }, O: (x, y, q, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }, A: (x, y, w, h, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.fill(); }, L: (x, y, w, h) => { g.strokeStyle = 'rgba(190,198,196,.6)'; g.lineWidth = 0.004; g.beginPath(); for (let j = 0; j < 7; j++) { g.moveTo(x, y + h * j / 7); g.lineTo(x + w, y + h * (j + 1) / 7); g.moveTo(x + w, y + h * j / 7); g.lineTo(x, y + h * (j + 1) / 7); } g.stroke(); },
        S: (x, y, h) => { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(70,62,50,.2)'); q.addColorStop(1, 'rgba(70,62,50,0)'); g.fillStyle = q; g.fillRect(x, y, 0.05 + 0.08 * r(), h); },
        W: (x, y, w, h, n, m, gl = INKS.glass, fr = INKS.frame) => { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 0.012, y - 0.016, w + 0.024, 0.016); g.fillStyle = fr; g.fillRect(x - 0.012, y, w + 0.024, h + 0.012); const a = w / n, b = h / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = g.createLinearGradient(x + i * a, y + j * b, x + i * a + a, y + j * b + b); q.addColorStop(0, gl); q.addColorStop(0.5, gl); q.addColorStop(0.52, 'rgba(200,214,220,.28)'); q.addColorStop(0.7, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(x + i * a + 0.008, y + j * b + 0.008, a - 0.016, b - 0.016); g.fillStyle = q; g.fillRect(x + i * a + 0.008, y + j * b + 0.008, a - 0.016, b - 0.016); } },
        T: (s, x, y, z, f, mx) => { g.save(); g.translate(x, y); g.fillStyle = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 100px "Noto Sans CJK TC", "PingFang TC", "Microsoft JhengHei", Arial, sans-serif'; const w = g.measureText(s).width || 1, q = Math.min(z / 100, mx / w); g.scale(q, q * 1.1); g.fillText(s, 0, 4); g.restore(); } };
      c.draw(k); g.restore(); void name;
    }
  }); t.anisotropy = 8; return t;
}
// 斜屋頂：瓦、浪板（一張 2 公尺見方，淡淡的，顏色用頂點色染）
export const roofTex = (kind) => { const t = canvasTexture(256, 256, (g, W) => { const r = rng(kind === 'tile' ? 5 : 9); g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, W, W); if (kind === 'tile') for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = (i + (j % 2) / 2) * 32, y = j * 32, v = 0.06 * r(); for (const o of [0, -W]) { g.fillStyle = `rgba(0,0,0,${v})`; g.fillRect(x + o, y, 32, 32); g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(x + o, y + 27, 32, 5); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + o, y, 3, 32); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + o + 11, y, 7, 27); } } else for (let i = 0; i < 16; i++) { const q = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); q.addColorStop(0, 'rgba(0,0,0,.3)'); q.addColorStop(0.4, 'rgba(255,255,255,.25)'); q.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = q; g.fillRect(i * 16, 0, 16, W); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };

// ============================================================ 形狀
const uvOf = (name, m, sub) => { const c = CELLS[name].i, x = c % NX, y = Math.floor(c / NX), P = PAD; let y0 = y + P, y1 = y + 1 - P; if (sub !== undefined) { y0 = y + sub / 4 + 0.004; y1 = y + (sub + 1) / 4 - 0.004; } const a = (x + P) / NX, b = (x + 1 - P) / NX; return m ? [b, 1 - y1 / NY, a, 1 - y0 / NY] : [a, 1 - y1 / NY, b, 1 - y0 / NY]; };
const PAL = { shop: ['#f2eee4', '#efe3c4', '#f2e6d2', '#dfe6e2', '#f0d9cf', '#d9e2e9', '#e9e4da', '#f3e2cc', '#cfdccb', '#f4e6b4'], pop: ['#e39a5a', '#6fa8b8', '#d97a6a', '#9ab86a', '#e6c04a', '#7f93c0'], home: ['#f0ece2', '#ece2ca', '#e6dabb', '#dde4df', '#ead59f', '#d3dbe3', '#e9c6b0', '#ece8e2', '#c9d0d6', '#d3dec2', '#dfbfac', '#c2c9d0', '#efe9dc', '#e3dccb'], wood: ['#a08468', '#bcae94', '#93a594', '#9aaab2', '#cdc5b0', '#a8957f', '#d2c9a8', '#8fa9a6', '#8a8490', '#a3b48c', '#8499a8', '#dcd7c8', '#d9d5c9', '#c5a57c', '#bf9c8c', '#8a7460', '#b5aa98'], flat: ['#efe9dc', '#e2dccf', '#dfe3e6', '#f3eadc', '#e6e0d4'], office: ['#e6e4de', '#d9dadb', '#e4dac8', '#cfd6da'], shed: ['#c9ced0', '#b9c6cc', '#d4d0c4', '#a9bcb4', '#c4b8ac'] };
const TILE = ['#94503c', '#8a4636', '#7a4a3e', '#5f5048', '#9c5f46', '#56606a', '#6f453f', '#4a4542', '#54473f'], ZINC = ['#9aa4a8', '#84584a', '#5f7f72', '#64809a', '#94483c', '#b0b4b0', '#7f8a8c'], RUSTZ = ['#8a5a48', '#7a4f42', '#9aa4a8', '#8f6a58', '#6f4a40', '#a3a8a8', '#7f8a80', '#6a5f58', '#8f8a82'], FLAT = ['#b9b6ae', '#a9a7a0', '#c4c0b6', '#9fa19e'];
const C0 = {}; const K = (h) => C0[h] || (C0[h] = col(h)), WHITE = new THREE.Color(1, 1, 1), mul = (c, k) => new THREE.Color(c.r * k, c.g * k, c.b * k);
const ARC = 2.3;   // 騎樓多深

export function drawCity(O, TR, bat, wall, circles, occ) {
  const B = bat('city'), T = bat('cityTile'), Z = bat('cityZinc'), R = bat('blockTop'); let id = 0;
  for (const [f, H, , slope, far, kind, front, open] of O.blocks) {
    id++; const P = un(f), n = P.length; if (n < 3) continue;
    const r = rng(id * 7919 + Math.round(P[0][0] * 3)), pick = (a) => a[Math.floor(r() * a.length)];
    let lo = 0, hi = 0; if (!far || TR.top) { [lo, hi] = TR.minMax(P, 6); if (hi < 0.03) lo = hi = 0; }
    const len = (i) => Math.hypot(P[(i + 1) % n][0] - P[i][0], P[(i + 1) % n][1] - P[i][1]), steep = hi - lo > 0.35;
    const box = (F, x0, x1, y0, y1, z0, z1, c, faces = 'flrtd', cellN = 'white') => { const q = (a, b, d, e) => B.quad(F(a[0], a[1], a[2]), F(b[0], b[1], b[2]), F(d[0], d[1], d[2]), F(e[0], e[1], e[2]), uvOf(cellN), c); if (faces.includes('f')) q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); if (faces.includes('l')) q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); if (faces.includes('r')) q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); if (faces.includes('t')) q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); if (faces.includes('d')) q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); if (faces.includes('b')) q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]); };
    // 一條邊的座標框：x 沿著牆（從外面看左到右）、y 高、z 往外
    const frame = (i) => { const a = P[i], b = P[(i + 1) % n], L = len(i) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; return (x, y, z = 0) => [a[0] + ux * x + uy * z, hi + y, -(a[1] + uy * x - ux * z)]; };
    const W = (F, x0, x1, y0, y1, name, c, z = 0, m = false, sub) => B.quad(F(x0, y0, z), F(x1, y0, z), F(x1, y1, z), F(x0, y1, z), uvOf(name, m, sub), c);

    // ---- 這一棟的做法
    const k = kind, LV = Math.max(1, Math.round((H - 0.5) / 3.4)), fac = (...a) => pick(a); let U = 4.2, up, gr, side = 'blank', sideG = 'plainG', back = 'vents', backG = 'backD', base, lev = LV, arcade = false, ledge = 0, par = 0.7, roof = 'flat', bump = 0, gcol = null;
    if (k === 0 || k === 13) { U = 4; up = side = back = 'home'; gr = 'homeD'; sideG = backG = 'homeW'; base = K(pick(PAL.home)); roof = k === 13 ? 'zinc' : 'tile'; lev = H > 5.6 ? 2 : 1; if (k === 13) { U = 3; gr = 'homeW'; } }
    else if (k === 1) { U = 4; up = side = back = 'plankW'; gr = 'plankD'; sideG = backG = 'plankW'; base = K(pick(PAL.wood)); roof = 'zinc'; lev = H > 5.6 ? 2 : 1; bump = 0.9; if (r() < (lev > 1 ? 0.8 : 0.45)) { bump = 0; gr = 'homeD'; sideG = backG = 'homeW'; gcol = K(pick(PAL.home)); if (lev < 2) { up = 'home'; } } }      // 兩層的：多半是一樓水泥、二樓木板
    else if (k === 2) { U = 5.6; up = fac('louver', 'sash', 'slide', 'pairAC', 'grilleW', 'fins', 'louverW', 'slide', 'pairAC'); base = K(pick(PAL.shop)); arcade = true; ledge = r() < 0.6 ? 0.5 : 0; roof = lev <= 2 && r() < 0.7 ? fac('zinc', 'tile', 'zinc') : 'flat'; }
    else if (k === 14) { U = 6.4; up = fac('home', 'grilleW', 'slide'); gr = 'homeD'; back = 'grilleW'; base = K(pick(PAL.home)); roof = fac('tile', 'tile', 'zinc'); ledge = 0.6; lev = Math.min(lev, 3); }
    else if (k === 3) { U = 4.6; up = fac('balcony', 'corr', 'balcony'); gr = fac('gate', 'homeW', 'corr'); back = 'grilleW'; side = 'vents'; base = K(pick(PAL.flat)); ledge = 0.25; }
    else if (k === 4) { U = 5; up = side = back = fac('ribbon', 'ribbon', 'curtB', 'slide', 'curtG', 'fins'); gr = 'lobby'; sideG = 'glassD'; base = K(pick(PAL.office)); par = 1.1; }
    else if (k === 5) { U = 4.2; up = back = 'hotel'; side = 'blank'; gr = 'lobby'; base = K(pick(PAL.flat)); ledge = 0.15; par = 1.1; }
    else if (k === 6) { U = 5; up = back = 'school'; gr = fac('school', 'corr'); backG = 'school'; base = K(pick(PAL.flat)); roof = n === 4 ? fac('tile', 'zinc') : 'flat'; ledge = 0.7; }
    else if (k === 7) { U = 6; up = fac('ribbon', 'curtB', 'curtG'); gr = 'glassD'; side = 'blank'; sideG = 'glassW'; base = K(pick(PAL.office)); par = 1.4; }
    else if (k === 8) { U = 6; up = side = back = 'sheetW'; gr = 'bigroll'; sideG = backG = 'sheet'; base = K(pick(PAL.shed)); roof = n === 4 ? 'zinc' : 'flat'; lev = Math.min(lev, 2); }
    else if (k === 9) { U = 5; up = side = back = gr = sideG = backG = 'deck'; base = K('#e6e3da'); par = 1.0; }
    else if (k === 11 || k === 12) { U = 4; up = side = back = gr = sideG = backG = 'arch'; base = K(k === 11 ? '#f4f3ee' : '#efe3cc'); roof = k === 11 ? 'flat' : 'tile'; }
    else { up = side = back = 'blank'; gr = 'plainG'; base = K('#e6e3da'); roof = 'zinc'; }
    let MB = null; if (n !== 4 && roof !== 'flat') { // 不是四角形的：住家用外接長方形蓋一個完整的斜屋頂（凹進去的地方就是屋簷），其他的平頂
      let best = null, ar = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); ar += (a[0] * b[1] - b[0] * a[1]) / 2; if (l < 1) continue; const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; let s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9; for (const p of P) { const s = p[0] * ux + p[1] * uy, t = -p[0] * uy + p[1] * ux; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); } const A = (s1 - s0) * (t1 - t0); if (!best || A < best.A) best = { A, q: [[s0, t0], [s1, t0], [s1, t1], [s0, t1]].map(([s, t]) => [s * ux - t * uy, s * uy + t * ux]) }; }
      if (best && (k === 0 || k === 1 || k === 13 || k === 14 || k === 8) && Math.abs(ar) / best.A > 0.6) MB = best.q; else roof = 'flat'; }
    const fh = (H - bump) / lev, y1 = H, rowUnits = r() < (k === 14 ? 0.85 : 0.45), hue = Math.floor(r() * 50);
    const unitCol = (j) => (k === 2 || k === 14) && rowUnits ? k === 2 ? K((r() < 0.12 ? PAL.pop : PAL.shop)[(j * 3 + hue) % 6]) : K(PAL.home[(j * 5 + hue) % PAL.home.length]) : base, upK = Array.from({ length: 24 }, () => pick(['upA', 'upA', 'upB', 'upC', 'home', 'grilleW'])), gdK = Array.from({ length: 24 }, () => pick(['homeD', 'gdA', 'gdA', 'gdB', 'gdC'])), fd = typeof open === 'number' ? open : open ? 3.4 : 0;

    if (k === 10) { // 只有頂的棚子
      for (let i = 0; i < n; i++) { const F = frame(i); box(F, 0.1, 0.35, lo - hi - 0.3, H - 0.3, -0.35, -0.1, K('#a9aeb0'), 'flrb'); const q = F(0.22, 0, -0.22); if (!far) circles.push(q[0], q[2], 0.18); B.quad(F(0, H - 0.4, 0.3), F(len(i), H - 0.4, 0.3), F(len(i), H, 0.3), F(0, H, 0.3), uvOf('white'), K('#c9cdcd')); }
      Z.flat(P, hi + H, 2, K(pick(ZINC))); continue;
    }
    // ---- 騎樓：四角形的店屋，正面一樓往裡縮
    const L0 = len(front), canArc = arcade && n === 4 && !far && !steep && L0 > 5 && len((front + 1) % 4) > 8 && fh > 2.9, D = ARC;
    const along = (i, fromEnd) => { const a = P[i], b = P[(i + 1) % n], L = len(i); return fromEnd ? [b[0] + (a[0] - b[0]) / L * D, b[1] + (a[1] - b[1]) / L * D] : [a[0] + (b[0] - a[0]) / L * D, a[1] + (b[1] - a[1]) / L * D]; };
    let inL, inR; if (canArc) { inL = along((front + 3) % 4, true); inR = along((front + 1) % 4, false); }
    for (let i = 0; i < n; i++) {
      const L = len(i); if (L < 0.05) continue; const F = frame(i), isF = i === front, isB = n === 4 ? i === (front + 2) % 4 : !isF && L > 8 && i % 2 === front % 2, m = Math.max(1, Math.round(L / U)), u = L / m, y0 = lo - hi - 0.3;
      const arcS = canArc && (i === (front + 1) % 4 || i === (front + 3) % 4), x0 = arcS && i === (front + 1) % 4 ? D : 0, x1 = arcS && i === (front + 3) % 4 ? L - D : L;
      if (!far && !(canArc && (isF || arcS))) wall(P[i], P[(i + 1) % n], true);
      const g = isF ? gr : isB ? backG : sideG, v = isF ? up : isB ? back : side;
      if (!(canArc && isF)) { // 一樓
        const nm = m, a = x0, w = (x1 - x0) / nm; if (bump) { for (let j = 0; j < m; j++) W(F, j * u, (j + 1) * u, y0, bump, 'stilt', WHITE); } else if (y0 < -0.35) W(F, x0, x1, y0, 0, 'plainG', base);
        for (let j = 0; j < nm; j++) { const c = gcol || (isF && (k === 2) ? WHITE : isF || isB ? unitCol(j) : base); let q = g; if (k === 2 && isF) q = shopCell(r); else if (isF && k === 14) q = gdK[j % 24]; else if (isF && (k === 0 || k === 1) && j) q = k && !gcol ? 'plankW' : 'homeW'; else if (!isF && !isB && k === 0 && r() < 0.35) q = 'plainG'; else if (k === 8 && isF) q = r() < 0.35 ? 'bigopen' : j % 2 ? 'sheet' : 'bigroll'; else if (k === 5 && !isF) q = 'plainG'; W(F, a + j * w, a + (j + 1) * w, bump, bump + fh, q, c, 0, r() < 0.5 && k !== 2); }
      }
      for (let s = 1; s < lev; s++) for (let j = 0; j < m; j++) { let q = v; if (isF && (k === 2 || k === 3) && r() < 0.12) q = 'pairAC'; if (k === 14 && isF) q = upK[j % 24]; if (k === 0 && !isF && r() < 0.3) q = 'blank'; W(F, j * u, (j + 1) * u, bump + s * fh, bump + (s + 1) * fh, q, isF || isB ? unitCol(j) : base); }
      if (far) continue;
      if (ledge && (isF || (isB && k !== 2 && k !== 14))) for (let s = 1; s < lev; s++) box(F, 0, L, bump + s * fh - 0.14, bump + s * fh + 0.02, 0, ledge, mul(base, 0.94), 'flrtd');
      if (k === 2 && isF && open && !canArc && lev > 1) box(F, 0, L, fh - 0.25, fh - 0.1, 0, 1.3, K('#c9c5ba'), 'flrtd');
      if ((k === 2 || k === 14) && isF) for (let j = 0; j <= m; j++) { const x = Math.min(L - 0.15, Math.max(0.15, j * u)); box(F, x - 0.15, x + 0.15, k === 2 ? fh : 0, H, 0, 0.14, mul(base, 0.97), 'flr'); }   // 一間一間中間的牆柱
      if ((k === 7 || k === 4 || k === 5) && isF && open) { box(F, L * 0.3, L * 0.7, fh - 0.5, fh - 0.15, 0, 3, K('#d5d6d4'), 'flrtd'); for (const x of [L * 0.32, L * 0.68]) { box(F, x - 0.15, x + 0.15, 0, fh - 0.5, 2.5, 2.8, K('#c4c5c2'), 'flrb'); const q = F(x, 0, 2.65); circles.push(q[0], q[2], 0.24); } }
      if (k === 2 && isF) for (let j = 0; j < m; j++) if (r() < 0.86) { const si = Math.floor(r() * SIGNS.length), y = fh - 0.85, sh = 0.66, z = canArc || !open || lev < 2 ? 0.1 : 1.36; box(F, j * u + 0.35, (j + 1) * u - 0.35, y, y + sh, 0, z, K('#6a6a68'), 'lrtd'); W(F, j * u + 0.35, (j + 1) * u - 0.35, y, y + sh, 'sign' + Math.floor(si / 4), WHITE, z + 0.01, false, si % 4); if (r() < 0.16 && lev > 1) { const x = j * u + 0.25, y2 = fh + 0.9; box(F, x - 0.06, x + 0.06, y2, y2 + 1.9, 0.15, 1.15, K(['#c8302a', '#1f4a8a', '#f0c63a', '#2a8a5a'][si % 4]), 'flrtd'); } }
      if ((k === 0 || k === 14 || (k === 1 && !bump)) && isF && fd >= 2.6 && L > 4 && !steep) homeFront({ k, F, L, m, u, fh, lev, H, bump, fd, base, unitCol, r, pick, box, W, B, Z, K, mul, circles: circles || [], wall, g0: lo - hi, uv: uvOf });
      if ((k === 0 || k === 14) && isF && fd < 2.6 && L > 4) { const c = K(pick(ZINC)), y = Math.min(fh, 3.4) - 0.2, d = 0.9, q = (a, b) => { Z.quad(F(a, y - 0.35, d), F(b, y - 0.35, d), F(b, y, 0.02), F(a, y, 0.02), [0, 0, (b - a) / 2, 0.5], c); B.quad(F(b, y - 0.39, d), F(a, y - 0.39, d), F(a, y - 0.04, 0.02), F(b, y - 0.04, 0.02), uvOf('white'), K('#7f7b74')); }; if (k === 14) for (let j = 0; j < m; j++) q(j * u + 0.1, (j + 1) * u - 0.1); else q(L * 0.05, L * 0.6); }
      if (k === 1 && isF && open && bump) { // 門口：浪板雨棚、木頭走廊、樓梯（甘榜屋，照 2026-02 街景）
        const wd = K(pick(['#8a7a66', '#6d4f38', '#efece2', '#a9aca8'])), zc = K(pick(ZINC)), ph = bump + Math.min(fh, 3) - 0.3, porch = r() < 0.65, dp = porch ? 1.9 : 1.1, a = porch ? L * 0.05 : Math.max(0.1, u * 0.1), b = porch ? L * (0.55 + 0.4 * r()) : Math.min(L - 0.1, u * 0.9), sx = porch ? b - 1.3 : (a + b) / 2, g0 = lo - hi - 0.05;
        const slope = (x0, x1, y1, y0s, z1) => { Z.quad(F(x0, y0s, z1), F(x1, y0s, z1), F(x1, y1, 0), F(x0, y1, 0), [0, 0, (x1 - x0) / 2, 1], zc); B.quad(F(x1, y0s - 0.05, z1), F(x0, y0s - 0.05, z1), F(x0, y1 - 0.05, 0), F(x1, y1 - 0.05, 0), uvOf('white'), K('#6f6a62')); box(F, x0, x1, y0s - 0.14, y0s, z1 - 0.03, z1, mul(zc, 0.7), 'f'); };
        slope(a - 0.3, b + 0.3, ph + 0.35, ph - 0.1, dp + 0.5);
        if (porch) { box(F, a, b, bump - 0.14, bump + 0.02, 0, dp, wd, 'flrtd'); for (const x of [a + 0.08, (a + b) / 2, b - 0.08]) { box(F, x - 0.06, x + 0.06, g0 - 0.3, ph, dp - 0.14, dp - 0.02, wd, 'flrb'); const q = F(x, 0, dp - 0.1); if (circles) circles.push(q[0], q[2], 0.14); }
          if (bump) { const e1 = sx - 0.6; for (const y of [0.45, 0.85]) box(F, a, e1, bump + y, bump + y + 0.06, dp - 0.1, dp - 0.04, wd, 'flrtd'); for (let x = a + 0.3; x < e1; x += 0.3) box(F, x, x + 0.04, bump, bump + 0.85, dp - 0.09, dp - 0.05, wd, 'flr'); } }
        if (bump) { const z0 = porch ? dp : 0, m2 = 4, tr = bump / m2; if (!porch) box(F, sx - 0.65, sx + 0.65, bump - 0.14, bump, 0, 0.9, wd, 'flrtd'); const zs = porch ? dp : 0.9; for (let j = 0; j < m2; j++) box(F, sx - 0.55, sx + 0.55, j === m2 - 1 ? g0 - 0.3 : bump - tr * (j + 1) - 0.08, bump - tr * (j + 1) + 0.06, zs + j * 0.27, zs + (j + 1) * 0.27, K('#a39a8a'), 'flrt'); void z0; for (const x of [sx - 0.6, sx + 0.6]) { const p = F(x, bump + 0.85, zs), q = F(x, 0.85, zs + 1.1), t = 0.05; B.quad([p[0], p[1] - t, p[2]], [q[0], q[1] - t, q[2]], q, p, uvOf('white'), wd); B.quad([q[0], q[1] - t, q[2]], [p[0], p[1] - t, p[2]], p, q, uvOf('white'), wd); box(F, x - 0.03, x + 0.03, g0, 0.85, zs + 1.05, zs + 1.11, wd, 'flrb'); } }
      }
    }
    if (canArc) { // 騎樓裡面：地磚、天花板、店面、柱子
      const F = frame(front), m = Math.max(1, Math.round(L0 / U)), u = L0 / m, a = P[front], b = P[(front + 1) % 4], V = (p, y) => [p[0], hi + y, -p[1]], mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], top = fh - 0.1;
      wall(P[(front + 3) % 4], inL, true); wall(inL, inR, true); wall(inR, P[(front + 2) % 4], true);
      for (let j = 0; j < m; j++) { const t0 = j / m, t1 = (j + 1) / m, A = mix(a, b, t0), E = mix(a, b, t1), A2 = mix(inL, inR, t0), E2 = mix(inL, inR, t1); B.quad(V(A, 0.045), V(E, 0.045), V(E2, 0.045), V(A2, 0.045), uvOf('tiles'), WHITE); B.quad(V(A2, top), V(E2, top), V(E, top), V(A, top), uvOf('ceil'), WHITE); B.quad(V(A2, 0), V(E2, 0), V(E2, top), V(A2, top), uvOf(shopCell(r)), WHITE); }
      B.quad(F(0, lo - hi - 0.1, 0), F(L0, lo - hi - 0.1, 0), F(L0, 0.045, 0), F(0, 0.045, 0), uvOf('white'), K('#a9a49a')); box(F, 0, L0, fh - 0.86, fh, -0.25, 0.0, base, 'fbd');
      for (let j = 0; j <= m; j++) { const x = Math.min(L0 - 0.2, Math.max(0.2, j * u)), c = rowUnits ? unitCol(j) : base; box(F, x - 0.2, x + 0.2, 0, fh - 0.84, -0.4, 0, c, 'flrb'); const q = F(x, 0, -0.2); circles.push(q[0], q[2], 0.27); }
    }

    // ---- 屋頂
    const yt = hi + H;
    if (roof === 'flat') {
      R.flat(P, yt, 4, K(pick(FLAT)));
      if (!far) { // 女兒牆（外面、頂、裡面）
        const t = 0.18; for (let i = 0; i < n; i++) { const F = frame(i), L = len(i); if (L < 0.4) continue; W(F, 0, L, H, H + par, 'white', base); B.quad(F(0, H + par, 0), F(L, H + par, 0), F(L, H + par, -t), F(0, H + par, -t), uvOf('white'), mul(base, 0.95)); B.quad(F(L, H, -t), F(0, H, -t), F(0, H + par, -t), F(L, H + par, -t), uvOf('white'), mul(base, 0.85)); }
        if (L0 > 7) { const F = frame(front), dp = n === 4 ? len((front + 1) % 4) : 8, m = Math.max(1, Math.round(L0 / 12)); for (let j = 0; j < m; j++) { const x = (j + 0.5) * L0 / m + (r() - 0.5) * 2, z = -Math.min(dp - 2.2, 2.5 + r() * 6); if (r() < 0.6) box(F, x - 0.8, x + 0.8, H, H + 1.5, z - 1.5, z, K(pick(['#3a6a9a', '#26282a', '#d9d9d2', '#3a6a9a'])), 'flrtb'); else if (lev > 2) box(F, x - 1.5, x + 1.5, H, H + 2.4, z - 1.8, z + 1.2, base, 'flrtb'); } }
      }
    } else {
      const RP = MB || P, rl = (i) => Math.hypot(RP[(i + 1) % 4][0] - RP[i][0], RP[(i + 1) % 4][1] - RP[i][1]), b0 = rl(0) >= rl(1) ? 0 : 1, Q = [0, 1, 2, 3].map((i) => RP[(i + b0) % 4]), cx = (Q[0][0] + Q[1][0] + Q[2][0] + Q[3][0]) / 4, cy = (Q[0][1] + Q[1][1] + Q[2][1] + Q[3][1]) / 4, lx = Q[1][0] - Q[0][0], ly = Q[1][1] - Q[0][1], LL = Math.hypot(lx, ly) || 1, W2 = Math.hypot(Q[2][0] - Q[1][0], Q[2][1] - Q[1][1]) / 2, ux = lx / LL, uy = ly / LL;
      const hip = k === 0 ? r() < 0.5 : k === 6 || k === 12, ov = k === 8 ? 0.4 : 0.7, rise = Math.min(k === 8 ? 2.6 : 3.2, W2 * (roof === 'tile' ? 0.52 : 0.34)) * (k === 12 ? 1.5 : 1), yr = yt + rise, drop = rise * ov / W2, G = roof === 'tile' ? T : Z, rc = K(pick(roof === 'tile' ? TILE : k === 1 || k === 13 ? RUSTZ : ZINC)), SL = Math.hypot(W2 + ov, rise + drop), h = hip ? Math.max(0.3, LL / 2 - W2 * 0.9) : LL / 2 + ov * 0.6;
      const pt = (s, t, y) => [cx + ux * s - uy * t, y, -(cy + uy * s + ux * t)], e = LL / 2 + (hip ? ov : ov * 0.6), w = W2 + ov, ye = yt - drop;
      const uvq = (q, u, vv) => { const c = G.count; return [c, u, vv, q]; };
      const face = (pts, uvs, c) => { const s = G.count, a = pts[0], b = pts[1], d = pts[2], X = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], Y = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], N = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]], l = Math.hypot(...N) || 1; pts.forEach((p, i) => { G.p.push(...p); G.n.push(N[0] / l, N[1] / l, N[2] / l); G.c.push(c.r, c.g, c.b); G.u.push(uvs[i][0] / 2, uvs[i][1] / 2); }); for (let i = 1; i + 1 < pts.length; i++) G.i.push(s, s + i, s + i + 1); }; void uvq;
      face([pt(-e, -w, ye), pt(e, -w, ye), pt(h, 0, yr), pt(-h, 0, yr)], [[-e, 0], [e, 0], [h, SL], [-h, SL]], rc); face([pt(e, w, ye), pt(-e, w, ye), pt(-h, 0, yr), pt(h, 0, yr)], [[-e, 0], [e, 0], [h, SL], [-h, SL]], rc);
      if (hip) { face([pt(e, -w, ye), pt(e, w, ye), pt(h, 0, yr)], [[-w, 0], [w, 0], [0, SL]], rc); face([pt(-e, w, ye), pt(-e, -w, ye), pt(-h, 0, yr)], [[-w, 0], [w, 0], [0, SL]], rc); }
      else for (const s of [1, -1]) { const a = pt(s * LL / 2, -s * W2, yt), b = pt(s * LL / 2, s * W2, yt), c = pt(s * LL / 2, 0, yr - 0.05), q = uvOf(k === 1 ? 'plank' : k === 8 ? 'sheet' : 'white'); const o = B.count, N = [ux * s, 0, -uy * s]; for (const [p, uu, vv] of [[a, q[0], q[1]], [b, q[2], q[1]], [c, (q[0] + q[2]) / 2, q[3]]]) { B.p.push(...p); B.n.push(...N); B.c.push(base.r, base.g, base.b); B.u.push(uu, vv); } B.i.push(o, o + 1, o + 2); }
      // 屋簷底下、簷口板（從下面看才不是空的）
      if (!far) { const dk = mul(rc, 0.55), E = [[-e, -w], [e, -w], [e, w], [-e, w]].map(([s, t]) => pt(s, t, ye)); B.quad(E[3], E[2], E[1], E[0], uvOf('white'), K('#8a857a')); if (hip) for (let i = 0; i < 4; i++) { const a = E[i], b = E[(i + 1) % 4]; B.quad([a[0], a[1] - 0.16, a[2]], [b[0], b[1] - 0.16, b[2]], b, a, uvOf('white'), dk); } else for (const [a, b] of [[E[0], E[1]], [E[2], E[3]]]) B.quad([a[0], a[1] - 0.16, a[2]], [b[0], b[1] - 0.16, b[2]], b, a, uvOf('white'), dk); }
    }
    if (k === 11) { // 圓頂、宣禮塔
      let cx = 0, cy = 0; for (const p of P) { cx += p[0] / n; cy += p[1] / n; } const q = Math.min(6, Math.sqrt(Math.abs(P.reduce((a, p, i) => { const b = P[(i + 1) % n]; return a + p[0] * b[1] - b[0] * p[1]; }, 0)) / 2) * 0.28), dc = K(pick(['#c9a23a', '#3a7ab0', '#3f8a6a'])), m = 14, v = 7, at = (i, j) => { const a = i / m * Math.PI * 2, b = j / v * Math.PI / 2, o = q * Math.cos(b) * (1 + 0.08 * Math.sin(b * 2)); return [cx + Math.cos(a) * o, yt + 1 + q * 1.1 * Math.sin(b), -(cy + Math.sin(a) * o)]; };
      for (let i = 0; i < m; i++) { const a = at(i, 0), b = at(i + 1, 0); B.quad([a[0], yt, a[2]], [b[0], yt, b[2]], b, a, uvOf('white'), K('#f4f3ee')); for (let j = 0; j < v; j++) B.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), uvOf('white'), dc); }
      const F = frame(front), MH = H + q * 2 + 7; box(F, 0.6, 2.6, 0, MH, -3.2, -1.2, K('#f4f3ee'), 'flrbt'); box(F, 0.3, 2.9, MH - 3, MH - 2.7, -3.5, -0.9, K('#e0ded4'), 'flrbtd'); for (const [s, o] of [[0, 1.0], [1, 0.55], [2, 0.15]]) box(F, 1.6 - o, 1.6 + o, MH + s * 0.7, MH + s * 0.7 + 0.7, -2.2 - o, -2.2 + o, dc, 'flrbt');
    }
    if (!far && occ && H > 3.5) { const q = canArc ? [P[(front + 3) % 4], inL, inR, P[(front + 2) % 4]].flat() : f; occ.push(q.length / 2, yt - 0.8, ...q); }
  }
}
const SHOPS = ['roll0', 'kopi0', 'mart', 'roll1', 'glassD', 'tools', 'roll2', 'fold', 'glassW', 'kopi1', 'roll3', 'tyre', 'glassD', 'roll4', 'mart'];
const shopCell = (r) => SHOPS[Math.floor(r() * SHOPS.length)];
