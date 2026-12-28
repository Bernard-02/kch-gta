// Gateway Kuching（UTC 南邊；老城區東南的天際線）：同一棟的兩段——西邊 90 公尺的高塔、東邊 62 公尺的矮翼，底下四層深灰裙樓。
// 高塔南北兩面長得一樣：靠西一條白牆（每層兩扇窗）、中間一大片藍綠玻璃（橫線細格）、靠東深灰格子玻璃；東邊兩個角是圓柱形玻璃角，
// 上面三圈白色圓陽台，最頂上一個鋼管做的圓環花架＋一根天線。西面整片白，只有幾排小窗。矮翼白牆、中間兩格凹陽台、四個角一條深色玻璃直縫，
// 屋頂和高塔之間架一片綠色弧形玻璃棚。塔頂原本的租戶招牌不做，換成大樓自己的名字 GATEWAY。
// 參考：/home/claude/refs/landmarks/ocbc_tower_sv1～3.jpg、the_hills_sv2.jpg（西北邊遠景）、china_roof_building_sv1.jpg（西面）。尺寸是用這幾張相機位置反算的。
//
// 平面直接用資料座標 [東, 北]（不吃場地的方向）；y 從場地地面算起。
import { C, paint, panel, fan, rod, Frame } from '../lmkit.js';

export default function build(site, kit) {
  const P = site.K('lwall'), K = site.K('curtain'), GL = site.K('glass'), Q = site.K('prop'), nq = site.N('prop');
  const u0 = P.u.length; // 蓋完再把灰泥貼圖放大（素面的油漆牆才不會像大理石）
  const white = paint('#f1f3f7', 1.68), offw = paint('#dfe2e3', 1.5), grey = paint('#5a6476', 1.15), greyD = paint('#474e5b', 1.05);
  const teal = C('#7397ab'), slate = C('#59606f'), win = C('#5d7f8c'), dark = C('#23282d'), line = C('#a9bfc0'), mull = C('#b9bec2'), green = C('#86b3aa'), greenL = C('#a8c9b6'), steel = C('#d4d8d8'), copper = C('#8f4a33'), cream = C('#f4efe4');
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 高度、平面
  const GB = 16, FH = 3.5, TT = 89, WT = 62, BT = 97.5, LO = -1.2;                      // 裙樓頂、層高、高塔頂、矮翼頂、塔頂白色方塊的頂、牆腳
  const X0 = 322, XC = 353, R = 4, N1 = -439.5, S1 = -459, XB = 358.2;                     // 高塔：西緣、圓角的圓心、半徑、北面、南面；白色方塊的東面
  const W0 = 356, W1 = 383, W2 = 385.4, WN = -441, WS = -456;                               // 矮翼：西緣、白牆到哪、東緣、北面、南面

  const FZ = 0.18; // 永遠畫的貼片離牆多遠：從河邊、老城區幾百公尺外就看得到，深度只分得出十幾公分，貼太近會閃

  // ---- 小工具
  const F = new Frame(0, 0, 1, 0, 0, 1);                                                    // x = 東、z = 南
  const E = (a, b) => { // 兩點 [東, 北] 之間的一道牆（從外面看左 → 右，法線朝外）
    const dx = b[0] - a[0], dz = a[1] - b[1], w = Math.hypot(dx, dz), tx = dx / w, tz = dz / w;
    return { w, G: new Frame(a[0], -a[1], tx, tz, -tz, tx) };
  };
  const face = (G, x0, x1, y0, y1, col = white, z = 0, k = 1) => panel(P, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const box = (x0, x1, y0, y1, s, n, col, f = 'fblrt') => F.box(P, x0, x1, y0, y1, -n, -s, col, f); // s、n：南緣、北緣（資料座標的北）
  const flat = (x0, x1, s, n, y, col, up = true, k = 1) => F.box(P, x0, x1, y, y, -n, -s, col, up ? 't' : 'd', 3, k);
  // 一片有窗的白牆：直的牆墩通到頂、橫的窗間牆往裡 5 公分，窗在最裡面。cols = [[x0, x1, 深度]…]，rows = [[窗底, 窗頂]…]
  const grid = (G, w, y0, y1, cols, rows, col = white, d = 0.4) => {
    let x = 0; [...cols, [w, w]].forEach(([a, b], i) => { G.box(P, x, a, y0, y1, -d, 0, col, i === 0 ? 'fr' : i === cols.length ? 'fl' : 'flr'); x = b; });
    const L = cols[0][0], M = cols[cols.length - 1][1];
    let y = y0; for (const r of [...rows, [y1, y1]]) { G.box(P, L, M, y, r[0], -d, -0.05, col, y === y0 ? 'ft' : r[0] === y1 ? 'fd' : 'ftd'); y = r[1]; }
  };
  const pane = (G, a, b, y0, y1, k) => { // 一扇窗：玻璃、白色十字窗框（近看才畫）
    panel(K, G, a, b, y0, y1, -0.4, [0, 0.285, 1, 0.99], win, k); const m = (a + b) / 2, t = y1 - 0.62; panel(nq, G, m - 0.05, m + 0.05, y0, y1, -0.36, null, steel); panel(nq, G, a, b, t - 0.045, t + 0.045, -0.35, null, steel);
  };
  const text = (B, G, xc, y, h, z, col) => { // GATEWAY：一筆一筆的字（正面而已）
    const a = (cx, cy, rx, ry, p, q, m) => Array.from({ length: m + 1 }, (_, i) => { const t = (p + (q - p) * i / m) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
    const g = { G: [0.72, [...a(0.36, 0.5, 0.3, 0.44, 45, 320, 7), [0.64, 0.46], [0.4, 0.46]]], A: [0.74, [[0.05, 0], [0.37, 0.95], [0.69, 0]], [[0.17, 0.28], [0.57, 0.28]]], T: [0.66, [[0.02, 0.93], [0.64, 0.93]], [[0.33, 0], [0.33, 0.93]]], E: [0.6, [[0.55, 0.93], [0.1, 0.93], [0.1, 0.07], [0.55, 0.07]], [[0.1, 0.5], [0.48, 0.5]]], W: [0.98, [[0.04, 1], [0.27, 0.05], [0.49, 0.9], [0.71, 0.05], [0.94, 1]]], Y: [0.7, [[0.04, 1], [0.35, 0.48], [0.66, 1]], [[0.35, 0.48], [0.35, 0]]] };
    const s = 'GATEWAY', gap = 0.2, L = [...s].reduce((q, c) => q + g[c][0] + gap, -gap); let x = xc - L * h / 2;
    for (const c of s) {
      for (const pl of g[c].slice(1)) for (let i = 0; i < pl.length - 1; i++) {
        const [p, q] = [pl[i], pl[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l * 0.065, uy = (q[1] - p[1]) / l * 0.065, v = (X, Y) => G.p(x + X * h, y + Y * h, z);
        fan(B, [v(p[0] - ux + uy, p[1] - uy - ux), v(q[0] + ux + uy, q[1] + uy - ux), v(q[0] + ux - uy, q[1] + uy + ux), v(p[0] - ux - uy, p[1] - uy + ux)], col);
      }
      x += (g[c][0] + gap) * h;
    }
  };

  // ================================================================ 高塔的南、北兩面（左右對稱：u 從西緣算起）
  const U1 = 11, U2 = 26.2, U3 = XC - X0, rowsT = Array.from({ length: 20 }, (_, i) => [18.6 + i * FH, 20.5 + i * FH]);
  const TG = 85.6, TB = 65, DK = 78.6;                                                     // 藍綠玻璃的頂、右半邊的底（懸空）、圓陽台開始的高度
  for (const north of [0, 1]) {
    const f = north ? E([XC, N1], [X0, N1]) : E([X0, S1], [XC, S1]), G = f.G, w = f.w, X = (a, b) => (north ? [w - b, w - a] : [a, b]);
    const pn = (B, a, b, y0, y1, z, uv, col, k) => { const [p, q] = X(a, b); panel(B, G, p, q, y0, y1, z, uv, col, k); };
    { // 白牆帶：每層兩扇窗
      const b = north ? E([X0 + U1, N1], [X0, N1]) : E([X0, S1], [X0 + U1, S1]), cs = [[2.1, 4.7], [5.9, 8.5]].map(([p, q]) => (north ? [U1 - q, U1 - p] : [p, q])).sort((p, q) => p[0] - q[0]);
      grid(b.G, U1, GB, TT, cs, rowsT);
      rowsT.forEach(([y0, y1], j) => cs.forEach(([p, q], i) => pane(b.G, p, q, y0, y1, 0.6 + 0.5 * rnd(i + north * 3, j))));
      face(E(north ? [X0 + U1, N1 - 0.5] : [X0 + U1, S1], north ? [X0 + U1, N1] : [X0 + U1, S1 + 0.5]).G, 0, 0.5, GB, TT, white, 0, 0.8);
    }
    // 藍綠玻璃：一層兩排，每排深淺差一點；上半截一直包到圓角
    const zg = -0.35, RH = FH / 2;
    for (let j = 0, y = GB; y < TG - 0.01; j++, y += RH) {
      const y1 = Math.min(TG, y + RH), up = y > TB - 0.9, ed = up ? U3 : U2, m = up ? 3 : 2;
      for (let i = 0; i < m; i++) { const a = U1 + (ed - U1) * i / m, b = U1 + (ed - U1) * (i + 1) / m; pn(K, a, b, y, y1, zg, [0, 0.285, Math.round((b - a) / 1.25), 1], teal, 0.86 + 0.16 * rnd(i + north * 5, j) + 0.12 * (y - GB) / 70); }
      if (j) pn(j % 2 ? nq : Q, U1, ed, y - 0.07, y + 0.07, zg + (j % 2 ? 0.05 : FZ), null, line, 0.9);
    }
    // 深灰格子玻璃：最頂上一條、右上角一塊、右下角一整條（往裡退、一直接到矮翼）
    const cell = (a, b, y0, y1, z, step) => { // 白格線
      const nx = Math.max(1, Math.round((b - a) / step)), ny = Math.max(1, Math.round((y1 - y0) / 1.75));
      pn(K, a, b, y0, y1, z, [0, 0.285, nx, ny + 0.285], slate, 1);
      for (let i = 1; i < nx; i++) { const x = a + (b - a) * i / nx; pn(Q, x - 0.05, x + 0.05, y0, y1, z + FZ, null, mull, 0.8); }
      for (let i = 0; i <= ny; i++) { const y = y0 + (y1 - y0) * i / ny; pn(nq, a, b, Math.max(y0, y - 0.05), Math.min(y1, y + 0.05), z + 0.04, null, mull, 0.8); }
    };
    cell(U1, U2, TG, TT, zg, 1.5); cell(U2, U3, DK, TT, zg + 0.02, 1.5);
    const zr = -1.1; cell(U2, W0 - X0, GB, TB, zr, 1.55);
    { // 懸空那一段的底、兩側
      const z = -(north ? N1 : S1), s = north ? -1 : 1, q = [[X0 + U2, z + s * zr], [W0 + 0.02, z + s * zr], [W0 + 0.02, z + s * zg], [X0 + U2, z + s * zg]], v = (north ? [...q].reverse() : q).map((p) => F.p(p[0], TB, p[1]));
      fan(P, v, offw, 0.7);
      const sd = north ? E([X0 + U2, N1 - 1.1], [X0 + U2, N1 - 0.35]) : E([X0 + U2, S1 + 0.35], [X0 + U2, S1 + 1.1]); panel(GL, sd.G, 0, sd.w, GB, TB, 0, null, teal, 0.7);
      const rt = north ? E([W0, WN], [W0, N1 + zr]) : E([W0, S1 - zr], [W0, WS]); panel(GL, rt.G, 0, rt.w, GB, TB, 0, null, slate, 0.8);
    }
  }

  // ================================================================ 東邊兩個圓角、圓陽台、鋼管花架、天線
  for (const [zc, s] of [[-(S1 + R), 1], [-(N1 - R), -1]]) {
    const n = 6, at = (i, r) => { const a = Math.PI / 2 * i / n; return [XC + Math.sin(a) * r, zc + s * Math.cos(a) * r]; }; // i = 0 正對南（北）、n 正對東
    const arc = (B, r, y0, y1, col, uv, k = 1) => { for (let i = 0; i < n; i++) { const p = s > 0 ? at(i, r) : at(i + 1, r), q = s > 0 ? at(i + 1, r) : at(i, r); fan(B, [F.p(p[0], y0, p[1]), F.p(q[0], y0, q[1]), F.p(q[0], y1, q[1]), F.p(p[0], y1, p[1])], col, typeof k === 'function' ? k(i) : k, uv ? [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]] : null); } };
    const disc = (B, r0, r1, y, col, up, k) => { for (let i = 0; i < n; i++) { const q = [at(i, r0), at(i, r1), at(i + 1, r1), at(i + 1, r0)].map((p) => F.p(p[0], y, p[1])); if ((s > 0) !== up) q.reverse(); fan(B, r0 < 0.01 ? (q.splice(3, 1), q) : q, col, k); } };
    const rg = R - 0.35;
    for (let j = 0, y = TB; y < DK - 0.1; j++, y += 1.8) { arc(K, rg, y, Math.min(DK, y + 1.8), C('#8fbcc6'), [0, 0.285, 1, 1], (i) => 0.95 + 0.14 * rnd(i + s, j)); if (j) arc(nq, rg + 0.04, y - 0.06, y + 0.06, line, null, 0.95); }
    disc(P, 0, R, TB, offw, false, 0.7);
    arc(GL, R - 1.3, DK, TT, dark, null, 1);
    for (const y of [DK - 0.3, DK + 3.2, DK + 6.7]) { arc(P, R + 0.15, y, y + 1.25, white); disc(P, R - 1.35, R + 0.15, y, white, false, 0.6); disc(P, R - 0.1, R + 0.15, y + 1.25, white, true, 1); }
    arc(P, R + 0.15, TT - 0.9, TT + 0.3, white); disc(P, R - 1.35, R + 0.15, TT - 0.9, white, false, 0.6); disc(P, 0, R + 0.15, TT + 0.3, white, true, 1);
    // 花架：上下兩個圓環、一圈彎的肋條
    const ring = (r, y, m, t) => { for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2, b = (i + 1) / m * Math.PI * 2; rod(Q, F.p(XC + Math.cos(a) * r, y, zc + Math.sin(a) * r), F.p(XC + Math.cos(b) * r, y, zc + Math.sin(b) * r), t, t, steel, { seg: 3 }); } };
    ring(4.5, 92.6, 14, 0.17); ring(3.2, 95.2, 10, 0.14);
    for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), p = (r, y) => F.p(XC + c * r, y, zc + d * r); rod(Q, p(4.5, 92.6), p(3.2, 95.2), 0.11, 0.11, steel, { seg: 3 }); rod(Q, p(3.2, 95.2), p(0.2, 96.3), 0.1, 0.1, steel, { seg: 3 }); if (i % 2) rod(Q, p(3.4, TT), p(4.5, 92.6), 0.12, 0.12, steel, { seg: 3 }); }
    rod(Q, F.p(XC, TT, zc), F.p(XC, 109, zc), 0.26, 0.07, steel, { seg: 4 });
  }

  // ================================================================ 塔頂、東面、西面
  const BN = N1 - R - 0.6, BS = S1 + R + 0.6;
  { // 西面：整片白，一排深色小窗、旁邊幾排更小的
    const f = E([X0, N1], [X0, S1]); face(f.G, 0, f.w, GB, TT);
    for (const [y] of rowsT) { // 每層：小的兩個一對 × 2、中間一扇深色的
      panel(Q, f.G, 8.3, 9.2, y + 0.3, y + 1.4, FZ, null, C('#30383f')); for (const x of [4.0, 5.1, 14.3, 15.4]) panel(Q, f.G, x, x + 0.6, y + 0.5, y + 1.2, FZ, null, C('#6d777d'));
    }
    for (const x of [2.6, 16.9]) f.G.box(P, x, x + 0.22, GB, TT, 0, 0.12, offw, 'flr');
  }
  F.box(P, X0, XC, TT, TT, -N1, -S1, offw, 't'); F.box(P, XC, XB, TT, TT, -BN, -BS, offw, 't');
  box(338, XB, TT, BT, BS, BN, white); face(E([XB, BS], [XB, BN]).G, 0, BN - BS, WT, TT);              // 白色方塊：東面一直往下到矮翼的屋頂
  for (const [a, b] of [[[XC, BS], [XB, BS]], [[XB, BN], [XC, BN]]]) { const e = E(a, b); face(e.G, 0, e.w, WT, TT, white, 0, 0.95); }
  box(323.2, 331, TT, 94.6, S1 + 0.8, S1 + 8.5, white);
  { const e = E([XB, BS], [XB, BN]); text(Q, e.G, e.w / 2, 91.6, 1.75, FZ, copper); }
  for (const e of [E([X0 + 22, N1 - 0.3], [X0 + 1, N1 - 0.3]), E([X0 + 1, S1 + 0.3], [X0 + 22, S1 + 0.3])]) { e.G.box(GL, 0, e.w, TT + 0.15, TT + 4, -0.6, 0, copper, 'fblrt', 0, 0.9); text(Q, e.G, e.w / 2, TT + 0.85, 2.5, FZ, cream); } // 塔頂的名字

  // ================================================================ 矮翼
  const rowsW = Array.from({ length: 12 }, (_, i) => [19.4 + i * 3.45, 21.3 + i * 3.45]);
  for (const north of [0, 1]) {
    const e = north ? E([W1, WN], [W0, WN]) : E([W0, WS], [W1, WS]), w = e.w, cs = [[2, 4.7], [5.9, 8.6], [10.9, 13.6], [14.1, 16.8], [19, 21.7], [22.9, 25.6]].map(([a, b], i) => [...(north ? [w - b, w - a] : [a, b]), i === 2 || i === 3]).sort((a, b) => a[0] - b[0]);
    grid(e.G, w, GB, WT, cs, rowsW);
    for (const [a, b, bal] of cs) {
      if (!bal) { rowsW.forEach(([y0, y1], j) => pane(e.G, a, b, y0, y1, 0.65 + 0.6 * rnd(Math.round(a) + north, j))); continue; }
      panel(Q, e.G, a, b, rowsW[0][0], rowsW[11][1], -0.38, null, C('#3b4144'));                       // 凹陽台：深的陰影、一條欄杆
      for (const [y] of rowsW) panel(Q, e.G, a, b, y + 0.72, y + 0.86, -0.02, null, C('#7d8588'));
    }
  }
  for (const [p, q] of [[[W1, WS + 0.3], [W2 - 0.3, WS + 0.3]], [[W2 - 0.3, WS + 0.3], [W2 - 0.3, WS + 2.6]], [[W2 - 0.3, WN - 2.6], [W2 - 0.3, WN - 0.3]], [[W2 - 0.3, WN - 0.3], [W1, WN - 0.3]]]) { // 角上的深色玻璃直縫
    const e = E(p, q), m = Math.round(e.w / 1.15), H = WT - 0.9; panel(K, e.G, 0, e.w, GB, H, 0, [0, 0.285, m, 26.285], slate, 0.9); for (let y = GB + 1.72; y < H; y += 1.72) panel(nq, e.G, 0, e.w, y - 0.05, y + 0.05, 0.04, null, mull, 0.75);
    for (let i = 0; i <= m; i++) panel(Q, e.G, Math.max(0, i * e.w / m - 0.05), Math.min(e.w, i * e.w / m + 0.05), GB, H, FZ, null, mull, 0.8);
  }
  for (const [a, b] of [[[W1, WS], [W1, WS + 0.3]], [[W1, WN - 0.3], [W1, WN]]]) { const e = E(a, b); face(e.G, 0, e.w, GB, WT, white, 0, 0.8); }
  { // 東端：素白牆、中間凸出一塊高一截的
    const e = E([W2, WS + 2.6], [W2, WN - 2.6]), m0 = 2.6, m1 = 7.4; face(e.G, 0, m0, GB, WT); face(e.G, m1, e.w, GB, WT); for (const [a, b] of [[[W2 - 0.3, WS + 2.6], [W2, WS + 2.6]], [[W2, WN - 2.6], [W2 - 0.3, WN - 2.6]]]) { const q = E(a, b); face(q.G, 0, q.w, GB, WT, white, 0, 0.9); }
    e.G.box(P, m0, m1, GB, 62, 0, 1.4, white, 'flr'); e.G.box(P, m0, m1, 62, 65.6, 0, 1.4, white, 'f'); F.box(P, W2 - 6, W2 + 1.4, 62, 65.6, -(WS + 2.6 + m1), -(WS + 2.6 + m0), white, 'fbt'); F.box(P, W2 - 6, W2, 62, 65.6, -(WS + 2.6 + m1), -(WS + 2.6 + m0), white, 'l');
    for (const [y] of rowsW) { panel(Q, e.G, 4.4, 5.4, y + 0.5, y + 1.3, 1.4 + FZ, null, C('#56636a')); panel(Q, e.G, 8.6, 9.2, y + 0.9, y + 1.5, FZ, null, C('#6d777d')); }
    F.box(P, W0, W1, WT, WT, -WN, -WS, offw, 't'); F.box(P, W1, W2, WT - 0.9, WT - 0.9, -WN + 0.3, -WS - 0.3, offw, 't'); { const q = E([W1, WS + 0.3], [W1, WN - 0.3]); face(q.G, 0, q.w, WT - 0.9, WT); }
  }
  { // 綠色弧形玻璃棚：從高塔往矮翼彎下來
    const m = 7, xa = XB + 0.02, xb = 376.5, s = -454.6, nn = -442.4, y = (t) => WT + 0.4 + 7 * (1 - t * t), at = (t) => xa + (xb - xa) * t;
    for (let i = 0; i < m; i++) {
      const a = i / m, b = (i + 1) / m, x0 = at(a), x1 = at(b);
      fan(K, [F.p(x0, y(a), -s), F.p(x1, y(b), -s), F.p(x1, y(b), -nn), F.p(x0, y(a), -nn)], green, 1.1, [[i, 0], [i + 1, 0], [i + 1, 8], [i, 8]]);
      fan(K, [F.p(x0, WT, -s), F.p(x1, WT, -s), F.p(x1, y(b), -s), F.p(x0, y(a), -s)], green, 0.95, [[i, 0], [i + 1, 0], [i + 1, (y(b) - WT) / 1.4], [i, (y(a) - WT) / 1.4]]);
      fan(K, [F.p(x1, WT, -nn), F.p(x0, WT, -nn), F.p(x0, y(a), -nn), F.p(x1, y(b), -nn)], green, 1, [[i + 1, 0], [i, 0], [i, (y(a) - WT) / 1.4], [i + 1, (y(b) - WT) / 1.4]]);
      for (const z of [-s + 0.06, -nn - 0.06]) rod(nq, F.p(x0, y(a), z), F.p(x1, y(b), z), 0.1, 0.1, greenL, { seg: 3 });
    }
  }

  // ================================================================ 裙樓：四層深灰
  const pd = [[X0 - 0.3, S1 - 0.3], [W0 + 1, S1 - 0.3], [W2 + 1.6, WS - 0.4], [W2 + 1.6, WN + 0.4], [W0 + 1, N1 + 0.3], [X0 - 0.3, N1 + 0.3]];
  pd.forEach((a, i) => {
    const e = E(a, pd[(i + 1) % 6]), m = Math.max(2, Math.round(e.w / 5.2)), s = e.w / m;
    face(e.G, 0, e.w, 4.2, GB, grey); face(e.G, 0, e.w, LO, 4.2, greyD); e.G.box(P, 0, e.w, 4.0, 4.5, 0, 0.25, offw, 'ftd');
    for (let j = 0; j < m; j++) { panel(GL, e.G, s * j + 0.7, s * (j + 1) - 0.7, 0.4, 3.6, FZ, null, dark, 1); for (let r = 0; r < 3; r++) panel(K, e.G, s * j + 1.5, s * (j + 1) - 1.5, 6 + r * 3.4, 7.5 + r * 3.4, FZ, [0, 0.285, 2, 1], win, 0.6 + 0.4 * rnd(j + i * 9, r)); }
  });
  { const t = [[0, 1, 2, 3], [0, 3, 4, 5]]; for (const q of t) fan(P, q.map((i) => F.p(pd[i][0], GB, -pd[i][1])), offw, 0.95); }

  for (let k = u0; k < P.u.length; k++) P.u[k] *= 0.0008;
  site.solidPoly();
}
