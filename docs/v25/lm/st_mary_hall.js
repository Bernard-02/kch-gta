// 聖瑪麗小學的風雨操場（橘黃屋頂大樓的北邊，學校內院）：一座開放的大棚，淺灰綠浪板雙坡屋頂、深灰的山牆板、細白柱子、藍色地板＋球場白線，
// 地板邊一圈藍色矮牆＋黃線，東頭一排花台。走得進去：地板 0.14，兩頭和正面中間那一格是開的。
// 參考：/home/claude/refs/landmarks/st_mary_sv1.jpg（驗收：空拍）、st_mary_sat.jpg。尺寸是用空拍的相機位置反算的。
// 平面座標跟 st_mary.js 一樣：原點 = 學校外框的西北角（頂點 7），x 往東北、z 往東南（操場在 z 負的那一側）。
import { C, paint, panel, fan, rod, Frame } from '../lmkit.js';

export default function build(site) {
  const P = site.K('lwall'), A = site.K('awn'), np = site.N('lwall'), n = site.N('prop'), na = site.N('awn');
  const u0 = [P, np].map((B) => B.u.length);
  const F = new Frame(-262.7, 385.1, 0.898, -0.44, 0.44, 0.898), p3 = (x, y, z) => F.p(x, y, z);
  const white = paint('#e6e9ea', 1.4), blue = paint('#2f7fc4', 1.2), yellow = C('#e0b23a'), floorC = paint('#2f5c8c', 1.05), roofC = C('#87948f'), gable = C('#59636a'), steel = C('#b4bcc0'), line = paint('#eef2f4', 1.4), leaf = ['#4c6f3a', '#7d4f5c', '#5d7f45', '#96596a'].map(C);
  const X0 = 18, X1 = 47.6, Z0 = -13.3, Z1 = -1.4, ZR = -7.2, EY = 6, RY = 8.9, FY = 0.14, LO = -1.5;
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const slope = (a, b, c, d, col) => { const m = Math.round(Math.abs(b[0] - a[0]) / 0.8); for (let i = 0; i < m; i++) fan(A, [lerp(a, b, i / m), lerp(a, b, (i + 1) / m), lerp(d, c, (i + 1) / m), lerp(d, c, i / m)].map((p) => p3(...p)), col, i % 2 ? 0.9 : 1.05); };

  // ---- 屋頂：雙坡、出簷，兩頭的山牆板
  const xa = X0 - 1.4, xb = X1 + 1.4, za = Z0 - 0.7, zb = Z1 + 0.5;
  slope([xb, EY, za], [xa, EY, za], [xa, RY, ZR], [xb, RY, ZR], roofC); slope([xa, EY, zb], [xb, EY, zb], [xb, RY, ZR], [xa, RY, ZR], roofC);
  for (const [z, s] of [[za, 1], [zb, 0]]) fan(A, (s ? [[xb, EY - 0.2], [xa, EY - 0.2], [xa, EY], [xb, EY]] : [[xa, EY - 0.2], [xb, EY - 0.2], [xb, EY], [xa, EY]]).map(([x, y]) => p3(x, y, z)), steel, 0.9);
  rod(A, p3(xa, RY + 0.03, ZR), p3(xb, RY + 0.03, ZR), 0.1, 0.1, steel, { seg: 4 });
  for (const [x, s] of [[X0 - 0.2, -1], [X1 + 0.2, 1]]) { const q = [[EY + 0.02, za + 0.3], [EY + 0.02, zb - 0.3], [RY - 0.12, ZR]].map(([y, z]) => p3(x, y, z)); fan(A, s > 0 ? [q[1], q[0], q[2]] : q, gable, 1); }

  // ---- 地板、球場的線、藍色矮牆
  F.box(P, X0, X1, LO, FY, Z0, Z1, floorC, 't'); F.box(P, X0, X1, LO, FY, Z0, Z1, blue, 'fblr', 3, 0.9);
  const mark = (a, b, c, d) => fan(n, [p3(a, FY + 0.015, d), p3(b, FY + 0.015, d), p3(b, FY + 0.015, c), p3(a, FY + 0.015, c)], line);
  const t = 0.07, c0 = 20.4, c1 = 45.2, d0 = -12, d1 = -2.8; mark(c0, c1, d0, d0 + t); mark(c0, c1, d1 - t, d1); mark(c0, c0 + t, d0 + t, d1 - t); mark(c1 - t, c1, d0 + t, d1 - t); mark(32.8 - t / 2, 32.8 + t / 2, d0 + t, d1 - t);
  for (const x of [26.5, 39.1]) mark(x, x + t, d0 + t, d1 - t); for (const [a, b] of [[c0 + t, 26.5], [39.1 + t, c1 - t]]) mark(a, b, -7.4 - t / 2, -7.4 + t / 2);
  const px = [19, 28.2, 37.4, 46.6], curb = [[X0, 28], [37.6, X1]]; // 正面（朝校園內院）中間那一格是開的
  for (const [a, b] of curb) { F.box(P, a, b, FY, 0.62, Z0, Z0 + 0.16, blue, 'fblr', 3); F.box(A, a, b, 0.62, 0.7, Z0 - 0.02, Z0 + 0.18, yellow, 'fblrt', 0); site.seg(a, Z0 + 0.08, b, Z0 + 0.08, undefined, undefined, F); }
  // 東頭的花台
  F.box(P, X1 - 0.75, X1, FY, 0.7, Z0 + 0.3, Z1 - 3, white, 'fblrt', 3, 0.9); for (let i = 0; i < 7; i++) { const z = Z0 + 0.5 + i * 1.16; F.box(na, X1 - 0.7, X1 - 0.05, 0.7, 1.15 + 0.45 * rnd(i, 2), z, z + 1, leaf[i % 4], 'fblrt', 0); } site.solid(X1 - 0.75, X1, Z0 + 0.3, Z1 - 3, undefined, undefined, F);

  // ---- 柱子、屋架
  for (const x of px) {
    for (const z of [Z0 + 0.45, Z1 - 0.35]) { F.box(P, x - 0.14, x + 0.14, FY, EY + 0.25, z - 0.14, z + 0.14, white, 'fblr', 3, 0.95); F.box(np, x - 0.24, x + 0.24, FY, 0.5, z - 0.24, z + 0.24, white, 'fblrt', 3, 0.85); site.post(x, z, 0.2, F); }
    const a = [x, EY + 0.12, Z0 + 0.45], b = [x, EY + 0.12, Z1 - 0.35], r = [x, RY - 0.25, ZR]; for (const [p, q] of [[a, b], [a, r], [b, r]]) rod(A, p3(...p), p3(...q), 0.07, 0.07, steel, { seg: 4 });
    for (const k of [0.33, 0.66]) for (const s of [a, b]) { const u = lerp(s, r, k); rod(na, p3(...u), p3(u[0], EY + 0.12, u[2]), 0.045, 0.045, steel, { seg: 3 }); }
  }
  for (const [z, y] of [[-10.3, 7.35], [-4.2, 7.35]]) F.box(na, xa, xb, y - 0.12, y - 0.02, z - 0.05, z + 0.05, steel, 'fbd', 0); // 橫的檁條
  for (const x of [23.6, 32.8, 42]) F.box(na, x - 0.6, x + 0.6, 5.55, 5.65, ZR - 0.1, ZR + 0.1, line, 'fblrd', 0); // 日光燈
  for (const [x, s] of [[19.6, 1], [46.0, -1]]) { F.box(n, x - 0.06, x + 0.06, 2.6, 3.7, -8.2, -6.6, C('#e9ecee'), 'fblrtd', 0); rod(n, p3(x, 3.1, -7.4), p3(x - s * 0.55, 6.1, -7.4), 0.05, 0.05, steel, { seg: 4 }); for (let i = 0; i < 6; i++) { const g = (k) => [x + s * (0.4 + 0.23 * Math.cos(k / 6 * 6.283)), 2.85, -7.4 + 0.23 * Math.sin(k / 6 * 6.283)]; rod(n, p3(...g(i)), p3(...g(i + 1)), 0.018, 0.018, C('#d4622e'), { seg: 3 }); } } // 籃框
  site.floor(X0, X1, Z0, Z1, F);
  [P, np].forEach((B, i) => { for (let j = u0[i]; j < B.u.length; j++) B.u[j] *= 0.0008; });
}
