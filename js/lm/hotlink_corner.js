// 浮羅岸路北側、Boonia Frame Gallery（#97918 的最後一間）東邊那一棟窄窄的老店屋（#3027），再過去就是小巷和 Meritin Hotel。
// 兩層：樓下是電話店 Hotlink（紅色招牌、騎樓整個打開、巷口一支黃柱子），樓上是刺青店（TATTOO 木招牌掛在屋簷下、棕色木百葉、巷口角柱上一支直招）。
// 前段是平行馬路的瓦屋頂，後段矮一截、生鏽的浪板。東面沿著小巷：發黑的白灰牆、幾扇小窗、冷氣、水管。
// 參考（只當參考、不當貼圖）：/home/claude/refs/v33/user_padungan.png（使用者自己截的）、pad_lane.jpg、pad_front.jpg（2026-02）。
// 店名只寫字，商標和電信公司的廣告都不照抄（布條上的字是自己寫的）。推測的：巷子那一面後半段、背面、店裡。
import { C, paint, shade, wall, shutters, panel, cyl, fan, rod, PARTS, partUV, Frame } from '../lmkit.js';
import { rowKit } from './busasia_row.js';
import { leafy, soot } from './kapit_row.js';

export default function build(site0, kit) {
  // 座標跟隔壁那一排（#97918）同一個方向：原點在兩棟的交界、正面牆上（那一排自己的座標 (20, 13.5)），x 往東、z 往馬路。這樣騎樓地板、柱子、招牌線才會接得剛剛好
  const site = Object.assign(Object.create(Object.getPrototypeOf(site0)), site0, { F: new Frame(597.970, 367.441, 0.991472, 0.130322, -0.130322, 0.991472) });
  const F = site.F, T = rowKit(site, kit), { P, Q, GL, PT, S, A, FL, nQ, bx, edge, win, ac, rnd } = T;
  const FLO = 0.14, HC = 3.3, ZI = -2.4, X = 5.15, R = [[X, 0], [5.26, -19.1], [4.88, -26.62]], LB = [-0.14, -26.62], ZM = -9.0;   // ZI 店面、R 巷子那一面、ZM 前段到哪裡
  const YE = 7.55, SL = 0.4, ZR = -4.3, yf = (z) => YE - z * SL, YR = yf(ZR), yb = (z) => YR - (ZR - z) * 0.42;                       // 前段屋面高度
  const W = P, old = paint('#eceeee', 1.5), yel = paint('#d9b03c', 1.3), brown = C('#5f4a2e'), brownL = C('#6d5636'), tan = shade(C('#e2d2b8'), 1.35), red = shade(C('#cf1f2c'), 1.1), tile = shade(C('#96493a'), 1.2), tileD = C('#4a413b'), alu = C('#d9dcdb');
  const E1 = edge(R[0], R[1]), E2 = edge(R[1], R[2]), G = E1.G, yLane = (x) => { const z = -x; return z > ZR ? yf(z) : yb(z); };

  // ================================================================ 正面：樓上
  const w0 = { x0: 1.12, x1: 3.92, y0: 4.78, y1: 6.62 };
  wall(W, F, 0, X, 3.95, YE, [w0], old, { depth: 0.2 });
  { // 窗：上面一排直格子的氣窗，下面兩排木百葉（七片）
    const z = -0.12, n = 6, g = (w0.x1 - w0.x0) / n, y1 = 5.36, y2 = 6.04; panel(Q, F, w0.x0, w0.x1, w0.y0, w0.y1, z - 0.04, null, C('#1a1512'));
    panel(GL, F, w0.x0, w0.x1, y2, w0.y1, z - 0.02, null, C('#2c3336'));
    for (let i = 0; i < n; i++) { const p = w0.x0 + g * i + 0.05, q = w0.x0 + g * (i + 1) - 0.05, a = w0.y0 + 0.07, u = shade(tan, 0.88 + 0.2 * rnd()); bx(Q, F, p, q, a, y1, z, z + 0.03, u, 'f'); for (const k of [0.33, 0.67]) bx(nQ, F, p + (q - p) * k - 0.006, p + (q - p) * k + 0.006, a, y1, z + 0.03, z + 0.036, u, 'f', 0.6);
      bx(Q, F, p, q, y1 + 0.07, y2, z - 0.02, z - 0.015, C('#3a2c1c'), 'f'); const m = 8, d = (y2 - y1 - 0.09) / m; for (let k = 0; k < m; k++) { const y = y1 + 0.08 + d * k; fan(Q, [F.p(p, y, z + 0.045), F.p(q, y, z + 0.045), F.p(q, y + d * 0.8, z + 0.01), F.p(p, y + d * 0.8, z + 0.01)], u, 0.8 + 0.25 * rnd()); } }
    for (let i = 0; i <= n; i++) { const x = Math.min(w0.x1 - 0.035, Math.max(w0.x0 + 0.035, w0.x0 + g * i)); bx(i % n ? nQ : Q, F, x - 0.035, x + 0.035, w0.y0, w0.y1, z, z + (i % n ? 0.07 : 0.1), brown, 'flr'); if (i < n) { const c = w0.x0 + g * (i + 0.5); bx(nQ, F, c - 0.015, c + 0.015, y2, w0.y1, z, z + 0.05, brown, 'flr'); } }
    for (const [y, t] of [[w0.y0, 0.07], [y1, 0.07], [y2, 0.08], [w0.y1 - 0.07, 0.07]]) bx(Q, F, w0.x0, w0.x1, y, y + t, z, z + 0.09, brown, 'ftd'); bx(nQ, F, w0.x0, w0.x1, 6.3, 6.34, z, z + 0.05, brown, 'ftd');
    for (const [p, q, a, b] of [[w0.x0 - 0.09, w0.x0, w0.y0 - 0.09, w0.y1 + 0.08], [w0.x1, w0.x1 + 0.09, w0.y0 - 0.09, w0.y1 + 0.08], [w0.x0, w0.x1, w0.y0 - 0.09, w0.y0], [w0.x0, w0.x1, w0.y1, w0.y1 + 0.08]]) bx(Q, F, p, q, a, b, 0, 0.06, brownL, 'flrtd');
    bx(T.nP, F, 1.95, 3.0, 4.5, 4.63, 0, 0.09, C('#a9a69c'), 'flrtd'); for (const s of [1.35, 3.6]) rod(nQ, F.p(s, 4.68, 0.03), F.p(s + 0.18, 4.44, 0.05), 0.012, 0.012, C('#8a8c88'), { seg: 3 }); }
  // 發黑的水漬、壁柱、柱頭
  soot(T, F, 0, X, 7.0, YE, 0.013, old, 0.42, 0.98, 0.25, 0.32); soot(T, F, 0.02, 4.6, 3.96, 4.22, 0.013, old, 0.98, 0.6, 0.3, 0.4); soot(T, F, 0, 0.5, 4.3, 7.0, 0.013, old, 0.75, 0.98, 0.4, 0.17); soot(T, F, 3.96, 4.72, 4.24, 5.6, 0.013, old, 1, 0.74, 0.22, 0.19); soot(T, F, 1.0, 4.0, 4.24, 4.66, 0.013, old, 0.84, 1, 0.14, 0.4);
  bx(W, F, 0.04, 0.4, 4.25, 6.62, 0, 0.08, old, 'flr', 0.97); for (const [y, d] of [[6.55, 0.12], [6.66, 0.17], [6.77, 0.12]]) bx(W, F, 0.04 - (d - 0.08) * 0.4, 0.4 + (d - 0.08), y, y + 0.1, 0, d, old, 'flrtd', 0.85);
  { const x0 = X - 0.42; bx(W, F, x0, X, 4.25, 6.75, 0, 0.1, old, 'flr', 0.97); bx(W, G, 0, 0.36, 4.25, 6.75, 0, 0.05, old, 'fr', 0.95);
    for (const [y, h, d] of [[6.58, 0.07, 0.15], [6.75, 0.1, 0.16], [6.85, 0.12, 0.22], [6.97, 0.09, 0.17]]) { bx(W, F, x0 - (d - 0.1), X, y, y + h, 0, d, old, 'fltd', 0.8); bx(W, G, -d, 0.36 + (d - 0.1), y, y + h, 0, d - 0.04, old, 'flrtd', 0.78); }
    for (const [y, h, d] of [[3.92, 0.1, 0.2], [4.02, 0.12, 0.26], [4.14, 0.1, 0.18]]) { bx(W, F, x0 - 0.1, X, y, y + h, 0, d, old, 'fltd', 0.75); bx(W, G, -d, 0.5, y, y + h, 0, d - 0.06, old, 'flrtd', 0.72); }
    leafy(T, F, X - 0.15, 7.06, 0.1, 0.22, 0.3, 9, C('#7c9a52')); leafy(T, F, 0.1, 7.5, 0.12, 0.3, 0.4, 14, C('#7c9a52')); }

  // ---- TATTOO 木招牌：掛在屋簷下、上緣往外斜；巷口角柱上一支直招
  { const x0 = 0.98, x1 = 4.0, a = [6.6, 0.14], b = [7.27, 0.42], t = 0.07, p = (x, k, d) => F.p(x, k ? b[0] - d * 0.35 : a[0] - d * 0.35, (k ? b[1] : a[1]) - d), fr = C('#5a2c1c');
    const uv = T.art(x1 - x0, 0.72, '#bb6c45', (g, W, H, tx) => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#cb7c55'); q.addColorStop(1, '#a85a3a'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(60,20,8,0.28)'; g.lineWidth = 1; for (let y = 6; y < H; y += 9) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 3, W * 0.6, y - 3, W, y + 1); g.stroke(); } g.strokeStyle = '#4a1a10'; g.lineWidth = 3; g.strokeRect(3, 3, W - 6, H - 6); tx('TATTOO', 0.5, 0.45, 0.74, '#4b1310', { f: 'serif', wt: 900 }); tx('STUDIO  ·  UPSTAIRS', 0.5, 0.86, 0.17, '#3a150c', { wt: 600 }); }, 74);
    S.quad(p(x0, 0, 0), p(x1, 0, 0), p(x1, 1, 0), p(x0, 1, 0), uv, { r: 1.4, g: 1.4, b: 1.4 }, [1, 1, 1, 1]); fan(Q, [p(x1, 0, t), p(x0, 0, t), p(x0, 1, t), p(x1, 1, t)], fr, 0.6); fan(Q, [p(x0, 1, 0), p(x1, 1, 0), p(x1, 1, t), p(x0, 1, t)], fr); fan(Q, [p(x0, 0, t), p(x1, 0, t), p(x1, 0, 0), p(x0, 0, 0)], fr, 0.6); fan(Q, [p(x0, 0, t), p(x0, 0, 0), p(x0, 1, 0), p(x0, 1, t)], fr, 0.9); fan(Q, [p(x1, 0, 0), p(x1, 0, t), p(x1, 1, t), p(x1, 1, 0)], fr, 0.9);
    for (const x of [x0 + 0.3, x1 - 0.3]) rod(nQ, F.p(x, 7.0, 0.01), F.p(x, 7.15, 0.34), 0.015, 0.015, C('#3a3532'), { seg: 3 }); }
  { const x = X - 0.24, y0 = 4.82, y1 = 6.12, z0 = 0.36, z1 = 0.76, fr = C('#4a281b'), uv = T.art(0.4, 1.3, '#a4552b', (g, W, H, t) => { g.strokeStyle = '#4a1a10'; g.lineWidth = 3; g.strokeRect(2, 2, W - 4, H - 4); [...'TATTOO'].forEach((c, i) => t(c, 0.5, 0.115 + i * 0.156, 0.155, '#4b1310', { f: 'serif', wt: 900 })); }, 90);
    for (const e of [edge([x - 0.05, z0], [x - 0.05, z1]), edge([x + 0.05, z1], [x + 0.05, z0])]) panel(S, e.G, 0, e.w, y0, y1, 0.012, uv, undefined, 1.15); bx(Q, F, x - 0.05, x + 0.05, y0, y1, z0, z1, fr, 'fblrtd'); for (const y of [y0 + 0.16, y1 - 0.14]) { rod(nQ, F.p(x, y, 0.08), F.p(x, y, z0 + 0.02), 0.016, 0.016, C('#33302e'), { seg: 4 }); } }

  // ================================================================ 屋簷和屋頂
  { const zo = 0.78, xr = X + 0.2, xl = -0.02, z1 = -0.35, dk = C('#3d3029'), P3 = (x, z, d = 0) => [x, (z > ZR ? yf(z) : yb(z)) + d, z];
    T.slope([P3(xl, zo, 0.1), P3(xr, zo, 0.1), P3(xr, z1, 0.1), P3(xl, z1, 0.1)], tileD); T.slope([P3(xl, z1, 0.1), P3(xr, z1, 0.1), P3(xr, ZR, 0.1), P3(xl, ZR, 0.1)], tile); T.slope([P3(xr, ZM - 0.35, 0.1), P3(xl, ZM - 0.35, 0.1), P3(xl, ZR, 0.1), P3(xr, ZR, 0.1)], tile, 0.86);
    bx(Q, F, xl, xr, YR + 0.06, YR + 0.2, ZR - 0.12, ZR + 0.12, shade(tile, 0.8), 'fbrt'); for (let i = 0; i < 34; i++) { const x = xl + 0.03 + i * 0.157; bx(nQ, F, x, x + 0.09, yf(zo) + 0.07, yf(zo) + 0.135, zo - 0.3, zo + 0.045, tileD, 'flrd'); }
    // 簷底的木板、椽子、斜撐
    fan(Q, [P3(xl, z1, -0.02), P3(xr, z1, -0.02), P3(xr, zo, -0.02), P3(xl, zo, -0.02)].map((p) => F.p(...p)), brownL, 0.62); bx(Q, F, xl, xr, yf(zo) - 0.12, yf(zo) + 0.07, zo - 0.04, zo, C('#a9a298'), 'fbd'); bx(nQ, F, 1.9, 1.93, yf(zo) - 0.12, yf(zo) + 0.07, zo, zo + 0.006, dk, 'f'); bx(Q, F, xl, X - 0.1, 7.3, 7.42, 0.36, 0.44, dk, 'fbd');
    for (let i = 0; i < 11; i++) { const x = 0.14 + i * 0.475, h = 0.09; fan(nQ, [F.p(x, yf(0) - 0.03 - h, 0.01), F.p(x, yf(zo) - 0.02 - h * 0.7, zo - 0.06), F.p(x, yf(zo) - 0.02, zo - 0.06), F.p(x, yf(0) - 0.02, 0.01)].reverse(), dk); fan(nQ, [F.p(x + 0.06, yf(0) - 0.03 - h, 0.01), F.p(x + 0.06, yf(zo) - 0.02 - h * 0.7, zo - 0.06), F.p(x + 0.06, yf(zo) - 0.02, zo - 0.06), F.p(x + 0.06, yf(0) - 0.02, 0.01)], dk); fan(nQ, [F.p(x, yf(0) - 0.03 - h, 0.01), F.p(x + 0.06, yf(0) - 0.03 - h, 0.01), F.p(x + 0.06, yf(zo) - 0.02 - h * 0.7, zo - 0.06), F.p(x, yf(zo) - 0.02 - h * 0.7, zo - 0.06)], dk, 0.6); }
    for (const x of [0.22, 0.8, 4.2, 4.95]) { rod(Q, F.p(x, 6.72, 0.03), F.p(x, 7.3, 0.58), 0.032, 0.032, dk, { seg: 4 }); rod(Q, F.p(x, 7.26, 0.02), F.p(x, 7.26, 0.62), 0.03, 0.03, dk, { seg: 4 }); }
    // 巷子那一側的山牆封邊
    for (const [za, zb] of [[zo, ZR], [ZR, ZM - 0.35]]) { const p = [P3(xr, za, -0.1), P3(xr, zb, -0.1), P3(xr, zb, 0.1), P3(xr, za, 0.1)].map((q) => F.p(...q)); fan(Q, p, dk); fan(Q, [P3(xr, za, -0.1), P3(xr, zb, -0.1), P3(xr, zb, 0.1), P3(xr, za, 0.1)].map(([x, y, z]) => F.p(x - 0.05, y, z)).reverse(), dk, 0.6); fan(Q, [P3(X - 0.02, zb, -0.02), P3(xr, zb, -0.02), P3(xr, za, -0.02), P3(X - 0.02, za, -0.02)].map((q) => F.p(...q)), brownL, 0.55); }
    fan(Q, [P3(xl, ZM - 0.35, -0.02), P3(xr, ZM - 0.35, -0.02), P3(xr, ZM, -0.02), P3(xl, ZM, -0.02)].map((q) => F.p(...q)), brownL, 0.55); bx(W, F, -0.02, X, 5.7, yb(ZM), ZM, ZM + 0.1, old, 'b', 0.85); bx(Q, F, xl, xr, yb(ZM - 0.35) - 0.08, yb(ZM - 0.35) + 0.1, ZM - 0.35, ZM - 0.31, dk, 'fb');
    // 後段：單斜的浪板，高的那一邊靠著 Boonia，一片一片新舊不一
    const cols = ['#8d4d34', '#9a5a3c', '#7b4431', '#a4694a', '#8f8a82', '#84503a', '#a89f94'], n = 24, ya = 6.86, yo = 5.86, z9 = LB[1] - 0.25; let c = 0;
    for (let i = 0; i < n; i++) { const q = ZM + (z9 - ZM) * (i + 1) / n, s = ZM + (z9 - ZM) * i / n, u = i % 2 ? 0.03 : 0, xe = (z) => (z > R[1][1] ? X + 0.11 * -z / 19.1 : 5.26 - 0.38 * (R[1][1] - z) / 7.52) + 0.24, xw = (z) => -0.14 * z / LB[1] - 0.0; if (rnd() < 0.6) c = Math.floor(rnd() * cols.length);
      fan(A, [F.p(xe(s), yo + u, s), F.p(xe(q), yo + u, q), F.p(xw(q), ya + u, q), F.p(xw(s), ya + u, s)], C(cols[c]), 0.9 + 0.22 * rnd()); }
    fan(A, [F.p(5.45, yo - 0.05, ZM), F.p(5.45, yo - 0.05, -19.2), F.p(5.08, yo - 0.05, z9 + 0.02), F.p(-0.14, ya - 0.05, z9 + 0.02), F.p(0, ya - 0.05, ZM)], C('#6b4030'), 0.8); // 墊在底下的一片，浪板接縫才不會透光
    for (const z of [-12.5, -16.4, -21.5]) fan(A, [F.p(5.52, yo + 0.05, z), F.p(5.5, yo + 0.05, z - 0.9), F.p(-0.05, ya + 0.05, z - 0.9), F.p(-0.05, ya + 0.05, z)], C('#a9b0ae'), 0.9); }

  // ================================================================ 東面：沿著小巷
  { const hu = [{ x0: 2.9, x1: 3.75, y0: 5.0, y1: 6.2 }, { x0: 6.3, x1: 7.15, y0: 5.0, y1: 6.2 }, { x0: 10.8, x1: 11.9, y0: 4.45, y1: 5.4 }, { x0: 15.4, x1: 16.5, y0: 4.45, y1: 5.4 }], hd = [{ x0: 5.4, x1: 6.2, y0: 2.3, y1: 2.88 }, { x0: 9.4, x1: 10.2, y0: 2.3, y1: 2.88 }, { x0: 12.6, x1: 13.55, y0: 0, y1: 2.15, d: 1 }, { x0: 16.3, x1: 17.1, y0: 2.3, y1: 2.88 }], yo = 5.86, xa = -ZI, dy = 3.3;
    wall(W, G, xa, -ZM, -0.8, dy, hd.filter((q) => q.x1 < 9), old, { depth: 0.16 }); wall(W, G, 0, -ZM, dy, yb(ZM), hu.filter((q) => q.x1 < 9), old, { depth: 0.16 }); wall(W, G, -ZM, E1.w, -0.8, dy, hd.filter((q) => q.x0 > 9), old, { depth: 0.16 }); wall(W, G, -ZM, E1.w, dy, yo, hu.filter((q) => q.x0 > 9), old, { depth: 0.16 }); wall(W, E2.G, 0, E2.w, -0.8, yo, [], old);
    // 山牆：牆頂到屋面底下
    fan(W, [[0, yb(ZM)], [-ZM, yb(ZM)], [-ZR, YR], [0, YE]].map(([x, y]) => G.p(x, y, 0)), old, [0.95, 0.95, 0.72, 0.6], [[0, 1.9], [3, 1.9], [1.4, 3.1], [0, 2.5]]);
    for (const q of [...hu, ...hd]) { if (q.d) { panel(PT, G, q.x0, q.x1, 0, q.y1, -0.15, partUV(PARTS.PANEL), C('#7c6a58')); bx(Q, G, q.x0 - 0.2, q.x1 + 0.2, 2.3, 2.36, 0, 0.55, C('#8f918c'), 'flrtd'); continue; }
      if (q.y0 > 3) { if (q.x0 < 9) { shutters(PT, G, q.x0, q.x1, q.y0, q.y1, -0.13, shade(C('#8a6a4c'), 1.2), 2); for (const x of [q.x0, q.x1 - 0.05, (q.x0 + q.x1) / 2 - 0.02]) bx(nQ, G, x, x + 0.05, q.y0, q.y1, -0.13, -0.08, brown, 'flr'); } else win(G, q.x0, q.x1, q.y0, q.y1, -0.15, { n: 2, fr: C('#c9ccca') }); bx(T.nP, G, q.x0 - 0.08, q.x1 + 0.08, q.y1 + 0.05, q.y1 + 0.13, 0, 0.3, old, 'flrtd', 0.85); bx(T.nP, G, q.x0 - 0.06, q.x1 + 0.06, q.y0 - 0.08, q.y0, 0, 0.08, old, 'flrtd', 0.85); }
      else { panel(Q, G, q.x0, q.x1, q.y0, q.y1, -0.14, null, C('#24282a')); for (let k = 0; k < 5; k++) bx(nQ, G, q.x0 + 0.02, q.x1 - 0.02, q.y0 + 0.03 + k * 0.112, q.y0 + 0.085 + k * 0.112, -0.13, -0.05, C('#9aa09c'), 'ft'); } }
    // 黃色的牆腳（只有前面一段，到第一支落水管為止）、發黑的水漬
    { const xe = 8.8, yt = 2.18, n = 11, g = (xe - xa) / n, ys = [0, 0.7, yt], ks = Array.from({ length: n + 1 }, () => [0.5 + 0.12 * rnd(), 0.84 + 0.18 * rnd(), 0.92 + 0.16 * rnd()]);
      for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const p = xa + g * i, q = p + g, a = ys[k], b = ys[k + 1]; fan(T.nP, [G.p(p, a, 0.014), G.p(q, a, 0.014), G.p(q, b, 0.014), G.p(p, b, 0.014)], yel, [ks[i][k], ks[i + 1][k], ks[i + 1][k + 1], ks[i][k + 1]], [[p / 3, a / 3], [q / 3, a / 3], [q / 3, b / 3], [p / 3, b / 3]]); }
      for (const [x, y, r] of [[3.3, 0.35, 0.3], [4.55, 2.02, 0.26], [5.3, 0.5, 0.22], [6.9, 1.75, 0.34], [7.7, 0.3, 0.36], [3.05, 1.9, 0.14]]) fan(nQ, Array.from({ length: 9 }, (_, i) => { const u = i * Math.PI * 2 / 9, d = r * (0.55 + 0.5 * rnd()); return G.p(x + Math.cos(u) * d * 1.3, Math.min(yt + 0.01, Math.max(0.01, y + Math.sin(u) * d * 0.8)), 0.026); }), C(rnd() < 0.5 ? '#cfccc2' : '#b9b5aa')); } // 掉漆
    for (const [x0, x1, y0, y1, a, b] of [[0.55, 2.8, 5.9, 6.5, 0.72, 1], [3.9, 6.1, 5.4, 6.3, 0.62, 1], [-ZM, 19, 5.0, yo - 0.02, 0.5, 1], [9, 12.5, 0, 0.9, 1, 0.6], [13.7, 19, 0, 0.9, 1, 0.6]]) soot(T, G, x0, x1, y0, y1, 0.012, old, a, b, 0.28, 0.45); soot(T, E2.G, 0.1, E2.w - 0.1, 4.9, yo - 0.02, 0.012, old, 0.5, 1, 0.28, 0.45); soot(T, E2.G, 0.1, E2.w - 0.1, 0, 0.9, 0.012, old, 1, 0.6, 0.28, 0.45);
    bx(W, G, 0.4, -ZM, 4.02, 4.14, 0, 0.06, old, 'fbtd', 0.8);
    for (const [x, y, s] of [[1.75, 5.9, 1.05], [4.7, 4.3, 1], [8.0, 4.4, 1], [13.6, 4.5, 0.95], [18.2, 4.3, 1]]) { ac(G, x, y, 0, s, C('#dcdbd2')); rod(nQ, G.p(x + 0.36, y + 0.1, 0.06), G.p(x + 0.4, 3.0, 0.05), 0.022, 0.022, C('#dedbd0'), { seg: 3 }); }
    for (const [x, y1, c] of [[0.62, 6.5, '#cfcabd'], [2.55, 6.9, '#a8a398'], [8.8, 5.7, '#c4c0b4'], [14.6, 5.7, '#b9b4a6'], [18.9, 5.7, '#a09b90']]) { const y0 = x < 1 ? 4.3 : 0.05; rod(Q, G.p(x, y0, 0.07), G.p(x, y1, 0.07), 0.042, 0.042, C(c), { seg: 5 }); for (let y = y0 + 1.2; y < y1; y += 1.7) bx(nQ, G, x - 0.06, x + 0.06, y, y + 0.05, 0, 0.12, shade(C(c), 0.8), 'flrtd'); } for (const [y, a, b] of [[3.2, 2.6, 14.5], [3.08, 4.0, 18.8]]) rod(nQ, G.p(a, y, 0.06), G.p(b, y - 0.12, 0.06), 0.025, 0.025, C('#b5b1a4'), { seg: 3 });
    bx(nQ, G, 7.5, 8.0, 1.1, 1.75, 0, 0.16, C('#8b9190'), 'flrtd'); bx(nQ, E2.G, 1.0, 1.7, 0.8, 1.6, 0, 0.2, C('#9aa09c'), 'flrtd'); rod(Q, E2.G.p(4.4, 0.05, 0.07), E2.G.p(4.4, 5.7, 0.07), 0.042, 0.042, C('#b3aea2'), { seg: 5 });
    // 背面（後巷）
    const B = T.rear(R[2], LB, 5, paint('#cfcbbf', 1.25), [[0, 3.1, 1.4, 2.4], [3.1, yo, 4.0, 5.1]]); fan(W, [B.G.p(0, yo, 0), B.G.p(B.w, yo, 0), B.G.p(B.w, 6.86, 0)], paint('#cfcbbf', 1.25), 0.9, [[0, 0], [1.6, 0], [1.6, 0.3]]); }

  // ================================================================ 樓下
  // 紅色大招牌、底下一條布條
  T.sign(F, 0.03, X - 0.52, 3.02, 3.93, 0.02, '#d01f2d', (g, W, H, t) => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#dc2937'); q.addColorStop(1, '#c21826'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.font = `700 ${H * 0.52}px "Arial Rounded MT Bold", "Nunito", "Helvetica Neue", Arial, sans-serif`; g.fillText('hotlink', W * 0.5, H * 0.52); g.textAlign = 'left'; g.font = `700 ${H * 0.12}px Arial, sans-serif`; g.fillText('KEDAI ALAT TELEKOMUNIKASI', W * 0.03, H * 0.11); }, { px: 78, d: 0.16, side: '#9c1620' });
  bx(W, F, 0, X, HC, 3.95, -0.35, 0, old, 'fbd', 0.9); bx(W, F, 0, X, 2.95, HC, -0.35, -0.05, old, 'fbd', 0.85);
  { const x0 = 0.2, x1 = X - 0.62, a = [2.36, 0.02], b = [2.98, 0.13], uv = T.art(x1 - x0, 0.62, '#d8232f', (g, W, H) => { g.fillStyle = '#d32331'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f1ec'; g.beginPath(); g.moveTo(W * 0.55, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(W * 0.49, H); g.fill(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.font = `800 ${H * 0.44}px Arial, sans-serif`; g.fillText('PREPAID', W * 0.05, H * 0.36, W * 0.42); g.font = `600 ${H * 0.24}px Arial, sans-serif`; g.fillText('kad SIM  ·  data  ·  telefon', W * 0.05, H * 0.76, W * 0.41); g.fillStyle = '#c91c2a'; g.font = `800 ${H * 0.5}px Arial, sans-serif`; g.fillText('TOP UP', W * 0.62, H * 0.5, W * 0.34); }, 72), p = (x, k) => F.p(x, k ? b[0] : a[0], k ? b[1] : a[1]);
    S.quad(p(x0, 0), p(x1, 0), p(x1, 1), p(x0, 1), uv, { r: 1.1, g: 1.1, b: 1.1 }, [1, 1, 1, 1]); fan(Q, [p(x1, 0), p(x0, 0), p(x0, 1), p(x1, 1)].map(([x, y, z]) => [x - F.nx * 0.012, y, z - F.nz * 0.012]), C('#b8aca8'), 0.8); }
  // 柱子：西邊靠 Boonia 一截窄牆、巷口黃柱、店面那一頭的黃色牆垛
  bx(W, F, 0.006, 0.16, -0.8, HC, -0.42, -0.006, old, 'fbr', 0.95); const xc = X - 0.46;
  bx(W, F, xc, X + 0.02, -0.8, 3.93, -0.46, 0.02, yel, 'fblr'); bx(T.nP, F, xc - 0.015, X + 0.035, -0.02, 0.6, -0.475, 0.035, shade(yel, 0.72), 'fblrt'); T.sign(F, xc + 0.05, X - 0.03, 1.2, 2.45, 0.022, '#1d6fb8', (g, W, H, t) => { g.fillStyle = '#2a86cf'; g.fillRect(0, 0, W, H * 0.42); ['SIM', 'DATA', 'TOP UP'].forEach((s, i) => t(s, 0.5, 0.2 + i * 0.29, 0.16, i === 2 ? '#ffd84a' : '#ffffff')); }, { px: 80, d: 0.018 });
  T.sign(F, 0.02, 0.155, 0.5, 2.3, 0.0, '#c91f2c', (g, W, H) => { g.fillStyle = '#f4f1ec'; g.fillRect(W * 0.2, H * 0.08, W * 0.6, H * 0.3); g.fillRect(W * 0.2, H * 0.46, W * 0.6, H * 0.04); g.fillRect(W * 0.2, H * 0.56, W * 0.6, H * 0.04); }, { px: 60, d: 0.015 });
  bx(W, G, 0, 2.4, HC, 3.95, -0.35, 0, old, 'b', 1); bx(W, G, 0.46, 2.02, 2.95, HC, -0.3, 0, old, 'fbd', 1); bx(W, F, X - 0.44, X, -0.8, HC, ZI, -2.02, yel, 'fl'); bx(W, G, 2.02, 2.4, -0.8, 2.95, -0.1, 0, yel, 'f'); bx(W, G, 2.02, 2.4, 2.95, HC, -0.1, 0, old, 'f');
  // 騎樓地板、天花板
  FL.quad(F.p(0, FLO, -0.01), F.p(X, FLO, -0.01), F.p(X + 0.012, FLO, ZI), F.p(0, FLO, ZI), [0, 0, 2.2, 1], shade(C('#93a496'), 1.15)); bx(W, F, 0, X, -0.8, FLO, -0.2, -0.01, old, 'f', 0.75); bx(W, G, 0.0, 2.4, -0.8, FLO, -0.2, -0.004, old, 'f', 0.75); fan(P, [F.p(0, HC + 0.02, ZI), F.p(X, HC + 0.02, ZI), F.p(X, HC + 0.02, -0.35), F.p(0, HC + 0.02, -0.35)], old, 0.62);
  for (const x of [1.4, 3.4]) bx(nQ, F, x - 0.6, x + 0.6, HC - 0.06, HC + 0.01, -1.4, -1.32, C('#f4f6f2'), 'fbd', 1.8);
  // 店裡（兩公尺多深，看得進去、走不進去）
  { const zb = -5.0, x0 = 0.3, x1 = X - 0.5, y1 = 2.72, in0 = paint('#e9e7e1', 1.25);
    wall(W, F, 0, X, -0.8, HC + 0.1, [{ x0, x1, y0: FLO, y1 }], old, { z: ZI, depth: 0.14, k: 0.92 });
    panel(P, F, x0 - 0.02, x1 + 0.02, FLO, 2.9, zb, null, in0, 0.8); fan(P, [F.p(x0, FLO, ZI - 0.13), F.p(x0, FLO, zb), F.p(x0, 2.9, zb), F.p(x0, 2.9, ZI - 0.13)], in0, 0.6); fan(P, [F.p(x1, FLO, zb), F.p(x1, FLO, ZI - 0.13), F.p(x1, 2.9, ZI - 0.13), F.p(x1, 2.9, zb)], in0, 0.6);
    fan(P, [F.p(x0, 2.9, zb), F.p(x1, 2.9, zb), F.p(x1, 2.9, ZI - 0.13), F.p(x0, 2.9, ZI - 0.13)], in0, 0.7); FL.quad(F.p(x0, FLO, ZI - 0.14), F.p(x1, FLO, ZI - 0.14), F.p(x1, FLO, zb), F.p(x0, FLO, zb), [0, 0, 1.8, 1], shade(C('#c9cdc8'), 1.05)); bx(nQ, F, 1.2, 3.6, 2.82, 2.88, -3.9, -3.7, C('#f6f8f4'), 'fd', 2.2);
    // 後牆：紅色飾帶、三層手機配件
    bx(Q, F, x0, x1, 2.2, 2.6, zb + 0.01, zb + 0.06, red, 'fd'); panel(S, F, 1.6, 3.4, 2.23, 2.57, zb + 0.075, T.art(1.8, 0.34, '#cf1f2c', (g, W, H, t) => t('hotlink', 0.5, 0.52, 0.78, '#ffffff', { wt: 700 }), 60)); const cs = ['#2b3a4a', '#d9dcdc', '#c8202c', '#3f7fb0', '#e0b83a', '#4a4f52', '#7fa86a'];
    for (let j = 0; j < 3; j++) { const y = 0.95 + j * 0.42; bx(nQ, F, x0 + 0.95, x1, y - 0.03, y, zb, zb + 0.25, C('#dfe2e0'), 'ftd'); for (let i = 0; i < 9; i++) { const x = x0 + 1.02 + i * 0.36; bx(nQ, F, x, x + 0.2 + 0.08 * rnd(), y, y + 0.2 + 0.12 * rnd(), zb + 0.05, zb + 0.16, C(cs[Math.floor(rnd() * cs.length)]), 'flrt'); } }
    // 左邊一座玻璃高櫃、右邊 L 形玻璃櫃檯
    bx(Q, F, x0 + 0.08, x0 + 0.88, FLO, 2.05, -4.5, -3.9, C('#eceeec'), 'frt'); panel(GL, F, x0 + 0.15, x0 + 0.81, 0.5, 1.95, -3.885, null, C('#2f3a40')); for (const y of [0.85, 1.2, 1.55]) bx(nQ, F, x0 + 0.17, x0 + 0.79, y, y + 0.03, -3.88, -3.87, C('#dfe6e6'), 'f');
    const ct = (a, b, c, d) => { bx(Q, F, a, b, FLO, 0.62, c, d, red, 'flr'); bx(nQ, F, a, b, FLO, 0.24, d, d + 0.012, C('#8e141d'), 'f'); bx(GL, F, a, b, 0.62, 1.04, c, d - 0.02, C('#9fb4b8'), 'flr'); bx(Q, F, a - 0.02, b + 0.02, 1.04, 1.09, c - 0.02, d + 0.01, C('#f0f2f0'), 'flrtd'); bx(nQ, F, a, b, 0.62, 0.66, d - 0.02, d, C('#f0f2f0'), 'ft'); for (let x = a + 0.12; x < b - 0.12; x += 0.17) bx(nQ, F, x, x + 0.09, 0.7, 0.9, d - 0.018, d - 0.005, C(cs[Math.floor(rnd() * cs.length)]), 'f'); };
    ct(2.35, x1 - 0.06, -3.75, -3.2); ct(1.35, 2.0, -4.1, -3.65); bx(nQ, F, 3.3, 3.62, 1.09, 1.36, -3.55, -3.4, C('#2a2d30'), 'fblrt');
    // 店面的鋁框、推到兩邊的玻璃門、門楣
    for (const [p, q, y0, yy] of [[x0, x0 + 0.06, FLO, y1], [x1 - 0.06, x1, FLO, y1], [x0, x1, y1 - 0.09, y1]]) bx(Q, F, p, q, y0, yy, ZI - 0.12, ZI - 0.04, alu, 'fblrtd'); for (const [p, q] of [[x0 + 0.06, x0 + 0.95], [x1 - 0.95, x1 - 0.06]]) { panel(site.K('canopy'), F, p, q, FLO + 0.05, y1 - 0.1, ZI - 0.09, null, C('#a9bcc0')); bx(nQ, F, p > 2 ? p : q - 0.05, p > 2 ? p + 0.05 : q, FLO, y1 - 0.09, ZI - 0.11, ZI - 0.06, alu, 'fblr'); bx(nQ, F, p, q, FLO, FLO + 0.06, ZI - 0.11, ZI - 0.06, alu, 'fbt'); }
    for (const x of [x1 - 0.66, x0 + 0.34]) { bx(nQ, F, x, x + 0.3, 1.35, 1.78, ZI - 0.075, ZI - 0.07, C('#f1efe9'), 'f'); bx(nQ, F, x + 0.03, x + 0.27, 1.55, 1.75, ZI - 0.069, ZI - 0.062, C('#c91f2c'), 'f'); for (const y of [1.4, 1.46]) bx(nQ, F, x + 0.05, x + 0.24, y, y + 0.02, ZI - 0.069, ZI - 0.062, C('#6b6e70'), 'f'); } }

  // ================================================================ 碰撞：騎樓走得過去（西邊通 Boonia、東邊通小巷），店裡和樓房本體擋住
  site.floor(0, X, ZI, 0); site.solid(xc, X, -0.46, 0); site.seg(0, ZI, X, ZI); site.solid(X - 0.44, X, ZI, -2.02);
  { const p = [[X, ZI], R[1], R[2], LB]; for (let i = 0; i < 3; i++) site.seg(...p[i], ...p[i + 1]); }
  T.done();
}
