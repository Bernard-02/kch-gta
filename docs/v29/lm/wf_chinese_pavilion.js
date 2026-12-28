// 河濱公園的中國亭：八根紅圓柱、兩層橘色筒瓦的攢尖頂，八條綠色屋脊、脊尾往上捲，兩層中間一圈彩繪和小人偶，簷下一排紅色垂花。
// 參考：/home/claude/refs/waterfront/wf_chinese_pavilion_2024.jpg。**照片裡是八角形**（正前方一根柱子、左右各三根、後面一根；屋簷的轉角也對得上），不是六角。
// 尺寸用那張街景的相機反算：柱子圍成直徑 5.5 公尺的圈、下簷口高 2.9、上簷口 4.75、脊頂 6.3、尖端 6.9。
// 原點 = 亭子中心的地面；+z 朝河（八角形的一個角正對 +z、−z）。
import { C, shade, fan, cyl, lathe } from '../lmkit.js';
import { turn } from './cat_column.js';
import { ribbon, tube, spike, blob, rng, PAL } from './hong_san_si.js';
import { slatBench } from './wf_busstop.js';

const TAU = Math.PI * 2, N = 8, lerp = (a, b, t) => a + (b - a) * t;
export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), T = site.K('tile'), Q = site.K('prop'), n = site.N('prop'), np = site.N('lwall'), used = [P, np].map((B) => [B, B.u.length]);
  const tile = shade(C('#c4622e'), 1.28), green = shade(C('#176b45'), 1.25), greenL = shade(C('#2b8a5c'), 1.2), red = shade(C('#cf3422'), 1.15), redD = shade(C('#a8291b'), 1.05), cream = shade(C('#e8dcc0'), 1.2), stone = shade(C('#aaa79d'), 1.25), floor = shade(C('#a88f7c'), 1.15);
  const ang = (i) => i * TAU / N, pt = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r], W = (p) => F.p(...p), CR = 2.72, FL = 0.12;
  const side = (i) => turn(F, Math.sin(ang(i + 0.5)) * CR * Math.cos(Math.PI / N), Math.cos(ang(i + 0.5)) * CR * Math.cos(Math.PI / N), ang(i + 0.5)); // 第 i 面的座標：原點在兩根柱子中間，+z 朝外
  // 八角的一圈：r 是角上的半徑
  const ring = (B, r0, y0, r1, y1, col, k = 1) => { for (let i = 0; i < N; i++) { const a = ang(i), b = ang(i + 1); fan(B, [pt(a, r0, y0), pt(b, r0, y0), pt(b, r1, y1), pt(a, r1, y1)].map(W), col, typeof k === 'function' ? k(i) : k); } };

  // ---- 台基：比步道高一點的八角石台，中間地磚
  ring(P, 3.12, -0.5, 3.12, FL, stone, 0.85); ring(P, 3.12, FL, 2.98, FL, stone, 1.05); ring(P, 2.98, FL, 1.5, FL, floor, (i) => (i % 2 ? 0.95 : 1.02)); ring(P, 1.5, FL, 1.32, FL, cream, 0.95); { const q = []; for (let i = 0; i < N; i++) q.push(W(pt(ang(i), 1.32, FL))); fan(P, q, floor, 1.05); }

  // ---- 柱子、額枋、簷下的垂花
  for (let i = 0; i < N; i++) {
    const [x, , z] = pt(ang(i), CR, 0); cyl(P, F, x, z, 0.2, 0.17, FL, FL + 0.14, stone, { seg: 6, m: 0, top: true, k0: 0.8, k1: 1 }); cyl(P, F, x, z, 0.13, 0.125, FL + 0.14, 2.98, red, { seg: 10, m: 0, k0: 0.92, k1: 1 }); site.post(x, z, 0.2);
    const G = side(i), h = CR * Math.sin(Math.PI / N) - 0.1; // 兩根柱子中間的橫樑：上面一道綠、下面一道紅，中間是彩繪的板
    G.box(P, -h, h, 2.44, 2.54, -0.06, 0.06, red, 'fbtd', 0, 0.9); G.box(P, -h, h, 2.78, 2.92, -0.07, 0.07, red, 'fbd', 0, 0.9); G.box(P, -h, h, 2.54, 2.78, -0.025, 0.025, greenL, 'fb', 0, 0.95);
    for (const s of [1, -1]) { const M = turn(G, 0, 0, s > 0 ? 0 : Math.PI); for (let j = 0; j < 3; j++) { const c = (j - 1) * h * 0.62, q = [[-0.2, 0], [0, -0.075], [0.2, 0], [0, 0.075]].map(([a, b]) => M.p(c + a, 2.66 + b, 0.036)); fan(n, q, j === 1 ? PAL.gold : cream, 1); } }
    for (const s of [-1, 1]) fan(site.N('awn'), [G.p(s * h, 2.44, 0), G.p(s * h, 2.12, 0), G.p(s * (h - 0.09), 2.26, 0), G.p(s * (h - 0.2), 2.32, 0), G.p(s * (h - 0.34), 2.44, 0)], redD, 1.1); // 雀替
    for (let j = 0; j < 3; j++) lathe(n, G, (j - 1) * h * 0.8, 0.42, [[0.02, 2.86], [0.088, 2.71], [0.002, 2.6]], red, { seg: 5 });
  }

  // ---- 屋頂：八片往下凹的坡，轉角翹起來。o：r0 簷口（角上的半徑）、y0、r1、y1、up 角翹多高
  const roof = (r0, y0, r1, y1, up, nt, ns) => {
    const at = (i, s, t) => { // s：0～1 沿著簷口、t：0 簷口 ～ 1 頂
      const e = Math.abs(2 * s - 1), c = Math.pow(e, 3), r = lerp(r0, r1, t) * (1 + 0.035 * c * (1 - t)), a = pt(ang(i), r, 0), b = pt(ang(i + 1), r, 0), y = y0 + (y1 - y0) * (t - 0.34 * t * (1 - t)) + up * c * (1 - t) * (1 - t); return [lerp(a[0], b[0], s), y, lerp(a[2], b[2], s)]; };
    const sl = Math.hypot(r0 - r1, y1 - y0), wid = (t) => 2 * lerp(r0, r1, t) * Math.sin(Math.PI / N);
    for (let i = 0; i < N; i++) for (let j = 0; j < ns; j++) {
      const s0 = j / ns, s1 = (j + 1) / ns, k = 0.96 + 0.05 * Math.cos(ang(i + 0.5));
      for (let m = 0; m < nt; m++) { const t0 = m / nt, t1 = (m + 1) / nt; fan(T, [at(i, s0, t0), at(i, s1, t0), at(i, s1, t1), at(i, s0, t1)].map(W), tile, k, [[s0, t0], [s1, t0], [s1, t1], [s0, t1]].map(([s, t]) => [(s - 0.5) * wid(t) / 1.5, t * sl / 1.5])); }
      const A = at(i, s0, 0), B = at(i, s1, 0), d = (p, dy, q = 1) => W([p[0] * q, p[1] + dy, p[2] * q]);
      fan(Q, [d(A, -0.07), d(B, -0.07), d(B, 0.012), d(A, 0.012)], green, 1); fan(P, [d(A, -0.2, 0.985), d(B, -0.2, 0.985), d(B, -0.07, 0.985), d(A, -0.07, 0.985)], red, 1); // 綠色瓦邊、紅封簷板
      fan(P, [d(B, -0.2, 0.985), d(A, -0.2, 0.985), W([A[0] * 0.8, y0 - 0.03, A[2] * 0.8]), W([B[0] * 0.8, y0 - 0.03, B[2] * 0.8])], redD, 0.7);
    }
    for (let i = 0; i < N; i++) { const L = wid(0), c = Math.round(L / 0.29), G = turn(F, 0, 0, ang(i + 0.5)); for (let j = 0; j < c; j++) { const s = (j + 0.5) / c, p = at(i, s, 0), u = (s - 0.5) * L, v = r0 * Math.cos(Math.PI / N) * (1 + 0.035 * Math.pow(Math.abs(2 * s - 1), 3)); fan(n, [0, 1, 2, 3, 4].map((e) => G.p(u + Math.cos(e * TAU / 5 + 0.3) * 0.068, p[1] - 0.025 + Math.sin(e * TAU / 5 + 0.3) * 0.068, v + 0.02)), greenL, 1.05); } } // 瓦當
    // 脊：順著轉角下來，快到簷口時往上捲成一個鉤；底下再一條細的到簷角、也翹起來
    for (let i = 0; i < N; i++) {
      const c = (t, dy = 0) => { const p = at(i, 0, t); return [p[0], p[1] + dy, p[2]]; }, a = ang(i), out = (p, dr, dy) => [p[0] + Math.sin(a) * dr, p[1] + dy, p[2] + Math.cos(a) * dr], b = c(0.3), e = c(0.02), w = r0 > 3 ? 1 : 0.9;
      ribbon(Q, F, [c(1, -0.03), c(0.75, -0.03), c(0.5, -0.03), b].map((p) => [p[0], p[1] - 0.01, p[2]]), 0.15, 0.17, green, { top: greenL, open: true });
      tube(Q, F, [out(b, -0.1, 0.07), out(b, 0.12, 0.05), out(b, 0.3 * w, 0.14), out(b, 0.36 * w, 0.32), out(b, 0.25 * w, 0.5)], (t, j) => [0.085, 0.08, 0.065, 0.045, 0][j], green, 4, 1.05, false);
      tube(Q, F, [c(0.3, 0.02), out(e, 0.02, 0.03), out(e, 0.2, 0.2), out(e, 0.1, 0.42)], (t, j) => [0.055, 0.062, 0.045, 0][j], green, 4, 1, false);
      for (const [q, h] of [[out(b, 0.06, 0.14), 0.26], [out(e, 0.02, 0.07), 0.2]]) { spike(n, F, ...q, Math.sin(a) * 0.05, h, Math.cos(a) * 0.05, 0.045, cream); if (h > 0.22) spike(n, F, ...q, -Math.sin(a) * 0.12, h * 0.75, -Math.cos(a) * 0.12, 0.04, C('#7fa7b5')); } // 捲草
    }
  };
  roof(3.42, 3.0, 1.86, 4.3, 0.17, 3, 4);
  roof(2.2, 4.8, 0.22, 6.22, 0.13, 2, 4);

  // ---- 兩層中間：彩繪的矮牆、八個角的小柱、一排小人偶
  ring(P, 1.7, 4.15, 1.7, 4.86, cream, 0.95); ring(Q, 1.78, 4.27, 1.78, 4.37, green, 1); ring(Q, 1.78, 4.37, 1.68, 4.37, green, 1); ring(P, 1.76, 4.72, 1.76, 4.86, red, 1);
  const R = rng(77), CL = ['#2a63c4', '#d8322a', '#25a06a', '#e58ba0', '#e9b72f', '#f0ead8'].map(C);
  for (let i = 0; i < N; i++) {
    const [x, , z] = pt(ang(i), 1.74, 0), G = turn(F, 0, 0, ang(i + 0.5)), v = 1.7 * Math.cos(Math.PI / N), L = 1.7 * Math.sin(Math.PI / N); cyl(np, F, x, z, 0.085, 0.085, 4.3, 4.8, shade(C('#8fae9b'), 1.2), { seg: 6, m: 0 });
    fan(n, [G.p(-L + 0.1, 4.4, v + 0.014), G.p(L - 0.1, 4.4, v + 0.014), G.p(L - 0.1, 4.7, v + 0.014), G.p(-L + 0.1, 4.7, v + 0.014)], C('#86b8b4'), 1.1);
    for (let j = 0; j < 3; j++) { const x0 = (j - 1) * 0.34 + (R() - 0.5) * 0.08, h = 0.34 + 0.05 * R(), y = 4.37; tube(n, G, [[x0, y, v + 0.09], [x0, y + h * 0.7, v + 0.09]], (t) => h * (t ? 0.13 : 0.27), CL[(i * 2 + j) % 6], 4, 1, false); blob(n, G, x0, y + h * 0.82, v + 0.09, h * 0.15, C('#e6bd96')); } // 小人偶
  }

  // ---- 寶頂：綠色的座、葫蘆、尖
  lathe(Q, F, 0, 0, [[0.36, 6.08], [0.27, 6.24], [0.2, 6.32], [0.2, 6.4], [0.26, 6.42], [0.26, 6.48], [0.11, 6.5]], green, { seg: 6 }); lathe(n, F, 0, 0, [[0.1, 6.48], [0.17, 6.57], [0.14, 6.66], [0.07, 6.7], [0.1, 6.76], [0.06, 6.82], [0.004, 6.95]], greenL, { seg: 6 }); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; spike(n, F, Math.sin(a) * 0.12, 6.46, Math.cos(a) * 0.12, Math.sin(a) * 0.16, 0.22, Math.cos(a) * 0.16, 0.04, cream); }

  // ---- 亭子裡抬頭看：八條紅樑往中間收、綠色的天花、中間一朵木雕花
  { const q = []; for (let i = N; i > 0; i--) q.push(W(pt(ang(i), 2.76, 2.95))); fan(P, q, greenL, 0.8); for (let i = 0; i < N; i++) { const G = turn(F, 0, 0, ang(i)); G.box(P, -0.055, 0.055, 2.84, 2.945, 0.42, CR - 0.1, red, 'lrd', 0, 0.95); } cyl(P, F, 0, 0, 0.46, 0.5, 2.8, 2.945, redD, { seg: 8, m: 0, bottom: true }); cyl(np, F, 0, 0, 0.12, 0.3, 2.7, 2.8, PAL.gold, { seg: 8, m: 0, bottom: true }); }

  // ---- 兩張黑色鐵椅（照片裡：左前和右後），其他六面都走得進去
  for (const i of [2, 5]) { const G = turn(side(i), 0, -0.42, Math.PI); slatBench(n, G, 1.7, FL); site.solid(-0.85, 0.85, -0.35, 0.32, undefined, undefined, G); }

  if (kit.world.addGround) { const y = (kit.baseY || 0) + FL, ap = 3.12 * Math.cos(Math.PI / N); kit.world.addGround((x, z, py) => { const dx = x - F.ax, dz = z - F.az, u = dx * F.tx + dz * F.tz, v = dx * F.nx + dz * F.nz, r = Math.hypot(u, v); if (r > 3.12) return -1e9; const m = ((Math.atan2(u, v) % (TAU / N)) + TAU / N) % (TAU / N) - Math.PI / N; return r * Math.cos(m) <= ap && y <= py + 1.3 ? y : -1e9; }); }
  for (const [B, k0] of used) for (let k = k0; k < B.u.length; k++) B.u[k] *= 0.0008;
}
