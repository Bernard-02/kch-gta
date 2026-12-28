// 河濱公園的圓亭（Haji Omar 碼頭旁，街頭歌手唱歌的地方）：伸進河裡的半圓混凝土台，臨水一圈厚厚的實心矮牆、牆上一根不鏽鋼扶手，
// 五根粉紅圓柱（柱頂黃環、混凝土圓墩）撐著墨綠色的圓錐頂，頂上一頂小帽子、圓球和尖針；地面中間一塊墨綠底、米黃渦紋的圓形鑲嵌。
// 參考：/home/claude/refs/waterfront/wf_round_pavilion_2024.jpg（主要）、wf_square_x98_2024.jpg（右邊緣）。
// 尺寸用那張環景的相機反算（相機離中心約 8 公尺）：簷口半徑 3.9、離地 2.84，錐頂 5.35、球心 5.9、尖針 6.7；柱子圍成半徑 2.95 的圈；牆頂 0.55。
// 原點 = 台中心、步道的高度；+z 朝河。岸邊在 z = −3.75：台子的平面是「半圓（半徑 4）＋兩條往岸邊伸的直邊」，做到 z = −3.9。
// 靠岸那一面整面開著（x ±3.0）；矮牆兩頭在岸邊佔 x 3.0～3.75，步道的鐵欄杆接在 ±3.3 就會頂到牆。水面在 y = −1.25，台身做到 −3。
import { C, shade, fan, cyl, lathe, rod } from '../lmkit.js';
import { turn, pipe } from './cat_column.js';
import { plain, tube, PAL } from './wf_jetty.js';

const TAU = Math.PI * 2, ZB = -3.9, TAPER = 0.25, RO = 4, RI = 3.25, Y = 0.02, WT = 0.55;
// 沿著矮牆的站點：右邊直的（k 1 → 0）、半圓（每 10 度）、左邊直的（k 0 → 1）
const ST = [[1, 1], [1, 0.5], ...Array.from({ length: 19 }, (_, i) => [0, i * Math.PI / 18]), [-1, 0.5], [-1, 1]];
const at = ([s, v], r) => (s ? [s * (r - TAPER * v), ZB * v] : [Math.cos(v) * r, Math.sin(v) * r]);

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), T = site.K('tile'), Q = site.K('prop'), GL = site.K('glass'), n = site.N('prop'), np = site.N('lwall'), used = [P, np].map((B) => [B, B.u.length]);
  const conc = shade(C('#a39d8c'), 1.25), body = shade(C('#7c7d71'), 1.2), low = shade(C('#55584b'), 1.1), floor = shade(C('#9c9180'), 1.18), cream = shade(C('#e6d3a0'), 1.25), moss = shade(C('#3b4a40'), 1.1);
  const roof = C('#2c4a40'), rib = C('#1d342d'), trim = C('#6a3a2c'), blue = shade(C('#b9d8dc'), 1.3), soffit = shade(C('#d9cba6'), 1.2), steel = C('#c9ced1'), dark = C('#15181a');
  const rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 1.7) * 43758.5453; return v - Math.floor(v); };
  const W = (i, r, y) => { const p = at(ST[i], r); return F.p(p[0], y, p[1]); }, M = ST.length - 1, pt = (a, r, y) => F.p(Math.cos(a) * r, y, Math.sin(a) * r);
  const each = (f) => { for (let i = 0; i < M; i++) f(i, i + 1); };

  // ================================================================ 混凝土台
  // 外牆：每個頂點深淺不一，像一條一條往下流的水漬；下面兩階往內縮，伸進水裡
  const K = (i, l) => [1.12, 0.92, 0.66][l] * (0.8 + 0.4 * rnd(i, l > 0 ? 3 : 4));
  each((a, b) => {
    const wall = (r0, y0, r1, y1, c, k) => fan(P, [W(b, r0, y0), W(a, r0, y0), W(a, r1, y1), W(b, r1, y1)], c, k);
    wall(RO, 0.12, RO, WT - 0.07, body, [K(b, 1), K(a, 1), K(a, 0), K(b, 0)]); wall(RO, -0.65, RO, 0.12, body, [K(b, 2), K(a, 2), K(a, 1), K(b, 1)]);
    wall(RO, WT - 0.07, RO - 0.04, WT - 0.03, conc, 1.05); wall(RO - 0.04, WT - 0.03, RI, WT, conc, 0.94 + 0.1 * rnd(a, 9));                 // 牆頂：一片寬寬的平台
    fan(P, [W(a, RI, Y), W(b, RI, Y), W(b, RI, WT), W(a, RI, WT)], conc, [0.68, 0.68, 0.92, 0.92]);                                               // 裡面那一面
    fan(P, [W(a, RO, -0.65), W(b, RO, -0.65), W(b, 3.55, -0.65), W(a, 3.55, -0.65)], low, 0.6);
    wall(3.55, -1.12, 3.55, -0.65, body, 0.62); fan(P, [W(a, 3.55, -1.12), W(b, 3.55, -1.12), W(b, 3.2, -1.12), W(a, 3.2, -1.12)], low, 0.5); wall(3.2, -3, 3.2, -1.12, low, 0.85);
  });
  for (const i of [0, M]) { const q = [W(i, RI, -0.65), W(i, RO, -0.65), W(i, RO, WT - 0.07), W(i, RO - 0.04, WT - 0.03), W(i, RI, WT)]; fan(P, i ? q : q.slice().reverse(), conc, 0.86); } // 矮牆在岸邊的端面
  fan(P, [F.p(3, -0.65, ZB), F.p(-3, -0.65, ZB), F.p(-3, Y, ZB), F.p(3, Y, ZB)], conc, 0.8);
  // 牆面上往下流的水漬：從牆頂一路流到底，上面深、往下跟牆色融在一起
  for (let i = 0; i < 20; i++) {
    const d = 5 + i * 8.9 + 5 * rnd(i, 1), c = Math.floor(d / 10) * 10 + 5; if (c > 175 || [45, 85, 135].some((h) => Math.abs(d - h) < 5)) continue;
    const a = c * Math.PI / 180, R = RO * Math.cos(Math.PI / 36), G = turn(F, Math.cos(a) * R, Math.sin(a) * R, Math.PI / 2 - a), w = 0.03 + 0.09 * rnd(i, 2), x = Math.max(-0.34 + w, Math.min(0.34 - w, -(d - c) * Math.PI / 180 * R)), y1 = WT - 0.08, ym = -0.05 + 0.2 * rnd(i, 3), v = 0.62 + 0.14 * rnd(i, 4);
    fan(np, [G.p(x - w * 0.8, ym, 0.013), G.p(x + w * 0.9, ym, 0.013), G.p(x + w, y1, 0.013), G.p(x - w, y1, 0.013)], body, [v, v, v + 0.12, v + 0.12]); fan(np, [G.p(x - w * 0.5, -0.64, 0.013), G.p(x + w * 0.6, -0.64, 0.013), G.p(x + w * 0.9, ym, 0.013), G.p(x - w * 0.8, ym, 0.013)], body, [0.64, 0.64, v, v]);
  }
  // 排水孔：圓形的套管、黑洞、底下一道水漬
  for (const d of [45, 85, 135]) {
    const a = d * Math.PI / 180, R = RO * Math.cos(Math.PI / 36), G = turn(F, Math.cos(a) * R, Math.sin(a) * R, Math.PI / 2 - a), y = -0.1, S = 10, e = (i, r, z) => { const t = i * TAU / S; return G.p(Math.cos(t) * r, y + Math.sin(t) * r, z); };
    fan(P, [G.p(-0.1, -0.64, 0.013), G.p(0.09, -0.64, 0.013), G.p(0.07, y - 0.1, 0.013), G.p(-0.07, y - 0.1, 0.013)], body, [0.6, 0.6, 0.5, 0.5]);
    fan(Q, Array.from({ length: S }, (_, i) => e(i, 0.125, 0.026)), dark, 1);
    for (let i = 0; i < S; i++) { fan(P, [e(i, 0.125, 0.05), e(i, 0.18, 0.05), e(i + 1, 0.18, 0.05), e(i + 1, 0.125, 0.05)], conc, 0.95); fan(P, [e(i, 0.18, 0.05), e(i, 0.18, 0), e(i + 1, 0.18, 0), e(i + 1, 0.18, 0.05)], body, 0.9); }
  }

  // ---- 地面：混凝土，中間挖一個圓放鑲嵌
  const RM = 1.55, hit = (a) => { const c = Math.abs(Math.cos(a)), s = Math.sin(a); return s >= -1e-9 ? RI : Math.min(RI / (c - TAPER / 3.9 * s), ZB / s); };
  { const A = []; for (let i = 0; i <= 18; i++) A.push(i * Math.PI / 18); const c1 = Math.atan2(-ZB, 3), c2 = Math.atan2(-ZB / 2, RI - TAPER / 2); for (const a of [c2, c1, 1.31, Math.PI / 2, Math.PI - 1.31, Math.PI - c1, Math.PI - c2, Math.PI]) A.push(Math.PI + a);
    for (let i = 0; i < A.length - 1; i++) { const a = A[i], b = A[i + 1], k = 0.95 + 0.07 * (i % 2); fan(P, [pt(b, hit(b), Y), pt(a, hit(a), Y), pt(a, RM, Y), pt(b, RM, Y)], floor, [k * 0.86, k * 0.86, k, k]); }
    for (let i = 0; i < A.length - 1; i++) { const a = A[i], b = A[i + 1]; fan(P, [pt(b, RM, Y), pt(a, RM, Y), pt(a, RM - 0.1, Y), pt(b, RM - 0.1, Y)], cream, 0.95); }
    fan(P, A.slice(0, -1).reverse().map((a) => pt(a, RM - 0.1, Y)), moss, 1); }
  // 渦紋：六個大捲、每個捲邊上兩條小鬚，中間一朵六瓣的花（自己畫的紋樣）
  { const y = Y + 0.013, strip = (L, w) => { for (let i = 0; i < L.length - 1; i++) { const d = (j) => { const a = L[Math.max(0, j - 1)], b = L[Math.min(L.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = w(j / (L.length - 1)) / 2; return [-(b[1] - a[1]) / l * h, (b[0] - a[0]) / l * h]; }, p = L[i], q = L[i + 1], u = d(i), v = d(i + 1); fan(np, [F.p(p[0] + u[0], y, p[1] + u[1]), F.p(q[0] + v[0], y, q[1] + v[1]), F.p(q[0] - v[0], y, q[1] - v[1]), F.p(p[0] - u[0], y, p[1] - u[1])], cream, 1.02); } };
    for (let k = 0; k < 6; k++) {
      const b = k * TAU / 6, R = (x, z) => [Math.cos(b) * x - Math.sin(b) * z, Math.sin(b) * x + Math.cos(b) * z];
      strip(Array.from({ length: 15 }, (_, i) => { const t = i / 14, a = Math.PI * 1.1 + t * TAU * 1.45, r = 0.4 * Math.pow(1 - t, 0.8) + 0.05; return R(0.94 + Math.cos(a) * r, Math.sin(a) * r); }), (t) => 0.105 - 0.045 * t);
      strip([[0.3, 0.1], [0.42, 0.3], [0.62, 0.46], [0.86, 0.54], [1.1, 0.5]].map((p) => R(...p)), (t) => 0.075 - 0.055 * t); strip([[1.36, 0.12], [1.36, 0.32], [1.24, 0.5], [1.1, 0.56], [1.02, 0.66]].map((p) => R(...p)), (t) => 0.07 - 0.05 * t);
      fan(np, [R(0.08, 0), R(0.2, -0.075), R(0.36, 0), R(0.2, 0.075)].reverse().map((p) => F.p(p[0], y, p[1])), cream, 1.05);
    } }

  // ================================================================ 不鏽鋼扶手：一根粗管沿著牆頂繞一圈，短短的柱腳
  const RR = 3.45, RY = 0.88;
  { const L = ST.map((s) => { const p = at(s, RR); return [p[0], RY, p[1], 0.035]; }), e = (i, d) => [L[i][0], RY, ZB + d, 0.035]; L[0] = e(0, 0.12); L[M] = e(M, 0.12);
    pipe(GL, F, L, 6, steel); for (const i of [0, M]) { const G = turn(F, L[i][0], L[i][2], Math.PI); fan(GL, Array.from({ length: 6 }, (_, j) => G.p(Math.cos(j * TAU / 6) * 0.035, RY + Math.sin(j * TAU / 6) * 0.035, 0)), steel, 0.9); }
    for (let i = 0; i <= M; i += 1) if (i === 0 || i === M || (i >= 2 && (i - 2) % 3 === 0)) { const p = i === 0 || i === M ? [L[i][0], L[i][2] + 0.14] : at(ST[i], RR); rod(GL, F.p(p[0], WT - 0.02, p[1]), F.p(p[0], RY - 0.02, p[1]), 0.02, 0.02, steel, { seg: 5 }); cyl(n, F, p[0], p[1], 0.05, 0.05, WT - 0.02, WT + 0.02, steel, { seg: 6, m: 0, top: true }); } }

  // ================================================================ 五根柱子：混凝土圓墩、粉紅柱身、柱頂黃環
  const EY = 2.84, CR = 2.95;
  for (let k = 0; k < 5; k++) {
    const a = Math.PI / 2 + k * TAU / 5, x = Math.cos(a) * CR, z = Math.sin(a) * CR;
    cyl(P, F, x, z, 0.29, 0.28, Y, 0.72, conc, { seg: 12, m: 0, k0: 0.72, k1: 0.95 }); cyl(P, F, x, z, 0.28, 0.25, 0.72, 0.75, conc, { seg: 12, m: 0, top: true, k0: 1.02, k1: 1.05 });
    cyl(P, F, x, z, 0.15, 0.145, 0.75, EY - 0.32, PAL.pink, { seg: 12, m: 0, k0: 0.92, k1: 1 }); cyl(P, F, x, z, 0.18, 0.18, EY - 0.32, EY - 0.15, PAL.yellow, { seg: 12, m: 0, bottom: true, k0: 0.95, k1: 1 });
    site.post(x, z, 0.31);
  }

  // ================================================================ 屋頂：十六片墨綠鐵板、接縫一條凸條，上面三分之一疊著另一截
  const S = 16, ER = 3.9, RT = 0.6, TY = 5.35, sl = (TY - EY) / (ER - RT), up = (r) => EY + (ER - r) * sl, RS = 1.62, ang = (i) => i * TAU / S;
  for (let i = 0; i < S; i++) {
    const a = ang(i), b = ang(i + 1), k = 0.95 + 0.07 * Math.sin((a + b) / 2) + (i % 2 ? 0.03 : 0), q = (B, r0, y0, r1, y1, c, kk, f = plain) => f(B, [pt(b, r0, y0), pt(a, r0, y0), pt(a, r1, y1), pt(b, r1, y1)], c, kk);
    q(T, ER, EY, RS, up(RS), roof, k); q(T, RS + 0.04, up(RS + 0.04) + 0.03, RT, TY + 0.03, roof, k * 1.08); q(T, RS + 0.04, up(RS + 0.04), RS + 0.04, up(RS + 0.04) + 0.03, rib, 0.8);
    tube(T, pt(a, ER + 0.02, EY + 0.015), pt(a, RT, TY + 0.045), 0.045, 0.036, rib, { seg: 4, k: 1.15 });
    q(Q, ER - 0.01, EY - 0.09, ER - 0.01, EY, trim, 1, fan);                                                                                  // 簷口一圈紅褐色的邊
    fan(P, [pt(a, ER - 0.01, EY - 0.09), pt(b, ER - 0.01, EY - 0.09), pt(b, CR + 0.12, EY - 0.02), pt(a, CR + 0.12, EY - 0.02)], soffit, 0.68);                    // 簷下
    q(P, CR + 0.12, EY - 0.17, CR + 0.12, EY - 0.02, blue, 0.85, fan); fan(P, [pt(a, CR + 0.12, EY - 0.17), pt(b, CR + 0.12, EY - 0.17), pt(b, CR - 0.12, EY - 0.17), pt(a, CR - 0.12, EY - 0.17)], blue, 0.7); fan(P, [pt(a, CR - 0.12, EY - 0.17), pt(b, CR - 0.12, EY - 0.17), pt(b, CR - 0.12, EY + 0.02), pt(a, CR - 0.12, EY + 0.02)], blue, 0.8); // 淺藍的環形樑
    q(P, RT - 0.04, TY - 0.05, RT - 0.04, TY + 0.13, shade(C('#f0d9a0'), 1.35), 1, fan);                                                         // 頂上透氣的一圈
    q(T, 0.76, TY + 0.08, 0.34, TY + 0.24, roof, k * 1.05); q(T, 0.34, TY + 0.24, 0.06, TY + 0.42, roof, k * 1.12); q(T, 0.76, TY + 0.03, 0.76, TY + 0.08, rib, 1); fan(Q, [pt(a, 0.76, TY + 0.03), pt(b, 0.76, TY + 0.03), pt(0, 0, TY + 0.03)], rib, 0.8);
  }
  fan(P, Array.from({ length: S }, (_, i) => pt(ang(i), CR - 0.12, EY + 0.02)), blue, 0.72);                                                         // 平的天花
  cyl(n, F, 0, 0, 0.24, 0.2, EY - 0.05, EY + 0.02, shade(C('#fff4d8'), 1.5), { seg: 10, m: 0, bottom: true });
  for (let k = 0; k < 5; k++) { const a = Math.PI / 2 + k * TAU / 5; tube(np, pt(a, CR - 0.12, EY - 0.03), pt(a, 0.24, EY - 0.03), 0.035, 0.035, soffit, { seg: 4, k: 0.75 }); }
  lathe(Q, F, 0, 0, [[0.06, TY + 0.38], [0.1, TY + 0.4], [0.165, TY + 0.5], [0.175, TY + 0.57], [0.13, TY + 0.68], [0.03, TY + 0.73], [0.018, TY + 0.8], [0.005, TY + 1.37]], C('#33433e'), { seg: 10 });

  // ================================================================ 碰撞：矮牆裡面那一圈（兩頭轉出去到牆的外緣）、台面
  const seg = (p, q) => site.seg(p[0], p[1], q[0], q[1]); each((a, b) => seg(at(ST[a], RI), at(ST[b], RI)));
  for (const i of [0, M]) { seg(at(ST[i], RI), at(ST[i], RO)); seg(at(ST[i], RO), at(ST[i === 0 ? 2 : M - 2], RO)); }
  if (kit.world.addGround) { const y = (kit.baseY || 0) + Y; kit.world.addGround((x, z, py) => { const dx = x - F.ax, dz = z - F.az, u = dx * F.tx + dz * F.tz, v = dx * F.nx + dz * F.nz; return v > ZB && (v >= 0 ? Math.hypot(u, v) < RO : Math.abs(u) < RO - TAPER * v / ZB) && y <= py + 1.3 ? y : -1e9; }); }
  for (const [B, k0] of used) for (let k = k0; k < B.u.length; k++) B.u[k] *= 0.0008;
}
