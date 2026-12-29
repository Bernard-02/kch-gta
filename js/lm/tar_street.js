// 貓家族雕像到 Riverside Majestic（Jalan Tunku Abdul Rahman，第 36 版；使用者 2026-12-29 附 2026-02 街景：「這個路墩應該是有延申的…還有種一些草樹，建築前面也有籬笆要加上去」）：
// 分隔島上的灰石花槽（橘紅變葉木）、雙臂綠燈桿；貓雕像廣場的三塊花圃；銀行（Wisma Bukit Mata）前面的銀灰欄杆、修成圓球的灌木、旗桿；
// Grand Margherita 前面的羅比親王海棗、林投、白球燈、小路的扶手；黃色菱形警告牌。
// 座標是資料座標 [東, 北]，照 2026-02 街景＋衛星圖量的；路緣石的線讀 D.tar（tools/build_map.py 的 TAR），路形改了這裡會跟著走。
import { C, Frame, rod, fan, shade, WHITE, PARTS, partUV, cyl, box, lathe, panel } from '../lmkit.js';
import { ball } from './cat_column.js';
import { ground, leaf } from './bazaar_median.js';

const TAU = Math.PI * 2, rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 5.1) * 43758.5453; return v - Math.floor(v); };
const PLANTERS = [212.5, 221.5, 231, 248, 257.5, 275.5, 285, 303.5, 312.5];                                   // 細長分隔島上的灰石花槽（東座標；北座標照島的中線）
const LAMPS = [[209.6, 0], [238.6, 0], [267.0, 0], [295.4, 0], [322.4, 0]];                              // 島上的雙臂燈桿（影子的位置：衛星圖）
const LAMPS2 = [[338.3, -193.9, 0.9, -0.4, 1], [357.7, -189.9, 0.95, -0.3, 0], [337.1, -215.6, 0.46, -0.89, 0], [352.8, -247.6, 0.46, -0.89, 0], [387.0, -197.2, 0.97, -0.22, 0]];   // 其他的：東, 北, 路的方向, 是不是灰色的

// 折線：沿線 s 公尺的點、方向、往左 off
export const track = (f) => {
  const P = []; for (let i = 0; i < f.length; i += 2) P.push([f[i], f[i + 1]]);
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const len = S[S.length - 1];
  const at = (s, off = 0) => { s = Math.max(0, Math.min(len, s)); let i = 0; while (i < P.length - 2 && S[i + 1] < s) i++; const L = S[i + 1] - S[i] || 1, t = (s - S[i]) / L, ux = (P[i + 1][0] - P[i][0]) / L, uy = (P[i + 1][1] - P[i][1]) / L; return { x: P[i][0] + ux * L * t - uy * off, y: P[i][1] + uy * L * t + ux * off, ux, uy }; };
  const near = (x, y) => { let b = 1e9, bs = 0; for (let i = 0; i < P.length - 1; i++) { const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - P[i][0]) * dx + (y - P[i][1]) * dy) / L2)), d = Math.hypot(P[i][0] + dx * t - x, P[i][1] + dy * t - y); if (d < b) { b = d; bs = S[i] + Math.sqrt(L2) * t; } } return bs; };
  return { P, len, at, near };
};

// 修成圓丘、圓球的灌木（材質 hedge：小葉子貼圖）。o：{ tint, lift 離地（樹幹）, cone 尖的, fl 花的顏色清單 }
export function shrubs(kit) {
  const { w, V, K, N, lv, at } = ground(kit);
  const su = partUV(PARTS.SHRUB);
  return (x, y, r, h, id, o = {}) => {
    const Q = K(x, y, 'hedge'), CD = N(x, y, 'leaf'), LF = N(x, y, 'awn'), y0 = lv(x, y) + (o.lift || 0), vv = 0.62 + 0.3 * rnd(id, 90), t0 = o.tint || WHITE, tn = { r: t0.r * vv * (0.92 + 0.2 * rnd(id, 91)), g: t0.g * vv, b: t0.b * vv }, sg = r > 0.75 ? 16 : 13, amp = o.amp ?? 0.13;
    const prof = o.lift ? [[0.02, 0], [0.62, 0.1], [0.96, 0.36], [1, 0.56], [0.82, 0.83], [0.42, 0.97], [0, 1]] : o.cone ? [[0.86, 0], [1, 0.16], [0.86, 0.42], [0.55, 0.72], [0.24, 0.94], [0, 1]] : [[0.86, 0], [0.99, 0.16], [1.02, 0.36], [0.95, 0.58], [0.78, 0.78], [0.5, 0.93], [0.24, 0.985], [0, 1]];
    const m = prof.length, bump = (i, j) => 1 + amp * (Math.sin(id + i * 2 + j * 1.7) * 0.6 + (rnd(id * 17 + (i % sg), j) - 0.5) * 1.1);
    const at3 = (i, j) => { const a = TAU * (i % sg) / sg + id, [q, t] = prof[j], n = j === m - 1 ? 1 : bump(i % sg, j); return [x + Math.cos(a) * r * q * n, y0 + h * t * (j ? 0.95 + 0.1 * rnd(id * 7 + (j === m - 1 ? 0 : i % sg), j + 20) : 1) - (j || o.lift ? 0 : 0.12), -y + Math.sin(a) * r * q * n]; };
    const run = [0]; for (let j = 1; j < m; j++) run.push(run[j - 1] + Math.hypot((prof[j][0] - prof[j - 1][0]) * r, (prof[j][1] - prof[j - 1][1]) * h));
    // 平滑的法線：遠看是一團，不是一顆多面體
    const s0 = Q.p.length / 3; for (let j = 0; j < m; j++) { const a0 = prof[Math.max(0, j - 1)], b0 = prof[Math.min(m - 1, j + 1)], nr = (b0[1] - a0[1]) * h, ny = (a0[0] - b0[0]) * r, l = Math.hypot(nr, ny) || 1; for (let i = 0; i <= sg; i++) { const a = TAU * i / sg + id, k = (0.34 + 0.62 * prof[j][1]) * (0.88 + 0.24 * rnd(id + (i % sg) * 3, j)); Q.p.push(...at3(i, j)); Q.n.push(Math.cos(a) * nr / l, ny / l, Math.sin(a) * nr / l); Q.c.push(tn.r * k, tn.g * k, tn.b * k); Q.u.push(-TAU * r * i / sg / 0.8, run[j] / 0.8); } }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < sg; i++) { const a = s0 + j * (sg + 1) + i, b = a + sg + 1; Q.i.push(a + 1, a, b); if (j < m - 2) Q.i.push(a + 1, b, b + 1); }
    // 表面：一片片小樹叢貼片（輪廓才不會是平滑的球）、細葉片、花
    const on = (v, a) => { let j = 1; while (j < m - 1 && prof[j][1] < v) j++; const p0 = prof[j - 1], p1 = prof[j], t = (v - p0[1]) / (p1[1] - p0[1] || 1), q = (p0[0] + (p1[0] - p0[0]) * t) * r; return [x + Math.cos(a) * q, y0 + h * v * 0.97, -y + Math.sin(a) * q]; };
    const cards = Math.round((o.dense || 30) * r * (r + h) * 1.1), ct = { r: tn.r * 3.3, g: tn.g * 1.85, b: tn.b * 2.5 }, big = o.loose ? 1.45 : 1;
    for (let i = 0; i < cards; i++) { const v = 0.1 + 0.86 * rnd(i, id + 60), a = i * 2.39996 + id * 1.3, b = on(v, a), e = (0.11 + 0.08 * rnd(i, id + 61)) * big, c = Math.cos(a), d = Math.sin(a), out = (0.09 + 0.12 * (1 - v)) * big, k = (0.55 + 0.6 * v) * (0.8 + 0.4 * rnd(i, id + 62)); CD.quad([b[0] + d * e, b[1] - e * 0.7, b[2] - c * e], [b[0] - d * e, b[1] - e * 0.7, b[2] + c * e], [b[0] - d * e + c * out, b[1] + e, b[2] + c * e + d * out], [b[0] + d * e + c * out, b[1] + e, b[2] - c * e + d * out], su, ct, [k * 0.8, k * 0.8, k * 1.1, k * 1.1], [c * 0.6, 0.8, d * 0.6]); }
    if (o.fl) for (let i = 0; i < Math.round(16 * r * (r + h)); i++) { const b = on(0.25 + 0.73 * rnd(i, id), i * 2.39996 + id + 1); ball(LF, at(b[0], -b[2]), 0, b[1] + 0.03, 0, 0.055 + 0.03 * rnd(i, 8), 0.045, 0.055 + 0.03 * rnd(i, 9), o.fl[i % o.fl.length], 5, 2); }
    if (o.lift) rod(K(x, y, 'prop'), V(x, y, -0.1), V(x, y, o.lift + 0.15), 0.05, 0.04, C('#6a5a45'), { seg: 5 });
    if (!o.free) w.addCircle(x, -y, Math.max(0.12, o.lift ? 0.14 : r * 0.8));
  };
}

export default function build(site, kit) {
  const g0 = ground(kit), { w, lv, V, K, N, at } = g0, T = w.D.tar, bush = shrubs(kit);
  const north = track(T.med[0]), south = track(T.med[1]), bank = track(T.bank);
  const fr = (x, y, ux, uy) => new Frame(x, -y, ux, -uy, uy, ux);                                          // 局部 x 沿 (ux, uy)、z 往右手邊
  const face = (x, y, dx, dy) => { const l = Math.hypot(dx, dy), nx = dx / l, nz = -dy / l; return new Frame(x, -y, nz, -nx, nx, nz); };   // 牌子：正面朝 (dx, dy)
  const mid = (x) => { let bn = null, bs = null; for (const [L, f] of [[north, (p) => (bn = p)], [south, (p) => (bs = p)]]) { let i = 0; while (i < L.P.length - 2 && L.P[i + 1][0] < x) i++; const a = L.P[i], b = L.P[i + 1], t = (x - a[0]) / (b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); f([x, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l]); } return [x, (bn[1] + bs[1]) / 2, bn[2], bn[3]]; };
  const GR0 = [C('#5f7a36'), C('#7c8a44')], hot = [C('#d4522a'), C('#e2822e'), C('#c93a2c'), C('#d9a53a'), C('#7f8f3a')];

  // ================================================================ 灰石花槽：上寬下窄的長方盆，橘紅色的變葉木
  const planter = (x, y, ux, uy, id) => {
    const F = fr(x, y, ux, uy), g = lv(x, y) + 0.02, Q = K(x, y, 'prop'), B = N(x, y, 'awn'), st = C('#8d8b84'), a = [0.62, 0.24], b = [0.76, 0.33], h = 0.52, c = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
    for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4]; fan(Q, [F.p(p[0] * a[0], g - 0.05, p[1] * a[1]), F.p(q[0] * a[0], g - 0.05, q[1] * a[1]), F.p(q[0] * b[0], g + h, q[1] * b[1]), F.p(p[0] * b[0], g + h, p[1] * b[1])], st, [0.75, 0.75, 1, 1]); }
    F.box(Q, -b[0] - 0.05, b[0] + 0.05, g + h, g + h + 0.09, -b[1] - 0.05, b[1] + 0.05, shade(st, 1.08), 'fblrt', 0);
    F.box(Q, -b[0] + 0.07, b[0] - 0.07, g + h + 0.09, g + h + 0.1, -b[1] + 0.07, b[1] - 0.07, C('#4a3a2c'), 't', 0);
    for (let i = 0; i < 46; i++) { const u = (rnd(i, id) - 0.5) * 1.35, z = (rnd(i, id + 1) - 0.5) * 0.5, t = rnd(i, id + 2), p = F.p(u, g + h + 0.06 + 0.34 * t * (1 - Math.abs(u) * 0.5), z); leaf(B, p, i * 2.4, 0.35 + 0.8 * rnd(i, id + 3), 0.22 + 0.1 * rnd(i, id + 4), 0.05, hot[Math.floor(rnd(i, id + 5) * 5)], 0.75 + 0.5 * rnd(i, id + 6)); }
    for (const o of [-0.5, 0, 0.5]) { const p = F.p(o, 0, 0); w.addCircle(p[0], p[2], 0.34); }
  };
  PLANTERS.forEach((x, i) => { const [a, b, ux, uy] = mid(x); planter(a, b, ux, uy, i * 11 + 3); });
  planter(329.6, -190.1, 0.87, -0.5, 401);

  // 細長那一段的頂面是水泥，縫裡冒出一叢叢草
  for (let i = 0; i < 90; i++) { const [a, b, ux, uy] = mid(203 + 122 * rnd(i, 70)), o = (rnd(i, 71) - 0.5) * 0.9, x = a - uy * o, y = b + ux * o, B = N(x, y, 'awn'), n = 5 + Math.floor(5 * rnd(i, 72)); for (let k = 0; k < n; k++) leaf(B, V(x, y, 0.01), k * 2.4 + i, 0.5 + 0.7 * rnd(k, i), 0.14 + 0.14 * rnd(k, i + 1), 0.012, GR0[k % 2], 0.7 + 0.5 * rnd(k, i + 2)); }

  // ================================================================ 雙臂燈桿：深綠鑄鐵（上面一根橫桿、兩邊彎撐、扁平的燈頭）
  const lamp = (x, y, ux, uy, grey) => {
    const F = fr(x, y, ux, uy), g = lv(x, y), Q = K(x, y, 'prop'), c = grey ? C('#8f9698') : C('#2f5a44'), c2 = shade(c, 0.8), H = grey ? 9.6 : 8.3;
    if (grey) { cyl(Q, F, 0, 0, 0.17, 0.09, g - 0.1, g + H, c, { seg: 8, m: 0 }); box(Q, F, -0.2, 0.2, g + 3.3, g + 4.0, 0.12, 0.32, C('#b9bdbc'), 'fblrtd', 0); }
    else {
      lathe(Q, F, 0, 0, [[0.26, g - 0.1], [0.26, g + 0.12], [0.21, g + 0.2], [0.17, g + 0.5], [0.18, g + 0.95], [0.21, g + 1.02], [0.21, g + 1.1], [0.12, g + 1.2], [0.1, g + 2.6], [0.13, g + 2.66], [0.13, g + 2.74], [0.085, g + 2.82], [0.06, g + H]], c, { seg: 10 });
    }
    F.box(Q, -0.045, 0.045, g + H - 0.06, g + H + 0.04, -1.9, 1.9, c, 'fblrtd', 0);                            // 橫桿：跟路垂直，兩邊各伸到車道上
    for (const s of [-1, 1]) {
      const A = [[0, H - 1.25], [0.28, H - 0.62], [0.7, H - 0.2], [1.15, H - 0.05]]; for (let i = 0; i < 3; i++) rod(Q, F.p(0, g + A[i][1], s * A[i][0]), F.p(0, g + A[i + 1][1], s * A[i + 1][0]), 0.026, 0.026, c, { seg: 4 });
      F.box(Q, -0.15, 0.15, g + H - 0.02, g + H + 0.08, Math.min(s * 1.6, s * 2.4), Math.max(s * 1.6, s * 2.4), c2, 'fblrt', 0); F.box(Q, -0.12, 0.12, g + H - 0.035, g + H - 0.02, Math.min(s * 1.68, s * 2.32), Math.max(s * 1.68, s * 2.32), C('#f3efe0'), 'd', 0);
    }
    w.addCircle(x, -y, grey ? 0.2 : 0.26);
  };
  for (const [x] of LAMPS) { const [a, b, ux, uy] = mid(x); lamp(a, b, ux, uy, 0); }
  for (const [x, y, ux, uy, gr] of LAMPS2) { const l = Math.hypot(ux, uy); lamp(x, y, ux / l, uy / l, gr); }

  // ================================================================ 黃色菱形警告牌（自己畫的簡單圖形）
  const signArt = { fork: (c, S) => { c.lineWidth = S * 0.075; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(S / 2 + s * S * 0.05, S * 0.33); c.lineTo(S / 2 + s * S * 0.2, S * 0.62); c.stroke(); c.beginPath(); c.moveTo(S / 2 + s * S * 0.27, S * 0.74); c.lineTo(S / 2 + s * S * 0.1, S * 0.62); c.lineTo(S / 2 + s * S * 0.29, S * 0.54); c.fill(); } },
    walk: (c, S) => { c.beginPath(); c.arc(S * 0.52, S * 0.27, S * 0.055, 0, TAU); c.fill(); c.lineCap = 'round'; for (const [P, l] of [[[0.51, 0.36, 0.48, 0.55], 0.1], [[0.48, 0.55, 0.57, 0.65, 0.58, 0.77], 0.055], [[0.48, 0.55, 0.43, 0.66, 0.34, 0.74], 0.055], [[0.51, 0.38, 0.6, 0.47, 0.67, 0.46], 0.04], [[0.5, 0.38, 0.41, 0.44, 0.37, 0.53], 0.04]]) { c.lineWidth = S * l; c.beginPath(); c.moveTo(P[0] * S, P[1] * S); for (let i = 2; i < P.length; i += 2) c.lineTo(P[i] * S, P[i + 1] * S); c.stroke(); } } };
  const cells = {}, S0 = 128, dia = (k) => cells[k] || (cells[k] = kit.art(S0, S0, (c, W) => { c.fillStyle = '#e8a01c'; c.fillRect(0, 0, W, W); c.strokeStyle = '#1b1a18'; c.lineWidth = W * 0.018; c.beginPath(); [[0.5, 0.045], [0.955, 0.5], [0.5, 0.955], [0.045, 0.5]].forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a * W, b * W)); c.closePath(); c.stroke(); c.fillStyle = '#1b1a18'; signArt[k](c, W); }));
  const sign = (x, y, dx, dy, kind, r = 0.52, yc = 2.15) => {
    const G = face(x, y, dx, dy), g = lv(x, y), u = dia(kind), Q = K(x, y, 'prop'), L = N(x, y, 'lsign'), D4 = [[0, -r], [r, 0], [0, r], [-r, 0]], UV = [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]].map(([a, b]) => [u[0] + (u[2] - u[0]) * a, u[1] + (u[3] - u[1]) * b]);
    rod(Q, V(x, y, -0.2), V(x, y, yc + r * 0.6), 0.035, 0.035, C('#9a9fa0'), { seg: 6 });
    fan(L, D4.map(([a, b]) => G.p(a, g + yc + b, 0.062)), WHITE, 1, UV); fan(Q, D4.map(([a, b]) => G.p(a, g + yc + b, 0.045)), C('#c98a18')); fan(Q, D4.slice().reverse().map(([a, b]) => G.p(a, g + yc + b, 0.04)), C('#9a9c9b'), 0.85);
    w.addCircle(x, -y, 0.1);
  };
  sign(350.2, -219.0, 0.5, -0.87, 'fork', 0.62, 1.75);                                                        // 貓雕像島的南尖
  sign(342.9, -181.2, -0.86, 0.5, 'walk'); sign(349.6, -184.0, -0.9, 0.42, 'walk', 0.46); sign(341.2, -231.4, 0.46, -0.89, 'walk', 0.44, 2.5);

  // ================================================================ 花圃裡的東西
  const strappy = (x, y, h, n, cols, id, wd = 0.045, sp = 0.35) => { const B = N(x, y, 'awn'); for (let i = 0; i < n; i++) { const a = i * 2.4 + id, q = 0.06 + sp * rnd(i, id) * 0.5; leaf(B, V(x + Math.cos(a) * q, y - Math.sin(a) * q, h * 0.1 * rnd(i, id + 1)), a, 0.75 + 0.65 * rnd(i, id + 2), h * (0.75 + 0.4 * rnd(i, id + 3)), wd, cols[Math.floor(rnd(i, id + 4) * cols.length)], 0.65 + 0.65 * rnd(i, id + 5)); } };
  const RED = [C('#7c2434'), C('#9c2f3e'), C('#5e2430'), C('#b4503a'), C('#6a5a34')], YEL = [C('#a8983a'), C('#c4863a'), C('#76803a'), C('#c86a34'), C('#5f7a36')], GRN = [C('#3f6a30'), C('#57803a'), C('#2f5428')], IX = [C('#e0532c'), C('#ee7a34'), C('#d63a26')], PK = [C('#d85a78'), C('#e8a0b0'), C('#c93a4a')];
  const pandan = (x, y, h, r, id) => {                                                                       // 林投／龍血樹：短幹上一大叢往外垂的長葉
    const Q = K(x, y, 'prop'), B = K(x, y, 'awn'); for (let i = 0; i < 3; i++) { const a = i * 2.1 + id; rod(Q, V(x, y, -0.1), V(x + Math.cos(a) * r * 0.22, y + Math.sin(a) * r * 0.22, h * 0.62), 0.09, 0.055, C('#7a6a52'), { seg: 5 }); }
    for (let i = 0; i < 84; i++) { const k = i % 3, a0 = k * 2.1 + id, a = i * 2.4 + rnd(i, id), p = V(x + Math.cos(a0) * r * 0.22, y + Math.sin(a0) * r * 0.22, h * (0.56 + 0.12 * rnd(i, id + 1))), up = -0.35 + 1.55 * rnd(i, id + 2); leaf(B, p, a, up, r * (0.8 + 0.3 * rnd(i, id + 3)), 0.045, GRN[i % 3], 0.55 + 0.6 * rnd(i, id + 4)); }
    w.addCircle(x, -y, 0.3);
  };
  // 西北那塊：開花的矮灌木、三棵圓球小樹、一棵黃綠葉的樹
  for (const [i, x, y, r, h, t, fl] of [[1, 334.7, -193.9, 0.62, 0.7, 0], [2, 335.9, -194.9, 0.75, 0.85, 1, PK], [3, 337.3, -194.0, 0.8, 0.95, 0], [4, 337.4, -196.2, 0.85, 1.0, 0], [5, 338.9, -195.3, 0.78, 0.9, 2], [6, 338.7, -198.1, 0.8, 0.95, 1, PK], [7, 340.4, -196.3, 0.8, 0.92, 0], [8, 340.2, -198.0, 0.62, 0.75, 2, IX], [9, 336.4, -193.4, 0.5, 0.6, 1, IX]]) bush(x, y, r, h, i * 7 + 1, { tint: [{ r: 0.55, g: 0.64, b: 0.55 }, { r: 0.7, g: 0.78, b: 0.62 }, { r: 1.05, g: 0.95, b: 0.5 }][t], fl });
  for (const [i, x, y, r] of [[1, 336.8, -195.3, 0.62], [2, 339.4, -196.8, 0.7], [3, 339.0, -199.2, 0.6]]) bush(x, y, r, r * 1.75, i * 13 + 60, { lift: 0.75, amp: 0.07, tint: { r: 0.52, g: 0.62, b: 0.52 } });
  bush(341.3, -196.6, 0.75, 1.7, 131, { lift: 1.1, amp: 0.22, tint: { r: 1.2, g: 1.05, b: 0.45 }, dense: 26 });
  // 東尖：前面整排變葉木、紅朱蕉，後面一棵大林投、一棵小盆景樹；邊上一圈深色石頭
  { let id = 200; for (const [x, y, k] of [[358.4, -201.9, 0], [359.5, -202.3, 1], [360.6, -202.7, 0], [361.7, -203.1, 1], [362.8, -203.4, 0], [358.1, -203.0, 1], [361.0, -203.8, 1], [362.2, -204.4, 0], [361.0, -205.2, 1], [359.6, -206.0, 0], [358.5, -206.4, 1], [358.2, -204.9, 0]]) { id += 7; strappy(x, y, k ? 0.46 : 0.54, 46, k ? YEL : RED, id, 0.055, 1.1); } }
  bush(358.5, -206.8, 0.5, 0.75, 301, { lift: 0.55, amp: 0.25, tint: { r: 0.5, g: 0.6, b: 0.5 } });
  for (let i = 0; i < 20; i++) { const t = i / 19, x = 357.9 + 6.2 * t, y = -201.2 - 2.3 * t; ball(K(x, y, 'prop'), at(x, y), 0, lv(x, y) + 0.05, 0, 0.17 + 0.06 * rnd(i, 3), 0.13 + 0.08 * rnd(i, 4), 0.14, shade(C(i % 2 ? '#3a3233' : '#4a3f40'), 0.75), 5, 2); }
  // 南尖：黃葉、紅朱蕉、兩叢圓丘
  { let id = 330; for (const [x, y, k] of [[347.6, -213.7, 0], [348.9, -213.9, 1], [350.2, -214.1, 0], [351.6, -214.3, 1], [352.4, -214.6, 0], [348.6, -215.3, 1], [351.4, -215.8, 1], [350.3, -217.5, 0], [349.5, -216.9, 1]]) { id += 5; strappy(x, y, k ? 0.5 : 0.6, 40, k ? YEL : RED, id, 0.055, 1.0); } }
  pandan(351.6, -215.0, 2.3, 1.7, 3);                                                                  // 街景裡貓的左邊那棵大的在南尖，不擋住貓
  bush(349.4, -215.9, 0.6, 0.8, 380, { tint: { r: 0.9, g: 0.85, b: 0.5 } });

  // ================================================================ 銀行前面：沿路緣石的銀灰直條欄杆，中間一個缺口
  {
    const sv = C('#a9b0b3'), sX = bank.near(337.6, -215.2), sG0 = bank.near(347.2, -234.1), sG1 = bank.near(348.9, -237.6), sE = bank.near(366.0, -267.2);
    for (const [a, b] of [[sX, sG0], [sG1, sE]]) {
      const m = Math.max(1, Math.round((b - a) / 2.0)), P = Array.from({ length: m + 1 }, (_, i) => bank.at(a + (b - a) * i / m, -0.62));
      P.forEach((p, i) => { const Q = K(p.x, p.y, 'prop'), n = N(p.x, p.y, 'prop'); rod(Q, V(p.x, p.y, -0.1), V(p.x, p.y, 1.08), 0.032, 0.032, sv, { seg: 6 }); if (i === m) return;
        const q = P[i + 1]; for (const [h, r] of [[1.02, 0.026], [0.86, 0.018], [0.14, 0.02]]) rod(Q, V(p.x, p.y, h), V(q.x, q.y, h), r, r, sv, { seg: 5 });
        for (let k = 1; k < 14; k++) { const t = k / 14, x = p.x + (q.x - p.x) * t, y = p.y + (q.y - p.y) * t; rod(n, V(x, y, 0.14), V(x, y, 0.86), 0.0095, 0.0095, sv, { seg: 3 }); }
        w.addSeg(p.x, -p.y, q.x, -q.y, false, lv(p.x, p.y) + (kit.baseY || 0) - 1, lv(p.x, p.y) + (kit.baseY || 0) + 1.5); });
    }
    // 花圃：圓球、圓丘、黃綠葉（金露花）、紅褐色的方籬。o：離路緣石多遠（2.9～5.6 是花圃）
    const TN = [{ r: 0.56, g: 0.68, b: 0.6 }, { r: 0.7, g: 0.8, b: 0.62 }, { r: 1.45, g: 1.2, b: 0.5 }], put = (x, y, r, h, id, o) => { if (!w.sunk(x, -y)) bush(x, y, r, h, id, o); };
    const skip = [bank.near(326.0, -200.4), bank.near(333.6, -208.2)];                                        // 往停車場的水泥小路
    let id = 500; for (let s = bank.near(324.2, -199.2); s < bank.len - 1.2;) {
      const u = rnd(id, 1), v = rnd(id, 2), far = s < sX, kd = [0, 1, 2, 0, 3, 1, 2, 0, 1, 3][Math.floor(rnd(id, 3) * 10)]; id++;
      if (s > skip[0] - 0.8 && s < skip[1]) { s = skip[1] + 0.05; continue; }
      const bx = s > bank.near(349.0, -236.4) && s < bank.near(350.8, -240.4);                                // 這一段是紅褐色的方籬（下面另外做）
      // 前排：0 修圓的深綠球、1 蓬鬆的灌木、2 黃綠葉叢、3 開紅花的矮叢
      const r = [0.62 + 0.5 * u, 0.7 + 0.35 * u, 0.6 + 0.35 * u, 0.6 + 0.2 * u][kd] + (far ? 0.2 : 0), h = [1.25, 1.1, 0.95, 0.75][kd] * r * (0.9 + 0.35 * v);
      if (!bx) { const p = bank.at(s, -(3.75 + 0.25 * v)); put(p.x, p.y, r, h, id, kd === 0 ? { tint: TN[0], amp: 0.07 } : { tint: TN[kd === 3 ? 1 : kd], amp: 0.24, loose: 1, fl: kd === 3 ? IX : null }); }
      const k2 = Math.floor(rnd(id, 5) * 3), q = bank.at(s + r * 0.7, -(5.0 + 0.15 * v)); if (v < 0.85) put(q.x, q.y, 0.5 + 0.3 * v + (far ? 0.35 : 0), 0.85 + 0.45 * u + (far ? 0.5 : 0), id + 900, { tint: TN[k2], amp: k2 ? 0.24 : 0.09, loose: k2 });
      s += r * 1.5 + 0.12;
    }
    { const p = bank.at(bank.near(345.0, -229.4), -4.4); put(p.x, p.y, 1.0, 2.3, 801, { cone: 1, tint: TN[0] }); const q = bank.at(bank.near(343.2, -225.7), -4.5); put(q.x, q.y, 1.25, 2.0, 802, { tint: TN[0] }); const t = bank.at(bank.near(340.2, -220.0), -4.4); put(t.x, t.y, 1.1, 1.6, 803, { tint: TN[2], amp: 0.22, loose: 1 }); }
    { // 紅褐色的方籬
      const a = bank.at(bank.near(349.0, -236.6), -3.7), b = bank.at(bank.near(350.8, -240.2), -3.7), L = Math.hypot(b.x - a.x, b.y - a.y), F = fr(a.x, a.y, (b.x - a.x) / L, (b.y - a.y) / L), g = lv(a.x, a.y), H = K(a.x, a.y, 'hedge'), tn = { r: 1.55, g: 0.66, b: 0.6 }, m = 7;
      for (let i = 0; i < m; i++) { const x0 = L * i / m, x1 = L * (i + 1) / m, j = (k, q) => 0.04 * (rnd(k, q) - 0.5), y1 = (k) => g + 0.95 + j(k, 5), z = 0.5; const f = (P, uv, k) => fan(H, P.map((p) => F.p(...p)), tn, k, uv), U = (x) => x / 0.8;
        f([[x0, g - 0.1, z], [x1, g - 0.1, z], [x1, y1(i + 1), z + j(i + 1, 6)], [x0, y1(i), z + j(i, 6)]], [[U(x0), 0], [U(x1), 0], [U(x1), 1.2], [U(x0), 1.2]], [0.5, 0.5, 1, 1]); f([[x1, g - 0.1, -z], [x0, g - 0.1, -z], [x0, y1(i), -z], [x1, y1(i + 1), -z]], [[U(x1), 0], [U(x0), 0], [U(x0), 1.2], [U(x1), 1.2]], [0.5, 0.5, 0.95, 0.95]); f([[x0, y1(i), z + j(i, 6)], [x1, y1(i + 1), z + j(i + 1, 6)], [x1, y1(i + 1), -z], [x0, y1(i), -z]], [[U(x0), 0], [U(x1), 0], [U(x1), 1.25], [U(x0), 1.25]], 1.15); }
      for (const [x, s] of [[0, -1], [L, 1]]) { const P = [[x, g - 0.1, -s * -0.5], [x, g - 0.1, s * -0.5], [x, g + 0.95, s * -0.5], [x, g + 0.95, s * 0.5]]; fan(H, P.map((p) => F.p(...p)), tn, [0.5, 0.5, 0.95, 0.95], [[0, 0], [1.2, 0], [1.2, 1.2], [0, 1.2]]); }
      for (let x = 0.4; x < L; x += 0.8) { const p = F.p(x, 0, 0); w.addCircle(p[0], p[2], 0.45); }
    }
    // 三支旗桿：兩面垂著的國旗、州旗，一支空的
    for (const [i, x, y] of [[0, 348.4, -245.1], [1, 347.3, -242.6], [2, 346.1, -240.0]]) {
      const F = at(x, y), g = lv(x, y), H = 11.6, Q = K(x, y, 'prop'), B = K(x, y, 'awn'); cyl(Q, F, 0, 0, 0.075, 0.045, g - 0.1, g + H, C('#c9cdce'), { seg: 7, m: 0 }); ball(Q, F, 0, g + H + 0.05, 0, 0.08, 0.08, 0.08, C('#d8c26a'), 6, 4); w.addCircle(x, -y, 0.12);
      if (i > 1) continue;
      const nx = 7, ny = i ? 8 : 14, FW = 1.7, FHt = 1.0, P = (a, b) => { const u = a / nx, v = b / ny; return F.p(0.06 + 0.42 * u + 0.05 * Math.sin(u * 9 + v * 2), g + H - 0.25 - v * FHt * (1 - 0.15 * u) - 1.25 * u ** 0.8, 0.1 * Math.sin(u * 10 + v) * (0.3 + u)); }; void FW;
      const red = C('#c8202a'), wh = C('#f1f0ec'), bl = C('#1f2f7a'), ye = C('#f0c11c'), bk = C('#17181a');
      for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) { const u = (a + 0.5) / nx, v = (b + 0.5) / ny, d = v - u; fan(B, [P(a, b + 1), P(a + 1, b + 1), P(a + 1, b), P(a, b)], i ? (Math.abs(d) < 0.16 ? (d > 0 ? red : bk) : ye) : u < 0.5 && v < 0.57 ? bl : b % 2 ? wh : red, 0.82 + 0.3 * (a % 2)); }
    }
  }

  // ================================================================ Grand Margherita 前面
  { // 一排羅比親王海棗：矮矮的褐色樹幹、細羽狀葉往外彎
    const pf = partUV(PARTS.FROND), FT = { r: 2.5, g: 2.3, b: 1.6 };
    const frond = (B, p, a, len, e0, k, dr, wd) => { const c = Math.cos(a), s = Math.sin(a), v = [0, 0.34, 0.67, 1], d = len / 3; let o = p, el = e0; for (let q = 0; q < 3; q++) { const n = [o[0] + c * Math.cos(el) * d, o[1] + Math.sin(el) * d, o[2] + s * Math.cos(el) * d], u0 = pf[1] + (pf[3] - pf[1]) * v[q], u1 = pf[1] + (pf[3] - pf[1]) * v[q + 1], y = wd * 0.35; B.quad([o[0] - s * wd, o[1] - y, o[2] + c * wd], [o[0] + s * wd, o[1] - y, o[2] - c * wd], [n[0] + s * wd, n[1] - y, n[2] - c * wd], [n[0] - s * wd, n[1] - y, n[2] + c * wd], [pf[0], u0, pf[2], u1], FT, [k * 0.8, k * 0.8, k * 1.08, k * 1.08], [0, 1, 0]); o = n; el -= dr; } };
    const palm = (x, y, h, id) => { const Q = K(x, y, 'prop'), B = K(x, y, 'leaf'), top = V(x, y, h), tc = C('#6b5640'); const nr = Math.round(h / 0.085), pr = [[0.15, lv(x, y) - 0.1]]; for (let i = 0; i <= nr; i++) { const t = i / nr, b = 0.085 + 0.05 * t + 0.03 * (1 - t) ** 3, y1 = lv(x, y) + h * t; pr.push([b + 0.028 + 0.012 * rnd(i, id), y1], [b, y1 + 0.03]); } lathe(Q, at(x, y), 0, 0, pr, tc, { seg: 8, k: (j) => (j % 2 ? 1.1 : 0.55) }); for (let i = 0; i < 14; i++) { const a = i * 2.4, z = h * (0.72 + 0.26 * i / 14), c = Math.cos(a), d = Math.sin(a), p = V(x, y, z); rod(N(x, y, 'prop'), [p[0] + c * 0.1, p[1], p[2] + d * 0.1], [p[0] + c * 0.2, p[1] + 0.12, p[2] + d * 0.2], 0.022, 0.012, C('#8a7350'), { seg: 3 }); } for (let i = 0; i < 18; i++) { const t = i / 18; frond(B, [top[0], top[1] + 0.02, top[2]], i * 2.4 + id, 1.3 + 0.3 * rnd(i, id), -0.2 + 1.5 * t, 0.7 + 0.4 * rnd(i, id + 2), 0.66 + 0.16 * (1 - t), 0.13); }
      const LN = N(x, y, 'awn'), ol = [C('#63803a'), C('#76903f'), C('#547034')]; for (let i = 0; i < 28; i++) {
        const t = i / 28, a = i * 2.4 + id + 0.7, len = 1.35 + 0.4 * rnd(i, id + 6), c = Math.cos(a), d = Math.sin(a), n = 5, kc = 0.72 + 0.4 * t + 0.2 * rnd(i, id + 7), cl = ol[i % 3]; let o = [top[0], top[1] + 0.03, top[2]], el = -0.1 + 1.45 * t;
        for (let q = 0; q < n; q++) { const L = len / n, e = [o[0] + c * Math.cos(el) * L, o[1] + Math.sin(el) * L, o[2] + d * Math.cos(el) * L]; fan(LN, [[o[0] - d * 0.012, o[1], o[2] + c * 0.012], [o[0] + d * 0.012, o[1], o[2] - c * 0.012], e], cl, kc * 1.1);
          for (let g = q ? 0 : 1; g < 3; g++) for (const sd of [-1, 1]) { const f = g / 3, p = [0, 1, 2].map((u) => o[u] + (e[u] - o[u]) * f), wl = 0.3 * Math.sin(Math.PI * (0.18 + 0.72 * (q + f) / n)), b = 0.016; fan(LN, [[p[0] - c * b, p[1], p[2] - d * b], [p[0] + c * b, p[1], p[2] + d * b], [p[0] + c * wl * 0.55 - d * sd * wl, p[1] + Math.sin(el) * wl * 0.4 - wl * 0.38, p[2] + d * wl * 0.55 + c * sd * wl]], cl, kc * (0.85 + 0.3 * rnd(g + q * 3, i + sd))); }
          o = e; el -= 0.36 + 0.14 * rnd(i, id + 8); } } w.addCircle(x, -y, 0.2); };
    for (let i = 0; i < 10; i++) { const t = i / 9; palm(357.2 + 13.2 * t, -185.5 - 3.9 * t + 0.25 * (rnd(i, 3) - 0.5), 1.15 + 0.5 * rnd(i, 4), i * 3 + 1); }
    for (const [i, x, y] of [[0, 376.6, -191.1], [1, 379.4, -191.9], [2, 383.0, -192.4]]) palm(x, y, 1.0 + 0.3 * i, 71 + i);
    pandan(359.6, -188.3, 2.6, 1.7, 9); { const fu = partUV(PARTS.FAN), B = K(375.4, -190.4, 'leaf'); for (let i = 0; i < 26; i++) { const a = i * 2.4, e = 0.15 + 1.25 * (i / 26), l = 1.5 + 0.3 * rnd(i, 5), c = Math.cos(a), d = Math.sin(a), p = V(375.4, -190.4, 0.25), q = [p[0] + c * Math.cos(e) * l * 0.55, p[1] + Math.sin(e) * l * 0.75, p[2] + d * Math.cos(e) * l * 0.55], w0 = 0.62, u = [Math.cos(e - 0.5) * c, Math.sin(e - 0.5), Math.cos(e - 0.5) * d]; rod(N(375.4, -190.4, 'prop'), p, q, 0.014, 0.01, C('#7f8f52'), { seg: 3 }); B.quad([q[0] + d * w0, q[1], q[2] - c * w0], [q[0] - d * w0, q[1], q[2] + c * w0], [q[0] - d * w0 + u[0] * 1.1, q[1] + u[1] * 1.1, q[2] + c * w0 + u[2] * 1.1], [q[0] + d * w0 + u[0] * 1.1, q[1] + u[1] * 1.1, q[2] - c * w0 + u[2] * 1.1], fu, { r: 1.4, g: 1.45, b: 1.1 }, [0.75, 0.75, 1.1, 1.1], [0, 1, 0]); } w.addCircle(375.4, 190.4, 0.5); }                                                // 右邊一大叢扇葉的
  }
  { // 穿過草地的小路：架高一點的灰色鋪面、兩邊銀色扶手
    const sv = C('#a9b0b3'), sl = C('#8f9088');
    for (const [a, b] of [[[354.9, -183.4], [352.6, -187.4]]]) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), F = fr(a[0], a[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L), g = lv(...a); F.box(K(...a, 'prop'), 0, L, g - 0.2, g + 0.06, -0.85, 0.85, sl, 'fblrt', 0);
      for (const z of [-0.8, 0.8]) { const m = 2; for (let i = 0; i <= m; i++) rod(K(...a, 'prop'), F.p(0.15 + (L - 0.3) * i / m, g, z), F.p(0.15 + (L - 0.3) * i / m, g + 1.0, z), 0.026, 0.026, sv, { seg: 5 }); for (const h of [0.55, 1.0]) rod(K(...a, 'prop'), F.p(0.15, g + h, z), F.p(L - 0.15, g + h, z), 0.024, 0.024, sv, { seg: 5 }); const p = F.p(0.15, 0, z), q = F.p(L - 0.15, 0, z); w.addSeg(p[0], p[2], q[0], q[2], false, g + (kit.baseY || 0) - 1, g + (kit.baseY || 0) + 1.3); }
    }
  }
  for (const [x, y] of [[312.6, -159.6], [320.6, -166.2], [328.4, -171.4], [335.6, -175.9], [343.4, -180.1], [350.6, -182.6], [335.8, -157.6], [345.2, -163.4], [354.0, -169.0], [334.2, -147.4], [385.5, -190.4]]) {      // 白球燈
    const F = at(x, y), g = lv(x, y), Q = K(x, y, 'prop'); cyl(Q, F, 0, 0, 0.07, 0.05, g - 0.1, g + 4.15, C('#aeb2ae'), { seg: 7, m: 0 }); cyl(Q, F, 0, 0, 0.12, 0.12, g + 4.12, g + 4.22, C('#8f9390'), { seg: 8, m: 0, top: true }); ball(Q, F, 0, g + 4.45, 0, 0.25, 0.25, 0.25, C('#fbfaf2'), 10, 6, 1.15); w.addCircle(x, -y, 0.12);
  }
  { let id = 640; for (const [x, y, r, t] of [[335.4, -149.0, 0.8, 0], [335.6, -153.4, 0.7, 1], [339.6, -155.4, 0.75, 0], [342.4, -158.4, 0.7, 2], [349.4, -163.4, 0.7, 0], [351.0, -165.8, 0.6, 1], [311.6, -158.6, 0.7, 0], [313.4, -159.0, 0.55, 2]]) bush(x, y, r, r * 1.25, ++id, { tint: [{ r: 0.58, g: 0.68, b: 0.56 }, { r: 0.75, g: 0.82, b: 0.65 }, { r: 1.1, g: 1.0, b: 0.5 }][t] }); }   // 飯店西翼牆腳
  // 銀行東南角的三角草地：一排圓丘
  { let id = 700; for (const [x, y] of [[371.6, -280.4], [373.4, -281.8], [374.6, -283.8], [374.8, -286.2], [373.2, -288.4], [370.8, -290.0], [364.6, -293.8], [360.2, -295.8]]) bush(x, y, 0.75 + 0.3 * rnd(id, 1), 0.95 + 0.4 * rnd(id, 2), ++id, { tint: { r: 0.64, g: 0.74, b: 0.6 }, fl: id % 3 ? null : IX }); }
}
