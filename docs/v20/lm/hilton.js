// 古晉希爾頓酒店（Hilton Kuching，Jalan Tunku Abdul Rahman）：沿河馬路邊一大片白色的「屏風」。
// 正面中間往裡凹（左斜面、中段、右斜面），整片是白色格子陽台窗；兩側是幾乎全白的實牆，各有兩條直的凹槽窗。
// 屋頂是平的、四面齊高（街景裡看起來一階一階是透視）；兩端往後斜收，平面是前寬後窄的梯形。後面是帶屋頂花園和泳池的裙樓。
// 參考：/home/claude/refs/landmarks/hilton_streetview.png、hilton_plan.png、hilton_search.jpg（第一張正面照）
import { C, paint, shade, wall, panel, fan, box, lathe, hipRoof, curtainUV, Frame } from '../lmkit.js';
const THREE = window.THREE;

export default function build(site, kit) {
  const F = site.F, V = site.local.map((p) => [p[0], p[1]]);
  const P = site.K('lwall'), GL = site.K('glass'), CU = site.K('curtain'), A = site.K('awn'), Q = site.K('prop'), T = site.K('tile'), n = site.N('prop');
  const white = paint('#f3f5fa'), dark = C('#39373b'), blk = C('#30353b'), mull = C('#3b3f47'), roofC = C('#a9a8a2'), paveC = C('#b8a588'), lawn = C('#4a7431'), hedgeC = C('#3f6e31'), plant = C('#5b5d60'), navy = C('#143a7a');

  // ---- 高度
  const GH = 8.2, Y0 = 11, FH = 3.2, NF = 13, YT = Y0 + NF * FH, TOP = YT + 6.2, POD = 10, DP = 1.1, GD = 1.7;
  const fy = (j) => Y0 + j * FH, rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 小工具
  const edge = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const slabUV = (x0, x1, y0, y1) => [x0 / 3, y0 / 3, x1 / 3, y1 / 3];
  const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  const flat = (B, poly, y, col, k = 1) => { // 任意多邊形的水平面（朝上）
    const sg = Math.sign(area(poly));
    for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
      let q = t.map((i) => poly[i]); if (Math.sign(area(q)) !== sg) q = [q[0], q[2], q[1]];
      if (sg > 0) q.reverse(); // 朝上
      fan(B, q.map((p) => F.p(p[0], y, p[1])), col, k, q.map((p) => [p[0] / 3, p[1] / 3]));
    }
  };
  const inset = (poly, d) => poly.map((p, i) => { // 往裡縮 d（poly 的順序跟 edge 一樣：外面在法線那一側）
    const a = poly[(i + poly.length - 1) % poly.length], b = poly[(i + 1) % poly.length], u = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [(e[0] - s[0]) / l, (e[1] - s[1]) / l]; };
    const t = u(a, p), v = u(p, b), n0 = [-t[1], t[0]], n1 = [-v[1], v[0]], k = 1 + n0[0] * n1[0] + n0[1] * n1[1];
    return [p[0] - (n0[0] + n1[0]) / k * d, p[1] - (n0[1] + n1[1]) / k * d];
  });
  const parapet = (poly, deck, top, t, skip = () => false) => { // 女兒牆的壓頂和朝裡的那一面
    const q = inset(poly, t);
    poly.forEach((a, i) => {
      if (skip(i)) return;
      const j = (i + 1) % poly.length, b = poly[j], c = q[j], d = q[i];
      fan(P, [F.p(a[0], top, a[1]), F.p(b[0], top, b[1]), F.p(c[0], top, c[1]), F.p(d[0], top, d[1])], white, 1);
      const e = edge(c, d); panel(P, e.G, 0, e.w, deck, top, 0, slabUV(0, e.w, deck, top), white, 0.85);
    });
  };
  // 一條水平板：前緣 0..w、後緣左右各多出 eL、eR（凹角的地方兩片板才接得起來）
  const slab = (G, w, eL, eR, y0, y1, z0, faces) => {
    if (faces.includes('f')) panel(P, G, 0, w, y0, y1, 0, slabUV(0, w, y0, y1), white);
    if (faces.includes('t')) fan(P, [G.p(0, y1, 0), G.p(w, y1, 0), G.p(w + eR, y1, z0), G.p(-eL, y1, z0)], white, 1);
    if (faces.includes('d')) fan(P, [G.p(-eL, y0, z0), G.p(w + eR, y0, z0), G.p(w, y0, 0), G.p(0, y0, 0)], white, 0.6);
  };
  // 直的凹槽窗：深色玻璃退到最裡面，每層一塊白色窗台
  const strip = (G, x0, x1, d) => {
    panel(GL, G, x0, x1, fy(0) + 0.3, YT - 0.5, -d + 0.02, null, dark);
    for (let j = 1; j < NF; j++) G.box(P, x0, x1, fy(j) - 0.55, fy(j) + 0.5, -d, -0.22, white, 'ftd', 3);
  };
  const stripHole = (x0, x1) => ({ x0, x1, y0: fy(0) + 0.3, y1: YT - 0.5 });

  // ================================================================ 主樓：前寬後窄
  const [v7, v8, v9, v10, v11, v12] = [7, 8, 9, 10, 11, 12].map((i) => V[i]);
  const B3 = [13, 27], B2 = [-5.8, 28.2], B1 = [-35.7, 28.4], tower = [v7, v8, v9, v10, v11, v12, B3, B2, B1];

  // ---- 兩側的白色實牆：各兩條凹槽窗，底下是兩層高的落地窗，右邊那條的底下是一道門
  const wing = (a, b, s, door) => {
    const { G, w } = edge(a, b), low = [], MID = 9.4;
    for (const [i, [x0, x1]] of s.entries()) low.push({ x0, x1, y0: i === door ? 0.12 : 0.3, y1: MID - 0.3 });
    wall(P, G, 0, w, 0, MID, low, white, { depth: DP, kr: 0.85 });
    wall(P, G, 0, w, MID, TOP, s.map(([x0, x1]) => stripHole(x0, x1)), white, { depth: DP, kr: 0.85 });
    s.forEach(([x0, x1], i) => {
      strip(G, x0, x1, DP);
      panel(GL, G, x0, x1, 0.12, MID - 0.3, -DP + 0.02, null, blk);
      G.box(P, x0, x1, 4.35, 5.05, -DP, -0.18, white, 'ftd', 3);
      const m = (x0 + x1) / 2; for (const x of i === door ? [m] : [x0 + (x1 - x0) / 3, x1 - (x1 - x0) / 3]) G.box(n, x - 0.04, x + 0.04, 0.2, MID - 0.3, -DP, -DP + 0.09, mull, 'flr', 0);
      G.box(n, x0, x1, 8.1, 8.2, -DP, -DP + 0.08, mull, 'ftd', 0);
      if (i === door) { G.box(P, x0 - 0.5, x1 + 0.5, 0, 0.12, -DP, 0.9, shade(white, 0.8), 'flrt'); G.box(n, x0, x1, 2.7, 2.82, -DP, -DP + 0.09, mull, 'ftd', 0); for (const o of [-0.22, 0.16]) G.box(n, m + o, m + o + 0.06, 0.95, 1.5, -DP, -DP + 0.14, C('#b9b9b4'), 'flr', 0); }
    });
    site.seg(a[0], a[1], b[0], b[1]);
  };
  wing(v7, v8, [[10.7, 13.1], [20.2, 23.4]], -1);
  wing(v11, v12, [[6.9, 10.1], [14.4, 16.9]], 1);

  // ---- 中間凹進去的三片格子窗
  // fins：直的隔板位置；rooms：每扇客房窗的 [x0, x1]
  const e1 = edge(v8, v9), e2 = edge(v9, v10), e3 = edge(v10, v11), half = (e1.G.nx * e2.G.nx + e1.G.nz * e2.G.nz), half2 = (e3.G.nx * e2.G.nx + e3.G.nz * e2.G.nz);
  const tn = (c) => Math.sqrt((1 - c) / (1 + c)), k1 = tn(half), k2 = tn(half2); // 凹角兩邊的板往裡要多出去多少
  const BAY = e2.w / 4, mid = [0.5, 1.5, 2.5, 3.5].map((f) => f * BAY);
  const pair = (a, b) => { const g = (b - a - 1.2) / 2 - 0.62; return [[a + 0.62, a + 0.62 + g], [b - 0.62 - g, b - 0.62]]; };
  const hb = BAY / 2, crate = [
    { ...e1, eL: 0, eR: k1, fins: [e1.w - hb], ends: 'l', rooms: [...pair(0.45, e1.w - hb), [e1.w - hb + 0.62, e1.w - 0.5]] },
    { ...e2, eL: k1, eR: k2, fins: mid, ends: '', rooms: [[0.5, mid[0] - 0.62], ...pair(mid[0], mid[1]), ...pair(mid[1], mid[2]), ...pair(mid[2], mid[3]), [mid[3] + 0.62, e2.w - 0.5]], lounge: true },
    { ...e3, eL: k2, eR: 0, fins: [hb], ends: 'r', rooms: [[0.5, hb - 0.62], ...pair(hb, e3.w - 0.45)] },
  ];
  crate.forEach((c, ci) => {
    const { G, w } = c, L = c.eL * DP, R = c.eR * DP;
    for (let j = 0; j < NF; j++) {
      const y = fy(j), lo = c.lounge && j === NF - 2;
      if (j) slab(G, w, L, R, y - 0.3, y + 0.55, -DP, 'ftd'); else slab(G, w, L, R, GH, y + 0.55, -DP, 'ft');
      wall(P, G, -L, w + R, y + 0.5, y + FH - 0.25, c.rooms.map(([a, b]) => ({ x0: a, x1: b, y0: y + 0.62, y1: y + 2.55 })), white, { z: -DP, depth: 0.22, kr: 0.75 });
      c.rooms.forEach(([a, b], i) => {
        const h = rnd(i + ci * 20, j); panel(GL, G, a, b, y + 0.62, y + 2.55, -DP - 0.2, null, dark, h > 0.86 ? 2.1 : 0.85 + 0.5 * h);
        const m = a + (b - a) * 0.32; G.box(n, m - 0.035, m + 0.035, y + 0.62, y + 2.55, -DP - 0.2, -DP - 0.14, mull, 'f', 0);
      });
      if (lo) for (let i = 0; i < 3; i++) { // 頂樓下面那一層：中間三格是整片玻璃（行政酒廊）
        const a = mid[i] + 0.25, b = mid[i + 1] - 0.25; panel(CU, G, a, b, y + 0.55, y + FH - 0.3, -0.12, curtainUV(0, b - a, 0, 2.35, (b - a) / 6, 2.35), blk);
      }
    }
    slab(G, w, L, R, YT - 0.3, TOP, -DP, 'fd');
    for (const x of c.fins) G.box(P, x - 0.25, x + 0.25, Y0, YT, -DP, 0.04, white, 'flr', 3);
    if (c.ends === 'l') G.box(P, 0, 0.45, Y0 + 0.5, YT, -DP, 0.03, white, 'fr', 3);
    if (c.ends === 'r') G.box(P, w - 0.45, w, Y0 + 0.5, YT, -DP, 0.03, white, 'fl', 3);

    // ---- 底下兩層高的大廳：玻璃退在白色方柱後面
    const l = c.eL * GD, r = c.eR * GD, lb = c.eL * 0.55, rb = c.eR * 0.55, gl = (a, b, y0, y1) => panel(CU, G, a, b, y0, y1, -GD, curtainUV(0, b - a, 0, y1 - y0, (b - a) / Math.max(1, Math.round((b - a) / 2)), y1 - y0), blk);
    slab(G, w, l, r, GH, GH, -GD, 'd');
    const beam = (a, b, ea, eb) => { // 兩層玻璃中間那道白樑
      panel(P, G, a - ea, b + eb, 3.75, 4.85, -0.55, slabUV(a, b, 3.75, 4.85), white);
      fan(P, [G.p(a - ea, 4.85, -0.55), G.p(b + eb, 4.85, -0.55), G.p(b + eb * GD / 0.55, 4.85, -GD), G.p(a - ea * GD / 0.55, 4.85, -GD)], white, 1);
      fan(P, [G.p(a - ea * GD / 0.55, 3.75, -GD), G.p(b + eb * GD / 0.55, 3.75, -GD), G.p(b + eb, 3.75, -0.55), G.p(a - ea, 3.75, -0.55)], white, 0.6);
      gl(a - ea * GD / 0.55, b + eb * GD / 0.55, 0.25, 3.75); gl(a - ea * GD / 0.55, b + eb * GD / 0.55, 4.85, GH);
      G.box(P, a - ea * GD / 0.55, b + eb * GD / 0.55, 0, 0.25, -GD - 0.05, -GD + 0.1, white, 'ft', 3);
    };
    if (c.lounge) {
      beam(0, mid[1], lb, 0); beam(mid[2], w, 0, rb);
      const a = mid[1], b = mid[2]; gl(a, b, 2.9, GH); // 正中間：整片玻璃，底下是大門
      panel(GL, G, a, b, 0, 2.9, -GD, null, C('#4a4238'));
      G.box(GL, a, b, 2.75, 2.95, -GD, -GD + 0.2, mull, 'ftd', 0);
      for (let i = 0; i <= 6; i++) { const x = a + (b - a) * i / 6; G.box(GL, x - 0.05, x + 0.05, 0, 2.75, -GD, -GD + 0.12, mull, 'flr', 0); if (i < 6) panel(GL, G, x + 0.1, x + (b - a) / 6 - 0.1, 0.1, 2.7, -GD + 0.04, null, C('#30383c')); }
      for (const x of [a + 0.35, b - 0.35]) G.box(P, x - (x < b - 1 ? 0.35 : 0), x + (x < b - 1 ? 0 : 0.35), 0, GH, -GD, -0.55, white, 'flr', 3); // 樑頭收邊
    } else beam(0, w, lb, rb);
    for (const x of c.fins) { G.box(P, x - 0.38, x + 0.38, 0, GH, -0.85, -0.05, white, 'fblr', 3); const p = c === crate[0] ? v8 : c === crate[1] ? v9 : v10, q = c === crate[0] ? v9 : c === crate[1] ? v10 : v11, t = x / w, dx = (q[0] - p[0]) / w, dz = (q[1] - p[1]) / w; site.post(p[0] + dx * w * t + dz * 0.45, p[1] + dz * w * t - dx * 0.45, 0.5); }
    if (c.ends === 'l') G.box(P, 0, 0.6, 0, GH, -GD - 0.1, 0, white, 'fr', 3);
    if (c.ends === 'r') G.box(P, w - 0.6, w, 0, GH, -GD - 0.1, 0, white, 'fl', 3);
  });
  for (const p of [v9, v10]) { const z = p[1] - 0.6; box(P, F, p[0] - 0.2, p[0] + 0.2, 0, GH, z - 0.25, z + 0.2, white, 'fblr'); site.post(p[0], z, 0.3); } // 轉角的細柱
  { // 大廳玻璃的碰撞線
    const off = inset(tower, GD - 0.1), g = [v8, off[1], off[2], off[3], off[4], v11]; for (let i = 0; i < 5; i++) site.seg(g[i][0], g[i][1], g[i + 1][0], g[i + 1][1]);
  }

  // ---- 背面：一層一層的窗帶和直的隔板；兩端斜的側面：三條凹槽窗
  for (const [a, b] of [[B3, B2], [B2, B1]]) {
    const { G, w } = edge(a, b), N = Math.round(w / 4.2);
    panel(P, G, 0, w, POD - 0.5, Y0 + 0.6, 0, slabUV(0, w, POD - 0.5, Y0 + 0.6), white);
    panel(GL, G, 0, w, Y0 + 0.6, YT, -0.55, null, dark);
    for (let j = 1; j < NF; j++) G.box(P, 0, w, fy(j) - 0.55, fy(j) + 0.7, -0.55, 0, white, 'ftd', 3);
    fan(P, [G.p(0, Y0 + 0.6, 0), G.p(w, Y0 + 0.6, 0), G.p(w, Y0 + 0.6, -0.55), G.p(0, Y0 + 0.6, -0.55)], white);
    G.box(P, 0, w, YT - 0.55, TOP, -0.55, 0, white, 'fd', 3);
    for (let i = 0; i <= N; i++) { const x = w * i / N; G.box(P, Math.max(0, x - 0.55), Math.min(w, x + 0.55), Y0 + 0.6, YT - 0.55, -0.55, 0.03, white, 'flr', 3); }
  }
  for (const [a, b] of [[v12, B3], [B1, v7]]) {
    const { G, w } = edge(a, b), s = [0.25, 0.5, 0.75].map((t) => [w * t - 1.3, w * t + 1.3]);
    panel(P, G, 0, w, 0, Y0, 0, slabUV(0, w, 0, Y0), white);
    wall(P, G, 0, w, Y0, TOP, s.map(([x0, x1]) => stripHole(x0, x1)), white, { depth: 0.8, kr: 0.85 });
    for (const [x0, x1] of s) strip(G, x0, x1, 0.8);
  }

  // ---- 屋頂：灰色平頂、女兒牆、機房
  flat(A, inset(tower, 0.4), TOP - 1.1, roofC); parapet(tower, TOP - 1.1, TOP, 0.4);
  const RY = TOP - 1.1;
  box(Q, F, -5.4, 11.5, RY, RY + 3.4, 29.6, 34.6, plant, 'fblrt', 0); box(P, F, -13.8, -8.8, RY, RY + 2.4, 32.3, 35.6, white);
  box(P, F, -54, -46, RY, RY + 2.2, 46, 50.2, white); box(Q, F, -53.4, -46.6, RY + 2.2, RY + 2.4, 46.6, 49.6, plant, 'fblrt', 0);
  for (let i = 0; i < 4; i++) box(Q, F, 18 + i * 3, 19.8 + i * 3, RY, RY + 1.3, 44, 45.8, C('#9b9e9e'), 'fblrt', 0);

  // ---- 牆上的字（普通的直線筆畫）
  {
    const G = e2.G, H = 2.3, arc = (cx, cy, rx, ry, a0, a1, m) => Array.from({ length: m + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / m) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
    const GLY = { H: [0.92, [[[0.08, 0], [0.08, 1]], [[0.7, 0], [0.7, 1]], [[0.08, 0.52], [0.7, 0.52]]]], i: [0.33, [[[0.08, 0], [0.08, 0.68]], [[0.08, 0.84], [0.08, 1]]]], l: [0.33, [[[0.08, 0], [0.08, 1]]]],
      t: [0.52, [[[0.18, 0.92], [0.18, 0.18], [0.24, 0.07], [0.38, 0.06]], [[0.02, 0.64], [0.38, 0.64]]]], o: [0.74, [arc(0.31, 0.34, 0.25, 0.29, 0, 360, 12)]], n: [0.62, [[[0.08, 0], [0.08, 0.68]], [...arc(0.29, 0.42, 0.21, 0.21, 180, 0, 6), [0.5, 0]]]] };
    const txt = 'Hilton', W = [...txt].reduce((s, c) => s + GLY[c][0], 0) * H, hw = 0.075 * H; let x = e2.w / 2 - W / 2 + 0.1; const y = YT + 1.7;
    for (const ch of txt) {
      for (const ln of GLY[ch][1]) for (let i = 0; i < ln.length - 1; i++) {
        const p = [x + ln[i][0] * H, y + ln[i][1] * H], q = [x + ln[i + 1][0] * H, y + ln[i + 1][1] * H], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, e = ln.length > 3 ? 0.03 : 0;
        const R = (c, s, d, z) => G.p(c[0] - uy * hw * s + ux * d, c[1] + ux * hw * s + uy * d, z), z1 = 0.2, z0 = 0;
        fan(GL, [R(p, -1, -e, z1), R(q, -1, e, z1), R(q, 1, e, z1), R(p, 1, -e, z1)], navy, 1.15);
        fan(GL, [R(p, -1, -e, z0), R(q, -1, e, z0), R(q, -1, e, z1), R(p, -1, -e, z1)], navy, 0.6); fan(GL, [R(q, 1, e, z0), R(p, 1, -e, z0), R(p, 1, -e, z1), R(q, 1, e, z1)], navy, 0.8);
      }
      x += GLY[ch][0] * H;
    }
  }

  // ================================================================ 裙樓：後面三層高，屋頂是花園和泳池
  const pod = [[26.8, 41.1], V[13], V[14], V[15], V[0], V[1], V[2], V[3], V[4], V[5], V[6], v7, [-32, 40]], PT = POD + 1;
  const NW = pod.length - 2; // 最後兩段（v7 → 起點）在主樓裡面，不畫；多一個點是讓屋頂不要從正面凹進去的地方露出來
  for (let i = 0; i < NW; i++) {
    const { G, w } = edge(pod[i], pod[i + 1]), N = Math.max(1, Math.round(w / 6)), bw = w / N, park = i === 1 || i === 4, lo = [], hi = [];
    if (w > 6) for (let q = 0; q < N; q++) { const a = q * bw + 1, b = (q + 1) * bw - 1; lo.push({ x0: a, x1: b, y0: park ? 0 : 1, y1: 3.6 }); hi.push({ x0: a, x1: b, y0: 5.6, y1: 7.8 }); }
    wall(P, G, 0, w, 0, 4.6, lo, white, { depth: 0.4 }); wall(P, G, 0, w, 4.6, PT, hi, white, { depth: 0.4 });
    for (const h of lo) panel(GL, G, h.x0, h.x1, h.y0, h.y1, -0.38, null, park ? C('#1a1b1d') : blk);
    for (const h of hi) { panel(GL, G, h.x0, h.x1, h.y0, h.y1, -0.38, null, blk); G.box(n, (h.x0 + h.x1) / 2 - 0.04, (h.x0 + h.x1) / 2 + 0.04, h.y0, h.y1, -0.38, -0.3, mull, 'f', 0); }
    if (w > 6) G.box(P, 0.02, w - 0.02, 4.4, 4.75, 0, 0.14, white, 'flrtd', 3);
    site.seg(pod[i][0], pod[i][1], pod[i + 1][0], pod[i + 1][1]);
  }
  site.seg(v12[0], v12[1], 26.8, 41.1);
  parapet(pod, POD, PT, 0.35, (i) => i >= NW);
  flat(A, inset(pod, 0.35), POD, paveC);
  const area2 = (poly, dy, col, B = A) => flat(B, poly, POD + dy, col);
  area2([[28.7, 26.6], [13.4, 25.6], [2, 15.5], [2, 12.6], [30, 12.6]], 0.06, lawn);          // 主樓後面的草地
  area2([[49.6, -1.6], [39.6, -9.4], [52, -32.6], [63.6, -26.2]], 0.06, C('#4f8a55'));         // 網球場
  { const L = [[49.6, -1.6], [39.6, -9.4], [52, -32.6], [63.6, -26.2]], m = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ln = (a, b) => { const e = edge(a, b); fan(A, [e.G.p(0, POD + 0.1, 0.08), e.G.p(e.w, POD + 0.1, 0.08), e.G.p(e.w, POD + 0.1, -0.08), e.G.p(0, POD + 0.1, -0.08)], C('#e8ece4')); }, q = [m(m(L[0], L[3], 0.12), m(L[1], L[2], 0.12), 0.15), m(m(L[0], L[3], 0.12), m(L[1], L[2], 0.12), 0.85), m(m(L[0], L[3], 0.88), m(L[1], L[2], 0.88), 0.85), m(m(L[0], L[3], 0.88), m(L[1], L[2], 0.88), 0.15)];
    q.forEach((a, i) => ln(a, q[(i + 1) % 4])); ln(m(q[0], q[3], 0.5), m(q[1], q[2], 0.5)); }
  // 泳池：淺色池邊、藍色水面
  area2([[30, 0.2], [8.5, -3.2], [7, -8.6], [30, -9.4]].reverse(), 0.06, C('#dcd8cc'));
  area2([[28, -1.8], [11, -4.4], [10.4, -7.4], [28, -7.9]].reverse(), 0.12, C('#2f9fc4'), GL);
  // 深色斜屋頂的亭子
  box(P, F, -1, 17.4, POD, POD + 3.1, 2, 9.8, shade(white, 0.85), 'fblr');
  for (let i = 0; i < 5; i++) for (const [z0, z1, f] of [[9.8, 9.86, 'f'], [1.94, 2, 'b']]) box(GL, F, -0.2 + i * 3.55, 2.6 + i * 3.55, POD + 0.2, POD + 2.6, z0, z1, blk, f, 0);
  hipRoof(T, F, -1, 17.4, 2, 9.8, POD + 3.1, 2.6, 0.9, C('#5d5a5a'), { soffit: white, SB: P });
  { const c = [25.2, -29.6], a = Math.PI / 4.6, e = edge([c[0] - Math.cos(a) * 6, c[1] - Math.sin(a) * 6], [c[0], c[1]]), G = e.G; // 後面斜著的小亭子
    for (const x of [0.6, 11.4]) for (const z of [-3.6, 3.6]) G.box(P, x - 0.2, x + 0.2, POD, POD + 2.8, z - 0.2, z + 0.2, white, 'fblr', 3);
    hipRoof(T, G, 0, 12, -4, 4, POD + 2.8, 2.2, 0.5, C('#66605c'), { soffit: white, SB: P }); }
  { const q = [[17.2, -13.8], [4, -12.2], [3.2, -19.6], [14.4, -30.2]].reverse(), h = POD + 2.8, s = area(q) < 0 ? q : q.slice().reverse(); // 灰頂的機房
    s.forEach((p, i) => { const e = edge(p, s[(i + 1) % 4]); panel(P, e.G, 0, e.w, POD, h, 0, slabUV(0, e.w, POD, h), white); }); flat(A, s, h, C('#93989c')); }

  // ================================================================ 正面的草地、矮牆、樹籬
  const bush = (x, z, s, i, col) => lathe(Q, F, x, z, [[0.5 * s, 0], [0.66 * s, 0.4 * s], [0.48 * s, 0.82 * s], [0.01, 1.05 * s]], C(col || ['#3f6b34', '#4b7a38', '#376030'][i % 3]), { seg: 6, k: (q) => [0.55, 0.75, 0.95, 1.05][q] });
  const hedge = (x0, x1, z, d, h) => { const N = Math.round((x1 - x0) / 2.6), s = (x1 - x0) / N; for (let i = 0; i < N; i++) { const a = x0 + i * s, y = h * (0.86 + 0.28 * rnd(i, x0)), g = 0.18, k = 0.85 + 0.3 * rnd(i, 7);
    const p = (x, yy, zz) => F.p(x, yy, zz), a1 = a + s, t0 = a + g, t1 = a1 - g, zf = z + d / 2, zb = z - d / 2, f = (q, m) => fan(Q, q, hedgeC, k * m);
    f([p(a, 0, zf), p(a1, 0, zf), p(t1, y, zf - g), p(t0, y, zf - g)], 0.9); f([p(a1, 0, zb), p(a, 0, zb), p(t0, y, zb + g), p(t1, y, zb + g)], 0.7);
    f([p(t0, y, zf - g), p(t1, y, zf - g), p(t1, y, zb + g), p(t0, y, zb + g)], 1.15); f([p(a, 0, zb), p(a, 0, zf), p(t0, y, zf - g), p(t0, y, zb + g)], 0.8); f([p(a1, 0, zf), p(a1, 0, zb), p(t1, y, zb + g), p(t1, y, zf - g)], 0.8); } };
  const low = (x0, x1, z0, z1, h = 0.9) => { box(P, F, x0, x1, 0, h, z0, z1, white, 'fblrt'); site.solid(x0, x1, z0, z1); };
  for (const [x0, x1] of [[-50, -15.5], [-6.5, 23.6], [28.6, 37.5]]) box(A, F, x0, x1, 0, 0.05, x0 > 20 ? 54 : 56.5, 63, lawn, 'fblrt', 0);
  low(-4, 23, 60, 60.4); hedge(-4, 23, 59.1, 1.7, 1.15); site.solid(-4, 23, 58.25, 60);
  low(-47, -17, 60, 60.4); hedge(-47, -17, 59.1, 1.7, 1.1); site.solid(-47, -17, 58.25, 60);
  // 右邊側門前的小路、兩道矮牆、牆腳的灌木
  box(A, F, 23.8, 28.4, 0, 0.04, 53.8, 63.2, C('#a7a59d'), 'fblrt', 0);
  low(28.6, 29.0, 54.2, 60.5, 1.3); low(15, 27.2 - 4.2, 55.1, 55.4, 0.8);
  for (let i = 0; i < 6; i++) bush(15.6 + i * 1.35, 54.2, 1.25 + 0.5 * rnd(i, 2), i, i % 3 ? '#6f9440' : '#4f7d3a'); site.solid(15, 23, 53, 55.1);
  for (let i = 0; i < 4; i++) bush(30 + i * 1.3, 53.6, 1.2 + 0.4 * rnd(i, 4), i, '#6b9040');
  for (let i = 0; i < 5; i++) bush(8.2 + i * 1.15, 51.9 + i * 0.7, 1.1 + 0.4 * rnd(i, 9), i, i % 2 ? '#7d2b40' : '#3f6b34'); // 凹角的紅葉朱蕉
}
