// SK St. Mary 聖瑪麗小學（Lebuh Wayang 轉進 Jalan McDougall 的轉角）：
// 後面（北）一棟橘黃色大屋頂的兩層長大樓；前面（東南，臨路）是 L 形兩層外走廊教室，灰色斜屋頂伸出來、每層一整排花台，
// 兩翼相接的轉角一塊淺藍色直牆＋白十字；南端山牆藍字校名；前院有淺藍矮柱圍牆、修成圓球的灌木、旗桿。
// 旁邊的風雨操場是另一個檔案（st_mary_hall.js）。
// 參考：/home/claude/refs/landmarks/st_mary_sv1.jpg（驗收：空拍，看屋頂）、sv3（驗收：東面正門）、sv2（南端山牆）、sat。尺寸是用這三張的相機位置反算的。
//
// 平面座標（全檔都用這個，不是場地的局部座標）：原點 = 外框頂點 7（西北角），x 沿長邊往東北（0～55）、z 往東南（0～56.4，朝馬路那一側）。
// 玩家走得到的範圍只到 y = −392（大約橘色屋頂那棟的南牆），前院那一面只當背景看。
import { C, paint, shade, panel, fan, sheet, rod, Frame } from '../lmkit.js';

export default function build(site, kit) {
  const P = site.K('lwall'), Q = site.K('prop'), A = site.K('awn'), S = site.K('lsign');
  const np = site.N('lwall'), n = site.N('prop'), na = site.N('awn');
  const u0 = [P, np].map((B) => B.u.length); // 蓋完把灰泥貼圖放大：素面的油漆牆
  const grey = paint('#b9c2cc', 1.35), greyD = paint('#97a1ac', 1.2), white = paint('#eef0f1', 1.5), pale = paint('#b5cbe4', 1.3), blueW = paint('#a9bdd8', 1.35), conc = paint('#a9abaa', 1.2);
  const orange = C('#c9965a'), cream = C('#b3a99d'), tin = C('#6b7886'), tinD = C('#5d666b'), dark = C('#2b3036'), glass = C('#4d5a63'), louv = C('#c9ced2'), green = C('#4c6f3a'), steel = C('#8d959b');
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 座標和小工具
  const U = [0.898, 0.44], F = new Frame(-262.7, 385.1, U[0], -U[1], U[1], U[0]), LO = -1.5;
  const p3 = (x, y, z) => F.p(x, y, z);
  const E = (a, b) => { // 兩點 [x, z] 之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // 浪板屋頂的一片斜面：a→b 是屋簷、d→c 是屋脊（局部座標，從上面看逆時針），切成一條一條深淺相間
  const slope = (a, b, c, d, col, w = 0.8) => { const m = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / w)); for (let i = 0; i < m; i++) { const q = [lerp(a, b, i / m), lerp(a, b, (i + 1) / m), lerp(d, c, (i + 1) / m), lerp(d, c, i / m)]; fan(A, q.map((p) => p3(...p)), col, i % 2 ? 0.92 : 1.05); } };
  const board = (a, b, h, col, k = 1) => fan(A, [p3(a[0], a[1] - h, a[2]), p3(b[0], b[1] - h, b[2]), p3(...b), p3(...a)], col, k);
  const poly = (B, G, pts, col, k = 1, z = 0) => fan(B, pts.map(([x, y]) => G.p(x, y, z)), col, k, pts.map(([x, y]) => [x / 3, y / 3]));
  const solid = (pts) => pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; site.seg(a[0], a[1], b[0], b[1], undefined, undefined, F); });

  // ================================================================ 橘黃屋頂的長大樓（x 9.5～55、z 0.3～17.5）
  {
    const X0 = 10, X1 = 55, Z0 = 0.3, Z1 = 17.5, RZ = 11.5, RY = 10, nb = 0.29, sb = 0.3, over = 1.3; // 北坡長、南坡短
    const yN = (z) => RY - nb * (RZ - z), yS = (z) => RY - sb * (z - RZ), zN = Z0 - over, zS = Z1 + 0.6, xa = X0 - 0.6, xb = X1 + 1.1, zm = 4.6, xm0 = 22, xm1 = 50.5, XN = 16.2, ZW = 5.2;
    slope([xb, yN(zm), zm], [xa, yN(zm), zm], [xa, RY, RZ], [xb, RY, RZ], orange); slope([xa, yS(zS), zS], [xb, yS(zS), zS], [xb, RY, RZ], [xa, RY, RZ], shade(orange, 0.92));
    slope([xb, yN(zN), zN], [xm1, yN(zN), zN], [xm1, yN(zm), zm], [xb, yN(zm), zm], orange); slope([xm0, yN(-0.4), -0.4], [XN - 0.4, yN(-0.4), -0.4], [XN - 0.4, yN(zm), zm], [xm0, yN(zm), zm], orange); // 西頭那一段屋頂縮進去，底下是空的
    slope([xm1, yN(zN) + 0.12, zN], [xm0, yN(zN) + 0.12, zN], [xm0, yN(zm) + 0.12, zm], [xm1, yN(zm) + 0.12, zm], cream); // 中間補的一長條淺色浪板
    board([xb, yN(zN), zN], [xm0, yN(zN), zN], 0.22, louv, 0.9); board([xa, yS(zS), zS], [xb, yS(zS), zS], 0.22, louv, 0.9);
    board([xb, yS(zS), zS], [xb, RY, RZ], 0.25, white, 0.6); board([xb, RY, RZ], [xb, yN(zN), zN], 0.25, white, 0.6); board([xa, RY, RZ], [xa, yS(zS), zS], 0.25, white, 0.6); board([xa, yN(zm), zm], [xa, RY, RZ], 0.25, white, 0.6); board([XN - 0.4, yN(-0.4), -0.4], [XN - 0.4, yN(zm), zm], 0.22, white, 0.6); board([xm0, yN(-0.4), -0.4], [XN - 0.4, yN(-0.4), -0.4], 0.22, louv, 0.9); board([XN - 0.4, yN(zm), zm], [xa, yN(zm), zm], 0.22, louv, 0.9);
    rod(A, p3(xa, RY + 0.03, RZ), p3(xb, RY + 0.03, RZ), 0.1, 0.1, shade(orange, 0.85), { seg: 4 });
    for (let i = 0; i < 4; i++) { const x = 26 + i * 6.6; F.box(na, x - 0.2, x + 0.2, yN(zm) + 0.1, yN(zm) + 0.6, zm - 0.2, zm + 0.2, tinD, 'fblrt', 0); } // 通風帽
    // 東、西山牆
    for (const s of [1, 0]) {
      const x = s ? X1 : X0, e = s ? E([x, Z1], [x, Z0]) : E([x, Z0], [x, Z1]), G = e.G, X = (z) => (s ? Z1 - z : z - Z0), zf = s ? Z0 : ZW, pr = [[X(zf), LO], [X(Z1), LO], [X(Z1), yS(Z1) - 0.04], [X(RZ), RY - 0.04], [X(zf), yN(zf) - 0.04]];
      poly(P, G, s ? [pr[1], pr[0], pr[4], pr[3], pr[2]] : pr, white, 0.97);
      if (s) { for (const [za, zb, y0, y1] of [[12.2, 16.6, 5.7, 6.7], [12.2, 16.6, 2.3, 3.3]]) for (let i = 0; i < 4; i++) { const c = X(za + (zb - za) * (i + 0.5) / 4); panel(Q, G, c - 0.48, c + 0.48, y0, y1, 0.03, null, i % 2 ? dark : glass); }
        for (const y of [1.9, 5]) { const c = X(8.6); panel(Q, G, c - 0.85, c + 0.85, y, y + 1.7, 0.03, null, dark); panel(n, G, c - 0.75, c - 0.05, y + 0.08, y + 1.62, 0.05, null, glass); panel(n, G, c + 0.05, c + 0.75, y + 0.08, y + 1.62, 0.05, null, glass); }
        G.box(P, 0, e.w, 3.7, 3.85, 0, 0.06, greyD, 'ftd', 3); }
    }
    // 北面（朝風雨操場）：東頭一段實牆，中間兩層退縮的外走廊
    const e = E([X1, Z0], [X0, Z0]), G = e.G, X = (x) => X1 - x, dp = 2.2, a = X(50.4), b = X(XN + 0.5), wl = X(XN), top = yN(Z0) - 0.04;
    face(P, G, 0, a, LO, top, white); face(P, G, b, wl, LO, top, white); { const h = E([XN, Z0], [XN, ZW]), v = E([XN, ZW], [X0, ZW]), k = E([X0, ZW], [X0, Z0]); poly(P, h.G, [[0, LO], [h.w, LO], [h.w, yN(ZW) - 0.04], [0, top]], white, 0.95); face(P, v.G, 0, v.w, LO, yN(ZW) - 0.04, white); poly(P, k.G, [[0, LO], [k.w, LO], [k.w, 5.6], [0, 6.9]], grey, 0.95); for (const y of [1, 4.2]) panel(Q, v.G, 1.6, 4.4, y, y + 1.4, 0.03, null, dark); } for (let i = 1; i < 13; i++) panel(np, G, 0, a, i * 0.5, i * 0.5 + 0.03, 0.012, null, greyD); // 橫條雨淋板
    face(P, G, a, b, LO, 0.14, conc); G.box(P, a, b, 0.14, 0.14, -dp, 0, conc, 't'); face(P, G, a, b, 0.14, yN(Z0 + dp) - 0.1, grey, -dp, 0.72);
    G.box(P, a, b, 3.15, 3.45, -dp, 0, white, 'ftd', 3, 0.95); face(P, G, a, b, 3.45, 4.35, grey, -0.02, 0.98); G.box(P, a, b, 5.8, top, -0.1, 0, white, 'fd', 3, 0.95);
    const m = 9; for (let i = 0; i <= m; i++) { const x = a + (b - a) * i / m, c = Math.min(b - 0.2, Math.max(a + 0.2, x)); G.box(P, c - 0.17, c + 0.17, 0.14, 5.8, -0.36, 0.03, white, 'flr', 3, 0.95); if (i === m) continue; const w = (b - a) / m; for (const y of [0.14, 3.45]) { panel(Q, G, x + 0.4, x + 1.35, y, y + 2.15, 0.04 - dp, null, C(i % 2 ? '#54718f' : '#41546b')); panel(Q, G, x + 1.7, x + w - 0.35, y + 0.95, y + 2.2, 0.04 - dp, null, dark); for (let k = 0; k < 3; k++) { const p = x + 1.76 + (w - 2.17) * k / 3; panel(n, G, p, p + (w - 2.17) / 3 - 0.06, y + 1.0, y + 2.15, 0.06 - dp, null, glass); } } }
    for (const [x, s] of [[a, 1], [b, -1]]) sheet(P, (s > 0 ? [[-dp, 0.14], [0, 0.14], [0, 6.4], [-dp, 6.4]] : [[0, 0.14], [-dp, 0.14], [-dp, 6.4], [0, 6.4]]).map(([z, y]) => G.p(x, y, z)), white, 0.7, null, 0.12, 1);
    fan(A, [[X(48.6), 3.5, 1.7], [X(41), 3.5, 1.7], [X(41), 4.1, 0.02], [X(48.6), 4.1, 0.02]].map((p) => G.p(...p)), tinD); // 一片小雨披
    // 南面（背對前翼）：素牆＋一排窗
    const f = E([X0, Z1], [X1, Z1]); face(P, f.G, 0, f.w, LO, yS(Z1) - 0.04, white, 0, 0.95); for (let i = 0; i < 12; i++) { const x = 3.5 + i * 3.5; panel(Q, f.G, x - 1.2, x + 1.2, 6.7, 7.7, 0.03, null, glass); }
  }
  // 西北角：灰粉色屋頂的低矮一翼（x 0.3～10、z 0.3～17.5）
  {
    const zc = 8.9, ry = 7.9, ey = 5.6, xa = -0.2, xb = 10, sl = (ry - ey) / 8.6, o = 0.6, eo = ey - sl * o, g = C('#8f8784');
    slope([xb, eo, 0.3 - o], [xa, eo, 0.3 - o], [xa, ry, zc], [xb, ry, zc], g); slope([xa, eo, 17.5 + o], [xb, eo, 17.5 + o], [xb, ry, zc], [xa, ry, zc], g);
    board([xb, eo, 0.3 - o], [xa, eo, 0.3 - o], 0.2, louv, 0.9); board([xa, eo, 0.3 - o], [xa, ry, zc], 0.22, louv, 0.9); board([xa, ry, zc], [xa, eo, 17.5 + o], 0.22, louv, 0.9);
    const w = E([0.3, 0.3], [0.3, 17.5]); poly(P, w.G, [[0, LO], [w.w, LO], [w.w, ey], [w.w / 2, ry - 0.05], [0, ey]], grey, 0.95); const h = E([10, 0.3], [0.3, 0.3]); face(P, h.G, 0, h.w, LO, ey, grey);
    for (const [e, m] of [[w, 4], [h, 2]]) for (let i = 0; i < m; i++) for (const y of [1, 3.6]) { const c = e.w * (i + 0.5) / m; panel(Q, e.G, c - 1.2, c + 1.2, y, y + 1.3, 0.03, null, dark); for (let k = 0; k < 3; k++) panel(n, e.G, c - 1.12 + k * 0.76, c - 0.4 + k * 0.76, y + 0.07, y + 1.23, 0.05, null, glass); }
  }

  // ================================================================ L 形教室：兩翼的做法一樣。a→b 是走廊那一側的外緣（從外面看左 → 右），dep 是進深
  const FL = 3.4, EY = 6.35, RY = 8.9;
  const wing = (a, b, dep, { bays, end0 = true, end1 = true, col = tin }) => {
    const e = E(a, b), G = e.G, w = e.w, cr = 2.1, rz = -dep / 2, o = 0.75, sl = (RY - EY) / (dep / 2), eo = EY - sl * o, bk = EY + 0.1, L = (x, y, z) => G.p(x, y, z), xa = end0 ? -0.6 : 0, xb = end1 ? w + 0.6 : w;
    const sheet = (p, q, r, s) => { const m = Math.round(Math.abs(q[0] - p[0]) / 0.8); for (let i = 0; i < m; i++) fan(A, [lerp(p, q, i / m), lerp(p, q, (i + 1) / m), lerp(s, r, (i + 1) / m), lerp(s, r, i / m)].map((t) => L(...t)), col, i % 2 ? 0.92 : 1.05); };
    sheet([xa, eo, o], [xb, eo, o], [xb, RY, rz], [xa, RY, rz]); sheet([xb, eo, -dep - o], [xa, eo, -dep - o], [xa, RY, rz], [xb, RY, rz]);
    panel(A, G, xa, xb, eo - 0.2, eo, o, null, tinD); fan(A, [L(xb, eo - 0.2, -dep - o), L(xa, eo - 0.2, -dep - o), L(xa, eo, -dep - o), L(xb, eo, -dep - o)], tinD);
    // 走廊：地板、樓板、花台、柱子、後牆的門窗
    face(P, G, 0, w, LO, 0.3, conc); G.box(P, 0, w, 0.3, 0.3, -cr, 0, conc, 't'); face(P, G, 0, w, 0.3, EY + 0.55, grey, -cr, 0.75);
    G.box(P, 0, w, FL - 0.35, FL + 0.05, -cr, 0.35, grey, 'ftd', 3, 0.95); face(P, G, 0, w, FL + 0.05, FL + 0.6, grey, 0.35, 1.05); G.box(P, 0, w, FL + 0.6, FL + 0.6, 0, 0.35, green, 't');
    for (let i = 0, m = Math.round(w / 1.3); i < m; i++) { const x = w * i / m, c = ['#5d7f45', '#8a5f6c', '#4c6f3a', '#a05a66', '#6b8a4c'][Math.floor(rnd(i, dep) * 5)]; G.box(na, x + 0.1, x + w / m * 0.85, FL + 0.5, FL + 0.8 + 0.3 * rnd(i, 3), 0.1, 0.42, C(c), 'fltr', 0); }
    G.box(A, 0, w, 5.55, EY + 0.1, -0.02, 0, louv, 'f', 0); for (let k = 1; k < 5; k++) panel(na, G, 0, w, 5.55 + k * 0.16, 5.55 + k * 0.16 + 0.05, 0.03, null, tinD); // 走廊上緣的遮陽百葉
    for (let i = 0; i <= bays; i++) {
      const x = w * i / bays, c = Math.min(w - 0.18, Math.max(0.18, x)); G.box(P, c - 0.15, c + 0.15, 0.3, 5.6, -0.3, 0.02, grey, 'flr', 3, 1.05); if (i === bays) continue;
      const s = w / bays; for (const y of [0.3, FL + 0.05]) { panel(Q, G, x + 0.3, x + 1.2, y, y + 2.1, 0.04 - cr, null, C('#4b5f78')); panel(Q, G, x + 1.5, x + s - 0.3, y + 0.85, y + 2.1, 0.04 - cr, null, dark); }
      if (i % 2) rod(na, L(x, FL + 0.7, 0.3), L(x + s * 0.7, 5.6, 0.1), 0.04, 0.04, louv, { seg: 3 });
    }
    // 背面：素牆＋窗；兩端的山牆
    const n0 = [(b[1] - a[1]) / w, -(b[0] - a[0]) / w], A2 = [a[0] + n0[0] * dep, a[1] + n0[1] * dep], B2 = [b[0] + n0[0] * dep, b[1] + n0[1] * dep], h = E(B2, A2);
    face(P, h.G, 0, w, LO, bk, grey, 0, 0.95); for (let i = 0; i < bays; i++) for (const y of [1.2, FL + 1]) { const c = w * (i + 0.5) / bays; panel(Q, h.G, c - 1.3, c + 1.3, y, y + 1.25, 0.03, null, dark); }
    const g0 = E(A2, a), g1 = E(b, B2); for (const [g, on] of [[g0, end0], [g1, end1]]) if (on) { poly(P, g.G, [[0, LO], [dep, LO], [dep, EY], [dep / 2, RY - 0.05], [0, EY]], grey); const s = g === g0; for (const [p, q] of [[[0, EY], [dep / 2, RY]], [[dep / 2, RY], [dep, EY]]]) { const pp = [p[0] - (p[0] === 0 ? o : 0), p[1] - (p[0] === 0 ? sl * o : 0)], qq = [q[0] + (q[0] === dep ? o : 0), q[1] - (q[0] === dep ? sl * o : 0)]; poly(A, g.G, [[pp[0], pp[1] - 0.3], [qq[0], qq[1] - 0.3], qq, pp], shade(tinD, s ? 0.9 : 1), 1, 0.6); } }
    return { e, g0, g1 };
  };
  const main = wing([12.5, 30.6], [49.9, 30.6], 10.4, { bays: 9, end0: false });
  const side = wing([12.5, 56.4], [12.5, 20.2], 12.2, { bays: 9, end1: false, col: C('#77807f') });

  { // 前翼東端的山牆（Lebuh Wayang 上看得到的那一面）：兩排窗、灰色小門廊＋藍色雨棚
    const G = main.g1.G; for (const y of [1.1, FL + 0.9]) for (const x of [2.6, 6.2]) { panel(Q, G, x - 1.1, x + 1.1, y, y + 1.4, 0.03, null, dark); for (let k = 0; k < 3; k++) panel(n, G, x - 1.03 + k * 0.7, x - 0.38 + k * 0.7, y + 0.07, y + 1.33, 0.05, null, glass); } G.box(P, 0, 10.4, FL - 0.35, FL - 0.15, 0, 0.07, greyD, 'ftd', 3); G.box(P, 0, 10.4, EY + 0.05, EY + 0.2, 0, 0.07, greyD, 'ftd', 3);
    const y = 2.9, t = 4.1, a = 49.2, b = 53.4, c = (a + b) / 2, z0 = 31.4, z1 = 35.2; slope([a, y, z0], [a, y, z1], [c, t, z1], [c, t, z0], tin, 0.6); slope([b, y, z1], [b, y, z0], [c, t, z0], [c, t, z1], tin, 0.6); poly(A, E([a, z1], [b, z1]).G, [[0.1, y], [b - a - 0.1, y], [(b - a) / 2, t - 0.05]], grey, 1, -0.1);
    for (const [x, z] of [[a + 0.3, z1 - 0.3], [b - 0.3, z1 - 0.3], [a + 0.3, z0 + 0.3], [b - 0.3, z0 + 0.3]]) F.box(P, x - 0.07, x + 0.07, LO, y + 0.05, z - 0.07, z + 0.07, blueW, 'fblr', 3);
    slope([57, 2.75, 35.4], [57, 2.75, 30.4], [b, 3.1, 30.4], [b, 3.1, 35.4], C('#3f78a8'), 0.5); for (const z of [30.8, 35]) F.box(P, 56.6, 56.74, LO, 2.75, z - 0.07, z + 0.07, blueW, 'fblr', 3);
  }

  // 轉角：淺藍直牆＋白十字
  { const G = E([15.8, 31.45], [20.2, 31.45]).G; G.box(P, 0, 4.4, LO, 6.5, -0.8, 0, pale, 'flrt', 3); G.box(P, 1.5, 1.9, 2.6, 5.8, 0, 0.12, white, 'flrt', 3, 1.2); G.box(P, 0.75, 1.5, 4.5, 4.9, 0, 0.12, white, 'fltd', 3, 1.2); G.box(P, 1.9, 2.65, 4.5, 4.9, 0, 0.12, white, 'frtd', 3, 1.2); }

  // 校名：南端山牆、前院的牌子
  {
    const uv = kit.label("SAINT MARY'S SCHOOL", { w: 5.6, h: 0.8, bg: '#bccfe6', fg: '#1f3f86', px: 80 });
    const G = side.g0.G; panel(P, G, 0.1, 12.1, 3.7, 6.3, 0.03, [0, 0, 0.3, 0.1], pale); panel(S, G, 2.2, 10, 4.45, 5.55, 0.06, uv); for (const y of [3.62, 6.3]) panel(np, G, 0, 12.2, y, y + 0.09, 0.05, null, greyD);
    // 門口的小門廊屋頂
    const e = E([1.6, 59.6], [11.2, 59.6]), g = e.G; for (const s of [0, 1]) fan(A, (s ? [[9.9, 2.5, 0.3], [9.9, 2.5, -3.2], [4.8, 3.6, -3.2], [4.8, 3.6, 0.3]] : [[-0.3, 2.5, -3.2], [-0.3, 2.5, 0.3], [4.8, 3.6, 0.3], [4.8, 3.6, -3.2]]).map((p) => g.p(...p)), tinD, s ? 1 : 0.9); poly(P, g, [[0.3, 2.6], [9.3, 2.6], [4.8, 3.54]], white); for (const x of [0.2, 3.2, 6.4, 9.4]) g.box(P, x - 0.14, x + 0.14, LO, 2.6, -0.28, -0.02, pale, 'fblr', 3);
    // 前院的校名牌（朝馬路）
    const b = E([24.4, 45.6], [29.6, 42.2]), h = b.G, W = b.w; for (const x of [0.2, W - 0.2]) h.box(P, x - 0.1, x + 0.1, LO, 3.3, -0.2, 0, blueW, 'fblr', 3); h.box(A, -0.2, W + 0.2, 3.3, 3.45, -0.5, 0.3, tinD, 'fblrtd', 0); h.box(P, 0, W, 1.7, 3.3, -0.15, 0.02, pale, 'fblr', 3); panel(S, h, 0.2, W - 0.2, 2.1, 2.95, 0.05, uv);
  }

  // ================================================================ 前院：淺藍矮柱圍牆、圓球灌木、旗桿（都在外框外面，玩家走不到，當背景）
  {
    const L = [[12.9, 58.6], [24.9, 64.2], [36.2, 54.9], [56.7, 43.8], [57.3, 33]];
    for (let i = 0; i < L.length - 1; i++) { const e = E(L[i], L[i + 1]), G = e.G, m = Math.max(2, Math.round(e.w / 3.4)); G.box(P, 0, e.w, LO, 0.45, -0.12, 0, blueW, 'fbt', 3); for (let k = 0; k <= m; k++) { const x = Math.min(e.w - 0.15, Math.max(0.15, e.w * k / m)); G.box(P, x - 0.15, x + 0.15, 0.45, 1.85, -0.22, 0.06, blueW, 'fblrt', 3, 1.05); } for (const y of [0.65, 1.55]) panel(na, G, 0, e.w, y, y + 0.05, -0.06, null, dark); for (let k = 0, q = Math.round(e.w / 0.32); k < q; k++) panel(na, G, e.w * (k + 0.5) / q - 0.015, e.w * (k + 0.5) / q + 0.015, 0.45, 1.65, -0.07, null, dark); }
    const ball = (x, z, r, i) => { // 修成圓球的灌木
      const k = 7, col = C(['#7f8c34', '#4a6b30', '#8c9438', '#3f6030'][i % 4]), q = [[0.55, 0.12], [1, 0.62], [0.92, 1.12], [0.5, 1.6]].map(([a, y], j) => Array.from({ length: k }, (_, t) => { const g = (t + j * 0.5) / k * 6.283, v = 0.94 + 0.12 * rnd(t + i, j); return [x + Math.cos(g) * a * r * v, y * r, z + Math.sin(g) * a * r * v]; }));
      for (let j = 0; j < 3; j++) for (let t = 0; t < k; t++) { const s = (t + 1) % k; fan(na, [q[j][s], q[j][t], q[j + 1][t], q[j + 1][s]].map((p) => p3(...p)), col, 0.62 + 0.18 * j + 0.1 * rnd(t, j + i)); } fan(na, [...q[3]].reverse().map((p) => p3(...p)), col, 1.12);
    };
    [[20, 57, 0.8], [27, 57.5, 0.95], [31, 54, 0.75], [35, 51, 0.9], [40, 48.5, 1], [44, 46, 0.8], [49, 43.5, 1], [53, 40.5, 0.8], [17.5, 50, 0.95], [34, 46, 0.7]].forEach(([x, z, r], i) => ball(x, z, r, i));
    for (const [x, z] of [[20.6, 37.4], [22.2, 37], [23.8, 36.6]]) rod(A, p3(x, LO, z), p3(x, 8.4, z), 0.06, 0.04, louv, { seg: 5 });
  }

  // ---- 碰撞：整塊外框
  for (const [a, b] of [[[56.7, 43.8], [57.3, 33]], [[36.2, 54.9], [56.7, 43.8]]]) site.seg(a[0], a[1], b[0], b[1], undefined, undefined, F); // 前院圍牆靠路口的那兩段
  solid([[0.3, 0.3], [0.3, 56.4], [12.5, 56.4], [12.5, 30.6], [49.9, 30.6], [49.9, 17.5], [55, 17.5], [55, 0.3]]);
  [P, np].forEach((B, i) => { for (let j = u0[i]; j < B.u.length; j++) B.u[j] *= 0.0008; });
}
