// 浮羅岸（Jalan Padungan）店屋的共用零件：在海唇街那一套（bazaar_kit.js）上面多幾樣這條街常見的。
// 用法：const R = row(site, kit, 臨街線, { dep })；臨街線＝站在馬路上看，由左到右（資料座標）。R.shop(i, n, spec, (T) => …)：從左邊數第 i 間（0 起）、佔 n 間寬。
import { bazaar, C, WHITE, paint, shade, wall, panel, cyl, disc, fan, rod, Frame } from './bazaar_kit.js';
export { C, WHITE, paint, shade, wall, panel, cyl, disc, fan, rod, Frame };
export const P = (h, k = 1.25) => paint(h, k);
const PI = Math.PI;

export function row(site, kit, front, o = {}) {
  const B = bazaar(site, kit, front.slice().reverse(), { dep: 14, seed: 5, ...o }), n = o.n, u = B.len / n;
  const shop = (i, k, spec, more) => B.shop(B.len - u * (i + k), B.len - u * i, { yb: 2.75, yl: 3.1, pw: 0.5, ...spec }, (T) => { extend(T, B, kit, spec); more && more(T); });
  return { ...B, shop, u, done: B.done };
}

function extend(T, B, kit, spec) {
  const { G, rnd } = T, w = T.w, W = kit.world;
  // 平屋頂的頂面（bazaar_kit 那一片朝下，從高處看不到）、水箱
  if (spec.roof && spec.roof.k === 'flat') { const y = spec.h - (spec.roof.back ?? 0.6) + 0.013; fan(T.Q, [[0, -0.2], [w, -0.2], [w, -14], [0, -14]].map(([x, z]) => G.p(x, y, z)), spec.roof.top || C('#8f8f8a'), 0.9); if (spec.tank !== false) { T.bx(T.nq, w * 0.3, w * 0.3 + 1.1, y, y + 0.9, -9.4, -8.3, C('#b9bab4'), 'fblrt'); } }
  // 半圓線腳：圓心 cx、起拱高 y、半徑 rx × ry、寬 b、凸出 d
  T.arc = (cx, y, rx, ry, b, d, col, a0 = 0, a1 = PI, m = 10) => { const p = (a, k, z) => G.p(cx - Math.cos(a) * (rx + k), y + Math.sin(a) * (ry + k), z); for (let i = 0; i < m; i++) { const a = a0 + (a1 - a0) * i / m, e = a0 + (a1 - a0) * (i + 1) / m; fan(T.Q, [p(a, 0, d), p(e, 0, d), p(e, b, d), p(a, b, d)], col, 1); fan(T.nq, [p(a, b, d), p(e, b, d), p(e, b, 0), p(a, b, 0)], col, 1.08); fan(T.nq, [p(e, 0, d), p(a, 0, d), p(a, 0, 0), p(e, 0, 0)], col, 0.7); } };
  T.arcs = (xs, y, r, b, d, col, ry = r) => { for (const x of xs) T.arc(x, y, r, ry, b, d, col); };
  // 拱窗：方窗上面加半圓的玻璃
  T.archWin = (x0, x1, y0, y1, fr, gl, n = 3) => { const r = (x1 - x0) / 2, cx = (x0 + x1) / 2, yc = y1 - r, pts = []; for (let i = 0; i <= 10; i++) pts.push([cx + Math.cos(PI * i / 10) * r, yc + Math.sin(PI * i / 10) * r]); fan(T.Q, [[x0, y0], [x1, y0], ...pts].map(([x, y]) => G.p(x, y, 0.012)), fr, 0.9); const g = (x1 - x0 - 0.08) / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const v = (yc - y0 - 0.08) / 4; panel(T.GL, G, x0 + 0.06 + g * i, x0 + 0.02 + g * (i + 1), y0 + 0.06 + v * j, y0 + 0.02 + v * (j + 1), 0.022, null, gl, 0.9 + 0.2 * rnd()); } for (let i = 0; i < 4; i++) { const a = PI * (i + 0.08) / 4, e = PI * (i + 0.92) / 4, q = (t, k) => G.p(cx + Math.cos(t) * k, yc + 0.03 + Math.sin(t) * k, 0.022); fan(T.GL, [q(a, 0.06), q(a, r - 0.08), q((a + e) / 2, r - 0.07), q(e, r - 0.08)], gl, 1); } T.arc(cx, yc, r, r, 0.09, 0.05, fr); T.bx(T.nw, x0 - 0.06, x1 + 0.06, y0 - 0.1, y0, 0, 0.1, shade(fr, 1.2), 'flrtd'); };
  // 落地的兩扇百葉門窗：上半玻璃格、下半木板，外面一圈框
  T.french = (x0, x1, y0, y1, col, q = {}) => { const m = (x1 - x0) / 2, f = shade(col, 0.85); T.bx(T.Q, x0 - 0.08, x1 + 0.08, y0 - 0.06, y1 + 0.08, 0, 0.03, f, 'flrtd'); for (let i = 0; i < 2; i++) { const a = x0 + m * i + 0.02, b = a + m - 0.04, mid = y0 + (y1 - y0) * (q.mid ?? 0.42); T.bx(T.Q, a, b, y0, y1, 0.03, 0.06, col, 'flrtd'); panel(T.nq, G, a + 0.07, b - 0.07, y0 + 0.08, mid - 0.06, 0.066, null, shade(col, 0.8)); const n = q.n || 2, r = q.m || 3, g = (b - a - 0.1) / n, v = (y1 - mid - 0.1) / r; for (let j = 0; j < n; j++) for (let k = 0; k < r; k++) panel(T.GL, G, a + 0.06 + g * j, a + 0.04 + g * (j + 1), mid + 0.04 + v * k, mid + 0.02 + v * (k + 1), 0.067, null, q.gl || C('#39444a'), 0.9 + 0.25 * rnd()); } };
  // 圓桌、塑膠椅（騎樓裡和人行道上）
  T.table = (x, z, q = {}) => { const p = T.at(x, z), F = new Frame(p[0], -p[1], 1, 0, 0, 1), y = z < 0 ? 0.14 : 0.03, c = C(q.top || '#b98a5a'), ch = C(q.chair || '#c8492c'); cyl(T.nq, F, 0, 0, 0.04, 0.04, y, y + 0.72, C('#55585a'), { seg: 5, m: 0 }); cyl(T.Q, F, 0, 0, q.r || 0.42, q.r || 0.42, y + 0.72, y + 0.76, c, { seg: 12, m: 0, top: true });
    for (let i = 0; i < (q.n ?? 3); i++) { const a = i * 2.09 + x * 1.7, r = 0.72, X = Math.cos(a) * r, Z = Math.sin(a) * r, H = new Frame(p[0] + X, -p[1] + Z, -Math.sin(a), Math.cos(a), -Math.cos(a), -Math.sin(a)); H.box(T.nq, -0.2, 0.2, y + 0.42, y + 0.46, -0.2, 0.2, ch, 'fblrt', 0); H.box(T.nq, -0.2, 0.2, y + 0.46, y + 0.84, -0.22, -0.18, ch, 'fblrt', 0, 0.92); for (const [a1, b1] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) H.box(T.nq, a1 - 0.015, a1 + 0.015, y, y + 0.42, b1 - 0.015, b1 + 0.015, shade(ch, 0.7), 'fblr', 0); } W.addCircle(p[0], -p[1], 0.5); };
  // 紙箱、攤位、冰櫃：一個盒子一種顏色
  T.crate = (x0, x1, y0, y1, z0, z1, c, k = 1) => T.bx(T.nq, x0, x1, y0, y1, z0, z1, C(c), 'fblrt', k);
  // 掛在騎樓口的燈籠以外的小燈；牆上的一叢藤
  T.vine = (x, y0, y1, r = 0.5, c = C('#4d7a34')) => { const m = Math.round((y1 - y0) * 34 * r + 14); for (let i = 0; i < m; i++) { const y = y0 + (y1 - y0) * rnd(), a = rnd() * 6.28, q = r * (0.35 + 0.65 * Math.sin(PI * Math.min(1, (y - y0) / (y1 - y0) + 0.12))) * rnd(), X = x + Math.cos(a) * q, Z = 0.05 + 0.5 * r * rnd(), l = 0.16 + 0.14 * rnd(), t = rnd() * 6.28; fan(T.na, [G.p(X - 0.06, y, Z), G.p(X + Math.cos(t) * l, y - 0.1 + Math.sin(t) * l * 0.5, Z + 0.08), G.p(X + 0.06, y + 0.06, Z + 0.02)], c, 0.6 + 0.7 * rnd()); } rod(T.nq, G.p(x, y0 - 0.6, 0.05), G.p(x, y1 - 0.2, 0.08), 0.03, 0.015, C('#6b5a42'), { seg: 4 }); };
}

// 街角和巷口的藍綠色路燈：彎頭、四顆白球（2026-02 街景）
export function ballLamp(site, kit, x, y) {
  const K = kit.core.get(x, -y, 'prop'), F = new Frame(x, -y, 1, 0, 0, 1), c = C('#3f8f84'); cyl(K, F, 0, 0, 0.09, 0.07, 0, 3.1, c, { seg: 7, m: 0 }); cyl(K, F, 0, 0, 0.16, 0.12, 0, 0.5, c, { seg: 7, m: 0 });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4, X = Math.cos(a), Z = Math.sin(a), q = [[0, 3.0], [0.12, 3.45], [0.34, 3.5], [0.5, 3.2]]; for (let j = 0; j < 3; j++) rod(K, F.p(X * q[j][0], q[j][1], Z * q[j][0]), F.p(X * q[j + 1][0], q[j + 1][1], Z * q[j + 1][0]), 0.025, 0.025, c, { seg: 4 }); for (let j = 0; j < 5; j++) { const t0 = -PI / 2 + PI * j / 5, t1 = -PI / 2 + PI * (j + 1) / 5; cyl(K, F, X * 0.5, Z * 0.5, Math.max(0.004, Math.cos(t0) * 0.19), Math.max(0.004, Math.cos(t1) * 0.19), 3.0 + Math.sin(t0) * 0.19, 3.0 + Math.sin(t1) * 0.19, C('#f4f3ee'), { seg: 8, m: 0 }); } }
  kit.world.addCircle(x, -y, 0.2);
}
