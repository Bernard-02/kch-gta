// The Hills 商場＋Pullman Kuching 飯店（Jalan Bukit Mata 路口，小山頂上；整個老城區東邊的天際線靠它）：
// 商場是全白的大盒子：東北角一大片圓弧素牆（頂上一圈外挑的白簷、一排投射燈），轉過去東面是整片直條格柵；北面、西面底層一圈深色玻璃退縮＋白柱，白牆上 THE HILLS。
// 飯店裙樓跟商場一樣高（白框＋綠玻璃長窗、挑高門廊）；上面一片 85 公尺長的白板樓：每層「寬窗、寬窗、兩扇小方窗」重複 20 排，屋頂一圈往外張的白鐵架、北端一個白框、西面中央 PULLMAN 招牌。
// 參考：/home/claude/refs/landmarks/the_hills_sv1.jpg（驗收角度：玩家在路口看到的）、sv2、sv3、sv4、sat。位置和高度是用四張街景交會量出來的。
//
// 平面直接用遊戲座標 [東, 北] 寫。高度 0 = 北面大門口的地面（登記時 at: [172, -372.6]，那裡的地勢是 7.55）；四邊的地勢往東、往南降，所以牆腳做到 -3（北段）、-9（南段）。
import { C, paint, shade, panel, fan, rod, Frame } from '../lmkit.js';
const THREE = window.THREE;

// ---------------------------------------------------------------- 小工具（lagenda.js 也用）：平面用遊戲座標 [東, 北]，多邊形一律逆時針
export function planTools(P) {
  const F = new Frame(0, 0, 1, 0, 0, 1); // 世界座標本身
  const pt = (p, y) => [p[0], y, -p[1]];
  // 兩點之間的一道牆（從外面看左 → 右；沿著逆時針的外框走就是這個方向），法線朝外
  const edge = (a, b) => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), te = (b[0] - a[0]) / w, tn = (b[1] - a[1]) / w; return { w, G: new Frame(a[0], -a[1], te, -tn, tn, te), at: (s, z = 0) => [a[0] + te * s + tn * z, a[1] + tn * s - te * z] }; };
  const plain = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => { if (x1 - x0 > 1e-3 && y1 - y0 > 1e-3) panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k); };
  // 從側面看的一片（垂直於牆、在 x 的位置，z0 → z1）：dir = 1 朝右、-1 朝左
  const fin = (B, G, x, y0, y1, z0, z1, dir, col, k = 0.9) => { const q = [G.p(x, y0, z1), G.p(x, y0, z0), G.p(x, y1, z0), G.p(x, y1, z1)]; if (dir < 0) q.reverse(); fan(B, q, col, k, q.map((p) => [p[0] / 3, p[1] / 3])); };
  // 水平的一片：up = 1 朝上、-1 朝下（在牆面座標裡的長方形）
  const slab = (B, G, x0, x1, y, z0, z1, up, col, k) => { const q = [G.p(x0, y, z1), G.p(x1, y, z1), G.p(x1, y, z0), G.p(x0, y, z0)]; if (up < 0) q.reverse(); fan(B, q, col, k ?? (up < 0 ? 0.55 : 1), q.map((p) => [p[0] / 3, p[2] / 3])); };
  const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  const flat = (B, poly, y, col, k = 1, down = false) => {
    for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) { const q = t.map((i) => poly[i]); if ((area(q) > 0) === down) q.reverse(); fan(B, q.map((p) => pt(p, y)), col, k, q.map((p) => [p[0] / 3, p[1] / 3])); }
  };
  const inset = (poly, d) => poly.map((p, i) => {
    const a = poly[(i + poly.length - 1) % poly.length], b = poly[(i + 1) % poly.length], u = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [(e[1] - s[1]) / l, -(e[0] - s[0]) / l]; };
    const m = u(a, p), n = u(p, b), k = 1 + m[0] * n[0] + m[1] * n[1]; return [p[0] - (m[0] + n[0]) / k * d, p[1] - (m[1] + n[1]) / k * d];
  });
  // 女兒牆：壓頂＋朝裡的那一面（外面那一面跟牆一起畫）。skip：不畫的邊
  const parapet = (poly, deck, top, t, col, skip = []) => { const r = inset(poly, t); poly.forEach((a, i) => { if (skip.includes(i)) return; const j = (i + 1) % poly.length; fan(P, [a, poly[j], r[j], r[i]].map((p) => pt(p, top)), col); const e = edge(r[j], r[i]); plain(P, e.G, 0, e.w, deck, top, col, 0, 0.85); }); };
  // 一筆一筆畫的大寫字：正面永遠畫、厚度只在近處畫。h 字高；回傳字寬
  const word = (B, N, G, text, cx, y, h, z0, z1, col, sx = 1) => {
    const W = [...text].reduce((s, c) => s + GLYPH[c][0] + 0.1, -0.1) * h * sx, t = 0.078 * h; let x = cx - W / 2;
    for (const ch of text) {
      for (const ln of GLYPH[ch][1]) for (let i = 0; i < ln.length - 1; i++) {
        const p = [x + ln[i][0] * h * sx, y + ln[i][1] * h], q = [x + ln[i + 1][0] * h * sx, y + ln[i + 1][1] * h], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, e = ln.length > 3 ? 0.028 * h : 0;
        const R = (c, s, d, z) => G.p(c[0] - uy * t * s + ux * d, c[1] + ux * t * s + uy * d, z);
        fan(B, [R(p, -1, -e, z1), R(q, -1, e, z1), R(q, 1, e, z1), R(p, 1, -e, z1)], col);
        if (N) { fan(N, [R(p, -1, -e, z0), R(q, -1, e, z0), R(q, -1, e, z1), R(p, -1, -e, z1)], col, 0.5); fan(N, [R(q, 1, e, z0), R(p, 1, -e, z0), R(p, 1, -e, z1), R(q, 1, e, z1)], col, 0.8); }
      }
      x += (GLYPH[ch][0] + 0.1) * h * sx;
    }
    return W;
  };
  return { F, pt, edge, plain, fin, slab, flat, inset, parapet, word };
}
const arc = (cx, cy, rx, ry, a0, a1, m) => Array.from({ length: m + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / m) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const GLYPH = { // [字寬, [一筆的點…]]，格子高 1
  A: [0.7, [[[0.02, 0], [0.35, 1], [0.68, 0]], [[0.14, 0.32], [0.56, 0.32]]]], D: [0.68, [[[0.08, 0], [0.08, 1]], [[0.08, 0.93], ...arc(0.28, 0.5, 0.32, 0.43, 90, -90, 6), [0.08, 0.07]]]],
  E: [0.56, [[[0.08, 0], [0.08, 1]], [[0.08, 0.93], [0.54, 0.93]], [[0.08, 0.51], [0.48, 0.51]], [[0.08, 0.07], [0.54, 0.07]]]], G: [0.74, [[...arc(0.38, 0.5, 0.31, 0.43, 48, 330, 9), [0.66, 0.45], [0.4, 0.45]]]],
  H: [0.68, [[[0.08, 0], [0.08, 1]], [[0.6, 0], [0.6, 1]], [[0.08, 0.51], [0.6, 0.51]]]], I: [0.16, [[[0.08, 0], [0.08, 1]]]], L: [0.54, [[[0.08, 0], [0.08, 1]], [[0.08, 0.07], [0.52, 0.07]]]],
  M: [0.84, [[[0.08, 0], [0.08, 1], [0.42, 0.25], [0.76, 1], [0.76, 0]]]], N: [0.7, [[[0.08, 0], [0.08, 1], [0.62, 0], [0.62, 1]]]], P: [0.62, [[[0.08, 0], [0.08, 1]], [[0.08, 0.93], ...arc(0.32, 0.7, 0.24, 0.23, 90, -90, 5), [0.08, 0.47]]]],
  S: [0.6, [[...arc(0.3, 0.72, 0.22, 0.21, 35, 270, 6), ...arc(0.3, 0.29, 0.24, 0.22, 90, -145, 6).slice(1)]]], T: [0.62, [[[0.31, 0], [0.31, 1]], [[0.02, 0.93], [0.6, 0.93]]]], U: [0.68, [[[0.08, 1], ...arc(0.34, 0.33, 0.26, 0.26, 180, 360, 6), [0.6, 1]]]], ' ': [0.3, []],
};
export const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

export default function build(site, kit) {
  const P = site.K('lwall'), CU = site.K('curtain'), GL = site.K('glass'), Q = site.K('prop'), A = site.K('awn');
  const np = site.N('lwall'), n = site.N('prop');
  const u0 = [P, np].map((B) => B.u.length); // 蓋完把灰泥貼圖放得很大 = 素面的油漆牆（大片白牆才不會像大理石）
  const T = planTools(P), { edge, plain, fin, slab, flat, parapet, word } = T;
  const white = paint('#f2f4f6', 1.66), pale = paint('#d9dcdf', 1.4), soff = paint('#c9cbcb', 1.3), roofC = C('#a4a59f'), glassG = C('#bfd9d1'), podG = C('#86b3a8'), deep = C('#39504c'), louv = C('#565c5b'), steel = shade(C('#dfe4e6'), 1.25), slat = C('#d8d6cb'), rust = C('#8d8676');

  // ---- 高度
  const TOP = 20.6, HEM = 18.5, DECK = 19.6, LEDGE = 2.75;               // 商場和飯店裙樓：女兒牆頂、簷板底、屋頂、圓弧牆底下的腰線
  const TT = 87.3, R0 = 83.55, FH = 3.12, NR = 20;                       // 高樓：牆頂、最上面一排窗的中心、層高、幾排
  // ---- 平面
  const NW = [152.1, -378.1], SW = [151.2, -426.4], KN = [192.55, -366.82];
  const BOW = [KN, [201.9, -364.22], [204.5, -363.58], [207.0, -363.12], [209.4, -363.02], [211.5, -363.28], [213.35, -363.98], [214.85, -365.05], [215.92, -366.45], [216.55, -367.95], [216.74, -369.7]]; // 圓弧牆（由西往東）
  const ES = [212.6, -515.1], EN = BOW[BOW.length - 1];

  // 有窗格的牆：直的牆墩＋橫的窗間牆＋每扇窗自己一片玻璃。cols：[x0, x1, 玻璃分幾格]；rows：[窗台高, 窗頂高]
  const grid = (G, a, b, y0, y1, cols, rows, o = {}) => {
    const z = o.z || 0, d = o.d ?? 0.35, L = cols[0][0], R = cols[cols.length - 1][1], g = o.glass || glassG;
    let x = a; for (const c of [...cols, [b, b]]) { plain(P, G, x, c[0], y0, y1, white, z); x = c[1]; }
    for (const c of cols) { fin(P, G, c[0], y0, y1, z - d, z, 1, white, 0.82); fin(P, G, c[1], y0, y1, z - d, z, -1, white, 0.82); }
    let y = y0; for (const r of [...rows, [y1, y1]]) { plain(P, G, L, R, y, r[0], white, z - 0.02); if (r[1] < y1) slab(P, G, L, R, r[1], z - d, z - 0.02, -1, white); if (o.sill !== false && r[0] < y1) slab(P, G, L, R, r[0], z - d, z - 0.02, 1, white, 0.95); y = r[1]; }
    cols.forEach((c, i) => rows.forEach((r, j) => panel(CU, G, c[0], c[1], r[0], r[1], z - d, [0, 0.3, c[2] || 1, 1], g, (o.k || 1) * (0.72 + 0.5 * rnd(i * 3 + (o.seed || 0), j + 1)))));
  };

  // ================================================================ 高樓（Pullman）
  const tw = [[176.5, -431.5], [173, -516.4], [193, -515.6], [195.5, -430.5]], [TA, TB, TC, TD] = tw, B0 = DECK - 0.1;
  const rows = Array.from({ length: NR }, (_, j) => { const c = R0 - (NR - 1 - j) * FH; return [c - 0.95, c + 0.92]; });
  { // 西面：每 17 公尺一組「兩扇小方窗、寬窗、寬窗」
    const e = edge(TA, TB), cols = [[0.6, 4.7, 3]];
    for (let i = 0; i < 5; i++) { const x = 6.1 + 17 * i; cols.push([x, x + 1.72, 1], [x + 2.42, x + 4.12, 1], ...(i < 4 ? [[x + 5.85, x + 9.9, 3], [x + 11.2, x + 15.35, 3]] : [[x + 5.85, x + 9.9, 3]])); }
    grid(e.G, 0, e.w, B0, TT, cols, rows);
  }
  { // 東面：一段一段的寬窗，中間兩道凸出來、比較高的白牆墩（各有一排小窗）
    const e = edge(TC, TD), L = e.w, seg = (a, b, z, top, cols, seed) => { // a、b 從北端量
      grid(e.G, L - b, L - a, B0, top, cols.map(([p, q, m]) => [L - q, L - p, m]).reverse(), rows, { z, seed, k: 0.95 });
      if (z) { fin(P, e.G, L - b, B0, top, 0, z, -1, white); fin(P, e.G, L - a, B0, top, 0, z, 1, white); fin(P, e.G, L - b, TT - 1, top, -2.2, 0, -1, white); fin(P, e.G, L - a, TT - 1, top, -2.2, 0, 1, white); slab(P, e.G, L - b, L - a, top, -2.2, z, 1, white); const q = [e.G.p(L - a, TT - 1, -2.2), e.G.p(L - b, TT - 1, -2.2), e.G.p(L - b, top, -2.2), e.G.p(L - a, top, -2.2)]; fan(P, q, white, 0.8); }
    };
    const six = (a, b, m) => Array.from({ length: m }, (_, i) => { const p = (b - a) / m; return [a + p * i + 0.18, a + p * (i + 1) - 0.18, 3]; });
    seg(0, 10.6, 0, TT, [[0.5, 3.4, 2], [3.8, 7.6, 3], [8.9, 9.6, 1]], 50);
    seg(10.6, 16.9, 0.7, 91.2, [[12, 13.9, 2]], 54);
    seg(16.9, 41.3, 0, TT, six(17.4, 40.9, 6), 60);
    seg(41.3, 52.1, 0.7, 91.2, [[46.2, 48.3, 2]], 70);
    seg(52.1, L, 0, TT, six(53, 84.4, 8), 74);
  }
  { // 北端：素白的窄面，偏西一排小窗；南端：素牆（遊戲裡走不到）
    const e = edge(TD, TA), G = e.G; grid(G, 0, e.w, B0, TT, [[10.35, 11.15, 1], [11.42, 12.2, 1]], rows.map(([a, b]) => [a + 0.1, b - 0.15]), { d: 0.25, k: 0.7, seed: 90 });
    const s = edge(TB, TC); plain(P, s.G, 0, s.w, B0, TT, white);
    // 屋頂北端的白框
    for (const [a, b, y0, y1] of [[1.1, 2.7, TT, 91.4], [8.5, 10.3, TT, 91.4], [2.7, 8.5, 89.2, 91.4]]) G.box(P, a, b, y0, y1, -1.1, 0, white, b - a > 4 ? 'fbtd' : 'fblrt');
  }
  { // 屋頂：平台、機房、往外張的鐵架（遠看是一層薄薄的白網）、招牌
    flat(A, T.inset(tw, 0.2), TT - 1, roofC); parapet(tw, TT - 1, TT, 0.3, white);
    const w = edge(TA, TB), e = edge(TC, TD), N = edge(TD, TA), L = e.w;
    w.G.box(P, 12, 78, TT - 1, 90.2, -13, -5, white, 'fblrt'); w.G.box(P, 48, 60, 90.2, 91.8, -12, -6, pale, 'fblrt');
    const crown = (G, a, b) => {
      const lo = [TT + 0.5, -0.4], hi = [91.7, 1.7], at = (x, t) => G.p(x, lo[0] + (hi[0] - lo[0]) * t, lo[1] + (hi[1] - lo[1]) * t), m = Math.max(2, Math.round((b - a) / 3.4) * 2);
      for (const t of [0.0, 0.34, 0.67, 0.98]) fan(A, [at(a, t), at(b, t), at(b, t + 0.022), at(a, t + 0.022)], steel);
      for (let i = 0; i <= m; i++) { const w = i % 2 ? 0.05 : 0.11, p = Math.min(b - w, a + (b - a) * i / m); fan(A, i % 2 ? [at(p, 0), at(p + w, 0), at(p + w, 1), at(p, 1)] : [G.p(p, TT - 1, -0.45), G.p(p + w, TT - 1, -0.45), at(p + w, 1), at(p, 1)], steel, 0.9); }
    };
    crown(w.G, 0.3, 27.8); crown(w.G, 45, w.w - 0.3); crown(e.G, L - 41.2, L - 17); crown(e.G, 0.3, L - 52.2); crown(e.G, L - 10.5, L - 0.3); crown(N.G, 10.4, N.w - 0.3);
    w.G.box(GL, 28.1, 44.7, 87.9, 92.5, -1.5, -0.9, C('#3c3d3e'), 'fblrtd', 0); word(GL, null, w.G, 'PULLMAN', 36.4, 88.9, 2.6, -0.9, -0.85, C('#f4efe2'), 1.12);
    for (const x of [30, 36.4, 42.8]) w.G.box(Q, x - 0.12, x + 0.12, TT - 1, 87.9, -1.4, -1.2, steel, 'flr', 0);
  }

  // ================================================================ 商場：東北角的圓弧大白牆
  {
    const pts = [...BOW].reverse(), m = pts.length; // 從外面看左（東）→ 右（西）
    const nr = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(m - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
    const v = (i, y, z) => [pts[i][0] + nr[i][0] * z, y, -(pts[i][1] + nr[i][1] * z)];
    const skin = (y0, y1, z, col, k = 1) => { const s = P.p.length / 3; for (let i = 0; i < m; i++) for (const y of [y0, y1]) { P.p.push(...v(i, y, z)); P.n.push(nr[i][0], 0, -nr[i][1]); P.c.push(col.r * k, col.g * k, col.b * k); P.u.push(i * 0.3, y / 3); } for (let i = 0; i < m - 1; i++) { const a = s + i * 2; P.i.push(a, a + 2, a + 3, a, a + 3, a + 1); } }; // 平滑的弧面
    const lid = (y, z0, z1, up, col, k) => { for (let i = 0; i < m - 1; i++) { const q = [v(i, y, z1), v(i + 1, y, z1), v(i + 1, y, z0), v(i, y, z0)]; if (up < 0) q.reverse(); fan(P, q, col, k); } };
    skin(-3, LEDGE, 0, white); skin(LEDGE, LEDGE + 0.32, 0.4, white); lid(LEDGE + 0.32, -0.25, 0.4, 1, white, 1); lid(LEDGE, 0, 0.4, -1, white, 0.55);
    skin(LEDGE + 0.32, HEM, -0.25, white); skin(HEM, TOP, 0.4, white); lid(HEM, -0.25, 0.4, -1, white, 0.5); lid(TOP, -0.5, 0.4, 1, white, 1);
    const inn = pts.map((p, i) => [p[0] - nr[i][0] * 0.5, p[1] - nr[i][1] * 0.5]); for (let i = 0; i < m - 1; i++) { const g = edge(inn[i + 1], inn[i]); plain(P, g.G, 0, g.w, DECK, TOP, white, 0, 0.85); }
    // 兩頭的直框
    const kn = edge(BOW[1], NW), sK = Math.hypot(BOW[1][0] - KN[0], BOW[1][1] - KN[1]); kn.G.box(P, sK - 0.45, sK + 0.45, -3, TOP, -0.5, 0.42, white, 'flrt');
    const es = edge(ES, EN); es.G.box(P, es.w - 0.9, es.w, LEDGE + 0.32, HEM, -1, 0.4, white, 'flr');
    // 底下一段的百葉通風口、水管；簷板上的投射燈
    for (const [i, a, b] of [[1, 0.1, 1.5], [3, 0.1, 1.9], [5, 0.2, 2.0]]) { const g = edge(pts[i], pts[i + 1]), b2 = Math.min(b, g.w - 0.1); panel(Q, g.G, a, b2, 0.95, 2.15, 0.05, null, louv); for (let y = 1.1; y < 2.1; y += 0.17) g.G.box(n, a, b2, y, y + 0.05, 0.03, 0.09, pale, 'fd', 0); g.G.box(np, a - 0.08, b2 + 0.08, 0.83, 0.95, 0, 0.12, white, 'ftd'); }
    for (let i = 0; i < m - 1; i += 1) { const g = edge(pts[i], pts[i + 1]), c = g.w > 6 ? [1.5, 4.8, 8.1] : i % 2 ? [g.w / 2] : []; for (const s of c) { rod(n, g.G.p(s, HEM + 0.4, 0.4), g.G.p(s, HEM + 0.85, 1.4), 0.025, 0.025, steel, { seg: 4 }); g.G.box(n, s - 0.22, s + 0.22, HEM + 0.8, HEM + 0.92, 1.3, 1.55, C('#8b9194'), 'fblrtd', 0); } }
  }

  // ================================================================ 商場北面（西半）、西面：上半素白、一道腰帶、底層深色玻璃退縮＋白柱
  const CP = 8.1, GB = 8.5, DP = 1.5, gate = { a: 0, b: 0 };
  const mall = (e, a, b, cols, o = {}) => {
    const G = e.G; plain(P, G, a, b, GB, TOP, white);
    G.box(P, a, b, 13.75, 14.5, 0, 0.16, white, 'ftd'); for (const y of [13.62, 14.5]) plain(Q, G, a, b, y, y + 0.13, C('#8b9094'), 0.04);
    slab(P, G, a, b, GB, -DP, 0, -1, soff, 0.5);
    cols.forEach((c, i) => {
      const w = 0.42, x0 = Math.max(a, c - w), x1 = Math.min(b, c + w); plain(P, G, x0, x1, o.y0 ?? -3, GB, white); fin(P, G, x0, o.y0 ?? -3, GB, -DP, 0, -1, white); fin(P, G, x1, o.y0 ?? -3, GB, -DP, 0, 1, white);
      if (i === cols.length - 1) return; const p = x1, q = cols[i + 1] - w, door = o.door === i;
      panel(CU, G, p - w, q + w, 6.75, GB, -DP, [0, 0.3, 6, 1], deep, 0.8); G.box(P, p - w, q + w, 6.3, 6.75, -DP, -0.9, white, 'ftd');
      if (!door) { panel(CU, G, p - w, q + w, 0.9, 6.3, -DP, [0, 0.3, 5, 2], deep, 0.95 + 0.3 * rnd(i, 3)); G.box(P, p, q, o.y0 ?? -3, 0.9, -DP, -0.06, white, 'ft'); return; }
      // 大門：整面玻璃、四扇自動門，地板做在 0.14 走得進去
      panel(CU, G, p - w, q + w, 3.0, 6.3, -DP, [0, 0.3, 6, 1], deep, 1.15); G.box(Q, p - w, q + w, 2.86, 3.0, -DP, -DP + 0.14, steel, 'ftd', 0);
      const mw = (q - p) / 6; for (let j = 0; j < 6; j++) { panel(GL, G, p + mw * j, p + mw * (j + 1), 0.14, 2.86, -DP, null, j > 0 && j < 5 ? C('#4d6a64') : deep, 1); G.box(n, p + mw * j - 0.04, p + mw * j + 0.04, 0.14, 2.86, -DP, -DP + 0.08, steel, 'flr', 0); if (j > 0 && j < 5) G.box(n, p + mw * (j + (j % 2 ? 0.86 : 0.1)), p + mw * (j + (j % 2 ? 0.9 : 0.14)), 0.9, 1.7, -DP + 0.02, -DP + 0.1, steel, 'flr', 0); }
      G.box(P, p, q, -3, 0.14, -DP, 0, paint('#a9a59d', 1.1), 'ft'); gate.a = p; gate.b = q; gate.e = e;
    });
  };
  const north = edge(BOW[1], NW), west = edge(NW, SW), sK = Math.hypot(BOW[1][0] - KN[0], BOW[1][1] - KN[1]) + 0.45;
  { const c0 = sK + 0.42, k = (north.w - 0.42 - c0) / 5; mall(north, sK, north.w, Array.from({ length: 6 }, (_, i) => c0 + k * i), { door: 2 }); }
  mall(west, 0, west.w, Array.from({ length: 7 }, (_, i) => 0.42 + (west.w - 0.84) / 6 * i), { y0: -4 });
  word(GL, n, north.G, 'THE HILLS', (gate.a + gate.b) / 2, 10.1, 2.0, 0, 0.14, C('#39454c'), 1.2);

  // ================================================================ 東面：直條格柵、白牆、玻璃盒
  {
    const e = edge(ES, EN), G = e.G, L = e.w, S = (s) => L - s; // s 從北端量
    G.box(P, 0, L, HEM, TOP, 0, 0.4, white, 'fd');
    // 格柵：後面退 1 公尺的灰牆、三道生鏽的橫樑
    const f0 = 0.9, f1 = 27.4, y0 = LEDGE + 0.32; plain(P, G, S(f1), S(f0), y0, HEM, paint('#8f8f89', 1.0), -1); fin(P, G, S(f1), y0, HEM, -1, 0, 1, white); slab(P, G, S(f1), S(f0), y0, -1, 0.4, 1, pale); slab(P, G, S(f1), S(f0), HEM, -1, 0, -1, soff);
    const m = 50, p = (f1 - f0) / m; for (let i = 0; i < m; i++) { const x = S(f1) + p * (i + 0.5); G.box(Q, x - 0.1, x + 0.1, y0, HEM, -0.36, -0.02, slat, 'flr', 0, 0.9 + 0.16 * rnd(i, 5)); }
    for (const y of [7.7, 12.9]) G.box(Q, S(f1), S(f0), y, y + 0.35, -0.95, -0.4, rust, 'fd', 0);
    for (let i = 1; i < 5; i++) G.box(n, S(f1) + 5.3 * i - 0.1, S(f1) + 5.3 * i + 0.1, y0, HEM, -0.95, -0.42, rust, 'flr', 0);
    // 格柵底下：腰線、矮牆、一排百葉窗
    G.box(P, S(f1), L, LEDGE, y0, 0, 0.4, white, 'fd'); plain(P, G, S(f1), L, -5, LEDGE, white);
    for (const [a, b] of [[1.2, 4], [4.8, 7.4], [8.4, 14.6], [15.6, 18.4], [19.6, 26]]) { panel(Q, G, S(b), S(a), 0.85, 1.95, 0.05, null, louv); for (let y = 1.0; y < 1.9; y += 0.17) G.box(n, S(b), S(a), y, y + 0.05, 0.03, 0.09, pale, 'fd', 0); G.box(np, S(b) - 0.1, S(a) + 0.1, 0.73, 0.85, 0, 0.12, white, 'ftdlr'); }
    // 往南：素白牆、一排小縫窗、兩塊大玻璃（遊戲裡只看得到遠景）
    const w = (a, b, y1, y2) => plain(P, G, S(b), S(a), y1, y2, white), g = (a, b, y1, y2, k) => { panel(CU, G, S(b), S(a), y1, y2, -0.3, [0, 0.3, Math.round((b - a) / 1.7), 1], glassG, k); slab(P, G, S(b), S(a), y2, -0.3, 0, -1, white); };
    w(f1, L, 10.2, HEM); w(f1, 43, 2.3, 10.2); g(43, 63.5, 5.7, 10.2, 1.05); g(43, 63.5, 3.2, 5.4, 0.85); w(43, 63.5, 5.4, 5.7); w(43, 63.5, 2.3, 3.2); w(63.5, 66, 2.3, 10.2); g(66, 80, 6.5, 8.7, 0.95); w(66, 80, 8.7, 10.2); w(66, 80, 2.3, 6.5); w(80, L, 2.3, 10.2);
    G.box(P, 0, S(f1), 1.8, 2.3, 0, 0.35, white, 'ftdr'); panel(CU, G, 0, S(f1), -9, 1.8, -0.4, [0, 0.3, 70, 4], deep, 0.7);
    for (let i = 0; i <= 14; i++) { const x = Math.min(S(f1) - 0.4, 0.4 + i * (S(f1) - 0.8) / 14); G.box(P, x - 0.4, x + 0.4, -9, 1.8, -0.4, 0, white, 'flr'); }
    for (let i = 0; i < 15; i++) { const s = 31.4 + 7.4 * i; if (s < 140) panel(Q, G, S(s + 1.6), S(s), 17.5, 18.05, 0.06, null, louv); }
    for (let i = 0; i < 7; i++) { const s = 88 + 8 * i; panel(CU, G, S(s + 3), S(s), 6.4, 8.4, 0.06, [0, 0.3, 2, 1], glassG, 0.8); panel(CU, G, S(s + 3), S(s), 11.6, 13.6, 0.06, [0, 0.3, 2, 1], glassG, 0.8); }
  }

  // ================================================================ 飯店裙樓（西、南）：三排，白框＋綠玻璃長窗；挑高門廊。真的地面在 +4 左右（遊戲的地勢沒那麼高），底下墊一塊白色台基
  {
    const PF = 3.2, FB = 8.85, k0 = [159.7, -426.6], k1 = [160.1, -492.2], ring = [SW, k0, k1, [150.6, -493.4], [149.4, -525.1], [177.7, -537.6], ES];
    const cap = edge(SW, k0); plain(P, cap.G, 0, cap.w, -9, TOP, white);
    { const e = edge(k0, k1), G = e.G, nb = 8, bw = e.w / nb, cols = Array.from({ length: nb }, (_, i) => [bw * i + 0.32, bw * (i + 1) - 0.32, 5]);
      grid(G, 0, e.w, FB, TOP, cols, [[10.85, 13.5], [14.9, 17.5]], { glass: podG, d: 0.45, seed: 20 }); G.box(P, 0, e.w, 14.0, 14.3, 0, 0.14, white, 'ftd');
      slab(P, G, 0, e.w, FB, -2.6, 0, -1, soff, 0.5); panel(CU, G, 0, e.w, PF, FB, -2.6, [0, 0.3, 40, 2], deep, 1.1); slab(P, G, 0, e.w, PF, -2.6, 0, 1, pale); plain(P, G, 0, e.w, -9, PF, white, 0, 0.92);
      for (let i = 0; i <= nb; i++) { const x = Math.min(e.w - 0.4, Math.max(0.4, bw * i)); G.box(P, x - 0.4, x + 0.4, PF, FB, -0.8, 0, white, 'flr'); } }
    for (let i = 2; i < ring.length - 1; i++) { const e = edge(ring[i], ring[i + 1]), nb = Math.max(1, Math.round(e.w / 8)), bw = e.w / nb; if (i === 3) grid(e.G, 0, e.w, -9, TOP, Array.from({ length: nb }, (_, j) => [bw * j + 0.4, bw * (j + 1) - 0.4, 5]), [[10.85, 13.5], [14.9, 17.5]], { glass: podG, seed: 33 }); else plain(P, e.G, 0, e.w, -9, TOP, white); }
    // 門廊：白色平頂、四根方柱，前緣黑底 PULLMAN
    const a = [146.3, -426.9], b = [147.7, -453.8], c = [159.8, -455.2], e = edge(a, b), s = edge(b, c), t = edge([151.2, -426.4], a), H = 10.6, BB = 8.6, w = edge(b, a);
    for (const [q, x0] of [[e, 0], [s, 0], [t, 0]]) { plain(P, q.G, x0, q.w, BB, H, white); plain(P, q.G, 0, q.w, -9, PF, white, 0, 0.92); }
    const pad = [a, b, c, k0, SW]; flat(P, pad, H, pale); flat(P, pad, BB, soff, 0.55, true); flat(P, pad, PF, pale, 0.9);
    for (const x of [2.0, 9.9, 18.2, e.w - 0.7]) e.G.box(P, x - 0.6, x + 0.6, PF, BB, -1.25, -0.02, white, 'fblr');
    e.G.box(GL, 12, 16.8, 8.95, 10.85, -0.1, 0.16, C('#26282a'), 'flrtd', 0); word(GL, null, e.G, 'PULLMAN', 14.4, 9.55, 0.72, 0.16, 0.19, C('#f0ede4'), 1.1);

    // 整塊屋頂、女兒牆、商場的淺灰綠金屬屋頂和機房
    const all = [NW, SW, k0, k1, ...ring.slice(3), EN, BOW[8], BOW[6], BOW[4], BOW[2], BOW[1]]; flat(A, T.inset(all, 0.25), DECK, roofC);
    parapet([NW, SW, k0, k1, ...ring.slice(3), EN, KN], DECK, TOP, 0.4, white, [8]); // 第 8 邊是圓弧那一段，上面自己畫過了
    const mr = edge([159, -424], [205.5, -424]); mr.G.box(P, 0, 44, DECK, 21.7, -42, 0, paint('#b9bba9', 1.05), 'fblrt');
    for (const [x, z, h] of [[46.8, -46, 21.4], [50.4, -46, 21.0], [46.8, -51, 21.2]]) mr.G.box(P, x, x + 2.8, DECK, h, z, z + 3.6, pale, 'fblrt');
  }
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });

  // ================================================================ 碰撞：整圈外牆（大門那一格走得進去 1.5 公尺）；世界座標直接給
  const W = T.F, sg = (p, q) => site.seg(p[0], -p[1], q[0], -q[1], undefined, undefined, W), g = gate, gp = (s, z) => g.e.at(s, z);
  const loop = [gp(g.b, 0), NW, SW, [146.3, -426.9], [147.7, -453.8], [159.8, -455.2], [160.1, -492.2], [150.6, -493.4], [149.4, -525.1], [177.7, -537.6], ES, EN, ...[...BOW].reverse().slice(1), gp(g.a, 0), gp(g.a, -DP), gp(g.b, -DP)];
  loop.forEach((p, i) => sg(p, loop[(i + 1) % loop.length]));
  site.floor(g.a, g.b, -DP, 0, g.e.G);
}
