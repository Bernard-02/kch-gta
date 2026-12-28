// 古晉舊法庭（Old Court House，1874）：一排排單層的白色長屋圍著院子，四周是粗圓柱的迴廊，上面壓著深色的大木瓦屋頂；
// 正面兩翼之間是廣場，廣場底是白色的鐘樓（兩兩成對的柱子撐著二樓、彎曲的山牆、圓鐘、木百葉的小閣）。
// 參考：/home/claude/refs/landmarks/courthouse_*.jpg
//
// 做法：平面拆成幾塊長方形（PLAN 是屋簷外緣、CORES 是迴廊裡面的牆），彼此可以重疊；segs() 只留下聯集外圍的邊，
// 所以簷口、柱列、牆在轉角和 T 字接頭會自己接好。屋頂每條都一樣寬、一樣斜，直接插進彼此的屋脊就是正確的斜溝。
import { C, LIME, WHITE, Frame, PARTS, partUV, shade, wall, row, shutters, glazing, panel, band, disc, hood, fan, cyl, hipRoof, gableRoof, rectWalls } from '../lmkit.js';

export default function build(site, kit) {
  const F = site.F;
  const P = site.K('lwall'), Q = site.K('prop'), L = site.K('parts'), A = site.K('awn'), R = site.K('tile'), S = site.K('lsign');
  const n = site.N('prop'), nw = site.N('lwall'), nl = site.N('parts');
  const white = LIME, plinth = C('#c9c5ba'), roofC = shade(C('#5c5149'), 1.15), timber = C('#4a372b'), edge = C('#241c17'), dark = C('#1d1a18');
  const louvre = shade(C('#e4e3da'), 0.95), grass = C('#3f5a28'), bronze = C('#3a3530');

  const FL = 0.14, EY = 3.8, OV = 0.7, CORE = 3.3, HALF = 6.5, SL = 0.64;  // 地板、簷口高、柱列離簷口、牆離簷口、屋頂半寬、斜率
  const RY = EY + HALF * SL, CX = 8.5;                                     // 屋脊高、正面的中軸
  // [x0, x1, z0, z1]，屋簷外緣
  const PLAN = [
    [-19, -6, -11.8, 66.4],      // 左翼
    [23, 36, -7.2, 67.0],        // 右翼
    [-12.5, 29.5, 19, 45],       // 正面那一排（兩條並排的屋頂，中間是鐘樓底下的通道）
    [-41.4, 30, -18.3, -5.3],    // 院子南邊那一長排
    [10.3, 23.3, -58, -11.8],    // 往後的連接翼
    [-18.3, 24.2, -64.5, -51.5], // 最後一排
  ];
  const CORES = [
    [-15.7, -9.3, -12, 63.1], [26.3, 32.7, -3.9, 63.7], [-12, 6.2, 22.3, 41.7], [10.8, 29, 22.3, 41.7],
    [-38.1, 26.7, -15, -8.6], [13.6, 20, -58, -12], [-15, 20.9, -61.2, -54.8],
  ];

  // ---------------------------------------------------------------- 平面的小工具
  const inset = (d) => PLAN.map(([a, b, c, e]) => [a + d, b - d, c + d, e - d]);
  const frame = (x, z, tx, tz, nx, nz) => { const p = F.p(x, 0, z); return new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz); };
  // 一堆長方形聯集的外圍：每一段 { G 牆面座標, w 長度, side, c0, c1 兩端是不是外轉角, at(s) 沿線的局部座標 }
  function segs(rects) {
    const out = [];
    rects.forEach((r, i) => {
      const [x0, x1, z0, z1] = r;
      for (const [side, x, z, tx, tz, nx, nz, len] of [['front', x0, z1, 1, 0, 0, 1, x1 - x0], ['right', x1, z1, 0, -1, 1, 0, z1 - z0], ['back', x1, z0, -1, 0, 0, -1, x1 - x0], ['left', x0, z0, 0, 1, -1, 0, z1 - z0]]) {
        let keep = [[0, len]];
        rects.forEach((o, j) => {
          if (j === i) return;
          const [f, lo, hi, s0, s1] = tx ? [z, o[2], o[3], (o[0] - x) * tx, (o[1] - x) * tx] : [x, o[0], o[1], (o[2] - z) * tz, (o[3] - z) * tz];
          if (f <= lo + 1e-3 || f >= hi - 1e-3) return;
          const a = Math.min(s0, s1), b = Math.max(s0, s1);
          keep = keep.flatMap(([p, q]) => [[p, Math.min(q, a)], [Math.max(p, b), q]]).filter(([p, q]) => q - p > 0.05);
        });
        for (const [p, q] of keep) out.push({ side, w: q - p, G: frame(x + tx * p, z + tz * p, tx, tz, nx, nz), c0: p < 1e-3, c1: q > len - 1e-3, at: (s) => [x + tx * (p + s), z + tz * (p + s)] });
      }
    });
    return out;
  }
  // 聯集切成不重疊的長方形（地板、天花板用），hole 裡面的不要
  function cells(rects, holes = []) {
    const all = [...rects, ...holes], uniq = (v) => [...new Set(v)].sort((a, b) => a - b), xs = uniq(all.flatMap((r) => [r[0], r[1]])), zs = uniq(all.flatMap((r) => [r[2], r[3]])), out = [];
    const inn = (l, x, z) => l.some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3]);
    for (let j = 0; j < zs.length - 1; j++) {
      let cur = null; const z = (zs[j] + zs[j + 1]) / 2;
      for (let i = 0; i < xs.length - 1; i++) {
        const x = (xs[i] + xs[i + 1]) / 2;
        if (inn(rects, x, z) && !inn(holes, x, z)) { if (cur) cur[1] = xs[i + 1]; else out.push(cur = [xs[i], xs[i + 1], zs[j], zs[j + 1]]); } else cur = null;
      }
    }
    return out;
  }
  const up = (B, x0, x1, z0, z1, y, col, m = 0) => fan(B, [F.p(x0, y, z1), F.p(x1, y, z1), F.p(x1, y, z0), F.p(x0, y, z0)], col, 1, m ? [[x0 / m, -z1 / m], [x1 / m, -z1 / m], [x1 / m, -z0 / m], [x0 / m, -z0 / m]] : null);
  const down = (B, x0, x1, z0, z1, y, col) => fan(B, [F.p(x0, y, z0), F.p(x1, y, z0), F.p(x1, y, z1), F.p(x0, y, z1)], col);
  const kOf = (side) => (side === 'front' ? 1 : side === 'back' ? 0.88 : 0.95);

  // ---------------------------------------------------------------- 屋頂
  // 長條屋頂：中段兩坡；e0 / e1（沿屋脊的小端、大端）true = 下半截四坡、上半截露出白色小山牆，false = 直直插進別條屋頂
  function roof(x0, x1, z0, z1, alongX, e0, e1, lift = 0) {
    const a0 = alongX ? x0 : z0, a1 = alongX ? x1 : z1, c = alongX ? (z0 + z1) / 2 : (x0 + x1) / 2, Y = EY + lift, I = CORE - 0.45, uv = 1 / 2.4;
    const W3 = (a, o, y) => (alongX ? F.p(a, y, c + o) : F.p(c + o, y, a));
    const face = (B, pts, col, k, uvs, outA) => { // outA：0 = 朝上就好；±1 = 要朝屋脊方向的這一頭
      const [p, q, r] = pts, u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
      const N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const d = W3(1, 0, 0), o = W3(0, 0, 0), t = outA ? (N[0] * (d[0] - o[0]) + N[2] * (d[2] - o[2])) * outA : N[1];
      if (t < 0) { pts = [...pts].reverse(); uvs = uvs && [...uvs].reverse(); }
      fan(B, pts, col, k, uvs);
    };
    const len = Math.hypot(1, SL), US = 2.2, VS = 1.6; // 木瓦比陶瓦小片
    const slope = (s, list, k) => face(R, list.map(([a, i]) => W3(a, s * (HALF - i), Y + i * SL)), roofC, k, list.map(([a, i]) => [a * uv * US, i * len * uv * VS]), 0);
    for (const s of [1, -1]) {
      const k = alongX ? (s > 0 ? 1 : 0.86) : 0.93, b0 = e0 ? a0 + I : a0, b1 = e1 ? a1 - I : a1;
      slope(s, [[a0, 0], [a1, 0], [b1, I], [b0, I]], k);
      slope(s, [[b0, I], [b1, I], [b1, HALF], [b0, HALF]], k);
    }
    // 屋脊蓋
    const r0 = e0 ? a0 + I - 0.05 : a0, r1 = e1 ? a1 - I + 0.05 : a1, ry = Y + HALF * SL;
    if (alongX) F.box(Q, r0, r1, ry - 0.12, ry + 0.07, c - 0.13, c + 0.13, C('#4a3f37'), 'fblrt', 0); else F.box(Q, c - 0.13, c + 0.13, ry - 0.12, ry + 0.07, r0, r1, C('#4a3f37'), 'fblrt', 0);
    for (const [on, a, d] of [[e0, a0, 1], [e1, a1, -1]]) {
      if (!on) continue;
      const g = a + d * CORE, hw = HALF - CORE, gy = Y + CORE * SL, b = a + d * I;
      face(R, [W3(a, -HALF, Y), W3(a, HALF, Y), W3(g, hw, gy), W3(g, -hw, gy)], roofC, alongX ? 0.93 : d < 0 ? 1 : 0.86, [[-HALF * uv * US, 0], [HALF * uv * US, 0], [hw * uv * US, CORE * len * uv * VS], [-hw * uv * US, CORE * len * uv * VS]], 0);
      face(P, [W3(g, -hw, gy), W3(g, hw, gy), W3(g, 0, ry)], white, alongX ? 0.95 : 1, [[0, 0], [2.1, 0], [1.05, 0.7]], -d);
      // 博風板（山牆上緣那道深色斜板）
      for (const s of [1, -1]) face(A, [W3(b - d * 0.03, s * (HALF - I), Y + I * SL - 0.02), W3(b - d * 0.03, 0, ry + 0.02), W3(b - d * 0.03, 0, ry - 0.24), W3(b - d * 0.03, s * (HALF - I - 0.12), Y + I * SL - 0.2)], edge, 1, null, -d);
      // 山牆上的小窗 + 彎窗楣
      const G = alongX ? (d < 0 ? frame(g, c, 0, -1, 1, 0) : frame(g, c, 0, 1, -1, 0)) : (d < 0 ? frame(c, g, 1, 0, 0, 1) : frame(c, g, -1, 0, 0, -1));
      G.box(P, -0.36, 0.36, gy + 0.28, gy + 1.12, 0, 0.05, white, 'flrtd', 0); glazing(L, G, -0.27, 0.27, gy + 0.36, gy + 1.04, 0.065);
      hood(nw, G, 0, gy + 1.05, 0.42, 0.08, 0.07, white, { seg: 6 });
    }
  }
  roof(-19, -6, -11.8, 66.4, false, false, true);
  roof(23, 36, -7.2, 67, false, true, true);
  roof(-12.5, 29.5, 32, 45, true, false, false, 0.006);
  roof(-12.5, 29.5, 19, 32, true, false, false, 0.006);
  roof(-41.4, 30, -18.3, -5.3, true, true, true, 0.012);
  roof(10.3, 23.3, -58, -11.8, false, false, false);
  roof(-18.3, 24.2, -64.5, -51.5, true, true, true, 0.012);

  // 簷口、簷下天花板、柱頂的橫樑
  for (const s of segs(PLAN)) s.G.box(Q, 0, s.w, EY - 0.17, EY + 0.012, -0.1, 0, edge, 'fbd', 0, kOf(s.side));
  for (const c of cells(PLAN)) down(Q, ...c, EY - 0.03, timber);

  // ---------------------------------------------------------------- 迴廊：地板、柱子
  for (const c of cells(inset(0.25), CORES)) up(site.K('floor'), ...c, FL, C('#b9b2a4'), 2.4);
  for (const s of segs(inset(0.25))) s.G.box(P, 0, s.w, 0, FL, -0.1, 0, plinth, 'f', 3, kOf(s.side));
  for (const r of inset(0.25)) site.floor(...r);

  // 圓柱：方礎、圓盤、微微收分的柱身、外張的柱頭、方頂板
  const col = (x, z, y1, r = 0.27) => {
    const e = r * 1.45;
    F.box(P, x - e, x + e, FL, FL + 0.16, z - e, z + e, white, 'fblrt', 0, 0.93);
    cyl(P, F, x, z, r, r * 0.84, FL + 0.16, y1 - 0.12, white, { seg: 10, k0: 0.92 });
    F.box(P, x - e, x + e, y1 - 0.12, y1, z - e, z + e, white, 'fblrd', 0, 0.97);
    if (z > -16) cyl(nw, F, x, z, r * 1.3, r * 1.12, FL + 0.16, FL + 0.3, white, { seg: 8, m: 0, k0: 0.88 }); // 後面幾排省掉柱腳的圓盤
    cyl(nw, F, x, z, r * 0.88, r * 1.36, y1 - 0.34, y1 - 0.12, white, { seg: 8, m: 0, k0: 0.85, k1: 0.95 });
    site.post(x, z, 0.3);
  };
  const seen = new Set();
  for (const s of segs(inset(OV))) {
    s.G.box(Q, 0, s.w, EY - 0.3, EY - 0.03, -0.13, 0.13, timber, 'fbd', 0, 1.15);
    const k = Math.max(1, Math.round(s.w / (s.at(s.w / 2)[1] > 18 ? 3.4 : 3.7)));
    for (let i = 0; i <= k; i++) {
      const [x, z] = s.at(s.w * i / k), key = `${x.toFixed(1)},${z.toFixed(1)}`;
      if (seen.has(key) || (Math.abs(x - CX) < 4.4 && z > 43)) continue; // 鐘樓的門廊有自己的柱子
      seen.add(key); col(x, z, EY - 0.3);
    }
  }

  // ---------------------------------------------------------------- 迴廊裡面的牆
  const quoins = (G, w, y0, y1, c0, c1, k, pw = 0.42, h = 0.34, gap = 0.06, pr = 0.03, fc = '') => { // 牆角一塊一塊的隅石
    for (let y = y0, i = 0; y + h <= y1 + 1e-3; y += h + gap, i++) {
      const q = i % 2 ? pw : pw * 0.72;
      if (c0) G.box(nw, -pr, q, y, y + h, 0, pr, white, 'frt' + fc, 0, k); if (c1) G.box(nw, w - q, w + pr, y, y + h, 0, pr, white, 'flt' + fc, 0, k);
    }
  };
  let bay = 0;   // 迴廊裡面照不到太陽，牆壓暗一點，前面一根根白柱子才看得出來（使用者 2026-12-28 的街景）
  for (const { G, w, side, c0, c1, at } of segs(CORES)) {
    const k = kOf(side) * 0.66, hs = w > 2.4 ? row(0, w, { bay: 3.4, margin: w > 6 ? 0.5 : 0, w: 1.3, y0: FL, y1: 2.8 }) : [];
    hs.forEach((h, i) => { h.t = (i + bay) % 4; if (h.t % 2) { h.y0 = 0.95; h.x0 += 0.1; h.x1 -= 0.1; } });
    bay += 2;
    wall(P, G, 0, w, FL, EY - 0.03, hs, white, { k, depth: 0.16 });
    G.box(P, 0, w, FL, FL + 0.22, 0, 0.03, plinth, 'ft', 0, k * 0.95);
    for (const h of hs) {
      const z = -0.15, m = (h.x0 + h.x1) / 2;
      if (h.t === 2) shutters(L, G, h.x0, h.x1, h.y0, h.y1, z, louvre, 2, k);
      else if (h.t === 0) {
        panel(Q, G, h.x0, h.x1, h.y0, 0.86, z, null, C('#dedbd0'), k);
        for (const [a, b] of [[h.x0, m], [m, h.x1]]) { glazing(L, G, a, b, 0.86, h.y1, z, WHITE, k); G.box(n, a + 0.11, b - 0.11, 0.3, 0.72, z, z + 0.02, C('#b9b6ab'), 'f', 0, k); }
      } else for (const [a, b] of [[h.x0, m], [m, h.x1]]) glazing(L, G, a, b, h.y0, h.y1, z, WHITE, k);
      G.box(nw, h.x0 - 0.12, h.x0, h.y0, h.y1, 0, 0.045, white, 'flr', 0, k); G.box(nw, h.x1, h.x1 + 0.12, h.y0, h.y1, 0, 0.045, white, 'flr', 0, k);
      G.box(nw, h.x0 - 0.18, h.x1 + 0.18, h.y1, h.y1 + 0.14, 0, 0.08, white, 'flrtd', 0, k);
      if (h.t % 2) G.box(nw, h.x0 - 0.16, h.x1 + 0.16, h.y0 - 0.09, h.y0, 0, 0.1, white, 'flrtd', 0, k);
    }
    quoins(G, w, 0.42, EY - 0.1, c0, c1, k);
    const a = at(0), b = at(w); site.seg(a[0], a[1], b[0], b[1]);
  }

  // ---------------------------------------------------------------- 鐘樓
  const PW = 7.6, px0 = CX - PW / 2, px1 = CX + PW / 2, pz1 = 46.7, pz0 = 40.2, B0 = 4.3, STR = 9.35, SH = 10.0;
  up(site.K('floor'), px0 - 0.2, px1 + 0.2, 44.75, 47.0, FL, C('#b9b2a4'), 2.4); site.floor(px0 - 0.2, px1 + 0.2, 44.5, 47.0);
  for (const { G, w, side } of rectWalls(F, px0 - 0.2, px1 + 0.2, 44.75, 47.0)) if (side !== 'back') G.box(P, 0, w, 0, FL, -0.1, 0, plinth, 'f', 3, kOf(side));
  for (const o of [3.4, 2.3]) for (const s of [1, -1]) col(CX + s * o, pz1 - 0.42, B0, 0.31);
  for (const s of [1, -1]) col(CX + s * 3.4, 44.3, EY - 0.3, 0.29);
  down(Q, px0 + 0.02, px1 - 0.02, 43.6, pz1 - 0.02, B0 + 0.03, timber);
  // 山牆的上緣：u = 離中軸多遠 → 高度（中間圓拱、兩旁波浪、最外面平的）
  const prof = [[0, 11.42]];
  for (let i = 1; i <= 7; i++) { const a = Math.PI / 2 - i / 7 * (Math.PI / 2 - 0.42); prof.push([Math.cos(a) * 1.12, 10.3 + Math.sin(a) * 1.12]); }
  prof.push([1.2, 10.72], [1.42, 10.82], [1.68, 10.8], [1.92, 10.66], [2.1, 10.42], [2.32, 10.3], [2.5, 10.28], [2.501, SH], [PW / 2, SH]);
  for (const { G, w, side } of rectWalls(F, px0, px1, pz0, pz1)) {
    const k = kOf(side), m = w / 2;
    if (side === 'front') {
      const win = { x0: m - 0.78, x1: m + 0.78, y0: 5.0, y1: 7.4 };
      wall(P, G, 0, w, B0, STR, [win], white, { depth: 0.22 });
      // 二樓：兩扇菱形格子窗、小陽台、三角楣
      const lat = kit.art(64, 200, (g, W, H) => {
        g.fillStyle = '#15191b'; g.fillRect(0, 0, W, H); g.strokeStyle = '#f2f0e8'; g.lineWidth = 5; const d = 26;
        for (let i = -12; i < 14; i++) { g.beginPath(); g.moveTo(i * d, 0); g.lineTo(i * d + H * 0.72, H); g.moveTo(i * d, H); g.lineTo(i * d + H * 0.72, 0); g.stroke(); }
        g.lineWidth = 12; g.strokeRect(0, 0, W, H);
      });
      for (const s of [-1, 1]) panel(S, G, m + (s < 0 ? -0.7 : 0.08), m + (s < 0 ? -0.08 : 0.7), 5.0, 7.32, -0.2, lat);
      panel(Q, G, win.x0, win.x1, win.y0, win.y1, -0.215, null, C('#dedbd0'));
      for (const s of [-1, 1]) for (let y = 4.9, i = 0; y < 7.5; y += 0.3, i++) G.box(nw, m + s * 1.02 - (i % 2 ? 0.16 : 0.1), m + s * 1.02 + (i % 2 ? 0.16 : 0.1), y, y + 0.24, 0, 0.04, white, 'flrt', 0);
      G.box(P, m - 1.45, m + 1.45, 7.66, 7.82, 0, 0.2, white, 'flrtd', 0);
      const T = (x, y, z) => G.p(m + x, y, z);
      fan(P, [T(-1.15, 7.82, 0.03), T(1.15, 7.82, 0.03), T(0, 8.86, 0.03)], white, 0.86);
      for (const s of [-1, 1]) { // 三角楣的兩道斜邊
        const q = [[s * 1.5, 7.82], [0, 9.12], [0, 8.88], [s * 1.22, 7.82]], f = q.map(([x, y]) => T(x, y, 0.16));
        fan(P, s < 0 ? [f[0], f[3], f[2], f[1]] : [f[0], f[1], f[2], f[3]], white);
        const t = [T(s * 1.5, 7.82, 0.16), T(0, 9.12, 0.16), T(0, 9.12, 0), T(s * 1.5, 7.82, 0)], u = [T(0, 8.88, 0.16), T(s * 1.22, 7.82, 0.16), T(s * 1.22, 7.82, 0), T(0, 8.88, 0)];
        fan(P, s < 0 ? t : [...t].reverse(), white, 0.95); fan(P, s < 0 ? u : [...u].reverse(), white, 0.6);
      }
      glazing(L, G, m - 0.27, m + 0.27, 7.86, 8.36, 0.045);
      G.box(P, m - 1.15, m + 1.15, 4.78, 4.92, 0, 0.5, white, 'flrtd', 0);
      for (const s of [-0.8, 0.8]) G.box(nw, m + s - 0.07, m + s + 0.07, 4.5, 4.78, 0, 0.34, white, 'flrd', 0);
      const rail = shade(white, 0.92);
      for (const y of [4.98, 5.78]) { G.box(P, m - 1.12, m + 1.12, y, y + 0.06, 0.42, 0.48, rail, 'fbtd', 0); for (const s of [-1, 1]) G.box(P, m + s * 1.09 - 0.03, m + s * 1.09 + 0.03, y, y + 0.06, 0, 0.48, rail, 'flrtd', 0); }
      for (let i = 0; i <= 14; i++) { const x = m - 1.09 + 2.18 * i / 14; G.box(nw, x - 0.02, x + 0.02, 4.92, 5.8, 0.43, 0.47, rail, 'fblr', 0); }
      for (const s of [-1, 1]) for (const z of [0.12, 0.27]) G.box(nw, m + s * 1.09 - 0.02, m + s * 1.09 + 0.02, 4.92, 5.8, z - 0.02, z + 0.02, rail, 'fblr', 0);
      // 彎曲的山牆：一條一條直的拼起來，前後兩面加壓頂
      const t = 0.42, both = [...prof.slice(1).reverse().map(([u, y]) => [-u, y]), ...prof];
      for (let i = 0; i < both.length - 1; i++) {
        const [a, ya] = both[i], [b, yb] = both[i + 1], V = (x, y, z) => G.p(m + x, y, z), U = (x, y) => [x / 3, y / 3];
        if (b - a > 0.01) {
          fan(P, [V(a, STR, 0), V(b, STR, 0), V(b, yb, 0), V(a, ya, 0)], white, 1, [U(a, STR), U(b, STR), U(b, yb), U(a, ya)]);
          fan(P, [V(b, STR - 0.6, -t), V(a, STR - 0.6, -t), V(a, ya, -t), V(b, yb, -t)], white, 0.85);
          fan(P, [V(a, ya - 0.1, 0.07), V(b, yb - 0.1, 0.07), V(b, yb + 0.03, 0.07), V(a, ya + 0.03, 0.07)], white, 0.97);
          fan(P, [V(a, ya - 0.1, 0), V(b, yb - 0.1, 0), V(b, yb - 0.1, 0.07), V(a, ya - 0.1, 0.07)], white, 0.55);
        }
        fan(P, [V(a, ya + 0.03, 0.07), V(b, yb + 0.03, 0.07), V(b, yb + 0.03, -t), V(a, ya + 0.03, -t)], white, 0.9);
      }
      for (const s of [0, 1]) { const x = s ? w : 0, q = [G.p(x, STR - 0.6, 0), G.p(x, STR - 0.6, -t), G.p(x, SH + 0.03, -t), G.p(x, SH + 0.03, 0)]; fan(P, s ? q : [...q].reverse(), white, 0.92); }
      band(P, G, -0.06, w + 0.06, STR - 0.09, 0.15, 0.09, white, 'flrtd');
      // 圓鐘
      const clock = kit.art(256, 256, (g, W) => {
        const c = W / 2; g.fillStyle = '#f7f5ec'; g.fillRect(0, 0, W, W); g.translate(c, c);
        g.strokeStyle = '#17181a'; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.stroke();
        g.fillStyle = '#17181a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 36px Georgia, "Times New Roman", serif';
        ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((tx, i) => { g.save(); g.rotate(i * Math.PI / 6); g.scale(0.85, 1); g.lineWidth = 1.5; g.fillText(tx, 0, -88); g.strokeText(tx, 0, -88); g.restore(); });
        const hand = (a, l, wd) => { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-wd, 14); g.lineTo(wd, 14); g.lineTo(wd * 0.4, -l); g.lineTo(-wd * 0.4, -l); g.fill(); g.restore(); };
        hand(Math.PI * 2 * (10 + 10 / 60) / 12, 54, 13); hand(Math.PI / 3, 90, 10); g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill();
      });
      disc(S, G, m, 10.3, 0.8, 0.05, WHITE, { seg: 24, uv: clock });
      hood(P, G, m, 10.3, 0.8, 0.1, 0.1, white, { seg: 20, a0: 0, a1: Math.PI * 2 });
    } else {
      wall(P, G, 0, w, B0, 8.9, [], white, { k });
      band(P, G, 0, w, 8.72, 0.14, 0.07, white, 'ftd', k);
    }
    if (side === 'front') quoins(G, w, 4.42, STR - 0.1, true, true, k, 0.78, 0.34, 0.09, 0.07, 'd');
    if (side === 'right') quoins(G, w, 4.42, 8.7, true, false, k, 0.78, 0.34, 0.09, 0.07, 'd');
    if (side === 'left') quoins(G, w, 4.42, 8.7, false, true, k, 0.78, 0.34, 0.09, 0.07, 'd');
    G.box(P, -0.05, w + 0.05, B0, B0 + 0.12, 0, 0.05, white, 'flrtd', 0, k);
  }
  gableRoof(R, F, px0, px1, pz0, pz1 - 0.72, 8.86, 1.2, 0.1, roofC, { ridge: 'z', gable: { B: P, col: white, k: 0.88 } });
  // 頂上的木百葉小閣
  const cz = 45.0, ch = 1.0, c0 = 9.2, c1 = 12.75;
  for (const { G, w, side } of rectWalls(F, CX - ch, CX + ch, cz - ch, cz + ch)) {
    const k = kOf(side);
    G.box(P, 0, w, c0, 11.2, -0.1, 0, white, 'f', 3, k);
    for (const a of [0, w - 0.24]) G.box(P, a, a + 0.24, 11.2, c1, -0.1, 0, white, 'flr', 0, k);
    G.box(P, 0, w, c1 - 0.16, c1, -0.1, 0, white, 'fd', 0, k); G.box(P, -0.05, w + 0.05, 11.12, 11.24, 0, 0.06, white, 'flrtd', 0, k);
    panel(Q, G, 0.24, w - 0.24, 11.2, c1 - 0.16, -0.12, null, C('#4b4b47'), k);
    for (let y = 11.3; y < c1 - 0.25; y += 0.17) { const q = [G.p(0.24, y, -0.02), G.p(w - 0.24, y, -0.02), G.p(w - 0.24, y + 0.13, -0.1), G.p(0.24, y + 0.13, -0.1)]; fan(P, q, C('#c9cac4'), k); }
  }
  hipRoof(R, F, CX - ch, CX + ch, cz - ch, cz + ch, c1 + 0.28, 0.75, 0.55, roofC, { SB: Q, soffit: timber, fascia: edge });
  down(Q, CX - ch, CX + ch, cz - ch, cz + ch, c1 - 0.01, timber);
  F.box(Q, CX - ch + 0.02, CX + ch - 0.02, c1 - 0.02, c1 + 0.26, cz - ch + 0.02, cz + ch - 0.02, C('#dedbd0'), 'fblr', 0);
  cyl(Q, F, CX, cz, 0.05, 0.02, 13.7, 15.9, bronze, { seg: 6, m: 0 }); cyl(Q, F, CX, cz, 0.12, 0.12, 14.75, 14.9, bronze, { seg: 6, m: 0, top: true, bottom: true });
  // 兩支旗桿：站在成對的柱子中間
  for (const s of [1, -1]) { cyl(Q, F, CX + s * 2.86, pz1 + 0.17, 0.05, 0.035, FL, 14.0, C('#e9e7df'), { seg: 6, m: 0 }); cyl(Q, F, CX + s * 2.86, pz1 + 0.17, 0.07, 0.07, 14.0, 14.12, C('#c9a13a'), { seg: 6, m: 0, top: true, bottom: true }); }

  // ---------------------------------------------------------------- 花槽、草地
  const leaf = partUV(PARTS.SHRUB), flower = partUV(PARTS.FLOWER), bush = site.N('partsA');
  const planter = (x0, x1, z0, z1) => {
    for (const { G, w, side } of rectWalls(F, x0, x1, z0, z1)) { G.box(P, 0, w, 0, 0.5, -0.12, 0, white, 'fbt', 3, kOf(side)); G.box(nw, -0.04, w + 0.04, 0.42, 0.5, 0, 0.04, white, 'flrd', 0, kOf(side)); }
    up(Q, x0 + 0.12, x1 - 0.12, z0 + 0.12, z1 - 0.12, 0.4, C('#46351f'));
    const c = (z0 + z1) / 2, k = Math.max(1, Math.round((x1 - x0) / 0.75));
    for (let i = 0; i < k; i++) {
      const x = x0 + (x1 - x0) * (i + 0.5) / k, h = 0.95 + (i * 7 % 5) * 0.09, uv = i % 3 === 1 ? flower : leaf;
      for (const a of [0.35, 1.9]) { const dx = Math.cos(a) * 0.62, dz = Math.sin(a) * 0.62; bush.quad(F.p(x - dx, 0.34, c - dz), F.p(x + dx, 0.34, c + dz), F.p(x + dx, 0.34 + h, c + dz), F.p(x - dx, 0.34 + h, c - dz), uv, WHITE); }
    }
    site.solid(x0, x1, z0, z1);
  };
  planter(-4.2, 2.6, 45.6, 46.9); planter(14.4, 21.2, 45.6, 46.9);
  // 內院：草地、中間的圓花圃、一條走道
  for (const [a, b, c, d] of [[-5.2, 7.2, -4.4, 18.2], [9.8, 22.2, -4.4, 18.2], [36.6, 41.2, 41.2, 67.4], [-18, 9.3, -50.6, -48.6]]) up(A, a, b, c, d, 0.03, grass);
}
