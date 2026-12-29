// 大旗桿 Ibu Pertiwi 和它的廣場 Dataran Ibu Pertiwi（北岸，州議會和瑪格麗塔堡中間；使用者 2026-12-29：「主要是那個旗杆你沒有render出來」）。
// 桿高 99 公尺、砂拉越旗 25×12.5 公尺（旗布在 js/landmarks.js，掛的位置是這裡給的 world.flagPole）。
// 底座：九邊形的塔身（咖啡色金屬板＋金黃色沙漏形長條）、下面一圈黑紅兩色的盾形尖片、外面九根往外張的白鋼管和幾道環、頂上九片沖孔的白色尖板（像一頂冠）。前面的州徽不做。
// 尺寸是用 2024-01 的兩張環景反算的（照 99 公尺的桿頂校正）；廣場的形狀在 tools/north_bank.py（kuching.json 的 D.ibu，資料座標），地上的鋪面是 D.pave.tint。
import { C, WHITE, Frame, PARTS, partUV, paint, shade, fan, box, cyl, lathe, rod, hipRoof, gableRoof, wall, glazing, panel, rectWalls } from '../lmkit.js';
import { ground, leaf } from './bazaar_median.js';
const TAU = Math.PI * 2, RAD = Math.PI / 180, rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 5.3) * 43758.5453; return v - Math.floor(v); };
const PY = 1.3, FRONT = 60.1; // 台面比廣場高多少；正面（黑色石座、台階）朝哪個方位：正對古堡

// 白欄杆：沿著資料座標的折線走，跟著地面起伏。pts：[東, 北]；o：{ h, off 離地多少, gap 幾公尺一根, thick }
export function balustrade(kit, pts, o = {}) {
  const { w, V, K, N, base } = ground(kit), h = o.h || 0.95, off = o.off || 0, white = o.col || paint('#eeece4', 1.25), r = o.thick || 0.055;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 2.4));
    for (let j = 0; j < n; j++) {
      const f = (t) => [a[0] + (b[0] - a[0]) * (j + t) / n, a[1] + (b[1] - a[1]) * (j + t) / n], p = f(0), q = f(1), P = (t, y) => { const c = f(t); return V(c[0], c[1], y + off); }, B = K(p[0], p[1], 'lwall'), D = N(p[0], p[1], 'lwall');
      const at0 = P(0, 0), at1 = P(1, 0), rail = (y, rr, BB) => rod(BB, [at0[0], at0[1] + y, at0[2]], [at1[0], at1[1] + y, at1[2]], rr, rr, white, { seg: 4 });
      rail(h, r, B); rail(0.14, r * 0.8, D);
      rod(B, [at0[0], at0[1] - 0.3, at0[2]], [at0[0], at0[1] + h + 0.08, at0[2]], r * 1.6, r * 1.6, white, { seg: 4 });
      const m = Math.round(L / n / (o.gap || 0.3)); for (let k = 1; k < m; k++) { const t = k / m, c = [at0[0] + (at1[0] - at0[0]) * t, at0[1] + (at1[1] - at0[1]) * t, at0[2] + (at1[2] - at0[2]) * t]; rod(D, [c[0], c[1] + 0.12, c[2]], [c[0], c[1] + h, c[2]], r * 0.62, r * 0.62, white, { seg: 3, k: 0.95 }); }
      if (!o.open) w.addSeg(p[0], -p[1], q[0], -q[1], false, Math.min(at0[1], at1[1]) + base - 0.8, Math.max(at0[1], at1[1]) + base + 1.6);
    }
    const e = V(b[0], b[1], off); rod(K(b[0], b[1], 'lwall'), [e[0], e[1] - 0.3, e[2]], [e[0], e[1] + h + 0.08, e[2]], r * 1.6, r * 1.6, white, { seg: 4 });
  }
}
// 黑色的蘑菇頭燈桿
export function mushroom(kit, x, y, h = 7) {
  const { w, lv, K, at } = ground(kit), B = K(x, y, 'prop'), F = at(x, y), g = lv(x, y), ink = C('#1b1c1f');
  cyl(B, F, 0, 0, 0.1, 0.07, g - 0.2, g + h, ink, { seg: 7, m: 0 }); cyl(B, F, 0, 0, 0.17, 0.15, g - 0.2, g + 0.5, ink, { seg: 7, m: 0, top: true });
  lathe(B, F, 0, 0, [[0.12, g + h - 0.12], [0.44, g + h - 0.02], [0.44, g + h + 0.07], [0.02, g + h + 0.16]], ink, { seg: 12 }); cyl(B, F, 0, 0, 0.36, 0.36, g + h - 0.055, g + h - 0.045, C('#f4ead0'), { seg: 12, m: 0, bottom: true });
  w.addCircle(x, -y, 0.2);
}
// 變葉木：一叢往外散開的長葉子，紅、橘、黃、綠雜在一起
const CROTON = ['#d9861f', '#e0a92c', '#b8391f', '#7f9a2e', '#c85a1d', '#8f2a22', '#a9b035'].map(C);
function croton(kit, x, y, s, id) {
  const { V, N } = ground(kit), B = N(x, y, 'awn'), p = V(x, y, 0.1 * s), c0 = CROTON[Math.floor(rnd(id) * 7)], c1 = CROTON[Math.floor(rnd(id, 3) * 7)];
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + rnd(id, 5) * 6, up = 0.35 + 0.95 * (i / 9), h = 0.12 + 0.42 * (i / 9); leaf(B, [p[0], p[1] + h * s, p[2]], a, up, (0.62 - 0.22 * i / 9) * s, 0.1 * s, i % 3 ? c0 : c1, 0.85 + 0.35 * i / 9); }
}
export function crotons(kit, line, rows, gap, s, id = 0) {
  const S = [0]; for (let i = 1; i < line.length; i++) S.push(S[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const L = S[S.length - 1], n = Math.round(L / gap), { K, V } = ground(kit);
  for (let j = 0; j < n; j++) {
    const s0 = L * (j + 0.5) / n; let i = 0; while (i < line.length - 2 && S[i + 1] < s0) i++;
    const a = line[i], b = line[i + 1], l = S[i + 1] - S[i], t = (s0 - S[i]) / l, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, X = a[0] + (b[0] - a[0]) * t, Y = a[1] + (b[1] - a[1]) * t;
    for (let r = 0; r < rows; r++) { const o = (r - (rows - 1) / 2) * gap * 0.9 + (rnd(j, r + id) - 0.5) * 0.12; croton(kit, X + nx * o, Y + ny * o, s * (0.85 + 0.3 * rnd(j, r + 9 + id)), id * 1000 + j * 7 + r); }
    if (j % 3 === 0) { // 遠看用的矮矮一條（葉子太小、遠了不畫）
      const hw = rows * gap * 0.42, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], e = L / n * 1.5, P = (du, dv, h) => V(X + u[0] * du + nx * dv, Y + u[1] * du + ny * dv, h), c = CROTON[Math.floor(rnd(j, id + 31) * 7)], c2 = C('#6d4a24');
      const B = K(X, Y, 'prop'), T = 0.42 * s, q = (o1, h1, o2, h2, k) => fan(B, [P(-e, o1, h1), P(e, o1, h1), P(e, o2, h2), P(-e, o2, h2)], k < 1 ? c2 : c, k);
      q(-hw, 0, -hw * 0.6, T, 0.8); q(-hw * 0.6, T, hw * 0.6, T, 1.02); q(hw * 0.6, T, hw, 0, 0.9);
    }
  }
}
// 紅瓦小亭：矮台、八根白柱、兩層攢尖頂、三面白欄杆
export function pavilion(kit, x, y, deg, s = 2.75, tileC = '#9a4636') {
  const { w, lv, K, N, base } = ground(kit), a = deg * RAD, F = new Frame(x, -y, Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)), g = Math.max(lv(x, y), lv(x + s, y), lv(x - s, y), lv(x, y + s), lv(x, y - s)) + 0.12, white = paint('#f2f0ea', 1.4), P = K(x, y, 'lwall'), T = K(x, y, 'tile'), n = N(x, y, 'lwall'), H = 3.1, tile = C(tileC);
  box(P, F, -s - 0.3, s + 0.3, g - 1.6, g, -s - 0.3, s + 0.3, paint('#c9c5ba', 1.1));
  const ps = []; for (const u of [-1, 1]) for (const v of [-1, 1]) ps.push([u * (s - 0.25), v * (s - 0.25)]); for (const v of [-1, 1]) ps.push([0.75 * v, s - 0.25], [0.75 * v, -s + 0.25], [s - 0.25, 0.75 * v], [-s + 0.25, 0.75 * v]);
  for (const [u, v] of ps) { cyl(P, F, u, v, 0.15, 0.13, g, g + H, white, { seg: 8 }); F.box(n, u - 0.2, u + 0.2, g, g + 0.22, v - 0.2, v + 0.2, white); F.box(n, u - 0.19, u + 0.19, g + H - 0.16, g + H, v - 0.19, v + 0.19, white); const p = F.p(u, 0, v); w.addCircle(p[0], p[2], 0.17); }
  box(P, F, -s, s, g + H, g + H + 0.34, -s, s, white, 'fblrd');
  hipRoof(T, F, -s, s, -s, s, g + H + 0.34, 1.35, 0.65, tile, { k: 1.12, SB: P, soffit: white, fascia: white });
  box(P, F, -0.95, 0.95, g + H + 1.05, g + H + 1.6, -0.95, 0.95, white, 'fblr'); hipRoof(T, F, -0.95, 0.95, -0.95, 0.95, g + H + 1.6, 0.85, 0.4, tile, { k: 1.18 });
  lathe(n, F, 0, 0, [[0.1, g + H + 2.35], [0.14, g + H + 2.6], [0.03, g + H + 3.1]], white, { seg: 6 });
  for (const [x0, z0, x1, z1] of [[-s + 0.25, -s + 0.25, -s + 0.25, s - 0.25], [s - 0.25, -s + 0.25, s - 0.25, s - 0.25], [-s + 0.25, -s + 0.25, s - 0.25, -s + 0.25]]) { // 三面欄杆，正面開口
    for (const h of [0.2, 0.85]) rod(h > 0.5 ? P : n, F.p(x0, g + h, z0), F.p(x1, g + h, z1), 0.05, 0.05, white, { seg: 4 }); for (let i = 1; i < 14; i++) { const t = i / 14, p = [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]; rod(n, F.p(p[0], g + 0.2, p[1]), F.p(p[0], g + 0.85, p[1]), 0.035, 0.035, white, { seg: 3 }); }
    const p = F.p(x0, 0, z0), q = F.p(x1, 0, z1); w.addSeg(p[0], p[2], q[0], q[2], false, g + base - 1, g + base + 1.6);
  }
  const top = g + base; w.addGround((X, Z, py) => { const dx = X - F.ax, dz = Z - F.az, u = Math.abs(dx * F.tx + dz * F.tz), v = Math.abs(dx * F.nx + dz * F.nz); return u < s + 0.3 && v < s + 0.3 && top <= py + 1.3 ? top : -1e9; });
}

export default function build(site, kit) {
  const { w, lv, V, K, N, base } = ground(kit), G = w.D.ibu; if (!G) return;
  const [fx, fy] = G.flag, g = lv(fx, fy), az = FRONT * RAD, nx = Math.sin(az), nz = -Math.cos(az), F = new Frame(fx, -fy, nz, -nx, nx, nz);
  const at = (a, r, y) => F.p(Math.sin(a) * r, g + y, Math.cos(a) * r); // 方位 0 = 正面
  const P = K(fx, fy, 'lwall'), Q = K(fx, fy, 'prop'), GL = K(fx, fy, 'glass'), n = N(fx, fy, 'lwall'), nq = N(fx, fy, 'prop');
  const white = paint('#f4f3ee', 1.5), steel = paint('#eceae4', 1.4), brown = C('#8a6242'), brownD = C('#6d4a30'), gold = C('#e2951b'), black = C('#1a1b1f'), red = C('#c4161c'), stone = paint('#c3beb0', 1.15), stoneD = paint('#8f8d84', 1.0);

  // ================================================================ 圓台和兩側的扇形台階（八階），中間是黑色亮面的石座
  const R0 = 4.2, RB = 5.6, TD = 0.34, NS = 8, A1 = 64 * RAD, SX = 2.15, rs = (i) => R0 + TD * i, a0 = (r) => Math.asin(SX / r);
  const arcq = (B, r0, r1, b0, b1, c0, c1, y, col, k = 1, m = 8) => { for (let i = 0; i < m; i++) { const t0 = i / m, t1 = (i + 1) / m, L = (a, b, t) => a + (b - a) * t; fan(B, [at(L(b0, b1, t0), r1, y), at(L(b0, b1, t1), r1, y), at(L(c0, c1, t1), r0, y), at(L(c0, c1, t0), r0, y)], col, k, [[r1 * t0, 0], [r1 * t1, 0], [r1 * t1, 1], [r1 * t0, 1]]); } };
  const wallq = (B, r, b0, b1, y0, y1, col, k = 1, m = 8) => { for (let i = 0; i < m; i++) { const p = b0 + (b1 - b0) * i / m, q = b0 + (b1 - b0) * (i + 1) / m; fan(B, [at(p, r, y0), at(q, r, y0), at(q, r, y1), at(p, r, y1)], col, k, [[p * r / 3, y0 / 3], [q * r / 3, y0 / 3], [q * r / 3, y1 / 3], [p * r / 3, y1 / 3]]); } };
  arcq(P, 1.6, R0, A1, TAU - A1, A1, TAU - A1, PY, stone, 1.04, 30); arcq(P, R0, RB, A1, TAU - A1, A1, TAU - A1, PY, stone, 1.04, 30); wallq(P, RB, A1, TAU - A1, -2, PY, stone, 0.95, 30);
  { const p = [at(-A1, R0, PY)]; for (let i = -8; i <= 8; i++) p.push(at(A1 * i / 8, R0, PY)); fan(P, [...p.slice(1), at(0, 0, PY)], stone, 1.04); }   // 前面那一片（石座後面）
  wallq(P, R0, -a0(R0), a0(R0), -0.5, PY, stoneD, 0.8, 4);
  for (const sd of [-1, 1]) {
    const flip = (q) => (sd > 0 ? q : [q[1], q[0], q[3], q[2]]);
    for (let i = 1; i < NS; i++) {
      const y = PY * (1 - i / NS), r0 = rs(i - 1), r1 = rs(i), m = 7;
      for (let j = 0; j < m; j++) {
        const A = (r, t) => sd * (a0(r) + (A1 - a0(r)) * t), t0 = j / m, t1 = (j + 1) / m;
        fan(P, flip([at(A(r1, t0), r1, y), at(A(r1, t1), r1, y), at(A(r0, t1), r0, y), at(A(r0, t0), r0, y)]), stone, i % 2 ? 0.98 : 1.05);
        for (const [r, ya, yb] of [[r0, y, y + PY / NS], ...(i === NS - 1 ? [[r1, -0.4, y]] : [])]) fan(P, flip([at(A(r, t0), r, ya), at(A(r, t1), r, ya), at(A(r, t1), r, yb), at(A(r, t0), r, yb)]), stoneD, 0.82);
        if ((j + i) % 3 === 0) { const yy = y + 0.012, w0 = t0 + 0.25 / m, w1 = t0 + 0.75 / m; fan(nq, flip([at(A(r1, w0), r1 - 0.06, yy), at(A(r1, w1), r1 - 0.06, yy), at(A(r1, w1), r1 - 0.17, yy), at(A(r1, w0), r1 - 0.17, yy)]), black, 1.6); } // 鑲在階面上的黑色石條
      }
      const s0 = F.p(sd * SX, g - 0.4, Math.sqrt(r1 * r1 - SX * SX)), s1 = F.p(sd * SX, g - 0.4, Math.sqrt(r0 * r0 - SX * SX)); fan(P, sd > 0 ? [s1, s0, [s0[0], g + y, s0[2]], [s1[0], g + y, s1[2]]] : [s0, s1, [s1[0], g + y, s1[2]], [s0[0], g + y, s0[2]]], stoneD, 0.8);
      const e0 = at(sd * A1, r1, -0.6), e1 = at(sd * A1, r0, -0.6); fan(P, sd > 0 ? [e0, e1, [e1[0], g + y, e1[2]], [e0[0], g + y, e0[2]]] : [e1, e0, [e0[0], g + y, e0[2]], [e1[0], g + y, e1[2]]], stoneD, 0.9);
    }
  }
  { // 黑色石座：前低後高的斜面
    const x = 2.12, z0 = 2.0, z1 = 3.75, zf = z1 + 1.35, y0 = 0.52, y1 = 1.42, ink = C('#23262c'), e = 0.12;
    fan(GL, [F.p(-x, g + y0, zf), F.p(x, g + y0, zf), F.p(x, g + y1, z1 - 0.2), F.p(-x, g + y1, z1 - 0.2)], ink, 1.15); fan(GL, [F.p(-x, g + y1, z1 - 0.2), F.p(x, g + y1, z1 - 0.2), F.p(x, g + y1, z0), F.p(-x, g + y1, z0)], ink, 1.1);
    fan(GL, [F.p(-x + e, g - 0.3, zf - e), F.p(x - e, g - 0.3, zf - e), F.p(x, g + y0, zf), F.p(-x, g + y0, zf)], ink, 0.8);
    for (const s of [-1, 1]) { const q = [F.p(s * x, g - 0.3, zf - e), F.p(s * x, g - 0.3, z0), F.p(s * x, g + y1, z0), F.p(s * x, g + y1, z1 - 0.2), F.p(s * x, g + y0, zf)]; fan(GL, s > 0 ? q : q.reverse(), ink, 0.7); }
    const c = [[-x, z0], [-x, zf], [x, zf], [x, z0]].map(([a, b]) => F.p(a, 0, b)); for (let i = 0; i < 3; i++) w.addSeg(c[i][0], c[i][2], c[i + 1][0], c[i + 1][2], false, g + base - 0.5, g + base + 2.4);
  }
  { // 台上的白欄杆：後面大半圈、兩側沿著台階斜下來
    const pts = [], m = 26; for (let i = 0; i <= m; i++) { const a = A1 + (TAU - 2 * A1) * i / m; pts.push([a, RB - 0.12, PY]); }
    const line = [[A1, rs(NS - 1) + 0.05, 0.02], [A1, R0 + 0.2, PY], [A1, RB - 0.12, PY]], full = [...line.slice(0, 2), ...pts.slice(1, -1), [TAU - A1, R0 + 0.2, PY], [TAU - A1, rs(NS - 1) + 0.05, 0.02]];
    for (let i = 0; i < full.length - 1; i++) {
      const a = at(...full[i]), b = at(...full[i + 1]), L = Math.hypot(b[0] - a[0], b[2] - a[2]), up = (p, h) => [p[0], p[1] + h, p[2]];
      for (const h of [0.98, 0.84]) rod(P, up(a, h), up(b, h), 0.035, 0.035, steel, { seg: 5 }); rod(n, up(a, 0.14), up(b, 0.14), 0.025, 0.025, steel, { seg: 4 }); rod(P, up(a, -0.1), up(a, 1), 0.045, 0.045, steel, { seg: 5 });
      const k = Math.round(L / 0.17); for (let j = 1; j < k; j++) { const t = j / k, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; rod(n, up(p, 0.14), up(p, 0.84), 0.012, 0.012, steel, { seg: 3 }); }
      w.addSeg(a[0], a[2], b[0], b[2], false, Math.min(a[1], b[1]) + base - 0.6, Math.max(a[1], b[1]) + base + 1.5);
    }
    const e = at(...full[full.length - 1]); rod(P, [e[0], e[1] - 0.1, e[2]], [e[0], e[1] + 1, e[2]], 0.045, 0.045, steel, { seg: 5 });
    const G0 = g + base; w.addGround((X, Z, py, steps) => {
      const dx = X - F.ax, dz = Z - F.az, u = dx * F.tx + dz * F.tz, v = dx * F.nx + dz * F.nz, r = Math.hypot(u, v), a = Math.abs(Math.atan2(u, v)); if (r > rs(NS - 1)) return -1e9;
      const k = (r - R0) / TD, h = G0 + (a > A1 ? (r < RB ? PY : -1e3) : r < R0 ? PY : Math.abs(u) < SX ? -1e3 : steps ? PY * (1 - (Math.floor(k) + 1) / NS) : PY * (1 - (k + 0.5) / NS)); return h <= py + 1.3 ? h : -1e9;
    });
    w.addCircle(fx, -fy, 2.45);
  }

  // ================================================================ 塔身：九面，每個轉角一條金黃色沙漏形的長條，中間的咖啡色板往裡折
  const Z = [PY, 4.4, 7.2, 9.5], tr = (y) => 1.8 + (y - PY) * 0.031, hw = [0.62, 0.36, 0.035, 0.4].map((v, i) => v / tr(Z[i])), S9 = 40 * RAD;
  for (let k = 0; k < 9; k++) {
    const a = k * S9;
    for (let i = 0; i < 3; i++) {
      const y0 = Z[i], y1 = Z[i + 1], r0 = tr(y0), r1 = tr(y1), h0 = hw[i], h1 = hw[i + 1], m = a + S9 / 2, v0 = r0 * 0.9, v1 = r1 * 0.9;
      fan(GL, [at(a - h0, r0, y0), at(a + h0, r0, y0), at(a + h1, r1, y1), at(a - h1, r1, y1)], gold, 1.05);
      fan(GL, [at(a + h0, r0, y0), at(m, v0, y0), at(m, v1, y1), at(a + h1, r1, y1)], brown, 1); fan(GL, [at(m, v0, y0), at(a + S9 - h0, r0, y0), at(a + S9 - h1, r1, y1), at(m, v1, y1)], brownD, 1);
    }
    // 盾形尖片：左黑右紅、中間一道稜往外折，立在兩根鋼管中間
    const c = a + S9 / 2, tip = at(c, 2.04, PY + 0.02), top = at(c, 2.42, 4.35), mid = at(c, 2.5, 3.7), lp = at(c - 18.5 * RAD, 2.36, 3.62), rp = at(c + 18.5 * RAD, 2.36, 3.62), bk = at(c, 2.2, 3.7);
    fan(GL, [tip, mid, lp], black, 1.1); fan(GL, [lp, mid, top], black, 1.3); fan(GL, [tip, rp, mid], red, 1); fan(GL, [rp, top, mid], red, 1.12);
    fan(Q, [tip, bk, rp], black, 0.8); fan(Q, [rp, bk, top], black, 0.8); fan(Q, [tip, lp, bk], black, 0.8); fan(Q, [lp, top, bk], black, 0.8);
  }
  // 塔頂的環台、桿子（下粗上細，每一節一道接縫）、頂上的金球
  lathe(P, F, 0, 0, [[1.95, g + 9.3], [2.42, g + 9.7], [2.5, g + 9.9], [2.5, g + 11.1], [2.3, g + 11.35], [1.15, g + 11.5]], paint('#cfcfc8', 1.2), { seg: 27, k: (j) => [0.6, 0.72, 0.95, 1, 1.05, 1][j] });
  const pr = (y) => 1.08 - 0.66 * ((y - 11.3) / 87.7) ** 0.8, prof = []; for (let i = 0; i <= 8; i++) { const y = 11.3 + 87.7 * i / 8; prof.push([pr(y), g + y]); }
  lathe(P, F, 0, 0, prof, white, { seg: 16 });
  for (let i = 1; i < 8; i++) { const y = 11.3 + 87.7 * i / 8; lathe(P, F, 0, 0, [[pr(y) - 0.02, g + y - 0.14], [pr(y) + 0.035, g + y], [pr(y) - 0.02, g + y + 0.14]], steel, { seg: 16, k: 0.85 }); }
  lathe(GL, F, 0, 0, [[0.4, g + 98.9], [0.62, g + 99.05], [0.62, g + 99.25], [0.3, g + 99.4], [0.3, g + 99.55]], C('#d9a32c'), { seg: 12 }); { const r = 0.95, p = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; p.push([Math.max(0.01, Math.sin(a) * r), g + 100.4 - Math.cos(a) * r]); } lathe(GL, F, 0, 0, p, C('#e3aa2e'), { seg: 14 }); }

  // ================================================================ 外面的鋼管籠子：九根往外張、三道環，再上去九片沖孔的尖板（冠）
  const cage = [[2.07, PY], [2.5, 6], [3.0, 10], [3.52, 13.1], [3.62, 13.9]];
  const holes = kit.art(96, 160, (c, W, H) => { c.fillStyle = '#e9eaeb'; c.fillRect(0, 0, W, H); c.fillStyle = '#8fa3b5'; for (let j = 0; j < 13; j++) for (let i = 0; i < 8; i++) { c.beginPath(); c.arc((i + (j & 1 ? 0.75 : 0.25)) * W / 8, (j + 0.5) * H / 13, 3.1, 0, 7); c.fill(); } }), LS = K(fx, fy, 'lsign'), hu = (u, v) => [holes[0] + (holes[2] - holes[0]) * u, holes[1] + (holes[3] - holes[1]) * v];
  const crown = [[0, 3.66, 14.1], [0.34, 4.14, 16.7], [0.68, 4.72, 18.9], [1, 5.35, 20.8]], CW = 19.6 * RAD;
  for (let k = 0; k < 9; k++) {
    const a = k * S9; for (let i = 0; i < cage.length - 1; i++) rod(P, at(a, ...cage[i]), at(a, ...cage[i + 1]), 0.1, 0.1, white, { seg: 7 });
    rod(n, at(a, 2.45, 9.95), at(a, 3.0, 10), 0.05, 0.05, steel, { seg: 4 }); { const p = at(a, 3.66, 14.02); F.box(nq, -0.17, 0.17, 0, 0.26, -0.13, 0.13, black); void p; }
    for (let i = 0; i < 3; i++) {
      const [t0, r0, y0] = crown[i], [t1, r1, y1] = crown[i + 1], W0 = CW * t0 ** 1.35, W1 = CW * t1 ** 1.35, o = 0.2, m0 = at(a, r0 + o * t0, y0), m1 = at(a, r1 + o * t1, y1), l0 = at(a - W0, r0, y0), l1 = at(a - W1, r1, y1), q0 = at(a + W0, r0, y0), q1 = at(a + W1, r1, y1);
      const uL = [hu(0.5 - t0 / 2, t0), hu(0.5, t0), hu(0.5, t1), hu(0.5 - t1 / 2, t1)], uR = [hu(0.5, t0), hu(0.5 + t0 / 2, t0), hu(0.5 + t1 / 2, t1), hu(0.5, t1)], c = { r: 1.35, g: 1.35, b: 1.35 };
      fan(LS, [l0, m0, m1, l1], c, 1, uL); fan(LS, [m0, q0, q1, m1], c, 0.9, uR); fan(LS, [m0, l0, l1, m1], c, 0.7, [uL[1], uL[0], uL[3], uL[2]]); fan(LS, [q0, m0, m1, q1], c, 0.62, [uR[1], uR[0], uR[3], uR[2]]);
      rod(P, l0, l1, 0.05, 0.05, white, { seg: 4 }); rod(P, q0, q1, 0.05, 0.05, white, { seg: 4 });
    }
    const T = at(a, 5.62, 22.2), l = at(a - CW, 5.35, 20.8), q = at(a + CW, 5.35, 20.8), m = at(a, 5.55, 20.8), c = { r: 1.35, g: 1.35, b: 1.35 }; // 頂上中間高起來的尖
    fan(LS, [l, m, T], c, 1, [hu(0, 0.8), hu(0.5, 0.8), hu(0.5, 1)]); fan(LS, [m, q, T], c, 0.9, [hu(0.5, 0.8), hu(1, 0.8), hu(0.5, 1)]); fan(LS, [m, l, T], c, 0.7, [hu(0.5, 0.8), hu(0, 0.8), hu(0.5, 1)]); fan(LS, [q, m, T], c, 0.62, [hu(1, 0.8), hu(0.5, 0.8), hu(0.5, 1)]);
    rod(P, l, T, 0.055, 0.055, white, { seg: 4 }); rod(P, T, q, 0.055, 0.055, white, { seg: 4 });
    // 冠中間那道環，斜斜的一段接到尖板
    for (const [r, y, R] of [[3.0, 10, 0.085], [3.25, 11.5, 0.07], [3.5, 12.95, 0.085], [4.2, 16.6, 0.06]]) for (let i = 0; i < 4; i++) rod(P, at(a + S9 * i / 4, r + 0.1, y), at(a + S9 * (i + 1) / 4, r + 0.1, y), R, R, white, { seg: 5 });
    { const p = at(a, 3.75, 13.95), u = at(a, 4.05, 14.12); rod(Q, p, u, 0.15, 0.15, black, { seg: 4 }); }                                                     // 泛光燈
  }
  w.flagPole = { x: fx, z: -fy, y: g + base + 98.2, r: pr(90) + 0.12 }; // 旗布掛的地方：桿子、旗的上緣、桿子多粗

  // ================================================================ 廣場南邊的階梯看台：麻石，一階一階往外升
  {
    const M = 22, walk = (L, f) => { const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const s = f * S[S.length - 1]; let i = 0; while (i < L.length - 2 && S[i + 1] < s) i++; const t = (s - S[i]) / (S[i + 1] - S[i]); return [L[i][0] + (L[i + 1][0] - L[i][0]) * t, L[i][1] + (L[i + 1][1] - L[i][1]) * t]; };
    const [tn, th] = G.tier, I = [], O = []; for (let j = 0; j <= M; j++) { I.push(walk(G.tin, j / M)); O.push(walk(G.tout, j / M)); }
    const gz = I.map((p) => lv(p[0], p[1])), at2 = (j, f, y) => { const p = [I[j][0] + (O[j][0] - I[j][0]) * f, I[j][1] + (O[j][1] - I[j][1]) * f]; return [p[0], gz[j] + y, -p[1]]; }, A = paint('#b3b2aa', 1.12), Ad = paint('#8d8d86', 1.0);
    for (let j = 0; j < M; j++) {
      const B = K(I[j][0], I[j][1], 'lwall');
      for (let k = 0; k < tn; k++) {
        const y0 = th * k, y1 = th * (k + 1), f0 = k / tn, f1 = (k + 1) / tn;
        fan(B, [at2(j + 1, f0, y0 - (k ? 0 : 0.3)), at2(j, f0, y0 - (k ? 0 : 0.3)), at2(j, f0, y1), at2(j + 1, f0, y1)], Ad, 0.9, [[0, 0], [0.7, 0], [0.7, 0.1], [0, 0.1]]); fan(B, [at2(j + 1, f0, y1), at2(j, f0, y1), at2(j, f1, y1), at2(j + 1, f1, y1)], A, k % 2 ? 1 : 1.05, [[0, 0], [0.7, 0], [0.7, 0.25], [0, 0.25]]);
        fan(N(I[j][0], I[j][1], 'prop'), [at2(j + 1, f0 + 0.012, y1 + 0.012), at2(j, f0 + 0.012, y1 + 0.012), at2(j, f0 + 0.06, y1 + 0.012), at2(j + 1, f0 + 0.06, y1 + 0.012)], C('#5d5e5c'), 1);
      }
      const y = th * tn, e = 0.09, yy = y + 0.14; fan(B, [at2(j + 1, 1, y), at2(j, 1, y), at2(j, 1, yy), at2(j + 1, 1, yy)], Ad, 0.9); fan(B, [at2(j + 1, 1, yy), at2(j, 1, yy), at2(j, 1 + e, yy), at2(j + 1, 1 + e, yy)], A, 0.9); fan(B, [at2(j, 1 + e, -1), at2(j + 1, 1 + e, -1), at2(j + 1, 1 + e, yy), at2(j, 1 + e, yy)], Ad, 0.95);
    }
    for (const [j, s] of [[0, 1], [M, -1]]) { const B = K(I[j][0], I[j][1], 'lwall'); for (let k = 0; k < tn; k++) { const q = [at2(j, k / tn, -0.6), at2(j, (k + 1) / tn + (k === tn - 1 ? 0.09 : 0), -0.6), at2(j, (k + 1) / tn + (k === tn - 1 ? 0.09 : 0), th * (k + 1) + (k === tn - 1 ? 0.14 : 0)), at2(j, k / tn, th * (k + 1))]; fan(B, s > 0 ? q : [q[1], q[0], q[3], q[2]], Ad, 0.85); } }
    w.addGround((X, Zz, py) => { const x = X, y = -Zz; if (x < -91 || x > -42 || y < 72 || y > 101) return -1e9;
      for (let j = 0; j < M; j++) { const a = I[j], b = I[j + 1], c = O[j + 1], d = O[j], cr = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]); if (cr(a, b) <= 0 && cr(b, c) <= 0 && cr(c, d) <= 0 && cr(d, a) <= 0) { const di = Math.abs(cr(a, b)) / Math.hypot(b[0] - a[0], b[1] - a[1]), dq = Math.abs(cr(c, d)) / Math.hypot(c[0] - d[0], c[1] - d[1]), f = di / (di + dq || 1), h = gz[j] + base + th * (Math.min(tn - 1, Math.floor(f * tn)) + 1); return h <= py + 1.3 ? h : -1e9; } } return -1e9; });
    // 看台上緣外面：一排黑色蘑菇頭燈、再過去一條變葉木
    const out = (f, d) => { const a = walk(G.tout, Math.max(0, f - 0.02)), b = walk(G.tout, Math.min(1, f + 0.02)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = walk(G.tout, f); return [p[0] + (b[1] - a[1]) / l * d, p[1] - (b[0] - a[0]) / l * d]; };
    for (const f of [0.1, 0.37, 0.64, 0.92]) mushroom(kit, ...out(f, 0.95));
    crotons(kit, Array.from({ length: 13 }, (_, i) => out(0.03 + 0.94 * i / 12, 3.6)), 3, 0.62, 1.15, 1);
  }
  for (const [x, y] of [[-92.6, 86.4], [-70, 94.5], [-111.5, 90.2], [-96, 60.2], [-110.4, 69.5], [-26, 118]]) mushroom(kit, x, y, 6.2);

  // ================================================================ 北邊的平台步道：兩側白欄杆、欄杆外面一條矮花；四座紅瓦小亭；往旗桿、往河邊的小路
  const side = (L, d) => L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; });
  const T = G.terr, up = side(T, 2.55), dn = side(T, -2.55);
  balustrade(kit, up.slice(1, 4)); balustrade(kit, up.slice(5)); balustrade(kit, dn.slice(1, 3).concat([[-100, 108.0]])); balustrade(kit, [[-94.4, 109.4], dn[3], dn[4], dn[5], dn[6]]);
  crotons(kit, side(T.slice(2, 7), -3.5), 2, 0.6, 0.85, 2); crotons(kit, [[-113.8, 90.8], [-106.2, 82.6]], 2, 0.6, 0.9, 3); crotons(kit, [[-121.0, 82.5], [-116.5, 72.5], [-114.5, 62.5]], 2, 0.7, 1.0, 4); crotons(kit, [[-107.6, 60.4], [-101.8, 57.4], [-95.6, 59.0]], 3, 0.62, 1.0, 5);
  for (const [x, y, d] of G.pavs) pavilion(kit, x, y, d);
  balustrade(kit, side(G.zig[0], 1.15), { h: 0.85 }); balustrade(kit, side(G.zig[1].slice(1), -1.15), { h: 0.85 });

  // ================================================================ 水階：中間一池一池往下流、兩側是長長的樓梯
  {
    const [a, b] = G.cas, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, [z0, z1] = G.casZ, W = G.casW / 2, X = (q, t) => [a[0] + ux * q - uy * t, a[1] + uy * q + ux * t], lin = (q) => z0 + (z1 - z0) * Math.min(1, Math.max(0, q / L)) - base, S = (q, t, y) => { const p = X(q, t); return [p[0], y, -p[1]]; };
    const st = paint('#b9b7ae', 1.15), sd = paint('#8b8a83', 1.0), water = C('#4f7272'), foam = C('#cfdcda'), NST = 36, IN = 3.3;
    for (let i = 0; i < NST; i++) for (const s of [-1, 1]) {
      const q0 = L * i / NST, q1 = L * (i + 1) / NST, y = lin(q1) + 0.03, y0 = i ? lin(q0) + 0.03 : lin(0) - 0.3, t0 = s > 0 ? IN + 0.4 : -W, t1 = s > 0 ? W : -IN - 0.4, B = K(...X(q0, 5 * s), 'lwall');
      fan(B, [S(q0, t1, y0), S(q0, t0, y0), S(q0, t0, y), S(q0, t1, y)], sd, 0.95); fan(B, [S(q0, t1, y), S(q0, t0, y), S(q1, t0, y), S(q1, t1, y)], st, i % 2 ? 0.97 : 1.05, [[0, 0], [1, 0], [1, 0.45], [0, 0.45]]);
      const o = s * W; fan(B, s > 0 ? [S(q1, o, y - 0.9), S(q0, o, y - 0.9), S(q0, o, y), S(q1, o, y)] : [S(q0, o, y - 0.9), S(q1, o, y - 0.9), S(q1, o, y), S(q0, o, y)], sd, 0.85);
    }
    const NP = 12, wave = (i, t) => 0.42 * Math.sin(t * 1.5 + i * 2.1);
    for (let i = 0; i < NP; i++) {
      const q0 = L * i / NP, q1 = L * (i + 1) / NP, y = lin(q1) + 0.05, yb = i ? lin(q0) + 0.05 : lin(0) - 0.3, B = K(...X(q0, 0), 'glass'), D = K(...X(q0, 0), 'prop'), m = 8;
      for (let j = 0; j < m; j++) { const t0 = -IN + 2 * IN * j / m, t1 = t0 + 2 * IN / m, w0 = q0 + wave(i, t0), w1 = q0 + wave(i, t1), e0 = i < NP - 1 ? q1 + wave(i + 1, t0) : q1, e1 = i < NP - 1 ? q1 + wave(i + 1, t1) : q1; fan(B, [S(w0, t0, y), S(e0, t0, y), S(e1, t1, y), S(w1, t1, y)], water, 1); fan(D, [S(w1, t1, yb), S(w0, t0, yb), S(w0, t0, y), S(w1, t1, y)], foam, j % 2 ? 0.72 : 0.86); fan(D, [S(w1, t1, y + 0.012), S(w0, t0, y + 0.012), S(w0 + 0.22, t0, y + 0.012), S(w1 + 0.22, t1, y + 0.012)], foam, 1); }
    }
    for (const s of [-1, 1]) { // 池子兩邊的矮牆
      const m = 18; for (let i = 0; i < m; i++) { const q0 = L * i / m, q1 = L * (i + 1) / m, y = (q) => lin(q) + 0.62, t0 = s * IN, t1 = s * (IN + 0.4), B = K(...X(q0, 3 * s), 'lwall'), lo = Math.min(t0, t1), hi = Math.max(t0, t1); fan(B, [S(q0, hi, y(q0)), S(q0, lo, y(q0)), S(q1, lo, y(q1)), S(q1, hi, y(q1))], st, 1.08); for (const [t, k] of [[lo, 0], [hi, 1]]) { const p = [S(q0, t, y(q0) - 1), S(q1, t, y(q1) - 1), S(q1, t, y(q1)), S(q0, t, y(q0))]; fan(B, k ? [p[1], p[0], p[3], p[2]] : p, sd, 0.9); } }
      const p = S(-0.2, s * IN, 0), q = S(L + 0.2, s * IN, 0); w.addSeg(p[0], p[2], q[0], q[2], false, base + lin(0) - 1, base + lin(L) + 1.4);
    }
    for (const q of [0, L]) { const p = S(q, -IN, 0), r = S(q, IN, 0); w.addSeg(p[0], p[2], r[0], r[2], false, base + lin(q) - 1, base + lin(q) + 1.2); fan(K(...X(q, 0), 'lwall'), q ? [S(q, IN + 0.4, lin(q) - 0.6), S(q, -IN - 0.4, lin(q) - 0.6), S(q, -IN - 0.4, lin(q) + 0.62), S(q, IN + 0.4, lin(q) + 0.62)].reverse() : [S(q, IN + 0.4, lin(q) - 0.6), S(q, -IN - 0.4, lin(q) - 0.6), S(q, -IN - 0.4, lin(q) + 0.3), S(q, IN + 0.4, lin(q) + 0.3)], sd, 0.95); }
    for (const s of [-1, 1]) balustrade(kit, Array.from({ length: 12 }, (_, i) => X(L * i / 11, s * (W + 0.12))), { off: 0.08 });
    w.addGround((Xw, Zw, py, steps) => { const dx = Xw - a[0], dy = -Zw - a[1], q = dx * ux + dy * uy, t = Math.abs(-dx * uy + dy * ux); if (q < 0 || q > L || t > W || t < IN) return -1e9; const h = base + (steps ? lin(L * (Math.floor(q / L * NST) + 1) / NST) + 0.03 : lin(q) + 0.09); return h <= py + 1.3 ? h : -1e9; });
    for (const q of [6, 27, 48]) for (const s of [-1, 1]) mushroom(kit, ...X(q, s * (W + 1.1)), 4.6);
  }

  // ================================================================ 河邊的紅瓦長屋：外圈白柱的廊子、裡面一間一間、大斜屋頂
  {
    const H = G.hall, [cx, cy] = H.c, F2 = new Frame(cx, -cy, H.u[0], -H.u[1], H.u[1], H.u[0]), l = H.l / 2, d = H.d / 2, y0 = lv(cx, cy) + 0.16, B = K(cx, cy, 'lwall'), TI = K(cx, cy, 'tile'), PT = K(cx, cy, 'parts'), n2 = N(cx, cy, 'lwall'), cream = paint('#efe6d2', 1.35), wd = C('#6b4630'), tile = C('#c9652f');
    F2.box(B, -l, l, y0 - 1.4, y0, -d, d, paint('#bdb8aa', 1.05), 'fblrt');
    const bx = l - 2.4, bz = d - 2.3; for (const { G: Gw, w: ww } of rectWalls(F2, -bx, bx, -bz, bz)) {
      const m = Math.round(ww / 3.1), hs = []; for (let i = 0; i < m; i++) { const c = ww * (i + 0.5) / m, door = i % 3 === 1; hs.push({ x0: c - (door ? 0.95 : 0.8), x1: c + (door ? 0.95 : 0.8), y0: y0 + (door ? 0 : 0.95), y1: y0 + 2.75, door }); }
      wall(B, Gw, 0, ww, y0, y0 + 4.3, hs, cream, { depth: 0.2 }); for (const h of hs) { glazing(PT, Gw, h.x0, h.x1, h.y0, h.y1, -0.19, WHITE, 0.8); }
    }
    for (let i = 0; i <= 10; i++) for (const s of [-1, 1]) { const x = -l + 0.35 + (2 * l - 0.7) * i / 10; cyl(B, F2, x, s * (d - 0.35), 0.19, 0.17, y0, y0 + 3.7, cream, { seg: 8 }); const p = F2.p(x, 0, s * (d - 0.35)); w.addCircle(p[0], p[2], 0.2); }
    for (const s of [-1, 1]) for (const z of [-1.8, 1.8]) { cyl(B, F2, s * (l - 0.35), z, 0.19, 0.17, y0, y0 + 3.7, cream, { seg: 8 }); const p = F2.p(s * (l - 0.35), 0, z); w.addCircle(p[0], p[2], 0.2); }
    F2.box(B, -l, l, y0 + 3.7, y0 + 4.05, -d, d, cream, 'fblrd');
    hipRoof(TI, F2, -l, l, -d, d, y0 + 4.05, 3.3, 1.5, tile, { k: 1.15, SB: B, soffit: cream, fascia: wd });
    gableRoof(TI, F2, -l + 5.6, l - 5.6, -2.0, 2.0, y0 + 6.4, 1.75, 0.55, tile, { k: 1.2, ridge: 'x', gable: { B, col: cream, k: 0.9 } }); F2.box(B, -l + 5.6, l - 5.6, y0 + 5.6, y0 + 6.42, -2.0, 2.0, cream, 'fblr', 3, 0.85);
    gableRoof(TI, F2, -5, 5, -d - 0.2, d + 0.2, y0 + 4.35, 2.9, 1.3, tile, { k: 1.12, ridge: 'z', gable: { B, col: cream, k: 0.95 } });
    { const q = rectWalls(F2, -bx, bx, -bz, bz); for (const { G: Gw, w: ww } of q) { const p = Gw.p(0, 0, 0), r = Gw.p(ww, 0, 0); w.addSeg(p[0], p[2], r[0], r[2], true); } }
    const top = y0 + base; w.addGround((X, Zz, py) => { const dx = X - F2.ax, dz = Zz - F2.az, u = Math.abs(dx * F2.tx + dz * F2.tz), v = Math.abs(dx * F2.nx + dz * F2.nz); return u < l && v < d && top <= py + 1.3 ? top : -1e9; }); void n2; void panel; void PARTS; void partUV; void shade;
  }
  if (w.addKeepOut) { const R2 = [[fx, fy, 12], [G.hall.c[0], G.hall.c[1], 17], ...G.pavs.map(([x, y]) => [x, y, 5])]; w.addKeepOut((x, z, r = 0) => R2.some(([a, b, c]) => Math.hypot(x - a, -z - b) < c + r)); }
}
