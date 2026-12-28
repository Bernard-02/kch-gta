// Charles Brooke Memorial（舊法院前廣場）：粗短、平頂的花崗岩碑，6.5 公尺高。
// 八角平台（四個方向各切進去兩階）→ 兩段的八角碑座 → 一層一層往內退的大石塊碑身 → 平頂。碑身下段的四個斜角各嵌一塊青銅浮雕（簡化成拿著東西的站立人形），
// 朝東北（河、Main Bazaar）那一面是橢圓白大理石側面頭像和上面的小銅徽，四面都有一塊銅牌（素面，沒有字）；平台的四個斜角各擺一個白鐵籠投射燈。
// 參考：/home/claude/refs/landmarks/brooke_memorial_sv3.jpg（驗收角度）、sv2
// 不是建築，登記在 PROPS。正面（+z）= 有大理石橢圓的那一面。平台走得上去（addGround，42 公分），碑身擋人；汽車在平台邊就被擋住。
import { C, paint, shade, fan, rod, Frame } from '../lmkit.js';
const THREE = window.THREE;

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), Q = site.K('prop'), np = site.N('lwall'), n = site.N('prop'), aw = site.N('awn');
  const stone = paint('#887d6e', 1.08), stoneD = paint('#6a6156', 1.02), joint = paint('#3b352c', 1.0), pave = paint('#68635e', 0.98), bronze = paint('#52604f', 1.05), bronzeL = paint('#75826f', 1.1), bronzeD = paint('#2f3830', 1.0), marble = paint('#e2e2de', 1.45), marbleD = paint('#b9b8b1', 1.35);
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const uvOf = (p) => [(p[0] + p[2]) / 2.2, p[1] / 2.2];

  // ---- 切角的方形：hw 半寬、e 每個角沿邊切掉多少。回傳八個頂點 [x, z]，從正面左邊開始、從上面看逆時針
  const oct = (hw, e) => { const a = hw - e; return [[-a, hw], [a, hw], [hw, a], [hw, -a], [a, -hw], [-a, -hw], [-hw, -a], [-hw, a]]; };
  let seed = 1;
  // 一片石頭面：深色的底（石縫）上面貼 nx × ny 塊石塊，每塊深淺不一、上緣比較黑（水漬）
  const lerp = (a, b, t) => [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t);
  const blocks = (a, b, c, d, nx, ny, col = stone, gap = 0.011) => {
    const W = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), H = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]), u = [0, 1, 2].map((k) => b[k] - a[k]), v = [0, 1, 2].map((k) => d[k] - a[k]);
    const m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m) || 1, o = m.map((q) => q / l * 0.012), at = (s, t) => lerp(lerp(a, b, s), lerp(d, c, s), t).map((q, k) => q + o[k]);
    fan(P, [a, b, c, d], joint, 0.9, [a, b, c, d].map(uvOf));
    for (let j = 0; j < ny; j++) {
      const k = seed++, off = nx > 1 ? (j % 2 ? 0.5 : 0) : 0, xs = [0]; for (let i = 0; i < nx + (off ? 1 : 0); i++) { const x = (i + 1 - off) / nx + (rnd(k, i) - 0.5) * 0.12; xs.push(i === nx + (off ? 1 : 0) - 1 ? 1 : Math.min(0.94, Math.max(0.06, x))); }
      for (let i = 0; i < xs.length - 1; i++) {
        const s0 = xs[i] + (i ? gap / W / 2 : 0), s1 = xs[i + 1] - (i < xs.length - 2 ? gap / W / 2 : 0), t0 = j / ny + (j ? gap / H / 2 : 0), t1 = (j + 1) / ny - gap / H / 2, g = 0.86 + 0.28 * rnd(k, i + 7), w = 0.62 + 0.3 * rnd(k + 3, i), q = [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)];
        fan(P, q, col, [g, g, g * w, g * (w + 0.08)], q.map(uvOf));
      }
    }
  };
  // 一段（y0 → y1）：四個正面 nx 塊、斜角 1 塊
  const tier = (y0, h0, e0, y1, h1, e1, nx, ny, col = stone, corner = true) => {
    const A = oct(h0, e0), B = oct(h1, e1);
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8, a = F.p(A[i][0], y0, A[i][1]), b = F.p(A[j][0], y0, A[j][1]), c = F.p(B[j][0], y1, B[j][1]), d = F.p(B[i][0], y1, B[i][1]);
      if (i % 2 === 0) blocks(a, b, c, d, nx, ny, col); else if (corner && e0 > 0.01) { if (e1 > 0.01) blocks(a, b, c, d, 1, ny, col); else fan(P, [a, b, c], col, [0.95, 0.95, 0.7], [a, b, c].map(uvOf)); }
    }
  };
  const ledge = (y, h0, e0, h1, e1, col = stoneD, k = 0.95) => { const A = oct(h0, e0), B = oct(h1, e1); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, q = [F.p(A[i][0], y, A[i][1]), F.p(A[j][0], y, A[j][1]), F.p(B[j][0], y, B[j][1]), F.p(B[i][0], y, B[i][1])]; fan(P, q, col, k, q.map((p) => [p[0] / 2.2, p[2] / 2.2])); } };
  const flat = (poly, y, col, k = 1) => { // 任意多邊形的水平面（朝上）
    for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
      const q = t.map((i) => poly[i]), ar = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]); if (ar > 0) q.reverse(); const w = q.map((p) => F.p(p[0], y, p[1])); fan(P, w, col, k, w.map((p) => [p[0] / 2.2, p[2] / 2.2]));
    }
  };

  // ================================================================ 平台：八角形，四個正面中間各切進去兩階
  const YP = 0.42, R = 3.25, E = R * 0.586, NW = 0.88, ND = 0.68, rot = (p, k) => { let [x, z] = p; for (let i = 0; i < k; i++) [x, z] = [z, -x]; return [x, z]; }; // 轉 90°：正面 → 右面 → 背面 → 左面
  const O = oct(R, E), poly = []; for (let k = 0; k < 4; k++) for (const p of [[-(R - E), R], [-NW, R], [-NW, R - ND], [NW, R - ND], [NW, R], [R - E, R]]) poly.push(rot(p, k));
  flat(poly, YP, pave);
  const side = (p, q, y0, y1, nx, col = stoneD) => blocks(F.p(p[0], y0, p[1]), F.p(q[0], y0, q[1]), F.p(q[0], y1, q[1]), F.p(p[0], y1, p[1]), nx, 1, col);
  for (let k = 0; k < 4; k++) {
    side(rot([-(R - E), R], k), rot([-NW, R], k), -1, YP, 1); side(rot([NW, R], k), rot([R - E, R], k), -1, YP, 1); side(rot([R - E, R], k), rot([R, R - E], k), -1, YP, 3);
    for (const [y, z] of [[0.14, R - 0.03], [0.28, R - ND / 2]]) { // 兩階
      const q = [[-NW, z], [NW, z], [NW, z - ND / 2 + (y < 0.2 ? 0.03 : 0)], [-NW, z - ND / 2 + (y < 0.2 ? 0.03 : 0)]].map((p) => rot(p, k)), w = q.map((p) => F.p(p[0], y, p[1])); fan(P, w, stoneD, 1.05, w.map((p) => [p[0] / 2.2, p[2] / 2.2]));
      const g = [[q[0], y - (y < 0.2 ? 1 : 0.14)], [q[1], y - (y < 0.2 ? 1 : 0.14)], [q[1], y], [q[0], y]].map(([p, h]) => F.p(p[0], h, p[1])); fan(P, g, stoneD, 0.8, g.map(uvOf));
    }
    const a = rot([-NW, R - ND], k), b = rot([NW, R - ND], k), g = [[a, 0.28], [b, 0.28], [b, YP], [a, YP]].map(([p, h]) => F.p(p[0], h, p[1])); fan(P, g, stoneD, 0.8, g.map(uvOf));
    for (const [u, v] of [[[-NW, R], [-NW, R - ND]], [[NW, R - ND], [NW, R]]]) { const s = rot(u, k), t = rot(v, k), w = [[s, 0], [t, 0], [t, YP], [s, YP]].map(([p, h]) => F.p(p[0], h, p[1])); fan(P, w, stoneD, 0.72, w.map(uvOf)); } // 切口兩邊
  }

  // ================================================================ 碑座
  tier(YP - 0.05, 1.235, 0.64, 0.93, 1.215, 0.63, 2, 1, stoneD); ledge(0.93, 1.215, 0.63, 1.165, 0.6);
  tier(0.93, 1.165, 0.6, 1.37, 1.15, 0.595, 2, 1); tier(1.37, 1.15, 0.595, 1.44, 1.13, 0.585, 1, 1, stoneD); tier(1.44, 1.13, 0.585, 1.62, 0.94, 0.42, 1, 1, stoneD);
  // ================================================================ 碑身：下段切角，往上變方；每隔幾層往內退幾公分
  const e0 = 0.26, HL = 0.9, HU = 0.87, YL = 2.74; tier(1.62, 0.94, 0.42, 1.87, HL, e0, 1, 1, stoneD); tier(1.87, HL, e0, YL, HU, e0, 2, 3);
  const T = [[YL, 0.735, 3.66, 0.705, 3], [3.66, 0.685, 4.57, 0.65, 3], [4.57, 0.633, 5.18, 0.608, 2], [5.18, 0.594, 5.92, 0.567, 2]]; let ph = HU, pe = e0;
  for (const [y0, h0, y1, h1, ny] of T) { ledge(y0, ph, pe, h0, 0, stoneD, 0.8); tier(y0, h0, 0, y1, h1, 0, 2, ny, stone, false); ph = h1; pe = 0; }
  ledge(5.92, ph, 0, 0.535, 0, stoneD, 0.8); tier(5.92, 0.535, 0, 6.22, 0.525, 0, 2, 1, stoneD, false); ledge(6.22, 0.525, 0, 0.502, 0, stoneD, 0.85); tier(6.22, 0.502, 0, 6.5, 0.496, 0, 1, 1, stoneD, false);
  flat([[-0.496, 0.496], [0.496, 0.496], [0.496, -0.496], [-0.496, -0.496]], 6.5, stone, 0.9);

  // ================================================================ 銅的東西
  const face = (k) => { const c = [1, 0, -1, 0][k], s = [0, 1, 0, -1][k]; return new Frame(F.ax, F.az, F.tx * c - F.nx * s, F.tz * c - F.nz * s, F.nx * c + F.tx * s, F.nz * c + F.tz * s); }; // 0 正面、1 右、2 背、3 左
  const diag = (k) => { const G = face(k), q = Math.SQRT1_2; return new Frame(F.ax, F.az, (G.tx - G.nx) * q, (G.tz - G.nz) * q, (G.nx + G.tx) * q, (G.nz + G.tz) * q); }; // 右前方的斜角
  const lean = (z0, y0, z1, y1) => (y) => z0 + (z1 - z0) * (y - y0) / (y1 - y0); // 往上微微後仰的牆面
  const shape = (B, G, zf, pts, off, col, k = 1) => fan(B, pts.map(([x, y]) => G.p(x, y, zf(y) + off)), col, k);
  // plate：一塊凸出來的板；bk：側面往牆裡伸多深
  const plate = (G, zf, x0, x1, y0, y1, th, col, B = P, bk = 0) => { const p = (x, y, o) => G.p(x, y, zf(y) + (o || -bk)); fan(B, [p(x0, y0, th), p(x1, y0, th), p(x1, y1, th), p(x0, y1, th)], col); fan(B, [p(x0, y1, th), p(x1, y1, th), p(x1, y1, 0), p(x0, y1, 0)], col, 1.1); fan(B, [p(x0, y0, 0), p(x1, y0, 0), p(x1, y0, th), p(x0, y0, th)], col, 0.5); fan(B, [p(x0, y0, 0), p(x0, y0, th), p(x0, y1, th), p(x0, y1, 0)], col, 0.8); fan(B, [p(x1, y0, th), p(x1, y0, 0), p(x1, y1, 0), p(x1, y1, th)], col, 0.8); };
  const zc = lean(HL + 0.012, 1.87, HU + 0.012, YL), ring = (cx, cy, a, b, m) => Array.from({ length: m }, (_, i) => [cx + Math.cos(i / m * 6.2832) * a, cy + Math.sin(i / m * 6.2832) * b]);
  for (let k = 0; k < 4; k++) { // 每一面：銅牌（凸出來的框、一行一行的細線）
    const G = face(k), y0 = 1.95, y1 = 2.22, w = 0.3; plate(G, zc, -w, w, y0, y1, 0.035, bronzeD); for (let i = 0; i < 4; i++) shape(np, G, zc, [[-w + 0.05, y1 - 0.06 - i * 0.055], [w - 0.05 - (i === 3 ? 0.14 : 0), y1 - 0.06 - i * 0.055], [w - 0.05 - (i === 3 ? 0.14 : 0), y1 - 0.045 - i * 0.055], [-w + 0.05, y1 - 0.045 - i * 0.055]], 0.041, bronzeL, 0.8);
  }
  { // 正面：一整條凸出來的石板、橢圓大理石、上面的小徽章
    const G = face(0), zs = lean(HU + 0.02, 2.28, 0.78, 3.62), cy = 2.66, m = 20, zq = lean(HL + 0.012, 1.87, HU + 0.012, YL); // 石板：下半截貼著碑身、上半截比退進去的那一段凸出來
    { const y0 = 2.28, y1 = 3.62, w = 0.33, a = zs(y0) + 0.03, b = zs(y1) + 0.03, c = zq(y0) - 0.02, d = 0.69; fan(P, [G.p(-w, y0, a), G.p(w, y0, a), G.p(w, y1, b), G.p(-w, y1, b)], stone, 1, [[0, 1], [0.3, 1], [0.3, 1.6], [0, 1.6]]); fan(P, [G.p(-w, y1, b), G.p(w, y1, b), G.p(w, y1, d), G.p(-w, y1, d)], stone, 0.8); for (const s of [-1, 1]) { const q = [G.p(s * w, y0, c), G.p(s * w, y0, a), G.p(s * w, y1, b), G.p(s * w, y1, d)]; fan(P, s < 0 ? q : q.reverse(), stone, 0.85); } }
    const o = ring(0, cy, 0.27, 0.37, m), q = ring(0, cy, 0.215, 0.31, m), zz = (y) => zs(y) + 0.03;
    for (let i = 0; i < m; i++) { const j = (i + 1) % m, f = (p, d) => G.p(p[0], p[1], zz(p[1]) + d); fan(P, [f(o[i], 0.045), f(o[j], 0.045), f(q[j], 0.045), f(q[i], 0.045)], bronze, i % 2 ? 1.0 : 1.18); fan(np, [f(o[i], 0), f(o[j], 0), f(o[j], 0.045), f(o[i], 0.045)], bronzeD); }
    shape(P, G, zz, q, 0.022, marbleD, 0.86);
    // 側面頭像：一片一片疊起來的幾何形（肩、頸、頭、鼻、頭髮），朝左看
    shape(P, G, zz, [[-0.12, cy - 0.235], [0, cy - 0.29], [0.12, cy - 0.235], [0.135, cy - 0.17], [0.05, cy - 0.11], [-0.05, cy - 0.12], [-0.11, cy - 0.17]], 0.036, marble); shape(P, G, zz, [[-0.035, cy - 0.15], [0.075, cy - 0.15], [0.08, cy + 0.02], [-0.02, cy + 0.0]], 0.04, marble, 0.95);
    shape(P, G, zz, ring(0.015, cy + 0.075, 0.095, 0.125, 10), 0.048, marble); shape(P, G, zz, [[-0.085, cy + 0.02], [-0.03, cy - 0.055], [0.03, cy - 0.03], [0.02, cy + 0.06], [-0.075, cy + 0.08]], 0.052, marble, 0.98); shape(np, G, zz, [[-0.115, cy + 0.045], [-0.07, cy + 0.035], [-0.07, cy + 0.09]], 0.056, marble); shape(np, G, zz, [[0.0, cy + 0.19], [0.03, cy + 0.09], [0.09, cy + 0.0], [0.115, cy + 0.08], [0.09, cy + 0.17], [0.04, cy + 0.2]], 0.056, marbleD, 1.0);
    // 小徽章：盾形，菱形花紋
    const by = 3.3; shape(P, G, zz, [[0, by - 0.2], [0.11, by - 0.09], [0.12, by + 0.1], [0.06, by + 0.17], [-0.06, by + 0.17], [-0.12, by + 0.1], [-0.11, by - 0.09]], 0.03, bronzeD); shape(P, G, zz, [[0, by - 0.13], [0.075, by - 0.01], [0, by + 0.11], [-0.075, by - 0.01]], 0.045, bronzeL); shape(np, G, zz, [[0, by - 0.06], [0.035, by - 0.01], [0, by + 0.04], [-0.035, by - 0.01]], 0.056, bronzeD);
  }
  // 四個斜角：青銅浮雕。一片背板、外框、站在台子上的人形（手上拿的東西四塊各不同：短柱、籃子、卷軸、船槳）
  const DZ = (hw) => (hw * 2 - e0) * Math.SQRT1_2 + 0.012, zd = lean(DZ(HL), 1.87, DZ(HU), YL);
  for (let k = 0; k < 4; k++) {
    const G = diag(k), y0 = 1.72, y1 = 2.72, w = 0.185, z = (y) => zd(y), s = k % 2 ? -1 : 1; plate(G, z, -w - 0.045, w + 0.045, y0 - 0.05, y1 + 0.045, 0.05, stone, P, 0.24); const zz = (y) => zd(y) + 0.05;
    { const t = y1 + 0.045, h = 0.23, f = zd(t) + 0.05, L = [-h, t, f], Rr = [h, t, f], Tp = [0, 3.1, 1.02], iL = [-h, t, 0.78], iR = [h, t, 0.78]; for (const q of [[L, Rr, Tp], [iL, L, Tp], [Rr, iR, Tp]]) fan(P, q.map((v) => G.p(...v)), stone, [0.95, 0.95, 0.7]); } // 頂上收尖的石肩
    shape(P, G, zz, [[-w, y0], [w, y0], [w, y1], [-w, y1]], 0.012, bronzeD); for (const [a, b, c, d] of [[-w, w, y1 - 0.025, y1], [-w, w, y0, y0 + 0.025], [-w, -w + 0.022, y0 + 0.025, y1 - 0.025], [w - 0.022, w, y0 + 0.025, y1 - 0.025]]) shape(P, G, zz, [[a, c], [b, c], [b, d], [a, d]], 0.03, bronze);
    const f = (pts, o, col, B = P, kk = 1) => shape(B, G, zz, (s > 0 ? pts : pts.map(([x, y]) => [-x, y]).reverse()).map(([x, y]) => [x, y0 + y]), o, col, kk);
    f([[-0.15, 0.04], [0.15, 0.04], [0.15, 0.11], [-0.15, 0.11]], 0.034, bronze); f([[-0.1, 0.11], [0.1, 0.11], [0.075, 0.42], [0.06, 0.52], [-0.06, 0.52], [-0.085, 0.4]], 0.04, bronze, P, 1.1);                      // 台、長衣
    f([[-0.06, 0.5], [0.06, 0.5], [0.095, 0.72], [0.05, 0.77], [-0.05, 0.77], [-0.095, 0.72]], 0.046, bronzeL, P, 0.95); f([[-0.02, 0.76], [0.02, 0.76], [0.02, 0.8], [-0.02, 0.8]], 0.046, bronze); shape(P, G, zz, ring(0, y0 + 0.855, 0.047, 0.06, 8), 0.052, bronzeL); // 上身、頸、頭
    f([[-0.07, 0.91], [-0.055, 0.87], [0.055, 0.87], [0.07, 0.91], [0, 0.945]], 0.06, bronze, np, 1.15); f([[0.07, 0.72], [0.095, 0.7], [0.115, 0.54], [0.03, 0.47], [0.02, 0.5], [0.08, 0.56]], 0.058, bronzeL, np, 1.05); f([[-0.095, 0.7], [-0.07, 0.72], [-0.09, 0.58], [-0.03, 0.55], [-0.03, 0.52], [-0.115, 0.55]], 0.058, bronze, np, 1.2); // 帽、手
    if (k === 0) f([[0.11, 0.11], [0.135, 0.11], [0.135, 0.92], [0.11, 0.92]], 0.05, bronzeL, np); else if (k === 1) { f([[-0.055, 0.42], [0.055, 0.42], [0.075, 0.53], [-0.075, 0.53]], 0.066, bronzeL, np); } else if (k === 2) f([[-0.015, 0.4], [0.07, 0.4], [0.07, 0.56], [-0.015, 0.56]], 0.066, bronzeL, np); else { f([[0.115, 0.3], [0.13, 0.3], [0.13, 0.95], [0.115, 0.95]], 0.05, bronzeL, np); f([[0.122, 0.11], [0.15, 0.19], [0.13, 0.31], [0.115, 0.31], [0.095, 0.19]], 0.052, bronzeL, np); }
    for (const x of [-0.05, -0.015, 0.02, 0.055]) f([[x - 0.004, 0.13], [x + 0.004, 0.13], [x * 0.7 + 0.004, 0.48], [x * 0.7 - 0.004, 0.48]], 0.046, bronzeD, np); // 衣摺
  }

  // ================================================================ 平台斜角上的四個白鐵籠投射燈
  const wh = C('#f1efe8');
  for (let k = 0; k < 4; k++) {
    const G = diag(k), r = 2.95, a = 0.23, y0 = YP, y1 = YP + 0.52, t = 0.014;
    for (let i = 0; i < 5; i++) { // 四面加頂面：兩直三橫的白鐵條
      const c = [1, 0, -1, 0][i], s = [0, 1, 0, -1][i], p = i < 4 ? (u, v) => G.p(u * c + a * s, y0 + (v + a) / (2 * a) * (y1 - y0), r + a * c - u * s) : (u, v) => G.p(u, y1, r - v), bar = (u0, u1, v0, v1) => fan(aw, [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)], wh);
      for (const u of [-a / 3, a / 3]) bar(u - t, u + t, -a, a); for (const v of i < 4 ? [-a * 0.86, -a * 0.25, a * 0.36, a - t] : [-a / 3, a / 3]) bar(-a, a, v - t, v + t);
    }
    for (const [u, v] of [[-a, -a], [a, -a], [a, a], [-a, a]]) G.box(n, u - 0.018, u + 0.018, YP, y1 + 0.015, r + v - 0.018, r + v + 0.018, wh, 'fblrt', 0);
    rod(n, G.p(0, YP + 0.1, r + 0.03), G.p(0, YP + 0.32, r - 0.1), 0.11, 0.14, C('#2b2f31'), { seg: 6 }); G.box(n, -0.06, 0.06, YP, YP + 0.12, r - 0.06, r + 0.06, C('#2b2f31'), 'fblr', 0); const p = G.p(0, 0, r); kit.world.addCircle(p[0], p[2], 0.27);
  }

  // ================================================================ 碰撞：碑座擋人；平台走得上去（42 公分，一步跨得上去）；汽車在平台邊就被擋住
  const base = kit.baseY || 0, bs = oct(1.24, 0.64); bs.forEach((p, i) => { const q = bs[(i + 1) % 8]; site.seg(p[0], p[1], q[0], q[1]); });
  O.forEach((p, i) => { const q = O[(i + 1) % 8], a = F.p(p[0], 0, p[1]), b = F.p(q[0], 0, q[1]); kit.world.addSeg(a[0], a[2], b[0], b[2], 2, base - 9, base + 0.7); }); // tall = 2：只擋車
  if (kit.world.addGround) kit.world.addGround((x, z, py, steps) => {
    const dx = x - F.ax, dz = z - F.az, u = Math.abs(dx * F.tx + dz * F.tz), v = Math.abs(dx * F.nx + dz * F.nz), a = Math.max(u, v), b = Math.min(u, v);
    if (a > R || a + b > 2 * R - E) return -1e9; let h = YP; // a = 離中心比較遠的那個方向
    if (b < NW && a > R - ND) h = steps ? (a > R - ND / 2 ? 0.14 : 0.28) : YP - (a - (R - ND)) / ND * (YP - 0.1);
    return base + h <= py + 1.3 ? base + h : -1e9;
  });
}
