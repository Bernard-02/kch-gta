// Electra House（老城區西邊入口，Jalan Power／Lebuh Market 路口那棟斜斜的大樓）：
// 裙樓＝整個外框：粉紫＋白、一格一格的方柱和扁拱、中間一條寬帶配方形花飾，深褐色壓頂；一樓是退進去的店面。
// 中間架著一棟長條形的塔樓：三層連續的橫條帶窗（白窗台往外突）、兩道深褐挑簷、最上一層是獨立的小方窗，屋頂東西兩面各一排立體字 ELECTRA HOUSE。
// 北端是繞著轉角往上爬的汽車坡道，南端尖角一面大廣告（圖案自己畫的：砂拉越花紋框＋三層奶茶，不是原本的廣告）。
// 參考：/home/claude/refs/landmarks/electra_house_sv1.jpg（驗收角度）、sv2（東面、字）、sv3（北端坡道）、saujana_sv1.jpg（空拍，屋頂）
//
// 平面直接用遊戲座標 [東, 北]。高度、塔樓的位置是用三張街景的相機交會出來的：裙樓 11.2 公尺、塔樓 27 公尺（筆記寫的 16／34 跟照片對不起來）。
import { inside, C, paint, shade, wall, panel, fan, rod, cyl, partUV, PARTS, Frame } from '../lmkit.js';
const THREE = window.THREE;

// ---------------------------------------------------------------- 立體字：[字寬, 筆畫…]，筆畫 = [半個粗細, 點…]，格子高 1
const arc = (cx, cy, rx, ry, a0, a1, m) => Array.from({ length: m + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / m) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const foot = (x, y = 0.04, w = 0.17) => [0.04, [x - w, y], [x + w, y]];
const GLYPH = {
  E: [0.74, [0.1, [0.2, 0], [0.2, 1]], [0.045, [0.03, 0.955], [0.62, 0.955]], [0.045, [0.2, 0.51], [0.46, 0.51]], [0.045, [0.03, 0.045], [0.64, 0.045]], [0.04, [0.6, 0.77], [0.6, 1]], [0.04, [0.62, 0], [0.62, 0.25]]],
  L: [0.7, [0.1, [0.2, 0], [0.2, 1]], foot(0.2, 0.96), [0.045, [0.03, 0.045], [0.62, 0.045]], [0.04, [0.6, 0], [0.6, 0.27]]],
  C: [0.8, [0.08, ...arc(0.42, 0.5, 0.32, 0.42, 48, 312, 8)], [0.04, [0.66, 0.66], [0.66, 0.96]]],
  T: [0.76, [0.1, [0.37, 0], [0.37, 1]], [0.045, [0.05, 0.955], [0.69, 0.955]], [0.04, [0.07, 0.75], [0.07, 1]], [0.04, [0.67, 0.75], [0.67, 1]], foot(0.37)],
  R: [0.84, [0.1, [0.2, 0], [0.2, 1]], [0.065, [0.03, 0.935], [0.4, 0.935], ...arc(0.42, 0.715, 0.2, 0.22, 62, -62, 3), [0.38, 0.495], [0.2, 0.495]], [0.09, [0.42, 0.5], [0.66, 0.04]], foot(0.2), foot(0.7, 0.04, 0.12)],
  A: [0.84, [0.05, [0.14, 0.02], [0.41, 1]], [0.1, [0.42, 1], [0.68, 0.02]], [0.04, [0.22, 0.31], [0.58, 0.31]], foot(0.14, 0.04, 0.13), foot(0.68)],
  H: [0.92, [0.1, [0.2, 0], [0.2, 1]], [0.1, [0.68, 0], [0.68, 1]], [0.045, [0.2, 0.5], [0.68, 0.5]], foot(0.2), foot(0.68), foot(0.2, 0.96), foot(0.68, 0.96)],
  O: [0.86, [0.085, ...arc(0.42, 0.5, 0.31, 0.415, 0, 360, 11)]],
  U: [0.86, [0.095, [0.2, 1], [0.2, 0.32], ...arc(0.42, 0.3, 0.21, 0.23, 190, 350, 4), [0.64, 0.32], [0.64, 1]], foot(0.2, 0.96), foot(0.64, 0.96, 0.14)],
  S: [0.68, [0.08, [0.53, 0.76], ...arc(0.32, 0.72, 0.2, 0.2, 45, 235, 4), ...arc(0.32, 0.28, 0.22, 0.2, 52, -135, 4), [0.1, 0.22]]], ' ': [0.5],
};

export default function build(site, kit) {
  const P = site.K('lwall'), CU = site.K('curtain'), GL = site.K('glass'), A = site.K('awn'), Q = site.K('prop'), S = site.K('lsign');
  const np = site.N('lwall'), n = site.N('prop'), nt = site.N('parts'), na = site.N('awn');
  const u0 = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放得很大 = 素面的油漆牆
  const white = paint('#e9e1ea', 1.6), mauve = paint('#c4a5aa', 1.34), mauveD = paint('#a68a92', 1.2), brownP = paint('#735a65', 1.22), tw = paint('#e0dfe9', 1.62), ply = paint('#d2c8d0', 1.5);
  const cave = C('#26272a'), deckC = C('#6d6d6c'), roofC = C('#5f605f'), acC = C('#dcdedb'), steel = C('#9aa0a2'), letterC = C('#fbf8ea'), mull = C('#cfd4d6');
  const glassT = ['#6f9598', '#5f8088', '#53666e', '#80a5a4', '#485b66', '#b4c4bf', '#5b7f80'].map(C);
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 高度
  const YB = -1.2, SF = 3.62, BC = 4.0, DK = 7.0, MV0 = 8.4, MV1 = 9.3, CP = 10.4, TOP = 11.2, DECK = 10.2; // 裙樓：店面頂、粉紫腰線頂、深色線、寬帶、壓頂、停車場地面
  const RIB = [[13.9, 15.9], [17.2, 19.1], [20.5, 22.35]], C2 = 23.1, TF = 23.95, RF = 25.95, RT = 26.85; // 塔樓：三排帶窗、第一道深褐簷、頂層地面、第二道深褐簷、屋頂

  // ---- 小工具（平面都是遊戲座標 [東, 北]）
  const E = (a, b) => { const dx = b[0] - a[0], dz = a[1] - b[1], w = Math.hypot(dx, dz), tx = dx / w, tz = dz / w; return { w, G: new Frame(a[0], -a[1], tx, tz, -tz, tx) }; }; // 兩點之間的一道牆（從外面看左 → 右）
  const W3 = (p, y) => [p[0], y, -p[1]];
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const glz = (G, x0, x1, y0, y1, z, col, m, k = 1) => panel(CU, G, x0, x1, y0, y1, z, [0, 0.28, m, 1], col, k);
  const flat = (B, poly, y, col, k = 1) => { for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) { let [a, b, c] = t.map((i) => poly[i]); if ((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) < 0) [b, c] = [c, b]; fan(B, [a, b, c].map((p) => W3(p, y)), col, k); } };
  const off = (ps, d, closed = true) => ps.map((p, i) => { // 折線往外（右手邊）平移；逆時針的多邊形 d > 0 = 往外
    const m = ps.length, a = closed ? ps[(i + m - 1) % m] : ps[Math.max(0, i - 1)], b = closed ? ps[(i + 1) % m] : ps[Math.min(m - 1, i + 1)], nr = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return l < 1e-6 ? null : [(e[1] - s[1]) / l, -(e[0] - s[0]) / l]; };
    const n0 = nr(a, p) || nr(p, b), n1 = nr(p, b) || n0, k = 1 + n0[0] * n1[0] + n0[1] * n1[1]; return [p[0] + (n0[0] + n1[0]) / k * d, p[1] + (n0[1] + n1[1]) / k * d];
  });
  const ring = (B, ps, y0, y1, proj, col, skip = [], f = 'ftd') => { // 繞著多邊形的線腳，轉角是斜接的
    const o = off(ps, proj), m = ps.length;
    for (let i = 0; i < m; i++) {
      if (skip.includes(i)) continue; const j = (i + 1) % m, e = E(o[i], o[j]);
      if (f.includes('f')) face(B, e.G, 0, e.w, y0, y1, col);
      if (f.includes('t')) fan(B, [W3(o[i], y1), W3(o[j], y1), W3(ps[j], y1), W3(ps[i], y1)], col);
      if (f.includes('d')) fan(B, [W3(ps[i], y0), W3(ps[j], y0), W3(o[j], y0), W3(o[i], y0)], col, 0.55);
    }
  };

  // ================================================================ 裙樓
  const V = [[-766.2, -83.3], [-754.3, -87], [-729.8, -46.2], [-730.4, -19.8], [-734, -16.3], [-754.9, -10.6], [-763.2, -12.4], [-765.9, -16.8], [-767.8, -22.1]], BIN = 0.4; // 牆面比外框縮進 40 公分，柱子和壓頂才不會超出去
  const R4 = [-735.5, -21.6], R5 = [-754.5, -16.4], R6 = [-760, -18.2], R8 = [-762.6, -23.5]; // 坡道的內緣
  const body = off([[-766.22, -82.78], [-754.03, -86.56], V[2], V[3], R4, R5, R6, R8, V[8]], -BIN), OPEN = 7; // 第 7 邊是坡道接上屋頂停車場的缺口
  const e = body.map((p, i) => E(p, body[(i + 1) % body.length]));
  // 牆頂那幾條：白、深色線、粉紫寬帶、白、深褐壓頂
  e.forEach(({ G, w }, i) => { if (i !== OPEN) { const y0 = i > 2 && i < 7 ? YB : BC; face(P, G, 0, w, y0, CP, i > 2 && i < 7 ? ply : white); if (i > 2 && i < 7) inside(P, G, 0, w, y0, CP, 0.15, ply, 0.7); } });
  ring(P, body, DK, DK + 0.36, 0.12, brownP, [OPEN]); ring(P, body, MV0, MV1, 0.07, mauve, [OPEN]); ring(P, body, CP, CP + 0.32, 0.18, mauveD, [OPEN], 'fd'); ring(P, body, CP + 0.32, TOP, 0.38, brownP, [OPEN], 'ftd');
  ring(P, body, SF, BC, 0.14, mauve, [3, 4, 5, 6, OPEN]);
  const inn = off(body, -0.35); body.forEach((p, i) => { if (i === OPEN) return; const j = (i + 1) % body.length, g = E(inn[j], inn[i]); fan(P, [W3(p, TOP), W3(body[j], TOP), W3(inn[j], TOP), W3(inn[i], TOP)], brownP); face(P, g.G, 0, g.w, DECK, TOP, white, 0, 0.85); });
  flat(A, inn, DECK, deckC);

  // 一樓：店面退進去 1.1 公尺，前面是方柱
  const gin = off(body, -1.1), ge = gin.map((p, i) => E(p, gin[(i + 1) % gin.length]));
  flat(A, body, 0.12, C('#a79a92')); for (const i of [0, 1, 2, 8]) { const j = (i + 1) % body.length; fan(P, [W3(gin[i], SF), W3(gin[j], SF), W3(body[j], SF), W3(body[i], SF)], ply, 0.5); fan(P, [W3(body[i], YB), W3(body[j], YB), W3(body[j], 0.13), W3(body[i], 0.13)], mauveD); }
  const signs = ['#c8402f', '#2f6f8f', '#e2a92e', '#3f7d53', '#7c4a86', '#d8d2c4', '#b9532b', '#28506e'].map((c) => paint(c, 1.15));
  const shop = (G, x0, x1, i) => { // 一間店面：招牌橫板（素色配一點幾何）、玻璃或開著的店、矮牆
    const w = x1 - x0, kind = i % 5, z = 0, c = signs[(i * 5 + 2) % 8], c2 = signs[(i * 3 + 5) % 8];
    G.box(P, x0 + 0.1, x1 - 0.1, 2.95, SF - 0.06, z, z + 0.14, c, 'flrd'); face(P, G, x0, x1, 2.94, SF, ply, z, 0.7); G.box(P, x0 - (i % 10 ? 0.13 : 0), x0 + 0.13, 0.12, 2.95, -0.4, z + 0.16, white, 'flr');
    if (kind % 2) for (let k = 0; k < 4; k++) panel(np, G, x0 + 0.35 + k * 0.42, x0 + 0.6 + k * 0.42, 3.06, 3.45, z + 0.155, null, c2); else { panel(np, G, x0 + 0.1, x1 - 0.1, 2.98, 3.07, z + 0.155, null, c2); panel(np, G, x0 + w * 0.3, x0 + w * 0.7, 3.2, 3.36, z + 0.155, null, white); }
    if (kind === 3) { // 開著的店：裡面兩排貨架
      const d = -2.2; face(P, G, x0, x1, 0.12, 2.95, paint('#a4937c', 1.2), d); fan(P, [G.p(x0, 2.95, d), G.p(x1, 2.95, d), G.p(x1, 2.95, z), G.p(x0, 2.95, z)], ply, 0.8);
      for (const [x, s] of [[x0, 1], [x1, -1]]) { const q = [G.p(x, 0.12, s > 0 ? z : d), G.p(x, 0.12, s > 0 ? d : z), G.p(x, 2.95, s > 0 ? d : z), G.p(x, 2.95, s > 0 ? z : d)]; fan(P, q, paint('#c9bda6', 1.3), 0.85); }
      fan(A, [G.p(x0, 0.14, z), G.p(x1, 0.14, z), G.p(x1, 0.14, d), G.p(x0, 0.14, d)], C('#8f867c'));
      const kinds = [PARTS.CARTON, PARTS.CRATE, PARTS.BASKET, PARTS.CARTON]; for (let r = 0; r < 3; r++) { G.box(n, x0 + 0.2, x1 - 0.2, 0.75 + r * 0.72, 0.8 + r * 0.72, d + 0.02, d + 0.5, C('#cfcabb'), 'ft', 0); const m = Math.floor((w - 0.4) / 0.72); for (let k = 0; k < m; k++) if (rnd(k + i, r) > 0.15) panel(nt, G, x0 + 0.25 + k * 0.72, x0 + 0.88 + k * 0.72, 0.8 + r * 0.72 - (r ? 0 : 0.66), 1.38 + r * 0.72 - (r ? 0 : 0.66), d + 0.4, partUV(kinds[(k + r + i) % 4]), C(['#ffffff', '#f3dcc0', '#d8e6ee', '#ffe9b8'][(k * 3 + r + i) % 4])); }
      G.box(n, x0 + 0.5, x0 + 2, 0.12, 0.95, d + 1.1, d + 1.6, C('#7c5a3c'), 'flrt', 0);
    } else if (kind === 1) { // 拉下來的鐵門
      face(P, G, x0 + 0.1, x1 - 0.1, 0.12, 2.93, paint('#b4b8b7', 1.3), z); for (let k = 0; k < 9; k++) face(n, G, x0 + 0.14, x1 - 0.14, 0.38 + k * 0.29, 0.43 + k * 0.29, C('#83878a'), z + 0.02);
    } else { // 玻璃：矮牆＋落地門
      const dx = kind === 0 ? x0 + 0.25 : x1 - 2.05, a = kind === 0 ? dx + 1.9 : x0 + 0.1, b = kind === 0 ? x1 - 0.1 : dx - 0.1;
      glz(G, a, b, 0.8, 2.93, z, C('#5f7378'), 3, 1); G.box(P, a, b, 0.12, 0.8, z - 0.02, z + 0.1, mauve, 'ft'); glz(G, dx, dx + 1.8, 0.14, 2.93, z, C('#789297'), 2, 1.05);
      for (const x of [dx - 0.1, dx + 1.8]) G.box(P, x, x + 0.1, 0.12, 2.95, z, z + 0.12, white, 'flr'); for (const x of [dx + 0.72, dx + 1.02]) panel(n, G, x, x + 0.05, 0.95, 1.55, z + 0.03, null, steel);
      for (let k = 0; k < 3; k++) if (rnd(i, k) > 0.35) panel(n, G, a + 0.2 + k * (b - a) / 3, a + 0.2 + k * (b - a) / 3 + 0.55, 1.15, 1.95, z + 0.02, null, C(['#e0b8a8', '#a9c0c8', '#e6d3a0', '#b7cbb4', '#cdb8cf'][(i + k * 3) % 5])); // 貼在玻璃上的海報（素色）
    }
  };
  const pilaster = (G, x, w = 0.62) => { // 方柱：底座、柱身、柱頭（小圓盤）
    const a = x - w / 2, b = x + w / 2; G.box(P, a, b, YB, DK, -0.55, 0.16, mauve, 'flr'); G.box(P, a - 0.08, b + 0.08, YB, 0.95, -0.6, 0.24, mauveD, 'flrt'); G.box(P, a - 0.07, b + 0.07, 6.1, DK, 0, 0.24, mauveD, 'flrd'); G.box(np, a + 0.12, b - 0.12, 6.35, 6.72, 0.24, 0.29, mauve, 'flrtd');
  };
  const flatArch = (G, x0, x1, ys, yc) => { // 扁拱的線腳＋拱心石
    const M = 6, h = yc - ys, hw = (x1 - x0) / 2, r = (hw * hw + h * h) / (2 * h), cx = (x0 + x1) / 2, cy = yc - r, t = 0.26, z = 0.13, Y = (x, rr) => cy + Math.sqrt(rr * rr - (x - cx) ** 2);
    for (let i = 0; i < M; i++) { const a = x0 + (x1 - x0) * i / M, b = x0 + (x1 - x0) * (i + 1) / M, ya = Y(a, r), yb = Y(b, r); fan(P, [G.p(a, ya, z), G.p(b, yb, z), G.p(b, yb + t, z), G.p(a, ya + t, z)], mauveD); fan(P, [G.p(a, ya, 0), G.p(b, yb, 0), G.p(b, yb, z), G.p(a, ya, z)], mauveD, 0.6); fan(np, [G.p(a, ya + t, z), G.p(b, yb + t, z), G.p(b, yb + t, 0), G.p(a, ya + t, 0)], mauveD); }
    fan(P, [G.p(cx - 0.16, yc - 0.14, 0.2), G.p(cx + 0.16, yc - 0.14, 0.2), G.p(cx + 0.27, yc + 0.42, 0.2), G.p(cx - 0.27, yc + 0.42, 0.2)], mauveD, 0.92); for (const s of [-1, 1]) { const q = [G.p(cx + s * 0.16, yc - 0.14, 0.2), G.p(cx + s * 0.16, yc - 0.14, 0), G.p(cx + s * 0.27, yc + 0.42, 0), G.p(cx + s * 0.27, yc + 0.42, 0.2)]; fan(np, s > 0 ? q : q.reverse(), mauveD, 0.8); }
  };
  const rosette = (G, cx) => { // 寬帶上的方形花飾
    const y = (MV0 + MV1) / 2, h = 0.78; G.box(P, cx - h, cx + h, y - h, y + h, 0, 0.16, mauveD, 'flrtd'); face(P, G, cx - h + 0.16, cx + h - 0.16, y - h + 0.16, y + h - 0.16, white, 0.175);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, pt = (r, d) => G.p(cx + Math.cos(a + d) * r, y + Math.sin(a + d) * r, 0.2); fan(np, [pt(0.12, 0), pt(0.38, -0.3), pt(0.57, 0), pt(0.38, 0.3)], mauveD, 0.9); }
  };
  const street = (i, N, seed) => { // 臨街的一面：N 個開間
    const { G, w } = e[i], bw = w / N, g = ge[i], x0g = (g.G.ax - G.ax) * G.tx + (g.G.az - G.az) * G.tz;
    for (let k = 0; k <= N; k++) pilaster(G, Math.min(w - 0.31, Math.max(0.31, bw * k)));
    for (let k = 0; k < N; k++) { if ((k + seed) % 2) flatArch(G, bw * k + 0.32, bw * (k + 1) - 0.32, 5.35, 6.2); else rosette(G, bw * (k + 0.5)); const a = Math.max(0, bw * k - x0g), b = Math.min(g.w, bw * (k + 1) - x0g); shop(g.G, a, b, k + seed * 7); }
  };
  street(1, 10, 0); street(2, 5, 1);
  { // 西面（界外，只從南北兩頭斜斜看到）：素牆、幾根方柱、暗的一樓
    const { G, w } = e[8], g = ge[8]; for (let k = 0; k <= 8; k++) pilaster(G, Math.min(w - 0.31, Math.max(0.31, w / 8 * k)));
    face(P, g.G, 0, g.w, 0.12, SF, ply, 0, 0.8); for (let k = 0; k < 8; k++) face(Q, g.G, g.w / 8 * k + 0.9, g.w / 8 * (k + 1) - 0.9, 0.4, 2.9, k % 3 ? C('#a9aca8') : cave, 0.03);
  }

  // 南端：中間一塊凸出來、掛大廣告；兩邊的一樓是空的，轉角一根方柱
  {
    const { G, w } = e[0], g = ge[0], a = 2.0, b = w - 2.35, z = 0.55, bx0 = a + 0.15, bx1 = b - 0.15, by0 = 3.55, by1 = 11.05, uv = kit.art(296, 296, billboard);
    G.box(P, a, b, YB, TOP + 0.12, -1.2, z, ply, 'flrt'); G.box(P, bx0 - 0.12, bx1 + 0.12, by0 - 0.12, by1 + 0.12, z, z + 0.2, mauveD, 'flrtd'); panel(S, G, bx0, bx1, by0, by1, z + 0.215, uv, { r: 1.12, g: 1.12, b: 1.12 });
    for (const [p, q] of [[a, a + 1.75], [b - 1.75, b]]) G.box(P, p, q, YB, 3.3, z, z + 0.1, mauve, 'flrt'); face(P, G, a + 1.95, b - 1.95, 0.35, 3.1, white, z + 0.03); // 大廣告底下：兩塊粉紫的墩子夾著白板
    for (let k = 0; k < 4; k++) { const x = bx0 + (bx1 - bx0) * (k + 0.5) / 4; rod(n, G.p(x, TOP + 0.1, z), G.p(x, TOP + 0.55, z + 0.5), 0.03, 0.03, C('#3a3c3e'), { seg: 4 }); G.box(n, x - 0.18, x + 0.18, TOP + 0.46, TOP + 0.62, z + 0.42, z + 0.72, C('#2f3133'), 'fblrtd', 0); } // 投射燈
    for (const x of [0.31, w - 0.31]) pilaster(G, x);
    const dx = (g.G.ax - G.ax) * G.tx + (g.G.az - G.az) * G.tz; glz(g.G, 0, a - dx, 0.14, SF, 0, C('#3f5358'), 1, 0.8); glz(g.G, b - dx, g.w, 0.14, SF, 0, C('#3f5358'), 1, 0.8);
  }

  // ================================================================ 北端的坡道：從東北角的地面繞著轉角爬上屋頂停車場
  {
    const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], o = off([V[4], V[5], V[6], V[7], V[8]], -0.2, false);
    const out = [o[0], mix(o[0], o[1], 1 / 3), mix(o[0], o[1], 2 / 3), o[1], o[2], o[3], body[8]], ins = [body[4], mix(body[4], body[5], 1 / 3), mix(body[4], body[5], 2 / 3), body[5], body[6], mix(body[6], body[7], 0.5), body[7]], h = [0.05, 1.9, 4.1, 6.2, 8.2, 9.4, DECK];
    const w1 = off(out, -0.4, false), w2 = off(out, -0.25, false), PH = 1.0, TH = 0.75; w2[6] = body[8]; // 欄板內側、坡道下的牆（退進去一點）、欄板高、樓板厚
    for (let i = 0; i < 6; i++) {
      const j = i + 1, q = (a, b, ya, yb, yc, yd, col, k = 1, B = P) => fan(B, [W3(a, ya), W3(b, yb), W3(b, yc), W3(a, yd)], col, k), lo = (k) => Math.max(YB, h[k] - TH);
      q(out[i], out[j], lo(i), lo(j), h[j] + PH - 0.25, h[i] + PH - 0.25, white); // 欄板外面
      const co = off(out, 0.12, false); q(co[i], co[j], h[i] + PH - 0.25, h[j] + PH - 0.25, h[j] + PH, h[i] + PH, brownP); fan(P, [W3(co[i], h[i] + PH), W3(co[j], h[j] + PH), W3(w1[j], h[j] + PH), W3(w1[i], h[i] + PH)], brownP); fan(P, [W3(out[i], h[i] + PH - 0.25), W3(out[j], h[j] + PH - 0.25), W3(co[j], h[j] + PH - 0.25), W3(co[i], h[i] + PH - 0.25)], brownP, 0.55);
      q(w1[j], w1[i], h[j], h[i], h[i] + PH, h[j] + PH, white, 0.85); // 欄板裡面
      fan(A, [W3(out[i], h[i]), W3(out[j], h[j]), W3(ins[j], h[j]), W3(ins[i], h[i])], deckC); // 車道
      if (h[j] - TH > 0.2) { q(w2[i], w2[j], YB, YB, lo(j), lo(i), mauve); fan(P, [W3(w2[i], lo(i)), W3(w2[j], lo(j)), W3(out[j], lo(j)), W3(out[i], lo(i))], ply, 0.5); }
    }
    const g = E(w2[2], w2[3]).G, gw = E(w2[2], w2[3]).w, g2 = E(w2[3], w2[4]); // 坡道底下的牆：素面的掛板、小門、通風百葉（以前掛廣告的地方留素面）
    g.box(P, 0.5, gw - 0.7, 0.9, 3.1, 0, 0.12, white, 'flrtd'); face(P, g, 0.65, gw - 0.85, 1.05, 2.95, paint('#3b6685', 1.2), 0.135); g2.G.box(P, 1, 5.4, 1.2, 4.3, 0, 0.12, white, 'flrtd'); face(P, g2.G, 1.15, 5.25, 1.35, 4.15, paint('#e0b04a', 1.3), 0.135); for (let k = 0; k < 3; k++) for (const [r, c] of [[0.62, mauveD], [0.36, white]]) fan(np, [[r, 0], [0, r], [-r, 0], [0, -r]].map(([x, y]) => g2.G.p(1.95 + k * 1.25 + x, 2.75 + y, r > 0.5 ? 0.155 : 0.175)), c); face(Q, g2.G, 6.2, 7.3, YB, 2.2, C('#6b6f70'), 0.03);
    { const { G, w } = e[4]; for (let k = 0; k < 4; k++) { const x = w * (0.12 + 0.13 * k); face(Q, G, x, x + 1.5, 4.7, 6.2, C('#4a4d50'), 0.03); for (let r = 0; r < 4; r++) face(np, G, x + 0.05, x + 1.45, 4.85 + r * 0.33, 4.98 + r * 0.33, ply, 0.05); } }
    const m = E(V[3], V[4]); m.G.box(Q, 0.3, 0.75, YB, 1.1, -0.9, -0.5, C('#e2a92e'), 'fblrt', 0); rod(Q, m.G.p(0.7, 1, -0.7), m.G.p(m.w - 0.6, 1.02, -0.7), 0.05, 0.05, C('#e8e6e0'), { seg: 4 }); // 收費桿
  }

  // ================================================================ 塔樓（座標 T：x 從西南角往東、z 往南，所以往北是負的）
  const SW = [-765, -63.3], SE = [-747, -68.7], TW = 18.8, TD = 45, T = E(SW, SE).G, tb = (B, x0, x1, y0, y1, z0, z1, col, f = 'fblr', m = 3, k = 1) => T.box(B, x0, x1, y0, y1, z0, z1, col, f, m, k);
  const side = [[[0, 0], [TW, 0]], [[TW, 0], [TW, -TD]], [[TW, -TD], [0, -TD]], [[0, -TD], [0, 0]]].map(([a, b], i) => { const p = T.p(a[0], 0, a[1]), q = T.p(b[0], 0, b[1]); return { ...E([p[0], -p[2]], [q[0], -q[2]]), i }; }); // 南、東、北、西
  const IN = 0.6; // 帶窗比白窗台縮進多少
  tb(Q, 3, TW - 3, DECK, 12.7, -TD + 3, -3, C('#5b585a')); for (const x of [1.2, TW - 1.2]) for (let k = 0; k <= 8; k++) tb(k % 2 ? np : P, x - 0.3, x + 0.3, DECK, 12.7, -1.2 - k * 5.3 - 0.3, -1.2 - k * 5.3 + 0.3, tw, 'fblr'); // 架空層
  const sill = [[12.7, RIB[0][0]], [RIB[0][1], RIB[1][0]], [RIB[1][1], RIB[2][0]], [RIB[2][1], C2]];
  sill.forEach(([a, b]) => tb(P, 0, TW, a, b, -TD, 0, tw, 'fblrtd')); tb(P, -0.12, TW + 0.12, C2, C2 + 0.4, -TD - 0.12, 0.12, brownP, 'fblrd'); tb(P, -0.3, TW + 0.3, C2 + 0.4, TF, -TD - 0.3, 0.3, brownP, 'fblrtd');
  for (const s of side) RIB.forEach(([y0, y1], f) => { // 帶窗：一段一段深淺不同的玻璃，偶爾一片窗簾、一台冷氣
    const G = s.G, L = s.w - IN, pane = 1.12, m = Math.round((L - IN) / pane), pw = (L - IN) / m; let k = 0;
    while (k < m) { const c = Math.min(m - k, 1 + Math.floor(rnd(k + s.i * 31, f * 7 + 3) * 5)), x0 = IN + k * pw, x1 = x0 + c * pw, r = rnd(k * 3 + f, s.i + 11); glz(G, x0, x1, y0, y1, -IN, glassT[Math.floor(r * 7)], c, 1); k += c; }
    for (let q = 0; q < m; q++) if (rnd(q * 7 + f * 3, s.i * 5 + 1) > 0.84 && s.i !== 2) G.box(n, IN + q * pw + 0.15, IN + q * pw + 0.95, y0, y0 + 0.55, -IN, -IN + 0.36, acC, 'flrt', 0);
    for (let q = 1; q < m; q++) panel(s.i === 2 ? n : A, G, IN + q * pw - 0.045, IN + q * pw + 0.045, y0, y1, -IN + 0.045, null, mull); // 一片一片的窗框
    if (s.i === 1) { panel(np, G, 16.2, 17.25, y0, y1, -IN + 0.03, null, tw, 0.95); for (let q = 0; q < 6; q++) panel(n, G, 16.3, 17.15, y0 + 0.2 + q * 0.22, y0 + 0.27 + q * 0.22, -IN + 0.05, null, C('#8f9294')); }
  });
  // 頂層：獨立的小方窗；東面南段有一塊凹進去的露台（擺冷氣）
  const TWIN = [[2.4, 5.1, 9.5, 12.15, 14.85], [1.6, 4.7, 22.4, 24.1, 27.6, 30.4, 33.4, 36.4, 39.4], [2, 14.5], [1.8, 5, 8.2, 11.4, 14.6, 17.8, 21, 24.2, 27.4, 32, 33.7, 38.4, 41.6]];
  for (const s of side) {
    const f = 0.7, x0 = f, x1 = s.w - f, holes = TWIN[s.i].map((x) => ({ x0: x, x1: x + 1.5, y0: 24.25, y1: 25.45 })); if (s.i === 1) holes.push({ x0: 7.3, x1: 20.6, y0: TF, y1: 25.6 });
    wall(P, s.G, x0, x1, TF, RF, holes, tw, { z: -f, depth: 0.16 });
    for (const h of holes) { if (h.x1 - h.x0 > 5) continue; glz(s.G, h.x0, h.x1, h.y0, h.y1, -f - 0.16, C('#4b5e66'), 2, 0.95); face(n, s.G, h.x0, h.x1, 24.95, 25.01, C('#d6d8d8'), -f - 0.13); }
    if (s.i === 1) { const d = -f - 2.4; face(Q, s.G, 7.3, 20.6, TF, 25.6, C('#a39a9a'), d); fan(Q, [s.G.p(7.3, 25.6, d), s.G.p(20.6, 25.6, d), s.G.p(20.6, 25.6, -f - 0.16), s.G.p(7.3, 25.6, -f - 0.16)], C('#8d8584'), 0.6); for (const [x, a, b] of [[7.3, -f - 0.16, d], [20.6, d, -f - 0.16]]) fan(Q, [s.G.p(x, TF, a), s.G.p(x, TF, b), s.G.p(x, 25.6, b), s.G.p(x, 25.6, a)], C('#a39a9b'), 0.8); fan(Q, [s.G.p(7.3, TF + 0.01, -f), s.G.p(20.6, TF + 0.01, -f), s.G.p(20.6, TF + 0.01, d), s.G.p(7.3, TF + 0.01, d)], C('#6b6665')); for (const x of [16.4, 18]) s.G.box(n, x, x + 1.2, TF, TF + 0.8, -f - 0.9, -f - 0.4, acC, 'flrt', 0); }
  }
  tb(P, 0.35, TW - 0.35, RF - 0.12, RF, -TD + 0.35, -0.35, tw, 'fblrd'); tb(P, 0.12, TW - 0.12, RF, RF + 0.35, -TD + 0.12, -0.12, brownP, 'fblrd'); tb(P, -0.1, TW + 0.1, RF + 0.35, RT, -TD - 0.1, 0.1, brownP, 'fblrtd');
  tb(P, 5, 12.5, RT, RT + 2.3, -31, -16, tw); tb(P, 4.7, 12.8, RT + 2.3, RT + 2.65, -31.3, -15.7, brownP, 'fblrtd'); fan(A, [T.p(1, RT + 0.012, -1), T.p(TW - 1, RT + 0.012, -1), T.p(TW - 1, RT + 0.012, -TD + 1), T.p(1, RT + 0.012, -TD + 1)], roofC); // 屋頂和機房
  tb(P, 8, 13.4, DECK, 26.3, -TD - 3.6, -TD + 0.5, tw, 'fblrt'); for (let k = 0; k < 5; k++) for (const s of [0]) T.box(n, 9.2 + s, 10.2 + s, 12.6 + k * 2.8, 13.7 + k * 2.8, -TD - 3.63, -TD - 3.55, C('#4b5e66'), 'b', 0); // 北端素白的電梯間
  { const m = (x, z, h) => { const a = T.p(x, RT, z), b = T.p(x, RT + h, z); rod(Q, a, b, 0.07, 0.05, steel, { seg: 4 }); for (const d of [-0.45, 0.45]) T.box(n, x + d - 0.1, x + d + 0.1, RT + h * 0.55, RT + h * 0.98, z - 0.08, z + 0.08, C('#dfe1df'), 'fblrt', 0); T.box(n, x - 0.45, x + 0.45, RT + h * 0.72, RT + h * 0.75, z - 0.03, z + 0.03, steel, 'fbt', 0); }; m(15.6, -3, 3.4); m(2.2, -TD + 2.5, 3.2); } // 基地台天線

  // ---- 屋頂的字：東、西兩面
  const word = (G, text, cx, y, h, z, col) => { // 正面（雙面薄板）永遠畫，厚度只在近處畫
    const W = [...text].reduce((s, c) => s + GLYPH[c][0], 0) * h; let x = cx - W / 2;
    for (const ch of text) {
      const [gw, ...st] = GLYPH[ch];
      for (const [t, ...ps] of st) {
        const m = ps.length, d = (i, j) => { const l = Math.hypot(ps[j][0] - ps[i][0], ps[j][1] - ps[i][1]) || 1; return [(ps[j][0] - ps[i][0]) / l, (ps[j][1] - ps[i][1]) / l]; };
        const V2 = ps.map((p, i) => { const a = d(Math.max(0, i - 1), Math.max(1, i)), b = d(Math.min(m - 2, i), Math.min(m - 1, i + 1)), vx = a[0] + b[0], vy = a[1] + b[1], l = Math.hypot(vx, vy) || 1; return [[x + (p[0] + vy / l * t) * h, y + (p[1] - vx / l * t) * h], [x + (p[0] - vy / l * t) * h, y + (p[1] + vx / l * t) * h]]; });
        for (let i = 0; i < m - 1; i++) { const [r0, l0] = V2[i], [r1, l1] = V2[i + 1]; fan(A, [r0, r1, l1, l0].map((p) => G.p(p[0], p[1], z)), col); if (m === 2) fan(na, [G.p(r0[0], r0[1], z - 0.22), G.p(r1[0], r1[1], z - 0.22), G.p(r1[0], r1[1], z), G.p(r0[0], r0[1], z)], col, 0.55); }
      }
      x += gw * h;
    }
    return W;
  };
  for (const [s, cx] of [[side[1], 22.3], [side[3], 21.5]]) {
    const w = word(s.G, 'ELECTRA HOUSE', cx, RT + 0.5, 1.62, -0.35, letterC); // 字和後面的鐵架
    for (const y of [RT + 0.42, RT + 1.3, RT + 2.05]) s.G.box(Q, cx - w / 2 - 0.3, cx + w / 2 + 0.3, y, y + 0.07, -0.72, -0.65, steel, 'fbt', 0); for (let k = 0; k <= 6; k++) { const x = cx - w / 2 + w * k / 6; s.G.box(n, x - 0.04, x + 0.04, RT, RT + 2.1, -0.8, -0.72, steel, 'fblr', 0); rod(n, s.G.p(x, RT + 1.9, -0.76), s.G.p(x, RT, -2), 0.03, 0.03, steel, { seg: 3 }); }
  }

  // ================================================================ 收尾
  [P, np].forEach((B, k) => { for (let i = u0[k]; i < B.u.length; i++) B.u[i] *= 0.0008; }); // 只動自己加進去的那一段
  site.solidPoly(V);
}

// 南端大廣告：砂拉越花紋的框，中間一杯三層奶茶（椰糖、奶、茶），沒有字、沒有品牌
function billboard(g, w, h) {
  const red = '#8f1f1c', dk = '#3a1512', cream = '#fbeecb', gold = '#f3bd2b', u = w / 296;
  g.fillStyle = gold; g.fillRect(0, 0, w, h);
  const gr = g.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h * 0.45, w * 0.6); gr.addColorStop(0, '#ffe07a'); gr.addColorStop(1, 'rgba(243,189,43,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // 兩側的捲鬚（原住民木雕那種卷草，自己畫的）
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const s of [-1, 1]) {
    g.save(); g.translate(w / 2, 0); g.scale(s * u, u);
    for (const [col, lw] of [[dk, 11], [red, 6]]) {
      g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
      g.moveTo(62, 224); g.bezierCurveTo(112, 214, 122, 176, 98, 160); g.bezierCurveTo(78, 148, 66, 172, 84, 178);
      g.moveTo(108, 176); g.bezierCurveTo(124, 142, 110, 108, 86, 112); g.bezierCurveTo(66, 118, 74, 142, 90, 134);
      g.moveTo(110, 122); g.bezierCurveTo(122, 92, 106, 58, 80, 62); g.bezierCurveTo(60, 68, 68, 92, 84, 84); g.stroke();
    }
    g.restore();
  }
  // 玻璃杯：三層
  const cx = w / 2, T = 62 * u, B = 226 * u, half = (y) => (46 - 13 * (y - T) / (B - T)) * u, lay = (y0, y1, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx - half(y0), y0); g.lineTo(cx + half(y0), y0); g.lineTo(cx + half(y1), y1); g.lineTo(cx - half(y1), y1); g.fill(); };
  g.fillStyle = 'rgba(90,30,10,0.25)'; g.beginPath(); g.ellipse(cx, B + 5 * u, 54 * u, 9 * u, 0, 0, 7); g.fill();
  lay(T, B, '#fdf6e4'); lay(T + 14 * u, T + 78 * u, '#c4601f'); lay(T + 78 * u, T + 90 * u, '#dd9a5b'); lay(T + 90 * u, T + 126 * u, '#fbf1dc'); lay(T + 126 * u, B - 5 * u, '#4c2412');
  g.fillStyle = 'rgba(255,240,215,0.75)'; for (const [x, y, a] of [[-20, 24, 0.3], [8, 20, -0.25], [-4, 44, 0.6]]) { g.save(); g.translate(cx + x * u, T + y * u); g.rotate(a); g.fillRect(-9 * u, -9 * u, 19 * u, 19 * u); g.restore(); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 4 * u; g.beginPath(); g.moveTo(cx - half(T), T); g.lineTo(cx - half(B), B); g.lineTo(cx + half(B), B); g.lineTo(cx + half(T), T); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(cx - 33 * u, T + 8 * u, 6 * u, 130 * u);
  g.strokeStyle = red; g.lineWidth = 8 * u; g.beginPath(); g.moveTo(cx + 12 * u, T + 14 * u); g.lineTo(cx + 34 * u, 34 * u); g.stroke();
  // 上下兩條織紋（菱形和三角）
  const strip = (y0, H, bg, a, b) => { g.fillStyle = bg; g.fillRect(0, y0, w, H); const m = 11, s = w / m; for (let i = 0; i < m; i++) { const x = (i + 0.5) * s, y = y0 + H / 2, d = (r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.fill(); }; d(H * 0.42, a); d(H * 0.24, bg); d(H * 0.1, b); for (const t of [0, 1]) { g.fillStyle = b; g.beginPath(); g.moveTo(x + s / 2 - H * 0.2, y0 + t * H); g.lineTo(x + s / 2 + H * 0.2, y0 + t * H); g.lineTo(x + s / 2, y0 + H * (t ? 0.7 : 0.3)); g.fill(); } } };
  strip(0, 26 * u, red, gold, cream); strip(h - 40 * u, 40 * u, cream, red, dk);
  g.fillStyle = dk; g.fillRect(0, 26 * u, w, 3 * u); g.fillRect(0, h - 43 * u, w, 3 * u);
}
