// Tun Jugah 和歡樂茶室中間的車道、草地、後巷（使用者 2026-12-29 附 2026-02 街景：「tun jugah的另外一側你也沒有做好，裏面不是長這樣的」）：
// 綠色三球路燈、不准進入牌、灰色防撞柱、三角錐、綠色拱頂的停車說明牌、碎石、斜斜的柏油小路和石板階、
// 斜坡和車道中間的長花槽（兩棵樹是 build_map.py 種的）、後巷轉角的路燈，後巷南邊店屋背後那一排矮棚。
// 路面、草地、石板人行道、黃線、減速帶在 tools/build_map.py 的 TJ_PLAN、build_marks.py 的 TJ_LINE／TJ_BARS。
// 座標：大樓自己的 T（x 沿著 Tunku Abdul Rahman 那面牆往西、z 往北，原點是外框西北角），跟 tools/build_map.py 的 TJ 一樣。位置是六張街景互相對、再對衛星圖的。
import { C, Frame, rod, fan, shade, WHITE, PARTS, partUV, cyl, disc, lathe, panel } from '../lmkit.js';
import { ball } from './cat_column.js';
const THREE = window.THREE, TAU = Math.PI * 2;

export const TJ = new Frame(426.5, 229.1, -0.8935, -0.4491, 0.4491, -0.8935);
export const rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 5.1) * 43758.5453; return v - Math.floor(v); };

// ---------------------------------------------------------------- 共用的零件（tun_jugah.js 的露台、花槽也用）
// 一個面，不管頂點順序：法線一律朝 out（世界座標的方向）
export function face(B, pts, out, col, k = 1, uv = null) {
  let nx = 0, ny = 0, nz = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]); }
  if (nx * out[0] + ny * out[1] + nz * out[2] < 0) { pts = pts.slice().reverse(); if (uv) uv = uv.slice().reverse(); if (Array.isArray(k)) k = k.slice().reverse(); }
  fan(B, pts, col, k, uv);
}
const dir = (F, x, z) => [F.tx * x + F.nx * z, 0, F.tz * x + F.nz * z], UP = [0, 1, 0];
// 任意多邊形的水平面（朝上）。m：貼圖一張幾公尺
export function flatPoly(B, F, poly, y, col, k = 1, m = 1.2) {
  for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
    const q = t.map((i) => poly[i]); face(B, q.map((p) => F.p(p[0], y, p[1])), UP, col, k, q.map((p) => [p[0] / m, p[1] / m]));
  }
}
const signed = (P) => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
// 往裡面縮 d 公尺
export function shrink(P, d) {
  const n = P.length, s = signed(P) > 0 ? 1 : -1;
  return P.map((p, i) => {
    const a = P[(i + n - 1) % n], b = P[(i + 1) % n]; let u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]]; const lu = Math.hypot(...u), lv = Math.hypot(...v); u = [u[0] / lu, u[1] / lu]; v = [v[0] / lv, v[1] / lv];
    const m = [-(u[1] + v[1]) * s, (u[0] + v[0]) * s], ml = Math.hypot(...m) || 1, c = Math.max(0.45, (-u[1] * s * m[0] + u[0] * s * m[1]) / ml); return [p[0] + m[0] / ml * d / c, p[1] + m[1] / ml * d / c];
  });
}
// 一道矮牆：沿著折線、兩面＋頂＋兩端。y1 可以是 (第幾點) => 高度
export function ribbon(B, F, pts, th, y0, y1, col, o = {}) {
  const n = pts.length, Y = (i) => (typeof y1 === 'function' ? y1(i) : y1), N = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const at = (i, s, y) => F.p(pts[i][0] + N[i][0] * th / 2 * s, y, pts[i][1] + N[i][1] * th / 2 * s), m = o.m || 1.2; let r = 0;
  for (let i = 0; i < n - 1; i++) {
    const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), u = [r / m, (r + L) / m], j = i + 1; r += L;
    for (const s of [1, -1]) face(B, [at(i, s, y0), at(j, s, y0), at(j, s, Y(j)), at(i, s, Y(i))], dir(F, N[i][0] * s, N[i][1] * s), col, o.k || 1, [[u[0], y0 / m], [u[1], y0 / m], [u[1], Y(j) / m], [u[0], Y(i) / m]]);
    face(B, [at(i, 1, Y(i)), at(j, 1, Y(j)), at(j, -1, Y(j)), at(i, -1, Y(i))], UP, o.top || col, o.kt || 1.15, [[u[0], 0], [u[1], 0], [u[1], th / m], [u[0], th / m]]);
  }
  for (const [i, j] of [[0, 1], [n - 1, n - 2]]) face(B, [at(i, 1, y0), at(i, -1, y0), at(i, -1, Y(i)), at(i, 1, Y(i))], dir(F, pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]), col, 0.9, [[0, y0 / m], [th / m, y0 / m], [th / m, Y(i) / m], [0, Y(i) / m]]);
}
export const wallSeg = (kit, F, pts, tall = false, y0, y1) => { const by = kit.baseY || 0; for (let i = 0; i < pts.length - 1; i++) { const a = F.p(pts[i][0], 0, pts[i][1]), b = F.p(pts[i + 1][0], 0, pts[i + 1][1]); kit.world.addSeg(a[0], a[2], b[0], b[2], tall, y0 === undefined ? y0 : y0 + by, y1 === undefined ? y1 : y1 + by); } };
// 花槽：一圈深灰石的矮牆、裡面的綠籬。H 0 = 只有土。cx, cz：放哪一格容器
export function planter(kit, F, poly, h, H, seed, o = {}) {
  const c = F.p(poly[0][0], 0, poly[0][1]), K = (n) => kit.core.get(c[0], c[2], n), N = (n) => kit.fine.get(c[0], c[2], n), P = K('prop'), col = o.col || C('#5a5a63'), y0 = o.y0 ?? -0.25, n = poly.length, s = signed(poly) > 0 ? -1 : 1;
  const inn = shrink(poly, 0.2);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = poly[i], b = poly[j], ex = b[0] - a[0], ez = b[1] - a[1], out = dir(F, -ez * s, ex * s);
    if (!(o.open || []).includes(i)) face(P, [F.p(a[0], y0, a[1]), F.p(b[0], y0, b[1]), F.p(b[0], h, b[1]), F.p(a[0], h, a[1])], out, col, [0.82, 0.82, 1, 1]);
    face(P, [F.p(a[0], h, a[1]), F.p(b[0], h, b[1]), F.p(inn[j][0], h, inn[j][1]), F.p(inn[i][0], h, inn[i][1])], UP, col, 1.22);
    face(P, [F.p(inn[i][0], h - 0.14, inn[i][1]), F.p(inn[j][0], h - 0.14, inn[j][1]), F.p(inn[j][0], h, inn[j][1]), F.p(inn[i][0], h, inn[i][1])], dir(F, ez * s, -ex * s), col, 0.7);
  }
  flatPoly(P, F, inn, h - 0.13, C('#4a3f31'), 1);
  wallSeg(kit, F, [...poly, poly[0]], false, -1, h + (H ? 0.4 : 0.1));
  if (!H) return;
  hedgeMass(kit, F, shrink(poly, 0.27), h - 0.13, h + H, seed, o);
}
// 修剪過、但毛毛的綠籬：外形照多邊形、表面插滿小葉叢
export function hedgeMass(kit, F, poly, y0, y1, seed, o = {}) {
  const c = F.p(poly[0][0], 0, poly[0][1]), HG = kit.core.get(c[0], c[2], 'hedge'), LF = kit.fine.get(c[0], c[2], 'leaf'), su = partUV(PARTS.SHRUB), n = poly.length, s = signed(poly) > 0 ? -1 : 1, top = shrink(poly, 0.1), ym = y1 - 0.1, tint = o.tint || { r: 1.45, g: 1.55, b: 1.05 };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = poly[i], b = poly[j], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez), out = dir(F, -ez * s, ex * s), v = (ym - y0) / 0.8;
    face(HG, [F.p(a[0], y0, a[1]), F.p(b[0], y0, b[1]), F.p(b[0], ym, b[1]), F.p(a[0], ym, a[1])], out, tint, [0.55, 0.55, 0.95, 0.95], [[0, 0], [L / 0.8, 0], [L / 0.8, v], [0, v]]);
    face(HG, [F.p(a[0], ym, a[1]), F.p(b[0], ym, b[1]), F.p(top[j][0], y1, top[j][1]), F.p(top[i][0], y1, top[i][1])], [out[0], 0.6, out[2]], tint, 1.05, [[0, 0], [L / 0.8, 0], [L / 0.8, 0.2], [0, 0.2]]);
    const m = Math.round(L * (o.side ?? 5)); for (let q = 0; q < m; q++) { const t = rnd(q, seed + i * 7), w = 0.17 + 0.08 * rnd(q, seed + 3), h = 0.24 + 0.1 * rnd(q, seed + 4), y = y0 + (ym - y0) * (0.1 + 0.75 * rnd(q, seed + 5)), px = a[0] + ex * t, pz = a[1] + ez * t, ux = ex / L * w, uz = ez / L * w, ox = -ez / L * s, oz = ex / L * s, kk = 0.75 + 0.4 * rnd(q, seed + 6);
      LF.quad(F.p(px - ux, y, pz - uz), F.p(px + ux, y, pz + uz), F.p(px + ux + ox * 0.12, y + h, pz + uz + oz * 0.12), F.p(px - ux + ox * 0.12, y + h, pz - uz + oz * 0.12), su, tint, [kk * 0.7, kk * 0.7, kk, kk], out); }
  }
  flatPoly(HG, F, top, y1, tint, 1.15, 0.8);
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of poly) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
  const inP = (x, z) => { let r = false; for (let i = 0, j = n - 1; i < n; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
  const cnt = Math.round((x1 - x0) * (z1 - z0) * (o.den ?? 9));
  for (let q = 0; q < cnt; q++) { const x = x0 + (x1 - x0) * rnd(q, seed + 11), z = z0 + (z1 - z0) * rnd(q, seed + 12); if (!inP(x, z)) continue; const a = rnd(q, seed + 13) * TAU, w = 0.2 + 0.09 * rnd(q, seed + 14), h = 0.2 + 0.14 * rnd(q, seed + 15), cx = Math.cos(a) * w, cz = Math.sin(a) * w, kk = 0.85 + 0.35 * rnd(q, seed + 16);
    LF.quad(F.p(x - cx, y1 - 0.08, z - cz), F.p(x + cx, y1 - 0.08, z + cz), F.p(x + cx, y1 + h, z + cz), F.p(x - cx, y1 + h, z - cz), su, tint, [kk * 0.7, kk * 0.7, kk, kk], UP); }
}
// 棕竹：一叢細桿，每枝幾片扇形葉
export function ladyPalm(kit, F, x, z, y, r, h, seed, m = 22) {
  const c = F.p(x, 0, z), LF = kit.fine.get(c[0], c[2], 'leaf'), LK = kit.core.get(c[0], c[2], 'leaf'), n = kit.fine.get(c[0], c[2], 'prop'), fu = partUV(PARTS.FAN);
  for (let i = 0; i < m; i++) {
    const a = i * 2.4 + rnd(i, seed), q = Math.sqrt((i + 0.5) / m) * r, hh = h * (0.62 + 0.38 * rnd(i, seed + 1)) * (1 - 0.25 * q / r), px = x + Math.cos(a) * q * 0.55, pz = z + Math.sin(a) * q * 0.55, tx = x + Math.cos(a) * q, tz = z + Math.sin(a) * q;
    if (i % 2) rod(n, F.p(px, y, pz), F.p(tx, y + hh, tz), 0.014, 0.01, C('#6d6a42'), { seg: 3 });
    for (let j = 0; j < 4; j++) { const b = a + j * TAU / 4 + rnd(i, seed + j + 3), L = 0.5 + 0.16 * rnd(i, seed + j + 9), up = 0.2 + 0.55 * rnd(i, seed + j + 15), y1 = y + hh * (1 - 0.16 * j), cx = Math.cos(b), cz = Math.sin(b), w = L * 0.52, k = 0.8 + 0.45 * rnd(i, seed + j + 21), B = (i + j) % 3 ? LF : LK;
      B.quad(F.p(tx + cz * w, y1, tz - cx * w), F.p(tx - cz * w, y1, tz + cx * w), F.p(tx - cz * w + cx * L, y1 + L * up, tz + cx * w + cz * L), F.p(tx + cz * w + cx * L, y1 + L * up, tz - cx * w + cz * L), fu, WHITE, [k * 0.7, k * 0.7, k, k], UP); }
  }
}
// 三條扁鐵的欄杆：站在矮牆頂上
export function rails(B, F, pts, y0, h = 0.5, col = C('#77706a')) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, o = F.p(a[0], 0, a[1]), G = new Frame(o[0], o[2], F.tx * ux + F.nx * uz, F.tz * ux + F.nz * uz, -F.tx * uz + F.nx * ux, -F.tz * uz + F.nz * ux), m = Math.max(1, Math.round(L / 1.5));
    for (const [y, t, d] of [[h, 0.045, 0.055], [h * 0.58, 0.04, 0.02], [h * 0.24, 0.04, 0.02]]) G.box(B, -0.02, L + 0.02, y0 + y - t, y0 + y, -d, d, col, 'fbtdlr', 0);
    for (let j = 0; j <= m; j++) if (j || !i) { const x = L * j / m; G.box(B, x - 0.03, x + 0.03, y0 - 0.02, y0 + h - 0.04, -0.03, 0.03, shade(col, 0.85), 'fblr', 0); }
  }
}

export default function build(site, kit) {
  const F = TJ, w = kit.world, at = (x, z) => F.p(x, 0, z), K = (x, z, n) => { const p = at(x, z); return kit.core.get(p[0], p[2], n); }, N = (x, z, n) => { const p = at(x, z); return kit.fine.get(p[0], p[2], n); };
  const post = (x, z, r = 0.12) => { const p = at(x, z); w.addCircle(p[0], p[2], r); };
  // 這一帶自己擺東西：路燈、護柱、花盆、路邊的摩托車都不要長進來
  if (w.addKeepOut) { const box = [[-46, 3, -63.5, -24], [-92, -40, -38, -26]]; w.addKeepOut((x, z, r = 0) => { const dx = x - F.ax, dz = z - F.az, a = dx * F.tx + dz * F.tz, b = dx * F.nx + dz * F.nz; return box.some(([p, q, u, v]) => a > p - r && a < q + r && b > u - r && b < v + r); }); }
  const steel = C('#8b9197'), grey = C('#8a8a86');

  // ================================================================ 綠色三球路燈（車道口的轉角）
  {
    const x = -34.55, z = -61.7, g = C('#3f7467'), Q = K(x, z, 'prop'), H = 4.3, R = 0.52;
    lathe(Q, F, x, z, [[0.13, -0.1], [0.13, 0.05], [0.085, 0.12], [0.075, 1.0], [0.062, 1.02], [0.055, H]], g, { seg: 8 });
    let a = F.p(x, H, z); for (let i = 1; i <= 9; i++) { const t = Math.PI * i / 9, b = F.p(x + R - Math.cos(t) * R, H + Math.sin(t) * R * 1.05, z); rod(Q, a, b, 0.036, 0.034, g, { seg: 5 }); a = b; }
    const jx = x + 2 * R, jy = H - 0.42; rod(Q, a, F.p(jx, jy, z), 0.034, 0.034, g, { seg: 5 }); ball(Q, F, jx, jy + 0.08, z, 0.07, 0.1, 0.07, g, 6, 4);
    for (let k = 0; k < 3; k++) {
      const t = 0.35 + k * TAU / 3, c = Math.cos(t), s = Math.sin(t), P = [[0, 0], [0.12, -0.24], [0.36, -0.3], [0.56, -0.2]].map(([r, y]) => F.p(jx + c * r, jy + y, z + s * r));
      for (let i = 0; i < 3; i++) rod(Q, P[i], P[i + 1], 0.024, 0.022, g, { seg: 4 }); const gx = jx + c * 0.52, gz = z + s * 0.52;
      cyl(Q, F, gx, gz, 0.09, 0.13, jy - 0.34, jy - 0.2, g, { seg: 7, m: 0, top: true, bottom: true }); ball(Q, F, gx, jy - 0.56, gz, 0.27, 0.25, 0.27, C('#f1f1ec'), 12, 8);
    }
    post(x, z, 0.16);
  }
  // 石板轉角、方孔蓋
  { const x = -35.6, z = -62.2, S = K(x, z, 'prop'); flatPoly(S, F, [[-34.45, -62.9], [-36.2, -62.95], [-36.3, -61.4], [-34.5, -60.9]], 0.03, C('#7d7c74')); flatPoly(S, F, [[-34.95, -62.2], [-35.85, -62.25], [-35.85, -61.75], [-34.95, -61.7]], 0.045, C('#55544f')); for (let i = 0; i < 6; i++) flatPoly(N(x, z, 'prop'), F, [[-35.05 - i * 0.13, -62.1], [-35.11 - i * 0.13, -62.1], [-35.11 - i * 0.13, -61.8], [-35.05 - i * 0.13, -61.8]], 0.058, C('#26251f')); }

  // ================================================================ 不准進入（從浮羅岸這一頭不能開進來）
  const pole = (x, z, h, r = 0.035, col = steel) => { cyl(K(x, z, 'prop'), F, x, z, r, r, -0.1, h, col, { seg: 6, m: 0, top: true }); post(x, z, 0.1); };
  {
    const x = -34.5, z = -60.75, o = at(x, z), G = new Frame(o[0], o[2], -F.tx, -F.tz, -F.nx, -F.nz), Q = K(x, z, 'prop'); pole(x, z, 2.5, 0.032, C('#9aa08f'));
    disc(Q, G, 0, 2.3, 0.33, 0.05, C('#c9221f'), { seg: 22 }); disc(Q, G, 0, 2.3, 0.345, 0.035, C('#e9e6df'), { seg: 22 }); panel(Q, G, -0.22, 0.22, 2.245, 2.355, 0.064, null, C('#f4f2ec'));
    const back = []; for (let i = 0; i < 22; i++) { const t = -TAU * i / 22; back.push(G.p(Math.cos(t) * 0.345, 2.3 + Math.sin(t) * 0.345, 0.03)); } fan(Q, back, C('#8d9292'));
  }
  // 四支灰色防撞柱＋橘色三角錐
  for (let i = 0; i < 4; i++) { const x = -34.75 - 0.04 * i, z = -59.95 + 0.72 * i, Q = K(x, z, 'prop'); cyl(Q, F, x, z, 0.075, 0.075, -0.1, 0.92, C('#7f8890'), { seg: 9, m: 0, top: true }); cyl(N(x, z, 'prop'), F, x, z, 0.078, 0.078, 0.74, 0.8, C('#b9bfc2'), { seg: 9, m: 0 }); post(x, z, 0.12); }
  for (const [x, z] of [[-35.05, -57.0]]) { const Q = K(x, z, 'prop'), o = C('#e2511f'), ww = C('#efece4'); F.box(Q, x - 0.19, x + 0.19, 0, 0.04, z - 0.19, z + 0.19, o, 'fblrt', 0); [[0.14, 0.1, 0.04, 0.3, o], [0.1, 0.075, 0.3, 0.44, ww], [0.075, 0.03, 0.44, 0.72, o]].forEach(([a, b, y0, y1, c]) => cyl(Q, F, x, z, a, b, y0, y1, c, { seg: 10, m: 0, top: y1 > 0.7 })); post(x, z, 0.16); }

  // ================================================================ 綠色拱頂的停車說明牌（字太小看不清，畫成短線條）
  {
    const PH = 0.3, zc = -58.95, xa = -37.55, xb = -38.95, o = at(xa, zc), W = xa - xb, G = new Frame(o[0], o[2], -F.tx, -F.tz, -F.nx, -F.nz), Q = K(xa, zc, 'prop'), n = N(xa, zc, 'prop'), g = C('#1f6a45'), wh = C('#eef0ea');
    pole(xa, zc, 3.05 + PH); pole(xb, zc, 3.05 + PH); { const p0 = G.p.bind(G); G.p = (x, y, z) => p0(x, y + PH, z); }
    const shape = (d, z, col, k, back) => { const x0 = 0.08 + d, x1 = W - 0.08 - d, r = (x1 - x0) / 2 - 0.2, cx = W / 2, P = [[x0, 1.42 + d], [x1, 1.42 + d], [x1, 3.02 - d * 0.5], [cx + r, 3.02 - d * 0.5]]; for (let i = 1; i < 12; i++) { const t = Math.PI * i / 12; P.push([cx + Math.cos(t) * r, 3.02 - d * 0.5 + Math.sin(t) * r * 0.98]); } P.push([cx - r, 3.02 - d * 0.5], [x0, 3.02 - d * 0.5]); const q = P.map(([a, b]) => G.p(a, b, z)); fan(Q, back ? q.reverse() : q, col, k); };
    shape(0, 0.05, wh, 1); shape(0.03, 0.064, g, 1.05); shape(0, 0.02, C('#8f9594'), 0.9, true); G.box(Q, 0.08, W - 0.08, 1.42, 3.02, 0.02, 0.05, wh, 'lrd', 0);
    // P：白框、深色底、白字
    G.box(n, W / 2 - 0.26, W / 2 + 0.26, 2.72, 3.28, 0.064, 0.078, wh, 'f', 0); G.box(n, W / 2 - 0.235, W / 2 + 0.235, 2.745, 3.255, 0.064, 0.092, C('#16324a'), 'f', 0);
    const p = (x0, x1, y0, y1) => panel(n, G, W / 2 + x0, W / 2 + x1, y0, y1, 0.106, null, wh); p(-0.13, -0.05, 2.8, 3.2); p(-0.05, 0.08, 3.13, 3.2); p(-0.05, 0.08, 2.95, 3.02); p(0.06, 0.13, 2.98, 3.17);
    let y = 2.62; for (const row of [[0.8, 0.045], [1, 0.028], [0.94, 0.028], [1, 0.028], [0, 0.03], [0.7, 0.045], [0.98, 0.028], [0.9, 0.028], [1, 0.028], [0, 0.03], [0.5, 0.045], [0.96, 0.028], [0, 0.02], [0.86, 0.028], [0.94, 0.028], [0, 0.03], [0.42, 0.026], [0.42, 0.026], [0.42, 0.026]]) {
      const hw = row[0] * 0.5, h = row[1]; if (hw && hw < 0.24) { for (const c of [-0.27, 0.27]) for (let i = 0; i < 4; i++) panel(n, G, W / 2 + c - 0.22 + i * 0.115, W / 2 + c - 0.14 + i * 0.115, y - h, y, 0.078, null, wh); }
      else if (hw) { let x = -hw, i = 0; while (x < hw - 0.03) { const L = Math.min(hw - x, 0.07 + 0.12 * rnd(i++, y * 97)); panel(n, G, W / 2 + x, W / 2 + x + L, y - h, y, 0.078, null, wh); x += L + 0.035; } }
      y -= h + 0.032;
    }
    const a = at(xa, zc), b = at(xb, zc); w.addSeg(a[0], a[2], b[0], b[2], false, -1, 3);
  }
  // 草地上的紅色消防栓、柏油小路、碎石、轉角的三道水泥階
  { const x = -36.9, z = -50.7, Q = K(x, z, 'prop'), r = C('#b3231e'); cyl(Q, F, x, z, 0.08, 0.08, -0.1, 0.5, r, { seg: 8, m: 0 }); ball(Q, F, x, 0.52, z, 0.1, 0.09, 0.1, r, 8, 5); F.box(Q, x - 0.16, x + 0.16, 0.34, 0.44, z - 0.05, z + 0.05, r, 'fblrtd', 0); post(x, z, 0.14); }
  { const Q = K(-39, -59, 'prop'); flatPoly(Q, F, [[-34.6, -61.15], [-36.4, -61.2], [-45.0, -59.75], [-44.35, -57.45], [-34.7, -57.45]], 0.022, C('#5b5954'), 1.05);
    flatPoly(Q, F, [[-34.95, -57.45], [-37.6, -57.45], [-37.9, -56.2], [-37.2, -54.6], [-36.3, -53.2], [-35.2, -53.0]], 0.026, C('#8c887e'), 1.0);
    const n = N(-36, -56, 'prop'); for (let i = 0; i < 260; i++) { const x = -34.9 - 2.8 * rnd(i, 1), z = -57.5 + 4.4 * rnd(i, 2), s = 0.014 + 0.026 * rnd(i, 3), a = rnd(i, 4) * 3, k = 0.75 + 0.5 * rnd(i, 5), p = at(x, z), G = new Frame(p[0], p[2], Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a)); if (x < -37.6 + (z + 57.5) * 0.45) continue; G.box(n, -s, s, 0, s * 1.2, -s * 0.7, s * 0.7, shade(C('#9a958a'), k), 'fblrt', 0); }
    for (let i = 0; i < 3; i++) { const z = -60.55 - i * 0.62, x0 = -44.7 + i * 0.1, x1 = -41.9 + i * 0.25; F.box(Q, x0, x1, 0, 0.1 - i * 0.025, z - 0.2, z + 0.2, C('#84827a'), 'fblrt', 0); } }

  // ================================================================ 斜坡和車道中間：矮牆欄杆、長花槽（種著兩棵樹）
  {
    const wall = [[-30.35, -46.2], [-29.95, -45.5], [-29.62, -44.3], [-29.55, -42.0], [-29.55, -38.75]], g = C('#5a5a63'), P = K(-30, -42, 'prop');
    ribbon(P, F, wall, 0.26, -0.3, (i) => [0.22, 0.32, 0.45, 0.62, 0.8][i], g); rails(N(-30, -42, 'prop'), F, [[-29.56, -43.4], [-29.55, -41.2]], 0.55, 0.5); rails(N(-30, -42, 'prop'), F, [[-29.55, -41.0], [-29.55, -38.85]], 0.72, 0.5); wallSeg(kit, F, wall, false, -1, 1.3);
    planter(kit, F, [[-29.5, -38.7], [-30.75, -38.45], [-31.25, -35.2], [-32.3, -32.1], [-33.6, -29.9], [-34.5, -28.2], [-34.7, -25.78], [-29.55, -25.78]], 0.82, 0.3, 41, { open: [6] });
    // 花槽外面一條水泥石板
    flatPoly(K(-33, -36, 'prop'), F, [[-30.75, -46.2], [-31.0, -45.9], [-31.2, -43.0], [-31.85, -38.3], [-33.0, -33.8], [-35.6, -29.7], [-39.2, -27.7], [-43.0, -27.35], [-78.6, -27.55], [-79.0, -25.7], [-34.7, -25.72], [-34.5, -28.2], [-33.6, -29.9], [-32.3, -32.1], [-31.25, -35.2], [-30.75, -38.45], [-29.7, -38.7], [-29.7, -44.3], [-30.1, -45.5]], 0.02, C('#77756c'), 1.05);
    const n = N(-34, -34, 'prop'), J = C('#4c4a43'); for (let i = 0; i < 28; i++) { const x = -42 - i * 1.35; F.box(n, x - 0.015, x + 0.015, 0, 0.034, -27.4, -25.72, J, 't', 0); }
    for (const [a, b] of [[[-29.7, -42.6], [-31.2, -42.6]], [[-29.7, -41.2], [-31.4, -41.2]], [[-29.7, -39.8], [-31.6, -39.8]], [[-31.05, -36.6], [-32.25, -36.4]], [[-31.6, -34.2], [-32.9, -33.9]], [[-32.6, -31.8], [-34.0, -32.0]], [[-34.4, -29.6], [-35.4, -30.2]], [[-36.0, -28.2], [-37.6, -28.7]]]) { const p = F.p(a[0], 0.032, a[1]), q = F.p(b[0], 0.032, b[1]); rod(n, p, q, 0.012, 0.012, J, { seg: 3 }); }
  }
  // 轉角的彎臂路燈和三支防撞柱、圓孔蓋
  { const x = -37.55, z = -35.75, Q = K(x, z, 'prop'); cyl(Q, F, x, z, 0.075, 0.05, -0.1, 6.1, steel, { seg: 7, m: 0 }); let a = F.p(x, 6.1, z); for (let i = 1; i <= 6; i++) { const t = i / 6 * 1.45, b = F.p(x + 1.7 * (1 - Math.cos(t)), 6.1 + 0.95 * Math.sin(t), z + 0.9 * (1 - Math.cos(t))); rod(Q, a, b, 0.045, 0.04, steel, { seg: 5 }); a = b; } const e = F.p(x + 2.35, 7.02, z + 1.25); rod(Q, a, e, 0.05, 0.09, C('#5d6266'), { seg: 6 }); post(x, z, 0.14); }
  for (const [x, z] of [[-37.1, -37.1], [-36.75, -38.6], [-36.45, -40.1]]) { cyl(K(x, z, 'prop'), F, x, z, 0.07, 0.07, -0.1, 0.9, C('#7f8890'), { seg: 8, m: 0, top: true }); post(x, z, 0.11); }
  const lid = (x, z, r, y = -0.15) => { const q = []; for (let i = 0; i < 16; i++) { const t = -TAU * i / 16; q.push(F.p(x + Math.cos(t) * r, y + 0.018, z + Math.sin(t) * r)); } face(N(x, z, 'prop'), q, UP, C('#3b3936')); for (let i = -2; i < 3; i++) F.box(N(x, z, 'prop'), x + i * r * 0.32 - 0.025, x + i * r * 0.32 + 0.025, y, y + 0.03, z - r * 0.75, z + r * 0.75, C('#5a5751'), 't', 0); };
  lid(-34.4, -37.4, 0.34); lid(-72.6, -28.6, 0.34); lid(-56, -30.6, 0.34);
  { const y = -0.15, n = N(-31, -57, 'prop'); F.box(n, -31.9, -30.5, y, y + 0.018, -58.6, -57.9, C('#7b776d'), 't', 0); for (let i = 0; i < 11; i++) F.box(n, -31.8 + i * 0.12, -31.74 + i * 0.12, y, y + 0.032, -58.5, -58.0, C('#24221f'), 't', 0); }   // 車道口的水溝柵

  // ================================================================ 後巷南邊：浮羅岸店屋背後的矮棚（鋅板披簷、鐵門、冷氣、水泥桶立的白管子）
  {
    const Z = -37.42, units = [ // x 範圍、前牆的 z、牆高、牆色、門（位置、寬、顏色、有沒有摺紋）、冷氣幾台、披簷的顏色
      [-44.0, -48.6, -33.4, 2.7, '#b9b3a6', [[1.2, 1.0, '#5f6a70', 0]], 1, '#8f9498'],
      [-48.8, -53.6, -32.9, 2.9, '#a9a49a', [[0.6, 2.6, '#7b8790', 1]], 0, '#9b9c98'],
      [-53.8, -58.9, -33.2, 2.6, '#c9c3b4', [[2.9, 0.95, '#4d5a62', 0]], 1, '#7f6a5c'],
      [-59.1, -64.0, -32.8, 3.0, '#8f98a0', [[0.4, 3.6, '#6d7a84', 1]], 1, '#a2a5a3'],
      [-64.2, -69.4, -33.0, 2.9, '#6f7680', [[0.5, 3.9, '#5b6673', 1]], 0, '#8d8a82'],
      [-69.5, -75.2, -32.8, 2.95, '#d69a52', [[0.7, 1.0, '#3f4854', 1], [2.1, 3.1, '#47505c', 1]], 2, '#a59f92'],
      [-75.4, -80.6, -33.2, 2.7, '#c4bdae', [[1.0, 1.0, '#5a4a40', 0]], 1, '#8f9498'],
      [-80.8, -86.0, -33.0, 2.8, '#b4ada0', [[0.8, 2.4, '#7b8790', 1]], 1, '#94908a'],
    ];
    units.forEach(([xa, xb, zf, h, col, doors, ac, rf], i) => {
      const o = at(xa, zf), L = xa - xb, G = new Frame(o[0], o[2], -F.tx, -F.tz, F.nx, F.nz), Q = K(xa, zf, 'plaster'), p = K(xa, zf, 'prop'), n = N(xa, zf, 'prop'), cc = shade(C(col), 1.25), d = zf - Z; // G：站在巷子裡面對它，x 往左；z 朝巷子
      const Gf = new Frame(at(xb, zf)[0], at(xb, zf)[2], F.tx, F.tz, F.nx, F.nz); // x 往右
      Gf.box(Q, 0, L, -0.3, h, -d, 0, cc, 'flr', 3); void G;
      Gf.box(p, 0, L, -0.3, 0.28, 0, 0.015, shade(cc, 0.5), 'ft', 0);
      // 披簷：後面高前面低，伸出去六十公分，一條一條的鋅板
      const y1 = h + 0.75, y0 = h - 0.05, m = Math.round(L / 0.42), rc = C(rf), out = 0.55;
      for (let j = 0; j < m; j++) { const a = L * j / m, b = L * (j + 1) / m, c = (a + b) / 2, k = 0.86 + 0.3 * rnd(j, i + 40); fan(K(xa, zf, 'awn'), [Gf.p(a, y0, out), Gf.p(c, y0 + 0.05, out), Gf.p(c, y1 + 0.05, -d), Gf.p(a, y1, -d)], rc, k); fan(K(xa, zf, 'awn'), [Gf.p(c, y0 + 0.05, out), Gf.p(b, y0, out), Gf.p(b, y1, -d), Gf.p(c, y1 + 0.05, -d)], rc, k * 0.82); }
      for (const x of [0, L]) { const q = [Gf.p(x, h, 0), Gf.p(x, h, -d), Gf.p(x, y1, -d), Gf.p(x, h + 0.75 * 0.02, 0)]; face(p, q, dir(F, x ? 1 : -1, 0), cc, 0.8); }
      for (let x = 0.3; x < L; x += 1.3) rod(n, Gf.p(x, h - 0.5, 0.02), Gf.p(x, y0 - 0.02, out - 0.08), 0.018, 0.018, C('#4b4a47'), { seg: 3 });
      for (const [x0, wd, dc, fold] of doors) {
        const c = C(dc), H = 2.15; Gf.box(p, x0 - 0.06, x0 + wd + 0.06, 0, H + 0.06, 0, 0.03, shade(c, 0.55), 'flrt', 0);
        if (fold) { const q = Math.round(wd / 0.22); for (let j = 0; j < q; j++) { const a = x0 + wd * j / q, b = x0 + wd * (j + 1) / q, mm = (a + b) / 2; fan(p, [Gf.p(a, 0.04, 0.045), Gf.p(mm, 0.04, 0.09), Gf.p(mm, H, 0.09), Gf.p(a, H, 0.045)], c, 0.85); fan(p, [Gf.p(mm, 0.04, 0.09), Gf.p(b, 0.04, 0.045), Gf.p(b, H, 0.045), Gf.p(mm, H, 0.09)], c, 1.08); } }
        else { Gf.box(p, x0, x0 + wd, 0.04, H, 0.03, 0.055, c, 'f', 0); Gf.box(n, x0 + wd - 0.16, x0 + wd - 0.1, 0.95, 1.1, 0.055, 0.1, steel, 'flrt', 0); }
      }
      for (let j = 0; j < ac; j++) { const x = L - 1.2 - j * 1.05, y = h - 0.75; Gf.box(p, x - 0.42, x + 0.42, y, y + 0.56, 0.05, 0.36, C('#c9c6bb'), 'flrtd', 0); disc(n, Gf, x - 0.1, y + 0.28, 0.22, 0.375, C('#3a3b3a'), { seg: 12 }); disc(n, Gf, x - 0.1, y + 0.28, 0.06, 0.39, C('#8f8f88'), { seg: 6 }); Gf.box(n, x - 0.4, x + 0.4, y - 0.05, y, 0, 0.34, C('#6b5a48'), 'flrd', 0); rod(n, Gf.p(x + 0.44, y + 0.1, 0.05), Gf.p(x + 0.44, 0.1, 0.05), 0.018, 0.018, C('#d7d4c9'), { seg: 4 }); }
      wallSeg(kit, F, [[xa, Z], [xa, zf], [xb, zf], [xb, Z]], true);
    });
    // 長城攝影社背面的招牌（從右往左讀）
    { const o = at(-69.0, -33.0), G = new Frame(o[0], o[2], F.tx, F.tz, F.nx, F.nz), uv = kit.label('社影攝城長', { w: 3.6, h: 0.82, bg: '#e4dfd2', fg: '#a83a28', font: 'cjk' }); G.box(K(-67, -33, 'prop'), 0.2, 3.9, 3.42, 4.34, -0.5, -0.42, C('#dcd7ca'), 'flrtb', 0); panel(K(-67, -33, 'lsign'), G, 0.25, 3.85, 3.46, 4.3, -0.405, uv); for (const x of [0.6, 3.4]) rod(K(-67, -33, 'prop'), G.p(x, 2.9, -0.46), G.p(x, 3.5, -0.46), 0.03, 0.03, C('#55524c'), { seg: 4 }); }
    for (const x of [-70.4, -68.0, -66.6]) { const z = -32.3, p = N(x, z, 'prop'); cyl(p, F, x, z, 0.16, 0.19, -0.02, 0.26, C('#8d897e'), { seg: 9, m: 0, top: true }); cyl(p, F, x, z, 0.045, 0.045, 0.2, 0.95, C('#dfddd4'), { seg: 6, m: 0, top: true }); post(x, z, 0.18); }
    for (const [x, c] of [[-56.6, '#23262a'], [-57.5, '#2b4a38'], [-62.9, '#23262a']]) { const z = -32.55, p = N(x, z, 'prop'); F.box(p, x - 0.28, x + 0.28, 0.06, 0.92, z - 0.3, z + 0.26, C(c), 'fblr', 0); F.box(p, x - 0.31, x + 0.31, 0.92, 1.0, z - 0.33, z + 0.3, shade(C(c), 1.3), 'fblrt', 0); post(x, z, 0.33); }   // 垃圾桶
  }
}
