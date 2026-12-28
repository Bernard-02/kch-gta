// PELITA Car Park Complex（Lebuh Temple／Jalan Tunku Abdul Rahman 路口，大伯公廟對面那棟大停車樓）：照現在的顏色——白牆、灰板、深綠護牆、紅瓦。
// 西北面：窄窄的停車開間 → 突出的高塔樓（灰板、灰壁柱、圓弧巴洛克山牆、中間一個圓盤）→ 三個大圓拱開間 → 退後的第二座塔樓 → 素白的轉角。
// 東南面照同樣的語彙做（沒有照片）：兩端塔樓、中間四個圓拱。東北面是大山牆、三排停車開間。南端半圓的螺旋坡道頭：一圈一圈綠護牆，正前方一片直立的白板。
// 屋頂：紅瓦大雙坡（兩端是山牆），塔樓後面接小雙坡，中間凸起一條深紅的機房氣窗。西北側外面那條弧形高架坡道在外框外，沒做。
// 參考：/home/claude/refs/landmarks/pelita_carpark_sv1.jpg（驗收：顏色）、sv4（驗收：體量）、sv3（南端）、sat
//
// 平面座標 (p, q)：p 沿西北面往西南、q 往東南（公尺），q = 0 是第一座塔樓的正面，剛好貼著外框。尺寸是用兩個已知位置的相機交會出來的，北端那個開間為了放進外框縮了 0.6 公尺。
import { C, paint, shade, panel, wall, fan, rod, cyl, Frame } from '../lmkit.js';
const THREE = window.THREE;

export default function build(site, kit) {
  const F = site.F;
  const P = site.K('lwall'), CU = site.K('curtain'), A = site.K('awn'), S = site.K('lsign'), Q = site.K('prop'), T = site.K('tile');
  const np = site.N('lwall'), n = site.N('prop'), na = site.N('awn');
  const u0 = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放得很大 = 素面的油漆牆
  const white = paint('#e9edf3', 1.6), trim = paint('#dfe5ec', 1.62), grey = paint('#8597a6', 1.18), greyD = paint('#718494', 1.12), plinth = paint('#98a6b2', 1.25), green = paint('#1c6043', 0.98), greenD = paint('#184f38', 0.95);
  const cave = C('#2e3132'), deck = C('#6f7475'), conc = C('#8d9293'), glassC = C('#5d6a70'), mull = C('#c9cfd2'), iron = C('#c3c9cc'), roofC = C('#c04e50'), roofD = shade(C('#8f3a3a'), 1.05), louv = C('#3a2f30'), leaf = C('#4c7a35'), door = paint('#a9b4bd', 1.25);
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 高度（離外框最低點）
  const YB = -1.6, BASE = 7.4, SL = 8.25, G1 = 10.8, FH = 2.7, BD = 0.95;      // 牆腳、二樓底（白色底線）、白護牆頂、第一道綠護牆頂、層高、護牆高
  const CO = 26, CT = 26.7, C2 = 31, TE = 34.9;                                  // 大線腳（底、頂）、第二道線腳、塔樓的簷口
  const EV = 31.9, RQ = 18.5, RT = 41.2, SLP = (RT - EV) / (RQ - 3.4), RH = (q) => RT - SLP * Math.abs(q - RQ); // 屋簷、屋脊的位置和高度、屋面在 q 的高度
  const LV = Array.from({ length: 6 }, (_, k) => G1 + FH * k);

  // ---- 座標和小工具
  const O0 = [-148.55, -275.44], az = 217.42 * Math.PI / 180, ex = Math.sin(az), ey = Math.cos(az);
  const L = (p, q) => { const dx = O0[0] + ex * p - ey * q - F.ax, dz = -(O0[1] + ey * p + ex * q) - F.az; return [dx * F.tx + dz * F.tz, dx * F.nx + dz * F.nz]; };
  const Y = (a, y) => { const l = L(a[0], a[1]); return F.p(l[0], y, l[1]); };
  const E = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const p = L(...a), r = L(...b), w = Math.hypot(r[0] - p[0], r[1] - p[1]), tx = (r[0] - p[0]) / w, tz = (r[1] - p[1]) / w, nx = -tz, nz = tx, o = F.p(p[0], 0, p[1]);
    return { w, a, b, G: new Frame(o[0], o[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const wallAt = (B, a, b, y0, y1, col, k = 1) => { const e = E(a, b); face(B, e.G, 0, e.w, y0, y1, col, 0, k); return e; };
  const tri = (poly, f) => { for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) { const [a, b, c] = t.map((i) => poly[i]); f((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) > 0 ? [a, b, c] : [a, c, b]); } };
  const flat = (B, poly, y, col, k = 1, down = false) => tri(poly, (t) => fan(B, (down ? t.reverse() : t).map((p) => Y(p, y)), col, k));
  const slope = (poly, h, col, alongQ, k = 1) => tri(poly, (t) => fan(T, t.map((p) => Y(p, h(p))), col, k, t.map((p) => (alongQ ? [p[1] / 2.4, h(p) / 1.2] : [p[0] / 2.4, h(p) / 1.25])))); // 屋瓦：u 沿屋簷、v 沿斜坡
  const glz = (G, x0, x1, y0, y1, z, col, m, k = 1) => panel(CU, G, x0, x1, y0, y1, z, [0, 0.28, m, 1], col, k);
  const NE = (q) => -2.4 - 4.6 * q / 37.9, SW = (q) => 49.9 + (q - 10) * 0.0706; // 東北、西南兩道端牆的位置（外框的東北邊是斜的）

  // ================================================================ 停車開間：洞裡一層一層的樓板、綠護牆、鐵欄杆
  const railing = (G, x0, x1, y, z, fancy, col = green) => { // 護牆上的欄杆：兩根柱子、橫桿、中間一段弧形的
    const w = x1 - x0, h = 0.5, a = x0 + w * 0.3, b = x0 + w * 0.7, bar = (xa, xb, ya, yb) => fan(na, [G.p(xa, ya, z), G.p(xb, ya, z), G.p(xb, yb, z), G.p(xa, yb, z)], iron);
    for (const x of [a, b]) G.box(n, x - 0.14, x + 0.14, y, y + 0.62, z - 0.12, z + 0.1, col, fancy ? 'flrt' : 'f', 0);
    bar(x0, x1, y + 0.2, y + 0.26); bar(x0, a, y + h - 0.06, y + h); bar(b, x1, y + h - 0.06, y + h); if (!fancy) { bar(a, b, y + h, y + h + 0.06); return; }
    const M = 5, X = (i) => a + 0.14 + (b - a - 0.28) * i / M, H = (i) => y + 0.36 + 0.42 * Math.sin(Math.PI * i / M); for (let i = 0; i < M; i++) fan(na, [G.p(X(i), H(i), z), G.p(X(i + 1), H(i + 1), z), G.p(X(i + 1), H(i + 1) + 0.07, z), G.p(X(i), H(i) + 0.07, z)], iron);
    for (let i = 1; i < M; i++) bar(X(i) - 0.025, X(i) + 0.025, y, H(i)); for (const s of [0.1, 0.2]) { bar(x0 + w * s - 0.025, x0 + w * s + 0.025, y, y + h); bar(x1 - w * s - 0.025, x1 - w * s + 0.025, y, y + h); }
  };
  const decks = (e, x0, x1, holes, o = {}) => { // x0..x1：裡面的停車場有多寬；holes：牆上的洞 [{ x0, x1 }]
    const G = e.G, dp = o.dp || 5, top = o.top || 27.4, lv = LV.slice(0, o.n || 6), q = (x, y, z) => G.p(x, y, z);
    face(Q, G, x0, x1, BASE, top, cave, -dp); fan(Q, [q(x0, BASE, 0), q(x0, BASE, -dp), q(x0, top, -dp), q(x0, top, 0)], cave, 1.3); fan(Q, [q(x1, BASE, -dp), q(x1, BASE, 0), q(x1, top, 0), q(x1, top, -dp)], cave, 1.3);
    fan(Q, [q(x0, top, -dp), q(x1, top, -dp), q(x1, top, 0), q(x0, top, 0)], cave, 1.5);
    for (const y of [BASE + 0.12, ...lv.map((g) => g - BD + 0.22)]) fan(A, [q(x0, y, -0.45), q(x1, y, -0.45), q(x1, y, -dp), q(x0, y, -dp)], deck, 0.8); // 樓板（上下兩面都看得到）
    for (const h of holes) { G.box(P, h.x0, h.x1, BASE - 0.1, SL, -0.45, -0.05, white, 'ftd'); railing(G, h.x0, h.x1, SL, -0.2, o.fancy, white); for (const g of lv) { G.box(P, h.x0, h.x1, g - BD, g, -0.45, o.zg ?? -0.15, green, 'ft'); railing(G, h.x0, h.x1, g, -0.3, o.fancy); } }
    if (o.cols) for (const h of holes) { const c = (h.x0 + h.x1) / 2; G.box(P, c - 0.2, c + 0.2, BASE, top, -dp * 0.55 - 0.2, -dp * 0.55 + 0.2, conc, 'flr', 3); }
  };

  // ================================================================ 塔樓
  const BELL = [[0, 1], [0.13, 0.98], [0.26, 0.88], [0.4, 0.66], [0.54, 0.4], [0.68, 0.19], [0.84, 0.05], [1, 0]]; // 山牆的輪廓：從中間到邊
  const bell = (G, cx, hw, yb, ys, yt, z = 0.3, t = 0.5) => { // 圓弧巴洛克山牆：yb 底、ys 兩肩、yt 頂；一片立板（前後兩面）＋沿著輪廓凸出來的線腳
    const pr = [...BELL.slice(1).reverse().map(([x, y]) => [-x, y]), ...BELL].map(([x, y]) => [cx + x * hw, ys + (yt - ys) * y]), m = pr.length, q = (p, zz, d = 0) => G.p(p[0], p[1] - d, zz);
    for (let i = 0; i < m - 1; i++) {
      const a = pr[i], b = pr[i + 1], A0 = [a[0], yb], B0 = [b[0], yb];
      fan(P, [G.p(a[0], yb, 0), G.p(b[0], yb, 0), q(b, 0, t), q(a, 0, t)], white); fan(P, [G.p(B0[0], yb, -0.35), G.p(A0[0], yb, -0.35), q(a, -0.35), q(b, -0.35)], white, 0.8);
      fan(P, [q(a, z, t), q(b, z, t), q(b, z), q(a, z)], trim); fan(P, [q(a, z), q(b, z), q(b, -0.35), q(a, -0.35)], trim, 0.97); fan(P, [q(a, 0, t), q(b, 0, t), q(b, z, t), q(a, z, t)], trim, 0.55);
    }
    for (const s of [-1, 1]) { const x = cx + s * (hw - 0.35); G.box(P, x - 0.55, x + 0.55, yb, ys + 0.12, -0.36, z + 0.12, trim, 'fblrtd'); } // 兩端的墩子
    const M = 14, r = Math.min(0.95, hw * 0.16), cy = yb + (yt - yb) * 0.5; fan(P, Array.from({ length: M }, (_, i) => G.p(cx + r * Math.cos(i / M * 6.2832), cy + r * Math.sin(i / M * 6.2832), 0.05)), greyD); // 圓盤
  };
  const board = (G, x0, x1, y0, y1, uv, k = 1) => { const f = 0.16; G.box(P, x0 - f, x1 + f, y0 - f, y0, 0, 0.16, trim, 'flrtd'); G.box(P, x0 - f, x1 + f, y1, y1 + f, 0, 0.1, trim, 'flrtd'); for (const [a, b] of [[x0 - f, x0], [x1, x1 + f]]) G.box(P, a, b, y0, y1, 0, 0.1, trim, 'flr'); if (uv) panel(S, G, x0, x1, y0, y1, 0.03, uv, { r: 1.06, g: 1.08, b: 1.11 }); else face(P, G, x0, x1, y0, y1, grey, 0.03, k); }; // 灰板（以前掛廣告的地方，留素面）
  const tower = (a, b, side, o = {}) => { // a → b：正面左右兩端；side：兩側往後多深；o：{ l, r 要不要做那一側, base 底下有沒有牆, top 山牆頂, uv 橫條上的字 }
    const e = E(a, b), G = e.G, w = e.w, l = o.l !== false, r = o.r !== false, sd = (l ? 'l' : '') + (r ? 'r' : ''), xl = l ? 0.5 : 0, xr = r ? 0.5 : 0, pw = Math.min(1.15, w * 0.1), q = (x, y, z) => G.p(x, y, z);
    G.box(P, 0, w, BASE, TE, -side, 0, white, 'f' + sd); if (o.base !== false) G.box(P, l ? 0.2 : 0, w - (r ? 0.2 : 0), YB, BASE, -side, -0.2, plinth, 'f' + sd); else flat(P, [a, b, [b[0], b[1] + (a[0] < b[0] ? 1 : -1) * side], [a[0], a[1] + (a[0] < b[0] ? 1 : -1) * side]], BASE, plinth, 0.6, true);
    const ring = (y0, y1, z, c = trim, f = 'ftd') => { // 繞著三面的線腳（端牆是斜的那一座：正面和側面分開畫，不然後半截會穿出斜牆）
      const xa = -Math.min(z, xl), xb = w + Math.min(z, xr); if (!o.skew) { G.box(P, xa, xb, y0, y1, -side, z, c, f + sd); return; }
      G.box(P, xa, xb, y0, y1, -0.25, z, c, f + sd); if (l) G.box(P, xa, 0, y0, y1, -side, -0.25, c, 'l' + f.slice(1)); if (r) G.box(P, w, xb, y0, y1, -side, -0.25, c, 'r' + f.slice(1));
    };
    ring(BASE - 0.05, BASE + 0.3, 0.22); ring(24.75, 25.05, 0.18); ring(CO, CO + 0.28, 0.32); ring(CO + 0.28, CT, 0.6); ring(CT, 28.1, 0.12, white, 'ft'); ring(C2, C2 + 0.7, 0.4); ring(TE - 0.1, TE + 0.25, 0.42);
    for (const x of [0.35, w - 0.35 - pw]) { // 灰壁柱：底座、柱身、一節一節的柱頭；上面一層再一小段
      G.box(P, x - 0.08, x + pw + 0.08, BASE + 0.3, 9, 0, 0.24, trim, 'flrt'); G.box(P, x, x + pw, 9, 22.8, 0, 0.16, grey, 'flr'); for (let i = 0; i < 3; i++) G.box(P, x - 0.04 - 0.05 * i, x + pw + 0.04 + 0.05 * i, 22.8 + 0.62 * i, 23.3 + 0.62 * i, 0, 0.22 + 0.06 * i, greyD, 'flrtd'); G.box(P, x, x + pw, 23, 24.75, 0, 0.15, grey, 'flr'); G.box(P, x, x + pw, 28.1, C2, 0, 0.12, grey, 'flr');
    }
    if (o.base !== false) { const z = -0.2, x = w * 0.12; G.box(P, x, x + 3.6, YB, 4.9, z, z + 0.08, door, 'flrt'); for (let i = 0; i < 6; i++) face(n, G, x, x + 3.6, 1.6 + 0.5 * i, 1.64 + 0.5 * i, greyD, z + 0.092); const c = x + 4.7; face(Q, G, c, c + 3.4, 2.4, 4.9, cave, z + 0.012, 1.4); for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) face(n, G, c + 0.05 + j * 0.565, c + 0.49 + j * 0.565, 2.47 + i * 0.62, 2.94 + i * 0.62, conc, z + 0.05); }
    const m = w * 0.24; board(G, m, w - m, 16.9, 23.4); board(G, m, w - m, 9.1, 15.4); board(G, w * 0.14, w * 0.86, 32.4, 34.1, o.uv, 0.97);
    bell(G, w / 2, w / 2 + (l && r ? 0.4 : 0.1), TE + 0.25, TE + 1.5, o.top || 39.2);
    // 後面的小雙坡屋頂：屋脊跟正面垂直，插進大屋面
    const s = a[0] < b[0] ? 1 : -1, c = (a[0] + b[0]) / 2, hw = w / 2 + 0.3, rh = (o.top || 39.2) - 1.1, ye = TE + 0.05, bq = (h) => RQ - s * (RT - h) / SLP, f0 = a[1] + s * 0.3, h = (p) => rh - (rh - ye) * Math.abs(p[0] - c) / hw;
    slope([[c, f0], [c, bq(rh)], [c - hw, bq(ye)], [c - hw, f0]], h, roofC, true); slope([[c, f0], [c, bq(rh)], [c + hw, bq(ye)], [c + hw, f0]], h, roofC, true, 0.95);
    return e;
  };

  // ================================================================ 圓拱段：拱、灰壁柱、綠護牆；上面一層退進去的陽台
  const arcade = (a, b, cnt, back, o = {}) => {
    const e = E(a, b), G = e.G, w = e.w, bw = w / cnt, pl = 0.78, holes = Array.from({ length: cnt }, (_, i) => ({ x0: bw * i + pl, x1: bw * (i + 1) - pl, y0: BASE - 0.05, y1: 27.05, arch: true })), q = (x, y, z) => G.p(x, y, z);
    wall(P, G, 0, w, BASE - 0.05, 27.45, holes, white, { depth: 0.5, seg: o.seg || 8, kr: 0.72 }); decks(e, 0.62, w - 0.62, holes, { fancy: o.fancy, cols: true, dp: 5.5 });
    for (let i = 0; i <= cnt; i++) { const c = Math.min(w - 0.62, Math.max(0.62, bw * i)), x = c - 0.5; G.box(P, x, x + 1, 9, 25.1, 0, 0.18, grey, 'flr'); G.box(P, x - 0.12, x + 1.12, BASE + 0.1, 9, 0, 0.28, trim, 'flrt'); G.box(P, x - 0.1, x + 1.1, 25.1, 25.6, 0, 0.3, trim, 'flrtd'); G.box(np, c - 0.3, c + 0.3, 26, 26.6, 0, 0.16, trim, 'flrtd'); }
    G.box(P, 0, w, 27.45, 27.75, -0.3, 0.3, trim, 'fd'); G.box(P, 0, w, 27.75, 28.15, -0.3, 0.55, trim, 'ftd'); G.box(P, 0, w, BASE - 0.35, BASE + 0.1, -0.3, 0.35, trim, 'ftd');
    // 頂樓陽台：白矮牆、灰柱、灰樑，後面退進去的灰牆
    const zb = -2.6; face(P, G, 0, w, 28.15, 31.8, plinth, zb, 0.85); fan(P, [q(0, 30.7, zb), q(w, 30.7, zb), q(w, 30.7, 0), q(0, 30.7, 0)], plinth, 0.5); fan(A, [q(0, 28.16, 0), q(w, 28.16, 0), q(w, 28.16, zb), q(0, 28.16, zb)], conc);
    G.box(P, 0, w, 28.15, 28.55, -0.25, -0.02, white, 'ft'); G.box(P, 0, w, 30.7, 31.8, -0.3, 0, plinth, 'f'); for (let i = 0; i <= cnt; i++) { const c = Math.min(w - 0.3, Math.max(0.3, bw * i)); G.box(P, c - 0.28, c + 0.28, 28.55, 30.7, -0.4, 0, plinth, 'flr'); if (i < cnt) railing(G, c + 0.28, c + bw - 0.28, 28.55, -0.14, false, white); }
    for (let i = 0; i < cnt; i++) glz(G, bw * i + 1, bw * i + 3.2, 28.6, 30.4, zb + 0.03, glassC, 2, 0.9);
    // 底下：退進去的玻璃（中間往外鼓）、灰色的基座、鐵捲門、通風花磚
    const g0 = 1.5, g1 = w - 2.6, M = 5, X = (i) => g0 + (g1 - g0) * i / M, Z = (i) => -1.6 + 1.5 * Math.sin(Math.PI * i / M), zz = -2.2, yg = 3.7;
    face(P, G, 0, w, YB, BASE, plinth, zz, 0.92); fan(P, [q(0, BASE - 0.32, zz), q(w, BASE - 0.32, zz), q(w, BASE - 0.32, 0), q(0, BASE - 0.32, 0)], plinth, 0.55);
    for (let i = 0; i < M; i++) { const c = [q(X(i), yg, Z(i)), q(X(i + 1), yg, Z(i + 1)), q(X(i + 1), BASE - 0.35, Z(i + 1)), q(X(i), BASE - 0.35, Z(i))]; fan(CU, c, glassC, 0.95 + 0.25 * rnd(i, 3), [[0, 0.1], [4, 0.1], [4, 1], [0, 1]]); fan(P, [q(X(i), yg - 0.4, Z(i)), q(X(i + 1), yg - 0.4, Z(i + 1)), q(X(i + 1), yg, Z(i + 1) + 0.05), q(X(i), yg, Z(i) + 0.05)], trim, 0.9); fan(P, [q(X(i), yg - 0.4, zz), q(X(i + 1), yg - 0.4, zz), q(X(i + 1), yg - 0.4, Z(i + 1)), q(X(i), yg - 0.4, Z(i))], plinth, 0.5); }
    for (const [i, x] of [[0, 1], [1, 5.6], [2, 10.2], [3, 14.8], [4, 19.4], [5, 24]]) { if (x + 3.6 > w) break; if (i % 3 === 1) { face(Q, G, x, x + 3.6, YB, 2.95, cave, zz + 0.02, 1.3); for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) G.box(n, x + c * 0.6 + 0.06, x + c * 0.6 + 0.54, 0.6 + r * 0.6, 1.14 + r * 0.6, zz, zz + 0.05, conc, 'f', 0); } else { G.box(P, x, x + 3.6, YB, 2.95, zz, zz + 0.06, door, 'flrt'); for (let r = 0; r < 5; r++) face(n, G, x, x + 3.6, 0.45 + 0.5 * r, 0.49 + 0.5 * r, greyD, zz + 0.072); } }
    if (o.end) { const s = a[0] < b[0] ? 1 : -1; wallAt(P, b, [b[0], back], YB, 31.8, white, 0.95); }
    return e;
  };

  // ================================================================ 西北面
  const pel = kit.art(400, 77, (g, w, h) => { g.fillStyle = '#93a3af'; g.fillRect(0, 0, w, h); g.fillStyle = '#123f2b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 74px "Barlow Condensed", "Arial Narrow", sans-serif'; [...'PELITA'].forEach((c, i) => g.fillText(c, w / 2 + [-106, -62, -22, 8, 36, 80][i] * 1.25, h * 0.54)); });
  const QC = 3.9, QA = 4.6, PC = NE(QC);
  { // 北端那一格
    const e = E([PC, QC], [1.55, QC]), G = e.G, w = e.w, h = [{ x0: 0.5, x1: w - 0.02, y0: BASE - 0.05, y1: 23.1 }], q = (x, y, z) => G.p(x, y, z);
    wall(P, G, 0, w, BASE - 0.05, CO, h, white, { depth: 0.5 }); decks(e, 0.05, w - 0.05, h, { n: 5, top: 23.6, fancy: true });
    G.box(P, -0.12, w, 24.75, 25.05, 0, 0.18, trim, 'fltd'); G.box(P, 0, w, CO, CO + 0.28, 0, 0.32, trim, 'fltd'); G.box(P, 0, w, CO + 0.28, CT, 0, 0.6, trim, 'fltd'); G.box(P, 0, w, CT, 28.15, -0.25, 0, white, 'ft'); railing(G, 0.4, w, 28.15, -0.12, false, white);
    G.box(P, 0, 0.4, 28.15, 31.7, -0.4, 0, white, 'flr'); face(Q, G, 0, w, 28, 31.8, cave, -2.4, 1.6); for (let i = 1; i < 6; i++) G.box(n, 0.4 + (w - 0.4) * i / 6 - 0.04, 0.4 + (w - 0.4) * i / 6 + 0.04, 28.15, 31.6, -0.6, -0.54, iron, 'f', 0); fan(A, [q(0, 28.05, -0.2), q(w, 28.05, -0.2), q(w, 28.05, -2.4), q(0, 28.05, -2.4)], conc); fan(P, [q(0, 31.6, -2.4), q(w, 31.6, -2.4), q(w, 31.6, 0), q(0, 31.6, 0)], plinth, 0.6);
    face(P, G, 0, 0.45, YB, BASE, white); face(P, G, 0, w, YB, 3.6, plinth, -0.1); face(Q, G, 0.45, w, 3.6, BASE, cave, -2.5, 1.2); fan(P, [q(0.45, 3.6, 0), q(w, 3.6, 0), q(w, 3.6, -2.5), q(0.45, 3.6, -2.5)], conc, 0.8); fan(P, [q(0.45, 3.6, -2.5), q(0.45, 3.6, 0), q(0.45, BASE, 0), q(0.45, BASE, -2.5)].reverse(), white, 0.7); G.box(P, 0.45, w, 3.6, 4.5, -0.3, 0, green, 'ft'); railing(G, 0.45, w, 4.5, -0.15, false);
  }
  tower([1.55, 0.05], [13.75, 0.05], 8.2, { uv: pel });
  arcade([13.75, QA], [36.4, QA], 3, 12.5, { fancy: true, end: true });
  tower([36.4, 8], [45.9, 8], 5.4, { base: false, top: 38.9 });
  { // 西端：素白的轉角、底下架空（白圓柱、退進去的牆）
    const e = E([45.9, 10], [49.9, 10]), G = e.G; face(P, G, 0, e.w, BASE, RH(10) - 0.1, white); G.box(P, 0, e.w + 0.2, CO + 0.28, CT, 0, 0.3, trim, 'frtd'); G.box(P, 0, e.w, BASE - 0.05, BASE + 0.3, 0, 0.2, trim, 'ftd');
    flat(P, [[45.9, 10], [49.9, 10], [50.1, 12.5], [45.9, 12.5]], BASE, plinth, 0.6, true); const g = wallAt(P, [36.4, 12.5], [50.08, 12.5], YB, BASE, plinth, 0.95);
    glz(g.G, 1, 6.4, 1.9, 5, 0.03, glassC, 4); g.G.box(P, 7.2, 11.6, YB, 4.9, 0, 0.06, door, 'flrt'); for (let r = 0; r < 6; r++) face(n, g.G, 7.2, 11.6, 1.9 + 0.5 * r, 1.94 + 0.5 * r, greyD, 0.072); face(Q, g.G, 6.6, 7, YB, 4.4, cave, 0.03);
    for (const [p, q] of [[37.1, 8.7], [45.2, 8.7], [49.3, 10.7]]) { const c = L(p, q); cyl(P, F, c[0], c[1], 0.45, 0.45, YB, BASE, white, { seg: 10 }); }
  }
  // 圓拱段前面到路邊：矮台座、綠護牆（真正的弧形坡道在外框外）
  {
    const y = 2, ln = [[13.75, 0.35], [37.9, -0.9], [40.2, 3.4], [48.4, 3], [48.5, 5.9], [52.4, 10.2]], hh = 0.95;
    flat(P, [...ln, [50.08, 12.5], [36.4, 12.5], [36.4, 6.8], [13.75, 6.8]], y, conc, 1.4);
    for (let i = 0; i < ln.length - 1; i++) { const e = E(ln[i], ln[i + 1]), m = Math.max(1, Math.round(e.w / 2.6)); e.G.box(P, 0, e.w, YB, y + hh, -0.22, 0, green, 'fbt'); for (let k = 0; k <= m; k++) { const x = Math.min(e.w - 0.18, Math.max(0.18, e.w * k / m)); e.G.box(np, x - 0.18, x + 0.18, y + hh, y + hh + 0.6, -0.24, 0.02, green, 'fblrt'); if (k < m) for (const v of [0.18, 0.42]) fan(na, [e.G.p(x, y + hh + v, -0.11), e.G.p(e.w * (k + 1) / m, y + hh + v, -0.11), e.G.p(e.w * (k + 1) / m, y + hh + v + 0.05, -0.11), e.G.p(x, y + hh + v + 0.05, -0.11)], iron); } }
  }

  // ================================================================ 東南面（照西北面的語彙）
  const S1 = [NE(37.1), 8.6], S2 = [38.9, SW(36.75)];
  tower([S1[1], 37.1], [S1[0], 37.1], 8.4, { r: false, uv: pel, skew: true });
  arcade([S2[0], 33.4], [S1[1], 33.4], 4, 0, { seg: 6 });
  tower([S2[1], 36.75], [S2[0], 36.75], 8.05, { l: false, skew: true });

  // ================================================================ 東北面：大山牆
  const trimAt = (G, x0, y0, x1, y1, t = 0.6, z = 0.3) => { const q = (x, y, zz) => G.p(x, y, zz); fan(P, [q(x0, y0 - t, z), q(x1, y1 - t, z), q(x1, y1, z), q(x0, y0, z)], trim); fan(P, [q(x0, y0 - t, 0), q(x1, y1 - t, 0), q(x1, y1 - t, z), q(x0, y0 - t, z)], trim, 0.55); fan(P, [q(x0, y0, z), q(x1, y1, z), q(x1, y1, -0.3), q(x0, y0, -0.3)], trim, 0.95); };
  {
    const e = E([NE(37.1), 37.1], [NE(QC), QC]), G = e.G, w = e.w, k = w / (37.1 - QC), X = (q) => (37.1 - q) * k, hs = [[31.6, 25.6], [23.8, 17.8], [16, 10]].map(([a, b]) => ({ x0: X(a), x1: X(b), y0: BASE - 0.05, y1: 23.5 }));
    wall(P, G, 0, w, BASE - 0.05, CO, hs, white, { depth: 0.5 }); decks(e, X(32.4), X(9.2), hs, { top: 24.2, dp: 4, n: 5 });
    fan(P, [[0, CO], [w, CO], [w, RH(QC)], [X(RQ), RT - 0.1], [X(28.3), TE], [0, TE]].map(([x, y]) => G.p(x, y, 0)), white);
    trimAt(G, X(28.3), TE + 0.15, X(RQ), RT + 0.15); trimAt(G, X(RQ), RT + 0.15, w, RH(QC) + 0.15);
    G.box(P, 0, w, 24.75, 25.05, 0, 0.18, trim, 'ftd'); G.box(P, 0, w, CO, CO + 0.28, 0, 0.3, trim, 'ftd'); G.box(P, 0, w, CO + 0.28, CT, 0, 0.3, trim, 'f'); G.box(P, 0, w, BASE - 0.3, BASE + 0.15, 0, 0.25, trim, 'ftd');
    for (const q of [34.6, 32.7, 24.7, 16.9, 8.4, 5.2]) { const x = X(q); G.box(P, x - 0.55, x + 0.55, BASE + 0.15, 24.75, 0, 0.16, grey, 'flr'); G.box(np, x - 0.65, x + 0.65, 23.2, 24.75, 0, 0.24, greyD, 'flrd'); }
    face(P, G, 0, w, YB, BASE, plinth, -0.12); for (let i = 0; i < 5; i++) { const x = 3 + i * 6; if (i % 2) glz(G, x, x + 3.4, 2.6, 5, -0.1, glassC, 3); else { G.box(P, x, x + 3.6, YB, 4.6, -0.12, -0.06, door, 'flrt'); } }
    // 山牆中間一塊小的圓弧山牆
    G.box(P, X(23), X(14), 28.2, 28.6, 0, 0.35, trim, 'flrtd'); { const g = new Frame(...[G.p(0, 0, 0.12)].map((o) => [o[0], o[2]])[0], G.tx, G.tz, G.nx, G.nz); bell(g, X(RQ), 4.6, 28.6, 29.4, 33.4, 0.22, 0.45); }
    G.box(P, X(33.2), X(30.2), 28.4, 33, 0, 0.06, grey, 'flrt');
  }
  // ================================================================ 西南面：山牆，前面接螺旋坡道頭
  {
    const e = E([SW(10), 10], [SW(36.75), 36.75]), G = e.G, w = e.w, k = w / 26.75, X = (q) => (q - 10) * k;
    face(P, G, X(12.5), w, YB, BASE, plinth); face(P, G, 0, w, BASE, CO, white); fan(P, [[0, CO], [w, CO], [w, TE], [X(28.3), TE], [X(RQ), RT - 0.1], [0, RH(10) - 0.1]].map(([x, y]) => G.p(x, y, 0)), white);
    trimAt(G, 0, RH(10) + 0.15, X(RQ), RT + 0.15); trimAt(G, X(RQ), RT + 0.15, X(28.3), TE + 0.15); G.box(P, 0, w, CO, CO + 0.28, 0, 0.3, trim, 'ftd'); G.box(P, 0, w, CO + 0.28, CT, 0, 0.3, trim, 'f');
    board(G, w - 5.2, w - 1.1, 10.6, 25.4); G.box(P, w - 0.9, w - 0.1, BASE, 24.75, 0, 0.14, grey, 'flr');
  }
  const HC = [50.9, 21.4], HP = 10.7, HQ = 11.4, HN = 14, HF = 61.9, ring = (r, a0 = -90, a1 = 90, m = HN) => Array.from({ length: m + 1 }, (_, i) => { const t = (a0 + (a1 - a0) * i / m) * Math.PI / 180; return [HC[0] + (HP + r) * Math.cos(t), HC[1] + (HQ + r) * Math.sin(t)]; }); // 從西北繞到東南
  {
    const o = ring(0), m = ring(-0.3), c = ring(-4.6), quad = (B, a, b, p, q2, y0, y1, col, k) => fan(B, [Y(a, y0), Y(b, y0), Y(q2, y1), Y(p, y1)], col, k), top = 27;
    for (let i = 0; i < HN; i++) {
      const g = E(c[i], c[i + 1]); face(Q, g.G, 0, g.w, BASE, top, cave, 0, 1.3); const e = E(o[i], o[i + 1]), hide = i === 6 || i === 7; // 正中間兩格在白板後面
      for (const y of [BASE + 0.2, ...LV, top]) { const last = y === top, base = y < SL, yt = base ? SL : y, h = base ? 1.1 : BD; quad(A, m[i], m[i + 1], c[i], c[i + 1], yt - h + 0.2, yt - h + 0.2, last ? conc : deck, last ? 1 : 0.8); if (hide) continue; face(P, e.G, 0, e.w, yt - h, yt, base ? white : green); quad(P, o[i], o[i + 1], m[i], m[i + 1], yt, yt, base ? white : green, 1); for (const v of [0.2, 0.44]) quad(na, m[i], m[i + 1], m[i], m[i + 1], yt + v, yt + v + 0.06, iron, 1); if (i % 2) e.G.box(np, -0.14, 0.14, yt, yt + 0.62, -0.26, -0.02, base ? white : green, 'flrt'); }
    }
    // 底層：退進去的店面、一圈白圓柱
    const s = ring(-2.6); for (let i = 0; i < HN; i++) { const e = E(s[i], s[i + 1]); face(P, e.G, 0, e.w, YB, 2.1, plinth); if (i % 3 === 2) face(P, e.G, 0, e.w, 2.1, BASE, plinth); else { glz(e.G, 0, e.w, 2.1, 5.2, 0, glassC, 2, 0.9 + 0.2 * rnd(i, 1)); face(P, e.G, 0, e.w, 5.2, BASE, plinth); } fan(P, [Y(s[i], BASE - 0.02), Y(s[i + 1], BASE - 0.02), Y(o[i + 1], BASE - 0.02), Y(o[i], BASE - 0.02)].reverse(), plinth, 0.55); }
    const cs = ring(-0.6); for (const i of [0, 2, 4, 10, 12, 14]) { const l = L(...cs[i]); cyl(P, F, l[0], l[1], 0.42, 0.42, YB, BASE, white, { seg: 8 }); }
    // 正前方直立的白板：灰板上一排自己設計的菱形勾紋＋名字
    const Q0 = 16.4, Q1 = 27, f = E([HF, Q0], [HF, Q1]), G = f.G, w = f.w; G.box(P, 0, w, 4.6, 23.6, -2.4, 0, white, 'fblrtd'); G.box(P, 1.7, w - 1.7, 23.6, 27.6, -0.9, 0.2, trim, 'fblrt'); G.box(P, w / 2 - 1.6, w / 2 + 1.6, YB, 4.6, -2.4, -0.3, plinth, 'flr');
    const AW = 110, AH = 385, art = kit.art(AH, AW, (g) => { // 直的圖橫著放進字圖集（圖集是一排一排放的，太高的格子會浪費一整排）
      g.translate(0, AW); g.rotate(-Math.PI / 2); g.fillStyle = '#93a3af'; g.fillRect(0, 0, AW, AH); g.lineJoin = 'miter'; const cx = AW / 2;
      for (let i = 0; i < 4; i++) { const y = 60 + i * 75, dia = (a, b) => { g.beginPath(); g.moveTo(cx, y - b); g.lineTo(cx + a, y); g.lineTo(cx, y + b); g.lineTo(cx - a, y); g.closePath(); }; g.fillStyle = '#2f6b4a'; dia(40, 36); g.fill(); g.fillStyle = '#e9edf1'; dia(29, 26); g.fill(); g.fillStyle = '#2f6b4a'; dia(17, 15); g.fill(); g.fillStyle = '#c9574a'; dia(7, 6); g.fill();
        g.strokeStyle = '#e9edf1'; g.lineWidth = 5; for (const s of [-1, 1]) for (const t of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 50, y + t * 34); g.lineTo(cx + s * 50, y + t * 14); g.lineTo(cx + s * 38, y + t * 26); g.stroke(); } }
      g.fillStyle = '#1f5a3f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 38px "Barlow Condensed", "Arial Narrow", sans-serif'; g.fillText('PELITA', cx, AH - 34);
    });
    fan(S, [G.p(2, 6.2, 0.23), G.p(w - 2, 6.2, 0.23), G.p(w - 2, 27.3, 0.23), G.p(2, 27.3, 0.23)], { r: 1.06, g: 1.08, b: 1.11 }, 1, [[art[2], art[1]], [art[2], art[3]], [art[0], art[3]], [art[0], art[1]]]); for (const [a, b, c2, d] of [[1.7, 2, 5.9, 23.6], [w - 2, w - 1.7, 5.9, 23.6], [2, w - 2, 5.9, 6.2]]) G.box(P, a, b, c2, d, 0, 0.3, trim, 'flrtd'); G.box(P, 2, w - 2, 6.2, 23.6, 0, 0.2, grey, 't');
    for (const x of [1, w - 1]) G.box(n, x - 0.12, x + 0.12, 7.3, 7.9, 0, 0.35, C('#565d61'), 'flrtd', 0);
    // 頂上：樓梯間圓筒、灰色直柱、小圓弧山牆
    const D = (r, m2 = 10) => Array.from({ length: m2 + 1 }, (_, i) => { const t = (-90 + 180 * i / m2) * Math.PI / 180; return [51.3 + r * Math.cos(t), HC[1] + r * Math.sin(t)]; }), d = D(4.6); for (let i = 0; i < 10; i++) wallAt(P, d[i], d[i + 1], 26.1, 33.7, plinth, 1.02);
    const b = E([57.3, HC[1] - 2], [57.3, HC[1] + 2]); b.G.box(P, 0, 4, 26.1, 33.7, -2.4, 0, white, 'flr'); b.G.box(P, 0.5, 3.5, 26.4, 33.3, 0, 0.1, grey, 'flrt'); rod(Q, b.G.p(2, 30, 0.4), b.G.p(2, 46, 0.4), 0.09, 0.05, iron, { seg: 4 });
    const h = E([57.5, HC[1] - 6.2], [57.5, HC[1] + 6.2]); h.G.box(P, 0, h.w, 33.7, 34.2, -6.9, 0.25, trim, 'flrd'); bell(h.G, h.w / 2, h.w / 2 + 0.2, 34.2, 34.9, 37.9, 0.3, 0.5);
    const c0 = HC[1], hf = (p) => 37 - (37 - 34.2) * Math.abs(p[1] - c0) / 6.4; for (const s2 of [-1, 1]) slope([[57.4, c0], [57.4, c0 + s2 * 6.4], [50.6, c0 + s2 * 6.4], [50.6, c0]], hf, roofC, false, s2 > 0 ? 0.95 : 1);
  }

  // ================================================================ 大屋頂
  {
    const rn = (q) => NE(q) - 0.15, rs = (q) => SW(q) + 0.2, h = (p) => RH(p[1]), N0 = 14.2, N1 = 28.4, QN = 6.8, YN = RH(QN);
    slope([[rn(3.4), 3.4], [N0, 3.4], [N0, QN], [N1, QN], [N1, 3.4], [36.7, 3.4], [36.7, 9.4], [rs(9.4), 9.4], [rs(RQ), RQ], [rn(RQ), RQ]], h, roofC, false);
    slope([[rn(RQ), RQ], [rs(RQ), RQ], [rs(28.3), 28.3], [SW(28.3) - 0.2, 28.3], [SW(33.9) - 0.2, 33.9], [NE(33.9) + 0.3, 33.9], [NE(28.3) + 0.3, 28.3], [rn(28.3), 28.3]], h, roofC, false, 0.95);
    const fas = (a, b, y0, y1, c = greenD) => { wallAt(P, a, b, y0, y1, c); const s = a[0] < b[0] ? 1 : -1; fan(P, [Y([a[0], a[1] + s * 1.1], y0), Y([b[0], b[1] + s * 1.1], y0), Y(b, y0), Y(a, y0)], plinth, 0.6); }; // 簷口立板＋簷底
    fas([rn(3.4), 3.4], [1.6, 3.4], EV - 0.3, EV, greenD); fas([N1, 3.4], [36.7, 3.4], EV - 0.3, EV, greyD); fas([36.7, 9.4], [rs(9.4), 9.4], RH(9.4) - 0.3, RH(9.4), greyD); fas([38.9, 33.9], [8.6, 33.9], RH(33.9) - 0.3, RH(33.9), greyD);
    fan(P, [Y([36.7, 3.4], EV - 0.3), Y([36.7, 9.4], RH(9.4) - 0.3), Y([36.7, 9.4], RH(9.4)), Y([36.7, 3.4], EV)], greyD);
    // 屋簷往後切的那一段：白牆＋一條小披簷
    wallAt(P, [N0 - 0.5, QN + 0.25], [N1, QN + 0.25], 31, YN - 0.05, white); fas([N0 - 0.4, QN], [N1, QN], YN - 0.25, YN, greyD); slope([[N0 - 0.4, 4.2], [N1, 4.2], [N1, QN + 0.25], [N0 - 0.4, QN + 0.25]], (p) => 31.75 + (p[1] - 4.2) * 0.12, roofD, false); wallAt(P, [N0 - 0.4, 4.2], [N1, 4.2], 31.55, 31.75, greyD); fan(P, [Y([N1, 3.4], EV), Y([N1, QN + 0.25], RH(QN)), Y([N1, QN + 0.25], 31.7), Y([N1, 3.4], 31.6)].reverse(), white, 0.9);
    // 機房氣窗：深紅的淺坡屋頂架在一圈黑百葉上，頂上再一小條
    const p0 = 12.5, p1 = 37.5, q0 = 11.4, q1 = 25.6, ye = 38.3, box = [[p0, q0], [p1, q0], [p1, q1], [p0, q1]], hh = (p) => 41.5 - (41.5 - ye) * Math.abs(p[1] - RQ) / 7.6;
    box.forEach((a, i) => wallAt(P, a, box[(i + 1) % 4], 36, ye, louv)); for (const i of [1, 3]) { const a = box[i], b = box[(i + 1) % 4], e = E(a, b); fan(P, [e.G.p(0, ye, 0), e.G.p(e.w, ye, 0), e.G.p(e.w / 2, 41.4, 0)], louv, 1.2); }
    const O = [[p0 - 0.5, q0 - 0.5], [p1 + 0.5, q0 - 0.5], [p1 + 0.5, q1 + 0.5], [p0 - 0.5, q1 + 0.5]]; slope([O[0], O[1], [O[1][0], RQ], [O[0][0], RQ]], hh, roofD, false); slope([[O[0][0], RQ], [O[1][0], RQ], O[2], O[3]], hh, roofD, false, 0.95); for (const [a, b] of [[O[0], O[1]], [O[2], O[3]]]) wallAt(P, a, b, hh(a) - 0.22, hh(a), C('#8f3a3a'));
    const b2 = [[19, 16.4], [28.5, 16.4], [28.5, 20.6], [19, 20.6]]; b2.forEach((a, i) => wallAt(P, a, b2[(i + 1) % 4], 40, 42.1, louv)); for (const s of [-1, 1]) slope([[18.6, RQ], [28.9, RQ], [28.9, RQ + s * 2.6], [18.6, RQ + s * 2.6]], (p) => 42.7 - Math.abs(p[1] - RQ) * 0.26, roofD, false, s > 0 ? 0.95 : 1);
    // 屋脊
    for (const [a, b] of [[rn(RQ), p0 - 0.5], [p1 + 0.5, rs(RQ)]]) rod(P, Y([a, RQ], RT + 0.02), Y([b, RQ], RT + 0.02), 0.16, 0.16, C('#d86a5c'), { seg: 5 });
  }
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });

  // ---- 碰撞：整圈外緣（底下架空的地方被矮台座、綠護牆擋住，走不進去）
  const col = [[NE(QC), QC], [1.55, QC], [1.55, 0.05], [13.75, 0.05], [13.75, 0.35], [37.9, -0.9], [40.2, 3.4], [48.4, 3], [48.5, 5.9], [52.4, 10.2], ...ring(0).slice(1, 5), [HF, 16.4], [HF, 27], ...ring(0).slice(10), [SW(34), 33.8], [SW(36.75), 36.75], [38.9, 36.75], [38.9, 33.4], [8.6, 33.4], [8.6, 37.1], [NE(37.1), 37.1]];
  col.forEach((c, i) => { const a = L(...c), b = L(...col[(i + 1) % col.length]); site.seg(a[0], a[1], b[0], b[1]); });
}
