// 砂拉越廣場（Sarawak Plaza，Jalan Abell）＋後面的 SEDC Plaza 辦公樓：
// 前面是六層高的商場——下半灰綠色的牆，上半一層一層白色欄板夾著深色的開放停車層，西北角一座深灰綠的樓梯塔；
// 西面一塊、正面兩塊很大的看板貼在停車層外面，看板下面一條灰色圓弧雨遮繞過白色小機房和灰色排氣塔；右邊是白方框的入口。
// 屋頂平台後面是白框藍灰玻璃格子的辦公樓，兩端深灰綠的角塔，頂上金字。看板內容是自己畫的圖案，沒有任何廣告、商標。
// 參考：/home/claude/refs/landmarks/sarawak_plaza_user.png、sarawak_plaza_sat.jpg、grand_margherita_user.png
import { C, paint, shade, wall, panel, cyl, rod, fan, Frame } from '../lmkit.js';
const THREE = window.THREE;

const arc = (cx, cy, rx, ry, a0, a1, m) => Array.from({ length: m + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / m) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
// 一筆一筆的字：[字寬, [每一筆的點]]，大寫字高 1；小寫 x 高 0.54
const CAPS = {
  S: [0.78, [[...arc(0.36, 0.73, 0.27, 0.2, 25, 270, 5), ...arc(0.36, 0.27, 0.29, 0.2, 90, -155, 5)]]], E: [0.72, [[[0.6, 0.93], [0.1, 0.93], [0.1, 0.07], [0.6, 0.07]], [[0.1, 0.5], [0.52, 0.5]]]],
  D: [0.84, [[[0.1, 0.07], [0.1, 0.93], [0.34, 0.93], ...arc(0.34, 0.5, 0.35, 0.43, 60, -60, 4), [0.34, 0.07], [0.1, 0.07]]]], C: [0.82, [arc(0.42, 0.5, 0.34, 0.43, 45, 315, 7)]],
  P: [0.76, [[[0.1, 0], [0.1, 0.93], [0.38, 0.93], ...arc(0.38, 0.67, 0.24, 0.26, 50, -50, 3), [0.38, 0.41], [0.1, 0.41]]]], L: [0.68, [[[0.1, 1], [0.1, 0.07], [0.58, 0.07]]]],
  A: [0.86, [[[0.04, 0], [0.4, 0.96], [0.76, 0]], [[0.18, 0.3], [0.62, 0.3]]]], Z: [0.78, [[[0.06, 0.93], [0.66, 0.93], [0.08, 0.07], [0.7, 0.07]]]],
};
const ov = arc(0.3, 0.27, 0.23, 0.23, 0, 360, 10);
const LOW = {
  s: [0.54, [[...arc(0.25, 0.4, 0.18, 0.115, 30, 265, 4), ...arc(0.25, 0.155, 0.19, 0.125, 90, -150, 4)]]], a: [0.68, [ov, [[0.55, 0.54], [0.55, 0]]]], r: [0.44, [[[0.1, 0], [0.1, 0.54]], [[0.1, 0.33], [0.19, 0.48], [0.38, 0.52]]]],
  w: [0.8, [[[0.06, 0.54], [0.22, 0.03], [0.38, 0.48], [0.54, 0.03], [0.7, 0.54]]]], k: [0.58, [[[0.1, 0], [0.1, 0.98]], [[0.46, 0.54], [0.12, 0.24]], [[0.22, 0.33], [0.5, 0]]]],
  p: [0.66, [[[0.08, -0.32], [0.08, 0.54]], ov.map(([x, y]) => [x + 0.02, y])]], l: [0.3, [[[0.12, 0], [0.12, 0.98]]]], z: [0.54, [[[0.06, 0.5], [0.42, 0.5], [0.06, 0.04], [0.46, 0.04]]]], ' ': [0.36, []],
};

export default function build(site, kit) {
  // ---- 座標：全部以正面那道牆為準。t 沿正面往右（0～51）、z 往馬路（正面牆 = 0）
  const V3 = site.local[3], V4 = site.local[4], SF = site.F, LW = Math.hypot(V4[0] - V3[0], V4[1] - V3[1]), ux = (V4[0] - V3[0]) / LW, uz = (V4[1] - V3[1]) / LW, o0 = SF.p(V3[0], 0, V3[1]);
  const F = new Frame(o0[0], o0[2], SF.tx * ux + SF.nx * uz, SF.tz * ux + SF.nz * uz, SF.tx * -uz + SF.nx * ux, SF.tz * -uz + SF.nz * ux);
  const [NE, N2, N1, , FR, R1, R2] = site.local.map((p) => { const x = p[0] - V3[0], z = p[1] - V3[1]; return [x * ux + z * uz, -x * uz + z * ux]; });

  const P = site.K('lwall'), GL = site.K('glass'), CU = site.K('curtain'), A = site.K('awn'), Q = site.K('prop'), S = site.K('lsign');
  const np = site.N('lwall'), n = site.N('prop'), ng = site.N('glass');
  const u0 = [P, np].map((B) => B.u.length); // 灰泥貼圖放得很大 = 素面的油漆牆（大片的牆才不會像大理石）
  const white = paint('#f1f2f2'), green = paint('#6d746f', 1.75), greenD = paint('#646b67', 1.65), slate = paint('#5a5f64', 1.7), grey = paint('#8d9297', 1.3), greyD = paint('#767b80', 1.25), soffit = paint('#8d8a86', 1.3), inner = C('#3f403f'), cave = C('#55564f');
  const dark = C('#20262a'), pane = C('#2b3338'), frameC = C('#3a302a'), gold = C('#d9a93f'), rail = C('#dfe2e3'), pole = C('#8d9295'), rust = C('#6e4a3c'), lawn = C('#5c7a34'), roofC = C('#a99f8f'), brown = C('#7b6a5b'), glassB = shade(C('#9fb6c6'), 1.5), letter = C('#6b6f70'), ltBar = C('#c9cccb');
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 高度
  const FL1 = 1.35, OH = 4.05, CB = 4.65, CT = 5.55, GT = 10.95, LV = [12.3, 15.3, 18.3, 21.3], BD = 0.65, BU = 1.1, TT = 24.4;

  // ---- 小工具
  const E = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, a, b, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz), at: (x, z = 0) => [a[0] + tx * x + nx * z, a[1] + tz * x + nz * z] };
  };
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const flat = (B, poly, y, col, k = 1, up = true) => { // 任意多邊形的水平面
    for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
      let q = t.map((i) => poly[i]); const ar = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]);
      if ((ar > 0) === up) q = [q[0], q[2], q[1]];
      fan(B, q.map((p) => F.p(p[0], y, p[1])), col, k, q.map((p) => [p[0] / 3, p[1] / 3]));
    }
  };
  // 往裡縮：d 是一個數，或每一邊各縮多少（負的 = 往外）。平台、地板的邊不要剛好落在牆面上，不然牆上會有一排閃爍的小點
  const inset = (poly, d) => poly.map((p, i) => {
    const m = poly.length, h = (i + m - 1) % m, a = poly[h], b = poly[(i + 1) % m], nr = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [-(e[1] - s[1]) / l, (e[0] - s[0]) / l]; };
    const n0 = nr(a, p), n1 = nr(p, b), d0 = d.length ? d[h] : d, d1 = d.length ? d[i] : d, dt = n0[0] * n1[1] - n0[1] * n1[0];
    return Math.abs(dt) < 1e-3 ? [p[0] - n1[0] * d1, p[1] - n1[1] * d1] : [p[0] - (d0 * n1[1] - d1 * n0[1]) / dt, p[1] - (n0[0] * d1 - n1[0] * d0) / dt];
  });
  const Y = (p, y) => F.p(p[0], y, p[1]);
  // 上下緣可以斜的板子（坡道、樓梯邊牆）：x0 那一端的底／頂 b0、t0，x1 那一端 b1、t1
  const slant = (B, G, x0, x1, z0, z1, b0, t0, b1, t1, col, faces = 'fblrt') => {
    const p = (x, y, z) => G.p(x, y, z), q = (a, b, c, d, k) => fan(B, [a, b, c, d], col, k);
    if (faces.includes('f')) q(p(x0, b0, z1), p(x1, b1, z1), p(x1, t1, z1), p(x0, t0, z1), 1);
    if (faces.includes('b')) q(p(x1, b1, z0), p(x0, b0, z0), p(x0, t0, z0), p(x1, t1, z0), 0.75);
    if (faces.includes('t')) q(p(x0, t0, z1), p(x1, t1, z1), p(x1, t1, z0), p(x0, t0, z0), 1);
    if (faces.includes('d')) q(p(x0, b0, z0), p(x1, b1, z0), p(x1, b1, z1), p(x0, b0, z1), 0.55);
    if (faces.includes('l')) q(p(x0, b0, z0), p(x0, b0, z1), p(x0, t0, z1), p(x0, t0, z0), 0.9);
    if (faces.includes('r')) q(p(x1, b1, z1), p(x1, b1, z0), p(x1, t1, z0), p(x1, t1, z1), 0.9);
  };
  // 一筆一筆的立體字。GLY 字形、H 字高、hw 筆畫半寬（字高的比例）、z0..z1 前後、back 要不要畫背面
  const word = (B, G, GLY, txt, x, y, H, hw, z0, z1, col, back) => {
    for (const ch of txt) {
      for (const ln of GLY[ch][1]) for (let i = 0; i < ln.length - 1; i++) {
        const p = [x + ln[i][0] * H, y + ln[i][1] * H], q = [x + ln[i + 1][0] * H, y + ln[i + 1][1] * H], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, vx = (q[0] - p[0]) / l, vy = (q[1] - p[1]) / l, h = hw * H, e = ln.length > 2 ? h * (l < H * 0.25 ? 0.25 : 0.75) : 0;
        const R = (c, s, d, z) => G.p(c[0] - vy * h * s + vx * d, c[1] + vx * h * s + vy * d, z);
        fan(B, [R(p, -1, -e, z1), R(q, -1, e, z1), R(q, 1, e, z1), R(p, 1, -e, z1)], col, 1);
        if (back) fan(B, [R(q, -1, e, z0), R(p, -1, -e, z0), R(p, 1, -e, z0), R(q, 1, e, z0)], col, 0.6);
        fan(B, [R(p, -1, -e, z0), R(q, -1, e, z0), R(q, -1, e, z1), R(p, -1, -e, z1)], col, 0.6); fan(B, [R(q, 1, e, z0), R(p, 1, -e, z0), R(p, 1, -e, z1), R(q, 1, e, z1)], col, 0.85);
      }
      x += GLY[ch][0] * H;
    }
    return x;
  };
  const wordW = (GLY, txt, H) => [...txt].reduce((s, c) => s + GLY[c][0], 0) * H;

  // ================================================================ 平面
  const W = E(N1, [0, 0]), WG = W.G, WD = 0.5;                              // 西面；樓梯塔在外框上，後面的牆退進去 0.5
  const p1 = W.at(5.3), p1w = W.at(5.3, -WD), p2 = W.at(5.3, -6), nb = E(NE, N2), p3 = nb.at(nb.w - 6); // 樓梯塔的轉角
  const ca = W.at(13.85, -WD), cb = [1.8, 0];                               // 街角的斜切面
  const SO = [19.98, -30.9], sd = [0.7544, 0.6564], SE = E(SO, [SO[0] + sd[0] * 39.6, SO[1] + sd[1] * 39.6]), SG = SE.G; // 辦公樓西面（從外面看左 → 右 = 北 → 南）
  const T1 = [39.5, 0], E1 = SE.at(35), Nn = (() => { const d = [SE.at(0, -1)[0] - SO[0], SE.at(0, -1)[1] - SO[1]], e = nb, tx = (e.b[0] - e.a[0]) / e.w, tz = (e.b[1] - e.a[1]) / e.w, q = [-tz, tx], s = (e.a[0] - SO[0]) * q[0] + (e.a[1] - SO[1]) * q[1]; return [SO[0] + q[0] * s + d[0] * 0, SO[1] + q[1] * s]; })();
  const PL = [ca, cb, FR, R1, R2, NE, p3, p2, p1w], PT = [ca, cb, T1, E1, SO, Nn, p3, p2, p1w];
  const eL = [0, 1, 2, 3, 4, 5, 8], eT = [0, 1, 2, 4, 5, 8], edgeOf = (poly, i) => E(poly[i], poly[(i + 1) % poly.length]);

  // ================================================================ 上半：停車層（白色欄板＋凹進去的深色開口）
  LV.forEach((yf, k) => {
    const poly = k < 3 ? PL : PT, es = k < 3 ? eL : eT, y0 = yf - BD, y1 = yf + BU, ip = inset(poly, 0.22), back = inset(poly, 3.2), rim = inset(poly, k < 3 ? [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, -0.15, -0.15, 0.1] : [0.1, 0.1, 0, -0.15, 0, 0.1, -0.15, -0.15, 0.1]);
    flat(P, poly, y0, soffit, 0.62, false);
    for (const i of es) {
      const j = (i + 1) % poly.length, { G, w } = edgeOf(poly, i), front = i === 1;
      face(P, G, 0, w, y0, y1, white);
      fan(P, [Y(poly[i], y1), Y(poly[j], y1), Y(ip[j], y1), Y(ip[i], y1)], white);
      if (k > 1) { const e = E(ip[j], ip[i]); face(P, e.G, 0, e.w, yf, y1, white, 0, 0.85); }
      if (k) { // 下面那一層的開口：地板、最裡面的牆、柱子
        const yb = LV[k - 1]; const e = E(back[i], back[j]); face(P, e.G, 0, e.w, yb, y0, inner);
        fan(P, [Y(rim[i], yb), Y(rim[j], yb), Y(back[j], yb), Y(back[i], yb)], cave, 0.8);
        const m = Math.max(1, Math.round(w / (front ? 5.6 : 8))); if (w > 4) for (let q = 1; q < m; q++) G.box(P, w * q / m - 0.25, w * q / m + 0.25, yb + BU, y0, -1.5, -0.9, soffit, 'flr', 3, 0.75);
        if (front || i === 8) for (let q = 0; q < m * 2; q++) { const x = w * (q + 0.5) / m / 2; if (x > 23 || i === 8) G.box(P, x - 0.22, x + 0.22, y0 - 0.32, y0, -3.2, -0.25, soffit, 'flrd', 3, 0.7); }
      }
    }
  });
  flat(A, inset(PT, [0.1, 0.1, 0.1, -0.15, 0.1, 0.1, -0.15, -0.15, 0.1]), LV[3], roofC); flat(A, inset([T1, FR, R1, R2, NE, Nn, SO, E1], [0.1, 0.1, 0.1, 0.1, 0.1, 0, 0.15, 0]), LV[2], roofC, 0.95);

  // 屋頂停車場的格線
  { const e = E([4, -1.6], [33, -1.6]); for (const z of [-0.6, -13.5]) for (let i = 0; i < 12; i++) { const x = (z < -10 ? 4 : 1) + i * 2.5; if (x < (z < -10 ? 22 : 30)) fan(np, [e.G.p(x, LV[3] + 0.015, z), e.G.p(x + 0.12, LV[3] + 0.015, z), e.G.p(x + 0.12, LV[3] + 0.015, z - 4.8), e.G.p(x, LV[3] + 0.015, z - 4.8)], white); } }

  // 欄板下面那一條窄窗
  for (const i of eL) {
    const { G, w } = edgeOf(PL, i), y1 = LV[0] - BD;
    face(GL, G, 0, w, GT, y1, dark, -0.3); fan(P, [G.p(0, GT, 0), G.p(w, GT, 0), G.p(w, GT, -0.3), G.p(0, GT, -0.3)], green);
    const m = Math.max(2, Math.round(w / 1.25)); for (let q = 0; q <= m; q++) { const x = Math.min(w - 0.05, Math.max(0.05, w * q / m)); G.box(n, x - 0.05, x + 0.05, GT, y1, -0.3, -0.12, C('#6a6d6a'), i === 1 ? 'flr' : 'f', 0); }
  }

  // ================================================================ 下半：灰綠色的牆
  { const x0 = 5.3, x1 = 13.85; face(P, WG, x0, x1, 0, GT, green, -WD); }
  { const e = E(ca, cb); face(P, e.G, 0, e.w, OH, GT, green, 0, 0.97); }
  face(P, F, cb[0], 15.6, OH, GT, green); face(P, F, 15.6, FR[0], CB, GT, green);
  F.box(P, 23.7, 30.1, CT - 0.2, 10.3, 0, 0.1, greenD, 'flrt'); F.box(P, 45.3, FR[0] - 0.02, CT - 0.2, 10.4, 0, 0.1, slate, 'flrt');
  for (const x of [5.6, 9.4, 13.2, 17, 20.6]) F.box(n, x - 0.02, x + 0.02, CT + 0.05, 7.6, 0, 0.013, C('#5c6256'), 'f', 0);
  // 街角底下挖空的那一塊
  const RC = [5.5, -2.5];
  { const e = E(ca, RC); face(P, e.G, 0, e.w + 0.1, 0, OH, greyD, 0, 0.8); flat(P, [ca, cb, [RC[0] + 0.1, 0], [RC[0] + 0.1, RC[1]]], OH, C('#574f48'), 0.8, false); }

  // ---- 樓梯塔：西面一排直百葉
  {
    const lou = [[4.9, 7.3], [8.3, 10.7], [12, 14.1], [15, 17.1], [18, 20.1], [21, 23.1]], x0 = 3.35, x1 = 4.5;
    face(P, WG, 0, x0, 0, TT, green); face(P, WG, x1, 5.3, 0, TT, green);
    wall(P, WG, x0, x1, 0, TT, [], green); // 佔位：下面用一格一格的洞蓋掉
    P.p.length -= 12; P.n.length -= 12; P.c.length -= 12; P.u.length -= 8; P.i.length -= 6;
    let y = 0; for (const [a, b] of lou) { face(P, WG, x0, x1, y, a, green); wall(P, WG, x0, x1, a, b, [{ x0, x1, y0: a, y1: b }], green, { depth: 0.35 }); face(GL, WG, x0, x1, a, b, dark, -0.34); const m = 8; for (let q = 0; q < m; q++) { const yy = a + (b - a) * (q + 0.5) / m; fan(n, [WG.p(x0, yy - 0.09, -0.04), WG.p(x1, yy - 0.09, -0.04), WG.p(x1, yy + 0.09, -0.2), WG.p(x0, yy + 0.09, -0.2)], ltBar, 0.95); } y = b; }
    face(P, WG, x0, x1, y, TT, green);
    for (const [a, b, yb] of [[p1, p2, 0], [p2, p3, LV[3]], [p3, N2, 0], [N2, N1, 0]]) { const e = E(a, b); face(P, e.G, 0, e.w, yb, TT, green, 0, 0.97); }
    const tp = [N1, p1, p2, p3, N2]; flat(P, tp, TT, greenD); { const e = E(p3, N2); for (const yy of [6, 9, 12, 15, 18, 21]) { e.G.box(ng, 1.6, 4.2, yy, yy + 1, 0, 0.05, dark, 'flrt', 0); } }
    for (const [x, y] of [[1.2, 22.5], [2.1, 21.2], [2.5, 22.8]]) panel(np, WG, x, x + 0.16, y - 7 * rnd(x, 1) - 2, y, 0.013, null, paint('#9aa092', 1.35)); // 雨水痕
  }

  // ================================================================ 三塊看板（圖是自己畫的：犀鳥和夕陽／幾何色塊／編織紋樣）
  const AH = 328, fit = (g, t, x, y, w, px, col) => { g.font = `700 ${px}px "Barlow Condensed", "Arial Narrow", "Roboto Condensed", sans-serif`; const k = Math.min(1.4, w / g.measureText(t).width); g.save(); g.translate(x, y); g.scale(k, 1); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0); g.restore(); };
  const art1 = kit.art(148, AH, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h * 0.8); s.addColorStop(0, '#f7f3ea'); s.addColorStop(0.45, '#f8ead0'); s.addColorStop(1, '#f6b878'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    fit(g, 'KUCHING', w / 2, h * 0.115, w * 0.84, 50, '#c8402c'); g.fillStyle = '#2d5a57'; g.fillRect(w * 0.08, h * 0.185, w * 0.84, 3);
    for (let i = 0; i < 9; i++) { const x = w * (0.08 + 0.84 * (i + 0.5) / 9), y = h * 0.215, r = w * 0.032; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill(); }
    g.fillStyle = '#ef7d33'; g.beginPath(); g.arc(w * 0.52, h * 0.54, w * 0.37, 0, 7); g.fill(); g.fillStyle = '#f79a4a'; g.beginPath(); g.arc(w * 0.52, h * 0.54, w * 0.29, 0, 7); g.fill();
    const hill = (c, pts) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); pts.forEach(([x, y]) => g.lineTo(x * w, y * h)); g.lineTo(w, h); g.fill(); };
    hill('#5e8f86', [[0, 0.7], [0.16, 0.66], [0.3, 0.69], [0.5, 0.62], [0.62, 0.645], [0.78, 0.685], [1, 0.66]]); hill('#2f655f', [[0, 0.745], [0.2, 0.72], [0.42, 0.755], [0.68, 0.715], [0.85, 0.74], [1, 0.725]]);
    g.fillStyle = '#1e4650'; g.fillRect(0, h * 0.79, w, h); // 河
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 3 === 1 ? '#f3a55b' : '#3c7a80'; const y = h * (0.81 + i * 0.021), l = w * (0.5 - i * 0.035), x = w * (0.52 + 0.1 * Math.sin(i * 2.3)); g.fillRect(x - l / 2, y, l, 3); }
    // 犀鳥（停在樹枝上，朝左）
    g.save(); g.translate(w * 0.13, h * 0.335); const k = w * 0.0088; g.scale(k, k);
    g.strokeStyle = '#4a2f22'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 80); g.quadraticCurveTo(40, 70, 104, 78); g.stroke();
    const path = (c, d) => { g.fillStyle = c; g.fill(new Path2D(d)); };
    path('#f4f0e6', 'M52 62 L70 60 L86 112 L72 116 Z'); path('#1c1e22', 'M61.5 88 L78 84.5 L81.5 96 L65 100 Z');                 // 尾羽
    path('#1c1e22', 'M34 26 C48 14 66 30 74 56 C77 70 66 78 54 72 C42 66 32 48 34 26 Z'); path('#33373d', 'M50 32 C62 38 70 54 70 68 C58 64 50 50 50 32 Z'); // 身體、翅膀
    path('#1c1e22', 'M26 24 C26 12 42 10 46 20 C49 31 42 40 34 38 C28 36 25 31 26 24 Z');
    path('#f2b632', 'M30 19 C16 18 2 28 -4 44 C8 35 18 34 31 34 Z'); path('#d9432b', 'M34 17 C28 5 12 0 2 8 C12 8 17 13 20 21 C25 19 30 18 34 17 Z');   // 嘴、頭盔
    g.fillStyle = '#fff'; g.beginPath(); g.arc(34, 22, 2.6, 0, 7); g.fill(); g.fillStyle = '#c8402c'; g.beginPath(); g.arc(34, 22, 1.3, 0, 7); g.fill(); g.restore();
  });
  const art2 = kit.art(232, AH, (g, w, h) => {
    g.fillStyle = '#f3f1ea'; g.fillRect(0, 0, w, h); fit(g, 'SARAWAK', w / 2, h * 0.17, w * 0.8, 62, '#1d3a8a'); g.fillStyle = '#e2573b'; g.fillRect(w * 0.1, h * 0.27, w * 0.8, 4);
    const N = 4, M = 4, m = w * 0.05, c = (w - m * 2) / N, y0 = h - m - c * M, col = ['#1d3a8a', '#3b67cf', '#86a9ee', '#f2b632', '#e2573b', '#dfe6f4', '#173067'];
    // 每格：底色、圖形色、圖形（q 四分之一圓＋方向、t 三角形＋方向、c 圓、h 半圓）
    const T = ['0 1 t0', '5 0 t1', '5 1 t0', '2 0 t1', '1 2 q2', '0 1 t1', '3 0 c0', '1 6 t0', '6 3 q1', '1 0 q0', '0 2 t2', '4 5 q3', '2 0 t3', '6 1 q3', '1 5 c0', '0 1 t0'];
    T.forEach((s, i) => {
      const [a, b, f] = s.split(' '), x = m + (i % N) * c, y = y0 + Math.floor(i / N) * c, r = +f[1]; g.fillStyle = col[a]; g.fillRect(x, y, c + 0.5, c + 0.5);
      g.save(); g.translate(x + c / 2, y + c / 2); g.rotate(r * Math.PI / 2); g.fillStyle = col[b]; g.beginPath();
      if (f[0] === 't') { g.moveTo(-c / 2, c / 2); g.lineTo(c / 2, c / 2); g.lineTo(c / 2, -c / 2); } else if (f[0] === 'q') { g.moveTo(-c / 2, c / 2); g.arc(-c / 2, c / 2, c, -Math.PI / 2, 0); } else g.arc(0, 0, c * 0.36, 0, 7);
      g.fill(); g.restore();
    });
  });
  const art3 = kit.art(240, AH, (g, w, h) => {
    g.fillStyle = '#f4f3ef'; g.fillRect(0, 0, w, h); const m = 7, r = 16;
    g.beginPath(); g.moveTo(m + r, m); g.arcTo(w - m, m, w - m, h - m, r); g.arcTo(w - m, h - m, m, h - m, r); g.arcTo(m, h - m, m, m, r); g.arcTo(m, m, w - m, m, r); g.clip();
    const s = g.createLinearGradient(0, 0, w, h); s.addColorStop(0, '#43b7e8'); s.addColorStop(0.55, '#1f86d0'); s.addColorStop(1, '#1558a8'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    // 編織：一格一格的方塊排成菱形套菱形，上下各一條三角形的邊
    const c = 6.6, nx = Math.ceil(w / c), ny = Math.ceil(h / c), cx = (nx - 1) / 2, cy = (ny - 1) / 2, P0 = 17;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const ay = Math.abs(j - cy), edge = cy - ay; let f = null;
      if (edge < 7) { const u = ((i - cx) % 6 + 9) % 6; if (edge > 1.4 && edge < 2.6) f = '#f7d154'; else if (edge >= 3 && Math.abs(u - 3) < (edge - 2.6)) f = null; else if (edge >= 3) f = '#eaf6fd'; } else {
        const a = Math.abs(((i - cx) % P0 + P0 * 1.5) % P0 - P0 / 2), b = Math.abs(((j - cy) % P0 + P0 * 1.5) % P0 - P0 / 2), d = Math.round(a + b);
        if (d < 2) f = '#e2573b'; else if (d === 3 || d === 4) f = '#f7d154'; else if (d === 6 || d === 8) f = '#eaf6fd'; else if (d > 13) f = '#0f4a90'; else if (d === 11) f = '#a9dcf5';
      }
      if (f) { g.fillStyle = f; g.fillRect(i * c + 0.4, j * c + 0.4, c - 0.8, c - 0.8); }
    }
  });
  const sk = { r: 1.18, g: 1.18, b: 1.18 };
  const board = (G, x0, x1, y0, y1, z, uv) => { panel(S, G, x0, x1, y0, y1, z, uv, sk); G.box(P, x0, x1, y0, y1, z - 0.3, z, white, 'lrtdb', 3, 0.95); };
  board(WG, 5.75, 13.55, 4.4, 22.3, -WD + 0.36, art1);
  board(F, 2.1, 12.2, 7.7, 22.3, 0.36, art2); board(F, 12.75, 23.3, 7.7, 22.3, 0.36, art3);
  // 看板頂上往外伸的投射燈、細細的避雷桿、後面幾支高燈
  const lamp = (G, x, z) => { const y = LV[3] + BU, tip = [x, y + 1.75, z + 2.5]; for (const s of [-0.45, 0.3]) rod(n, G.p(x + s, y - 0.05, z - 0.15), G.p(...tip), 0.035, 0.03, pole, { seg: 4 }); const c = G.p(tip[0], tip[1], tip[2]); rod(n, [c[0] - G.tx * 0.24, c[1], c[2] - G.tz * 0.24], [c[0] + G.tx * 0.24, c[1] - 0.02, c[2] + G.tz * 0.24], 0.13, 0.13, C('#6f7476'), { seg: 4 }); };
  for (let i = 0; i < 11; i++) lamp(F, 3 + i * 3.55, 0);
  for (const [x, z] of [[2.2, -0.6], [6.3, -0.5], [11, -0.5], [15.6, -0.5], [20.5, -0.5], [25.4, -0.5], [31, -0.5]]) rod(n, F.p(x, LV[3], z), F.p(x + 0.05, LV[3] + 3.6, z), 0.035, 0.03, rust, { seg: 4 });
  for (const x of [8.2, 18.8, 28.8]) { const y = LV[3] + 5.2; rod(n, F.p(x, LV[3], -2.6), F.p(x, y, -2.6), 0.07, 0.05, pole, { seg: 5 }); rod(n, F.p(x, y, -2.6), F.p(x - 0.9, y - 0.25, -2.2), 0.04, 0.04, pole, { seg: 4 }); F.box(n, x - 1.45, x - 0.75, y - 0.5, y - 0.2, -2.45, -1.9, C('#7d7468'), 'fblrd', 0); }
  for (const x of [7, 10.4, 12.8]) rod(n, WG.p(x, LV[3], -1), WG.p(x, LV[3] + 3.4, -1), 0.035, 0.03, rust, { seg: 4 });

  // ================================================================ 灰色圓弧雨遮、白色小機房、排氣塔
  const canopy = (path, wallPts) => { // path：最外緣的折線（左 → 右）；wallPts：靠牆那一側把上下兩片補滿
    const m = path.length, RR = (CT - CB) / 2, yc = (CT + CB) / 2, J = 6, off = path.map((p, i) => {
      const u = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, a = u(path[Math.max(0, i - 1)], path[Math.max(1, i)]), b = u(path[Math.min(m - 2, i)], path[Math.min(m - 1, i + 1)]), k = 1 + a[0] * b[0] + a[1] * b[1];
      return [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
    });
    const inn = path.map((p, i) => [p[0] - off[i][0] * RR, p[1] - off[i][1] * RR]);
    for (let i = 0; i < m - 1; i++) {
      const e = E(path[i], path[i + 1]), s0 = P.p.length / 3;
      for (let j = 0; j <= J; j++) { const f = (90 - 180 * j / J) * Math.PI / 180, c = Math.cos(f), s = Math.sin(f); for (const q of [i, i + 1]) { const p = F.p(inn[q][0] + off[q][0] * RR * c, yc + RR * s, inn[q][1] + off[q][1] * RR * c), kk = 0.8 + 0.2 * (s + 1) / 2; P.p.push(...p); P.n.push(e.G.nx * c, s, e.G.nz * c); P.c.push(grey.r * kk, grey.g * kk, grey.b * kk); P.u.push(0, 0); } }
      for (let j = 0; j < J; j++) { const q = s0 + j * 2; P.i.push(q + 2, q + 3, q + 1, q + 2, q + 1, q); }
    }
    const poly = [...inn, ...wallPts]; flat(P, poly, CT, grey); flat(P, poly, CB, greyD, 0.7, false);
  };
  canopy([[4.0, -0.1], [4.5, 2.5], [5.9, 3.5], [10.3, 3.5], [12.4, 2.3]], [[12.4, -0.1]]);
  canopy([[15.2, 1.9], [49.4, 1.9], [50.6, 1.3], [50.98, -0.1]], [[15.2, -0.1]]);
  for (const x of [6.2, 9.6]) F.box(n, x, x + 0.75, CT, CT + 0.28, 2.3, 2.75, C('#3b3d3e'), 'fblrt', 0);
  { // 機房
    const x0 = 5.5, x1 = 11.3, z1 = 2.75;
    wall(P, F, x0, x1, 0, CB, [{ x0: x0 + 0.95, x1: x0 + 2.65, y0: 3.62, y1: 4.2 }, { x0: x0 + 3.15, x1: x0 + 4.85, y0: 3.62, y1: 4.2 }], white, { z: z1, depth: 0.14 });
    F.box(P, x0, x1, 0, CB, -2.5, z1, white, 'lr');
    for (const x of [x0 + 0.95, x0 + 3.15]) { face(GL, F, x, x + 1.7, 3.62, 4.2, dark, z1 - 0.13); F.box(n, x + 0.83, x + 0.87, 3.62, 4.2, z1 - 0.13, z1 - 0.06, frameC, 'f', 0); }
    for (const x of [x0 - 0.02, x1 - 0.58]) F.box(P, x, x + 0.6, 0, CB, z1, z1 + 0.16, white, 'flr'); F.box(np, x0 + 0.6, x1 - 0.6, 3.3, 3.36, z1, z1 + 0.04, white, 'ftd');
    F.box(n, x0 - 0.04, x0 + 0.02, 3.3, 4.2, 0.6, 2.1, dark, 'fl', 0); F.box(n, x0 - 0.5, x0 - 0.04, 2.5, 3.2, 1.3, 2.2, C('#d8d8d2'), 'fblrtd', 0); F.box(n, x0 - 0.52, x0 - 0.5, 2.58, 3.12, 1.4, 1.95, C('#5b5e60'), 'l', 0);
    F.box(P, x1 - 0.05, 12.2, 0, CB, 0, 1.4, grey, 'f');
  }
  { // 排氣塔：上半一排直百葉，頂上一片彎彎的鐵皮
    const x0 = 12.1, x1 = 15.4, z1 = 3.1, y0 = 0.95, y1 = 7.35; F.box(P, x0, x1, y0, y1, 0, z1, grey, 'flrd');
    F.box(P, x0 - 0.05, x1 + 0.05, 4.95, 5.07, z1, z1 + 0.16, grey, 'flrtd'); F.box(P, x0 - 0.05, x1 + 0.05, 6.98, 7.1, z1, z1 + 0.16, grey, 'flrtd'); for (const x of [x0 - 0.05, x1 - 0.05]) F.box(P, x, x + 0.1, 5.07, 6.98, z1, z1 + 0.16, grey, 'flr');
    face(GL, F, x0, x1, 5.07, 6.98, dark, z1 + 0.014); for (let i = 1; i < 17; i++) { const x = x0 + (x1 - x0) * i / 17; F.box(n, x - 0.045, x + 0.045, 5.07, 6.98, z1 + 0.014, z1 + 0.12, ltBar, 'flr', 0); }
    const roof = [[x0 - 0.75, 6.95], [x0 - 0.25, 7.3], [x0 + 0.7, 7.55], [x1 + 0.35, 7.62]]; for (let i = 0; i < 3; i++) { const [a, ya] = roof[i], [b, yb] = roof[i + 1]; fan(A, [F.p(a, ya, z1 + 0.5), F.p(b, yb, z1 + 0.5), F.p(b, yb + 0.05, 0), F.p(a, ya + 0.05, 0)], C('#878c90')); slant(P, F, a, b, z1 + 0.42, z1 + 0.5, ya - 0.1, ya, yb - 0.1, yb, greyD, 'f'); }
    for (const x of [x0 + 0.3, x1 - 0.5]) F.box(Q, x, x + 0.2, 0, y0, z1 - 0.7, z1 - 0.5, C('#4c4f51'), 'fblr', 0); F.box(np, x0 + 0.02, x1 - 0.02, 3.2, 3.23, z1, z1 + 0.012, greyD, 'f');
  }

  // ================================================================ 店面（抬高的一樓）
  {
    const x0 = 15.6, x1 = FR[0], zg = -0.5, NP = 39, pw = (x1 - x0) / NP;
    fan(P, [F.p(x0, FL1, 1.2), F.p(x1, FL1, 1.2), F.p(x1, FL1, zg), F.p(x0, FL1, zg)], C('#a39c90')); F.box(P, x0 - 0.3, x0, 0, CB, zg - 0.1, 0, grey, 'r');
    for (let i = 0; i < NP; i++) { const cur = i > 5 && i < 13, red = i === 1 || i === 2; panel(GL, F, x0 + pw * i, x0 + pw * (i + 1), 2.35, CB, zg, null, cur ? C('#6f83a8') : pane, cur ? 0.8 + 0.4 * rnd(i, 1) : 0.7 + 0.8 * rnd(i, 3)); panel(GL, F, x0 + pw * i, x0 + pw * (i + 1), FL1, 2.35, zg, null, red ? C('#8a2f2a') : cur ? C('#5c6d8c') : pane, 0.7 + 0.6 * rnd(i, 7)); }
    for (let i = 0; i <= NP; i++) { const big = i % 5 === 0, x = Math.min(x1 - 0.1, Math.max(x0 + 0.1, x0 + pw * i)), r = big ? 0.1 : 0.035; F.box(big ? Q : n, x - r, x + r, FL1, CB, zg, zg + (big ? 0.2 : 0.09), frameC, 'flr', 0); }
    for (const [y, h] of [[2.32, 0.07], [CB - 0.12, 0.12], [FL1, 0.1]]) F.box(n, x0, x1, y, y + h, zg, zg + 0.1, frameC, 'ftd', 0);
    for (const [a, b] of [[17, 18.6], [27, 29], [31, 32.5], [38, 40.4]]) F.box(ng, a, b, 4.28, 4.34, zg + 0.02, zg + 0.06, C('#fff2cf'), 'f', 0); // 店裡的日光燈
    for (const [a, b] of [[17.2, 19], [37.7, 39.5], [45, 46.8], [47.2, 49]]) { for (const x of [a, (a + b) / 2, b]) F.box(n, x - 0.05, x + 0.05, FL1, 3.75, zg + 0.02, zg + 0.23, ltBar, 'flr', 0); F.box(n, a - 0.05, b + 0.05, 3.7, 3.82, zg + 0.02, zg + 0.24, ltBar, 'ftd', 0); for (const o of [-0.2, 0.14]) F.box(n, (a + b) / 2 + o, (a + b) / 2 + o + 0.06, FL1 + 0.8, FL1 + 1.4, zg + 0.02, zg + 0.26, rail, 'flr', 0); } // 門
      fan(P, [F.p(x0, CB, zg), F.p(x1 + 0.4, CB, zg), F.p(x1, CB, 0), F.p(x0, CB, 0)], greyD, 0.6); panel(GL, F, x1, x1 + 0.4, 0, CB, zg, null, pane); // 玻璃上緣、右端跟牆接起來
    // 樓板的白邊、底下退進去的地下室窗
    F.box(P, x0, 42.6, 0.78, FL1 + 0.12, 1.2, 1.35, white, 'ftd'); F.box(P, x0, 42.6, 0.78, 0.8, 0, 1.2, white, 'd'); face(GL, F, x0, 42.6, 0, 0.78, dark, 0.35); for (let i = 0; i < 24; i++) { const x = 20.2 + i * 0.92; F.box(n, x - 0.04, x + 0.04, 0, 0.78, 0.35, 0.45, frameC, 'flr', 0); }
  }
  // 白色方框：上面是店名，下面一大片玻璃
  {
    const x0 = 30.2, x1 = 45.2, y0 = CT - 0.05, y1 = 10.85, z = 0.75, g = { x0: 31.9, x1: 43.6, y0: 5.85, y1: 7.85 };
    wall(P, F, x0, x1, y0, y1, [g], white, { z, depth: 0.45 }); F.box(P, x0, x1, y0, y1, 0, z, white, 'lrt'); face(GL, F, g.x0, g.x1, g.y0, g.y1, C('#6b7f7c'), z - 0.43); for (let i = 1; i < 5; i++) { const x = g.x0 + (g.x1 - g.x0) * i / 5; F.box(n, x - 0.04, x + 0.04, g.y0, g.y1, z - 0.43, z - 0.35, C('#8f9694'), 'flr', 0); }
    F.box(P, g.x0 - 0.4, g.x1 + 0.4, 7.92, 8.17, z, z + 0.7, white, 'flrtd');
    const H = 1.82, txt = 'sarawak plaza', w = wordW(LOW, txt, H); word(P, F, LOW, txt, (g.x0 + g.x1) / 2 - w / 2 + 0.1, 8.88, H, 0.038, z, z + 0.24, letter, false);
    // 第 52 版：旁邊運動用品店的字、上面一條白底的品牌名（只寫字）
    const sign = (a, b, c, d, bg, list, zz) => panel(S, F, a, b, c, d, zz, kit.art((b - a) * 42, (d - c) * 42, (q, X, Yy) => { q.fillStyle = bg; q.fillRect(0, 0, X, Yy); q.textAlign = 'center'; q.textBaseline = 'middle'; for (const [s, x, y, e, col, ft = 'italic 900'] of list) { q.font = `${ft} ${e * Yy}px Arial, Helvetica, sans-serif`; q.fillStyle = col; q.fillText(s, X * x, Yy * y, X * 0.95); } }));
    sign(23.2, 29.4, 6.0, 9.6, '#7c837e', [['LSC', 0.5, 0.36, 0.56, '#e8482c'], ['TOTALSPORTS', 0.5, 0.8, 0.22, '#f2f1ec', '700']], 0.05);
    sign(23.2, 45.0, 11.0, 12.25, '#eeeeea', [['adidas', 0.09, 0.5, 0.6, '#1c1d1f', '900'], ['NIKE', 0.29, 0.5, 0.62, '#d8502c'], ['PUMA', 0.49, 0.5, 0.58, '#1c1d1f', '900'], ['UNDER ARMOUR', 0.71, 0.5, 0.4, '#c8302c', '800'], ['STAR SPORT', 0.91, 0.5, 0.4, '#1c1d1f', '800']], 0.8);
  }

  // ================================================================ 前面的矮牆、坡道、樓梯
  // 西面的長坡道：白色的實心欄板，底下一條一條的長縫
  {
    const x0 = 1.2, x1 = 13.2, z0 = -0.6, z1 = 2.7, yr = (x) => 0.12 + (FL1 - 0.12) * (x - x0) / (x1 - x0), m = 4, t = 0.22;
    slant(P, WG, x0, x1, z0, z1, 0, yr(x0), 0, yr(x1), C('#a7a49c'), 't');
    slant(P, WG, x0, x1, z1, z1 + t, -0.5, yr(x0) + 0.1, -0.5, yr(x1) + 0.1, white, 'fblrt'); slant(P, WG, x0, x1, z1, z1 + t, yr(x0) + 0.32, yr(x0) + 1.05, yr(x1) + 0.32, yr(x1) + 1.0, white, 'fblrtd');
    for (let i = 0; i <= m; i++) { const x = Math.min(x1 - 0.3, x0 + (x1 - x0) * i / m); slant(P, WG, x, x + 0.3, z1 + 0.01, z1 + t - 0.01, yr(x), yr(x) + 0.5, yr(x + 0.3), yr(x + 0.3) + 0.5, white, 'fblr'); }
    site.solid(x0, x1, -WD, z1 + t, undefined, undefined, WG);
  }
  const block = (poly, h, col = white) => { poly.forEach((p, i) => { const e = E(p, poly[(i + 1) % poly.length]); e.G.box(P, 0, e.w, -0.4, h, -0.2, 0, col, 'f'); }); }; // 一圈牆的外面
  const planter = (poly, h, grass) => { block(poly, h); const q = inset(poly, 0.24); poly.forEach((p, i) => { const j = (i + 1) % poly.length; fan(P, [Y(p, h), Y(poly[j], h), Y(q[j], h), Y(q[i], h)], white); const e = E(q[j], q[i]); face(P, e.G, 0, e.w, grass, h, white, 0, 0.8); site.seg(...p, ...poly[j], undefined, undefined, F); }); flat(A, q, grass, lawn); };
  const c0 = W.at(13.2, 2.92), c1 = W.at(13.2, -0.6), re = E(ca, RC);
  planter([[c0[0], c0[1]], [-0.7, 4.0], [0.3, 4.75], [4.3, 5.0], [4.9, 4.4], [4.9, 2.6], [0.4, 2.2], [c0[0] + 0.6, c0[1] - 0.45]], 1.5, 1.38);
  { const a = W.at(13.0, 2.88), b = [0.4, 2.15], c = [3, 2.35]; for (const [p, q] of [[a, b], [b, c]]) { const e = E(p, q); e.G.box(P, 0, e.w, 1.2, FL1 + 1, -0.2, 0, white, 'fblrt'); } } // 坡道轉上來的那一段高一點的牆
  flat(P, [c1, c0, [0.4, 2.1], [4.9, 2.5], [4.9, 3.7], [6.3, 3.7], [6.3, 4.3], [12.9, 4.3], [12.9, 0], re.at(re.w + 0.1, -0.1), re.at(0, -0.1)], FL1, C('#a7a49c'), 0.95);
  for (let i = 0; i < 4; i++) F.box(P, 4.9, 6.25, 0, FL1 * (i + 1) / 5, 4.9 - 0.3 * (i + 1), 4.9 - 0.3 * i, brown, 'ftr'); F.box(P, 4.9, 6.25, 0, FL1, 3.4, 3.7, brown, 'f');
  // 第二道白矮牆：右端斜斜降下來
  F.box(P, 6.25, 13, -0.4, FL1 + 0.3, 4.2, 4.42, white, 'fblt'); F.box(P, 6.25, 6.45, 0, FL1 + 0.3, 3.4, 4.2, white, 'lt'); slant(P, F, 13, 16.1, 4.2, 4.42, -0.4, FL1 + 0.3, -0.4, 0.5, white, 'fbrt');
  F.box(P, 13, 16.3, 0, 0.35, 0, 4.2, C('#a7a49c'), 't');
  site.solid(4.9, 16.3, 0, 4.42, undefined, undefined, F);
  // 兩座戶外樓梯：一片一片的踏板、白色扶手
  const stair = (x0, x1, z0) => {
    const NS = 8, tr = 0.32, r = FL1 / NS, zE = z0 + tr * NS;
    for (let i = 0; i < NS - 1; i++) { const y = FL1 - r * (i + 1); F.box(P, x0, x1, y - 0.09, y, z0 + tr * i, z0 + tr * (i + 1) + 0.03, C('#c2c1bb'), 'ftdlr'); }
    for (const x of [x0 + 0.05, x1 - 0.05]) {
      const e = E([x, z0], [x, zE]); slant(np, e.G, 0, tr * NS, -0.05, 0.05, FL1 - 0.4, FL1 - 0.12, -0.25, 0.03, C('#cfd1d0'), 'fbt');
      for (const h of [0.35, 0.6, 0.85, 1.1]) { rod(n, F.p(x, FL1 + h, z0 - 0.75), F.p(x, FL1 + h, z0), 0.022, 0.022, rail, { seg: 4 }); rod(n, F.p(x, FL1 + h, z0), F.p(x, r + h - 0.1, zE - 0.15), h > 1 ? 0.034 : 0.022, h > 1 ? 0.034 : 0.022, rail, { seg: 4 }); }
      for (const f of [-0.3, 0, 0.5, 0.95]) { const z = z0 + (zE - z0) * f, y = FL1 - (f > 0 ? FL1 * f : 0); rod(n, F.p(x, y, z), F.p(x, y + 1.1, z), 0.032, 0.032, rail, { seg: 4 }); }
    }
    site.solid(x0, x1, 0, zE, undefined, undefined, F);
  };
  stair(16.9, 19.3, 1.4); stair(37.4, 39.8, 1.4);
  { const e = E([16.55, 1.6], [16.55, 4.7]); slant(P, e.G, 0, 3.1, -0.22, 0, -0.4, 1.35, -0.4, 0.35, white, 'fbrlt'); }
  planter([[19.9, 5.3], [21.3, 7.3], [42, 7.3], [42, 5.3]], 0.75, 0.66);
  F.box(P, 19.8, 37, 0, 0.4, 3, 3.3, white, 'fblrt'); site.solid(19.8, 37, 0, 3.3, undefined, undefined, F); site.solid(16.3, 42.6, 0, 1.4, undefined, undefined, F);
  // 最右邊：寬樓梯夾在兩道斜的白牆中間，上面一片拉桿吊著的薄雨遮
  for (const x of [42.9, 50.6]) { const e = E([x, 0], [x, 6.4]); slant(P, e.G, 0, 1.6, -0.3, 0, 0, FL1 + 0.85, 0, FL1 + 0.85, white, 'fblt'); slant(P, e.G, 1.6, 6.4, -0.3, 0, -0.4, FL1 + 0.85, -0.4, 0.7, white, 'fbrt'); }
  for (let i = 0; i < 8; i++) F.box(P, 43.2, 50.6, 0, FL1 - FL1 / 8 * i - 0.005, 1.6 + 0.34 * i, 1.6 + 0.34 * (i + 1), C('#b5b2aa'), 'ft', 3, i % 2 ? 0.93 : 1); fan(P, [F.p(43.2, FL1 - 0.02, 1.65), F.p(50.6, FL1 - 0.02, 1.65), F.p(50.6, FL1 - 0.02, 1.15), F.p(43.2, FL1 - 0.02, 1.15)], C('#b5b2aa')); F.box(P, 42.6, 43, 0, FL1 + 0.12, 0, 1.35, white, 'f');
  // 這道寬樓梯走得上去：兩邊的白牆和門擋人，中間照一階一階（steps）或一片斜坡給高度
  for (const x of [42.9, 50.6]) site.seg(x, 0, x, 6.4, undefined, undefined, F);
  site.seg(42.6, 0.12, 50.9, 0.12, undefined, undefined, F);
  if (kit.world.addGround) {
    const base = kit.baseY || 0;
    kit.world.addGround((x, z, py, steps) => {
      const dx = x - F.ax, dz = z - F.az, u = dx * F.tx + dz * F.tz, v = dx * F.nx + dz * F.nz;
      if (u < 42.9 || u > 50.6 || v < 0 || v > 4.32) return -1e9;
      const k = (v - 1.6) / 0.34, h = base + (v <= 1.6 ? FL1 : steps ? FL1 - FL1 / 8 * Math.floor(k) : Math.min(FL1, FL1 - FL1 / 8 * (k - 0.5)));
      return h <= py + 1.3 ? h : -1e9;
    });
  }
  { const x = 46.9; for (const h of [0.55, 0.95]) rod(n, F.p(x, FL1 + h, 1.6), F.p(x, h, 4.4), 0.03, 0.03, rail, { seg: 4 }); for (const f of [0, 0.5, 1]) rod(n, F.p(x, FL1 * (1 - f), 1.6 + 2.8 * f), F.p(x, FL1 * (1 - f) + 0.97, 1.6 + 2.8 * f), 0.03, 0.03, rail, { seg: 4 }); }
  { const y = 5.75; F.box(GL, 43.4, 50.4, y, y + 0.06, 1.2, 5, C('#9fb0b0'), 'fblrtd', 0); for (const z of [1.7, 3.3, 4.95]) F.box(n, 43.3, 50.5, y - 0.12, y, z - 0.05, z + 0.05, rail, 'fbd', 0); for (const x of [43.4, 46.9, 50.4]) F.box(n, x - 0.05, x + 0.05, y - 0.16, y - 0.02, 1.2, 5.05, rail, 'flrd', 0); for (const x of [39.2, 40.8, 42.4]) rod(n, F.p(x, 8.05, 1.4), F.p(x + 6.2, y + 0.08, 4.7), 0.025, 0.025, rail, { seg: 4 }); }

  // ================================================================ 其他三面（東南的側街、東邊的小路、北邊）
  const side = (a, b, o) => {
    const { G, w } = E(a, b), m = Math.max(1, Math.round(w / o.bay)), bw = w / m, hs = [], hi = [];
    for (let i = 0; i < m; i++) { const c = bw * (i + 0.5), hw = Math.min(o.w / 2, bw / 2 - 0.35); hs.push({ x0: c - hw, x1: c + hw, y0: o.y0, y1: 3.6, i }); if (o.win) hi.push({ x0: c - hw * 0.8, x1: c + hw * 0.8, y0: 6.6, y1: 8.2 }); }
    wall(P, G, 0, w, 0, 5, hs, green, { depth: 0.4 }); wall(P, G, 0, w, 5, GT, hi, green, { depth: 0.3 });
    for (const h of hs) { // 店面／鐵捲門
      const roll = o.roll && h.i % 3 !== 1; panel(roll ? P : GL, G, h.x0, h.x1, h.y0, h.y1, -0.38, null, roll ? paint(['#a3a8a4', '#8f9a9c', '#b0aa9b'][h.i % 3], 1.3) : pane);
      if (roll) for (let y = 0.4; y < 3.5; y += 0.45) G.box(n, h.x0, h.x1, y - 0.02, y + 0.02, -0.38, -0.34, C('#757a79'), 'ft', 0); else { const q = Math.round((h.x1 - h.x0) / 1.4); for (let i = 1; i < q; i++) { const x = h.x0 + (h.x1 - h.x0) * i / q; G.box(n, x - 0.04, x + 0.04, h.y0, h.y1, -0.38, -0.3, frameC, 'flr', 0); } }
    }
    for (const h of hi) { panel(GL, G, h.x0, h.x1, h.y0, h.y1, -0.28, null, pane); const c = (h.x0 + h.x1) / 2; G.box(n, c - 0.04, c + 0.04, h.y0, h.y1, -0.28, -0.2, ltBar, 'f', 0); G.box(np, h.x0 - 0.1, h.x1 + 0.1, h.y0 - 0.14, h.y0, 0, 0.12, white, 'flrtd'); }
    G.box(P, 0, w, 4.55, 5, 0, o.eave || 0.12, o.eave ? grey : white, 'ftdlr');
  };
  side(FR, R1, { bay: 5, w: 4, y0: 0.15 }); side(R1, R2, { bay: 5, w: 4, y0: 0.15, win: true });
  side(R2, NE, { bay: 6.3, w: 4.2, y0: 0.05, win: true, roll: true }); side(NE, p3, { bay: 9, w: 3, y0: 0.05, win: true, roll: true });

  // ================================================================ SEDC Plaza 辦公樓
  {
    const D = 21.4, WX = 39.6, CY1 = 42.7, TOP = 46.4, Y0 = LV[2], cx0 = 8, cx1 = 32.1;
    // 西面：藍灰玻璃格子（每片微微不同色）、上面一大條白牆
    const NC = 17, NR = 10, cw = (cx1 - cx0) / NC, y0 = LV[3], rh = (CY1 - y0) / NR;
    for (let j = 0; j < NR; j++) for (let i = 0; i < NC; i++) panel(CU, SG, cx0 + cw * i, cx0 + cw * (i + 1), y0 + rh * j, y0 + rh * (j + 1), -0.12, [0, 0.29, 1, 1], glassB, 0.9 + 0.22 * rnd(i, j));
    for (let i = 0; i <= NC; i++) SG.box(np, cx0 + cw * i - 0.045, cx0 + cw * i + 0.045, y0, CY1, -0.12, 0, white, 'flr'); for (let j = 1; j < NR; j++) SG.box(np, cx0, cx1, y0 + rh * j - 0.04, y0 + rh * j + 0.04, -0.12, -0.02, white, 'ftd');
    SG.box(P, cx0, cx1, CY1, TOP, -0.12, 0.1, white, 'fdt'); face(P, SG, 0, cx0, Y0, TOP, white);
    SG.box(P, cx0, cx1, y0, y0 + 0.5, -0.12, 0.25, white, 'ft');
    // 兩座深灰綠的角塔
    const tower = (pts, h, yb) => { for (let i = 0; i < pts.length - 1; i++) { const e = E(SE.at(...pts[i]), SE.at(...pts[i + 1])); face(P, e.G, 0, e.w, yb, h, green); e.G.box(np, 0, e.w, h, h + 0.22, -0.25, 0.05, greenD, 'fbtlr'); } flat(P, pts.map((p) => SE.at(...p)), h, greenD); };
    tower([[32.1, -0.3], [32.1, 1.8], [37.3, 1.8], [39.8, -0.7], [39.8, -6.5], [38, -6.5]], TOP + 1.3, Y0);
    tower([[2.6, -0.3], [4.6, 1.6], [8.0, 1.6], [8.0, -0.3]], TOP + 0.4, Y0);
    for (let i = 0; i < 6; i++) rod(n, SG.p(33 + i * 0.8, TOP + 1.4, 1.6), SG.p(33 + i * 0.8, TOP + 1.9, 1.75), 0.03, 0.03, C('#5b6054'), { seg: 4 });
    // 南、東、北三面：一層一層的窗帶
    const ribbon = (a, b, m, mg, win) => {
      const { G, w } = E(SE.at(...a), SE.at(...b)), FH = 3.6, y1 = TOP - 2.9, nf = Math.round((y1 - Y0) / FH), fh = (y1 - Y0) / nf, bw = (w - mg * 2) / m;
      face(P, G, 0, mg, Y0, y1, white); face(P, G, w - mg, w, Y0, y1, white); face(P, G, 0, w, y1, TOP, white);
      for (let j = 0; j < nf; j++) { const y = Y0 + fh * j; G.box(P, mg, w - mg, y, y + fh - 1.7, -0.35, 0, white, 'ft'); G.box(P, mg, w - mg, y + fh - 0.02, y + fh, -0.35, 0, white, 'd');
        for (let i = 0; i < m; i++) { const x = mg + bw * i; panel(CU, G, x, x + bw, y + fh - 1.7, y + fh, -0.33, [0, 0.29, win, 1], glassB, 0.72 + 0.3 * rnd(i, j + m)); } }
      for (let i = 0; i <= m; i++) { const x = mg + bw * i; G.box(P, x - 0.22, x + 0.22, Y0, y1, -0.35, i === 0 || i === m ? 0.02 : 0.12, white, 'flr'); }
    };
    ribbon([39.6, -6.5], [39.6, -D], 3, 1.2, 4); ribbon([39.6, -D], [0, -D], 7, 1.4, 4); ribbon([0, -D], [0, 0], 3, 3.6, 3);
    // 屋頂
    const top = [[0, 0], [WX, 0], [WX, -D], [0, -D]].map((p) => SE.at(...p)), ip = inset(top, 0.3); flat(A, ip, TOP - 1, C('#a7a596'));
    top.forEach((p, i) => { const j = (i + 1) % 4; fan(P, [Y(p, TOP), Y(top[j], TOP), Y(ip[j], TOP), Y(ip[i], TOP)], white); const e = E(ip[j], ip[i]); face(P, e.G, 0, e.w, TOP - 1, TOP, white, 0, 0.85); });
    SG.box(P, 8, 16, TOP - 1, TOP + 2.2, -14.5, -9, white, 'fblrt'); SG.box(P, 32, 38, TOP - 1, TOP + 1.8, -13, -6.6, greenD, 'fblrt'); for (let i = 0; i < 6; i++) { const p = SE.at(20.5 + (i % 3) * 3, -10 - Math.floor(i / 3) * 3); cyl(Q, F, p[0], p[1], 1.05, 1.05, TOP - 1, TOP + 0.9, C('#8e9497'), { seg: 10, m: 0, top: true }); }
    for (const x of [26, 27.8, 29.6]) rod(n, SG.p(x, TOP, -0.2), SG.p(x, TOP + 4.6, -0.2), 0.05, 0.03, rail, { seg: 5 });
    // 金字：SEDC（中間原本的方形標誌留空）PLAZA
    const H = 1.75, y = TOP + 0.55; let x = word(Q, SG, CAPS, 'SEDC', 10.1, y, H, 0.085, -0.35, -0.08, gold, true); x = word(Q, SG, CAPS, 'PLAZA', x + 2.1, y, H, 0.085, -0.35, -0.08, gold, true);
    for (let q = 10.4; q < x; q += 0.72) SG.box(n, q - 0.03, q + 0.03, TOP, y + 0.1, -0.25, -0.18, C('#4e4a40'), 'fb', 0); SG.box(n, 10, x, y - 0.12, y - 0.05, -0.26, -0.17, C('#4e4a40'), 'fbt', 0);
  }

  site.solidPoly();
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
}
