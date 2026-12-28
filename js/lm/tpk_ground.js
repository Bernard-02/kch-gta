// 大伯公廟（壽山亭）A 部分：九龍壁、紅磚花台、兩層平台、石欄杆、階梯、地面、盆栽，還有「走得上去的高度」和平台的碰撞。
// 平面和高度都在 tpk_plan.js；座標一律用 T（x 往右、y 向上、z 往前）。參考：/home/claude/refs/landmarks/tpk_*.jpg、NOTES_tpk.md
// 壁畫是自己畫的長圖（canvas），龍的身體、頭、爪、火珠是真的凸出來的立體；九條龍的順序和顏色照實物，姿勢和雲浪的畫法是自己設計的。
import { C, shade, fan, cyl, Frame } from '../lmkit.js';
import { tube, blob, rng } from './hong_san_si.js';
import { T, Y, BED, WALL } from './tpk_plan.js';

const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const TOP = 2.42;                       // 壁畫上緣（再上去是暗紅線腳）
const SPAN = 66.4;                      // 壁畫的長度座標 m：0 = 東北端、66.4 = 西南端（站在外面看是由左到右）
const BAYS = 35, CUT = [0, 14, 28, 35]; // 外圈欄杆 35 格；壁畫切成三條圖，切口對齊欄杆柱
const STONE = C('#8f98a2'), CARVE = { r: 0.5, g: 0.545, b: 0.605 }, STONE_D = C('#8f9296'), GRANITE = C('#a2a3a6'), RED = C('#a3262a'), REDP = C('#a8322c'), NOSE = C('#b5604f');

// ================================================================ 平面的工具
// 折線變成平滑的曲線，再照長度切成 n 段。長的直線維持直的，轉彎的地方變圓
function smooth(pts, n) {
  const m = pts.length, D = [], len = [];
  for (let i = 0; i < m - 1; i++) { const d = [pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]]; len.push(Math.hypot(d[0], d[1])); D.push(d); }
  const tan = pts.map((_, i) => { const a = D[Math.max(0, i - 1)], b = D[Math.min(m - 2, i)], x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; });
  const fine = [], S = [0];
  for (let i = 0; i < m - 1; i++) for (let k = i ? 1 : 0; k <= 24; k++) {
    const t = k / 24, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = -2 * t3 + 3 * t2, d = t3 - t2, L = len[i];
    fine.push([0, 1].map((q) => a * pts[i][q] + b * L * tan[i][q] + c * pts[i + 1][q] + d * L * tan[i + 1][q]));
  }
  for (let i = 1; i < fine.length; i++) S.push(S[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const at = (s) => { let i = 1; while (i < S.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1]); return [lerp(fine[i - 1][0], fine[i][0], t), lerp(fine[i - 1][1], fine[i][1], t)]; };
  const L = S[S.length - 1]; return Array.from({ length: n + 1 }, (_, i) => at(L * i / n));
}
// 一條折線每個頂點的外法線（折線由東北往西南走，外面在左手邊的反方向 = (-tz, tx)）
const normals = (p) => p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z); return [-z / l, x / l]; });
const W = smooth(WALL.slice().reverse(), BAYS), WN = normals(W), BD = smooth(BED.slice().reverse(), 36), BN = normals(BD);
const off = (p, n, d) => [p[0] + n[0] * d, p[1] + n[1] * d];
// 壁畫的座標：m 沿牆、y 高度、w 凸出牆面多少。用法跟 Frame 一樣（WF.p(m, y, w)），所以 tube、blob、fan 都可以直接畫在弧牆上
const WF = { p(m, y, w) { const f = clamp(m / SPAN * BAYS, -0.2, BAYS + 0.2), i = clamp(Math.floor(f), 0, BAYS - 1), t = f - i, a = W[i], b = W[i + 1], n = [lerp(WN[i][0], WN[i + 1][0], t), lerp(WN[i][1], WN[i + 1][1], t)]; return T.p(lerp(a[0], b[0], t) + n[0] * w, y, lerp(a[1], b[1], t) + n[1] * w); } };
// 兩點（T 的 [x, z]）之間的牆面座標：x 沿牆、z 往外（外面 = 從 a 走到 b 的右手邊反方向，跟上面一致）
const edge = (a, b) => { const p = T.p(a[0], 0, a[1]), q = T.p(b[0], 0, b[1]), dx = q[0] - p[0], dz = q[2] - p[2], w = Math.hypot(dx, dz) || 1; return { w, G: new Frame(p[0], p[2], dx / w, dz / w, -dz / w, dx / w) }; };
// 凸多邊形 P 被另一個凸多邊形 K 切（[x, z]；K 從上面看要「在左手邊是裡面」）
const clip = (P, K) => {
  for (let i = 0; i < K.length && P.length; i++) {
    const a = K[i], b = K[(i + 1) % K.length], s = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), R = [];
    for (let j = 0; j < P.length; j++) { const p = P[j], q = P[(j + 1) % P.length], u = s(p), v = s(q); if (u >= 0) R.push(p); if (u * v < 0) { const t = u / (u - v); R.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); } }
    P = R;
  }
  return P;
};
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

// ================================================================ 網格的工具
// 頂點 + 三角形 → 平滑法線
function mesh(B, V, I, col) {
  const N = V.map(() => [0, 0, 0]);
  for (let i = 0; i < I.length; i += 3) { const a = V[I[i]], b = V[I[i + 1]], c = V[I[i + 2]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (let k = 0; k < 3; k++) for (let q = 0; q < 3; q++) N[I[i + k]][q] += n[q]; }
  const s = B.p.length / 3;
  V.forEach((p, i) => { const n = N[i], l = Math.hypot(...n) || 1, uv = V.uv ? V.uv[i] : [0, 0]; B.p.push(...p); B.n.push(n[0] / l, n[1] / l, n[2] / l); B.c.push(col.r, col.g, col.b); B.u.push(...uv); });
  for (const i of I) B.i.push(s + i);
}
// 鼓起來的一塊（半個橢圓球貼在牆上）：中心 (u, v)、半徑 ru × rv、最高點 w0 + d。uv(u, v)：貼圖座標（要把壁畫貼在鼓起來的面上時才給）
function dome(B, F, u, v, w0, ru, rv, d, col, o = {}) {
  const seg = o.seg || 8, R = o.rings === 1 ? [1] : [1, 0.62], c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0), V = [], I = [], UV = [];
  const add = (a, b, h) => { const x = u + a * c - b * s, y = v + a * s + b * c; V.push(F.p(x, y, w0 + h)); if (o.uv) UV.push(o.uv(x, y)); };
  add(0, 0, d);
  for (const r of R) for (let i = 0; i < seg; i++) { const a = TAU * (i + 0.5) / seg; add(Math.cos(a) * ru * r, Math.sin(a) * rv * r, d * Math.sqrt(1 - r * r)); }
  const last = 1 + (R.length - 1) * seg;
  for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; I.push(0, last + i, last + j); if (R.length > 1) I.push(1 + i, 1 + j, last + j, 1 + i, last + j, last + i); }
  if (o.uv) V.uv = UV; mesh(B, V, I, col);
}
// 貼在牆上的一道尖角（鬃毛、鰭、角、鬚、火焰）：沿著 pts [[u, v, w], …]，hw 半寬、h 中間那條稜高出多少；兩者都是 (t) => 數字，最後收成尖的
function fin(B, F, pts, hw, h, col, k = 1) {
  const n = pts.length - 1, S = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, t = i / n, q = i === n ? 0 : hw(t), w = p[2] || 0;
    return [F.p(p[0] - y / l * q, p[1] + x / l * q, w), F.p(p[0], p[1], w + (i === n ? 0.004 : h(t))), F.p(p[0] + y / l * q, p[1] - x / l * q, w)];
  });
  for (let i = 0; i < n; i++) { const a = S[i], b = S[i + 1]; if (i === n - 1) { fan(B, [a[0], a[1], b[1]], col, k * 1.04); fan(B, [a[1], a[2], b[1]], col, k * 0.84); } else { fan(B, [a[0], a[1], b[1], b[0]], col, k * 1.04); fan(B, [a[1], a[2], b[2], b[1]], col, k * 0.84); } }
}
const spine = (P, n) => { const out = [], m = P.length - 1; for (let i = 0; i <= n; i++) { const f = Math.min(m - 1e-6, i / n * m), k = Math.floor(f), t = f - k, a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(m, k + 2)]; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } return out; };
// 左右相反的東西（頭朝左的龍）：先畫在暫存的容器裡，再把面翻過來
function flip(B, on, f) {
  if (!on) return f(B);
  const t = { p: [], n: [], c: [], u: [], i: [] }, s = B.p.length / 3; f(t);
  for (const k of ['p', 'c', 'u']) for (const v of t[k]) B[k].push(v); for (const v of t.n) B.n.push(-v); for (let i = 0; i < t.i.length; i += 3) B.i.push(s + t.i[i], s + t.i[i + 2], s + t.i[i + 1]);
}

// ================================================================ 九條龍的設計圖（m, y）。body：看得到的幾段身體（由左到右）；r 半徑；tail：哪一端是尾巴
const DRAGONS = [
  { c: '#7d86cc', back: '#5a63b4', belly: '#cfd4f2', fin: '#7fc4e4', mane: '#4aa3d8', head: '#8d7fc8', h: [1.62, 1.86, -1, 0.42], body: [[[1.9, 1.86], [2.35, 2.12], [2.8, 1.8], [3.05, 1.36]], [[3.25, 1.4], [3.6, 1.92], [4.15, 2.0], [4.55, 1.56], [5.05, 1.5], [5.7, 1.95]]], pearl: [0.72, 1.86], claw: [[2.85, 1.66, 1, 0.75], [4.8, 1.53, 1, 1.15]], tail: 1 },
  { c: '#dc9aa2', back: '#c67f8c', belly: '#f6d9d4', fin: '#4fae4c', mane: '#3f9e46', head: '#cf5a58', h: [13.1, 1.98, -1, 0.44], body: [[[8.05, 1.95], [8.5, 1.72], [9.05, 1.95], [9.6, 1.62], [10.15, 1.78]], [[10.35, 1.38], [10.62, 1.94], [11.2, 2.08], [11.66, 1.72], [11.76, 1.34]], [[12.05, 1.36], [12.65, 1.32], [13.25, 1.46], [13.42, 1.9]]], pearl: [12.15, 1.98], claw: [[9.6, 1.64, 1, 1.1], [12.62, 1.34, -1, 1.0]], tail: -1 },
  { c: '#d9602c', back: '#c64a22', belly: '#f3c768', fin: '#e8a02c', mane: '#f0b23a', head: '#d8512a', h: [16.15, 1.92, -1, 0.45], body: [[[16.4, 1.86], [16.72, 1.5], [17.2, 1.36], [17.62, 1.6]], [[17.75, 1.38], [18.02, 1.96], [18.6, 2.08], [19.05, 1.7], [19.12, 1.34]], [[19.4, 1.4], [19.8, 1.9], [20.35, 1.86], [20.8, 1.48], [21.3, 1.6], [21.75, 2.12]]], flame: [15.35, 1.98], claw: [[17.0, 1.42, 1, 1.05], [20.9, 1.5, 1, 1.15]], tail: 1 },
  { c: '#3f9148', back: '#2f7d3c', belly: '#eaa63c', fin: '#d9702c', mane: '#4aa65a', head: '#c9502e', h: [26.55, 1.92, 1, 0.45], body: [[[23.45, 2.14], [23.72, 1.66], [24.2, 1.4], [24.55, 1.5]], [[24.6, 1.36], [24.86, 1.95], [25.4, 2.06], [25.8, 1.68], [25.84, 1.34]], [[25.95, 1.42], [26.2, 1.4], [26.42, 1.8]]], flame: [27.35, 2.02], claw: [[24.1, 1.44, 1, 1.05], [26.2, 1.42, 1, 0.05]], tail: -1 },
  { gold: 1, c: '#e8b93a', back: '#dda22c', belly: '#fbe69a', fin: '#ffd75a', mane: '#ffd24a', body: [[[28.95, 2.12], [29.05, 1.7], [29.4, 1.42], [29.75, 1.5]], [[29.78, 1.38], [29.98, 1.98], [30.42, 2.12], [30.82, 1.74], [30.86, 1.36]], [[31.0, 1.34], [31.12, 1.84], [31.4, 2.0], [31.66, 1.86]], [[32.74, 1.86], [33.0, 2.02], [33.3, 1.82], [33.42, 1.34]], [[33.56, 1.36], [33.62, 1.76], [34.0, 2.12], [34.42, 1.98], [34.62, 1.38]], [[34.68, 1.5], [35.0, 1.42], [35.32, 1.7], [35.42, 2.12]]] },
  { c: '#3f9d50', back: '#2f8a44', belly: '#cfe6a2', fin: '#e6c23c', mane: '#f1cd45', head: '#3a8f4a', h: [36.95, 1.9, -1, 0.45], body: [[[37.2, 1.84], [37.5, 1.46], [38.0, 1.36], [38.4, 1.6]], [[38.5, 1.38], [38.78, 1.96], [39.35, 2.08], [39.8, 1.7], [39.88, 1.34]], [[40.1, 1.36], [40.4, 1.92], [40.95, 2.02], [41.35, 1.6], [41.85, 1.36], [42.4, 1.55], [42.75, 2.12]]], pearl: [36.05, 1.92], claw: [[37.8, 1.4, 1, 1.05], [41.8, 1.38, 1, 1.2]], tail: 1 },
  { c: '#6a4a3a', back: '#4d342b', belly: '#dcb58c', fin: '#d2622c', mane: '#ee8a2e', head: '#dd6a2c', h: [47.5, 1.9, 1, 0.45], body: [[[44.78, 1.36], [44.98, 1.92], [45.38, 2.02], [45.68, 1.7], [45.74, 1.36]], [[45.85, 1.36], [46.1, 1.92], [46.6, 2.04], [47.05, 1.7], [47.3, 1.72]], [[48.35, 1.36], [48.6, 1.9], [49.05, 1.96], [49.4, 1.54], [49.9, 1.44], [50.3, 2.06]]], flame: [48.35, 2.02], claw: [[47.15, 1.72, 1, -0.6], [49.75, 1.46, 1, 1.1]], tail: 1 },
  { c: '#e6cfc9', back: '#d3a9a8', belly: '#faf1ea', fin: '#d06a5e', mane: '#c9473c', head: '#c23f36', h: [52.05, 1.9, -1, 0.44], body: [[[52.3, 1.84], [52.6, 1.46], [53.1, 1.36], [53.5, 1.6]], [[53.55, 1.38], [53.82, 1.94], [54.4, 2.06], [54.85, 1.68], [54.92, 1.34]], [[55.15, 1.36], [55.45, 1.9], [56.0, 1.98], [56.45, 1.56], [56.95, 1.4], [57.5, 1.62], [57.9, 2.12]]], pearl: [51.2, 1.94], claw: [[52.9, 1.4, 1, 1.05], [56.9, 1.42, 1, 1.15]], tail: 1 },
  { c: '#2f66b6', back: '#234f97', belly: '#a9c8ea', fin: '#3fa06a', mane: '#3fa651', head: '#dd9a34', h: [62.35, 1.94, -1, 0.47], body: [[[59.8, 2.14], [60.02, 1.7], [60.42, 1.5], [60.9, 1.72], [61.02, 1.34]], [[62.62, 1.86], [62.86, 1.46], [63.35, 1.34], [63.75, 1.5]], [[63.8, 1.36], [64.02, 1.96], [64.5, 2.06], [64.86, 1.7], [64.9, 1.34]]], pearl: [61.45, 1.96], claw: [[62.8, 1.56, -1, -0.25], [63.3, 1.36, 1, 1.1]], tail: -1 },
];
const HILLS = [[14.45, 0.86, 1.02], [22.55, 0.85, 1.0], [28.15, 0.8, 1.08], [43.75, 0.9, 1.0], [58.85, 0.95, 0.98]]; // 同心弧的浪丘 [m, 半寬, 高]
// 雲：身體鑽進去的地方各一團（m, y, 大小），另外撒一些在空的地方
const PUFFS = [];
{ const r = rng(911); DRAGONS.forEach((d) => d.body.forEach((b, i) => { for (const [e, s] of [[b[0], 0], [b[b.length - 1], 1]]) { const tail = d.tail && ((d.tail < 0 && !i && !s) || (d.tail > 0 && i === d.body.length - 1 && s)), neck = d.h && Math.hypot(e[0] - d.h[0], e[1] - d.h[1]) < 0.55; if (!tail && !neck && !(d.gold && e[1] > 1.75)) PUFFS.push([e[0] + (s ? 0.05 : -0.05), Math.min(e[1], 1.5) - 0.12, 0.26 + r() * 0.08, 1]); } }));
  for (const [m, y, q] of [[0.3, 1.45, 0.3], [2.0, 1.3, 0.3], [3.1, 2.15, 0.24], [5.0, 2.2, 0.26], [7.95, 1.4, 0.3], [9.0, 2.25, 0.24], [10.1, 2.2, 0.22], [11.95, 2.25, 0.24], [13.9, 2.2, 0.26], [15.2, 1.42, 0.28], [17.1, 2.2, 0.24], [19.5, 2.24, 0.24], [21.0, 2.15, 0.22], [23.95, 2.24, 0.22], [26.0, 2.26, 0.2], [27.2, 1.4, 0.26], [29.5, 2.2, 0.22], [31.35, 1.32, 0.24], [32.85, 1.32, 0.24], [35.1, 2.24, 0.22], [36.0, 1.4, 0.28], [38.3, 2.2, 0.26], [40.1, 2.24, 0.24], [41.9, 2.2, 0.24], [44.7, 1.3, 0.26], [45.7, 2.2, 0.26], [48.0, 1.42, 0.28], [50.0, 2.25, 0.2], [51.1, 1.42, 0.3], [53.3, 2.2, 0.26], [55.1, 2.22, 0.24], [57.2, 2.1, 0.26], [59.7, 1.4, 0.28], [60.8, 2.2, 0.26], [61.3, 1.4, 0.26], [63.5, 2.2, 0.24]]) PUFFS.push([m, y, q, 0]); }
// 每一段牆的底色和雲的顏色
const ZONES = [[0, '#3f9150', '#7cc07a', ['#ffffff', '#7fbd90', '#eef7ea', '#4c9c6a', '#cfe9cc']], [6.6, '#468a72', '#7fb29a', ['#fbfdfb', '#83b0a8', '#e4efec', '#5c8f9e', '#c6dadb']], [8.6, '#4c6a8e', '#7f99b4', ['#fafbfd', '#84a0bc', '#e2e9f0', '#547396', '#bccbda']], [13.6, '#1f58a8', '#5b93d2', ['#ffffff', '#6d9ccf', '#e9f1f8', '#326fb8', '#bcd3ea']], [30, '#174ea0', '#4a8ad0', ['#ffffff', '#6a9dd4', '#eaf2fa', '#2c6bb8', '#b8d2ec']], [43, '#2a66ae', '#6a9acb', ['#ffffff', '#7aa2ca', '#e9f0f6', '#4275ac', '#c3d5e6']], [45.6, '#607f94', '#97adb6', ['#fdfcf8', '#9aa7ac', '#e8e8e2', '#6d828e', '#ccd2d1']], [51.5, '#54799f', '#8ba7c1', ['#fdfdfc', '#879fb8', '#e6ebef', '#587698', '#c4d1de']], [58.4, '#4a7f52', '#79a37a', ['#fbfbf6', '#96aa94', '#e6eae0', '#5f8260', '#c6d1bf']], [66.4, '#467a50', '#79a37a', ['#fbfbf6', '#9aab96', '#e6eae0', '#5f8260', '#c6d1bf']]];
const zone = (m) => { let i = 0; while (i < ZONES.length - 2 && ZONES[i + 1][0] <= m) i++; return ZONES[i]; };

// 一團雲的圓瓣 [m, y, 半徑]：畫圖和凸出來的立體共用同一份
const lobes = (x, y, s, seed) => { const q = rng(seed * 97 + 13), n = 4 + Math.floor(q() * 2), L = []; for (let i = 0; i < n; i++) { const a = Math.PI * (0.05 + 0.9 * i / (n - 1)), k = 0.42 + 0.16 * Math.sin(Math.PI * i / (n - 1)) + q() * 0.06; L.push([x + Math.cos(a) * s * 0.78, y + Math.sin(a) * s * 0.5 - s * 0.05, s * k]); } L.push([x, y - s * 0.1, s * 0.5]); return L; };
// 大捲浪的一道一道（最西南端）：k = 第幾道
const curl = (k) => { const Rr = 1.3 - k * 0.155; return Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.985 - 0.46 * i / 8); return [66.42 + Math.cos(a) * Rr * 0.98, 1.1 + Math.sin(a) * Rr]; }); };
const curlEye = Array.from({ length: 19 }, (_, i) => { const a = -0.55 + i * 0.52, r = 0.3 * (1 - i / 21); return [65.4 + Math.cos(a) * r, 2.04 + Math.sin(a) * r]; });

// ---------------------------------------------------------------- 壁畫（整條的座標是公尺：m 往右、y 往上）
function paintMural(g, m0, m1) {
  const r = rng(4242), near = (m, d) => m > m0 - d && m < m1 + d;
  g.lineCap = g.lineJoin = 'round';
  // 底色：一段一段漸層，上淺下深
  const base = (k) => { const q = g.createLinearGradient(0, 0, SPAN, 0); for (const z of ZONES) q.addColorStop(clamp(z[0] / SPAN, 0, 1), z[k]); return q; };
  g.fillStyle = base(1); g.fillRect(m0 - 1, 1, m1 - m0 + 2, 1.6);
  { g.save(); for (let i = 0; i < 9; i++) { g.globalAlpha = 0.13; g.fillStyle = base(2); g.beginPath(); g.moveTo(m0 - 1, 3); for (let m = m0 - 1; m <= m1 + 1; m += 0.25) g.lineTo(m, 1.55 + i * 0.09 + Math.sin(m * 1.7 + i) * 0.07 + Math.sin(m * 0.6 + i * 2) * 0.06); g.lineTo(m1 + 1, 3); g.fill(); } g.restore(); }
  const ring = (x, y, rad, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill(); };
  // 一團雲：好幾個圓瓣疊起來，一圈一圈往內縮、深淺相間，瓣心捲一個圈
  const cloud = (x, y, s, pal, seed, tail = 1) => {
    const L = lobes(x, y, s, seed), n = L.length - 1;
    g.fillStyle = 'rgba(18,34,60,0.28)'; g.beginPath(); for (const l of L) { g.moveTo(l[0] + l[2] + 0.03, l[1] - 0.05); g.arc(l[0] + 0.02, l[1] - 0.045, l[2] * 1.06, 0, TAU); } g.fill();
    if (tail) for (const d of [-1, 1]) { g.strokeStyle = pal[0]; g.lineWidth = 0.05; g.beginPath(); g.moveTo(x + d * s * 0.5, y - s * 0.3); g.quadraticCurveTo(x + d * s * 1.3, y - s * 0.5, x + d * s * 1.75, y - s * 0.12); g.stroke(); g.strokeStyle = pal[3]; g.lineWidth = 0.016; g.stroke(); }
    pal.forEach((c, k) => { g.fillStyle = c; g.beginPath(); for (const l of L) { const rr = l[2] - k * 0.034; if (rr > 0.012) { g.moveTo(l[0] + rr, l[1]); g.arc(l[0], l[1], rr, 0, TAU); } } g.fill(); });
    g.strokeStyle = pal[3]; g.lineWidth = 0.017; for (const l of L.slice(0, n)) { g.beginPath(); for (let a = 0; a <= 9; a += 0.5) { const rr = l[2] * 0.42 * (1 - a / 11); g.lineTo(l[0] + Math.cos(a + l[0] * 5) * rr, l[1] + Math.sin(a + l[0] * 5) * rr); } g.stroke(); }
  };
  // 捲浪：底下一排同心弧
  const scallop = (x, y, R, dark, mid, white) => { const c = [white, dark, white, mid, white, dark]; c.forEach((k, i) => { const rr = R * (1 - i * 0.165); g.fillStyle = k; g.beginPath(); g.ellipse(x, y, rr, rr * 1.06, 0, 0, TAU); g.fill(); }); };
  // 遠的雲和小火舌
  for (let i = 0; i < 60; i++) { const m = i / 60 * SPAN + r() * 0.8, y = 1.45 + r() * 0.85, l = 0.6 + r() * 0.7, z = zone(m)[3], e = r() > 0.5 ? 1 : -1; if (near(m, 2)) for (let k = 0; k < 4; k++) { g.strokeStyle = z[k & 1 ? 4 : 1]; g.lineWidth = 0.022; g.beginPath(); g.moveTo(m, y + k * 0.045); g.bezierCurveTo(m + l * 0.3, y + 0.2 * e + k * 0.045, m + l * 0.6, y - 0.22 * e + k * 0.045, m + l, y + k * 0.03); g.stroke(); } }
  for (let i = 0; i < 128; i++) { const m = i / 128 * SPAN + r() * 0.4, y = [1.62, 2.24, 1.92][i % 3] + (r() - 0.5) * 0.22, s = 0.17 + r() * 0.13, z = zone(m)[3]; if (near(m, 1)) cloud(m, y, s, [z[4], z[3], z[2], z[1], z[4]], i + 300, i % 2); }
  const tongue = (x, y, s, c1, c2, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); for (const [k, c] of [[1, c1], [0.55, c2]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-s * 0.5 * k, 0); g.bezierCurveTo(-s * 0.7 * k, s * 0.7 * k, s * 0.35 * k, s * 0.5 * k, -s * 0.05 * k, s * 1.5 * k); g.bezierCurveTo(s * 0.75 * k, s * 0.9 * k, s * 0.75 * k, s * 0.2 * k, s * 0.35 * k, 0); g.closePath(); g.fill(); } g.restore(); };
  for (let i = 0; i < 46; i++) { const m = (i + 0.5) / 46 * SPAN + (r() - 0.5), y = 1.5 + r() * 0.6, s = 0.1 + r() * 0.06, a = (r() - 0.5) * 1.6; if (near(m, 1)) tongue(m, y, s, '#c5302a', '#ee6a4a', a); }
  // 浪丘
  const hill = (x, hw, h, cols, y0 = 1.06) => { const n = cols.length; for (let i = 0; i < n; i++) { const k = 1 - i / n * 0.94; g.fillStyle = cols[i]; g.beginPath(); g.ellipse(x, y0, hw * k, h * k, 0, 0, TAU); g.fill(); } };
  HILLS.forEach(([m, hw, h], i) => { if (!near(m, 2)) return; const z = zone(m), a = '#ffffff', b = z[1], c = z[3][1]; g.fillStyle = '#ffffff'; for (let k = 0; k < 46; k++) { const t = Math.PI * (0.06 + 0.88 * r()), e = 1.05 + r() * 0.2; ring(m + Math.cos(t) * hw * e, 1.06 + Math.sin(t) * h * e, 0.012 + r() * 0.014, '#ffffff'); } hill(m, hw, h, [a, b, a, c, a, b, a, c, a, b, a, c, a, b]); for (const d of [-1, 1]) hill(m + d * hw * 0.72, hw * 0.5, h * 0.55, [a, c, a, b, a, c, a, b]); });
  if (near(6.95, 3)) { // 彩虹山：同心的彩色拱，前面一座綠白條紋的山
    for (const d of [-1, 1]) hill(6.95 + d * 0.62, 0.5, 0.95, ['#ffffff', '#f0a9b4', '#fdf0d2', '#f2c14a', '#ffffff', '#f0a9b4', '#fdf0d2', '#f2c14a']);
    hill(6.95, 0.78, 1.26, ['#ffffff', '#f2c542', '#fff6d8', '#ee9aa8', '#ffffff', '#f2c542', '#fff6d8', '#ee9aa8', '#ffffff', '#f2c542']); hill(6.95, 0.72, 0.78, ['#ffffff', '#4fa458', '#ffffff', '#6fb87a', '#ffffff', '#4a86c4', '#ffffff', '#4fa458', '#ffffff', '#4a86c4']);
  }
  // 龍的影子、身體、背鰭（立體的身體蓋在上面，露出來的是邊緣和鰭）
  DRAGONS.forEach((d) => { if (!near(d.body[0][0][0], 9)) return;
    for (const b of d.body) {
      const p = spine(b, 26), rad = (i) => bodyR(d, b, i / 26), line = (w, c, dx = 0, dy = 0) => { g.strokeStyle = c; for (let i = 0; i < 26; i++) { g.lineWidth = rad(i) * 2 + w; g.beginPath(); g.moveTo(p[i][0] + dx, p[i][1] + dy); g.lineTo(p[i + 1][0] + dx, p[i + 1][1] + dy); g.stroke(); } };
      line(0.1, 'rgba(12,22,44,0.16)', 0.03, -0.07); line(0.05, 'rgba(12,22,44,0.3)', 0.02, -0.05);
      g.fillStyle = d.fin; for (let i = 1; i < 26; i++) { const a = p[i - 1], c = p[i + 1], x = c[0] - a[0], y = c[1] - a[1], l = Math.hypot(x, y), nx = -y / l, ny = x / l, q = rad(i), e = q + 0.1 + 0.03 * (i % 2); g.beginPath(); g.moveTo(p[i][0] + nx * q * 0.7 - x / l * 0.06, p[i][1] + ny * q * 0.7 - y / l * 0.06); g.lineTo(p[i][0] + nx * e + x / l * 0.05, p[i][1] + ny * e + y / l * 0.05); g.lineTo(p[i][0] + nx * q * 0.7 + x / l * 0.07, p[i][1] + ny * q * 0.7 + y / l * 0.07); g.fill(); }
      line(0.03, '#2a2320'); line(0, d.c);
    }
    if (d.tail) { const b = d.tail < 0 ? d.body[0] : d.body[d.body.length - 1], e = d.tail < 0 ? b[0] : b[b.length - 1]; for (let i = -3; i <= 3; i++) tongue(e[0], e[1] - 0.04, 0.17 - Math.abs(i) * 0.015, d.fin, d.belly, i * 0.42); }
  });
  // 身體鑽進去的雲、底下的浪
  for (let row = 0; row < 3; row++) for (let i = -1; i < 124; i++) { const m = i * 0.54 + (row & 1 ? 0.27 : 0); if (!near(m, 1)) continue; const z = zone(m); if (m > 5.9 && m < 8 && row < 2) continue; if (m > 64.8) continue; scallop(m, 1.27 - row * 0.1 + 0.07 * Math.sin(m * 1.3) * (row ? 0.4 : 1), 0.29, z[1], z[3][1], z[3][0]); }
  PUFFS.forEach(([m, y, s], i) => { if (near(m, 1.2)) cloud(m, y, s, zone(m)[3], i + 5); });
  // 火珠、火焰
  DRAGONS.forEach((d) => { for (const [k, c1, c2] of [['pearl', '#e8622a', '#ffd35a'], ['flame', '#f0b429', '#fff0a0']]) if (d[k] && near(d[k][0], 1)) { const [x, y] = d[k]; ring(x, y, 0.2, 'rgba(12,22,44,0.25)'); for (let i = 0; i < 9; i++) tongue(x, y, 0.16, c1, c2, i / 9 * TAU); ring(x, y, 0.13, '#fff4c4'); ring(x, y, 0.1, k === 'pearl' ? '#e2482a' : '#f3b02c'); } });
  // 金龍的光環
  if (near(32.2, 2)) { for (let i = 0; i < 22; i++) tongue(32.2, 1.8, 0.3, '#c8402a', '#f08a3a', i / 22 * TAU); ring(32.2, 1.8, 0.42, '#8a4a12'); }
  // 頭後面的影子和鬃毛的底
  DRAGONS.forEach((d) => { if (!d.h || !near(d.h[0], 1)) return; const [x, y, e] = d.h; ring(x, y - 0.03, 0.24, 'rgba(12,22,44,0.35)'); for (let i = 0; i < 9; i++) tongue(x - e * 0.05, y, 0.2, d.mane, d.fin, e * (0.7 + i * 0.27)); });
  // 小鯉魚：浪丘旁邊、第三第四條之間
  const carp = (x, y, s, e, c) => { g.save(); g.translate(x, y); g.scale(e * s, s); g.rotate(0.35); g.fillStyle = '#5a1512'; g.beginPath(); g.ellipse(0.04, -0.06, 1.05, 0.5, 0, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 1, 0.42, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-0.8, 0); g.lineTo(-1.6, 0.55); g.lineTo(-1.35, 0); g.lineTo(-1.6, -0.5); g.fill(); g.beginPath(); g.moveTo(-0.3, 0.35); g.lineTo(0.05, 0.75); g.lineTo(0.45, 0.32); g.fill(); g.fillStyle = '#ffe9b0'; g.beginPath(); g.ellipse(0.1, -0.2, 0.7, 0.16, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0.65, 0.1, 0.13, 0, TAU); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(0.68, 0.1, 0.07, 0, TAU); g.fill(); g.restore(); };
  carp(28.72, 1.42, 0.16, 1, '#d8432e'); carp(22.55, 1.34, 0.15, -1, '#e2602e'); carp(43.8, 1.38, 0.14, 1, '#d8432e');
  // 最西南端的大捲浪：灰白相間的螺旋
  if (near(65.6, 2)) {
    g.fillStyle = '#6f8f6c'; g.beginPath(); curl(0).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.lineTo(66.6, 1.06); g.lineTo(64.95, 1.06); g.fill();
    for (let k = 0; k < 8; k++) { const p = curl(k); for (const [w, c] of [[0.125, '#8b9c86'], [0.085, k & 1 ? '#c3ccbe' : '#fbfbf5'], [0.02, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.stroke(); } }
    ring(65.4, 2.04, 0.36, '#8b9c86'); ring(65.4, 2.04, 0.33, '#4a7f52'); for (const [w, c] of [[0.1, '#8b9c86'], [0.065, '#fbfbf5']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); curlEye.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.stroke(); }
  }
  g.fillStyle = '#7c211f'; g.fillRect(m0 - 1, 1.0, m1 - m0 + 2, 0.135); // 底下一條暗紅
}
const bodyR = (d, b, t) => { const R = d.gold ? 0.185 : 0.165, i = d.body.indexOf(b), n = d.body.length; let k = 1; if (d.gold) { if (i === 0) k = lerp(0.35, 1, t); if (i === n - 1) k = lerp(1, 0.35, t); } else if (d.tail < 0 && i === 0) k = lerp(0.34, 1, Math.min(1, t * 1.3)); else if (d.tail > 0 && i === n - 1) k = lerp(1, 0.34, Math.max(0, t * 1.3 - 0.3)); return R * k; };

// ---------------------------------------------------------------- 其他的圖：欄杆浮雕、柱頭雲紋、紅磚、地磚、龍鱗
function arts(kit) {
  const mural = []; for (let i = 0; i < 3; i++) { const a = CUT[i], b = CUT[i + 1], m0 = a / BAYS * SPAN, m1 = b / BAYS * SPAN; mural.push({ m0, m1, uv: kit.art((b - a) * 146, 108, (g, w, h) => { g.scale(w / (m1 - m0), -h / (TOP - Y.mural0)); g.translate(-m0, -TOP); paintMural(g, m0, m1); }) }); }
  // 刻在石頭上的花：同一個圖案畫三次（右下的影子、左上的亮邊、本體）
  const carve = (g, w, h, f, frame = 1) => {
    g.fillStyle = '#c4c3bd'; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < w * h / 30; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.13)' : 'rgba(60,60,55,0.12)'; g.fillRect(r() * w, r() * h, 1.4, 1.4); }
    g.lineCap = g.lineJoin = 'round'; for (const [dx, dy, c] of [[1.3, 1.5, '#6f6e67'], [-0.9, -1.0, '#f4f3ee'], [0, 0, '#cfceca']]) { g.save(); g.translate(dx, dy); g.fillStyle = g.strokeStyle = c; f(g, w, h); g.restore(); }
    if (frame) { g.strokeStyle = '#77766f'; g.lineWidth = 2; g.strokeRect(3.5, 3.5, w - 7, h - 7); g.strokeStyle = '#efeee9'; g.lineWidth = 1.4; g.strokeRect(5, 5, w - 10, h - 10); }
  };
  const stem = (g, p, w = 2.4) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.stroke(); };
  const leaf = (g, x, y, a, l, w = 0.34) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -l * w, l, 0); g.quadraticCurveTo(l * 0.5, l * w, 0, 0); g.fill(); g.restore(); };
  const flower = (g, x, y, s, n = 6) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; g.beginPath(); g.arc(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.42, 0, TAU); g.fill(); } g.lineWidth = 1; g.beginPath(); g.arc(x, y, s * 0.3, 0, TAU); g.stroke(); };
  const bird = (g, x, y, s, e) => { g.save(); g.translate(x, y); g.scale(e, 1); g.beginPath(); g.ellipse(0, 0, s, s * 0.45, -0.3, 0, TAU); g.fill(); g.beginPath(); g.arc(s * 0.95, -s * 0.5, s * 0.32, 0, TAU); g.fill(); leaf(g, s * 1.2, -s * 0.5, 0.1, s * 0.6, 0.2); for (let i = 0; i < 3; i++) { leaf(g, -s * 0.7, s * 0.2, 2.7 + i * 0.25, s * 1.6, 0.13); leaf(g, 0, -s * 0.2, -2.2 - i * 0.3, s * 1.2, 0.2); } g.restore(); };
  const RE = [
    (g, w, h) => { stem(g, [10, h - 10, w * 0.25, h * 0.4, w * 0.5, h * 0.55, w * 0.75, h * 0.7, w - 12, 14]); flower(g, w * 0.3, h * 0.42, 9); flower(g, w * 0.55, h * 0.62, 10.5); flower(g, w * 0.8, h * 0.4, 8.5); for (let i = 0; i < 12; i++) leaf(g, 16 + i * w * 0.075, h * (0.5 + 0.2 * Math.sin(i * 2.1)), i * 1.9, 12); },
    (g, w, h) => { for (const [x, d] of [[0.7, -3], [0.83, 2]]) { stem(g, [w * x, h - 8, w * x + d, h * 0.5, w * x + d * 3, 8], 3); for (const [y, e] of [[0.16, 1], [0.3, -1], [0.44, 1], [0.6, -1]]) for (const a of [0.15, 0.62, 1.1]) leaf(g, w * x + d, h * y, e > 0 ? a : Math.PI - a, 17 - a * 3, 0.15); } bird(g, w * 0.34, h * 0.45, 13, 1); stem(g, [10, h - 10, w * 0.3, h * 0.85, w * 0.62, h - 12]); for (let i = 0; i < 7; i++) leaf(g, 14 + i * 13, h - 14, -1.2 + (i % 3) * 0.6, 12, 0.24); },
    (g, w, h) => { for (const [x, y, s] of [[0.28, 0.42, 12], [0.64, 0.34, 11]]) { stem(g, [w * x, h * y, w * x + 4, h * 0.7, w * x - 4, h - 7], 2); for (let i = -3; i <= 3; i++) leaf(g, w * x, h * y + 5, -Math.PI / 2 + i * 0.36, s * 1.35, 0.3); } for (const [x, y] of [[0.47, 0.7], [0.84, 0.62], [0.1, 0.72]]) { g.beginPath(); g.ellipse(w * x, h * y, 15, 5.5, 0.1, 0, TAU); g.fill(); } for (let i = 0; i < 4; i++) stem(g, [8 + i * w * 0.24, h - 9, 20 + i * w * 0.24, h - 13, 34 + i * w * 0.24, h - 9], 1.4); bird(g, w * 0.85, h * 0.3, 7, -1); },
    (g, w, h) => { stem(g, [w - 10, h - 9, w * 0.7, h * 0.35, w * 0.42, h * 0.45, w * 0.2, h * 0.5, 12, 14], 3); for (const [x, y] of [[0.16, 0.36], [0.34, 0.3], [0.58, 0.3], [0.8, 0.36]]) { g.beginPath(); g.ellipse(w * x, h * y, 14, 5.5, 0, 0, TAU); g.fill(); for (let i = 0; i < 6; i++) leaf(g, w * x, h * y + 3, -Math.PI + i * 0.62, 13, 0.1); } g.beginPath(); g.ellipse(w * 0.42, h * 0.7, 13, 6.5, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(w * 0.42 + 15, h * 0.56, 4.4, 0, TAU); g.fill(); for (const x of [-9, -4, 6, 10]) stem(g, [w * 0.42 + x, h * 0.74, w * 0.42 + x + 1, h * 0.84, w * 0.42 + x, h - 7], 1.8); stem(g, [w * 0.42 + 15, h * 0.5, w * 0.42 + 13, h * 0.4, w * 0.42 + 20, h * 0.3], 1.4); },
  ];
  // 四個花樣排成 2 × 2、柱頭雲紋一條：跟第三條壁畫同高（108 列），排在圖集的同一層，不多佔高度
  const sub = (uv, a, b, c, d) => [lerp(uv[0], uv[2], a), lerp(uv[1], uv[3], b), lerp(uv[0], uv[2], c), lerp(uv[1], uv[3], d)];
  const four = kit.art(340, 108, (g) => RE.forEach((f, i) => { g.save(); g.translate((i & 1) * 170, (i >> 1) * 54); g.beginPath(); g.rect(0, 0, 170, 54); g.clip(); carve(g, 170, 54, f); g.restore(); })), relief = [0, 1, 2, 3].map((i) => sub(four, (i & 1) * 0.5 + 0.006, (i >> 1 ? 0 : 0.5) + 0.018, (i & 1) * 0.5 + 0.494, (i >> 1 ? 0 : 0.5) + 0.482));
  const swirl = sub(kit.art(72, 108, (g, w, h) => carve(g, w, h, (q) => { for (let row = 0; row < 3; row++) { q.save(); q.translate(0, row * 34 + 3); q.lineWidth = 1.9; for (let i = 0; i < 9; i++) { const x = (i % 5) * 18 + (i > 4 ? 9 : 0), y = i > 4 ? 25 : 9; q.beginPath(); for (let a = 0; a < 7; a += 0.5) { const rr = 7.5 * (1 - a / 8.5); q.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } q.stroke(); q.beginPath(); q.moveTo(x + 7, y); q.quadraticCurveTo(x + 13, y + 7, x + 18, y + 1); q.stroke(); } q.restore(); } }, 0)), 0, 0.36, 1, 0.66);
  // 重複鋪的圖：四周多畫一圈，只用中間那塊（縮小看才不會滲進旁邊的圖）
  const pad = (uv, w, h, px, py) => [lerp(uv[0], uv[2], px / w), lerp(uv[1], uv[3], py / h), lerp(uv[2], uv[0], px / w), lerp(uv[3], uv[1], py / h)];
  const brick = pad(kit.art(160, 108, (g, w, h) => { const r = rng(61); g.fillStyle = '#75655f'; g.fillRect(0, 0, w, h); for (let j = -1; j < 11; j++) for (let i = -1; i < 7; i++) { const x = 14 + (i - (j & 1 ? 0.5 : 0)) * 33, y = 10 + j * 11, v = 205 + ((i + 8) % 4 * 29 + (j + 8) % 8 * 17) % 47; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x + 0.7, y + 0.7, 31.4, 9.4); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(x + 1.5, y + 1.4, 29, 1.6); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x + 0.7, y + 8.2, 31.4, 1.9); } }), 160, 108, 14, 10); // 4 塊 × 8 皮 = 1.2 × 0.8 公尺
  const tiles = pad(kit.art(232, 108, (g, w, h) => { g.fillStyle = '#9a948b'; g.fillRect(0, 0, w, h); for (let j = -1; j < 6; j++) for (let i = -1; i < 12; i++) { const a = ((i + 10) % 10) * 7 + ((j + 4) % 4) * 13, v = 222 + (a * 37 % 17), x = 16 + i * 20, y = 14 + j * 20; g.fillStyle = `rgb(${v},${v - 1},${v - 3})`; g.fillRect(x + 0.6, y + 0.6, 18.8, 18.8); g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x + 1.5, y + 1.5, 9, 7); g.fillStyle = 'rgba(90,70,50,0.06)'; g.fillRect(x + 8, y + 10, 10, 8); } }), 232, 108, 16, 14); // 10 × 4 塊
  const scale = pad(kit.art(112, 104, (g, w, h) => { // 上面七成是鱗、下面三成是肚子的橫紋
    g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h);
    for (let j = 8; j >= -1; j--) for (let i = -1; i < 9; i++) { const x = 8 + i * 16 + (j & 1 ? 8 : 0), y = 4 + j * 9.2; for (const [k, c] of [[1, '#5b5b5b'], [0.86, '#d9d9d9'], [0.62, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + (1 - k) * 2, y - (1 - k) * 4, 9 * k, 9.4 * k, 0, 0, TAU); g.fill(); } }
    g.fillStyle = '#8f8f8f'; g.fillRect(0, 74, w, h); for (let i = -1; i < 15; i++) { g.fillStyle = '#ffffff'; g.fillRect(i * 8 + 1, 76, 6, h); g.fillStyle = '#d4d4d4'; g.fillRect(i * 8 + 5, 76, 2, h); }
  }), 112, 104, 8, 4);
  return { mural, relief, swirl, brick, tiles, scale };
}

// ================================================================ 蓋
export default function build(site, kit) {
  const L = site.K('lwall'), P = site.K('prop'), S = site.K('lsign'), A2 = site.K('awn'), n = site.N('prop'), nl = site.N('lwall'), nS = site.N('lsign'), na = site.N('awn');
  const A = arts(kit), WH = { r: 1, g: 1, b: 1 }, MU = shade(WH, 0.84);
  const muv = (m, y, k) => { const q = A.mural[k], u = clamp((m - q.m0) / (q.m1 - q.m0), 0, 1), v = clamp((y - Y.mural0) / (TOP - Y.mural0), 0, 1); return [lerp(q.uv[0], q.uv[2], u), lerp(q.uv[1], q.uv[3], v)]; };
  const strip = (m) => (m < CUT[1] / BAYS * SPAN ? 0 : m < CUT[2] / BAYS * SPAN ? 1 : 2);
  const Q = (B, a, b, y0, y1, col, k = 1, uv = null) => fan(B, [T.p(a[0], y0, a[1]), T.p(b[0], y0, b[1]), T.p(b[0], y1, b[1]), T.p(a[0], y1, a[1])], col, k, uv);  // 直的牆面：a → b 由左到右（從外面看）
  const flat = (B, pts, y, col, k = 1, uv = null) => fan(B, pts.map((p) => T.p(p[0], y, p[1])), col, k, uv); // 水平面（頂點從上面看逆時針 = z 往下畫時順時針；見 cw）
  const cell = (uv) => [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]];

  // ---------------------------------------------------------------- 九龍壁
  for (let i = 0; i < BAYS; i++) {
    const a = W[i], b = W[i + 1], m = i / BAYS * SPAN, m2 = (i + 1) / BAYS * SPAN, k = strip(m + 0.1);
    Q(S, a, b, Y.mural0, TOP, WH, 0.82, [muv(m, Y.mural0, k), muv(m2, Y.mural0, k), muv(m2, TOP, k), muv(m, TOP, k)]);
    const o0 = off(a, WN[i], 0.09), o1 = off(b, WN[i + 1], 0.09), i0 = off(a, WN[i], -0.05), i1 = off(b, WN[i + 1], -0.05), c = C('#7a2320'); // 暗紅線腳
    Q(P, o0, o1, TOP, Y.low, c); flat(P, [o0, o1, i1, i0], Y.low, c, 1.05); flat(P, [a, b, o1, o0], TOP, c, 0.5);
  }
  // 花台只包到東北邊一半：再過去壁畫底下直接是紅磚牆
  const bw = (uv, a, b, y0, y1, B = S, col = shade(RED, 1.03)) => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), N = Math.max(1, Math.round(w / 1.2)), hv = (y1 - y0) / 0.8; for (let i = 0; i < N; i++) { const p = [lerp(a[0], b[0], i / N), lerp(a[1], b[1], i / N)], q = [lerp(a[0], b[0], (i + 1) / N), lerp(a[1], b[1], (i + 1) / N)]; for (let y = 0; y < hv - 0.02; y++) { const t = Math.min(1, hv - y); Q(B, p, q, y1 - (y + t) * 0.8, y1 - y * 0.8, col, 0.95 + 0.1 * ((i * 7 + y * 3) % 5) / 5, [[uv[0], lerp(uv[3], uv[1], t)], [uv[2], lerp(uv[3], uv[1], t)], [uv[2], uv[3]], [uv[0], uv[3]]]); } } };
  const near = (p) => { let best = [1e9, 0]; for (let i = 0; i < BAYS; i++) { const a = W[i], b = W[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz), 0, 1), d = Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); if (d < best[0]) best = [d, i + t]; } return best[1]; };
  const wa = (f) => { const i = clamp(Math.floor(f), 0, BAYS - 1), t = f - i; return [lerp(W[i][0], W[i + 1][0], t), lerp(W[i][1], W[i + 1][1], t)]; };
  const f0 = near(BD[0]);
  for (let i = 0; i < Math.ceil(f0); i++) { const a = W[i], b = wa(Math.min(i + 1, f0)); bw(A.brick, a, b, 0.3, 1.1); Q(L, a, b, -1, 0.3, C('#6f7468')); }
  // 花台：碎石基腳、紅釉磚、灰磚頂
  const STN = ['#6f7562', '#59624a', '#7f8274', '#4c5a38', '#667052', '#8a8a7e'].map(C), TOPS = BD.map((p, i) => wa(lerp(f0, BAYS, i / (BD.length - 1)) * 0.5 + near(p) * 0.5)), moss = [C('#414a34'), C('#4b5140'), C('#3c4432'), C('#50543f')], r = rng(17), BH = (i) => (BD[i][1] > 9 ? 0.3 : 0.18);
  for (let i = 0; i < BD.length - 1; i++) {
    const a = BD[i], b = BD[i + 1], fa = off(a, BN[i], 0.07), fb = off(b, BN[i + 1], 0.07), h0 = BH(i), h1 = BH(i + 1);
    bw(A.brick, a, b, 0.16, 1.1);
    fan(L, [T.p(fa[0], -1, fa[1]), T.p(fb[0], -1, fb[1]), T.p(fb[0], h1, fb[1]), T.p(fa[0], h0, fa[1])], moss[i % 4], 0.8); fan(L, [T.p(fa[0], h0, fa[1]), T.p(fb[0], h1, fb[1]), T.p(b[0], h1 + 0.02, b[1]), T.p(a[0], h0 + 0.02, a[1])], moss[(i + 1) % 4], 1.05);
    flat(S, [a, b, TOPS[i + 1], TOPS[i]], Y.bed, C('#9a9b94'), 0.96 + 0.08 * (i % 2), cell(A.tiles));
    if (BD[i][1] > 9) { const { G, w } = edge(fa, fb), q = Math.round(w / 0.36), J = (v) => v + (r() - 0.5) * 0.05; for (let j = 0; j < 2; j++) for (let k = 0; k < q; k++) { const x0 = w * (k + (j ? 0.5 : 0)) / q + 0.012, x1 = Math.min(w, x0 + w / q - 0.024), y0 = -0.02 + j * 0.15, y1 = y0 + 0.135, z = 0.02 + r() * 0.03, c = STN[Math.floor(r() * 6)]; if (x1 - x0 > 0.06) fan(nl, [G.p(J(x0), y0, z), G.p(J(x1), J(y0), z), G.p(J(x1) - 0.02, y1, z - 0.012), G.p(J(x0) + 0.02, J(y1) - 0.01, z - 0.012)], c); } }
  }
  // 花台兩端
  Q(S, TOPS[0], BD[0], 0.16, 1.1, shade(RED, 1.03), 0.9, cell(A.brick)); Q(L, off(TOPS[0], [0, 0], 0), BD[0], -1, 0.16, moss[1], 0.7);
  // 頂上一排細鐵絲拱圈（雙面薄片），兩條橫線
  { const wire = C('#6a4a42'), Rr = BD.map((p, i) => { const q = off(p, BN[i], -0.16); return i === BD.length - 1 ? [q[0], q[1] + 0.45] : i ? q : [q[0], q[1] + 0.12]; }), len = [0]; for (let i = 1; i < Rr.length; i++) len.push(len[i - 1] + Math.hypot(Rr[i][0] - Rr[i - 1][0], Rr[i][1] - Rr[i - 1][1])); const at = (s) => { let i = 1; while (i < Rr.length - 1 && len[i] < s) i++; const t = (s - len[i - 1]) / (len[i] - len[i - 1]); return [lerp(Rr[i - 1][0], Rr[i][0], t), lerp(Rr[i - 1][1], Rr[i][1], t)]; }, TT = len[len.length - 1], q = 0.009;
    for (let i = 0; i < Rr.length - 1; i++) for (const y of [1.3, 1.44]) Q(na, Rr[i], Rr[i + 1], y - q, y + q, wire);
    for (let s = 0.5, i = 0; s < TT - 0.8; s += 0.62, i++) { const w = 0.34, h = 0.5 + 0.05 * (i % 2), pt = (t) => { const a = Math.PI * (1 - t), e = Math.pow(Math.sin(a), 0.6); return [at(s + Math.cos(a) * w), 1.1 + h * e]; }; for (let k = 0; k < 6; k++) { const a = pt(k / 6), b = pt((k + 1) / 6), s0 = k < 1 || k > 4; const d = s0 ? [0.012, 0] : [0, 0.012], u = [b[0][0] - a[0][0], b[0][1] - a[0][1]], l = Math.hypot(...u) || 1, ux = u[0] / l * d[0], uz = u[1] / l * d[0]; fan(na, s0 ? [T.p(a[0][0] - ux, a[1], a[0][1] - uz), T.p(a[0][0] + ux, a[1], a[0][1] + uz), T.p(b[0][0] + ux, b[1], b[0][1] + uz), T.p(b[0][0] - ux, b[1], b[0][1] - uz)] : [T.p(a[0][0], a[1] - d[1], a[0][1]), T.p(b[0][0], b[1] - d[1], b[0][1]), T.p(b[0][0], b[1] + d[1], b[0][1]), T.p(a[0][0], a[1] + d[1], a[0][1])], wire); } } }

  // ---------------------------------------------------------------- 立體的龍
  const cc = (h) => C(h), sc = A.scale;
  const body = (d, b) => {
    const pts0 = spine(b, 24); let len = 0; for (let i = 1; i < pts0.length; i++) len += Math.hypot(pts0[i][0] - pts0[i - 1][0], pts0[i][1] - pts0[i - 1][1]);
    const N = Math.max(5, Math.round(len / (d.gold ? 0.14 : 0.17))), p = spine(b, N), J = 5, V = [], back = shade(cc(d.back), 1.25), col = shade(cc(d.c), 1.3), belly = shade(cc(d.belly), 1.12), first = d.tail < 0 && b === d.body[0], last = d.tail > 0 && b === d.body[d.body.length - 1];
    for (let i = 0; i <= N; i++) {
      const t = i / N, a = p[Math.max(0, i - 1)], c = p[Math.min(N, i + 1)], x = c[0] - a[0], y = c[1] - a[1], l = Math.hypot(x, y), nx = -y / l, ny = x / l, R = bodyR(d, b, t), e = (q) => { const s = clamp(q, 0, 1); return s * s * (3 - 2 * s); }, sink = (first && t < 0.5) || (last && t > 0.5) ? 1 : e(Math.min(t, 1 - t) / 0.2), w0 = (sink - 1) * R * 1.15 + 0.01;
      V.push(Array.from({ length: J + 1 }, (_, j) => { const f = Math.PI * j / J; return WF.p(p[i][0] - nx * Math.cos(f) * R, p[i][1] - ny * Math.cos(f) * R, w0 + Math.sin(f) * R * 0.95); }));
    }
    const Nn = V.map((row, i) => row.map((_, j) => { const a = V[Math.max(0, i - 1)][j], b2 = V[Math.min(N, i + 1)][j], c = row[Math.max(0, j - 1)], e = row[Math.min(J, j + 1)], u = [b2[0] - a[0], b2[1] - a[1], b2[2] - a[2]], v = [e[0] - c[0], e[1] - c[1], e[2] - c[2]], q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...q) || 1; return q.map((z) => z / l); }));
    for (let i = 0; i < N; i++) for (let j = 0; j < J; j++) { // 由肚子（j = 0）到背（j = 4）
      const s = S.p.length / 3, u = [(i % 3) / 3, (i % 3 + 1) / 3].map((q) => lerp(sc[0], sc[2], q)), c = j === 0 ? belly : j === J - 1 ? back : col, vv = j === 0 ? [0.02, 0.24] : [0.32 + (j - 1) * 0.17, 0.32 + j * 0.17], v = vv.map((q) => lerp(sc[1], sc[3], q));
      [[i, j, 0, 0], [i + 1, j, 1, 0], [i + 1, j + 1, 1, 1], [i, j + 1, 0, 1]].forEach(([a, b2, x, y]) => { S.p.push(...V[a][b2]); S.n.push(...Nn[a][b2]); S.c.push(c.r, c.g, c.b); S.u.push(u[x], v[y]); });
      S.i.push(s, s + 1, s + 2, s, s + 2, s + 3);
    }
    // 背鰭（近看才畫）
    const F2 = Math.round(len / 0.15), q = spine(b, F2), fc = shade(cc(d.fin), 1.1);
    for (let i = 1; i < F2; i++) { const t = i / F2; if (t < 0.14 || t > 0.86) continue; const a = q[i - 1], c = q[i + 1], x = c[0] - a[0], y = c[1] - a[1], l = Math.hypot(x, y), nx = -y / l, ny = x / l, R = bodyR(d, b, t); fin(n, WF, [[q[i][0] + nx * R * 0.72, q[i][1] + ny * R * 0.72, 0.09], [q[i][0] + nx * (R + 0.13) + x / l * 0.05, q[i][1] + ny * (R + 0.13) + y / l * 0.05, 0.03]], () => 0.07, () => 0.05, fc); }
    if (first || last) { const e = first ? p[0] : p[N], f = first ? p[1] : p[N - 1], a0 = Math.atan2(e[1] - f[1], e[0] - f[0]); for (let i = -2; i <= 2; i++) { const a = a0 + i * 0.5, l = 0.36 - Math.abs(i) * 0.05; fin(P, WF, [[e[0], e[1], 0.03], [e[0] + Math.cos(a) * l * 0.55, e[1] + Math.sin(a) * l * 0.55, 0.05], [e[0] + Math.cos(a + 0.35) * l, Math.min(TOP + 0.02, e[1] + Math.sin(a + 0.35) * l), 0.02]], (t) => 0.05 + t * 0.03, () => 0.05, fc, 0.94 + 0.12 * (i & 1)); } }
  };
  // 側臉的頭。座標：u 往嘴巴的方向、v 往上、w 往外（單位 = 頭長）
  const head = (d) => {
    const [m, y, e, k] = d.h, HF = { p: (u, v, w) => WF.p(m + e * u * k, y + v * k, w * k) }, hc = shade(cc(d.head), 1.25), mc = shade(cc(d.mane), 1.2), mc2 = shade(cc(d.fin), 1.15), cr = C('#ffe9b8'), tn = C('#d8322a');
    flip(P, e < 0, (B) => {
      for (let i = 0; i < 11; i++) { const a = 1.25 + i * 0.29, l = 0.62 + 0.16 * (i % 2), x = Math.cos(a), z = Math.sin(a); fin(B, HF, [[-0.02 + x * 0.16, 0.02 + z * 0.16, 0.12], [-0.02 + x * l * 0.62 - 0.03, 0.02 + z * l * 0.62 + 0.05, 0.2], [-0.02 + x * l - 0.12, 0.02 + z * l + 0.12, 0.1]], (t) => 0.1 + t * 0.03, () => 0.1, i % 3 === 1 ? mc2 : mc); } // 鬃毛
      dome(B, HF, 0, 0.02, 0.02, 0.33, 0.29, 0.42, hc); dome(B, HF, 0.36, 0.05, 0.02, 0.33, 0.15, 0.36, hc, { rot: 0.12 }); dome(B, HF, 0.64, 0.13, 0.03, 0.13, 0.12, 0.4, mc2, { seg: 7 }); // 頭顱、上顎、鼻頭
      dome(B, HF, 0.36, -0.1, 0, 0.27, 0.1, 0.2, C('#6d1212'), { seg: 6, rings: 1 }); dome(B, HF, 0.3, -0.24, 0.02, 0.33, 0.09, 0.27, hc, { rot: -0.24, seg: 7 }); // 嘴裡、下顎
      dome(B, HF, 0.12, 0.17, 0.3, 0.085, 0.08, 0.15, cr, { seg: 6 }); fin(B, HF, [[0.26, 0.2, 0.3], [0.08, 0.31, 0.36], [-0.18, 0.42, 0.26]], () => 0.07, () => 0.12, mc); // 眼睛、眉
      fin(B, HF, [[0.0, 0.26, 0.2], [-0.22, 0.5, 0.26], [-0.2, 0.7, 0.24], [-0.4, 0.9, 0.16]], (t) => 0.06 - t * 0.02, () => 0.08, cr); // 角
      for (let i = 0; i < 3; i++) fin(B, HF, [[0.16 + i * 0.14, -0.3, 0.08], [0.1 + i * 0.14, -0.46, 0.14], [0.2 + i * 0.15, -0.62, 0.05]], () => 0.055, () => 0.07, mc); // 鬍子
    });
    flip(n, e < 0, (B) => {
      dome(B, HF, 0.15, 0.165, 0.42, 0.04, 0.045, 0.07, C('#111111'), { seg: 5, rings: 1 }); fin(B, HF, [[0.12, 0.3, 0.2], [-0.05, 0.56, 0.3], [-0.0, 0.72, 0.3], [-0.16, 0.95, 0.2]], (t) => 0.05 - t * 0.015, () => 0.07, cr);
      fin(B, HF, [[0.2, -0.13, 0.18], [0.45, -0.13, 0.24], [0.72, -0.2, 0.2]], () => 0.05, () => 0.05, tn);
      for (let i = 0; i < 4; i++) { fin(B, HF, [[0.3 + i * 0.1, -0.03 + i * 0.012, 0.24], [0.3 + i * 0.1, -0.12 + i * 0.012, 0.25]], () => 0.03, () => 0.04, cr); fin(B, HF, [[0.26 + i * 0.1, -0.17 - i * 0.025, 0.2], [0.27 + i * 0.1, -0.09 - i * 0.02, 0.22]], () => 0.025, () => 0.03, cr); }
      for (const s of [1, -1]) fin(B, HF, [[0.62, 0.05, 0.3], [0.8, 0.05 + s * 0.1, 0.36], [0.92, 0.05 + s * 0.28, 0.32], [1.12, 0.05 + s * 0.22, 0.25]], () => 0.022, () => 0.03, mc2); // 鬚
      fin(B, HF, [[-0.12, 0.1, 0.36], [-0.34, 0.2, 0.42], [-0.44, 0.06, 0.3]], () => 0.07, () => 0.06, hc); // 耳朵
    });
  };
  const claw = (x, y, e, c, k = 1, B = n, rot = 0) => { const co = Math.cos(rot), si = Math.sin(rot), F = { p: (u, v, w) => WF.p(x + e * (u * co - v * si) * k, y + (u * si + v * co) * k, w * k) }; flip(B, e < 0, (Bb) => { fin(Bb, F, [[0.0, 0, 0.06], [0.2, 0.05, 0.14], [0.36, -0.03, 0.1], [0.44, -0.03, 0.05]], (t) => 0.085 - t * 0.035, () => 0.085, c); fin(Bb, F, [[0.06, 0.06, 0.1], [-0.06, 0.2, 0.05]], () => 0.05, () => 0.05, shade(c, 0.9)); dome(Bb, F, 0.38, -0.02, 0.05, 0.08, 0.075, 0.1, c, { seg: 6, rings: 1 }); for (let i = -1; i <= 2; i++) { const a = i * 0.62 - 0.25; fin(Bb, F, [[0.38, -0.02, 0.07], [0.38 + Math.cos(a) * 0.12, -0.02 + Math.sin(a) * 0.12, 0.13], [0.38 + Math.cos(a - 0.45) * 0.22, -0.02 + Math.sin(a - 0.45) * 0.22, 0.05]], () => 0.034, () => 0.045, i > 1 ? shade(c, 0.85) : c); } }); };
  const fire = (x, y, ball, c1, c2, s = 1) => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, l = (i % 2 ? 0.26 : 0.34) * s; fin(n, WF, [[x + Math.cos(a) * 0.07 * s, y + Math.sin(a) * 0.07 * s, 0.05], [x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6, 0.07], [x + Math.cos(a + 0.4) * l, y + Math.sin(a + 0.4) * l, 0.02]], () => 0.045 * s, () => 0.04, i % 2 ? c2 : c1); } dome(P, WF, x, y, 0.03, 0.115 * s, 0.115 * s, 0.14 * s, ball, { seg: 8 }); };
  const frontal = (mx, my, k) => { // 正臉金龍（中軸）
    const F = { p: (u, v, w) => WF.p(mx + u * k, my + v * k, w * k) }, g1 = C('#f6c53a'), g2 = C('#ffe07a'), g3 = C('#d28f1e'), cr = C('#fff0c8');
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + 0.13, l = [2.0, 1.62, 1.85][i % 3], x = Math.cos(a), y = Math.sin(a), s = x > 0 ? 1 : -1; fin(P, F, [[x * 0.7, y * 0.75, 0.1], [x * l * 0.68, y * l * 0.68, 0.32], [x * l + s * 0.08 * Math.abs(y), y * l * 0.98 + 0.1, 0.12]], (t) => 0.2 + t * 0.02, () => 0.16, i % 2 ? C('#e79f26') : C('#a9560f')); } // 一圈鬃毛
    dome(P, F, 0, 0, 0.05, 0.95, 1.0, 0.62, g1, { seg: 12 }); dome(P, F, 0, 0.62, 0.25, 0.42, 0.34, 0.62, g2); dome(P, F, 0, -0.95, 0.2, 0.46, 0.2, 0.5, g1);
    dome(P, F, 0, -0.55, 0.3, 0.62, 0.3, 0.44, C('#8c1414'), { seg: 10 });                                               // 張開的嘴
    dome(P, F, 0, -0.14, 0.35, 0.36, 0.26, 0.75, g1); fin(P, F, [[0, 0.0, 0.85], [0, 0.35, 0.75], [0, 0.75, 0.6]], () => 0.16, () => 0.2, g2);   // 鼻子、鼻樑
    for (const s of [-1, 1]) flip(P, s < 0, (B) => { const H = { p: (u, v, w) => F.p(u * s, v, w) };
      dome(B, H, 0.6, -0.22, 0.25, 0.4, 0.34, 0.55, g2); dome(B, H, 0.42, 0.2, 0.42, 0.27, 0.23, 0.32, C('#b3261c')); dome(B, H, 0.42, 0.2, 0.6, 0.2, 0.18, 0.24, cr, { seg: 8 }); dome(B, H, 0.39, 0.18, 0.78, 0.1, 0.1, 0.09, C('#101010'), { seg: 6, rings: 1 }); // 臉頰、眼
      fin(B, H, [[0.12, 0.36, 0.72], [0.5, 0.56, 0.8], [0.88, 0.5, 0.6], [1.15, 0.74, 0.35]], (t) => 0.13 - t * 0.03, () => 0.16, g3); // 眉
      dome(B, H, 0.2, -0.2, 0.7, 0.15, 0.13, 0.36, g2, { seg: 6 });
      fin(B, H, [[0.34, 0.75, 0.4], [0.62, 1.12, 0.55], [0.5, 1.45, 0.55], [0.74, 1.92, 0.3]], (t) => 0.12 - t * 0.03, () => 0.16, cr); fin(B, H, [[0.58, 1.2, 0.5], [0.95, 1.42, 0.45]], () => 0.09, () => 0.12, cr);  // 角
      fin(B, H, [[0.32, -0.42, 0.72], [0.3, -0.62, 0.8], [0.24, -0.84, 0.75]], () => 0.08, () => 0.09, cr); // 獠牙
    });
    dome(P, F, 0, -0.68, 0.5, 0.27, 0.15, 0.36, C('#e0463a'), { seg: 7 });
    for (let i = -2; i <= 2; i++) fin(P, F, [[i * 0.18, -1.0, 0.4], [i * 0.22, -1.3, 0.45], [i * 0.3, -1.66 + Math.abs(i) * 0.12, 0.12]], () => 0.12, () => 0.14, i & 1 ? C('#a9560f') : C('#e79f26'));  // 鬍子
    for (const s of [-1, 1]) flip(n, s < 0, (B) => { const H = { p: (u, v, w) => F.p(u * s, v, w) };
      fin(B, H, [[0.3, -0.3, 0.9], [0.95, -0.42, 0.85], [1.4, -0.1, 0.7], [1.75, -0.25, 0.6], [2.05, 0.1, 0.35]], (t) => 0.06 - t * 0.02, () => 0.07, g2); // 長鬚
      dome(B, H, 0.2, -0.24, 0.98, 0.06, 0.05, 0.06, C('#5a1010'), { seg: 5, rings: 1 }); for (let i = 0; i < 3; i++) fin(B, H, [[0.08 + i * 0.09, -0.4, 0.78], [0.08 + i * 0.09, -0.52, 0.8]], () => 0.035, () => 0.04, cr);
      for (let i = 0; i < 5; i++) dome(B, H, 0.3 + i * 0.13, -0.05 - (i % 2) * 0.13, 0.62 + 0.08 * (2 - Math.abs(i - 2)), 0.06, 0.05, 0.14, g3, { seg: 5, rings: 1 });
    });
    for (const s of [-1, 1]) claw(mx + s * 0.34, my - 0.36, s, g1, 1.15, P, 0.02);
  };
  for (const d of DRAGONS) {
    for (const b of d.body) body(d, b); if (d.h) head(d);
    for (const q of d.claw || []) claw(q[0], q[1], q[2], shade(cc(d.c), 1.3), 1, n, q[3]);
    if (d.pearl) fire(d.pearl[0], d.pearl[1], C('#f2542c'), C('#f08a2a'), C('#ffd75c')); if (d.flame) fire(d.flame[0], d.flame[1], C('#ffd24a'), C('#f2ab2a'), C('#ffe58a'), 1.12);
  }
  frontal(32.2, 1.79, 0.31);
  { const g = C('#ffd75a'); for (const [x, a0] of [[28.95, 1.8], [35.42, 1.35]]) for (let i = -2; i <= 2; i++) { const a = a0 + i * 0.5, l = 0.34 - Math.abs(i) * 0.05; fin(P, WF, [[x, 2.1, 0.03], [x + Math.cos(a) * l * 0.55, 2.1 + Math.sin(a) * l * 0.5, 0.06], [x + Math.cos(a) * l, Math.min(2.43, 2.1 + Math.sin(a) * l), 0.02]], () => 0.06, () => 0.05, g); } }
  // 雲微微鼓出來（一瓣一瓣，貼的就是壁畫上同一塊）；浪丘、彩虹山、大捲浪是一道一道凸起來的弧
  const bump = (m, y, q, h) => { const k = strip(m), a = A.mural[k]; if (y - q < 1.12 || y + q > TOP || m - q < a.m0 || m + q > a.m1) q = Math.min(y - 1.12, TOP - y, m - a.m0, a.m1 - m); if (q > 0.04) dome(nS, WF, m, y, 0.012, q, q, h, MU, { seg: 7, rings: 1, uv: (x, v) => muv(x, v, k) }); };
  PUFFS.forEach(([m, y, s, e], i) => { if (e || s > 0.27) lobes(m, y, s, i + 5).forEach((l, j) => bump(l[0], l[1], l[2] * 0.97, l[2] * 0.42 + j * 0.004)); });
  const ridge = (pts, hw, h, col) => { const n0 = pts.length - 1, S0 = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n0, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [WF.p(p[0] - y / l * hw, p[1] + x / l * hw, 0.004), WF.p(p[0], p[1], h), WF.p(p[0] + y / l * hw, p[1] - x / l * hw, 0.004)]; }); for (let i = 0; i < n0; i++) { const a = S0[i], b = S0[i + 1]; fan(n, [a[0], a[1], b[1], b[0]], col, 1.02); fan(n, [a[1], a[2], b[2], b[1]], col, 0.88); } };
  const arc = (x, a, b, y0 = 1.06, N = 9) => Array.from({ length: N + 1 }, (_, i) => { const t = Math.PI * (0.97 - 0.94 * i / N); return [x + Math.cos(t) * a, Math.max(1.12, y0 + Math.sin(t) * b)]; });
  for (const [m, hw, h] of HILLS) for (const i of [0, 4, 8]) { const k = 1 - (i + 0.5) / 14 * 0.94; ridge(arc(m, hw * k, h * k), 0.032, 0.055, shade(C(zone(m)[3][0]), 0.95)); }
  for (const [i, c] of [[1, '#f2c542'], [3, '#ee9aa8'], [5, '#f2c542']]) { const k = 1 - (i + 0.5) / 10 * 0.94; ridge(arc(6.95, 0.78 * k, 1.26 * k), 0.036, 0.06, C(c)); }
  for (let k = 0; k < 7; k++) ridge(k < 2 ? curl(k).slice(0, 4) : curl(k), 0.045, 0.06, C(k & 1 ? '#c3ccbe' : '#f8f8f0')); ridge(curlEye, 0.038, 0.09, C('#f8f8f0'));

  // ---------------------------------------------------------------- 石欄杆（整套共用）
  let bayNo = 0;
  const post = (x, z, y, B = L) => { const F = T, c = STONE; const h = 1.08, q = 0.115; for (const [a, b] of [[[-q, q], [q, q]], [[q, q], [q, -q]], [[q, -q], [-q, -q]], [[-q, -q], [-q, q]]]) Q(B, [x + a[0], z + a[1]], [x + b[0], z + b[1]], y, y + h, c, 0.96); flat(B, [[x - q, z + q], [x + q, z + q], [x + q, z - q], [x - q, z - q]], y + h, c, 1);
    const s = S.p.length / 3, seg = 8, R = 0.108, w = A.swirl; for (let i = 0; i <= seg; i++) { const a = TAU * i / seg, cx = Math.cos(a), cz = Math.sin(a), nx = F.tx * cx + F.nx * cz, nz = F.tz * cx + F.nz * cz; for (const [yy, v] of [[y + h - 0.01, 1], [y + h + 0.3, 3]]) { const p = F.p(x + cx * R, yy, z + cz * R); S.p.push(...p); S.n.push(nx, 0, nz); S.c.push(CARVE.r, CARVE.g, CARVE.b); S.u.push(lerp(w[2], w[0], (i % 5) / 4), w[v]); } }
    for (let i = 0; i < seg; i++) { const q0 = s + i * 2; if (i % 5 === 4) { S.u[(q0 + 2) * 2] = lerp(w[2], w[0], 0); } S.i.push(q0 + 2, q0, q0 + 1, q0 + 2, q0 + 1, q0 + 3); }
    fan(B, Array.from({ length: 8 }, (_, i) => { const a = -TAU * i / 8; return T.p(x + Math.cos(a) * R, y + h + 0.3, z + Math.sin(a) * R); }), c, 1.05); };
  // 一格：a、b = [x, z, 地面高度]，兩端高度不同就是斜的
  const bay = (a, b) => {
    const { G, w } = edge(a, b), y = (t) => lerp(a[2], b[2], t / w), p = (t, v, z) => G.p(t, y(t) + v, z), e = 0.1, x0 = e, x1 = w - e, c = STONE, k = bayNo++;
    const box = (B, t0, t1, v0, v1, z, col, f, kk = 1) => { if (f.includes('f')) fan(B, [p(t0, v0, z), p(t1, v0, z), p(t1, v1, z), p(t0, v1, z)], col, kk); if (f.includes('b')) fan(B, [p(t1, v0, -z), p(t0, v0, -z), p(t0, v1, -z), p(t1, v1, -z)], col, kk); if (f.includes('t')) fan(B, [p(t0, v1, z), p(t1, v1, z), p(t1, v1, -z), p(t0, v1, -z)], col, kk * 1.02); if (f.includes('d')) fan(B, [p(t0, v0, -z), p(t1, v0, -z), p(t1, v0, z), p(t0, v0, z)], col, kk * 0.6); if (f.includes('l')) fan(B, [p(t0, v0, -z), p(t0, v0, z), p(t0, v1, z), p(t0, v1, -z)], col, kk * 0.9); if (f.includes('r')) fan(B, [p(t1, v0, z), p(t1, v0, -z), p(t1, v1, -z), p(t1, v1, z)], col, kk * 0.9); };
    box(L, x0, x1, 0, 0.1, 0.12, c, 'fbt', 0.93);
    const ru = A.relief[k % 4], rb = A.relief[(k + 2) % 4], uv = cell(ru), ub = cell(rb); fan(S, [p(x0, 0.1, 0.05), p(x1, 0.1, 0.05), p(x1, 0.64, 0.05), p(x0, 0.64, 0.05)], CARVE, 1, uv); fan(S, [p(x1, 0.1, -0.05), p(x0, 0.1, -0.05), p(x0, 0.64, -0.05), p(x1, 0.64, -0.05)], CARVE, 1, ub);
    box(L, x0, x1, 0.6, 0.64, 0.05, c, 't');
    const H = [[0.085, 0.79], [0.088, 0.87], [0.06, 0.9], [0.068, 0.97], [0.036, 1.03]], M = H.concat(H.slice().reverse().map(([z, v]) => [-z, v])); // 雙線扶手
    for (let i = 0; i < M.length - 1; i++) fan(L, [p(x0, M[i][1], M[i][0]), p(x1, M[i][1], M[i][0]), p(x1, M[i + 1][1], M[i + 1][0]), p(x0, M[i + 1][1], M[i + 1][0])], c, i === 1 || i === 7 ? 0.8 : 1); fan(L, [p(x0, 0.79, -0.085), p(x1, 0.79, -0.085), p(x1, 0.79, 0.085), p(x0, 0.79, 0.085)], c, 0.6);
    const m = w / 2; box(nl, m - 0.13, m + 0.13, 0.7, 0.79, 0.05, c, 'fblrd', 0.95); box(nl, m - 0.08, m + 0.08, 0.64, 0.7, 0.045, c, 'fblr', 0.9);
  };
  // 一整條：pts [x, z, 地面高度]。每一段照長度切成約 1.9 公尺一格。o.a / o.b = false：頭尾不立柱子
  const rail = (pts, o = {}) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], w = Math.hypot(b[0] - a[0], b[1] - a[1]), N = o.one ? 1 : Math.max(1, Math.round(w / 1.85)), at = (t) => [0, 1, 2].map((q) => lerp(a[q], b[q], t)); for (let k = 0; k < N; k++) { const p = at(k / N), q = at((k + 1) / N); bay(p, q); if (k || i || o.a !== false) post(p[0], p[1], p[2]); } } const e = pts[pts.length - 1]; if (o.b !== false) post(e[0], e[1], e[2]); };
  // 抱鼓：斜欄杆最下面那根柱子前面的三層捲雲石。(x, z, y) 柱子的位置，d = 往哪邊收
  const drum = (x, z, y, d) => { const l = Math.hypot(d[0], d[1]), { G } = edge([x, z], [x + d[0] / l, z + d[1] / l]), t = 0.075; const lobes = [[0.2, 0.62, 0.15], [0.36, 0.38, 0.15], [0.52, 0.15, 0.15]], out = [[0.1, 0], [0.62, 0], [0.62, 0.06]]; lobes.slice().reverse().forEach(([c, h, R]) => { for (let i = 0; i <= 4; i++) { const a = -0.5 + i * 0.52; out.push([c + Math.cos(a) * R, Math.max(0.05, h + Math.sin(a) * R)]); } }); out.push([0.1, 0.8]);
    for (const s of [1, -1]) { const q = out.map((p) => G.p(p[0], y + p[1], s * t)), o = G.p(0.1, y + 0.02, s * t); for (let i = 1; i < q.length - 1; i++) fan(nl, s > 0 ? [o, q[i], q[i + 1]] : [o, q[i + 1], q[i]], STONE, 0.98); for (const [c, h] of lobes) { const pt = (rr, i) => G.p(c + Math.cos(i * TAU / 7) * rr, y + h + Math.sin(i * TAU / 7) * rr, s * (t + 0.02)), l2 = Array.from({ length: 7 }, (_, i) => pt(0.085, s > 0 ? i : -i)); fan(nl, l2, STONE, 1.08); } }
    for (let i = 1; i < out.length - 1; i++) { const a = out[i], b = out[i + 1]; fan(nl, [G.p(a[0], y + a[1], t), G.p(a[0], y + a[1], -t), G.p(b[0], y + b[1], -t), G.p(b[0], y + b[1], t)], STONE, 1); } };

  const RL = W.map((p, i) => off(p, WN[i], -0.15));
  for (let i = 0; i < BAYS; i++) { bay([...RL[i], Y.low], [...RL[i + 1], Y.low]); post(RL[i][0], RL[i][1], Y.low); } post(RL[BAYS][0], RL[BAYS][1], Y.low);

  const GS = { x0: 12.42, x1: 15.45, zT: -2.05, zB: -7.1, n: 12 }; // 大階梯：左右、上端、下端、階數
  // ---------------------------------------------------------------- 地面
  // 鋪磚：region（凸多邊形）照 10 × 4 塊磚一格切開。t = 一塊磚幾公尺；skip(x0, x1, z0, z1)：整格都被別的東西蓋住就不畫
  const area = (poly) => poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  const pave = (poly, y, t, col, skip) => {
    const K = area(poly) < 0 ? poly.slice().reverse() : poly, xs = K.map((p) => p[0]), zs = K.map((p) => p[1]), cw = t * 10, ch = t * 4, x0 = Math.floor(Math.min(...xs) / cw), x1 = Math.ceil(Math.max(...xs) / cw), z0 = Math.floor(Math.min(...zs) / ch), z1 = Math.ceil(Math.max(...zs) / ch), uv = A.tiles;
    for (let i = x0; i < x1; i++) for (let j = z0; j < z1; j++) {
      const a = i * cw, b = j * ch; if (skip && skip(a, a + cw, b, b + ch)) continue;
      const q = clip(rect(a, a + cw, b, b + ch), K); if (q.length < 3 || Math.abs(area(q)) < 0.002) continue; q.reverse();
      flat(S, q, y, col, 0.97 + 0.06 * (((i * 7 + j * 13) % 5 + 5) % 5) / 5, q.map((p) => [lerp(uv[0], uv[2], (p[0] - a) / cw), lerp(uv[1], uv[3], (p[1] - b) / ch)]));
    }
  };
  const hull = W.map((p, i) => off(p, WN[i], -0.06)).concat([[15.4, -7.3], [-13.2, -7.3]]);
  const cut = (x0, x1, z0, z1) => clip(rect(x0, x1, z0, z1), area(hull) < 0 ? hull.slice().reverse() : hull);
  const inFP = (x, z) => x > -7.3 && x < 9.8 && z > 8.7 && z < 15.0 && z - 15.0 < (x + 4.3) * 1.05 && (x - 5) * 0.62 + z < 15.1, inHall = (x, z) => x > -6.2 && x < 7.6 && z > -8 && z < 8.6;
  const hid = (a, b, c, d) => [[a, c], [b, c], [a, d], [b, d]].every(([x, z]) => inHall(x, z) || inFP(x, z));
  const LOWC = C('#a98573'), ORG = C('#c27042');
  pave(cut(-20, 20, -2.0, 22), Y.low, 0.22, LOWC, hid);
  pave(rect(7.0, 12.4, -7.35, -2.0), Y.low, 0.22, LOWC); pave(cut(15.5, 17.2, -5.62, -2.0), Y.low, 0.22, LOWC);
  pave(rect(5.4, 9.6, -14.6, -7.35), Y.low, 0.22, LOWC); pave(rect(5.4, 9.3, -24, -14.6), Y.low, 0.22, LOWC);
  pave(cut(-15, -6.2, -7.25, -2.0), Y.low, 0.22, LOWC); pave(rect(-7.3, -5.6, -13, -7.25), Y.low, 0.22, LOWC);
  // 下層平台散著幾塊米白的磚（連著兩三塊一組）
  { const q = rng(88), cream = C('#e4d5c0'), ok = (x, z) => !inHall(x, z) && !inFP(x, z) && z > -6 && !(x > 12 && z < -1.6) && !(x > 7 && x < 10.6 && z > 6.3 && z < 9) && cut(x, x + 0.01, z, z + 0.01).length > 2 && cut(x + 0.8, x + 0.81, z + 0.4, z + 0.41).length > 2 && cut(x - 0.4, x - 0.39, z - 0.4, z - 0.39).length > 2; const used = new Set(); for (let i = 0; i < 150; i++) { let x = Math.round((-13 + q() * 29) / 0.22), z = Math.round((-6 + q() * 24) / 0.22); const L2 = 2 + Math.floor(q() * 4); for (let k = 0; k < L2; k++) { const id = x * 1000 + z; if (!used.has(id) && ok(x * 0.22, z * 0.22)) used.add(id), flat(n, [[x * 0.22 + 0.01, z * 0.22 + 0.21], [x * 0.22 + 0.21, z * 0.22 + 0.21], [x * 0.22 + 0.21, z * 0.22 + 0.01], [x * 0.22 + 0.01, z * 0.22 + 0.01]], Y.low + 0.013, cream, 0.94 + q() * 0.1); if (q() > 0.5) x++; else z++; } } }
  // 前平台（兩角切斜）、主殿台、走道、後面
  const FP = [[-7.95, 8.5], [-7.5, 11.5], [-4.3, 15.2], [5.0, 15.2], [10.0, 12.1], [10.0, 8.5]];
  const ARC = (a, b, c, d) => [[a, c], [b, c], [a, d], [b, d]].every(([x, z]) => Math.hypot(x, z - 8.4) < 3.2);
  pave(FP, Y.front, 0.42, ORG, ARC); pave(rect(4.5, 7.7, 5.68, 8.5), Y.front, 0.42, ORG); pave(rect(-6.3, -4.5, 5.68, 8.5), Y.front, 0.42, ORG);
  const HALLIN = (a, b, c, d) => a > -4.6 && b < 4.6 && c > -4.1 && d < 1.2; // 主殿裡面看不到的地方少畫幾格
  pave(rect(-6.3, 7.7, -5.0, 4.8), Y.hall, 0.42, ORG, HALLIN); pave(rect(-4.5, 4.5, 4.8, 8.4), Y.hall, 0.42, ORG); pave(rect(-6.3, 5.1, -6.3, -5.0), Y.hall, 0.42, ORG); pave(rect(-6.3, 7.0, -8.0, -6.3), Y.hall, 0.42, ORG);
  // 山門院子（門前凹進去的地方、山門裡面都是同一片）、門口踏階
  pave([[9.6, -15.0], [17.12, -15.0], [17.1, -13.52], [17.02, -8.91], [16.95, -7.35], [9.6, -7.35]], Y.court, 0.42, ORG); pave(rect(15.5, 16.95, -7.35, -5.6), Y.court, 0.42, ORG); pave(rect(GS.x0, GS.x1, -7.35, -6.6), Y.court, 0.42, ORG);

  // ---------------------------------------------------------------- 平台側牆：灰花崗岩板，一片約 0.9 公尺
  const slab = (a, b, y0, y1, c = GRANITE, B = L) => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), N = Math.max(1, Math.round(w / 0.92)), hs = y1 - y0 > 1.2 ? [y0, y0 + (y1 - y0) * 0.52, y1] : [y0, y1]; const { G, w: w2 } = edge(a, b), g = 0.011; fan(B, [G.p(0, y0, -0.012), G.p(w2, y0, -0.012), G.p(w2, y1, -0.012), G.p(0, y1, -0.012)], c, 0.42);
    for (let i = 0; i < N; i++) for (let j = 0; j < hs.length - 1; j++) fan(B, [G.p(w2 * i / N + g, hs[j] + (j ? g : 0), 0), G.p(w2 * (i + 1) / N - g, hs[j] + (j ? g : 0), 0), G.p(w2 * (i + 1) / N - g, hs[j + 1] - g, 0), G.p(w2 * i / N + g, hs[j + 1] - g, 0)], c, 0.9 + 0.15 * ((i * 7 + j * 5) % 4) / 4); };
  const LO = 2.3, FPs = [[-7.95, 8.5], [-7.5, 11.5], [-4.3, 15.2], [-1.6, 15.2]], FPe = [[0.6, 15.2], [5.0, 15.2], [10.0, 12.1], [10.0, 8.5]];
  for (const l of [FPs, FPe]) for (let i = 0; i < l.length - 1; i++) slab(l[i], l[i + 1], LO, Y.front);
  slab([7.7, 8.5], [7.7, 4.8], LO, Y.front); slab([7.7, 4.8], [7.7, -5.0], LO, Y.hall); fan(L, [T.p(7.7, Y.front, 6.0), T.p(7.7, Y.front, 4.8), T.p(7.7, Y.hall, 4.8)], GRANITE);
  slab([-6.3, 4.8], [-6.3, 8.5], LO, Y.front); slab([-6.3, -8.0], [-6.3, 4.8], LO, Y.hall); fan(L, [T.p(-6.3, Y.front, 4.8), T.p(-6.3, Y.front, 6.0), T.p(-6.3, Y.hall, 4.8)], GRANITE);

  // ---------------------------------------------------------------- 階梯
  const tread = (x0, x1, z0, z1, y, c = ORG) => flat(P, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], y, c); // 水平一塊
  // 直的一段：從 z0（最上面那一階的前緣）往 dir 方向下去，n 階（含最上面到第一階那個落差），左右 x0..x1
  const flight = (x0, x1, z0, dir, yT, yB, n0, dp, c = ORG, nose = NOSE) => { const h = (yT - yB) / n0; for (let i = 0; i < n0; i++) { const z = z0 + dir * dp * i, y1 = yT - h * i, y0 = y1 - h, a = dir > 0 ? [x0, z] : [x1, z], b = dir > 0 ? [x1, z] : [x0, z]; Q(P, a, b, y0, y1, c, 0.84); if (i < n0 - 1) { const z2 = z + dir * dp; tread(x0, x1, Math.min(z, z2), Math.max(z, z2), y0, shade(c, 0.98 + 0.04 * (i % 2))); if (nose) flat(n, [[x0, Math.max(z2, z2 - dir * 0.07)], [x1, Math.max(z2, z2 - dir * 0.07)], [x1, Math.min(z2, z2 - dir * 0.07)], [x0, Math.min(z2, z2 - dir * 0.07)]], y0 + 0.013, nose); } } };
  // 正面缺口（對著不鏽鋼香爐）、兩側往後下去的小階梯
  flight(-1.6, 0.6, 15.2, 1, Y.front, Y.low, 5, 0.25); flight(7.7, 9.95, 8.5, -1, Y.front, Y.low, 6, 0.35); flight(-7.95, -6.3, 8.5, -1, Y.front, Y.low, 6, 0.35);
  // 斜欄杆底下的側牆（三角形）：兩面都畫。a = 上端 [x, z]、b = 下端
  const cheek = (a, b, yT, yB, t = 0.095) => { const { G, w } = edge(a, b); for (const s of [1, -1]) { const q = [G.p(0, yB - 0.2, s * t), G.p(w, yB - 0.2, s * t), G.p(w, yB + 0.02, s * t), G.p(0, yT, s * t)]; fan(L, s > 0 ? q : q.reverse(), GRANITE, 0.98); } fan(L, [G.p(0, yT, t), G.p(w, yB + 0.02, t), G.p(w, yB + 0.02, -t), G.p(0, yT, -t)], STONE); fan(L, [G.p(w, yB - 0.2, t), G.p(w, yB - 0.2, -t), G.p(w, yB + 0.02, -t), G.p(w, yB + 0.02, t)], STONE); };
  const slope = (a, b, yT, yB) => { cheek(a, b, yT, yB); rail([[...a, yT], [...b, yB]], { a: false, one: 1 }); drum(b[0], b[1], yB, [b[0] - a[0], b[1] - a[1]]); };
  slope([-1.7, 15.2], [-1.7, 16.36], Y.front, Y.low); slope([0.7, 15.2], [0.7, 16.36], Y.front, Y.low); slope([10.02, 8.5], [10.02, 6.75], Y.front, Y.low); slope([-8.02, 8.5], [-8.02, 6.75], Y.front, Y.low);
  // 走道 4 階
  for (const [x0, x1] of [[4.5, 7.7], [-6.3, -4.5]]) flight(x0, x1, 4.8, 1, Y.hall, Y.front, 4, 0.3);
  // 拜亭台座：前緣兩邊和左右側面（紅陶磚）
  const riser = (a, b, y0, y1, c = shade(ORG, 0.86)) => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), N = Math.max(1, Math.round(w / 0.42)); for (let i = 0; i < N; i++) Q(P, [lerp(a[0], b[0], i / N), lerp(a[1], b[1], i / N)], [lerp(a[0], b[0], (i + 1) / N), lerp(a[1], b[1], (i + 1) / N)], y0, y1, c, 0.95 + 0.09 * (i % 2)); };
  riser([-4.5, 8.5], [-2.2, 8.5], Y.front - 0.05, Y.hall); riser([2.2, 8.5], [4.5, 8.5], Y.front - 0.05, Y.hall); riser([4.5, 8.5], [4.5, 4.8], Y.front - 0.05, Y.hall); riser([-4.5, 4.8], [-4.5, 8.5], Y.front - 0.05, Y.hall); pave(rect(-4.5, 4.5, 8.4, 8.5), Y.hall, 0.42, ORG);
  // 弧形階梯：圓心 (0, 8.4)，一圈一圈往下
  const AR = [2.3, 2.67, 3.04, 3.41], AZ = 8.4;
  { const SG2 = 26, at = (R, i) => { const a = Math.PI * (1 - i / SG2); return [Math.cos(a) * R, AZ + Math.sin(a) * R]; }, h = (Y.hall - Y.front) / 4;
    for (let k = 0; k < 4; k++) for (let i = 0; i < SG2; i++) { const y1 = Y.hall - h * k; Q(P, at(AR[k], i), at(AR[k], i + 1), y1 - h, y1, shade(ORG, 0.86), 0.9 + 0.16 * (i % 2)); if (k < 3) flat(P, [at(AR[k + 1], i), at(AR[k + 1], i + 1), at(AR[k], i + 1), at(AR[k], i)], y1 - h, ORG, 0.98 + 0.04 * (i % 2)); flat(n, [at(AR[k] - 0.005, i), at(AR[k] - 0.005, i + 1), at(AR[k] - 0.08, i + 1), at(AR[k] - 0.08, i)], y1 + 0.013, NOSE); }
    pave(Array.from({ length: SG2 + 1 }, (_, i) => at(AR[0], i)), Y.hall, 0.42, ORG); }
  // 大階梯：山門院子 → 下層平台，12 階。兩邊是紅磚牆，牆頂上是平的石欄杆，另外有不鏽鋼扶手
  flight(GS.x0, GS.x1, GS.zT, -1, Y.low, Y.court, GS.n, (GS.zT - GS.zB) / GS.n);
  const red2 = shade(RED, 1.03); bw(A.brick, [GS.x0, GS.zT], [GS.x0, GS.zB - 0.25], Y.court - 0.02, Y.low, S, red2); bw(A.brick, [GS.x1, -5.6], [GS.x1, GS.zT], Y.court - 0.02, Y.low, S, red2);
  // 右邊的牆到欄杆轉彎的地方為止，最後幾階旁邊收一段矮牆
  Q(P, [17.0, -5.6], [GS.x1, -5.6], Y.court - 0.1, Y.low, REDP); { const c = STONE; T.box(L, GS.x1 - 0.02, GS.x1 + 0.18, Y.court - 0.05, 1.28, -7.0, -5.6, REDP, 'lrbt', 0); drum(GS.x1 + 0.09, -6.95, Y.court, [0, -1]); post(GS.x1 + 0.09, -6.95, Y.court); }
  // 院子北邊、西邊的擋土牆：紅牆、上面石欄杆；正對山門那一面有一塊松鶴圖（自己設計的淺浮雕）
  Q(P, [GS.x0, -7.35], [9.6, -7.35], Y.court - 0.1, Y.low, REDP, 0.95); Q(P, [9.6, -7.35], [9.6, -15.0], Y.court - 0.1, Y.low, REDP);
  for (const [a, b] of [[[GS.x0, -7.35], [9.6, -7.35]], [[9.6, -7.35], [9.6, -14.6]]]) { const { G, w } = edge(a, b); G.box(P, 0, w, Y.low - 0.1, Y.low - 0.013, -0.02, 0.05, C('#7a2320'), 'ftd', 0); }
  { const { G } = edge([9.6, -10.3], [9.6, -13.1]), y0 = 0.95, y1 = 2.22, w = 2.8, sky = C('#7fb4d8'), g = C('#2f7d52'), bk = C('#7a5136'), wh = C('#f4f3ec');
    G.box(P, -0.07, w + 0.07, y0 - 0.07, y1 + 0.07, 0, 0.04, C('#c9a24a'), 'flrtd', 0); G.box(P, 0, w, y0, y1, 0.02, 0.055, sky, 'f', 0);
    dome(n, G, 0.5, y0 + 0.02, 0.055, 0.5, 0.32, 0.05, C('#5b8f6a')); dome(n, G, 2.2, y0 + 0.02, 0.055, 0.6, 0.26, 0.05, C('#4f86b0')); dome(n, G, 2.45, y1 - 0.25, 0.055, 0.17, 0.17, 0.05, C('#e2502e'));
    fin(n, G, [[0.35, y0 + 0.15, 0.06], [0.5, y0 + 0.6, 0.06], [0.95, y0 + 0.85, 0.06], [1.6, y0 + 0.95, 0.06]], (t) => 0.08 - t * 0.04, () => 0.05, bk); fin(n, G, [[0.5, y0 + 0.6, 0.06], [0.3, y0 + 0.9, 0.06], [0.45, y0 + 1.1, 0.06]], () => 0.04, () => 0.04, bk);
    for (const [x, y, s] of [[0.3, 0.98, 0.2], [0.62, 1.08, 0.24], [0.95, 0.92, 0.22], [1.28, 1.02, 0.2], [1.62, 0.96, 0.18], [0.78, 0.7, 0.14]]) dome(n, G, x, y0 + y, 0.07, s, s * 0.42, 0.07, g, { seg: 7 });
    for (const [x, y, e] of [[1.75, 0.5, 1], [2.25, 0.68, -1]]) flip(n, e < 0, (B) => { const H = { p: (u, v, z) => G.p(x + e * u, y0 + y + v, z) }; dome(B, H, 0, 0, 0.06, 0.17, 0.08, 0.06, wh); fin(B, H, [[0.12, 0.03, 0.08], [0.25, 0.14, 0.08], [0.33, 0.1, 0.08], [0.44, 0.07, 0.07]], () => 0.025, () => 0.03, wh); fin(B, H, [[0, 0.02, 0.1], [-0.12, 0.22, 0.1], [-0.3, 0.32, 0.07]], () => 0.08, () => 0.03, wh); fin(B, H, [[-0.12, 0, 0.08], [-0.34, -0.04, 0.07]], () => 0.05, () => 0.03, C('#20242a')); fin(B, H, [[-0.05, -0.06, 0.07], [-0.2, -0.24, 0.07]], () => 0.012, () => 0.02, C('#c25a3a')); }); }
  // 平台的背面和側面往下做到 -1（慈善會後面、戲台旁邊）
  Q(P, [9.6, -15.0], [9.3, -15.0], -1, Y.low, REDP); Q(P, [9.3, -15.0], [9.3, -24], -1, Y.low, REDP, 0.9); Q(P, [9.3, -24], [5.4, -24], -1, Y.low, REDP, 0.8); Q(P, [5.4, -24], [5.4, -14], -1, Y.low, REDP, 0.8);
  { const e = [-13.2, -7.25]; Q(S, e, W[0], 0.3, 1.1, shade(RED, 1.03), 0.8, cell(A.brick)); Q(P, e, W[0], 1.1, Y.low, REDP, 0.9); Q(P, e, W[0], -1, 0.3, REDP, 0.8); }
  Q(P, [-5.6, -13], [-7.3, -13], -1, Y.low, REDP, 0.8);
  Q(P, W[BAYS], [W[BAYS][0], -5.6], -1, Y.low, REDP);   // 再往外、接到山門的紅牆墩是 tpk_gate.js 的
  // 院子地面朝街的那一面、門口一階紅陶磚
  Q(P, [16.95, -5.6], [16.95, -7.35], -1, Y.court, C('#8d8a82'), 0.8); Q(P, [16.95, -7.35], [17.02, -8.91], -1, Y.court, C('#8d8a82'), 0.8); Q(P, [17.1, -13.52], [17.12, -15.0], -1, Y.court, C('#8d8a82'), 0.8); riser([17.0, -8.91], [17.08, -13.52], 0.28, Y.court);
  { const q = [[17.02, -8.91], [18.02, -8.89], [18.1, -13.5], [17.1, -13.52]]; pave(q, 0.3, 0.42, ORG); riser(q[1], q[2], -1, 0.3); Q(P, q[0], q[1], -1, 0.3, ORG, 0.8); Q(P, q[2], q[3], -1, 0.3, ORG, 0.8); }

  // ---------------------------------------------------------------- 後面的紅漆窄階梯：下層平台 → 主殿後面
  { const x0 = 5.1, x1 = 7.7, z0 = -6.3, z1 = -5.0, N = 9, h = (Y.hall - Y.low) / N, dp = (x1 - x0) / (N - 1 + 0.35), c = C('#a83a30'), rl = C('#b03228');
    for (let i = 0; i < N; i++) { const x = x0 + dp * i, y1 = Y.hall - h * i; Q(P, [x, z1], [x, z0], y1 - h, y1, c, 0.8); if (i < N - 1) flat(P, [[x, z1], [x + dp, z1], [x + dp, z0], [x, z0]], y1 - h, c, 1.05); }
    Q(P, [x0, z0], [7.0, z0], Y.low - 0.2, Y.hall, REDP, 0.9); Q(P, [7.7, z1], [x0, z1], Y.low - 0.2, Y.hall, REDP, 0.7); Q(L, [7.0, z0], [7.0, -8.0], LO, Y.hall, GRANITE); Q(P, [7.7, z0], [7.0, z0], Y.low - 0.2, Y.hall, REDP);
    T.box(P, 7.0, 7.7, Y.low - 0.2, Y.hall, z0 - 0.08, z0, REDP, 'fbrt', 0);
    // 紅色矮牆和鐵欄杆
    for (const [a, b] of [[[7.62, -4.92], [x0, -4.92]], [[x0, -6.38], [7.62, -6.38]], [[7.0, -6.4], [7.0, -8.0]]]) { const { G, w } = edge(a, b); for (const y of [0.45, 0.95]) G.box(n, 0, w, Y.hall + y - 0.03, Y.hall + y + 0.03, -0.03, 0.03, rl, 'fbtd', 0); const q = Math.max(1, Math.round(w / 0.9)); for (let i = 0; i <= q; i++) G.box(n, w * i / q - 0.025, w * i / q + 0.025, Y.hall, Y.hall + 0.98, -0.025, 0.025, rl, 'fblr', 0); }
    T.box(P, 7.55, 7.86, Y.low, Y.hall + 1.0, -4.98, -4.62, REDP, 'fblrt', 0); }

  // ---------------------------------------------------------------- 平台上的欄杆
  const fy = Y.front, hy = Y.hall, ly = Y.low;
  rail([[-1.7, 15.08, fy], [-4.25, 15.08, fy], [-7.38, 11.46, fy], [-7.85, 8.62, fy]]); rail([[0.7, 15.08, fy], [4.96, 15.08, fy], [9.88, 12.04, fy], [9.9, 8.62, fy]]);
  rail([[7.56, 8.38, fy], [7.56, 6.1, fy]]); bay([7.56, 6.1, fy], [7.56, 4.7, hy]); rail([[7.56, 4.7, hy], [7.56, -4.5, hy]]);
  rail([[-6.16, 6.1, fy], [-6.16, 8.38, fy]]); bay([-6.16, 4.7, hy], [-6.16, 6.1, fy]); rail([[-6.16, -7.3, hy], [-6.16, 4.7, hy]]);
  // 大階梯兩側、院子上面、九龍壁西南端轉回來
  rail([[GS.x0 - 0.13, GS.zT - 0.05, ly], [GS.x0 - 0.13, -7.2, ly], [9.75, -7.2, ly], [9.75, -14.45, ly]]);
  rail([[RL[BAYS][0], RL[BAYS][1], ly], [GS.x1 + 0.14, -5.46, ly], [GS.x1 + 0.14, GS.zT - 0.05, ly], [RL[BAYS][0] - 0.03, GS.zT - 0.05, ly]], { a: false, b: false });
  { const st = C('#b9bfc1'); for (const [x, y0] of [[GS.x0 + 0.13, 0], [GS.x1 - 0.13, 0]]) { const a = [x, Y.low + 0.88, GS.zT - 0.1], b = [x, Y.court + 0.95, -7.0], e = x > 14 ? 0.7 : 1, q = a.map((v, i) => lerp(v, b[i], e)); tube(n, T, [a, q], 0.028, st, 6); for (const t of [0, 0.5, 1]) { const p = a.map((v, i) => lerp(v, q[i], t)); tube(n, T, [[p[0], p[1] - 0.94, p[2]], p], 0.022, st, 5); } } }
  // 封起來的地方：後棚和慈善會中間、戲台和主殿台中間（紅鐵柵）
  const grille = (a, b, y, h) => { const { G, w } = edge(a, b), c = C('#a52a26'), N = Math.round(w / 0.13); for (const v of [0.12, h * 0.55, h - 0.06]) G.box(n, 0, w, y + v, y + v + 0.045, -0.02, 0.02, c, 'fbtd', 0); for (let i = 0; i <= N; i++) G.box(n, w * i / N - 0.012, w * i / N + 0.012, y, y + h, -0.012, 0.012, c, 'fb', 0); for (const x of [0, w]) G.box(P, x - 0.05, x + 0.05, y, y + h + 0.1, -0.05, 0.05, c, 'fblrt', 0); };
  grille([6.45, -8.2], [9.65, -8.2], ly, 1.9); grille([-7.0, -1.1], [-6.35, -1.1], ly, 1.9); grille([-13.75, -1.15], [-12.85, -1.15], ly, 1.5);
  // 拜亭前面兩側的不鏽鋼欄杆
  { const st = C('#bcc2c4'); for (const s of [-1, 1]) for (const [a, b] of [[[s * 4.38, 8.36], [s * 2.55, 8.36]], [[s * 4.38, 8.36], [s * 4.38, 6.3]]]) { for (const v of [0.5, 0.95]) tube(n, T, [[a[0], hy + v, a[1]], [b[0], hy + v, b[1]]], 0.024, st, 5, 1, false); for (const t of [0, 1]) { const p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; tube(n, T, [[p[0], hy, p[1]], [p[0], hy + 0.96, p[1]]], 0.026, st, 5, 1, false); } } }

  // ---------------------------------------------------------------- 點景：石椅、盆栽、旗桿
  const solid = (x, z, q, y0, h = 1.9) => site.solid(x - q, x + q, z - q, z + q, y0 - 0.4, y0 + h, T);
  const bench = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a), p = T.p(x, 0, z), t = [T.tx * c + T.nx * s, T.tz * c + T.nz * s], G = new Frame(p[0], p[2], t[0], t[1], -t[1], t[0]), k = C('#b6a29c'), y = fy; // 椅背在 -z
    G.box(n, -0.72, 0.72, y + 0.4, y + 0.49, -0.2, 0.24, k, 'fblrtd', 0); for (const e of [-0.5, 0.5]) { G.box(n, e - 0.09, e + 0.09, y, y + 0.4, -0.15, 0.16, shade(k, 0.9), 'fblr', 0); fan(n, [G.p(e - 0.06, y + 0.45, -0.18), G.p(e + 0.06, y + 0.45, -0.18), G.p(e + 0.06, y + 0.9, -0.32), G.p(e - 0.06, y + 0.9, -0.32)], k); fan(n, [G.p(e + 0.06, y + 0.4, -0.24), G.p(e - 0.06, y + 0.4, -0.24), G.p(e - 0.06, y + 0.9, -0.4), G.p(e + 0.06, y + 0.9, -0.4)], k, 0.8); }
    const q = (u, v, w) => G.p(u, y + v, w); fan(n, [q(-0.72, 0.62, -0.23), q(0.72, 0.62, -0.23), q(0.72, 0.92, -0.32), q(-0.72, 0.92, -0.32)], k, 1.04); fan(n, [q(0.72, 0.62, -0.31), q(-0.72, 0.62, -0.31), q(-0.72, 0.92, -0.4), q(0.72, 0.92, -0.4)], k, 0.85); fan(n, [q(-0.72, 0.92, -0.32), q(0.72, 0.92, -0.32), q(0.72, 0.92, -0.4), q(-0.72, 0.92, -0.4)], k); fan(n, [q(-0.72, 0.62, -0.31), q(0.72, 0.62, -0.31), q(0.72, 0.62, -0.23), q(-0.72, 0.62, -0.23)], k, 0.6);
    for (const e of [-1, 1]) { const f = [q(e * 0.72, 0.62, -0.23), q(e * 0.72, 0.62, -0.31), q(e * 0.72, 0.92, -0.4), q(e * 0.72, 0.92, -0.32)]; fan(n, e > 0 ? f : f.reverse(), k, 0.9); }
    const e = [[-0.72, -0.4], [0.72, -0.4], [0.72, 0.24], [-0.72, 0.24]].map(([u, w]) => G.p(u, 0, w)), by = kit.baseY || 0; for (let i = 0; i < 4; i++) kit.world.addSeg(e[i][0], e[i][2], e[(i + 1) % 4][0], e[(i + 1) % 4][2], false, y - 0.5 + by, y + 0.55 + by); };
  bench(-3.1, 14.5, Math.PI); bench(2.7, 14.5, Math.PI); bench(6.9, 13.35, Math.PI + 0.555); bench(9.25, 10.9, -Math.PI / 2); bench(-5.4, 12.95, Math.PI - 0.84); bench(7.2, 7.35, -Math.PI / 2);
  const pot = (x, z, y, R, h, c, B = n) => { cyl(B, T, x, z, R * 0.72, R, y, y + h, c, { seg: 7, m: 0, k0: 0.8 }); cyl(B, T, x, z, R * 1.1, R * 1.1, y + h - 0.07, y + h, c, { seg: 7, m: 0 }); cyl(B, T, x, z, R * 1.1, 0.02, y + h - 0.01, y + h - 0.03, C('#4a3426'), { seg: 7, m: 0 }); };
  const leafT = (B, a, b, c, col, k) => fan(B, [a, b, c].map((p) => T.p(p[0], p[1], p[2])), col, k);
  // 黃椰子：一根一根拱出去的羽狀葉，兩邊排小葉
  const palm = (x, z, y, H, N, seed, B, big = 1) => { const q = rng(seed), cols = ['#8fae35', '#b9bd3a', '#6f9630', '#cfc447'].map(C); for (let i = 0; i < N; i++) { const a = i / N * TAU + q() * 0.5, up = i % 3 === 0 ? 0.45 : 1, L1 = (0.8 + q() * 0.35) * big * up, h = H * (0.7 + q() * 0.3) * (2 - up) ** 0.4, c = cols[Math.floor(q() * 4)], X = Math.cos(a), Z = Math.sin(a), at = (t) => [x + X * L1 * t * t + X * 0.1 * t, y + h * (1.35 * t - 0.62 * t * t * t), z + Z * L1 * t * t + Z * 0.1 * t], M = 8, w = 0.018;
    for (let k = 0; k < M; k++) { const t = 0.36 + 0.62 * k / (M - 1), p = at(t), p2 = at(t + 0.035), l = (0.42 - 0.24 * Math.abs(t - 0.6)) * big, d = -0.18 - 0.25 * t; for (const s of [-1, 1]) { const f = 0.62, v = [X * f - Z * s * 0.78, d, Z * f + X * s * 0.78]; leafT(B, p, p2, [p2[0] + v[0] * l, p2[1] + v[1] * l, p2[2] + v[2] * l], c, 0.84 + 0.26 * q()); } }
    const b0 = [x, y, z], m = at(0.5), e = at(1); leafT(B, [b0[0] - Z * w, b0[1], b0[2] + X * w], [b0[0] + Z * w, b0[1], b0[2] - X * w], m, C('#a8a63e'), 0.9); leafT(B, [m[0] - Z * w, m[1], m[2] + X * w], [m[0] + Z * w, m[1], m[2] - X * w], e, C('#a8a63e'), 0.9); } };
  // 一團葉子：五邊的小球（平滑法線）
  const tuft = (B, x, y, z, r, ry, col) => { const V = [T.p(x, y + ry, z)], I = []; for (const [h, k, o] of [[0.45, 0.88, 0], [-0.4, 0.92, 0.5]]) for (let i = 0; i < 5; i++) { const a = -TAU * (i + o) / 5; V.push(T.p(x + Math.cos(a) * r * k, y + ry * h, z + Math.sin(a) * r * k)); } V.push(T.p(x, y - ry, z)); for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; I.push(0, 1 + i, 1 + j, 1 + i, 6 + i, 1 + j, 1 + j, 6 + i, 6 + j, 11, 6 + j, 6 + i); } mesh(B, V, I, col); };
  // 圓圓的灌木、羅漢松（一層一層的葉團）、紅鐵樹
  const bush = (x, z, y, R, seed, B = n) => { const q = rng(seed), c = ['#2f5529', '#274a23', '#3b6430', '#223f20'].map(C); for (let i = 0; i < 8; i++) { const a = i * 2.4 + seed, d = i ? R * 0.44 : 0; tuft(B, x + Math.cos(a) * d, y + R * (i ? 0.42 + (i % 3) * 0.33 : 1.3), z + Math.sin(a) * d, R * (0.48 + q() * 0.12), R * 0.38, c[i % 4]); } };
  const pine = (x, z, y, H, seed, B = n) => { const q = rng(seed), c = ['#2f5a34', '#3a6a3a', '#28502f'].map(C), tr = [[x, y, z], [x + 0.12, y + H * 0.35, z + 0.05], [x - 0.08, y + H * 0.68, z - 0.04], [x + 0.03, y + H * 0.95, z]]; tube(B, T, tr, (t) => 0.06 - t * 0.035, C('#5d4632'), 4, 1, false); for (let i = 0; i < 6; i++) { const t = 0.36 + i * 0.115, a = i * 2.3 + q(), d = 0.4 * (1.15 - t) + 0.08; tuft(B, x + Math.cos(a) * d, y + H * t, z + Math.sin(a) * d, 0.36 * (1.3 - t * 0.7), 0.12, c[i % 3]); } tuft(B, x, y + H, z, 0.22, 0.16, c[1]); };
  const ti = (x, z, y, H, seed, B = na) => { const q = rng(seed), c = ['#a01f3c', '#c23450', '#7f1c34', '#5d6a30', '#d0506a'].map(C); for (let i = 0; i < 20; i++) { const a = i * 2.4, l = 0.54 - 0.2 * i / 20, h = y + H * (0.42 + 0.42 * i / 20), X = Math.cos(a), Z = Math.sin(a), p = [x + X * 0.02, h, z + Z * 0.02], m = [x + X * l * 0.55, h + 0.2 + 0.12 * i / 18, z + Z * l * 0.55], e = [x + X * l, h + 0.08 + 0.2 * i / 18, z + Z * l], w = 0.045, k = c[Math.floor(q() * 5)], A0 = [m[0] - Z * w, m[1], m[2] + X * w], B0 = [m[0] + Z * w, m[1], m[2] - X * w]; leafT(B, p, B0, A0, k, 1); leafT(B, A0, B0, e, k, 0.9); } tube(n, T, [[x, y, z], [x, y + H * 0.8, z]], 0.02, C('#6b5138'), 4, 1, false); };
  const brown = C('#5a3b2a'), dk = C('#3f3b38');
  for (const [i, z] of [3.4, 1.9, 0.4, -1.1, -2.6].entries()) { pot(8.35, z, ly, 0.27, 0.42, i % 2 ? brown : dk); bush(8.35, z, ly + 0.42, 0.5, 31 + i); solid(8.35, z, 0.24, ly); }                      // 主殿台牆邊一排
  for (const [i, [x, z]] of [[11.55, -3.1], [10.75, -4.9], [11.6, -6.35]].entries()) { pot(x, z, ly, 0.36, 0.5, i ? brown : C('#6d5a3c'), P); palm(x, z, ly + 0.45, 1.9, 13, 70 + i, i < 2 ? A2 : na, 1.15); solid(x, z, 0.33, ly); }   // 大階梯旁的黃椰子
  for (const [i, [x, z]] of [[8.95, 11.95], [4.95, 9.0]].entries()) { pot(x, z, fy, 0.27, 0.4, brown); palm(x, z, fy + 0.35, 1.35, 10, 80 + i, A2, 0.8); solid(x, z, 0.24, fy); }
  for (const [i, [x, z]] of [[-6.55, 11.7], [-1.95, 14.45], [4.35, 14.5]].entries()) { pot(x, z, fy, 0.25, 0.36, dk); pine(x, z, fy + 0.34, 1.5, 90 + i, i ? P : n); solid(x, z, 0.22, fy); }
  for (const [i, [x, z]] of [[-6.95, 3.3], [-6.95, 0.9]].entries()) { pot(x, z, ly, 0.27, 0.4, dk); pine(x, z, ly + 0.36, 1.75, 95 + i); solid(x, z, 0.24, ly); }
  for (const [i, [x, z]] of [[10.55, 9.8], [10.6, 11.0], [-12.1, 1.6]].entries()) { pot(x, z, ly, 0.24, 0.36, brown); ti(x, z, ly + 0.34, 1.2, 60 + i); solid(x, z, 0.21, ly); }
  // 旗桿：前平台兩側，素色三角旗（黃、紅）
  for (const [x, z, c, e] of [[-4.35, 14.7, C('#efc22e'), 1], [5.0, 14.65, C('#d23a30'), 1]]) {
    cyl(P, T, x, z, 0.035, 0.022, fy, 8.7, C('#c9cdce'), { seg: 6, m: 0 }); cyl(n, T, x, z, 0.11, 0.09, fy, fy + 0.14, STONE_D, { seg: 8, m: 0, top: true }); blob(n, T, x, 8.76, z, 0.055, C('#e2b53a'));
    const at = (t, s) => [x + e * 1.35 * t, 8.6 - 0.46 * (1 - s) * 2 * (1 - t) - t * 0.62 - 0.1 * t * t, z + 0.14 * Math.sin(t * 5.2) * t]; for (let i = 0; i < 5; i++) { const a = i / 5, b = (i + 1) / 5, q = [at(a, 0), at(b, 0), at(b, 1), at(a, 1)].map((p) => T.p(p[0], p[1], p[2])); fan(A2, i === 4 ? [q[0], q[1], q[3]] : q, c, 0.92 + 0.12 * (i % 2)); }
    site.solid(x - 0.09, x + 0.09, z - 0.09, z + 0.09, fy - 0.4, fy + 5, T);
  }

  ground(site, kit, { GS, FP, AR, AZ });
}

// ================================================================ 走得上去的高度、碰撞
function ground(site, kit, { GS, FP, AR, AZ }) {
  // line：實心的牆（人、車、鏡頭都擋）；rl：欄杆和矮花台（人、車擋，鏡頭看得過去——不然站在欄杆邊鏡頭會一直被頂進來）
  const by = kit.baseY || 0, wp = (p) => T.p(p[0], 0, p[1]), run = (tall) => (l, y0, y1) => { for (let i = 0; i < l.length - 1; i++) { const a = wp(l[i]), b = wp(l[i + 1]); kit.world.addSeg(a[0], a[2], b[0], b[2], tall, y0 + by, y1 + by); } }, line = run(true), rl = run(false);
  // 一道平台的邊：下面是牆（y0 到 y1）、上面是欄杆（擋到 y2），站在下面和站在上面的人都過不去
  const edgeOf = (l, y0, y1, y2) => { line(l, y0, y1); rl(l, y0, y2); };
  // ---- 街上這一層：花台外緣、沒有花台的那一段牆、壁畫牆、後面的外牆
  const f = W.findIndex((p) => p[1] > BD[0][1]);
  rl(BD, -2, 2.2); rl([W[f], BD[0]], -2, 2.2); rl([BD[BD.length - 1], [16.6, -5.7]], -2, 2.2); line(W, -2, 2.2); line([[-13.2, -7.25], W[0]], -2, 2.2);
  line([[9.3, -15], [9.3, -24], [5.4, -24], [5.5, -19.6]], -2, 2.2);
  // ---- 下層平台：外圈欄杆、轉回來的那幾段、封起來的地方
  const R = W.map((p, i) => off(p, WN[i], -0.17)); rl(R, 2.2, 4.8);
  const xL = GS.x0 - 0.02, xR = GS.x1 + 0.02;
  edgeOf([[xL, GS.zT], [xL, -7.35], [9.6, -7.35], [9.6, -15]], 0.2, 2.4, 4.8); rl([[xL, GS.zT + 0.06], [GS.x0 - 0.24, GS.zT + 0.06], [GS.x0 - 0.24, -7.1], [9.85, -7.1], [9.85, -8.2]], 2.2, 4.8);
  edgeOf([[xR, GS.zT], [xR, -5.6], [17.0, -5.6]], 0.2, 2.4, 4.8); rl([[xR, -5.6], [xR, -7.0]], 0.2, 2.2); rl([[xR, GS.zT + 0.05], [R[BAYS][0], GS.zT + 0.05]], 2.2, 4.8);
  rl([[6.4, -8.1], [9.75, -8.1]], 2.2, 4.8); rl([[-7.1, -1.02], [-6.2, -1.02]], 2.2, 4.8); rl([[-14.2, -1.05], [-12.7, -1.05]], 2.2, 4.8);
  rl([[16.95, -5.6], [16.98, -8.7]], -1, 2.2);   // 院子朝街的邊（門口留空）：山門的牆和門另外擋
  // ---- 前平台、主殿台的側牆 + 上面的欄杆
  const FT = 5.4, HT = 6.2, yf = Y.front - 0.1, yh = Y.hall - 0.1;
  for (const l of [[[-1.66, 15.2], [-4.3, 15.2], [-7.5, 11.5], [-8.0, 8.5]], [[0.66, 15.2], [5.0, 15.2], [10.0, 12.1], [10.0, 8.5]], [[7.7, 8.5], [7.7, 6.0]], [[-6.3, 8.5], [-6.3, 6.0]]]) edgeOf(l, 2.2, yf, FT);
  for (const l of [[[-8.0, 8.5], [-8.0, 6.2]], [[10.0, 8.5], [10.0, 6.2]], [[-1.72, 15.2], [-1.72, 16.95]], [[0.72, 15.2], [0.72, 16.95]]]) rl(l, 2.2, FT);   // 小階梯兩旁的斜欄杆
  edgeOf([[7.7, 6.0], [7.7, -5.0]], 2.2, yh, HT); edgeOf([[-6.3, 6.0], [-6.3, -7.6]], 2.2, yh, HT);
  // 拜亭台座的邊：從下面撞得到，上面有不鏽鋼欄杆
  for (const s of [-1, 1]) { rl([[s * 3.36, 8.5], [s * 4.5, 8.5], [s * 4.5, 4.8]], 3.0, HT); rl([[s * 2.5, 8.42], [s * 3.36, 8.42]], 4.0, HT); }
  // 後面的紅階梯兩側、後段平台的邊
  edgeOf([[7.7, -4.95], [5.1, -4.95]], 2.2, yh, HT); edgeOf([[5.1, -6.35], [7.7, -6.35], [7.0, -6.45], [7.0, -8.3]], 2.2, yh, HT);

  if (!kit.world.addGround) return;
  const base = by, hullW = W.map((p, i) => off(p, WN[i], 0)), inside = (x, z) => { let c = false; const P = hullW.concat([[xR, -7.25], [-13.2, -7.25]]); for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const inFP = (x, z) => { for (let i = 0; i < FP.length; i++) { const a = FP[i], b = FP[(i + 1) % FP.length]; if ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) > 1e-6) return false; } return true; };
  // 斜坡：從 a（最下面那個踢面再往外一階，高 y0）到 b（最上面那個踢面，高 y1），共 n 階——剛好沿著每一階的前緣。steps：一階一階
  const ramp = (v, a, b, y0, y1, n, steps) => { const t = clamp((v - a) / (b - a), 0, 1); return lerp(y0, y1, steps ? Math.floor(t * n + 1e-6) / n : t); };
  const H = (x, z, steps) => {
    // 主殿台、拜亭、走道、後段
    if (x >= -6.35 && x <= 7.75 && z >= -8.0 && z <= 8.5) {
      if (Math.abs(x) <= 4.5 || z <= 4.8) {
        if (x > 5.1 && z < -5.0 && z > -6.3) return ramp(x, 7.9, 5.1, Y.low, Y.hall, 9, steps);
        if (!(x > 7.0 && z < -6.3)) return Y.hall;
      } else return z < 6.0 ? ramp(z, 6.0, 4.8, Y.front, Y.hall, 4, steps) : Y.front;
    }
    if (z >= AZ) { const d = Math.hypot(x, z - AZ); if (d < AR[0]) return Y.hall; if (d < AR[3] + 0.37) { if (!steps) return ramp(d, AR[3] + 0.37, AR[0], Y.front, Y.hall, 4); let k = 0; while (k < 4 && d > AR[k]) k++; return Y.hall - (Y.hall - Y.front) * k / 4; } }
    if (inFP(x, z)) return Y.front;
    // 三個小階梯
    if (x > -1.7 && x < 0.7 && z >= 15.2 && z < 16.45) return ramp(z, 16.45, 15.2, Y.low, Y.front, 5, steps);
    if (x > 7.7 && x < 10.05 && z > 6.4 && z <= 8.5) return ramp(z, 6.4, 8.5, Y.low, Y.front, 6, steps);
    if (x > -8.05 && x < -6.3 && z > 6.4 && z <= 8.5) return ramp(z, 6.4, 8.5, Y.low, Y.front, 6, steps);
    // 大階梯、院子、門口踏階
    if (x >= GS.x0 - 0.02 && x <= xR && z <= GS.zT && z > -7.35) return ramp(z, GS.zB, GS.zT, Y.court, Y.low, GS.n, steps);
    if (x >= 9.6 && x <= 17.1 && z >= -15 && z <= -7.35) { if (x <= 17.02) return Y.court; }
    else if (x > xR && x <= 16.95 && z < -5.6 && z > -7.4) return Y.court;
    if (x > 17.0 && x <= 18.12 && z < -8.89 && z > -13.52) return steps ? (x < 17.07 ? Y.court : 0.3) : ramp(x, 18.12, 17.02, 0, Y.court, 2);
    // 下層平台
    if (inside(x, z) || (x > 5.4 && x < 9.6 && z > -24 && z <= -7)) return Y.low;
    return -1e9;
  };
  kit.world.addGround((X, Z, py, steps) => {
    const dx = X - T.ax, dz = Z - T.az; if (dx * dx + dz * dz > 900) return -1e9;
    const h = H(dx * T.tx + dz * T.tz, dx * T.nx + dz * T.nz, steps) + base; return h <= py + 1.3 ? h : -1e9;
  });
}
