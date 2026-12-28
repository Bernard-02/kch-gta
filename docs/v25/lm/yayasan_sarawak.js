// Yayasan Sarawak 大樓（獨立廣場西邊，Jalan Barrack／Jalan Masjid 路口）：灰色金屬板的辦公樓。
// 兩層樓高的裙樓（一樓退進去的墨綠玻璃、二樓一排大窗、一道淺灰的腰帶）→ 塔樓分兩段（上段往內退）、一格一格的小方窗，最上一排是長窗
// → 四面三角山牆、紅褐色的斜溝 → 中間一個方盒子，上面浮著紅瓦的攢尖頂。西北邊貼著一座素面的樓梯電梯塔。
// 東南面（朝廣場）正中間：黑色玻璃電梯井一路爬到山牆底下，下面接一間黑玻璃的斜頂門廳；山牆上「YAYASAN SARAWAK」。
// 旗子、航空公司招牌、葉子標誌都沒做；屋頂上那塊廣告看板換成自己畫的幾何花紋。東北、西北面沒有照片，照同樣的語彙做。
// 參考：/home/claude/refs/landmarks/yayasan_sarawak_sv2.jpg（驗收：體量）、sv3（街上看西南面）、sat
//
// 平面座標 (u, v)：u 沿西南面從西角往東南、v 往東北（公尺），原點在外框的頂點 0。尺寸是用 sv2、sv3 兩張照片一起解出來的（誤差約 0.5 公尺）。
import { C, paint, shade, panel, fan, rod, hipRoof, curtainUV, Frame } from '../lmkit.js';

const GLYPH = { // 大寫字母的筆畫（高 1）：[字寬, 折線…]
  Y: [0.66, [[0, 1], [0.33, 0.48], [0.66, 1]], [[0.33, 0.48], [0.33, 0]]], A: [0.72, [[0, 0], [0.36, 1], [0.72, 0]], [[0.14, 0.34], [0.58, 0.34]]],
  S: [0.56, [[0.54, 0.84], [0.4, 0.98], [0.16, 0.98], [0.03, 0.8], [0.12, 0.58], [0.44, 0.44], [0.54, 0.22], [0.4, 0.02], [0.14, 0.02], [0, 0.18]]],
  N: [0.64, [[0.05, 0], [0.05, 1], [0.59, 0], [0.59, 1]]], R: [0.6, [[0.05, 0], [0.05, 0.96], [0.42, 0.96], [0.55, 0.82], [0.55, 0.62], [0.42, 0.48], [0.05, 0.48]], [[0.3, 0.48], [0.58, 0]]],
  W: [0.92, [[0, 1], [0.22, 0], [0.46, 0.8], [0.7, 0], [0.92, 1]]], K: [0.62, [[0.05, 0], [0.05, 1]], [[0.58, 1], [0.07, 0.42]], [[0.24, 0.6], [0.6, 0]]], ' ': [0.4],
};

export default function build(site, kit) {
  const P = site.K('lwall'), GL = site.K('glass'), CU = site.K('curtain'), A = site.K('awn'), T = site.K('tile'), S = site.K('lsign'), np = site.N('lwall'), n = site.N('prop');
  const u0 = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放得很大 = 素面的金屬板
  const grey = paint('#86929e', 1.1), light = paint('#b3bcc3', 1.26), greyD = paint('#77828b', 1.05), seam = C('#4a5258'), glassC = C('#2c2729'), glassW = C('#3b3231'), green = C('#1d463b'), greenG = C('#1b3a33');
  const maroon = shade(C('#5c2430'), 1.0), red = shade(C('#954346'), 1.15), black = C('#1b1d20'), lattice = C('#2b2e33'), deck = C('#7d8386'), steel = C('#d9dcdc');

  // ---- 座標
  const O = [-748.2, -210.3], az = 119.18 * Math.PI / 180, ue = Math.sin(az), un = Math.cos(az); // u 的方向（東, 北）；v = u 逆時針轉 90 度
  const R = new Frame(O[0], -O[1], ue, -un, un, ue);                                               // R 的 x = u、z = −v（朝西南）
  const V = (u, v, y) => R.p(u, y, -v);
  const E = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = -(b[1] - a[1]) / w, nx = -tz, nz = tx, o = V(a[0], a[1], 0);
    return { w, G: new Frame(o[0], o[2], R.tx * tx + R.nx * tz, R.tz * tx + R.nz * tz, R.tx * nx + R.nx * nz, R.tz * nx + R.nz * nz) };
  };
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => { if (x1 - x0 > 1e-3 && y1 - y0 > 1e-3) panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k); };
  const flat = (B, x0, x1, v0, v1, y, col, k = 1) => fan(B, [V(x0, v0, y), V(x1, v0, y), V(x1, v1, y), V(x0, v1, y)], col, k);
  const rect = (x0, x1, v0, v1) => [E([x0, v0], [x1, v0]), E([x1, v0], [x1, v1]), E([x1, v1], [x0, v1]), E([x0, v1], [x0, v0])]; // 西南、東南、東北、西北
  // 開了一格一格窗洞的牆：cols [[左, 右]…]、rows [[底, 頂]…]。窗台、窗頂、玻璃各用一整條（躲在牆墩後面），只有側壁是一窗一窗畫
  const grid = (G, x0, x1, y0, y1, cols, rows, o = {}) => {
    const d = o.d ?? 0.28, col = o.col || grey, a = cols[0][0], b = cols[cols.length - 1][1], q = (x, y, z) => G.p(x, y, z); let py = y0;
    for (const [s, h] of [...rows, [y1, y1]]) { face(P, G, x0, x1, py, s, col); py = h; }
    for (const [s, h] of rows) {
      let px = x0; for (const [l, r] of [...cols, [x1, x1]]) { face(P, G, px, l, s, h, col); px = r; }
      face(GL, G, a, b, s, h, o.glass || glassC, -d);
      fan(P, [q(a, s, 0), q(b, s, 0), q(b, s, -d), q(a, s, -d)], col, 0.95); fan(P, [q(a, h, -d), q(b, h, -d), q(b, h, 0), q(a, h, 0)], col, 0.5);
      for (const [l, r] of cols) { fan(P, [q(l, s, 0), q(l, s, -d), q(l, h, -d), q(l, h, 0)], col, 0.72); fan(P, [q(r, s, -d), q(r, s, 0), q(r, h, 0), q(r, h, -d)], col, 0.72); }
    }
  };
  const line = (G, x0, x1, y0, y1, col = seam) => face(n, G, x0, x1, y0, y1, col, 0.014);
  const para = (path, y, h, t, col, closed = true) => { // 女兒牆的壓頂和裡面那一側（path 從上面看逆時針；外牆已經畫到 y）
    const N = path.length, nr = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
    const inn = path.map((p, i) => { const n1 = !closed && i === N - 1 ? nr(path[i - 1], p) : nr(p, path[(i + 1) % N]), n0 = !closed && i === 0 ? n1 : nr(path[(i + N - 1) % N], p), k = t / (1 + n0[0] * n1[0] + n0[1] * n1[1]); return [p[0] - (n0[0] + n1[0]) * k, p[1] - (n0[1] + n1[1]) * k]; });
    for (let i = 0; i < (closed ? N : N - 1); i++) { const j = (i + 1) % N, a = path[i], b = path[j], c = inn[j], d = inn[i]; fan(P, [V(...a, y), V(...b, y), V(...c, y), V(...d, y)], col); fan(P, [V(...c, y - h), V(...d, y - h), V(...d, y), V(...c, y)], col, 0.78); }
  };
  const col12 = (a, step, w, k0 = 0, k1 = 11) => Array.from({ length: k1 - k0 + 1 }, (_, i) => [a + step * (k0 + i), a + step * (k0 + i) + w]);

  // ---- 平面和高度
  const F0 = 0.3, X0 = 1.2, X1 = 51.9, PB = 22.5, AB = 14.75, T0 = 25.2, T1 = 45.8, TB = 20.8, U0 = 26.4, U1 = 45, UF = 1.5, UB = 19.9, RB = 33.6, RU = 27.9; // 裙樓、塔樓下段、上段、後翼
  const LO = -1.3, H0 = 2.8, B0 = 7.6, B1 = 9.15, HA = 12.4, HB = 15.2, HL = 21.2, HU = 35.3, HG = 40.5, HX = 40.4, HC = 38.9, HR = 8.6;                                  // 一樓開口頂、腰帶、裙樓兩段、塔樓下段、上段、山牆頂、方盒、樓梯塔、後翼
  const r = [[9.6, 10.7], [12.8, 13.9], [16.05, 17.15], [19.25, 20.35]], ru = [[22.5, 23.55], [25.6, 26.65], [28.8, 29.85], [31.95, 34.2]];

  // ================================================================ 裙樓
  const [SW, SE, NE] = rect(X0, X1, F0, PB);
  { // 二樓一排大窗（3 公尺一格）
    const big = Array.from({ length: 16 }, (_, k) => [1.8 + 3 * k, 4.2 + 3 * k]); grid(SW.G, 0, SW.w, H0, B0, big, [[4.35, 7.2]], { d: 0.4, glass: glassW });
    for (const [a, b] of big) for (const q of [1, 2]) { const x = a + (b - a) * q / 3; face(n, SW.G, x - 0.03, x + 0.03, 4.35, 7.2, black, -0.37); }
    const s = [[1.0, 3.2], [3.6, 5.8], [7.8, 12.1], [13.7, 15.9], [16.7, 18.9]]; grid(SE.G, 0, SE.w, H0, B0, s, [[3.95, 7]], { d: 0.4, glass: glassW });
    { const [a, b] = s[2], m = (a + b) / 2, hw = (b - a) / 2, Y = (x) => 7 - 1.05 * ((x - m) / hw) ** 2, M = 4; for (const g of [-1, 1]) for (let i = 0; i < M; i++) { const p = m + g * hw * i / M, q = m + g * hw * (i + 1) / M, [x, y] = g > 0 ? [p, q] : [q, p]; fan(P, [SE.G.p(x, Y(x), -0.06), SE.G.p(y, Y(y), -0.06), SE.G.p(y, 7, -0.06), SE.G.p(x, 7, -0.06)], grey); } } // 中間那一扇的頂是弧的
    for (const [a, b] of s) { SE.G.box(np, a - 0.08, b + 0.08, 3.8, 3.97, -0.1, 0.1, light, 'flrtd'); for (let q = 1, m = Math.round((b - a) / 0.75); q < m; q++) { const x = a + (b - a) * q / m; face(n, SE.G, x - 0.03, x + 0.03, 3.95, 7, black, -0.37); } }
  }
  for (const [e, w1] of [[SW, SW.w], [SE, SE.w]]) { // 一圈淺灰的腰帶（上下各一道黑縫、V 字的板縫）＋退進去的一樓
    const G = e.G; G.box(P, e === SW ? -0.14 : 0, w1 + 0.14, B0, B1, 0, 0.14, light, e === SW ? 'flrtd' : 'frtd'); for (const y of [B0 - 0.1, B1 - 0.02]) line(G, 0, w1, y, y + 0.1, black); if (e === SW) face(n, G, 0, 44.6, B1 + 0.02, B1 + 0.14, black, 0.02);
    for (let x = 3; x < w1; x += 6) for (const [p, q, u, v] of [[-1.1, 8.75, -0.5, 8.75], [-0.5, 8.75, 0, 8.2], [0, 8.2, 0.5, 8.75], [0.5, 8.75, 1.1, 8.75]]) fan(n, [G.p(x + p, q - 0.03, 0.155), G.p(x + u, v - 0.03, 0.155), G.p(x + u, v + 0.03, 0.155), G.p(x + p, q + 0.03, 0.155)], seam);
    face(GL, G, 0.3, w1 - 0.3, LO, H0, greenG, -1.2, 1.1); fan(P, [G.p(0, H0, -1.2), G.p(w1, H0, -1.2), G.p(w1, H0, 0), G.p(0, H0, 0)], grey, 0.5);
    for (let i = 0, m = Math.round(w1 / 6); i <= m; i++) { const x = Math.min(w1 - 1.1, Math.max(0, w1 * i / m - 0.5)); if (e === SW || i) G.box(P, x, x + 1.1, LO, H0, -1.2, 0, greyD, e === SW ? (i ? 'flr' : 'fr') : i === m ? 'fl' : 'flr'); }
    for (let x = 1.7; x < w1 - 1; x += 1.5) face(n, G, x - 0.03, x + 0.03, 0, H0, black, -1.17); face(n, G, 0.3, w1 - 0.3, 2.1, 2.18, black, -1.17);
    const a = e === SW ? 29.5 : 0.2, b = w1 - 0.1, q = (x, y, z) => G.p(x, y, z); // 墨綠色的帆布篷
    fan(A, [q(a, 2.3, 0.72), q(b, 2.3, 0.72), q(b, 2.85, 0.02), q(a, 2.85, 0.02)], green); fan(A, [q(a, 2.02, 0.72), q(b, 2.02, 0.72), q(b, 2.3, 0.72), q(a, 2.3, 0.72)], green, 0.8); for (const x of [a, b]) fan(A, [q(x, 2.3, 0.02), q(x, 2.3, 0.72), q(x, 2.85, 0.02)], green, 0.8);
  }
  { // 東北面、後翼、西北面
    const win = (w, m) => Array.from({ length: m }, (_, i) => [w * (i + 0.5) / m - 0.8, w * (i + 0.5) / m + 0.8]);
    const k = E([X1, PB], [RU, PB]); grid(k.G, 0, k.w, LO, B1, win(k.w, 5), [[5, 6.6]], {}); const e1 = E([RU, PB], [RU, RB]), e2 = E([RU, RB], [X0, RB]), e3 = E([X0, RB], [X0, F0]);
    grid(e1.G, 0, e1.w, LO, HR, win(e1.w, 2), [[5, 6.6]], {}); grid(e2.G, 0, e2.w, LO, HR, win(e2.w, 6), [[1.4, 3], [5, 6.6]], {}); grid(e3.G, 0, e3.w, LO, HR, win(e3.w, 8), [[5, 6.6]], {}); face(P, e3.G, RB - 20, e3.w, HR, HA, grey);
    e2.G.box(np, 11.2, 14.4, 0, 2.9, 0, 0.06, greyD, 'flrt'); flat(A, X0, RU, 20, RB, HR - 0.5, deck); para([[RU, PB], [RU, RB], [X0, RB], [X0, 20]], HR, 0.5, 0.3, light, false);
    flat(A, RU, X1, TB, PB, B1 - 0.02, deck); { const w = E([RU, PB], [RU, TB]); face(P, w.G, 0, w.w, HR - 0.6, B1 - 0.02, grey); }
  }
  { // 三樓那一排小窗：西段矮、中段高一階；屋頂是凹下去的暗紅色斜屋面
    const a = E([X0, F0], [AB, F0]), b = E([AB, F0], [T0, F0]), st = E([AB, 20], [AB, F0]), ba = E([AB, 20], [X0, 20]), bb = E([T0, 20], [AB, 20]);
    grid(a.G, 0, a.w, B1, HA, col12(1.8, 1.5, 0.95, 0, 7), [r[0]]); grid(b.G, 0, b.w, B1, HB, col12(0.3, 1.5, 0.95, 0, 6), [r[0], r[1]]);
    for (let i = 0; i < 9; i++) line(a.G, 1.5 + 1.5 * i, 1.56 + 1.5 * i, B1 + 0.14, HA); for (let i = 1; i < 7; i++) line(b.G, 0.02 + 1.5 * i, 0.08 + 1.5 * i, B1 + 0.14, HB);
    face(P, st.G, 0, st.w, HA - 1, HB, grey); face(P, ba.G, 0, ba.w, HR - 0.6, HA, grey); face(P, bb.G, 0, bb.w, HR - 0.6, HB, grey);
    const slab = (x0, x1, y0, y1) => fan(T, [V(x0, F0, y0), V(x1, F0, y0), V(x1, 20, y1), V(x0, 20, y1)], shade(C('#3a1c2a'), 0.8), 1, [[0, 0], [(x1 - x0) / 2.4, 0], [(x1 - x0) / 2.4, 8], [0, 8]]);
    slab(X0, AB, HA - 0.9, HA - 0.5); slab(AB, T0, HB - 0.9, HB - 0.5); para([[AB, 20], [X0, 20], [X0, F0], [AB, F0]], HA, 0.95, 0.35, light, false); para([[T0, 20], [AB, 20], [AB, F0], [T0, F0]], HB, 0.95, 0.35, light, false);
  }
  { // 正面中央的黑色平雨棚，伸到車道上
    R.box(A, 17.7, 29.7, 3.75, 4.12, -F0 - 0.02, 3.6, C('#2c2e31'), 'flrtd', 0); for (const x of [18.6, 23.7, 28.8]) rod(n, V(x, F0, 5.6), V(x, -2.4, 4.1), 0.035, 0.035, C('#55595c'), { seg: 4 });
    const G = SW.G; for (const x of [20.4, 21.9, 23.4, 24.9]) face(n, G, x, x + 1.35, 0.05, 2.7, C('#4f6d66'), -1.16); // 玻璃門
  }

  // ================================================================ 塔樓
  const mir = (cols, w) => cols.map(([a, b]) => [w - b, w - a]).reverse();
  { // 下段
    const [a, b, c, d] = rect(T0, T1, F0, TB), cs = col12(2, 1.47, 0.95), se = [...col12(1.5, 1.47, 0.95, 0, 3), ...col12(1.5, 1.47, 0.95, 9, 11)], y0 = B1 - 0.65;
    grid(a.G, 0, a.w, B1, HL, cs, r); grid(b.G, 0, b.w, y0, HL, se, r); grid(c.G, 0, c.w, HR - 0.6, HL, mir(cs, c.w), r); grid(d.G, 0, d.w, HB - 0.95, HL, [[2.1, 3.05], [3.6, 4.55], [15.3, 16.25], [16.8, 17.75], [18.3, 19.25]], r.slice(2)); face(P, d.G, 0, TB - 20, HR - 0.6, HB - 0.95, grey);
    for (const [e, cl, y] of [[a, cs, B1 + 0.14], [b, se, B1]]) { for (const [x0, x1] of cl) line(e.G, x1 + 0.2, x1 + 0.26, y, HL - 0.5); for (const h of [11.6, 14.9, 18.1]) line(e.G, 0, e.w, h, h + 0.035); }
    const ring = [[T0, F0], [T1, F0], [T1, TB], [T0, TB]]; para(ring, HL, 0.35, 0.36, light); // 退縮的那一圈：淺色壓頂、紅褐色的溝
    for (const [x0, x1, v0, v1] of [[T0, T1, F0, UF], [U1, T1, UF, UB], [T0, T1, UB, TB], [T0, U0, UF, UB]]) flat(A, x0, x1, v0, v1, HL - 0.3, C('#5a2f35'));
  }
  { // 上段
    const [a, b, c, d] = rect(U0, U1, UF, UB), cs = col12(0.8, 1.47, 0.95), se = [...col12(0.6, 1.47, 0.95, 0, 4), ...col12(0.6, 1.47, 0.95, 7, 11)], nw = [[1.2, 2.15], [2.7, 3.65], [13.95, 14.9], [15.45, 16.4]];
    grid(a.G, 0, a.w, HL - 0.3, HU, cs, ru); grid(b.G, 0, b.w, HL - 0.3, HU, se, ru); grid(c.G, 0, c.w, HL - 0.3, HU, mir(cs, c.w), ru); grid(d.G, 0, d.w, HL - 0.3, HU, nw, ru);
    for (const [e, cl] of [[a, cs], [b, se]]) { for (const [, x1] of cl) if (x1 < e.w - 1) line(e.G, x1 + 0.2, x1 + 0.26, HL, 34.5); for (const h of [24.5, 27.7, 30.9]) line(e.G, 0, e.w, h, h + 0.035); }
    for (const e of [a, b, c, d]) { e.G.box(P, -0.08, e.w, 34.5, 34.62, 0, 0.08, light, 'fltd'); e.G.box(P, -0.14, e.w, HU - 0.2, HU, 0, 0.14, light, 'fltd'); }
    flat(P, U0, U1, UF, UB, HU, greyD, 0.8);
  }

  // ================================================================ 山牆和屋頂
  const g = { u0: U0 + 0.8, u1: U1 - 0.8, v0: UF + 0.8, v1: UB - 0.8 }, uc = (g.u0 + g.u1) / 2, vc = (g.v0 + g.v1) / 2, hu = (g.u1 - g.u0) / 2, hv = (g.v1 - g.v0) / 2, HF = HU + 0.02;
  const BX = [U0 - 0.04, 41.4, 4.6, 16.8]; // 中間的方盒
  const BU = (u) => HF + (HG - HF) * (1 - Math.abs(u - uc) / hu), BV = (v) => HF + (HG - HF) * (1 - Math.abs(v - vc) / hv);
  const cope = (p, q, off) => { // 山牆斜邊上的白色壓頂：p、q 是 [u, v, h]，off 往牆外的方向 [du, dv]
    const s = (a, o, d) => V(a[0] + off[0] * o, a[1] + off[1] * o, a[2] + d), t = 0.24, o1 = 0.1, o0 = -0.3, both = (l, k) => { fan(P, l, light, k); };
    const f = [s(p, o1, -0.12), s(q, o1, -0.12), s(q, o1, t), s(p, o1, t)], tp = [s(p, o1, t), s(q, o1, t), s(q, o0, t), s(p, o0, t)], bk = [s(q, o0, -0.1), s(p, o0, -0.1), s(p, o0, t), s(q, o0, t)];
    const flip = (off[0] * (q[1] - p[1]) - off[1] * (q[0] - p[0])) < 0; for (const [l, k] of [[f, 1], [tp, 1], [bk, 0.8]]) both(flip ? l.slice().reverse() : l, k);
  };
  const up = (l) => { const [a, b, c] = l, x = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); return x < 0 ? l.slice().reverse() : l; }; // 從上面看逆時針
  const roof = (pts, along) => { const l = up(pts); fan(T, l.map((p) => V(...p)), maroon, 1, l.map((p) => (along === 'v' ? [p[1] / 1.2, p[2] / 1.2] : [p[0] / 1.2, p[2] / 1.2]))); };
  // 西南、東北兩面（屋脊沿 v）
  for (const [v0, vb, s] of [[g.v0, BX[2], 1], [g.v1, BX[3], -1]]) {
    const e = s > 0 ? E([g.u0, v0], [g.u1, v0]) : E([g.u1, v0], [g.u0, v0]); fan(P, [e.G.p(0, HF - 0.3, 0), e.G.p(e.w, HF - 0.3, 0), e.G.p(e.w, HF, 0), e.G.p(e.w / 2, HG, 0), e.G.p(0, HF, 0)], grey);
    for (const x of [2.8, 5.6, 8.5, 11.4, 14.2]) line(e.G, x, x + 0.05, HF, HF + (HG - HF) * (1 - Math.abs(x - e.w / 2) / (e.w / 2)) - 0.2);
    for (const q of [-1, 1]) { const f = [uc + q * hu, v0, HF], t = Math.abs(vb - v0) / hv; cope(f, [uc, v0, HG], [0, -s]); roof([f, [uc, v0, HG], [uc, vb, HG], [uc + q * hu * (1 - t), vb, BU(uc + q * hu * (1 - t))]], 'v'); }
  }
  { // 東南面：山牆中間高起一小段（自己有小屋頂，往後接到紅瓦頂底下），上面是大樓的名字
    const u = g.u1, e = E([u, g.v0], [u, g.v1]), G = e.G, m = e.w / 2, hw = 1.6, y0 = BV(vc - hw), y1 = 41.2, y2 = 42.45, t = (g.u1 - BX[1]) / hu;
    fan(P, [G.p(0, HF - 0.3, 0), G.p(e.w, HF - 0.3, 0), G.p(e.w, HF, 0), G.p(m + hw, y0, 0), G.p(m - hw, y0, 0), G.p(0, HF, 0)], grey);
    for (const q of [-1, 1]) {
      const f = [u, vc + q * hv, HF], s = [u, vc + q * hw, y0]; cope(f, s, [1, 0]); roof([f, [u, vc, HG], [BX[1], vc, HG], [BX[1], vc + q * hv * (1 - t), BV(vc + q * hv * (1 - t))]], 'u');
      const c = [vc + q * hw, y1], ub = 39.6; cope([u, c[0], c[1]], [u, vc, y2], [1, 0]); roof([[u, c[0], c[1]], [u, vc, y2], [ub, vc, y2], [ub, c[0], c[1]]], 'u');
      const w = q < 0 ? E([ub, c[0]], [u, c[0]]) : E([u, c[0]], [ub, c[0]]); face(P, w.G, 0, w.w, HF + 2, y1, grey);
    }
    fan(P, [G.p(m - hw, y0, 0), G.p(m + hw, y0, 0), G.p(m + hw, y1, 0), G.p(m, y2, 0), G.p(m - hw, y1, 0)], grey);
    const h = 0.86, text = 'YAYASAN SARAWAK', gap = 0.09, W = [...text].reduce((s, c) => s + GLYPH[c][0] + gap, -gap) * h; let x = m - W / 2; // 立體字
    for (const ch of text) {
      const [w, ...ls] = GLYPH[ch]; for (const ln of ls) for (let i = 0; i < ln.length - 1; i++) { const p = [x + ln[i][0] * h, 36.75 + ln[i][1] * h], q = [x + ln[i + 1][0] * h, 36.75 + ln[i + 1][1] * h], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, t2 = 0.075 * h, ex = 0.03 * h, Z = (c, s, d) => G.p(c[0] - uy * t2 * s + ux * d, c[1] + ux * t2 * s + uy * d, 0.09); fan(GL, [Z(p, -1, -ex), Z(q, -1, ex), Z(q, 1, ex), Z(p, 1, -ex)], black); }
      x += (w + gap) * h;
    }
  }
  for (const [v0, vb] of [[g.v0, BX[2]], [g.v1, BX[3]]]) { // 西北面：山牆大半被方盒擋住，只露出兩個角
    const f = [g.u0, v0, HF], t = Math.abs(vb - v0) / hv, a = [g.u0, vb, BV(vb)], l = [f, a, [g.u0 + hu * t, vb, BV(vb)]]; roof(l, 'u');
    const w = [[g.u0, v0], [g.u0, vb]].sort((p, q) => q[1] - p[1]), e = E(...w); fan(P, vb > v0 ? [e.G.p(0, HF, 0), e.G.p(e.w, HF, 0), e.G.p(0, BV(vb), 0)] : [e.G.p(0, HF, 0), e.G.p(e.w, HF, 0), e.G.p(e.w, BV(vb), 0)], grey);
    cope(f, a, [-1, 0]);
  }
  { // 方盒＋紅瓦攢尖頂（頂跟盒子之間有一道黑黑的空隙）
    const q = rect(...BX); for (const e of q) { face(P, e.G, 0, e.w, HF - 0.05, HX, grey, 0, 0.96); } para([[BX[0], BX[2]], [BX[1], BX[2]], [BX[1], BX[3]], [BX[0], BX[3]]], HX, 0.9, 0.3, light); flat(A, BX[0], BX[1], BX[2], BX[3], HX - 0.8, C('#5b6063'));
    for (const e of rect(31.4, 39.8, 6.1, 14.7)) face(GL, e.G, 0, e.w, HX - 0.8, 41.9, C('#2a2c2e'));
    hipRoof(T, R, 31, 40.2, -15.1, -5.7, 42.05, 3.55, 0.55, red, { SB: P, soffit: greyD, fascia: red });
    for (const [x, y] of [[30.4, 5.15], [40.8, 5.15], [40.8, 15.65], [30.4, 15.65]]) rod(n, V(x, y, 41.68), V(35.6, 10.4, 45.66), 0.04, 0.04, C('#d8b7b2'), { seg: 4 });
    flat(A, 26.7, 30, 5, 16.4, HX - 0.35, steel, 0.95); [[27, 5.2, 3.2], [28.4, 5.1, 2.2], [27.2, 9.6, 2.6], [29.4, 16.2, 3], [40.6, 16.2, 2.2]].forEach(([x, y, h], i) => { rod(n, V(x, y, HX - 0.4), V(x, y, HX + h), 0.05, 0.04, steel, { seg: 4 }); if (i % 2 === 0) R.box(n, x - 0.14, x + 0.14, HX + h - 1.5, HX + h - 0.2, -y + 0.05, -y + 0.2, steel, 'fblrt', 0); }); // 天線
  }
  { // 西北邊的樓梯電梯塔：素面，一排或兩排窗
    const Q = [20.1, U0, 7.1, 15.5], [a, , c, d] = rect(...Q), rows = [[18.9, 20.4], [22.2, 23.7], [25.4, 26.9], [28.7, 30.2], [31.9, 33.4]];
    grid(a.G, 0, a.w, HB - 0.95, HC, [[2.2, 3.7]], rows); grid(d.G, 0, d.w, HB - 0.95, HC, [[1.9, 3], [4.8, 5.9]], rows); face(P, c.G, 0, c.w, HB - 0.95, HC, grey);
    para([[Q[1], Q[3]], [Q[0], Q[3]], [Q[0], Q[2]], [Q[1], Q[2]]], HC, 0.6, 0.35, light, false); flat(A, ...Q, HC - 0.5, steel, 0.95); R.box(n, 21.4, 25.2, HC - 0.5, HC - 0.42, -12.6, -9.2, shade(maroon, 0.8), 't', 0);
    for (const h of [17.6, 20.9, 24.4, 27.7, 31, 34.4, 36.6]) { line(a.G, 0, a.w, h, h + 0.035); line(d.G, 0, d.w, h, h + 0.035); } line(a.G, 1.6, 1.65, HB, HC - 0.1); line(a.G, 4.3, 4.35, HB, HC - 0.1);
  }

  // ================================================================ 東南面的黑玻璃：電梯井、門廳
  const bar = C('#6d747a');
  const cur = (G, x0, x1, y0, y1, k = 1) => { // 黑玻璃＋一格一格的灰鋼架
    panel(CU, G, x0, x1, y0, y1, 0, curtainUV(x0, x1, y0, y1, 0.7, 1.1), lattice, k);
    const m = Math.max(1, Math.round((x1 - x0) / 0.95)), l = Math.max(1, Math.round((y1 - y0) / 1.1)), t = 0.03;
    for (let i = 0; i <= m; i++) { const x = Math.min(x1 - t, Math.max(x0 + t, x0 + (x1 - x0) * i / m)); face(n, G, x - t, x + t, y0, y1, bar, 0.03, k); }
    for (let j = 1; j <= l; j++) { const y = y0 + (y1 - y0) * j / l - t; face(n, G, x0, x1, y - t, y + t, bar, 0.034, k); }
  };
  {
    const v0 = 9.3, v1 = 12.1, ux = 47.4, yt = 34.95; // 上面細的一段
    const s = [E([U1, v0], [ux, v0]), E([ux, v0], [ux, v1]), E([ux, v1], [U1, v1])]; s.forEach((e, i) => cur(e.G, 0, e.w, HL - 0.8, yt, [0.9, 1.05, 0.8][i]));
    const c = [[U1 - 0.02, v0 - 0.15], [ux + 0.15, v0 - 0.15], [ux + 0.15, v1 + 0.15], [U1 - 0.02, v1 + 0.15]], ap = V((U1 + ux) / 2, 10.7, yt + 1.35); c.forEach((p, i) => { if (i < 3) fan(GL, [V(...p, yt), V(...c[i + 1], yt), ap], i === 1 ? C('#9aa3a8') : C('#33373b')); }); fan(GL, c.slice().reverse().map((p) => V(...p, yt)), black);
    const a = 7.4, b = 14.4, u2 = 47.9, y1 = 19.9, y2 = 21, t = [E([T1, a], [u2, a]), E([u2, a], [u2, b]), E([u2, b], [T1, b])]; // 下面寬的一段，頂是斜的
    cur(t[1].G, 0, t[1].w, B1 - 0.65, y1, 1.1); for (const i of [0, 2]) { const e = t[i]; cur(e.G, 0, e.w, B1 - 0.65, y1, 0.8); fan(GL, i ? [e.G.p(0, y1, 0), e.G.p(e.w, y1, 0), e.G.p(e.w, y2, 0)] : [e.G.p(0, y1, 0), e.G.p(e.w, y1, 0), e.G.p(0, y2, 0)], black); }
    fan(CU, [V(u2, a, y1), V(u2, b, y1), V(T1, b, y2), V(T1, a, y2)], lattice, 1.1, [[0, 0.3], [11, 0.3], [11, 2.7], [0, 2.7]]);
    const h0 = 7.9, h1 = 14.3, hm = (h0 + h1) / 2, uf = 51.2, ye = 10.3, yr = 12.5, f = E([uf, h0], [uf, h1]), dk = C('#34302f'); // 門廳：斜頂
    for (const e of [E([u2, h0], [uf, h0]), E([uf, h1], [u2, h1])]) cur(e.G, 0, e.w, B1 - 0.65, ye, 0.8); cur(f.G, 0, f.w, B1 - 0.65, ye, 1); fan(GL, [f.G.p(0, ye, 0), f.G.p(f.w, ye, 0), f.G.p(f.w / 2, yr, 0)], black);
    fan(A, [V(u2, h0 - 0.25, ye - 0.08), V(uf + 0.2, h0 - 0.25, ye - 0.08), V(uf + 0.2, hm, yr), V(u2, hm, yr)], dk, 1.15); fan(A, [V(uf + 0.2, h1 + 0.25, ye - 0.08), V(u2, h1 + 0.25, ye - 0.08), V(u2, hm, yr), V(uf + 0.2, hm, yr)], dk);
    rod(n, V(u2, hm, yr + 0.02), V(uf + 0.2, hm, yr + 0.02), 0.05, 0.05, seam, { seg: 4 });
  }
  { // 裙樓東南端的屋頂露台、冷氣機、看板（自己畫的幾何花紋）
    const y = B1 - 0.65; flat(A, T1, X1, F0, PB, y, deck); para([[T1, F0], [X1, F0], [X1, PB], [T1, PB]], B1 + 0.001, 0.65, 0.5, light, false);
    for (let i = 0; i < 4; i++) R.box(n, 46.2, 47.1, y, y + 1, -16.4 - i * 1.25, -15.4 - i * 1.25, C('#d5d8d6'), 'fblrt', 0);
    const uv = kit.art(240, 220, (c, w, h) => { c.fillStyle = '#22343c'; c.fillRect(0, 0, w, h); const s = w / 6; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = i * s, q = j * s, m = s / 2; c.fillStyle = ['#2f8f8b', '#d9b25a', '#e8e2d2'][(i + 2 * j) % 3]; c.beginPath(); if ((i + j) % 2) { c.moveTo(x + 4, q + 4); c.lineTo(x + s - 4, q + 4); c.lineTo(x + m, q + s - 4); } else { c.moveTo(x + 4, q + s - 4); c.lineTo(x + s - 4, q + s - 4); c.lineTo(x + m, q + 4); } c.fill(); } });
    const [a, b, c, d] = rect(46.3, 50.7, 1.5, 3.7), h = 13; for (const [e, x] of [[a, 1], [b, 0.5]]) panel(S, e.G, 0, e.w, y + 0.6, h, 0, [uv[0], uv[1], uv[0] + (uv[2] - uv[0]) * x, uv[3]]); for (const e of [c, d]) face(P, e.G, 0, e.w, y, h, greyD); for (const e of [a, b]) face(P, e.G, 0, e.w, y, y + 0.6, greyD);
    flat(P, 46.2, 50.8, 1.4, 3.8, h + 0.12, light, 1.1); for (const e of rect(46.2, 50.8, 1.4, 3.8)) face(P, e.G, 0, e.w, h, h + 0.12, light);
  }

  // ---- 碰撞：整塊外牆都擋（一樓的綠篷和雨棚在頭頂上）
  const wallP = [[X0, F0], [X1, F0], [X1, PB], [RU, PB], [RU, RB], [X0, RB]]; wallP.forEach((p, i) => { const q = wallP[(i + 1) % 6]; site.seg(p[0], -p[1], q[0], -q[1], undefined, undefined, R); });
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
}
