// Centrepoint Shopping Centre 中心点购物大厦（Jalan Padungan／Jalan Chan Chin Ann 後面）：四層的老商場。
// 西面（正面）和南面是一條灰、一條褐輪流的橫條鋁板，挖幾個不規則的黑玻璃大窗；西南角是一個大圓角，整片一格藍一格米黃的玻璃從一樓上面包到頂；
// 頂上一圈磚橘色的寬帶子跟著圓角彎過去，帶子上站著一排黑色扇形鐵架（圓角上那個最大）。入口在圓角左邊：上下各兩根磚橘圓柱，前面一片鐵皮雨棚和直立的大招牌。
// 東面、北面是發黃的素牆。
// 參考：/home/claude/refs/landmarks/centrepoint_sv1.jpg（驗收角度）、sv4（驗收角度）、sv2、sv3。相機位置和尺寸是用 sv1、sv4 兩張一起反算的。
//
// 平面直接用資料座標 [東, 北]（不吃場地的方向）；y 從場地地面算起。正面和圓角共用一條路徑 path：s 從西北角開始，沿西牆往南、繞過圓角、再沿南牆往東（公尺）。
import { C, paint, shade, panel, fan, rod, cyl, hipRoof, Frame } from '../lmkit.js';

// 帶子上的字：一筆一筆的折線，字高 1
const GLYPH = {
  C: [0.62, [[0.62, 0.84], [0.46, 1], [0.18, 1], [0, 0.8], [0, 0.2], [0.18, 0], [0.46, 0], [0.62, 0.16]]], E: [0.52, [[0.52, 0], [0, 0], [0, 1], [0.52, 1]], [[0, 0.52], [0.44, 0.52]]], N: [0.64, [[0, 0], [0, 1], [0.64, 0], [0.64, 1]]],
  T: [0.6, [[0, 1], [0.6, 1]], [[0.3, 1], [0.3, 0]]], R: [0.6, [[0, 0], [0, 1], [0.42, 1], [0.58, 0.86], [0.58, 0.64], [0.42, 0.5], [0, 0.5]], [[0.34, 0.5], [0.6, 0]]], P: [0.58, [[0, 0], [0, 1], [0.42, 1], [0.58, 0.86], [0.58, 0.62], [0.42, 0.47], [0, 0.47]]],
  O: [0.68, [[0.2, 0], [0, 0.22], [0, 0.78], [0.2, 1], [0.48, 1], [0.68, 0.78], [0.68, 0.22], [0.48, 0], [0.2, 0]]], I: [0.06, [[0.03, 0], [0.03, 1]]],
};

export default function build(site, kit) {
  const P = site.K('lwall'), Q = site.K('prop'), GL = site.K('glass'), A = site.K('awn'), S = site.K('lsign'), np = site.N('lwall'), n = site.N('prop'), na = site.N('awn');
  const u0 = [P, np].map((B) => B.u.length); // 蓋完再把灰泥貼圖放大（鋁板、素牆才不會像大理石）
  const brick = paint('#ad6a56', 1.16), brickC = C('#b06a55'), tan = paint('#a0917c', 1.16), grey = paint('#aab1bd', 1.18), yellow = paint('#cfb98e', 1.36), rust = paint('#94827a', 1.3), base = paint('#bdac90', 1.16), slab = paint('#8f8d88', 1.1);
  const blueG = C('#587d9f'), tanG = C('#a19a80'), black = C('#17191d'), dark = C('#22272b'), iron = C('#17181b'), joint = C('#57534d'), tin = C('#8d8f90'), red = C('#a8463a'), blueL = C('#2c3f94'), cream = C('#e6dcae'), navy = C('#26304f');
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 高度：從帶子底下往下，一條鋁板 RH 高；k 偶數褐、奇數灰
  const LO = -1.2, BB = 15.2, BT = 17.35, RH = 1.13, Y = (k) => BB - RH * k, KG = 10, GY = Y(KG), KB = 12, CB = Y(KB), LED = 8.75, DK = 15.9; // 帶子底、頂；一樓開口頂、玻璃圓角的底、入口上面凸出來那塊的頂、屋頂平台

  // ---- 平面：遊戲外框往裡縮（西面多縮，雨棚、招牌要留在外框裡面）
  const poly = [[510.4, -180.5], [508.1, -200.1], [508.2, -202.5], [509.6, -205.2], [511.8, -207.3], [522.9, -212.8], [528.6, -213.7], [532.8, -183.9]];
  const nr = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [(e[1] - s[1]) / l, -(e[0] - s[0]) / l]; }; // 朝外的法線（多邊形逆時針）
  const mitre = (p, a, b, d0, d1) => { const k = a[0] * b[1] - a[1] * b[0]; return Math.abs(k) < 1e-3 ? [p[0] + b[0] * d1, p[1] + b[1] * d1] : [p[0] + (d0 * b[1] - d1 * a[1]) / k, p[1] + (d1 * a[0] - d0 * b[0]) / k]; };
  const grow = (p, d) => p.map((q, i) => { const m = p.length, D = (j) => (Array.isArray(d) ? d[j] : d); return mitre(q, nr(p[(i + m - 1) % m], q), nr(q, p[(i + 1) % m]), D((i + m - 1) % m), D(i)); });
  const B = grow(poly, [-1.3, -1.25, -1.15, -1.0, -0.8, -0.8, -0.3, -0.3]);
  const F = new Frame(0, 0, 1, 0, 0, 1);
  const E = (a, b) => { const dx = b[0] - a[0], dz = a[1] - b[1], w = Math.hypot(dx, dz), tx = dx / w, tz = dz / w; return { w, a, b, G: new Frame(a[0], -a[1], tx, tz, -tz, tx), at: (x) => [a[0] + dx * x / w, a[1] - dz * x / w] }; };
  const W = E(B[0], B[1]), S1 = E(B[4], B[5]), S2 = E(B[5], B[6]), EA = E(B[6], B[7]), NO = E(B[7], B[0]);
  // 圓角：把外框的折角磨圓（永遠在外框裡面），再切成等長的小段
  let cv = [W.at(W.w - 1.2), B[1], B[2], B[3], B[4], S1.at(2.4)];
  for (let r = 0; r < 3; r++) { const o = [cv[0]]; for (let i = 0; i < cv.length - 1; i++) { const a = cv[i], b = cv[i + 1]; if (i) o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]); if (i < cv.length - 2) o.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } o.push(cv[cv.length - 1]); cv = o; }
  const path = [B[0], ...cv, B[5], B[6]], cum = [0]; for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const at = (s) => { let i = 1; while (i < path.length - 1 && cum[i] < s) i++; const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1]), a = path[i - 1], b = path[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const nAt = (s) => nr(at(Math.max(0, s - 0.7)), at(Math.min(cum[path.length - 1], s + 0.7))), off = (s, d) => { const p = at(s), k = nAt(s); return [p[0] + k[0] * d, p[1] + k[1] * d]; };
  const c0 = cum[1], c1 = cum[cv.length], s5 = cum[path.length - 2], s6 = cum[path.length - 1]; // 圓角的頭、尾、南牆的折點、東南角
  const seg = 12, arcS = Array.from({ length: seg + 1 }, (_, i) => c0 + (c1 - c0) * i / seg);

  // ---- 小工具
  const v = (p, y) => F.p(p[0], y, -p[1]);
  const face = (Bf, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(Bf, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const flat = (Bf, pts, y, col, k = 1) => fan(Bf, pts.map((p) => v(p, y)), col, k, pts.map((p) => [p[0] / 3, p[1] / 3]));
  const strip = (Bf, pts, z0, z1, y0, y1, col, faces = 'fe', k = 1) => { // 沿折線凸出來的一條（f 前 t 上 d 下 e 兩端）
    const m = pts.length, of = (d) => pts.map((q, i) => { const a = i ? nr(pts[i - 1], q) : nr(q, pts[1]), b = i < m - 1 ? nr(q, pts[i + 1]) : a; return mitre(q, a, b, d, d); }), I = of(z0), O = of(z1);
    for (let i = 0; i < m - 1; i++) {
      const j = i + 1; if (faces.includes('f')) fan(Bf, [v(O[i], y0), v(O[j], y0), v(O[j], y1), v(O[i], y1)], col, k);
      if (faces.includes('t')) fan(Bf, [v(O[i], y1), v(O[j], y1), v(I[j], y1), v(I[i], y1)], col, k); if (faces.includes('d')) fan(Bf, [v(I[i], y0), v(I[j], y0), v(O[j], y0), v(O[i], y0)], col, k * 0.55);
      if (faces.includes('b')) fan(Bf, [v(I[j], y0), v(I[i], y0), v(I[i], y1), v(I[j], y1)], col, k * 0.75);
    }
    if (faces.includes('e')) { const j = m - 1; fan(Bf, [v(I[0], y0), v(O[0], y0), v(O[0], y1), v(I[0], y1)], col, k * 0.88); fan(Bf, [v(O[j], y0), v(I[j], y0), v(I[j], y1), v(O[j], y1)], col, k * 0.88); }
  };
  const rowC = (k) => (k % 2 ? grey : tan);
  // 橫條鋁板牆：一條一條上色，避開洞（holes 不必對齊條紋）
  const cladding = (G, x0, x1, ka, kb, holes, o = {}) => {
    const ys = new Set(); for (let k = ka; k <= kb; k++) ys.add(k === ka && o.top ? o.top : Y(k)); for (const h of holes) { ys.add(h[2]); ys.add(h[3]); }
    const L = [...ys].filter((y) => y <= (o.top || Y(ka)) + 1e-6 && y >= Y(kb) - 1e-6).sort((a, b) => a - b);
    for (let i = 0; i < L.length - 1; i++) {
      const a = L[i], b = L[i + 1], m = (a + b) / 2, k = Math.max(ka, Math.floor((BB - m) / RH)), hs = holes.filter((h) => h[2] < m && h[3] > m).sort((p, q) => p[0] - q[0]); let x = x0;
      for (const h of [...hs, [x1, x1]]) { if (h[0] - x > 0.01) face(P, G, x, h[0], a, b, rowC(k), 0, 0.96 + 0.07 * rnd(k, x)); x = Math.max(x, h[1]); }
    }
    for (let k = ka + 1; k < kb; k++) { const hs = holes.filter((h) => h[2] < Y(k) && h[3] > Y(k)).sort((p, q) => p[0] - q[0]); let x = x0; for (const h of [...hs, [x1, x1]]) { if (h[0] - x > 0.05) face(n, G, x, h[0], Y(k) - 0.025, Y(k) + 0.025, joint, 0.014); x = Math.max(x, h[1]); } }
  };
  const recess = (G, [x0, x1, y0, y1], d, col) => { const q = (x, y, z) => G.p(x, y, z); fan(P, [q(x0, y0, 0), q(x1, y0, 0), q(x1, y0, -d), q(x0, y0, -d)], col, 0.9); fan(P, [q(x0, y1, -d), q(x1, y1, -d), q(x1, y1, 0), q(x0, y1, 0)], col, 0.5); fan(P, [q(x0, y0, 0), q(x0, y0, -d), q(x0, y1, -d), q(x0, y1, 0)], col, 0.72); fan(P, [q(x1, y0, -d), q(x1, y0, 0), q(x1, y1, 0), q(x1, y1, -d)], col, 0.72); };
  const blackWin = (G, h, m) => { recess(G, h, 0.22, grey); panel(GL, G, h[0], h[1], h[2], h[3], -0.21, null, black, [1.6, 1.3, 2.2, 2.6]); for (let i = 1; i < m; i++) { const x = h[0] + (h[1] - h[0]) * i / m; face(n, G, x - 0.025, x + 0.025, h[2], h[3], C('#3f4348'), -0.19); } };
  // 一格藍、一格米黃的玻璃：pts 折線，第 ka～kb 條
  const checker = (pts, ka, kb, seed = 0, yb = null) => {
    for (let i = 0; i < pts.length - 1; i++) for (let k = ka; k < kb; k++) {
      const a = pts[i], b = pts[i + 1], y1 = Y(k), y0 = k === kb - 1 && yb !== null ? yb : Y(k + 1), r = rnd(i + seed, k), g = k % 2 ? blueG : tanG, m = r < 0.22 ? 0.42 : 0.7 + 0.55 * r;
      fan(GL, [v(a, y0), v(b, y0), v(b, y1), v(a, y1)], g, [m * 0.9, m * 0.9, m * 1.1, m * 1.1]);
    }
    const O = pts.map((q, i) => { const a = i ? nr(pts[i - 1], q) : nr(q, pts[1]), b = i < pts.length - 1 ? nr(q, pts[i + 1]) : a; return mitre(q, a, b, 0.015, 0.015); }), yb2 = yb ?? Y(kb);
    for (let i = 0; i < O.length - 1; i++) { for (let k = ka + 1; k < kb; k++) fan(n, [v(O[i], Y(k) - 0.025), v(O[i + 1], Y(k) - 0.025), v(O[i + 1], Y(k) + 0.025), v(O[i], Y(k) + 0.025)], iron); if (i) { const e = E(O[i], O[i + 1]); face(n, e.G, -0.025, 0.025, yb2, Y(ka), iron, 0.004); } }
  };

  // ================================================================ 西面
  const G = W.G, XP = 14.75, XL = 15.75, XR = 19.45, ZR = -1.15; // 鋁板的右緣；兩根圓柱的位置；入口凹進去多深
  const TG = [6.4, XP, Y(2), BB], wins = [[6.75, 10.8, Y(5), Y(3)], [12.05, 13.65, Y(5), Y(3)], [6.6, 10.8, 5.5, 7.85], [12.05, XP - 0.02, 5.5, 7.85]];
  cladding(G, 0, XP, 0, KG, [TG, ...wins]); wins.forEach((h, i) => blackWin(G, h, [5, 2, 5, 4][i]));
  { // 頂上一長條玻璃，磚橘直條隔開
    const e = E(W.at(TG[0]), W.at(XP)), k = nr(B[0], B[1]), z = -0.14, pts = []; const m = 9; for (let i = 0; i <= m; i++) { const p = e.at(e.w * i / m); pts.push([p[0] + k[0] * z, p[1] + k[1] * z]); } checker(pts, 0, 2, 3);
    fan(P, [G.p(TG[0], TG[2], 0), G.p(TG[1], TG[2], 0), G.p(TG[1], TG[2], z), G.p(TG[0], TG[2], z)], grey, 0.9); fan(P, [G.p(TG[0], TG[2], 0), G.p(TG[0], TG[2], z), G.p(TG[0], BB, z), G.p(TG[0], BB, 0)], tan, 0.75);
    for (const [x, y] of [[7.55, Y(2)], [9.75, Y(2)], [11.7, Y(3)]]) G.box(P, x - 0.18, x + 0.18, y, BB, z, 0.05, brick, 'flrd');
    for (const x of [2.9, 5.8]) face(n, G, x - 0.02, x + 0.02, GY, BB, joint, 0.016); for (const x of [7.6, 8.4, 9.2, 10]) face(n, G, x - 0.02, x + 0.02, Y(6), Y(5), joint, 0.016);
  }
  { // 一樓：矮牆、店面大玻璃、素面招牌板
    const shops = [[0.45, 3.2], [3.65, 6.5], [7.0, 11.0], [11.9, 15.1]]; let x = 0;
    for (const [a, b] of [...shops, [XL - 0.35, XL - 0.35]]) { face(P, G, x, a, LO, GY, base); x = b; }
    shops.forEach(([a, b], i) => {
      face(P, G, a, b, LO, 0.8, base); recess(G, [a, b, 0.8, 3.3], 0.3, base); panel(GL, G, a, b, 0.8, 3.3, -0.28, null, i === 3 ? black : C('#4a585c'), i === 3 ? 1.6 : 1.05); face(P, G, a, b, 3.3, GY, base);
      G.box(Q, a - 0.1, b + 0.1, 3.22, 3.88, 0, 0.14, [C('#b9583f'), C('#cfcabb'), red, C('#cfcabb')][i], 'flrtd', 0); const m = 3; for (let j = 1; j < m; j++) face(n, G, a + (b - a) * j / m - 0.03, a + (b - a) * j / m + 0.03, 0.8, 3.22, C('#c9c6bd'), -0.25);
    });
  }
  // ---- 入口：下半截上面一塊凸出來的鋁板牆（右邊小圓角），上半截凹進去的玻璃，上下各兩根磚橘圓柱
  const deep = (x, z) => { const p = W.at(x), k = nr(B[0], B[1]); return [p[0] + k[0] * z, p[1] + k[1] * z]; };
  {
    const XE = 20.1, r = 0.45, nose = [deep(XP, 0), deep(XE - r, 0), deep(XE - r * 0.3, -r * 0.3), deep(XE, -r), deep(XE, ZR - 0.1)];
    for (let k = 6; k < KG; k++) for (let i = 0; i < nose.length - 1; i++) { const a = nose[i], b = nose[i + 1]; fan(P, [v(a, Y(k + 1)), v(b, Y(k + 1)), v(b, k === 6 ? LED : Y(k)), v(a, k === 6 ? LED : Y(k))], rowC(k), 1); }
    for (let k = 7; k < KG; k++) face(n, G, XP, XE - r, Y(k) - 0.025, Y(k) + 0.025, joint, 0.014); face(n, G, 17.6, 17.64, GY, LED, joint, 0.014);
    fan(P, [v(nose[0], LED), v(nose[1], LED), v(nose[2], LED), v(nose[3], LED), v(nose[4], LED), v(deep(XP, ZR - 0.1), LED)], slab); fan(P, [deep(XP, -2.6), deep(XE, -2.6), nose[3], nose[2], nose[1], nose[0]].map((p) => v(p, GY)), slab, 0.55);
    // 上半截：凹進去的玻璃
    checker([deep(XP, ZR), deep(XP + 1.25, ZR), deep(XP + 2.5, ZR), deep(XP + 3.75, ZR), deep(XE, ZR)], 0, 6, 11, LED);
    const sd = E(deep(XP, 0), deep(XP, ZR)); face(GL, E(deep(XP, ZR), deep(XP, 0)).G, 0, 1, 0, 0.01, dark); face(P, sd.G, 0, sd.w, LED, BB, slab, 0, 0.8);
    for (const x of [XL, XR]) { const p = deep(x, -0.35), L = new Frame(p[0], -p[1], 1, 0, 0, 1); cyl(P, L, 0, 0, 0.24, 0.24, LED, BB, brick, { seg: 8 }); cyl(P, L, 0, 0, 0.28, 0.28, 0.1, GY, brick, { seg: 8 }); for (const y of [2.1, 10.4, 12, 13.6]) cyl(np, L, 0, 0, 0.3, 0.3, y, y + 0.07, shade(brick, 0.75), { seg: 8 }); }
    G.box(P, XL - 0.2, XR + 0.2, BB - 0.95, BB, -0.5, -0.12, brick, 'fd'); // 柱頭之間的磚橘橫樑
    // 一樓門廳：台階、深色鐵捲門
    const back = -2.6; face(GL, G, XL - 0.35, XE, LO, GY, dark, back); for (const [a, b] of [[16.2, 17.5], [17.7, 19.2]]) panel(GL, G, a, b, 0.95, 3.2, back + 0.03, null, C('#59656a')); G.box(Q, 15.9, 19.4, 3.35, 3.7, back, back + 0.06, C('#8e8a80'), 'f', 0);
    face(P, E(deep(XL - 0.35, 0), deep(XL - 0.35, back)).G, 0, 2.6, LO, GY, slab, 0, 0.7);
    face(P, E(deep(XE, back), deep(XE, ZR)).G, 0, 1.45, LO, GY, slab, 0, 0.7);
    for (let i = 0; i < 5; i++) G.box(P, XL - 0.35, XE, LO, 0.16 * (i + 1), back, -0.65 - 0.34 * i, base, 'ft', 3, i % 2 ? 0.92 : 1);
  }

  // ================================================================ 圓角玻璃：從右邊那根柱子後面包到南面，到第十二條；底下深色的座
  const sE = c0 + (c1 - c0) * 0.66, sT = sE + 5.2, sA = XR + 0.35, m = 6, cg = Array.from({ length: m + 1 }, (_, i) => { const t = i / m; return off(sA + (sE - sA) * t, ZR + (-0.12 - ZR) * Math.pow(t, 0.8)); });
  checker(cg, 0, KB); strip(P, cg, -0.3, 0.05, LO, CB, paint('#3a3f43', 1), 'ft'); for (const y of [0.35, 0.75, 1.15]) strip(n, cg, 0, 0.064, y, y + 0.03, iron, 'f');
  // ---- 南面：頂上三條玻璃再往東走一段，其餘灰褐橫條
  const south = [sE, ...arcS.filter((s) => s > sE + 0.3), s5, s6].map((s) => at(s)), top = [], rest = [], mt = 4; for (let i = 0; i <= mt; i++) top.push(off(sE + (sT - sE) * i / mt, -0.12));
  checker(top, 0, 3, 21); rest.push(at(sT), at(s5), at(s6));
  for (let k = 0; k < KG + 1; k++) strip(P, k < 3 ? rest : south, 0, 0, Y(k + 1), Y(k), rowC(k), 'f'); strip(P, south, 0, 0, LO, Y(KG + 1), base, 'f'); for (let k = 1; k < KG + 1; k++) strip(n, k < 3 ? rest : south, 0, 0.014, Y(k) - 0.025, Y(k) + 0.025, joint, 'f');
  { const a = off(sE, 0), b = cg[m], e = E(b, a); face(P, e.G, 0, e.w, LO, Y(3), slab, 0, 0.8); const p = at(sT), q = off(sT, -0.12), g = E(p, q); face(P, g.G, 0, g.w, Y(3), BB, slab, 0, 0.8); strip(P, [at(sE), at((sE + sT) / 2), at(sT)], -0.13, 0, Y(3) - 0.001, Y(3), grey, 't'); }
  { const g = S2.G, w = S2.w; g.box(GL, 0.4, w - 0.3, 0.05, 3.0, -0.05, 0.03, dark, 'f', 0); g.box(Q, 0.2, w - 0.1, 3.15, 3.95, 0, 0.14, C('#cfcabb'), 'flrtd', 0); g.box(Q, 2.4, 2.6, 0.05, 3, 0.03, 0.09, C('#c9c6bd'), 'flr', 0); S1.G.box(P, 5.2, 11.2, 1.7, 3.5, 0, 0.1, paint('#d3c2b2', 1.4), 'flrtd'); } // 東端小店；中間素面大板

  // ================================================================ 磚橘帶子、扇形鐵架
  const bp = [at(0), ...arcS.map(at), at(s5), at(s6)]; strip(P, bp, -1.35, 0.25, BB, BT, brick, 'fd'); strip(P, bp, -0.3, 0.25, BB, BT, brick, 'te'); strip(P, bp, -0.3, 0, DK, BT, brick, 'b');
  strip(np, bp, 0.25, 0.3, BT - 0.22, BT - 0.1, shade(brick, 0.85), 'ftd'); for (let s = 2.6; s < s6 - 1; s += s > c0 && s < c1 ? (c1 - c0) / 7 : 2.6) { const e = E(off(s - 0.03, 0.262), off(s + 0.03, 0.262)); face(n, e.G, 0, e.w, BB, BT - 0.22, shade(brickC, 0.6)); }
  const shell = (s, w, h) => { // 半圓鐵架：外圈一條弧、裡面一條一條的橫桿
    const e = E(off(s - w / 2, 0.02), off(s + w / 2, 0.02)), g = e.G, c = e.w / 2, a = 10, t = 0.1, y0 = BT - 0.02, q = (i, r, z) => { const u = Math.PI * (1 - i / a); return g.p(c + Math.cos(u) * (c - r), y0 + Math.sin(u) * (h - r), z); };
    for (let i = 0; i < a; i++) { fan(A, [q(i, t, 0.05), q(i + 1, t, 0.05), q(i + 1, 0, 0.05), q(i, 0, 0.05)], iron); fan(na, [q(i, 0, 0.05), q(i + 1, 0, 0.05), q(i + 1, 0, -0.1), q(i, 0, -0.1)], iron, 1.4); }
    const b = h > 1.3 ? 8 : 6; for (let i = 1; i < b; i++) { const y = h * i / b, x = (c - 0.05) * Math.sqrt(1 - (y / h) ** 2); fan(A, [g.p(c - x, y0 + y - 0.034, 0), g.p(c + x, y0 + y - 0.034, 0), g.p(c + x, y0 + y + 0.034, 0), g.p(c - x, y0 + y + 0.034, 0)], iron); }
  };
  for (const s of [3.3, 6.05, 8.8, 11.55, 14.3, 17.0, 19.6]) shell(s, 2.3, 1.12); shell(22.55, 3.3, 1.65); for (let s = 25.5; s < s6 - 1.5; s += 2.75) shell(s, 2.3, 1.12);
  { // 帶子上的藍色立體字：CENTREPOINT
    const h = 1.05, gp = 0.24, tw = 0.1, text = 'CENTREPOINT', L = [...text].reduce((s, c) => s + GLYPH[c][0] + gp, -gp) * h, z = 0.36; let x = 16.35 - L / 2; const y = 15.72;
    for (const c of text) {
      for (const ln of GLYPH[c].slice(1)) for (let i = 0; i < ln.length - 1; i++) {
        const sk = (p) => [x + (p[0] + p[1] * 0.16) * h, y + p[1] * h], p = sk(ln[i]), q = sk(ln[i + 1]), l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l * tw, uy = (q[1] - p[1]) / l * tw, V = (r, s, d, zz) => G.p(r[0] - uy * s + ux * d, r[1] + ux * s + uy * d, zz);
        fan(Q, [V(p, -1, -0.8, z), V(q, -1, 0.8, z), V(q, 1, 0.8, z), V(p, 1, -0.8, z)], blueL, 1.05); fan(n, [V(p, -1, -0.8, 0.26), V(q, -1, 0.8, 0.26), V(q, -1, 0.8, z), V(p, -1, -0.8, z)], blueL, 0.55);
      }
      x += (GLYPH[c][0] + gp) * h;
    }
  }

  // ================================================================ 入口的招牌和鐵皮雨棚
  {
    const x0 = 13.1, x1 = 18.9, y0 = 4.5, y1 = 6.85, z0 = 0.72, z1 = 1.2, ym = y0 + 1.16, q = (x, y, z) => G.p(x, y, z), w = x1 - x0 - 0.1;
    G.box(Q, x0, x1, y0, y1, z0, z1, C('#d8d2c0'), 'flrtdb', 0); const zh = '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif';
    const a = kit.art(560, 108, (g, gw, gh) => { g.fillStyle = '#e4d9a6'; g.fillRect(0, 0, gw, gh); g.fillStyle = '#20222c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 70px ${zh}`; [...'中心点购物大厦'].forEach((c, i) => g.fillText(c, gw * (i + 0.5) / 7, gh * 0.54)); });
    const b = kit.art(560, 108, (g, gw, gh) => { g.fillStyle = '#232c4e'; g.fillRect(0, 0, gw, gh); g.fillStyle = '#e8d27a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 58px "Barlow Condensed", "Arial Narrow", sans-serif'; g.fillText('CENTREPOINT SHOPPING CENTRE', gw / 2, gh * 0.54, gw * 0.94); });
    panel(S, G, x0 + 0.05, x0 + 0.05 + w, ym, y1 - 0.05, z1 + 0.014, a); panel(S, G, x0 + 0.05, x0 + 0.05 + w, y0 + 0.05, ym, z1 + 0.014, b);
    for (const x of [x0 + 0.5, x1 - 0.5]) { rod(n, q(x, y1 - 0.2, z0), q(x, y1 + 1.4, 0), 0.04, 0.04, iron, { seg: 4 }); G.box(n, x - 0.05, x + 0.05, y0 + 0.3, y0 + 0.4, 0, z0, iron, 'lrtd', 0); }
    // 雨棚：微微拱起來的浪板，前緣一根紅鐵管、兩根細柱
    const X0 = 12.9, X1 = 20.0, m2 = 8, py = (i) => 3.98 + 0.42 * Math.sin(Math.PI * i / m2), px = (i) => X0 + (X1 - X0) * i / m2;
    for (let i = 0; i < m2; i++) { fan(A, [q(px(i), py(i) - 0.12, 1.2), q(px(i + 1), py(i + 1) - 0.12, 1.2), q(px(i + 1), py(i + 1) + 0.08, 0.02), q(px(i), py(i) + 0.08, 0.02)], tin, 0.85 + 0.25 * (i % 2)); fan(A, [q(px(i), py(i) - 0.25, 1.2), q(px(i + 1), py(i + 1) - 0.25, 1.2), q(px(i + 1), py(i + 1) - 0.12, 1.2), q(px(i), py(i) - 0.12, 1.2)], red, 0.95); }
    for (const x of [13.6, 18.0]) { const p = W.G.p(x, 0, 1.1); rod(Q, q(x, LO, 1.1), q(x, 4.1, 1.1), 0.055, 0.055, brickC, { seg: 5 }); site.post(0, 0, 0.09, new Frame(p[0], p[2], 1, 0, 0, 1)); }
  }

  // ================================================================ 東面、北面：發黃的素牆，頂上一截鐵皮
  {
    for (const [e, k] of [[EA, 0], [NO, 1]]) {
      const g = e.G, w = e.w; face(P, g, 0, w, LO, BB, yellow); face(P, g, 0, w, BB, BT, rust, 0.0); g.box(P, 0, w, BB - 0.05, BB + 0.08, 0, 0.08, rust, 'ftd');
      for (let y = 2.4; y < BB - 0.5; y += 1.8) face(n, g, 0, w, y, y + 0.05, C('#8f7a4e'), 0.013);
      const sm = k ? [[3, 11.6], [3, 8], [3, 4.6], [18, 11.6], [18, 8], [18, 4.6]] : [[3.4, 12.6], [3.4, 9], [3.4, 5.4], [8.2, 12.6], [8.2, 9], [8.2, 5.4], [14.6, 12.6], [14.6, 9], [14.6, 5.4], [22, 12.6], [22, 9], [22, 5.4]]; for (const [x, y] of sm) { g.box(P, x - 0.55, x + 0.55, y - 0.1, y, 0, 0.12, yellow, 'ftlr'); panel(Q, g, x - 0.5, x + 0.5, y, y + 0.75, 0.04, null, dark); }
      for (const x of k ? [9.6, 13.2] : [5.8, 11.4, 17.5, 24.8]) g.box(n, x - 0.07, x + 0.07, LO, BB, 0, 0.14, C('#7d6f52'), 'flr', 0); // 落水管
      const d = k ? 5.4 : 19.6; g.box(P, d - 1.25, d + 1.25, LO, 2.9, 0, 0.14, yellow, 'flrt'); g.box(Q, d - 1.0, d + 1.0, 0.05, 2.5, 0.14, 0.16, C('#5c5a55'), 'f', 0); // 後門
    }
  }

  // ================================================================ 屋頂：平台、磚紅小屋頂、水塔
  {
    const sm = grow([at(0), ...arcS.map(at), at(s5), at(s6), B[7]], -0.3); flat(A, sm, DK, C('#a7a49b'));
    for (const e of [E(sm[0], sm[sm.length - 1]), E(sm[sm.length - 1], sm[sm.length - 2])]) face(P, e.G, 0, e.w, DK, BT, rust, 0, 0.75); const I = [B[6], B[7], B[0]], J = [sm[sm.length - 2], sm[sm.length - 1], sm[0]]; for (let i = 0; i < 2; i++) flat(P, [I[i], I[i + 1], J[i + 1], J[i]], BT - 0.03, rust);
    const k = nr(B[6], B[7]), R = new Frame(522.8, 194.7, -k[1], -k[0], k[0], -k[1]); R.box(P, -5, 5, DK, 17.4, -4.6, 4.6, yellow, 'fblr'); hipRoof(site.K('tile'), R, -5, 5, -4.6, 4.6, 17.4, 2.3, 0.4, C('#b5553c'), {});
    for (const x of [-2, 2.2]) { const p = R.p(x, 0, 6.25); cyl(P, new Frame(p[0], p[2], 1, 0, 0, 1), 0, 0, 1.05, 1.05, DK, DK + 1.9, base, { seg: 9, top: true, k0: 0.85 }); }
  }
  [P, np].forEach((Bf, i) => { for (let k = u0[i]; k < Bf.u.length; k++) Bf.u[k] *= 0.0008; });
  site.solidPoly([B[0], ...arcS.map(at), at(s5), at(s6), B[7]]);
}
