// The Marian Boutique Lodging House（Jalan Wawasan 旁的小丘上）：兩層的黑白木構老洋房（白牆＋黑色木骨架，像英國都鐸式），深灰浪板大屋頂。
// 整棟蓋在 5 公尺高的擋土牆平台上：前面（朝東北的馬路）中間一座尖山牆的門樓、頂上一支十字架；右邊轉角兩層的陽台；左邊（南）一長條架高的廊屋，
// 廊屋前面是鋪石的平台和藍色泳池；沿著擋土牆外面一條有頂的長斜坡走廊，從馬路邊爬上來到門樓底下。
// 參考：/home/claude/refs/landmarks/green_hill_8f_sv3.jpg（驗收：空拍）、sv2（驗收：從馬路上看擋土牆）、sv4（細節）、sat。
//
// 平面座標（全檔都用這個，不是場地的局部座標）：x 往右（站在馬路上看，右 = 西北）、z 往外（東北，朝馬路），原點在外框頂點 7 那條邊的線上、主屋的東南牆角。
// 主屋 x 0～16、廊屋 x −18～−2.7、泳池 x −11～−5.6。高度：y = 0 是外框上最低的地面，平台頂 PL = 5。
import { C, WHITE, paint, shade, panel, fan, rod, cyl, Frame } from '../lmkit.js';
const THREE = window.THREE;

export default function build(site, kit) {
  const P = site.K('lwall'), OLD = site.K('plaster'), Q = site.K('prop'), A = site.K('awn'), GL = site.K('glass');
  const np = site.N('lwall'), n = site.N('prop'), na = site.N('awn');
  const u0 = [P, np].map((B) => B.u.length); // 蓋完把灰泥貼圖放大：白牆才不會像大理石
  const white = paint('#f4f5f0', 1.6), black = C('#23282a'), slate = C('#3b434d'), roofC = C('#37435a'), roofD = C('#303b50'), brownR = C('#54463c'), pent = C('#75675a'), glassC = C('#46565c'), cave = C('#2c2b2a');
  const stone = paint('#85868a', 1.1), conc = paint('#a39d92', 1.15), oldWall = C('#6e675c'), moss = ['#38552c', '#44632f', '#2f4a26', '#4d6b35'].map(C), water = C('#2f8fd0');
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 座標：資料座標 = O + z·U − x·V
  const U = [0.83395, 0.55183], O = [-266.64, -276.81], F = new Frame(O[0], -O[1], -U[1], -U[0], U[0], -U[1]);
  const PL = 5, LO = -1.5;

  // ---- 小工具
  const p3 = (x, y, z) => F.p(x, y, z);
  const E = (a, b) => { // 兩點 [x, z] 之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const flat = (B, poly, y, col, k = 1) => { for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) { const [a, b, c] = t.map((i) => poly[i]), cw = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) > 0; fan(B, (cw ? [a, c, b] : [a, b, c]).map((p) => p3(p[0], y, p[1])), col, k, [a, b, c].map((p) => [p[0] / 3, p[1] / 3])); } };
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // 浪板屋頂的一片斜面：a→b 是屋簷、d→c 是屋脊（局部座標 [x, y, z]，從上面看逆時針），切成一條一條深淺相間
  const slope = (a, b, c, d, col, w = 0.42) => { const m = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / w)); for (let i = 0; i < m; i++) { const q = [lerp(a, b, i / m), lerp(a, b, (i + 1) / m), lerp(d, c, (i + 1) / m), lerp(d, c, i / m)]; fan(A, q.map((p) => p3(...p)), col, i % 2 ? 0.78 : 1.14); } };
  const board = (a, b, h, col = black, k = 1, B = A) => fan(B, [p3(a[0], a[1] - h, a[2]), p3(b[0], b[1] - h, b[2]), p3(...b), p3(...a)], col, k); // 簷口、山牆邊的立板
  const beam = (G, x0, x1, y0, y1, z = 0.07) => panel(Q, G, x0, x1, y0, y1, z, null, black);
  const slant = (G, a, b, t, z = 0.07) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = -(b[1] - a[1]) / l * t / 2, dy = (b[0] - a[0]) / l * t / 2; fan(Q, [G.p(a[0] - dx, a[1] - dy, z), G.p(b[0] - dx, b[1] - dy, z), G.p(b[0] + dx, b[1] + dy, z), G.p(a[0] + dx, a[1] + dy, z)], black); };
  const win = (G, x0, x1, y0, y1, m = 2, sash = 0.4) => { // 黑框窗：玻璃＋直櫺，下面一截白板
    panel(Q, G, x0 - 0.12, x1 + 0.12, y0 - 0.12, y1 + 0.12, 0.05, null, black); panel(GL, G, x0, x1, y0, y1, 0.09, null, glassC);
    for (let i = 1; i < m; i++) { const x = x0 + (x1 - x0) * i / m; panel(n, G, x - 0.05, x + 0.05, y0, y1, 0.12, null, black); }
    if (sash) panel(n, G, x0, x1, y0 + (y1 - y0) * sash, y0 + (y1 - y0) * sash + 0.08, 0.13, null, black);
  };
  const bush = (x, y, z, r, i) => { const col = moss[i % 4], k = 5, ring = (rr, yy, o) => Array.from({ length: k }, (_, j) => { const a = (j + o) / k * 6.283; return [x + Math.cos(a) * rr * (0.85 + 0.3 * rnd(i, j)), yy, z + Math.sin(a) * rr * (0.85 + 0.3 * rnd(j, i))]; }), a = ring(r, y, 0), b = ring(r * 0.75, y + r * 1.1, 0.5), t = [x, y + r * 1.6, z]; for (let j = 0; j < k; j++) { const g = (j + 1) % k; fan(na, [a[g], a[j], b[j]].map((p) => p3(...p)), col, 0.75); fan(na, [a[g], b[j], b[g]].map((p) => p3(...p)), col, 0.9); fan(na, [b[g], b[j], t].map((p) => p3(...p)), col, 1.1); } };

  // ================================================================ 平台：擋土牆一圈
  const UPH = 0.9; // 主屋再墊高多少
  const D1 = [20.4, 32.2], D2 = [12.6, 37.9], RX = 35.9; // 前面沿著馬路的斜邊
  const plat = [[-18, 0], [-18, 32.6], [4.6, 32.6], [4.6, RX], [12.6, RX], D2, D1, [20.4, 0]]; // 從外面看左 → 右
  const N = plat.length;
  plat.forEach((a, i) => { const b = plat[(i + 1) % N], e = E(a, b); if (i === 4) return; face(OLD, e.G, 0, e.w, LO, PL, oldWall, 0, i === 5 || i === 6 || i === 0 ? 1 : 0.9); e.G.box(P, -0.05, e.w + 0.05, PL - 0.05, PL + 0.22, -0.35, 0.1, conc, 'fbt', 3, 0.85); site.seg(a[0], a[1], b[0], b[1], undefined, undefined, F); });
  // 爬在牆上的藤蔓：貼在牆面上的不規則綠塊，上緣垂下來
  const t2 = (a, b, t) => a + (b - a) * t;
  const vine = (G, w, i, y0, y1, deep = 4) => { // 沿著牆頂 0～w 連成一片，下緣高高低低（y0、y1：左右兩端的牆頂高度）
    const m = Math.max(3, Math.round(w / 0.9)), pt = Array.from({ length: m + 1 }, (_, j) => { const x = w * j / m, t = y0 + (y1 - y0) * j / m, big = Math.max(0, Math.sin(j * 0.55 + i * 1.7)) ** 1.5; return [x, t, Math.min(t - 0.1, 0.35 + 0.7 * rnd(i, j) + (deep - 0.9) * big * (0.75 + 0.25 * rnd(j, i)))]; });
    for (let j = 0; j < m; j++) { const [a, ta, da] = pt[j], [b, tb, db] = pt[j + 1], c = moss[Math.floor(rnd(j, i + 7) * 4)]; fan(A, [G.p(a, ta - da, 0.09), G.p(b, tb - db, 0.09), G.p(b, tb + 0.28, 0.13), G.p(a, ta + 0.28, 0.13)], c, [0.55, 0.55, 1.05, 1.05]); for (let q = 0; q < 2; q++) { const x = a + (b - a) * rnd(j * 3 + q, i), y = t2(ta - da, tb - db, (x - a) / (b - a)) + 0.25 * rnd(q, j) - 0.1, z = 0.15 + 0.022 * ((j * 2 + q) % 5), h = 0.22 + 0.2 * rnd(j, q + 5); fan(na, [G.p(x, y - h * 1.3, z + 0.06 + 0.12 * rnd(j, q)), G.p(x + h, y, z), G.p(x, y + h, z), G.p(x - h, y, z)], moss[(((j + q * 2 + i) % 4) + 4) % 4], 0.6 + 0.5 * rnd(q + 2, j)); } }
  };
  for (const i of [6, 5, 2, 1, 0, 7]) { const e = E(plat[i], plat[(i + 1) % N]); vine(e.G, e.w, i, PL, PL, i === 0 || i === 7 ? 3 : 4.4); }
  // 牆頂的鐵欄杆：水泥柱＋黑直條；牆後一排灌木
  for (const i of [5, 6, 0]) { const e = E(plat[i], plat[(i + 1) % N]), m = Math.round(e.w / 4.2); for (let j = 0; j <= m; j++) { const x = Math.min(e.w - 0.15, Math.max(0.15, e.w * j / m)); e.G.box(np, x - 0.13, x + 0.13, PL + 0.2, PL + 1.7, -0.28, -0.02, conc, 'fblrt', 3, 0.95); } for (const y of [0.45, 1.4]) panel(na, e.G, 0, e.w, PL + y, PL + y + 0.07, -0.15, null, black); for (let j = 0, k = Math.round(e.w / 0.5); j < k; j++) panel(na, e.G, e.w * (j + 0.5) / k - 0.02, e.w * (j + 0.5) / k + 0.02, PL + 0.2, PL + 1.55, -0.16, null, black); }
  for (let j = 0; j < 11; j++) bush(19.3 - 0.5 * rnd(j, 2), PL - 0.1, 2 + j * 2.75, 0.8 + 0.45 * rnd(j, 5), j);
  for (let j = 0; j < 4; j++) bush(18.9 - j * 1.9, PL - 0.1, 31.8 + j * 1.35, 0.7 + 0.3 * rnd(j, 9), j + 3);
  for (let j = 0; j < 9; j++) bush(-1.4 - j * 1.9, PL - 0.1, 31.8, 0.7 + 0.4 * rnd(j, 7), j + 1);

  // 平台地面（留一個洞放泳池）
  const X0 = -11, X1 = -5.6, Z0 = 18, Z1 = 29; // 泳池
  flat(P, [[-18, 0], [-18, 32.6], [X0, 32.6], [X0, 0]], PL, stone); flat(P, [[X1, 0], [X1, 32.6], [4.6, 32.6], [4.6, RX], [12.6, RX], D2, D1, [20.4, 0]], PL, stone); flat(P, [[X0, 0], [X0, Z0], [X1, Z0], [X1, 0]], PL, stone); flat(P, [[X0, Z1], [X0, 32.6], [X1, 32.6], [X1, Z1]], PL, stone);
  flat(GL, [[X0, Z0], [X0, Z1], [X1, Z1], [X1, Z0]], PL - 0.12, water, 1.25);
  for (const [a, b, c, d] of [[X0 - 0.4, X1 + 0.4, Z0 - 0.4, Z0], [X0 - 0.4, X1 + 0.4, Z1, Z1 + 0.4], [X0 - 0.4, X0, Z0, Z1], [X1, X1 + 0.4, Z0, Z1]]) F.box(P, a, b, PL - 0.2, PL + 0.08, c, d, white, 'fblrt', 3, 0.95);
  // 大陽傘、躺椅
  cyl(na, F, -7.6, 16.2, 1.6, 0.05, PL + 2.25, PL + 2.75, C('#e9ebe6'), { seg: 8, m: 0 }); cyl(n, F, -7.6, 16.2, 0.05, 0.05, PL, PL + 2.4, black, { seg: 4, m: 0 });
  for (const [x, z] of [[-12, 16], [-13.5, 19], [-13.5, 21.2], [-13.5, 25]]) F.box(n, x - 0.9, x + 0.9, PL + 0.2, PL + 0.38, z - 0.35, z + 0.35, C('#7b5b3f'), 'fblrt', 0);

  // ================================================================ 主屋
  const Y = (h) => PL + UPH + h, WX = 15.8, WZ = 32.6, EV = 7.0; // 牆：x 0.4～15.8、z 4.5～32.6
  const S = 0.489, RZ = 24.2, RY = 11.4, ez = WZ + 1, ey = RY - S * (ez - RZ); // 前屋頂的脊、屋簷
  const BZ = 13.4, BY = 9.4, bz = 3.6, by = BY - S * (BZ - bz), vz = (RZ + BZ) / 2 - (RY - BY) / S / 2, vy = RY - S * (RZ - vz); // 後屋頂的脊、後簷、兩片中間的天溝
  const x0 = -0.3, x1 = 16.5;
  slope([x0, Y(ey), ez], [x1, Y(ey), ez], [x1, Y(RY), RZ], [x0, Y(RY), RZ], roofC); slope([x1, Y(vy), vz], [x0, Y(vy), vz], [x0, Y(RY), RZ], [x1, Y(RY), RZ], roofD);
  slope([x0 - 0.35, Y(vy), vz], [x1 - 0.4, Y(vy), vz], [x1 - 0.4, Y(BY), BZ], [x0 - 0.35, Y(BY), BZ], roofC); slope([x1 - 0.4, Y(by), bz], [x0 - 0.35, Y(by), bz], [x0 - 0.35, Y(BY), BZ], [x1 - 0.4, Y(BY), BZ], roofD);
  board([x0, Y(ey), ez], [x1, Y(ey), ez], 0.22); board([x1 - 0.4, Y(by), bz], [x0 - 0.35, Y(by), bz], 0.22);
  { const r = 0.09, cap = (a, b) => rod(A, p3(...a), p3(...b), r, r, slate, { seg: 5 }); cap([x0, Y(RY) + 0.04, RZ], [x1, Y(RY) + 0.04, RZ]); cap([x0 - 0.35, Y(BY) + 0.04, BZ], [x1 - 0.4, Y(BY) + 0.04, BZ]); }
  for (const [x, s] of [[x1, 1], [x0, -1]]) { const v = (a, b) => (s > 0 ? board(a, b, 0.3, slate, 0.85) : board(b, a, 0.3, slate, 0.85)); v([x, Y(ey), ez], [x, Y(RY), RZ]); v([x, Y(RY), RZ], [x, Y(vy), vz]); const xb = x - (s > 0 ? 0.4 : 0.35); v([xb, Y(vy), vz], [xb, Y(BY), BZ]); v([xb, Y(BY), BZ], [xb, Y(by), bz]); }
  // 兩側的牆（右 = 西北，從馬路上看得最清楚的那一面；左 = 朝泳池）
  const roofAt = (z) => (z > vz ? RY - S * Math.abs(z - RZ) : BY - S * Math.abs(z - BZ)) - 0.05;
  for (const side of [1, -1]) {
    const e = side > 0 ? E([WX, WZ], [WX, 4.5]) : E([0.4, 4.5], [0.4, WZ]), G = e.G, X = (z) => (side > 0 ? WZ - z : z - 4.5), prof = [WZ, RZ, vz, BZ, 4.5].map((z) => [X(z), Y(roofAt(z))]);
    for (let i = 0; i < 4; i++) { const [a, b] = side > 0 ? [prof[i], prof[i + 1]] : [prof[i + 1], prof[i]]; fan(P, [G.p(a[0], PL, 0), G.p(b[0], PL, 0), G.p(b[0], b[1], 0), G.p(a[0], a[1], 0)], white, 1, [[a[0] / 3, 0], [b[0] / 3, 0], [b[0] / 3, 3], [a[0] / 3, 3]]); }
    const xs = [32.6, 28.8, 24.6, 20.6, 16.9, 12.6, 8.6, 4.5].map(X), lo = Math.min(...xs), hi = Math.max(...xs);
    beam(G, lo, Math.max(X(16.9), X(32.6)), Y(3.2), Y(3.65)); beam(G, Math.min(X(16.9), X(4.5)), hi, Y(3.2), Y(3.55), 0.06);
    xs.forEach((x, i) => { const z = [32.6, 28.8, 24.6, 20.6, 16.9, 12.6, 8.6, 4.5][i], c = Math.min(hi - 0.12, Math.max(lo + 0.12, x)); beam(G, c - 0.12, c + 0.12, PL, Y(Math.min(z > 16 ? 6.95 : 20, roofAt(z) - 0.05)), 0.05); });
    // 山牆：下面一道披簷，三角形裡的木骨架
    if (side > 0) { const q = [[X(33.2), 7.15], [X(16.2), 7.15]]; G.box(A, q[0][0], q[1][0], Y(6.85), Y(6.98), 0, 0.75, slate, 'fd', 0); fan(A, [G.p(q[0][0], Y(6.98), 0.75), G.p(q[1][0], Y(6.98), 0.75), G.p(q[1][0], Y(7.35), 0), G.p(q[0][0], Y(7.35), 0)], roofC); }
    const g0 = X(RZ + 6.6), g1 = X(RZ - 6.6), gy = 7.75, top = RY - 0.9; beam(G, Math.min(g0, g1), Math.max(g0, g1), Y(gy - 0.1), Y(gy + 0.1), 0.05);
    for (const g of [g0, g1]) slant(G, [g, Y(gy)], [X(RZ), Y(top)], 0.18, 0.08); for (const d of [-3.4, 0, 3.4]) beam(G, X(RZ + d) - 0.09, X(RZ + d) + 0.09, Y(gy), Y(top - Math.abs(d) * 0.42), 0.06);
    for (const z of [26.7, 22.6, 18.8, 10.6, 6.6]) { const c = X(z); if (z > 16) win(G, c - 0.65, c + 0.65, Y(4.7), Y(6.2)); win(G, c - 0.65, c + 0.65, Y(1.1), Y(2.6)); }
  }
  // 後牆
  { const e = E([WX, 4.5], [0.4, 4.5]), G = e.G; face(P, G, 0, e.w, PL, Y(roofAt(4.5)), white, 0, 0.95); for (const x of [2.5, 6, 9.6, 13]) win(G, x - 0.6, x + 0.6, Y(1.1), Y(2.4)); for (const x of [0.12, 4.3, 7.8, 11.3, e.w - 0.12]) beam(G, x - 0.12, x + 0.12, PL, Y(roofAt(4.5)) - 0.1); }

  // 正面：樓下退進去、方柱，樓上是大窗＋一排矮窗，中間一道瓦披簷
  const gx0 = 6.8, gx1 = 12.4, GZ = 35.6, B0 = 2.75; // 門樓；二樓的底
  const tiles = (G, a, b, y) => { fan(A, [G.p(a, Y(y - 0.25), 0.75), G.p(b, Y(y - 0.25), 0.75), G.p(b, Y(y + 0.12), 0), G.p(a, Y(y + 0.12), 0)], pent); panel(A, G, a, b, Y(y - 0.37), Y(y - 0.25), 0.75, null, shade(pent, 0.8)); for (let i = 0, m = Math.round((b - a) / 0.5); i < m; i++) { const x = a + (b - a) * (i + 0.5) / m; fan(na, [G.p(x - 0.07, Y(y - 0.2), 0.76), G.p(x + 0.07, Y(y - 0.2), 0.76), G.p(x + 0.07, Y(y + 0.17), 0.01), G.p(x - 0.07, Y(y + 0.17), 0.01)], pent, 1.3); } };
  const front = (e, w0, w1, bays) => { // 二樓的一面牆：bays = 大窗的 [左, 右]
    const G = e.G; face(P, G, w0, w1, Y(B0), Y(EV), white); beam(G, w0, w1, Y(5.65), Y(5.85)); beam(G, w0, w1, Y(3.0), Y(3.2));
    for (const [a, b] of bays) { win(G, a, b, Y(3.35), Y(5.5), 3, 0.36); panel(Q, G, a - 0.12, b + 0.12, Y(5.9), Y(6.8), 0.06, null, black); for (let i = 0; i < 3; i++) { const p = a + (b - a) * i / 3, q = a + (b - a) * (i + 1) / 3; panel(GL, G, p + 0.05, q - 0.05, Y(6.3), Y(6.72), 0.1, null, glassC); panel(P, G, p + 0.05, q - 0.05, Y(5.95), Y(6.24), 0.1, [0, 0, 0.3, 0.1], white); } for (const x of [a - 0.35, b + 0.35]) beam(G, x - 0.08, x + 0.08, Y(3.2), Y(EV)); }
  };
  const FL = E([0.4, WZ], [gx0, WZ]), FR = E([gx1, WZ], [WX, WZ]), FG = E([gx0, GZ], [gx1, GZ]), GS = E([gx0, WZ], [gx0, GZ]), GT = E([gx1, GZ], [gx1, WZ]);
  front(FL, 0, FL.w, [[2.6, 5.1]]); beam(FL.G, 0, 0.14, Y(B0), Y(EV)); front(FR, 0, FR.w, [[0.85, 2.75]]); beam(FR.G, FR.w - 0.14, FR.w, Y(B0), Y(EV));
  front(FG, 0, FG.w, [[1, FG.w - 1]]); front(GS, 0, GS.w, [[0.9, 2.1]]); front(GT, 0, GT.w, [[0.9, 2.1]]);
  tiles(FL.G, -0.2, FL.w, B0); tiles(FR.G, 0, FR.w + 0.2, B0); tiles(FG.G, -0.3, FG.w + 0.3, B0); tiles(GS.G, 0, GS.w, B0); tiles(GT.G, 0, GT.w, B0);
  { // 樓下：退縮的深色門面、天花板、方柱
    F.box(P, 0.2, 16, PL, Y(0), WZ - 2.2, WZ + 0.14, stone, 'flrt', 3, 1.05); F.box(P, gx0 - 0.1, gx1 + 0.1, PL, Y(0), WZ + 0.14, GZ + 0.1, stone, 'flrt', 3, 1.05); F.box(P, WX, 18.8, PL, Y(0), 27.3, 32.5, stone, 'fbrt', 3, 1.05); // 墊高的台基
    const e = E([0.4, WZ - 2.2], [WX, WZ - 2.2]); face(P, e.G, 0, e.w, PL, Y(B0), white, 0, 0.85); for (const [a, b] of [[1.2, 3.4], [4, 6], [7.6, 10.8], [12.6, 14.6]]) panel(Q, e.G, a, b, PL, Y(2.35), 0.05, null, cave);
    fan(P, [p3(0.4, Y(B0), WZ - 2.2), p3(WX, Y(B0), WZ - 2.2), p3(WX, Y(B0), WZ), p3(0.4, Y(B0), WZ)], white, 0.6); fan(P, [p3(gx0, Y(B0), WZ), p3(gx1, Y(B0), WZ), p3(gx1, Y(B0), GZ), p3(gx0, Y(B0), GZ)], white, 0.6);
    for (const [x, z] of [[0.75, WZ - 0.3], [gx0 + 0.3, WZ - 0.3], [gx1 - 0.3, WZ - 0.3], [WX - 0.35, WZ - 0.3], [gx0 + 0.3, GZ - 0.3], [gx1 - 0.3, GZ - 0.3]]) F.box(P, x - 0.27, x + 0.27, PL, Y(B0), z - 0.27, z + 0.27, white, 'flr', 3, 0.95);
  }
  { // 門樓的尖屋頂：直的木條山花、十字架
    const c = (gx0 + gx1) / 2, h = (gx1 - gx0) / 2 + 0.7, gz = GZ + 0.8, ry = 9.15, sy = 6.7, onZ = (y) => RZ + (RY - y) / S; // 主屋頂上這個高度在哪裡
    slope([c - h, Y(sy), onZ(sy) - 0.15], [c - h, Y(sy), gz], [c, Y(ry), gz], [c, Y(ry), onZ(ry) - 0.15], roofD); slope([c + h, Y(sy), gz], [c + h, Y(sy), onZ(sy) - 0.15], [c, Y(ry), onZ(ry) - 0.15], [c, Y(ry), gz], roofC);
    board([c - h, Y(sy), gz], [c, Y(ry), gz], 0.26); board([c, Y(ry), gz], [c + h, Y(sy), gz], 0.26); rod(A, p3(c, Y(ry) + 0.03, onZ(ry)), p3(c, Y(ry) + 0.03, gz), 0.08, 0.08, slate, { seg: 5 });
    const G = FG.G, m = (gx1 - gx0) / 2, gy = ry - 0.25 - (h - m) * 0; fan(P, [G.p(0, Y(EV), 0), G.p(FG.w, Y(EV), 0), G.p(m, Y(gy), 0)], white, 1, [[0, 0], [1, 0], [0.5, 0.5]]); beam(G, 0, FG.w, Y(EV - 0.12), Y(EV + 0.06), 0.08);
    for (let i = 1; i < 14; i++) { const x = FG.w * i / 14, t = EV + (gy - EV) * (1 - Math.abs(x - m) / m); panel(n, G, x - 0.035, x + 0.035, Y(EV), Y(t), 0.05, null, black); } panel(n, G, 1.4, FG.w - 1.4, Y(EV + 0.85), Y(EV + 0.93), 0.06, null, black);
    F.box(A, c - 0.05, c + 0.05, Y(ry), Y(ry + 1.35), gz - 0.12, gz - 0.02, black, 'fblrt', 0); F.box(A, c - 0.45, c + 0.45, Y(ry + 0.8), Y(ry + 0.92), gz - 0.13, gz - 0.01, black, 'fbtd', 0);
  }
  { // 右前轉角的兩層陽台：灰色樓板、白欄杆、斜的屋頂
    const a = 27.4, b = 32.6, xo = 18.7; slope([xo + 0.5, Y(6.2), b + 0.7], [xo + 0.5, Y(6.2), a - 0.6], [x1 - 0.5, Y(7.35), a - 0.6], [x1 - 0.5, Y(7.35), b + 0.7], roofC); board([xo + 0.5, Y(6.2), b + 0.7], [xo + 0.5, Y(6.2), a - 0.6], 0.2); board([x1 - 0.5, Y(7.35), b + 0.7], [xo + 0.5, Y(6.2), b + 0.7], 0.22);
    F.box(P, WX, xo, Y(3.05), Y(3.6), a, b, slate, 'fbrtd', 3, 1.5);
    for (const z of [a + 0.15, (a + b) / 2, b - 0.15]) F.box(P, xo - 0.32, xo - 0.04, PL, Y(6.35), z - 0.14, z + 0.14, white, 'fblr', 3, 0.9);
    for (const e of [E([xo - 0.1, b], [xo - 0.1, a]), E([WX, b - 0.1], [xo, b - 0.1])]) for (const y of [0, 3.6]) { panel(A, e.G, 0, e.w, Y(y + 0.95), Y(y + 1.05), 0, null, WHITE); for (let i = 0, m = Math.round(e.w / 0.3); i < m; i++) { const x = e.w * (i + 0.5) / m; panel(na, e.G, x - 0.05, x + 0.05, Y(y + 0.05), Y(y + 0.95), 0, null, WHITE); } }
  }
  // 左邊（泳池那一側）的披屋頂：兩段，底下黑柱子
  for (const [a, b, d] of [[17.2, 30.4, 0], [9, 17.2, 0.45]]) { slope([-2.7, Y(5.5 + d), a], [-2.7, Y(5.5 + d), b], [0.4, Y(6.6 + d), b], [0.4, Y(6.6 + d), a], roofD); board([-2.7, Y(5.5 + d), a], [-2.7, Y(5.5 + d), b], 0.2); board([-2.7, Y(5.5 + d), b], [0.4, Y(6.6 + d), b], 0.25); }
  for (const z of [17.6, 21.8, 26, 30]) F.box(P, -2.55, -2.35, PL, Y(5.55), z - 0.1, z + 0.1, black, 'fblr', 0);
  face(P, E([-2.6, 30.2], [0.4, 30.2]).G, 0.6, 3, PL, Y(2.9), white, 0, 0.9);

  // ================================================================ 廊屋（泳池後面一長條）：下層白牆，上層開放的走廊＋一排花台，兩坡屋頂
  {
    const L = -17.6, R = -2.7, zf = 14.6, zb = 2.6, rz = 8.6, re = 5.0, rr = 7.9, fl = 2.3, ov = 0.9, e = E([L, zf], [R, zf]), G = e.G, m = 5, sl = (rr - re) / (zf - rz), eo = re - sl * ov;
    slope([L - 0.6, Y(eo), zf + ov], [R + 0.1, Y(eo), zf + ov], [R + 0.1, Y(rr), rz], [L - 0.6, Y(rr), rz], roofC); slope([R + 0.1, Y(eo), zb - ov], [L - 0.6, Y(eo), zb - ov], [L - 0.6, Y(rr), rz], [R + 0.1, Y(rr), rz], roofD);
    board([L - 0.6, Y(eo), zf + ov], [R + 0.1, Y(eo), zf + ov], 0.2); board([L - 0.6, Y(rr), rz], [L - 0.6, Y(eo), zf + ov], 0.25); board([L - 0.6, Y(eo), zb - ov], [L - 0.6, Y(rr), rz], 0.25); board([R + 0.1, Y(eo), zf + ov], [R + 0.1, Y(rr), rz], 0.25); rod(A, p3(L - 0.6, Y(rr) + 0.03, rz), p3(R + 0.1, Y(rr) + 0.03, rz), 0.09, 0.09, slate, { seg: 5 });
    face(P, G, 0, e.w, PL, Y(fl), white, 0, 0.95); G.box(P, 0, e.w, Y(fl), Y(fl), -2.6, 0, stone, 't'); face(P, G, 0, e.w, Y(fl), Y(re), cave, -2.6, 1); // 走廊裡面是暗的
    for (const [a, b] of [[0.6, 2.6], [3.4, 6.2], [10.4, 13.6]]) panel(Q, G, a, b, PL, Y(1.95), 0.05, null, cave);
    G.box(na, 0.05, e.w - 0.05, Y(fl), Y(fl + 0.55), -0.5, 0.1, moss[0], 'ft', 0, 0.8); for (let i = 0; i < 9; i++) G.box(na, e.w * i / 9 + 0.27, e.w * (i + 0.66) / 9, Y(fl + 0.55), Y(fl + 0.7 + 0.25 * rnd(i, 1)), -0.4, 0.14, moss[i % 4], 'flrt', 0);
    for (let i = 0; i <= m; i++) { const x = Math.min(e.w - 0.17, Math.max(0.17, e.w * i / m)); G.box(P, x - 0.13, x + 0.13, Y(fl), Y(re - 0.1), -0.2, 0.06, white, 'flr', 3, 0.95); }
    for (const [a, b, s] of [[[L, zb], [L, zf], 1], [[R, zf], [R, zb], 0]]) { const g = E(a, b), w = g.w; fan(P, [[0, 0], [w, 0], [w, re], [w / 2, rr - 0.05], [0, re]].map(([x, y]) => g.G.p(x, Y(y), 0)), white, 0.95, [[0, 0], [4, 0], [4, 2], [2, 3], [0, 2]]); if (s) { beam(g.G, 0, w, Y(re - 0.1), Y(re + 0.12)); beam(g.G, 0, w, Y(fl - 0.1), Y(fl + 0.12)); for (const x of [0.12, w * 0.3, w / 2, w * 0.7, w - 0.12]) beam(g.G, x - 0.1, x + 0.1, PL, Y(re)); beam(g.G, w / 2 - 0.09, w / 2 + 0.09, Y(re), Y(rr - 0.2)); } }
    const bk = E([R, zb], [L, zb]); face(P, bk.G, 0, bk.w, PL, Y(re), white, 0, 0.95); for (let i = 0; i < 4; i++) win(bk.G, 1.6 + i * 3.7, 2.9 + i * 3.7, Y(3.1), Y(4.4)); beam(bk.G, 0, bk.w, Y(fl - 0.1), Y(fl + 0.1));
  }

  // ================================================================ 有頂的長斜坡走廊：前段（門樓底下）是平的、褐色浪板，後面三段深灰、一段一段往下降
  {
    const zi = 36.0, zo = 38.5, seg = [[14.2, 4.4, PL, PL, brownR], [4.4, -2.6, PL, 3.7, roofD], [-2.6, -9.6, 3.7, 2.35, roofD], [-9.6, -16.6, 2.35, 1, roofD]];
    for (const [xa, xb, ya, yb, col] of seg) {
      const out = E([xb, zo], [xa, zo]), inn = E([xa, zi], [xb, zi]), w = xa - xb, top = (ya + yb) / 2 + 2.6, drop = (ya - yb) * 0.42, Yt = (x) => top + drop * ((x - xb) / w * 2 - 1);
      const clip = xa > 12.6; // 靠馬路那一角：平台的斜邊從這裡過去，牆由平台畫
      fan(OLD, [out.G.p(0, LO, 0), out.G.p(w, LO, 0), out.G.p(w, ya, 0), out.G.p(0, yb, 0)], oldWall, 0.95, [[0, 0], [w / 3, 0], [w / 3, ya / 3], [0, yb / 3]]); if (!clip) fan(OLD, [inn.G.p(0, LO, 0), inn.G.p(w, LO, 0), inn.G.p(w, yb, 0), inn.G.p(0, ya, 0)], oldWall, 0.85, [[0, 0], [w / 3, 0], [w / 3, yb / 3], [0, ya / 3]]);
      fan(P, [p3(xb, yb + 0.02, zo), p3(xa, ya + 0.02, zo), p3(xa, ya + 0.02, zi), p3(xb, yb + 0.02, zi)], stone, 0.9);
      slope([xb - 0.15, Yt(xb), zo + 0.45], [xa + 0.05, Yt(xa), zo + 0.45], [xa + 0.05, Yt(xa) + 0.5, zi - 0.35], [xb - 0.15, Yt(xb) + 0.5, zi - 0.35], col, 0.5); board([xb - 0.15, Yt(xb), zo + 0.45], [xa + 0.05, Yt(xa), zo + 0.45], 0.16, slate); board([xb - 0.15, Yt(xb) + 0.5, zi - 0.35], [xb - 0.15, Yt(xb), zo + 0.45], 0.16, slate);
      for (let i = 0; i < 3; i++) { const x = xb + w * (i + 0.5) / 3, y = yb + (ya - yb) * (x - xb) / w; F.box(np, x - 0.12, x + 0.12, y - 0.6, Yt(x), zo - 0.26, zo + 0.02, white, 'fblr', 3, 0.9); F.box(n, x - 0.06, x + 0.06, y, Yt(x) + 0.4, zi, zi + 0.12, black, 'fblr', 0); }
      for (const h of [0.5, 1]) fan(na, [p3(xb, yb + h, zo - 0.12), p3(xa, ya + h, zo - 0.12), p3(xa, ya + h + 0.07, zo - 0.12), p3(xb, yb + h + 0.07, zo - 0.12)], black);
      vine(out.G, w, Math.round(xa), yb - 0.1, ya - 0.1, 3.4);
    }
    const end = E([-16.6, zi], [-16.6, zo]); face(OLD, end.G, 0, end.w, LO, 1, oldWall); face(OLD, E([14.2, zo], [14.2, zi]).G, 0, 2.5, LO, PL, oldWall);
    site.seg(-16.6, zi, -16.6, zo, undefined, undefined, F); site.seg(-16.6, zo, 14.2, zo, undefined, undefined, F); site.seg(-16.6, zi, 4.6, zi, undefined, undefined, F); site.seg(14.2, zo, 14.2, zi, undefined, undefined, F);
  }

  [P, np].forEach((B, i) => { for (let j = u0[i]; j < B.u.length; j++) B.u[j] *= 0.0008; });
}
