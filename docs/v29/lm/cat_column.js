// 貓柱（Tugu Kucing，浮羅岸路口安全島上的那一根）：石頭墩子、藍灰色的台座，四個角各坐一隻白貓（舉起一隻前掌），
// 中間圓鼓形的柱座、刻著達雅風格回紋的灰色圓柱、柱頭一圈綠葉和大紅花、四角金色卷草托著金色飄帶，最上面是藍色的城堡方塊。
// 參考：/home/claude/refs/landmarks/cat_column_streetview.png（白貓在四個角、面朝對角線外側，是照這張照片）
import { C, shade, Frame, fan, box, cyl, lathe, rod, crenels, rectWalls } from '../lmkit.js';
const THREE = window.THREE, TAU = Math.PI * 2;

// ---------------------------------------------------------------- 小工具
// 從 F 的 (x, z) 開一個轉了 a 弧度的子座標（0 = 同方向，π/2 = 正面朝 +x）
export const turn = (F, x, z, a) => { const p = F.p(x, 0, z), c = Math.cos(a), s = Math.sin(a); return new Frame(p[0], p[2], F.tx * c - F.nx * s, F.tz * c - F.nz * s, F.nx * c + F.tx * s, F.nz * c + F.tz * s); };
// 平滑的蒙皮：一串橢圓斷面 { c 中心, a, b 兩個半徑向量 }（a × b 要朝著下一個斷面），法線用相鄰的面平均。半徑 0 就收成尖的
export function skin(B, F, rings, seg, col, k = 1) {
  const n = rings.length, V = [], N = [], id = (i, j) => i * seg + (j % seg);
  for (const r of rings) for (let j = 0; j < seg; j++) { const t = TAU * j / seg, c = Math.cos(t), s = Math.sin(t); V.push(F.p(r.c[0] + r.a[0] * c + r.b[0] * s, r.c[1] + r.a[1] * c + r.b[1] * s, r.c[2] + r.a[2] * c + r.b[2] * s)); N.push([0, 0, 0]); }
  const tip = rings.map((r) => Math.hypot(...r.a) < 1e-5), tris = [];
  const add = (a, b, c) => {
    const p = V[a], q = V[b], r = V[c], u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const i of [a, b, c]) for (let e = 0; e < 3; e++) N[i][e] += m[e];
    tris.push(a, b, c);
  };
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = id(i, j), b = id(i, j + 1), c = id(i + 1, j + 1), d = id(i + 1, j); if (!tip[i]) add(a, b, tip[i + 1] ? d : c); if (!tip[i + 1]) add(a, c, d); }
  tip.forEach((t, i) => { if (!t) return; const s = [0, 0, 0]; for (let j = 0; j < seg; j++) for (let e = 0; e < 3; e++) s[e] += N[id(i, j)][e]; for (let j = 0; j < seg; j++) N[id(i, j)] = s; });
  const s0 = B.p.length / 3;
  V.forEach((p, i) => { const m = N[i], l = Math.hypot(...m) || 1, kk = typeof k === 'function' ? k(Math.floor(i / seg)) : k; B.p.push(...p); B.n.push(m[0] / l, m[1] / l, m[2] / l); B.c.push(col.r * kk, col.g * kk, col.b * kk); B.u.push(0, 0); });
  for (const t of tris) B.i.push(s0 + t);
}
// 橢圓球（nz 圈、沿 z 切片）
export const ball = (B, F, x, y, z, rx, ry, rz, col, seg = 8, nr = 4, k = 1) => { const R = []; for (let i = 0; i <= nr; i++) { const t = Math.PI * i / nr, s = i === 0 || i === nr ? 0 : Math.sin(t); R.push({ c: [x, y, z - Math.cos(t) * rz], a: [rx * s, 0, 0], b: [0, ry * s, 0] }); } skin(B, F, R, seg, col, k); };
// 沿著折線的平滑圓管：pts [x, y, z, 半徑]
export function pipe(B, F, pts, seg, col, k = 1) {
  const n = pts.length; let U = null;
  skin(B, F, pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, T = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l];
    const ref = U || (Math.abs(T[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0]), d = ref[0] * T[0] + ref[1] * T[1] + ref[2] * T[2];
    U = [ref[0] - T[0] * d, ref[1] - T[1] * d, ref[2] - T[2] * d]; const ul = Math.hypot(...U) || 1; U = U.map((v) => v / ul);
    const V = [T[1] * U[2] - T[2] * U[1], T[2] * U[0] - T[0] * U[2], T[0] * U[1] - T[1] * U[0]];
    return { c: p, a: U.map((v) => v * p[3]), b: V.map((v) => v * p[3]) };
  }), seg, col, k);
}
// 牆面上的一片剪影浮雕：pts 逆時針 [x, y]（可以是凹的），從 z 凸到 z + d
export function plate(B, G, pts, z, d, col, side = true) {
  const v = pts.map((p) => new THREE.Vector2(p[0], p[1]));
  for (const t of THREE.ShapeUtils.triangulateShape(v, [])) fan(B, t.map((i) => G.p(pts[i][0], pts[i][1], z + d)), col, 1);
  if (side) pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; fan(B, [G.p(a[0], a[1], z), G.p(b[0], b[1], z), G.p(b[0], b[1], z + d), G.p(a[0], a[1], z + d)], col, 0.65); });
}

// ---------------------------------------------------------------- 白貓（約 1.15 公尺高，臉朝 +z；side = 1 舉右邊（+x）的前掌、-1 舉左邊）
export function cat(K, N, F, Y, side, w, pal) {
  const S = (y, z, rx, rz) => ({ c: [0, Y + y, z], a: [0, 0, rz], b: [rx, 0, 0] });
  // 身體：屁股大、往上收到脖子，背是一道往前彎的弧線
  skin(K, F, [S(0, -0.16, 0.195, 0.23), S(0.16, -0.16, 0.218, 0.25), S(0.4, -0.075, 0.185, 0.205), S(0.54, -0.005, 0.16, 0.175), S(0.66, 0.045, 0.125, 0.14), S(0.76, 0.075, 0.095, 0.105), S(0.88, 0.09, 0.085, 0.09)], 8, w, (i) => 0.86 + 0.023 * i);
  // 頭：圓圓的，前面有小小的口鼻
  const H = (z, rx, ry, dy = 0) => ({ c: [0, Y + 0.905 + dy, z], a: [rx, 0, 0], b: [0, ry, 0] });
  skin(K, F, [H(-0.04, 0, 0), H(0.0, 0.1, 0.09), H(0.055, 0.14, 0.123), H(0.12, 0.146, 0.125), H(0.185, 0.125, 0.104, -0.008), H(0.225, 0.082, 0.066, -0.028), H(0.27, 0.058, 0.044, -0.038), H(0.29, 0, 0, -0.034)], 10, w);
  for (const s of [-1, 1]) {
    // 耳朵：高高的三角形，往外斜一點；前面是粉紅色的耳窩
    const b = [[s * 0.03, 0.995, 0.125], [s * 0.14, 0.94, 0.125], [s * 0.09, 0.96, 0.03]].map((p) => [p[0], Y + p[1], p[2]]), t = [s * 0.128, Y + 1.165, 0.085];
    const tri = (a, c, d, col, k) => fan(K, (s > 0 ? [a, c, d] : [c, a, d]).map((p) => F.p(...p)), col, k);
    tri(b[0], b[1], t, w, 1); tri(b[1], b[2], t, w, 0.95); tri(b[2], b[0], t, w, 0.9);
    const m = [0, 1, 2].map((e) => (b[0][e] + b[1][e] + t[e]) / 3), q = (p, f = 0.62) => [m[0] + (p[0] - m[0]) * f, m[1] + (p[1] - m[1]) * f, m[2] + (p[2] - m[2]) * f + 0.012];
    fan(N, (s > 0 ? [q(b[0]), q(b[1]), q(t)] : [q(b[1]), q(b[0]), q(t)]).map((p) => F.p(...p)), pal.pink, 0.95);
    // 眼睛：杏仁形，貼在臉上
    ball(K, F, s * 0.068, Y + 0.925, 0.2, 0.032, 0.026, 0.017, pal.eye, 6, 2);
    // 大腿、後腳
    ball(K, F, s * 0.165, Y + 0.17, -0.09, 0.095, 0.17, 0.205, w, 8, 4, 0.95);
    ball(K, F, s * 0.185, Y + 0.042, 0.1, 0.058, 0.047, 0.135, w, 6, 3, 0.95);
    if (s !== side) { // 撐在地上的前腳
      pipe(K, F, [[s * 0.075, Y + 0.56, 0.06, 0.07], [s * 0.085, Y + 0.4, 0.145, 0.066], [s * 0.088, Y + 0.2, 0.2, 0.05], [s * 0.088, Y + 0.03, 0.225, 0.045]], 5, w);
      ball(K, F, s * 0.088, Y + 0.035, 0.255, 0.058, 0.043, 0.08, w, 6, 3);
    } else { // 舉起來的前腳：手肘往前、掌心朝外
      pipe(K, F, [[s * 0.08, Y + 0.56, 0.07, 0.07], [s * 0.125, Y + 0.47, 0.18, 0.062], [s * 0.15, Y + 0.485, 0.275, 0.05], [s * 0.145, Y + 0.67, 0.32, 0.045]], 5, w);
      ball(K, F, s * 0.145, Y + 0.7, 0.325, 0.062, 0.065, 0.045, w, 6, 4);
      ball(N, F, s * 0.145, Y + 0.685, 0.362, 0.028, 0.022, 0.012, pal.pink, 6, 2);
      for (const d of [-1, 0, 1]) ball(N, F, s * 0.145 + d * 0.033, Y + 0.732 - Math.abs(d) * 0.012, 0.355, 0.013, 0.015, 0.01, pal.pink, 4, 2);
    }
  }
  ball(K, F, 0, Y + 0.882, 0.283, 0.022, 0.015, 0.014, pal.pink, 4, 2);                                    // 鼻子
  // 尾巴：從屁股後面繞到舉手那一邊的腳旁
  pipe(K, F, [[0, Y + 0.09, -0.36, 0.05], [side * 0.14, Y + 0.055, -0.42, 0.05], [side * 0.3, Y + 0.05, -0.31, 0.048], [side * 0.335, Y + 0.047, -0.08, 0.044], [side * 0.29, Y + 0.044, 0.1, 0.034], [side * 0.265, Y + 0.05, 0.15, 0]], 5, w, 0.95);
  // 紅項圈和小鈴鐺
  skin(N, F, [S(0.705, 0.062, 0.112, 0.125), S(0.732, 0.068, 0.13, 0.142), S(0.765, 0.078, 0.095, 0.105)], 8, pal.red);
  ball(N, F, 0, Y + 0.705, 0.205, 0.027, 0.027, 0.027, pal.gold, 5, 3);
}

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), Q = site.K('prop'), n = site.N('prop'), aw = site.N('awn'), awK = site.K('awn'), LS = site.K('lsign');
  const blue = shade(C('#6f8196'), 1.25), stone = C('#87878a'), conc = shade(C('#7f8a96'), 1.12), white = shade(C('#ffffff'), 1.3), gold = shade(C('#d9a520'), 1.15),
    red = C('#c8281e'), redD = C('#a01c18'), yel = C('#f2b33d'), leafA = C('#2f8a4a'), leafB = C('#24744a'), topBlue = C('#2f4fa0');
  const pal = { pink: C('#e58f94'), eye: C('#2d4654'), red, gold };
  const Y1 = 0.55, Y2 = 1.8, Y3 = 2.8, Y4 = 7.7, Y5 = 9.7, Y6 = 11.2;   // 石墩頂、台座頂、柱座頂、柱身頂、柱頭頂、藍方塊頂（城垛再高 0.24）

  // 第 29 版：照街景重新量過高度（總高約 13.3 公尺，以前是 11.4；差最多的是頂上的藍方塊）。做法：全部照舊的高度蓋，最後把 y 照這張對照表拉長。
  const YMAP = [[0, 0], [Y1, 0.5], [Y2, 1.8], [Y3, 2.95], [Y4, 7.95], [Y5, 10.3], [Y6, 13.0], [Y6 + 0.24, 13.32]];
  const remap = (y, a, b) => { let i = 1; while (i < YMAP.length - 1 && y > YMAP[i][a]) i++; const p = YMAP[i - 1], q = YMAP[i]; return p[b] + (y - p[a]) / (q[a] - p[a]) * (q[b] - p[b]); };
  const marks = [P, Q, n, aw, awK, LS].map((B) => [B, B.p.length]);
  const real = (pts, y0, k) => pts.map(([x, y]) => [x * k, remap(y0 + y * k, 1, 0)]);   // 剪影不要跟著拉長：先換算回舊的高度

  // 一圈四面的斜面（正方形，半寬 h0 → h1）
  const slope = (B, h0, h1, y0, y1, col, k = 1) => { for (let i = 0; i < 4; i++) { const G = turn(F, 0, 0, i * Math.PI / 2); fan(B, [G.p(-h0, y0, h0), G.p(h0, y0, h0), G.p(h1, y1, h1), G.p(-h1, y1, h1)], col, k, [[-h0 / 3, y0 / 3], [h0 / 3, y0 / 3], [h1 / 3, y1 / 3 + 0.1], [-h1 / 3, y1 / 3 + 0.1]]); } };
  const slab = (B, h, y0, y1, col, f = 'fblrt', k = 1) => box(B, F, -h, h, y0, y1, -h, h, col, f, 3, k);

  // ---- 石墩：一道矮矮的直邊，上面是鋪亂石片的斜面
  slab(P, 2.3, 0, 0.16, shade(stone, 0.8), 'fblr');
  for (let i = 0; i < 4; i++) {
    const G = turn(F, 0, 0, i * Math.PI / 2), h = (t) => 2.3 - 0.6 * t, y = (t) => 0.16 + (Y1 - 0.16) * t, tone = [1.12, 0.92, 1.24, 1.02, 0.86, 1.18, 0.98];
    for (let r = 0; r < 2; r++) {
      const nn = 5 - r, t0 = r / 2, t1 = t0 + 0.5, X = (j, t) => (-1 + 2 * (j + (j > 0 && j < nn ? 0.2 * Math.sin(j * 2.7 + r * 4 + i * 1.9 + t * 2) : 0)) / nn) * h(t);
      for (let j = 0; j < nn; j++) { const q = tone[(j * 3 + r * 2 + i) % 7], c = { r: stone.r * q * 1.06, g: stone.g * q, b: stone.b * q * 0.93 }; fan(P, [G.p(X(j, t0), y(t0), h(t0)), G.p(X(j + 1, t0), y(t0), h(t0)), G.p(X(j + 1, t1), y(t1), h(t1)), G.p(X(j, t1), y(t1), h(t1))], c, 1, [[X(j, t0) / 3, 0], [X(j + 1, t0) / 3, 0], [X(j + 1, t1) / 3, 0.2], [X(j, t1) / 3, 0.2]]); }
    }
  }
  // ---- 台座：藍灰色的斜腳、清水混凝土的腰身、往外張開的簷口和頂板
  slab(P, 1.7, Y1, Y1 + 0.07, blue, 'fblr', 0.95); slope(P, 1.7, 1.35, Y1 + 0.07, Y1 + 0.26, blue);
  slab(P, 1.36, Y1 + 0.22, 1.36, conc, 'fblr');
  slab(P, 1.44, 1.28, 1.42, conc, 'fblrd', 0.95);
  slope(P, 1.44, 1.65, 1.42, 1.6, blue, 0.72);
  slab(P, 1.65, 1.6, Y2, blue);

  // ---- 柱座：圓鼓形、有線腳
  lathe(P, F, 0, 0, [[0.92, Y2], [0.92, 1.92], [0.8, 2.0], [0.79, 2.1], [0.9, 2.17], [0.9, 2.52], [0.8, 2.6], [0.88, 2.65], [0.88, 2.75], [0.8, Y3], [0.5, Y3 + 0.01]], shade(blue, 1.08), { seg: 16 });

  // ---- 柱身：刻著回紋的斜帶，交叉成一格一格的大菱形（一張圖繞半圈，上下兩段）
  const uv = kit.art(256, 384, (g, w, h) => {
    g.fillStyle = '#d3d6d8'; g.fillRect(0, 0, w, h);
    const L = Math.hypot(w, h), bw = 62, u = L / 7;
    const strip = (cx, cy, a) => {
      g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.rect(-L, -bw / 2, L * 2, bw); g.clip();
      g.fillStyle = '#c6cacd'; g.fillRect(-L, -bw / 2, L * 2, bw); g.lineWidth = 5; g.lineJoin = 'miter';
      for (let i = -7; i < 7; i++) {
        g.save(); g.translate((i + 0.5) * u, 0); if (i & 1) g.scale(-1, -1);
        const s = u / 2, b = bw / 2 - 5, path = () => { g.beginPath(); g.moveTo(-s, b); g.lineTo(-s + 6, b); g.lineTo(-s + 6, -b); g.lineTo(s - 7, -b); g.lineTo(s - 7, b - 9); g.lineTo(-s + 19, b - 9); g.lineTo(-s + 19, -b + 13); g.lineTo(s - 21, -b + 13); g.lineTo(s - 21, 4); g.stroke(); };
        g.strokeStyle = '#eceeee'; g.translate(1.5, 2.5); path(); g.translate(-1.5, -2.5); g.strokeStyle = '#7d848b'; path();
        g.restore();
      }
      g.strokeStyle = '#8b9298'; g.lineWidth = 4; g.strokeRect(-L, -bw / 2 + 1, L * 2, bw - 2); g.restore();
    };
    const a = Math.atan2(h, w);
    for (const [x, y] of [[0.5, 0.5], [-0.5, 0.5], [1.5, 0.5]]) strip(x * w, y * h, a);
    for (const [x, y] of [[0.5, 0.5], [-0.5, 0.5], [1.5, 0.5]]) strip(x * w, y * h, -a);
  });
  const eu = (uv[2] - uv[0]) * 0.006; uv[0] += eu; uv[2] -= eu; // 往裡縮一點，接縫才不會透出圖集旁邊的顏色
  const SR = 0.55, sc = shade(C('#ccd9ea'), 0.98);
  for (let r = 0; r < 2; r++) for (let h = 0; h < 2; h++) {
    const s = LS.p.length / 3, m = 10, ya = Y3 + (Y4 - Y3) * r / 2, yb = ya + (Y4 - Y3) / 2;
    for (let i = 0; i <= m; i++) { const a = (h + i / m) * Math.PI, G = turn(F, 0, 0, a), U = uv[0] + (uv[2] - uv[0]) * i / m; for (const [y, v] of [[ya, uv[1]], [yb, uv[3]]]) { LS.p.push(...G.p(0, y, SR)); LS.n.push(G.nx, 0, G.nz); LS.c.push(sc.r, sc.g, sc.b); LS.u.push(U, v); } }
    for (let i = 0; i < m; i++) { const q = s + i * 2; LS.i.push(q, q + 2, q + 3, q, q + 3, q + 1); }
  }

  // ---- 柱腳的一圈花：寬寬的綠葉往外翻、紅花開在上面
  // 一片會彎的葉子（雙面）：從 G 的 (x, y, z) 往上長 h、往外翻 out、往旁邊歪 lean
  const blade = (B, G, x, y, z, h, out, lean, wd, col) => {
    const T = [0, 0.4, 0.75, 1], WD = [0.35, 1, 0.75, 0], c = T.map((t) => [x + lean * t, y + h * Math.sin(t * 1.45), z + out * t * t]);
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      const e = (j) => [c[j][0] + s * wd * WD[j], c[j][1] - 0.02, c[j][2] - wd * WD[j] * 0.35], a = G.p(...c[i]), b = G.p(...c[i + 1]), ea = G.p(...e(i)), eb = G.p(...e(i + 1));
      const q = i === 2 ? [a, ea, b] : [a, ea, eb, b]; fan(B, s > 0 ? q : q.reverse(), col, (s > 0 ? 1.12 : 0.88) * (0.85 + i * 0.12));
    }
  };
  for (let i = 0; i < 12; i++) {
    const G = turn(F, 0, 0, TAU * (i + 0.5) / 12);
    blade(aw, G, 0, Y3 - 0.02, 0.6, 0.68 + (i % 3) * 0.12, 0.26, i % 2 ? 0.12 : -0.1, 0.16, i % 2 ? leafA : leafB);
    if (i % 2) blade(aw, G, 0.12, Y3 - 0.02, 0.57, 1.0, 0.12, 0.05, 0.11, leafB);
  }
  for (let i = 0; i < 7; i++) {
    const G = turn(F, 0, 0, TAU * i / 7), y = Y3 + 0.98 + (i % 3) * 0.12;
    rod(n, G.p(0, Y3, 0.6), G.p(0, y, 0.64), 0.018, 0.014, leafB, { seg: 3 });
    [[0, 0.09, 0.09], [-0.085, -0.02, 0.08], [0.085, 0, 0.08]].forEach(([dx, dy, r], j) => ball(n, G, dx, y + dy, 0.66, r, r, 0.06, j % 2 ? red : shade(red, 1.2), 4, 2));
  }

  // ---- 柱頭：白色、往上張開；上面貼葉子和花
  const prof = [[0.54, Y4], [0.64, Y4 + 0.03], [0.64, Y4 + 0.15], [0.57, Y4 + 0.18], [0.61, Y4 + 0.85], [0.68, Y4 + 1.2], [0.77, Y4 + 1.55], [0.84, Y5 - 0.1], [0.84, Y5]];
  lathe(P, F, 0, 0, prof, shade(C('#eceeed'), 1.35), { seg: 14 });
  const R = (y) => { for (let i = 4; i < prof.length; i++) if (y <= prof[i][1]) { const a = prof[i - 1], b = prof[i], t = Math.max(0, (y - a[1]) / (b[1] - a[1])); return a[0] + (b[0] - a[0]) * t; } return 0.84; };
  const on = (G, x, y, lift) => { const r = R(y) + lift, a = x / R(y); return G.p(Math.sin(a) * r, y, Math.cos(a) * r); }; // 貼著柱頭的曲面
  // 葉子：根在 (x, y)、朝 ang（0 = 往上）長 len，中間的葉脈鼓起來
  const leaf = (B, G, x, y, ang, len, wd, col, lift = 0.03, fine = false) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), pt = (t, s, l) => on(G, x + sa * len * t + ca * s, y + ca * len * t - sa * s, l), T = fine ? [0, 0.3, 0.7, 1] : [0, 0.45, 1], WD = fine ? [0.45, 1, 0.8, 0] : [0.3, 1, 0], e2 = T.length - 2;
    for (let i = 0; i <= e2; i++) for (const s of [-1, 1]) {
      const m0 = pt(T[i], 0, lift + 0.05), m1 = pt(T[i + 1], 0, lift + (i === e2 ? 0.03 : 0.05)), e0 = pt(T[i], s * wd * WD[i], lift), e1 = pt(T[i + 1], s * wd * WD[i + 1], lift), q = i === e2 ? [m0, e0, m1] : [m0, e0, e1, m1];
      fan(B, s > 0 ? q : q.reverse(), col, s > 0 ? 1.1 : 0.85);
    }
  };
  for (let i = 0; i < 8; i++) { const G = turn(F, 0, 0, TAU * i / 8); leaf(Q, G, 0, Y4 + 0.2, 0, i % 2 ? 0.5 : 0.62, i % 2 ? 0.17 : 0.21, i % 2 ? leafB : leafA, 0.03, true); }
  for (let i = 0; i < 8; i++) {
    const G = turn(F, 0, 0, TAU * (i + 0.5) / 8);
    leaf(n, G, 0, Y4 + 1.04, Math.PI + (i % 2 ? 0.7 : -0.7), 0.3, 0.09, i % 2 ? leafA : leafB);
    for (const [dx, dy] of [[i % 2 ? -0.08 : 0.06, i % 2 ? 0.72 : 0.64]]) { const p = [], cy = Y4 + dy + (i % 2) * 0.04; for (let j = 0; j < 10; j++) { const a = TAU * j / 10 + Math.PI / 2, r = j % 2 ? 0.028 : 0.075; p.push(on(G, dx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.016)); } const c = on(G, dx, cy, 0.05); for (let j = 0; j < 10; j++) fan(n, [p[j], p[(j + 1) % 10], c], red, 1); } // 小紅星花
  }
  for (let i = 0; i < 4; i++) {
    const G = turn(F, 0, 0, i * Math.PI / 2), D = turn(F, 0, 0, (i + 0.5) * Math.PI / 2), cy = Y4 + 1.45;
    // 大紅花四周的葉子
    for (const a of [0.6, 1.4, 2.5]) for (const s of [-1, 1]) leaf(n, G, s * Math.sin(a) * 0.3, cy + Math.cos(a) * 0.3, s * a, a < 0.8 ? 0.24 : 0.34, 0.095, a > 1.5 ? leafB : leafA, 0.02);
    for (const [y, a] of [[Y4 + 1.08, 0], [Y4 + 1.42, 0.5], [Y4 + 1.42, -0.5]]) leaf(n, D, Math.sin(a) * 0.12, y, a, 0.3, 0.085, leafA, 0.02);
    // 大紅花（扶桑花）：五片花瓣，中間深色、伸出一根黃色的花蕊
    for (let j = 0; j < 5; j++) {
      const a0 = TAU * (j + 0.25) / 5, pt = (da, r, l) => on(G, Math.cos(a0 + da) * r, cy + Math.sin(a0 + da) * r, l), kk = j % 2 ? 0.94 : 1.08;
      const o = pt(0, 0, 0.07), m = pt(0, 0.27, 0.17), A = [pt(-0.72, 0.27, 0.1), pt(-0.5, 0.41, 0.07), pt(-0.12, 0.45, 0.1), pt(0.3, 0.44, 0.07), pt(0.66, 0.33, 0.13)];
      fan(Q, [o, A[0], m], redD, kk); fan(Q, [o, m, A[4]], redD, kk * 0.9);
      for (let e = 0; e < 4; e++) fan(Q, [A[e], A[e + 1], m], shade(red, 1.15), kk * (e % 2 ? 1.05 : 0.93));
    }
    pipe(n, G, [[0, cy, R(cy) + 0.06, 0.035], [0.02, cy - 0.04, R(cy) + 0.24, 0.026], [0.03, cy - 0.12, R(cy) + 0.38, 0.02]], 4, yel);
    ball(n, G, 0.03, cy - 0.14, R(cy) + 0.4, 0.055, 0.055, 0.055, yel, 5, 3);
  }

  // ---- 藍色的城堡方塊
  const HB = 0.7, YB = Y5 + 0.04, YC = Y6;
  slab(P, 0.76, Y5 - 0.06, YB, shade(C('#d9dcdc'), 1.2), 'fblrtd');
  slab(Q, HB, YB, YC - 0.14, shade(topBlue, 1.12), 'fblr');
  slab(Q, HB + 0.05, YC - 0.14, YC, shade(topBlue, 0.55), 'fblrtd');
  for (const { G, w } of rectWalls(F, -HB - 0.05, HB + 0.05, -HB - 0.05, HB + 0.05)) crenels(Q, G, 0, w, YC, shade(topBlue, 0.55), { w: 0.19, gap: 0.14, h: 0.24, t: 0.15, corner: true });
  // 走路的貓（舉起一隻前掌）和天秤的剪影
  const CATR = [[-0.2, 0], [-0.13, 0], [-0.12, 0.09], [0.1, 0.1], [0.13, 0], [0.2, 0], [0.19, 0.08], [0.23, 0.17], [0.22, 0.24], [0.33, 0.24], [0.33, 0.28], [0.18, 0.285], [0.08, 0.265], [-0.1, 0.27], [-0.11, 0.36], [-0.09, 0.43], [-0.15, 0.4], [-0.2, 0.41], [-0.25, 0.45], [-0.25, 0.35], [-0.21, 0.28], [-0.23, 0.22], [-0.31, 0.24], [-0.34, 0.33], [-0.38, 0.32], [-0.36, 0.2], [-0.23, 0.13]].map((p) => [p[0] * 0.92, p[1] * 0.85]);
  for (let i = 0; i < 4; i++) {
    const A = turn(F, 0, 0, i * Math.PI / 2), G = new Frame(A.ax + A.nx * HB, A.az + A.nz * HB, A.tx, A.tz, A.nx, A.nz);
    // 白、紅兩道山形的橫帶
    for (const [y, h, z, col] of [[YB + 0.72, 0.09, 0.02, shade(C('#ffffff'), 1.15)], [YB + 0.6, 0.12, 0.03, shade(red, 1.1)]]) {
      const Yp = (x) => y + 0.16 * (1 - Math.abs(x) / HB) - 0.05, z0 = 0, X = [-HB - z, 0, HB + z];
      for (let e = 0; e < 2; e++) { const a = X[e], b = X[e + 1]; fan(Q, [G.p(a, Yp(a), z), G.p(b, Yp(b), z), G.p(b, Yp(b) + h, z), G.p(a, Yp(a) + h, z)], col); fan(Q, [G.p(a, Yp(a) + h, z), G.p(b, Yp(b) + h, z), G.p(b, Yp(b) + h, z0), G.p(a, Yp(a) + h, z0)], col, 0.9); fan(Q, [G.p(a, Yp(a), z0), G.p(b, Yp(b), z0), G.p(b, Yp(b), z), G.p(a, Yp(a), z)], col, 0.6); }
    }
    plate(Q, G, real(CATR, 10.62, 1.55), 0, 0.02, gold, false);
    const y0 = 12.0, sk = 1.75;
    plate(n, G, real([[-0.07, 0], [0.07, 0], [0.025, 0.05], [0.04, 0.15], [0.02, 0.24], [0.25, 0.24], [0.25, 0.265], [0, 0.3], [-0.25, 0.265], [-0.25, 0.24], [-0.02, 0.24], [-0.04, 0.15], [-0.025, 0.05]], y0, sk), 0, 0.02, gold, false);
    for (const s of [-1, 1]) { plate(n, G, real([[-0.08, 0.1], [-0.04, 0.065], [0.04, 0.065], [0.08, 0.1]].map((p) => [s * 0.23 + p[0], p[1]]), y0, sk), 0, 0.02, gold, false); for (const e of [-1, 1]) { const [u, v] = real([[s * 0.23, 0.24], [s * 0.23 + e * 0.07, 0.1]], y0, sk); rod(n, G.p(u[0], u[1], 0.015), G.p(v[0], v[1], 0.015), 0.012, 0.012, gold, { seg: 3 }); } }

    // 金色飄帶：中間一段往外鼓，兩邊往角落翹起來（上面不放字）
    const rib = (pts, h, col) => { for (let e = 0; e < pts.length - 1; e++) { const a = pts[e], b = pts[e + 1], t = 0.035, up = (p, d, zz) => G.p(p[0], p[1] + d, p[2] + zz); fan(Q, [up(a, 0, 0), up(b, 0, 0), up(b, h, 0), up(a, h, 0)], col, 1); fan(Q, [up(b, 0, -t), up(a, 0, -t), up(a, h, -t), up(b, h, -t)], col, 0.6); fan(Q, [up(a, 0, -t), up(b, 0, -t), up(b, 0, 0), up(a, 0, 0)], col, 0.55); } };
    rib([[-0.32, YB - 0.12, 0.24], [-0.12, YB - 0.15, 0.31], [0.12, YB - 0.15, 0.31], [0.32, YB - 0.12, 0.24]], 0.2, gold);
    const wing = [[0.27, YB - 0.17, 0.17], [0.5, YB - 0.08, 0.15], [0.74, YB + 0.11, 0.2], [0.93, YB + 0.25, 0.26]];
    rib(wing, 0.21, shade(gold, 0.88)); rib(wing.map((p) => [-p[0], p[1], p[2]]).reverse(), 0.21, shade(gold, 0.88));

    // 四個角的金色卷草：從花叢裡往外長、托住飄帶，再往上捲
    const D = turn(F, 0, 0, (i + 0.5) * Math.PI / 2), g2 = (pts, col = gold) => pipe(Q, D, pts.map((p) => [p[3] || 0, YB + p[1], p[0], p[2]]), 4, col);
    g2([[0.62, -0.95, 0.03], [0.84, -0.74, 0.08], [0.98, -0.28, 0.088], [1.24, 0.06, 0.09], [1.33, 0.27, 0.088], [1.22, 0.5, 0.082], [1.13, 0.7, 0.078], [1.22, 0.95, 0.07], [1.35, 1.09, 0.06], [1.3, 1.25, 0.05], [1.18, 1.22, 0.035], [1.19, 1.12, 0]]);
    g2([[1.28, 0.36, 0.03], [1.46, 0.41, 0.068], [1.57, 0.57, 0.064], [1.51, 0.75, 0.055], [1.38, 0.74, 0.04], [1.41, 0.63, 0]]);
    g2([[1.3, 1.0, 0.03], [1.46, 1.13, 0.07], [1.52, 1.3, 0]]);
    g2([[1.14, 0.62, 0.03], [1.04, 0.78, 0.045], [1.02, 0.93, 0]]);
  }

  // ---- 四隻白貓：坐在台座的四個角，臉朝對角線外側
  for (let i = 0; i < 4; i++) { const a = (i + 0.5) * Math.PI / 2, d = 1.68; cat(Q, n, turn(F, Math.sin(a) * d, Math.cos(a) * d, a), Y2, i % 2 ? 1 : -1, white, pal); }
  // 貓和貓中間的小花草
  for (let i = 0; i < 4; i++) { const G = turn(F, 0, 0, i * Math.PI / 2); for (const x of [i % 2 ? -0.4 : 0.4]) { cyl(n, G, x, 1.32, 0.1, 0.13, Y2, Y2 + 0.17, C('#8a5a3c'), { seg: 5, m: 0, top: true }); for (let j = 0; j < 7; j++) { const g = turn(G, x, 1.32, j * TAU / 7 + x), t = 0.16 + (j % 3) * 0.05; fan(aw, [g.p(0, Y2 + 0.15, 0), g.p(0.05, Y2 + 0.18 + t, 0.07), g.p(0, Y2 + 0.2 + t * 1.5, 0.17), g.p(-0.05, Y2 + 0.18 + t, 0.07)], j % 3 === 2 ? C('#c9793a') : C('#7f9440')); } } }

  for (const [B, n0] of marks) for (let i = n0 + 1; i < B.p.length; i += 3) B.p[i] = remap(B.p[i], 0, 1);
  // ---- 碰撞：整個石墩都擋
  site.solid(-2.3, 2.3, -2.3, 2.3);
}
