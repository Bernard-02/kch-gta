// Bangunan HASIL（舊名 Wisma Hasil，Jalan Bukit Mata）：藍玻璃帷幕的多角形高樓。
// 平面是切掉三個角的三角形：三面長的、三面短的。短的那三面整片藍玻璃；長的那三面中間一條灰色石材直帶，往下像台階一樣變寬，
// 底下是暗紅色階梯狀的拱框（半圓窗、金色的拱心石）；最底下灰石材、暗紅腰帶、菱形裝飾、一圈淺灰雨遮、暗紅色的一樓。
// 塔頂朝東北（往 Wisma Bukit Mata 和河邊看得到的那一面）凸出一塊階梯狀的灰藍石材，嵌著金色半圓，上面站著深藍色立體字 HASIL。
// 參考：/home/claude/refs/landmarks/wisma_hasil_sv1.jpg、wisma_hasil_sv2.jpg、wisma_bukit_mata_sv1.jpg、wisma_bukit_mata_sv2.jpg、wisma_sat.jpg
//
// 每一面用自己的牆面座標：x 沿牆（長的那幾面以中線為 0）、z 往外。外框頂點順序是 site.local 的 0～5，第 i 面 = 第 i 點到第 i+1 點（從外面看左 → 右）。
import { C, paint, shade, wall, panel, fan, cyl, Frame } from '../lmkit.js';
const THREE = window.THREE;

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), K = site.K('curtain'), GL = site.K('glass'), Q = site.K('prop'), A = site.K('awn'), S = site.K('lsign'), n = site.N('prop'), nw = site.N('lwall');
  const u0 = [P, nw].map((B) => B.u.length);
  const stone = paint('#999fb2', 1.1), stoneD = paint('#7f8493', 1.1), maroon = paint('#81505a', 1.15), maroonD = paint('#6b414a', 1.05), beige = paint('#b7a58e', 1.1), gold = paint('#b8995f', 1.2), key = paint('#a08a6c', 1.1), keyD = paint('#85735c', 1.05), fascia = paint('#bfc2c6', 1.3), white = paint('#eceeee', 1.4);
  const shop = C('#2f4750'), dark = C('#23282b'), deck = C('#8a8b8b'), steel = C('#a9adad'), letter = C('#1f3f86');
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 高度
  const CB = 4.2, CT = 5.1, MB = 7.0, GB = 8.9, NR = 35, H = 70, RH = (H - GB) / NR, ST = GB + 4 * RH, DECK = 68.9; // 雨遮、暗紅腰帶頂、玻璃底、玻璃幾排、樓頂、石材台階的高度

  // ---- 小工具
  const inset = (poly, d) => poly.map((p, i) => { // 往裡縮，每一邊縮多少分開給
    const m = poly.length, h = (i + m - 1) % m, a = poly[h], b = poly[(i + 1) % m], nr = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [-(e[1] - s[1]) / l, (e[0] - s[0]) / l]; };
    const n0 = nr(a, p), n1 = nr(p, b), d0 = d.length ? d[h] : d, d1 = d.length ? d[i] : d, dt = n0[0] * n1[1] - n0[1] * n1[0];
    return [p[0] - (d0 * n1[1] - d1 * n0[1]) / dt, p[1] - (n0[0] * d1 - n1[0] * d0) / dt];
  });
  const E = (a, b) => { // 兩點之間的一道牆，x 從牆的中線算
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2);
    return { w, h: w / 2, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz), at: (x, z = 0) => [(a[0] + b[0]) / 2 + tx * x + nx * z, (a[1] + b[1]) / 2 + tz * x + nz * z] };
  };
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const Y = (p, y) => F.p(p[0], y, p[1]);
  const flat = (B, poly, y, col, k = 1, up = true) => { // 任意多邊形的水平面
    for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
      let q = t.map((i) => poly[i]); const ar = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]);
      if ((ar > 0) === up) q = [q[0], q[2], q[1]];
      fan(B, q.map((p) => Y(p, y)), col, k, q.map((p) => [p[0] / 3, p[1] / 3]));
    }
  };
  // 牆面上凸出來的一塊凸多邊形板（pts 逆時針），z0 → z1；z1 可以每個點不一樣
  const slab = (B, G, pts, z0, z1, col, k = 1) => {
    const zz = (i) => (Array.isArray(z1) ? z1[i] : z1); fan(B, pts.map((p, i) => G.p(p[0], p[1], zz(i))), col, k);
    pts.forEach((p, i) => { const j = (i + 1) % pts.length, q = pts[j], up = q[0] < p[0] - 1e-3 ? 1 : q[0] > p[0] + 1e-3 ? 0.6 : 0.85; fan(B, [G.p(p[0], p[1], zz(i)), G.p(p[0], p[1], z0), G.p(q[0], q[1], z0), G.p(q[0], q[1], zz(j))], col, k * up); });
  };
  const rects = (B, G, list, col, z, k = 1) => { for (const [x0, x1, y0, y1] of list) face(B, G, x0, x1, y0, y1, col, z, k); };

  // ---- 平面：塔身從外框往裡縮（雨遮、門口的方盒子才有地方往外挑）
  const O = site.local, T = inset(O, [0.95, 0.95, 0.95, 1.2, 0.95, 0.95]), W = T.map((p, i) => E(p, T[(i + 1) % 6])), LONG = [1, 3, 5], SHORT = [0, 2, 4], NE = 5, SO = 3, SE = 4;

  // ================================================================ 玻璃：一排一排貼（每排深淺差一點，像帷幕牆真的反光）
  const tints = [C('#5a9bcb'), C('#5497cb'), C('#5f9fc6'), C('#5193c9')].map((c) => shade(c, 1.25));
  const glass = (i, x0, x1, r0, r1, cols) => {
    const { G } = W[i], w = (x1 - x0) / cols, pn = Math.max(1, Math.round(w / 1.2));
    for (let r = r0; r < r1; r++) for (let c = 0; c < cols; c++) {
      const v = rnd(i * 17 + c + (x0 > 0 ? 5 : 0), r), y = GB + r * RH, light = v > 0.965 ? 1.3 : 1, col = tints[Math.floor(rnd(r >> 1, i + c * 3) * 4)];
      panel(K, G, x0 + w * c, x0 + w * (c + 1), y, y + RH, 0, [0, 0.285, pn, 1], col, (0.84 + 0.14 * rnd(i + c, r * 3) + 0.16 * r / NR) * light);
    }
  };
  const vtrim = (G, x, y0, y1, hw = 0.08, z = 0.09) => G.box(P, x - hw, x + hw, y0, y1, -0.02, z, beige, 'flr', 3), htrim = (G, x0, x1, y, h = 0.2, z = 0.12) => G.box(P, x0, x1, y - h / 2, y + h / 2, -0.02, z, beige, 'ftd', 3);
  const B1 = 2.95, B2 = 8.65; // 石材直帶的半寬：上面、下面變寬的那一段
  for (const i of SHORT) { const { G, h } = W[i]; glass(i, -h, h, 0, NR, 2); htrim(G, -h, h, GB); }
  for (const i of LONG) {
    const { G, h } = W[i];
    for (const s of [-1, 1]) {
      const a = s < 0 ? -h : B1, b = s < 0 ? -B1 : h; glass(i, a, b, 4, NR, 2); glass(i, s < 0 ? -h : B2, s < 0 ? -B2 : h, 0, 4, 1);
      vtrim(G, s * B1, ST, H, 0.08, 0.16); htrim(G, s < 0 ? -B2 : B1, s < 0 ? -B1 : B2, ST, 0.16, 0.16); vtrim(G, s * B2, GB, ST, 0.08, 0.16); htrim(G, s < 0 ? -h : B2, s < 0 ? -B2 : h, GB);
    }
    // 石材直帶：一塊一塊的石板（每兩排玻璃一道縫）
    const zs = 0.1; for (let r = 4; r < NR; r += 3) { const y0 = GB + r * RH, y1 = GB + Math.min(NR, r + 3) * RH; face(P, G, -B1, B1, y0, y1, stone, zs, 0.95 + 0.08 * rnd(i, r)); }
    for (let r = 4; r < NR; r += 1) G.box(n, -B1 + 0.08, B1 - 0.08, GB + r * RH - 0.02, GB + r * RH + 0.02, zs, zs + 0.012, C('#6e7079'), 'f', 0);
    for (const x of [-0.98, 0.98]) G.box(n, x - 0.02, x + 0.02, ST, H, zs, zs + 0.012, C('#6e7079'), 'f', 0);
    face(P, G, -B2, B2, MB, ST, stone, zs);
    G.box(P, -B2, B2, MB, ST, 0, zs, stone, 'lr', 3); G.box(P, -B1, B1, ST, H, 0, zs, stone, 'lr', 3); // 石材比玻璃凸出來的那一點厚度
    for (const x of [-7.6, -4.6, 4.6, 7.6]) G.box(n, x - 0.02, x + 0.02, MB, ST, zs, zs + 0.012, C('#6e7079'), 'f', 0); for (const y of [9.2, 10.9, 12.6, 14.3]) G.box(n, -B2 + 0.08, B2 - 0.08, y - 0.02, y + 0.02, zs, zs + 0.012, C('#6e7079'), 'f', 0);
  }
  for (let i = 0; i < 6; i++) { // 轉角的米色細邊
    const { G, h } = W[i]; vtrim(G, -h + 0.09, GB, H, 0.11, 0.1); vtrim(G, h - 0.09, GB, H, 0.11, 0.1);
  }

  // ================================================================ 底部：灰石材、暗紅腰帶、菱形裝飾
  const diamond = (G, x) => {
    slab(P, G, [[x - 0.72, 7.15], [x + 0.72, 7.15], [x + 0.72, 8.6], [x - 0.72, 8.6]], 0, 0.1, maroon); slab(P, G, [[x, 7.32], [x + 0.55, 7.875], [x, 8.43], [x - 0.55, 7.875]], 0.1, 0.18, gold, 0.95);
    slab(P, G, [[x - 1.05, 6.3], [x + 1.05, 6.3], [x + 1.05, 7.13], [x - 1.05, 7.13]], 0, 0.09, stone); slab(P, G, [[x - 0.42, 5.5], [x + 0.42, 5.5], [x + 0.42, 6.3], [x - 0.42, 6.3]], 0, 0.09, stone);
  };
  W.forEach(({ G, h }, i) => {
    const long = LONG.includes(i);
    face(P, G, -h, h, CB - 0.1, MB, maroon);
    if (long) { face(P, G, -h, -B2, MB, GB, stone); face(P, G, B2, h, MB, GB, stone); G.box(P, -B2, B2, MB - 0.02, MB, 0, 0.1, stone, 'd', 3); for (const s of [-1, 1]) diamond(G, s * (B2 + (h - B2) * 0.42)); }
    else { face(P, G, -h, h, MB, GB, stone); diamond(G, 0); }
    const m = Math.round(h * 2 / 1.75); for (let q = 1; q < m; q++) { const x = -h + h * 2 * q / m; if (!long || Math.abs(x) > B2) G.box(n, x - 0.02, x + 0.02, CT, GB - 0.1, 0, 0.012, C('#5a4348'), 'f', 0); }
  });

  // ================================================================ 三面的拱框：暗紅色、一階一階往上收，中間半圓窗，頂上金色的拱心石
  for (const i of LONG) {
    const { G } = W[i], z = 0.58, zo = 0.8, y0 = CT - 0.3, hl = { x0: -3.2, x1: 3.2, y0: 6.6, y1: 11.7, arch: true };
    const blind = i === 1; // 西面的拱是石材封起來的（照片裡是階梯狀的石材花樣），另外兩面是玻璃
    wall(P, G, -5.95, 5.95, y0, 12.6, [hl], maroon, { z, depth: 0.5, seg: 10, m: 3 });
    for (const s of [-1, 1]) { // 兩側和台階
      const a = s < 0 ? -7.35 : 5.95, b = s < 0 ? -5.95 : 7.35; G.box(P, a, b, y0, 10.6, 0, zo, maroon, 'flrt', 3, 1); const c = s < 0 ? -5.95 : 2.35, d = s < 0 ? -2.35 : 5.95; G.box(P, c, d, 12.58, 12.6, 0, z, maroon, 't', 3); G.box(P, s < 0 ? -5.95 : 5.93, s < 0 ? -5.93 : 5.95, 10.6, 12.6, 0, z, maroon, s < 0 ? 'l' : 'r', 3);
      G.box(P, s < 0 ? -4.2 : 3.75, s < 0 ? -3.75 : 4.2, 6.6, 9.4, z, z + 0.14, maroonD, 'flrt', 3);
    }
    G.box(P, -2.35, 2.35, 12.6, 14.9, 0, zo, maroon, 'flrt', 3); G.box(P, -2.35, 2.35, 11.95, 12.6, z, zo, maroon, 'flrd', 3);
    slab(P, G, [[-0.55, 12.3], [0.55, 12.3], [1.5, 15.7], [-1.5, 15.7]], 0.3, [0.82, 0.82, 0.87, 0.87], keyD); slab(P, G, [[-0.18, 12.6], [0.18, 12.6], [0.85, 15.4], [-0.85, 15.4]], 0.8, [0.86, 0.86, 0.93, 0.93], key);
    if (!blind) {
      panel(K, G, -3.2, 3.2, 6.6, 11.7, 0.12, [0, 0, 5, 2.6], C('#4a7f93'), 1);
      for (const x of [-1.9, -0.63, 0.63, 1.9]) G.box(n, x - 0.05, x + 0.05, 6.6, 11.4, 0.12, 0.2, steel, 'flr', 0);
      // 拱窗底下往外挑的暗紅方盒子（在雨遮上面）
      const pz = i === SO ? 1.12 : 0.9; G.box(P, -5.5, 5.5, CT + 0.02, 7.05, 0.5, pz, maroon, 'flrtd', 3); G.box(P, -5.6, 5.6, 7.05, 7.25, 0.5, pz + 0.03, maroonD, 'flrtd', 3);
    } else {
      face(P, G, -3.2, 3.2, 6.6, 11.7, stoneD, 0.12); G.box(P, -3.2, 3.2, y0, 6.6, z, z + 0.1, maroon, 'ft', 3);
      for (const s of [-1, 1]) { const q = (a, b, y, t) => G.box(P, s < 0 ? -b : a, s < 0 ? -a : b, y, t, 0.12, 0.3, maroon, 'flrt', 3); q(0.9, 2.1, 6.6, 7.7); q(2.1, 3.2, 6.6, 8.8); }
    }
  }

  // ================================================================ 雨遮：淺灰色的簷板繞一整圈
  {
    const d = W.map((_, i) => (i === SO ? 0.1 : 0.12)), out = inset(O, d), inn = inset(T, 0.85);
    for (let i = 0; i < 6; i++) {
      const a = out[i], b = out[(i + 1) % 6], c = inn[(i + 1) % 6], e = inn[i];
      fan(P, [Y(a, CB), Y(b, CB), Y(b, CT), Y(a, CT)], fascia, 1); fan(P, [Y(a, CT), Y(b, CT), Y(T[(i + 1) % 6], CT + 0.04), Y(T[i], CT + 0.04)], fascia, 0.8); fan(P, [Y(e, CB), Y(c, CB), Y(b, CB), Y(a, CB)], stoneD, 0.6);
      const g = E(a, b); g.G.box(P, -g.h, g.h, CB + 0.04, CB + 0.14, 0, 0.05, stoneD, 'ftd', 3);
    }
    // 字：東南短面、南面右半、東北面左半（真的雨遮上這幾段都有字）
    const TX = 'LEMBAGA HASIL DALAM NEGERI', uv = kit.label(TX, { w: 7.7, h: 0.72, bg: '#e6e4de', fg: '#26365f', px: 88 });
    const f = (i) => E(out[i], out[(i + 1) % 6]), put = (i, x) => { const { G } = f(i); panel(S, G, x - 3.85, x + 3.85, CB + 0.16, CB + 0.88, 0.02, uv); };
    put(SE, 0); put(SO, 9.2); put(NE, -9.2);
  }

  // ================================================================ 一樓：暗紅色石材、深色玻璃、灰色壁柱；南面正中是大門（退進去的門廊走得進去）
  const DW = 3.6, DD = 2.2, T2 = inset(T, 0.85), W2 = T2.map((p, i) => E(p, T2[(i + 1) % 6])); // 門廊半寬、退多深；一樓的牆比樓上退 85 公分
  W2.forEach(({ G, h, at }, i) => {
    const wins = []; if (SHORT.includes(i)) wins.push([-3.1, 3.1]); else if (i === SO) wins.push([-11.2, -8.2], [-7.2, -4.6], [4.6, 7.2], [8.2, 11.2]); else wins.push([-11.2, -8.2], [-6.8, -3.6], [-2.4, 2.4], [3.6, 6.8], [8.2, 11.2]);
    const holes = wins.map(([x0, x1]) => ({ x0, x1, y0: 1.15, y1: 3.75 })); if (i === SO) holes.splice(2, 0, { x0: -DW, x1: DW, y0: -1.5, y1: 3.95 });
    wall(P, G, -h, h, -1.5, CB, holes, maroon, { depth: 0.28, k: 0.92 });
    wins.forEach(([x0, x1], q) => { const pn = Math.round((x1 - x0) / 1.2); panel(K, G, x0, x1, 1.15, 3.75, -0.28, [0, 0.29, pn, 1], shop, 1.1 + 0.2 * rnd(i, q)); G.box(P, x0 - 0.12, x1 + 0.12, 1.0, 1.15, 0, 0.12, stoneD, 'flrtd', 3); });
    G.box(P, -h, i === SO ? -DW - 0.4 : h, -1.5, 0.42, 0, 0.1, maroonD, 'ftr', 3); if (i === SO) G.box(P, DW + 0.4, h, -1.5, 0.42, 0, 0.1, maroonD, 'ftl', 3);
    for (const x of LONG.includes(i) ? [-h + 0.55, -7.7, -4.1, 4.1, 7.7, h - 0.55] : [-h + 0.5, h - 0.5]) G.box(P, x - 0.32, x + 0.32, 0.42, CB, 0, 0.16, maroonD, 'flr', 3);
    if (i !== SO) return;
    // 門廊
    const FL = site.K('floor'), zf = 1.95, q = (x, z) => at(x, z);
    fan(FL, [G.p(-DW, 0.14, zf), G.p(DW, 0.14, zf), G.p(DW, 0.14, -DD), G.p(-DW, 0.14, -DD)], C('#b9aca4'), 1, [[0, 0], [6, 0], [6, 4], [0, 4]]); G.box(P, -DW, DW, -1.5, 0.14, 0, zf, stoneD, 'flr', 3);
    site.floor(-DW, DW, -DD, zf, G);
    face(P, G, -DW, DW, 3.05, 3.95, maroonD, -DD); fan(P, [G.p(-DW, 3.95, -DD), G.p(DW, 3.95, -DD), G.p(DW, 3.95, -0.28), G.p(-DW, 3.95, -0.28)], stone, 0.6);
    for (const s of [-1, 1]) { const p = [G.p(s * DW, 0.14, s < 0 ? 0 : -DD), G.p(s * DW, 0.14, s < 0 ? -DD : 0), G.p(s * DW, 3.95, s < 0 ? -DD : 0), G.p(s * DW, 3.95, s < 0 ? 0 : -DD)]; fan(P, p, maroon, 0.8); }
    for (let k = 0; k < 6; k++) { const x0 = -DW + k * 1.2, x1 = x0 + 1.2; panel(GL, G, x0, x1, 0.14, 3.05, -DD, null, k > 0 && k < 5 ? C('#3a5560') : shop, 1); G.box(n, x0 - 0.04, x0 + 0.04, 0.14, 3.05, -DD, -DD + 0.09, steel, 'flr', 0); if (k > 0 && k < 5) G.box(n, k % 2 ? x1 - 0.18 : x0 + 0.12, k % 2 ? x1 - 0.12 : x0 + 0.18, 0.95, 1.85, -DD, -DD + 0.12, C('#d8c9a0'), 'flr', 0); }
    G.box(P, -DW, DW, 2.55, 2.68, -DD, -DD + 0.1, steel, 'ftd', 3);
    for (const s of [-1, 1]) { // 門口兩邊的花台
      G.box(P, s < 0 ? -8.2 : DW + 0.5, s < 0 ? -DW - 0.5 : 8.2, -1.5, 0.75, 0.16, 1.8, stone, 'flrt', 3); for (let k = 0; k < 5; k++) { const c = at(s * (4.6 + k * 0.8), 1 + (k % 2) * 0.16); cyl(n, F, c[0], c[1], 0.44, 0.24, 0.75, 1.25 + 0.3 * rnd(k, s), C(['#3f6b34', '#547f3b', '#6a4a35'][k % 3]), { seg: 6, m: 0, top: true, k0: 0.7 }); }
    }
    // 碰撞：門廊
    const V = [q(-DW, 0), q(-DW, -DD), q(DW, -DD), q(DW, 0)]; for (let k = 0; k < 3; k++) site.seg(V[k][0], V[k][1], V[k + 1][0], V[k + 1][1]);
    const L = [q(-h, 0), q(-DW, 0), q(DW, 0), q(h, 0)]; site.seg(L[0][0], L[0][1], L[1][0], L[1][1]); site.seg(L[2][0], L[2][1], L[3][0], L[3][1]);
    for (const s of [-1, 1]) { const a = [s * (DW + 0.5), s * 8.2]; site.solid(Math.min(...a), Math.max(...a), 0, 1.8, undefined, undefined, G); }
  });
  for (let i = 0; i < 6; i++) if (i !== SO) { const a = T2[i], b = T2[(i + 1) % 6]; site.seg(a[0], a[1], b[0], b[1]); }

  // ================================================================ 塔頂
  {
    const inn = inset(T, 0.45);
    flat(A, inn, DECK, deck);
    for (let i = 0; i < 6; i++) { // 女兒牆的頂和裡面那一側
      const j = (i + 1) % 6; fan(P, [Y(T[i], H), Y(T[j], H), Y(inn[j], H), Y(inn[i], H)], beige, 0.95); fan(P, [Y(inn[j], DECK), Y(inn[i], DECK), Y(inn[i], H), Y(inn[j], H)], stone, 0.8);
      W[i].G.box(P, -W[i].h, W[i].h, H - 0.22, H, -0.02, 0.12, beige, 'ftd', 3);
    }
    // 東北面中間凸出來的一塊：階梯狀的頂、金色半圓、立體字
    const { G } = W[NE], zb = -6.4, zt = 0.42, YB = 63.6, tiers = [[6.9, 72.3], [6.2, 73.2], [5.5, 74.1]];
    let yy = YB; tiers.forEach(([w, t], i) => { G.box(P, -w, w, yy, t, i ? zb + i * 0.4 : zb, zt, stone, i ? 'fblrt' : 'flrtd', 3); if (!i) G.box(P, -w, w, DECK, t, zb, zb + 0.1, stone, 'b', 3); yy = t; });
    for (const x of [-4.8, -3.2, -1.6, 1.6, 3.2, 4.8]) G.box(n, x - 0.02, x + 0.02, YB, Math.abs(x) > 4.7 ? 73.2 : 74.1, zt, zt + 0.012, C('#6e7079'), 'f', 0);
    for (const y of [65.3, 67, 68.7, 70.4, 72.1]) G.box(n, -5.6, 5.6, y - 0.02, y + 0.02, zt, zt + 0.012, C('#6e7079'), 'f', 0);
    const R = 3.9, cy = 67.7, m = 14, pts = Array.from({ length: m + 1 }, (_, i) => [R * Math.cos(Math.PI * i / m), cy + R * Math.sin(Math.PI * i / m)]); slab(P, G, pts, zt, zt + 0.2, gold);
    for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) G.box(nw, x - 0.05, x + 0.05, cy + 0.05, cy + Math.sqrt(R * R - x * x) * 0.985, zt + 0.2, zt + 0.23, keyD, 'f', 3); // 半圓窗的直框
    // 立體字：每一筆是一段粗線，正反兩面都有
    const arc = (cx, y0, rx, ry, a0, a1, k) => Array.from({ length: k + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / k) * Math.PI / 180; return [cx + rx * Math.cos(a), y0 + ry * Math.sin(a)]; });
    const GLY = { H: [[[0.08, 0], [0.08, 1]], [[0.62, 0], [0.62, 1]], [[0.08, 0.5], [0.62, 0.5]]], A: [[[0.02, 0], [0.36, 1]], [[0.36, 1], [0.7, 0]], [[0.15, 0.3], [0.57, 0.3]]], S: [[...arc(0.34, 0.74, 0.25, 0.2, 30, 270, 5), ...arc(0.34, 0.27, 0.27, 0.21, 90, -150, 5)]], I: [[[0.35, 0], [0.35, 1]]], L: [[[0.1, 1], [0.1, 0]], [[0.1, 0.08], [0.62, 0.08]]] };
    const LH = 2.3, yL = 74.3, z1 = 0.35, z0 = -0.05, t = 0.25;
    [...'HASIL'].forEach((ch, i) => { const cx = (i - 2) * 2.2 + (i > 2 ? -0.1 : 0); for (const ln of GLY[ch]) for (let k = 0; k < ln.length - 1; k++) {
      const p = [cx + (ln[k][0] - 0.35) * LH, yL + ln[k][1] * LH], q = [cx + (ln[k + 1][0] - 0.35) * LH, yL + ln[k + 1][1] * LH], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, e = ln.length > 2 ? 0.1 : 0; // 彎的字：每一段兩頭多伸一點，接縫才不會缺角
      p[0] -= ux * e; p[1] -= uy * e; q[0] += ux * e; q[1] += uy * e; const X = (c, s, z) => G.p(c[0] - uy * t * s, c[1] + ux * t * s, z);
      fan(Q, [X(p, -1, z1), X(q, -1, z1), X(q, 1, z1), X(p, 1, z1)], letter); fan(Q, [X(q, -1, z0), X(p, -1, z0), X(p, 1, z0), X(q, 1, z0)], letter, 0.8); fan(Q, [X(p, -1, z0), X(q, -1, z0), X(q, -1, z1), X(p, -1, z1)], letter, 0.7); fan(Q, [X(q, 1, z0), X(p, 1, z0), X(p, 1, z1), X(q, 1, z1)], letter, 0.9);
    } });
    G.box(n, -5.3, 5.3, 74.1, 74.3, -0.02, 0.16, steel, 'fbt', 0); for (let i = 0; i < 5; i++) G.box(n, (i - 2) * 2.2 - 0.05, (i - 2) * 2.2 + 0.05, 74.3, 75.6, -0.35, -0.25, steel, 'fblr', 0);
    // 屋頂上的機房和兩座圓形冷卻水塔（空拍看得到）
    G.box(P, -4.6, 4.6, DECK, 71.6, -11.5, zb, white, 'blrt', 3); const g = W[SO];
    for (const x of [-3.2, 3]) { const c = g.at(x, -4.6); cyl(P, F, c[0], c[1], 2.3, 2.1, DECK, DECK + 2.6, white, { seg: 14, top: true, k0: 0.75 }); cyl(n, F, c[0], c[1], 1.5, 1.5, DECK + 2.6, DECK + 2.75, dark, { seg: 12, m: 0, top: true }); }
    const c = W[1].at(0, -4); cyl(P, F, c[0], c[1], 1.2, 1.2, DECK, DECK + 1.6, stone, { seg: 8, top: true });
  }
  [P, nw].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
}
