// Jalan Tunku Abdul Rahman／Jalan Abell／Jalan Chan Chin Ann 路口東北角的一整排店屋（地圖上沒有名字，#13545）。1970 年代的三層平版店屋，沒有拱廊，
// 只有一條兩公尺多深的平雨庇。由西到東十間：
//   1～3 CIMB 銀行（白色；西端頭牆有兩個低低的山牆、兩排六扇綠玻璃窗、中間一條橫的鋁百葉、紅色招牌帶、一樓實牆）
//   4 De' Minas Cafe  5 明明旅游  6 豐興茶室（磚紅的簷和柱）  7 Satinni（整間磚紅框、綠玻璃）  8 Aden 花店  9 Gamor 理髮店  10 沒有招牌的一間（凸出來的髒灰屋簷）
// 參考：Google 街景 2026-02（/home/claude/refs/abell/ab_13545_*.jpg、user1_junction_e.png）、buildings.json 的每間寬度和顏色、衛星圖的屋頂顏色。
// 店名是街景上真的有的，只寫字、不畫商標。實際比地圖外框深（25 公尺，外框只有 21.8），高度照 0.93 縮，比例才不會變成一座塔。
// 平面座標 F：x 沿朝南的正面由西往東（0～60.2）、z 朝南（0 是外框南緣，往後是負的）。
import { C, paint, shade, wall, panel, cyl, disc, fan, rod, rectWalls, partUV, PARTS, Frame } from '../lmkit.js';

export default function build(site, kit) {
  const W = site.K('lwall'), O = site.K('plaster'), Q = site.K('prop'), GL = site.K('glass'), L = site.K('parts'), S = site.K('lsign'), A = site.K('awn'), FT = site.K('floor');
  const nq = site.N('prop'), nw = site.N('lwall');
  const V = [[574.8, -242.8], [571.3, -264.3], [631, -272.3], [633.4, -251.1]];
  const F = (() => { const [a, b] = [V[1], V[2]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, tz = -(b[1] - a[1]) / l; return new Frame(a[0], -a[1], tx, tz, -tz, tx); })();
  const U = [1.15, 6.4, 11.7, 17.1, 23.6, 30.1, 36.6, 42.1, 48.4, 54.6, 59.8], X0 = U[0], X1 = U[10]; // 每一間的分界
  const ZU = -2.4, ZI = -2.85, ZB = -21.3, ZF = -0.15;                // 樓上的牆、店面、後牆、地板前緣
  const FL = 0.14, HC = 3.75, TOP = 11, RF = 10;                      // 地板、雨庇底、女兒牆頂、屋頂
  const F2 = [5.35, 6.72], F3 = [8.15, 9.62];                         // 二樓、三樓的窗
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // ---- 顏色
  const bank = paint('#e3e6f1', 1.55), warm = paint('#e9e7e1', 1.48), aden = paint('#dddfe6', 1.45), gamor = paint('#eeeff2', 1.58), last = paint('#dedbd4', 1.4), rear = paint('#d3d0c6', 1.3);
  const ledge = paint('#cfd0d4', 1.35), rust = paint('#9d5346', 1.28), rustD = C('#8a4336');
  const alu = C('#e2e6e5'), slat = C('#c3cbc7'), green = C('#5f9f88'), greenD = C('#35594d'), pane = C('#3a4446'), dark = C('#26282a'), zinc = C('#9aa09e'), ac = C('#dcdcd6');

  const bx = (B, x0, x1, y0, y1, z0, z1, col, f = 'fblrtd', k = 1) => F.box(B, x0, x1, y0, y1, z0, z1, col, f, 3, k);
  const bare = (B, x0, x1, y0, y1, z0, z1, col, f = 'flrt', k = 1) => F.box(B, x0, x1, y0, y1, z0, z1, col, f, 0, k);
  // 雨水漬：一條面切成小段，上緣黑、往下一道一道長短不一地淡掉
  const drips = (G, x0, x1, y0, y1, z, col, dk = 0.45, step = 0.5) => {
    const O = col === bank || col === gamor ? W : site.K('plaster'); // 常粉刷的兩段用乾淨的牆
    const n = Math.max(1, Math.round((x1 - x0) / step)), g = (x1 - x0) / n, v = Array.from({ length: n + 1 }, () => [dk + (1 - dk) * 0.75 * rnd() ** 2, y1 - (y1 - y0) * (0.2 + 0.7 * rnd())]), t = (x, y) => [x / 3, y / 3];
    for (let i = 0; i < n; i++) {
      const a = x0 + g * i, b = a + g, [ka, ya] = v[i], [kb, yb] = v[i + 1];
      fan(O, [G.p(a, ya, z), G.p(b, yb, z), G.p(b, y1, z), G.p(a, y1, z)], col, [0.97, 0.97, kb, ka], [t(a, ya), t(b, yb), t(b, y1), t(a, y1)]);
      fan(O, [G.p(a, y0, z), G.p(b, y0, z), G.p(b, yb, z), G.p(a, ya, z)], col, [1, 1, 0.97, 0.97], [t(a, y0), t(b, y0), t(b, yb), t(a, ya)]);
    }
  };
  // 一扇窗：玻璃＋外框＋直的窗框（ms：位置 0～1）＋一道橫的（tr：0～1，0 = 沒有）
  const win = (G, x0, x1, y0, y1, z, col, ms = [0.5], tr = 0, fr = alu, t = 0.06) => {
    panel(GL, G, x0, x1, y0, y1, z, null, col); const b = (a, e, p, q) => G.box(Q, a, e, p, q, z, z + 0.06, fr, 'f', 0);
    b(x0, x1, y0, y0 + t); b(x0, x1, y1 - t, y1); b(x0, x0 + t, y0 + t, y1 - t); b(x1 - t, x1, y0 + t, y1 - t);
    for (const m of ms) { const c = x0 + (x1 - x0) * m; b(c - t / 2, c + t / 2, y0 + t, y1 - t); }
    if (tr) { const y = y0 + (y1 - y0) * tr; G.box(Q, x0 + t, x1 - t, y, y + t, z, z + 0.066, fr, 'f', 0); }
  };
  const curtain = (G, x0, x1, y0, y1, z, col) => { const n = Math.round((x1 - x0) / 0.32); for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n; panel(nq, G, a + 0.02, a + (x1 - x0) / n * 0.5, y0 + 0.06, y1 - 0.06, z + 0.015, null, col, i % 2 ? 1.1 : 0.88); } };
  // 冷氣室外機（左下角 x, y）
  const acu = (G, x, y, z = 0, B = nq) => { G.box(B, x, x + 0.85, y, y + 0.58, z + 0.06, z + 0.4, ac, 'flrtd', 0); disc(nq, G, x + 0.32, y + 0.29, 0.21, z + 0.412, C('#4a4f52'), { seg: 8 }); G.box(nq, x + 0.05, x + 0.8, y - 0.06, y, z, z + 0.36, C('#83878a'), 'fd', 0); };
  // 橫百葉：n 條斜斜的長條、cells 格
  const louvre = (G, x0, x1, y0, y1, z0, z1, n, cells) => {
    panel(Q, G, x0, x1, y0, y1, z0 + 0.01, null, C('#6d7774')); const h = (y1 - y0) / n;
    for (let i = 0; i < n; i++) { const y = y0 + h * i; fan(A, [G.p(x0, y, z1), G.p(x1, y, z1), G.p(x1, y + h * 0.8, z1 - 0.1), G.p(x0, y + h * 0.8, z1 - 0.1)], slat, 0.86 + 0.14 * rnd()); }
    for (let i = 0; i <= cells; i++) { const x = x0 + (x1 - x0) * i / cells; G.box(Q, x - 0.03, x + 0.03, y0, y1, z0, z1 + 0.015, alu, i === 0 || i === cells ? 'flrtd' : 'f', 0, 0.95); }
    G.box(Q, x0, x1, y1, y1 + 0.03, z0, z1, alu, 'ftb', 0); G.box(Q, x0, x1, y0 - 0.03, y0, z0, z1, alu, 'fd', 0);
  };
  const strip = (G, a, b, y0, y1, z) => { panel(Q, G, a, b, y0, y1, z + 0.012, null, C('#747d7a')); const n = Math.round((y1 - y0) / 0.17), h = (y1 - y0) / n; for (let k = 0; k < n; k++) G.box(Q, a, b, y0 + h * k + 0.02, y0 + h * k + 0.11, z + 0.03, z + 0.09, slat, 'fd', 0); }; // 窗與窗中間直的一條百葉

  // ================================================================ 1～3 間：銀行
  const [, right, back, left] = rectWalls(F, X0, X1, ZB, ZU), Gw = left.G, Ww = left.w, xw = (b) => Ww * (b < 2 ? b * 0.1375 : 0.275 + 0.725 * (b - 2) / 6); // 西面分格：左邊兩格沒窗、右邊六格有窗
  // ---- 紅色招牌帶：整圈用同一張圖（空白處取圖上沒有字的那一小塊），顏色才會一致
  const redHex = '#c8202a', RY0 = 3.87, RY1 = 4.97, RO = 1.05, XR = 15.4;
  const word = (a, b, w) => kit.art(w * 78, (RY1 - RY0) * 78, (g, w, h) => {
    g.fillStyle = redHex; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf6f2'; g.textBaseline = 'middle'; g.textAlign = 'left';
    const f = (wt) => `${wt} ${h * 0.5}px "Barlow Condensed", "Arial Narrow", "Roboto Condensed", sans-serif`; g.save(); g.translate(w * 0.06, h * 0.52); g.scale(1.42, 1);
    g.font = f(700); g.fillText(a, 0, 0); const d = g.measureText(a + ' ').width; g.font = f(500); g.fillText(b, d, 0); g.restore();
  });
  const uvB = word('CIMB', 'BANK', 3.2), uvI = word('CIMB', 'ISLAMIC', 4.1), blank = [uvB[0] + (uvB[2] - uvB[0]) * 0.01, uvB[1] + (uvB[3] - uvB[1]) * 0.1, uvB[0] + (uvB[2] - uvB[0]) * 0.03, uvB[1] + (uvB[3] - uvB[1]) * 0.9];
  const red = (G, x0, x1, z, words) => { let x = x0; for (const [a, w, uv] of words) { panel(S, G, x, a, RY0, RY1, z, blank); panel(S, G, a, a + w, RY0, RY1, z, uv); x = a + w; } panel(S, G, x, x1, RY0, RY1, z, blank); }; // words：[左緣, 寬, 圖]
  const Wc = Ww - ZU - 0.02;                                                                                // 西面的紅帶一直伸到雨庇外緣
  red(Gw, 0, Wc, RO, [[4.9, 3.2, uvB], [12.9, 4.1, uvI]]); red(F, X0 - RO, XR, -0.02, [[2.0, 3.2, uvB], [8.6, 4.1, uvI]]);
  { const r = C(redHex), rd = shade(r, 0.62), so = C('#b9bdbd');
    Gw.box(Q, 0, Wc, RY1, RY1 + 0.03, 0, RO, r, 'ftl', 0); Gw.box(Q, 0, Wc, RY0 - 0.04, RY0, RO - 0.12, RO, rd, 'fdb', 0); Gw.box(Q, 0, Wc, RY0, RY0 + 0.02, 0, RO, so, 'd', 0, 1.3); Gw.box(Q, 0, 0.02, RY0, RY1, 0, RO, r, 'l', 0);
    bare(Q, X0 - RO, XR, RY1, RY1 + 0.03, -0.3, -0.02, r, 'ftr'); bare(Q, X0 - RO, XR, RY0 - 0.04, RY0, -0.3, -0.02, rd, 'fdr'); bare(Q, XR - 0.02, XR, RY0, RY1, ZU, -0.02, r, 'r'); bare(A, X0, XR, 4.8, 4.82, ZU, -0.3, C('#a9aba8'), 't');
    for (let i = 0; i < 24; i++) { const x = Ww * (i + 0.5) / 24; Gw.box(nq, x - 0.02, x + 0.02, RY0 - 0.02, RY0 + 0.01, 0, RO - 0.12, zinc, 'ld', 0); } // 紅帶底下一根一根的托架
    const col = C('#a3a9a8'), n = 32; for (let i = 0; i < n; i++) bare(Q, X0 + (U[3] - X0) * i / n, X0 + (U[3] - X0) * (i + 1) / n, HC - 0.28, RY0 + 0.02, -0.3, -0.24 - (i % 2 ? 0.03 : 0), col, i ? 'f' : 'fl', i % 2 ? 0.8 : 1); // 紅帶下面露出來的灰浪板
    bare(Q, X0, U[3], HC - 0.02, HC, ZI, -0.24, C('#d5d8d6'), 'd', 1.25); bare(Q, X0, X0 + 0.03, HC - 0.28, RY0, ZU, -0.24, col, 'l'); bare(Q, XR, U[3], RY0, 4.15, ZU, -0.24, col, 'frt', 0.9); }

  // ---- 西面的頭牆
  wall(W, Gw, 0, Ww, -1, RY0 + 0.05, [], bank, { k: 0.93 }); wall(W, Gw, 0, Ww, RY0 + 0.05, RY1, [], bank, { k: 0.93 });
  for (const [f, [y0, y1]] of [F2, F3].entries()) {
    const hs = []; for (let i = 2; i < 8; i++) hs.push({ x0: xw(i) + 0.26, x1: xw(i + 1) - 0.24, y0, y1 });
    wall(W, Gw, 0, Ww, f ? 7.4 : RY1, f ? 10.4 : 7.4, hs, bank, { depth: 0.18 });
    hs.forEach((h, i) => {
      win(Gw, h.x0, h.x1, y0, y1, -0.17, f ? green : greenD, [0.23, 0.77]); curtain(Gw, h.x0 + 0.05, h.x1 - 0.05, y0, y1, -0.17, f ? green : greenD);
      if (!f) for (let k = 1; k < 5; k++) Gw.box(nq, h.x0, h.x1, y0 + (y1 - y0) * k / 5 - 0.008, y0 + (y1 - y0) * k / 5 + 0.008, -0.09, -0.08, C('#9fb0a8'), 'f', 0); // 鐵窗花
      if (!f && i === 3) for (const a of [h.x0, h.x1 - 0.42]) fan(A, [Gw.p(a, y0, 0.18), Gw.p(a + 0.42, y0, 0.18), Gw.p(a + 0.42, y1, -0.1), Gw.p(a, y1, -0.1)], C('#dfe9e6'), 0.9); // 推開的一扇
      Gw.box(W, h.x0 - 0.08, h.x1 + 0.08, y1 + 0.02, y1 + 0.12, 0, 0.14, ledge, 'flrtd', 3, 0.92);
      if (i % 2 === 0) strip(Gw, h.x1 + 0.04, xw(i + 3) + 0.22, y0 - 0.1, y1 + 0.02, 0);
    });
  }
  louvre(Gw, xw(2) - 0.85, Ww + 0.05, 6.88, 8.0, 0.02, 0.5, 9, 12); acu(Gw, xw(6) + 0.3, 8.04, 0.02);
  for (const y of [6.8, 8.05, 9.65]) for (const b of [0, 1]) { const a = xw(b) + 0.2, e = xw(b + 1) - (b && y < 9 ? 1.05 : 0.2); Gw.box(W, a, e, y, y + 0.09, 0, 0.12, ledge, 'flrtd', 3, 0.9); drips(Gw, a, e, y - 0.5, y - 0.01, 0.013, bank, 0.72); } // 左邊兩格沒有窗的牆：橫的線腳
  // 牆頂：平的一段、山牆一段，厚 0.22
  { const G1 = 0.95, T = [[0, 0], [0.95, 0], [1.4, 0.3], [2, G1], [2.75, 0.3], [3.35, 0], [4.6, 0], [5.25, 0.3], [6, G1], [6.75, 0.3], [7.4, 0], [8, 0]].map(([b, h]) => [xw(b), TOP + h]), y0 = 10.4, t = (x, y) => [x / 3, y / 3];
    for (let i = 0; i < T.length - 1; i++) { const [x0, ya] = T[i], [x1, yb] = T[i + 1];
      fan(W, [Gw.p(x0, y0, 0), Gw.p(x1, y0, 0), Gw.p(x1, yb, 0), Gw.p(x0, ya, 0)], bank, 1, [t(x0, y0), t(x1, y0), t(x1, yb), t(x0, ya)]);
      fan(W, [Gw.p(x1, RF - 0.1, -0.22), Gw.p(x0, RF - 0.1, -0.22), Gw.p(x0, ya, -0.22), Gw.p(x1, yb, -0.22)], bank, 0.7, [t(x1, RF), t(x0, RF), t(x0, ya), t(x1, yb)]);
      fan(O, [Gw.p(x0, ya, 0.05), Gw.p(x1, yb, 0.05), Gw.p(x1, yb, -0.24), Gw.p(x0, ya, -0.24)], ledge, 0.72); fan(O, [Gw.p(x0, ya - 0.1, 0.05), Gw.p(x1, yb - 0.1, 0.05), Gw.p(x1, yb, 0.05), Gw.p(x0, ya, 0.05)], ledge, 0.85);
    }
    const at = (x) => { for (let i = 0; i < T.length - 1; i++) if (x <= T[i + 1][0]) return T[i][1] + (T[i + 1][1] - T[i][1]) * (x - T[i][0]) / (T[i + 1][0] - T[i][0]); return TOP; };
    for (let b = 1; b < 8; b++) for (const d of [-0.14, 0.14]) { const x = xw(b) + d; Gw.box(W, x - 0.05, x + 0.05, b < 3 ? RY1 : F3[1] + 0.12, at(x) - 0.12, 0, 0.09, bank, 'flr', 3, 0.96); } // 一對一對的直肋
    Gw.box(W, 0, 0.3, RY1, TOP - 0.1, 0, 0.1, bank, 'flr', 3, 0.96); Gw.box(W, Ww - 0.22, Ww + 0.1, RY1, TOP + 0.02, 0, 0.1, bank, 'flrt', 3, 0.98); }
  rod(nq, Gw.p(0.1, 3.6, 0.1), Gw.p(Ww - 0.5, 3.56, 0.1), 0.045, 0.045, C('#8b9093'), { seg: 5 }); rod(nq, Gw.p(Ww - 0.25, 3.8, 0.1), Gw.p(Ww - 0.25, 0, 0.1), 0.055, 0.055, C('#d6d9da'), { seg: 5 }); // 水管
  for (let i = 0; i < 16; i++) { const x = 0.5 + (Ww - 1.4) * (i + 0.7 * rnd()) / 16, h = 0.5 + 1.9 * rnd() ** 2, w = 0.05 + 0.1 * rnd(); fan(nw, [Gw.p(x, 3.86 - h, 0.013), Gw.p(x + w, 3.86 - h * 0.8, 0.013), Gw.p(x + w + 0.05, 3.86, 0.013), Gw.p(x - 0.04, 3.86, 0.013)], bank, [0.88, 0.88, 0.66, 0.66], [[0, 0], [0.05, 0], [0.05, 1], [0, 1]]); } // 紅帶底下流下來的漬

  // ================================================================ 朝南的樓上：一間一個樣子
  const pil = (x, y0, y1, w, col, p = 0.16) => bx(W, x - w / 2, x + w / 2, y0, y1, ZU, ZU + p, col, 'flrt', 0.98);
  // o：{ c 牆色, wd 窗寬, f2 / f3：玻璃色（null = 這層自己另外做）, ms 直框, tr 橫框, pc 女兒牆色, top, dk 漬多深, sill 窗下一條線腳 }
  const lot = (i, o) => {
    const a = U[i], b = U[i + 1], w = b - a, wd = o.wd || w * 0.4, hs = ([y0, y1]) => [0.27, 0.73].map((f) => ({ x0: a + w * f - wd / 2, x1: a + w * f + wd / 2, y0, y1 })), top = o.top || TOP;
    for (const [q, gl, ya, yb] of [[F2, o.f2, HC, 7.4], [F3, o.f3, 7.4, 9.95]]) {
      if (gl === null) continue; const h2 = o.hs && q === F3 ? o.hs(a, w) : hs(q);
      wall(W, F, a, b, ya, yb, h2, o.c, { z: ZU, depth: 0.18 });
      for (const h of h2) { win(F, h.x0, h.x1, h.y0, h.y1, ZU - 0.17, gl, o.ms || [0.25, 0.5, 0.75], o.tr ?? 0.62); if (i < 3) curtain(F, h.x0 + 0.05, h.x1 - 0.05, h.y0, h.y1, ZU - 0.17, green); bx(W, h.x0 - 0.1, h.x1 + 0.1, h.y1 + 0.02, h.y1 + 0.12, ZU, ZU + 0.13, ledge, 'flrtd', 0.9); }
      if (o.sill !== 0) { bx(O, a + 0.12, b - 0.12, q[0] - 0.16, q[0] - 0.06, ZU, ZU + 0.14, ledge, 'ftd', 0.8); if (q === F3) drips(F, a + 0.12, b - 0.12, q[0] - 0.95, q[0] - 0.16, ZU + 0.013, o.c, 0.62, 0.55); }
    }
    const pc = o.pc || o.c; bx(W, a, b, 9.95, top, ZU - 0.2, ZU, pc, 'fblr'); bx(O, a, b, top, top + 0.07, ZU - 0.24, ZU + 0.06, o.pc ? rustD : ledge, 'fbtd', 0.85); drips(F, a + 0.02, b - 0.02, 10.0, top, ZU + 0.013, pc, o.dk ?? 0.5, 0.45);
  };
  for (const i of [0, 1, 2]) lot(i, { c: bank, wd: 2.05, f2: C('#6a9a88'), f3: C('#76a896'), ms: [0.25, 0.75], tr: 0, dk: 0.72 });
  lot(3, { c: bank, f2: pane, f3: C('#4a4c48'), dk: 0.55 }); lot(4, { c: warm, wd: 2.7, f2: pane, f3: C('#4c585b'), dk: 0.42 });
  lot(5, { c: warm, wd: 2.5, f2: C('#3b3432'), f3: null, ms: [0.33, 0.67], tr: 0, pc: rust, dk: 0.55 }); lot(6, { c: warm, f2: null, f3: null, pc: rust, dk: 0.6 });
  lot(7, { c: aden, wd: 2.5, f2: pane, f3: pane, dk: 0.24, top: 11.05 }); lot(8, { c: gamor, wd: 2.5, f2: pane, f3: pane, dk: 0.75 });
  lot(9, { c: last, wd: 1.75, f2: C('#33302e'), f3: C('#3d4a48'), ms: [0.5], tr: 0, sill: 0, dk: 0.5, top: 10.9, hs: (a, w) => [0.3, 0.72].map((f) => ({ x0: a + w * f - 0.5, x1: a + w * f + 0.5, y0: 8.1, y1: 9.55 })) });
  pil(X0 + 0.14, HC, TOP + 0.03, 0.28, bank, 0.12); for (const [i, c, w] of [[1, bank, 0.4], [2, bank, 0.4], [3, bank, 0.46], [4, warm, 0.36], [5, rust, 0.46], [7, aden, 0.3], [8, gamor, 0.3], [9, last, 0.34]]) pil(U[i], HC, 10.96, w, c, 0.14);
  strip(F, U[1] + 0.22, U[1] + 0.46, 5.1, 9.9, ZU);
  { // 4 De' Minas：三樓一扇拉著布簾、一扇開著；兩扇窗中間垂下一條褪色的黃布條；窗上貼的白紙（出租告示，不寫字）
    const a = U[3], w = U[4] - U[3]; for (let k = 0; k < 7; k++) panel(nq, F, a + w * 0.09 + k * 0.32, a + w * 0.09 + k * 0.32 + 0.24, 8.3, 9.5, ZU - 0.14, null, C(k % 3 ? '#b9ab94' : '#8f8573')); bare(nq, a + w * 0.5 - 0.09, a + w * 0.5 + 0.09, 7.0, 9.5, ZU + 0.02, ZU + 0.05, C('#d9b43e'), 'flr', 0.9);
    for (const f of [0.27, 0.73]) { bare(nq, a + w * f - 0.55, a + w * f + 0.55, 5.75, 6.3, ZU - 0.11, ZU - 0.1, C('#eee9e2'), 'f'); bare(nq, a + w * f - 0.48, a + w * f + 0.48, 6.08, 6.24, ZU - 0.1, ZU - 0.092, C('#c8322a'), 'f'); } }
  acu(F, U[4] + 2.55, 8.0, ZU + 0.05, Q); acu(F, U[4] + 4.1, 8.02, ZU + 0.05, Q); acu(F, U[4] - 0.75, 4.4, ZU + 0.1);
  { // 6 豐興：三樓一排暗暗的木窗、上面一道鋅板小雨篷、磚紅的柱
    const a = U[5] + 0.23, b = U[6] + 0.01, n = 6; bx(W, a, b, 7.4, 8.05, ZU - 0.2, ZU, warm, 'ftb', 0.95); drips(F, a, b, 7.45, 8.03, ZU + 0.013, warm, 0.55); panel(GL, F, a, b, 8.05, 9.95, ZU - 0.2, null, C('#3a302c')); bare(Q, a, b, 9.2, 9.3, ZU - 0.2, ZU - 0.1, rustD, 'ftd'); bx(W, a, b, 9.93, 9.95, ZU - 0.22, ZU, rust, 'd');
    for (let k = 0; k <= n; k++) { const x = a + (b - a) * k / n; bare(Q, x - 0.05, x + 0.05, 8.05, 9.95, ZU - 0.2, ZU - (k === 3 ? 0 : 0.1), rustD, 'flr'); } for (const k of [1, 4]) bare(nq, a + (b - a) * k / n + 0.1, a + (b - a) * (k + 1) / n - 0.1, 8.1, 9.15, ZU - 0.19, ZU - 0.17, C('#8d7a66'), 'f');
    const m = 20; for (let k = 0; k < m; k++) { const x = a - 0.35 + (b - a + 0.4) * k / m, g = (b - a + 0.4) / m; fan(A, [F.p(x, 9.55, ZU + 1.0), F.p(x + g, 9.55, ZU + 1.0), F.p(x + g, 10.02, ZU), F.p(x, 10.02, ZU)], C('#a9b4b4'), (k % 2 ? 1.08 : 0.84) * (0.92 + 0.12 * rnd())); }
    for (const x of [a, (a + b) / 2, b]) rod(nq, F.p(x, 9.3, ZU), F.p(x, 9.58, ZU + 0.92), 0.02, 0.02, C('#5a5f60'), { seg: 3 }); }
  { // 7 Satinni：整間磚紅的框，三樓窗邊兩台冷氣，中間綠色招牌，二樓一大片綠玻璃
    const a = U[6], b = U[7], p = 0.34; for (const x of [a + p / 2 + 0.02, b - p / 2 - 0.02]) pil(x, FL, 10.98, p, rust, 0.24);
    wall(W, F, a, b, 7.95, 9.95, [{ x0: a + 0.6, x1: a + 2.7, y0: 8.3, y1: 9.75 }, { x0: a + 3.9, x1: b - 0.6, y0: 8.3, y1: 9.75 }], warm, { z: ZU, depth: 0.18 }); win(F, a + 0.6, a + 2.7, 8.3, 9.75, ZU - 0.17, pane, [0.33, 0.67], 0.65); win(F, a + 3.9, b - 0.6, 8.3, 9.75, ZU - 0.17, pane, [], 0.65); for (const y of [8.35, 9.05]) acu(F, a + 2.85, y, ZU, Q);
    bx(W, a, b, 6.95, 7.95, ZU - 0.14, ZU, warm, 'fd'); panel(GL, F, a + p, b - p, 4.55, 6.95, ZU - 0.12, null, C('#6f9c8c')); for (const f of [0, 0.25, 0.5, 0.75, 1]) { const x = a + p + (b - a - 2 * p) * f; bare(Q, x - 0.04, x + 0.04, 4.55, 6.95, ZU - 0.12, ZU - 0.03, alu, 'flr'); } bare(Q, a + p, b - p, 5.05, 5.13, ZU - 0.12, ZU - 0.04, alu, 'ftd'); curtain(F, a + 0.5, b - 0.5, 5.15, 6.9, ZU - 0.12, C('#87ab9c')); bx(W, a, b, HC, 4.55, ZU - 0.12, ZU + 0.06, rust, 'ft'); }
  { // 8 花店樓上兩個小耳朵；9 四台冷氣；10 往外凸的髒灰屋簷
    for (const [x, y, r] of [[U[7] + 1.5, 8.7, 0.42], [U[7] + 2.35, 8.55, 0.3]]) { rod(nq, F.p(x, y - 0.5, ZU), F.p(x, y, ZU + 0.5), 0.025, 0.025, dark, { seg: 3 }); cyl(nq, F, x, ZU + 0.5, r * 0.3, r, y - 0.05, y + 0.12, C('#5b5f61'), { seg: 9, m: 0, top: true, bottom: true }); }
    for (const [x, y] of [[1.55, 7.95], [5.1, 7.95], [0.35, 4.45], [2.75, 4.5]]) acu(F, U[8] + x, y, ZU + 0.05, y > 7 ? Q : nq); acu(F, U[9] + 0.3, 5.2, ZU); acu(F, U[10] - 1.2, 5.75, ZU, Q);
    bx(O, U[9] + 0.05, U[10], 9.9, 10.95, ZU, ZU + 0.6, last, 'lrtd', 0.75); drips(F, U[9] + 0.05, U[10], 9.9, 10.95, ZU + 0.6, last, 0.2, 0.36); bx(O, U[9] + 0.05, U[10], 7.35, 7.65, ZU, ZU + 0.45, last, 'lrtd', 0.75); drips(F, U[9] + 0.05, U[10], 7.35, 7.65, ZU + 0.45, last, 0.4, 0.4);
    for (const f of [0.27, 0.73]) for (let k = 0; k < 6; k++) { const c = U[9] + (U[10] - U[9]) * f, x = c - 0.8 + k * 0.32; bare(nq, x - 0.015, x + 0.015, F2[0], F2[1], ZU + 0.02, ZU + 0.04, dark, 'f'); } }
  for (const [x, art] of [[U[9] + 1.1, '#efc01e'], [U[9] + 3.7, 'my']]) kit.flags.add({ at: F.p(x, 4.55, ZU + 0.02), dir: [F.nx * 0.5, 0.86, F.nz * 0.5], len: 1.7, h: 0.56, w: 1.0, art, pole: '#8d9294' });   // 10 樓上斜插兩支旗（2026-02 街景）
  { const p = [U[4] - 0.4, ZU - 0.9], y = TOP + 1.5; rod(nq, F.p(p[0], RF, p[1]), F.p(p[0], y, p[1]), 0.025, 0.02, zinc, { seg: 3 }); rod(nq, F.p(p[0] - 0.7, y, p[1] - 0.3), F.p(p[0] + 0.7, y, p[1] + 0.3), 0.015, 0.015, zinc, { seg: 3 }); for (let i = -2; i <= 2; i++) rod(nq, F.p(p[0] + i * 0.28 - 0.1, y, p[1] + i * 0.12 + 0.3), F.p(p[0] + i * 0.28 + 0.1, y, p[1] + i * 0.12 - 0.3), 0.01, 0.01, zinc, { seg: 3 }); } // 電視天線

  // ================================================================ 雨庇：水泥薄板，前緣立一塊招牌
  const px = 64, sans = '"Barlow Condensed", "Arial Narrow", sans-serif', hei = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif', song = '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", serif';
  const art = (w, h, bg, items) => kit.art(w * px, h * px, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.textBaseline = 'middle'; g.textAlign = 'center'; for (const [t, x, y, s, col, f = sans, wt = 700, sx = 1] of items) { g.fillStyle = col; g.save(); g.translate(w * x, h * y); g.scale(sx, 1); g.font = `${wt} ${h * s}px ${f}`; g.fillText(t, 0, 0); g.restore(); } });
  const slab = (a, b, z, y, col, k = 0.95) => { bx(W, a, b, y, y + 0.16, ZU, z, col, 'lrtd', k); drips(F, a, b, y, y + 0.16, z, col, 0.35, 0.6); };
  const board = (a, b, y0, y1, z, edge, uv) => { bare(Q, a, b, y0, y1, z - 0.12, z, C(edge), 'blrtd'); panel(S, F, a, b, y0, y1, z, uv); for (const x of [a + 0.5, b - 0.5]) rod(nq, F.p(x, y1 - 0.1, z - 0.12), F.p(x, y1 + 0.35, ZU), 0.016, 0.016, zinc, { seg: 3 }); };
  slab(U[3], U[4], -0.45, HC, ledge); board(U[3] + 0.2, U[4] - 0.55, 3.95, 5.0, -0.45, '#b9b78f', art(5.75, 1.05, '#c6c6ae', [["DE' MINAS CAFE", 0.5, 0.54, 0.74, '#3e4a3a', sans, 700, 1.3]]));
  slab(U[4], U[5], -0.25, HC + 0.05, ledge); board(U[4] + 0.1, U[5] - 0.1, 3.98, 5.4, -0.25, '#1f2c52', art(6.3, 1.42, '#1f2c52', [['明明旅游有限公司', 0.5, 0.2, 0.25, '#8fc06a', hei], ['MING MING', 0.5, 0.5, 0.36, '#e9dfa6', sans, 700, 1.5], ['TRAVEL SERVICES SDN BHD', 0.5, 0.8, 0.19, '#f2f0ea', sans, 700, 1.4]]));
  slab(U[5], U[6], -0.35, HC, rust, 0.9); board(U[5] + 0.5, U[6] - 0.3, 3.92, 5.0, -0.35, '#dcdcd6', art(5.7, 1.08, '#f0f0ec', [['豐興茶室', 0.5, 0.29, 0.42, '#c8322a', song], ['HON HIN CAFE', 0.5, 0.74, 0.44, '#26282a', sans, 700, 1.25]]));
  slab(U[6], U[7], -0.6, HC + 0.05, rust, 0.9); bare(Q, U[6] + 0.38, U[7] - 0.38, 7.0, 7.92, ZU, ZU + 0.16, C('#1c6b50'), 'lrtd'); panel(S, F, U[6] + 0.38, U[7] - 0.38, 7.0, 7.92, ZU + 0.16, art(4.75, 0.92, '#1c5c47', [['SATINNI', 0.45, 0.54, 0.8, '#e8ece8', '"Times New Roman", "Noto Serif", serif', 700, 1.25]]));
  slab(U[7], U[8], -0.3, HC, ledge); board(U[7] + 0.05, U[8] + 0.15, 3.92, 5.0, -0.3, '#d9b660', art(6.4, 1.08, '#eac97a', [['花店', 0.075, 0.5, 0.36, '#c23a4e', song], ['ADEN', 0.275, 0.48, 0.54, '#c23a4e', 'Georgia, "Times New Roman", "Noto Serif", serif', 700, 1.05], ['House of Flowers', 0.68, 0.5, 0.4, '#c23a4e', 'Georgia, "Times New Roman", "Noto Serif", serif', 700, 0.95]]));
  slab(U[8], U[9], -0.4, HC + 0.05, ledge); board(U[8] + 2.6, U[8] + 5.3, 4.05, 5.15, -0.2, '#26367e', art(2.7, 1.1, '#26367e', [['GAMOR', 0.5, 0.42, 0.62, '#ffffff', sans, 700, 1.3], ['BARBER SHOP', 0.5, 0.82, 0.24, '#f0c8c4', sans, 700, 1.3]])); bare(Q, U[8] + 2.6, U[8] + 5.3, 3.95, 4.05, -0.3, -0.2, C('#c8322a'), 'flrd');
  slab(U[9], X1, -0.5, HC, last); bx(O, U[9] + 0.1, X1, 3.9, 4.7, -0.7, -0.52, last, 'lrtbd', 0.8); drips(F, U[9] + 0.1, X1, 3.95, 4.7, -0.52, C('#a9b0b0'), 0.35, 0.42);

  // ================================================================ 一樓：地板、柱子、店面
  FT.quad(F.p(X0, FL, ZF), F.p(X1, FL, ZF), F.p(X1, FL, ZI), F.p(X0, FL, ZI), [X0 / 2.4, 0, X1 / 2.4, (ZF - ZI) / 2.4], C('#b9b3ac')); bx(W, X0, X1, -1, FL, ZI, ZF, C('#a9a69d'), 'flr'); site.floor(X0, X1, ZI, ZF, F);
  fan(W, [F.p(X0, HC, ZI - 0.02), F.p(X1, HC, ZI - 0.02), F.p(X1, HC, ZU + 0.02), F.p(X0, HC, ZU + 0.02)], warm, 0.6); bx(W, U[3], X1, HC - 0.02, HC + 0.12, ZU - 0.02, ZU + 0.03, warm, 'fd', 0.8); // 店面頂上的封板
  const pcol = [bank, bank, bank, bank, warm, rust, null, null, aden, gamor, last]; // 柱子（第 7 間的兩根已經畫了）
  for (let i = 0; i <= 10; i++) { const w = 0.25, c = i === 0 ? X0 + w : i === 10 ? X1 - w : U[i]; if (pcol[i]) bx(W, c - w, c + w, FL, HC, ZI, ZU + 0.03, pcol[i], 'flr'); }
  const [fx, fy] = [(a, b, col, k = 0.95, y = 3.1) => { wall(W, F, a, b, 0, HC, [{ x0: a + 0.25, x1: b - 0.25, y0: FL, y1: y }], col, { z: ZI, depth: 0.2, k }); return [a + 0.25, b - 0.25]; }, ZI - 0.18]; // 整面開口的店面
  const glassFront = (a, b, y0, y1, n, col, fr = alu, tr = 2.45) => { panel(GL, F, a, b, y0, y1, fy, null, col); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; bare(Q, x - 0.035, x + 0.035, y0, y1, fy, fy + 0.09, fr, 'flr'); } if (tr) bare(Q, a, b, tr, tr + 0.07, fy, fy + 0.08, fr, 'ftd'); bare(nq, a, b, y0, y0 + 0.08, fy, fy + 0.08, fr, 'ft'); };
  const poster = (x, y, w, h, c1, c2, c3) => { bare(nq, x, x + w, y, y + h, fy + 0.01, fy + 0.03, C(c1), 'f'); bare(nq, x + w * 0.1, x + w * 0.9, y + h * 0.5, y + h * 0.9, fy + 0.03, fy + 0.037, C(c2), 'f'); bare(nq, x + w * 0.1, x + w * 0.65, y + h * 0.14, y + h * 0.3, fy + 0.03, fy + 0.037, C(c3), 'f'); };
  const shutter = (a, b, y0, y1, col, n = 11) => { const h = (y1 - y0) / n; panel(Q, F, a, b, y0, y1, fy + 0.03, null, col, 0.6); for (let i = 0; i < n; i++) { const y = y0 + h * i; fan(Q, [F.p(a, y, fy + 0.1), F.p(b, y, fy + 0.1), F.p(b, y + h, fy + 0.05), F.p(a, y + h, fy + 0.05)], col, 1 - (i % 2) * 0.09); } };
  const gate = (a, b, y1, col) => { const n = Math.max(1, Math.round((b - a) / 1.1)); panel(Q, F, a, b, FL, y1, fy - 0.03, null, dark); for (let i = 0; i < n; i++) panel(L, F, a + (b - a) * i / n, a + (b - a) * (i + 1) / n, FL, y1, fy, partUV(PARTS.GATE), col); }; // 摺疊鐵門
  const redC = C(redHex);
  { // 1～3 銀行：白框玻璃大門、紅色燈箱、深色玻璃；最右邊是上樓的小門
    let [a, b] = fx(U[0], U[1], bank); glassFront(a, b, FL, 3.1, 4, C('#8fa6a6')); const dx = (a + b) / 2; for (const s of [-0.12, 0.12]) bare(nq, dx + s - 0.02, dx + s + 0.02, 0.95, 1.6, fy + 0.06, fy + 0.13, alu, 'flr'); bare(Q, a, b, 1.25, 1.42, fy + 0.01, fy + 0.025, redC, 'f'); bare(Q, a + 0.1, a + 1.7, 3.15, 3.5, ZI, ZI + 0.12, redC, 'flrtd');
    [a, b] = fx(U[1], U[2], bank); glassFront(a, b, FL, 3.1, 4, C('#59676a')); bare(Q, a, b, 1.25, 1.42, fy + 0.01, fy + 0.025, redC, 'f'); poster(a + 2.6, 1.0, 1.0, 1.6, '#c8202a', '#f2ece4', '#f2ece4'); poster(a + 0.25, 1.1, 0.8, 1.2, '#f2ece4', '#c8202a', '#7c8488'); bare(Q, a + 1.6, a + 3.4, 3.2, 3.5, ZI, ZI + 0.05, C('#f2efe9'), 'flrtd');
    [a, b] = fx(U[2], U[3], bank); glassFront(a, b - 1.35, FL, 3.1, 3, C('#59676a')); poster(a + 0.4, 1.0, 1.0, 1.6, '#c8202a', '#f2ece4', '#f2ece4'); bare(W, b - 1.36, b - 1.05, FL, 3.1, fy, ZI + 0.01, bank, 'flr'); panel(Q, F, b - 1.05, b, FL, 3.1, fy, null, dark); bare(nq, b - 1.0, b - 0.05, 2.5, 3.05, fy + 0.02, fy + 0.05, C('#1f1f22'), 'f'); bare(nq, b - 0.9, b - 0.2, 2.75, 2.82, fy + 0.05, fy + 0.055, C('#e8e8e8'), 'f'); }
  { // 4 灰鐵捲門、紅黃的菜色橫布條（照片換成色塊）
    const [a, b] = fx(U[3], U[4], bank); shutter(a + 1.5, b, FL, 3.1, C('#a5a9a8')); shutter(a, a + 1.25, FL, 3.1, C('#b3b6b4')); bx(W, a + 1.25, a + 1.5, FL, 3.1, fy, ZI + 0.01, bank, 'flr'); const y = 2.35, z = ZU + 0.3;
    bare(Q, a, a + 1.4, y, y + 1.15, z, z + 0.03, C('#c23a22'), 'fblrtd'); bare(Q, a + 1.42, b, y, y + 1.15, z, z + 0.03, C('#edc234'), 'fblrtd'); bare(nq, a + 2.0, b - 1.2, y + 0.72, y + 1.0, z + 0.03, z + 0.04, C('#b02a24'), 'f'); disc(nq, F, b - 0.55, y + 0.75, 0.3, z + 0.045, C('#c8322a'), { seg: 9 });
    for (let k = 0; k < 6; k++) { disc(nq, F, a + 1.8 + k * 0.66, y + 0.34, 0.27, z + 0.04 + (k % 2) * 0.006, C('#f6f1e6'), { seg: 8 }); disc(nq, F, a + 1.8 + k * 0.66, y + 0.35, 0.18, z + 0.055 + (k % 2) * 0.006, C(['#c8642a', '#7a9a3a', '#b0482e'][k % 3]), { seg: 7 }); } disc(nq, F, a + 0.65, y + 0.5, 0.4, z + 0.04, C('#e8a83a'), { seg: 9 }); }
  { // 5 旅行社：左邊鐵柵、綠白的小招牌、玻璃門和藍色窗簾
    const [a, b] = fx(U[4], U[5], warm, 0.95, 2.95); gate(a, a + 1.2, 2.95, C('#a8a8a2')); bx(W, a + 1.2, a + 1.5, FL, 2.95, fy, ZI + 0.01, warm, 'flr'); glassFront(a + 1.5, b, FL, 2.95, 4, C('#5f757c'), alu, 0); curtain(F, a + 1.6, a + 2.5, 0.3, 2.9, fy, C('#6f9cc0')); curtain(F, b - 1.05, b - 0.1, 0.3, 2.9, fy, C('#6f9cc0'));
    bare(Q, a + 1.5, b, 2.98, 3.68, ZI, ZI + 0.14, C('#f0f2ee'), 'lrtd'); panel(S, F, a + 1.5, b, 2.98, 3.68, ZI + 0.14, art(4.5, 0.7, '#f0f2ee', [['MING MING TRAVEL', 0.5, 0.54, 0.66, '#3a8a3e', sans, 700, 1.25]])); }
  { // 6 茶室：褐色竹簾捲到一半、裡面暗暗的，看得到圓桌紅椅；右邊摺疊鐵門
    const [a, b] = fx(U[5], U[6], warm), m = a + 3.7, bam = C('#8a6a44'), zb = fy - 1.7; for (const [y0, y1, z, c, k] of [[FL, 1.4, zb, '#b9cbbf', 0.42], [1.4, 3.1, zb, '#cfc6ae', 0.36]]) panel(Q, F, a, m, y0, y1, z, null, C(c), k);
    fan(Q, [F.p(a, FL, ZI - 0.2), F.p(m, FL, ZI - 0.2), F.p(m, FL, zb), F.p(a, FL, zb)], C('#8b8378'), 0.6); fan(Q, [F.p(a, FL, ZI - 0.2), F.p(a, FL, zb), F.p(a, 3.1, zb), F.p(a, 3.1, ZI - 0.2)], C('#cfc6ae'), 0.34); fan(Q, [F.p(m, FL, zb), F.p(m, FL, ZI - 0.2), F.p(m, 3.1, ZI - 0.2), F.p(m, 3.1, zb)], C('#cfc6ae'), 0.34); fan(Q, [F.p(a, 3.1, zb), F.p(m, 3.1, zb), F.p(m, 3.1, ZI - 0.2), F.p(a, 3.1, ZI - 0.2)], C('#cfc6ae'), 0.25);
    for (let k = 0; k < 9; k++) { const y = 1.95 + k * 0.128; bare(Q, a, m, y, y + 0.118, fy + 0.1, fy + 0.13, bam, 'fd', 0.8 + 0.25 * rnd()); } gate(m + 0.15, b, 3.1, C('#a08a72')); bare(Q, m, m + 0.15, FL, 3.1, fy, ZI, rustD, 'flr');
    for (const [x, z] of [[a + 0.95, fy - 0.75], [a + 2.7, fy - 0.8]]) { cyl(nq, F, x, z, 0.42, 0.42, 0.86, 0.9, C('#e9e4da'), { seg: 8, m: 0, top: true }); cyl(nq, F, x, z, 0.06, 0.2, FL, 0.86, C('#4a4038'), { seg: 4, m: 0 }); for (let k = 0; k < 3; k++) { const t = 0.6 + k * 2.09; cyl(nq, F, x + Math.cos(t) * 0.62, z + Math.sin(t) * 0.62, 0.16, 0.13, FL, 0.6, C('#b8322a'), { seg: 5, m: 0, top: true }); } } }
  { const [a, b] = fx(U[6], U[7], rust, 0.95, 3.2); gate(a, b, 3.2, C('#6a6d6e')); } // 7 深灰摺疊鐵門
  { // 8 花店：紅木門、紅框玻璃櫥窗、門口一桶一桶的花
    const [a, b] = fx(U[7], U[8], aden), wd = C('#8e3a2a'), m = a + 2.6; bare(Q, a, b, 2.75, 3.1, fy, ZI - 0.02, wd, 'fd'); glassFront(m, b - 1.3, FL, 2.75, 3, C('#6a4a48'), wd, 0); for (let k = 0; k < 5; k++) bare(nq, m + 0.15 + k * 0.42, m + 0.45 + k * 0.42, 0.7 + (k % 3) * 0.3, 1.5 + (k % 2) * 0.4, fy + 0.012, fy + 0.03, C(['#c8323a', '#e8b0b8', '#d85a4a'][k % 3]), 'f');
    panel(Q, F, a, m, FL, 2.75, fy, null, wd, 0.7); for (const x of [a + 0.15, a + 1.4]) { bare(Q, x, x + 1.05, FL, 2.65, fy, fy + 0.06, wd, 'flr'); bare(nq, x + 0.15, x + 0.9, 1.3, 2.45, fy + 0.06, fy + 0.066, C('#5a2a22'), 'f'); } gate(b - 1.3, b, 2.75, C('#b9b4aa'));
    [['#d8557a', 2.75], ['#f0d04a', 3.2], ['#e08ab0', 3.7], ['#c23a3a', 4.2]].forEach(([c, x], i) => { const z = ZI + 0.28 + (i % 2) * 0.14, h = FL + 0.36 + (i % 3) * 0.08; cyl(nq, F, a + x, z, 0.12, 0.16, FL, h, C('#8d9a96'), { seg: 5, m: 0 }); for (let k = 0; k < 4; k++) { const t = k * 1.57 + i, r = 0.12, X = a + x + Math.cos(t) * r, Y = z + Math.sin(t) * r; fan(site.N('awn'), [F.p(X - 0.1, h + 0.04, Y + 0.03), F.p(X + 0.1, h + 0.06, Y + 0.03), F.p(X + 0.02, h + 0.3, Y - 0.03)], C(k === 2 ? '#4f7a3a' : c)); } }); }
  { // 9 理髮店：玻璃店面，上緣紅白藍的斜條紋
    const [a, b] = fx(U[8], U[9], gamor); glassFront(a, b, FL, 3.1, 5, C('#3a4448'), C('#d5dadb'), 0); bare(Q, a, b, 2.7, 3.55, ZU + 0.02, ZU + 0.08, C('#f2f2f0'), 'flrd'); const n = 14, g = (b - a) / n; for (let i = 0; i < n; i++) if (i % 2 === 0) { const x = a + g * i; fan(Q, [F.p(x, 2.7, ZU + 0.095), F.p(x + g * 0.9, 2.7, ZU + 0.095), F.p(Math.min(b, x + g * 1.9), 3.55, ZU + 0.095), F.p(x + g, 3.55, ZU + 0.095)], C(i % 4 ? '#c8322a' : '#2a4a9c')); }
    poster(a + 0.3, 1.0, 0.7, 1.0, '#e8e4d8', '#33363a', '#26367e'); for (const x of [a + 2.0, a + 4.2]) { bare(nq, x, x + 0.55, 0.6, 0.72, fy + 0.01, fy + 0.04, C('#c8322a'), 'f'); bare(nq, x + 0.05, x + 0.5, 0.72, 1.4, fy + 0.01, fy + 0.03, C('#c8322a'), 'f'); } }
  { const [a, b] = fx(U[9], X1, last); shutter(a + 1.3, b, FL, 3.1, C('#9fa4a4')); gate(a, a + 1.0, 3.1, C('#8d9090')); bx(W, a + 1.0, a + 1.3, FL, 3.1, fy, ZI + 0.01, last, 'flr'); } // 10 灰鐵捲門
  bx(W, X0, X0 + 0.2, 0, HC, ZI, ZU, bank, 'r', 0.9); bx(W, X1 - 0.2, X1, 0, HC, ZI, ZU, last, 'r', 0.9);

  // ================================================================ 後面（北邊的小巷）、東邊
  { const G = back.G, col = [bank, bank, rear, bank, rear, paint('#cdbfb0', 1.25), rear, aden, gamor, last], tops = [10.7, 10.7, 10.7, 10.7, 10.4, 10.2, 10.2, 10.5, 10.5, 10.6]; // 從北邊看：x 由東往西
    for (let i = 0; i < 10; i++) {
      const a = X1 - U[i + 1], b = X1 - U[i], w = b - a, c = col[i], top = tops[i], ww = i % 3 ? 1.3 : 1.7, hs = (y0, y1) => [0.28, 0.74].map((f) => ({ x0: a + w * f - ww / 2, x1: a + w * f + ww / 2, y0, y1 }));
      const lo = [{ x0: a + 0.8, x1: a + 1.8, y0: 0, y1: 2.4 }, { x0: a + 2.9, x1: a + 4.4, y0: 1.7, y1: 2.8 }], m1 = hs(5.2, 6.4), m2 = hs(8.3, 9.4);
      wall(W, G, a, b, -1, 4, lo, c, { k: 0.9, depth: 0.15 }); wall(W, G, a, b, 4, 7.4, m1, c, { k: 0.93, depth: 0.15 }); wall(W, G, a, b, 7.4, top, m2, c, { k: 0.93, depth: 0.15 });
      panel(L, G, lo[0].x0, lo[0].x1, 0, 2.4, -0.13, partUV(PARTS.LOUVRE), C(['#6d7a80', '#7a5a44', '#58695c'][i % 3])); for (const h of [lo[1], ...m1, ...m2]) win(G, h.x0, h.x1, h.y0, h.y1, -0.14, i % 2 ? pane : C('#5f7276'), [0.5], 0, alu, 0.05);
      drips(G, a + 0.01, b - 0.01, top - 0.8, top, 0.013, shade(c, 0.93), 0.4, 0.6); G.box(O, a, b, top, top + 0.06, -0.24, 0.04, ledge, 'fblrt', 3, 0.7); G.box(W, a, b, 9.8, top, -0.22, -0.2, c, 'b', 3, 0.9); G.box(O, a, b, 7.3, 7.45, 0, 0.09, ledge, 'ftd', 3, 0.75);
      acu(G, a + 2.5, i % 2 ? 7.55 : 4.2, 0); rod(nq, G.p(a + 0.15, 0, 0.09), G.p(a + 0.15, top - 0.2, 0.09), 0.055, 0.055, C('#a7a59d'), { seg: 4 });
    } }
  { const G = right.G, w = right.w, hs = (y0, y1) => [6.2, 13.2].map((c) => ({ x0: c - 0.9, x1: c + 0.9, y0, y1 })), T1 = 11.7; // 東邊：素白的高牆，比前面的屋簷高一截
    G.box(W, -0.05, 0.4, HC, T1, -0.35, 0.0, last, 'fbl', 3, 0.95);
    wall(W, G, 0, w, -1, 4, [], last, { k: 0.92 }); for (const [a, b, y0, y1] of [[4, 7.4, 5.2, 6.4], [7.4, T1, 8.3, 9.4]]) { const q = hs(y0, y1); wall(W, G, 0, w, a, b, q, last, { k: 0.95, depth: 0.16 }); for (const h of q) { win(G, h.x0, h.x1, h.y0, h.y1, -0.15, C('#5f7276')); G.box(nw, h.x0 - 0.1, h.x1 + 0.1, h.y1 + 0.03, h.y1 + 0.12, 0, 0.35, last, 'flrtd', 0); } }
    G.box(O, 0, w, T1, T1 + 0.07, -0.35, 0.05, ledge, 'fblrt', 3, 0.75); G.box(W, 0, w, 9.8, T1, -0.35, -0.3, last, 'blr', 3, 0.9); drips(G, 0.02, w - 0.02, 10.2, T1, 0.013, last, 0.38, 0.6); drips(G, 0.02, w - 0.02, 6.5, 7.3, 0.013, last, 0.7, 0.7); G.box(O, 0, w, 7.3, 7.42, 0, 0.08, ledge, 'ftd', 3, 0.8); acu(G, 3.4, 4.9, 0, Q); acu(G, 9.6, 8.0, 0, Q); }

  // ================================================================ 屋頂（顏色照衛星圖）
  const gable = (x0, x1, z0, z1, y, h, c, c2 = c) => { // 屋脊沿 x；z0 北、z1 南
    const m = (z0 + z1) / 2, n = Math.max(1, Math.round((x1 - x0) / 3)); for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, k = 0.94 + 0.12 * rnd(); fan(A, [F.p(a, y, z1), F.p(b, y, z1), F.p(b, y + h, m), F.p(a, y + h, m)], c, k); fan(A, [F.p(b, y, z0), F.p(a, y, z0), F.p(a, y + h, m), F.p(b, y + h, m)], c2, k * 0.92); }
    for (const x of [x0, x1]) fan(A, [F.p(x, y, z1), F.p(x, y, z0), F.p(x, y + h, m)], c, 0.7);
  };
  { const zn = ZB + 0.22, zs = ZU - 0.2, z = (b) => ZB + xw(b), be = C('#a39c90'), bd = C('#8f897f'), X = X0 + 0.22; // 銀行：兩條屋脊，對著頭牆的兩個山牆
    const two = (a, b, m) => { for (const [s0, s1, m0] of [[zn, m, z(2)], [m, zs, z(6)]]) { const y = RF, h = 1.7; for (let i = 0; i < 4; i++) { const p = a + (b - a) * i / 4, q = a + (b - a) * (i + 1) / 4, k = 0.95 + 0.1 * rnd(); fan(A, [F.p(p, y, s1), F.p(q, y, s1), F.p(q, y + h, m0), F.p(p, y + h, m0)], bd, k); fan(A, [F.p(q, y, s0), F.p(p, y, s0), F.p(p, y + h, m0), F.p(q, y + h, m0)], be, k); } fan(A, [F.p(b, y, s1), F.p(b, y, s0), F.p(b, y + h, m0)], bd, 0.7); } };
    two(X, U[3], z(4)); bare(A, U[2] - 0.6, U[2] + 1.8, RF + 0.7, RF + 1.3, z(4) - 3.6, z(4) - 1.4, C('#cfd2d0'), 'fblrt');
    gable(U[3], U[4], zn, zs, RF, 0.95, C('#a9b4b5'), C('#b4bec0')); gable(U[4], U[6], zn, zs, 9.9, 1.15, C('#81402f'), C('#874536')); bx(Q, U[5] - 1, U[6] - 0.3, 10.5, 11.7, -14.2, -10.4, C('#6a352c'), 'fblr'); gable(U[5] - 1.1, U[6] - 0.2, -14.4, -10.2, 11.65, 0.45, C('#74392e'));
    gable(U[6], U[7], zn, zs, 9.9, 0.8, C('#6d4640'), C('#5b4644')); gable(U[7], U[8], zn, zs, 9.9, 0.95, C('#8d9288'), C('#7d3e32')); gable(U[8], X1 - 0.35, zn, zs, 9.9, 0.7, C('#7f8d90'), C('#84929a')); }
  for (const [x, z] of [[U[7] + 1.5, -6], [U[9] + 1.5, -16], [U[3] + 2.6, -17]]) { cyl(Q, F, x, z, 0.62, 0.62, 10.1, 11.8, C('#c9ccc6'), { seg: 9, m: 0 }); cyl(Q, F, x, z, 0.65, 0.15, 11.8, 12.0, C('#b9bcb6'), { seg: 9, m: 0, top: true }); }

  // ================================================================ 碰撞：店面線後面全部實心
  site.solid(X0, X1, ZB, ZU, undefined, undefined, F);
}
