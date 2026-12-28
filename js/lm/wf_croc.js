// 方塔前面下水石階上的鱷魚雕像：灰藍水泥台座，上面趴著一隻銅綠色的鱷魚，前腳扒著台座的前緣，脖子和頭伸出去、朝著河微微往下，嘴張開。
// 參考：/home/claude/refs/waterfront/wf_steps_croc_2025.jpg（使用者環景裡沒有正面，另一側是照同一張推的）。
// 原點 = 台座中心的地面；+z = 頭的方向（朝河）。台座 0.9 × 2.4 × 0.9 公尺（往下多做 1.5 公尺，石階比較低的那一頭才不會懸空），鱷魚全長約 3.3 公尺。
import { C, shade, fan } from '../lmkit.js';
import { pipe, ball } from './cat_column.js';

const TAU = Math.PI * 2, mix = (a, b, t) => ({ r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t });
export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), Q = site.K('prop'), n = site.N('prop'), u0 = P.u.length, Y = 0.9;
  const conc = shade(C('#7f8f9c'), 1.25), base = C('#50675b'), pat = C('#84a894'), deep = C('#33403a'), tooth = C('#b4c4b2');
  const rnd = (i, j) => { const v = Math.sin(i * 91.7 + j * 47.3) * 43758.5453; return v - Math.floor(v); };

  // ---- 台座：直的水泥塊，上緣削一圈斜邊
  { const X = 0.45, Z = 1.2, e = 0.045; F.box(P, -X, X, -1.5, Y - e, -Z, Z, conc, 'fblr', 0, 1); fan(P, [F.p(-X + e, Y, Z - e), F.p(X - e, Y, Z - e), F.p(X - e, Y, -Z + e), F.p(-X + e, Y, -Z + e)], conc, 1.12);
    const o = [[-X, Z], [X, Z], [X, -Z], [-X, -Z]], q = [[-X + e, Z - e], [X - e, Z - e], [X - e, -Z + e], [-X + e, -Z + e]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fan(P, [F.p(o[i][0], Y - e, o[i][1]), F.p(o[j][0], Y - e, o[j][1]), F.p(q[j][0], Y, q[j][1]), F.p(q[i][0], Y, q[i][1])], conc, 1.2); } }

  // ---- 身體：中心線 [x, y, z, 半寬, 半高]，從尾巴尖到脖子；每一片都是平的、深淺不一（一片一片的鱗）
  const S = [[0.27, 0.925, -1.1, 0.008, 0.01], [0.2, 0.94, -1.05, 0.026, 0.034], [0.06, 0.955, -0.95, 0.042, 0.052], [-0.07, 0.965, -0.8, 0.056, 0.066], [-0.1, 0.98, -0.63, 0.074, 0.082], [-0.06, 1.0, -0.47, 0.1, 0.102], [0, 1.025, -0.32, 0.138, 0.128], [0.015, 1.055, -0.15, 0.172, 0.156],
    [0.015, 1.08, 0.03, 0.196, 0.178], [0.01, 1.095, 0.22, 0.208, 0.19], [0, 1.105, 0.42, 0.205, 0.188], [0, 1.118, 0.62, 0.192, 0.176], [0, 1.135, 0.8, 0.178, 0.164], [0, 1.146, 0.96, 0.156, 0.15], [0, 1.146, 1.1, 0.136, 0.134], [0, 1.132, 1.24, 0.124, 0.122], [0, 1.108, 1.37, 0.12, 0.116], [0, 1.085, 1.47, 0.124, 0.108]];
  const at = (t) => { const i = Math.min(S.length - 2, Math.max(0, Math.floor(t))), f = t - i, sm = (e) => { const p = S[Math.max(0, i - 1)][e], a = S[i][e], b = S[i + 1][e], q = S[Math.min(S.length - 1, i + 2)][e]; return a + 0.5 * f * (b - p + f * (2 * p - 5 * a + 4 * b - q + f * (3 * (a - b) + q - p))); }; return [0, 1, 2, 3, 4].map(sm); };
  // 身體表面上的一點：t 沿中心線、a 繞著身體（0 = 左邊 +x、π/2 = 背上）；r 半徑的倍數
  const surf = (t, a, r = 1) => { const c = at(t), d0 = at(Math.max(0, t - 0.05)), d1 = at(Math.min(S.length - 1.001, t + 0.05)), l = Math.hypot(d1[0] - d0[0], d1[2] - d0[2]) || 1, sx = (d1[2] - d0[2]) / l, sz = -(d1[0] - d0[0]) / l, co = Math.cos(a), si = Math.sin(a);
    return [c[0] + sx * co * c[3] * r, Math.max(Y + 0.004, c[1] + (si < 0 ? si * 0.86 : si) * c[4] * r), c[2] + sz * co * c[3] * r]; };
  const NR = 27, NS = 12, T = (i) => (S.length - 1.001) * Math.pow(i / NR, 0.94);
  const V = []; for (let i = 0; i <= NR; i++) { V.push([]); for (let j = 0; j < NS; j++) { const a = TAU * (j + (i % 2) * 0.5) / NS, up = Math.sin(a) > -0.3; V[i].push(surf(T(i), a, up ? 1.0 + (rnd(i, j) - 0.5) * 0.05 : 1)); } }
  const tint = (i, j, s = 0) => { const q = rnd(i * 3 + s, j * 7 + 1); return q > 0.8 ? mix(base, pat, 0.6) : q < 0.22 ? mix(base, deep, 0.5) : base; };
  // 影子：太陽的影子是照「背面」算的，身體的背面緊貼台座、會被陰影的偏移吃掉（只剩棘的影子一點一點）。在身體裡面藏一條朝下的板子補上，外面看不到
  for (let i = 1; i < S.length - 1; i++) { const a = S[i], b = S[i + 1]; fan(Q, [F.p(a[0] - a[3] * 0.72, a[1] + a[4] * 0.55, a[2]), F.p(a[0] + a[3] * 0.72, a[1] + a[4] * 0.55, a[2]), F.p(b[0] + b[3] * 0.72, b[1] + b[4] * 0.55, b[2]), F.p(b[0] - b[3] * 0.72, b[1] + b[4] * 0.55, b[2])], deep, 1); }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { // 上下兩圈錯開半格，兩圈之間是一排三角形（菱形的鱗）
    const A = V[i], B = V[i + 1], k = (j + 1) % NS, o = i % 2, f = (p, q, r, s) => fan(Q, [p, q, r].map((v) => F.p(...v)), tint(i, j, s), 0.86 + 0.26 * rnd(i + s * 5, j));
    if (o) { f(A[j], B[k], B[j], 0); f(A[j], A[k], B[k], 1); } else { f(A[j], A[k], B[j], 0); f(A[k], B[k], B[j], 1); }
  }
  // ---- 背上的棘：中間一排大的往後倒的鰭，兩側各兩排小的
  const spike = (B, t, a, len, h, w, lean, col) => { const p = surf(t - len / 2, a, 0.97), q = surf(t + len / 2, a, 0.97), l = surf(t, a + w, 0.97), r = surf(t, a - w, 0.97), c = at(t), o = surf(t, a, 1), up = [o[0] - c[0], o[1] - c[1], o[2] - c[2]], ul = Math.hypot(...up) || 1, tip = [0, 1, 2].map((e) => (o[e] + up[e] / ul * h) * (1 - lean) + (p[e] + up[e] / ul * h) * lean), W = (v) => F.p(...v);
    for (const [x, y, k] of [[q, l, 1.0], [l, p, 0.85], [p, r, 0.8], [r, q, 1.05]]) fan(B, [W(x), W(y), W(tip)], col, k); };
  for (let i = 0; i < 30; i++) { const t = 1.1 + i * 0.52, big = 0.75 + 0.45 * Math.sin(Math.min(1, i / 26) * Math.PI); spike(Q, t, Math.PI / 2, 0.5, 0.062 * big * (i % 2 ? 1 : 0.8), t < 5 ? 0.34 : 0.2, 0.75, mix(base, i % 3 ? pat : deep, 0.35)); }
  for (const s of [-1, 1]) for (const [da, h, t0] of [[0.52, 0.03, 4.2], [1.0, 0.02, 6]]) for (let i = 0; i < (da > 0.8 ? 11 : 14); i++) spike(n, t0 + i * 0.86 + (da > 0.8 ? 0.4 : 0), Math.PI / 2 + s * da, 0.55, h, 0.13, 0.6, mix(base, pat, 0.2 + 0.4 * rnd(i, s + 3)));

  // ---- 四隻腳：大腿貼著身體往外，手掌扒在台座上，每隻四根趾、尖爪
  const leg = (pts, dir, spread, len) => { pipe(Q, F, pts, 6, base, (i) => 1.08 - i * 0.05); const f = pts[pts.length - 1];
    for (let j = 0; j < 4; j++) { const a = dir + (j - 1.5) * spread, c = Math.cos(a), s = Math.sin(a), e = len * (j === 1 || j === 2 ? 1 : 0.82); // a：0 = +z、π/2 = +x
      pipe(Q, F, [[f[0] + s * 0.01, f[1] - 0.002, f[2] + c * 0.01, 0.024], [f[0] + s * e * 0.55, f[1] + 0.008, f[2] + c * e * 0.55, 0.02], [f[0] + s * e, f[1] - 0.012, f[2] + c * e, 0.013], [f[0] + s * e * 1.32, f[1] - 0.026, f[2] + c * e * 1.32, 0.0]], 4, base, (i) => (i > 2 ? 1.5 : 0.95)); } };
  for (const s of [-1, 1]) {
    leg([[s * 0.09, 1.09, 0.8, 0.09], [s * 0.19, 1.07, 0.84, 0.076], [s * 0.285, 1.03, 0.9, 0.058], [s * 0.315, 0.97, 1.0, 0.047], [s * 0.325, 0.93, 1.065, 0.04]], s * 0.42, 0.42, 0.095);
    leg([[s * 0.08, 1.03, -0.2, 0.1], [s * 0.2, 1.05, -0.14, 0.088], [s * 0.305, 1.04, -0.05, 0.062], [s * 0.325, 0.98, -0.17, 0.046], [s * 0.335, 0.93, -0.19, 0.04]], s * 0.72, 0.42, 0.095);
  }

  // ---- 頭：上顎抬起、下顎垂下（張開約 34 度）。斷面 [沿嘴的長度, 半寬, 上面多高, 下面多深]
  const HZ = 1.44, HY = 1.095;
  const frame = (a) => (x, y, z) => [x, HY + z * Math.sin(a) + y * Math.cos(a), HZ + z * Math.cos(a) - y * Math.sin(a)];
  const jaw = (J, rings, seed) => { const pt = (r) => [[r[1], 0], [r[1] * 0.9, r[2] * 0.6], [r[1] * 0.5, r[2]], [-r[1] * 0.5, r[2]], [-r[1] * 0.9, r[2] * 0.6], [-r[1], 0], [-r[1] * 0.62, -r[3]], [r[1] * 0.62, -r[3]]].map(([x, y]) => J(x, y, r[0])), R = rings.map(pt);
    for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < 8; j++) { const m = (j + 1) % 8; fan(Q, [R[i][j], R[i][m], R[i + 1][m], R[i + 1][j]].map((v) => F.p(...v)), tint(i + seed, j, 2), 0.84 + 0.3 * rnd(i + seed, j + 9)); }
    fan(Q, R[R.length - 1].map((v) => F.p(...v)), base, 1); };
  const U = frame(0.36), L = frame(-0.24);
  jaw(U, [[-0.1, 0.112, 0.085, 0.05], [-0.02, 0.134, 0.108, 0.035], [0.07, 0.14, 0.112, 0.012], [0.13, 0.122, 0.102, 0.01], [0.2, 0.098, 0.066, 0.01], [0.32, 0.076, 0.05, 0.01], [0.44, 0.062, 0.043, 0.01], [0.53, 0.068, 0.056, 0.01], [0.6, 0.058, 0.05, 0.008], [0.63, 0.034, 0.026, 0.004]], 40);
  jaw(L, [[-0.1, 0.112, 0.05, 0.09], [0.0, 0.128, 0.02, 0.092], [0.1, 0.116, 0.012, 0.066], [0.24, 0.084, 0.012, 0.045], [0.4, 0.06, 0.012, 0.036], [0.52, 0.05, 0.012, 0.034], [0.585, 0.028, 0.008, 0.018]], 60);
  ball(Q, F, 0, HY + 0.005, HZ + 0.005, 0.126, 0.1, 0.09, mix(base, deep, 0.35), 8, 4);                          // 嘴角、喉嚨
  const cone = (B, J, x, y, z, h, r, col) => { const t = F.p(...J(x * 1.02, y + h, z)), c = [0, 1, 2].map((i) => { const a = i * TAU / 3; return F.p(...J(x + Math.cos(a) * r, y, z + Math.sin(a) * r)); }); for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; fan(B, h > 0 ? [c[j], c[i], t] : [c[i], c[j], t], col, [1, 0.85, 0.92][i]); } };
  const wAt = (R, z) => { for (let i = 0; i < R.length - 1; i++) if (z <= R[i + 1][0]) { const f = (z - R[i][0]) / (R[i + 1][0] - R[i][0]); return R[i][1] + (R[i + 1][1] - R[i][1]) * f; } return R[R.length - 1][1]; };
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) { const z = 0.13 + i * 0.054; cone(n, U, s * (wAt([[0.13, 0.112], [0.2, 0.09], [0.32, 0.069], [0.44, 0.055], [0.53, 0.06], [0.63, 0.036]], z)), -0.002, z, -(i % 3 === 1 ? 0.042 : 0.028), 0.0105, tooth); }
    for (let i = 0; i < 8; i++) { const z = 0.15 + i * 0.054; cone(n, L, s * (wAt([[0.1, 0.106], [0.24, 0.076], [0.4, 0.052], [0.52, 0.042], [0.585, 0.025]], z)), 0.006, z, i % 3 === 2 ? 0.042 : 0.028, 0.0105, tooth); }
    { const e = U(s * 0.082, 0.104, 0.085), nn = U(s * 0.03, 0.052, 0.55); ball(Q, F, ...e, 0.036, 0.038, 0.046, mix(base, pat, 0.3), 8, 4); ball(n, F, e[0] + s * 0.018, e[1] + 0.006, e[2] + 0.008, 0.022, 0.022, 0.026, deep, 6, 4); ball(n, F, ...nn, 0.021, 0.022, 0.028, mix(base, pat, 0.4), 6, 4); } // 眼睛、鼻孔
    for (let i = 0; i < 4; i++) cone(n, U, s * (0.075 - i * 0.012), 0.098 - i * 0.022, 0.0 + i * 0.075 + (i > 0 ? 0.07 : 0), 0.034, 0.02, mix(base, pat, 0.5));                                                    // 眉骨到吻部的一排小突起
  }
  // 頸圈：一圈小珠和往後斜的尖刺
  for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i + 0.5) * TAU / 14, t = 15.75, p = surf(t, a, 1.0), q = surf(t - 0.55, a - 0.17, 1.0), r = surf(t - 0.55, a + 0.17, 1.0), tip = surf(t - 0.95, a, 1.0 + (Math.sin(a) < 0.3 ? 0.42 : 0.24)), W = (v) => F.p(...v); fan(Q, [W(r), W(tip), W(p)], pat, 0.95); fan(Q, [W(p), W(tip), W(q)], pat, 0.8); fan(Q, [W(q), W(tip), W(r)], deep, 0.9); }

  site.solid(-0.45, 0.45, -1.2, 1.2); site.solid(-0.16, 0.16, 1.2, 1.95);
  for (let k = u0; k < P.u.length; k++) P.u[k] *= 0.0008;
}
