// 河濱的尖頂帳篷 6 × 6 公尺（頂 5.5、簷 2.3；錐面是凹曲線），四根細白鐵柱，底下一攤。三種版本：
//   satay 沙爹（預設）  gula 棕櫚糖霜淇淋  souvenir 紀念品
// 帳篷色用參數：satay(site, kit, { cloth: '#C9C6BE' })（灰白）、{ cloth: '#E2C98A' }（米黃）。fringe：朝河那一邊垂的亮片簾，false = 不掛。
// 場地是一個點：原點在帳篷正中間的地面，+z 朝河（顧客那一面）。參考：2024 年 2 月夜景裡的帳篷列（朝河掛紫藍亮片簾、頂上拉一串燈泡）。
import { C, shade, fan, cyl, rod, lathe, box, WHITE } from '../lmkit.js';
import { begin, H, rnd, LAMP, INK, canvasRoof, hem, line, skin, card, packet, bottle, can, jar, stack, basket, plate, tub, chair, foldTable, crate, gas, bulb, wire, aboard, turn } from './wf_parts.js';

const GREY = '#C9C6BE', CREAM = '#E2C98A';

function tent(site, kit, o) {
  const T = begin(site, kit), { F, A, a } = T, col = H(o.cloth, 1.12), R = 3, EY = 2.36, white = H('#eceded');
  canvasRoof(A, F, { x0: -R, x1: R, z0: -R, z1: R, y: EY, top: 5.46, rx: 0.05, cols: 4, rows: 5, col, inn: shade(col, 0.9), prof: (t) => 0.42 * t + 0.58 * t ** 2.5, sag: 0.1, seam: 0.045 });
  const q = [[-R, R, R, R], [R, R, R, -R], [R, -R, -R, -R], [-R, -R, -R, R]];
  for (const [ax, az, bx, bz] of q) hem(A, line(F, [ax, EY, az], [bx, EY, bz], 6), 0.2, shade(col, 0.96), { wave: 0.05 });
  if (o.fringe !== false) hem(A, line(F, [-R + 0.05, EY - 0.17, R + 0.02], [R - 0.05, EY - 0.17, R + 0.02], 21), 0.24, WHITE, { wave: 0.07, cols: (o.fringe || ['#4a3fd0', '#7a4be0', '#3a62e8', '#9a6af0', '#4a3fd0', '#2f49c0']).map((c) => H(c, 1.7)) });
  cyl(A, F, 0, 0, 0.1, 0.03, 5.44, 5.6, shade(col, 0.9), { seg: 6, m: 0 }); // 頂上的小帽
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const X = x * (R - 0.08), Z = z * (R - 0.08); cyl(A, F, X, Z, 0.032, 0.032, 0, EY, white, { seg: 6, m: 0 }); box(a, F, X - 0.12, X + 0.12, 0, 0.03, Z - 0.12, Z + 0.12, H('#8a8f92'), 'fblrt', 0); rod(a, F.p(X, 1.8, Z), F.p(X - x * 0.5, EY - 0.03, Z), 0.016, 0.016, white, { seg: 3 }); rod(a, F.p(X, 1.8, Z), F.p(X, EY - 0.03, Z - z * 0.5), 0.016, 0.016, white, { seg: 3 }); site.post(X, Z, 0.12); }
  for (const [ax, az, bx, bz] of q) rod(a, F.p(ax * 0.973, EY - 0.03, az * 0.973), F.p(bx * 0.973, EY - 0.03, bz * 0.973), 0.02, 0.02, white, { seg: 4 });
  for (const s of [-1, 1]) { // 裡面兩串燈泡
    const p = wire(a, F, [-2.85, EY - 0.02, s * 1.0], [2.85, EY - 0.02, s * 1.0], 5, 0.13, 0.009); for (let i = 1; i < 5; i++) bulb(a, F, p[i][0], p[i][1] - 0.07, p[i][2], 0.055, i % 2 ? LAMP : { r: 4.2, g: 3.1, b: 1.2 });
  }
  return T;
}

// ================================================================ 沙爹
export function satay(site, kit, o = {}) {
  const T = tent(site, kit, { cloth: GREY, ...o }), { F, A, a, s, art } = T, steel = H('#a4abae'), char = H('#2a2523'), meat = [H('#8a4a22'), H('#a85f2a'), H('#743a1a')], wood = H('#e0c48c'), white = H('#f1f2ee'), red = H('#c8261f', 1.5);
  // 烤架：長條鐵槽，紅紅的炭、一排排沙爹
  const gx0 = -2.35, gx1 = -0.55, gz = 1.62, gy = 0.84;
  box(A, F, gx0, gx1, gy - 0.16, gy, gz - 0.17, gz + 0.17, H('#5b5f62'), 'fblrd', 0); box(A, F, gx0 + 0.02, gx1 - 0.02, gy - 0.1, gy - 0.045, gz - 0.15, gz + 0.15, char, 't', 0);
  for (const x of [gx0 + 0.1, gx1 - 0.1]) for (const z of [gz - 0.13, gz + 0.13]) rod(a, F.p(x, 0, z), F.p(x, gy - 0.15, z), 0.018, 0.018, char, { seg: 4 }); for (const z of [gz - 0.16, gz + 0.15]) box(a, F, gx0 - 0.02, gx1 + 0.02, gy, gy + 0.015, z, z + 0.012, steel, 'fbt', 0);
  for (let i = 0; i < 9; i++) { const x = gx0 + 0.12 + i * 0.195, z = gz + 0.12 * (rnd(i, 1) - 0.5); box(a, F, x - 0.06, x + 0.06, gy - 0.05, gy - 0.015, z - 0.07, z + 0.07, i % 3 ? { r: 2.6, g: 0.55, b: 0.08 } : { r: 3, g: 1.2, b: 0.2 }, 'flrt', 0); }
  const stick = (x, z, y, k, m = meat[k % 3]) => { rod(a, F.p(x, y, z - 0.13), F.p(x, y, z + 0.29), 0.006, 0.006, wood, { seg: 3 }); box(a, F, x - 0.02, x + 0.02, y - 0.012, y + 0.026, z - 0.13, z + 0.09, m, 'flrt', 0); };
  for (let i = 0; i < 20; i++) stick(gx0 + 0.09 + i * 0.085, gz + 0.05 * (i % 2), gy + 0.03, i);
  // 長桌：花布、一盤盤沙爹、飯糰、花生醬桶
  const X0 = -0.35, X1 = 1.75, Z0 = 1.2, Z1 = 1.88, TY = 0.78;
  foldTable(a, F, X0, X1, Z0, Z1, TY, white);
  { const xs = Array.from({ length: 9 }, (_, i) => X0 - 0.02 + (X1 - X0 + 0.04) * i / 8), uv = art.batik; skin(A, [xs.map((x, i) => F.p(x, TY - 0.4, Z1 + 0.03 + 0.03 * (i % 2))), xs.map((x) => F.p(x, TY + 0.008, Z1 + 0.02))], red, (i, j) => (j ? 1 : i % 2 ? 1.05 : 0.78)); box(a, F, X0 - 0.02, X1 + 0.02, TY, TY + 0.008, Z0, Z1 + 0.02, red, 't', 0); for (let i = 0; i < 6; i++) card(s, F, X0 + 0.02 + i * 0.35, X0 + 0.35 + i * 0.35, TY - 0.2, TY - 0.04, Z1 + 0.065, uv, 1.2, false); }
  for (let k = 0; k < 3; k++) { const x = -0.12 + k * 0.44; plate(a, F, x, TY + 0.01, 1.62, 0.18, white); for (let i = 0; i < 5; i++) stick(x - 0.1 + i * 0.05, 1.6, TY + 0.055 + 0.015 * (i % 2), i + k); }
  for (let i = 0; i < 9; i++) { const x = -0.2 + (i % 4) * 0.14 + (i > 5 ? 0.1 : 0), y = TY + 0.01 + (i > 5 ? 0.09 : 0), z = 1.3 + (i > 3 ? 0.06 : 0); box(a, F, x - 0.055, x + 0.055, y, y + 0.095, z - 0.05, z + 0.05, [H('#8fae3c'), H('#a9c04c'), H('#7d9a34')][i % 3], 'flrt', 0); } // 包葉子的飯糰
  for (const [x, z, c, f] of [[0.62, 1.36, '#e9e4d4', '#a8602a'], [0.92, 1.36, '#2f74c8', '#a8602a'], [1.24, 1.4, '#f2b81d', '#c23a1c']]) { cyl(a, F, x, z, 0.11, 0.13, TY + 0.01, TY + 0.2, H(c), { seg: 8, m: 0, k0: 0.8 }); can(a, F, x, TY + 0.17, z, 0.118, 0.012, H(f), H(f), 8); rod(a, F.p(x, TY + 0.18, z), F.p(x + 0.1, TY + 0.36, z - 0.05), 0.01, 0.012, steel, { seg: 3 }); }
  basket(a, F, 1.52, TY + 0.01, 1.42, 0.15, 0.06, H('#8fcf6a'), 4, { seg: 7, bits: 4, bit: H('#d58ab0') }); plate(a, F, 1.3, TY + 0.01, 1.7, 0.14, white, H('#a8602a')); stack(a, F, 1.6, TY + 0.01, 1.72, 0.05, 0.22, white);
  // 後面的桌子：生的沙爹盤、醬料桶、盤子
  foldTable(A, F, -1.5, 0.9, -1.85, -1.2, 0.76, H('#d9c7a0')); for (let k = 0; k < 2; k++) { box(a, F, -1.42 + k * 0.62, -0.88 + k * 0.62, 0.76, 0.8, -1.75, -1.3, steel, 'fblrt', 0); for (let i = 0; i < 7; i++) stick(-1.36 + k * 0.62 + i * 0.07, -1.52, 0.825 + 0.02 * (i % 2), i, [H('#e0a04a'), H('#d98a5a')][i % 2]); }
  tub(a, F, 0.02, 0.76, -1.5, 0.16, 0.26, H('#d8362a'), white); tub(a, F, 0.38, 0.76, -1.55, 0.15, 0.24, H('#2f9b57'), white); for (let i = 0; i < 5; i++) can(a, F, 0.68, 0.76 + i * 0.028, -1.5, 0.13, 0.02, i % 2 ? H('#f2b81d') : white, white, 8);
  // 保溫箱、炭包、水桶、瓦斯
  const cooler = (x0, x1, z0, z1, y, h, c) => { box(A, F, x0, x1, y, y + h, z0, z1, c, 'fblr', 0); box(A, F, x0 - 0.02, x1 + 0.02, y + h, y + h + 0.07, z0 - 0.02, z1 + 0.02, white, 'fblrt', 0); box(a, F, x0 + 0.12, x1 - 0.12, y + h * 0.62, y + h * 0.7, z1, z1 + 0.025, white, 'ftd', 0); };
  cooler(1.55, 2.35, -1.75, -1.2, 0, 0.42, H('#2f6fc4')); cooler(1.65, 2.2, -1.68, -1.27, 0.49, 0.3, red);
  crate(a, F, -2.3, -1.75, 0, 0.32, -1.75, -1.3, H('#2f9b57')); for (const [x, z] of [[-2.15, 0.72], [-1.82, 0.78]]) { cyl(a, F, x, z, 0.17, 0.12, 0, 0.42, H('#b99a6a'), { seg: 6, m: 0, k0: 0.8 }); cyl(a, F, x, z, 0.06, 0.12, 0.42, 0.52, H('#a5855a'), { seg: 6, m: 0, bottom: false }); }
  // 客人的小桌、紅椅子
  foldTable(A, F, 1.35, 2.25, -0.55, 0.15, 0.72, H('#3f78c0')); plate(a, F, 1.65, 0.72, -0.2, 0.15, white, H('#a8602a')); for (let i = 0; i < 4; i++) stick(1.93 + i * 0.05, -0.25, 0.745, i); bottle(a, F, 2.12, 0.72, 0.02, 0.035, 0.22, H('#f29a1f'), white);
  chair(A, F, 1.1, -0.2, 1.57, red); chair(a, F, 1.8, 0.45, 3.14, red);
  // 招牌：只有圖案
  rod(a, F.p(-0.46, 0, 1.12), F.p(-0.46, 1.86, 1.12), 0.018, 0.018, steel, { seg: 4 }); card(s, F, -0.74, -0.18, 1.3, 1.86, 1.15, art.satay, 1.3);
  [art.batik, art.poster, art.batik].forEach((u, i) => card(s, F, [-1.62, -0.8, 0.82][i], [-0.82, 0.8, 1.62][i], 1.3, 2.1, -2.86, u, 1.35)); // 後面掛的布 aboard(A, s, F, 2.35, 2.2, -0.3, 0.5, 1.0, art.satay, H('#6b4a2c'), art.menu);
  site.solid(gx0 - 0.02, gx1 + 0.02, gz - 0.2, gz + 0.2); site.solid(X0 - 0.02, X1 + 0.02, Z0, Z1 + 0.06); site.solid(-1.5, 0.9, -1.85, -1.2); site.solid(1.52, 2.38, -1.78, -1.17); site.solid(-2.32, -1.73, -1.77, -1.28); site.solid(1.35, 2.25, -0.55, 0.15); site.post(1.1, -0.2, 0.26); site.post(1.8, 0.45, 0.26); site.post(-1.98, 0.75, 0.33); site.post(2.35, 2.2, 0.28);
  T.end();
}

// ================================================================ 棕櫚糖（gula apong）霜淇淋
export function gula(site, kit, o = {}) {
  const T = tent(site, kit, { cloth: CREAM, fringe: ['#8a4a1c', '#e9a13a', '#f6e2b0'], ...o }), { F, A, a, s, art } = T, white = H('#f4f2ea'), steel = H('#bcc3c6'), brown = H('#7a4420'), syrup = H('#5a2c12'), cream = H('#fdf4dc', 1.6), waffle = H('#d9964a'), palm = H('#a86a35');
  // 櫃檯：木板條正面、米白檯面
  const X0 = -1.95, X1 = 1.35, Z0 = 0.95, Z1 = 1.65, CY = 0.98;
  box(A, F, X0, X1, 0, CY - 0.05, Z0, Z1, H('#c08a4e'), 'fblr', 0); box(A, F, X0 - 0.06, X1 + 0.06, CY - 0.05, CY, Z0 - 0.04, Z1 + 0.08, white, 'fblrtd', 0);
  for (let i = 0; i < 9; i++) { const x = X0 + 0.02 + i * 0.366; box(a, F, x, x + 0.33, 0.06, CY - 0.1, Z1, Z1 + 0.018, [H('#d6a062'), H('#c78f50'), H('#dfae72')][i % 3], 'flrt', 0); }
  [art.cone, art.bowl, art.cup].forEach((u, i) => card(s, F, -1.6 + i * 1.05, -1.08 + i * 1.05, 0.24, 0.76, Z1 + 0.035, u, 1.25, false));
  { // 霜淇淋機：不鏽鋼箱、兩個出口、壓桿、接水盤
    const x0 = 0.55, x1 = 1.17, z0 = 1.0, z1 = 1.42; box(A, F, x0, x1, CY, CY + 0.16, z0, z1 + 0.12, steel, 'fblrt', 0); box(A, F, x0, x1, CY + 0.16, CY + 0.95, z0, z1, steel, 'fblr', 0); box(A, F, x0 - 0.02, x1 + 0.02, CY + 0.95, CY + 1.0, z0 - 0.02, z1 + 0.02, H('#dde1e2'), 'fblrtd', 0);
    box(a, F, x0 + 0.04, x1 - 0.04, CY + 0.62, CY + 0.9, z1, z1 + 0.012, H('#e2487f'), 'flrtd', 0); box(a, F, x0 + 0.05, x1 - 0.05, CY + 0.4, CY + 0.58, z1, z1 + 0.08, H('#8f989c'), 'flrtd', 0); box(a, F, x0 + 0.06, x1 - 0.06, CY + 0.16, CY + 0.18, z1, z1 + 0.11, INK, 'ft', 0);
    for (const x of [x0 + 0.18, x1 - 0.18]) { cyl(a, F, x, z1 + 0.05, 0.03, 0.03, CY + 0.32, CY + 0.4, white, { seg: 5, m: 0 }); rod(a, F.p(x, CY + 0.55, z1 + 0.07), F.p(x, CY + 0.64, z1 + 0.18), 0.014, 0.018, INK, { seg: 4 }); } for (let i = 0; i < 3; i++) box(a, F, x0 + 0.1 + i * 0.16, x0 + 0.2 + i * 0.16, CY + 0.7, CY + 0.82, z1 + 0.012, z1 + 0.02, [white, H('#f2b81d'), white][i], 'f', 0); }
  const sauce = (B, x, z, r0, y0, r1, y1, n, drip, o) => { // 淋在一圈奶油上面的糖漿：下緣一長一短往下流
    const P = (i, r, y) => { const g = -TAU * i / n; return F.p(x + Math.cos(g) * r, y, z + Math.sin(g) * r); };
    for (let i = 0; i < n; i++) { const d = (q) => (q % 2 ? drip * (0.7 + 0.8 * rnd(q % n, 3)) : -drip * 0.35); fan(B, [P(i, r0 + o, y0 - d(i)), P(i + 1, r0 + o, y0 - d(i + 1)), P(i + 1, r1 + o, y1), P(i, r1 + o, y1)], syrup, i % 2 ? 1.25 : 0.95); }
  };
  const soft = (B, x, y, z, k, cup) => { // 一支霜淇淋：甜筒（或杯子）＋三圈奶油＋棕櫚糖漿
    if (cup) cyl(B, F, x, z, 0.045 * k, 0.065 * k, y, y + 0.11 * k, white, { seg: 7, m: 0 }); else cyl(B, F, x, z, 0.015 * k, 0.062 * k, y, y + 0.15 * k, waffle, { seg: 7, m: 0, k0: 0.8 });
    const b = y + (cup ? 0.1 : 0.14) * k; lathe(B, F, x, z, [[0.066 * k, b], [0.078 * k, b + 0.03 * k], [0.05 * k, b + 0.07 * k], [0.054 * k, b + 0.1 * k], [0.001, b + 0.185 * k]], cream, { seg: 7, k: (j) => [0.8, 1, 0.86, 1.02, 1.05][j] }); sauce(B, x, z, 0.079 * k, b + 0.034 * k, 0.05 * k, b + 0.075 * k, 8, 0.03 * k, 0.004); };
  // 檯面上：示範的霜淇淋、棕櫚糖罐子、配料碗、杯子、甜筒塔
  soft(a, 0.3, CY, 1.55, 1.25, true); soft(a, 0.08, CY, 1.55, 1.25, true);
  for (let i = 0; i < 6; i++) { const r = i < 4 ? 0 : 1; jar(a, F, -1.82 + (i % 4) * 0.17 + r * 0.08, CY, 1.52 - r * 0.16, 0.062, 0.2, i % 3 === 1 ? H('#8a4a1c') : syrup, [H('#e9a13a'), H('#d8362a')][i % 2]); }
  for (let i = 0; i < 6; i++) { const r = i < 3 ? 0 : i < 5 ? 1 : 2; can(A, F, -1.72 + (i - [0, 3, 5][r]) * 0.2 + r * 0.1, CY + r * 0.19, 1.14, 0.09, 0.18, i % 2 ? palm : H('#e9a13a'), H('#d9c08a'), 8); }
  [['#f2c53a', 5], ['#8a4a22', 6], ['#e2487f', 7], ['#7cb342', 8], ['#f4e6c0', 9]].forEach(([c, sd], i) => basket(a, F, -0.92 + i * 0.2, CY, 1.5, 0.088, 0.06, H(c), sd, { seg: 6, bits: 0, col: i % 2 ? white : H('#5fb3d8') }));
  for (let i = 0; i < 3; i++) stack(a, F, -0.85 + i * 0.14, CY, 1.2, 0.055, 0.2 + 0.08 * (i % 2), [white, H('#e2487f'), white][i]); for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) cyl(a, F, -0.36 + i * 0.15, 1.2, 0.062, 0.02, CY + k * 0.065, CY + 0.14 + k * 0.065, waffle, { seg: 5, m: 0 });
  // 甜筒立牌：一支比人高的大霜淇淋
  { const x = 2.12, z = 2.0; can(A, F, x, 0, z, 0.34, 0.1, brown, H('#b98c4e'), 10); cyl(A, F, x, z, 0.06, 0.33, 0.1, 1.02, waffle, { seg: 10, m: 0, k0: 0.8 }); for (let i = 0; i < 7; i++) for (const q of [1, -1]) { const g = i * TAU / 7, h = g + q * 0.7; rod(a, F.p(x + Math.cos(g) * 0.1, 0.2, z + Math.sin(g) * 0.1), F.p(x + Math.cos(h) * 0.32, 0.98, z + Math.sin(h) * 0.32), 0.009, 0.013, H('#a8642a'), { seg: 3 }); }
    lathe(A, F, x, z, [[0.3, 0.98], [0.42, 1.06], [0.36, 1.2], [0.22, 1.24], [0.33, 1.32], [0.27, 1.45], [0.16, 1.48], [0.22, 1.56], [0.13, 1.7], [0.02, 1.86]], cream, { seg: 12, k: (j) => [0.75, 0.98, 1.04, 0.82, 1, 1.04, 0.84, 1, 1.05, 1.08][j] });
    sauce(a, x, z, 0.4, 1.13, 0.3, 1.215, 13, 0.045, 0.012); sauce(a, x, z, 0.325, 1.35, 0.22, 1.465, 12, 0.07, 0.012); sauce(a, x, z, 0.2, 1.605, 0.03, 1.85, 10, 0.06, 0.012); }
  // 後面：冰櫃、棕櫚糖紙箱、椰子、背板
  box(A, F, -1.7, -0.3, 0.05, 0.82, -1.75, -1.1, white, 'fblr', 0); box(A, F, -1.72, -0.28, 0.82, 0.9, -1.77, -1.08, H('#3f8fc8'), 'fblrt', 0); box(a, F, -1.6, -0.4, 0.3, 0.42, -1.1, -1.09, H('#8fd0ea'), 'f', 0); box(a, F, -1.02, -0.98, 0.9, 0.915, -1.7, -1.12, white, 'flrt', 0);
  for (let i = 0; i < 3; i++) box(A, F, 0.05 + (i === 2 ? 0.25 : i * 0.55), 0.55 + (i === 2 ? 0.25 : i * 0.55), i === 2 ? 0.36 : 0, i === 2 ? 0.7 : 0.35, -1.7, -1.2, [H('#b98c5c'), H('#c69a68'), H('#ad8050')][i], 'fblrt', 0); for (let i = 0; i < 3; i++) box(a, F, 0.08 + i * 0.4, 0.13 + i * 0.4, 0.02, 0.33, -1.2, -1.192, H('#8a6238'), 'f', 0);
  for (let i = 0; i < 5; i++) { const r = i < 4 ? 0 : 1; lathe(a, F, 1.55 + (i % 4) * 0.21 + (r ? 0.1 : 0), -1.45 + 0.1 * (i % 2), [[0.05, r * 0.17], [0.11, 0.05 + r * 0.17], [0.1, 0.16 + r * 0.17], [0.02, 0.23 + r * 0.17]], [H('#6f9a34'), H('#84ac40')][i % 2], { seg: 6, k: (j) => 0.75 + j * 0.12 }); }
  { for (const xx of [-1.75, 0.2]) cyl(a, F, xx, -1.95, 0.02, 0.02, 0, 2.0, steel, { seg: 5, m: 0 }); box(A, F, -1.78, 0.23, 1.0, 1.95, -1.97, -1.94, brown, 'fblrt', 0); card(s, F, -1.7, -0.62, 1.1, 1.85, -1.93, art.poster, 1.3, false); card(s, F, -0.5, 0.15, 1.1, 1.85, -1.93, art.cone, 1.3, false); card(s, turn(F, 0, -1.95, Math.PI), -0.1, 0.62, 1.1, 1.82, 0.03, art.cone, 1.2, false); }
  // 高腳小桌＋凳子
  cyl(A, F, 2.0, -0.35, 0.03, 0.03, 0, 0.92, steel, { seg: 5, m: 0 }); can(A, F, 2.0, 0.92, -0.35, 0.33, 0.035, white, white, 10); can(a, F, 2.0, 0, -0.35, 0.2, 0.025, INK, INK, 8); soft(a, 1.98, 0.955, -0.4, 1.2, true); jar(a, F, 2.02, 0.955, -0.18, 0.04, 0.12, syrup, H('#e9a13a'));
  chair(a, F, 2.35, 0.35, -2.6, H('#e2487f'));
  tub(a, F, -2.3, 0, 1.3, 0.17, 0.5, H('#2f9b57'), INK);
  site.solid(X0 - 0.06, X1 + 0.06, Z0 - 0.04, Z1 + 0.08); site.solid(-1.78, 0.25, -1.98, -1.08); site.solid(0.25, 1.12, -1.72, -1.18); site.solid(1.42, 2.5, -1.6, -1.2); site.post(2.12, 2.0, 0.4); site.post(2.0, -0.35, 0.34); site.post(2.35, 0.35, 0.26); site.post(-2.3, 1.3, 0.2);
  T.end();
}
const TAU = Math.PI * 2;

// ================================================================ 紀念品
export function souvenir(site, kit, o = {}) {
  const T = tent(site, kit, { cloth: CREAM, fringe: ['#c8322a', '#f2b81d', '#1f7f5a', '#f2b81d'], ...o }), { F, A, a, s, art } = T, white = H('#f4f2ea'), wood = H('#8a5a34'), steel = H('#a4abae'), straw = [H('#e6c987'), H('#d9b469'), H('#efd9a4')];
  const put = (G, pts, uv, tuv, k, dbl = true) => { const w = pts.map((p) => G.p(...p)), t = tuv.map(([u, v]) => [uv[0] + (uv[2] - uv[0]) * u, uv[1] + (uv[3] - uv[1]) * v]); fan(s, w, WHITE, k, t); if (dbl) fan(s, w.slice().reverse(), WHITE, k * 0.7, t.slice().reverse()); };
  const shield = (G, x, y, z, w, h, uv) => { for (const q of [-1, 1]) { const P = [[0, 0], [q * w * 0.5, 0.17], [q * w * 0.5, 0.83], [0, 1]], pts = P.map(([a0, b]) => [x + a0, y + b * h, z + (a0 ? 0 : 0.055)]), t = P.map(([a0, b]) => [0.5 + (a0 / w), b]); put(G, q > 0 ? pts : pts.slice().reverse(), uv, q > 0 ? t : t.slice().reverse(), q > 0 ? 1.3 : 1.12); } };
  const hat = (x, y, z, r, c, bandC) => { lathe(a, F, x, z, [[r, y], [r * 0.52, y + 0.025], [r * 0.46, y + 0.1], [0.01, y + 0.135]], c, { seg: 9, k: (j) => [0.85, 0.9, 1.05, 1.12][j] }); cyl(a, F, x, z, r * 0.535, r * 0.5, y + 0.025, y + 0.055, bandC, { seg: 9, m: 0 }); };
  const shirt = (G, y, z, c, uv, k = 1) => { const B = a, f = (p) => { const w = p.map((q) => G.p(q[0], y + q[1], z)); fan(B, w, c, k); fan(B, w.slice().reverse(), c, k * 0.72); }; f([[-0.2, -0.62], [0.2, -0.62], [0.2, 0], [0.07, 0.03], [-0.07, 0.03], [-0.2, 0]]); f([[0.2, -0.2], [0.31, -0.17], [0.2, 0]]); f([[-0.31, -0.17], [-0.2, -0.2], [-0.2, 0]]); G.face(s, -0.12, 0.12, y - 0.38, y - 0.12, z + 0.006, uv, WHITE, [1.3, 1.3, 1.3, 1.3]); s.quad(G.p(0.12, y - 0.38, z - 0.006), G.p(-0.12, y - 0.38, z - 0.006), G.p(-0.12, y - 0.12, z - 0.006), G.p(0.12, y - 0.12, z - 0.006), uv, WHITE, [1, 1, 1, 1]); };
  // 後牆：木格架，掛盾牌、海報、面具一樣的圓盤、珠飾
  for (const x of [-2.2, -0.75, 0.75, 2.2]) box(A, F, x - 0.03, x + 0.03, 0, 2.15, -2.13, -2.07, wood, 'fblrt', 0); for (const y of [0.5, 1.25, 2.05]) box(A, F, -2.23, 2.23, y, y + 0.05, -2.12, -2.08, wood, 'fbtd', 0);
  box(A, F, -2.2, 2.2, 0.5, 2.05, -2.115, -2.105, H('#5d2f1e'), 'fb', 0);
  for (let i = 0; i < 7; i++) shield(F, -1.92 + i * 0.64, 0.78, -2.03, 0.42, 1.2, art.shield[i % 2]); for (const x of [-1.3, 0, 1.3]) shield(turn(F, x, -2.1, Math.PI), 0, 0.85, 0.05, 0.42, 1.1, art.shield[x ? 0 : 1]);
  // 前面的長桌：織布、籃子、草帽、磁鐵板、珠子
  const X0 = -1.7, X1 = 1.75, Z0 = 1.05, Z1 = 1.8, TY = 0.76; box(A, F, X0, X1, TY - 0.04, TY, Z0, Z1, wood, 'fblrtd', 0); for (const x of [X0 + 0.08, X1 - 0.08]) for (const z of [Z0 + 0.06, Z1 - 0.06]) box(a, F, x - 0.025, x + 0.025, 0, TY - 0.04, z - 0.025, z + 0.025, wood, 'fblr', 0);
  for (let i = 0; i < 7; i++) { const x = X0 + i * 0.493, u = i % 2 ? art.weave : art.batik; put(F, [[x, TY - 0.44 - 0.03 * (i % 2), Z1 + 0.02], [x + 0.493, TY - 0.44 - 0.03 * (i % 2), Z1 + 0.02], [x + 0.493, TY + 0.006, Z1 + 0.012], [x, TY + 0.006, Z1 + 0.012]], u, [[0, 0], [1, 0], [1, 1], [0, 1]], 1.25, false); }
  box(a, F, X0, X1, TY, TY + 0.006, Z0, Z1 + 0.012, H('#7a1f2a'), 't', 0);
  for (const [x, z, r, sd] of [[-1.42, 1.55, 0.17, 1], [-1.05, 1.58, 0.14, 2]]) { cyl(A, F, x, z, r * 0.8, r, TY, TY + 0.2, straw[sd], { seg: 8, m: 0, k0: 0.75 }); can(a, F, x, TY + 0.15, z, r * 0.9, 0.01, H('#5d3a20'), H('#5d3a20'), 8); for (let i = 0; i < 4; i++) box(a, F, x - 0.08 + (i % 2) * 0.09, x + (i % 2) * 0.09, TY + 0.15, TY + 0.24 + 0.03 * i, z - 0.08 + (i >> 1) * 0.09, z + (i >> 1) * 0.09, H(['#d8362a', '#f2b81d', '#2e9b48', '#2f74c8'][i]), 'flrt', 0); }
  for (let i = 0; i < 4; i++) hat(-0.62, TY + 0.005 + i * 0.055, 1.5, 0.22, straw[i % 3], H(['#d8362a', '#1f1f24', '#2f74c8'][i % 3])); hat(-0.12, TY + 0.005, 1.55, 0.21, straw[0], H('#2e9b48')); hat(-0.14, TY + 0.055, 1.54, 0.21, straw[1], H('#d8362a'));
  { const G = turn(F, 0.52, 1.3, 0); put(G, [[-0.36, TY + 0.01, 0.12], [0.36, TY + 0.01, 0.12], [0.36, TY + 0.44, -0.06], [-0.36, TY + 0.44, -0.06]], art.board, [[0, 0], [1, 0], [1, 1], [0, 1]], 1.35); }
  for (let i = 0; i < 9; i++) { const x = 0.28 + (i % 5) * 0.14, z = 1.72 - (i > 4 ? 0.13 : 0); if (i % 3) { box(a, F, x - 0.04, x + 0.04, TY, TY + 0.07, z - 0.04, z + 0.04, H(['#e2487f', '#2f9b9b', '#f2b81d', '#7b3fa0'][i % 4]), 'fblrt', 0); } else { lathe(a, F, x, z, [[0.045, TY], [0.05, TY + 0.05], [0.025, TY + 0.09], [0.034, TY + 0.12], [0.001, TY + 0.155]], [H('#f1a03a'), white, INK][(i / 3) | 0], { seg: 6 }); } } // 小貓擺飾
  { for (const x of [1.12, 1.68]) rod(a, F.p(x, TY, 1.4), F.p(x, TY + 0.62, 1.4), 0.012, 0.012, wood, { seg: 4 }); rod(a, F.p(1.08, TY + 0.6, 1.4), F.p(1.72, TY + 0.6, 1.4), 0.014, 0.014, wood, { seg: 4 }); for (let i = 0; i < 8; i++) { const x = 1.15 + i * 0.068, h = 0.34 + 0.12 * (i % 3); put(F, [[x, TY + 0.6 - h, 1.42], [x + 0.045, TY + 0.6 - h, 1.42], [x + 0.045, TY + 0.6, 1.42], [x, TY + 0.6, 1.42]], art.beads, [[(i % 4) * 0.25, 0], [(i % 4) * 0.25 + 0.2, 0], [(i % 4) * 0.25 + 0.2, 1], [(i % 4) * 0.25, 1]], 1.35); } plate(a, F, 1.25, TY, 1.65, 0.11, straw[0], H('#d8362a')); plate(a, F, 1.53, TY, 1.65, 0.11, straw[1], H('#2f9b9b')); }
  // 左邊：T 恤掛桿（朝中間）
  { const x = -2.25; for (const z of [-1.35, 0.95]) { rod(A, F.p(x, 0, z), F.p(x, 1.72, z), 0.02, 0.02, steel, { seg: 5 }); rod(a, F.p(x - 0.25, 0.03, z), F.p(x + 0.25, 0.03, z), 0.018, 0.018, steel, { seg: 4 }); } rod(A, F.p(x, 1.72, -1.42), F.p(x, 1.72, 1.02), 0.02, 0.02, steel, { seg: 5 });
    const cs = ['#f4f2ea', '#d8362a', '#1f2a44', '#f2b81d', '#2e9b48', '#2f74c8', '#26262b', '#e2487f', '#f4f2ea', '#ef7a1a', '#2f9b9b']; for (let i = 0; i < 11; i++) { const G = turn(F, x, -1.2 + i * 0.205, 0.35 * (i % 2 ? 1 : -1) * 0.4); shirt(G, 1.64, 0, H(cs[i]), art.tee[i % 2], i % 2 ? 0.95 : 1.05); } }
  // 前簷下掛兩件、右邊的架子：摺好的沙龍、籃子
  { rod(a, F.p(-2.0, 2.2, 2.55), F.p(-0.2, 2.2, 2.55), 0.012, 0.012, steel, { seg: 3 }); [['#f2b81d', 0], ['#1f2a44', 1], ['#d8362a', 0]].forEach(([c, i], k) => shirt(turn(F, -1.75 + k * 0.68, 2.55), 2.17, 0, H(c), art.tee[i])); }
  box(A, F, 1.95, 2.5, 0.05, 0.1, -1.5, 0.7, wood, 'fblrt', 0); for (const y of [0.55, 1.05]) box(A, F, 1.95, 2.5, y, y + 0.04, -1.5, 0.7, wood, 'fblrtd', 0); for (const z of [-1.5, 0.64]) for (const x of [1.95, 2.45]) box(a, F, x, x + 0.05, 0, 1.55, z, z + 0.06, wood, 'fblrt', 0);
  { const cs = ['#7a1f2a', '#1f4a7a', '#d9a02c', '#2e7d55', '#c8482c', '#5b2f7a']; for (let i = 0; i < 18; i++) { const z = -1.36 + (i % 6) * 0.35, y = 1.09 + ((i / 6) | 0) * 0.085; box(a, F, 2.0, 2.42, y, y + 0.075, z - 0.13, z + 0.13, H(cs[(i * 5 + ((i / 6) | 0)) % 6]), 'fblrt', 0); }
    for (let i = 0; i < 5; i++) { const z = -1.25 + i * 0.44, r = 0.15; cyl(a, F, 2.2, z, r * 0.8, r, 0.59, 0.82, straw[i % 3], { seg: 7, m: 0, k0: 0.72 }); can(a, F, 2.2, 0.82, z, r * 0.95, 0.012, H('#b98c4e'), H('#6b4526'), 7); } for (let i = 0; i < 3; i++) crate(a, F, 2.0, 2.44, 0.1, 0.42, -1.4 + i * 0.68, -0.9 + i * 0.68, H(['#2f6fb0', '#d23a2c', '#f0a81c'][i])); }
  hat(2.2, 1.58 - 0.24, 0.42, 0.2, straw[2], H('#d8362a'));
  { // 沙貝琴：一把長長的木頭弦琴，靠在桌邊
    const G = turn(F, -1.98, 1.72, 0.3), P = (x, y, z = 0) => G.p(x, y, z - 0.2 * y), body = H('#b5743a'); for (const [w0, w1, y0, y1, d] of [[0.09, 0.115, 0.02, 0.35, 0.07], [0.115, 0.09, 0.35, 0.85, 0.07], [0.03, 0.025, 0.85, 1.25, 0.03]]) { const f = [P(-w0, y0, d), P(w0, y0, d), P(w1, y1, d), P(-w1, y1, d)], b = [P(w0, y0), P(-w0, y0), P(-w1, y1), P(w1, y1)]; fan(A, f, body); fan(A, b, body, 0.7); fan(A, [P(w0, y0, d), P(w0, y0), P(w1, y1), P(w1, y1, d)], body, 0.85); fan(A, [P(-w0, y0), P(-w0, y0, d), P(-w1, y1, d), P(-w1, y1)], body, 0.85); }
    fan(a, [P(-0.09, 0.85, 0.072), P(-0.09, 0.85, 0), P(0.09, 0.85, 0), P(0.09, 0.85, 0.072)].reverse(), body); for (const x of [-0.02, 0.02]) rod(a, P(x, 0.15, 0.085), P(x * 0.6, 1.2, 0.045), 0.004, 0.004, INK, { seg: 3 }); for (const [x, y] of [[0, 0.3], [0, 0.62]]) fan(a, [0, 1, 2, 3, 4, 5].map((i) => P(x + Math.cos(i * 1.047) * 0.055, y + Math.sin(i * 1.047) * 0.055, 0.074)), H('#3a1f12')); }
  aboard(A, s, F, 2.3, 2.15, -0.25, 0.5, 1.0, art.tee[0], H('#6b4a2c'), art.poster); chair(a, F, 0.7, -1.2, 0.3, H('#2f74c8'));
  site.solid(-2.25, 2.25, -2.15, -1.95); site.solid(X0, X1, Z0, Z1 + 0.03); site.solid(-2.5, -2.0, -1.45, 1.05); site.solid(1.93, 2.52, -1.52, 0.72); site.post(-1.98, 1.72, 0.16); site.post(2.3, 2.15, 0.28); site.post(0.7, -1.2, 0.26);
  T.end();
}

export default satay;
