// 浮羅岸（Jalan Padungan）店屋的共用零件：在海唇街那一套（bazaar_kit.js）上面多幾樣這條街常見的。
// 用法：const R = row(site, kit, 臨街線, { dep })；臨街線＝站在馬路上看，由左到右（資料座標）。R.shop(i, n, spec, (T) => …)：從左邊數第 i 間（0 起）、佔 n 間寬。
import { bazaar, C, WHITE, paint, shade, wall, panel, cyl, disc, fan, rod, Frame } from './bazaar_kit.js';
export { C, WHITE, paint, shade, wall, panel, cyl, disc, fan, rod, Frame };
export const P = (h, k = 1.25) => paint(h, k);
const PI = Math.PI;

export function row(site, kit, front, o = {}) {
  const B = bazaar(site, kit, front.slice().reverse(), { dep: 14, seed: 5, px: 51, ...o }), n = o.n, u = B.len / n;
  const shop = (i, k, spec, more) => B.shop(B.len - u * (i + k), B.len - u * i, { yb: 2.75, yl: 3.1, pw: 0.5, ...spec }, (T) => { extend(T, B, kit, spec, o.dep || 14); more && more(T); });
  return { ...B, shop, u, done: B.done };
}

// 第 51 版：浮羅岸往西那幾排——臨街線上取一段；店用「公尺」定位：shop(從哪裡, 到哪裡, …)（跟 tools/padungan_w.py 的線一樣）
export const seg = ([[x0, y0], [x1, y1]], a, b) => { const l = Math.hypot(x1 - x0, y1 - y0), p = (s) => [x0 + (x1 - x0) * s / l, y0 + (y1 - y0) * s / l]; return [p(a), p(b)]; };
export function rowM(site, kit, front, s0, o = {}) { const n = Math.hypot(front[1][0] - front[0][0], front[1][1] - front[0][1]), R = row(site, kit, front, { ...o, n }); return { ...R, shop: (a, b, spec, more) => R.shop(a - s0, b - a, spec, more) }; }
// 壁面裝飾線、一排直柱：常用的兩三樣
export const zincRoof = (c, rise = 1.5, over = 0.55) => ({ k: 'zinc', rise, over, col: shade(C(c), 1.15), fas: shade(C(c), 0.6) });
export const flatRoof = (c, q = {}) => ({ k: 'flat', back: 0.9, fas: C(c), top: C('#a9a59a'), ...q });
export const gateC = (c, k = 1.25) => shade(C(c), k);
export const ALU = C('#c9cccb');

function extend(T, B, kit, spec, dep) {
  const { G, rnd } = T, w = T.w, W = kit.world;
  // 平屋頂的頂面（bazaar_kit 那一片朝下，從高處看不到）、水箱
  if (spec.roof && spec.roof.k === 'flat') { const y = spec.h - (spec.roof.back ?? 0.6) + 0.013; fan(T.Q, [[0, -0.2], [w, -0.2], [w, -dep], [0, -dep]].map(([x, z]) => G.p(x, y, z)), spec.roof.top || C('#8f8f8a'), 0.9); if (spec.tank !== false) { T.bx(T.nq, w * 0.3, w * 0.3 + 1.1, y, y + 0.9, 4.6 - dep, 5.7 - dep, C('#b9bab4'), 'fblrt'); } }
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
  // ---- 第 50 版加的
  // 招牌：一串字 [字, x, y, 大小, 顏色, 選項]；pre 先畫底圖
  T.txt = (x0, x1, y0, y1, bg, list, q = {}) => T.sign(x0, x1, y0, y1, bg, (g, W, H, t) => { if (q.pre) q.pre(g, W, H, t); for (const [s, x, y, z, c, o] of list) t(s, x, y, z, c, o); }, { d: 0.12, ...q });
  T.blade = (x, y0, y1, out, bg, list, q = {}) => T.flag(x, 0.1, 0.1 + out, y0, y1, bg, (g, W, H, t) => { if (q.pre) q.pre(g, W, H, t); for (const [s, a, b, z, c, o] of list) t(s, a, b, z, c, o); }, { d: 0.18, ...q });
  // 女兒牆上的葫蘆欄杆：y0～y1，兩端一根方柱
  T.balus = (y0, y1, col, n = 13, x0 = 0, x1 = w) => { T.bx(T.W, x0, x1, y1 - 0.1, y1, -0.2, 0.04, col, 'fblrtd'); T.bx(T.W, x0, x1, y0, y0 + 0.08, -0.2, 0.06, col, 'fblrt'); for (const x of [x0, x1 - 0.3]) T.bx(T.W, x, x + 0.3, y0, y1 + 0.06, -0.22, 0.05, col, 'fblrt'); const g = (x1 - x0 - 0.6) / n, h = y1 - y0 - 0.18; for (let i = 0; i < n; i++) { const p = T.at(x0 + 0.3 + g * (i + 0.5), -0.08), F = new Frame(p[0], -p[1], 1, 0, 0, 1), y = y0 + 0.08; cyl(T.nq, F, 0, 0, 0.05, 0.1, y, y + h * 0.35, col, { seg: 5, m: 0 }); cyl(T.nq, F, 0, 0, 0.1, 0.045, y + h * 0.35, y + h * 0.75, col, { seg: 5, m: 0 }); cyl(T.nq, F, 0, 0, 0.045, 0.08, y + h * 0.75, y + h, col, { seg: 5, m: 0, }); } };
  // 一片立著的女兒牆（輪廓自己給：由左到右的 [x, y]），從 y0 往上；邊框 trim
  T.crest = (y0, pts, col, trim = null, z = 0.03) => { const a = pts[0][0], b = pts[pts.length - 1][0], ring = [[a, y0], [b, y0], ...pts.slice().reverse()]; fan(T.W, ring.map(([x, y]) => G.p(x, y, z)), col, 1); fan(T.W, ring.slice().reverse().map(([x, y]) => G.p(x, y, -0.2)), col, 0.8); for (let i = 0; i < pts.length - 1; i++) { const [p, q] = [pts[i], pts[i + 1]], t = trim || col, d = trim ? 0.1 : 0; fan(T.Q, [G.p(p[0], p[1], z + d), G.p(q[0], q[1], z + d), G.p(q[0], q[1], -0.2), G.p(p[0], p[1], -0.2)], t, 1.05); if (trim) { fan(T.Q, [G.p(p[0], p[1] - 0.14, z + d), G.p(q[0], q[1] - 0.14, z + d), G.p(q[0], q[1], z + d), G.p(p[0], p[1], z + d)], t, 1); fan(T.nq, [G.p(q[0], q[1] - 0.14, z + d), G.p(p[0], p[1] - 0.14, z + d), G.p(p[0], p[1] - 0.14, z), G.p(q[0], q[1] - 0.14, z)], t, 0.7); } } };
  T.ped = (y0, y1, peak, col, trim, x0 = 0.05, x1 = w - 0.05) => T.crest(y0, [[x0, y1], [(x0 + x1) / 2, peak], [x1, y1]], col, trim);
  T.dome = (y0, y1, peak, col, trim, x0 = 0.3, x1 = w - 0.3, pw = 1) => T.crest(y0, Array.from({ length: 13 }, (_, i) => [x0 + (x1 - x0) * i / 12, y1 + (peak - y1) * Math.sin(PI * i / 12) ** pw]), col, trim);
  T.urn = (x, y, c) => { const p = T.at(x, -0.1), F = new Frame(p[0], -p[1], 1, 0, 0, 1); cyl(T.Q, F, 0, 0, 0.1, 0.17, y, y + 0.16, c, { seg: 7, m: 0 }); cyl(T.Q, F, 0, 0, 0.17, 0.06, y + 0.16, y + 0.38, c, { seg: 7, m: 0 }); cyl(T.nq, F, 0, 0, 0.06, 0.005, y + 0.38, y + 0.52, c, { seg: 5, m: 0 }); };
  // 整排大拱窗：直框一路通到弧形的上緣（rise 弧高）；yt 橫框的高度
  T.fanWin = (x0, x1, y0, y1, rise, n, fr, gl = C('#39424a'), q = {}) => { const z = q.z ?? 0.012, top = (x) => { const u = (x - (x0 + x1) / 2) / ((x1 - x0) / 2); return y1 - rise + rise * Math.sqrt(Math.max(0, 1 - u * u)); }, m = 14, arc = Array.from({ length: m + 1 }, (_, i) => { const x = x1 - (x1 - x0) * i / m; return [x, top(x)]; }); fan(T.GL, [[x0, y0], [x1, y0], ...arc].map(([x, y]) => G.p(x, y, z)), gl, 1); const b = q.b ?? 0.035; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, c = Math.min(Math.max(x, x0 + b), x1 - b); T.bx(T.nq, c - b, c + b, y0, top(c), z, z + 0.04, fr, 'flr'); } for (const y of [y0, ...(q.yt || [])]) { const half = y > y1 - rise ? (x1 - x0) / 2 * Math.sqrt(Math.max(0, 1 - ((y - y1 + rise) / rise) ** 2)) : (x1 - x0) / 2, cx = (x0 + x1) / 2; T.bx(T.nq, cx - half, cx + half, y, y + b * 2, z, z + 0.045, fr, 'flrtd'); } for (let i = 0; i < m; i++) { const [p, r] = [arc[i + 1], arc[i]]; fan(T.nq, [G.p(p[0], p[1] - 0.07, z + 0.05), G.p(r[0], r[1] - 0.07, z + 0.05), G.p(r[0], r[1] + 0.03, z + 0.05), G.p(p[0], p[1] + 0.03, z + 0.05)], fr, 1); } };
  // 百葉門窗一對（簡單版）
  T.shut = (x0, x1, y0, y1, c, q = {}) => T.win({ k: 'louvre', x0, x1, y0, y1, n: 2, fr: shade(c, 0.9), col: c, z: 0.12, dp: 0.1, ...q });
  // 發霉的牆：一張圖
  T.mould = (H, x0, x1, y0, y1, bg, k = 1, z = 0.011) => panel(T.S, H, x0, x1, y0, y1, z, kit.art(Math.min(230, (x1 - x0) * 16), Math.min(110, (y1 - y0) * 16), (g, W2, H2) => { g.fillStyle = bg; g.fillRect(0, 0, W2, H2); for (let i = 0; i < 170 * k; i++) { const dk = rnd() < 0.55, X = W2 * rnd(), Yy = dk ? H2 * rnd() ** 1.9 : H2 * rnd(), r = H2 * (0.02 + 0.1 * rnd() ** 2); g.fillStyle = dk ? `rgba(38,38,32,${0.08 + 0.24 * rnd()})` : `rgba(232,230,220,${0.1 + 0.25 * rnd()})`; g.beginPath(); for (let j = 0; j < 9; j++) { const a = j * 0.698, u = r * (0.5 + 0.9 * rnd()); g.lineTo(X + Math.cos(a) * u * 1.3, Yy + Math.sin(a) * u); } g.fill(); } for (let i = 0; i < 34 * k; i++) { const X = W2 * rnd(), l = H2 * (0.15 + 0.5 * rnd()), d = g.createLinearGradient(0, 0, 0, l); d.addColorStop(0, `rgba(24,24,20,${0.3 + 0.3 * rnd()})`); d.addColorStop(1, 'rgba(24,24,20,0)'); g.fillStyle = d; g.fillRect(X, 0, W2 * (0.006 + 0.02 * rnd()), l); } }));
  // 側牆上的窗、鐵皮雨庇
  T.sw = (H, list, fr = C('#8f9496'), gl = C('#3a4246')) => { for (const [x, y, a = 1, b = 1.2, hood] of list) { H.box(T.nq, x, x + a, y, y + b, 0, 0.035, fr, 'flrtd', 0); for (let i = 0; i < 2; i++) panel(T.GL, H, x + 0.05 + i * (a - 0.05) / 2, x + (i + 1) * (a - 0.05) / 2, y + 0.06, y + b - 0.06, 0.04, null, gl); if (hood) fan(T.A, [H.p(x - 0.2, y + b + 0.05, 0.6), H.p(x + a + 0.2, y + b + 0.05, 0.6), H.p(x + a + 0.2, y + b + 0.35, 0.02), H.p(x - 0.2, y + b + 0.35, 0.02)], C(hood)); } };
  T.mural = (H, x0, x1, y0, y1, draw, px = 34) => panel(T.S, H, x0, x1, y0, y1, 0.02, kit.art((x1 - x0) * px, (y1 - y0) * px, draw));
  // 屋頂上加的一層鐵皮棚
  T.canopy = (x0, x1, y, z1 = -12, c = C('#55565a')) => { for (const x of [x0 + 0.2, x1 - 0.2]) for (const z of [-0.5, z1 / 2, z1 + 0.5]) T.bx(T.nq, x - 0.045, x + 0.045, spec.h - 0.8, y + 0.04 - 0.03 * z, z - 0.045, z + 0.045, C('#33363a'), 'fblr'); fan(T.A, [G.p(x0, y, 0.5), G.p(x1, y, 0.5), G.p(x1, y + 0.45, z1), G.p(x0, y + 0.45, z1)], c, 1); T.bx(T.nq, x0, x1, y - 0.08, y + 0.02, 0.46, 0.52, shade(c, 0.7), 'fblrtd'); };
  // 花店、水果攤的階梯：cs 一格一種顏色；fl = true 是花（一叢叢），不然是水果
  T.stall = (x0, x1, rows, cs, fl = false, z = -0.1) => { for (let j = 0; j < rows; j++) { const z0 = z - j * 0.42, y = 0.5 + j * 0.26; T.bx(T.Q, x0, x1, 0.14, y, z0 - 0.4, z0, C(j ? '#6a5240' : '#55585a'), 'fblrt'); const n = Math.round((x1 - x0) / 0.3), g = (x1 - x0) / n; for (let i = 0; i < n; i++) { const X = x0 + g * (i + 0.5), c = C(cs[(i * 3 + j * 2) % cs.length]); for (let k = 0; k < (fl ? 8 : 4); k++) { const a = X + (rnd() - 0.5) * g * 0.8, b = y + (fl ? 0.08 + 0.26 * rnd() : 0.0), e = z0 - 0.08 - 0.26 * rnd(), r = fl ? 0.055 : 0.07; fan(T.na, [G.p(a - r, b, e + r), G.p(a + r, b, e + r), G.p(a, b + r * 2, e)], c, 0.85 + 0.3 * rnd()); fan(T.na, [G.p(a + r, b, e - r), G.p(a - r, b, e - r), G.p(a, b + r * 2, e)], fl ? C('#4f7a3a') : c, 0.8 + 0.3 * rnd()); } } } };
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
