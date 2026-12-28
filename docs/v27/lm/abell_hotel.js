// Abell Hotel（Jalan Abell／Jalan Tunku Abdul Rahman 路口）：六層的方盒子，西北角斜切一面。
// 灰石壁柱（一道一道的石縫）把牆面分成一間一間，中間是白框、綠玻璃的直長窗；柱子到三樓頂有一圈深灰的柱帽，再上去變細；頂上深灰簷口＋很厚的白色女兒牆。
// 正面（北）兩座大門各由一對粗柱夾著，上面一塊灰石牌子掛金色大圓盤，再上去是一對一對的白色細壁柱；門上有往外彎的白色陽台板。斜切角底下也是一座門。
// 東面整片素牆，上半截原本是廣告，換成自己設計的菱格（pua 織布那種）花紋。
// 參考：/home/claude/refs/landmarks/abell_hotel_sv1.jpg、sv2.jpg（兩張都拿來驗收）。平面和高度是用兩張街景的相機位置反算的。
//
// 平面直接用資料座標 [東, 北]（不吃場地的方向）；y 從場地地面算起。北牆的 x 從東北角往西量、西牆從（切掉之前的）西北角往南量。
import { C, paint, shade, panel, fan, rod, cyl, disc, Frame, PARTS, partUV } from '../lmkit.js';

// 招牌的字：一筆一筆的折線，字高 1
const GLYPH = {
  A: [0.7, [[0, 0], [0.35, 1], [0.7, 0]], [[0.14, 0.36], [0.56, 0.36]]], B: [0.6, [[0, 0], [0, 1], [0.4, 1], [0.54, 0.88], [0.54, 0.64], [0.4, 0.53], [0, 0.53]], [[0.4, 0.53], [0.6, 0.38], [0.6, 0.14], [0.42, 0], [0, 0]]],
  E: [0.54, [[0.54, 0], [0, 0], [0, 1], [0.54, 1]], [[0, 0.52], [0.44, 0.52]]], L: [0.5, [[0, 1], [0, 0], [0.5, 0]]], H: [0.62, [[0, 0], [0, 1]], [[0.62, 0], [0.62, 1]], [[0, 0.52], [0.62, 0.52]]],
  O: [0.7, [[0.2, 0], [0, 0.22], [0, 0.78], [0.2, 1], [0.5, 1], [0.7, 0.78], [0.7, 0.22], [0.5, 0], [0.2, 0]]], T: [0.62, [[0, 1], [0.62, 1]], [[0.31, 1], [0.31, 0]]], ' ': [0.34],
};

export default function build(site, kit) {
  const P = site.K('lwall'), Q = site.K('prop'), GL = site.K('glass'), A = site.K('awn'), S = site.K('lsign'), np = site.N('lwall'), n = site.N('prop'), bush = site.N('partsA');
  const u0 = [P, np].map((B) => B.u.length); // 蓋完再把灰泥貼圖放大（素面才不會像大理石）
  const stone = paint('#69738b', 1.2), stoneD = paint('#586178', 1.1), joint = C('#454b5a'), white = paint('#e0e3e4', 1.3), pale = paint('#c3d2d6', 1.28), cream = paint('#dcddd8', 1.32), plainW = paint('#e2e2dc', 1.5);
  const green = C('#5b8f74'), dark = C('#23282b'), mull = C('#dfe6e2'), gold = C('#d9b44a'), goldD = C('#b98f2c'), roofC = C('#a59a8a'), leaf = C('#7d9468'), shrub = partUV(PARTS.SHRUB), pot = C('#6f5a50'), board = C('#39404d'), steel = C('#aab0b2');
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 高度
  const LO = -1.2, PL = 0.75, GO = 5.25, B1 = 6.3, CAP = 11.7, CT = 12.1, YB = 13.95, TOPW = 21.95, DC = 23.05, TP = 24.5, DK = 22.7;  // 牆腳、台基、一樓開口頂、窗台帶、柱帽底、柱帽頂、五樓窗台帶、牆頂、深灰簷口頂、女兒牆頂、屋頂平台
  const ROW = [[6.3, 9.45], [10.6, 12.95], [14.8, 18.2], [19.2, 21.75]];                                                       // 四排窗
  // ---- 平面：遊戲外框往裡縮一點（簷口、陽台要留在外框裡面），再切掉西北角
  const poly = [[497.9, -267.7], [494, -294.9], [526.6, -309.2], [530.7, -284.5]];                                              // 西北、西南、東南、東北
  const nr = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [(e[1] - s[1]) / l, -(e[0] - s[0]) / l]; };     // 朝外的法線（多邊形逆時針）
  const mitre = (p, n0, n1, d0, d1) => { const k = n0[0] * n1[1] - n0[1] * n1[0]; return Math.abs(k) < 1e-3 ? [p[0] + n1[0] * d1, p[1] + n1[1] * d1] : [p[0] + (d0 * n1[1] - d1 * n0[1]) / k, p[1] + (d1 * n0[0] - d0 * n1[0]) / k]; };
  const grow = (p, d) => p.map((q, i) => { const m = p.length, D = (j) => (Array.isArray(d) ? d[j] : d); return mitre(q, nr(p[(i + m - 1) % m], q), nr(q, p[(i + 1) % m]), D((i + m - 1) % m), D(i)); });
  const [NW, SW, SE, NE] = grow(poly, [-0.85, -0.82, -0.9, -0.85]);
  const F = new Frame(0, 0, 1, 0, 0, 1);
  const E = (a, b) => { const dx = b[0] - a[0], dz = a[1] - b[1], w = Math.hypot(dx, dz), tx = dx / w, tz = dz / w; return { w, a, b, G: new Frame(a[0], -a[1], tx, tz, -tz, tx), at: (x) => [a[0] + dx * x / w, a[1] - dz * x / w] }; };
  const N = E(NE, NW), W = E(NW, SW), SO = E(SW, SE), EA = E(SE, NE), CUT = 3.35;
  const PA = N.at(N.w - CUT), PB = W.at(CUT), H = E(PA, PB), body = [PA, PB, SW, SE, NE];

  // ---- 小工具
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const flat = (B, pts, y, col, k = 1) => fan(B, pts.map((p) => F.p(p[0], y, -p[1])), col, k, pts.map((p) => [p[0] / 3, p[1] / 3]));
  // 沿著一條折線（牆面上的點，從外面看由左到右）凸出來的一條：z0 → z1，y0 → y1。轉角自動接好。faces：f 前 t 上 d 下 e 兩端；closed = 繞一圈
  const strip = (B, pts, z0, z1, y0, y1, col, faces = 'fe', closed = false, k = 1) => {
    const m = pts.length, off = (d) => pts.map((q, i) => { const n1 = nr(q, pts[(i + 1) % m]), n0 = nr(pts[(i + m - 1) % m], q), a = !closed && i === 0 ? n1 : n0, b = !closed && i === m - 1 ? n0 : n1; return mitre(q, a, b, d, d); });
    const I = off(z0), O = off(z1), v = (p, y) => F.p(p[0], y, -p[1]);
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const j = (i + 1) % m;
      if (faces.includes('f')) fan(B, [v(O[i], y0), v(O[j], y0), v(O[j], y1), v(O[i], y1)], col, k);
      if (faces.includes('t')) fan(B, [v(O[i], y1), v(O[j], y1), v(I[j], y1), v(I[i], y1)], col, k);
      if (faces.includes('d')) fan(B, [v(I[i], y0), v(I[j], y0), v(O[j], y0), v(O[i], y0)], col, k * 0.55);
    }
    if (faces.includes('e') && !closed) { fan(B, [v(I[0], y0), v(O[0], y0), v(O[0], y1), v(I[0], y1)], col, k * 0.88); const j = m - 1; fan(B, [v(O[j], y0), v(I[j], y0), v(I[j], y1), v(O[j], y1)], col, k * 0.88); }
    return O;
  };
  const seams = (pts, z, y0, y1, step = 0.78) => { // 石縫：只在近處畫
    const O = pts.map((q, i) => { const a = i ? nr(pts[i - 1], q) : nr(q, pts[1]), b = i < pts.length - 1 ? nr(q, pts[i + 1]) : a; return mitre(q, a, b, z + 0.014, z + 0.014); });
    for (let y = y0; y < y1 - 0.2; y += step) for (let i = 0; i < O.length - 1; i++) fan(n, [[O[i], y], [O[i + 1], y], [O[i + 1], y + 0.05], [O[i], y + 0.05]].map(([p, yy]) => F.p(p[0], yy, -p[1])), joint);
  };
  // 一根灰石柱（pts 可以轉彎）：下半截粗、柱帽、上半截細
  const ZL = 0.42, ZU = 0.26, IN = 1.2;
  const pier = (pts, o = {}) => {
    strip(P, pts, o.in ?? -IN, ZL, LO, CAP, stone, 'fe'); strip(P, pts, 0, ZL + 0.3, CAP, CT, stoneD, 'ftde'); strip(np, pts, ZL, ZL + 0.08, CAP - 0.75, CAP - 0.6, stoneD, 'ftde');
    seams(pts, ZL, 0.6, CAP - 0.8);
    if (!o.low) { strip(P, pts, -0.25, ZU, CT, TOPW, stone, 'fe'); seams(pts, ZU, CT + 0.7, TOPW); }
    strip(P, pts, ZL, ZL + 0.08, LO, PL + 0.35, stoneD, 'fte');
  };
  const sp = (e, a, b) => [e.at(a), e.at(b)];
  // 玻璃：上面亮、下面暗一點，後面拉著綠窗簾；近處加橫的細窗框
  const pane = (G, a, b, y0, y1, z, s = 0) => {
    const k = 0.92 + 0.22 * rnd(a * 3.1 + s, y0); panel(GL, G, a, b, y0, y1, z, null, green, [0.82 * k, 0.82 * k, 1.12 * k, 1.12 * k]);
    for (const t of y1 - y0 > 2.9 ? [0.36, 0.72] : [0.5]) panel(n, G, a, b, y0 + (y1 - y0) * t - 0.025, y0 + (y1 - y0) * t + 0.025, z + 0.02, null, mull);
  };
  // 一間窗：panes = [[x0, x1]…]，rows = 哪幾排。白色直框通到頂，橫的窗間牆往裡一點
  const bay = (e, x0, x1, panes, from = GO, rows = ROW) => {
    const G = e.G, d = -0.2, L = panes[0][0], R = panes[panes.length - 1][1]; let x = x0;
    [...panes, [x1, x1]].forEach(([a, b], i) => { G.box(P, x, a, from, TOPW, d, 0, white, i === 0 ? 'fr' : i === panes.length ? 'fl' : 'flr'); x = b; });
    if (from < B1) G.box(P, x0, x1, GO, B1, d, 0.14, cream, 'ftd');
    if (from < YB) { G.box(P, L, R, ROW[0][1], ROW[1][0], d, -0.1, pale, 'ftd'); G.box(P, L, R, ROW[1][1], YB, d, -0.1, pale, 'fd'); G.box(P, x0, x1, YB, ROW[2][0], d, 0.12, cream, 'ftd'); }
    G.box(P, L, R, ROW[2][1], ROW[3][0], d, -0.1, pale, 'ftd'); G.box(P, L, R, ROW[3][1], TOPW, d, -0.03, white, 'fd');
    for (const [y0, y1] of rows) panes.forEach(([a, b]) => pane(G, a, b, y0, y1, d, x0));
  };
  const cols = (x0, x1, ws, m = 0.12, g = 0.17) => { const t = ws.reduce((s, w) => s + w, 0), u = (x1 - x0 - m * 2 - g * (ws.length - 1)) / t; let x = x0 + m; return ws.map((w) => { const q = [x, x + w * u]; x += w * u + g; return q; }); }; // 照比例分窗
  // 一樓開口：退進去的深色玻璃、台基、天花
  const ground = (e, x0, x1, o = {}) => {
    const G = e.G, z = -IN; panel(GL, G, x0, x1, PL, GO, z, null, dark, 1); const m = o.n || 3;
    for (let i = 0; i < m; i++) { const a = x0 + (x1 - x0) * (i + 0.06) / m, b = x0 + (x1 - x0) * (i + 0.94) / m; panel(GL, G, a, b, PL + 0.1, 3.5, z + 0.03, null, C('#4f6063'), 0.9 + 0.2 * rnd(i, x0)); panel(GL, G, a, b, 3.65, GO - 0.3, z + 0.03, null, C('#39464a')); }
    fan(P, [G.p(x0, GO, z), G.p(x1, GO, z), G.p(x1, GO, 0), G.p(x0, GO, 0)], cream, 0.55);
    G.box(P, x0, x1, LO, PL, z, o.door ? 0.1 : 0.2, stoneD, 'ft');
    if (o.door) { for (let i = 0; i < 3; i++) G.box(np, x0, x1, LO, PL - 0.19 * (i + 1), 0.1, 0.32 + i * 0.22, shade(stone, 1.15), 'ftlr'); for (const s of [0.485, 0.515]) panel(n, G, x0 + (x1 - x0) * s - 0.02, x0 + (x1 - x0) * s + 0.02, 1.6, 2.5, z + 0.08, null, steel); }
    else for (const t of [0.25, 0.75]) { const x = x0 + (x1 - x0) * t; G.box(n, x - 0.75, x + 0.75, PL, PL + 0.42, -0.35, 0.12, pot, 'flrt', 0); for (const [d, z0, z1, h] of [[-0.8, 0.1, -0.35, 1.05], [-0.65, -0.35, 0.15, 1.15], [-0.4, 0.02, -0.02, 1.3]]) bush.quad(G.p(x + d, PL + 0.36, z0), G.p(x - d, PL + 0.36, z1), G.p(x - d, PL + 0.36 + h, z1), G.p(x + d, PL + 0.36 + h, z0), shrub, leaf, [0.8, 0.8, 1.25, 1.25]); }
  };
  // 門上往外彎的白色陽台板
  const balcony = (G, x0, x1, z, r) => {
    const m = 8, cx = (x0 + x1) / 2, hw = (x1 - x0) / 2, p = (i, y) => { const a = Math.PI * (1 - i / m); return G.p(cx + Math.cos(a) * hw, y, z + Math.pow(Math.sin(a), 0.75) * r); }, y0 = GO - 0.05, y1 = B1 + 0.05;
    for (let i = 0; i < m; i++) fan(P, [p(i, y0), p(i + 1, y0), p(i + 1, y1), p(i, y1)], cream);
    const up = [], dn = []; for (let i = 0; i <= m; i++) { up.push(p(i, y1)); dn.push(p(m - i, y0)); } fan(P, up, cream, 0.95); fan(P, dn, cream, 0.55);
    for (let i = 0; i < m; i++) { const q = (j, y, e) => { const a = Math.PI * (1 - j / m); return G.p(cx + Math.cos(a) * (hw + e), y, z + Math.pow(Math.sin(a), 0.75) * r + e); }; fan(np, [q(i, y1 - 0.14, 0.05), q(i + 1, y1 - 0.14, 0.05), q(i + 1, y1 + 0.02, 0.05), q(i, y1 + 0.02, 0.05)], stoneD); }
  };

  // ================================================================ 北面（正面）
  const G = N.G, NL = N.w - CUT; // 斜切角的左邊緣
  const Xa = [6.5, 8.3, 11.75, 13.4], Xb = [21.8, 23.45, 26.75, 28.4], C0 = 16.65, C1 = 18.65, XW = NL - 0.75;
  pier([EA.at(EA.w - 0.9), NE, N.at(1.3)]); pier(sp(N, C0, C1)); for (const X of [Xa, Xb]) { pier(sp(N, X[0], X[1]), { low: true }); pier(sp(N, X[2], X[3]), { low: true }); }
  bay(N, 1.3, Xa[0], cols(1.3, Xa[0], [0.62, 1.15, 1.12, 0.66])); bay(N, Xa[3], C0, cols(Xa[3], C0, [0.55, 1.1, 0.6])); bay(N, C1, Xb[0], cols(C1, Xb[0], [0.55, 1.1, 0.6])); bay(N, Xb[3], XW, cols(Xb[3], XW, [0.9, 0.7]));
  ground(N, 1.3, Xa[0], { n: 3 }); ground(N, Xa[1], Xa[2], { door: true, n: 2 }); ground(N, Xa[3], C0, { n: 2 }); ground(N, C1, Xb[0], { n: 2 }); ground(N, Xb[1], Xb[2], { door: true, n: 2 }); ground(N, Xb[3], XW, { n: 2 });
  for (const [x0, x1, x2, x3] of [Xa, Xb]) { // 大門那一間
    const c = (x1 + x2) / 2, ye = 10.25;
    for (const [a, b] of [[x0, x1], [x2, x3]]) { // 柱帽以上：灰底、一對白色細壁柱
      G.box(P, a, b, CT, TOPW, -0.25, 0, stone, 'flr'); const u = (b - a) / 7; for (const s of [0.9, 4]) { G.box(P, a + u * s, a + u * (s + 2.1), CT, TOPW - 0.5, 0, 0.24, white, 'flr'); G.box(np, a + u * s - 0.06, a + u * (s + 2.1) + 0.06, CT, CT + 0.35, 0, 0.31, white, 'flrt'); G.box(np, a + u * s - 0.06, a + u * (s + 2.1) + 0.06, TOPW - 0.5, TOPW - 0.2, 0, 0.31, stoneD, 'flrtd'); }
    }
    // 二樓小窗＋灰石框、橫樑、金色小盾牌
    const fr = 0.3, ws = cols(x1 + fr, x2 - fr, [0.6, 1.15, 0.6], 0.14, 0.2), wy0 = B1 + 0.1, wy1 = 8.55;
    face(P, G, x1, x2, wy1 + 0.25, ye, stone, 0.05); for (const [a, b] of [[x1, x1 + fr], [x2 - fr, x2]]) face(P, G, a, b, GO, wy1 + 0.25, stone, 0.05); face(P, G, x1 + fr, x2 - fr, GO, wy0, cream, 0.03);
    G.box(P, x1 + fr - 0.02, x2 - fr + 0.02, wy1, wy1 + 0.27, -0.26, 0.12, white, 'ftd'); { let x = x1 + fr; [...ws, [x2 - fr, x2 - fr]].forEach(([a, b]) => { G.box(P, x, a, wy0, wy1, -0.26, 0.03, white, 'flr'); x = b; }); } ws.forEach(([a, b]) => pane(G, a, b, wy0, wy1, -0.26, 5));
    G.box(P, x0 - 0.12, x3 + 0.12, ye, ye + 0.36, 0, ZL + 0.24, stoneD, 'ftdlr');
    G.box(Q, c - 0.3, c + 0.3, 9.15, 9.95, 0.05, 0.2, gold, 'flrtd', 0); G.box(n, c - 0.38, c + 0.38, 9.85, 10.05, 0.05, 0.26, goldD, 'flrtd', 0);
    for (const s of [-1, 1]) for (const t of [0.55, 1.25]) fan(n, [[c + s * t - 0.02, 8.85], [c + s * t + 0.02, 8.85], [c + s * t * 1.25 + 0.02, 10.2], [c + s * t * 1.25 - 0.02, 10.2]].map(([x, y]) => G.p(x, y, 0.065)), joint);
    // 灰石牌子＋金色大圓盤（素面）
    const cy = 12.08, R = 1.42; G.box(P, x1, x2, ye + 0.36, 13.75, -0.05, 0.05, stone, 'f'); G.box(P, x1 + 0.45, x2 - 0.45, 13.75, 14.1, -0.05, 0.05, stone, 'ftlr'); face(P, G, x1, x1 + 0.45, 13.75, 14.1, white); face(P, G, x2 - 0.45, x2, 13.75, 14.1, white);
    G.box(np, x1 + 0.02, x2 - 0.02, 14.06, 14.28, 0, 0.16, stoneD, 'ftdlr');
    const ring = (r0, r1, z0, z1, col, k = 1) => { const m = 20; for (let i = 0; i < m; i++) { const q = (j, r, z) => { const a = Math.PI * 2 * j / m; return G.p(c + Math.cos(a) * r, cy + Math.sin(a) * r, z); }; fan(Q, [q(i, r1, z1), q(i + 1, r1, z1), q(i + 1, r0, z0), q(i, r0, z0)], col, k * (0.88 + 0.16 * Math.sin(Math.PI * 2 * (i + 0.5) / m))); } };
    ring(R, R, 0.05, 0.24, goldD); ring(R, R - 0.2, 0.24, 0.24, gold, 1.12); ring(R - 0.2, R - 0.28, 0.24, 0.17, goldD); disc(Q, G, c, cy, R - 0.28, 0.17, shade(gold, 1.05), { seg: 20 });
    bay(N, x1, x2, cols(x1, x2, [0.55, 1.15, 0.6]), 14.1, [ROW[2], ROW[3]]); G.box(P, x1, x2, 14.1, ROW[2][0], -0.26, 0.1, cream, 'ftd'); balcony(G, x1 + 0.02, x2 - 0.02, 0.06, 0.74);
  }
  { // 正中央：深灰底板上的白色立體字
    const text = 'ABELL HOTEL', h = 0.86, gp = 0.2, tw = 0.08, L = [...text].reduce((s, c) => s + GLYPH[c][0] + gp, -gp) * h, z = 0.8; let x = (C0 + C1) / 2 - L / 2; const y = 13.08, white2 = C('#fbfbf6');
    for (const c of text) {
      for (const ln of GLYPH[c].slice(1)) for (let i = 0; i < ln.length - 1; i++) {
        const p = [x + ln[i][0] * h, y + ln[i][1] * h], q = [x + ln[i + 1][0] * h, y + ln[i + 1][1] * h], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l * tw, uy = (q[1] - p[1]) / l * tw, V = (r, s, d, zz) => G.p(r[0] - uy * s + ux * d, r[1] + ux * s + uy * d, zz);
        fan(Q, [V(p, -1, -0.8, z), V(q, -1, 0.8, z), V(q, 1, 0.8, z), V(p, 1, -0.8, z)], white2, 1.1); fan(n, [V(p, -1, -0.8, z - 0.12), V(q, -1, 0.8, z - 0.12), V(q, -1, 0.8, z), V(p, -1, -0.8, z)], white2, 0.55);
      }
      x += (GLYPH[c][0] + gp) * h;
    }
    const x0 = (C0 + C1) / 2 - L / 2; G.box(GL, x0 - 0.35, x0 + L + 0.35, y - 0.27, y + h + 0.27, ZU + 0.02, z - 0.12, board, 'flrtdb', 0); // 底板
    G.box(GL, 18.9, 22.6, 5.15, 6.45, ZL + 0.02, ZL + 0.2, C('#1f2224'), 'flrtdb', 0); // 素面黑招牌
  }

  // ================================================================ 斜切角
  const h0 = 0.8, h1 = H.w - 0.55;
  pier([N.at(XW), PA, H.at(h0)]); pier([H.at(h1), PB, W.at(CUT + 2.1)]);
  bay(H, h0, h1, cols(h0, h1, [1, 1, 1], 0.12, 0.12)); ground(H, h0, h1, { door: true, n: 2 }); balcony(H.G, h0 + 0.03, h1 - 0.03, 0.15, 0.55);
  { const w = h1 - h0 + 0.1, y0 = ROW[0][1] + 0.02, y1 = ROW[1][0] - 0.02; H.G.box(Q, h0 - 0.05, h1 + 0.05, y0, y1, 0, 0.1, C('#eceeec'), 'flrtd', 0); panel(S, H.G, h0, h1, y0 + 0.05, y1 - 0.05, 0.115, kit.label('ABELL HOTEL', { w: w - 0.1, h: y1 - y0 - 0.1, px: 105, bg: '#f1f2ef', fg: '#3d362c' })); }

  // ================================================================ 西面
  {
    const w0 = CUT + 2.1, X = [w0, 9.35, 11.7, 16.0, 18.2, 22.4]; pier(sp(W, X[1], X[2])); pier(sp(W, X[3], X[4])); pier([W.at(X[5]), SW, SO.at(1.6)], { in: -0.3 });
    bay(W, X[0], X[1], cols(X[0], X[1], [0.6, 1.8, 0.45])); bay(W, X[4], X[5], cols(X[4], X[5], [1, 1, 1])); ground(W, X[0], X[1], { n: 2 });
    const g = W.G; face(P, g, X[4], X[5], LO, GO, cream, -0.1); // 後面那一間一樓是素牆
    face(P, g, X[2], X[3], LO, TOPW, white, -0.02); for (const y of [B1, 10, 14.4, 18.6]) g.box(P, X[2], X[3], y - 0.09, y + 0.09, -0.02, 0.06, cream, 'ftd'); // 素牆一間：幾道樓板線、右邊一排小窗和冷氣
    for (const y of [7.6, 11.4, 15.8, 19.8]) { g.box(n, X[3] - 1.0, X[3] - 0.45, y, y + 1.3, -0.02, 0.03, C('#5a6b68'), 'f', 0); g.box(n, X[3] - 1.75, X[3] - 1.1, y + 0.1, y + 0.65, 0, 0.32, C('#dcdad4'), 'flrtd', 0); }
    g.box(P, X[2], X[3], LO, PL + 0.2, -0.02, 0.08, stoneD, 'ft'); g.box(P, X[4], X[5], LO, PL + 0.2, -0.1, 0.02, stoneD, 'ft'); for (const [x, y] of [[X[4] + 0.9, 2.7], [X[4] + 2.2, 2.7], [X[4] + 0.9, 3.7]]) g.box(n, x, x + 0.85, y, y + 0.65, -0.1, 0.3, C('#dcdad4'), 'flrtd', 0);
  }

  // ================================================================ 南面（後巷）：便宜的整面窗牆
  {
    const g = SO.G, w = SO.w, m = 9, a0 = 1.6, u = (w - a0 - 0.6) / m, cs = Array.from({ length: m }, (_, i) => [a0 + u * i + 0.95, a0 + u * (i + 1) - 0.65]), rows = [[6.9, 8.6], [10.8, 12.5], [15, 16.8], [19.3, 21.1]];
    let x = a0; [...cs, [w, w]].forEach(([a, b], i) => { g.box(P, x, a, LO, TOPW, -0.3, 0, cream, i === 0 ? 'fr' : i === m ? 'fl' : 'flr'); x = b; });
    let y = LO; for (const r of [...rows, [TOPW, TOPW]]) { g.box(P, cs[0][0], cs[m - 1][1], y, r[0], -0.3, -0.05, white, 'ftd'); y = r[1]; }
    cs.forEach(([a, b], i) => panel(GL, g, a, b, 6.5, 21.4, -0.28, null, green, 0.62 + 0.2 * rnd(i, 3)));
    for (const i of [1, 4, 6]) g.box(Q, cs[i][0], cs[i][1], 0.05, 2.5, -0.05, 0.02, C('#6f7376'), 'f', 0); for (const yy of [B1 - 0.2, 14]) g.box(P, a0, w, yy, yy + 0.25, 0, 0.12, stone, 'ftd');
    for (let i = 0; i < m; i += 2) for (const r of [rows[0], rows[2]]) g.box(n, cs[i][1] + 0.3, cs[i][1] + 1.1, r[0], r[0] + 0.6, 0.02, 0.4, C('#dcdad4'), 'flrtd', 0);
  }

  // ================================================================ 東面：素牆；上半截一塊大板子，自己設計的菱格花紋
  {
    const g = EA.G, w = EA.w; face(P, g, 0, w - 0.9, LO, TP - 0.1, plainW);
    const x0 = 1.8, x1 = w - 1.7, y0 = 14.2, y1 = 23.4, z = 0.18, maroon = C('#7a2e2b'), sand = C('#e6d3a8'), ink = C('#3a2622'), ochre = C('#c98a3a'); g.box(Q, x0, x1, y0, y1, 0, z, maroon, 'flrtd', 0);
    const m = 6, u = (x1 - x0 - 0.8) / m, cy = (y0 + y1) / 2, H0 = 2.55, dia = (cx, r, h, zz, col) => fan(Q, [g.p(cx, cy - h, zz), g.p(cx + r, cy, zz), g.p(cx, cy + h, zz), g.p(cx - r, cy, zz)], col);
    for (let i = 0; i < m; i++) { const c = x0 + 0.4 + u * (i + 0.5); dia(c, u * 0.49, H0, z + 0.015, sand); dia(c, u * 0.36, H0 * 0.74, z + 0.03, ink); dia(c, u * 0.24, H0 * 0.5, z + 0.045, ochre); dia(c, u * 0.1, H0 * 0.22, z + 0.06, sand); }
    for (const [ya, s] of [[y0 + 0.35, 1], [y1 - 0.35, -1]]) { g.box(Q, x0 + 0.3, x1 - 0.3, Math.min(ya, ya + 0.12 * s), Math.max(ya, ya + 0.12 * s), z, z + 0.02, sand, 'f', 0); for (let i = 0; i < m * 2; i++) { const a = x0 + 0.4 + u * i / 2, q = [g.p(a + 0.1, ya + 0.3 * s, z + 0.015), g.p(a + u / 2 - 0.1, ya + 0.3 * s, z + 0.015), g.p(a + u / 4, ya + 1.15 * s, z + 0.015)]; fan(Q, s > 0 ? q : q.reverse(), ochre); } }
    for (let i = 0; i < 5; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / 5; rod(n, g.p(x, TP - 0.12, -0.1), g.p(x, TP + 0.5, 0.85), 0.03, 0.03, dark, { seg: 3 }); g.box(n, x - 0.25, x + 0.25, TP + 0.43, TP + 0.55, 0.62, 0.88, dark, 'flrtd', 0); }
  }

  // ================================================================ 簷口、女兒牆、屋頂
  const cor = [EA.at(EA.w - 0.9), NE, PA, PB, SW, SO.at(1.6)]; // 簷口只做北面、斜切角、西面，兩端轉過去一點；東面、南面是素牆
  strip(P, cor, 0, 0.34, TOPW - 0.05, TOPW + 0.55, stone, 'fde'); strip(P, cor, 0, 0.56, TOPW + 0.55, DC, stoneD, 'fdte'); strip(P, cor, 0, 0.4, DC, TP - 0.45, white, 'fe'); strip(P, cor, 0, 0.62, TP - 0.45, TP, white, 'ftde');
  strip(np, cor, 0.4, 0.49, DC + 0.42, DC + 0.55, white, 'ftd'); face(P, SO.G, 1.6, SO.w, TOPW, TP - 0.1, cream);
  const tops = [[EA.at(EA.w - 0.9), NE, N.at(1.35)], sp(N, C0, C1), ...[Xa, Xb].flatMap((X) => [sp(N, X[0] + 0.1, X[1] - 0.1), sp(N, X[2] + 0.1, X[3] - 0.1)]), [N.at(XW), PA, H.at(h0)], [H.at(h1), PB, W.at(CUT + 2.1)], sp(W, 9.4, 11.6), sp(W, 16.1, 18.1), [W.at(22.5), SW, SO.at(1.6)]];
  for (const t of tops) { strip(P, t, 0.3, 0.55, DC, TP - 0.4, white, 'fe'); strip(P, t, 0, 0.78, TP - 0.4, TP + 0.14, white, 'ftde'); strip(P, t, 0.5, 0.7, TOPW + 0.6, DC + 0.05, stoneD, 'ftde'); } // 每根柱子上面簷口凸一塊、高一點
  { // 裡側＋平台
    const I = grow(body, -0.3); for (let i = 0; i < I.length; i++) { const e = E(I[(i + 1) % I.length], I[i]); face(P, e.G, 0, e.w, DK, TP - 0.1, white, 0, 0.78); }
    for (let i = 0; i < I.length; i++) { const j = (i + 1) % I.length; flat(P, [body[i], body[j], I[j], I[i]], TP - 0.1, white); }
    flat(A, I, DK, roofC);
    const at = (x, z) => { const p = N.at(x), k = nr(NE, NW); return [p[0] + k[0] * z, p[1] + k[1] * z]; }, cube = (x0, x1, z0, z1, y1, col, top = col) => { const q = [at(x0, z1), at(x1, z1), at(x1, z0), at(x0, z0)]; q.forEach((p, i) => { const e = E(p, q[(i + 1) % 4]); face(P, e.G, 0, e.w, DK, y1, col); }); flat(A, q, y1, C(top)); };
    cube(-2.5, 1.5, -19, -14, 26.6, cream, '#b9b9b4'); cube(3, 12.5, -22.4, -18.6, 24.2, cream, '#dcdcd6'); cube(15, 24, -22.4, -18.6, 24.2, cream, '#dcdcd6');
    for (const x of [25.4, 28.5]) { const p = at(x, -8.5); cyl(P, new Frame(p[0], -p[1], 1, 0, 0, 1), 0, 0, 1.35, 1.35, DK, DK + 2.3, white, { seg: 10, top: true, k0: 0.85 }); }
  }
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
  site.solidPoly(body);
}
