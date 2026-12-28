// Jalan Padungan／Lorong 20 路口的中興酒店 Chung Hing Hotel，和它東邊三間店（地圖上沒有名字，#14181）。由西（路口）往東：
//   中興酒店：三層灰褐色水泥樓，正面兩排往外凸的格子框（磚紅的邊、裡面窄窗），白底招牌、一支直招；一樓是磚紅方柱的騎樓、白磁磚牆；
//     Lorong 20 那面從前面到後面滿是冷氣、水管、百葉氣窗，一樓一整條磚紅色；屋頂上加蓋一層鋅板。
//   二層白色老店屋（磚紅窗框、黑色條紋雨篷）→ 維保貿易公司，三層白色水泥格子（側牆是橄欖黃）→ Borneo Rednecks，兩層深褐木板、藍綠雨篷。
// 參考（只當參考）：/home/claude/refs/abell/ab_14181_nw_2024.jpg（驗收）、ab_road_padungan_n_e.jpg 右邊（2026）、ab_road_padungan_e.jpg 右邊（2026）、衛星圖（寬度、屋頂）。
// 推測的：南面、東面、四間的後半段。第二間的新招牌只看得到開頭幾個字母，牌子留空白。旅館的標誌圖形不畫。
import { C, paint, shade, wall, panel, cyl, disc, fan, rod, shutters, Frame } from '../lmkit.js';
import { tools } from './atmosferah.js';

export default function build(site, kit) {
  const t = tools(site, 47), { W, O, Q, GL, L, S, A, FT, nq, nw, na, rnd, ed, cross, flat, drips, win, acu, shutter, gate, awning, board, plant, bush } = t;
  const V = [[593.6, -392.5], [591.3, -419.7], [618.6, -423.3], [622.9, -395.4]], n0 = ed(V[3], V[0]), w0 = ed(V[0], V[1]), s0 = ed(V[1], V[2]), e0 = ed(V[2], V[3]);
  const ZN = -0.9, NW = cross(n0, ZN, w0, -0.45), N = ed(n0.at(0, ZN), NW), G = N.G, X1 = N.w, XH = X1 - 8.6, XS = XH - 7.4, XW = XS - 6.5;      // N：朝浮羅岸，x 由東往西。XH 旅館東緣、XS 第二間東緣、XW 維保東緣
  const We = ed(NW, cross(w0, -0.45, s0, -0.2)), WG = We.G, WL = We.w, So = ed(We.b, cross(s0, -0.2, e0, -0.1)), Ea = ed(So.b, N.a);
  const FL = 0.14, HC = 3.25, zi = -4.2, TOP = 11.4, RT = 10.5, ZT = 12.7;                                                                          // 騎樓天花板、店面、女兒牆頂、側牆頂、鋅板頂
  const wal = paint('#b0a7a4', 1.34), walD = paint('#9a9492', 1.2), brick = paint('#8f554a', 1.08), edge = C('#6a4238'), tileW = paint('#dde1e6', 1.45), white = paint('#eceded', 1.52), old = paint('#d9d8d2', 1.4), olive = paint('#a3954a', 1.25), brown = C('#4a332a'), rear = paint('#c9c1b6', 1.25), ledge = paint('#c4c0b8', 1.25);
  const pane = C('#39434a'), paneB = C('#6d8590'), dark = C('#1d1f21'), zinc = C('#c3cacc'), pipe = C('#b8ac98'), alu = C('#d5d8d8');

  // ================================================================ 旅館正面
  wall(W, G, XH, X1, HC, 4.4, [], wal); G.box(W, XH, XH + 0.05, 3.1, 8.6, -0.6, 0, wal, 'l', 3, 0.95);
  const crate = (a, b, y0, y1, n, back, front, o = {}) => { // 往外凸的格子框：深 d，裡面後牆、每格一扇窄窗，外緣一圈細邊
    const d = o.d ?? 0.62, g = (b - a) / n, e = 0.09; panel(W, G, a, b, y0, y1, 0.01, null, back, 0.8);
    for (let i = 0; i < n; i++) { const x = a + g * i + g * (o.at ?? 0.32) - (o.wd ?? 0.62) / 2, w = o.wd ?? 0.62; win(G, x, x + w, y0 + (o.lo ?? 0.12), y1 - 0.18, 0.03, pane, o.np ?? 1, o.tr ?? 0.76, alu, 0.05); }
    G.box(W, a - 0.06, b + 0.06, y1, y1 + 0.1, 0, d, back, 'flrtd'); G.box(W, a - 0.06, b + 0.06, y0 - 0.1, y0, 0, d, back, 'flrtd');
    for (let i = 0; i <= n; i++) { const x = a + g * i; G.box(W, x - 0.05, x + 0.05, y0, y1, 0, d - 0.02, back, 'lr'); if (front) G.box(Q, x - 0.07, x + 0.07, y0 - e, y1 + e, d - 0.03, d + 0.02, front, 'flr', 0, 0.9 + 0.2 * rnd()); else G.box(W, x - 0.07, x + 0.07, y0, y1, d - 0.03, d + 0.0, back, 'f'); }
    if (front) for (const y of [y0 - 0.12, y1 + 0.02]) G.box(Q, a - 0.08, b + 0.08, y, y + 0.1, d - 0.02, d + 0.025, front, 'ftd', 0);
  };
  { const a = XH + 0.15, b = X1 - 0.75; wall(W, G, XH, X1, 4.4, TOP, [], wal); crate(a, b, 4.6, 6.6, 5, walD, edge); crate(a, b, 7.75, 9.85, 5, walD, edge); drips(G, a, b, 6.72, 7.6, 0.013, wal, 0.6, 0.9); drips(G, XH, X1, 10.4, TOP, 0.013, wal, 0.62, 0.9);
    G.box(O, XH - 0.05, X1 + 0.1, TOP, TOP + 0.12, -0.3, 0.16, C('#6a5a52'), 'fblrtd', 3, 0.9); }
  // 招牌：上面紅字、下面藍字；直招的四個字從同一張圖切出來
  const uvH = t.art(kit, 420, 78, '#eceef0', [['中', 0.31, 0.33, 0.52, '#b3262b', 0.12, 'cjk', 1], ['興', 0.45, 0.33, 0.52, '#b3262b', 0.12, 'cjk', 1], ['酒', 0.59, 0.33, 0.52, '#b3262b', 0.12, 'cjk', 1], ['店', 0.73, 0.33, 0.52, '#b3262b', 0.12, 'cjk', 1], ['CHUNG HING HOTEL', 0.52, 0.81, 0.34, '#23408e', 0.72]]), U = (a, b, c, d) => [uvH[0] + (uvH[2] - uvH[0]) * a, uvH[1] + (uvH[3] - uvH[1]) * c, uvH[0] + (uvH[2] - uvH[0]) * b, uvH[1] + (uvH[3] - uvH[1]) * d], blank = U(0.01, 0.1, 0.1, 0.9);
  board(G, XH + 0.05, X1 - 0.45, 3.32, 4.3, 0.35, 0.68, uvH, '#c9cbcb');
  { const x = X1 - 1.0, z0 = 0.72, z1 = 0.88, y0 = 5.6, w = 0.95; // 直招：釘在格子框外面、朝馬路；底下一塊橫的
    board(G, x - w, x, y0, 9.0, z0, z1, blank, '#d9dbda'); ['中', '興', '酒', '店'].forEach((_, i) => panel(S, G, x - w + 0.12, x - 0.12, 7.75 - i * 0.68, 8.4 - i * 0.68, z1 + 0.013, U(0.262 + 0.14 * i, 0.358 + 0.14 * i, 0.4, 0.94), C('#cfd2d6')));
    board(G, x - w - 0.35, x + 0.05, 4.95, 5.55, z0, z1 + 0.02, U(0.14, 0.9, 0.0, 0.38), '#d9dbda'); for (const y of [5.9, 8.7]) rod(nq, G.p(x - w / 2, y, 0.5), G.p(x - w / 2, y, z0), 0.03, 0.03, edge, { seg: 3 }); }

  // ================================================================ Lorong 20 那一面
  const Zs = 3.4, op = 3.3, tw = 5.9, rows = [[4.55, 6.15], [7.65, 9.25]];                       // 前段（女兒牆較高）、騎樓開口、白磁磚到哪裡
  const wins = [[8.4, 10.1], [11.3, 13], [16.2, 17.4], [18.4, 19.6], [22.0, 23.2], [24.4, 25.4]], vents = [[4.7, 5.3], [5.9, 6.5], [14.2, 14.7], [15.1, 15.6], [20.4, 20.9]];
  for (const [i, [y0, y1]] of rows.entries()) { const hs = wins.map(([a, b]) => ({ x0: a, x1: b, y0: y0 + (b - a < 1.5 ? 0.25 : 0), y1 })), a = i ? 7.1 : HC, b = i ? RT : 7.1; wall(W, WG, 0, WL, a, b, hs, wal, { depth: 0.16, k: 0.97 }); for (const h of hs) win(WG, h.x0, h.x1, h.y0, h.y1, -0.15, rnd() < 0.4 ? paneB : pane, h.x1 - h.x0 > 1.5 ? 4 : 2, 0, alu); for (const [p, q] of vents) shutters(L, WG, p, q, y0 + 0.75, y1 + 0.05, 0.014, C('#5a5b58'), 1); drips(WG, 0.2, WL - 0.2, y0 - 0.9, y0 - 0.1, 0.013, wal, 0.72, 1.6); }
  wall(W, WG, 0, Zs, RT, TOP, [], wal, { k: 0.97 }); WG.box(O, -0.05, Zs, TOP, TOP + 0.12, -0.3, 0.12, C('#6a5a52'), 'fbrtd', 3, 0.9); WG.box(W, 0, Zs, RT - 0.4, TOP, -0.24, -0.22, wal, 'b'); G.box(W, XH, X1, RT - 0.4, TOP, -0.24, -0.22, wal, 'b');
  { // 加蓋的鋅板：一片一片直的，前端斜斜的一塊
    const n = 40, g = (WL - Zs) / n; panel(Q, WG, Zs, WL, RT, ZT, 0.0, null, zinc, 0.7); for (let i = 0; i < n; i++) { const a = Zs + g * i; WG.box(Q, a, a + g, RT + 0.02, ZT, -0.06, i % 2 ? 0.05 : 0.02, zinc, 'f', 0, 0.86 + 0.2 * rnd()); } WG.box(Q, Zs - 0.05, WL, RT - 0.05, RT + 0.06, 0, 0.09, C('#7d8486'), 'fd', 0); WG.box(Q, Zs, WL, ZT, ZT + 0.06, -0.3, 0.08, C('#aeb6b8'), 'ftd', 0); for (const x of [6.6, 11.5, 17, 22.4]) { win(WG, x, x + 1.0, RT + 0.75, RT + 1.75, 0.06, pane, 2, 0, alu); }
    for (const x of [9.6, 14.6, 20]) WG.box(nq, x, x + 0.35, RT + 1.0, RT + 1.35, 0.05, 0.07, dark, 'f', 0); }
  // 一樓：騎樓開口、白磁磚、磚紅色牆、一排高高的氣窗
  { wall(W, WG, op, tw, 0, HC, [{ x0: op + 0.25, x1: op + 1.15, y0: FL, y1: 2.55 }], tileW, { m: 300, depth: 0.2 }); panel(Q, WG, op + 0.25, op + 1.15, FL, 2.55, -0.19, null, dark); board(WG, tw - 1.25, tw - 0.1, 1.75, 2.45, 0.01, 0.06, null, '#22262a'); for (const [y, a, b] of [[2.15, 0.25, 0.9], [1.95, 0.15, 1.0]]) WG.box(nq, tw - 1.25 + a, tw - 1.25 + b, y, y + 0.09, 0.06, 0.066, C('#c9cdd0'), 'f', 0);
    const hs = [11.2, 13, 14.9, 16.2, 18.0, 19.6, 21.6, 23.2, 24.8].map((x, i) => ({ x0: x, x1: x + (i % 3 === 1 ? 0.7 : 1.35), y0: 2.2, y1: 2.65 })); wall(W, WG, tw, WL, -1, 2.95, hs, brick, { depth: 0.12, m: 60 }); for (const h of hs) win(WG, h.x0, h.x1, h.y0, h.y1, -0.11, C('#7d8a8c'), 3, 0, alu, 0.05); wall(W, WG, tw, WL, 2.95, HC, [], wal, { k: 0.95 }); WG.box(W, op, tw, -1, 0, -0.1, 0, ledge, 'f');
    WG.box(Q, 7.9, 9.6, 1.35, 2.35, 0, 0.05, C('#c8392a'), 'flrtd', 0); WG.box(nq, 8.0, 9.5, 1.45, 2.25, 0.05, 0.056, C('#e8b04a'), 'f', 0); WG.box(nq, 8.2, 9.3, 1.95, 2.12, 0.056, 0.062, C('#a82a22'), 'f', 0); fan(A, [WG.p(10.1, 2.45, 0.42), WG.p(11.1, 2.45, 0.42), WG.p(11.1, 2.95, 0.02), WG.p(10.1, 2.95, 0.02)], C('#aab0b2')); }
  // 水管：一條一條橫的、幾支直的；冷氣
  for (const [y, a, b, r] of [[3.35, 4.4, WL - 0.2, 0.06], [3.55, 4.2, WL - 0.2, 0.045], [3.8, 4.0, WL - 1, 0.05], [6.75, 4.2, WL - 0.3, 0.045], [6.95, 4.0, WL - 0.3, 0.055], [7.3, 4.4, 20, 0.035]]) rod(r > 0.04 ? Q : nq, WG.p(a, y, 0.1 + r), WG.p(b, y - 0.12, 0.1 + r), r, r, pipe, { seg: 4, k: 0.8 + 0.3 * rnd() });
  for (const [x, a, b, r] of [[1.3, 0, 9.7, 0.075], [3.85, 3.4, 11.3, 0.06], [4.15, 3.3, 10.6, 0.05], [7.5, 0, 3.4, 0.05], [WL - 0.4, 0, 10.6, 0.07]]) rod(Q, WG.p(x, a, 0.12), WG.p(x, b, 0.12), r, r, shade(pipe, 0.95), { seg: 5 });
  for (const [i, [x, dy]] of [[4.75, -0.35], [5.9, -0.45], [4.65, 0.4], [6.05, 0.35], [14.1, -0.4], [15.15, -0.45], [14.1, 0.35], [20.2, -0.4], [21.0, 0.3], [23.4, -0.45], [16.9, -0.4], [24.9, 0.3], [9.9, -0.5]].entries()) for (const f of [0, 1]) if (!(f && i > 9)) acu(WG, x, rows[f][0] + dy + (f ? 0.1 : 0), 0, i < 4 ? Q : nq);

  // ================================================================ 旅館騎樓
  { const nb = N.at(XH, zi); G.box(W, X1 - 0.2, X1 - 0.01, 0, HC, zi, -op, tileW, 'fl', 300, 0.85); flat(W, [N.at(X1, zi), nb, N.at(XH, 0.5), N.at(X1, 0.5)], FL, paint('#8f98a6', 1.15)); G.box(W, XH, X1, -1, FL, 0.4, 0.5, ledge, 'f'); WG.box(W, -0.5, op, -1, FL, -0.1, 0, ledge, 'f'); fan(W, [G.p(XH, HC, zi), G.p(X1, HC, zi), G.p(X1, HC, 0.1), G.p(XH, HC, 0.1)], white, 0.68);
    G.box(W, XH, X1, HC - 0.02, 3.45, -0.3, 0.05, wal, 'fd'); G.box(W, X1 - 0.42, X1 + 0.02, 0, HC, -0.4, 0.06, brick, 'fblr', 60); G.box(W, XH - 0.2, XH + 0.2, 0, HC, -0.4, 0.06, brick, 'fblr', 60); G.box(nq, X1 - 0.75, X1 - 0.42, 1.2, 1.95, -0.25, 0.05, C('#7a3a2c'), 'fblrtd', 0); site.solid(X1 - 0.42, X1, -0.4, 0.06, undefined, undefined, G); site.solid(XH - 0.2, XH + 0.2, -0.4, 0.06, undefined, undefined, G);
    // 後牆：汽車零件行的暗門面、白磁磚；側邊開口
    wall(W, G, XH, X1, 0, HC, [{ x0: XH + 0.3, x1: XH + 3.6, y0: FL, y1: 2.6 }, { x0: XH + 3.8, x1: XH + 5.1, y0: FL, y1: 2.6 }], tileW, { z: zi, depth: 0.25, m: 300, k: 0.9 }); panel(Q, G, XH + 0.3, XH + 3.6, FL, 2.6, zi - 0.24, null, C('#33302d')); for (let k = 0; k < 7; k++) G.box(nq, XH + 0.45 + k * 0.44, XH + 0.8 + k * 0.44, 0.5 + (k % 2) * 0.6, 0.95 + (k % 3) * 0.5, zi - 0.23, zi - 0.1, C(['#a83a2e', '#c9a23a', '#5a6d7a', '#d9d4c8'][k % 4]), 'f', 0); gate(G, XH + 3.8, XH + 5.1, FL, 2.6, zi - 0.2); G.box(nq, XH + 0.4, XH + 3.5, 2.68, 3.1, zi, zi + 0.05, C('#5a2f28'), 'flrd', 0);
    for (const e of [ed(N.at(XH, 0), nb), ed(N.at(XH - 0.06, zi), N.at(XH - 0.06, 0))]) wall(W, e.G, 0, e.w, 0, HC, [], tileW, { m: 300, k: 0.8 }); site.seg(XH, 0, XH, zi, undefined, undefined, G);
    for (const [x, z] of [[X1 - 1.0, 0.18], [XH + 0.7, 0.18]]) { bush(G, x, z, 2.1, C('#8a4a34')); site.post(x, z, 0.3, G); }
    site.floor(XH, X1, zi, 0.5, G); }

  // ================================================================ 第二間：兩層白色老店屋
  const arcade = (a, b, c, hc = 3.2, ft = '#b9a89a') => { FT.quad(G.p(a, FL, 0.6), G.p(b, FL, 0.6), G.p(b, FL, zi), G.p(a, FL, zi), [a / 2.4, 0, b / 2.4, 2], C(ft)); G.box(W, a, b, -1, FL, 0.5, 0.6, ledge, 'f'); fan(W, [G.p(a, hc, zi), G.p(b, hc, zi), G.p(b, hc, 0), G.p(a, hc, 0)], c, 0.66); site.floor(a, b, zi, 0.6, G); };
  { const a = XS, b = XH, y1 = 8.1, zw = -0.1; arcade(a, b, old); wall(W, G, a, b, 3.2, y1, [{ x0: a + 0.6, x1: b - 0.6, y0: 4.75, y1: 6.5 }], old, { z: zw, depth: 0.45 });
    win(G, a + 1.05, a + 3.35, 4.75, 6.5, zw - 0.44, C('#2f3a42'), 2, 0, alu); win(G, b - 3.35, b - 1.05, 4.75, 6.5, zw - 0.44, C('#2f3a42'), 2, 0, alu); for (const [p, q] of [[a + 0.6, a + 1.05], [a + 3.35, b - 3.35], [b - 1.05, b - 0.6]]) panel(W, G, p, q, 4.75, 6.5, zw - 0.43, null, paint('#a8503f', 1.1)); // 紅磚
    for (const [p, q, r, u] of [[a + 0.45, b - 0.45, 4.6, 4.75], [a + 0.45, b - 0.45, 6.5, 6.62], [a + 0.45, a + 0.6, 4.6, 6.62], [b - 0.6, b - 0.45, 4.6, 6.62]]) G.box(Q, p, q, r, u, zw, zw + 0.1, C('#96493c'), 'flrtd', 0);
    awning(G, a + 0.1, b - 0.1, 7.0, 6.5, zw + 0.02, 0.85, C('#3a3a3a'), 0.24); board(G, a + 0.5, b - 0.5, 3.6, 4.5, zw, zw + 0.1, null, '#e9e8e3'); G.box(W, a, b, 3.35, 3.5, zw, zw + 0.12, old, 'ftd'); G.box(W, a, b, 2.95, 3.2, -0.4, zw, old, 'fbd');
    drips(G, a, b, 7.1, y1 - 0.05, zw + 0.013, old, 0.5, 0.8); G.box(Q, a, b, y1, y1 + 0.35, zw - 0.3, zw + 0.14, C('#8e3f33'), 'fblrtd', 0);
    const h = { x0: a + 0.3, x1: b - 0.3, y0: FL, y1: 2.9 }; wall(W, G, a, b, 0, 3.2, [h], old, { z: zi, depth: 0.2, k: 0.85 }); panel(Q, G, h.x0, h.x1, FL, 2.9, zi - 0.19, null, C('#3a3632')); for (let k = 0; k < 6; k++) G.box(nq, h.x0 + 0.4 + k * 0.95, h.x0 + 1.15 + k * 0.95, FL, 1.0 + (k * 7 % 4) * 0.35, zi - 0.18, zi - 0.02, C(['#5f8fa8', '#c8a04a', '#a5543a'][k % 3]), 'ft', 0); board(G, a + 0.8, b - 0.8, 2.35, 2.85, zi + 0.02, zi + 0.12, null, '#1f2450'); }
  // ================================================================ 維保貿易公司：三層白色水泥格子
  { const a = XW, b = XS, y1 = 10.2; arcade(a, b, white); wall(W, G, a, b, 3.2, y1, [], white, { z: -0.62 }); G.box(W, a, b, 3.2, 4.4, -0.62, 0, white, 'ftd'); G.box(W, a, b, 6.65, 7.3, -0.62, 0, white, 'ftd'); G.box(W, a, b, 9.45, y1, -0.62, 0, white, 'ftd'); const g = (b - a - 0.3) / 3; for (let i = 0; i <= 3; i++) G.box(W, a + g * i, a + g * i + 0.3, 4.4, 9.45, -0.62, 0, white, i === 3 ? 'fl' : 'flr');
    for (const [y0, yb] of [[4.75, 6.4], [7.65, 9.25]]) for (let i = 0; i < 3; i++) { const x = a + 0.3 + g * i + (g - 0.3) / 2; win(G, x - 0.62, x + 0.62, y0, yb, -0.6, C('#59666a'), 3, 0.7, C('#6d7275'), 0.05); G.box(nw, x - 0.75, x + 0.75, y0 - 0.22, y0 - 0.1, -0.62, -0.35, white, 'ftd'); for (const f of [0.3, 0.6]) G.box(nq, x - 0.62, x + 0.62, y0 + (yb - y0) * f, y0 + (yb - y0) * f + 0.03, -0.55, -0.53, C('#4a4f52'), 'f', 0); }
    drips(G, a, b, 9.5, y1, 0.013, white, 0.7, 1.0); G.box(W, a - 0.02, b + 0.02, y1, y1 + 0.1, -0.8, 0.06, white, 'fblrtd'); G.box(W, a, a + 0.05, 2.95, 3.25, zi, 0, white, 'r'); board(G, a + 0.15, b - 0.15, 3.3, 4.32, 0.02, 0.24, t.art(kit, 400, 72, '#24308f', [['維保貿易公司', 0.5, 0.34, 0.52, '#e8dc6a', 0.62, 'cjk', 1], ['W.B. TRADING COMPANY', 0.5, 0.8, 0.36, '#e8dc6a', 0.84]]), '#b9bec4');
    for (const [e, x, c] of [[1, b, olive], [0, a, rear]]) { const f = e ? ed(N.at(x, 0), N.at(x, -22)) : ed(N.at(x, -22), N.at(x, 0)); wall(W, f.G, 0, f.w, e ? 7 : 6, y1, [], c, { k: 0.95 }); drips(f.G, 0.1, 21.9, 9.2, y1, 0.013, c, 0.5, 1.6); } // 兩側露出來的高牆
    G.box(W, a, b, 2.95, 3.2, -0.4, 0, white, 'fbd'); const h = { x0: a + 0.3, x1: b - 0.3, y0: FL, y1: 2.9 }; wall(W, G, a, b, 0, 3.2, [h], white, { z: zi, depth: 0.2, k: 0.85 }); panel(Q, G, h.x0, h.x1, FL, 2.9, zi - 0.19, null, C('#2b2927')); shutter(G, h.x0, h.x0 + 2.6, 1.7, 2.9, zi - 0.15, C('#7c8182'), 5); for (let k = 0; k < 5; k++) G.box(nq, h.x0 + 0.2 + k * 1.15, h.x0 + 1.0 + k * 1.15, FL, 0.7 + (k * 5 % 3) * 0.4, zi - 0.17, zi + 0.1, C(['#8a5a34', '#a8322a', '#6d7a80'][k % 3]), 'flrt', 0); }
  // ================================================================ Borneo Rednecks：兩層深褐木板
  { const a = 0.05, b = XW, y1 = 7.0; arcade(a, b, C('#6a5548'), 3.0, '#8a6a58'); wall(Q, G, a, b, 3.0, y1, [{ x0: a + 0.5, x1: a + 1.5, y0: 5.05, y1: 6.4 }, { x0: a + 2.0, x1: a + 3.0, y0: 5.05, y1: 6.4 }], brown, { depth: 0.15, m: 0 }); for (const x of [a + 0.5, a + 2.0]) win(G, x, x + 1, 5.05, 6.4, -0.14, C('#2a2f30'), 2, 0, C('#5a2f26')); for (let k = 0; k < 14; k++) { const x = a + (b - a) * k / 14; G.box(nq, x, x + 0.04, 5.0, y1, 0, 0.02, shade(brown, 0.6), 'f', 0); }
    board(G, a + 3.3, b - 0.4, 5.0, 6.7, 0.02, 0.1, null, '#5a3a5a'); disc(nq, G, b - 1.9, 5.85, 0.6, 0.115, C('#d88a4a'), { seg: 9 }); disc(nq, G, b - 1.75, 5.95, 0.4, 0.13, C('#e8c08a'), { seg: 8 }); // 自己配的色塊
    board(G, a + 0.2, b - 0.2, 3.9, 4.9, 0.02, 0.18, t.art(kit, 380, 60, '#2e211c', [['BORNEO REDNECKS', 0.46, 0.54, 0.7, '#e08a34', 0.84]]), '#2e211c'); awning(G, a + 0.05, b - 0.05, 3.85, 3.0, 0.02, 0.88, C('#2f8a80'), 0.4);
    { const r = y1 + 1.5, zr = -7; for (let i = 0; i < 8; i++) { const p = a + (b - a) * i / 8, q = a + (b - a) * (i + 1) / 8, m = 0.9 + 0.2 * rnd(); fan(A, [G.p(p, y1 - 0.1, 0.45), G.p(q, y1 - 0.1, 0.45), G.p(q, r, zr), G.p(p, r, zr)], C('#6a6058'), m); fan(A, [G.p(q, y1 - 0.4, -14.5), G.p(p, y1 - 0.4, -14.5), G.p(p, r, zr), G.p(q, r, zr)], C('#6a6058'), m * 0.9); } }
    const h = { x0: a + 0.3, x1: b - 0.3, y0: FL, y1: 2.8 }; wall(Q, G, a, b, 0, 3.0, [h], brown, { z: zi, depth: 0.2, m: 0, k: 0.8 }); panel(Q, G, h.x0, h.x1, FL, 2.8, zi - 0.19, null, C('#2a2320')); G.box(Q, h.x0 + 0.5, h.x0 + 4, FL, 1.2, zi - 0.1, zi + 0.35, C('#6a4630'), 'flrt', 0); for (let k = 0; k < 4; k++) cyl(nq, G, h.x0 + 0.9 + k * 0.85, zi + 0.75, 0.17, 0.12, FL, 0.8, C('#8a3a2a'), { seg: 5, m: 0, top: true }); for (const x of [1.2, 4.9]) { plant(G, x, 0.25, 1.4, C('#5a5048'), C('#4a7a3a')); } }
  for (const x of [0.22, XW, XS]) { const c = x === XS ? white : x === XW ? white : brown; G.box(x === 0.22 ? Q : W, x - 0.2, x + 0.2, 0, x === XW ? 3.0 : 3.05, -0.4, x === XW ? -0.012 : 0.0, c, 'fblr', x === 0.22 ? 0 : 3); site.solid(x - 0.2, x + 0.2, -0.4, 0, undefined, undefined, G); }

  // ================================================================ 後面（南邊）、東邊
  { const g = So.G, w = So.w, f = w / X1, cut = [[0, w - XH * f, wal, RT, 2], [w - XH * f, w - XS * f, old, 7.4, 2], [w - XS * f, w - XW * f, rear, 9.2, 2], [w - XW * f, w, old, 6.4, 2]];
    cut.forEach(([a, b, c, top], i) => { const b2 = b - a, lo = [{ x0: a + 0.6, x1: a + 1.6, y0: 0, y1: 2.3 }, { x0: a + b2 * 0.45, x1: a + b2 * 0.45 + 1.6, y0: 1.5, y1: 2.6 }]; wall(W, g, a, b, -1, 3.4, lo, c, { depth: 0.16, k: 0.92 }); gate(g, lo[0].x0, lo[0].x1, 0, 2.3, -0.14); win(g, lo[1].x0, lo[1].x1, 1.5, 2.6, -0.15, pane);
      for (const [y0, y1, p, q] of [[3.4, 6.4, 4.4, 5.6], [6.4, top, 7.3, 8.5]]) { if (y1 - y0 < 0.1) continue; const hs = q < top - 0.3 ? [0.28, 0.72].map((k) => ({ x0: a + b2 * k - 0.65, x1: a + b2 * k + 0.65, y0: p, y1: q })) : []; wall(W, g, a, b, y0, y1, hs, c, { depth: 0.16, k: 0.94 }); for (const h of hs) win(g, h.x0, h.x1, p, q, -0.15, i % 2 ? paneB : pane); }
      drips(g, a + 0.05, b - 0.05, top - 0.8, top, 0.013, c, 0.4, 1.2); g.box(O, a, b, top, top + 0.07, -0.24, 0.05, ledge, 'fblrt', 3, 0.75); acu(g, a + 2.2, 3.6, 0); rod(nq, g.p(b - 0.15, 0, 0.09), g.p(b - 0.15, top, 0.09), 0.055, 0.055, C('#a7a59d'), { seg: 4 }); });
    g.box(Q, 0, cut[0][1], RT + 0.07, ZT, -0.3, -0.02, zinc, 'f', 0, 0.95);
    const hs = [6, 14, 21].map((x) => ({ x0: x, x1: x + 1.4, y0: 3.9, y1: 5.1 })); wall(W, Ea.G, 0, Ea.w, -1, 6.6, hs, old, { depth: 0.16, k: 0.92 }); for (const h of hs) win(Ea.G, h.x0, h.x1, h.y0, h.y1, -0.15, pane); drips(Ea.G, 0.1, Ea.w - 0.1, 5.8, 6.6, 0.013, old, 0.45, 1.6); }
  // ================================================================ 屋頂
  { const b = (x) => -(24 + 0.05 * (X1 - x)), sl = (x0, x1, y0, y1, c, zf = -0.3) => { const n = 5, m = (x0 + x1) / 2; for (const [p, q, r, s, k] of [[x0, m, y0, y1, 0.88], [m, x1, y1, y0, 1]]) for (let i = 0; i < n; i++) { const z0 = b(x0) + (zf - b(x0)) * i / n, z1 = b(x0) + (zf - b(x0)) * (i + 1) / n; fan(A, [G.p(p, r, z1), G.p(q, s, z1), G.p(q, s, z0), G.p(p, r, z0)], c, k * (0.92 + 0.14 * rnd())); } fan(A, [G.p(x0, y0, zf), G.p(x1, y0, zf), G.p(m, y1, zf)], c, 0.8); fan(A, [G.p(x1, y0, b(x0)), G.p(x0, y0, b(x0)), G.p(m, y1, b(x0))], c, 0.7); };
    flat(Q, [So.a, So.at(So.w * (1 - XH / X1), 0), N.at(XH, 0), N.at(X1, 0)], RT - 0.4, C('#a39a80')); { const zt = -Zs - 0.02, q = [We.at(WL, -0.02), So.at(So.w * (1 - XH / X1), 0), N.at(XH, zt), N.at(X1 - 0.02, zt)]; flat(Q, q, ZT - 0.05, C('#a9a58c')); const e = ed(q[2], q[3]); e.G.box(Q, 0, e.w, RT - 0.4, ZT, -0.1, 0, C('#5a5f60'), 'f', 0); const f = ed(q[1], q[2]); f.G.box(Q, 0, f.w, 7, ZT, -0.1, 0, wal, 'f', 0, 0.9); }   // 旅館：前段平頂、後段加蓋
    { const f = ed(N.at(XH, -Zs), N.at(XH, 0)); wall(W, f.G, 0, f.w, 7, TOP, [], wal, { k: 0.9 }); }
    sl(XS, XH, 7.9, 8.8, C('#8a4438'), -0.45); flat(Q, [So.at(So.w * (1 - XS / X1), 0), So.at(So.w * (1 - XW / X1), 0), N.at(XW, 0), N.at(XS, 0)], 9.6, C('#8f8a84')); sl(XW + 0.3, XS - 0.3, 9.6, 10.4, C('#7d4038'), -9); flat(Q, [So.at(So.w * (1 - XW / X1), 0), So.b, N.at(0.05, -14), N.at(XW, -14)], 6.3, C('#8d9494'));
    cyl(Q, G, XW + 3.2, -4.5, 0.6, 0.6, 9.6, 11, C('#c9ccc6'), { seg: 9, m: 0, top: true }); }

  // ================================================================ 碰撞
  { const I = new Frame(0, 0, 1, 0, 0, 1), c = [We.at(op, 0), N.at(X1 - 0.3, zi), N.at(0.05, zi), Ea.at(0, 0), So.a]; c.forEach((p, i) => { const q = c[(i + 1) % c.length]; site.seg(p[0], -p[1], q[0], -q[1], undefined, undefined, I); }); }
}
