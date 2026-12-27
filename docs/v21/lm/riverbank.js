// Riverbank Suites ＋ Imperial Riverbank Hotel（Jalan Tunku Abdul Rahman）：一整組桃橘色的飯店。
// 左邊是幾乎沒有窗的高塊（盲窗、凹板、短短的窗楣），右邊是有山花、大圓柱、整排寬窗的飯店，中間凹進去一彎灰綠色玻璃；
// 一條深石板灰的菱格紋腰帶繞著裙樓走一圈，到門口變成往街上鼓出去的弧形大雨庇，上面金色的 RIVERBANK SUITES。
// 後面（河邊）是三層高的裙樓，屋頂有泳池。參考：/home/claude/refs/landmarks/riverbank_streetview.png、riverbank_plan_overlay.png
import { C, paint, shade, wall, panel, fan, box, cyl, lathe, hood, coneRoof, curtainUV, Frame } from '../lmkit.js';
const THREE = window.THREE;

// 直線筆畫的字母：[寬, [一筆的點…]]，格子高 1
const arc = (cx, cy, rx, ry, a0, a1, m) => Array.from({ length: m + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / m) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const bowl = (cy, ry, rx = 0.24) => [[0.08, cy + ry], ...arc(0.32, cy, rx, ry, 90, -90, 5), [0.08, cy - ry]];
const GLYPH = {
  A: [0.74, [[[0, 0], [0.34, 1], [0.68, 0]], [[0.12, 0.3], [0.56, 0.3]]]], B: [0.68, [[[0.08, 0], [0.08, 1]], bowl(0.73, 0.21, 0.22), bowl(0.29, 0.23)]],
  E: [0.62, [[[0.08, 0], [0.08, 1]], [[0.08, 0.94], [0.54, 0.94]], [[0.08, 0.52], [0.48, 0.52]], [[0.08, 0.06], [0.54, 0.06]]]], H: [0.76, [[[0.08, 0], [0.08, 1]], [[0.62, 0], [0.62, 1]], [[0.08, 0.52], [0.62, 0.52]]]],
  I: [0.28, [[[0.1, 0], [0.1, 1]]]], K: [0.7, [[[0.08, 0], [0.08, 1]], [[0.6, 1], [0.1, 0.42]], [[0.26, 0.58], [0.62, 0]]]], L: [0.58, [[[0.08, 0], [0.08, 1]], [[0.08, 0.06], [0.5, 0.06]]]],
  M: [0.88, [[[0.08, 0], [0.08, 1], [0.4, 0.2], [0.72, 1], [0.72, 0]]]], N: [0.76, [[[0.08, 0], [0.08, 1], [0.62, 0], [0.62, 1]]]], O: [0.86, [arc(0.38, 0.5, 0.33, 0.45, 0, 360, 12)]],
  P: [0.66, [[[0.08, 0], [0.08, 1]], bowl(0.7, 0.24)]], R: [0.7, [[[0.08, 0], [0.08, 1]], bowl(0.72, 0.22), [[0.3, 0.5], [0.6, 0]]]], T: [0.66, [[[0.3, 0], [0.3, 1]], [[0.02, 0.94], [0.58, 0.94]]]],
  V: [0.72, [[[0.02, 1], [0.34, 0], [0.66, 1]]]], ' ': [0.45, []],
};

export default function build(site, kit) {
  const F = site.F;
  const P = site.K('lwall'), GL = site.K('glass'), CU = site.K('curtain'), A = site.K('awn'), Q = site.K('prop'), FL = site.K('floor');
  const np = site.N('lwall'), ng = site.N('glass'), n = site.N('prop');
  const peach = paint('#e4ab8c'), deep = shade(peach, 0.86), cream = paint('#ebb89b'), slate = C('#56616a'), slateHi = C('#7d8991'), glassG = C('#7fa091'), dark = C('#343b3e'), mull = C('#2c3134'), frameW = C('#d9d4c8'), roofC = C('#9c9890'), green = C('#1f7a4d');

  const u0 = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放得很大：等於素面的油漆牆（照原來的比例鋪，整片高牆會像大理石）

  // ---- 高度
  const B0 = 9.3, B1 = 11.5, DECK = 10.7, TC = 41.9, TT = 45.8, WF = 2.9, WN = 9, WY = 11.6, FR = WY + WF * WN, WC = 39.7, WT = 43.2, CT = 39.4;
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 小工具
  const edge = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, a, b, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  const flat = (B, poly, y, col, k = 1, down = false) => { // 任意多邊形的水平面（預設朝上）
    for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
      const q = t.map((i) => poly[i]); if ((area(q) > 0) !== down) q.reverse();
      fan(B, q.map((p) => F.p(p[0], y, p[1])), col, k, q.map((p) => [p[0] / 3, p[1] / 3]));
    }
  };
  const inset = (poly, d) => poly.map((p, i) => {
    const a = poly[(i + poly.length - 1) % poly.length], b = poly[(i + 1) % poly.length], u = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [(e[0] - s[0]) / l, (e[1] - s[1]) / l]; };
    const t = u(a, p), v = u(p, b), n0 = [-t[1], t[0]], n1 = [-v[1], v[0]], k = 1 + n0[0] * n1[0] + n0[1] * n1[1];
    return [p[0] - (n0[0] + n1[0]) / k * d, p[1] - (n0[1] + n1[1]) / k * d];
  });
  const plain = (G, x0, x1, y0, y1, col = peach, z = 0, k = 1) => panel(P, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  // 有窗格的牆：直的牆墩＋橫的窗間牆，後面一欄一欄深色玻璃。cols：窗的 [x0, x1]；rows：窗的 [窗台高, 窗頂高]
  const grid = (G, w, y0, y1, cols, rows, o = {}) => {
    const d = o.d ?? 0.4, L = cols[0][0], R = cols[cols.length - 1][1];
    let px = 0; for (const [i, c] of [...cols, [w, w]].entries()) { G.box(P, px, c[0], y0, y1, -d, 0, peach, i === 0 ? 'fr' : i === cols.length ? 'fl' : 'flr'); px = c[1]; }
    let py = y0; for (const r of [...rows, [y1, y1]]) { if (r[0] - py > 0.01) G.box(P, L, R, py, r[0], -d, -0.04, o.span || peach, 'ftd'); py = r[1]; }
    cols.forEach(([a, b], i) => {
      if (!o.fine) panel(GL, G, a, b, rows[0][0], rows[rows.length - 1][1], -d + 0.03, null, dark, 0.9 + 0.3 * rnd(i, w));
      rows.forEach(([s, h], j) => {
        if (o.fine) { // 正面：每扇窗自己一片玻璃，有的拉上淺色窗簾；深色窗框
          panel(GL, G, a, b, s, h, -d + 0.03, null, rnd(i * 7 + 3, j + w) > 0.45 ? C('#7d8784') : dark, 0.85 + 0.4 * rnd(i, j));
          const m = Math.max(1, Math.round((b - a) / 1.15)); for (let q = 1; q < m; q++) { const x = a + (b - a) * q / m; panel(n, G, x - 0.05, x + 0.05, s, h, -d + 0.09, null, mull); }
          panel(n, G, a, b, h - 0.62 * Math.min(1, (h - s) / 2.4), h - 0.62 * Math.min(1, (h - s) / 2.4) + 0.08, -d + 0.1, null, mull);
          for (const [p, q, u, v] of [[a, a + 0.08, s, h], [b - 0.08, b, s, h], [a, b, s, s + 0.08], [a, b, h - 0.08, h]]) panel(n, G, p, q, u, v, -d + 0.11, null, frameW);
        } else panel(n, G, (a + b) / 2 - 0.05, (a + b) / 2 + 0.05, s, h, -d + 0.08, null, frameW);
      });
    });
    if (o.sill) for (const [s] of rows) G.box(np, L - 0.15, R + 0.15, s - 0.32, s - 0.06, -0.05, o.sill, cream, 'flrtd');
  };
  const even = (w, bay, ww, mg = 1.2) => { const N = Math.max(1, Math.round((w - mg * 2) / bay)), s = (w - mg * 2) / N; return Array.from({ length: N }, (_, i) => [mg + s * (i + 0.5) - ww / 2, mg + s * (i + 0.5) + ww / 2]); };
  // 深灰的菱格紋腰帶
  const belt = (G, x0, x1, lat = true) => {
    G.box(GL, x0 - 0.13, x1 + 0.13, B0, B1, 0, 0.14, slate, 'flr', 0);
    G.box(GL, x0 - 0.16, x1 + 0.16, B1 - 0.32, B1 + 0.06, -0.1, 0.52, slate, 'flrtd', 0); G.box(GL, x0 - 0.12, x1 + 0.12, B0 - 0.12, B0 + 0.22, -0.1, 0.32, slate, 'flrtd', 0);
    if (!lat) return;
    const y0 = B0 + 0.32, y1 = B1 - 0.4, N = Math.round((x1 - x0) / 0.85), s = (x1 - x0) / N, t = 0.075;
    for (let i = 0; i < N; i++) for (const [a, b, z] of [[y0, y1, 0.17], [y1, y0, 0.185]]) { const x = x0 + i * s, q = [G.p(x, a - t, z), G.p(x + s, b - t, z), G.p(x + s, b + t, z), G.p(x, a + t, z)]; fan(ng, q, slateHi); }
  };
  const coping = (G, w, y, h, proj, col = slate, B = GL) => G.box(B, -proj * 0.4, w + proj * 0.4, y, y + h, -0.45, proj, col, 'fblrtd', B === GL ? 0 : 3);
  const word = (G, text, cx, y, h, z, col) => { // 立體字：正面永遠畫、厚度只在近處畫
    const W = [...text].reduce((s, c) => s + GLYPH[c][0] + 0.08, 0) * h, t = 0.082 * h; let x = cx - W / 2;
    for (const ch of text) {
      for (const ln of GLYPH[ch][1]) for (let i = 0; i < ln.length - 1; i++) {
        const p = [x + ln[i][0] * h, y + ln[i][1] * h], q = [x + ln[i + 1][0] * h, y + ln[i + 1][1] * h], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, e = ln.length > 3 ? 0.03 * h : 0;
        const R = (c, s, d, zz) => G.p(c[0] - uy * t * s + ux * d, c[1] + ux * t * s + uy * d, zz);
        fan(Q, [R(p, -1, -e, z), R(q, -1, e, z), R(q, 1, e, z), R(p, 1, -e, z)], col);
        fan(n, [R(p, -1, -e, z - 0.12), R(q, -1, e, z - 0.12), R(q, -1, e, z), R(p, -1, -e, z)], col, 0.5);
      }
      x += (GLYPH[ch][0] + 0.08) * h;
    }
  };
  const grooves = (G, x0, x1, ys) => ys.forEach((y) => panel(np, G, x0, x1, y, y + 0.06, 0.013, [0, 0, 1, 0.02], shade(peach, 0.68)));
  // 花飾帶：淺色底、一排小菱形
  const frieze = (G, x0, x1, y0, y1) => { G.box(P, x0, x1, y0, y1, 0, 0.1, deep, 'flrtd'); const N = Math.round((x1 - x0) / 0.6), s = (x1 - x0) / N, m = (y0 + y1) / 2, r = (y1 - y0) * 0.36; for (let i = 0; i < N; i++) { const x = x0 + s * (i + 0.5); fan(np, [G.p(x, m - r, 0.115), G.p(x + s * 0.44, m, 0.115), G.p(x, m + r, 0.115), G.p(x - s * 0.44, m, 0.115)], cream); } };

  // ---- 平面：外框往裡縮 0.6，讓腰帶和線腳留在外框裡
  const O = inset(site.local.map((p) => [p[0], p[1]]), 0.6), lz = (a, b, x) => a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
  const ZB = -1.9, A0 = O[3], A1 = [-5, lz(O[3], O[4], -5)], A2 = [-5, ZB], A3 = [A0[0], ZB];
  const S = [8.2, 12.6], T = [13.2, lz(O[4], O[5], 13.2)], R0 = O[5], R1 = [O[5][0] + (O[6][0] - O[5][0]) * (ZB - O[5][1]) / (O[6][1] - O[5][1]), ZB], R2 = [8.2, ZB], E0 = [-5, 12.6];

  // ================================================================ 左：Riverbank Suites 高塊
  {
    const { G, w } = edge(A0, A1);
    // 地面兩層：便利商店（素面深綠雨棚）、二樓一長條深色窗、花飾帶、平頂小門廊
    const WIN = [1.0, 8.4];
    grid(G, 9.4, 0, B0, [WIN], [[0.25, 3.3], [6.0, 8.7]], { fine: true });
    plain(G, 9.4, w, 0, B0); G.box(P, 11.8, w, 0, 0.45, 0, 0.14, deep, 'flrt'); grooves(G, 9.4, w, [1.3, 2.6, 3.9, 5.2, 6.5, 7.8]);
    frieze(G, WIN[0] - 0.2, WIN[1] + 0.2, 4.95, 5.7); G.box(np, WIN[0] - 0.2, WIN[1] + 0.2, 5.76, 5.95, 0, 0.22, cream, 'flrtd');
    const awn = C('#1f4a35'), aw = [[0.7, 4.7, 0.03], [6.6, 4.7, 0.03], [6.6, 3.75, 1.5], [0.7, 3.75, 1.5]].map((p) => G.p(...p));
    fan(A, [aw[3], aw[2], aw[1], aw[0]], awn, 1.1); fan(A, [G.p(0.7, 3.4, 1.5), G.p(6.6, 3.4, 1.5), aw[2], aw[3]], awn, 0.9);
    for (const x of [0.7, 6.6]) fan(A, [G.p(x, 3.75, 0.03), G.p(x, 3.75, 1.5), G.p(x, 4.7, 0.03)], awn, 0.75);
    G.box(P, 7.0, 11.6, 3.0, 3.75, 0, 1.6, peach, 'flrtd'); G.box(P, 6.85, 11.75, 3.75, 3.95, 0, 1.75, cream, 'flrtd');
    for (const x of [7.2, 11.0]) G.box(P, x, x + 0.4, 0, 3.0, 1.05, 1.45, peach, 'fblr');
    panel(GL, G, 9.5, 10.9, 0.1, 2.5, 0.03, null, dark); G.box(n, 9.4, 11.0, 2.5, 2.62, 0, 0.12, frameW, 'flrtd', 0);
    { const p = (x) => [A0[0] + (A1[0] - A0[0]) * x / w, A0[1] + (A1[1] - A0[1]) * x / w + 1.25]; for (const x of [7.4, 11.2]) site.post(...p(x), 0.3); }
    G.box(GL, 15.4, 19.4, 5.0, 6.1, 0, 0.1, C('#22272a'), 'flrtd', 0); // 小黑牌（沒有字）
    belt(G, 0, 16);

    // 腰帶以上：基座 → 一欄一欄的盲窗、大凹板、窄窗
    const Y = B1 + 2.6, FH = 3.25, N = 8, YE = Y + FH * N, X1 = [4.0, 7.6], XB = [9.0, 14.9], X2 = [16.0, 18.0], XW = [19.35, 20.4];
    plain(G, 0, w, B1 - 0.1, Y - 0.6); for (const x of [4, 7.9, 15.2, 18.6]) G.box(np, x, x + 0.22, B1, Y - 0.8, 0, 0.1, cream, 'flr');
    G.box(P, 0, w, Y - 0.85, Y - 0.55, 0, 0.42, cream, 'flrtd'); G.box(P, 0, w, Y - 0.3, Y - 0.1, 0, 0.25, cream, 'flrtd'); plain(G, 0, w, Y - 0.6, Y);
    const col = (x0, x1, hx, win) => { // 一欄：每層一個凹框，上緣一塊凸出來的短楣
      for (let j = 0; j < N; j++) {
        const y = Y + j * FH, h = win ? { x0: hx[0], x1: hx[1], y0: y + 0.9, y1: y + 2.5 } : { x0: hx[0], x1: hx[1], y0: y + 0.3, y1: y + 2.55 };
        wall(P, G, x0, x1, y, y + FH, [h], peach, { depth: 0.35, kr: 0.72 });
        if (win) { panel(GL, G, h.x0, h.x1, h.y0, h.y1, -0.33, null, dark); G.box(n, h.x0, h.x1, y + 1.65, y + 1.73, -0.33, -0.26, mull, 'f', 0); G.box(np, h.x0 - 0.15, h.x1 + 0.15, h.y0 - 0.16, h.y0, 0, 0.18, cream, 'flrtd'); }
        else { plain(G, h.x0, h.x1, h.y0, h.y1, deep, -0.33); G.box(P, h.x0 - 0.2, h.x1 + 0.2, h.y1, h.y1 + 0.32, 0, 0.42, cream, 'flrtd'); }
      }
    };
    plain(G, 0, X1[0] - 0.4, Y, YE); col(X1[0] - 0.4, 8.0, X1); plain(G, 8.0, XB[0], Y, YE); plain(G, XB[1], X2[0] - 0.3, Y, YE);
    wall(P, G, XB[0], XB[1], Y, YE, [{ x0: XB[0] + 0.02, x1: XB[1] - 0.02, y0: Y + 0.5, y1: YE - 0.7 }], peach, { depth: 0.4, kr: 0.75 }); plain(G, XB[0], XB[1], Y + 0.5, YE - 0.7, shade(peach, 0.95), -0.38);
    col(X2[0] - 0.3, 18.4, X2); plain(G, 18.4, 19, Y, YE); col(19, 20.8, XW, true); plain(G, 20.8, w, Y, YE);
    for (const x of [3.1, 8.15, 15.1, 18.5, 20.95]) G.box(P, x, x + 0.42, Y, YE, 0, 0.16, cream, 'flr'); // 直的扁柱
    for (let j = 0; j < N * 2; j++) { G.box(np, -0.12, 2.6, Y + 0.3 + j * FH / 2, Y + 0.5 + j * FH / 2, 0, j % 2 ? 0.16 : 0.34, cream, 'flrtd'); }
    for (const [a, b] of [[8.7, 15.2], [15.5, 18.4]]) for (const [y, h, p] of [[YE - 0.55, 0.3, 0.35], [YE - 0.25, 0.4, 0.6], [YE + 0.15, 0.22, 0.75]]) G.box(P, a - p * 0.3, b + p * 0.3, y, y + h, 0, p, cream, 'flrtd'); // 凹板上的線腳楣
    // 頂上：深色細簷、退一點的頂層、右邊高起來的一塊
    wall(P, G, 0, w, YE, TT, [{ x0: 2.2, x1: 4.8, y0: TC + 1.2, y1: TC + 3.4, arch: true }], peach, { depth: 0.3 }); plain(G, 2.2, 4.8, TC + 1.2, TC + 3.4, deep, -0.28); hood(np, G, 3.5, TC + 2.1, 1.3, 0.25, 0.18, cream);
    for (const x of [6.4, 11.2, 16]) G.box(np, x, x + 0.4, TC + 0.4, TT, 0, 0.16, cream, 'flr');
    for (const [y, h, p] of [[TC - 0.5, 0.45, 0.3], [TC - 0.05, 0.4, 0.75]]) G.box(p > 0.5 ? GL : P, -p, w + p * 0.3, y, y + h, -0.1, p, p > 0.5 ? slate : cream, 'flrtd', p > 0.5 ? 0 : 3);
    G.box(P, 17.4, w + 0.02, TC + 0.35, 46.8, -4.5, 0.55, peach, 'fblr'); G.box(GL, 17.1, w + 0.3, 46.8, 47.25, -4.8, 0.85, slate, 'fblrtd', 0);
    G.box(GL, -0.3, 17.4, TT, TT + 0.42, -0.45, 0.6, slate, 'fbltd', 0);
    // 兩側和背面
    const LS = edge(A3, A0), RS = edge(A1, A2), BK = edge(A2, A3), rows = Array.from({ length: 9 }, (_, j) => [B1 + 1.5 + j * 3.25, B1 + 3.2 + j * 3.25]);
    grid(LS.G, LS.w, B1 - 0.8, TT, [[3, 5.2], [7.6, 9.8], [12.2, 14.4]], rows, { sill: 0.3 }); grid(BK.G, BK.w, DECK - 0.1, TT, even(BK.w, 3.6, 2.3), rows, { sill: 0.3 });
    plain(RS.G, 0, RS.w, 0, TT); RS.G.box(P, 0, 4.4, 0, 0.45, 0, 0.14, deep, 'flrt');
    for (const s of [LS, BK, RS]) { coping(s.G, s.w, TT, 0.42, 0.5); s.G.box(GL, -0.1, s.w + 0.1, TC - 0.05, TC + 0.35, 0, 0.6, slate, 'flrtd', 0); }
    for (let j = 0; j < 9; j++) LS.G.box(np, LS.w - 2.6, LS.w + 0.12, Y + 0.3 + j * FH, Y + 0.5 + j * FH, 0, 0.32, cream, 'flrtd');
    flat(A, [A0, A1, A2, A3], TT - 0.5, roofC); box(P, F, -21, -11, TT - 0.5, TT + 2.2, 2, 9, peach); box(GL, F, -21.2, -10.8, TT + 2.2, TT + 2.5, 1.8, 9.2, slate, 'fblrtd', 0);
  }

  // ================================================================ 中間：往裡彎的玻璃、三個拱、簷口
  {
    const q = [E0, [-4.1, 12.1], [-0.1, 10.9], [4.0, 10.9], [7.5, 12.0], S], Y0 = B1 - 0.4, NF = 9, FH = (35.3 - Y0) / NF, AY = 35.3;
    q.slice(0, -1).forEach((a, i) => {
      const { G, w } = edge(a, q[i + 1]), side = i === 0 || i === 4;
      if (side) { plain(G, 0, w, Y0, CT); }
      else {
        panel(CU, G, 0, w, Y0, AY, 0, curtainUV(0, w, 0, AY - Y0, w / (i === 2 ? 2 : 1.5), FH), glassG);
        for (let j = 1; j < NF; j++) G.box(np, 0, w, Y0 + j * FH - 0.2, Y0 + j * FH + 0.12, 0, 0.22, slate, 'ftd', 0);
        G.box(P, 0, w, AY - 0.3, AY + 0.35, -0.3, 0.45, peach, 'ftd'); G.box(GL, 0, w, AY + 0.35, AY + 0.6, -0.1, 0.6, slate, 'ftd', 0);
        wall(P, G, 0, w, AY + 0.35, CT - 0.3, [{ x0: 0.65, x1: w - 0.65, y0: AY + 0.7, y1: AY + 2.8, arch: true }], peach, { depth: 0.5 });
        panel(GL, G, 0.6, w - 0.6, AY + 0.7, AY + 2.8, -0.48, null, glassG); hood(np, G, w / 2, AY + 2.8 - (w - 1.3) / 2, (w - 1.3) / 2, 0.22, 0.2, cream);
      }
      G.box(GL, -0.1, w + 0.1, CT - 0.3, CT + 0.15, -0.5, 0.6, slate, 'fbtd', 0);
      if (i) cyl(P, F, a[0], a[1] + 0.15, 0.42, 0.42, Y0, AY + 0.6, peach, { seg: 10 }); // 玻璃之間的圓柱
    });
    flat(A, [...q, R2, A2], CT - 0.4, roofC);
    const b = edge(R2, A2); grid(b.G, b.w, DECK - 0.1, CT, even(b.w, 3.4, 2.2), Array.from({ length: 8 }, (_, j) => [B1 + 1.5 + j * 3.25, B1 + 3.2 + j * 3.25]), { sill: 0.3 }); coping(b.G, b.w, CT - 0.3, 0.45, 0.5);
    box(P, F, -2.5, 6, CT - 0.4, CT + 4, 0, 7.6, peach, 'fblr'); box(GL, F, -2.8, 6.3, CT + 4, CT + 4.4, -0.3, 7.9, slate, 'fblrtd', 0);
  }

  // ================================================================ 右：Imperial Riverbank Hotel
  const wr = (a, b) => Array.from({ length: WN }, (_, j) => [WY + j * WF + a, WY + j * WF + b]);
  const crown = (G, w, x0 = 0, x1 = w) => { // 柱頂楣、飛簷、頂層女兒牆
    G.box(P, x0 - 0.1, x1 + 0.1, FR - 0.1, FR + 0.3, 0, 0.3, cream, 'flrtd'); G.box(P, x0 - 0.2, x1 + 0.2, WC, WC + 0.35, 0, 0.5, cream, 'flrtd'); G.box(P, x0 - 0.35, x1 + 0.35, WC + 0.35, WC + 0.7, 0, 0.85, cream, 'flrtd');
    coping(G, w, WT, 0.45, 0.4, cream, P);
  };
  {
    const { G, w } = edge(T, R0), c0 = (w - 11.5) / 2, cols = [[c0, c0 + 2.3], [c0 + 3.5, c0 + 8], [c0 + 9.2, c0 + 11.5]], pil = [c0 + 2.9, c0 + 8.6];
    // 地面兩層
    grid(G, w, 0, B0, cols, [[0.5, 4.3], [5.7, 8.7]], { fine: true });
    for (const [a, b] of cols) { frieze(G, a, b, 4.65, 5.3); }
    G.box(P, 0, w, 0, 0.45, 0, 0.14, deep, 'flrt'); grooves(G, 0, c0 - 0.3, [1.3, 2.6, 3.9, 5.2, 6.5, 7.8]); grooves(G, w - c0 + 0.3, w, [1.3, 2.6, 3.9, 5.2, 6.5, 7.8]);
    for (const x of pil) { G.box(P, x - 0.5, x + 0.5, 0.45, B0 - 0.1, 0, 0.32, peach, 'flr'); for (const [e, y, p] of [[0.62, 7.9, 0.5], [0.78, 8.3, 0.7], [0.95, 8.75, 0.9]]) G.box(P, x - e, x + e, y, y + 0.42, 0, p, cream, 'flrtd'); for (const s of [-1, 1]) cyl(np, G, x + s * 0.62, 0.62, 0.2, 0.2, 7.55, 8.3, cream, { seg: 6, bottom: true }); }
    // 腰帶（正中間留給招牌字）
    belt(G, 0, w, false); { const g0 = (x, y) => { const N = Math.round((y - x) / 0.85), s = (y - x) / N, a = B0 + 0.32, b = B1 - 0.4; for (let i = 0; i < N; i++) for (const [p, q, z] of [[a, b, 0.17], [b, a, 0.185]]) fan(ng, [G.p(x + i * s, p - 0.075, z), G.p(x + i * s + s, q - 0.075, z), G.p(x + i * s + s, q + 0.075, z), G.p(x + i * s, p + 0.075, z)], slateHi); }; g0(0.1, c0 - 0.2); g0(w - c0 + 0.2, w - 0.1); }
    G.box(GL, c0 - 0.1, w - c0 + 0.1, B0 + 0.3, B1 - 0.36, 0.14, 0.3, slate, 'flrtd', 0);
    word(G, 'IMPERIAL RIVERBANK', w / 2, B0 + 1.2, 0.84, 0.66, C('#35b877')); word(G, 'HOTEL', w / 2, B0 + 0.2, 0.8, 0.66, C('#35b877'));
    // 客房
    grid(G, w, B1 - 0.1, FR, cols, wr(0.75, 2.45), { fine: true, sill: 0.42 });
    for (const x of pil) { cyl(P, G, x, 0.1, 0.56, 0.5, B1 + 0.9, FR - 0.9, peach, { seg: 8, a0: -0.2, a1: Math.PI + 0.2 }); G.box(P, x - 0.72, x + 0.72, B1, B1 + 0.9, 0, 0.75, cream, 'flrt'); G.box(P, x - 0.66, x + 0.66, FR - 0.9, FR - 0.5, 0, 0.72, cream, 'flrd'); G.box(P, x - 0.85, x + 0.85, FR - 0.5, FR - 0.1, 0, 0.92, cream, 'flrd'); }
    for (const x of [0.9, w - c0 + 0.7]) { const e = x + c0 - 1.6; G.box(P, x, e, B1, FR - 0.1, 0, 0.22, peach, 'flr'); G.box(P, x + 0.6, e - 0.6, B1 + 1, FR - 1.2, 0.22, 0.34, peach, 'flrtd'); G.box(P, x - 0.12, e + 0.12, FR - 0.7, FR - 0.1, 0, 0.36, cream, 'flrd'); }
    plain(G, 0, w, FR, WT); crown(G, w);
    word(G, 'IMPERIAL RIVERBANK HOTEL', w / 2, FR + 0.38, 1.08, 0.5, green);
    // 山花
    const y = WC + 0.7, m = w / 2, hw = w / 2 - 1.2, ap = 45.2, z1 = 0.2, z0 = -0.5;
    fan(P, [G.p(m - hw, y, z1), G.p(m + hw, y, z1), G.p(m, ap, z1)], peach, 1, [[0, 0], [hw / 1.5, 0], [hw / 3, (ap - y) / 3]]); fan(P, [G.p(m + hw, y, z0), G.p(m - hw, y, z0), G.p(m, ap, z0)], peach, 0.7);
    for (const [t, pr, dy] of [[0.42, 0.9, 0], [0.3, 0.55, -0.42]]) for (const s of [-1, 1]) {
      const a = [m + s * (hw + 0.5 + dy), y], b = [m, ap + dy], Z = (p, d, z) => G.p(p[0], p[1] + d, z), qd = (l, k) => fan(P, s < 0 ? l : l.slice().reverse(), cream, k);
      qd([Z(a, 0, pr), Z(b, 0, pr), Z(b, t, pr), Z(a, t, pr)], 1); qd([Z(a, t, pr), Z(b, t, pr), Z(b, t, z0 - 0.1), Z(a, t, z0 - 0.1)], 1); qd([Z(a, 0, z1), Z(b, 0, z1), Z(b, 0, pr), Z(a, 0, pr)], 0.6);
      if (!dy) qd([Z(b, 0, z0 - 0.1), Z(a, 0, z0 - 0.1), Z(a, t, z0 - 0.1), Z(b, t, z0 - 0.1)], 0.7);
    }
    G.box(np, m - hw * 0.62, m + hw * 0.62, y + 0.35, y + 0.5, z1, z1 + 0.1, cream, 'flrtd');
    hood(P, { p: (x, yy, z) => G.p(x, yy, z + z1) }, m, y + 2.05, 0.75, 0.34, 0.26, cream, { seg: 14, a0: 0, a1: Math.PI * 2 });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) panel(np, G, m + s * (1.7 + i * 0.75) - 0.25, m + s * (1.7 + i * 0.75) + 0.25, y + 1.0, y + 1.7 - i * 0.18, z1 + 0.05, [0, 0, 0.2, 0.2], cream);
  }
  { // 斜角的那一面：每層一個小陽台
    const { G, w } = edge(S, T), a = 1.1, b = w - 1.1;
    grid(G, w, 0, B0, [[a, b]], [[0.5, 3.5], [5.6, 8.5]], { fine: true }); frieze(G, a - 0.15, b + 0.15, 4.5, 5.25); G.box(np, a - 0.2, b + 0.2, 8.6, 8.85, 0, 0.3, cream, 'flrtd'); G.box(P, 0, w, 0, 0.45, 0, 0.14, deep, 'flrt');
    belt(G, 0, w); grid(G, w, B1 - 0.1, FR, [[a, b]], wr(0.75, 2.45), { fine: true });
    for (let j = 1; j < WN; j++) { // 欄杆：上下兩道橫條、中間實的、兩邊各四根小柱
      const y = WY + j * WF - 0.35, m = (a + b) / 2;
      G.box(P, a - 0.35, b + 0.35, y, y + 0.22, 0, 0.75, cream, 'flrtd'); G.box(P, a - 0.35, b + 0.35, y + 0.88, y + 1.06, 0.45, 0.75, cream, 'fblrtd');
      G.box(P, m - 1.0, m + 1.0, y + 0.22, y + 0.88, 0.5, 0.7, peach, 'fblr'); for (const s of [-0.45, 0.45]) panel(n, G, m + s - 0.14, m + s + 0.14, y + 0.42, y + 0.7, 0.715, null, shade(peach, 0.4));
      for (const [p, q] of [[a - 0.3, m - 1.0], [m + 1.0, b + 0.3]]) for (let i = 0; i < 4; i++) { const x = p + (q - p) * (i + 0.5) / 4; G.box(np, x - 0.1, x + 0.1, y + 0.22, y + 0.88, 0.52, 0.68, cream, 'fblr'); }
    }
    plain(G, 0, w, FR, WT); crown(G, w); G.box(GL, a, b, FR + 0.5, WC - 0.3, 0, 0.03, dark, 'f', 0);
    for (const x of [0, w - 0.45]) G.box(P, x, x + 0.45, B1, FR, 0, 0.14, cream, 'flr');
  }
  { // 右側面、背面、高出玻璃那一段的左牆
    const s = edge(R0, R1), b = edge(R1, R2), l = edge(R2, S);
    grid(s.G, s.w, B1 - 0.1, FR, even(s.w, 3.7, 2.4, 1.6), wr(0.75, 2.45), { sill: 0.32 }); grid(b.G, b.w, DECK - 0.1, FR, even(b.w, 3.6, 2.4), wr(0.75, 2.45), { sill: 0.32 });
    for (const q of [s, b]) { plain(q.G, 0, q.w, FR, WT); crown(q.G, q.w); }
    plain(l.G, 0, l.w, CT - 1, WT); coping(l.G, l.w, WT, 0.45, 0.4, cream, P);
    flat(A, [S, T, R0, R1, R2], WT - 0.4, roofC);
    box(P, F, 15, 25, WT - 0.4, WT + 1.9, 1, 7, peach); box(P, F, 14.8, 25.2, WT + 1.9, WT + 2.15, 0.8, 7.2, cream, 'fblrtd');
    for (let i = 0; i < 3; i++) box(Q, F, 27.5 + i * 2.6, 29.4 + i * 2.6, WT - 0.4, WT + 0.8, 2, 4, C('#9b9e9e'), 'fblrt', 0);
  }

  // ================================================================ 裙樓：左端、右後、河邊
  const outer = [[O[0], O[1]], [O[1], O[2]], [O[2], O[3]], [R0, R1], [R1, O[6]], [O[6], O[7]], [O[7], O[8]], [O[8], O[9]], [O[9], O[10]], [O[10], O[0]]];
  outer.forEach(([a, b], i) => {
    const { G, w } = edge(a, b);
    if (w > 6.5) grid(G, w, 0, B0, even(w, 4.4, 2.7, 0.9), [[1.0, 3.5], [5.7, 8.4]], { sill: 0.28 }); else plain(G, 0, w, 0, B0);
    belt(G, 0, w); G.box(np, 0, w, 4.5, 4.8, 0, 0.2, cream, 'flrtd'); G.box(P, 0, w, 0, 0.45, 0, 0.12, deep, 'ft');
    if (i !== 3) G.box(P, 0, w, DECK, B1 + 0.03, -0.35, 0, peach, 'bt');
    site.seg(a[0], a[1], b[0], b[1]);
  });
  flat(A, [O[0], O[1], O[2], A0, A3, R1, O[6], O[7], O[8], O[9], O[10]], DECK, C('#b3aca0'));
  { // 泳池：淺色池邊、葫蘆形水面、小圓池
    const blob = (cx, cz, rx, rz, w2, N, g = 0) => Array.from({ length: N }, (_, i) => { const t = Math.PI * 2 * i / N, k = 1 + w2 * Math.cos(2 * t); return [cx + (rx + g) * Math.cos(t), cz + (rz * k + g) * Math.sin(t) + 0.9 * Math.cos(t)]; });
    flat(A, [[-6, -4], [32, -4], [33, -14.1], [6, -17.1], [-0.4, -17.1], [-6, -13.6]], DECK + 0.05, C('#ddd6c6'));
    for (const [x, z, rx, rz, m, N] of [[8.5, -10.2, 9.5, 3.6, 0.28, 20], [24.5, -10, 3.4, 2.6, 0, 12]]) { flat(A, blob(x, z, rx, rz, m, N, 0.45), DECK + 0.11, C('#f1ece0')); flat(GL, blob(x, z, rx, rz, m, N), DECK + 0.17, C('#35b2d6'), 1.2); }
    for (const [x, z] of [[-3, -12.5], [19.2, -14.4], [30, -7], [30.4, -12.4]]) { cyl(Q, F, x, z, 0.05, 0.05, DECK, DECK + 2.3, frameW, { seg: 5 }); coneRoof(A, F, x, z, 1.6, DECK + 2.2, 0.8, C('#e9dcc0'), { seg: 8 }); }
  }

  // ================================================================ 門口：凹進去的大門、弧形大雨庇
  {
    const { G, w } = edge(E0, S), m = w / 2 + 0.6, holes = [-3.7, 0, 3.7].map((d) => [m + d - 1.35, m + d + 1.35]);
    grid(G, w, 0.14, 9.4, holes, [[0.2, 3.1], [5.3, 8.1]], { fine: true, d: 0.5 }); frieze(G, holes[0][0] - 0.3, holes[2][1] + 0.3, 4.0, 4.8); G.box(P, holes[0][0] - 0.4, holes[2][1] + 0.4, 3.3, 3.6, 0, 0.35, cream, 'flrtd');
    for (const [a, b] of holes) for (const s of [-0.18, 0.12]) G.box(n, (a + b) / 2 + s, (a + b) / 2 + s + 0.06, 0.95, 1.7, -0.4, -0.3, C('#c9a24a'), 'flr', 0);
    for (const x of [holes[0][1] + 0.5, holes[1][1] + 0.5]) { cyl(P, G, x, 0.1, 0.38, 0.36, 0.14, 9.0, peach, { seg: 10 }); G.box(P, x - 0.5, x + 0.5, 0.14, 0.7, 0, 0.6, cream, 'flrt'); }
    for (const [a, b] of [[A0, A1], [A1, E0], [E0, S], [S, T], [T, R0]]) site.seg(a[0], a[1], b[0], b[1]);

    // 雨庇：從左塊的牆面彎到斜角面
    const L = [-12, lz(O[3], O[4], -12) - 0.1], R = [9.3, S[1] + (T[1] - S[1]) * 0.22 - 0.1], mx = (L[0] + R[0]) / 2, mz = (L[1] + R[1]) / 2, ch = Math.hypot(R[0] - L[0], R[1] - L[1]), h = ch / 2, sag = 8, rad = (h * h + sag * sag) / (2 * sag), nx = -(R[1] - L[1]) / ch, nz = (R[0] - L[0]) / ch;
    const ox = mx - nx * (rad - sag), oz = mz - nz * (rad - sag), N = 18, half = Math.asin(h / rad), am = Math.atan2(nx, nz), pt = (i, r) => { const t = am - half + 2 * half * i / N; return [ox + Math.sin(t) * r, oz + Math.cos(t) * r]; };
    const Y0 = 9.05, Y1 = 9.5, Y2 = 11.35, Y3 = 11.75, V = (p, y) => F.p(p[0], y, p[1]);
    const ring = (r0, r1, y0, y1, fc) => { for (let i = 0; i < N; i++) { const a = pt(i, r1), b = pt(i + 1, r1), c = pt(i + 1, r0), d = pt(i, r0); if (fc.includes('f')) fan(GL, [V(a, y0), V(b, y0), V(b, y1), V(a, y1)], slate); if (fc.includes('t')) fan(GL, [V(a, y1), V(b, y1), V(c, y1), V(d, y1)], slate); if (fc.includes('d')) fan(GL, [V(d, y0), V(c, y0), V(b, y0), V(a, y0)], slate, 0.7); } };
    ring(rad - 0.3, rad + 0.32, Y0, Y0 + 0.24, 'ftd'); ring(rad - 0.3, rad + 0.18, Y0 + 0.24, Y1, 'ft'); ring(rad - 0.3, rad + 0.22, Y2, Y2 + 0.16, 'fd'); ring(rad - 0.4, rad + 0.5, Y2 + 0.16, Y3, 'ftd');
    // 金色襯線字：整圈立面都用同一格貼圖（兩端取底色），字才不會看起來是貼上去的一塊
    const uv = kit.art(640, 70, (g, W, H) => {
      g.fillStyle = '#59646d'; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
      const run = (k, x, dx, dy) => { for (const [t, s] of [['R', 62], ['IVERBANK', 47], [' ', 40], ['S', 62], ['UITES', 47]]) { g.font = `700 ${s * k}px Georgia, "Times New Roman", "Noto Serif", serif`; if (x !== null) g.fillText(t, x + dx, H * 0.82 + dy); const q = g.measureText(t).width; run.w += q; if (x !== null) x += q; } };
      run.w = 0; run(1, null); const k = Math.min(1, W * 0.95 / run.w), x = (W - run.w * k) / 2; g.fillStyle = '#15181a'; run(k, x, 2.5, 2.5); g.fillStyle = '#efc766'; run(k, x, 0, 0);
    });
    const SG = site.K('lsign'), n0 = 4, n1 = 14, du = (uv[2] - uv[0]) / (n1 - n0), bg = [uv[0] + du * 0.02, uv[1] + 0.001, uv[0] + du * 0.04, uv[1] + 0.002];
    for (let i = 0; i < N; i++) { const e = edge(pt(i, rad), pt(i + 1, rad)), on = i >= n0 && i < n1; panel(SG, e.G, 0, e.w, Y1, Y2, 0, on ? [uv[0] + du * (i - n0), uv[1], uv[0] + du * (i - n0 + 1), uv[3]] : bg, { r: 1, g: 1, b: 1 }, 1.45); }
    const arcP = Array.from({ length: N + 1 }, (_, i) => pt(i, rad - 0.05));
    flat(A, [...arcP, S, [7.5, 11.8], [4, 10.7], [-0.1, 10.7], [-5.1, 12.2], A1], Y3 - 0.25, C('#6d7070')); flat(GL, [...arcP, S, E0, A1], Y0 + 0.02, C('#5b6063'), 1, true);
    for (const [cx, cz] of [[-4, 19.3], [0.6, 20.2], [5, 18.6], [-2.6, 16], [1.4, 16.2], [5.2, 15]]) for (let i = 0; i < 6; i++) { const x = cx + (i % 3 - 1) * 0.55, z = cz + (i > 2 ? 0.35 : -0.35), r = 0.15; fan(n, [F.p(x - r, Y0 - 0.01, z - r), F.p(x + r, Y0 - 0.01, z - r), F.p(x + r, Y0 - 0.01, z + r), F.p(x - r, Y0 - 0.01, z + r)], paint('#fff3cf', 2.2)); }

    // 地面：高 14 公分、走得上去；外圈再一階薄的
    for (const [x0, x1, z0, z1, f] of [[-5, 8.2, 12.1, 17.2, 'tr'], [-9, 9, 17.2, 20, 'tlrf'], [-6.6, 7.6, 20, 22.2, 'tflr']]) { box(FL, F, x0, x1, 0, 0.14, z0, z1, C('#efe0c8'), f, 1.2); site.floor(x0, x1, z0, z1); }
    // 矮花台、灌木、旗桿（沒有旗）、扶手
    const bush = (x, z, s, i) => lathe(Q, F, x, z, [[0.42 * s, 0.6], [0.6 * s, 0.6 + 0.4 * s], [0.46 * s, 0.6 + 0.8 * s], [0.01, 0.6 + s]], C(['#3f6b34', '#4b7a38', '#376030'][i % 3]), { seg: 7, k: (q) => [0.55, 0.75, 0.95, 1.05][q] });
    const bed = (x0, x1, z0, z1, H = 0.55) => { box(P, F, x0, x1, 0, H, z0, z1, deep, 'fblr'); box(P, F, x0 - 0.08, x1 + 0.08, H, H + 0.12, z0 - 0.08, z1 + 0.08, cream, 'fblrtd'); site.solid(x0, x1, z0, z1); };
    bed(-8.2, -1.4, 22.6, 24.4); bush(-7.2, 23.5, 2.5, 0); bush(-5.6, 23.4, 2.0, 1); for (const [i, x] of [-4.4, -3.2, -2.0].entries()) { cyl(Q, F, x, 23.4, 0.07, 0.045, 0.6, 9.6 - i * 0.35, C('#d5d8d8'), { seg: 6 }); lathe(n, F, x, 23.4, [[0.02, 9.5 - i * 0.35], [0.1, 9.62 - i * 0.35], [0.001, 9.76 - i * 0.35]], C('#c9a24a'), { seg: 6 }); }
    bed(9.6, 13.4, 19.3, 20.6); for (let i = 0; i < 4; i++) bush(10.1 + i * 0.95, 19.95, 1.3 + 0.4 * rnd(i, 3), i);
    bed(-4.8, -3.6, 13.2, 16.6, 0.5); for (let i = 0; i < 3; i++) bush(-4.2, 13.8 + i * 1.1, 1.0 + 0.3 * rnd(i, 5), i + 1);
    for (const [x0, x1, z] of [[-14.6, -9.2, 19.6]]) { for (const y of [0.5, 0.95]) box(n, F, x0, x1, y, y + 0.06, z - 0.03, z + 0.03, C('#8d9294'), 'fbtd', 0); for (let i = 0; i <= 5; i++) { const x = x0 + (x1 - x0) * i / 5; box(n, F, x - 0.03, x + 0.03, 0, 1.0, z - 0.03, z + 0.03, C('#8d9294'), 'fblr', 0); } site.seg(x0, z, x1, z); }
  }
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
}
